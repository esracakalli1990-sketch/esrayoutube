/* Yol bulma: G.rota.hedefle('yikama' | 'pompa' | null). Yola mavi oklar dizer, tarif verir.
   Yalnız sağ şeritten girilebilen kapılar hedeflenir; geriye dönüş istenmez. */
{
  const D = G.dunya, { T, sahne } = D, { n, ara } = G.ayar.izgara, YON = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const okG = new T.ShapeGeometry(new T.Shape([[0, 1.7], [1, .3], [.36, .3], [.36, -1.5], [-.36, -1.5], [-.36, .3], [-1, .3]].map(p => new T.Vector2(...p)))); okG.rotateX(Math.PI / 2); okG.index.array.reverse();
  const N = 26, oklar = new T.InstancedMesh(okG, new T.MeshBasicMaterial({ color: 0x35b4ff, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, side: T.DoubleSide, toneMapped: false }), N); oklar.frustumCulled = false; oklar.count = 0; oklar.layers.enable(1); sahne.add(oklar);
  const o = new T.Object3D(), icinde = (i, j) => i >= 0 && j >= 0 && i < n && j < n;
  const R = G.rota = { hedef: null, yol: [], hedefle(ad) { this.hedef = ad; sure = 0; if (!ad) { this.yol = []; oklar.count = 0; } } }; let sure = 0;
  // bulunduğumuz kenarın sonundaki kavşak ve yön
  function konum() {
    const l = G.bus.l, f = l.f, y = YON.map(([dx, dz], k) => [f.x * dx + f.z * dz, k]).sort((a, b) => b[0] - a[0])[0][1], [dx, dz] = YON[y];
    const u = dx ? l.x * dx : l.z * dz, d = Math.ceil((u - 6) / ara) * ara, i = Math.round((dx ? d * dx : l.x) / ara), j = Math.round((dz ? d * dz : l.z) / ara);
    return icinde(i, j) ? { i, j, y } : { i: G.sinir(i, 0, n - 1), j: G.sinir(j, 0, n - 1), y };
  }
  const icerde = () => { const c = D.mekan[R.hedef].ic, l = G.bus.l; return l.x > c[0] && l.x < c[1] && l.z > c[2] && l.z < c[3]; };
  function bul(kapilar) {
    if (icerde()) return [];
    const b = konum(), l = G.bus.l, kapi = k => ({ x: k.x, z: k.z });
    for (const k of kapilar) {      // zaten o kapının kenarındaysak ve kapı öndeyse dümdüz git
      const dx = Math.sign(k.b[0] - k.a[0]), dz = Math.sign(k.b[1] - k.a[1]); if (k.b[0] === b.i && k.b[1] === b.j && YON[b.y][0] === dx && YON[b.y][1] === dz && (k.x - l.x) * dx + (k.z - l.z) * dz > -5) return [kapi(k)];
    }
    const anahtar = q => q.i + ',' + q.j + ',' + q.y, once = new Map([[anahtar(b), null]]), sira = [b];
    while (sira.length) {
      const q = sira.shift();
      for (let y = 0; y < 4; y++) {
        if (y === (q.y + 2) % 4) continue; const i = q.i + YON[y][0], j = q.j + YON[y][1]; if (!icinde(i, j)) continue;
        const k = kapilar.find(k => k.a[0] === q.i && k.a[1] === q.j && k.b[0] === i && k.b[1] === j), r = { i, j, y };
        if (k) { const yol = [kapi(k)]; for (let p = q; p; p = once.get(anahtar(p))) yol.unshift({ x: p.i * ara, z: p.j * ara, kav: true }); return yol; }
        if (!once.has(anahtar(r))) { once.set(anahtar(r), q); sira.push(r); }
      }
    }
    return [];
  }
  function diz() {
    let k = 0; const koy = (x, z, dx, dz) => { if (k >= N || !R.yol.length) return; const w = D.W(x, z), f = D.yonW(x, z, dx, dz); o.position.set(w.x, D.zemin(x, z) + .03, w.z); o.rotation.y = Math.atan2(f.x, f.z); o.updateMatrix(); oklar.setMatrixAt(k++, o.matrix); };
    const l = G.bus.l; let a = l;
    R.yol.forEach((b, q) => {
      const son = q === R.yol.length - 1, X = b.x - a.x, Z = b.z - a.z, dx = Math.abs(X) > Math.abs(Z) ? Math.sign(X) : 0, dz = dx ? 0 : Math.sign(Z), eks = dx ? Math.round(a.z / ara) * ara : Math.round(a.x / ara) * ara, boy = dx ? Math.abs(X) : Math.abs(Z);
      for (let s = a.kav ? 13 : 9; s < boy - (son ? 4 : 11); s += 9) koy(dx ? a.x + dx * s : eks - dz * 3, dz ? a.z + dz * s : eks + dx * 3, dx, dz);
      if (son) { const m = D.mekan[R.hedef], u = Math.hypot(m.x - b.x, m.z - b.z), gx = (m.x - b.x) / u, gz = (m.z - b.z) / u; for (let s = 2; s < u; s += 5) koy(b.x + gx * s, b.z + gz * s, gx, gz); }
      a = b;
    });
    oklar.count = k; oklar.instanceMatrix.needsUpdate = true;
  }
  R.cikis = () => {       // sabah: otoparktan hattın başladığı kapıya
    const p = D.mekan.otopark.park, g = D.mekan.otopark.kapilar[D.hat.cikis]; let k = 0; const koy = (x, z, dx, dz) => { const w = D.W(x, z), f = D.yonW(x, z, dx, dz); o.position.set(w.x, D.zemin(x, z) + .04, w.z); o.rotation.y = Math.atan2(f.x, f.z); o.updateMatrix(); oklar.setMatrixAt(k++, o.matrix); };
    if (g.x === p.x || D.hat.cikis) for (let z = p.z + 6; z < g.z + 1; z += 5) koy(p.x, z, 0, 1); else { koy(p.x, p.z + 5.5, 0, 1); for (let x = p.x + 4; x < g.x + 1; x += 5) koy(x, g.z, 1, 0); }
    oklar.count = k; oklar.instanceMatrix.needsUpdate = true;
  };
  R.tarif = () => {
    if (!R.hedef && G.durum.asama === 'cikis') return D.hat.cikis ? 'Otoparktan düz çık, sağa dön' : 'Otoparktan soldaki kapıdan çık, sağa dön';
    if (!R.hedef) return ''; const m = D.mekan[R.hedef], l = G.bus.l; if (icerde()) return `${m.ad}: içeri gir`;
    let u = 0, a = l, don = ''; R.yol.forEach((b, q) => {
      u += Math.abs(b.x - a.x) > Math.abs(b.z - a.z) ? Math.abs(b.x - a.x) : Math.abs(b.z - a.z); const s = R.yol[q + 1];
      if (!don && b.kav && s) { const x1 = Math.abs(b.x - a.x) > Math.abs(b.z - a.z) ? Math.sign(b.x - a.x) : 0, z1 = x1 ? 0 : Math.sign(b.z - a.z), x2 = Math.abs(s.x - b.x) > Math.abs(s.z - b.z) ? Math.sign(s.x - b.x) : 0, z2 = x2 ? 0 : Math.sign(s.z - b.z), c = x2 * -z1 + z2 * x1; if (c) don = `, ${Math.round(u / 10) * 10} m sonra ${c > 0 ? 'sağa' : 'sola'}`; } a = b;
    });
    return `${m.ad} ${Math.round(u / 10) * 10} m${don}`;
  };
  G.sistem({ gunBasi() { R.hedefle(null); R.cikis(); }, guncelle(dt) {
    if (!R.hedef && G.durum.mod === 'oyun' && G.durum.asama === 'cikis') { oklar.visible = true; return; }
    if (!R.hedef || G.durum.mod !== 'oyun') { oklar.visible = false; return; } oklar.visible = true;
    if ((sure -= dt) < 0) { sure = .4; R.yol = bul(D.mekan[R.hedef].kapilar); diz(); }
  } });
}
