# DenemeTube otomasyon alıştırması: Windows kurulumu

Bu klasörde iki şey var:
- `site/`: YouTube benzeri küçük bir deneme sitesi (ana sayfa, izleme sayfası, 3 test videosu). Tamamen senin bilgisayarında çalışır, internete bağlanmaz.
- `otomatik_izle.py`: Bu siteyi otomatik gezen program. Ana sayfayı açar, videoya tıklar, izler, beğenir, sıradaki videoya geçer, ekran görüntüsü alır.

## Ne kadar yer kaplar?
| Parça | Yaklaşık boyut |
|---|---|
| Python | ~100 MB |
| Playwright paketi | ~50 MB |
| Playwright'ın tarayıcısı (Chromium) | ~400 MB |
| Bu klasör (site + videolar) | ~3 MB |
| **Toplam** | **yaklaşık yarım GB** |

Rakamlar yaklaşıktır; Windows'ta biraz farklı olabilir.

## Kurulum (bir kez yapılır, ~15 dakika)

### 1. Python'u kur
1. <https://www.python.org/downloads/> adresine git, sarı **Download Python** düğmesine bas.
2. İndirilen dosyayı aç. **İlk ekranda en alttaki "Add python.exe to PATH" kutusunu işaretle.** (Bu önemli.)
3. **Install Now**'a bas, bitince kapat.

### 2. Bu klasörü bilgisayarına koy
Sana gönderilen `otomasyon-deneme.zip` dosyasını sağ tıkla → **Tümünü ayıkla**. Örneğin `Belgeler\otomasyon-deneme` klasörüne çıkar.

### 3. Komut penceresini bu klasörde aç
1. Dosya Gezgini'nde `otomasyon-deneme` klasörüne gir.
2. Üstteki adres çubuğuna tıkla, `cmd` yaz, **Enter**'a bas. Siyah bir pencere açılır.

### 4. Playwright'ı ve tarayıcısını kur
Siyah pencereye sırayla şu iki satırı yaz (her birinden sonra Enter, bitmesini bekle):
```
py -m pip install playwright
py -m playwright install chromium
```
İkincisi tarayıcıyı indirir; internet hızına göre birkaç dakika sürebilir.

## Çalıştırma
`calistir.bat` dosyasına **çift tıkla**. (Ya da siyah pencerede `py otomatik_izle.py` yaz.)

Bir tarayıcı penceresi açılır ve kendi kendine:
1. Ana sayfayı açar,
2. Birinci videoya tıklar, 8 saniye izler,
3. Beğen'e basar,
4. Sıradaki videoya geçip 8 saniye izler,
5. Ana sayfaya döner ve izlenme sayılarını yazar.

Siyah pencerede her adım Türkçe yazılır. Ekran görüntüleri `ekran-goruntuleri` klasörüne kaydedilir.

**Not:** Her çalıştırmada sayaçlar sıfırdan başlar, çünkü program her seferinde temiz bir tarayıcı açar.

## Sorun çıkarsa
- **"py tanınmıyor" hatası:** Python kurulurken "Add python.exe to PATH" işaretlenmemiştir. Python kurulum dosyasını tekrar açıp **Modify** → devam → **Add Python to environment variables** seçeneğini işaretle.
- **Windows "bu dosya zarar verebilir" uyarısı (.bat için):** Dosya bu klasörde senin oluşturduğun bir dosya. İçinde ne yazdığını görmek için sağ tık → **Düzenle** (Not Defteri'nde açılır); sadece `py otomatik_izle.py` komutunu çalıştırıyor.
- **Hata mesajı:** Siyah penceredeki son satırları kopyalayıp bana yapıştır.

## Sonraki alıştırmalar
1. `otomatik_izle.py` içinde `IZLEME_SANIYESI = 8` satırını 3 yap: video 5 saniyeden az oynadığı için izlenme **sayılmaz.** Sitemizin kuralını gözlemle.
2. Üçüncü videoyu da izleyen bir adım ekle.
3. `site/veri.js` dosyasına dördüncü bir video ekle.
