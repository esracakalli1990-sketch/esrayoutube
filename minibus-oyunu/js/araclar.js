/* Araç ve insan modelleri. Hepsi kodla üretilir; dosya yok, telif yok. */
{
  const D = G.dunya, { T, Yigin, malzeme } = D, PI = Math.PI;
  const A = D.arac = {};
  A.boya = (renk, oz = {}) => { const m = malzeme({ roughness: .3, metalness: .25, envMapIntensity: 1.25, ...oz }); m.color.set(renk); return m; };
  A.cam = new T.MeshStandardMaterial({ color: 0x0a0f12, roughness: .04, metalness: .35, envMapIntensity: 1.5 });
  A.parca = malzeme({ roughness: .5, metalness: .15 });

  // köşeleri yuvarlatılmış çokgen: [z, y, yarıçap]
  const yuvarla = nok => {
    const s = []; nok.forEach((p, i) => {
      const r = p[2] || 0; if (!r) { s.push(new T.Vector2(p[0], p[1])); return; }
      const a = nok[(i + nok.length - 1) % nok.length], b = nok[(i + 1) % nok.length], yon = q => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y), k = Math.min(r, l * .48) / l; return [p[0] + x * k, p[1] + y * k]; }, u = yon(a), v = yon(b);
      for (let k = 0; k <= 5; k++) { const t = k / 5, e = 1 - t; s.push(new T.Vector2(e * e * u[0] + 2 * e * t * p[0] + t * t * v[0], e * e * u[1] + 2 * e * t * p[1] + t * t * v[1])); }
    }); return s;
  };
  const kemer = (z, r, y) => { const s = [], a0 = Math.asin((y - .33) / r); for (let k = 0; k <= 12; k++) { const a = PI - a0 - (PI - 2 * a0) * k / 12; s.push([z + Math.cos(a) * r, .33 + Math.sin(a) * r]); } return s; };
  // yandan görünüşü genişliğe uzat; ust: üst kenarın daralma oranı
  A.uzat = (nok, W, bev = .1, ust = 1) => {
    const g = new T.ExtrudeGeometry(new T.Shape(yuvarla(nok)), { depth: W - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 4, steps: 1 }), p = g.attributes.position;
    const ys = nok.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 - (1 - ust) * (b - y0) / (y1 - y0); p.setXYZ(i, -(c - W / 2 + bev) * k, b, a); }
    return kirisik(g);
  };
  // 40 dereceden yumuşak kenarlarda normalleri birleştir: boyada düzgün yansıma
  function kirisik(g) {
    g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, h = new Map(), a = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join(), y = new Float32Array(p.count * 3), al = new Float32Array(p.count);
    for (let i = 0; i < p.count; i += 3) { const u = new T.Vector3().fromBufferAttribute(p, i), v = new T.Vector3().fromBufferAttribute(p, i + 1).sub(u), w = new T.Vector3().fromBufferAttribute(p, i + 2).sub(u); al[i] = al[i + 1] = al[i + 2] = v.cross(w).length(); }
    for (let i = 0; i < p.count; i++) { const k = a(i); h.has(k) ? h.get(k).push(i) : h.set(k, [i]); }
    for (const l of h.values()) for (const i of l) { let x = 0, q = 0, z = 0; for (const j of l) if (n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j) > .76) { x += n.getX(j) * al[j]; q += n.getY(j) * al[j]; z += n.getZ(j) * al[j]; } const u = Math.hypot(x, q, z) || 1; y.set([x / u, q / u, z / u], i * 3); }
    g.setAttribute('normal', new T.BufferAttribute(y, 3)); return g;
  }
  const yuvKutu = (w, h, r) => { const s = new T.Shape(yuvarla([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]])); return new T.ShapeGeometry(s); };
  A.panel = yuvKutu;
  const lst = new T.TorusGeometry(.235, .1, 7, 18).rotateY(PI / 2), jant = new T.CylinderGeometry(.21, .21, .16, 20).rotateZ(PI / 2), gob = new T.CylinderGeometry(.05, .05, .2, 10).rotateZ(PI / 2);
  A.teker = (Y, x, y, z, s = 1, w = 1, jr = 0x8d9295) => {
    const d = Math.sign(x); Y.geo(lst, 0x101112, x, y, z, 0, w * s * 1.05, s, s); Y.geo(jant, jr, x + d * .01, y, z, 0, w * s, s, s);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; Y.kutu(.03, .05 * s, .065 * s, 0x0e0f10, x + d * .075 * w * s, y + Math.cos(a) * .145 * s, z + Math.sin(a) * .145 * s, 0, a); } Y.geo(gob, 0xc6cacd, x, y, z, 0, w * s, s, s);
  };
  A.plaka = (s) => D.yazi(s, '#f4f4f0', '#111', 256, 56);

  /* --- trafik arabaları --- */
  const TIP = {
    sedan: { L: 2.18, tz: 1.32, w: 1.76, govde: [[2.14, .56, .1], [2.02, .76, .16], [1.02, .93, .2], [-1.5, .97, .2], [-2.08, .94, .1], [-2.17, .6, .1]], cam: [[1.12, .9], [.3, 1.4, .25], [-.75, 1.42, .3], [-1.62, .94]], tavan: [[.42, 1.36], [.22, 1.44, .2], [-.72, 1.46, .25], [-1.02, 1.36]], orta: -.22 },
    hatch: { L: 1.98, tz: 1.24, w: 1.72, govde: [[1.95, .56, .1], [1.84, .78, .16], [1, .97, .2], [-1.75, 1.02, .2], [-1.96, .6, .1]], cam: [[1.1, .94], [.36, 1.46, .25], [-1.25, 1.47, .3], [-1.78, 1]], tavan: [[.48, 1.42], [.25, 1.5, .2], [-1.2, 1.52, .2], [-1.52, 1.42]], orta: -.3 },
    suv: { L: 2.15, tz: 1.34, w: 1.86, govde: [[2.12, .62, .1], [2.02, .96, .16], [1.05, 1.1, .2], [-1.95, 1.13, .16], [-2.14, .7, .1]], cam: [[1.14, 1.07], [.45, 1.6, .25], [-1.6, 1.62, .25], [-1.98, 1.1]], tavan: [[.56, 1.56], [.35, 1.65, .2], [-1.5, 1.68, .2], [-1.8, 1.56]], orta: -.35 },
    van: { L: 2.3, tz: 1.45, w: 1.88, govde: [[2.27, .62, .1], [2.17, .95, .16], [1.5, 1.14, .2], [-2.18, 1.14, .1], [-2.29, .7, .1]], cam: [[1.62, 1.1], [1, 1.78, .25], [.05, 1.8], [.05, 1.12]], tavan: [[1.12, 1.74], [.9, 1.86, .2], [-2.1, 1.9, .16], [-2.22, 1.1], [.02, 1.1], [.02, 1.74]], orta: 9 }
  };
  const isikMat = new T.MeshBasicMaterial({ map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true }), dz = new T.PlaneGeometry(1, 1);
  A.isikMat = isikMat; A.isik = (L, w, gen = 3.4) => { const Y = new Yigin(), uv = (i, u, v) => [u, v]; for (const s of [-1, 1]) { Y.geo(dz, 0xc0b090, s * w, .68, L + .06, 0, 1, 1, 1, 0, 0, 0, uv); Y.geo(dz, 0x7a0c05, s * w, .85, -L - .08, PI, .75, .75, 1, 0, 0, 0, uv); } Y.geo(dz, 0x9a8258, 0, .05, L + 5.5, 0, gen, 11, 1, -PI / 2, 0, 0, uv); Y.geo(dz, 0x5a0d06, 0, .05, -L - 1.4, 0, 3, 3.4, 1, -PI / 2, 0, 0, uv); return Y; };
  const plk = A.plaka('34 KRM 07'), plkMat = new T.MeshStandardMaterial({ map: plk, roughness: .5 });
  const geo = {}, gec = new T.Scene();
  for (const [ad, t] of Object.entries(TIP)) {
    const { L, tz, w } = t, B = new Yigin(), C = new Yigin(), P = new Yigin(), alt = .27;
    B.geo(A.uzat([[-L + .08, alt, .05], ...kemer(-tz, .4, alt), ...kemer(tz, .4, alt), [L - .08, alt, .05], ...t.govde], w, .13), 0xffffff);
    C.geo(A.uzat(t.cam, w - .1, .05, .8), 0xffffff); B.geo(A.uzat(t.tavan, w - .28, .07, ad === 'van' ? .96 : .97), 0xffffff);
    const [c0, c1] = t.cam, son = t.cam.at(-1), arka = t.cam.at(-2);
    const direk = (p, q, k = .09) => { const dy = q[1] - p[1], dZ = q[0] - p[0], l = Math.hypot(dy, dZ) * .93; for (const s of [-1, 1]) B.kutu(.05, l, k, 0xffffff, s * (w - .1) * .447, (p[1] + q[1]) / 2, (p[0] + q[0]) / 2, 0, Math.atan2(dZ, dy), s * .16); };
    direk([c0[0] - .04, c0[1]], [c1[0] - .02, c1[1]]); if (ad !== 'van') { direk([son[0] + .1, son[1]], [arka[0] - .02, arka[1]], .2); direk([t.orta, c0[1]], [t.orta - .03, c1[1]]); }
    P.kutu(w - .3, .24, L * 2 - .5, 0x0c0d0e, 0, .32, 0);
    for (const s of [-1, 1]) {
      for (const z of [-tz, tz]) A.teker(P, s * (w / 2 - .13), .33, z);
      P.kutu(.46, .17, .1, 0x101214, s * (w / 2 - .27), .69, L - .06, s * .12, -.2); P.kutu(.2, .12, .1, 0xffffff, s * (w / 2 - .36), .69, L - .045, s * .12, -.2, 0, 1); P.kutu(.13, .1, .1, 0xdfe6ea, s * (w / 2 - .17), .69, L - .055, s * .12, -.2, 0, .5); P.kutu(.04, .1, .3, 0xe8902a, s * (w / 2 - .02), .69, L - .28, 0, 0, 0, .2); { const y = t.L > 2.1 && t.L < 2.2 && t.w < 1.8 ? .82 : .9, W2 = ad === 'van' ? .13 : .36; P.kutu(W2 + .03, ad === 'van' ? .5 : .16, .07, 0x14090a, s * (w / 2 - W2 / 2 - .07), y, -L + .06); P.kutu(W2, ad === 'van' ? .3 : .085, .08, 0xb80e08, s * (w / 2 - W2 / 2 - .07), y + .02, -L + .05, 0, 0, 0, .7); P.kutu(W2 * .35, .035, .082, 0xe8e6e0, s * (w / 2 - W2 * .75 - .07), y - (ad === 'van' ? .19 : .05), -L + .05); P.kutu(.03, .12, .26, 0xa00c08, s * (w / 2 - .025), y + .02, -L + .2, 0, 0, 0, .4); } P.kutu(.2, .13, .1, 0x17191b, s * (w / 2 + .05), c0[1] + .08, c0[0] - .28);
      for (const z of [t.orta === 9 ? .45 : t.orta, c0[0] - .28, ad === 'van' ? -.6 : son[0] + .5]) P.kutu(.006, .52, .012, 0x050505, s * (w / 2 + .001), .66, z); for (const z of [t.orta === 9 ? .1 : t.orta - .22, t.orta === 9 ? .62 : t.orta + .22]) P.kutu(.02, .03, .15, 0x9da1a4, s * (w / 2 + .005), .84, z);
      P.kutu(.04, .1, tz * 2 - .84, 0x15171a, s * (w / 2 - .02), .32, 0);
    }
    P.kutu(w - .86, .15, .05, 0x111315, 0, .66, L - .03, 0, -.2); for (let k = 0; k < 3; k++) P.kutu(w - .88, .012, .02, 0x9da1a4, 0, .61 + k * .045, L + .005 - k * .01); P.kutu(w - .9, .02, .03, 0xc9cccd, 0, .75, -L + .03); P.kutu(w - .2, .02, .03, 0x0c0d0e, 0, .52, -L + .0); for (const s of [-1, 1]) P.kutu(.16, .06, .03, 0xfff4dc, s * (w / 2 - .35), .42, L - .01, 0, 0, 0, .4); P.kutu(w - .5, .1, .06, 0x141618, 0, .4, L - .05); P.kutu(w - .5, .12, .06, 0x141618, 0, .4, -L + .05);
    geo[ad] = { B: B.bitir(gec, A.parca).geometry, C: C.bitir(gec, A.parca).geometry, P: P.bitir(gec, A.parca).geometry, I: A.isik(L, w / 2 - .3).bitir(gec, isikMat).geometry, L };
  }
  const renkler = [0xb8bcc0, 0xe9e9e6, 0x17191c, 0x4c5156, 0x7a1412, 0x1c3557, 0x2f4a3a, 0x8c7a5e].map(c => A.boya(c, { metalness: .45 })), sari = A.boya(0xf2a900), beyaz = A.boya(0xe9e9e6); let no = 0;
  const pg = new T.PlaneGeometry(.52, .115), taksi = (() => { const Y = new Yigin(); Y.kutu(.5, .15, .16, 0xffe9a8, 0, 1.53, -.2, 0, 0, 0, .9); return Y.bitir(gec, A.parca).geometry; })();
  A.araba = () => { const k = no++, tx = k % 4 === 0, ad = tx ? 'sedan' : ['hatch', 'suv', 'van', 'sedan', 'hatch'][k % 5]; return A.arabaYap(ad, tx ? sari : ad === 'van' ? beyaz : renkler[k * 3 % renkler.length], tx); };
  A.arabaYap = (ad, b, tx) => {
    const q = geo[ad], g = new T.Group();
    for (const [ge, m] of [[q.B, b], [q.C, A.cam], [q.P, A.parca], ...(tx ? [[taksi, A.parca]] : [])]) { const x = new T.Mesh(ge, m); x.castShadow = ge !== q.C; x.receiveShadow = true; g.add(x); }
    for (const s of [-1, 1]) { const p = new T.Mesh(pg, plkMat); p.position.set(0, s > 0 ? .5 : .62, s * (q.L + .012)); p.rotation.y = s > 0 ? 0 : PI; g.add(p); }
    const i = g.isik = new T.Mesh(q.I, isikMat); i.renderOrder = 2; i.layers.enable(1); g.add(i); D.sahne.add(g); return g;
  };
  G.sistem({ guncelle() { const o = .12 + D.gece * .88; isikMat.opacity = o; isikMat.visible = D.gece > .04; } });

  /* --- insanlar --- */
  const kap = (r, l) => new T.CapsuleGeometry(r, l, 2, 8), kure = new T.SphereGeometry(1, 10, 7), insan = [];
  const UST = [0x2b3540, 0x6b2420, 0x3b4a35, 0x8a7a62, 0x1f2f4a, 0xb8b2a4, 0x4a3550, 0x9a5a2c], ALT = [0x1d2530, 0x2a2a2c, 0x3a3428, 0x26344a], TEN = [0xc98f6b, 0xb67a56, 0xd9a582], SAC = [0x15100c, 0x2c1c12, 0x6e6a66, 0x0f0d0c];
  for (let k = 0; k < 10; k++) {
    const g = new Yigin(), b = [new Yigin(), new Yigin()], u = UST[k % 8], a = ALT[k % 4], t = TEN[k % 3], s = SAC[k % 4], kadin = k % 2;
    g.geo(kap(.15, .34), u, 0, 1.2, 0, 0, 1.22, 1, .82); g.geo(kap(.145, .06), kadin ? u : a, 0, .95, 0, 0, 1.12, 1, .85); if (k % 3 === 0) g.kutu(.1, .34, .02, 0xdedad0, 0, 1.28, .122);
    for (const x of [-1, 1]) { g.geo(kap(.05, .46), u, x * .23, 1.17, .01, 0, 1, 1, 1, 0, x * .13); g.geo(kure, t, x * .27, .87, .03, 0, .045, .06, .04); }
    g.geo(kap(.05, .06), t, 0, 1.5, 0); g.geo(kure, t, 0, 1.635, .01, 0, .092, .12, .102); g.kutu(.024, .035, .03, t, 0, 1.63, .115);
    if (k === 3 || k === 7) { g.geo(kure, UST[(k + 5) % 8], 0, 1.65, -.012, 0, .112, .137, .115); g.geo(kap(.1, .05), UST[(k + 5) % 8], 0, 1.49, -.01, 0, 1.1, 1, 1); g.geo(kure, t, 0, 1.632, .036, 0, .083, .1, .088); }
    else { g.geo(kure, s, 0, 1.675, -.014, 0, .1, .1, .108); if (kadin) g.geo(kap(.075, .14), s, 0, 1.57, -.05, 0, 1.2, 1, .7); }
    if (k % 4 === 1) g.kutu(.1, .24, .26, 0x5a3520, .3, .92, 0); if (k % 4 === 2) g.geo(kap(.13, .16), 0x2c3a4c, 0, 1.24, -.17, 0, 1.1, 1, .6);
    for (const y of b) { y.geo(kap(.068, .7), a, 0, -.44, 0, 0, 1, 1, 1.05); y.kutu(.09, .07, .24, 0x15130f, 0, -.88, .04); }
    insan.push({ g: g.bitir(gec, A.parca).geometry, b: b[0].bitir(gec, A.parca).geometry });
  }
  // masada oturan insan: gövde aynı, bacaklar dizden bükük
  A.oturan = no => {
    const g = new T.Group(), Y = new Yigin(), a = ALT[no % 4]; for (const s of [-1, 1]) { Y.geo(kap(.07, .3), a, s * .09, .93, .2, 0, 1, 1, 1, 1.5); Y.geo(kap(.06, .36), a, s * .09, .69, .42); Y.kutu(.09, .07, .24, 0x15130f, s * .09, .47, .47); }
    const m = [new T.Mesh(insan[no].g, kumas), Y.bitir(g, kumas)]; g.add(m[0]); for (const x of m) { x.position.y = -.4; x.castShadow = true; } const k = new T.Group(); k.add(g); D.sahne.add(k); return k;
  };
  const kumas = malzeme({ roughness: .9, envMapIntensity: .7 });
  // kişinin sesi görünüşüne uyar (replikler.js'teki kişi numarası)
  const SES = [0, 5, 2, 6, 7, 4, 3, 6, 1, 5];
  A.insan = (no = Math.floor(Math.random() * insan.length)) => {
    const i = insan[no], g = new T.Group(), m = new T.Mesh(i.g, kumas); m.castShadow = true; g.add(m);
    g.bacak = [-1, 1].map(s => { const b = new T.Mesh(i.b, kumas); b.position.set(s * .085, .92, 0); b.castShadow = true; g.add(b); return b; });
    g.no = no; g.kisi = SES[no]; g.scale.setScalar(G.rast(.95, 1.06)); D.sahne.add(g); return g;
  };
}
