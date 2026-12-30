package com.musaitbiryerde.oyun;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONException;

/**
 * Google Play ödemesi. Kart bilgisini oyun hiç görmez.
 * Akış: ödeme tamamlanır -> "satinAlindi" -> oyun parayı kaydeder -> teslimEdildi -> Play'de tüketilir (yeniden alınabilir).
 * Teslim edilmeyen satın alma her bağlantıda yeniden bildirilir.
 */
@CapacitorPlugin(name = "Market")
public class MarketPlugin extends Plugin implements PurchasesUpdatedListener {

    private BillingClient play;
    private final Map<String, ProductDetails> urunler = new ConcurrentHashMap<>();
    private PluginCall bekleyen;

    @Override
    public void load() {
        getBridge().getWebView().addJavascriptInterface(new KayitDefteri(getContext()), "KayitDefteri");
        if (BuildConfig.DENEME) return;
        play = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    private void bagli(PluginCall call, Runnable is) {
        if (play == null) { call.reject("deneme"); return; }
        if (play.isReady()) { is.run(); return; }
        play.startConnection(new BillingClientStateListener() {
            private boolean bitti;

            @Override
            public void onBillingSetupFinished(BillingResult r) {
                if (bitti) return;
                bitti = true;
                if (tamam(r)) is.run(); else call.reject("play", String.valueOf(r.getResponseCode()));
            }

            @Override
            public void onBillingServiceDisconnected() {}
        });
    }

    private static boolean tamam(BillingResult r) {
        return r.getResponseCode() == BillingResponseCode.OK;
    }

    @PluginMethod
    public void urunler(PluginCall call) {
        if (BuildConfig.DENEME) {
            call.resolve(new JSObject().put("deneme", true).put("urunler", new JSArray()));
            return;
        }
        List<QueryProductDetailsParams.Product> liste = new ArrayList<>();
        try {
            for (Object id : call.getArray("idler").toList())
                liste.add(QueryProductDetailsParams.Product.newBuilder().setProductId(String.valueOf(id)).setProductType(BillingClient.ProductType.INAPP).build());
        } catch (JSONException e) { call.reject("idler"); return; }
        bagli(call, () -> play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(liste).build(), (r, sonuc) -> {
            if (!tamam(r)) { call.reject("play", String.valueOf(r.getResponseCode())); return; }
            JSArray cikti = new JSArray();
            for (ProductDetails u : sonuc.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails f = u.getOneTimePurchaseOfferDetails();
                if (f == null) continue;
                urunler.put(u.getProductId(), u);
                cikti.put(new JSObject().put("id", u.getProductId()).put("fiyat", f.getFormattedPrice()));
            }
            call.resolve(new JSObject().put("deneme", false).put("urunler", cikti));
        }));
    }

    @PluginMethod
    public void al(PluginCall call) {
        ProductDetails u = urunler.get(call.getString("id", ""));
        if (u == null) { call.reject("urun"); return; }
        bagli(call, () -> getActivity().runOnUiThread(() -> {
            if (bekleyen != null) { call.reject("mesgul"); return; }
            BillingFlowParams.ProductDetailsParams.Builder p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(u);
            String teklif = u.getOneTimePurchaseOfferDetails() == null ? null : u.getOneTimePurchaseOfferDetails().getOfferToken();
            if (teklif != null && !teklif.isEmpty()) p.setOfferToken(teklif);
            bekleyen = call;
            BillingResult r = play.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder().setProductDetailsParamsList(List.of(p.build())).build());
            if (!tamam(r)) bitir("hata");
        }));
    }

    @Override
    public void onPurchasesUpdated(BillingResult r, List<Purchase> alinan) {
        String sonuc = "hata";
        if (tamam(r) && alinan != null) {
            sonuc = "tamam";
            for (Purchase p : alinan) if (!bildir(p)) sonuc = "bekliyor";
        } else if (r.getResponseCode() == BillingResponseCode.USER_CANCELED) sonuc = "iptal";
        else if (r.getResponseCode() == BillingResponseCode.ITEM_ALREADY_OWNED) { sahipOlunanlar(); sonuc = "tamam"; }
        bitir(sonuc);
    }

    private void bitir(String sonuc) {
        getActivity().runOnUiThread(() -> {
            if (bekleyen != null) bekleyen.resolve(new JSObject().put("sonuc", sonuc));
            bekleyen = null;
        });
    }

    /** Ödenmişse oyuna bildirir; ödemesi bekliyorsa false. */
    private boolean bildir(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return false;
        for (String id : p.getProducts())
            notifyListeners("satinAlindi", new JSObject().put("jeton", p.getPurchaseToken()).put("id", id).put("adet", p.getQuantity()), true);
        return true;
    }

    private void sahipOlunanlar() {
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, liste) -> {
            if (tamam(r)) for (Purchase p : liste) bildir(p);
        });
    }

    @PluginMethod
    public void bekleyenler(PluginCall call) {
        bagli(call, () -> { sahipOlunanlar(); call.resolve(); });
    }

    @PluginMethod
    public void teslimEdildi(PluginCall call) {
        String jeton = call.getString("jeton");
        if (jeton == null) { call.reject("jeton"); return; }
        bagli(call, () -> play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(jeton).build(), (r, t) -> {
            if (tamam(r)) call.resolve(); else call.reject("play", String.valueOf(r.getResponseCode()));
        }));
    }

    /** Uygulamaya dönünce: dışarıda onaylanan bekleyen ödemeleri yakala. */
    @Override
    protected void handleOnResume() {
        if (play != null && play.isReady()) sahipOlunanlar();
    }

    @Override
    protected void handleOnDestroy() {
        if (play != null) play.endConnection();
    }
}
