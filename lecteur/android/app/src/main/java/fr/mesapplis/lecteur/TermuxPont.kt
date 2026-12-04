package fr.mesapplis.lecteur

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger

/**
 * 🔎 Pont vers Termux (méthode officielle « RUN_COMMAND », sans appli en plus) :
 * le Lecteur demande à Termux de lancer yt-dlp en arrière-plan ; Termux renvoie le résultat.
 * Réglage une seule fois : yt-dlp installé dans Termux, « allow-external-apps = true », et l'autorisation Android.
 */
object TermuxPont {
    const val PERMISSION = "com.termux.permission.RUN_COMMAND"
    private const val PREFIXE = "/data/data/com.termux/files/usr"
    const val YTDLP = "$PREFIXE/bin/yt-dlp"

    /** Commande à copier dans Termux une seule fois. */
    const val INSTALLATION = "pkg update -y && pkg install -y python ffmpeg && pip install -U yt-dlp && " +
        "mkdir -p ~/.termux && (grep -q '^allow-external-apps' ~/.termux/termux.properties 2>/dev/null || echo 'allow-external-apps = true' >> ~/.termux/termux.properties) && " +
        "termux-reload-settings && termux-setup-storage && echo '✅ Termux prêt pour le Lecteur'"

    private val compteur = AtomicInteger((System.currentTimeMillis() % 100000).toInt())
    private val attentes = ConcurrentHashMap<Int, (Bundle?) -> Unit>()

    class Resultat(val sortie: String, val erreurs: String, val code: Int, val probleme: String?)

    fun installe(ctx: Context): Boolean = try { ctx.packageManager.getPackageInfo("com.termux", 0); true } catch (e: Exception) { false }

    fun autorise(ctx: Context): Boolean = ctx.checkSelfPermission(PERMISSION) == PackageManager.PERMISSION_GRANTED

    /** Ce qui manque pour utiliser Termux, en français, ou null si tout est prêt. */
    fun probleme(ctx: Context): String? = when {
        !installe(ctx) -> "Termux n'est pas installé sur ${Telecommande.nomAppareil(ctx)}."
        !autorise(ctx) -> "Sur ${Telecommande.nomAppareil(ctx)} : Lecteur → ❓ Aide → « 🔎 Recherche YouTube » → étape 1 (autoriser Termux)."
        else -> null
    }

    /** Lance yt-dlp dans Termux (en arrière-plan, rien ne s'affiche) ; [retour] reçoit le résultat. */
    fun lancer(ctx: Context, args: Array<String>, retour: (Resultat) -> Unit) {
        probleme(ctx)?.let { retour(Resultat("", "", -1, it)); return }
        val app = ctx.applicationContext
        val id = compteur.incrementAndGet()
        attentes[id] = { b ->
            val sortie = b?.getString("stdout") ?: ""
            val err = b?.getString("stderr") ?: ""
            val code = b?.getInt("exitCode", -1) ?: -1
            val errInterne = b?.getInt("err", -1) ?: -1
            val msg = b?.getString("errmsg")
            val probleme = when {
                b == null -> "Pas de réponse de Termux."
                errInterne > 0 && code < 0 -> "Termux a refusé : ${msg ?: "erreur $errInterne"}. As-tu fait l'étape 2 (commande d'installation) ?"
                code == 127 || err.contains("No such file") -> "yt-dlp n'est pas installé dans Termux : fais l'étape 2 de l'Aide."
                else -> null
            }
            retour(Resultat(sortie, err, code, probleme))
        }
        val drapeaux = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
        val pi = PendingIntent.getBroadcast(app, id, Intent(app, TermuxRetour::class.java).putExtra("id", id), drapeaux)
        val i = Intent("com.termux.RUN_COMMAND").setClassName("com.termux", "com.termux.app.RunCommandService")
            .putExtra("com.termux.RUN_COMMAND_PATH", YTDLP)
            .putExtra("com.termux.RUN_COMMAND_ARGUMENTS", args)
            .putExtra("com.termux.RUN_COMMAND_WORKDIR", "/data/data/com.termux/files/home")
            .putExtra("com.termux.RUN_COMMAND_BACKGROUND", true)
            .putExtra("com.termux.RUN_COMMAND_PENDING_INTENT", pi)
        try {
            if (Build.VERSION.SDK_INT >= 26) app.startForegroundService(i) else app.startService(i)
        } catch (e: Exception) {
            attentes.remove(id)
            retour(Resultat("", "", -1, "Impossible de lancer Termux : ${e.message ?: e.javaClass.simpleName}"))
        }
    }

    /** Version qui attend le résultat (pour la recherche : quelques secondes). */
    fun lancerEtAttendre(ctx: Context, args: Array<String>, secondes: Long): Resultat {
        var r: Resultat? = null
        val fini = CountDownLatch(1)
        lancer(ctx, args) { r = it; fini.countDown() }
        if (!fini.await(secondes, TimeUnit.SECONDS)) return Resultat("", "", -1, "Termux ne répond pas (internet de la tablette ? Termux bloqué par l'économie de batterie ?)")
        return r!!
    }

    fun recu(id: Int, b: Bundle?) { attentes.remove(id)?.invoke(b) }
}

/** Réponse de Termux (résultat de la commande). */
class TermuxRetour : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        TermuxPont.recu(intent.getIntExtra("id", -1), intent.getBundleExtra("result"))
    }
}
