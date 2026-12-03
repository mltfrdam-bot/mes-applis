package fr.mesapplis.activite;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 🗺️ Parcours du home-trainer (essai 42) : le dénivelé d'une vraie sortie (GPX ou FIT) rejoué en Mon VTT.
 * La page envoie le profil déjà lissé, un point tous les « pas » mètres :
 * « nom » / « pas en m » / « difficulté en % » / « alt0,alt1,alt2… » (mètres)
 * puis, essai 44, le 👻 fantôme de la vraie sortie (facultatif) : « pas en s » / « distances (m) » / « cardios (0 = inconnu) ».
 * ⏸ pause : ni toi ni le fantôme n'avancez, le home-trainer repasse à plat.
 * Le service avance la position avec la vitesse de Mon VTT (pignon × cadence) et envoie la pente de l'endroit comme côte de Mon VTT.
 * Java simple, testé hors du téléphone (android-activite/tests/EssaiParcoursHt.java).
 */
final class ParcoursHt {
    static final class Cote { double debut, fin, pente; boolean annoncee, sommet; }
    /** 🚦 essai 47 : consigne posée sur la route (point nommé du GPX : « V8 », « SPRINT 15 V8 »…), annoncée 50 m avant. */
    static final class Consigne { double d; String texte; boolean dite, atteinte;
        /** 🚦 essai 53 : la vitesse demandée par le panneau (« V8 », « SPRINT 15 V8 » → 8), 0 s'il n'en demande pas. */
        int vitesse() { java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?i)\\bV ?(\\d{1,2})\\b").matcher(texte); int v = 0; while (m.find()) v = Integer.parseInt(m.group(1)); return v; } }
    private Consigne atteinte = null;
    /** Le dernier panneau que la roue vient de passer (une seule fois), ou null. */
    Consigne prendreAtteinte() { Consigne c = atteinte; atteinte = null; return c; }
    final List<Consigne> consignes = new ArrayList<>();

    final String nom;
    final double pas, difficulte, total, dplusTotal;
    final double[] alt;
    final List<Cote> cotes = new ArrayList<>();
    private double pos = 0;
    private long dernierMs = -1;
    private int dernierKm = 0;
    // 👻 fantôme (essai 44) et ⏸ pause
    final double[] fantD; final int[] fantFc; final double fantPas;
    private double tEcoule = 0;           // s roulées depuis le départ (sans les pauses)
    boolean pause = false;
    private int cote = 0;                 // dernier côté connu par rapport au fantôme : 1 devant, -1 derrière
    private boolean fantArriveDit = false;
    boolean fini = false;
    private String aDire = null;

    private ParcoursHt(String nom, double pas, double difficulte, double[] alt, double fantPas, double[] fantD, int[] fantFc) {
        this.nom = nom; this.pas = pas; this.difficulte = difficulte; this.alt = alt; this.fantPas = fantPas; this.fantD = fantD; this.fantFc = fantFc;
        this.total = pas * (alt.length - 1);
        double d = 0; for (int i = 1; i < alt.length; i++) d += Math.max(0, alt[i] - alt[i - 1]);
        this.dplusTotal = d;
        chercherCotes();
    }

    static ParcoursHt lire(String texte) {
        String[] l = (texte == null ? "" : texte).split("\n");
        String nom = l.length > 0 && !l[0].trim().isEmpty() ? l[0].trim() : "Parcours";
        double pas = 10, dif = 100;
        try { pas = Math.max(2, Math.min(100, Double.parseDouble(l[1].trim()))); } catch (Exception ignored) {}
        try { dif = Math.max(0, Math.min(150, Double.parseDouble(l[2].trim()))); } catch (Exception ignored) {}
        List<Double> a = new ArrayList<>();
        if (l.length > 3) for (String x : l[3].split(",")) { try { double v = Double.parseDouble(x.trim()); if (v > -500 && v < 9000) a.add(v); } catch (Exception ignored) {} }
        if (a.size() < 2) { a.clear(); a.add(0.0); a.add(0.0); }
        double[] alt = new double[a.size()];
        for (int i = 0; i < alt.length; i++) alt[i] = a.get(i);
        double fp = 5; double[] fd = null; int[] ff = null;
        try {
            if (l.length > 5) {
                fp = Math.max(1, Math.min(60, Double.parseDouble(l[4].trim())));
                String[] x = l[5].split(","); fd = new double[x.length];
                for (int i = 0; i < x.length; i++) fd[i] = Double.parseDouble(x[i].trim());
                if (fd.length < 3) fd = null;
                if (fd != null && l.length > 6 && !l[6].trim().isEmpty()) { String[] y = l[6].split(","); ff = new int[fd.length]; for (int i = 0; i < Math.min(y.length, ff.length); i++) ff[i] = (int) Double.parseDouble(y[i].trim()); }
            }
        } catch (Exception e) { fd = null; ff = null; }
        ParcoursHt r = new ParcoursHt(nom, pas, dif, alt, fp, fd, ff);
        // ligne 8 (essai 47) : consignes « distance|texte;distance|texte »
        if (l.length > 7) for (String c : l[7].split(";")) { int i = c.indexOf('|'); if (i <= 0) continue;
            try { Consigne k = new Consigne(); k.d = Double.parseDouble(c.substring(0, i).trim()); k.texte = c.substring(i + 1).trim(); if (!k.texte.isEmpty() && k.d >= 0 && k.d <= r.total) r.consignes.add(k); } catch (Exception ignored) {} }
        r.consignes.sort((u, w) -> Double.compare(u.d, w.d));
        return r;
    }

    /** Ce que la voix dit pour une consigne : « V8 » → « Passe en vitesse 8. » ; « SPRINT 15 V8 » → « Sprint de 15 secondes, en vitesse 8. » */
    static String phrase(String t) {
        String u = t.trim().toUpperCase(Locale.ROOT); java.util.regex.Matcher v = java.util.regex.Pattern.compile("\\bV ?(\\d{1,2})\\b").matcher(u); String vit = v.find() ? v.group(1) : null;
        if (u.startsWith("SPRINT")) { java.util.regex.Matcher n = java.util.regex.Pattern.compile("SPRINT\\D*(\\d+)").matcher(u); return "Sprint" + (n.find() ? " de " + n.group(1) + " secondes" : "") + (vit != null ? ", en vitesse " + vit : "") + " !"; }
        if (vit != null && u.matches("V ?\\d{1,2}")) return "Passe en vitesse " + vit + ".";
        return t.trim() + ".";
    }
    Consigne prochaineConsigne() { for (Consigne c : consignes) if (c.d >= pos - 5) return c; return null; }

    /** Pente brute du fichier (en %) au point p (m), bornée de -15 à 20 %. */
    double penteFichier(double p) {
        int i = (int) Math.floor(Math.max(0, Math.min(total - 1e-6, p)) / pas);
        if (i >= alt.length - 1) i = alt.length - 2;
        return Math.max(-15, Math.min(20, (alt[i + 1] - alt[i]) / pas * 100));
    }

    /** Pente envoyée à Mon VTT : celle du fichier × difficulté ; 0 une fois arrivé. */
    double pente() { return fini || pause ? 0 : penteFichier(pos) * difficulte / 100.0; }

    // ---------- 👻 fantôme ----------
    boolean aFantome() { return fantD != null; }
    private double fantA(double t) { double x = Math.max(0, t / fantPas); int i = (int) Math.floor(x); if (i >= fantD.length - 1) return fantD[fantD.length - 1]; return fantD[i] + (fantD[i + 1] - fantD[i]) * (x - i); }
    double fantPos() { return fantD == null ? 0 : fantA(tEcoule); }
    boolean fantFini() { return fantD != null && tEcoule >= fantPas * (fantD.length - 1); }
    /** Vitesse du fantôme en km/h (moyenne sur 10 s autour du moment). */
    double fantVitesse() { if (fantD == null || fantFini()) return 0; return Math.max(0, (fantA(tEcoule + 5) - fantA(Math.max(0, tEcoule - 5))) / (Math.min(tEcoule, 5) + 5) * 3.6); }
    int fantCardio() { if (fantFc == null) return 0; int i = (int) Math.round(tEcoule / fantPas); return fantFc[Math.max(0, Math.min(fantFc.length - 1, i))]; }
    /** Temps mis par le fantôme pour arriver à la distance d (s), ou -1 s'il n'y arrive pas. */
    double fantTempsA(double d) { if (fantD == null) return -1; for (int i = 1; i < fantD.length; i++) if (fantD[i] >= d) { double a = fantD[i - 1], b = fantD[i]; return fantPas * (i - 1 + (b > a ? (d - a) / (b - a) : 0)); } return -1; }
    /** Écart en secondes : + = tu es en avance (le fantôme est passé ici plus tard que toi). */
    double ecartS() { double tf = fantTempsA(pos); return tf < 0 ? Double.NaN : tf - tEcoule; }
    static String secondes(double s) { long n = Math.round(Math.abs(s)); return n < 60 ? n + " secondes" : (n / 60) + " minute" + (n / 60 > 1 ? "s" : "") + (n % 60 > 0 ? " " + (n % 60) : ""); }
    private String ecartPhrase() {
        double e = ecartS(), m = pos - fantPos();
        if (Double.isNaN(e)) return m >= 0 ? "Tu as " + km(m) + " d'avance sur ton fantôme." : "Ton fantôme a " + km(-m) + " d'avance.";
        if (Math.abs(e) < 3) return "Tu es à la hauteur de ton fantôme.";
        return e > 0 ? "Tu as " + secondes(e) + " d'avance sur ton fantôme." : "Ton fantôme est " + secondes(e) + " devant.";
    }

    /** ⏸ / ▶ : renvoie vrai si on est maintenant en pause. */
    boolean basculerPause() { if (fini) return false; pause = !pause; dire(pause ? "Pause. Le home-trainer passe à plat." : "C'est reparti !"); return pause; }

    double altitude(double p) {
        double x = Math.max(0, Math.min(total, p)) / pas; int i = (int) Math.floor(x);
        if (i >= alt.length - 1) return alt[alt.length - 1];
        return alt[i] + (alt[i + 1] - alt[i]) * (x - i);
    }

    double dplusFait() { double d = 0; int n = (int) Math.floor(pos / pas); for (int i = 1; i <= Math.min(n, alt.length - 1); i++) d += Math.max(0, alt[i] - alt[i - 1]); return d; }

    /** Côtes : au moins 200 m à 3 % de moyenne (en sautant les replats de moins de 100 m). */
    private void chercherCotes() {
        int n = alt.length - 1, i = 0, replat = (int) Math.ceil(100 / pas);
        while (i < n) {
            if ((alt[i + 1] - alt[i]) / pas < 0.02) { i++; continue; }
            int j = i, dernierHaut = i; double haut = alt[i];
            while (j < n) {
                j++;
                if (alt[j] > haut) { haut = alt[j]; dernierHaut = j; }
                if (j - dernierHaut > replat) break;
            }
            double lon = (dernierHaut - i) * pas, moy = lon > 0 ? (alt[dernierHaut] - alt[i]) / lon * 100 : 0;
            if (lon >= 200 && moy >= 3) { Cote c = new Cote(); c.debut = i * pas; c.fin = dernierHaut * pas; c.pente = moy; cotes.add(c); i = Math.max(i + 1, dernierHaut); }
            else i++;
        }
    }

    private void dire(String s) { aDire = aDire == null ? s : aDire + " " + s; }
    String prendreADire() { String s = aDire; aDire = null; return s; }

    static String km(double m) { if (m < 1000) return Math.round(m / 10) * 10 + " mètres"; String k = String.format(Locale.FRANCE, "%.1f", m / 1000).replace(",0", ""); return k + (k.equals("1") ? " kilomètre" : " kilomètres"); }
    static String pct(double v) { return String.format(Locale.FRANCE, "%.0f", v); }

    /** Avance de la vitesse donnée (km/h) depuis l'appel précédent (ms = horloge). */
    void avancer(long ms, double vitesseKmh) {
        if (fini) return;
        if (dernierMs < 0 && repris) { dernierMs = ms; repris = false; dire("Parcours repris à " + km(pos) + "." + (fantD != null && !fini ? " " + ecartPhrase() : "")); return; }
        if (dernierMs < 0) { dernierMs = ms; dire("Parcours " + nom + " : " + km(total) + ", " + Math.round(dplusTotal) + " mètres de dénivelé. Bonne route !"); return; }
        double dt = Math.max(0, Math.min(5, (ms - dernierMs) / 1000.0));
        dernierMs = ms;
        if (pause) return;
        tEcoule += dt;
        if (vitesseKmh > 0) pos += vitesseKmh / 3.6 * dt;
        if (fantD != null) {
            double m = pos - fantPos();
            if (m > 10 && cote < 0) { dire("Tu dépasses ton fantôme !"); }
            else if (m < -10 && cote > 0) { dire("Ton fantôme te dépasse."); }
            if (m > 10) cote = 1; else if (m < -10) cote = -1;
            if (!fantArriveDit && fantFini() && pos < total) { fantArriveDit = true; dire("Ton fantôme est arrivé. Reste " + km(total - pos) + "."); }
        }
        if (pos >= total) { pos = total; fini = true;
            String f = "";
            if (fantD != null) { double tf = fantTempsA(total); if (tf >= 0) { double e = tf - tEcoule; f = Math.abs(e) < 3 ? " À égalité avec ton fantôme !" : e > 0 ? " Tu bats ton fantôme de " + secondes(e) + " !" : " Ton fantôme gagne de " + secondes(e) + "."; } }
            dire("Arrivée ! " + km(total) + " et " + Math.round(dplusTotal) + " mètres de dénivelé." + f); return; }
        for (Cote c : cotes) {
            if (!c.annoncee && pos >= c.debut - 200 && pos < c.fin) { c.annoncee = true;
                double dans = c.debut - pos;
                dire((dans > 30 ? "Dans " + km(dans) + ", côte" : "Côte") + " de " + km(c.fin - c.debut) + " à " + pct(c.pente) + " pour cent" + (difficulte != 100 ? ", difficulté " + Math.round(difficulte) + " pour cent." : ".")); }
            if (!c.sommet && pos >= c.fin) { c.sommet = true; if (c.annoncee) dire("Sommet !"); }
        }
        for (Consigne c : consignes) if (!c.dite && pos >= c.d - 50) { c.dite = true; if (pos < c.d + 30) dire(phrase(c.texte)); }
        for (Consigne c : consignes) if (!c.atteinte && pos >= c.d) { c.atteinte = true; if (pos < c.d + 30) atteinte = c; }
        int k = (int) (pos / 1000);
        if (k > dernierKm) { dernierKm = k; dire("Kilomètre " + k + ". Reste " + km(total - pos) + " et " + Math.round(Math.max(0, dplusTotal - dplusFait())) + " mètres de dénivelé." + (fantD != null ? " " + ecartPhrase() : "")); }
    }

    // ---------- 💾 essai 46 : reprise après appli fermée (caméra, vidéo…) ----------
    private boolean repris = false;
    /** État à garder dans le téléphone : pos;temps;pause;fini;km;côté;fantôme arrivé;côtes annoncées;sommets. */
    String etatSauve() {
        StringBuilder a = new StringBuilder(), b = new StringBuilder();
        for (Cote c : cotes) { a.append(c.annoncee ? '1' : '0'); b.append(c.sommet ? '1' : '0'); }
        StringBuilder cs = new StringBuilder(); for (Consigne c : consignes) cs.append(c.dite ? '1' : '0');
        return String.format(Locale.ROOT, "%.1f;%.1f;%b;%b;%d;%d;%b;%s;%s;%s", pos, tEcoule, pause, fini, dernierKm, cote, fantArriveDit, a.length() > 0 ? a : "-", b.length() > 0 ? b : "-", cs.length() > 0 ? cs : "-");
    }
    /** Remet l'état gardé ; la prochaine seconde annonce « Parcours repris » au lieu de « Bonne route ». */
    void restaurer(String t) {
        try {
            String[] x = t.trim().split(";");
            pos = Math.max(0, Math.min(total, Double.parseDouble(x[0]))); tEcoule = Math.max(0, Double.parseDouble(x[1]));
            pause = Boolean.parseBoolean(x[2]); fini = Boolean.parseBoolean(x[3]); dernierKm = Integer.parseInt(x[4]); cote = Integer.parseInt(x[5]); fantArriveDit = Boolean.parseBoolean(x[6]);
            for (int i = 0; i < cotes.size(); i++) { cotes.get(i).annoncee = i < x[7].length() && x[7].charAt(i) == '1'; cotes.get(i).sommet = i < x[8].length() && x[8].charAt(i) == '1'; }
            if (x.length > 9) for (int i = 0; i < consignes.size(); i++) consignes.get(i).dite = i < x[9].length() && x[9].charAt(i) == '1';
            else for (Consigne c : consignes) c.dite = c.d < pos;
            for (Consigne c : consignes) c.atteinte = c.d <= pos;
            repris = true;
        } catch (Exception ignored) {}
    }

    /** ⏹ arrêt du parcours. */
    void arreter() { if (!fini) { fini = true; dire("Parcours arrêté à " + km(pos) + "."); } }

    double position() { return pos; }

    String etatJson() {
        Cote pro = null;
        for (Cote c : cotes) if (c.fin > pos) { pro = c; break; }
        return String.format(Locale.ROOT,
                "{\"nom\":\"%s\",\"pos\":%.0f,\"total\":%.0f,\"pente\":%.1f,\"penteF\":%.1f,\"dif\":%.0f,\"alt\":%.0f,\"dplus\":%.0f,\"dplusT\":%.0f,\"fini\":%b,\"pause\":%b,\"t\":%.0f,\"cote\":%s,\"fant\":%s,\"cons\":%s}",
                nom.replace("\\", "/").replace("\"", "'"), pos, total, pente(), fini ? 0 : penteFichier(pos), difficulte, altitude(pos), dplusFait(), dplusTotal, fini, pause, tEcoule,
                pro == null ? "null" : String.format(Locale.ROOT, "{\"dans\":%.0f,\"lon\":%.0f,\"pente\":%.1f}", Math.max(0, pro.debut - pos), pro.fin - pro.debut, pro.pente),
                fantD == null ? "null" : String.format(Locale.ROOT, "{\"pos\":%.0f,\"vit\":%.1f,\"fc\":%d,\"ecartM\":%.0f,\"ecartS\":%s,\"fini\":%b}",
                        fantPos(), fantVitesse(), fantCardio(), pos - fantPos(), Double.isNaN(ecartS()) ? "null" : String.valueOf(Math.round(ecartS())), fantFini()),
                consJson());
    }
    private String consJson() {
        Consigne c = prochaineConsigne(); if (c == null) return "null";
        return String.format(Locale.ROOT, "{\"dans\":%.0f,\"texte\":\"%s\"}", Math.max(0, c.d - pos), c.texte.replace("\\", "/").replace("\"", "'"));
    }
}
