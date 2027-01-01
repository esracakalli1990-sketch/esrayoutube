# Müsait Bir Yerde (minibüs oyunu)

Tarayıcıda çalışan 3D minibüs oyunu. Derleme adımı yok.

    cd minibus-oyunu && python3 -m http.server 8000   # sonra http://localhost:8000

İnternet gerekmez. Mağaza hazırlığı için `YAYIN.md`.

| Dosya | Görevi |
|---|---|
| `js/ayarlar.js` | Fiyatlar, duraklar, günlük hatlar, geliştirmeler, son sefer saati |
| `js/cekirdek.js` | Ortak durum, olaylar, kayıt (localStorage) |
| `js/sahne.js` | Çizici, malzemeler, ıslak zemin yansıması, sinema efektleri, kalite düzeyi, akıcılık için kendiliğinden çözünürlük ayarı, açılışta ısıtma |
| `js/harita.js` | Yol ağı kuralları: ızgara, şeritler, refüj, köşe virajları |
| `js/sofor.js` | Şoför enerjisi, yemek, uyku, tecrübe ve beceriler. Dolu enerji bir gündüzü çıkarır; gece vardiyası (`ayarlar.js` `vardiya`) aynı günün isteğe bağlı devamıdır |
| `js/cevre.js` | Gökyüzü, güneş, deniz, hava durumu (yağmur, kar, yol tutuşu), gece-gündüz |
| `js/dunya.js` | Yollar, apartmanlar, dükkânlar, ağaçlar, duraklar, trafik ışıkları |
| `js/modeller.js` | Hazır araç modelleri (üretilmiş dosya, elle düzenlenmez) |
| `uret/` | `modeller.js` ve `doku/arac-*.webp` üreten betikler: `python yap.py <çıktı> <glb klasörü>` (numpy, pillow, meshoptimizer); kaynaklar YAYIN.md içinde, dosya adı model kimliğinin ilk 8 harfi |
| `js/araclar.js` | Araç kaplaması ve ayrıntı düzeyleri, trafik arabaları |
| `js/insan.js` | İnsanlar: hareket seçimi, ayrıntı düzeyi, kişi başına tek çizim (`R.insan(no)`, `g.poz`) |
| `js/salon.js` | Minibüsün içi: koltuklar, oturan ve ayaktaki yolcular, şoför |
| `js/insanlar.js` | 36 kişinin modeli ve 13 hareket (üretilmiş dosya, elle düzenlenmez) |
| `uret/insan/` | `insanlar.js` ve `doku/insan-*.webp` üretimi: önce `cikar.js` + `cikar.html` (tarayıcıda FBX okur, three.js FBXLoader ister), sonra `paket.py` |
| `js/minibus.js` | Minibüs modeli, sürüş, çarpışma, kamera |
| `js/trafik.js` | Diğer arabalar, şerit değiştirme, kornaya yol verme, aynı hattaki rakip minibüsler |
| `js/yolcu.js` | Biniş (ücret otomatik), iniş |
| `js/rota.js` | Yol bulma ve mavi oklar (otopark çıkışı, benzinlik, yıkama) |
| `js/bakim.js` | Km, yakıt, benzinlik, arıza ve yol yardımı |
| `js/para.js` | Galeri, kredi, senet |
| `js/atolye.js` | Atölye: kaplama resimleri, jantlar, dış ve iç parçalar, setler, gösteriş yıldızı, arka yazı denetimi (seçenekler ve fiyatlar `ayarlar.js` içinde `sus`, `setler`) |
| `js/market.js` | Gerçek parayla oyun parası: Google Play ödemesi ya da deneme kipi; paketler `ayarlar.js` içinde |
| `android/` | Android uygulaması: tam ekran, kalıcı kayıt, Play ödemesi. Paketleme `YAYIN.md` içinde |
| `js/sehir.js` | Geçitteki yayalar, kaldırımda yürüyenler, günlük görev |
| `js/aksam.js` | Yıkama, çay masası sohbeti, günün hesabı |
| `js/radyo.js` | Radyo kanalları ve oyuncunun kendi müziği |
| `js/efekt.js` | Duman, su, köpük parçacıkları |
| `js/surus.js` | Sol/sağ tuşları, şeritte tutma yardımı, tehlike uyarısı, titreşim |
| `js/arayuz.js` | Göstergeler, direksiyon ve klavye, menüler, ayarlar ekranı |
| `js/ses.js` | Kayıtlı sesler, motor, konuşma sırası |
| `js/replikler.js` | Yolcu replikleri ve `ses/yolcu.mp3` içindeki yerleri |
| `js/sozler.js` | Şoförler, usta, galerici, spikerler: sözler ve `ses/kisiler.mp3` içindeki yerleri |
| `js/gercek.js` | Gerçek hat (deneme): Kocamustafapaşa – Yusufpaşa. Şehri kenara alıp gerçek haritayı kurar; `gercek: true` işaretli sistemler burada da çalışır |
| `js/cephe.js` | Gerçek hattın bina cepheleri: kaplama, pencere ve vitrin çeşitleri, çıkma, balkon; künye alanları dosya başında |
| `js/anit.js` | Bilinen yerler (cami, türbe, medrese, sebil, okul), bahçe duvarları, kapılar, kafe çardakları |
| `js/veri/kmp-cephe.js` | İlk 200 metrenin bina künyeleri; bütün hattın sokak eşyası (ağaç, park, direk, duba, duvar) yön yön |
| `js/veri/kmp-cephe2.js` | Yusufpaşa'ya kadar kalan künyeler. Elle değiştirilmez: `uret/harita/kunye.txt` düzenlenir, `python3 uret/harita/kunye.py` çalıştırılır |
| `js/veri/kmp.js` | Gerçek hattın harita verisi (üretilmiş dosya, elle düzenlenmez; yalnız bu hatta girince yüklenir) |
| `uret/harita/` | Harita verisini üretir: `cek.py` indirir, `rota.py` güzergâhı, `hazirla.py <veri klasörü> js/veri/kmp.js` oyun verisini çıkarır (shapely, numpy) |
| `js/oyun.js` | Oyun döngüsü, gün akışı |

Telefonda oyun hep yan durur: destekleyen tarayıcıda tam ekran ve yön kilidi, desteklemeyende (iPhone) `G.ekranOlc` sahneyi 90 derece çevirir.

## Yeni özellik eklemek

- Harita düz bir ızgarada hesaplanır, `D.W` onu kıvırıp dünyaya taşır (`sahne.js`). Oyun kuralları `G.bus.l` ızgara konumunu kullanır.
- Yeni hat: `ayarlar.js` içindeki `hatlar` listesine kavşak sırası eklenir. Yeni durak adı için replik kaydı da gerekir.
- Durak, fiyat, geliştirme: `ayarlar.js`. Yeni bir geliştirmenin etkisi, ilgili sistemde `G.kayit.seviye.<ad>` okunarak yazılır.
- Modifiye parçası, lastik, hava sırası: `ayarlar.js` (`modifiye`, `lastik`, `hava`); görünen parçaları `minibus.js` çizer.
- Yeni araç, arıza, süs, içecek: `ayarlar.js`. Yeni radyo şarkısı: `ses/` klasörüne dosya, `radyo.js` içindeki `KANAL` listesine adı.
- Yeni mekân: `dunya.js` içinde `D.mekan` ve `OZEL`; `rota.js` kapılarını kullanarak yol gösterir.
- Yeni sistem: yeni bir dosyada `G.sistem({ kur(){}, gunBasi(){}, guncelle(dt){} })`, sonra `index.html` içinde `oyun.js` öncesine eklenir.
- Oyuncu ayarı: varsayılanı `cekirdek.js` içindeki `G.tercih`, düğmesi `arayuz.js` içindeki `ayarlar()`. Kamera açıları: `ayarlar.js`, `kamera`.
- Olaylar: `G.on(ad, fn)`: `bindi`, `indi`, `kazanc`, `kaza`, `ceza`, `kapi`, `gunSonu`, `aksam`, `ariza`, `gider`, `radyo`, `soz`, `ipucu`.

## Sıradaki fikirler

Öğrenci ve 65 yaş tarifesi, polis çevirmesi, yeni hatlar, ikinci şoför tutma.
