package fr.mesapplis.pod2;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.text.SimpleDateFormat;
import java.util.*;

/** 👟 Écoute le COROS Pod 2. Seuls ordres envoyés : ceux de Mesures.REVEIL (relevés d'une montre COROS) et l'ordre d'entretien. */
@android.annotation.SuppressLint({"MissingPermission", "SetTextI18n"})
public class MainActivity extends Activity {
    private static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final String[] DROITS = {Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT};
    private static final UUID SERVICE = UUID.fromString("75f50001-e97c-43f9-9a1d-bd83438f6b99"),
            ECOUTE = UUID.fromString("75f50002-e97c-43f9-9a1d-bd83438f6b99"), ORDRES = UUID.fromString("75f50003-e97c-43f9-9a1d-bd83438f6b99");
    private static final String DEMARRER = "2. ▶ Réveiller le Pod et démarrer (7 min)";
    private static final int JOURNAL_MAX = 3_000_000;

    private static final class Vu { BluetoothDevice app; String nom; int rssi; String pub1 = "", pub2 = ""; int nPub, nDiff; }
    private interface Op { boolean lancer(BluetoothGatt g); }

    private final Handler h = new Handler(Looper.getMainLooper());
    private final Map<String, Vu> vus = new LinkedHashMap<>();
    private final StringBuilder journal = new StringBuilder(), etapesTxt = new StringBuilder(), canaux = new StringBuilder();
    private final Map<String, String> lectures = new LinkedHashMap<>(), refus = new LinkedHashMap<>();
    private final ArrayDeque<Op> file = new ArrayDeque<>();
    private final List<BluetoothGattCharacteristic> lisibles = new ArrayList<>();
    private Mesures mesures = new Mesures();
    private BluetoothAdapter bt;
    private ScanCallback scan;
    private BluetoothGatt gatt;
    private Vu pod;
    private boolean connecte, tous, occupe, pret, fermer;
    private int etape, essais, coupures, abonnes;
    private long finEtape;
    private TextView etat, chrono, direct, apercu;
    private LinearLayout liste;
    private Button bChercher, bTest, bTous, bPasser;
    private LinearLayout comptes;
    private Reps reps = new Reps();
    private long debutEtape;
    private final Handler bips = new Handler(Looper.getMainLooper());
    private android.media.ToneGenerator son;
    private final StringBuilder echanges = new StringBuilder();
    private boolean reveil;            // réveil en cours
    private int numero, nEchanges, nEntretien;
    private TextToSpeech voix;
    private boolean voixPrete;

    // ---------- Écran ----------
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        BluetoothManager m = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        bt = m == null ? null : m.getAdapter();
        voix = new TextToSpeech(this, s -> { if (s == TextToSpeech.SUCCESS) { voix.setLanguage(Locale.FRANCE); voixPrete = true; } });

        LinearLayout r = new LinearLayout(this);
        r.setOrientation(LinearLayout.VERTICAL);
        int p = dp(14); r.setPadding(p, p, p, dp(40));
        texte(r, "👟 Essai Pod 2 — n° 3 · répétitions", 24, true);
        texte(r, "Éteins la montre COROS ou laisse-la loin, et ferme l'appli COROS : sinon elles gardent le Pod pour elles. "
                + "Accroche le Pod au milieu du tee-shirt, bien serré, et secoue-le pour le réveiller. "
                + "La voix te guide : mets le volume assez fort. Moins de 10, ou exercice sauté : pas grave, tu corriges à la fin.", 15, false);
        etat = texte(r, "Prêt.", 17, true);
        etat.setTextColor(Color.rgb(13, 71, 161));
        bChercher = bouton(r, "1. 🔍 Chercher le Pod", v -> chercher());
        liste = new LinearLayout(this); liste.setOrientation(LinearLayout.VERTICAL); r.addView(liste);
        bTous = bouton(r, "Voir tous les appareils", v -> { tous = !tous; afficherListe(); });
        bTous.setVisibility(View.GONE);
        bTest = bouton(r, DEMARRER, v -> { if (etape == 0) reveiller(); else finTest("arrêté avant la fin"); });
        bTest.setEnabled(false);
        bPasser = bouton(r, "", v -> passer());
        bPasser.setVisibility(View.GONE);
        chrono = texte(r, "", 26, true);
        comptes = new LinearLayout(this); comptes.setOrientation(LinearLayout.VERTICAL); r.addView(comptes);
        direct = texte(r, "", 16, false);
        bouton(r, "3. 📋 Copier pour Claude", v -> copier());
        bouton(r, "💾 Journal complet (si Claude le demande)", v -> {
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain")
                    .putExtra(Intent.EXTRA_TITLE, "pod2-journal.txt");
            try { startActivityForResult(i, 2); } catch (Exception e) { dire("Enregistrement impossible : " + e.getMessage()); }
        });
        apercu = texte(r, "", 12, false);
        apercu.setTextIsSelectable(true);
        ScrollView s = new ScrollView(this); s.setBackgroundColor(Color.WHITE); s.setFitsSystemWindows(true); s.addView(r);
        setContentView(s);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        try { son = new android.media.ToneGenerator(android.media.AudioManager.STREAM_MUSIC, 90); } catch (RuntimeException e) { noter("Bips impossibles : " + e.getMessage()); }
        if (!droits()) requestPermissions(DROITS, 1);
        h.post(battement);
    }

    private int dp(int x) { return Math.round(x * getResources().getDisplayMetrics().density); }
    private TextView texte(LinearLayout r, String t, int sp, boolean gras) {
        TextView v = new TextView(this); v.setText(t); v.setTextSize(sp); v.setTextColor(Color.rgb(33, 33, 33));
        if (gras) v.setTypeface(null, android.graphics.Typeface.BOLD);
        v.setPadding(0, dp(5), 0, dp(5)); r.addView(v); return v;
    }
    private Button bouton(LinearLayout r, String t, View.OnClickListener c) {
        Button v = new Button(this); v.setText(t); v.setAllCaps(false); v.setTextSize(17); v.setMinHeight(dp(54)); v.setOnClickListener(c);
        r.addView(v, new LinearLayout.LayoutParams(-1, -2)); return v;
    }
    private boolean droits() { for (String d : DROITS) if (checkSelfPermission(d) != PackageManager.PERMISSION_GRANTED) return false; return true; }
    @Override public void onRequestPermissionsResult(int c, String[] d, int[] r) {
        super.onRequestPermissionsResult(c, d, r);
        dire(droits() ? "Bluetooth autorisé. Appuie sur Chercher." : "⚠️ Sans l'autorisation « Appareils à proximité », je ne peux pas trouver le Pod.");
    }
    private void dire(String t) { etat.setText(t); noter(t); }
    private void noter(String t) {
        if (journal.length() < JOURNAL_MAX) journal.append(new SimpleDateFormat("HH:mm:ss.SSS", Locale.FRANCE).format(new Date())).append(' ').append(t).append('\n');
    }

    // ---------- Recherche ----------
    private static boolean estPod(String n) { return n.toUpperCase(Locale.ROOT).contains("POD"); }
    private static boolean estCoros(String n) { return estPod(n) || n.toUpperCase(Locale.ROOT).contains("COROS"); }

    private void chercher() {
        if (!droits()) {
            requestPermissions(DROITS, 1);
            return;
        }
        if (bt == null || !bt.isEnabled()) { dire("⚠️ Allume le Bluetooth du téléphone, puis recommence."); return; }
        if (etape > 0 || reveil) { dire("Test en cours : arrête-le d'abord."); return; }
        deconnecter(); arreterScan(); vus.clear(); tous = false;
        BluetoothManager m = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        for (BluetoothDevice d : m.getConnectedDevices(BluetoothProfile.GATT)) {
            String n = d.getName();
            if (n != null && estCoros(n)) { Vu v = new Vu(); v.app = d; v.nom = n; vus.put(d.getAddress(), v); noter("Déjà relié à ce téléphone : " + n); }
        }
        BluetoothLeScanner s = bt.getBluetoothLeScanner();
        if (s == null) { dire("⚠️ Bluetooth pas prêt, recommence."); return; }
        scan = new ScanCallback() {
            @Override public void onScanResult(int type, ScanResult r) { h.post(() -> vu(r)); }
            @Override public void onScanFailed(int code) { h.post(() -> dire("⚠️ Recherche refusée par le téléphone (code " + code + "). Attends 30 s et recommence.")); }
        };
        s.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), scan);
        dire("🔍 Recherche (20 s)… secoue le Pod.");
        bTous.setVisibility(View.VISIBLE);
        afficherListe();
        h.postDelayed(finScan, 20000);
    }
    private final Runnable finScan = () -> {
        if (scan == null) return;
        arreterScan();
        boolean ok = false; for (Vu v : vus.values()) if (estCoros(v.nom)) ok = true;
        dire(ok ? "Touche le Pod dans la liste." : "Pod pas trouvé. Secoue-le, éloigne la montre, et recommence (ou regarde dans « Voir tous »).");
    };
    private void arreterScan() {
        h.removeCallbacks(finScan);
        if (scan != null) try { bt.getBluetoothLeScanner().stopScan(scan); } catch (Exception ignored) { }
        scan = null;
    }
    private void vu(ScanResult r) {
        if (scan == null) return;
        ScanRecord sr = r.getScanRecord();
        String n = sr == null ? null : sr.getDeviceName();
        if (n == null) n = r.getDevice().getName();
        String a = r.getDevice().getAddress();
        Vu v = vus.get(a); boolean neuf = v == null;
        if (neuf) { v = new Vu(); v.nom = "(sans nom)"; vus.put(a, v); }
        v.app = r.getDevice(); v.rssi = r.getRssi();
        if (n != null && !n.equals(v.nom)) { v.nom = n; neuf = true; }
        byte[] o = sr == null ? null : sr.getBytes();
        if (o != null) {
            int k = o.length; while (k > 0 && o[k - 1] == 0) k--;
            String x = Mesures.hex(Arrays.copyOf(o, k));
            v.nPub++;
            if (v.pub1.isEmpty()) v.pub1 = x;
            if (!x.equals(v.pub2)) { v.nDiff++; if (estCoros(v.nom)) noter("Annonce " + v.nom + " : " + x); }
            v.pub2 = x;
        }
        if (neuf) afficherListe();
    }
    private void afficherListe() {
        liste.removeAllViews();
        bTous.setText(tous ? "Voir seulement COROS" : "Voir tous les appareils (" + vus.size() + ")");
        List<Vu> l = new ArrayList<>(vus.values());
        l.sort((x, y) -> rang(x) != rang(y) ? rang(x) - rang(y) : y.rssi - x.rssi);
        int n = 0;
        for (Vu v : l) {
            if (!tous && !estCoros(v.nom)) continue;
            if (++n > 25) break;
            bouton(liste, (estPod(v.nom) ? "👟 " : estCoros(v.nom) ? "⌚ " : "") + v.nom + (v.rssi != 0 ? "  (" + v.rssi + " dBm)" : "  (déjà relié)"), x -> connecter(v));
        }
    }
    private static int rang(Vu v) { return estPod(v.nom) ? 0 : estCoros(v.nom) ? 1 : v.nom.startsWith("(") ? 3 : 2; }

    // ---------- Connexion ----------
    private void connecter(Vu v) {
        if (etape > 0 || reveil) return;
        arreterScan(); deconnecter();
        pod = v; mesures = new Mesures(); lectures.clear(); refus.clear(); canaux.setLength(0); etapesTxt.setLength(0);
        coupures = 0; essais = 0; echanges.setLength(0); nEchanges = 0; nEntretien = 0; dernier = ""; direct.setText(""); apercu.setText("");
        liste.removeAllViews(); bTous.setVisibility(View.GONE);
        relier();
    }
    private void relier() {
        fermer = false; pret = false; file.clear(); occupe = false; lisibles.clear();
        dire("Connexion à " + pod.nom + "…");
        gatt = pod.app.connectGatt(this, false, retour, BluetoothDevice.TRANSPORT_LE, BluetoothDevice.PHY_LE_1M_MASK, h);
        if (gatt == null) dire("⚠️ Connexion impossible.");
    }
    private void deconnecter() {
        fermer = true; connecte = false; pret = false; file.clear(); occupe = false;
        h.removeCallbacks(relance); h.removeCallbacks(tropLong); arreterReveil();
        if (gatt != null) { try { gatt.disconnect(); gatt.close(); } catch (Exception ignored) { } gatt = null; }
        bTest.setEnabled(false);
    }
    private final Runnable relance = () -> { if (!fermer && pod != null) relier(); };

    private void ajouter(Op o) { file.add(o); suivant(); }
    private void suivant() {
        if (occupe || gatt == null) return;
        Op o = file.poll();
        if (o == null) { if (!pret && connecte && canaux.length() > 0) prete(); return; }
        occupe = true;
        boolean ok = false;
        try { ok = o.lancer(gatt); } catch (Exception e) { noter("Erreur : " + e.getMessage()); }
        if (!ok) { occupe = false; h.post(this::suivant); }
        else { h.removeCallbacks(tropLong); h.postDelayed(tropLong, 10000); }
    }
    private final Runnable tropLong = () -> { noter("Pas de réponse en 10 s, je passe à la suite"); occupe = false; suivant(); };
    private void finOp() { h.removeCallbacks(tropLong); occupe = false; suivant(); }

    private void prete() {
        pret = true; essais = 0;
        bTest.setEnabled(true);
        if (etape == 0) dire("✅ Relié au Pod (" + abonnes + " canaux écoutés). Tu peux démarrer le test.");
        else { dire("✅ Relié de nouveau, je réveille le Pod."); envoyerReveil(); }
    }

    // ---------- Réveil du Pod ----------
    private void echange(String t) {
        noter(t);
        if (nEchanges++ < 60) echanges.append(new SimpleDateFormat("ss.SSS", Locale.FRANCE).format(new Date())).append(' ').append(t).append('\n');
    }
    @SuppressWarnings("deprecation")
    private boolean ecrire(BluetoothGatt g, byte[] v) {
        BluetoothGattService s = g.getService(SERVICE);
        BluetoothGattCharacteristic c = s == null ? null : s.getCharacteristic(ORDRES);
        if (c == null || !Mesures.controle(v)) { echange("⚠️ ordre pas envoyé"); return false; }
        int type = (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE) != 0
                ? BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT : BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE;
        boolean ok;
        if (Build.VERSION.SDK_INT >= 33) ok = g.writeCharacteristic(c, v, type) == BluetoothStatusCodes.SUCCESS;
        else { c.setWriteType(type); c.setValue(v); ok = g.writeCharacteristic(c); }
        String t = "→ " + Mesures.hex(v) + (ok ? "" : " (refusé par le téléphone)");
        if (nEntretien > 3 && ok) noter(t); else echange(t);
        return ok;
    }
    private int rang;
    private final Runnable envoi = new Runnable() {
        @Override public void run() {
            if (gatt == null || !connecte) return;
            if (rang < Mesures.REVEIL.length) {
                byte[] v = Mesures.octets(Mesures.REVEIL[rang++]);
                ajouter(g -> ecrire(g, v));
                h.postDelayed(this, 600);
            } else {
                byte[] v = Mesures.entretien(numero++ & 255);
                nEntretien++;
                ajouter(g -> ecrire(g, v));
                h.postDelayed(this, 1100);
            }
        }
    };
    private void envoyerReveil() {
        h.removeCallbacks(envoi);
        rang = 0; numero = 0xC8; nEntretien = 0;
        h.post(envoi);
    }
    private void arreterReveil() { h.removeCallbacks(envoi); h.removeCallbacks(verifier); reveil = false; }
    private void reveiller() {
        if (!pret || reveil) return;
        if (gatt.getService(SERVICE) == null) { dire("⚠️ Ce n'est pas un Pod 2 : le canal des ordres n'existe pas."); return; }
        reveil = true; bTest.setEnabled(false); bChercher.setEnabled(false);
        mesures = new Mesures(); echanges.setLength(0); etapesTxt.setLength(0); nEchanges = 0; essaisFlux = 0;
        coupures = 0; reps = new Reps(); comptes.removeAllViews(); apercu.setText("");
        dire("⏰ Je réveille le Pod… (secoue-le un peu)");
        envoyerReveil();
        h.postDelayed(verifier, 7000);
    }
    private int essaisFlux, avantFlux;
    /** Le Pod envoie-t-il en continu ? Au moins 2 messages en 2 s, sinon on n'oblige pas à courir pour rien. */
    private final Runnable verifier = new Runnable() {
        @Override public void run() {
            if (!reveil) return;
            if (essaisFlux > 0 && mesures.utiles - avantFlux >= 2) { demarrer(); return; }
            avantFlux = mesures.utiles;
            if (essaisFlux++ < 5) { h.postDelayed(this, 2000); return; }
            arreterReveil();
            bTest.setEnabled(pret); bChercher.setEnabled(true);
            etapesTxt.append("pas fait, le Pod n'envoie pas de mesures en continu");
            annoncer("Le Pod ne répond pas. Le test ne démarre pas.");
            dire("😴 Le Pod n'envoie rien en continu (" + mesures.total + " réponses). 📋 copie le rapport.");
            garder(); apercu.setText(court(rapport()));
        }
    };
    private final BluetoothGattCallback retour = new BluetoothGattCallback() {
        @Override public void onConnectionStateChange(BluetoothGatt g, int statut, int e) {
            if (g != gatt) return;
            noter("Liaison : état " + e + ", statut " + statut);
            if (e == BluetoothProfile.STATE_CONNECTED) {
                connecte = true;
                dire("Relié. Je lis ses canaux…");
                ajouter(x -> x.requestMtu(247));
                ajouter(BluetoothGatt::discoverServices);
            } else if (e == BluetoothProfile.STATE_DISCONNECTED) {
                if (connecte) coupures++;
                connecte = false; pret = false; file.clear(); occupe = false; h.removeCallbacks(tropLong); h.removeCallbacks(envoi);
                if (reveil) { echange("⚠️ le Pod a coupé la liaison pendant le réveil (statut " + statut + ")"); arreterReveil(); bChercher.setEnabled(true); }
                try { g.close(); } catch (Exception ignored) { }
                gatt = null; bTest.setEnabled(etape > 0);
                if (fermer) return;
                if (++essais <= 6) { dire("Liaison coupée (code " + statut + "), nouvel essai " + essais + "/6…"); h.postDelayed(relance, 1500); }
                else dire("⚠️ Le Pod refuse la liaison (code " + statut + "). La montre ou l'appli COROS le tient peut-être. Copie quand même le rapport.");
            }
        }
        @Override public void onMtuChanged(BluetoothGatt g, int mtu, int s) { if (g == gatt) { noter("Taille des messages : " + mtu); finOp(); } }
        @Override public void onServicesDiscovered(BluetoothGatt g, int s) {
            if (g != gatt) return;
            canaux.setLength(0); lisibles.clear(); abonnes = 0;
            for (BluetoothGattService sv : g.getServices()) {
                String su = sv.getUuid().toString();
                canaux.append("■ ").append(Mesures.court(su)).append(nomP(su)).append('\n');
                for (BluetoothGattCharacteristic c : sv.getCharacteristics()) {
                    int x = c.getProperties(); String u = c.getUuid().toString();
                    boolean lire = (x & BluetoothGattCharacteristic.PROPERTY_READ) != 0;
                    boolean suivre = (x & (BluetoothGattCharacteristic.PROPERTY_NOTIFY | BluetoothGattCharacteristic.PROPERTY_INDICATE)) != 0;
                    canaux.append("   ").append(Mesures.court(u)).append(nomP(u)).append(" [").append(lire ? "lire " : "").append(suivre ? "écouter " : "")
                          .append((x & (BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE)) != 0 ? "écrire" : "").append("]\n");
                    // 2a25 = numéro de série : jamais lu, pour ne pas le mettre dans le rapport
                    if (lire && !Mesures.court(u).equals("2a25")) lisibles.add(c);
                    if (suivre) ajouter(y -> abonner(y, c));
                }
            }
            if (canaux.length() == 0) canaux.append("(aucun canal, statut ").append(s).append(")\n");
            noter("Canaux :\n" + canaux);
            lireTout();
            finOp();
        }
        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int s) {
            if (g != gatt) return;
            if (s == 0) abonnes++; else refus.put("écouter " + Mesures.court(d.getCharacteristic().getUuid().toString()), code(s));
            noter("Écoute " + d.getCharacteristic().getUuid() + " : " + s);
            finOp();
        }
        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int s) {
            if (g != gatt) return;
            if (s != 0) echange("ordre refusé par le Pod : " + code(s));
            finOp();
        }
        // Android 13 et plus
        @Override public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v, int s) { lu(g, c, v, s); }
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v) { recu(g, c, v); }
        // Android 12
        @Override @SuppressWarnings("deprecation") public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int s) { lu(g, c, c.getValue(), s); }
        @Override @SuppressWarnings("deprecation") public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) { recu(g, c, c.getValue()); }
    };
    private static String nomP(String u) { String n = Mesures.nom(u); return n.isEmpty() ? "" : " (" + n + ")"; }
    private static String code(int s) { return s == 5 || s == 8 || s == 12 || s == 15 || s == 137 ? "protégé, demande un appairage (code " + s + ")" : "refusé (code " + s + ")"; }

    @SuppressWarnings("deprecation")
    private boolean abonner(BluetoothGatt g, BluetoothGattCharacteristic c) {
        String n = "écouter " + Mesures.court(c.getUuid().toString());
        BluetoothGattDescriptor d = c.getDescriptor(CCCD);
        if (!g.setCharacteristicNotification(c, true) || d == null) { refus.put(n, "impossible"); return false; }
        byte[] v = (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0
                ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE;
        boolean ok;
        if (Build.VERSION.SDK_INT >= 33) ok = g.writeDescriptor(d, v) == BluetoothStatusCodes.SUCCESS;
        else { d.setValue(v); ok = g.writeDescriptor(d); }
        if (!ok) refus.put(n, "demande refusée");
        return ok;
    }
    private void lireTout() { for (BluetoothGattCharacteristic c : new ArrayList<>(lisibles)) ajouter(g -> g.readCharacteristic(c)); }
    private void lu(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v, int s) {
        if (g != gatt) return;
        String u = c.getUuid().toString(), k = Mesures.court(u);
        if (s != 0) { refus.put("lire " + k, code(s)); lisibles.remove(c); }
        else {
            String x = Mesures.hex(v), t = Mesures.traduire(u, v), avant = lectures.get(k);
            String val = x + (t.isEmpty() ? "" : " = " + t);
            if (avant == null) lectures.put(k, val);
            else if (!avant.endsWith(val) && avant.length() < 600) lectures.put(k, avant + " → " + Reps.ETAPES[etape].nom + " : " + val);
            noter("Lu " + k + " : " + val);
        }
        finOp();
    }
    private void recu(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v) {
        if (g != gatt) return;
        String u = c.getUuid().toString(), t = Mesures.traduire(u, v);
        mesures.ajouter(u, v, 0, SystemClock.elapsedRealtime());
        if (etape > 0 && c.getUuid().equals(ECOUTE)) reps.ajouter(etape, (int) (SystemClock.elapsedRealtime() - debutEtape), v);
        if (reveil) echange("← " + (c.getUuid().equals(ECOUTE) ? "" : Mesures.court(u).substring(0, 4) + " ") + Mesures.hex(v));
        else noter(Reps.ETAPES[etape].nom + " " + Mesures.court(u) + " " + Mesures.hex(v));
        long[] mv = Mesures.mouvement(v);
        if (mv != null) t = String.format(Locale.FRANCE, "distance %.1f m", mv[0] / 100.0);
        dernier = t.isEmpty() ? Mesures.court(u).substring(0, Math.min(8, Mesures.court(u).length())) + " : " + Mesures.hex(v) : t;
    }
    private String dernier = "";

    // ---------- Test guidé ----------
    private void demarrer() {
        reveil = false; h.removeCallbacks(verifier);
        dire("✅ Le Pod envoie ses mesures ! Test en cours.");
        bTest.setEnabled(true);
        bChercher.setEnabled(false);
        etape(1);
        bTest.setText("⏹ Arrêter le test");
    }
    private void etape(int n) {
        clore();
        if (n >= Reps.ETAPES.length) { finTest("terminé"); return; }
        Reps.Etape e = Reps.ETAPES[n];
        etape = n; debutEtape = SystemClock.elapsedRealtime();
        finEtape = e.genre == Reps.ATTENTE ? Long.MAX_VALUE : debutEtape + e.duree * 1000L;
        etapesTxt.append(e.nom).append(" à ").append(new SimpleDateFormat("HH:mm:ss", Locale.FRANCE).format(new Date())).append(" · ");
        noter("=== Étape : " + e.nom);
        boolean prep = e.genre == Reps.PREP;
        bPasser.setVisibility(e.genre == Reps.CALME ? View.GONE : View.VISIBLE);
        bPasser.setText(e.genre == Reps.ATTENTE ? "▶ Continuer" : prep ? "⏭ Sauter : " + Reps.ETAPES[n + 1].nom : "⏹ Exercice fini");
        if (e.genre == Reps.BIP) {
            for (int k = 0; k < Reps.FOIS; k++) {
                final int fois = k + 1;
                bips.postDelayed(() -> { bip(false); parler("" + fois); }, k * (long) Reps.RYTHME);
                bips.postDelayed(() -> bip(true), k * (long) Reps.RYTHME + Reps.RYTHME / 2);
            }
            bips.postDelayed(() -> parler("C'est fini."), Reps.FOIS * (long) Reps.RYTHME);
        } else annoncer(e.dire);
        if (prep) for (int k = 3; k > 0; k--) bips.postDelayed(() -> bip(true), e.duree * 1000L - k * 1000L);
        afficher();
    }
    /** Fin de l'étape en cours : durée réelle, et nombre de répétitions supposé (corrigé à la main ensuite). */
    private void clore() {
        bips.removeCallbacksAndMessages(null);
        if (etape < 1) return;
        Reps.Etape e = Reps.ETAPES[etape]; int d = (int) (SystemClock.elapsedRealtime() - debutEtape);
        reps.ms[etape] = d;
        if (e.exercice()) reps.faites[etape] = e.genre == Reps.BIP ? Math.min(Reps.FOIS, d / Reps.RYTHME) : Reps.FOIS;
    }
    private void passer() {
        if (etape < 1) return;
        etape(etape + (Reps.ETAPES[etape].genre == Reps.PREP ? 2 : 1));
    }
    /** Grave = 1re moitié (descendre, tirer), aigu = 2e moitié (monter, relâcher). */
    private void bip(boolean aigu) {
        if (son != null) son.startTone(aigu ? android.media.ToneGenerator.TONE_DTMF_D : android.media.ToneGenerator.TONE_DTMF_1, 220);
    }
    private void parler(String t) { if (voixPrete) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "e"); }
    private void finTest(String comment) {
        clore();
        h.removeCallbacks(envoi);
        etapesTxt.append(comment);
        noter("=== Test " + comment);
        etape = 0; chrono.setText("✅ Test " + comment);
        bPasser.setVisibility(View.GONE);
        bTest.setText(DEMARRER); bTest.setEnabled(pret); bChercher.setEnabled(true);
        annoncer("Test " + comment + ". Corrige les nombres si besoin, puis copie le rapport.");
        afficherComptes();
        garder();
        apercu.setText(court(rapport()));
    }
    /** ✏️ Combien il en a vraiment fait : sert de référence au rapport. */
    private void afficherComptes() {
        comptes.removeAllViews();
        texte(comptes, "✏️ Combien en as-tu vraiment fait ?", 18, true);
        for (int i = 1; i < Reps.ETAPES.length; i++) {
            if (!Reps.ETAPES[i].exercice() || reps.ms[i] == 0) continue;
            final int e = i;
            LinearLayout l = new LinearLayout(this); l.setGravity(android.view.Gravity.CENTER_VERTICAL); comptes.addView(l);
            TextView nom = new TextView(this); nom.setText(Reps.ETAPES[i].nom); nom.setTextSize(17); nom.setTextColor(Color.rgb(33, 33, 33));
            l.addView(nom, new LinearLayout.LayoutParams(0, -2, 1));
            TextView n = new TextView(this); n.setText("" + reps.faites[i]); n.setTextSize(22); n.setTextColor(Color.rgb(13, 71, 161)); n.setGravity(android.view.Gravity.CENTER);
            for (int pas : new int[]{-1, 1}) {
                Button b = new Button(this); b.setText(pas < 0 ? "−" : "+"); b.setTextSize(22);
                b.setOnClickListener(v -> { reps.faites[e] = Math.max(0, reps.faites[e] + pas); n.setText("" + reps.faites[e]); garder(); });
                if (pas > 0) l.addView(n, new LinearLayout.LayoutParams(dp(48), -2));
                l.addView(b, new LinearLayout.LayoutParams(dp(60), dp(54)));
            }
        }
    }
    private void afficher() {
        Reps.Etape e = Reps.ETAPES[etape];
        if (e.genre == Reps.ATTENTE) { chrono.setText(e.dire); return; }
        long passe = SystemClock.elapsedRealtime() - debutEtape, s = Math.max(0, (e.duree * 1000L - passe + 999) / 1000);
        if (e.genre == Reps.BIP) {
            int k = (int) (passe / Reps.RYTHME); boolean un = passe % Reps.RYTHME < Reps.RYTHME / 2, tire = e.dire.equals("Tire");
            chrono.setText(k >= Reps.FOIS ? "✅ " + e.nom : e.nom + "\n" + (k + 1) + " / " + Reps.FOIS + "  " + (un ? tire ? "⬇ TIRE" : "⬇ DESCENDS" : tire ? "⬆ RELÂCHE" : "⬆ MONTE"));
        } else chrono.setText(e.dire + String.format(Locale.FRANCE, "\n%d:%02d", s / 60, s % 60));
    }
    private void annoncer(String t) {
        Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) v.vibrate(VibrationEffect.createWaveform(new long[]{0, 400, 200, 400}, -1));
        if (voixPrete) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "e");
    }
    private final Runnable battement = new Runnable() {
        @Override public void run() {
            if (etape > 0) {
                if (SystemClock.elapsedRealtime() >= finEtape) etape(etape + 1);
                if (etape > 0) afficher();
            }
            if (pod != null) direct.setText(mesures.total + " messages reçus" + (dernier.isEmpty() ? "" : "\n" + dernier));
            h.postDelayed(this, etape > 0 ? 100 : 500);
        }
    };

    // ---------- Rapport ----------
    private String rapport() {
        StringBuilder s = new StringBuilder("👟 RAPPORT ESSAI POD 2 — n° 3 (répétitions)\n");
        s.append(new SimpleDateFormat("dd/MM/yyyy HH:mm", Locale.FRANCE).format(new Date())).append(" · ")
         .append(Build.MANUFACTURER).append(' ').append(Build.MODEL).append(" · Android ").append(Build.VERSION.RELEASE).append('\n');
        if (pod == null) {
            int c = 0; for (Vu v : vus.values()) if (estCoros(v.nom)) c++;
            return s.append("Pas encore relié au Pod. Appareils vus : ").append(vus.size()).append(", dont COROS : ").append(c).append('\n')
                    .append("Dernier état : ").append(etat.getText()).append('\n').toString();
        }
        s.append("Appareil : ").append(pod.nom).append(" · signal ").append(pod.rssi).append(" dBm · coupures : ").append(coupures).append('\n');
        s.append("État : ").append(etat.getText()).append('\n');
        s.append("Test : ").append(etapesTxt.length() == 0 ? "pas fait" : etapesTxt).append('\n');
        s.append("Batterie et lectures : ");
        for (Map.Entry<String, String> e : lectures.entrySet()) if (e.getKey().matches("2a19|2a26|2a28")) s.append(e.getValue()).append(" · ");
        s.append(mesures.total).append(" messages\n\n");
        if (etapesTxt.indexOf("immobile") >= 0) s.append(reps.rapport());
        else s.append("RÉVEIL (→ envoyé, ← reçu)\n").append(echanges.length() == 0 ? "(pas lancé)\n" : echanges).append("\nMESSAGES\n").append(mesures.rapport());
        return s.toString();
    }
    /** À l'écran, sans les messages bruts (trop longs) ; la copie contient tout. */
    private static String court(String t) { int i = t.indexOf("\nMESSAGES BRUTS"); return i < 0 ? t : t.substring(0, i) + "\n(+ les messages bruts, dans la copie)"; }
    private File dernierRapport() { return new File(getFilesDir(), "dernier-rapport.txt"); }
    private void garder() {
        try { Files.write(dernierRapport().toPath(), rapport().getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { noter("Rapport pas gardé : " + e.getMessage()); }
    }
    private void copier() {
        String t = rapport();
        // appli rouverte après un test : on rend le dernier rapport gardé
        if (pod == null && vus.isEmpty() && dernierRapport().exists())
            try { t = new String(Files.readAllBytes(dernierRapport().toPath()), StandardCharsets.UTF_8); } catch (Exception ignored) { }
        ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Essai Pod 2", t));
        apercu.setText(court(t));
        Toast.makeText(this, "📋 Copié : colle-le dans la conversation", Toast.LENGTH_LONG).show();
    }
    @Override protected void onActivityResult(int c, int r, Intent d) {
        super.onActivityResult(c, r, d);
        Uri u = d == null ? null : d.getData();
        if (c != 2 || r != RESULT_OK || u == null) return;
        try (OutputStream o = getContentResolver().openOutputStream(u)) {
            o.write((rapport() + "\n\n===== JOURNAL =====\n" + journal).getBytes(StandardCharsets.UTF_8));
            Toast.makeText(this, "💾 Enregistré", Toast.LENGTH_LONG).show();
        } catch (Exception e) { dire("⚠️ Pas enregistré : " + e.getMessage()); }
    }
    @Override protected void onDestroy() {
        if (etape > 0) { clore(); garder(); }
        bips.removeCallbacksAndMessages(null);
        h.removeCallbacksAndMessages(null);
        arreterScan(); deconnecter();
        if (son != null) son.release();
        if (voix != null) voix.shutdown();
        super.onDestroy();
    }
}
