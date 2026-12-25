// Every sound of the demo ride is made here from oscillators and noise. There are no recordings.
export class Sound {
  constructor(on) { this.on = on; }
  // Browsers allow sound only after a tap, so this is called from one.
  open() {
    if (!this.on) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    if (!this.c) {
      const c = this.c = new C();
      this.out = c.createGain(); this.out.gain.value = 0.55; const limit = c.createDynamicsCompressor(); this.out.connect(limit).connect(c.destination);
      const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.c.resume?.().catch?.(() => {});
  }
  get ready() { return this.on && this.c && this.c.state === 'running'; }
  set(on) { this.on = on; if (on) this.open(); else this.quiet(); }
  quiet() { if (this.motor) { for (const o of this.motor.all) o.stop(); this.motor = null; } }

  // The engine: two rough waves and a thump at the firing rate. `rev` runs from 0 to 1.
  engine(rev, gas) {
    if (!this.ready) return;
    const c = this.c, now = c.currentTime;
    if (!this.motor) {
      const a = c.createOscillator(), b = c.createOscillator(), beat = c.createOscillator(), low = c.createBiquadFilter(), g = c.createGain(), chop = c.createGain(), depth = c.createGain(), shape = c.createWaveShaper();
      a.type = 'sawtooth'; b.type = 'square'; beat.type = 'sine'; low.type = 'lowpass'; low.Q.value = 2; g.gain.value = 0; chop.gain.value = 0.6; depth.gain.value = 0.4;
      shape.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3));
      a.connect(shape); b.connect(shape); shape.connect(low).connect(chop).connect(g).connect(this.out); beat.connect(depth).connect(chop.gain);
      this.motor = { a, b, beat, low, g, all: [a, b, beat] }; for (const o of this.motor.all) o.start();
    }
    const m = this.motor, f = 42 + rev * 150 + Math.random() * 3, to = (p, v) => p.setTargetAtTime(v, now, 0.06);
    to(m.a.frequency, f); to(m.b.frequency, f * 0.503); to(m.beat.frequency, f / 4); to(m.low.frequency, 260 + rev * 1500 + (gas ? 500 : 0)); to(m.g.gain, gas ? 0.2 : 0.045 + rev * 0.05);
  }

  hiss(at, long, hz, q, loud, type = 'bandpass') {
    const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.001, at + long);
    s.connect(f).connect(g).connect(this.out); s.start(at, Math.random() * 0.8); s.stop(at + long + 0.02);
  }
  // A note that slides through [seconds, hertz] points.
  tone(at, points, type, loud, fade = 0.08) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(), end = at + points.at(-1)[0];
    o.type = type; o.frequency.setValueAtTime(points[0][1], at); for (const [t, f] of points.slice(1)) o.frequency.exponentialRampToValueAtTime(f, at + t);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.015); g.gain.setValueAtTime(loud, Math.max(at + 0.016, end - fade)); g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g).connect(this.out); o.start(at); o.stop(end + 0.02);
  }

  // Backfires from the exhaust. Returns when each one sounds, in seconds from now.
  pops(n = 4) {
    const times = []; let t = 0.02;
    for (let i = 0; i < n; i++) { times.push(t); t += 0.07 + Math.random() * 0.13; }
    if (this.ready) for (const d of times) { const at = this.c.currentTime + d; this.hiss(at, 0.09, 900 + Math.random() * 900, 0.7, 1.5); this.hiss(at, 0.05, 3500, 0.5, 0.7, 'highpass'); this.tone(at, [[0, 170], [0.1, 48]], 'triangle', 0.9, 0.06); }
    return times;
  }
  whistle(up = true, d = 0) { if (this.ready) this.tone(this.c.currentTime + d, up ? [[0, 420], [0.8, 1900]] : [[0, 1900], [0.75, 330]], 'sine', 0.22); }
  boing(d = 0) { if (this.ready) for (let i = 0, t = this.c.currentTime + d; i < 6; i++, t += 0.085) this.tone(t, [[0, 330 - i * 28], [0.04, 175 - i * 12], [0.08, 300 - i * 28]], 'triangle', 0.4 / (1 + i * 0.35), 0.02); }
  horn(d = 0) { if (this.ready) for (const [t, l] of [[0, 0.11], [0.16, 0.11], [0.32, 0.11], [0.48, 0.65]]) for (const f of [466, 471, 587]) this.tone(this.c.currentTime + d + t, [[0, f * 0.96], [0.03, f], [l, f * (l > 0.5 ? 0.94 : 1)]], 'sawtooth', 0.11, 0.03); }
  drum(d = 0, long = 0.9) { if (this.ready) for (let t = 0; t < long; t += 0.045) this.hiss(this.c.currentTime + d + t, 0.05, 1700, 0.6, 0.12 + 0.35 * t / long); }
  tada(d = 0) { if (this.ready) for (const [t, l, fs] of [[0, 0.14, [392, 494, 587]], [0.17, 0.8, [523, 659, 784]]]) for (const f of fs) this.tone(this.c.currentTime + d + t, [[0, f], [l, f]], 'sawtooth', 0.09, l * 0.5); }
  bonk() { if (this.ready) { const at = this.c.currentTime; this.tone(at, [[0, 620], [0.13, 210]], 'square', 0.25); this.hiss(at, 0.08, 500, 0.8, 1); [311, 294, 277].forEach((f, i) => this.tone(at + 0.25 + i * 0.27, [[0, f], [0.23, f * 0.985]], 'sawtooth', 0.13)); this.tone(at + 1.06, [[0, 262], [0.8, 235]], 'sawtooth', 0.13, 0.4); } }
}
