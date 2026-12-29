/* Minibüs: model, sürüş, çarpışma, kırmızı ışık cezası, kamera. */
{
  const { T, sahne, kamera, mat, kutu, yazi, engeller, duraklar, kenarlar } = G.dunya, A = G.ayar;
  const g = new T.Group(); sahne.add(g);
  const krem = mat(0xfff3d9), serit = mat(0x1593a5), cam = mat(0x27414b), koyu = mat(0x22282c);
  const p = (...a) => { const k = kutu(...a, g); k.castShadow = true; return k; };
  // yerel eksen: +z ileri, -x sağ (kapı tarafı)
  p(2.2, 1, 6, krem, 0, .95, 0); p(2.24, .3, 6.04, serit, 0, 1.15, 0);
  p(2.1, 1.05, 5.1, cam, 0, 1.95, -.35); p(2.2, .22, 5.5, krem, 0, 2.55, -.3);
  for (const z of [-2.85, -1.55, -.2, 1.1]) p(2.16, 1.05, .16, krem, 0, 1.95, z);
  const on = p(2, 1.15, .1, cam, 0, 1.93, 2.4); on.rotation.x = -.38;
  p(1.7, .1, 4.6, krem, 0, 2.7, -.3); p(2.26, .28, .3, koyu, 0, .55, 2.95); p(2.26, .28, .3, koyu, 0, .55, -2.95);
  const far = new T.MeshBasicMaterial({ color: 0xfff6d0 }), stop = new T.MeshBasicMaterial({ color: 0x7a1810 });
  for (const s of [-.8, .8]) { p(.36, .28, .08, far, s, 1, 3.02); p(.24, .4, .08, stop, s, 1.05, -3.02); p(.12, .34, .22, koyu, s * 1.55, 1.9, 2.3); }
  const tb = (w, h, s, x, y, z, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: yazi(s, '#ffc93c', '#0d3b45') })); m.position.set(x, y, z); m.rotation.y = r; g.add(m); };
  tb(1.9, .36, 'MEYDAN – SAHİL', 0, 2.72, 2.45, 0); tb(1.9, .34, 'HATALIYSAM KORNA ÇAL', 0, 1.36, -3.04, Math.PI);
  p(.05, 1.8, 1.1, koyu, -1.1, 1.4, .72);                         // kapı boşluğu
  const kapi = new T.Group(); kapi.position.set(-1.13, 1.4, .72); g.add(kapi);
  kutu(.08, 1.8, 1.05, krem, 0, 0, 0, kapi); kutu(.1, .85, .75, cam, 0, .38, 0, kapi); kutu(.1, .3, 1.06, serit, 0, -.25, 0, kapi);
  const tekerGeo = new T.CylinderGeometry(.44, .44, .3, 14); tekerGeo.rotateZ(Math.PI / 2);
  const teker = [[-.98, 1.95], [.98, 1.95], [-.98, -1.95], [.98, -1.95]].map(([x, z]) => {
    const y = new T.Group(); y.position.set(x, .44, z); const m = new T.Mesh(tekerGeo, koyu); y.add(m); kutu(.32, .4, .12, krem, 0, 0, 0, m); g.add(y); return y;
  });
  const lamba = new T.SpotLight(0xffe9b0, 0, 45, .55, .6, 1); lamba.position.set(0, 1.4, 3); lamba.target.position.set(0, 0, 16); g.add(lamba, lamba.target);

  const bus = G.bus = { poz: g.position, yon: 0, hiz: 0, dir: 0, kapi: false, kamera: 0, kazaBekle: 0, girdi: { gaz: 0, fren: 0, sol: 0, sag: 0 }, grup: g };
  bus.ileri = () => ({ x: Math.sin(bus.yon), z: Math.cos(bus.yon) });
  bus.kapiYeri = () => { const f = bus.ileri(); return { x: bus.poz.x + f.x * .72 - f.z * 1.6, z: bus.poz.z + f.z * .72 + f.x * 1.6 }; };
  bus.kapiDegistir = () => {
    if (!bus.kapi && Math.abs(bus.hiz) > .8) { G.yay('ipucu', 'Kapı için önce dur'); return; }
    bus.kapi = !bus.kapi; G.ses.kapi(); G.yay('kapi', bus.kapi);
  };
  bus.yerles = () => {     // günün başında ilk durağın gerisinde
    const d = duraklar[0]; bus.poz.set(d.x - d.dx * 22 - d.sx * .7, 0, d.z - d.dz * 22 - d.sz * .7);
    bus.yon = Math.atan2(d.dx, d.dz); bus.hiz = bus.dir = 0; bus.kapi = false; sonIsik = null;
  };
  let sonIsik = null, aci = 0;

  function carp(nx, nz, guc) {
    const f = bus.ileri(), v = Math.abs(bus.hiz * (f.x * nx + f.z * nz));
    if (v > 1) bus.hiz *= v > 4 ? .25 : .7;
    if (v > 4 && bus.kazaBekle <= 0) {
      bus.kazaBekle = 1.5; G.durum.hasar += A.cezaKaza; G.memnun(-4); G.ses.kaza(); G.yay('kaza', v);
      G.yay('soz', { m: `Kaporta gitti: −${A.cezaKaza} ₺`, t: 'kotu' }); if (G.yolcu.icerde.length) G.yay('soz', { m: G.soz('kaza') });
    }
  }
  function daire(cx, cz, r) {        // minibüsün ön ve arka dairesini engellerden it
    for (const e of engeller) {
      const qx = G.sinir(cx, e.x0, e.x1), qz = G.sinir(cz, e.z0, e.z1); let dx = cx - qx, dz = cz - qz, u = Math.hypot(dx, dz);
      if (u >= r) continue;
      if (u < 1e-4) { // merkez içeride: en yakın kenardan çıkar
        const k = [[cx - e.x0, -1, 0], [e.x1 - cx, 1, 0], [cz - e.z0, 0, -1], [e.z1 - cz, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        bus.poz.x += k[1] * (k[0] + r); bus.poz.z += k[2] * (k[0] + r); carp(k[1], k[2]); return;
      }
      dx /= u; dz /= u; bus.poz.x += dx * (r - u); bus.poz.z += dz * (r - u); cx += dx * (r - u); cz += dz * (r - u); carp(dx, dz);
    }
  }
  function isikBak(f) {
    const eks = Math.abs(f.x) > Math.abs(f.z) ? 0 : 1, y = Math.sign(eks ? f.z : f.x);
    for (const l of G.dunya.isiklar) {
      const boy = (eks ? bus.poz.z - l.z : bus.poz.x - l.x) * y, yan = Math.abs(eks ? bus.poz.x - l.x : bus.poz.z - l.z);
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
        if (i.gaz && bus.kapi) { bus.kapi = false; G.ses.kapi(); G.yay('kapi', false); }
        if (i.gaz) bus.hiz += (bus.hiz < 0 ? A.fren : ivme * (1 - Math.max(0, bus.hiz) / azami * .75)) * dt;
        else if (i.fren) bus.hiz = bus.hiz > .3 ? Math.max(0, bus.hiz - A.fren * dt) : bus.kapi ? 0 : Math.max(-4, bus.hiz - 3 * dt);
        else bus.hiz -= Math.sign(bus.hiz) * Math.min(Math.abs(bus.hiz), 1.8 * dt);
        bus.hiz = Math.min(bus.hiz, azami);
        const hedef = (i.sol - i.sag) * (.62 - .4 * Math.min(1, Math.abs(bus.hiz) / azami));
        bus.dir += (hedef - bus.dir) * Math.min(1, dt * 7);
        bus.yon += bus.hiz * Math.tan(bus.dir) / 3.9 * dt;
        const f = bus.ileri(), yol = bus.hiz * dt; bus.poz.x += f.x * yol; bus.poz.z += f.z * yol; G.durum.metre += Math.abs(yol);
        bus.kazaBekle -= dt;
        for (const s of [1.9, -1.9]) daire(bus.poz.x + f.x * s, bus.poz.z + f.z * s, 1.15);
        for (const a of G.trafik.arabalar) for (const s of [1.9, 0, -1.9]) {
          const dx = bus.poz.x + f.x * s - a.x, dz = bus.poz.z + f.z * s - a.z, u = Math.hypot(dx, dz);
          if (u < 2.3 && u > .01) { bus.poz.x += dx / u * (2.3 - u); bus.poz.z += dz / u * (2.3 - u); a.bekle = 1.5; carp(dx / u, dz / u); }
        }
        isikBak(f);
      }
      g.rotation.y = bus.yon; g.rotation.z = -bus.dir * bus.hiz * .008;
      aci += bus.hiz * dt / .44; teker.forEach((t, k) => { t.children[0].rotation.x = aci; if (k < 2) t.rotation.y = bus.dir; });
      kapi.position.z += ((bus.kapi ? -.38 : .72) - kapi.position.z) * Math.min(1, dt * 8); kapi.position.x = kapi.position.z < .68 ? -1.2 : -1.13;
      stop.color.set(i.fren && oyun ? 0xff2a18 : 0x7a1810); lamba.intensity = G.dunya.gece * 1.6;
      kameraGuncelle(dt);
    }
  });

  const hedef = new T.Vector3(), bak = new T.Vector3(); let menuAci = .6, ilk = true;
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
  bus.kameraSifirla = () => { ilk = true; };
  function kameraGuncelle(dt) {
    const f = bus.ileri(), b = bus.poz, dik = innerHeight > innerWidth;
    if (G.durum.mod === 'menu' || G.durum.mod === 'sonuc') {
      if (!sakin) menuAci += dt * .07;
      const s = innerWidth > 900 ? 3.2 : 0, cx = Math.sin(menuAci), cz = Math.cos(menuAci);   // panonun yanında kalsın
      kamera.position.set(b.x + cx * 9.3, 3.4, b.z + Math.abs(cz) * 4 + 3);
      bak.set(b.x, 1.5, b.z); const v = bak.clone().sub(kamera.position).normalize(); bak.x += v.z * s; bak.z -= v.x * s;
      kamera.lookAt(bak); ilk = true; return;
    }
    if (bus.kamera === 1) {          // sürücü gözü
      kamera.position.set(b.x + f.x * 2.75 + f.z * .45, 2.05, b.z + f.z * 2.75 - f.x * .45);
      kamera.lookAt(b.x + f.x * 20, 1.4, b.z + f.z * 20); return;
    }
    const u = dik ? 10.5 : 9.5;
    hedef.set(b.x - f.x * u, dik ? 6 : 4.9, b.z - f.z * u);
    if (ilk) { kamera.position.copy(hedef); ilk = false; } else kamera.position.lerp(hedef, 1 - Math.exp(-dt * 5));
    kamera.lookAt(b.x + f.x * 5, 1.6, b.z + f.z * 5);
  }
}
