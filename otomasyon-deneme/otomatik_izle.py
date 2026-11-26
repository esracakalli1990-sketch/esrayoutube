# DenemeTube otomasyon alıştırması
# --------------------------------
# Bu program bir tarayıcı açar ve KENDİ deneme sitemizde (site/ klasörü) şunları yapar:
#   1. Ana sayfayı açar
#   2. İlk videoya tıklar, videoyu oynatır, birkaç saniye izler
#   3. Beğen butonuna basar
#   4. "Sıradaki" listesinden başka bir videoya geçer
#   5. Ana sayfaya döner ve izlenme sayılarını okur
# Her adımda ekran görüntüsü alır (ekran-goruntuleri/ klasörüne).
#
# Çalıştırma:   py otomatik_izle.py              (tarayıcı penceresi görünür)
#               py otomatik_izle.py --gorunmez   (pencere açmadan, arka planda)
#
# Not: Bu script sadece bu klasördeki site/ dosyalarını açar. İnternete bağlanmaz.

import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

KLASOR = Path(__file__).resolve().parent            # bu dosyanın bulunduğu klasör
SITE = KLASOR / "site"                               # deneme sitemiz
GORUNTU = KLASOR / "ekran-goruntuleri"               # ekran görüntülerinin kaydedileceği yer
IZLEME_SANIYESI = 8                                  # her videoyu kaç saniye izleyelim


def adres(sayfa_adi):
    """site/ klasöründeki bir dosyanın tarayıcının anlayacağı adresini verir (file:///...)."""
    return (SITE / sayfa_adi).as_uri()


def ekran_goruntusu(sayfa, ad):
    GORUNTU.mkdir(exist_ok=True)
    yol = GORUNTU / f"{ad}.png"
    sayfa.screenshot(path=str(yol))
    print(f"   📸 Ekran görüntüsü: {yol.name}")


def videoyu_izle(sayfa, saniye):
    """Sayfadaki videoyu oynatır, belirtilen süre bekler, kaçıncı saniyede olduğunu döndürür."""
    video = sayfa.locator("#oynatici")               # sayfadaki video oynatıcıyı bul
    video.wait_for()                                 # yüklenmesini bekle
    video.evaluate("v => v.play()")                  # "oynat" düğmesine basmakla aynı şey
    sayfa.wait_for_timeout(saniye * 1000)            # bekle (milisaniye cinsinden)
    return video.evaluate("v => v.currentTime")      # videonun şu anki saniyesini oku


def main():
    gorunmez = "--gorunmez" in sys.argv

    with sync_playwright() as p:
        # 1) Tarayıcıyı başlat
        print("1) Tarayıcı açılıyor...")
        # TARAYICI_YOLU ortam değişkeni verilirse o tarayıcı kullanılır (normalde gerekmez;
        # "py -m playwright install chromium" komutuyla kurulan tarayıcı otomatik bulunur).
        tarayici = p.chromium.launch(
            headless=gorunmez,
            executable_path=os.environ.get("TARAYICI_YOLU") or None,
            args=["--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files"],
        )
        sayfa = tarayici.new_page(viewport={"width": 1280, "height": 760})

        # 2) Ana sayfayı aç
        print("2) Ana sayfa açılıyor...")
        sayfa.goto(adres("index.html"))
        ekran_goruntusu(sayfa, "1-ana-sayfa")

        # 3) İlk videoya tıkla ve izle
        print("3) Birinci videoya tıklanıyor...")
        sayfa.locator('.kart[data-video="1"]').click()
        sayfa.wait_for_url("**/izle.html?v=1")       # sayfanın değişmesini bekle
        konum = videoyu_izle(sayfa, IZLEME_SANIYESI)
        print(f"   Video {konum:.1f}. saniyeye kadar oynadı.")
        ekran_goruntusu(sayfa, "2-video-1-izleniyor")

        # 4) Beğen butonuna bas
        print("4) Beğen butonuna basılıyor...")
        sayfa.locator("#begen").click()
        print(f"   Beğeni sayısı: {sayfa.locator('#begeni').inner_text()}")
        ekran_goruntusu(sayfa, "3-begenildi")

        # 5) Sıradaki videoya geç
        print("5) Sıradaki videoya geçiliyor...")
        sayfa.locator('.siradaki a[data-video="2"]').click()
        sayfa.wait_for_url("**/izle.html?v=2")
        konum = videoyu_izle(sayfa, IZLEME_SANIYESI)
        print(f"   Video {konum:.1f}. saniyeye kadar oynadı.")
        ekran_goruntusu(sayfa, "4-video-2-izleniyor")

        # 6) Ana sayfaya dön ve izlenme sayılarını oku
        print("6) Ana sayfaya dönülüyor, izlenme sayıları okunuyor...")
        sayfa.locator("header a").click()
        sayfa.wait_for_url("**/index.html")
        for kart in sayfa.locator(".kart").all():
            baslik = kart.locator("h3").inner_text()
            izlenme = kart.locator(".izlenme").inner_text()
            print(f"   {baslik}: {izlenme} izlenme")
        ekran_goruntusu(sayfa, "5-ana-sayfa-son")

        tarayici.close()
        print("Bitti. Ekran görüntüleri:", GORUNTU)


if __name__ == "__main__":
    main()
