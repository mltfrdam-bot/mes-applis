package fr.mesapplis.activite;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * 🏃 Fractionné guidé en course (essai 136) : échauffement, efforts en mètres (GPS), repos, retour au calme.
 * Décide QUAND changer d'étape et QUOI dire ; la voix, les bips et les tours du parcours sont dans ServiceSeance.
 * - alerte ❤️ : cœur au-dessus du maximum pendant « delai » secondes d'affilée → dit, puis rappel toutes les 30 s ; jamais pendant un repos ;
 * - alerte allure : codée, mais éteinte par défaut ; seulement pendant un effort, après 20 s, et jamais « plus vite » si le cœur est déjà haut ;
 * - l'instant exact du passage des 400 m est calculé entre deux secondes.
 * Java simple (rien d'Android) : testé hors téléphone (activite/tests/test-frac.js).
 *
 * Texte lu : 1re ligne « nom », 2e « fcOn|fcMax|fcDelai|alOn|alMin|alMax » (allures en s/km),
 * puis une ligne par étape « echauf|900 », « effort|400 » (mètres), « repos|60 », « calme|600 ».
 * Pour reprendre après une coupure, sauver() ajoute « #debut|étape|t0|d0 » en tête.
 */
final class GuideFrac {
    static final class Etape { String type; int val, no; }
    /** Une étape finie : t0 = seconde de départ dans la séance, t = durée, d = mètres. */
    static final class Fait { String type; int no, nb, fcMoy, fcMax, sur, limite; double t0, t, d; boolean partiel; }

    final String nom;
    final List<Etape> etapes = new ArrayList<>();
    int nbEfforts = 0;
    boolean fcOn = true, alOn = false;
    int fcLim = 165, fcDelai = 5, alMin = 310, alMax = 320;
    static final int RAPPEL = 30, ALLURE_APRES = 20, ALLURE_DELAI = 8;

    private long debut = 0;
    private int i = -1;
    private double t0 = 0, d0 = 0, tP = -1, dP = 0;
    private boolean fini = false, arrete = false;
    private int n = 0, som = 0, max = 0, sur = 0, fcVue = 0;
    private double hautDepuis = -1, hautDit = -1000, alDepuis = -1, alDit = -1000, gpsDepuis = -1;
    private int alSens = 0, derniereSec = -1;
    private boolean gpsDit = false, centDit = false, accelDit = false, cardioDit = false, dixDit = false;
    private String aDire = null;
    private int bip = 0, vibre = 0;
    private final List<Fait> faits = new ArrayList<>();

    private GuideFrac(String nom) { this.nom = nom; }

    static GuideFrac lire(String texte) {
        if (texte == null || texte.trim().isEmpty()) return null;
        String[] l = texte.split("\n"); int k = 0; String[] rep = null;
        if (l[0].startsWith("#")) { rep = l[0].substring(1).split("\\|"); k = 1; }
        if (l.length < k + 3) return null;
        GuideFrac g = new GuideFrac(l[k].trim().isEmpty() ? "Fractionné" : l[k].trim());
        g.alertes(l[k + 1]);
        for (int j = k + 2; j < l.length; j++) {
            String[] x = l[j].trim().split("\\|");
            if (x.length < 2 || !(x[0].equals("echauf") || x[0].equals("effort") || x[0].equals("repos") || x[0].equals("calme"))) continue;
            try { Etape e = new Etape(); e.type = x[0]; e.val = Integer.parseInt(x[1].trim()); if (e.val <= 0) continue;
                if (e.type.equals("effort")) g.nbEfforts++;
                e.no = g.nbEfforts; g.etapes.add(e); } catch (NumberFormatException ignored) {}
        }
        if (g.nbEfforts == 0) return null;
        if (rep != null && rep.length >= 4) try {
            g.debut = Long.parseLong(rep[0]); g.i = Integer.parseInt(rep[1]); g.t0 = Double.parseDouble(rep[2]); g.d0 = Double.parseDouble(rep[3]);
            g.tP = g.t0; g.dP = g.d0; if (g.i >= g.etapes.size()) g.fini = true;
        } catch (NumberFormatException e) { g.i = -1; }
        return g;
    }

    /** « fcOn|fcMax|fcDelai|alOn|alMin|alMax » ; changeable pendant la séance. */
    synchronized void alertes(String s) {
        String[] x = (s == null ? "" : s).trim().split("\\|"); if (x.length < 6) return;
        try {
            int lim = Integer.parseInt(x[1]), del = Integer.parseInt(x[2]), a = Integer.parseInt(x[4]), b = Integer.parseInt(x[5]);
            fcOn = x[0].equals("1"); fcLim = Math.max(80, Math.min(220, lim)); fcDelai = Math.max(0, Math.min(60, del));
            alOn = x[3].equals("1"); alMin = Math.max(120, Math.min(a, b)); alMax = Math.min(900, Math.max(a, b));
            hautDepuis = -1; alDepuis = -1;
        } catch (NumberFormatException ignored) {}
    }
    synchronized String alertesTexte() { return (fcOn ? 1 : 0) + "|" + fcLim + "|" + fcDelai + "|" + (alOn ? 1 : 0) + "|" + alMin + "|" + alMax; }

    synchronized void debut(long d) { debut = d; }
    synchronized long debut() { return debut; }

    synchronized String sauver() {
        StringBuilder s = new StringBuilder(String.format(Locale.ROOT, "#%d|%d|%.2f|%.2f\n", debut, i, t0, d0)).append(nom).append('\n').append(alertesTexte());
        for (Etape e : etapes) s.append('\n').append(e.type).append('|').append(e.val);
        return s.toString();
    }

    synchronized boolean enCours() { return !fini; }
    synchronized String prendreADire() { String s = aDire; aDire = null; return s; }
    /** 0 rien, 1 bip court, 2 bip long. */
    synchronized int prendreBip() { int b = bip; bip = 0; return b; }
    /** 0 rien, 1 ralentir (long), 2 accélérer (deux courts), 3 changement d'étape. */
    synchronized int prendreVibre() { int v = vibre; vibre = 0; return v; }
    synchronized List<Fait> prendreFaits() { List<Fait> l = new ArrayList<>(faits); faits.clear(); return l; }

    private void dire(String s) { aDire = aDire == null ? s : aDire + " " + s; }

    static String duree(double sec) {
        int s = (int) Math.round(sec), m = s / 60, r = s % 60;
        if (m == 0) return r + (r > 1 ? " secondes" : " seconde");
        return m + (m > 1 ? " minutes" : " minute") + (r > 0 ? " " + r : "");
    }

    /** Une fois par seconde. t = secondes depuis le début de la séance ; parti = le GPS a donné sa première position ; vit en m/s, -1 inconnue. */
    synchronized void seconde(double t, double dist, boolean parti, boolean gpsOk, int fc, double vit) {
        if (fini) return;
        if (i < 0) { if (!parti) return; tP = t; dP = dist; aDire = "Fractionné guidé."; entrer(0, t, dist); }
        if (t < tP) return;
        for (int garde = 0; garde < 200 && !fini; garde++) {
            Etape e = etapes.get(i); double tc, dc;
            if (e.type.equals("effort")) {
                dc = d0 + e.val; if (dist < dc) break;
                tc = dist - dP > 0.01 && dc >= dP ? tP + (t - tP) * (dc - dP) / (dist - dP) : t;
            } else {
                tc = t0 + e.val; if (t < tc) break;
                dc = t - tP > 0.01 && tc >= tP ? dP + (dist - dP) * (tc - tP) / (t - tP) : dist;
            }
            finir(tc, dc, false); entrer(i + 1, tc, dc);
        }
        tP = t; dP = dist;
        if (fini) return;
        Etape e = etapes.get(i); boolean effort = e.type.equals("effort"); fcVue = fc;
        if (fc > 0) { n++; som += fc; if (fc > max) max = fc; if (fc > fcLim) sur++; }
        double fait = t - t0;
        if (effort) {
            double reste = d0 + e.val - dist;
            if (!centDit && e.val >= 300 && reste <= 100 && reste > 40) { centDit = true; dire("Encore 100 mètres."); }
            if (gpsOk) { gpsDepuis = -1; } else if (gpsDepuis < 0) gpsDepuis = t; else if (!gpsDit && t - gpsDepuis >= 5) { gpsDit = true; dire("GPS perdu. La distance reprendra dès qu'il revient."); }
            if (!cardioDit && fcOn && fc <= 0 && fait >= 3) { cardioDit = true; dire("Pas de cardio : l'alerte du cœur ne marche pas."); }
        } else {
            int reste = (int) Math.ceil(t0 + e.val - t);
            boolean avantEffort = i + 1 < etapes.size() && etapes.get(i + 1).type.equals("effort");
            if (e.type.equals("echauf") && !accelDit && e.val >= 480 && reste <= 180) { accelDit = true; dire("Fais 3 accélérations douces de 15 secondes."); }
            if (avantEffort && !dixDit && e.val >= 20 && reste <= 10 && reste > 4) { dixDit = true; dire("Effort " + etapes.get(i + 1).no + " dans 10 secondes."); }
            if (avantEffort && reste >= 1 && reste <= 3 && reste != derniereSec) { derniereSec = reste; bip = 1; }
        }
        boolean haut = alerteCoeur(t, fc, e);
        alerteAllure(t, fait, effort, haut, gpsOk ? vit : -1);
    }

    /** Vrai si le cœur est au-dessus du maximum. */
    private boolean alerteCoeur(double t, int fc, Etape e) {
        if (!fcOn || fc <= fcLim || e.type.equals("repos")) { hautDepuis = -1; return fcOn && fc > fcLim; }
        if (hautDepuis < 0) hautDepuis = t;
        if (t - hautDepuis >= fcDelai && t - hautDit >= RAPPEL) { hautDit = t; vibre = 1; dire("Cœur à " + fc + ". Ralentis un peu."); }
        return true;
    }

    private void alerteAllure(double t, double fait, boolean effort, boolean coeurHaut, double vit) {
        if (!alOn || !effort || fait < ALLURE_APRES || vit < 0.5) { alDepuis = -1; return; }
        double a = 1000 / vit; int sens = a < alMin ? 1 : a > alMax ? 2 : 0;
        if (sens == 2 && coeurHaut) sens = 0;                       // jamais « accélère » avec un cœur trop haut
        if (sens == 0 || sens != alSens) { alSens = sens; alDepuis = sens == 0 ? -1 : t; return; }
        if (t - alDepuis >= ALLURE_DELAI && t - alDit >= RAPPEL) { alDit = t; if (vibre == 0) vibre = sens; dire(sens == 1 ? "Trop vite, ralentis." : "Trop lent, accélère un peu."); }
    }

    private void finir(double tc, double dc, boolean partiel) {
        Etape e = etapes.get(i); Fait f = new Fait();
        f.type = e.type; f.no = e.no; f.nb = nbEfforts; f.t0 = t0; f.t = Math.max(0, tc - t0); f.d = Math.max(0, dc - d0); f.partiel = partiel;
        f.fcMoy = n == 0 ? 0 : Math.round((float) som / n); f.fcMax = max; f.sur = sur; f.limite = fcOn ? fcLim : 0;
        faits.add(f);
        if (partiel) return;
        aDire = null;
        if (e.type.equals("effort") && f.d > 0) { int a = (int) Math.round(f.t / f.d * 1000); dire("Effort " + e.no + " fini en " + duree(f.t) + ". Allure " + a / 60 + " " + String.format(Locale.ROOT, "%02d", a % 60) + "."); }
    }

    private void entrer(int k, double t, double d) {
        i = k; t0 = t; d0 = d; n = som = max = sur = 0; hautDepuis = alDepuis = gpsDepuis = -1; alSens = 0; derniereSec = -1;
        gpsDit = centDit = accelDit = cardioDit = dixDit = false; vibre = 3; bip = 2;
        if (k >= etapes.size()) { fini = true; dire(arrete ? "Guidage arrêté. L'enregistrement continue." : "Séance terminée, bravo ! Tu peux arrêter l'enregistrement."); return; }
        Etape e = etapes.get(k);
        switch (e.type) {
            case "echauf": dire("Échauffement, " + duree(e.val) + ", très facile."); break;
            case "effort": dire((e.no == nbEfforts && nbEfforts > 1 ? "Dernier effort. " : "Effort " + e.no + " sur " + nbEfforts + ". ") + e.val + " mètres. C'est parti."); break;
            case "repos": dire("Repos, " + duree(e.val) + ". Trottine."); break;
            default: dire("Retour au calme, " + duree(e.val) + "."); break;
        }
    }

    /** ⏭ étape suivante, tout de suite (l'étape coupée est gardée, marquée incomplète). */
    synchronized void suivant() { if (fini || i < 0) return; finir(tP, dP, true); aDire = null; entrer(i + 1, tP, dP); }
    /** ⏹ arrête le guidage ; l'enregistrement de la séance continue. */
    synchronized void arreter() { if (fini) return; if (i >= 0) finir(tP, dP, true); arrete = true; aDire = null; entrer(etapes.size(), Math.max(0, tP), dP); }
    /** Fin de la séance : garde l'étape en cours si elle a vraiment commencé. */
    synchronized void clore() { if (!fini && i >= 0 && tP - t0 >= 5) finir(tP, dP, true); fini = true; aDire = null; }

    static String titre(Etape e, int nb) { return e.type.equals("effort") ? "Effort " + e.no + " / " + nb : e.type.equals("repos") ? "Repos" : e.type.equals("echauf") ? "Échauffement" : "Retour au calme"; }

    /** Texte court pour la notification. */
    synchronized String court() {
        if (fini) return ""; if (i < 0) return "Fractionné prêt · ";
        Etape e = etapes.get(i);
        return titre(e, nbEfforts) + " " + (e.type.equals("effort") ? Math.max(0, Math.round(d0 + e.val - dP)) + " m" : (int) Math.max(0, Math.ceil(t0 + e.val - tP)) / 60 + ":" + String.format(Locale.ROOT, "%02d", (int) Math.max(0, Math.ceil(t0 + e.val - tP)) % 60)) + " · ";
    }

    synchronized String etatJson() {
        Etape e = !fini && i >= 0 ? etapes.get(i) : null, s = !fini && i + 1 < etapes.size() ? etapes.get(i + 1) : null;
        return String.format(Locale.ROOT, "{\"nom\":%s,\"i\":%d,\"nb\":%d,\"type\":\"%s\",\"titre\":%s,\"reste\":%d,\"t\":%d,\"d\":%d,\"suiv\":%s,\"fini\":%b,\"arrete\":%b,\"haut\":%b,\"al\":\"%s\"}",
                Json.texte(nom), i, etapes.size(), e == null ? "" : e.type, Json.texte(e == null ? "" : titre(e, nbEfforts)),
                e == null ? 0 : (int) Math.max(0, Math.ceil(e.type.equals("effort") ? d0 + e.val - dP : t0 + e.val - tP)), e == null ? 0 : Math.round(tP - t0), e == null ? 0 : Math.round(dP - d0),
                Json.texte(s == null ? "" : titre(s, nbEfforts) + (s.type.equals("effort") ? " · " + s.val + " m" : " · " + duree(s.val))), fini, arrete, fcOn && fcVue > fcLim, alertesTexte());
    }
}
