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
  /* Atölye: görsel modifiye. sec: [ad, değer, fiyat, şoförlük seviyesi]. İlk seçenek herkeste vardır (fabrika).
     Sıra kayıtta tutulur: yeni seçenek hep sona eklenir. Seviyesi yetmeyen erkenFark katına hemen alabilir. */
  erkenFark: 1.5,
  sus: {
    alt: { ad: 'Alt renk', grup: 'boya', sec: [['Petrol mavisi', 0x0d5f78], ['Kırmızı', 0x9c1c16, 450], ['Zeytin', 0x4a5a2a, 450], ['Gece mavisi', 0x14264d, 450], ['Turuncu', 0xc2560f, 450], ['Mor', 0x46235e, 450], ['Beyaz', 0xeceae4, 450], ['Siyah', 0x101214, 600], ['Gümüş', 0x9aa1a6, 600], ['Dolmuş sarısı', 0xe0a010, 600], ['Turkuaz', 0x0f9a94, 600], ['Pembe', 0xc2467a, 700], ['Çimen', 0x2f8a35, 700], ['Bordo', 0x4d0f1c, 700], ['Bakır', 0xa85a30, 900], ['Altın', 0xb8862a, 1200, 4]] },
    ust: { ad: 'Üst renk', grup: 'boya', sec: [['Fabrika', -1], ['Beyaz', 0xf1efe8, 300], ['Krem', 0xe2d3ae, 300], ['Siyah', 0x121416, 450], ['Gümüş', 0xa4abb0, 450], ['Petrol mavisi', 0x0d5f78, 450], ['Gece mavisi', 0x14264d, 450], ['Kırmızı', 0x9c1c16, 450], ['Dolmuş sarısı', 0xe0a010, 600], ['Bordo', 0x4d0f1c, 600], ['Turkuaz', 0x0f9a94, 600], ['Altın', 0xb8862a, 1200, 4]] },
    serit: { ad: 'Şerit rengi', grup: 'boya', sec: [['Fabrika', -1], ['Kırmızı', 0xc02418, 300], ['Beyaz', 0xf4f3ee, 300], ['Siyah', 0x121416, 300], ['Sarı', 0xf0b020, 300], ['Mavi', 0x1e62c8, 300], ['Yeşil', 0x2f9a3c, 300], ['Altın', 0xc99a2e, 500]] },
    bitis: { ad: 'Boya bitişi', grup: 'boya', sec: [['Parlak', 0], ['Mat', 1, 900, 2], ['Sedefli', 2, 1800, 4], ['Krom', 3, 3000, 7]] },
    kaplama: { ad: 'Kaplama', grup: 'kaplama', sec: [['Yok', ''], ['Damalı dolmuş', 'dama', 1200], ['Spor şerit', 'spor', 1500, 2], ['Kilim', 'kilim', 1800, 2], ['Gün batımı', 'sahil', 2200, 3], ['Alev', 'alev', 2600, 4], ['Çini', 'cini', 3000, 5], ['Karbon', 'karbon', 3600, 6], ['Şehir gecesi', 'gece', 4500, 8], ['Kamyon sandığı', 'sandik', 'nostalji'], ['Neon ızgara', 'izgara', 'gecekusu'], ['Karadeniz', 'karadeniz', 'sahil'], ['Altın saray', 'saray', 'saray']] },
    jantM: { ad: 'Jant modeli', grup: 'jant', sec: [['Fabrika', 0], ['Beş kollu', 1, 800], ['Yıldız', 2, 1300, 2], ['Çok kollu', 3, 1900, 3], ['Bıçak', 4, 2700, 5], ['Kral tacı', 5, 4000, 7]] },
    jant: { ad: 'Jant rengi', grup: 'jant', sec: [['Gümüş', 0x8d9295], ['Altın', 0xc99a2e, 600], ['Siyah', 0x1a1c1e, 600], ['Beyaz', 0xe8e8e4, 600], ['Kırmızı', 0xa81c14, 700], ['Bakır', 0xb06a3a, 700], ['Krom', 0xe6ebee, 1200, 3]] },
    basik: { ad: 'Basıklık', grup: 'jant', sec: [['Fabrika', 0], ['Biraz basık', .045, 900, 2], ['Yere yakın', .085, 1900, 5]] },
    tampon: { ad: 'Tampon ve etek', grup: 'dis', sec: [['Fabrika', 0], ['Siyah etek', 1, 1100], ['Gövde renginde', 2, 1700, 3], ['Krom etek', 3, 2900, 6]] },
    panjur: { ad: 'Panjur ve çıta', grup: 'dis', sec: [['Fabrika', 0], ['Krom', 1, 900], ['Parlak siyah', 2, 900], ['Altın', 3, 2200, 5]] },
    spoyler: { ad: 'Rüzgarlık', grup: 'dis', sec: [['Yok', 0], ['Arka rüzgarlık', 1, 1000], ['Ön ve arka', 2, 1900, 3], ['Çift kat kanat', 3, 3200, 6]] },
    bagaj: { ad: 'Tavan bagajı', grup: 'dis', sec: [['Fabrika', 0], ['Krom bagaj', 1, 700], ['Bavullu bagaj', 2, 1200, 2], ['Kapalı kutu', 3, 1800, 3]] },
    film: { ad: 'Cam filmi', grup: 'dis', sec: [['Yok', 0], ['Açık füme', 1, 600], ['Koyu füme', 2, 900], ['Mavi ayna', 3, 1600, 4], ['Bronz ayna', 4, 1600, 4]] },
    neon: { ad: 'Alt neon', grup: 'isik', sec: [['Yok', 0], ['Mavi', 0x1e6cff, 900], ['Yeşil', 0x19d860, 900], ['Mor', 0xb030ff, 900], ['Kırmızı', 0xff2a1a, 900], ['Turkuaz', 0x18e0d0, 900], ['Beyaz', 0xe8f0ff, 1100], ['Renk akışı', -1, 3500, 6]] },
    led: { ad: 'Yan LED şerit', grup: 'isik', sec: [['Yok', 0], ['Beyaz', 0xdfeaff, 1200, 2], ['Kehribar', 0xffa020, 1200, 2], ['Mavi', 0x2a7bff, 1400, 3], ['Kırmızı', 0xff3020, 1400, 3], ['Akan ışık', -2, 3200, 5], ['Gökkuşağı', -1, 6000, 9]] },
    tepe: { ad: 'Tavan lambaları', grup: 'isik', sec: [['Yok', 0], ['Beşli kehribar', 1, 500], ['Dört projektör', 2, 1500, 3], ['LED bar', 3, 2400, 5]] },
    tabelaR: { ad: 'Tabela ışığı', grup: 'isik', sec: [['Kehribar', '#ffb52e'], ['Kırmızı', '#ff4a30', 500], ['Yeşil', '#4dff7a', 500], ['Beyaz', '#f4f8ff', 500], ['Mavi', '#5ab4ff', 700], ['Pembe', '#ff7ad0', 700]] },
    sis: { ad: 'Sis farı', grup: 'isik', sec: [['Fabrika', 0], ['Beyaz', 0xf4f8ff, 500], ['Sarı', 0xffd23a, 600], ['Mavi', 0x4a9cff, 900, 3]] },
    kumas: { ad: 'Koltuk kumaşı', grup: 'ic', sec: [['Bordo kadife', [0x7a2430, 0xd8c23a]], ['Lacivert kadife', [0x1c2c5c, 0xd8c23a], 500], ['Yeşil kadife', [0x1f4a34, 0xe0d8c0], 500], ['Taba deri', [0x8a5226, 0xe8dcc0], 1100, 2], ['Krem deri', [0xd9cbaa, 0x7a2430], 1600, 3], ['Siyah kırmızı', [0x15171a, 0xc02418], 1800, 4], ['Beyaz altın', [0xe8e6e0, 0xc99a2e], 2500, 7]] },
    perde: { ad: 'Perde', grup: 'ic', sec: [['Yok', 0], ['Bordo', 0x7a1f28, 400], ['Lacivert', 0x1c2c5c, 400], ['Krem', 0xd8c9a4, 400], ['Altın sarısı', 0xb8862a, 900, 3]] },
    puskul: { ad: 'Püskül', grup: 'ic', sec: [['Yok', 0], ['Kırmızı', 0xb02418, 250], ['Altın', 0xc99a2e, 350], ['Mavi', 0x1e62c8, 250], ['Beyaz', 0xeceae4, 250]] },
    ayna: { ad: 'Ayna süsü', grup: 'ic', sec: [['Yok', 0], ['Nazar boncuğu', 1, 150], ['Tespih', 2, 200], ['Peluş zar', 3, 300], ['Futbol topu', 4, 300]] },
    icIsik: { ad: 'İç ışık', grup: 'ic', sec: [['Sıcak beyaz', 0xffe2b0], ['Beyaz', 0xeaf2ff, 400], ['Mavi', 0x4a86ff, 700], ['Mor', 0xb060ff, 700], ['Kırmızı', 0xff5040, 700], ['Renk akışı', -1, 2500, 5]] },
    yazi: { ad: 'Arka yazı', grup: 'yazi', sec: ['HATALIYSAM ARA', 'BABAM SAĞ OLSUN', 'ÖMÜR BİTER YOL BİTMEZ', 'BÜYÜYÜNCE TIR OLACAĞIM', 'ÇALIŞ SENİN DE OLUR', 'ŞOFÖRSEN BAS GAZA', 'RAMPADA YAVAŞ DÜZDE SAVAŞ', 'YAKLAŞMA TOZ OLURSUN', 'TEK RAKİBİM UÇAKLAR', 'YOLCU YOLUNDA GEREK', 'EVDE BEKLEYENİN VAR', 'KADERİMSE ÇEKERİM', 'HAYAT BANA VIZ GELİR', 'EKMEK PARASI', 'ANA GİBİ YAR OLMAZ', 'SEN DE Mİ LEYLA', 'YA SABIR', 'SABRIN SONU SELAMET', 'DÜNYA MALI DÜNYADA KALIR', 'GURBET KUŞU', 'GÖNLÜMÜN SULTANI', 'MAŞALLAH', 'HAYAT SANA GÜZEL', 'BATSIN BU DÜNYA'].map(y => [y, y, 150]) },
    yaziR: { ad: 'Yazı rengi', grup: 'yazi', sec: [['Fabrika', ''], ['Beyaz', '#f7f5ee', 100], ['Siyah', '#121416', 100], ['Kırmızı', '#d02818', 100], ['Sarı', '#ffc020', 100], ['Altın', '#d9ab42', 250]] }
  },
  susGrup: [['boya', 'Boya'], ['kaplama', 'Kaplama'], ['jant', 'Jant'], ['dis', 'Dış parça'], ['isik', 'Işık'], ['ic', 'İç süs'], ['yazi', 'Yazı']],
  ozelYazi: { fiyat: 500, uzunluk: 24 },      // bir kez ödenir, sonra değiştirmek ücretsiz
  /* Usta işi setler: parçaların hepsi alınınca (takılı olması gerekmez) özel kaplama hediye */
  setler: {
    nostalji: { ad: 'Nostaljik dolmuş', hediye: 'Kamyon sandığı', parca: { kaplama: 1, bagaj: 2, panjur: 1, perde: 1, puskul: 1, ayna: 1 } },
    sahil: { ad: 'Sahil rüzgârı', hediye: 'Karadeniz', parca: { alt: 10, kaplama: 4, jantM: 1, kumas: 3, ayna: 4, tabelaR: 4 } },
    gecekusu: { ad: 'Gece kuşu', hediye: 'Neon ızgara', parca: { bitis: 1, neon: 3, led: 5, film: 2, jantM: 4, icIsik: 3 } },
    saray: { ad: 'Padişah', hediye: 'Altın saray', parca: { bitis: 2, jantM: 5, jant: 1, panjur: 3, kumas: 6, perde: 4 } }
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
