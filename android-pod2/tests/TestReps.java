package fr.mesapplis.pod2;
import java.util.*;
/** Données inventées : le Pod envoie 1,3 message DA et D8 par seconde. */
public class TestReps {
    static void ok(boolean b, String m) { if (!b) throw new AssertionError(m); System.out.println("ok " + m); }
    static Random al = new Random(3);
    static byte[] d8(double cm) { byte[] b = new byte[20]; b[0] = (byte) 0xD8; int p = (int) Math.round((100560 - cm / 8.6) * 64); b[17] = (byte) p; b[18] = (byte) (p >> 8); b[19] = (byte) (p >> 16); b[1] = (byte) al.nextInt(); b[15] = (byte) 217; return b; }
    static byte[] da(int cm, int cad) { byte[] b = new byte[20]; b[0] = (byte) 0xDA; b[2] = (byte) cm; b[3] = (byte) (cm >> 8); b[7] = (byte) (cad << 4); b[8] = (byte) (cad >> 4); return b; }
    static void remplir(Reps r, int e, double periode, double ampl, double bruit, int fois) {
        int s = Reps.ETAPES[e].duree; r.ms[e] = s * 1000; r.faites[e] = fois;
        for (double t = 0.3; t < s; t += 0.77) {
            double h = periode > 0 && t < periode * fois ? -ampl / 2 * (1 - Math.cos(2 * Math.PI * t / periode)) : 0;
            r.ajouter(e, (int) (t * 1000), d8(h + 0.5 * t + bruit * al.nextGaussian())); r.ajouter(e, (int) (t * 1000) + 90, da((int) (t * 10), periode > 0 ? 60 : 0)); r.ajouter(e, (int) (t * 1000), new byte[]{(byte) 0xB2, 1, 2, 3});
        }
    }
    static int num(String nom) { for (int i = 0; i < Reps.ETAPES.length; i++) if (Reps.ETAPES[i].nom.equals(nom)) return i; throw new AssertionError(nom); }
    public static void main(String[] a) {
        int im = num("immobile"), pl = num("pompes lentes"), pr = num("pompes à ton rythme"), sq = num("squats lents");
        Reps r = new Reps(); remplir(r, im, 0, 0, 5, 0); remplir(r, pl, 4, 35, 5, 10); remplir(r, pr, 2.2, 35, 5, 10); remplir(r, sq, 4, 0, 5, 10);
        ok(r.recus.get(pl).stream().noneMatch(m -> Mesures.u8(m.b, 0) == 0xB2), "réponses aux ordres ignorées");
        double[] v = Reps.vague(r.hauteur(pl), 4); ok(v[0] > 0.7 && Math.abs(v[1] - 35) < 6, "pompes lentes vues : " + v[0] + " " + v[1] + " cm");
        ok(Math.abs(Reps.compter(r.hauteur(pl), 8) - 10) <= 1, "comptées : " + Reps.compter(r.hauteur(pl), 8));
        ok(Math.abs(Reps.cherche(r.hauteur(pl))[0] - 4) < 0.1, "rythme retrouvé");
        ok(Reps.vague(r.hauteur(im), 4)[0] < 0.35 && Reps.vague(r.hauteur(sq), 4)[0] < 0.35, "pas de mouvement = pas de vague");
        ok(r.octetsAuRythme(pl, 1).startsWith("D8 octet 1"), r.octetsAuRythme(pl, 6));
        System.out.println("rythme libre 2,2 s : " + Reps.compter(r.hauteur(pr), 8) + " " + Arrays.toString(Reps.cherche(r.hauteur(pr))));
        String t = r.rapport(); System.out.println(t.substring(0, t.indexOf("MESSAGES BRUTS"))); ok(!t.contains("NaN") && !t.contains("null") && t.contains("tirages verticaux | pas fait"), "rapport : " + t.length() + " signes");
        ok(new Reps().rapport().contains("pas fait"), "rapport vide");
        Reps q = new Reps(); q.ms[pl] = 3000; q.ajouter(pl, 10, d8(0)); q.ajouter(pl, 20, da(1, 0)); q.ajouter(pl, 30, new byte[]{(byte) 0xD8, 1, 2}); ok(q.rapport().contains("trop peu"), "exercice coupé tout de suite");
        int e = 0; for (int i = 1; i < Reps.ETAPES.length; i++) if (Reps.ETAPES[i].exercice()) { e++; ok(Reps.ETAPES[i - 1].genre == Reps.PREP, "repos avant " + Reps.ETAPES[i].nom); } ok(e == 6, "6 exercices");
        int s = 0; for (Reps.Etape x : Reps.ETAPES) s += x.duree; System.out.println("durée : " + s + " s");
    }
}
