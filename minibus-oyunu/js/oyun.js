/* Oyun döngüsü ve gün akışı. */
{
  const { cizici, sahne, kamera } = G.dunya, d = G.durum;
  const boyut = () => {
    cizici.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = kamera.aspect < 1 ? 72 : 60; 
    // dik telefonda sahneyi yukarı kaydır: alttaki para paneli yolu kapatmasın
    if (kamera.aspect < 1) kamera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .1, innerWidth, innerHeight); else kamera.clearViewOffset();
    kamera.updateProjectionMatrix();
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
