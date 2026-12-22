package fr.mesapplis.activite;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/**
 * ⌚ Annonce vocale demandée par la montre (extension 2.0.0). Le téléphone prend la parole « en passant »
 * (AUDIOFOCUS_GAIN_TRANSIENT) : le lecteur de musique se met en pause pendant la phrase, puis reprend tout seul.
 * 22/12/2026 : la montre n'a « ok » que si la voix a VRAIMENT démarré ; sinon elle reçoit la cause. Une voix en panne est
 * relancée une fois tout de suite, puis à l'appui suivant (avant : muette jusqu'à la fermeture de l'appli). Tout est noté dans 🐞.
 */
final class Annonce {
    private Annonce() {}
    private static final long DEMARRAGE = 2200, PHRASE = 1200;   // la montre abandonne à 8 s : 2 essais tiennent dedans
    private static final Object VERROU = new Object();
    private static final Handler H = new Handler(Looper.getMainLooper());
    private static TextToSpeech voix;
    private static int etatVoix = 0;           // 0 = démarre, 1 = prête, −1 = en panne
    private static int numero = 0;
    private static String commencee = "", ratee = "";
    private static AudioFocusRequest demande;
    private static AudioManager am;

    /** Appelée hors de l'écran principal (fil du lien montre). Rend "" si la voix parle, sinon la cause (sans accents, pour la montre). */
    static String dire(Context c, String texte) {
        if (texte == null || texte.trim().isEmpty()) return "rien a dire";
        Context app = c.getApplicationContext();
        if (am == null) am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        String err = essayer(app, texte);
        if (!err.isEmpty()) { noter(app, "voix relancée (" + err + ")", -1); relancer(); err = essayer(app, texte); }
        if (!err.isEmpty()) { relancer(); noter(app, "ERREUR : " + err, 0); return err; }
        int v = am == null ? -1 : am.getStreamVolume(AudioManager.STREAM_MUSIC);
        if (v == 0) { noter(app, "ERREUR : la voix parle, mais le volume du téléphone est à 0", 0); return "volume a 0"; }
        noter(app, "la voix parle (volume " + v + ") : « " + texte + " »", 1);
        return "";
    }

    private static void noter(Context app, String t, int ok) { Bug.note(app, "Annonce montre", t); TestMontre.evt("annonce", ok, t); }

    private static String essayer(Context app, String texte) {
        preparer(app);
        synchronized (VERROU) {
            attendre(() -> etatVoix != 0, DEMARRAGE);
            if (etatVoix != 1) return etatVoix < 0 ? "voix en panne" : "voix trop lente";
            String id = "montre-" + (++numero);
            parler(texte, id);
            attendre(() -> id.equals(commencee) || id.equals(ratee), PHRASE);
            if (id.equals(commencee)) return "";
        }
        rendre();
        return "voix muette";
    }

    private interface Test { boolean ok(); }

    private static void attendre(Test t, long max) {
        long fin = System.currentTimeMillis() + max, r;
        while (!t.ok() && (r = fin - System.currentTimeMillis()) > 0) { try { VERROU.wait(r); } catch (InterruptedException e) { return; } }
    }

    private static void preparer(Context app) {
        H.post(() -> {
            synchronized (VERROU) {
                if (voix != null) return;
                etatVoix = 0;
                final TextToSpeech[] moi = new TextToSpeech[1];
                try {
                    moi[0] = voix = new TextToSpeech(app, etat -> H.post(() -> { synchronized (VERROU) {
                        if (voix != moi[0]) return;   // une relance est passée entre-temps
                        if (etat == TextToSpeech.SUCCESS) {
                            try { voix.setLanguage(Locale.FRANCE); voix.setAudioAttributes(attributs()); } catch (Exception ignored) {}
                            voix.setOnUtteranceProgressListener(suivi()); etatVoix = 1;
                        } else etatVoix = -1;
                        VERROU.notifyAll();
                    } }));
                } catch (Exception e) { etatVoix = -1; VERROU.notifyAll(); }
            }
        });
    }

    private static UtteranceProgressListener suivi() {
        return new UtteranceProgressListener() {
            @Override public void onStart(String id) { synchronized (VERROU) { commencee = id; VERROU.notifyAll(); } }
            @Override public void onDone(String id) { finir(id); }
            @Override public void onStop(String id, boolean coupee) { finir(id); }
            @Override public void onError(String id) { synchronized (VERROU) { ratee = id; VERROU.notifyAll(); } finir(id); }
        };
    }

    /** Fin d'une phrase : on rend la parole, sauf si une phrase plus récente a déjà pris la place. */
    private static void finir(String id) { synchronized (VERROU) { if (!id.equals("montre-" + numero)) return; } rendre(); }

    private static void relancer() {
        rendre();
        synchronized (VERROU) { final TextToSpeech v = voix; voix = null; etatVoix = 0; if (v != null) H.post(() -> { try { v.shutdown(); } catch (Exception ignored) {} }); }
    }

    private static AudioAttributes attributs() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }

    private static void parler(String t, String id) {
        try {
            rendre();   // 2 appuis de suite : la 1re demande est rendue, sinon la musique restait en pause
            if (am != null) { demande = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attributs()).build(); am.requestAudioFocus(demande); }
            if (voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) ratee = id;
        } catch (Exception e) { ratee = id; }
    }

    private static void rendre() {
        synchronized (VERROU) { try { if (am != null && demande != null) am.abandonAudioFocusRequest(demande); } catch (Exception ignored) {} demande = null; }
    }
}
