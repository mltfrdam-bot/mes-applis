package fr.mesapplis.activite;

/** Entrée : durée, puis « C s » (paquet de coups), « E s » (simple contact), « M s » (mini-appli Journal : délai court), « F s » (partie finie sur la montre) ou « E debut-fin/pas » ; sortie : annonces « seconde:code », puis le bilan. */
public class EssaiSuiviMontre {
    public static void main(String[] a) {
        SuiviMontre m = new SuiviMontre(); int duree = Integer.parseInt(a[0]); long d = 1000000000L; StringBuilder s = new StringBuilder();
        for (int t = 0; t <= duree; t++) {
            for (int i = 1; i < a.length; i++) { String x = a[i].substring(1); boolean oui;
                if (x.contains("/")) { String[] p = x.split("[-/]"); int u = Integer.parseInt(p[0]), v = Integer.parseInt(p[1]), w = Integer.parseInt(p[2]); oui = t >= u && t <= v && (t - u) % w == 0; } else oui = Integer.parseInt(x) == t;
                if (oui && a[i].charAt(0) == 'M') m.court(true); else if (oui && a[i].charAt(0) == 'F') m.finie(d); else if (oui) m.contact(d, d + t * 1000L, a[i].charAt(0) == 'C'); }
            int r = m.seconde(d, d + t * 1000L); if (r != 0) s.append(s.length() > 0 ? " " : "").append(t).append(':').append(r);
        }
        System.out.println(s + "|" + m.bilan(d, d + duree * 1000L) + "|" + m.seconde(d + 5000000, d + 5000000 + 90000));
    }
}
