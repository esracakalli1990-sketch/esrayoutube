/* Dünya: bulvarlar, apartmanlar, dükkânlar, ağaçlar, duraklar, sahil, ışıklar. */
{
  const D = G.dunya, { T, sahne, Yigin, rs, rsec, tuval, doku, gurultu, pikselden, normalden } = D;
  const { nx, nz, ara, yol, serit: [S0, S1], medyan: MY, kose: KR } = G.ayar.izgara, { SX, SZ, W, kati, oturt } = D;
  const engeller = []; Object.assign(D, { engeller, isiklar: [], duraklar: [], donenler: [], yaylar: [] }); let KX = 0, KZ = 0;      // KX,KZ: eski ölçülerle çizilmiş mekânların kayması
  const engel = (x, z, w, d) => engeller.push({ x0: x + KX - w / 2, x1: x + KX + w / 2, z0: z + KZ - d / 2, z1: z + KZ + d / 2 });
  const duzMat = D.malzeme(), metalMat = D.malzeme({ roughness: .38, metalness: .7 });
  const S = new Yigin(), Me = new Yigin();                       // S: sıva/taş/ahşap ayrıntılar, Me: metal

  /* --- zemin dokuları --- */
  const zeminMat = (N, yuk, renk, ruf, guc, oz = {}) => D.malzeme({ map: doku(pikselden(N, renk)), ...(G.dokunmatik ? {} : { normalMap: doku(normalden(yuk, N, guc), false) }), roughnessMap: doku(pikselden(N, ruf), false), roughness: 1, ...oz }, { zemin: true });
  const A = 1024, ince = gurultu(A, 256, 3), genis = gurultu(A, 4, 5), leke = gurultu(A, 10, 4);
  const catlak = (() => { // asfalt çatlakları ve yama izleri
    const c = tuval(A, A, x => {
      x.fillStyle = '#000'; x.fillRect(0, 0, A, A); x.strokeStyle = '#fff';
      for (let k = 0; k < 15; k++) { let X = rs(0, A), Y = rs(0, A), a = rs(0, 6.3); x.lineWidth = rs(.8, 2.4); x.beginPath(); x.moveTo(X, Y); for (let s = 0; s < 42; s++) { a += rs(-.6, .6); X += Math.cos(a) * 9; Y += Math.sin(a) * 9; x.lineTo(X, Y); } x.stroke(); }
      x.fillStyle = '#555'; for (let k = 0; k < 3; k++) x.fillRect(rs(80, 700), rs(80, 700), rs(90, 210), rs(70, 150));
    }), d = c.getContext('2d').getImageData(0, 0, A, A).data; return i => d[i * 4] / 255;
  })();
  const asfYuk = ince.map((v, i) => v + genis[i] * .3 - (catlak(i) > .5 ? .5 : 0));
  const asfalt = zeminMat(A, asfYuk, (i) => { const c = catlak(i), v = 76 + (ince[i] - .5) * 46 + (genis[i] - .5) * 40 - (c > .5 ? 46 : c > .2 ? 14 : 0); return [v * 1.03, v, v * .95]; }, i => [leke[i] * 255, 205 + (ince[i] - .5) * 70 - genis[i] * 45, 0], 1.3);
  const K = 512, kg = gurultu(K, 64, 3), kk = gurultu(K, 5, 3), derz = i => { const y = i / K | 0, s = y / 64 | 0, x = (i % K + (s % 2) * 64) % 128; return x < 4 || y % 64 < 4; };
  const tasRenk = Array.from({ length: 64 }, () => rs(-13, 13)), tasNo = i => { const y = i / K | 0, s = y / 64 | 0; return s * 4 + (((i % K + (s % 2) * 64) % K) / 128 | 0); };
  const kaldirim = zeminMat(K, kg.map((v, i) => v * .35 + (derz(i) ? 0 : 1)), i => { const v = derz(i) ? 70 : 122 + tasRenk[tasNo(i) % 64] + (kg[i] - .5) * 42 + (kk[i] - .5) * 40; return [v, v * .965, v * .9]; }, i => [kk[i] * 255, 225, 0], 1.4);
  const cg = gurultu(K, 128, 3), resim = (ad, tekrar = true) => { const t = new T.TextureLoader().load('doku/' + ad); t.encoding = T.sRGBEncoding; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const cim = D.malzeme({ map: resim('cim.webp'), normalMap: doku(normalden(cg, K, 3), false), roughness: .95, color: 0xd9e6a8 }, { zemin: false }), kum = D.malzeme({ map: doku(pikselden(256, (() => { const a = gurultu(256, 90, 3), b = gurultu(256, 5, 3); return i => { const v = 168 + (a[i] - .5) * 50 + (b[i] - .5) * 36; return [v * 1.1, v * .98, v * .78]; }; })())), roughness: 1 }, { zemin: false });

  const yassi = (g, m, yuk = 0) => { const p = g.attributes.position; g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); g.setAttribute('isik', new T.Float32BufferAttribute(new Float32Array(p.count), 1)); g.computeBoundingSphere(); const k = new T.Mesh(g, m); k.receiveShadow = true; sahne.add(k); return k; };
  const duzlem = (m, w, d, x, z, y, olcek) => {
    const g = new T.PlaneGeometry(w, d, Math.ceil(w / 16), Math.ceil(d / 16)); g.rotateX(-Math.PI / 2); g.translate(x + KX, y, z + KZ); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const q = W(p.getX(i), p.getZ(i)); p.setX(i, q.x); p.setZ(i, q.z); uv.setXY(i, q.x / olcek, q.z / olcek); } return yassi(g, m);
  };
  // kenar noktaları verilen düz alan (ve delikleri)
  const alan = (m, p, y, olcek, delik = []) => {
    const v = l => l.map(([x, z]) => { const q = W(x + KX, z + KZ); return new T.Vector2(q.x, q.z); }), s = new T.Shape(v(p)); s.holes = delik.map(d => new T.Path(v(d))); const g = new T.ShapeGeometry(s), a = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal, ix = g.index.array;
    for (let i = 0; i < a.count; i++) { const X = a.getX(i), Z = a.getY(i); a.setXYZ(i, X, y, Z); n.setXYZ(i, 0, 1, 0); uv.setXY(i, X / olcek, Z / olcek); } for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } return yassi(g, m);
  };
  // blok içine serilen kare çim ya da kaldırım: yuvarlak köşelerde yola taşmasın diye blok kenarına göre kırpılır
  const serili = (m, w, d, cx, cz, y, olcek) => {
    const i = Math.floor(cx / ara), j = Math.floor(cz / ara), p = []; for (const [x, z] of D.blokKenar(i, j, .4)) { const q = [G.sinir(x, cx - w / 2, cx + w / 2), G.sinir(z, cz - d / 2, cz + d / 2)], o = p[p.length - 1]; if (!o || Math.hypot(q[0] - o[0], q[1] - o[1]) > .05) p.push(q); }
    if (Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < .05) p.pop(); return alan(m, p, y, olcek);
  };
  // çizgi boyunca kutu dizer (bordür, korkuluk)
  const dizi = (Y, p, kapali, en, boy, renk, y) => { for (let k = 0; k < p.length - (kapali ? 0 : 1); k++) { const a = W(...p[k]), b = W(...p[(k + 1) % p.length]), u = Math.hypot(b.x - a.x, b.z - a.z); if (u > .01) Y.kutu(en, boy, u + .04, renk, (a.x + b.x) / 2, y, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z)); } };
  const TAS = 0xb0aba0, blok = [];
  alan(asfalt, D.disKenar(1), 0, 9);
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < nz - 1; j++) { const p = D.blokKenar(i, j); alan(kaldirim, p, .15, 3.2); dizi(S, p, true, .32, .22, TAS, .07); blok.push([i, j]); }
  { // çevredeki çayır: şehrin altı boş bırakılır, yoksa uzaktan bakınca asfaltın içinden görünür
    const e = -yol - 11, X0 = -350, X1 = SX + 350, Z0 = SZ / 2 - 143 - (SZ + 330) / 2, Z1 = Z0 + SZ + 330; alan(cim, D.sikla([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], 60, true), -.09, 7, [D.sikla([[e, e], [SX - e, e], [SX - e, SZ + 19], [e, SZ + 19]], 12, true)]); }
  { const h = D.disKenar(), E0 = -yol - 13, g = [[E0, E0], [SX - E0, E0], [SX - E0, SZ + 30], [E0, SZ + 30]]; alan(kaldirim, D.sikla(g, 12, true), .15, 3.2, [h]); dizi(S, h, true, .32, .22, TAS, .07); }
  /* refüj: ortada çimli ada; köşelerde yay boyunca döner */
  const refujler = [], ada = (sol, sag) => { const p = [...sol, ...sag.slice().reverse()]; alan(cim, p, .24, 6); dizi(S, p, true, .24, .3, TAS, .1); };
  for (const k of D.kenarlar) {
    const [a, b] = [D.kl(...k.a), D.kl(...k.b)], p = D.nokta(k.a), s0 = a === KR ? KR : a + 3, s1 = b === KR ? ara - KR : ara - b - 3, nok = (s, y) => [p.x + k.dx * s - k.dz * y, p.z + k.dz * s + k.dx * y], uc = (s, y) => { const q = Math.min(s - s0 < 1.2 && a !== KR ? s - s0 : 9, s1 - s < 1.2 && b !== KR ? s1 - s : 9); return q < 1.2 ? y * (.45 + q * .46) : y; }, S_ = [s0, s0 + .5, s0 + 1.2]; for (let s = s0 + 8; s < s1 - 4; s += 8) S_.push(s); S_.push(s1 - 1.2, s1 - .5, s1);
    ada(S_.map(s => nok(s, uc(s, MY))), S_.map(s => nok(s, -uc(s, MY)))); const [x0, z0] = nok(s0, 0), [x1, z1] = nok(s1, 0); engel((x0 + x1) / 2, (z0 + z1) / 2, k.dx ? s1 - s0 : MY * 2, k.dz ? s1 - s0 : MY * 2); refujler.push({ k, p, s0, s1, nok });
  }
  for (const [i, j, y1, y2] of D.koseler) { const c = o => { const y = D.yay(i, j, y1, y2, o); return Array.from({ length: 13 }, (_, k) => { const q = y.at(k / 12); return [q.x, q.z]; }); }; ada(c(MY), c(-MY)); D.yaylar.push({ x: i ? SX - KR : KR, z: j ? SZ - KR : KR, dx: i ? 1 : -1, dz: j ? 1 : -1 }); }

  /* --- yol çizgileri: aşınmış boya --- */
  const boyaDoku = tuval(256, 256, x => { const im = x.createImageData(256, 256), g = gurultu(256, 32, 4); for (let i = 0; i < 65536; i++) { const v = G.sinir((g[i] - .33) * 5, .12, 1); im.data.set([255, 255, 255, v * 235], i * 4); } x.putImageData(im, 0, 0); });
  const boya = new Yigin(), boyaMat = D.malzeme({ map: doku(boyaDoku), transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { zemin: false });
  const duzG = new T.PlaneGeometry(1, 1); duzG.rotateX(-Math.PI / 2);
  const cizgi = (x, z, w, d, renk = 0xd9d5c8, ry = 0) => { const a = rs(), b = rs(); boya.geo(duzG, renk, x, .012, z, ry, w, 1, d, 0, 0, 0, (i, u, v) => [u * w / 3 + a, v * d / 3 + b]); };
  const cz = (x, z, en, boy, ry, renk) => cizgi(x, z, en, boy, renk, ry); D.yer = 'nokta';
  for (const { k, p, s0, s1, nok } of refujler) {
    const ry = Math.atan2(k.dx, k.dz), a = D.kl(...k.a), b = D.kl(...k.b), koy = (s, y, en, boy, renk) => cz(...nok(s, y), en, boy, ry, renk);
    for (const y of [-1, 1]) {
      for (const o of [MY + .4, yol - .45]) for (let s = a + 4; s < ara - b - 4; s += 8) koy(s + 4, y * o, .13, 8.05);
      for (let s = a + 3; s < ara - b - 3; s += 9) koy(s + 1.5, y * 5.4, .14, 3.4);
    }
    for (const [q, ic, kav] of [[12.7, 1, a !== KR], [ara - 12.7, -1, b !== KR]]) if (kav) { for (let y = -8.8; y <= 8.9; y += 1.1) koy(q, y, .56, 3); koy(q + ic * 2.6, -ic * (yol + MY) / 2, yol - MY - .6, .42); }
  }
  for (const [i, j, y1, y2] of D.koseler) for (const [o, boy, adim] of [[MY + .4, 2.4, 2.3], [-MY - .4, 2.4, 2.3], [yol - .45, 2.6, 2.4], [.45 - yol, 2.6, 2.4], [5.4, 3, 9], [-5.4, 3, 9]]) { const y = D.yay(i, j, y1, y2, o); for (let s = 0; s < y.boy; s += adim) { const q = y.at((s + adim / 2) / y.boy); cz(q.x, q.z, .13, boy, Math.atan2(q.fx, q.fz)); } }
  /* --- hat okları --- */
  const okG = new T.ShapeGeometry(new T.Shape([[0, 1.5], [.75, .3], [.26, .3], [.26, -1.5], [-.26, -1.5], [-.26, .3], [-.75, .3]].map(p => new T.Vector2(...p)))); okG.rotateX(Math.PI / 2); okG.index.array.reverse(); okG.attributes.normal.array.forEach((_, i, a) => a[i] = i % 3 === 1 ? 1 : 0);
  boya.bitir(sahne, boyaMat, false);
  // her hattın kenarları, durak sırası ve yerdeki sarı okları
  D.hatlar = G.ayar.hatlar.map(({ ad, yol: H }) => {
    const Y = new Yigin(), duraklar = [], kenarlar = H.map((a, k) => {
      const b = H[(k + 1) % H.length], p = D.nokta(a), q = D.nokta(b), dx = Math.sign(q.x - p.x), dz = Math.sign(q.z - p.z);
      const no = G.ayar.duraklar.findIndex(d => '' + d.a === '' + a && '' + d.b === '' + b); if (no >= 0) duraklar.push(no);
      const y1 = D.yonu(dx, dz), c = H[(k + 2) % H.length], y2 = D.yonu(Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])); if (D.koseMi(...b) && y1 !== y2) { const e = D.yay(b[0], b[1], y1, y2, S1); for (let s = 6; s < e.boy; s += 18) { const q = e.at(s / e.boy); Y.geo(okG, 0xffb400, q.x, .016, q.z, Math.atan2(q.fx, q.fz), 1, 1, 1, 0, 0, .12, (i, u, v) => [u * .3, v * .3]); } }
      for (let s = D.kl(...a) + 10; s < ara - D.kl(...b) - 4; s += 18) Y.geo(okG, 0xffb400, p.x + dx * s - dz * S1, .016, p.z + dz * s + dx * S1, Math.atan2(dx, dz), 1, 1, 1, 0, 0, .12, (i, u, v) => [u * .3, v * .3]);
      return { p, q, dx, dz, durak: no };
    });
    const giris = Math.max(0, H.findIndex((h, i) => '' + h === '5,1' && '' + H[(i + 1) % H.length] === '5,2')); let bas = duraklar[0]; for (let q = 1; q <= kenarlar.length; q++) { const d = kenarlar[(giris + q) % kenarlar.length].durak; if (d >= 0) { bas = d; break; } }
    return { ad, duraklar, kenarlar, bas, basKenar: giris, oklar: Y.bitir(sahne, boyaMat, false) };
  });
  const hatSec = () => { D.hat = D.hatlar[(G.gunNo() - 1) % D.hatlar.length]; D.hatlar.forEach(h => h.oklar.visible = h === D.hat); };
  D.yer = null;

  /* --- duraklar --- */
  const levhaMat = (t) => new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .25, roughness: .4, side: T.DoubleSide });
  const camY = new Yigin(), tabelalar = [], CE = 4.4, CB = 16;
  // durma yeri: yerde çerçeveli alan, çevresinde yukarı doğru sönen ışık perdesi. Rengi doğru durunca yeşile döner.
  const cepG = new T.PlaneGeometry(CE, CB), cepT = D.doku(D.tuval(256, 930, x => { x.fillStyle = '#ffffff50'; x.fillRect(0, 0, 256, 930); x.strokeStyle = '#ffffff90'; x.lineWidth = 26; for (let k = -4; k < 14; k++) { x.beginPath(); x.moveTo(0, k * 90 + 220); x.lineTo(256, k * 90); x.stroke(); } x.clearRect(24, 330, 208, 270); x.fillStyle = '#ffffff50'; x.fillRect(24, 330, 208, 270); x.strokeStyle = '#fff'; x.lineWidth = 20; x.strokeRect(10, 10, 236, 910); x.fillStyle = '#fff'; x.font = '800 104px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(128, 460); x.scale(-1, -2); x.fillText('DUR', 0, 0); x.restore(); }), false, false);
  const perdeT = D.doku(D.tuval(4, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#ffffff00'); g.addColorStop(1, '#ffffffb0'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }), false, false);
  const perdeG = (() => { const p = [], uv = [], ix = [], a = CE / 2, b = CB / 2, y = 1.7; [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]].forEach(([x0, y0, x1, y1], k) => { p.push(x0, y0, 0, x1, y1, 0, x1, y1, y, x0, y0, y); uv.push(0, 0, 1, 0, 1, 1, 0, 1); const n = k * 4; ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; })();
  G.ayar.duraklar.forEach((d, no) => {
    const p = D.nokta(d.a), q0 = D.nokta(d.b), dx = Math.sign(q0.x - p.x), dz = Math.sign(q0.z - p.z), sx = -dz, sz = dx, y = Math.atan2(dx, dz), mx = p.x + dx * ara / 2, mz = p.z + dz * ara / 2;
    const g = new T.Object3D(); g.position.set(mx + sx * (yol + 2.4), .15, mz + sz * (yol + 2.4)); g.rotation.y = y; oturt(g, dx, dz); sahne.add(g);
    S.ust = Me.ust = camY.ust = g.matrixWorld;   // yerel: +z gidiş yönü, -x kaldırım içi
    for (const z of [-2.5, 0, 2.5]) { Me.kutu(.09, 2.5, .09, 0x3c4146, -.75, 1.25, z); } for (const z of [-2.5, 2.5]) Me.kutu(.09, 2.5, .09, 0x3c4146, .6, 1.25, z);
    Me.kutu(1.75, .1, 5.5, 0x2e3338, -.05, 2.53, 0); Me.kutu(.06, .2, 5.5, 0xb02a1c, .83, 2.5, 0); S.kutu(1.4, .02, 5.2, 0xfff1d0, -.05, 2.46, 0, 0, 0, 0, .7);
    camY.kutu(.03, 1.9, 4.9, 0x9fc4cc, -.75, 1.4, 0); camY.kutu(1.2, 1.9, .03, 0x9fc4cc, -.1, 1.4, -2.5);
    for (const q of [-.12, .02, .16]) S.kutu(.11, .05, 3, 0x7a5233, -.42 + q, .5, 0); for (const z of [-1.2, 1.2]) Me.kutu(.35, .46, .06, 0x3c4146, -.4, .24, z);
    Me.kutu(.08, 3.1, .08, 0x3c4146, .75, 1.55, 3.6);
    S.ust = Me.ust = camY.ust = null;
    const t = levhaMat(D.yazi(d.ad.toLocaleUpperCase('tr'), '#0b3f7a', '#ffffff', 512, 112)); tabelalar.push(t);
    for (const [w, h, X, Y, Z] of [[2.4, .52, .2, 2.95, 3.6], [3.4, .74, -.05, 2.98, -2.7]]) { const l = new T.Mesh(new T.PlaneGeometry(w, h), t); l.layers.enable(1); l.position.set(X, Y, Z); l.rotation.y = Math.PI; g.add(l); }
    const cep = new T.Mesh(cepG, new T.MeshBasicMaterial({ map: cepT, color: 0xffb400, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    { const p = new T.Mesh(perdeG, new T.MeshBasicMaterial({ map: perdeT, color: 0xffb400, transparent: true, depthWrite: false, side: T.DoubleSide })); cep.add(p); cep.perde = p; } cep.rotation.set(-Math.PI / 2, 0, y); cep.position.set(mx + sx * S1, .02, mz + sz * S1); oturt(cep, dx, dz); sahne.add(cep);
    D.duraklar.push({ no, ad: d.ad, w: W(mx + sx * S1, mz + sz * S1), x: mx + sx * S1, z: mz + sz * S1, dx, dz, sx, sz, cep });
  });
  camY.bitir(sahne, new T.MeshStandardMaterial({ color: 0xa9c8cf, transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false }), false, false);

  /* --- cephe dokusu: 4x4 pencere; renk, kabartma ve maske (r ışık, g pürüz, b duvar) --- */
  const cepheKur = modern => {
  const F = 1024, H4 = F / 4, sg = gurultu(F, 128, 3), sk = gurultu(F, 5, 5), pen = [];
  for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) pen.push({ x: a * H4, y: b * H4, kapi: modern ? 1 : a === 1, isik: rs() < .5 ? rs(.55, 1) : rs(0, .1), perde: rs(), pr: rsec(modern ? ['#d8d6d0', '#c9c4ba', '#a8b0b4'] : ['#d9cdb8', '#c9b49a', '#e6e2da', '#8c5d52', '#7b8a94']) });
  const olcu = p => modern ? [p.x + 16, p.y + 30, 224, 206] : p.kapi ? [p.x + 62, p.y + 46, 132, 200] : [p.x + 66, p.y + 58, 124, 116];
  const cRenk = tuval(F, F, x => {
    x.fillStyle = '#e6e2da'; x.fillRect(0, 0, F, F);
    for (const p of pen) {
      const [X, Y, w, h] = olcu(p); x.fillStyle = 'rgba(60,50,40,.35)'; x.fillRect(X - 3, Y + h + 6, w + 6, 14);
      x.fillStyle = modern ? '#2b3034' : '#f3f1ec'; x.fillRect(X - 7, Y - 7, w + 14, h + 14);
      const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, modern ? '#1a2a34' : '#0d1318'); g.addColorStop(1, modern ? '#3d525d' : '#2b353b'); x.fillStyle = g; x.fillRect(X, Y, w, h);
      x.fillStyle = p.pr; if (p.perde < .4) { x.fillRect(X, Y, w * .24, h); x.fillRect(X + w * .76, Y, w * .24, h); x.fillStyle = 'rgba(0,0,0,.18)'; for (let q = 0; q < w * .24; q += 6) { x.fillRect(X + q, Y, 2, h); x.fillRect(X + w * .76 + q, Y, 2, h); } } else if (p.perde < .72) x.fillRect(X, Y, w, h * rs(.25, .8));
      x.fillStyle = modern ? '#23282c' : '#eceae4'; x.fillRect(X + w / 2 - 5, Y, 10, h); if (!p.kapi) x.fillRect(X, Y + h * .3, w, 6);
      x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(X, Y, w, 9); x.fillRect(X, Y, 6, h);
      x.fillStyle = '#cfcabf'; x.fillRect(X - 14, Y + h + 6, w + 28, 9);
    }
    for (let b = 0; b < 4; b++) { x.fillStyle = 'rgba(70,60,50,.22)'; x.fillRect(0, b * H4 + H4 - 10, F, 5); }
    const im = x.getImageData(0, 0, F, F), d = im.data; for (let i = 0; i < F * F; i++) { const v = .82 + (sg[i] - .5) * .22 + (sk[i] - .5) * .5; for (let e = 0; e < 3; e++) d[i * 4 + e] *= Math.min(1.12, v); } x.putImageData(im, 0, 0);
  });
  const cMaske = tuval(F, F, x => { x.fillStyle = 'rgb(0,225,255)'; x.fillRect(0, 0, F, F); for (const p of pen) { const [X, Y, w, h] = olcu(p); x.fillStyle = 'rgb(0,120,0)'; x.fillRect(X - 14, Y - 7, w + 28, h + 22); x.fillStyle = `rgb(${p.isik * 255 | 0},22,0)`; x.fillRect(X, Y, w / 2 - 5, h); x.fillRect(X + w / 2 + 5, Y, w / 2 - 5, h); } });
  const cYuk = (() => { const c = tuval(F, F, x => { x.fillStyle = '#999'; x.fillRect(0, 0, F, F); for (const p of pen) { const [X, Y, w, h] = olcu(p); x.fillStyle = '#ddd'; x.fillRect(X - 14, Y + h + 6, w + 28, 9); x.fillStyle = '#777'; x.fillRect(X - 7, Y - 7, w + 14, h + 14); x.fillStyle = '#222'; x.fillRect(X, Y, w, h); x.fillStyle = '#777'; x.fillRect(X + w / 2 - 5, Y, 10, h); } }), d = c.getContext('2d').getImageData(0, 0, F, F).data; return sg.map((v, i) => d[i * 4] / 255 + v * .12); })();
  return D.malzeme({ map: doku(cRenk), normalMap: doku(normalden(cYuk, F, 2.2), false), roughnessMap: doku(cMaske, false), roughness: 1, envMapIntensity: 1.1 }, { cephe: true }); };
  const cepheMat = cepheKur(false), modernMat = cepheKur(true);

  /* --- dükkân cepheleri: 4x3 atlas --- */
  const DW = 2048, DH = 1536, dw = 512, dh = 512, DK = G.ayar.dukkanlar, zem = ['#8c231c', '#1b3c5c', '#25523d', '#c79a2a', '#5b1f47', '#20242a', '#c2510f', '#0f6b73'];
  const dukkanCiz = D.dukkanCiz = (x, isikli, L = DK, st = 4, olc = 1) => L.forEach((ad, k) => {
    const r = zem[k % zem.length]; x.save(); x.scale(olc, olc); x.translate(k % st * dw, (k / st | 0) * dh);
    x.fillStyle = isikli ? '#000' : '#4b4a48'; x.fillRect(0, 0, dw, dh);
    x.fillStyle = r; x.globalAlpha = isikli ? .55 : 1; x.fillRect(8, 14, dw - 16, 108); x.globalAlpha = 1; x.fillStyle = k % 8 === 3 ? '#221a08' : '#fff'; D.yaziCiz(x, ad, 8, 14, dw - 16, 108, .74, k % 3 ? '800' : '700', k % 2 ? '"Baloo 2",Arial' : 'Arial,Helvetica');
    const g = x.createLinearGradient(0, 140, 0, 480); g.addColorStop(0, isikli ? '#b98a4c' : '#39424a'); g.addColorStop(1, isikli ? '#3f2a14' : '#171b1f'); x.fillStyle = g; x.fillRect(20, 140, 472, 352);
    for (let r2 = 0; r2 < 3; r2++) for (let q = 0; q < 11; q++) { x.fillStyle = `hsl(${[18, 34, 45, 8, 200, 95][(k + q * 5 + r2 * 3) % 6]} ${isikli ? 34 : 24}% ${isikli ? 40 : 34}%)`; const h = 26 + (q * 7 + r2 * 13 + k) % 30; x.fillRect(34 + q * 29, 250 + r2 * 88 - h, 22, h); }
    x.fillStyle = isikli ? '#1a1208' : '#5e6368'; for (let r2 = 0; r2 < 3; r2++) x.fillRect(28, 250 + r2 * 88, 322, 5);
    x.fillStyle = isikli ? '#000' : '#c9ccce'; for (const q of [14, 356, 484]) x.fillRect(q, 134, 10, 366); x.fillRect(14, 134, 480, 9); x.fillRect(14, 488, 480, 14);
    if (!isikli) { x.fillStyle = 'rgba(200,220,235,.13)'; x.beginPath(); x.moveTo(60, 143); x.lineTo(190, 143); x.lineTo(90, 488); x.lineTo(24, 488); x.lineTo(24, 300); x.fill(); x.fillStyle = '#d8dadc'; x.fillRect(376, 300, 6, 60); }
    x.restore();
  });
  const dR = tuval(DW, DH, x => dukkanCiz(x, false)), dI = tuval(DW, DH, x => dukkanCiz(x, true)), dRt = doku(dR, true, false), dIt = doku(dI, true, false);
  D.yaziHazir(() => { dukkanCiz(dR.getContext('2d'), false); dukkanCiz(dI.getContext('2d'), true); dRt.needsUpdate = dIt.needsUpdate = true; });
  const dukkanMat = new T.MeshStandardMaterial({ map: dRt, emissiveMap: dIt, emissive: 0xffffff, emissiveIntensity: .2, roughness: .28, envMapIntensity: .8 });

  /* --- apartman --- */
  const Ce = new Map(), Mo = new Map(), Du = new Yigin(), Cat = new Yigin(), parca = (x, z, M = Ce) => { const a = `${x / 100 | 0},${z / 100 | 0}`; if (!M.has(a)) M.set(a, new Yigin()); return M.get(a); };
  const RENK = [0xe9dcc0, 0xd8bfa4, 0xc9cfc8, 0xe0cfa2, 0xc9a08c, 0xf0ece2, 0xaab9bf, 0xd8c3b0, 0xb9a58c, 0xdfe0dc], dG = new T.PlaneGeometry(1, 1), silG = new T.CylinderGeometry(1, 1, 1, 14), KAT = 3.1; let dk = 0;
  const cephe = (Y, w, h, d, renk, x, y, z) => { const a = rs(0, 4) | 0, b = rs(0, 4) | 0, is = rs(.6, 1); Y.kutu(w, h, d, renk, x, y + h / 2, z, 0, 0, 0, is, (i, u, v) => i >= 8 && i < 16 ? [.01, .01] : [(u * Math.max(1, Math.round((i < 8 ? d : w) / 3.3)) + a) / 4, (v * Math.round(h / KAT) + b) / 4]); };
  const catiMat = 0x8f4630, prizma = (() => { const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); return g; })();
  function bina(x, z, w, d, kat, nx, nz, { modern = rs() < .3, dukkan = true } = {}) {
    x += KX; z += KZ; const ekx = KX, ekz = KZ; KX = KZ = 0; const Y = parca(x, z, modern ? Mo : Ce), renk = modern ? rsec([0xf3f1ec, 0xe4ddd0, 0xc9ccce, 0xd9cfc0, 0x9a8f82]) : rsec(RENK), alt = 3.9, h = kat * KAT, en = nx ? d : w, der = nx ? w : d, ry = Math.atan2(nx, nz);
    D.yer = kati(x, z, nx ? 0 : 1, nx ? 1 : 0); Y.kutu(w, alt, d, 0x8d877c, x, alt / 2, z, 0, 0, 0, 0, () => [.01, .01]); cephe(Y, w, h, d, renk, x, alt, z); engel(x, z, w, d);
    const o = new T.Object3D(); o.position.set(x + nx * der / 2, 0, z + nz * der / 2); o.rotation.y = ry; o.updateMatrixWorld(); S.ust = Me.ust = Du.ust = o.matrixWorld;      // yerel: +z yola bakar
    const adet = !dukkan ? 0 : en > 12 ? 2 : 1, dg = en / adet;
    for (let i = 0; i < adet; i++) {
      const k = dk++ * 5 % DK.length, X = (i + .5) * dg - en / 2, u0 = k % 4 / 4, v0 = 1 - ((k / 4 | 0) + 1) / 3;
      Du.geo(dG, 0xffffff, X, 1.95, .03, 0, dg - .5, 3.7, 1, 0, 0, 0, (q, u, v) => [u0 + u / 4, v0 + v / 3]);
      if (rs() < .55) { const c = rsec([0x7a2a24, 0x2b4a3e, 0x37506a, 0x9c8450, 0x6a6862]); S.kutu(dg - .7, .06, 1.7, c, X, 2.72, .85, 0, .3); S.kutu(dg - .7, .26, .04, c, X, 2.36, 1.66); }
    }
    if (!dukkan) { S.kutu(2.6, 2.7, .1, 0x1c262c, 0, 1.4, .06, 0, 0, 0, .25); S.kutu(4, .18, 1.8, 0xe9e6df, 0, 3, .9); for (const s of [-1, 1]) S.kutu(en / 2 - 2.2, 1.7, .1, 0x2a343a, s * (en / 4 + .7), 1.9, .06, 0, 0, 0, .15); }
    for (const s of [-1, 1]) { const n = Math.floor(der / 3.4); for (let q = 0; q < n; q++) { const Z = -(q + .5) * der / n; S.kutu(.06, 1.5, der / n - 1.1, 0x27323a, s * (en / 2 + .02), 2, Z, 0, 0, 0, (q % 3 === 0) * .3); S.kutu(.12, .1, der / n - .8, 0xd9d3c6, s * (en / 2 + .04), 1.18, Z); } S.kutu(.16, .7, der, 0x6e6860, s * (en / 2 + .03), .35, -der / 2); } { const n = Math.floor(en / 3.4); for (let q = 0; q < n; q++) S.kutu(en / n - 1.1, 1.5, .06, 0x27323a, (q + .5) * en / n - en / 2, 2, -der - .02, 0, 0, 0, (q % 3 === 1) * .3); }
    S.kutu(en + .5, .22, .7, 0xb8b2a6, 0, alt, .12); S.kutu(en + .5, .3, .6, 0xc9c3b6, 0, alt + h, .1);
    // balkonlar
    const bay = Math.max(1, Math.round(en / 3.3)), bw = en / bay, tip = rs();
    for (let b = 0; b < bay; b++) {
      if (((b + dk) % 2 && bay > 2) || (modern && b % 2 === 0 && bay > 2)) { if (modern) continue; if (rs() < .5) for (let q = 0; q < kat; q++) if (rs() < .3) { const X = (b + .5) * bw - en / 2 + 1.25, Yk = alt + q * KAT + .7; S.kutu(.8, .55, .32, 0xd8d8d4, X, Yk, .2); S.geo(silG, 0x2a2c2e, X - .12, Yk, .37, 0, .21, .02, .21, Math.PI / 2); } continue; }
      for (let q = 0; q < kat; q++) {
        const X = (b + .5) * bw - en / 2, Yk = alt + q * KAT, bg = bw * .92; S.kutu(bg, .16, 1.25, 0xc2bcb0, X, Yk + .06, .62);
        if (modern) { S.kutu(bg, .95, .04, 0x9fb9c0, X, Yk + .62, 1.22); Me.kutu(bg, .05, .06, 0xd0d4d6, X, Yk + 1.12, 1.22); }
        else if (tip < .4) { S.kutu(bg, .85, .08, renk, X, Yk + .55, 1.2); for (const s of [-1, 1]) S.kutu(.08, .85, 1.2, renk, X + s * (bg / 2 - .04), Yk + .55, .62); Me.kutu(bg, .05, .05, 0x55595d, X, Yk + 1.05, 1.2); }
        else { Me.kutu(bg, .05, .05, 0x33373a, X, Yk + 1.05, 1.2); for (let c = 0; c <= 9; c++) Me.kutu(.025, .9, .025, 0x33373a, X - bg / 2 + bg * c / 9, Yk + .6, 1.2); for (const s of [-1, 1]) Me.kutu(.03, .05, 1.2, 0x33373a, X + s * bg / 2, Yk + 1.05, .62); }
        if (rs() < .28) for (let c = 0; c < 5; c++) S.kutu(.3, rs(.4, .75), .02, rsec([0xd8d6cf, 0x7a4a46, 0x5a6c7c, 0xc2b28a, 0x55585c]), X - bg / 2 + .5 + c * .46, Yk + 1.3, 1.28);
        else if (rs() < .3) S.geo(new T.IcosahedronGeometry(.2, 0), 0x3f5a2a, X + bg * .35, Yk + 1.12, 1.05, 0, 1.3);
      }
    }
    // çatı: kiremit veya teras; güneş enerjisi, çanak anten
    const ust = alt + h; S.ust = Me.ust = Du.ust = null;
    if (!modern && kat < 7 && rs() < .5) Cat.geo(prizma, catiMat, x, ust + 1.25, z, 0, w + 1, 2.3, d + 1);
    else {
      for (const [W, Dd, X, Z] of [[w, .2, 0, d / 2 - .1], [w, .2, 0, -d / 2 + .1], [.2, d, w / 2 - .1, 0], [.2, d, -w / 2 + .1, 0]]) S.kutu(W, .9, Dd, 0xb5afa3, x + X, ust + .45, z + Z);
      S.kutu(3, 2.4, 3, 0xbdb6a8, x + rs(-2, 2), ust + 1.2, z + rs(-2, 2));
      for (let q = 0; q < 2; q++) { const X = x + rs(-w / 3, w / 3), Z = z + rs(-d / 3, d / 3); S.kutu(1.8, .06, 1.6, 0x141c2a, X, ust + 1.1, Z, 0, .6); Me.geo(silG, 0xd6d8da, X, ust + 1.8, Z - .75, 0, .3, 1.7, .3, 0, Math.PI / 2); }
    }
    for (let q = 0; q < 2; q++) S.geo(new T.SphereGeometry(.45, 10, 5, 0, 6.3, 0, 1), 0xd9d9d5, x + nx * der * .4 + rs(-3, 3) * (nz ? 1 : 0), ust + 1.5, z + nz * der * .4 + rs(-3, 3) * (nx ? 1 : 0), .5, 1, .5, 1, 1.1);
    D.yer = null; KX = ekx; KZ = ekz;
  }

  /* --- yerleşim --- */
  // araç girişlerine ve duraklara ağaç konmaz
  const acikler = D.duraklar.map(d => [d.x + d.sx * 4.6, d.z + d.sz * 4.6, 10.5]), acik = (x, z) => acikler.some(a => Math.abs(x - a[0]) < a[2] && Math.abs(z - a[1]) < a[2]);
  const agaclar = [], agac = (x, z, b = rs(.85, 1.25), tur = rs() < .55 ? 0 : 1) => { x += KX; z += KZ; if (!acik(x, z)) agaclar.push({ x, z, b, tur, r: rs(0, 6.3) }); }, kat = () => 3 + (rs(0, 4) | 0);
  const lambalar = [], lamba = (x, z, dx, dz) => {        // dx,dz: yola bakan yön
    x += KX; z += KZ; if (acik(x, z)) return;
    D.yer = kati(x, z, Math.abs(dz), Math.abs(dx)); const ucu = new T.Vector3(x + dx * 2.1, 7, z + dz * 2.1).applyMatrix4(D.yer);
    Me.geo(silG, 0x3d4247, x, 3.6, z, 0, .075, 7.2, .075); Me.geo(silG, 0x3d4247, x, .4, z, 0, .14, .8, .14); Me.kutu(dx ? 2.2 : .07, .07, dz ? 2.2 : .07, 0x3d4247, x + dx * 1.05, 7.2, z + dz * 1.05);
    S.kutu(dx ? .75 : .26, .09, dz ? .75 : .26, 0xffd9a0, x + dx * 2.1, 7.13, z + dz * 2.1, 0, 0, 0, 2.2); lambalar.push(ucu.toArray()); D.yer = null;
  };
  const ciftLamba = (x, z, dx, dz) => {      // refüjde: iki yana uzanan kollar
    D.yer = kati(x, z, dz ? 0 : 1, dz ? 1 : 0); const b = D.yer; Me.geo(silG, 0x4a5056, x, 4.6, z, 0, .085, 9, .085); Me.geo(silG, 0x4a5056, x, .6, z, 0, .16, .9, .16);
    for (const s of [-1, 1]) { const X = x + s * dz * 2.6, Z = z + s * dx * 2.6, rz = dz ? s * .12 : 0, rx = dx ? -s * .12 : 0; Me.kutu(dz ? 2.7 : .08, .08, dx ? 2.7 : .08, 0x4a5056, x + s * dz * 1.3, 9.05, z + s * dx * 1.3, 0, rx, rz); S.kutu(dz ? 1 : .3, .1, dx ? 1 : .3, 0xffd9a0, X, 9.12, Z, 0, 0, 0, 2.2); lambalar.push(new T.Vector3(X, 9, Z).applyMatrix4(b).toArray()); } D.yer = null;
  };
  /* özel bloklar: her semt kendini belli etsin */
  const silindir = (r1, r2, h, renk, x, y, z, par = 24, Y = S, is = 0) => Y.geo(new T.CylinderGeometry(r1, r2, h, par), renk, x, y, z, 0, 1, 1, 1, 0, 0, is);
  const yaziLev = (ad, w, x, y, z, ry, zemin = '#0b3f7a') => { const t = levhaMat(D.yazi(ad, zemin, '#ffffff', 768, 96)); tabelalar.push(t); const l = new T.Mesh(new T.PlaneGeometry(w, w / 8), t); l.position.set(x, y, z); l.rotation.y = ry; l.updateMatrix(); l.applyMatrix4(D.yer); l.layers.enable(1); sahne.add(l); };
  const kamu = (ad, renk, nx, nz, kt = 5) => (cx, cz) => {          // büyük resmî bina: önü çim ve bayrak
    const Y = parca(cx, cz), w = nx ? 26 : 50, d = nx ? 50 : 26, h = kt * KAT, ox = cx - nx * 9, oz = cz - nz * 9, on = 13, ry = Math.atan2(nx, nz); serili(cim, 60, 60, cx, cz, .19, 6);
    KX = KZ = 0; Y.kutu(w + .6, 1, d + .6, 0x77726a, ox, .5, oz, 0, 0, 0, 0, () => [.01, .01]); cephe(Y, w, h, d, renk, ox, 1, oz); S.kutu(w + 1, .7, d + 1, 0xc9c3b6, ox, h + 1.3, oz); engel(ox, oz, w, d);
    const o = new T.Object3D(); o.position.set(ox + nx * on, 0, oz + nz * on); o.rotation.y = ry; o.updateMatrixWorld(); S.ust = o.matrixWorld;
    S.kutu(13, .5, 5, 0xd8d2c4, 0, 5, 2.4); for (let q = -2; q <= 2; q++) S.geo(silG, 0xe6e0d2, q * 2.8, 2.5, 4.3, 0, .28, 5, .28); for (let q = 0; q < 4; q++) S.kutu(13, .22, 6.4 - q * .5, 0xbcb6aa, 0, .11 + q * .22, 3.2 - q * .25); S.kutu(5, 3.2, .1, 0x1c262c, 0, 2.5, .06, 0, 0, 0, .3); S.ust = null;
    yaziLev(ad, nx || nz ? 16 : 16, ox + nx * (on + .35), h - 1.2, oz + nz * (on + .35), ry);
    for (const q of [-9, 9]) { const X = cx + nx * 22 + (nz ? q : 0), Z = cz + nz * 22 + (nx ? q : 0); Me.geo(silG, 0xd0d3d6, X, 5, Z, 0, .06, 10, .06); S.kutu(nx ? .04 : 1.9, 1.25, nx ? 1.9 : .04, 0xc8102e, X + (nx ? 0 : 1), 9.2, Z + (nx ? 1 : 0)); }
    for (const q of [-24, -16, 16, 24]) { agac(cx + nx * 23 + (nz ? q : 0), cz + nz * 23 + (nx ? q : 0), 1.2); agac(cx - nx * 27 + (nz ? q : 0), cz - nz * 27 + (nx ? q : 0), 1.1); }
  };
  const stadyum = (cx, cz) => {
    duzlem(cim, 40, 26, cx, cz, .2, 5); const duvar = [];
    for (let q = 0; q < 44; q++) { const a = q / 44 * 6.2832, c = Math.cos(a), si = Math.sin(a), b = Math.atan2(c, si); for (let k = 0; k < 5; k++) S.kutu(4.6, 1.2, 1.7, q % 4 < 2 ? 0x9b2320 : 0xe4dfd3, cx + c * (21.5 + k * 1.7), .8 + k * 1.1, cz + si * (16.5 + k * 1.7), b); S.kutu(4.6, 10, .5, 0xd6d1c6, cx + c * 30.4, 5, cz + si * 25.4, b); if (q % 2) S.kutu(.5, 11.4, .9, 0x8f2a25, cx + c * 30.9, 5.7, cz + si * 25.9, b); S.kutu(4.8, .16, 7, 0xe9ebec, cx + c * 27.4, 10.6, cz + si * 22.4, b, .14); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = cx + a * 22, Z = cz + b * 20.5; Me.geo(silG, 0x7c8388, X, 11, Z, 0, .28, 22, .28); S.kutu(4.4, 2.6, .4, 0xfff4dc, X, 22.5, Z, Math.atan2(-a, -b), .3, 0, 1.8); }
    for (const x of [-18.6, 18.6]) Me.kutu(.12, 2.2, 6, 0xe8e8e8, cx + x, 1.3, cz); for (const [w, d, x, z] of [[.12, 24, 0, 0], [38, .12, 0, 12], [38, .12, 0, -12]]) S.kutu(w, .02, d, 0xf2f2ee, cx + x, .22, cz + z);
    yaziLev('ŞEHİR STADYUMU', 18, cx, 8.2, cz - 26.5, Math.PI, '#7d1a18'); engel(cx, cz, 61, 26); engel(cx, cz, 38, 51);
  };
  const pazar = (cx, cz) => {                                       // tenteli pazar tezgâhları
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { if (!a) continue; const x = cx + a * 8, z = cz + b * 8, r = rsec([0xb8322a, 0x2f6d8f, 0xe8e2d2, 0x3d7a4a, 0xd79a2b]); S.kutu(5.6, .05, 5.4, r, x, 3, z, 0, .1); S.kutu(5.6, .3, .04, 0xf0ead9, x, 2.6, z - 2.7); for (const p of [-2.6, 2.6]) for (const q of [-2.5, 2.5]) Me.kutu(.06, 3, .06, 0x8a8f93, x + p, 1.5, z + q); for (const q of [-1.6, 1.6]) { S.kutu(4.8, .8, 1.1, 0x7a5a3a, x, .6, z + q); for (let k = 0; k < 6; k++) S.kutu(.7, .28, .9, rsec([0xc2391b, 0xe08a1a, 0x5c8a2c, 0x7a2f4e, 0xe3c53a, 0xb9c98a]), x - 2 + k * .8, 1.12, z + q); } S.kutu(.3, .12, .3, 0xffe2b0, x, 2.7, z, 0, 0, 0, 2); }
    yaziLev('SEMT PAZARI', 12, cx, 4.6, cz + 29, 0, '#1f6b3a'); for (const x of [-6, 6]) Me.geo(silG, 0x8a8f93, cx + x, 2.7, cz + 28.9, 0, .1, 5.4, .1); engel(cx - 16, cz, 23, 54); engel(cx + 16, cz, 23, 54);
  };
  const meydan = (cx, cz) => {                                      // saat kulesi
    const tas = 0xd2c8b2; S.kutu(12, .5, 12, 0xaaa496, cx, .35, cz); S.kutu(9, .5, 9, 0xb8b2a4, cx, .85, cz); S.kutu(4.6, 9, 4.6, tas, cx, 5.5, cz); S.kutu(5.4, .5, 5.4, 0xe2dccd, cx, 10.2, cz); S.kutu(3.7, 7, 3.7, tas, cx, 13.8, cz); S.kutu(4.5, .5, 4.5, 0xe2dccd, cx, 17.4, cz); S.kutu(2.6, 3, 2.6, tas, cx, 19, cz); S.geo(new T.SphereGeometry(1.7, 20, 10, 0, 6.3, 0, 1.57), 0x6d7f82, cx, 20.5, cz); Me.geo(new T.ConeGeometry(.12, 1.6, 6), 0xc7a24a, cx, 22.8, cz);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, s1 = Math.sin(a), c1 = Math.cos(a); S.geo(new T.CircleGeometry(1.25, 24), 0xfff3d8, cx + s1 * 1.88, 15.3, cz + c1 * 1.88, a, 1, 1, 1, 0, 0, .8); S.kutu(.1, .9, .03, 0x111, cx + s1 * 1.91, 15.65, cz + c1 * 1.91, a); S.kutu(.1, .65, .03, 0x111, cx + s1 * 1.91 + c1 * .25, 15.3, cz + c1 * 1.91 - s1 * .25, a, 0, 1.57); S.kutu(1.4, 2.8, .1, 0x1c262c, cx + s1 * 2.32, 2.6, cz + c1 * 2.32, a, 0, 0, .3); }
    engel(cx, cz, 12, 12); for (let q = 0; q < 16; q++) { const a = q / 16 * 6.283; agac(cx + Math.cos(a) * 25, cz + Math.sin(a) * 25, 1.1); if (q % 2) { S.kutu(1.7, .07, .5, 0x6e4a2c, cx + Math.cos(a) * 17, .65, cz + Math.sin(a) * 17, -a + 1.57); Me.kutu(1.5, .45, .3, 0x33373a, cx + Math.cos(a) * 17, .4, cz + Math.sin(a) * 17, -a + 1.57); } }
  };
  /* oyuncunun uğradığı yerler: otopark, yıkama + çay bahçesi + galeri, benzinlik */
  const rampa = (x, z, w, d) => S.kutu(d ? 1.3 : w, .05, d || 1.3, 0x5b5e60, x, .1, z, 0, d ? 0 : .12 * Math.sign(z % 80 - 40), d ? -.12 * Math.sign(x % 80 - 40) : 0), citle = (x, z, w, d) => { S.kutu(w, .7, d, 0xb9b2a4, x, .5, z); Me.kutu(w, .06, d < 1 ? .06 : d, 0x3c4146, x, 1.35, z); Me.kutu(w, .06, d < 1 ? .06 : d, 0x3c4146, x, 1.1, z); engel(x, z, w, d); };
  // eski ölçülerle (cx, cz çevresinde) çizilmiş mekânı yeni yerine taşır; .mat aynı işi sahnedeki nesneler için yapar
  const tasi = (m, cx, cz, X, Z) => { const kx = X - cx, kz = Z - cz; Object.assign(m, { kx, kz, x: m.x + kx, z: m.z + kz, mat: kati(X, Z).multiply(new T.Matrix4().makeTranslation(kx, 0, kz)) }); for (const k of m.kapilar) { k.x += kx; k.z += kz; } if (m.ic) m.ic = m.ic.map((v, i) => v + (i < 2 ? kx : kz)); return m; };
  const kos = (i, j, q) => [i * ara + (q[1] === 'w' ? 44 : ara - 44), j * ara + (q[0] === 'n' ? 44 : ara - 44)];
  D.mekan = {
    otopark: tasi({ ad: 'Otopark', x: 280, z: 200, dolu: [266, 270.5, 275, 284, 288.5], kapilar: [{ a: [5, 1], b: [5, 2], x: 314, z: 200 }] }, 280, 200, ...kos(4, 1, 'se')),
    yikama: tasi({ ad: 'Oto yıkama', ic: [166, 234, 334, 370], x: 200, z: 360, masa: { x: 206, z: 377 }, galeri: [[184, 338], [200, 338], [216, 338]], kapilar: [{ a: [5, 0], b: [5, 1], x: 234, z: 360 }] }, 200, 360, ...kos(4, 0, 'se')),
    pompa: tasi({ ad: 'Benzinlik', ic: [246, 270, 87, 137], x: 258, z: 112, kapilar: [{ a: [0, 2], b: [0, 1], x: 246, z: 118 }, { a: [0, 1], b: [1, 1], x: 258, z: 86 }] }, 280, 120, ...kos(0, 1, 'nw'))
  };
  { const { otopark: o, pompa: p } = D.mekan; o.park = { x: 279.5 + o.kx, z: 196 + o.kz, dx: 0, dz: 1 }; Object.assign(p, { x0: 246 + p.kx, x1: 270 + p.kx, z0: 87 + p.kz, z1: 135 + p.kz }); }
  for (const m of Object.values(D.mekan)) for (const k of m.kapilar) acikler.push([k.x, k.z, 14]);
  const ampul = (x0, z0, x1, z1, y) => { for (let q = 0; q <= 12; q++) { const t = q / 12; S.geo(kureG, 0xffb84d, x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * .7, z0 + (z1 - z0) * t, 0, .045, .045, .045, 0, 0, 2.2); } }, kureG = new T.SphereGeometry(1, 8, 6);
  const otopark = (cx, cz) => {
    const x0 = cx - 40, z0 = cz - 40, Y = D.yer; for (let k = 0; k < 4; k++) { bina(x0 + 17.6 + k * 15, z0 + 17, 14.6, 12, kat(), 0, -1); if (k === 1 || k === 2) bina(x0 + 17, z0 + 17.6 + k * 15, 12, 14.6, kat(), -1, 0); }
    duzlem(asfalt, 50, 50, 289, 209, .17, 9); lamba(300, 186, 0, 1); lamba(265, 222, 1, 0); D.yer = Y;
    for (let k = 0; k < 8; k++) S.kutu(.12, .02, 6.4, 0xd9d5c8, 263.8 + k * 4.5, .18, 190.6); S.kutu(31.5, .02, .12, 0xd9d5c8, 279.5, .18, 187.4);
    citle(313.2, 187.6, .3, 6.5); citle(313.2, 218, .3, 16); citle(266.8, 233.2, 6, .3); citle(297, 233.2, 16, .3); engel(274.4, 197, 2.4, 2.4); engel(270.5, 190.6, 2.2, 6.2); engel(288.5, 190.6, 2.2, 6.2); rampa(314.2, 200, 0, 19); rampa(280, 234.2, 19);
    for (const [x, z] of [[313.2, 190.8], [313.2, 210], [269.8, 233.2], [289, 233.2]]) { S.kutu(.5, 5, .5, 0x8c231c, x, 2.5, z); engel(x, z, .6, .6); }
    yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 313.5, 4.4, 200.4, Math.PI / 2, '#8c231c'); yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 279.4, 4.4, 233.5, 0, '#8c231c'); yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 279.4, 4.4, 232.9, Math.PI, '#8c231c');
    S.kutu(3.6, 2.7, 3.2, 0xe3c987, 306, 1.5, 226); S.kutu(4.2, .2, 3.8, 0x8f4630, 306, 2.95, 226); S.kutu(.06, 1, 1.8, 0xffdf9e, 304.18, 1.9, 226, 0, 0, 0, .8); engel(306, 226, 3.8, 3.4);
    for (const z of [217, 222]) { S.kutu(.5, .07, 1.7, 0x6e4a2c, 311, .62, z); Me.kutu(.4, .45, 1.5, 0x33373a, 311, .38, z); } agac(310, 230, 1); agac(267, 230, 1); D.yer = Y;
  };
  const yikama = (cx, cz) => {
    const Y = D.yer; duzlem(asfalt, 68, 43, cx, 348.4, .17, 9); duzlem(cim, 60, 15, cx, 379, .18, 6); duzlem(kaldirim, 13, 9, 207, 377, .2, 3.2);
    rampa(234.2, 360, 0, 18); citle(166.3, 361, .3, 42);
    // yıkama tüneli
    for (const x of [195.4, 204.6]) for (const z of [356.2, 363.8]) { S.kutu(.4, 4.4, .4, 0xe9ecee, x, 2.3, z); engel(x, z, .5, .5); } S.kutu(10.4, .35, 8.8, 0x1f6fa8, cx, 4.65, cz); S.kutu(10.6, .12, 9, 0xf2f4f5, cx, 4.45, cz); for (const z of [-2.4, 2.4]) S.kutu(8, .05, .25, 0xeaf4ff, cx, 4.36, cz + z, 0, 0, 0, 1.6);
    S.kutu(9, 1.1, .12, 0x2a86c2, cx, .75, 356.1); S.kutu(9, 1.1, .12, 0x2a86c2, cx, .75, 363.9); engel(cx, 356.1, 9, .3); engel(cx, 363.9, 9, .3); S.kutu(9, .02, 5, 0x3d4a52, cx, .19, cz); for (const s of [-1, 1]) yaziLev('PIRIL OTO YIKAMA', 8.6, cx + s * 5.35, 5.3, cz, s * Math.PI / 2, '#1f6fa8');
    // galeri
    S.kutu(56, 4.6, .5, 0xe9e6df, cx, 2.4, 329); S.kutu(57, .3, 1.2, 0x20242a, cx, 4.8, 329.3); yaziLev('YILDIZ OTO GALERİ', 20, cx, 3.6, 329.4, 0, '#20242a'); for (const [x, z] of D.mekan.yikama.galeri) { S.kutu(5.4, .14, 8.4, 0xcfcac0, x, .22, z); S.kutu(4.8, .06, .5, 0xfff1d0, x, 4.62, 329.9, 0, 0, 0, 1.6); } engel(cx, 335.4, 58, 15); ampul(174, 343, 226, 343, 5.2); for (const x of [174, 200, 226]) { Me.kutu(.1, 5.1, .1, 0x3c4146, x, 2.6, 343); }
    // çay bahçesi
    S.kutu(5, 3, 4.4, 0x7a5233, 221, 1.6, 379); S.kutu(6, .2, 5.6, 0x8f4630, 220.8, 3.2, 379); S.kutu(.06, 1.3, 3, 0xffd996, 218.47, 1.8, 379, 0, 0, 0, 1); S.kutu(.7, .1, 3.4, 0x54371f, 218.2, 1.1, 379); D.yer = Y; yaziLev('ÇAY BAHÇESİ', 4.4, 218.1, 3, 379, -Math.PI / 2, '#1f6b3a'); engel(221, 379, 6, 5);
    for (const [x, z] of [[206, 377], [198, 380], [212, 382.5]]) { S.geo(silG, 0xa83228, x, .92, z, 0, .72, .05, .72); Me.geo(silG, 0x33373a, x, .55, z, 0, .05, .7, .05); Me.geo(silG, 0x33373a, x, .23, z, 0, .3, .04, .3); for (let q = 0; q < 4; q++) { const a = q * 1.571 + .785, X = x + Math.cos(a) * 1.22, Z = z + Math.sin(a) * 1.22; S.kutu(.42, .06, .42, 0x9a7344, X, .62, Z, -a); Me.kutu(.34, .42, .34, 0x4a3a26, X, .4, Z, -a); } engel(x, z, 2.6, 2.6); Me.geo(silG, 0x33373a, x, 1.9, z, 0, .03, 2.1, .03); S.geo(new T.ConeGeometry(1.75, .55, 8), 0xb03a2a, x, 3.05, z); }
    for (const [x, z] of [[199, 373.5], [214, 373.5], [199, 385], [214, 385]]) Me.kutu(.1, 3.7, .1, 0x3c4146, x, 1.9, z); ampul(199, 373.5, 214, 373.5, 3.6); ampul(199, 385, 214, 385, 3.6); ampul(199, 373.5, 214, 385, 3.6); ampul(214, 373.5, 199, 385, 3.6);
    lamba(190, 373, 0, -1); lamba(222, 372, 0, -1); for (const x of [174, 181, 188, 228]) agac(x, 381, 1.2); agac(172, 332, 1); agac(230, 332, 1); D.yer = Y;
  };
  const pompa = (cx, cz) => {
    const x0 = cx - 40, z0 = cz - 40, Y = D.yer; for (let k = 0; k < 4; k++) { const q = 17.6 + k * 15; if (k > 1) bina(x0 + q, z0 + 17, 14.6, 12, kat(), 0, -1); bina(x0 + q, z0 + 63, 14.6, 12, kat(), 0, 1); if (k === 1 || k === 2) bina(x0 + 63, z0 + q, 12, 14.6, kat(), 1, 0); }
    duzlem(asfalt, 24, 48, 258, 110.2, .17, 9); D.yer = Y; rampa(245.8, 117, 0, 30); rampa(258, 85.8, 21);
    S.kutu(15, .5, 14, 0xf2f3f3, 258, 5.1, 113); S.kutu(15.2, .28, 14.2, 0xc0392b, 258, 5.1, 113); for (const x of [-4.6, 4.6]) S.kutu(.5, .05, 10, 0xeaf4ff, 258 + x, 4.83, 113, 0, 0, 0, 1.8);
    S.kutu(1.3, .24, 11, 0xb8b2a6, 258, .28, 113); engel(258, 113, 1.4, 11); for (const z of [108.6, 117.4]) S.kutu(.4, 4.8, .4, 0xd9dcde, 258, 2.6, z);
    for (const z of [111, 115]) { S.kutu(.75, 1.75, .95, 0xc0392b, 258, 1.25, z); S.kutu(.8, .5, .7, 0x11181c, 258, 1.65, z); S.kutu(.82, .2, .5, 0x9fe8b0, 258, 1.7, z, 0, 0, 0, .9); for (const s of [-1, 1]) { S.kutu(.08, .3, .12, 0x15171a, 258 + s * .42, 1.2, z + .25); S.geo(new T.TorusGeometry(.3, .03, 5, 12, 3.4), 0x15171a, 258 + s * .42, .95, z, Math.PI / 2, 1, 1, 1, 0, 3.1); } }
    S.kutu(7.6, 4, 17, 0xe9e6df, 274.4, 2.1, 113); S.kutu(8.2, .4, 17.6, 0xc0392b, 274.4, 4.2, 113); S.kutu(.06, 2.2, 13, 0xffe2a8, 270.56, 1.6, 113, 0, 0, 0, .9); for (let q = -6; q <= 6; q += 2) S.kutu(.1, 2.3, .1, 0x33373a, 270.52, 1.6, 113 + q); engel(274.4, 113, 8, 17); yaziLev('MARKET', 6, 270.3, 3.35, 113, -Math.PI / 2, '#c0392b');
    S.kutu(.3, 7, 2.6, 0xf2f3f3, 249, 3.6, 91); engel(249, 91, .8, 2.8); for (const s of [-1, 1]) { yaziLev('GÜL PETROL', 2.5, 249 + s * .17, 6.6, 91, s * Math.PI / 2, '#c0392b'); yaziLev('MOTORİN', 2.3, 249 + s * .17, 5.7, 91, s * Math.PI / 2, '#20242a'); }
  };
  const park = (cx, cz) => {
      serili(cim, 56, 56, cx, cz, .19, 6); duzlem(kaldirim, 56, 4, cx, cz, .22, 3.2); duzlem(kaldirim, 4, 56, cx, cz, .23, 3.2);
      S.geo(new T.CylinderGeometry(5, 5.2, .8, 36, 1, true), 0xa8a294, cx, .55, cz); S.geo(new T.RingGeometry(4.5, 5.05, 36), 0xb8b2a4, cx, .95, cz, 0, 1, 1, 1, -Math.PI / 2); S.geo(new T.CylinderGeometry(.5, .8, 1.8, 16), 0xa8a294, cx, .9, cz); S.geo(new T.CylinderGeometry(1.6, .3, .4, 20), 0xa8a294, cx, 1.9, cz);
      const su = new T.Mesh(new T.CircleGeometry(4.6, 32), new T.MeshStandardMaterial({ color: 0x16393f, roughness: .06, metalness: .1 })); su.rotation.x = -Math.PI / 2; su.position.set(W(cx, cz).x, .8, W(cx, cz).z); sahne.add(su); engel(cx, cz, 9, 9);
      for (let a = 0; a < 40; a++) { const x = rs(-26, 26), z = rs(-26, 26); if (Math.abs(x) > 4 && Math.abs(z) > 4 && Math.hypot(x, z) > 10) agac(cx + x, cz + z, rs(1, 1.6)); }
      for (const a of [-16, 16]) for (const s of [-1, 1]) { S.kutu(1.7, .07, .5, 0x6e4a2c, cx + a, .65, cz + s * 2.8); S.kutu(1.7, .5, .06, 0x6e4a2c, cx + a, 1, cz + s * 3.05); Me.kutu(1.5, .45, .3, 0x33373a, cx + a, .4, cz + s * 2.85); }
  };
  const cami = (cx, cz) => {
      const tas = 0xcfc6b2, kur = 0x6d7f82, pc = 0x1c262c, kb = (r, x, y, z) => { S.geo(new T.CylinderGeometry(r * 1.04, r * 1.04, r * .28, 32), tas, x, y + r * .14, z); S.geo(new T.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), kur, x, y + r * .28, z); Me.geo(new T.ConeGeometry(r * .05, r * .28, 6), 0xc7a24a, x, y + r * 1.4, z); };
      S.kutu(24, 9, 24, tas, cx, 4.5, cz); S.kutu(25, .5, 25, 0xddd5c3, cx, 9.1, cz); S.kutu(19, 3, 19, tas, cx, 10.7, cz); kb(9, cx, 12, cz); for (const a of [-9.6, 9.6]) for (const b of [-9.6, 9.6]) kb(2.3, cx + a, 9.3, cz + b);
      for (let q = 0; q < 20; q++) { const a = q / 20 * 6.283; S.kutu(.75, 1.5, .1, pc, cx + Math.sin(a) * 9.4, 13.3, cz + Math.cos(a) * 9.4, a, 0, 0, .35); }
      for (const s of [-1, 1]) for (let q = -2; q <= 2; q++) for (const y of [2.8, 6.4]) { S.kutu(1.5, 2.2, .1, pc, cx + q * 4.4, y, cz + s * 12.02, 0, 0, 0, .3); S.kutu(.1, 2.2, 1.5, pc, cx + s * 12.02, y, cz + q * 4.4, 0, 0, 0, .3); }
      for (let q = -2; q <= 2; q++) { kb(1.9, cx + q * 4.6, 5, cz - 14.6); for (const y of [-1, 1]) S.geo(silG, 0xe2dccd, cx + q * 4.6 + y * 2.2, 2.5, cz - 16.6, 0, .26, 5, .26); } S.kutu(23, .5, 4.6, tas, cx, 5, cz - 14.5);
      for (const a of [-15, 15]) { const X = cx + a, Z = cz - 11; S.geo(silG, tas, X, 4, Z, 0, 1.7, 8, 1.7); S.geo(new T.CylinderGeometry(1, 1.15, 24, 18), tas, X, 19, Z); for (const y of [17, 24]) { S.geo(new T.CylinderGeometry(1.75, 1.1, 1, 18), 0xddd5c3, X, y, Z); S.geo(new T.CylinderGeometry(1.75, 1.75, .8, 18, 1, true), 0xddd5c3, X, y + .8, Z); S.geo(new T.TorusGeometry(1.5, .07, 4, 14), 0xffe0a8, X, y - .4, Z, 0, 1, 1, 1, Math.PI / 2, 0, 1.4); } S.geo(new T.ConeGeometry(1.2, 6.5, 18), kur, X, 34.2, Z); Me.geo(new T.ConeGeometry(.12, 1.4, 6), 0xc7a24a, X, 38, Z); }
      engel(cx, cz - 2, 33, 30); for (let a = -24; a <= 24; a += 8) { agac(cx + a, cz + 24); if (Math.abs(a) > 9) agac(cx + a, cz - 24); if (Math.abs(a) < 20) { agac(cx - 24, cz + a); agac(cx + 24, cz + a); } }
  };
  /* --- semt parçaları: her blok dört parça (68x68) ve aralarında yeşil geçitten oluşur --- */
  const evler = (cx, cz, yon, o = {}) => { for (const [a, b] of yon) for (let k = 0; k < 4; k++) { const q = -22.4 + k * 15; if (yon.length > 1 && !a && k === (yon.find(y => y[0])?.[0] > 0 ? 3 : 0) && o.kose !== false) { bina(cx + q, cz + b * 23, 14.6, 12, o.kat || kat() + 1, a, b, o); continue; } if (yon.length > 1 && a && k === (yon.find(y => y[1])[1] > 0 ? 3 : 0)) continue; a ? bina(cx + a * 23, cz + q, 12, 14.6, o.kat || kat(), a, b, o) : bina(cx + q, cz + b * 23, 14.6, 12, o.kat || kat(), a, b, o); } };
  const cimen = (cx, cz, w = 60, d = 60) => serili(cim, w, d, cx, cz, .19, 6), cit = (x, z, w, d) => { S.kutu(w, .9, d, 0x44592c, x, .6, z); };
  const mahalle = (cx, cz, yon) => { evler(cx, cz, yon); for (let a = 0; a < 6; a++) agac(cx + rs(-12, 12), cz + rs(-12, 12)); };
  const carsi = (cx, cz, yon) => { evler(cx, cz, yon, { modern: rs() < .5, kat: 5 + (rs(0, 3) | 0) }); for (let a = 0; a < 4; a++) agac(cx + rs(-12, 12), cz + rs(-12, 12)); };
  const site = (cx, cz) => {                    // yeşillik içinde yüksek bloklar
    cimen(cx, cz, 64, 64); const m = rs() < .7; for (const [x, z] of [[-15, -15], [15, -12], [-12, 15], [17, 17]]) if (rs() < .82) { bina(cx + x, cz + z, 15, 15, 7 + (rs(0, 6) | 0), 0, z > 0 ? 1 : -1, { modern: m, dukkan: false }); D.yer = null; }
    for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283; agac(cx + Math.cos(a) * 31, cz + Math.sin(a) * 31, rs(.9, 1.3)); }
  };
  const villa = (cx, cz) => {
    cimen(cx, cz, 64, 64); for (const [x, z] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) { const Y = D.yer, r = rsec([0xf2ede2, 0xe9d9bd, 0xe4c9a8, 0xdfe3e0]), k = 1 + (rs() < .6), X = cx + x, Z = cz + z, w = rs(11, 13), d = rs(10, 12); D.yer = kati(X, Z); cephe(parca(X, Z), w, k * KAT + .4, d, r, X, 0, Z); Cat.geo(prizma, 0x9a4a30, X, k * KAT + 1.7, Z, 0, w + 1.6, 2.8, d + 1.6); S.kutu(3, 2.6, .1, 0x5a3a22, X, 1.3, Z + Math.sign(z) * (d / 2 + .02)); S.kutu(5, .16, 2.6, 0xe9e6df, X, 2.9, Z + Math.sign(z) * (d / 2 + 1.2)); for (const s of [-2.3, 2.3]) S.geo(silG, 0xe9e6df, X + s, 1.5, Z + Math.sign(z) * (d / 2 + 2.3), 0, .12, 2.9, .12); engel(X, Z, w, d); D.yer = Y; cit(X, Z + Math.sign(z) * 13, 26, .7); agac(X + 10, Z + 8, .8); agac(X - 10, Z - 7, 1); agac(X + 9, Z - 9, .9, rs() < .4 ? 2 : 1); }
  };
  const camMat = (() => { const N = 256, c = tuval(N, N, x => { const g = x.createLinearGradient(0, 0, N, N); g.addColorStop(0, '#5d7f92'); g.addColorStop(1, '#3c5a6c'); x.fillStyle = g; x.fillRect(0, 0, N, N); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { x.fillStyle = `rgba(${rsec(['255,255,255', '10,20,30', '120,170,190'])},${rs(0, .16)})`; x.fillRect(a * 64, b * 64, 64, 64); } x.fillStyle = '#c9d2d6'; for (let a = 0; a < 4; a++) { x.fillRect(a * 64, 0, 3, N); x.fillRect(0, a * 64, N, 7); } }), i = tuval(N, N, x => { x.fillStyle = '#000'; x.fillRect(0, 0, N, N); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (rs() < .55) { x.fillStyle = rsec(['#c98f4a', '#e0c08a', '#8fa8b8']); x.globalAlpha = rs(.4, 1); x.fillRect(a * 64 + 4, b * 64 + 8, 58, 54); x.globalAlpha = 1; } }); return new T.MeshStandardMaterial({ map: doku(c), emissiveMap: doku(i), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: .12, metalness: .55, envMapIntensity: 1.5 }); })(), Cam = new Yigin();
  const camKule = (x, z, w, d, h, renk = 0xffffff) => { const Y = D.yer; D.yer = kati(x, z); Cam.kutu(w, h, d, renk, x, h / 2 + 4.6, z, 0, 0, 0, 0, (i, u, v) => i >= 8 && i < 16 ? [.01, .01] : [u * Math.round((i < 8 ? d : w) / 7), v * Math.round(h / 13)]); S.kutu(w + .8, 4.4, d + .8, 0x2b3238, x, 2.2, z); S.kutu(w + 1.4, .5, d + 1.4, 0xd6dadc, x, 4.5, z); S.kutu(w + .3, 1.2, d + .3, 0xd6dadc, x, h + 5.1, z); S.kutu(w * .4, 3, d * .4, 0xb8bec2, x, h + 6.5, z); for (const s of [-1, 1]) { S.kutu(w - 1, 3, .06, 0xffe2b0, x, 2.3, z + s * (d / 2 + .42), 0, 0, 0, .5); S.kutu(.06, 3, d - 1, 0xffe2b0, x + s * (w / 2 + .42), 2.3, z, 0, 0, 0, .5); } Me.geo(silG, 0xb0b6ba, x, h + 11, z, 0, .1, 7, .1); engel(x, z, w + 1, d + 1); D.yer = Y; };
  const plaza = (cx, cz) => {
    serili(kaldirim, 66, 66, cx, cz, .17, 2.2); const k = rs() < .5; camKule(cx - 13, cz - 12, 22, 22, 13 * (2 + (rs(0, 3) | 0)), 0xffffff); camKule(cx + 15, cz + 13, 20, 24, 13 * (1 + (rs(0, 3) | 0)), k ? 0xd9e6e0 : 0xe8d9c0);
    for (const [x, z] of [[-14, 18], [16, -16]]) { S.kutu(12, .6, 12, 0xb9b2a4, cx + x, .4, cz + z); S.kutu(11.4, .2, 11.4, 0x55703a, cx + x, .68, cz + z); for (const q of [-3.4, 3.4]) agac(cx + x + q, cz + z + q * .6, 1); engel(cx + x, cz + z, 12, 12); }
  };
  const avm = (cx, cz) => {
    serili(kaldirim, 66, 66, cx, cz, .17, 2.2); S.kutu(58, 15, 40, 0xe6e3dc, cx, 7.5, cz - 6); S.kutu(59, 1, 41, 0xc0392b, cx, 15.2, cz - 6); Cam.kutu(26, 13, 6, 0xffffff, cx, 6.6, cz + 15, 0, 0, 0, 0, (i, u, v) => [u * 3, v]); S.kutu(28, .8, 9, 0x2b3238, cx, 13.4, cz + 16); engel(cx, cz - 4, 59, 46);
    for (const x of [-21, 21]) { S.kutu(13, 5.4, .1, rsec([0x1b3c5c, 0x5b1f47, 0x25523d]), cx + x, 9.6, cz + 14.1); S.kutu(12.2, 3, .06, 0xffe7bd, cx + x, 3, cz + 14.1, 0, 0, 0, .8); } yaziLev('ŞEHİR AVM', 20, cx, 11.4, cz + 20.7, 0, '#c0392b'); yaziLev('ŞEHİR AVM', 20, cx + 29.8, 11.4, cz - 6, Math.PI / 2, '#c0392b'); yaziLev('ŞEHİR AVM', 20, cx, 11.4, cz - 26.6, Math.PI, '#c0392b');
    for (let q = -24; q <= 24; q += 12) agac(cx + q, cz + 28, 1);
  };
  const otel = (cx, cz, yon) => {               // sahile bakan beyaz otel, önünde havuz
    const [a, b] = yon.find(y => y[1]) || yon[0]; cimen(cx, cz, 64, 64); bina(cx, cz - b * 12, 44, 15, 6 + (rs(0, 4) | 0), a, b, { modern: true, dukkan: false }); D.yer = kati(cx, cz);
    S.kutu(24, .3, 11, 0xe9e4d8, cx, .28, cz + b * 12); S.kutu(21, .06, 8, 0x2fa3b8, cx, .44, cz + b * 12); for (let q = -9; q <= 9; q += 4.5) for (const s of [-1, 1]) { S.kutu(.8, .3, 1.9, 0xf4f4f0, cx + q, .55, cz + b * 12 + s * 6.6); S.geo(new T.ConeGeometry(1.4, .5, 8), rsec([0xe8e2d2, 0xc0392b, 0x2f6d8f]), cx + q + 1.4, 2.5, cz + b * 12 + s * 6.8); Me.geo(silG, 0xdddddd, cx + q + 1.4, 1.3, cz + b * 12 + s * 6.8, 0, .03, 2.4, .03); }
    for (const q of [-28, -20, 20, 28]) agac(cx + q, cz + b * 27, 1.15, 3); for (const q of [-28, 28]) agac(cx + q, cz + b * 8, 1, 3); yaziLev('OTEL MAVİ', 12, cx, 5.6, cz - b * 4.2, b > 0 ? 0 : Math.PI, '#0f6b73');
  };
  const kafe = (cx, cz, yon) => {               // bahçeli kafeler
    const b = (yon.find(y => y[1]) || [0, 1])[1]; serili(kaldirim, 64, 64, cx, cz, .17, 2.2);
    for (const [k, x] of [-20, 0, 20].entries()) { const r = [0x8f4630, 0x25523d, 0x1b3c5c][k]; S.kutu(16, 4.6, 12, [0xf0e6d2, 0xe9e6df, 0xe3d2b0][k], cx + x, 2.4, cz - b * 8); S.kutu(17, .4, 13, r, cx + x, 4.8, cz - b * 8); S.kutu(14, 2.8, .1, 0xffe0a6, cx + x, 2, cz - b * 1.95, 0, 0, 0, .7); S.kutu(15.4, .08, 5, r, cx + x, 3.4, cz + b * .6, 0, b * .14); yaziLev(['BALIKÇI', 'SAHİL KAFE', 'DONDURMACI'][k], 8, cx + x, 4.1, cz + b * 3.2, b > 0 ? 0 : Math.PI, ['#1b3c5c', '#25523d', '#8c231c'][k]); }
    engel(cx, cz - b * 8, 57, 12.6); for (let q = -24; q <= 24; q += 8) for (const z of [8, 15]) { S.geo(silG, 0xf0ead9, cx + q, .95, cz + b * z, 0, .6, .05, .6); Me.geo(silG, 0x33373a, cx + q, .55, cz + b * z, 0, .05, .75, .05); for (const s of [-1, 1]) S.kutu(.45, .5, .45, 0x7a5233, cx + q + s, .45, cz + b * z); if ((q / 8 + z) % 2) { Me.geo(silG, 0xdddddd, cx + q, 1.7, cz + b * z, 0, .035, 2.6, .035); S.geo(new T.ConeGeometry(1.9, .6, 8), rsec([0xe8e2d2, 0xc0392b, 0xe08a1a]), cx + q, 3.05, cz + b * z); } }
    for (const q of [-28, -10, 10, 28]) agac(cx + q, cz + b * 24, 1.1, 3); for (let q = -26; q <= 26; q += 13) agac(cx + q, cz - b * 24, 1.1);
  };
  const saha = (cx, cz) => {                    // mahalle sahası ve oyun parkı
    cimen(cx, cz); S.kutu(34, .06, 20, 0x2f6d4a, cx - 8, .24, cz - 12); for (const [w, d, x, z] of [[34, .12, 0, 10], [34, .12, 0, -10], [.12, 20, 17, 0], [.12, 20, -17, 0], [.12, 20, 0, 0]]) S.kutu(w, .02, d, 0xf2f2ee, cx - 8 + x, .29, cz - 12 + z); for (const s of [-1, 1]) { Me.kutu(.12, 2.2, 5, 0xf0f0f0, cx - 8 + s * 16.8, 1.3, cz - 12); Me.kutu(.05, 4, 21, 0x6a7278, cx - 8 + s * 18, 4, cz - 12); } for (const s of [-1, 1]) for (let q = -18; q <= 18; q += 6) Me.kutu(.08, 4.4, .08, 0x4a5056, cx - 8 + q, 2.2, cz - 12 + s * 11);
    S.kutu(20, .05, 14, 0xc77a4a, cx + 10, .23, cz + 16); S.kutu(1.2, .1, 5, 0xe0a21a, cx + 6, 1.6, cz + 16, 0, .55); S.kutu(1.4, 2.6, 1.4, 0xb8322a, cx + 6, 1.5, cz + 12.6); S.geo(new T.ConeGeometry(1.4, 1.2, 4), 0x2f6d8f, cx + 6, 3.4, cz + 12.6, .78); Me.kutu(5, .12, .12, 0xd79a2b, cx + 14, 2.8, cz + 16); for (const q of [-2.4, 2.4]) for (const s of [-.6, .6]) Me.kutu(.1, 2.8, .1, 0x2f6d8f, cx + 14 + q, 1.5, cz + 16 + s); for (const q of [-1, 1]) { Me.kutu(.03, 1.9, .03, 0x888888, cx + 14 + q, 1.8, cz + 16); S.kutu(.6, .06, .3, 0xb8322a, cx + 14 + q, .85, cz + 16); }
    engel(cx - 8, cz - 12, 37, 23); for (let q = 0; q < 18; q++) { const a = q / 18 * 6.283; agac(cx + Math.cos(a) * 30, cz + Math.sin(a) * 30, rs(.9, 1.3)); }
  };
  const lunapark = (cx, cz) => {                // dönme dolap: şehrin simgesi
    serili(kaldirim, 50, 50, cx, cz, .17, 2.2); const w = W(cx, cz), g = new T.Group(), Y = new Yigin(), t = new T.TorusGeometry(15, .16, 6, 48), ayak = new Yigin(), RR = [0xc0392b, 0xe0a21a, 0x2f6d8f, 0x3d7a4a, 0x8a4a8f, 0xe9e6df];
    for (const z of [-1.1, 1.1]) { Y.geo(t, 0xf2f3f3, 0, 0, z); Y.geo(new T.TorusGeometry(11, .09, 5, 40), 0xf2f3f3, 0, 0, z); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; Y.kutu(.12, 15, .12, 0xe6e8ea, Math.sin(a) * 7.5, Math.cos(a) * 7.5, z, 0, 0, -a); Y.kutu(.3, .3, .12, RR[k % 6], Math.sin(a) * 15, Math.cos(a) * 15, z * 1.12, 0, 0, 0, 1.6); } } Y.geo(new T.CylinderGeometry(.9, .9, 3, 16).rotateX(Math.PI / 2), 0xc0392b, 0, 0, 0);
    Y.bitir(g, metalMat); g.position.set(w.x, 17.4, w.z); g.rotation.y = .5; g.layers.enable(1); sahne.add(g); const kab = []; const kg = new Yigin(); kg.kutu(1.8, 1.1, 1.7, 0xffffff, 0, -1.9, 0); kg.kutu(1.9, .12, 1.8, 0xf4f4f0, 0, -.5, 0); for (const a of [-.8, .8]) for (const b of [-.75, .75]) kg.kutu(.07, 1, .07, 0xdddddd, a, -.95, b); kg.kutu(.1, .6, .1, 0xdddddd, 0, -.2, 0); const kgeo = kg.bitir(new T.Scene(), duzMat).geometry;
    for (let k = 0; k < 16; k++) { const m = new T.Mesh(kgeo, new T.MeshStandardMaterial({ color: RR[k % 6], roughness: .4 })); sahne.add(m); kab.push(m); } let ac = 0; const ex = Math.cos(.5), ez = -Math.sin(.5);
    D.donenler.push(dt => { const k = D.kamera.position; if (Math.hypot(k.x - w.x, k.z - w.z) > 420) return; ac += dt * .09; g.rotation.z = -ac; kab.forEach((m, q) => { const a = q / 16 * 6.283 + ac; m.position.set(w.x + Math.sin(a) * 15 * ex, 17.4 + Math.cos(a) * 15, w.z + Math.sin(a) * 15 * ez); m.rotation.y = .5; }); });
    D.yer = new T.Matrix4().makeTranslation(w.x, 0, w.z).multiply(new T.Matrix4().makeRotationY(.5)); for (const z of [-2.4, 2.4]) for (const s of [-1, 1]) Me.kutu(.5, 18.6, .5, 0xe9ecee, s * 4, 8.8, z, 0, 0, s * .45); S.kutu(12, .5, 8, 0x8c231c, 0, .4, 0); D.yer = kati(cx, cz); engel(cx, cz, 13, 10); yaziLev('LUNAPARK', 9, cx - 14, 4.4, cz + 14, .4, '#8a2a6a');
    for (const [x, z, r] of [[-15, -14, 0xc0392b], [13, -17, 0x2f6d8f]]) { S.geo(new T.CylinderGeometry(5, 5, .5, 20), 0xe9e6df, cx + x, .4, cz + z); S.geo(new T.ConeGeometry(5.6, 2.6, 20), r, cx + x, 5.4, cz + z); Me.geo(silG, 0xe0a21a, cx + x, 2.4, cz + z, 0, .3, 4.4, .3); for (let q = 0; q < 8; q++) { const a = q * .785; Me.geo(silG, 0xd9dcde, cx + x + Math.cos(a) * 4, 2.4, cz + z + Math.sin(a) * 4, 0, .05, 4, .05); S.kutu(.5, .7, 1.2, RR[q % 6], cx + x + Math.cos(a) * 4, 1.6, cz + z + Math.sin(a) * 4, -a); } engel(cx + x, cz + z, 9, 9); }
  };
  const boslukDoldur = (cx, cz, yatay) => {     // parçalar arasındaki yeşil geçit
    duzlem(cim, yatay ? 163 : 30, yatay ? 30 : 163, cx, cz, .185, 6); duzlem(kaldirim, yatay ? 172 : 5, yatay ? 5 : 172, cx, cz, .2, 2.2);
    for (let q = -78; q <= 78; q += 12) for (const s of [-1, 1]) if (Math.abs(q) > 9 && rs() < .8) yatay ? agac(cx + q, cz + s * rs(7, 12), rs(.9, 1.35)) : agac(cx + s * rs(7, 12), cz + q, rs(.9, 1.35));
    for (let q = -66; q <= 66; q += 22) if (Math.abs(q) > 14) { const X = yatay ? cx + q : cx + 3.4, Z = yatay ? cz + 3.4 : cz + q; S.kutu(yatay ? 1.8 : .5, .07, yatay ? .5 : 1.8, 0x6e4a2c, X, .65, Z); Me.kutu(yatay ? 1.6 : .35, .4, yatay ? .35 : 1.6, 0x33373a, X, .4, Z); }
  };
  const PARCA = {        // i,j: nw ne sw se
    '0,0': [meydan, site, kamu('ANADOLU LİSESİ', 0xe3c987, -1, 0, 3), mahalle], '1,0': [villa, kamu('GÜZEL SANATLAR', 0xd8c3b0, 0, -1, 3), carsi, park], '2,0': [kamu('ÜNİVERSİTE', 0xc98f77, 0, -1), site, plaza, carsi], '3,0': [villa, site, kamu('DEVLET HASTANESİ', 0xeef0ee, 0, 1, 7), mahalle], '4,0': [villa, park, avm, 'yikama'],
    '0,1': ['pompa', mahalle, pazar, site], '1,1': [kamu('KÜLTÜR MERKEZİ', 0xc9ccce, 0, -1, 4), carsi, carsi, kamu('BELEDİYE', 0xe9dcc0, 0, 1)], '2,1': [plaza, park, carsi, plaza], '3,1': [carsi, site, saha, carsi], '4,1': [avm, mahalle, kamu('ADLİYE', 0xd8c3b0, 0, 1), 'otopark'],
    '0,2': [cami, mahalle, stadyum, kafe], '1,2': [mahalle, carsi, otel, park], '2,2': [site, mahalle, kafe, otel], '3,2': [carsi, plaza, saha, kafe], '4,2': [mahalle, kamu('OTOGAR', 0xaab9bf, 1, 0, 3), otel, lunapark]
  };
  for (const [i, j] of blok) {
    const x0 = i * ara, z0 = j * ara, mx = x0 + ara / 2, mz = z0 + ara / 2; boslukDoldur(mx, mz, true); boslukDoldur(mx, mz, false);
    ['nw', 'ne', 'sw', 'se'].forEach((q, k) => {
      const p = PARCA[i + ',' + j][k], [X, Z] = kos(i, j, q), yon = [[q[1] === 'w' ? -1 : 1, 0], [0, q[0] === 'n' ? -1 : 1]];
      if (typeof p === 'string') { const m = D.mekan[p], [cx, cz] = { otopark: [280, 200], yikama: [200, 360], pompa: [280, 120] }[p]; KX = m.kx; KZ = m.kz; D.yer = m.mat; ({ otopark, yikama, pompa })[p](cx, cz); KX = KZ = 0; }
      else { D.yer = kati(X, Z); p(X, Z, yon); }
      D.yer = null;
    });
  }
  /* dış çeper: kuzeyde yamaç, doğu ve batıda mahalle */
  const koseUzak = (x, z) => Math.min(Math.abs(x), Math.abs(x - SX)) > 62 || (z > 62 && z < SZ - 62);
  for (let q = -4; q <= SX + 5; q += 15.6) if (koseUzak(q, 0) && rs() < .62) bina(q, -yol - 19, 14.8, 12, kat() + 1, 0, 1); else for (const s of [-4, 4]) agac(q + s, -yol - rs(14, 22), rs(1, 1.5), rs() < .4 ? 2 : 0);
  for (const [X, a] of [[-yol - 19, 1], [SX + yol + 19, -1]]) for (let q = -4; q <= SZ + 5; q += 15.6) if (koseUzak(0, q) && rs() < .7) bina(X, q, 12, 14.8, kat() + 1, a, 0); else for (const s of [-4, 4]) agac(X, q + s, rs(1, 1.5));
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let q = 0; q < 26; q++) { const x = i * SX + (i ? 1 : -1) * rs(-26, 22), z = j * SZ + (j ? 1 : -1) * rs(-26, 22), d = D.dis(x, z); if (d > 6 && d < 40 && z < SZ + 24) agac(x, z, rs(1, 1.5), j ? 3 : rs() < .5 ? 2 : 0); }
  for (const [w, d, x, z] of [[SX + 200, 60, SX / 2, -yol - 45], [60, SZ + 200, -yol - 45, SZ / 2], [60, SZ + 200, SX + yol + 45, SZ / 2]]) engel(x, z, w, d);

  /* refüj ve kaldırım: lamba, ağaç, çiçek */
  const cicekG = new T.IcosahedronGeometry(1, 0);
  for (const { k, s0, s1, nok } of refujler) {
    const sahil = k.dx && k.a[1] === nz - 1; let n = 0;
    for (let s = s0 + 7; s < s1 - 4; s += 11, n++) { const [x, z] = nok(s, 0); if (n % 3 === 1) ciftLamba(x, z, k.dx, k.dz); else { agaclar.push({ x, z, b: sahil ? 1.05 : rs(.7, .85), tur: sahil ? 3 : k.dz ? 1 : 0, r: rs(0, 6.3) }); } for (const o of [-4, -2.6, 2.6, 4]) agaclar.push({ x: x + k.dx * o, z: z + k.dz * o, b: rs(.75, 1), tur: 4, r: rs(0, 6.3) }); D.yer = kati(x, z, k.dx, k.dz); for (const o of [-3.3, 3.3]) { const r = rsec([0xd8391b, 0xf0cf3a, 0xf4f0ea, 0xd0589f, 0x8a4ac0]); for (let c = 0; c < 9; c++) S.geo(cicekG, r, x + k.dx * (o + rs(-1.5, 1.5)) + k.dz * rs(-.6, .6), rs(.6, .88), z + k.dz * (o + rs(-1.5, 1.5)) + k.dx * rs(-.6, .6), 0, rs(.05, .085)); } D.yer = null; }
    for (const y of [-1, 1]) { const [px, pz] = nok(ara / 2, y * (yol + 3)), dis = D.dis(px, pz) > 0; if (dis && sahil) continue; for (let s = Math.max(s0, 24); s < s1 - 2; s += 13) { const [x, z] = nok(s, y * (yol + 1.8)); agac(x, z, rs(.85, 1.1), sahil ? 3 : (k.a[0] + k.a[1]) % 2); } }
  }

  /* --- sahil: gezinti yolu, plaj, iskele, tekneler, köprü, karşı kıyı --- */
  const kumsal = x => 26 * G.sinir((x - 70) / 40, 0, 1) * G.sinir((400 - x) / 40, 0, 1), kiyi = SZ + 30;
  { const p = []; for (let x = -23; x <= SX + 23; x += 8) p.push([x, SZ + 17]); for (let x = SX + 23; x >= -23; x -= 8) p.push([x, SZ + 22.5]); alan(cim, p, .17, 6); }
  D.yer = 'nokta';
  for (let q = -22; q <= SX + 22; q += 2.4) if (kumsal(q) < 4) Me.kutu(.06, 1.1, .06, 0xd3d7da, q, .7, kiyi - .6); for (const y of [.62, .95, 1.25]) for (let q = -22; q <= SX + 22; q += 6) if (kumsal(q + 3) < 4 && kumsal(q) < 4) Me.kutu(6.05, y > 1 ? .08 : .04, y > 1 ? .08 : .04, 0xd3d7da, q + 3, y, kiyi - .6);
  D.yer = null; for (let q = 4; q < SX; q += 12) { agac(q, SZ + 19.7, rs(.95, 1.2), 3); if (q % 36 === 16) lamba(q + 5, SZ + 23.4, 0, 1); if (q % 24 === 4) { D.yer = kati(q, SZ + 24); S.kutu(2, .07, .55, 0x6e4a2c, q + 6, .65, SZ + 23.6); S.kutu(2, .5, .07, 0x6e4a2c, q + 6, 1, SZ + 23.3); Me.kutu(1.8, .42, .35, 0x33373a, q + 6, .4, SZ + 23.6); D.yer = null; } }
  for (let q = 0; q < 330; q++) { const x = rs(-40, SX + 40); if (kumsal(x) > 3) continue; const w = W(x, kiyi + rs(.6, 4.6)); S.geo(new T.DodecahedronGeometry(1, 0), rsec([0x6d6961, 0x7f7a70, 0x5a5750]), w.x, rs(-.9, -.25), w.z, rs(0, 6), rs(.7, 1.7), rs(.5, 1.1), rs(.7, 1.6)); }
  { // kum: kaldırımdan suya iner
    const g = new T.PlaneGeometry(346, 1, 86, 8); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 235, t = p.getZ(i) + .5, k = kumsal(x), z = kiyi - 1 + t * (k + 9), w = W(x, z); p.setXYZ(i, w.x, .17 - Math.max(0, t * (k + 9) - 6) ** 1.1 * .034 * 26 / Math.max(k, 6) - (k < 1 ? 1.2 : 0), w.z); uv.setXY(i, w.x / 5, w.z / 5); } g.computeVertexNormals(); yassi(g, kum);
    for (let x = 118; x < 356; x += 9) for (const z of [7, 14]) { const w = W(x + rs(-1, 1), kiyi + z), r = rsec([0xe8e2d2, 0xc0392b, 0x2f6d8f, 0xe0a21a]); D.yer = null; S.geo(new T.ConeGeometry(1.7, .6, 10), r, w.x, 2.2 - z * .04, w.z); Me.geo(silG, 0xe0e0e0, w.x, 1 - z * .03, w.z, 0, .035, 2.4, .035); for (const s of [-1, 1]) { S.kutu(.75, .12, 1.9, 0xf0ead9, w.x + s * 1.1, .28 - z * .035, w.z); S.kutu(.75, .1, .8, 0xf0ead9, w.x + s * 1.1, .5 - z * .035, w.z - 1.1, 0, .7); } }
  }
  // iskele ve deniz feneri
  { const x = SX - 200, w = W(x, kiyi); S.kutu(9, .4, 60, 0x8a6a48, w.x, .1, w.z + 28); for (let q = 2; q < 58; q += 8) for (const s of [-4, 4]) S.geo(silG, 0x54432f, w.x + s, -.6, w.z + q, 0, .3, 2.4, .3); S.kutu(8, 3.6, 12, 0xe9e6df, w.x, 2.1, w.z + 40); S.kutu(9.4, .4, 13.4, 0x1b3c5c, w.x, 4.1, w.z + 40); D.yer = kati(0, 0); D.yer = new T.Matrix4(); yaziLev('ŞEHİR HATLARI İSKELESİ', 7.6, w.x, 3.4, w.z + 33.9, Math.PI, '#1b3c5c'); D.yer = null; engel(x, kiyi + 3, 9, 1);
    const fx = SX + 60, fz = kiyi + 40; S.geo(new T.DodecahedronGeometry(9, 1), 0x6d6961, fx, -4, fz, 0, 1.6, .7, 1.4); S.geo(new T.CylinderGeometry(1.7, 2.5, 17, 20), 0xf2f0ea, fx, 9.5, fz); for (const y of [6, 11, 16]) S.geo(new T.CylinderGeometry(2.42 - (y - 1) * .047, 2.5 - (y - 1) * .047, 2, 20), 0xb8322a, fx, y, fz); S.geo(new T.CylinderGeometry(2.4, 2.4, .4, 20), 0x33373a, fx, 18.2, fz); S.geo(new T.CylinderGeometry(1.3, 1.3, 2.2, 14), 0xffe9b0, fx, 19.4, fz, 0, 1, 1, 1, 0, 0, 2.4); S.geo(new T.ConeGeometry(1.8, 1.6, 16), 0xb8322a, fx, 21.3, fz); }
  // asma köprü
  { const bz = SZ + 330, y0 = 26, kul = [230, 730], cel = 0xb9c0c5, Y = new Yigin(); Y.kutu(1700, 1.6, 15, 0x8d959b, 480, y0, bz); for (const x of kul) for (const s of [-8.5, 8.5]) { Y.kutu(4.4, 96, 3.4, cel, x, 47, bz + s); for (const y of [34, 62, 90]) Y.kutu(3, 2.6, 17, cel, x, y, bz); }
    const kab = (xa, ya, xb, yb, sark, n) => { for (const s of [-8.5, 8.5]) for (let q = 0; q < n; q++) { const f = t => [xa + (xb - xa) * t, ya + (yb - ya) * t - sark * 4 * t * (1 - t)], [x0, yy0] = f(q / n), [x1, yy1] = f((q + 1) / n), u = Math.hypot(x1 - x0, yy1 - yy0); Y.kutu(u, .55, .55, 0xd9dde0, (x0 + x1) / 2, (yy0 + yy1) / 2, bz + s, 0, 0, Math.atan2(yy1 - yy0, x1 - x0)); Y.kutu(.16, Math.max(.1, yy0 - y0), .16, 0xc0c6ca, x0, (yy0 + y0) / 2, bz + s); Y.kutu(1, .5, .5, q % 2 ? 0xff5a3c : 0x5a7cff, x0, yy0 + .6, bz + s, 0, 0, 0, 1.6); } }; kab(230, 94, 730, 94, 62, 40); kab(-160, y0 + 2, 230, 94, 14, 24); kab(730, 94, 1120, y0 + 2, 14, 24);
    Y.bitir(sahne, metalMat, false, false).layers.enable(1); }
  // karşı kıyı: tepeler ve evler
  { const g = new T.PlaneGeometry(3400, 420, 150, 16); g.rotateX(-Math.PI / 2); g.translate(SX / 2, 0, SZ + 900); const p = g.attributes.position, h = (x, z) => G.sinir((z - SZ - 700) / 130, 0, 1) * (26 + Math.sin(x * .006) * 16 + Math.sin(x * .017 + 2) * 9 + Math.cos(z * .02) * 5) - 2; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.computeVertexNormals(); for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / 40, p.getZ(i) / 40); const n = g.attributes.normal.array.slice(); yassi(g, cim); g.setAttribute('normal', new T.BufferAttribute(n, 3));
    D.karsi = new Yigin(); for (let q = 0; q < 330; q++) { const x = rs(-700, SX + 700), z = SZ + rs(712, 860), k = 2 + (rs(0, 6) | 0); cephe(D.karsi, rs(12, 24), k * KAT + 4, rs(12, 20), rsec(RENK), x, h(x, z) - 3, z); } }
  // tekneler ve şehir hatları vapuru
  const tg = new T.SphereGeometry(1, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2);
  for (const [x, z] of [[60, 95], [165, 120], [330, 92], [430, 150], [560, 100], [640, 170], [880, 110], [820, 190], [980, 150], [260, 210]].map(b => [b[0], SZ + b[1]])) { const r = rs(0, 6); S.geo(tg, rsec([0xe8e6e0, 0x2f6d8f, 0xe8e6e0]), x, .4, z, r, 1.7, 1.6, 5); S.kutu(3, .12, 8.4, 0x7a5233, x, .35, z, r); S.kutu(1.9, 1.5, 2.6, 0xf2f0ea, x, 1.1, z, r); Me.geo(silG, 0xd0d3d6, x, 5.2, z, 0, .06, 9.5, .06); if (rs() < .6) S.geo(new T.ConeGeometry(2.6, 8, 3), 0xf6f4ee, x + .6, 5.2, z, r, 1, 1, .06); }
  { const g = new T.Group(), Y = new Yigin(); Y.geo(tg, 0x16181a, 0, 1.6, 0, 0, 5, 3.4, 27); Y.kutu(9.4, .5, 50, 0xf2f0ea, 0, 1.9, 0); Y.kutu(8.6, 3, 40, 0xf4f2ec, 0, 3.6, 0); Y.kutu(7.6, 2.8, 32, 0xf4f2ec, 0, 6.5, -1); Y.kutu(8.8, .25, 42, 0x7a5233, 0, 5.2, 0); Y.kutu(5, 2.4, 6, 0xf4f2ec, 0, 9, 9); Y.geo(new T.CylinderGeometry(1.3, 1.5, 6, 16), 0xd79a2b, 0, 10.6, -3); Y.geo(new T.CylinderGeometry(1.32, 1.34, 1.4, 16), 0x15171a, 0, 13, -3); for (const s of [-1, 1]) { Y.kutu(.1, 1.3, 36, 0xffe0a0, s * 4.33, 3.9, 0, 0, 0, 0, .8); Y.kutu(.1, 1.2, 29, 0xffe0a0, s * 3.83, 6.8, -1, 0, 0, 0, .8); } Y.bitir(g, duzMat, false).layers.enable(1); sahne.add(g); let q = 300; D.donenler.push((dt, t) => { q = (q + dt * 5) % 1500; g.position.set(q - 250, -.3 + Math.sin(t * .7) * .12, SZ + 175); g.rotation.y = Math.PI / 2; g.rotation.x = Math.sin(t * .6) * .006; }); }

  /* tepeler ve yamaç evleri */
  const uz = (x, z) => Math.hypot(Math.max(0, Math.abs(x - SX / 2) - SX / 2 - 44), Math.max(0, -z - 44)), te = gurultu(128, 6, 4), yuks = (x, z) => { const r = uz(x, z), t = te[((x + 900 | 0) % 128 + 128) % 128 + (((z + 900 | 0) % 128 + 128) % 128) * 128]; return G.sinir(r / 300, 0, 1) ** .85 * (74 + (Math.sin(x * .011) + Math.cos(z * .015 + 1)) * 22) * G.sinir((SZ + 15 - z) / 110, 0, 1) + t * G.sinir(r / 60, 0, 1) * 4; };
  const hg = new T.PlaneGeometry(SX + 1200, 1150, 120, 76); hg.rotateX(-Math.PI / 2); hg.translate(SX / 2, 0, SZ + 20 - 575); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = W(x, z); p.setXYZ(i, w.x, yuks(x, z) - .6, w.z); hg.attributes.uv.setXY(i, w.x / 18, w.z / 18); } hg.computeVertexNormals(); } yassi(hg, cim);
  const uzak = new Yigin(), catilar = new Yigin();
  for (let q = 0; q < 760; q++) { const x = rs(-340, SX + 340), z = rs(-340, SZ), r = uz(x, z); if (r < 14 || r > 290) continue; if (rs() < .45) { agaclar.push({ x, z, y: yuks(x, z) - 1, b: rs(1.2, 2), tur: rs() < .6 ? 2 : 0, r: rs(0, 6), uzak: true }); continue; } const w = rs(9, 15), d = rs(9, 14), k = 2 + (rs(0, 5) | 0), y = yuks(x, z) - 2; D.yer = kati(x, z); cephe(uzak, w, k * KAT + 2, d, rsec(RENK), x, y, z); if (rs() < .6) catilar.geo(prizma, catiMat, x, y + k * KAT + 3, z, 0, w + 1, 2.4, d + 1); D.yer = null; }
  uzak.bitir(sahne, cepheMat, false, false).layers.enable(1); catilar.bitir(sahne, duzMat, false, false); D.karsi.bitir(sahne, cepheMat, false, false); Cam.bitir(sahne, camMat).layers.enable(1); D.donenler.push(() => { camMat.emissiveIntensity = D.gece * 1.1; });

  // uzaktaki ayrıntı çizilmez: her parça için kaç kat uzakta gizleneceği tutulur
  const gizle = [], uzakta = (m, kat) => { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); gizle.push({ m, kat, m0: m.geometry.boundingSphere.center, r: m.geometry.boundingSphere.radius * .7 + 0 }); return m; };
  for (const [m, mt] of [[Ce, cepheMat], [Mo, modernMat]]) m.forEach(y => y.bitir(sahne, mt).layers.enable(1)); Du.bitirParcali(sahne, dukkanMat, false).forEach(m => uzakta(m, 1.2).layers.enable(1)); Cat.bitirParcali(sahne, duzMat, true, 120);

  /* --- ağaçlar: yakında yaprak dallı kafes, uzakta aynı ağacın resmi. Geçiş ağaç ağaç, gölgelendiricide yapılır --- */
  { const HUC = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]], uvH = (h, u, v) => [(HUC[h][0] + .01 + u * .98) / 3, 1 - (HUC[h][1] + 1) / 2 + (.01 + v * .98) / 2], v3 = (x, y, z) => new T.Vector3(x, y, z), yakinU = { value: 90 };
    // kök noktasından yön doğrultusunda uzanan dal resmi; egim: uca doğru sarkma
    const dal = (Y, kok, yon, don, w, h, huc, renk, orta, egim = 0, par = 1) => {
      const y = yon.clone().normalize(), x = v3(0, 1, 0).cross(y); if (x.lengthSq() < .01) x.set(1, 0, 0); x.normalize().applyAxisAngle(y, don); const c = new T.Color(renk), p = kok.clone(), k0 = Y.k;
      for (let q = 0; q <= par; q++) { for (const s of [-.5, .5]) { const a = p.clone().addScaledVector(x, s * w), n = a.clone().sub(orta).normalize(); n.y += .35; n.normalize(); const g = G.sinir(.5 + a.distanceTo(orta) * .22 + (a.y - orta.y) * .07, .42, 1.1); Y.p.push(a.x, a.y, a.z); Y.n.push(n.x, n.y, n.z); Y.c.push(c.r * g, c.g * g, c.b * g); Y.t.push(...uvH(huc, s + .5, q / par)); Y.w.push(0); } p.addScaledVector(y, h / par); y.y -= egim; y.normalize(); }
      for (let q = 0; q < par; q++) { const a = k0 + q * 2; Y.ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } Y.k += (par + 1) * 2;
    };
    const govde = (Y, a, b, r0, r1, renk = 0xffffff) => { const d = b.clone().sub(a), h = d.length(), g = new T.CylinderGeometry(r1, r0, h, 7, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(.5); Y.geo(g, renk, m.x, m.y, m.z, 0, 1, 1, 1, 0, 0, 0, (i, u, v) => uvH(3, u, Math.min(1, v * h * .4))); };
    const tac = (gh, r, o, R, n, boy, huc, renkler) => { const Y = new Yigin(), orta = v3(0, o, 0); govde(Y, v3(0, -.3, 0), v3(.04, gh, 0), r * 1.25, r * .8); for (let k = 0; k < 6; k++) { const a = k * 1.05 + rs(-.3, .3); govde(Y, v3(.04, gh - .25 + k * .09, 0), v3(Math.cos(a) * R[0] * .55, o + rs(-.4, .7), Math.sin(a) * R[0] * .55), r * .55, r * .16); } govde(Y, v3(.04, gh - .1, 0), v3(0, o + R[1] * .6, 0), r * .75, r * .15);
      for (let k = 0; k < n; k++) { const y = 1 - (k + .5) / n * 1.75, a = k * 2.39996 + rs(-.3, .3), s = Math.sqrt(1 - y * y), i = k % 4 === 0 ? .25 : rs(.45, .62), d = v3(Math.cos(a) * s, y, Math.sin(a) * s), kok = v3(d.x * R[0] * i, o + d.y * R[1] * i, d.z * R[0] * i); d.y += rs(-.1, .4); d.x += rs(-.35, .35); d.z += rs(-.35, .35); const b = boy * rs(.85, 1.2); dal(Y, kok, d, rs(0, 6.3), b * 1.05, b, huc, rsec(renkler), orta); } return Y; };
    const cam = () => { const Y = new Yigin(); govde(Y, v3(0, -.3, 0), v3(0, 7.6, 0), .2, .04); for (let q = 0; q < 11; q++) { const y = 1.5 + q * .56, L = 2.5 * (1 - q / 12.5) + .3, n = 8 - (q >> 2); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + q * .7 + rs(-.2, .2); dal(Y, v3(0, y, 0), v3(Math.cos(a), .12 + q * .045, Math.sin(a)), rs(-.5, .5), L * .95, L, 2, rsec([0xffffff, 0xdfe6d4, 0xc9d4bd]), v3(0, y - .5, 0), .1, 2); } } dal(Y, v3(0, 6.9, 0), v3(0, 1, 0), 0, 1, 1.4, 2, 0xffffff, v3(0, 6, 0)); dal(Y, v3(0, 6.9, 0), v3(0, 1, 0), 1.57, 1, 1.4, 2, 0xffffff, v3(0, 6, 0)); return Y; };
    const palm = () => { const Y = new Yigin(), n = [v3(0, -.3, 0), v3(.12, 1.6, 0), v3(.2, 3.4, 0), v3(.18, 5.2, 0), v3(.08, 6.8, 0)]; for (let k = 0; k < 4; k++) govde(Y, n[k], n[k + 1], .25 - k * .025, .225 - k * .025, 0xd9cdb8); for (let k = 0; k < 22; k++) { const a = k * 2.39996, u = k / 21; dal(Y, v3(.08, 6.75, 0), v3(Math.cos(a), 1.25 - u * 1.35, Math.sin(a)), 0, 1.15, 3.1 - u * .3, 4, u > .85 ? 0xb9a878 : rsec([0xffffff, 0xe3ecd0, 0xf2f2d8]), v3(.08, 6.2, 0), .27, 5); } return Y; };
    const cali = () => { const Y = new Yigin(), o = v3(0, .35, 0); for (let k = 0; k < 20; k++) { const a = k * 2.39996, r = rs(.05, .55); dal(Y, v3(Math.cos(a) * r, .05, Math.sin(a) * r), v3(Math.cos(a) * .7, rs(.6, 1.2), Math.sin(a) * .7), rs(-.6, .6), .85, rs(.7, 1), 1, rsec([0xffffff, 0xdfeacb, 0xc9d8b4]), o); } return Y; };
    const Y0 = [tac(2.2, .19, 4.5, [2.5, 2.1], 74, 1.75, 0, [0xffffff, 0xe6ecd8, 0xd3dcc0, 0xf4f0d0]), tac(2.5, .15, 4.8, [1.75, 2.5], 78, 1.7, 1, [0xffffff, 0xe9f0dc, 0xd6e2c4]), cam(), palm(), cali()], BOY = [[7.6, 0], [7.9, 0], [8.8, 0], [10, 0], [2, 0]];
    const agacDoku = new T.TextureLoader().load('doku/agac.webp', () => pisir()); agacDoku.encoding = T.sRGBEncoding; agacDoku.anisotropy = 4;
    const ortakGLSL = 'uniform float yakinU, zmn; varying float vGecis;\n', ek_ = (m, ad, bas, f) => { const o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); s.uniforms.yakinU = yakinU; s.uniforms.zmn = D.u.zaman; s.fragmentShader = 'varying float vGecis;\n' + s.fragmentShader.replace('#include <alphatest_fragment>', gecis[ad] + '#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); geometryNormal = normal;').replace('vec3 outgoingLight = ', 'totalSpecular *= .18; vec3 outgoingLight = '); s.vertexShader = bas + ortakGLSL + s.vertexShader.replace('#include <project_vertex>', f + '\n#include <project_vertex>'); }; m.customProgramCacheKey = () => ad; return m; };
    // yakın ağaç ile uzak resmi 6 metrelik bir aralıkta noktalı geçişle değişir: birden sıçramaz
    const gecis = { agacY: 'if (vGecis < 1. && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) >= vGecis) discard;\n', agacU: 'if (vGecis < 1. && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) < 1. - vGecis) discard;\n' };
    const yakinMat = ek_(D.malzeme({ map: agacDoku, alphaTest: .38, side: T.DoubleSide, roughness: .78, envMapIntensity: .55 }), 'agacY', '', `vec3 kk = vec3(instanceMatrix[3]); float uu = distance(kk.xz, cameraPosition.xz); transformed *= 1. - step(yakinU + 3., uu); vGecis = clamp((yakinU + 3. - uu) / 6., 0., 1.); transformed.xz += sin(zmn * vec2(1.3, 1.7) + kk.xz * .4 + transformed.y) * .012 * max(0., transformed.y - 1.5);`);
    const N = 384, hedef = new T.WebGLRenderTarget(N * 5, N, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
    const uzakMat = ek_(D.malzeme({ map: hedef.texture, alphaTest: .4, side: T.DoubleSide, roughness: .9, envMapIntensity: .55 }), 'agacU', 'attribute vec2 merkez;\n', 'float uu = distance(merkez, cameraPosition.xz); transformed = mix(vec3(merkez.x, 0., merkez.y), transformed, step(yakinU - 3., uu)); vGecis = 1. - clamp((yakinU + 3. - uu) / 6., 0., 1.);');
    const kaynak = Y0.map(Y => Y.bitir(new T.Scene(), yakinMat).geometry);
    function pisir() {        // dört ağacın yandan resmi
      const s = new T.Scene(), m = new T.MeshBasicMaterial({ map: agacDoku, alphaTest: .4, vertexColors: true, side: T.DoubleSide }), k = new T.OrthographicCamera(0, 5, 1, 0, -20, 20); kaynak.forEach((g, i) => { const o = new T.Mesh(g, m); o.scale.setScalar(1 / BOY[i][0]); o.position.set(i + .5, .0, 0); s.add(o); });
      const eski = D.cizici.getClearColor(new T.Color()), al = D.cizici.getClearAlpha(); D.cizici.setClearColor(0x2c3a18, 0); D.cizici.setRenderTarget(hedef); D.cizici.clear(); D.cizici.render(s, k); D.cizici.setRenderTarget(null); D.cizici.setClearColor(eski, al);
    }
    // ışığın önünü kapatan ağaç dikilmez
    for (let q = agaclar.length; q--;) { const a = agaclar[q]; if (a.tur !== 4 && !a.uzak && G.ayar.isikli.some(k => { const p = D.nokta(k), x = Math.abs(a.x - p.x), z = Math.abs(a.z - p.z); return Math.max(x, z) < 40 && Math.min(x, z) < 15; })) agaclar.splice(q, 1); }
    const dik = (agaclar, W, sahne, ton = 1) => {
    const ob = new T.Object3D(), ren = new T.Color(), yb = new Map(), ub = new Map(), koyy = (m, k, a) => m.has(k) ? m.get(k).push(a) : m.set(k, [a]);
    for (const a of agaclar) { Object.assign(a, W(a.x, a.z)); if (!a.uzak) koyy(yb, a.tur + ',' + Math.floor(a.x / 70) + ',' + Math.floor(a.z / 70), a); koyy(ub, Math.floor(a.x / 260) + ',' + Math.floor(a.z / 260), a); }
    const yakinlar = []; for (const l of yb.values()) {
      const k = kaynak[l[0].tur], g = new T.BufferGeometry(), kure = new T.Box3().setFromPoints(l.map(a => v3(a.x, 4 + (a.y || 0), a.z))).getBoundingSphere(new T.Sphere()); kure.radius += 6; g.attributes = k.attributes; g.index = k.index; g.boundingSphere = kure;
      const im = new T.InstancedMesh(g, yakinMat, l.length); l.forEach((a, i) => { ob.position.set(a.x, a.y ?? .1, a.z); ob.rotation.y = a.r; ob.scale.set(a.b, a.b * (.94 + a.r * .03), a.b); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); const q = Math.sin(a.x * 7.3 + a.z * 3.1); im.setColorAt(i, ren.setRGB(.72 + q * .1, .84 + q * .05, .66 - q * .06).multiplyScalar(ton)); }); im.castShadow = true; im.receiveShadow = l[0].tur === 4; im.renderOrder = 1; sahne.add(im); yakinlar.push({ im, x: kure.center.x, z: kure.center.z, r: kure.radius });
    }
    for (const l of ub.values()) { const Y = new Yigin(), mk = []; for (const a of l) { const B = BOY[a.tur][0], h = B * a.b * (.94 + a.r * .03), w = B * a.b, q = (.8 + Math.sin(a.x * 7.3 + a.z * 3.1) * .07) * ton; for (const e of [0, 1]) { const an = a.r + e * 1.571, c = Math.cos(an) * w / 2, s = Math.sin(an) * w / 2, k0 = Y.k; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { Y.p.push(a.x + c * (u * 2 - 1), (a.y || .1) + v * h, a.z + s * (u * 2 - 1)); Y.n.push(c / w * (u * 2 - 1), .82, s / w * (u * 2 - 1)); Y.c.push(q * .87, q, q * .8); Y.t.push((a.tur + .01 + u * .98) / 5, v); Y.w.push(0); a.uzak ? mk.push(1e5, 1e5) : mk.push(a.x, a.z); } Y.ix.push(k0, k0 + 1, k0 + 2, k0 + 1, k0 + 3, k0 + 2); Y.k += 4; } } const m = Y.bitir(sahne, uzakMat, false, false); m.geometry.setAttribute('merkez', new T.Float32BufferAttribute(mk, 2)); }
    return yakinlar; }, gor = yakinlar => () => { const k = D.kamera.position, h = D.kalite.agac(), U = yakinU.value = Math.abs(h - yakinU.value) > 60 ? h : yakinU.value + G.sinir(h - yakinU.value, -.08, .08); for (const y of yakinlar) { const u = Math.hypot(k.x - y.x, k.z - y.z) - y.r; y.im.visible = u < U + 3; y.im.castShadow = !G.dokunmatik || u < (y.im.castShadow ? 36 : 28); } }; D.donenler.push(gor(dik(agaclar, W, sahne))); D.agacDik = (l, ust, ton) => gor(dik(l, (x, z) => ({ x, z }), ust, ton)); D.agacSayisi = agaclar.length;
  }

  /* --- lamba ışıkları: hale, yerdeki aydınlık ve ıslak yansıma --- */
  const hale = tuval(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.08, 'rgba(255,255,255,.55)'); g.addColorStop(.22, 'rgba(255,255,255,.2)'); g.addColorStop(.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  D.haleDoku = doku(hale, false, false); const ek = { map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lambalar.flat(), 3));
  const haleler = new T.Points(lg, new T.PointsMaterial({ ...ek, color: 0xffb45e, size: 4.2 })); haleler.layers.enable(1); sahne.add(haleler);
  const hv = new T.InstancedMesh(new T.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...ek, color: 0xff9d45, polygonOffset: true, polygonOffsetFactor: -3 }), lambalar.length); lambalar.forEach((l, i) => hv.setMatrixAt(i, new T.Matrix4().makeTranslation(l[0], .2, l[2]))); hv.frustumCulled = false; sahne.add(hv);

  /* --- trafik ışıkları --- */
  /* Her yön için dört yerde ışık: çizginin sağında yola uzanan kollu direk ve refüjde direk, aynısı kavşağın karşısında.
     Yerel eksen: +x sürücünün sağı, +z sürücüye bakar. toneMapped kapalı: çizicinin renk eğrisi parlak kırmızıyı turuncuya çeviriyordu. */
  const topG = new T.CircleGeometry(.2, 18), SURE = 9.5, SARI = 2, ARA = .8, PARLAK = [[2.6, .012, .012], [2.4, .78, .01], [.02, 2.2, .42]], SONUK = [0x3a0c08, 0x3a2808, 0x083a18];
  G.ayar.isikli.forEach((k, no) => {
    const p = D.nokta(k), i = { x: p.x, z: p.z, i: k[0], j: k[1], faz: no * 3.1, renk: ['', ''], kalan: [0, 0], gecti: [9, 9], m: [], k: [[], []] }; for (const e of [0, 1]) i.m[e] = PARLAK.map(() => new T.MeshBasicMaterial({ fog: false, toneMapped: false }));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!D.icinde(k[0] - dx, k[1] - dz)) continue;
      const l = i.k[dx ? 0 : 1];
      for (const yan of [-1, 1]) for (const kol of [1, 0]) {
        if (yan > 0 && !kol && !D.icinde(k[0] + dx, k[1] + dz)) continue;      // karşıda yol yoksa refüj de yok
        const s0 = yan * 15.6, y0 = kol * (yol + 1), g = new T.Group(); g.position.set(p.x + dx * s0 - dz * y0, 0, p.z + dz * s0 + dx * y0); g.rotation.y = Math.atan2(-dx, -dz); oturt(g, dx, dz); const don = Math.atan2(g.matrixWorld.elements[8], g.matrixWorld.elements[10]);
        Me.ust = S.ust = g.matrixWorld; Me.geo(silG, 0x4a4f54, 0, kol ? 3 : 1.9, 0, 0, .1, kol ? 6 : 3.8, .1); if (kol) Me.kutu(8, .12, .12, 0x4a4f54, -4, 5.95, 0);
        for (const [X, Y, b] of kol ? [[0, 3.1, 1], [-3.8, 5.6, 1.45], [-7.5, 5.6, 1.45]] : [[0, 3.3, 1.15]]) {
          S.kutu(.46 * b, 1.4 * b, .24, 0x15181a, X, Y, .14); S.kutu(.8 * b, 1.74 * b, .02, 0xd8dad8, X, Y, .015); S.kutu(.72 * b, 1.66 * b, .03, 0x0c0e10, X, Y, .03);
          [.44, 0, -.44].forEach((y, s) => { (l[s] ||= new Yigin()).geo(topG, 0xffffff, ...new T.Vector3(X, Y + y * b, .275).applyMatrix4(g.matrixWorld).toArray(), don, b); S.kutu(.44 * b, .03, .24, 0x15181a, X, Y + (y + .215) * b, .37); });
        }
        Me.ust = S.ust = null;
      }
    }
    i.k.forEach((l, e) => l.forEach((Y, s) => uzakta(Y.bitir(sahne, i.m[e][s], false, false), 1.3).layers.enable(1)));
    D.isiklar.push(i);
  });
  D.mal = { duzMat, metalMat, cepheMat, modernMat, asfalt, kaldirim, cim, boyaMat, levhaMat, RENK, topG, PARLAK, SONUK };
  D.isikBul = (i, j) => D.isiklar.find(l => l.i === i && l.j === j);
  S.bitirParcali(sahne, duzMat).forEach(m => uzakta(m, 1).layers.enable(1)); Me.bitirParcali(sahne, metalMat).forEach(m => uzakta(m, .7));

  /* Yerinden oynamayan her şeyin matrisi bir kez hesaplanır. Telefonda ayrıca sisin yuttuğu büyük parçalar ve uzaktaki küçük tabelalar çizilmez. */
  { const var_ = new Set(gizle.map(g => g.m)), hatOk = new Set(D.hatlar.map(h => h.oklar)), v = new T.Vector3();
    for (const m of sahne.children) {
      if (!m.isMesh) continue; m.updateMatrix(); m.matrixAutoUpdate = false; m.updateMatrixWorld(true);
      if (!G.dokunmatik || var_.has(m) || hatOk.has(m) || m.isInstancedMesh || !m.visible || !m.material.isMeshStandardMaterial) continue;
      const g = m.geometry; g.boundingSphere || g.computeBoundingSphere(); const r = g.boundingSphere.radius; if (r > 700) continue; v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);
      gizle.push({ m, m0: { x: v.x, z: v.z }, r: r * .8, sabit: r > 40 ? 430 : Math.min(430, 30 + r * 26) });
    } }
  sahne.traverse(m => { if (m.isMesh && m.material.customProgramCacheKey?.() === 'mtruefalse') m.renderOrder = 2; });      // zemin en son: önü kapalı yerleri boyanmaz
  let sayac = 0, kare = 0;
  D.haritaSon?.(); G.sistem({ kur: hatSec, gunBasi: hatSec, guncelle(dt) {
    sayac += dt;
    if (kare++ % 6 === 0) { const k = D.kamera.position, U = D.kalite.uzak(); for (const g of gizle) g.m.visible = Math.hypot(k.x - g.m0.x, k.z - g.m0.z) - g.r < (g.sabit || U * g.kat) * (g.m.visible ? 1.12 : 1); }      // sınırda duran parça yanıp sönmesin: açılma ve kapanma uzaklığı ayrı
    for (const l of D.isiklar) {
      const t = (sayac + l.faz) % (2 * SURE);
      for (const e of [0, 1]) {
        const u = (t + e * SURE) % (2 * SURE), s1 = SURE - SARI - ARA, r = u < s1 ? 'yesil' : u < s1 + SARI ? 'sari' : 'kirmizi'; l.kalan[e] = (r === 'yesil' ? s1 : r === 'sari' ? s1 + SARI : 2 * SURE) - u; l.gecti[e] += dt;
        if (l.renk[e] !== r) { l.renk[e] = r; l.gecti[e] = 0; ['kirmizi', 'sari', 'yesil'].forEach((q, s) => q === r ? l.m[e][s].color.setRGB(...PARLAK[s]) : l.m[e][s].color.set(SONUK[s])); }
      }
    }
    for (const f of D.donenler) f(dt, sayac);
    const g = D.gece; haleler.visible = hv.visible = g > .02; haleler.material.opacity = g * .9; hv.material.opacity = g * .75; dukkanMat.emissiveIntensity = .1 + g * 1.5; for (const t of tabelalar) t.emissiveIntensity = .12 + g * .9;
    const sk = G.yolcu.siradaki; D.duraklar.forEach(d => { d.cep.visible = D.hat.duraklar.includes(d.no); const h = d.no === sk && !G.durum.son, m = d.cep.material, p = d.cep.perde, tamam = h && G.yolcu.durakta() === d && Math.abs(G.bus.hiz) < .8; d.cep.visible &&= h || d.no !== sk; p.visible = h && G.durum.mod === 'oyun';
      m.color.set(tamam ? 0x2fd25c : 0xffb400); p.material.color.copy(m.color); m.opacity = tamam ? .95 : h ? .62 + Math.sin(sayac * 4) * .18 : .08; p.material.opacity = tamam ? .7 : .4 + Math.sin(sayac * 4) * .12; });
  } });
}
