// Where the person is and how far along the route: from GPS or a simulated ride.
import { toWorld, dist, heading, angleDiff, clamp, lerp } from './geo.js';

export class Navigator extends EventTarget {
  constructor(world, start) {
    super();
    this.world = world;
    this.pos = { x: start.x, z: start.z }; this.heading = start.heading || 0; this.speed = 0;
    this.free = false; this.gas = false; this.steer = 0; this.slip = { x: 0, z: 0 };
    this.source = 'manual'; this.route = null; this.at = 0; this.running = false; this.arrived = false; this.rate = 1;
  }
  say(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  setRoute(route) { this.route = route; this.at = this.goal = this.aim = 0; this.off = 0; this.arrived = false; this.start = route ? dist(this.pos, route.pts[0]) : 0; }
  go(source) {
    this.free = this.gas = false; this.steer = 0; this.slip = { x: 0, z: 0 };
    this.source = source; this.running = true; this.arrived = false; this.speed = 0;
    if (source === 'sim') { this.at = 0; Object.assign(this.pos, this.route.point(0)); this.heading = this.route.heading(0); }
    this.pace = 0;
    if (source === 'gps' && this.fix) this.applyFix(this.fix, this.fix);
  }
  // Demo ride only: the person steers, or the ride follows the route again from where it is.
  setFree(on) {
    if (on === this.free || this.source !== 'sim') return;
    this.free = on; this.steer = 0;
    if (!on) { const p = this.route.point(this.at); this.slip = { x: this.pos.x - p.x, z: this.pos.z - p.z }; }
  }
  roam(dt) {
    const r = this.route, turn = Math.abs(this.steer);
    const want = this.gas ? 25 : 7 * (1 - 0.4 * turn);
    this.speed = lerp(this.speed, want, 1 - Math.exp(-dt * (this.gas ? 0.9 : 1.6)));
    this.heading += this.steer * Math.min(1.5, 13 / Math.max(this.speed, 1)) * dt;
    const near = r.project(this.pos, this.at);
    // Hands off: ease back along the blue line when already going its way.
    if (!turn && near.d < 14) { const d = angleDiff(this.heading, heading(this.pos, r.point(near.at + 14))); if (Math.abs(d) < 0.7) this.heading += d * (1 - Math.exp(-dt * 2)); }
    const step = this.speed * dt, to = { x: this.pos.x + Math.sin(this.heading) * step, z: this.pos.z - Math.cos(this.heading) * step };
    // Against a wall, slide along it.
    const open = p => !this.world.blocked(p), ways = [to, { x: to.x, z: this.pos.z }, { x: this.pos.x, z: to.z }], way = ways.findIndex(open);
    if (way) { if (this.speed > 6) this.say('bump'); this.speed *= Math.exp(-dt * 9); }
    if (way >= 0) this.pos = ways[way];
    if (near.d < 22) { this.at = near.at; this.off = 0; }
    else if (near.d > this.start + 18 && (this.off += dt) > 1.5) { this.off = 0; this.say('offroute'); }
  }
  stop() { this.free = this.gas = false; this.running = false; this.speed = 0; this.arrived = false; if (this.source === 'sim') this.source = this.watch != null ? 'gps' : 'manual'; }

  startGps() {
    if (this.watch != null) return;
    if (!navigator.geolocation) return this.say('gpserror');
    this.watch = navigator.geolocation.watchPosition(p => this.onFix(p), e => {
      if (e.code === 1) { this.stopGps(); this.say('gpserror'); } else this.say('gpswait');
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  }
  stopGps() {
    if (this.watch != null) navigator.geolocation.clearWatch(this.watch);
    this.watch = null; this.fix = null; this.trail = []; this.want = undefined; this.push = null;
    if (this.source === 'gps') this.source = 'manual';
  }
  // Phones stop reporting while the page is hidden. Start afresh when it comes back.
  refreshGps() { if (this.watch == null) return; navigator.geolocation.clearWatch(this.watch); this.watch = null; this.startGps(); }
  onFix({ coords: c, timestamp }) {
    const p = toWorld([c.longitude, c.latitude]), { x0, x1, z0, z1 } = this.world.bounds, now = performance.now();
    const away = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1));
    const prev = this.fix, lag = clamp((Date.now() - timestamp) / 1000 || 0, 0, 1.5);
    // One rough reading between good ones would only make the position jump.
    if (prev && c.accuracy > 50 && prev.accuracy < 25 && now - prev.time < 5000) return;
    this.fix = { ...p, accuracy: c.accuracy, speed: c.speed, course: c.heading, time: now - lag * 1000, lag, away };
    if (away > 400) { this.say('gpsfar', away); return; }
    if (this.source !== 'sim') { this.source = 'gps'; this.applyFix(this.fix, prev); }
    this.say('gpsfix', this.fix);
  }
  // Speed and direction, from the phone when it knows them, else from the last few seconds of readings.
  measure(f) {
    this.trail = (this.trail || []).filter(q => f.time - q.time < 4500 && q !== f); const old = this.trail[0]; this.trail.push(f);
    const secs = old ? (f.time - old.time) / 1000 : 0, moved = old ? dist(old, f) : 0, clear = secs > 0.8 && moved > Math.max(3, f.accuracy * 0.35);
    const known = Number.isFinite(f.speed) && f.speed !== null && f.speed >= 0;
    const v = known ? f.speed : clear ? Math.min(moved / secs, 25) : 0;
    this.speed = v < 0.4 ? 0 : known ? v : lerp(this.speed, v, 0.6);
    if (Number.isFinite(f.course) && f.course !== null && this.speed > 0.8) this.want = f.course * Math.PI / 180;
    else if (clear) this.want = heading(old, f);
  }
  applyFix(f, prev) {
    if (f.away > 400) return;
    if (prev !== f) this.measure(f);
    const ahead = this.speed * f.lag;
    if (this.running && this.route) {
      const near = this.route.project(f, this.goal);
      if (near.d < Math.max(18, Math.min(f.accuracy, 40))) { this.goal = near.at; this.aim = near.at + ahead; this.off = 0; if (Math.abs(this.at - near.at) > 80) this.at = near.at; }
      else { this.off++; if (this.off >= 3) { this.off = 0; Object.assign(this.pos, { x: f.x, z: f.z }); this.say('offroute'); } }
      return;
    }
    const w = this.want ?? 0;
    this.target = { x: f.x + Math.sin(w) * ahead, z: f.z - Math.cos(w) * ahead };
    if (!prev || dist(this.pos, this.target) > 120) Object.assign(this.pos, this.target);
  }
  // Readings come about once a second. In between, the position keeps moving at the last known speed, and slows down when none come.
  get coast() { const age = this.fix ? (performance.now() - this.fix.time) / 1000 : 9; return this.speed * clamp(1 - (age - 3) / 2.5, 0, 1); }

  update(dt) {
    const r = this.route;
    if (this.running && r) {
      if (this.source === 'sim' && this.free) { if (!this.arrived) this.roam(dt); }
      else if (this.source === 'sim' && !this.arrived) {
        const top = clamp(r.length / r.seconds * 1.15, 1.3, 11), next = r.next(this.at), left = next.at - this.at;
        const ease = this.rate > 1 ? 1 : clamp(0.3 + left / 28, 0.3, 1);
        const want = (this.gas ? 24 : top) * Math.max(ease, 0.35);
        this.speed = lerp(this.speed, want, 1 - Math.exp(-dt * (this.gas && want > this.speed ? 1 : 2)));
        this.at = Math.min(r.length, this.at + this.speed * this.rate * dt);
      } else if (this.source === 'gps') {
        // The aim runs ahead smoothly. The shown position closes the gap by going a little faster or slower, never in jumps,
        // and rolls backwards only when it is clearly too far on.
        const v = this.coast; this.aim = Math.min((this.aim ?? this.goal) + v * dt, r.length);
        const gap = this.aim - this.at, back = gap < -25 ? -6 : 0;
        const want = clamp(v + gap * 0.9, back, v * 1.5 + 3 + Math.max(0, gap - 15));
        this.pace = lerp(this.pace || 0, want, 1 - Math.exp(-dt * 5)); if (Math.abs(this.pace) < 0.03) this.pace = 0;
        this.at = clamp(this.at + this.pace * dt, 0, r.length);
      }
      if (!this.free) {
        if (!this.arrived || this.source === 'sim') { const p = r.point(this.at), k = Math.exp(-dt * 1.8); this.slip.x *= k; this.slip.z *= k; this.pos = { x: p.x + this.slip.x, z: p.z + this.slip.z }; }
        this.heading += angleDiff(this.heading, r.heading(this.at)) * (1 - Math.exp(-dt * (this.gas ? 6 : 4) * this.rate));
      }
      if (!this.arrived && r.length - this.at < Math.min(14, r.length * 0.3)) { this.arrived = true; this.speed = 0; this.say('arrived'); }
    } else if (this.source === 'gps' && this.target) {
      const v = this.coast, w = this.want ?? 0, vx = Math.sin(w) * v, vz = -Math.cos(w) * v, k = 1 - Math.exp(-dt * 5), pull = this.speed ? 1.2 : 0.35;   // standing still, small errors hardly show
      this.target.x += vx * dt; this.target.z += vz * dt;
      const p = this.push ??= { x: 0, z: 0 };
      p.x = lerp(p.x, vx + (this.target.x - this.pos.x) * pull, k); p.z = lerp(p.z, vz + (this.target.z - this.pos.z) * pull, k);
      this.pos.x += p.x * dt; this.pos.z += p.z * dt;
      if (this.want !== undefined) this.heading += angleDiff(this.heading, this.want) * (1 - Math.exp(-dt * 4));
    }
  }
  get left() { return this.route ? this.route.length - this.at : 0; }
}
