package fr.mesapplis.lecteur

import android.content.Context
import android.os.Bundle
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import org.json.JSONArray
import org.json.JSONObject

/**
 * 🎤 Karaoké : prénom du chanteur sur chaque titre de la file, file équitable (chacun son tour),
 * et historique « qui a chanté quoi » gardé d'une soirée à l'autre (dans la base, sauvegardé et fusionné).
 */
object Karaoke {
    const val CLE_HISTORIQUE = "karaoke_hist"
    private const val MAX = 3000

    class Passage(val nom: String, val titre: String, val quand: Long)

    fun chanteur(item: MediaItem?): String? = item?.mediaMetadata?.extras?.getString("chanteur")?.takeIf { it.isNotBlank() }

    /** Téléphone (ou page Chrome) qui a inscrit la chanson : lui seul (et l'organisateur) peut la retirer. */
    fun auteur(item: MediaItem?): String? = item?.mediaMetadata?.extras?.getString("auteur")?.takeIf { it.isNotBlank() }

    fun avecChanteur(item: MediaItem, nom: String, auteur: String? = null): MediaItem {
        val md = item.mediaMetadata
        val ex = Bundle(md.extras ?: Bundle()).apply { putString("chanteur", nom); if (!auteur.isNullOrBlank()) putString("auteur", auteur) }
        return item.buildUpon().setMediaMetadata(md.buildUpon().setExtras(ex).build()).build()
    }

    // ----- File équitable -----

    /**
     * Ajoute le titre de [nom] dans la file, à sa juste place : une personne seule enchaîne ses chansons ;
     * dès que d'autres chanteurs s'inscrivent, chacun son tour (celui qui vient de chanter passe en dernier).
     * Retourne la place dans la file (1 = juste après le titre en cours).
     */
    fun inscrire(p: Player, item: MediaItem, nom: String, auteur: String? = null): Int {
        val nouveau = avecChanteur(item, nom, auteur)
        if (p.mediaItemCount == 0) {
            p.setMediaItem(nouveau); p.prepare(); p.play(); return 0
        }
        p.shuffleModeEnabled = false
        val cur = p.currentMediaItemIndex
        val apres = (cur + 1 until p.mediaItemCount).map { p.getMediaItemAt(it) }
        val chantes = apres.filter { chanteur(it) != null } + nouveau
        val autres = apres.filter { chanteur(it) == null }
        val ordre = equitable(chantes, chanteur(p.currentMediaItem))
        if (apres.isNotEmpty()) p.removeMediaItems(cur + 1, p.mediaItemCount)
        p.addMediaItems(ordre + autres)
        if (p.playbackState == Player.STATE_ENDED || p.playbackState == Player.STATE_IDLE) { p.prepare() }
        return ordre.indexOf(nouveau) + 1
    }

    /** Tours de chant : un titre par chanteur et par tour, dans l'ordre d'arrivée ; celui qui chante maintenant passe en fin de tour. */
    fun equitable(items: List<MediaItem>, actuel: String?): List<MediaItem> {
        val parChanteur = LinkedHashMap<String, ArrayDeque<MediaItem>>()
        for (it in items) parChanteur.getOrPut(Texte.simplifier(chanteur(it)!!.trim())) { ArrayDeque() }.addLast(it)
        val noms = parChanteur.keys.toMutableList()
        actuel?.let { a -> val k = Texte.simplifier(a.trim()); if (noms.remove(k)) noms.add(k) }
        val res = ArrayList<MediaItem>(items.size)
        while (res.size < items.size) for (n in noms) parChanteur[n]?.removeFirstOrNull()?.let { res += it }
        return res
    }

    /** Les prochains chanteurs (après le titre en cours), dans l'ordre de passage : index dans la file → titre. */
    fun prochains(p: Player): List<Pair<Int, MediaItem>> {
        if (p.mediaItemCount == 0) return emptyList()
        return (p.currentMediaItemIndex + 1 until p.mediaItemCount).map { it to p.getMediaItemAt(it) }.filter { chanteur(it.second) != null }
    }

    // ----- Historique -----

    fun historique(ctx: Context): List<Passage> = try {
        val t = JSONArray(Base.de(ctx).lire(CLE_HISTORIQUE) ?: "[]")
        (0 until t.length()).map { t.getJSONObject(it).let { o -> Passage(o.optString("n"), o.optString("t"), o.optLong("d")) } }
    } catch (e: Exception) { emptyList() }

    /** Titre chanté (noté quand il commence). */
    fun noter(ctx: Context, nom: String, titre: String) {
        val base = Base.de(ctx)
        val t = try { JSONArray(base.lire(CLE_HISTORIQUE) ?: "[]") } catch (e: Exception) { JSONArray() }
        t.put(JSONObject().put("n", nom.trim()).put("t", titre).put("d", System.currentTimeMillis()))
        val garde = if (t.length() > MAX) JSONArray().apply { for (i in t.length() - MAX until t.length()) put(t.get(i)) } else t
        base.ecrire(CLE_HISTORIQUE, garde.toString())
    }

    /** Pour chaque titre (simplifié) : les prénoms qui l'ont chanté, du plus récent au plus ancien. */
    fun chanteursParTitre(ctx: Context): Map<String, List<String>> =
        historique(ctx).sortedByDescending { it.quand }.groupBy { Texte.simplifier(it.titre) }
            .mapValues { (_, l) -> l.map { it.nom }.distinctBy { Texte.simplifier(it) }.take(6) }

    /** Fusion de sauvegardes : on ajoute les passages qui manquent (rien n'est perdu). Retourne le nombre ajouté. */
    fun fusionner(actuel: String?, recu: String?): Pair<String, Int> {
        val a = try { JSONArray(actuel ?: "[]") } catch (e: Exception) { JSONArray() }
        val r = try { JSONArray(recu ?: "[]") } catch (e: Exception) { JSONArray() }
        val cles = HashSet<String>()
        for (i in 0 until a.length()) a.optJSONObject(i)?.let { cles += "${it.optString("n")}|${it.optString("t")}|${it.optLong("d")}" }
        var ajoutes = 0
        for (i in 0 until r.length()) {
            val o = r.optJSONObject(i) ?: continue
            if (cles.add("${o.optString("n")}|${o.optString("t")}|${o.optLong("d")}")) { a.put(o); ajoutes++ }
        }
        return a.toString() to ajoutes
    }
}
