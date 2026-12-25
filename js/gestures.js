// The camera over the map and the fingers, mouse and wheel that move it.
// One finger drags the map. Two fingers pinch to zoom, twist to turn, or slide up and down together to tilt.
import * as THREE from 'three';
import { angleDiff, clamp, lerp } from './geo.js';

const CLOSE = 170, FRONT = 1.27, MIN = 16, MAX = 3200, FLAT = 0.02, STEEP = 1.36;
const SLOP = 9, TWIST = 0.16, HOLD = 550, DOUBLE = 300;

export class MapView extends EventTarget {
  // `el` holds the map and its labels, so a finger that lands on a label still moves the map.
  constructor(camera, el, bounds) {
    super();
    this.camera = camera; this.el = el; this.bounds = bounds;
    this.at = { x: 0, z: 0, d: 600, b: 0, tilt: 0.9 };
    this.above = true; this.touching = false;
    this.fingers = new Map(); this.ray = new THREE.Raycaster(); this.flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const on = (n, f, o) => el.addEventListener(n, f, o);
    on('pointerdown', e => this.down(e)); on('pointermove', e => this.move(e));
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(n, e => this.up(e));
    on('wheel', e => this.wheel(e), { passive: false }); on('contextmenu', e => e.preventDefault());
    // Stop the browser from adding its own zoom, text selection and magnifier to the same fingers.
    for (const n of ['touchstart', 'touchmove']) on(n, e => e.preventDefault(), { passive: false });
    // Some phones drop the end of a finger when the system takes over a gesture.
    for (const n of ['touchend', 'touchcancel']) on(n, e => { if (!e.touches.length) this.reset(); });
    for (const n of ['blur', 'pagehide']) addEventListener(n, () => this.reset());
    for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  }
  say(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  // ---------- camera ----------
  place() {
    const v = this.at, c = this.camera, flat = Math.sin(v.tilt) * v.d;
    c.position.set(v.x - Math.sin(v.b) * flat, Math.cos(v.tilt) * v.d, v.z + Math.cos(v.b) * flat);
    c.rotation.set(v.tilt - Math.PI / 2, -v.b, 0, 'YXZ'); c.updateMatrixWorld();
  }
  fly(to, ms) {
    this.glide = null;
    if (!ms) { Object.assign(this.at, to); this.flight = null; this.place(); }
    else this.flight = { from: { ...this.at }, to, t0: performance.now(), ms };
    this.say('change', ms);
  }
  frame(dt, now) {
    const f = this.flight, v = this.at;
    if (f) {
      const k = clamp((now - f.t0) / f.ms, 0, 1), e = k * k * (3 - 2 * k);
      v.x = lerp(f.from.x, f.to.x, e); v.z = lerp(f.from.z, f.to.z, e); v.tilt = lerp(f.from.tilt, f.to.tilt, e);
      v.d = f.from.d * (f.to.d / f.from.d) ** e; v.b = f.from.b + angleDiff(f.from.b, f.to.b) * e;
      if (k === 1) this.flight = null;
    } else if (this.glide) {
      const g = this.glide, k = Math.exp(-dt * 5);
      v.x += g.x * dt; v.z += g.z * dt; g.x *= k; g.z *= k; this.keepIn();
      if (Math.hypot(g.x, g.z) < v.d * 0.01) this.glide = null; else this.say('change');
    }
    this.place();
  }
  keepIn() { const b = this.bounds, v = this.at; v.x = clamp(v.x, b.x0, b.x1); v.z = clamp(v.z, b.z0, b.z1); }

  // The point on the ground under a point on the screen. Near the horizon it uses the highest row that is still safe.
  ground(x, y) {
    const c = this.camera, H = this.el.clientHeight, W = this.el.clientWidth, half = Math.tan(c.fov * Math.PI / 360);
    const top = (1 - Math.tan(Math.PI / 2 - this.at.tilt - 0.16) / half) / 2 * H - (c.view?.offsetY || 0);
    this.ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - Math.max(y, this.at.tilt > 0.5 ? top : y) / H * 2), c);
    return this.ray.ray.intersectPlane(this.flat, new THREE.Vector3());
  }
  // Change the camera, then slide it so that the ground under (x0, y0) comes to lie under (x1, y1).
  hold(x0, y0, x1, y1, change) {
    const a = this.ground(x0, y0); change?.(); this.place();
    const b = this.ground(x1, y1);
    if (a && b) { this.at.x += a.x - b.x; this.at.z += a.z - b.z; this.keepIn(); this.place(); }
    this.say('change');
  }
  // Coming close also lowers the camera, so that shop fronts can be seen. Going away again brings the old angle back.
  zoom(k) {
    const v = this.at, near = d => clamp((CLOSE - d) / (CLOSE - 45), 0, 1), t0 = near(v.d); v.d = clamp(v.d * k, MIN, MAX); const t1 = near(v.d);
    if (!t0) this.rest = v.tilt;
    if (t1 > t0 && v.tilt < FRONT) v.tilt = lerp(v.tilt, FRONT, (t1 - t0) / (1 - t0));
    if (t1 < t0 && v.tilt > (this.rest ?? 0.8)) v.tilt = lerp(v.tilt, this.rest ?? 0.8, (t0 - t1) / t0);
  }
  turn(b) { this.at.b = angleDiff(0, this.at.b + b); }
  lean(t) { this.at.tilt = clamp(this.at.tilt + t, FLAT, STEEP); }

  // ---------- fingers and mouse ----------
  reset() { this.fingers.clear(); this.pair = this.tap = null; this.touching = false; clearTimeout(this.timer); }
  down(e) {
    if (e.pointerType === 'mouse' && e.button === 1) return;
    // The first finger of a new touch: forget any finger whose end was never reported.
    if (e.isPrimary) { this.reset(); this.dragged = false; }
    this.flight = this.glide = null; this.touching = true;
    try { this.el.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ }
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, turning: e.button === 2 || e.ctrlKey || e.shiftKey });
    clearTimeout(this.timer); this.trail = [];
    if (this.fingers.size === 1 && e.button !== 2) {
      this.tap = { x: e.clientX, y: e.clientY, t: e.timeStamp, label: e.target.closest?.('.lb') };
      this.timer = setTimeout(() => { if (!this.tap || this.tap.label || !this.above) return; const p = this.ground(this.tap.x, this.tap.y); this.tap = null; if (p) this.say('hold', p); }, HOLD);
    } else if (this.fingers.size > 1) { this.tap = this.last = null; this.startPair(); }
    this.say('touch');
  }
  startPair() {
    const [a, b] = [...this.fingers.values()];
    this.pair = { a, b, gap: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x), ay: a.y, by: b.y, mode: null, twist: false };
  }
  move(e) {
    const f = this.fingers.get(e.pointerId);
    if (!f) return;
    const x = f.x, y = f.y; f.x = e.clientX; f.y = e.clientY;
    if (this.fingers.size > 1) { if (this.pair && (f === this.pair.a || f === this.pair.b)) this.movePair(f, x, y); return; }
    if (!f.moved) {
      if (Math.hypot(f.x - f.x0, f.y - f.y0) < SLOP) { f.x = x; f.y = y; return; }
      f.moved = true; this.tap = null; clearTimeout(this.timer); return;
    }
    const dx = f.x - x, dy = f.y - y;
    if (!this.above) return this.say('look', { dx, dy });
    if (f.turning) { this.turn(dx * 0.005); this.lean(-dy * 0.004); this.place(); return this.say('change'); }
    const v = this.at, px = v.x, pz = v.z;
    this.hold(x, y, f.x, f.y); this.dragged = true;
    this.trail.push({ t: e.timeStamp, x: v.x - px, z: v.z - pz });
  }
  movePair(f, x, y) {
    if (!this.above) return;
    const p = this.pair, { a, b } = p, old = f === a ? [x, y, b.x, b.y] : [a.x, a.y, x, y];
    const gap = Math.max(20, Math.hypot(b.x - a.x, b.y - a.y)), angle = Math.atan2(b.y - a.y, b.x - a.x);
    if (!p.mode) {
      const ay = a.y - p.ay, by = b.y - p.by, spread = Math.abs(gap - p.gap);
      // Both fingers sliding the same way, side by side, is a tilt. Anything else is a pinch, which can also turn.
      if (Math.min(Math.abs(ay), Math.abs(by)) > SLOP && ay * by > 0 && spread < Math.abs(ay + by) / 3 && Math.abs(Math.cos(p.angle)) > 0.6) p.mode = 'tilt';
      else if (spread > SLOP * 1.5 || Math.abs(angleDiff(p.angle, angle)) > TWIST || Math.max(Math.abs(a.x - a.x0), Math.abs(b.x - b.x0), Math.abs(ay), Math.abs(by)) > SLOP * 3) p.mode = 'pinch';
      else return;
      return;
    }
    if (p.mode === 'tilt') { this.lean((y - f.y) * 0.0025); this.place(); return this.say('change'); }
    const gap0 = Math.max(20, Math.hypot(old[2] - old[0], old[3] - old[1])), angle0 = Math.atan2(old[3] - old[1], old[2] - old[0]);
    const twist = p.twist ? angleDiff(angle0, angle) : 0;
    if (!p.twist && Math.abs(angleDiff(p.angle, angle)) > TWIST) p.twist = true;
    this.hold((old[0] + old[2]) / 2, (old[1] + old[3]) / 2, (a.x + b.x) / 2, (a.y + b.y) / 2, () => { this.zoom(gap0 / gap); this.turn(-twist); });
  }
  up(e) {
    // Taking a finger over from a label also reports a lost capture, on the label. The finger is still down.
    if (e.type === 'lostpointercapture' && e.target !== this.el) return;
    if (!this.fingers.delete(e.pointerId)) return;
    clearTimeout(this.timer);
    const tap = this.tap; this.tap = null;
    if (this.fingers.size > 1) return this.startPair();
    if (this.fingers.size === 1) {
      // Carry on with the finger that is left, but only once it clearly moves.
      const [f] = this.fingers.values(); f.x0 = f.x; f.y0 = f.y; f.moved = false; this.pair = null; this.trail = []; return;
    }
    const pinched = !!this.pair; this.pair = null; this.touching = false;
    if (e.type !== 'pointerup') return;
    if (tap && e.timeStamp - tap.t < HOLD) {
      if (tap.label) return this.say('pick', tap.label);
      const l = this.last; this.last = tap;
      if (this.above && l && tap.t - l.t < DOUBLE + 150 && Math.hypot(tap.x - l.x, tap.y - l.y) < 40) {
        const p = this.ground(tap.x, tap.y), v = this.at, d = clamp(v.d / 2, MIN, MAX), k = d / v.d; this.last = null;
        if (p) this.fly({ ...v, d, x: p.x + (v.x - p.x) * k, z: p.z + (v.z - p.z) * k }, 280);
      } else this.say('tap');
      return;
    }
    const recent = this.trail.filter(s => e.timeStamp - s.t < 90);
    if (!pinched && this.above && recent.length > 1) {
      const t = Math.max(0.016, (e.timeStamp - recent[0].t) / 1000), g = { x: recent.reduce((a, s) => a + s.x, 0) / t, z: recent.reduce((a, s) => a + s.z, 0) / t };
      const speed = Math.hypot(g.x, g.z), most = this.at.d * 2.5;
      if (speed > most) { g.x *= most / speed; g.z *= most / speed; }
      this.glide = g; this.say('change');
    }
  }
  wheel(e) {
    e.preventDefault();
    if (!this.above) return;
    this.flight = this.glide = null; this.dragged = false;
    const by = clamp(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -240, 240) * (e.ctrlKey ? 0.01 : 0.0016);
    this.hold(e.clientX, e.clientY, e.clientX, e.clientY, () => this.zoom(Math.exp(by))); this.say('touch');
  }
}
