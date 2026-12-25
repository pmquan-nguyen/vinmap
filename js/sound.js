// Every sound of the demo ride is made here from oscillators and noise. There are no recordings.
export class Sound {
  constructor(on) { this.on = on; }
  // Browsers allow sound only after a tap, so this is called from one.
  open() {
    if (!this.on) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.loud();
    if (!this.c) {
      const c = this.c = new C();
      this.out = c.createGain(); this.out.gain.value = 1.1; const limit = c.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 6; limit.attack.value = 0.002; limit.release.value = 0.12;
      this.out.connect(limit).connect(c.destination);
      const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.asked = performance.now();
    if (this.c.state !== 'running') this.c.resume?.()?.catch?.(() => {});   // also after a phone call or a switch to another app
  }
  // An iPhone set to silent mutes sound made in code, unless the page says it is playing media.
  // Older iPhones have no such setting, but a silent looping audio element has the same effect.
  loud() {
    if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch { /* keep the default */ } return; }
    if (!/iPhone|iPad|iPod/.test(navigator.userAgent)) return;
    if (!this.still) {
      const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), word = (at, w) => [...w].forEach((ch, i) => { b[at + i] = ch.charCodeAt(0); });
      word(0, 'RIFF'); v.setUint32(4, 36 + n, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); word(36, 'data'); v.setUint32(40, n, true);
      this.still = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); this.still.loop = true; this.still.setAttribute('playsinline', '');
    }
    this.still.play().catch(() => {});
  }
  // The ride is over: other apps may have the speaker again.
  close() { this.quiet(); this.still?.pause(); this.c?.suspend?.()?.catch?.(() => {}); if (navigator.audioSession) try { navigator.audioSession.type = 'auto'; } catch { /* nothing to undo */ } }
  get blocked() { return this.on && !!this.c && this.c.state !== 'running'; }
  // Just after the tap the sound system may still be waking up. What is scheduled then plays as soon as it is up.
  get ready() { return this.on && this.c && (this.c.state === 'running' || performance.now() - this.asked < 800); }
  set(on) { this.on = on; if (on) this.open(); else this.close(); }
  quiet() { if (this.motor) { for (const o of this.motor.all) o.stop(); this.motor = null; } }

  // Phone speakers play almost nothing below about 300 Hz, so the sounds carry most of their weight above that.
  // The engine: two rough waves and a thump at the firing rate. `rev` runs from 0 to 1.
  engine(rev, gas) {
    if (!this.ready) return;
    const c = this.c, now = c.currentTime;
    if (!this.motor) {
      const a = c.createOscillator(), b = c.createOscillator(), beat = c.createOscillator(), low = c.createBiquadFilter(), g = c.createGain(), chop = c.createGain(), depth = c.createGain(), shape = c.createWaveShaper();
      a.type = 'sawtooth'; b.type = 'square'; beat.type = 'sine'; low.type = 'lowpass'; low.Q.value = 5; g.gain.value = 0; chop.gain.value = 0.6; depth.gain.value = 0.4;
      shape.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 6));
      a.connect(shape); b.connect(shape); shape.connect(low).connect(chop).connect(g).connect(this.out); beat.connect(depth).connect(chop.gain);
      this.motor = { a, b, beat, low, g, all: [a, b, beat] }; for (const o of this.motor.all) o.start();
    }
    const m = this.motor, f = 62 + rev * 170 + Math.random() * 4, to = (p, v) => p.setTargetAtTime(v, now, 0.06);
    to(m.a.frequency, f); to(m.b.frequency, f * 0.503); to(m.beat.frequency, f / 4); to(m.low.frequency, 800 + rev * 1500 + (gas ? 900 : 0)); to(m.g.gain, gas ? 0.24 : 0.09 + rev * 0.07);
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
    if (this.ready) for (const d of times) { const at = this.c.currentTime + d; this.hiss(at, 0.16, 700 + Math.random() * 700, 0.6, 2.3); this.hiss(at, 0.06, 2600, 0.5, 1.2, 'highpass'); this.tone(at, [[0, 420], [0.13, 90]], 'square', 0.8, 0.09); }
    return times;
  }
  whistle(up = true, d = 0) { if (this.ready) this.tone(this.c.currentTime + d, up ? [[0, 420], [0.8, 1900]] : [[0, 1900], [0.75, 330]], 'sine', 0.4); }
  boing(d = 0) { if (this.ready) for (let i = 0, t = this.c.currentTime + d; i < 6; i++, t += 0.085) this.tone(t, [[0, 330 - i * 28], [0.04, 175 - i * 12], [0.08, 300 - i * 28]], 'triangle', 0.7 / (1 + i * 0.3), 0.02); }
  horn(d = 0) { if (this.ready) for (const [t, l] of [[0, 0.11], [0.16, 0.11], [0.32, 0.11], [0.48, 0.65]]) for (const f of [466, 471, 587]) this.tone(this.c.currentTime + d + t, [[0, f * 0.96], [0.03, f], [l, f * (l > 0.5 ? 0.94 : 1)]], 'sawtooth', 0.22, 0.03); }
  drum(d = 0, long = 0.9) { if (this.ready) for (let t = 0; t < long; t += 0.045) this.hiss(this.c.currentTime + d + t, 0.05, 1700, 0.6, 0.5 + 1.1 * t / long); }
  tada(d = 0) { if (this.ready) for (const [t, l, fs] of [[0, 0.14, [392, 494, 587]], [0.17, 0.8, [523, 659, 784]]]) for (const f of fs) this.tone(this.c.currentTime + d + t, [[0, f], [l, f]], 'sawtooth', 0.2, l * 0.5); }
  // Tyres sliding: a rough squeal that wavers, over a wash of noise.
  screech(d = 0, long = 1.2) {
    if (!this.ready) return;
    const at = this.c.currentTime + d, wave = f => { const p = [[0, f]]; for (let x = 0.09; x < long; x += 0.09) p.push([x, f * (0.9 + Math.random() * 0.22)]); p.push([long, f * 0.7]); return p; };
    this.tone(at, wave(1050), 'sawtooth', 0.16, 0.15); this.tone(at, wave(1390), 'square', 0.08, 0.15);
    for (let x = 0; x < long; x += 0.1) this.hiss(at + x, 0.18, 1500 + Math.random() * 900, 1.2, 0.8);
  }
  bonk() { if (this.ready) { const at = this.c.currentTime; this.tone(at, [[0, 620], [0.13, 210]], 'square', 0.4); this.hiss(at, 0.08, 700, 0.8, 1.6); [311, 294, 277].forEach((f, i) => this.tone(at + 0.25 + i * 0.27, [[0, f], [0.23, f * 0.985]], 'sawtooth', 0.28)); this.tone(at + 1.06, [[0, 262], [0.8, 235]], 'sawtooth', 0.28, 0.4); } }
}
