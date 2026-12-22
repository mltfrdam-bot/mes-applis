package fr.mesapplis.pod2;
/** javac -d /tmp/t app/src/main/java/fr/mesapplis/pod2/Mesures.java tests/TestMesures.java && java -cp /tmp/t fr.mesapplis.pod2.TestMesures (données inventées) */
public class TestMesures {
    static void ok(boolean b, String m) { if (!b) throw new AssertionError(m); System.out.println("ok " + m); }
    static final String RSC = "00002a53-0000-1000-8000-00805f9b34fb", X = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";
    public static void main(String[] a) {
        byte[] m = {7, 0, 3, (byte) 160, 110, 0, (byte) 0xE8, 3, 0, 0};   // 3 m/s, 160, 1,10 m, 100 m
        double[] c = Mesures.course(m);
        ok(c[0] == 3 && c[1] == 160 && Math.abs(c[2] - 1.1) < 1e-9 && c[3] == 100, "course standard");
        ok(Mesures.course(new byte[]{3, 0, 3, 80}) == null, "message coupé refusé");
        ok(Mesures.traduire(RSC, m).startsWith("5:33 /km · cadence 160"), Mesures.traduire(RSC, m));
        ok(Mesures.allure(0).equals("arrêt"), "arrêt");
        ok(new Mesures().rapport().startsWith("Aucun"), "rapport vide");
        Mesures z = new Mesures();
        for (int e = 1; e <= 3; e++) for (int i = 0; i < 480; i++) z.ajouter(X, new byte[]{(byte) 0xAA, (byte) i, (byte) (e * 10), (byte) 200}, e, i * 250L);
        ok(!z.standard(), "langage privé");
        z.ajouter(RSC, m, 3, 1000); z.ajouter(RSC, m, 3, 2000); z.ajouter(RSC, new byte[0], 3, 2100);
        ok(z.standard(), "langage standard");
        String r = z.rapport();
        ok(r.contains("480 messages, 4,0 par s") && r.contains("1:0-255~") && !r.contains("3:200"), "octets qui changent");
        ok(r.length() < 3000, "rapport court : " + r.length());
        for (String o : Mesures.REVEIL) ok(Mesures.controle(Mesures.octets(o)), "somme de contrôle " + o.substring(0, 4));
        ok(Mesures.hex(Mesures.entretien(0xC7)).equalsIgnoreCase(Mesures.REVEIL[7]), "entretien C7 = ordre relevé");
        ok(Mesures.hex(Mesures.entretien(0x6B)).startsWith("B20EAE44AF02"), "entretien 6B = préfixe relevé");
        long[] v = Mesures.mouvement(Mesures.octets("DA00100200005A"));
        ok(v[0] == 528 && v[1] == 90 && Mesures.mouvement(m) == null, "message DA");
        java.util.Random al = new java.util.Random(1);
        for (int c0 : new int[]{105, 120, 165, 180}) {
            float[] w = new float[250];   // 5 s à 50 Hz : choc à chaque pas + balancement du bras (1 pas sur 2) + bruit
            for (int i = 0; i < 250; i++) { double f = 2 * Math.PI * c0 / 60 * i / 50; w[i] = (float) (9.8 + 3 * Math.sin(f) + 1.5 * Math.sin(f / 2) + Math.sin(2 * f) + 0.6 * al.nextGaussian()); }
            int q = Mesures.pas(w, 250, 50);
            ok(Math.abs(q - c0) <= 3, "pas du téléphone " + c0 + " -> " + q);
        }
        float[] calme = new float[250]; for (int i = 0; i < 250; i++) calme[i] = (float) (9.8 + 0.1 * al.nextGaussian());
        ok(Mesures.pas(calme, 250, 50) == 0, "immobile = 0 pas");
        Mesures y = new Mesures(); String K = "75f50002-e97c-43f9-9a1d-bd83438f6b99";
        for (int i = 0; i < 9; i++) { y.ajouter(K, Mesures.octets("DA0010020000" + (50 + i)), 2, i * 500L); y.ajouter(K, Mesures.octets("B2001002000050"), 2, i * 500L); }
        ok(y.utiles == 9, "réponses pas comptées"); ok(y.rapport().contains("type DA") && y.rapport().contains("type B2"), "types séparés");
        System.out.println(y.rapport());
    }
}
