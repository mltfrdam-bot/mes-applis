package fr.mesapplis.lecteur

import android.content.Context
import android.media.MediaScannerConnection
import androidx.media3.common.MediaItem
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger

/**
 * ⬇️ Téléchargements YouTube faits par le Termux de cet appareil (en arrière-plan, la lecture continue).
 * Karaoké : vidéo 720p dans Movies/Karaoké. Musique : son + paroles (si YouTube en a) dans Music/YouTube.
 * À l'arrivée : Android range le fichier, le Lecteur le voit, puis « chanter » / « lire ensuite » / « garder ».
 */
object Telechargements {
    private const val RACINE = "/storage/emulated/0/"
    const val DOSSIER_VIDEO = "Movies/Karaoké/"
    const val DOSSIER_MUSIQUE = "Music/YouTube/"

    class Tache(val id: Int, val titre: String, val debut: Long) {
        /** 0 en cours, 1 arrivé, 2 erreur. */
        @Volatile var statut = 0
        @Volatile var message = ""
        @Volatile var fin = 0L
    }

    val liste = CopyOnWriteArrayList<Tache>()
    private val compteur = AtomicInteger(0)
    /** Nombre de téléchargements arrivés (la télécommande recharge la liste des titres quand il change). */
    @Volatile var finis = 0
        private set
    private val travail = Executors.newSingleThreadExecutor()

    /**
     * Lance le téléchargement ; retourne le message à afficher tout de suite.
     * [ensuite] est appelé (hors du fil principal) avec le titre prêt à jouer.
     */
    fun lancer(
        ctx: Context, idYoutube: String, titre: String, video: Boolean, suite: String, nom: String,
        ensuite: (MediaItem, String, String) -> Unit,
    ): String {
        if (!Regex("[\\w-]{11}").matches(idYoutube)) return "Lien YouTube incorrect"
        TermuxPont.probleme(ctx)?.let { return "⚠️ $it" }
        if (liste.any { it.statut == 0 && it.titre == titre }) return "⬇️ Déjà en cours"
        val app = ctx.applicationContext
        val t = Tache(compteur.incrementAndGet(), titre, System.currentTimeMillis())
        liste.add(0, t)
        while (liste.size > 20) liste.removeAt(liste.size - 1)
        val dossier = if (video) DOSSIER_VIDEO else DOSSIER_MUSIQUE
        val args = arrayListOf(
            "https://www.youtube.com/watch?v=$idYoutube", "--no-playlist", "--no-warnings", "--ignore-config", "--no-progress",
            "-o", "$RACINE$dossier%(title).120B.%(ext)s",
            "--print", "after_move:filepath", "--no-simulate",
        )
        if (video) args += listOf(
            "-f", "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/bv*[height<=720]+ba/b[height<=720]/b",
            "--merge-output-format", "mp4",
        ) else args += listOf(
            "-f", "bestaudio[ext=m4a]/bestaudio", "-x", "--audio-format", "m4a", "--embed-metadata",
            "--write-subs", "--sub-langs", "fr.*,en.*", "--convert-subs", "srt",
        )
        essayer(app, t, args, 0, video, suite, nom, ensuite)
        return when (suite) {
            "chanter" -> "⬇️ Téléchargement lancé : $nom chantera dès que c'est prêt"
            "ensuite" -> "⬇️ Téléchargement lancé : lu juste après, dès que c'est prêt"
            else -> "⬇️ Téléchargement lancé"
        }
    }

    /**
     * YouTube bloque parfois (« vérification anti-robot ») : on réessaie tout seul, en attendant un peu
     * et en se présentant comme un autre type d'appareil (télé, téléphone).
     */
    private val autresClients = listOf("tv", "mweb", "web_safari")

    private fun essayer(
        app: Context, t: Tache, args: List<String>, essai: Int, video: Boolean, suite: String, nom: String,
        ensuite: (MediaItem, String, String) -> Unit,
    ) {
        val a = if (essai == 0) args else args + listOf("--extractor-args", "youtube:player_client=${autresClients[essai - 1]}")
        TermuxPont.lancer(app, a.toTypedArray()) { r ->
            travail.execute {
                val bloque = r.probleme == null && r.code != 0 && (r.erreurs.contains("not a bot") || r.erreurs.contains("HTTP Error 403") || r.erreurs.contains("Sign in"))
                if (bloque && essai < autresClients.size) {
                    val attente = if (essai == 0) 15 else 45
                    t.message = "YouTube demande de patienter : nouvel essai ${essai + 1}/${autresClients.size} dans $attente s"
                    Thread.sleep(attente * 1000L)
                    essayer(app, t, args, essai + 1, video, suite, nom, ensuite)
                } else arrivee(app, t, r, video, suite, nom, ensuite)
            }
        }
    }

    /** Les erreurs de yt-dlp sont en anglais : on les dit en français. */
    fun traduire(err: String): String {
        val e = err.lowercase()
        return when {
            e.contains("not a bot") || e.contains("sign in to confirm") ->
                "YouTube bloque pour l'instant (vérification anti-robot). Réessaie dans 10 à 30 minutes, ou choisis un autre résultat."
            e.contains("http error 403") -> "YouTube a refusé le téléchargement (403). Réessaie un peu plus tard."
            e.contains("video unavailable") || e.contains("private video") -> "Cette vidéo n'est pas disponible (supprimée ou privée). Choisis un autre résultat."
            e.contains("age") && e.contains("confirm") -> "Vidéo réservée aux adultes : YouTube demande un compte. Choisis un autre résultat."
            e.contains("not available in your country") || e.contains("geo") -> "Vidéo bloquée dans ton pays. Choisis un autre résultat."
            e.contains("unable to download") || e.contains("timed out") || e.contains("network") || e.contains("resolve") ->
                "Problème d'internet sur la tablette pendant le téléchargement. Réessaie."
            e.contains("no space") -> "Plus assez de place sur la tablette."
            e.contains("permission denied") -> "Termux n'a pas l'accès aux fichiers : dans Termux, tape termux-setup-storage puis Autoriser."
            e.contains("ffmpeg") -> "Il manque ffmpeg dans Termux : refais l'étape 2 de l'Aide."
            else -> "Téléchargement impossible. Réessaie, ou choisis un autre résultat."
        }
    }

    private fun arrivee(
        ctx: Context, t: Tache, r: TermuxPont.Resultat, video: Boolean, suite: String, nom: String,
        ensuite: (MediaItem, String, String) -> Unit,
    ) {
        val chemin = r.sortie.lines().map { it.trim() }.lastOrNull { it.startsWith("/") }
        if (r.probleme != null || chemin == null) {
            val raison = r.probleme ?: traduire(r.erreurs)
            echec(t, raison); return
        }
        // Android range le nouveau fichier (et ses paroles) pour que le Lecteur le voie
        val aScanner = arrayListOf(chemin)
        if (!video) java.io.File(chemin).parentFile?.listFiles()?.filter { it.name.startsWith(java.io.File(chemin).nameWithoutExtension) && it.name.endsWith(".srt") }?.forEach { aScanner += it.absolutePath }
        val pret = CountDownLatch(1)
        MediaScannerConnection.scanFile(ctx, aScanner.toTypedArray(), null) { p, _ -> if (p == chemin) pret.countDown() }
        pret.await(20, TimeUnit.SECONDS)
        val rel = chemin.removePrefix(RACINE)
        val dossier = rel.substringBeforeLast('/') + "/"
        val fichier = rel.substringAfterLast('/')
        var piste: Piste? = null
        for (essai in 0 until 4) {
            if (video) Bibliotheque.videos = Bibliotheque.chargerVideos(ctx)
            else {
                val l = Bibliotheque.charger(ctx)
                Base.de(ctx).completer(ctx, l, calculer = true)
                Bibliotheque.derniere = l
            }
            piste = (if (video) Bibliotheque.videos else Bibliotheque.derniere).firstOrNull { it.dossier == dossier && it.nom == fichier }
            if (piste != null) break
            Thread.sleep(1500)
        }
        Bibliotheque.aRecharger = true
        if (piste == null) { echec(t, "Téléchargé, mais pas encore visible : touche 🔄 dans le Lecteur"); return }
        t.statut = 1; t.fin = System.currentTimeMillis()
        t.message = when (suite) { "chanter" -> "✅ Prêt : $nom est dans la file"; "ensuite" -> "✅ Prêt : lu juste après"; else -> "✅ Arrivé dans le Lecteur" }
        finis++
        if (suite != "garder") try { ensuite(piste.versMediaItem(), nom, suite) } catch (e: Exception) { }
    }

    private fun echec(t: Tache, raison: String) {
        t.statut = 2; t.fin = System.currentTimeMillis(); t.message = "❌ $raison"
    }
}
