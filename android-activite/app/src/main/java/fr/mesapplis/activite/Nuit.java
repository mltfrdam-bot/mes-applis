package fr.mesapplis.activite;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.Locale;

/**
 * 🌙 Coucher / ☀️ Réveil (essai 86).
 * - « Coucher » (appli ou notification de 20 h 30) : début de la nuit, les rappels d'eau se taisent jusqu'au réveil.
 * - « Réveil » (appli ou notification de la nuit) : fin de la nuit à l'heure réelle ; l'appli enchaîne VFC → tension → poids → nuit.
 * - Les rappels d'eau reprennent à la fin de l'enchaînement (ou 1 h après le réveil s'il n'est pas fini),
 *   et le rythme d'eau part de l'heure réelle du réveil.
 * Gardé dans les préférences « eau » : nuitDebut, reveil, matinFin (millisecondes).
 */
final class Nuit {
    static final String ACTION_COUCHER = "fr.mesapplis.activite.NUIT_COUCHER";
    static final String ACTION_RAPPEL = "fr.mesapplis.activite.NUIT_RAPPEL";
    static final String ACTION_REVEIL = "fr.mesapplis.activite.NUIT_REVEIL";   // ouvre l'appli (MainActivity)
    static final String CANAL = "nuit";
    static final String CANAL_CALME = "nuit-calme";
    static final int ID_NOTIF = 2101;
    static final long NUIT_MAX = 14 * 3600000L;     // nuit oubliée : finie d'office au bout de 14 h
    static final long MATIN_MAX = 60 * 60000L;      // enchaînement pas fini : l'eau reprend 1 h après le réveil

    private Nuit() {}

    static SharedPreferences p(Context c) { return RappelEau.prefs(c); }

    static boolean enCours(Context c, long now) {
        long d = p(c).getLong("nuitDebut", 0), r = p(c).getLong("reveil", 0);
        return d > 0 && d > r && now - d < NUIT_MAX && now >= d;
    }

    static boolean memeJour(long a, long b) {
        Calendar x = Calendar.getInstance(), y = Calendar.getInstance(); x.setTimeInMillis(a); y.setTimeInMillis(b);
        return x.get(Calendar.YEAR) == y.get(Calendar.YEAR) && x.get(Calendar.DAY_OF_YEAR) == y.get(Calendar.DAY_OF_YEAR);
    }

    static int minutes(long t) { Calendar k = Calendar.getInstance(); k.setTimeInMillis(t); return k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE); }

    /** Minute du réveil réel d'aujourd'hui, ou -1. */
    static int reveilDuJour(Context c, long now) {
        long r = p(c).getLong("reveil", 0);
        return r > 0 && memeJour(r, now) && !enCours(c, now) ? minutes(r) : -1;
    }

    /** Minute à partir de laquelle l'eau peut sonner aujourd'hui (réveil connu) ; -1 = règle habituelle (lever + 30 min) ; 100000 = nuit en cours. */
    static int debutEau(Context c, long now) {
        if (enCours(c, now)) return 100000;
        long r = p(c).getLong("reveil", 0), f = p(c).getLong("matinFin", 0);
        if (r <= 0 || !memeJour(r, now)) return -1;
        long debut = f >= r ? f : r + MATIN_MAX;
        return memeJour(debut, now) ? minutes(debut) : 100000;
    }

    static String etat(Context c) {
        long now = System.currentTimeMillis();
        try {
            return new JSONObject().put("debut", p(c).getLong("nuitDebut", 0)).put("reveil", p(c).getLong("reveil", 0))
                    .put("matinFin", p(c).getLong("matinFin", 0)).put("enCours", enCours(c, now)).put("now", now).toString();
        } catch (Exception e) { return "{}"; }
    }

    static void coucher(Context c, long ts) {
        if (Sieste.debut(c) > 0 && Sieste.finir(c, ts, 0) < 0) Sieste.annuler(c);   // 😴 sieste encore ouverte : finie, ou abandonnée si elle était oubliée
        p(c).edit().putLong("nuitDebut", ts).apply();
        RappelEau.annuler(c);
        notifNuit(c, ts);
        programmer(c);
        RappelEau.programmer(c);
    }

    static void reveil(Context c, long ts) {
        p(c).edit().putLong("reveil", ts).putLong("matinFin", 0).apply();
        effacerNotif(c);
        programmer(c);
        RappelEau.programmer(c);
    }

    static void matinFini(Context c, long ts) {
        p(c).edit().putLong("matinFin", ts).apply();
        RappelEau.programmer(c);
    }

    /** Annule un Coucher appuyé par erreur. */
    static void annulerCoucher(Context c) {
        p(c).edit().putLong("nuitDebut", 0).apply();
        effacerNotif(c);
        RappelEau.programmer(c);
    }

    static void canal(NotificationManager nm) {
        NotificationChannel k = new NotificationChannel(CANAL, "Coucher et réveil", NotificationManager.IMPORTANCE_DEFAULT);
        k.setDescription("Rappel de l'heure du coucher et bouton ☀️ Réveil pendant la nuit.");
        nm.createNotificationChannel(k);
    }

    static PendingIntent ouvrirReveil(Context c) {
        Intent i = new Intent(c, MainActivity.class).setAction(ACTION_REVEIL).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 81, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Pendant la nuit : notification silencieuse avec ☀️ Réveil (un appui = réveil noté + appli ouverte sur l'enchaînement). */
    static void notifNuit(Context c, long ts) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || !nm.areNotificationsEnabled()) return;
            NotificationChannel calme = new NotificationChannel(CANAL_CALME, "Nuit en cours", NotificationManager.IMPORTANCE_LOW);
            calme.setDescription("Notification silencieuse pendant la nuit, avec le bouton ☀️ Réveil.");
            nm.createNotificationChannel(calme);
            String h = String.format(Locale.ROOT, "%02d:%02d", minutes(ts) / 60, minutes(ts) % 60);
            Notification n = new Notification.Builder(c, CANAL_CALME).setSmallIcon(R.drawable.ic_seance)
                    .setContentTitle("😴 Nuit commencée à " + h)
                    .setContentText("Pas de rappel d'eau jusqu'au réveil. Au lever : ☀️ Réveil.")
                    .setContentIntent(ouvrirReveil(c))
                    .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon) null, "☀️ Réveil", ouvrirReveil(c)).build())
                    .setOngoing(true).setOnlyAlertOnce(true)
                    .setCategory(Notification.CATEGORY_STATUS).setVisibility(Notification.VISIBILITY_PUBLIC).build();
            nm.notify(ID_NOTIF, n);
        } catch (Exception ignored) {}
    }

    static void effacerNotif(Context c) {
        try { NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null) nm.cancel(ID_NOTIF); } catch (Exception ignored) {}
    }

    /** Heure du coucher prévue (profil du carnet, 20 h 30 par défaut), en minutes. */
    static int couchePrevu(Context c) {
        try { return new JSONObject(p(c).getString("etat", "{}")).optInt("bed", 20 * 60 + 30); } catch (Exception e) { return 20 * 60 + 30; }
    }

    /** Alarme Android à l'heure du coucher prévue (prochaine occurrence). */
    static void programmer(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            int b = couchePrevu(c);
            Calendar k = Calendar.getInstance();
            k.set(Calendar.HOUR_OF_DAY, b / 60); k.set(Calendar.MINUTE, b % 60); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
            if (k.getTimeInMillis() <= System.currentTimeMillis() + 30000L) k.add(Calendar.DAY_OF_YEAR, 1);
            PendingIntent pi = PendingIntent.getBroadcast(c, 82, new Intent(c, RappelEau.class).setAction(ACTION_RAPPEL), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), pi);
        } catch (Exception ignored) {}
    }

    /** 20 h 30 : « 🌙 C'est l'heure du coucher » avec 😴 Coucher (un appui, sans ouvrir l'appli). Rien si déjà couché ou en séance. */
    static void rappel(Context c) {
        long now = System.currentTimeMillis();
        programmer(c);
        if (enCours(c, now) || ServiceSeance.seanceEnCours()) return;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || !nm.areNotificationsEnabled()) return;
            canal(nm);
            PendingIntent couche = PendingIntent.getBroadcast(c, 83, new Intent(c, RappelEau.class).setAction(ACTION_COUCHER), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            PendingIntent ouvrir = PendingIntent.getActivity(c, 84, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification n = new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.ic_seance)
                    .setContentTitle("🌙 C'est l'heure du coucher")
                    .setContentText("Au lit : touche 😴 Coucher, l'heure est notée toute seule.")
                    .setContentIntent(ouvrir)
                    .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon) null, "😴 Coucher", couche).build())
                    .setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PUBLIC).build();
            nm.notify(ID_NOTIF, n);
        } catch (Exception ignored) {}
    }
}
