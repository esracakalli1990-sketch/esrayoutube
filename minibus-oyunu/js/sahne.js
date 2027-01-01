/* Sahne altyapısı: çizici, kalite, birleştirilmiş kafes ("yığın"), kod ile
   üretilen dokular ve sinema efektleri (parlama, hız bulanıklığı, renk). */
{
  const T = THREE; T.ColorManagement.enabled = true;
  /* Telefon: aynı görüntüye yakın, daha ucuz ışık hesabı. Gölge 17 yerine 5 örnek, sönük spot ışık atlanır,
     mat yüzeyler gökyüzü yansımasını ikinci kez okumaz. */
  if (G.dokunmatik) {
    const C = T.ShaderChunk, degis = (ad, a, b) => { if (!C[ad].includes(a)) console.warn('kısayol yok', ad); C[ad] = C[ad].replace(a, b); };
    const g = C.shadowmap_pars_fragment, j = g.indexOf('float getShadow('), k = '#if defined( SHADOWMAP_TYPE_PCF )';
    C.shadowmap_pars_fragment = g.slice(0, j) + g.slice(j).replace(k, `#if 1
      vec2 ts = shadowRadius * .8 / shadowMapSize; shadow = (texture2DCompare(shadowMap, shadowCoord.xy, shadowCoord.z) * 2. + texture2DCompare(shadowMap, shadowCoord.xy + ts, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy - ts, shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(ts.x, -ts.y), shadowCoord.z) + texture2DCompare(shadowMap, shadowCoord.xy + vec2(-ts.x, ts.y), shadowCoord.z)) / 6.;
    #elif defined( SHADOWMAP_TYPE_PCF )`);
    const l = C.lights_fragment_begin, s0 = l.indexOf('SpotLight spotLight;'), s1 = l.indexOf('RE_Direct(', s0); C.lights_fragment_begin = l.slice(0, s1) + 'if (directLight.visible) ' + l.slice(s1);
    degis('envmap_physical_pars_fragment', 'vec3 getIBLIrradiance(', 'vec3 gokIsigi;\n vec3 getIBLIrradiance('); degis('envmap_physical_pars_fragment', 'return PI * envMapColor.rgb * envMapIntensity;', 'gokIsigi = envMapColor.rgb * envMapIntensity; return PI * gokIsigi;');
    degis('envmap_physical_pars_fragment', 'vec3 reflectVec = reflect(', 'if (roughness > .6) return gokIsigi;\n vec3 reflectVec = reflect(');
  }
  const sahne = new T.Scene();
  const cizici = new T.WebGLRenderer({ canvas: document.getElementById('sahne'), antialias: true, powerPreference: 'high-performance' });
  // ekran kartı bağlamı düşerse (telefon belleği dolunca olur) oyun kapanmasın, geri kurulsun
  cizici.domElement.addEventListener('webglcontextrestored', () => G.boyut?.());
  cizici.outputEncoding = T.sRGBEncoding; cizici.toneMapping = T.ACESFilmicToneMapping;
  cizici.shadowMap.enabled = true; cizici.shadowMap.type = T.PCFSoftShadowMap;
  const kamera = new T.PerspectiveCamera(60, 1, .3, 2200);
  const D = G.dunya = { T, sahne, cizici, kamera, gece: 0, yagmur: 0, karYagis: 0, hava: 'gunes', u: { gece: { value: 0 }, islak: { value: 0 }, kar: { value: 0 }, yanT: { value: null }, yanM: { value: new T.Matrix4() }, yanG: { value: 0 }, karart: { value: 0 }, zaman: { value: 0 } } };

  /* Kıvrım: oyun kuralları düz ızgarada işler, dünya kıvrılmış hâlde çizilir.
     W: ızgara -> dünya, L: dünya -> ızgara, yonW/yonL: aynısı yönler için,
     kati: bir binayı bozmadan yerine oturtan dönüşüm, oturt: aynısı nesne için. */
  const KV = G.ayar.kivrim, KK = Math.PI * 2 / KV.boy, kx = z => KV.en * Math.sin(KK * z + .6), kz = x => KV.en * Math.sin(KK * x + 2.1), tx = z => KV.en * KK * Math.cos(KK * z + .6), tz = x => KV.en * KK * Math.cos(KK * x + 2.1);
  const bir = (x, z) => { const u = Math.hypot(x, z) || 1; return { x: x / u, z: z / u }; };
  D.W = (x, z) => ({ x: x + kx(z), z: z + kz(x) });
  D.L = (X, Z) => { let x = X, z = Z; for (let i = 0; i < 14; i++) { const y = X - kx(z); z = Z - kz(x); x = y; } return { x, z }; };
  D.yonW = (x, z, dx, dz) => bir(dx + tx(z) * dz, dz + tz(x) * dx);
  D.yonL = (x, z, dx, dz) => { const p = tx(z), q = tz(x); return bir(dx - p * dz, dz - q * dx); };
  const sapma = (x, z, dx, dz) => { const w = D.yonW(x, z, dx, dz); return Math.atan2(w.x * dz - w.z * dx, w.x * dx + w.z * dz); };
  D.sapma = (x, z, dx, dz) => dx === undefined ? (sapma(x, z, 1, 0) + sapma(x, z, 0, 1)) / 2 : sapma(x, z, dx, dz);
  D.kati = (x, z, dx, dz) => { const w = D.W(x, z); return new T.Matrix4().makeTranslation(w.x, 0, w.z).multiply(new T.Matrix4().makeRotationY(D.sapma(x, z, dx, dz))).multiply(new T.Matrix4().makeTranslation(-x, 0, -z)); };
  D.oturt = (o, dx, dz) => { const a = D.sapma(o.position.x, o.position.z, dx, dz), w = D.W(o.position.x, o.position.z); o.position.x = w.x; o.position.z = w.z; o.rotateOnWorldAxis(new T.Vector3(0, 1, 0), a); o.updateMatrixWorld(); return o; };
  D.kivrimGLSL = x => `${KV.en.toFixed(1)} * sin(${KK.toFixed(6)} * (${x}) + 2.1)`;
  D.yer = null;      // Yigin'a eklenen parçalar için: null | kati() | 'nokta' (her köşe ayrı bükülür)

  // tekrarlanabilir rastgelelik: şehir her açılışta aynı görünsün
  let tohum = 4711;
  D.rs = (a = 0, b = 1) => { tohum = (tohum + 0x6D2B79F5) | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); };
  D.rsec = d => d[Math.floor(D.rs() * d.length)];

  /* --- dokular --- */
  const tuval = D.tuval = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
  D.doku = (c, renk = true, tekrar = true) => { const t = new T.CanvasTexture(c); if (renk) t.encoding = T.sRGBEncoding; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  // kenarları birleşen gürültü, 0..1
  D.gurultu = (N, hucre, okt = 4) => {
    const s = new Float32Array(N * N); let top = 0;
    for (let k = 0, g = 1; k < okt; k++, g *= .5, hucre *= 2) {
      const h = Math.min(hucre, N), d = Float32Array.from({ length: h * h }, () => D.rs()); top += g;
      for (let y = 0; y < N; y++) {
        const fy = y / N * h, j = fy | 0, v = fy - j, vv = v * v * (3 - 2 * v), a = j * h, b = (j + 1) % h * h;
        for (let x = 0; x < N; x++) {
          const fx = x / N * h, i = fx | 0, u = fx - i, uu = u * u * (3 - 2 * u), i2 = (i + 1) % h;
          s[y * N + x] += g * ((d[a + i] * (1 - uu) + d[a + i2] * uu) * (1 - vv) + (d[b + i] * (1 - uu) + d[b + i2] * uu) * vv);
        }
      }
    }
    for (let i = 0; i < s.length; i++) s[i] /= top; return s;
  };
  D.pikselden = (N, fn) => tuval(N, N, x => { const im = x.createImageData(N, N), d = im.data; for (let i = 0; i < N * N; i++) { const c = fn(i, i % N, i / N | 0); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); });
  D.normalden = (yuk, N, guc) => D.pikselden(N, (i, x, y) => {
    const a = (yuk[y * N + (x + 1) % N] - yuk[y * N + (x + N - 1) % N]) * guc, b = (yuk[(y + 1) % N * N + x] - yuk[(y + N - 1) % N * N + x]) * guc, l = 1 / Math.hypot(a, b, 1);
    return [(-a * l * .5 + .5) * 255, (b * l * .5 + .5) * 255, (l * .5 + .5) * 255];
  });
  D.yaziCiz = (x, s, X, Y, w, h, oran = .7, font = '800', aile = '"Baloo 2",Arial') => {
    x.textAlign = 'center'; x.textBaseline = 'middle'; let b = h * oran;
    do x.font = `${font} ${b}px ${aile},sans-serif`; while (x.measureText(s).width > w * .9 && (b -= 2) > 8);
    x.fillText(s, X + w / 2, Y + h * .54);
  };
  D.yazi = (s, zemin, renk, w = 512, h = 96) => {
    const ciz = x => { x.clearRect(0, 0, w, h); x.fillStyle = zemin; x.fillRect(0, 0, w, h); x.fillStyle = renk; D.yaziCiz(x, s, 0, 0, w, h); };
    const c = tuval(w, h, ciz), t = D.doku(c, true, false); D.yaziHazir(() => { ciz(c.getContext('2d')); t.needsUpdate = true; }); return t;
  };
  const bekleyenYazi = []; let yaziTamam = false;
  D.yaziHazir = f => yaziTamam ? f() : bekleyenYazi.push(f);
  Promise.all([500, 700, 800].map(a => document.fonts.load(`${a} 40px "Baloo 2"`, 'ağıŞÇ'))).catch(() => {}).then(() => { yaziTamam = true; bekleyenYazi.forEach(f => f()); });

  /* --- yığın: çok parçayı tek çizime indirir --- */
  const r = new T.Color(), M = new T.Matrix4(), NM = new T.Matrix3(), o = new T.Object3D(), v3 = new T.Vector3(), birim = new T.BoxGeometry(1, 1, 1);
  D.Yigin = class {
    constructor() { this.p = []; this.n = []; this.c = []; this.t = []; this.w = []; this.ix = []; this.k = 0; this.ust = null; }
    geo(g, renk, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0, isik = 0, uvFn = null) {
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); M.copy(o.matrix); if (this.ust) M.premultiply(this.ust); const nk = D.yer === 'nokta'; if (D.yer && !nk) M.premultiply(D.yer); NM.getNormalMatrix(M);
      const [a, b, c] = r.set(renk).toArray(), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, ix = g.index?.array, k0 = this.k;
      for (let i = 0; i < p.count; i++) {
        v3.fromBufferAttribute(p, i).applyMatrix4(M); if (nk) { const w = D.W(v3.x, v3.z); v3.x = w.x; v3.z = w.z; } this.p.push(v3.x, v3.y, v3.z);
        v3.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); this.n.push(v3.x, v3.y, v3.z);
        const q = uvFn ? uvFn(i, u.getX(i), u.getY(i)) : [0, 0]; this.t.push(q[0], q[1]); this.c.push(a, b, c); this.w.push(isik);
      }
      if (ix) for (let i = 0; i < ix.length; i++) this.ix.push(k0 + ix[i]); else for (let i = 0; i < p.count; i++) this.ix.push(k0 + i);
      this.k += p.count; return this;
    }
    kutu(w, h, d, renk, x, y, z, ry = 0, rx = 0, rz = 0, isik = 0, uvFn = null) { return this.geo(birim, renk, x, y, z, ry, w, h, d, rx, rz, isik, uvFn); }
    // büyük yığını bölgelere ayırır: görünmeyen bölge hiç çizilmez
    bitirParcali(ust, m, golge = true, B = 110) {
      const b = new Map();
      for (let i = 0; i < this.ix.length; i += 3) { const k = this.ix[i] * 3, a = Math.floor(this.p[k] / B) + ',' + Math.floor(this.p[k + 2] / B); let y = b.get(a); if (!y) b.set(a, y = { Y: new D.Yigin(), m: new Map() }); for (let e = 0; e < 3; e++) { const v = this.ix[i + e]; let n = y.m.get(v); if (n === undefined) { n = y.Y.k++; y.m.set(v, n); for (let q = 0; q < 3; q++) { y.Y.p.push(this.p[v * 3 + q]); y.Y.n.push(this.n[v * 3 + q]); y.Y.c.push(this.c[v * 3 + q]); } y.Y.t.push(this.t[v * 2], this.t[v * 2 + 1]); y.Y.w.push(this.w[v]); } y.Y.ix.push(n); } }
      return [...b.values()].map(y => y.Y.bitir(ust, m, golge));
    }
    bitir(ust, m, golge = true, al = true) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(this.n, a => a * 127), 3, true));
      g.setAttribute('uv', new T.Float32BufferAttribute(this.t, 2)); g.setAttribute('color', new T.BufferAttribute(Uint16Array.from(this.c, a => Math.min(1, a) * 65535), 3, true));
      g.setAttribute('isik', new T.Float32BufferAttribute(this.w, 1)); g.setIndex(this.ix); g.computeBoundingSphere();
      const k = new T.Mesh(g, m); k.castShadow = golge; k.receiveShadow = al; ust.add(k); return k;
    }
  };
  // Malzeme: köşe rengi, gece ışığı, yağmurda parlama, zemine yakın kararma
  D.malzeme = (oz = {}, { zemin = false, cephe = false } = {}) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...oz });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { gece: D.u.gece, islak: D.u.islak, yanT: D.u.yanT, yanM: D.u.yanM, yanG: D.u.yanG, kar: D.u.kar, karart: D.u.karart });
      s.vertexShader = 'attribute float isik; varying float vIsik; varying vec3 vYer, vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vIsik = isik; vYer = (modelMatrix * vec4(position, 1.)).xyz; vNw = mat3(modelMatrix) * normal;');
      let f = 'uniform float gece, islak, yanG, kar, karart; uniform sampler2D yanT; uniform mat4 yanM; varying float vIsik; varying vec3 vYer, vNw;\n' + s.fragmentShader;
      f = f.replace('#include <color_fragment>', cephe
        ? 'vec4 mk = texture2D(roughnessMap, vUv); diffuseColor.rgb *= mix(vec3(1.), vColor, mk.b); diffuseColor.rgb *= mix(.5, 1., max(karart, smoothstep(-.5, 7., vYer.y)));'
        : '#include <color_fragment>\n' + (zemin ? '' : 'diffuseColor.rgb *= mix(.62, 1., max(karart, smoothstep(-.2, 2.2, vYer.y)));'));
      if (zemin) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n float su = islak < .05 ? 0. : smoothstep(.62 - .3 * islak, .3, texture2D(roughnessMap, vYer.xz * .021).r) * smoothstep(0., .35, islak); roughnessFactor = mix(roughnessFactor * mix(1., .52, islak), .06, su * .85); diffuseColor.rgb *= mix(1., .55, max(islak * .7, su));')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(normal, geometryNormal, su * .9));');
      f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += ' + (cephe ? 'mk.r * mk.r * gece * vec3(2.1, 1.25, .55) * vIsik;' : 'vIsik * vColor * mix(.15, 3.2, gece);')
        + (!zemin ? '' : ` if (yanG > .01) {      // ıslak zeminde sokağın yansıması
          vec4 q = yanM * vec4(vYer, 1.); vec2 r = q.xy / q.w * .5 + .5 + normal.xz * vec2(.012, .02) * (1. - su); vec3 y = vec3(0.); float yay = mix(.022, .004, su);
          for (int i = -2; i <= 2; i++) y += texture2D(yanT, r + vec2(0., float(i) * yay)).rgb;
          float fr = pow(1. - clamp(dot(geometryNormal, normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += min(y * .2, vec3(3.)) * yanG * mix(.1 + .5 * fr, .22 + .75 * fr, su);
        }`));
      // kar: yukarı bakan yüzeyler beyazlar; asfaltta tekerlekler dağıttığı için parça parça kalır
      const kr = zemin ? `float krM = 0.; if (kar > 0.) { float yolda = step(vYer.y, .08), ky = texture2D(roughnessMap, vYer.xz * .013).r + texture2D(roughnessMap, vYer.zx * .11).g * .35; krM = kar * mix(.93, smoothstep(.74, 1., ky) * .6 + .06, yolda); }` : `float krM = kar * smoothstep(${cephe ? '.7, .9' : '.25, .8'}, normalize(vNw).y) * .93 * (1. - min(1., vIsik * 2.));`;
      f = f.replace('#include <roughnessmap_fragment>', kr + ' if (kar > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .65, .73), krM);\n#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .92, krM);');
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'm' + zemin + cephe; return m;
  };

  /* --- sinema efektleri --- */
  const kendi = new T.Camera(), dortgen = new T.Mesh(new T.PlaneGeometry(2, 2)); dortgen.frustumCulled = false; const eSahne = new T.Scene(); eSahne.add(dortgen);
  const pas = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v;\n' + f });
  const esik = pas({ t: { value: null } }, 'uniform sampler2D t; void main(){ vec3 c = min(texture2D(t, v).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.95, 2.2, l), 1.); }');
  const bulanik = pas({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb * .2; for (int i = 1; i < 6; i++) { float k = float(i); float w = .2 * exp(-k * k * .09) * .86; c += (texture2D(t, v + d * k).rgb + texture2D(t, v - d * k).rgb) * w; } gl_FragColor = vec4(c * .62, 1.); }');
  const son = pas({ t: { value: null }, b: { value: null }, hiz: { value: 0 }, poz: { value: 1 }, z: D.u.zaman, gece: D.u.gece }, `
    uniform sampler2D t, b; uniform float hiz, poz, z, gece;
    vec3 aces(vec3 x){ x *= .8; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 m = v - vec2(.5, .56); float u = dot(m, m); vec3 c = vec3(0.);
      float g = hiz * smoothstep(.12, .6, u) * .05, j = fract(sin(dot(v, vec2(91.7, 47.3))) * 4371.5);
      if (g > .0015) { for (int i = 0; i < 7; i++) c += texture2D(t, v - m * g * (float(i) + j) / 7.).rgb; c /= 7.; } else c = texture2D(t, v).rgb;
      c = c + texture2D(b, v).rgb * .55; c = aces(c * poz);
      float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, .98);
      c += mix(vec3(-.003, .001, .004), vec3(.02, .006, -.018), smoothstep(.1, .75, l));          // gölgeler soğuk, ışıklar sıcak
      c = mix(c, c * c * (3. - 2. * c), .16); c *= 1. - smoothstep(.16, .75, u) * .5;
      gl_FragColor = LinearTosRGB(vec4(max(c, 0.), 1.)); gl_FragColor.rgb += (fract(sin(dot(v + fract(z), vec2(12.99, 78.23))) * 43758.5) - .5) * .014;
    }`);
  /* düzlemsel yansıma: aynalanmış kamera, yalnız 1. katman, küçük çözünürlük */
  const ayna = new T.PerspectiveCamera(), hd = new T.Vector3(), ileri = new T.Vector3(); ayna.layers.set(1); let yan;
  function yansit() {
    const Y2 = 2 * (D.tabanY || 0), g = D.u.yanG.value = G.sinir((D.u.islak.value - .2) * 1.6, 0, 1); if (g < .02) { D.u.yanG.value = 0; return; }
    const k = kamera; k.updateMatrixWorld(); ayna.position.set(k.position.x, Y2 - k.position.y, k.position.z); k.getWorldDirection(ileri); hd.copy(k.position).add(ileri); hd.y = Y2 - hd.y;
    ayna.up.set(0, 1, 0).applyQuaternion(k.quaternion); ayna.up.y *= -1; ayna.lookAt(hd); ayna.projectionMatrix.copy(k.projectionMatrix); ayna.projectionMatrixInverse.copy(k.projectionMatrixInverse); ayna.updateMatrixWorld(); ayna.matrixWorldInverse.copy(ayna.matrixWorld).invert();
    D.u.yanM.value.multiplyMatrices(ayna.projectionMatrix, ayna.matrixWorldInverse);
    const gu = cizici.shadowMap.autoUpdate; cizici.shadowMap.autoUpdate = false; D.u.yanT.value = null; cizici.setRenderTarget(yan); cizici.render(sahne, ayna); cizici.shadowMap.autoUpdate = gu; D.u.yanT.value = yan.texture;
  }
  let ana, k1, k2;
  const ciz = (m, h) => { dortgen.material = m; cizici.setRenderTarget(h); cizici.render(eSahne, kendi); };
  D.poz = 1;
  /* Açılışta her şeyi bir kez küçük bir karede çizer: malzemeler derlenir, kafesler ve dokular ekran kartına gider; oyunda ilk görünüşte takılmaz. */
  D.isit = () => {
    const geri = [], kucuk = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples: 2, stencilBuffer: true });
    sahne.traverse(m => { if (!m.isMesh && !m.isPoints && !m.isLine) return; geri.push([m, m.frustumCulled, m.visible, m.count]); m.frustumCulled = false; m.visible = true; if (m.isInstancedMesh) m.count = Math.max(1, m.count); });
    const efekt = D.kalite.SEVIYE[D.kalite.seviye].efekt; cizici.shadowMap.needsUpdate = true; cizici.setRenderTarget(efekt ? kucuk : null); cizici.render(sahne, kamera); cizici.setRenderTarget(null);
    for (const [m, f, v, c] of geri) { m.frustumCulled = f; m.visible = v; if (m.isInstancedMesh) m.count = c; } kucuk.dispose();
  };
  D.ciz = () => {
    if (!D.kalite.SEVIYE[D.kalite.seviye].efekt) { D.u.yanG.value = 0; cizici.toneMappingExposure = D.poz; cizici.setRenderTarget(null); cizici.render(sahne, kamera); return; }
    yansit(); cizici.setRenderTarget(ana); cizici.render(sahne, kamera);
    esik.uniforms.t.value = ana.texture; ciz(esik, k1);
    for (const y of [1, 2.4]) { bulanik.uniforms.t.value = k1.texture; bulanik.uniforms.d.value.set(y / k1.width, 0); ciz(bulanik, k2); bulanik.uniforms.t.value = k2.texture; bulanik.uniforms.d.value.set(0, y / k1.height); ciz(bulanik, k1); if (y === 1) continue; }
    son.uniforms.t.value = ana.texture; son.uniforms.b.value = k1.texture; son.uniforms.poz.value = D.poz;
    son.uniforms.hiz.value = G.durum.mod === 'oyun' ? G.sinir((Math.abs(G.bus.hiz) - 5) / 12, 0, 1) : 0; ciz(son, null);
  };
  D.boyutla = (w, h) => {
    cizici.setSize(w, h, false); const c = cizici.getDrawingBufferSize(new T.Vector2()); [ana, k1, k2, yan].forEach(x => x?.dispose());
    const oz = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    // stencilBuffer: derinliği 24 bite çıkarır; 16 bitte uzaktaki çim asfaltın, kaldırımın üstüne çıkıyordu
    ana = new T.WebGLRenderTarget(c.x, c.y, { ...oz, samples: G.dokunmatik ? 2 : 4, stencilBuffer: true }); k1 = new T.WebGLRenderTarget(c.x >> 2, c.y >> 2, { ...oz, depthBuffer: false }); k2 = k1.clone(); yan = new T.WebGLRenderTarget(c.x * .4 | 0, c.y * .4 | 0, { ...oz, stencilBuffer: true });
  };

  /* --- kalite: cihazın hızına göre kendiliğinden düşer veya çıkar --- */
  D.kalite = {
    SEVIYE: [{ ad: 'Düşük', oran: 1, golge: 0, efekt: false, uzak: 140, agac: 45 }, { ad: 'Orta', oran: 1.25, golge: 1024, efekt: true, uzak: 200, agac: 70 }, { ad: 'Yüksek', oran: 1.75, golge: 2048, efekt: true, uzak: 290, agac: 105 }],
    seviye: G.tercih.kalite >= 0 ? G.tercih.kalite : G.tercih.otoSeviye ?? (G.dokunmatik ? 1 : 2), oto: G.tercih.kalite < 0, sure: 0, kare: 0, rahat: 0, hz: 0, is: 0,      // is: işlemcinin bir kareye harcadığı ms
    kart: (() => { try { const g = cizici.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)).slice(0, 60); } catch { return ''; } })(),
    uygula(s, elle) {
      this.seviye = s; this.kat = this.menzil = 1; this.kademe = this.taban = 0; this.acildi = false; if (elle) this.oto = false; const k = this.SEVIYE[s], g = D.gunes;
      cizici.setPixelRatio(Math.min(devicePixelRatio, k.oran)); G.boyut?.();
      if (g) { g.castShadow = k.golge > 0; const n = G.dokunmatik ? Math.min(1024, k.golge) : k.golge; if (n) g.shadow.mapSize.set(n, n); g.shadow.map?.dispose(); g.shadow.map = null; }
    },
    /* Akıcılık: önce kademe kademe çözünürlük (kat) ve görüş uzaklığı (menzil) kısılır, yetmezse ve ayar Otomatik ise bir alt düzeye inilir.
       Rahatlayınca geri açılır; açınca yine zorlanan cihazda o noktanın üstü bir daha denenmez. */
    /* Tuvalin boyu değişince içi silinir; bu yüzden her değişiklik çizimin hemen öncesinde yapılır (yoksa bir an siyah görünür).
       Düzey değişince bütün malzemeler yeniden derlenir ve telefonda bir saniye kadar sürer: oyun sırasında yapılmaz, yeni güne bırakılır. */
    is_: null, ertele: null, hazirla() { const f = this.is_; this.is_ = null; f?.(); },
    gunBasi() { if (this.ertele === null) return; const s = this.ertele; this.ertele = null; if (!this.oto || s === this.seviye) return; this.uygula(s); G.tercih.otoSeviye = s; G.tercihKaydet(); D.isit(); },
    KADEME: [[1, 1], [.88, .82], [.76, .66], [.64, .52]], kademe: 0, taban: 0, kat: 1, menzil: 1, bekle: 0,
    // görüş uzaklığı: telefonda kısa, zorlandıkça daha kısa
    uzak() { return this.SEVIYE[this.seviye].uzak * this.menzil * (G.dokunmatik ? .62 : 1); },
    agac() { return this.SEVIYE[this.seviye].agac * this.menzil * (G.dokunmatik ? .45 : 1); },
    olcekle(n) { this.kademe = n; const [k, m] = this.KADEME[n]; this.kat = k; this.menzil = m; cizici.setPixelRatio(Math.min(devicePixelRatio, this.SEVIYE[this.seviye].oran) * k); G.boyut?.(); },
    olc(dt) {
      if (G.durum.mod !== 'oyun' || dt > .25) { this.sure = this.kare = 0; return; }
      this.sure += dt; this.kare++; if (this.sure < 1.5) return;
      const hz = this.hz = this.kare / this.sure, hedef = G.tercih.kare; this.sure = this.kare = 0; if (this.bekle-- > 0) return;
      if (hz < hedef * .87) {
        this.rahat = 0; if (this.acildi) { this.taban = this.kademe + 1; this.acildi = false; }
        if (this.kademe < 3) { const n = Math.min(3, this.kademe + (hz < hedef * .65 ? 2 : 1)); this.is_ = () => this.olcekle(n); this.bekle = 1; }
        else if (this.oto && this.seviye > 0 && hz < hedef * .75) { this.dustu = true; this.ertele = this.seviye - 1; }
      } else if (hz > hedef * .95 && ++this.rahat >= 5) {
        this.rahat = 0; this.acildi = false;
        if (this.kademe > this.taban) { this.acildi = true; const n = this.kademe - 1; this.is_ = () => this.olcekle(n); }
        else if (this.oto && this.seviye < 2 && !this.dustu && !this.kademe) this.ertele = this.seviye + 1;
      }
    }
  };
}
