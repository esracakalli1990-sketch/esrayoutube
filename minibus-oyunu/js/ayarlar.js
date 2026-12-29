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
  yakitMetre: 0.12,          // metre başına yakıt gideri (₺)
  cezaKirmizi: 150,
  cezaKaza: 80,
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

  gelistirme: {
    motor:  { ad: 'Motor bakımı', aciklama: 'Daha çabuk kalkar, biraz daha hızlı gider', fiyat: [900,1800,3200] },
    koltuk: { ad: 'Ek koltuk', aciklama: 'Dört yolcu daha alır', fiyat: [700,1500,2800] },
    klima:  { ad: 'Klima', aciklama: 'İnmek isteyen daha sabırlı bekler', fiyat: [1200,2400] },
    muavin: { ad: 'Muavin', aciklama: 'Yolcular iki kat hızlı binip iner', fiyat: [4500] }
  }
};
