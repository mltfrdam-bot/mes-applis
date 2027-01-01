package fr.mesapplis.activite;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Rejoue un scénario du Pod. java … EssaiPod <scénario> <fichier> <sortie.json> (activite/tests/test-pod.js).
    N <début> · D <t> <hex> · L <t> <0/1> · B <t> <pc> · K <t> (appli tuée puis relancée) · E <t> (état) · F <t> (fin) · V <hex> (lire) */
public class EssaiPod {
    public static void main(String[] a) throws Exception {
        File f = new File(a[1]); f.delete();
        Pod p = null; long d = 0; String resume = "null"; StringBuilder etats = new StringBuilder("["), lus = new StringBuilder("[");
        for (String l : Files.readAllLines(new File(a[0]).toPath())) {
            String[] x = l.split(" ");
            switch (x[0]) {
                case "N": d = Long.parseLong(x[1]); p = Pod.ouvrir(f, d, d); break;
                case "D": p.message(Pod.octets(x[2]), d + Long.parseLong(x[1])); p.tic(d + Long.parseLong(x[1])); break;
                case "L": p.lien(x[2].equals("1"), d + Long.parseLong(x[1])); break;
                case "B": p.batterie(Integer.parseInt(x[2]), d + Long.parseLong(x[1])); break;
                case "T": p.tour(Double.parseDouble(x[1])); break;
                case "K": p = Pod.ouvrir(f, d, d + Long.parseLong(x[1])); break;
                case "E": p.tic(d + Long.parseLong(x[1])); etats.append(etats.length() > 1 ? "," : "").append("{").append(p.etatJson(d + Long.parseLong(x[1]))).append("}"); break;
                case "V": { long[] v = Pod.lire(Pod.octets(x[1])); lus.append(lus.length() > 1 ? "," : "").append(v == null ? "null" : "[" + v[0] + "," + v[1] + "," + v[2] + "]"); break; }
                case "F": resume = p.resumeJson(d + Long.parseLong(x[1]), "relié"); p.fermer(); break;
                default: break;
            }
        }
        boolean ordres = true; for (String o : Pod.REVEIL) ordres &= Pod.juste(Pod.octets(o));
        ordres &= Pod.hex(Pod.entretien(0xC7)).equalsIgnoreCase(Pod.REVEIL[7]) && Pod.juste(Pod.entretien(0xFF));
        Files.write(new File(a[2]).toPath(), ("{\"ordres\":" + ordres + ",\"lus\":" + lus + "],\"etats\":" + etats + "],\"resume\":" + resume + "}").getBytes(StandardCharsets.UTF_8));
        System.out.println("OK");
    }
}
