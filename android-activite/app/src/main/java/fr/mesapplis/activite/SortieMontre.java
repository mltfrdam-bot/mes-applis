package fr.mesapplis.activite;

/**
 * ⌚ Extension 1.3.0 (21/12/2026) : une sortie enregistrée par la montre devient un enregistrement comme ceux du service
 * (une ligne par seconde [s, FC, 0, 0, 0], résumé GPS avec le profil de distance toutes les « pas » secondes, départ à 0).
 * L'Historique la range comme une séance, et elle peut servir de fantôme.
 * Java simple (rien d'Android) : testé hors téléphone (activite/tests/test-fantome-montre.js).
 */
final class SortieMontre {
    private SortieMontre() {}

    /** Null si la sortie n'est pas utilisable (moins de 2 points). */
    static String json(long debut, String act, int pas, double[] d, int[] fc) {
        if (debut <= 0 || d == null || d.length < 2) return null;
        pas = Math.max(1, pas);
        int duree = (d.length - 1) * pas, dist = (int) Math.round(d[d.length - 1]);
        StringBuilder l = new StringBuilder("["); long somme = 0; int nFc = 0, max = 0;
        for (int s = 0; s <= duree; s++) {
            int f = fc != null && fc.length > 0 ? fc[Math.min(fc.length - 1, s / pas)] : 0;
            if (f > 0) { somme += f; nFc++; max = Math.max(max, f); }
            if (s > 0) l.append(',');
            l.append('[').append(s).append(',').append(Math.max(0, f)).append(",0,0,0]");
        }
        l.append(']');
        StringBuilder prof = new StringBuilder("[");
        for (int i = 0; i < d.length; i++) { if (i > 0) prof.append(','); prof.append(Math.round(d[i])); }
        prof.append(']');
        String gps = "{\"dist\":" + dist + ",\"methode\":\"montre\",\"duree\":" + duree + ",\"premier\":0,\"dernier\":" + duree
            + ",\"source\":\"montre Amazfit\",\"km\":[],\"tours\":[],\"pas\":" + pas + ",\"prof\":" + prof + ",\"trace\":[]}";
        return "{\"debut\":" + debut + ",\"act\":" + Json.texte(act == null || act.isEmpty() ? "marche" : act) + ",\"res\":{\"duree\":" + (duree + 1) + ",\"actif\":0,\"pics\":0,\"fcMoy\":"
            + (nFc > 0 ? String.valueOf(Math.round((double) somme / nFc)) : "null") + ",\"fcMax\":" + (nFc > 0 ? String.valueOf(max) : "null") + "},\"l\":" + l
            + ",\"coupures\":0,\"pics\":[],\"deconnexions\":[],\"fin\":" + (debut + duree * 1000L) + ",\"source\":\"⌚ montre Amazfit\",\"gps\":" + gps + "}";
    }
}
