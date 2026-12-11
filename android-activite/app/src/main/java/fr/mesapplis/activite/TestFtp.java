package fr.mesapplis.activite;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 📏 Tests FTP du home-trainer (essai 40). Java simple, testé hors du téléphone (android-activite/tests/EssaiTestFtp.java).
 * 5 programmes, tous réglables depuis la page :
 *  - « rampe »  : échauffement, puis paliers ERG (100 W, +20 W chaque minute, comme Zwift) jusqu'à ne plus suivre ; FTP = 75 % de la meilleure minute.
 *  - « douce »  : la même avec +10 W par minute (rampe allégée).
 *  - « 20 »     : échauffement, 20 min à fond en Mon VTT (côte réglable) ; FTP = 95 % de la moyenne.
 *  - « 2x8 »    : 2 × 8 min à fond, 10 min de récupération entre les deux ; FTP = 90 % de la moyenne des deux.
 *  - « 60 »     : 1 h à fond ; FTP = 100 % de la moyenne.
 * Réglages (texte venu de la page) : « type|échauffement s|échauffement W|départ W|palier W|palier s|effort s|récup s|pente %|pourcentage|poids kg ».
 * Le service appelle seconde() chaque seconde, puis lit mode/watts/pente (consigne du home-trainer) et aDire (phrase à dire, ou null).
 */
final class TestFtp {
    static final int ECHAUF = 0, PALIERS = 1, EFFORT = 2, RECUP = 3, CALME = 4;
    static final int MODE_ERG = 1, MODE_VTT = 4;
    static final int CALME_W = 60;

    final String type;
    final int echS, echW, depW, palW, palS, effS, recS, pct;
    final double pente, poids;
    private final List<int[]> phases = new ArrayList<>();   // {genre, durée s (-1 = jusqu'à la fin)}
    private int ph = 0, tPh = 0, dernierT = -1, num = 0;    // num : n° du palier ou de l'effort
    private int sousCad = 0;                                 // secondes de suite sous 50 tr/min (rampe)
    // mesures
    private final List<Integer> rampe = new ArrayList<>();   // watts de chaque seconde des paliers
    private long effSomme = 0; private int effN = 0;         // effort en cours
    private final List<Double> effMoy = new ArrayList<>();   // moyenne de chaque effort fini
    private double meilleureMinute = 0;
    // sorties
    int mode = MODE_ERG, watts = 0; String aDire = null;
    boolean fini = false, interrompu = false; int ftp = 0; double base = 0;

    static String defaut(String type) {
        switch (type) {
            case "douce": return "douce|300|80|80|10|60|0|0|0|75|62";
            case "20": return "20|600|90|0|0|0|1200|0|5|95|62";
            case "2x8": return "2x8|600|90|0|0|0|480|600|5|90|62";
            case "60": return "60|600|90|0|0|0|3600|0|5|100|62";
            case "vfc": return "vfc|600|90|100|20|180|0|0|0|75|62";
            default: return "rampe|300|80|100|20|60|0|0|0|75|62";
        }
    }

    private static double nb(String[] x, int k, double d, double min, double max) {
        try { double v = Double.parseDouble(x[k].trim().replace(',', '.')); return v >= min && v <= max ? v : d; } catch (Exception e) { return d; }
    }

    static TestFtp lire(String texte) {
        String[] x = (texte == null ? "" : texte).split("\\|", -1);
        String t = x.length > 0 ? x[0].trim() : "rampe";
        if (!t.equals("douce") && !t.equals("20") && !t.equals("2x8") && !t.equals("60") && !t.equals("vfc")) t = "rampe";
        String[] d = defaut(t).split("\\|", -1);
        double[] v = new double[11];
        double[][] lim = {{0, 0}, {0, 3600}, {20, 400}, {20, 600}, {5, 100}, {15, 600}, {60, 7200}, {0, 3600}, {-5, 20}, {50, 110}, {25, 200}};
        for (int k = 1; k < 11; k++) v[k] = nb(x, k, Double.parseDouble(d[k]), lim[k][0], lim[k][1]);
        return new TestFtp(t, (int) v[1], (int) v[2], (int) v[3], (int) v[4], (int) v[5], (int) v[6], (int) v[7], v[8], (int) v[9], v[10]);
    }

    private TestFtp(String type, int echS, int echW, int depW, int palW, int palS, int effS, int recS, double pente, int pct, double poids) {
        this.type = type; this.echS = echS; this.echW = echW; this.depW = depW; this.palW = palW; this.palS = palS;
        this.effS = effS; this.recS = recS; this.pente = pente; this.pct = pct; this.poids = poids;
        if (echS > 0) phases.add(new int[]{ECHAUF, echS});
        if (estRampe()) phases.add(new int[]{PALIERS, -1});
        else {
            phases.add(new int[]{EFFORT, effS});
            if (type.equals("2x8")) { if (recS > 0) phases.add(new int[]{RECUP, recS}); phases.add(new int[]{EFFORT, effS}); }
        }
        phases.add(new int[]{CALME, -1});
    }

    boolean estRampe() { return type.equals("rampe") || type.equals("douce") || estVfc(); }

    /** Paliers VFC (essai 71) : rampe lente pour trouver le seuil aérobie avec la ceinture, sans FTP et sans aller à fond. */
    boolean estVfc() { return type.equals("vfc"); }

    String nom() {
        switch (type) {
            case "douce": return "Rampe douce";
            case "20": return "Test de 20 minutes";
            case "2x8": return "Test 2 × 8 minutes";
            case "60": return "Test d'une heure";
            case "vfc": return "Paliers VFC";
            default: return "Rampe classique";
        }
    }

    private int genre() { return phases.get(ph)[0]; }
    private int duree() { return phases.get(ph)[1]; }
    private int palierCible() { return depW + palW * Math.max(0, num - 1); }

    private static String min(int s) {
        int m = Math.round(s / 60f);
        return s < 60 ? s + " secondes" : m + (m > 1 ? " minutes" : " minute");
    }

    private void dire(String p) { aDire = aDire == null ? p : aDire + " " + p; }

    /** Entre dans la phase ph : consigne et annonce. */
    private void entrer() {
        tPh = 0;
        switch (genre()) {
            case ECHAUF: mode = MODE_ERG; watts = echW;
                dire(nom() + ". Échauffement, " + min(duree()) + " à " + echW + " watts. Pédale tranquille."); break;
            case PALIERS: num = 1; mode = MODE_ERG; watts = palierCible();
                dire("C'est parti ! Premier palier, " + watts + " watts. Ensuite plus " + palW + " watts " + (palS == 60 ? "chaque minute" : "toutes les " + min(palS)) + ". Reste assis, cadence régulière, "
                        + (estVfc() ? "et touche stop quand tu ne peux plus dire une phrase entière. Pas besoin d'aller à fond." : "et va jusqu'au bout.")); break;
            case EFFORT: num++; mode = MODE_VTT; effSomme = 0; effN = 0;
                dire((type.equals("2x8") ? (num == 1 ? "Premier effort" : "Deuxième effort") : "Effort") + " de " + min(duree()) + " à fond. Côte à " + penteTxt() + " pour cent. Choisis ton pignon pour tenir 80 à 90 tours, et pars régulier, pas trop vite."); break;
            case RECUP: mode = MODE_ERG; watts = echW;
                dire("Récupération, " + min(duree()) + ", tout doux."); break;
            default: mode = MODE_ERG; watts = CALME_W; finir();
        }
    }

    private String penteTxt() { return String.format(Locale.FRANCE, "%.1f", pente).replace(",0", ""); }

    private void finir() {
        fini = true;
        if (estVfc()) {
            dire("Test terminé. Retour au calme, 5 à 10 minutes tout doux. Ton seuil sera dans le détail de la séance, partie VFC.");
            return;
        }
        if (estRampe()) {
            base = meilleureMinute > 0 ? meilleureMinute : moyenne(rampe, 0, rampe.size());
        } else {
            int attendus = type.equals("2x8") ? 2 : 1;
            if (effMoy.size() < attendus) interrompu = true;
            double s = 0; for (double m : effMoy) s += m;
            base = effMoy.isEmpty() ? 0 : s / effMoy.size();
        }
        ftp = interrompu || base <= 0 ? 0 : (int) Math.round(base * pct / 100.0);
        if (ftp > 0) dire("Test terminé ! Ta FTP : " + ftp + " watts, soit " + wkgTxt() + " watts par kilo. Retour au calme, tu peux arrêter la séance quand tu veux.");
        else dire("Test arrêté avant la fin : pas de FTP calculée cette fois. Retour au calme.");
    }

    String wkgTxt() { return String.format(Locale.FRANCE, "%.1f", ftp / poids); }

    private static double moyenne(List<Integer> l, int a, int b) {
        if (b <= a) return 0; long s = 0; for (int k = a; k < b; k++) s += l.get(k); return (double) s / (b - a);
    }

    /** Arrêt demandé (bouton) : la rampe se termine normalement, un effort en cours est compté comme interrompu. */
    void arreter() {
        if (fini) return;
        if (genre() == EFFORT && effN > 0) interrompu = true;
        while (genre() != CALME) ph++;
        entrer();
    }

    /**
     * Une seconde de test. t = secondes depuis le début du test ; w et cad = mesures du home-trainer (-1 si aucune).
     * Les secondes déjà traitées sont ignorées ; une seconde sautée compte comme sans mesure.
     */
    void seconde(int t, int w, int cad) {
        if (t <= dernierT) return;
        if (dernierT < 0) { dernierT = t - 1; entrer(); }
        while (dernierT < t) {
            dernierT++;
            boolean derniere = dernierT == t;
            une(derniere ? w : -1, derniere ? cad : -1);
        }
    }

    private void une(int w, int cad) {
        if (fini) return;
        tPh++;
        int g = genre(), d = duree();
        if (g == PALIERS) {
            rampe.add(Math.max(0, w));
            int n = rampe.size();
            if (n >= 60) meilleureMinute = Math.max(meilleureMinute, moyenne(rampe, n - 60, n));
            sousCad = cad >= 0 && cad < 50 ? sousCad + 1 : (cad >= 50 ? 0 : sousCad);
            if (sousCad >= 10) { dire("Cadence tombée."); ph++; entrer(); return; }
            int nouveau = 1 + tPh / palS;
            if (nouveau != num) { num = nouveau; watts = palierCible(); dire("Palier " + num + ", " + watts + " watts."); }
            return;
        }
        if (g == EFFORT) {
            if (w >= 0) { effSomme += w; effN++; }
            int reste = d - tPh;
            if (reste == d / 2 && d >= 240) dire("Mi-parcours. Moyenne " + Math.round(moyEffort()) + " watts.");
            else if (reste > 60 && reste % 300 == 0) dire("Encore " + min(reste) + ". Moyenne " + Math.round(moyEffort()) + " watts.");
            else if (reste == 60) dire("Dernière minute, donne tout !");
            else if (reste == 10) dire("10 secondes.");
            if (reste <= 0) { effMoy.add(moyEffort()); ph++; entrer(); }
            return;
        }
        if (g == ECHAUF || g == RECUP) {
            int reste = d - tPh;
            if (reste == 60 && d > 90) dire("Plus qu'une minute" + (g == ECHAUF ? " d'échauffement." : " de récupération."));
            else if (reste == 10) dire("10 secondes, prépare-toi.");
            if (reste <= 0) { ph++; entrer(); }
        }
    }

    private double moyEffort() { return effN == 0 ? 0 : (double) effSomme / effN; }

    /** Phrase à dire depuis la dernière lecture (puis vidée). */
    String prendreADire() { String p = aDire; aDire = null; return p; }

    String phaseTxt() {
        switch (genre()) {
            case ECHAUF: return "Échauffement";
            case PALIERS: return "Palier " + num;
            case EFFORT: return type.equals("2x8") ? "Effort " + num + " sur 2" : "Effort";
            case RECUP: return "Récupération";
            default: return "Retour au calme";
        }
    }

    String etatJson() {
        int d = fini ? -1 : duree();
        return String.format(Locale.ROOT,
                "{\"type\":\"%s\",\"nom\":\"%s\",\"phase\":\"%s\",\"mode\":%d,\"cible\":%d,\"pente\":%.1f,\"reste\":%d,\"moy\":%d,\"best\":%d,\"fini\":%b,\"interrompu\":%b,\"ftp\":%d,\"base\":%d,\"pct\":%d,\"poids\":%.1f}",
                type, nom(), phaseTxt(), mode, mode == MODE_ERG ? watts : 0, pente, d < 0 ? -1 : Math.max(0, d - tPh),
                Math.round(genre() == EFFORT ? moyEffort() : 0), Math.round(meilleureMinute), fini, interrompu, ftp, Math.round(base), pct, poids);
    }
}
