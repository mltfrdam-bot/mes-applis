package fr.mesapplis.activite;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
/** java … EssaiSalon <scénario> : « T texte » (longueur lue), « N tour » (séance), « S sec frais dist » (une seconde, écrit la phrase dite). */
public class EssaiSalon {
    public static void main(String[] a) throws Exception {
        java.io.PrintStream o = new java.io.PrintStream(System.out, true, "UTF-8"); Salon s = null;
        for (String l : Files.readAllLines(Paths.get(a[0]), StandardCharsets.UTF_8)) {
            String[] x = l.split(" ");
            if (x[0].equals("T")) o.println("tour " + Salon.lireTour(l.substring(1)));
            else if (x[0].equals("N")) s = new Salon(Salon.lireTour(x[1]));
            else { String d = s.seconde(Long.parseLong(x[1]), x[2].equals("1"), Double.parseDouble(x[3])); if (d != null) o.println(x[1] + " " + d); }
        }
    }
}
