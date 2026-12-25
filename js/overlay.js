// Things drawn over the map: route line, position marker, destination sign, handlebars.
import * as THREE from 'three';
import { dist, angleDiff } from './geo.js';

const BLUE = 0x1667ff, RED = '#e0322b';

export class RouteLine {
  constructor(scene) {
    this.scene = scene;
    const shader = ghost => new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { w: { value: 2 }, done: { value: 0 }, time: { value: 0 }, gap: { value: 12 }, ghost: { value: ghost }, color: { value: new THREE.Color(BLUE) }, dots: { value: 0 } },
      vertexShader: `attribute vec2 off; attribute float d, s; uniform float w; varying float vd, vs;
        void main(){ vd = d; vs = s; vec3 p = position; p.xz += off * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform float w, done, time, gap, ghost, dots; uniform vec3 color; varying float vd, vs;
        void main(){
          float e = abs(vs), aa = fwidth(vs) * 1.2;
          vec3 c = mix(color, vec3(1.), smoothstep(.76 - aa, .76 + aa, e));
          float q = fract((vd + e * w * .55 - time * gap * .35) / gap) * gap;
          float a = 1. - smoothstep(w * .22, w * .22 + max(fwidth(vd), .01) * 1.5, q);
          c = mix(c, vec3(1.), a * step(e, .5) * .95);
          float alpha = 1. - smoothstep(1. - aa, 1., e);
          if (dots > .5) { if (fract(vd / (w * 1.8)) > .5) discard; c = color; }
          if (vd < done) discard;
          gl_FragColor = vec4(c, alpha * mix(1., .32, ghost));
          #include <colorspace_fragment>
        }`,
    });
    this.solid = shader(0); this.ghost = shader(1);
    this.meshes = [];
  }
  geometry(pts) {
    const pos = [], off = [], d = [], s = [], idx = [];
    let run = 0;
    pts.forEach((p, i) => {
      const a = pts[i - 1], b = pts[i + 1];
      if (a) run += dist(a, p);
      const n = (u, v) => { const l = dist(u, v) || 1; return [-(v.z - u.z) / l, (v.x - u.x) / l]; };
      const n0 = a ? n(a, p) : n(p, b), n1 = b ? n(p, b) : n0;
      let mx = n0[0] + n1[0], mz = n0[1] + n1[1]; const l = Math.hypot(mx, mz);
      const sharp = l < 0.9;
      const push = (x, z) => { for (const k of [-1, 1]) { pos.push(p.x, 0, p.z); off.push(x * k / 2, z * k / 2); d.push(run); s.push(k); } };
      if (sharp) { push(...n0); push(...n1); }
      else { mx /= l; mz /= l; const m = 1 / Math.max(0.45, mx * n0[0] + mz * n0[1]); push(mx * m, mz * m); }
    });
    for (let i = 0; i + 3 < pos.length / 3; i += 2) idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(off, 2));
    g.setAttribute('d', new THREE.Float32BufferAttribute(d, 1)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(idx);
    return g;
  }
  set(route) {
    for (const m of this.meshes) { this.scene.remove(m); m.geometry.dispose(); }
    this.meshes = [];
    if (!route) return;
    const add = (pts, mat, order) => { const m = new THREE.Mesh(this.geometry(pts), mat); m.renderOrder = order; m.frustumCulled = false; this.scene.add(m); this.meshes.push(m); return m; };
    // Painted on the ground before buildings, then faintly again on top of them.
    const pts = smooth(route.pts);
    this.solid.transparent = false; this.solid.depthTest = true; add(pts, this.solid, -50);
    this.ghostMesh = add(pts, this.ghost, 40);
    if (route.lastLeg > 4) {
      this.tail ??= Object.assign(this.solid.clone(), {}); this.tail.uniforms.dots.value = 1; this.tail.uniforms.color.value.set(RED);
      this.tail.transparent = false; this.tail.depthTest = true;
      add([route.pts.at(-1), route.dest], this.tail, -49);
    }
    this.scale = sum(pts) / route.length;
  }
  update(time, width, done, ghost) {
    for (const m of [this.solid, this.ghost]) { m.uniforms.w.value = width; m.uniforms.gap.value = width * 5; m.uniforms.time.value = time; m.uniforms.done.value = done * (this.scale || 1); }
    if (this.tail) this.tail.uniforms.w.value = width * 0.7;
    if (this.ghostMesh) this.ghostMesh.visible = ghost;
  }
}
const sum = p => p.reduce((s, q, i) => s + (i ? dist(p[i - 1], q) : 0), 0);
// Round corners so the line bends the way a rider would.
function smooth(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1], la = dist(a, p), lb = dist(p, b), r = Math.min(4, la / 2.2, lb / 2.2);
    const s = { x: p.x + (a.x - p.x) * r / la, z: p.z + (a.z - p.z) * r / la }, e = { x: p.x + (b.x - p.x) * r / lb, z: p.z + (b.z - p.z) * r / lb };
    for (let k = 0; k <= 4; k++) { const u = k / 4, v = 1 - u; out.push({ x: v * v * s.x + 2 * u * v * p.x + u * u * e.x, z: v * v * s.z + 2 * u * v * p.z + u * u * e.z }); }
  }
  out.push(pts.at(-1));
  return out;
}

export class Marker {
  constructor(scene) {
    this.g = new THREE.Group();
    const mat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const disc = (r, m, y, order) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), m); d.rotation.x = -Math.PI / 2; d.position.y = y; d.renderOrder = order; this.g.add(d); return d; };
    disc(1.7, mat(0x1667ff, 0.2), 0.1, 50); disc(1.05, mat(0xffffff), 0.12, 51); disc(0.86, mat(BLUE), 0.14, 52);
    const s = new THREE.Shape([[0, 0.62], [0.46, -0.45], [0, -0.2], [-0.46, -0.45]].map(p => new THREE.Vector2(...p)));
    const a = new THREE.Mesh(new THREE.ShapeGeometry(s), mat(0xffffff)); a.rotation.x = -Math.PI / 2; a.position.y = 0.16; a.renderOrder = 53;
    // A beam and a pointer at the edge of the dot show which way the phone faces. The beam fades out.
    const n = 20, wide = 0.55, far = 6.2, pos = [], col = [], c = new THREE.Color(BLUE);
    for (let i = 0; i < n; i++) for (const [k, r] of [[i, 0], [i, 1], [i + 1, 1]]) { const w = (k / n * 2 - 1) * wide; pos.push(Math.sin(w) * r * far, 0, -Math.cos(w) * r * far); col.push(c.r, c.g, c.b, r ? 0 : 0.75); }
    const fan = new THREE.BufferGeometry(); fan.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fan.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    const light = mat(0xffffff); light.vertexColors = true; const beam = new THREE.Mesh(fan, light); beam.position.y = 0.08; beam.renderOrder = 49;
    const tip = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 2], [0.62, 1.22], [0, 1.4], [-0.62, 1.22]].map(p => new THREE.Vector2(...p)))), mat(BLUE)); tip.rotation.x = -Math.PI / 2; tip.position.y = 0.13; tip.renderOrder = 51;
    this.look = new THREE.Group(); this.look.add(beam, tip); this.look.visible = false;
    this.g.add(a, this.look); scene.add(this.g);
  }
  // The compass leads while standing or walking slowly. On the move, the way the person goes is steadier than a compass near an engine.
  face(compass, nav, dt) {
    const gps = nav.source === 'gps', want = gps && compass !== null && nav.speed < 2.5 ? compass : nav.heading;
    this.angle = this.angle === undefined || !gps ? want : this.angle + angleDiff(this.angle, want) * (1 - Math.exp(-dt * 9));
    this.g.rotation.y = -this.angle; this.look.visible = gps && (compass !== null || nav.want !== undefined || nav.running);
  }
}

export class Sign {
  constructor(scene) {
    this.c = document.createElement('canvas'); this.c.width = 1024; this.c.height = 384;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, depthTest: false, depthWrite: false, fog: false, transparent: true }));
    this.sprite.center.set(0.5, 0); this.sprite.renderOrder = 60;
    this.pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 10), new THREE.MeshBasicMaterial({ color: RED, depthTest: false, depthWrite: false, transparent: true, fog: false }));
    this.pole.geometry.translate(0, 0.5, 0); this.pole.renderOrder = 58;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 40), new THREE.MeshBasicMaterial({ color: RED, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = -48; this.ring.material.transparent = false; this.ring.material.depthTest = true;
    this.g = new THREE.Group(); this.g.add(this.sprite, this.pole, this.ring); this.g.visible = false; scene.add(this.g);
  }
  text(name, note) {
    const key = name + '|' + note;
    if (key === this.key) return;
    this.key = key;
    const g = this.c.getContext('2d'); g.clearRect(0, 0, 1024, 384);
    const F = '"Be Vietnam Pro", "Segoe UI", sans-serif';
    let size = 124, rows;
    const wrap = () => { const out = ['']; for (const w of name.split(/\s+/)) { const s = (out.at(-1) + ' ' + w).trim(); if (g.measureText(s).width > 910 && out.at(-1)) out.push(w); else out[out.length - 1] = s; } return out; };
    for (;; size -= 6) { g.font = `800 ${size}px ${F}`; rows = wrap(); const ok = rows.length === 1 ? true : rows.length === 2 && size <= 92; if ((ok && rows.every(r => g.measureText(r).width <= 920)) || size < 46) break; }
    rows = rows.slice(0, 2);
    const wide = Math.max(...rows.map(r => g.measureText(r).width)); g.font = `700 74px ${F}`;
    const w = Math.min(1012, Math.max(wide, g.measureText(note).width) + 96), x = (1024 - w) / 2, h = 330;
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, 4, w, h, 44); g.fill();
    g.beginPath(); g.moveTo(476, 330); g.lineTo(548, 330); g.lineTo(512, 380); g.fill();
    g.fillStyle = RED; g.beginPath(); g.roundRect(x + 12, 16, w - 24, h - 24, 34); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${size}px ${F}`; rows.forEach((r, i) => g.fillText(r, 512, rows.length === 1 ? 116 : 78 + i * size * 1.08));
    g.fillStyle = '#ffe27a'; g.font = `700 74px ${F}`; g.fillText(note, 512, 262);
    this.tex.needsUpdate = true;
  }
  update(p, roof, camera, above, time, portrait) {
    const d = Math.hypot(camera.position.x - p.x, camera.position.y, camera.position.z - p.z);
    const w = above ? d * (portrait ? 0.3 : 0.24) : Math.min(Math.max(d * (portrait ? 0.4 : 0.32), 4.2), 90);
    const y = above ? roof + d * 0.045 : Math.min(3.1 + d * 0.05, 26);
    this.g.position.set(p.x, 0, p.z);
    this.sprite.scale.set(w, w * 0.375, 1); this.sprite.position.y = y;
    // Slide the plate sideways when its place is close to the edge of the screen.
    const at = this.edge ??= new THREE.Vector3(); at.set(p.x, y, p.z).project(camera);
    const half = w / (2 * Math.tan(camera.fov * Math.PI / 360) * d * camera.aspect) + 0.02;
    this.sprite.center.x = above && Math.abs(at.x) < 1 ? 0.5 + Math.max(-0.42, Math.min(0.42, (at.x - Math.max(half - 1, Math.min(1 - half, at.x))) / (2 * half))) : 0.5;
    this.pole.scale.set(w * 0.022, y, w * 0.022);
    const r = (above ? d * 0.02 : 1.6) * (1 + 0.18 * Math.sin(time * 4)); this.ring.scale.setScalar(r);
  }
}

// A scooter's handlebars and dash, fixed to the camera in driving view.
export function handlebars() {
  const g = new THREE.Group(), m = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: e, fog: false });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  const body = m(0xe0322b, 0x3a0906), dark = m(0x20262e), grey = m(0xaab3bd);
  const front = new THREE.Shape(); front.moveTo(-0.17, 0); front.bezierCurveTo(-0.2, 0.12, -0.1, 0.17, 0, 0.17); front.bezierCurveTo(0.1, 0.17, 0.2, 0.12, 0.17, 0); front.bezierCurveTo(0.1, -0.1, -0.1, -0.1, -0.17, 0);
  add(new THREE.ExtrudeGeometry(front, { depth: 0.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 14 }), body, 0, -0.04, -0.06, -0.95);
  add(new THREE.CylinderGeometry(0.075, 0.085, 0.02, 28), dark, 0, 0.055, 0.03, 0.62);
  add(new THREE.TorusGeometry(0.078, 0.007, 8, 32), grey, 0, 0.064, 0.036, -0.95);
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 10), grey, s * 0.27, 0.02, 0.03, 0, s * -0.22, Math.PI / 2 + s * 0.12);
    add(new THREE.CylinderGeometry(0.023, 0.023, 0.15, 12), dark, s * 0.44, 0.0, 0.075, 0, s * -0.22, Math.PI / 2 + s * 0.12);
    add(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), grey, s * 0.42, 0.005, 0.02, 0, s * -0.3, Math.PI / 2 + s * 0.1);
    add(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 6), dark, s * 0.31, 0.1, 0.0, 0, 0, -s * 0.35);
    const mir = add(new THREE.SphereGeometry(0.058, 20, 14), dark, s * 0.345, 0.2, 0.0); mir.scale.set(1.2, 0.8, 0.25);
    const gl = add(new THREE.CircleGeometry(0.05, 24), m(0xbfe2ef, 0x3d5a66), s * 0.345, 0.2, 0.0155); gl.scale.set(1.2, 0.8, 1);
  }
  g.traverse(o => { o.renderOrder = 80; o.frustumCulled = false; });
  return g;
}
