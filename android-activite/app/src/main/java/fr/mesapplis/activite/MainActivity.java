package fr.mesapplis.activite;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.bluetooth.BluetoothAdapter;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.location.Location;
import android.location.LocationManager;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Pattern;

/**
 * Journal d'activité — coquille Android (étape 1 : socle).
 *
 * La page de l'appli est rangée DANS l'APK (assets/www) et s'affiche sans internet.
 * Les données sont des fichiers du téléphone (dossier privé « donnees ») : base.json, sa copie précédente,
 * et une sauvegarde automatique par jour (les 7 dernières).
 * Pont « AndroidApp » : tout ce que la page ne sait pas faire seule (fichiers, presse-papiers, partage, batterie, voix).
 */
public class MainActivity extends Activity {
    LienManettes manTest;
    private android.location.LocationListener chaufEcoute; private volatile Location chaufPos; private volatile long chaufT = 0; private volatile int chaufSat = -1;
    private android.location.GnssStatus.Callback chaufGnss;
    private final Runnable chaufStop = () -> chauffer(false);

    /** GPS allumé pendant le sas (arrêt automatique après 10 min, ou 20 s après le départ de la séance, quand le service a pris le relais). */
    @SuppressWarnings("MissingPermission")
    void chauffer(boolean marche) {
        LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        if (lm == null) return;
        android.os.Handler hh = new android.os.Handler(android.os.Looper.getMainLooper());
        hh.removeCallbacks(chaufStop);
        if (!marche) {
            if (chaufEcoute != null) { hh.postDelayed(() -> { try { if (chaufEcoute != null) lm.removeUpdates(chaufEcoute); if (chaufGnss != null) lm.unregisterGnssStatusCallback(chaufGnss); } catch (Exception ignored) {} chaufEcoute = null; chaufGnss = null; }, 20000); }
            return;
        }
        if (!ServiceSeance.droitGps(this)) return;
        hh.postDelayed(chaufStop, 10 * 60000L);
        if (chaufEcoute != null) return;
        try {
            chaufEcoute = new android.location.LocationListener() {
                @Override public void onLocationChanged(Location l) { chaufPos = l; chaufT = System.currentTimeMillis(); }
                @Override public void onProviderEnabled(String p) { }
                @Override public void onProviderDisabled(String p) { }
                @Override public void onStatusChanged(String p, int s, android.os.Bundle b) { }
            };
            lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, chaufEcoute, android.os.Looper.getMainLooper());
            chaufGnss = new android.location.GnssStatus.Callback() {
                @Override public void onSatelliteStatusChanged(android.location.GnssStatus st) { int n = 0; for (int i = 0; i < st.getSatelliteCount(); i++) if (st.usedInFix(i)) n++; chaufSat = n; }
            };
            lm.registerGnssStatusCallback(chaufGnss, hh);
        } catch (Exception e) { chaufEcoute = null; }
    }
    private android.speech.tts.TextToSpeech voixTest; private boolean voixTestPrete = false; private String voixTestAttente = null;
    private android.media.ToneGenerator bipTest;

    /** 🎮 Essai : bip (si choisi) et exemple de ce que la voix dira pendant le footing. */
    void essaiBouton(String nom) {
        org.json.JSONObject c; try { c = new org.json.JSONObject(getSharedPreferences("reglages", MODE_PRIVATE).getString("manettes", "{}")); } catch (Exception e) { c = new org.json.JSONObject(); }
        String def = "Y".equals(nom) ? "boisson" : "Z".equals(nom) ? "fantome" : "A".equals(nom) ? "etat" : "B".equals(nom) ? "conseil" : "PLUS".equals(nom) ? "tour" : "rien";
        String action = c.optJSONObject("b") != null ? c.optJSONObject("b").optString(nom, def) : def;
        if ("rien".equals(action)) return;
        if (c.optBoolean("bip", false)) { try { if (bipTest == null) bipTest = new android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 90); bipTest.startTone(android.media.ToneGenerator.TONE_PROP_BEEP, 120); } catch (Exception ignored) {} }
        String t;
        switch (action) {
            case "boisson": t = "Exemple. Boisson notée : " + (c.optInt("ml", 150) / 10) + " centilitres. Pendant la course, juste une vibration."; break;
            case "fantome": t = "Exemple. 25 mètres d'avance sur le fantôme. 3,2 kilomètres, allure 6 minutes 10."; break;
            case "etat": t = "Exemple. 21 minutes 30. 3,2 kilomètres, allure 6 minutes 10. Cœur 142, zone 3."; break;
            case "conseil": t = "Exemple. Reste 1 kilomètre, 8 secondes de retard. Accélère : vise 5 minutes 52 au kilomètre."; break;
            case "tour": t = "Exemple. Tour noté. Pendant la course, juste une vibration."; break;
            default: t = null;
        }
        if (t == null) return;
        if (voixTest == null) {
            voixTestAttente = t;
            voixTest = new android.speech.tts.TextToSpeech(this, etat -> {
                if (etat != android.speech.tts.TextToSpeech.SUCCESS || voixTest == null) return;
                try { voixTest.setLanguage(java.util.Locale.FRANCE); voixTest.setSpeechRate(1.1f); } catch (Exception ignored) {}
                voixTestPrete = true;
                if (voixTestAttente != null) { voixTest.speak(voixTestAttente, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "essai"); voixTestAttente = null; }
            });
        } else if (voixTestPrete) voixTest.speak(t, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "essai");
        else voixTestAttente = t;
    }

    private static final int CHOIX_FICHIER = 41;
    private static final int CHOIX_CARNET = 42;
    private static final int CHOIX_PARCOURS = 45;   // essai 42 : fichier GPX ou FIT d'un parcours de home-trainer (essai 43 : 43 était déjà pris par le choix du contact)
    private static final int CHOIX_CONTACT = 43;
    private static final int PHOTO_ETIQUETTE = 46;   // 📷 essai 96 : appareil photo
    private static final int GALERIE_ETIQUETTE = 47; // 📷 essai 96 : photo déjà faite
    private Uri photoEtiquette;
    private String butPhoto = "etiquette";       // 📷 « etiquette », « code » (code-barres) ou « ticket » (ticket de caisse)
    private static final int CHOIX_BASE_OFF = 48; // 🛒 base Open Food Facts faite avec Termux
    /** 1.20 : le carnet intégré utilise un champ « fichier » classique (import de sauvegarde) : Android le sert ici. */
    private ValueCallback<Uri[]> choixCarnet;
    private static final int DEMANDE_NOTIF = 42;
    private static final int DEMANDE_BLUETOOTH = 43;
    static final int DEMANDE_SANTE = 7394;   // ⌚ Santé Connect (essai 94)
    private static final int DEMANDE_GPS = 44;
    private static final int NB_SAUVEGARDES = 7;
    private static final Pattern NOM_OK = Pattern.compile("^(sauvegardes/|enregistrements/)?[A-Za-z0-9._-]{1,80}$");
    private static final Pattern NOM_BRUT = Pattern.compile("^brut-[0-9]{1,16}\\.bin$");
    private static final Pattern NOM_TRACE = Pattern.compile("^gps-[0-9]{1,16}\\.txt$");
    private static final TimeZone REUNION = TimeZone.getTimeZone("Indian/Reunion");

    /** Vrai quand l'écran de l'appli est affiché (le service s'en sert pour s'arrêter quand il ne sert plus). */
    static volatile boolean visible = false;

    private WebView web;
    /** Essai n° 4 : le carnet a sa propre page, gardée en mémoire à côté du Journal (passage instantané, sans rechargement). */
    private WebView webCarnet;
    /** 🎙️ (essai 31) La dictée de l'alimentation demande au carnet de ranger tout de suite ce qui vient d'être validé. */
    private static java.lang.ref.WeakReference<MainActivity> courante = new java.lang.ref.WeakReference<>(null);
    static void carnetRanger() {
        MainActivity m = courante.get();
        if (m == null || m.webCarnet == null) return;
        m.runOnUiThread(() -> { try { m.webCarnet.evaluateJavascript("window.dispatchEvent && window.dispatchEvent(new Event('apk-visible'))", null); } catch (Exception ignored) {} });
    }
    private FrameLayout cadre;
    private WebViewAssetLoader chargeurPages;
    static final String URL_JOURNAL = "https://appassets.androidplatform.net/assets/www/index.html";
    static final String URL_CARNET = "https://appassets.androidplatform.net/assets/www/carnet/index.html";
    private File dossier;
    private ToneGenerator son;
    private TextToSpeech voix;
    // 🚲 essai 48 : vélo virtuel (roule tout seul sur un parcours, sans séance ni home-trainer)
    private volatile VeloVirtuel virtuel = null;
    private final android.os.Handler hVirtuel = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable tourVirtuel = new Runnable() { @Override public void run() {
        VeloVirtuel v = virtuel; if (v == null) return;
        try { String d = v.seconde(); if (d != null && voixPrete && voix != null) voix.speak(d, TextToSpeech.QUEUE_ADD, null, "virtuel"); } catch (Exception ignored) {}
        hVirtuel.postDelayed(this, 1000); } };
    private boolean voixPrete = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Appli.fichier(this).exists()) { try { startActivity(new Intent(this, Plantage.class)); } catch (Exception ignored) {} finish(); return; }   // 🐞 essai 32
        courante = new java.lang.ref.WeakReference<>(this);
        LienMontre.surRecu = () -> { MainActivity m = courante.get(); if (m != null) m.js("window.montreRecu && window.montreRecu()"); };   // ⌚ essai 95
        dossier = new File(getFilesDir(), "donnees");
        if (!dossier.exists()) dossier.mkdirs();
        try { sauvegardeDuJour(); } catch (Exception ignored) {}
        reprendreSeance();
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(this::preparerCarnet, 4000);
        RappelEau.programmer(this);   // 💧 la vérification de l'eau tourne toutes les 30 min
        ServiceEau.lancerSiVoulu(this);   // 💧 notification permanente (si choisie) : garde aussi l'appli active

        chargeurPages = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web = creerVue();

        voix = new TextToSpeech(this, st -> {
            if (st == TextToSpeech.SUCCESS) { voix.setLanguage(Locale.FRANCE); voix.setSpeechRate(1.15f); voixPrete = true; }
        });

        cadre = new FrameLayout(this);
        cadre.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(cadre);
        web.loadUrl(URL_JOURNAL);
        if ("carnet".equals(getIntent().getStringExtra("page"))) montrerCarnet();
        reveilNotif(getIntent());
        Nuit.programmer(this);   // 🌙 rappel de l'heure du coucher
        Coros.surConnexion = (ok, txt) -> { MainActivity m = courante.get(); if (m != null) m.js("window.corosFin && window.corosFin(" + ok + "," + Json.texte(txt) + ")"); };
        corosRetourNavigateur(getIntent());
    }

    /** Une page web de l'appli : réglages, fichiers de l'appli, liens externes, choix de fichier, pont « AndroidApp ». */
    private WebView creerVue() {
        WebView v0 = new WebView(this);
        WebSettings s = v0.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        v0.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return chargeurPages.shouldInterceptRequest(r.getUrl());
            }
            /** Journal ↔ Carnet : on montre l'autre page déjà ouverte au lieu de recharger.
             *  Les liens vers l'extérieur (WhatsApp, SMS, sites) s'ouvrent dans l'appli qui convient. */
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) {
                    String chemin = u.getPath() == null ? "" : u.getPath();
                    if (v == web && chemin.startsWith("/assets/www/carnet/")) { montrerCarnet(); return true; }
                    if (v == webCarnet && chemin.equals("/assets/www/index.html")) { montrerJournal(); return true; }
                    return false;
                }
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { Toast.makeText(MainActivity.this, "Aucune appli pour ouvrir ce lien.", Toast.LENGTH_SHORT).show(); }
                return true;
            }
        });
        v0.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (choixCarnet != null) choixCarnet.onReceiveValue(null);
                choixCarnet = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(i, CHOIX_CARNET);
                    return true;
                } catch (Exception e) {
                    choixCarnet = null;
                    return false;
                }
            }
        });
        v0.addJavascriptInterface(new Pont(), "AndroidApp");
        return v0;
    }

    /** Le carnet est chargé en arrière-plan quelques secondes après l'ouverture : l'eau et la santé notées depuis le Journal y sont rangées tout de suite. */
    void preparerCarnet() {
        if (cadre == null || webCarnet != null) return;
        webCarnet = creerVue();
        webCarnet.setVisibility(View.GONE);
        cadre.addView(webCarnet, 0, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        webCarnet.loadUrl(URL_CARNET);
    }

    void montrerCarnet() {
        if (cadre == null) return;
        preparerCarnet();
        webCarnet.setVisibility(View.VISIBLE);
        web.setVisibility(View.GONE);
        webCarnet.evaluateJavascript("window.dispatchEvent && window.dispatchEvent(new Event('apk-visible'))", null);
    }

    void montrerJournal() {
        if (webCarnet != null) webCarnet.setVisibility(View.GONE);
        web.setVisibility(View.VISIBLE);
    }

    static String sansMaj(String j) { return j == null ? "" : j.replaceAll("\"maj\":\\d+", ""); }

    boolean carnetVisible() { return webCarnet != null && webCarnet.getVisibility() == View.VISIBLE; }

    /** Une séance était en cours quand l'appli a été fermée : on relance le service, qui reprend l'enregistrement. */
    private void reprendreSeance() {
        try {
            if (ServiceSeance.actif == null) ServiceSeance.cloturerVieuxJournal(this);
            if (ServiceSeance.actif == null && ServiceSeance.aReprendre(this) && (LienH10.droit(this) || ServiceSeance.droitGps(this)))
                startForegroundService(new Intent(this, ServiceSeance.class).setAction(ServiceSeance.ACTION_REPRENDRE));
        } catch (Exception ignored) {}
    }

    private boolean lancerService(String action, String act) { return lancerService(action, act, false); }

    /** Le service a besoin d'au moins une raison de tourner : la ceinture (Bluetooth autorisé) ou le GPS (position autorisée). */
    private boolean lancerService(String action, String act, boolean gps) {
        try {
            boolean avecGps = gps && ServiceSeance.droitGps(this);
            if (!LienH10.droit(this) && !avecGps) return false;
            Intent i = new Intent(this, ServiceSeance.class).setAction(action);
            if (act != null) i.putExtra(ServiceSeance.EXTRA_ACT, act);
            if (avecGps) i.putExtra(ServiceSeance.EXTRA_GPS, true);
            startForegroundService(i);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Lance un bout de code dans la page (depuis n'importe quel fil). */
    private void js(final String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    // ---------- Fichiers de données ----------

    private File fichier(String nom) {
        if (nom == null || nom.contains("..") || !NOM_OK.matcher(nom).matches()) return null;
        return new File(dossier, nom);
    }

    private static String lireTexte(File f) throws IOException {
        try (InputStream in = new FileInputStream(f); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] bloc = new byte[65536];
            int n;
            while ((n = in.read(bloc)) > 0) out.write(bloc, 0, n);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static void copier(File de, File vers) throws IOException {
        try (InputStream in = new FileInputStream(de); OutputStream out = new FileOutputStream(vers)) {
            byte[] bloc = new byte[65536];
            int n;
            while ((n = in.read(bloc)) > 0) out.write(bloc, 0, n);
        }
    }

    /** Écrit un fichier en entier, ou pas du tout. Pour base.json, la version d'avant est gardée en « .prec ». */
    private synchronized boolean ecrireFichier(File f, String contenu) {
        try {
            File parent = f.getParentFile();
            if (parent != null && !parent.exists()) parent.mkdirs();
            File tmp = new File(f.getPath() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) {
                o.write(contenu.getBytes(StandardCharsets.UTF_8));
                o.getFD().sync();
            }
            if (f.exists()) {
                if (f.getName().equals("base.json")) {
                    File prec = new File(f.getPath() + ".prec");
                    if (prec.exists()) prec.delete();
                    if (!f.renameTo(prec)) f.delete();
                } else if (!f.delete()) {
                    return false;
                }
            }
            return tmp.renameTo(f);
        } catch (Exception e) {
            return false;
        }
    }

    /** Une sauvegarde automatique par jour, à l'ouverture de l'appli. Les 7 dernières sont gardées. */
    private void sauvegardeDuJour() throws IOException {
        File base = new File(dossier, "base.json");
        if (!base.exists() || base.length() == 0) return;
        File dir = new File(dossier, "sauvegardes");
        if (!dir.exists()) dir.mkdirs();
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(REUNION);
        File duJour = new File(dir, "journal-" + f.format(new Date()) + ".json");
        if (!duJour.exists()) copier(base, duJour);
        File[] tous = dir.listFiles();
        if (tous == null) return;
        Arrays.sort(tous, Collections.reverseOrder());
        for (int i = NB_SAUVEGARDES; i < tous.length; i++) tous[i].delete();
    }

    // ---------- Fonctions appelées depuis la page ----------

    class Pont {
        @JavascriptInterface public boolean estAppli() { return true; }

        // ⌚ COROS en direct et interrupteur Internet (essai 62)
        @JavascriptInterface public boolean internetEtat() { return Coros.internet(MainActivity.this); }
        @JavascriptInterface public void internetRegler(boolean oui) { Coros.internetRegler(MainActivity.this, oui); }
        @JavascriptInterface public String corosEtat() { return Coros.etat(MainActivity.this); }
        @JavascriptInterface public String corosJournal() { return Coros.journal(MainActivity.this); }
        @JavascriptInterface public void corosDeconnecter() { Coros.deconnecter(MainActivity.this); }
        @JavascriptInterface public void corosConnecter() {
            Coros.connecter(MainActivity.this, (ok, txt) -> {
                if (ok) {
                    try {
                        JSONObject o = new JSONObject(txt);
                        String url = o.optString("url", "");
                        if (!url.isEmpty()) runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { Toast.makeText(MainActivity.this, "Aucun navigateur pour ouvrir la page COROS.", Toast.LENGTH_LONG).show(); } });
                    } catch (Exception ignored) {}
                }
                js("window.corosEtape && window.corosEtape(" + ok + "," + Json.texte(txt) + ")");
            });
        }
        /** Appelle un outil COROS en arrière-plan ; la réponse arrive dans window.corosRetour(id, ok, texte). */
        @JavascriptInterface public void corosAppel(final String id, final String outil, final String args) {
            new Thread(() -> {
                boolean ok; String t;
                try { t = Coros.outil(MainActivity.this, outil, args); ok = true; }
                catch (Exception e) { ok = false; t = e.getMessage() == null ? e.toString() : e.getMessage(); Coros.log(MainActivity.this, outil + " : " + t); }
                js("window.corosRetour && window.corosRetour(" + Json.texte(id) + "," + ok + "," + Json.texte(t) + ")");
            }).start();
        }

        @JavascriptInterface public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
        }

        @JavascriptInterface public String lire(String nom) {
            File f = fichier(nom);
            if (f == null || !f.exists()) return "";
            try { return lireTexte(f); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface public boolean ecrire(String nom, String contenu) {
            File f = fichier(nom);
            if (f == null || contenu == null || nom.contains("/")) return false;
            return ecrireFichier(f, contenu);
        }

        /** Liste des sauvegardes automatiques : [{nom, jour, taille}], la plus récente d'abord. */
        @JavascriptInterface public String sauvegardesAuto() {
            JSONArray l = new JSONArray();
            try {
                File[] tous = new File(dossier, "sauvegardes").listFiles();
                if (tous == null) return "[]";
                Arrays.sort(tous, Collections.reverseOrder());
                for (File f : tous) {
                    String n = f.getName();                                   // journal-2026-11-12.json
                    if (!n.startsWith("journal-") || !n.endsWith(".json") || n.length() != 23) continue;
                    JSONObject o = new JSONObject();
                    o.put("nom", n);
                    o.put("jour", n.substring(16, 18) + "/" + n.substring(13, 15) + "/" + n.substring(8, 12));
                    o.put("taille", f.length());
                    l.put(o);
                }
            } catch (Exception ignored) {}
            return l.toString();
        }

        @JavascriptInterface public boolean copier(final String texte) {
            runOnUiThread(() -> {
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Journal d'activité", texte));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Copie impossible : texte trop long. Utilise 💾 Fichier.", Toast.LENGTH_LONG).show();
                }
            });
            return true;
        }

        /** 🧪 Test montre (22/12/2026). */
        @JavascriptInterface public boolean testMontreDemarrer() { return TestMontre.demarrer(); }
        @JavascriptInterface public void testMontreArreter() { TestMontre.arreter("arrêté sur le téléphone"); }
        @JavascriptInterface public String testMontreEtat() { return TestMontre.json(MainActivity.this); }

        /** 📋 Tout pour Claude : remet l'appli Claude devant (le texte est déjà copié). Faux si elle n'est pas installée. */
        @JavascriptInterface public boolean claudeOuvrir() {
            final Intent i = getPackageManager().getLaunchIntentForPackage("com.anthropic.claude");
            if (i == null) return false;
            runOnUiThread(() -> { try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { Toast.makeText(MainActivity.this, "Ouvre Claude et colle.", Toast.LENGTH_LONG).show(); } });
            return true;
        }

        /** 1.20 : un fichier quelconque (PDF du carnet…) donné en base64, rangé dans « Téléchargements » avec un petit message. */
        @JavascriptInterface public String enregistrerB64(String nom, String b64, String type) {
            String r;
            try { r = enregistrerOctets(nom, android.util.Base64.decode(b64, android.util.Base64.DEFAULT), type); } catch (Exception e) { r = ""; }
            final String m = r.isEmpty() ? "⚠️ Le fichier n'a pas pu être enregistré." : "✅ Enregistré dans " + r;
            runOnUiThread(() -> Toast.makeText(MainActivity.this, m, Toast.LENGTH_LONG).show());
            return r;
        }

        /** Enregistre un fichier texte dans « Téléchargements ». Renvoie l'emplacement, ou "" en cas d'échec. */
        @JavascriptInterface public String enregistrer(String nom, String contenu, String type) {
            return enregistrerOctets(nom, contenu.getBytes(StandardCharsets.UTF_8), type);
        }

        String enregistrerOctets(String nom, byte[] octets, String type) {
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.DISPLAY_NAME, nom);
                    cv.put(MediaStore.Downloads.MIME_TYPE, type == null || type.isEmpty() ? "application/octet-stream" : type);
                    cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    if (u == null) return "";
                    try (OutputStream o = getContentResolver().openOutputStream(u)) {
                        if (o == null) return "";
                        o.write(octets);
                    }
                } else {
                    File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (!d.exists()) d.mkdirs();
                    try (FileOutputStream o = new FileOutputStream(new File(d, nom))) { o.write(octets); }
                }
                return "Téléchargements/" + nom;
            } catch (Exception e) {
                return "";
            }
        }

        /** Ouvre le menu « Partager » d'Android avec un fichier (Google Drive, etc.). */
        @JavascriptInterface public boolean partager(String nom, String contenu, String type) { return contenu != null && partagerOctets(nom, contenu.getBytes(StandardCharsets.UTF_8), type, "Envoyer la sauvegarde"); }
        /** 📤 Pareil pour un fichier binaire (.fit), donné en base 64. */
        @JavascriptInterface public boolean partagerB64(String nom, String b64, String type, String titre) {
            try { return partagerOctets(nom, android.util.Base64.decode(b64, android.util.Base64.DEFAULT), type, titre); } catch (Exception e) { return false; }
        }
        private boolean partagerOctets(String nom, byte[] contenu, String type, String titre) {
            try {
                if (nom == null || nom.contains("/") || nom.contains("..")) return false;
                File dir = new File(getCacheDir(), "partage");
                if (!dir.exists()) dir.mkdirs();
                File[] vieux = dir.listFiles();
                if (vieux != null) for (File v : vieux) v.delete();
                File f = new File(dir, nom);
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(contenu); }
                final Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fichiers", f);
                final Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(type == null || type.isEmpty() ? "application/octet-stream" : type);
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.putExtra(Intent.EXTRA_SUBJECT, nom);
                i.setClipData(ClipData.newRawUri(nom, u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> {
                    try { startActivity(Intent.createChooser(i, titre)); } catch (Exception ignored) {}
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Laisse choisir un fichier (sauvegarde du Hub ou de l'appli). La suite arrive dans la page par surFichier(). */
        @JavascriptInterface public void choisirFichier() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(i, CHOIX_FICHIER);
                } catch (Exception e) {
                    js("window.surFichier && window.surFichier(false, " + JSONObject.quote("Impossible d'ouvrir le choix de fichier sur ce téléphone.") + ")");
                }
            });
        }

        /** Vrai quand l'appli est sortie de l'optimisation de batterie (« Non restreinte » chez Samsung). */
        @JavascriptInterface public boolean batterieOk() {
            try {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                return pm == null || pm.isIgnoringBatteryOptimizations(getPackageName());
            } catch (Exception e) {
                return true;
            }
        }

        @JavascriptInterface public void ouvrirBatterie() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
                } catch (Exception e) {
                    try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface public boolean notifOk() {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                return nm == null || nm.areNotificationsEnabled();
            } catch (Exception e) {
                return true;
            }
        }

        /** 1re fois : la question d'Android. Ensuite (si refusé) : l'écran des notifications de l'appli. */
        @JavascriptInterface public void demanderNotif() {
            runOnUiThread(() -> {
                try {
                    SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                    if (Build.VERSION.SDK_INT >= 33 && !p.getBoolean("notifDemandee", false)) {
                        p.edit().putBoolean("notifDemandee", true).apply();
                        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, DEMANDE_NOTIF);
                    } else if (Build.VERSION.SDK_INT >= 26) {
                        startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
                    } else {
                        startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                    }
                } catch (Exception ignored) {}
            });
        }

        // ----- Ceinture H10 et séance (étape 2) -----

        /** {"present", "droit", "allume"} : état du Bluetooth du téléphone. */
        /* ⌚ Amazfit par Santé Connect (essai 94) : état, autorisation, lecture en arrière-plan → window.scRetour(id, ok, texte) */
        /** 🛒 Base Open Food Facts France (hors ligne) : état, téléchargement, import d'un fichier fait avec Termux, recherche. Réponses par window.offRetour(id, json). */
        @JavascriptInterface public String offEtat() { return OffBase.etat(MainActivity.this); }
        @JavascriptInterface public void offTelecharger() { OffBase.telecharger(MainActivity.this, (id, json) -> offFin(id, json)); }
        @JavascriptInterface public void offImporter() {
            runOnUiThread(() -> { try { Intent i = new Intent(Intent.ACTION_GET_CONTENT); i.setType("*/*"); startActivityForResult(i, CHOIX_BASE_OFF); } catch (Exception e) { offFin("import", OffBase.erreur("" + e.getMessage())); } });
        }
        @JavascriptInterface public void offChercher(final String id, final String q) { OffBase.chercher(MainActivity.this, q, 12, json -> offFin(id, json)); }
        @JavascriptInterface public void offCode(final String id, final String code) { OffBase.parCode(MainActivity.this, code, json -> offFin(id, json)); }

        /** 📷 Essai 96 : photo d'une étiquette (« camera » ou « galerie ») ; le texte lu revient au carnet par window.etiquetteRetour(json). */
        @JavascriptInterface public void etiquettePhoto(final String mode0) {
            String m = mode0 == null ? "camera" : mode0;
            butPhoto = m.startsWith("code") ? "code" : m.startsWith("ticket") ? "ticket" : "etiquette";
            final String mode = m.endsWith("galerie") ? "galerie" : "camera";
            runOnUiThread(() -> {
                try {
                    if ("galerie".equals(mode)) {
                        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                        i.setType("image/*");
                        startActivityForResult(i, GALERIE_ETIQUETTE);
                    } else {
                        java.io.File d = new java.io.File(getCacheDir(), "photos");
                        d.mkdirs();
                        java.io.File f = new java.io.File(d, butPhoto + ".jpg");
                        photoEtiquette = androidx.core.content.FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fichiers", f);
                        Intent i = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
                        i.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, photoEtiquette);
                        i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(i, PHOTO_ETIQUETTE);
                    }
                } catch (Exception e) {
                    etiquetteFin(Etiquette.erreur("impossible d'ouvrir l'appareil photo (" + e.getMessage() + ")"));
                }
            });
        }
        @JavascriptInterface public String scEtat() { return SanteConnect.etat(MainActivity.this); }
        @JavascriptInterface public void scDemander() {
            runOnUiThread(() -> {
                try { requestPermissions(SanteConnect.DROITS, DEMANDE_SANTE); }
                catch (Exception e) { js("window.scDroitsFin && window.scDroitsFin()"); }
            });
        }
        @JavascriptInterface public void scOuvrir() {
            runOnUiThread(() -> {
                for (String a : new String[]{"android.health.connect.action.HEALTH_HOME_SETTINGS", "android.health.connect.action.MANAGE_HEALTH_PERMISSIONS"}) {
                    try { Intent i = new Intent(a); if (a.endsWith("PERMISSIONS")) i.putExtra(Intent.EXTRA_PACKAGE_NAME, getPackageName()); startActivity(i); return; } catch (Exception ignored) {}
                }
                Toast.makeText(MainActivity.this, "Impossible d'ouvrir Santé Connect.", Toast.LENGTH_LONG).show();
            });
        }
        @JavascriptInterface public void scLire(final String id, final int jours) {
            new Thread(() -> {
                boolean ok; String t;
                try { t = SanteConnect.lire(MainActivity.this, jours); ok = true; }
                catch (Throwable e) { ok = false; t = e.getMessage() == null ? e.toString() : e.getMessage(); }
                js("window.scRetour && window.scRetour(" + Json.texte(id) + "," + ok + "," + Json.texte(t) + ")");
            }).start();
        }

        /* ⌚ Lien montre (essai 95) : les notes reçues de la mini-appli de la montre (une ligne JSON par note) */
        @JavascriptInterface public String montreRecus() {
            try { File f = LienMontre.fichier(MainActivity.this); return f.exists() ? lireTexte(f) : ""; } catch (Exception e) { return ""; }
        }

        @JavascriptInterface public String btEtat() {
            boolean droit = LienH10.droit(MainActivity.this), present = false, allume = false;
            try {
                BluetoothAdapter a = LienH10.adaptateur(MainActivity.this);
                present = a != null;
                allume = a != null && a.isEnabled();
            } catch (Exception ignored) {}
            return "{\"present\":" + present + ",\"droit\":" + droit + ",\"allume\":" + allume + "}";
        }

        /** Demande l'autorisation Bluetooth (1re fois : la question d'Android ; ensuite : l'écran de l'appli), puis d'allumer le Bluetooth. */
        @JavascriptInterface public void btDemander() {
            runOnUiThread(() -> {
                try {
                    if (!LienH10.droit(MainActivity.this)) {
                        SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                        if (!p.getBoolean("btDemande", false) || shouldShowRequestPermissionRationale("android.permission.BLUETOOTH_CONNECT")) {
                            p.edit().putBoolean("btDemande", true).apply();
                            requestPermissions(new String[]{"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_CONNECT"}, DEMANDE_BLUETOOTH);
                        } else {
                            startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                        }
                        return;
                    }
                    BluetoothAdapter a = LienH10.adaptateur(MainActivity.this);
                    if (a != null && !a.isEnabled()) startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE));
                } catch (Exception ignored) {}
            });
        }

        /** Connecte la ceinture (démarre le service permanent). Faux si le Bluetooth n'est pas autorisé. */
        @JavascriptInterface public boolean h10Connecter() { return lancerService(ServiceSeance.ACTION_CONNECTER, null); }

        /** Déconnecte la ceinture. Refusé (faux) pendant un enregistrement. */
        @JavascriptInterface public boolean h10Arreter() { ServiceSeance s = ServiceSeance.actif; return s == null || s.arreterSiLibre(); }

        /** Démarre l'enregistrement d'une séance pour cette activité. */
        @JavascriptInterface public boolean seanceDemarrer(String act) { return lancerService(ServiceSeance.ACTION_DEMARRER, act == null ? "" : act); }

        // ----- GPS (étape 4) -----

        /** {"droit", "toujours", "allume"} : la position est-elle autorisée (précise), autorisée même appli fermée, et allumée sur le téléphone ? */
        @JavascriptInterface public String gpsEtat() {
            boolean droit = ServiceSeance.droitGps(MainActivity.this), toujours = false, allume = false;
            try { toujours = checkSelfPermission("android.permission.ACCESS_BACKGROUND_LOCATION") == PackageManager.PERMISSION_GRANTED; } catch (Exception ignored) {}
            try {
                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                allume = lm != null && lm.isLocationEnabled() && lm.isProviderEnabled(LocationManager.GPS_PROVIDER);
            } catch (Exception ignored) {}
            return "{\"droit\":" + droit + ",\"toujours\":" + toujours + ",\"allume\":" + allume + "}";
        }

        /** 📍 Préchauffage du GPS pendant le sas : le GPS cherche les satellites avant « C'est parti ». Renvoie l'état (précision, âge du dernier point). */
        @JavascriptInterface public String gpsChauffer(boolean marche) {
            runOnUiThread(() -> chauffer(marche));
            Location l = chaufPos;
            long age = l == null ? -1 : (System.currentTimeMillis() - chaufT) / 1000;
            return "{\"droit\":" + ServiceSeance.droitGps(MainActivity.this) + ",\"actif\":" + (chaufEcoute != null) + ",\"precision\":" + (l == null || !l.hasAccuracy() ? -1 : Math.round(l.getAccuracy())) + ",\"age\":" + age + ",\"sat\":" + chaufSat + "}";
        }

        /** Demande l'autorisation de position (1re fois : la question d'Android ; ensuite : l'écran de l'appli), puis d'allumer la position. */
        @JavascriptInterface public void gpsDemander() {
            runOnUiThread(() -> {
                try {
                    if (!ServiceSeance.droitGps(MainActivity.this)) {
                        SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                        if (!p.getBoolean("gpsDemande", false) || shouldShowRequestPermissionRationale("android.permission.ACCESS_FINE_LOCATION")) {
                            p.edit().putBoolean("gpsDemande", true).apply();
                            requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION"}, DEMANDE_GPS);
                        } else {
                            startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                        }
                        return;
                    }
                    LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                    if (lm == null || !lm.isLocationEnabled() || !lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS));
                } catch (Exception ignored) {}
            });
        }

        /** Position « toujours autorisée » (conseillé sur Samsung) : le GPS peut repartir tout seul si le téléphone a coupé l'appli. Android ouvre son écran de réglage. */
        @JavascriptInterface public void gpsToujours() {
            runOnUiThread(() -> {
                try {
                    if (!ServiceSeance.droitGps(MainActivity.this)) return;
                    SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
                    if (!p.getBoolean("gpsToujoursDemande", false) || shouldShowRequestPermissionRationale("android.permission.ACCESS_BACKGROUND_LOCATION")) {
                        p.edit().putBoolean("gpsToujoursDemande", true).apply();
                        requestPermissions(new String[]{"android.permission.ACCESS_BACKGROUND_LOCATION"}, DEMANDE_GPS);
                    } else {
                        startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                    }
                } catch (Exception ignored) {}
            });
        }

        /** Réglages du GPS gardés côté Android : source ("sat" = satellites seuls, "mix" = position mélangée) et vibration à chaque kilomètre. */
        @JavascriptInterface public void gpsRegler(String source, boolean km) {
            getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("gpsSource", "mix".equals(source) ? "mix" : "sat").putBoolean("gpsKm", km).apply();
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) s.reglerGps(km);
        }

        /** 🎾 Enregistreur de coups (montre + Pod). */
        @JavascriptInterface public boolean coupsOuvrir(boolean neuf) { if (ServiceSeance.seanceEnCours()) return false; runOnUiThread(() -> EnregCoups.ouvrir(MainActivity.this, neuf)); return true; }
        @JavascriptInterface public void coupsFermer() { runOnUiThread(EnregCoups::fermer); }
        @JavascriptInterface public String coupsEtat() { return EnregCoups.etat(MainActivity.this); }
        @JavascriptInterface public String coupsLibreListe() { return EnregCoups.libreListe(MainActivity.this); }
        @JavascriptInterface public String coupsLibre(String debut) { return EnregCoups.libre(MainActivity.this, debut); }
        /** Agitation de la ceinture par seconde, sur 3 directions, d'une séance gardée (« debut » en ms). */
        /** 📐 test Terrain : mesures brutes du Pod entre deux instants (ms depuis le début de la séance) */
        @JavascriptInterface public String podLire(String debut, String de, String a) {
            if (debut == null || !debut.matches("[0-9]{10,16}")) return "[]";
            try { return Pod.mesures(Pod.fichierDe(new File(ServiceSeance.dossierDonnees(MainActivity.this), "enregistrements"), Long.parseLong(debut)), Long.parseLong(de), Long.parseLong(a)); } catch (Exception e) { return "[]"; }
        }
        @JavascriptInterface public String mouvementLire(String debut) {
            if (debut == null || !debut.matches("[0-9]{10,16}")) return "[]";
            File f = new File(new File(ServiceSeance.dossierDonnees(MainActivity.this), "enregistrements"), "brut-" + debut + ".bin");
            try { return f.exists() ? Mouvement.parSeconde(f) : "[]"; } catch (Exception e) { return "[]"; }
        }
        // 🏋️ compteurs de répétitions : montre + ceinture
        @JavascriptInterface public boolean repsSuivre(String debut) { ServiceSeance s = ServiceSeance.actif; if (s == null) return false; try { s.repsSuivre(Long.parseLong(debut)); return true; } catch (Exception e) { return false; } }
        @JavascriptInterface public void repsArreter() { EnregReps.ecrire(""); ServiceSeance s = ServiceSeance.actif; if (s != null) s.repsArreter(); }
        @JavascriptInterface public void repsEtat(String json) { EnregReps.ecrire(json); }
        @JavascriptInterface public String fcDepuis(String t) { try { return ServiceSeance.fcDepuis(Long.parseLong(t)); } catch (Exception e) { return "[]"; } }
        @JavascriptInterface public String repsLire(String depuis) { try { return EnregReps.lire(Long.parseLong(depuis)); } catch (Exception e) { return "{}"; } }
        /** ⌚ Ressentis touchés sur la montre : la page les lit, les range, puis les retire par leurs identifiants. */
        @JavascriptInterface public String montreRessentis() { synchronized (LienMontre.class) { return LienMontre.ressentis(MainActivity.this).toString(); } }
        @JavascriptInterface public void montreRessentisFaits(String ids) { LienMontre.ressentisFaits(MainActivity.this, ids); }
        @JavascriptInterface public String repsMontreAge() { return String.valueOf(EnregReps.demandeAge()); }
        @JavascriptInterface public String repsBrutMontre(String debut) { return EnregReps.brut(MainActivity.this, debut); }
        @JavascriptInterface public String coupsTout() { return EnregCoups.tout(MainActivity.this); }

        /** 👟 COROS Pod 2 : {on, nom}. oublier = chercher un autre Pod la prochaine fois. */
        @JavascriptInterface public String podEtat() {
            SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
            return "{\"on\":" + p.getBoolean("podOn", true) + ",\"nom\":" + Json.texte(p.getString("podNom", "")) + "}";
        }
        @JavascriptInterface public void podRegler(boolean oui, boolean oublier) {
            SharedPreferences.Editor d = getSharedPreferences("reglages", MODE_PRIVATE).edit().putBoolean("podOn", oui);
            if (oublier) d.remove("podAdresse").remove("podNom");
            d.apply();
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) s.reglerPod(oui);
        }

        /** Refait le calcul d'un tracé gardé (« gps-….txt ») avec le calcul d'aujourd'hui et renvoie son résumé. Vide si le fichier manque. Sert au fantôme. */
        @JavascriptInterface public String traceResume(String nom) {
            try {
                if (nom == null || !NOM_TRACE.matcher(nom).matches()) return "";
                Parcours p = Parcours.relire(new File(new File(dossier, "enregistrements"), nom));
                return p == null ? "" : p.resumeJson(p.finConnue());
            } catch (Exception e) {
                return "";
            }
        }

        /** 📤 Texte complet d'un tracé gardé (« gps-….txt »), pour le fichier .fit. Vide si le fichier manque. */
        @JavascriptInterface public String traceTexte(String nom) {
            try {
                if (nom == null || !NOM_TRACE.matcher(nom).matches()) return "";
                File t = new File(new File(dossier, "enregistrements"), nom);
                return t.exists() && t.length() < 20000000L ? new String(java.nio.file.Files.readAllBytes(t.toPath()), StandardCharsets.UTF_8) : "";
            } catch (Exception e) { return ""; }
        }

        /** Rythme des annonces du fantôme : "m500", "km1", "min1", "min2" ou "non" (pas de voix). */
        @JavascriptInterface public void fantomeRegler(String rythme) {
            getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("fantomeRythme", rythme == null ? "m500" : rythme).apply();
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) s.reglerFantome(rythme);
        }

        /** 1.14 : mode du home-trainer (0 libre, 1 ERG en watts, 2 pente en %, 3 résistance en %). */
        @JavascriptInterface public boolean kickrRegler(int mode, double valeur) { ServiceSeance s = ServiceSeance.actif; return s != null && s.reglerKickr(mode, valeur); }

        /** Essai 37 : 🚲 Mon VTT — réglages (plateaux, pignons, roue, poids…) et changement de vitesse depuis l'écran. */
        @JavascriptInterface public void vttRegler(String texte) {
            getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("vtt", texte == null ? "" : texte).apply();
            ServiceSeance s = ServiceSeance.actif; if (s != null) s.vttRecharger();
        }
        /** Essai 40 : 📏 test FTP (réglages « type|… », voir TestFtp). */
        /** Essai 42 : 🗺️ parcours GPX / FIT (choix du fichier, puis profil envoyé au service). */
        @JavascriptInterface public void choisirParcours() {
            runOnUiThread(() -> {
                try { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); startActivityForResult(i, CHOIX_PARCOURS); }
                catch (Exception e) { js("window.surParcours && window.surParcours(false, " + JSONObject.quote("Impossible d'ouvrir le choix de fichier.") + ")"); }
            });
        }
        /** Essai 48 : 🚲 vélo virtuel sur un parcours (même texte que routeDemarrer). */
        @JavascriptInterface public boolean virtuelDemarrer(String texte) {
            try { VeloVirtuel v = new VeloVirtuel(ParcoursHt.lire(texte)); hVirtuel.post(() -> { hVirtuel.removeCallbacks(tourVirtuel); virtuel = v; tourVirtuel.run(); }); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public String virtuelEtat() { VeloVirtuel v = virtuel; try { return v == null ? "null" : v.etatJson(); } catch (Exception e) { return "null"; } }
        /** « pause » (bascule), « x1 » / « x2 » / « x4 », « stop ». */
        @JavascriptInterface public void virtuelCommande(String c) {
            hVirtuel.post(() -> { VeloVirtuel v = virtuel; if (v == null) return;
                if ("pause".equals(c)) v.route.pause = !v.route.pause;
                else if ("x1".equals(c)) v.mult = 1; else if ("x2".equals(c)) v.mult = 2; else if ("x4".equals(c)) v.mult = 4;
                else if ("stop".equals(c)) { virtuel = null; hVirtuel.removeCallbacks(tourVirtuel); try { if (voix != null) voix.stop(); } catch (Exception ignored) {} } });
        }
        @JavascriptInterface public boolean routeDemarrer(String texte) { ServiceSeance s = ServiceSeance.actif; return s != null && s.routeDemarrer(texte); }
        /** Essai 51 : 🗺️ balade libre (pente de la rue, et ◀ ▶ des manettes pour les intersections). */
        @JavascriptInterface public boolean baladePente(double p) { ServiceSeance s = ServiceSeance.actif; return s != null && s.baladePente(p); }
        @JavascriptInterface public void baladeActiver(boolean oui) { ServiceSeance s = ServiceSeance.actif; if (s != null) s.baladeActiver(oui); }
        @JavascriptInterface public boolean routePause() { ServiceSeance s = ServiceSeance.actif; return s != null && s.routePause(); }
        @JavascriptInterface public boolean routeArreter() { ServiceSeance s = ServiceSeance.actif; return s != null && s.routeArreter(); }
        /** Essai 41 : 🧩 séance préparée (texte : nom puis une ligne par bloc, voir PlanSeance). */
        @JavascriptInterface public boolean planDemarrer(String texte) { ServiceSeance s = ServiceSeance.actif; return s != null && s.planDemarrer(texte); }
        @JavascriptInterface public boolean planStopRampe() { ServiceSeance s = ServiceSeance.actif; return s != null && s.planStopRampe(); }
        @JavascriptInterface public boolean planSuivant() { ServiceSeance s = ServiceSeance.actif; return s != null && s.planSuivant(); }
        @JavascriptInterface public boolean planArreter() { ServiceSeance s = ServiceSeance.actif; return s != null && s.planArreter(); }
        @JavascriptInterface public boolean ftpDemarrer(String reglages) { ServiceSeance s = ServiceSeance.actif; return s != null && s.ftpDemarrer(reglages); }
        @JavascriptInterface public boolean ftpArreter() { ServiceSeance s = ServiceSeance.actif; return s != null && s.ftpArreter(); }
        @JavascriptInterface public void panneauxRegler(String m) { ServiceSeance s = ServiceSeance.actif; if (s != null) s.panneauxRegler(m); else getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("panneaux", m).apply(); }
        @JavascriptInterface public void panneauReponse(boolean passer) { ServiceSeance s = ServiceSeance.actif; if (s != null) s.panneauReponse(passer); }
        @JavascriptInterface public boolean vttChanger(String quoi) { ServiceSeance s = ServiceSeance.actif; return s != null && s.vttChanger(quoi); }

        /** 1.13 : coupe ou remet la voix (renvoie true si la voix parle). */
        @JavascriptInterface public boolean voixBasculer() {
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) return s.basculerVoix();
            SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE); boolean v = !p.getBoolean("voixOn", true); p.edit().putBoolean("voixOn", v).apply(); return v;
        }

        /** 1.13 : montre ou cache la prévision d'arrivée (renvoie true si elle est montrée). */
        @JavascriptInterface public boolean prevBasculer() {
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) return s.basculerPrev();
            SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE); boolean v = !p.getBoolean("prevOn", true); p.edit().putBoolean("prevOn", v).apply(); return v;
        }

        /** Démarre l'enregistrement d'une séance avec le GPS (la ceinture reste utilisée si le Bluetooth est autorisé). */
        @JavascriptInterface public boolean seanceDemarrerGps(String act) { return lancerService(ServiceSeance.ACTION_DEMARRER, act == null ? "" : act, true); }

        /** Marque un tour à cet instant. Faux s'il n'y a pas de séance GPS en cours. */
        @JavascriptInterface public boolean seanceTour() { ServiceSeance s = ServiceSeance.actif; return s != null && s.tour(); }

        /** 🏃 🚶 ⚡ 🥤 essai 90 : change d'allure (nouveau tour étiqueté). Faux si la séance n'a pas d'allures (pas de GPS, vélo). */
        @JavascriptInterface public boolean seancePhase(String p) { ServiceSeance s = ServiceSeance.actif; return s != null && s.changerPhase(p); }

        /** 🏃 essai 136 : fractionné guidé de la prochaine séance GPS (texte lu par GuideFrac) ; vide = aucun. */
        @JavascriptInterface public void fracPreparer(String texte) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("fracPlan", texte == null ? "" : texte).apply(); }
        /** Pendant la séance : « suivant », « arreter », « alertes:fcOn|fcMax|fcDelai|alOn|alMin|alMax ». */
        @JavascriptInterface public boolean fracCommande(String c) { ServiceSeance s = ServiceSeance.actif; return s != null && s.fracCommande(c); }

        /** 🎯 essai 90 : zone cardio de la séance, {"on":true,"bas":120,"haut":138,"delai":10}. Gardée pour une reprise sans écran. */
        @JavascriptInterface public void zoneRegler(String json) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("zoneCardio", json == null ? "{}" : json).apply(); ServiceSeance s = ServiceSeance.actif; if (s != null) s.zoneLire(); }

        /** Tracés GPS complets gardés dans le téléphone : [{"nom":"gps-….txt","taille":…}, …]. */
        @JavascriptInterface public String traces() {
            JSONArray l = new JSONArray();
            try {
                File[] tous = new File(dossier, "enregistrements").listFiles();
                if (tous != null) {
                    Arrays.sort(tous);
                    for (File f : tous) {
                        if (!NOM_TRACE.matcher(f.getName()).matches()) continue;
                        JSONObject o = new JSONObject();
                        o.put("nom", f.getName());
                        o.put("taille", f.length());
                        l.put(o);
                    }
                }
            } catch (Exception ignored) {}
            return l.toString();
        }

        /** Termine l'enregistrement : renvoie le nom du fichier « enregistrements/rec-….json », ou "" en cas d'échec. */
        @JavascriptInterface public String seanceArreter() { ServiceSeance s = ServiceSeance.actif; return s == null ? "" : s.terminer(); }

        @JavascriptInterface public String seanceEtat() {
            ServiceSeance s = ServiceSeance.actif;
            try { return s != null ? s.etatJson() : ServiceSeance.etatHorsService(MainActivity.this); } catch (Exception e) { return "{\"service\":false,\"enr\":null}"; }
        }

        @JavascriptInterface public void seanceActivite(String act) { ServiceSeance s = ServiceSeance.actif; if (s != null && act != null) s.activite(act); }

        /** Réglage des impacts (seuil et réarmement en millièmes de g, bip oui/non) : gardé aussi côté Android pour une reprise sans écran. */
        @JavascriptInterface public void impRegler(int seuil, int rearme, boolean bip) { impRegler4(seuil, rearme, bip, 400); }

        /** Pareil, avec le temps minimum entre deux impacts en millisecondes (propre à chaque activité depuis la version 1.9). */
        @JavascriptInterface public void impRegler4(int seuil, int rearme, boolean bip, int ecart) {
            getSharedPreferences("reglages", MODE_PRIVATE).edit().putInt("impSeuil", seuil).putInt("impRearme", rearme).putBoolean("impBip", bip).putInt("impEcart", ecart).apply();
            ServiceSeance s = ServiceSeance.actif;
            if (s != null) s.regler(seuil, rearme, bip, ecart);
        }

        /** Réglage « N coups » : début / fin de l'essai, et mesures fortes relevées pendant l'essai ([[t, m], …]). */
        @JavascriptInterface public boolean essaiDemarrer() { ServiceSeance s = ServiceSeance.actif; if (s == null) return false; s.essai(true); return true; }
        @JavascriptInterface public void essaiArreter() { ServiceSeance s = ServiceSeance.actif; if (s != null) s.essai(false); }
        @JavascriptInterface public String essaiDonnees() { ServiceSeance s = ServiceSeance.actif; return s == null ? "[]" : s.essaiJson(); }

        /** Noms des enregistrements terminés gardés dans le téléphone : ["rec-….json", …]. */
        @JavascriptInterface public String enregistrements() {
            JSONArray l = new JSONArray();
            try {
                String[] noms = new File(dossier, "enregistrements").list();
                if (noms != null) { Arrays.sort(noms); for (String n : noms) if (n.startsWith("rec-") && n.endsWith(".json")) l.put(n); }
            } catch (Exception ignored) {}
            return l.toString();
        }

        /** Fichiers de mesures brutes gardés dans le téléphone : [{"nom":"brut-….bin","taille":…}, …]. */
        @JavascriptInterface public String brut() {
            JSONArray l = new JSONArray();
            try {
                File[] tous = new File(dossier, "enregistrements").listFiles();
                if (tous != null) {
                    Arrays.sort(tous);
                    for (File f : tous) {
                        if (!NOM_BRUT.matcher(f.getName()).matches()) continue;
                        JSONObject o = new JSONObject();
                        o.put("nom", f.getName());
                        o.put("taille", f.length());
                        l.put(o);
                    }
                }
            } catch (Exception ignored) {}
            return l.toString();
        }

        /** Envoie un fichier de mesures brutes par le menu « Partager » d'Android (Google Drive, etc.). */
        @JavascriptInterface public boolean partagerBrut(String nom) {
            try {
                if (nom == null || !(NOM_BRUT.matcher(nom).matches() || NOM_TRACE.matcher(nom).matches())) return false;
                File source = new File(new File(dossier, "enregistrements"), nom);
                if (!source.exists()) return false;
                File dir = new File(getCacheDir(), "partage");
                if (!dir.exists()) dir.mkdirs();
                File[] vieux = dir.listFiles();
                if (vieux != null) for (File v : vieux) v.delete();
                File f = new File(dir, nom);
                MainActivity.copier(source, f);
                final Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fichiers", f);
                final Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(nom.endsWith(".txt") ? "text/plain" : "application/octet-stream");
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.putExtra(Intent.EXTRA_SUBJECT, nom);
                i.setClipData(ClipData.newRawUri(nom, u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> {
                    try { startActivity(Intent.createChooser(i, nom.endsWith(".txt") ? "Envoyer le tracé GPS" : "Envoyer les mesures brutes")); } catch (Exception ignored) {}
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** n bips courts (signal de reprise, record…). */
        @JavascriptInterface public void bip(final int n) {
            runOnUiThread(() -> {
                try {
                    if (son == null) son = new ToneGenerator(AudioManager.STREAM_MUSIC, 100);
                    for (int i = 0; i < Math.max(1, Math.min(5, n)); i++) web.postDelayed(() -> { try { if (son != null) son.startTone(ToneGenerator.TONE_PROP_BEEP, 200); } catch (Exception ignored) {} }, i * 350L);
                } catch (Exception ignored) {}
            });
        }

        /** Garde l'écran allumé pendant une séance au toucher (pompes, exercices à répétitions). */
        @JavascriptInterface public void ecranAllume(final boolean oui) {
            runOnUiThread(() -> {
                try {
                    if (oui) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } catch (Exception ignored) {}
            });
        }

        /** essai 46 : 🛣️ vue 3D du parcours — plein écran, écran allumé (essai 55 : portrait ou paysage selon le téléphone) ; tout est rendu en quittant la vue. */
        @JavascriptInterface public void vue3d(final boolean oui) {
            runOnUiThread(() -> {
                try {
                    android.view.Window w = getWindow();
                    android.view.WindowInsetsController c = w.getInsetsController();
                    if (oui) {
                        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                        // essai 55 : plus de paysage forcé ; la 3D suit le téléphone (portrait préféré par l'utilisateur, rotation auto du téléphone respectée)
                        if (c != null) { c.hide(android.view.WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
                    } else {
                        w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                        setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                        if (c != null) c.show(android.view.WindowInsets.Type.systemBars());
                    }
                } catch (Exception ignored) {}
            });
        }

        /** 1.19 : une notification simple (alerte du suivi du matériel). Touchée, elle ouvre l'appli. */
        @JavascriptInterface public boolean notifier(String titre, String texte, int numero) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (nm == null || !nm.areNotificationsEnabled()) return false;
                NotificationChannel c = new NotificationChannel("materiel", "Suivi du matériel", NotificationManager.IMPORTANCE_DEFAULT);
                c.setDescription("Prévient quand un matériel (cordage, balles, baskets…) dépasse son seuil.");
                nm.createNotificationChannel(c);
                Intent ouvrir = new Intent(MainActivity.this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                PendingIntent pi = PendingIntent.getActivity(MainActivity.this, 10, ouvrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                Notification n = new Notification.Builder(MainActivity.this, "materiel")
                        .setSmallIcon(R.drawable.ic_seance)
                        .setContentTitle(titre == null ? "" : titre)
                        .setContentText(texte == null ? "" : texte)
                        .setStyle(new Notification.BigTextStyle().bigText(texte == null ? "" : texte))
                        .setContentIntent(pi)
                        .setAutoCancel(true)
                        .build();
                nm.notify(1000 + Math.max(0, Math.min(899, numero)), n);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /* ===== 💧 Rappels d'eau (essai n° 3) : le carnet donne l'état de la journée, Android rappelle ===== */
        @JavascriptInterface public void eauEtat(String json) {
            String avant = RappelEau.prefs(MainActivity.this).getString("etat", "");
            RappelEau.prefs(MainActivity.this).edit().putString("etat", json == null ? "{}" : json).apply(); RappelEau.programmer(MainActivity.this);
            if (json != null && !sansMaj(json).equals(sansMaj(avant))) RappelEau.rafraichir(MainActivity.this);   // widget et notification permanente
        }
        /** 🎮 Essai des manettes depuis ⚙️ Réglages, sans séance : connexion, boutons vus, appareils Bluetooth vus. */
        @JavascriptInterface public String manettesTest(boolean marche) {
            if (marche) {
                if (!LienH10.droit(MainActivity.this)) { btDemander(); return "{\"droit\":false}"; }
                ServiceTelecommande.arreter(MainActivity.this);
                if (manTest == null) manTest = new LienManettes(MainActivity.this, new LienManettes.Ecoute() {
                    @Override public void bouton(String nom) { runOnUiThread(() -> { essaiBouton(nom); if (web != null) web.evaluateJavascript("window.manetteAppui && window.manetteAppui(" + Json.texte(nom) + ")", null); }); }
                    @Override public void etatManettesChange() { }
                    @Override public void reconnectee() { runOnUiThread(() -> { try { if (bipTest == null) bipTest = new android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 90); bipTest.startTone(android.media.ToneGenerator.TONE_PROP_ACK, 160); } catch (Exception ignored) {} if (web != null) web.evaluateJavascript("window.manetteAppui && window.manetteAppui('RECO')", null); }); }
                });
                manTest.demarrer();
                return manTest.etatJson();
            }
            if (manTest != null) { manTest.arreter(); manTest = null; }
            return "{}";
        }
        /** 🎙️ Notes vocales dictées avec la télécommande : la page les range, puis la liste est vidée. */
        @JavascriptInterface public String notesVocales() { SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE); String t = p.getString("notesVocales", "[]"); p.edit().putString("notesVocales", "[]").apply(); return t; }
        @JavascriptInterface public void telecommande(boolean marche) { if (marche != ServiceTelecommande.active) ServiceTelecommande.basculer(MainActivity.this); }
        @JavascriptInterface public int teleHeures() { return getSharedPreferences("reglages", MODE_PRIVATE).getInt("teleHeures", 8); }
        @JavascriptInterface public void teleHeuresRegler(int h) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putInt("teleHeures", h).apply(); }
        @JavascriptInterface public boolean telecommandeActive() { return ServiceTelecommande.active; }
        /** 🐞 Rapport de bug : en-tête (appareil, version, autorisations) + journal. */
        @JavascriptInterface public String bugs() {
            String v = ""; try { v = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception ignored) {}
            StringBuilder t = new StringBuilder("🐞 RAPPORT DE BUG — " + new java.text.SimpleDateFormat("dd/MM/yyyy HH:mm", java.util.Locale.FRANCE).format(new java.util.Date()) + "\n");
            t.append("Appli : ").append(getPackageName()).append(" ").append(v).append(" · Android ").append(android.os.Build.VERSION.SDK_INT).append(" · ").append(android.os.Build.MANUFACTURER).append(" ").append(android.os.Build.MODEL).append("\n");
            t.append("Autorisations : micro ").append(checkSelfPermission("android.permission.RECORD_AUDIO") == PackageManager.PERMISSION_GRANTED ? "oui" : "NON")
             .append(" · Bluetooth ").append(LienH10.droit(MainActivity.this) ? "oui" : "NON").append(" · position ").append(ServiceSeance.droitGps(MainActivity.this) ? "oui" : "NON");
            try { android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE); t.append(" · notifications ").append(nm.areNotificationsEnabled() ? "oui" : "NON"); if (android.os.Build.VERSION.SDK_INT >= 34) t.append(" · plein écran ").append(nm.canUseFullScreenIntent() ? "oui" : "NON"); } catch (Exception ignored) {}
            t.append(" · reconnaissance vocale ").append(android.speech.SpeechRecognizer.isRecognitionAvailable(MainActivity.this) ? "oui" : "NON").append("\n\n");
            String j = Bug.lire(MainActivity.this);
            String[] l = j.split("\n"); int d = Math.max(0, l.length - 200);
            t.append("Journal (").append(l.length - d).append(" dernières lignes) :\n");
            for (int i = d; i < l.length; i++) if (!l[i].isEmpty()) t.append(l[i]).append("\n");
            return t.toString();
        }
        @JavascriptInterface public void bugNoter(String source, String texte) { Bug.note(MainActivity.this, source == null ? "Page" : source, texte == null ? "" : texte.length() > 600 ? texte.substring(0, 600) : texte); }
        /** Écran déverrouillé : pour que la note s'ouvre sans toucher l'écran, Android exige « Afficher par-dessus les autres applis ». */
        @JavascriptInterface public boolean dessusOk() { return android.provider.Settings.canDrawOverlays(MainActivity.this); }
        @JavascriptInterface public void dessusDemander() { try { startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION, android.net.Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) {} }
        /** 📞 Bouton B de la télécommande : choisir le contact (sélecteur de contacts d'Android) + autorisations d'appel et de raccrocher. */
        @JavascriptInterface public void contactChoisir() {
            runOnUiThread(() -> {
                java.util.List<String> p = new java.util.ArrayList<>();
                for (String x : new String[] { "android.permission.CALL_PHONE", "android.permission.ANSWER_PHONE_CALLS" }) if (checkSelfPermission(x) != PackageManager.PERMISSION_GRANTED) p.add(x);
                if (!p.isEmpty()) requestPermissions(p.toArray(new String[0]), 44);
                try { startActivityForResult(new Intent(Intent.ACTION_PICK, android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI), CHOIX_CONTACT); } catch (Exception e) { Bug.note(MainActivity.this, "Télécommande", "sélecteur de contacts : " + e); }
            });
        }
        @JavascriptInterface public String contactLire() {
            String c = getSharedPreferences("reglages", MODE_PRIVATE).getString("teleContact", "{}");
            boolean ok = checkSelfPermission("android.permission.CALL_PHONE") == PackageManager.PERMISSION_GRANTED, rac = checkSelfPermission("android.permission.ANSWER_PHONE_CALLS") == PackageManager.PERMISSION_GRANTED;
            return c.length() > 2 ? c.substring(0, c.length() - 1) + ",\"appel\":" + ok + ",\"raccrocher\":" + rac + "}" : "{\"appel\":" + ok + ",\"raccrocher\":" + rac + "}";
        }
        @JavascriptInterface public void noteSeance(String ctx) { runOnUiThread(() -> { try { startActivity(new Intent(MainActivity.this, NoteVocale.class).putExtra("cat", "seance").putExtra("lettre", "ECRAN").putExtra("ctx", ctx == null ? "" : ctx)); } catch (Exception e) { Bug.note(MainActivity.this, "Note vocale", "séance : " + e); } }); }
        @JavascriptInterface public void bugsEffacer() { Bug.effacer(MainActivity.this); }
        @JavascriptInterface public String manettesEtat() { return manTest == null ? "{}" : manTest.etatJson(); }
        @JavascriptInterface public void manettesRegler(String json) { getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("manettes", json).apply(); }
        /** Boissons notées avec la manette pendant la séance : la page les range dans la séance, puis vide la liste. */
        @JavascriptInterface public String manetteEvts() { synchronized (ServiceSeance.class) { SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE); String t = p.getString("manetteEvts", "[]"); p.edit().putString("manetteEvts", "[]").apply(); return t; } }
        @JavascriptInterface public void santeEtat(String json) { RappelEau.prefs(MainActivity.this).edit().putString("sante", json).apply(); }
        /* 📅 Sorties prévues (essai 76) */
        @JavascriptInterface public void sortiesProgrammer(String json) { RappelSortie.programmer(MainActivity.this, json); }
        @JavascriptInterface public String sortiesDictees() { return RappelSortie.dictees(MainActivity.this); }
        /* 🌙 ☀️ Coucher / Réveil (essai 86) */
        @JavascriptInterface public String nuitEtat() { return Nuit.etat(MainActivity.this); }
        @JavascriptInterface public void nuitCoucher() { Nuit.coucher(MainActivity.this, System.currentTimeMillis()); }
        @JavascriptInterface public void nuitReveil() { Nuit.reveil(MainActivity.this, System.currentTimeMillis()); }
        @JavascriptInterface public void nuitMatinFini() { Nuit.matinFini(MainActivity.this, System.currentTimeMillis()); }
        @JavascriptInterface public void nuitAnnulerCoucher() { Nuit.annulerCoucher(MainActivity.this); }
        /* 😴 Sieste (essai 90) */
        @JavascriptInterface public String siesteEtat() { return Sieste.etat(MainActivity.this); }
        @JavascriptInterface public void siesteCommencer() { Sieste.commencer(MainActivity.this, System.currentTimeMillis()); }
        @JavascriptInterface public void siesteAnnuler() { Sieste.annuler(MainActivity.this); }
        @JavascriptInterface public int siesteFinir(int minutes) { int m = Sieste.finir(MainActivity.this, System.currentTimeMillis(), minutes); if (m > 0 && webCarnet != null) runOnUiThread(() -> webCarnet.evaluateJavascript("window.dispatchEvent && window.dispatchEvent(new Event('apk-visible'))", null)); return m; }
        @JavascriptInterface public String santeLire() { return RappelEau.prefs(MainActivity.this).getString("sante", "{}"); }
        @JavascriptInterface public boolean santeNoter(String json) { boolean ok = RappelEau.noter(MainActivity.this, json); if (webCarnet != null) runOnUiThread(() -> webCarnet.evaluateJavascript("window.dispatchEvent && window.dispatchEvent(new Event('apk-visible'))", null)); return ok; }
        /* 🎙️ Dictée de l'alimentation (essai 31) */
        @JavascriptInterface public void favorisVoix(String json) { RappelEau.prefs(MainActivity.this).edit().putString("favorisVoix", json == null ? "{}" : json).apply(); }
        @JavascriptInterface public void dicteeRepas() { runOnUiThread(() -> { try { startActivity(new Intent(MainActivity.this, DicteeRepas.class)); } catch (Exception e) { Bug.note(MainActivity.this, "Dictée repas", "ERREUR ouverture : " + e); } }); }
        @JavascriptInterface public String dicteesRepas() { return RappelEau.prefs(MainActivity.this).getString("dictees", "[]"); }
        @JavascriptInterface public String eauEnAttente() { return RappelEau.prefs(MainActivity.this).getString("attente", "[]"); }
        @JavascriptInterface public void eauVider() { RappelEau.prefs(MainActivity.this).edit().putString("attente", "[]").apply(); }
        /** ⌚ Retire seulement les prises rangées par le carnet (leurs « ts ») : une prise arrivée pendant le rangement, ou un favori pas encore trouvé, reste en attente. */
        @JavascriptInterface public void eauRetirer(String tsJson) {
            synchronized (RappelEau.class) {
                try {
                    org.json.JSONArray faits = new org.json.JSONArray(tsJson), l = new org.json.JSONArray(RappelEau.prefs(MainActivity.this).getString("attente", "[]")), garde = new org.json.JSONArray();
                    java.util.Set<Long> f = new java.util.HashSet<>(); for (int i = 0; i < faits.length(); i++) f.add(faits.optLong(i));
                    for (int i = 0; i < l.length(); i++) { org.json.JSONObject x = l.optJSONObject(i); if (x != null && !f.contains(x.optLong("ts", -1))) garde.put(x); }
                    RappelEau.prefs(MainActivity.this).edit().putString("attente", garde.toString()).apply();
                } catch (Exception ignored) {}
            }
        }
        @JavascriptInterface public String eauReglages() { return RappelEau.reglages(MainActivity.this).toString(); }
        @JavascriptInterface public void eauRegler(String json) { RappelEau.prefs(MainActivity.this).edit().putString("reglages", json == null ? "{}" : json).apply(); RappelEau.programmer(MainActivity.this); RappelEau.rafraichir(MainActivity.this); }
        @JavascriptInterface public String eauTest() {
            // ⏰ Mode alarme : l'écran par-dessus le verrouillage demande l'autorisation « plein écran » (Android 14).
            try {
                android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (RappelEau.reglages(MainActivity.this).optBoolean("alarme", false) && android.os.Build.VERSION.SDK_INT >= 34 && nm != null && !nm.canUseFullScreenIntent()) {
                    startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, android.net.Uri.parse("package:" + getPackageName())));
                    return "Autorise « notifications en plein écran » pour l'appli, puis touche à nouveau Tester.";
                }
            } catch (Exception ignored) {}
            return RappelEau.verifier(MainActivity.this, true);
        }
        @JavascriptInterface public boolean eauNoter(String json) { return RappelEau.noter(MainActivity.this, json); }
        @JavascriptInterface public boolean eauAnnuler(long ts) { return RappelEau.annulerNote(MainActivity.this, ts); }
        @JavascriptInterface public String eauRecup(long debut, long fin) { return RappelEau.recupDemarrer(MainActivity.this, debut, fin); }
        @JavascriptInterface public String eauVerifier() { return RappelEau.verifier(MainActivity.this, false); }
        @JavascriptInterface public void eauPermanente(boolean oui) { ServiceEau.choisir(MainActivity.this, oui); }

        @JavascriptInterface public void parler(String t) {
            if (voixPrete) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "c");
        }

        @JavascriptInterface public void vibrer(long ms) {
            try {
                Vibrator vb = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (vb == null) return;
                if (Build.VERSION.SDK_INT >= 26) vb.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                else vb.vibrate(ms);
            } catch (Exception ignored) {}
        }
    }

    // ---------- Retours d'Android ----------

    /** Le fichier choisi en entier s'il commence comme un fichier .fit de montre (« .FIT » aux octets 8 à 11), sinon null. 20 Mo au plus. */
    private byte[] lireFit(Uri u) throws IOException {
        try (InputStream in = getContentResolver().openInputStream(u)) {
            if (in == null) throw new IOException("Impossible d'ouvrir ce fichier.");
            ByteArrayOutputStream tout = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            int n;
            boolean vu = false;
            while ((n = in.read(b)) > 0) {
                tout.write(b, 0, n);
                if (!vu && tout.size() >= 12) {
                    byte[] t = tout.toByteArray();
                    if (t[8] != '.' || t[9] != 'F' || t[10] != 'I' || t[11] != 'T') return null;
                    vu = true;
                }
                if (tout.size() > 20 * 1024 * 1024) throw new IOException("Fichier .fit trop gros (plus de 20 Mo).");
            }
            byte[] t = tout.toByteArray();
            return t.length >= 12 && t[8] == '.' && t[9] == 'F' && t[10] == 'I' && t[11] == 'T' ? t : null;
        }
    }

    private String nomDuFichier(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String n = c.getString(0);
                if (n != null) return n;
            }
        } catch (Exception ignored) {}
        return "";
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        if (code == CHOIX_CONTACT) {
            if (res == RESULT_OK && data != null && data.getData() != null) {
                try (android.database.Cursor c = getContentResolver().query(data.getData(), new String[] { android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME, android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER }, null, null, null)) {
                    if (c != null && c.moveToFirst()) {
                        String nom = c.getString(0), num = c.getString(1);
                        getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("teleContact", new org.json.JSONObject().put("nom", nom).put("num", num).toString()).apply();
                        Bug.note(this, "Télécommande", "contact du bouton B : " + nom);
                    }
                } catch (Exception e) { Bug.note(this, "Télécommande", "choix du contact : erreur " + e); }
            }
            js("window.surContact && window.surContact()");
            return;
        }
        if (code == PHOTO_ETIQUETTE || code == GALERIE_ETIQUETTE) {
            Uri u = code == PHOTO_ETIQUETTE ? photoEtiquette : (data != null ? data.getData() : null);
            if (res != RESULT_OK || u == null) { etiquetteFin(Etiquette.annule()); return; }
            Bug.note(this, "Étiquette", butPhoto + " : photo reçue, lecture…");
            if ("code".equals(butPhoto)) Etiquette.lireCode(this, u, json -> etiquetteFin(json));
            else Etiquette.lire(this, u, json -> etiquetteFin(json));
            return;
        }
        if (code == CHOIX_BASE_OFF) {
            Uri u = data != null ? data.getData() : null;
            if (res != RESULT_OK || u == null) { offFin("import", OffBase.erreur("annulé")); return; }
            OffBase.importer(this, u, (id, json) -> offFin(id, json));
            return;
        }
        if (code == CHOIX_CARNET) {
            ValueCallback<Uri[]> cb = choixCarnet; choixCarnet = null;
            if (cb != null) cb.onReceiveValue(res == RESULT_OK && data != null && data.getData() != null ? new Uri[] { data.getData() } : null);
            return;
        }
        if (code == CHOIX_PARCOURS) {
            if (res != RESULT_OK || data == null || data.getData() == null) return;
            final Uri u = data.getData();
            Bug.note(this, "Parcours", "fichier choisi : " + nomDuFichier(u));
            js("window.toast && toast('🗺️ Lecture du parcours…', 2000)");
            new Thread(() -> {
                try (InputStream in = getContentResolver().openInputStream(u)) {
                    if (in == null) throw new IOException("Impossible d'ouvrir ce fichier.");
                    ByteArrayOutputStream tout = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
                    while ((n = in.read(b)) > 0) { tout.write(b, 0, n); if (tout.size() > 30 * 1024 * 1024) throw new IOException("Fichier trop gros (plus de 30 Mo)."); }
                    if (!ecrireFichier(new File(dossier, "import-parcours.txt"), android.util.Base64.encodeToString(tout.toByteArray(), android.util.Base64.NO_WRAP))) throw new IOException("Le téléphone a refusé d'écrire le fichier.");
                    Bug.note(this, "Parcours", "fichier lu : " + tout.size() + " octets");
                    js("window.surParcours && window.surParcours(true, " + JSONObject.quote(nomDuFichier(u)) + ")");
                } catch (Throwable e) {
                    Bug.note(this, "Parcours", "lecture impossible : " + e);
                    js("window.surParcours && window.surParcours(false, " + JSONObject.quote(e instanceof IOException && e.getMessage() != null ? e.getMessage() : "Lecture impossible.") + ")");
                }
            }).start();
            return;
        }
        if (code == CHOIX_FICHIER) {
            if (res != RESULT_OK || data == null || data.getData() == null) return;      // choix annulé : rien à faire
            final Uri u = data.getData();
            js("window.surLecture && window.surLecture()");
            new Thread(() -> {
                try {
                    byte[] fit = lireFit(u);                                    // sortie de montre (.fit) : la page la lit elle-même
                    if (fit != null) {
                        if (!ecrireFichier(new File(dossier, "import-fit.txt"), android.util.Base64.encodeToString(fit, android.util.Base64.NO_WRAP))) throw new IOException("Le téléphone a refusé d'écrire le fichier.");
                        js("window.surFit && window.surFit(true, " + JSONObject.quote(nomDuFichier(u)) + ")");
                        return;
                    }
                    LecteurHub.preparer(() -> getContentResolver().openInputStream(u), new File(dossier, "import.json"));
                    js("window.surFichier && window.surFichier(true, " + JSONObject.quote(nomDuFichier(u)) + ")");
                } catch (Throwable e) {
                    String m = e instanceof IOException && e.getMessage() != null ? e.getMessage() : "Lecture impossible : fichier trop gros ou illisible.";
                    js("window.surFichier && window.surFichier(false, " + JSONObject.quote(m) + ")");
                }
            }).start();
            return;
        }
        super.onActivityResult(code, res, data);
    }

    /** Rend le texte lu au carnet (page à part du Journal). */
    private void etiquetteFin(String json) {
        runOnUiThread(() -> {
            String f = "code".equals(butPhoto) ? "codeRetour" : "ticket".equals(butPhoto) ? "ticketRetour" : "etiquetteRetour";
            try { if (webCarnet != null) webCarnet.evaluateJavascript("window." + f + " && window." + f + "(" + JSONObject.quote(json) + ")", null); }
            catch (Exception ignored) {}
        });
    }

    /** 🛒 Réponse de la base Open Food Facts au carnet. */
    private void offFin(String id, String json) {
        runOnUiThread(() -> {
            try { if (webCarnet != null) webCarnet.evaluateJavascript("window.offRetour && window.offRetour(" + JSONObject.quote(id) + "," + JSONObject.quote(json) + ")", null); }
            catch (Exception ignored) {}
        });
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] resultats) {
        super.onRequestPermissionsResult(code, permissions, resultats);
        if (code == DEMANDE_NOTIF || code == DEMANDE_BLUETOOTH || code == DEMANDE_GPS) js("window.surReprise && window.surReprise()");
        if (code == DEMANDE_SANTE) js("window.scDroitsFin && window.scDroitsFin()");
    }

    @Override
    protected void onResume() {
        super.onResume();
        visible = true;
        ServiceSeance s = ServiceSeance.actif;
        if (s != null) s.ecranRevenu();
        js("window.surReprise && window.surReprise()");
    }

    @Override
    protected void onPause() {
        visible = false;
        super.onPause();
    }

    /** Bouton Retour : la page ferme d'abord ce qui est ouvert ; quand il n'y a plus rien, l'appli passe en arrière-plan. */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if ("carnet".equals(i.getStringExtra("page"))) montrerCarnet();
        corosRetourNavigateur(i);
        if (reveilNotif(i)) { montrerJournal(); js("window.matinOuvrir && window.matinOuvrir()"); }
    }

    /** ☀️ Réveil touché dans la notification de la nuit (essai 86) : réveil noté à cette seconde ; la page lance l'enchaînement du matin. */
    private boolean reveilNotif(Intent i) {
        if (i == null || !Nuit.ACTION_REVEIL.equals(i.getAction())) return false;
        i.setAction(null);
        long now = System.currentTimeMillis();
        if (Nuit.enCours(this, now)) Nuit.reveil(this, now);
        return true;
    }

    /** ⌚ Retour de la page de connexion COROS (adresse « <id de l'appli>:/coros?code=… »). */
    private void corosRetourNavigateur(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (!Coros.estRetour(this, u)) return;
        i.setData(null);
        montrerJournal();
        js("window.corosEtape && window.corosEtape(true," + Json.texte("{\"etape\":\"retour\"}") + ")");
        Coros.retour(this, u);
    }

    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        if (carnetVisible()) { montrerJournal(); return; }
        web.evaluateJavascript("(window.surRetour ? window.surRetour() : false)", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
    }

    @Override
    protected void onDestroy() {
        try { if (manTest != null) manTest.arreter(); } catch (Exception ignored) {}
        try { if (voixTest != null) voixTest.shutdown(); if (bipTest != null) bipTest.release(); } catch (Exception ignored) {}
        if (voix != null) voix.shutdown();
        try { if (son != null) son.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }
}
