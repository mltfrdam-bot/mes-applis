package fr.mesapplis.activite;

/** Joue une séance : a[0] = plan (« / » = ligne), puis des morceaux « secondes,vitesse m/s,FC[,gps 0/1] » ou des commandes « suivant », « arreter », « coupe » (sauver puis relire), « clore », « al:… ». */
public class EssaiFrac {
    public static void main(String[] a) {
        GuideFrac g = GuideFrac.lire(a[0].replace('/', '\n')); if (g == null) { System.out.println("null"); return; } g.debut(1000);
        double t = 0, d = 0; g.seconde(0, 0, false, false, 0, -1);
        for (int i = 1; i < a.length; i++) {
            if (a[i].equals("suivant")) g.suivant(); else if (a[i].equals("arreter")) g.arreter(); else if (a[i].equals("clore")) g.clore(); else if (a[i].startsWith("al:")) g.alertes(a[i].substring(3));
            else if (a[i].equals("coupe")) { g = GuideFrac.lire(g.sauver()); }
            else { String[] p = a[i].split(","); int n = Integer.parseInt(p[0]); double v = Double.parseDouble(p[1]); int fc = Integer.parseInt(p[2]); boolean gps = p.length < 4 || p[3].equals("1");
                for (int k = 0; k < n; k++) { t++; if (gps) d += v; g.seconde(t, d, true, gps, fc, v); sortir(g, t); } continue; }
            sortir(g, t);
        }
        System.out.println("ETAT\t" + g.etatJson());
    }
    static void sortir(GuideFrac g, double t) {
        for (GuideFrac.Fait f : g.prendreFaits()) System.out.println(String.format(java.util.Locale.ROOT, "FAIT\t%s\t%d\t%.1f\t%.1f\t%.0f\t%d\t%d\t%d\t%b", f.type, f.no, f.t0, f.t, f.d, f.fcMoy, f.fcMax, f.sur, f.partiel));
        String s = g.prendreADire(); if (s != null) System.out.println("DIT\t" + (int) t + "\t" + s);
        int b = g.prendreBip(); if (b > 0) System.out.println("BIP\t" + (int) t + "\t" + b); g.prendreVibre();
    }
}
