package fr.mesapplis.lecteur

import android.content.Context
import java.io.File
import java.io.FileOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLDecoder

/**
 * 🔗 Import d'un pack depuis un lien (Google Drive, ou lien direct vers un .zip).
 * Pas besoin de compte Google : le lien doit seulement être « Tous les utilisateurs disposant du lien ».
 * Un téléchargement coupé (internet perdu) reprend où il s'était arrêté.
 */
object Lien {
    private const val TAMPON = 1 shl 16

    class Resultat(val fichiers: List<File>, val lignes: List<String>, val interrompu: Boolean, val dossiers: List<File>)

    /** Tous les liens trouvés dans un texte (un message collé peut contenir du texte autour). */
    fun trouver(texte: String): List<String> =
        Regex("""https?://\S+""").findAll(texte).map { it.value.trimEnd('.', ',', ')', ';', '!', '?', '»', '"') }.distinct().toList()

    private fun idDrive(l: String): String? =
        Regex("""/file/d/([\w-]{10,})""").find(l)?.groupValues?.get(1)
            ?: if (l.contains("google.com")) Regex("""[?&]id=([\w-]{10,})""").find(l)?.groupValues?.get(1) else null

    /** Dossier où sont gardés les fichiers téléchargés jusqu'à la fin de l'import (un sous-dossier par lien). */
    private fun dossier(ctx: Context, lien: String): File =
        File(ctx.getExternalFilesDir(null), "recus/" + Integer.toHexString(lien.hashCode())).apply { mkdirs() }

    private fun mo(o: Long) = String.format("%.0f Mo", o / 1048576.0)

    private fun ouvrir(url: String, depuis: Long): HttpURLConnection =
        (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 20_000; readTimeout = 60_000
            instanceFollowRedirects = true
            setRequestProperty("User-Agent", "Mozilla/5.0 (Android) Lecteur")
            if (depuis > 0) setRequestProperty("Range", "bytes=$depuis-")
        }

    /** Nom du fichier donné par le serveur (Content-Disposition). */
    private fun nomFichier(c: HttpURLConnection): String? {
        val d = c.getHeaderField("Content-Disposition") ?: return null
        Regex("""filename\*=UTF-8''([^;]+)""", RegexOption.IGNORE_CASE).find(d)?.let { return URLDecoder.decode(it.groupValues[1], "UTF-8") }
        return Regex("""filename="?([^";]+)"?""", RegexOption.IGNORE_CASE).find(d)?.groupValues?.get(1)
    }

    /** Page d'avertissement de Drive (gros fichier) : on refait la demande avec le formulaire « Télécharger quand même ». */
    private fun formulaire(html: String): String? {
        val action = Regex("""<form[^>]+action="([^"]+)"""").find(html)?.groupValues?.get(1)?.replace("&amp;", "&") ?: return null
        val champs = Regex("""<input[^>]+name="([^"]+)"[^>]+value="([^"]*)"""").findAll(html)
            .joinToString("&") { "${it.groupValues[1]}=${java.net.URLEncoder.encode(it.groupValues[2], "UTF-8")}" }
        return if (champs.isEmpty()) action else "$action${if (action.contains('?')) "&" else "?"}$champs"
    }

    fun telecharger(ctx: Context, liens: List<String>, progression: (Int, Int, String) -> Unit): Resultat {
        val fichiers = ArrayList<File>()
        val dossiers = ArrayList<File>()
        val lignes = ArrayList<String>()
        for ((k, lien) in liens.withIndex()) {
            val prefixe = if (liens.size > 1) "Lien ${k + 1}/${liens.size} · " else ""
            if (lien.contains("/folders/")) {
                lignes += "❌ C'est le lien d'un dossier Drive : envoie plutôt le lien du fichier .zip (⋮ sur le fichier → Partager → Copier le lien)."
                continue
            }
            val dir = dossier(ctx, lien)
            dossiers += dir
            // Déjà téléchargé en entier (import repris après une autorisation, par ex.)
            val complet = dir.listFiles()?.firstOrNull { !it.name.endsWith(".part") }
            if (complet != null) {
                fichiers += complet; lignes += "• Déjà téléchargé : ${complet.name} (${mo(complet.length())})"; continue
            }
            val id = idDrive(lien)
            var url = if (id != null) "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" else lien
            val part = File(dir, "telechargement.part")
            try {
                var c: HttpURLConnection? = null
                for (essai in 0..1) {
                    progression(0, 0, "${prefixe}Connexion…")
                    val cx = ouvrir(url, part.length())
                    val code = cx.responseCode
                    if (code == 416) { cx.disconnect(); part.delete(); continue } // déjà tout reçu : on recommence proprement
                    if (code >= 400) { cx.disconnect(); break }
                    if (cx.contentType?.startsWith("text/html") == true) {
                        val html = cx.inputStream.use { String(it.readBytes().take(300_000).toByteArray()) }
                        cx.disconnect()
                        url = formulaire(html)?.takeIf { essai == 0 } ?: break
                        continue
                    }
                    c = cx; break
                }
                if (c == null) {
                    lignes += if (id != null) "🔒 Lien ${k + 1} : le fichier n'est pas partagé à tous. Dans Drive : ⋮ sur le fichier → Partager → Accès général → « Tous les utilisateurs disposant du lien »."
                        else "❌ Lien ${k + 1} : ce lien ne donne pas un fichier à télécharger."
                    continue
                }
                val reprise = c.responseCode == 206
                val deja = if (reprise) part.length() else 0L
                val total = if (c.contentLengthLong > 0) c.contentLengthLong + deja else -1L
                val nom = Pack.nomSain(nomFichier(c) ?: "Pack ${id ?: (k + 1)}.zip").let { if (it.contains('.')) it else "$it.zip" }
                if (total > 0 && dir.usableSpace < total - deja + 50L * 1048576) {
                    c.disconnect()
                    lignes += "❌ Pas assez de place sur le téléphone pour « $nom » : il faut ${mo(total)} libres."
                    continue
                }
                var recu = deja
                c.inputStream.use { e ->
                    FileOutputStream(part, reprise).use { s ->
                        val t = ByteArray(TAMPON)
                        var dernier = 0L
                        while (true) {
                            val n = e.read(t)
                            if (n < 0) break
                            s.write(t, 0, n); recu += n
                            if (recu - dernier > 1048576) {
                                dernier = recu
                                progression((recu / 1048576).toInt(), if (total > 0) (total / 1048576).toInt() else 0, "${prefixe}Téléchargement « $nom » · ${mo(recu)}")
                            }
                        }
                    }
                }
                c.disconnect()
                if (total > 0 && recu < total) throw IOException("incomplet")
                val f = File(dir, nom)
                if (!part.renameTo(f)) throw IOException("renommage")
                fichiers += f
                lignes += "🔗 Téléchargé : $nom (${mo(f.length())})"
            } catch (e: Exception) {
                lignes += "⚠️ Téléchargement coupé (internet perdu ?). Touche « 🔁 Reprendre » : il continue où il s'était arrêté."
                return Resultat(fichiers, lignes, true, dossiers)
            }
        }
        return Resultat(fichiers, lignes, false, dossiers)
    }

    /** Import réussi : les fichiers téléchargés ne servent plus (les chansons sont rangées dans Music). */
    fun nettoyer(dossiers: List<File>) { dossiers.forEach { it.deleteRecursively() } }
}
