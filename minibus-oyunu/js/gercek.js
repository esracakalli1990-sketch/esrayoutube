/* Gerçek hat: OpenStreetMap / Overture verisinden (veri/kmp.js) kurulan, sürülebilir mahalle.
   Yol, bina yeri, yokuş ve durak gerçek; kat sayısı, cephe ve dükkân adları tahmindir.
   Açılınca şehir sahneden kenara alınır, D.W/L/zemin gerçek haritanınkiyle değişir; kapanınca hepsi geri gelir. */
{
  const D = G.dunya, { T, sahne, Yigin } = D, bus = G.bus, $ = id => document.getElementById(id), PI = Math.PI, KARE = 100, KAT = 3.1;
  const R = G.gercek = { acik: false, yon: 0, saat: 9, kaza: 0, kaynak: '© OpenStreetMap katkıcıları (ODbL), Overture Maps', adres: ['js/veri/kmp.js', 'js/veri/kmp-cephe.js'] };
  const coz = (s, Tip) => new Tip(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
  const tohumla = t => () => { t = (t + 0x6D2B79F5) | 0; let q = Math.imul(t ^ t >>> 15, 1 | t); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const birG = new T.PlaneGeometry(1, 1), silG = new T.CylinderGeometry(1, 1, 1, 12), topG = new T.IcosahedronGeometry(1, 0);
  let ana = [], adNo = null;
  const kunye = (x, z) => G.cepheVeri.bina.find(b => Math.abs(b[0] - x) < .9 && Math.abs(b[1] - z) < .9)?.[2];
  let V, kok, H, maske, guncelle = [], hucre, hatlar, eskiW = null, depo = null, sira = 0, s0 = 0, metre = 0, sure = 0, vardi = false, egX = 0, egZ = 0, ipu = '', tazele = false;

  /* --- zemin: 10 m ızgaradan eğimli yüzey; yol dışı 15 cm yüksek --- */
  const yuk = (x, z) => { const [x0, z0, A, nx, nz] = V.izgara, u = G.sinir((x - x0) / A, 0, nx - 1.001), v = G.sinir((z - z0) / A, 0, nz - 1.001), i = u | 0, k = v | 0, a = u - i, b = v - k, n = k * nx + i; return (H[n] * (1 - a) * (1 - b) + H[n + 1] * a * (1 - b) + H[n + nx] * (1 - a) * b + H[n + nx + 1] * a * b) / 100; };
  const yoldaMi = (x, z) => { const i = Math.round((x - maske.x) * 2), k = Math.round((z - maske.z) * 2); return i < 0 || k < 0 || i >= maske.w || k >= maske.h ? 0 : maske.d[k * maske.w + i]; };
  const zemin = (x, z) => { let t = 0; for (const [a, b] of [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]]) t += yoldaMi(x + a, z + b); return yuk(x, z) + .15 * (1 - t / 5); };
  const egimN = (x, z) => { const a = yuk(x - 3, z) - yuk(x + 3, z), b = yuk(x, z - 3) - yuk(x, z + 3), u = Math.hypot(a, 6, b); return [a / u, 6 / u, b / u]; };

  /* --- küçük çizim yardımcıları --- */
  const nokta = (Y, x, y, z, n, c, u, v, w = 0) => { Y.p.push(x, y, z); Y.n.push(n[0], n[1], n[2]); Y.c.push(c.r, c.g, c.b); Y.t.push(u, v); Y.w.push(w); return Y.k++; };
  const dort = (Y, P, n, c, U = [[.01, .01], [.01, .01], [.01, .01], [.01, .01]], w = 0) => { const k = Y.k; P.forEach((p, i) => nokta(Y, ...p, n, c, ...U[i], w)); Y.ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const renk = h => new T.Color(h), koyu = (c, k) => c.clone().multiplyScalar(k);
  // yola yatan şerit: a'dan b'ye, w eninde
  const serit = (Y, ax, az, bx, bz, w, c, dy) => { const u = Math.hypot(bx - ax, bz - az) || 1, X = -(bz - az) / u * w / 2, Z = (bx - ax) / u * w / 2, r = Math.random(), P = [[ax + X, az + Z], [bx + X, bz + Z], [bx - X, bz - Z], [ax - X, az - Z]].map(([x, z]) => [x, yuk(x, z) + dy, z]); dort(Y, P, [0, 1, 0], c, [[r, r], [r, r + u / 3], [r + w / 3, r + u / 3], [r + w / 3, r]]); };

  /* --- çizgi üzerinde yol alma --- */
  const cizgiYap = d => { const p = [], s = [0]; for (let i = 0; i < d.length; i += 2) p.push([d[i], d[i + 1]]); for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const boy = s[s.length - 1];
    const at = q => { q = G.sinir(q, 0, boy); let a = 0, b = p.length - 1; while (b - a > 1) { const m = (a + b) >> 1; s[m] <= q ? a = m : b = m; } const u = s[b] - s[a] || 1, t = (q - s[a]) / u, dx = (p[b][0] - p[a][0]) / u, dz = (p[b][1] - p[a][1]) / u; return { x: p[a][0] + dx * u * t, z: p[a][1] + dz * u * t, dx, dz }; };
    const iz = (x, z, b0 = 0, b1 = boy) => { let en = 1e9, e = 0; for (let i = 1; i < p.length; i++) { if (s[i] < b0 || s[i - 1] > b1) continue; const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, L = dx * dx + dz * dz || 1, t = G.sinir(((x - ax) * dx + (z - az) * dz) / L, 0, 1), u = Math.hypot(x - ax - dx * t, z - az - dz * t); if (u < en) { en = u; e = s[i - 1] + Math.sqrt(L) * t; } } return { s: e, u: en }; };
    return { p, s, boy, at, iz }; };

  /* --- çarpışma: duvarlar, park etmiş arabalar, direkler, kapalı yolun sonu --- */
  const HB = 12, duvarEkle = (ax, az, bx, bz, tip = 0) => { const e = [ax, az, bx, bz, tip], x0 = Math.floor((Math.min(ax, bx) - 2) / HB), x1 = Math.floor((Math.max(ax, bx) + 2) / HB), z0 = Math.floor((Math.min(az, bz) - 2) / HB), z1 = Math.floor((Math.max(az, bz) + 2) / HB); for (let i = x0; i <= x1; i++) for (let k = z0; k <= z1; k++) { const a = i + ',' + k; hucre.has(a) ? hucre.get(a).push(e) : hucre.set(a, [e]); } };
  const yakinDuvar = (x, z) => hucre.get(Math.floor(x / HB) + ',' + Math.floor(z / HB)) || [];
  R.daire = (cx, cz, r, it) => { for (const [ax, az, bx, bz, tip] of yakinDuvar(cx, cz)) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? G.sinir(((cx - ax) * dx + (cz - az) * dz) / L, 0, 1) : 0, X = cx - ax - dx * t, Z = cz - az - dz * t, u = Math.hypot(X, Z), ri = r + (L ? 0 : .12); if (u >= ri || u < 1e-4) continue; const g = ri - u; it(X / u, Z / u, g); cx += X / u * g; cz += Z / u * g; if (tip === 2) ipu = 'Yol burada kapalı. Sarı okları izle'; } };
  // kamera duvarın arkasında kalmasın
  R.kamera = (b, h) => { const dx = h.x - b.x, dz = h.z - b.z; let t = 1; for (let q = 0; q <= 1; q += .25) for (const [ax, az, bx, bz, tip] of yakinDuvar(b.x + dx * q, b.z + dz * q)) { if (tip) continue; const ex = bx - ax, ez = bz - az, k = dx * ez - dz * ex; if (Math.abs(k) < 1e-6) continue; const u = ((ax - b.x) * ez - (az - b.z) * ex) / k, v = ((ax - b.x) * dz - (az - b.z) * dx) / k; if (u > 0 && u < t && v >= 0 && v <= 1) t = u; } if (t < 1) { t = Math.max(.35, t - .08); h.x = b.x + dx * t; h.z = b.z + dz * t; h.y += (1 - t) * 2.5; } h.y = Math.max(h.y, yuk(h.x, h.z) + 1.5); };
  R.egim = dt => { const f = bus.ileri(), { x, z } = bus.poz, k = Math.min(1, dt * 9 + (G.testte ? 1 : 0)), a = zemin(x + f.x * 1.75, z + f.z * 1.75), b = zemin(x - f.x * 1.75, z - f.z * 1.75), c = zemin(x - f.z * .85, z + f.x * .85), d = zemin(x + f.z * .85, z - f.x * .85); egX += (Math.atan2(a - b, 3.5) - egX) * k; egZ += (Math.atan2(d - c, 1.7) - egZ) * k; bus.poz.y = (a + b) / 2;
    if (G.durum.mod === 'oyun' && Math.abs(bus.hiz) > .6) bus.hiz -= Math.sin(egX) * 5 * dt; return { x: egX, z: egZ }; };      // yokuş yukarı ağırlaşır, aşağı hızlanır

  /* --- dükkân tabelaları ve sokak adları --- */
  const SUT = 6, OL = .666;
  function dukkanYap() {
    const L = V.adlar, N = 2048, sat = Math.ceil(L.length / SUT), a = D.tuval(N, N, x => D.dukkanCiz(x, false, L, SUT, OL)), b = D.tuval(N, N, x => D.dukkanCiz(x, true, L, SUT, OL)), t = D.doku(a, true, false), e = D.doku(b, true, false); D.yaziHazir(() => { D.dukkanCiz(a.getContext('2d'), false, L, SUT, OL); D.dukkanCiz(b.getContext('2d'), true, L, SUT, OL); t.needsUpdate = e.needsUpdate = true; });
    const m = new T.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: .2, roughness: .28, envMapIntensity: .8 }), d = 512 * OL / N; m.yer = k => [k % SUT * d, 1 - ((k / SUT | 0) + 1) * d, d]; m.sat = sat; return m;
  }
  function tabelaYap(L) {      // her kutu bir ad: [yazı, zemin, renk]
    const h = 64, w = 512, st = Math.ceil(L.length / 32), a = D.tuval(w * st, 32 * h, () => {}), ciz = () => { const x = a.getContext('2d'); L.forEach(([s, z, r], i) => { const X = (i >> 5) * w, Y = i % 32 * h; x.fillStyle = z; x.fillRect(X, Y, w, h); x.fillStyle = r; D.yaziCiz(x, s, X + 6, Y + 3, w - 12, h - 6, .72); }); }; ciz();
    const t = D.doku(a, true, false); D.yaziHazir(() => { ciz(); t.needsUpdate = true; }); const m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .15, roughness: .45 }); m.yer = (i, u, v) => [((i >> 5) + .01 + u * .98) / st, 1 - (i % 32 + .97 - v * .94) / 32]; return m;
  }
  /* fotoğrafla çalışılan kısımda sokağın eşyası: haritadaki tahmin silinir, fotoğraftaki konur */
  function sokakDuzelt(F, A) {
    const ic = (x, z, g = 9) => { const q = A.iz(x, z); return q.u < g && q.s < F.son && q.s > 1; }, nok = (s, o) => { const a = A.at(s); return [a.x - a.dz * o, a.z + a.dx * o, a]; };
    V.agac = V.agac.filter(a => !ic(...a)).concat(F.agac.map(([s, o]) => nok(s, o).slice(0, 2))); V.lamba = V.lamba.filter(a => !ic(a[0], a[1])); V.arac = V.arac.filter(a => !ic(a[0], a[1], 7));
    for (const [a, b] of F.park) for (let s = a + 2.5; s < b - 2; s += 5.3) { const [x, z, q] = nok(s, 2.62); V.arac.push([x, z, Math.atan2(q.dx, q.dz)]); }
  }

  /* --- bina: gerçek taban izi, tahminî kat ve cephe --- */
  const SIVA = [0xe9dcc0, 0xd8bfa4, 0xc9cfc8, 0xe0cfa2, 0xc9a08c, 0xf0ece2, 0xaab9bf, 0xd8c3b0, 0xb9a58c, 0xdfe0dc, 0xe6c9a0, 0xcfd6d2].map(renk), ACIK = [0xf3f1ec, 0xe4ddd0, 0xc9ccce, 0xd9cfc0].map(renk), TENTE = [0x7a2a24, 0x2b4a3e, 0x37506a, 0x9c8450, 0x6a6862], DUZ = renk(0xffffff), KIREMIT = renk(0x8f4630), TERAS = renk(0x8b877f), o3 = new T.Object3D();
  function bina(b, P, du) {
    const [tip, kat, toh, , c, kod, duk, yakin] = b, r = tohumla(toh * 7919 + c.length), rs = (a, b) => a + r() * (b - a), n = c.length / 2, K = []; let zt = -1e9, zA = 1e9, zX = -1e9;
    for (let i = 0; i < n; i++) { const x = c[i * 2], z = c[i * 2 + 1], j = (i + 1) % n, x1 = c[j * 2], z1 = c[j * 2 + 1], L = Math.hypot(x1 - x, z1 - z) || .01, y = yuk(x, z); K.push({ x, z, x1, z1, L, nx: (z1 - z) / L, nz: -(x1 - x) / L, y, y1: yuk(x1, z1), k: +kod[i] }); zA = Math.min(zA, y); zX = Math.max(zX, y); }
    for (const e of K) if (e.k > 1) zt = Math.max(zt, e.y, e.y1); if (zt < -1e8) zt = zX; zt = Math.min(zt, zA + 6); zt += .15;
    if (tip === 1 || tip === 2) return mabet(b, K, P, zt, r); let cx = 0, cz = 0; for (const e of K) { cx += e.x / n; cz += e.z / n; }
    if (yakin) { for (const e of K) if (e.k > 1 || e.k && e.L > 1) duvarEkle(e.x, e.z, e.x1, e.z1); const o = kunye(cx, cz), en = K.reduce((a, e) => e.k > 1 && e.L > a ? e.L : a, 0), sp = o || Object.assign(D.cepheler.tahmin(b, en, r), tip === 3 ? { r: 0xd9d2c2, c: 0, b: 0, cati: 'teras' } : 0), A = ana; const on = (e, sp) => { const mx = (e.x + e.x1) / 2, mz = (e.z + e.z1) / 2; if (sp.yon) return e.nx * sp.yon[0] + e.nz * sp.yon[1] > .75; for (const a of A) { const q = a.iz(mx, mz); if (q.u > 14) continue; const c = a.at(q.s), X = c.x - mx, Z = c.z - mz; if (X * e.nx + Z * e.nz > q.u * .8) return true; } return !!sp.tahmin && e.k > 2; };
      return catiCiz(D.cepheler.bina(b, K, P, zt, sp, yuk, adNo, on, true), sp.cati, sp.r, sp.catir); }
    const modern = tip === 3 || r() < .28, Y = modern ? P.mo : P.ce, re = tip === 3 ? ACIK[toh % 2] : modern ? ACIK[toh % 4] : SIVA[toh % SIVA.length], alt = kod.includes('3') ? 3.8 : 3.2, ust = zt + alt + (kat - 1) * KAT, zem = koyu(re, .62), is = rs(.6, 1), dip = zA - .6, ua = r() * 4 | 0, ub = r() * 4 | 0;
    const stil = r(), balkon = rs(0, 1), tente = TENTE[toh % 5];
    for (let j = 0; j < n; j++) {
      const e = K[j], N = [e.nx, 0, e.nz], w = (a, y) => [e.x + (e.x1 - e.x) * a, y, e.z + (e.z1 - e.z) * a], kutuU = e.L / 3.3, bol = Math.max(1, Math.round(kutuU)), pen = e.L > 1.7 && e.k && (e.k > 1 || (toh + j) % 3);
      const u0 = ua / 4, u1 = (ua + bol) / 4, v0 = ub / 4, v1 = (ub + kat - 1) / 4, a = zt + alt;
      dort(Y, [w(1, Math.min(dip, e.y1)), w(0, Math.min(dip, e.y)), w(0, a), w(1, a)], N, e.k > 1 ? zem : koyu(re, .8));
      if (kat > 1) dort(Y, [w(1, a), w(0, a), w(0, ust), w(1, ust)], N, re, pen ? [[u1, v0], [u0, v0], [u0, v1], [u1, v1]] : undefined, pen ? is : 0);
      if (e.k < 2) { if (e.k && e.L > 1) duvarEkle(e.x, e.z, e.x1, e.z1); continue; } duvarEkle(e.x, e.z, e.x1, e.z1);
      if (!yakin && e.k !== 3) continue;
      // yerel eksen: +z sokağa, +x bakana göre sağa
      o3.position.set((e.x + e.x1) / 2, 0, (e.z + e.z1) / 2); o3.rotation.y = Math.atan2(e.nx, e.nz); o3.updateMatrix(); const S = P.s, Me = P.me; S.ust = Me.ust = P.du.ust = Y.ust = o3.matrix; const yer = X => yuk(o3.position.x + e.nz * X, o3.position.z - e.nx * X) + .15, ds = duk[j];
      if (ds) { const dg = e.L / ds.length; ds.forEach((k, i) => { const X = (i + .5) * dg - e.L / 2, y = yer(X), h = Math.min(3.5, zt + alt - y - .1), [U, W, q] = du.yer(k); P.du.geo(birG, 0xffffff, X, y + h / 2, .04, 0, dg - .35, h, 1, 0, 0, 0, (_, u, v) => [U + u * q, W + v * q]); if (r() < .42) { const t = TENTE[(k + i) % 5]; S.kutu(dg - .6, .05, 1.35, t, X, y + 2.62, .68, 0, .3); S.kutu(dg - .6, .22, .04, t, X, y + 2.32, 1.32); } if (r() < .22) S.kutu(.5, .75, .45, [0x8a6a42, 0x3f6a45, 0x9a4a30][k % 3], X + dg * .28, y + .37, .75); }); }
      else if (e.L > 2.4) { const y = yer(0), m = Math.max(1, Math.floor(e.L / 3.1)), g = e.L / m, kp = toh % m; for (let i = 0; i < m; i++) { const X = (i + .5) * g - e.L / 2, y = yer(X); if (i === kp) { S.kutu(1.5, 2.35, .1, 0x2a2420, X, y + 1.17, .03, 0, 0, 0, .12); S.kutu(1.9, .12, .7, 0xcfcabf, X, y + 2.5, .35); } else { S.kutu(1.25, 1.25, .08, 0x1c262c, X, y + 1.75, .02, 0, 0, 0, i % 2 * .3); S.kutu(1.5, .08, .2, 0xd6d0c4, X, y + 1.08, .08); } } }
      if (kat > 1 && yakin) {
        S.kutu(e.L, .2, .3, 0xb8b2a6, 0, a, .1);
        if (e.L > 4 && tip !== 3) {
          if (stil < .42) {        // kapalı çıkma (cumba): Fatih sokaklarının tipik cephesi
            const ad = e.L > 11 ? 2 : 1, g = e.L / ad, en = g * (ad > 1 ? .62 : .66), d = .95, hh = ust - a; for (let i = 0; i < ad; i++) { const X = (i + .5) * g - e.L / 2, q = Math.max(1, Math.round(en / 2.6)); Y.kutu(en, hh - .1, d, re, X, a + hh / 2, d / 2, 0, 0, 0, is, (i, u, v) => i >= 8 && i < 16 || i < 8 ? [.01, .01] : [(ua + u * q) / 4, (ub + v * (kat - 1)) / 4]); S.kutu(en + .12, .16, d + .1, 0xb8b2a6, X, a - .02, d / 2); S.kutu(en + .2, .16, d + .2, 0xc9c3b6, X, ust - .02, d / 2); }
          } else if (stil < .8) {      // açık balkonlar
            const bay = Math.max(1, Math.round(e.L / 3.3)), bw = e.L / bay; for (let i = 0; i < bay; i++) { if (bay > 1 && (i + toh) % 2) continue; for (let q = 0; q < kat - 1; q++) { const X = (i + .5) * bw - e.L / 2, y = a + q * KAT, bg = bw * .92; S.kutu(bg, .14, 1.05, 0xc2bcb0, X, y + .06, .52); if (balkon < .5) { S.kutu(bg, .85, .07, modern ? 0x9fb9c0 : re, X, y + .55, 1.02); for (const s of [-1, 1]) S.kutu(.07, .85, 1, re, X + s * (bg / 2 - .04), y + .55, .52); } else { Me.kutu(bg, .05, .05, 0x33373a, X, y + 1, 1.02); for (let c = 0; c <= 6; c++) Me.kutu(.03, .9, .03, 0x33373a, X - bg / 2 + bg * c / 6, y + .55, 1.02); } if (r() < .22) for (let c = 0; c < 4; c++) S.kutu(.3, rs(.4, .7), .02, [0xd8d6cf, 0x7a4a46, 0x5a6c7c, 0xc2b28a][(c + toh) % 4], X - bg / 2 + .5 + c * .46, y + 1.2, 1.08); } }
          }
          if (stil >= .42) for (let q = 0; q < kat - 1; q++) if (r() < .25) S.kutu(.8, .55, .3, 0xd8d8d4, rs(-.35, .35) * e.L, a + q * KAT + .55, .17);
        }
      }
      if (yakin) S.kutu(e.L + .1, .24, .5, 0xc9c3b6, 0, ust, .1); S.ust = Me.ust = P.du.ust = Y.ust = null;
    }
    return catiCiz(ust, !modern && kat < 7 && r() < .55 ? 'kiremit' : 'teras', re);
    function catiCiz(ust, tur, re, kr) {
    const vs = K.map(e => new T.Vector2(e.x, e.z)), KIREMIT = renk(kr || 0x8f4630); re = re.isColor ? re : renk(re).multiplyScalar(.6);
    if (n <= 5 && tur === 'kiremit') { const h = ust + .1, t = h + Math.min(2.3, K.reduce((a, e) => Math.min(a, Math.abs((cx - e.x) * e.nx + (cz - e.z) * e.nz)), 9) * .42); const ko = K.map((e, i) => { const o = K[(i + n - 1) % n]; return [e.x + (e.nx + o.nx) * .3, e.z + (e.nz + o.nz) * .3]; }); K.forEach((e, i) => { const A = ko[i], B = ko[(i + 1) % n], d = Math.abs((cx - e.x) * e.nx + (cz - e.z) * e.nz), N = new T.Vector3(e.nx * (t - h), d, e.nz * (t - h)).normalize().toArray(), k = P.cat.k; nokta(P.cat, B[0], h, B[1], N, KIREMIT, 0, 0); nokta(P.cat, A[0], h, A[1], N, KIREMIT, 0, 0); nokta(P.cat, cx, t, cz, N, KIREMIT, 0, 0); P.cat.ix.push(k, k + 1, k + 2); }); }
    else { const k = P.cat.k, y = ust + .05; for (const v of vs) nokta(P.cat, v.x, y, v.y, [0, 1, 0], TERAS, 0, 0); for (const t of T.ShapeUtils.triangulateShape(vs, [])) { const [a, b, c_] = t, d = (vs[b].x - vs[a].x) * (vs[c_].y - vs[a].y) - (vs[b].y - vs[a].y) * (vs[c_].x - vs[a].x); P.cat.ix.push(k + a, ...(d > 0 ? [k + c_, k + b] : [k + b, k + c_])); } const pc = koyu(re, .85); for (const e of K) { const h = y + .8; dort(P.cat, [[e.x1, y, e.z1], [e.x, y, e.z], [e.x, h, e.z], [e.x1, h, e.z1]], [e.nx, 0, e.nz], pc); dort(P.cat, [[e.x, y, e.z], [e.x1, y, e.z1], [e.x1, h, e.z1], [e.x, h, e.z]], [-e.nx, 0, -e.nz], pc); } if (tur === 'cam') { const h = 2.5; K.forEach((e, i) => { const q = .86, N = [e.nx, 0, e.nz], g = ([x, z]) => [cx + (x - cx) * q, cz + (z - cz) * q], [ax, az] = g([e.x, e.z]), [bx, bz] = g([e.x1, e.z1]), s = Math.max(1, Math.round(e.L * q / 2.8)); for (let j = 0; j < s; j++) { const p = t => [ax + (bx - ax) * t, az + (bz - az) * t], [x, z] = p(j / s), [X, Z] = p((j + 1) / s), u = .002, k = [[1 - u, .25 - .0], [.5, .25]]; dort(P.cp, [[X, y, Z], [x, y, z], [x, y + h, z], [X, y + h, Z]], N, renk(0xffffff), [[.748, .002], [.502, .002], [.502, .248], [.748, .248]], .7); } const k = P.cat.k; nokta(P.cat, bx + e.nx * .3, y + h, bz + e.nz * .3, [0, 1, 0], TERAS, 0, 0); nokta(P.cat, ax + e.nx * .3, y + h, az + e.nz * .3, [0, 1, 0], TERAS, 0, 0); nokta(P.cat, cx, y + h + .3, cz, [0, 1, 0], TERAS, 0, 0); P.cat.ix.push(k, k + 1, k + 2); }); } else if (yakin) { P.s.kutu(1.6, .06, 1.5, 0x141c2a, cx, y + 1, cz, toh, .6); P.me.geo(silG, 0xd6d8da, cx + 1, y + .9, cz + 1, 0, .4, 1.4, .4); } }
    }
  }
  /* cami ve kilise: gerçek taban üstüne taş duvar, kubbe, minare */
  function mabet(b, K, P, zt, r) {
    const tas = renk(0xcfc6b2), S = P.s, h = b[0] === 1 ? 7.5 : 8.5, n = K.length; let cx = 0, cz = 0, L = 0; for (const e of K) { cx += (e.x + e.x1) / 2 * e.L; cz += (e.z + e.z1) / 2 * e.L; L += e.L; } cx /= L; cz /= L;
    let ic = 99; for (const e of K) { const t = G.sinir(((cx - e.x) * (e.x1 - e.x) + (cz - e.z) * (e.z1 - e.z)) / e.L / e.L, 0, 1); ic = Math.min(ic, Math.hypot(cx - e.x - (e.x1 - e.x) * t, cz - e.z - (e.z1 - e.z) * t)); }
    const y = zt + Math.min(h, 3.5 + ic * .6);
    for (const e of K) { duvarEkle(e.x, e.z, e.x1, e.z1); dort(S, [[e.x1, e.y1 - 1, e.z1], [e.x, e.y - 1, e.z], [e.x, y, e.z], [e.x1, y, e.z1]], [e.nx, 0, e.nz], tas); const m = Math.floor(e.L / 3.4), ry = Math.atan2(e.nx, e.nz); for (let i = 0; i < m; i++) { const t = (i + .5) / m, X = e.x + (e.x1 - e.x) * t, Z = e.z + (e.z1 - e.z) * t; for (const q of [.34, .74]) S.kutu(1, (y - zt) * .25, .1, 0x1c262c, X, zt + (y - zt) * q, Z, ry, 0, 0, .3); } }
    const vs = K.map(e => new T.Vector2(e.x, e.z)), k = S.k; for (const v of vs) nokta(S, v.x, y, v.y, [0, 1, 0], tas, 0, 0); for (const [a, b_, c] of T.ShapeUtils.triangulateShape(vs, [])) { const d = (vs[b_].x - vs[a].x) * (vs[c].y - vs[a].y) - (vs[b_].y - vs[a].y) * (vs[c].x - vs[a].x); S.ix.push(k + a, ...(d > 0 ? [k + c, k + b_] : [k + b_, k + c])); }
    if (b[0] !== 1) return; const q = Math.max(1.6, ic * .86), kur = 0x6d7f82;
    S.geo(new T.CylinderGeometry(q * 1.04, q * 1.04, q * .34, 28), 0xcfc6b2, cx, y + q * .17, cz); S.geo(new T.SphereGeometry(q, 28, 12, 0, PI * 2, 0, PI / 2), kur, cx, y + q * .34, cz); P.me.geo(new T.ConeGeometry(.12, 1.3, 6), 0xc7a24a, cx, y + q * 1.34 + .6, cz);
    if (ic > 3.5) { const e = K.reduce((a, b) => a.L > b.L ? a : b), X = e.x + e.nx * -1.1 + (e.x1 - e.x) / e.L * 1.2, Z = e.z + e.nz * -1.1 + (e.z1 - e.z) / e.L * 1.2, mh = 14 + ic * 1.5; S.geo(new T.CylinderGeometry(.85, 1, mh, 14), 0xcfc6b2, X, y + mh / 2 - 1, Z); S.geo(new T.CylinderGeometry(1.5, 1, .9, 14), 0xddd5c3, X, y + mh * .68, Z); S.geo(new T.CylinderGeometry(1.5, 1.5, .8, 14, 1, true), 0xddd5c3, X, y + mh * .68 + .8, Z); S.geo(new T.ConeGeometry(1.05, 5, 14), kur, X, y + mh + 1.5, Z); P.me.geo(new T.ConeGeometry(.1, 1.2, 6), 0xc7a24a, X, y + mh + 4.5, Z); }
  }

  /* --- kurulum: kare kare, ekran donmadan --- */
  async function kur(ilerle) {
    for (const adres of G.haritaVeri ? [] : R.adres) await new Promise((ok, hata) => { const s = document.createElement('script'); s.src = adres; s.onload = ok; s.onerror = () => hata(new Error('harita verisi yüklenemedi')); document.head.append(s); });
    V = G.haritaVeri; const F = G.cepheVeri, A = cizgiYap(V.rota[0]), C = D.cepheler; if (!V.ekli) { V.ekli = 1; for (const c of F.ek) V.bina.push([0, 2, 7, 0, c, '3111', {}, 1]); sokakDuzelt(F, A); } H = coz(V.izgara[5], Uint16Array); hucre = new Map(); guncelle = []; kok = new T.Group(); kok.userData.kal = true; let t0 = performance.now(); const nefes = async o => { if (performance.now() - t0 > 40) { ilerle(o); await new Promise(f => setTimeout(f)); t0 = performance.now(); } };
    const M = D.mal, du = dukkanYap(), avluM = M.kaldirim, adlar = [], adNo_ = (s, z = '#14509a', r = '#ffffff') => { const i = adlar.findIndex(a => a[0] === s && a[1] === z); return i < 0 ? adlar.push([s, z, r]) - 1 : i; };
    adNo = adNo_; ana = V.rota.map(cizgiYap); C.adlar = V.adlar; C.kur();
    // zemin parçaları; yol ayrıca bir resme çizilir: tekerin yolda mı kaldırımda mı olduğu ve küçük harita buradan okunur
    const P0 = V.parca.map(([X, Z, q, b]) => ({ X, Z, b: coz(b, Int16Array), q: Object.fromEntries(Object.entries(q).map(([a, [v, i]]) => [a, [coz(v, Int16Array), coz(i, Uint16Array)]])) }));
    const x0 = Math.min(...P0.map(p => p.X)), z0 = Math.min(...P0.map(p => p.Z)), x1 = Math.max(...P0.map(p => p.X)) + KARE, z1 = Math.max(...P0.map(p => p.Z)) + KARE;
    { const w = (x1 - x0) * 2, h = (z1 - z0) * 2, c = document.createElement('canvas'); c.width = w; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(w * h); for (let y = 0; y < h; y += 512) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, 512); x.setTransform(2, 0, 0, 2, -x0 * 2, -z0 * 2 - y); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = .3; x.beginPath(); for (const p of P0) { const q = p.q.y; if (!q || (p.Z + KARE - z0) * 2 < y || (p.Z - z0) * 2 > y + 512) continue; for (let i = 0; i < q[1].length; i += 3) for (let e = 0; e < 3; e++) { const k = q[1][i + e] * 2; x[e ? 'lineTo' : 'moveTo'](p.X + q[0][k] / 20, p.Z + q[0][k + 1] / 20); } } x.fill(); x.stroke(); const im = x.getImageData(0, 0, w, Math.min(512, h - y)).data; for (let i = 3, k = y * w; i < im.length; i += 4) d[k++] = im[i] > 127 ? 1 : 0; await nefes(.02); } maske = { x: x0, z: z0, w, h, d }; c.width = c.height = 0; }
    const TUR = { y: [M.asfalt, 0, 9, renk(0xddd6ca)], k: [M.kaldirim, .15, 1.9, renk(0xcfc2b6)], a: [avluM, .14, 3.2, renk(0x8a857c)], c: [M.cim, .17, 6, DUZ], r: [M.kaldirim, .1, 2.2, renk(0x8f8c86)] }, parcalar = new Map(), pa = (x, z) => { const a = Math.floor(x / KARE) + ',' + Math.floor(z / KARE); if (!parcalar.has(a)) parcalar.set(a, { X: Math.floor(x / KARE) * KARE, Z: Math.floor(z / KARE) * KARE, ce: new Yigin(), mo: new Yigin(), s: new Yigin(), me: new Yigin(), du: new Yigin(), cat: new Yigin(), cp: new Yigin(), vt: new Yigin(), bo: new Yigin(), ta: new Yigin(), yer: [] }); return parcalar.get(a); };
    const BORD = renk(0xb0aba0); let say = 0;
    for (const p of P0) {
      const P = pa(p.X + 1, p.Z + 1);
      for (const [ad, [v, ix]] of Object.entries(p.q)) { const [m, dy, ol, c] = TUR[ad], n = v.length / 2, g = new T.BufferGeometry(), po = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2), co = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = p.X + v[i * 2] / 20, z = p.Z + v[i * 2 + 1] / 20, N = egimN(x, z); po.set([x, yuk(x, z) + dy, z], i * 3); no.set(N, i * 3); uv.set([x / ol, z / ol], i * 2); co.set([c.r, c.g, c.b], i * 3); }
        g.setAttribute('position', new T.BufferAttribute(po, 3)); g.setAttribute('normal', new T.BufferAttribute(no, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(co, 3)); g.setAttribute('isik', new T.BufferAttribute(new Float32Array(n), 1)); g.setIndex(new T.BufferAttribute(ix, 1)); const k = new T.Mesh(g, m); k.receiveShadow = true; k.renderOrder = ad === 'c' ? 0 : 2; P.yer.push(k); }
      for (let i = 0; i < p.b.length; i += 4) { const ax = p.X + p.b[i] / 20, az = p.Z + p.b[i + 1] / 20, bx = p.X + p.b[i + 2] / 20, bz = p.Z + p.b[i + 3] / 20, u = Math.hypot(bx - ax, bz - az), nx = (bz - az) / u, nz = -(bx - ax) / u, ya = yuk(ax, az), yb = yuk(bx, bz), e = .2; /* dışa (kaldırıma) doğru: nx,nz */ dort(P.s, [[ax, ya - .05, az], [bx, yb - .05, bz], [bx, yb + .17, bz], [ax, ya + .17, az]], [-nx, 0, -nz], BORD); dort(P.s, [[ax, ya + .17, az], [bx, yb + .17, bz], [bx + nx * e, yb + .17, bz + nz * e], [ax + nx * e, ya + .17, az + nz * e]], [0, 1, 0], BORD); }
      await nefes(.02 + ++say / P0.length * .25);
    }
    say = 0; for (const b of V.bina) { let x = 0, z = 0; for (let i = 0; i < b[4].length; i += 2) { x += b[4][i]; z += b[4][i + 1]; } const n = b[4].length / 2; bina(b, pa(x / n, z / n), du); if (++say % 6 === 0) await nefes(.27 + say / V.bina.length * .4); }
    /* yol çizgileri */
    const uclar = new Map(); for (const y of V.yol) for (const k of [0, y[5].length - 2]) { const a = Math.round(y[5][k]) + ',' + Math.round(y[5][k + 1]); uclar.set(a, (uclar.get(a) || 0) + 1); } const kavsak = [...uclar].filter(q => q[1] > 2).map(q => q[0].split(',').map(Number)), BEYAZ = renk(0xd9d5c8), SARI = renk(0xd8a62a), kavU = (x, z, u) => kavsak.some(k => Math.abs(k[0] - x) < u && Math.abs(k[1] - z) < u); R.yollar = V.yol.map(y => ({ ad: y[2], rota: y[3], c: cizgiYap(y[5]) }));
    V.yol.forEach(([sinif, tek, , rota, w], i) => { if (w < 6.8 && !rota) return; const c = R.yollar[i].c; for (let s = 2; s < c.boy - 2; s += 6) { const a = c.at(s), b = c.at(Math.min(c.boy, s + 2.6)); if (kavU(a.x, a.z, 9)) continue; { const q = A.iz(a.x, a.z); if (q.u < 6 && q.s < F.son) continue; }      // fotoğrafta orta çizgi yok
       const Y = pa(a.x, a.z).bo; for (const o of sinif === 'p' ? [-w / 6, w / 6] : tek ? [] : [0]) if (yoldaMi(a.x - a.dz * o, a.z + a.dx * o)) serit(Y, a.x - a.dz * o, a.z + a.dx * o, b.x - b.dz * o, b.z + b.dx * o, .14, BEYAZ, .025); } });
    for (const [ax, az, bx, bz] of V.gecit) { const u = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / u, dz = (bz - az) / u; for (let s = .5; s < u - .3; s += 1.05) { const x = ax + dx * s, z = az + dz * s; serit(pa(x, z).bo, x - dz * -1.6, z + dx * -1.6, x - dz * 1.6, z + dx * 1.6, .52, BEYAZ, .028); } }
    for (const t of V.tram) { const c = cizgiYap(t); for (let s = 0; s < c.boy; s += 5) { const a = c.at(s), b = c.at(Math.min(c.boy, s + 5)); for (const o of [-.72, .72]) serit(pa(a.x, a.z).s, a.x - a.dz * o, a.z + a.dx * o, b.x - b.dz * o, b.z + b.dx * o, .09, renk(0x6d6f72), .13); } }
    await nefes(.7);
    /* lamba direği, sokak adı */
    const isikYer = [], rotaYol = R.yollar.filter(y => y.rota && y.ad), yolBul = (x, z, L = R.yollar) => { let en = null, u = 1e9; for (const y of L) { const q = y.c.iz(x, z); if (q.u < u) { u = q.u; en = y; } } return en; }; R.yolBul = yolBul;
    const tabela = (P, i, x, y, z, ry, w, h) => { P.ta.geo(birG, i, x, y, z, ry, w, h, 1, 0, 0, 0, (_, u, v) => [u, v]); };      // renk alanında satır numarası taşınır
    const lev = []; V.lamba.forEach(([x, z, dx, dz], i) => { const P = pa(x, z), y = yuk(x, z) + .15, ry = Math.atan2(dx, dz); P.me.geo(silG, 0x3d4247, x, y + 3.5, z, 0, .07, 7, .07); P.me.geo(silG, 0x3d4247, x, y + .4, z, 0, .12, .8, .12); P.me.kutu(.07, .07, 1.9, 0x3d4247, x + dx * .95, y + 7, z + dz * .95, ry); P.s.kutu(.26, .09, .7, 0xffd9a0, x + dx * 1.9, y + 6.95, z + dz * 1.9, ry, 0, 0, 2.2); isikYer.push(x + dx * 1.9, y + 6.8, z + dz * 1.9); duvarEkle(x, z, x, z, 1); if (i % 2 === 0) { const ad = yolBul(x, z, rotaYol)?.ad; if (ad) for (const s of [0, PI]) lev.push([adNo(ad), x + dx * .1, y + 3, z + dz * .1, ry + PI / 2 + s, 1.5, .25]); } });
    for (const s of F.lamba) { const a = A.at(s), g = 6, X = -a.dz, Z = a.dx, y = yuk(a.x, a.z) + 8.6, P = pa(a.x, a.z), ry = Math.atan2(X, Z); for (const q of [-1, 1]) P.me.kutu(.025, .025, g, 0x1c1e20, a.x + X * q * g / 2, y + .32, a.z + Z * q * g / 2, ry, q * -.1); P.s.geo(silG, 0x3b3d3e, a.x, y - .1, a.z, 0, .46, .12, .46); P.s.geo(silG, 0xffe2b0, a.x, y - .18, a.z, 0, .36, .05, .36, 0, 0, 2.2); isikYer.push(a.x, y - .3, a.z); }
    /* duraklar: gerçek yeri ve adı */
    for (const [x, z, dx, dz, , ad] of V.durak) { const X = x - dx * 1.9, Z = z - dz * 1.9, y = yuk(X, Z) + .15, P = pa(X, Z), ry = Math.atan2(dx, dz); o3.position.set(X, y, Z); o3.rotation.y = ry; o3.updateMatrix(); P.s.ust = P.me.ust = o3.matrix; P.s.kutu(4, .1, 1.7, 0x2b3338, 0, 2.5, 0); for (const s of [-1.9, 1.9]) P.me.kutu(.07, 2.5, .07, 0x555c61, s, 1.25, -.75); P.s.kutu(3.8, 1.5, .03, 0x7f99a2, 0, 1.5, -.75); P.s.kutu(3, .07, .42, 0x8a6a48, 0, .5, -.45); for (const s of [-1.2, 1.2]) P.me.kutu(.07, .5, .07, 0x555c61, s, .25, -.45); P.s.ust = P.me.ust = null; lev.push([adNo((ad || 'Durak').toLocaleUpperCase('tr') + ' DURAĞI', '#0f6b73'), X + dx * .87, y + 2.5, Z + dz * .87, ry, 3.4, .34]); duvarEkle(X - dz * 1.9 - dx * .7, Z + dx * 1.9 - dz * .7, X + dz * 1.9 - dx * .7, Z - dx * 1.9 - dz * .7, 1); }
    /* bahçe duvarı, kapalı yol bariyeri */
    for (const d of V.bahce) { const c = cizgiYap(d); for (let s = 0; s < c.boy - .2; s += 4) { const e = Math.min(c.boy, s + 4), a = c.at(s), b = c.at(e), m = [(a.x + b.x) / 2, (a.z + b.z) / 2], ry = Math.atan2(b.x - a.x, b.z - a.z), y = Math.min(yuk(a.x, a.z), yuk(b.x, b.z)), P = pa(...m), L = Math.hypot(b.x - a.x, b.z - a.z); P.s.kutu(.3, 1.9, L + .05, 0xb9b0a0, m[0], y + .55, m[1], ry); P.s.kutu(.42, .1, L + .05, 0xd6cfc0, m[0], y + 1.53, m[1], ry); for (let q = .25; q < 1; q += .25) P.me.kutu(.04, .8, .04, 0x2f3437, a.x + (b.x - a.x) * q, y + 1.95, a.z + (b.z - a.z) * q); P.me.kutu(.05, .05, L, 0x2f3437, m[0], y + 2.3, m[1], ry); duvarEkle(a.x, a.z, b.x, b.z, 1); } }
    for (const [x, z, dx, dz, w] of V.kapat) { const P = pa(x, z), ry = Math.atan2(dx, dz); for (let q = -w; q <= w; q += 1.7) { const X = x - dz * q, Z = z + dx * q, y = yuk(X, Z); P.s.kutu(1.5, .8, .35, Math.round((q + w) / 1.7) % 2 ? 0xe9e6e0 : 0xc8281e, X, y + .45, Z, ry); } }
    for (const d of V.duvar) for (let i = 0; i < d.length - 2; i += 2) duvarEkle(d[i], d[i + 1], d[i + 2], d[i + 3], 2);
    /* trafik ışıkları: gerçek yerlerinde, sırayla yanar (bu sürümde cezası yok) */
    const im = [0, 1].map(() => M.PARLAK.map(() => new T.MeshBasicMaterial({ fog: false, toneMapped: false }))); for (const [x, z, dx, dz, f] of V.isik) { const P = pa(x, z), y = yuk(x, z) + .15, ry = Math.atan2(-dx, -dz); P.me.geo(silG, 0x4a4f54, x, y + 1.9, z, 0, .08, 3.8, .08); P.s.kutu(.5, 1.45, .24, 0x15181a, x - dx * .1, y + 3.4, z - dz * .1, ry); [.44, 0, -.44].forEach((h, s) => { const m = new T.Mesh(M.topG, im[f][s]); m.position.set(x - dx * .24, y + 3.4 + h, z - dz * .24); m.rotation.y = ry; kok.add(m); }); duvarEkle(x, z, x, z, 1); }
    let sy = 0; const renkle = (f, n) => im[f].forEach((m, s) => s === n ? m.color.setRGB(...M.PARLAK[s]) : m.color.set(M.SONUK[s])); guncelle.push(dt => { sy = (sy + dt) % 22; renkle(0, sy < 9 ? 2 : sy < 11 ? 1 : 0); renkle(1, sy > 11 && sy < 20 ? 2 : sy >= 20 ? 1 : 0); });
    /* park etmiş arabalar */
    const up = new T.Vector3(0, 1, 0), N = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), bir = new T.Vector3(1, 1, 1), ar = V.arac.map(([x, z, a]) => { N.set(...egimN(x, z)); q1.setFromUnitVectors(up, N).multiply(q2.setFromAxisAngle(up, a)); const s = Math.sin(a), c = Math.cos(a), k = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([e, f]) => [x + s * e * 2.1 + c * f * .82, z + c * e * 2.1 - s * f * .82]); k.forEach((p, i) => duvarEkle(...p, ...k[(i + 1) % 4], 1)); return [new T.Matrix4().compose(new T.Vector3(x, yuk(x, z), z), q1, bir), x, z]; }); const parkG = D.arac.parkEt(ar, kok); let pb = 0; guncelle.push(dt => { if ((pb -= dt) < 0 || G.testte) { pb = .25; parkG(D.kamera.position, Math.min(190, D.kalite.uzak() * 1.1)); } });
    /* ağaçlar */
    const ra = tohumla(99), ag = V.agac.map(([x, z]) => { duvarEkle(x, z, x, z, 1); return { x, z, y: yuk(x, z) + .1, b: .72 + ra() * .35, tur: ra() < .6 ? 1 : 0, r: ra() * 6.3 }; }); const agG = new T.Group(); kok.add(agG); guncelle.push(D.agacDik(ag, agG)); await nefes(.75);
    /* güzergâh okları */
    hatlar = V.rota.map((d, yon) => { const c = cizgiYap(d), Y = new Yigin(), r = renk(0xffffff); for (let s = 12; s < c.boy - 6; s += 15) { const a = c.at(s); if (!yon && s < F.son) { a.x += a.dz * .8; a.z -= a.dx * .8; } const P = [[0, 1.5], [.8, .2], [.28, .2], [.28, -1.5], [-.28, -1.5], [-.28, .2], [-.8, .2]].map(([X, Z]) => { const x = a.x + a.dx * Z - a.dz * X, z = a.z + a.dz * Z + a.dx * X; return [x, yuk(x, z) + .04, z]; }), k = Y.k; for (const p of P) nokta(Y, ...p, [0, 1, 0], r, 0, 0); Y.ix.push(k, k + 6, k + 1, k + 3, k + 2, k + 5, k + 3, k + 5, k + 4); }
      const m = Y.bitir(kok, new T.MeshBasicMaterial({ color: 0xffb400, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }), false, false); m.visible = false; c.oklar = m;
      // dönüşler: 24 metrede yönün ne kadar değiştiği
      c.donus = []; for (let s = 14; s < c.boy - 14; s += 3) { const a = c.at(s - 12), b = c.at(s + 12), q = Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz), l = c.donus[c.donus.length - 1]; if (Math.abs(q) < .62) continue; if (l && s - l.s < 24) { if (Math.abs(q) > Math.abs(l.q)) Object.assign(l, { s, q }); } else c.donus.push({ s, q }); } return c; });
    /* yığınları çizime çevir */
    for (const l of lev) tabela(pa(l[1], l[3]), ...l); const taM = tabelaYap(adlar), gizle = []; say = 0;
    for (const P of parcalar.values()) {
      const g = new T.Group(); kok.add(g); for (const k of P.yer) { k.geometry.computeBoundingSphere(); g.add(k); }
      // tabela satırı renkten okunup uv'ye yazılır
      { const r = new T.Color(); for (let i = 0; i < P.ta.k; i++) { r.setRGB(P.ta.c[i * 3], P.ta.c[i * 3 + 1], P.ta.c[i * 3 + 2]); [P.ta.t[i * 2], P.ta.t[i * 2 + 1]] = taM.yer(r.getHex(), P.ta.t[i * 2], P.ta.t[i * 2 + 1]); P.ta.c.fill(1, i * 3, i * 3 + 3); } }
      for (const [Y, m, kat, golge] of [[P.ce, M.cepheMat, 9, true], [P.mo, M.modernMat, 9, true], [P.cat, M.duzMat, 9, true], [P.cp, C.mat, 9, true], [P.vt, C.vit, 1.3, false], [P.s, M.duzMat, 1.1, true], [P.me, M.metalMat, .75, true], [P.du, du, 1.3, false], [P.bo, M.boyaMat, .9, false], [P.ta, taM, .6, false]]) if (Y.k) { const k = Y.bitir(g, m, golge), b = k.geometry.boundingSphere; if (m === M.boyaMat) k.renderOrder = 3; if (kat < 9) gizle.push([k, b.center.x, b.center.z, b.radius * .75, kat]); Y.p = Y.n = Y.c = Y.t = Y.w = Y.ix = null; }
      P.g = g; P.r = KARE * .9; await nefes(.75 + ++say / parcalar.size * .22);
    }
    kok.traverse(m => { if (m.isMesh) { m.updateMatrix(); m.matrixAutoUpdate = false; } if (m.isMesh && m.material !== M.boyaMat) m.layers.enable(1); });
    let gb = 0; guncelle.push(() => { if (gb++ % 8 && !tazele) return; tazele = false; const k = D.kamera.position, U = D.kalite.uzak(), F = G.dokunmatik ? 330 : 520; for (const P of parcalar.values()) P.g.visible = Math.hypot(k.x - P.X - 50, k.z - P.Z - 50) < F + 70; for (const [m, x, z, r, c] of gizle) m.visible = Math.hypot(k.x - x, k.z - z) - r < U * c * (m.visible ? 1.1 : 1); });
    /* gece ışıkları */
    { const ek = { map: D.haleDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending }, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(isikYer, 3)); const h = new T.Points(g, new T.PointsMaterial({ ...ek, color: 0xffb45e, size: 4.2 })), yr = new T.InstancedMesh(new T.PlaneGeometry(22, 22).rotateX(-PI / 2), new T.MeshBasicMaterial({ ...ek, color: 0xff9d45, polygonOffset: true, polygonOffsetFactor: -4 }), isikYer.length / 3), m = new T.Matrix4(); for (let i = 0; i < isikYer.length / 3; i++) { const x = isikYer[i * 3], z = isikYer[i * 3 + 2]; N.set(...egimN(x, z)); yr.setMatrixAt(i, m.compose(new T.Vector3(x, yuk(x, z) + .2, z), q1.setFromUnitVectors(up, N), bir)); } yr.frustumCulled = false; kok.add(h, yr); guncelle.push(() => { const g = D.gece; h.visible = yr.visible = g > .02; h.material.opacity = g * .9; yr.material.opacity = g * .7; du.emissiveIntensity = .1 + g * 1.5; C.vit.emissiveIntensity = .22 + g * 1.1; taM.emissiveIntensity = .12 + g * .8; }); }
    /* küçük harita resmi */
    { const o = .8, c = document.createElement('canvas'); c.width = (x1 - x0) * o; c.height = (z1 - z0) * o; const x = c.getContext('2d'); x.setTransform(o, 0, 0, o, -x0 * o, -z0 * o); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#39434a'; for (const b of V.bina) { x.beginPath(); for (let i = 0; i < b[4].length; i += 2) x[i ? 'lineTo' : 'moveTo'](b[4][i], b[4][i + 1]); x.fill(); } x.strokeStyle = '#8b979f'; for (const y of R.yollar) { x.lineWidth = y.rota ? 11 : 6; x.beginPath(); y.c.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); } R.resim = { c, o, x0, z0 }; }
    ilerle(.98); await new Promise(f => setTimeout(f));
  }

  /* --- giriş, çıkış --- */
  R.gir = async ilerle => {
    R.kuruluyor = true; try { await kur(ilerle); } finally { R.kuruluyor = false; } if (!depo) { depo = D.depo = new T.Group(); depo.visible = false; depo.userData.kal = true; sahne.add(depo); }
    for (const o of [...sahne.children]) if (!o.userData.kal) depo.add(o); sahne.add(kok);
    eskiW = { W: D.W, L: D.L, yonW: D.yonW, yonL: D.yonL, zemin: D.zemin, hava: D.hava, tum: { ...G.durum } }; Object.assign(D, { W: (x, z) => ({ x, z }), L: (x, z) => ({ x, z }), yonW: (x, z, dx, dz) => ({ x: dx, z: dz }), yonL: (x, z, dx, dz) => ({ x: dx, z: dz }), zemin, hava: 'gunes' });
    gezen.length = 0; for (let i = 0; i < (G.dokunmatik ? 20 : 34); i++) gezen.push({ g: D.arac.insan(), yok: 1 });
    D.u.karart.value = 1; R.acik = true; R.saat = 9.2; $('oyun').classList.add('gercek'); bus.engelli = 0; bus.ozelKamera = null; yaziYaz('gun', 'Deneme'); haritaCiz(); R.basa(0); for (const s of G.sistemler) if (s.gercek) s.guncelle?.(0); R.adim(0); D.insanlar(0); D.isit(); R.adim(0);
  };
  /* kaldırımda yürüyenler: minibüsün çevresinde, güzergâh boyunca */
  const gezen = [], bosMu = (x, z) => { let t = 1; if (yoldaMi(x, z)) return 0; for (const [ax, az, bx, bz] of yakinDuvar(x, z)) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, q = L ? G.sinir(((x - ax) * dx + (z - az) * dz) / L, 0, 1) : 0; if (Math.hypot(x - ax - dx * q, z - az - dz * q) < .42) t = 0; } return t; };
  const kaldirim = (c, s, yan, o0) => { const a = c.at(s); for (let i = 0; i < 16; i++) { const o = (o0 || 3) + (i % 2 ? -1 : 1) * (i + 1 >> 1) * .3; if (o < 2.4) continue; const x = a.x - a.dz * o * yan, z = a.z + a.dx * o * yan; if (bosMu(x, z)) return [x, z, o]; } return null; };
  function gez(dt) {
    const c = hatlar[R.yon]; for (const g of gezen) {
      if (g.yok || Math.abs(g.s - s0) > 110) { for (let i = 0; i < 6; i++) { g.s = G.sinir(s0 + G.rast(-30, 90), 1, c.boy - 1); g.yan = Math.random() < .5 ? 1 : -1; const k = kaldirim(c, g.s, g.yan, G.rast(4, 5)); if (k) { g.o = k[2]; g.y = Math.random() < .5 ? 1 : -1; g.hiz = Math.random() < .2 ? 0 : G.rast(.9, 1.4); g.yok = 0; break; } } g.g.visible = !g.yok; if (g.yok) continue; }
      g.s += g.y * g.hiz * dt; const k = kaldirim(c, g.s, g.yan, g.o); if (!k || g.s < 1 || g.s > c.boy - 1) { g.y *= -1; g.s += g.y * g.hiz * dt * 2; if (!k && (g.t = (g.t || 0) + 1) > 20) { g.yok = 1; g.t = 0; } continue; }
      g.t = 0; const u = Math.abs(k[2] - g.o) > 1 ? 1 : Math.min(1, dt * 3); g.o += (k[2] - g.o) * u; const a = c.at(g.s), x = a.x - a.dz * g.o * g.yan, z = a.z + a.dx * g.o * g.yan; g.g.position.set(x, yuk(x, z) + .15, z); g.g.rotation.y = g.hiz ? Math.atan2(a.dx * g.y, a.dz * g.y) : Math.atan2(a.dz * g.yan, -a.dx * g.yan);
    }
  }
  R.cik = () => {
    for (const g of gezen) g.g.removeFromParent(); gezen.length = 0;
    if (R.acik) { Object.assign(D, { W: eskiW.W, L: eskiW.L, yonW: eskiW.yonW, yonL: eskiW.yonL, zemin: eskiW.zemin, hava: eskiW.hava }); for (const o of [...depo.children]) sahne.add(o); }
    D.u.karart.value = 0; D.tabanY = 0; R.acik = false; $('oyun').classList.remove('gercek');
    if (kok) { kok.removeFromParent(); const ort = new Set(Object.values(D.mal)); kok.traverse(m => { if (!m.geometry) return; if (!m.geometry.userData.ortak && m.geometry !== D.mal.topG && !m.isInstancedMesh) m.geometry.dispose(); if (m.isInstancedMesh) { m.dispose(); const g = m.geometry; if (!g.userData.ortak) { if (m.material.map !== D.haleDoku) { g.attributes = {}; g.index = null; } g.dispose(); } }      // ağaç kafesleri şehirle ortak: yalnız bu kopya bırakılır
      if (!m.isInstancedMesh && !ort.has(m.material) && m.material.map && m.material !== D.arac.cam && m.material.emissiveMap) { m.material.map.dispose(); m.material.emissiveMap.dispose(); m.material.dispose(); } }); kok = null; }
    R.yollar = R.resim = maske = hucre = hatlar = null; guncelle = []; G.haritaVeri = G.cepheVeri = null; for (const m of [D.cepheler.mat, D.cepheler.vit]) { m.map.dispose(); m.roughnessMap?.dispose(); m.dispose(); } G.durum.mod = 'menu'; G.gunHazirla(G.durum.gece); G.anaMenu();
  };
  const yaziYaz = (id, s) => { $(id).textContent = s; };
  const koy = s => { const c = hatlar[R.yon], a = c.at(s), o = !R.yon && s < G.cepheVeri.son ? -.6 : 1.6; let x = a.x - a.dz * o, z = a.z + a.dx * o; if (!yoldaMi(x, z) || yakinDuvar(x, z).some(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? G.sinir(((x - ax) * dx + (z - az) * dz) / L, 0, 1) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t) < 2; })) { x = a.x; z = a.z; } bus.koy(x, z, a.dx, a.dz); bus.hiz = bus.dir = 0; bus.gidis = bus.yon; bus.kapi = false; s0 = s; egX = egZ = 0; ipu = ''; bus.kameraSifirla(); tazele = true; for (const q of G.sistemler) if (q.gercek) q.guncelle?.(0); for (const f of guncelle) f(0); };      // yeni yerin parçaları hemen görünür olsun
  R.basa = yon => { R.yon = yon; hatlar.forEach((h, i) => h.oklar.visible = i === yon); sira = 0; metre = sure = R.kaza = 0; vardi = false; koy(8); G.durum.metre = 0; };
  R.yolaKoy = () => koy(Math.min(s0, hatlar[R.yon].boy - 40));
  R.ozet = () => `${R.yon ? 'Yusufpaşa – Kocamustafapaşa' : 'Kocamustafapaşa – Yusufpaşa'}, ${Math.round(s0).toLocaleString('tr-TR')} / ${Math.round(hatlar[R.yon].boy).toLocaleString('tr-TR')} m.`;
  let uzakta = 0, yolAd = '', yb = 0;
  R.adim = dt => {
    if (dt) { R.saat = Math.min(21.5, R.saat + dt / 300); sure += dt; } D.tabanY = bus.poz.y; for (const f of guncelle) f(dt); gez(dt);
    const c = hatlar[R.yon], { x, z } = bus.poz; let q = c.iz(x, z, s0 - 60, s0 + 90); if (q.u > 25) q = c.iz(x, z); if (q.u < 25) s0 = q.s; uzakta = q.u;
    if (!vardi && c.boy - s0 < 22 && q.u < 14 && Math.abs(bus.hiz) < 14) { vardi = true; const dk = Math.max(1, Math.round(sure / 60)); G.yay('gercekVaris', { yer: R.yon ? 'Kocamustafapaşa' : 'Yusufpaşa', m: `${Math.round(c.boy).toLocaleString('tr-TR')} metrelik yolu ${dk} dakikada bitirdin${R.kaza ? `, ${R.kaza} kez çarptın` : ', hiç çarpmadın'}.`, sonra: R.yon ? 'Yeniden Yusufpaşa’ya' : 'Dönüş yoluna geç' }); }
  };
  R.ipucu = () => { if (ipu) { const s = ipu; if (Math.abs(bus.hiz) > 3) ipu = ''; return s; } return uzakta > 25 ? 'Hattan çıktın. Haritadaki sarı yola dön' : sure < 9 && s0 < 30 ? (G.dokunmatik ? 'Gaza bas, sarı okları izle' : 'W ile sür, sarı okları izle') : ''; };
  let hk = null, hb = 0; const haritaCiz = () => { hk = $('harita').getContext('2d'); };
  R.hud = (dt, yaz) => {
    const s = R.saat; yaz('saat', `${String(Math.floor(s)).padStart(2, '0')}:${String(Math.floor(s % 1 * 6) * 10).padStart(2, '0')}`); yaz('hiz', String(Math.round(Math.abs(bus.hiz) * 3.6)));
    if ((hb += dt) < (G.dokunmatik ? .1 : .03)) return; hb = 0; const { x, z } = bus.poz, c = hatlar[R.yon];
    if (++yb % 5 === 1) yolAd = R.yolBul(x, z)?.ad || ''; const d = c.donus.find(q => q.s > s0 + 2), u = d ? d.s - s0 : 1e9;
    yaz('sokak', yolAd); yaz('siradaki', `${R.yon ? 'Kocamustafapaşa' : 'Yusufpaşa'} ${Math.max(0, Math.round((c.boy - s0) / 10) * 10).toLocaleString('tr-TR')} m${u < 160 ? `, ${Math.max(0, Math.round(u / 10) * 10)} m sonra ${d.q > 0 ? 'sağa' : 'sola'}` : ''}`);
    const k = R.resim, W = 260, Hh = $('harita').height, o = .62; hk.clearRect(0, 0, W, 400); hk.save(); hk.translate(W / 2, Hh / 2); hk.scale(o, o); hk.translate(-x, -z); hk.drawImage(k.c, k.x0, k.z0, k.c.width / k.o, k.c.height / k.o); hk.strokeStyle = '#ffb52e'; hk.lineWidth = 8; hk.lineJoin = hk.lineCap = 'round'; hk.beginPath(); c.p.forEach((p, i) => hk[i ? 'lineTo' : 'moveTo'](...p)); hk.stroke(); hk.fillStyle = '#2b9fb0'; for (const a of V.durak) { hk.beginPath(); hk.arc(a[0], a[1], 8, 0, 7); hk.fill(); } const e = c.at(c.boy); hk.fillStyle = '#e23a24'; hk.beginPath(); hk.arc(e.x, e.z, 13, 0, 7); hk.fill(); hk.restore();
    hk.save(); hk.translate(W / 2, Hh / 2); hk.rotate(PI - bus.yon + PI); hk.fillStyle = '#fff'; hk.strokeStyle = '#11161a'; hk.lineWidth = 3; hk.beginPath(); hk.moveTo(0, 14); hk.lineTo(9, -9); hk.lineTo(-9, -9); hk.closePath(); hk.stroke(); hk.fill(); hk.restore();
  };
  R.test = { gezen, yuk, zemin, yoldaMi, hat: () => hatlar[R.yon], get s() { return s0; }, get u() { return uzakta; }, koy, kok: () => kok };
}
