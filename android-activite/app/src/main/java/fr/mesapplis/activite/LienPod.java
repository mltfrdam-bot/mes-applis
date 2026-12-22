package fr.mesapplis.activite;

import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelUuid;

import java.util.ArrayDeque;
import java.util.Collections;
import java.util.UUID;

/**
 * 👟 Le lien Bluetooth avec le COROS Pod 2, tenu par le service pendant une marche ou un footing avec GPS (22/12/2026).
 * Même fonctionnement que la ceinture et le home-trainer : recherche, adresse retenue, reconnexion, commandes l'une après l'autre.
 * Une fois relié : écoute du canal 75f50002, réveil (Pod.REVEIL), puis un ordre d'entretien toutes les 1,1 s. Aucun autre ordre n'est envoyé.
 * Pod absent : on cherche 15 s toutes les 45 s pendant 15 min, puis on arrête (batterie). Déjà relié une fois : on cherche jusqu'à la fin.
 */
@SuppressLint("MissingPermission")
final class LienPod {
    interface Ecoute {
        /** Appelé sur le fil Bluetooth. Vrai si c'est une mesure de course. */
        boolean podMessage(byte[] b);
        void podLien(boolean relie);
        void podBatterie(int pc);
        void podTrouve(String adresse, String nom);
    }

    static final int ARRET = 0, RECHERCHE = 1, CONNEXION = 2, PREPARATION = 3, CONNECTE = 4, PERDU = 5, BT_ETEINT = 6, SANS_DROIT = 7;

    private static final int ABSENT = 8;
    private static final UUID S_POD = UUID.fromString("75f50001-e97c-43f9-9a1d-bd83438f6b99");
    private static final UUID C_ECOUTE = UUID.fromString("75f50002-e97c-43f9-9a1d-bd83438f6b99");
    private static final UUID C_ORDRES = UUID.fromString("75f50003-e97c-43f9-9a1d-bd83438f6b99");
    private static final UUID S_ANNONCE = UUID.fromString("0000180a-0000-1000-8000-00805f9b34fb");   // annoncé par le Pod
    private static final UUID S_BATTERIE = UUID.fromString("0000180f-0000-1000-8000-00805f9b34fb");
    private static final UUID C_BATTERIE = UUID.fromString("00002a19-0000-1000-8000-00805f9b34fb");
    private static final UUID D_NOTIF = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final long CHERCHER_MAX = 15 * 60 * 1000, MUET = 20000;

    private final Context ctx;
    private final Ecoute ecoute;
    private final Handler h = new Handler(Looper.getMainLooper());

    private BluetoothGatt gatt;
    private BluetoothGattCharacteristic ordres;
    private BluetoothLeScanner scanner;
    private boolean rechercheEnCours = false, voulu = false, dejaConnecte = false;
    private String adresse = null;
    private int generation = 0, rang = 0, numero = 0, muets = 0;
    private long depuis = 0;

    private volatile int etat = ARRET;
    private volatile String nom = "";
    private volatile long derniereMesure = 0;

    private final ArrayDeque<Runnable> file = new ArrayDeque<>();
    private boolean occupe = false;
    private final Runnable delaiCommande = this::suite;
    private final Runnable garde = this::gardeConnexion;
    private final Runnable finRecherche = this::arreterRecherche;
    private final Runnable nouvelEssai = this::essayer;
    private final Runnable envoi = this::envoyer;

    LienPod(Context ctx, Ecoute ecoute) { this.ctx = ctx.getApplicationContext(); this.ecoute = ecoute; }

    int etat() { return etat; }
    String nom() { return nom; }
    String texte() {
        switch (etat) {
            case CONNECTE: return System.currentTimeMillis() - derniereMesure < 4000 ? "relié" : "réveil du Pod…";
            case RECHERCHE: return "recherche… (secoue le pied)";
            case CONNEXION: case PREPARATION: return "connexion…";
            case PERDU: return "perdu, reconnexion…";
            case ABSENT: return "pas trouvé";
            case BT_ETEINT: return "Bluetooth éteint";
            case SANS_DROIT: return "Bluetooth non autorisé";
            default: return "arrêté";
        }
    }

    private void passer(int e) {
        boolean avant = etat == CONNECTE, apres = e == CONNECTE;
        etat = e;
        if (avant != apres) ecoute.podLien(apres);
    }

    // ---------- Commandes du service (fil principal) ----------

    void demarrer(String adresseConnue) {
        if (voulu) return;
        adresse = adresseConnue == null || adresseConnue.isEmpty() ? null : adresseConnue;
        voulu = true; dejaConnecte = false; muets = 0;
        depuis = System.currentTimeMillis();
        essayer();
    }

    void arreter() {
        voulu = false;
        h.removeCallbacksAndMessages(null);
        arreterRecherche();
        fermer();
        passer(ARRET);
    }

    // ---------- Réveil et entretien ----------

    private void envoyer() {
        h.removeCallbacks(envoi);
        final BluetoothGatt g = gatt;
        final BluetoothGattCharacteristic c = ordres;
        if (!voulu || etat != CONNECTE || g == null || c == null) return;
        // relié mais muet : on recommence la liaison (3 fois, puis on laisse le Pod tranquille)
        if (rang >= Pod.REVEIL.length && System.currentTimeMillis() - derniereMesure > MUET) {
            if (++muets >= 3) { voulu = false; fermer(); passer(ABSENT); return; }
            perdu(); return;
        }
        if (rang > Pod.REVEIL.length + 5 && System.currentTimeMillis() - derniereMesure < 2000) muets = 0;
        final byte[] v = rang < Pod.REVEIL.length ? Pod.octets(Pod.REVEIL[rang]) : Pod.entretien(numero++ & 255);
        final int gen = generation;
        commande(() -> { if (gen != generation || !ecrire(g, c, v)) suite(); });
        h.postDelayed(envoi, rang < Pod.REVEIL.length ? 600 : 1100);
        rang++;
    }

    // ---------- Recherche et connexion ----------

    private void essayer() {
        h.removeCallbacks(nouvelEssai);
        if (!voulu) return;
        if (!LienH10.droit(ctx)) { passer(SANS_DROIT); h.postDelayed(nouvelEssai, 5000); return; }
        BluetoothAdapter a = LienH10.adaptateur(ctx);
        if (a == null || !a.isEnabled()) { passer(BT_ETEINT); h.postDelayed(nouvelEssai, 5000); return; }
        if (!dejaConnecte && System.currentTimeMillis() - depuis > CHERCHER_MAX) { passer(ABSENT); return; }
        chercher(a);
    }

    private void chercher(BluetoothAdapter a) {
        try {
            scanner = a.getBluetoothLeScanner();
            if (scanner == null) { passer(BT_ETEINT); h.postDelayed(nouvelEssai, 5000); return; }
            ScanFilter filtre = new ScanFilter.Builder().setServiceUuid(new ParcelUuid(S_ANNONCE)).build();
            ScanSettings reglages = new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build();
            scanner.startScan(Collections.singletonList(filtre), reglages, recherche);
            rechercheEnCours = true;
            passer(dejaConnecte ? PERDU : RECHERCHE);
            h.removeCallbacks(finRecherche);
            h.postDelayed(finRecherche, 15000);
        } catch (Exception e) {
            h.postDelayed(nouvelEssai, 5000);
        }
    }

    private void arreterRecherche() {
        h.removeCallbacks(finRecherche);
        boolean etait = rechercheEnCours;
        rechercheEnCours = false;
        try { if (scanner != null && etait) scanner.stopScan(recherche); } catch (Exception ignored) {}
        if (etait && voulu && gatt == null) h.postDelayed(nouvelEssai, dejaConnecte && System.currentTimeMillis() - derniereMesure < 300000 ? 5000 : 45000);
    }

    private final ScanCallback recherche = new ScanCallback() {
        @Override
        public void onScanResult(int type, ScanResult r) {
            final BluetoothDevice d = r.getDevice();
            String n = r.getScanRecord() != null ? r.getScanRecord().getDeviceName() : null;
            if (n == null) { try { n = d.getName(); } catch (Exception ignored) {} }
            if (n == null || !n.toUpperCase(java.util.Locale.ROOT).contains("COROS POD")) return;
            if (adresse != null && !adresse.equals(d.getAddress())) return;       // le Pod d'un autre coureur
            final String nomTrouve = n;
            h.post(() -> {
                if (!rechercheEnCours || !voulu) return;
                rechercheEnCours = false;
                h.removeCallbacks(finRecherche);
                try { scanner.stopScan(recherche); } catch (Exception ignored) {}
                adresse = d.getAddress();
                nom = nomTrouve;
                ecoute.podTrouve(adresse, nomTrouve);
                connecter(d);
            });
        }

        @Override
        public void onScanFailed(int code) {
            h.post(() -> { rechercheEnCours = false; h.removeCallbacks(finRecherche); if (voulu) h.postDelayed(nouvelEssai, 5000); });
        }
    };

    private void connecter(BluetoothDevice d) {
        fermer();
        generation++;
        if (nom.isEmpty()) { try { String n = d.getName(); if (n != null) nom = n; } catch (Exception ignored) {} }
        passer(dejaConnecte ? PERDU : CONNEXION);
        try {
            gatt = d.connectGatt(ctx, false, new Rappel(generation), BluetoothDevice.TRANSPORT_LE);
        } catch (Exception e) {
            gatt = null;
        }
        h.removeCallbacks(garde);
        h.postDelayed(garde, 35000);
    }

    private void gardeConnexion() {
        if (!voulu || etat == CONNECTE) return;
        fermer();
        essayer();
    }

    private void fermer() {
        h.removeCallbacks(garde);
        h.removeCallbacks(delaiCommande);
        file.clear();
        occupe = false;
        ordres = null;
        h.removeCallbacks(envoi);
        if (gatt != null) {
            try { gatt.disconnect(); } catch (Exception ignored) {}
            try { gatt.close(); } catch (Exception ignored) {}
            gatt = null;
        }
        generation++;
    }

    // ---------- File d'attente des commandes ----------

    private void commande(Runnable r) { file.add(r); if (!occupe) suite(); }

    private void suite() {
        h.removeCallbacks(delaiCommande);
        Runnable r = file.poll();
        if (r == null) { occupe = false; finDeFile(); return; }
        occupe = true;
        h.postDelayed(delaiCommande, 4000);
        try { r.run(); } catch (Exception e) { suite(); }
    }

    private void finDeFile() {
        if (etat == PREPARATION) {
            dejaConnecte = true;
            h.removeCallbacks(garde);
            derniereMesure = System.currentTimeMillis();
            rang = 0; numero = Pod.PREMIER_ENTRETIEN;
            passer(CONNECTE);
            envoyer();
        }
    }

    @SuppressWarnings("deprecation")
    private static boolean ecrire(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] valeur) {
        int type = (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE) != 0 ? BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT : BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE;
        if (Build.VERSION.SDK_INT >= 33) return g.writeCharacteristic(c, valeur, type) == 0;
        c.setWriteType(type);
        c.setValue(valeur);
        return g.writeCharacteristic(c);
    }

    @SuppressWarnings("deprecation")
    private static boolean abonner(BluetoothGatt g, BluetoothGattCharacteristic c) {
        if (!g.setCharacteristicNotification(c, true)) return false;
        BluetoothGattDescriptor d = c.getDescriptor(D_NOTIF);
        if (d == null) return false;
        byte[] v = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE;
        if (Build.VERSION.SDK_INT >= 33) return g.writeDescriptor(d, v) == 0;
        d.setValue(v);
        return g.writeDescriptor(d);
    }

    // ---------- Ce que le Pod nous dit ----------

    private final class Rappel extends BluetoothGattCallback {
        private final int gen;
        Rappel(int gen) { this.gen = gen; }

        @Override
        public void onConnectionStateChange(final BluetoothGatt g, final int statut, final int nouvelEtat) {
            h.post(() -> {
                if (gen != generation) { try { g.close(); } catch (Exception ignored) {} return; }
                if (nouvelEtat == BluetoothProfile.STATE_CONNECTED && statut == BluetoothGatt.GATT_SUCCESS) {
                    passer(dejaConnecte ? PERDU : PREPARATION);
                    h.postDelayed(() -> { if (gen == generation) { try { if (!g.discoverServices()) perdu(); } catch (Exception e) { perdu(); } } }, 300);
                } else if (nouvelEtat == BluetoothProfile.STATE_DISCONNECTED) {
                    perdu();
                }
            });
        }

        @Override
        public void onServicesDiscovered(final BluetoothGatt g, final int statut) {
            h.post(() -> {
                if (gen != generation) return;
                BluetoothGattService s = g.getService(S_POD), sb = g.getService(S_BATTERIE);
                final BluetoothGattCharacteristic lu = s == null ? null : s.getCharacteristic(C_ECOUTE), o = s == null ? null : s.getCharacteristic(C_ORDRES), bat = sb == null ? null : sb.getCharacteristic(C_BATTERIE);
                if (statut != BluetoothGatt.GATT_SUCCESS || lu == null || o == null) { perdu(); return; }
                etat = PREPARATION;
                ordres = o;
                if (bat != null) commande(() -> { if (!g.readCharacteristic(bat)) suite(); });
                commande(() -> { if (!abonner(g, lu)) suite(); });
            });
        }

        private void fait() { h.post(() -> { if (gen == generation) suite(); }); }

        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int statut) { fait(); }
        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int statut) { fait(); }

        /** Android 13 et plus. */
        @Override
        public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] valeur, int statut) { lu(c, valeur, statut); }

        /** Avant Android 13. */
        @Override
        @SuppressWarnings("deprecation")
        public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int statut) { if (Build.VERSION.SDK_INT < 33) lu(c, c.getValue(), statut); }

        private void lu(BluetoothGattCharacteristic c, byte[] v, int statut) {
            if (statut == BluetoothGatt.GATT_SUCCESS && C_BATTERIE.equals(c.getUuid()) && v != null && v.length > 0) { final int pc = v[0] & 255; h.post(() -> { if (gen == generation) ecoute.podBatterie(pc); }); }
            fait();
        }

        @Override
        public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] valeur) { recu(c.getUuid(), valeur); }

        @Override
        @SuppressWarnings("deprecation")
        public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) { if (Build.VERSION.SDK_INT < 33) recu(c.getUuid(), c.getValue()); }

        private void recu(UUID id, byte[] v) {
            if (gen != generation || v == null) return;
            if (C_ECOUTE.equals(id) && ecoute.podMessage(v)) derniereMesure = System.currentTimeMillis();
        }
    }

    private void perdu() {
        fermer();
        if (!voulu) { passer(ARRET); return; }
        passer(dejaConnecte ? PERDU : CONNEXION);
        h.removeCallbacks(nouvelEssai);
        h.postDelayed(nouvelEssai, 3000);
    }
}
