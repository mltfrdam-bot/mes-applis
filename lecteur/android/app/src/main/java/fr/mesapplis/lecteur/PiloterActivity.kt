package fr.mesapplis.lecteur

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.ContextCompat
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning
import java.util.concurrent.Executors

/**
 * 🎮 Piloter un autre appareil : la télécommande de la tablette, dans le Lecteur (pas besoin de Chrome).
 * Les boutons de volume du téléphone règlent le son de la tablette.
 */
class PiloterActivity : Activity() {

    private val principal = Handler(Looper.getMainLooper())
    private val travail = Executors.newSingleThreadExecutor()
    private lateinit var web: WebView
    private lateinit var titre: TextView
    private lateinit var etat: TextView
    private var appareil: Pilote.Appareil? = null
    private var recherche = false
    /** Mode « sur cet appareil » : la même page, pour chercher et télécharger ici (pas de notification ni de volume à distance). */
    private var local = false
    /** 🎤 Demande reçue (partage WhatsApp/SMS ou collée) : la page l'ouvre dans l'onglet 🎤. */
    private var demande: String? = null

    private fun adresse(a: Pilote.Appareil): String =
        demande?.let { d -> demande = null; a.lien + "&demande=" + java.net.URLEncoder.encode(d, "UTF-8") } ?: a.lien

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val racine = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(couleur(R.color.fond)) }
        val haut = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; setPadding(dp(4), 0, dp(4), 0) }
        haut.addView(TextView(this).apply {
            text = "←"; textSize = 24f; gravity = Gravity.CENTER; setTextColor(couleur(R.color.texte))
            layoutParams = LinearLayout.LayoutParams(dp(48), dp(48))
            setOnClickListener { finish() }
        })
        val textes = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        titre = TextView(this).apply { textSize = 18f; typeface = Typeface.DEFAULT_BOLD; setTextColor(couleur(R.color.texte)); maxLines = 1 }
        etat = TextView(this).apply { textSize = 12f; setTextColor(couleur(R.color.gris)); maxLines = 1 }
        textes.addView(titre); textes.addView(etat)
        haut.addView(textes, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        haut.addView(TextView(this).apply {
            text = "⋮"; textSize = 24f; gravity = Gravity.CENTER; setTextColor(couleur(R.color.texte))
            layoutParams = LinearLayout.LayoutParams(dp(48), dp(48))
            setOnClickListener { menu() }
        })
        racine.addView(haut)
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            // 👑 Reconnu comme organisateur par l'autre appareil : il peut retirer n'importe quelle chanson de la file
            settings.userAgentString = settings.userAgentString + " " + Telecommande.MARQUE_ORGANISATEUR
            setBackgroundColor(couleur(R.color.fond))
            webViewClient = object : WebViewClient() {
                override fun onReceivedError(view: WebView, req: WebResourceRequest, err: WebResourceError) {
                    if (req.isForMainFrame) retrouver()
                }
                override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest) = false
            }
        }
        racine.addView(web, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))
        setContentView(racine)
        local = intent.getBooleanExtra("local", false)
        demande = intent.getStringExtra("demande")
        if (local) {
            Telecommande.demarrer(this)
            val a = Pilote.Appareil(Telecommande.nomAppareil(this), "http://127.0.0.1:${Telecommande.port}/?k=${Telecommande.code(this)}")
            appareil = a
            titre.text = "🔎 ${a.nom} (cet appareil)"
            etat.text = "Chercher, télécharger et choisir ce qui joue ici"
            web.loadUrl(adresse(a))
        } else ouvrir(Pilote.actuel(this))
    }

    override fun onNewIntent(i: Intent) {
        super.onNewIntent(i)
        // Nouvelle demande alors que l'écran est déjà ouvert
        i.getStringExtra("demande")?.let { d -> demande = d; appareil?.let { web.loadUrl(adresse(it)) } }
    }

    override fun onResume() {
        super.onResume()
        if (local) return
        PiloteService.joueur?.let { j -> j.visible = true; j.surChangement = { majEtat() } }
        majEtat()
    }

    override fun onPause() {
        if (local) { super.onPause(); return }
        PiloteService.joueur?.let { it.visible = false; it.surChangement = null }
        super.onPause()
    }

    private fun ouvrir(a: Pilote.Appareil?) {
        appareil = a
        if (a == null) { finish(); return }
        titre.text = "🎮 ${a.nom}"
        etat.text = "Connexion…"
        PiloteService.demarrer(this)
        web.loadUrl(adresse(a))
        principal.postDelayed({ PiloteService.joueur?.let { j -> j.visible = true; j.surChangement = { majEtat() } } }, 500)
    }

    private fun majEtat() {
        val j = PiloteService.joueur ?: return
        val a = j.appareil
        if (a.lien != appareil?.lien && !recherche) { appareil = a; web.loadUrl(a.lien) } // retrouvée à une nouvelle adresse
        etat.text = if (j.horsLigne) "⚠️ Pas de contact — même Wi-Fi ? Lecteur ouvert sur ${a.nom} ?"
            else "✅ Connecté · boutons de volume = son de ${a.nom}"
        etat.setTextColor(if (j.horsLigne) Color.parseColor("#B42318") else couleur(R.color.vert))
    }

    /** La page ne s'ouvre pas : l'adresse a peut-être changé (nouveau point d'accès). */
    private fun retrouver() {
        val a = appareil ?: return
        if (local) return
        if (recherche) return
        recherche = true
        etat.text = "🔍 Recherche de ${a.nom} sur le réseau…"
        etat.setTextColor(couleur(R.color.gris))
        val ctx = applicationContext
        travail.execute {
            val t = Pilote.rechercher(ctx, a)
            principal.post {
                recherche = false
                if (isFinishing) return@post
                if (t != null) { ouvrir(t); PiloteService.demarrer(this) }
                else {
                    etat.text = "❌ ${a.nom} introuvable : même Wi-Fi ? Lecteur ouvert avec 📡 ?"
                    etat.setTextColor(Color.parseColor("#B42318"))
                    web.loadData("<html><body style='font-family:sans-serif;color:#1A1C20;background:#F6F7F9;padding:24px;text-align:center'>" +
                        "<h3>📶 ${a.nom} ne répond pas</h3><p>1. Les deux appareils sur le même Wi-Fi (ou le point d'accès du téléphone).</p>" +
                        "<p>2. Sur ${a.nom} : Lecteur → 📡 → « Cet appareil joue ».</p><p>Puis touche ⋮ → 🔄 Réessayer.</p></body></html>", "text/html; charset=utf-8", "UTF-8")
                }
            }
        }
    }

    private fun menu() {
        val a = appareil ?: return
        if (local) { web.reload(); return }
        val choix = arrayOf("🔄 Réessayer / rechercher ${a.nom}", "⏹ Arrêter de piloter (enlève la notification)", "🗑 Oublier ${a.nom}")
        AlertDialog.Builder(this).setItems(choix) { _, i ->
            when (i) {
                0 -> { web.loadUrl(a.lien) }
                1 -> { PiloteService.arreter(this); finish() }
                2 -> { Pilote.oublier(this, a); PiloteService.arreter(this); finish() }
            }
        }.show()
    }

    // Boutons de volume du téléphone → son de la tablette
    override fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
        val j = if (local) null else PiloteService.joueur
        if (j != null && (keyCode == KeyEvent.KEYCODE_VOLUME_UP || keyCode == KeyEvent.KEYCODE_VOLUME_DOWN)) {
            if (keyCode == KeyEvent.KEYCODE_VOLUME_UP) j.increaseDeviceVolume(0) else j.decreaseDeviceVolume(0)
            val v = ((j.etat?.optInt("vol") ?: 0) + if (keyCode == KeyEvent.KEYCODE_VOLUME_UP) 5 else -5).coerceIn(0, 100)
            Toast.makeText(this, "🔊 ${appareil?.nom ?: ""} : $v %", Toast.LENGTH_SHORT).show()
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    private fun couleur(id: Int) = ContextCompat.getColor(this, id)
    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    companion object {
        /** 📡 en haut de l'écran principal : jouer ici (montrer le QR) ou piloter un appareil retenu / nouveau. */
        fun choisir(act: Activity) {
            val retenus = Pilote.appareils(act)
            val textes = retenus.map { "🎮 Piloter « ${it.nom} »" } + listOf(
                "🎤 Ajouter une demande (prénom – chanson ou lien)",
                "🔎 Chercher et télécharger (sur cet appareil)",
                "📷 Scanner le QR d'un autre appareil",
                "🔗 Coller un lien de télécommande",
                "📺 Cet appareil joue (montrer son QR)",
            )
            AlertDialog.Builder(act).setTitle("📡 Télécommande").setItems(textes.toTypedArray()) { _, i ->
                when {
                    i < retenus.size -> lancer(act, retenus[i])
                    i == retenus.size -> collerDemande(act)
                    i == retenus.size + 1 -> ouvrirLocal(act)
                    i == retenus.size + 2 -> scanner(act)
                    i == retenus.size + 3 -> coller(act)
                    else -> act.startActivity(Intent(act, TelecommandeActivity::class.java))
                }
            }.show()
        }

        fun ouvrirLocal(act: Activity, demande: String? = null) {
            act.startActivity(Intent(act, PiloterActivity::class.java).putExtra("local", true).putExtra("demande", demande))
        }

        /**
         * 🎤 Une demande (« Marie – Je te promets », un lien YouTube…) : vers l'appareil piloté s'il y en a un,
         * sinon vers cet appareil.
         */
        fun ouvrirDemande(act: Activity, texte: String) {
            val a = Pilote.actuel(act)
            if (a == null) { ouvrirLocal(act, texte); return }
            PiloteService.demarrer(act)
            act.startActivity(Intent(act, PiloterActivity::class.java).putExtra("demande", texte).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP))
        }

        /** 🎤 Ajouter une demande : ce qui est copié est déjà collé, il ne reste qu'à toucher « Ajouter ». */
        fun collerDemande(act: Activity) {
            val presse = try {
                (act.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).primaryClip
                    ?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(act)?.toString()
            } catch (e: Exception) { null }
            val saisie = EditText(act).apply {
                hint = "Marie – Je te promets   (ou un lien YouTube)"
                setText(presse?.trim()?.take(500) ?: "")
                minLines = 2
            }
            val pad = (20 * act.resources.displayMetrics.density).toInt()
            AlertDialog.Builder(act).setTitle("🎤 Ajouter une demande")
                .setMessage("Copie le message de l'invité (appui long → Copier) : il est collé ici tout seul.")
                .setView(LinearLayout(act).apply { setPadding(pad, 0, pad, 0); addView(saisie, LinearLayout.LayoutParams(-1, -2)) })
                .setPositiveButton("Ajouter") { _, _ ->
                    val t = saisie.text.toString().trim()
                    if (t.isEmpty()) Toast.makeText(act, "Rien à ajouter", Toast.LENGTH_SHORT).show() else ouvrirDemande(act, t)
                }
                .setNegativeButton("Annuler", null).show()
        }

        private fun lancer(act: Activity, a: Pilote.Appareil) {
            Pilote.memoriser(act, a)
            PiloteService.demarrer(act)
            act.startActivity(Intent(act, PiloterActivity::class.java))
        }

        /** Le lien lu : on demande son nom à l'appareil, on le retient, on ouvre. */
        private fun utiliser(act: Activity, texte: String?) {
            val lien = Pilote.lienValide(texte)
            if (lien == null) { Toast.makeText(act, "Ce n'est pas un QR de télécommande du Lecteur", Toast.LENGTH_LONG).show(); return }
            Toast.makeText(act, "Connexion…", Toast.LENGTH_SHORT).show()
            val h = Handler(Looper.getMainLooper())
            Thread {
                val provisoire = Pilote.Appareil("Tablette", lien)
                val nom = Pilote.nom(provisoire, 4000)
                h.post {
                    if (nom == null) Toast.makeText(act, "📶 Pas de réponse : même Wi-Fi ? Le Lecteur de l'autre appareil est-il sur 📡 ?", Toast.LENGTH_LONG).show()
                    else lancer(act, Pilote.Appareil(nom, lien))
                }
            }.start()
        }

        private fun scanner(act: Activity) {
            val options = GmsBarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build()
            GmsBarcodeScanning.getClient(act, options).startScan()
                .addOnSuccessListener { utiliser(act, it.rawValue) }
                .addOnFailureListener {
                    Toast.makeText(act, "Le scanner n'a pas pu s'ouvrir (il se prépare la première fois, avec internet). Essaie « 🔗 Coller un lien ».", Toast.LENGTH_LONG).show()
                }
        }

        private fun coller(act: Activity) {
            val presse = try {
                (act.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).primaryClip
                    ?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(act)?.toString()
            } catch (e: Exception) { null }
            val saisie = EditText(act).apply {
                hint = "http://…:8642/?k=…"
                setText(Pilote.lienValide(presse) ?: "")
            }
            val pad = (20 * act.resources.displayMetrics.density).toInt()
            AlertDialog.Builder(act).setTitle("🔗 Lien de télécommande")
                .setMessage("Le lien est écrit sous le QR de l'autre appareil (avec ?k=…).")
                .setView(LinearLayout(act).apply { setPadding(pad, 0, pad, 0); addView(saisie, LinearLayout.LayoutParams(-1, -2)) })
                .setPositiveButton("Piloter") { _, _ -> utiliser(act, saisie.text.toString()) }
                .setNegativeButton("Annuler", null).show()
        }
    }
}
