package fr.mesapplis.lecteur

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.media3.common.DeviceInfo
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.common.SimpleBasePlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.SettableFuture
import org.json.JSONObject
import java.net.URLEncoder
import java.util.concurrent.Executors

/**
 * 🎮 « Lecteur fantôme » : il ne joue rien sur ce téléphone, il montre et pilote ce que joue la tablette.
 * Grâce à lui : commandes dans la notification et sur l'écran verrouillé, et les boutons de volume
 * du téléphone règlent le son de la tablette.
 */
class PiloteJoueur(private val ctx: Context, @Volatile var appareil: Pilote.Appareil) : SimpleBasePlayer(Looper.getMainLooper()) {

    private val principal = Handler(Looper.getMainLooper())
    private val reseau = Executors.newSingleThreadExecutor()
    private val suivi = Executors.newSingleThreadExecutor()
    @Volatile private var marche = true
    @Volatile var etat: JSONObject? = null
        private set
    @Volatile var horsLigne = false
        private set
    /** Écran « Piloter » visible : on suit plus souvent. */
    @Volatile var visible = false
    /** Appelé (fil principal) à chaque nouvel état : l'écran met à jour sa barre. */
    var surChangement: (() -> Unit)? = null

    private var cleListe = ""
    private var liste: List<MediaItemData> = emptyList()

    private val commandes = Player.Commands.Builder().addAll(
        Player.COMMAND_PLAY_PAUSE, Player.COMMAND_PREPARE, Player.COMMAND_STOP,
        Player.COMMAND_SEEK_TO_NEXT, Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM,
        Player.COMMAND_SEEK_TO_PREVIOUS, Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM,
        Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM, Player.COMMAND_SEEK_TO_MEDIA_ITEM,
        Player.COMMAND_GET_CURRENT_MEDIA_ITEM, Player.COMMAND_GET_TIMELINE, Player.COMMAND_GET_METADATA,
        Player.COMMAND_GET_DEVICE_VOLUME, Player.COMMAND_SET_DEVICE_VOLUME_WITH_FLAGS, Player.COMMAND_ADJUST_DEVICE_VOLUME_WITH_FLAGS,
        Player.COMMAND_SET_SHUFFLE_MODE, Player.COMMAND_SET_REPEAT_MODE,
    ).build()

    init {
        suivi.execute {
            var echecs = 0
            while (marche) {
                val e = Pilote.etat(appareil)
                if (e != null) { echecs = 0; publier(e, false) }
                else {
                    echecs++
                    if (echecs >= 3) publier(etat, true)
                    // Adresse changée (nouveau point d'accès) : on retrouve la tablette avec son code
                    if (echecs == 4 || echecs % 30 == 0) Pilote.rechercher(ctx, appareil)?.let { appareil = it; echecs = 0 }
                }
                try { Thread.sleep(if (visible) 1000 else 2500) } catch (x: InterruptedException) { break }
            }
        }
    }

    private fun publier(e: JSONObject?, hors: Boolean) {
        principal.post {
            etat = e; horsLigne = hors
            invalidateState()
            surChangement?.invoke()
        }
    }

    fun arreter() { marche = false; suivi.shutdownNow(); reseau.shutdown() }

    /** Envoie une commande ; l'affichage attend la réponse de la tablette (pas de bouton qui saute). */
    fun envoyer(action: String, v: String? = null): ListenableFuture<*> {
        val f = SettableFuture.create<Any?>()
        reseau.execute {
            val r = Pilote.commande(appareil, action, v)
            principal.post {
                if (r != null) { etat = r; horsLigne = false; surChangement?.invoke() }
                f.set(null)
            }
        }
        return f
    }

    override fun getState(): State {
        val e = etat
        val vol = ((e?.optInt("vol") ?: 0) + 2) / 5
        val b = State.Builder()
            .setAvailableCommands(commandes)
            .setDeviceInfo(DeviceInfo.Builder(DeviceInfo.PLAYBACK_TYPE_REMOTE).setMinVolume(0).setMaxVolume(20).build())
            .setDeviceVolume(vol.coerceIn(0, 20))
        val file = e?.optJSONArray("file")
        if (e == null || file == null || file.length() == 0) {
            return b.setPlaybackState(Player.STATE_IDLE).setPlayWhenReady(false, Player.PLAY_WHEN_READY_CHANGE_REASON_REMOTE).build()
        }
        val index = e.optInt("index").coerceIn(0, file.length() - 1)
        val duree = e.optLong("duree")
        val cle = "${file.length()}|${file.toString().hashCode()}|$index|$duree|${e.optString("media")}"
        if (cle != cleListe) {
            cleListe = cle
            liste = (0 until file.length()).map { i ->
                val x = file.optJSONArray(i)
                val md = MediaMetadata.Builder()
                    .setTitle(x?.optString(0) ?: "")
                    .setArtist(x?.optString(1)?.ifEmpty { null })
                if (i == index) md.setArtworkUri(Uri.parse("${appareil.base}/pochette?k=${appareil.code}&m=" + URLEncoder.encode(e.optString("media"), "UTF-8")))
                val item = MediaItem.Builder().setMediaId("$i").setMediaMetadata(md.build()).build()
                MediaItemData.Builder("$i:${x?.optString(0)}").setMediaItem(item)
                    .apply { if (i == index && duree > 0) setDurationUs(duree * 1000) }
                    .build()
            }
        }
        return b.setPlaylist(liste)
            .setCurrentMediaItemIndex(index)
            .setContentPositionMs(e.optLong("pos"))
            .setPlaybackState(Player.STATE_READY)
            .setPlayWhenReady(e.optBoolean("joue"), Player.PLAY_WHEN_READY_CHANGE_REASON_REMOTE)
            .setShuffleModeEnabled(e.optBoolean("alea"))
            .setRepeatMode(e.optInt("repete"))
            .build()
    }

    override fun handleSetPlayWhenReady(playWhenReady: Boolean): ListenableFuture<*> = envoyer(if (playWhenReady) "lecture" else "pause")

    override fun handlePrepare(): ListenableFuture<*> = envoyer("lecture")

    override fun handleStop(): ListenableFuture<*> = envoyer("pause")

    override fun handleSeek(mediaItemIndex: Int, positionMs: Long, seekCommand: Int): ListenableFuture<*> {
        val actuel = etat?.optInt("index") ?: 0
        return when (seekCommand) {
            Player.COMMAND_SEEK_TO_NEXT, Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM -> envoyer("suivant")
            Player.COMMAND_SEEK_TO_PREVIOUS, Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM -> envoyer("precedent")
            Player.COMMAND_SEEK_TO_MEDIA_ITEM -> if (mediaItemIndex == actuel) envoyer("pos", "${positionMs.coerceAtLeast(0)}") else envoyer("aller", "$mediaItemIndex")
            else -> envoyer("pos", "${positionMs.coerceAtLeast(0)}")
        }
    }

    override fun handleSetDeviceVolume(deviceVolume: Int, flags: Int): ListenableFuture<*> = envoyer("vol", "${deviceVolume * 5}")

    override fun handleIncreaseDeviceVolume(flags: Int): ListenableFuture<*> =
        envoyer("vol", "${(((etat?.optInt("vol") ?: 50) + 2) / 5 * 5 + 5).coerceAtMost(100)}")

    override fun handleDecreaseDeviceVolume(flags: Int): ListenableFuture<*> =
        envoyer("vol", "${(((etat?.optInt("vol") ?: 50) + 2) / 5 * 5 - 5).coerceAtLeast(0)}")

    override fun handleSetShuffleModeEnabled(shuffleModeEnabled: Boolean): ListenableFuture<*> = envoyer("alea")

    override fun handleSetRepeatMode(repeatMode: Int): ListenableFuture<*> = envoyer("repete")

    override fun handleRelease(): ListenableFuture<*> { arreter(); return SettableFuture.create<Any?>().apply { set(null) } }
}

/** Garde le « lecteur fantôme » en vie et montre sa notification (commandes de la tablette). */
class PiloteService : MediaSessionService() {

    private var session: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val a = Pilote.actuel(this) ?: run { stopSelf(); return }
        val j = PiloteJoueur(applicationContext, a)
        joueur = j
        val ouvrir = PendingIntent.getActivity(
            this, 1, Intent(this, PiloterActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        session = MediaSession.Builder(this, j).setId("pilote").setSessionActivity(ouvrir).build().also { addSession(it) }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Autre appareil choisi : on suit le nouveau
        Pilote.actuel(this)?.let { a -> joueur?.let { if (it.appareil.lien != a.lien) it.appareil = a } }
        return super.onStartCommand(intent, flags, startId)
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = session

    override fun onTaskRemoved(rootIntent: Intent?) {
        // Appli balayée : si la tablette ne joue pas, on arrête de la suivre
        if (joueur?.etat?.optBoolean("joue") != true) stopSelf()
    }

    override fun onDestroy() {
        session?.run { player.release(); release() }
        session = null
        joueur = null
        super.onDestroy()
    }

    companion object {
        @Volatile var joueur: PiloteJoueur? = null

        fun demarrer(ctx: Context) { ctx.startService(Intent(ctx, PiloteService::class.java)) }
        fun arreter(ctx: Context) { ctx.stopService(Intent(ctx, PiloteService::class.java)) }
    }
}
