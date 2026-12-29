/* Trafik: ızgarada şeridini izleyen, ışıkta duran arabalar. */
{
  const D = G.dunya, { SON, isikBul } = D, { n, ara } = G.ayar.izgara, YON = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const arabalar = [];
  const icinde = (i, j) => i >= 0 && j >= 0 && i < n && j < n;
  const duz = (i, j, y) => { const [dx, dz] = YON[y], x = i * ara - dz * 3, z = j * ara + dx * 3; return { x0: x + dx * 9, z0: z + dz * 9, x1: x + dx * (ara - 9), z1: z + dz * (ara - 9), boy: ara - 18 }; };
  function sonraki(a) {
    const [dx, dz] = YON[a.y], i = a.i + dx, j = a.j + dz;
    const s = [a.y, a.y, (a.y + 1) % 4, (a.y + 3) % 4].filter(y => icinde(i + YON[y][0], j + YON[y][1]));
    const y = a.rakip ? (a.rk = (a.rk + 1) % D.hat.kenarlar.length, a.durdu = false, yonu(D.hat.kenarlar[a.rk])) : G.sec(s), eski = a.yol, yeni = duz(i, j, y);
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
    const w = D.W(a.x, a.z), f = D.yonW(a.x, a.z, a.fx, a.fz), k = D.kamera.position; a.g.position.set(w.x, 0, w.z); a.g.rotation.y = Math.atan2(f.x, f.z); a.g.visible = Math.hypot(w.x - k.x, w.z - k.z) < 230;
  }
  // rakip minibüs: bizim hatta dolaşır, duraktan yolcu kapar (2. günden sonra)
  const yonu = k => YON.findIndex(([dx, dz]) => dx === k.dx && dz === k.dz); let rakip;
  function rakipKur() {
    const v = G.kayit.gun > 1, K = D.hat.kenarlar, a = rakip; a.g.visible = v; const i = arabalar.indexOf(a); if (i >= 0) arabalar.splice(i, 1); if (!v) return;
    a.rk = (D.hat.basKenar + Math.floor(K.length * G.rast(.3, .55))) % K.length; const k = K[a.rk]; a.y = yonu(k); a.i = Math.round(k.p.x / ara); a.j = Math.round(k.p.z / ara); a.yol = duz(a.i, a.j, a.y); a.don = null; a.s = 2; a.hiz = 0; a.bekle = a.takil = a.gec = 0; a.durdu = false; a.laf = 0; arabalar.push(a); konum(a);
    for (const b of arabalar) if (b !== a && Math.hypot(a.x - b.x, a.z - b.z) < 12) b.s = (b.s + 25) % b.yol.boy;
  }
  function rakipDurak(a, dt) {           // hedef hızı döndürür
    a.laf -= dt; const l = G.bus.l, yakin = Math.hypot(l.x - a.x, l.z - a.z); if (yakin < 13 && a.laf < 0 && G.durum.mod === 'oyun') { a.laf = 40; G.soyle(G.sec(['rakip.dar', 'rakip.yavas', 'rakip.helal']), { guc: .8 }); }
    const no = D.hat.kenarlar[a.rk].durak; if (a.don || no < 0 || a.durdu) return 99; const kalan = a.yol.boy / 2 + 1 - a.s; if (kalan < -1) { a.durdu = true; return 99; }
    if (kalan < .8 && a.hiz < .6) {
      a.durdu = true; a.bekle = 3.2; const biz = G.yolcu.durakta(); if ((!biz || biz.no !== no) && !G.durum.son) { const s = G.yolcu.rakipAldi(no, a, Math.random() < .5 ? 2 : 1); a.bekle += s; if (s && G.yolcu.siradaki === no && yakin < 60) { a.laf = 40; G.soyle('rakip.gec', { guc: yakin < 30 ? .8 : .45 }); } }
    }
    return Math.max(0, kalan * 1.1);
  }
  G.trafik = { arabalar, engel: [], get rakip() { return rakip; } };      // engel: o karede yolda duran yaya, servis

  function yerlestir() {
    arabalar.forEach(a => {
      if (a.rakip) return;
      do {
        a.yol = null; a.y = Math.floor(Math.random() * 4); a.i = Math.floor(Math.random() * n); a.j = Math.floor(Math.random() * n);
        if (!icinde(a.i + YON[a.y][0], a.j + YON[a.y][1])) continue;
        a.yol = duz(a.i, a.j, a.y); a.don = null; a.s = G.rast(0, a.yol.boy); a.hiz = 0; a.bekle = a.takil = a.gec = a.cekil = 0; konum(a);
      } while (!a.yol || Math.hypot(a.x - G.bus.l.x, a.z - G.bus.l.z) < 30 || arabalar.some(b => b !== a && b.yol && Math.hypot(a.x - b.x, a.z - b.z) < 9));
    });
  }
  G.sistem({
    kur() { for (let k = 0; k < G.ayar.trafik; k++) arabalar.push({ g: G.dunya.arac.araba(), azami: G.rast(6.5, 9.5) }); rakip = { g: G.dunya.arac.minibus({ alt: 0x8c231c, serit: 0xf2f2f2, yazi: 'BEKLEME YAPMA', plaka: '34 RKP 61', tabela: D.yazi('AYNI HAT', '#120d04', '#ff5a2e', 512, 88) }).g, azami: 8.2, rakip: true, x: 0, z: 0, fx: 0, fz: 1 }; D.sahne.add(rakip.g); yerlestir(); rakipKur(); },
    gunBasi() { yerlestir(); rakipKur(); },
    guncelle(dt) {
      const bp = G.bus.l, bf = bp.f;
      for (const a of arabalar) {
        let hedef = a.don ? 5 : a.azami, engel = false;
        const bak = (x, z, pay) => {
          const dx = x - a.x, dz = z - a.z, on = dx * a.fx + dz * a.fz, yan = Math.abs(-dx * a.fz + dz * a.fx);
          if (on > 0 && yan < 2.1) { const bos = on - pay; if (bos < 1.5 + a.hiz * .9) { hedef = Math.min(hedef, Math.max(0, bos - 1.5)); return true; } }
        };
        a.gec -= dt;
        if (a.gec <= 0) for (const b of arabalar) if (b !== a && bak(b.x, b.z, 4.2 + (b.rakip ? 1.1 : 0) + (a.rakip ? 1.1 : 0))) engel = true;
        for (const b of G.trafik.engel) if (bak(b.x, b.z, b.yaya ? 4.4 : 5)) engel = false; if (a.rakip) hedef = Math.min(hedef, rakipDurak(a, dt));
        let bus = false; a.cekil -= dt; if (!(a.cekil > 0)) for (const s of [-2, 0, 2]) if (bak(bp.x + bf.x * s, bp.z + bf.z * s, 3.6)) bus = true;
        a.sabir = bus && a.hiz < .3 ? (a.sabir || 0) + dt : 0; if (a.sabir > 5) { a.sabir = -4; G.ses.uzakKorna(Math.hypot(bp.x - a.x, bp.z - a.z)); }   // yolu kapatırsan korna yersin
        // kavşakta minibüsle karşılıklı kilitlenirse 5 sn sonra araba yol alır
        const kv = v => Math.abs(v - Math.round(v / ara) * ara) < 13; a.kilit = bus && a.hiz < .3 && Math.abs(G.bus.hiz) < .5 && !G.bus.kapi && kv(bp.x) && kv(bp.z) ? (a.kilit || 0) + dt : 0; if (a.kilit > 5) { a.cekil = 3.5; a.kilit = 0; }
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
