package fr.mesapplis.activite;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashSet;
import java.util.Set;

/**
 * 🧪 Test montre (22/12/2026) : essayer les boutons de l'extension assis chez soi. Pendant le test (30 min au plus), GET /etat donne
 * une fausse course contre un faux fantôme, et RIEN n'est gardé : ni séance, ni eau, ni raisins, ni sensation, ni note dictée.
 * Chaque appui et ce qui s'est vraiment passé (voix démarrée, écran de dictée ouvert, texte entendu…) sont notés pour le rapport 📋.
 * Une vraie séance lancée sur le téléphone arrête le test.
 */
final class TestMontre {
    private TestMontre() {}
    static final long MAX = 30 * 60000L;
    private static long debut = 0, fin = 0;
    private static String raison = "", sonde = "";
    private static JSONArray evts = new JSONArray();
    private static final Set<String> vus = new HashSet<>();

    static synchronized boolean demarrer() {
        if (ServiceSeance.seanceEnCours()) return false;
        debut = System.currentTimeMillis(); fin = 0; raison = ""; sonde = ""; evts = new JSONArray(); vus.clear();
        return true;
    }

    static synchronized void arreter(String pourquoi) { if (debut > 0 && fin == 0) { fin = System.currentTimeMillis(); raison = pourquoi; } }

    static synchronized boolean actif() {
        if (debut == 0 || fin > 0) return false;
        if (System.currentTimeMillis() - debut >= MAX) { arreter("30 minutes passées"); return false; }
        if (ServiceSeance.seanceEnCours()) { arreter("une vraie séance a été lancée"); return false; }
        return true;
    }

    /** Une ligne du rapport. q = bouton (annonce, micro, eau, erable, raisin, sensation, musique), ok = 1 réussi, 0 raté, −1 simple étape. */
    static synchronized void evt(String q, int ok, String texte) {
        if (!actif() || evts.length() >= 400) return;
        try { evts.put(new JSONObject().put("t", System.currentTimeMillis()).put("q", q).put("ok", ok).put("r", texte)); } catch (Exception ignored) {}
    }

    /** Ce que la montre affiche pendant le test : l'écart passe devant puis derrière toutes les minutes (vibrations, couleurs, annonce). */
    static synchronized String etat() { return faux(debut, Math.max(0, (System.currentTimeMillis() - debut) / 1000)); }

    static String faux(long debut, long sec) {
        double v = 2.6, lui = v * sec; int m = (int) Math.round(45 * Math.sin(2 * Math.PI * sec / 120.0)), s = (int) Math.round(m / v);
        return "{\"seance\":true,\"act\":\"footing\",\"debut\":" + debut + ",\"gourde\":\"erable\",\"test\":{\"debut\":" + debut + ",\"fin\":" + (debut + MAX) + "},\"f\":{\"m\":" + m + ",\"s\":" + s
            + ",\"d\":" + Math.max(0, Math.round(lui + m)) + ",\"sec\":" + sec + ",\"total\":5000,\"fini\":false,\"prev\":{\"e\":" + (2 * s) + ",\"tenir\":" + (385 - s / 4) + "}}}";
    }

    /**
     * Retire des notes reçues celles du test (jamais rangées) et les confirme dans « recus ». Rend le reste, ou null s'il n'y a plus rien.
     * Note de test : marquée par l'extension 2.1.0, ou venue de l'extension (« ext-… ») pendant le test. Les notes de « Noter » passent toujours.
     */
    static synchronized JSONArray trier(JSONArray l, JSONArray recus) {
        boolean ici = actif(); JSONArray reste = new JSONArray();
        for (int i = 0; i < l.length(); i++) {
            JSONObject n = l.optJSONObject(i); if (n == null) continue;
            String id = n.optString("id");
            if (!(n.optBoolean("test") || (ici && id.startsWith("ext-") && n.optLong("t", 0) >= debut))) { reste.put(n); continue; }
            recus.put(id);
            if (!ici || !vus.add(id)) continue;
            String type = n.optString("type"), k = n.optString("k"); long d = System.currentTimeMillis() - n.optLong("t", System.currentTimeMillis()); String apres = " (arrivé en " + String.format(java.util.Locale.FRANCE, "%.1f", Math.max(0, d) / 1000.0) + " s)";
            if (type.equals("boisson")) evt(k.equals("eau") ? "eau" : "erable", 1, "+" + n.optInt("ml") / 10 + " cl reçu" + apres);
            else if (type.equals("ravito")) evt("raisin", 1, "+" + n.optInt("n", 1) + " raisin reçu" + apres);
            else if (type.equals("sensation")) evt("sensation", 1, "« " + n.optString("lib") + " » reçue" + apres);
            else if (type.equals("essai")) evt(n.optString("q", "?"), n.optInt("ok", -1), "affiché sur la montre : « " + n.optString("r") + " » après " + n.optInt("ms") + " ms");
            else if (type.equals("sonde")) sonde = n.optString("texte");
        }
        return reste.length() == 0 ? null : reste;
    }

    static synchronized String json(Context c) {
        try {
            boolean a = actif(); android.media.AudioManager am = (android.media.AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            return new JSONObject().put("actif", a).put("debut", debut).put("fin", fin > 0 ? fin : debut > 0 ? debut + MAX : 0).put("raison", raison).put("sonde", sonde).put("evts", evts)
                .put("micro", c.checkSelfPermission("android.permission.RECORD_AUDIO") == android.content.pm.PackageManager.PERMISSION_GRANTED)
                .put("dessus", android.provider.Settings.canDrawOverlays(c)).put("vol", am == null ? -1 : am.getStreamVolume(android.media.AudioManager.STREAM_MUSIC)).put("volMax", am == null ? -1 : am.getStreamMaxVolume(android.media.AudioManager.STREAM_MUSIC)).toString();
        } catch (Exception e) { return "{\"actif\":false,\"evts\":[]}"; }
    }
}
