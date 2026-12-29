/* Yolcular: durakta bekleme, biniş, para üstü, iniş istekleri. */
{
  const { T, sahne, mat, duraklar, SON } = G.dunya, A = G.ayar, ara = A.izgara.ara, N = duraklar.length;
  const govde = new T.CylinderGeometry(.2, .3, 1.05, 8), bas = new T.SphereGeometry(.2, 10, 8);
  const ust = [0xe8452c, 0x1593a5, 0xffc93c, 0x7a2e5d, 0x3d8b4f, 0x34495e, 0xd98d7a].map(c => mat(c)), ten = [0xe8b98f, 0xd09a6c, 0xf0cba8].map(c => mat(c)), sac = [0x2b1d14, 0x5b3a22, 0x9a9a9a].map(c => mat(c));
  const Y = G.yolcu = { icerde: [], odemeler: [], bekleyen: duraklar.map(() => []), siradaki: 0, kapasite: () => A.kapasite + 4 * G.kayit.seviye.koltuk };
  const kisi = (x, z) => {
    const g = new T.Group(), v = new T.Mesh(govde, G.sec(ust)), b = new T.Mesh(bas, G.sec(ten)), s = new T.Mesh(bas, G.sec(sac));
    v.position.y = .72; b.position.y = 1.42; s.position.set(0, 1.5, -.04); s.scale.set(1.05, .8, 1.05); v.castShadow = true;
    g.add(v, b, s); g.position.set(x, .14, z); g.scale.setScalar(G.rast(.95, 1.12)); sahne.add(g); return g;
  };
  let yuruyen = [], yakin = null, sayac = 0, dogum = [];
  const yurut = (g, x, z, son) => yuruyen.push({ g, x, z, son, t: 0 });
  const soyle = (m, t) => G.yay('soz', { m, t });

  function durakYeri(d, k) { const e = (k % 6) * .85 - 2, s = 3.1 + Math.floor(k / 6) * .8; return { x: d.x + d.dx * e + d.sx * s, z: d.z + d.dz * e + d.sz * s }; }
  function gelen(d) {
    const b = Y.bekleyen[d.no]; if (b.length >= 6) return;
    const p = durakYeri(d, b.length), g = kisi(p.x, p.z); g.rotation.y = Math.atan2(-d.sx, -d.sz); b.push(g);
  }
  function bin(d) {
    const g = Y.bekleyen[d.no].shift(), k = G.bus.kapiYeri(); yurut(g, k.x, k.z);
    const y = { hedef: (d.no + 1 + Math.floor(Math.random() * 4)) % N, musait: Math.random() < .25 ? G.rast(18, 45) : 130, sure: 0, istek: 0, haber: false };
    Y.icerde.push(y);
    const kac = Math.random() < .2 ? 2 : 1, tutar = kac * A.ucret, tam = Math.random() < .25;
    const verdi = tam ? tutar : G.sec([50, 100, 200].filter(p => p > tutar));
    if (tam) { kazan(tutar); G.ses.para(); }
    else Y.odemeler.push({ y, kac, tutar, verdi, ustu: 0, sabir: Y.sabir(), gecen: 0, soz: G.soz(kac === 2 ? 'uzat2' : 'uzat1') });
    G.yay('bindi', y);
    if (Y.icerde.length >= Y.kapasite()) soyle(G.soz('dolu'));
  }
  Y.sabir = () => A.sabir * (1 + .3 * G.kayit.seviye.klima);
  const kazan = t => { G.durum.hasilat += t; G.yay('kazanc', t); };

  function in_(y) {
    Y.icerde.splice(Y.icerde.indexOf(y), 1);
    const o = Y.odemeler.findIndex(o => o.y === y);
    if (o >= 0) { Y.odemeler.splice(o, 1); G.durum.kacan++; G.memnun(-3); soyle(G.soz('paraGecti'), 'kotu'); }
    else if (y.istek >= 0) { G.memnun(1.2); if (Math.random() < .4) soyle(G.soz('indi'), 'iyi'); }
    G.durum.tasinan++;
    const k = G.bus.kapiYeri(), f = G.bus.ileri(), g = kisi(k.x, k.z), u = G.rast(-4, 4);
    yurut(g, k.x - f.z * 4 + f.x * u, k.z + f.x * 4 + f.z * u, () => sahne.remove(g)); G.yay('indi', y);
  }

  /* para üstü: ekran düğmeleri ve klavye bunları çağırır */
  Y.paraEkle = p => { const o = Y.odemeler[0]; if (o) { o.ustu += p; G.ses.nota(500 + p * 3, .06); G.yay('odeme'); } };
  Y.paraSil = () => { const o = Y.odemeler[0]; if (o) { o.ustu = 0; G.yay('odeme'); } };
  Y.paraVer = () => {
    const o = Y.odemeler[0]; if (!o) return;
    const fark = o.ustu - (o.verdi - o.tutar);
    if (fark < 0) { o.ustu = 0; G.memnun(-1.5); G.ses.kotu(); soyle(G.soz('eksik'), 'kotu'); return; }
    Y.odemeler.shift(); kazan(o.tutar - fark); G.ses.para(); G.memnun(fark ? .5 : 1);
    soyle(G.soz(fark ? 'fazla' : 'tamam'), fark ? '' : 'iyi');
  };

  const kavsakta = () => { const p = G.bus.poz, u = v => Math.abs(v - Math.round(v / ara) * ara); return u(p.x) < 12 && u(p.z) < 12; };
  const durakta = () => { const p = G.bus.poz, f = G.bus.ileri(); return duraklar.find(d => { const x = p.x - d.x, z = p.z - d.z; return Math.abs(x * d.dx + z * d.dz) < 8 && Math.abs(x * d.sx + z * d.sz) < 3.6 && f.x * d.dx + f.z * d.dz > .6; }); };
  Y.durakta = durakta;

  function temizle() {
    Y.bekleyen.forEach(b => b.splice(0).forEach(g => sahne.remove(g))); yuruyen.forEach(y => sahne.remove(y.g)); yuruyen = [];
    Y.icerde.length = Y.odemeler.length = 0; Y.siradaki = 0; yakin = null;
    duraklar.forEach((d, k) => { dogum[k] = G.rast(4, 14); for (let i = 0; i < 2 + Math.random() * 3; i++) gelen(d); });
  }
  G.on('kapi', acik => { if (acik && kavsakta() && !durakta()) G.yay('ipucu', 'Kavşakta yolcu indirilmez, biraz ilerle'); });

  G.sistem({
    kur: temizle, gunBasi: temizle,
    guncelle(dt) {
      yuruyen = yuruyen.filter(y => {
        const p = y.g.position, dx = y.x - p.x, dz = y.z - p.z, u = Math.hypot(dx, dz); y.t += dt;
        if (u < .15 || y.t > 5) { y.son ? y.son() : sahne.remove(y.g); return false; }
        const a = Math.min(u, 3 * dt); p.x += dx / u * a; p.z += dz / u * a; p.y = .14 + Math.abs(Math.sin(y.t * 11)) * .07; y.g.rotation.y = Math.atan2(dx, dz); return true;
      });
      if (G.durum.mod !== 'oyun') return;
      const p = G.bus.poz, d = durakta();
      duraklar.forEach((k, i) => { if ((dogum[i] -= dt) < 0) { gelen(k); dogum[i] = G.rast(9, 20) * (1.6 - G.kayit.memnuniyet / 100); } });

      // durağa geliş ve ayrılış
      if (d) yakin = d;
      else if (yakin && Math.hypot(p.x - yakin.x, p.z - yakin.z) > 14) {
        const no = yakin.no; yakin = null; Y.siradaki = (no + 1) % N;
        const kacan = Y.icerde.filter(y => y.hedef === no && !y.istek);
        kacan.forEach(y => { y.istek = A.inisSuresi; G.memnun(-2); }); if (kacan.length) { soyle(G.soz('kacti'), 'kotu'); G.ses.zil(); }
      }
      const s = duraklar[Y.siradaki];
      if (Math.hypot(p.x - s.x, p.z - s.z) < 55) {
        const h = Y.icerde.filter(y => y.hedef === s.no && !y.haber && !y.istek);
        if (h.length) { h.forEach(y => y.haber = true); soyle(G.soz('durak', s.ad)); G.ses.zil(); }
      }
      // "müsait bir yerde" istekleri
      for (const y of Y.icerde) {
        y.sure += dt;
        if (!y.istek && !y.haber && y.sure > y.musait) { y.istek = A.inisSuresi; soyle(G.soz('musait')); G.ses.zil(); }
        else if (y.istek > 0 && (y.istek -= dt) <= 0) { y.istek = -1; G.memnun(-5); soyle(G.soz('kizgin'), 'kotu'); G.ses.kotu(); }
      }
      // kapı açıkken iniş, sonra biniş
      if (G.bus.kapi && (sayac -= dt) <= 0) {
        const inecek = Y.icerde.find(y => (d && y.hedef === d.no) || (y.istek && !kavsakta()));
        if (inecek) { in_(inecek); sayac = .5; }
        else if (d && Y.bekleyen[d.no].length && Y.icerde.length < Y.kapasite()) { bin(d); sayac = .6; }
      }
      // sıradaki ödeme
      const o = Y.odemeler[0];
      if (o) {
        o.gecen += dt;
        if (G.kayit.seviye.muavin && o.gecen > 3) { Y.odemeler.shift(); kazan(o.tutar); G.ses.para(); }
        else if ((o.sabir -= dt) <= 0) { Y.odemeler.shift(); G.durum.kacan++; G.memnun(-4); G.ses.kotu(); soyle(G.soz('paraGecti'), 'kotu'); }
      }
    }
  });
}
