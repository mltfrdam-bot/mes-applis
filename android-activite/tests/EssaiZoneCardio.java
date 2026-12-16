package fr.mesapplis.activite;

/** Entrée : bas haut delai, puis « fc x secondes » ; sortie : « seconde:annonce » pour chaque annonce. */
public class EssaiZoneCardio {
    public static void main(String[] a) {
        ZoneCardio z = new ZoneCardio(); z.regler(true, Integer.parseInt(a[0]), Integer.parseInt(a[1]), Integer.parseInt(a[2]));
        StringBuilder s = new StringBuilder(); int t = 0;
        for (int i = 3; i < a.length; i++) {
            if (a[i].equals("R")) { z.repartir(); continue; }
            String[] p = a[i].split("x"); int fc = Integer.parseInt(p[0]), n = Integer.parseInt(p[1]);
            for (int k = 0; k < n; k++, t++) { int r = z.seconde(fc, t * 1000L); if (r != 0) s.append(s.length() > 0 ? " " : "").append(t).append(':').append(r); }
        }
        System.out.println(s);
    }
}
