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
        TermuxPont.lancer(app, args.toTypedArray()) { r ->
            travail.execute { arrivee(app, t, r, video, suite, nom, ensuite) }
        }
        return when (suite) {
            "chanter" -> "⬇️ Téléchargement lancé : $nom chantera dès que c'est prêt"
            "ensuite" -> "⬇️ Téléchargement lancé : lu juste après, dès que c'est prêt"
            else -> "⬇️ Téléchargement lancé"
        }
    }

    private fun arrivee(
        ctx: Context, t: Tache, r: TermuxPont.Resultat, video: Boolean, suite: String, nom: String,
        ensuite: (MediaItem, String, String) -> Unit,
    ) {
        val chemin = r.sortie.lines().map { it.trim() }.lastOrNull { it.startsWith("/") }
        if (r.probleme != null || chemin == null) {
            val raison = r.probleme ?: r.erreurs.lines().lastOrNull { it.contains("ERROR") }?.substringAfter("ERROR:")?.trim()?.take(140)
                ?: "Termux n'a pas pu télécharger (internet ? code ${r.code})"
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
