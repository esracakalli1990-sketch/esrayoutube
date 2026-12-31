/* Trafik: çift şeritte akan arabalar, bizim hatta yarışan rakipler ve karşıdan gelen minibüsler. */
{
  const D = G.dunya, { YON, icinde, isikBul, kl } = D, { nx, nz, ara, serit: S } = G.ayar.izgara;
  const arabalar = [], rakipler = [], yonu = k => D.yonu(k.dx, k.dz), kac = (a, x, z) => Math.hypot(a.x - x, a.z - z);

  /* a: { i, j, y } kavşağından y yönüne giden kenar, s: kenarda gidilen yol, serit 0 sol 1 sağ, off: eksene uzaklık */
  const bitis = a => ara - kl(a.i + YON[a.y][0], a.j + YON[a.y][1]);
  function sonraki(a) {          // bir sonraki dönüşü önceden seç, şeridini ona göre al
    if (a.rota) { a.sonra = yonu(a.rota[(a.rk + 1) % a.rota.length]); return; }
    const i = a.i + YON[a.y][0], j = a.j + YON[a.y][1]; a.sonra = G.sec([a.y, a.y, a.y, (a.y + 1) % 4, (a.y + 3) % 4].filter(y => icinde(i + YON[y][0], j + YON[y][1]))); 
  }
  const donus = a => (a.sonra - a.y + 4) % 4;                 // 0 düz, 1 sağa, 3 sola
  /* Sinyal: -1 sol, 1 sağ. Şerit değişecekse önce SINYAL saniye yanar, sonra yan yeniden bakılıp geçilir. */
  const SINYAL = 1.3, seritIste = (a, q, sure = SINYAL) => { if (a.serit !== q && a.ist !== q) { a.ist = q; a.istT = sure; } };
  // önümüzdeki 3 saniyede oyuncunun minibüsüyle yolu kesişiyor mu? at: 0-1 arası yol, boy: uzunluğu, s: şimdiki yeri
  function catisir(a, at, boy, s) {
    const l = G.bus.l, v = G.bus.hiz, h = Math.max(5, a.hiz); if (kac(a, l.x, l.z) > 60) return false;
    const g = at(0), ayni = g.fx * l.f.x + g.fz * l.f.z; if (ayni > .7 && Math.abs((l.x - g.x) * g.fz - (l.z - g.z) * g.fx) < 1.9) return false;      // aynı şeritte önünde ya da arkasında: takip kuralı yeter
    for (let t = 0; t <= 3; t += .3) { const u = (s + h * t) / boy; if (u > 1.25) break; const q = at(Math.max(0, Math.min(1, u))); for (const e of [-1.9, 1.2]) if (Math.hypot(q.x - l.x - l.f.x * (v * t + e), q.z - l.z - l.f.z * (v * t + e)) < 2.9 + t * .25) return true; }
    return false;
  }
  function don(a) {
    a.ist = -1; if (a.yolu) { a.don = a.yolu.don; Object.assign(a, a.yolu.son); a.yolu = null; if (a.rota) { a.rk = (a.rk + 1) % a.rota.length; a.durdu = false; } a.s = 0; sonraki(a); }
  }
  function yolCiz(a) {      // kavşağa girmeden dönüş yolunu hesaplar
    const [dx, dz] = YON[a.y], i = a.i + dx, j = a.j + dz, y2 = a.sonra, [ex, ez] = YON[y2], d = donus(a), K = kl(i, j); let yol; const nx_ = i * ara, nz_ = j * ara;
    if (D.koseMi(i, j) && d) { const e = D.yay(i, j, a.y, y2, a.off); yol = { boy: e.boy, at: e.at, i, j, yay: true, off: a.off }; }
    else {
      const off = d ? S[a.serit] : a.off, x0 = nx_ - dx * K - dz * a.off, z0 = nz_ - dz * K + dx * a.off, x1 = nx_ + ex * K - ez * off, z1 = nz_ + ez * K + ex * off, t = (x1 - x0) * dx + (z1 - z0) * dz, k = d ? t : t / 2, cx = x0 + dx * k, cz = z0 + dz * k;
      yol = { i, j, off, boy: d ? Math.hypot(x1 - x0, z1 - z0) * 1.12 : t, at: u => { const q = 1 - u, fx = 2 * q * (cx - x0) + 2 * u * (x1 - cx), fz = 2 * q * (cz - z0) + 2 * u * (z1 - cz), h = Math.hypot(fx, fz) || 1; return { x: q * q * x0 + 2 * q * u * cx + u * u * x1, z: q * q * z0 + 2 * q * u * cz + u * u * z1, fx: fx / h, fz: fz / h }; } };
    }
    yol.yon = yol.yay ? 0 : d === 1 ? 1 : d === 3 ? -1 : 0; a.yolu = { don: yol, son: { i, j, y: y2 } }; return yol;
  }
  function konum(a, dt = 0) {
    if (a.don) { const q = a.don.at(Math.min(1, a.s / a.don.boy)); a.x = q.x; a.z = q.z; a.fx = q.fx; a.fz = q.fz; }
    else {
      const [dx, dz] = YON[a.y], h = S[a.serit] + (a.cep || 0) + (a.yolVer > 0 && !a.don ? a.serit ? .7 : -.5 : 0), o = a.off; a.off += G.sinir(h - a.off, -1, 1) * Math.min(1, dt * (1 + a.hiz * .14)); const kay = dt ? G.sinir((a.off - o) / dt / Math.max(4, a.hiz), -.3, .3) : 0;
      a.x = a.i * ara + dx * a.s - dz * a.off; a.z = a.j * ara + dz * a.s + dx * a.off; a.fx = dx - dz * kay; a.fz = dz + dx * kay;
    }
    const w = D.W(a.x, a.z), f = D.yonW(a.x, a.z, a.fx, a.fz), k = D.kamera.position, u = Math.hypot(w.x - k.x, w.z - k.z); a.g.position.set(w.x, 0, w.z); a.g.rotation.y = Math.atan2(f.x, f.z); a.g.visible = u < 260; a.g.ince?.(u);
  }
  function koy(a, i, j, y, s, serit) { Object.assign(a, { i, j, y, s, serit, off: S[serit], don: null, yolVer: 0, bekle: 0, takil: 0, gec: 0, cekil: 0, kilit: 0, gecis: 0, durdu: false, cep: 0, ist: -1, istT: 0, sinyal: 0, yolu: null, manevra: 0, bekleK: 0 }); a.hiz = a.azami * .7; sonraki(a); konum(a); }
  const bos = (a, u = 13) => !arabalar.some(b => b !== a && b.i !== undefined && kac(b, a.x, a.z) < u);
  function serp(a, en, cok) {    // araba oyuncunun çevresindeki bir yola konur
    const l = G.bus.l; for (let q = 0; q < 60; q++) {
      const i = Math.floor(Math.random() * nx), j = Math.floor(Math.random() * nz), y = Math.floor(Math.random() * 4); if (!icinde(i + YON[y][0], j + YON[y][1])) continue;
      const s0 = kl(i, j), s1 = ara - kl(i + YON[y][0], j + YON[y][1]); a.y = y; koy(a, i, j, y, G.rast(s0, s1 - 55), Math.random() < .5 ? 0 : 1); const u = kac(a, l.x, l.z); if (u > en && u < cok && bos(a)) return;
    }
  }

  /* --- rakipler --- */
  const L = () => D.hat.kenarlar.length * ara, mod = (v, m) => ((v % m) + m) % m;
  function biz() {              // oyuncu hattın neresinde? hatta değilse -1
    const l = G.bus.l, K = D.hat.kenarlar; let en = -1, e = 14; K.forEach((k, i) => { const x = l.x - k.p.x, z = l.z - k.p.z, s = x * k.dx + z * k.dz, y = Math.abs(x * k.dz - z * k.dx); if (s > -10 && s < ara + 10 && y < e && l.f.x * k.dx + l.f.z * k.dz > .2) { e = y; en = i * ara + s; } }); return en;
  }
  const fark = (a, b) => { const t = L(), s = a.rk * ara + (a.don ? 0 : a.s) - b; return mod(s + t / 2, t) - t / 2; };    // artı: bizden önde
  function hattaKoy(a, m) {
    const n = a.rota.length; m = mod(m, n * ara); a.rk = Math.floor(m / ara); const k = a.rota[a.rk], i = Math.round(k.p.x / ara), j = Math.round(k.p.z / ara), y = yonu(k); koy(a, i, j, y, G.sinir(m % ara, kl(i, j), ara - kl(i + YON[y][0], j + YON[y][1]) - 1), 1);
    if (rakipler.some(r => r !== a && kac(r, a.x, a.z) < 22)) { a.s = G.sinir(a.s + (a.s < ara / 2 ? 32 : -32), kl(i, j), 170); konum(a); }
    for (const b of arabalar) if (b !== a && !b.rakip && kac(a, b.x, b.z) < 16) serp(b, 150, 300);
  }
  const tersi = K => [...K].reverse().map(k => ({ p: k.q, q: k.p, dx: -k.dx, dz: -k.dz, durak: -1 }));
  function rakipleriKur() {
    const kapi = D.hat.kenarlar.findIndex(k => k.p.x === (nx - 1) * ara && k.p.z === ara && k.dz === 1) * ara; let a = 0, k = 0;
    for (const r of rakipler) { if (r.uyku) continue; r.laf = 0; r.uzak = 0; r.gorundu = false; r.rota = r.karsi ? tersi(D.hat.kenarlar) : D.hat.kenarlar; hattaKoy(r, r.karsi ? k++ * r.rota.length * ara / 3 + 300 : kapi + [-30, -105][a++]); if (!r.karsi) r.bekle = a === 1 ? 3.5 : 0; }
  }
  function rakipHiz(a, dt, b) {
    const l = G.bus.l, u = kac(a, l.x, l.z); a.laf -= dt;
    if (a.karsi) { if (u < 24 && a.laf < 0 && Math.abs(G.bus.hiz) > 2) { a.laf = 60; G.ses.uzakKorna(u); if (!selam) { selam = true; G.yay('soz', { m: 'Karşıdan bizim çocuklar geldi, selam çaktı', t: 'iyi' }); } } if (u > 330) { a.uzak += dt; if (a.uzak > 3 && b >= 0) { a.uzak = 0; const n = a.rota.length * ara; hattaKoy(a, n - b - G.rast(200, 290)); } } return a.azami; }
    const f = b < 0 ? 0 : fark(a, b); let h = a.azami;
    if (b >= 0) { h = f > 95 ? 7 : f > 55 ? 10 : f < -60 ? 20 : f < -25 ? 17 : a.azami; }
    if (u > 240) { a.uzak += dt; if (a.uzak > 4 && b >= 0) { a.uzak = 0; hattaKoy(a, b + (Math.random() < .5 ? 165 : -120)); } } else a.uzak = 0;
    if (u < 45 && !a.gorundu) { a.gorundu = true; G.yay('rakip', a); G.yay('soz', { m: `Rakip ${f > 0 ? 'önünde' : 'arkanda'}: ${a.ad}. Yolcuyu kaptırma!`, t: 'kotu' }); }
    if (u < 13 && a.laf < 0 && G.durum.mod === 'oyun') { a.laf = 40; G.soyle(G.sec(['rakip.dar', 'rakip.yavas', 'rakip.helal']), { guc: .8 }); }
    // durak: yanaş, yolcu al
    const no = a.rota[a.rk].durak; a.cep = 0; if (a.don || no < 0 || a.durdu) return h; const kalan = ara / 2 + 1 - a.s; if (kalan < -2) { a.durdu = true; return h; }
    const bz = G.yolcu.durakta(); if (bz && bz.no === no && f < 4) { if (Math.abs(G.bus.hiz) < 1 && kalan < 30) a.durdu = true; return h; }        // durak dolu: geç git
    if (kalan < 75) seritIste(a, 1, 1); if (a.serit !== 1) { if (kalan < 18) a.durdu = true; return h; } if (kalan < 25) a.cep = .35;
    if (kalan < .9 && a.hiz < .7) { a.durdu = true; a.bekle = 3; if (!G.durum.son) { const s = G.yolcu.rakipAldi(no, a, Math.random() < .3 ? 2 : 1); a.bekle += s; if (s && G.yolcu.siradaki === no && u < 70) { a.laf = 40; G.soyle('rakip.gec', { guc: u < 30 ? .8 : .45 }); } } }
    return Math.min(h, Math.max(0, kalan * .75));
  }
  /* korna: önümüzdeki araçlar yol verir, duraktaki rakip durağı boşaltır */
  G.on('korna', () => {
    if (G.durum.mod !== 'oyun') return; const l = G.bus.l, f = l.f; let soz = 0;
    for (const a of arabalar) {
      if (a.karsi) continue; const dx = a.x - l.x, dz = a.z - l.z, on = dx * f.x + dz * f.z, yan = Math.abs(dz * f.x - dx * f.z), ayni = a.fx * f.x + a.fz * f.z; if (on < 1 || on > 46 || ayni < .5 || yan > (a.rakip ? 6 : 2.7)) continue;
      a.yolVer = 5; a.sabir = 0;
      if (a.rakip) { const no = a.rota[a.rk].durak, k = ara / 2 + 1 - a.s; if (!a.don && no >= 0 && k < 60 && k > -8) { if (a.bekle > 0 || !a.durdu) soz = 2; a.durdu = true; a.bekle = Math.min(a.bekle, .35); a.cep = 0; } else soz ||= 1; }
    }
    if (soz && (sozAra -= 1) < 0) { sozAra = 1; G.yay('soz', { m: soz > 1 ? G.sec(['Rakip: Tamam abi, çıkıyorum!', 'Rakip: Basma şu kornaya, durak senin!']) : 'Rakip yol veriyor', t: 'iyi' }); }
  });
  let selam = false, sozAra = 0;
  G.trafik = { arabalar, rakipler, engel: [], get rakip() { return rakipler[0]; }, fark: () => { const b = biz(); return b < 0 ? null : rakipler.filter(r => !r.karsi).map(r => ({ r, f: Math.round(fark(r, b)) })); } };      // engel: o karede yolda duran yaya, servis

  const RK = [['Bekleme Yapma', 0x8c231c, 0xf2f2f2, 1, '34 RKP 61', 15, 'ducato'], ['Rüzgâr Hasan', 0x14264d, 0xe0a21a, 1, '34 RZG 07', 15.6, 'master']], KR = [['YOLCU YOLUNDA GEREK', 0x4a5a2a, 0xe08a1a, 0, 'emektar'], ['ANA GİBİ YAR OLMAZ', 0x46235e, 0xb9bfc4, 1, 'master'], ['ÖMÜR BİTER YOL BİTMEZ', 0xc2560f, 0xf2f2f2, 0, 'ducato']];
  G.sistem({
    kur() {
      for (let k = 0; k < G.ayar.trafik; k++) arabalar.push({ g: D.arac.araba(), azami: G.rast(9.5, 13.5), x: 1e4, z: 1e4, fx: 0, fz: 1 });
      const ekle = (o, m) => { const a = { ...o, g: m.g, model: m, rakip: true, x: 1e4, z: 1e4, fx: 0, fz: 1 }; D.sahne.add(m.g); rakipler.push(a); arabalar.push(a); }, tab = s => D.yazi(s, '#120d04', '#ff5a2e', 512, 88);
      for (const [ad, alt, serit, tip, plaka, azami, model] of RK.slice(0, G.ayar.rakip.ayniYon)) ekle({ ad, azami }, D.arac.minibus({ model, tip, alt, serit, yazi: ad.toLocaleUpperCase('tr'), plaka, tabela: tab('AYNI HAT') }));
      KR.slice(0, G.ayar.rakip.karsi).forEach(([ad, alt, serit, tip, model], i) => ekle({ ad, azami: 11 + i, karsi: true }, D.arac.minibus({ model, tip, alt, serit, yazi: ad, plaka: `34 DLM ${41 + i}`, tabela: tab('MERKEZ') })));
      this.gunBasi();
    },
    gunBasi() {     // gece yollar tenhadır: fazlalar uyku'ya alınır
      let r = 0, n = 0; const az = G.vardiya().trafik; for (const a of arabalar) { a.uyku = az < 1 && (a.rakip ? r++ % 2 === 1 : n++ >= G.ayar.trafik * az); a.g.visible = !a.uyku; if (a.uyku) a.x = a.z = 1e4; else if (!a.rakip) serp(a, 30, 330); }
      rakipleriKur(); selam = false; },
    guncelle(dt) {
      if (G.durum.mod === 'dur') return; sn = 0; yanip = (yanip + dt) % .7; const bp = G.bus.l, bf = bp.f, b = biz(), hv = G.ayar.hava[D.hava].trafik;
      for (const a of arabalar) { if (a.uyku) continue;
        let hedef = (a.rakip ? rakipHiz(a, dt, b) : a.azami) * hv, yv = (a.yolVer -= dt) > 0 ? yolVer(a, bp, bf) : 0, onde = null, engel = false; const d = donus(a); if (yv === 1) hedef = Math.max(hedef, Math.min(18, Math.abs(G.bus.hiz) + 5)); else if (yv === 2) hedef = Math.min(hedef, Math.max(3.5, Math.abs(G.bus.hiz) * .7));      // önümüzdeyse kaçar, çekildiyse yavaşlar
        if (a.don && a.don.yon && a.s < a.don.boy * .55 && !(a.cekil > 0) && a.hiz > .1 && catisir(a, a.don.at, a.don.boy, a.s + 1)) hedef = 0;      // dönerken minibüs gelirse durup yol verir
        if (a.don) hedef = Math.min(hedef, a.don.yay ? 11 : a.don.boy > 30 && a.don.off !== undefined && Math.abs(a.don.at(0).fx * a.don.at(1).fx + a.don.at(0).fz * a.don.at(1).fz) > .9 ? 12 : 6.5);
        const bak = (x, z, pay, yn = 2.1) => { const dx = x - a.x, dz = z - a.z, on = dx * a.fx + dz * a.fz, yan = Math.abs(-dx * a.fz + dz * a.fx); if (on > 0 && yan < yn) { const bos = on - pay; if (bos < 2 + a.hiz * 1.15) { hedef = Math.min(hedef, Math.max(0, (bos - 1.6) * 1.1)); return true; } } };
        a.gec -= dt;
        if (a.gec <= 0) for (const b of arabalar) if (b !== a && Math.abs(b.x - a.x) + Math.abs(b.z - a.z) < 34 && bak(b.x, b.z, 4.3 + (b.rakip ? 1.1 : 0) + (a.rakip ? 1.1 : 0) + (a.g.uzun || 0) + (b.g.uzun || 0))) { engel = true; onde = b; }
        for (const b of G.trafik.engel) if (bak(b.x, b.z, b.yaya ? 4.4 : 5)) { engel = false; if (!b.yaya) onde = b; }
        let bus = false; a.cekil -= dt; if (!(a.cekil > 0)) for (const s of [-2, 0, 2]) if (bak(bp.x + bf.x * s, bp.z + bf.z * s, 3.7 + (a.rakip ? 1.1 : 0) + (a.g.uzun || 0))) { bus = true; onde = { hiz: G.bus.hiz }; }
        a.sabir = bus && a.hiz < .3 ? (a.sabir || 0) + dt : 0; if (a.sabir > 5) { a.sabir = -4; G.ses.uzakKorna(kac(a, bp.x, bp.z)); }   // yolu kapatırsan korna yersin
        // kavşakta minibüsle karşılıklı kilitlenirse 4 sn sonra araba yol alır
        const kv = v => Math.abs(v - Math.round(v / ara) * ara) < 20; a.kilit = bus && a.hiz < .3 && Math.abs(G.bus.hiz) < .5 && !G.bus.kapi && ((kv(bp.x) && kv(bp.z)) || kac(a, bp.x, bp.z) < 6.8) ? (a.kilit || 0) + dt : 0; if (a.kilit > 4) { a.cekil = 4; a.kilit = 0; }
        a.takil = engel && !bus && a.hiz < .3 && (!onde?.fx || onde.fx * a.fx + onde.fz * a.fz < .6) ? a.takil + dt : 0; if (a.takil > 5) { a.gec = 3; a.takil = 0; }        // arabalar birbirini beklerse biri geçer
        a.tik = a.don && a.hiz < .3 && !(a.bekle > 0) ? (a.tik || 0) + dt : 0; if (a.tik > 3.5) { a.gec = a.cekil = 4.5; a.tik = 0; }                 // kavşak ortasında kimse mahsur kalmaz
        if (!a.don) {
          const son = bitis(a), kalan = son - a.s, [dx, dz] = YON[a.y], i = a.i + dx, j = a.j + dz;
          // şerit: dönecekse ona göre, önü yavaşsa ve yan boşsa solla
          a.gecis -= dt; const oB = (bp.z - a.j * ara) * dx - (bp.x - a.i * ara) * dz; if (yv === 1 && Math.abs(S[1 - a.serit] - oB) > Math.abs(S[a.serit] - oB) + .3 && a.s > kl(a.i, a.j) + 2 && kalan > 5 && bosMu_(a, 1 - a.serit)) { a.serit = 1 - a.serit; a.ist = -1; a.gecis = 4.5; } else if (yv) a.gecis = Math.max(a.gecis, .5); const ist = d === 1 ? 1 : d === 3 ? 0 : -1, yolda = kalan < 70 && ist >= 0 && !D.koseMi(i, j);
          const bosMu = q => { const o = S[q], X = a.i * ara + dx * a.s - dz * o, Z = a.j * ara + dz * a.s + dx * o, dolu = (x, z, h) => { const u = (x - X) * dx + (z - Z) * dz, v = Math.abs((x - X) * dz - (z - Z) * dx); return v < 1.9 && u > -9 - Math.max(0, h - a.hiz) * 1.6 && u < 11 + a.hiz * .5; }; return !dolu(bp.x, bp.z, G.bus.hiz) && !arabalar.some(b => b !== a && dolu(b.x, b.z, b.hiz)); };
          if (a.gecis < 0 && a.s > kl(a.i, a.j) + 3 && kalan > 6) {
            if (yolda) { if (a.serit !== ist && bosMu(ist)) seritIste(a, ist); }
            else if (onde && (onde.hiz || 0) < hedefHiz(a) * .72 && kalan > 32 && !(a.rakip && !a.karsi && a.rota[a.rk].durak >= 0 && !a.durdu && ara / 2 - a.s > 0 && ara / 2 - a.s < 40) && bosMu(1 - a.serit)) seritIste(a, 1 - a.serit);
            else if (a.rakip && !yv && a.serit === 0 && !onde && bosMu(1)) seritIste(a, 1);
          }
          if (a.ist >= 0) { a.istT -= dt; if (kalan < 5 || a.serit === a.ist) a.ist = -1; else if (a.istT <= 0) { if (bosMu(a.ist)) { a.onceki = a.serit; a.serit = a.ist; a.gecis = 2.5; a.manevra = 2; a.ist = -1; } else if (a.istT < -4) { a.ist = -1; a.gecis = 2; } } }
          // geçerken oyuncu yana gelirse eski şeridine döner
          if (a.manevra > .8 && a.onceki >= 0 && Math.abs(a.off - S[a.serit]) > 1.6 && !bosMu_(a, a.serit)) { a.serit = a.onceki; a.onceki = -1; }
          // dönüş: doğru şeride geçemediyse düz gider; düz yol yoksa ve minibüsle yolu kesişiyorsa çizgide bekler
          if (kalan < 12 && d && ist >= 0 && a.serit !== ist && !a.rota && !D.koseMi(i, j) && icinde(i + dx, j + dz)) { a.sonra = a.y; a.yolu = null; }
          if (kalan < 7 && !(a.cekil > 0) && !D.koseMi(i, j)) { const y = yolCiz(a); if (catisir(a, y.at, y.boy, -kalan) && (a.bekleK += dt) < 7) hedef = Math.min(hedef, Math.max(0, (kalan - 1.5) * .8)); } else if (kalan > 7) a.bekleK = 0;
          a.sinyal = d && kalan < 65 && !D.koseMi(i, j) ? d === 1 ? 1 : -1 : a.ist >= 0 ? a.ist > a.serit ? 1 : -1 : a.manevra > .5 && Math.abs(a.off - S[a.serit]) > .8 ? Math.sign(S[a.serit] - a.off) : a.rakip && !a.karsi && a.cep ? 1 : a.rakip && a.durdu && a.hiz < 5 && a.s > ara / 2 - 6 && a.s < ara / 2 + 14 ? -1 : 0;
          if (kalan < 40) {
            if (d && !D.koseMi(i, j)) hedef = Math.min(hedef, 6 + kalan * .35);
            const l = isikBul(i, j); if (l) { const r = l.renk[dx ? 0 : 1]; if (r !== 'yesil' && !(r === 'sari' && kalan < 9)) hedef = Math.min(hedef, Math.max(0, (kalan - 1) * .8)); }
            else if (kalan < 14 && !D.koseMi(i, j) && a.gec <= 0) { const dolu = arabalar.some(b => b.don && b.don.i === i && b.don.j === j && Math.abs(b.don.at(0).fx * dx + b.don.at(0).fz * dz) < .5); if (dolu) { hedef = Math.min(hedef, Math.max(0, kalan - 1)); engel = true; if ((a.yolver = (a.yolver || 0) + dt) > 3) { a.gec = 3; a.yolver = 0; } } else a.yolver = 0; }
          }
        }
        if ((a.bekle -= dt) > 0) hedef = 0;
        a.hiz += G.sinir(hedef - a.hiz, -13 * dt, (a.rakip ? 4.6 : 3.4) * dt); if (a.hiz < 0) a.hiz = 0; a.s += a.hiz * dt;
        a.manevra -= dt; if (a.don) { a.sinyal = a.don.yon || 0; if (a.sinyal) a.manevra = 1.5; }
        if (a.don) { if (a.s >= a.don.boy) { a.off = a.don.off; a.s = kl(a.i, a.j) + a.s - a.don.boy; a.don = null; } }
        else if (a.s >= bitis(a)) { const f = a.s - bitis(a); yolCiz(a); don(a); a.s = f; }
        konum(a, dt); sinyalKoy(a);
        if (a.model) { const m = a.model; a.don_ = (a.don_ || 0) + a.hiz * dt / .42; if (a.g.visible) { m.teker.forEach(t => t.children[0].rotation.x = a.don_); m.kapiAc(a.bekle > .4 && a.durdu ? 1 : 0, dt * 7); m.stop.emissiveIntensity = hedef < a.hiz - .4 || a.hiz < .2 ? 5 : D.gece * 1.1; } }
        else { const u = kac(a, bp.x, bp.z); if (u > 340 && (a.uzak = (a.uzak || 0) + dt) > 1) { a.uzak = 0; serp(a, 215, 320); } }
      }
      isikS.count = sn; isikS.visible = sn > 0; if (sn) isikS.instanceMatrix.needsUpdate = true;
    }
  });
  /* sinyal lambaları: bütün araçlarınki tek çizim; uzaktan da seçilsin diye mesafeyle biraz büyür */
  const { T } = D, sDoku = D.doku(D.tuval(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff2c0'); g.addColorStop(.28, '#ffb010'); g.addColorStop(.5, 'rgba(255,130,0,.75)'); g.addColorStop(1, 'rgba(255,110,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), true, false);
  const isikS = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: sDoku, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), 120), so = new T.Object3D(); isikS.frustumCulled = false; isikS.count = 0; isikS.renderOrder = 3; isikS.layers.enable(1); D.sahne.add(isikS); let sn = 0, yanip = 0;
  function sinyalKoy(a) {
    if (!a.sinyal || yanip > .38 || !a.g.visible || sn > 116) return; const p = a.g.position, y = a.g.rotation.y, c = Math.cos(y), s = Math.sin(y), k = D.kamera.position, u = Math.hypot(p.x - k.x, p.z - k.z); if (u > 110) return; const [w, L] = a.g.sn, X = -a.sinyal * (w - .12), b = .5 + Math.min(.9, u * .013);
    for (const [z, h] of [[L + .08, .72], [-L - .1, .9]]) { so.position.set(p.x + X * c + z * s, h, p.z - X * s + z * c); so.rotation.y = y; so.scale.setScalar(b); so.updateMatrix(); isikS.setMatrixAt(sn++, so.matrix); }
  }
  // 1: hâlâ önümüzde, 2: yana çekildi, 0: arkada kaldı
  const yolVer = (a, p, f) => { const dx = a.x - p.x, dz = a.z - p.z, on = dx * f.x + dz * f.z; return on < -3 ? 0 : Math.abs(dz * f.x - dx * f.z) < 2.3 ? 1 : 2; };
  const bosMu_ = (a, q) => { const [dx, dz] = YON[a.y], o = S[q], X = a.i * ara + dx * a.s - dz * o, Z = a.j * ara + dz * a.s + dx * o, dolu = (x, z) => { const u = (x - X) * dx + (z - Z) * dz, v = Math.abs((x - X) * dz - (z - Z) * dx); return v < 1.9 && u > -7.5 && u < 7.5; }; return !dolu(G.bus.l.x, G.bus.l.z) && !arabalar.some(b => b !== a && dolu(b.x, b.z)); };
  const hedefHiz = a => a.rakip ? 17 : a.azami;
}
