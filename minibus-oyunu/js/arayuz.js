/* Arayüz: göstergeler, harita, para üstü paneli, menüler, girdiler. */
{
  const $ = id => document.getElementById(id), A = G.ayar, D = G.dunya, bus = G.bus, Y = G.yolcu;
  const tl = v => (Math.round(v) || 0).toLocaleString('tr-TR').replace('-', '−') + ' ₺';
  const yaz = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
  const dokunmatik = matchMedia('(pointer:coarse)').matches;

  /* girdiler */
  const tus = { KeyW: 'gaz', ArrowUp: 'gaz', KeyS: 'fren', ArrowDown: 'fren', Space: 'fren', KeyA: 'sol', ArrowLeft: 'sol', KeyD: 'sag', ArrowRight: 'sag' };
  const birak = () => { for (const k in bus.girdi) bus.girdi[k] = 0; };
  const eylem = {
    KeyE: bus.kapiDegistir, KeyH: () => G.ses.korna(), KeyC: () => { bus.kamera = 1 - bus.kamera; bus.kameraSifirla(); },
    KeyM: () => { G.ses.degistir(); yaz('bSes', G.ses.acik ? 'Ses' : 'Sessiz'); }, KeyP: () => duraklat(), Escape: () => duraklat(),
    Enter: Y.paraVer, NumpadEnter: Y.paraVer, Backspace: Y.paraSil
  };
  A.paralar.forEach(([p], i) => eylem['Digit' + (i + 1)] = eylem['Numpad' + (i + 1)] = () => Y.paraEkle(p));
  addEventListener('keydown', e => {
    if (G.durum.mod === 'dur' && !e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) return devam();
    if (G.durum.mod !== 'oyun' || e.ctrlKey || e.metaKey) return;
    if (tus[e.code]) { bus.girdi[tus[e.code]] = 1; e.preventDefault(); }
    else if (eylem[e.code]) { e.preventDefault(); if (!e.repeat) eylem[e.code](); }
  });
  addEventListener('keyup', e => { if (tus[e.code]) bus.girdi[tus[e.code]] = 0; });
  addEventListener('blur', birak);
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  document.querySelectorAll('[data-t]').forEach(b => {
    const k = b.dataset.t;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); bus.girdi[k] = 1; });
    for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(o, () => bus.girdi[k] = 0);
  });
  addEventListener('contextmenu', e => e.preventDefault());
  const bas = (id, f) => $(id).addEventListener('click', e => { f(); e.currentTarget.blur(); });
  bas('tKapi', eylem.KeyE); bas('tKorna', eylem.KeyH); bas('bKamera', eylem.KeyC); bas('bSes', eylem.KeyM); bas('bDur', () => duraklat()); bas('bVer', Y.paraVer); bas('bSil', Y.paraSil);
  $('paralar').innerHTML = A.paralar.map(([p, r]) => `<button data-p="${p}" style="background:${r}">${p}</button>`).join('');
  $('paralar').addEventListener('click', e => { const p = e.target.dataset.p; if (p) { Y.paraEkle(+p); e.target.blur(); } });

  /* yolcu sözleri ve ipucu */
  G.on('soz', ({ m, t }) => {
    const p = document.createElement('p'); p.textContent = m; if (t) p.className = t;
    $('sesler').prepend(p); while ($('sesler').children.length > 4) $('sesler').lastChild.remove();
    setTimeout(() => p.remove(), 4500);
  });
  let ozel = '', ozelSure = 0;
  G.on('ipucu', m => { ozel = m; ozelSure = 2.5; });
  function ipucu(dt) {
    if ((ozelSure -= dt) > 0) return ozel;
    const kapi = dokunmatik ? 'Kapı düğmesine bas' : 'E ile kapıyı aç', d = Y.durakta(), dur = Math.abs(bus.hiz) < .8, istek = Y.icerde.some(y => y.istek);
    if (bus.kapi) return d && Y.bekleyen[d.no].length && Y.icerde.length < Y.kapasite() ? 'Yolcular biniyor…' : 'Hazırsan gaza bas, kapı kapanır';
    if (d) return dur ? kapi : 'Durağa geldin, dur';
    if (istek) return dur ? kapi : 'İnecek var! Müsait bir yerde dur';
    if (G.kayit.gun === 1 && G.durum.gecen < 8) return dokunmatik ? 'Gaz düğmesiyle sarı okları izle' : 'W ile sür, sarı okları izle';
    return '';
  }

  /* harita */
  const h = $('harita').getContext('2d'), olc = v => 22 + v / D.SON * 216;
  function harita() {
    h.clearRect(0, 0, 260, 260); h.lineCap = h.lineJoin = 'round';
    h.strokeStyle = '#2e6470'; h.lineWidth = 11; h.beginPath();
    for (let k = 0; k < A.izgara.n; k++) { const v = olc(k * A.izgara.ara); h.moveTo(22, v); h.lineTo(238, v); h.moveTo(v, 22); h.lineTo(v, 238); } h.stroke();
    h.strokeStyle = '#ffc93c'; h.lineWidth = 5; h.beginPath(); D.kenarlar.forEach(k => h.lineTo(olc(k.p.x), olc(k.p.z))); h.closePath(); h.stroke();
    for (const l of D.isiklar) { h.fillStyle = '#8fb0b5'; h.beginPath(); h.arc(olc(l.x), olc(l.z), 3.5, 0, 7); h.fill(); }
    D.duraklar.forEach(d => {
      const s = d.no === Y.siradaki; h.fillStyle = s ? '#e8452c' : '#fff3d9'; h.beginPath(); h.arc(olc(d.x), olc(d.z), s ? 11 : 7, 0, 7); h.fill();
    });
    h.save(); h.translate(olc(bus.poz.x), olc(bus.poz.z)); h.rotate(-bus.yon); h.fillStyle = '#fff'; h.strokeStyle = '#0d3b45'; h.lineWidth = 3;
    h.beginPath(); h.moveTo(0, 14); h.lineTo(9, -9); h.lineTo(-9, -9); h.closePath(); h.stroke(); h.fill(); h.restore();
  }

  G.sistem({ guncelle(dt) {
    if (G.durum.mod !== 'oyun') return;
    const s = G.saat(), o = Y.odemeler[0], m = Math.round(G.kayit.memnuniyet);
    yaz('saat', `${String(Math.floor(s)).padStart(2, '0')}:${String(Math.floor(s % 1 * 6) * 10).padStart(2, '0')}`);
    yaz('gun', G.kayit.gun + '. gün'); yaz('hasilat', tl(G.durum.hasilat)); yaz('yolcu', `${Y.icerde.length}/${Y.kapasite()}`);
    yaz('memnunYazi', String(m)); $('memnun').firstChild.style.width = m + '%';
    yaz('hiz', String(Math.round(Math.abs(bus.hiz) * 3.6))); yaz('siradaki', 'Sıradaki: ' + D.duraklar[Y.siradaki].ad);
    const ip = ipucu(dt); $('ipucu').hidden = !ip; yaz('ipucu', ip);
    $('odeme').hidden = !o || !!G.kayit.seviye.muavin;
    if (o) {
      yaz('odemeSoz', `“${o.soz}”`); yaz('verdi', tl(o.verdi)); yaz('ustu', tl(o.ustu));
      $('sabir').firstChild.style.width = o.sabir / Y.sabir() * 100 + '%';
      yaz('bekleyen', `Ücret kişi başı ${A.ucret} ₺` + (Y.odemeler.length > 1 ? ` · ${Y.odemeler.length - 1} kişi sırada` : ''));
    }
    harita();
  } });

  /* menüler */
  const pano = (html, dugme) => { $('perde').hidden = false; $('pano').innerHTML = html; for (const id in dugme) $(id).onclick = dugme[id]; $('perde').scrollTop = 0; };
  const nasil = dokunmatik
    ? '<dt>Sürüş</dt><dd>Sol altta direksiyon, sağ altta gaz ve fren</dd><dt>Kapı</dt><dd>Durakta dur, kapıyı aç</dd><dt>Para üstü</dt><dd>Paralara dokun, sonra “Ver”</dd>'
    : '<dt>W A S D</dt><dd>Sürüş (ok tuşları da olur), Boşluk fren</dd><dt>E</dt><dd>Kapıyı aç, kapat</dd><dt>1 – 5, Enter</dt><dd>Para üstünü hazırla ve ver</dd><dt>H, C, P</dt><dd>Korna, kamera, duraklat</dd>';
  function basla() { $('perde').hidden = true; $('hud').hidden = false; birak(); $('sesler').textContent = ''; G.ses.baslat(); G.gunBasla(); document.activeElement?.blur(); }
  function duraklat() {
    if (G.durum.mod !== 'oyun') return; G.durum.mod = 'dur'; birak();
    pano(`<h1>Çay molası</h1><p>Gün durdu, yolcular bekliyor.</p><dl>${nasil}</dl><button class="ana" id="pDevam">Devam et</button>`, { pDevam: devam });
  }
  function devam() { $('perde').hidden = true; G.durum.mod = 'oyun'; G.ses.baslat(); }
  G.anaMenu = () => {
    $('hud').hidden = true; const eski = G.kayit.gun > 1;
    pano(`<h1>Müsait Bir Yerde</h1><p>Minibüs senin, hat senin. Sarı okları izle, duraktan yolcu al, para üstünü yetiştir, inecek olanı unutma.</p><dl>${nasil}</dl>
      <button class="ana" id="pBasla">${eski ? G.kayit.gun + '. güne başla' : 'Kontağı çevir'}</button> ${eski ? '<button class="yan" id="pYeni">Baştan başla</button>' : ''}`,
      { pBasla: basla, ...(eski && { pYeni: e => { if (e.target.dataset.emin) { G.sifirla(); G.anaMenu(); } else { e.target.dataset.emin = 1; e.target.textContent = 'Kayıt silinsin mi?'; } } }) });
  };
  G.gunSonu = r => {
    $('hud').hidden = true;
    const ciz = () => {
      const d = G.kayit, sira = Object.entries(A.gelistirme).map(([k, g]) => {
        const sv = d.seviye[k], f = g.fiyat[sv];
        return `<div><span><b>${g.ad}</b>${g.fiyat.length > 1 ? ` ${sv}/${g.fiyat.length}` : ''}<small>${g.aciklama}</small></span><button data-al="${k}" ${f && d.para >= f ? '' : 'disabled'}>${f ? tl(f) : 'Tamam'}</button></div>`;
      }).join('');
      pano(`<h1>${r.gun}. gün bitti</h1><div class="fis">
        <div><span>Hasılat (${r.tasinan} yolcu)</span><b>${tl(r.hasilat)}</b></div><div><span>Yakıt</span><b>${tl(-r.yakit)}</b></div>
        <div><span>Trafik cezası</span><b>${tl(-r.ceza)}</b></div><div><span>Kaporta</span><b>${tl(-r.hasar)}</b></div>
        <div class="top"><span>Günün kârı</span><span>${tl(r.kar)}</span></div></div>
        <p>${r.rekor ? 'Yeni kâr rekoru! ' : ''}Memnuniyet ${Math.round(d.memnuniyet)}. ${d.memnuniyet >= 60 ? 'Durakta adın iyi geçiyor.' : 'Durakta senden şikâyet var, yolcu azalır.'}</p>
        <h2>Sanayi: kasada ${tl(d.para)}</h2><div class="dukkan">${sira}</div><button class="ana" id="pBasla">${d.gun}. güne başla</button>`, { pBasla: basla });
      $('pano').querySelectorAll('[data-al]').forEach(b => b.onclick = () => {
        const k = b.dataset.al, f = A.gelistirme[k].fiyat[d.seviye[k]];
        if (f && d.para >= f) { d.para -= f; d.seviye[k]++; G.kaydet(); G.ses.para(); const y = $('perde').scrollTop; ciz(); $('perde').scrollTop = y; }
      });
    };
    ciz();
  };
}
