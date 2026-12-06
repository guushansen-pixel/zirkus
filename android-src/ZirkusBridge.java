package __PACKAGE__;

import android.app.Activity;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/**
 * Native Bruecke "ZkAndroid" (seit Zirkus 1.2): nur Fotos fuer die Foto-Route im
 * Merkpalast. Der WebView hat keinen WebChromeClient, ein Datei-Input oeffnet dort
 * nichts. Kamera oder Galerie ueber PalastFoto; Ergebnis per window.zkPhoto(ok, fehler),
 * das Bild holt die Web-App dann mit takePhoto() (Base64-JPEG, hoechstens 1024 px).
 */
public class ZirkusBridge {
    private final Activity activity;
    private final WebView webView;
    private volatile String photo = null;

    ZirkusBridge(Activity a, WebView w) { activity = a; webView = w; }

    @JavascriptInterface
    public void photoPick(final boolean camera) {
        activity.runOnUiThread(() -> {
            if (!PalastFoto.start(activity, camera)) js("zkPhoto", "false," + org.json.JSONObject.quote(camera ? "Keine Kamera-App gefunden" : "Keine Galerie gefunden"));
        });
    }

    @JavascriptInterface
    public String takePhoto() { String p = photo; photo = null; return p == null ? "" : p; }

    /** Aus MainActivity.onActivityResult. true, wenn das Ergebnis uns gehoert. */
    boolean onResult(int requestCode, int resultCode, final Intent data) {
        if (requestCode != PalastFoto.REQ_PHOTO) return false;
        if (resultCode != Activity.RESULT_OK) { PalastFoto.file(activity).delete(); js("zkPhoto", "false,''"); return true; }
        new Thread(() -> {
            try {
                photo = PalastFoto.read(activity, data);
                js("zkPhoto", "true,''");
            } catch (Exception e) {
                js("zkPhoto", "false," + org.json.JSONObject.quote(String.valueOf(e.getMessage())));
            }
        }, "PalastFoto").start();
        return true;
    }

    private void js(String fn, String arg) {
        webView.post(() -> webView.evaluateJavascript("window." + fn + " && window." + fn + "(" + arg + ")", null));
    }
}
