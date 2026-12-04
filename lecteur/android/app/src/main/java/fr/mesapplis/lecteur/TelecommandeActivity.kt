package fr.mesapplis.lecteur

import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.WindowManager
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.ContextCompat
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel

/** 📡 Télécommande : affiche le QR à scanner avec l'autre téléphone (même Wi-Fi ou point d'accès). */
class TelecommandeActivity : Activity() {

    private val principal = Handler(Looper.getMainLooper())
    private lateinit var qr: ImageView
    private lateinit var etat: TextView
    private lateinit var lienTexte: TextView
    private var dernierLien: String? = "?"

    private val suivi = object : Runnable {
        override fun run() { maj(); principal.postDelayed(this, 2000) }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // L'écran reste allumé ici : la tablette sert de lecteur pendant qu'on la pilote
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        Telecommande.demarrer(this)

        val contenu = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(8), dp(16), dp(32))
        }
        val haut = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        haut.addView(TextView(this).apply {
            text = "←"; textSize = 24f; gravity = Gravity.CENTER
            setTextColor(couleur(R.color.texte))
            layoutParams = LinearLayout.LayoutParams(dp(48), dp(48))
            setOnClickListener { finish() }
        })
        haut.addView(TextView(this).apply {
            text = "📡 Télécommande"; textSize = 22f; typeface = Typeface.DEFAULT_BOLD
            setTextColor(couleur(R.color.texte))
        })
        contenu.addView(haut)

        contenu.addView(TextView(this).apply {
            text = "Scanne ce QR code avec l'autre téléphone (appareil photo ou Google Lens). Une page s'ouvre dans Chrome : tu choisis les chansons de cet appareil et tu le pilotes. Rien à installer, pas besoin d'internet."
            textSize = 15f; setTextColor(couleur(R.color.texte)); setPadding(0, dp(4), 0, dp(12))
        })
        qr = ImageView(this).apply {
            setBackgroundColor(Color.WHITE)
            setPadding(dp(12), dp(12), dp(12), dp(12))
            adjustViewBounds = true
        }
        val cote = (minOf(resources.displayMetrics.widthPixels, resources.displayMetrics.heightPixels) * 0.7).toInt().coerceAtMost(dp(360))
        contenu.addView(qr, LinearLayout.LayoutParams(cote, cote).apply { gravity = Gravity.CENTER_HORIZONTAL })
        lienTexte = TextView(this).apply {
            textSize = 13f; gravity = Gravity.CENTER; setTextColor(couleur(R.color.gris)); setPadding(0, dp(8), 0, 0)
            setTextIsSelectable(true)
        }
        contenu.addView(lienTexte)
        etat = TextView(this).apply {
            textSize = 16f; typeface = Typeface.DEFAULT_BOLD; gravity = Gravity.CENTER
            setPadding(0, dp(12), 0, dp(4))
        }
        contenu.addView(etat)

        contenu.addView(TextView(this).apply {
            textSize = 13f; setTextColor(couleur(R.color.gris)); setPadding(0, dp(12), 0, dp(4))
            text = "• Les deux appareils doivent être sur le même Wi-Fi (box ou point d'accès du téléphone, même sans données).\n" +
                "• Si cet appareil affiche « Ce réseau n'a pas accès à internet », touche « Rester connecté ».\n" +
                "• Laisse le Lecteur ouvert sur cet appareil. Tu peux quitter cet écran : la télécommande continue jusqu'à « Arrêter ».\n" +
                "• Le code du QR reste le même : un QR imprimé reste bon. « Nouveau code » rend les anciens QR inutilisables."
        })

        contenu.addView(bouton("⏹ Arrêter la télécommande", true) {
            Telecommande.arreter(); Toast.makeText(this, "📡 Télécommande arrêtée", Toast.LENGTH_SHORT).show(); finish()
        }, marge(12))
        contenu.addView(bouton("🔄 Nouveau code (les anciens QR ne marchent plus)", false) {
            AlertDialog.Builder(this)
                .setMessage("Changer le code ? Les téléphones déjà connectés et les QR imprimés ne marcheront plus : il faudra rescanner.")
                .setPositiveButton("Changer") { _, _ -> Telecommande.nouveauCode(this); dernierLien = "?"; maj() }
                .setNegativeButton("Annuler", null).show()
        }, marge(8))
        contenu.addView(bouton("📋 Copier le rapport", false) {
            val cb = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            cb.setPrimaryClip(ClipData.newPlainText("Rapport télécommande", rapport()))
            Toast.makeText(this, "📋 Rapport copié", Toast.LENGTH_SHORT).show()
        }, marge(8))

        setContentView(ScrollView(this).apply { setBackgroundColor(couleur(R.color.fond)); addView(contenu) })
    }

    override fun onResume() { super.onResume(); if (!Telecommande.actif) Telecommande.demarrer(this); principal.post(suivi) }
    override fun onPause() { principal.removeCallbacks(suivi); super.onPause() }

    private fun maj() {
        val lien = Telecommande.lien(this)
        if (lien != dernierLien) {
            dernierLien = lien
            if (lien != null) {
                qr.setImageBitmap(dessinerQr(lien, 600)); qr.alpha = 1f
                lienTexte.text = lien.substringBefore("?k=")
            } else {
                qr.setImageBitmap(null); qr.alpha = 0.3f
                lienTexte.text = ""
            }
        }
        val n = Telecommande.telephonesConnectes()
        when {
            Telecommande.erreur != null -> { etat.text = "❌ " + Telecommande.erreur; etat.setTextColor(Color.parseColor("#B42318")) }
            lien == null -> { etat.text = "📶 Pas de Wi-Fi : connecte cet appareil au Wi-Fi ou au point d'accès du téléphone"; etat.setTextColor(Color.parseColor("#B42318")) }
            n > 0 -> { etat.text = "✅ $n téléphone(s) connecté(s)"; etat.setTextColor(couleur(R.color.vert)) }
            else -> { etat.text = "⏳ En attente d'un téléphone…"; etat.setTextColor(couleur(R.color.gris)) }
        }
    }

    private fun rapport(): String = buildString {
        appendLine("📡 Rapport télécommande — Lecteur n° ${MiseAJour.installee(this@TelecommandeActivity)}")
        appendLine("Appareil : ${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL} (Android ${android.os.Build.VERSION.RELEASE})")
        appendLine("Actif : ${if (Telecommande.actif) "oui" else "non"} · port ${Telecommande.port}")
        appendLine("Adresse : ${Telecommande.adresseIp() ?: "aucune (pas de Wi-Fi)"}")
        appendLine("Téléphones connectés : ${Telecommande.telephonesConnectes()} · commandes reçues : ${Telecommande.commandes}")
        appendLine("Demandes reçues : ${Telecommande.demandes} · essais en https : ${Telecommande.https}")
        Telecommande.derniereErreur?.let { appendLine("Dernière erreur : $it") }
        appendLine("Titres sur l'appareil : ${Bibliotheque.derniere.count { it.id >= 0 }}")
        Telecommande.erreur?.let { appendLine("Erreur : $it") }
    }

    private fun dessinerQr(texte: String, taille: Int): Bitmap {
        val m = QRCodeWriter().encode(texte, BarcodeFormat.QR_CODE, taille, taille,
            mapOf(EncodeHintType.MARGIN to 1, EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.M))
        val px = IntArray(taille * taille)
        for (y in 0 until taille) for (x in 0 until taille) px[y * taille + x] = if (m[x, y]) Color.BLACK else Color.WHITE
        return Bitmap.createBitmap(px, taille, taille, Bitmap.Config.RGB_565)
    }

    private fun bouton(t: String, plein: Boolean, clic: () -> Unit) = TextView(this).apply {
        text = t; textSize = 16f; gravity = Gravity.CENTER; typeface = Typeface.DEFAULT_BOLD
        setPadding(dp(12), dp(14), dp(12), dp(14))
        setTextColor(if (plein) Color.WHITE else couleur(R.color.accent))
        setBackgroundResource(if (plein) R.drawable.bg_bouton else R.drawable.bg_bouton_clair)
        setOnClickListener { clic() }
    }

    private fun couleur(id: Int) = ContextCompat.getColor(this, id)
    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
    private fun marge(haut: Int) = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(haut) }
}
