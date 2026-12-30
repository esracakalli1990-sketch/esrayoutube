/* Minibüs: model, sürüş, çarpışma, kırmızı ışık cezası, kamera. */
{
  const D = G.dunya, { T, sahne, kamera, engeller } = D, A = G.ayar, R = D.arac, PI = Math.PI;
  const g = new T.Group(); sahne.add(g);
  /* model — yerel eksen: +z ileri, -x sağ (kapı tarafı). Üç sınıf: 0 emektar, 1 orta, 2 lüks */
  const W = 2.08, boya = R.boya(0xffffff, { roughness: .24, metalness: .12 }), sedef = R.boya(0xffffff, { roughness: .2, metalness: .5 });
  // arka camın ardı: koltuk başlıkları, ön camdan gelen ışık, perde
  R.icMat = (() => { const c = D.tuval(512, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1a1d1f'); g.addColorStop(1, '#0a0c0e'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.filter = 'blur(3px)'; x.fillStyle = '#7f96a3'; x.fillRect(176, 66, 160, 74); x.fillStyle = '#4e626e'; x.fillRect(60, 74, 70, 66); x.fillRect(382, 74, 70, 66); x.fillStyle = '#23282c'; for (const [a, b, w] of [[196, 104, 34], [282, 104, 34], [120, 118, 48], [212, 124, 40], [262, 124, 40], [346, 118, 48]]) { x.beginPath(); x.roundRect(a, b, w, 150, 12); x.fill(); } x.fillStyle = '#121518'; for (let k = 0; k < 4; k++) { x.beginPath(); x.roundRect(40 + k * 114, 150, 90, 120, 18); x.fill(); } x.filter = 'none'; x.fillStyle = '#7a1f1a'; for (let k = 0; k < 17; k++) { x.beginPath(); x.arc(k * 32, 0, 17, 0, 7); x.fill(); } x.fillStyle = '#d9a93a'; for (let k = 0; k < 34; k++) x.fillRect(k * 16, 15, 2, 9); const p = x.createLinearGradient(0, 0, 512, 256); p.addColorStop(.3, '#ffffff00'); p.addColorStop(.42, '#ffffff22'); p.addColorStop(.5, '#ffffff08'); p.addColorStop(.52, '#ffffff1c'); p.addColorStop(.6, '#ffffff00'); x.fillStyle = p; x.fillRect(0, 0, 512, 256); }), t = D.doku(c, true, false); return new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffc070, emissiveIntensity: 0, roughness: .08, metalness: .1, envMapIntensity: .8, polygonOffset: true, polygonOffsetFactor: -1 }); })();
  R.minibus = ({ tip = 0, ust = [0xf1ede2, 0xf3f4f4, 0x14171b][tip], alt = 0x0d5f78, serit = [0xe08a1a, 0xb9bfc4, 0xc99a2e][tip], jant = 0x8d9295, yazi = 'HATALIYSAM KORNA ÇAL', tabela, plaka = '34 MBY 2027' } = {}) => {
    const g = new T.Group(), KREM = ust, MAVI = alt, B = new D.Yigin(), C = new D.Yigin(), P = new D.Yigin(), h = [0, .16, .3][tip], ox = [1.98, 1.84, 1.74][tip], oy = 2.42 + h * .8;
    const kemer = z => Array.from({ length: 13 }, (_, k) => { const a = PI - .06 - (PI - .12) * k / 12; return [z + Math.cos(a) * .5, .42 + Math.sin(a) * .5]; });
    B.geo(R.uzat([[-2.98, .4, .05], ...kemer(-1.95), ...kemer(1.95), [3, .4, .05], [3.1, .75, .12], [3.02, 1.12, .1], [-3.06, 1.12], [-3.08, .75, .1]], W + .012, .12), MAVI);
    B.geo(R.uzat([[-3.04, 1], [3, 1.02], [2.98, 1.16, .1], [2.66, 1.32, .12], [ox, oy, .22], [ox - .38, 2.64 + h, .3], [-2.8, 2.7 + h, .25], [-3.04, 2.45 + h, .2]], W, .13, .955), KREM);
    for (const s of [-1, 1]) B.kutu(.012, .05, 5.7, serit, s * (W / 2 + .003), 1.17, -.08);
    // camlar
    const ch = .82 + h * .45, cy = 1.88 + h * .2, yan = (w, h, r, x, y, z) => C.geo(R.panel(w, h, r), 0xffffff, x, y, z, x > 0 ? PI / 2 : -PI / 2, 1, 1, 1, -.028), gen = tip ? 1.13 : 1.02;
    for (const s of [-1, 1]) { const x = s * (W / 2 - .008); for (const z of [-2.35, -1.2, ...(s > 0 ? [-.05] : [])]) yan(gen, ch, .1, x, cy, z); yan(.95, .78, .16, x, 1.86, s > 0 ? 1.18 : 1.62); }
    const cz = (2.66 + ox) / 2, on = -Math.atan2(2.66 - ox, oy - 1.32); C.geo(R.panel(1.74, Math.hypot(2.66 - ox, oy - 1.32) * .87, .14), 0xffffff, 0, (1.32 + oy) / 2 + .013, cz + .026, 0, 1, 1, 1, on); C.geo(R.panel(1.5, .78, .12), 0xffffff, 0, 1.94, -3.056, PI);
    // ön, arka, ayrıntılar
    P.kutu(1.42, .24, 5.5, 0x0b0c0d, 0, .44, 0); P.kutu(W - .1, .3, 2.8, 0x0b0c0d, 0, .5, 0); P.kutu(1.5, .1, .1, 0x2a2c2e, 0, .42, -1.95); P.kutu(1.5, .1, .1, 0x2a2c2e, 0, .42, 1.95); P.kutu(1.1, .26, .05, 0x101214, 0, .86, 3.075); for (let k = 0; k < 4; k++) P.kutu(1.06, .018, .03, tip === 2 ? serit : 0x8d9296, 0, .76 + k * .065, 3.105);
    P.kutu(W - .06, .26, .22, tip ? alt : 0x1a1c1f, 0, .5, 3.03); B.geo(R.uzat([[-3.2, .42, .06], [-2.9, .42], [-2.9, .7], [-3.2, .66, .08]], W + .02, .07), tip ? alt : 0x25282b); P.kutu(1.3, .03, .02, 0x0d0e0f, 0, .6, -3.205); for (const s of [-1, 1]) { P.kutu(.22, .05, .02, 0xb01008, s * .78, .56, -3.2, 0, 0, 0, .3); P.geo(new T.CylinderGeometry(.035, .035, .3, 10), 0x777b7e, s < 0 ? -.62 : .62, .37, -3.08, 0, s < 0 ? 1 : .001, 1, s < 0 ? 1 : .001, PI / 2); } P.kutu(1.5, .03, .05, 0x111, 0, 1.36, 2.7, 0, -.55);
    for (const s of [-1, 1]) {
      P.geo(R.panel(.4, .27, .07), 0xfff6e0, s * .77, .9, 3.095, 0, 1, 1, 1, 0, 0, 1); P.kutu(.12, .24, .03, 0xe07a10, s * 1, .9, 3.02, s * .5, 0, 0, .3);
      P.kutu(.12, .15, .03, 0xf07a10, s * .935, 1.24, -3.075, 0, 0, 0, .35); P.kutu(.12, .12, .03, 0xe8e6e0, s * .935, .8, -3.075, 0, 0, 0, .2);
      P.kutu(.05, .05, .34, 0x15171a, s * 1.1, 1.55, 2.3, s * .7); P.kutu(.1, .4, .24, 0x15171a, s * 1.24, 1.62, 2.32); P.kutu(.17, .33, .01, 0x5d6b74, s * 1.24, 1.62, 2.195);
      P.kutu(.01, 1.2, .014, 0x060606, s * (W / 2 + .007), .98, s > 0 ? .62 : 1.08); P.kutu(.01, 1.2, .014, 0x060606, s * (W / 2 + .007), .98, s > 0 ? 1.74 : 2.1); P.kutu(.03, .04, .18, 0x17191b, s * (W / 2 + .01), 1.26, s > 0 ? .78 : 1.24);
      if (!tip) P.kutu(.03, .05, 3.6, 0x9a9ea2, s * .78, 2.76, -.9);
      else { P.kutu(.05, .12, 2.7, 0x101214, s * (W / 2 - .01), .36, 0); P.kutu(.5, .035, .03, 0xeef4ff, s * .72, 1.09, 3.03, 0, 0, 0, 1); }       // marşpiyel, gündüz farı
      if (tip === 2) { P.kutu(.02, .035, 5.5, serit, s * (W / 2 + .006), .62, -.1); P.kutu(.34, .08, .04, 0xfff3d8, s * .6, .47, 3.15, 0, 0, 0, .8); }
    }
    P.kutu(.014, 1.9, .012, 0x0a0a0a, 0, 1.62, -3.068); P.kutu(1.72, .012, .012, 0x0a0a0a, 0, .74, -3.09); P.kutu(.05, .2, .05, 0x15171a, -.09, 1.18, -3.1); P.kutu(.5, .02, .02, 0x15171a, .42, 1.6, -3.09, 0, 0, .12); P.kutu(.04, .06, .05, 0x15171a, .18, 1.57, -3.08);
    for (const s of [-1, 1]) { P.kutu(.012, 1.95, .012, 0x0a0a0a, s * .86, 1.62, -3.062); for (const y of [.95, 1.75, 2.35 + h]) P.kutu(.05, .12, .04, 0x2a2d30, s * .9, y, -3.075); P.kutu(.17, .62, .05, 0x111315, s * .935, 1.03, -3.05); P.kutu(.012, .02, 5.6, 0x0a0a0a, s * (W / 2 + .004), .74, -.1); P.kutu(.02, .03, 5.2, 0xc9cccd, s * (W / 2 - .06), 2.42 + h, -.5); }
    P.kutu(1.2, .05, .06, 0x9a120a, 0, 2.5 + h, -3.03, 0, 0, 0, .5);
    if (!tip) { P.kutu(1.1, .16, 1, 0xd8d6ce, 0, 2.76, -.6); for (let k = 0; k < 4; k++) P.kutu(1.15, .03, .04, 0x9a9ea2, 0, 2.77, -2.3 + k * 1.1 + (k > 1 ? .5 : 0)); }
    else { B.kutu(1.2, .2, 1.7, KREM, 0, 2.76 + h, -.7); P.kutu(.9, .02, 1.2, 0x2a2d30, 0, 2.87 + h, -.7); }
    if (tip === 2) { B.kutu(1.7, .06, .5, KREM, 0, 2.74 + h, -3.05, 0, -.12); P.kutu(1.2, .04, .03, 0xd01a10, 0, 2.7 + h, -3.29, 0, 0, 0, .8); for (let k = -2; k <= 2; k++) P.kutu(.09, .05, .04, 0xffb040, k * .3, 2.68 + h, ox - .28, 0, 0, 0, 1.2); }
    P.kutu(.55, .05, .3, 0x1a1c1f, 0, .34, -3.1);
    const m0 = tip === 2 ? sedef : boya; B.bitir(g, m0); C.bitir(g, R.cam, false); P.bitir(g, R.parca);
    const lev = (t, w, h, x, y, z, r, e = 0, rx = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .5, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: e })); m.position.set(x, y, z); m.rotation.set(rx, r, 0); g.add(m); return m; };
    const tab = tabela && lev(tabela, 1.35, .22, 0, oy - .11, ox + .11, 0, 1.1, on); lev(D.yazi(yazi, tip === 2 ? '#14171b' : '#' + new T.Color(alt).getHexString(), '#f6e3b0', 640, 72), 1.5, .16, 0, 1.33, -3.062, PI);
    const pl = R.plaka(plaka); lev(pl, .56, .125, 0, .72, -3.12, PI); lev(pl, .56, .125, 0, .55, 3.15, 0);
    const stop = new T.MeshStandardMaterial({ color: 0x5a0a08, roughness: .25, emissive: 0xff1a0a, emissiveIntensity: 0 });
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(.12, .26, .03), stop); m.position.set(s * .935, 1.01, -3.077); g.add(m); }
    { const c = new T.Mesh(new T.PlaneGeometry(1.42, .7), R.icMat); c.position.set(0, 1.94, -3.0585); c.rotation.y = PI; g.add(c); }        // arka camdan içerisi
    // sürgülü kapı ve boşluğu
    const bosluk = new T.Mesh(new T.PlaneGeometry(1.06, 1.86), new T.MeshStandardMaterial({ color: 0x14110d, roughness: 1, emissive: 0xffc67a, emissiveIntensity: 0 })); bosluk.position.set(-W / 2 - .001, 1.42, .3); bosluk.rotation.y = -PI / 2; g.add(bosluk);
    const kapi = new T.Group(); kapi.position.set(-W / 2 - .012, 0, .3); g.add(kapi);
    { const b = new D.Yigin(), c = new D.Yigin(), p = new D.Yigin(); b.kutu(.035, .66, 1.08, MAVI, 0, .8, 0); b.kutu(.035, 1.26, 1.08, KREM, .004, 1.76, 0, 0, 0, -.022); b.kutu(.04, .05, 1.08, serit, -.001, 1.17, 0); c.geo(R.panel(.86, ch, .1), 0xffffff, -.016, cy, 0, -PI / 2, 1, 1, 1, -.022); p.kutu(.04, .05, .2, 0x17191b, -.02, 1.3, .36); b.bitir(kapi, m0); c.bitir(kapi, R.cam, false); p.bitir(kapi, R.parca); }
    const teker = [[-.93, 1.95], [.93, 1.95], [-.93, -1.95], [.93, -1.95]].map(([x, z]) => { const y = new T.Group(), m = new T.Group(); y.position.set(x, .42, z); y.add(m); const t = new D.Yigin(); R.teker(t, Math.sign(x) * .001, 0, 0, 1.26, 1.1, jant); t.bitir(m, R.parca); g.add(y); return y; });
    return { g, tab, stop, bosluk, kapi, teker };
  };
  const tabela = D.hatlar.map(h => D.yazi(h.ad.toLocaleUpperCase('tr'), '#120d04', '#ffb52e', 512, 88)), SINIF = Object.keys(A.araclar);
  let M;                              // oyuncunun minibüsü: sınıfı ve süsleri kayıttan
  const secim = (k, ek) => ({ ...Object.fromEntries(Object.entries(A.sus).map(([a, s]) => [a, s.sec[k.sus[a]][1]])), tip: SINIF.indexOf(k.arac.tip), ...ek });
  const at = m => m.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); if (!o.material.vertexColors && o.material !== R.cam && o.material !== R.icMat) o.material.dispose(); } });
  const neon = new T.Mesh(new T.PlaneGeometry(5.4, 9.5), new T.MeshBasicMaterial({ map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5 })); neon.rotation.x = -PI / 2; neon.position.y = .05; g.add(neon);
  const modelKur = () => { if (M) { g.remove(M.g); at(M); } const s = secim(G.kayit, { tabela: tabela[D.hatlar.indexOf(D.hat)] || tabela[0] }); M = R.minibus(s); g.add(M.g); neon.visible = !!s.neon; neon.material.color.set(s.neon || 0); };
  const hale = new T.Mesh(R.isik(3.1, .77, 5).bitir(new T.Scene(), R.isikMat).geometry, R.isikMat); hale.renderOrder = 2; hale.layers.enable(1); g.add(hale);
  const lamba = new T.SpotLight(0xfff0d4, 0, 60, .5, .7, 1.1); lamba.position.set(0, 1, 3.2); lamba.target.position.set(0, -.6, 18); g.add(lamba, lamba.target);
  // gölgeyi yere oturtan yumuşak karartı
  const kar = new T.Mesh(new T.PlaneGeometry(3.6, 8), new T.MeshBasicMaterial({ map: D.doku(D.tuval(64, 64, x => { x.filter = 'blur(7px)'; x.fillRect(14, 10, 36, 44); }), false, false), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); kar.rotation.x = -PI / 2; kar.position.y = .02; g.add(kar);

  const bus = G.bus = { poz: g.position, yon: 0, hiz: 0, dir: 0, kapi: false, kamera: G.tercih.kamera, yardim: 0, kazaBekle: 0, girdi: { gaz: 0, fren: 0, sol: 0, sag: 0 }, grup: g };
  bus.ileri = () => ({ x: Math.sin(bus.yon), z: Math.cos(bus.yon) });
  // sahne ışığı: far lambası akşam çay masasına ya da galeriye taşınır (yeni ışık eklenmez, telefon yorulmaz)
  let tasinan = false; const isikKoy = s => {
    if (!s) { if (tasinan) { tasinan = false; lamba.position.set(0, 1, 3.2); lamba.target.position.set(0, -.6, 18); lamba.angle = .5; lamba.color.set(0xfff0d4); lamba.distance = 60; } return; }
    tasinan = true; g.updateMatrixWorld(); lamba.position.copy(g.worldToLocal(s.p.clone())); lamba.target.position.copy(g.worldToLocal(s.h.clone())); lamba.angle = s.aci; lamba.distance = s.uzak; lamba.intensity = s.guc; lamba.color.set(s.renk);
  };
  bus.modelKur = modelKur; modelKur(); bus.engelli = 0;      // engelli: 0 serbest, 1 yavaş (arıza), 2 yürümez
  bus.kapiYeri = () => { const f = bus.ileri(); return D.L(bus.poz.x + f.x * .3 - f.z * 1.6, bus.poz.z + f.z * .3 + f.x * 1.6); };
  bus.l = { x: 0, z: 0, f: { x: 0, z: 1 } };       // düz ızgaradaki yeri ve yönü: bütün kurallar bunu kullanır
  const yerelle = () => { const l = D.L(bus.poz.x, bus.poz.z), f = bus.ileri(); bus.l.x = l.x; bus.l.z = l.z; bus.l.f = D.yonL(l.x, l.z, f.x, f.z); };
  const ittir = (dx, dz) => { bus.l.x += dx; bus.l.z += dz; const w = D.W(bus.l.x, bus.l.z); bus.poz.x = w.x; bus.poz.z = w.z; };
  bus.kapiDegistir = () => {
    if (!bus.kapi && Math.abs(bus.hiz) > .8) { G.yay('ipucu', 'Kapı için önce dur'); return; }
    bus.kapi = !bus.kapi; G.ses.kapi(bus.kapi); G.yay('kapi', bus.kapi);
  };
  bus.koy = (x, z, dx, dz) => { const w = D.W(x, z), f = D.yonW(x, z, dx, dz); bus.poz.set(w.x, D.zemin(x, z), w.z); bus.yon = Math.atan2(f.x, f.z); yerelle(); };
  bus.yerles = () => {     // gün otoparkta başlar
    const p = D.mekan.otopark.park; bus.koy(p.x, p.z, p.dx, p.dz); if (M.tab) M.tab.material.map = M.tab.material.emissiveMap = tabela[D.hatlar.indexOf(D.hat)];
    bus.engelli = 0; bus.ozelKamera = null; bus.hiz = bus.dir = 0; bus.kapi = false; sonIsik = null;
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
    for (const y of D.yaylar) {      // köşe virajlarındaki kavisli refüj
      const X = cx - y.x, Z = cz - y.z; if (X * y.dx < 0 || Z * y.dz < 0) continue; const u = Math.hypot(X, Z), R0 = A.izgara.kose, f = u - R0, g = A.izgara.medyan + r - Math.abs(f); if (g <= 0 || u < 1) continue;
      const s = Math.sign(f) || 1, nx = X / u * s, nz = Z / u * s; ittir(nx * g, nz * g); cx += nx * g; cz += nz * g; carp(nx, nz);
    }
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
      if (yan > 10.4 || boy < -28 || boy > 0) continue;
      if (boy < -15.5) { sonIsik = l; return; }                      // yaklaşıyor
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
      const azami = bus.engelli || G.kayit.enerji <= 0 ? 6.5 : A.azamiHiz + sv * 1.3 + G.tip().hiz, ivme = A.ivme + sv * .9;
      if (oyun) {
        if (bus.engelli === 2) bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 4 * dt);
        else if (i.gaz && bus.kapi) { bus.kapi = false; G.ses.kapi(false); G.yay('kapi', false); }
        if (bus.engelli === 2);
        else if (i.gaz) bus.hiz += (bus.hiz < 0 ? A.fren : ivme * (1 - Math.max(0, bus.hiz) / azami * .75)) * dt;
        else if (i.fren) bus.hiz = bus.hiz > .3 ? Math.max(0, bus.hiz - A.fren * dt) : bus.kapi ? 0 : Math.max(-4, bus.hiz - 3 * dt);
        else bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 1.8 * dt);
        if (bus.hiz > azami) bus.hiz = Math.max(azami, bus.hiz - 6 * dt);
        const hedef = (i.sol - i.sag) * (.62 - .4 * Math.min(1, Math.abs(bus.hiz) / azami));
        const h2 = hedef + (bus.engelli === 2 ? 0 : bus.yardim); bus.dir += (h2 - bus.dir) * Math.min(1, dt * 7);
        bus.yon += bus.hiz * Math.tan(bus.dir) / 3.9 * dt;
        const f = bus.ileri(), yol = bus.hiz * dt; bus.poz.x += f.x * yol; bus.poz.z += f.z * yol; G.durum.metre += Math.abs(yol);
        bus.kazaBekle -= dt;
        yerelle(); const l = bus.l, lf = l.f; bus.poz.y = D.zemin(l.x, l.z);
        for (const s of [1.9, -1.9]) daire(l.x + lf.x * s, l.z + lf.z * s, 1.15);
        for (const a of G.trafik.arabalar) if (!(a.cekil > 0)) for (const s of [1.9, 0, -1.9]) for (const e of a.rakip ? [-1.9, 1.9] : [0]) {
          const dx = l.x + lf.x * s - a.x - a.fx * e, dz = l.z + lf.z * s - a.z - a.fz * e, u = Math.hypot(dx, dz);
          if (u < 2.3 && u > .01) { ittir(dx / u * (2.3 - u), dz / u * (2.3 - u)); if (Math.abs(bus.hiz) > 1) a.bekle = 1.5; carp(dx / u, dz / u); }
        }
        isikBak(lf);
      }
      g.rotation.y = bus.yon; g.rotation.z = -bus.dir * bus.hiz * .008;
      aci += bus.hiz * dt / .42; M.teker.forEach((t, k) => { t.children[0].rotation.x = aci; if (k < 2) t.rotation.y = bus.dir; });
      const kp = M.kapi.position; kp.z += ((bus.kapi ? -.82 : .3) - kp.z) * Math.min(1, dt * 8); kp.x = -W / 2 - .012 - Math.min(.07, (.3 - kp.z) * .5); M.bosluk.material.emissiveIntensity = .12 + D.gece * .7; R.icMat.emissiveIntensity = .15 + D.gece * 1.4; neon.material.opacity = .25 + D.gece * .75;
      M.stop.emissiveIntensity = i.fren && oyun ? 5 : D.gece * 1.1; lamba.intensity = Math.max(D.gece, D.yagmur * .5) * 5; isikKoy(bus.sahneIsik);
      kameraGuncelle(dt);
    }
  });

  const hedef = new T.Vector3(), bak = new T.Vector3(); let menuAci = .6, ilk = true;
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
  bus.kameraSifirla = () => { ilk = true; };
  function kameraGuncelle(dt) {
    const f = bus.ileri(), b = bus.poz;
    if (bus.ozelKamera) { bus.ozelKamera(dt); ilk = true; return; }
    if (G.durum.mod === 'menu') {
      if (!sakin) menuAci += dt * .07;
      const s = G.ekran.w > 700 ? 3.2 : 0, cx = Math.sin(menuAci), cz = Math.cos(menuAci);   // panonun yanında kalsın
      { const o = cx * 8.6, y = Math.abs(cz) * 4 + 3; kamera.position.set(b.x + f.x * o - f.z * y, 1.9, b.z + f.z * o + f.x * y); }
      bak.set(b.x, 1.5, b.z); const v = bak.clone().sub(kamera.position).normalize(); bak.x += v.z * s; bak.z -= v.x * s;
      kamera.lookAt(bak); ilk = true; return;
    }
    const K = A.kamera[bus.kamera] || A.kamera[0];
    if (!K.uzak) {          // sürücü gözü
      kamera.position.set(b.x + f.x * 2.9 + f.z * .4, 1.95, b.z + f.z * 2.9 - f.x * .4);
      kamera.lookAt(b.x + f.x * 20, 1.2, b.z + f.z * 20); return;
    }
    const u = K.uzak + Math.abs(bus.hiz) * .05;
    hedef.set(b.x - f.x * u, K.yuksek, b.z - f.z * u); { const q = D.L(hedef.x, hedef.z), w = D.W(G.sinir(q.x, -16, D.SX + 16), G.sinir(q.z, -16, D.SZ + 26)); hedef.x = w.x; hedef.z = w.z; }
    if (ilk) { kamera.position.copy(hedef); ilk = false; } else kamera.position.lerp(hedef, 1 - Math.exp(-dt * 5));
    kamera.lookAt(b.x + f.x * K.bak, 1, b.z + f.z * K.bak);
    const fov = (kamera.aspect < 1 ? 72 : K.acik) + Math.abs(bus.hiz) * .7; if (Math.abs(fov - kamera.fov) > .05) { kamera.fov = fov; kamera.updateProjectionMatrix(); }
  }
}
