package fr.mesapplis.activite;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

import java.util.Locale;

/**
 * 😴 Sieste (essai 90) : un appui au début, un appui à la fin, autant de fois qu'on veut dans la journée.
 * - Les rappels d'eau se taisent pendant la sieste (3 h au plus, si la fin a été oubliée).
 * - Fin : rangée dans le carnet (jour du début), comme une sieste notée à la main.
 * - Plus de 3 h : fin sûrement oubliée, l'appli demande la durée au lieu de noter n'importe quoi.
 * Gardé dans les préférences « eau » : siesteDebut (millisecondes, 0 = pas de sieste).
 */
final class Sieste {
    static final String ACTION_FIN = "fr.mesapplis.activite.SIESTE_FIN";
    static final int ID_NOTIF = 2102;
    static final long MAX = 3 * 3600000L;

    private Sieste() {}

    static long debut(Context c) { return RappelEau.prefs(c).getLong("siesteDebut", 0); }
    static boolean enCours(Context c, long now) { long d = debut(c); return d > 0 && now >= d && now - d < MAX; }

    static String etat(Context c) {
        long now = System.currentTimeMillis(), d = debut(c);
        return "{\"debut\":" + d + ",\"enCours\":" + (d > 0) + ",\"oubliee\":" + (d > 0 && now - d >= MAX) + ",\"now\":" + now + "}";
    }

    static void commencer(Context c, long ts) {
        RappelEau.prefs(c).edit().putLong("siesteDebut", ts).apply();
        RappelEau.annuler(c);
        notif(c, ts);
    }

    static void annuler(Context c) {
        RappelEau.prefs(c).edit().putLong("siesteDebut", 0).apply();
        effacerNotif(c);
        RappelEau.programmer(c);
    }

    /** Fin de la sieste. « minutes » &gt; 0 = durée corrigée à la main. Renvoie les minutes notées, 0 si moins d'une minute, -1 si la durée est à demander. */
    static int finir(Context c, long now, int minutes) {
        long d = debut(c);
        if (d <= 0) return 0;
        if (minutes <= 0 && now - d >= MAX) return -1;
        int m = minutes > 0 ? minutes : (int) Math.round((now - d) / 60000.0);
        if (m > 0) {
            try {
                int f = (Nuit.minutes(d) + m) % 1440;
                RappelEau.noter(c, new JSONObject().put("ts", d).put("type", "sieste").put("duree", m)
                        .put("fin", String.format(Locale.ROOT, "%02d:%02d", f / 60, f % 60)).toString());
            } catch (Exception e) { return 0; }
        }
        annuler(c);
        return m;
    }

    /** Notification silencieuse avec ☀️ Fin de sieste (un appui, sans ouvrir l'appli). */
    static void notif(Context c, long ts) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || !nm.areNotificationsEnabled()) return;
            NotificationChannel k = new NotificationChannel(Nuit.CANAL_CALME, "Nuit en cours", NotificationManager.IMPORTANCE_LOW);
            nm.createNotificationChannel(k);
            PendingIntent fin = PendingIntent.getBroadcast(c, 85, new Intent(c, RappelEau.class).setAction(ACTION_FIN), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            PendingIntent ouvrir = PendingIntent.getActivity(c, 86, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification n = new Notification.Builder(c, Nuit.CANAL_CALME).setSmallIcon(R.drawable.ic_seance)
                    .setContentTitle("😴 Sieste commencée à " + String.format(Locale.ROOT, "%02d:%02d", Nuit.minutes(ts) / 60, Nuit.minutes(ts) % 60))
                    .setContentText("Pas de rappel d'eau. Au lever : ☀️ Fin de sieste.")
                    .setContentIntent(ouvrir)
                    .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon) null, "☀️ Fin de sieste", fin).build())
                    .setOngoing(true).setOnlyAlertOnce(true)
                    .setCategory(Notification.CATEGORY_STATUS).setVisibility(Notification.VISIBILITY_PUBLIC).build();
            nm.notify(ID_NOTIF, n);
        } catch (Exception ignored) {}
    }

    static void effacerNotif(Context c) {
        try { NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null) nm.cancel(ID_NOTIF); } catch (Exception ignored) {}
    }
}
