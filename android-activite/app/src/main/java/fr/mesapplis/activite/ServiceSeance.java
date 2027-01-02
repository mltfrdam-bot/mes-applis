package fr.mesapplis.activite;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.location.LocationRequest;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.speech.tts.TextToSpeech;
import android.os.Vibrator;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Le service permanent de séance : c'est lui qui tient la ceinture H10 et qui enregistre, même écran éteint
 * et téléphone dans le sac. Android le garde en vie grâce à sa notification permanente.
 *
 * - Il tourne dès qu'on connecte la ceinture ; pendant un enregistrement, il empêche le téléphone de s'endormir.
 * - Chaque seconde est écrite tout de suite dans « seance-en-cours.txt ». Si l'appli est tuée, Android relance
 *   le service (ou l'appli le relance à son ouverture) et l'enregistrement reprend à partir de ce journal.
 * - À la fin, l'enregistrement complet est écrit dans « enregistrements/rec-<début>.json » ; la page l'ajoute à l'Historique.
 * - Étape 4 : pour une course, il écoute aussi le GPS (un point par seconde), écran éteint. Le calcul est dans Parcours ;
 *   tous les points sont gardés dans « enregistrements/gps-<début>.txt ».
 * - Fantôme de course (version 1.10) : la page écrit la course de référence dans « fantome-en-cours.json » ; le service compare
 *   chaque seconde et annonce l'écart à la voix, écran éteint. Le calcul est dans Fantome.
 */
public class ServiceSeance extends Service implements LienH10.Ecoute, LienKickr.Ecoute, LienManettes.Ecoute, LienPod.Ecoute {
    static final String ACTION_CONNECTER = "fr.mesapplis.activite.CONNECTER";
    static final String ACTION_DEMARRER = "fr.mesapplis.activite.DEMARRER";
    static final String ACTION_REPRENDRE = "fr.mesapplis.activite.REPRENDRE";
    static final String ACTION_TOUR = "fr.mesapplis.activite.TOUR";
    static final String ACTION_VOIX = "fr.mesapplis.activite.VOIX";
    static final String ACTION_PHASE = "fr.mesapplis.activite.PHASE";   // essai 90
    static final String EXTRA_ACT = "act";
    static final String EXTRA_GPS = "gps";
    static final String FANTOME = "fantome-en-cours.json";
    static final String ACT_SALON = "salon", SALON_TOUR = "salon-tour.txt";     // 🏠 longueur du tour, écrite par la page
    /** États du GPS pour l'écran. */
    static final int GPS_ARRET = 0, GPS_RECHERCHE = 1, GPS_OK = 2, GPS_ETEINT = 3, GPS_SANS_DROIT = 4, GPS_LIMITE = 5;
    static final String JOURNAL = "seance-en-cours.txt";
    static final String ROUTE = "parcours-ht-en-cours.txt", ROUTE_ETAT = "parcours-ht-etat.txt";   // essai 46 : parcours repris si l'appli est tuée
    private static final String CANAL = "seance";
    private static final int ID_NOTIF = 1;
    private static final long ARRET_SI_INUTILE = 10 * 60 * 1000;
    private static final long VIEUX_JOURNAL = 3 * 60 * 60 * 1000;

    /** Le service en marche, s'il y en a un (même processus que l'écran). */
    static volatile ServiceSeance actif;

    private final SuiviImpacts suivi = new SuiviImpacts();
    private final Handler h = new Handler(Looper.getMainLooper());
    private LienH10 lien;
    private volatile Enregistreur enr;
    private volatile Brut brut;                         // mesures brutes de la séance en cours (un fichier par séance)
    private volatile Brut brutReps; private volatile long repsDebut = 0, repsVu = 0;   // 🏋️ séance de répétitions : mesures de la ceinture gardées et transmises à la page
    private volatile Parcours gps;                      // parcours GPS de la séance en cours, s'il y en a un
    private LocationManager positions;
    private boolean gpsEcoute = false, gpsLimite = false, gpsKm = true;
    private int typePremierPlan = -1;
    private long gpsEssai = 0;
    private volatile Fantome fantome;                   // la course contre laquelle on court, s'il y en a une
    private TextToSpeech voix;
    private boolean voixPrete = false, fantomeArriveDit = false;
    private LienManettes manettes;                      // 🎮 manettes Zwift (essai 16)
    private final java.util.Set<Integer> finDits = new java.util.HashSet<>();
    private long dernierCoaching = 0;
    private String aDire = null, rythme = "m500";
    private volatile boolean voixOn = true, prevOn = true;
    // 1.14 : home-trainer (activité « ht »)
    static final String ACT_HT = "ht";
    private LienKickr kickr;
    // 👟 COROS Pod 2 (22/12/2026) : source à part, à côté du GPS (marche et footing)
    private LienPod lienPod;
    private volatile Pod pod;
    private volatile Velo velo;
    private static final Ftms.Mesure SANS_MESURE = new Ftms.Mesure();   // 1.13 : voix et prévision, coupables pendant la course
    // essai 37 : 🚲 « Mon VTT », les vitesses du vrai vélo imitées (watts recalculés chaque seconde, envoyés en ERG)
    private volatile Braquets vtt;
    // essai 40 : 📏 test FTP en cours (ou fini, gardé pour l'affichage jusqu'au suivant)
    private volatile TestFtp ftp;
    private volatile long ftpDebut = 0;
    private String consigneCle = "";
    // essai 41 : 🧩 séance préparée en cours (ou finie, gardée pour l'affichage)
    private volatile PlanSeance plan;
    // essai 42 : inertie de Mon VTT, journal des changements, parcours GPX/FIT
    private double vttLisse = -1; private long vttLisseT = 0;
    private volatile boolean vttUtilise = false;
    private int planBlocVu = -1; private String ftpPhaseVu = "";
    private volatile ParcoursHt route;
    private volatile long routeDebut = 0;
    private long routeSauveMs = 0;
    private volatile long planDebut = 0;
    private volatile double penteRoute = 0;
    // 🗺️ essai 51 : balade libre (la page fait avancer le chemin sur la carte et envoie la pente de la rue ; ◀ ▶ des manettes = choix aux intersections)
    volatile boolean balade = false; volatile int baladeG = 0, baladeD = 0;
    private volatile int vttCible = 0, vttEnvoye = -1;
    private long vttEnvoyeT = 0;
    private long annonceRang = -1;
    // essai 90 : 🎯 zone cardio guidée à la voix, et allures de la course (footing, marche, accélération, ravitaillement)
    private final ZoneCardio zone = new ZoneCardio();
    private volatile String phase = "footing"; private volatile long phaseT = 0;
    // essai 136 : 🏃 fractionné guidé (échauffement, efforts en mètres, repos, retour au calme)
    private volatile GuideFrac frac;
    private File dossier;
    private PowerManager.WakeLock verrou;
    private ToneGenerator son;
    private NotificationManager notifs;

    private volatile int fc = 0;
    private volatile long fcT = 0;
    private volatile int accCompte = 0, accTaux = 0;
    private long dernierBip = 0, dernierTaux = 0, inutileDepuis = 0;
    private String derniereNotif = "";
    private boolean premierPlan = false;
    private String version = "";

    static File dossierDonnees(Context c) { return new File(c.getFilesDir(), "donnees"); }
    static boolean droitGps(Context c) { return c.checkSelfPermission("android.permission.ACCESS_FINE_LOCATION") == PackageManager.PERMISSION_GRANTED; }
    static File dossierEnregistrements(File dossier) { return new File(dossier, "enregistrements"); }
    static boolean aReprendre(Context c) { File f = new File(dossierDonnees(c), JOURNAL); return f.exists() && f.length() > 0; }

    /** essai 46 : petit fichier texte écrit d'un coup (fichier .tmp puis renommé). */
    static void ecrireTexte(File f, String t) {
        try { File tmp = new File(f.getPath() + ".tmp"); try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(t.getBytes(StandardCharsets.UTF_8)); } if (f.exists()) f.delete(); tmp.renameTo(f); } catch (Exception ignored) {}
    }
    static String lireTexte(File f) {
        try { return new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8); } catch (Exception e) { return null; }
    }
    private void routeSauver() {
        ParcoursHt r = route; Enregistreur e = enr; if (r == null || e == null) return;
        ecrireTexte(new File(dossier, ROUTE_ETAT), e.debut + ";" + routeDebut + "\n" + r.etatSauve());
    }
    private void routeOublier() { new File(dossier, ROUTE).delete(); new File(dossier, ROUTE_ETAT).delete(); }
    /** Au redémarrage du service pendant une séance home-trainer : le parcours reprend où il en était. */
    private void routeReprendre(Enregistreur e) {
        try {
            String t = lireTexte(new File(dossier, ROUTE)), st = lireTexte(new File(dossier, ROUTE_ETAT));
            if (t == null || st == null) return;
            int i = t.indexOf('\n'); if (i < 0 || !t.substring(0, i).trim().equals(String.valueOf(e.debut))) { routeOublier(); return; }
            String[] l = st.split("\n", 2); String[] tete = l[0].split(";");
            if (l.length < 2 || !tete[0].trim().equals(String.valueOf(e.debut))) return;
            ParcoursHt r = ParcoursHt.lire(t.substring(i + 1)); r.restaurer(l[1]);
            routeDebut = Long.parseLong(tete[1].trim()); route = r;
        } catch (Exception ignored) {}
    }

    /** Écrit un enregistrement terminé dans « enregistrements/rec-<début>.json ». Renvoie le nom du fichier, ou "" en cas d'échec. */
    static String ecrireEnregistrement(File dossier, long debut, String json) {
        String nom = "rec-" + debut + ".json";
        try {
            File dir = new File(dossier, "enregistrements");
            if (!dir.exists()) dir.mkdirs();
            File tmp = new File(dir, nom + ".tmp"), fin = new File(dir, nom);
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(json.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
            if (fin.exists()) fin.delete();
            return tmp.renameTo(fin) ? nom : "";
        } catch (Exception e) {
            return "";
        }
    }

    /**
     * Une séance jamais terminée et arrêtée depuis plus de 3 heures (appli tuée, téléphone éteint…) n'est pas reprise :
     * elle est rangée telle quelle dans les enregistrements, avec sa vraie heure de fin. Rien n'est perdu.
     */
    static void cloturerVieuxJournal(Context c) {
        try {
            File dossier = dossierDonnees(c), journal = new File(dossier, JOURNAL);
            if (!journal.exists() || journal.length() == 0) return;
            if (System.currentTimeMillis() - journal.lastModified() < VIEUX_JOURNAL) return;
            Enregistreur e = Enregistreur.relire(journal);
            if (e == null) { journal.renameTo(new File(dossier, "seance-illisible-" + System.currentTimeMillis() + ".txt")); return; }
            long fin = e.finConnue();
            String parcours = null;
            try {
                Parcours p = Parcours.relire(Parcours.fichierDe(dossierEnregistrements(dossier), e.debut));
                if (p != null) { fin = Math.max(fin, p.finConnue()); parcours = avecFantome(p.resumeJson(fin), lireFantome(dossier)); }
            } catch (Exception ignored) {}
            Velo v = null;
            try { v = Velo.reprendre(Velo.fichierDe(dossierEnregistrements(dossier), e.debut), e.debut); } catch (Exception ignored) {}
            Pod pd = Pod.relire(Pod.fichierDe(dossierEnregistrements(dossier), e.debut));
            String nom = ecrireEnregistrement(dossier, e.debut, avecPod(avecVelo(e.terminer(fin, "APK (séance clôturée après coup)", parcours), v), pd == null ? null : pd.resumeJson(fin, "")));
            if (!nom.isEmpty()) { journal.delete(); new File(dossier, FANTOME).delete(); new File(dossier, ROUTE).delete(); new File(dossier, ROUTE_ETAT).delete(); }
        } catch (Exception ignored) {}
    }

    @Override
    public void onCreate() {
        super.onCreate();
        actif = this;
        dossier = dossierDonnees(this);
        if (!dossier.exists()) dossier.mkdirs();
        notifs = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (notifs != null) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Séance en cours", NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Affiche la séance et la ceinture H10 pendant que l'appli travaille écran éteint.");
            canal.setShowBadge(false);
            canal.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            notifs.createNotificationChannel(canal);
        }
        try { version = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception ignored) {}
        SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
        suivi.regler(p.getInt("impSeuil", 2500), p.getInt("impRearme", 1800), p.getBoolean("impBip", true), p.getInt("impEcart", 400));
        lien = new LienH10(this, this);
        try { son = new ToneGenerator(AudioManager.STREAM_MUSIC, 90); } catch (Exception e) { son = null; }
        cloturerVieuxJournal(this);
        try { enr = Enregistreur.reprendre(new File(dossier, JOURNAL), System.currentTimeMillis()); } catch (Exception e) { enr = null; }
        positions = (LocationManager) getSystemService(LOCATION_SERVICE);
        gpsKm = p.getBoolean("gpsKm", true);
        Enregistreur e = enr;
        if (e != null) { try { gps = Parcours.reprendre(Parcours.fichierDe(dossierEnregistrements(dossier), e.debut), System.currentTimeMillis()); } catch (Exception x) { gps = null; } }
        rythme = p.getString("fantomeRythme", "m500");
        voixOn = p.getBoolean("voixOn", true); prevOn = p.getBoolean("prevOn", true);
        if (gps != null) chargerFantome();
        if (e != null) { phaseReprendre(e.debut); zoneLire(); }
        if (e != null && gps != null) { GuideFrac f = GuideFrac.lire(p.getString("fracCours", "")); if (f != null && f.debut() == e.debut) { frac = f; initVoix(); } }
        kickr = new LienKickr(this, this);
        manettes = new LienManettes(this, this);
        lienPod = new LienPod(this, this);
        if (e != null) demarrerPod(e);
        if (e != null) demarrerManettes();
        if (e != null && ACT_HT.equals(e.activite())) {
            try { velo = Velo.reprendre(Velo.fichierDe(dossierEnregistrements(dossier), e.debut), e.debut); } catch (Exception x) { velo = null; }
            if (velo == null) velo = Velo.nouveau(Velo.fichierDe(dossierEnregistrements(dossier), e.debut), e.debut);
            kickr.regler(velo.mode(), velo.consigne());
            kickr.demarrer(p.getString("kickrAdresse", ""));
            routeReprendre(e);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int id) {
        String action = intent == null ? null : intent.getAction();
        boolean avecGps = ACTION_DEMARRER.equals(action) && enr == null && intent.getBooleanExtra(EXTRA_GPS, false) && !ACT_SALON.equals(intent.getStringExtra(EXTRA_ACT));   // 🏠 au salon : jamais de GPS
        // bouton « Tour » de la notification : le service tourne déjà, il n'y a rien d'autre à faire
        if (ACTION_TOUR.equals(action) && premierPlan && enr != null) { tour(); return START_STICKY; }
        if (ACTION_PHASE.equals(action) && premierPlan && enr != null) { changerPhase(intent.getStringExtra("p")); return START_STICKY; }
        if (ACTION_VOIX.equals(action) && premierPlan) { basculerVoix(); return START_STICKY; }
        if (!mettreAuPremierPlan(avecGps || gps != null)) { stopSelf(); return START_NOT_STICKY; }
        if (ACTION_DEMARRER.equals(action) && enr == null) {
            try {
                long debut = System.currentTimeMillis();
                String act = intent.getStringExtra(EXTRA_ACT);
                enr = Enregistreur.nouveau(new File(dossier, JOURNAL), debut, act);
                if (avecGps) {
                    SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                    gpsKm = p.getBoolean("gpsKm", true);
                    try { gps = Parcours.nouveau(Parcours.fichierDe(dossierEnregistrements(dossier), debut), debut, "velo".equals(act) ? 28 : 12, p.getString("gpsSource", "sat")); } catch (Exception x) { gps = null; }
                    rythme = p.getString("fantomeRythme", "m500");
                    voixOn = p.getBoolean("voixOn", true); prevOn = p.getBoolean("prevOn", true);
                    if (gps != null) chargerFantome();
                }
                phase = "marche".equals(act) ? "marche" : "footing"; phaseT = debut; zone.repartir(); zoneLire();
                fracPreparer(debut);
                demarrerManettes();
                demarrerPod(enr);
                if (ACT_HT.equals(act)) {
                    SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                    velo = Velo.nouveau(Velo.fichierDe(dossierEnregistrements(dossier), debut), debut);
                    velo.regler(Ftms.LIBRE, 0);
                    kickr.regler(Ftms.LIBRE, 0);
                    kickr.demarrer(p.getString("kickrAdresse", ""));
                }
            } catch (Exception e) {
                enr = null;
            }
        }
        if (enr == null && !ACTION_CONNECTER.equals(action) && !ACTION_DEMARRER.equals(action)) {
            // relancé par Android sans rien à reprendre : on s'arrête
            if (lien.etat() == LienH10.ARRET) { arreter(); return START_NOT_STICKY; }
        }
        Enregistreur e = enr;
        if (e != null && brut == null && LienH10.droit(this)) brut = Brut.ouvrir(new File(new File(dossier, "enregistrements"), "brut-" + e.debut + ".bin"), e.debut);
        lien.demarrer(getSharedPreferences("reglages", MODE_PRIVATE).getString("h10Adresse", ""));
        ajuster();
        h.removeCallbacks(tic);
        h.postDelayed(tic, 1000);
        return START_STICKY;
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    /** L'appli est balayée de la liste des applis récentes : on continue si une séance est en cours. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        if (enr == null) arreter();
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        h.removeCallbacksAndMessages(null);
        try { lien.arreter(); } catch (Exception ignored) {}
        try { if (kickr != null) kickr.arreter(); } catch (Exception ignored) {}
        try { if (manettes != null) manettes.arreter(); } catch (Exception ignored) {}
        try { if (lienPod != null) lienPod.arreter(); } catch (Exception ignored) {}
        { Pod p = pod; pod = null; if (p != null) p.fermer(); }
        Enregistreur e = enr;
        if (e != null) e.fermerJournal(false);          // le journal reste sur le téléphone : la séance pourra reprendre
        enr = null;
        Brut b = brut;
        brut = null;
        if (b != null) b.fermer();
        { Brut r = brutReps; brutReps = null; repsDebut = 0; if (r != null) r.fermer(); }
        ecouterGps(false);
        Parcours g = gps;
        gps = null;
        if (g != null) g.fermer();                       // le fichier du tracé reste : la séance pourra reprendre
        try { if (voix != null) voix.shutdown(); } catch (Exception ignored) {}
        voix = null;
        relacher();
        try { if (son != null) son.release(); } catch (Exception ignored) {}
        if (actif == this) actif = null;
        super.onDestroy();
    }

    // ---------- Premier plan, veille, notification ----------

    /**
     * Android exige de dire pourquoi le service tourne : « appareil connecté » (ceinture) et, pour une course, « position ».
     * Le type « position » n'est accepté que si l'appli est à l'écran à ce moment-là (ou si la position est autorisée « toujours ») :
     * après une relance par Android en arrière-plan, on continue sans lui (GPS limité) et on le redemande au retour de l'écran.
     */
    private boolean mettreAuPremierPlan(boolean avecGps) {
        int base = LienH10.droit(this) ? ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE : 0;
        boolean veutGps = avecGps && droitGps(this);
        if (veutGps && poser(base | ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)) { gpsLimite = false; return true; }
        if (base != 0 && poser(base)) { gpsLimite = veutGps; return true; }
        return false;                                    // par ex. autorisation Bluetooth retirée
    }

    private boolean poser(int type) {
        try {
            startForeground(ID_NOTIF, notification(), type);
            premierPlan = true;
            typePremierPlan = type;
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Capteur de mouvement et blocage de la veille : seulement quand il y a une raison. */
    private void ajuster() {
        boolean enregistre = enr != null;
        lien.accVouloir(enregistre || suivi.essaiEnCours() || repsDebut > 0);
        if (enregistre) {
            if (verrou == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) { verrou = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "journal:seance"); verrou.setReferenceCounted(false); }
            }
            try { if (verrou != null && !verrou.isHeld()) verrou.acquire(6 * 60 * 60 * 1000L); } catch (Exception ignored) {}
        } else {
            relacher();
        }
        boolean avecGps = gps != null;
        int voulu = (LienH10.droit(this) ? ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE : 0) | (avecGps && droitGps(this) ? ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION : 0);
        if (premierPlan && voulu != typePremierPlan && (!gpsLimite || MainActivity.visible)) mettreAuPremierPlan(avecGps);
        ecouterGps(avecGps);
        majNotification(true);
    }

    // ---------- GPS ----------

    private final LocationListener ecouteGps = new LocationListener() {
        @Override public void onLocationChanged(Location l) { position(l); }
        @Override public void onProviderEnabled(String f) { h.post(() -> majNotification(false)); }
        @Override public void onProviderDisabled(String f) { h.post(() -> majNotification(false)); }
        @Override public void onStatusChanged(String f, int etat, Bundle b) { }
    };

    private void ecouterGps(boolean oui) {
        if (positions == null) return;
        if (!oui) {
            if (gpsEcoute) { try { positions.removeUpdates(ecouteGps); } catch (Exception ignored) {} gpsEcoute = false; }
            return;
        }
        if (gpsEcoute || !droitGps(this)) return;
        gpsEssai = System.currentTimeMillis();
        try {
            boolean melange = "mix".equals(getSharedPreferences("reglages", MODE_PRIVATE).getString("gpsSource", "sat")) && positions.hasProvider(LocationManager.FUSED_PROVIDER);
            LocationRequest r = new LocationRequest.Builder(1000L).setQuality(LocationRequest.QUALITY_HIGH_ACCURACY).setMinUpdateIntervalMillis(500L).build();
            positions.requestLocationUpdates(melange ? LocationManager.FUSED_PROVIDER : LocationManager.GPS_PROVIDER, r, getMainExecutor(), ecouteGps);
            gpsEcoute = true;
        } catch (Exception e) {
            gpsEcoute = false;                           // GPS absent ou refusé : on réessaiera
        }
    }

    private void position(Location l) {
        Parcours p = gps;
        if (p == null || enr == null || l == null) return;
        long maintenant = System.currentTimeMillis();
        int satellites = 0;
        try { Bundle x = l.getExtras(); if (x != null) satellites = x.getInt("satellites", 0); } catch (Exception ignored) {}
        double vitesse = l.hasSpeed() && !(l.hasSpeedAccuracy() && l.getSpeedAccuracyMetersPerSecond() > 2) ? l.getSpeed() : -1;
        int r = p.point(maintenant - p.debut, l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 0, l.hasAltitude() ? l.getAltitude() : 0, vitesse, satellites);
        if ((r & Parcours.PREMIER) != 0) {
            vibrer(new long[]{0, 150, 120, 150});
            if (fantome != null && !"non".equals(rythme)) dire("GPS prêt. Le fantôme part avec toi.");
            h.post(() -> majNotification(false));
        }
        if ((r & Parcours.KM) != 0 && gpsKm) vibrer(new long[]{0, 500, 200, 500});
    }

    private void vibrer(long[] motif) {
        try {
            Vibrator vb = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (vb != null) vb.vibrate(VibrationEffect.createWaveform(motif, -1));
        } catch (Exception ignored) {}
    }

    private boolean gpsAllume() {
        try { return positions != null && positions.isLocationEnabled() && positions.isProviderEnabled(LocationManager.GPS_PROVIDER); } catch (Exception e) { return false; }
    }

    private int gpsEtat(long maintenant) {
        Parcours p = gps;
        if (p == null) return GPS_ARRET;
        if (!droitGps(this)) return GPS_SANS_DROIT;
        if (!gpsAllume()) return GPS_ETEINT;
        if (p.frais(maintenant)) return GPS_OK;
        return gpsLimite ? GPS_LIMITE : GPS_RECHERCHE;
    }

    private static String texteGps(int etat) {
        switch (etat) {
            case GPS_OK: return "GPS prêt";
            case GPS_RECHERCHE: return "recherche des satellites…";
            case GPS_ETEINT: return "⚠️ position éteinte sur le téléphone";
            case GPS_SANS_DROIT: return "⚠️ position non autorisée";
            case GPS_LIMITE: return "⚠️ GPS en pause : ouvre l'appli";
            default: return "";
        }
    }

    static String kmTexte(double metres) { return String.format(Locale.FRANCE, "%.2f km", metres / 1000.0); }
    static String allureTexte(double metresParSeconde) {
        if (!(metresParSeconde > 0.4)) return "–";
        int s = (int) Math.round(1000.0 / metresParSeconde);
        return (s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60) + " /km";
    }

    /** Tour marqué à la main (bouton de l'écran ou de la notification). */
    boolean tour() {
        Parcours p = gps;
        if (p == null || enr == null) return false;
        p.tour(System.currentTimeMillis() - p.debut, fcFraiche());
        vibrer(new long[]{0, 80});
        h.post(() -> majNotification(true));
        return true;
    }

    /** L'écran de l'appli vient de revenir : si le GPS avait été limité (service relancé en arrière-plan), on le remet en route. */
    void ecranRevenu() { if (gps != null && (gpsLimite || !gpsEcoute)) h.post(this::ajuster); }

    void reglerGps(boolean km) { gpsKm = km; }

    // ---------- Fantôme de course ----------

    static Fantome lireFantome(File dossier) {
        try {
            File f = new File(dossier, FANTOME);
            if (!f.exists() || f.length() < 20) return null;
            byte[] b = new byte[(int) Math.min(f.length(), 2000000)];
            try (FileInputStream in = new FileInputStream(f)) { int lu = 0; while (lu < b.length) { int n = in.read(b, lu, b.length - lu); if (n < 0) break; lu += n; } }
            return Fantome.lire(new String(b, StandardCharsets.UTF_8));
        } catch (Exception e) {
            return null;
        }
    }

    /** Ajoute la séance de home-trainer (watts, cadence, vitesse à la seconde) à l'enregistrement. */
    static String avecVelo(String enregistrement, Velo v) {
        if (v == null || enregistrement == null || !enregistrement.endsWith("}")) return enregistrement;
        String j = v.resumeJson();
        try { new org.json.JSONObject(j); } catch (Exception e) { return enregistrement; }
        return enregistrement.substring(0, enregistrement.length() - 1) + ",\"velo\":" + j + "}";
    }

    // ---------- 👟 COROS Pod 2 ----------

    private void demarrerPod(Enregistreur e) {
        EnregCoups.fermer();                              // 🎾 le Pod ne tient qu'une liaison
        if (lienPod == null || !(avecPhases() || "tennis".equals(e.activite()) || salon(e))) return;    // à pied avec GPS, tennis et salon (sans GPS)
        SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
        if (!p.getBoolean("podOn", true) && !salon(e)) return;    // au salon, la distance vient du Pod : toujours cherché
        try { pod = Pod.ouvrir(Pod.fichierDe(dossierEnregistrements(dossier), e.debut), e.debut, System.currentTimeMillis()); } catch (Exception x) { pod = null; return; }
        if (salon(e)) { salonLancer(); pod.tour(salon.tour); }
        lienPod.demarrer(p.getString("podAdresse", ""));
    }

    // ---------- 🏠 Course au salon (01/01/2027) ----------
    private volatile Salon salon = null;
    private static boolean salon(Enregistreur e) { return e != null && ACT_SALON.equals(e.activite()); }
    private void salonLancer() {
        String t = "";
        try { t = new String(java.nio.file.Files.readAllBytes(new File(dossier, SALON_TOUR).toPath()), StandardCharsets.UTF_8); } catch (Exception ignored) {}
        salon = new Salon(Salon.lireTour(t)); initVoix();
    }
    private void salonSeconde(long maintenant) {
        Enregistreur e = enr; if (!salon(e)) return;
        Pod p = pod; if (salon == null) salonLancer();
        String t = salon.seconde((maintenant - e.debut) / 1000, p != null && p.frais(maintenant), p == null ? 0 : p.distance());
        if (t == null) return;
        if (gpsKm && t.contains("kilomètre")) vibrer(new long[]{0, 500, 200, 500});
        annoncer(t);
    }

    private void arreterPod() {
        salon = null;
        Pod p = pod;
        pod = null;
        if (p != null) p.fermer();
        h.post(() -> { try { if (pod == null) lienPod.arreter(); } catch (Exception ignored) {} });
    }
    /** Le résumé pour l'enregistrement. Pod jamais vu et jamais connu : rien (pas de ligne inutile). */
    private String podResume(long fin) {
        Pod p = pod;
        if (p == null || (p.vide() && !salon(enr) && getSharedPreferences("reglages", MODE_PRIVATE).getString("podAdresse", "").isEmpty())) return null;
        return p.resumeJson(fin, lienPod.texte());
    }
    static String avecPod(String enregistrement, String j) {
        if (j == null || enregistrement == null || !enregistrement.endsWith("}")) return enregistrement;
        try { new org.json.JSONObject(j); } catch (Exception e) { return enregistrement; }
        return enregistrement.substring(0, enregistrement.length() - 1) + ",\"pod\":" + j + "}";
    }
    @Override public boolean podMessage(byte[] b) { Pod p = pod; return p != null && p.message(b, System.currentTimeMillis()); }
    boolean podFrais() { Pod p = pod; return p != null && p.frais(System.currentTimeMillis()); }
    @Override public void podLien(boolean relie) { Pod p = pod; if (p != null) p.lien(relie, System.currentTimeMillis()); }
    @Override public void podBatterie(int pc) { Pod p = pod; if (p != null) p.batterie(pc, System.currentTimeMillis()); }
    @Override public void podTrouve(String adresse, String nom) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("podAdresse", adresse).putString("podNom", nom).apply(); }
    /** ⚙️ 👟 Pod oui / non, aussi pendant une séance. */
    void reglerPod(boolean oui) {
        h.post(() -> { Enregistreur e = enr; if (e == null) return; if (oui) { if (pod == null) demarrerPod(e); else { lienPod.arreter(); lienPod.demarrer(getSharedPreferences("reglages", MODE_PRIVATE).getString("podAdresse", "")); } } else lienPod.arreter(); });
    }

    /** Range le fantôme dans le résumé du parcours, pour que le bilan puisse être refait plus tard. */
    static String avecFantome(String parcours, Fantome f) {
        if (parcours == null || f == null || !parcours.endsWith("}")) return parcours;
        try { new org.json.JSONObject(f.json()); } catch (Exception e) { return parcours; }   // jamais de texte abîmé dans l'enregistrement
        return parcours.substring(0, parcours.length() - 1) + ",\"fantome\":" + f.json() + "}";
    }

    /** 🔧 Pourquoi le fantôme est (ou n'est pas) chargé : affiché dans le détail de la séance et dit par la voix. */
    private volatile String fantomeDiag = "";

    private void chargerFantome() {
        fantome = lireFantome(dossier);
        try {
            File ff = new File(dossier, FANTOME);
            if (fantome != null) fantomeDiag = "fantôme chargé : " + fantome.nom + ", " + fantome.dist + " m en " + fantome.temps() + " s";
            else if (!ff.exists()) fantomeDiag = "aucun fichier de fantôme (pas de fantôme choisi pour cette activité)";
            else if (ff.length() < 20) fantomeDiag = "fichier de fantôme vide (" + ff.length() + " octets) : pas de fantôme choisi, ou fantôme sans tracé GPS";
            else { byte[] b = new byte[(int) Math.min(160, ff.length())]; try (FileInputStream in = new FileInputStream(ff)) { in.read(b); } fantomeDiag = "fichier de fantôme illisible (" + ff.length() + " octets) : " + new String(b, StandardCharsets.UTF_8).replace("\"", "'"); }
        } catch (Exception e) { fantomeDiag = "erreur en lisant le fantôme : " + e; }
        annonceRang = -1;
        fantomeArriveDit = false;
        finDits.clear();
        if (fantome != null && voix == null) {
            try {
                voix = new TextToSpeech(this, etat -> {
                    if (etat != TextToSpeech.SUCCESS || voix == null) return;
                    try {
                        voix.setLanguage(Locale.FRANCE);
                        voix.setSpeechRate(1.1f);
                        // comme un guidage : passe par-dessus la musique, aussi dans les écouteurs
                        voix.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                    } catch (Exception ignored) {}
                    voixPrete = true;
                    if (aDire != null) { String t = aDire; aDire = null; dire(t); }
                });
            } catch (Exception e) { voix = null; }
        }
    }

    /** Bouton 🔊 / 🔇 (écran 2 et notification) : coupe ou remet toutes les annonces. */
    boolean basculerVoix() {
        voixOn = !voixOn;
        getSharedPreferences("reglages", MODE_PRIVATE).edit().putBoolean("voixOn", voixOn).apply();
        if (!voixOn) { aDire = null; try { if (voix != null) voix.stop(); } catch (Exception ignored) {} }
        majNotification(true);
        return voixOn;
    }

    /** Bouton 🧮 : montre ou cache la prévision (le calcul continue pour le bilan). */
    boolean basculerPrev() {
        prevOn = !prevOn;
        getSharedPreferences("reglages", MODE_PRIVATE).edit().putBoolean("prevOn", prevOn).apply();
        return prevOn;
    }

    static boolean seanceEnCours() { ServiceSeance s = actif; return s != null && s.enr != null; }

    /** 💧 Une fois par minute : si on est en retard sur l'eau de la séance, vibration (+ voix si choisi). */
    private void eauSeance(long debut) {
        try {
            String t = RappelEau.seanceSuivi(this, debut);
            if (t == null) return;
            android.os.Vibrator vb = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (vb != null) vb.vibrate(android.os.VibrationEffect.createWaveform(new long[] { 0, 300, 200, 300, 200, 300 }, -1));
            if (RappelEau.modeRappelSeance(this) >= 2) { initVoix(); if (voixPrete && voix != null) voix.speak(t, TextToSpeech.QUEUE_ADD, null, "eau"); else aDire = t; }
        } catch (Exception ignored) {}
    }

    private void initVoix() {
        if (voix != null) return;
        try {
            voix = new TextToSpeech(this, etat -> {
                if (etat != TextToSpeech.SUCCESS || voix == null) return;
                try {
                    voix.setLanguage(Locale.FRANCE);
                    voix.setSpeechRate(1.1f);
                    voix.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                } catch (Exception ignored) {}
                voixPrete = true;
                if (aDire != null) { String x = aDire; aDire = null; try { voix.speak(x, TextToSpeech.QUEUE_ADD, null, "eau"); } catch (Exception ignored) {} }
            });
        } catch (Exception e) { voix = null; }
    }

    private void dire(String texte) {
        if (!voixOn) return;
        try {
            if (voixPrete && voix != null) voix.speak(texte, TextToSpeech.QUEUE_ADD, null, "fantome");
            else aDire = texte;
        } catch (Exception ignored) {}
    }

    /** Numéro de l'annonce où on en est, selon le rythme choisi : la voix parle quand il augmente. */
    private long rang(double sec, double metres) {
        switch (rythme) {
            case "km1": return (long) (metres / 1000);
            case "min1": return (long) (sec / 60);
            case "min2": return (long) (sec / 120);
            default: return (long) (metres / 500);
        }
    }

    /** Une fois par seconde pendant une course avec fantôme. */
    private void suivreFantome(long maintenant) {
        Parcours g = gps;
        Fantome f = fantome;
        if (g == null || f == null || enr == null || !g.aPosition()) return;
        double sec = (maintenant - g.debut) / 1000.0 - g.premier(), d = g.distance();
        f.noter(sec, d);
        if (f.fini(sec) && !fantomeArriveDit) {
            fantomeArriveDit = true;
            if (annonceRang >= 0 && !"non".equals(rythme)) dire("Le fantôme est arrivé. " + Fantome.phrase(f.ecartM(sec, d), f.ecartS(sec, d)));
            annonceRang = rang(sec, d);
            return;
        }
        annoncesFin(f, sec, d);
        long r = rang(sec, d);
        if (annonceRang < 0) { annonceRang = r; return; }   // départ ou reprise : pas d'annonce tout de suite
        if (r > annonceRang) {
            annonceRang = r;
            double[] pv = prevOn ? f.prevision(sec, d) : null;
            if (!"non".equals(rythme)) dire(("km1".equals(rythme) ? "Kilomètre " + r + ". " : "") + Fantome.phrase(f.ecartM(sec, d), f.ecartS(sec, d)) + (pv != null ? " " + Fantome.phrasePrev(pv[0], pv[1]) : ""));
        }
    }

    // ---------- 🏃 🚶 ⚡ 🥤 Allures de la course et 🎯 zone cardio (essai 90) ----------

    /** Les allures n'existent que pour les activités à pied avec GPS. */
    private boolean avecPhases() { Enregistreur e = enr; return e != null && gps != null && !"velo".equals(e.activite()); }

    static String phaseNom(String p) { switch (p) { case "footing": return "Footing"; case "marche": return "Marche"; case "accel": return "Accélération"; case "ravito": return "Ravitaillement"; default: return ""; } }

    /** Change d'allure : un nouveau tour commence ici, la séance continue. « Footing » pendant le footing = simple nouveau tour. */
    synchronized boolean changerPhase(String p) {
        if (p == null || phaseNom(p).isEmpty() || !avecPhases()) return false;
        long now = System.currentTimeMillis();
        if (p.equals(phase) && now - phaseT < 2000) return true;      // double appui
        phase = p; phaseT = now;
        SharedPreferences r = getSharedPreferences("reglages", MODE_PRIVATE);
        synchronized (ServiceSeance.class) { try {
            org.json.JSONArray l = new org.json.JSONArray(r.getString("manetteEvts", "[]"));
            l.put(new org.json.JSONObject().put("ts", now).put("k", "phase").put("p", p));
            r.edit().putString("manetteEvts", l.toString()).putString("phaseCourante", enr.debut + ";" + now + ";" + p).apply();
        } catch (Exception ignored) {} }
        tour();
        h.post(() -> { zone.repartir(); annoncer(phaseNom(p) + "."); majNotification(true); });
        return true;
    }

    private void phaseReprendre(long debut) {
        try { String[] x = getSharedPreferences("reglages", MODE_PRIVATE).getString("phaseCourante", "").split(";"); if (x.length == 3 && Long.parseLong(x[0]) == debut) { phaseT = Long.parseLong(x[1]); phase = x[2]; return; } } catch (Exception ignored) {}
        Enregistreur e = enr; phase = e != null && "marche".equals(e.activite()) ? "marche" : "footing"; phaseT = debut;
    }

    /** Réglage de la zone envoyé par la page (gardé pour une reprise sans écran). */
    void zoneLire() {
        org.json.JSONObject o; try { o = new org.json.JSONObject(getSharedPreferences("reglages", MODE_PRIVATE).getString("zoneCardio", "{}")); } catch (Exception e) { o = new org.json.JSONObject(); }
        final org.json.JSONObject z = o;
        h.post(() -> { zone.regler(z.optBoolean("on", false), z.optInt("bas", 120), z.optInt("haut", 138), z.optInt("delai", 10)); if (zone.on) initVoix(); });
    }

    // ---------- ⌚ Essai 135 : la montre ne répond plus pendant un tennis ----------
    private final SuiviMontre suiviMontre = new SuiviMontre();
    private static boolean tennis(Enregistreur e) { return e != null && "tennis".equals(e.activite()); }
    /** Un message de la montre. partie = début de la partie comptée par la montre (paquet de coups), 0 pour un simple contact. */
    static void montreContact(long partie) {
        ServiceSeance s = actif; Enregistreur e = s == null ? null : s.enr; if (!tennis(e)) return;
        s.suiviMontre.contact(e.debut, System.currentTimeMillis(), partie >= e.debut - 5000 && partie > 0);
    }
    /** ⌚ 01/01/2027 : footing, marche ou salon. La mini-appli Journal demande l'état toutes les 3 s : ses silences sont notés dans le rapport, sans alerte. */
    static boolean courseMontre(String act) { return "footing".equals(act) || "marche".equals(act) || "salon".equals(act); }
    static void montreCourse() { ServiceSeance s = actif; Enregistreur e = s == null ? null : s.enr; if (e != null && courseMontre(e.activite())) s.suiviMontre.contact(e.debut, System.currentTimeMillis(), true); }
    /** « Fin » touché sur la montre pendant que la séance du téléphone continue : plus d'alerte « montre muette ». */
    static void montreDelaiCourt(boolean oui) { ServiceSeance s = actif; if (s != null) s.suiviMontre.court(oui); }
    static void montreFinie() { ServiceSeance s = actif; if (s != null && s.enr != null) s.suiviMontre.finie(s.enr.debut); }
    private void montreSeconde(long maintenant) {
        Enregistreur e = enr; if (!tennis(e) || NoteVocale.actif != null) return;
        int r = suiviMontre.seconde(e.debut, maintenant); if (r == SuiviMontre.RIEN) return;
        vibrer(r == SuiviMontre.MUETTE ? new long[]{0, 600, 200, 600, 200, 600} : new long[]{0, 100, 100, 100});
        annoncer(SuiviMontre.phrase(r));
    }

    /** Chaque seconde. La zone ne parle que pendant le footing : marcher, se ravitailler ou accélérer fort sont voulus. */
    private void zoneSeconde(long maintenant) {
        Enregistreur e = enr;
        if (!zone.on || e == null || "vfc".equals(e.activite()) || NoteVocale.actif != null) return;
        { GuideFrac f = frac; if (f != null && f.enCours()) return; }     // essai 136 : le fractionné guidé a sa propre alerte du cœur
        if (avecPhases() && !"footing".equals(phase) && !"marche".equals(e.activite())) return;
        int r = zone.seconde(fcFraiche(), maintenant);
        if (r == ZoneCardio.RIEN) return;
        if (r == ZoneCardio.DIRE_DESSUS) vibrer(new long[]{0, 500}); else if (r == ZoneCardio.DIRE_DESSOUS) vibrer(new long[]{0, 120, 120, 120});
        annoncer(ZoneCardio.phrase(r));
    }

    // ---------- 🏃 Fractionné guidé (essai 136) ----------

    /** Au départ d'une séance GPS : prend la séance préparée par la page (une seule fois). */
    private void fracPreparer(long debut) {
        SharedPreferences r = getSharedPreferences("reglages", MODE_PRIVATE);
        GuideFrac f = avecPhases() ? GuideFrac.lire(r.getString("fracPlan", "")) : null;
        frac = f; if (f != null) { f.debut(debut); initVoix(); }
        r.edit().remove("fracPlan").putString("fracCours", f == null ? "" : f.sauver()).apply();
    }

    private void fracSauver(GuideFrac f) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("fracCours", f.sauver()).apply(); }

    private void fracSeconde(long maintenant) {
        GuideFrac f = frac; Enregistreur e = enr; Parcours g = gps;
        if (f == null || e == null || g == null) return;
        if (f.enCours()) f.seconde((maintenant - e.debut) / 1000.0, g.distance(), g.premier() >= 0, g.frais(maintenant), fcFraiche(), g.allure(maintenant));
        fracSuite(f, e.debut);
    }

    /** Range les étapes finies (un tour du parcours et un événement chacune), puis bips, vibrations et voix. */
    private void fracSuite(GuideFrac f, long debut) {
        java.util.List<GuideFrac.Fait> l = f.prendreFaits();
        if (!l.isEmpty()) { fracNoter(l, debut); Parcours g = gps; if (g != null) g.tour(System.currentTimeMillis() - g.debut, fcFraiche()); fracSauver(f); }
        int v = f.prendreVibre(), b = f.prendreBip();
        if (v == 1) vibrer(new long[]{0, 500}); else if (v == 2) vibrer(new long[]{0, 120, 120, 120}); else if (v == 3) { vibrer(new long[]{0, 250, 150, 250}); fracSauver(f); }
        if (b > 0) try { if (son != null) son.startTone(ToneGenerator.TONE_PROP_BEEP, b == 2 ? 450 : 120); } catch (Exception ignored) {}
        String t = f.prendreADire(); if (t != null) annoncer(t);
        if (v == 3) majNotification(true);
    }

    private void fracNoter(java.util.List<GuideFrac.Fait> l, long debut) {
        SharedPreferences r = getSharedPreferences("reglages", MODE_PRIVATE);
        synchronized (ServiceSeance.class) { try {
            org.json.JSONArray a = new org.json.JSONArray(r.getString("manetteEvts", "[]"));
            for (GuideFrac.Fait x : l) a.put(new org.json.JSONObject().put("ts", debut + Math.round((x.t0 + x.t) * 1000)).put("k", "frac").put("deb", debut).put("typ", x.type).put("no", x.no).put("nb", x.nb)
                    .put("s0", Math.round(x.t0 * 10) / 10.0).put("t", Math.round(x.t * 10) / 10.0).put("d", Math.round(x.d)).put("fm", x.fcMoy).put("fx", x.fcMax).put("sur", x.sur).put("lim", x.limite).put("part", x.partiel ? 1 : 0));
            r.edit().putString("manetteEvts", a.toString()).apply();
        } catch (Exception ignored) {} }
    }

    /** Commande de l'écran : « suivant », « arreter » ou « alertes:… ». */
    boolean fracCommande(String c) {
        if (frac == null || enr == null || c == null) return false;
        h.post(() -> { GuideFrac f = frac; Enregistreur e = enr; if (f == null || e == null) return;
            if (c.equals("suivant")) f.suivant(); else if (c.equals("arreter")) f.arreter(); else if (c.startsWith("alertes:")) f.alertes(c.substring(8));
            fracSauver(f); fracSuite(f, e.debut); });
        return true;
    }

    /** Annonce courte, dite après celle en cours s'il y en a une ; pas coupée par 🔇, qui ne concerne que le fantôme. */
    private void annoncer(String t) {
        initVoix();
        try { if (voixPrete && voix != null) voix.speak(t, TextToSpeech.QUEUE_ADD, null, "zone"); else aDire = t; } catch (Exception ignored) {}
    }

    // ---------- 🎮 Manettes et 🏁 fin de fantôme (essai 16) ----------
    private org.json.JSONObject cfgManettes() { try { return new org.json.JSONObject(getSharedPreferences("reglages", MODE_PRIVATE).getString("manettes", "{}")); } catch (Exception e) { return new org.json.JSONObject(); } }

    /* ⌚ Montre « Noter » (essai 99) : état de la séance pour l'écran sport de la montre */
    static String etatMontre() {
        ServiceSeance s = actif; Enregistreur e = s == null ? null : s.enr;
        try {
            if (s == null || e == null) return "{\"seance\":false}";
            org.json.JSONObject c = s.cfgManettes();
            org.json.JSONObject o = new org.json.JSONObject().put("seance", true).put("act", e.activite()).put("debut", e.debut).put("gourde", c.optString("gourde", "eau"));
            if (s.fc > 0 && s.fcT > 0) o.put("fc", s.fc).put("fcAge", Math.max(0, System.currentTimeMillis() - s.fcT)).put("fcMax", c.optInt("fcMax", 185));   // ⌚ 1.5.0 : cardio de la ceinture sur la page Tennis de la montre
            { Pod p = s.pod; Salon sl = s.salon; if (salon(e) && p != null && sl != null) o.put("salon", new org.json.JSONObject().put("d", Math.round(p.distance())).put("t", Salon.tours(p.distance(), sl.tour)).put("ok", p.frais(System.currentTimeMillis()))); }   // ⌚ 1.3.0 : tours et distance sur la page Fantôme
            if (s.fantome != null) o.put("fref", s.fantome.ref);   // ⌚ extension 1.2.0 : la montre télécharge ce fantôme (GET /fantome) s'il est nouveau pour elle
            try {   // ⌚ essai 101 : fantôme (écart, arrivée prévue, allure limite) pour la page « Fantôme » de la montre
                Parcours g = s.gps; Fantome f = s.fantome;
                if (g != null && f != null && g.aPosition()) {
                    long now = System.currentTimeMillis(); double sec = (now - g.debut) / 1000.0 - g.premier(), d = g.distance();
                    o.put("f", new org.json.JSONObject(f.etatJson(sec, d, f.prevision(sec, d), -1, 0)).put("d", Math.round(d)).put("sec", Math.round(sec)));
                } else if (g != null) o.put("gps", true);
            } catch (Exception ignored) {}
            try {   // ⌚ essai 106 : home-trainer pour l'extension « Vélo d'intérieur » de la montre
                if (s.velo != null || s.route != null) {
                    org.json.JSONObject ht = new org.json.JSONObject().put("fc", s.fc);
                    if (s.panneauMontre != null) ht.put("pn", s.panneauMontre).put("pnT", s.panneauMontreMs);
                    if (s.kickr != null && s.kickr.frais()) { Ftms.Mesure m = s.kickr.mesure(); synchronized (m) { ht.put("w", m.puissance).put("cad", Math.round(m.cadence)); } }
                    Braquets b = s.vtt; if (b != null) ht.put("v", b.vitesseNo());
                    Velo vl = s.velo; if (vl != null) ht.put("dv", Math.round(vl.distance())).put("kmh", vl.vitesse());   // ⌚ 1.3.0 : la montre affiche les chiffres du Journal
                    o.put("ht", ht);
                }
            } catch (Exception ignored) {}
            try {   // ⌚ essai 100 : score tenu par la page (fichier « montre-score.json »)
                java.io.File f = new java.io.File(new java.io.File(s.getFilesDir(), "donnees"), "montre-score.json");
                if (f.exists() && f.lastModified() >= e.debut) o.put("score", new org.json.JSONObject(new String(java.nio.file.Files.readAllBytes(f.toPath()), java.nio.charset.StandardCharsets.UTF_8)));
            } catch (Exception ignored) {}
            return o.toString();
        } catch (Exception x) { return "{\"seance\":false}"; }
    }

    /* ⌚ Extension 1.2.0 : la course du fantôme de la séance en cours, pour le fantôme 100 % montre */
    static String fantomeMontre(android.content.Context app) {
        ServiceSeance s = actif; Fantome f = s == null ? null : s.fantome;
        if (f == null) f = LienMontre.fantomeEnvoye(app);   // ⌚ 1.3.0 : fantôme envoyé par le bouton « ⌚ Montre », sans séance
        try { return f == null ? "{\"ok\":false,\"err\":\"pas de fantome\"}" : f.profilMontre(); } catch (Exception x) { return "{\"ok\":false,\"err\":\"erreur\"}"; }
    }

    /* ⌚ Une gorgée notée sur la montre pendant la séance : même chemin que le bouton « boisson » de la manette
       (carnet + événement de séance rangé par la page). k = "eau" ou "gourde" (boisson d'effort choisie dans le Journal). Faux si pas de séance. */
    /** La prise du carnet : eau, ou boisson sucrée (érable, gourde réglée) avec ses calories et son sucre. */
    private static org.json.JSONObject boissonNote(org.json.JSONObject c, String k, int ml, long ts, String note) throws Exception {
        String type = "erable".equals(k) ? "erable" : "gourde".equals(k) ? c.optString("gourde", "eau") : "eau";   // ⌚ 2.0.0 : bouton « Erable » direct
        double su = "eau".equals(type) ? 0 : c.optDouble("s", 0);
        org.json.JSONObject o = new org.json.JSONObject().put("ts", ts).put("ml", ml).put("type", type).put("note", note);
        if (!"eau".equals(type)) o.put("kcal", Math.round(ml * su * 4)).put("glucides", Math.round(ml * su * 10) / 10.0);
        return o;
    }
    /** Hors séance (mini-appli Journal, 27/12/2026) : l'érable reste de l'érable, avant il devenait de l'eau. */
    static org.json.JSONObject boissonHorsSeance(android.content.Context app, String k, int ml, long ts) throws Exception {
        return boissonNote(new org.json.JSONObject(app.getSharedPreferences("reglages", MODE_PRIVATE).getString("manettes", "{}")), k, ml, ts, "⌚ Montre");
    }

    static boolean boireMontre(String k, int ml, long ts) {
        ServiceSeance s = actif; if (s == null || s.enr == null || ml <= 0) return false;
        try {
            org.json.JSONObject c = s.cfgManettes(), o = boissonNote(c, k, ml, ts, "Pendant la séance (⌚ montre)");
            String type = o.getString("type"); double su = "eau".equals(type) ? 0 : c.optDouble("s", 0), sl = "eau".equals(type) ? 0 : c.optDouble("sl", 0);
            if (!RappelEau.noter(s, o.toString())) return false;
            android.content.SharedPreferences r = s.getSharedPreferences("reglages", MODE_PRIVATE);
            org.json.JSONArray l = new org.json.JSONArray(r.getString("manetteEvts", "[]"));
            l.put(new org.json.JSONObject().put("ts", ts).put("k", type).put("q", ml).put("s", su).put("sl", sl));
            r.edit().putString("manetteEvts", l.toString()).apply();
            return true;
        } catch (Exception e) { return false; }
    }

    /* ⌚ essai 100 : un événement de la montre (point, annulation, début de match) ajouté à la séance en cours (rangé par la page) */
    static boolean evtMontre(org.json.JSONObject ev) {
        ServiceSeance s = actif; if (s == null || s.enr == null) return false;
        try {
            android.content.SharedPreferences r = s.getSharedPreferences("reglages", MODE_PRIVATE);
            org.json.JSONArray l = new org.json.JSONArray(r.getString("manetteEvts", "[]"));
            l.put(ev); r.edit().putString("manetteEvts", l.toString()).apply();
            return true;
        } catch (Exception e) { return false; }
    }

    /* ⌚ essai 100 : raisins / cacahuètes notés sur la montre pendant la séance (q en grammes, n en pièces) */
    static boolean grignoterMontre(String k, double q, int n, long ts) {
        ServiceSeance s = actif; if (s == null || s.enr == null || q <= 0) return false;
        try {
            org.json.JSONObject o = new org.json.JSONObject().put("ts", ts).put("g", q).put("n", n).put("type", k).put("note", "Pendant la séance (⌚ montre)");
            if (!RappelEau.noter(s, o.toString())) return false;
            return evtMontre(new org.json.JSONObject().put("ts", ts).put("k", k).put("q", q).put("n", n));
        } catch (Exception e) { return false; }
    }

    private void demarrerManettes() { try { if (manettes != null && cfgManettes().optBoolean("on", false)) { ServiceTelecommande.arreter(this); manettes.demarrer(); } } catch (Exception ignored) {} }

    @Override public void etatManettesChange() { }

    /** 🎮 Manette reconnectée après sa mise en veille : double vibration (+ bip si choisi) → tu peux réappuyer. */
    @Override public void reconnectee() {
        if (enr == null) return;
        vibrer(new long[]{0, 60, 120, 60});
        if (cfgManettes().optBoolean("bip", false)) { try { if (son != null) son.startTone(android.media.ToneGenerator.TONE_PROP_ACK, 160); } catch (Exception ignored) {} }
    }

    /** Un bouton de manette : l'action choisie dans ⚙️ Réglages → 🎮 Manettes. */
    @Override public void bouton(String nom) {
        if (enr == null) return;
        NoteVocale nv = NoteVocale.actif;
        if (nv != null) { if (nom.equals(nv.lettre)) { vibrer(new long[]{0, 60, 100, 60}); nv.runOnUiThread(nv::annuler); } return; }   // pendant une note : seul le même bouton l'annule (essai 36)
        org.json.JSONObject c = cfgManettes();
        String def = "Y".equals(nom) ? "boisson" : "Z".equals(nom) ? "fantome" : "A".equals(nom) ? "etat" : "B".equals(nom) ? "conseil" : "PLUS".equals(nom) ? "note"
                : "HAUT".equals(nom) ? "vttDur" : "BAS".equals(nom) ? "vttFacile" : "DROITE".equals(nom) ? "vttPlatPlus" : "GAUCHE".equals(nom) ? "vttPlatMoins" : "rien";
        String action = c.optJSONObject("b") != null ? c.optJSONObject("b").optString(nom, def) : def;
        if (avecPhases() && action.startsWith("vtt"))       // essai 90 : à pied, les flèches changent d'allure (elles ne servent qu'au home-trainer)
            action = "HAUT".equals(nom) ? "phAccel" : "BAS".equals(nom) ? "phMarche" : "DROITE".equals(nom) ? "phFooting" : "GAUCHE".equals(nom) ? "phRavito" : action;
        long now = System.currentTimeMillis();
        if (c.optBoolean("bip", false) && !"rien".equals(action)) { try { if (son != null) son.startTone(android.media.ToneGenerator.TONE_PROP_BEEP, 120); } catch (Exception ignored) {} }
        switch (action) {
            case "boisson": {
                int ml = c.optInt("ml", 150); String type = c.optString("gourde", "eau"); double su = c.optDouble("s", 0), sl = c.optDouble("sl", 0);
                try {
                    org.json.JSONObject o = new org.json.JSONObject().put("ts", now).put("ml", ml).put("type", type).put("note", "Pendant la séance (manette)");
                    if (!"eau".equals(type)) o.put("kcal", Math.round(ml * su * 4)).put("glucides", Math.round(ml * su * 10) / 10.0);
                    RappelEau.noter(this, o.toString());
                    org.json.JSONArray l = new org.json.JSONArray(getSharedPreferences("reglages", MODE_PRIVATE).getString("manetteEvts", "[]"));
                    l.put(new org.json.JSONObject().put("ts", now).put("k", type).put("q", ml).put("s", su).put("sl", sl));
                    getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("manetteEvts", l.toString()).apply();
                } catch (Exception ignored) {}
                vibrer(new long[]{0, 70});
                break;
            }
            case "tour": tour(); break;
            case "phFooting": changerPhase("footing"); break;
            case "phMarche": changerPhase("marche"); break;
            case "phAccel": changerPhase("accel"); break;
            case "phRavito": changerPhase("ravito"); break;
            case "vttDur": vttChanger("dur"); break;            // 🚲 Mon VTT (essai 37) : seulement pendant une séance de home-trainer
            case "vttFacile": vttChanger("facile"); break;
            case "vttPlatPlus": vttChanger("platPlus"); break;
            case "vttPlatMoins": vttChanger("platMoins"); break;
            case "note": vibrer(new long[]{0, 80}); ServiceTelecommande.ouvrirNote(this, "seance", nom, contexte()); break;
            case "fantome": parler(phraseFantome()); break;
            case "etat": parler(phraseEtat(c)); break;
            case "conseil": parler(phraseConseil(true)); break;
            default: break;
        }
    }

    /** Le moment de la note : temps, distance, allure, cœur (le score du tennis est ajouté par la page). */
    String contexte() {
        Enregistreur e = enr; if (e == null) return "";
        long sec = (System.currentTimeMillis() - e.debut) / 1000;
        StringBuilder t = new StringBuilder(String.format(Locale.FRANCE, "%d:%02d", sec / 60, sec % 60));
        Parcours g = gps;
        if (g != null && g.aPosition() && g.distance() > 50) { double km = g.distance() / 1000.0; long a = Math.round(sec / km); t.append(String.format(Locale.FRANCE, " · %.2f km · %d:%02d/km", km, a / 60, a % 60)); }
        int f = fcFraiche(); if (f > 0) t.append(" · FC ").append(f);
        return t.toString();
    }

    /** Parole demandée par un bouton : dite même si les annonces automatiques sont coupées. */
    private void parler(String t) {
        if (t == null || t.isEmpty()) return;
        initVoix();
        try { if (voixPrete && voix != null) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "manette"); else aDire = t; } catch (Exception ignored) {}
    }

    private static String km(double m) { return String.format(Locale.FRANCE, "%.1f", m / 1000.0).replace(",0", "") + (m >= 1950 ? " kilomètres" : " kilomètre"); }
    private static String allure(double sParKm) { long s = Math.round(sParKm); return (s / 60) + " minutes " + (s % 60 > 0 ? String.valueOf(s % 60) : ""); }
    private static String duree(long s) { return s < 60 ? s + " secondes" : (s / 60) + (s / 60 > 1 ? " minutes" : " minute") + (s % 60 > 0 ? " " + (s % 60) : ""); }

    private String phraseEtat(org.json.JSONObject c) {
        Enregistreur e = enr; if (e == null) return "";
        long sec = (System.currentTimeMillis() - e.debut) / 1000;
        StringBuilder t = new StringBuilder(duree(sec).replace(" secondes", " secondes") + ". ");
        Parcours g = gps;
        if (g != null && g.aPosition() && g.distance() > 50) t.append(km(g.distance())).append(", allure ").append(allure(sec / (g.distance() / 1000.0))).append(". ");
        int f = fcFraiche();
        if (f > 0) { int max = c.optInt("fcMax", 185); double p = f / (double) max; int z = p < 0.6 ? 1 : p < 0.7 ? 2 : p < 0.8 ? 3 : p < 0.9 ? 4 : 5; t.append("Cœur ").append(f).append(", zone ").append(z).append("."); }
        else t.append("Pas de cœur.");
        return t.toString();
    }

    private String phraseFantome() {
        Parcours g = gps; Fantome f = fantome;
        if (g == null || !g.aPosition()) return "Pas de GPS pour l'instant.";
        double sec = (System.currentTimeMillis() - g.debut) / 1000.0 - g.premier(), d = g.distance();
        String base = km(d) + ", allure " + allure(sec / Math.max(0.05, d / 1000.0)) + ".";
        if (f == null) return "Pas de fantôme : " + (fantomeDiag.startsWith("aucun") ? "aucun fantôme choisi." : fantomeDiag.startsWith("fichier de fantôme vide") ? "fantôme vide." : "fantôme illisible.") + " " + base;
        return Fantome.phrase(f.ecartM(sec, d), f.ecartS(sec, d)) + " " + base;
    }

    /** Conseil pour finir devant le fantôme. « demande » = bouton (toujours une réponse) ; sinon annonce automatique. */
    private String phraseConseil(boolean demande) {
        Parcours g = gps; Fantome f = fantome;
        if (g == null || !g.aPosition()) return demande ? "Pas de GPS pour l'instant." : null;
        if (f == null) return demande ? "Pas de fantôme." : null;
        double sec = (System.currentTimeMillis() - g.debut) / 1000.0 - g.premier(), d = g.distance(), reste = f.dist - d;
        if (reste <= 0 || f.fini(sec)) return demande ? "Le fantôme est arrivé. " + Fantome.phrase(f.ecartM(sec, d), f.ecartS(sec, d)) : null;
        double ecart = f.ecartS(sec, d), budget = f.temps() - sec;
        String debut = "Reste " + (reste >= 1000 ? km(reste) : (Math.round(reste / 10) * 10) + " mètres") + ", " + (Math.abs(ecart) < 1 ? "à égalité" : duree(Math.round(Math.abs(ecart))) + (ecart > 0 ? " d'avance" : " de retard")) + ". ";
        double moyActuelle = sec / Math.max(0.05, d / 1000.0);
        double[] pv = f.prevision(sec, d);
        double tenir = pv != null && pv[2] > 0 ? pv[2] : (budget > 0 ? budget / (reste / 1000.0) : -1);
        if (tenir <= 0 || tenir < moyActuelle * 0.8) return debut + "Le fantôme est loin, termine à ton rythme.";
        if (ecart >= 5) return debut + "Maintiens ton allure, autour de " + allure(Math.min(tenir, moyActuelle)) + ".";
        return debut + "Accélère : vise " + allure(tenir) + " au kilomètre.";
    }

    /** Annonces automatiques avant l'arrivée du fantôme : 1 = à 2 km et 1 km ; 2 = + 500 m et 200 m ; 3 = + toutes les 30 s dans le dernier km si en retard. */
    private void annoncesFin(Fantome f, double sec, double d) {
        int niveau = cfgManettes().optInt("finFantome", 1);
        if (niveau <= 0 || f.dist < 2500 || f.fini(sec)) return;
        double reste = f.dist - d;
        int[] seuils = niveau >= 2 ? new int[] { 2000, 1000, 500, 200 } : new int[] { 2000, 1000 };
        for (int s : seuils) {
            if (reste <= s && !finDits.contains(s)) { finDits.add(s); if (reste > s - 250) { String t = phraseConseil(false); if (t != null) parler(t); dernierCoaching = System.currentTimeMillis(); } return; }
        }
        if (niveau >= 3 && reste < 1000 && f.ecartS(sec, d) < 0 && System.currentTimeMillis() - dernierCoaching >= 30000) {
            dernierCoaching = System.currentTimeMillis(); String t = phraseConseil(false); if (t != null) parler(t);
        }
    }

    void reglerFantome(String r) { rythme = r == null ? "m500" : r; annonceRang = -1; }

    private void relacher() { try { if (verrou != null && verrou.isHeld()) verrou.release(); } catch (Exception ignored) {} }

    private static String nomAct(String a) {
        if (a == null) return "Séance";
        switch (a) {
            case "footing": return "Course";
            case "tennis": return "Tennis";
            case "pompes": return "Pompes";
            case "muscu": return "Muscu";
            case "velo": return "Vélo";
            case "marche": return "Marche";
            case ACT_SALON: return "Course au salon";
            case "ht": return "Home-trainer";
            case "vfc": return "Test VFC";
            default: return a;
        }
    }

    private String texteLien() {
        switch (lien.etat()) {
            case LienH10.CONNECTE: return "H10 connectée";
            case LienH10.RECHERCHE: return "recherche de la H10…";
            case LienH10.CONNEXION: case LienH10.PREPARATION: return "connexion à la H10…";
            case LienH10.PERDUE: return "⚠️ H10 perdue — reconnexion…";
            case LienH10.BT_ETEINT: return "⚠️ Bluetooth éteint";
            case LienH10.SANS_DROIT: return "⚠️ Bluetooth non autorisé";
            default: return "H10 arrêtée";
        }
    }

    private int fcFraiche() { return fc > 0 && System.currentTimeMillis() - fcT < 6000 && lien.etat() == LienH10.CONNECTE ? fc : 0; }

    private Notification notification() {
        Enregistreur e = enr;
        int f = fcFraiche();
        Parcours g = gps;
        long maintenant = System.currentTimeMillis();
        String titre = e != null ? "● " + nomAct(e.activite()) + " — enregistrement" : "Ceinture H10";
        String texte;
        Velo v = velo;
        if (e != null && v != null) {
            Ftms.Mesure m = kickr.mesure();
            texte = (kickr.frais() ? "⚡ " + Math.max(0, m.puissance) + " W · " + (m.cadence >= 0 ? Math.round(m.cadence) + " tr/min · " : "") : "") + (f > 0 ? "❤️ " + f + " · " : "")
                    + texteKickr() + (v.mode() != Ftms.LIBRE ? " · " + texteMode(v.mode(), v.consigne()) : "");
        } else if (e != null && g != null) {
            int etat = gpsEtat(maintenant);
            GuideFrac fr = frac;
            texte = (fr != null ? fr.court() : "") + (avecPhases() && !"footing".equals(phase) ? phaseNom(phase) + " · " : "") + (g.aPosition() ? kmTexte(g.distance()) + " · " + allureTexte(g.allure(maintenant)) + " · " : "") + (f > 0 ? "❤️ " + f + " · " : "") + (etat == GPS_OK ? (g.nbTours() > 0 ? "tour " + (g.nbTours() + 1) : "GPS ok") : texteGps(etat));
        } else if (salon(e)) {
            Pod p = pod; Salon s = salon; double d = p == null ? 0 : p.distance();
            texte = (d > 0 ? kmTexte(d) + " · " + Salon.tours(d, s == null ? Salon.TOUR : s.tour) + " tours · " : "") + (p != null && p.frais(maintenant) ? allureTexte(p.vitesse()) : "Pod " + lienPod.texte()) + (f > 0 ? " · ❤️ " + f : " · " + texteLien());
        } else {
            texte = (f > 0 ? "❤️ " + f + " · " : "") + (e != null ? "⚡ " + e.impacts() + " impacts · " : "") + texteLien();
        }
        derniereNotif = titre + "|" + texte;
        Intent ouvrir = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, ouvrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = new Notification.Builder(this, CANAL)
                .setSmallIcon(R.drawable.ic_seance)
                .setContentTitle(titre)
                .setContentText(texte)
                .setContentIntent(pi)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(e != null)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_SERVICE);
        if (e != null) b.setUsesChronometer(true).setWhen(e.debut);
        if (e != null && g != null) {
            PendingIntent pt = PendingIntent.getService(this, 1, new Intent(this, ServiceSeance.class).setAction(ACTION_TOUR), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            if (avecPhases()) b.addAction(new Notification.Action.Builder(null, "footing".equals(phase) ? "🚶 Marche" : "🏃 Footing", phaseIntent("footing".equals(phase) ? "marche" : "footing", 3)).build());
            b.addAction(new Notification.Action.Builder(null, "🚩 Tour", pt).build());
            if (fantome == null && avecPhases() && "footing".equals(phase)) b.addAction(new Notification.Action.Builder(null, "⚡ Accélération", phaseIntent("accel", 4)).build());
            if (fantome != null) {
                PendingIntent pv = PendingIntent.getService(this, 2, new Intent(this, ServiceSeance.class).setAction(ACTION_VOIX), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                b.addAction(new Notification.Action.Builder(null, voixOn ? "🔇 Couper la voix" : "🔊 Remettre la voix", pv).build());
            }
        }
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    private PendingIntent phaseIntent(String p, int code) { return PendingIntent.getService(this, code, new Intent(this, ServiceSeance.class).setAction(ACTION_PHASE).putExtra("p", p), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }

    private void majNotification(boolean forcer) {
        if (!premierPlan || notifs == null) return;
        try {
            String avant = derniereNotif;
            Notification n = notification();
            if (forcer || !derniereNotif.equals(avant)) notifs.notify(ID_NOTIF, n);
        } catch (Exception ignored) {}
    }

    /** Une fois par seconde. */
    private final Runnable tic = new Runnable() {
        private int compteur = 0;
        @Override
        public void run() {
            long maintenant = System.currentTimeMillis();
            Enregistreur e = enr;
            if (e != null) e.tic(maintenant);
            Parcours g = gps;
            if (g != null) {
                g.tic(maintenant);
                if (!gpsEcoute && maintenant - gpsEssai > 10000) ecouterGps(true);   // autorisation donnée ou GPS rallumé entre-temps
                suivreFantome(maintenant);
            }
            { Pod pd = pod; if (pd != null) pd.tic(maintenant); }
            if (repsDebut > 0 && maintenant - repsVu > 600000) repsArreter();   // page fermée depuis 10 min
            fracSeconde(maintenant);
            zoneSeconde(maintenant);
            montreSeconde(maintenant);
            salonSeconde(maintenant);
            Velo v = velo;
            if (v != null && e != null && ftp != null) ftpSeconde(v, maintenant);
            if (v != null && e != null && plan != null) planSeconde(maintenant);
            if (v != null && e != null && route != null) routeSeconde(v, maintenant);
            if (v != null && e != null) { Ftms.Mesure m = kickr.frais() ? kickr.mesure() : SANS_MESURE; synchronized (m) { v.seconde((int) ((maintenant - e.debut) / 1000), v.mode() == Ftms.VTT ? vttSeconde(m, maintenant) : m); } }
            if (maintenant - dernierTaux >= 2000) { accTaux = (int) Math.round(accCompte * 1000.0 / Math.max(1, maintenant - dernierTaux)); accCompte = 0; dernierTaux = maintenant; }
            if (++compteur % 5 == 0) majNotification(false);
            if (e != null && compteur % 60 == 0) eauSeance(e.debut);
            // ceinture connectée pour rien (pas de séance, pas de réglage, appli fermée) : on s'arrête au bout de 10 minutes
            if (e == null && !suivi.essaiEnCours() && repsDebut == 0 && !MainActivity.visible) {
                if (inutileDepuis == 0) inutileDepuis = maintenant;
                else if (maintenant - inutileDepuis > ARRET_SI_INUTILE) { arreter(); return; }
            } else {
                inutileDepuis = 0;
            }
            h.postDelayed(this, 1000);
        }
    };

    // ---------- Ce que la ceinture envoie (LienH10.Ecoute) ----------

    /** ❤️ Modif 18 : les mesures de la dernière heure, pour que la page garde le cardio des séries ET des repos, même après un écran éteint. */
    private static final int FC_N = 4000;
    private static final long[] FC_T = new long[FC_N];
    private static final int[] FC_V = new int[FC_N];
    private static int fcNb = 0;
    private static void fcNoter(long t, int v) { if (v <= 0) return; synchronized (FC_T) { FC_T[fcNb % FC_N] = t; FC_V[fcNb % FC_N] = v; fcNb++; } }
    /** Mesures plus récentes que « t » (ms) : [heure, FC, heure, FC…]. */
    static String fcDepuis(long t) {
        StringBuilder b = new StringBuilder("[");
        synchronized (FC_T) { for (int i = Math.max(0, fcNb - FC_N); i < fcNb; i++) { int k = i % FC_N; if (FC_T[k] <= t) continue; if (b.length() > 1) b.append(','); b.append(FC_T[k]).append(',').append(FC_V[k]); } }
        return b.append(']').toString();
    }

    @Override
    public void fc(int bpm) {
        long maintenant = System.currentTimeMillis();
        fc = bpm; fcT = maintenant; fcNoter(maintenant, bpm);
        Enregistreur e = enr;
        if (e != null) e.fc(bpm, maintenant);
    }

    /** Intervalles RR (VFC, essai 71) : gardés dans l'enregistrement pour le calcul du seuil aérobie (DFA alpha 1). */
    @Override
    public void rr(int[] ms) {
        Enregistreur e = enr;
        if (e != null) e.rr(ms, System.currentTimeMillis());
    }

    @Override
    public void trame(byte[] donnees, long t) {
        int[] v = Trames.acc(donnees);
        if (v == null) return;
        int n = v.length / 3;
        long horloge = System.currentTimeMillis();
        Enregistreur e = enr;
        Brut b = brut;
        if (b != null && e != null) b.trame(v, horloge);
        boolean biper = false;
        for (int i = 0; i < n; i++) {
            double x = v[3 * i], y = v[3 * i + 1], z = v[3 * i + 2];
            double m = Math.sqrt(x * x + y * y + z * z);
            long ti = t - (long) (n - 1 - i) * 20;
            if (e != null) { if (e.mesure(m, ti, horloge, suivi)) biper = true; }
            else if ((repsDebut == 0 || suivi.essaiEnCours()) && suivi.mesure(m, ti) == SuiviImpacts.PIC_COMPTE && suivi.bip) biper = true;
        }
        if (repsDebut > 0) { EnregReps.ceinture(v, horloge); Brut r = brutReps; if (r != null) r.trame(v, horloge); }
        accCompte += n;
        if (biper) biper(horloge);
    }

    private void biper(long maintenant) {
        if (maintenant - dernierBip < 300) return;
        dernierBip = maintenant;
        try { if (son != null) son.startTone(ToneGenerator.TONE_PROP_BEEP, 90); } catch (Exception ignored) {}
        try {
            Vibrator vb = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (vb != null) vb.vibrate(VibrationEffect.createOneShot(40, VibrationEffect.DEFAULT_AMPLITUDE));
        } catch (Exception ignored) {}
    }

    @Override
    public void etatChange() {
        Enregistreur e = enr;
        int etat = lien.etat();
        if (e != null && etat != LienH10.PREPARATION && etat != LienH10.CONNEXION) e.lien(etat == LienH10.CONNECTE, System.currentTimeMillis());
        if (etat != LienH10.CONNECTE) fc = 0;
        h.post(() -> majNotification(false));
    }

    @Override
    public void adresseTrouvee(String adresse, String nom) {
        getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("h10Adresse", adresse).putString("h10Nom", nom).apply();
    }

    // ---------- Ce que l'écran demande (appelé par le pont de MainActivity) ----------

    /** État complet pour l'écran, une fois par seconde. */
    String etatJson() {
        long maintenant = System.currentTimeMillis();
        Enregistreur e = enr;
        String nom = lien.nom();
        if (nom == null || nom.isEmpty()) nom = getSharedPreferences("reglages", MODE_PRIVATE).getString("h10Nom", "");
        StringBuilder sb = new StringBuilder(400);
        sb.append("{\"service\":true,\"h10\":{\"etat\":").append(lien.etat()).append(",\"texte\":").append(Json.texte(texteLien())).append(",\"nom\":").append(Json.texte(nom))
          .append(",\"fc\":").append(fcFraiche()).append(",\"depuis\":").append(Math.max(0, (maintenant - lien.depuis()) / 1000)).append('}');
        sb.append(",\"acc\":{\"present\":").append(lien.pmdPresent()).append(",\"actif\":").append(lien.accActif()).append(",\"taux\":").append(accTaux)
          .append(",\"erreur\":").append(Json.texte(lien.accErreur())).append('}');
        if (manettes != null) sb.append(",\"man\":").append(manettes.etatJson());
        sb.append(",\"fdiag\":").append(Json.texte(fantomeDiag));
        sb.append(",\"imp\":{\"seuil\":").append(suivi.seuil).append(",\"rearme\":").append(suivi.rearme).append(",\"bip\":").append(suivi.bip).append('}');
        sb.append(",\"dernier\":");
        if (suivi.dernierM > 0) sb.append("{\"m\":").append(Math.round(suivi.dernierM)).append(",\"compte\":").append(suivi.dernierM > suivi.seuil).append('}'); else sb.append("null");
        sb.append(",\"essai\":").append(suivi.essaiEnCours());
        Parcours g = gps;
        int etatGps = gpsEtat(maintenant);
        sb.append(",\"gps\":");
        if (g == null) sb.append("null");
        else {
            Fantome f = fantome;
            sb.append("{\"etat\":").append(etatGps).append(",\"texte\":").append(Json.texte(texteGps(etatGps))).append(",\"p\":").append(g.etatJson(maintenant))
              .append(",\"voix\":").append(voixOn).append(",\"prevOn\":").append(prevOn);
            if (f == null || !g.aPosition()) sb.append(",\"f\":null}");
            else { double sec = (maintenant - g.debut) / 1000.0 - g.premier(), d = g.distance(), td = g.tourDist();
                sb.append(",\"f\":").append(f.etatJson(sec, d, f.prevision(sec, d), td > 0 ? 0 : -1, td)).append('}'); }
        }
        if (enr != null && "tennis".equals(enr.activite())) sb.append(",\"coupsM\":").append(EnregCoups.directJson()).append(",\"montreMuette\":").append(suiviMontre.muette(enr.debut, System.currentTimeMillis()));
        { Pod pd = pod; if (pd != null) sb.append(",\"pod\":{\"texte\":").append(Json.texte(lienPod.texte())).append(',').append(pd.etatJson(maintenant)).append('}'); }
        Velo v = velo;
        if (v != null) {
            Ftms.Mesure m = kickr.mesure();
            boolean ok = kickr.frais();
            synchronized (m) {
                sb.append(",\"ht\":{\"etat\":").append(kickr.etat()).append(",\"texte\":").append(Json.texte(texteKickr())).append(",\"nom\":").append(Json.texte(kickr.nom()))
                  .append(",\"message\":").append(Json.texte(kickr.message())).append(",\"ok\":").append(ok)
                  .append(",\"w\":").append(ok ? m.puissance : -1).append(",\"cad\":").append(ok && m.cadence >= 0 ? Math.round(m.cadence) : -1)
                  .append(",\"vit\":").append(v.mode() == Ftms.VTT && vtt != null ? (ok && m.cadence >= 0 ? String.format(Locale.ROOT, "%.1f", vtt.vitesse(m.cadence)) : "-1") : ok && m.vitesse >= 0 ? String.format(Locale.ROOT, "%.1f", m.vitesse) : "-1")
                  .append(",\"dist\":").append(Math.round(v.distance())).append(",\"mode\":").append(v.mode()).append(",\"val\":").append(String.format(Locale.ROOT, "%.1f", v.consigne()));
                if (v.mode() == Ftms.VTT && vtt != null) sb.append(",\"vtt\":").append(vtt.etatJson(penteRoute, vttCible));
                ParcoursHt rt = route; if (rt != null) sb.append(",\"route\":").append(rt.etatJson()).append(",\"routeId\":").append(routeDebut);
                int rp = rappelMontrer(); if (rp > 0) sb.append(",\"rappel\":").append(rp);
                String rcj = recupJson(System.currentTimeMillis()); if (rcj != null) sb.append(",\"recup\":").append(rcj);
                if (balade) sb.append(",\"balade\":{\"g\":").append(baladeG).append(",\"d\":").append(baladeD).append('}');
                PlanSeance ps = plan; if (ps != null) sb.append(",\"plan\":").append(ps.etatJson()).append(",\"planId\":").append(planDebut);
                TestFtp tf = ftp; if (tf != null) sb.append(",\"ftp\":").append(tf.etatJson()).append(",\"ftpId\":").append(ftpDebut);
                sb.append('}');
            }
        }
        if (e != null) sb.append(",\"zone\":").append(zone.etatJson());
        { GuideFrac f = frac; if (e != null && f != null) sb.append(",\"frac\":").append(f.etatJson()); }
        if (avecPhases()) sb.append(",\"phase\":").append(Json.texte(phase)).append(",\"phaseT\":").append(phaseT);
        sb.append(",\"enr\":").append(e == null ? "null" : e.etatJson(maintenant)).append('}');
        return sb.toString();
    }

    // ---------- Home-trainer ----------

    /** Mode du home-trainer choisi sur l'écran : ERG (watts), pente (%), résistance (%), libre. */
    boolean reglerKickr(int mode, double valeur) {
        Velo v = velo;
        if (v == null) return false;
        if (mode == Ftms.VTT) { vttActiver(v, false); return true; }
        journal("Mode " + texteMode(mode, valeur), (int) Math.round(v.consigne()), (int) Math.round(valeur));
        v.regler(mode, valeur);
        h.post(() -> { kickr.regler(mode, valeur); majNotification(true); });
        return true;
    }

    // ---------- 📏 Test FTP (essai 40) ----------

    /** Lance un test (réglages venus de la page). Seulement pendant une séance de home-trainer. */
    boolean ftpDemarrer(String reglages) {
        if (velo == null) return false;
        h.post(() -> { plan = null; route = null; routeOublier(); ftpPhaseVu = ""; ftp = TestFtp.lire(reglages); ftpDebut = System.currentTimeMillis(); consigneCle = ""; });
        return true;
    }

    /** Bouton « Arrêter le test » : la rampe se termine (FTP calculée), un effort en cours est compté comme interrompu. */
    boolean ftpArreter() {
        TestFtp t = ftp;
        if (t == null || t.fini) return false;
        h.post(() -> { t.arreter(); ftpAppliquer(t); String p = t.prendreADire(); if (p != null) parler(p); });
        return true;
    }

    /** Fil principal, chaque seconde : fait avancer le test et règle le home-trainer. */
    private void ftpSeconde(Velo v, long maintenant) {
        TestFtp t = ftp;
        if (t == null || t.fini) return;
        Ftms.Mesure m = kickr.frais() ? kickr.mesure() : SANS_MESURE;
        int w, cad; synchronized (m) { w = m.puissance; cad = (int) Math.round(m.cadence); }
        t.seconde((int) ((maintenant - ftpDebut) / 1000), w, cad);
        if (!t.phaseTxt().equals(ftpPhaseVu)) { ftpPhaseVu = t.phaseTxt(); journal("Test FTP : " + ftpPhaseVu + (t.mode == TestFtp.MODE_ERG ? " " + t.watts + " W" : " (côte " + pctTxt(t.pente) + " %)"), w, t.mode == TestFtp.MODE_ERG ? t.watts : -1); }
        ftpAppliquer(t);
        String p = t.prendreADire();
        if (p != null) parler(p);
    }

    /** Envoie la consigne du test au home-trainer (ERG en watts, ou Mon VTT avec la côte du test) ; imposée tant que le test tourne. */
    private void ftpAppliquer(TestFtp t) {
        if (t.mode == TestFtp.MODE_VTT) consigne(Ftms.VTT, t.pente, !t.fini); else consigne(Ftms.ERG, t.watts, !t.fini);
    }

    /**
     * Consigne venue d'un programme (test FTP, séance préparée). Envoyée quand elle change ;
     * « imposer » la remet aussi si on a changé de mode à la main (test FTP). En Mon VTT, la valeur est la côte de la route.
     */
    private void consigne(int mode, double val, boolean imposer) {
        Velo v = velo; if (v == null) return;
        String cle = mode + "/" + val;
        boolean ecart = imposer && (mode == Ftms.VTT ? v.mode() != Ftms.VTT : (v.mode() != mode || Math.abs(v.consigne() - val) > 0.01));
        if (cle.equals(consigneCle) && !ecart) return;
        consigneCle = cle;
        if (mode == Ftms.VTT) { penteRoute = val; if (v.mode() != Ftms.VTT) vttActiver(v, false); else vttEnvoyer(true); }
        else { v.regler(mode, val); kickr.regler(mode, val); majNotification(true); }
    }

    // ---------- Journal des changements (essai 42) ----------

    static String pctTxt(double v) { return String.format(Locale.FRANCE, "%.1f", v).replace(",0", ""); }

    /** Note un changement dans l'enregistrement du home-trainer (heure, watts demandés avant / après, cadence) : réaction lue dans le détail copié. */
    private void journal(String quoi, int avant, int apres) {
        Velo v = velo; Enregistreur e = enr;
        if (v == null || e == null) return;
        double cad = kickr.frais() ? kickr.mesure().cadence : -1;
        v.evenement((int) ((System.currentTimeMillis() - e.debut) / 1000), quoi, avant, apres, cad < 0 ? -1 : (int) Math.round(cad));
    }

    // ---------- 🗺️ Parcours GPX / FIT (essai 42) ----------

    /** Lance un parcours (profil venu de la page, voir ParcoursHt) : passe en Mon VTT, arrête un test FTP ou une séance préparée. */
    boolean routeDemarrer(String texte) {
        Velo v = velo;
        if (v == null) return false;
        h.post(() -> {
            ftp = null; plan = null;
            route = ParcoursHt.lire(texte); routeDebut = System.currentTimeMillis();
            Enregistreur en = enr; if (en != null) { ecrireTexte(new File(dossier, ROUTE), en.debut + "\n" + texte); routeSauver(); }
            // essai 45 : en Mon VTT, la consigne n'est pas en watts (le 01/12 le rapport affichait « 302106 → 0 W ») : on note la cible en watts
            int avant = v.mode() == Ftms.VTT ? vttCible : (int) Math.round(v.consigne());
            if (v.mode() != Ftms.VTT) vttActiver(v, false);
            journal("Parcours " + route.nom, avant, vttCible);
            routeSeconde(v, System.currentTimeMillis());
        });
        return true;
    }

    /** ⏸ / ▶ du parcours (le fantôme s'arrête aussi ; le home-trainer passe à plat). */
    boolean routePause() {
        ParcoursHt r = route; if (r == null || r.fini) return false;
        h.post(() -> { boolean p = r.basculerPause(); penteRoute = r.pente(); vttEnvoyer(true); String d = r.prendreADire(); if (d != null) parler(d); journal(p ? "Parcours en pause" : "Parcours repris", vttCible, vttCible); routeSauver(); });
        return true;
    }

    boolean routeArreter() {
        ParcoursHt r = route; if (r == null || r.fini) return false;
        h.post(() -> { r.arreter(); penteRoute = 0; vttEnvoyer(true); String p = r.prendreADire(); if (p != null) parler(p); journal("Parcours arrêté", vttCible, vttCible); routeSauver(); });
        return true;
    }

    /** Chaque seconde : avance avec la vitesse de Mon VTT et donne la pente de l'endroit comme côte. */
    private void routeSeconde(Velo v, long maintenant) {
        ParcoursHt r = route;
        if (r == null || r.fini) return;
        if (v.mode() != Ftms.VTT) vttActiver(v, false);
        Braquets b = vtt;
        double cad = kickr.frais() ? kickr.mesure().cadence : -1;
        r.avancer(maintenant, b == null || cad < 0 ? 0 : b.vitesse(cad));
        double pAvant = penteRoute; penteRoute = r.pente(); penteJournal(pAvant, cad);
        if (maintenant - routeSauveMs >= 3000 || r.fini) { routeSauveMs = maintenant; routeSauver(); }
        String p = r.prendreADire();
        if (p != null) { parler(p); if (p.startsWith("Dans") || p.startsWith("Côte") || p.startsWith("Arrivée")) journal(p.length() > 70 ? p.substring(0, 70) : p, vttCible, vttCible); }
        ParcoursHt.Consigne c = r.prendreAtteinte();
        panneauSeconde(c, maintenant);
        recupSeconde(c, maintenant);
    }

    // ---------- 🫀 essai 56 : récupération cardiaque au panneau « Récup » ----------
    // Au panneau : FC de départ ; pendant 60 s : le plus haut atteint (le cœur monte encore quelques secondes) et la FC à 30 s ;
    // à 60 s : baisse = pic − FC à 60 s, dite à voix haute et notée dans le journal (« Récup cardiaque … ») → tableau du 📋 détail.
    private long recupDebut = 0, recupFinMs = 0; private int recupFc0 = 0, recupPic = 0, recupFc30 = 0, recupFc60 = 0, recupNo = 0; private boolean recupFini = true;
    static boolean estRecup(String t) {
        if (t == null) return false;
        String u = java.text.Normalizer.normalize(t, java.text.Normalizer.Form.NFD).replaceAll("\\p{M}", "").trim().toLowerCase(Locale.ROOT);
        return u.startsWith("recup");
    }
    private void recupSeconde(ParcoursHt.Consigne c, long maintenant) {
        if (c != null && estRecup(c.texte)) {
            int f = fcFraiche();
            if (f > 0) { recupDebut = maintenant; recupFc0 = f; recupPic = f; recupFc30 = 0; recupFc60 = 0; recupFini = false; recupNo++;
                vibrer(new long[]{0, 300, 150, 300}); parler("Récupération ! Pédale tout doux, je mesure ton cœur pendant une minute."); }
            else journal("Récup cardiaque : pas de cardio (ceinture ?)", -1, -1);
        }
        if (recupFini) return;
        int f = fcFraiche(); long s = (maintenant - recupDebut) / 1000;
        if (f > recupPic) recupPic = f;
        if (s >= 30 && recupFc30 == 0 && f > 0) recupFc30 = f;
        if (s >= 60) { recupFini = true; recupFinMs = maintenant; recupFc60 = f;
            if (f > 0) { int b = recupPic - f;
                vibrer(new long[]{0, 300}); parler("Récupération terminée : ton cœur a baissé de " + b + " battements en une minute.");
                journal("Récup cardiaque " + recupNo + " : départ " + recupFc0 + ", pic " + recupPic + ", 30 s " + (recupFc30 > 0 ? recupFc30 : "–") + ", 60 s " + f + " : baisse " + b, -1, -1); }
            else journal("Récup cardiaque " + recupNo + " : cardio perdu avant la fin", -1, -1); }
    }
    /** Ce que la page affiche : pendant la minute, puis le résultat 30 s. */
    private String recupJson(long maintenant) {
        if (recupDebut == 0) return null;
        if (recupFini && maintenant - recupFinMs > 30000) return null;
        int f = recupFini ? recupFc60 : fcFraiche();
        return "{\"no\":" + recupNo + ",\"s\":" + Math.min(60, (maintenant - recupDebut) / 1000) + ",\"fc0\":" + recupFc0 + ",\"pic\":" + recupPic
            + ",\"fc30\":" + recupFc30 + ",\"fc\":" + f + ",\"fin\":" + recupFini + "}";
    }

    // ---------- 📈 essai 54 : chaque changement de pente d'au moins 1 % (depuis le dernier noté) va dans le journal,
    // avec les watts demandés avant / après ; le rapport y ajoute les watts mesurés 1, 3 et 5 s après (à-coups ?)
    private double penteNotee = Double.NaN;
    private void penteJournal(double pAvant, double cad) {
        Braquets b = vtt; if (b == null) return;
        if (Double.isNaN(penteNotee)) { penteNotee = penteRoute; return; }
        if (Math.abs(penteRoute - penteNotee) < 1) return;
        journal("Pente " + pctTxt(penteNotee) + " → " + pctTxt(penteRoute) + " %", b.watts(cad, pAvant), b.watts(cad, penteRoute)); penteNotee = penteRoute;
    }

    // ---------- 🚦 essai 53 : vitesse demandée par un panneau (auto / rappel / rien) ----------
    volatile int rappelV = 0; private long rappelMs = 0; private boolean rappelDit = false;
    private String panneauxMode() { return getSharedPreferences("reglages", MODE_PRIVATE).getString("panneaux", "auto"); }
    void panneauxRegler(String m) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("panneaux", "rappel".equals(m) || "rien".equals(m) ? m : "auto").apply(); }
    // ⌚ essai 106 : dernier panneau passé, lu par l'extension d'entraînement de la montre (GET /etat)
    private volatile String panneauMontre = null; private volatile long panneauMontreMs = 0;
    private void panneauSeconde(ParcoursHt.Consigne c, long maintenant) {
        if (c != null && c.texte != null) { panneauMontre = c.texte; panneauMontreMs = maintenant; }
        Braquets b = vtt;
        if (c != null && b != null) { int n = c.vitesse(); String m = panneauxMode();
            if (n > 0 && n != b.vitesseNo()) { if ("auto".equals(m)) vttAllerIci(n, "Panneau"); else if ("rappel".equals(m)) { rappelV = n; rappelMs = maintenant + 10000; rappelDit = false; } } }
        if (rappelV > 0) { if (b == null || b.vitesseNo() == rappelV) { rappelV = 0; return; }
            if (maintenant >= rappelMs && !rappelDit) { rappelDit = true; parler("Le panneau demande la vitesse " + rappelV + ". Tu es en vitesse " + b.vitesseNo() + "."); vibrer(new long[]{0, 150, 100, 150}); } }
    }
    /** Réponse au rappel : passer dans la vitesse du panneau, ou rester comme on est. */
    void panneauReponse(boolean passer) { h.post(() -> { int n = rappelV; rappelV = 0; if (passer && n > 0) vttAllerIci(n, "Panneau"); }); }
    /** Rappel à montrer sur l'écran (vitesse demandée), 0 sinon. */
    int rappelMontrer() { return rappelV > 0 && System.currentTimeMillis() >= rappelMs ? rappelV : 0; }
    /** Va directement à la vitesse n (fil principal). */
    private void vttAllerIci(int n, String pourquoi) {
        Velo v = velo; Braquets b = vtt; if (v == null || b == null || v.mode() != Ftms.VTT) return;
        int vAvant = b.vitesseNo(); double cad = kickr.frais() ? kickr.mesure().cadence : -1; int wAvant = b.watts(cad, penteRoute);
        for (int k = 0; k < 40 && b.vitesseNo() < n; k++) if (!b.plusDur()) break;
        for (int k = 0; k < 40 && b.vitesseNo() > n; k++) if (!b.plusFacile()) break;
        if (b.vitesseNo() == vAvant) return;
        vibrer(new long[]{0, 50}); v.regler(Ftms.VTT, b.code());
        journal(pourquoi + " : vitesse " + vAvant + " → " + b.vitesseNo() + " · " + b.plateau() + "×" + b.pignon(), wAvant, b.watts(cad, penteRoute));
        vttEnvoyer(true); majNotification(true); parler(b.phrase());
    }

    // ---------- 🧩 Séance préparée (essai 41) ----------

    /** Lance une séance préparée (texte venu de la page, voir PlanSeance). Arrête un test FTP en cours. */
    boolean planDemarrer(String texte) {
        if (velo == null) return false;
        h.post(() -> { ftp = null; route = null; routeOublier(); planBlocVu = -1; plan = PlanSeance.lire(texte); planDebut = System.currentTimeMillis(); consigneCle = ""; planSeconde(System.currentTimeMillis()); });
        return true;
    }

    boolean planSuivant() {
        PlanSeance p = plan; if (p == null || p.fini) return false;
        h.post(() -> { p.suivant(); planAppliquer(p); });
        return true;
    }

    /** ⏹ essai 131 : Stop rampe → récup (mesure du cœur) puis retour au calme. */
    boolean planStopRampe() {
        PlanSeance p = plan; if (p == null || p.fini) return false;
        h.post(() -> { int no = p.blocNo(); if (p.stopRampe()) { journal("Stop rampe au bloc " + no, -1, -1); planAppliquer(p); } });
        return true;
    }

    boolean planArreter() {
        PlanSeance p = plan; if (p == null || p.fini) return false;
        h.post(() -> { p.arreter(); planAppliquer(p); });
        return true;
    }

    private void planSeconde(long maintenant) {
        PlanSeance p = plan;
        if (p == null || p.fini) return;
        Ftms.Mesure m = kickr.frais() ? kickr.mesure() : SANS_MESURE;
        int w; synchronized (m) { w = m.puissance; }
        p.seconde((int) ((maintenant - planDebut) / 1000), w);
        planAppliquer(p);
    }

    /** Consigne du bloc (pas imposée : on peut la changer à la main jusqu'au bloc suivant) + annonce. */
    private void planAppliquer(PlanSeance p) {
        Velo v = velo;
        int m = p.mode;
        if (m == Ftms.PENTE && v != null && (v.mode() == Ftms.VTT || vttUtilise)) m = Ftms.VTT;   // essai 42 : en Mon VTT, la pente du bloc devient la côte
        if (p.blocNo() != planBlocVu) { planBlocVu = p.blocNo(); journal(p.fini ? "Fin de la séance préparée" : "Bloc " + p.blocNo() + "/" + p.blocs.size() + " : " + texteMode(m == Ftms.VTT ? Ftms.PENTE : m, p.valeur) + (m == Ftms.VTT ? " (Mon VTT)" : ""),
                v == null ? 0 : (int) Math.round(v.mode() == Ftms.VTT ? vttCible : v.consigne()), m == Ftms.VTT && vtt != null ? vtt.watts(kickr.frais() ? kickr.mesure().cadence : -1, p.valeur) : (int) Math.round(p.valeur)); }
        consigne(m, p.valeur, false);
        String s = p.prendreADire();
        if (s != null) parler(s);
        // essai 75 : panneau du bloc (« V8 » → vitesse VTT selon 🚦 auto / rappel ; « Récup … » → mesure de récupération cardiaque)
        String pn = p.prendrePanneau(); ParcoursHt.Consigne c = null; long now = System.currentTimeMillis();
        if (pn != null) { c = new ParcoursHt.Consigne(); c.texte = pn; panneauSeconde(c, now); }
        if (route == null) recupSeconde(c, now);
    }

    // ---------- 🚲 Mon VTT (essai 37) ----------

    private Braquets vttLire() { return Braquets.lire(getSharedPreferences("reglages", MODE_PRIVATE).getString("vtt", "")); }

    /** Passe en mode « Mon VTT » (rapport gardé s'il y en avait déjà un, sinon le pignon de départ). */
    private void vttActiver(Velo v, boolean dire) {
        if (vtt == null) vtt = vttLire();
        vttUtilise = true;
        Ftms.Mesure mm = kickr.frais() ? kickr.mesure() : SANS_MESURE;
        vttLisse = mm.puissance > 0 ? mm.puissance : -1; vttLisseT = System.currentTimeMillis();   // l'inertie part des watts du moment
        journal("Mon VTT, " + vtt.phrase().toLowerCase(Locale.FRANCE), (int) Math.round(v.consigne()), vtt.watts(mm.cadence, penteRoute));
        v.regler(Ftms.VTT, vtt.code());
        vttEnvoye = -1;
        h.post(() -> { vttEnvoyer(true); majNotification(true); });
        if (dire) parler("Mon VTT. " + vtt.phrase());
    }

    /** Réglages changés dans ⚙️ pendant la séance : relus tout de suite, en gardant le rapport engagé s'il existe encore. */
    void vttRecharger() {
        Braquets b = vttLire(), a = vtt;
        if (a != null) b.depuisCode(a.code());
        vtt = b;
        Velo v = velo;
        if (v != null && v.mode() == Ftms.VTT) { v.regler(Ftms.VTT, b.code()); h.post(() -> vttEnvoyer(true)); }
    }

    /** Une seconde en mode VTT : watts du vrai vélo envoyés au home-trainer, vitesse du vrai vélo gardée dans la séance. */
    private Ftms.Mesure vttSeconde(Ftms.Mesure m, long maintenant) {
        Velo v = velo;
        if (vtt == null) { vtt = vttLire(); if (v != null) vtt.depuisCode((int) Math.round(v.consigne())); }
        vttEnvoyer(false);
        Ftms.Mesure x = new Ftms.Mesure();
        x.puissance = m.puissance; x.cadence = m.cadence; x.distance = m.distance; x.fc = m.fc;
        x.vitesse = m.cadence < 0 ? -1 : vtt.vitesse(m.cadence);
        return x;
    }

    /** Calcule et envoie la cible (au plus une fois par seconde ; tout de suite au changement de vitesse). */
    private void vttEnvoyer(boolean forcer) {
        Braquets b = vtt; if (b == null) return;
        double cad = kickr.frais() ? kickr.mesure().cadence : -1;
        int w = b.watts(cad, penteRoute);
        vttCible = w;
        long t = System.currentTimeMillis();
        if (!forcer && t - vttEnvoyeT < 900) return;
        // essai 42 : inertie — la dureté rejoint la nouvelle valeur en douceur (≈ 95 % en « inertie » secondes), comme l'élan du vélo
        double cmd = w;
        if (b.inertie > 0 && vttLisse >= 0) { double dt = Math.min(2, Math.max(0, (t - vttLisseT) / 1000.0)); cmd = vttLisse + (w - vttLisse) * (1 - Math.exp(-dt * 3 / b.inertie)); }
        vttLisse = cmd; vttLisseT = t;
        int envoi = (int) Math.round(cmd);
        if (!forcer && Math.abs(envoi - vttEnvoye) < 2 && t - vttEnvoyeT < 5000) return;
        vttEnvoye = envoi; vttEnvoyeT = t;
        kickr.regler(Ftms.ERG, envoi);
    }

    /** 🗺️ Balade libre : pente de la rue sous les roues (seulement s'il n'y a pas de parcours). */
    boolean baladePente(double p) { h.post(() -> { if (route != null || !balade) return; double q = Math.max(-10, Math.min(20, Math.round(p * 10) / 10.0)); if (Math.abs(q - penteRoute) < 0.05) return; double pA = penteRoute; penteRoute = q; penteJournal(pA, kickr.frais() ? kickr.mesure().cadence : -1);
        Velo v = velo; if (v != null && v.mode() == Ftms.VTT) vttEnvoyer(true); }); return true; }
    void baladeActiver(boolean oui) { balade = oui; if (!oui) h.post(() -> { if (route == null) { penteRoute = 0; Velo v = velo; if (v != null && v.mode() == Ftms.VTT) vttEnvoyer(true); } }); }

    /** Changement de vitesse (manette ou écran) : « dur », « facile », « platPlus », « platMoins », « pentePlus », « penteMoins ». */
    boolean vttChanger(String quoi) {
        if (velo == null) return false;
        h.post(() -> vttChangerIci(quoi));                // toujours sur le fil principal (voix, home-trainer)
        return true;
    }

    private void vttChangerIci(String quoi) {
        Velo v = velo;
        if (v == null) return;
        boolean etaitVtt = v.mode() == Ftms.VTT;
        if (balade && ("platPlus".equals(quoi) || "platMoins".equals(quoi))) { if ("platPlus".equals(quoi)) baladeD++; else baladeG++; vibrer(new long[]{0, 50}); return; }   // balade : ◀ ▶ = choix d'intersection
        if (vtt == null) vtt = vttLire();
        Braquets b = vtt;
        int vAvant = b.vitesseNo(); double pAvant = penteRoute, cad = kickr.frais() ? kickr.mesure().cadence : -1; int wAvant = b.watts(cad, penteRoute);
        boolean ok;
        String butee;
        switch (quoi) {
            case "dur": ok = !etaitVtt || b.plusDur(); butee = "Déjà le plus dur"; break;
            case "facile": ok = !etaitVtt || b.plusFacile(); butee = "Déjà le plus facile"; break;
            case "platPlus": ok = !etaitVtt || b.plateauPlus(); butee = b.plusieursPlateaux() ? "Déjà le grand plateau" : "Un seul plateau"; break;
            case "platMoins": ok = !etaitVtt || b.plateauMoins(); butee = b.plusieursPlateaux() ? "Déjà le petit plateau" : "Un seul plateau"; break;
            case "pentePlus": penteRoute = Math.min(20, penteRoute + 0.5); ok = true; butee = ""; break;
            case "penteMoins": penteRoute = Math.max(-10, penteRoute - 0.5); ok = true; butee = ""; break;
            default: return;
        }
        if (!ok) { vibrer(new long[]{0, 200}); parler(butee); return; }
        vibrer(new long[]{0, 50});
        if (!etaitVtt) { vttActiver(v, true); return; }
        v.regler(Ftms.VTT, b.code());
        if (quoi.startsWith("pente")) journal("Pente " + pctTxt(pAvant) + " → " + pctTxt(penteRoute) + " %", wAvant, b.watts(cad, penteRoute));
        else journal("Vitesse " + vAvant + " → " + b.vitesseNo() + (b.plusieursPlateaux() ? " (plateau " + b.plateau() + ")" : "") + " · " + b.plateau() + "×" + b.pignon(), wAvant, b.watts(cad, penteRoute));
        h.post(() -> { vttEnvoyer(true); majNotification(true); });
        if (quoi.startsWith("pente")) parler("Pente " + String.format(Locale.FRANCE, "%.1f", penteRoute).replace(",0", "") + " pour cent");
        else parler(b.phrase());
    }

    private String texteKickr() {
        switch (kickr.etat()) {
            case LienKickr.CONNECTE: return kickr.frais() ? "home-trainer ok" : "home-trainer : pédale pour le réveiller";
            case LienKickr.RECHERCHE: return "recherche du home-trainer…";
            case LienKickr.CONNEXION: case LienKickr.PREPARATION: return "connexion au home-trainer…";
            case LienKickr.PERDU: return "⚠️ home-trainer perdu, reconnexion…";
            case LienKickr.BT_ETEINT: return "⚠️ Bluetooth éteint";
            case LienKickr.SANS_DROIT: return "⚠️ Bluetooth non autorisé";
            default: return "home-trainer arrêté";
        }
    }

    static String texteMode(int mode, double val) {
        switch (mode) {
            case Ftms.ERG: return "ERG " + Math.round(val) + " W";
            case Ftms.PENTE: return "pente " + String.format(Locale.FRANCE, "%.1f", val) + " %";
            case Ftms.RESISTANCE: return "résistance " + Math.round(val) + " %";
            case Ftms.VTT: { int c = (int) Math.round(val); return c >= 10000 ? "VTT V" + (c % 100) + " · " + (c / 10000) + "×" + ((c / 100) % 100) : "VTT " + (c / 100) + "×" + (c % 100); }
            default: return "libre";
        }
    }

    @Override public void mesure(Ftms.Mesure m) { }

    @Override public void etatKickrChange() { h.post(() -> majNotification(false)); }

    @Override
    public void kickrTrouve(String adresse, String nom) {
        getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("kickrAdresse", adresse).putString("kickrNom", nom).apply();
    }

    static String etatHorsService(Context c) {
        return "{\"service\":false,\"aReprendre\":" + aReprendre(c) + ",\"h10\":{\"etat\":0,\"texte\":\"H10 arrêtée\",\"nom\":"
                + Json.texte(c.getSharedPreferences("reglages", MODE_PRIVATE).getString("h10Nom", "")) + ",\"fc\":0,\"depuis\":0},\"enr\":null}";
    }

    void regler(int seuil, int rearme, boolean bip, int ecart) {
        suivi.regler(seuil, rearme, bip, ecart);
    }

    void activite(String a) { Enregistreur e = enr; if (e != null) { e.activite(a); h.post(() -> { if (!salon(e)) salon = null; else if (pod == null) demarrerPod(e); else if (salon == null) { salonLancer(); pod.tour(salon.tour); } majNotification(true); }); } }

    /** 🏋️ Appelé chaque seconde par l'écran Pompes / Muscu : la ceinture mesure le mouvement et tout est gardé dans « brut-<début>.bin ». */
    synchronized void repsSuivre(long debut) {
        repsVu = System.currentTimeMillis();
        if (debut <= 0 || debut == repsDebut) return;
        Brut b = brutReps; brutReps = null; if (b != null) b.fermer();
        brutReps = Brut.ouvrir(new File(new File(dossier, "enregistrements"), "brut-" + debut + ".bin"), debut);
        repsDebut = debut;
        h.post(this::ajuster);
    }
    synchronized void repsArreter() {
        if (repsDebut == 0) return;
        repsDebut = 0; Brut b = brutReps; brutReps = null; if (b != null) b.fermer();
        h.post(this::ajuster);
    }

    void essai(boolean marche) {
        if (marche) suivi.essaiDemarrer(); else suivi.essaiArreter();
        h.post(this::ajuster);
    }

    String essaiJson() { return suivi.essaiJson(); }

    /**
     * Fin de l'enregistrement. Renvoie le nom du fichier écrit (« rec-<début>.json »), ou "" si l'écriture a échoué
     * (dans ce cas rien n'est perdu : l'enregistrement continue et le journal reste).
     */
    synchronized String terminer() {
        Enregistreur e = enr;
        if (e == null) return "";
        long fin = System.currentTimeMillis();
        Parcours g = gps;
        Velo v = velo;
        String nom = ecrireEnregistrement(dossier, e.debut, avecPod(avecVelo(e.terminer(fin, "APK " + version, g == null ? null : avecFantome(g.resumeJson(fin), fantome)), v), podResume(fin)));
        if (nom.isEmpty()) return "";
        { GuideFrac f = frac; frac = null; if (f != null) { f.clore(); fracNoter(f.prendreFaits(), e.debut); getSharedPreferences("reglages", MODE_PRIVATE).edit().remove("fracCours").apply(); } }
        if (tennis(e) || courseMontre(e.activite())) { String b = suiviMontre.bilan(e.debut, fin); if (!b.isEmpty()) LienMontre.noterReleve(this, b); }
        velo = null;
        arreterPod();
        if (v != null) { try { kickr.arreter(); } catch (Exception ignored) {} }
        fantome = null;
        try { manettes.arreter(); } catch (Exception ignored) {}
        new File(dossier, FANTOME).delete();
        route = null; routeOublier(); balade = false; penteNotee = Double.NaN;
        enr = null;
        e.fermerJournal(true);
        gps = null;
        if (g != null) g.fermer();
        Brut b = brut;
        brut = null;
        if (b != null) b.fermer();
        h.post(this::ajuster);
        return nom;
    }

    /** Déconnecte la ceinture et arrête le service. Refusé pendant un enregistrement. */
    boolean arreterSiLibre() {
        if (enr != null) return false;
        h.post(this::arreter);
        return true;
    }

    private void arreter() {
        h.removeCallbacksAndMessages(null);
        try { lien.arreter(); } catch (Exception ignored) {}
        relacher();
        premierPlan = false;
        try { stopForeground(true); } catch (Exception ignored) {}
        stopSelf();
    }
}
