package fr.mesapplis.activite;

import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.EOFException;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

/**
 * 🎾 Mouvement de la ceinture seconde par seconde, sur ses trois directions (22/12/2026), relu dans les mesures brutes (Brut.java).
 * Rend « s,x,y,z » à plat : seconde depuis le début, puis l'agitation (écart type, millièmes de g) sur chaque direction.
 * Sert à séparer les pas chassés des courses avant-arrière au tennis. Java simple : testé par activite/tests/test-tennis.js.
 */
final class Mouvement {
    private Mouvement() {}
    private static final int MAX_S = 6 * 3600;

    static String parSeconde(File brut) throws IOException {
        int[] n = new int[MAX_S]; double[][] som = new double[3][MAX_S], car = new double[3][MAX_S]; int der = -1;
        try (DataInputStream in = new DataInputStream(new BufferedInputStream(new FileInputStream(brut), 65536))) {
            byte[] t = new byte[16]; in.readFully(t);
            byte[] e = new byte[8]; byte[] d = new byte[6];
            while (true) {
                in.readFully(e);
                if ((e[0] & 255) != 0xAB || (e[1] & 255) != 0xCD) break;             // fichier abîmé : on garde ce qui précède
                long ms = (e[2] & 255L) | (e[3] & 255L) << 8 | (e[4] & 255L) << 16 | (e[5] & 255L) << 24; int k = (e[6] & 255) | (e[7] & 255) << 8;
                for (int i = 0; i < k; i++) {
                    in.readFully(d);
                    int s = (int) Math.max(0, (ms - (k - 1 - i) * 20L) / 1000);     // 50 mesures par seconde, la dernière à l'heure de la trame
                    if (s >= MAX_S) continue;
                    n[s]++; if (s > der) der = s;
                    for (int a = 0; a < 3; a++) { double v = (short) ((d[2 * a] & 255) | d[2 * a + 1] << 8); som[a][s] += v; car[a][s] += v * v; }
                }
            }
        } catch (EOFException fin) { /* fin normale, ou dernier bloc coupé */ }
        StringBuilder b = new StringBuilder("[");
        for (int s = 0; s <= der; s++) {
            if (n[s] < 20) continue;
            if (b.length() > 1) b.append(',');
            b.append(s);
            for (int a = 0; a < 3; a++) { double m = som[a][s] / n[s]; b.append(',').append(Math.round(Math.sqrt(Math.max(0, car[a][s] / n[s] - m * m)))); }
        }
        return b.append(']').toString();
    }
}
