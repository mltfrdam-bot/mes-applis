package fr.mesapplis.activite;

/**
 * 🏠 Course au salon (01/01/2027) : pas de GPS, la distance vient du Pod. Ce fichier décide seulement de ce que la voix dit :
 * à chaque kilomètre la distance, les tours et l'allure ; Pod absent, coupé ou revenu.
 * Java simple (rien d'Android) : testé par activite/tests/test-salon.js.
 */
final class Salon {
    static final double TOUR = 20;                        // un tour en 8, en mètres, si rien n'est réglé
    private static final int ABSENT = 30, COUPE = 10, ENTRE = 60;   // secondes

    final double tour;
    private boolean vu = false, absentDit = false, coupe = false, coupeDit = false;
    private long dernierFrais = -1, derniereCoupe = -1000, tKm = -1;
    private int km = 0;

    Salon(double tour) { this.tour = tour; }

    /** Longueur d'un tour lue dans le réglage de la page ; 20 m si c'est vide ou impossible. */
    static double lireTour(String t) {
        try { double v = Double.parseDouble(t.trim().replace(',', '.')); return v >= 5 && v <= 1000 ? v : TOUR; } catch (RuntimeException e) { return TOUR; }
    }
    static int tours(double metres, double tour) { return tour > 0 ? (int) Math.floor(metres / tour + 1e-6) : 0; }

    /** Une fois par seconde. frais = le Pod vient de parler ; null = rien à dire. */
    String seconde(long sec, boolean frais, double dist) {
        String dit = null;
        if (frais) {
            if (!vu) { vu = true; km = (int) (dist / 1000); tKm = dist < 30 ? sec : -1; dit = "Pod relié."; }   // reprise en cours de route : pas d'allure inventée
            else if (coupe && coupeDit) dit = "Pod revenu.";
            coupe = false; coupeDit = false; dernierFrais = sec;
        } else if (!vu) {
            if (sec >= ABSENT && !absentDit) { absentDit = true; return "Pod absent. Secoue le pied. Le temps et le cardio continuent."; }
            return null;
        } else if (!coupe && sec - dernierFrais >= COUPE) {
            coupe = true;
            if (sec - derniereCoupe >= ENTRE) { coupeDit = true; derniereCoupe = sec; dit = "Pod coupé. Le temps et le cardio continuent."; }
        }
        int k = (int) (dist / 1000);
        if (vu && k > km) {
            String allure = tKm >= 0 && sec > tKm ? " Allure " + duree(Math.round((sec - tKm) / (double) (k - km))) + " au kilomètre." : "";
            int t = tours(dist, tour);
            dit = (dit == null ? "" : dit + " ") + k + (k > 1 ? " kilomètres. " : " kilomètre. ") + t + (t > 1 ? " tours." : " tour.") + allure;
            km = k; tKm = sec;
        }
        return dit;
    }

    private static String duree(long s) {
        long m = s / 60, r = s % 60;
        return m + (m > 1 ? " minutes" : " minute") + (r > 0 ? " " + r : "");
    }
}
