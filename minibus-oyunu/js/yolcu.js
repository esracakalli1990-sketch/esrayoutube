/* Yolcular: durakta bekleme, biniş (ücret otomatik), iniş istekleri. */
{
  const D = G.dunya, { sahne, duraklar, arac } = D, A = G.ayar, ara = A.izgara.ara;
  const Y = G.yolcu = { icerde: [], bekleyen: duraklar.map(() => []), siradaki: 0, kapasite: () => G.tip().koltuk + 4 * G.kayit.seviye.koltuk };
  const kisi = (x, z, no) => { const g = arac.insan(no), w = D.W(x, z); g.position.set(w.x, D.zemin(x, z) || .02, w.z); return g; };       // yerler düz ızgarada verilir
  const sonraki = (no, k = 1) => { const h = D.hat.duraklar; return h[(h.indexOf(no) + k + h.length) % h.length]; };
  let yuruyen = [], yakin = null, sayac = 0, dogum = [], bitis = 0;
  const yurut = (g, x, z, son) => { const w = D.W(x, z); yuruyen.push({ g, x: w.x, z: w.z, son, t: 0 }); };

  function durakYeri(d, k) { const e = (k % 6) * .85 - 2, s = 3.1 + Math.floor(k / 6) * .8; return { x: d.x + d.dx * e + d.sx * s, z: d.z + d.dz * e + d.sz * s }; }
  function gelen(d) {
    const b = Y.bekleyen[d.no]; if (b.length >= 6) return;
    const p = durakYeri(d, b.length), g = kisi(p.x, p.z), w = D.yonW(p.x, p.z, -d.sx, -d.sz); g.rotation.y = Math.atan2(w.x, w.z); b.push(g);
  }
  function bin(d) {
    const g = Y.bekleyen[d.no].shift(), k = G.bus.kapiYeri();
    const y = { no: g.no, kisi: g.kisi, hedef: sonraki(d.no, 1 + Math.floor(Math.random() * 4)), musait: Math.random() < .25 ? G.rast(18, 45) : 130, sure: 0, istek: 0, haber: false };
    Y.icerde.push(y); yurut(g, k.x, k.z, () => { sahne.remove(g); y.bindi = true; });      // kapıya varınca koltukta görünür (js/salon.js)
    kazan((Math.random() < .2 ? 2 : 1) * Math.round(G.tip().ucret * G.vardiya().ucret)); G.ses.para();      // bazen yanındakinin ücretini de öder
    G.konus(Math.random() < .6 ? 'bindi' : 'uzat', y);                // başkası konuşuyorsa sessizce biner
    G.yay('bindi', y);
    if (Y.icerde.length >= Y.kapasite()) G.konus('dolu');
  }
  Y.rakipAldi = (no, a, kac) => { const b = Y.bekleyen[no], m = Math.min(kac, b.length); for (let i = 0; i < m; i++) { const g = b.shift(); yurut(g, a.x - a.fz * 1.6, a.z + a.fx * 1.6); } return m; };
  Y.sabir = () => A.istekSuresi * (1 + .3 * G.kayit.seviye.klima);
  const kazan = t => { G.durum.hasilat += t; G.yay('kazanc', t); };

  function in_(y) {
    Y.icerde.splice(Y.icerde.indexOf(y), 1);
    if (y.istek >= 0) { G.memnun(1.5); G.konus('indi', { kisi: y.kisi, t: 'iyi' }); }
    G.durum.tasinan++;
    const k = G.bus.kapiYeri(), f = G.bus.l.f, g = kisi(k.x, k.z, y.no), u = G.rast(-4, 4);
    yurut(g, k.x - f.z * 4 + f.x * u, k.z + f.x * 4 + f.z * u, () => sahne.remove(g)); G.yay('indi', y);
  }

  const kavsakta = () => { const p = G.bus.l, u = v => Math.abs(v - Math.round(v / ara) * ara); return u(p.x) < 18 && u(p.z) < 18; };
  const durakta = () => { const p = G.bus.l, f = p.f; return duraklar.find(d => { if (!D.hat.duraklar.includes(d.no)) return false; const x = p.x - d.x, z = p.z - d.z; return Math.abs(x * d.dx + z * d.dz) < 8 && Math.abs(x * d.sx + z * d.sz) < 3 && f.x * d.dx + f.z * d.dz > .6; }); };
  Y.durakta = durakta;

  function temizle() {
    Y.bekleyen.forEach(b => b.splice(0).forEach(g => sahne.remove(g))); yuruyen.forEach(y => sahne.remove(y.g)); yuruyen = [];
    Y.icerde.length = 0; Y.siradaki = D.hat.bas; yakin = null; bitis = 0;
    D.hat.duraklar.forEach(k => { const d = duraklar[k]; dogum[k] = G.rast(4, 14); for (let i = 0; i < (2 + Math.random() * 3) * G.vardiya().yolcu; i++) gelen(d); });
  }
  Y.bosalt = () => { Y.icerde.length = 0; };
  // akşam: son sefer. Yeni yolcu alınmaz, içeridekiler ilk durakta iner, minibüs boşalınca mesai biter.
  function sonSefer() {
    G.durum.son = true; duraklar.forEach(d => Y.bekleyen[d.no].splice(0).forEach((g, i) => { const e = d.dx * (i % 2 ? 1 : -1) * 14, f = d.dz * (i % 2 ? 1 : -1) * 14; yurut(g, d.x + d.sx * 4 + e, d.z + d.sz * 4 + f, () => sahne.remove(g)); }));
    const gecti = yakin && (G.bus.l.x - yakin.x) * yakin.dx + (G.bus.l.z - yakin.z) * yakin.dz > -3, ilk = gecti ? sonraki(yakin.no) : Y.siradaki;      // duraktaysa ya da yeni çıktıysa bir sonraki durak
    Y.icerde.forEach(y => { y.haber = false; y.hedef = y.istek || (gecti && y.hedef === yakin.no) ? y.hedef : ilk; }); if (Y.icerde.length) G.konus('son'); G.ses.zil(); G.yay('sonSefer');
  }
  G.on('kapi', acik => { if (acik && kavsakta() && !durakta()) G.yay('ipucu', 'Kavşakta yolcu indirilmez, biraz ilerle'); });

  G.sistem({
    kur: temizle, gunBasi: temizle,
    guncelle(dt) {
      yuruyen = yuruyen.filter(y => {
        const p = y.g.position, dx = y.x - p.x, dz = y.z - p.z, u = Math.hypot(dx, dz); y.t += dt;
        if (u < .15 || y.t > 5) { y.son ? y.son() : sahne.remove(y.g); return false; }
        const a = Math.min(u, 3 * dt); p.x += dx / u * a; p.z += dz / u * a; const l = D.L(p.x, p.z); p.y = D.zemin(l.x, l.z) || .02; y.g.rotation.y = Math.atan2(dx, dz); return true;
      });
      if (G.durum.mod !== 'oyun') return;
      const p = G.bus.l, d = durakta(), d_ = G.durum, bozuk = G.bus.engelli === 2;
      if (!G.durum.son && G.saat() >= G.vardiya().sonSefer) sonSefer();
      if (d_.asama === 'cikis' && d) d_.asama = 'hat';
      if (d_.asama === 'cikis' && Math.abs(p.x - D.mekan.otopark.park.x) + Math.abs(p.z - D.mekan.otopark.park.z) > 60) d_.asama = 'hat';
      if (d_.son && !Y.icerde.length && d_.asama !== 'yikama' && (bitis += dt) > 2) G.yikamayaGit();
      if (!G.durum.son) D.hat.duraklar.forEach(i => { const k = duraklar[i]; if ((dogum[i] -= dt) < 0) { gelen(k); dogum[i] = G.rast(8, 18) / A.hava[D.hava].yolcu / G.vardiya().yolcu * (1 - .06 * G.kayit.sofor.beceri.cevre) * (G.tip().ucret > 40 ? .75 : G.tip().ucret > 30 ? .87 : 1) * (1.6 - G.kayit.memnuniyet / 100); } });

      // durağa geliş ve ayrılış
      if (d) yakin = d;
      else if (yakin && Math.hypot(p.x - yakin.x, p.z - yakin.z) > 14) {
        const no = yakin.no; yakin = null; Y.siradaki = sonraki(no);
        const kacan = Y.icerde.filter(y => y.hedef === no && !y.istek);
        kacan.forEach(y => { y.istek = Y.sabir(); G.memnun(-2); }); if (kacan.length) { G.konus('kacti', { kisi: kacan[0].kisi, t: 'kotu' }); G.ses.zil(); }
      }
      const s = duraklar[Y.siradaki];
      if (Math.hypot(p.x - s.x, p.z - s.z) < 75) {
        const h = Y.icerde.filter(y => y.hedef === s.no && !y.haber && !y.istek);
        if (h.length) { h.forEach(y => y.haber = true); G.konus('durak', { durak: s.ad, kisi: G.sec(h).kisi }); G.ses.zil(); }
      }
      // "müsait bir yerde" istekleri
      for (const y of Y.icerde) {
        if (bozuk) break; y.sure += dt;
        if (!y.istek && !y.haber && y.sure > y.musait) { y.istek = Y.sabir(); G.konus('musait', y); G.ses.zil(); }
        else if (y.istek > 0 && (y.istek -= dt) <= 0) { y.istek = -1; G.memnun(-5); G.konus('kizgin', { kisi: y.kisi, t: 'kotu' }); G.ses.kotu(); }
      }
      // kapı açıkken iniş, sonra biniş
      const hizli = G.kayit.seviye.muavin ? 2 : 1;
      if (G.bus.kapi && (sayac -= dt) <= 0) {
        const inecek = Y.icerde.find(y => (d && y.hedef === d.no) || (y.istek && !kavsakta()));
        if (inecek) { in_(inecek); sayac = A.inmeSuresi / hizli; }
        else if (d && Y.bekleyen[d.no].length && Y.icerde.length < Y.kapasite()) { bin(d); sayac = A.binisSuresi / hizli; }
      }
    }
  });
}
