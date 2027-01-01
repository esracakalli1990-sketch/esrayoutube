/* Sürüş kolaylığı: sol/sağ tuşları, şeritte tutma yardımı, öndeki tehlike uyarısı, titreşim.
   Oyuncunun seçimleri G.tercih içindedir (cekirdek.js), ayarlar ekranı arayuz.js. */
{
  const D = G.dunya, A = G.ayar, bus = G.bus, I = A.izgara, T = G.tercih, $ = id => document.getElementById(id);

  /* --- yön: kısa basış hafif, basılı tutunca giderek artar, bırakınca toplar --- */
  const Yn = G.yon = { sol: 0, sag: 0, v: 0, bosta: 9, birak() { this.sol = this.sag = 0; parmak.clear(); goster(); } }, parmak = new Map();
  const kutu = $('yonler'), tuslar = [...kutu.children], goster = () => tuslar.forEach(b => b.classList.toggle('basik', !!Yn[b.dataset.y]));
  // parmak kaldırılmadan bir tuştan ötekine kayabilir: en yakın tuş sayılır
  const oku = e => { let en = null, m = 1e9; for (const b of tuslar) { const r = b.getBoundingClientRect(), u = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (u < m) { m = u; en = b.dataset.y; } } return en; };
  const say = () => { const p = [...parmak.values()]; Yn.sol = +p.includes('sol'); Yn.sag = +p.includes('sag'); goster(); };
  kutu.addEventListener('pointerdown', e => { e.preventDefault(); kutu.setPointerCapture(e.pointerId); parmak.set(e.pointerId, oku(e)); say(); });
  kutu.addEventListener('pointermove', e => { if (parmak.has(e.pointerId)) { parmak.set(e.pointerId, oku(e)); say(); } });
  for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) kutu.addEventListener(o, e => { if (parmak.delete(e.pointerId)) say(); });

  G.sistem({ gercek: true, guncelle(dt) {
    if (G.durum.mod !== 'oyun') return;
    const y = Yn.sol - Yn.sag, g = bus.girdi, h = T.hassas, hiz = Math.min(1, Math.abs(bus.hiz) / 18), once = Yn.v;
    if (y) { if (Yn.v * y < .22 * h) Yn.v = y * .22 * h; Yn.v = G.sinir(Yn.v + y * dt * (2.1 - 1.1 * hiz) * h, -1, 1); }
    else { Yn.v *= Math.exp(-dt * 11); if (Math.abs(Yn.v) < .02) Yn.v = 0; }
    if (Yn.v || once) { g.sol = Math.max(0, Yn.v); g.sag = Math.max(0, -Yn.v); }
    Yn.bosta = g.sol || g.sag ? 0 : Yn.bosta + dt; if (G.gercek?.acik) { bus.yardim = 0; lamba.hidden = kart.hidden = true; lSon = son = ''; return; } bus.yardim = T.serit ? seritte() : 0; isikYaz(); tehlike(dt);
  } });

  /* --- düz yolda, tuşlara basılmıyorken minibüsü bulunduğu şeridin ortasında tutar --- */
  function seritte() {
    const { x, z, f } = bus.l, v = bus.hiz; if (Yn.bosta < .35 || v < 3) return 0;
    const yat = Math.abs(f.x) > Math.abs(f.z), d = Math.sign(yat ? f.x : f.z), a = yat ? z : x, b = yat ? x : z, son = yat ? D.SX : D.SZ, n = Math.round(a / I.ara), kenar = n === 0 || n === (yat ? I.nz : I.nx) - 1;
    if (n < 0 || n >= (yat ? I.nz : I.nx) || (kenar ? b < I.kose || b > son - I.kose : b < 0 || b > son)) return 0;      // köşe virajını oyuncu alır
    const off = (a - n * I.ara) * d * (yat ? 1 : -1), yan = (yat ? f.z : -f.x) * d; if (off < 1.8 || off > 9.4 || Math.abs(yan) > .3) return 0;      // yalnız kendi yönündeki iki şerit
    const orta = Math.abs(off - I.serit[0]) < Math.abs(off - I.serit[1]) ? I.serit[0] : I.serit[1];
    return G.sinir((yan + G.sinir((off - orta) * .1, -.12, .12)) * 6 / v, -.08, .08);
  }

  /* --- önümüzdeki trafik ışığı: ekranda rengi ve kalan saniyesi --- */
  const lamba = $('isik'); let lSon = '';
  function onIsik() {
    const { x, z, f } = bus.l, e = Math.abs(f.x) > Math.abs(f.z) ? 0 : 1, y = Math.sign(e ? f.z : f.x); if (Math.abs(e ? f.z : f.x) < .8) return null;
    for (const l of D.isiklar) { const uzak = -(e ? z - l.z : x - l.x) * y - 15.5, yan = (e ? l.x - x : z - l.z) * y; if (yan > 0 && yan < 10.4 && uzak > 0 && uzak < 75) return { renk: l.renk[e], kalan: l.kalan[e], uzak }; }
    return null;
  }
  function isikYaz() { const q = onIsik(), s = q ? q.renk + Math.ceil(q.kalan) : ''; if (s === lSon) return; lSon = s; lamba.hidden = !q; if (q) { lamba.className = q.renk; lamba.lastElementChild.textContent = Math.ceil(q.kalan); } }

  /* --- öndeki yaya, araba, kırmızı ışık --- */
  let sure = 0, son = ''; const kart = $('uyari');
  function tehlike(dt) {
    const { x, z, f } = bus.l, v = bus.hiz; let ne = '';
    if (T.uyari && v > 2 && G.durum.asama !== 'cikis') {
      const bak = (p, en) => { const dx = p.x - x, dz = p.z - z; return { on: dx * f.x + dz * f.z, yan: Math.abs(dz * f.x - dx * f.z), en }; };
      for (const e of G.trafik.engel) { const q = bak(e), on = q.on - 3.4; if (on > 0 && q.yan < (e.yaya ? 4.2 : 2.2) && on < 4 + v * 1.9) { ne = e.yaya ? 'yaya' : 'arac'; if (e.yaya) break; } }
      if (ne !== 'yaya') for (const a of G.trafik.arabalar) {
        const q = bak(a), on = q.on - (a.rakip ? 6.4 : 5.5); if (on < -1 || q.yan > 1.7 || on > 40) continue;
        const kapanma = v - a.hiz * (a.fx * f.x + a.fz * f.z); if (kapanma > 1.5 && on < 2 + kapanma * 1.5) { ne = 'arac'; break; }
      }
    }
    if (!ne && T.uyari && v > 2) { const q = onIsik(); if (q && q.renk !== 'yesil' && q.uzak < 3 + v * 1.9 && !(q.renk === 'sari' && q.uzak < v * 1.2)) ne = 'isik'; }
    if (ne) { if (!son) { G.ses.nota(880, .09, 'square', .045); G.ses.nota(880, .09, 'square', .045, .15); if (ne === 'yaya') G.titre(35); } son = ne; sure = .5; } else if ((sure -= dt) < 0) son = '';
    kart.hidden = !son; if (son && kart.dataset.ne !== son) { kart.dataset.ne = son; kart.lastElementChild.textContent = { yaya: 'Yaya var, yavaşla', isik: 'Kırmızı ışık, dur', arac: 'Önün dolu, yavaşla' }[son]; }
  }

  /* --- titreşim: destekleyen telefonda (iPhone tarayıcısında yok) --- */
  G.titreVar = G.dokunmatik && 'vibrate' in navigator;
  G.titre = ms => { if (T.titre && G.titreVar) try { navigator.vibrate(ms); } catch {} };
  G.on('kaza', v => G.titre(v > 9 ? [120, 50, 90] : 90)); G.on('kapi', () => G.titre(25));
}
