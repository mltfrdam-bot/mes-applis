package fr.mesapplis.activite;

/** Essai hors téléphone de PlanSeance.java (🧩 séances préparées), appelé par activite/tests/test-ftms.js. */
public class EssaiPlanSeance {
    public static void main(String[] a) {
        StringBuilder sb = new StringBuilder("{");
        PlanSeance p = PlanSeance.lire("Seuil test\n60|1|100|Échauffement, 1 minute à 100 watts.\n30|1|250|\n30|4|6|Côte en Mon VTT.\n20|0|0|\nabc|1|1|cassé\n10|9|1|mode inconnu");
        sb.append("\"nb\":").append(p.blocs.size()).append(',');
        StringBuilder dit = new StringBuilder(); int[] modes = new int[200]; double[] vals = new double[200];
        for (int t = 0; t < 160; t++) { p.seconde(t, t < 60 ? 100 : 240); modes[t] = p.mode; vals[t] = p.valeur; String s = p.prendreADire(); if (s != null) dit.append(s).append(" / "); }
        sb.append("\"m0\":").append(modes[0]).append(",\"v0\":").append(vals[0]).append(",\"m70\":").append(modes[70]).append(",\"v70\":").append(vals[70])
          .append(",\"m100\":").append(modes[100]).append(",\"v100\":").append(vals[100]).append(",\"m130\":").append(modes[130]).append(",\"fini\":").append(p.fini).append(',');
        String d = dit.toString().replace("\"", "'");
        sb.append("\"dit\":\"").append(d).append("\",");
        String e = p.etatJson(); sb.append("\"etat\":").append(e).append(',');
        // ⏭ et ⏹
        PlanSeance q = PlanSeance.lire("Q\n600|1|150|\n600|1|200|\n600|1|250|");
        q.seconde(0, 150); q.seconde(5, 150); q.suivant(); sb.append("\"suivV\":").append(q.valeur).append(',');
        sb.append("\"suivReste\":").append(q.etatJson().replaceAll(".*\"restTotal\":(\\d+).*", "$1")).append(',');
        q.prendreADire(); q.arreter(); sb.append("\"stopFini\":").append(q.fini).append(",\"stopMode\":").append(q.mode).append(",\"stopDit\":\"").append(q.prendreADire()).append("\",");
        // essai 75 : panneau du bloc, donné une seule fois à l'entrée
        PlanSeance r = PlanSeance.lire("R\n10|4|0|Échauffement.|V6\n10|4|1|Effort.|Effort 1 minute V8\n10|4|0||Récup V4\n10|0|0|");
        StringBuilder pn = new StringBuilder(); for (int t = 0; t < 40; t++) { r.seconde(t, 100); String x = r.prendrePanneau(); if (x != null) pn.append(t).append(':').append(x).append(';'); }
        sb.append("\"panneaux\":\"").append(pn).append("\",");
        // essai 131 : ⏹ Stop rampe
        PlanSeance z = PlanSeance.lire("Z\n180|1|80|Palier 1|\n180|1|100|Palier 2|\n180|1|120|Palier 3|\n60|1|50|Récup|Récup\n300|1|50|Calme|");
        z.seconde(0, 80); z.seconde(10, 80); z.prendrePanneau(); z.prendreADire();
        sb.append("\"rOk\":").append(z.stopRampe()).append(",\"rBloc\":").append(z.blocNo()).append(",\"rPan\":\"").append(z.prendrePanneau()).append("\",\"rDit\":\"").append(z.prendreADire())
          .append("\",\"rEtat\":").append(z.etatJson()).append(",\"rEncore\":").append(z.stopRampe()).append(',');
        for (int t = 11; t < 72; t++) z.seconde(t, 50);
        sb.append("\"rSuite\":").append(z.blocNo()).append(',');
        // durée des annonces
        sb.append("\"d1\":\"").append(PlanSeance.duree(90)).append("\",\"d2\":\"").append(PlanSeance.duree(45)).append("\"");
        System.out.println(sb.append('}'));
    }
}
