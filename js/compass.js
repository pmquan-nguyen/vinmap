// Which way the phone is facing, as degrees clockwise from north turned into the angle the map uses.
const RAD = Math.PI / 180;

// The direction the top of the screen points when the phone lies flat, or the back of the phone when it is held up.
export function facing(e, screenAngle = 0) {
  const turn = screenAngle * RAD;
  // iPhones give the answer themselves, and a negative accuracy when the compass can't be trusted.
  if (Number.isFinite(e.webkitCompassHeading)) return e.webkitCompassAccuracy < 0 ? null : e.webkitCompassHeading * RAD + turn;
  if (!e.absolute || !Number.isFinite(e.alpha) || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return null;
  const a = e.alpha * RAD, b = e.beta * RAD, g = e.gamma * RAD, { sin, cos } = Math;
  const right = [cos(a) * cos(g) - sin(a) * sin(b) * sin(g), sin(a) * cos(g) + cos(a) * sin(b) * sin(g)], top = [-sin(a) * cos(b), cos(a) * cos(b)];
  const back = [-cos(a) * sin(g) - sin(a) * sin(b) * cos(g), -sin(a) * sin(g) + cos(a) * sin(b) * cos(g)];
  const x = top[0] * cos(turn) + right[0] * sin(turn) + back[0], y = top[1] * cos(turn) + right[1] * sin(turn) + back[1];
  return Math.hypot(x, y) < 0.15 ? null : Math.atan2(x, y);
}

export class Compass {
  constructor() { this.angle = null; this.seen = -1e9; this.on = false; this.read = e => this.onRead(e); }
  onRead(e) {
    const v = facing(e, screen.orientation?.angle ?? window.orientation ?? 0);
    if (v !== null) { this.angle = v; this.seen = performance.now(); }
  }
  // Must run inside a tap: iPhones ask for permission. Without a compass the map goes by the way the person moves.
  async start() {
    const E = window.DeviceOrientationEvent; if (!E || this.on) return;
    this.on = true;
    try { if (E.requestPermission && await E.requestPermission() !== 'granted') { this.on = false; return; } } catch { this.on = false; return; }
    if (!this.on) return;
    for (const k of ['deviceorientation', 'deviceorientationabsolute']) addEventListener(k, this.read);
  }
  stop() { this.on = false; this.angle = null; for (const k of ['deviceorientation', 'deviceorientationabsolute']) removeEventListener(k, this.read); }
  get value() { return this.on && performance.now() - this.seen < 3000 ? this.angle : null; }
}
