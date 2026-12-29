# Müsait Bir Yerde (minibüs oyunu, ilk sürüm)

Tarayıcıda çalışan 3D minibüs oyunu. Derleme adımı yok.

    cd minibus-oyunu && python3 -m http.server 8000   # sonra http://localhost:8000

İnternet gerekir: Three.js 0.150.1 ve yazı tipi CDN'den gelir.

| Dosya | Görevi |
|---|---|
| `js/ayarlar.js` | Fiyatlar, duraklar, hat, geliştirmeler, yolcu sözleri |
| `js/cekirdek.js` | Ortak durum, olaylar, kayıt (localStorage) |
| `js/dunya.js` | Yollar, binalar, duraklar, ışıklar, gece-gündüz |
| `js/minibus.js` | Model, sürüş, çarpışma, kamera |
| `js/trafik.js` | Diğer arabalar |
| `js/yolcu.js` | Biniş (ücret otomatik), iniş |
| `js/arayuz.js` | Göstergeler, direksiyon ve klavye, menüler |
| `js/ses.js` | Sesler |
| `js/oyun.js` | Oyun döngüsü, gün akışı |

Telefonda oyun hep yan durur: destekleyen tarayıcıda tam ekran ve yön kilidi, desteklemeyende (iPhone) `G.ekranOlc` sahneyi 90 derece çevirir.

## Yeni özellik eklemek

- Durak, söz, fiyat, geliştirme: `ayarlar.js`. Yeni bir geliştirmenin etkisi, ilgili sistemde `G.kayit.seviye.<ad>` okunarak yazılır.
- Yeni sistem: yeni bir dosyada `G.sistem({ kur(){}, gunBasi(){}, guncelle(dt){} })`, sonra `index.html` içinde `oyun.js` öncesine eklenir.
- Olaylar: `G.on(ad, fn)`: `bindi`, `indi`, `kazanc`, `kaza`, `ceza`, `kapi`, `gunSonu`, `soz`, `ipucu`.

## Sıradaki fikirler

Rakip minibüs, yayalar, yakıt istasyonu, hava durumu, yeni hatlar, araç rengi ve süsleri, öğrenci ve 65 yaş tarifesi, çevirme, görevler.
