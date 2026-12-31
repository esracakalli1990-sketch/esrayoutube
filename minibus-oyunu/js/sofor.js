/* Şoför: enerji, yemek, uyku, tecrübe ve beceriler. */
{
  const A = G.ayar, S = A.sofor, k = () => G.kayit, bus = G.bus;
  const gerek = sv => 70 + sv * 35;                     // bir sonraki seviye için tecrübe
  const P = G.sofor = {
    seviye() { let x = k().sofor.xp, sv = 1; while (x >= gerek(sv)) x -= gerek(sv++); return { sv, x, gerek: gerek(sv) }; },
    puan: () => P.seviye().sv - 1 - Object.values(k().sofor.beceri).reduce((a, b) => a + b, 0),
    tavan: () => 100,
    b: ad => k().sofor.beceri[ad],
    xp(n) { const o = P.seviye().sv; k().sofor.xp += n; if (P.seviye().sv > o) { G.yay('soz', { m: `Şoförlükte ${o + 1}. seviye! Akşam yeni beceri seçebilirsin`, t: 'iyi' }); G.ses.zil(); } },
    fiyat: y => Math.max(0, Math.round(y.fiyat * (1 - .08 * P.b('cevre')) / 5) * 5),
    yiyor: 0,
    // yemek: yolda minibüs dururken, akşam çay bahçesinde
    ye(i) {
      const y = S.yemek[i], f = P.fiyat(y), aksam = G.durum.mod === 'aksam'; if (P.yiyor > 0 || k().enerji >= P.tavan() - 1) return 'Karnın tok'; if (G.kasa() < f) return 'Para yetmiyor';
      if (!aksam) { if (Math.abs(bus.hiz) > .6) return 'Yemek için önce dur'; if (bus.engelli) return 'Şimdi olmaz'; }
      if (aksam) { k().para -= f; artir(y.enerji); G.kaydet(); G.ses.bir('kasik', .5); return ''; }
      if (f) G.ode('yemek', f); P.yiyor = 2.6; yenen = y; bus.engelli = 2; G.ses.bir('kasik', .5); return '';
    },
    ogren(ad) { const s = S.beceri[ad], n = P.b(ad), f = s.fiyat[n]; if (!f || P.puan() < 1 || k().para < f) return false; k().para -= f; k().sofor.beceri[ad]++; G.kaydet(); return true; },
    uyu() { k().enerji = 100; G.kaydet(); },
    geceOlur: () => !G.durum.gece && k().enerji >= A.vardiya.gece.enerji
  };
  let yenen = null, uyari = 0; const artir = e => { k().enerji = Math.min(P.tavan(), k().enerji + e); };
  G.on('indi', y => { P.xp(1); const yl = G.atolye.yildiz(); if (y.istek >= 0 && Math.random() < .07 * P.b('dil') + .035 * yl) { const t = 5 * Math.ceil(Math.random() * (4 + yl)); G.durum.hasilat += t; G.yay('kazanc', t); G.yay('soz', { m: `Bahşiş: +${t} ₺`, t: 'iyi' }); } });
  // süslü minibüsü yolcu fark eder
  G.on('bindi', () => { const y = G.atolye.yildiz(); if (y > 1 && Math.random() < .025 * y) { G.memnun(.5); G.yay('soz', { m: 'Yolcu: ' + G.sec(['Kaptan, araba pırıl pırıl olmuş!', 'Maşallah, gelin arabası gibi', 'Bu minibüsün fotoğrafını çekeyim mi?', 'Hep bu minibüse denk gelsem keşke', 'Usta işi belli, eline sağlık']), t: 'iyi' }); } });
  G.on('aksam', r => { P.xp(20 + (r.gorevOk ? 20 : 0) + (!r.ceza && !r.hasar ? 25 : 0)); G.kaydet(); });
  G.sistem({
    gunBasi() { P.yiyor = 0; if (!G.durum.gece) k().enerji = 100;       // her sabah dinç başlar
       uyari = k().enerji < 25 ? 1 : 0; },
    guncelle(dt) {
      if (G.durum.mod !== 'oyun') return;
      if (P.yiyor > 0 && (P.yiyor -= dt) <= 0) { artir(yenen.enerji); if (!G.bakim.ariza) bus.engelli = 0; G.durum.gecen += yenen.sure || 3; G.yay('soz', { m: `${yenen.ad}: enerji ${Math.round(k().enerji)}`, t: 'iyi' }); return; }
      if (P.yiyor > 0 || (G.bakim.ariza && bus.engelli === 2)) return;
      k().enerji = Math.max(0, k().enerji - S.harcama * (1 - .1 * P.b('dayan')) * dt);
      const e = k().enerji, u = e <= 0 ? 3 : e < 12 ? 2 : e < 28 ? 1 : 0;
      if (u > uyari) { G.yay('soz', { m: ['', 'Yoruldun, bir şeyler ye', 'Gözlerin kapanıyor, dur ve ye', 'Bittin! Yemek yemeden hızlanamazsın'][u], t: 'kotu' }); G.ses.zil(); } uyari = u;
    }
  });
}
