# Google Play'e giden yol

Oyun internetsiz çalışır; bütün dosyalar klasörün içindedir. Android projesi `android/` klasöründedir (Capacitor 9, Node 24, Java 21, Android SDK 37).

## Paketleme

- Hazırlık: `npm install`. Oyun değiştikçe: `npm run android:guncelle`.
- Elle kurulan deneme APK'sı: `android/` içinde `./gradlew assembleDenemeRelease`. Markette para çekilmez, paket doğrudan eklenir. Ödeme kütüphanesi içermez (`src/deneme`; gerçeği `src/magaza`). Paket adı `com.musaitbiryerde.deneme` olduğu için mağaza sürümüyle yan yana kurulabilir.
- Mağaza paketi: `./gradlew bundleMagazaRelease`. İmza bilgisi `android/imza.properties` dosyasından okunur (`dosya`, `sifre`, `ad`, `adSifre`); bu dosya ve anahtar depoya girmez. Anahtarın yedeğini saklayın.
- Deneme APK'sı, üretildiği bilgisayarın deneme anahtarıyla imzalanır. Başka bilgisayarda üretilen yenisi eskisinin üstüne kurulmaz; önce eskisi silinir, kayıt da onunla gider.
- Her yeni yüklemede `android/app/build.gradle` içindeki `versionCode` bir artırılır.

## Market (gerçek parayla oyun parası)

Kod hazır: `js/market.js` ve `android/app/src/magaza/java/com/musaitbiryerde/oyun/MarketPlugin.java` (Google Play Billing). Gerçek satış yalnız Play üzerinden kurulan mağaza sürümünde çalışır. Açmak için:

1. Play Console'da geliştirici ve ödeme (satıcı) hesabını tamamlayın.
2. Mağaza paketini kapalı teste yükleyin.
3. "Tek seferlik ürünler" bölümünde `js/ayarlar.js` içindeki kimliklerle üç ürün açın: `para_3000`, `para_10000`, `para_30000`. Fiyatı orada siz belirlersiniz; oyun Play'den gelen fiyatı gösterir.
4. Lisans denemesi hesabıyla satın almayı, iptali ve bekleyen ödemeyi deneyin.

Bilinen sınır: ödemeler telefonda işlenir, sunucu doğrulaması yoktur. Kırılmış telefonda bedava para alınabilir; oyun çevrimdışı ve tek kişilik olduğu için bu yalnız o oyuncunun kaydını etkiler. İade edilen satın almada verilen oyun parası geri alınmaz.

## Yayından önce yapılacaklar

- [ ] En az üç gerçek telefonda deneme (biri zayıf bir model)
- [x] Android geri tuşu: duraklat menüsünü açar
- [x] Kayıt telefonun kalıcı deposunda (`KayitDefteri.java`)
- [x] Uygulama simgesi
- [ ] Mağaza ekran görüntüleri, tanıtım görseli
- [ ] Gizlilik politikası sayfası, içerik derecelendirme anketi (uygulama içi satın alma var diye işaretleyin)
- [ ] Play Console geliştirici hesabı, ödeme hesabı, market ürünleri ve kapalı test

## Kullanılan dış parçalar

Three.js (MIT), Baloo 2 yazı tipi (SIL OFL 1.1, `yazi/OFL.txt`). Yaprak ve kabuk dokuları (`doku/agac.webp`, `doku/cim.webp`) ez-tree paketinden (MIT) alınıp birleştirildi; palmiye ve toprak bölümü kendi üretimimiz. Kabuk ve zemin dokularının ilk kaynağı Poly Haven ile texturecan: mağazaya çıkmadan önce texturecan kullanım koşullarını bir kez kontrol edin. Diğer modeller ve dokular oyunun kendi koduyla üretilir. Radyo şarkıları (`ses/r-*.mp3`) kodla bestelendi, dış kaynak içermez. `ses/` içindeki konuşma ve efektler ElevenLabs hesabıyla üretildi: mağazaya çıkmadan önce üretim anındaki planın ticari kullanım hakkını kapsadığını kontrol edin.

### Gerçek hat haritası (ODbL)

Yollar, bina yerleri, duraklar ve dükkân türleri Overture Maps'ten (2026-12-16.0), çoğu OpenStreetMap kaynaklı; yükseklikler açık SRTM / Terrain Tiles verisi. ODbL şartları: oyunda "© OpenStreetMap katkıcıları" yazısı kalmalı; `js/veri/kmp.js` türetilmiş veritabanı sayılabilir, isteyene aynı lisansla verilmesi gerekir. Mağazaya çıkmadan önce bu madde ve yükseklik verisinin kaynak yazısı bir kez daha kontrol edilmeli. Kocamustafapaşa–Yusufpaşa arasının kat, renk ve dükkân bilgisi Mapillary sokak fotoğraflarına (CC BY-SA 4.0, 2019) bakılarak elle yazıldı; fotoğrafların kendisi oyunda ya da depoda yok. Google Haritalar verisi kullanılmadı ve kullanılmamalı. Oyunda gerçek işletme adı yok, yalnız dükkân türü var.

### İnsan modelleri (MIT)

Microsoft Rocketbox (https://github.com/microsoft/Microsoft-Rocketbox), telif Microsoft Corporation. Ticari kullanıma açık; lisans metni `doku/rocketbox-LICENSE.txt` uygulamada kalmalı. Kullanılan 36 kişi `uret/insan/liste.txt` içinde. Modeller sadeleştirildi, dokular küçültülüp birleştirildi, hareketler kısaltıldı.

### Araç modelleri (CC BY 4.0)

Lisans: https://creativecommons.org/licenses/by/4.0/ . Ticari kullanıma açık, isim verme şartı var: ayarlar ekranındaki "Emeği geçenler" bölümü silinmemeli. Modeller birleştirildi, sadeleştirildi, yeniden boyandı; marka armaları ve plakalar kaldırıldı. Lisans bilgisi model dosyalarının içinden okundu: mağazaya çıkmadan önce model sayfalarında da kontrol edin. Gövde biçimleri gerçek araçlara benziyor: oyunda marka adı geçmez, tanıtımda da geçmemeli.

| Oyundaki ad | Model | Yapan | Kaynak |
|---|---|---|---|
| ducato | 2014 Fiat Ducato | razor24 | https://sketchfab.com/3d-models/2014-fiat-ducato-8a651ad182414bb0a8b6c6d8d5bd7c01 |
| master | Renault Master Minibus 2005 | BlueMesh | https://sketchfab.com/3d-models/renault-master-minibus-2005-ea6ccab9938145cbbeae0f527af91334 |
| emektar | (FREE) Żuk 3D model | Karol Miklas | https://sketchfab.com/3d-models/free-zuk-3d-model-bb4OJb5V4L0hgYjM3vtGvPB7ZMt |
| hatch | Modern Hatchback - Low Poly model | Daniel Zhabotinsky | https://sketchfab.com/3d-models/modern-hatchback-low-poly-model-055ff8a21b8d4d279debca089e2fafcd |
| sedan | Generic sedan 2010 - Low poly model | Daniel Zhabotinsky | https://sketchfab.com/3d-models/generic-sedan-2010-low-poly-model-7fd6e15785fa4aa9bfd6e31eb7c97ba6 |
| suv | Generic SUV - Low poly model | Daniel Zhabotinsky | https://sketchfab.com/3d-models/generic-suv-low-poly-model-2866efdfa943484391ef8313768e074d |
| kamyonet | Light Commercial Truck '07- Low poly model | Daniel Zhabotinsky | https://sketchfab.com/3d-models/light-commercial-truck-07-low-poly-model-3be03b6a43aa41898c9ca806b8787052 |
| logan | Renault Logan 2004 | Denis Petrushin | https://sketchfab.com/3d-models/renault-logan-2004-e4f9463f6e004b90bb977d12f6375b9c |
| murat | Old Car - VAZ 2107 | Arkady Gribachev | https://sketchfab.com/3d-models/old-car-vaz-2107-91270dab9d1a47c7ba7ffaaf8c8b0beb |
