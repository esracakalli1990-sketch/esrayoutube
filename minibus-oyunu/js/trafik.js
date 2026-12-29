/* Trafik: ızgarada şeridini izleyen, ışıkta duran arabalar. */
{
  const { T, sahne, mat, kutu, SON, isikBul } = G.dunya, { n, ara } = G.ayar.izgara, YON = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const renk = [0xe8452c, 0xf2f0ea, 0x2b6cb0, 0x3a3f45, 0xffc93c, 0x7d9b76, 0xb7bcc2].map(c => mat(c)), cam = mat(0x27414b), koyu = mat(0x22282c);
  const arabalar = [];
  const icinde = (i, j) => i >= 0 && j >= 0 && i < n && j < n;
  const duz = (i, j, y) => { const [dx, dz] = YON[y], x = i * ara - dz * 3, z = j * ara + dx * 3; return { x0: x + dx * 9, z0: z + dz * 9, x1: x + dx * (ara - 9), z1: z + dz * (ara - 9), boy: ara - 18 }; };
  function sonraki(a) {
    const [dx, dz] = YON[a.y], i = a.i + dx, j = a.j + dz;
    const s = [a.y, a.y, (a.y + 1) % 4, (a.y + 3) % 4].filter(y => icinde(i + YON[y][0], j + YON[y][1]));
    const y = G.sec(s), eski = a.yol, yeni = duz(i, j, y);
    const t = (yeni.x0 - eski.x1) * dx + (yeni.z0 - eski.z1) * dz, k = y === a.y ? t / 2 : t;
    a.don = { x0: eski.x1, z0: eski.z1, cx: eski.x1 + dx * k, cz: eski.z1 + dz * k, x1: yeni.x0, z1: yeni.z0, boy: y === a.y ? t : Math.hypot(yeni.x0 - eski.x1, yeni.z0 - eski.z1) * 1.12 };
    a.i = i; a.j = j; a.y = y; a.yol = yeni;
  }
  function konum(a) {
    if (a.don) {
      const d = a.don, t = Math.min(1, a.s / d.boy), q = 1 - t;
      a.x = q * q * d.x0 + 2 * q * t * d.cx + t * t * d.x1; a.z = q * q * d.z0 + 2 * q * t * d.cz + t * t * d.z1;
      a.fx = 2 * q * (d.cx - d.x0) + 2 * t * (d.x1 - d.cx); a.fz = 2 * q * (d.cz - d.z0) + 2 * t * (d.z1 - d.cz);
      const u = Math.hypot(a.fx, a.fz) || 1; a.fx /= u; a.fz /= u;
    } else { const t = a.s / a.yol.boy; a.x = a.yol.x0 + (a.yol.x1 - a.yol.x0) * t; a.z = a.yol.z0 + (a.yol.z1 - a.yol.z0) * t; [a.fx, a.fz] = YON[a.y]; }
    a.g.position.set(a.x, 0, a.z); a.g.rotation.y = Math.atan2(a.fx, a.fz);
  }
  function model() {
    const g = new T.Group(), m = G.sec(renk); sahne.add(g);
    kutu(1.8, .65, 4, m, 0, .7, 0, g).castShadow = true; kutu(1.55, .6, 2.1, cam, 0, 1.3, -.2, g).castShadow = true; kutu(1.58, .1, 1.9, m, 0, 1.62, -.2, g);
    for (const x of [-.8, .8]) for (const z of [-1.25, 1.25]) kutu(.3, .6, .6, koyu, x, .32, z, g);
    for (const x of [-.6, .6]) { kutu(.35, .18, .06, G.trafik.far, x, .8, 2, g); kutu(.35, .18, .06, G.trafik.stop, x, .8, -2, g); }
    return g;
  }
  G.trafik = { arabalar, far: new T.MeshBasicMaterial({ color: 0xfff6d0 }), stop: new T.MeshBasicMaterial({ color: 0xb02318 }) };

  function yerlestir() {
    arabalar.forEach(a => {
      do {
        a.yol = null; a.y = Math.floor(Math.random() * 4); a.i = Math.floor(Math.random() * n); a.j = Math.floor(Math.random() * n);
        if (!icinde(a.i + YON[a.y][0], a.j + YON[a.y][1])) continue;
        a.yol = duz(a.i, a.j, a.y); a.don = null; a.s = G.rast(0, a.yol.boy); a.hiz = 0; a.bekle = a.takil = a.gec = 0; konum(a);
      } while (!a.yol || Math.hypot(a.x - G.bus.poz.x, a.z - G.bus.poz.z) < 30 || arabalar.some(b => b !== a && b.yol && Math.hypot(a.x - b.x, a.z - b.z) < 9));
    });
  }
  G.sistem({
    kur() { for (let k = 0; k < G.ayar.trafik; k++) arabalar.push({ g: model(), azami: G.rast(6.5, 9.5) }); yerlestir(); },
    gunBasi: yerlestir,
    guncelle(dt) {
      const bf = G.bus.ileri(), bp = G.bus.poz;
      for (const a of arabalar) {
        let hedef = a.don ? 5 : a.azami, engel = false;
        const bak = (x, z, pay) => {
          const dx = x - a.x, dz = z - a.z, on = dx * a.fx + dz * a.fz, yan = Math.abs(-dx * a.fz + dz * a.fx);
          if (on > 0 && yan < 2.1) { const bos = on - pay; if (bos < 1.5 + a.hiz * .9) { hedef = Math.min(hedef, Math.max(0, bos - 1.5)); return true; } }
        };
        a.gec -= dt;
        if (a.gec <= 0) for (const b of arabalar) if (b !== a && bak(b.x, b.z, 4.2)) engel = true;
        let bus = false; for (const s of [-2, 0, 2]) if (bak(bp.x + bf.x * s, bp.z + bf.z * s, 3.6)) bus = true;
        // kilitlenmeyi çöz: arabalar birbirini 6 sn beklerse biri geçer
        a.takil = engel && !bus && a.hiz < .3 ? a.takil + dt : 0; if (a.takil > 6) { a.gec = 2.5; a.takil = 0; }
        if (!a.don) {
          const kalan = a.yol.boy - a.s, [dx, dz] = YON[a.y], l = kalan < 16 && isikBul(a.i + dx, a.j + dz);
          if (l && l.renk[dx ? 0 : 1] !== 'yesil' && !(l.renk[dx ? 0 : 1] === 'sari' && kalan < 5)) hedef = Math.min(hedef, Math.max(0, kalan - .8));
        }
        if ((a.bekle -= dt) > 0) hedef = 0;
        a.hiz += G.sinir(hedef - a.hiz, -14 * dt, 4 * dt); a.s += a.hiz * dt;
        if (a.don) { if (a.s >= a.don.boy) { a.s -= a.don.boy; a.don = null; } }
        else if (a.s >= a.yol.boy) { a.s -= a.yol.boy; sonraki(a); }
        konum(a);
      }
    }
  });
}
