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
                try {
                    final Socket s = ecoute.accept();   // un fil par demande : une annonce qui démarre (jusqu'à 7 s) ne bloque plus l'état de la séance
                    Thread f = new Thread(() -> { try (Socket x = s) { x.setSoTimeout(8000); repondre(app, x); } catch (Throwable ignored) {} }, "lien-montre-demande");
                    f.setDaemon(true); f.start();
                } catch (Throwable e) {
                    if (ecoute == null || ecoute.isClosed()) break;
                }
            }
        }, "lien-montre");
        t.setDaemon(true);
        t.start();
    }

    /** Ligne ajoutée par le téléphone au relevé de la montre (reprise dans « 📋 Tout pour Claude »). */
    static void noterReleve(Context app, String texte) {
        synchronized (LienMontre.class) {
            try (FileOutputStream o = new FileOutputStream(fichier(app), true)) {
                long t = System.currentTimeMillis();
                o.write((new org.json.JSONObject().put("recu", t).put("note", new org.json.JSONObject().put("id", "tel-" + t).put("t", t).put("type", "sonde").put("texte", texte)).toString() + "\n").getBytes(StandardCharsets.UTF_8));
            } catch (Exception ignored) {}
        }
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
        int longueur = 0; String origine = "";
        for (String l : lignes) if (l.toLowerCase().startsWith("origin:")) origine = l.substring(7).trim();
        for (String l : lignes) if (l.toLowerCase().startsWith("content-length:")) { try { longueur = Integer.parseInt(l.substring(15).trim()); } catch (Exception ignored) {} }
        longueur = Math.max(0, Math.min(longueur, 400000));   // ⌚ 1.3.0 : une sortie de la montre (2 h ≈ 15 ko)
        byte[] buf = new byte[longueur]; int lu = 0;
        while (lu < longueur) { int n = in.read(buf, lu, longueur - lu); if (n < 0) break; lu += n; }
        String corps = new String(buf, 0, lu, StandardCharsets.UTF_8).trim();
        String rep;
        if (JeuTv.pourJeu(ligne1)) {   // 🎮 jeu Tennis TV : coups de la montre, en mémoire seulement
            if (ligne1.startsWith("POST")) { String m; try { m = new org.json.JSONObject(corps).toString(); } catch (Exception e) { m = null; } rep = m == null ? "{\"ok\":false}" : JeuTv.recevoir(m, System.currentTimeMillis()); }
            else rep = ligne1.startsWith("GET") ? JeuTv.lire(JeuTv.depuis(ligne1), 5000) : "{}";
        } else if (ligne1.startsWith("POST /montre") && (corps.contains("\"type\":\"coup\"") || corps.contains("\"type\":\"coupL\""))) {   // 🎾 enregistreur de coups : gros paquets, gardés à part
            rep = EnregCoups.recevoir(app, corps);
            if (corps.contains("\"type\":\"coupL\"")) { ServiceSeance.montreContact(EnregCoups.plusRecente(corps)); ServiceSeance.montreDelaiCourt(corps.contains("\"mini\":1")); if (EnregCoups.finie(corps)) ServiceSeance.montreFinie(); }   // ⌚ essai 135 : la montre compte dans cette séance
        } else if (ligne1.startsWith("POST /montre")) {
            org.json.JSONArray recusTest = new org.json.JSONArray();   // 🧪 notes du Test montre : confirmées à la montre, jamais rangées
            String vrai = sansTest(corps, recusTest);
            if (vrai == null) rep = "{\"ok\":true,\"recus\":" + recusTest + ",\"message\":\"Test\"}";
            else {
                synchronized (LienMontre.class) {
                    String note = "{\"recu\":" + System.currentTimeMillis() + ",\"note\":" + (vrai.startsWith("{") ? vrai.replace('\n', ' ') : Json.texte(vrai)) + "}\n";
                    try (FileOutputStream o = new FileOutputStream(fichier(app), true)) { o.write(note.getBytes(StandardCharsets.UTF_8)); }
                    rep = ranger(app, vrai);
                }
                if (recusTest.length() > 0) try { org.json.JSONObject o = new org.json.JSONObject(rep); org.json.JSONArray t = o.optJSONArray("recus"); if (t == null) t = new org.json.JSONArray(); for (int i = 0; i < recusTest.length(); i++) t.put(recusTest.get(i)); rep = o.put("recus", t).toString(); } catch (Exception ignored) {}
                Runnable r = surRecu; if (r != null) try { r.run(); } catch (Exception ignored) {}
            }
        } else if (ligne1.startsWith("POST /reps")) {   // 🏋️ répétitions comptées au poignet
            rep = EnregReps.recevoir(app, corps);
        } else if (ligne1.startsWith("GET /coups")) {
            rep = EnregCoups.etatMontre(app);
        } else if (ligne1.startsWith("GET /favoris")) {
            rep = favoris(app);
        } else if (ligne1.startsWith("GET /action")) {   // ⌚ 2.0.0 : « dire » (annonce, musique en pause) ou « note » (dictée de séance sur le téléphone)
            rep = action(app, ligne1);
        } else if (ligne1.startsWith("GET /musique")) {   // ⌚ 1.4.0 : écran Musique de la montre
            java.util.regex.Matcher mc = java.util.regex.Pattern.compile("[?&]c=([a-z]+)").matcher(ligne1);
            String cmd = mc.find() ? mc.group(1) : "etat"; rep = Musique.commande(app, cmd);
            if (!cmd.equals("etat")) TestMontre.evt("musique", rep.startsWith("{\"ok\":true") ? 1 : 0, cmd + " → " + (rep.contains("\"joue\":true") ? "lecture" : "pas de lecture") + rep.replaceAll(".*\"vol\":(\\d+),\"max\":(\\d+).*", ", volume $1/$2"));
        } else if (ligne1.startsWith("GET /fantome")) {
            rep = ServiceSeance.fantomeMontre(app);
        } else if (ligne1.startsWith("GET /etat")) {
            rep = TestMontre.actif() ? TestMontre.etat() : EnregReps.avecReps(avecFantomeEnvoye(app, ServiceSeance.etatMontre()));
            EnregReps.demande(); ServiceSeance.montreContact(0); if (ligne1.startsWith("GET /etat?j=1")) ServiceSeance.montreCourse();
        } else {
            rep = "{\"ok\":true,\"message\":\"Journal ESSAI à l'écoute\"}";
        }
        byte[] b = rep.getBytes(StandardCharsets.UTF_8);
        OutputStream out = s.getOutputStream();
        out.write(("HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + b.length + "\r\n" + JeuTv.entetes(ligne1, origine) + "Connection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(b);
        out.flush();
    }

    /**
     * ⌚ Mini-appli « Noter » (essai 97) : chaque note de la montre va dans le carnet comme un appui sur l'accueil (RappelEau.noter),
     * avec « ⌚ Montre » en note. La montre renvoie ce qui n'a pas été confirmé : les identifiants déjà reçus sont ignorés (pas de double).
     * Corps : {notes:[{id, t, type:"eau", ml} | {id, t, type:"fav", fid, nom, q}]} ; ancien essai : {quoi:"eau", cl, t}.
     */
    static synchronized String ranger(Context app, String corps) {
        org.json.JSONArray recus = new org.json.JSONArray();
        try {
            org.json.JSONObject o = new org.json.JSONObject(corps);
            org.json.JSONArray l = o.optJSONArray("notes");
            if (l == null) { l = new org.json.JSONArray(); l.put(o); }
            android.content.SharedPreferences p = RappelEau.prefs(app);
            org.json.JSONArray vus = new org.json.JSONArray(p.getString("montreIds", "[]"));
            java.util.Set<String> deja = new java.util.HashSet<>();
            for (int i = 0; i < vus.length(); i++) deja.add(vus.optString(i));
            for (int i = 0; i < l.length(); i++) {
                org.json.JSONObject n = l.optJSONObject(i); if (n == null) continue;
                String id = n.optString("id", "t" + n.optLong("t", 0));
                if (deja.contains(id)) { recus.put(id); continue; }
                long ts = n.optLong("t", System.currentTimeMillis());
                org.json.JSONObject x = new org.json.JSONObject().put("ts", ts).put("note", "⌚ Montre");
                String type = n.optString("type", n.optString("quoi", "eau"));
                if (type.equals("annuler")) {   // ↩ essai 104 : annule une prise de la montre (encore en attente → retirée ; déjà rangée → le carnet la supprime)
                    long ref = n.optLong("ref", 0); String quoi = n.optString("k");
                    if (ref > 0 && (quoi.equals("poids") || quoi.equals("tension"))) {   // 🩺 Noter 1.6.0 : mesure annulée ; déjà rangée → le carnet retire celle-là seulement
                        if (!RappelEau.annulerNote(app, ref)) {
                            java.util.Date d = new java.util.Date(ref);
                            org.json.JSONObject s = new org.json.JSONObject().put("ts", System.currentTimeMillis()).put("ancDate", new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.ROOT).format(d)).put("ancHeure", new java.text.SimpleDateFormat("HH:mm", java.util.Locale.ROOT).format(d));
                            if (quoi.equals("poids")) s.put("type", "poidsSuppr").put("kg", n.optDouble("kg", 0)); else s.put("type", "tensionSuppr").put("ancSys", n.optInt("sys", 0)).put("ancDia", n.optInt("dia", 0));
                            if (!RappelEau.noter(app, s.toString())) continue;
                        }
                    } else if (ref > 0) {
                        if (!RappelEau.annulerNote(app, ref)) RappelEau.noter(app, new org.json.JSONObject().put("ts", System.currentTimeMillis()).put("type", "suppr").put("ref", ref).toString());
                        ServiceSeance.evtMontre(new org.json.JSONObject().put("ts", System.currentTimeMillis()).put("k", "annul").put("ref", ref));
                    }
                    recus.put(id); deja.add(id); vus.put(id); continue;
                }
                if (type.equals("poids") || type.equals("tension")) {   // 🩺 Noter 1.6.0 : même rangement que la saisie sur le téléphone
                    x.put("type", type); boolean bon;
                    if (type.equals("poids")) { double kg = Math.round(n.optDouble("kg", 0) * 10) / 10.0; bon = kg >= 25 && kg <= 250; x.put("kg", kg); }
                    else { int sys = n.optInt("sys", 0), dia = n.optInt("dia", 0), pouls = n.optInt("pouls", 0); bon = sys >= 60 && sys <= 260 && dia >= 30 && dia < sys; x.put("sys", sys).put("dia", dia); if (pouls > 0) x.put("pouls", pouls); }
                    if (!bon || RappelEau.noter(app, x.toString())) { recus.put(id); deja.add(id); vus.put(id); }   // valeur impossible : confirmée (pas de renvoi sans fin), jamais rangée
                    continue;
                }
                if (type.equals("ressenti")) {   // ⌚ mini-appli 1.4.0 : difficulté d'une série ou effort de la séance → gardé jusqu'à ce que la page le range
                    if (garderRessenti(app, n, id, ts)) { recus.put(id); deja.add(id); vus.put(id); }
                    continue;
                }
                if (type.equals("sensation")) {   // ⌚ 2.0.0 : ressenti touché sur la montre → note de la séance en cours (comme une note dictée)
                    try { ServiceSeance.evtMontre(new org.json.JSONObject().put("ts", ts).put("k", "vnote").put("t", "Sensation : " + n.optString("lib", "?")).put("ctx", "⌚ montre")); } catch (Exception ignored) {}
                    recus.put(id); deja.add(id); vus.put(id); continue;
                }
                if (type.equals("fantRecu")) {   // ⌚ 1.3.1 : la montre a gardé le fantôme → bouton « ⌚ Reçu ✅ » dans le Journal
                    try (FileOutputStream fo = new FileOutputStream(new File(ServiceSeance.dossierDonnees(app), "fantome-montre-recu.txt"))) { fo.write(String.valueOf(n.optLong("ref", 0)).getBytes(StandardCharsets.UTF_8)); }
                    recus.put(id); deja.add(id); vus.put(id); continue;
                }
                if (type.equals("sortie")) {   // ⌚ 1.3.0 : sortie enregistrée par la montre → enregistrement « rec-<début>.json » (rangé dans l'Historique par la page)
                    if (rangerSortie(app, n)) { recus.put(id); deja.add(id); vus.put(id); }
                    continue;
                }
                if (type.equals("clavier") || type.equals("sonde")) { recus.put(id); deja.add(id); vus.put(id); continue; }   // 🚲 essai 106 : « sonde » = relevé de l'extension vélo, gardé seulement dans montre-recu.txt
                if (type.equals("ravito")) {   // ⌚ essai 100 : raisins, cacahuètes (seulement pendant une séance)
                    String k = n.optString("k"); if (!k.equals("raisins") && !k.equals("cacahuetes")) continue;
                    if (ServiceSeance.grignoterMontre(k, n.optDouble("q", 0), n.optInt("n", 0), ts)) { recus.put(id); deja.add(id); vus.put(id); continue; }
                    x.put("type", k).put("g", n.optDouble("q", 0)).put("n", n.optInt("n", 0)); if (RappelEau.noter(app, x.toString())) { recus.put(id); deja.add(id); vus.put(id); } continue;
                }
                if (type.equals("pt") || type.equals("ptx") || type.equals("match")) {   // ⌚ essai 100 : score point par point ; sans séance, rien à ranger (gardé comme reçu)
                    org.json.JSONObject ev = new org.json.JSONObject().put("ts", ts).put("k", type);
                    if (type.equals("pt")) ev.put("qui", n.optInt("qui", 0)).put("c", n.optString("c", ""));
                    ServiceSeance.evtMontre(ev);
                    recus.put(id); deja.add(id); vus.put(id); continue;
                }
                if (type.equals("boisson")) {   // ⌚ écran sport (essai 99) : dans la séance en cours, sinon simple eau au carnet
                    int ml = n.optInt("ml", 0); if (ml <= 0) continue;
                    if (ServiceSeance.boireMontre(n.optString("k", "eau"), ml, ts)) { recus.put(id); deja.add(id); vus.put(id); continue; }
                    x = ServiceSeance.boissonHorsSeance(app, n.optString("k", "eau"), ml, ts);
                } else if (type.equals("eau")) { int ml = n.has("ml") ? n.optInt("ml") : (int) Math.round(n.optDouble("cl", 0) * 10); if (ml <= 0) continue; x.put("type", "eau").put("ml", ml); }
                else if (type.equals("fav")) x.put("type", "fav").put("fid", n.optString("fid")).put("nom", n.optString("nom")).put("q", n.optDouble("q", 1));
                else continue;
                if (RappelEau.noter(app, x.toString())) { recus.put(id); deja.add(id); vus.put(id); }
            }
            org.json.JSONArray garde = new org.json.JSONArray();
            for (int i = Math.max(0, vus.length() - 300); i < vus.length(); i++) garde.put(vus.optString(i));
            p.edit().putString("montreIds", garde.toString()).apply();
            return new org.json.JSONObject().put("ok", true).put("recus", recus).put("message", "Reçu par le Journal").toString();
        } catch (Exception e) {
            return "{\"ok\":false,\"err\":" + Json.texte(String.valueOf(e.getMessage())) + ",\"recus\":" + recus + "}";
        }
    }

    // ---------- ⌚ ressentis de la montre, en attente d'être rangés par la page ----------
    static org.json.JSONArray ressentis(Context app) { try { return new org.json.JSONArray(app.getSharedPreferences("reglages", Context.MODE_PRIVATE).getString("montreRessentis", "[]")); } catch (Exception e) { return new org.json.JSONArray(); } }
    private static boolean ecrireRessentis(Context app, org.json.JSONArray l) { return app.getSharedPreferences("reglages", Context.MODE_PRIVATE).edit().putString("montreRessentis", l.toString()).commit(); }
    /** « env » = heure de la montre à l'envoi : l'écart des deux horloges est corrigé, pour savoir quelle réponse est la dernière. */
    private static boolean garderRessenti(Context app, org.json.JSONObject n, String id, long ts) throws Exception {
        long env = n.optLong("env", 0), ecart = env > 0 ? System.currentTimeMillis() - env : 0;
        org.json.JSONObject x = new org.json.JSONObject().put("id", id).put("t", ts + ecart).put("k", n.optString("k")).put("v", n.optInt("v", -1)).put("debut", n.optLong("debut", 0)).put("ser", n.optInt("ser", 0));
        if (n.optLong("de", 0) > 0) x.put("de", n.optLong("de") + ecart).put("fin", n.optLong("fin") + ecart);
        return ecrireRessentis(app, ressentis(app).put(x));
    }
    static synchronized void ressentisFaits(Context app, String ids) {
        try {
            java.util.Set<String> f = new java.util.HashSet<>(); org.json.JSONArray i = new org.json.JSONArray(ids), l = ressentis(app), r = new org.json.JSONArray();
            for (int k = 0; k < i.length(); k++) f.add(i.optString(k));
            for (int k = 0; k < l.length(); k++) if (!f.contains(l.getJSONObject(k).optString("id"))) r.put(l.getJSONObject(k));
            ecrireRessentis(app, r);
        } catch (Exception ignored) {}
    }

    /** Rend le corps sans les notes du Test montre (mises dans « recus »), ou null s'il ne reste rien à ranger. */
    static String sansTest(String corps, org.json.JSONArray recus) {
        try {
            org.json.JSONObject o = new org.json.JSONObject(corps); org.json.JSONArray l = o.optJSONArray("notes"); if (l == null || l.length() == 0) return corps;
            org.json.JSONArray reste = TestMontre.trier(l, recus); if (recus.length() == 0) return corps;
            return reste == null ? null : o.put("notes", reste).toString();
        } catch (Exception e) { return corps; }
    }

    static String action(Context app, String ligne1) {
        try {
            String q = ligne1.split(" ")[1]; int i = q.indexOf('?'); q = i < 0 ? "" : q.substring(i + 1);
            String a = "", t = "";
            for (String kv : q.split("&")) { int e = kv.indexOf('='); if (e < 0) continue; String k = kv.substring(0, e), v = java.net.URLDecoder.decode(kv.substring(e + 1), "UTF-8"); if (k.equals("a")) a = v; else if (k.equals("t")) t = v; }
            if (a.equals("dire")) { String err = Annonce.dire(app, t); return err.isEmpty() ? "{\"ok\":true}" : "{\"ok\":false,\"err\":" + Json.texte(err) + "}"; }
            if (a.equals("reps")) return EnregReps.ordre(t);   // 🏋️ GO, FIN, validation d'une série
            if (a.equals("note")) {
                if (NoteVocale.actif != null) { Bug.note(app, "Note vocale", "demande de la montre : une note est déjà ouverte"); return "{\"ok\":false,\"err\":\"note deja ouverte\"}"; }
                if (app.checkSelfPermission("android.permission.RECORD_AUDIO") != android.content.pm.PackageManager.PERMISSION_GRANTED) { Bug.note(app, "Note vocale", "ERREUR : demande de la montre, micro pas autorisé"); return "{\"ok\":false,\"err\":\"micro pas autorise\"}"; }
                // 22/12/2026 : « Parle » seulement quand le micro écoute vraiment (avant : même si l'écran n'avait pas pu s'ouvrir)
                long avant = System.currentTimeMillis(); ServiceTelecommande.ouvrirNote(app, TestMontre.actif() ? "test" : "seance", "ECRAN", t);
                while (System.currentTimeMillis() - avant < 5000) { if (NoteVocale.pretA >= avant) return "{\"ok\":true}"; try { Thread.sleep(100); } catch (InterruptedException e) { break; } }
                boolean ouvert = NoteVocale.ouvertA >= avant; Bug.note(app, "Note vocale", ouvert ? "ERREUR : écran ouvert, mais le micro n'écoute pas" : "ERREUR : l'écran de dictée ne s'est pas ouvert (bloqué par le téléphone)");
                return "{\"ok\":false,\"err\":\"" + (ouvert ? "micro muet" : "ecran bloque") + "\"}";
            }
            return "{\"ok\":false,\"err\":\"action inconnue\"}";
        } catch (Exception e) { return "{\"ok\":false,\"err\":\"action\"}"; }
    }

    // ---------- ⌚ 1.3.0 : fantôme envoyé à la montre sans séance ----------
    static final String FANT_MONTRE = "fantome-montre.json";   // écrit par la page (bouton « ⌚ Montre »)
    private static long fantVuModif = -1; private static Fantome fantVu = null;

    static synchronized Fantome fantomeEnvoye(Context app) {
        try {
            File f = new File(ServiceSeance.dossierDonnees(app), FANT_MONTRE);
            if (!f.exists() || f.length() < 20) { fantVu = null; fantVuModif = -1; return null; }
            if (f.lastModified() != fantVuModif) { fantVuModif = f.lastModified(); fantVu = Fantome.lire(new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8)); }
            return fantVu;
        } catch (Exception e) { return null; }
    }

    /** Ajoute « fref » (fantôme envoyé) à l'état quand la séance n'a pas déjà son propre fantôme : la montre le télécharge. */
    static String avecFantomeEnvoye(Context app, String etat) {
        try {
            org.json.JSONObject o = new org.json.JSONObject(etat);
            if (!o.has("fref")) { Fantome f = fantomeEnvoye(app); if (f != null) o.put("fref", f.ref); }
            File r = new File(ServiceSeance.dossierDonnees(app), "fantome-montre-retire.txt");   // « Retirer » : la montre efface ce fantôme de sa mémoire
            if (r.exists() && r.length() > 0 && r.length() < 40) { String t = new String(java.nio.file.Files.readAllBytes(r.toPath()), StandardCharsets.UTF_8).trim(); if (!t.isEmpty()) o.put("fnon", t); }
            return o.toString();
        } catch (Exception e) { return etat; }
    }

    /**
     * Sortie enregistrée par la montre : {debut, act, pas, d:[m…], fc:[bpm…], unite}. Devient un enregistrement comme ceux du service
     * (une ligne par seconde [s, FC, 0, 0, 0], résumé GPS avec le profil de distance) : l'Historique la range et elle peut servir de fantôme.
     */
    static boolean rangerSortie(Context app, org.json.JSONObject n) {
        try {
            org.json.JSONArray d = n.optJSONArray("d"), fc = n.optJSONArray("fc");
            double[] dd = new double[d == null ? 0 : d.length()]; for (int i = 0; i < dd.length; i++) dd[i] = d.optDouble(i, 0);
            int[] ff = new int[fc == null ? 0 : fc.length()]; for (int i = 0; i < ff.length; i++) ff[i] = fc.optInt(i, 0);
            long debut = n.optLong("debut", 0);
            String json = SortieMontre.json(debut, n.optString("act", "marche"), n.optInt("pas", 5), dd, ff);
            if (json == null) return true;   // rien d'utilisable : confirmé quand même (pas de renvoi sans fin)
            new org.json.JSONObject(json);   // jamais de texte abîmé
            // ⌚ 1.4.0 : la montre envoie la sortie à la pause puis à la fin : on garde la plus longue, et on signale la mise à jour à la page
            File dossier = ServiceSeance.dossierDonnees(app), ancien = new File(new File(dossier, "enregistrements"), "rec-" + debut + ".json");
            boolean maj = ancien.exists();
            if (maj) {
                try { org.json.JSONObject a = new org.json.JSONObject(new String(java.nio.file.Files.readAllBytes(ancien.toPath()), StandardCharsets.UTF_8));
                    if (a.optJSONObject("gps") != null && a.getJSONObject("gps").optInt("duree", 0) >= (dd.length - 1) * Math.max(1, n.optInt("pas", 5))) return true; } catch (Exception ignored) {}
            }
            if (ServiceSeance.ecrireEnregistrement(dossier, debut, json).isEmpty()) return false;
            if (maj) try (FileOutputStream fo = new FileOutputStream(new File(dossier, "montre-maj.txt"), true)) { fo.write((debut + "\n").getBytes(StandardCharsets.UTF_8)); }
            return true;
        } catch (Exception e) { return false; }
    }

    /** 🩺 Dernier poids et dernière tension (carnet + ce qui attend d'être rangé), pour préremplir la page Santé de la montre. */
    static org.json.JSONObject mesures(Context app, org.json.JSONObject s) {
        org.json.JSONObject r = new org.json.JSONObject();
        try {
            String dp = "", dt = ""; org.json.JSONArray l = s.optJSONArray("sante");
            if (l != null) for (int i = 0; i < l.length(); i++) {
                org.json.JSONObject e = l.optJSONObject(i); if (e == null) continue; String d = e.optString("date");
                if (e.optDouble("poids", 0) > 0 && d.compareTo(dp) > 0) { dp = d; r.put("poids", new org.json.JSONObject().put("kg", e.optDouble("poids"))); }
                org.json.JSONArray m = e.optJSONArray("mesures");
                if (m != null && m.length() > 0 && d.compareTo(dt) > 0) {
                    org.json.JSONObject der = null; for (int k = 0; k < m.length(); k++) { org.json.JSONObject y = m.optJSONObject(k); if (y != null && y.optInt("sys", 0) > 0 && (der == null || y.optString("heure").compareTo(der.optString("heure")) >= 0)) der = y; }
                    if (der != null) { dt = d; r.put("tension", new org.json.JSONObject().put("sys", der.optInt("sys")).put("dia", der.optInt("dia")).put("pouls", der.optInt("pouls", 0))); }
                }
            }
            org.json.JSONArray a = new org.json.JSONArray(RappelEau.prefs(app).getString("attente", "[]"));
            for (int i = 0; i < a.length(); i++) {
                org.json.JSONObject x = a.optJSONObject(i); if (x == null) continue;
                if (x.optString("type").equals("poids") && x.optString("date").compareTo(dp) >= 0) r.put("poids", new org.json.JSONObject().put("kg", x.optDouble("kg")));
                if (x.optString("type").equals("tension") && x.optString("date").compareTo(dt) >= 0) r.put("tension", new org.json.JSONObject().put("sys", x.optInt("sys")).put("dia", x.optInt("dia")).put("pouls", x.optInt("pouls", 0)));
            }
        } catch (Exception ignored) {}
        return r;
    }

    /** Favoris du carnet pour la montre (les 24 premiers, dans l'ordre de l'accueil). */
    static String favoris(Context app) {
        try {
            org.json.JSONObject s = new org.json.JSONObject(RappelEau.prefs(app).getString("sante", "{}"));
            org.json.JSONArray f = s.optJSONArray("favs"), out = new org.json.JSONArray();
            if (f != null) for (int i = 0; i < f.length() && out.length() < 24; i++) {
                org.json.JSONObject x = f.optJSONObject(i); if (x == null || x.optString("id").isEmpty()) continue;
                out.put(new org.json.JSONObject().put("id", x.optString("id")).put("nom", x.optString("nom")).put("lib", x.optString("lib", x.optString("nom"))).put("q", x.optDouble("q", 1)).put("u", x.optString("u")));
            }
            return new org.json.JSONObject().put("ok", true).put("favs", out).put("mes", mesures(app, s)).toString();
        } catch (Exception e) { return "{\"ok\":false,\"favs\":[]}"; }
    }
}
