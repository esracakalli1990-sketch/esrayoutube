package com.musaitbiryerde.oyun;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

/** Oyun kaydı: web deposu diske geç yazdığı için kayıt burada, anında ve kalıcı tutulur. JavaScript'te window.KayitDefteri. */
public class KayitDefteri {

    private final SharedPreferences depo;

    KayitDefteri(Context c) {
        depo = c.getSharedPreferences("oyun", Context.MODE_PRIVATE);
    }

    @JavascriptInterface
    public String oku(String ad) {
        return depo.getString(ad, null);
    }

    @JavascriptInterface
    public boolean yaz(String ad, String deger) {
        return depo.edit().putString(ad, deger).commit();
    }
}
