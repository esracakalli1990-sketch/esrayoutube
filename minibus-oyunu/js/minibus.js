/* Minibüs: model, sürüş, çarpışma, kırmızı ışık cezası, kamera. */
{
  const D = G.dunya, { T, sahne, kamera, engeller } = D, A = G.ayar, R = D.arac, PI = Math.PI;
  const g = new T.Group(); sahne.add(g);
  /* model — yerel eksen: +z ileri, -x sağ (kapı tarafı). Üç sınıf: 0 emektar, 1 orta, 2 lüks */
  
  // arka camın ardı: koltuk başlıkları, ön camdan gelen ışık, perde
  R.icMat = (() => { const c = D.tuval(512, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1a1d1f'); g.addColorStop(1, '#0a0c0e'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.filter = 'blur(3px)'; x.fillStyle = '#7f96a3'; x.fillRect(176, 66, 160, 74); x.fillStyle = '#4e626e'; x.fillRect(60, 74, 70, 66); x.fillRect(382, 74, 70, 66); x.fillStyle = '#23282c'; for (const [a, b, w] of [[196, 104, 34], [282, 104, 34], [120, 118, 48], [212, 124, 40], [262, 124, 40], [346, 118, 48]]) { x.beginPath(); x.roundRect(a, b, w, 150, 12); x.fill(); } x.fillStyle = '#121518'; for (let k = 0; k < 4; k++) { x.beginPath(); x.roundRect(40 + k * 114, 150, 90, 120, 18); x.fill(); } x.filter = 'none'; x.fillStyle = '#7a1f1a'; for (let k = 0; k < 17; k++) { x.beginPath(); x.arc(k * 32, 0, 17, 0, 7); x.fill(); } x.fillStyle = '#d9a93a'; for (let k = 0; k < 34; k++) x.fillRect(k * 16, 15, 2, 9); const p = x.createLinearGradient(0, 0, 512, 256); p.addColorStop(.3, '#ffffff00'); p.addColorStop(.42, '#ffffff22'); p.addColorStop(.5, '#ffffff08'); p.addColorStop(.52, '#ffffff1c'); p.addColorStop(.6, '#ffffff00'); x.fillStyle = p; x.fillRect(0, 0, 512, 256); }), t = D.doku(c, true, false); return new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffc070, emissiveIntensity: 0, roughness: .08, metalness: .1, envMapIntensity: .8, polygonOffset: true, polygonOffsetFactor: -1 }); })();
  /* Hazır gövdeler. kusak: iki renkli boyanın sınırı, yan/arka: gövdeye çizilen camlar, tab: tabela [y, z, eğim], yazi/plaka yükseklikleri */
  const GOVDE = {
    ducato: { kusak: 1.2, yan: [[.17, 1.78, .43, .32], [-.98, 1.78, .5, .32], [-2.06, 1.78, .44, .32]], arka: [0, 1.8, .66, .3], yazi: 1.36, pa: .72, po: .5, kapi: .17, cati: 2.42 },
    master: { kusak: 1.16, yazi: 1.2, pa: .62, po: .52, kapi: .45, cati: 2.45 },
    emektar: { kusak: 1.12, yazi: .98, pa: .52, po: .5, kapi: .3, cati: 2.47 }
  };
  const cephe = {}, onCam = new T.MeshStandardMaterial({ color: 0x0d1518, roughness: .04, metalness: .3, envMapIntensity: 1.6, transparent: true, opacity: .42 });
  // model: ducato | master | emektar. tip: 0 emektar, 1 orta, 2 lüks süsü. mod: { kaporta, turbo, lastik } modifiye parçaları. ic: koltuklar görünsün (yalnız oyuncu)
  R.minibus = ({ model = 'ducato', tip = 0, ust = [0xf1ede2, 0xf3f4f4, 0x14171b][tip], alt = 0x0d5f78, serit = [0xe08a1a, 0xb9bfc4, 0xc99a2e][tip], jant = 0x8d9295, yazi = 'HATALIYSAM KORNA ÇAL', tabela, plaka = '34 MBY 2027', mod = {}, ic = false } = {}) => {
    const g = new T.Group(), q = R.model[model], V = GOVDE[model], m0 = R.kaplama(model, alt, { ust, serit, kusak: V.kusak, yan: V.yan, arka: V.arka, acik: ic }), P = new D.Yigin(), Y = cephe[model] ||= { a: R.yuz(q, V.yazi, -1, .6, .08), p: R.yuz(q, V.pa, -1), o: R.yuz(q, V.po, 1) }, B = q.b[1];
    const x = R.parcaMesh(q.g[0], m0, g), c = q.c && R.parcaMesh(q.c[0], ic ? onCam : R.cam, g, false), ince = [];
    if (ic && q.ic) { R.parcaMesh(q.ic, R.kaplama('ducato', alt), g, false); R.salon(P, g, onCam, V); }
    // çatı ve süs parçaları
    const ct = V.cati; if (model === 'ducato') {
      if (tip === 0) { for (const s of [-1, 1]) P.kutu(.04, .05, 3.2, 0x9a9ea2, s * .72, ct + .1, -1); for (let k = 0; k < 5; k++) P.kutu(1.48, .03, .05, 0x9a9ea2, 0, ct + .11, .4 - k * .7); }
      else { P.kutu(1.15, .17, 1.5, tip === 2 ? 0x1a1d20 : 0xe6e7e6, 0, ct + .1, -.9); P.kutu(.85, .02, 1.05, 0x2a2d30, 0, ct + .195, -.9); for (const s of [-1, 1]) P.kutu(.05, .09, 2.5, tip === 2 ? serit : 0x2a2d30, s * 1, .36, 0); }
      if (tip === 2) { for (let k = -2; k <= 2; k++) P.kutu(.1, .05, .06, 0xffb040, k * .3, ct + .06, .98, 0, 0, 0, 1.2); }
    }
    if (mod.kaporta) {        // sağlam tampon: ön koruma demiri, üst düzeyde yan çıta ve arka demir
      const z = B[2] + .1, r = new T.CylinderGeometry(.035, .035, 1, 10); P.geo(r, 0xb9bec2, 0, .92, z, 0, 1, 1.35, 1, 0, PI / 2); P.geo(r, 0xb9bec2, 0, .52, z, 0, 1, 1.6, 1, 0, PI / 2); for (const s of [-1, 1]) { P.geo(r, 0xb9bec2, s * .62, .7, z, 0, 1, .52, 1); P.kutu(.06, .06, .3, 0x3a3f43, s * .55, .52, z - .12); }
      if (mod.kaporta > 1) { P.geo(r, 0xb9bec2, 0, .5, -B[2] - .1, 0, 1, 1.7, 1, 0, PI / 2); for (const s of [-1, 1]) P.kutu(.06, .06, .25, 0x3a3f43, s * .6, .5, -B[2] + .02); }
      if (mod.kaporta > 2) for (const s of [-1, 1]) P.geo(r, 0xb9bec2, s * 1.07, .42, .02, 0, 1, 2.7, 1, PI / 2);
    }
    if (mod.turbo) { P.kutu(1.5, .05, .34, 0x15181a, 0, ct + .1, -B[2] + .28, 0, .16); for (const s of [-1, 1]) P.kutu(.05, .14, .2, 0x15181a, s * .62, ct + .03, -B[2] + .32); const r = new T.CylinderGeometry(.045, .045, .3, 12); for (let k = 0; k < mod.turbo; k++) P.geo(r, 0xc6cacd, .72 - k * .12, .3, -B[2] + .02, 0, 1, 1, 1, PI / 2); }
    if (model === 'emektar') { const r = new T.CylinderGeometry(.1, .1, .03, 20), y = 1.42; P.geo(r, 0xb9bec2, 0, y, R.yuz(q, y, 1, .15, .06) + .005, 0, 1, 1, 1, PI / 2 - .25); }
    P.kutu(1.5, .2, .1, 0x101214, 0, .4, 0); const pm = P.bitir(g, R.parca);
    const lev = (t, w, h, x, y, z, r, e = 0, rx = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .5, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: e })); m.position.set(x, y, z); m.rotation.set(rx, r, 0, 'YXZ'); g.add(m); ince.push(m); return m; };
    // tabela: ön camın üstünde ışıklı kutu
    let tab = null; if (tabela) { const z = model === 'emektar' ? 1.62 : 1.02, K = new D.Yigin(); K.kutu(1.24, .21, .1, 0x101214, 0, ct + .08, z); K.bitir(g, R.parca); tab = lev(tabela, 1.18, .17, 0, ct + .08, z + .055, 0, 1.1); }
    lev(D.yazi(yazi, '#' + new T.Color(ust).getHexString(), tip === 2 && ust < 0x404040 ? '#f6e3b0' : '#14171b', 640, 72), 1.3, .146, 0, V.yazi, Y.a - .012, PI);
    const pl = R.plaka(plaka); lev(pl, .56, .125, 0, V.pa, Y.p - .015, PI); lev(pl, .56, .125, 0, V.po, Y.o + .015, 0);
    // sürgülü kapı (sağda) ve boşluğu
    const bosluk = new T.Mesh(new T.PlaneGeometry(1.12, 1.78), new T.MeshStandardMaterial({ color: 0x14110d, roughness: 1, emissive: 0xffc67a, emissiveIntensity: 0 })); bosluk.position.set(q.kapi ? -.84 : -B[0] * (model === 'master' ? .76 : .8), 1.36, V.kapi); bosluk.rotation.y = -PI / 2; g.add(bosluk);
    const kapi = new T.Group(); g.add(kapi); if (q.kapi) R.parcaMesh(q.kapi, m0, kapi);
    let acik = 0; const kapiAc = (h, hiz) => { acik += (h - acik) * Math.min(1, hiz); kapi.position.set(-Math.min(.09, acik * .4), 0, -1.08 * acik); bosluk.visible = acik > .02 && !ic; if (!q.kapi) bosluk.scale.x = Math.max(.01, acik); return acik; }; kapiAc(0, 1);
    // tekerler: tek model dört yerde; sol taraf çevrilmiş kopya. Kış lastiği daha tombul ve dişli
    const t = q.t, jm = R.kaplama(model, jant), sk = mod.lastik === 'kis' ? 1.05 : 1, tk = [], teker = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, z]) => { const y = new T.Group(), m = new T.Group(); y.position.set(s * t.y[0], t.y[3] * sk, t.y[z > 0 ? 1 : 2]); y.add(m); const e = R.parcaMesh(t.v, jm, m); if (s < 0) e.rotation.y = PI; e.scale.multiplyScalar(sk); tk.push(e); g.add(y);
      if (mod.lastik === 'kis') { const D_ = new D.Yigin(); for (let k = 0; k < 22; k++) { const a = k / 22 * PI * 2; for (const o of [-1, 1]) D_.kutu(.09, .035, .05, 0x0c0d0e, o * .055, Math.cos(a + o * .07) * (t.r * sk + .006), Math.sin(a + o * .07) * (t.r * sk + .006), 0, a + o * .07); } D_.bitir(m, R.parca); }
      if (mod.lastik === 'spor') { const D_ = new D.Yigin(); D_.geo(new T.TorusGeometry(t.r * .78, .012, 6, 28), 0xe23a24, s * .105, 0, 0, PI / 2); D_.bitir(m, R.parca, false); } return y; });
    R.duzey(g, x, c, q, ince); const d0 = g.ince; let td = 0; g.ince = u => { d0(u); const y = u < 30 ? 0 : 1; if (y !== td) { td = y; for (const e of tk) { e.geometry = y ? t.d : t.v; e.scale.setScalar(e.geometry.userData.e * sk); e.castShadow = !y; } pm.castShadow = !y; } };
    if (ic) g.ince = null;
    return { g, tab, stop: { set emissiveIntensity(v) { m0.u.fren.value = v > 2 ? 1 : 0; } }, bosluk, kapi, kapiAc, teker, r: t.r * sk, cati: ct, ic };
  };
  const tabela = D.hatlar.map(h => D.yazi(h.ad.toLocaleUpperCase('tr'), '#120d04', '#ffb52e', 512, 88)), SINIF = Object.keys(A.araclar);
  let M;                              // oyuncunun minibüsü: sınıfı ve süsleri kayıttan
  const secim = (k, ek) => ({ ...Object.fromEntries(Object.entries(A.sus).map(([a, s]) => [a, s.sec[k.sus[a]][1]])), tip: SINIF.indexOf(k.arac.tip), mod: { kaporta: k.seviye.kaporta, turbo: k.seviye.turbo, lastik: k.lastik }, ic: true, ...ek });
  const at = m => m.g.traverse(o => { if (o.geometry && !o.geometry.userData.ortak) { o.geometry.dispose(); if (!o.material.vertexColors) o.material.dispose(); } });
  const neon = new T.Mesh(new T.PlaneGeometry(5.4, 9.5), new T.MeshBasicMaterial({ map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5 })); neon.rotation.x = -PI / 2; neon.position.y = .05; g.add(neon);
  const modelKur = () => { if (M) { g.remove(M.g); at(M); } const s = secim(G.kayit, { tabela: tabela[D.hatlar.indexOf(D.hat)] || tabela[0] }); M = R.minibus(s); g.add(M.g); neon.visible = !!s.neon; neon.material.color.set(s.neon || 0); };
  const hale = new T.Mesh(R.isik(2.86, .8, 5).bitir(new T.Scene(), R.isikMat).geometry, R.isikMat); hale.renderOrder = 2; hale.layers.enable(1); g.add(hale);
  const lamba = new T.SpotLight(0xfff0d4, 0, 60, .5, .7, 1.1); lamba.position.set(0, 1, 3.2); lamba.target.position.set(0, -.6, 18); g.add(lamba, lamba.target);
  // gölgeyi yere oturtan yumuşak karartı
  const kar = new T.Mesh(new T.PlaneGeometry(3.6, 8), new T.MeshBasicMaterial({ map: D.doku(D.tuval(64, 64, x => { x.filter = 'blur(7px)'; x.fillRect(14, 10, 36, 44); }), false, false), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); kar.rotation.x = -PI / 2; kar.position.y = .02; g.add(kar);

  const bus = G.bus = { poz: g.position, yon: 0, gidis: 0, tutus: 1, hiz: 0, dir: 0, kapi: false, kamera: G.tercih.kamera, yardim: 0, kazaBekle: 0, girdi: { gaz: 0, fren: 0, sol: 0, sag: 0 }, grup: g };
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
    const p = G.durum.gece ? { x: (A.izgara.nx - 1) * A.izgara.ara - A.izgara.serit[1], z: 350, dx: 0, dz: 1 } : D.mekan.otopark.park; bus.koy(p.x, p.z, p.dx, p.dz);      // gece vardiyası doğrudan yolda, otopark kapısının önünde başlar
    if (M.tab) M.tab.material.map = M.tab.material.emissiveMap = tabela[D.hatlar.indexOf(D.hat)];
    bus.engelli = 0; bus.ozelKamera = null; bus.hiz = bus.dir = 0; bus.kapi = false; sonIsik = null;
  };
  let sonIsik = null, aci = 0, frenOnce = false, geri = false;

  function carp(nx, nz, guc) {
    const f = bus.l.f, v = Math.abs(bus.hiz * (f.x * nx + f.z * nz));
    if (v > 1) bus.hiz *= v > 4 ? .25 : .7;
    if (v > 4 && bus.kazaBekle <= 0) {
      bus.kazaBekle = 1.5; const z = Math.round(A.cezaKaza * (1 - .22 * G.kayit.seviye.kaporta) / 5) * 5; G.durum.hasar += z; G.memnun(-4); G.ses.kaza(); G.yay('kaza', v);
      G.yay('soz', { m: `Kaporta gitti: −${z} ₺`, t: 'kotu' }); if (G.yolcu.icerde.length) G.konus('kaza', { kisi: G.sec(G.yolcu.icerde).kisi });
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
        if (l.renk[eks] === 'kirmizi' && l.gecti[eks] > .7 && bus.hiz > 1) { G.durum.ceza += A.cezaKirmizi; G.ses.kotu(); G.yay('soz', { m: `Kırmızıda geçtin: ceza −${A.cezaKirmizi} ₺`, t: 'kotu' }); G.yay('ceza'); }
      }
      return;
    }
    sonIsik = null;
  }

  G.sistem({
    kur: () => bus.yerles(), gunBasi: () => bus.yerles(),
    guncelle(dt) {
      const i = bus.girdi, S = G.kayit.seviye, sv = S.motor + S.turbo, oyun = G.durum.mod === 'oyun', tut = bus.tutus = D.tutus(), fren = A.fren * (.4 + .6 * tut) * (1 + .14 * S.fren);
      const azami = bus.engelli || G.kayit.enerji <= 0 ? 6.5 : A.azamiHiz + sv * 1.3 + G.tip().hiz, ivme = (A.ivme + sv * .9) * Math.min(1, .35 + .65 * tut);
      if (oyun) {
        // fren her zaman gazdan önce gelir ve önce durdurur; geri gitmek için durduktan sonra yeniden basmak gerekir
        if (i.fren && !frenOnce) geri = Math.abs(bus.hiz) < .4 || bus.hiz < 0; frenOnce = !!i.fren; if (!i.fren || bus.hiz > .4) geri = false;
        if (bus.engelli === 2) bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 4 * dt);
        else if (i.gaz && !i.fren && bus.kapi) { bus.kapi = false; G.ses.kapi(false); G.yay('kapi', false); }
        if (bus.engelli === 2);
        else if (i.fren) bus.hiz = geri && !bus.kapi ? Math.max(-4, bus.hiz - 3.5 * dt) : Math.sign(bus.hiz) * Math.max(0, Math.abs(bus.hiz) - fren * dt);
        else if (i.gaz) bus.hiz += (bus.hiz < 0 ? fren : ivme * (1 - Math.max(0, bus.hiz) / azami * .75)) * dt;
        else bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 1.8 * dt);
        if (bus.hiz > azami) bus.hiz = Math.max(azami, bus.hiz - 6 * dt);
        const hedef = (i.sol - i.sag) * (.62 - .4 * Math.min(1, Math.abs(bus.hiz) / azami));
        const h2 = hedef + (bus.engelli === 2 ? 0 : bus.yardim); bus.dir += (h2 - bus.dir) * Math.min(1, dt * 7);
        bus.yon += bus.hiz * Math.tan(bus.dir) / 3.9 * dt;
        { let k = bus.yon - bus.gidis; k -= Math.round(k / PI / 2) * PI * 2; bus.gidis = tut > .97 || Math.abs(bus.hiz) < 2 || Math.abs(k) > .8 ? bus.yon : bus.yon - k * Math.exp(-dt * (2 + 24 * tut * tut)); }        // kaygan yolda burun döner, araç biraz geriden gelir
        const f = { x: Math.sin(bus.gidis), z: Math.cos(bus.gidis) }, yol = bus.hiz * dt; bus.poz.x += f.x * yol; bus.poz.z += f.z * yol; G.durum.metre += Math.abs(yol);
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
      aci += bus.hiz * dt / M.r; M.teker.forEach((t, k) => { t.children[0].rotation.x = aci; if (k < 2) t.rotation.y = bus.dir; });
      M.kapiAc(bus.kapi ? 1 : 0, dt * 8); M.bosluk.material.emissiveIntensity = .12 + D.gece * .7; R.icMat.emissiveIntensity = .15 + D.gece * 1.4; neon.material.opacity = .25 + D.gece * .75;
      M.stop.emissiveIntensity = i.fren && oyun ? 5 : D.gece * 1.1; lamba.intensity = Math.max(D.gece, D.yagmur * .5, D.karYagis * .4) * 5; isikKoy(bus.sahneIsik);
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
    if (K.ic) {             // en arka koltuktan bütün salon ve yol
      g.updateMatrixWorld(); kamera.position.copy(g.localToWorld(hedef.set(-.2, 2.02, -2.5))); kamera.lookAt(g.localToWorld(bak.set(-.14, 1.3, 3))); ilk = true; if (kamera.fov !== K.acik) { kamera.fov = K.acik; kamera.updateProjectionMatrix(); } return;
    }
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
