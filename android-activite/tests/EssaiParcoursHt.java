package fr.mesapplis.activite;

import java.io.File;

/** Essai hors téléphone de ParcoursHt.java (🗺️), de l'inertie (Braquets) et du journal (Velo) — essai 42, appelé par activite/tests/test-ftms.js. */
public class EssaiParcoursHt {
    public static void main(String[] a) {
        StringBuilder sb = new StringBuilder("{");
        // profil tous les 10 m : 1 km plat à 100 m, 1 km à +6 %, 1 km à -6 %
        StringBuilder alt = new StringBuilder();
        for (int i = 0; i <= 300; i++) { double h = i <= 100 ? 100 : i <= 200 ? 100 + (i - 100) * 0.6 : 160 - (i - 200) * 0.6; alt.append(i == 0 ? "" : ",").append(h); }
        ParcoursHt p = ParcoursHt.lire("Essai\n10\n100\n" + alt);
        ParcoursHt.Cote c = p.cotes.isEmpty() ? null : p.cotes.get(0);
        sb.append("\"total\":").append(Math.round(p.total)).append(",\"dplus\":").append(Math.round(p.dplusTotal)).append(",\"nbCotes\":").append(p.cotes.size())
          .append(",\"coteDebut\":").append(c == null ? -1 : Math.round(c.debut)).append(",\"coteFin\":").append(c == null ? -1 : Math.round(c.fin)).append(",\"cotePente\":").append(c == null ? -1 : Math.round(c.pente))
          .append(",\"p500\":").append(Math.round(p.penteFichier(500))).append(",\"p1500\":").append(Math.round(p.penteFichier(1500))).append(",\"p2500\":").append(Math.round(p.penteFichier(2500)));
        ParcoursHt d = ParcoursHt.lire("Essai\n10\n50\n" + alt); d.avancer(0, 0); for (int s = 1; s <= 150; s++) d.avancer(s * 1000L, 36); sb.append(",\"p1500dif50\":").append(Math.round(d.pente()));
        StringBuilder dit = new StringBuilder();
        long ms = 0; p.avancer(ms, 36); dit.append(p.prendreADire()).append(" / ");
        for (int s = 1; s <= 60; s++) { ms += 1000; p.avancer(ms, 36); String x = p.prendreADire(); if (x != null) dit.append(x).append(" / "); }
        sb.append(",\"posApres60s\":").append(Math.round(p.position()));
        for (int s = 61; s <= 400 && !p.fini; s++) { ms += 1000; p.avancer(ms, 36); String x = p.prendreADire(); if (x != null) dit.append(x).append(" / "); }
        sb.append(",\"fini\":").append(p.fini).append(",\"dit\":\"").append(dit.toString().replace("\"", "'")).append('"');
        // 👻 fantôme (essai 44) : vraie sortie à 18 km/h (5 m/s), cardio 130 ; toi à 36 km/h
        StringBuilder fd = new StringBuilder(), ff = new StringBuilder();
        for (int i = 0; i <= 120; i++) { fd.append(i == 0 ? "" : ",").append(Math.min(3000, i * 25)); ff.append(i == 0 ? "" : ",").append(130); }
        ParcoursHt g = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n5\n" + fd + "\n" + ff);
        StringBuilder gd = new StringBuilder(); long gm = 0; g.avancer(gm, 36); g.prendreADire();
        for (int s = 1; s <= 60; s++) { gm += 1000; g.avancer(gm, 36); String x = g.prendreADire(); if (x != null) gd.append(x).append(" / "); }
        sb.append(",\"gFant\":").append(g.aFantome()).append(",\"gFantPos\":").append(Math.round(g.fantPos())).append(",\"gFantVit\":").append(Math.round(g.fantVitesse()))
          .append(",\"gFantFc\":").append(g.fantCardio()).append(",\"gEcartS\":").append(Math.round(g.ecartS()));
        // ⏸ pause : 20 s sans avancer, pente à plat
        g.basculerPause(); String pd = g.prendreADire(); for (int s = 1; s <= 20; s++) { gm += 1000; g.avancer(gm, 36); }
        sb.append(",\"pausePos\":").append(Math.round(g.position())).append(",\"pauseFant\":").append(Math.round(g.fantPos())).append(",\"pausePente\":").append(g.pente()).append(",\"pauseDit\":\"").append(pd).append('"');
        g.basculerPause(); g.prendreADire();
        for (int s = 1; s <= 400 && !g.fini; s++) { gm += 1000; g.avancer(gm, 36); String x = g.prendreADire(); if (x != null) gd.append(x).append(" / "); }
        sb.append(",\"gDit\":\"").append(gd.toString().replace("\"", "'")).append('"');
        // dépassement : toi à 10 km/h derrière un fantôme à 18 km/h, puis 40 km/h
        ParcoursHt h = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n5\n" + fd);
        StringBuilder hd = new StringBuilder(); long hm = 0; h.avancer(hm, 10);
        for (int s = 1; s <= 120; s++) { hm += 1000; h.avancer(hm, s < 60 ? 10 : 40); String x = h.prendreADire(); if (x != null) hd.append(x).append(" / "); }
        sb.append(",\"hDit\":\"").append(hd.toString().replace("\"", "'")).append("\",\"hFc\":").append(h.fantCardio());
        ParcoursHt sansF = ParcoursHt.lire("Essai\n10\n100\n" + alt); sb.append(",\"sansFant\":").append(sansF.aFantome()).append(",\"sansFantJson\":").append(sansF.etatJson().contains("\"fant\":null"));
        // 💾 essai 46 : reprise après appli tuée (100 s roulées à 36 km/h, puis état relu dans un parcours neuf)
        ParcoursHt k = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n5\n" + fd); long km = 0; k.avancer(km, 36); k.prendreADire();
        for (int s = 1; s <= 100; s++) { km += 1000; k.avancer(km, 36); } k.prendreADire(); String et = k.etatSauve();
        ParcoursHt k2 = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n5\n" + fd); k2.restaurer(et); k2.avancer(500000, 36); String kd = k2.prendreADire();
        for (int s = 1; s <= 10; s++) k2.avancer(500000 + s * 1000, 36); String kd2 = String.valueOf(k2.prendreADire());
        sb.append(",\"repPos\":").append(Math.round(k.position())).append(",\"repPos2\":").append(Math.round(k2.position())).append(",\"repFant\":").append(Math.round(k2.fantPos()))
          .append(",\"repDit\":\"").append(String.valueOf(kd).replace("\"", "'")).append("\",\"repDit2\":\"").append(kd2.replace("\"", "'")).append('"');
        // 🚦 essai 47 : consignes (ligne 8), annoncées 50 m avant, gardées dans l'état sauvé
        ParcoursHt cq = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n\n\n\n300|V8;600|SPRINT 15 V8;5000|trop loin"); long cm = 0; cq.avancer(cm, 36); cq.prendreADire();
        StringBuilder dits = new StringBuilder(); for (int s = 1; s <= 70; s++) { cm += 1000; cq.avancer(cm, 36); String x = cq.prendreADire(); if (x != null && !x.startsWith("Kilom")) dits.append(x).append(" | "); }
        sb.append(",\"nbCons\":").append(cq.consignes.size()).append(",\"consDits\":\"").append(dits.toString().replace("\"", "'")).append("\",\"consEtat\":\"").append(cq.etatSauve()).append('"')
          .append(",\"phV\":\"").append(ParcoursHt.phrase("v 5")).append('"');
        // 🚦 essai 53 : le panneau passé (une seule fois) et la vitesse qu'il demande
        ParcoursHt pa = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n\n\n\n100|V6;200|SPRINT 15 V8"); long pm = 0; pa.avancer(pm, 36); StringBuilder at = new StringBuilder();
        for (int s = 1; s <= 30; s++) { pm += 1000; pa.avancer(pm, 36); ParcoursHt.Consigne ca = pa.prendreAtteinte(); if (ca != null) at.append(Math.round(pa.position())).append(':').append(ca.vitesse()).append(' '); }
        sb.append(",\"panneaux\":\"").append(at.toString().trim()).append('"');
        // 🚲 essai 48 : vélo virtuel — plat 17,5 km/h, −10 % ≈ 40 km/h, ×4 = 4 s simulées par seconde, panneaux dits
        ParcoursHt vq = ParcoursHt.lire("Essai\n10\n100\n" + alt + "\n\n\n\n150|V8"); VeloVirtuel vv = new VeloVirtuel(vq); String vd = ""; for (int s = 0; s < 30; s++) { String x = vv.seconde(); if (x != null) vd += x + " | "; }
        double vPlat = vv.vit, p30 = vq.position(); vv.mult = 4; vv.seconde(); double p34 = vq.position();
        sb.append(",\"vPlat\":").append(Math.round(vPlat * 10) / 10.0).append(",\"vDesc\":").append(Math.round(VeloVirtuel.vitesseVisee(-10))).append(",\"vMont\":").append(VeloVirtuel.vitesseVisee(5))
          .append(",\"vAv4\":").append(Math.round(p34 - p30)).append(",\"vDit\":\"").append(vd.replace("\"", "'")).append("\",\"vEtat\":").append(vv.etatJson().startsWith("{\"vit\":"));
        // inertie
        sb.append(",\"inertieDef\":").append(Math.round(Braquets.lire("").inertie)).append(",\"inertie0\":").append(Math.round(Braquets.lire(Braquets.DEFAUT.replace("|21|3", "|21|0")).inertie))
          .append(",\"inertieMax\":").append(Math.round(Braquets.lire(Braquets.DEFAUT.replace("|21|3", "|21|99")).inertie));
        // journal : changement à 10 s, watts mesurés 70 puis montée
        File f = new File(a[0], "velo-essai.txt"); f.delete();
        Velo v = Velo.nouveau(f, 0);
        int[] w = {70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 71, 78, 85, 90, 94, 95, 95};
        for (int s = 0; s < w.length; s++) { Ftms.Mesure m = new Ftms.Mesure(); m.puissance = w[s]; m.cadence = 80; m.vitesse = 15; v.seconde(s, m); if (s == 10) v.evenement(10, "Vitesse 6 → 7 · 30×18", 70, 95, 80); }
        String j = v.resumeJson(); sb.append(",\"j\":").append(j.substring(j.indexOf("\"j\":") + 4, j.length() - 1));
        Velo r = Velo.reprendre(f, 0); String jr = r.resumeJson(); sb.append(",\"jRepris\":").append(jr.substring(jr.indexOf("\"j\":")).split("\\],\\[").length);
        System.out.println(sb.append('}'));
    }
}
