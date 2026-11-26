# Yeni Kanal Projesi: durum kaydı

Son güncelleme: 26 Kasım 2026 · Dal: `claude/practical-gates-muepy8` · PR: <https://github.com/esracakalli1990-sketch/esrayoutube/pull/1>

**Yeni bir oturumda veya ajanla devam ederken önce bu dosyayı, sonra `youtube-strateji.md` Bölüm 3'ü ve `nis-analizi/sonuclar_firsat/SONUC.md` dosyasını oku.** Kullanıcı Türkçe konuşuyor (yazım hatalı olabilir), net öneri ve veriye dayalı dürüst görüş istiyor: "beni onaylayan değil, veriye dayanan cevap ver."

---

## 1. Amaç ve kısıtlar (kullanıcıdan)

- **Amaç: para kazanmak.** (Türkçe zorunlu değil; İngilizce kanal olabilir.)
- Yüzsüz kanal, **haftada 35–40 saat**, telefon + mikrofon, temel kurgu bilgisi, küçük bütçe.
- Bilgisayar olup olmadığı kullanıcıdan netleşmedi (kurgu için fiilen şart).
- Anlatıcı İngilizce ana dil değil; **İngilizce anlatım kapasitesi henüz test edilmedi.**

## 2. Şu anki karar durumu

**Alt niş kararı bekliyor, kullanıcı düşünüp dönecek.** Plan şu an "İngilizce, kaynaklı Amerikan tarihi" çerçevesinde yazılı, ama veri bunu zayıf buluyor (strateji dosyasının Bölüm 3'ünde güncelleme notu var). Seçenekler:

| Seçenek | Veri durumu |
|---|---|
| **A. İngilizce uzun biçimli uygarlık/imparatorluk tarihi** ("The Entire History of X", 20–45 dk) | En iyi destekleniyor: 85 küçük kanal videosu, düşük tempolu kanallarda medyan 30.414, yeni kanallar da kırılıyor |
| B. Amerikan tarihi çerçevesi (kullanıcının ilk fikri) | Veriye rağmen: genel ifade medyan 22, konuya özel medyan 134. Tek istisna: Native American history |
| C. İngilizce finans / Excel | Medyanlar yüksek ama örnek çok az (8 ve 11 video); uzmanlık/risk gerektirir; alt alan taraması yapılmadı |
| D. Türkçe KPSS Genel Kültür (yedek) | Türkçe seçeneklerin en güçlüsü (küçük kanal videolarının %96'sı 1.000+ izlenme) |

**Kapı:** `kanal-en/video-01-great-molasses-flood.md` Beat 0–2'yi (~2 dk) kendi sesiyle kaydedip 2 gün sonra dinlemek. "45 dakika dinlenir" cevabı hayırsa İngilizce kanal seçilmez; yedek D.

## 3. Bu proje boyunca yaptıklarımız (kronolojik)

1. **Türkçe strateji:** `youtube-strateji.md` yazıldı (haftalık takvim, KPI'lar, gelir planı).
2. **Niş analiz aracı** (`nis-analizi/analiz.py`): YouTube Data API ile Türkiye araması, 11 niş × 8 kelime × 50 sonuç. Ölçüm hatası düzeltildi (Shorts şişirmesi). Sonuç: Excel hipotezi çürüdü, KPSS Genel Kültür en tutarlı.
3. **Tarih ve İngilizce kararları:** Kullanıcı Türkçe tarih, sonra İngilizce istedi; her biri veriyle değerlendirildi.
4. **Okul dersi testi:** lise ve ortaokul elendi, üniversite dersleri ve KPSS konu anlatımı sınırlı.
5. **İngilizce taramalar:** 11 niş + 4 tarih alt alanı (aşağıda).
6. **Üçüncü taraf skill denemesi:** `youtube-agent-skill` kurulup okundu, faydası sınırlı bulundu; işe yarayan fikirler `kanal-script` skill'ine ve araçlara dönüştürülüp paket silindi.
7. **Video 1 taslağı** (Great Molasses Flood) alıştırma amaçlı yazıldı; tüm olgular "Doğrula" tablosunda doğrulanmamış.
8. **Aktarım dokümanı:** `ajan-aktarim/youtube-nis-ve-icerik-yetenekleri.md` (yöntem, tuzaklar, kurallar).

## 4. Temel bulgular (Ekim 2026 verisi, yenilenmeli)

**Türkçe (12 Ekim):** KPSS Genel Kültür en tutarlı; Excel, telefon, yemek, kariyer, devlet işlemleri elendi. Genel okul dersi (LGS/YKS/lise) büyük kanallarda kilitli.

**İngilizce, ABD (19–30 Ekim), küçük kanal = <10k abone, uzun video, son 2 yıl:**
- Tarih (uygarlık/imparatorluk) medyan 40.062; finans 112.916 (n=8); Excel 29.746 (n=11); teknoloji 7.980; yapay zekâ araçları 6.714; jeopolitik 1.566; felsefe 1.749; askerî tarih 1.947; iş hikâyeleri 1.160; bilim 1.016; "untold American history" **22**.
- Tarih alt alanları: Ortaçağ/imparatorluklar 29.974 ≈ Antik Yakın Doğu 19.936 > Roma/Yunan 8.089 >> Amerikan tarihi konuya özel **134**.
- Haftada ≤1 video çıkaran kanallar daha iyi (medyan 30.414) ve yeni kanallar kırılıyor.
- **Ölçülemeyenler:** RPM, izleyici tutma, abone dönüşümü, kanalların insan mı otomatik mi olduğu, yeni videonun kendi şansı.
- Küçük örneklem: ilk üç niş birbirinden istatistiksel olarak ayrılamıyor.

## 5. Dosya haritası

| Yol | İçerik |
|---|---|
| `youtube-strateji.md` | Ana strateji (Sürüm 5, İngilizce format; Bölüm 3 karar günlüğü + güncelleme notu) |
| `nis-analizi/analiz.py` | Veri toplama (`--tanim`, `--bolge`, `--dil`, `--cikti`, `--cevrimdisi`), kota hatası işleme |
| `nis-analizi/firsat_analizi.py` | Çok nişli karşılaştırma (bootstrap, yeni kanal kırılması, kelime kapsamı) |
| `nis-analizi/uzun_video_analizi.py` | Küçük kanal + uzun video + son 2 yıl metriği |
| `nis-analizi/nisler*.json` | Niş ve anahtar kelime tanımları |
| `nis-analizi/sonuclar*/` | Ham veri ve raporlar. **Ana sonuç:** `sonuclar_firsat/SONUC.md` |
| `kanal-en/video-01-great-molasses-flood.md` | Alıştırma videosu taslağı (kanca, script, "Doğrula" tablosu) |
| `kanal-en/arac/` | `sure_say.py`, `kurgu_listesi.py`, `bolumler.py`, `tutma.py` |
| `.claude/skills/kanal-script/SKILL.md` | Projeye özel script yazma skill'i |
| `ajan-aktarim/youtube-nis-ve-icerik-yetenekleri.md` | Başka ajanlara aktarım dokümanı |

## 6. Bilinen eksikler ve bekleyenler

- [ ] **Alt niş kararı** (kullanıcı).
- [ ] **İngilizce anlatım kapı testi** (kullanıcı).
- [ ] Finans ve Excel alt alan taraması (kota yetmedi); `us labor history` arama kelimesi çalışmadı.
- [ ] Seçilen niş için ilk gerçek video konusu: aramada yer var mı (3 kelimelik test), en az 2 kaynak, "Doğrula" tablosu.
- [ ] Strateji metnini karar çıkınca yeni alt niş için güncelle (Bölüm 3–14).
- [ ] `video-01`'deki olguların kaynakla doğrulanması (alıştırma).
- [ ] Kanal adı, hesaplar, Hafta 0 kurulumu (Bölüm 13).

## 7. Teknik notlar

- **YouTube API kotası:** günlük 10.000 birim; arama başına ~100. Kota gün içinde bitebilir (429); önbellek `.onbellek/` (git'te değil) sayesinde tekrar harcamaz. Bulut ortamında anahtar proxy ile eklenir; anahtarı sohbete yazma.
- Ağ erişimi kısıtlı: `docs.google.com`, `whop.com`, `skills.sh` bu oturumlarda açılmadı.
- Kurallar: Shorts'u (≤180 sn) hariç tut; güven aralığı göster; hafızadan gelen bilgiyi "doğrulanmadı" diye etiketle; geri dönüşü zor kararlarda onay al; açık PR'lı dalda geçmişi yeniden yazma.

## 8. Proje dışı konuşmalar (bağlam için, projeye dahil değil)

- **Whop "Silent Bushcraft Clips" kampanyası** (Hakan Karahan Doğada, 913k abone, kanal gerçek; bütçe toplam 1.000 $, 1.000 izlenmeye 1,5 $, klip başı 150 $ tavan): dolandırıcılık gibi görünmüyor, ama gelir planı değil; "kanal ülkesi ABD ve %70 Tier 1+2 kitle" şartı Türkiye'den sorunlu (kanal ülkesini taklit etme); ödeme/onay belirsizliği; kural belgesi bu oturumda açılamadı. Önerilen: ödeme yöntemini önce doğrula, 8–10 saatlik deneme, para isteyen hiçbir şeye girme.
- **Ek kazanç yolları:** boş zamanı paraya çevirme için üç şerit (hızlı para: yerel hizmet/özel ders/çeviri; beceri satışı: kurgu/altyazı sabit fiyatla; uzun vadeli: kanal). Kullanıcıya 5 soru soruldu (beceriler, İngilizce seviyesi, bilgisayar, aciliyet, saat/bütçe), cevaplanmadı.
- **"Find Skills"** (vercel-labs/skills, `npx skills`): skill arama/kurma aracı; kullanıcı yalnızca ne olduğunu öğrenmek istedi, kurulum yok.
