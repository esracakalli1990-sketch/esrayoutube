/* Market: gerçek parayla oyun parası. Ödemeyi Google Play alır; telefondaki karşılığı android/…/MarketPlugin.java.
   Deneme: tarayıcıda ve deneme APK'sinde para çekilmez, paket doğrudan eklenir. Mağaza sürümünde deneme kapalıdır:
   Play'e ulaşılamazsa hiçbir şey satılmaz, bedava para da verilmez. */
{
  const DEFTER = 'musait-market', L = G.ayar.market, P = () => window.Capacitor?.Plugins?.Market;
  let defter = { islenen: [], toplam: 0 }; try { Object.assign(defter, JSON.parse(G.depo.oku(DEFTER))); } catch {}
  const M = G.market = {
    urunler: [], durum: '', mesgul: false, deneme: false, aldi: () => defter.toplam > 0,
    async baglan() {
      M.durum = ''; G.yay('market');
      const denemeAc = () => { M.deneme = true; M.urunler = L.map(p => ({ ...p, fiyat: p.deneme })); G.yay('market'); };
      if (!G.uygulama) return denemeAc();
      try {
        const { deneme, urunler } = await P().urunler({ idler: L.map(p => p.id) });
        if (deneme) return denemeAc();
        M.urunler = L.flatMap(p => { const u = urunler.find(u => u.id === p.id); return u ? [{ ...p, fiyat: u.fiyat }] : []; });
        if (!M.urunler.length) M.durum = 'Paketler şu an satışta değil. Sonra tekrar dene.'; else await P().bekleyenler();
      } catch { M.durum = 'Google Play\'e bağlanılamadı. İnternetini ve Play hesabını kontrol et.'; }
      G.yay('market');
    },
    async al(id) {
      if (M.mesgul) return; const p = L.find(p => p.id === id); if (!p) return;
      if (M.deneme) { ekle(p, 'Deneme: '); return; }
      M.mesgul = true; M.durum = ''; G.yay('market');
      try { const { sonuc } = await P().al({ id }); M.durum = { iptal: 'Satın alma iptal edildi, para çekilmedi.', bekliyor: 'Ödeme onay bekliyor. Onaylanınca para kendiliğinden eklenir.', hata: 'Satın alma olmadı. Tekrar deneyebilirsin.' }[sonuc] || M.durum; }
      catch { M.durum = 'Satın alma başlatılamadı. Tekrar dene.'; }
      M.mesgul = false; G.yay('market');
    }
  };
  function ekle(p, on = '') { G.kayit.para += p.para; const oldu = G.kaydet(); G.ses.para?.(); M.durum = `${on}${p.para.toLocaleString('tr-TR')} ₺ kasana eklendi. Hayırlı olsun!`; G.yay('market'); return oldu; }
  /* Ödenmiş satın alma (yeni ya da yarım kalmış). Önce para kaydedilir, sonra Play'e "teslim edildi" denir;
     arada uygulama kapanırsa aynı satın alma yeniden gelir, defterde olduğu için ikinci kez eklenmez. */
  M.teslim = async ({ jeton, id, adet = 1 }) => {
    const p = L.find(p => p.id === id); if (!jeton || !p) return;
    if (!defter.islenen.includes(jeton)) { defter.islenen = [...defter.islenen, jeton].slice(-60); defter.toplam++; if (!ekle({ ...p, para: p.para * adet })) return; G.depo.yaz(DEFTER, JSON.stringify(defter)); }
    try { await P().teslimEdildi({ jeton }); } catch {}
  };
  if (G.uygulama && P()) { P().addListener('satinAlindi', M.teslim); M.baglan(); }
}
