package fr.mesapplis.activite;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 🗺️ Parcours du home-trainer (essai 42) : le dénivelé d'une vraie sortie (GPX ou FIT) rejoué en Mon VTT.
 * La page envoie le profil déjà lissé, un point tous les « pas » mètres :
 * « nom » / « pas en m » / « difficulté en % » / « alt0,alt1,alt2… » (mètres).
 * Le service avance la position avec la vitesse de Mon VTT (pignon × cadence) et envoie la pente de l'endroit comme côte de Mon VTT.
 * Java simple, testé hors du téléphone (android-activite/tests/EssaiParcoursHt.java).
 */
final class ParcoursHt {
    static final class Cote { double debut, fin, pente; boolean annoncee, sommet; }

    final String nom;
    final double pas, difficulte, total, dplusTotal;
    final double[] alt;
    final List<Cote> cotes = new ArrayList<>();
    private double pos = 0;
    private long dernierMs = -1;
    private int dernierKm = 0;
    boolean fini = false;
    private String aDire = null;

    private ParcoursHt(String nom, double pas, double difficulte, double[] alt) {
        this.nom = nom; this.pas = pas; this.difficulte = difficulte; this.alt = alt;
        this.total = pas * (alt.length - 1);
        double d = 0; for (int i = 1; i < alt.length; i++) d += Math.max(0, alt[i] - alt[i - 1]);
        this.dplusTotal = d;
        chercherCotes();
    }

    static ParcoursHt lire(String texte) {
        String[] l = (texte == null ? "" : texte).split("\n");
        String nom = l.length > 0 && !l[0].trim().isEmpty() ? l[0].trim() : "Parcours";
        double pas = 10, dif = 100;
        try { pas = Math.max(2, Math.min(100, Double.parseDouble(l[1].trim()))); } catch (Exception ignored) {}
        try { dif = Math.max(0, Math.min(150, Double.parseDouble(l[2].trim()))); } catch (Exception ignored) {}
        List<Double> a = new ArrayList<>();
        if (l.length > 3) for (String x : l[3].split(",")) { try { double v = Double.parseDouble(x.trim()); if (v > -500 && v < 9000) a.add(v); } catch (Exception ignored) {} }
        if (a.size() < 2) { a.clear(); a.add(0.0); a.add(0.0); }
        double[] alt = new double[a.size()];
        for (int i = 0; i < alt.length; i++) alt[i] = a.get(i);
        return new ParcoursHt(nom, pas, dif, alt);
    }

    /** Pente brute du fichier (en %) au point p (m), bornée de -15 à 20 %. */
    double penteFichier(double p) {
        int i = (int) Math.floor(Math.max(0, Math.min(total - 1e-6, p)) / pas);
        if (i >= alt.length - 1) i = alt.length - 2;
        return Math.max(-15, Math.min(20, (alt[i + 1] - alt[i]) / pas * 100));
    }

    /** Pente envoyée à Mon VTT : celle du fichier × difficulté ; 0 une fois arrivé. */
    double pente() { return fini ? 0 : penteFichier(pos) * difficulte / 100.0; }

    double altitude(double p) {
        double x = Math.max(0, Math.min(total, p)) / pas; int i = (int) Math.floor(x);
        if (i >= alt.length - 1) return alt[alt.length - 1];
        return alt[i] + (alt[i + 1] - alt[i]) * (x - i);
    }

    double dplusFait() { double d = 0; int n = (int) Math.floor(pos / pas); for (int i = 1; i <= Math.min(n, alt.length - 1); i++) d += Math.max(0, alt[i] - alt[i - 1]); return d; }

    /** Côtes : au moins 200 m à 3 % de moyenne (en sautant les replats de moins de 100 m). */
    private void chercherCotes() {
        int n = alt.length - 1, i = 0, replat = (int) Math.ceil(100 / pas);
        while (i < n) {
            if ((alt[i + 1] - alt[i]) / pas < 0.02) { i++; continue; }
            int j = i, dernierHaut = i; double haut = alt[i];
            while (j < n) {
                j++;
                if (alt[j] > haut) { haut = alt[j]; dernierHaut = j; }
                if (j - dernierHaut > replat) break;
            }
            double lon = (dernierHaut - i) * pas, moy = lon > 0 ? (alt[dernierHaut] - alt[i]) / lon * 100 : 0;
            if (lon >= 200 && moy >= 3) { Cote c = new Cote(); c.debut = i * pas; c.fin = dernierHaut * pas; c.pente = moy; cotes.add(c); i = Math.max(i + 1, dernierHaut); }
            else i++;
        }
    }

    private void dire(String s) { aDire = aDire == null ? s : aDire + " " + s; }
    String prendreADire() { String s = aDire; aDire = null; return s; }

    static String km(double m) { if (m < 1000) return Math.round(m / 10) * 10 + " mètres"; String k = String.format(Locale.FRANCE, "%.1f", m / 1000).replace(",0", ""); return k + (k.equals("1") ? " kilomètre" : " kilomètres"); }
    static String pct(double v) { return String.format(Locale.FRANCE, "%.0f", v); }

    /** Avance de la vitesse donnée (km/h) depuis l'appel précédent (ms = horloge). */
    void avancer(long ms, double vitesseKmh) {
        if (fini) return;
        if (dernierMs < 0) { dernierMs = ms; dire("Parcours " + nom + " : " + km(total) + ", " + Math.round(dplusTotal) + " mètres de dénivelé. Bonne route !"); return; }
        double dt = Math.max(0, Math.min(5, (ms - dernierMs) / 1000.0));
        dernierMs = ms;
        if (vitesseKmh > 0) pos += vitesseKmh / 3.6 * dt;
        if (pos >= total) { pos = total; fini = true; dire("Arrivée ! " + km(total) + " et " + Math.round(dplusTotal) + " mètres de dénivelé. Bravo !"); return; }
        for (Cote c : cotes) {
            if (!c.annoncee && pos >= c.debut - 200 && pos < c.fin) { c.annoncee = true;
                double dans = c.debut - pos;
                dire((dans > 30 ? "Dans " + km(dans) + ", côte" : "Côte") + " de " + km(c.fin - c.debut) + " à " + pct(c.pente) + " pour cent" + (difficulte != 100 ? ", difficulté " + Math.round(difficulte) + " pour cent." : ".")); }
            if (!c.sommet && pos >= c.fin) { c.sommet = true; if (c.annoncee) dire("Sommet !"); }
        }
        int k = (int) (pos / 1000);
        if (k > dernierKm) { dernierKm = k; dire("Kilomètre " + k + ". Reste " + km(total - pos) + " et " + Math.round(Math.max(0, dplusTotal - dplusFait())) + " mètres de dénivelé."); }
    }

    /** ⏹ arrêt du parcours. */
    void arreter() { if (!fini) { fini = true; dire("Parcours arrêté à " + km(pos) + "."); } }

    double position() { return pos; }

    String etatJson() {
        Cote pro = null;
        for (Cote c : cotes) if (c.fin > pos) { pro = c; break; }
        return String.format(Locale.ROOT,
                "{\"nom\":\"%s\",\"pos\":%.0f,\"total\":%.0f,\"pente\":%.1f,\"penteF\":%.1f,\"dif\":%.0f,\"alt\":%.0f,\"dplus\":%.0f,\"dplusT\":%.0f,\"fini\":%b,\"cote\":%s}",
                nom.replace("\\", "/").replace("\"", "'"), pos, total, pente(), fini ? 0 : penteFichier(pos), difficulte, altitude(pos), dplusFait(), dplusTotal, fini,
                pro == null ? "null" : String.format(Locale.ROOT, "{\"dans\":%.0f,\"lon\":%.0f,\"pente\":%.1f}", Math.max(0, pro.debut - pos), pro.fin - pro.debut, pro.pente));
    }
}
