// Where the person is and how far along the route: from GPS, a simulated ride or keys.
import { toWorld, dist, heading, angleDiff, clamp, lerp } from './geo.js';

export class Navigator extends EventTarget {
  constructor(world, start) {
    super();
    this.world = world;
    this.pos = { x: start.x, z: start.z }; this.heading = start.heading || 0; this.speed = 0;
    this.source = 'manual'; this.route = null; this.at = 0; this.running = false; this.arrived = false; this.rate = 1;
  }
  say(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  setRoute(route) { this.route = route; this.at = 0; this.goal = 0; this.off = 0; this.arrived = false; }
  go(source) {
    this.source = source; this.running = true; this.arrived = false; this.speed = 0;
    if (source === 'sim') { this.at = 0; Object.assign(this.pos, this.route.point(0)); this.heading = this.route.heading(0); }
    if (source === 'gps' && this.fix) this.applyFix(this.fix);
  }
  stop() { this.running = false; this.speed = 0; this.arrived = false; if (this.source === 'sim') this.source = this.watch != null ? 'gps' : 'manual'; }

  startGps() {
    if (this.watch != null) return;
    if (!navigator.geolocation) return this.say('gpserror');
    this.watch = navigator.geolocation.watchPosition(p => this.onFix(p), e => {
      if (e.code === 1) { this.stopGps(); this.say('gpserror'); } else this.say('gpswait');
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  }
  stopGps() {
    if (this.watch != null) navigator.geolocation.clearWatch(this.watch);
    this.watch = null; this.fix = null;
    if (this.source === 'gps') this.source = 'manual';
  }
  onFix({ coords: c }) {
    const p = toWorld([c.longitude, c.latitude]), { x0, x1, z0, z1 } = this.world.bounds;
    const away = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1));
    const prev = this.fix;
    this.fix = { ...p, accuracy: c.accuracy, speed: c.speed, course: c.heading, time: performance.now(), away };
    if (away > 400) { this.say('gpsfar', away); return; }
    if (this.source !== 'sim') { this.source = 'gps'; this.applyFix(this.fix, prev); }
    this.say('gpsfix', this.fix);
  }
  applyFix(f, prev) {
    if (f.away > 400) return;
    const moved = prev ? dist(prev, f) : 0, secs = prev ? (f.time - prev.time) / 1000 : 0;
    this.speed = Number.isFinite(f.speed) && f.speed !== null ? f.speed : secs > 0 && moved > f.accuracy * 0.5 ? Math.min(moved / secs, 25) : 0;
    if (this.running && this.route) {
      const near = this.route.project(f, this.goal);
      if (near.d < Math.max(18, Math.min(f.accuracy, 40))) { this.goal = near.at; this.off = 0; if (Math.abs(this.at - near.at) > 80) this.at = near.at; }
      else { this.off++; if (this.off >= 3) { this.off = 0; Object.assign(this.pos, { x: f.x, z: f.z }); this.say('offroute'); } }
      return;
    }
    this.target = { x: f.x, z: f.z };
    if (Number.isFinite(f.course) && f.course !== null && this.speed > 0.8) this.want = f.course * Math.PI / 180;
    else if (moved > 4) this.want = heading(prev, f);
  }

  // Free movement with keys or the on-screen stick.
  move(dt, forward, turn, top) {
    if (this.running || this.source === 'gps') return;
    this.speed = lerp(this.speed, forward * top, 1 - Math.exp(-dt * 3));
    if (Math.abs(this.speed) < 0.03) this.speed = 0;
    this.heading += turn * dt * 1.7;
    if (!this.speed) return;
    const step = this.speed * dt, h = this.heading;
    const next = { x: this.pos.x + Math.sin(h) * step, z: this.pos.z - Math.cos(h) * step };
    const { x0, x1, z0, z1 } = this.world.bounds;
    if (!this.world.buildingAt(next) || this.world.buildingAt(this.pos)) { this.pos.x = clamp(next.x, x0 - 200, x1 + 200); this.pos.z = clamp(next.z, z0 - 200, z1 + 200); }
    else this.speed = 0;
  }

  update(dt) {
    const r = this.route;
    if (this.running && r) {
      if (this.source === 'sim' && !this.arrived) {
        const top = clamp(r.length / r.seconds * 1.15, 1.3, 11), next = r.next(this.at), left = next.at - this.at;
        const ease = this.rate > 1 ? 1 : clamp(0.3 + left / 28, 0.3, 1);
        const want = top * Math.max(ease, 0.35);
        this.speed = lerp(this.speed, want, 1 - Math.exp(-dt * 2));
        this.at = Math.min(r.length, this.at + this.speed * this.rate * dt);
      } else if (this.source === 'gps') {
        // Keep rolling between fixes, about one second apart, then settle on the last one.
        const age = this.fix ? (performance.now() - this.fix.time) / 1000 : 9;
        const aim = this.goal + (age < 2.5 ? this.speed * age : this.speed * 2.5);
        this.at = clamp(lerp(this.at, aim, 1 - Math.exp(-dt * 3)), 0, r.length);
      }
      if (!this.arrived || this.source === 'sim') Object.assign(this.pos, r.point(this.at));
      const h = r.heading(this.at);
      this.heading += angleDiff(this.heading, h) * (1 - Math.exp(-dt * 4 * this.rate));
      if (!this.arrived && r.length - this.at < Math.min(14, r.length * 0.3)) { this.arrived = true; this.speed = 0; this.say('arrived'); }
    } else if (this.source === 'gps' && this.target) {
      const k = 1 - Math.exp(-dt * 3);
      this.pos.x = lerp(this.pos.x, this.target.x, k); this.pos.z = lerp(this.pos.z, this.target.z, k);
      if (this.want !== undefined) this.heading += angleDiff(this.heading, this.want) * k;
    }
  }
  get left() { return this.route ? this.route.length - this.at : 0; }
}
