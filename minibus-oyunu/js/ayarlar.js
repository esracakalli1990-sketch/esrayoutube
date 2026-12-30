/* Oyunun bütün ayarları ve metinleri burada. Yeni durak, hat veya geliştirme
   eklemek için çoğu zaman yalnızca bu dosyayı değiştirmek yeter. Yolcu sözleri: replikler.js */
window.G = window.G || {};
G.ayar = {
  /* Vardiyalar. sure: kaç saniye sürer, sonSefer: bu saatten sonra yolcu alınmaz, içeridekiler indirilince mesai biter.
     Gece isteğe bağlıdır, aynı günün devamıdır. yolcu, trafik: gündüze göre sıklık, ucret: gece tarifesi, enerji: başlamak için gereken */
  vardiya: {
    gunduz: { bas: 7, son: 21, sonSefer: 19.5, sure: 420, yolcu: 1, ucret: 1, trafik: 1 },
    gece: { bas: 21, son: 27, sonSefer: 26, sure: 240, yolcu: .6, ucret: 1.5, trafik: .45, enerji: 40 }
  },
  ucret: 25,                 // kişi başı
  baslangicPara: 500,

  // Market: gerçek parayla satılan oyun parası. id'ler Play Console'daki ürün adlarıyla aynı olmalı.
  // Satış fiyatını Google Play belirler ve gönderir; "deneme" yalnız deneme sürümünde gösterilen örnek fiyattır.
  market: [
    { id: 'para_3000', ad: 'Harçlık', para: 3000, not: 'Lastik ve bakım', deneme: '39,99 TL' },
    { id: 'para_10000', ad: 'Esnaf kasası', para: 10000, not: 'İyi bir modifiye', deneme: '99,99 TL' },
    { id: 'para_30000', ad: 'Filo sermayesi', para: 30000, not: 'Lüks minibüs', deneme: '249,99 TL' }
  ],
  kapasite: 14,
  depoMetre: 7200,           // dolu depoyla gidilen yol (m, yaklaşık iki gün)
  depoFiyat: 720,            // boş depoyu doldurma
  kmOlcek: 100,              // oyunda sürülen her metre göstergede kaç metre yazar
  yikamaUcret: 40,
  cezaKirmizi: 150,
  cezaKaza: 80,
  cezaYaya: 120,             // geçitteki yayaya yol vermemek
  binisSuresi: 0.8,          // bir yolcunun binip ücretini ödemesi (sn)
  inmeSuresi: 0.6,           // bir yolcunun inmesi (sn)
  istekSuresi: 25,           // "müsait bir yerde" için tanınan süre (sn)
  azamiHiz: 18, ivme: 5.4, fren: 20,
  // arkadan kameralar: uzak (geride), yuksek, bak (önde bakılan yer), acik (görüş açısı)
  kamera: [{ ad: 'Arkadan', uzak: 10.4, yuksek: 7.4, bak: 5, acik: 54 }, { ad: 'Kuş bakışı', uzak: 14, yuksek: 23, bak: 5, acik: 50 }, { ad: 'İçeriden' }, { ad: 'Yolcuların yanından', ic: true, acik: 66 }],
  trafik: 34,                // oyuncunun çevresindeki araba sayısı
  rakip: { ayniYon: 2, karsi: 3 },   // bizim hatta yarışan ve karşıdan gelen minibüsler

  // Harita: 6x4 kavşak, çift şeritli refüjlü bulvarlar. "kivrim" yollara çok hafif bir eğim verir.
  // yol: yarı genişlik, serit: sol ve sağ şeridin eksene uzaklığı, kose: dış köşe virajının yarıçapı
  izgara: { nx: 6, nz: 4, ara: 192, yol: 10, serit: [3.5, 7.2], medyan: 1.3, kose: 46 }, kivrim: { boy: 1150, en: 11 },
  // Hatlar gün gün sırayla değişir. yol: gidilen kavşaklar [i, j], sonu başına bağlanır.
  hatlar: [
    { ad: 'Sahil Yolu', yol: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[5,2],[5,3],[4,3],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]] },
    { ad: 'Çarşı – Üniversite', yol: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[5,2],[4,2],[3,2],[2,2],[1,2],[0,2],[0,1]] },
    { ad: 'Hastane – Plaj', yol: [[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[4,3],[3,3],[2,3],[1,3],[0,3],[0,2]] }
  ],
  // Durak a'dan b'ye giden yolun sağındadır; o yoldan geçen her hat orada durur.
  duraklar: [
    { ad: 'Meydan', a: [0,0], b: [1,0] }, { ad: 'Üniversite', a: [2,0], b: [3,0] }, { ad: 'Tepebaşı', a: [4,0], b: [5,0] },
    { ad: 'Sanayi', a: [5,0], b: [5,1] }, { ad: 'Terminal', a: [5,2], b: [5,3] }, { ad: 'İskele', a: [5,3], b: [4,3] },
    { ad: 'Sahil', a: [3,3], b: [2,3] }, { ad: 'Plaj', a: [1,3], b: [0,3] }, { ad: 'Stadyum', a: [0,3], b: [0,2] },
    { ad: 'Pazar yeri', a: [0,2], b: [0,1] }, { ad: 'Okul', a: [0,1], b: [0,0] }, { ad: 'Adliye', a: [5,2], b: [4,2] },
    { ad: 'Çarşı', a: [3,2], b: [2,2] }, { ad: 'Belediye', a: [2,2], b: [1,2] }, { ad: 'Cami önü', a: [1,2], b: [0,2] },
    { ad: 'Kültür merkezi', a: [1,1], b: [2,1] }, { ad: 'Hastane', a: [3,1], b: [4,1] }, { ad: 'Alışveriş merkezi', a: [4,1], b: [5,1] }
  ],
  isikli: [[1,1],[3,1],[2,2],[4,2],[5,2],[2,0],[3,3],[0,2],[1,3]],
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
  /* Şoför: enerji 0-100. harcama: saniyede (dolu enerji bir gündüzü çıkarır, gece vardiyası için yemek gerekir) */
  sofor: {
    harcama: .15,
    yemek: [{ ad: 'Simit, çay', fiyat: 35, enerji: 18, sure: 2 }, { ad: 'Tost, ayran', fiyat: 80, enerji: 38, sure: 3 }, { ad: 'Döner', fiyat: 150, enerji: 65, sure: 4 }, { ad: 'Biraz kestir', fiyat: 0, enerji: 20, sure: 24 }],
    beceri: {
      dayan: { ad: 'Dayanıklılık', aciklama: 'Enerjin daha yavaş biter', fiyat: [200, 450, 900, 1600, 2800] },
      dil: { ad: 'Tatlı dil', aciklama: 'İnen yolcu bazen bahşiş bırakır', fiyat: [200, 450, 900, 1600, 2800] },
      usta: { ad: 'Araçtan anlama', aciklama: 'Yakıt ve tamir masrafı azalır', fiyat: [250, 550, 1100, 1900, 3200] },
      cevre: { ad: 'Esnaf çevresi', aciklama: 'Durakta yolcu artar, yemek ucuzlar', fiyat: [250, 550, 1100, 1900, 3200] }
    }
  },
  icecekler: [{ ad: 'Çay', soz: 'garson.cay', fiyat: 0, renk: 0x8a2a08 }, { ad: 'Kahve', soz: 'garson.kahve', fiyat: 20, renk: 0x2a1408 }, { ad: 'Ayran', soz: 'garson.ayran', fiyat: 15, renk: 0xf2f0ea }],
  sus: {
    alt: { ad: 'Boya', fiyat: 450, sec: [['Petrol mavisi', 0x0d5f78], ['Kırmızı', 0x9c1c16], ['Zeytin', 0x4a5a2a], ['Gece mavisi', 0x14264d], ['Turuncu', 0xc2560f], ['Mor', 0x46235e]] },
    jant: { ad: 'Jant', fiyat: 600, sec: [['Gümüş', 0x8d9295], ['Altın', 0xc99a2e], ['Siyah', 0x1a1c1e]] },
    neon: { ad: 'Alt neon', fiyat: 900, sec: [['Yok', 0], ['Mavi', 0x1e6cff], ['Yeşil', 0x19d860], ['Mor', 0xb030ff]] },
    yazi: { ad: 'Arka yazı', fiyat: 150, sec: ['HATALIYSAM KORNA ÇAL', 'RAKİBİM KENDİM', 'KISMETSE GELİR', 'ANAM DUA EDER', 'SOLLA AMA SELAM VER', 'BU DA GEÇER'].map(y => [y, y]) }
  },

  /* Modifiye: seviye G.kayit.seviye içinde durur; görünen parçaları minibus.js çizer */
  modifiye: {
    motor:   { ad: 'Motor ayarı', aciklama: 'Daha çabuk kalkar, daha hızlı gider', fiyat: [900, 1800, 3200] },
    turbo:   { ad: 'Turbo, çift egzoz', aciklama: 'Belirgin hız artışı, biraz çok yakar', fiyat: [2200, 4200] },
    fren:    { ad: 'Fren takımı', aciklama: 'Daha kısa mesafede durur', fiyat: [600, 1300, 2400] },
    kaporta: { ad: 'Koruma demiri', aciklama: 'Kazada masraf azalır', fiyat: [500, 1100, 2100] },
    sase:    { ad: 'Güçlü şasi, amortisör', aciklama: 'Daha seyrek arıza yapar', fiyat: [800, 1700, 3000] }
  },
  // tutus: yol kuru, ıslak ve karlıyken yere tutunma (1: normal)
  lastik: {
    normal: { ad: 'Dört mevsim', aciklama: 'Her havada idare eder, karda kayar', fiyat: 0, tutus: [1, .8, .52] },
    kis:    { ad: 'Kış lastiği', aciklama: 'Karda ve yağmurda sağlam basar', fiyat: 850, tutus: [.96, .92, .88] },
    spor:   { ad: 'Spor lastik', aciklama: 'Kuruda en iyisi, karda çok kayar', fiyat: 1300, tutus: [1.15, .76, .42] }
  },
  // Hava on günde bir başa döner. yolcu: durağa gelen yolcu çarpanı, trafik: diğer araçların hızı
  hava: {
    sira: ['gunes', 'yagmur', 'gunes', 'kar', 'bulut', 'yagmur', 'gunes', 'kar', 'kar', 'gunes'],
    gunes: { ad: 'Güneşli', yolcu: 1, trafik: 1 }, bulut: { ad: 'Bulutlu', yolcu: 1, trafik: 1 }, yagmur: { ad: 'Yağmurlu', yolcu: 1.25, trafik: .9 }, kar: { ad: 'Karlı', yolcu: 1.35, trafik: .75 }
  },

  gelistirme: {
    koltuk: { ad: 'Ek koltuk', aciklama: 'Dört yolcu daha alır', fiyat: [700,1500,2800] },
    klima:  { ad: 'Klima', aciklama: 'İnmek isteyen daha sabırlı bekler', fiyat: [1200,2400] },
    muavin: { ad: 'Muavin', aciklama: 'Yolcular iki kat hızlı binip iner', fiyat: [4500] }
  }
};
