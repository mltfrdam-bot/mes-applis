package fr.mesapplis.activite;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Map;
import java.util.TreeMap;

/**
 * 🎾 Enregistreur de coups (22/12/2026) : gestes à vide guidés par la montre (mini-appli « Coups ») + déplacements avec le COROS Pod 2.
 * Un dossier par enregistrement : « donnees/coups/<début>/ » avec un fichier par paquet de la montre (<série>-<départ>-<n° du paquet>.json)
 * et tous les messages du Pod (pod.txt : heure en ms, message brut). Rien n'est rangé dans l'Historique, rien n'est effacé.
 */
final class EnregCoups {
    private EnregCoups() {}
    private static final long SUITE = 3 * 3600 * 1000L;
    private static LienPod lien;
    private static volatile File dossier;
    private static volatile boolean ouvert = false;
    private static volatile int podN = 0;
    private static volatile long[] podDernier;

    private static File racine(Context c) { return new File(ServiceSeance.dossierDonnees(c), "coups"); }

    /** Le dernier enregistrement (moins de 3 h si « recent »), ou null. */
    private static File dernier(Context c, boolean recent) {
        File[] l = racine(c).listFiles(f -> f.isDirectory() && f.getName().matches("[0-9]{10,16}"));
        if (l == null || l.length == 0) return null;
        Arrays.sort(l, (a, b) -> Long.compare(Long.parseLong(b.getName()), Long.parseLong(a.getName())));
        return recent && System.currentTimeMillis() - Long.parseLong(l[0].getName()) > SUITE ? null : l[0];
    }
    private static File courant(Context c) {
        File d = dossier; if (d == null) d = dernier(c, true);
        if (d == null) d = new File(racine(c), String.valueOf(System.currentTimeMillis()));
        d.mkdirs(); dossier = d; return d;
    }

    /** Ouvre l'enregistreur et cherche le Pod. neuf = nouveau dossier. À appeler sur le fil principal. Faux si une séance tourne. */
    static boolean ouvrir(Context c, boolean neuf) {
        if (ServiceSeance.seanceEnCours()) return false;
        final Context app = c.getApplicationContext();
        if (neuf) { dossier = new File(racine(app), String.valueOf(System.currentTimeMillis())); podN = 0; podDernier = null; }
        courant(app);
        if (ouvert) return true;
        ouvert = true;
        if (lien == null) lien = new LienPod(app, new LienPod.Ecoute() {
            @Override public boolean podMessage(byte[] b) {
                if (!ouvert || !Pod.juste(b)) return false;
                long[] v = Pod.lire(b);
                synchronized (EnregCoups.class) { try (FileOutputStream o = new FileOutputStream(new File(courant(app), "pod.txt"), true)) { o.write((System.currentTimeMillis() + " " + Pod.hex(b) + "\n").getBytes(StandardCharsets.UTF_8)); podN++; } catch (Exception ignored) {} }
                if (v != null) podDernier = v;
                return v != null;
            }
            @Override public void podLien(boolean relie) { }
            @Override public void podBatterie(int pc) { }
            @Override public void podTrouve(String adresse, String nom) { app.getSharedPreferences("reglages", Context.MODE_PRIVATE).edit().putString("podAdresse", adresse).putString("podNom", nom).apply(); }
        });
        lien.demarrer(app.getSharedPreferences("reglages", Context.MODE_PRIVATE).getString("podAdresse", ""));
        return true;
    }
    /** Écran quitté, ou vraie séance lancée : le Pod est rendu. Fil principal. */
    static void fermer() { ouvert = false; if (lien != null) lien.arreter(); podDernier = null; }

    private static boolean podRelie() { return ouvert && lien != null && lien.etat() == LienPod.CONNECTE && podDernier != null; }
    static String etatMontre(Context app) {
        try {
            ServiceSeance s = ServiceSeance.actif; boolean seance = ServiceSeance.seanceEnCours();
            JSONObject o = new JSONObject().put("ok", true).put("ouvert", ouvert).put("seance", seance).put("pod", seance ? s != null && s.podFrais() : podRelie());
            JSONObject m = lire(new File(ServiceSeance.dossierDonnees(app), "coups-modele.json"));   // le geste moyen de chaque coup, écrit par la page
            if (m != null && m.has("ref")) o.put("modele", m);
            return o.toString();
        } catch (Exception e) { return "{\"ok\":true,\"ouvert\":false,\"pod\":false}"; }
    }

    // ---------- 🎾 mode « Jouer » de la montre : coups reconnus en direct ----------
    private static volatile String direct = null;   // derniers totaux, pour l'écran de la séance

    static String directJson() { String d = direct; return d == null ? "null" : d; }

    /** Un paquet du mode Jouer → « donnees/coups/libre-<début>/<n°>.json » (renvoyé deux fois = réécrit, jamais en double). */
    private static boolean rangerLibre(Context app, JSONObject n) throws Exception {
        long debut = n.optLong("t"); if (debut <= 0) return false;
        File d = new File(racine(app), "libre-" + debut); d.mkdirs();
        File f = new File(d, n.optInt("k") + ".json"), tmp = new File(f.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(n.toString().getBytes(StandardCharsets.UTF_8)); }
        f.delete(); if (!tmp.renameTo(f)) return false;
        JSONObject t = n.optJSONObject("tot"); if (t != null) direct = new JSONObject(t.toString()).put("debut", debut).put("recu", System.currentTimeMillis()).put("fin", n.optLong("fin")).toString();
        return true;
    }

    /** Liste courte des parties reçues : [[début, nombre de paquets, dernière écriture]…]. */
    static synchronized String libreListe(Context c) {
        JSONArray r = new JSONArray(); File[] l = racine(c).listFiles(f -> f.isDirectory() && f.getName().matches("libre-[0-9]{10,16}"));
        if (l != null) { Arrays.sort(l); for (File d : l) { String[] p = d.list((x, nom) -> nom.endsWith(".json")); r.put(new JSONArray().put(Long.parseLong(d.getName().substring(6))).put(p == null ? 0 : p.length).put(d.lastModified())); } }
        return r.toString();
    }
    /** Une partie : tous ses paquets, dans l'ordre. */
    static synchronized String libre(Context c, String debut) {
        JSONArray r = new JSONArray(); if (debut == null || !debut.matches("[0-9]{10,16}")) return "[]";
        File d = new File(racine(c), "libre-" + debut); String[] l = d.list((x, nom) -> nom.matches("[0-9]+\\.json")); if (l == null) return "[]";
        Arrays.sort(l, (a, b) -> Integer.compare(Integer.parseInt(a.substring(0, a.length() - 5)), Integer.parseInt(b.substring(0, b.length() - 5))));
        for (String x : l) { JSONObject o = lire(new File(d, x)); if (o != null) r.put(o); }
        return r.toString();
    }

    /** Le dernier de ces paquets termine-t-il la partie ? */
    static boolean finie(String corps) {
        try { JSONArray l = new JSONObject(corps).getJSONArray("notes"); JSONObject n = l.getJSONObject(l.length() - 1); return "coupL".equals(n.optString("type")) && n.optLong("fin") > 0; } catch (Exception e) { return false; }
    }
    /** Début de la partie la plus récente dans ces paquets (0 si aucune). */
    static long plusRecente(String corps) {
        long m = 0; try { JSONArray l = new JSONObject(corps).getJSONArray("notes"); for (int i = 0; i < l.length(); i++) { JSONObject n = l.getJSONObject(i); if ("coupL".equals(n.optString("type"))) m = Math.max(m, n.optLong("t")); } } catch (Exception ignored) {}
        return m;
    }

    /** Paquets de la montre : gardés même si l'écran du téléphone est fermé. */
    static String recevoir(Context app, String corps) {
        JSONArray recus = new JSONArray();
        try {
            JSONArray l = new JSONObject(corps).getJSONArray("notes");
            for (int i = 0; i < l.length(); i++) {
                JSONObject n = l.getJSONObject(i); String serie = n.optString("serie").replaceAll("[^a-z]", "");
                if ("coupL".equals(n.optString("type"))) { synchronized (EnregCoups.class) { if (rangerLibre(app, n)) recus.put(n.optString("id")); } continue; }
                if (!"coup".equals(n.optString("type")) || serie.isEmpty()) continue;
                synchronized (EnregCoups.class) {
                    File f = new File(courant(app), serie + "-" + n.optLong("t") + "-" + n.optInt("k") + ".json"), tmp = new File(f.getPath() + ".tmp");
                    try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(n.toString().getBytes(StandardCharsets.UTF_8)); }
                    f.delete(); if (tmp.renameTo(f)) recus.put(n.optString("id"));
                }
            }
            return new JSONObject().put("ok", true).put("recus", recus).toString();
        } catch (Exception e) { return "{\"ok\":false,\"err\":" + Json.texte(String.valueOf(e.getMessage())) + ",\"recus\":" + recus + "}"; }
    }

    /** Pour l'écran : liaison du Pod et séries reçues {serie, t, recus, nk}. */
    static synchronized String etat(Context c) {
        try {
            File d = dossier != null ? dossier : dernier(c, false);
            JSONObject o = new JSONObject().put("ouvert", ouvert).put("pod", ouvert && lien != null ? lien.texte() : "arrêté").put("podN", podN).put("debut", d == null ? 0 : Long.parseLong(d.getName()));
            long[] v = podDernier; if (v != null) o.put("cad", v[2]).put("vit", v[1] / 100.0);
            JSONArray s = new JSONArray();
            for (Map.Entry<String, Integer> e : groupes(d).entrySet()) { String[] x = e.getKey().split("-"); s.put(new JSONObject().put("serie", x[0]).put("t", Long.parseLong(x[1])).put("recus", e.getValue()).put("nk", total(d, e.getKey()))); }
            return o.put("series", s).toString();
        } catch (Exception e) { return "{\"ouvert\":false,\"series\":[]}"; }
    }
    private static Map<String, Integer> groupes(File d) {
        Map<String, Integer> g = new TreeMap<>(); String[] l = d == null ? null : d.list();
        if (l != null) for (String f : l) if (f.matches("[a-z]+-[0-9]+-[0-9]+\\.json")) { String k = f.substring(0, f.lastIndexOf('-')); Integer n = g.get(k); g.put(k, n == null ? 1 : n + 1); }
        return g;
    }
    private static JSONObject lire(File f) { try { return new JSONObject(new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8)); } catch (Exception e) { return null; } }
    private static int total(File d, String cle) { JSONObject o = lire(new File(d, cle + "-0.json")); return o == null ? 0 : o.optInt("nk"); }

    /** Tout l'enregistrement, pour l'analyse de la page et l'envoi du fichier : {debut, series:[{…, d:[…]}], pod:[[heure, message]…]}. */
    static synchronized String tout(Context c) {
        try {
            File d = dossier != null ? dossier : dernier(c, false); if (d == null) return "{}";
            JSONArray s = new JSONArray(), pod = new JSONArray();
            for (String cle : groupes(d).keySet()) {
                JSONObject t = lire(new File(d, cle + "-0.json")); if (t == null) continue;
                JSONArray v = new JSONArray(); int nk = t.optInt("nk"); boolean complet = true;
                for (int k = 0; k < nk; k++) { JSONObject p = k == 0 ? t : lire(new File(d, cle + "-" + k + ".json")); JSONArray x = p == null ? null : p.optJSONArray("d"); if (x == null) { complet = false; break; } for (int i = 0; i < x.length(); i++) v.put(x.getInt(i)); }
                s.put(new JSONObject(t.toString()).put("d", v).put("complet", complet));
            }
            File f = new File(d, "pod.txt");
            if (f.exists()) try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8))) { String l; while ((l = r.readLine()) != null) { String[] x = l.split(" "); if (x.length == 2) pod.put(new JSONArray().put(Long.parseLong(x[0])).put(x[1])); } }
            return new JSONObject().put("debut", Long.parseLong(d.getName())).put("series", s).put("pod", pod).toString();
        } catch (Exception e) { return "{}"; }
    }
}
