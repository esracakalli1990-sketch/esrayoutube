/* Oyunun bütün ayarları ve metinleri burada. Yeni durak, hat veya geliştirme
   eklemek için çoğu zaman yalnızca bu dosyayı değiştirmek yeter. Yolcu sözleri: replikler.js */
window.G = window.G || {};
G.ayar = {
  gunSuresi: 360,            // 07:00-21:00 arası kaç saniye sürer
  sonSefer: 19.5,            // bu saatten sonra yolcu alınmaz, içeridekiler indirilince mesai biter
  saatBas: 7, saatSon: 21,
  ucret: 25,                 // kişi başı
  baslangicPara: 500,
  kapasite: 14,
  depoMetre: 6000,           // dolu depoyla gidilen yol (m, yaklaşık iki gün)
  depoFiyat: 720,            // boş depoyu doldurma
  kmOlcek: 100,              // oyunda sürülen her metre göstergede kaç metre yazar
  yikamaUcret: 40,
  cezaKirmizi: 150,
  cezaKaza: 80,
  cezaYaya: 120,             // geçitteki yayaya yol vermemek
  binisSuresi: 0.8,          // bir yolcunun binip ücretini ödemesi (sn)
  inmeSuresi: 0.6,           // bir yolcunun inmesi (sn)
  istekSuresi: 25,           // "müsait bir yerde" için tanınan süre (sn)
  azamiHiz: 15, ivme: 5, fren: 12,
  trafik: 30,                // yoldaki araba sayısı

  // Harita: 6x6 kavşak. Yollar düz tanımlanır, "kivrim" onları metre metre büker.
  izgara: { n: 6, ara: 80, yol: 6 }, kivrim: { boy: 310, en: 14 },
  // Hatlar gün gün sırayla değişir. yol: gidilen kavşaklar [i, j], sonu başına bağlanır.
  hatlar: [
    { ad: 'Meydan – Sahil', yol: [[0,0],[1,0],[2,0],[2,1],[3,1],[4,1],[5,1],[5,2],[4,2],[4,3],[4,4],[5,4],[5,5],[4,5],[3,5],[2,5],[2,4],[1,4],[1,3],[0,3],[0,2],[0,1]] },
    { ad: 'Stadyum – Plaj', yol: [[2,2],[3,2],[3,1],[3,0],[4,0],[5,0],[5,1],[5,2],[5,3],[4,3],[3,3],[3,4],[3,5],[2,5],[1,5],[0,5],[0,4],[1,4],[1,3],[1,2]] }
  ],
  // Durak a'dan b'ye giden yolun sağındadır; o yoldan geçen her hat orada durur.
  duraklar: [
    { ad: 'Meydan', a: [0,0], b: [1,0] }, { ad: 'Belediye', a: [2,0], b: [2,1] }, { ad: 'Çarşı', a: [3,1], b: [4,1] },
    { ad: 'Hastane', a: [5,1], b: [5,2] }, { ad: 'Sanayi', a: [4,3], b: [4,4] }, { ad: 'Sahil', a: [5,5], b: [4,5] },
    { ad: 'Okul', a: [2,4], b: [1,4] }, { ad: 'Pazar yeri', a: [1,3], b: [0,3] }, { ad: 'Cami önü', a: [0,2], b: [0,1] },
    { ad: 'Stadyum', a: [2,2], b: [3,2] }, { ad: 'Üniversite', a: [3,1], b: [3,0] }, { ad: 'Terminal', a: [4,0], b: [5,0] },
    { ad: 'Adliye', a: [5,3], b: [4,3] }, { ad: 'Kütüphane', a: [3,3], b: [3,4] }, { ad: 'İskele', a: [3,5], b: [2,5] },
    { ad: 'Plaj', a: [1,5], b: [0,5] }, { ad: 'Kültür merkezi', a: [1,3], b: [1,2] }
  ],
  isikli: [[1,0],[2,1],[4,1],[5,2],[4,3],[4,5],[2,5],[1,4],[0,2],[3,1],[3,3],[1,2],[3,4]],
  dukkanlar: ['BAKKAL','KASAP','BERBER','ÇAY OCAĞI','KURUYEMİŞ','FIRIN','TERZİ','ECZANE','TUHAFİYE','LOKANTA','NALBUR','EMLAK'],

  /* Araç sınıfları. ariza: günlük arıza eğilimi (bakımsızlıkla artar), takas: satınca ele geçen. */
  araclar: {
    emektar: { ad: 'Emektar', sinif: 'Eski dost', koltuk: 14, ucret: 25, hiz: 0, yakit: 1, ariza: .14, masraf: 1.2, enGec: 12, km: 184000, fiyat: 0, takas: 3000, not: 'Çok iş gördü, masrafı da çok' },
    orta:    { ad: 'Kısmet', sinif: 'Orta sınıf', koltuk: 18, ucret: 32, hiz: 1, yakit: .9, ariza: .085, masraf: 1, enGec: 18, km: 0, fiyat: 12000, takas: 7000, not: 'Az yakar, seyrek arıza yapar' },
    luks:    { ad: 'Sultan', sinif: 'Lüks', koltuk: 22, ucret: 42, hiz: 2.2, yakit: .85, ariza: .055, masraf: 1.1, enGec: 24, km: 0, fiyat: 28000, takas: 16000, not: 'Klimalı, geniş, yolcunun gözdesi' }
  },
  kredi: { faiz: .25, gun: 30, enAzGun: 4, enAzMemnun: 50 },          // her akşam taksit
  senet: { pesinat: .3, fark: .1, adet: 5, aralik: 7 },               // haftada bir senet, 3 gecikmede araç geri alınır
  bakimUcret: 260, bakimKm: 3000,                                     // bu kadar km sonra araç bakımsız sayılır
  arizalar: [
    { ad: 'Motor hararet yaptı', soz: 'usta.hararet', tutar: 240, duman: true },
    { ad: 'Lastik patladı', soz: 'usta.lastik', tutar: 150 },
    { ad: 'Akü bitti', soz: 'usta.aku', tutar: 200 },
    { ad: 'Kayış koptu', soz: 'usta.kayis', tutar: 280, duman: true }
  ],
  icecekler: [{ ad: 'Çay', soz: 'garson.cay', fiyat: 0, renk: 0x8a2a08 }, { ad: 'Kahve', soz: 'garson.kahve', fiyat: 20, renk: 0x2a1408 }, { ad: 'Ayran', soz: 'garson.ayran', fiyat: 15, renk: 0xf2f0ea }],
  sus: {
    alt: { ad: 'Boya', fiyat: 450, sec: [['Petrol mavisi', 0x0d5f78], ['Kırmızı', 0x9c1c16], ['Zeytin', 0x4a5a2a], ['Gece mavisi', 0x14264d], ['Turuncu', 0xc2560f], ['Mor', 0x46235e]] },
    jant: { ad: 'Jant', fiyat: 600, sec: [['Gümüş', 0x8d9295], ['Altın', 0xc99a2e], ['Siyah', 0x1a1c1e]] },
    neon: { ad: 'Alt neon', fiyat: 900, sec: [['Yok', 0], ['Mavi', 0x1e6cff], ['Yeşil', 0x19d860], ['Mor', 0xb030ff]] },
    yazi: { ad: 'Arka yazı', fiyat: 150, sec: ['HATALIYSAM KORNA ÇAL', 'RAKİBİM KENDİM', 'KISMETSE GELİR', 'ANAM DUA EDER', 'SOLLA AMA SELAM VER', 'BU DA GEÇER'].map(y => [y, y]) }
  },

  gelistirme: {
    motor:  { ad: 'Motor bakımı', aciklama: 'Daha çabuk kalkar, biraz daha hızlı gider', fiyat: [900,1800,3200] },
    koltuk: { ad: 'Ek koltuk', aciklama: 'Dört yolcu daha alır', fiyat: [700,1500,2800] },
    klima:  { ad: 'Klima', aciklama: 'İnmek isteyen daha sabırlı bekler', fiyat: [1200,2400] },
    muavin: { ad: 'Muavin', aciklama: 'Yolcular iki kat hızlı binip iner', fiyat: [4500] }
  }
};
