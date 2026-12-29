/* Oyun döngüsü ve gün akışı. */
{
  const { cizici, sahne, kamera } = G.dunya, d = G.durum;
  const boyut = () => {
    G.ekranOlc(); const { w, h } = G.ekran;
    cizici.setSize(w, h, false); kamera.aspect = w / h; kamera.fov = kamera.aspect < 1 ? 72 : 60; kamera.updateProjectionMatrix();
  };
  addEventListener('resize', boyut); boyut();

  G.gunBasla = () => { G.yeniGun(); G.sistemler.forEach(s => s.gunBasi?.()); G.bus.kameraSifirla(); d.mod = 'oyun'; };
  G.gunBitir = () => {
    const k = G.kayit, yakit = Math.round(d.metre * G.ayar.yakitMetre), kar = d.hasilat - yakit - d.ceza - d.hasar;
    const r = { gun: k.gun, hasilat: d.hasilat, tasinan: d.tasinan, yakit, ceza: d.ceza, hasar: d.hasar, kar, rekor: kar > k.rekor };
    d.mod = 'sonuc'; k.para += kar; k.gun++; if (r.rekor) k.rekor = kar; G.kaydet(); G.yay('gunSonu', r); G.gunSonu(r);
  };
  G.adim = dt => {
    if (d.mod === 'dur') return;
    if (d.mod === 'oyun' && (d.gecen += dt) >= G.ayar.gunSuresi) G.gunBitir();
    for (const s of G.sistemler) s.guncelle?.(dt);
  };
  G.sistemler.forEach(s => s.kur?.());
  G.anaMenu();
  let once = performance.now();
  const dongu = t => {
    const dt = Math.min(.05, (t - once) / 1000); once = t;
    if (!G.testte) G.adim(dt);
    cizici.render(sahne, kamera); requestAnimationFrame(dongu);
  };
  requestAnimationFrame(dongu);
}
