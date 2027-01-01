/* Arayüz: göstergeler, harita, direksiyon, menüler, girdiler. */
{
  const $ = id => document.getElementById(id), A = G.ayar, D = G.dunya, bus = G.bus, Y = G.yolcu;
  const tl = v => (Math.round(v) || 0).toLocaleString('tr-TR').replace('-', '−') + ' ₺';
  const yaz = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
  const dokunmatik = G.dokunmatik, T = G.tercih;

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
  if (dokunmatik) G.sistem({ gercek: true, guncelle(dt) {
    if (T.yon !== 'direksiyon') return; const d = direksiyon; if (d.parmak === null) d.aci *= Math.exp(-dt * 9);
    if (Math.abs(d.aci) < .3) d.aci = 0;
    const v = G.sinir(d.aci / d.AZAMI * T.hassas, -1, 1); bus.girdi.sag = Math.max(0, v); bus.girdi.sol = Math.max(0, -v);
    $('direksiyon').firstElementChild.style.transform = `rotate(${d.aci}deg)`; $('direksiyon').setAttribute('aria-valuenow', Math.round(v * 100));
  } });

  /* girdiler */
  const tus = { KeyW: 'gaz', ArrowUp: 'gaz', KeyS: 'fren', ArrowDown: 'fren', Space: 'fren', KeyA: 'sol', ArrowLeft: 'sol', KeyD: 'sag', ArrowRight: 'sag' };
  const birak = () => { for (const k in bus.girdi) bus.girdi[k] = 0; direksiyon.birak(); G.yon.birak(); };
  const eylem = {
    KeyE: () => { if (G.gercek.acik || !G.bakim.doldur()) { if (bus.engelli !== 2) bus.kapiDegistir(); } }, KeyR: () => G.radyo.degis(), KeyB: () => benzinlik(), KeyY: () => yemek(), KeyH: () => G.ses.korna(), KeyC: () => { bus.kamera = T.kamera = (bus.kamera + 1) % A.kamera.length; G.tercihKaydet(); bus.kameraSifirla(); G.yay('ipucu', 'Kamera: ' + A.kamera[bus.kamera].ad); },
    KeyM: () => { G.ses.degistir(); yaz('bSes', G.ses.acik ? 'Ses' : 'Sessiz'); }, KeyP: () => duraklat(), Escape: () => duraklat()
  };
  addEventListener('keydown', e => {
    if (G.durum.mod === 'dur' && !e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) return devam();
    if (G.durum.mod !== 'oyun' || e.ctrlKey || e.metaKey) return;
    if (tus[e.code]) { (tus[e.code] in G.yon ? G.yon : bus.girdi)[tus[e.code]] = 1; e.preventDefault(); }
    else if (eylem[e.code]) { e.preventDefault(); if (!e.repeat) eylem[e.code](); }
  });
  addEventListener('keyup', e => { if (tus[e.code]) (tus[e.code] in G.yon ? G.yon : bus.girdi)[tus[e.code]] = 0; });
  addEventListener('blur', birak);
  document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });
  document.querySelectorAll('[data-t]').forEach(b => {
    const k = b.dataset.t;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); bus.girdi[k] = 1; });
    for (const o of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(o, () => bus.girdi[k] = 0);
  });
  addEventListener('contextmenu', e => e.preventDefault());
  const bas = (id, f) => $(id).addEventListener('click', e => { f(); e.currentTarget.blur(); });
  const KD = D.kalite; bas('bAyar', () => { duraklat(); ayarlar(); });
  bas('bRadyo', eylem.KeyR); bas('bYemek', () => yemek()); bas('bBenzin', () => benzinlik()); bas('tKapi', eylem.KeyE); bas('tKorna', eylem.KeyH); bas('bKamera', eylem.KeyC); bas('bSes', eylem.KeyM); bas('bDur', () => duraklat()); bas('bTam', () => document.fullscreenElement ? document.exitFullscreen() : G.tamEkran());
  $('bTam').hidden = G.uygulama || !document.fullscreenEnabled;

  G.on('kazanc', t => {              // hasılatın yanında uçuşan kazanç
    const p = document.createElement('b'); p.textContent = '+' + tl(t); $('kazanc').append(p); setTimeout(() => p.remove(), 1100);
  });
  G.on('gider', t => { const p = document.createElement('b'); p.className = 'gider'; p.textContent = tl(-t); $('kazanc').append(p); setTimeout(() => p.remove(), 1100); });
  const benzinlik = () => { if (G.durum.asama !== 'hat') return; const v = G.rota.hedef === 'pompa'; G.rota.hedefle(v ? null : 'pompa'); D.hat.oklar.visible = v; G.yay('ipucu', v ? 'Hatta devam: sarı okları izle' : 'Benzinlik: mavi okları izle'); };
  /* yemek molası: minibüs dururken açılır */
  const yemek = () => {
    if (G.gercek.acik) return;
    const e = $('yemek'); if (!e.hidden) { e.hidden = true; return; } if (Math.abs(bus.hiz) > .6) return G.yay('ipucu', 'Yemek için önce dur'); if (bus.engelli) return;
    e.innerHTML = `<b>Ne yiyelim kaptan?</b><div class="liste">${A.sofor.yemek.map((y, i) => `<button data-ye="${i}">${y.ad}<small>${G.sofor.fiyat(y) ? tl(G.sofor.fiyat(y)) : 'bedava, zaman alır'}<br>+${y.enerji} enerji</small></button>`).join('')}</div><button class="kapat">Vazgeç</button>`; e.hidden = false;
    e.querySelectorAll('[data-ye]').forEach(b => b.onclick = () => { const h = G.sofor.ye(+b.dataset.ye); if (h) G.yay('ipucu', h); e.hidden = true; }); e.querySelector('.kapat').onclick = () => e.hidden = true;
  };
  const radyoYaz = () => { const k = G.radyo.kanal; $('bRadyo').innerHTML = `<small>Radyo</small> ${k.frek ? k.frek + ' ' : ''}`; $('bRadyo').append(k.ad); }; radyoYaz();
  G.on('radyo', k => { radyoYaz(); if (G.durum.mod === 'oyun') G.yay('ipucu', k.sarki?.trim ? k.sarki : k.tur ? `${k.ad}: ${k.tur}` : 'Radyo kapalı'); if (G.durum.mod === 'aksam') $('altyazi').hidden = true; });
  /* yol yardımı seçimi */
  G.on('ariza', a => {
    const v = a?.asama === 'kaldi'; $('yardim').hidden = !v; if (!v) return;
    $('yardim').innerHTML = `<b>${a.ad}</b><span>Minibüs yürümüyor. Kimi çağıralım?</span><div><button id="yHizli">Yol yardım: ${tl(a.hizli)}<small>hemen gelir</small></button><button id="yUcuz">Sanayiden usta: ${tl(a.ucuz)}<small>biraz sürer</small></button></div>`;
    $('yHizli').onclick = () => G.bakim.cagir(true); $('yUcuz').onclick = () => G.bakim.cagir(false);
  });
  /* yolcu sözleri ve ipucu */
  let altSure = 0;
  G.on('soz', ({ m, t, id }) => {
    if (G.durum.mod === 'aksam') { if (id) { $('altyazi').hidden = false; $('altyazi').innerHTML = `<b>${G.aksam.AD[id.split('.')[0]] || ''}:</b>`; $('altyazi').append(' ' + m); clearTimeout(altSure); altSure = setTimeout(() => $('altyazi').hidden = true, G.sozler[id][2] * 1000 + 700); } return; }
    const p = document.createElement('p'); p.textContent = m; if (t) p.className = t;
    $('sesler').prepend(p); while ($('sesler').children.length > 4) $('sesler').lastChild.remove();
    setTimeout(() => p.remove(), 4500);
  });
  let ozel = '', ozelSure = 0;
  G.on('ipucu', m => { ozel = m; ozelSure = 2.5; });
  function ipucu(dt) {
    if ((ozelSure -= dt) > 0) return ozel; if (G.gercek.acik) return G.gercek.ipucu();
    const ar = G.bakim.ariza; if (ar && bus.engelli) return ar.asama === 'uyari' ? 'Arıza! Sağa çek ve dur' : ar.asama === 'kaldi' ? '' : ar.asama === 'tamir' ? 'Usta çalışıyor…' : 'Yardım yolda, bekle';
    if (G.sofor.yiyor > 0) return 'Afiyet olsun kaptan…';
    if (G.kayit.enerji <= 0) return `Bittin! Dur ve ${dokunmatik ? 'Yemek molası düğmesine bas' : 'Y ile yemek ye'}`;
    if (G.bakim.pompada() && G.kayit.yakit < .97) return bus.engelli === 2 ? 'Depo doluyor…' : Math.abs(bus.hiz) > .5 ? 'Pompanın yanında dur' : `${dokunmatik ? 'Kapı düğmesi' : 'E'}: depoyu doldur (${tl(G.bakim.depoTutar())})`;
    if (G.sehir.yayaVar() && bus.hiz > .8) return 'Yaya geçiyor, dur ve yol ver';
    if (G.durum.asama === 'yikama') return 'Mavi okları izle, yıkamaya gir';
    if (G.durum.son && !Y.icerde.length) return 'Son yolcu da indi, eline sağlık!';
    const kapi = dokunmatik ? 'Kapı düğmesine bas' : 'E ile kapıyı aç', d = Y.durakta(), dur = Math.abs(bus.hiz) < .8, istek = Y.icerde.some(y => y.istek);
    if (bus.kapi) return d && Y.bekleyen[d.no].length && Y.icerde.length < Y.kapasite() ? 'Yolcular biniyor, bekle…' : 'Hazırsan gaza bas, kapı kapanır';
    if (d) return dur ? kapi : 'Durağa geldin, dur';
    if (istek) return dur ? kapi : 'İnecek var! Müsait bir yerde dur';
    if (G.durum.asama === 'cikis') return dokunmatik ? 'Gaza bas, mavi okları izle' : 'W ile sür, mavi okları izle';
    if (G.durum.son) return 'Son sefer: yolcuları indir, mesai bitiyor';
    return '';
  }

  const svg = s => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">${s}</svg>`, BU = '<path d="M7 15a4 4 0 0 1 .4-8A5 5 0 0 1 17 8a3.5 3.5 0 0 1 0 7z" fill="currentColor"/>';
  const HAVA = { ay: svg('<path d="M19.5 14.5A8.5 8.5 0 0 1 9.5 4.5a8.5 8.5 0 1 0 10 10z" fill="currentColor"/>'), gunes: svg('<circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>'), bulut: svg(BU), yagmur: svg(BU + '<path d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3"/>'), kar: svg(BU + '<path d="M7 19h.01M12 22h.01M17 19h.01" stroke-width="4"/>') };
  const yarin = () => { const h = D.havasi(G.kayit.gun), l = G.kayit.lastik; return `Yarın hava ${A.hava[h].ad.toLocaleLowerCase('tr')}.${h === 'kar' && l !== 'kis' ? G.kayit.lastikler.includes('kis') ? ' Modifiyeden kış lastiğini tak.' : ' Kış lastiği iyi gider.' : ''}`; };

  /* harita */
  const h = ($('harita').height = 34 + (G.dunya.SZ + 60) * 226 / (G.dunya.SX + 60) | 0, $('harita').getContext('2d')), { SX, SZ } = D, OL = 226 / (SX + 60), ox = v => 17 + (v + 30) * OL, oz = v => 17 + (v + 30) * OL, HY = 34 + (SZ + 60) * OL | 0, zemin = document.createElement('canvas'); zemin.width = zemin.height = 260; let cizili = null;
  const cizgi = (c, x0, z0, x1, z1) => { for (let q = 0; q <= 8; q++) { const w = D.W(x0 + (x1 - x0) * q / 8, z0 + (z1 - z0) * q / 8); c[q ? 'lineTo' : 'moveTo'](ox(w.x), oz(w.z)); } };
  function zeminCiz() {               // yollar ve hat yalnız hat değişince çizilir
    const c = zemin.getContext('2d'); cizili = D.hat; c.clearRect(0, 0, 260, 260); c.lineCap = c.lineJoin = 'round';
    const yolu = K => { c.beginPath(); K.forEach(([i, j, y1, y2]) => { const a = D.kl(i, j), i2 = i + D.YON[y1][0], j2 = j + D.YON[y1][1], p = D.nokta([i, j]), [dx, dz] = D.YON[y1], ka = D.koseMi(i, j) ? a : 0, kb = D.koseMi(i2, j2) ? D.kl(i2, j2) : 0; cizgi(c, p.x + dx * ka, p.z + dz * ka, p.x + dx * (A.izgara.ara - kb), p.z + dz * (A.izgara.ara - kb)); }); for (const [i, j, y1, y2] of D.koseler) if (K.some(k => k[0] + D.YON[k[2]][0] === i && k[1] + D.YON[k[2]][1] === j)) { const e = D.yay(i, j, y1, y2, 0); for (let q = 0; q <= 8; q++) { const t = e.at(q / 8), w = D.W(t.x, t.z); c[q ? 'lineTo' : 'moveTo'](ox(w.x), oz(w.z)); } } c.stroke(); };
    c.fillStyle = '#2c6f8f'; c.fillRect(6, oz(SZ + 26), 248, 9);
    c.strokeStyle = '#59636b'; c.lineWidth = 8; yolu(D.kenarlar.flatMap(k => [[...k.a, D.yonu(k.dx, k.dz)], [...k.b, D.yonu(-k.dx, -k.dz)]]));
    c.strokeStyle = '#ffb52e'; c.lineWidth = 4.5; yolu(D.hat.kenarlar.map(k => [Math.round(k.p.x / A.izgara.ara), Math.round(k.p.z / A.izgara.ara), D.yonu(k.dx, k.dz)]));
    c.fillStyle = '#f4f5f3'; D.hat.duraklar.forEach(i => { const w = D.duraklar[i].w; c.beginPath(); c.arc(ox(w.x), oz(w.z), 5, 0, 7); c.fill(); });
  }
  /* yol tarifi: hattın neresindeyiz, durağa ne kaldı, sıradaki dönüş nereye */
  function tarif() {
    const l = bus.l, K = D.hat.kenarlar, ara = A.izgara.ara, ad = D.duraklar[Y.siradaki].ad; let en = null;
    K.forEach((k, i) => { const x = l.x - k.p.x, z = l.z - k.p.z, s = x * k.dx + z * k.dz, y = Math.abs(x * k.dz - z * k.dx); if (s > -12 && s < ara + 8 && y < 16 && l.f.x * k.dx + l.f.z * k.dz > .3 && (!en || y < en.y)) en = { i, s, y }; });
    if (!en) return `${ad}: hattan çıktın, haritadaki sarı yola dön`;
    let m = -en.s, i = en.i, don = ''; for (let q = 0; q < K.length; q++, i = (i + 1) % K.length) {
      const k = K[i]; if (k.durak === Y.siradaki && m + ara / 2 > -8) { m += ara / 2; break; } m += ara;
      const s = K[(i + 1) % K.length], c = s.dx * -k.dz + s.dz * k.dx; if (!don && c) don = `, ${Math.max(0, Math.round(m / 10) * 10)} m sonra ${c > 0 ? 'sağa' : 'sola'}`;
    }
    return `${ad} ${Math.max(0, Math.round(m / 10) * 10)} m${don}`;
  }
  const nokta = (m, renk, y) => { const w = D.W(m.x, m.z), x = ox(w.x), z = oz(w.z); h.fillStyle = renk; h.fillRect(x - 9, z - 9, 18, 18); h.fillStyle = '#fff'; h.font = '800 16px "Baloo 2",sans-serif'; h.textAlign = 'center'; h.fillText(y, x, z + 6); };
  let haritaSay = 1; function harita() {
    if (cizili !== D.hat) zeminCiz();
    h.clearRect(0, 0, 260, 260); h.drawImage(zemin, 0, 0);
    const R = G.rota; if (R.hedef) { h.strokeStyle = '#35b4ff'; h.lineWidth = 5; h.lineCap = 'round'; h.beginPath(); let a = bus.l; for (const b of [...R.yol, D.mekan[R.hedef]]) { cizgi(h, a.x, a.z, b.x, b.z); a = b; } h.stroke(); }
    nokta(D.mekan.pompa, '#d8402c', 'B'); if (G.durum.asama !== 'hat') nokta(D.mekan[G.durum.asama === 'yikama' ? 'yikama' : 'otopark'], '#1f78c8', G.durum.asama === 'yikama' ? 'Y' : 'P');
    for (const a of G.trafik.rakipler) { const r = a.g.position; h.fillStyle = a.karsi ? '#c9d2d6' : '#ff5a3c'; h.beginPath(); h.arc(ox(r.x), oz(r.z), a.karsi ? 4.5 : 7, 0, 7); h.fill(); }
    if (G.durum.asama !== 'yikama') { const s = D.duraklar[Y.siradaki].w; h.fillStyle = '#e23a24'; h.beginPath(); h.arc(ox(s.x), oz(s.z), 10, 0, 7); h.fill(); }
    h.save(); h.translate(ox(bus.poz.x), oz(bus.poz.z)); h.rotate(-bus.yon); h.fillStyle = '#fff'; h.strokeStyle = '#11161a'; h.lineWidth = 3;
    h.beginPath(); h.moveTo(0, 14); h.lineTo(9, -9); h.lineTo(-9, -9); h.closePath(); h.stroke(); h.fill(); h.restore();
  }

  G.sistem({ gercek: true, guncelle(dt) {
    if (G.durum.mod !== 'oyun') return;
    if (G.gercek.acik) { G.gercek.hud(dt, yaz); const ip = ipucu(dt); $('ipucu').hidden = !ip; return yaz('ipucu', ip); }
    const s = G.saat(), m = Math.round(G.kayit.memnuniyet);
    yaz('saat', `${String(Math.floor(s) % 24).padStart(2, '0')}:${String(Math.floor(s % 1 * 6) * 10).padStart(2, '0')}`);
    const hv = D.hava === 'gunes' && D.gece > .6 ? 'ay' : D.hava; yaz('gun', `${G.gunNo()}. ${G.durum.gece ? 'gece' : 'gün'}`); if ($('hava').dataset.h !== hv) { $('hava').dataset.h = hv; $('hava').innerHTML = HAVA[hv]; $('hava').style.color = { gunes: '', bulut: '#c9d2d8', yagmur: '#7fc4f0', kar: '#fff', ay: '#f4e9c1' }[hv]; $('hava').title = hv === 'ay' ? 'Açık' : A.hava[D.hava].ad; } yaz('hasilat', tl(G.durum.hasilat)); yaz('yolcu', `${Y.icerde.length}/${Y.kapasite()}`);
    yaz('memnunYazi', String(m)); $('memnun').firstChild.style.width = m + '%';
    yaz('hiz', String(Math.round(Math.abs(bus.hiz) * 3.6))); yaz('siradaki', G.rota.tarif() || tarif()); $('mesai').firstChild.style.width = Math.min(100, G.durum.gecen / G.vardiya().sure * 100) + '%';
    const c = G.kayit, g = G.sehir.gorev; yaz('km', Math.floor(c.arac.km).toLocaleString('tr-TR') + ' km'); $('depo').firstElementChild.style.width = c.yakit * 100 + '%'; $('depo').classList.toggle('az', c.yakit < .2); $('bBenzin').hidden = c.yakit > .35 || G.durum.asama !== 'hat';
    yaz('gorev', g.bitti ? `Görev tamam: +${g.odul} ₺` : g.son ? `Görev: ${g.ad}${g.olc(G.durum) ? '' : ' (kaçtı)'}` : `Görev: ${g.ad} (${Math.min(g.olc(G.durum), g.hedef)}/${g.hedef})`);
    const ip = ipucu(dt); $('ipucu').hidden = !ip; yaz('ipucu', ip);
    const en = c.enerji; $('enerji').firstElementChild.style.width = en + '%'; $('enerji').classList.toggle('az', en < 28); yaz('sofor', `Şoför ${G.sofor.seviye().sv}. sv`); $('bYemek').hidden = en > 62; if (!$('yemek').hidden && Math.abs(bus.hiz) > 1) $('yemek').hidden = true;
    $('yorgun').style.opacity = en < 28 ? (en < 12 ? .55 + .4 * Math.max(0, Math.sin(performance.now() / 700)) : .4) : 0;
    if (!dokunmatik || (haritaSay += dt) > .1) { haritaSay = 0; harita(); }      // telefonda saniyede 10 kez yeter
  } });

  /* menüler */
  const pano = (html, dugme) => { $('perde').hidden = false; $('perde').className = ''; $('pano').innerHTML = html; for (const id in dugme) $(id).onclick = dugme[id]; $('perde').scrollTop = 0; };
  /* kaydırma: ekran CSS ile çevrilmişken tarayıcının kendi kaydırması ters eksende kaldığı için parmağı kendimiz izleriz */
  {
    const e = $('perde'), cubuk = $('kaydirac'), cevrik = () => dokunmatik && innerHeight > innerWidth, yer = ev => cevrik() ? -ev.clientX : ev.clientY; let p = null, hiz = 0, son = 0, t0 = 0, surdu = 0;
    e.addEventListener('pointerdown', ev => { hiz = 0; if (ev.pointerType === 'mouse' || ev.target.closest('input[type=range]')) return; p = { id: ev.pointerId, bas: yer(ev), y: e.scrollTop, k: false }; son = p.bas; t0 = ev.timeStamp; });
    e.addEventListener('pointermove', ev => {
      if (!p || ev.pointerId !== p.id) return; const y = yer(ev); if (!p.k && Math.abs(y - p.bas) > 9) { p.k = true; p.bas = y; try { e.setPointerCapture(p.id); } catch {} } if (!p.k) return;
      e.scrollTop = p.y - (y - p.bas); const dt = Math.max(1, ev.timeStamp - t0); hiz = hiz * .6 + (son - y) / dt * .4; son = y; t0 = ev.timeStamp;
    });
    const birak = ev => { if (!p || ev.pointerId !== p.id) return; if (p.k) { surdu = performance.now(); if (ev.timeStamp - t0 < 60) sur(); } p = null; };
    for (const o of ['pointerup', 'pointercancel']) e.addEventListener(o, birak);
    e.addEventListener('click', ev => { if (performance.now() - surdu < 120) { ev.stopPropagation(); ev.preventDefault(); } }, true);      // kaydırırken düğmeye basılmış sayılmasın
    let once = 0; const sur = (t = 0) => { if (p || Math.abs(hiz) < .02 || e.hidden) return; const dt = once && t ? Math.min(40, t - once) : 16; once = t; e.scrollTop += hiz * dt; hiz *= Math.exp(-dt * .0045); requestAnimationFrame(sur); };
    // sağda ince çubuk: aşağıda devamı olduğunu gösterir
    const goster = () => { const h = e.clientHeight, H = e.scrollHeight, v = !e.hidden && H > h + 6; cubuk.hidden = !v; if (v) { const b = $('pano').getBoundingClientRect ? $('pano').offsetLeft + $('pano').offsetWidth + 7 : 0; cubuk.style.left = b + 'px'; cubuk.style.height = h * h / H * .9 + 'px'; cubuk.style.top = h * .05 + e.scrollTop / H * h * .9 + 'px'; } };
    e.addEventListener('scroll', goster); new MutationObserver(goster).observe(e, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); addEventListener('resize', () => setTimeout(goster, 60));
  }
  const nasil = dokunmatik
    ? '<dt>Sol el</dt><dd>Sol ve sağ tuşu: basılı tuttukça daha çok döner</dd><dt>Sağ el</dt><dd>Gaz ve fren. Durunca frene bir daha basarsan geri gider</dd><dt>Durak</dt><dd>Dur, kapıyı aç, yolcuları bekle</dd>'
    : '<dt>W A S D</dt><dd>Sürüş (ok tuşları da olur), Boşluk fren. Durunca frene bir daha bas: geri</dd><dt>E</dt><dd>Kapı; benzinlikte depo doldurur</dd><dt>R, B</dt><dd>Radyo kanalı, benzinlik tarifi</dd><dt>H, C, P</dt><dd>Korna, kamera, duraklat</dd>';
  const karart = (yazi, f) => { const k = $('karart'); k.textContent = yazi; k.className = 'acik'; setTimeout(() => { f(); setTimeout(() => k.className = '', 500); }, 1300); };
  function basla(gece) { gece = gece === true; $('perde').hidden = true; $('altyazi').hidden = true; $('hud').hidden = false; birak(); $('sesler').textContent = ''; $('yardim').hidden = $('yemek').hidden = true; G.ses.baslat(); if (dokunmatik) G.tamEkran(); G.gunBasla(gece); document.activeElement?.blur(); }
  G.on('gunBasladi', () => { G.yay('ipucu', `Bugünkü hat: ${D.hat.ad}`); G.ses.bir('mars', .8); });

  /* ayarlar: moladan ya da ana menüden açılır, her değişiklik hemen kaydedilir */
  const uygula = () => { const o = $('oyun'); o.classList.toggle('direksiyonlu', T.yon === 'direksiyon'); o.style.setProperty('--tus', T.boy); }; uygula();
  function ayarlar() {
    const geri = G.durum.mod === 'dur' ? molaCiz : G.anaMenu, sec = (ad, k, S, not = '') => `<h2 id="a-${k}">${ad}</h2>${not ? `<p>${not}</p>` : ''}<div class="uclu" role="group" aria-labelledby="a-${k}">${S.map(([v, y]) => `<button data-ayar="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${T[k] === v}">${y}</button>`).join('')}</div>`, AK = [[true, 'Açık'], [false, 'Kapalı']];
    const ciz = () => {
      const y = $('perde').scrollTop;
      pano(`<div class="baslik"><h1>Ayarlar</h1><button class="yan" id="pGeri">Geri</button></div><h2>Sürüş</h2><label class="kaydir">Dönüş hassasiyeti <input type="range" id="aHassas" min=".5" max="1.6" step=".1" value="${T.hassas}"><b id="aHassasY"></b></label>
        ${dokunmatik ? sec('Yön kontrolü', 'yon', [['tus', 'Sol, sağ tuşu'], ['direksiyon', 'Direksiyon']]) + sec('Tuş boyutu', 'boy', [[.85, 'Küçük'], [1, 'Orta'], [1.2, 'Büyük']]) : ''}${sec('Şeritte tutma yardımı', 'serit', AK, 'Düz yolda, sen dönmüyorken minibüsü şeridin ortasında tutar.')}${sec('Öndeki tehlike uyarısı', 'uyari', AK)}
        ${G.titreVar ? sec('Titreşim', 'titre', AK) : ''}${sec('Kamera', 'kamera', A.kamera.map((k, i) => [i, k.ad]))}${sec('Grafik', 'kalite', [[-1, 'Otomatik'], [0, 'Düşük'], [1, 'Orta'], [2, 'Yüksek']], 'Oyun takılırsa görüntü netliği kendiliğinden biraz kısılır.' + (KD.hz ? ` Son ölçüm: saniyede ${Math.round(KD.hz)} kare, netlik %${Math.round(KD.kat * 100)}, işlemci ${KD.is.toFixed(1)} ms, ekran kartı ${KD.kart.replace(/[<>&]/g, '')}.` : ''))}${sec('Akıcılık', 'kare', [[60, 'En akıcı'], [30, 'Sabit 30']], 'Telefon ısınıyor ya da oyun dalgalanıyorsa Sabit 30 daha düzgün akar, pili de az yer.')}
        <h2>Ses</h2><div class="uclu"><button id="aSes" aria-pressed="${G.ses.acik}">Oyun sesi ${G.ses.acik ? 'açık' : 'kapalı'}</button></div><label class="kaydir">Radyo sesi <input type="range" id="aRadyo" min="0" max="1" step=".05" value="${G.kayit.radyo.ses}"></label>
        <h2>Emeği geçenler</h2><p class="kunye">Araç modelleri (Sketchfab, CC BY 4.0: creativecommons.org/licenses/by/4.0, düzenlenerek kullanıldı): razor24: 2014 Fiat Ducato; BlueMesh: Renault Master Minibus 2005; Karol Miklas: (FREE) Żuk 3D model; Daniel Zhabotinsky: Modern Hatchback - Low Poly model, Generic sedan 2010 - Low poly model, Generic SUV - Low poly model, Light Commercial Truck ’07- Low poly model; Denis Petrushin: Renault Logan 2004; Arkady Gribachev: Old Car - VAZ 2107. İnsan modelleri ve hareketleri: Microsoft Rocketbox (MIT). Ağaç dokuları: ez-tree. Çizim: three.js.</p>`,
        { pGeri: geri, aSes: () => { eylem.KeyM(); ciz(); } }); $('perde').scrollTop = y;
      const yazi = () => $('aHassasY').textContent = `%${Math.round(T.hassas * 100)}`; yazi();
      $('aHassas').oninput = e => { T.hassas = +e.target.value; yazi(); G.tercihKaydet(); }; $('aRadyo').oninput = e => G.radyo.ses(+e.target.value);
      $('pano').querySelectorAll('[data-ayar]').forEach(b => b.onclick = () => {
        const k = b.dataset.ayar; T[k] = JSON.parse(b.dataset.v); G.tercihKaydet(); uygula();
        if (k === 'kamera') { bus.kamera = T.kamera; bus.kameraSifirla(); } if (k === 'titre') G.titre(60);
        if (k === 'kalite') { KD.oto = T.kalite < 0; KD.dustu = false; KD.uygula(T.kalite < 0 ? (dokunmatik ? 1 : 2) : T.kalite); } ciz();
      });
    }; $('perde').scrollTop = 0; ciz();
  }

  /* radyo ayarı: duraklatınca */
  const radyoHtml = () => `<h2>Radyo</h2><div class="kanallar">${G.radyo.KANAL.map((k, i) => `<button data-kanal="${i}" aria-pressed="${G.kayit.radyo.kanal === i}" ${k.benim && !G.radyo.benimSayi ? 'disabled' : ''}>${k.ad}<small>${k.benim ? (G.radyo.benimSayi ? G.radyo.benimSayi + ' şarkı' : 'şarkı ekle') : k.frek || '—'}</small></button>`).join('')}</div>
    <label class="kaydir">Radyo sesi <input type="range" id="rSes" min="0" max="1" step=".05" value="${G.kayit.radyo.ses}"></label><label class="yan dosya">Kendi şarkılarımı ekle<input type="file" id="rDosya" accept="audio/*" multiple></label>`;
  const radyoBagla = ciz => {
    $('pano').querySelectorAll('[data-kanal]').forEach(b => b.onclick = () => { G.radyo.ac(+b.dataset.kanal); ciz(); }); $('rSes').oninput = e => G.radyo.ses(+e.target.value);
    $('rDosya').onchange = async e => { await G.radyo.ekle([...e.target.files]); ciz(); };
  };
  function duraklat() {
    if (G.durum.mod !== 'oyun') return; G.durum.mod = 'dur'; $('hud').hidden = true; G.ses.dur(); G.yay('dur'); birak(); molaCiz();
  }
  function molaCiz() {
    if (G.gercek.acik) { const ciz = () => { pano(`<h1>Mola</h1><p>${G.gercek.ozet()}</p><button class="ana" id="pDevam">Devam et</button> <button class="yan" id="pYola">Yola koy</button> <button class="yan" id="pYon">${G.gercek.yon ? 'Gidiş yoluna geç' : 'Dönüş yoluna geç'}<small>${G.gercek.yon ? 'Kocamustafapaşa – Yusufpaşa' : 'Yusufpaşa – Kocamustafapaşa'}</small></button> <button class="yan" id="pBas">Baştan başla</button> <button class="yan" id="pAyar">Ayarlar</button> <button class="yan" id="pCik">Ana menü</button>${radyoHtml()}<h2>Tuşlar</h2><dl>${nasil}</dl><p class="kaynak">Harita: ${G.gercek.kaynak}</p>`, { pDevam: devam, pYola: () => { G.gercek.yolaKoy(); devam(); }, pYon: () => karart('Karşı yöne geçiliyor', () => { G.gercek.basa(1 - G.gercek.yon); devam(); }), pBas: () => { G.gercek.basa(G.gercek.yon); devam(); }, pAyar: ayarlar, pCik: () => karart('Şehre dönülüyor', () => G.gercek.cik()) }); radyoBagla(ciz); }; return ciz(); }
    const ciz = () => { pano(`<h1>Mola</h1><p>Gün durdu, yolcular bekliyor.</p><button class="ana" id="pDevam">Devam et</button> <button class="yan" id="pAyar">Ayarlar</button> <button class="yan" id="pBitir">Mesaiyi bitir</button> <button class="marketAc" id="pMarket">Market</button>${radyoHtml()}<h2>Tuşlar</h2><dl>${nasil}</dl>`, { pDevam: devam, pAyar: ayarlar, pMarket: () => market(molaCiz), pBitir: () => { G.ses.baslat(); G.yay('devam'); G.gunBitir(); } }); radyoBagla(ciz); }; ciz();
  }
  function devam() { $('perde').hidden = true; $('hud').hidden = false; G.durum.mod = 'oyun'; G.ses.baslat(); G.yay('devam'); if (dokunmatik) G.tamEkran(); }
  G.anaMenu = () => {
    $('hud').hidden = true; $('altyazi').hidden = true; const k = G.kayit, eski = k.gun > 1;
    pano(`<h1>Müsait Bir Yerde</h1><p>Sabah otoparktan çık, hattında yolcu taşı. Akşam minibüsü yıkamaya çek, çayını iç, hesabını gör, ertesi güne hazırlan.</p>${eski ? `<p><b>${G.tip().ad}</b>, ${Math.floor(k.arac.km).toLocaleString('tr-TR')} km. Kasada <b>${tl(k.para)}</b>.${k.borc ? ' ' + G.para.borcYazi() + '.' : ''}</p>` : ''}<dl>${nasil}</dl>
      <button class="ana" id="pBasla">${eski ? k.gun + '. güne başla' : 'Kontağı çevir'}</button> <button class="yan" id="pAyar">Ayarlar</button> <button class="marketAc" id="pMarket">Market</button> <button class="yan" id="pGercek">Gerçek hat (deneme)<small>Kocamustafapaşa – Yusufpaşa</small></button> ${eski ? '<button class="yan" id="pYeni">Baştan başla</button>' : ''}`,
      { pBasla: basla, pGercek: gercekHat, pAyar: ayarlar, pMarket: () => market(G.anaMenu), ...(eski && { pYeni: e => { if (e.target.dataset.emin) { G.sifirla(); G.bus.modelKur(); G.anaMenu(); } else { e.target.dataset.emin = 1; e.target.textContent = G.market.aldi() ? 'Satın aldığın para da silinsin mi?' : 'Kayıt silinsin mi?'; } } }) });
  };

  /* gerçek hat: haritadan kurulan bölüm (gercek.js) */
  const gercekHat = async () => {
    G.ses.baslat(); if (dokunmatik) G.tamEkran(); pano('<h1>Gerçek hat</h1><p>Kocamustafapaşa – Yusufpaşa kuruluyor…</p><div class="yukleme"><i></i></div><p class="kaynak">Harita: © OpenStreetMap katkıcıları, Overture Maps</p>', {});
    try { await G.gercek.gir(o => { const e = $('pano').querySelector('.yukleme i'); if (e) e.style.width = o * 100 + '%'; }); $('perde').hidden = true; $('hud').hidden = false; $('sesler').replaceChildren(); G.durum.mod = 'oyun'; }
    catch (e) { console.error(e); G.gercek.cik(); $('pano').querySelector('p').textContent = 'Gerçek hat açılamadı. Ana menüden bir daha dene.'; }
  };
  G.on('gercekVaris', d => { G.durum.mod = 'dur'; $('hud').hidden = true; birak(); G.yay('dur'); G.ses.zil(); pano(`<h1>${d.yer}</h1><p>${d.m}</p><button class="ana" id="pDon">${d.sonra}</button> <button class="yan" id="pCik">Ana menü</button><p class="kaynak">Harita: ${G.gercek.kaynak}</p>`, { pDon: () => karart('Karşı yöne geçiliyor', () => { G.gercek.basa(1 - G.gercek.yon); devam(); }), pCik: () => karart('Şehre dönülüyor', () => G.gercek.cik()) }); });

  /* market: gerçek parayla oyun parası (market.js) */
  let marketAcik = null;
  function market(geri) {
    const M = G.market, ciz = () => {
      const u = M.urunler;
      pano(`<div class="baslik"><h1>Market</h1><button class="yan" id="pGeri">Geri</button></div><p>Kasada <b>${tl(G.kasa())}</b> oyun parası var. Oyunun tamamı para vermeden de oynanır.</p>
        ${u.length && M.durum ? `<p class="not" role="status"><b>${M.durum}</b></p>` : M.deneme ? '<p class="not"><b>Deneme sürümü:</b> gerçek para çekilmez, paket hemen kasaya eklenir. Yazan fiyatlar örnektir.</p>' : ''}
        ${u.length ? `<div class="paketler">${u.map((p, i) => `<button data-paket="${i}" ${M.mesgul ? 'disabled' : ''}><b>${tl(p.para)}</b><small><strong>${p.ad}</strong><br>${p.not}</small><span>${M.deneme ? 'Dene ' : ''}${p.fiyat}</span></button>`).join('')}</div>` : `<p class="not">${M.durum || 'Mağazaya bağlanılıyor…'}</p>${M.durum ? '<button class="yan" id="pTekrar">Tekrar dene</button>' : ''}`}
        ${M.deneme ? '' : '<p>Ödemeyi Google Play alır. 18 yaşından küçüksen önce ailene sor. Alınan oyun parası gerçek paraya çevrilemez.</p>'}`, { pGeri: () => { marketAcik = null; geri(); }, ...(!u.length && M.durum && { pTekrar: () => M.baglan() }) });
      $('pano').querySelectorAll('[data-paket]').forEach(b => b.onclick = () => M.al(u[+b.dataset.paket].id));
    };
    M.durum = ''; marketAcik = ciz; if (!M.urunler.length) M.baglan(); ciz();
  }
  G.on('market', () => marketAcik?.());
  /* Android geri tuşu: oyunda durdurur, menülerde bir geri gider */
  G.geriTus = () => {
    if (G.durum.mod === 'oyun') return duraklat(); const b = $('pGeri'); if (b && !$('perde').hidden) return b.click();
    if (G.durum.mod === 'dur') return devam(); if (G.durum.mod === 'menu') window.Capacitor?.Plugins?.App?.exitApp?.();
  };
  window.Capacitor?.Plugins?.App?.addListener?.('backButton', G.geriTus);

  /* akşam: solda pano, sağda yıkama ve çay masası */
  let rapor, sekme = 'hesap', icti = '';
  const SEKME = [['hesap', 'Hesap'], ['sofor', 'Şoför'], ['sanayi', 'Sanayi'], ['modifiye', 'Modifiye'], ['galeri', 'Galeri'], ['sus', 'Atölye']];
  const satir = (ad, v) => v ? `<div><span>${ad}</span><b>${tl(v)}</b></div>` : '';
  const dukkan = L => `<div class="dukkan">${Object.entries(L).map(([k, g]) => { const d = G.kayit, sv = d.seviye[k], f = g.fiyat[sv]; return `<div><span><b>${g.ad}</b>${g.fiyat.length > 1 ? ` ${sv}/${g.fiyat.length}` : ''}<small>${g.aciklama}</small></span><button data-al="${k}" ${f && d.para >= f ? '' : 'disabled'}>${f ? tl(f) : 'Tamam'}</button></div>`; }).join('')}</div>`;
  const IC = {
    hesap() {
      const r = rapor, d = G.kayit;
      return `<div class="fis"><div><span>Hasılat (${r.tasinan} yolcu)</span><b>${tl(r.hasilat)}</b></div>${satir('Görev ödülü', r.gorev)}${satir('Yakıt', -r.yakit)}${satir('Arıza ve tamir', -r.tamir)}${satir('Cezalar', -r.ceza)}${satir('Kaporta', -r.hasar)}${satir('Yemek', -r.yemek)}${satir('Yıkama', -r.yikama)}<div class="top"><span>${r.gece ? 'Gecenin' : 'Günün'} kârı</span><span>${tl(r.kar)}</span></div>${r.borc ? satir(r.borc.ad, -r.borc.tutar) : ''}</div>
        <p>${r.rekor && r.gun > 1 ? 'Yeni kâr rekoru! ' : ''}${r.gorevOk ? '' : `Görev olmadı: ${r.gorevAd}. `}${r.borc?.mesaj ? `<b>${r.borc.mesaj}</b> ` : ''}Memnuniyet ${Math.round(d.memnuniyet)}. Yarınki hat: ${D.hatlar[(d.gun - 1) % D.hatlar.length].ad}. <b>${yarin()}</b></p>
        <h2>Ne içersin?</h2><div class="uclu">${A.icecekler.map((c, i) => `<button data-ic="${i}" aria-pressed="${icti === c.ad}">${c.ad}<small>${c.fiyat ? tl(c.fiyat) : 'ikram'}</small></button>`).join('')}</div>`;
    },
    sofor() {
      const P = G.sofor, s = P.seviye(), d = G.kayit, p = P.puan();
      return `<div class="cubuk"><span>Enerji ${Math.round(d.enerji)}</span><i><i style="width:${d.enerji}%"></i></i></div><div class="uclu dortlu">${A.sofor.yemek.slice(0, 3).map((y, i) => `<button data-ye="${i}" ${d.enerji < P.tavan() - 1 && d.para >= P.fiyat(y) ? '' : 'disabled'}>${y.ad}<small>${tl(P.fiyat(y))}, +${y.enerji}</small></button>`).join('')}</div>
        <div class="cubuk xp"><span>Şoförlük ${s.sv}. seviye</span><i><i style="width:${s.x / s.gerek * 100}%"></i></i></div><p>${p > 0 ? `<b>${p} beceri seçebilirsin.</b>` : `Yeni beceri için ${s.gerek - s.x} tecrübe daha gerek.`}</p>
        <div class="dukkan">${Object.entries(A.sofor.beceri).map(([k, b]) => { const n = P.b(k), f = b.fiyat[n]; return `<div><span><b>${b.ad}</b> ${n}/${b.fiyat.length}<small>${b.aciklama}</small></span><button data-beceri="${k}" ${f && p > 0 && d.para >= f ? '' : 'disabled'}>${f ? tl(f) : 'Tamam'}</button></div>`; }).join('')}</div>`;
    },
    sanayi() {
      const d = G.kayit, B = G.bakim, y = B.yipranma(), bt = B.bakimTutar();
      return `<p>${G.tip().ad}: ${Math.floor(d.arac.km).toLocaleString('tr-TR')} km. Bakım durumu: ${y < .35 ? 'iyi' : y < .75 ? 'zamanı yaklaşıyor' : 'geçti, arıza riski yüksek'}.</p><div class="dukkan"><div><span><b>Bakım</b><small>Yağ, filtre, kayış. Arızayı seyrekleştirir</small></span><button data-bakim ${y > .1 && d.para >= bt ? '' : 'disabled'}>${y > .1 ? tl(bt) : 'Yeni yapıldı'}</button></div></div>${dukkan(A.gelistirme)}`;
    },
    modifiye() {
      const d = G.kayit;
      return `<p>${yarin()}</p><h2>Lastik</h2><div class="dukkan">${Object.entries(A.lastik).map(([k, l]) => { const s = d.lastikler.includes(k), t = d.lastik === k; return `<div><span><b>${l.ad}</b><small>${l.aciklama}</small></span><button data-lastik="${k}" ${t || (!s && d.para < l.fiyat) ? 'disabled' : ''}>${t ? 'Takılı' : s ? 'Tak' : tl(l.fiyat)}</button></div>`; }).join('')}</div><h2>Parçalar</h2>${dukkan(A.modifiye)}`;
    },
    galeri() {
      const d = G.kayit, t = A.araclar[tip], sahibi = d.arac.tip === tip, P = G.para;
      return `<div class="uclu">${['orta', 'luks'].map(k => `<button data-tip="${k}" aria-pressed="${tip === k}">${A.araclar[k].ad}<small>${A.araclar[k].sinif}</small></button>`).join('')}</div><h2>${t.ad}: ${tl(t.fiyat)}</h2><p>${t.not}. ${t.koltuk} kişilik, yolcu ücreti ${tl(t.ucret)}. Seninki ${G.tip().koltuk} kişilik, ${tl(G.tip().ucret)}.</p>${d.borc ? `<p><b>${P.borcYazi()}</b></p>` : ''}${sahibi ? '<p><b>Bu minibüs senin, hayrını gör.</b></p>' : `<div class="dukkan">${[['pesin', 'Peşin'], ['kredi', 'Banka kredisi'], ['senet', 'Senetle']].map(([k, ad]) => { const q = P.teklif(tip, k); return `<div><span><b>${ad}</b><small>${q.yazi || ''}${q.hata ? `${q.yazi ? '. ' : ''}<em>${q.hata}</em>` : ''}</small></span><button data-oku="${k}" ${q.hata ? 'disabled' : ''}>${emin === tip + k ? 'Emin misin?' : k === 'pesin' ? tl(q.ode || 0) : k === 'kredi' ? 'Başvur' : 'İmzala'}</button></div>`; }).join('')}</div>`}`;
    },
    /* atölye: parçaya dokununca minibüsün üstünde denenir; para ancak "Al ve tak" ile gider */
    sus() {
      const d = G.kayit, W = G.atolye, y = W.yildiz(), son = W.BASAMAK[y], dn = W.deneme;
      const secenek = (a, s) => s.sec.map(([ad, r], i) => {
        const var_ = W.sahip(a, i), b = W.bilgi(a, i), basili = dn?.a === a ? dn.i === i : d.sus[a] === i, takili = d.sus[a] === i, renkli = typeof r === 'number' && (r > 9 || a === 'neon' && r > 0), alt_ = takili ? 'takılı' : var_ ? 'var' : b.set ? 'set hediyesi' : tl(b.fiyat);
        if (a === 'yazi') return `<button data-sus="${a}" data-i="${i}" aria-pressed="${basili}">${ad}</button>`;
        const c = renkli ? '#' + r.toString(16).padStart(6, '0') : Array.isArray(r) ? `linear-gradient(135deg,#${r[0].toString(16).padStart(6, '0')} 62%,#${r[1].toString(16).padStart(6, '0')} 63%)` : typeof r === 'string' && r[0] === '#' ? r : r === -1 && i || r === -2 ? 'linear-gradient(90deg,#ff3a3a,#ffc02e,#3ad05a,#2a8cff,#b04aff)' : a === 'kaplama' && r ? `url(${D.arac.kaplamaKucuk(r)}) center/cover` : '';
        return `<button data-sus="${a}" data-i="${i}" aria-pressed="${basili}" class="${c ? 'resimli' : ''}">${c ? `<i style="background:${c}"></i>` : ''}<span>${ad}<small>${b.erken && !var_ ? b.sv + '. sv, ' : ''}${alt_}</small></span></button>`;
      }).join('');
      const grup = Object.entries(A.sus).filter(q => q[1].grup === atGrup).map(([a, s]) => `<h2>${s.ad}${a === 'yazi' ? ` <small>${tl(150)}</small>` : ''}</h2><div class="${a === 'yazi' ? 'yazilar' : 'parcalar'}">${secenek(a, s)}</div>`).join('');
      const ozel = atGrup !== 'yazi' ? '' : `<h2>Kendi yazın <small>${d.sahip.includes('yaziOzel') ? 'ücretsiz değiştir' : tl(A.ozelYazi.fiyat) + ', sonra değiştirmek ücretsiz'}</small></h2><div class="kendi"><input id="yzKutu" maxlength="${A.ozelYazi.uzunluk}" value="${(yzMetin || d.yazim).replace(/[&"<]/g, c => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;' })[c])}" placeholder="En çok ${A.ozelYazi.uzunluk} harf" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" aria-label="Arka yazı"><button id="yzTak">${d.sahip.includes('yaziOzel') ? 'Yazdır' : 'Al ve yazdır'}</button></div><p id="yzNot" class="not" role="status">${yzNot}</p>`;
      const set = atGrup !== 'kaplama' ? '' : `<h2>Usta işi setler</h2><p>Altı parçayı tamamla, özel kaplama hediye gelsin.</p><div class="setler">${Object.entries(A.setler).map(([k, q]) => { const r = W.set(k); return `<div><b>${q.ad}</b> ${r.var_}/${r.top}<span class="cubukcuk"><i style="width:${r.var_ / r.top * 100}%"></i></span><small>${r.bitti ? `Tamamlandı: ${q.hediye} senin` : 'Eksik: ' + r.eksik.map(([a, i]) => `${A.sus[a].ad} (${A.sus[a].sec[i][0]})`).join(', ')}</small></div>`; }).join('')}</div>`;
      return `<div class="gosteris"><span class="yildiz" aria-label="Gösteriş ${y} yıldız">${'★'.repeat(y)}<i>${'★'.repeat(5 - y)}</i></span><small>${y ? `Bahşiş ihtimali +%${Math.round(y * 3.5)}. ` : ''}${son ? `Sonraki yıldıza ${tl(son - W.deger())} parça` : 'Şehrin en gösterişli minibüsü!'}</small></div>
        ${W.yeniSet ? `<p class="not iyi" role="status"><b>${A.setler[W.yeniSet].ad} seti tamam!</b> ${A.setler[W.yeniSet].hediye} kaplaması hediyen, Kaplama bölümünden tak.</p>` : ''}
        <div class="gruplar" role="tablist">${A.susGrup.map(([k, ad]) => `<button role="tab" data-grup="${k}" aria-selected="${atGrup === k}">${ad}</button>`).join('')}</div>${ozel}${grup}${set}`;
    }
  };
  let tip = 'orta', emin = '', atGrup = 'boya', yzMetin = '', yzNot = ''; const BAK = { boya: 'on', kaplama: 'yan', jant: 'teker', dis: 'on', isik: 'on', ic: 'ic', yazi: 'yazi' }, BAKSUS = { spoyler: 'arka', bagaj: 'arka', led: 'yan', neon: 'yan', jantM: 'teker', yaziR: 'yazi' };
  // bakış düğmeleri ve denenen parçanın satın alma çubuğu: minibüsün göründüğü tarafta durur
  const cubukCiz = () => { const h = denemeCubugu(); $('atCubuk').innerHTML = h; $('oyun').classList.toggle('atolyede', !!h); };
  const denemeCubugu = () => {
    const W = G.atolye, q = W.deneme; if (sekme !== 'sus') return ''; const bak = `<div class="bakis" role="group" aria-label="Bakış">${[['on', 'Ön'], ['yan', 'Yan'], ['arka', 'Arka'], ['ic', 'İç']].map(([k, ad]) => `<button data-bak="${k}" aria-pressed="${G.aksam.bakis === k || k === 'arka' && G.aksam.bakis === 'yazi' || k === 'yan' && G.aksam.bakis === 'teker'}">${ad}</button>`).join('')}</div>`; if (q?.i < 0) return `${bak}<div class="al"><span><b>${q.metin}</b><small>deneniyor</small></span></div>`; if (!q) return bak;
    const s = A.sus[q.a], b = W.bilgi(q.a, q.i), yet = G.kayit.para >= b.fiyat; if (b.set) return `${bak}<div class="al"><span><b>${s.sec[q.i][0]}</b><small>${A.setler[b.set].ad} setini tamamlayınca hediye</small></span><button id="atVaz" class="vaz">Vazgeç</button></div>`;
    return `${bak}<div class="al"><span><b>${s.sec[q.i][0]}</b><small>${b.erken ? `${b.sv}. seviyede daha ucuz (${tl(s.sec[q.i][2])})` : 'deneniyor'}</small></span><button id="atVaz" class="vaz">Vazgeç</button>${yet ? `<button id="atAl">Al ve tak: ${tl(b.fiyat)}</button>` : `<button id="atPara">${tl(b.fiyat - G.kayit.para)} eksik, Market</button>`}</div>`;
  };
  function aksamCiz() {
    const y = $('perde').scrollTop, d = G.kayit;
    pano(`<div class="baslik"><h1>${rapor.gun}. ${rapor.gece ? 'gece' : 'gün'} bitti</h1><div class="kasaMarket"><b>Kasa ${tl(d.para)}</b><button id="pMarket" aria-label="Market: oyun parası al">Market</button></div></div><div class="sekmeler" role="tablist">${SEKME.map(([k, ad]) => `<button role="tab" data-sekme="${k}" aria-selected="${sekme === k}">${ad}</button>`).join('')}</div><div class="ic">${IC[sekme]()}</div>
      <div class="altta"><button class="ana" id="pUyu">Eve git, uyu<small>${d.gun}. güne geç</small></button>${rapor.gece ? '' : `<button class="yan" id="pCalis">Gece vardiyası<small>${G.sofor.geceOlur() ? 'ücret 1,5 kat, yollar tenha' : `${A.vardiya.gece.enerji} enerji ister, yemek ye`}</small></button>`}<button class="yan" id="pCik">Kaydet<br>ve çık</button></div>`, { pUyu: () => uyu(), pCik: () => uyu(true), pMarket: () => market(aksamCiz), ...(rapor.gece ? {} : { pCalis: calis }) });
    $('perde').className = 'aksam' + (sekme === 'sus' ? ' atolyede' : ''); $('perde').scrollTop = y; cubukCiz();
    const hep = (s, f) => [...$('pano').querySelectorAll(s), ...$('atCubuk').querySelectorAll(s)].forEach(b => b.onclick = () => { f(b.dataset, b); aksamCiz(); });
    hep('[data-sekme]', q => { sekme = q.sekme; emin = yzNot = yzMetin = ''; G.atolye.yeniSet = ''; G.atolye.birak(); G.aksam.sekme(sekme); y0(); });
    hep('[data-ic]', q => { if (G.aksam.iste(+q.ic)) icti = A.icecekler[q.ic].ad; });
    hep('[data-ye]', q => { G.sofor.ye(+q.ye); });
    hep('[data-beceri]', q => { if (G.sofor.ogren(q.beceri)) G.ses.para(); });
    hep('[data-bakim]', () => { G.bakim.bakimYap(); G.ses.bir('tamir', .5); });
    hep('[data-al]', q => { const k = q.al, f = (A.modifiye[k] || A.gelistirme[k]).fiyat[d.seviye[k]]; if (f && d.para >= f) { d.para -= f; d.seviye[k]++; G.kaydet(); G.ses.para(); if (A.modifiye[k]) { G.aksam.bakis = k === 'turbo' ? 'arka' : 'on'; bus.modelKur(); } } });
    hep('[data-lastik]', q => { const l = q.lastik, f = A.lastik[l].fiyat; if (!d.lastikler.includes(l)) { if (d.para < f) return; d.para -= f; d.lastikler.push(l); G.ses.para(); } d.lastik = l; G.kaydet(); G.aksam.bakis = 'teker'; G.ses.bir('tamir', .5); bus.modelKur(); });
    hep('[data-tip]', q => { tip = q.tip; emin = ''; G.aksam.sec(tip); });
    hep('[data-oku]', q => { if (emin !== tip + q.oku) { emin = tip + q.oku; return; } emin = ''; if (G.para.al(tip, q.oku)) { G.ses.para(); G.aksam.soyle(q.oku === 'kredi' ? 'banka.onay' : 'galeri.hayirli'); } });
    if (sekme === 'sus') {
      const W = G.atolye, ciz = f => { f(); aksamCiz(); };
      hep('[data-grup]', q => { atGrup = q.grup; yzNot = yzMetin = ''; W.birak(); W.yeniSet = ''; G.aksam.bakis = BAK[atGrup]; y0(); });
      hep('[data-bak]', q => { G.aksam.bakis = q.bak; });
      hep('[data-sus]', q => { const a = q.sus, i = +q.i; G.aksam.bakis = BAKSUS[a] || BAK[A.sus[a].grup]; if (W.sahip(a, i)) { W.tak(a, i); G.ses.bir('tamir', .3); } else W.dene(a, i); });
      const al = $('atAl'), vaz = $('atVaz'), para = $('atPara'); if (al) al.onclick = () => ciz(() => { const q = W.deneme; if (W.tak(q.a, q.i)) G.ses.bir('tamir', .5); }); if (vaz) vaz.onclick = () => ciz(W.birak); if (para) para.onclick = () => { W.birak(); market(aksamCiz); };
      const ku = $('yzKutu'); if (ku) {      // yazdıkça minibüsün arkasında görünür
        let sr = 0; const not = r => { $('yzNot').textContent = yzNot = r.hata || ''; }; ku.oninput = () => { yzMetin = ku.value; clearTimeout(sr); sr = setTimeout(() => { const r = W.yaziDenetle(yzMetin); not(yzMetin ? r : {}); G.aksam.bakis = 'yazi'; W.deneme = r.metin ? { a: 'yazi', i: -1, metin: r.metin } : null; bus.modelKur(); cubukCiz(); }, 260); };
        ku.onkeydown = e => { if (e.key === 'Enter') { ku.blur(); } }; $('yzTak').onclick = () => { clearTimeout(sr); const r = W.yaziYaz(ku.value); if (r.hata) return not(r); yzMetin = ''; yzNot = 'Yazıldı, hayırlı olsun!'; G.aksam.bakis = 'yazi'; G.ses.bir('tamir', .5); aksamCiz(); };
      }
    }
  }
  const y0 = () => { $('perde').scrollTop = 0; };
  G.on('aksam', r => { rapor = r; sekme = 'hesap'; icti = emin = yzNot = yzMetin = ''; atGrup = 'boya'; G.atolye.yeniSet = ''; $('hud').hidden = true; $('yardim').hidden = true; $('perde').hidden = true; G.ses.baslat(); setTimeout(() => { if (G.durum.mod === 'aksam') aksamCiz(); }, G.testte ? 0 : 3300); });
  const kilitle = () => { $('perde').classList.remove('atolyede'); $('oyun').classList.remove('atolyede'); $('pano').querySelectorAll('button').forEach(b => b.disabled = true); };
  // eve git: uyur, sabah yeni gün otoparkta başlar. cik: kaydeder, uygulamayı kapatır (tarayıcıda ana menüye döner)
  function uyu(cik = false) {
    G.atolye.birak(); kilitle(); G.sofor.uyu(); const s = G.aksam.veda();
    setTimeout(() => karart(cik ? 'Kaydedildi. İyi geceler kaptan!' : `Eve gittin, uyudun. Günaydın kaptan, ${G.kayit.gun}. gün!`, () => {
      if (!cik) return basla(); G.ses.dur(); G.yay('dur'); G.gunHazirla(); G.durum.mod = 'menu'; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); G.anaMenu(); window.Capacitor?.Plugins?.App?.exitApp?.();
    }), G.testte ? 0 : s * 1000 - 300);
  }
  // gece vardiyası: aynı günün devamı, 21:00-03:00. Bitince uyunur, sabah yeni gün başlar
  function calis() {
    G.atolye.birak();
    if (!G.sofor.geceOlur()) { sekme = 'sofor'; G.aksam.sekme(sekme); aksamCiz(); y0(); return; } kilitle(); karart(`${rapor.gun}. gün, gece vardiyası`, () => basla(true));
  }
}
