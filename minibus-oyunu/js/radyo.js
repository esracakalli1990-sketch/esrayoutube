/* Radyo: frekanslar, spiker anonsları ve oyuncunun kendi müziği.
   Yeni şarkı: ses/ klasörüne koy, aşağıdaki KANAL listesine adını yaz. */
{
  const KANAL = [
    { ad: 'Kapalı' },
    { ad: 'Damar FM', frek: '92.4', tur: 'Arabesk', sarki: ['r-damar1', 'r-damar2'], anons: ['murat.damar1', 'murat.damar2'] },
    { ad: 'Kıpır FM', frek: '97.8', tur: 'Oyun havası', sarki: ['r-kipir1', 'r-kipir2'], anons: ['garson.kipir1', 'garson.kipir2'] },
    { ad: 'Gönül FM', frek: '101.3', tur: 'Slow', sarki: ['r-gonul1', 'r-gonul2'], anons: ['bade.gonul1', 'bade.gonul2'] },
    { ad: 'Yayla Radyo', frek: '104.6', tur: 'Türkü', sarki: ['r-yayla1', 'r-yayla2'], anons: ['murat.yayla1', 'murat.yayla2'] },
    { ad: 'Haber Trafik', frek: '88.2', tur: 'Haber', sarki: ['r-gonul2', 'r-yayla1'], anons: ['murat.haber1', 'bade.haber4', 'murat.haber2', 'bade.haber5', 'bade.haber6', 'murat.haber3', 'bade.haber7'], haber: true },
    { ad: 'Benim müziğim', frek: 'USB', tur: 'Kendi şarkıların', benim: true }
  ];
  const S = G.ses, bellek = new Map(); let cikis, suzgec, calan = null, sira = 0, kusak = 0, bekle = 0, sarkilar = [];
  const secili = () => KANAL[G.kayit.radyo.kanal] || KANAL[0];
  const R = G.radyo = {
    KANAL, get kanal() { return secili(); }, get benimSayi() { return sarkilar.length; }, get caliyor() { return !!calan; },
    degis(yon = 1) { let k = G.kayit.radyo.kanal; do k = (k + yon + KANAL.length) % KANAL.length; while (KANAL[k].benim && !sarkilar.length); this.ac(k); },
    ac(k) { G.kayit.radyo.kanal = k; G.kaydet(); durdur(); S.bir('cizirti', .3); sira = Math.floor(Math.random() * 6); bekle = .5; G.yay('radyo', KANAL[k]); },
    ses(v) { G.kayit.radyo.ses = v; G.kaydet(); },
    async ekle(dosyalar) { for (const d of dosyalar) if (d.type.startsWith('audio') || /\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(d.name)) sarkilar.push({ ad: d.name.replace(/\.\w+$/, ''), veri: d }); await sakla(); if (sarkilar.length) this.ac(KANAL.length - 1); return sarkilar.length; },
    async temizle() { sarkilar = []; await sakla(); if (secili().benim) this.ac(0); }
  };
  /* kendi şarkıları tarayıcıda kalır (IndexedDB); hiçbir yere gönderilmez */
  const depo = is => new Promise(ol => { try { const i = indexedDB.open('musait-muzik', 1); i.onupgradeneeded = () => i.result.createObjectStore('s'); i.onerror = () => ol(); i.onsuccess = () => { const s = i.result.transaction('s', 'readwrite').objectStore('s'), q = is(s); q.onsuccess = () => ol(q.result); q.onerror = () => ol(); }; } catch { ol(); } });
  const sakla = () => depo(s => s.put(sarkilar, 'liste')); depo(s => s.get('liste')).then(l => { if (l) sarkilar = l; else if (secili().benim) G.kayit.radyo.kanal = 0; });

  function durdur() { kusak++; if (calan) { try { calan.s ? calan.s.stop() : calan.e.pause(); if (calan.url) URL.revokeObjectURL(calan.url); } catch {} calan = null; } }
  async function getir(ad) { if (!bellek.has(ad)) { bellek.clear(); const b = await fetch(`ses/${ad}.mp3`).then(r => r.arrayBuffer()); bellek.set(ad, await S.coz(b, 32000)); } return bellek.get(ad); }
  function tamponCal(b, bas = 0) { const s = S.ac.createBufferSource(), k = kusak; s.buffer = b; s.connect(suzgec); s.start(0, bas); calan = { s }; s.onended = () => { if (k === kusak) { calan = null; bekle = .3; } }; }
  async function sonraki() {
    const k = secili(), no = kusak; calan = { bekliyor: true, s: { stop() {} } };
    const bitti = () => { if (no === kusak) { calan = null; bekle = .3; } };
    try {
      if (k.benim) {
        const q = sarkilar[sira++ % sarkilar.length]; if (!q) { bitti(); return; } G.yay('radyo', { ...k, sarki: q.ad });
        const url = URL.createObjectURL(q.veri), e = new Audio(url); e.onended = bitti;
        try { await e.play(); if (no !== kusak) { e.pause(); return; } S.ac.createMediaElementSource(e).connect(suzgec); calan = { e, url }; }
        catch { const b = await S.coz(await q.veri.arrayBuffer(), 0); if (no === kusak) tamponCal(b); }
        return;
      }
      const adim = sira++, anons = k.haber ? adim % 4 !== 3 : adim % 2 === 0;
      if (anons) { const [, bas, sure] = G.sozler[k.anons[(k.haber ? adim - (adim >> 2) : adim >> 1) % k.anons.length]], r = S.cal('kisiler', { bas, sure, guc: .9, hedef: suzgec }); if (!r) { setTimeout(bitti, 800); return; } calan = r; r.s.onended = bitti; if (k.haber) { S.nota(880, .12, 'triangle', .03); S.nota(1175, .2, 'triangle', .03, .13); } return; }
      const b = await getir(k.sarki[(k.haber ? adim >> 2 : adim >> 1) % k.sarki.length]); if (no === kusak) tamponCal(b);
    } catch { setTimeout(bitti, 3000); }
  }
  G.on('dur', () => calan?.e?.pause()); G.on('devam', () => calan?.e?.play().catch(() => {}));
  G.sistem({ gercek: true, guncelle(dt) {
    if (!S.ac) return;
    if (!cikis) { cikis = S.kat(0, S.kabin); const al = S.suz('lowpass', 5200, cikis); suzgec = S.suz('highpass', 140, al); suzgec.al = al; }     // araba hoparlörü
    const m = G.durum.mod, acik = m === 'oyun' || m === 'aksam', k = secili(), t = S.ac.currentTime;
    cikis.gain.setTargetAtTime(acik && G.bus.engelli !== 2 ? G.kayit.radyo.ses * 1.15 * (m === 'aksam' ? .3 : 1) * (S.konusuyor() ? .32 : 1) : 0, t, .18); suzgec.al.frequency.setTargetAtTime(m === 'aksam' ? 900 : 5200, t, .3);
    if (k.sarki || k.benim) { if (!calan && acik && (bekle -= dt) < 0) sonraki(); }
  } });
}
