package fr.mesapplis.activite;

import java.util.ArrayDeque;

/**
 * 🎮 Jeu « Tennis TV » (02/01/2027) : la montre poste chaque coup (POST /jeu), la page du jeu les lit sur le même téléphone (GET /jeu?d=<dernier n° lu>).
 * Tout reste en mémoire : rien n'est écrit, rien n'est rangé dans l'Historique. Sans Android, donc testé par EssaiJeuTv.
 */
final class JeuTv {
    private JeuTv() {}
    static final String SITE = "https://mltfrdam-bot.github.io";   // seule page qui a le droit de lire
    private static final int GARDE = 60;
    private static final ArrayDeque<String> L = new ArrayDeque<>();
    private static long n = 0;

    /** corps = objet JSON déjà vérifié par LienMontre. */
    static synchronized String recevoir(String corps, long recu) {
        if (corps.length() > 4000) return "{\"ok\":false}";
        L.add("{\"n\":" + (++n) + ",\"recu\":" + recu + ",\"m\":" + corps + "}");
        if (L.size() > GARDE) L.poll();
        JeuTv.class.notifyAll();
        return "{\"ok\":true}";
    }

    /** depuis < 0 : donne seulement le numéro actuel. Sinon attend un message neuf, « attente » ms au plus. */
    static synchronized String lire(long depuis, long attente) throws InterruptedException {
        long fin = System.nanoTime() / 1000000 + attente;
        if (depuis > n) depuis = -1;   // le Journal a redémarré : on repart du numéro actuel
        while (depuis >= 0 && depuis == n) { long r = fin - System.nanoTime() / 1000000; if (r <= 0) break; JeuTv.class.wait(r); }
        StringBuilder b = new StringBuilder("{\"ok\":true,\"n\":" + n + ",\"l\":[");
        if (depuis >= 0) { long i = n - L.size(); boolean un = false; for (String x : L) if (++i > depuis) { if (un) b.append(','); b.append(x); un = true; } }
        return b.append("]}").toString();
    }

    static long depuis(String ligne1) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("^GET /jeu\\?d=([0-9]{1,15})[ &]").matcher(ligne1);
        return m.find() ? Long.parseLong(m.group(1)) : -1;
    }
    static boolean pourJeu(String ligne1) { return ligne1.matches("^(GET|POST|OPTIONS) /jeu[ ?].*"); }
    /** En-têtes qui laissent la page du jeu lire la réponse ; vide pour tout autre site et toute autre adresse du Journal. */
    static String entetes(String ligne1, String origine) {
        if (!pourJeu(ligne1) || !SITE.equals(origine)) return "";
        return "Access-Control-Allow-Origin: " + SITE + "\r\nAccess-Control-Allow-Methods: GET\r\nAccess-Control-Allow-Private-Network: true\r\nVary: Origin\r\nCache-Control: no-store\r\n";
    }
}
