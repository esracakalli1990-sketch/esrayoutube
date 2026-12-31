/* Akşam: minibüs yıkanır, hesap görülür, çay masasında sohbet edilir, sanayi ve galeriye bakılır.
   Durum G.durum.mod === 'aksam'. Panel arayuz.js içindeki G.aksamPano ile çizilir. */
{
  const D = G.dunya, { T, sahne, kamera } = D, A = G.ayar, R = D.arac, bus = G.bus, M = D.mekan.yikama, mat = M.mat, v = new T.Vector3();
  const nokta = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(mat), aciEk = Math.atan2(mat.elements[8], mat.elements[10]);
  const koy = (g, x, y, z, yon) => { g.position.copy(nokta(x, y, z)); g.rotation.y = yon + aciEk; return g; };
  const yumus = u => u * u * (3 - 2 * u);
  const AD = { dede: 'Hasan Dayı', mustafa: 'Mustafa', cem: 'Cem', garson: 'Garson', galeri: 'Galerici', banka: 'Banka', usta: 'Usta' };
  const K = G.aksam = { su: false, AD };
  let kisiler, garson, bardak, galeri = {}, arkadas = [], yikik = [], t = 0, evre = '', bas, yon = -1, sekme = 'hesap', secili = 'orta', sira = [], bekle = 0, gSoz = null, konusan = '', susma = 0, istek = null, gt = 9, kasik = 4, cks = 0, rapor, bakis = new T.Vector3(), kam = new T.Vector3(), kes = true;

  const susVar = () => sekme === 'sus' || sekme === 'modifiye';      // minibüsün yakından görüldüğü sekmeler

  /* sohbet: güne göre seçilir, bitince yenisi başlar */
  const HEP = [['mustafa.mazot1', 'dede.mazot2', 'mustafa.mazot3'], ['mustafa.musait1', 'cem.eyvallah', 'mustafa.musait3'], ['cem.mac1', 'mustafa.mac2', 'cem.isik'], ['dede.eski1', 'cem.at1', 'dede.at2', 'dede.eski2'], ['dede.temiz1', 'mustafa.temiz2'], ['dede.bu', 'dede.sabir']]; let torba = [];
  HEP[1] = ['mustafa.musait1', 'mustafa.musait3'];
  function acilis(r) {
    const s = [G.sec(['dede', 'mustafa', 'cem']) + '.hosgeldin'];
    if (r.ceza) s.push('mustafa.kirmizi1', 'dede.kirmizi2'); if (r.hasar) s.push('cem.kaporta'); if (r.hasar && r.ceza) s.push('cem.olsun');
    if (r.kar > 700) s.push('mustafa.cok', 'cem.masallah'); else if (r.kar < 250) s.push('dede.az'); else if (r.tamir) s.push('mustafa.sansli');
    return s;
  }
  function sohbet() {
    if (!torba.length) { torba = [...HEP].sort(() => Math.random() - .5); torba.splice(2, 0, G.kayit.radyo.kanal ? ['cem.turku', 'mustafa.muzik'] : ['cem.turku', 'mustafa.antika', 'cem.eyvallah']); }
    return torba.shift();
  }
  K.soyle = id => { sira.length = 0; bekle = G.soyle(id) + .7; konusan = id.split('.')[0]; return bekle; };

  /* günün hesabı */
  function hesap() {
    const d = G.durum, k = G.kayit, S = G.sehir, gorevOk = S.gorevSonuc(), gorev = gorevOk ? S.gorev.odul : 0; d.gider.yikama = A.yikamaUcret;
    if (G.bakim.ariza?.asama === 'uyari') d.gider.tamir += Math.round(G.bakim.ariza.tutar * G.bakim.masraf() / 10) * 10;       // sorunla geldiyse burada yapılır
    const gider = G.giderler(), kar = d.hasilat - gider + gorev;
    rapor = { gece: d.gece, gun: G.gunNo(), hat: D.hat.ad, hasilat: d.hasilat, tasinan: d.tasinan, ceza: d.ceza, hasar: d.hasar, ...d.gider, gorev, gorevAd: S.gorev.ad, gorevOk, kar, rekor: !d.gece && kar > k.rekor };
    d.kapandi = true; k.para += kar; if (rapor.rekor) k.rekor = kar; if (!d.gece) { rapor.borc = G.para.aksam(k.gun); k.gun++; } G.kaydet(); G.yay('gunSonu', rapor);
  }
  K.gir = (isinla = false) => {
    const d = G.durum; if (d.mod === 'aksam') return; hesap(); d.mod = 'aksam'; G.rota.hedefle(null); G.yolcu.bosalt(); sahneAc(true);
    if (isinla) { const p = nokta(226, .17, 360); bus.poz.copy(p); bus.yon = -Math.PI / 2 + aciEk; }
    const l = bus.l; yon = -1; bas = { p: bus.poz.clone(), y: bus.yon }; bus.hiz = 3; bus.dir = 0; bus.kapi = false; bus.engelli = 0; for (const q in bus.girdi) bus.girdi[q] = 0;
    t = 0; evre = 'gir'; sekme = 'hesap'; sira = acilis(rapor); if (rapor.borc?.soz) sira.splice(1, 0, rapor.borc.soz); bekle = 4.4; torba = []; istek = null; gt = 9; bardak.visible = false; kes = true; yikik.length = 0;
    bus.ozelKamera = kameraci; G.yay('aksam', rapor);
  };
  function sahneAc(a) { kisiler.forEach(k => k.g.visible = a); garson.visible = a; arkadas.forEach(m => m.g.visible = a); if (a) koy(garson, 217.2, .2, 376.4, -Math.PI / 2); }
  K.cik = () => { sahneAc(false); bus.ozelKamera = bus.sahneIsik = null; K.su = false; evre = ''; };
  K.sekme = s => { sekme = s; if (s === 'galeri') { if (!K.gorustu) { K.gorustu = true; K.soyle('galeri.hosgeldin'); if (G.kayit.para < A.araclar.orta.fiyat) sira = ['galeri.senet']; } } K.bakis = 'on'; if ((s === 'sus' || s === 'modifiye') && evre !== 'bitti') { evre = 'cik'; t = 0; yikik.length = 0; } };
  K.sec = tip => { secili = tip; };
  K.iste = i => { if (istek || gt < 6) return false; istek = A.icecekler[i]; if (G.kayit.para < istek.fiyat) { istek = null; return false; } G.kayit.para -= istek.fiyat; G.kaydet(); gt = 0; return true; };
  K.veda = () => K.soyle(G.sec(['dede.haydi', 'mustafa.yarin', 'cem.gece']));

  /* kameralar: ızgara yerleriyle [göz, bakış] */
  function hedefKam() {
    const orta = evre === 'cik' || evre === 'bitti', X = 200 + (orta ? yon * 13.5 : 0);
    if (sekme === 'galeri') { const x = secili === 'luks' ? 216 : 184; return [x + 4.6, 2.3, 346.5, x, 1.35, 338]; }
    if (susVar()) return { yazi: [X - yon * 5, 1.75, 361, X - yon * 2.9, 1.3, 360], arka: [X - yon * 7.4, 2, 363.4, X - yon * 2, 1.2, 360], yan: [X + yon * .4, 1.7, 367.6, X + yon * .2, 1.25, 360], teker: [X + yon * 3.4, .95, 363.6, X + yon * 1.7, .6, 360.8], ic: [X - yon * 2.5, 2.16, 360 - yon * .2, X + yon * 3, 1.45, 360 - yon * .14] }[K.bakis] || [X + yon * 6.6, 1.9, 364.6, X + yon * .6, 1.15, 360];
    if (t < 6.5 && evre !== 'bitti' && evre !== 'cik') return [200 - yon * 1, 2.5, 369.4, 200 - yon * 1, 1.6, 360];
    return [207.3, 1.95, 381.2, 205.4, 1.05, 375.4];
  }
  function kameraci(dt) {
    const h = hedefKam(), g = nokta(h[0], h[1], h[2]), b = nokta(h[3], h[4], h[5]), hiz = 1 - Math.exp(-dt * 2.6);
    const y = b.clone().sub(g), u = y.length(), dar = G.ekran.w < 700; y.normalize(); const s = dar ? 0 : u * (susVar() && K.bakis === 'ic' ? .16 : susVar() && K.bakis === 'yazi' ? .46 : .3); b.x += y.z * s; b.z -= y.x * s;       // pano solda: sahne sağda kalsın
    if (kes) { kam.copy(g); bakis.copy(b); kes = false; } else { if (kam.distanceTo(g) > 30) { kam.copy(g); bakis.copy(b); } kam.lerp(g, hiz); bakis.lerp(b, hiz); }
    const gal = sekme === 'galeri', x = secili === 'luks' ? 216 : 184, masa = !gal && !susVar() && h[0] > 207;
    bus.sahneIsik = gal ? { p: nokta(x + 5, 5, 348), h: nokta(x, 1, 338), aci: .75, uzak: 30, guc: 4, renk: 0xfff3e0 } : masa ? { p: nokta(207.1, 2.62, 378.9), h: nokta(205.7, .8, 376.2), aci: 1.25, uzak: 12, guc: 3.2, renk: 0xffc98a } : { p: nokta(200 - yon * 3, 4.2, 368), h: nokta(200 + (susVar() ? yon * 13 : 0), 1, 360), aci: .9, uzak: 30, guc: 2.4, renk: 0xeaf4ff };
    kamera.position.copy(kam); kamera.lookAt(bakis); const f = kamera.aspect < 1 ? 72 : 52; if (Math.abs(kamera.fov - f) > .1) { kamera.fov = f; kamera.updateProjectionMatrix(); }
  }

  function yika(dt) {      // önce köpük, sonra su, en son buhar
    K.su = t > .3 && t < 13; if (t > 13.6) { evre = 'cik'; t = 0; return; } if (D.kalite.seviye < 0) return;
    const r = G.rast, tara = Math.sin(t * 1.4) * 3; cks -= dt; if (cks > 0) return; cks = .022;
    for (const s of [-1, 1, -1, 1]) {
      const kopuk = t < 6, p = nokta(200 + tara + r(-.5, .5), r(2.2, 3.9), 360 + s * 3.2), q = nokta(200 + tara, 1.4, 360).sub(p).multiplyScalar(kopuk ? 1.1 : 1.7);
      if (t < 12.5) G.efekt.at({ x: p.x, y: p.y, z: p.z, vx: q.x, vy: q.y * .6, vz: q.z, boy: kopuk ? r(.9, 1.6) : r(.5, .9), buyume: kopuk ? .9 : 1.8, omur: kopuk ? .95 : .7, renk: kopuk ? 0xffffff : 0xcfe6f5, alfa: kopuk ? .75 : .5, agir: 2 });
      if (kopuk || t < 9) { const z = nokta(200 + r(-3, 3), r(.6, 2.8), 360 + s * 1.12); G.efekt.at({ x: z.x, y: z.y, z: z.z, vy: -.3, boy: r(.8, 1.5), buyume: .15, omur: r(1.4, 2.4), renk: 0xffffff, alfa: kopuk ? .85 : .4 }); }
    }
  }
  G.sistem({
    kur() {
      const Yer = [['dede', R.ROL.dede, 205.13, 376.13], ['mustafa', R.ROL.mustafa, 206.87, 376.13], ['cem', R.ROL.cem, 205.13, 377.87]];
      kisiler = Yer.map(([ad, no, x, z]) => { const g = R.insan(no, 'otur'); koy(g, x, .2, z, Math.atan2(206 - x, 377 - z)); return { ad, g }; });
      garson = R.insan(R.ROL.garson); bardak = new T.Group(); sahne.add(bardak); const Y = new D.Yigin(), s = new T.CylinderGeometry(.038, .028, .1, 10), tb = new T.CylinderGeometry(.075, .06, .012, 14); kisiler.forEach(({ g }, i) => { const x = 206 + [-.42, .42, -.42][i], z = 377 + [-.42, -.42, .42][i]; Y.geo(tb, 0xe9e6df, x, .955, z); Y.geo(s, 0x8a2a08, x, 1.01, z, 0, 1, 1, 1, 0, 0, .15); }); const c = Y.bitir(sahne, R.parca); c.applyMatrix4(mat);
      arkadas = [[177, 356, 0xe08a1a, 0x4a5a2a, 'ÖMÜR BİTER YOL BİTMEZ'], [172.5, 356, 0xf2f2f2, 0x14264d, 'YOLCU YOLUNDA GEREK']].map(([x, z, serit, alt, yazi]) => { const m = R.minibus({ model: z === 356 && x < 175 ? 'master' : 'emektar', alt, serit, yazi }); koy(m.g, x, .17, z - 8, 0); sahne.add(m.g); return m; });
      for (const [tip, i, ust, alt] of [['orta', 0, 0xf3f4f4, 0x1c4f9c], ['luks', 2, 0x14171b, 0x14171b]]) { const m = galeri[tip] = R.minibus({ tip: tip === 'orta' ? 1 : 2, ust, alt, jant: tip === 'luks' ? 0xc99a2e : 0xb9bfc4, yazi: 'YILDIZ OTO', plaka: 'SATILIK' }), [x, z] = M.galeri[i]; koy(m.g, x, .3, z, -.25); sahne.add(m.g); }
      // otoparktaki sabah ekibi ve park etmiş minibüsler
      const P = D.mekan.otopark, om = P.mat, oa = Math.atan2(om.elements[8], om.elements[10]), ok = (g, x, y, z, r) => { g.position.set(x, y, z).applyMatrix4(om); g.rotation.y = r + oa; };
      K.park = [[P.dolu[0], 0x8c231c, 0, 'ÖMÜR BİTER YOL BİTMEZ', '34 HSN 53'], [P.dolu[1], 0x4a5a2a, 0, 'YOLCU YOLUNDA GEREK', '34 MST 28'], [P.dolu[4], 0x14264d, 1, 'ANA GİBİ YAR OLMAZ', '34 CEM 07']].map(([x, alt, tip, yazi, plaka]) => { const m = R.minibus({ model: tip ? 'master' : 'emektar', tip, alt, yazi, plaka }); ok(m.g, x, .17, 190.6, 0); sahne.add(m.g); return m.g; });
      K.sabah = [[R.ROL.dede, 273.6, 196.6], [R.ROL.mustafa, 275, 196.4], [R.ROL.cem, 274.4, 197.9]].map(([no, x, z], i) => { const g = R.insan(no, i === 1 ? 'konus' : ''); ok(g, x, .2, z, Math.atan2(274.35 - x, 196.95 - z)); return g; });
      sahneAc(false);
    },
    gunBasi() { K.cik(); K.gorustu = false; sabahSoz = G.durum.gece ? 0 : 1.6; },
    guncelle(dt) {
      const c = kamera.position, uzak = (g, m) => Math.hypot(g.position.x - c.x, g.position.z - c.z) < m; for (const g of K.park) { g.visible = uzak(g, 95); g.ince(g.visible ? Math.hypot(g.position.x - c.x, g.position.z - c.z) : 99); } for (const g of K.sabah) g.visible = !G.durum.gece && uzak(g, 70); for (const a in galeri) galeri[a].g.visible = uzak(galeri[a].g, 80);
      if (G.durum.mod === 'oyun') {
        if (sabahSoz > 0 && (sabahSoz -= dt) <= 0) G.soyle(['dede.sabah', 'mustafa.sabah', 'cem.sabah'][(G.kayit.gun - 1) % 3], { t: 'iyi' });
        const l = bus.l; if (G.durum.asama === 'yikama' && l.x > 171 + M.kx && l.x < 229 + M.kx && l.z > 348 + M.kz && l.z < 368.5 + M.kz) K.gir(); return;
      }
      if (G.durum.mod !== 'aksam') return; t += dt;
      const park = nokta(200, .17, 360), hy = yon * Math.PI / 2 + aciEk;
      if (evre === 'gir') {
        const u = Math.min(1, t / 3.4), e = yumus(u), f = new T.Vector3(Math.sin(bas.y), 0, Math.cos(bas.y)), g = new T.Vector3(Math.sin(hy), 0, Math.cos(hy)), L = bas.p.distanceTo(park) * .45, a = bas.p.clone().addScaledVector(f, L), b = park.clone().addScaledVector(g, -L), i = 1 - e;
        const o = bus.poz.clone(); bus.poz.set(0, 0, 0).addScaledVector(bas.p, i ** 3).addScaledVector(a, 3 * i * i * e).addScaledVector(b, 3 * i * e * e).addScaledVector(park, e ** 3); v.copy(bus.poz).sub(o); bus.hiz = v.length() / Math.max(dt, .001); if (bus.hiz > .5) bus.yon = Math.atan2(v.x, v.z);
        if (u === 1) { bus.yon = hy; bus.hiz = 0; evre = 'yika'; t = 0; }
      } else if (evre === 'yika') yika(dt);
      else if (evre === 'cik') {
        K.su = false; const u = Math.min(1, t / 3), o = bus.poz.x, z = bus.poz.z; bus.poz.copy(nokta(200 + yon * 13.5 * yumus(u), .17, 360)); bus.yon = hy; bus.hiz = Math.hypot(bus.poz.x - o, bus.poz.z - z) / Math.max(dt, .001); if (u === 1) { bus.hiz = 0; evre = 'bitti'; t = 7; if (!sira.length && sekme !== 'galeri') sira = ['mustafa.ayna']; }
      }
      // sohbet
      if ((bekle -= dt) < 0) { if (sira.length) { const id = sira.shift(); konusan = id.split('.')[0]; bekle = G.soyle(id) + G.rast(.35, .8); if (!sira.length) bekle += G.rast(3, 5.5); } else { konusan = ''; if (sekme === 'galeri' || susVar()) bekle = 3; else sira = sohbet().slice(); } }
      kisiler.forEach(({ ad, g }) => { const k = konusan === ad && bekle > .6; g.poz = k ? 'omuz' : 'otur'; });
      if ((kasik -= dt) < 0) { kasik = G.rast(6, 13); G.ses.bir('kasik', .22); }
      // garson
      if (gt < 6) {
        gt += dt; const gel = Math.min(1, gt / 2.2), don = G.sinir((gt - 3.6) / 2.2, 0, 1), u = gel - don; koy(garson, 217.2 - 9.4 * u, .2, 376.4 + .9 * u, don ? Math.PI / 2 : -Math.PI / 2);
        if (gel === 1 && istek) { K.soyle(istek.soz); G.ses.bir('kasik', .4); bardakKoy(istek); istek = null; }
      }
    }
  });
  let sabahSoz = 0;
  function bardakKoy(i) {
    bardak.clear(); const Y = new D.Yigin(), uz = i.ad === 'Ayran'; Y.geo(new T.CylinderGeometry(.075, .06, .012, 14), 0xe9e6df, 0, 0, 0); Y.geo(new T.CylinderGeometry(uz ? .045 : .04, uz ? .038 : .028, uz ? .15 : .1, 12), i.ad === 'Kahve' ? 0xf4f2ec : i.renk, 0, uz ? .08 : .055, 0, 0, 1, 1, 1, 0, 0, .1); if (i.ad === 'Kahve') Y.geo(new T.CylinderGeometry(.036, .036, .004, 12), i.renk, 0, .108, 0);
    Y.bitir(bardak, R.parca); bardak.position.copy(nokta(206.42, .955, 377.42)); bardak.visible = true;
  }
}
