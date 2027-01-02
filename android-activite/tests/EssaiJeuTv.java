package fr.mesapplis.activite;

/** 🎮 Jeu Tennis TV : file des coups, attente, droits de lecture. */
public class EssaiJeuTv {
    static void vrai(boolean b, String t) { if (!b) throw new AssertionError(t); System.out.println("OK " + t); }
    public static void main(String[] a) throws Exception {
        vrai(JeuTv.lire(-1, 5000).equals("{\"ok\":true,\"n\":0,\"l\":[]}"), "premier appel sans attendre");
        long t = System.nanoTime(); JeuTv.lire(0, 300); vrai((System.nanoTime() - t) / 1000000 >= 290, "attend un coup");
        new Thread(() -> { try { Thread.sleep(200); } catch (InterruptedException e) { } JeuTv.recevoir("{\"k\":1}", 77); }).start();
        t = System.nanoTime(); String r = JeuTv.lire(0, 5000); long ms = (System.nanoTime() - t) / 1000000;
        vrai(r.equals("{\"ok\":true,\"n\":1,\"l\":[{\"n\":1,\"recu\":77,\"m\":{\"k\":1}}]}") && ms < 1500, "le coup arrive tout de suite");
        for (int i = 0; i < 100; i++) JeuTv.recevoir("{}", i);
        vrai(JeuTv.lire(99, 0).contains("\"n\":100,") && !JeuTv.lire(99, 0).contains("{\"n\":99,"), "seulement les nouveaux");
        vrai(JeuTv.lire(0, 0).split("\"recu\"").length - 1 == 60, "60 gardés au plus");
        vrai(JeuTv.lire(500, 5000).endsWith("\"l\":[]}"), "Journal redémarré : repart sans attendre");
        vrai(JeuTv.depuis("GET /jeu?d=12 HTTP/1.1") == 12 && JeuTv.depuis("GET /jeu HTTP/1.1") == -1 && JeuTv.depuis("GET /jeu?d=x HTTP/1.1") == -1, "numéro lu");
        vrai(!JeuTv.entetes("GET /jeu HTTP/1.1", JeuTv.SITE).isEmpty() && JeuTv.entetes("GET /jeu HTTP/1.1", "https://autre.fr").isEmpty() && JeuTv.entetes("GET /etat HTTP/1.1", JeuTv.SITE).isEmpty() && JeuTv.entetes("GET /favoris?x=/jeu HTTP/1.1", JeuTv.SITE).isEmpty(), "le jeu ne lit que /jeu, les autres sites rien");
    }
}
