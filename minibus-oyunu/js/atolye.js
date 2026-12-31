/* Atölye: minibüsün görsel modifiyesi. Kaplama resimleri, jant modelleri, dış ve iç parçalar, setler, arka yazı denetimi.
   Seçenekler ve fiyatlar ayarlar.js (sus, setler); boyanın gölgelendiricisi araclar.js; ekran arayuz.js. Yerel eksen: +z ön, -x kapı tarafı. */
{
  const D = G.dunya, { T } = D, R = D.arac, A = G.ayar, PI = Math.PI, K = () => G.kayit;

  /* --- kaplama resimleri ---
     Tek tuval 1024x1536: üstte yan yüz (sol arka, sağ ön; 5,8 m x 2,5 m), ortada arka yüz ve tavan, altta ön yüz ve kaput (tavan ve kaputta yukarısı ön). */
  const renk = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
  const rasgele = t => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };      // her açılışta aynı desen
  const CIZ = {
    dama(x, yuz) {      // sarı siyah kare kuşak
      if (yuz === 'tavan') { x.fillStyle = '#e9a90f'; x.fillRect(200, 0, 112, 512); return; } const w = yuz === 'yan' ? 1024 : 512, a = yuz === 'yan' ? 26 : 32, y = 262;
      x.fillStyle = '#14161a'; x.fillRect(0, y - 7, w, 74); x.fillStyle = '#f2b416'; x.fillRect(0, y, w, 60); x.fillStyle = '#14161a'; for (let i = 0; i < w / a; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) x.fillRect(i * a, y + k * 30, a, 30);
      x.fillStyle = '#f7f2e2'; x.fillRect(0, y - 13, w, 6); x.fillRect(0, y + 67, w, 6);
    },
    spor(x, yuz) {      // öne yatık çift şerit
      const c = ['#d3261a', '#f4f3ee', '#14161a'];
      if (yuz === 'tavan') { [[150, 74, 0], [236, 20, 1], [288, 74, 0]].forEach(([X, w, k]) => { x.fillStyle = c[k]; x.fillRect(X, 0, w, 512); }); return; }
      if (yuz === 'on') { [[150, 74, 0], [236, 20, 1], [288, 74, 0]].forEach(([X, w, k]) => { x.fillStyle = c[k]; x.fillRect(X, 0, w, 512); }); return; }
      for (const [X, w, k] of [[250, 150, 0], [415, 40, 1], [470, 60, 0], [545, 18, 1]]) { x.fillStyle = c[k]; x.beginPath(); x.moveTo(X + 190, 0); x.lineTo(X + 190 + w, 0); x.lineTo(X + w - 60, 512); x.lineTo(X - 60, 512); x.fill(); }
      x.fillStyle = c[2]; x.fillRect(0, 402, 1024, 16); x.fillStyle = c[0]; x.fillRect(0, 422, 1024, 8);
    },
    kilim(x, yuz) {
      const w = yuz === 'yan' ? 1024 : 512; if (yuz === 'tavan') { x.fillStyle = '#7c1d18'; for (const X of [70, 412]) x.fillRect(X, 0, 30, 512); return; } const y = 238, h = 132, R_ = ['#8c1f1a', '#e8d9b0', '#1d2a45', '#c9791f'];
      x.fillStyle = R_[2]; x.fillRect(0, y - 14, w, h + 28); x.fillStyle = R_[1]; x.fillRect(0, y - 8, w, 4); x.fillRect(0, y + h + 4, w, 4); x.fillStyle = R_[0]; x.fillRect(0, y, w, h);
      const elmas = (X, r, c) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k < 4; k++) { } const n = 6; x.moveTo(X, y + h / 2 - r); for (let k = 0; k < n; k++) { x.lineTo(X + (k + 1) * r / n, y + h / 2 - r + k * r / n); x.lineTo(X + (k + 1) * r / n, y + h / 2 - r + (k + 1) * r / n); } for (let k = 0; k < n; k++) { x.lineTo(X + r - k * r / n, y + h / 2 + (k + 1) * r / n); x.lineTo(X + r - (k + 1) * r / n, y + h / 2 + (k + 1) * r / n); } for (let k = 0; k < n; k++) { x.lineTo(X - (k + 1) * r / n, y + h / 2 + r - k * r / n); x.lineTo(X - (k + 1) * r / n, y + h / 2 + r - (k + 1) * r / n); } for (let k = 0; k < n; k++) { x.lineTo(X - r + k * r / n, y + h / 2 - (k + 1) * r / n); x.lineTo(X - r + (k + 1) * r / n, y + h / 2 - (k + 1) * r / n); } x.fill(); };
      for (let X = 64; X < w; X += 128) { elmas(X, 60, R_[1]); elmas(X, 48, R_[2]); elmas(X, 34, R_[3]); elmas(X, 20, R_[1]); elmas(X, 9, R_[0]); for (const s of [0, 1]) { x.fillStyle = R_[3]; x.beginPath(); x.moveTo(X + 40, y + s * h); x.lineTo(X + 88, y + s * h); x.lineTo(X + 64, y + s * h + (s ? -26 : 26)); x.fill(); } }
    },
    sahil(x, yuz) {      // gün batımı, dalga, palmiye
      const w = yuz === 'yan' ? 1024 : 512, g = x.createLinearGradient(0, 0, 0, 512); [[0, '#2a2f6b'], [.3, '#8a3f7d'], [.52, '#ee6a4a'], [.7, '#ffc05a'], [.71, '#1b7f95'], [1, '#0b3c5a']].forEach(q => g.addColorStop(...q)); if (yuz === 'tavan') { x.fillStyle = '#2a2f6b'; x.fillRect(0, 0, 512, 512); return; }
      x.fillStyle = g; x.fillRect(0, 0, w, 512); const X = yuz === 'yan' ? 610 : 256; const s = x.createRadialGradient(X, 330, 10, X, 330, 150); s.addColorStop(0, '#fff6d0'); s.addColorStop(.42, '#ffe08a'); s.addColorStop(.46, '#ffb54a80'); s.addColorStop(1, '#ffb54a00'); x.fillStyle = s; x.fillRect(0, 150, w, 212);
      for (let k = 0; k < 6; k++) { x.strokeStyle = ['#5fd0d8', '#ffffffb0', '#3aa6b8'][k % 3]; x.lineWidth = 5 - k * .5; x.beginPath(); for (let u = 0; u <= w; u += 6) x[u ? 'lineTo' : 'moveTo'](u, 378 + k * 23 + Math.sin(u / (26 + k * 7) + k * 2) * (5 + k)); x.stroke(); }
      const palm = (X, y, b, yon) => { x.strokeStyle = '#1a1420'; x.lineCap = 'round'; x.lineWidth = 9 * b; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + 12 * b * yon, y - 90 * b, X + 44 * b * yon, y - 165 * b); x.stroke(); for (let k = 0; k < 8; k++) { const a = -PI * 1.12 + k * PI * 1.24 / 7, cx = X + 44 * b * yon, cy = y - 165 * b; x.fillStyle = '#1a1420'; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a) * 52 * b, cy + Math.sin(a) * 52 * b - 18 * b, cx + Math.cos(a) * 92 * b, cy + Math.sin(a) * 58 * b + 28 * b); x.quadraticCurveTo(cx + Math.cos(a) * 50 * b, cy + Math.sin(a) * 40 * b + 4 * b, cx, cy); x.fill(); } };
      if (yuz === 'yan') { palm(150, 470, 1.25, 1); palm(300, 455, .85, -1); palm(905, 465, 1, -1); x.fillStyle = '#1a1420'; x.beginPath(); x.ellipse(220, 492, 190, 34, 0, 0, 7); x.fill(); } else palm(90, 480, 1, 1);
    },
    alev(x, yuz) {      // önden arkaya yalayan alev
      if (yuz === 'tavan') return; const w = yuz === 'yan' ? 1024 : 512, dil = (T0, c, ol) => { x.fillStyle = c; x.beginPath(); if (yuz === 'yan') { x.moveTo(1024, 512); x.lineTo(1024, 190 + ol * 40); T0.forEach(([u, y, uc, yc], i) => { const [pu, py] = i ? T0[i - 1] : [1024, 190 + ol * 40]; x.bezierCurveTo(pu - 50, py - 26, uc + 110 - ol * 40, yc - 18, uc + ol * 70, yc); x.bezierCurveTo(uc + 100, yc + 16, u + 90, y - 26, u + ol * 30, y); }); x.lineTo(120 + ol * 170, 512); } else { x.moveTo(0, 512); for (let k = 0; k <= 6; k++) { const X = k * 85.4; x.quadraticCurveTo(X - 52, 330 + ol * 50, X - 30 + (k % 2) * 14, 190 + ol * 60 + (k % 3) * 44); x.quadraticCurveTo(X - 8, 380 + ol * 30, X, 420 + ol * 14); } x.lineTo(512, 512); } x.fill(); };
      if (yuz === 'kaput') { x.translate(0, 512); x.scale(1, -1); } const T0 = [[760, 250, 520, 176], [700, 318, 330, 268], [600, 372, 170, 318], [470, 418, 60, 392], [330, 460, 20, 452]]; dil(T0, '#120a08', -.12); dil(T0, '#c4200f', 0); dil(T0, '#ee5a14', .5); dil(T0, '#ff8c1e', 1.15); dil(T0, '#ffbe34', 2.1);
    },
    cini(x, yuz) {      // İznik esintili karo
      const w = yuz === 'yan' ? 1024 : 512; if (yuz === 'tavan') { x.fillStyle = '#12407e'; x.fillRect(0, 0, 512, 512); return; } const N = 86, y0 = 254;
      for (let a = 0; a < w / N + 1; a++) for (let b = 0; b < 3; b++) { const X = a * N, Y = y0 + b * N, m = N / 2; x.save(); x.translate(X + m, Y + m); x.fillStyle = '#f3f1e8'; x.fillRect(-m, -m, N, N);
        for (let k = 0; k < 4; k++) { x.save(); x.rotate(k * PI / 2); x.fillStyle = '#12407e'; x.beginPath(); x.moveTo(-m, -m); x.lineTo(-m + 26, -m); x.quadraticCurveTo(-m + 20, -m + 20, -m, -m + 26); x.fill(); x.fillStyle = '#1b8f96'; x.beginPath(); x.moveTo(0, -5); x.bezierCurveTo(16, -14, 15, -30, 0, -39); x.bezierCurveTo(-15, -30, -16, -14, 0, -5); x.fill(); x.fillStyle = '#c8321e'; x.beginPath(); x.ellipse(0, -25, 4.5, 9, 0, 0, 7); x.fill(); x.rotate(PI / 4); x.fillStyle = '#12407e'; x.beginPath(); x.ellipse(0, -27, 4.5, 15, 0, 0, 7); x.fill(); x.restore(); }
        x.fillStyle = '#c8321e'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); x.fillStyle = '#f3f1e8'; x.beginPath(); x.arc(0, 0, 3, 0, 7); x.fill(); x.strokeStyle = '#12407e55'; x.lineWidth = 1.5; x.strokeRect(-m, -m, N, N); x.restore(); }
      x.fillStyle = '#12407e'; x.fillRect(0, y0 - 16, w, 16); x.fillStyle = '#c9a03a'; x.fillRect(0, y0 - 20, w, 4); x.fillRect(0, y0 - 3, w, 3);
    },
    karbon(x, yuz) {
      const w = yuz === 'yan' ? 1024 : 512; for (let a = 0; a < w / 8; a++) for (let b = 0; b < 64; b++) { const k = (a + b) % 4 < 2, g = x.createLinearGradient(a * 8, b * 8, a * 8 + (k ? 8 : 0), b * 8 + (k ? 0 : 8)); g.addColorStop(0, '#0c0d0f'); g.addColorStop(.5, k ? '#33373b' : '#24272b'); g.addColorStop(1, '#0c0d0f'); x.fillStyle = g; x.fillRect(a * 8, b * 8, 8, 8); }
      x.fillStyle = '#d0241a'; if (yuz === 'yan') { x.fillRect(0, 262, 1024, 9); x.fillRect(0, 277, 1024, 3); } else if (yuz === 'tavan') { x.fillRect(120, 0, 10, 512); x.fillRect(382, 0, 10, 512); } else x.fillRect(0, 262, 512, 9);
    },
    gece(x, yuz) {      // ışıklı şehir silueti
      const w = yuz === 'yan' ? 1024 : 512, r = rasgele(77), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#070b1e'); g.addColorStop(.6, '#1c2458'); g.addColorStop(1, '#4a2a6a'); x.fillStyle = yuz === 'tavan' ? '#070b1e' : g; x.fillRect(0, 0, w, 512); x.fillStyle = '#fff'; for (let k = 0; k < (yuz === 'yan' ? 130 : 70); k++) { x.globalAlpha = .3 + r() * .7; const b = r() * 2 + .8; x.fillRect(r() * w, r() * (yuz === 'tavan' ? 512 : 260), b, b); } x.globalAlpha = 1; if (yuz === 'tavan') return;
      if (yuz === 'yan') { x.fillStyle = '#f7eec8'; x.beginPath(); x.arc(820, 78, 34, 0, 7); x.fill(); x.fillStyle = '#0a0f28'; x.beginPath(); x.arc(806, 70, 30, 0, 7); x.fill(); }
      for (const [c, y, al] of [['#141b45', 250, .35], ['#0a0e24', 300, 1]]) for (let X = -10; X < w;) { const W = 34 + r() * 46, h = y + r() * 90; x.fillStyle = c; x.fillRect(X, h, W, 512); if (al === 1) for (let a = 6; a < W - 8; a += 11) for (let b = h + 9; b < 500; b += 15) if (r() < .5) { x.fillStyle = r() < .82 ? '#ffd27a' : '#7ad4ff'; x.fillRect(X + a, b, 6, 8); } X += W + 3; }
    },
    sandik(x, yuz) {      // el boyaması kamyon sandığı: çerçeve, gül, yaprak
      const w = yuz === 'yan' ? 1024 : 512; if (yuz === 'tavan') { x.fillStyle = '#b3261c'; x.fillRect(0, 0, 512, 512); return; } x.fillStyle = '#b3261c'; x.fillRect(0, 238, w, 274); x.fillStyle = '#f4c22c'; x.fillRect(0, 232, w, 8);
      const gul = (X, Y, b) => { x.save(); x.translate(X, Y); x.scale(b, b); for (const a of [-2.7, -.45, .5, 2.6]) { x.save(); x.rotate(a); x.fillStyle = '#1d7a3c'; x.beginPath(); x.ellipse(38, 0, 24, 9, 0, 0, 7); x.fill(); x.strokeStyle = '#8fd07a'; x.lineWidth = 2; x.beginPath(); x.moveTo(18, 0); x.lineTo(58, 0); x.stroke(); x.restore(); } [[24, '#e8447a'], [18, '#f27aa2'], [12, '#e8447a'], [6, '#ffd2e0']].forEach(([r, c], i) => { x.fillStyle = c; for (let k = 0; k < 6; k++) { const a = k * PI / 3 + i * .5; x.beginPath(); x.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .62, 0, 7); x.fill(); } }); x.restore(); };
      const n = yuz === 'yan' ? 4 : 2, W = w / n; for (let k = 0; k < n; k++) { const X = k * W + 10; x.fillStyle = '#f4c22c'; x.beginPath(); x.roundRect(X, 256, W - 20, 200, 26); x.fill(); x.fillStyle = k % 2 ? '#1c5aa8' : '#177a78'; x.beginPath(); x.roundRect(X + 9, 265, W - 38, 182, 20); x.fill(); x.strokeStyle = '#ffffffc0'; x.lineWidth = 3; x.beginPath(); x.roundRect(X + 18, 274, W - 56, 164, 14); x.stroke(); gul(X + W / 2 - 10, 356, 1.25); for (const s of [-1, 1]) { x.fillStyle = '#f4c22c'; for (let q = 0; q < 3; q++) { x.beginPath(); x.arc(X + W / 2 - 10 + s * (80 - q * 9), 300 + q * 14, 5, 0, 7); x.arc(X + W / 2 - 10 + s * (80 - q * 9), 412 - q * 14, 5, 0, 7); x.fill(); } } }
      x.fillStyle = '#f4f0e2'; for (let X = 0; X < w; X += 32) { x.beginPath(); x.moveTo(X, 512); x.lineTo(X + 16, 474); x.lineTo(X + 32, 512); x.fill(); }
    },
    izgara(x, yuz) {      // neon ızgara, retro güneş
      const w = yuz === 'yan' ? 1024 : 512, g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a0620'); g.addColorStop(.62, '#3a0f5a'); g.addColorStop(.63, '#0c0620'); g.addColorStop(1, '#0c0620'); x.fillStyle = yuz === 'tavan' ? '#0a0620' : g; x.fillRect(0, 0, w, 512); x.strokeStyle = '#ff3ad0'; x.lineWidth = 3; if (yuz === 'tavan') { for (let k = 0; k <= 512; k += 64) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 512); x.moveTo(0, k); x.lineTo(512, k); x.stroke(); } return; }
      const X = yuz === 'yan' ? 430 : 256, s = x.createLinearGradient(0, 180, 0, 318); s.addColorStop(0, '#ffe05a'); s.addColorStop(1, '#ff3a8a'); x.fillStyle = s; x.beginPath(); x.arc(X, 318, 128, PI, 0); x.fill(); x.fillStyle = '#2f0d50'; for (let k = 0; k < 6; k++) x.fillRect(X - 130, 236 + k * 14, 260, 2 + k * 1.3);
      x.shadowColor = '#ff3ad0'; x.shadowBlur = 8; for (let k = 0; k < 7; k++) { const y = 320 + k * k * 4.6 + k * 4; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = '#38e0ff'; x.shadowColor = '#38e0ff'; for (let k = -26; k <= 26; k++) { x.beginPath(); x.moveTo(X + k * 26, 320); x.lineTo(X + k * 92, 512); x.stroke(); } x.shadowBlur = 0;
    },
    karadeniz(x, yuz) {      // yeşil dağlar, sis, deniz, martı
      const w = yuz === 'yan' ? 1024 : 512; if (yuz === 'tavan') { x.fillStyle = '#9cc7d6'; x.fillRect(0, 0, 512, 512); return; } const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9cc7d6'); g.addColorStop(.5, '#e4eee6'); x.fillStyle = g; x.fillRect(0, 0, w, 512);
      [['#7fa89a', 200, 44, 97], ['#3f7d58', 268, 40, 61], ['#1d5a36', 330, 28, 43], ['#123f27', 372, 20, 29]].forEach(([c, y, a, p], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 512); for (let u = 0; u <= w; u += 4) x.lineTo(u, y - Math.abs(Math.sin(u / p + i * 1.7)) * a - Math.sin(u / 17 + i) * 6 - Math.sin(u / 7) * 2.5); x.lineTo(w, 512); x.fill(); const s = x.createLinearGradient(0, y + 10, 0, y + 60); s.addColorStop(0, '#ffffff00'); s.addColorStop(1, '#ffffff40'); x.fillStyle = s; x.fillRect(0, y + 10, w, 50); });
      x.fillStyle = '#145a78'; x.fillRect(0, 424, w, 88); for (let k = 0; k < 4; k++) { x.strokeStyle = k % 2 ? '#7cc4d4' : '#ffffffb0'; x.lineWidth = 4; x.beginPath(); for (let u = 0; u <= w; u += 6) x[u ? 'lineTo' : 'moveTo'](u, 432 + k * 20 + Math.abs(Math.sin(u / 24 + k)) * -9); x.stroke(); }
      if (yuz === 'yan') { x.strokeStyle = '#f8fbfa'; x.lineWidth = 6; x.lineCap = 'round'; for (const [X, Y, b] of [[210, 92, 1.3], [330, 140, .8], [640, 74, 1.1], [760, 122, .75], [900, 88, 1]]) { x.beginPath(); x.moveTo(X - 34 * b, Y - 10 * b); x.quadraticCurveTo(X - 14 * b, Y - 24 * b, X, Y); x.quadraticCurveTo(X + 14 * b, Y - 24 * b, X + 34 * b, Y - 10 * b); x.stroke(); } }
    },
    saray(x, yuz) {      // lacivert üstüne altın kıvrım
      const w = yuz === 'yan' ? 1024 : 512, al = x.createLinearGradient(0, 240, 0, 512); [[0, '#fbe6a0'], [.35, '#c9932a'], [.6, '#f6d984'], [1, '#a8741c']].forEach(q => al.addColorStop(...q)); x.fillStyle = '#101a3a'; x.fillRect(0, 0, w, 512); x.fillStyle = x.strokeStyle = al; if (yuz === 'tavan') { x.fillStyle = '#c9932a'; for (const X of [40, 460]) x.fillRect(X, 0, 12, 512); return; }
      x.fillRect(0, 236, w, 9); x.fillRect(0, 251, w, 3); x.fillRect(0, 474, w, 9); x.lineCap = 'round'; for (let X = 64; X < w; X += 128) { for (const s of [-1, 1]) { x.lineWidth = 6; x.beginPath(); x.moveTo(X, 462); x.bezierCurveTo(X + s * 60, 450, X + s * 62, 380, X + s * 26, 378); x.bezierCurveTo(X + s * 6, 378, X + s * 10, 410, X + s * 28, 404); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(X, 372); x.bezierCurveTo(X + s * 44, 350, X + s * 40, 292, X + s * 16, 296); x.bezierCurveTo(X + s * 4, 300, X + s * 12, 320, X + s * 22, 314); x.stroke(); x.beginPath(); x.ellipse(X + s * 52, 330, 6, 16, s * .6, 0, 7); x.fill(); } x.beginPath(); x.moveTo(X, 262); x.bezierCurveTo(X + 16, 290, X + 12, 330, X, 350); x.bezierCurveTo(X - 12, 330, X - 16, 290, X, 262); x.fill(); x.beginPath(); x.arc(X, 430, 10, 0, 7); x.fill(); }
    }
  };
  // desen yerine düz renk (boş: araç boyası) gelen yüzler: farların arasında küçük desenler bozuk duruyor
  const DUZ = { dama: { on: '', kaput: '' }, kilim: { on: '', kaput: '' }, cini: { on: '#12407e', kaput: '#12407e' }, sandik: { on: '#b3261c', kaput: '#b3261c' }, saray: { on: '#101a3a' }, sahil: { on: '#ee6a4a', kaput: '#ee6a4a' }, karadeniz: { on: '#1d5a36', kaput: '#1d5a36' }, izgara: { on: '#1a0a34' }, gece: { on: '#0a0e24' } }, KAPUT = { alev: 1 };
  const resimler = {}, bosResim = D.doku(D.tuval(4, 4, () => {}), true, false);
  const resim = R.kaplamaResmi = ad => !ad ? bosResim : resimler[ad] ||= (() => {
    const c = D.tuval(1024, 1536, x => { for (const [yuz, X, Y, w] of [['yan', 0, 0, 1024], ['arka', 0, 512, 512], ['tavan', 512, 512, 512], ['on', 0, 1024, 512], ['kaput', 512, 1024, 512]]) { x.save(); x.beginPath(); x.rect(X, Y, w, 512); x.clip(); x.translate(X, Y); if (DUZ[ad]?.[yuz] !== undefined) { if (DUZ[ad][yuz]) { x.fillStyle = DUZ[ad][yuz]; x.fillRect(0, 0, w, 512); } } else CIZ[ad](x, yuz === 'kaput' && !KAPUT[ad] ? 'tavan' : yuz); x.restore(); } }), t = D.doku(c, true, false); for (const k in resimler) if (Object.keys(resimler).length > 1) { resimler[k].dispose(); delete resimler[k]; } return t;      // bellekte en çok iki kaplama durur
  })();
  const kucukler = {}; R.kaplamaKucuk = ad => kucukler[ad] ||= D.tuval(150, 75, x => { x.scale(150 / 1024, 75 / 512); x.fillStyle = '#e9e6de'; x.fillRect(0, 0, 1024, 512); CIZ[ad](x, 'yan'); }).toDataURL('image/webp', .8);

  /* --- jantlar: fabrika kapağının önüne oturan parça. Yerel eksen: +x dışarı --- */
  const metal = R.metal = D.malzeme({ roughness: .2, metalness: .92, envMapIntensity: 1.5 }); const jantG = {};
  R.jant = (no, renk_) => jantG[no + ',' + renk_] ||= (() => {
    const Y = new D.Yigin(), r = .245, X = .137, koyu = 0x0c0d0e, kol = (a, en, r0, r1, x = X + .014, k = .02, c = renk_, egik = 0) => { const m = (r0 + r1) / 2; Y.kutu(k, r1 - r0, en, c, x, Math.cos(a) * m, Math.sin(a) * m, 0, a + egik); };
    Y.geo(new T.CylinderGeometry(r, r, .012, 32), koyu, X - .004, 0, 0, 0, 1, 1, 1, 0, PI / 2); Y.geo(new T.TorusGeometry(r, .013, 8, 36), renk_, X + .012, 0, 0, PI / 2); Y.geo(new T.CylinderGeometry(.14, .14, .01, 24), 0x54585c, X + .002, 0, 0, 0, 1, 1, 1, 0, PI / 2);      // koyu zemin, çember, fren diski
    if (no === 1) for (let k = 0; k < 5; k++) kol(k * PI * .4, .062, .02, r);
    if (no === 2) for (let k = 0; k < 5; k++) for (const s of [-1, 1]) kol(k * PI * .4 + s * .17, .022, .03, r, X + .014, .02, renk_, s * .16);
    if (no === 3) for (let k = 0; k < 14; k++) kol(k * PI / 7, .015, .03, r);
    if (no === 4) for (let k = 0; k < 7; k++) { kol(k * PI * 2 / 7, .036, .03, r, X + .015, .018, renk_, .3); kol(k * PI * 2 / 7 + .16, .01, .06, r, X + .024, .008, 0xf2f4f5, .3); }
    if (no === 5) { for (let k = 0; k < 10; k++) kol(k * PI / 5, k % 2 ? .014 : .04, .03, r); Y.geo(new T.TorusGeometry(.165, .01, 6, 30), renk_, X + .022, 0, 0, PI / 2); for (let k = 0; k < 10; k++) Y.geo(new T.SphereGeometry(.012, 8, 6), 0xf6e2a0, X + .026, Math.cos(k * PI / 5 + .314) * .2, Math.sin(k * PI / 5 + .314) * .2); }
    Y.geo(new T.CylinderGeometry(.034, .042, .03, 20), renk_, X + .02, 0, 0, 0, 1, 1, 1, 0, -PI / 2); Y.geo(new T.CylinderGeometry(.02, .02, .006, 16), koyu, X + .037, 0, 0, 0, 1, 1, 1, 0, PI / 2); for (let k = 0; k < 5; k++) Y.geo(new T.CylinderGeometry(.006, .006, .012, 6), 0xb0b5b8, X + .026, Math.cos(k * 1.257 + .6) * .056, Math.sin(k * 1.257 + .6) * .056, 0, 1, 1, 1, 0, PI / 2);
    const m = Y.bitir(new T.Scene(), metal); m.geometry.userData.ortak = true; return m.geometry;
  })();

  /* --- LED şerit: rengi ve akışı gölgelendiricide --- */
  const ledMat = new T.ShaderMaterial({ toneMapped: false, uniforms: { z: D.u.zaman, r: { value: new T.Color() }, tur: { value: 0 }, gece: D.u.gece }, vertexShader: 'varying float p; void main(){ p = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float z, tur, gece; uniform vec3 r; varying float p; vec3 g(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); } void main(){ vec3 c = tur > 1.5 ? g(p * .18 - z * .35) : tur > .5 ? vec3(1., .62, .18) * (.12 + pow(max(0., sin(p * 2.2 - z * 5.)), 3.) * 1.6) : r; gl_FragColor = vec4(c * mix(1.05, 2.2, gece), 1.); }' });
  R.renkAk = t => new T.Color().setHSL((t * .08) % 1, 1, .5);

  /* gövde yüzeyini ışınla ölçer: eks 'z' (ön/arka) ya da 'x' (yan), yon ±1; parçalar kıvrıma tam oturur */
  const olculen = {}; const yuzey = R.yuzey = (eks, yon, a, y) => olculen[eks + yon + a.toFixed(3) + ',' + y.toFixed(3)] ??= (() => {
    const q = R.model.ducato, p = q.g[0].attributes.position, ix = q.g[0].index.array, e = q.g[0].userData.e, u = eks === 'z' ? i => p.getX(i) * e : i => p.getZ(i) * e, w = eks === 'z' ? i => p.getZ(i) * e * yon : i => p.getX(i) * e * yon; let en = 0;
    for (let k = 0; k < ix.length; k += 3) { const A_ = ix[k], B_ = ix[k + 1], C_ = ix[k + 2], y0 = p.getY(A_) * e, y1 = p.getY(B_) * e, y2 = p.getY(C_) * e; if ((y0 > y && y1 > y && y2 > y) || (y0 < y && y1 < y && y2 < y)) continue; const x0 = u(A_), x1 = u(B_), x2 = u(C_), d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(d) < 1e-9) continue; const s = ((a - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d, t = ((x1 - x0) * (y - y0) - (a - x0) * (y1 - y0)) / d; if (s < -.001 || t < -.001 || s + t > 1.001) continue; const w0 = w(A_); en = Math.max(en, w0 + (w(B_) - w0) * s + (w(C_) - w0) * t); }
    return en * yon;
  })();
  // yüzeyi izleyen şerit: a0-a1 arası n parça. kal: dışarı taşma, h: yükseklik
  const serit = (Y, c, eks, yon, a0, a1, n, y, h, kal, tas = 0, isik = 0) => { let o = null; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, d = yuzey(eks, yon, a, y) + yon * tas; if (!d || Math.abs(d) < .5) { o = null; continue; } if (o && Math.abs(o[1] - d) < .5) { const L = Math.hypot(a - o[0], d - o[1]) + .004, m = [(a + o[0]) / 2, (d + o[1]) / 2], t = Math.atan2(d - o[1], a - o[0]); eks === 'z' ? Y.kutu(L, h, kal, c, m[0], y, m[1], -t, 0, 0, isik) : Y.kutu(kal, h, L, c, m[1], y, m[0], t, 0, 0, isik); } o = [a, d]; } };

  /* --- parçalar: sadece oyuncunun minibüsünde (ducato gövde) --- */
  const boru = new T.CylinderGeometry(1, 1, 1, 10);
  R.atolye = (g, P, s, V, B, ct) => {
    const M = new D.Yigin(), KR = 0xdfe4e7, etek = [0, 0x111315, s.alt, KR][s.tampon], E = s.tampon === 3 ? M : P;
    if (s.tampon) {      // ön dudak, yan etek, arka dudak: gövdenin kıvrımını izler
      const vur = s.tampon === 1 ? 0xb02418 : KR, V_ = s.tampon === 3 ? M : P;
      serit(E, etek, 'z', 1, -.9, .9, 18, .3, .075, .2, -.03); serit(V_, vur, 'z', 1, -.9, .9, 18, .3, .016, .21, -.02); serit(E, etek, 'z', -1, -.92, .92, 14, .42, .1, .16, -.02); for (const x of [-.5, -.17, .17, .5]) P.kutu(.03, .15, .2, 0x0c0d0e, x, .37, -2.86);
      for (const q of [-1, 1]) { serit(E, etek, 'x', q, -1.4, 1.46, 8, .37, .13, .1); serit(V_, vur, 'x', q, -1.4, 1.46, 8, .37, .018, .112); }
    }
    if (s.panjur) { const c = [0, KR, 0x0b0c0d, 0xd9a93a][s.panjur];
      for (let k = 0; k < 5; k++) serit(M, c, 'z', 1, -.42 - k * .014, .42 + k * .014, 12, .79 + k * .05, .02, .03, .012); M.geo(new T.CylinderGeometry(.07, .07, .02, 24), c, 0, .895, yuzey('z', 1, 0, .895) + .03, 0, 1, 1, 1, PI / 2);
      for (const q of [-1, 1]) { serit(M, c, 'x', q, -2.5, 1.55, 24, 1.12, .026, .02, .004); serit(M, c, 'x', q, -1.35, 1.45, 10, .64, .03, .02, .006); } serit(M, c, 'z', -1, -.55, .55, 8, .86, .03, .02, .006); }
    if (s.spoyler) { const c = s.alt, sy = 0x15181a; P.kutu(1.62, .045, .36, sy, 0, ct + .13, -2.62, 0, -.16); P.kutu(1.62, .05, .05, c, 0, ct + .165, -2.8); for (const q of [-1, 1]) P.kutu(.05, .16, .3, c, q * .8, ct + .08, -2.62);
      if (s.spoyler > 1) { P.kutu(1.5, .04, .3, sy, 0, ct - .005, 1.27, 0, .42); for (const q of [-1, 1]) P.kutu(.04, .1, .26, c, q * .75, ct - .02, 1.24, 0, .42); }
      if (s.spoyler > 2) { P.kutu(1.7, .035, .3, c, 0, ct + .36, -2.68, 0, -.2); for (const q of [-1, 1]) { P.kutu(.03, .3, .3, sy, q * .84, ct + .27, -2.68); P.kutu(.05, .22, .1, sy, q * .4, ct + .25, -2.66); } } }
    if (s.bagaj) { const y = ct + (s.tip ? .26 : .16);
      if (s.bagaj < 3) { for (const q of [-1, 1]) { M.geo(boru, KR, q * .74, y, -1.05, 0, .022, 3, .022, PI / 2); M.geo(boru, KR, q * .74, y + .16, -1.05, 0, .018, 3, .018, PI / 2); for (let k = 0; k < 5; k++) M.geo(boru, KR, q * .74, y - .02, .4 - k * .725, 0, .014, .36, .014); } for (const z of [.45, -2.55]) M.geo(boru, KR, 0, y + .16, z, 0, .018, 1.48, .018, 0, PI / 2); for (let k = 0; k < 7; k++) M.kutu(1.46, .02, .05, KR, 0, y, .4 - k * .48); }
      if (s.bagaj === 2) for (const [x, z, w, h, u, c] of [[-.32, -.1, .55, .24, .8, 0x7a4a26], [.33, .02, .5, .3, .62, 0x2c4a6a], [.3, -.75, .6, .2, .75, 0x8c231c], [-.35, -.95, .5, .34, .6, 0x4a5a2a], [.05, -1.7, .95, .22, .6, 0xc8a878]]) { P.kutu(w, h, u, c, x, y + h / 2 + .01, z); for (const q of [-.28, .28]) P.kutu(.04, h + .012, u + .012, 0x2a1c12, x + q * w, y + h / 2 + .01, z); P.kutu(.16, .03, .03, 0x2a1c12, x, y + h + .03, z); }
      if (s.bagaj === 3) { P.kutu(1.2, .3, 2.1, 0x17191b, 0, y + .12, -1); P.kutu(1.1, .06, 2, 0x202326, 0, y + .29, -1); P.kutu(1.215, .02, 2.12, s.alt, 0, y + .14, -1); for (const z of [-.4, -1.6]) M.kutu(1.5, .04, .07, KR, 0, y - .04, z); } }
    if (s.tepe === 1) for (let k = -2; k <= 2; k++) { P.kutu(.13, .05, .08, 0xffa52a, k * .27, ct + .21, 1.02, 0, 0, 0, 1.3); }
    if (s.tepe === 2) for (const k of [-1.5, -.5, .5, 1.5]) { P.geo(new T.CylinderGeometry(.085, .06, .09, 18), 0x17191b, k * .3, ct + .29, 1.02, 0, 1, 1, 1, PI / 2); P.geo(new T.CylinderGeometry(.072, .072, .012, 18), 0xfff6e0, k * .3, ct + .29, 1.072, 0, 1, 1, 1, PI / 2, 0, 1.6); P.kutu(.02, .08, .02, 0x17191b, k * .3, ct + .21, 1.02); }
    if (s.tepe === 3) { P.kutu(1.3, .1, .09, 0x101214, 0, ct + .255, 1.02); for (let k = 0; k < 12; k++) P.kutu(.088, .062, .012, 0xf2f7ff, -.55 + k * .1, ct + .255, 1.07, 0, 0, 0, 1.8); for (const q of [-.6, .6]) P.kutu(.04, .1, .06, 0x101214, q, ct + .2, 1); }
    if (s.sis) for (const q of [-1, 1]) { P.geo(new T.CylinderGeometry(.062, .062, .02, 18), s.sis, q * .77, .4, yuzey('z', 1, q * .77, .4) + .012, q * .5, 1, 1, 1, PI / 2, 0, 1.7); M.geo(new T.TorusGeometry(.07, .011, 6, 20), KR, q * .77, .4, yuzey('z', 1, q * .77, .4) + .018, q * .5); }
    // iç süsler
    if (s.perde) { const k1 = s.perde, k2 = renk(s.perde, 0, .35); for (const q of [-1, 1]) for (const [z, y, a, b] of V.yan) { for (let k = 0; k < 14; k++) P.kutu(.025, .11, a / 7.2, k % 2 ? k1 : k2, q * .885, y + b - .03, z - a + (k + .5) * a / 7); for (const e of [-1, 1]) for (let k = 0; k < 4; k++) P.kutu(.03, b * 2 - .06, .026, k % 2 ? k1 : k2, q * .885, y, z + e * (a - .015 - k * .024)); } }
    if (s.puskul) { const kon = new T.ConeGeometry(.013, .06, 5); for (let k = 0; k < 34; k++) { P.geo(kon, s.puskul, -.8 + k * .0485, 2.155 - Math.abs(k % 4 - 1.5) * .012, 1.33); } P.kutu(1.64, .035, .02, renk(s.puskul, 0, .3), 0, 2.2, 1.33); for (let k = 0; k < 26; k++) P.geo(kon, s.puskul, -.62 + k * .0496, 2.045, -2.62); P.kutu(1.28, .03, .02, renk(s.puskul, 0, .3), 0, 2.09, -2.62); }
    M.k && M.bitir(g, metal);
    const c = { ayna: null, led: null };
    if (s.ayna) {      // dikiz aynasında sallanan süs
      const S = new D.Yigin(), k = new T.SphereGeometry(1, 14, 10), b = 0x15181a; S.kutu(.006, .16, .006, 0xe8e4da, 0, -.08, 0);
      if (s.ayna === 1) { const d = (r, c, z) => S.geo(new T.CylinderGeometry(r, r, .012, 22), c, 0, -.2, z, 0, 1, 1, 1, PI / 2); d(.055, 0x0c3f9a, 0); d(.038, 0xf4f4f0, .003); d(.024, 0x58b4e8, .006); d(.012, 0x0a0a0c, .009); d(.038, 0xf4f4f0, -.003); d(.024, 0x58b4e8, -.006); d(.012, 0x0a0a0c, -.009); }
      if (s.ayna === 2) { for (let q = 0; q < 22; q++) { const a = q / 22 * PI * 2; S.geo(k, 0x8a3a12, Math.sin(a) * .045, -.24 + Math.cos(a) * .085, 0, 0, .0115); } S.kutu(.012, .07, .012, 0xc9a03a, 0, -.36, 0); }
      if (s.ayna === 3) for (const q of [-1, 1]) { S.kutu(.07, .07, .07, 0xd02818, q * .045, -.2 - (q > 0 ? .05 : 0), 0, q * .4); for (const [x, y] of [[-.016, .016], [.016, -.016], [0, 0]]) for (const z of [-1, 1]) S.geo(k, 0xf6f4ee, q * .045 + x, -.2 - (q > 0 ? .05 : 0) + y, z * .036, 0, .007); }
      if (s.ayna === 4) { S.geo(k, 0xf2f2ee, 0, -.215, 0, 0, .055); for (const [x, y, z] of [[0, 0, 1], [0, 0, -1], [1, .1, 0], [-1, .1, 0], [0, 1, 0], [.62, -.7, .35], [-.62, -.7, -.35]]) { const u = Math.hypot(x, y, z); S.geo(k, b, x / u * .043, -.215 + y / u * .043, z / u * .043, 0, .018); } }
      c.ayna = new T.Group(); c.ayna.position.set(0, 2.06, 1.62); S.bitir(c.ayna, R.parca, false); g.add(c.ayna);
    }
    if (s.led) { const L = new D.Yigin(); for (const q of [-1, 1]) { serit(L, 0xffffff, 'x', q, -2.6, 1, 16, 2.2, .022, .016, .006); serit(L, 0xffffff, 'x', q, -1.4, 1.46, 8, .47, .018, .016, .008); } serit(L, 0xffffff, 'z', -1, -.7, .7, 8, 2.24, .02, .016, .006); ledMat.uniforms.tur.value = s.led === -1 ? 2 : s.led === -2 ? 1 : 0; if (s.led > 0) ledMat.uniforms.r.value.set(s.led); c.led = L.bitir(g, ledMat, false, false); c.led.material.ortak = true; }
    return c;
  };

  /* --- kurallar: sahiplik, fiyat, set, gösteriş --- */
  const W = G.atolye = {
    deneme: null, sira: Object.keys(A.sus),
    sahip: (a, i) => i === 0 || (i === -1 && a === 'yazi' ? K().sahip.includes('yaziOzel') : K().sahip.includes(a + i)),
    // { fiyat, erken: seviye yetmediği için farkla, set: yalnız bu setle gelir }
    bilgi(a, i) { const s = A.sus[a].sec[i], f = s[2] || 0, sv = s[3] || 1; if (typeof f === 'string') return { set: f }; const erken = G.sofor.seviye().sv < sv; return { fiyat: erken ? Math.round(f * A.erkenFark / 50) * 50 : f, sv, erken }; },
    sec(ek) { const k = { ...K().sus, ...ek }, o = {}; for (const [a, s] of Object.entries(A.sus)) o[a] = (s.sec[k[a]] || s.sec[0])[1]; if (k.yazi === -1) o.yazi = W.deneme?.metin || K().yazim || o.yazi; return o; },
    dene(a, i) { W.deneme = K().sus[a] === i ? null : { a, i }; G.bus.modelKur(); },
    birak() { if (W.deneme) { W.deneme = null; G.bus.modelKur(); } },
    // alır ya da (zaten varsa) takar
    tak(a, i) {
      const k = K(); if (!W.sahip(a, i)) { const b = W.bilgi(a, i); if (b.set || k.para < b.fiyat) return false; k.para -= b.fiyat; k.sahip.push(a + i); G.ses.para(); W.setBak(); }
      k.sus[a] = i; W.deneme = null; G.kaydet(); G.bus.modelKur(); return true;
    },
    set(ad) { const s = A.setler[ad], p = Object.entries(s.parca), var_ = p.filter(([a, i]) => W.sahip(a, i)).length; return { var_, top: p.length, bitti: var_ === p.length, eksik: p.filter(([a, i]) => !W.sahip(a, i)) }; },
    yeniSet: '', setBak() { const S = A.sus.kaplama.sec; for (const ad in A.setler) { const i = S.findIndex(s => s[2] === ad); if (W.set(ad).bitti && !K().sahip.includes('kaplama' + i)) { K().sahip.push('kaplama' + i); W.yeniSet = ad; G.ses.zil(); } } },
    // takılı parçaların değeri: 0-5 yıldız. Süslü minibüste bahşiş artar (sofor.js)
    deger() { const k = K().sus; let t = 0; for (const a in A.sus) { const s = A.sus[a].sec[k[a]]; t += s ? typeof s[2] === 'string' ? 5000 : s[2] || 0 : A.ozelYazi.fiyat; } return t; },
    BASAMAK: [1500, 5000, 11000, 20000, 32000], yildiz() { const d = W.deger(); return W.BASAMAK.filter(b => d >= b).length; }
  };

  /* --- kişisel arka yazı denetimi: küfür, hakaret, nefret, cinsellik, siyaset, terör, iletişim bilgisi --- */
  const HARF = /^[a-zA-ZçğıöşüâîûÇĞİÖŞÜÂÎÛ0-9 .,!?'&-]+$/, SAYI = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g' };
  /* KOK: kelimenin içinde geçerse; altı harften uzunları kelimeler bitiştirilerek de aranır ("oro spu"). KELIME: kelimenin tamamı uyarsa.
     Masum kelimeler takılmasın diye ("sıkışık", "seksen", "selamün aleyküm", "nazik") kısa kökler yalnız KELIME'de durur. */
  const KOK = 'orospu,orosbu,oruspu,yarrak,yarag,amcik,siktir,sikeyim,sikerim,sikiyim,sikime,siksin,gotver,gotune,gotunu,gotlek,pezevenk,pezeveng,kahpe,kaltak,surtuk,fahise,gavat,kavat,ibne,ipne,yavsak,serefsiz,haysiyetsiz,namussuz,dangalak,gerizekali,porno,mastur,vajina,penis,tecavuz,pedofil,bakire,hassiktir,ananisi,ananinam,bacini,avradini,sulaleni,hizbullah,elkaide,fasist,komunist,irkci,erdogan,kilicdaroglu,imamoglu,bahceli,ocalan,demirtas,fetullah,akparti,oyver,uyusturucu,eroin,kokain,esrarci,bonzai,metamfet,kacakbahis,whatsapp,telegram,instagram,tiktok,facebook,twitter,youtube,fuck,bitch,whore,faggot'.split(',');
  const KELIME = [/^sik(i|im|in|ti|er|e|le|mek|en|ici|ler|imi|ine|ini|tim|tin|is|ise|isen|isme|ik|ikler)?$/, /^am(k|q|cu|ına|ina|ını|ını[zn]|ınak.*|inak.*|ınk|cık.*)?$/, /^got(u|um|un|e|ler|len|leri|lek|os)?$/, /^pic(i|in|im|ler|lik|sin|e)?$/, /^pust(u|un|lar|luk|sun)?$/, /^mal(sin|sın|siniz|sınız)$/, /^(aq|mk|awk|sg|oc|amc)$/, /^meme(ler|n|si|ni)?$/, /^bok(u|un|tan|lu|luk|sun)?$/, /^(salak|aptal|gerzek|embesil|ahmak|it|kopek|esek|esekoglu|okuz|hayvan|domuz)(sin|sın|sun|ler|lar|siniz|sınız)?$/, /^(gey|gay|lez|lgbt|seks|sex|sexi|seksi)$/, /^(gavur|cingene|zenci|cihat|cihad|kafir|suriyeli|ermeni|yahudi|nig+er|nigga|nazi|naziler|hitler|heil)(ler|lar|e|a|i|u|in|un)?$/, /^(akp|chp|mhp|hdp|iyip|bbp|tkp|akpli|chpli|mhpli|ulkucu|seriat|ozdag)$/, /^(teror|terorist|bomba|isid|isis|deas|feto|pkk|ypg|pyd|kck|tikko|dhkp|dhkpc)$/];
  const duz = s => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('tr'), kat = s => s.replace(/[şç]/g, c => c === 'ş' ? 's' : 'c').replace(/ğ/g, 'g').replace(/ı|î/g, 'i').replace(/ö/g, 'o').replace(/[üû]/g, 'u').replace(/â/g, 'a');
  const sade = s => s.replace(/(.)\1+/g, '$1');
  W.yaziDenetle = ham => {
    const s = ham.normalize('NFC').replace(/\s+/g, ' ').trim(), L = A.ozelYazi.uzunluk, hata = h => ({ hata: h }); if (!s) return hata('Önce bir şey yaz'); if ([...s].length > L) return hata(`En çok ${L} harf olur`);
    if (!HARF.test(s)) return hata('Yalnız harf, rakam ve . , ! ? \' - & kullan'); if (!/[^\d .,!?'&-]/.test(s)) return hata('En az bir harf olmalı'); if ((s.match(/\d/g) || []).length > 5) return hata('Telefon numarası yazılmaz');
    if (/(www|http|\.\s?(com|net|org|tr|io|me|app|gen|info)\b|\bnokta\s?com\b)/i.test(duz(s))) return hata('İnternet adresi yazılmaz');
    const KOTU = 'Bu yazı uygun değil. Küfür, hakaret, cinsellik, siyaset ve reklam yazılmaz', kucuk = duz(s), rakamli = t => t.replace(/\d/g, d => SAYI[d] || d);
    for (const t of new Set([kucuk, rakamli(kucuk)])) {
      // nokta ve tire kelimeyi bölmez; tek tek yazılmış harfler (o r o) birleştirilir
      const par = t.split(' ').map(p => p.replace(/[^a-zçğıöşüâîû0-9]/g, '')).filter(Boolean), K_ = []; let tek = ''; for (const p of [...par, '']) if (p.length === 1) tek += p; else { if (tek) K_.push(tek); tek = ''; if (p) K_.push(p); }
      const hep = sade(kat(par.join(''))); if (KOK.some(k => { const q = sade(k); return K_.some(p => kat(p).includes(k) || (q.length > 4 && sade(kat(p)).includes(q))) || (q.length > 5 && hep.includes(q)); })) return hata(KOTU);
      for (const p of [...K_, ...t.split(/[^a-zçğıöşüâîû0-9]+/)]) { const y = p.replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u'); if (p && KELIME.some(k => k.test(y) || k.test(sade(y)))) return hata(KOTU); }
    }
    return { metin: s.replace(/i/g, 'İ').toLocaleUpperCase('tr') };
  };
  W.yaziYaz = ham => {
    const k = K(), r = W.yaziDenetle(ham); if (r.hata) return r; if (!k.sahip.includes('yaziOzel')) { if (k.para < A.ozelYazi.fiyat) return { hata: 'Para yetmiyor' }; k.para -= A.ozelYazi.fiyat; k.sahip.push('yaziOzel'); G.ses.para(); }
    k.yazim = r.metin; k.sus.yazi = -1; W.deneme = null; G.kaydet(); G.bus.modelKur(); return r;
  };
}
