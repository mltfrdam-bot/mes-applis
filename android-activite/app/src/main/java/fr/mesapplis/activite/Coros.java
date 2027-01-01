package fr.mesapplis.activite;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

/**
 * ⌚ COROS en direct (essai 62) : connexion officielle au compte COROS de l'utilisateur (serveur MCP de COROS, OAuth 2.0),
 * puis lecture de ses données (sommeil, séances de muscu…) sans passer par Claude.
 *
 * - Internet coupé par défaut : rien ne part tant que l'interrupteur ⚙️ « Internet » est éteint.
 * - Connexion : l'appli s'inscrit toute seule auprès de COROS (inscription dynamique, sans dossier à déposer),
 *   ouvre la page de connexion COROS dans le navigateur, et COROS renvoie vers l'appli (adresse « <id de l'appli>:/coros »).
 *   Si COROS refuse cette adresse de retour, l'appli passe par le « code à taper » (connexion d'un appareil).
 * - Chaque étape est écrite dans un petit journal (📋 dans ⚙️) pour comprendre un refus.
 */
final class Coros {
    private Coros() {}

    static final String MCP = "https://mcp.coros.com/mcp";
    static final String META_RESSOURCE = "https://mcp.coros.com/.well-known/oauth-protected-resource";
    static final String SERVEUR_DEF = "https://mcpus.coros.com";
    static final String PORTEE = "openid mcp.tools offline_access";
    static final String DEVICE = "urn:ietf:params:oauth:grant-type:device_code";

    interface Rappel { void fin(boolean ok, String texte); }

    private static SharedPreferences p(Context c) { return c.getSharedPreferences("coros", Context.MODE_PRIVATE); }

    // ---------- Interrupteur Internet ----------
    static boolean internet(Context c) { return p(c).getBoolean("internet", false); }
    static void internetRegler(Context c, boolean oui) { p(c).edit().putBoolean("internet", oui).apply(); log(c, oui ? "🌐 Internet activé" : "🌐 Internet coupé"); }

    // ---------- Journal ----------
    static synchronized void log(Context c, String ligne) {
        SimpleDateFormat f = new SimpleDateFormat("dd/MM HH:mm:ss", Locale.FRANCE);
        f.setTimeZone(TimeZone.getTimeZone("Indian/Reunion"));
        String j = p(c).getString("journal", "") + f.format(new Date()) + " " + ligne + "\n";
        String[] l = j.split("\n");
        if (l.length > 120) { StringBuilder sb = new StringBuilder(); for (int i = l.length - 120; i < l.length; i++) sb.append(l[i]).append('\n'); j = sb.toString(); }
        p(c).edit().putString("journal", j).apply();
    }
    static String journal(Context c) { return p(c).getString("journal", ""); }

    /** Port de la petite adresse locale où l'appli attend la réponse de COROS (RFC 8252, « adresse de bouclage »). */
    static final int PORT = 47123;
    /** Adresses de retour essayées dans l'ordre (essai 63) : COROS a refusé « <id>:/coros » à l'essai 62 (invalid_redirect_uri). */
    static String[] candidats(Context c) {
        return new String[] { "http://127.0.0.1:" + PORT + "/coros", "http://localhost:" + PORT + "/coros", c.getPackageName() + "://coros/retour", "https://localhost:" + PORT + "/coros" };
    }
    static String redirection(Context c) { return p(c).getString("redir", candidats(c)[0]); }
    static boolean estRetour(Context c, Uri u) { return u != null && c.getPackageName().equalsIgnoreCase(u.getScheme()); }

    static String etat(Context c) {
        SharedPreferences s = p(c);
        try {
            JSONObject o = new JSONObject();
            o.put("internet", internet(c));
            o.put("connecte", !s.getString("rt", "").isEmpty() || (!s.getString("at", "").isEmpty() && s.getLong("exp", 0) > System.currentTimeMillis()));
            o.put("depuis", s.getLong("depuis", 0));
            o.put("mode", s.getString("mode", ""));
            o.put("enCours", !s.getString("verif", "").isEmpty() || !s.getString("devcode", "").isEmpty());
            return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    static void deconnecter(Context c) {
        String rt = p(c).getString("rt", ""), rev = p(c).getString("ep_revoke", ""), cl = p(c).getString("client", "");
        p(c).edit().remove("at").remove("rt").remove("exp").remove("session").remove("depuis").remove("verif").remove("etatAuth").remove("devcode").apply();
        log(c, "Déconnecté de COROS");
        if (!rt.isEmpty() && !rev.isEmpty() && internet(c)) new Thread(() -> { try { http(c, "POST", rev, form("token", rt, "token_type_hint", "refresh_token", "client_id", cl), "application/x-www-form-urlencoded", null, null); } catch (Exception ignored) {} }).start();
    }

    // ---------- HTTP ----------
    static final class Rep { int code; String corps = ""; String type = ""; String session = ""; }

    static Rep http(Context c, String methode, String url, String corps, String type, String jeton, String session) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(20000); h.setReadTimeout(60000);
        h.setRequestMethod(methode);
        h.setRequestProperty("Accept", "application/json, text/event-stream");
        h.setRequestProperty("User-Agent", "JournalActivite/" + version(c));
        if (jeton != null && !jeton.isEmpty()) h.setRequestProperty("Authorization", "Bearer " + jeton);
        if (session != null && !session.isEmpty()) h.setRequestProperty("Mcp-Session-Id", session);
        if (url.startsWith(MCP)) h.setRequestProperty("MCP-Protocol-Version", "2025-06-18");
        if (corps != null) {
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", type);
            try (OutputStream o = h.getOutputStream()) { o.write(corps.getBytes(StandardCharsets.UTF_8)); }
        }
        Rep r = new Rep();
        r.code = h.getResponseCode();
        r.type = h.getContentType() == null ? "" : h.getContentType();
        String sid = h.getHeaderField("Mcp-Session-Id");
        if (sid != null) r.session = sid;
        InputStream in = r.code >= 400 ? h.getErrorStream() : h.getInputStream();
        if (in != null) {
            StringBuilder sb = new StringBuilder();
            try (BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) { String l; while ((l = br.readLine()) != null) sb.append(l).append('\n'); }
            r.corps = sb.toString();
        }
        h.disconnect();
        return r;
    }

    static String version(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName; } catch (Exception e) { return "?"; } }

    static String form(String... kv) throws Exception {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i + 1 < kv.length; i += 2) {
            if (kv[i + 1] == null) continue;
            if (sb.length() > 0) sb.append('&');
            sb.append(URLEncoder.encode(kv[i], "UTF-8")).append('=').append(URLEncoder.encode(kv[i + 1], "UTF-8"));
        }
        return sb.toString();
    }

    private static String court(String s) { s = s == null ? "" : s.replaceAll("\\s+", " ").trim(); return s.length() > 300 ? s.substring(0, 300) + "…" : s; }

    // ---------- Découverte des adresses du serveur de connexion ----------
    private static void decouvrir(Context c) throws Exception {
        SharedPreferences s = p(c);
        if (!s.getString("ep_token", "").isEmpty() && s.getLong("ep_quand", 0) > System.currentTimeMillis() - 7L * 86400e3) return;
        String serveur = SERVEUR_DEF, ressource = SERVEUR_DEF;
        try {
            Rep r = http(c, "GET", META_RESSOURCE, null, null, null, null);
            JSONObject o = new JSONObject(r.corps);
            JSONArray as = o.optJSONArray("authorization_servers");
            if (as != null && as.length() > 0) serveur = as.getString(0).replaceAll("/+$", "");
            ressource = o.optString("resource", ressource);
        } catch (Exception e) { log(c, "Découverte (ressource) : " + court(e.toString()) + " → adresses par défaut"); }
        Rep r = http(c, "GET", serveur + "/.well-known/oauth-authorization-server", null, null, null, null);
        if (r.code != 200) r = http(c, "GET", serveur + "/.well-known/openid-configuration", null, null, null, null);
        JSONObject m = new JSONObject(r.corps);
        s.edit()
                .putString("ressource", ressource)
                .putString("ep_auth", m.optString("authorization_endpoint", serveur + "/oauth2/authorize"))
                .putString("ep_token", m.optString("token_endpoint", serveur + "/oauth2/token"))
                .putString("ep_device", m.optString("device_authorization_endpoint", serveur + "/oauth2/device_authorization"))
                .putString("ep_register", m.optString("registration_endpoint", serveur + "/connect/register"))
                .putString("ep_revoke", m.optString("revocation_endpoint", ""))
                .putLong("ep_quand", System.currentTimeMillis()).apply();
        log(c, "Serveur de connexion : " + serveur + " (ressource " + ressource + ")");
    }

    /** Inscription de l'appli auprès de COROS. mode = "code" (retour automatique dans l'appli) ou "appareil" (code à taper). */
    private static boolean inscrire(Context c, String mode) throws Exception {
        SharedPreferences s = p(c);
        if (mode.equals(s.getString("mode", "")) && !s.getString("client", "").isEmpty() && s.getInt("inscr", 0) >= 63) return true;
        for (String ru : mode.equals("code") ? candidats(c) : new String[] { candidats(c)[0], candidats(c)[1] }) {
            if (inscrireAvec(c, mode, ru)) return true;
        }
        return false;
    }

    private static boolean inscrireAvec(Context c, String mode, String ru) throws Exception {
        SharedPreferences s = p(c);
        JSONObject o = new JSONObject();
        o.put("client_name", "Journal d'activité (appli de Frédéric)");
        o.put("token_endpoint_auth_method", "none");
        o.put("scope", PORTEE);
        o.put("application_type", "native");
        o.put("redirect_uris", new JSONArray().put(ru));
        if (mode.equals("code")) {
            o.put("grant_types", new JSONArray().put("authorization_code").put("refresh_token"));
            o.put("response_types", new JSONArray().put("code"));
        } else {
            o.put("grant_types", new JSONArray().put(DEVICE).put("refresh_token"));
        }
        Rep r = http(c, "POST", s.getString("ep_register", ""), o.toString(), "application/json", null, null);
        if (r.code / 100 != 2) { log(c, "Inscription « " + mode + " » avec " + ru + " refusée (HTTP " + r.code + ") : " + court(r.corps)); return false; }
        JSONObject j = new JSONObject(r.corps);
        s.edit().putString("client", j.optString("client_id", "")).putString("mode", mode).putString("redir", ru).putInt("inscr", 63).apply();
        log(c, "Inscription « " + mode + " » acceptée avec " + ru);
        return !j.optString("client_id", "").isEmpty();
    }

    private static String aleatoire(int n) { byte[] b = new byte[n]; new SecureRandom().nextBytes(b); return Base64.encodeToString(b, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP); }

    /**
     * Étape 1 de la connexion. Rend (par le rappel) un JSON : {etape:"navigateur", url} ou {etape:"code", code, url}, ou une erreur.
     * L'ouverture du navigateur est faite par l'appelant (MainActivity).
     */
    static void connecter(Context c, Rappel fin) {
        new Thread(() -> {
            try {
                if (!internet(c)) { fin.fin(false, "Internet est coupé : active-le d'abord (⚙️ Réglages)."); return; }
                log(c, "— Connexion à COROS (version " + version(c) + ")");
                decouvrir(c);
                SharedPreferences s = p(c);
                if (inscrire(c, "code")) {
                    String verif = aleatoire(48), etat = aleatoire(16);
                    String defi = Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(verif.getBytes(StandardCharsets.US_ASCII)), Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
                    s.edit().putString("verif", verif).putString("etatAuth", etat).apply();
                    String url = s.getString("ep_auth", "") + "?" + form("response_type", "code", "client_id", s.getString("client", ""), "redirect_uri", redirection(c),
                            "scope", PORTEE, "state", etat, "code_challenge", defi, "code_challenge_method", "S256", "resource", s.getString("ressource", SERVEUR_DEF));
                    if (redirection(c).startsWith("http")) ecouter(c, etat);
                    log(c, "Page de connexion COROS ouverte (retour vers " + redirection(c) + ")");
                    fin.fin(true, new JSONObject().put("etape", "navigateur").put("url", url).toString());
                    return;
                }
                if (!inscrire(c, "appareil")) { fin.fin(false, "COROS a refusé l'inscription de l'appli. Copie le 📋 journal de connexion pour Claude."); return; }
                Rep r = http(c, "POST", s.getString("ep_device", ""), form("client_id", s.getString("client", ""), "scope", PORTEE, "resource", s.getString("ressource", SERVEUR_DEF)), "application/x-www-form-urlencoded", null, null);
                if (r.code / 100 != 2) { log(c, "Code d'appareil refusé (HTTP " + r.code + ") : " + court(r.corps)); fin.fin(false, "COROS a refusé la connexion par code. Copie le 📋 journal pour Claude."); return; }
                JSONObject d = new JSONObject(r.corps);
                String dc = d.optString("device_code", ""), uc = d.optString("user_code", ""), vu = d.optString("verification_uri_complete", d.optString("verification_uri", ""));
                int intervalle = Math.max(3, d.optInt("interval", 5)), duree = d.optInt("expires_in", 600);
                s.edit().putString("devcode", dc).apply();
                log(c, "Connexion par code : " + uc + " sur " + vu);
                fin.fin(true, new JSONObject().put("etape", "code").put("code", uc).put("url", vu).toString());
                attendreAppareil(c, dc, intervalle, duree);
            } catch (Exception e) {
                log(c, "Erreur de connexion : " + court(e.toString()));
                fin.fin(false, "Connexion impossible : " + court(e.getMessage() == null ? e.toString() : e.getMessage()));
            }
        }).start();
    }

    /** Rappel appelé quand la connexion est finie (retour du navigateur ou code validé). Rempli par MainActivity. */
    static volatile Rappel surConnexion = null;
    private static void connexionFinie(Context c, boolean ok, String txt) { Rappel r = surConnexion; if (r != null) r.fin(ok, txt); }

    private static void attendreAppareil(Context c, String dc, int intervalle, int duree) {
        long finT = System.currentTimeMillis() + duree * 1000L;
        SharedPreferences s = p(c);
        while (System.currentTimeMillis() < finT && dc.equals(s.getString("devcode", ""))) {
            try { Thread.sleep(intervalle * 1000L); } catch (InterruptedException e) { return; }
            try {
                Rep r = http(c, "POST", s.getString("ep_token", ""), form("grant_type", DEVICE, "device_code", dc, "client_id", s.getString("client", "")), "application/x-www-form-urlencoded", null, null);
                if (r.code == 200) { garderJetons(c, new JSONObject(r.corps)); s.edit().remove("devcode").apply(); log(c, "✅ Connecté (code validé)"); connexionFinie(c, true, "Connecté à COROS ✅"); return; }
                String err = ""; try { err = new JSONObject(r.corps).optString("error", ""); } catch (Exception ignored) {}
                if (err.equals("slow_down")) intervalle += 5;
                else if (!err.equals("authorization_pending")) { log(c, "Code : refus (HTTP " + r.code + ") " + court(r.corps)); s.edit().remove("devcode").apply(); connexionFinie(c, false, "Connexion refusée par COROS (" + err + ")."); return; }
            } catch (Exception e) { log(c, "Code : " + court(e.toString())); }
        }
        if (dc.equals(s.getString("devcode", ""))) { s.edit().remove("devcode").apply(); connexionFinie(c, false, "Le code a expiré : recommence la connexion."); }
    }

    /** Petite adresse locale (http://127.0.0.1:47123) : attend la réponse de COROS après la connexion dans le navigateur, 10 min au plus. */
    private static volatile java.net.ServerSocket ecoute = null;
    private static void ecouter(Context c, String etat) {
        try { if (ecoute != null) ecoute.close(); } catch (Exception ignored) {}
        new Thread(() -> {
            long fin = System.currentTimeMillis() + 600000;
            try (java.net.ServerSocket ss = new java.net.ServerSocket(PORT, 4, java.net.InetAddress.getByName("127.0.0.1"))) {
                ecoute = ss;
                ss.setSoTimeout(15000);
                log(c, "Attente de la réponse COROS sur le port " + PORT);
                while (System.currentTimeMillis() < fin && etat.equals(p(c).getString("etatAuth", ""))) {
                    java.net.Socket so;
                    try { so = ss.accept(); } catch (java.net.SocketTimeoutException t) { continue; }
                    try (java.net.Socket x = so) {
                        x.setSoTimeout(10000);
                        BufferedReader br = new BufferedReader(new InputStreamReader(x.getInputStream(), StandardCharsets.UTF_8));
                        String ligne = br.readLine();
                        if (ligne == null) continue;
                        String[] m = ligne.split(" ");
                        String chemin = m.length > 1 ? m[1] : "/";
                        boolean bon = chemin.startsWith("/coros") && (chemin.contains("code=") || chemin.contains("error="));
                        String pkg = c.getPackageName();
                        String page = "<!DOCTYPE html><html lang=fr><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>COROS</title></head>"
                                + "<body style='font-family:sans-serif;background:#fff;color:#111;padding:24px;font-size:19px'>"
                                + (bon ? "<h2>✅ C'est bon</h2><p>La connexion COROS est reçue par Journal d'activité.</p>" : "<h2>Journal d'activité</h2><p>En attente de COROS…</p>")
                                + "<p><a href='intent:#Intent;package=" + pkg + ";action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end' "
                                + "style='display:inline-block;background:#1565c0;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none'>↩ Revenir à l'appli</a></p></body></html>";
                        byte[] b = page.getBytes(StandardCharsets.UTF_8);
                        OutputStream o = x.getOutputStream();
                        o.write(("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                        o.write(b); o.flush();
                        if (bon) {
                            log(c, "Réponse COROS reçue sur l'adresse locale");
                            retour(c, Uri.parse("http://127.0.0.1:" + PORT + chemin));
                            try {
                                c.startActivity(new android.content.Intent(c, MainActivity.class).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_REORDER_TO_FRONT));
                            } catch (Exception ignored) {}
                            return;
                        }
                    } catch (Exception e) { log(c, "Adresse locale : " + court(e.toString())); }
                }
                if (etat.equals(p(c).getString("etatAuth", ""))) log(c, "Adresse locale : rien reçu de COROS en 10 min");
            } catch (Exception e) { log(c, "Adresse locale impossible (port " + PORT + ") : " + court(e.toString())); }
            finally { ecoute = null; }
        }).start();
    }

    /** Retour du navigateur (adresse locale « http://127.0.0.1:47123/coros?code=… » ou « <id de l'appli>://coros/retour?code=… »). */
    static void retour(Context c, Uri u) {
        new Thread(() -> {
            SharedPreferences s = p(c);
            try {
                String err = u.getQueryParameter("error");
                if (err != null) { log(c, "Retour COROS : refus « " + err + " » " + court(u.getQueryParameter("error_description"))); connexionFinie(c, false, "COROS a refusé : " + err); return; }
                String code = u.getQueryParameter("code"), etat = u.getQueryParameter("state"), verif = s.getString("verif", "");
                if (code == null || verif.isEmpty()) { log(c, "Retour COROS sans code"); connexionFinie(c, false, "Retour de COROS incomplet : recommence."); return; }
                if (!s.getString("etatAuth", "").equals(etat)) { log(c, "Retour COROS : contrôle « state » faux"); connexionFinie(c, false, "Retour de COROS non reconnu : recommence."); return; }
                Rep r = http(c, "POST", s.getString("ep_token", ""), form("grant_type", "authorization_code", "code", code, "redirect_uri", redirection(c), "client_id", s.getString("client", ""),
                        "code_verifier", verif, "resource", s.getString("ressource", SERVEUR_DEF)), "application/x-www-form-urlencoded", null, null);
                s.edit().remove("verif").remove("etatAuth").apply();
                if (r.code != 200) { log(c, "Échange du code refusé (HTTP " + r.code + ") : " + court(r.corps)); connexionFinie(c, false, "COROS a refusé l'échange du code. Copie le 📋 journal pour Claude."); return; }
                garderJetons(c, new JSONObject(r.corps));
                log(c, "✅ Connecté (retour du navigateur)");
                connexionFinie(c, true, "Connecté à COROS ✅");
            } catch (Exception e) { log(c, "Retour : " + court(e.toString())); connexionFinie(c, false, "Connexion impossible : " + court(e.toString())); }
        }).start();
    }

    private static void garderJetons(Context c, JSONObject j) {
        SharedPreferences.Editor e = p(c).edit();
        e.putString("at", j.optString("access_token", ""));
        if (!j.optString("refresh_token", "").isEmpty()) e.putString("rt", j.optString("refresh_token", ""));
        e.putLong("exp", System.currentTimeMillis() + Math.max(60, j.optLong("expires_in", 3600)) * 1000L);
        if (p(c).getLong("depuis", 0) == 0) e.putLong("depuis", System.currentTimeMillis());
        e.remove("session");
        e.apply();
        log(c, "Jeton reçu (valable " + j.optLong("expires_in", 0) / 60 + " min" + (j.optString("refresh_token", "").isEmpty() ? ", sans renouvellement" : ", renouvelable") + ")");
    }

    private static synchronized String jeton(Context c, boolean forcer) throws Exception {
        SharedPreferences s = p(c);
        String at = s.getString("at", "");
        if (!forcer && !at.isEmpty() && s.getLong("exp", 0) > System.currentTimeMillis() + 60000) return at;
        String rt = s.getString("rt", "");
        if (rt.isEmpty()) throw new Exception("pas connecté (ou connexion expirée) : touche « Connecter COROS »");
        Rep r = http(c, "POST", s.getString("ep_token", ""), form("grant_type", "refresh_token", "refresh_token", rt, "client_id", s.getString("client", "")), "application/x-www-form-urlencoded", null, null);
        if (r.code != 200) {
            log(c, "Renouvellement refusé (HTTP " + r.code + ") : " + court(r.corps));
            if (r.code == 400 || r.code == 401) s.edit().remove("rt").remove("at").apply();
            throw new Exception("connexion COROS expirée : touche « Connecter COROS »");
        }
        garderJetons(c, new JSONObject(r.corps));
        return s.getString("at", "");
    }

    // ---------- Appels au serveur MCP de COROS ----------
    private static int numero = 10;

    /** Réponse JSON-RPC : JSON simple, ou flux « text/event-stream » (on garde la réponse qui porte notre numéro). */
    static JSONObject lireReponse(Rep r, int id) throws Exception {
        String t = r.corps.trim();
        if (t.isEmpty()) return null;
        if (r.type.contains("event-stream") || t.startsWith("event:") || t.startsWith("data:")) {
            JSONObject trouve = null; StringBuilder data = new StringBuilder();
            for (String l : (t + "\n\n").split("\n", -1)) {
                if (l.startsWith("data:")) data.append(l.substring(5).trim());
                else if (l.trim().isEmpty() && data.length() > 0) {
                    try { JSONObject o = new JSONObject(data.toString()); if (o.optInt("id", -1) == id) trouve = o; else if (trouve == null && (o.has("result") || o.has("error"))) trouve = o; } catch (Exception ignored) {}
                    data.setLength(0);
                }
            }
            return trouve;
        }
        return new JSONObject(t);
    }

    private static Rep envoyer(Context c, JSONObject msg, String jeton, String session) throws Exception {
        return http(c, "POST", MCP, msg.toString(), "application/json", jeton, session);
    }

    private static synchronized String ouvrirSession(Context c, String jeton) throws Exception {
        String s = p(c).getString("session", "");
        if (!s.isEmpty()) return s;
        int id = ++numero;
        JSONObject init = new JSONObject().put("jsonrpc", "2.0").put("id", id).put("method", "initialize").put("params", new JSONObject()
                .put("protocolVersion", "2025-06-18").put("capabilities", new JSONObject())
                .put("clientInfo", new JSONObject().put("name", "Journal d'activité").put("version", version(c))));
        Rep r = envoyer(c, init, jeton, null);
        if (r.code == 401) throw new SecurityException("401");
        if (r.code / 100 != 2) throw new Exception("ouverture refusée (HTTP " + r.code + ") " + court(r.corps));
        s = r.session;
        p(c).edit().putString("session", s).apply();
        try { envoyer(c, new JSONObject().put("jsonrpc", "2.0").put("method", "notifications/initialized"), jeton, s); } catch (Exception ignored) {}
        log(c, "Session COROS ouverte" + (s.isEmpty() ? " (sans numéro)" : ""));
        return s;
    }

    /** Appelle un outil COROS (ex. « querySleepOverview ») ; rend son texte. */
    static String outil(Context c, String nom, String argsJson) throws Exception {
        if (!internet(c)) throw new Exception("Internet est coupé (⚙️ Réglages)");
        decouvrir(c);
        for (int essai = 0; essai < 3; essai++) {
            String jeton = jeton(c, essai == 1);
            String session;
            try { session = ouvrirSession(c, jeton); }
            catch (SecurityException e) { if (essai == 0) { p(c).edit().remove("session").apply(); continue; } throw new Exception("COROS refuse la connexion : reconnecte-toi"); }
            int id = ++numero;
            JSONObject msg = new JSONObject().put("jsonrpc", "2.0").put("id", id).put("method", "tools/call")
                    .put("params", new JSONObject().put("name", nom).put("arguments", argsJson == null || argsJson.isEmpty() ? new JSONObject() : new JSONObject(argsJson)));
            Rep r = envoyer(c, msg, jeton, session);
            if (r.code == 401 || r.code == 404 || r.code == 400 && r.corps.toLowerCase(Locale.ROOT).contains("session")) {
                log(c, nom + " : HTTP " + r.code + " → nouvelle session");
                p(c).edit().remove("session").apply();
                continue;
            }
            if (r.code / 100 != 2) throw new Exception(nom + " refusé (HTTP " + r.code + ") " + court(r.corps));
            JSONObject o = lireReponse(r, id);
            if (o == null) throw new Exception(nom + " : réponse vide");
            if (o.has("error")) throw new Exception(nom + " : " + court(o.getJSONObject("error").optString("message", o.toString())));
            JSONObject res = o.optJSONObject("result");
            if (res == null) throw new Exception(nom + " : réponse sans résultat");
            StringBuilder sb = new StringBuilder();
            JSONArray ct = res.optJSONArray("content");
            int morceaux = 0;
            if (ct != null) for (int i = 0; i < ct.length(); i++) { JSONObject x = ct.getJSONObject(i); if ("text".equals(x.optString("type"))) { if (sb.length() > 0) sb.append("\n\n"); sb.append(x.optString("text", "")); morceaux++; } }
            if (sb.length() == 0 && res.has("structuredContent")) sb.append(res.get("structuredContent").toString());
            if (res.optBoolean("isError", false)) throw new Exception(nom + " : " + court(sb.toString()));
            log(c, nom + " ✅ (" + sb.length() + " caractères" + (morceaux > 1 ? ", " + morceaux + " morceaux" : "") + ", arguments " + court(argsJson) + ")");
            return sb.toString();
        }
        throw new Exception(nom + " : COROS ne répond pas correctement (voir 📋 journal)");
    }
}
