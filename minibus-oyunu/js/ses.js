/* Sesler: ses/ klasöründeki kayıtlar WebAudio ile çalınır.
   G.ses.*            tek seferlik sesler (korna, kapi, para...)
   G.konus(tür, {...}) yolcu konuşturur: sesi çalar, aynı anda yazısını gösterir. */
{
  const DOSYA = ['korna', 'kapi-ac', 'kapi-kapa', 'para', 'fren', 'kaza', 'kasik', 'mars', 'cizirti', 'tamir', 'tekle', 'mazot', 'yolcu', 'kisiler', 'motor', 'ugultu', 'sokak', 'yagmur', 'yikama', 'bahce'], DONGU = DOSYA.slice(-6);
  let ac, ana, kabin, dis, tampon = {}, dongu = {}, yol, konusan;
  const ham = DOSYA.map(ad => fetch(`ses/${ad}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(ad)).catch(() => null));

  // döngü sesinin ucunu başına yedirir: birleşme yeri duyulmaz
  function dongule(b, gecis = .25) {
    const d = b.getChannelData(0), k = Math.round(.03 * b.sampleRate), g = Math.round(gecis * b.sampleRate), n = d.length - 2 * k - g, c = ac.createBuffer(1, n, b.sampleRate), o = c.getChannelData(0);
    for (let i = 0; i < n; i++) o[i] = d[i + k]; for (let i = 0; i < g; i++) { const t = i / g; o[i] = d[i + k] * Math.sqrt(t) + d[i + k + n] * Math.sqrt(1 - t); }
    return c;
  }
  // konuşma ve müzik düşük örneklemede tutulur: telefonda bellek yarıya iner
  const coz = (b, oran) => new Promise((ol, hata) => { let o = ac; try { if (oran) o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, oran); } catch {} o.decodeAudioData(b, ol, hata); });
  const kat = (v, hedef) => { const g = ac.createGain(); g.gain.value = v; g.connect(hedef); return g; };
  const suz = (tur, f, hedef, q = .7) => { const b = ac.createBiquadFilter(); b.type = tur; b.frequency.value = f; b.Q.value = q; b.connect(hedef); return b; };
  function cal(ad, { guc = 1, hiz = 1, bas = 0, sure, hedef = ana, gecik = 0 } = {}) {
    if (!ac || !tampon[ad]) return null;
    const s = ac.createBufferSource(), g = kat(guc, hedef), t = ac.currentTime + gecik; s.buffer = tampon[ad]; s.playbackRate.value = hiz; s.connect(g);
    s.start(t, bas); if (sure) { g.gain.setValueAtTime(guc, t + sure); g.gain.linearRampToValueAtTime(0, t + sure + .05); s.stop(t + sure + .06); } return { s, g };
  }
  function kur() {
    const sik = ac.createDynamicsCompressor(); sik.threshold.value = -14; sik.ratio.value = 5; sik.connect(ac.destination); ana = kat(G.ses.acik ? 1 : 0, sik);
    // kabin: konuşmalar biraz boğuk, kısa yankılı
    const yn = Math.round(ac.sampleRate * .16), y = ac.createBuffer(2, yn, ac.sampleRate); for (const c of [0, 1]) { const d = y.getChannelData(c); for (let i = 0; i < yn; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / yn) ** 3; }
    const yanki = ac.createConvolver(); yanki.buffer = y; yanki.connect(kat(.3, ana)); kabin = ac.createGain(); const f = suz('lowpass', 6200, ana); f.connect(yanki); kabin.connect(f);
    dis = suz('lowpass', 1400, ana);
    // teker ve rüzgâr uğultusu
    const gb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = gb.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i++) { s = s * .96 + (Math.random() * 2 - 1) * .06; d[i] = s; }
    const r = ac.createBufferSource(); r.buffer = gb; r.loop = true; yol = kat(0, suz('lowpass', 700, ana)); r.connect(yol); r.start();
    ham.forEach((p, i) => p.then(b => b && coz(b, i === DOSYA.indexOf('yolcu') || i === DOSYA.indexOf('kisiler') ? 24000 : 0)).then(b => {
      if (!b) return; const ad = DOSYA[i]; if (!DONGU.includes(ad)) { tampon[ad] = b; return; }
      const q = ac.createBufferSource(), sz = suz('lowpass', ad === 'motor' ? 900 : 5000, ana), g = kat(0, sz); q.buffer = dongule(b); q.loop = true; q.connect(g); q.start(); dongu[ad] = { q, g: g.gain, sz: sz.frequency };
    }).catch(() => {}));
  }
  G.ses = {
    get ac() { return ac; }, get kabin() { return kabin; }, get dis() { return dis; }, coz, kat, suz, cal, konusuyor: () => mesgul > 0 || disSoz > 0,
    acik: true, hazir: () => Object.keys(tampon).length + Object.keys(dongu).length,
    baslat() { if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); kur(); } catch { ac = null; } },
    dur() { ac?.suspend(); },                       // duraklatınca her şey susar, baslat() sürdürür
    degistir() { this.acik = !this.acik; if (ana) ana.gain.value = this.acik ? 1 : 0; },
    nota(frek, sure = .12, tur = 'sine', guc = .12, gecik = 0) {
      if (!ac) return; const o = ac.createOscillator(), g = kat(guc, ana), t = ac.currentTime + gecik;
      o.type = tur; o.frequency.value = frek; g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.001, t + sure); o.connect(g); o.start(t); o.stop(t + sure);
    },
    // havalı korna: iki borulu, bir kısa bir uzun
    korna() { for (const [hiz, guc] of [[.8, .5], [.635, .5]]) { cal('korna', { hiz, guc, bas: .05, sure: .16 }); cal('korna', { hiz, guc, bas: .05, gecik: .27 }); } G.yay('korna'); },
    uzakKorna(m) { cal('korna', { hiz: G.rast(1.05, 1.3), guc: .3 * G.sinir(1 - m / 45, 0, 1), sure: .3, hedef: dis }); },
    kapi(acildi) { cal(acildi ? 'kapi-ac' : 'kapi-kapa', { guc: .85 }); },
    bir(ad, guc = .6, hiz = 1) { return cal(ad, { guc, hiz }); },
    fren() { cal('fren', { guc: .22 }); },
    para() { cal('para', { guc: .3, hiz: G.rast(.94, 1.08) }); },
    zil() { this.nota(1050, .25, 'triangle', .1); this.nota(790, .35, 'triangle', .1, .16); },
    kotu() { this.nota(180, .3, 'sawtooth', .07); },
    kaza() { cal('kaza', { guc: 1 }); this.nota(60, .3, 'sine', .3); }
  };

  /* konuşma sırası: aynı anda tek kişi konuşur; sıra uzarsa önemsiz sözler atlanır */
  const ONEM = { kaza: 3, durak: 2, musait: 2, kacti: 2, kizgin: 2, son: 2, dolu: 1, indi: 1, bindi: 0, uzat: 0, telefon: 0 }, sira = []; let mesgul = 0, sonSoz = '', disSoz = 0;
  // yolcu olmayan biri konuşur (sozler.js). Süreyi döndürür.
  G.soyle = (id, { guc = 1, t = '', yazi = true, kabinde = false } = {}) => {
    const s = G.sozler[id]; if (!s) return 0; cal('kisiler', { bas: s[1], sure: s[2], guc, hedef: kabinde ? kabin : ana }); disSoz = Math.max(disSoz, s[2] + .2);
    if (yazi) G.yay('soz', { m: s[0], t, id }); return s[2];
  };
  G.konus = (tur, { durak = '', kisi = -1, t = '' } = {}) => {
    const hep = G.replikler.filter(r => r[0] === tur && (!durak || r[1] === durak)); if (!hep.length) return;
    const r = hep.find(r => r[3] === kisi && r[2] !== sonSoz) || G.sec(hep), o = ONEM[tur] ?? 0;
    if (o === 3) { sira.length = 0; mesgul = 0; try { konusan?.s.stop(); } catch {} }
    else if (sira.length + (mesgul > 0) > (o > 1 ? 3 : o)) return;
    sira.push([r, t]);
  };
  G.on('gunBasladi', () => { sira.length = mesgul = 0; });
  let onceHiz = 0, sohbet = 20;
  G.sistem({ gercek: true, guncelle(dt) {
    disSoz -= dt; const aksam = G.durum.mod === 'aksam';
    const oyun = G.durum.mod === 'oyun', h = Math.abs(G.bus.hiz), dolu = G.yolcu.icerde.length;
    if (oyun) {
      if (mesgul > 0) mesgul -= dt;
      else if (sira.length && disSoz <= 0) { const [r, t] = sira.shift(); mesgul = r[5] + .15; sonSoz = r[2]; konusan = cal('yolcu', { bas: r[4], sure: r[5], guc: r[0] === 'telefon' ? .55 : 1, hedef: kabin }); G.yay('soz', { m: r[2], t }); }
      if (dolu > 1 && (sohbet -= dt) < 0) { sohbet = G.rast(22, 45); G.konus(Math.random() < .5 ? 'telefon' : 'uzat', { kisi: G.sec(G.yolcu.icerde).kisi }); }
      if (h < .25 && onceHiz >= .25 && G.bus.girdi.fren) G.ses.fren(); onceHiz = h;
    }
    if (!ac) return;
    const t = ac.currentTime, git = (p, v, s = .12) => p?.setTargetAtTime(v, t, s), on = oyun ? 1 : 0, mot = on * (G.bus.engelli === 2 ? 0 : 1), gaz = G.bus.girdi.gaz, D = G.dunya;
    // vites: devir her viteste yükselip düşer
    const V = [0, 3.6, 7.2, 11.2, 30], v = V.findIndex((x, i) => h < V[i + 1]), dv = v < 1 ? h / 3.6 : .42 + .58 * (h - V[v]) / Math.min(5, V[v + 1] - V[v]), m = dongu.motor, ks = (G.ses.konusuyor() ? .65 : 1) * (G.kayit.radyo.kanal ? .8 : 1);      // biri konuşurken ortam kısılır
    if (m) { git(m.q.playbackRate, .82 + G.sinir(dv, 0, 1.2) * .95 + gaz * .06, .1); git(m.g, mot * ks * (.5 + gaz * .3 + dv * .2)); git(m.sz, 650 + dv * 900 + gaz * 900); }
    git(yol.gain, on * G.sinir(h / 15, 0, 1) * .28 * ks); git(dongu.ugultu?.g, on * G.sinir(dolu / 12, 0, 1) * .45 * ks, .6); git(dongu.sokak?.g, on * ks * (G.bus.kapi ? .4 : .22) * (1 - D.gece * .4), .3); git(dongu.sokak?.sz, G.bus.kapi ? 7000 : 1800, .2); git(dongu.yikama?.g, aksam && G.aksam?.su ? .5 * ks : 0, .3); git(dongu.bahce?.g, aksam ? .5 * ks : 0, .6); git(dongu.yagmur?.g, (oyun || aksam ? 1 : 0) * D.yagmur * .4 * ks, .5);
  } });
}
