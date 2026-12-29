/* Sesler dosyasız, WebAudio ile üretilir. */
{
  let ac, motor, motorSes, ana;
  G.ses = {
    acik: true,
    baslat() {
      if (ac) { ac.resume(); return; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        ana = ac.createGain(); ana.connect(ac.destination);
        motor = ac.createOscillator(); motor.type = 'sawtooth';
        const f = ac.createBiquadFilter(); f.frequency.value = 260;
        motorSes = ac.createGain(); motorSes.gain.value = 0;
        motor.connect(f).connect(motorSes).connect(ana); motor.start();
      } catch { ac = null; }
    },
    degistir() { this.acik = !this.acik; if (ana) ana.gain.value = this.acik ? 1 : 0; },
    nota(frek, sure = .12, tur = 'sine', guc = .12, gecik = 0) {
      if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + gecik;
      o.type = tur; o.frequency.value = frek;
      g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.001, t + sure);
      o.connect(g).connect(ana); o.start(t); o.stop(t + sure);
    },
    korna() { this.nota(392, .5, 'square', .07); this.nota(494, .5, 'square', .07); },
    para() { this.nota(880, .1); this.nota(1320, .2, 'sine', .12, .08); },
    zil() { this.nota(1050, .25, 'triangle', .14); this.nota(790, .35, 'triangle', .14, .16); },
    kotu() { this.nota(180, .3, 'sawtooth', .09); },
    kaza() { this.nota(70, .35, 'square', .2); this.nota(110, .2, 'sawtooth', .15); },
    kapi() { this.nota(240, .15, 'triangle', .1); this.nota(180, .2, 'triangle', .1, .1); }
  };
  G.sistem({ guncelle() {
    if (!ac) return;
    const h = Math.abs(G.bus.hiz);
    motor.frequency.setTargetAtTime(42 + (h % 6) * 7 + h * 2.5, ac.currentTime, .08);
    motorSes.gain.setTargetAtTime(G.durum.mod === 'oyun' ? .07 : 0, ac.currentTime, .1);
  } });
}
