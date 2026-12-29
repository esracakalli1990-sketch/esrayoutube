/* Para işleri: galeri, banka kredisi, senet, süsleme. Arayüz bunları çağırır, kurallar burada. */
{
  const A = G.ayar, yuvar = v => Math.round(v / 10) * 10;
  const P = G.para = {
    // tur: pesin | kredi | senet. Uygun değilse nedenini, uygunsa planı döndürür.
    teklif(tip, tur) {
      const k = G.kayit, t = A.araclar[tip], takas = G.tip().takas;
      if (k.arac.tip === tip) return { hata: 'Zaten bununla çalışıyorsun' }; if (k.borc) return { hata: 'Önce borcun bitsin' };
      if (tur === 'pesin') { const tutar = t.fiyat - takas; return { ode: tutar, yazi: `Eskisini ${takas.toLocaleString('tr-TR')} ₺ sayarız`, hata: k.para < tutar && 'Para yetmiyor' }; }
      if (tur === 'kredi') { const c = A.kredi, taksit = yuvar(t.fiyat * (1 + c.faiz) / c.gun); return { ode: 0, borc: { tur, taksit, adet: c.gun, aralik: 1 }, yazi: `${c.gun} akşam ${taksit.toLocaleString('tr-TR')} ₺`, hata: k.gun < c.enAzGun ? `${c.enAzGun}. günden sonra` : k.memnuniyet < c.enAzMemnun && `Memnuniyet en az ${c.enAzMemnun} olmalı` }; }
      const s = A.senet, pes = yuvar(t.fiyat * s.pesinat), taksit = yuvar((t.fiyat - pes) * (1 + s.fark) / s.adet); return { ode: pes, borc: { tur, taksit, adet: s.adet, aralik: s.aralik }, yazi: `Peşinat ${pes.toLocaleString('tr-TR')} ₺, haftada bir ${taksit.toLocaleString('tr-TR')} ₺, ${s.adet} senet`, hata: k.para < pes && 'Peşinat yetmiyor' };
    },
    al(tip, tur) {
      const q = P.teklif(tip, tur), k = G.kayit, t = A.araclar[tip]; if (q.hata) return false;
      k.para -= q.ode; k.yedek = q.borc ? { ...k.arac } : null; if (q.borc) k.borc = { ...q.borc, kalan: q.borc.adet, bas: k.gun, gecikme: 0 };
      k.arac = { tip, km: t.km, alis: t.km, bakim: t.km, ariza: 0, gun0: k.gun }; k.yakit = 1; G.kaydet(); G.bus.modelKur(); return true;
    },
    // akşam hesabında çağrılır: vadesi gelen taksidi keser. { tutar, mesaj, soz }
    aksam(gun) {
      const k = G.kayit, b = k.borc; if (!b || gun < b.bas || (gun - b.bas + 1) % b.aralik) return null; const ad = b.tur === 'kredi' ? 'Kredi taksidi' : 'Senet', kisi = b.tur === 'kredi' ? 'banka' : 'galeri';
      if (k.para >= b.taksit) {
        k.para -= b.taksit; b.kalan--; if (b.kalan > 0) return { ad, tutar: b.taksit };
        const takas = k.yedek ? A.araclar[k.yedek.tip].takas : 0; k.para += takas; k.borc = k.yedek = null; return { ad, tutar: b.taksit, mesaj: `Borcun bitti! Eski minibüsü de sattın: +${takas.toLocaleString('tr-TR')} ₺` };
      }
      if (++b.gecikme < 3) return { ad, tutar: 0, mesaj: `${ad} ödenemedi (${b.gecikme}. gecikme). Üçüncüde araç geri alınır.`, soz: kisi + '.gecikti' };
      k.arac = k.yedek || k.arac; k.borc = k.yedek = null; G.bus.modelKur(); return { ad, tutar: 0, mesaj: 'Üç ödeme gecikti, araç geri alındı. Eski minibüsle devam.', soz: 'galeri.geri' };
    },
    borcYazi() { const b = G.kayit.borc; return b ? `${b.tur === 'kredi' ? 'Kredi' : 'Senet'}: ${b.kalan} × ${b.taksit.toLocaleString('tr-TR')} ₺ kaldı` : ''; },
    sus(a, i) {
      const k = G.kayit, s = A.sus[a], ad = a + i, var_ = i === 0 || k.sahip.includes(ad); if (!var_) { if (k.para < s.fiyat) return false; k.para -= s.fiyat; k.sahip.push(ad); G.ses.para(); }
      k.sus[a] = i; G.kaydet(); G.bus.modelKur(); return true;
    }
  };
}
