/* Araç bakımı: km sayacı, yakıt, benzinlik, arıza ve yol yardımı. */
{
  const D = G.dunya, { T, sahne } = D, A = G.ayar, R = D.arac, bus = G.bus, k = () => G.kayit.arac;
  const B = G.bakim = {
    yipranma: () => G.sinir((k().km - k().bakim) / A.bakimKm, 0, 1),
    masraf: () => (1 - .06 * G.kayit.sofor.beceri.usta) * G.tip().masraf * (1 + Math.min(1.2, (k().km - k().alis) / 15000)),       // km arttıkça her tamir pahalanır
    bakimTutar: () => Math.round(A.bakimUcret * B.masraf() / 10) * 10,
    bakimYap() { G.kayit.para -= B.bakimTutar(); k().bakim = k().km; G.kaydet(); },
    depoTutar: () => Math.ceil((1 - G.kayit.yakit) * A.depoFiyat / 5) * 5,
    ihtimal() { const c = G.kayit, g = c.gun - (k().ariza || 0), t = G.tip(); if (c.gun <= 2 || (k().ariza && g < 2)) return 0; if (c.gun - Math.max(2, k().ariza || k().gun0 || 0) >= t.enGec + 4 * c.seviye.sase) return 1; return t.ariza * (.6 + B.yipranma()) * (1 - .24 * G.kayit.seviye.sase); },
    ariza: null, plan: 0
  };
  G.ode = (tur, tutar) => { G.durum.gider[tur] += tutar; G.yay('gider', tutar); };

  /* yol yardım aracı ve ustası */
  let van, usta, lamba; const vanKur = () => {
    const m = R.minibus({ alt: 0xe08a1a, ust: 0xe08a1a, serit: 0xf4f5f3, yazi: 'YOL YARDIM', plaka: '34 YOL 155' }); van = m.g; sahne.add(van); const Y = new D.Yigin(); Y.kutu(1.1, .16, .3, 0xffb020, 0, m.cati + .12, .8, 0, 0, 0, 1.4); lamba = Y.bitir(van, R.parca); const y = new T.Mesh(new T.PlaneGeometry(1.7, .26), new T.MeshStandardMaterial({ map: D.yazi('YOL YARDIM', '#f4f5f3', '#c2430a', 512, 76), roughness: .5 }));
    for (const s of [-1, 1]) { const l = y.clone(); l.position.set(s * 1.05, 1.0, -.3); l.rotation.y = s * Math.PI / 2; van.add(l); } van.visible = false; usta = R.insan(0); usta.visible = false;
  };
  const yerles = (g, x, z, dx, dz) => { const w = D.W(x, z), f = D.yonW(x, z, dx, dz); g.position.set(w.x, D.zemin(x, z), w.z); g.rotation.y = Math.atan2(f.x, f.z); };

  const baslat = tur => {
    B.ariza = { ...tur, t: 0, asama: 'uyari' }; if (!tur.yakit) { k().ariza = G.kayit.gun; G.kaydet(); } bus.engelli = tur.yakit ? 2 : 1; G.ses.bir('tekle', .7); G.yay('soz', { m: tur.ad + '!', t: 'kotu' });
  };
  B.baslat = baslat;
  const kes = () => { bus.engelli = 2; };
  B.cagir = hizli => {
    const a = B.ariza; if (!a || a.asama !== 'kaldi') return; const l = bus.l, f = l.f, dx = Math.abs(f.x) > Math.abs(f.z) ? Math.sign(f.x) : 0, dz = dx ? 0 : Math.sign(f.z);
    Object.assign(a, { asama: 'bekle', t: 0, sure: hizli ? 6 : 18, tutar: hizli ? a.hizli : a.ucuz, dx, dz, s: -46, x: l.x, z: l.z }); G.yay('ipucu', hizli ? 'Yol yardım yola çıktı' : 'Usta geliyor, biraz sürer'); G.yay('ariza', a);
  };
  // tamir görünsün: kamera karşı kaldırımdan kaputa bakar
  const kamera = a => { const { dx, dz } = a, yer = (s, y, h) => { const w = D.W(a.x + dx * s - dz * y, a.z + dz * s + dx * y); return new T.Vector3(w.x, h, w.z); }, k = yer(8.4, -6.6, 2.5), b = yer(4.6, 0, 1.15); return () => { D.kamera.position.copy(k); D.kamera.lookAt(b); }; };
  function arizaYurut(dt) {
    const a = B.ariza; a.t += dt; const f = bus.ileri(), p = bus.poz;
    if (a.duman && a.asama !== 'git' && (a.d = (a.d || 0) - dt) < 0) { a.d = .09; G.efekt.duman(p.x + f.x * 2.9, 1.2, p.z + f.z * 2.9, false); }
    if (a.asama === 'uyari') {
      if (a.t > 24) kes();                                             // oyalanırsa araç kendi durur
      if (Math.floor(a.t / 6) !== Math.floor((a.t - dt) / 6)) G.ses.bir('tekle', .4);
      if (Math.abs(bus.hiz) < .3 && (a.dur = (a.dur || 0) + dt) > .6) { kes(); a.asama = 'kaldi'; const m = B.masraf(); a.hizli = Math.round((a.tutar + 130) * m / 10) * 10; a.ucuz = Math.round(a.tutar * m / 10) * 10; G.yay('ariza', a); }
      return;
    }
    if (a.asama === 'kaldi') return;
    const { dx, dz } = a, yan = (s, y) => ({ x: a.x + dx * s - dz * y, z: a.z + dz * s + dx * y });       // y: sağa kayma
    const orta = dx ? Math.round(a.z / A.izgara.ara) * A.izgara.ara : Math.round(a.x / A.izgara.ara) * A.izgara.ara, bizim = dx ? (a.z - orta) * dx : (orta - a.x) * dz, sol = G.sinir(3.5 - bizim, -8, 0);
    if (a.asama === 'bekle') { if (a.t > a.sure) { a.asama = 'gel'; van.visible = true; } }
    if (a.asama === 'gel') {
      a.s += Math.min(9, (9.5 - a.s) * 1.2 + .6) * dt; const u = G.sinir((a.s - 1) / 8, 0, 1), q = yan(a.s, sol * (1 - u * u * (3 - 2 * u))); yerles(van, q.x, q.z, dx, dz);
      if (a.s >= 9.3) { a.asama = 'yuru'; a.t = 0; usta.visible = true; bus.ozelKamera = kamera(a); G.soyle('usta.geldim', { guc: .9 }); }
    } else if (a.asama === 'yuru') {
      const u = Math.min(1, a.t / 2.4), q = yan(9.3 - 5.4 * u, 1.5 * Math.sin(u * Math.PI)); yerles(usta, q.x, q.z, -dx, -dz); usta.bacak.forEach((b, i) => b.rotation.x = u < 1 ? Math.sin(a.t * 9 + i * Math.PI) * .5 : 0);
      if (u === 1) { a.asama = 'tamir'; a.t = 0; G.soyle(a.yakit ? 'usta.tamam' : a.soz); }
    } else if (a.asama === 'tamir') {
      usta.rotation.x = .3 + Math.sin(a.t * 7) * .05; if ((a.c = (a.c || 0) - dt) < 0) { a.c = 4.6; G.ses.bir(a.yakit ? 'mazot' : 'tamir', .6); }
      if (a.t > 7.5) {
        usta.rotation.x = 0; a.asama = 'git'; a.t = 0; G.ode(a.yakit ? 'yakit' : 'tamir', a.tutar); if (a.yakit) G.kayit.yakit = Math.min(1, G.kayit.yakit + .25); G.soyle(!a.yakit && B.yipranma() > .6 ? 'usta.bakim' : 'usta.tamam'); G.ses.bir('mars', .8);
        G.yay('soz', { m: `${a.yakit ? 'Yakıt ve servis' : 'Tamir'}: −${a.tutar} ₺`, t: 'kotu' }); bus.engelli = 0; bus.ozelKamera = null; G.yay('ariza', null);
      }
    } else if (a.asama === 'git') {
      const u = Math.min(1, a.t / 2), q = yan(3.9 + 5 * u, 1.5 * Math.sin(u * Math.PI)); if (u < 1) yerles(usta, q.x, q.z, dx, dz); else usta.visible = false; if (u === 1) { a.hiz = Math.min(11, (a.hiz || 0) + 5 * dt); a.s += a.hiz * dt; const w = yan(a.s, 0); yerles(van, w.x, w.z, dx, dz); }
      if (a.s > 85) { van.visible = false; B.ariza = null; }
    }
    if (van.visible) { const l = D.L(van.position.x, van.position.z); G.trafik.engel.push({ x: l.x, z: l.z }); lamba.visible = Math.sin(a.t * 14) > -.3 || a.asama === 'gel'; }
  }

  /* benzinlik */
  let pompaci, dol = 0, selam = 0; const P = D.mekan.pompa;
  B.pompada = () => { const l = bus.l; return l.x > P.x0 && l.x < P.x1 && l.z > P.z0 && l.z < P.z1; };
  B.doldur = () => { if (dol || !B.pompada() || Math.abs(bus.hiz) > .5 || G.kayit.yakit > .97) return false; if (G.kasa() < 30) { G.yay('ipucu', 'Kasada yakıt parası yok'); return true; } dol = 4.2; bus.engelli = 2; G.ses.bir('mazot', .8); return true; };
  G.sistem({
    kur() { vanKur(); pompaci = R.insan(4); pompaci.position.set(260.4, .2, 106.6).applyMatrix4(P.mat); pompaci.rotation.y = 2.6; },
    gunBasi() {
      B.ariza = null; dol = selam = 0; van.visible = usta.visible = false; usta.rotation.x = 0; G.yay('ariza', null);
      if (!k().gun0) k().gun0 = G.kayit.gun; B.plan = Math.random() < B.ihtimal() ? G.rast(.25, .72) * G.vardiya().sure : 0; G.kaydet();
    },
    guncelle(dt) {
      G.trafik.engel.length = 0; const c = D.kamera.position, w = pompaci.position; pompaci.visible = Math.hypot(w.x - c.x, w.z - c.z) < 90;
      if (G.durum.mod !== 'oyun') return;
      const yol = Math.abs(bus.hiz) * dt, d = G.durum; k().km += yol * A.kmOlcek / 1000; G.kayit.yakit = Math.max(0, G.kayit.yakit - yol / A.depoMetre * G.tip().yakit * (1 - .04 * G.kayit.sofor.beceri.usta) * (1 + B.yipranma() * .15) * (1 + .05 * G.kayit.seviye.turbo));
      if (B.plan && d.asama === 'hat' && d.gecen > B.plan && !B.ariza && !G.yolcu.durakta()) { B.plan = 0; baslat(G.sec(A.arizalar)); }
      if (G.kayit.yakit <= 0 && !B.ariza && !dol) baslat({ ad: 'Yakıt bitti', yakit: true, tutar: 230 });
      if (B.ariza) arizaYurut(dt);
      if (G.kayit.yakit < .18 && !B.uyari) { B.uyari = true; G.yay('soz', { m: 'Yakıt azaldı, benzinliğe uğra', t: 'kotu' }); G.ses.zil(); } else if (G.kayit.yakit > .3) B.uyari = false;
      const pd = B.pompada(); if (pd && !selam && G.kayit.yakit < .97) { selam = 1; G.soyle('pompa.hosgeldin', { guc: .8 }); } else if (!pd && selam) selam = 0;
      if (dol) {
        dol -= dt; if (dol <= 0) { dol = 0; const tam = B.depoTutar(), t = Math.min(tam, Math.floor(G.kasa())); G.kayit.yakit += (1 - G.kayit.yakit) * t / tam; G.ode('yakit', t); bus.engelli = 0; G.ses.para(); G.soyle('pompa.dolu', { guc: .8 }); G.yay('soz', { m: `Yakıt: −${t} ₺`, t: 'kotu' }); if (G.rota.hedef === 'pompa') G.rota.hedefle(null); }
      }
    }
  });
}
