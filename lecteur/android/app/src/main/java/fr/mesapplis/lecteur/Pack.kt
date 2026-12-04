package fr.mesapplis.lecteur

import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Environment
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.zip.Deflater
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/**
 * Résultat d'un export ou d'un import de pack.
 * [musiqueRefusee] : il faut d'abord autoriser l'écriture dans Musique ; [filmsRefuse] : dans Movies (pack avec vidéos).
 * [interrompu] : la copie s'est arrêtée (clé débranchée, pleine…) ; la relancer reprend où elle s'était arrêtée.
 */
class RapportPack(
    val lignes: List<String>, val musiqueRefusee: Boolean = false, val interrompu: Boolean = false, val filmsRefuse: Boolean = false,
    /** ☁️ Pack prêt à envoyer sur le Drive : chemin du zip. */
    val partage: String? = null,
) {
    val dossierRefuse: Boolean get() = musiqueRefusee || filmsRefuse
}

/** Pack trouvé dézippé dans un dossier (fichier pack-lecteur.json) : sa playlist peut être créée en un appui. */
class PackTrouve(val dossier: String, val nom: String, val elements: List<Triple<String, String, String>>, val cle: String)

/**
 * 📦 Pack de playlist, au choix :
 *  - 📁 un dossier (chansons, paroles, ordre) : se lit aussi sur un autoradio, une télé ou un PC ;
 *  - 🗜 un seul fichier .zip (coupé en parties de moins de 4 Go si besoin) : plus rapide et plus fiable à copier.
 * Chaque fichier copié est vérifié. Relancer une copie interrompue ne recopie pas ce qui est déjà bon.
 * 📥 Import : les chansons vont dans Music/<nom>/, la playlist est recréée, rien n'est copié deux fois.
 */
object Pack {
    const val FORMAT = "lecteur-pack"
    const val FICHIER_PACK = "pack-lecteur.json"
    const val FICHIER_M3U = "playlist.m3u"
    /** Beaucoup de clés USB (format FAT32) refusent les fichiers de 4 Go ou plus. */
    const val PARTIE_MAX = 3_900_000_000L
    private const val TAMPON = 1 shl 20
    val audio = setOf("mp3", "m4a", "aac", "opus", "ogg", "flac", "wav", "webm", "mp4", "mkv")
    private val paroles = listOf("lrc", "fr.lrc", "en.lrc", "srt", "fr.srt", "en.srt", "vtt", "fr.vtt", "en.vtt", "txt")

    private class Enfant(val id: String, val nom: String, val mime: String, val taille: Long)

    /** Une chanson du pack : son nom dans le pack et ses fichiers de paroles. */
    private class Element(val p: Piste, val fichier: String, val paroles: List<Pair<String, ByteArray>>)

    fun nomSain(s: String): String = s.replace(Regex("""[\\/:*?"<>|]"""), "_").trim().ifEmpty { "Playlist" }

    private fun mime(nom: String): String =
        MimeTypeMap.getSingleton().getMimeTypeFromExtension(nom.substringAfterLast('.', "").lowercase()) ?: "application/octet-stream"

    private fun enfants(ctx: Context, arbre: Uri, idParent: String): List<Enfant> {
        val res = ArrayList<Enfant>()
        try {
            ctx.contentResolver.query(
                DocumentsContract.buildChildDocumentsUriUsingTree(arbre, idParent),
                arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE), null, null, null
            )?.use { c -> while (c.moveToNext()) res += Enfant(c.getString(0), c.getString(1) ?: "", c.getString(2) ?: "", c.getLong(3)) }
        } catch (e: Exception) { }
        return res
    }

    /** Trouve ou crée le sous-dossier [nom] ; retourne son identifiant. */
    private fun dossier(ctx: Context, arbre: Uri, idParent: String, nom: String): String? = try {
        enfants(ctx, arbre, idParent).firstOrNull { it.mime == Document.MIME_TYPE_DIR && it.nom.equals(nom, true) }?.id
            ?: DocumentsContract.createDocument(ctx.contentResolver, DocumentsContract.buildDocumentUriUsingTree(arbre, idParent), Document.MIME_TYPE_DIR, nom)
                ?.let { DocumentsContract.getDocumentId(it) }
    } catch (e: Exception) { null }

    private fun creer(ctx: Context, arbre: Uri, idDossier: String, nom: String, type: String = mime(nom)): Uri? = try {
        DocumentsContract.createDocument(ctx.contentResolver, DocumentsContract.buildDocumentUriUsingTree(arbre, idDossier), type, nom)
    } catch (e: Exception) { null }

    private fun supprimer(ctx: Context, uri: Uri) {
        try { DocumentsContract.deleteDocument(ctx.contentResolver, uri) } catch (e: Exception) { }
    }

    private fun supprimer(ctx: Context, arbre: Uri, id: String) { supprimer(ctx, DocumentsContract.buildDocumentUriUsingTree(arbre, id)) }

    private fun tailleDe(ctx: Context, uri: Uri): Long = try {
        ctx.contentResolver.query(uri, arrayOf(Document.COLUMN_SIZE), null, null, null)?.use { if (it.moveToFirst()) it.getLong(0) else -1L } ?: -1L
    } catch (e: Exception) { -1L }

    fun nomAffiche(ctx: Context, uri: Uri): String? = if (uri.scheme == "file") uri.lastPathSegment else try {
        ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null }
    } catch (e: Exception) { null }

    private fun ecrireTexte(ctx: Context, arbre: Uri, idDossier: String, nom: String, octets: ByteArray) {
        enfants(ctx, arbre, idDossier).filter { it.nom == nom }.forEach { supprimer(ctx, arbre, it.id) }
        val u = creer(ctx, arbre, idDossier, nom, "application/octet-stream") ?: return
        try { ctx.contentResolver.openOutputStream(u)?.use { it.write(octets) } } catch (e: Exception) { }
    }

    private fun mo(octets: Long) = String.format("%.0f Mo", octets / 1048576.0)

    /**
     * Copie [source] vers un nouveau fichier puis vérifie la copie (taille + contrôle du contenu).
     * Une copie ratée est effacée et refaite une fois.
     */
    private fun copierVerifie(ctx: Context, source: Uri, arbre: Uri, idDossier: String, nom: String): Uri? {
        repeat(2) {
            val cible = creer(ctx, arbre, idDossier, nom) ?: return null
            val n = try {
                ctx.contentResolver.openInputStream(source)!!.use { e -> ctx.contentResolver.openOutputStream(cible)!!.use { s -> e.copyTo(s, TAMPON) } }
            } catch (e: Exception) { -1L }
            if (n >= 0) {
                val avant = Bibliotheque.empreinte(ctx, source, 0)
                val apres = Bibliotheque.empreinte(ctx, cible, 0)
                if (avant != null && avant == apres) return cible
            }
            supprimer(ctx, cible)
        }
        return null
    }

    // ----- 📦 Export -----

    private fun preparer(ctx: Context, pistes: List<Piste>): List<Element> {
        val utilises = HashSet<String>()
        val acces = Acces.aUnAcces(ctx)
        return pistes.filter { it.id >= 0 }.mapIndexed { i, p ->
            var fichier = p.nom
            if (!utilises.add(fichier.lowercase())) { fichier = "${i + 1} - ${p.nom}"; utilises += fichier.lowercase() }
            val base = fichier.substringBeforeLast('.')
            val par = ArrayList<Pair<String, ByteArray>>()
            if (acces) for (ext in paroles) {
                val src = Acces.uriFichier(ctx, p.volume, p.dossier, p.nom.substringBeforeLast('.') + "." + ext) ?: break
                val o = Acces.lireOctets(ctx, src) ?: continue
                par += "$base.$ext" to o
            }
            Element(p, fichier, par)
        }
    }

    private fun json(nomPlaylist: String, el: List<Element>, partie: Int = 1, parties: Int = 1): ByteArray = JSONObject().apply {
        put("format", FORMAT); put("version", 1); put("nom", nomPlaylist); put("cree_le", System.currentTimeMillis())
        if (parties > 1) { put("partie", partie); put("parties", parties) }
        put("pistes", JSONArray().apply {
            el.forEach { e ->
                put(JSONObject().apply {
                    put("fichier", e.fichier); put("titre", e.p.titre); put("artiste", e.p.artiste); put("album", e.p.album)
                    put("duree", e.p.duree); put("e", e.p.empreinte ?: ""); put("paroles", JSONArray(e.paroles.map { it.first }))
                    if (Format.estVideo(e.p.uri.toString())) put("video", true)
                })
            }
        })
    }.toString(1).toByteArray(Charsets.UTF_8)

    private fun m3u(el: List<Element>): ByteArray = buildString {
        append("#EXTM3U\n")
        el.forEach { e -> append("#EXTINF:${e.p.duree / 1000},${if (e.p.artiste.isNotEmpty()) e.p.artiste + " - " else ""}${e.p.titre}\n${e.fichier}\n") }
    }.toByteArray(Charsets.UTF_8)

    /** Copie le Lecteur lui-même (sa version installée, à jour) avec un mode d'emploi. */
    private fun ajouterLecteur(ctx: Context, arbre: Uri, idDossier: String, lignes: MutableList<String>, zip: Boolean) {
        val apk = java.io.File(ctx.applicationInfo.sourceDir)
        val version = try { ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName } catch (e: Exception) { "" }
        enfants(ctx, arbre, idDossier).filter { it.nom == "Lecteur.apk" }.forEach { supprimer(ctx, arbre, it.id) }
        val ok = copierVerifie(ctx, Uri.fromFile(apk), arbre, idDossier, "Lecteur.apk") != null
        val etape2 = if (zip) """
            2. Mettre les chansons dans le Lecteur :
               ouvrir le Lecteur, onglet « Playlists », toucher « 📥 Importer un pack », puis « 🗜 Fichier zip »,
               ouvrir la clé et toucher le fichier .zip (s'il y a plusieurs parties : les choisir toutes, appui long sur la première puis toucher les autres).
        """ else """
            2. Mettre les chansons de la clé dans le Lecteur :
               ouvrir le Lecteur, onglet « Playlists », toucher « 📥 Importer un pack », puis « 📁 Dossier »,
               choisir le dossier du pack sur la clé et toucher « Utiliser ce dossier ».
        """
        ecrireTexte(ctx, arbre, idDossier, "LISEZ-MOI.txt", ("""
            LECTEUR — mode d'emploi

            1. Installer le Lecteur (une seule fois) :
               ouvrir cette clé dans « Mes fichiers », toucher « Lecteur.apk », puis « Installer ».
               Si Android demande l'autorisation d'installer depuis cette source : l'accepter, puis revenir et toucher « Installer ».
               Si le Lecteur est déjà installé, c'est une mise à jour : rien n'est perdu.

        """.trimIndent() + "\n" + etape2.trimIndent() + "\n\n" +
            (if (zip) "Sans le Lecteur : ouvrir le .zip avec « Mes fichiers » (Extraire), les chansons se lisent avec n'importe quel lecteur."
            else "Les chansons se lisent aussi sans le Lecteur, avec n'importe quel lecteur, un autoradio ou un PC.")).toByteArray(Charsets.UTF_8))
        lignes += if (ok) "✅ Lecteur ajouté (version $version, ${mo(apk.length())}) + LISEZ-MOI.txt — vérifié" else "❌ Le Lecteur n'a pas pu être copié sur la clé (place ?)"
    }

    fun exporter(
        ctx: Context, nomPlaylist: String, pistes: List<Piste>, arbre: Uri, progression: (Int, Int, String) -> Unit,
        avecLecteur: Boolean = false, zip: Boolean = false,
    ): RapportPack {
        val nom = nomSain(nomPlaylist)
        val racine = DocumentsContract.getTreeDocumentId(arbre)
        progression(0, 0, "Préparation (paroles)…")
        val el = preparer(ctx, pistes)
        val absentes = pistes.size - el.size
        val r = if (zip) exporterZip(ctx, nomPlaylist, nom, el, arbre, racine, progression)
            else exporterDossier(ctx, nomPlaylist, nom, el, arbre, racine, progression)
            ?: return RapportPack(listOf("❌ Impossible de créer le dossier « $nom » à cet endroit. La clé est-elle bien branchée et non protégée ?"), interrompu = true)
        val lignes = r.lignes.toMutableList()
        if (avecLecteur && !r.interrompu) {
            progression(el.size, el.size, "Copie du Lecteur…")
            val id = if (zip) racine else dossier(ctx, arbre, racine, nom) ?: racine
            ajouterLecteur(ctx, arbre, id, lignes, zip)
        }
        if (absentes > 0) lignes += "• $absentes titre(s) absent(s) du téléphone : non copié(s)"
        if (!Acces.aUnAcces(ctx)) lignes += "• Paroles non copiées : autorise d'abord le dossier Musique (❓ Aide)"
        lignes += if (r.interrompu) "⚠️ Copie interrompue. Rebranche la clé (ou libère de la place) puis touche « Reprendre » : ce qui est déjà copié et vérifié ne sera pas recopié."
            else "Tout est vérifié : tu peux débrancher la clé."
        return RapportPack(lignes, interrompu = r.interrompu)
    }

    /** 📁 Pack en dossier. Retourne null si le dossier n'a pas pu être créé. */
    private fun exporterDossier(
        ctx: Context, nomPlaylist: String, nom: String, el: List<Element>, arbre: Uri, racine: String, progression: (Int, Int, String) -> Unit,
    ): RapportPack? {
        val idDossier = dossier(ctx, arbre, racine, nom) ?: return null
        val deja = enfants(ctx, arbre, idDossier).associateBy { it.nom }
        val lignes = ArrayList<String>()
        var copies = 0; var dejaLa = 0; var nbParoles = 0; var octets = 0L; var echecsSuite = 0; var interrompu = false
        for ((i, e) in el.withIndex()) {
            progression(i, el.size, e.p.titre)
            val existant = deja[e.fichier]
            if (existant != null && e.p.taille > 0 && existant.taille == e.p.taille) dejaLa++
            else {
                existant?.let { supprimer(ctx, arbre, it.id) } // copie incomplète d'une fois précédente
                if (copierVerifie(ctx, e.p.uri, arbre, idDossier, e.fichier) != null) { copies++; octets += e.p.taille; echecsSuite = 0 }
                else {
                    lignes += "❌ Non copié : ${e.fichier}"
                    if (++echecsSuite >= 3) { interrompu = true; break }
                    continue
                }
            }
            for ((nomP, o) in e.paroles) {
                if (deja[nomP]?.taille == o.size.toLong()) continue
                ecrireTexte(ctx, arbre, idDossier, nomP, o)
                nbParoles++
            }
        }
        progression(el.size, el.size, "Liste de lecture…")
        ecrireTexte(ctx, arbre, idDossier, FICHIER_M3U, m3u(el))
        ecrireTexte(ctx, arbre, idDossier, FICHIER_PACK, json(nomPlaylist, el))
        lignes.add(0, "📦 Pack « $nomPlaylist » → dossier « $nom »")
        lignes.add(1, "✅ $copies chanson(s) copiée(s) et vérifiée(s) (${mo(octets)})" +
            (if (dejaLa > 0) " · $dejaLa déjà sur la clé" else "") + (if (nbParoles > 0) " · $nbParoles fichier(s) de paroles" else ""))
        lignes += "• Liste dans l'ordre : $FICHIER_M3U (lisible par la plupart des lecteurs) et $FICHIER_PACK (pour le Lecteur)"
        return RapportPack(lignes, interrompu = interrompu)
    }

    /** 🗜 Pack en un seul fichier zip (parties de moins de 4 Go). Les musiques ne sont pas recompressées : c'est rapide. */
    private fun exporterZip(
        ctx: Context, nomPlaylist: String, nom: String, el: List<Element>, arbre: Uri, racine: String, progression: (Int, Int, String) -> Unit,
    ): RapportPack {
        val parties = ArrayList<List<Element>>()
        var courant = ArrayList<Element>()
        var taille = 0L
        for (e in el) {
            val t = e.p.taille + e.paroles.sumOf { it.second.size.toLong() } + 2048
            if (courant.isNotEmpty() && taille + t > PARTIE_MAX) { parties += courant; courant = ArrayList(); taille = 0 }
            courant += e; taille += t
        }
        if (courant.isNotEmpty()) parties += courant
        val n = parties.size
        val signatureTout = el.joinToString("|") { "${it.fichier}:${it.p.taille}:${it.paroles.size}" }
        val base = Base.de(ctx)
        val presents = enfants(ctx, arbre, racine).associateBy { it.nom }
        val lignes = ArrayList<String>()
        lignes += "🗜 Pack « $nomPlaylist » → " + (if (n == 1) "fichier « $nom.zip »" else "$n fichiers zip (moins de 4 Go chacun)")
        var fait = 0; var octets = 0L; var interrompu = false
        for ((k, part) in parties.withIndex()) {
            val nomZip = if (n == 1) "$nom.zip" else "$nom (partie ${k + 1} sur $n).zip"
            val prefixe = if (n > 1) "Partie ${k + 1}/$n · " else ""
            val signature = Integer.toHexString("$signatureTout#$k".hashCode())
            val cle = "packzip:$arbre:$nomZip"
            val existant = presents[nomZip]
            if (existant != null && base.lire(cle) == "$signature:${existant.taille}") {
                lignes += "• $nomZip : déjà complet et vérifié sur la clé, pas recopié"
                fait += part.size
                continue
            }
            presents["$nomZip.part"]?.let { supprimer(ctx, arbre, it.id) }
            val cible = creer(ctx, arbre, racine, "$nomZip.part", "application/octet-stream")
            if (cible == null) { lignes += "❌ Impossible de créer $nomZip (clé débranchée ou protégée ?)"; interrompu = true; break }
            var attendu = 0
            val ok = try {
                attendu = remplirZip(ctx, ctx.contentResolver.openOutputStream(cible)!!, nomPlaylist, el, part, k, n, prefixe, fait, progression)
                fait += part.size
                true
            } catch (e: Exception) { false }
            if (!ok) {
                supprimer(ctx, cible)
                lignes += "❌ $nomZip : écriture interrompue (clé débranchée ou pleine ?)"
                interrompu = true; break
            }
            // Vérification : relit tout le fichier sur la clé (contrôle de chaque chanson)
            val lus = verifierZip(ctx, cible) { i -> progression(fait, el.size, "${prefixe}Vérification $i / $attendu…") }
            if (lus != attendu) {
                supprimer(ctx, cible)
                lignes += "❌ $nomZip : abîmé à la vérification ($lus / $attendu), effacé"
                interrompu = true; break
            }
            existant?.let { supprimer(ctx, arbre, it.id) }
            val finale = try { DocumentsContract.renameDocument(ctx.contentResolver, cible, nomZip) } catch (e: Exception) { null } ?: cible
            val t = tailleDe(ctx, finale)
            base.ecrire(cle, "$signature:$t")
            octets += t
            lignes += "✅ $nomZip : ${part.size} chanson(s), ${mo(t)} — vérifié" +
                (if (finale == cible) " (renomme-le en « $nomZip » sur un PC)" else "")
        }
        if (!interrompu) lignes += "• Dans chaque zip : les chansons, leurs paroles, $FICHIER_M3U et $FICHIER_PACK (l'ordre de la playlist)"
        return RapportPack(lignes, interrompu = interrompu)
    }

    /**
     * Écrit un zip de pack dans [sortie] : la liste d'abord (l'import connaît le nom et l'ordre avant les chansons),
     * puis les chansons (non recompressées) et leurs paroles. Retourne le nombre de fichiers écrits.
     */
    private fun remplirZip(
        ctx: Context, sortie: OutputStream, nomPlaylist: String, el: List<Element>, part: List<Element>, k: Int, n: Int,
        prefixe: String, depart: Int, progression: (Int, Int, String) -> Unit,
    ): Int {
        var attendu = 2
        ZipOutputStream(BufferedOutputStream(sortie, TAMPON)).use { z ->
            fun texte(nomE: String, o: ByteArray) {
                z.setLevel(Deflater.DEFAULT_COMPRESSION)
                z.putNextEntry(ZipEntry(nomE)); z.write(o); z.closeEntry()
            }
            texte(FICHIER_PACK, json(nomPlaylist, el, k + 1, n))
            texte(FICHIER_M3U, m3u(el))
            for ((i, e) in part.withIndex()) {
                progression(depart + i, el.size, prefixe + e.p.titre)
                z.setLevel(Deflater.NO_COMPRESSION)
                z.putNextEntry(ZipEntry(e.fichier))
                ctx.contentResolver.openInputStream(e.p.uri)!!.use { it.copyTo(z, TAMPON) }
                z.closeEntry()
                attendu++
                for ((nomP, o) in e.paroles) { texte(nomP, o); attendu++ }
            }
        }
        return attendu
    }

    // ----- ☁️ Pack à envoyer sur le Drive (lien à partager) -----

    /** Dossier de l'appli où le pack à envoyer est préparé (un seul à la fois : pas de place perdue). */
    fun dossierEnvoi(ctx: Context): File = File(ctx.getExternalFilesDir(null), "envoi").apply { mkdirs() }

    /** Prépare un seul fichier zip dans le téléphone, vérifié, prêt à envoyer sur le Drive. */
    fun exporterDrive(ctx: Context, nomPlaylist: String, pistes: List<Piste>, progression: (Int, Int, String) -> Unit): RapportPack {
        val nom = nomSain(nomPlaylist)
        progression(0, 0, "Préparation (paroles)…")
        val el = preparer(ctx, pistes)
        if (el.isEmpty()) return RapportPack(listOf("❌ Aucune chanson de cette playlist n'est sur le téléphone."))
        val dir = dossierEnvoi(ctx)
        dir.listFiles()?.forEach { it.delete() } // l'ancien pack envoyé : déjà sur le Drive
        val besoin = el.sumOf { it.p.taille + it.paroles.sumOf { p -> p.second.size.toLong() } } + 50L * 1048576
        if (dir.usableSpace < besoin)
            return RapportPack(listOf("❌ Pas assez de place sur le téléphone : il faut ${mo(besoin)} libres (il reste ${mo(dir.usableSpace)})."))
        val fichier = File(dir, "$nom.zip")
        val tmp = File(dir, "$nom.zip.part")
        val attendu = try {
            remplirZip(ctx, FileOutputStream(tmp), nomPlaylist, el, el, 0, 1, "", 0, progression)
        } catch (e: Exception) { tmp.delete(); return RapportPack(listOf("❌ Préparation du zip interrompue : ${e.message ?: "erreur"}"), interrompu = true) }
        val lus = verifierZip(ctx, Uri.fromFile(tmp)) { i -> progression(el.size, el.size, "Vérification $i / $attendu…") }
        if (lus != attendu || !tmp.renameTo(fichier)) {
            tmp.delete()
            return RapportPack(listOf("❌ Le zip est abîmé à la vérification ($lus / $attendu) : recommence."), interrompu = true)
        }
        val absentes = pistes.size - el.size
        return RapportPack(listOfNotNull(
            "☁️ Pack « $nomPlaylist » prêt : « ${fichier.name} »",
            "✅ ${el.size} titre(s), ${mo(fichier.length())} — vérifié",
            if (absentes > 0) "• $absentes titre(s) absent(s) du téléphone : non mis dans le pack" else null,
            "",
            "1. Touche « ☁️ Envoyer sur le Drive », puis « Enregistrer ».",
            "2. Dans Drive, sur le fichier : ⋮ → Partager → Accès général : « Tous les utilisateurs disposant du lien » → 🔗 Copier le lien.",
            "3. Envoie le lien par SMS ou WhatsApp.",
            "Chez l'autre : Lecteur → Playlists → 📥 Importer un pack → 🔗 Depuis un lien. Pas besoin de compte Google.",
        ), partage = fichier.absolutePath)
    }

    /** Ouvre directement Drive avec le zip (sinon le choix des applis de partage). */
    fun envoyerDrive(act: Activity, f: File) {
        if (!f.exists()) { Toast.makeText(act, "Le pack n'est plus là : refais-le", Toast.LENGTH_SHORT).show(); return }
        val uri = androidx.core.content.FileProvider.getUriForFile(act, act.packageName + ".fichiers", f)
        val i = Intent(Intent.ACTION_SEND).apply {
            type = "application/zip"
            putExtra(Intent.EXTRA_STREAM, uri)
            clipData = ClipData.newRawUri(f.name, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        try { act.startActivity(Intent(i).setPackage("com.google.android.apps.docs")) }
        catch (e: Exception) { act.startActivity(Intent.createChooser(i, "Envoyer le pack")) }
    }

    /** Relit le zip en entier (Android contrôle chaque fichier) ; retourne le nombre de fichiers bons, -1 si abîmé. */
    private fun verifierZip(ctx: Context, uri: Uri, avance: (Int) -> Unit): Int = try {
        var n = 0
        ZipInputStream(BufferedInputStream(ctx.contentResolver.openInputStream(uri)!!, TAMPON)).use { z ->
            val tampon = ByteArray(1 shl 16)
            while (z.nextEntry != null) {
                while (z.read(tampon) > 0) { }
                n++
                avance(n)
            }
        }
        n
    } catch (e: Exception) { -1 }

    // ----- 📥 Import -----

    private class Entree(val fichier: String, val titre: String, val artiste: String, val e: String = "", val video: Boolean = false)

    /** Sans indication du pack, seuls les .mkv sont sûrement des vidéos (mp4 et webm peuvent être du son). */
    private fun estVideo(en: Entree?, f: String) = en?.video ?: f.endsWith(".mkv", true)

    private fun lireJson(txt: String?): Pair<String?, List<Entree>>? = try {
        val o = JSONObject(txt ?: "")
        val t = o.optJSONArray("pistes") ?: JSONArray()
        o.optString("nom").ifEmpty { null } to (0 until t.length()).map { i ->
            t.getJSONObject(i).let { Entree(it.optString("fichier"), it.optString("titre"), it.optString("artiste"), it.optString("e"), it.optBoolean("video")) }
        }
    } catch (e: Exception) { null }

    private fun lireM3u(txt: String?): List<Entree> =
        txt?.lines()?.map { it.trim() }?.filter { it.isNotEmpty() && !it.startsWith("#") }?.map {
            val f = it.substringAfterLast('/').substringAfterLast('\\')
            Entree(f, f.substringBeforeLast('.'), "")
        } ?: emptyList()

    private fun extParoles(f: String): String? = paroles.sortedByDescending { it.length }.firstOrNull { f.endsWith(".$it", true) }

    /** Dossier Music/<nom>/ (ou Movies/<nom>/ pour les vidéos) sur le téléphone. */
    private class Destination(val arbre: Uri, val id: String, val nom: String, val racine: String) {
        val chemin = Environment.getExternalStorageDirectory().absolutePath + "/$racine/$nom/"
        val texte get() = "$racine/$nom/"
    }

    private fun destination(ctx: Context, arbre: Uri, nomPlaylist: String, racine: String = "Music"): Destination? {
        val nom = nomSain(nomPlaylist)
        val idRacine = DocumentsContract.getTreeDocumentId(arbre).let { if (it.endsWith(":")) it + racine else it }
        return dossier(ctx, arbre, idRacine, nom)?.let { Destination(arbre, it, nom, racine) }
    }

    /** Où ranger un pack importé : la musique dans Music/<nom>/, les vidéos dans Movies/<nom>/. */
    private class Rangement(val ctx: Context, val nomPlaylist: String) {
        private val dests = HashMap<Boolean, Destination?>()
        private val dejas = HashMap<Boolean, Map<String, Enfant>>()

        fun dest(video: Boolean): Destination? = dests.getOrPut(video) {
            val arbre = if (video) Acces.arbreEcriture(ctx, "Movies") else Acces.arbreMusique(ctx)
            arbre?.let { destination(ctx, it, nomPlaylist, if (video) "Movies" else "Music") }
        }

        fun deja(video: Boolean): Map<String, Enfant> = dejas.getOrPut(video) {
            dest(video)?.let { d -> enfants(ctx, d.arbre, d.id).associateBy { it.nom } } ?: emptyMap()
        }

        val utilisees: List<Destination> get() = dests.values.filterNotNull().sortedBy { it.racine != "Music" }
    }

    /** 📁 Import d'un pack en dossier. */
    fun importer(ctx: Context, arbre: Uri, progression: (Int, Int, String) -> Unit): RapportPack {
        if (Acces.arbreMusique(ctx) == null) return RapportPack(emptyList(), musiqueRefusee = true)
        val racine = DocumentsContract.getTreeDocumentId(arbre)
        val contenu = enfants(ctx, arbre, racine)
        val parNom = contenu.associateBy { it.nom }
        val nomDossierPack = racine.substringAfterLast('/').substringAfterLast(':').ifEmpty { "Pack" }

        // Nom et ordre : fichier du Lecteur, sinon la liste .m3u, sinon les fichiers audio du dossier
        val json = lireJson(parNom[FICHIER_PACK]?.let { Acces.lireTexte(ctx, DocumentsContract.buildDocumentUriUsingTree(arbre, it.id)) })
        val nomPlaylist = json?.first ?: nomDossierPack
        var entrees = json?.second ?: emptyList()
        if (entrees.isEmpty()) entrees = lireM3u(contenu.firstOrNull { it.nom.endsWith(".m3u", true) || it.nom.endsWith(".m3u8", true) }
            ?.let { Acces.lireTexte(ctx, DocumentsContract.buildDocumentUriUsingTree(arbre, it.id)) })
        if (entrees.isEmpty()) entrees = contenu.filter { it.nom.substringAfterLast('.', "").lowercase() in audio }.sortedBy { it.nom.lowercase() }
            .map { Entree(it.nom, it.nom.substringBeforeLast('.'), "") }
        if (entrees.isEmpty()) return RapportPack(listOf("❌ Aucune chanson trouvée dans ce dossier. Choisis le dossier du pack (celui qui contient les chansons)."))
        if (entrees.any { estVideo(it, it.fichier) } && Acces.arbreEcriture(ctx, "Movies") == null) return RapportPack(emptyList(), filmsRefuse = true)

        val rang = Rangement(ctx, nomPlaylist)
        val parEmp = Bibliotheque.parEmpreinte()
        val lignes = ArrayList<String>()
        val pourPlaylist = ArrayList<Triple<String, String, String>>()
        val aScanner = ArrayList<String>()
        var copies = 0; var connues = 0; var manquantes = 0; var nbParoles = 0; var echecsSuite = 0; var interrompu = false
        for ((i, en) in entrees.withIndex()) {
            progression(i, entrees.size, en.titre)
            val src = parNom[en.fichier]
            if (src == null) { manquantes++; lignes += "❌ Absent du pack : ${en.fichier}"; continue }
            val video = estVideo(en, en.fichier)
            val dest = rang.dest(video) ?: return RapportPack(listOf("❌ Impossible de créer ${if (video) "Movies" else "Music"}/${nomSain(nomPlaylist)} sur le téléphone."))
            val dejaDest = rang.deja(video)
            val uriSrc = DocumentsContract.buildDocumentUriUsingTree(arbre, src.id)
            val e = en.e.ifEmpty { null } ?: Bibliotheque.empreinte(ctx, uriSrc, src.taille) ?: "chemin:${dest.texte}${en.fichier}"
            val existante = parEmp[e]
            val dejaLa = dejaDest[en.fichier]
            when {
                existante != null -> { connues++; lignes += "• Déjà sur le téléphone : ${existante.titre} (${existante.dossier}) — pas recopiée" }
                dejaLa != null && dejaLa.taille == src.taille -> connues++
                else -> {
                    dejaLa?.let { supprimer(ctx, dest.arbre, it.id) }
                    if (copierVerifie(ctx, uriSrc, dest.arbre, dest.id, en.fichier) != null) { copies++; echecsSuite = 0; aScanner += dest.chemin + en.fichier }
                    else {
                        lignes += "❌ Non copié : ${en.fichier}"
                        if (++echecsSuite >= 3) { interrompu = true; break }
                        continue
                    }
                }
            }
            pourPlaylist += Triple(e, en.titre.ifEmpty { en.fichier.substringBeforeLast('.') }, en.artiste)
            if (existante == null) {
                val base = en.fichier.substringBeforeLast('.')
                for (ext in paroles) {
                    val p = parNom["$base.$ext"] ?: continue
                    if (dejaDest["$base.$ext"]?.taille == p.taille) continue
                    if (copierVerifie(ctx, DocumentsContract.buildDocumentUriUsingTree(arbre, p.id), dest.arbre, dest.id, "$base.$ext") != null) nbParoles++
                }
            }
        }
        return finir(ctx, nomPlaylist, rang, pourPlaylist, aScanner, lignes, copies, connues, nbParoles, manquantes, interrompu)
    }

    /** 🗜 Import d'un pack en fichier(s) zip : toutes les parties choisies sont lues l'une après l'autre. */
    fun importerZips(ctx: Context, zips: List<Uri>, progression: (Int, Int, String) -> Unit): RapportPack {
        if (Acces.arbreMusique(ctx) == null) return RapportPack(emptyList(), musiqueRefusee = true)
        val liste = zips.map { it to (nomAffiche(ctx, it) ?: "Pack.zip") }.sortedBy { it.second.lowercase() }
        val parEmp = Bibliotheque.parEmpreinte()
        val lignes = ArrayList<String>()
        val aScanner = ArrayList<String>()
        var nomPlaylist: String? = null
        var ordre: List<Entree> = emptyList()
        var nbParties = 0
        val trouves = LinkedHashMap<String, String>() // fichier → empreinte
        val ecrites = HashMap<String, Destination>() // chansons copiées : leurs paroles suivent, au même endroit
        var rang: Rangement? = null
        var copies = 0; var connues = 0; var nbParoles = 0; var interrompu = false

        fun rangement(nomZip: String): Rangement {
            rang?.let { return it }
            val nom = nomPlaylist ?: nomZip.substringBeforeLast('.').replace(Regex("""\s*\(partie \d+ sur \d+\)\s*$"""), "")
            nomPlaylist = nom
            return Rangement(ctx, nom).also { rang = it }
        }

        for ((uri, nomZip) in liste) {
            try {
                ZipInputStream(BufferedInputStream(ctx.contentResolver.openInputStream(uri)!!, TAMPON)).use { z ->
                    while (true) {
                        val entree = z.nextEntry ?: break
                        if (entree.isDirectory) continue
                        val f = entree.name.substringAfterLast('/')
                        val ext = f.substringAfterLast('.', "").lowercase()
                        when {
                            f == FICHIER_PACK -> {
                                val txt = z.readBytes().toString(Charsets.UTF_8)
                                lireJson(txt)?.let { (nom, l) ->
                                    if (nomPlaylist == null && nom != null) nomPlaylist = nom
                                    if (ordre.isEmpty()) ordre = l
                                }
                                try { nbParties = maxOf(nbParties, JSONObject(txt).optInt("parties", 1)) } catch (e: Exception) { }
                                // Pack avec vidéos : Movies doit être autorisé avant de copier quoi que ce soit
                                if (ordre.any { it.video } && Acces.arbreEcriture(ctx, "Movies") == null) return RapportPack(emptyList(), filmsRefuse = true)
                            }
                            ext == "m3u" || ext == "m3u8" -> { val l = lireM3u(z.readBytes().toString(Charsets.UTF_8)); if (ordre.isEmpty()) ordre = l }
                            ext in audio -> {
                                val en = ordre.firstOrNull { it.fichier == f }
                                val video = estVideo(en, f)
                                if (video && Acces.arbreEcriture(ctx, "Movies") == null) return RapportPack(emptyList(), filmsRefuse = true)
                                val r = rangement(nomZip)
                                val d = r.dest(video) ?: throw IllegalStateException(if (video) "Movies" else "Music")
                                progression(trouves.size, maxOf(ordre.size, trouves.size + 1), f.substringBeforeLast('.'))
                                val eJson = en?.e?.ifEmpty { null }
                                val connue = eJson?.let { parEmp[it] }
                                val dejaLa = r.deja(video)[f]
                                when {
                                    connue != null -> { connues++; trouves[f] = eJson!!; lignes += "• Déjà sur le téléphone : ${connue.titre} (${connue.dossier}) — pas recopiée" }
                                    dejaLa != null && dejaLa.taille > 0 && (eJson == null || eJson.startsWith("${dejaLa.taille}-")) -> {
                                        connues++
                                        trouves[f] = Bibliotheque.empreinte(ctx, DocumentsContract.buildDocumentUriUsingTree(d.arbre, dejaLa.id), 0) ?: "chemin:${d.texte}$f"
                                    }
                                    else -> {
                                        dejaLa?.let { supprimer(ctx, d.arbre, it.id) }
                                        val cible = creer(ctx, d.arbre, d.id, f) ?: throw IllegalStateException(d.racine)
                                        try {
                                            ctx.contentResolver.openOutputStream(cible)!!.use { z.copyTo(it, TAMPON) }
                                        } catch (e: Exception) { supprimer(ctx, cible); throw e }
                                        val e = Bibliotheque.empreinte(ctx, cible, 0) ?: "chemin:${d.texte}$f"
                                        val existe = parEmp[e]
                                        if (existe != null) {
                                            supprimer(ctx, cible); connues++
                                            lignes += "• Déjà sur le téléphone : ${existe.titre} (${existe.dossier}) — pas recopiée"
                                        } else { copies++; aScanner += d.chemin + f; ecrites[f.substringBeforeLast('.')] = d }
                                        trouves[f] = e
                                    }
                                }
                            }
                            extParoles(f) != null -> {
                                val baseF = f.dropLast(extParoles(f)!!.length + 1)
                                val d = ecrites[baseF]
                                if (d != null && rang?.deja(d.racine == "Movies")?.get(f) == null) {
                                    creer(ctx, d.arbre, d.id, f, "application/octet-stream")?.let { cible ->
                                        try { ctx.contentResolver.openOutputStream(cible)!!.use { z.copyTo(it, TAMPON) }; nbParoles++ } catch (e: Exception) { supprimer(ctx, cible) }
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (e: Exception) {
                lignes += "❌ $nomZip : lecture interrompue (clé débranchée, place insuffisante ou fichier abîmé)."
                interrompu = true
                break
            }
        }
        val r = rang ?: return RapportPack(listOf("❌ Aucune chanson trouvée dans ce fichier zip."), interrompu = interrompu)
        // L'ordre de la playlist : celui du pack, sinon celui du zip
        val pourPlaylist = ArrayList<Triple<String, String, String>>()
        var manquantes = 0
        if (ordre.isNotEmpty()) for (en in ordre) {
            val e = trouves[en.fichier]
            if (e == null) { manquantes++; continue }
            pourPlaylist += Triple(e, en.titre.ifEmpty { en.fichier.substringBeforeLast('.') }, en.artiste)
        }
        val dansListe = ordre.map { it.fichier }.toHashSet()
        trouves.filterKeys { it !in dansListe }.forEach { (f, e) -> pourPlaylist += Triple(e, f.substringBeforeLast('.'), "") }
        if (manquantes > 0 && !interrompu) lignes += if (nbParties > liste.size)
            "• Ce pack a $nbParties parties et tu en as choisi ${liste.size} : importe aussi les autres (rien ne sera recopié)."
            else "• $manquantes chanson(s) de la liste absente(s) du zip"
        return finir(ctx, r.nomPlaylist, r, pourPlaylist, aScanner, lignes, copies, connues, nbParoles, if (nbParties > liste.size) 0 else manquantes, interrompu)
    }

    private fun finir(
        ctx: Context, nomPlaylist: String, rang: Rangement, pourPlaylist: List<Triple<String, String, String>>, aScanner: List<String>,
        lignes: MutableList<String>, copies: Int, connues: Int, nbParoles: Int, manquantes: Int, interrompu: Boolean,
    ): RapportPack {
        val base = Base.de(ctx)
        val existante = base.playlists().firstOrNull { it.nom.equals(nomPlaylist, true) }
        val id = existante?.id ?: base.creerPlaylist(nomPlaylist)
        val ajoutees = base.ajouterEmpreintes(id, pourPlaylist)
        if (aScanner.isNotEmpty()) MediaScannerConnection.scanFile(ctx.applicationContext, aScanner.toTypedArray(), null, null)
        LecteurParoles.vider()
        Bibliotheque.aRecharger = true
        lignes.add(0, "📥 Pack « $nomPlaylist » → " + rang.utilisees.joinToString(" et ") { it.texte }.ifEmpty { "Music/${nomSain(nomPlaylist)}/" })
        lignes.add(1, "✅ $copies fichier(s) copié(s) et vérifié(s)" + (if (connues > 0) " · $connues déjà présent(s)" else "") +
            (if (nbParoles > 0) " · $nbParoles fichier(s) de paroles ou sous-titres" else "") + (if (manquantes > 0) " · $manquantes manquant(s)" else ""))
        lignes.add(2, if (existante == null) "✅ Playlist « $nomPlaylist » créée ($ajoutees titres)"
            else "✅ Playlist « ${existante.nom} » existante : +$ajoutees titre(s) ajouté(s) à la fin")
        if (interrompu) lignes += "⚠️ Import interrompu. Rebranche la clé puis touche « Reprendre » : ce qui est déjà copié ne sera pas recopié."
        return RapportPack(lignes, interrompu = interrompu)
    }

    // ----- 📦 Pack dézippé à la main dans un dossier -----

    /** Cherche les packs dézippés (fichier pack-lecteur.json à côté des chansons) pas encore proposés. */
    fun chercherPacks(ctx: Context, pistes: List<Piste>): List<PackTrouve> {
        if (!Acces.aUnAcces(ctx)) return emptyList()
        val base = Base.de(ctx)
        val res = ArrayList<PackTrouve>()
        for ((d, l) in pistes.groupBy { it.dossier }) {
            val u = Acces.uriFichier(ctx, l.first().volume, d, FICHIER_PACK) ?: continue
            val txt = Acces.lireTexte(ctx, u) ?: continue
            val (nom, entrees) = lireJson(txt) ?: continue
            val cle = "pack_vu:$d:${Integer.toHexString(txt.hashCode())}"
            if (base.lire(cle) != null) continue
            val parNom = l.associateBy { it.nom }
            val elements = entrees.mapNotNull { en ->
                val p = parNom[en.fichier] ?: return@mapNotNull null
                val e = Actions.empreinte(ctx, p) ?: en.e.ifEmpty { null } ?: return@mapNotNull null
                Triple(e, en.titre.ifEmpty { p.titre }, en.artiste)
            }
            if (elements.isNotEmpty()) res += PackTrouve(d, nom ?: d.trimEnd('/').substringAfterLast('/'), elements, cle)
        }
        return res
    }

    /** Crée (ou complète) la playlist d'un pack dézippé ; le pack n'est plus proposé ensuite. */
    fun creerPlaylist(ctx: Context, p: PackTrouve): RapportPack {
        val base = Base.de(ctx)
        val existante = base.playlists().firstOrNull { it.nom.equals(p.nom, true) }
        val id = existante?.id ?: base.creerPlaylist(p.nom)
        val n = base.ajouterEmpreintes(id, p.elements)
        base.ecrire(p.cle, "1")
        return RapportPack(listOf(
            "📦 Pack dézippé « ${p.nom} » (${p.dossier.trimEnd('/')})",
            if (existante == null) "✅ Playlist « ${p.nom} » créée ($n titres, dans l'ordre du pack)" else "✅ Playlist « ${existante.nom} » existante : +$n titre(s) ajouté(s) à la fin",
            "Aucun fichier copié : les chansons restent où tu les as dézippées.",
        ))
    }

    fun oublier(ctx: Context, p: PackTrouve) = Base.de(ctx).ecrire(p.cle, "non")

    // ----- Fenêtre de rapport -----

    fun montrerRapport(act: Activity, titre: String, r: RapportPack, reprendre: (() -> Unit)? = null) {
        val t = r.lignes.joinToString("\n")
        val d = AlertDialog.Builder(act)
            .setTitle(titre)
            .setMessage(t)
            .setNeutralButton("📋 Copier") { _, _ ->
                (act.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager)
                    .setPrimaryClip(ClipData.newPlainText("Lecteur", "$titre — ${Format.date(System.currentTimeMillis())}\n$t"))
                Toast.makeText(act, "📋 Copié : colle-le dans la conversation", Toast.LENGTH_SHORT).show()
            }
        val f = r.partage?.let { File(it) }
        if (f != null) d.setPositiveButton("☁️ Envoyer sur le Drive") { _, _ -> envoyerDrive(act, f) }.setNegativeButton("Plus tard", null)
        else if (r.interrompu && reprendre != null) d.setPositiveButton("🔁 Reprendre") { _, _ -> reprendre() }.setNegativeButton("Plus tard", null)
        else d.setPositiveButton("OK", null)
        d.show()
    }
}
