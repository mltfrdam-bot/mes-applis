package fr.mesapplis.activite;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 👟 COROS Pod 2 (22/12/2026) : langage du Pod et mesures d'une séance. Une source à part : ne change ni le GPS ni le fantôme.
 *
 * Langage déchiffré avec l'essai n° 2 (android-pod2), réveil relevé sur https://github.com/cagnulein/qdomyos-zwift/issues/6270.
 * Messages de 20 octets : type, somme des octets 2 à 19, puis les données. Type DA :
 *   octets 2-5 distance en cm ; 12 bits vitesse en cm/s (octet 6 + 4 bits bas de l'octet 7) ; 12 bits cadence en pas/min (le reste).
 * Au-dessus de 255 cm/s (6:32 /km), les 4 bits de plus sont SUPPOSÉS : on garde de quoi le vérifier (compteur contre vitesse × temps).
 * Type D8 (essai n° 3, 02/01/2027 dans le Journal) : octets 17-19, divisés par 64 = pression en Pa. Sert seulement au dénivelé.
 *
 * Tout est écrit au fur et à mesure dans « enregistrements/pod-<début>.txt » (temps en ms depuis le début de la séance) :
 *   G <début>   ·   D <t> <message en hexadécimal>   ·   L <t> <1 = relié, 0 = coupé>   ·   B <t> <batterie %>   ·   R <t> (appli relancée)   ·   T <mètres> (🏠 longueur d'un tour)
 * Java simple (rien d'Android) : testé par activite/tests/test-pod.js.
 */
final class Pod {
    static final String[] REVEIL = {
        "b3213dfa591800007df74c6e50ffde3eba1e08",
        "b266ae44af0400000000c100", "b267ae44af0400000000c200", "b268ae44af0400000000c300",
        "b269ae44af0400000000c400", "b26aae44af0400000000c500",
        "b268ae44af0000000000c601", "b26aae44af0200000000c700"};
    static final int PREMIER_ENTRETIEN = 0xC8;
    private static final int PAS = 5;
    private static final double V_MAX = 9;               // m/s : au-delà, le compteur a sauté

    // ---------- Langage ----------
    static byte[] octets(String hex) {
        byte[] b = new byte[hex.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        return b;
    }
    static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format(Locale.ROOT, "%02X", x & 255)); return s.toString(); }
    private static byte somme(byte[] b) { int s = 0; for (int i = 2; i < b.length; i++) s += b[i]; return (byte) s; }
    static boolean juste(byte[] b) { return b != null && b.length > 2 && b[1] == somme(b); }

    /** Ordre d'entretien (toutes les 1,1 s) : le dernier ordre du réveil, avec le numéro suivant. */
    static byte[] entretien(int numero) {
        byte[] b = octets("b200ae44af02000000000000");
        b[10] = (byte) numero; b[1] = somme(b);
        return b;
    }

    /** {distance cm, vitesse cm/s, cadence pas/min}, ou null si ce n'est pas un message de course juste. */
    static long[] lire(byte[] b) {
        if (b == null || b.length < 9 || (b[0] & 255) != 0xDA || !juste(b)) return null;
        long d = 0; for (int i = 5; i >= 2; i--) d = d << 8 | (b[i] & 255);
        int x = b[6] & 255, y = b[7] & 255, z = b[8] & 255;
        return new long[]{d, x | (y & 15) << 8, y >> 4 | z << 4};
    }

    /** Pression en Pa d'un message D8 juste, -1 sinon. */
    static double pression(byte[] b) {
        if (b == null || b.length < 20 || (b[0] & 255) != 0xD8 || !juste(b)) return -1;
        double p = ((b[17] & 255) | (b[18] & 255) << 8 | (b[19] & 255) << 16) / 64.0;
        return p > 50000 && p < 110000 ? p : -1;
    }

    // ---------- ⛰️ Altitude : variations du baromètre seulement (le départ vient du GPS, dans la page) ----------
    private static final int IGNORER = 5;                // premiers messages après chaque liaison : parfois une vieille pression
    private static final double SEUIL = 2, LONGUEUR = 50;
    private final List<Integer> alts = new ArrayList<>();                             // toutes les 5 s : décimètres depuis la première pression ; MIN_VALUE = rien
    private final java.util.ArrayDeque<double[]> lisse = new java.util.ArrayDeque<>(), route = new java.util.ArrayDeque<>();   // {t, z} sur 10 s ; {distance, z} sur ~50 m
    private int ignorer = IGNORER, nAlt = 0, sautsAlt = 0, sens = 0;
    private double p0 = 0, zPrec = 0, decal = 0, binSom = 0, zl = 0, base = 0, ext = 0, bas = 0, haut = 0, montee = 0, descente = 0;
    private int binN = 0;
    private long tAlt = -1, sautT = -1;

    /** 1 Pa = 8,6 cm au niveau de la mer, un peu plus en montagne. */
    private double hauteur(double p) { return 8714 * Math.log(p0 / p); }

    private void altitude(byte[] b, long horloge) {
        double p = pression(b);
        long t = horloge - debut;
        if (p < 0 || t < 0 || t < tAlt) return;
        ecrire("D " + t + " " + hex(b));
        if (ignorer > 0) { ignorer--; return; }
        avancer(t);
        if (p0 == 0) p0 = p;
        double z = hauteur(p) + decal, dt = tAlt < 0 ? 0 : (t - tAlt) / 1000.0;
        if (tAlt >= 0 && Math.abs(z - zPrec) > 1.5 * dt + 1.5) {                       // plus vite qu'un coureur : saut, pas une côte
            if (sautT < 0) sautT = t;
            if (t - sautT < 8000) return;
            decal += zPrec - z; z = zPrec; sautsAlt++;                                   // le saut dure : on continue à la nouvelle pression, sans le compter
        }
        sautT = -1; zPrec = z; tAlt = t; nAlt++;
        binSom += z; binN++;
        lisse.addLast(new double[]{t, z});
        while (lisse.peekFirst()[0] < t - 10000) lisse.removeFirst();
        double s = 0; for (double[] x : lisse) s += x[1];
        zl = s / lisse.size();
        denivele(zl);
        route.addLast(new double[]{dist, zl});
        while (route.size() > 1) { double[] un = route.pollFirst(); if (route.peekFirst()[0] > dist - LONGUEUR) { route.addFirst(un); break; } }
    }

    /** Dénivelé compté de creux en bosse, à partir de 2 m. */
    private void denivele(double z) {
        if (nAlt == 1) { bas = haut = z; return; }
        if (sens == 0) { bas = Math.min(bas, z); haut = Math.max(haut, z); if (z - bas >= SEUIL) { sens = 1; base = bas; ext = z; } else if (haut - z >= SEUIL) { sens = -1; base = haut; ext = z; } }
        else if ((z - ext) * sens > 0) ext = z;
        else if ((ext - z) * sens >= SEUIL) { if (sens > 0) montee += ext - base; else descente += base - ext; sens = -sens; base = ext; ext = z; }
    }
    private double dplus() { return montee + (sens > 0 ? ext - base : 0); }

    private String altJson(long t) {
        boolean ok = tAlt >= 0 && t - tAlt < 8000;
        double d = route.isEmpty() ? 0 : dist - route.peekFirst()[0];
        return ",\"baro\":" + ok + (nAlt > 0 ? ",\"dplus\":" + Math.round(dplus()) + (ok && d >= 40 && vit > 0.3 ? ",\"pente\":" + String.format(Locale.ROOT, "%.1f", (zl - route.peekFirst()[1]) / d * 100) : "") : "");
    }

    // ---------- Mesures d'une séance ----------
    final long debut;
    private final File fichier;
    private Writer journal;
    private boolean relit = false, relie = false;
    private long compteur = -1, tMsg = -1, coupeT = -1;
    private int n = 0, premier = -1, dernier = -1, coupures = 0, reprises = 0, batterie = -1, sauts = 0, vPrec = 0;
    private double dist = 0, pas = 0, perdu = 0, vit = 0, rapC = 0, rapV = 0, tMarche = 0;
    private double tour = 0;                             // 🏠 course au salon : longueur d'un tour (m), 0 sinon
    private int cad = 0, vitMax = 0, nRapides = 0;
    private final List<Integer> prof = new ArrayList<>(), cads = new ArrayList<>();   // toutes les 5 s : distance (m), cadence
    private final List<String> exemples = new ArrayList<>();                          // 3 messages rapides bruts, pour vérifier le déchiffrage

    private Pod(File f, long debut) { fichier = f; this.debut = debut; }

    static File fichierDe(File dossierEnregistrements, long debut) { return new File(dossierEnregistrements, "pod-" + debut + ".txt"); }

    /** Séance neuve, ou suite de celle déjà commencée si le fichier existe (appli relancée). */
    static Pod ouvrir(File fichier, long debut, long maintenant) throws IOException {
        Pod p = relire(fichier);
        boolean suite = p != null && p.debut == debut;
        if (!suite) p = new Pod(fichier, debut);
        File d = fichier.getParentFile();
        if (d != null && !d.exists()) d.mkdirs();
        p.journal = new BufferedWriter(new OutputStreamWriter(new FileOutputStream(fichier, suite), StandardCharsets.UTF_8));
        if (suite) { p.ecrire(""); p.reprises++; p.ecrire("R " + (maintenant - debut)); p.lien(false, maintenant); } else p.ecrire("G " + debut);
        return p;
    }

    static Pod relire(File fichier) {
        if (!fichier.exists() || fichier.length() == 0) return null;
        Pod p = null;
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(fichier), StandardCharsets.UTF_8))) {
            String ligne;
            while ((ligne = r.readLine()) != null) {
                String[] x = ligne.trim().split(" ");
                try {
                    if (x[0].equals("G") && p == null) { p = new Pod(fichier, Long.parseLong(x[1])); p.relit = true; }
                    else if (p == null || x.length < 2) continue;
                    else if (x[0].equals("D") && x.length == 3) p.message(octets(x[2]), p.debut + Long.parseLong(x[1]));
                    else if (x[0].equals("L") && x.length == 3) p.lien(x[2].equals("1"), p.debut + Long.parseLong(x[1]));
                    else if (x[0].equals("B") && x.length == 3) p.batterie = Integer.parseInt(x[2]);
                    else if (x[0].equals("T")) p.tour = Double.parseDouble(x[1]);
                    else if (x[0].equals("R")) p.reprises++;
                } catch (RuntimeException abimee) { /* ligne coupée par la fermeture */ }
            }
        } catch (IOException e) { return p; }
        if (p != null) p.relit = false;
        return p;
    }

    /** Les mesures de course entre deux instants (ms depuis le début de la séance) : [[t, distance cm, vitesse cm/s, cadence]…]. */
    static String mesures(File fichier, long de, long a) {
        StringBuilder s = new StringBuilder("[");
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(fichier), StandardCharsets.UTF_8))) {
            String ligne;
            while ((ligne = r.readLine()) != null) {
                if (!ligne.startsWith("D ")) continue;
                String[] x = ligne.trim().split(" ");
                try {
                    if (x.length != 3) continue;
                    long t = Long.parseLong(x[1]); if (t < de || t > a) continue;
                    long[] v = lire(octets(x[2])); if (v == null) continue;
                    if (s.length() > 1) s.append(',');
                    s.append('[').append(t).append(',').append(v[0]).append(',').append(v[1]).append(',').append(v[2]).append(']');
                } catch (RuntimeException abimee) { /* ligne coupée par la fermeture */ }
            }
        } catch (IOException e) { return "[]"; }
        return s.append(']').toString();
    }

    private void ecrire(String l) {
        if (journal == null || relit) return;
        try { journal.write(l); journal.write('\n'); journal.flush(); } catch (IOException ignored) {}
    }

    private void avancer(long t) {
        while ((long) prof.size() * PAS * 1000 <= t && prof.size() < 20000) { prof.add((int) Math.round(dist)); cads.add(cad); alts.add(binN > 0 ? (int) Math.round(binSom / binN * 10) : Integer.MIN_VALUE); binSom = 0; binN = 0; }
    }

    /** Un message du Pod. Vrai si c'est une mesure de course. */
    synchronized boolean message(byte[] b, long horloge) {
        if (b != null && b.length > 0 && (b[0] & 255) == 0xD8) { altitude(b, horloge); return false; }
        long[] v = lire(b);
        long t = horloge - debut;
        if (v == null || t < 0 || t < tMsg) return false;
        ecrire("D " + t + " " + hex(b));
        relie = true;
        avancer(t);
        double dt = tMsg < 0 ? 0 : (t - tMsg) / 1000.0;
        if (compteur >= 0) {
            double d = (v[0] - compteur) / 100.0;
            if (d >= 0 && d <= V_MAX * dt + 5) {        // le Pod continue de compter pendant une coupure : rien n'est perdu
                dist += d;
                if (dt < 4 && v[1] > 255 && vPrec > 255) { rapC += d; rapV += dt * (v[1] + vPrec) / 200.0; }
            } else sauts++;                              // compteur remis à zéro (Pod éteint puis rallumé)
        } else { premier = (int) (t / 1000); }
        if (dt > 0 && dt < 4 && v[2] > 0) { pas += v[2] * dt / 60; tMarche += dt; }
        compteur = v[0]; tMsg = t; vPrec = (int) v[1];
        vit = v[1] / 100.0; cad = (int) v[2]; vitMax = Math.max(vitMax, vPrec);
        dernier = (int) (t / 1000); n++;
        if (vPrec > 255 && nRapides++ % 60 == 0 && exemples.size() < 3) exemples.add(hex(b));
        return true;
    }

    synchronized void lien(boolean oui, long horloge) {
        if (oui == relie) return;
        relie = oui;
        if (oui) ignorer = IGNORER;
        long t = Math.max(0, horloge - debut);
        ecrire("L " + t + " " + (oui ? 1 : 0));
        if (!oui) { if (n > 0) { coupures++; coupeT = t; } cad = 0; vit = 0; }
        else if (coupeT >= 0) { perdu += (t - coupeT) / 1000.0; coupeT = -1; }
    }

    synchronized void batterie(int pc, long horloge) { if (pc < 0 || pc > 100) return; batterie = pc; ecrire("B " + (horloge - debut) + " " + pc); }

    /** 🏠 Course au salon : la longueur du tour reste avec la séance, même si le réglage change après. */
    synchronized void tour(double m) { if (m == tour) return; tour = m; ecrire("T " + d2(m)); }
    synchronized double distance() { return dist; }
    synchronized double vitesse() { return vit; }

    synchronized void tic(long horloge) { long t = horloge - debut; if (tMsg >= 0 && t - tMsg > 4000) { cad = 0; vit = 0; } avancer(t); }
    synchronized boolean frais(long horloge) { return tMsg >= 0 && horloge - debut - tMsg < 4000; }
    synchronized boolean vide() { return n == 0; }

    private static String d2(double v) { return String.format(Locale.ROOT, "%.2f", v); }

    synchronized String etatJson(long horloge) {
        boolean ok = tMsg >= 0 && horloge - debut - tMsg < 4000;
        return "\"ok\":" + ok + ",\"n\":" + n + ",\"vit\":" + d2(ok ? vit : 0) + ",\"cad\":" + (ok ? cad : 0) + ",\"dist\":" + Math.round(dist) + ",\"pas\":" + Math.round(pas)
                + ",\"foulee\":" + (ok && cad > 0 && vit > 0 ? d2(vit * 60 / cad) : "null") + ",\"bat\":" + (batterie < 0 ? "null" : String.valueOf(batterie)) + (tour > 0 ? ",\"tour\":" + d2(tour) : "") + altJson(horloge - debut);
    }

    /** Fin de séance : résumé rangé dans l'enregistrement, à côté du GPS. texte = dernier état de la liaison. */
    synchronized String resumeJson(long horloge, String texte) {
        long t = Math.max(0, horloge - debut);
        avancer(t);
        StringBuilder s = new StringBuilder(prof.size() * 9 + 400);
        s.append("{\"n\":").append(n).append(",\"etat\":").append(Json.texte(texte)).append(",\"dist\":").append(Math.round(dist)).append(",\"premier\":").append(premier).append(",\"dernier\":").append(dernier)
         .append(",\"duree\":").append(t / 1000).append(",\"cadMoy\":").append(tMarche > 0 ? Math.round(pas * 60 / tMarche) : 0).append(",\"pasN\":").append(Math.round(pas))
         .append(",\"vitMax\":").append(vitMax).append(",\"coupures\":").append(coupures).append(",\"perdu\":").append(Math.round(perdu)).append(",\"sauts\":").append(sauts)
         .append(",\"reprises\":").append(reprises).append(",\"bat\":").append(batterie < 0 ? "null" : String.valueOf(batterie))
         .append(",\"rapide\":{\"n\":").append(nRapides).append(",\"compteur\":").append(Math.round(rapC)).append(",\"vitesse\":").append(Math.round(rapV)).append(",\"ex\":[");
        for (int i = 0; i < exemples.size(); i++) { if (i > 0) s.append(','); s.append('"').append(exemples.get(i)).append('"'); }
        s.append("]},\"fichier\":").append(Json.texte(fichier.getName())).append(",\"pas\":").append(PAS);
        if (tour > 0) s.append(",\"tour\":").append(d2(tour));
        if (n > 0) {
            s.append(",\"prof\":["); for (int i = 0; i < prof.size(); i++) { if (i > 0) s.append(','); s.append(prof.get(i)); }
            s.append("],\"cad\":["); for (int i = 0; i < cads.size(); i++) { if (i > 0) s.append(','); s.append(cads.get(i)); }
            s.append(']');
            if (nAlt > 0) {
                s.append(",\"sautsAlt\":").append(sautsAlt).append(",\"alt\":[");
                for (int i = 0; i < alts.size(); i++) { if (i > 0) s.append(','); if (alts.get(i) == Integer.MIN_VALUE) s.append("null"); else s.append(alts.get(i)); }
                s.append(']');
            }
        }
        return s.append('}').toString();
    }

    synchronized void fermer() { try { if (journal != null) journal.close(); } catch (IOException ignored) {} journal = null; if (n == 0) { try { fichier.delete(); } catch (Exception ignored) {} } }
}
