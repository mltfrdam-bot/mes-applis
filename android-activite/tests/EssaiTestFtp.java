package fr.mesapplis.activite;

/** Essai hors téléphone de TestFtp.java (📏 tests FTP), appelé par activite/tests/test-ftms.js. Écrit les réponses en JSON. */
public class EssaiTestFtp {
    static StringBuilder sb = new StringBuilder("{");
    static void mettre(String k, Object v) { if (sb.length() > 1) sb.append(','); sb.append('"').append(k).append("\":").append(v instanceof String ? "\"" + v + "\"" : String.valueOf(v)); }

    public static void main(String[] a) {
        // 1. Rampe classique : 5 min d'échauffement, puis on suit les paliers jusqu'à 260 W (palier 9), puis la cadence tombe
        TestFtp r = TestFtp.lire("rampe");
        StringBuilder dit = new StringBuilder();
        int t = 0, maxCible = 0;
        for (; t < 300; t++) { r.seconde(t, 80, 85); String p = r.prendreADire(); if (p != null) dit.append(p).append(" / "); }
        mettre("echaufW", r.watts);
        for (; t < 300 + 9 * 60; t++) { r.seconde(t, r.watts, 85); maxCible = Math.max(maxCible, r.watts); String p = r.prendreADire(); if (p != null) dit.append(p).append(" / "); }
        mettre("maxCible", maxCible);
        int fin = t; while (!r.fini && t < fin + 60) { r.seconde(t, 100, 30); t++; }
        mettre("rampeFinieApres", t - fin); mettre("rampeFtp", r.ftp); mettre("rampeBase", Math.round(r.base)); mettre("calmeW", r.watts);
        String d = dit.toString();
        mettre("ditPalier9", d.contains("Palier 9, 260 watts") ? 1 : 0); mettre("ditDebut", d.startsWith("Rampe classique. Échauffement, 5 minutes à 80 watts") ? 1 : 0);
        // 2. Rampe douce : +10 W par minute
        TestFtp dd = TestFtp.lire("douce|0|80|80|10|60|0|0|0|75|62");
        for (t = 0; t < 185; t++) dd.seconde(t, dd.watts, 90);
        mettre("douceCible", dd.watts);
        dd.arreter(); mettre("douceArretFtp", dd.ftp); mettre("douceFini", dd.fini);
        // 3. 20 min : échauffement 60 s, effort à 200 W puis 210 W → moyenne 205, FTP 95 % = 195
        TestFtp v = TestFtp.lire("20|60|90|0|0|0|1200|0|5|95|62");
        int modeEff = -1;
        for (t = 0; t < 60; t++) v.seconde(t, 90, 85);
        for (; t < 60 + 1200; t++) { v.seconde(t, t < 660 ? 200 : 210, 85); if (t == 100) modeEff = v.mode; }
        v.seconde(t, 80, 80);
        mettre("vingtMode", modeEff); mettre("vingtFtp", v.ftp); mettre("vingtFini", v.fini);
        // 4. 2×8 : efforts à 250 et 230 W → moyenne 240, FTP 90 % = 216 ; récupération en ERG
        TestFtp h = TestFtp.lire("2x8|0|90|0|0|0|480|600|5|90|62");
        int recW = -1;
        for (t = 0; t < 480; t++) h.seconde(t, 250, 90);
        for (; t < 1080; t++) { h.seconde(t, 100, 80); if (t == 700) recW = h.mode == TestFtp.MODE_ERG ? h.watts : -1; }
        for (; t < 1560; t++) h.seconde(t, 230, 90);
        h.seconde(t, 60, 70);
        mettre("recupW", recW); mettre("deuxFtp", h.ftp);
        // 5. 2×8 arrêté pendant le 2e effort : interrompu, pas de FTP
        TestFtp i = TestFtp.lire("2x8|0|90|0|0|0|480|60|5|90|62");
        for (t = 0; t < 700; t++) i.seconde(t, 200, 90);
        i.arreter(); mettre("interFtp", i.ftp); mettre("interrompu", i.interrompu);
        // 6. secondes sautées (appli en pause) : pas de plantage, le temps avance quand même
        TestFtp s = TestFtp.lire("rampe|60|80|100|20|60|0|0|0|75|62");
        s.seconde(0, 80, 85); s.seconde(130, 120, 85);
        mettre("sauteCible", s.watts);
        // 7. réglages abîmés → valeurs d'origine ; W/kg
        TestFtp x = TestFtp.lire("60|abc|-5|||||||999|x");
        mettre("abimeType", x.type); mettre("abimePct", x.pct); mettre("abimeEff", x.effS);
        mettre("wkg", v.wkgTxt().replace(',', '.'));
        // 8. essai 71 : Paliers VFC — 10 min à 90 W, puis 100 W +20 W toutes les 3 min ; arrêt au bouton : pas de FTP
        TestFtp q = TestFtp.lire("vfc");
        StringBuilder qd = new StringBuilder();
        for (t = 0; t < 600 + 3 * 180 + 10; t++) { q.seconde(t, q.watts, 88); String p = q.prendreADire(); if (p != null) qd.append(p).append(" / "); }
        mettre("vfcCible", q.watts); mettre("vfcNom", q.nom()); q.arreter(); mettre("vfcFtp", q.ftp); mettre("vfcFini", q.fini);
        String qq = qd.toString() + q.prendreADire();
        mettre("vfcDit", qq.contains("phrase entière") && qq.contains("Palier 4, 160 watts") && qq.contains("partie VFC") && !qq.contains("FTP") ? 1 : 0);
        System.out.println(sb.append('}'));
    }
}
