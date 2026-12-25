// VinUniversity's gates and fountain square, modelled after photographs.
// Every shape is built in the landmark's own frame, in metres: x to the side, y up, and z away
// from the front, so the front looks along -z. js/landmarks.js places the result on the map.
import * as THREE from 'three';

// Colours of their own. They dim at night like every landmark colour.
export const CAMPUS_COLORS = {
  marble: '#ffffff', marbleShade: '#ece9e3', stoneWarm: '#f3ebde', iron: '#2f3136', bronze: '#c9a14a', rock: '#dcb98f', rockDark: '#c0986c',
  basin: '#bfdcd2', jet: '#e8f7fa', hedge: '#4f8a45', petal: '#d9423a', stripe: '#a9a6a3', paving: '#ebe4d8', barrier: '#e2453b', gateLight: '#ece9e3',
};
// At night the gate and the statues are lit; the cornices of the gate glow warm.
export const CAMPUS_NIGHT = { marble: '#dcd3bd', marbleShade: '#b5ad9a', stoneWarm: '#c9ad7c', bronze: '#dba838', gateLight: '#ffe3a0' };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// A round bar between two points, thicker or thinner at each end.
function limb(a, b, r0, r1 = r0, n = 7) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}
const ball = (p, r, sx = 1, sy = 1, sz = 1, n = 8) => { const g = new THREE.SphereGeometry(r, n, Math.max(5, n - 2)); g.scale(sx, sy, sz); g.translate(p.x, p.y, p.z); return g; };
const block = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };
const drum = (r0, r1, h, x, y, z, n = 20) => { const g = new THREE.CylinderGeometry(r1, r0, h, n); g.translate(x, y + h / 2, z); return g; };
// A flat outline seen from the front, given a depth and centred on z.
function slab(points, d, holes = []) {
  const s = new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
// The outline of an arched opening, from foot to foot.
function archway(cx, half, spring, n = 16) {
  const p = [[cx - half, 0]];
  for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); p.push([cx + Math.cos(a) * half, spring + Math.sin(a) * half]); }
  p.push([cx + half, 0]); return p;
}
// A plan outline [x, ahead] raised to a height, or a band between two outlines.
function raise(outer, y, h, inner) {
  const s = new THREE.Shape(outer.map(p => new THREE.Vector2(...p)));
  if (inner) s.holes.push(new THREE.Path(inner.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
const oval = (rx, ry, n = 44, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
function band(r0, r1, a0, a1, cx, cy, n = 20) {
  const at = (r, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, p = [];
  for (let i = 0; i <= n; i++) p.push(at(r1, i));
  for (let i = n; i >= 0; i--) p.push(at(r0, i));
  return p;
}
// Thin flat paint just above the ground.
function paint(points, y, inner) {
  const s = new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
  if (inner) s.holes.push(new THREE.Path(inner.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
// The same shapes turned and moved.
const placed = (put, x, z, turn = 0, k = 1, y = 0) => (g, c) => { g.scale(k, k, k); g.rotateY(turn); g.translate(x, y, z); put(g, c); };

// ---- Main gate: one tall arch between two lower arched lodges.
export function mainGate(put) {
  const W = 17, D = 8, H = 13, half = 4.3, spring = 5.6;
  put(slab([[-W / 2, 0], ...archway(0, half, spring, 22), [W / 2, 0], [W / 2, H], [-W / 2, H]], D), 'marble');
  // Cornices and the stepped attic on top.
  put(block(W + 0.7, 0.35, D + 0.7, 0, H - 1.9, 0), 'gateLight');
  put(block(W + 1, 0.45, D + 1, 0, H - 0.4, 0), 'marble'); put(block(W + 1.9, 0.5, D + 1.9, 0, H + 0.05, 0), 'gateLight');
  put(block(W - 2.6, 1.5, D - 1.6, 0, H + 0.55, 0), 'marble'); put(block(W - 1.9, 0.35, D - 0.9, 0, H + 2.05, 0), 'marbleShade'); put(block(W - 4.6, 0.6, D - 3, 0, H + 2.4, 0), 'marble');
  // Plinths, and flat pillars either side of the arch, front and back.
  for (const s of [-1, 1]) {
    put(block(W / 2 - half + 0.3, 1.1, D + 0.6, s * (W / 2 + half) / 2, 0, 0), 'marbleShade');
    for (const f of [-1, 1]) for (const x of [half + 1.35, W / 2 - 0.75]) { put(block(1.1, H - 3.1, 0.3, s * x, 1.1, f * (D / 2 + 0.12)), 'marble'); put(block(1.4, 0.35, 0.45, s * x, H - 2.25, f * (D / 2 + 0.15)), 'marbleShade'); }
    // Inside the arch: a moulding where the vault starts, and two arched openings.
    put(block(0.35, 0.5, D + 0.35, s * (half - 0.08), spring - 0.35, 0), 'marbleShade');
    for (const z of [-1.75, 1.75]) { const g = slab(archway(0, 1, 2.9, 8), 0.12); g.rotateY(Math.PI / 2); g.translate(s * (half - 0.03), 0, z); put(g, 'stripe'); }
  }
  for (const f of [-1, 1]) {
    // Arch surround, keystone, and the gilt garland above.
    const ring = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; ring.push([Math.cos(a) * (half + 0.55), spring + Math.sin(a) * (half + 0.55)]); }
    for (let i = 18; i >= 0; i--) { const a = Math.PI * i / 18; ring.push([Math.cos(a) * half, spring + Math.sin(a) * half]); }
    const g = slab(ring, 0.22); g.translate(0, 0, f * (D / 2 + 0.1)); put(g, 'gateLight');
    put(block(0.8, 1.1, 0.5, 0, spring + half - 0.15, f * (D / 2 + 0.12)), 'marble');
    for (let k = -2; k <= 1; k++) for (let i = 0; i < 5; i++) {
      const p = u => V((k + u) * 2.05, H - 2.15 - Math.sin(Math.PI * u) * 0.55, f * (D / 2 + 0.28)); put(limb(p(i / 5), p((i + 1) / 5), 0.1, 0.1, 5), 'bronze');
    }
    for (let k = -2; k <= 2; k++) put(ball(V(k * 2.05, H - 2.1, f * (D / 2 + 0.3)), 0.2, 1, 1, 0.6, 6), 'bronze');
  }
  // Coffers: ribs across and along the vault.
  const r = half - 0.1;
  for (const z of [-3.2, -1.6, 0, 1.6, 3.2]) for (let i = 0; i < 14; i++) { const p = k => V(Math.cos(Math.PI * k / 14) * r, spring + Math.sin(Math.PI * k / 14) * r, z); put(limb(p(i), p(i + 1), 0.13, 0.13, 4), 'marbleShade'); }
  for (let i = 1; i < 10; i++) { const a = Math.PI * i / 10; put(limb(V(Math.cos(a) * r, spring + Math.sin(a) * r, -D / 2), V(Math.cos(a) * r, spring + Math.sin(a) * r, D / 2), 0.11, 0.11, 4), 'marbleShade'); }
  // Lodges at each side, open on all four sides.
  const w = 6.2, d = 6.4, h = 7.6;
  for (const s of [-1, 1]) {
    const cx = s * (W + w) / 2, hole = archway(0, 1.55, 3.5, 10);
    for (const f of [-1, 1]) {
      const g = slab([[-w / 2, 0], ...hole, [w / 2, 0], [w / 2, h], [-w / 2, h]], 0.8); g.translate(cx, 0, f * (d / 2 - 0.4)); put(g, 'marble');
      for (const e of [-1, 1]) put(block(0.7, h - 1.6, 0.22, cx + e * (w / 2 - 0.45), 0.6, f * (d / 2 + 0.08)), 'marble');
    }
    const side = slab([[-d / 2, 0], ...hole, [d / 2, 0], [d / 2, h], [-d / 2, h]], 0.8); side.rotateY(Math.PI / 2); side.translate(cx + s * (w / 2 - 0.4), 0, 0); put(side, 'marble');
    put(block(w, 0.3, d, cx, h - 0.35, 0), 'marble');
    put(block(w + 0.4, 0.3, d + 0.5, cx + s * 0.1, h - 1.4, 0), 'gateLight'); put(block(w + 0.9, 0.45, d + 1.1, cx + s * 0.2, h - 0.05, 0), 'gateLight'); put(block(w - 0.7, 0.75, d - 0.7, cx, h + 0.4, 0), 'marble'); put(block(w - 0.2, 0.25, d - 0.2, cx, h + 1.15, 0), 'marbleShade');
  }
  // Wrought-iron leaves, folded back so the road stays open.
  for (const s of [-1, 1]) { leaf(placed(put, s * 4.02, 1.2, Math.PI / 2 - s * 0.12), 2.1); leaf(placed(put, s * 3.75, 3.1, s * 0.55), 1.15); }
}
function leaf(put, w) {
  const h = 3.5, frame = (x0, y0, x1, y1) => put(limb(V(x0, y0, 0), V(x1, y1, 0), 0.07, 0.07, 4), 'iron');
  for (const x of [-w / 2, w / 2]) frame(x, 0.1, x, h);
  for (const y of [0.15, 1.15, h - 0.6]) frame(-w / 2, y, w / 2, y);
  const n = Math.round(w / 0.3); for (let i = 1; i < n; i++) put(block(0.045, h - 0.8, 0.045, -w / 2 + w * i / n, 0.15, 0), 'iron');
  const m = new THREE.TorusGeometry(w * 0.26, 0.06, 4, 14); m.translate(0, h - 0.45, 0); put(m, 'iron');
  const c = new THREE.CircleGeometry(w * 0.24, 12); c.translate(0, h - 0.45, 0); put(c, 'stripe');
  for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(w * 0.16, 0.05, 4, 10); t.translate(s * w * 0.27, 0.66, 0); put(t, 'iron'); }
}

// ---- Fountain square. The origin is the middle of the oval basin.
export function fountainSquare(put) {
  const RX = 21.6, RY = 14;
  // Striped paving between the flower bed and the colonnades.
  for (let i = 0; i < 6; i++) for (const s of [0, 1]) {
    const r = 29 + i * 1.15, a = s ? Math.PI - 0.78 : 0.02; put(paint(band(r, r + 0.4, a, a + 0.76, 0, -7.5), 0.16), 'stripe');
  }
  put(paint(oval(27.5, 19.4), 0.17), 'paving');
  // Flower bed with a scalloped kerb and eight ball posts.
  const posts = [[-27.5, -4], [-27, 4.5], [-23.5, 11], [-8, 17.6], [8, 17.6], [23.5, 11], [27, 4.5], [27.5, -4]], kerb = [];
  for (let i = 0; i < posts.length - 1; i++) {
    const [a, b] = [posts[i], posts[i + 1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(mx, my + 2) || 1, bend = i === 3 ? 0.2 : 1.6;
    for (let k = 0; k < 6; k++) { const u = k / 6, q = Math.sin(Math.PI * u) * bend; kerb.push([a[0] + (b[0] - a[0]) * u - mx / l * q, a[1] + (b[1] - a[1]) * u - (my + 2) / l * q]); }
  }
  kerb.push(posts.at(-1));
  const inner = []; for (let i = 0; i <= 26; i++) { const a = -0.3 + (Math.PI + 0.6) * i / 26; inner.push([Math.cos(a) * (RX + 0.1), Math.sin(a) * (RY + 0.1)]); }
  put(raise([...kerb, ...inner], 0, 0.55), 'hedge');
  for (let i = 1; i < kerb.length; i++) put(limb(V(kerb[i - 1][0], 0.35, -kerb[i - 1][1]), V(kerb[i][0], 0.35, -kerb[i][1]), 0.32, 0.32, 5), 'marble');
  for (const [x, y] of posts) { put(drum(0.55, 0.55, 0.85, x, 0, -y, 10), 'marble'); put(drum(0.72, 0.72, 0.16, x, 0.85, -y, 10), 'marbleShade'); put(ball(V(x, 1.15, -y), 0.42, 1, 0.6, 1, 8), 'marble'); }
  for (let i = 0; i < 170; i++) {
    const u = (i * 0.618) % 1, a = -0.12 + (Math.PI + 0.24) * u, k = 1.04 + ((i * 0.2797) % 1) * 0.17, g = new THREE.OctahedronGeometry(0.24, 0); g.scale(1, 0.55, 1);
    g.translate(Math.cos(a) * RX * k, 0.62, -Math.sin(a) * RY * k); put(g, 'petal');
  }
  // Outer basin and its water.
  put(raise(oval(RX, RY), 0, 1.05, oval(RX - 0.8, RY - 0.8)), 'marble'); put(raise(oval(RX + 0.18, RY + 0.18), 1.05, 0.16, oval(RX - 0.95, RY - 0.95)), 'marbleShade');
  put(paint(oval(RX - 0.7, RY - 0.7), 0.7), 'basin');
  // Upper pool behind a curved wall, with gilt panels on its front.
  const up = band(0, 1, 0.12, Math.PI - 0.12, 0, 0, 24).slice(0, 25).map(([x, y]) => [x * 13.2, y * 10 - 0.5]), rear = [[-13.2, -7.5], [13.2, -7.5]];
  const ring = [...up, ...rear], shrink = ring.map(([x, y]) => [x * 0.95, y > 0 ? y * 0.94 : y * 0.95]);
  put(raise(ring, 0, 1.75, shrink), 'marble'); put(raise(ring.map(([x, y]) => [x * 1.012, y * 1.012]), 1.75, 0.14, shrink), 'marbleShade'); put(paint(ring.map(([x, y]) => [x * 0.96, y * 0.96]), 1.5), 'basin');
  for (const [x, w] of [[-3.6, 1.5], [-1.7, 0], [2.0, 1.5], [3.4, 0], [4.8, 1.5]]) {
    const y = Math.sqrt(1 - (x / 13.2) ** 2) * 10 - 0.5, turn = Math.atan2(x * 100, (y + 0.5) * 174) , g = w ? new THREE.BoxGeometry(w, 0.42, 0.1) : new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12);
    if (!w) g.rotateX(Math.PI / 2); g.rotateY(-turn); g.translate(x, 1.2, -y - 0.05); put(g, 'bronze');
  }
  // Water creatures that spout, on round stands.
  const spout = (x, y, h) => {
    const l = Math.hypot(x, y) || 1, ux = x / l, uy = y / l;
    put(drum(0.55, 0.5, h, x, 0.4, -y, 9), 'marble'); put(drum(0.72, 0.72, 0.14, x, 0.4 + h, -y, 9), 'marbleShade');
    const y0 = 0.54 + h; // a small beast sitting upright: haunches, chest, front legs, mane, muzzle and ears
    const on = (f, r, h) => V(x + ux * f - uy * r, y0 + h, -(y + uy * f + ux * r));
    put(limb(on(-0.28, 0, 0.05), on(-0.12, 0, 0.62), 0.42, 0.27), 'marble'); put(limb(on(-0.12, 0, 0.5), on(0.1, 0, 1.0), 0.29, 0.24), 'marble');
    for (const e of [-0.17, 0.17]) { put(limb(on(0.3, e, 0), on(0.12, e, 0.75), 0.09, 0.11, 5), 'marble'); put(limb(on(0, e * 0.9, 1.25), on(-0.04, e * 1.1, 1.45), 0.08, 0.02, 4), 'marble'); }
    put(ball(on(0.02, 0, 1.08), 0.29, 1, 1, 1, 7), 'marbleShade'); put(limb(on(0.08, 0, 1.12), on(0.42, 0, 1.02), 0.21, 0.12), 'marble');
    let a = V(x + ux * 0.4, y0 + 1, -(y + uy * 0.4)); for (let i = 1; i <= 4; i++) { const u = i / 4, b = V(x + ux * (0.4 + u * 1.5), y0 + 1 + 0.35 * u - (0.35 + y0 + 0.3) * u * u * 0.8, -(y + uy * (0.4 + u * 1.5))); put(limb(a, b, 0.05, 0.06, 4), 'jet'); a = b; }
  };
  for (const a of [0.92, 1.18, 1.44, 1.7, 1.96, 2.22]) spout(Math.cos(a) * 15.4, Math.sin(a) * 11.6, 0.8);
  for (const a of [0.5, 0.8, 1.1, 1.4, 1.74, 2.04, 2.34, 2.64]) spout(Math.cos(a) * 11.3, Math.sin(a) * 7.9, 1.3);
  // Rocks at both ends, each with a sea horse and a winged rider.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const u = (i * 0.618) % 1, w = (i * 0.327 + 0.11) % 1, g = new THREE.DodecahedronGeometry(0.95 + ((i * 0.77) % 1) * 0.55, 0);
      g.scale(1.25, 0.62, 1); g.rotateY(i * 1.9); g.translate(s * (13.4 + u * 5.2), 0.9 + (1 - Math.abs(u - 0.4) * 1.6) * ((i % 4) * 0.42), -(-3.6 + w * 8)); put(g, i % 3 ? 'rock' : 'rockDark');
    }
    seaHorse(placed(put, s * 15.4, -1.2, s * -0.5, 1.15, 1.9), s);
  }
  // The raised square pool behind, with a half round front.
  const deck = [[-9.7, -23.6], [9.7, -23.6], [9.7, -8.6], ...band(0, 5.8, 0, Math.PI, 0, -8.6, 14).slice(0, 15), [-9.7, -8.6]], cut = [[-8.4, -22.3], [8.4, -22.3], [8.4, -9.9], ...band(0, 4.5, 0.02, Math.PI - 0.02, 0, -9, 14).slice(0, 15), [-8.4, -9.9]];
  const grow = (p, k) => p.map(([x, y]) => [x * k, (y + 15) * k - 15]);
  put(raise(grow(deck, 1.035), 0, 1.1, cut), 'marble'); put(raise(deck, 1.1, 1.05, cut), 'marble'); put(raise(grow(deck, 1.025), 2.15, 0.3, cut), 'marbleShade'); put(paint(grow(cut, 1.01), 1.9), 'basin');
  for (const s of [-1, 1]) { put(drum(1.25, 1.25, 2.6, s * 9.9, 0, 23.2, 14), 'marble'); put(drum(1.4, 1.4, 0.2, s * 9.9, 2.6, 23.2, 14), 'marbleShade'); }
  put(drum(5.4, 5.4, 1.1, 0, 0, 21.4, 22), 'marble');   // the round step behind, as mapped
  // Pedestal: eight pillars that hold up a second basin, then Apollo.
  const pz = 15;
  const oct = (r0, r1, h, y, c) => { const g = new THREE.CylinderGeometry(r1, r0, h, 8); g.rotateY(Math.PI / 8); g.translate(0, y + h / 2, pz); put(g, c); };
  oct(3.5, 3.4, 1.3, 1.7, 'marble'); oct(3.4, 2.7, 0.5, 3, 'marbleShade'); oct(1.75, 1.75, 2, 3.5, 'marbleShade');
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; put(block(0.42, 2, 0.42, Math.cos(a) * 2.35, 3.5, pz + Math.sin(a) * 2.35), 'marble'); }
  oct(2.8, 3.25, 0.45, 5.5, 'marble'); oct(3.4, 3.4, 0.28, 5.95, 'marbleShade');
  put(drum(3, 3, 0.03, 0, 6.24, pz, 8), 'basin'); put(drum(1.55, 1.45, 0.35, 0, 6.25, pz, 18), 'marble'); put(block(2.3, 0.55, 2, 0, 6.6, pz), 'marble');
  apollo(placed(put, 0, pz, 0, 1.06, 7.15));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; let p = V(Math.cos(a) * 3.35, 6.1, pz + Math.sin(a) * 3.35); for (let k = 1; k <= 3; k++) { const u = k / 3, q = V(Math.cos(a) * (3.35 + u * 0.9), 6.1 - 4.1 * u * u, pz + Math.sin(a) * (3.35 + u * 0.9)); put(limb(p, q, 0.045, 0.06, 4), 'jet'); p = q; } }
  // Reclining figures on blocks at the two front corners of the pedestal.
  for (const s of [-1, 1]) { const p = placed(put, s * 4.6, pz - 3.1, s * -0.75, 1, 1.7); p(block(4.2, 0.95, 2, 0, 0, 0), 'marble'); p(block(4.4, 0.16, 2.2, 0, 0.95, 0), 'marbleShade'); nymphs(placed(put, s * 4.6, pz - 3.1, s * -0.75, 1, 2.8), s); }
  // Curved colonnades: two rows of columns under a flat beam, with a heavier bay at the front.
  for (const s of [-1, 1]) {
    const cy = -7.5, a = k => { const t = 0.03 + 0.78 * k; return s > 0 ? t : Math.PI - t; };
    for (const r of [36.2, 39.4]) for (let i = 0; i < 9; i++) column(put, Math.cos(a(i / 8)) * r, -(cy + Math.sin(a(i / 8)) * r), i > 7 ? 0.52 : 0.42);
    const [a0, a1] = s > 0 ? [a(-0.03), a(1.03)] : [a(1.03), a(-0.03)];
    put(raise(band(35.3, 40.3, a0, a1, 0, cy, 18), 6, 0.55), 'stoneWarm'); put(raise(band(34.9, 40.7, a0, a1, 0, cy, 18), 6.55, 0.3), 'marble'); put(raise(band(36.6, 39, a0, a1, 0, cy, 18), 6.85, 0.35), 'marble');
    const e = a(0.965), g = new THREE.BoxGeometry(5.9, 0.75, 4.4); g.rotateY(e); g.translate(Math.cos(e) * 37.8, 7.1, -(cy + Math.sin(e) * 37.8)); put(g, 'stoneWarm');
    const c = new THREE.BoxGeometry(6.6, 0.3, 5.1); c.rotateY(e); c.translate(Math.cos(e) * 37.8, 7.62, -(cy + Math.sin(e) * 37.8)); put(c, 'marble');
    // Balustrades on the garden side, with a gap for each statue walk.
    for (const line of [[[11.5, -16.5], [16, -18.2], [20.5, -20.5]], [[20.5, -20.5], [27, -20.5]], [[33.6, -20.5], [38.5, -20.5], [41, -14]]]) balustrade(put, line.map(([x, y]) => [x * s, y]));
  }
  // Twelve gods along the two garden walks, each facing the walk. The bays in the mapped lawns give their places.
  for (const side of [-1, 1]) for (const y of [-34, -45.6, -56.4]) for (const e of [-1, 1]) {
    const x = side * 30 + e * 4.6; god(placed(put, x, -y, e > 0 ? -Math.PI / 2 : Math.PI / 2), ((y | 0) * 3 + e + side * 5) & 3);
  }
}
function column(put, x, z, r) {
  put(block(r * 2.7, 0.45, r * 2.7, x, 0, z), 'marble'); put(drum(r, r * 0.86, 5.1, x, 0.45, z, 10), 'stoneWarm'); put(drum(r * 0.9, r * 1.25, 0.25, x, 5.55, z, 10), 'marble'); put(block(r * 2.7, 0.2, r * 2.7, x, 5.8, z), 'marble');
}
function balustrade(put, line) {
  for (const [x, y] of line) { put(block(0.6, 1.15, 0.6, x, 0, -y), 'marble'); put(block(0.78, 0.14, 0.78, x, 1.15, -y), 'marbleShade'); }
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 0.62), turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [y, h, w] of [[0, 0.2, 0.42], [0.86, 0.16, 0.4]]) { const g = new THREE.BoxGeometry(l, h, w); g.rotateY(turn); g.translate((a[0] + b[0]) / 2, y + h / 2, -(a[1] + b[1]) / 2); put(g, 'marble'); }
    for (let k = 1; k < n; k++) put(drum(0.13, 0.08, 0.66, a[0] + (b[0] - a[0]) * k / n, 0.2, -(a[1] + (b[1] - a[1]) * k / n), 5), 'marble');
  }
}

// ---- Figures, about five metres tall for Apollo and two and a half for the garden gods.
function apollo(put) {
  const M = 'marble', S = 'marbleShade';
  for (const [x, z, k] of [[-0.32, -0.12, 0], [0.34, 0.12, 0.1]]) { put(limb(V(x, 0, z), V(x * 0.95, 1.2, z - k), 0.2, 0.25), M); put(limb(V(x * 0.95, 1.2, z - k), V(x * 0.7, 2.35, 0), 0.25, 0.36), M); put(ball(V(x, 0.1, z - 0.2), 0.2, 0.9, 0.6, 1.7), M); }
  put(drum(0.72, 0.5, 0.95, 0, 1.75, 0, 12), S); put(drum(0.52, 0.5, 0.2, 0, 2.68, 0, 12), M);              // tunic and belt
  put(limb(V(0, 2.75, 0), V(0, 3.75, 0), 0.46, 0.64, 12), M); put(ball(V(0, 3.75, 0), 0.63, 1.1, 0.42, 0.7, 10), M);
  put(limb(V(0, 3.8, 0), V(0, 4.15, -0.03), 0.19, 0.17), M); put(ball(V(0, 4.45, -0.05), 0.33, 0.9, 1.15, 1, 10), M);
  const hair = new THREE.TorusGeometry(0.29, 0.11, 5, 12); hair.rotateX(Math.PI / 2 - 0.25); hair.translate(0, 4.6, 0); put(hair, M);
  // One arm held out with the bow, the other resting on a tree stump.
  put(limb(V(-0.6, 3.72, 0), V(-1.3, 3.55, -0.1), 0.21, 0.17), M); put(limb(V(-1.3, 3.55, -0.1), V(-2.05, 3.62, -0.2), 0.17, 0.12), M); put(ball(V(-2.12, 3.63, -0.2), 0.15), M);
  put(limb(V(0.62, 3.7, 0), V(0.85, 2.9, 0.05), 0.2, 0.16), M); put(limb(V(0.85, 2.9, 0.05), V(1.05, 2.3, -0.15), 0.16, 0.11), M);
  put(limb(V(1.02, 0, 0.1), V(0.98, 2.2, 0), 0.34, 0.27, 8), S); put(limb(V(1.0, 1.3, 0), V(1.4, 1.75, 0), 0.12, 0.08, 5), S);
  // Cape over the arm and down the back.
  for (let i = 0; i < 6; i++) { const u = i / 5; put(limb(V(-0.55 - u * 1.05, 3.62, 0.16), V(-0.5 - u * 0.75, 1.55 + u * 0.7, 0.34), 0.13, 0.19, 5), i % 2 ? S : M); }
  put(limb(V(0.1, 3.75, 0.36), V(-0.1, 1.2, 0.5), 0.42, 0.55, 8), S);
  let p = null; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1, q = V(-2.45 + 0.42 * u * u, 3.62 + u * 1.55, -0.24); if (p) put(limb(p, q, 0.05, 0.05, 4), 'bronze'); p = q; }
}
function god(put, kind) {
  const M = 'marble', S = 'marbleShade';
  put(block(1.25, 0.25, 1.25, 0, 0, 0), S); put(block(1, 1, 1, 0, 0.25, 0), M); put(block(1.2, 0.16, 1.2, 0, 1.25, 0), S);
  put(drum(0.44, 0.27, 1.35, 0, 1.41, 0, 9), M); put(limb(V(0, 2.7, 0), V(0, 3.3, 0), 0.27, 0.35, 9), M); put(ball(V(0, 3.32, 0), 0.34, 1.1, 0.4, 0.75), M); put(ball(V(0, 3.75, -0.02), 0.2, 0.9, 1.15, 1), M);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; put(limb(V(Math.cos(a) * 0.42, 1.42, Math.sin(a) * 0.42), V(Math.cos(a) * 0.24, 2.75, Math.sin(a) * 0.24), 0.08, 0.05, 4), S); }
  const up = kind === 1, out = kind === 2;
  put(limb(V(0.33, 3.3, 0), V(0.52, up ? 3.75 : 2.85, -0.1), 0.1, 0.08), M); put(limb(V(0.52, up ? 3.75 : 2.85, -0.1), V(up ? 0.42 : 0.3, up ? 4.25 : 2.75, -0.35), 0.08, 0.06), M);
  put(limb(V(-0.33, 3.3, 0), V(-0.52, 2.85, -0.05), 0.1, 0.08), M); put(limb(V(-0.52, 2.85, -0.05), V(out ? -0.75 : -0.25, out ? 3.05 : 2.95, -0.45), 0.08, 0.06), M);
  if (kind === 3) put(limb(V(-0.62, 1.42, -0.3), V(-0.62, 4.2, -0.3), 0.04, 0.04, 4), S);
}
function nymphs(put, s) {
  // Two figures: one lies on the block, the other climbs towards the basin with arms raised.
  const M = 'marble', S = 'marbleShade', k = -s;
  put(limb(V(-k * 1.5, 0.3, 0), V(-k * 0.3, 0.55, 0), 0.2, 0.34), M); put(limb(V(-k * 0.3, 0.55, 0), V(k * 0.1, 1.35, 0), 0.34, 0.3), M); put(ball(V(k * 0.14, 1.75, -0.05), 0.24), M);
  put(limb(V(k * 0.1, 1.3, -0.2), V(-k * 0.5, 0.85, -0.5), 0.12, 0.09), M); put(drum(0.35, 0.6, 0.3, -k * 1.4, 0.35, -0.55, 9), S);
  put(limb(V(k * 0.5, 0.2, 0.25), V(k * 0.9, 1.3, 0.25), 0.42, 0.4), S); put(limb(V(k * 0.9, 1.3, 0.25), V(k * 1.25, 2.15, 0.2), 0.36, 0.36), M); put(ball(V(k * 1.38, 2.55, 0.15), 0.23), M);
  for (const z of [-0.05, 0.4]) { put(limb(V(k * 1.25, 2.1, z), V(k * 1.75, 2.65, z), 0.11, 0.09), M); put(limb(V(k * 1.75, 2.65, z), V(k * 1.95, 3.25, z), 0.09, 0.06), M); }
}
function seaHorse(put, s) {
  const M = 'marble', S = 'marbleShade', k = s;
  put(ball(V(0, 1.1, 0), 0.75, 1.5, 0.95, 0.9, 9), M);                                                         // body
  put(limb(V(-k * 0.7, 1.4, 0), V(-k * 1.35, 2.6, 0), 0.48, 0.3, 8), M); put(limb(V(-k * 1.3, 2.7, 0), V(-k * 2, 2.3, 0), 0.28, 0.16, 7), M);   // neck and head
  for (let i = 0; i < 4; i++) put(ball(V(-k * (0.6 + i * 0.2), 1.95 + i * 0.32, 0), 0.2, 1, 1.2, 0.5, 5), S);      // mane
  for (const z of [-0.35, 0.35]) { put(limb(V(-k * 0.9, 1.1, z), V(-k * 1.7, 1.45, z), 0.2, 0.13), M); put(limb(V(-k * 1.7, 1.45, z), V(-k * 1.75, 0.75, z), 0.12, 0.08), M); }
  let p = V(k * 0.9, 1, 0); for (const [x, y, r] of [[1.6, 0.75, 0.4], [2.2, 1.1, 0.28], [2.3, 1.8, 0.18], [1.9, 2.2, 0.1]]) { const q = V(k * x, y, 0); put(limb(p, q, r + 0.12, r, 7), M); p = q; }
  for (const z of [-1, 1]) for (let i = 0; i < 5; i++) put(limb(V(0, 1.7, z * 0.35), V(k * (0.35 + i * 0.32), 3.15 - i * 0.32, z * (1.15 - i * 0.08)), 0.13, 0.05, 4), i % 2 ? S : M); // wings
  put(limb(V(k * 0.15, 1.7, 0), V(0, 2.75, 0), 0.32, 0.27), M); put(ball(V(-k * 0.02, 3.15, 0), 0.23), M); put(limb(V(0, 2.65, -0.25), V(-k * 0.75, 2.6, -0.35), 0.1, 0.07), M); put(limb(V(0, 2.65, 0.25), V(-k * 0.3, 3.4, 0.4), 0.1, 0.07), M);
}

// ---- Service gates: low curved walls with white pillars and railings. The guard houses beside them are mapped buildings.
export function serviceGate(put, { width = 9, barrier = true } = {}) {
  const e = width / 2;
  for (const s of [-1, 1]) {
    const pillar = (x, z, h = 2.1) => { put(block(0.75, h, 0.75, x, 0, z), 'marble'); put(block(1, 0.18, 1, x, h, z), 'marbleShade'); put(block(0.6, 0.22, 0.6, x, h + 0.18, z), 'marble'); };
    pillar(s * (e + 0.6), 0, 2.9);
    const at = u => [s * (e + 0.6 + Math.sin(u * Math.PI / 2) * 7), -(1 - Math.cos(u * Math.PI / 2)) * 5];
    for (let i = 0; i < 6; i++) {
      const [ax, az] = at(i / 6), [bx, bz] = at((i + 1) / 6), l = Math.hypot(bx - ax, bz - az), turn = -Math.atan2(bz - az, bx - ax);
      const seg = (h, w, y, c) => { const g = new THREE.BoxGeometry(l + 0.05, h, w); g.rotateY(turn); g.translate((ax + bx) / 2, y + h / 2, (az + bz) / 2); put(g, c); };
      seg(0.6, 0.4, 0, 'marble'); seg(0.07, 0.07, 1.6, 'iron'); seg(0.07, 0.07, 0.78, 'iron');
      for (let k = 1; k <= 5; k++) put(block(0.05, 1.05, 0.05, ax + (bx - ax) * k / 5, 0.6, az + (bz - az) * k / 5), 'iron');
      if (i === 2 || i === 5) pillar(bx, bz);
    }
  }
  if (!barrier) return;
  // Barrier arm, shown lifted so it never looks like a wall across the route.
  put(block(0.45, 1.1, 0.35, -(e + 0.1), 0, 1.6), 'barrier');
  const a = V(-(e + 0.1), 1, 1.6), dir = V(0.42, 0.9, 0).normalize();
  for (let i = 0; i < 7; i++) put(limb(a.clone().addScaledVector(dir, i * 0.7), a.clone().addScaledVector(dir, (i + 1) * 0.7), 0.07, 0.07, 5), i % 2 ? 'barrier' : 'marble');
}
