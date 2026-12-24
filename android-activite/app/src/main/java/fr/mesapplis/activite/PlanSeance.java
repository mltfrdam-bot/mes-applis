package fr.mesapplis.activite;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 🧩 Séance préparée du home-trainer (essai 41). Java simple, testé hors du téléphone (android-activite/tests/EssaiPlanSeance.java).
 * La page envoie la séance déjà dépliée (répétitions et % de FTP déjà calculés), une ligne par bloc :
 * « nom de la séance » puis « durée s|mode|valeur|annonce » (mode : 0 libre, 1 ERG W, 2 pente %, 3 résistance %, 4 Mon VTT côte %).
 * Le service appelle seconde() chaque seconde, puis lit mode/valeur (consigne) et prendreADire().
 */
final class PlanSeance {
    static final class Bloc { int duree, mode; double valeur; String annonce, panneau = ""; }

    final String nom;
    final List<Bloc> blocs = new ArrayList<>();
    private int b = -1, tB = 0, dernierT = -1, total = 0, ecoule = 0;
    private long somme = 0; private int n = 0;               // watts du bloc en cours
    private final List<Integer> moyennes = new ArrayList<>(); // moyenne de chaque bloc fini
    int mode = 0; double valeur = 0; boolean fini = false, arrete = false;
    private String aDire = null, panneauAtteint = null;
    /** essai 75 : le panneau du bloc où l'on vient d'entrer (une seule fois), ou null. */
    String prendrePanneau() { String s = panneauAtteint; panneauAtteint = null; return s; }

    private PlanSeance(String nom) { this.nom = nom; }

    static PlanSeance lire(String texte) {
        String[] l = (texte == null ? "" : texte).split("\n");
        PlanSeance p = new PlanSeance(l.length > 0 && !l[0].trim().isEmpty() ? l[0].trim() : "Séance");
        for (int i = 1; i < l.length; i++) {
            String[] x = l[i].split("\\|", -1);
            if (x.length < 3) continue;
            try {
                Bloc k = new Bloc();
                k.duree = Math.max(5, Math.min(4 * 3600, Integer.parseInt(x[0].trim())));
                k.mode = Integer.parseInt(x[1].trim());
                if (k.mode < 0 || k.mode > 4) continue;
                k.valeur = Double.parseDouble(x[2].trim().replace(',', '.'));
                if (k.mode == 1) k.valeur = Math.max(0, Math.min(1500, Math.round(k.valeur)));
                else if (k.mode == 2 || k.mode == 4) k.valeur = Math.max(-10, Math.min(20, k.valeur));
                else if (k.mode == 3) k.valeur = Math.max(0, Math.min(100, Math.round(k.valeur)));
                k.annonce = x.length > 3 ? x[3].trim() : "";
                k.panneau = x.length > 4 ? x[4].trim() : "";   // essai 75 : « V8 », « Récup V4 »… comme un panneau de parcours (vitesse VTT, mesure de récup)
                p.blocs.add(k); p.total += k.duree;
            } catch (Exception ignored) {}
        }
        return p;
    }

    private void dire(String s) { if (s == null || s.isEmpty()) return; aDire = aDire == null ? s : aDire + " " + s; }
    String prendreADire() { String s = aDire; aDire = null; return s; }

    private void entrer(int i) {
        if (b >= 0 && b < blocs.size() && tB > 0) moyennes.add(n == 0 ? 0 : (int) Math.round((double) somme / n));
        b = i; tB = 0; somme = 0; n = 0;
        if (b >= blocs.size()) { fini = true; mode = 0; valeur = 0; dire(arrete ? "Séance préparée arrêtée. Le home-trainer repasse en libre." : "Séance terminée, bravo ! Le home-trainer repasse en libre."); return; }
        Bloc k = blocs.get(b); mode = k.mode; valeur = k.valeur; panneauAtteint = k.panneau.isEmpty() ? null : k.panneau;
        String a = k.annonce.isEmpty() ? defaut(k) : k.annonce;
        dire((b == blocs.size() - 1 && blocs.size() > 1 ? "Dernier bloc. " : "") + a);
    }

    static String duree(int s) {
        int m = s / 60, r = s % 60;
        if (m == 0) return r + " secondes";
        return m + (m > 1 ? " minutes" : " minute") + (r > 0 ? " " + r : "");
    }

    static String defaut(Bloc k) {
        String d = duree(k.duree);
        switch (k.mode) {
            case 1: return d + " à " + (int) k.valeur + " watts.";
            case 2: return d + ", pente " + pct(k.valeur) + " pour cent.";
            case 3: return d + ", résistance " + (int) k.valeur + " pour cent.";
            case 4: return d + " en Mon VTT, côte " + pct(k.valeur) + " pour cent.";
            default: return d + " libre.";
        }
    }

    static String pct(double v) { return String.format(Locale.FRANCE, "%.1f", v).replace(",0", ""); }

    /** Une seconde de séance (t = secondes depuis le lancement ; w = watts mesurés ou -1). */
    void seconde(int t, int w) {
        if (fini || t <= dernierT) return;
        if (dernierT < 0) { dernierT = t - 1; entrer(0); if (fini) return; }
        while (dernierT < t && !fini) {
            dernierT++; tB++; ecoule++;
            if (dernierT == t && w >= 0) { somme += w; n++; }
            Bloc k = blocs.get(b);
            int reste = k.duree - tB;
            if (reste == 10 && k.duree >= 30) dire("10 secondes.");
            else if (k.duree >= 360 && tB == k.duree / 2) dire("Mi-bloc.");
            if (reste <= 0) entrer(b + 1);
        }
    }

    /** ⏭ passe au bloc suivant. */
    void suivant() { if (!fini) { ecoule += Math.max(0, blocs.get(b).duree - tB); entrer(b + 1); } }

    /** essai 131 : n° du prochain bloc « Récup » après le bloc en cours, -1 s'il n'y en a pas. */
    private int recupSuivante() {
        for (int i = Math.max(0, b + 1); i < blocs.size(); i++) if (blocs.get(i).panneau.toLowerCase(Locale.ROOT).startsWith("récup")) return i;
        return -1;
    }

    /** ⏹ essai 131 : fin de la rampe — saute les paliers restants et entre dans la récup (mesure du cœur), puis la suite. */
    boolean stopRampe() {
        int r = fini || b < 0 ? -1 : recupSuivante();
        if (r < 0) return false;
        ecoule += Math.max(0, blocs.get(b).duree - tB);
        for (int i = b + 1; i < r; i++) ecoule += blocs.get(i).duree;
        dire("Rampe arrêtée."); entrer(r); return true;
    }

    /** ⏹ arrête la séance préparée (l'enregistrement de la séance continue). */
    void arreter() { if (!fini) { arrete = true; entrer(blocs.size()); } }

    /** N° du bloc en cours (1…), nb + 1 une fois fini. */
    int blocNo() { return fini ? blocs.size() + 1 : b + 1; }

    String etatJson() {
        Bloc k = !fini && b >= 0 && b < blocs.size() ? blocs.get(b) : null;
        Bloc s = !fini && b + 1 < blocs.size() ? blocs.get(b + 1) : null;
        StringBuilder m = new StringBuilder("[");
        for (int i = 0; i < moyennes.size(); i++) m.append(i == 0 ? "" : ",").append(moyennes.get(i));
        return String.format(Locale.ROOT,
                "{\"nom\":\"%s\",\"bloc\":%d,\"nb\":%d,\"mode\":%d,\"val\":%.1f,\"reste\":%d,\"restTotal\":%d,\"dit\":\"%s\",\"recup\":%b,\"suiv\":\"%s\",\"moy\":%d,\"fini\":%b,\"arrete\":%b,\"moys\":%s}",
                esc(nom), b + 1, blocs.size(), mode, valeur, k == null ? 0 : k.duree - tB, Math.max(0, total - ecoule),
                k == null ? "" : esc(k.annonce.isEmpty() ? defaut(k) : k.annonce),   // essai 130 : consigne du bloc, écrite en continu sur la route 3D
                !fini && recupSuivante() >= 0,
                s == null ? "" : esc(s.annonce.isEmpty() ? defaut(s) : s.annonce), n == 0 ? 0 : Math.round((double) somme / n), fini, arrete, m.append(']'));
    }

    private static String esc(String s) { return s.replace("\\", "\\\\").replace("\"", "\\\""); }
}
