package fr.mesapplis.activite;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

/**
 * ⌚ Extension 2.0.0 (21/12/2026) : annonce vocale demandée par la montre (écran central ou du haut).
 * Le téléphone prend la parole « en passant » (AUDIOFOCUS_GAIN_TRANSIENT) : le lecteur de musique se met en pause
 * pendant la phrase, puis reprend tout seul quand on rend la parole (comme une appli GPS).
 */
final class Annonce {
    private Annonce() {}
    private static TextToSpeech voix;
    private static boolean prete;
    private static String attente;
    private static AudioFocusRequest demande;
    private static AudioManager am;

    static synchronized void dire(Context c, String texte) {
        if (texte == null || texte.trim().isEmpty()) return;
        Context app = c.getApplicationContext();
        if (am == null) am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        if (voix == null) {
            attente = texte;
            voix = new TextToSpeech(app, etat -> {
                if (etat != TextToSpeech.SUCCESS) return;
                synchronized (Annonce.class) {
                    try { voix.setLanguage(Locale.FRANCE); voix.setAudioAttributes(attributs()); } catch (Exception ignored) {}
                    voix.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) { }
                        @Override public void onDone(String id) { rendre(); }
                        @Override public void onError(String id) { rendre(); }
                    });
                    prete = true;
                    if (attente != null) { String t = attente; attente = null; parler(t); }
                }
            });
            return;
        }
        if (prete) parler(texte); else attente = texte;
    }

    private static AudioAttributes attributs() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }

    private static void parler(String t) {
        try {
            if (am != null) { demande = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attributs()).build(); am.requestAudioFocus(demande); }
            voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "montre");
        } catch (Exception e) { rendre(); }
    }

    private static synchronized void rendre() {
        try { if (am != null && demande != null) am.abandonAudioFocusRequest(demande); } catch (Exception ignored) {}
        demande = null;
    }
}
