package fr.mesapplis.pod2;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/** Range les messages du Pod par canal, longueur et étape du test, et traduit les canaux Bluetooth standard. Sans Android. */
final class Mesures {
    static final String[] ETAPES = {"hors test", "immobile", "marche", "footing"};
    private static final int ECHANTILLONS = 6, OCTETS_MAX = 64;

    private static final class Groupe {
        int n; long debut, fin, prochain;
        int[] min, max; long[] somme;
        final List<String> ex = new ArrayList<>();
        // standard « course » (2A53)
        int rn; double vit, cad, foulee; int fn; double dist0 = -1, dist1 = -1;
    }

    private final Map<String, Groupe> groupes = new TreeMap<>();
    int total;

    /** Numéro court d'un canal standard (« 2a53 »), sinon l'identifiant entier. */
    static String court(String uuid) {
        String u = uuid.toLowerCase(Locale.ROOT);
        return u.startsWith("0000") && u.endsWith("-0000-1000-8000-00805f9b34fb") ? u.substring(4, 8) : u;
    }

    static String nom(String uuid) {
        switch (court(uuid)) {
            case "1800": return "accès général";
            case "1801": return "attributs";
            case "180a": return "infos appareil";
            case "180f": return "batterie";
            case "180d": return "cardio";
            case "1814": return "COURSE À PIED STANDARD";
            case "1816": return "vélo vitesse/cadence";
            case "1818": return "puissance";
            case "181a": return "environnement";
            case "fe59": return "mise à jour (Nordic)";
            case "2a00": return "nom";
            case "2a19": return "batterie %";
            case "2a24": return "modèle";
            case "2a26": return "version du micrologiciel";
            case "2a27": return "version du matériel";
            case "2a28": return "version du logiciel";
            case "2a29": return "fabricant";
            case "2a37": return "cardio mesuré";
            case "2a53": return "allure et cadence de course";
            case "2a54": return "options de course";
            case "2a63": return "puissance mesurée";
            case "2a6e": return "température";
            case "6e400001-b5a3-f393-e0a9-e50e24dcca9e": return "liaison série Nordic";
            default: return "";
        }
    }

    static int u8(byte[] b, int i) { return b[i] & 255; }
    static int u16(byte[] b, int i) { return u8(b, i) | u8(b, i + 1) << 8; }

    static String hex(byte[] b) {
        if (b == null || b.length == 0) return "(vide)";
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format(Locale.ROOT, "%02X", x & 255));
        return s.toString();
    }

    /** {vitesse m/s, cadence, foulée m ou -1, distance m ou -1}, null si message trop court. */
    static double[] course(byte[] b) {
        if (b == null || b.length < 4) return null;
        int f = u8(b, 0), i = 4;
        double foulee = -1, dist = -1;
        if ((f & 1) != 0) { if (b.length < i + 2) return null; foulee = u16(b, i) / 100.0; i += 2; }
        if ((f & 2) != 0) { if (b.length < i + 4) return null; dist = (u16(b, i) + 65536.0 * u16(b, i + 2)) / 10.0; }
        return new double[]{u16(b, 1) / 256.0, u8(b, 3), foulee, dist};
    }

    static String allure(double ms) {
        if (ms < 0.3) return "arrêt";
        int s = (int) Math.round(1000 / ms);
        return String.format(Locale.FRANCE, "%d:%02d /km", s / 60, s % 60);
    }

    /** Traduction lisible d'un message standard, "" si inconnu. */
    static String traduire(String uuid, byte[] b) {
        if (b == null || b.length == 0) return "";
        switch (court(uuid)) {
            case "2a53": {
                double[] c = course(b);
                if (c == null) return "";
                return allure(c[0]) + " · cadence " + (int) c[1]
                        + (c[2] >= 0 ? String.format(Locale.FRANCE, " · foulée %.2f m", c[2]) : "")
                        + (c[3] >= 0 ? String.format(Locale.FRANCE, " · distance %.1f m", c[3]) : "");
            }
            case "2a19": return u8(b, 0) + " %";
            case "2a37": return b.length < 2 ? "" : ((u8(b, 0) & 1) == 0 ? u8(b, 1) : b.length < 3 ? 0 : u16(b, 1)) + " bpm";
            case "2a63": return b.length < 4 ? "" : (short) u16(b, 2) + " W";
            case "2a6e": return b.length < 2 ? "" : String.format(Locale.FRANCE, "%.1f °C", (short) u16(b, 0) / 100.0);
            case "2a00": case "2a24": case "2a26": case "2a27": case "2a28": case "2a29":
                return new String(b, java.nio.charset.StandardCharsets.UTF_8).replaceAll("\\p{Cntrl}", "").trim();
            default: return "";
        }
    }

    void ajouter(String uuid, byte[] b, int etape, long t) {
        if (b == null) b = new byte[0];
        total++;
        String cle = court(uuid) + "|" + String.format(Locale.ROOT, "%03d", b.length) + "|" + etape;
        Groupe g = groupes.get(cle);
        int k = Math.min(b.length, OCTETS_MAX);
        if (g == null) {
            g = new Groupe(); g.debut = t; g.min = new int[k]; g.max = new int[k]; g.somme = new long[k];
            java.util.Arrays.fill(g.min, 255);
            groupes.put(cle, g);
        }
        g.n++; g.fin = t;
        for (int i = 0; i < k; i++) {
            int x = u8(b, i);
            if (x < g.min[i]) g.min[i] = x;
            if (x > g.max[i]) g.max[i] = x;
            g.somme[i] += x;
        }
        // exemples répartis sur l'étape : 2 de suite au début, puis un toutes les 20 s
        if (g.ex.size() < ECHANTILLONS && (g.n <= 2 || t >= g.prochain)) {
            g.ex.add(String.format(Locale.ROOT, "+%ds ", (t - g.debut) / 1000) + hex(b));
            g.prochain = t + 20000;
        }
        if (court(uuid).equals("2a53")) {
            double[] c = course(b);
            if (c != null) {
                g.rn++; g.vit += c[0]; g.cad += c[1];
                if (c[2] >= 0) { g.fn++; g.foulee += c[2]; }
                if (c[3] >= 0) { if (g.dist0 < 0) g.dist0 = c[3]; g.dist1 = c[3]; }
            }
        }
    }

    boolean standard() {
        for (Map.Entry<String, Groupe> e : groupes.entrySet()) if (e.getKey().startsWith("2a53|") && e.getValue().rn > 0) return true;
        return false;
    }

    String rapport() {
        if (groupes.isEmpty()) return "Aucun message reçu du Pod.\n";
        StringBuilder s = new StringBuilder();
        for (Map.Entry<String, Groupe> e : groupes.entrySet()) {
            String[] p = e.getKey().split("\\|");
            Groupe g = e.getValue();
            double sec = (g.fin - g.debut) / 1000.0;
            s.append("\n• ").append(p[0]);
            if (!nom(p[0].length() == 4 ? "0000" + p[0] + "-0000-1000-8000-00805f9b34fb" : p[0]).isEmpty())
                s.append(" (").append(nom(p[0].length() == 4 ? "0000" + p[0] + "-0000-1000-8000-00805f9b34fb" : p[0])).append(")");
            s.append(" · ").append(Integer.parseInt(p[1])).append(" octets · ").append(ETAPES[Integer.parseInt(p[2])].toUpperCase(Locale.FRANCE))
             .append(" : ").append(g.n).append(" messages");
            if (g.n > 1 && sec > 0) s.append(String.format(Locale.FRANCE, ", %.1f par s", (g.n - 1) / sec));
            s.append('\n');
            if (g.rn > 0) {
                s.append("  Moyenne : ").append(allure(g.vit / g.rn)).append(String.format(Locale.FRANCE, " · cadence %.0f", g.cad / g.rn));
                if (g.fn > 0) s.append(String.format(Locale.FRANCE, " · foulée %.2f m", g.foulee / g.fn));
                if (g.dist0 >= 0) s.append(String.format(Locale.FRANCE, " · distance %.1f m", g.dist1 - g.dist0));
                s.append('\n');
            }
            for (String x : g.ex) s.append("  ").append(x).append('\n');
            if (g.n > 2) {
                StringBuilder v = new StringBuilder();
                for (int i = 0; i < g.min.length; i++) if (g.min[i] != g.max[i])
                    v.append(String.format(Locale.ROOT, " %d:%d-%d~%.1f", i, g.min[i], g.max[i], g.somme[i] / (double) g.n));
                s.append(v.length() == 0 ? "  Octets : aucun ne change\n" : "  Octets qui changent (n°:mini-maxi~moyenne) :" + v + "\n");
            }
        }
        return s.toString();
    }
}
