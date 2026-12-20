package fr.mesapplis.activite;

import android.content.Context;
import android.graphics.Rect;
import android.net.Uri;

import com.google.mlkit.vision.barcode.BarcodeScanner;
import com.google.mlkit.vision.barcode.BarcodeScannerOptions;
import com.google.mlkit.vision.barcode.BarcodeScanning;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

/** 📷 Essai 96 : lit le texte d'une photo d'étiquette, sur le téléphone, sans internet (ML Kit, modèle inclus dans l'APK).
 *  Rend chaque ligne avec sa position : le carnet (etiquette.js) retrouve les valeurs « pour 100 ». */
final class Etiquette {
    interface Retour { void fin(String json); }

    static void lire(Context ctx, Uri photo, Retour r) {
        try {
            InputImage img = InputImage.fromFilePath(ctx, photo);
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(img)
                .addOnSuccessListener(t -> r.fin(json(t)))
                .addOnFailureListener(e -> r.fin(erreur("lecture impossible (" + e.getMessage() + ")")));
        } catch (Throwable e) {
            r.fin(erreur("photo illisible (" + e.getMessage() + ")"));
        }
    }

    /** 🛒 Code-barres d'un produit (EAN-13, EAN-8, UPC) → {ok, code}. */
    static void lireCode(Context ctx, Uri photo, Retour r) {
        try {
            InputImage img = InputImage.fromFilePath(ctx, photo);
            BarcodeScanner sc = BarcodeScanning.getClient(new BarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8, Barcode.FORMAT_UPC_A, Barcode.FORMAT_UPC_E).build());
            sc.process(img).addOnSuccessListener(l -> {
                String c = null;
                for (Barcode b : l) if (b.getRawValue() != null) { c = b.getRawValue(); break; }
                try { r.fin(c == null ? erreur("aucun code-barres trouvé sur la photo") : new JSONObject().put("ok", true).put("code", c).toString()); }
                catch (Exception e) { r.fin(erreur("" + e)); }
            }).addOnFailureListener(e -> r.fin(erreur("lecture impossible (" + e.getMessage() + ")")));
        } catch (Throwable e) {
            r.fin(erreur("photo illisible (" + e.getMessage() + ")"));
        }
    }

    static String json(Text t) {
        try {
            JSONArray a = new JSONArray();
            for (Text.TextBlock b : t.getTextBlocks()) for (Text.Line l : b.getLines()) {
                Rect c = l.getBoundingBox();
                JSONObject o = new JSONObject().put("t", l.getText());
                if (c != null) o.put("x", c.left).put("y", c.top).put("w", c.width()).put("h", c.height());
                a.put(o);
            }
            return new JSONObject().put("ok", true).put("lignes", a).toString();
        } catch (Exception e) { return erreur("" + e); }
    }

    static String erreur(String m) {
        try { return new JSONObject().put("ok", false).put("erreur", m).toString(); } catch (Exception e) { return "{\"ok\":false}"; }
    }

    static String annule() { return "{\"ok\":false,\"annule\":true}"; }
}
