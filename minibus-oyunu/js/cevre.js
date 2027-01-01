/* Çevre: gökyüzü, güneş, yansıma, deniz, hava durumu ve günün akışı. */
{
  const D = G.dunya, { T, sahne, cizici, kamera } = D, C = h => new T.Color(h);
  // saat, tepe rengi, ufuk rengi, güneş rengi, güneş gücü, ortam gücü, güneş yüksekliği, pozlama
  const GUN = [
    [7, 0x35608f, 0xe8b48c, 0xffb070, 2.8, .95, .22, 1.1], [9.5, 0x4a7fb4, 0xbdd3e2, 0xffe2bd, 3.2, 1.05, .62, 1], [15, 0x4a7db0, 0xb9d0e0, 0xffeccf, 3.3, 1.1, .8, 1],
    [17.6, 0x35588c, 0xe9b27e, 0xffa65c, 3, .95, .27, 1.08], [19, 0x2a3c62, 0xb9705c, 0xff7440, .9, .85, .09, 1.2], [20, 0x111b30, 0x33405a, 0x7f9cd0, .45, .95, .45, 1.45], [21, 0x080d1a, 0x1b2434, 0x7f9cd0, .42, .95, .5, 1.6]
  ];
  const bulut = { value: .45 }, u = { tepe: { value: C(0) }, ufuk: { value: C(0) }, gRenk: { value: C(0) }, gYon: { value: new T.Vector3() }, z: D.u.zaman, bulut, gece: D.u.gece };
  const gokMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 y; void main(){ y = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 y; uniform vec3 tepe, ufuk, gRenk, gYon; uniform float z, bulut, gece;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 17.; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(y); float e = max(d.y, 0.); vec3 c = mix(ufuk, tepe, pow(smoothstep(0., .75, e), .55));
        float g = max(dot(d, gYon), 0.); c += gRenk * (pow(g, 6.) * .22 + pow(g, 90.) * .5) * (1. - gece * .8); c += gRenk * smoothstep(.9994, .9998, g) * mix(18., 3., gece);
        if (d.y > .015) {
          vec2 p = d.xz / (d.y + .13) * 1.25 + z * .004; float b = fb(p), y1 = 1. - bulut, o = smoothstep(y1, y1 + .28, b), i = fb(p + gYon.xz * .22);
          vec3 r = mix(ufuk * 1.12 + gRenk * .22, mix(tepe, ufuk, .5) * .62, smoothstep(.3, .75, i + bulut * .15)); c = mix(c, r, o * smoothstep(.015, .16, d.y) * .94);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
  const kubbe = new T.Mesh(new T.SphereGeometry(1, 32, 20), gokMat); kubbe.frustumCulled = false; kubbe.renderOrder = -1; kubbe.layers.enable(1); sahne.add(kubbe);
  sahne.fog = new T.FogExp2(0xffffff, .0034);
  const ortam = new T.HemisphereLight(0xffffff, 0x6b6257, .5); sahne.add(ortam);
  const gunes = D.gunes = new T.DirectionalLight(0xffffff, 1); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .06;
  const gb = G.dokunmatik ? 36 : 48; Object.assign(gunes.shadow.camera, { left: -gb, right: gb, top: gb, bottom: -gb, near: 1, far: 260 }); sahne.add(gunes, gunes.target);

  for (const o of [kubbe, ortam, gunes, gunes.target]) o.userData.kal = true;
  const a = C(0), b = C(0), yon = new T.Vector3();
  function ayarla(s) {
    let k = 0; while (k < GUN.length - 2 && s > GUN[k + 1][0]) k++;
    const p = GUN[k], q = GUN[k + 1], o = G.sinir((s - p[0]) / (q[0] - p[0]), 0, 1), ar = i => p[i] + (q[i] - p[i]) * o, renk = (i, h) => h.copy(a.set(p[i]).lerp(b.set(q[i]), o));
    renk(1, u.tepe.value); renk(2, u.ufuk.value); renk(3, u.gRenk.value);
    D.gece = G.sinir((s - 18.1) / 1.5, 0, 1); D.u.gece.value = D.gece;
    const tur = D.hava, yag = tur === 'yagmur' ? G.sinir((s - 8.3) / 1.2, 0, 1) * (.72 + .28 * Math.sin(s * 1.3)) : 0, kar = tur === 'kar' ? .7 + .3 * Math.sin(s * .9 + 1) : 0, ort = Math.max(yag, kar, tur === 'bulut' ? .55 : 0);
    D.yagmur = yag; D.karYagis = kar; D.u.kar.value = tur === 'kar' ? G.sinir(.62 + (s - 7) * .05, 0, 1) : 0; D.u.islak.value = Math.max(yag, kar * .22, .03); bulut.value = .42 + ort * .32;
    if (ort) { a.set(kar ? 0xa9b4c0 : 0x5a6675).multiplyScalar(1 - D.gece * .8); u.ufuk.value.lerp(a, ort * (kar ? .8 : .6)); u.tepe.value.lerp(a.multiplyScalar(kar ? .8 : .62), ort * .62); u.gRenk.value.lerp(a.set(0xdfe6ee).multiplyScalar(1 - D.gece * .5), ort * .6); }
    const az = 2.45 + (s - 7) * .1, el = ar(6); yon.set(Math.cos(az), el, -Math.sin(az) * .8).normalize(); u.gYon.value.copy(yon);
    gunes.color.copy(u.gRenk.value); gunes.intensity = ar(4) * (1 - ort * .84); ortam.color.copy(u.tepe.value).lerp(u.ufuk.value, .75).lerp(a.set(0xffffff).multiplyScalar(u.ufuk.value.g), .45).multiplyScalar(1.2); ortam.intensity = ar(5) * (1 + ort * .35); D.poz = ar(7);
    sahne.fog.color.copy(u.ufuk.value); sahne.fog.density = .0031 + yag * .0028 + kar * .0052 + D.gece * .0008;
  }

  /* yansıma haritaları: günün birkaç anı için önceden hazırlanır */
  const pm = new T.PMREMGenerator(cizici), yans = {}; let sonYans;
  const ys = new T.Scene(), kb = new T.Mesh(kubbe.geometry, gokMat), yer = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: 0x4a4a4a })), sil = [];
  kb.scale.setScalar(80); yer.rotation.x = -Math.PI / 2; yer.position.y = -2.5; ys.add(kb, yer);
  for (let i = 0; i < 22; i++) { const m = new T.Mesh(new T.BoxGeometry(7, 1, 7), new T.MeshBasicMaterial()); const q = i / 22 * 6.28; m.scale.y = D.rs(8, 19); m.position.set(Math.cos(q) * 27, m.scale.y / 2 - 2.5, Math.sin(q) * 27); m.lookAt(0, m.position.y, 0); sil.push([m, D.rs(.35, .7)]); ys.add(m); }
  const lamba = new T.MeshBasicMaterial({ color: 0xffc070 }); for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(.7), lamba); m.position.set(Math.cos(i * .785) * 14, 6, Math.sin(i * .785) * 14); ys.add(m); }
  function yansima(s) {
    const an = [7, 8.5, 12, 17.5, 19, 20, 21].reduce((x, y) => Math.abs(y - s) < Math.abs(x - s) ? y : x), ad = an + D.hava;
    if (ad === sonYans) return; sonYans = ad;
    if (!yans[ad]) {
      ayarla(an); const l = u.ufuk.value, gc = D.gece;
      for (const [m, o] of sil) m.material.color.copy(l).multiplyScalar(o * .6); yer.material.color.copy(l).multiplyScalar(.28); lamba.color.set(0xffc070).multiplyScalar(gc * 9 + .001);
      yans[ad] = pm.fromScene(ys, .02).texture; ayarla(s);
    }
    sahne.environment = yans[ad];
  }

  /* deniz */
  const { SX, SZ } = D, KIYI = SZ + 26;
  const deniz = new T.Mesh(new T.PlaneGeometry(4200, 1100), new T.ShaderMaterial({ fog: false, uniforms: { ...u, sis: { value: sahne.fog.color } },
    vertexShader: 'varying vec3 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 p; uniform vec3 tepe, ufuk, gRenk, gYon; uniform float z, gece;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float dl(vec2 q){ return n(q * .22 + z * .35) + n(q * vec2(.5, .8) - z * .5) * .5 + n(q * 1.7 + z * .9) * .22; }
      void main(){
        vec3 b = cameraPosition - p; float u = length(b); b /= u; float e = .35, s = 1. / (1. + u * .012), d = dl(p.xz);
        vec3 nn = normalize(vec3((d - dl(p.xz + vec2(e, 0.))) * s, e * 1.5, (d - dl(p.xz + vec2(0., e))) * s));
        float f = .03 + .97 * pow(1. - max(dot(nn, b), 0.), 5.); vec3 r = reflect(-b, nn); r.y = abs(r.y);
        vec3 c = mix(mix(vec3(.01, .07, .09), vec3(.02, .16, .17), d * .5) * (ufuk + tepe), mix(ufuk, tepe, pow(r.y, .5)), f);
        c += gRenk * pow(max(dot(r, gYon), 0.), 260.) * mix(9., 2., gece);
        float k = p.z - ${KIYI.toFixed(1)} - ${D.kivrimGLSL(`p.x - ${(D.W(0, KIYI).x).toFixed(1)}`)}; c = mix(c, vec3(.8) * ufuk, smoothstep(.62, .8, n(vec2(p.x * .3, k * .9 - z * .8)) * smoothstep(7., .0, k)));
        gl_FragColor = vec4(mix(c, ufuk, 1. - exp(-u * u * .0000075)), 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` }));
  deniz.rotation.x = -Math.PI / 2; deniz.position.set(SX / 2, -.75, KIYI + 535); sahne.add(deniz);

  /* yağmur: kameranın çevresinde tek çizim */
  const N = 2600, yp = new Float32Array(N * 6), yu = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const x = D.rs(-22, 22), y = D.rs(0, 18), z = D.rs(-22, 22); yp.set([x, y, z, x, y, z], i * 6); yu[i * 2 + 1] = 1; }
  const yg = new T.BufferGeometry(); yg.setAttribute('position', new T.BufferAttribute(yp, 3)); yg.setAttribute('uc', new T.BufferAttribute(yu, 1));
  const yMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { z: D.u.zaman, o: { value: 0 }, m: { value: new T.Vector3() }, renk: u.ufuk },
    vertexShader: 'attribute float uc; uniform float z; uniform vec3 m; varying float a; void main(){ vec3 p = position; p.y -= z * 24.; p = mod(p - m + vec3(22., 0., 22.), vec3(44., 18., 44.)) - vec3(22., 5., 22.) + m; p.y += uc * .55; p.x += uc * .06; a = uc; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float o; uniform vec3 renk; varying float a; void main(){ gl_FragColor = vec4(renk + .16, o * (1. - a) * .5); }' });
  const yagmur = new T.LineSegments(yg, yMat); yagmur.frustumCulled = false; yagmur.userData.kal = true; sahne.add(yagmur);

  /* kar: iri taneler, kameranın çevresinde tek çizim */
  const KN = 2400, kp = new Float32Array(KN * 3); for (let i = 0; i < KN; i++) kp.set([D.rs(-20, 20), D.rs(0, 16), D.rs(-20, 20)], i * 3); const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(kp, 3));
  const kMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { z: D.u.zaman, o: { value: 0 }, m: { value: new T.Vector3() }, gece: D.u.gece, h: { value: 700 } },
    vertexShader: 'uniform float z, h; uniform vec3 m; varying float a; void main(){ vec3 p = position; float r = fract(p.x * 7.3 + p.z * 3.1); p.y -= z * (1.5 + r * 1.3); p.x += sin(z * .8 + r * 30.) * .7 + z * .5; p.z += cos(z * .7 + r * 20.) * .6; p = mod(p - m + vec3(20., 0., 20.), vec3(40., 16., 40.)) - vec3(20., 5., 20.) + m; vec4 q = viewMatrix * vec4(p, 1.); a = smoothstep(.8, 2.5, -q.z) * (1. - smoothstep(11., 20., -q.z)); gl_PointSize = clamp((.05 + r * .08) * h / max(.5, -q.z), 1.5, 26.); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform float o, gece; varying float a; void main(){ float u = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.95) * mix(1., .5, gece), (1. - smoothstep(.35, 1., u)) * a * o * .92); }' });
  const karTane = new T.Points(kg, kMat); karTane.frustumCulled = false; karTane.userData.kal = true; sahne.add(karTane);

  /* günün havası (ayarlar.js: hava) */
  const HV = G.ayar.hava, sec = () => { D.hava = D.havasi(G.gunNo()); };
  D.havasi = gun => HV.sira[(gun - 1) % HV.sira.length]; sec();
  // yolun lastiğe göre tutuşu: 1 kuru yol, küçüldükçe kaygan
  D.tutus = () => { const [k, y, r] = G.ayar.lastik[G.kayit.lastik].tutus; return D.hava === 'kar' ? r : k + (y - k) * Math.min(1, D.yagmur * 1.2); };
  G.on('gunBasladi', () => { const t = D.hava, l = G.kayit.lastik; if (t === 'gunes' || t === 'bulut') return; setTimeout(() => G.yay('soz', t === 'kar' ? l === 'kis' ? { m: 'Kar var, kış lastiği işini görüyor', t: 'iyi' } : { m: 'Kar var, yol kayıyor. Erken fren yap', t: 'kotu' } : { m: 'Yağmur var, yollar ıslak', t: '' }), 5200); });
  const gYon = new T.Vector3(0, 1, 0), gSag = new T.Vector3(1, 0, 0), gUst = new T.Vector3(0, 0, 1); let gBekle = 0;
  G.sistem({ gercek: true, gunBasi: sec, guncelle(dt) {
    D.u.zaman.value += dt; const s = G.saat(); ayarla(s); yansima(s);
    const p = G.bus.poz; { // gölge haritası dokusunun kareleri yere sabitlenir: minibüs ilerlerken gölgeler titremez
      if ((gBekle -= dt) <= 0 || G.testte) { gBekle = 1.5; gYon.copy(yon); gSag.set(yon.z, 0, -yon.x).normalize(); gUst.crossVectors(gYon, gSag).normalize(); }
      const a = gb * 2 / (gunes.shadow.mapSize.x || 1024), s = p.dot(gSag), v = p.dot(gUst), ds = Math.round(s / a) * a - s, dv = Math.round(v / a) * a - v; gunes.target.position.copy(p).addScaledVector(gSag, ds).addScaledVector(gUst, dv); }
    gunes.position.copy(gunes.target.position).addScaledVector(gYon, 130);
    yagmur.visible = D.yagmur > .02; yMat.uniforms.o.value = D.yagmur; yMat.uniforms.m.value.copy(kamera.position); karTane.visible = D.karYagis > .02; kMat.uniforms.o.value = D.karYagis; kMat.uniforms.m.value.copy(kamera.position); kMat.uniforms.h.value = G.ekran.h * Math.min(devicePixelRatio, 1.75) * .95;
  } });
}
