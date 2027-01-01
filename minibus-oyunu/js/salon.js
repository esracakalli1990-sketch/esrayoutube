/* Minibüsün içi: koltuklar, oturan ve ayakta giden yolcular, şoför.
   R.salon koltukları modelin yığınına ekler; yolcular G.yolcu.icerde listesine bakıp yerleştirilir. Yerel eksen: +z ön, -x kapı tarafı. */
{
  const D = G.dunya, { T } = D, R = D.arac, TABAN = .46, OTURAK = .9;
  // [x, z]: kapının karşısı ve yanı boş, ortası koridor, en arkada dörtlü sıra
  const KOLTUK = [[.66, -.12], [.2, -.12], [.66, -.86], [.2, -.86], [-.66, -.86], [.66, -1.6], [.2, -1.6], [-.66, -1.6], [.69, -2.32], [.23, -2.32], [-.23, -2.32], [-.69, -2.32]], ON = [-.48, 1.12], SOFOR = [.5, 1.12];
  const AYAKTA = [[-.6, .2, 1.2], [-.22, -.35, 1.4], [-.22, -1.1, -1.5], [-.2, .42, -.4], [-.22, -1.78, 1.6]];

  R.salon = (P, g, cam, V, { kumas: [kumas, kenar] = [0x7a2430, 0xd8c23a], icIsik = 0xffe2b0 } = {}) => {
    P.kutu(1.86, .04, 3.6, 0x34383b, 0, TABAN - .03, -.95);
    const kol = 0x1c1f22, L = .06;
    for (const [x, z] of KOLTUK) {
      P.kutu(.43, .12, .44, kumas, x, OTURAK - .07, z + .04, 0, 0, 0, L); P.kutu(.43, .62, .1, kumas, x, OTURAK + .27, z - .25, 0, -.14, 0, L); P.kutu(.27, .17, .08, kumas, x, OTURAK + .68, z - .32, 0, -.14, 0, L);
      P.kutu(.36, OTURAK - TABAN - .12, .06, kol, x, (OTURAK + TABAN) / 2 - .06, z); P.kutu(.34, .035, .03, kenar, x, OTURAK + .56, z - .35, 0, 0, 0, L);
    }
    for (const s of [-1, 1]) P.kutu(.03, .03, 2.9, 0xc9cdd0, s * .3 - .12, 2.24, -1.1, 0, 0, 0, L); for (const z of [.36, -1.24]) P.kutu(.035, 1.8, .035, 0xe0a21a, -.42, 1.35, z, 0, 0, 0, L);      // tutunma boruları
    P.kutu(.3, .03, .7, icIsik, 0, 2.3, -.9, 0, 0, 0, 1);      // tavan lambası
    // camlar: gövdedeki pencere boşluklarına oturan koyu saydam yüzeyler
    const pc = (w, h, x, y, z, r) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), cam); m.position.set(x, y, z); m.rotation.y = r; g.add(m); };
    for (const s of [-1, 1]) for (const [z, y, a, b] of V.yan || []) pc(a * 2, b * 2, s * .95, y, z, s * Math.PI / 2); if (V.arka) { const [x, y, a, b] = V.arka; pc(a * 2, b * 2, x, y, -2.78, Math.PI); }
  };

  const oturt = (no, [x, z], y, yon, poz) => { const p = R.insan(no, poz); p.arac = true; G.bus.grup.add(p); p.position.set(x, y, z); p.rotation.y = yon; return p; };
  let sofor = null; const yerler = [ON, ...KOLTUK].map(k => ({ k, y: null })), ayak = AYAKTA.map(k => ({ k, y: null }));
  const bosalt = s => { s.g?.removeFromParent(); s.g = s.y = null; };
  const KALCA = .42;        // oturma hareketinin tabure yüksekliği
  const yerles = (s, y) => { s.y = y; const a = s.k.length > 2; s.g = oturt(y.no, s.k, (a ? TABAN : (s.k === ON ? .98 : OTURAK) - KALCA) - G.bus.alcak, a ? s.k[2] : 0, a ? '' : 'koltuk'); s.g.ayakta = a; };
  G.salon = { yerler, ayak };
  G.sistem({ gercek: true, guncelle() {
    const L = G.yolcu.icerde, kam = G.ayar.kamera[G.bus.kamera], icerden = !!kam.ic && G.durum.mod === 'oyun';
    if (!sofor) sofor = oturt(R.ROL.sofor, SOFOR, .98 - KALCA, 0, 'koltuk');
    for (const s of [...yerler, ...ayak]) if (s.y && !L.includes(s.y)) bosalt(s);
    const oturan = new Set([...yerler, ...ayak].map(s => s.y));
    for (const y of L) if ((y.bindi || y.sure > 5) && !oturan.has(y)) { const s = yerler.find(s => !s.y) || ayak.find(s => !s.y); if (!s) break; yerles(s, y); }
    const a = ayak.find(s => s.y), b = a && yerler.find(s => !s.y); if (b) { const y = a.y; bosalt(a); yerles(b, y); }      // boşalan koltuğa ayaktaki oturur
    // tepeden bakınca içerisi görünmez; içeriden bakarken ayaktakiler yolu kapatmasın
    const gor = G.bus.kamera !== 1; sofor.visible = G.durum.mod !== 'aksam' && gor && (G.bus.kamera !== 2 || G.durum.mod === 'menu'); for (const s of yerler) if (s.g) s.g.visible = gor; for (const s of ayak) if (s.g) s.g.visible = gor && !icerden;
  } });
}
