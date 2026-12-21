package fr.mesapplis.activite;

import android.content.Context;
import android.media.AudioManager;
import android.os.SystemClock;
import android.view.KeyEvent;

/**
 * ⌚ Extension 1.4.0 (21/12/2026) : écran Musique de la montre. Les ordres arrivent par GET /musique?c=… et partent vers Android
 * comme les boutons d'un casque Bluetooth : le lecteur ouvert sur le téléphone (n'importe lequel) les reçoit. Aucune autorisation.
 */
final class Musique {
    private Musique() {}

    static String commande(Context app, String c) {
        try {
            AudioManager am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return "{\"ok\":false,\"err\":\"pas de son\"}";
            switch (c == null ? "" : c) {
                case "pp": touche(am, KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE); break;
                case "suiv": touche(am, KeyEvent.KEYCODE_MEDIA_NEXT); break;
                case "prec": touche(am, KeyEvent.KEYCODE_MEDIA_PREVIOUS); break;
                case "vplus": am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, 0); break;
                case "vmoins": am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, 0); break;
                default: break;   // « etat » : rien à faire, on renvoie l'état
            }
            if (c != null && (c.equals("pp") || c.equals("suiv") || c.equals("prec"))) try { Thread.sleep(250); } catch (InterruptedException ignored) {}
            return "{\"ok\":true,\"joue\":" + am.isMusicActive() + ",\"vol\":" + am.getStreamVolume(AudioManager.STREAM_MUSIC) + ",\"max\":" + am.getStreamMaxVolume(AudioManager.STREAM_MUSIC) + "}";
        } catch (Exception e) { return "{\"ok\":false,\"err\":\"musique\"}"; }
    }

    private static void touche(AudioManager am, int code) {
        long t = SystemClock.uptimeMillis();
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_DOWN, code, 0));
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_UP, code, 0));
    }
}
