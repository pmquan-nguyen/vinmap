// The motorbike and its rider seen from outside, and the two stunts of the demo ride.
import * as THREE from 'three';
import { clamp, lerp } from './geo.js';

const LENGTH = { wheelie: 3.6, backflip: 3.9, drift: 3.6 };
const REAR = { y: 0.27, z: 0.66 };
// Hips height and depth, then the angles of torso, shoulders, how far the arms open, elbows, thighs and knees.
const POSE = {
  sit: [0.96, 0.3, -0.45, 1.37, 0.12, 0.2, 1.25, -1.05],
  back: [0.96, 0.32, -0.42, 1.48, 0.12, 0, 1.3, -1.0],
  slide: [0.93, 0.3, -0.35, 1.3, 0.3, 0.25, 1.15, -0.95],
  stand: [1.71, 0.24, 0, 2.6, 0.55, 0, 0, 0],
  crouch: [1.38, 0.3, -0.55, -0.7, 0.2, 0.2, 1.15, -1.75],
  tuck: [1.6, 0.24, -0.35, 1.1, 0.1, 0.7, 2.0, -2.2],
};
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// Tyre smoke and the marks left on the road. A fixed number of each, used again in turn.
class Skid {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fffc'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(0.13, 0.62).rotateX(-Math.PI / 2);
    const pool = (n, make) => Array.from({ length: n }, () => { const o = make(); o.visible = false; o.life = 0; scene.add(o); return o; });
    this.puffs = pool(26, () => new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xe6eaee, transparent: true, depthWrite: false })));
    this.marks = pool(70, () => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x11151a, transparent: true, depthWrite: false })));
    this.i = this.j = 0; this.gap = 0;
  }
  lay(x, z, heading, step) {
    this.gap += step; if (this.gap < 0.45) return; this.gap = 0;
    const m = this.marks[this.i++ % 70]; m.position.set(x, 0.05, z); m.rotation.y = -heading; m.life = 4;
    const p = this.puffs[this.j++ % 26]; p.position.set(x, 0.25, z); p.life = 1; p.dx = Math.random() - 0.5; p.dz = Math.random() - 0.5;
  }
  clear() { for (const o of [...this.puffs, ...this.marks]) { o.life = 0; o.visible = false; } }
  update(dt) {
    for (const m of this.marks) if (m.life > 0) { m.life -= dt; m.visible = m.life > 0; m.material.opacity = Math.min(0.6, m.life * 0.4); }
    for (const p of this.puffs) if (p.life > 0) { p.life -= dt * 0.9; p.visible = p.life > 0; p.position.x += p.dx * dt; p.position.z += p.dz * dt; p.position.y += dt * 0.9; p.scale.setScalar(0.5 + (1 - p.life) * 2.4); p.material.opacity = p.life * 0.75; }
  }
}

export class Rider {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g);
    this.mix = 0; this.kind = null; this.time = 0;
    this.first = false;               // see the wheelie and the drift through the rider's own eyes
    this.lift = this.slide = 0;       // how far the front is up, and how far the bike points away from where it is going
    this.skid = new Skid(scene);
    const m = (color, emissive = 0) => new THREE.MeshLambertMaterial({ color, emissive });
    const red = m(0xe0322b, 0x2a0604), dark = m(0x20262e), grey = m(0xaab3bd), skin = m(0xe2ac83), shirt = m(0x1667ff, 0x04123a), jeans = m(0x2f4058), white = m(0xf4f6f8), lamp = m(0xfff3c4, 0xb89a4a), tail = m(0xff3b30, 0xa01008);
    const add = (to, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); to.add(o); return o; };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, l) => new THREE.CylinderGeometry(r, r, l, 10), limb = (r, l) => new THREE.CapsuleGeometry(r, l - r, 4, 10).translate(0, -l / 2, 0);

    this.shadow = add(this.g, new THREE.CircleGeometry(1, 24).scale(0.42, 1.05, 1), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.03, 0, -Math.PI / 2);
    // Turns about the back wheel for the wheelie.
    this.bike = new THREE.Group(); this.bike.position.set(0, REAR.y, REAR.z); this.g.add(this.bike);
    const b = new THREE.Group(); b.position.set(0, -REAR.y, -REAR.z); this.bike.add(b);
    this.wheels = [REAR.z, -REAR.z].map(z => { const w = new THREE.Group(); w.position.set(0, REAR.y, z); b.add(w); add(w, new THREE.TorusGeometry(0.21, 0.065, 8, 22), dark, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 3; i++) add(w, box(0.03, 0.38, 0.04), grey, 0, 0, 0, i * Math.PI / 3); return w; });
    add(b, box(0.3, 0.3, 0.72), red, 0, 0.56, 0.42, 0.08); add(b, box(0.27, 0.1, 0.72), dark, 0, 0.77, 0.36);
    add(b, box(0.3, 0.07, 0.42), dark, 0, 0.34, -0.12); add(b, box(0.38, 0.62, 0.07), red, 0, 0.66, -0.38, 0.28);
    add(b, box(0.17, 0.08, 0.44), red, 0, 0.55, -0.68); add(b, rod(0.035, 0.75), grey, 0, 0.62, -0.53, 0.32);
    add(b, box(0.26, 0.2, 0.16), red, 0, 1.0, -0.42); add(b, new THREE.SphereGeometry(0.075, 14, 10), lamp, 0, 1.0, -0.5);
    add(b, rod(0.018, 0.72), grey, 0, 1.08, -0.36, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { add(b, rod(0.028, 0.13), dark, s * 0.31, 1.08, -0.36, 0, 0, Math.PI / 2); add(b, rod(0.007, 0.2), dark, s * 0.24, 1.18, -0.38, 0, 0, -s * 0.3); add(b, new THREE.SphereGeometry(0.055, 12, 8), dark, s * 0.28, 1.28, -0.38).scale.z = 0.4; }
    add(b, box(0.2, 0.07, 0.04), tail, 0, 0.66, 0.8); add(b, rod(0.055, 0.5), grey, 0.2, 0.32, 0.62, 1.4); add(b, box(0.15, 0.12, 0.02), white, 0, 0.5, 0.8);
    this.pipe = new THREE.Group(); this.pipe.position.set(0.2, 0.37, 0.9); b.add(this.pipe);
    this.flame = add(this.pipe, new THREE.ConeGeometry(0.07, 0.4, 10), new THREE.MeshBasicMaterial({ color: 0xffa21f }), 0, 0, 0.18, Math.PI / 2); this.flame.visible = false; this.fire = 0;

    const man = this.man = new THREE.Group(); b.add(man);
    this.torso = new THREE.Group(); man.add(this.torso);
    add(this.torso, new THREE.CapsuleGeometry(0.155, 0.28, 5, 14), shirt, 0, 0.27, 0).scale.z = 0.75;
    add(this.torso, rod(0.05, 0.12), skin, 0, 0.55, 0); add(this.torso, new THREE.SphereGeometry(0.15, 20, 14), white, 0, 0.71, 0); add(this.torso, new THREE.SphereGeometry(0.135, 18, 12), dark, 0, 0.7, -0.03);
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.19, 0.45, 0); this.torso.add(a); add(a, limb(0.05, 0.29), shirt, 0, 0, 0); const f = new THREE.Group(); f.position.y = -0.28; a.add(f); add(f, limb(0.042, 0.28), skin, 0, 0, 0); return { a, f, s }; });
    this.legs = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.1, 0, 0); man.add(a); add(a, limb(0.075, 0.44), jeans, 0, 0, 0); const f = new THREE.Group(); f.position.y = -0.42; a.add(f); add(f, limb(0.058, 0.42), jeans, 0, 0, 0); add(f, box(0.1, 0.08, 0.24), white, 0, -0.43, -0.05); return { a, f }; });
    this.pose('sit', 'sit', 0);
  }

  pose(from, to, k) {
    const [y, z, torso, arm, open, elbow, thigh, knee] = POSE[from].map((v, i) => lerp(v, POSE[to][i], ease(k)));
    this.man.position.set(0, y, z); this.torso.rotation.x = torso;
    for (const { a, f, s } of this.arms) { a.rotation.set(arm, 0, s * open); f.rotation.x = elbow; }
    for (const { a, f } of this.legs) { a.rotation.set(thigh, 0, 0); f.rotation.x = knee; }
  }

  get busy() { return this.kind !== null; }
  start(kind, steer = 0) { if (this.busy) return false; this.way = steer ? Math.sign(steer) : Math.random() < 0.5 ? 1 : -1; this.kind = kind; this.time = 0; this.side = Math.random() < 0.5 ? 1 : -1; return true; }
  stop() { this.kind = null; this.mix = this.lift = this.slide = 0; this.g.visible = false; this.skid.clear(); }
  bang() { this.fire = 0.09; }

  // Moves everything on. `mix` is 0 in the rider's own view and 1 in the view from outside.
  update(dt, pos, heading, speed, steer) {
    const t = this.time += dt, on = this.busy;
    const outside = on && !(this.first && this.kind !== 'backflip');
    this.mix = clamp(this.mix + (outside ? dt / 0.4 : -dt / 0.45), 0, 1); this.g.visible = this.mix > 0.02;
    this.lift = this.kind === 'wheelie' ? ease((t - 0.35) / 0.5) * (1 - ease((t - 2.65) / 0.4)) * (0.82 + 0.07 * Math.sin(t * 7)) : 0;
    // One slide to each side, with a little shake as the tyre grips and lets go.
    this.slide = this.kind === 'drift' ? this.way * (ease((t - 0.3) / 0.4) - 2 * ease((t - 1.65) / 0.45) + ease((t - 2.95) / 0.45)) * (0.92 + 0.05 * Math.sin(t * 19)) : 0;
    const yaw = heading + this.slide;
    if (Math.abs(this.slide) > 0.25 && speed > 1) this.skid.lay(pos.x - Math.sin(yaw) * REAR.z, pos.z + Math.cos(yaw) * REAR.z, yaw, speed * dt);
    this.skid.update(dt);
    if (on && t > LENGTH[this.kind]) this.kind = null;
    if (!this.g.visible) return;
    this.g.position.set(pos.x, 0, pos.z); this.g.rotation.set(0, -yaw, 0); this.bike.rotation.z = -steer * 0.3 - this.slide * 0.42;
    for (const w of this.wheels) w.rotation.x -= speed * dt / REAR.y;
    this.fire -= dt; this.flame.visible = this.fire > 0; this.flame.scale.setScalar(0.7 + Math.random() * 0.7);
    this.bike.rotation.x = this.man.rotation.x = 0;
    if (this.kind === 'wheelie') {
      this.bike.rotation.x = this.lift; this.pose('sit', 'back', this.lift / 0.8);
    } else if (this.kind === 'drift') {
      // The inside foot reaches for the ground.
      this.pose('sit', 'slide', Math.abs(this.slide)); const leg = this.legs[this.slide > 0 ? 1 : 0], k = Math.min(1, Math.abs(this.slide)); leg.a.rotation.set(lerp(1.25, 0.75, k), 0, Math.sign(this.slide) * 0.75 * k); leg.f.rotation.x = lerp(-1.05, -0.15, k);
    } else if (this.kind === 'backflip') {
      const jump = clamp((t - 1.45) / 0.95, 0, 1);
      if (t < 1.15) this.pose('sit', 'stand', (t - 0.35) / 0.7);
      else if (t < 1.45) this.pose('stand', 'crouch', (t - 1.15) / 0.3);
      else if (t < 1.7) this.pose('crouch', 'tuck', (t - 1.45) / 0.22);
      else if (t < 2.15) this.pose('tuck', 'tuck', 0);
      else if (t < 2.4) this.pose('tuck', 'crouch', (t - 2.15) / 0.25);
      else if (t < 3) this.pose('crouch', 'stand', (t - 2.4) / 0.35);
      else this.pose('stand', 'sit', (t - 3) / 0.55);
      this.man.position.y += 4 * 1.35 * jump * (1 - jump); this.man.rotation.x = Math.PI * 2 * lerp(jump, ease(jump), 0.6);
    } else this.pose('sit', 'sit', 0);
  }

  // Where to watch from: beside and behind, never from inside a building.
  watch(camera, pos, heading, dt, world) {
    if (!this.mix) return;
    const h = heading + (this.side || 1) * (0.95 - 0.12 * Math.min(this.time, 3.5)); let d = 6;
    const at = () => ({ x: pos.x - Math.sin(h) * d, z: pos.z + Math.cos(h) * d });
    while (d > 1.8 && world.buildingAt(at())) d -= 0.4;
    const back = this.kind === 'wheelie' ? 0.75 : 0.1, p = at(), eye = new THREE.Vector3(p.x, 2.1, p.z), look = new THREE.Vector3(pos.x - Math.sin(heading) * back, this.kind === 'backflip' ? 1.75 : 1.4, pos.z + Math.cos(heading) * back);
    const q = camera.quaternion.clone(), k = ease(this.mix);
    camera.position.lerp(eye, k); camera.up.set(0, 1, 0);
    const m = new THREE.Matrix4().lookAt(eye, look, camera.up); camera.quaternion.copy(q.slerp(new THREE.Quaternion().setFromRotationMatrix(m), k));
  }
}
