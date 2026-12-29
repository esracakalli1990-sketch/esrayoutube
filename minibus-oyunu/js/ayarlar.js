/* Oyunun bütün ayarları ve metinleri burada. Yeni durak, söz veya geliştirme
   eklemek için çoğu zaman yalnızca bu dosyayı değiştirmek yeter. */
window.G = window.G || {};
G.ayar = {
  gunSuresi: 300,            // bir iş günü kaç saniye sürer
  saatBas: 7, saatSon: 21,
  ucret: 25,                 // kişi başı
  baslangicPara: 500,
  kapasite: 14,
  yakitMetre: 0.12,          // metre başına yakıt gideri (₺)
  cezaKirmizi: 150,
  cezaKaza: 80,
  sabir: 35,                 // para üstü bekleme süresi (sn)
  inisSuresi: 25,            // "müsait bir yerde" için tanınan süre (sn)
  azamiHiz: 15, ivme: 5, fren: 12,
  trafik: 16,                // yoldaki araba sayısı

  // Harita: 4x4 kavşaklı ızgara. Kavşaklar [i, j] ile adlandırılır.
  izgara: { n: 4, ara: 80, yol: 6 },
  hat: [[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[2,2],[2,3],[1,3],[0,3],[0,2],[0,1]],
  isikli: [[1,0],[3,1],[2,2],[1,3],[0,1],[1,1],[2,1],[1,2]],
  // kenar: hat dizisindeki kaçıncı kavşaktan sonraki yol parçası
  duraklar: [
    { ad: 'Meydan', kenar: 0 }, { ad: 'Çarşı', kenar: 2 },
    { ad: 'Hastane', kenar: 3 }, { ad: 'Sanayi', kenar: 5 },
    { ad: 'Okul', kenar: 6 }, { ad: 'Sahil', kenar: 8 },
    { ad: 'Pazar yeri', kenar: 9 }, { ad: 'Cami önü', kenar: 11 }
  ],
  dukkanlar: ['BAKKAL','KASAP','BERBER','ÇAY OCAĞI','KURUYEMİŞ','FIRIN','TERZİ','ECZANE','TUHAFİYE','LOKANTA','NALBUR','EMLAK'],

  paralar: [[5,'#8a5a3c'],[10,'#c0392b'],[20,'#3d8b4f'],[50,'#d9771e'],[100,'#2b6cb0']],

  gelistirme: {
    motor:  { ad: 'Motor bakımı', aciklama: 'Daha çabuk kalkar, biraz daha hızlı gider', fiyat: [900,1800,3200] },
    koltuk: { ad: 'Ek koltuk', aciklama: 'Dört yolcu daha alır', fiyat: [700,1500,2800] },
    klima:  { ad: 'Klima', aciklama: 'Yolcular daha sabırlı olur', fiyat: [1200,2400] },
    muavin: { ad: 'Muavin', aciklama: 'Para üstünü senin yerine verir', fiyat: [4500] }
  },

  soz: {
    uzat1: ['Bir kişi uzatır mısınız?','Kaptan, bir kişi alır mısın?','Şuradan bir kişi…','Abi bir kişi, bozuk yok kusura bakma.'],
    uzat2: ['İki kişi uzatır mısınız?','Biri benden, biri arkadaştan: iki kişi.','Kaptan, iki kişi alıver.'],
    durak: ['{d} durağında inecek var!','{d} durağında indirir misin kaptan?','Kaptan, {d} geldi mi?'],
    musait: ['Müsait bir yerde!','Kaptan, müsait bir yerde inebilir miyim?','Şu köşede müsait bir yerde lütfen.'],
    kacti: ['Kaptan, durağı geçtin! Müsait bir yerde indir.','Ben orada inecektim! Müsait bir yerde artık…'],
    kizgin: ['Yarım saattir "inecek var" diyorum!','Bir daha binmem bu minibüse.'],
    eksik: ['Kaptan, para üstü eksik oldu!','Bunun üstü bu kadar mı?'],
    fazla: ['Allah bereket versin kaptan! (Fazla verdin)'],
    tamam: ['Eyvallah kaptan.','Tamamdır, sağ ol.','Bereketli olsun.'],
    paraGecti: ['Para üstünü alamadım, paramı geri ver!'],
    indi: ['Hayırlı işler kaptan!','Kolay gelsin.','Sağ ol, eline sağlık.'],
    kaza: ['Kaptan ne yapıyorsun!','Yavaş, can taşıyorsun!','Çayım döküldü!'],
    dolu: ['Arkaya doğru ilerleyelim! Yer kalmadı.']
  }
};
