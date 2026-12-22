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
        System.out.println(r);
    }
}
