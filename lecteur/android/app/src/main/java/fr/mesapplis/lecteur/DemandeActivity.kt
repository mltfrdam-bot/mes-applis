package fr.mesapplis.lecteur

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.widget.Toast

/**
 * 🎤 « Partager → Lecteur » depuis WhatsApp, SMS, YouTube… : la demande d'un invité
 * (« Marie – Je te promets » ou un lien) part directement dans la télécommande, onglet 🎤.
 */
class DemandeActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val texte = listOfNotNull(
            intent.getStringExtra(Intent.EXTRA_SUBJECT)?.takeIf { s -> intent.getStringExtra(Intent.EXTRA_TEXT)?.contains(s) != true },
            intent.getStringExtra(Intent.EXTRA_TEXT),
        ).joinToString("\n").trim()
        if (texte.isEmpty()) Toast.makeText(this, "Rien à ajouter dans ce partage", Toast.LENGTH_SHORT).show()
        else PiloterActivity.ouvrirDemande(this, texte)
        finish()
    }
}
