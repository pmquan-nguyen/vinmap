// Building kit for the shop models: collects simple shapes, then turns them into a few meshes.
// Metres, y up. The shop front is at z = 0 and faces +z; the inside is at z < 0.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const patterns = new Map();
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// Small repeating patterns, drawn here so that no photograph is used as a surface.
function pattern(kind, a, b) {
  const key = kind + a + b; if (patterns.has(key)) return patterns.get(key);
  const c = canvas(256, 256), g = c.getContext('2d'); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b;
  const shade = (x, y, w, h, k) => { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * k})`; g.fillRect(x, y, w, h); g.fillStyle = b; };
  if (kind === 'tile') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { shade(i * 64, j * 64, 64, 64, 0.06); g.fillRect(i * 64, j * 64, 64, 2); g.fillRect(i * 64, j * 64, 2, 64); }
  if (kind === 'plank') for (let j = 0; j < 8; j++) { shade(0, j * 32, 256, 32, 0.12); g.fillRect(0, j * 32, 256, 2); g.fillRect((j * 97) % 256, j * 32, 2, 32); }
  if (kind === 'slat') for (let i = 0; i < 8; i++) { shade(i * 32, 0, 32, 256, 0.08); g.fillRect(i * 32, 0, 9, 256); }
  if (kind === 'brick') for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * 64 + (j % 2) * 32; shade(x, j * 32, 64, 32, 0.16); g.fillRect(x, j * 32, 64, 3); g.fillRect(x, j * 32, 3, 32); }
  if (kind === 'roof') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 32 + (j % 2) * 16; g.beginPath(); g.arc(x + 16, j * 32, 16, 0, Math.PI); g.lineWidth = 4; g.strokeStyle = b; g.stroke(); shade(x, j * 32, 32, 32, 0.1); }
  if (kind === 'stone') for (let i = 0; i < 90; i++) { g.globalAlpha = 0.28; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 7 + rnd() * 9, 5 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  const t = texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; patterns.set(key, t); return t;
}
let soft; // round shadow under furniture
function softTexture() {
  if (soft) return soft;
  const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return soft = texture(c);
}
let halo;
function haloTexture() {
  if (halo) return halo;
  const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.3, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return halo = texture(c);
}
const guessed = new THREE.MeshLambertMaterial({ color: 0x9d7bff, transparent: true, opacity: 0.62, side: THREE.DoubleSide });
const materials = {
  matte: new THREE.MeshLambertMaterial({ vertexColors: true }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  glass: new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, shininess: 90, specular: 0x99aabb, side: THREE.DoubleSide }),
  water: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false }),
};

export class Kit {
  constructor() {
    this.group = new THREE.Group(); this.bins = new Map(); this.m = new THREE.Matrix4(); this.isGuess = false; this.layer = 'base';
    this.walks = []; this.blocks = []; this.lights = []; this.halos = []; this.door = [0, 0];
  }
  // Everything made inside fn() is marked as guessed, not seen in a photo.
  guess(fn) { const was = this.isGuess; this.isGuess = true; fn(); this.isGuess = was; }
  // Everything made inside fn() is lifted off in the view from above.
  top(fn) { const was = this.layer; this.layer = 'top'; fn(); this.layer = was; }
  at(x, y, z, ry, fn) { const was = this.m.clone(); this.m.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); fn(); this.m = was; }
  matrix(x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
    return new THREE.Matrix4().multiplyMatrices(this.m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
  }
  put(g, color, x, y, z, o = {}) {
    const key = [this.layer, o.m || 'matte', this.isGuess].join('|');
    if (!this.bins.has(key)) this.bins.set(key, { pos: [], nor: [], col: [] });
    const b = this.bins.get(key), c = new THREE.Color(color);
    if (g.index) g = g.toNonIndexed(); g.applyMatrix4(this.matrix(x, y, z, o));
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { b.pos.push(p[i]); b.nor.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) b.col.push(c.r, c.g, c.b);
  }
  box(c, w, h, d, x, y, z, o) { this.put(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o); }
  cyl(c, r1, r0, h, x, y, z, o, n = 14) { this.put(new THREE.CylinderGeometry(r1, r0, h, n), c, x, y + h / 2, z, o); }
  ball(c, r, x, y, z, o) { this.put(new THREE.SphereGeometry(r, 12, 8), c, x, y, z, o); }
  shape(s, t, c, x, y, z, o) { this.put(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 12 }), c, x, y, z, o); }
  // Outline of a rectangle, or of an arch when arch is true, with its base at y.
  static outline({ x, y, w, h, arch }, S = THREE.Shape) {
    const s = new S(), l = x - w / 2, r = x + w / 2, top = arch ? y + h - w / 2 : y + h;
    s.moveTo(l, y); s.lineTo(r, y); s.lineTo(r, top); if (arch) s.absarc(x, top, w / 2, 0, Math.PI, false); s.lineTo(l, top); s.lineTo(l, y); return s;
  }
  wall(c, w, h, t, x, y, z, holes = [], o) { const s = Kit.outline({ x: 0, y: 0, w, h }); for (const q of holes) s.holes.push(Kit.outline(q, THREE.Path)); this.shape(s, t, c, x, y, z, o); }
  // A closed window on an upper floor, with its trim.
  window(x, y, z, w, h, arch, trim = '#f7f3ea') {
    this.shape(Kit.outline({ x, y: y - 0.1, w: w + 0.24, h: h + 0.22, arch }), 0.07, trim, 0, 0, z);
    this.shape(Kit.outline({ x, y, w, h, arch }), 0.03, '#37424a', 0, 0, z + 0.06); this.box('#20262a', 0.05, h - 0.05, 0.05, x, y, z + 0.1); this.box('#20262a', w, 0.05, 0.05, x, y + h * 0.5, z + 0.1);
  }
  gable(wall, roof, x, y, z, w, rise, depth) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rise); this.shape(s, depth, wall, x, y, z - depth);
    const l = Math.hypot(w / 2, rise) + 0.35, a = Math.atan2(rise, w / 2);
    for (const k of [-1, 1]) this.box(roof, l, 0.13, depth + 0.5, x + k * (w / 4 + 0.1), y + rise / 2 - 0.02, z - depth / 2 + 0.12, { rz: -k * a });
  }
  mesh(g, mat, x, y, z, o, shadow = false) {
    const m = new THREE.Mesh(g, mat); m.applyMatrix4(this.matrix(x, y, z, o)); m.userData = { guess: this.isGuess, top: this.layer === 'top' }; m.receiveShadow = true; m.castShadow = shadow; this.group.add(m); return m;
  }
  // A patterned flat surface. size is how many metres one repeat covers.
  panel(kind, a, b, w, h, x, y, z, o = {}, size = 2.4) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / size, uv.getY(i) * h / size);
    this.mesh(g, new THREE.MeshLambertMaterial({ map: pattern(kind, a, b), side: THREE.DoubleSide }), x, y, z, o);
  }
  floor(kind, a, b, w, d, x, y, z, size) { this.panel(kind, a, b, w, d, x, y, z, { rx: -Math.PI / 2 }, size); }
  skirt(kind, a, b, r1, r0, h, x, y, z, from, sweep, size = 1.2) {
    const g = new THREE.CylinderGeometry(r1, r0, h, 28, 1, true, from, sweep), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r0 * sweep / size, uv.getY(i) * Math.hypot(h, r0 - r1) / size);
    this.mesh(g, new THREE.MeshLambertMaterial({ map: pattern(kind, a, b), side: THREE.DoubleSide }), x, y + h / 2, z, {}, true);
  }
  // Lettering in our own typefaces. Sizes and positions are in metres from the middle of the sign.
  text(lines, w, h, x, y, z, o = {}) {
    const k = Math.min(256, 2048 / w), c = canvas(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d');
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
    g.scale(k, k); g.translate(w / 2, h / 2); o.draw?.(g);
    for (const { t, s, c: color, x = 0, y = 0, f = '700 1px "Be Vietnam Pro"', max = w * 0.96, halo: glow } of lines) {
      g.save(); g.translate(x, y); g.scale(s, s); g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = g.measureText(t).width, q = Math.min(1, max / s / l); g.scale(q, q);
      if (glow) { g.shadowColor = glow; g.shadowBlur = 0.22 * s * k; } g.fillStyle = color; g.fillText(t, 0, 0); if (glow) g.fillText(t, 0, 0); g.restore();
    }
    const M = o.lit ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial, m = this.mesh(new THREE.PlaneGeometry(w, h), new M({ map: texture(c), transparent: !o.bg, side: o.both ? THREE.DoubleSide : THREE.FrontSide }), x, y, z, o);
    m.receiveShadow = !o.lit; if (o.lit) m.userData.lit = true; return m;
  }
  shade(w, d = w, y = 0.012) { this.mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: softTexture(), transparent: true, depthWrite: false }), 0, y, 0, { rx: -Math.PI / 2 }).userData.shade = true; }
  block(r) { const p = V(0, 0, 0).applyMatrix4(this.m); this.blocks.push({ x: p.x, z: p.z, r }); }
  walk(x0, z0, x1, z1, y) { this.walks.push({ x0, z0, x1, z1, y }); }
  light(x, y, z, color = '#ffd9a0', power = 14, reach = 9) { const p = V(x, y, z).applyMatrix4(this.m); p.y -= 0.35; this.lights.push({ p, color, power: power * 0.55, reach }); }
  bulb(x, y, z, c = '#ffe2ae', r = 0.06, size = 0.9) { this.ball(c, r, x, y, z, { m: 'glow' }); if (size) this.halos.push({ p: V(x, y, z).applyMatrix4(this.m), c, size, top: this.layer === 'top' }); }

  // ---------- things found in shops ----------
  table(top, leg, w, d, h = 0.75, n = 1) {
    this.box(top, w, 0.045, d, 0, h - 0.045, 0);
    if (n === 1) for (const x of [-1, 1]) for (const z of [-1, 1]) this.box(leg, 0.045, h - 0.045, 0.045, x * (w / 2 - 0.05), 0, z * (d / 2 - 0.05));
    else { this.cyl(leg, 0.035, 0.035, h - 0.05, 0, 0, 0); this.cyl(leg, 0.22, 0.24, 0.03, 0, 0, 0); }
    this.shade(w * 1.7, d * 1.9); this.block(Math.max(w, d) / 2 + 0.25);
  }
  round(top, leg, r, h = 0.75) { this.cyl(top, r, r, 0.05, 0, h - 0.05, 0, {}, 28); this.cyl(leg, r * 0.18, r * 0.18, h - 0.05, 0, 0, 0); this.cyl(leg, r * 0.45, r * 0.5, 0.04, 0, 0, 0); this.shade(r * 3); this.block(r + 0.3); }
  // The back of a chair is on its -z side.
  chair(seat, frame, back = frame) {
    this.box(seat, 0.42, 0.05, 0.42, 0, 0.43, 0); for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) this.box(frame, 0.035, 0.43, 0.035, x, 0, z);
    for (const x of [-0.18, 0.18]) this.box(frame, 0.035, 0.42, 0.035, x, 0.46, -0.19); this.box(back, 0.42, 0.2, 0.03, 0, 0.68, -0.19); this.shade(0.75);
  }
  stool(c, w = 0.36, h = 0.45) { this.box(c, w, 0.05, 0.32, 0, h - 0.05, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) this.box(c, 0.04, h - 0.05, 0.04, x * (w / 2 - 0.04), 0, z * 0.12); this.shade(w * 1.8); }
  setting(n, gap, make) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; this.at(Math.sin(a) * gap, 0, Math.cos(a) * gap, a + Math.PI, make); } }
  bowl(x, y, z, c = '#ffffff', soup = '#e2b45c') { this.cyl(c, 0.11, 0.06, 0.07, x, y, z); this.cyl(soup, 0.095, 0.095, 0.01, x, y + 0.064, z); this.ball('#5aa845', 0.02, x + 0.03, y + 0.078, z); this.ball('#5aa845', 0.018, x - 0.03, y + 0.078, z + 0.02); }
  plant(s = 1, pot = '#c9c2b6', leaf = '#4d8a43') { this.cyl(pot, 0.17 * s, 0.12 * s, 0.3 * s, 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 * s; this.put(new THREE.ConeGeometry(0.05 * s, 0.62 * s, 5), i % 3 ? leaf : '#6fa850', Math.cos(a) * r, 0.55 * s, Math.sin(a) * r, { rz: -Math.cos(a) * 0.55, rx: Math.sin(a) * 0.55 }); } this.shade(0.8 * s); }
  bush(w, h, d, a = '#4d8a43', b = '#6fa850') { const n = Math.max(2, Math.round(w / 0.28)); for (let i = 0; i < n * 2; i++) { const x = (i % n + 0.5) / n * w - w / 2; this.put(new THREE.IcosahedronGeometry(1, 1), i % 3 ? a : b, x + (i * 37 % 7 - 3) * 0.02, h * (0.42 + (i * 5 % 4) * 0.07), (i < n ? -1 : 1) * d * 0.18, { sx: 0.24, sy: h * 0.46, sz: d * 0.38 }); } this.shade(w * 1.2, d * 1.6); }
  palm(h) { this.cyl('#8a6a4a', 0.07, 0.12, h, 0, 0, 0); for (let i = 0; i < 11; i++) { const a = i * 0.571; for (const [r, y, t] of [[0.42, 0.1, 0.35], [1.0, 0.02, -0.35]]) this.put(new THREE.BoxGeometry(0.72, 0.02, 0.17), i % 2 ? '#4d8a43' : '#5f9c4b', Math.cos(a) * r, h + y + (i % 2) * 0.12, Math.sin(a) * r, { ry: -a, rz: t }); } this.shade(1.6); this.block(0.3); }
  lantern(c, r, h, x, y, z, cap = '#3a2a1e') { this.cyl(c, r * 0.82, r * 0.82, h * 0.16, x, y, z, { m: 'glow' }); this.cyl(c, r, r, h * 0.68, x, y + h * 0.16, z, { m: 'glow' }); this.cyl(c, r * 0.82, r * 0.82, h * 0.16, x, y + h * 0.84, z, { m: 'glow' }); for (const t of [-0.03, h - 0.004]) this.cyl(cap, r * 0.6, r * 0.6, 0.034, x, y + t, z); this.halos.push({ p: V(x, y + h / 2, z).applyMatrix4(this.m), c, size: r * 7, top: this.layer === 'top' }); }
  cord(x, y0, y1, z) { this.box('#2a2623', 0.012, y1 - y0, 0.012, x, y0, z); }
  // Light bulbs on a wire that sags between two points.
  string(a, b, n, sag = 0.35) { const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), m = at((i + 0.5) / n), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), h = Math.hypot(q[0] - p[0], q[2] - p[2]); this.box('#2a2623', l, 0.012, 0.012, m[0], m[1], m[2], { ry: Math.atan2(-(q[2] - p[2]), q[0] - p[0]), rz: Math.atan2(q[1] - p[1], h) }); this.bulb(m[0], m[1] - 0.06, m[2], '#ffdf9e', 0.045, 0.55); } }
  counter(c, top, w, h = 1, d = 0.6) { this.box(c, w, h - 0.05, d, 0, 0, 0); this.box(top, w + 0.08, 0.05, d + 0.08, 0, h - 0.05, 0); this.shade(w * 1.3, d * 2); for (let i = 0; i <= Math.round(w); i++) { const x = -w / 2 + i * w / Math.round(w); this.at(x, 0, 0, 0, () => this.block(0.55)); } }
  shelf(w, h, rows, c = '#6b4128', items = ['#b7483a', '#e8c36a', '#2f6d57', '#efe6d4', '#7d9fb5']) { this.box(c, w, h, 0.03, 0, 0, -0.15); for (let j = 0; j <= rows; j++) this.box(c, w, 0.03, 0.3, 0, j * (h - 0.03) / rows, 0); for (const x of [-1, 1]) this.box(c, 0.03, h, 0.3, x * w / 2, 0, 0); const n = Math.floor(w / 0.17); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) if ((i * 7 + j * 3) % 5) { const t = 0.16 + ((i * 3 + j) % 4) * 0.035; this.cyl(items[(i + j * 2) % items.length], 0.025, 0.045, t, (i + 0.5) / n * w - w / 2, j * (h - 0.03) / rows + 0.03, 0.02, {}, 8); } }
  // Panes of glass between posts, with one opening where the two leaves stand open.
  glazing(edges, h, c, door, y = 0, z = 0) {
    for (const x of edges) this.box(c, 0.07, h, 0.09, x, y, z);
    for (let i = 1; i < edges.length; i++) { const a = edges[i - 1], b = edges[i], w = b - a; this.box(c, w, 0.08, 0.09, (a + b) / 2, y + h - 0.08, z);
      if (i - 1 !== door) { this.box(c, w, 0.06, 0.09, (a + b) / 2, y, z); this.box('#cfe3e6', w - 0.07, h - 0.14, 0.02, (a + b) / 2, y + 0.06, z, { m: 'glass' }); continue; }
      this.door = [(a + b) / 2, z];
      for (const k of [-1, 1]) this.at(k < 0 ? a + 0.05 : b - 0.05, y, z, -k * 1.35, () => { this.box('#cfe3e6', w / 2 - 0.08, h - 0.16, 0.02, -k * w / 4, 0.03, 0, { m: 'glass' }); this.box(c, w / 2 - 0.08, 0.05, 0.03, -k * w / 4, 0.02, 0); for (const s of [-1, 1]) this.cyl('#d8dcde', 0.018, 0.018, 1.1, -k * (w / 2 - 0.2), 0.6, s * 0.05); });
    }
  }
  steps(c, edge, w, n, rise, run, x, z) { for (let i = 0; i < n; i++) { this.box(c, w, rise * (n - i), run, x, 0, z + run * (i + 0.5)); this.box(edge, w, 0.02, 0.05, x, rise * (n - i), z + run * (i + 1) - 0.03); } }

  finish() {
    for (const [key, b] of this.bins) {
      const [layer, mat, isGuess] = key.split('|'), g = new THREE.BufferGeometry();
      for (const [n, l] of [['position', b.pos], ['normal', b.nor], ['color', b.col]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3));
      const m = new THREE.Mesh(g, materials[mat]); m.castShadow = m.receiveShadow = mat === 'matte'; m.renderOrder = mat === 'glass' || mat === 'water' ? 2 : 0; m.userData = { guess: isGuess === 'true', top: layer === 'top' }; this.group.add(m);
    }
    for (const h of this.halos) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: h.c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(h.p); s.scale.setScalar(h.size); s.renderOrder = 3; s.userData = { halo: true, top: h.top }; this.group.add(s); }
    for (const l of this.lights) { const p = new THREE.PointLight(l.color, l.power, l.reach, 1.6); p.position.copy(l.p); p.userData = { power: l.power }; this.group.add(p); }
    this.bins.clear(); return this;
  }
  // What is shown: view from above, evening, guessed parts coloured.
  show({ above, night, marks }) {
    for (const m of this.group.children) {
      const u = m.userData;
      if (m.isPointLight) { m.intensity = u.power * (night ? 1 : 0.45); continue; }
      m.visible = !(above && u.top) && !(u.halo && !night) && !(marks && u.guess && u.shade);
      if (m.isMesh) { u.own ??= m.material; m.material = marks && u.guess ? guessed : u.own; }
    }
  }
  dispose() { this.group.traverse(m => { m.geometry?.dispose(); const own = m.userData.own || m.material; if (own && !Object.values(materials).includes(own)) { if (own.map && own.map !== soft && own.map !== halo && ![...patterns.values()].includes(own.map)) own.map.dispose(); own.dispose(); } }); }
}
