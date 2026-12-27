package fr.mesapplis.activite;

/**
 * ⌚ Alerte « montre muette » au tennis (25/12/2026) : la montre ferme parfois la page Journal, et le comptage des coups s'arrête sans prévenir.
 * Dès que la montre a compté dans la séance, son silence est surveillé : 30 s sans nouvelles (10 s avec la mini-appli Journal, qui parle toutes les 3 s) → alerte, puis rappel toutes les 2 min (3 fois au plus par silence).
 * Calcul seul, essayé hors du téléphone : activite/tests/test-suivi-montre.js
 */
final class SuiviMontre {
    static final int RIEN = 0, MUETTE = 1, REVENUE = 2;
    static final long DELAI = 30000, DELAI_COURT = 10000, RAPPEL = 120000, NOTE = 15000;
    static final int MAX = 3;
    private long seance = 0, vue = 0, alerte = 0;
    private long delai = DELAI;
    private int dites = 0, contacts = 0, silences = 0;
    private boolean revenue = false, finie = false;
    private final StringBuilder liste = new StringBuilder();

    private void seance(long debut) { if (debut == seance) return; seance = debut; vue = alerte = 0; dites = contacts = silences = 0; revenue = finie = false; liste.setLength(0); }

    /** La montre vient de parler. coups = c'est un paquet de coups de cette séance (les autres messages ne suffisent pas pour commencer la surveillance). */
    synchronized void contact(long debut, long t, boolean coups) {
        seance(debut); if (debut <= 0 || (vue == 0 && !coups)) return;
        if (finie && !coups) return;
        if (vue > 0 && !finie) silence(t);
        finie = false;
        if (dites > 0) { revenue = true; dites = 0; }
        vue = t; contacts++;
    }
    /** Délai avant l'alerte, selon l'appli de la montre qui compte. */
    synchronized void court(boolean oui) { delai = oui ? DELAI_COURT : DELAI; }
    private void silence(long t) {
        if (t - vue < NOTE) return;
        silences++; if (silences <= 40) liste.append(silences > 1 ? ", " : "").append(new java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.ROOT).format(new java.util.Date(vue))).append(" pendant ").append((t - vue) / 1000).append(" s");
    }

    /** La montre a terminé sa partie : son silence est normal, jusqu'à une nouvelle partie. */
    synchronized void finie(long debut) { if (debut == seance && vue > 0) { finie = true; revenue = false; dites = 0; } }

    synchronized int seconde(long debut, long t) {
        seance(debut); if (vue == 0 || finie) return RIEN;
        if (revenue) { revenue = false; return REVENUE; }
        if (t - vue < delai || dites >= MAX || (dites > 0 && t - alerte < RAPPEL)) return RIEN;
        dites++; alerte = t; return MUETTE;
    }
    /** secondes depuis le dernier message si la montre est muette, sinon 0 */
    synchronized long muette(long debut, long t) { return debut == seance && vue > 0 && !finie && t - vue >= delai ? (t - vue) / 1000 : 0; }

    /** Ligne du rapport ; vide si la montre n'a jamais compté dans cette séance. */
    synchronized String bilan(long debut, long fin) {
        if (debut != seance || vue == 0) return "";
        if (!finie) silence(fin);
        vue = fin;
        return "telephone : montre entendue " + contacts + " fois . silences de 15 s ou plus : " + (silences == 0 ? "aucun" : silences + " (" + liste + ")");
    }
    static String phrase(int r) { return r == MUETTE ? "Je n'entends plus la montre. Rouvre le Journal sur la montre." : r == REVENUE ? "La montre est revenue." : ""; }
}
