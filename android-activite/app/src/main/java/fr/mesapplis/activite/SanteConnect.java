package fr.mesapplis.activite;

import android.content.Context;
import android.content.pm.PackageManager;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.HeartRateRecord;
import android.health.connect.datatypes.HeartRateVariabilityRmssdRecord;
import android.health.connect.datatypes.OxygenSaturationRecord;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.RespiratoryRateRecord;
import android.health.connect.datatypes.RestingHeartRateRecord;
import android.health.connect.datatypes.SleepSessionRecord;
import android.health.connect.datatypes.StepsRecord;
import android.os.Build;
import android.os.OutcomeReceiver;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * ⌚ Amazfit par Santé Connect (essai 94, 20/12/2026).
 * Lecture seule de Santé Connect (Android 14 et plus, intégré au téléphone, sans Internet) : la montre Amazfit y écrit par l'appli Zepp.
 * Rend un paquet JSON compact que la page range à part (réglage « amazfit-jours ») :
 * { src:[paquets], sl:[{s,e,i,st:[[type,s,e]…]}], hr, hrv, o2, rr:[[t,v,i]…] (seulement pendant les nuits), rhr:[[t,v,i]], pas:[[t,v,i]] }.
 */
public class SanteConnect {

    static final String[] DROITS = {
        "android.permission.health.READ_SLEEP",
        "android.permission.health.READ_HEART_RATE_VARIABILITY",
        "android.permission.health.READ_HEART_RATE",
        "android.permission.health.READ_RESTING_HEART_RATE",
        "android.permission.health.READ_OXYGEN_SATURATION",
        "android.permission.health.READ_RESPIRATORY_RATE",
        "android.permission.health.READ_STEPS",
    };

    static boolean dispo(Context c) {
        if (Build.VERSION.SDK_INT < 34) return false;
        try { return c.getSystemService(HealthConnectManager.class) != null; } catch (Throwable t) { return false; }
    }

    static int nbDroits(Context c) {
        int n = 0;
        for (String p : DROITS) if (c.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED) n++;
        return n;
    }

    static String etat(Context c) {
        return "{\"dispo\":" + dispo(c) + ",\"droits\":" + (dispo(c) ? nbDroits(c) : 0) + ",\"total\":" + DROITS.length + "}";
    }

    private static boolean droit(Context c, String p) { return c.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    /** Lit toutes les pages d'un type (attend la réponse : à appeler hors du fil de l'écran). */
    private static <T extends Record> List<T> tout(HealthConnectManager h, Class<T> cls, Instant a, Instant b) throws Exception {
        final List<T> liste = new ArrayList<>();
        long jeton = -1;
        for (int page = 0; page < 60; page++) {
            ReadRecordsRequestUsingFilters.Builder<T> rb = new ReadRecordsRequestUsingFilters.Builder<>(cls)
                .setTimeRangeFilter(new TimeInstantRangeFilter.Builder().setStartTime(a).setEndTime(b).build())
                .setPageSize(5000);
            if (jeton != -1) rb.setPageToken(jeton);
            final CountDownLatch fin = new CountDownLatch(1);
            final Object[] res = new Object[2];
            h.readRecords(rb.build(), Executors.newSingleThreadExecutor(), new OutcomeReceiver<ReadRecordsResponse<T>, HealthConnectException>() {
                @Override public void onResult(ReadRecordsResponse<T> r) { res[0] = r; fin.countDown(); }
                @Override public void onError(HealthConnectException e) { res[1] = e; fin.countDown(); }
            });
            if (!fin.await(60, TimeUnit.SECONDS)) throw new Exception("Santé Connect ne répond pas.");
            if (res[1] != null) throw (Exception) res[1];
            @SuppressWarnings("unchecked") ReadRecordsResponse<T> r = (ReadRecordsResponse<T>) res[0];
            liste.addAll(r.getRecords());
            jeton = r.getNextPageToken();
            if (jeton == -1) break;
        }
        return liste;
    }

    /** Lit les « jours » derniers jours. Renvoie le paquet JSON (texte). */
    static String lire(Context c, int jours) throws Exception {
        if (!dispo(c)) throw new Exception("Santé Connect n'est pas disponible (Android 14 ou plus).");
        HealthConnectManager h = c.getSystemService(HealthConnectManager.class);
        Instant b = Instant.now(), a = b.minusSeconds(Math.max(1, Math.min(jours, 30)) * 86400L);
        List<String> src = new ArrayList<>();
        StringBuilder o = new StringBuilder("{");

        // 😴 nuits d'abord : elles servent de fenêtres pour le cœur, l'oxygène et le souffle
        List<long[]> fen = new ArrayList<>();
        StringBuilder sl = new StringBuilder();
        if (droit(c, DROITS[0])) for (SleepSessionRecord s : tout(h, SleepSessionRecord.class, a, b)) {
            long d = s.getStartTime().toEpochMilli(), f = s.getEndTime().toEpochMilli();
            fen.add(new long[]{d, f});
            if (sl.length() > 0) sl.append(',');
            sl.append("{\"s\":").append(d).append(",\"e\":").append(f).append(",\"i\":").append(idx(src, s)).append(",\"st\":[");
            boolean prem = true;
            for (SleepSessionRecord.Stage st : s.getStages()) {
                if (!prem) sl.append(','); prem = false;
                sl.append('[').append(st.getType()).append(',').append(st.getStartTime().toEpochMilli()).append(',').append(st.getEndTime().toEpochMilli()).append(']');
            }
            sl.append("]}");
        }
        o.append("\"sl\":[").append(sl).append(']');

        StringBuilder x = new StringBuilder();
        if (droit(c, DROITS[1])) for (HeartRateVariabilityRmssdRecord r : tout(h, HeartRateVariabilityRmssdRecord.class, a, b)) {
            long t = r.getTime().toEpochMilli(); if (dans(fen, t)) pt(x, t, Math.round(r.getHeartRateVariabilityMillis() * 10) / 10.0, idx(src, r));
        }
        o.append(",\"hrv\":[").append(x).append(']');

        x = new StringBuilder();
        if (droit(c, DROITS[2])) for (HeartRateRecord r : tout(h, HeartRateRecord.class, a, b)) {
            int i = idx(src, r);
            for (HeartRateRecord.HeartRateSample e : r.getSamples()) { long t = e.getTime().toEpochMilli(); if (dans(fen, t)) pt(x, t, e.getBeatsPerMinute(), i); }
        }
        o.append(",\"hr\":[").append(x).append(']');

        x = new StringBuilder();
        if (droit(c, DROITS[3])) for (RestingHeartRateRecord r : tout(h, RestingHeartRateRecord.class, a, b)) pt(x, r.getTime().toEpochMilli(), r.getBeatsPerMinute(), idx(src, r));
        o.append(",\"rhr\":[").append(x).append(']');

        x = new StringBuilder();
        if (droit(c, DROITS[4])) for (OxygenSaturationRecord r : tout(h, OxygenSaturationRecord.class, a, b)) {
            long t = r.getTime().toEpochMilli(); if (dans(fen, t)) pt(x, t, Math.round(r.getPercentage().getValue() * 10) / 10.0, idx(src, r));
        }
        o.append(",\"o2\":[").append(x).append(']');

        x = new StringBuilder();
        if (droit(c, DROITS[5])) for (RespiratoryRateRecord r : tout(h, RespiratoryRateRecord.class, a, b)) {
            long t = r.getTime().toEpochMilli(); if (dans(fen, t)) pt(x, t, Math.round(r.getRate() * 10) / 10.0, idx(src, r));
        }
        o.append(",\"rr\":[").append(x).append(']');

        x = new StringBuilder();
        if (droit(c, DROITS[6])) for (StepsRecord r : tout(h, StepsRecord.class, a, b)) pt(x, r.getStartTime().toEpochMilli(), r.getCount(), idx(src, r));
        o.append(",\"pas\":[").append(x).append(']');

        o.append(",\"src\":[");
        for (int i = 0; i < src.size(); i++) { if (i > 0) o.append(','); o.append(Json.texte(src.get(i))); }
        o.append("],\"de\":").append(a.toEpochMilli()).append(",\"a\":").append(b.toEpochMilli()).append('}');
        return o.toString();
    }

    private static int idx(List<String> src, Record r) {
        String p = "";
        try { p = r.getMetadata().getDataOrigin().getPackageName(); } catch (Exception ignored) {}
        int i = src.indexOf(p);
        if (i < 0) { src.add(p); i = src.size() - 1; }
        return i;
    }

    private static boolean dans(List<long[]> fen, long t) {
        for (long[] f : fen) if (t >= f[0] && t <= f[1]) return true;
        return false;
    }

    private static void pt(StringBuilder x, long t, double v, int i) {
        if (x.length() > 0) x.append(',');
        x.append('[').append(t).append(',');
        if (v == Math.floor(v)) x.append((long) v); else x.append(v);
        x.append(',').append(i).append(']');
    }
}
