package fr.mesapplis.lecteur

import android.app.Activity
import android.app.AlertDialog
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.core.app.NotificationCompat
import org.json.JSONArray
import org.json.JSONObject

/** Une copie de pack demandée (gardée pour pouvoir la reprendre). */
class DemandeCopie(
    val type: String,
    val playlist: String = "",
    val arbre: String = "",
    val zip: Boolean = false,
    val lecteur: Boolean = false,
    val zips: List<String> = emptyList(),
    /** 🔗 Import depuis un ou plusieurs liens (Drive…). */
    val liens: List<String> = emptyList(),
    /** ☁️ Export en un zip à envoyer sur le Drive. */
    val drive: Boolean = false,
) {
    fun versJson(): String = JSONObject().apply {
        put("type", type); put("playlist", playlist); put("arbre", arbre); put("zip", zip); put("lecteur", lecteur); put("zips", JSONArray(zips)); put("liens", JSONArray(liens)); put("drive", drive)
    }.toString()

    fun titre(ctx: Context): String =
        if (type == "export") (if (drive) "☁️ Pack « " else "📦 Pack « ") + (Base.de(ctx).playlist(playlist)?.nom ?: "") + " »"
        else if (liens.isNotEmpty()) "🔗 Import du pack (lien)" else "📥 Import du pack"

    companion object {
        fun de(json: String?): DemandeCopie? = try {
            val o = JSONObject(json ?: "")
            val z = o.optJSONArray("zips") ?: JSONArray()
            val l = o.optJSONArray("liens") ?: JSONArray()
            DemandeCopie(
                o.getString("type"), o.optString("playlist"), o.optString("arbre"), o.optBoolean("zip"), o.optBoolean("lecteur"),
                (0 until z.length()).map { z.getString(it) }, (0 until l.length()).map { l.getString(it) }, o.optBoolean("drive"),
            )
        } catch (e: Exception) { null }
    }
}

/**
 * Copie d'un pack en arrière-plan : continue écran éteint ou appli fermée, avec une notification.
 * Si la clé est débranchée, « 🔁 Reprendre » relance la copie là où elle s'était arrêtée.
 */
class CopieService : Service() {

    companion object {
        private const val CANAL = "copie"
        private const val NOTIF = 71
        private const val NOTIF_FIN = 72
        private const val REPRENDRE = "fr.mesapplis.lecteur.REPRENDRE"

        @Volatile var enCours = false
        @Volatile var n = 0
        @Volatile var total = 0
        @Volatile var quoi = ""
        @Volatile var titre = ""
        /** Rapport de la dernière copie, pas encore montré. */
        @Volatile var rapport: RapportPack? = null
        @Volatile var rapportTitre = ""
        @Volatile private var demande: DemandeCopie? = null

        /** Lance une copie ; retourne false si une copie est déjà en cours. */
        fun lancer(ctx: Context, d: DemandeCopie): Boolean {
            if (enCours) return false
            preparer(ctx, d)
            val i = Intent(ctx, CopieService::class.java)
            ctx.startForegroundService(i)
            return true
        }

        /** Relance la dernière copie (clé rebranchée) : ce qui est déjà copié et vérifié n'est pas recopié. */
        fun reprendre(ctx: Context): Boolean {
            val d = demande ?: DemandeCopie.de(Base.de(ctx).lire("copie_demande")) ?: return false
            return lancer(ctx, d)
        }

        private fun preparer(ctx: Context, d: DemandeCopie) {
            demande = d
            Base.de(ctx).ecrire("copie_demande", d.versJson())
            rapport = null
            n = 0; total = 0; quoi = "Démarrage…"
            titre = d.titre(ctx)
            (ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(NOTIF_FIN)
            enCours = true
        }
    }

    private val principal = Handler(Looper.getMainLooper())
    private var travailleur: Thread? = null
    private val majNotif = object : Runnable {
        override fun run() {
            if (!enCours) return
            (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).notify(NOTIF, notification())
            principal.postDelayed(this, 1000)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        canal()
        if (intent?.action == REPRENDRE && !enCours) {
            val d = demande ?: DemandeCopie.de(Base.de(this).lire("copie_demande"))
            if (d == null) { stopSelf(); return START_NOT_STICKY }
            preparer(this, d)
        }
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIF, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        else startForeground(NOTIF, notification())
        val d = demande
        if (travailleur == null && d != null && enCours) {
            travailleur = Thread { travailler(d) }.also { it.start() }
            principal.post(majNotif)
        } else if (travailleur == null) stopSelf()
        return START_NOT_STICKY
    }

    private fun travailler(d: DemandeCopie) {
        val verrou = (getSystemService(POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Lecteur:copie")
        verrou.acquire(6 * 3600_000L)
        val avance = { a: Int, b: Int, q: String -> n = a; total = b; quoi = q }
        val ctx = applicationContext
        val r = try {
            if (Bibliotheque.derniere.isEmpty() && MainActivity.aLesDroits(ctx)) {
                quoi = "Lecture de la bibliothèque…"
                val l = Bibliotheque.charger(ctx)
                Base.de(ctx).completer(ctx, l, calculer = true)
                Bibliotheque.derniere = l
            }
            if (d.type == "export") {
                val base = Base.de(ctx)
                val p = base.playlist(d.playlist)
                if (p == null) RapportPack(listOf("❌ Playlist introuvable"))
                else {
                    val parEmp = Bibliotheque.parEmpreinte()
                    val pistes = base.elements(d.playlist).map { parEmp[it.empreinte] ?: Actions.absente(it) }
                    if (d.drive) Pack.exporterDrive(ctx, p.nom, pistes, avance)
                    else Pack.exporter(ctx, p.nom, pistes, Uri.parse(d.arbre), avance, d.lecteur, d.zip)
                }
            } else {
                Base.de(ctx).completer(ctx, Bibliotheque.derniere, calculer = true)
                if (d.liens.isNotEmpty()) importerLiens(ctx, d.liens, avance)
                else if (d.zips.isNotEmpty()) Pack.importerZips(ctx, d.zips.map { Uri.parse(it) }, avance)
                else Pack.importer(ctx, Uri.parse(d.arbre), avance)
            }
        } catch (e: SecurityException) {
            RapportPack(listOf("❌ L'accès à la clé a été perdu (téléphone redémarré ?). Recommence en choisissant à nouveau la clé : rien de ce qui est déjà copié ne sera recopié."))
        } catch (e: Exception) {
            RapportPack(listOf("❌ Copie arrêtée : ${e.message ?: e.javaClass.simpleName}"), interrompu = true)
        }
        try { verrou.release() } catch (e: Exception) { }
        principal.post {
            rapportTitre = titre
            rapport = r
            enCours = false
            travailleur = null
            principal.removeCallbacks(majNotif)
            if (!r.dossierRefuse) notificationFin(r)
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
    }

    /** 🔗 Télécharge le(s) zip(s) du lien puis les importe comme un pack zip ; les fichiers téléchargés sont effacés à la fin. */
    private fun importerLiens(ctx: Context, liens: List<String>, avance: (Int, Int, String) -> Unit): RapportPack {
        if (Acces.arbreMusique(ctx) == null) return RapportPack(emptyList(), musiqueRefusee = true)
        val t = Lien.telecharger(ctx, liens, avance)
        if (t.interrompu || t.fichiers.isEmpty())
            return RapportPack(t.lignes.ifEmpty { listOf("❌ Aucun lien utilisable.") }, interrompu = t.interrompu)
        val r = Pack.importerZips(ctx, t.fichiers.map { Uri.fromFile(it) }, avance)
        if (r.dossierRefuse) return r
        if (!r.interrompu) Lien.nettoyer(t.dossiers)
        return RapportPack(r.lignes + t.lignes, interrompu = r.interrompu)
    }

    private fun canal() {
        (getSystemService(NOTIFICATION_SERVICE) as NotificationManager)
            .createNotificationChannel(NotificationChannel(CANAL, "Copie des packs (clé USB)", NotificationManager.IMPORTANCE_LOW))
    }

    private fun ouvrirAppli(): PendingIntent = PendingIntent.getActivity(
        this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    private fun notification() = NotificationCompat.Builder(this, CANAL)
        .setSmallIcon(R.drawable.ic_dossier)
        .setContentTitle(titre)
        .setContentText(if (total > 0) "$n / $total · $quoi" else quoi)
        .setProgress(maxOf(total, 1), n, total <= 0)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .setContentIntent(ouvrirAppli())
        .build()

    private fun notificationFin(r: RapportPack) {
        val b = NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_dossier)
            .setContentTitle(if (r.interrompu) "⚠️ $titre : copie interrompue" else "✅ $titre : terminé")
            .setContentText(r.lignes.getOrElse(1) { r.lignes.firstOrNull() ?: "" })
            .setStyle(NotificationCompat.BigTextStyle().bigText(r.lignes.take(4).joinToString("\n")))
            .setContentIntent(ouvrirAppli())
            .setAutoCancel(true)
        if (r.interrompu) b.addAction(0, "🔁 Reprendre", PendingIntent.getForegroundService(
            this, 1, Intent(this, CopieService::class.java).setAction(REPRENDRE), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        ))
        (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).notify(NOTIF_FIN, b.build())
    }

}

/** Fenêtre qui suit la copie en cours (avec « Continuer en arrière-plan »), puis montre le rapport. */
object Copie {
    private var fenetre: AlertDialog? = null
    private val principal = Handler(Looper.getMainLooper())

    /**
     * À appeler quand un écran s'affiche : montre la copie en cours ou son rapport.
     * [fini] reçoit le rapport (ex. pour recharger la bibliothèque après un import).
     */
    fun suivre(act: Activity, fini: (RapportPack) -> Unit = {}) {
        if (!CopieService.enCours) { montrerRapport(act, fini); return }
        if (fenetre?.isShowing == true) return
        val pad = (20 * act.resources.displayMetrics.density).toInt()
        val texte = TextView(act).apply { textSize = 14f }
        val barre = ProgressBar(act, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100 }
        val vue = LinearLayout(act).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad / 2, pad, 0)
            addView(barre); addView(texte)
            addView(TextView(act).apply {
                textSize = 12f
                setTextColor(act.getColor(R.color.gris))
                setPadding(0, pad / 2, 0, 0)
                text = "La copie continue écran éteint ou appli fermée (notification). Chaque fichier est vérifié."
            })
        }
        val d = AlertDialog.Builder(act)
            .setTitle(CopieService.titre)
            .setView(vue)
            .setCancelable(false)
            .setPositiveButton("Continuer en arrière-plan", null)
            .create()
        val tic = object : Runnable {
            override fun run() {
                if (!d.isShowing) return
                if (!CopieService.enCours) { d.dismiss(); montrerRapport(act, fini); return }
                val t = CopieService.total
                barre.isIndeterminate = t <= 0
                barre.progress = if (t > 0) CopieService.n * 100 / t else 0
                texte.text = if (t > 0) "${CopieService.n} / $t · ${CopieService.quoi}" else CopieService.quoi
                principal.postDelayed(this, 300)
            }
        }
        d.setOnDismissListener { principal.removeCallbacks(tic); if (fenetre === d) fenetre = null }
        d.show()
        fenetre = d
        principal.post(tic)
    }

    /** À appeler quand l'écran se met en pause (la fenêtre revient au retour). */
    fun cacher() {
        fenetre?.let { if (it.isShowing) it.dismiss() }
        fenetre = null
    }

    private fun montrerRapport(act: Activity, fini: (RapportPack) -> Unit) {
        val r = CopieService.rapport ?: return
        if (act.isFinishing) return
        CopieService.rapport = null
        (act.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(72)
        if (!r.dossierRefuse) Pack.montrerRapport(act, CopieService.rapportTitre, r) {
            if (CopieService.reprendre(act)) suivre(act, fini)
        }
        fini(r)
    }
}
