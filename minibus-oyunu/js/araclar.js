/* Araç ve insan modelleri. Araçlar hazır model (modeller.js, kaynaklar YAYIN.md), insanlar kodla üretilir. */
{
  const D = G.dunya, { T, Yigin, malzeme } = D, PI = Math.PI;
  const A = D.arac = {};
  A.boya = (renk, oz = {}) => { const m = malzeme({ roughness: .3, metalness: .25, envMapIntensity: 1.25, ...oz }); m.color.set(renk); return m; };
  A.cam = new T.MeshStandardMaterial({ color: 0x0a0f12, roughness: .04, metalness: .35, envMapIntensity: 1.5 });
  A.parca = malzeme({ roughness: .5, metalness: .15 });

  A.plaka = (s) => D.yazi(s, '#f4f4f0', '#111', 256, 56);

  /* --- hazır modeller (modeller.js): tek doku, boya maskesi, üç ayrıntı düzeyi --- */
  const ham = Uint8Array.from(atob(G.model.veri), c => c.charCodeAt(0)).buffer, BL = G.model.bilgi; G.model.veri = '';
  const geoYap = ([o, n, i, m, e]) => {
    const g = new T.BufferGeometry(), a = new T.InterleavedBuffer(new Int16Array(ham, o, n * 10), 10), f = (T_, k, s, z) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new T_(ham, o, n * 20 / T_.BYTES_PER_ELEMENT), 20 / T_.BYTES_PER_ELEMENT), k, s, z);
    g.setAttribute('position', new T.InterleavedBufferAttribute(a, 3, 0, true)); g.setAttribute('isik', new T.InterleavedBufferAttribute(a, 1, 3)); g.setAttribute('normal', f(Int8Array, 3, 8, true)); g.setAttribute('uv', f(Uint16Array, 2, 6, true)); g.setAttribute('boya', f(Uint8Array, 4, 16, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(ham, i, m), 1)); g.userData = { ortak: true, e }; g.boundingSphere = new T.Sphere(new T.Vector3(), 1.75); return g;
  };
  const M = A.model = {}; for (const [ad, b] of Object.entries(BL)) M[ad] = { ad, b: b.b, g: b.g.map(geoYap), c: b.c?.map(geoYap), kapi: b.kapi && geoYap(b.kapi), ic: b.ic && geoYap(b.ic), t: b.t && { ...b.t, v: geoYap(b.t.v), d: geoYap(b.t.d) }, kz: b.kz };
  const beyazDoku = D.doku(D.tuval(4, 4, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); }), true, false), yukle = new T.TextureLoader(), dokular = { ducato: beyazDoku };
  const doku = ad => dokular[ad] ||= (() => { const t = yukle.load(`doku/arac-${ad}.webp`); t.flipY = false; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; })();
  /* Araç kaplaması. renk: boya; kusak > 0 ise o yüksekliğin üstü ust, altı renk, arası serit.
     yan: gövdeye çizilen yan camlar [z, y, yarı en, yarı boy], arka: arka cam [x, y, yarı en, yarı boy] */
  A.kaplama = (ad, renk, { ust = renk, serit = renk, kusak = 0, yan = [], arka = null } = {}) => {
    const c = h => ({ value: new T.Color(h) }), u = { renk: c(renk), ust: c(ust), serit: c(serit), kusak: { value: kusak }, fren: { value: 0 }, yan: { value: [0, 1, 2, 3].map(i => new T.Vector4(...(yan[i] || [0, -9, 0, 0]))) }, arka: { value: new T.Vector4(...(arka || [0, -9, 0, 0])) }, ic: { value: null }, gece: D.u.gece, kar: D.u.kar };
    const m = new T.MeshStandardMaterial({ map: doku(ad), roughness: .5, envMapIntensity: 1.15 }); m.u = u;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); u.ic.value = A.icMat?.map || beyazDoku;
      s.vertexShader = 'attribute float isik; attribute vec4 boya; varying float vIsik; varying vec4 vB; varying vec3 vP, vN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIsik = isik / 4096.; vB = boya; vP = mat3(modelMatrix) * position; vP = position * length(modelMatrix[0].xyz); vN = normal;');
      s.fragmentShader = 'uniform vec3 renk, ust, serit; uniform float kusak, fren, gece, kar; uniform vec4 yan[4], arka; uniform sampler2D ic; varying float vIsik; varying vec4 vB; varying vec3 vP, vN;\nfloat kutuU(vec2 p, vec2 b){ vec2 q = abs(p) - b + .07; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .07; }\n' + s.fragmentShader
        .replace('#include <map_fragment>', `vec4 dk = texture2D(map, vUv); diffuseColor.rgb = dk.rgb * vB.rgb; float bm = vB.a < .25 ? 0. : vB.a > .75 ? 1. : clamp(dk.a * 2. - 1., 0., 1.); float kirmizi = (1. - bm) * smoothstep(.18, .4, diffuseColor.r - diffuseColor.g) * step(vP.z, -1.4);
          vec3 br = renk; if (kusak > 0.) { float d = vP.y - kusak, a = fwidth(vP.y) + .002; br = mix(renk, ust, smoothstep(-a, a, d)); br = mix(br, serit, 1. - smoothstep(.05 - a, .05 + a, abs(d - .02))); }
          diffuseColor.rgb *= mix(vec3(1.), br, bm);
          float cm = 0., lst = 0.; vec3 icR = vec3(0.); if (abs(vN.x) > .5 && abs(vP.x) > .6) for (int i = 0; i < 4; i++) { float d = kutuU(vP.zy - yan[i].xy, yan[i].zw); cm = max(cm, (1. - smoothstep(-.006, .006, d))); lst = max(lst, (1. - smoothstep(.03, .04, d))); }
          if (vN.z < -.5 && vP.z < -1.8) { vec2 q = (vP.xy - arka.xy) / arka.zw; float d = kutuU(vP.xy - arka.xy, arka.zw); cm = max(cm, (1. - smoothstep(-.006, .006, d))); lst = max(lst, (1. - smoothstep(.03, .04, d))); icR = texture2D(ic, vec2(.5 - q.x * .5, q.y * .5 + .5)).rgb * cm; }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), lst); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.01, .014, .017) + icR, cm); bm *= 1. - lst;
          diffuseColor.rgb *= mix(.7, 1., smoothstep(-.1, 1.3, vP.y)); float kr = kar * smoothstep(.55, .85, vN.y) * smoothstep(.5, .9, vP.y) * (1. - cm); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .71, .78), kr);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(mix(.58, .27, bm), .05, cm), .9, kr);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = (.3 * bm + .3 * cm) * (1. - kr);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (vIsik * mix(.15, 3.2, gece) + kirmizi * (gece * 1.2 + fren * 7.)) + cm * gece * vec3(.32, .2, .09) * (icR.r > 0. ? icR * 6. : vec3(.7));');
    };
    m.customProgramCacheKey = () => 'arac'; return m;
  };
  const parcaMesh = (ge, m, ust, golge = true) => { const x = new T.Mesh(ge, m); x.scale.setScalar(ge.userData.e); x.castShadow = golge; x.receiveShadow = true; ust.add(x); return x; }; A.parcaMesh = parcaMesh;
  // gövdenin ön ya da arka yüzü: |x| < .3 ve y çevresindeki en uç z (plaka, yazı buraya oturur)
  A.yuz = (q, y, s, en = .3, pay = .12) => { const p = q.g[0].attributes.position, e = q.g[0].userData.e; let b = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) * e) < en && Math.abs(p.getY(i) * e - y) < pay) b = Math.max(b, p.getZ(i) * e * s); return s * (b || q.b[1][2]); };

  /* --- trafik arabaları --- */
  const isikMat = new T.MeshBasicMaterial({ map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true }), dz = new T.PlaneGeometry(1, 1);
  A.isikMat = isikMat; A.isik = (L, w, gen = 3.4) => { const Y = new Yigin(), uv = (i, u, v) => [u, v]; for (const s of [-1, 1]) { Y.geo(dz, 0xc0b090, s * w, .68, L + .06, 0, 1, 1, 1, 0, 0, 0, uv); Y.geo(dz, 0x7a0c05, s * w, .85, -L - .08, PI, .75, .75, 1, 0, 0, 0, uv); } Y.geo(dz, 0x9a8258, 0, .05, L + 5.5, 0, gen, 11, 1, -PI / 2, 0, 0, uv); Y.geo(dz, 0x5a0d06, 0, .05, -L - 1.4, 0, 3, 3.4, 1, -PI / 2, 0, 0, uv); return Y; };
  const plk = A.plaka('34 KRM 07'), plkMat = new T.MeshStandardMaterial({ map: plk, roughness: .5 }), gec = new T.Scene(), PY = { sedan: [.36, .72], suv: [.52, .78], hatch: [.42, .72], logan: [.5, .53], murat: [.46, .7], kamyonet: [.5, .62] };
  const plGeo = (yo, zo, ya, za) => { const g = new T.PlaneGeometry(.52, .115, 1, 2), p = g.attributes.position, u = g.attributes.uv; g.setIndex([0, 2, 1, 2, 3, 1, 4, 5, 6, 5, 7, 6]); const N = [], P = [], U = []; for (const [s, y, z] of [[1, yo, zo], [-1, ya, za]]) for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { P.push(a * .26 * s, y + b * .0575, z); N.push(0, 0, s); U.push((a + 1) / 2, (b + 1) / 2); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]); g.computeBoundingSphere(); return g; };
  const TIP = {}; for (const ad in PY) { const q = M[ad], [a, b] = PY[ad]; TIP[ad] = { q, L: q.b[1][2], w: q.b[1][0], pl: plGeo(a, A.yuz(q, a, 1) + .015, b, A.yuz(q, b, -1) - .015), I: A.isik(q.b[1][2], Math.min(.62, q.b[1][0] - .3)).bitir(gec, isikMat).geometry }; }
  const RENK = [0xc4c8cb, 0xe9e9e6, 0x17191c, 0x4c5156, 0x8a1512, 0x1c3557, 0x2f4a3a, 0x9a8a6c, 0x5d7f99], ESKI = [0xb9b29a, 0x8a1512, 0x2c4d74, 0xe4e0d2, 0x4d6a45, 0xc8862a], kapl = {}, boyali = (ad, r) => kapl[ad + r] ||= A.kaplama(ad, r); let no = 0;
  const taksi = (() => { const Y = new Yigin(); Y.kutu(.5, .15, .16, 0xffe9a8, 0, M.sedan.b[1][1] + .06, -.15, 0, 0, 0, .9); return Y.bitir(gec, A.parca).geometry; })(), SIRA = ['hatch', 'logan', 'suv', 'murat', 'sedan', 'kamyonet', 'logan', 'hatch', 'murat', 'suv'];
  A.araba = () => { const k = no++, tx = k % 4 === 0, ad = tx ? 'sedan' : SIRA[k % 10]; return A.arabaYap(ad, tx ? 0xf2a900 : ad === 'kamyonet' ? [0xe9e9e6, 0x2c5f94, 0xb8301e][k % 3] : ad === 'murat' ? ESKI[k % 6] : RENK[k * 4 % 9], tx); };
  // ayrıntı düzeyi: yakında tam model, uzaklaştıkça sade kopyası (trafik.js her karede uzaklığı verir)
  const duzey = (g, x, c, q, ince = []) => { let d = -1; g.ince = u => { const y = u < (D.kalite?.seviye > 1 ? 42 : 26) ? 0 : u < 95 ? 1 : 2; if (y === d) return; d = y; x.geometry = q.g[y]; x.scale.setScalar(q.g[y].userData.e); x.castShadow = y < 2; if (c) { const w = q.c[Math.min(1, y)]; c.geometry = w; c.scale.setScalar(w.userData.e); } for (const p of ince) p.visible = y < 2; }; g.ince(0); }; A.duzey = duzey;
  A.arabaYap = (ad, renk, tx) => {
    const t = TIP[ad], g = new T.Group(), x = parcaMesh(t.q.g[0], boyali(ad, renk), g), c = parcaMesh(t.q.c[0], A.cam, g, false), p = new T.Mesh(t.pl, plkMat); g.add(p); if (tx) { const y = new T.Mesh(taksi, A.parca); g.add(y); }
    duzey(g, x, c, t.q, [p]); g.uzun = Math.max(0, t.L - 2.2); const i = g.isik = new T.Mesh(t.I, isikMat); i.renderOrder = 2; i.layers.enable(1); g.add(i); D.sahne.add(g); return g;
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
