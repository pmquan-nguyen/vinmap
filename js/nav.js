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

  setRoute(route) { this.route = route; this.at = 0; this.goal = 0; this.off = 0; this.arrived = false; this.start = route ? dist(this.pos, route.pts[0]) : 0; }
  go(source) {
    this.free = this.gas = false; this.steer = 0; this.slip = { x: 0, z: 0 };
    this.source = source; this.running = true; this.arrived = false; this.speed = 0;
    if (source === 'sim') { this.at = 0; Object.assign(this.pos, this.route.point(0)); this.heading = this.route.heading(0); }
    if (source === 'gps' && this.fix) this.applyFix(this.fix);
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
        // Keep rolling between fixes, about one second apart, then settle on the last one.
        const age = this.fix ? (performance.now() - this.fix.time) / 1000 : 9;
        const aim = this.goal + (age < 2.5 ? this.speed * age : this.speed * 2.5);
        this.at = clamp(lerp(this.at, aim, 1 - Math.exp(-dt * 3)), 0, r.length);
      }
      if (!this.free) {
        if (!this.arrived || this.source === 'sim') { const p = r.point(this.at), k = Math.exp(-dt * 1.8); this.slip.x *= k; this.slip.z *= k; this.pos = { x: p.x + this.slip.x, z: p.z + this.slip.z }; }
        this.heading += angleDiff(this.heading, r.heading(this.at)) * (1 - Math.exp(-dt * (this.gas ? 6 : 4) * this.rate));
      }
      if (!this.arrived && r.length - this.at < Math.min(14, r.length * 0.3)) { this.arrived = true; this.speed = 0; this.say('arrived'); }
    } else if (this.source === 'gps' && this.target) {
      const k = 1 - Math.exp(-dt * 3);
      this.pos.x = lerp(this.pos.x, this.target.x, k); this.pos.z = lerp(this.pos.z, this.target.z, k);
      if (this.want !== undefined) this.heading += angleDiff(this.heading, this.want) * k;
    }
  }
  get left() { return this.route ? this.route.length - this.at : 0; }
}
