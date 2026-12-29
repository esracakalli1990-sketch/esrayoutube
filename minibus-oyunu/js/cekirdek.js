/* Çekirdek: ortak durum, olaylar ve sistem kaydı.
   Yeni özellik eklemek için: G.sistem({ kur(){}, gunBasi(){}, guncelle(dt){} })
   Sistemler birbirine G.on('olay', fn) / G.yay('olay', veri) ile haber verir. */
{
  const dinleyen = {};
  G.sistemler = [];
  G.sistem = s => (G.sistemler.push(s), s);
  G.on = (ad, fn) => (dinleyen[ad] ||= []).push(fn);
  G.yay = (ad, veri) => (dinleyen[ad] || []).forEach(fn => fn(veri));

  G.rast = (a, b) => a + Math.random() * (b - a);
  G.sec = d => d[Math.floor(Math.random() * d.length)];
  G.sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  G.soz = (tur, d = '') => G.sec(G.ayar.soz[tur]).replace('{d}', d);

  // Kalıcı kayıt (bu tarayıcıda). Alan eklerken varsayılanı buraya yaz.
  const ANAHTAR = 'musait-kayit';
  const bos = () => ({ gun: 1, para: G.ayar.baslangicPara, seviye: { motor: 0, koltuk: 0, klima: 0, muavin: 0 }, memnuniyet: 70, rekor: 0 });
  G.kayit = bos();
  try {
    const k = JSON.parse(localStorage.getItem(ANAHTAR));
    if (k) G.kayit = { ...bos(), ...k, seviye: { ...bos().seviye, ...k.seviye } };
  } catch {}
  G.kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(G.kayit)); } catch {} };
  G.sifirla = () => { G.kayit = bos(); G.kaydet(); };

  G.durum = { mod: 'menu', gecen: 0 };   // mod: menu | oyun | dur | sonuc
  G.yeniGun = () => Object.assign(G.durum, { gecen: 0, hasilat: 0, tasinan: 0, ceza: 0, hasar: 0, metre: 0, kacan: 0 });
  G.yeniGun();
  G.memnun = m => { G.kayit.memnuniyet = G.sinir(G.kayit.memnuniyet + m, 0, 100); };

  G.saat = () => {
    const a = G.ayar;
    return a.saatBas + (a.saatSon - a.saatBas) * Math.min(1, G.durum.gecen / a.gunSuresi);
  };
}
