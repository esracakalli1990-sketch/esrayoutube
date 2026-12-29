/* Arayüz: göstergeler, harita, direksiyon, menüler, girdiler. */
{
  const $ = id => document.getElementById(id), A = G.ayar, D = G.dunya, bus = G.bus, Y = G.yolcu;
  const tl = v => (Math.round(v) || 0).toLocaleString('tr-TR').replace('-', '−') + ' ₺';
  const yaz = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
  const dokunmatik = G.dokunmatik;

  /* direksiyon: parmak tekeri çevirir, bırakınca ortaya döner.
     Açı farkı kullanıldığı için ekran CSS ile çevrilmişken de doğru çalışır. */
  const direksiyon = { aci: 0, parmak: null, son: 0, AZAMI: 120, birak() { this.parmak = null; } };
  {
    const e = $('direksiyon'), oku = ev => {
      const r = e.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2;
      return Math.hypot(x, y) < r.width * .1 ? null : Math.atan2(y, x) * 180 / Math.PI;     // göbekte açı güvenilmez
    };
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); if (direksiyon.parmak !== null) return; e.setPointerCapture(ev.pointerId); direksiyon.parmak = ev.pointerId; direksiyon.son = oku(ev); });
    e.addEventListener('pointermove', ev => {
      if (ev.pointerId !== direksiyon.parmak) return;
      const a = oku(ev); if (a === null) { direksiyon.son = null; return; }
      if (direksiyon.son !== null) { const f = ((a - direksiyon.son + 540) % 360) - 180; direksiyon.aci = G.sinir(direksiyon.aci + f, -direksiyon.AZAMI, direksiyon.AZAMI); }
      direksiyon.son = a;
    });
    for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(o, ev => { if (ev.pointerId === direksiyon.parmak) direksiyon.birak(); });
  }
  if (dokunmatik) G.sistem({ guncelle(dt) {
    const d = direksiyon; if (d.parmak === null) d.aci *= Math.exp(-dt * 9);
    if (Math.abs(d.aci) < .3) d.aci = 0;
    const v = d.aci / d.AZAMI; bus.girdi.sag = Math.max(0, v); bus.girdi.sol = Math.max(0, -v);
    $('direksiyon').firstElementChild.style.transform = `rotate(${d.aci}deg)`; $('direksiyon').setAttribute('aria-valuenow', Math.round(v * 100));
  } });

  /* girdiler */
  const tus = { KeyW: 'gaz', ArrowUp: 'gaz', KeyS: 'fren', ArrowDown: 'fren', Space: 'fren', KeyA: 'sol', ArrowLeft: 'sol', KeyD: 'sag', ArrowRight: 'sag' };
  const birak = () => { for (const k in bus.girdi) bus.girdi[k] = 0; direksiyon.birak(); };
  const eylem = {
    KeyE: bus.kapiDegistir, KeyH: () => G.ses.korna(), KeyC: () => { bus.kamera = 1 - bus.kamera; bus.kameraSifirla(); },
    KeyM: () => { G.ses.degistir(); yaz('bSes', G.ses.acik ? 'Ses' : 'Sessiz'); }, KeyP: () => duraklat(), Escape: () => duraklat()
  };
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
  const KD = D.kalite; bas('bKalite', () => { KD.uygula((KD.seviye + 1) % 3, true); G.yay('ipucu', 'Grafik kalitesi: ' + KD.SEVIYE[KD.seviye].ad); });
  bas('tKapi', eylem.KeyE); bas('tKorna', eylem.KeyH); bas('bKamera', eylem.KeyC); bas('bSes', eylem.KeyM); bas('bDur', () => duraklat()); bas('bTam', () => document.fullscreenElement ? document.exitFullscreen() : G.tamEkran());
  $('bTam').hidden = !document.fullscreenEnabled;

  G.on('kazanc', t => {              // hasılatın yanında uçuşan kazanç
    const p = document.createElement('b'); p.textContent = '+' + tl(t); $('kazanc').append(p); setTimeout(() => p.remove(), 1100);
  });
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
    if (bus.kapi) return d && Y.bekleyen[d.no].length && Y.icerde.length < Y.kapasite() ? 'Yolcular biniyor, bekle…' : 'Hazırsan gaza bas, kapı kapanır';
    if (d) return dur ? kapi : 'Durağa geldin, dur';
    if (istek) return dur ? kapi : 'İnecek var! Müsait bir yerde dur';
    if (G.kayit.gun === 1 && G.durum.gecen < 8) return dokunmatik ? 'Gaza bas, sarı okları izle' : 'W ile sür, sarı okları izle';
    return '';
  }

  /* harita */
  const h = $('harita').getContext('2d'), olc = v => 22 + v / D.SON * 216;
  function harita() {
    h.clearRect(0, 0, 260, 260); h.lineCap = h.lineJoin = 'round';
    h.strokeStyle = '#59636b'; h.lineWidth = 11; h.beginPath();
    for (let k = 0; k < A.izgara.n; k++) { const v = olc(k * A.izgara.ara); h.moveTo(22, v); h.lineTo(238, v); h.moveTo(v, 22); h.lineTo(v, 238); } h.stroke();
    h.strokeStyle = '#ffb52e'; h.lineWidth = 5; h.beginPath(); D.kenarlar.forEach(k => h.lineTo(olc(k.p.x), olc(k.p.z))); h.closePath(); h.stroke();
    for (const l of D.isiklar) { h.fillStyle = '#8fb0b5'; h.beginPath(); h.arc(olc(l.x), olc(l.z), 3.5, 0, 7); h.fill(); }
    D.duraklar.forEach(d => {
      const s = d.no === Y.siradaki; h.fillStyle = s ? '#e23a24' : '#f4f5f3'; h.beginPath(); h.arc(olc(d.x), olc(d.z), s ? 11 : 7, 0, 7); h.fill();
    });
    h.save(); h.translate(olc(bus.poz.x), olc(bus.poz.z)); h.rotate(-bus.yon); h.fillStyle = '#fff'; h.strokeStyle = '#11161a'; h.lineWidth = 3;
    h.beginPath(); h.moveTo(0, 14); h.lineTo(9, -9); h.lineTo(-9, -9); h.closePath(); h.stroke(); h.fill(); h.restore();
  }

  G.sistem({ guncelle(dt) {
    if (G.durum.mod !== 'oyun') return;
    const s = G.saat(), m = Math.round(G.kayit.memnuniyet);
    yaz('saat', `${String(Math.floor(s)).padStart(2, '0')}:${String(Math.floor(s % 1 * 6) * 10).padStart(2, '0')}`);
    yaz('gun', G.kayit.gun + '. gün'); yaz('hasilat', tl(G.durum.hasilat)); yaz('yolcu', `${Y.icerde.length}/${Y.kapasite()}`);
    yaz('memnunYazi', String(m)); $('memnun').firstChild.style.width = m + '%';
    yaz('hiz', String(Math.round(Math.abs(bus.hiz) * 3.6))); yaz('siradaki', 'Sıradaki: ' + D.duraklar[Y.siradaki].ad);
    const ip = ipucu(dt); $('ipucu').hidden = !ip; yaz('ipucu', ip);
    harita();
  } });

  /* menüler */
  const pano = (html, dugme) => { $('perde').hidden = false; $('pano').innerHTML = html; for (const id in dugme) $(id).onclick = dugme[id]; $('perde').scrollTop = 0; };
  const nasil = dokunmatik
    ? '<dt>Sol el</dt><dd>Direksiyonu parmağınla çevir</dd><dt>Sağ el</dt><dd>Gaz ve fren pedalı</dd><dt>Durak</dt><dd>Dur, kapıyı aç, yolcuları bekle</dd>'
    : '<dt>W A S D</dt><dd>Sürüş (ok tuşları da olur), Boşluk fren</dd><dt>E</dt><dd>Kapıyı aç, kapat</dd><dt>H, C, P</dt><dd>Korna, kamera, duraklat</dd>';
  function basla() { $('perde').hidden = true; $('hud').hidden = false; birak(); $('sesler').textContent = ''; G.ses.baslat(); if (dokunmatik) G.tamEkran(); G.gunBasla(); document.activeElement?.blur(); }
  function duraklat() {
    if (G.durum.mod !== 'oyun') return; G.durum.mod = 'dur'; birak();
    pano(`<h1>Çay molası</h1><p>Gün durdu, yolcular bekliyor.</p><dl>${nasil}</dl><button class="ana" id="pDevam">Devam et</button>`, { pDevam: devam });
  }
  function devam() { $('perde').hidden = true; G.durum.mod = 'oyun'; G.ses.baslat(); if (dokunmatik) G.tamEkran(); }
  G.anaMenu = () => {
    $('hud').hidden = true; const eski = G.kayit.gun > 1;
    pano(`<h1>Müsait Bir Yerde</h1><p>Minibüs senin, hat senin. Sarı okları izle, duraktan yolcu al, ücretler kendiliğinden toplanır. İnecek olanı unutma.</p><dl>${nasil}</dl>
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
      pano(`<div class="sonuc"><div><h1>${r.gun}. gün bitti</h1><div class="fis">
        <div><span>Hasılat (${r.tasinan} yolcu)</span><b>${tl(r.hasilat)}</b></div><div><span>Yakıt</span><b>${tl(-r.yakit)}</b></div>
        <div><span>Trafik cezası</span><b>${tl(-r.ceza)}</b></div><div><span>Kaporta</span><b>${tl(-r.hasar)}</b></div>
        <div class="top"><span>Günün kârı</span><span>${tl(r.kar)}</span></div></div>
        <p>${r.rekor ? 'Yeni kâr rekoru! ' : ''}Memnuniyet ${Math.round(d.memnuniyet)}. ${d.memnuniyet >= 60 ? 'Durakta adın iyi geçiyor.' : 'Durakta senden şikâyet var, yolcu azalır.'}</p></div><div>
        <h2>Sanayi: kasada ${tl(d.para)}</h2><div class="dukkan">${sira}</div><button class="ana" id="pBasla">${d.gun}. güne başla</button></div></div>`, { pBasla: basla });
      $('pano').querySelectorAll('[data-al]').forEach(b => b.onclick = () => {
        const k = b.dataset.al, f = A.gelistirme[k].fiyat[d.seviye[k]];
        if (f && d.para >= f) { d.para -= f; d.seviye[k]++; G.kaydet(); G.ses.para(); const y = $('perde').scrollTop; ciz(); $('perde').scrollTop = y; }
      });
    };
    ciz();
  };
}
