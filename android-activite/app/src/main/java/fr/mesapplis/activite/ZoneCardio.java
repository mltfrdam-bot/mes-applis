package fr.mesapplis.activite;

/**
 * 🎯 Zone cardio guidée à la voix (essai 90). Décide QUAND parler ; la voix elle-même est dans ServiceSeance.
 * - entrée dans la zone : dit tout de suite, une fois ; puis silence tant qu'on y reste ;
 * - au-dessus : seulement après « delai » secondes d'affilée (un petit pic ne déclenche rien) ;
 * - en dessous, après avoir atteint la zone : dit tout de suite ; avant la première entrée (échauffement), silence ;
 * - si on reste dehors : rappel au plus une fois par minute ;
 * - 2 battements de marge pour « re-entrer » : pas de bavardage quand le cœur hésite pile sur une borne.
 * Java simple (rien d'Android) : testé hors téléphone (activite/tests/test-zone-cardio.js).
 */
final class ZoneCardio {
    static final int DEPART = 0, DEDANS = 1, DESSUS = 2, DESSOUS = 3;
    static final int RIEN = 0, DIRE_DEDANS = 1, DIRE_DESSUS = 2, DIRE_DESSOUS = 3;
    static final long RAPPEL = 60000L;
    static final int MARGE = 2;

    boolean on = false;
    int bas = 120, haut = 138, delai = 10;
    private int etat = DEPART;
    private long hautDepuis = -1, dernier = 0;

    /** Bornes remises dans l'ordre et dans des valeurs possibles. Un changement de réglage repart de zéro. */
    void regler(boolean marche, int b, int h, int d) {
        b = Math.max(40, Math.min(220, b)); h = Math.max(40, Math.min(220, h));
        if (b > h) { int t = b; b = h; h = t; }
        if (h - b < 5) h = b + 5;
        d = Math.max(0, Math.min(120, d));
        boolean change = marche != on || b != bas || h != haut;
        on = marche; bas = b; haut = h; delai = d;
        if (change) repartir();
    }

    /** Après une marche, un ravitaillement ou une accélération : on recommence comme au départ, sans reproche. */
    void repartir() { etat = DEPART; hautDepuis = -1; dernier = 0; }

    int etat() { return etat; }

    /** Une fois par seconde. fc = 0 : pas de cardio, on ne dit rien et un dépassement en cours n'est plus compté. */
    int seconde(int fc, long t) {
        if (!on) return RIEN;
        if (fc <= 0) { hautDepuis = -1; return RIEN; }
        if (fc > haut) {
            if (hautDepuis < 0) hautDepuis = t;
            if (etat == DESSUS) return rappel(t, DIRE_DESSUS);
            if (t - hautDepuis >= delai * 1000L) { etat = DESSUS; dernier = t; return DIRE_DESSUS; }
            return RIEN;
        }
        hautDepuis = -1;
        if (fc < bas) {
            if (etat == DEPART) return RIEN;
            if (etat == DESSOUS) return rappel(t, DIRE_DESSOUS);
            etat = DESSOUS; dernier = t; return DIRE_DESSOUS;
        }
        if (etat == DEDANS) return RIEN;
        if (etat == DESSOUS && fc < bas + MARGE) return RIEN;
        if (etat == DESSUS && fc > haut - MARGE) return RIEN;
        etat = DEDANS; dernier = t;
        return DIRE_DEDANS;
    }

    private int rappel(long t, int quoi) { if (t - dernier < RAPPEL) return RIEN; dernier = t; return quoi; }

    static String phrase(int quoi) {
        switch (quoi) {
            case DIRE_DEDANS: return "Tu es dans la bonne zone.";
            case DIRE_DESSUS: return "Calme-toi un peu, ton cœur est trop haut.";
            case DIRE_DESSOUS: return "Augmente légèrement, ton cœur est trop bas.";
            default: return "";
        }
    }

    String etatJson() { return "{\"on\":" + on + ",\"bas\":" + bas + ",\"haut\":" + haut + ",\"delai\":" + delai + ",\"etat\":" + etat + "}"; }
}
