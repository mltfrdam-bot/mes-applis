package fr.mesapplis.activite;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

/**
 * 🏋️ Compteurs de répétitions (24/12/2026) : relie l'écran Pompes / Muscu, la ceinture (mesures en direct) et la montre (extension 2.3.0).
 * Le comptage lui-même est dans la page et dans la montre (même calcul, « compteur commun » de noyau.js) ; ici, on fait seulement passer :
 *  - page → montre : l'état de la séance (exercice, série, repos), servi par GET /etat ;
 *  - montre → page : GO / FIN / validation, et le nombre compté au poignet ;
 *  - ceinture → page : les mesures des 40 dernières secondes ;
 * et on garde les mesures brutes de la montre : « donnees/reps/<début>/<série>-<n° du paquet>.json ».
 */
final class EnregReps {
    private EnregReps() {}
    private static final long ETAT_FRAIS = 60000;
    private static JSONObject etat = null;
    private static long etatT = 0;
    private static JSONArray ordres = new JSONArray();
    private static final java.util.Map<Integer, JSONObject> montre = new java.util.TreeMap<>();
    private static long montreT = 0;
    // ceinture : anneau de mesures (heure en ms, x, y, z)
    private static final int N = 2000;
    private static final long[] T = new long[N];
    private static final int[] V = new int[3 * N];
    private static long suite = 0;

    private static File dossier(Context c, long debut) { return new File(new File(ServiceSeance.dossierDonnees(c), "reps"), String.valueOf(debut)); }

    /** L'état écrit par la page (vide = séance finie). */
    static synchronized void ecrire(String json) {
        try {
            JSONObject o = json == null || json.isEmpty() ? null : new JSONObject(json);
            if (o == null || etat == null || etat.optLong("debut") != o.optLong("debut")) { montre.clear(); montreT = 0; ordres = new JSONArray(); }
            etat = o; etatT = System.currentTimeMillis();
        } catch (Exception ignored) {}
    }
    static synchronized boolean actif() { return etat != null && System.currentTimeMillis() - etatT < ETAT_FRAIS; }

    /** Ajoute « reps » à l'état donné à la montre : les heures deviennent des durées (les deux horloges ne sont pas à la même seconde). */
    static synchronized String avecReps(String base) {
        if (!actif()) return base;
        try {
            long now = System.currentTimeMillis(); JSONObject o = new JSONObject(base), r = new JSONObject(etat.toString());
            r.put("age", r.optLong("dep") > 0 ? Math.max(0, now - r.optLong("dep")) : 0).put("finAge", r.optLong("fin") > 0 ? Math.max(0, now - r.optLong("fin")) : -1);
            r.put("repos", r.optLong("reposDe") > 0 ? Math.max(0, now - r.optLong("reposDe")) : 0);
            if (!o.optBoolean("seance")) o.put("seance", true).put("act", "reps").put("debut", r.optLong("debut"));
            return o.put("reps", r).toString();
        } catch (Exception e) { return base; }
    }

    /** GO, FIN ou validation touchés sur la montre. */
    static synchronized String ordre(String json) {
        if (!actif()) return "{\"ok\":false,\"err\":\"pas de seance\"}";
        try { ordres.put(new JSONObject(json).put("recu", System.currentTimeMillis())); return "{\"ok\":true}"; } catch (Exception e) { return "{\"ok\":false,\"err\":\"ordre\"}"; }
    }

    /** POST /reps : le nombre compté au poignet, ou un paquet de mesures brutes (« d »). */
    static synchronized String recevoir(Context app, String corps) {
        try {
            JSONObject o = new JSONObject(corps); long debut = o.optLong("debut"); if (debut <= 0) return "{\"ok\":true}";
            if (o.has("d")) {
                File d = dossier(app, debut); d.mkdirs();
                File f = new File(d, o.optInt("ser") + "-" + o.optInt("k") + ".json"), tmp = new File(f.getPath() + ".tmp");
                try (FileOutputStream x = new FileOutputStream(tmp)) { x.write(o.toString().getBytes(StandardCharsets.UTF_8)); }
                f.delete(); return tmp.renameTo(f) ? "{\"ok\":true}" : "{\"ok\":false}";
            }
            if (etat != null && etat.optLong("debut") == debut) { montre.put(o.optInt("ser"), o.put("recu", System.currentTimeMillis())); montreT = System.currentTimeMillis(); }
            return "{\"ok\":true}";
        } catch (Exception e) { return "{\"ok\":false,\"err\":\"reps\"}"; }
    }

    /** Mesures de la ceinture reçues à l'heure « horloge » (la dernière du paquet), 50 par seconde. */
    static synchronized void ceinture(int[] xyz, long horloge) {
        if (!actif()) return;
        int n = xyz.length / 3;
        for (int i = 0; i < n; i++) { int k = (int) (suite % N); T[k] = horloge - (n - 1 - i) * 20L; System.arraycopy(xyz, 3 * i, V, 3 * k, 3); suite++; }
    }

    /** Pour la page : mesures de la ceinture depuis le n° « depuis », résultats de la montre et ordres (rendus une seule fois). */
    static synchronized String lire(long depuis) {
        long de = Math.max(Math.max(0, depuis > suite ? 0 : depuis), suite - N);
        StringBuilder b = new StringBuilder(4000).append("{\"n\":").append(suite).append(",\"c\":[");
        for (long i = de; i < suite; i++) { int k = (int) (i % N); if (i > de) b.append(','); b.append(T[k]).append(',').append(V[3 * k]).append(',').append(V[3 * k + 1]).append(',').append(V[3 * k + 2]); }
        b.append("],\"o\":").append(ordres).append(",\"mT\":").append(montreT).append(",\"m\":").append(new JSONArray(montre.values())).append('}');
        ordres = new JSONArray();
        return b.toString();
    }
    /** La montre a demandé l'état il y a combien de ms ? (−1 = jamais pendant cette séance) */
    private static long demandeT = 0;
    static synchronized void demande() { demandeT = System.currentTimeMillis(); }
    static synchronized long demandeAge() { return demandeT == 0 ? -1 : System.currentTimeMillis() - demandeT; }

    /** Toutes les mesures brutes de la montre d'une séance : [{debut, ser, k, nk, d:[…]}…]. */
    static synchronized String brut(Context c, String debut) {
        if (debut == null || !debut.matches("[0-9]{10,16}")) return "[]";
        File d = dossier(c, Long.parseLong(debut)); String[] l = d.list((x, nom) -> nom.matches("[0-9]+-[0-9]+\\.json")); if (l == null) return "[]";
        Arrays.sort(l, (a, b) -> { String[] x = a.split("[-.]"), y = b.split("[-.]"); int s = Integer.compare(Integer.parseInt(x[0]), Integer.parseInt(y[0])); return s != 0 ? s : Integer.compare(Integer.parseInt(x[1]), Integer.parseInt(y[1])); });
        StringBuilder b = new StringBuilder("[");
        for (String x : l) try { String t = new String(java.nio.file.Files.readAllBytes(new File(d, x).toPath()), StandardCharsets.UTF_8); if (b.length() > 1) b.append(','); b.append(t); } catch (Exception ignored) {}
        return b.append(']').toString();
    }
}
