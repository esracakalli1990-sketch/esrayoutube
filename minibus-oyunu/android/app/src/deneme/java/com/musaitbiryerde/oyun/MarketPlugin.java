package com.musaitbiryerde.oyun;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Deneme sürümü: ödeme kütüphanesi yok, paketler oyunda bedava eklenir. Gerçeği src/magaza içinde. */
@CapacitorPlugin(name = "Market")
public class MarketPlugin extends Plugin {

    @Override
    public void load() {
        getBridge().getWebView().addJavascriptInterface(new KayitDefteri(getContext()), "KayitDefteri");
    }

    @PluginMethod
    public void urunler(PluginCall call) {
        call.resolve(new JSObject().put("deneme", true).put("urunler", new JSArray()));
    }
}
