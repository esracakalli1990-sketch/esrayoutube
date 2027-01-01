/* Oyun döngüsü ve gün akışı: otopark → hat → yıkama ve çay → (gece vardiyası → yıkama) → uyku → otopark. */
{
  const { kamera } = G.dunya, d = G.durum;
  const boyut = G.boyut = () => {
    G.ekranOlc(); const { w, h } = G.ekran;
    G.dunya.boyutla(w, h); kamera.aspect = w / h; kamera.fov = kamera.aspect < 1 ? 72 : 60; kamera.updateProjectionMatrix();
  };
  addEventListener('resize', boyut); G.dunya.kalite.uygula(G.dunya.kalite.seviye);

  G.gunHazirla = (gece = false) => { G.dunya.kalite.gunBasi(); G.yeniGun(gece); G.sistemler.forEach(s => s.gunBasi?.()); G.bus.kameraSifirla(); };
  G.gunBasla = gece => { G.gunHazirla(gece); G.yay('gunBasladi'); d.mod = 'oyun'; };
  // son yolcu indi: oyun sürer, minibüs yıkamaya çekilir
  G.yikamayaGit = () => {
    if (d.asama === 'yikama') return; d.asama = 'yikama'; d.son = true; G.dunya.hat.oklar.visible = false; G.rota.hedefle('yikama'); G.yay('soz', { m: 'Mesai bitti! Yıkamaya çek, çaylar hazır', t: 'iyi' }); G.ses.zil();
  };
  G.gunBitir = () => G.aksam.gir(true);      // menüden: yolu atlayıp doğrudan yıkamaya
  G.adim = dt => {
    if (d.mod === 'dur') return;
    if (G.gercek.acik) { if (d.mod === 'oyun') G.gercek.adim(dt); for (const s of G.sistemler) if (s.gercek) s.guncelle?.(dt); return; }
    if (d.mod === 'oyun' && !(G.bakim.ariza && G.bus.engelli === 2) && (d.gecen += dt) >= G.vardiya().sure + (G.yolcu.icerde.length ? 90 : 0) && d.asama !== 'yikama') { G.yolcu.bosalt(); G.yikamayaGit(); }
    for (const s of G.sistemler) s.guncelle?.(dt);
  };
  G.sistemler.forEach(s => s.kur?.());
  G.anaMenu(); G.adim(0); G.dunya.insanlar(0); G.dunya.isit();
  let once = performance.now();
  const dongu = t => {
    // telefonda boşuna 120 kare çizilmez; "Sabit 30" seçiliyse her kare eşit aralıkla gelir
    if (t - once < (G.tercih.kare === 30 ? 28 : G.dokunmatik ? 10 : 0)) { requestAnimationFrame(dongu); return; }
    const gercek = (t - once) / 1000, dt = Math.min(.05, gercek); once = t;
    const p0 = performance.now(); if (!G.testte) G.adim(dt);
    G.dunya.insanlar(d.mod === 'dur' || G.testte ? 0 : dt);
    if (G.gercek.kuruluyor) { requestAnimationFrame(dongu); return; }      // mahalle kurulurken çizim bekler, kurulum çabuk biter
    G.dunya.kalite.hazirla(); G.dunya.ciz(); G.dunya.kalite.is += (performance.now() - p0 - G.dunya.kalite.is) * .05; G.dunya.kalite.olc(gercek); requestAnimationFrame(dongu);
  };
  requestAnimationFrame(dongu);
}
