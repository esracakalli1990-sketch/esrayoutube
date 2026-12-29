/* Dünya: yollar, apartmanlar, dükkânlar, ağaçlar, duraklar, ışıklar. */
{
  const D = G.dunya, { T, sahne, Yigin, rs, rsec, tuval, doku, gurultu, pikselden, normalden } = D;
  const { n, ara, yol } = G.ayar.izgara, SON = (n - 1) * ara, { W, kati, oturt } = D;
  const engeller = []; Object.assign(D, { engeller, SON, isiklar: [], duraklar: [], nokta: ([i, j]) => ({ x: i * ara, z: j * ara }) });
  const engel = (x, z, w, d) => engeller.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const duzMat = D.malzeme(), metalMat = D.malzeme({ roughness: .38, metalness: .7 });
  const S = new Yigin(), Me = new Yigin();                       // S: sıva/taş/ahşap ayrıntılar, Me: metal

  /* --- zemin dokuları --- */
  const zeminMat = (N, yuk, renk, ruf, guc, oz = {}) => D.malzeme({ map: doku(pikselden(N, renk)), normalMap: doku(normalden(yuk, N, guc), false), roughnessMap: doku(pikselden(N, ruf), false), roughness: 1, ...oz }, { zemin: true });
  const A = 1024, ince = gurultu(A, 256, 3), genis = gurultu(A, 4, 5), leke = gurultu(A, 10, 4);
  const catlak = (() => { // asfalt çatlakları ve yama izleri
    const c = tuval(A, A, x => {
      x.fillStyle = '#000'; x.fillRect(0, 0, A, A); x.strokeStyle = '#fff';
      for (let k = 0; k < 15; k++) { let X = rs(0, A), Y = rs(0, A), a = rs(0, 6.3); x.lineWidth = rs(.8, 2.4); x.beginPath(); x.moveTo(X, Y); for (let s = 0; s < 42; s++) { a += rs(-.6, .6); X += Math.cos(a) * 9; Y += Math.sin(a) * 9; x.lineTo(X, Y); } x.stroke(); }
      x.fillStyle = '#555'; for (let k = 0; k < 3; k++) x.fillRect(rs(80, 700), rs(80, 700), rs(90, 210), rs(70, 150));
    }), d = c.getContext('2d').getImageData(0, 0, A, A).data; return i => d[i * 4] / 255;
  })();
  const asfYuk = ince.map((v, i) => v + genis[i] * .3 - (catlak(i) > .5 ? .5 : 0));
  const asfalt = zeminMat(A, asfYuk, (i) => { const c = catlak(i), v = 100 + (ince[i] - .5) * 46 + (genis[i] - .5) * 40 - (c > .5 ? 46 : c > .2 ? 14 : 0); return [v * 1.03, v, v * .95]; }, i => [leke[i] * 255, 205 + (ince[i] - .5) * 70 - genis[i] * 45, 0], 1.3);
  const K = 512, kg = gurultu(K, 64, 3), kk = gurultu(K, 5, 3), derz = i => { const y = i / K | 0, s = y / 64 | 0, x = (i % K + (s % 2) * 64) % 128; return x < 4 || y % 64 < 4; };
  const tasRenk = Array.from({ length: 64 }, () => rs(-13, 13)), tasNo = i => { const y = i / K | 0, s = y / 64 | 0; return s * 4 + (((i % K + (s % 2) * 64) % K) / 128 | 0); };
  const kaldirim = zeminMat(K, kg.map((v, i) => v * .35 + (derz(i) ? 0 : 1)), i => { const v = derz(i) ? 82 : 140 + tasRenk[tasNo(i) % 64] + (kg[i] - .5) * 42 + (kk[i] - .5) * 40; return [v, v * .965, v * .9]; }, i => [kk[i] * 255, 225, 0], 1.4);
  const cg = gurultu(K, 128, 3), cb = gurultu(K, 6, 4);
  const cim = zeminMat(K, cg, i => { const v = cg[i] * .6 + cb[i] * .5; return [44 + v * 52, 66 + v * 58, 26 + v * 26]; }, () => [255, 240, 0], 3);

  const duzlem = (m, w, d, x, z, y, olcek) => {
    const g = new T.PlaneGeometry(w, d, Math.ceil(w / 8), Math.ceil(d / 8)); g.rotateX(-Math.PI / 2); g.translate(x, y, z); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const q = W(p.getX(i), p.getZ(i)); p.setX(i, q.x); p.setZ(i, q.z); uv.setXY(i, q.x / olcek, q.z / olcek); } g.computeBoundingSphere();
    g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); g.setAttribute('isik', new T.Float32BufferAttribute(new Float32Array(p.count), 1));
    const k = new T.Mesh(g, m); k.receiveShadow = true; sahne.add(k); return k;
  };
  // uzun parçayı kısa dilimlere böler ki yolla birlikte kıvrılsın
  const boyunca = (x, z, w, d, f) => { const N = Math.max(1, Math.ceil(Math.max(w, d) / 8)), e = w > d; for (let q = 0; q < N; q++) { const o = (q + .5) / N - .5; f(e ? x + o * w : x, e ? z : z + o * d, e ? w / N : w, e ? d : d / N); } };
  duzlem(cim, SON + 460, SON + 190, SON / 2, SON / 2 - 72, -.09, 7);
  duzlem(asfalt, SON + 2 * yol, SON + 2 * yol, SON / 2, SON / 2, 0, 9);
  const TAS = 0x9b968c, bordur = (x, z, w, d) => boyunca(x, z, w, d, (X, Z, a, b) => S.kutu(a, .2, b, TAS, X, .06, Z)); D.yer = 'nokta';
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) {
    const b = ara - 2 * yol, cx = (i + .5) * ara, cz = (j + .5) * ara; duzlem(kaldirim, b, b, cx, cz, .15, 3.2);
    bordur(cx, cz - b / 2, b, .3); bordur(cx, cz + b / 2, b, .3); bordur(cx - b / 2, cz, .3, b); bordur(cx + b / 2, cz, .3, b);
  }
  const dis = SON + 2 * yol;
  for (const [w, d, x, z] of [[dis + 20, 10, SON / 2, -yol - 5], [dis + 12, 9, SON / 2, SON + yol + 4.5], [10, dis, -yol - 5, SON / 2], [10, dis, SON + yol + 5, SON / 2]]) duzlem(kaldirim, w, d, x, z, .15, 3.2);
  bordur(SON / 2, -yol, dis, .3); bordur(SON / 2, SON + yol, dis, .3); bordur(-yol, SON / 2, .3, dis); bordur(SON + yol, SON / 2, .3, dis);

  /* --- yol çizgileri: aşınmış boya --- */
  const boyaDoku = tuval(256, 256, x => { const im = x.createImageData(256, 256), g = gurultu(256, 32, 4); for (let i = 0; i < 65536; i++) { const v = G.sinir((g[i] - .33) * 5, .12, 1); im.data.set([255, 255, 255, v * 235], i * 4); } x.putImageData(im, 0, 0); });
  const boya = new Yigin(), boyaMat = D.malzeme({ map: doku(boyaDoku), transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { zemin: false });
  const duzG = new T.PlaneGeometry(1, 1); duzG.rotateX(-Math.PI / 2);
  const cizgi = (x, z, w, d, renk = 0xd9d5c8, ry = 0) => { const a = rs(), b = rs(); boya.geo(duzG, renk, x, .012, z, ry, w, 1, d, 0, 0, 0, (i, u, v) => [u * w / 3 + a, v * d / 3 + b]); };
  for (let k = 0; k < n; k++) for (let i = 0; i < n - 1; i++) {
    for (let s = 14; s < ara - 11; s += 6) { cizgi(i * ara + s, k * ara, 3, .14); cizgi(k * ara, i * ara + s, .14, 3); }
    for (const y of [-yol + .35, yol - .35]) { boyunca(i * ara + ara / 2, k * ara + y, ara - 18, .11, cizgi); boyunca(k * ara + y, i * ara + ara / 2, .11, ara - 18, cizgi); }
    for (const [q, s] of [[8.4, 1], [ara - 8.4, -1]]) {
      for (let y = -5.2; y <= 5.3; y += 1.04) { cizgi(i * ara + q, k * ara + y, 2.6, .52); cizgi(k * ara + y, i * ara + q, .52, 2.6); }
      cizgi(i * ara + q + s * 2.3, k * ara - s * 2.9, .4, 5.2); cizgi(k * ara + s * 2.9, i * ara + q + s * 2.3, 5.2, .4);
    }
  }
  /* --- hat okları --- */
  const okG = new T.ShapeGeometry(new T.Shape([[0, 1.5], [.75, .3], [.26, .3], [.26, -1.5], [-.26, -1.5], [-.26, .3], [-.75, .3]].map(p => new T.Vector2(...p)))); okG.rotateX(Math.PI / 2); okG.index.array.reverse(); okG.attributes.normal.array.forEach((_, i, a) => a[i] = i % 3 === 1 ? 1 : 0);
  boya.bitir(sahne, boyaMat, false);
  // her hattın kenarları, durak sırası ve yerdeki sarı okları
  D.hatlar = G.ayar.hatlar.map(({ ad, yol: H }) => {
    const Y = new Yigin(), duraklar = [], kenarlar = H.map((a, k) => {
      const b = H[(k + 1) % H.length], p = D.nokta(a), q = D.nokta(b), dx = Math.sign(q.x - p.x), dz = Math.sign(q.z - p.z);
      const no = G.ayar.duraklar.findIndex(d => '' + d.a === '' + a && '' + d.b === '' + b); if (no >= 0) duraklar.push(no);
      for (let s = 18; s < ara - 12; s += 12) Y.geo(okG, 0xffb400, p.x + dx * s - dz * 3, .016, p.z + dz * s + dx * 3, Math.atan2(dx, dz), 1, 1, 1, 0, 0, .12, (i, u, v) => [u * .3, v * .3]);
      return { p, q, dx, dz, durak: no };
    });
    const giris = [[[4, 2], [4, 3]], [[4, 3], [3, 3]]].map(([a, b]) => kenarlar.findIndex((k, i) => '' + H[i] === '' + a && '' + H[(i + 1) % H.length] === '' + b));      // otopark çıkışı hattın hangi kenarında
    const cikis = giris.findIndex(g => g >= 0); let bas = duraklar[0]; if (cikis >= 0) for (let q = 1; q <= kenarlar.length; q++) { const d = kenarlar[(giris[cikis] + q) % kenarlar.length].durak; if (d >= 0) { bas = d; break; } }
    return { ad, duraklar, kenarlar, bas, cikis: Math.max(0, cikis), basKenar: Math.max(0, giris[cikis] ?? 0), oklar: Y.bitir(sahne, boyaMat, false) };
  });
  const hatSec = () => { D.hat = D.hatlar[(G.kayit.gun - 1) % D.hatlar.length]; D.hatlar.forEach(h => h.oklar.visible = h === D.hat); };
  D.yer = null;

  /* --- duraklar --- */
  const levhaMat = (t) => new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .25, roughness: .4, side: T.DoubleSide });
  const camY = new Yigin(), tabelalar = [];
  G.ayar.duraklar.forEach((d, no) => {
    const p = D.nokta(d.a), q0 = D.nokta(d.b), dx = Math.sign(q0.x - p.x), dz = Math.sign(q0.z - p.z), sx = -dz, sz = dx, y = Math.atan2(dx, dz), mx = p.x + dx * ara / 2, mz = p.z + dz * ara / 2;
    const g = new T.Object3D(); g.position.set(mx + sx * 8.5, .15, mz + sz * 8.5); g.rotation.y = y; oturt(g, dx, dz); sahne.add(g);
    S.ust = Me.ust = camY.ust = g.matrixWorld;   // yerel: +z gidiş yönü, -x kaldırım içi
    for (const z of [-2.5, 0, 2.5]) { Me.kutu(.09, 2.5, .09, 0x3c4146, -.75, 1.25, z); } for (const z of [-2.5, 2.5]) Me.kutu(.09, 2.5, .09, 0x3c4146, .6, 1.25, z);
    Me.kutu(1.75, .1, 5.5, 0x2e3338, -.05, 2.53, 0); Me.kutu(.06, .2, 5.5, 0xb02a1c, .83, 2.5, 0); S.kutu(1.4, .02, 5.2, 0xfff1d0, -.05, 2.46, 0, 0, 0, 0, .7);
    camY.kutu(.03, 1.9, 4.9, 0x9fc4cc, -.75, 1.4, 0); camY.kutu(1.2, 1.9, .03, 0x9fc4cc, -.1, 1.4, -2.5);
    for (const q of [-.12, .02, .16]) S.kutu(.11, .05, 3, 0x7a5233, -.42 + q, .5, 0); for (const z of [-1.2, 1.2]) Me.kutu(.35, .46, .06, 0x3c4146, -.4, .24, z);
    Me.kutu(.08, 3.1, .08, 0x3c4146, .75, 1.55, 3.6);
    S.ust = Me.ust = camY.ust = null;
    const t = levhaMat(D.yazi(d.ad.toLocaleUpperCase('tr'), '#0b3f7a', '#ffffff', 512, 112)); tabelalar.push(t);
    for (const [w, h, X, Y, Z] of [[2.4, .52, .2, 2.95, 3.6], [3.4, .74, -.05, 2.98, -2.7]]) { const l = new T.Mesh(new T.PlaneGeometry(w, h), t); l.layers.enable(1); l.position.set(X, Y, Z); l.rotation.y = Math.PI; g.add(l); }
    const cep = new T.Mesh(new T.PlaneGeometry(4.2, 13), new T.MeshBasicMaterial({ color: 0xffb400, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); cep.rotation.set(-Math.PI / 2, 0, y); cep.position.set(mx + sx * 3.7, .02, mz + sz * 3.7); oturt(cep, dx, dz); sahne.add(cep);
    D.duraklar.push({ no, ad: d.ad, w: W(mx + sx * 3.7, mz + sz * 3.7), x: mx + sx * 3.7, z: mz + sz * 3.7, dx, dz, sx, sz, cep });
  });
  camY.bitir(sahne, new T.MeshStandardMaterial({ color: 0xa9c8cf, transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false }), false, false);

  /* --- cephe dokusu: 4x4 pencere; renk, kabartma ve maske (r ışık, g pürüz, b duvar) --- */
  const F = 1024, H4 = F / 4, sg = gurultu(F, 128, 3), sk = gurultu(F, 5, 5), pen = [];
  for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) pen.push({ x: a * H4, y: b * H4, kapi: a === 1, isik: rs() < .5 ? rs(.55, 1) : rs(0, .1), perde: rs(), pr: rsec(['#d9cdb8', '#c9b49a', '#e6e2da', '#8c5d52', '#7b8a94']) });
  const olcu = p => p.kapi ? [p.x + 62, p.y + 46, 132, 200] : [p.x + 66, p.y + 58, 124, 116];
  const cRenk = tuval(F, F, x => {
    x.fillStyle = '#e6e2da'; x.fillRect(0, 0, F, F);
    for (const p of pen) {
      const [X, Y, w, h] = olcu(p); x.fillStyle = 'rgba(60,50,40,.35)'; x.fillRect(X - 3, Y + h + 6, w + 6, 14);
      x.fillStyle = '#f3f1ec'; x.fillRect(X - 7, Y - 7, w + 14, h + 14);
      const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, '#0d1318'); g.addColorStop(1, '#2b353b'); x.fillStyle = g; x.fillRect(X, Y, w, h);
      x.fillStyle = p.pr; if (p.perde < .4) { x.fillRect(X, Y, w * .24, h); x.fillRect(X + w * .76, Y, w * .24, h); x.fillStyle = 'rgba(0,0,0,.18)'; for (let q = 0; q < w * .24; q += 6) { x.fillRect(X + q, Y, 2, h); x.fillRect(X + w * .76 + q, Y, 2, h); } } else if (p.perde < .72) x.fillRect(X, Y, w, h * rs(.25, .8));
      x.fillStyle = '#eceae4'; x.fillRect(X + w / 2 - 5, Y, 10, h); if (!p.kapi) x.fillRect(X, Y + h * .3, w, 6);
      x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(X, Y, w, 9); x.fillRect(X, Y, 6, h);
      x.fillStyle = '#cfcabf'; x.fillRect(X - 14, Y + h + 6, w + 28, 9);
    }
    for (let b = 0; b < 4; b++) { x.fillStyle = 'rgba(70,60,50,.22)'; x.fillRect(0, b * H4 + H4 - 10, F, 5); }
    const im = x.getImageData(0, 0, F, F), d = im.data; for (let i = 0; i < F * F; i++) { const v = .82 + (sg[i] - .5) * .22 + (sk[i] - .5) * .5; for (let e = 0; e < 3; e++) d[i * 4 + e] *= Math.min(1.12, v); } x.putImageData(im, 0, 0);
  });
  const cMaske = tuval(F, F, x => { x.fillStyle = 'rgb(0,225,255)'; x.fillRect(0, 0, F, F); for (const p of pen) { const [X, Y, w, h] = olcu(p); x.fillStyle = 'rgb(0,120,0)'; x.fillRect(X - 14, Y - 7, w + 28, h + 22); x.fillStyle = `rgb(${p.isik * 255 | 0},22,0)`; x.fillRect(X, Y, w / 2 - 5, h); x.fillRect(X + w / 2 + 5, Y, w / 2 - 5, h); } });
  const cYuk = (() => { const c = tuval(F, F, x => { x.fillStyle = '#999'; x.fillRect(0, 0, F, F); for (const p of pen) { const [X, Y, w, h] = olcu(p); x.fillStyle = '#ddd'; x.fillRect(X - 14, Y + h + 6, w + 28, 9); x.fillStyle = '#777'; x.fillRect(X - 7, Y - 7, w + 14, h + 14); x.fillStyle = '#222'; x.fillRect(X, Y, w, h); x.fillStyle = '#777'; x.fillRect(X + w / 2 - 5, Y, 10, h); } }), d = c.getContext('2d').getImageData(0, 0, F, F).data; return sg.map((v, i) => d[i * 4] / 255 + v * .12); })();
  const cepheMat = D.malzeme({ map: doku(cRenk), normalMap: doku(normalden(cYuk, F, 2.2), false), roughnessMap: doku(cMaske, false), roughness: 1, envMapIntensity: 1.1 }, { cephe: true });

  /* --- dükkân cepheleri: 4x3 atlas --- */
  const DW = 2048, DH = 1536, dw = 512, dh = 512, DK = G.ayar.dukkanlar, zem = ['#8c231c', '#1b3c5c', '#25523d', '#c79a2a', '#5b1f47', '#20242a', '#c2510f', '#0f6b73'];
  const dukkanCiz = (x, isikli) => DK.forEach((ad, k) => {
    const X = k % 4 * dw, Y = (k / 4 | 0) * dh, r = zem[k % zem.length]; x.save(); x.translate(X, Y);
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
  const Ce = new Map(), Du = new Yigin(), Cat = new Yigin(), parca = (x, z) => { const a = `${x / 90 | 0},${z / 90 | 0}`; if (!Ce.has(a)) Ce.set(a, new Yigin()); return Ce.get(a); };
  const RENK = [0xe9dcc0, 0xd9b48f, 0xc9cfc8, 0xe3c987, 0xc98f77, 0xf0ece2, 0xaab9bf, 0xd8c3b0, 0xb9a58c, 0xdfe0dc], dG = new T.PlaneGeometry(1, 1), silG = new T.CylinderGeometry(1, 1, 1, 14), KAT = 3.1; let dk = 0;
  const cephe = (Y, w, h, d, renk, x, y, z) => { const a = rs(0, 4) | 0, b = rs(0, 4) | 0, is = rs(.6, 1); Y.kutu(w, h, d, renk, x, y + h / 2, z, 0, 0, 0, is, (i, u, v) => i >= 8 && i < 16 ? [.01, .01] : [(u * Math.max(1, Math.round((i < 8 ? d : w) / 3.3)) + a) / 4, (v * Math.round(h / KAT) + b) / 4]); };
  const catiMat = 0x8f4630, prizma = (() => { const g = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); return g; })();
  function bina(x, z, w, d, kat, nx, nz) {
    const Y = parca(x, z), renk = rsec(RENK), alt = 3.9, h = kat * KAT, en = nx ? d : w, der = nx ? w : d, ry = Math.atan2(nx, nz);
    D.yer = kati(x, z, nx ? 0 : 1, nx ? 1 : 0); Y.kutu(w, alt, d, 0x8d877c, x, alt / 2, z, 0, 0, 0, 0, () => [.01, .01]); cephe(Y, w, h, d, renk, x, alt, z); engel(x, z, w, d);
    const o = new T.Object3D(); o.position.set(x + nx * der / 2, 0, z + nz * der / 2); o.rotation.y = ry; o.updateMatrixWorld(); S.ust = Me.ust = Du.ust = o.matrixWorld;      // yerel: +z yola bakar
    const adet = en > 12 ? 2 : 1, dg = en / adet;
    for (let i = 0; i < adet; i++) {
      const k = dk++ * 5 % DK.length, X = (i + .5) * dg - en / 2, u0 = k % 4 / 4, v0 = 1 - ((k / 4 | 0) + 1) / 3;
      Du.geo(dG, 0xffffff, X, 1.95, .03, 0, dg - .5, 3.7, 1, 0, 0, 0, (q, u, v) => [u0 + u / 4, v0 + v / 3]);
      if (rs() < .55) { const c = rsec([0x7a2a24, 0x2b4a3e, 0x37506a, 0x9c8450, 0x6a6862]); S.kutu(dg - .7, .06, 1.7, c, X, 2.72, .85, 0, .3); S.kutu(dg - .7, .26, .04, c, X, 2.36, 1.66); }
    }
    S.kutu(en + .5, .22, .7, 0xb8b2a6, 0, alt, .12); S.kutu(en + .5, .3, .6, 0xc9c3b6, 0, alt + h, .1);
    // balkonlar
    const bay = Math.max(1, Math.round(en / 3.3)), bw = en / bay, tip = rs();
    for (let b = 0; b < bay; b++) {
      if ((b + dk) % 2 && bay > 2) { if (rs() < .5) for (let q = 0; q < kat; q++) if (rs() < .3) { const X = (b + .5) * bw - en / 2 + 1.25, Yk = alt + q * KAT + .7; S.kutu(.8, .55, .32, 0xd8d8d4, X, Yk, .2); S.geo(silG, 0x2a2c2e, X - .12, Yk, .37, 0, .21, .02, .21, Math.PI / 2); } continue; }
      for (let q = 0; q < kat; q++) {
        const X = (b + .5) * bw - en / 2, Yk = alt + q * KAT, bg = bw * .92; S.kutu(bg, .16, 1.25, 0xc2bcb0, X, Yk + .06, .62);
        if (tip < .4) { S.kutu(bg, .85, .08, renk, X, Yk + .55, 1.2); for (const s of [-1, 1]) S.kutu(.08, .85, 1.2, renk, X + s * (bg / 2 - .04), Yk + .55, .62); Me.kutu(bg, .05, .05, 0x55595d, X, Yk + 1.05, 1.2); }
        else { Me.kutu(bg, .05, .05, 0x33373a, X, Yk + 1.05, 1.2); for (let c = 0; c <= 9; c++) Me.kutu(.025, .9, .025, 0x33373a, X - bg / 2 + bg * c / 9, Yk + .6, 1.2); for (const s of [-1, 1]) Me.kutu(.03, .05, 1.2, 0x33373a, X + s * bg / 2, Yk + 1.05, .62); }
        if (rs() < .28) for (let c = 0; c < 5; c++) S.kutu(.3, rs(.4, .75), .02, rsec([0xd8d6cf, 0x7a4a46, 0x5a6c7c, 0xc2b28a, 0x55585c]), X - bg / 2 + .5 + c * .46, Yk + 1.3, 1.28);
        else if (rs() < .3) S.geo(new T.IcosahedronGeometry(.2, 0), 0x3f5a2a, X + bg * .35, Yk + 1.12, 1.05, 0, 1.3);
      }
    }
    // çatı: kiremit veya teras; güneş enerjisi, çanak anten
    const ust = alt + h; S.ust = Me.ust = Du.ust = null;
    if (rs() < .5) Cat.geo(prizma, catiMat, x, ust + 1.25, z, 0, w + 1, 2.3, d + 1);
    else {
      for (const [W, Dd, X, Z] of [[w, .2, 0, d / 2 - .1], [w, .2, 0, -d / 2 + .1], [.2, d, w / 2 - .1, 0], [.2, d, -w / 2 + .1, 0]]) S.kutu(W, .9, Dd, 0xb5afa3, x + X, ust + .45, z + Z);
      S.kutu(3, 2.4, 3, 0xbdb6a8, x + rs(-2, 2), ust + 1.2, z + rs(-2, 2));
      for (let q = 0; q < 2; q++) { const X = x + rs(-w / 3, w / 3), Z = z + rs(-d / 3, d / 3); S.kutu(1.8, .06, 1.6, 0x141c2a, X, ust + 1.1, Z, 0, .6); Me.geo(silG, 0xd6d8da, X, ust + 1.8, Z - .75, 0, .3, 1.7, .3, 0, Math.PI / 2); }
    }
    for (let q = 0; q < 2; q++) S.geo(new T.SphereGeometry(.45, 10, 5, 0, 6.3, 0, 1), 0xd9d9d5, x + nx * der * .4 + rs(-3, 3) * (nz ? 1 : 0), ust + 1.5, z + nz * der * .4 + rs(-3, 3) * (nx ? 1 : 0), .5, 1, .5, 1, 1.1);
    D.yer = null;
  }

  /* --- yerleşim --- */
  const girisler = [[312, 315, 188, 212], [268, 292, 231, 235], [233, 236, 350, 370], [164, 168, 352, 372], [244, 248, 100, 134], [246, 270, 84, 89]], acik = (x, z) => girisler.some(g => x > g[0] && x < g[1] && z > g[2] && z < g[3]);      // araç girişlerine ağaç, lamba konmaz
  const agaclar = [], agac = (x, z, b = rs(.85, 1.25)) => acik(x, z) || agaclar.push({ x, z, b, r: rs(0, 6.3) }), kat = () => 3 + (rs(0, 4) | 0);
  const lambalar = [], lamba = (x, z, dx, dz) => {        // dx,dz: yola bakan yön
    if (acik(x, z)) return;
    D.yer = kati(x, z, Math.abs(dz), Math.abs(dx)); const ucu = new T.Vector3(x + dx * 2.1, 7, z + dz * 2.1).applyMatrix4(D.yer);
    Me.geo(silG, 0x3d4247, x, 3.6, z, 0, .075, 7.2, .075); Me.geo(silG, 0x3d4247, x, .4, z, 0, .14, .8, .14); Me.kutu(dx ? 2.2 : .07, .07, dz ? 2.2 : .07, 0x3d4247, x + dx * 1.05, 7.2, z + dz * 1.05);
    S.kutu(dx ? .75 : .26, .09, dz ? .75 : .26, 0xffd9a0, x + dx * 2.1, 7.13, z + dz * 2.1, 0, 0, 0, 2.2); lambalar.push(ucu.toArray()); D.yer = null;
  };
  /* özel bloklar: her semt kendini belli etsin */
  const silindir = (r1, r2, h, renk, x, y, z, par = 24, Y = S, is = 0) => Y.geo(new T.CylinderGeometry(r1, r2, h, par), renk, x, y, z, 0, 1, 1, 1, 0, 0, is);
  const yaziLev = (ad, w, x, y, z, ry, zemin = '#0b3f7a') => { const t = levhaMat(D.yazi(ad, zemin, '#ffffff', 768, 96)); tabelalar.push(t); const l = new T.Mesh(new T.PlaneGeometry(w, w / 8), t); l.position.set(x, y, z); l.rotation.y = ry; l.updateMatrix(); l.applyMatrix4(D.yer); l.layers.enable(1); sahne.add(l); };
  const kamu = (ad, renk, nx, nz, kt = 5) => (cx, cz) => {          // büyük resmî bina: önü çim ve bayrak
    const Y = parca(cx, cz), w = nx ? 26 : 50, d = nx ? 50 : 26, h = kt * KAT, ox = cx - nx * 9, oz = cz - nz * 9, on = 13, ry = Math.atan2(nx, nz); duzlem(cim, 60, 60, cx, cz, .19, 6);
    Y.kutu(w + .6, 1, d + .6, 0x77726a, ox, .5, oz, 0, 0, 0, 0, () => [.01, .01]); cephe(Y, w, h, d, renk, ox, 1, oz); S.kutu(w + 1, .7, d + 1, 0xc9c3b6, ox, h + 1.3, oz); engel(ox, oz, w, d);
    const o = new T.Object3D(); o.position.set(ox + nx * on, 0, oz + nz * on); o.rotation.y = ry; o.updateMatrixWorld(); S.ust = o.matrixWorld;
    S.kutu(13, .5, 5, 0xd8d2c4, 0, 5, 2.4); for (let q = -2; q <= 2; q++) S.geo(silG, 0xe6e0d2, q * 2.8, 2.5, 4.3, 0, .28, 5, .28); for (let q = 0; q < 4; q++) S.kutu(13, .22, 6.4 - q * .5, 0xbcb6aa, 0, .11 + q * .22, 3.2 - q * .25); S.kutu(5, 3.2, .1, 0x1c262c, 0, 2.5, .06, 0, 0, 0, .3); S.ust = null;
    yaziLev(ad, nx || nz ? 16 : 16, ox + nx * (on + .35), h - 1.2, oz + nz * (on + .35), ry);
    for (const q of [-9, 9]) { const X = cx + nx * 22 + (nz ? q : 0), Z = cz + nz * 22 + (nx ? q : 0); Me.geo(silG, 0xd0d3d6, X, 5, Z, 0, .06, 10, .06); S.kutu(nx ? .04 : 1.9, 1.25, nx ? 1.9 : .04, 0xc8102e, X + (nx ? 0 : 1), 9.2, Z + (nx ? 1 : 0)); }
    for (const q of [-24, -16, 16, 24]) { agac(cx + nx * 23 + (nz ? q : 0), cz + nz * 23 + (nx ? q : 0), 1.2); agac(cx - nx * 27 + (nz ? q : 0), cz - nz * 27 + (nx ? q : 0), 1.1); }
  };
  const stadyum = (cx, cz) => {
    duzlem(cim, 40, 26, cx, cz, .2, 5); const duvar = [];
    for (let q = 0; q < 44; q++) { const a = q / 44 * 6.2832, c = Math.cos(a), si = Math.sin(a), b = Math.atan2(c, si); for (let k = 0; k < 5; k++) S.kutu(4.6, 1.2, 1.7, q % 4 < 2 ? 0x9b2320 : 0xe4dfd3, cx + c * (21.5 + k * 1.7), .8 + k * 1.1, cz + si * (16.5 + k * 1.7), b); S.kutu(4.6, 10, .5, 0xd6d1c6, cx + c * 30.4, 5, cz + si * 25.4, b); if (q % 2) S.kutu(.5, 11.4, .9, 0x8f2a25, cx + c * 30.9, 5.7, cz + si * 25.9, b); S.kutu(4.8, .16, 7, 0xe9ebec, cx + c * 27.4, 10.6, cz + si * 22.4, b, .14); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = cx + a * 27, Z = cz + b * 25; Me.geo(silG, 0x7c8388, X, 11, Z, 0, .28, 22, .28); S.kutu(4.4, 2.6, .4, 0xfff4dc, X, 22.5, Z, Math.atan2(-a, -b), .3, 0, 1.8); }
    for (const x of [-18.6, 18.6]) Me.kutu(.12, 2.2, 6, 0xe8e8e8, cx + x, 1.3, cz); for (const [w, d, x, z] of [[.12, 24, 0, 0], [38, .12, 0, 12], [38, .12, 0, -12]]) S.kutu(w, .02, d, 0xf2f2ee, cx + x, .22, cz + z);
    yaziLev('ŞEHİR STADYUMU', 18, cx, 8.2, cz - 26.5, Math.PI, '#7d1a18'); engel(cx, cz, 61, 51);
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
  const rampa = (x, z, w, d) => S.kutu(d ? 1.3 : w, .05, d || 1.3, 0x5b5e60, x, .1, z, 0, d ? 0 : .12 * Math.sign(z % ara - 40), d ? -.12 * Math.sign(x % ara - 40) : 0), citle = (x, z, w, d) => { S.kutu(w, .7, d, 0xb9b2a4, x, .5, z); Me.kutu(w, .06, d < 1 ? .06 : d, 0x3c4146, x, 1.35, z); Me.kutu(w, .06, d < 1 ? .06 : d, 0x3c4146, x, 1.1, z); engel(x, z, w, d); };
  D.zemin = (x, z) => { const u = v => Math.abs(v - Math.round(v / ara) * ara); return .16 * G.sinir((Math.min(u(x), u(z)) - 5.7) / .8, 0, 1); };       // kaldırım yüksekliği
  D.mekan = {
    otopark: { ad: 'Otopark', park: { x: 279.5, z: 196, dx: 0, dz: 1 }, dolu: [266, 270.5, 275, 284, 288.5], kapilar: [{ a: [4, 2], b: [4, 3], x: 314, z: 200 }, { a: [4, 3], b: [3, 3], x: 280, z: 234 }] },
    yikama: { ad: 'Oto yıkama', ic: [166, 234, 334, 370], x: 200, z: 360, masa: { x: 206, z: 377 }, galeri: [[184, 338], [200, 338], [216, 338]], kapilar: [{ a: [3, 4], b: [3, 5], x: 234, z: 360 }, { a: [2, 5], b: [2, 4], x: 166, z: 361 }] },
    pompa: { ad: 'Benzinlik', ic: [246, 270, 87, 137], x: 258, z: 112, x0: 246, x1: 270, z0: 87, z1: 135, kapilar: [{ a: [3, 2], b: [3, 1], x: 246, z: 118 }, { a: [3, 1], b: [4, 1], x: 258, z: 86 }] }
  };
  for (const [k, x, z] of [['otopark', 280, 200], ['yikama', 200, 360], ['pompa', 280, 120]]) D.mekan[k].mat = kati(x, z);
  const ampul = (x0, z0, x1, z1, y) => { for (let q = 0; q <= 12; q++) { const t = q / 12; S.geo(kureG, 0xffb84d, x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * .7, z0 + (z1 - z0) * t, 0, .045, .045, .045, 0, 0, 2.2); } }, kureG = new T.SphereGeometry(1, 8, 6);
  const otopark = (cx, cz) => {
    const x0 = cx - 40, z0 = cz - 40, Y = kati(cx, cz); for (let k = 0; k < 4; k++) { bina(x0 + 17.6 + k * 15, z0 + 17, 14.6, 12, kat(), 0, -1); if (k === 1 || k === 2) bina(x0 + 17, z0 + 17.6 + k * 15, 12, 14.6, kat(), -1, 0); }
    duzlem(asfalt, 50, 50, 289, 209, .17, 9); lamba(300, 186, 0, 1); lamba(265, 222, 1, 0); D.yer = Y;
    for (let k = 0; k < 8; k++) S.kutu(.12, .02, 6.4, 0xd9d5c8, 263.8 + k * 4.5, .18, 190.6); S.kutu(31.5, .02, .12, 0xd9d5c8, 279.5, .18, 187.4);
    citle(313.2, 187.6, .3, 6.5); citle(313.2, 222, .3, 24); citle(266.8, 233.2, 6, .3); citle(301, 233.2, 24, .3); engel(274.4, 197, 2.4, 2.4); engel(270.5, 190.6, 2.2, 6.2); engel(288.5, 190.6, 2.2, 6.2); rampa(314.2, 200, 0, 19); rampa(280, 234.2, 19);
    for (const [x, z] of [[313.2, 190.8], [313.2, 210], [269.8, 233.2], [289, 233.2]]) { S.kutu(.5, 5, .5, 0x8c231c, x, 2.5, z); engel(x, z, .6, .6); }
    yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 313.5, 4.4, 200.4, Math.PI / 2, '#8c231c'); yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 279.4, 4.4, 233.5, 0, '#8c231c'); yaziLev('MİNİBÜSÇÜLER OTOPARKI', 17, 279.4, 4.4, 232.9, Math.PI, '#8c231c');
    S.kutu(3.6, 2.7, 3.2, 0xe3c987, 306, 1.5, 226); S.kutu(4.2, .2, 3.8, 0x8f4630, 306, 2.95, 226); S.kutu(.06, 1, 1.8, 0xffdf9e, 304.18, 1.9, 226, 0, 0, 0, .8); engel(306, 226, 3.8, 3.4);
    for (const z of [217, 222]) { S.kutu(.5, .07, 1.7, 0x6e4a2c, 311, .62, z); Me.kutu(.4, .45, 1.5, 0x33373a, 311, .38, z); } agac(310, 230, 1); agac(267, 230, 1); D.yer = Y;
  };
  const yikama = (cx, cz) => {
    const Y = D.yer; duzlem(asfalt, 68, 43, cx, 348.4, .17, 9); duzlem(cim, 60, 15, cx, 379, .18, 6); duzlem(kaldirim, 13, 9, 207, 377, .2, 3.2);
    rampa(234.2, 360, 0, 18); rampa(165.8, 361, 0, 18);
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
    const x0 = cx - 40, z0 = cz - 40, Y = kati(cx, cz); for (let k = 0; k < 4; k++) { const q = 17.6 + k * 15; if (k > 1) bina(x0 + q, z0 + 17, 14.6, 12, kat(), 0, -1); bina(x0 + q, z0 + 63, 14.6, 12, kat(), 0, 1); if (k === 1 || k === 2) bina(x0 + 63, z0 + q, 12, 14.6, kat(), 1, 0); }
    duzlem(asfalt, 24, 48, 258, 110.2, .17, 9); D.yer = Y; rampa(245.8, 117, 0, 30); rampa(258, 85.8, 21);
    S.kutu(15, .5, 14, 0xf2f3f3, 258, 5.1, 113); S.kutu(15.2, .28, 14.2, 0xc0392b, 258, 5.1, 113); for (const x of [-4.6, 4.6]) S.kutu(.5, .05, 10, 0xeaf4ff, 258 + x, 4.83, 113, 0, 0, 0, 1.8);
    S.kutu(1.3, .24, 11, 0xb8b2a6, 258, .28, 113); engel(258, 113, 1.4, 11); for (const z of [108.6, 117.4]) S.kutu(.4, 4.8, .4, 0xd9dcde, 258, 2.6, z);
    for (const z of [111, 115]) { S.kutu(.75, 1.75, .95, 0xc0392b, 258, 1.25, z); S.kutu(.8, .5, .7, 0x11181c, 258, 1.65, z); S.kutu(.82, .2, .5, 0x9fe8b0, 258, 1.7, z, 0, 0, 0, .9); for (const s of [-1, 1]) { S.kutu(.08, .3, .12, 0x15171a, 258 + s * .42, 1.2, z + .25); S.geo(new T.TorusGeometry(.3, .03, 5, 12, 3.4), 0x15171a, 258 + s * .42, .95, z, Math.PI / 2, 1, 1, 1, 0, 3.1); } }
    S.kutu(7.6, 4, 17, 0xe9e6df, 274.4, 2.1, 113); S.kutu(8.2, .4, 17.6, 0xc0392b, 274.4, 4.2, 113); S.kutu(.06, 2.2, 13, 0xffe2a8, 270.56, 1.6, 113, 0, 0, 0, .9); for (let q = -6; q <= 6; q += 2) S.kutu(.1, 2.3, .1, 0x33373a, 270.52, 1.6, 113 + q); engel(274.4, 113, 8, 17); yaziLev('MARKET', 6, 270.3, 3.35, 113, -Math.PI / 2, '#c0392b');
    S.kutu(.3, 7, 2.6, 0xf2f3f3, 249, 3.6, 91); engel(249, 91, .8, 2.8); for (const s of [-1, 1]) { yaziLev('GÜL PETROL', 2.5, 249 + s * .17, 6.6, 91, s * Math.PI / 2, '#c0392b'); yaziLev('MOTORİN', 2.3, 249 + s * .17, 5.7, 91, s * Math.PI / 2, '#20242a'); }
  };
  const OZEL = { '3,2': otopark, '2,4': yikama, '3,1': pompa, '0,0': meydan, '0,1': 'cami', '0,2': pazar, '1,2': 'park', '2,2': stadyum, '3,0': kamu('ÜNİVERSİTE', 0xc98f77, -1, 0), '4,1': kamu('DEVLET HASTANESİ', 0xeef0ee, 1, 0, 7), '4,2': kamu('ADLİYE', 0xd8c3b0, 0, 1), '1,3': kamu('ANADOLU LİSESİ', 0xe3c987, 0, 1, 3) };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) {
    const x0 = i * ara, z0 = j * ara, cx = x0 + ara / 2, cz = z0 + ara / 2;
    const ozel = OZEL[i + ',' + j]; D.yer = ozel ? kati(cx, cz) : null;
    if (ozel && ozel !== 'park' && ozel !== 'cami') { ozel(cx, cz); D.yer = null; continue; }
    if (ozel === 'park') {
      duzlem(cim, 56, 56, cx, cz, .19, 6); duzlem(kaldirim, 56, 4, cx, cz, .22, 3.2); duzlem(kaldirim, 4, 56, cx, cz, .23, 3.2);
      S.geo(new T.CylinderGeometry(5, 5.2, .8, 36, 1, true), 0xa8a294, cx, .55, cz); S.geo(new T.RingGeometry(4.5, 5.05, 36), 0xb8b2a4, cx, .95, cz, 0, 1, 1, 1, -Math.PI / 2); S.geo(new T.CylinderGeometry(.5, .8, 1.8, 16), 0xa8a294, cx, .9, cz); S.geo(new T.CylinderGeometry(1.6, .3, .4, 20), 0xa8a294, cx, 1.9, cz);
      const su = new T.Mesh(new T.CircleGeometry(4.6, 32), new T.MeshStandardMaterial({ color: 0x16393f, roughness: .06, metalness: .1 })); su.rotation.x = -Math.PI / 2; su.position.set(W(cx, cz).x, .8, W(cx, cz).z); sahne.add(su); engel(cx, cz, 9, 9);
      for (let a = 0; a < 40; a++) { const x = rs(-26, 26), z = rs(-26, 26); if (Math.abs(x) > 4 && Math.abs(z) > 4 && Math.hypot(x, z) > 10) agac(cx + x, cz + z, rs(1, 1.6)); }
      for (const a of [-16, 16]) for (const s of [-1, 1]) { S.kutu(1.7, .07, .5, 0x6e4a2c, cx + a, .65, cz + s * 2.8); S.kutu(1.7, .5, .06, 0x6e4a2c, cx + a, 1, cz + s * 3.05); Me.kutu(1.5, .45, .3, 0x33373a, cx + a, .4, cz + s * 2.85); }
      D.yer = null; continue;
    }
    if (ozel === 'cami') {
      const tas = 0xcfc6b2, kur = 0x6d7f82, pc = 0x1c262c, kb = (r, x, y, z) => { S.geo(new T.CylinderGeometry(r * 1.04, r * 1.04, r * .28, 32), tas, x, y + r * .14, z); S.geo(new T.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), kur, x, y + r * .28, z); Me.geo(new T.ConeGeometry(r * .05, r * .28, 6), 0xc7a24a, x, y + r * 1.4, z); };
      S.kutu(24, 9, 24, tas, cx, 4.5, cz); S.kutu(25, .5, 25, 0xddd5c3, cx, 9.1, cz); S.kutu(19, 3, 19, tas, cx, 10.7, cz); kb(9, cx, 12, cz); for (const a of [-9.6, 9.6]) for (const b of [-9.6, 9.6]) kb(2.3, cx + a, 9.3, cz + b);
      for (let q = 0; q < 20; q++) { const a = q / 20 * 6.283; S.kutu(.75, 1.5, .1, pc, cx + Math.sin(a) * 9.4, 13.3, cz + Math.cos(a) * 9.4, a, 0, 0, .35); }
      for (const s of [-1, 1]) for (let q = -2; q <= 2; q++) for (const y of [2.8, 6.4]) { S.kutu(1.5, 2.2, .1, pc, cx + q * 4.4, y, cz + s * 12.02, 0, 0, 0, .3); S.kutu(.1, 2.2, 1.5, pc, cx + s * 12.02, y, cz + q * 4.4, 0, 0, 0, .3); }
      for (let q = -2; q <= 2; q++) { kb(1.9, cx + q * 4.6, 5, cz - 14.6); for (const y of [-1, 1]) S.geo(silG, 0xe2dccd, cx + q * 4.6 + y * 2.2, 2.5, cz - 16.6, 0, .26, 5, .26); } S.kutu(23, .5, 4.6, tas, cx, 5, cz - 14.5);
      for (const a of [-15, 15]) { const X = cx + a, Z = cz - 11; S.geo(silG, tas, X, 4, Z, 0, 1.7, 8, 1.7); S.geo(new T.CylinderGeometry(1, 1.15, 24, 18), tas, X, 19, Z); for (const y of [17, 24]) { S.geo(new T.CylinderGeometry(1.75, 1.1, 1, 18), 0xddd5c3, X, y, Z); S.geo(new T.CylinderGeometry(1.75, 1.75, .8, 18, 1, true), 0xddd5c3, X, y + .8, Z); S.geo(new T.TorusGeometry(1.5, .07, 4, 14), 0xffe0a8, X, y - .4, Z, 0, 1, 1, 1, Math.PI / 2, 0, 1.4); } S.geo(new T.ConeGeometry(1.2, 6.5, 18), kur, X, 34.2, Z); Me.geo(new T.ConeGeometry(.12, 1.4, 6), 0xc7a24a, X, 38, Z); }
      engel(cx, cz - 2, 33, 30); for (let a = -24; a <= 24; a += 8) { agac(cx + a, cz + 24); if (Math.abs(a) > 9) agac(cx + a, cz - 24); if (Math.abs(a) < 20) { agac(cx - 24, cz + a); agac(cx + 24, cz + a); } }
      D.yer = null; continue;
    }
    for (let k = 0; k < 4; k++) {
      const q = 17.6 + k * 15, w = 14.6; bina(x0 + q, z0 + 17, w, 12, kat(), 0, -1); bina(x0 + q, z0 + ara - 17, w, 12, kat(), 0, 1);
      if (k === 1 || k === 2) { bina(x0 + 17, z0 + q, 12, w, kat(), -1, 0); bina(x0 + ara - 17, z0 + q, 12, w, kat(), 1, 0); }
    }
    for (let a = 0; a < 5; a++) agac(cx + rs(-13, 13), cz + rs(-13, 13));
  }
  for (let q = -4; q <= SON + 5; q += 15.4) { bina(q, -yol - 13, 14.8, 12, kat() + 1, 0, 1); bina(-yol - 13, q, 12, 14.8, kat() + 1, 1, 0); bina(SON + yol + 13, q, 12, 14.8, kat() + 1, -1, 0); }
  engel(SON / 2, -31, SON + 180, 48); engel(-31, SON / 2, 48, SON + 180); engel(SON + 31, SON / 2, 48, SON + 180); engel(SON / 2, SON + yol + 26, SON + 180, 38);
  // sokak lambaları ve kaldırım ağaçları
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < n; k++) {
    if (k) { for (const q of [24, 56]) { lamba(i * ara + q, k * ara - 6.7, 0, 1); lamba(k * ara - 6.7, i * ara + q, 1, 0); } } if (k < n - 1) { for (const q of k ? [30, 62] : [24, 56]) { lamba(i * ara + q, k * ara + 6.7, 0, -1); lamba(k * ara + 6.7, i * ara + q, -1, 0); } }
    for (const s of [16, 66]) { if (k) { agac(i * ara + s, k * ara - 7.7, .8); agac(k * ara - 7.7, i * ara + s, .8); } if (k < n - 1) { agac(i * ara + s, k * ara + 7.7, .8); agac(k * ara + 7.7, i * ara + s, .8); } }
  }
  // sahil: korkuluk, kayalar, tekneler
  D.yer = 'nokta'; for (let q = -10; q <= SON + 10; q += 2) Me.kutu(.05, 1, .05, 0xc9cdd0, q, .65, SON + yol + 8.7); for (const y of [.75, 1.15]) boyunca(SON / 2, SON + yol + 8.7, SON + 24, .06, (x, z, w, d) => Me.kutu(w, .06, d, 0xc9cdd0, x, y, z)); D.yer = null;
  for (let q = 0; q < 240; q++) { const w = W(rs(-30, SON + 30), SON + yol + rs(9.6, 13)); S.geo(new T.DodecahedronGeometry(1, 0), rsec([0x6d6961, 0x7f7a70, 0x5a5750]), w.x, rs(-.9, -.2), w.z, rs(0, 6), rs(.7, 1.6), rs(.5, 1.1), rs(.7, 1.5)); }
  for (let q = 10; q < SON; q += 20) agac(q, SON + yol + 6, 1);
  const tg = new T.SphereGeometry(1, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2);
  for (const [x, z] of [[40, 60], [125, 85], [205, 57], [90, 140], [300, 66], [370, 100], [255, 120]].map(b => [b[0], SON + b[1]])) { const r = rs(0, 6); S.geo(tg, 0xe8e6e0, x, .4, z, r, 1.7, 1.6, 5); S.kutu(3, .12, 8.4, 0x7a5233, x, .35, z, r); S.kutu(1.9, 1.5, 2.6, 0xf2f0ea, x, 1.1, z, r); Me.geo(silG, 0xd0d3d6, x, 4.2, z, 0, .05, 7.5, .05); }

  /* tepeler ve yamaç evleri */
  const uz = (x, z) => Math.hypot(Math.max(0, Math.abs(x - SON / 2) - SON / 2 - 34), Math.max(0, -z - 34)), te = gurultu(128, 6, 4), yuks = (x, z) => { const r = 175 + uz(x, z), t = te[((x + 700 | 0) % 128 + 128) % 128 + (((z + 700 | 0) % 128 + 128) % 128) * 128]; return G.sinir((r - 175) / 260, 0, 1) ** .8 * (55 + (Math.sin(x * .013) + Math.cos(z * .017 + 1)) * 16) * G.sinir((SON + 25 - z) / 90, 0, 1) + t * G.sinir((r - 175) / 60, 0, 1) * 3; };
  const hg = new T.PlaneGeometry(SON + 1060, 900, 100, 60); hg.rotateX(-Math.PI / 2); hg.translate(SON / 2, 0, SON + 20 - 450); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = W(x, z); p.setXYZ(i, w.x, yuks(x, z) - .6, w.z); } for (let i = 0; i < p.count; i++) hg.attributes.uv.setXY(i, p.getX(i) / 24, p.getZ(i) / 24); hg.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3).fill(.8), 3)); hg.setAttribute('isik', new T.Float32BufferAttribute(new Float32Array(p.count), 1)); hg.computeVertexNormals(); }
  sahne.add(new T.Mesh(hg, cim));
  const uzak = new Yigin(), catilar = new Yigin();
  for (let q = 0; q < 540; q++) { const x = rs(-330, SON + 330), z = rs(-330, SON), r = uz(x, z); if (r < 16 || r > 270) continue; const w = rs(9, 15), d = rs(9, 14), k = 2 + (rs(0, 5) | 0), y = yuks(x, z) - 2; D.yer = kati(x, z); cephe(uzak, w, k * KAT + 2, d, rsec(RENK), x, y, z); if (rs() < .6) catilar.geo(prizma, catiMat, x, y + k * KAT + 3, z, 0, w + 1, 2.4, d + 1); D.yer = null; }
  uzak.bitir(sahne, cepheMat, false, false).layers.enable(1); catilar.bitir(sahne, duzMat, false, false);

  // uzaktaki ayrıntı çizilmez: her parça için kaç kat uzakta gizleneceği tutulur
  const gizle = [], uzakta = (m, kat) => { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); gizle.push({ m, kat, m0: m.geometry.boundingSphere.center, r: m.geometry.boundingSphere.radius * .7 }); return m; };
  Ce.forEach(y => y.bitir(sahne, cepheMat).layers.enable(1)); Du.bitirParcali(sahne, dukkanMat, false).forEach(m => uzakta(m, 1.2).layers.enable(1)); Cat.bitirParcali(sahne, duzMat, true, 120);

  /* --- ağaçlar: yaprak kümeleri --- */
  const yaprak = tuval(256, 256, x => { for (let k = 0; k < 330; k++) { const a = rs(0, 6.3), r = Math.sqrt(rs()) * 108, l = rs(16, 40); x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(rs(0, 6.3)); x.fillStyle = `hsl(${rs(74, 102)} ${rs(28, 46)}% ${l}%)`; x.beginPath(); x.ellipse(0, 0, rs(9, 15), rs(4, 7), 0, 0, 7); x.fill(); x.restore(); } });
  const yY = new Yigin(), pl = new T.PlaneGeometry(1, 1), ob = new T.Object3D();
  for (let k = 0; k < 30; k++) { const a = rs(0, 6.3), e = Math.acos(rs(-.55, 1)), r = rs(.75, 1.35), X = Math.sin(e) * Math.cos(a) * r, Y = Math.cos(e) * r * .95, Z = Math.sin(e) * Math.sin(a) * r, s = rs(1.3, 1.9), b = yY.n.length; yY.geo(pl, rsec([0xffffff, 0xd8dcc8, 0xb9c2a4]), X, 4.1 + Y, Z, rs(0, 6.3), s, s, s, rs(-1.2, 1.2), rs(0, 6), 0, (i, u, v) => [u, v]); for (let q = b; q < yY.n.length; q += 3) { yY.n[q] = X / 1.5; yY.n[q + 1] = Y / 1.5 + .35; yY.n[q + 2] = Z / 1.5; } }
  const gY = new Yigin(); gY.geo(new T.CylinderGeometry(.1, .17, 3.2, 8, 3), 0x54473a, 0, 1.6, 0); for (let k = 0; k < 5; k++) { const a = k * 1.26; gY.geo(new T.CylinderGeometry(.03, .08, 1.7, 5), 0x54473a, Math.cos(a) * .45, 3.6, Math.sin(a) * .45, -a, 1, 1, 1, 0, -.6); }
  const bolge = new Map(); agaclar.forEach(a => { Object.assign(a, W(a.x, a.z)); const k = Math.floor(a.x / 80) + ',' + Math.floor(a.z / 80); bolge.has(k) ? bolge.get(k).push(a) : bolge.set(k, [a]); });
  const coklu = (Y, m) => { const kaynak = Y.bitir(new T.Scene(), m).geometry; for (const l of bolge.values()) {
    const g = new T.BufferGeometry(), kure = new T.Box3().setFromPoints(l.map(a => ob.position.set(a.x, 3, a.z).clone())).getBoundingSphere(new T.Sphere()); kure.radius += 5; g.attributes = kaynak.attributes; g.index = kaynak.index; g.boundingSphere = kure;
    const im = new T.InstancedMesh(g, m, l.length); l.forEach((a, i) => { ob.position.set(a.x, .1, a.z); ob.rotation.y = a.r; ob.scale.set(a.b, a.b * (1 + a.r * .03), a.b); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); }); im.castShadow = im.receiveShadow = true; sahne.add(uzakta(im, 1.15));
  } };
  const yt = doku(yaprak, true, false); coklu(yY, D.malzeme({ map: yt, alphaTest: .45, side: T.DoubleSide, roughness: .8, envMapIntensity: .6 })); coklu(gY, duzMat);

  /* --- lamba ışıkları: hale, yerdeki aydınlık ve ıslak yansıma --- */
  const hale = tuval(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.08, 'rgba(255,255,255,.55)'); g.addColorStop(.22, 'rgba(255,255,255,.2)'); g.addColorStop(.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  D.haleDoku = doku(hale, false, false); const ek = { map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lambalar.flat(), 3));
  const haleler = new T.Points(lg, new T.PointsMaterial({ ...ek, color: 0xffb45e, size: 4.2 })); haleler.layers.enable(1); sahne.add(haleler);
  const hv = new T.InstancedMesh(new T.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...ek, color: 0xff9d45, polygonOffset: true, polygonOffsetFactor: -3 }), lambalar.length); lambalar.forEach((l, i) => hv.setMatrixAt(i, new T.Matrix4().makeTranslation(l[0], .2, l[2]))); hv.frustumCulled = false; sahne.add(hv);

  /* --- trafik ışıkları --- */
  const topG = new T.SphereGeometry(.17, 12, 8), SURE = 9, SARI = 1.6, PARLAK = [0xff2010, 0xffa810, 0x20ff70], SONUK = [0x3a0c08, 0x3a2808, 0x083a18];
  G.ayar.isikli.forEach((k, no) => {
    const p = D.nokta(k), i = { x: p.x, z: p.z, i: k[0], j: k[1], faz: no * 3.1, renk: ['', ''], m: [], k: [[], []] }; for (const e of [0, 1]) i.m[e] = PARLAK.map(c => new T.MeshBasicMaterial({ color: c }));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = k[0] - dx, b = k[1] - dz; if (a < 0 || b < 0 || a >= n || b >= n) continue;
      const g = new T.Group(); g.position.set(p.x - dx * 7.4 - dz * 6.8, 0, p.z - dz * 7.4 + dx * 6.8); g.rotation.y = Math.atan2(-dx, -dz); oturt(g, dx, dz);
      Me.ust = S.ust = g.matrixWorld; Me.geo(silG, 0x4a4f54, 0, 2.6, 0, 0, .08, 5.2, .08); Me.kutu(4, .09, .09, 0x4a4f54, 2, 5.15, 0);
      const l = i.k[dx ? 0 : 1];
      for (const [X, Y] of [[0, 3.4], [3.8, 4.7]]) { S.kutu(.44, 1.3, .3, 0x15181a, X, Y, .05); S.kutu(.62, 1.5, .03, 0x15181a, X, Y, -.1); [.4, 0, -.4].forEach((y, s) => { (l[s] ||= new Yigin()).geo(topG, 0xffffff, ...new T.Vector3(X, Y + y, .18).applyMatrix4(g.matrixWorld).toArray()); S.kutu(.4, .03, .22, 0x15181a, X, Y + y + .19, .3); }); }
      Me.ust = S.ust = null;
    }
    i.k.forEach((l, e) => l.forEach((Y, s) => uzakta(Y.bitir(sahne, i.m[e][s], false, false), 1.5).layers.enable(1)));
    D.isiklar.push(i);
  });
  D.isikBul = (i, j) => D.isiklar.find(l => l.i === i && l.j === j);
  S.bitirParcali(sahne, duzMat).forEach(m => uzakta(m, 1).layers.enable(1)); Me.bitirParcali(sahne, metalMat).forEach(m => uzakta(m, .7));

  let sayac = 0, kare = 0;
  G.sistem({ kur: hatSec, gunBasi: hatSec, guncelle(dt) {
    sayac += dt;
    if (kare++ % 6 === 0) { const k = D.kamera.position, U = D.kalite.SEVIYE[D.kalite.seviye].uzak; for (const g of gizle) g.m.visible = Math.hypot(k.x - g.m0.x, k.z - g.m0.z) - g.r < U * g.kat; }
    for (const l of D.isiklar) {
      const t = (sayac + l.faz) % (2 * SURE);
      for (const e of [0, 1]) {
        const u = (t + e * SURE) % (2 * SURE), r = u < SURE - SARI - .8 ? 'yesil' : u < SURE - .8 ? 'sari' : 'kirmizi';
        if (l.renk[e] !== r) { l.renk[e] = r; ['kirmizi', 'sari', 'yesil'].forEach((q, s) => q === r ? l.m[e][s].color.set(PARLAK[s]).multiplyScalar(3.2) : l.m[e][s].color.set(SONUK[s])); }
      }
    }
    const g = D.gece; haleler.visible = hv.visible = g > .02; haleler.material.opacity = g * .9; hv.material.opacity = g * .75; dukkanMat.emissiveIntensity = .1 + g * 1.5; for (const t of tabelalar) t.emissiveIntensity = .12 + g * .9;
    const sk = G.yolcu.siradaki; D.duraklar.forEach(d => { d.cep.visible = D.hat.duraklar.includes(d.no); d.cep.material.opacity = d.no === sk ? .15 + Math.sin(sayac * 4) * .06 : .05; });
  } });
}
