/* Çevre: gökyüzü, güneş, yansıma, deniz, yağmur ve günün akışı. */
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
  Object.assign(gunes.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 }); sahne.add(gunes, gunes.target);

  const a = C(0), b = C(0), yon = new T.Vector3();
  function ayarla(s) {
    let k = 0; while (k < GUN.length - 2 && s > GUN[k + 1][0]) k++;
    const p = GUN[k], q = GUN[k + 1], o = G.sinir((s - p[0]) / (q[0] - p[0]), 0, 1), ar = i => p[i] + (q[i] - p[i]) * o, renk = (i, h) => h.copy(a.set(p[i]).lerp(b.set(q[i]), o));
    renk(1, u.tepe.value); renk(2, u.ufuk.value); renk(3, u.gRenk.value);
    D.gece = G.sinir((s - 18.1) / 1.5, 0, 1); D.u.gece.value = D.gece;
    const yag = G.sinir((s - 17.8) / .8, 0, 1) * (D.yagisli ? 1 : 0); D.yagmur = yag; D.u.islak.value = Math.max(yag, .12); bulut.value = .47 + yag * .2;
    if (yag) { a.set(0x4b5563).multiplyScalar(1 - D.gece * .75); u.ufuk.value.lerp(a, yag * .55); u.tepe.value.lerp(a.multiplyScalar(.6), yag * .5); }
    const az = 2.45 + (s - 7) * .1, el = ar(6); yon.set(Math.cos(az), el, -Math.sin(az) * .8).normalize(); u.gYon.value.copy(yon);
    gunes.color.copy(u.gRenk.value); gunes.intensity = ar(4) * (1 - yag * .45); ortam.color.copy(u.tepe.value).lerp(u.ufuk.value, .75).lerp(a.set(0xffffff).multiplyScalar(u.ufuk.value.g), .45).multiplyScalar(1.2); ortam.intensity = ar(5); D.poz = ar(7);
    sahne.fog.color.copy(u.ufuk.value); sahne.fog.density = .0031 + yag * .0028 + D.gece * .0008;
  }

  /* yansıma haritaları: günün birkaç anı için önceden hazırlanır */
  const pm = new T.PMREMGenerator(cizici), yans = {}; let sonYans;
  const ys = new T.Scene(), kb = new T.Mesh(kubbe.geometry, gokMat), yer = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: 0x4a4a4a })), sil = [];
  kb.scale.setScalar(80); yer.rotation.x = -Math.PI / 2; yer.position.y = -2.5; ys.add(kb, yer);
  for (let i = 0; i < 22; i++) { const m = new T.Mesh(new T.BoxGeometry(7, 1, 7), new T.MeshBasicMaterial()); const q = i / 22 * 6.28; m.scale.y = D.rs(8, 19); m.position.set(Math.cos(q) * 27, m.scale.y / 2 - 2.5, Math.sin(q) * 27); m.lookAt(0, m.position.y, 0); sil.push([m, D.rs(.35, .7)]); ys.add(m); }
  const lamba = new T.MeshBasicMaterial({ color: 0xffc070 }); for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(.7), lamba); m.position.set(Math.cos(i * .785) * 14, 6, Math.sin(i * .785) * 14); ys.add(m); }
  function yansima(s) {
    const an = [7, 8.5, 12, 17.5, 19, 20, 21].reduce((x, y) => Math.abs(y - s) < Math.abs(x - s) ? y : x), ad = an + (D.yagisli ? 'y' : 'a');
    if (ad === sonYans) return; sonYans = ad;
    if (!yans[ad]) {
      ayarla(an); const l = u.ufuk.value, gc = D.gece;
      for (const [m, o] of sil) m.material.color.copy(l).multiplyScalar(o * .6); yer.material.color.copy(l).multiplyScalar(.28); lamba.color.set(0xffc070).multiplyScalar(gc * 9 + .001);
      yans[ad] = pm.fromScene(ys, .02).texture; ayarla(s);
    }
    sahne.environment = yans[ad];
  }

  /* deniz */
  const SON = (G.ayar.izgara.n - 1) * G.ayar.izgara.ara;
  const deniz = new T.Mesh(new T.PlaneGeometry(1900, 940), new T.ShaderMaterial({ fog: false, uniforms: { ...u, sis: { value: sahne.fog.color } },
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
        float k = p.z - ${(SON + 24).toFixed(1)} - ${D.kivrimGLSL(`p.x - ${(D.W(0, SON + 24).x).toFixed(1)}`)}; c = mix(c, vec3(.8) * ufuk, smoothstep(.62, .8, n(vec2(p.x * .3, k * .9 - z * .8)) * smoothstep(7., .0, k)));
        gl_FragColor = vec4(mix(c, ufuk, 1. - exp(-u * u * .0000075)), 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` }));
  deniz.rotation.x = -Math.PI / 2; deniz.position.set(SON / 2, -.75, SON + 430); sahne.add(deniz);

  /* yağmur: kameranın çevresinde tek çizim */
  const N = 2600, yp = new Float32Array(N * 6), yu = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const x = D.rs(-22, 22), y = D.rs(0, 18), z = D.rs(-22, 22); yp.set([x, y, z, x, y, z], i * 6); yu[i * 2 + 1] = 1; }
  const yg = new T.BufferGeometry(); yg.setAttribute('position', new T.BufferAttribute(yp, 3)); yg.setAttribute('uc', new T.BufferAttribute(yu, 1));
  const yMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { z: D.u.zaman, o: { value: 0 }, m: { value: new T.Vector3() }, renk: u.ufuk },
    vertexShader: 'attribute float uc; uniform float z; uniform vec3 m; varying float a; void main(){ vec3 p = position; p.y -= z * 24.; p = mod(p - m + vec3(22., 0., 22.), vec3(44., 18., 44.)) - vec3(22., 5., 22.) + m; p.y += uc * .55; p.x += uc * .06; a = uc; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float o; uniform vec3 renk; varying float a; void main(){ gl_FragColor = vec4(renk + .16, o * (1. - a) * .5); }' });
  const yagmur = new T.LineSegments(yg, yMat); yagmur.frustumCulled = false; sahne.add(yagmur);

  D.yagar = gun => gun % 3 === 1;                                          // üç günde bir akşam yağmuru
  D.yagisli = D.yagar(G.kayit.gun);
  G.on('gunBasladi', () => { D.yagisli = D.yagar(G.kayit.gun); });
  G.sistem({ guncelle(dt) {
    D.u.zaman.value += dt; const s = G.saat(); ayarla(s); yansima(s);
    const p = G.bus.poz; gunes.target.position.set(p.x, 0, p.z); gunes.position.copy(gunes.target.position).addScaledVector(yon, 130);
    yagmur.visible = D.yagmur > .02; yMat.uniforms.o.value = D.yagmur; yMat.uniforms.m.value.copy(kamera.position);
  } });
}
