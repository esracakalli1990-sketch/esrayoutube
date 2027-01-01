/* Parçacıklar: duman, buhar, su, köpük sıçraması. Hepsi tek çizim.
   G.efekt.at({ x, y, z, vx, vy, vz, boy, buyume, omur, renk, alfa, agir }) */
{
  const D = G.dunya, { T } = D, N = 420, p = [], yer = new Float32Array(N * 3), renk = new Float32Array(N * 4), boy = new Float32Array(N), c = new T.Color(); let bos = 0;
  for (let i = 0; i < N; i++) p.push({ t: 1, omur: 0 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(yer, 3)); g.setAttribute('renk', new T.BufferAttribute(renk, 4)); g.setAttribute('boy', new T.BufferAttribute(boy, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: D.haleDoku }, h: { value: 700 } },
    vertexShader: 'attribute vec4 renk; attribute float boy; uniform float h; varying vec4 r; void main(){ r = renk; vec4 q = modelViewMatrix * vec4(position, 1.); gl_PointSize = boy * h / max(.3, -q.z); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform sampler2D t; varying vec4 r; void main(){ float a = smoothstep(0., .3, texture2D(t, gl_PointCoord).a); gl_FragColor = vec4(r.rgb, a * r.a); }' });
  const nokta = new T.Points(g, m); nokta.frustumCulled = false; nokta.visible = false; nokta.userData.kal = true; D.sahne.add(nokta);
  G.efekt = {
    at(o) { const q = p[bos = (bos + 1) % N]; Object.assign(q, { vx: 0, vy: 0, vz: 0, boy: .5, buyume: 1, omur: 1, renk: 0xffffff, alfa: .5, agir: 0 }, o); q.t = 0; },
    duman(x, y, z, koyu = false) { const r = G.rast; this.at({ x: x + r(-.3, .3), y, z: z + r(-.3, .3), vx: r(-.3, .3), vy: r(1, 1.9), vz: r(-.3, .3), boy: r(1.1, 1.7), buyume: 2.2, omur: r(1.6, 2.6), renk: koyu ? 0x3c3c3e : 0xb9bcc0, alfa: koyu ? .8 : .7 }); }
  };
  G.sistem({ gercek: true, guncelle(dt) {
    let var_ = false; m.uniforms.h.value = G.ekran.h * Math.min(devicePixelRatio, 1.75) * .95; const isik = 1 - D.gece * .55;
    p.forEach((q, i) => {
      if (q.t >= q.omur) { boy[i] = 0; return; }
      q.t += dt; var_ = true; q.vy -= q.agir * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.agir && q.y < .2) q.t = q.omur; q.boy += q.buyume * dt;
      yer[i * 3] = q.x; yer[i * 3 + 1] = q.y; yer[i * 3 + 2] = q.z; boy[i] = q.boy; c.set(q.renk).multiplyScalar(isik); const a = q.t / q.omur; renk.set([c.r, c.g, c.b, q.alfa * Math.min(1, a * 6) * (1 - a)], i * 4);
    });
    nokta.visible = var_; if (var_) for (const a of Object.values(g.attributes)) a.needsUpdate = true;
  } });
}
