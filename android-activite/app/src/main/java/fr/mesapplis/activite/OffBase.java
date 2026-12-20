package fr.mesapplis.activite;

import android.content.Context;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.GZIPInputStream;

/** 🛒 Base Open Food Facts « France » hors ligne (fabriquée par outils/off_france.py, sur GitHub ou dans Termux).
 *  Fichier texte (une ligne par produit) gardé dans l'appli ; la recherche lit le fichier en entier, en arrière-plan. */
final class OffBase {
    interface Retour { void fin(String json); }
    interface Retour2 { void fin(String id, String json); }

    static final String URL_BASE = "https://github.com/mltfrdam-bot/mes-applis/releases/download/off-france/off-france.tsv.gz";
    private static final ExecutorService FIL = Executors.newSingleThreadExecutor();
    private static final ExecutorService FIL_DL = Executors.newSingleThreadExecutor();
    private static final AtomicInteger GEN = new AtomicInteger();

    static File fichier(Context c) { return new File(c.getFilesDir(), "off-france.tsv"); }

    static String etat(Context c) {
        try {
            File f = fichier(c);
            JSONObject o = new JSONObject().put("present", f.exists());
            if (f.exists()) {
                o.put("taille", f.length()).put("date", f.lastModified());
                try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8))) {
                    String t = r.readLine();
                    if (t != null && t.startsWith("#off-france")) { String[] p = t.split("\t"); if (p.length > 1) o.put("n", Integer.parseInt(p[1].trim())); o.put("v", p.length > 2 && p[2].startsWith("v") ? Integer.parseInt(p[2].trim().substring(1)) : 1); }
                }
            }
            return o.toString();
        } catch (Exception e) { return erreur("" + e); }
    }

    static String erreur(String m) {
        try { return new JSONObject().put("ok", false).put("erreur", m).toString(); } catch (Exception e) { return "{\"ok\":false}"; }
    }

    static void telecharger(Context c, Retour2 r) {
        FIL_DL.execute(() -> {
            HttpURLConnection h = null;
            try {
                URL u = new URL(URL_BASE);
                for (int i = 0; i < 5; i++) { // GitHub renvoie vers un autre serveur
                    h = (HttpURLConnection) u.openConnection();
                    h.setInstanceFollowRedirects(false);
                    h.setConnectTimeout(20000); h.setReadTimeout(60000);
                    int code = h.getResponseCode();
                    if (code >= 300 && code < 400) { u = new URL(u, h.getHeaderField("Location")); h.disconnect(); continue; }
                    if (code != 200) throw new Exception("le serveur répond " + code + (code == 404 ? " (base pas encore fabriquée)" : ""));
                    break;
                }
                long total = h.getContentLengthLong();
                ranger(c, h.getInputStream(), total, r);
            } catch (Exception e) {
                r.fin("dl", erreur("téléchargement impossible : " + e.getMessage()));
            } finally { if (h != null) h.disconnect(); }
        });
    }

    static void importer(Context c, Uri u, Retour2 r) {
        FIL_DL.execute(() -> {
            try (InputStream in = c.getContentResolver().openInputStream(u)) { ranger(c, in, -1, r); }
            catch (Exception e) { r.fin("dl", erreur("fichier illisible : " + e.getMessage())); }
        });
    }

    /** Copie (et décompresse si gzip) vers off-france.tsv, en vérifiant la 1re ligne ; progression par r.fin("dl", {progres}). */
    private static void ranger(Context c, InputStream brut, long total, Retour2 r) throws Exception {
        final long[] lu = {0};
        InputStream compte = new InputStream() {
            @Override public int read() throws java.io.IOException { int b = brut.read(); if (b >= 0) lu[0]++; return b; }
            @Override public int read(byte[] b, int o, int n) throws java.io.IOException { int k = brut.read(b, o, n); if (k > 0) lu[0] += k; return k; }
        };
        BufferedInputStream bi = new BufferedInputStream(compte, 1 << 16);
        bi.mark(4);
        int b0 = bi.read(), b1 = bi.read();
        bi.reset();
        InputStream in = (b0 == 0x1f && b1 == 0x8b) ? new GZIPInputStream(bi, 1 << 16) : bi;
        File tmp = new File(c.getFilesDir(), "off-france.tmp");
        byte[] buf = new byte[1 << 16];
        int dernier = -1;
        boolean debutOk = false;
        try (OutputStream out = new FileOutputStream(tmp)) {
            int k;
            boolean premier = true;
            while ((k = in.read(buf)) > 0) {
                if (premier) { debutOk = new String(buf, 0, Math.min(k, 11), StandardCharsets.UTF_8).startsWith("#off-france"); premier = false; if (!debutOk) break; }
                out.write(buf, 0, k);
                if (total > 0) { int p = (int) (lu[0] * 100 / total); if (p != dernier && p % 2 == 0) { dernier = p; r.fin("dl", new JSONObject().put("ok", true).put("progres", p).toString()); } }
            }
        }
        if (!debutOk) { tmp.delete(); r.fin("dl", erreur("ce fichier n'est pas une base off-france")); return; }
        File f = fichier(c);
        if (f.exists()) f.delete();
        if (!tmp.renameTo(f)) throw new Exception("rangement impossible");
        r.fin("dl", new JSONObject().put("ok", true).put("fini", true).put("etat", new JSONObject(etat(c))).toString());
    }

    static String norm(String s) {
        String t = Normalizer.normalize(s == null ? "" : s.toLowerCase(), Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
        return t.replaceAll("[^a-z0-9]+", " ").trim();
    }

    private static JSONObject objet(String[] p) throws Exception {
        String[] k = {"code", "nom", "", "marque", "qte", "ml", "reu", "kcal", "g", "s", "l", "sat", "p", "f", "sel", "ns", "nova"};
        JSONObject o = new JSONObject();
        for (int i = 0; i < k.length && i < p.length; i++) {
            if (k[i].isEmpty() || p[i].isEmpty()) continue;
            if (i >= 5 && i != 15) { try { o.put(k[i], Double.parseDouble(p[i])); } catch (Exception e) { /* vide */ } }
            else o.put(k[i], p[i]);
        }
        return o;
    }

    /** Recherche par mots (tous présents dans nom + marque) ; les produits vus à La Réunion passent devant. */
    static void chercher(Context c, String q, int max, Retour r) {
        final int g = GEN.incrementAndGet();
        FIL.execute(() -> {
            if (g != GEN.get()) return; // une recherche plus récente attend
            try {
                File f = fichier(c);
                if (!f.exists()) { r.fin(new JSONObject().put("ok", false).put("absent", true).toString()); return; }
                String[] mots = norm(q).split(" ");
                List<String> ms = new ArrayList<>();
                for (String m : mots) if (m.length() > 1 && !" de du la le les des au aux et en ".contains(" " + m + " ")) ms.add(m.length() > 3 && m.endsWith("s") ? m.substring(0, m.length() - 1) : m);
                if (ms.isEmpty()) { r.fin(new JSONObject().put("ok", true).put("liste", new JSONArray()).put("n", 0).toString()); return; }
                List<Object[]> trouves = new ArrayList<>();
                int n = 0;
                try (BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8), 1 << 16)) {
                    String l; int ligne = 0;
                    while ((l = br.readLine()) != null) {
                        if ((++ligne & 0x3fff) == 0 && g != GEN.get()) return;
                        int t1 = l.indexOf('\t'), t2 = t1 < 0 ? -1 : l.indexOf('\t', t1 + 1), t3 = t2 < 0 ? -1 : l.indexOf('\t', t2 + 1);
                        if (t3 < 0) continue;
                        String nn = l.substring(t2 + 1, t3);
                        boolean ok = true;
                        for (String m : ms) if (!nn.contains(m)) { ok = false; break; }
                        if (!ok) continue;
                        n++;
                        String[] p = l.split("\t", -1);
                        int sc = ("1".equals(p.length > 6 ? p[6] : "") ? 100 : 0) + (nn.startsWith(ms.get(0)) ? 40 : 0) - nn.length() / 4;
                        for (String m : ms) if (nn.startsWith(m) || nn.contains(" " + m)) sc += 10;
                        trouves.add(new Object[]{sc, p});
                    }
                }
                Collections.sort(trouves, (a, b) -> (Integer) b[0] - (Integer) a[0]);
                JSONArray a = new JSONArray();
                for (int i = 0; i < trouves.size() && i < max; i++) a.put(objet((String[]) trouves.get(i)[1]));
                if (g == GEN.get()) r.fin(new JSONObject().put("ok", true).put("liste", a).put("n", n).put("q", q).toString());
            } catch (Exception e) { r.fin(erreur("" + e)); }
        });
    }

    static void parCode(Context c, String code, Retour r) {
        FIL.execute(() -> {
            try {
                File f = fichier(c);
                if (!f.exists()) { r.fin(new JSONObject().put("ok", false).put("absent", true).put("code", code).toString()); return; }
                String cle = code.replaceFirst("^0+", "") + "\t", cle0 = code + "\t";
                try (BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8), 1 << 16)) {
                    String l;
                    while ((l = br.readLine()) != null) {
                        if (l.startsWith(cle0) || l.startsWith(cle) || l.replaceFirst("^0+", "").startsWith(cle)) {
                            r.fin(new JSONObject().put("ok", true).put("produit", objet(l.split("\t", -1))).toString()); return;
                        }
                    }
                }
                r.fin(new JSONObject().put("ok", false).put("inconnu", true).put("code", code).toString());
            } catch (Exception e) { r.fin(erreur("" + e)); }
        });
    }
}
