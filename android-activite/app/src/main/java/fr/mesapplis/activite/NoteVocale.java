package fr.mesapplis.activite;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

/**
 * 🎙️ Note vocale « à regarder plus tard » (essai 22) : s'ouvre par-dessus l'écran de verrouillage, écoute, écrit la note,
 * la relit à voix haute, puis se ferme toute seule. Les notes attendent dans « notes » puis la page les range dans le Journal.
 */
public class NoteVocale extends Activity {
    private SpeechRecognizer reco;
    private TextToSpeech voix;
    private TextView etat;
    private final Handler h = new Handler(Looper.getMainLooper());
    private int essais = 0;
    private boolean horsLigne = true;   // on essaie d'abord sans internet, puis avec si la langue n'est pas téléchargée

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setShowWhenLocked(true); ouvertA = System.currentTimeMillis();
        if (getIntent() != null) { String c = getIntent().getStringExtra("cat"); cat = "btp".equals(c) || "seance".equals(c) || "test".equals(c) ? c : "claude"; String l = getIntent().getStringExtra("lettre"); lettre = l == null || l.isEmpty() ? "Y" : l; String x = getIntent().getStringExtra("ctx"); ctx = x == null ? "" : x; }
        setTurnScreenOn(true);
        try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(ServiceTelecommande.ID_NOTE); } catch (Exception ignored) {}
        float d = getResources().getDisplayMetrics().density;
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(Color.WHITE);
        l.setPadding((int) (20 * d), (int) (24 * d), (int) (20 * d), (int) (24 * d));
        TextView t = new TextView(this); t.setText("btp".equals(cat) ? "🏗️ Note pour 4B BTP" : "test".equals(cat) ? "🧪 Note d'essai (pas gardée)" : "seance".equals(cat) ? "🏃 Note de séance" : "🤖 Note pour Claude"); t.setTextSize(24); t.setTypeface(Typeface.DEFAULT_BOLD); t.setTextColor(0xFF1F6FB2); t.setGravity(Gravity.CENTER);
        etat = new TextView(this); etat.setTextSize(20); etat.setTextColor(0xFF1b1f23); etat.setGravity(Gravity.CENTER); etat.setPadding(0, (int) (16 * d), 0, (int) (16 * d));
        Button fermer = new Button(this); fermer.setText("✅ Terminer"); fermer.setAllCaps(false); fermer.setTextSize(20); fermer.setOnClickListener(v -> { if (actif == this) terminer(); else finish(); });
        Button annul = new Button(this); annul.setText("❌ Annuler la note"); annul.setAllCaps(false); annul.setTextSize(20); annul.setOnClickListener(v -> { if (actif == this) annuler(); else finish(); });   // essai 36
        l.addView(t); l.addView(etat); l.addView(annul); l.addView(fermer);
        setContentView(l);
        voix = new TextToSpeech(this, s -> { try { voix.setLanguage(Locale.FRANCE); } catch (Exception ignored) {} });
        voix.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {   // essai 36 : fin de la relecture → fenêtre de 3 s
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { if ("relecture".equals(id)) h.post(NoteVocale.this::ouvrirFenetre); }
            @Override public void onError(String id) { if ("relecture".equals(id)) h.post(NoteVocale.this::ouvrirFenetre); }
        });
        Bug.note(this, "Note vocale", "écran ouvert (Android " + android.os.Build.VERSION.SDK_INT + ", " + android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL + ")");
        if (checkSelfPermission("android.permission.RECORD_AUDIO") != PackageManager.PERMISSION_GRANTED) {
            Bug.note(this, "Note vocale", "micro non autorisé : demande envoyée");
            etat.setText("Autorise le micro, puis réappuie sur 🔵 Y.");
            requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, 1);
            return;
        }
        ecouter();
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) { boolean ok = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED; Bug.note(this, "Note vocale", "micro " + (ok ? "autorisé" : "REFUSÉ")); if (ok) ecouter(); }

    // ---------- Dictée continue (essai 24) : on écoute par morceaux et on relance tout seul après chaque pause ;
    // c'est TOI qui termines : 🔵 Y à nouveau, ou le bouton « ✅ Terminer ». Arrêt automatique après 5 minutes. ----------
    static volatile NoteVocale actif;
    static volatile long ouvertA = 0, pretA = 0;   // 22/12/2026 : écran ouvert / micro à l'écoute, pour répondre la vérité à la montre
    String cat = "claude", lettre = "Y", ctx = "";
    private final StringBuilder texte = new StringBuilder();
    private String partiel = "";
    private boolean finir = false, gardee = false;
    private int erreursSuivies = 0;
    private android.media.ToneGenerator bip;

    private void ecouter() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { Bug.note(this, "Note vocale", "ERREUR : aucune reconnaissance vocale sur l'appareil"); etat.setText("La reconnaissance vocale n'est pas disponible sur cet appareil (appli Google manquante ?)."); return; }
        actif = this;
        sonner(1);
        h.postDelayed(() -> muet(true), 300);   // après NOTRE bip : on coupe les bips de Google à chaque reprise d'écoute
        h.postDelayed(this::terminer, 5 * 60000L);
        nouveauReco();
        demarrer();
    }

    private void nouveauReco() {
        try { if (reco != null) reco.destroy(); } catch (Exception ignored) {}
        reco = SpeechRecognizer.createSpeechRecognizer(this);
        reco.setRecognitionListener(new RecognitionListener() {
            @Override public void onResults(Bundle r) {
                ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                String txt = l != null && !l.isEmpty() ? l.get(0).trim() : "";
                Bug.note(NoteVocale.this, "Note vocale", "morceau : " + (txt.isEmpty() ? "VIDE" : "« " + txt + " »"));
                h.removeCallbacks(arretCode);
                if (gardee) return;
                if (enFenetre) { traiterFenetre(txt); return; }
                partiel = ""; erreursSuivies = 0;
                if (!finir && traiterCode(txt)) return;   // essai 36 : terminé / lire / effacer
                if (!txt.isEmpty()) { if (texte.length() > 0) texte.append(' '); texte.append(txt); }
                afficher();
                if (finir) garderEtFermer(); else h.postDelayed(NoteVocale.this::demarrer, 120);
            }
            @Override public void onError(int e) {
                Bug.note(NoteVocale.this, "Note vocale", "ERREUR " + Bug.erreurVoix(e));
                if (gardee || enRelecture) return;
                if (enFenetre) { parleFenetre = false; if (e != 6 && e != 7) h.postDelayed(NoteVocale.this::demarrer, 300); return; }   // la fenêtre de 3 s continue
                if ((e == 12 || e == 13) && horsLigne) { horsLigne = false; h.postDelayed(() -> { nouveauReco(); demarrer(); }, 300); return; }   // français pas téléchargé : on passe par internet
                if (finir) { garderEtFermer(); return; }
                if (e == 6 || e == 7) { erreursSuivies = 0; h.postDelayed(NoteVocale.this::demarrer, 120); return; }   // silence = tu réfléchis : on continue d'écouter
                if (++erreursSuivies > 5) { rateErr = Bug.erreurVoix(e); garderEtFermer(); return; }
                if (e == 8) { try { reco.cancel(); } catch (Exception ignored) {} }
                h.postDelayed(NoteVocale.this::demarrer, 600);
            }
            @Override public void onReadyForSpeech(Bundle p) { if (pretA < ouvertA) { pretA = System.currentTimeMillis(); Bug.note(NoteVocale.this, "Note vocale", "le micro écoute"); } }
            @Override public void onBeginningOfSpeech() { if (enFenetre) { parleFenetre = true; etat.setText("🎙️ Je t'écoute…"); } }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onPartialResults(Bundle b) {
                ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); String p = l != null && !l.isEmpty() ? l.get(0) : "";
                if (gardee || enRelecture) return;
                // essai 36 : un mot-code à la fin puis ~1 s sans rien de nouveau → on arrête l'écoute pour l'appliquer tout de suite
                h.removeCallbacks(arretCode);
                if (CodesVoix.code(p) != CodesVoix.AUCUN) h.postDelayed(arretCode, 1000);
                if (enFenetre) { if (!p.isEmpty()) etat.setText("🎙️ « " + p + " »"); return; }
                partiel = p; afficher();
            }
            @Override public void onEvent(int t, Bundle b) { }
        });
    }

    private void demarrer() {
        if (finir || reco == null || enRelecture) return;
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fr-FR")
                .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, horsLigne)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName())
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 4000L)
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4000L);
        try { reco.startListening(i); } catch (Exception e) { Bug.note(this, "Note vocale", "ERREUR au démarrage : " + e); if (++erreursSuivies > 5) garderEtFermer(); else h.postDelayed(this::demarrer, 800); }
    }

    private String nomLettre() { switch (lettre) { case "A": return "🟢 A"; case "B": return "🟣 B"; case "Z": return "🔴 Z"; case "PLUS": return "➕"; case "MOINS": return "➖"; case "ECRAN": return "le bouton"; default: return "🔵 Y"; } }

    private void afficher() {
        String t = (texte + (partiel.isEmpty() ? "" : (texte.length() > 0 ? " " : "") + partiel)).trim();
        etat.setText(finir ? "J'écris…" : (efface ? "🗑 Effacé : recommence ta note.\n" : "🎙️ Je t'écoute… prends ton temps.\n") + "Finis par « terminé » (ou « relire »). « effacer » = tout recommencer.\n" + nomLettre() + " = annuler.\n\n" + (t.isEmpty() ? "" : "« " + t + " »"));
    }

    /** 🔵 Y appuyé à nouveau, ou bouton « Terminer » : on récupère le dernier morceau puis on garde la note. */
    void terminer() {
        if (enRelecture || enFenetre) { garderEtFermer(); return; }
        if (finir) return;
        finir = true; afficher();
        Bug.note(this, "Note vocale", "fin demandée");
        try { if (reco != null) reco.stopListening(); } catch (Exception ignored) {}
        h.postDelayed(this::garderEtFermer, 2500);   // si la reconnaissance ne répond plus
    }

    private void garderEtFermer() {
        if (gardee) return;
        gardee = true; finir = true; actif = null; enRelecture = false; enFenetre = false;
        h.removeCallbacksAndMessages(null);
        String t = (texte + (partiel.isEmpty() ? "" : (texte.length() > 0 ? " " : "") + partiel)).trim();
        try { if (reco != null) reco.cancel(); } catch (Exception ignored) {}
        muet(false);
        sonner(2);
        if (t.isEmpty()) { etat.setText("Rien n'a été noté." + (rateErr.isEmpty() ? "" : "\n(" + rateErr + ")")); dire("Rien noté."); h.postDelayed(this::finish, 2500); return; }
        String repas = null;   // essai 35 : une erreur ici ne doit jamais faire perdre la note
        try { repas = "claude".equals(cat) ? debutAlimentation(t) : null; } catch (Throwable e) { Bug.note(this, "Note vocale", "ERREUR mot-code : " + e); }
        if (repas != null) {   // 🎙️ (essai 33) note qui commence par « alimentation » : elle part dans la dictée du carnet (relecture + 2e appui en 5 s)
            Bug.note(this, "Note vocale", "mot-code entendu : dictée du carnet et de la santé");
            try { startActivity(new Intent(this, DicteeRepas.class).putExtra("texte", repas).putExtra("lettre", lettre).putExtra("fin", modeFin).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
            catch (Exception e) { Bug.note(this, "Note vocale", "ERREUR ouverture de la dictée : " + e); garder(t); }
            h.postDelayed(this::finish, 300);
            return;
        }
        String sansEnvoi = null;
        try { sansEnvoi = "claude".equals(cat) ? finEnvoi(t) : null; } catch (Throwable e) { Bug.note(this, "Note vocale", "ERREUR envoyer à Claude : " + e); }
        if (sansEnvoi != null) {   // 🎙️ (essai 31) note finie par « envoyer à Claude » : on garde la note PUIS on ouvre l'appli Claude
            final String txt = sansEnvoi.isEmpty() ? t : sansEnvoi;
            final long ts = garder(txt);
            Bug.note(this, "Note vocale", "« envoyer à Claude » entendu : ouverture de l'appli Claude");
            etat.setText("✅ Noté :\n« " + txt + " »\n\n🤖 J'ouvre Claude…");
            dire("Noté. J'ouvre Claude.");
            h.postDelayed(() -> envoyerAClaude(txt, ts), 1500);
            return;
        }
        garder(t);
        etat.setText(("test".equals(cat) ? "🧪 Entendu (pas gardé) :\n« " : copiee ? "✅ Noté et 📋 copié :\n« " : "✅ Noté :\n« ") + t + " »");
        dire("test".equals(cat) ? "Essai réussi." : copiee ? "Noté et copié." : "Noté.");
        h.postDelayed(this::finish, 3000);
    }

    // ---------- 🎙️ Mots-codes (essai 36) : « terminé » valide sans relecture, « lire » / « relire » relit puis valide 3 s après,
    // « effacer » vide la note (micro ouvert) ; la lettre de la télécommande (ou ❌) annule tout. ----------
    private boolean enRelecture = false, enFenetre = false, parleFenetre = false, efface = false;
    private String modeFin = "";
    private int resteFenetre = 3;
    private final Runnable arretCode = () -> { try { if (reco != null) reco.stopListening(); } catch (Exception ignored) {} };

    private String texteComplet() { return (texte + (partiel.isEmpty() ? "" : (texte.length() > 0 ? " " : "") + partiel)).trim(); }

    /** Morceau entendu pendant la dictée : true si un mot-code a été appliqué. */
    private boolean traiterCode(String txt) {
        int c = CodesVoix.code(txt);
        if (c == CodesVoix.AUCUN) { efface = false; return false; }
        String reste = CodesVoix.sans(txt);
        if (c == CodesVoix.EFFACER) {
            Bug.note(this, "Note vocale", "« effacer » : note vidée, on recommence");
            texte.setLength(0); partiel = ""; efface = true;
            sonnerLibre(1); afficher();
            h.postDelayed(this::demarrer, 120);
            return true;
        }
        efface = false;
        if (!reste.isEmpty()) { if (texte.length() > 0) texte.append(' '); texte.append(reste); }
        afficher();
        if (c == CodesVoix.TERMINE) { Bug.note(this, "Note vocale", "« terminé » : validée sans relecture"); modeFin = "termine"; garderEtFermer(); return true; }
        if (c == CodesVoix.COPIER) { copier(texte.toString().trim()); modeFin = "copier"; garderEtFermer(); return true; }   // essai 38
        Bug.note(this, "Note vocale", "« relire » : relecture à voix haute");
        modeFin = "lire";
        String t = texte.toString().trim();
        if ("claude".equals(cat) && debutAlimentation(t) != null) { garderEtFermer(); return true; }   // la dictée du carnet relit ce qu'elle a compris
        relire();
        return true;
    }

    /** Relit la note à voix haute (sons remis), puis ouvre la fenêtre de 3 s. */
    private void relire() {
        String t = texte.toString().trim();
        if (t.isEmpty()) { afficher(); h.postDelayed(this::demarrer, 120); return; }
        enRelecture = true; enFenetre = false;
        try { if (reco != null) reco.cancel(); } catch (Exception ignored) {}
        muet(false);
        etat.setText("🔊 Je relis :\n« " + t + " »\n\n" + nomLettre() + " = annuler.");
        try { voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "relecture"); } catch (Exception e) { h.post(this::ouvrirFenetre); }
        h.postDelayed(this::ouvrirFenetre, 4000 + t.length() * 90L);   // si la voix ne répond pas
    }

    /** Après la relecture : micro rouvert 3 s ; « effacer » = recommencer, rien = noté. */
    private void ouvrirFenetre() {
        if (!enRelecture || gardee) return;
        enRelecture = false; enFenetre = true; parleFenetre = false; resteFenetre = 3;
        sonner(1);
        h.postDelayed(() -> { if (!enFenetre) return; muet(true); nouveauReco(); demarrer(); }, 250);
        h.postDelayed(this::ticFenetre, 400);
    }

    private void ticFenetre() {
        if (!enFenetre || gardee) return;
        if (parleFenetre) { h.postDelayed(this::ticFenetre, 300); return; }   // il parle : on attend ce qu'il dit
        if (resteFenetre <= 0) { Bug.note(this, "Note vocale", "relue, rien dit : validée"); garderEtFermer(); return; }
        etat.setText("« " + texte.toString().trim() + " »\n\n⏱ Noté dans " + resteFenetre + " s\n« effacer » = recommencer · " + nomLettre() + " = annuler");
        resteFenetre--;
        h.postDelayed(this::ticFenetre, 1000);
    }

    /** Ce qui est dit pendant la fenêtre de 3 s. */
    private void traiterFenetre(String txt) {
        enFenetre = false; parleFenetre = false;
        if (txt.isEmpty()) { garderEtFermer(); return; }
        if (CodesVoix.code(txt) == CodesVoix.EFFACER) { traiterCode(txt); return; }
        if (traiterCode(txt)) return;   // « terminé » ou « relire » avec un complément
        if (texte.length() > 0) texte.append(' ');   // autre chose : il complète sa note, la dictée continue
        texte.append(txt); afficher();
        h.postDelayed(this::demarrer, 120);
    }

    /** 📋 « copier » (essai 38) : le texte de la note va dans le presse-papier (la note est aussi gardée). */
    private void copier(String t) {
        try {
            android.content.ClipboardManager cb = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            cb.setPrimaryClip(android.content.ClipData.newPlainText("Note", t));
            copiee = true;
            Bug.note(this, "Note vocale", "« copier » : " + t.length() + " lettres copiées");
        } catch (Exception e) { Bug.note(this, "Note vocale", "copier : erreur " + e); }
    }
    private boolean copiee = false;

    /** Bip audible même quand les sons sont coupés (on les remet le temps du bip). */
    private void sonnerLibre(int n) { muet(false); sonner(n); h.postDelayed(() -> { if (!gardee && !enRelecture) muet(true); }, 300); }

    /** 🔵 La lettre de la télécommande (ou ❌) : la note est annulée entièrement, rien n'est gardé (essai 36). */
    void annuler() {
        if (gardee) return;
        gardee = true; finir = true; actif = null; enRelecture = false; enFenetre = false;
        h.removeCallbacksAndMessages(null);
        try { if (reco != null) reco.cancel(); } catch (Exception ignored) {}
        try { if (voix != null) voix.stop(); } catch (Exception ignored) {}
        muet(false);
        Bug.note(this, "Note vocale", "ANNULÉE (" + texteComplet().length() + " lettres jetées)");
        etat.setText("❌ Note annulée.");
        dire("Annulé.");
        h.postDelayed(this::finish, 1200);
    }

    /** Note qui commence par un mot-code (alimentation, tension, douleur, poids) : renvoie la phrase pour la dictée, ou null. */
    static String debutAlimentation(String t) {
        // essai 34 : aussi « tension », « douleur », « poids » (la phrase entière part dans la dictée, qui sait les enchaîner)
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?iu)^[\\s,.]*(?:ma\\s+|mon\\s+|une\\s+)?(?:alimentations?|aliments?|tensions?|douleurs?|poids|sorties?)(?![\\p{L}\\p{N}_])").matcher(t);
        return m.find() ? t.trim() : null;
    }

    /** Fin « envoyer à Claude » (et ses variantes mal entendues) : renvoie le texte sans ces mots, ou null si la note ne finit pas ainsi. */
    static String finEnvoi(String t) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?iu)[\\s,.;!-]*(?:et\\s+)?(?:envoie|envoies|envoyer|envoyé|envoyée|envoyez|envoi|envoye)\\s+(?:(?:à|a|au|pour|chez)\\s+)?(?:claude|clode|clôde|glaude|cloud|clod|claud|klaude|claudes)[\\s.!]*$").matcher(t);
        return m.find() ? t.substring(0, m.start()).trim() : null;
    }

    /** Ouvre l'appli Claude (menu Partager d'Android) avec la note déjà écrite ; il reste à appuyer sur Envoyer. */
    private void envoyerAClaude(String txt, long ts) {
        java.util.Calendar k = java.util.Calendar.getInstance(); k.setTimeInMillis(ts > 0 ? ts : System.currentTimeMillis());
        String[] jours = { "dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam." };
        String corps = String.format(Locale.FRANCE, "🤖 NOTE POUR CLAUDE — %s %02d/%02d, %02d:%02d 🎙️\n%s", jours[k.get(java.util.Calendar.DAY_OF_WEEK) - 1], k.get(java.util.Calendar.DAY_OF_MONTH), k.get(java.util.Calendar.MONTH) + 1, k.get(java.util.Calendar.HOUR_OF_DAY), k.get(java.util.Calendar.MINUTE), txt);
        Runnable lancer = () -> {
            Intent s = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, corps).setPackage("com.anthropic.claude").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            boolean ok = false;
            try { startActivity(s); ok = true; Bug.note(this, "Note vocale", "appli Claude ouverte"); }
            catch (Exception e) {
                Bug.note(this, "Note vocale", "appli Claude introuvable (" + e.getClass().getSimpleName() + ") : menu Partager");
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, corps), "Envoyer la note à…").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); ok = true; } catch (Exception e2) { Bug.note(this, "Note vocale", "ERREUR partage : " + e2); }
            }
            if (ok) marquerEnvoyee(ts); else { etat.setText("✅ Noté, mais je n'ai pas pu ouvrir Claude.\nLa note attend dans « Pour Claude »."); dire("Je n'ai pas pu ouvrir Claude. La note est gardée."); }
            h.postDelayed(this::finish, ok ? 500 : 3500);
        };
        android.app.KeyguardManager km = (android.app.KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        if (km != null && km.isKeyguardLocked()) {
            etat.setText("🔓 Déverrouille la tablette pour ouvrir Claude.\n(La note est déjà gardée.)");
            km.requestDismissKeyguard(this, new android.app.KeyguardManager.KeyguardDismissCallback() {
                @Override public void onDismissSucceeded() { lancer.run(); }
                @Override public void onDismissCancelled() { Bug.note(NoteVocale.this, "Note vocale", "déverrouillage annulé : note gardée sans envoi"); h.postDelayed(NoteVocale.this::finish, 1500); }
                @Override public void onDismissError() { Bug.note(NoteVocale.this, "Note vocale", "déverrouillage impossible : note gardée sans envoi"); h.postDelayed(NoteVocale.this::finish, 1500); }
            });
        } else lancer.run();
    }

    /** La note envoyée passera en « ✅ traitée » quand le Journal la rangera. */
    private void marquerEnvoyee(long ts) {
        try {
            android.content.SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
            JSONArray l = new JSONArray(p.getString("notesVocales", "[]"));
            for (int i = 0; i < l.length(); i++) { JSONObject o = l.getJSONObject(i); if (o.optLong("ts") == ts) o.put("envoyee", true); }
            p.edit().putString("notesVocales", l.toString()).apply();
        } catch (Exception ignored) {}
    }

    /** 🔇 (essai 27) Coupe les sons du système pendant la dictée (les bips de la reconnaissance de Google), puis les remet. */
    private final java.util.List<Integer> coupes = new java.util.ArrayList<>();
    private void muet(boolean oui) {
        android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
        if (am == null) return;
        if (oui) {
            for (int f : new int[] { android.media.AudioManager.STREAM_MUSIC, android.media.AudioManager.STREAM_SYSTEM, android.media.AudioManager.STREAM_NOTIFICATION }) {
                try { if (!am.isStreamMute(f)) { am.adjustStreamVolume(f, android.media.AudioManager.ADJUST_MUTE, 0); coupes.add(f); } } catch (Exception e) { Bug.note(this, "Note vocale", "son " + f + " pas coupé : " + e.getClass().getSimpleName()); }
            }
            Bug.note(this, "Note vocale", "sons système coupés pendant la dictée (" + coupes.size() + ")");
        } else {
            for (int f : coupes) { try { am.adjustStreamVolume(f, android.media.AudioManager.ADJUST_UNMUTE, 0); } catch (Exception ignored) {} }
            coupes.clear();
        }
    }

    private void sonner(int n) {
        try { if (bip == null) bip = new android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 90); bip.startTone(n == 1 ? android.media.ToneGenerator.TONE_PROP_BEEP : android.media.ToneGenerator.TONE_PROP_ACK, n == 1 ? 150 : 250); } catch (Exception ignored) {}
    }

    private String rateErr = "";

    private void dire(String t) { try { if (voix != null) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "note"); } catch (Exception ignored) {} }

    private long garder(String txt) {
        long ts = System.currentTimeMillis();
        if ("test".equals(cat)) { TestMontre.evt("micro", 1, "texte entendu : « " + txt + " » (pas gardé)"); return ts; }
        try {
            android.content.SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
            JSONArray l = new JSONArray(p.getString("notesVocales", "[]"));
            l.put(new JSONObject().put("ts", ts).put("t", txt).put("cat", cat).put("ctx", ctx));
            p.edit().putString("notesVocales", l.toString()).apply();
            Bug.note(this, "Note vocale", "note gardée (" + l.length() + " en attente de rangement)");
        } catch (Exception ignored) {}
        return ts;
    }

    @Override protected void onDestroy() {
        muet(false);
        if (actif == this) { actif = null; String t = (texte + " " + partiel).trim(); if (!gardee && !t.isEmpty()) { gardee = true; garder(t); } }
        try { if (bip != null) bip.release(); } catch (Exception ignored) {}
        h.removeCallbacksAndMessages(null);
        try { if (reco != null) reco.destroy(); } catch (Exception ignored) {}
        h.postDelayed(() -> { }, 0);
        try { if (voix != null) { TextToSpeech v = voix; new Handler(Looper.getMainLooper()).postDelayed(v::shutdown, 4000); } } catch (Exception ignored) {}
        super.onDestroy();
    }
}
