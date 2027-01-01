/* Kocamustafapaşa'nın ilk 200 metresi elle, kalanı kmp-cephe2.js içinde: kat, renk, çıkma, balkon ve dükkân türleri sokak fotoğraflarına bakılarak elle yazıldı (Mapillary, CC BY-SA 4.0; fotoğraflar oyunda yok).
   Anahtar: binanın köşe ortalaması "x,z" (kmp.js). Gerçek işletme adı yazılmaz, yalnız türü. Alanlar: js/cephe.js başında. */
G.cepheVeri = {
  son: 215,      // güzergâhın fotoğrafla çalışılan kısmı (m)
  bina: [
    /* sol sıra */
    [-4.5, -23.2, { k: 6, r: 0xb7a892, d: 3, p: 3, pt: ['ucl', 'perde', 'vasistas'], b: [[.62, 1, 0xd8d5cc]], cati: 'teras', dk: [['KUYUMCU', '#2a1c14', '#d8b25a', 3], ['KOZMETİK', '#221f4a', '#e8e6f0', 11]] }],
    [15.4, -33.2, { k: 6, r: 0xcdb9a2, zr: 0xb0a898, z: 4.2, m: 1, p: 7, yan: 5, pt: ['ucl', 'yarim', 'tente'], cati: 'teras', dk: [['AMBALAJ', '#efe9e4', '#b01a20', 8], ['TELEFON', '#e6e0d2', '#9a7420', 1], ['KEBAP', '#201a18', '#d8282c', 2, 0x6a1620], ['RESTAURANT', '#201a18', '#d8282c', 2, 0x6a1620]] }],
    [27.1, -48.2, { k: 6, r: 0xa39e93, p: 4, pt: ['ucl', 'yarim'], b: [[.05, .42, 0xb9c2c4, 1], [.58, .95, 0xa8a49a, 1]], cati: 'kiremit', dk: [['KAFE', '#1c1b1a', '#e6e0d4', 7, 0x24211f], ['GİYİM', '#26262a', '#f0eee8', 0]] }],
    [43.6, -49.4, { k: 5, z: 4, r: 0xdcdbd6, bant: 0xe4e3de, dik: 0x5b5a58, p: 5, pt: ['ucl', 'perde', 'tente'], sac: 0x6a655c, cati: 'kiremit', dk: [['PASTA CAFE', '#2a2018', '#f0e0b0', 7, 0xcfc6b0], ['ÇANTA', '#c41760', '#fff', 0], ['BÜFE', '#a31a1e', '#f4ead8', 2]], dky: [['FOTOĞRAF', '#e8b81c', '#b3201c', 8, 0xcfc6b0], ['KAFE', '#3a2a20', '#f0e4cc', 7, 0xa82a24], ['BÜFE', '#a31a1e', '#f4ead8', 12]] }],
    /* meydana bakanlar */
    [81.9, -88.7, { k: 5, r: 0xd2b045, yon: [-1, .2], p: 3, b: [[.55, 1, 0xd2b045, 1]], pt: ['ucl', 'perde'], cati: 'cam', dk: [['LOKANTA', '#f0ece4', '#b02020', 2, 0xe4e0d4]] }],
    [86.7, -75.2, { k: 5, r: 0xc3a08e, yon: [-.9, .4], p: 2, pt: ['ucl', 'vasistas'], cati: 'teras', dk: [['NOTER', '#c01820', '#fff', 13], ['SARRAFİYE', '#efe9dc', '#8a6a1c', 3]] }],
    [89.7, -68.0, { k: 5, r: 0xb48a2c, yon: [-.9, .4], bant: 0xe0dacb, p: 3, pt: ['ucl', 'yarim', 'tente', 'ahsap'], cati: 'teras', dk: [['BÜFE', '#d8481c', '#fff', 12], ['BANKA', '#eceeec', '#17693f', 13]] }],
    [91.4, -60.7, { k: 4, r: 0x232426, zr: 0x1c1b1b, m: 1, p: 3, pt: ['koyu'], z: 4.2, sac: 0x1c1b1b, cati: 'teras', dk: [['FIRIN', '#1b1a1a', '#e8601c', 6], ['TAZE EKMEK', '#1b1a1a', '#e8601c', 6]], dky: [['FIRIN', '#1b1a1a', '#e8601c', 6]] }],
    /* meydandan sonra sol */
    [104.6, -71.3, { k: 6, r: 0xbd9c88, d: 1, m: 1, z: 4, p: 3, pt: ['ucl', 'perde', 'vasistas'], sac: 0x8a7a6c, cati: 'teras', dk: [['DÖNER', '#5e1020', '#f2ece4', 2], ['MOBİLYA', '#e6e2d6', '#9a7820', 14]] }],
    [111.5, -73.1, { k: 6, r: 0xd2d1cb, p: 2, c: [[.08, .92, .75, 2]], pt: ['perde', 'ucl', 'tente'], cati: 'teras', dk: [['ŞARKÜTERİ', '#dedacb', '#4a4436', 12, 0x5d7a68]] }],
    [117.7, -76.0, { k: 6, r: 0xc9c8c2, z: 4.4, p: 2, c: [[.1, .9, .7, 2]], cr: 0x77736a, pt: ['ucl', 'perde'], cati: 'kiremit', dk: [['LOKANTA', '#e0b010', '#b01820', 2]] }],
    [126.2, -79.5, { k: 5, r: 0xa9a59c, dik: 0x6a3f38, p: 3, pt: ['ucl', 'yarim'], sac: 0x6b4438, cati: 'kiremit', dk: [['İÇ GİYİM', '#d2431e', '#fff', 0, 0xc23a1c], ['TEKSTİL', '#d2431e', '#fff', 0, 0xc23a1c]] }],
    [138.7, -84.7, { k: 5, r: 0xc0beb6, yr: 0xd0c6aa, p: 4, pt: ['iki', 'perde', 'yarim'], c: [[.62, .86, .6, 1]], sac: 0x7a6a50, cati: 'kiremit', dk: [['GÜMÜŞÇÜ', '#1f2f6a', '#eef0f4', 3, 0xb9bbb8], ['OPTİK', '#35307c', '#e0782a', 4], ['TEKNİK SERVİS', '#15355c', '#cfe0ee', 12, 0xa8a69c]] }],
    [155.7, -90.6, { k: 6, r: 0xbfb49a, p: 3, yan: 4, pt: ['ucl', 'perde'], b: [[0, .38, 0x4e3026]], sac: 0xbfae8c, cati: 'kiremit', dk: [['BÖREKÇİ', '#6a1420', '#f0c030', 6, 0x3a2a26], ['ÇORBACI', '#6a1420', '#f0c030', 2, 0x3a2a26]], dky: [['BÖREKÇİ', '#6a1420', '#f0c030', 6, 0x3a2a26], ['SİGORTA', '#e9e6de', '#1c5f8f', 13]] }],
    [162.6, -93.8, { k: 5, r: 0xdbd8ce, p: 3, pt: ['ucl', 'yarim'], cati: 'teras', dk: [['GİYİM', '#3c3e40', '#d6d8d8', 0], ['AYAKKABI', '#e9e9e6', '#22262a', 0]] }],
    /* sağ sıra */
    [-11.4, 7.9, { k: 5, r: 0xc9b79c, pt: ['ucl', 'perde'], cati: 'teras', dky: [['BANKA', '#1d4f8a', '#fff', 13], ['ECZANE', '#e9eceb', '#c01822', 11]] }],
    [6.1, -.6, { k: 6, r: 0xbd8c68, d: 3, zr: 0x3a322c, p: 3, yan: 4, pt: ['ucl', 'vasistas', 'koyu'], cati: 'teras', dk: [['BÖREK CAFE', '#2e2523', '#f0e8da', 7, 0x6e1626]] }],
    [13.1, -4.3, { k: 6, r: 0xc3b795, yr: 0xa9a394, p: 2, m: 1, pt: ['ucl', 'vasistas'], cati: 'cam', dk: [['MODA', '#151617', '#eceae6', 0]] }],
    [18.4, -6.9, { k: 6, r: 0x8e6c5c, zr: 0x4a2c1a, p: 2, pt: ['perde', 'yarim'], cati: 'teras', dk: [['KAFE', '#4d2c16', '#ecdcc0', 7]] }],
    [26.0, -8.2, { k: 6, r: 0xbcb8ac, p: 3, c: [[.05, .62, .8, 2]], pt: ['ucl', 'iki', 'perde'], cati: 'kiremit', dk: [['KAFE', '#2a201c', '#e6c8b8', 7, 0x701a2c], ['HEDİYELİK', '#3a2420', '#f0d8c0', 8]] }],
    [34.1, -11.8, { k: 6, r: 0x8b6f4c, bant: 0xa9a59c, p: 3, yan: 3, pt: ['ucl', 'koyu', 'yarim'], b: [[.55, 1, 0xd8d6d0]], sac: 0x76583c, cati: 'kiremit', dk: [['TELEFON', '#1c2a6c', '#f4c020', 1], ['DİŞ KLİNİĞİ', '#eceff0', '#b01a24', 11]] }],
    [50.3, -19.2, { k: 5, z: 4.6, r: 0xa3674c, p: 4, yan: 3, c: [[0, .22, 1, 1]], cr: 0xe6e4de, pt: ['ucl', 'perde', 'vasistas'], sac: 0xa08458, cati: 'kiremit', dk: [['FOTOĞRAF', '#157a78', '#f0d030', 8], ['TELEFON', '#eceeef', '#c01820', 1], ['KURUYEMİŞ', '#5a3018', '#f0c860', 12]] }],
    [61.5, -24.0, { k: 6, r: 0x8fa0a2, d: 0, p: 4, pt: ['ucl', 'perde', 'vasistas'], sac: 0x8a8d8a, cati: 'teras', dk: [['GİYİM', '#8e8c86', '#8a1c24', 0], ['PARFÜMERİ', '#3a3032', '#e8d0c8', 11]] }],
    [69.7, -26.2, { k: 6, r: 0xb89a8c, dik: 0xdad6cc, p: 2, pt: ['ucl', 'perde'], sac: 0x7a5040, cati: 'kiremit', dk: [['AYAKKABI', '#3c2a22', '#f0e4d0', 0]] }],
    [79.8, -33.5, { k: 4, r: 0xc6c1b4, yr: 0xc9c0ac, p: 5, pt: ['ucl', 'yarim', 'perde'], b: [[.6, .84, 0xc6c1b4, 1]], sac: 0x6a4a3c, cati: 'kiremit', dk: [['UCUZLUK', '#eceae4', '#b81c24', 8], ['KİTAP', '#26282c', '#e02a2a', 8], ['DÖVİZ', '#1a1a1c', '#e04030', 13]] }],
    [98.8, -40.2, { k: 6, r: 0x735247, d: 1, yr: 0xc8bca8, p: 2, yan: 4, sut: 0xdedad0, pt: ['ucl', 'perde'], cati: 'kiremit', dk: [['TELEFON', '#e9edee', '#14788c', 1], ['DÖVİZ', '#17181a', '#f2c52c', 13]] }],
    [108.6, -41.8, { k: 6, r: 0xbcb09a, dik: 0x996850, p: 4, pt: ['ucl', 'perde', 'yarim'], sac: 0x6a4030, cati: 'teras', dk: [['SAATÇİ', '#1a4a7c', '#fff', 11], ['BEYAZ EŞYA', '#c2141c', '#fff', 9], ['BEYAZ EŞYA', '#e9eaea', '#c2141c', 9]] }],
    [121.1, -43.9, { k: 6, r: 0x3f7a7c, p: 4, pt: ['ucl', 'perde', 'koyu'], cati: 'cam', dk: [['FOTOĞRAF', '#c8281e', '#ffd23a', 8], ['KOKOREÇ', '#1c1716', '#e02c24', 2, 0xb41e22]] }],
    [126.9, -52.4, { k: 6, r: 0xc9b47c, d: 1, yr: 0xc9b47c, p: 2, pt: ['ucl', 'perde'], cati: 'cam', dk: [['KURU TEMİZLEME', '#1f8094', '#fff', 10]] }],
    [132.2, -55.3, { k: 2, z: 3.1, r: 0x1c55a4, zr: 0xd8dde0, p: 1, pt: ['koyu'], cati: 'kiremit', catir: 0x1a468c, dk: [['PUB & CAFE', '#184c9c', '#fff', 7]] }],
    [136.8, -57.5, { k: 2, z: 3.2, r: 0x5c1420, zr: 0x3c1018, p: 1, pt: ['koyu'], cati: 'teras', dk: [['OUTLET', '#ece9e4', '#5c1420', 0]] }],
    [143.3, -57.1, { k: 5, z: 3.9, r: 0x9a9c9c, yr: 0xc2b394, p: 3, c: [[.04, .96, .8, 3]], cr: 0xc9cac6, pt: ['ucl', 'vasistas', 'perde'], cati: 'kiremit', dk: [['KIRTASİYE', '#1c1a1c', '#d8302a', 8], ['GİYİM', '#b4161e', '#fff', 0, 0x9a1a20]] }],
    [160.9, -56.7, { k: 6, r: 0xc99a30, yr: 0xc99a30, yan: 7, pt: ['ucl', 'perde', 'vasistas'], cati: 'cam', dky: [['PASTANE', '#1e1c1c', '#f0e8d8', 7, 0x26221f], ['SİMİT', '#1e1c1c', '#f0e8d8', 6, 0x26221f]] }],
    [166.5, -63.9, { k: 6, r: 0xc99a30, p: 4, pt: ['ucl', 'perde', 'vasistas'], cati: 'cam', dk: [['PASTANE', '#1e1c1c', '#f0e8d8', 6, 0x26221f], ['UNLU MAMUL', '#1e1c1c', '#f0e8d8', 6, 0x26221f], ['MUHASEBE', '#1c3f8c', '#fff', 13]] }],
    [175.0, -67.2, { k: 6, r: 0xb09284, p: 3, pt: ['ucl', 'perde'], sut: 0xcfc8be, cati: 'teras', dk: [['KURUYEMİŞ', '#6a1c18', '#f0c860', 12], ['LOKANTA', '#7a2a1c', '#fff', 2, 0x5a4030]] }],
    [188.6, -69.7, { k: 6, r: 0xb09284, p: 6, pt: ['ucl', 'perde', 'yarim'], sut: 0xcfc8be, cati: 'teras' }],
  ],
  /* haritada olmayan alçak dükkânlar (fotoğrafta var) */
  ek: [[128.4, -58.6, 132.8, -60.6, 136, -51.9, 131.6, -50], [132.9, -60.7, 137.5, -62.9, 140.6, -54.4, 136.1, -52]],
  /* sokak düzeni, yön yön (0 Yusufpaşa'ya, 1 Kocamustafapaşa'ya). Yan: 1 sağ, -1 sol; uzaklıklar güzergâhın metresi.
     agac [yan,baş,son,aralık,ölçek,kaldırım kenarından uzaklık]  park [yan,baş,son]  direk/duba [yan,baş,son,aralık]
     duvar: haritadaki bahçe çizgisine verilen biçim [yan,baş,son,tür,ek]  ekduvar: haritada olmayan [yan,baş,son,kenardan,tür,ek]  koy [tür,yan,metre,kenardan,ek] */
  yol: [{
    ara: [[1, 1490], [1650, 1735]],
    agacNok: [[14, 4.5], [25, 4.5], [31, 4.5], [43, 4.6], [52, 4.6], [60, 4.6], [74, 4.6], [86, 4.8], [128, 4.5], [163, 4.6], [178, 4.6], [187, 4.6], [196, 4.6], [207, 4.6], [16, -4.9], [44, -4.9], [172, -4.9], [183, -4.9], [193, -4.9]],
    parkNok: [[13, 36], [40, 52], [76, 94], [103, 158], [171, 214]],      // sağ kenarda kesintisiz park
    lamba: [22, 48, 80, 108, 136, 166, 196, 228, 260, 292, 324, 356, 388, 420, 452],      // yolun ortasına telle asılı
    agac: [[-1, 232, 276, 9, .8], [-1, 308, 346, 8], [-1, 352, 372, 9], [-1, 402, 478, 10, .6], [-1, 692, 742, 9, .7], [-1, 806, 850, 11, 1.4], [-1, 856, 934, 8, 1.3], [-1, 952, 1000, 8, .85], [-1, 1076, 1076, 9, 1.1, 2.4], [-1, 1256, 1288, 10, 1.1, 4.5], [-1, 1302, 1338, 9, 1, 1.6], [-1, 1374, 1400, 9, .9], [-1, 1452, 1490, 9], [-1, 1655, 1735, 9, .9],
      [1, 262, 272, 8], [1, 296, 400, 8, 1.1], [1, 406, 470, 13, .6], [1, 504, 600, 5, 1.4, 4.4], [1, 604, 690, 6, 1.3, 4.6], [1, 696, 806, 5, 1.5, 4.4], [1, 842, 986, 5, 1.5, 4.4], [1, 864, 970, 35, 1.1], [1, 1048, 1048], [1, 1060, 1062], [1, 1284, 1314, 8, 1, 4.6], [1, 1388, 1480, 10, .95], [1, 1655, 1735, 10, 1.25]],
    park: [[-1, 222, 282], [-1, 306, 378], [-1, 398, 474], [-1, 530, 645], [-1, 846, 934], [-1, 1372, 1402], [-1, 1424, 1486], [1, 256, 400], [1, 418, 470], [1, 1338, 1356], [1, 1392, 1488]],
    direk: [[-1, 690, 700], [-1, 940, 1240, 36], [-1, 1374, 1490, 34], [1, 640, 680, 38], [1, 905, 990, 40], [1, 1655, 1735, 28]],
    duba: [[1, 500, 690], [1, 842, 862], [1, 874, 896], [-1, 1012, 1018, 1.8], [1, 1690, 1735, 2.6]],
    duvar: [[1, 468, 500, 'korkuluk'], [1, 500, 597, 'parmak'], [1, 597, 620, 'demir'], [1, 620, 692, 'tassac'], [1, 692, 808, 'moloz', { h: 1.9, sarmasik: 1 }], [1, 808, 838, 'yok'], [1, 838, 850, 'sac'], [1, 850, 1012, 'demir'], [1, 1012, 1086, 'yok'], [1, 1140, 1166, 'yok'], [1, 1274, 1318, 'kesme'], [1, 1360, 1410, 'yok'], [1, 1410, 1492, 'demir'], [1, 1492, 1600, 'moloz'],
      [-1, 215, 290, 'yok'], [-1, 680, 760, 'korkuluk'], [-1, 940, 985, 'yok'], [-1, 1290, 1340, 'korkuluk'], [-1, 1360, 1400, 'korkuluk'], [-1, 1470, 1495, 'siva', { sarmasik: 1 }]],
    ekduvar: [[-1, 1250, 1291, 2, 'kesme', { h: 5 }], [1, 502, 597, 2.6, 'parmak'], [1, 597, 622, 2.6, 'demir'], [1, 622, 688, 2.6, 'tassac'], [1, 696, 808, 2.6, 'moloz', { h: 1.9, sarmasik: 1 }], [1, 838, 850, 2.6, 'sac'], [1, 850, 1004, 2.6, 'demir']],
    koy: [['harabe', -1, 392, 1.3, { w: 5, h: 6.6, d: 1.6 }], ['hastanekapi', 1, 825, 3.4, { w: 17, h: 8.6, don: 0 }], ['tackapi', 1, 1293, 2.5, { w: 5.4, h: 8, yazi: 1 }], ['direk', -1, 858, 1, { h: 20 }], ['bufe', 1, 897, 2.2, { v: 12 }], ['otag', -1, 846, 0, { mut: 14.6, w: 11 }], ['otag', -1, 860, 0, { mut: 14.6, w: 13, c: 0x4a3326 }], ['otag', -1, 893, 0, { mut: 13.6, w: 20, c: 0x5a2a20 }], ['totem', 1, 482, 3], ['baraka', -1, 1298, 3.2, { w: 9 }], ['sundurma', -1, 1318, 3, { w: 18, d: 6, gec: 1 }], ['pano', -1, 1474, 1.6, { c: 0x8f8d84 }], ['pano', -1, 1478, 1.6, { c: 0xa09a8c }], ['kulube', -1, 1502, 3]],
  }, {
    ara: [[5, 1930]],
    agacYer: [[338, -298, 1.1, 2], [346, -286, 1.2, 2], [356, -280, 1, 2], [372, -284, 1.2, 2], [388, -298, 1.1, 2], [390, -314, 1.2, 2], [384, -330, 1, 2], [350, -326, 1.1, 2], [374, -338, 1.2, 2], [360, -342, 1, 2], [96, -170, 1.1, 2], [92, -152, 1, 2], [58, -146, 1.1, 2], [1236, -476, 1.1, 2], [1232, -464, 1.2, 2], [618, -364, 1, 2], [584, -322, 1.1, 2]],      // cami avlularındaki çam ve serviler [x,z,ölçek,tür]
    agac: [[1, 8, 205, 9, 1.35, 1.6], [-1, 8, 60, 9, .9, 2], [-1, 362, 470, 7, 1.15, 4.2], [1, 360, 462, 6, 1.35, 4], [-1, 476, 494, 7, .9, 3.4], [1, 478, 500, 9, 1.1], [1, 528, 556, 9, .9], [-1, 594, 616, 5, .7], [-1, 640, 682, 6, 1.3, 3.6], [1, 652, 696, 7, 1.25, 3.6], [-1, 752, 752], [-1, 786, 826, 8, 1.05], [1, 806, 838, 9, 1.05], [-1, 908, 950, 7, 1.25, 3.6], [-1, 956, 1030, 8, 1, 3.6], [-1, 1052, 1086, 16, .8], [-1, 1172, 1296, 8, .95], [-1, 1180, 1290, 8, 1.15, 7], [1, 1192, 1262, 9, .95], [1, 1318, 1328, 9, 1.1], [-1, 1336, 1402, 9, 1.35], [1, 1330, 1404, 9, 1.35], [-1, 1410, 1560, 13, .85], [1, 1416, 1566, 12, .8], [-1, 1566, 1600, 12, 1.1], [1, 1590, 1700, 14, .75], [-1, 1714, 1800, 8, 1.1, 1.4], [1, 1712, 1792, 9], [-1, 1812, 1926, 8, 1.25, 1.8], [1, 1848, 1908, 8, 1.15]],
    park: [[-1, 374, 470], [1, 524, 590], [-1, 712, 730], [-1, 770, 850], [-1, 990, 1040], [1, 1186, 1580], [-1, 1284, 1580], [1, 1618, 1664], [-1, 1664, 1740]],
    direk: [[1, 14, 235, 30], [1, 384, 470, 32], [-1, 740, 1000, 36], [1, 1012, 1180, 36], [-1, 1184, 1400, 36], [1, 1404, 1700, 36], [1, 1712, 1925, 36], [-1, 1754, 1830, 34]],
    duba: [[1, 8, 200, 2.6], [1, 478, 496, 1.8, 1], [1, 600, 606, 3, 1], [1, 688, 708, 3, 3], [-1, 1598, 1650, 2.2], [-1, 1738, 1752, 2.6, 3], [1, 1168, 1180, 2.4, 2]],
    duvar: [[-1, 345, 434, 'yuksek'], [-1, 434, 456, 'mavisac'], [-1, 456, 500, 'yuksek', { h: 3.6, sarmasik: 1 }], [-1, 550, 582, 'kesme', { h: 3 }], [-1, 640, 700, 'kesme', { h: 2.5 }], [-1, 900, 952, 'okul'], [-1, 952, 1026, 'paravan'], [-1, 1026, 1045, 'korkuluk'], [-1, 1165, 1300, 'alcak'], [-1, 1740, 1802, 'paravan'], [-1, 1802, 1838, 'moloz'], [-1, 1838, 1935, 'yok'],
      [1, 345, 366, 'siva', { h: 3, sarmasik: 1 }], [1, 366, 462, 'siva', { h: 3.8, cit: [0x3c5a44, 1, .3] }], [1, 462, 484, 'pembe', { h: 3, sarmasik: 1 }], [1, 484, 548, 'korkuluk'], [1, 590, 616, 'kesme', { h: 4 }], [1, 636, 680, 'kesme', { h: 4.6 }], [1, 680, 724, 'moloz', { h: 3.2 }], [1, 1076, 1162, 'beton'], [1, 1185, 1262, 'moloz', { h: 2.9 }], [1, 1292, 1332, 'demir'], [1, 1600, 1700, 'korkuluk'], [1, 1700, 1800, 'korkuluk'], [1, 1856, 1935, 'yok']],
    ekduvar: [[-1, 362, 432, 1.8, 'yuksek'], [-1, 434, 454, 1.8, 'mavisac'], [1, 366, 460, 2, 'siva', { h: 3.8, cit: [0x3c5a44, 1, .3] }], [1, 484, 508, 2.2, 'korkuluk'], [-1, 620, 642, 1.1, 'yesilsac', { h: 4 }], [-1, 643, 676, 1.8, 'kesme', { h: 2.5 }], [1, 690, 722, 1.8, 'moloz', { h: 3.2 }], [-1, 868, 884, 1.6, 'moloz', { h: 3, sarmasik: 1 }], [-1, 910, 949, 2, 'okul'], [-1, 952, 1024, 1.8, 'paravan'], [1, 1086, 1158, 2, 'beton'], [-1, 1180, 1285, 5.2, 'alcak'], [-1, 60, 204, .6, 'korkuluk']],
    koy: [['pano', -1, 352, 1.6, { c: 0x9a9488 }], ['tackapi', -1, 658, 1.9, { w: 2.6, h: 3.6 }], ['tackapi', 1, 640, 1.6, { w: 3.2, h: 6.4 }], ['bufe', 1, 1187, 2.4, { v: 8, c: 0x7a2a24 }], ['cesme', -1, 1810, 1.6, { w: 3.8 }]],
  }],
};
