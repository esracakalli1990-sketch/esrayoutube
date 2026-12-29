/* Dünya: sahne, ışık, yollar, binalar, duraklar, trafik ışıkları. */
{
  const T = THREE; T.ColorManagement.enabled = true;
  const { n, ara, yol } = G.ayar.izgara, SON = (n - 1) * ara;
  const sahne = new T.Scene();
  const cizici = new T.WebGLRenderer({ canvas: document.getElementById('sahne'), antialias: true });
  cizici.outputEncoding = T.sRGBEncoding;
  cizici.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  cizici.shadowMap.enabled = true;
  const kamera = new T.PerspectiveCamera(60, 1, .1, 700);
  sahne.fog = new T.Fog(0x9fd8e4, 110, 380);
  sahne.background = new T.Color(0x9fd8e4);

  const gok = new T.HemisphereLight(0xffffff, 0x9a8a6a, .65); sahne.add(gok);
  const gunes = new T.DirectionalLight(0xfff0d0, .9);
  gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.bias = -.001; gunes.shadow.normalBias = .1;
  Object.assign(gunes.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 220 });
  sahne.add(gunes, gunes.target);

  const mat = (c, e = {}) => new T.MeshLambertMaterial({ color: c, ...e });
  const kutuGeo = new T.BoxGeometry(1, 1, 1);
  const kutu = (w, h, d, m, x = 0, y = 0, z = 0, ust = sahne) => {
    const k = new T.Mesh(kutuGeo, m); k.scale.set(w, h, d); k.position.set(x, y, z); ust.add(k); return k;
  };
  const tuval = (w, h, ciz) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  };
  const yazi = (s, zemin, renk, w = 512, h = 96) => tuval(w, h, (x) => {
    x.fillStyle = zemin; x.fillRect(0, 0, w, h); x.fillStyle = renk; x.textAlign = 'center'; x.textBaseline = 'middle';
    let b = h * .72; do x.font = `800 ${b}px "Baloo 2",Arial,sans-serif`; while (x.measureText(s).width > w * .92 && (b -= 4) > 10);
    x.fillText(s, w / 2, h * .55);
  });
  // Aynı şekilden çok sayıda çizmek için
  const coklu = (geo, m, liste, golge = true) => {
    const i = new T.InstancedMesh(geo, m, liste.length), o = new T.Object3D(), r = new T.Color();
    liste.forEach((l, k) => {
      o.position.set(l.x, l.y, l.z); o.rotation.set(0, l.r || 0, 0); o.scale.set(l.w || 1, l.h || 1, l.d || l.w || 1);
      o.updateMatrix(); i.setMatrixAt(k, o.matrix); if (l.c) i.setColorAt(k, r.set(l.c));
    });
    i.castShadow = golge; i.receiveShadow = true; i.frustumCulled = false; sahne.add(i); return i;
  };

  const engeller = [];
  const D = G.dunya = { T, sahne, cizici, kamera, mat, kutu, kutuGeo, yazi, coklu, engeller, SON, isiklar: [], duraklar: [], geceMat: [] };
  D.nokta = ([i, j]) => ({ x: i * ara, z: j * ara });

  /* --- zemin ve yollar --- */
  const zemin = kutu(900, 1, 900, mat(0x9dbb6a), SON / 2, -.62, SON / 2); zemin.receiveShadow = true;
  const deniz = kutu(900, 1, 500, mat(0x2aa5b8), SON / 2, -.5, SON + 274);
  const kum = kutu(900, 1, 14, mat(0xe9d3a0), SON / 2, -.45, SON + 18);
  const asfalt = mat(0x5a5e66), kaldirim = mat(0xcfc4b0), beyaz = new T.MeshBasicMaterial({ color: 0xe8e4da });
  kutu(SON + 2 * yol, .1, SON + 2 * yol, asfalt, SON / 2, -.06, SON / 2).receiveShadow = true;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++)
    kutu(ara - 2 * yol, .16, ara - 2 * yol, kaldirim, (i + .5) * ara, .06, (j + .5) * ara).receiveShadow = true;
  for (const [w, d, x, z] of [[SON + 22, 5, SON / 2, -yol - 2.5], [SON + 22, 5, SON / 2, SON + yol + 2.5], [5, SON + 12, -yol - 2.5, SON / 2], [5, SON + 12, SON + yol + 2.5, SON / 2]])
    kutu(w, .16, d, kaldirim, x, .06, z).receiveShadow = true;

  const cizgi = [], zebra = [];
  for (let k = 0; k < n; k++) for (let i = 0; i < n - 1; i++) {
    for (let s = 14; s < ara - 12; s += 6) {
      cizgi.push({ x: i * ara + s, y: .01, z: k * ara, w: 2.6, h: .02, d: .18 }, { x: k * ara, y: .01, z: i * ara + s, w: .18, h: .02, d: 2.6 });
    }
    for (const u of [8.5, ara - 8.5]) for (let q = -5; q <= 5; q += 1.25)
      zebra.push({ x: i * ara + u, y: .01, z: k * ara + q, w: 2.2, h: .02, d: .6 }, { x: k * ara + q, y: .01, z: i * ara + u, w: .6, h: .02, d: 2.2 });
  }
  coklu(kutuGeo, beyaz, cizgi, false); coklu(kutuGeo, beyaz, zebra, false);

  /* --- hat: yere sarı oklar, duraklar --- */
  const H = G.ayar.hat, okSekil = new T.Shape([[0, 1.1], [.9, 0], [.9, -.6], [0, .5], [-.9, -.6], [-.9, 0]].map(p => new T.Vector2(...p)));
  const okGeo = new T.ShapeGeometry(okSekil); okGeo.rotateX(Math.PI / 2);   // ucu +z yönünde
  const oklar = [];
  D.kenarlar = H.map((a, k) => {
    const p = D.nokta(a), q = D.nokta(H[(k + 1) % H.length]), dx = Math.sign(q.x - p.x), dz = Math.sign(q.z - p.z);
    for (let s = 18; s < ara - 14; s += 12) oklar.push({ x: p.x + dx * s - dz * 3, y: .03, z: p.z + dz * s + dx * 3, r: Math.atan2(dx, dz) });
    return { p, q, dx, dz };
  });
  coklu(okGeo, new T.MeshBasicMaterial({ color: 0xffc93c, side: T.DoubleSide }), oklar, false);

  const cam = mat(0xaee3ea, { transparent: true, opacity: .5 }), direk = mat(0x0d3b45);
  G.ayar.duraklar.forEach((d, no) => {
    const { p, dx, dz } = D.kenarlar[d.kenar], sx = -dz, sz = dx, y = Math.atan2(dx, dz);
    const mx = p.x + dx * ara / 2, mz = p.z + dz * ara / 2;
    const g = new T.Group(); g.position.set(mx + sx * 8.4, .14, mz + sz * 8.4); g.rotation.y = y; sahne.add(g);
    // yerel: +z gidiş yönü, -x sağ taraf (kaldırım içi)
    kutu(.08, 2.2, 5, cam, -.9, 1.3, 0, g); kutu(2.2, .15, 5.6, mat(0xe8452c), -.1, 2.55, 0, g).castShadow = true;
    kutu(.12, 2.5, .12, direk, .7, 1.25, 2.4, g); kutu(.12, 2.5, .12, direk, .7, 1.25, -2.4, g);
    kutu(.5, .12, 3.6, mat(0xb07a45), -.5, .55, 0, g);
    const lev = new T.Mesh(new T.PlaneGeometry(4.6, .85), new T.MeshBasicMaterial({ map: yazi(d.ad, '#0d3b45', '#ffc93c'), side: T.DoubleSide }));
    lev.position.set(-.1, 3.1, -2.8); lev.rotation.y = Math.PI; g.add(lev);
    const cep = kutu(4.4, .02, 13, new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: .35 }), mx + sx * 3.7, .02, mz + sz * 3.7); cep.rotation.y = y;
    D.duraklar.push({ no, ad: d.ad, x: mx + sx * 3.7, z: mz + sz * 3.7, dx, dz, sx, sz, cep });
  });

  /* --- binalar --- */
  const pencere = isik => tuval(128, 128, x => {
    x.fillStyle = isik ? '#000' : '#fff'; x.fillRect(0, 0, 128, 128);
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      if (!isik) { x.fillStyle = '#d8d0c4'; x.fillRect(a * 64 + 13, b * 64 + 11, 38, 44); }
      x.fillStyle = isik ? (a ^ b ? '#ffd27a' : '#1a1205') : '#54707c'; x.fillRect(a * 64 + 17, b * 64 + 14, 30, 36);
      if (!isik) { x.fillStyle = '#fff'; x.fillRect(a * 64 + 31, b * 64 + 14, 2, 36); }
    }
  });
  const pg = pencere(false), pi = pencere(true);
  for (const t of [pg, pi]) t.wrapS = t.wrapT = T.RepeatWrapping;
  const duvar = [0xf2dfb8, 0xe9b08a, 0xbfd9cf, 0xf0c667, 0xd98d7a, 0xe8e2d6, 0xa9c4d8].map(c => {
    const m = mat(c, { map: pg, emissiveMap: pi, emissive: 0xffffff, emissiveIntensity: 0 }); D.geceMat.push(m); return m;
  });
  const duz = mat(0xcbbfa9), tente = [0xe8452c, 0x1593a5, 0xffc93c, 0x3d8b4f].map(c => mat(c));
  const tabela = G.ayar.dukkanlar.map((s, k) => new T.MeshBasicMaterial({ map: yazi(s, ['#e8452c', '#0d3b45', '#1b6e4b', '#7a2e5d'][k % 4], '#fff3d9') }));
  const vitrin = mat(0x2d4650, { emissive: 0xffc46b, emissiveIntensity: 0 }); D.geceMat.push(vitrin);
  const catilar = []; let dk = 0;
  const engel = (x, z, w, d) => engeller.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  // nx,nz: binanın yola bakan yönü
  function bina(x, z, w, d, kat, nx, nz) {
    const h = 3.8 + kat * 3.2, geo = new T.BoxGeometry(w, h - 3.8, d), uv = geo.attributes.uv;
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v, en = f < 2 ? d : w;
      uv.setXY(i, uv.getX(i) * Math.round(en / 3.2) / 2, uv.getY(i) * kat / 2);
    }
    const m = G.sec(duvar), g = new T.Mesh(geo, [m, m, duz, duz, m, m]);
    g.position.set(x, 3.8 + (h - 3.8) / 2, z); g.castShadow = g.receiveShadow = true; sahne.add(g);
    kutu(w, 3.8, d, duz, x, 1.9, z).castShadow = true;
    if (Math.random() < .7) catilar.push({ x, y: h + 1, z, w: w + .8, h: 2, d: d + .8 });
    else kutu(w * .3, 1.6, d * .3, duz, x, h + .8, z);
    const en = nx ? d : w, t = new T.Group();
    t.position.set(x + nx * (w / 2 + .04), 0, z + nz * (d / 2 + .04)); t.rotation.y = Math.atan2(nx, nz); sahne.add(t);
    const vit = new T.Mesh(new T.PlaneGeometry(en * .8, 2.3), vitrin); vit.position.y = 1.35; t.add(vit);
    const tb = new T.Mesh(new T.PlaneGeometry(Math.min(en * .8, 7), 1.1), tabela[dk++ % tabela.length]); tb.position.set(0, 3.3, .05); t.add(tb);
    const te = kutu(en * .84, .1, 1.5, G.sec(tente), 0, 2.55, .7, t); te.rotation.x = .3; te.castShadow = true;
    engel(x, z, w, d);
  }
  const agaclar = [], agac = (x, z) => agaclar.push({ x, z, b: G.rast(.8, 1.3) });
  const kat = () => 1 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) {
    const x0 = i * ara, z0 = j * ara, cx = x0 + ara / 2, cz = z0 + ara / 2;
    if (i === 1 && j === 1) {                       // park
      kutu(58, .1, 58, mat(0x7fae4e), cx, .16, cz).receiveShadow = true;
      kutu(58, .1, 4, mat(0xd9c08a), cx, .18, cz); kutu(4, .1, 58, mat(0xd9c08a), cx, .18, cz);
      const hv = new T.Mesh(new T.CylinderGeometry(5, 5.4, .9, 20), kaldirim); hv.position.set(cx, .5, cz); sahne.add(hv);
      const su = new T.Mesh(new T.CylinderGeometry(4.4, 4.4, .1, 20), mat(0x37b6c9)); su.position.set(cx, .97, cz); sahne.add(su);
      engel(cx, cz, 9, 9);
      for (let a = 0; a < 42; a++) { const x = G.rast(-27, 27), z = G.rast(-27, 27); if (Math.abs(x) > 4 && Math.abs(z) > 4 && Math.hypot(x, z) > 9) agac(cx + x, cz + z); }
      continue;
    }
    if (i === 0 && j === 0) {                       // cami ve avlusu
      kutu(56, .1, 56, mat(0xe2d6bd), cx, .16, cz).receiveShadow = true;
      const tas = mat(0xf1e8d4), kur = mat(0x5f8f94);
      kutu(24, 10, 24, tas, cx, 5, cz).castShadow = true;
      const yarim = (r, x, y, z) => { const k = new T.Mesh(new T.SphereGeometry(r, 24, 12, 0, 7, 0, Math.PI / 2), kur); k.position.set(x, y, z); k.castShadow = true; sahne.add(k); };
      yarim(10, cx, 10, cz); for (const a of [-9, 9]) for (const b of [-9, 9]) yarim(3, cx + a, 10, cz + b);
      for (const a of [-15, 15]) {
        const s = new T.Mesh(new T.CylinderGeometry(1.1, 1.3, 26, 12), tas), u = new T.Mesh(new T.ConeGeometry(1.4, 6, 12), kur), c = new T.Mesh(new T.CylinderGeometry(1.9, 1.5, .9, 12), tas);
        s.position.set(cx + a, 13, cz - 12); u.position.set(cx + a, 29, cz - 12); c.position.set(cx + a, 20, cz - 12); s.castShadow = true; sahne.add(s, u, c);
      }
      engel(cx, cz, 32, 26);
      for (let a = -24; a <= 24; a += 8) { agac(cx + a, cz - 24); agac(cx + a, cz + 24); if (Math.abs(a) < 20) { agac(cx - 24, cz + a); agac(cx + 24, cz + a); } }
      continue;
    }
    for (let k = 0; k < 4; k++) {
      const u = 17.6 + k * 15, w = 14.2;
      bina(x0 + u, z0 + 17, w, 12, kat(), 0, -1); bina(x0 + u, z0 + ara - 17, w, 12, kat(), 0, 1);
      if (k === 1 || k === 2) { bina(x0 + 17, z0 + u, 12, w, kat(), -1, 0); bina(x0 + ara - 17, z0 + u, 12, w, kat(), 1, 0); }
    }
    for (let a = 0; a < 5; a++) agac(cx + G.rast(-13, 13), cz + G.rast(-13, 13));
  }
  // dış çeper: üç yanı binalar, güneyi deniz
  for (let u = 0; u <= SON; u += 16) {
    bina(u, -yol - 12, 14.5, 12, kat() + 1, 0, 1);
    bina(-yol - 12, u, 12, 14.5, kat() + 1, 1, 0); bina(SON + yol + 12, u, 12, 14.5, kat() + 1, -1, 0);
  }
  for (let u = -10; u <= SON + 10; u += 10) { agac(u, SON + yol + 4); }
  engel(SON / 2, -30, 400, 48); engel(-30, SON / 2, 48, 400); engel(SON + 30, SON / 2, 48, 400); engel(SON / 2, SON + yol + 24, 400, 38);

  // tekneler ve tepeler
  for (const [x, z] of [[40, 300], [130, 330], [210, 305]]) {
    const g = new T.Group(); g.position.set(x, .2, z); g.rotation.y = G.rast(0, 6); sahne.add(g);
    kutu(3, 1.4, 8, mat(0xf5f1e6), 0, .5, 0, g); kutu(2, 1.5, 3, mat(0x1593a5), 0, 1.8, -.8, g);
  }
  for (let a = 0; a < 14; a++) {
    const t = new T.Mesh(new T.ConeGeometry(G.rast(50, 85), G.rast(35, 70), 7), mat(0x7fa36a, { flatShading: true }));
    const ac = Math.PI + a / 13 * Math.PI; t.position.set(SON / 2 + Math.cos(ac) * 260, 0, SON / 2 + 30 + Math.sin(ac) * 260); sahne.add(t);
  }
  const cati = new T.ConeGeometry(Math.SQRT1_2, 1, 4); cati.rotateY(Math.PI / 4);
  coklu(cati, mat(0xb5482f, { flatShading: true }), catilar);
  // kaldırım ağaçları (durak önleri boş kalsın diye kenarların ortasından uzak)
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < n; k++) for (const s of [15, 65]) {
    if (k) { agac(i * ara + s, k * ara - 7.6); agac(k * ara - 7.6, i * ara + s); }
    if (k < n - 1) { agac(i * ara + s, k * ara + 7.6); agac(k * ara + 7.6, i * ara + s); }
  }
  coklu(new T.CylinderGeometry(.16, .22, 2.4, 6), mat(0x7a5233), agaclar.map(a => ({ x: a.x, y: 1.2, z: a.z })));
  coklu(new T.IcosahedronGeometry(1.5, 0), mat(0xffffff, { flatShading: true }), agaclar.map(a => ({ x: a.x, y: 3 + a.b * .5, z: a.z, w: a.b, h: a.b * 1.25, r: a.b * 9, c: G.sec([0x5d9440, 0x74a84a, 0x4b8445]) })));

  /* --- trafik ışıkları --- */
  const top = new T.SphereGeometry(.24, 10, 8), SURE = 9, SARI = 1.6;
  G.ayar.isikli.forEach((k, no) => {
    const p = D.nokta(k), i = { x: p.x, z: p.z, i: k[0], j: k[1], faz: no * 3.1, renk: ['', ''], m: [] };
    for (const e of [0, 1]) i.m[e] = [0xff3020, 0xffc020, 0x30e060].map(c => new T.MeshBasicMaterial({ color: c }));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      // dx,dz yönünde gelen araç için direk; gelen yol yoksa koyma
      const a = k[0] - dx, b = k[1] - dz; if (a < 0 || b < 0 || a >= n || b >= n) continue;
      const g = new T.Group(); g.position.set(p.x - dx * 7.4 - dz * 6.8, 0, p.z - dz * 7.4 + dx * 6.8); g.rotation.y = Math.atan2(-dx, -dz); sahne.add(g);
      kutu(.16, 4.4, .16, direk, 0, 2.2, 0, g); kutu(.7, 1.9, .4, direk, 0, 4.4, 0, g);
      i.m[dx ? 0 : 1].forEach((m, s) => { const l = new T.Mesh(top, m); l.position.set(0, 5 - s * .58, .24); g.add(l); });
    }
    D.isiklar.push(i);
  });
  D.isikBul = (i, j) => D.isiklar.find(l => l.i === i && l.j === j);

  /* --- gün ışığı --- */
  const gokler = [[7, 0xf7c9a0, .55, .7], [9, 0x9fd8e4, .7, .95], [16, 0x9fd8e4, .7, .95], [18.3, 0xf29b6b, .55, .65], [19.6, 0x5a4f7c, .42, .25], [21, 0x1d2b4a, .36, .12]];
  const r1 = new T.Color(), r2 = new T.Color();
  let sayac = 0;
  G.sistem({ guncelle(dt) {
    sayac += dt;
    for (const l of D.isiklar) {
      const t = (sayac + l.faz) % (2 * SURE);
      for (const e of [0, 1]) {
        const u = (t + e * SURE) % (2 * SURE), r = u < SURE - SARI - .8 ? 'yesil' : u < SURE - .8 ? 'sari' : 'kirmizi';
        if (l.renk[e] !== r) { l.renk[e] = r; ['kirmizi', 'sari', 'yesil'].forEach((q, s) => l.m[e][s].color.set(q === r ? [0xff3020, 0xffc020, 0x30e060][s] : [0x401510, 0x403010, 0x104020][s])); }
      }
    }
    const s = G.saat(); let k = 0; while (k < gokler.length - 2 && s > gokler[k + 1][0]) k++;
    const a = gokler[k], b = gokler[k + 1], o = G.sinir((s - a[0]) / (b[0] - a[0]), 0, 1);
    sahne.background.copy(r1.set(a[1]).lerp(r2.set(b[1]), o)); sahne.fog.color.copy(sahne.background);
    gok.intensity = a[2] + (b[2] - a[2]) * o; gunes.intensity = a[3] + (b[3] - a[3]) * o;
    D.gece = G.sinir((s - 17.8) / 1.6, 0, 1);
    for (const m of D.geceMat) m.emissiveIntensity = D.gece * .85;
    const p = G.bus.poz; gunes.target.position.set(p.x, 0, p.z); gunes.position.set(p.x + 40, 75, p.z - 35);
    const sk = G.yolcu.siradaki;
    D.duraklar.forEach(d => d.cep.material.opacity = d.no === sk ? .45 + Math.sin(sayac * 4) * .2 : .22);
  } });
}
