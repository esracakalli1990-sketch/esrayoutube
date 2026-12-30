# Google Play'e giden yol

Oyun internetsiz çalışır; bütün dosyalar klasörün içindedir. Android paketi Capacitor ile yapılır.

1. `capacitor.config.json` içindeki `appId` değerini kendi adresinizle değiştirin. Yayından sonra değiştirilemez.
2. Android Studio kurulu bilgisayarda: `npm install`, `npm run android:ekle`, `npx cap open android`.
3. `AndroidManifest.xml` içinde ana etkinliğe `android:screenOrientation="sensorLandscape"` ekleyin.
4. Oyun değiştikçe: `npm run android:guncelle`.
5. İmzalı `.aab` üretip Play Console'a yükleyin.

## Yayından önce yapılacaklar

- [ ] En az üç gerçek telefonda deneme (biri zayıf bir model)
- [ ] Android geri tuşu: duraklat menüsünü açsın
- [ ] Kaydın telefonda kalıcı depoya taşınması
- [ ] Uygulama simgesinin son hali, mağaza ekran görüntüleri, tanıtım görseli
- [ ] Gizlilik politikası sayfası, içerik derecelendirme anketi
- [ ] Play Console geliştirici hesabı ve kapalı test

## Kullanılan dış parçalar

Three.js (MIT), Baloo 2 yazı tipi (SIL OFL 1.1, `yazi/OFL.txt`). Yaprak ve kabuk dokuları (`doku/agac.webp`, `doku/cim.webp`) ez-tree paketinden (MIT) alınıp birleştirildi; palmiye ve toprak bölümü kendi üretimimiz. Kabuk ve zemin dokularının ilk kaynağı Poly Haven ile texturecan: mağazaya çıkmadan önce texturecan kullanım koşullarını bir kez kontrol edin. Diğer modeller ve dokular oyunun kendi koduyla üretilir. Radyo şarkıları (`ses/r-*.mp3`) kodla bestelendi, dış kaynak içermez. `ses/` içindeki konuşma ve efektler ElevenLabs hesabıyla üretildi: mağazaya çıkmadan önce üretim anındaki planın ticari kullanım hakkını kapsadığını kontrol edin.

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
