package fr.mesapplis.pod2;

import java.util.*;

/** 🏋️ Essai n° 3 : le Pod voit-il des répétitions ? Étapes guidées, messages gardés par étape, recherche d'une vague au rythme des bips. Sans Android. */
final class Reps {
    static final int CALME = 0, PREP = 1, BIP = 2, LIBRE = 3, ATTENTE = 4;
    static final int RYTHME = 4000, FOIS = 10;   // 1 répétition = 4 s (2 s dans chaque sens)

    static final class Etape {
        final String nom, dire; final int duree, genre;
        Etape(String nom, int genre, int duree, String dire) { this.nom = nom; this.genre = genre; this.duree = duree; this.dire = dire; }
        boolean exercice() { return genre == BIP || genre == LIBRE; }
    }
    private static final int D = RYTHME / 1000 * FOIS + 1;
    static final Etape[] ETAPES = {
        new Etape("hors test", CALME, 0, ""),
        new Etape("immobile", CALME, 25, "Pod serré sur le tee-shirt, au milieu de la poitrine. Reste debout sans bouger."),
        new Etape("repos", PREP, 20, "Prépare-toi pour 10 pompes lentes. Bip grave, tu descends. Bip aigu, tu montes."),
        new Etape("pompes lentes", BIP, D, "Descends"),
        new Etape("repos", PREP, 30, "Repos. Ensuite, 10 pompes à ton rythme."),
        new Etape("pompes à ton rythme", LIBRE, 30, "Vas-y, 10 pompes, puis ne bouge plus."),
        new Etape("repos", PREP, 30, "Repos, debout. Ensuite, 10 squats lents. Bip grave, tu descends. Bip aigu, tu montes."),
        new Etape("squats lents", BIP, D, "Descends"),
        new Etape("repos", PREP, 25, "Repos. Ensuite, 10 squats à ton rythme."),
        new Etape("squats à ton rythme", LIBRE, 30, "Vas-y, 10 squats, puis ne bouge plus."),
        new Etape("Pod au poignet", ATTENTE, 0, "Mets le Pod à ton poignet, bien serré. Puis appuie sur Continuer."),
        new Etape("repos", PREP, 20, "Prépare 10 tirages verticaux, avec une charge légère. Bip grave, tu tires. Bip aigu, tu relâches."),
        new Etape("tirages verticaux", BIP, D, "Tire"),
        new Etape("repos", PREP, 35, "Repos. Ensuite, 10 tirages horizontaux, avec une charge légère. Bip grave, tu tires. Bip aigu, tu relâches."),
        new Etape("tirages horizontaux", BIP, D, "Tire"),
    };

    static final class Msg { final int t; final byte[] b; Msg(int t, byte[] b) { this.t = t; this.b = b; } }
    final List<List<Msg>> recus = new ArrayList<>();
    final int[] faites = new int[ETAPES.length], ms = new int[ETAPES.length];   // répétitions vraiment faites, durée réelle de l'étape
    Reps() { for (int i = 0; i < ETAPES.length; i++) recus.add(new ArrayList<>()); }

    void ajouter(int etape, int t, byte[] b) {
        if (etape < 1 || b == null || b.length < 3 || Mesures.u8(b, 0) == 0xB2 || Mesures.u8(b, 0) == 0xB3) return;
        recus.get(etape).add(new Msg(t, b.clone()));
    }

    /** Une courbe : temps en s, valeur. */
    static final class Courbe { double[] t, y; int n; Courbe(int n) { this.n = n; t = new double[n]; y = new double[n]; } }
    interface Lire { double lire(byte[] b); }
    Courbe courbe(int e, int type, int long_, Lire f) {
        List<Msg> l = new ArrayList<>();
        for (Msg m : recus.get(e)) if (Mesures.u8(m.b, 0) == type && m.b.length >= long_) l.add(m);
        Courbe c = new Courbe(l.size());
        for (int i = 0; i < c.n; i++) { c.t[i] = l.get(i).t / 1000.0; c.y[i] = f.lire(l.get(i).b); }
        return c;
    }
    /** Hauteur en cm d'après la pression (D8, octets 17-19, 1/64 Pa) : 1 Pa ~ 8,6 cm. Le sens de ces octets est supposé. */
    Courbe hauteur(int e) { return courbe(e, 0xD8, 20, b -> -(Mesures.u16(b, 17) | Mesures.u8(b, 19) << 16) / 64.0 * 8.6); }
    Courbe cadence(int e) { return courbe(e, 0xDA, 9, b -> Mesures.u8(b, 7) >> 4 | Mesures.u8(b, 8) << 4); }
    static double distance(byte[] b) { return Mesures.u16(b, 2) + 65536.0 * Mesures.u16(b, 4); }

    /** Moindres carrés sur les colonnes données : renvoie les restes. */
    private static double[] restes(double[] y, double[][] x) {
        int n = y.length; double[] r = y.clone(); List<double[]> base = new ArrayList<>();
        for (double[] c : x) {   // Gram-Schmidt
            double[] v = c.clone(); double avant = 0, s = 0;
            for (double a : v) avant += a * a;
            for (int k = 0; k < 2; k++) for (double[] q : base) { double p = 0; for (int i = 0; i < n; i++) p += v[i] * q[i]; for (int i = 0; i < n; i++) v[i] -= p * q[i]; }
            for (double a : v) s += a * a;
            if (s <= avant * 1e-9) continue;
            s = Math.sqrt(s); for (int i = 0; i < n; i++) v[i] /= s;
            base.add(v);
        }
        for (double[] q : base) { double p = 0; for (int i = 0; i < n; i++) p += r[i] * q[i]; for (int i = 0; i < n; i++) r[i] -= p * q[i]; }
        return r;
    }
    private static double carre(double[] a) { double s = 0; for (double x : a) s += x * x; return s; }
    private static double[][] pente(Courbe c) {
        double[][] x = new double[3][c.n]; double z = c.n == 0 || c.t[c.n - 1] <= 0 ? 1 : c.t[c.n - 1];
        for (int i = 0; i < c.n; i++) { double u = c.t[i] / z; x[0][i] = 1; x[1][i] = u; x[2][i] = u * u; }
        return x;
    }
    /** {part de la courbe expliquée par une vague de période p (0 à 1), hauteur de la vague creux-crête}, null si trop peu de mesures. */
    static double[] vague(Courbe c, double p) {
        if (c.n < 12) return null;
        double[][] x = pente(c);
        double[] r0 = restes(c.y, x); double v0 = carre(r0);
        if (v0 / c.n < 1e-6) return new double[]{0, 0};
        double[] co = new double[c.n], si = new double[c.n];
        for (int i = 0; i < c.n; i++) { double a = 2 * Math.PI * c.t[i] / p; co[i] = Math.cos(a); si[i] = Math.sin(a); }
        double v1 = carre(restes(c.y, new double[][]{x[0], x[1], x[2], co, si}));
        return new double[]{1 - v1 / v0, 2 * Math.sqrt(2 * (v0 - v1) / c.n)};
    }
    /** Meilleure période entre 1,6 et 6 s : {période, part, hauteur}. En dessous de 1,6 s, le Pod n'envoie pas assez de mesures. */
    static double[] cherche(Courbe c) {
        double[] m = null;
        for (double f = 1 / 6.0; f <= 1 / 1.6; f += 0.004) { double[] v = vague(c, 1 / f); if (v != null && (m == null || v[0] > m[1])) m = new double[]{1 / f, v[0], v[1]}; }
        return m;
    }
    /** Compte les vagues : un creux puis une bosse, avec un seuil pour ignorer les tremblements. */
    static int compter(Courbe c, double mini) {
        if (c.n < 5) return 0;
        double[] r = restes(c.y, pente(c));
        double seuil = Math.max(mini, 0.6 * Math.sqrt(carre(r) / c.n)); int n = 0, sens = 0;
        for (double v : r) { if (v < -seuil) { if (sens != -1) n++; sens = -1; } else if (v > seuil) sens = 1; }
        return n;
    }

    /** Tous les octets de tous les messages : lesquels suivent le rythme des bips ? */
    String octetsAuRythme(int e, int combien) {
        Map<Integer, Integer> types = new TreeMap<>();
        for (Msg m : recus.get(e)) types.merge(Mesures.u8(m.b, 0), 1, Integer::sum);
        List<Object[]> l = new ArrayList<>();
        for (Map.Entry<Integer, Integer> x : types.entrySet()) {
            if (x.getValue() < 12) continue;
            for (int i = 2; i < 20; i++) for (int k = 1; k <= 2; k++) {
                final int o = i, w = k; if (i + k > 20) continue;
                double[] v = vague(courbe(e, x.getKey(), i + k, b -> w == 1 ? Mesures.u8(b, o) : Mesures.u16(b, o)), RYTHME / 1000.0);
                if (v != null && v[0] > 0) l.add(new Object[]{v[0], String.format(Locale.ROOT, "%02X", x.getKey()) + " octet " + (w == 1 ? o : o + "-" + (o + 1))});
            }
        }
        l.sort((a, b) -> Double.compare((double) b[0], (double) a[0]));
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < Math.min(combien, l.size()); i++) s.append(i == 0 ? "" : " · ").append(l.get(i)[1]).append(" ").append(pc((double) l.get(i)[0]));
        return s.length() == 0 ? "rien" : s.toString();
    }
    private static String pc(double x) { return Math.round(100 * x) + " %"; }
    private static String nb(String f, Object... a) { return String.format(Locale.FRANCE, f, a); }

    String rapport() {
        StringBuilder s = new StringBuilder("RÉPÉTITIONS (vague = part du signal expliquée par un mouvement régulier ; « immobile » sert de référence, c'est le hasard)\n"
                + "Exercice | faites | messages | vagues comptées dans la hauteur | hauteur au rythme des bips | meilleure vague | cadence du Pod moy / maxi | pas du Pod | distance du Pod\n");
        for (int e = 1; e < ETAPES.length; e++) {
            Etape E = ETAPES[e]; if (!E.exercice() && E.genre != CALME) continue;
            if (recus.get(e).isEmpty()) { s.append(E.nom).append(" | ").append(ms[e] == 0 ? "pas fait" : faites[e] + " | 0 message").append('\n'); continue; }
            Courbe h = hauteur(e), c = cadence(e), d = courbe(e, 0xDA, 6, Reps::distance);
            double[] v = vague(h, RYTHME / 1000.0), m = cherche(h);
            double som = 0, max = 0, pas = 0;
            for (int i = 0; i < c.n; i++) { som += c.y[i]; max = Math.max(max, c.y[i]); if (i > 0) pas += c.y[i] * Math.min(5, c.t[i] - c.t[i - 1]) / 60; }
            s.append(E.nom).append(" | ").append(E.exercice() ? "" + faites[e] : "-").append(" | ").append(recus.get(e).size()).append(" | ").append(compter(h, 8))
             .append(" | ").append(E.genre == LIBRE ? "-" : v == null ? "trop peu" : pc(v[0]) + nb(", %.0f cm", v[1]))
             .append(" | ").append(m == null ? "trop peu" : nb("toutes les %.1f s, ", m[0]) + pc(m[1]) + nb(", %.0f cm", m[2]))
             .append(" | ").append(c.n == 0 ? "-" : Math.round(som / c.n) + " / " + Math.round(max)).append(" | ").append(Math.round(pas))
             .append(" | ").append(d.n < 2 ? "-" : nb("%.1f m", (d.y[d.n - 1] - d.y[0]) / 100)).append('\n');
        }
        s.append("\nOCTETS QUI SUIVENT LES BIPS (toutes les 4 s)\n");
        for (int e = 1; e < ETAPES.length; e++) if ((ETAPES[e].genre == BIP || ETAPES[e].genre == CALME) && !recus.get(e).isEmpty())
            s.append(ETAPES[e].nom).append(" : ").append(octetsAuRythme(e, 6)).append('\n');
        s.append("\nMESSAGES BRUTS (dixièmes de seconde depuis le début de l'exercice, puis le message)\n");
        for (int e = 1; e < ETAPES.length; e++) {
            if (!ETAPES[e].exercice() && ETAPES[e].genre != CALME || recus.get(e).isEmpty()) continue;
            s.append("# ").append(ETAPES[e].nom).append(nb(" (%.0f s)\n", ms[e] / 1000.0));
            for (Msg m : recus.get(e)) s.append(m.t / 100).append(' ').append(Mesures.hex(m.b)).append('\n');
        }
        return s.toString();
    }
}
