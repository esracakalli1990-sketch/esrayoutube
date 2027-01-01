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

  // Kalıcı kayıt (bu tarayıcıda). Alan eklerken varsayılanı buraya yaz.
  // Uygulamada Android'in kalıcı deposu (KayitDefteri), tarayıcıda localStorage.
  G.depo = window.KayitDefteri ? { oku: a => KayitDefteri.oku(a), yaz: (a, d) => KayitDefteri.yaz(a, d) } : { oku: a => { try { return localStorage.getItem(a); } catch { return null; } }, yaz: (a, d) => { try { localStorage.setItem(a, d); return true; } catch { return false; } } };
  const ANAHTAR = 'musait-kayit';
  const bos = () => ({ gun: 1, para: G.ayar.baslangicPara, seviye: { motor: 0, koltuk: 0, klima: 0, muavin: 0, turbo: 0, fren: 0, kaporta: 0, sase: 0 }, lastik: 'normal', lastikler: ['normal'], memnuniyet: 70, rekor: 0,
    yakit: 1, arac: { tip: 'emektar', km: G.ayar.araclar.emektar.km, alis: G.ayar.araclar.emektar.km, bakim: G.ayar.araclar.emektar.km, ariza: 0 }, yedek: null, borc: null,
    sus: Object.fromEntries(Object.keys(G.ayar.sus).map(a => [a, 0])), sahip: [], yazim: '', enerji: 100, sofor: { xp: 0, beceri: { dayan: 0, dil: 0, usta: 0, cevre: 0 } }, radyo: { kanal: 1, ses: .7 } });
  G.kayit = bos();
  try {
    const k = JSON.parse(G.depo.oku(ANAHTAR));
    if (k) G.kayit = { ...bos(), ...k, seviye: { ...bos().seviye, ...k.seviye }, arac: { ...bos().arac, ...k.arac }, sus: { ...bos().sus, ...k.sus }, radyo: { ...bos().radyo, ...k.radyo }, sofor: { xp: k.sofor?.xp || 0, beceri: { ...bos().sofor.beceri, ...k.sofor?.beceri } } };
  } catch {}
  G.kaydet = () => G.depo.yaz(ANAHTAR, JSON.stringify(G.kayit));
  G.sifirla = () => { G.kayit = bos(); G.kaydet(); };

  // Oyuncunun ayarları: kayıttan ayrı durur, "Baştan başla" bunları silmez.
  const TERCIH = 'musait-tercih';
  G.tercih = { yon: 'tus', hassas: 1, boy: 1, serit: true, uyari: true, titre: true, kalite: -1, kare: 60, kamera: 0 };      // kalite -1: otomatik
  try { Object.assign(G.tercih, JSON.parse(G.depo.oku(TERCIH))); } catch {}
  G.tercihKaydet = () => G.depo.yaz(TERCIH, JSON.stringify(G.tercih));

  G.durum = { mod: 'menu', gecen: 0 };   // mod: menu | oyun | dur | aksam
  G.yeniGun = (gece = false) => Object.assign(G.durum, { gece, kapandi: false, gecen: 0, hasilat: 0, tasinan: 0, ceza: 0, hasar: 0, metre: 0, son: false, asama: gece ? 'hat' : 'cikis', gider: { yakit: 0, tamir: 0, yikama: 0, ikram: 0, yemek: 0 }, yolVerilen: 0 });
  // asama: cikis (otoparktan hatta) | hat | yikama (mesai bitti, yıkamaya gidiliyor)
  G.vardiya = () => G.ayar.vardiya[G.durum.gece ? 'gece' : 'gunduz'];
  G.gunNo = () => G.kayit.gun - (G.durum.gece ? 1 : 0);       // gece vardiyası biten günün devamıdır (gün sayısı akşam hesabında artar)
  G.tip = () => G.ayar.araclar[G.kayit.arac.tip];
  G.giderler = () => { const d = G.durum, g = d.gider; return d.ceza + d.hasar + g.yakit + g.tamir + g.yikama + g.ikram + g.yemek; };
  G.kasa = () => G.kayit.para + (G.durum.kapandi ? 0 : G.durum.hasilat - G.giderler());      // o anda eldeki para
  G.yeniGun();
  G.memnun = m => { G.kayit.memnuniyet = G.sinir(G.kayit.memnuniyet + m, 0, 100); };

  /* Ekran: telefonda oyun hep yan durur. Telefon dik tutulursa (ve sistem
     yönü kilitletmiyorsa) bütün oyun CSS ile 90 derece çevrilir. */
  G.dokunmatik = matchMedia('(pointer:coarse)').matches;
  G.ekran = { w: innerWidth, h: innerHeight };
  G.ekranOlc = () => {
    const w = innerWidth, h = innerHeight, cevir = G.dokunmatik && h > w, k = document.getElementById('oyun');
    G.ekran = cevir ? { w: h, h: w } : { w, h };
    k.style.width = G.ekran.w + 'px'; k.style.height = G.ekran.h + 'px';
    k.style.transform = cevir ? `translateX(${w}px) rotate(90deg)` : '';
    k.classList.toggle('dokunmatik', G.dokunmatik); k.classList.toggle('uygulama', !!G.uygulama); k.classList.toggle('alcak', G.ekran.h < 520); k.classList.toggle('dar', G.ekran.w < 700);
  };
  // Kullanıcı dokunuşundan çağrılmalı. Desteklenmeyen yerde sessizce geçer.
  G.uygulama = !!window.Capacitor?.isNativePlatform?.();        // telefona kurulu uygulama: tam ekranı ve yönü Android tarafı ayarlar
  G.tamEkran = async () => {
    if (G.uygulama) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch {}
  };

  G.saat = () => {
    if (G.gercek?.acik) return G.gercek.saat;
    const v = G.vardiya();                                    // gece 24'ü geçer: 25 = 01:00
    return v.bas + (v.son - v.bas) * Math.min(1, G.durum.gecen / v.sure);
  };
}
