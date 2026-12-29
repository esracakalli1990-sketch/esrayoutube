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
