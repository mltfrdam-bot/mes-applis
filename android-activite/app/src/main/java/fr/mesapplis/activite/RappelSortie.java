package fr.mesapplis.activite;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 📅 Sorties prévues (essai 76) : notification 1 h avant le départ, même appli fermée.
 * Le Journal envoie la liste des sorties à venir avec le texte du bilan calculé pour ce moment-là (sortiesProgrammer).
 * Une sortie dictée (mot-code « sortie ») est d'abord rangée ici (« dictees ») et programmée tout de suite avec un texte simple ;
 * le Journal la reprend à son ouverture (sortiesDictees) et renvoie son vrai bilan.
 */
public class RappelSortie extends BroadcastReceiver {
    static final String PREFS = "sorties", ACTION = "fr.mesapplis.activite.SORTIE_RAPPEL", CANAL = "sorties";
    static final long AVANT = 60 * 60000L;

    @Override public void onReceive(Context c, Intent i) { montrerDues(c); planifier(c); }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static JSONArray liste(Context c) { try { return new JSONArray(prefs(c).getString("liste", "[]")); } catch (Exception e) { return new JSONArray(); } }

    /** Liste envoyée par le Journal : elle remplace la nôtre, en gardant « déjà prévenu » et les sorties dictées pas encore reprises. */
    static synchronized void programmer(Context c, String json) {
        try {
            JSONArray ancienne = liste(c), neuve = new JSONArray(json == null ? "[]" : json), garde = new JSONArray();
            for (int k = 0; k < neuve.length(); k++) {
                JSONObject x = neuve.getJSONObject(k);
                JSONObject a = trouver(ancienne, x.optString("id"));
                if (a != null && a.optBoolean("notifie") && a.optLong("t") == x.optLong("t")) x.put("notifie", true);
                garde.put(x);
            }
            for (int k = 0; k < ancienne.length(); k++) { JSONObject a = ancienne.getJSONObject(k); if (a.optBoolean("attente") && trouver(neuve, a.optString("id")) == null && a.optLong("t") > System.currentTimeMillis()) garde.put(a); }
            prefs(c).edit().putString("liste", garde.toString()).apply();
        } catch (Exception e) { Bug.note(c, "Sorties", "ERREUR programmer : " + e); }
        planifier(c);
    }

    static JSONObject trouver(JSONArray l, String id) {
        for (int k = 0; k < l.length(); k++) { JSONObject x = l.optJSONObject(k); if (x != null && id.equals(x.optString("id"))) return x; }
        return null;
    }

    /** 🎙️ Sortie dictée : rangée pour le Journal + programmée tout de suite. Moins d'1 h avant le départ : notification immédiate. */
    static synchronized void ajouterDictee(Context c, JSONObject x) {
        try {
            JSONArray d = new JSONArray(prefs(c).getString("dictees", "[]")); d.put(x);
            JSONArray l = liste(c);
            JSONObject e = new JSONObject().put("id", x.getString("id")).put("t", x.getLong("t")).put("attente", true)
                    .put("titre", x.optString("titre", "📅 Sortie dans 1 h")).put("texte", "Ouvre le Journal pour ton bilan : réserves estimées et quoi manger avant de partir.");
            boolean bientot = x.getLong("t") - System.currentTimeMillis() < AVANT;
            if (bientot) e.put("notifie", true);
            l.put(e);
            prefs(c).edit().putString("dictees", d.toString()).putString("liste", l.toString()).apply();
            if (bientot) montrer(c, x.optString("titre", "📅 Sortie").replace(" — dans 1 h", ""), "Sortie notée. Ouvre le Journal pour ton bilan : réserves estimées et quoi manger avant de partir.", (int) (x.getLong("t") / 60000 % 1000));
        } catch (Exception e) { Bug.note(c, "Sorties", "ERREUR dictée : " + e); }
        planifier(c);
    }

    static synchronized String dictees(Context c) { String s = prefs(c).getString("dictees", "[]"); prefs(c).edit().putString("dictees", "[]").apply(); return s; }

    /** Prochaine alarme : la plus proche des sorties pas encore prévenues (1 h avant le départ). */
    static void planifier(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            PendingIntent pi = PendingIntent.getBroadcast(c, 80, new Intent(c, RappelSortie.class).setAction(ACTION), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            JSONArray l = liste(c); long prochaine = Long.MAX_VALUE, now = System.currentTimeMillis();
            for (int k = 0; k < l.length(); k++) { JSONObject x = l.getJSONObject(k); if (x.optBoolean("notifie") || x.optLong("t") <= now) continue; prochaine = Math.min(prochaine, x.optLong("t") - AVANT); }
            if (prochaine == Long.MAX_VALUE) { am.cancel(pi); return; }
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, Math.max(now + 5000L, prochaine), pi);
        } catch (Exception e) { Bug.note(c, "Sorties", "ERREUR planifier : " + e); }
    }

    static synchronized void montrerDues(Context c) {
        try {
            JSONArray l = liste(c), garde = new JSONArray(); long now = System.currentTimeMillis();
            for (int k = 0; k < l.length(); k++) {
                JSONObject x = l.getJSONObject(k);
                if (x.optLong("t") + 3 * 3600000L < now) continue;   // sortie passée depuis longtemps : oubliée
                if (!x.optBoolean("notifie") && x.optLong("t") - AVANT <= now + 60000L) {
                    if (x.optLong("t") > now) montrer(c, x.optString("titre", "📅 Sortie dans 1 h"), x.optString("texte", ""), k);
                    x.put("notifie", true);
                }
                garde.put(x);
            }
            prefs(c).edit().putString("liste", garde.toString()).apply();
        } catch (Exception e) { Bug.note(c, "Sorties", "ERREUR rappel : " + e); }
    }

    static void montrer(Context c, String titre, String texte, int n) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || !nm.areNotificationsEnabled()) return;
            NotificationChannel canal = new NotificationChannel(CANAL, "Sorties prévues", NotificationManager.IMPORTANCE_HIGH);
            canal.setDescription("Bilan 1 h avant une sortie prévue : réserves estimées, quoi manger et boire.");
            nm.createNotificationChannel(canal);
            PendingIntent ouvrir = PendingIntent.getActivity(c, 81, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification no = new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.ic_seance).setContentTitle(titre).setContentText(texte)
                    .setStyle(new Notification.BigTextStyle().bigText(texte)).setContentIntent(ouvrir).setAutoCancel(true)
                    .setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PUBLIC).build();
            nm.notify(3000 + (n % 50), no);
        } catch (Exception e) { Bug.note(c, "Sorties", "ERREUR notification : " + e); }
    }
}
