/* İnsanlar. Model ve hareketler js/insanlar.js (üretilmiş). R.insan(no) sahneye boş bir grup koyar; oyun yalnız onu taşır.
   Kare başına D.insanlar(dt): hızına bakıp hareketi seçer (yürü, bekle), herkesi kişi başına tek çizimle ekrana verir.
   g.poz = 'otur' | 'omuz' | 'konus' | 'tamir' verilirse o hareket oynar. Kemik matrisleri dokuda durur, hesabı ekran kartı yapar. */
{
  const D = G.dunya, { T, sahne, kamera } = D, R = D.arac, V = G.insanVeri, EN = 1008, KB = 21, SIG = 16;
  const ham = Uint8Array.from(atob(V.bin), c => c.charCodeAt(0)).buffer; V.bin = '';
  // ses: replikler.js'teki kişi numarası. rol: yolcu ve yaya olarak çıkmaz
  const SES = [5, 4, 5, 4, 6, 5, 5, 4, 4, 4, 5, 5, 1, 2, 2, 1, 7, 3, 1, 7, 0, 0, 1, 3, 5, 5, 1, 4, 7, 0, 3, 0, 4, 3, 3, 7];
  const ROL = R.ROL = { dede: 13, mustafa: 29, cem: 31, garson: 30, usta: 33, pompaci: 34, sofor: 35 }, COCUK = [24, 25, 26], EK = { 13: ['otur', 'omuz', 'konus'], 29: ['otur', 'omuz', 'konus'], 31: ['otur', 'omuz', 'konus'], 33: ['tamir'], 34: ['konus'] };
  const HERKES = V.kisi.map((_, i) => i).filter(i => ![13, 29, 31, 33, 34, 35].includes(i));

  /* kemik dokusu: her kişinin her karesi için 21 hazır matris */
  let kare = 0; const K = V.kisi.map((k, no) => {
    const e = k.f ? '_k' : '_e', o = { klip: {}, no }; for (const a of ['yuru', 'dur', 'bekle', 'bak', ...(EK[no] || [])]) { const c = V.klip[a + e] || V.klip[a]; o.klip[a] = { c, bas: kare, n: c[2], sure: c[3], atla: 1 }; kare += c[2]; }
    { const c = V.klip[no === ROL.sofor ? 'masa' : 'otur']; o.klip.koltuk = { c, bas: kare, n: 6, sure: c[3], atla: c[2] / 6 }; kare += 6; } return o;      // minibüste oturan: altı kare yeter
  });
  const doku = new Uint16Array(EN * Math.ceil(kare / SIG) * 4), yarim = T.DataUtils.toHalfFloat;
  const bagla = k => { const b = V.kisi[k].b; return Array.from({ length: KB }, (_, i) => { const q = b.slice(i * 12, i * 12 + 12); return new T.Matrix4().set(q[0], q[3], q[6], q[9], q[1], q[4], q[7], q[10], q[2], q[5], q[8], q[11], 0, 0, 0, 1); }); };
  const yer = m => new T.Vector3().setFromMatrixPosition(m), bacak = B => yer(B[15]).distanceTo(yer(B[16])) + yer(B[16]).distanceTo(yer(B[17])), REF = [bacak(bagla(21)), bacak(bagla(6))];
  { const W = Array.from({ length: KB }, () => new T.Matrix4()), q = new T.Quaternion(), p = new T.Vector3(), bir = new T.Vector3(1, 1, 1), m = new T.Matrix4();
    for (const o of K) {
      const B = bagla(o.no), ters = B.map(b => b.clone().invert()), yerel = B.map((b, i) => i ? yer(m.multiplyMatrices(ters[V.at[i]], b)) : null), oran = bacak(B) / REF[V.kisi[o.no].f], ayak = Math.min(B[17].elements[13], B[20].elements[13]); o.oran = oran;
      for (const ad in o.klip) {
        const { c, bas, n, atla } = o.klip[ad], Q = new Int16Array(ham, c[0], c[2] * KB * 4), P = new Int16Array(ham, c[1], c[2] * 3), ayakta = !['otur', 'omuz', 'koltuk'].includes(ad); let alt = 9; const cik = [];
        for (let f = 0; f < n; f++) for (let i = 0; i < KB; i++) {
          const F = f * atla, j = (F * KB + i) * 4; q.set(Q[j] / 32767, Q[j + 1] / 32767, Q[j + 2] / 32767, Q[j + 3] / 32767);
          if (!i) W[0].compose(p.set(P[F * 3], P[F * 3 + 1], P[F * 3 + 2]).multiplyScalar(oran / 8000), q, bir); else W[i].multiplyMatrices(W[V.at[i]], m.compose(yerel[i], q, bir));
          if (i === 17 || i === 20) alt = Math.min(alt, W[i].elements[13]); cik.push(m.multiplyMatrices(W[i], ters[i]).elements.slice());
        }
        const dy = ayakta ? ayak - alt : 0;
        cik.forEach((e, s) => { let t = ((bas + Math.floor(s / KB)) * KB + s % KB) * 12; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) doku[t++] = yarim(e[k * 4 + r] + (k === 3 && r === 1 ? dy : 0)); });
      }
    }
  }
  const kemik = { value: new T.DataTexture(doku, EN, doku.length / EN / 4, T.RGBAFormat, T.HalfFloatType) }; kemik.value.needsUpdate = true;

  /* malzeme: iki ortak doku, gölge için ayrı derinlik malzemesi */
  const ONCE = `attribute vec4 ki, ka; attribute vec3 anim; uniform highp sampler2D kemik;
    mat4 kem(float f, float b) { int p = int(f + .5) * 63 + int(b + .5) * 3; ivec2 c = ivec2(p % ${EN}, p / ${EN}); vec4 x = texelFetch(kemik, c, 0), y = texelFetch(kemik, c + ivec2(1, 0), 0), z = texelFetch(kemik, c + ivec2(2, 0), 0); return mat4(x.x, y.x, z.x, 0., x.y, y.y, z.y, 0., x.z, y.z, z.z, 0., x.w, y.w, z.w, 1.); }
    mat4 durus(float f) { return kem(f, ki.x) * ka.x + kem(f, ki.y) * ka.y + kem(f, ki.z) * ka.z; }\n`;
  const ANA = 'void main() {\n mat4 dm = durus(anim.x) * (1. - anim.z) + durus(anim.y) * anim.z;', KON = 'vec3 transformed = (dm * vec4(position * 2.2, 1.)).xyz;';
  const salon = { value: new T.Vector3(0, -99, 0) };      // minibüsün ortası: gece tavan lambası içeridekileri aydınlatır
  const mat = [0, 1].map(i => {
    const t = new T.TextureLoader().load(`doku/insan-${i}.webp`); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const m = D.malzeme({ map: t, vertexColors: false, roughness: .88, envMapIntensity: .75, alphaTest: .45, side: T.DoubleSide }), ilk = m.onBeforeCompile;
    m.onBeforeCompile = s => {
      ilk(s); s.uniforms.kemik = kemik; s.uniforms.salon = salon;
      s.vertexShader = ONCE + s.vertexShader.replace('void main() {', ANA).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mat3(dm) * normal;')
        .replace(/#include <begin_vertex>\n vIsik = isik;.*/, `${KON} vIsik = 0.; vYer = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vNw = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;`);
      s.fragmentShader = s.fragmentShader.replace('float krM = kar *', 'float krM = kar * .4 *').replace('#include <common>', '#include <common>\n uniform vec3 salon;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * gece * .17 * smoothstep(2.7, 1.9, distance(vYer, salon));');       // omuza, saça az kar
    };
    m.customProgramCacheKey = () => 'insan'; return m;
  });
  const golge = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  golge.onBeforeCompile = s => { s.uniforms.kemik = kemik; s.vertexShader = ONCE + s.vertexShader.replace('void main() {', ANA).replace('#include <begin_vertex>', KON); }; golge.customProgramCacheKey = () => 'insanGolge';

  /* her kişi ve ayrıntı düzeyi için bir çizim; aynı kişiden en çok COK tane */
  const COK = 10, SEVIYE = [13, 34, 110];
  for (const o of K) o.cizim = V.kisi[o.no].g.map(([a, n, b, m], s) => {
    const g = new T.BufferGeometry(), i16 = new Int16Array(ham, a, n * 12), i8 = new Int8Array(ham, a, n * 24), u8 = new Uint8Array(ham, a, n * 24), u16 = new Uint16Array(ham, a, n * 12);
    const al = (Tip, kay, boy, adim, sira) => { const d = new Tip(n * boy); for (let i = 0; i < n; i++) for (let k = 0; k < boy; k++) d[i * boy + k] = kay[i * adim + sira + k]; return d; };
    g.setAttribute('position', new T.BufferAttribute(al(Int16Array, i16, 4, 12, 0), 4, true)); g.setAttribute('normal', new T.BufferAttribute(al(Int8Array, i8, 4, 24, 8), 4, true)); g.setAttribute('uv', new T.BufferAttribute(al(Uint16Array, u16, 2, 12, 6), 2, true));
    g.setAttribute('ki', new T.BufferAttribute(al(Uint8Array, u8, 4, 24, 16), 4)); g.setAttribute('ka', new T.BufferAttribute(al(Uint8Array, u8, 4, 24, 20), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(ham.slice(b, b + m * 2)), 1));
    const x = new T.InstancedMesh(g, mat[V.kisi[o.no].a], COK); g.setAttribute('anim', x.anim = new T.InstancedBufferAttribute(new Float32Array(COK * 3), 3)); x.anim.setUsage(T.DynamicDrawUsage); x.instanceMatrix.setUsage(T.DynamicDrawUsage);
    x.instanceColor = new T.InstancedBufferAttribute(new Float32Array(COK * 3).fill(1), 3); x.customDepthMaterial = golge; x.castShadow = s < 2; x.receiveShadow = true; x.frustumCulled = false; x.userData.kal = true; x.count = 0; x.visible = false; sahne.add(x); return x;
  });

  let canli = []; const say = new Array(K.length).fill(0), BOS = ['dur', 'bekle', 'bak'];
  // az görülen kişiler öne alınır, aynı yüz yan yana gelmesin
  const secKisi = () => { say.fill(0); for (const g of canli) if (g.parent) say[g.no]++; let en = -1; for (let i = 0; i < 6; i++) { const n = G.sec(HERKES); if (G.durum.gece && COCUK.includes(n)) continue; if (en < 0 || say[n] < say[en]) en = n; } return en < 0 ? HERKES[0] : en; };
  R.insan = (no = secKisi(), poz = '') => {
    const g = new T.Group(); Object.assign(g, { no, kisi: SES[no], kadin: V.kisi[no].f, poz, h: { ad: '', faz: Math.random(), a: 0, b: 0, k: 0, gec: 1, son: 0, x: 1e9, z: 0, hiz: 0, bos: G.sec(BOS) } }); g.scale.setScalar(G.rast(.97, 1.04)); sahne.add(g); canli.push(g); return g;
  };

  const yerV = new T.Vector3(), v = new T.Vector3(), ileri = new T.Vector3(), sag = new T.Vector3();
  D.insanlar = dt => {
    if (G.bus) salon.value.set(G.bus.poz.x - Math.sin(G.bus.yon) * .7, G.bus.poz.y + 1.5, G.bus.poz.z - Math.cos(G.bus.yon) * .7);
    let olu = false; kamera.updateMatrixWorld(); const e = kamera.matrixWorld.elements; ileri.set(-e[8], -e[9], -e[10]); sag.set(e[0], e[1], e[2]);
    const ek = D.kalite.seviye > 0 || !G.dokunmatik ? 1 : .7, genis = Math.tan(kamera.fov * Math.PI / 360) * kamera.aspect * 1.08;
    for (const o of K) for (const x of o.cizim) { x.count = 0; x.disarida = false; } let aracta = false;
    for (const g of canli) {
      if (!g.parent) { olu = true; continue; } const h = g.h, o = K[g.no]; let p = g.position; if (g.arac) { if (!aracta) { g.parent.updateMatrixWorld(); aracta = true; } p = yerV.copy(p).applyMatrix4(g.parent.matrixWorld); }
      // hangi hareket
      const q = g.position, yol = Math.hypot(q.x - h.x, q.z - h.z); h.x = q.x; h.z = q.z;
      if (dt > 0) { h.hiz += ((yol < 2 ? Math.min(6, yol / dt) : 0) - h.hiz) * Math.min(1, dt * 14); let ad = g.poz || (h.hiz > .3 ? 'yuru' : h.bos); if (!o.klip[ad]) ad = 'dur';
        if (ad !== h.ad) { h.gec = h.ad ? 0 : 1; h.a = h.son; h.ad = ad; if (ad !== 'yuru') h.faz = g.poz === 'omuz' ? 0 : h.faz; }
        const c = o.klip[ad]; h.faz += ad === 'yuru' ? (yol < 2 ? yol : 0) / (c.c[4] * o.oran * g.scale.x) : dt / c.sure;
        if (h.faz >= 1) { h.faz %= 1; if (!g.poz && ad !== 'yuru') h.bos = G.sec(BOS); } h.gec = Math.min(1, h.gec + dt / .25); }
      if (!g.visible || !h.ad || g.parent === D.depo) continue;
      v.copy(p).sub(kamera.position); v.y = 0; const z = v.dot(ileri), y = Math.abs(v.dot(sag)), u = v.length(); if (z < -6 || y > Math.max(0, z) * genis + 7 || u > SEVIYE[2] * ek) continue;
      const c = o.klip[h.ad], f = h.faz * c.n, f0 = Math.floor(f) % c.n; let A = c.bas + f0, B = c.bas + (f0 + 1) % c.n, m = f - Math.floor(f); h.son = m < .5 ? A : B; if (h.gec < 1) { B = h.son; h.son = h.gec > .5 ? B : h.a; A = h.a; m = h.gec * h.gec * (3 - 2 * h.gec); }
      const x = o.cizim[u < (g.arac ? 3.2 : SEVIYE[0]) * ek ? 0 : u < SEVIYE[1] * ek ? 1 : 2]; if (!g.arac) x.disarida = true; if (x.count >= COK) continue; g.updateMatrixWorld(); x.setMatrixAt(x.count, g.matrixWorld); x.anim.setXYZ(x.count++, A, B, m);
    }
    for (const o of K) for (const x of o.cizim) if (x.visible = x.count > 0) { x.castShadow = x.disarida && x !== o.cizim[2]; x.instanceMatrix.needsUpdate = true; x.anim.needsUpdate = true; }
    if (olu) canli = canli.filter(g => g.parent);
  };
}
