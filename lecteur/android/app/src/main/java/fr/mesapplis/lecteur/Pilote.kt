package fr.mesapplis.lecteur

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.Socket
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.Executors
import java.util.concurrent.Future
import java.util.concurrent.TimeUnit

/**
 * 🎮 Piloter un autre appareil (la tablette) depuis le Lecteur de ce téléphone.
 * Les appareils déjà scannés sont retenus ; si l'adresse change (nouveau point d'accès), on retrouve l'appareil tout seul
 * en cherchant sur le réseau celui qui connaît le même code secret.
 */
object Pilote {
    private const val CLE_APPAREILS = "pilote_appareils"
    private const val CLE_ACTUEL = "pilote_actuel"

    class Appareil(val nom: String, val lien: String) {
        val base: String get() = lien.substringBefore("/?")
        val code: String get() = lien.substringAfter("k=", "").substringBefore('&')
    }

    /** Un lien de télécommande valable (venu du QR ou collé). */
    fun lienValide(texte: String?): String? {
        val t = texte?.trim() ?: return null
        val m = Regex("""https?://[\w.\-]+:\d+/?\?k=[a-z0-9]{6,}""").find(t) ?: return null
        return m.value.replace(Regex("""(:\d+)\?k="""), "$1/?k=")
    }

    fun appareils(ctx: Context): List<Appareil> = try {
        val t = JSONArray(Base.de(ctx).lire(CLE_APPAREILS) ?: "[]")
        (0 until t.length()).map { t.getJSONObject(it).let { o -> Appareil(o.getString("n"), o.getString("l")) } }
    } catch (e: Exception) { emptyList() }

    /** Retient l'appareil (le même code remplace l'ancienne adresse) et le met en premier. */
    fun memoriser(ctx: Context, a: Appareil) {
        val l = listOf(a) + appareils(ctx).filter { it.code != a.code }
        val t = JSONArray()
        l.forEach { t.put(JSONObject().put("n", it.nom).put("l", it.lien)) }
        Base.de(ctx).ecrire(CLE_APPAREILS, t.toString())
        Base.de(ctx).ecrire(CLE_ACTUEL, a.lien)
    }

    fun oublier(ctx: Context, a: Appareil) {
        val t = JSONArray()
        appareils(ctx).filter { it.code != a.code }.forEach { t.put(JSONObject().put("n", it.nom).put("l", it.lien)) }
        Base.de(ctx).ecrire(CLE_APPAREILS, t.toString())
    }

    fun actuel(ctx: Context): Appareil? {
        val l = Base.de(ctx).lire(CLE_ACTUEL) ?: return appareils(ctx).firstOrNull()
        return appareils(ctx).firstOrNull { it.lien == l } ?: appareils(ctx).firstOrNull()
    }

    // ----- Réseau -----

    fun get(url: String, delai: Int = 4000): String? = try {
        (URL(url).openConnection() as HttpURLConnection).run {
            connectTimeout = delai; readTimeout = delai
            useCaches = false
            try { if (responseCode == 200) inputStream.use { String(it.readBytes()) } else null } finally { disconnect() }
        }
    } catch (e: Exception) { null }

    fun commande(a: Appareil, action: String, v: String? = null): JSONObject? {
        val q = StringBuilder("${a.base}/cmd?k=${a.code}&a=$action")
        if (v != null) q.append("&v=").append(URLEncoder.encode(v, "UTF-8"))
        return get(q.toString())?.let { try { JSONObject(it) } catch (e: Exception) { null } }
    }

    fun etat(a: Appareil): JSONObject? =
        get("${a.base}/etat?k=${a.code}", 2500)?.let { try { JSONObject(it) } catch (e: Exception) { null } }

    /** Nom de l'appareil s'il répond avec ce code, sinon null. */
    fun nom(a: Appareil, delai: Int = 2500): String? =
        get("${a.base}/info?k=${a.code}", delai)?.let { try { JSONObject(it).optString("nom").ifEmpty { null } } catch (e: Exception) { null } }

    /**
     * L'adresse a changé : on essaie toutes les adresses de notre réseau (point d'accès ou Wi-Fi, 254 adresses)
     * et on garde celle qui répond avec le même code. Quelques secondes au plus.
     */
    fun rechercher(ctx: Context, a: Appareil): Appareil? {
        val port = a.base.substringAfterLast(':').toIntOrNull() ?: Telecommande.PORT
        val reseaux = try {
            NetworkInterface.getNetworkInterfaces()?.toList().orEmpty().filter { it.isUp && !it.isLoopback && !it.name.startsWith("rmnet") && !it.name.startsWith("tun") }
                .flatMap { n -> n.inetAddresses.toList().filter { it is Inet4Address && it.isSiteLocalAddress }.map { it.hostAddress!! } }
        } catch (e: Exception) { emptyList() }
        if (reseaux.isEmpty()) return null
        val pool = Executors.newFixedThreadPool(48)
        try {
            val essais = ArrayList<Future<String?>>()
            for (moi in reseaux) {
                val debut = moi.substringBeforeLast('.')
                for (i in 1..254) {
                    val ip = "$debut.$i"
                    if (ip == moi) continue
                    essais += pool.submit<String?> {
                        try { Socket().use { it.connect(InetSocketAddress(ip, port), 400) }; ip } catch (e: Exception) { null }
                    }
                }
            }
            for (f in essais) {
                val ip = try { f.get(6, TimeUnit.SECONDS) } catch (e: Exception) { null } ?: continue
                val candidat = Appareil(a.nom, "http://$ip:$port/?k=${a.code}")
                val n = nom(candidat) ?: continue
                val trouve = Appareil(n, candidat.lien)
                memoriser(ctx, trouve)
                return trouve
            }
        } finally { pool.shutdownNow() }
        return null
    }
}
