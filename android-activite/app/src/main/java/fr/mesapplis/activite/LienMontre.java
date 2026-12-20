package fr.mesapplis.activite;

import android.content.Context;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/**
 * ⌚ Lien montre (essai 95, 20/12/2026) : petite « boîte aux lettres » à l'intérieur du téléphone.
 * La mini-appli de la montre Amazfit envoie ses notes à l'appli Zepp (Bluetooth), qui les poste ici :
 * http://127.0.0.1:47130/montre — adresse joignable seulement depuis ce téléphone (rien ne sort, pas d'Internet).
 * Chaque note reçue est ajoutée telle quelle dans « donnees/montre-recu.txt » (une ligne JSON par note).
 */
public class LienMontre {
    static final int PORT = 47130;
    static volatile Runnable surRecu = null;
    private static volatile ServerSocket ecoute = null;

    static File fichier(Context c) { File d = new File(c.getFilesDir(), "donnees"); d.mkdirs(); return new File(d, "montre-recu.txt"); }

    static synchronized void demarrer(final Context app) {
        if (ecoute != null) return;
        try {
            ecoute = new ServerSocket(PORT, 8, InetAddress.getByName("127.0.0.1"));
        } catch (Exception e) { Bug.note(app, "LIEN MONTRE", "Port " + PORT + " : " + e); return; }
        Thread t = new Thread(() -> {
            while (true) {
                try (Socket s = ecoute.accept()) {
                    s.setSoTimeout(8000);
                    repondre(app, s);
                } catch (Throwable e) {
                    if (ecoute == null || ecoute.isClosed()) break;
                }
            }
        }, "lien-montre");
        t.setDaemon(true);
        t.start();
    }

    private static void repondre(Context app, Socket s) throws Exception {
        java.io.InputStream in = s.getInputStream();
        java.io.ByteArrayOutputStream tete = new java.io.ByteArrayOutputStream();
        int c, fin = 0;
        while (fin < 4 && tete.size() < 8000 && (c = in.read()) >= 0) {   // en-tête jusqu'à la ligne vide (\r\n\r\n)
            tete.write(c);
            fin = (c == '\r' || c == '\n') ? fin + 1 : 0;
            if (fin == 2 && tete.toString("UTF-8").endsWith("\n\n")) break;
        }
        String[] lignes = tete.toString("UTF-8").split("\r?\n");
        String ligne1 = lignes.length > 0 ? lignes[0] : "";
        int longueur = 0;
        for (String l : lignes) if (l.toLowerCase().startsWith("content-length:")) { try { longueur = Integer.parseInt(l.substring(15).trim()); } catch (Exception ignored) {} }
        longueur = Math.max(0, Math.min(longueur, 20000));
        byte[] buf = new byte[longueur]; int lu = 0;
        while (lu < longueur) { int n = in.read(buf, lu, longueur - lu); if (n < 0) break; lu += n; }
        String corps = new String(buf, 0, lu, StandardCharsets.UTF_8).trim();
        String rep;
        if (ligne1.startsWith("POST /montre")) {
            String note = "{\"recu\":" + System.currentTimeMillis() + ",\"note\":" + (corps.startsWith("{") ? corps.replace('\n', ' ') : Json.texte(corps)) + "}\n";
            try (FileOutputStream o = new FileOutputStream(fichier(app), true)) { o.write(note.getBytes(StandardCharsets.UTF_8)); }
            Runnable r = surRecu; if (r != null) try { r.run(); } catch (Exception ignored) {}
            rep = "{\"ok\":true,\"message\":\"Reçu par le Journal\"}";
        } else {
            rep = "{\"ok\":true,\"message\":\"Journal ESSAI à l'écoute\"}";
        }
        byte[] b = rep.getBytes(StandardCharsets.UTF_8);
        OutputStream out = s.getOutputStream();
        out.write(("HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(b);
        out.flush();
    }
}
