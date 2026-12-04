package fr.mesapplis.lecteur

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

/**
 * 🔄 Mise à jour du Lecteur depuis la page « Releases » du dépôt GitHub (lecture seule, sans compte).
 * Rien ne part du téléphone : l'appli demande seulement le numéro de la dernière version.
 * Vérification automatique une fois par jour au plus (si internet) ; playlists et favoris sont gardés.
 */
object MiseAJour {
    private const val API = "https://api.github.com/repos/mltfrdam-bot/mes-applis/releases/tags/lecteur"
    const val LIEN = "https://github.com/mltfrdam-bot/mes-applis/releases/download/lecteur/Lecteur.apk"
    private const val JOUR = 20 * 3600_000L

    class Info(val numero: Int, val url: String, val taille: Long)

    private val principal = Handler(Looper.getMainLooper())
    @Volatile private var enCours = false

    fun installee(ctx: Context): Int = try {
        val p = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
        if (Build.VERSION.SDK_INT >= 28) p.longVersionCode.toInt() else @Suppress("DEPRECATION") p.versionCode
    } catch (e: Exception) { 0 }

    private fun dossier(ctx: Context) = File(ctx.getExternalFilesDir(null), "maj").apply { mkdirs() }

    private fun connexion(url: String) = (URL(url).openConnection() as HttpURLConnection).apply {
        connectTimeout = 15_000; readTimeout = 30_000
        setRequestProperty("User-Agent", "Lecteur-Android")
        setRequestProperty("Accept", "application/vnd.github+json")
    }

    /** Dernière version publiée, ou null (pas d'internet…). À appeler hors de l'écran (réseau). */
    private fun chercher(): Info? = try {
        val c = connexion(API)
        val o = JSONObject(c.inputStream.use { it.readBytes().toString(Charsets.UTF_8) })
        c.disconnect()
        val numero = Regex("""n°\s*(\d+)""").find(o.optString("body"))?.groupValues?.get(1)?.toInt() ?: 0
        val assets = o.getJSONArray("assets")
        val apk = (0 until assets.length()).map { assets.getJSONObject(it) }.firstOrNull { it.optString("name") == "Lecteur.apk" }
        if (numero > 0 && apk != null) Info(numero, apk.optString("browser_download_url", LIEN), apk.optLong("size")) else null
    } catch (e: Exception) { null }

    private fun mo(o: Long) = String.format("%.0f Mo", o / 1048576.0)

    /** À l'ouverture : au plus une fois par jour, propose la nouvelle version s'il y en a une. */
    fun verifierAuto(act: Activity) {
        reprendre(act)
        val base = Base.de(act)
        val vu = base.lire("maj_vue")?.toLongOrNull() ?: 0L
        if (enCours || System.currentTimeMillis() - vu < JOUR) return
        if (base.lire("maj_a_installer") != "1") dossier(act).listFiles()?.forEach { it.delete() } // ancienne mise à jour déjà installée
        enCours = true
        Thread {
            val info = chercher()
            principal.post {
                enCours = false
                if (info != null) base.ecrire("maj_vue", System.currentTimeMillis().toString())
                if (info != null && info.numero > installee(act) && !act.isFinishing) proposer(act, info)
            }
        }.start()
    }

    /** Bouton « 🔄 Mettre à jour » de l'Aide. */
    fun verifierMain(act: Activity) {
        if (enCours) return
        enCours = true
        Toast.makeText(act, "🔄 Recherche d'une nouvelle version…", Toast.LENGTH_SHORT).show()
        Thread {
            val info = chercher()
            principal.post {
                enCours = false
                if (act.isFinishing) return@post
                when {
                    info == null -> Toast.makeText(act, "Pas de réponse : vérifie internet (Wi-Fi ou données), puis réessaie.", Toast.LENGTH_LONG).show()
                    info.numero <= installee(act) -> AlertDialog.Builder(act).setTitle("✅ Lecteur à jour")
                        .setMessage("Tu as déjà la dernière version (n° ${installee(act)}).").setPositiveButton("OK", null).show()
                    else -> proposer(act, info)
                }
            }
        }.start()
    }

    private fun proposer(act: Activity, info: Info) {
        AlertDialog.Builder(act)
            .setTitle("🔄 Nouvelle version du Lecteur")
            .setMessage("Version n° ${info.numero} disponible (tu as la n° ${installee(act)}), ${mo(info.taille)}.\n\nTes playlists, chansons et favoris sont gardés.")
            .setPositiveButton("Mettre à jour") { _, _ -> telecharger(act, info) }
            .setNegativeButton("Plus tard", null)
            .show()
    }

    private fun telecharger(act: Activity, info: Info) {
        val pad = (20 * act.resources.displayMetrics.density).toInt()
        val barre = ProgressBar(act, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100; isIndeterminate = true }
        val texte = TextView(act).apply { textSize = 14f; text = "Téléchargement…" }
        val vue = LinearLayout(act).apply { orientation = LinearLayout.VERTICAL; setPadding(pad, pad / 2, pad, 0); addView(barre); addView(texte) }
        val d = AlertDialog.Builder(act).setTitle("🔄 Mise à jour n° ${info.numero}").setView(vue).setCancelable(false).create()
        d.show()
        val f = File(dossier(act), "Lecteur.apk")
        Thread {
            val ok = try {
                f.delete()
                val c = connexion(info.url).apply { setRequestProperty("Accept", "application/octet-stream") }
                val total = c.contentLengthLong.takeIf { it > 0 } ?: info.taille
                var recu = 0L
                c.inputStream.use { e ->
                    FileOutputStream(f).use { s ->
                        val t = ByteArray(1 shl 16)
                        while (true) {
                            val n = e.read(t); if (n < 0) break
                            s.write(t, 0, n); recu += n
                            if (total > 0) principal.post {
                                barre.isIndeterminate = false
                                barre.progress = (recu * 100 / total).toInt()
                                texte.text = "Téléchargement… ${mo(recu)} / ${mo(total)}"
                            }
                        }
                    }
                }
                c.disconnect()
                total <= 0 || recu >= total
            } catch (e: Exception) { false }
            principal.post {
                try { d.dismiss() } catch (e: Exception) { }
                if (!ok) { f.delete(); Toast.makeText(act, "❌ Téléchargement coupé : vérifie internet et réessaie.", Toast.LENGTH_LONG).show() }
                else { Base.de(act).ecrire("maj_a_installer", "1"); installer(act) }
            }
        }.start()
    }

    /** Ouvre l'installation (Android demande une fois l'autorisation d'installer depuis le Lecteur). */
    private fun installer(act: Activity) {
        val f = File(dossier(act), "Lecteur.apk")
        if (!f.exists()) { Base.de(act).ecrire("maj_a_installer", "0"); return }
        if (Build.VERSION.SDK_INT >= 26 && !act.packageManager.canRequestPackageInstalls()) {
            AlertDialog.Builder(act)
                .setTitle("Autoriser la mise à jour")
                .setMessage("Une seule fois : dans la fenêtre qui s'ouvre, active « Autoriser cette source », puis reviens (flèche retour). L'installation se lance toute seule.")
                .setPositiveButton("Continuer") { _, _ ->
                    try { act.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${act.packageName}"))) } catch (e: Exception) { }
                }
                .setNegativeButton("Plus tard", null)
                .show()
            return
        }
        Base.de(act).ecrire("maj_a_installer", "0")
        val uri = androidx.core.content.FileProvider.getUriForFile(act, act.packageName + ".fichiers", f)
        try {
            act.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (e: Exception) { Toast.makeText(act, "Installation impossible : ouvre le lien $LIEN", Toast.LENGTH_LONG).show() }
    }

    /** Retour des réglages après l'autorisation : l'installation reprend toute seule. */
    fun reprendre(act: Activity) {
        if (Base.de(act).lire("maj_a_installer") != "1") return
        if (Build.VERSION.SDK_INT >= 26 && !act.packageManager.canRequestPackageInstalls()) return
        installer(act)
    }
}
