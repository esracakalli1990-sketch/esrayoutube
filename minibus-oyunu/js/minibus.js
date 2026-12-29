/* Minibüs: model, sürüş, çarpışma, kırmızı ışık cezası, kamera. */
{
  const D = G.dunya, { T, sahne, kamera, engeller } = D, A = G.ayar, R = D.arac, PI = Math.PI;
  const g = new T.Group(); sahne.add(g);
  /* model — yerel eksen: +z ileri, -x sağ (kapı tarafı) */
  const KREM = 0xf1ede2, MAVI = 0x0d5f78, W = 2.08, B = new D.Yigin(), C = new D.Yigin(), P = new D.Yigin();
  const kemer = z => Array.from({ length: 13 }, (_, k) => { const a = PI - .06 - (PI - .12) * k / 12; return [z + Math.cos(a) * .5, .42 + Math.sin(a) * .5]; });
  B.geo(R.uzat([[-2.98, .4, .05], ...kemer(-1.95), ...kemer(1.95), [3, .4, .05], [3.1, .75, .12], [3.02, 1.12, .1], [-3.06, 1.12], [-3.08, .75, .1]], W + .012, .12), MAVI);
  B.geo(R.uzat([[-3.04, 1], [3, 1.02], [2.98, 1.16, .1], [2.66, 1.32, .12], [1.98, 2.42, .22], [1.6, 2.64, .3], [-2.8, 2.7, .25], [-3.04, 2.45, .2]], W, .13, .955), KREM);
  for (const s of [-1, 1]) B.kutu(.012, .05, 5.7, 0xe08a1a, s * (W / 2 + .003), 1.17, -.08);
  // camlar
  const yan = (w, h, r, x, y, z) => C.geo(R.panel(w, h, r), 0xffffff, x, y, z, x > 0 ? PI / 2 : -PI / 2, 1, 1, 1, -.028);
  for (const s of [-1, 1]) { const x = s * (W / 2 - .008); for (const z of [-2.35, -1.2, ...(s > 0 ? [-.05] : [])]) yan(1.02, .82, .1, x, 1.88, z); yan(.95, .78, .16, x, 1.86, s > 0 ? 1.18 : 1.62); }
  C.geo(R.panel(1.74, 1.1, .14), 0xffffff, 0, 1.882, 2.345, 0, 1, 1, 1, -.555); C.geo(R.panel(1.5, .78, .12), 0xffffff, 0, 1.94, -3.056, PI, 1, 1, 1, .0);
  // ön, arka, ayrıntılar
  P.kutu(W - .1, .24, 5.4, 0x0b0c0d, 0, .42, 0); P.kutu(1.1, .26, .05, 0x101214, 0, .86, 3.075); for (let k = 0; k < 4; k++) P.kutu(1.06, .018, .03, 0x8d9296, 0, .76 + k * .065, 3.105);
  P.kutu(W - .06, .26, .22, 0x1a1c1f, 0, .5, 3.03); P.kutu(W - .06, .24, .2, 0x1a1c1f, 0, .5, -3.02); P.kutu(1.5, .03, .05, 0x111, 0, 1.36, 2.7, 0, -.55);
  for (const s of [-1, 1]) {
    P.geo(R.panel(.4, .27, .07), 0xfff6e0, s * .77, .9, 3.095, 0, 1, 1, 1, 0, 0, 1); P.kutu(.12, .24, .03, 0xe07a10, s * 1, .9, 3.02, s * .5, 0, 0, .3);
    P.kutu(.1, .16, .02, 0xe07a10, s * .92, 1.12, -3.075, 0, 0, 0, .3); P.kutu(.1, .1, .02, 0xe8e6e0, s * .92, .8, -3.095, 0, 0, 0, .2);
    P.kutu(.05, .05, .34, 0x15171a, s * 1.1, 1.55, 2.3, s * .7); P.kutu(.1, .4, .24, 0x15171a, s * 1.24, 1.62, 2.32); P.kutu(.17, .33, .01, 0x5d6b74, s * 1.24, 1.62, 2.195);
    P.kutu(.01, 1.2, .014, 0x060606, s * (W / 2 + .007), .98, s > 0 ? .62 : 1.08); P.kutu(.01, 1.2, .014, 0x060606, s * (W / 2 + .007), .98, s > 0 ? 1.74 : 2.1); P.kutu(.03, .04, .18, 0x17191b, s * (W / 2 + .01), 1.26, s > 0 ? .78 : 1.24);
    P.kutu(.03, .05, 3.6, 0x9a9ea2, s * .78, 2.76, -.9);
  }
  P.kutu(1.1, .16, 1, 0xd8d6ce, 0, 2.76, -.6); for (let k = 0; k < 4; k++) P.kutu(1.15, .03, .04, 0x9a9ea2, 0, 2.77, -2.3 + k * 1.1 + (k > 1 ? .5 : 0)); P.kutu(.55, .05, .3, 0x1a1c1f, 0, .34, -3.1);
  const ekle = (Y, m, golge = true) => Y.bitir(g, m, golge), boya = R.boya(0xffffff, { roughness: .24, metalness: .12 });
  ekle(B, boya); ekle(C, R.cam, false); ekle(P, R.parca);
  const lev = (t, w, h, x, y, z, r, e = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .5, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: e })); m.position.set(x, y, z); m.rotation.set(r === 0 ? -.555 : 0, r, 0); g.add(m); return m; };
  const tabela = D.hatlar.map(h => D.yazi(h.ad.toLocaleUpperCase('tr'), '#120d04', '#ffb52e', 512, 88)), tab = lev(tabela[0], 1.35, .22, 0, 2.31, 2.09, 0, 1.1); lev(D.yazi('HATALIYSAM KORNA ÇAL', '#0d5f78', '#f6e3b0', 640, 72), 1.5, .16, 0, 1.33, -3.062, PI);
  const pl = R.plaka('34 MBY 2027'); lev(pl, .56, .125, 0, .72, -3.12, PI); { const p = lev(pl, .56, .125, 0, .55, 3.15, 0); p.rotation.x = 0; }
  const stop = new T.MeshStandardMaterial({ color: 0x5a0a08, roughness: .25, emissive: 0xff1a0a, emissiveIntensity: 0 });
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(.12, .26, .03), stop); m.position.set(s * .92, .97, -3.075); g.add(m); }
  // sürgülü kapı ve boşluğu
  const bosluk = new T.Mesh(new T.PlaneGeometry(1.06, 1.86), new T.MeshStandardMaterial({ color: 0x14110d, roughness: 1, emissive: 0xffc67a, emissiveIntensity: 0 })); bosluk.position.set(-W / 2 - .001, 1.42, .3); bosluk.rotation.y = -PI / 2; g.add(bosluk);
  const kapi = new T.Group(); kapi.position.set(-W / 2 - .012, 0, .3); g.add(kapi);
  { const b = new D.Yigin(), c = new D.Yigin(), p = new D.Yigin(); b.kutu(.035, .66, 1.08, MAVI, 0, .8, 0); b.kutu(.035, 1.26, 1.08, KREM, .004, 1.76, 0, 0, 0, -.022); b.kutu(.04, .05, 1.08, 0xe08a1a, -.001, 1.17, 0); c.geo(R.panel(.86, .82, .1), 0xffffff, -.016, 1.88, 0, -PI / 2, 1, 1, 1, -.022); p.kutu(.04, .05, .2, 0x17191b, -.02, 1.3, .36); b.bitir(kapi, boya); c.bitir(kapi, R.cam, false); p.bitir(kapi, R.parca); }
  const teker = [[-.93, 1.95], [.93, 1.95], [-.93, -1.95], [.93, -1.95]].map(([x, z]) => { const y = new T.Group(), m = new T.Group(); y.position.set(x, .42, z); y.add(m); const t = new D.Yigin(); R.teker(t, Math.sign(x) * .001, 0, 0, 1.26, 1.1); t.bitir(m, R.parca); g.add(y); return y; });
  const hale = new T.Mesh(R.isik(3.1, .77, 5).bitir(new T.Scene(), R.isikMat).geometry, R.isikMat); hale.renderOrder = 2; hale.layers.enable(1); g.add(hale);
  const lamba = new T.SpotLight(0xfff0d4, 0, 60, .5, .7, 1.1); lamba.position.set(0, 1, 3.2); lamba.target.position.set(0, -.6, 18); g.add(lamba, lamba.target);
  // gölgeyi yere oturtan yumuşak karartı
  const kar = new T.Mesh(new T.PlaneGeometry(3.6, 8), new T.MeshBasicMaterial({ map: D.doku(D.tuval(64, 64, x => { x.filter = 'blur(7px)'; x.fillRect(14, 10, 36, 44); }), false, false), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); kar.rotation.x = -PI / 2; kar.position.y = .02; g.add(kar);

  const bus = G.bus = { poz: g.position, yon: 0, hiz: 0, dir: 0, kapi: false, kamera: 0, kazaBekle: 0, girdi: { gaz: 0, fren: 0, sol: 0, sag: 0 }, grup: g };
  bus.ileri = () => ({ x: Math.sin(bus.yon), z: Math.cos(bus.yon) });
  bus.kapiYeri = () => { const f = bus.ileri(); return D.L(bus.poz.x + f.x * .3 - f.z * 1.6, bus.poz.z + f.z * .3 + f.x * 1.6); };
  bus.l = { x: 0, z: 0, f: { x: 0, z: 1 } };       // düz ızgaradaki yeri ve yönü: bütün kurallar bunu kullanır
  const yerelle = () => { const l = D.L(bus.poz.x, bus.poz.z), f = bus.ileri(); bus.l.x = l.x; bus.l.z = l.z; bus.l.f = D.yonL(l.x, l.z, f.x, f.z); };
  const ittir = (dx, dz) => { bus.l.x += dx; bus.l.z += dz; const w = D.W(bus.l.x, bus.l.z); bus.poz.x = w.x; bus.poz.z = w.z; };
  bus.kapiDegistir = () => {
    if (!bus.kapi && Math.abs(bus.hiz) > .8) { G.yay('ipucu', 'Kapı için önce dur'); return; }
    bus.kapi = !bus.kapi; G.ses.kapi(bus.kapi); G.yay('kapi', bus.kapi);
  };
  bus.yerles = () => {     // günün başında ilk durağın gerisinde
    const d = D.duraklar[D.hat.duraklar[0]], x = d.x - d.dx * 22 - d.sx * .7, z = d.z - d.dz * 22 - d.sz * .7, w = D.W(x, z), f = D.yonW(x, z, d.dx, d.dz); bus.poz.set(w.x, 0, w.z);
    const h = tabela[D.hatlar.indexOf(D.hat)]; tab.material.map = tab.material.emissiveMap = h;
    bus.yon = Math.atan2(f.x, f.z); yerelle(); bus.hiz = bus.dir = 0; bus.kapi = false; sonIsik = null;
  };
  let sonIsik = null, aci = 0;

  function carp(nx, nz, guc) {
    const f = bus.l.f, v = Math.abs(bus.hiz * (f.x * nx + f.z * nz));
    if (v > 1) bus.hiz *= v > 4 ? .25 : .7;
    if (v > 4 && bus.kazaBekle <= 0) {
      bus.kazaBekle = 1.5; G.durum.hasar += A.cezaKaza; G.memnun(-4); G.ses.kaza(); G.yay('kaza', v);
      G.yay('soz', { m: `Kaporta gitti: −${A.cezaKaza} ₺`, t: 'kotu' }); if (G.yolcu.icerde.length) G.konus('kaza', { kisi: G.sec(G.yolcu.icerde).kisi });
    }
  }
  function daire(cx, cz, r) {        // minibüsün ön ve arka dairesini engellerden it
    for (const e of engeller) {
      const qx = G.sinir(cx, e.x0, e.x1), qz = G.sinir(cz, e.z0, e.z1); let dx = cx - qx, dz = cz - qz, u = Math.hypot(dx, dz);
      if (u >= r) continue;
      if (u < 1e-4) { // merkez içeride: en yakın kenardan çıkar
        const k = [[cx - e.x0, -1, 0], [e.x1 - cx, 1, 0], [cz - e.z0, 0, -1], [e.z1 - cz, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        ittir(k[1] * (k[0] + r), k[2] * (k[0] + r)); carp(k[1], k[2]); return;
      }
      dx /= u; dz /= u; ittir(dx * (r - u), dz * (r - u)); cx += dx * (r - u); cz += dz * (r - u); carp(dx, dz);
    }
  }
  function isikBak(f) {
    const eks = Math.abs(f.x) > Math.abs(f.z) ? 0 : 1, y = Math.sign(eks ? f.z : f.x);
    for (const l of G.dunya.isiklar) {
      const boy = (eks ? bus.l.z - l.z : bus.l.x - l.x) * y, yan = Math.abs(eks ? bus.l.x - l.x : bus.l.z - l.z);
      if (yan > 6.5 || boy < -20 || boy > 0) continue;
      if (boy < -9) { sonIsik = l; return; }                      // yaklaşıyor
      if (sonIsik === l) {                                        // çizgiyi geçti
        sonIsik = null;
        if (l.renk[eks] === 'kirmizi' && bus.hiz > 1) { G.durum.ceza += A.cezaKirmizi; G.ses.kotu(); G.yay('soz', { m: `Kırmızıda geçtin: ceza −${A.cezaKirmizi} ₺`, t: 'kotu' }); G.yay('ceza'); }
      }
      return;
    }
    sonIsik = null;
  }

  G.sistem({
    kur: () => bus.yerles(), gunBasi: () => bus.yerles(),
    guncelle(dt) {
      const i = bus.girdi, sv = G.kayit.seviye.motor, oyun = G.durum.mod === 'oyun';
      const azami = A.azamiHiz + sv * 1.3, ivme = A.ivme + sv * .9;
      if (oyun) {
        if (i.gaz && bus.kapi) { bus.kapi = false; G.ses.kapi(false); G.yay('kapi', false); }
        if (i.gaz) bus.hiz += (bus.hiz < 0 ? A.fren : ivme * (1 - Math.max(0, bus.hiz) / azami * .75)) * dt;
        else if (i.fren) bus.hiz = bus.hiz > .3 ? Math.max(0, bus.hiz - A.fren * dt) : bus.kapi ? 0 : Math.max(-4, bus.hiz - 3 * dt);
        else bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 1.8 * dt);
        bus.hiz = Math.min(bus.hiz, azami);
        const hedef = (i.sol - i.sag) * (.62 - .4 * Math.min(1, Math.abs(bus.hiz) / azami));
        bus.dir += (hedef - bus.dir) * Math.min(1, dt * 7);
        bus.yon += bus.hiz * Math.tan(bus.dir) / 3.9 * dt;
        const f = bus.ileri(), yol = bus.hiz * dt; bus.poz.x += f.x * yol; bus.poz.z += f.z * yol; G.durum.metre += Math.abs(yol);
        bus.kazaBekle -= dt;
        yerelle(); const l = bus.l, lf = l.f;
        for (const s of [1.9, -1.9]) daire(l.x + lf.x * s, l.z + lf.z * s, 1.15);
        for (const a of G.trafik.arabalar) for (const s of [1.9, 0, -1.9]) {
          const dx = l.x + lf.x * s - a.x, dz = l.z + lf.z * s - a.z, u = Math.hypot(dx, dz);
          if (u < 2.3 && u > .01) { ittir(dx / u * (2.3 - u), dz / u * (2.3 - u)); a.bekle = 1.5; carp(dx / u, dz / u); }
        }
        isikBak(lf);
      }
      g.rotation.y = bus.yon; g.rotation.z = -bus.dir * bus.hiz * .008;
      aci += bus.hiz * dt / .42; teker.forEach((t, k) => { t.children[0].rotation.x = aci; if (k < 2) t.rotation.y = bus.dir; });
      kapi.position.z += ((bus.kapi ? -.82 : .3) - kapi.position.z) * Math.min(1, dt * 8); kapi.position.x = -W / 2 - .012 - Math.min(.07, (.3 - kapi.position.z) * .5); bosluk.material.emissiveIntensity = .12 + D.gece * .7;
      stop.emissiveIntensity = i.fren && oyun ? 5 : D.gece * 1.1; lamba.intensity = Math.max(D.gece, D.yagmur * .5) * 5;
      kameraGuncelle(dt);
    }
  });

  const hedef = new T.Vector3(), bak = new T.Vector3(); let menuAci = .6, ilk = true;
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
  bus.kameraSifirla = () => { ilk = true; };
  function kameraGuncelle(dt) {
    const f = bus.ileri(), b = bus.poz;
    if (G.durum.mod === 'menu' || G.durum.mod === 'sonuc') {
      if (!sakin) menuAci += dt * .07;
      const s = G.ekran.w > 700 ? 3.2 : 0, cx = Math.sin(menuAci), cz = Math.cos(menuAci);   // panonun yanında kalsın
      { const o = cx * 8.6, y = Math.abs(cz) * 4 + 3; kamera.position.set(b.x + f.x * o - f.z * y, 1.9, b.z + f.z * o + f.x * y); }
      bak.set(b.x, 1.5, b.z); const v = bak.clone().sub(kamera.position).normalize(); bak.x += v.z * s; bak.z -= v.x * s;
      kamera.lookAt(bak); ilk = true; return;
    }
    if (bus.kamera === 1) {          // sürücü gözü
      kamera.position.set(b.x + f.x * 2.9 + f.z * .4, 1.95, b.z + f.z * 2.9 - f.x * .4);
      kamera.lookAt(b.x + f.x * 20, 1.2, b.z + f.z * 20); return;
    }
    const u = 8.6 + Math.abs(bus.hiz) * .05;
    hedef.set(b.x - f.x * u, 3.75, b.z - f.z * u); { const q = D.L(hedef.x, hedef.z), w = D.W(G.sinir(q.x, -10.5, D.SON + 10.5), G.sinir(q.z, -10.5, D.SON + 13)); hedef.x = w.x; hedef.z = w.z; }
    if (ilk) { kamera.position.copy(hedef); ilk = false; } else kamera.position.lerp(hedef, 1 - Math.exp(-dt * 5));
    kamera.lookAt(b.x + f.x * 6, 1.75, b.z + f.z * 6);
    const fov = (kamera.aspect < 1 ? 72 : 54) + Math.abs(bus.hiz) * .7; if (Math.abs(fov - kamera.fov) > .05) { kamera.fov = fov; kamera.updateProjectionMatrix(); }
  }
}
