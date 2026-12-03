package fr.mesapplis.activite;

import java.util.Locale;

/**
 * 🚲 Vélo virtuel (essai 48) : un cycliste imaginaire qui roule tout seul sur n'importe quel parcours,
 * à travers le même moteur que le vrai vélo (ParcoursHt : position, panneaux, voix, côtes, fantôme).
 * Sert à voir la vue 3D et à essayer un parcours sans home-trainer. Rien n'est enregistré.
 * Vitesse visée selon la pente ressentie : ~17,5 km/h à plat, ~15 km/h à 5 %, ~12,5 à 10 % ;
 * en descente ~29 km/h à −5 %, ~40 km/h à −10 % (au plus 45). Inertie : ±1,5 km/h par seconde (2,5 en descente).
 * Watts, cadence et cardio sont inventés mais crédibles (73 kg, roulement 0,008, air 0,5 m²).
 * Java simple, testé hors du téléphone (android-activite/tests/EssaiParcoursHt.java).
 */
final class VeloVirtuel {
    final ParcoursHt route;
    double vit = 15;        // km/h
    int mult = 1;           // ×1, ×2, ×4
    private long simMs = 0; // horloge simulée (ms)
    private double fc = 95, w = 0;
    private int cad = 0;

    VeloVirtuel(ParcoursHt r) { route = r; }

    static double vitesseVisee(double pente) {
        if (pente >= 0) return Math.max(8, 17.5 - 0.5 * pente);
        return Math.min(45, 17.5 + 2.25 * -pente);
    }

    /** Une seconde réelle : « mult » secondes simulées. Renvoie ce que la voix doit dire (ou null). */
    String seconde() {
        StringBuilder dit = new StringBuilder();
        for (int k = 0; k < Math.max(1, mult); k++) {
            if (simMs == 0) { route.avancer(0, 0); ajouter(dit, route.prendreADire()); simMs = 1; }
            simMs += 1000;
            if (route.pause || route.fini) { vit = 0; cad = 0; w = 0; } else {
                double p = route.pente(), cible = vitesseVisee(p), pas = cible > vit ? (p < 0 ? 2.5 : 1.5) : 2.5;
                vit += Math.max(-pas, Math.min(pas, cible - vit));
                double v = vit / 3.6, puiss = (73 * 9.81 * (0.008 + p / 100.0) + 0.5 * 1.2 * 0.5 * v * v) * v;
                w = Math.max(0, puiss); cad = vit > 32 && w < 30 ? 0 : (int) Math.round(Math.max(55, Math.min(95, 80 + (17.5 - vit) * 0.8)));
            }
            route.avancer(simMs, vit);
            ajouter(dit, route.prendreADire());
            fc += ((95 + 0.32 * w) - fc) * 0.08;
        }
        return dit.length() == 0 ? null : dit.toString();
    }
    private static void ajouter(StringBuilder b, String s) { if (s != null) { if (b.length() > 0) b.append(' '); b.append(s); } }

    String etatJson() {
        return String.format(Locale.ROOT, "{\"vit\":%.1f,\"cad\":%d,\"w\":%d,\"fc\":%d,\"mult\":%d,\"route\":%s}", vit, cad, Math.round(w), Math.round(fc), mult, route.etatJson());
    }
}
