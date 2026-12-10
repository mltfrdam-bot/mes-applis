package fr.mesapplis.dwg;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.Manifest;
import android.content.pm.PackageManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.ArrayList;
import java.util.Locale;

import androidx.documentfile.provider.DocumentFile;
import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Appli « Plans DWG » : affiche la page du Lecteur DWG chantier rangée dans l'APK (assets/www),
 * ou sa dernière mise à jour installée depuis l'appli (dossier interne « maj »).
 * Aucun accès à internet. Les plans et réglages restent dans le téléphone.
 */
public class MainActivity extends Activity {
    private static final int CHOIX_FICHIER = 41;
    private static final int CHOIX_DOSSIER = 42;
    private static final int CREER_FICHIER = 43;
    private static final int PERM_MICRO = 44;
    private static final String HOTE = "https://appassets.androidplatform.net";
    private static final String MARQUE = "content=\"lecteur-dwg-chantier\"";

    private WebView web;
    private ValueCallback<Uri[]> rappelFichier;
    private File dossierMaj, dossierPrec;
    private volatile String fichierNom = null;
    private volatile String fichierB64 = null;
    // Photos : dossier et nom préparés par la page avant d'ouvrir l'appareil photo
    private volatile String photoDossier = null, photoNom = null;
    private Uri photoCamera = null;            // entrée créée pour l'appareil photo
    private volatile String photoPrise = "";   // rendue à la page si la photo vient de l'appareil photo
    // Dictée vocale (reconnaissance d'Android) et relecture à voix haute
    private SpeechRecognizer reco = null;
    private TextToSpeech voix = null;
    private boolean voixPrete = false;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        dossierMaj = new File(getFilesDir(), "maj");
        dossierPrec = new File(getFilesDir(), "precedente");
        verifierVersionApk();

        final WebViewAssetLoader chargeur = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/maj/", new WebViewAssetLoader.InternalStoragePathHandler(this, dossierMaj))
                .build();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return chargeur.shouldInterceptRequest(r.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (rappelFichier != null) rappelFichier.onReceiveValue(null);
                rappelFichier = cb;
                boolean image = false;
                String[] acc = p.getAcceptTypes();
                if (acc != null) for (String a : acc) if (a != null && a.startsWith("image")) image = true;
                photoCamera = null; photoPrise = "";
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(image ? "image/*" : "*/*");
                if (image) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                Intent ch = Intent.createChooser(i, image ? "Photo : appareil photo ou galerie" : "Choisir un fichier");
                if (image) {
                    try {
                        photoCamera = nouvelleImage(photoDossier == null ? "Photos" : photoDossier,
                                photoNom == null ? ("photo_" + System.currentTimeMillis() + ".jpg") : photoNom);
                        if (photoCamera != null) {
                            Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                            cam.putExtra(MediaStore.EXTRA_OUTPUT, photoCamera);
                            cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{ cam });
                        }
                    } catch (Exception ignored) { photoCamera = null; }
                }
                try { startActivityForResult(ch, CHOIX_FICHIER); }
                catch (Exception e) { rappelFichier = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Pont(), "AndroidApp");

        lireIntention(getIntent());
        setContentView(web);
        web.loadUrl(urlDepart());
    }

    private String urlDepart() {
        return new File(dossierMaj, "index.html").exists()
                ? HOTE + "/maj/index.html"
                : HOTE + "/assets/www/index.html";
    }

    /** Crée une image vide dans « Images / Plans DWG / <dossier> » (galerie du téléphone). */
    private Uri nouvelleImage(String dossier, String nom) {
        if (Build.VERSION.SDK_INT < 29) return null;
        ContentValues cv = new ContentValues();
        cv.put(MediaStore.Images.Media.DISPLAY_NAME, nom);
        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Plans DWG/" + dossier);
        return getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
    }

    /** Une nouvelle APK installée remplace les mises à jour faites depuis l'appli (elle contient la dernière page). */
    private void verifierVersionApk() {
        SharedPreferences p = getSharedPreferences("reglages", MODE_PRIVATE);
        int actuelle = versionCode();
        if (p.getInt("versionApk", -1) != actuelle) {
            supprimer(dossierMaj);
            supprimer(dossierPrec);
            p.edit().putInt("versionApk", actuelle).apply();
        }
    }

    private int versionCode() {
        try {
            android.content.pm.PackageInfo i = getPackageManager().getPackageInfo(getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? (int) i.getLongVersionCode() : i.versionCode;
        } catch (Exception e) { return 0; }
    }

    private static void supprimer(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.listFiles();
        if (l != null) for (File c : l) supprimer(c);
        f.delete();
    }

    /** Plan reçu par « Ouvrir avec… » ou « Partager » */
    private void lireIntention(Intent it) {
        if (it == null) return;
        Uri u = null;
        if (Intent.ACTION_VIEW.equals(it.getAction())) u = it.getData();
        else if (Intent.ACTION_SEND.equals(it.getAction())) u = it.getParcelableExtra(Intent.EXTRA_STREAM);
        if (u == null) return;
        String nom = "plan.dwg";
        try (Cursor c = getContentResolver().query(u, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (i >= 0 && c.getString(i) != null) nom = c.getString(i);
            }
        } catch (Exception ignored) {
            String d = u.getLastPathSegment();
            if (d != null) nom = d;
        }
        try (InputStream in = getContentResolver().openInputStream(u)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] t = new byte[65536]; int n;
            while ((n = in.read(t)) > 0) o.write(t, 0, n);
            fichierB64 = Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
            fichierNom = nom;
        } catch (Exception e) {
            Toast.makeText(this, "Impossible de lire ce fichier : " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
        it.setAction(Intent.ACTION_MAIN); // ne pas le rouvrir en revenant dans l'appli
    }

    @Override
    protected void onNewIntent(Intent it) {
        super.onNewIntent(it);
        lireIntention(it);
        if (fichierNom != null && web != null)
            web.evaluateJavascript("window.ouvrirFichierAppli && window.ouvrirFichierAppli()", null);
    }

    /** Fonctions appelées depuis la page */
    class Pont {
        @JavascriptInterface public boolean estAppli() { return true; }

        // Dictée vocale : la page reçoit window.dicteeEvt('pret'|'partiel'|'final'|'erreur'|'fin'|'luFin', texte)
        @JavascriptInterface public boolean dicteeDispo() { return true; }
        @JavascriptInterface public void dicteeDemarrer() { runOnUiThread(MainActivity.this::lancerDictee); }
        @JavascriptInterface public void dicteeArreter() { runOnUiThread(MainActivity.this::arreterDictee); }
        @JavascriptInterface public void parler(String t) { runOnUiThread(() -> parlerTexte(t)); }
        @JavascriptInterface public void arreterParole() { runOnUiThread(() -> { if (voix != null) voix.stop(); }); }

        @JavascriptInterface public String versionApk() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
            catch (Exception e) { return "?"; }
        }

        @JavascriptInterface public boolean surMiseAJour() { return new File(dossierMaj, "index.html").exists(); }

        @JavascriptInterface public boolean aVersionPrecedente() {
            return new File(dossierPrec, "index.html").exists() || new File(dossierPrec, "apk").exists();
        }

        /** Installe la page reçue ; l'ancienne est gardée pour pouvoir y revenir. */
        @JavascriptInterface public String installerMiseAJour(String html) {
            if (html == null || !html.contains(MARQUE)) return "Ce fichier n'est pas une mise à jour du Lecteur DWG chantier.";
            try {
                File tmp = new File(getFilesDir(), "maj-nouvelle.html");
                try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(html.getBytes(StandardCharsets.UTF_8)); }
                supprimer(dossierPrec);
                dossierPrec.mkdirs();
                File actuelle = new File(dossierMaj, "index.html");
                if (actuelle.exists()) { if (!actuelle.renameTo(new File(dossierPrec, "index.html"))) return "Échec de la copie de sauvegarde."; }
                else new File(dossierPrec, "apk").createNewFile(); // la précédente = celle d'origine de l'APK
                dossierMaj.mkdirs();
                if (!tmp.renameTo(new File(dossierMaj, "index.html"))) return "Échec de l'installation.";
                return "ok";
            } catch (Exception e) { return "Erreur : " + e.getMessage(); }
        }

        /** Revient à la version d'avant la dernière mise à jour (et inversement). */
        @JavascriptInterface public String versionPrecedente() {
            try {
                File prec = new File(dossierPrec, "index.html"), actu = new File(dossierMaj, "index.html");
                File echange = new File(getFilesDir(), "echange");
                supprimer(echange); echange.mkdirs();
                if (actu.exists()) actu.renameTo(new File(echange, "index.html")); else new File(echange, "apk").createNewFile();
                supprimer(dossierMaj);
                if (prec.exists()) { dossierMaj.mkdirs(); prec.renameTo(new File(dossierMaj, "index.html")); }
                else if (!new File(dossierPrec, "apk").exists()) { return "Aucune version précédente."; }
                supprimer(dossierPrec);
                echange.renameTo(dossierPrec);
                return "ok";
            } catch (Exception e) { return "Erreur : " + e.getMessage(); }
        }

        @JavascriptInterface public void recharger() { runOnUiThread(() -> web.loadUrl(urlDepart())); }

        @JavascriptInterface public String nomFichierEnAttente() { return fichierNom == null ? "" : fichierNom; }

        @JavascriptInterface public String prendreFichierEnAttente() {
            String r = fichierB64; fichierB64 = null; fichierNom = null; return r == null ? "" : r;
        }

        /** Ouvre le sélecteur de dossier d'Android (clé USB, téléphone, tablette…). Réponse : window.dossierChoisi(nom). */
        @JavascriptInterface public void choisirDossier() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                try { startActivityForResult(i, CHOIX_DOSSIER); }
                catch (Exception e) { repondreDossier(""); }
            });
        }

        /** « Enregistrer sous » : Android demande le nom et l'emplacement. Réponse : window.fichierCree(uri, nom) ("" si annulé). */
        @JavascriptInterface public void creerFichier(String nomPropose) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/octet-stream");
                i.putExtra(Intent.EXTRA_TITLE, nomPropose);
                try { startActivityForResult(i, CREER_FICHIER); }
                catch (Exception e) { repondreFichier("", ""); }
            });
        }

        /** Écrit (remplace) le contenu d'un fichier déjà choisi. "ok", "absent" (fichier introuvable / clé débranchée) ou un message. */
        @JavascriptInterface public String ecrireUri(String uri, String contenu) {
            try {
                Uri u = Uri.parse(uri);
                OutputStream o;
                try { o = getContentResolver().openOutputStream(u, "wt"); }
                catch (Exception e) { o = getContentResolver().openOutputStream(u, "w"); }
                if (o == null) return "absent";
                try (OutputStream os = o) { os.write(contenu.getBytes(StandardCharsets.UTF_8)); }
                return "ok";
            } catch (SecurityException e) {
                return "absent";
            } catch (java.io.FileNotFoundException e) {
                return "absent";
            } catch (Exception e) {
                return "erreur : " + e.getMessage();
            }
        }

        /** Nom affiché d'un fichier choisi. */
        @JavascriptInterface public String nomUri(String uri) { return nomAffiche(Uri.parse(uri)); }

        /** Nom lisible du dossier d'export retenu, ou "" s'il n'y en a pas. */
        @JavascriptInterface public String nomDossier() { return nomLisibleDossier(); }

        /** Écrit (ou remplace) un fichier texte dans le dossier retenu. "ok", "absent" (pas de dossier / clé débranchée) ou un message d'erreur. */
        @JavascriptInterface public String ecrireDansDossier(String nom, String contenu) {
            String u = getSharedPreferences("reglages", MODE_PRIVATE).getString("dossier", null);
            if (u == null) return "absent";
            try {
                DocumentFile d = DocumentFile.fromTreeUri(MainActivity.this, Uri.parse(u));
                if (d == null || !d.exists() || !d.canWrite()) return "absent";
                DocumentFile f = d.findFile(nom);
                if (f == null) f = d.createFile("application/octet-stream", nom);
                if (f == null) return "création du fichier impossible";
                OutputStream o;
                try { o = getContentResolver().openOutputStream(f.getUri(), "wt"); }
                catch (Exception e) { o = getContentResolver().openOutputStream(f.getUri(), "w"); }
                if (o == null) return "écriture impossible";
                try (OutputStream os = o) { os.write(contenu.getBytes(StandardCharsets.UTF_8)); }
                return "ok";
            } catch (SecurityException e) {
                return "absent";
            } catch (Exception e) {
                String m = e.getMessage();
                return (m != null && (m.contains("No such") || m.contains("not found") || m.contains("ENOENT"))) ? "absent" : "erreur : " + m;
            }
        }

        /** Prépare le dossier (ex. « Tétra ») et le nom de la prochaine photo prise avec l'appareil photo. */
        @JavascriptInterface public void preparerPhoto(String dossier, String nom) { photoDossier = dossier; photoNom = nom; }

        /** Après un choix de photo : l'adresse de la photo prise avec l'appareil photo ("" si elle vient de la galerie). Une seule fois. */
        @JavascriptInterface public String dernierePhotoCamera() { String u = photoPrise; photoPrise = ""; return u; }

        /** Écrit un fichier binaire (base64). Images → « Images / Plans DWG / dossier », autres → « Documents / Plans DWG / dossier ».
         *  Rend l'adresse du fichier, ou "" en cas d'échec. */
        @JavascriptInterface public String ecrireB64(String dossier, String nom, String type, String b64) {
            if (Build.VERSION.SDK_INT < 29) return "";
            try {
                byte[] octets = Base64.decode(b64, Base64.DEFAULT);
                boolean img = type != null && type.startsWith("image");
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.MediaColumns.DISPLAY_NAME, nom);
                cv.put(MediaStore.MediaColumns.MIME_TYPE, type == null || type.isEmpty() ? "application/octet-stream" : type);
                cv.put(MediaStore.MediaColumns.RELATIVE_PATH, (img ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOCUMENTS) + "/Plans DWG/" + dossier);
                Uri base = img ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Files.getContentUri("external");
                Uri u = getContentResolver().insert(base, cv);
                if (u == null) return "";
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(octets); }
                return u.toString();
            } catch (Exception e) { return ""; }
        }

        /** Lit un fichier (photo, rapport) et le rend en base64 ("" si introuvable). */
        @JavascriptInterface public String lireB64(String uri) {
            try (InputStream in = getContentResolver().openInputStream(Uri.parse(uri))) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] t = new byte[65536]; int n;
                while ((n = in.read(t)) > 0) o.write(t, 0, n);
                return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }

        /** Ouvre le partage Android (Messages, WhatsApp, mail…) pour un fichier écrit par l'appli. */
        @JavascriptInterface public String partager(String uri, String type, String titre) {
            try {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(type == null || type.isEmpty() ? "application/pdf" : type);
                i.putExtra(Intent.EXTRA_STREAM, Uri.parse(uri));
                if (titre != null && !titre.isEmpty()) i.putExtra(Intent.EXTRA_SUBJECT, titre);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, "Envoyer le rapport")); } catch (Exception ignored) {} });
                return "ok";
            } catch (Exception e) { return "erreur : " + e.getMessage(); }
        }

        /** Ouvre un fichier (ex. le PDF du rapport) avec l'appli du téléphone prévue pour. */
        @JavascriptInterface public String ouvrirUri(String uri, String type) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(Uri.parse(uri), type == null || type.isEmpty() ? "application/pdf" : type);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> { try { startActivity(i); } catch (Exception ignored) {} });
                return "ok";
            } catch (Exception e) { return "erreur : " + e.getMessage(); }
        }

        /** Enregistre un fichier texte dans « Téléchargements » (servira pour l'export TS11). */
        @JavascriptInterface public String enregistrer(String nom, String contenu, String type) {
            byte[] octets = contenu.getBytes(StandardCharsets.UTF_8);
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.DISPLAY_NAME, nom);
                    cv.put(MediaStore.Downloads.MIME_TYPE, type == null || type.isEmpty() ? "application/octet-stream" : type);
                    cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    if (u == null) return "";
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(octets); }
                } else {
                    File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (!d.exists()) d.mkdirs();
                    try (FileOutputStream o = new FileOutputStream(new File(d, nom))) { o.write(octets); }
                }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Enregistré dans Téléchargements : " + nom, Toast.LENGTH_LONG).show());
                return "Téléchargements/" + nom;
            } catch (Exception e) {
                return "";
            }
        }
    }

    private String nomLisibleDossier() {
        String u = getSharedPreferences("reglages", MODE_PRIVATE).getString("dossier", null);
        if (u == null) return "";
        try {
            String id = DocumentsContract.getTreeDocumentId(Uri.parse(u)); // ex. "primary:Download/TS11" ou "1A2B-3C4D:DATA"
            int p = id.indexOf(':');
            String vol = p > 0 ? id.substring(0, p) : id, chemin = p > 0 ? id.substring(p + 1) : "";
            String app = "primary".equals(vol) ? "Mémoire interne" : "Clé USB / carte";
            return app + (chemin.isEmpty() ? "" : " › " + chemin.replace("/", " › "));
        } catch (Exception e) { return "dossier choisi"; }
    }

    private String nomAffiche(Uri u) {
        try (Cursor c = getContentResolver().query(u, null, null, null, null)) {
            if (c != null && c.moveToFirst()) { int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); if (i >= 0 && c.getString(i) != null) return c.getString(i); }
        } catch (Exception ignored) {}
        String d = u.getLastPathSegment(); return d == null ? "fichier" : d;
    }

    private void repondreFichier(String uri, String nom) {
        String js = "window.fichierCree && window.fichierCree(" + org.json.JSONObject.quote(uri) + "," + org.json.JSONObject.quote(nom) + ")";
        if (web != null) web.evaluateJavascript(js, null);
    }

    private void repondreDossier(String nom) {
        String js = "window.dossierChoisi && window.dossierChoisi(" + org.json.JSONObject.quote(nom) + ")";
        if (web != null) web.evaluateJavascript(js, null);
    }

    /** Envoie un événement de dictée à la page : window.dicteeEvt(type, texte) */
    private void evtDictee(String type, String texte) {
        final String js = "window.dicteeEvt && window.dicteeEvt(" + org.json.JSONObject.quote(type) + "," + org.json.JSONObject.quote(texte == null ? "" : texte) + ")";
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private void lancerDictee() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{ Manifest.permission.RECORD_AUDIO }, PERM_MICRO); return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { evtDictee("erreur", "indispo"); evtDictee("fin", ""); return; }
        if (reco == null) {
            reco = SpeechRecognizer.createSpeechRecognizer(this);
            reco.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle p) { evtDictee("pret", ""); }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float v) {}
                @Override public void onBufferReceived(byte[] b) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onEvent(int t, Bundle p) {}
                @Override public void onError(int e) {
                    String k;
                    switch (e) {
                        case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: k = "no-speech"; break;
                        case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: case SpeechRecognizer.ERROR_SERVER: k = "network"; break;
                        case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: k = "not-allowed"; break;
                        case 12: case 13: k = "langue"; break; // langue non prise en charge / non téléchargée
                        case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: case SpeechRecognizer.ERROR_CLIENT: k = "aborted"; break;
                        default: k = "code " + e;
                    }
                    evtDictee("erreur", k); evtDictee("fin", "");
                }
                @Override public void onPartialResults(Bundle r) {
                    ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (l != null && !l.isEmpty()) evtDictee("partiel", l.get(0));
                }
                @Override public void onResults(Bundle r) {
                    ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    evtDictee("final", l != null && !l.isEmpty() ? l.get(0) : ""); evtDictee("fin", "");
                }
            });
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fr-FR");
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        // laisser parler : fin de phrase après ~2 s de silence
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        try { reco.startListening(i); } catch (Exception e) { evtDictee("erreur", "aborted"); evtDictee("fin", ""); }
    }

    private void arreterDictee() {
        if (reco != null) { try { reco.cancel(); } catch (Exception ignored) {} }
    }

    private void parlerTexte(String t) {
        if (voix == null) {
            voix = new TextToSpeech(this, st -> {
                voixPrete = st == TextToSpeech.SUCCESS;
                if (voixPrete) {
                    voix.setLanguage(Locale.FRANCE);
                    voix.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) {}
                        @Override public void onDone(String id) { evtDictee("luFin", ""); }
                        @Override public void onError(String id) { evtDictee("luFin", ""); }
                    });
                    voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "lu");
                } else evtDictee("luFin", "");
            });
            return;
        }
        if (!voixPrete) { evtDictee("luFin", ""); return; }
        voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "lu");
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == PERM_MICRO) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) lancerDictee();
            else { evtDictee("erreur", "not-allowed"); evtDictee("fin", ""); }
            return;
        }
        super.onRequestPermissionsResult(code, perms, res);
    }

    @Override
    protected void onDestroy() {
        if (reco != null) { try { reco.destroy(); } catch (Exception ignored) {} reco = null; }
        if (voix != null) { try { voix.shutdown(); } catch (Exception ignored) {} voix = null; }
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        if (code == CREER_FICHIER) {
            if (res == RESULT_OK && data != null && data.getData() != null) {
                Uri u = data.getData();
                try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
                catch (Exception ignored) {}
                repondreFichier(u.toString(), nomAffiche(u));
            } else repondreFichier("", "");
            return;
        }
        if (code == CHOIX_DOSSIER) {
            if (res == RESULT_OK && data != null && data.getData() != null) {
                Uri u = data.getData();
                try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
                catch (Exception ignored) {}
                getSharedPreferences("reglages", MODE_PRIVATE).edit().putString("dossier", u.toString()).apply();
                repondreDossier(nomLisibleDossier());
            } else repondreDossier("");
            return;
        }
        if (code == CHOIX_FICHIER && rappelFichier != null) {
            Uri[] r = null;
            if (res == RESULT_OK && data != null && data.getClipData() != null && data.getClipData().getItemCount() > 0) {
                int n = data.getClipData().getItemCount(); r = new Uri[n];
                for (int k = 0; k < n; k++) r[k] = data.getClipData().getItemAt(k).getUri();
            } else if (res == RESULT_OK && data != null && data.getData() != null) r = new Uri[]{ data.getData() };
            // Rien de choisi dans la galerie mais « OK » : la photo vient de l'appareil photo
            if (r == null && res == RESULT_OK && photoCamera != null) { r = new Uri[]{ photoCamera }; photoPrise = photoCamera.toString(); }
            else if (photoCamera != null) { try { getContentResolver().delete(photoCamera, null, null); } catch (Exception ignored) {} }
            photoCamera = null; photoDossier = null; photoNom = null;
            rappelFichier.onReceiveValue(r);
            rappelFichier = null;
            return;
        }
        super.onActivityResult(code, res, data);
    }

    /** Retour : l'appli passe en arrière-plan sans se fermer (on retrouve le plan tel quel). */
    @Override public void onBackPressed() { moveTaskToBack(true); }
}
