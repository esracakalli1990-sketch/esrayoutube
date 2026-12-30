/* Şehir hayatı: geçitteki yayalar, kaldırımda yürüyenler, günlük görev. */
{
  const D = G.dunya, { sahne } = D, A = G.ayar, R = D.arac, { ara, nx, nz, yol } = A.izgara, KY = yol + 4.6, bus = G.bus;
  const yurut = (g, t, h = 9) => g.bacak.forEach((b, i) => b.rotation.x = Math.sin(t * h + i * Math.PI) * .5);
  const koy = (g, x, z, dx, dz) => { const w = D.W(x, z), f = D.yonW(x, z, dx, dz); g.position.x = w.x; g.position.z = w.z; g.position.y = D.zemin(x, z) || .02; g.rotation.y = Math.atan2(f.x, f.z); };

  /* yaya geçidi: ışıksız kavşağın yakın geçidinden karşıya geçerler */
  const gecen = []; let sonraki = 25; const S = G.sehir = { gecen, sikGec: false };
  function dogur() {
    const l = bus.l, f = l.f, dx = Math.abs(f.x) > .9 ? Math.sign(f.x) : 0, dz = !dx && Math.abs(f.z) > .9 ? Math.sign(f.z) : 0; if (!dx && !dz) return false;
    const u = dx ? l.x * dx : l.z * dz, k = Math.ceil((u + 40) / ara) * ara, mes = k - u - 12.7, i = Math.round((dx ? k * dx : l.x) / ara), j = Math.round((dz ? k * dz : l.z) / ara);
    if (mes < 26 || mes > 60 || !D.icinde(i, j) || D.koseMi(i, j) || D.isikBul(i, j)) return false;
    const cx = i * ara - dx * 12.7, cz = j * ara - dz * 12.7, yon = Math.random() < .5 ? 1 : -1, no = Math.floor(Math.random() * 10);
    for (let q = 0; q < (Math.random() < .35 ? 2 : 1); q++) gecen.push({ g: R.insan((no + q * 3) % 10), cx, cz, dx, dz, yon, s: -11.6 - q * 1.1, kay: q * .8 - .4, hiz: G.rast(1.35, 1.7), t: q, kadin: (no + q * 3) % 2, onder: !q });
    return true;
  }
  function gecitler(dt) {
    if ((sonraki -= dt * (S.sikGec ? 4 : 1)) < 0) sonraki = G.durum.asama !== 'cikis' && dogur() ? G.rast(26, 48) * (G.durum.gece ? 2 : 1) : 1;
    const l = bus.l, f = l.f;
    for (const y of [...gecen]) {
      y.t += dt; if (y.kac > 0) { y.kac -= dt; y.s -= 4 * dt * (y.s > -11.6 ? 1 : 0); } else y.s += y.hiz * dt;
      const x = y.cx - y.dz * y.s * y.yon + y.dx * y.kay, z = y.cz + y.dx * y.s * y.yon + y.dz * y.kay; koy(y.g, x, z, -y.dz * y.yon, y.dx * y.yon); yurut(y.g, y.t); y.x = x; y.z = z;
      const yolda = Math.abs(y.s) < 10.2; if (yolda) G.trafik.engel.push({ x, z, yaya: true });
      if (y.onder && !y.bitti && yolda) {
        const on = (y.cx - l.x) * y.dx + (y.cz - l.z) * y.dz - 3.1, ayni = f.x * y.dx + f.z * y.dz > .7 && Math.abs((y.cx - l.x) * y.dz - (y.cz - l.z) * y.dx) < 11, yan = Math.abs((x - l.x) * y.dz - (z - l.z) * y.dx), h = bus.hiz;
        if (ayni && on < 16 && on > 0 && h < .8 && !y.verdi) { y.verdi = true; G.durum.yolVerilen++; G.memnun(1); G.soyle(y.kadin ? 'banka.sagol' : 'pompa.eyvallah', { t: 'iyi', guc: .8 }); }
        else if (ayni && on < .8 && on > -3 && h > 2 && yan < 4.2) {
          y.bitti = true; for (const q of gecen) if (q.cx === y.cx && q.cz === y.cz) q.kac = 1.4; G.durum.ceza += A.cezaYaya; G.memnun(-3); G.yay('ceza'); G.soyle(y.kadin ? 'banka.ay' : 'pompa.hop', { t: 'kotu' }); G.yay('soz', { m: `Yayaya yol vermedin: −${A.cezaYaya} ₺`, t: 'kotu' });
        }
      }
      if (y.s > 12.4 || y.t > 45) { sahne.remove(y.g); gecen.splice(gecen.indexOf(y), 1); }
    }
  }
  S.yayaVar = () => gecen.some(y => { const l = bus.l, on = (y.cx - l.x) * y.dx + (y.cz - l.z) * y.dz; return on > 2 && on < 40 && y.s < 10 && l.f.x * y.dx + l.f.z * y.dz > .7 && Math.abs((y.cx - l.x) * y.dz - (y.cz - l.z) * y.dx) < 11; });

  /* kaldırımda yürüyenler: hep yakın çevrede */
  const gezen = [];
  function yerBul(g) {
    const l = bus.l, a = G.rast(0, 6.3), r = G.rast(35, 100), x = l.x + Math.cos(a) * r, z = l.z + Math.sin(a) * r, i = G.sinir(Math.round(x / ara), 0, nx - 1), j = G.sinir(Math.round(z / ara), 0, nz - 1), yatay = Math.random() < .5, s = G.rast(50, ara - 50);
    let yan = Math.random() < .5 ? 1 : -1; const e = yatay ? j : i; if (e === 0) yan = 1; if (e === (yatay ? nz : nx) - 1) yan = -1;
    Object.assign(g, yatay ? { sx: G.sinir(Math.floor(x / ara), 0, nx - 2) * ara, sz: j * ara + yan * KY, dx: 1, dz: 0 } : { sx: i * ara + yan * KY, sz: G.sinir(Math.floor(z / ara), 0, nz - 2) * ara, dx: 0, dz: 1 }, { s, y: Math.random() < .5 ? 1 : -1, hiz: G.rast(1, 1.5), t: G.rast(0, 9) });
  }
  function gez(dt) {
    const c = bus.poz; for (const g of gezen) {
      g.t += dt; g.s += g.y * g.hiz * dt; if (g.s < 48 || g.s > ara - 48) { g.s = G.sinir(g.s, 48, ara - 48); g.y *= -1; }
      koy(g.g, g.sx + g.dx * g.s, g.sz + g.dz * g.s, g.dx * g.y, g.dz * g.y); yurut(g.g, g.t, 7.5 * g.hiz); if (Math.hypot(g.g.position.x - c.x, g.g.position.z - c.z) > 125) yerBul(g);
    }
  }

  /* günlük görev: son = yalnız akşam belli olur */
  const GOREV = [
    c => ({ ad: `${c.y} yolcu taşı`, hedef: c.y, olc: d => d.tasinan, odul: 200 }),
    () => ({ ad: 'Ceza yeme', hedef: 1, son: true, olc: d => d.ceza ? 0 : 1, odul: 180 }),
    c => ({ ad: `${c.h} ₺ hasılat yap`, hedef: c.h, olc: d => d.hasilat, odul: 220 }),
    () => ({ ad: '3 yayaya yol ver', hedef: 3, olc: d => d.yolVerilen, odul: 180 }),
    () => ({ ad: 'Kaza yapma', hedef: 1, son: true, olc: d => d.hasar ? 0 : 1, odul: 180 }),
    c => ({ ad: `Memnuniyeti ${c.m} yap`, hedef: c.m, olc: () => Math.floor(G.kayit.memnuniyet), odul: 200 })
  ];
  const gorevSec = () => { const g = G.kayit.gun, t = G.tip(); S.gorev = { ...GOREV[(g - 1) % GOREV.length]({ y: G.durum.gece ? 10 + t.koltuk - 14 : Math.min(60, 26 + g + (t.koltuk - 14) * 2), h: Math.round((G.durum.gece ? .55 : 1) * (900 + Math.min(25, g) * 14) * t.ucret / 25 / 50) * 50, m: G.sinir(Math.ceil((G.kayit.memnuniyet + 6) / 5) * 5, 60, 95) }), bitti: false }; S.sikGec = /yaya/.test(S.gorev.ad); };
  S.gorevSonuc = () => { const g = S.gorev; return g && (g.bitti || g.olc(G.durum) >= g.hedef); };
  const sil = () => { for (const y of gecen.splice(0)) sahne.remove(y.g); sonraki = 25; };
  G.sistem({
    kur() { for (let i = 0; i < 9; i++) { const g = { g: R.insan(i) }; yerBul(g); gezen.push(g); } gorevSec(); },
    gunBasi() { sil(); gorevSec(); gezen.forEach(yerBul); },
    guncelle(dt) {
      const hayat = !G.durum.gece && (D.kalite.seviye > 0 || !G.dokunmatik); gezen.forEach((g, i) => g.g.visible = hayat || i < 3); gez(dt);
      if (G.durum.mod !== 'oyun') return; if (!G.durum.son && !(G.bakim.ariza && G.bakim.ariza.asama !== 'git')) gecitler(dt); else if (gecen.length) gecitler(dt);
      const g = S.gorev; if (!g.bitti && !g.son && g.olc(G.durum) >= g.hedef) { g.bitti = true; G.ses.para(); G.yay('soz', { m: `Görev tamam! +${g.odul} ₺`, t: 'iyi' }); }
    }
  });
}
