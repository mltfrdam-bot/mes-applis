package fr.mesapplis.lecteur

import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.media.AudioManager
import android.net.wifi.WifiManager
import android.os.Handler
import android.os.Looper
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.OutputStream
import java.net.Inet4Address
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder
import java.security.SecureRandom
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * 📡 Télécommande : un autre téléphone pilote le Lecteur de cet appareil depuis Chrome (rien à installer).
 * Petit serveur web local : il ne marche que sur le même réseau (Wi-Fi ou point d'accès), sans internet.
 * Le QR contient un code secret : sans lui, personne ne peut prendre la main.
 */
object Telecommande {
    const val PORT = 8642
    private const val CLE_CODE = "telecommande_code"

    @Volatile var actif = false
        private set
    @Volatile var port = PORT
        private set
    @Volatile var erreur: String? = null
        private set

    private var serveur: ServerSocket? = null
    private val travail = Executors.newFixedThreadPool(4)
    private val principal = Handler(Looper.getMainLooper())
    private var ctx: Context? = null
    private var ctrl: MediaController? = null
    private var verrouWifi: WifiManager.WifiLock? = null
    /** Téléphones vus récemment (adresse → dernière visite), pour afficher « 1 téléphone connecté ». */
    private val vus = ConcurrentHashMap<String, Long>()
    @Volatile var commandes = 0
        private set
    /** Pour le rapport : demandes reçues, demandes en https (refusées), dernière erreur. */
    @Volatile var demandes = 0
        private set
    @Volatile var https = 0
        private set
    @Volatile var derniereErreur: String? = null
        private set

    // ----- Code secret (gardé : un QR imprimé reste bon tant qu'on ne demande pas un nouveau code) -----

    fun code(c: Context): String {
        val base = Base.de(c)
        base.lire(CLE_CODE)?.takeIf { it.length >= 6 }?.let { return it }
        return nouveauCode(c)
    }

    fun nouveauCode(c: Context): String {
        val lettres = "abcdefghjkmnpqrstuvwxyz23456789"
        val r = SecureRandom()
        val k = (1..8).map { lettres[r.nextInt(lettres.length)] }.joinToString("")
        Base.de(c).ecrire(CLE_CODE, k)
        return k
    }

    /** Adresse de cet appareil sur le Wi-Fi ou le point d'accès (null : aucun réseau). */
    fun adresseIp(): String? = try {
        val liste = NetworkInterface.getNetworkInterfaces()?.toList().orEmpty().filter { it.isUp && !it.isLoopback }
        fun ip(n: NetworkInterface) = n.inetAddresses.toList().firstOrNull { it is Inet4Address && it.isSiteLocalAddress }?.hostAddress
        // D'abord le Wi-Fi (wlan) ou le point d'accès de cet appareil (ap, swlan), puis le reste (sauf données mobiles)
        liste.filter { it.name.startsWith("wlan") || it.name.startsWith("ap") || it.name.startsWith("swlan") }.firstNotNullOfOrNull { ip(it) }
            ?: liste.filter { !it.name.startsWith("rmnet") && !it.name.startsWith("ccmni") && !it.name.startsWith("tun") }.firstNotNullOfOrNull { ip(it) }
    } catch (e: Exception) { null }

    fun lien(c: Context): String? = adresseIp()?.let { "http://$it:$port/?k=${code(c)}" }

    /** Nom lisible de l'appareil (« Redmi Pad 2 »), sinon son modèle. */
    fun nomAppareil(c: Context): String =
        (try { android.provider.Settings.Global.getString(c.contentResolver, "device_name") } catch (e: Exception) { null })
            ?.takeIf { it.isNotBlank() } ?: android.os.Build.MODEL

    fun telephonesConnectes(): Int {
        val limite = System.currentTimeMillis() - 30_000
        vus.entries.removeIf { it.value < limite }
        return vus.size
    }

    // ----- Marche / arrêt -----

    fun demarrer(c: Context) {
        if (actif) return
        val app = c.applicationContext
        ctx = app
        erreur = null
        val s = try { ServerSocket(PORT) } catch (e: Exception) {
            try { ServerSocket(PORT + 1) } catch (e2: Exception) { erreur = "Impossible d'ouvrir la télécommande : ${e2.message}"; return }
        }
        serveur = s
        port = s.localPort
        actif = true
        // Le Wi-Fi reste éveillé même écran éteint
        try {
            val wm = app.getSystemService(Context.WIFI_SERVICE) as WifiManager
            @Suppress("DEPRECATION")
            verrouWifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "Lecteur:telecommande").apply { setReferenceCounted(false); acquire() }
        } catch (e: Exception) { }
        connecter(app)
        Thread({
            while (actif) {
                val client = try { s.accept() } catch (e: Exception) { break }
                travail.execute { servir(client) }
            }
        }, "telecommande").start()
    }

    fun arreter() {
        actif = false
        try { serveur?.close() } catch (e: Exception) { }
        serveur = null
        try { verrouWifi?.release() } catch (e: Exception) { }
        verrouWifi = null
        vus.clear()
        principal.post { ctrl?.release(); ctrl = null }
    }

    private fun connecter(app: Context) {
        principal.post {
            if (ctrl != null) return@post
            val f = MediaController.Builder(app, SessionToken(app, ComponentName(app, LectureService::class.java))).buildAsync()
            f.addListener({ ctrl = try { f.get() } catch (e: Exception) { null } }, { principal.post(it) })
        }
    }

    /** Exécute sur le fil principal (le lecteur ne se pilote que de là) et attend le résultat. */
    private fun <T> surPrincipal(bloc: (MediaController) -> T): T? {
        var r: T? = null
        val fini = CountDownLatch(1)
        principal.post {
            try { ctrl?.let { r = bloc(it) } } catch (e: Exception) { } finally { fini.countDown() }
        }
        fini.await(4, TimeUnit.SECONDS)
        return r
    }

    // ----- Serveur web -----

    private fun servir(s: Socket) {
        s.use { so ->
            var sortieOuverte: OutputStream? = null
            try {
                so.soTimeout = 10_000
                val entree = BufferedInputStream(so.getInputStream())
                // Chrome essaie parfois d'abord en « https » (cadenas) : on ferme tout de suite, il repasse en http
                entree.mark(4)
                val premier = entree.read()
                if (premier < 0) return
                if (premier == 0x16) { https++; return }
                entree.reset()
                demandes++
                val ligne = lireLigne(entree) ?: return
                var navigateur = ""
                while (true) {
                    val h = lireLigne(entree) ?: break; if (h.isEmpty()) break
                    if (h.startsWith("User-Agent:", ignoreCase = true)) navigateur = h
                }
                val chemin = ligne.split(' ').getOrNull(1) ?: "/"
                val route = chemin.substringBefore('?')
                val params = chemin.substringAfter('?', "").split('&').filter { it.contains('=') }
                    .associate { URLDecoder.decode(it.substringBefore('='), "UTF-8") to URLDecoder.decode(it.substringAfter('='), "UTF-8") }
                val c = ctx ?: return
                val sortie = so.getOutputStream().also { sortieOuverte = it }
                if (route == "/favicon.ico") { repondre(sortie, 404, "text/plain", ByteArray(0)); return }
                if (params["k"] != code(c)) {
                    repondre(sortie, 403, "text/html; charset=utf-8", pageRefus().toByteArray())
                    return
                }
                so.inetAddress?.takeIf { !it.isLoopbackAddress }?.hostAddress?.let { vus[it] = System.currentTimeMillis() }
                if (ctrl == null) connecter(c)
                // 👑 Organisateur : cet appareil lui-même, ou le téléphone qui pilote depuis le Lecteur (🎮). Les autres = invités.
                val qui = Demandeur(
                    admin = so.inetAddress?.isLoopbackAddress == true || navigateur.contains(MARQUE_ORGANISATEUR),
                    moi = (params["moi"] ?: "").trim().take(40),
                )
                when (route) {
                    "/" -> repondre(sortie, 200, "text/html; charset=utf-8", c.resources.openRawResource(R.raw.telecommande).use { it.readBytes() })
                    "/etat" -> json(sortie, etat(c, qui))
                    "/info" -> json(sortie, JSONObject().put("nom", nomAppareil(c)))
                    "/biblio" -> json(sortie, biblio(c))
                    "/playlist" -> json(sortie, playlist(c, params["id"] ?: ""))
                    "/cmd" -> { commandes++; json(sortie, commande(c, params, qui)) }
                    "/youtube" -> json(sortie, chercherYoutube(c, params["v"] ?: "", params["t"] == "video"))
                    "/pochette" -> pochette(c, sortie)
                    else -> repondre(sortie, 404, "text/plain", "?".toByteArray())
                }
            } catch (e: Throwable) {
                // Le téléphone voit l'erreur au lieu d'une page vide, et elle va dans le rapport
                derniereErreur = e.javaClass.simpleName + " : " + (e.message ?: "") + " @ " +
                    e.stackTrace.take(3).joinToString(" < ") { "${it.fileName}:${it.lineNumber}" }
                try { sortieOuverte?.let { repondre(it, 500, "text/plain; charset=utf-8", ("Erreur du Lecteur : $derniereErreur").toByteArray()) } } catch (x: Throwable) { }
            }
        }
    }

    private fun lireLigne(e: BufferedInputStream): String? {
        val b = ByteArrayOutputStream()
        while (true) {
            val x = e.read()
            if (x < 0) return if (b.size() == 0) null else b.toString("UTF-8")
            if (x == '\n'.code) return b.toString("UTF-8").trimEnd('\r')
            // Ligne longue permise : « Lire maintenant » depuis Titres envoie toute la liste affichée (2 000 titres et plus)
            if (b.size() < 1_000_000) b.write(x)
        }
    }

    private fun repondre(o: OutputStream, code: Int, type: String, corps: ByteArray) {
        val texte = when (code) { 200 -> "OK"; 403 -> "Forbidden"; 500 -> "Internal Server Error"; else -> "Not Found" }
        o.write(("HTTP/1.1 $code $texte\r\nContent-Type: $type\r\nContent-Length: ${corps.size}\r\n" +
            "Cache-Control: no-store\r\nConnection: close\r\n\r\n").toByteArray())
        o.write(corps)
        o.flush()
    }

    private fun json(o: OutputStream, j: JSONObject) = repondre(o, 200, "application/json; charset=utf-8", j.toString().toByteArray())

    private fun pageRefus() = """<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="font-family:sans-serif;background:#F6F7F9;color:#1A1C20;padding:24px;text-align:center"><h2>🔒 Code périmé</h2>
<p>Scanne à nouveau le QR code affiché sur l'appareil qui joue la musique (Lecteur → 📡 Télécommande).</p></body></html>"""

    // ----- Bibliothèque (musiques de cet appareil) -----

    private fun pistes(c: Context): List<Piste> {
        if (Bibliotheque.derniere.isEmpty() && MainActivity.aLesDroits(c)) {
            val l = Bibliotheque.charger(c)
            Base.de(c).completer(c, l, calculer = true)
            Bibliotheque.derniere = l
        }
        return Bibliotheque.derniere.filter { it.id >= 0 }
    }

    private fun videos(c: Context): List<Piste> {
        if (Bibliotheque.videos.isEmpty() && MainActivity.aLesDroits(c)) Bibliotheque.videos = Bibliotheque.chargerVideos(c)
        return Bibliotheque.videos.filter { it.id >= 0 }
    }

    /** Identifiant donné à la page : « 123 » pour une musique, « v123 » pour une vidéo. */
    private fun idPage(p: Piste) = if (Format.estVideo(p.uri.toString())) "v${p.id}" else "${p.id}"

    private fun parId(c: Context): Map<String, Piste> = (pistes(c) + videos(c)).associateBy { idPage(it) }

    private fun biblio(c: Context): JSONObject {
        val tab = JSONArray()
        for (p in Bibliotheque.trier(pistes(c))) tab.put(JSONObject().apply {
            put("i", idPage(p)); put("t", p.titre); put("a", p.artiste); put("d", p.duree)
            if (p.favori) put("f", 1)
        })
        val chanteurs = Karaoke.chanteursParTitre(c)
        val vid = JSONArray()
        for (p in videos(c).sortedBy { it.titre.lowercase() }) vid.put(JSONObject().apply {
            put("i", idPage(p)); put("t", p.titre); put("a", ""); put("d", p.duree)
            chanteurs[Texte.simplifier(p.titre)]?.let { put("ch", JSONArray(it)) }
        })
        val pl = JSONArray()
        for (p in Base.de(c).playlists()) pl.put(JSONObject().apply { put("id", p.id); put("n", p.nom); put("c", p.nombre) })
        return JSONObject().apply {
            put("pistes", tab); put("videos", vid); put("playlists", pl)
            put("appareil", nomAppareil(c))
        }
    }

    private fun idsPlaylist(c: Context, id: String): List<Piste> {
        pistes(c); videos(c)
        val parEmp = Bibliotheque.parEmpreinte()
        return Base.de(c).elements(id).mapNotNull { parEmp[it.empreinte] }.filter { it.id >= 0 }
    }

    private fun playlist(c: Context, id: String): JSONObject =
        JSONObject().put("ids", JSONArray(idsPlaylist(c, id).map { idPage(it) }))

    // ----- Qui demande -----

    /** Ajouté au navigateur intégré du Lecteur (🎮 Piloter un autre appareil) : c'est l'organisateur. */
    const val MARQUE_ORGANISATEUR = "LecteurPilote/1"

    /** [moi] : identifiant gardé par le téléphone de l'invité (page Chrome), pour reconnaître ses chansons. */
    class Demandeur(val admin: Boolean, val moi: String)

    /** L'organisateur retire ce qu'il veut ; un invité, seulement les chansons qu'il a mises lui-même. */
    private fun peutRetirer(qui: Demandeur, p: Player, i: Int): Boolean {
        if (i !in 0 until p.mediaItemCount || i == p.currentMediaItemIndex) return false
        if (qui.admin) return true
        return qui.moi.isNotEmpty() && Karaoke.auteur(p.getMediaItemAt(i)) == qui.moi
    }

    // ----- État du lecteur -----

    private fun etat(c: Context, qui: Demandeur): JSONObject {
        val am = c.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val volMax = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
        val vol = am.getStreamVolume(AudioManager.STREAM_MUSIC)
        val j = surPrincipal { p ->
            JSONObject().apply {
                val md = p.mediaMetadata
                put("titre", md.title?.toString() ?: "")
                put("artiste", md.artist?.toString() ?: "")
                Karaoke.chanteur(p.currentMediaItem)?.let { put("chanteur", it) }
                put("joue", p.isPlaying || (p.playWhenReady && p.playbackState == Player.STATE_BUFFERING))
                put("pos", p.currentPosition)
                put("duree", if (p.duration > 0) p.duration else 0L)
                put("index", p.currentMediaItemIndex)
                put("media", p.currentMediaItem?.mediaId ?: "")
                put("alea", p.shuffleModeEnabled)
                put("repete", p.repeatMode)
                val file = JSONArray()
                for (i in 0 until p.mediaItemCount) {
                    val it = p.getMediaItemAt(i)
                    val m = it.mediaMetadata
                    // [titre, artiste, chanteur, 1 = ce téléphone peut le retirer, (identifiant du titre, pour retirer le bon)]
                    val retirable = peutRetirer(qui, p, i)
                    file.put(JSONArray().put(m.title?.toString() ?: "").put(m.artist?.toString() ?: "").put(Karaoke.chanteur(it) ?: "")
                        .put(if (retirable) 1 else 0).apply { if (retirable) put(it.mediaId) })
                }
                put("file", file)
                put("admin", qui.admin)
            }
        } ?: JSONObject().put("pret", false)
        // ⬇️ Téléchargements en cours ou finis depuis peu (affichés sur la télécommande)
        val limite = System.currentTimeMillis() - 90_000
        val taches = JSONArray()
        for (t in Telechargements.liste) if (t.statut == 0 || t.fin > limite) taches.put(JSONObject().apply {
            put("id", t.id); put("t", t.titre); put("s", t.statut); put("m", t.message)
            put("sec", ((if (t.statut == 0) System.currentTimeMillis() else t.fin) - t.debut) / 1000)
        })
        j.put("taches", taches)
        j.put("fini", Telechargements.finis)
        return j.apply {
            put("vol", if (volMax > 0) vol * 100 / volMax else 0)
            put("pret", ctrl != null)
        }
    }

    private fun pochette(c: Context, o: OutputStream) {
        val m = surPrincipal { it.currentMediaItem }
        val b = m?.let { Pochettes.lire(c, android.net.Uri.parse(it.mediaId), Emplacement.de(it), 400) }
            ?: Pochettes.generee(m?.mediaMetadata?.title?.toString() ?: "♪", 400)
        val f = ByteArrayOutputStream()
        b.compress(Bitmap.CompressFormat.JPEG, 82, f)
        repondre(o, 200, "image/jpeg", f.toByteArray())
    }

    /** 🔎 Recherche YouTube par le Termux de cet appareil (8 résultats : titre, chaîne, durée). */
    private fun chercherYoutube(c: Context, q: String, video: Boolean): JSONObject {
        val texte = q.trim()
        if (texte.isEmpty()) return JSONObject().put("err", "Écris un titre ou un artiste")
        val requete = if (video && !Texte.simplifier(texte).contains("karaok")) "$texte karaoké" else texte
        val r = TermuxPont.lancerEtAttendre(c, arrayOf(
            "ytsearch8:$requete", "--flat-playlist", "--no-warnings", "--ignore-config",
            "--print", "%(id)s\t%(title)s\t%(channel,uploader|)s\t%(duration|0)s",
        ), 45)
        if (r.probleme != null) return JSONObject().put("err", r.probleme)
        val res = JSONArray()
        for (l in r.sortie.lines()) {
            val x = l.split('\t')
            if (x.size < 2 || x[0].length != 11) continue
            res.put(JSONObject().put("id", x[0]).put("t", x[1]).put("c", x.getOrNull(2) ?: "").put("d", ((x.getOrNull(3)?.toDoubleOrNull() ?: 0.0) * 1000).toLong()))
        }
        if (res.length() == 0) return JSONObject().put("err", if (r.code != 0) "Recherche impossible : " + Telechargements.traduire(r.erreurs) else "Aucun résultat")
        return JSONObject().put("res", res).put("q", requete)
    }

    /** Une vidéo démarre depuis la télécommande : elle s'affiche en plein écran sur cet appareil. */
    private fun montrerVideo(c: Context) {
        principal.postDelayed({
            val p = ctrl ?: return@postDelayed
            if (!Format.estVideo(p.currentMediaItem?.mediaId) || VideoActivity.visible) return@postDelayed
            try {
                c.startActivity(android.content.Intent(c, VideoActivity::class.java)
                    .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK or android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP))
            } catch (e: Exception) { }
        }, 400)
    }

    // ----- Commandes -----

    private fun commande(c: Context, q: Map<String, String>, qui: Demandeur): JSONObject {
        val a = q["a"] ?: ""
        val v = q["v"] ?: ""
        var message = ""
        when (a) {
            "vol" -> {
                val am = c.getSystemService(Context.AUDIO_SERVICE) as AudioManager
                val max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
                val n = ((v.toIntOrNull() ?: 50).coerceIn(0, 100) * max + 50) / 100
                try { am.setStreamVolume(AudioManager.STREAM_MUSIC, n, 0) } catch (e: Exception) { message = "Volume bloqué par l'appareil (mode Ne pas déranger ?)" }
            }
            "jouer" -> {
                // ▶ Lire maintenant : la liste affichée sur le téléphone, à partir du titre touché
                val tous = parId(c)
                val liste = v.split(',').mapNotNull { tous[it] }
                val depart = q["i"]
                val alea = q["alea"] == "1"
                if (liste.isEmpty()) message = "Titre introuvable sur l'appareil"
                else surPrincipal { p ->
                    val idx = liste.indexOfFirst { idPage(it) == depart }.coerceAtLeast(0)
                    p.shuffleModeEnabled = alea
                    p.setMediaItems(liste.map { it.versMediaItem() }, if (alea) liste.indices.random() else idx, 0L)
                    p.prepare(); p.play()
                }
            }
            "playlist" -> {
                val liste = idsPlaylist(c, v)
                val alea = q["alea"] == "1"
                if (liste.isEmpty()) message = "Playlist vide sur l'appareil"
                else surPrincipal { p ->
                    p.shuffleModeEnabled = alea
                    p.setMediaItems(liste.map { it.versMediaItem() }, if (alea) liste.indices.random() else 0, 0L)
                    p.prepare(); p.play()
                }
            }
            "chanter" -> {
                // 🎤 Karaoké : prénom + titre, rangé dans la file à tour de rôle
                val piste = parId(c)[v]
                val nom = (q["nom"] ?: "").trim().take(30)
                if (piste == null) message = "Titre introuvable sur l'appareil"
                else if (nom.isEmpty()) message = "Écris ton prénom d'abord"
                else message = surPrincipal { p ->
                    when (val place = Karaoke.inscrire(p, piste.versMediaItem(), nom, qui.moi)) {
                        0 -> "🎤 $nom : c'est à toi !"
                        1 -> "🎤 $nom : tu chantes juste après"
                        else -> "🎤 $nom : ${place}e dans la file"
                    }
                } ?: ""
            }
            "telecharger" -> {
                // ⬇️ Termux de cet appareil télécharge (en arrière-plan), puis : chanter / lire ensuite / garder
                message = Telechargements.lancer(c, v, q["titre"] ?: v, q["t"] == "video", q["suite"] ?: "garder", (q["nom"] ?: "").trim().take(30)) { item, nom, suite ->
                    surPrincipal { p ->
                        when (suite) {
                            "chanter" -> if (nom.isNotEmpty()) Karaoke.inscrire(p, item, nom, qui.moi) else Unit
                            "ensuite" -> if (p.mediaItemCount == 0) { p.setMediaItem(item); p.prepare(); p.play() } else p.addMediaItem(p.currentMediaItemIndex + 1, item)
                            else -> Unit
                        }
                    }
                    if (suite != "garder") montrerVideo(c)
                }
            }
            "ensuite", "fin" -> {
                val piste = parId(c)[v]
                if (piste == null) message = "Titre introuvable sur l'appareil"
                else message = surPrincipal { p ->
                    val item = piste.versMediaItem()
                    if (p.mediaItemCount == 0) { p.setMediaItem(item); p.prepare(); p.play(); "▶ « ${piste.titre} »" }
                    else if (a == "ensuite") {
                        // Les titres choisis à la suite gardent l'ordre du choix
                        val actuel = p.currentMediaItemIndex
                        var index = actuel + 1
                        while (index < p.mediaItemCount && dejaEnsuite.contains(p.getMediaItemAt(index).mediaId)) index++
                        p.addMediaItem(index, item)
                        dejaEnsuite += item.mediaId
                        val place = index - actuel
                        "⏭ « ${piste.titre} » : ${if (place == 1) "juste après" else "${place}e dans la file"}"
                    } else { p.addMediaItem(item); "➕ « ${piste.titre} » ajouté à la fin" }
                } ?: ""
            }
            "retirer" -> {
                // 🗑 Organisateur : n'importe quel titre. Invité : seulement ses chansons (vérifié ici, pas seulement sur la page).
                // Le titre attendu est vérifié aussi : si la file a bougé entre-temps, on ne retire pas le mauvais.
                message = surPrincipal { p ->
                    val i = v.toIntOrNull() ?: -1
                    val attendu = q["m"]
                    when {
                        i !in 0 until p.mediaItemCount -> "Ce titre n'est plus dans la file"
                        attendu != null && p.getMediaItemAt(i).mediaId != attendu -> "La file a bougé : réessaie"
                        !peutRetirer(qui, p, i) -> if (i == p.currentMediaItemIndex) "Ce titre est en cours" else "🔒 Seule la personne qui l'a mise (ou l'organisateur) peut la retirer"
                        else -> {
                            val t = p.getMediaItemAt(i)
                            p.removeMediaItem(i)
                            "🗑 Retiré : " + (Karaoke.chanteur(t)?.let { n -> "$n — " } ?: "") + (t.mediaMetadata.title ?: "")
                        }
                    }
                } ?: ""
            }
            else -> surPrincipal { p ->
                when (a) {
                    "lecture" -> { if (p.playbackState == Player.STATE_IDLE) p.prepare(); p.play() }
                    "pause" -> p.pause()
                    "suivant" -> { dejaEnsuite.clear(); if (p.hasNextMediaItem()) p.seekToNextMediaItem() }
                    "precedent" -> if (p.currentPosition > 4000 || !p.hasPreviousMediaItem()) p.seekTo(0) else p.seekToPreviousMediaItem()
                    "pos" -> p.seekTo(v.toLongOrNull() ?: 0L)
                    "aller" -> v.toIntOrNull()?.takeIf { it in 0 until p.mediaItemCount }?.let { dejaEnsuite.clear(); p.seekTo(it, 0L); p.play() }
                    "alea" -> p.shuffleModeEnabled = !p.shuffleModeEnabled
                    "repete" -> p.repeatMode = when (p.repeatMode) { Player.REPEAT_MODE_OFF -> Player.REPEAT_MODE_ALL; Player.REPEAT_MODE_ALL -> Player.REPEAT_MODE_ONE; else -> Player.REPEAT_MODE_OFF }
                }
                Unit
            }
        }
        if (a != "vol" && a != "pos") montrerVideo(c)
        return etat(c, qui).put("msg", message)
    }

    /** Titres mis « ensuite » depuis la télécommande (pour garder l'ordre du choix). */
    private val dejaEnsuite = HashSet<String>()
}
