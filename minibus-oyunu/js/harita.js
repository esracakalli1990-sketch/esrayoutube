/* Harita kuralları: geniş bulvarlar, refüj, yumuşak köşe virajları.
   Kavşaklar düz ızgarada (i, j); haritanın dört köşesi dik dönüş değil, geniş yaydır. */
{
  const D = G.dunya, I = G.ayar.izgara, { nx, nz, ara, yol, kose: KR, serit } = I, SX = (nx - 1) * ara, SZ = (nz - 1) * ara;
  const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const koseMi = (i, j) => (i === 0 || i === nx - 1) && (j === 0 || j === nz - 1);
  Object.assign(D, {
    SX, SZ, YON, koseMi, icinde: (i, j) => i >= 0 && j >= 0 && i < nx && j < nz,
    kl: (i, j) => koseMi(i, j) ? KR : 17,          // kavşak ortasından düz yolun başına kadar
    nokta: ([i, j]) => ({ x: i * ara, z: j * ara }),
    yonu: (dx, dz) => YON.findIndex(y => y[0] === dx && y[1] === dz)
  });
  // yuvarlak köşeli kutuya uzaklık (içerisi eksi)
  const kutu = (u, v, a, b, r) => { const x = Math.abs(u) - a + r, z = Math.abs(v) - b + r; return Math.hypot(Math.max(x, 0), Math.max(z, 0)) + Math.min(Math.max(x, z), 0) - r; };
  D.dis = (x, z) => kutu(x - SX / 2, z - SZ / 2, SX / 2 + yol, SZ / 2 + yol, KR + yol);      // haritanın dış kaldırımından öte: artı
  D.yayaYeri = (x, z) => {                       // kaldırımın içine ne kadar girildi (yolda eksi)
    let d = D.dis(x, z);
    if (x > 0 && z > 0 && x < SX && z < SZ) { const i = Math.floor(x / ara), j = Math.floor(z / ara), u = x - (i + .5) * ara, v = z - (j + .5) * ara; d = Math.max(d, -kutu(u, v, ara / 2 - yol, ara / 2 - yol, koseMi(u > 0 ? i + 1 : i, v > 0 ? j + 1 : j) ? KR - yol : 9)); }
    return d;
  };
  D.zemin = (x, z) => .16 * G.sinir((D.yayaYeri(x, z) + .3) / .8, 0, 1);
  /* köşe yayı: y1 yönünden gelip y2 yönüne dönen, eksenden off kadar sağdaki çizgi. t 0..1 */
  D.yay = (i, j, y1, y2, off) => {
    const [ax, az] = YON[y1], [bx, bz] = YON[y2], cx = i * ara - ax * KR + bx * KR, cz = j * ara - az * KR + bz * KR, sag = ax * bz - az * bx > 0, r = sag ? KR - off : KR + off;       // sağa dönüşte sağ şerit içtedir
    return { boy: r * Math.PI / 2, at: t => { const a = t * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); return { x: cx - bx * r * c + ax * r * s, z: cz - bz * r * c + az * r * s, fx: ax * c + bx * s, fz: az * c + bz * s }; } };
  };
  // kapalı ya da açık çizgi: blok kenarı, dış kenar (d: kenardan içeri kayma)
  D.blokKenar = (i, j, d = 0, adim = 7) => {
    const h = ara / 2 - yol - d, cx = (i + .5) * ara, cz = (j + .5) * ara, p = [];
    for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
      const r = Math.max(.3, (koseMi(sx > 0 ? i + 1 : i, sz > 0 ? j + 1 : j) ? KR - yol : 9) - d), n = Math.max(4, Math.ceil(r / 3));
      for (let k = 0; k <= n; k++) { const a = (a0 + k / n) * Math.PI / 2; p.push([cx + sx * (h - r) + Math.cos(a) * r, cz + sz * (h - r) + Math.sin(a) * r]); }
    } return D.sikla(p, adim, true);
  };
  D.disKenar = (d = 0, adim = 7) => {
    const p = [], r = KR + yol + d; for (const [sx, sz, a0] of [[1, 1, 0], [0, 1, 1], [0, 0, 2], [1, 0, 3]]) for (let k = 0; k <= 14; k++) { const a = (a0 + k / 14) * Math.PI / 2; p.push([(sx ? SX - KR : KR) + Math.cos(a) * r, (sz ? SZ - KR : KR) + Math.sin(a) * r]); } return D.sikla(p, adim, true);
  };
  D.sikla = (p, adim, kapali) => { const s = []; p.forEach((a, k) => { s.push(a); if (k === p.length - 1 && !kapali) return; const b = p[(k + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / adim); for (let q = 1; q < n; q++) s.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); }); return s; };
  D.kenarlar = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (i < nx - 1) D.kenarlar.push({ a: [i, j], b: [i + 1, j], dx: 1, dz: 0 }); if (j < nz - 1) D.kenarlar.push({ a: [i, j], b: [i, j + 1], dx: 0, dz: 1 }); }
  D.koseler = [[0, 0, 3, 0], [nx - 1, 0, 0, 1], [nx - 1, nz - 1, 1, 2], [0, nz - 1, 2, 3]];      // saat yönünde: i, j, giriş, çıkış
}
