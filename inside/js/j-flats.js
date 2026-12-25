// VinUni's dormitory, Tòa J: typical flats (guest flat, two-bed room, flat for eight), after VinUni's tour pictures.
// No floor plan, room numbers or sizes are public: every size, the doors' places and how the flats sit side by side
// are guesses. Zone used: x 0 to 25.4, z 0 to 14.8, one floor.
import { SEEN } from './core.js';
import { STEEL, pane, rail, chair, table } from './kit.js';

const WOOD = 'doorWood', OAK = '#c89a66', WHITE = '#f4f3ef', NAVY = '#27386e', BLUE = '#2f4e96', DARK = '#2a2c30', LEATHER = '#8e3f2c', GLOW = '#fffaf0';
const H = 3;

// A frame at (x, z) turned by a: u goes to the right, v forward, the way somebody facing a looks (a = 0 is +z).
export function at(f, x, z, a) {
  const s = Math.sin(a), c = Math.cos(a), p = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  return {
    p,
    box(u, y, v, w, h, d, paint, o = {}) { const q = p(u, v); f.b.box(q[0], y, q[1], w, h, d, paint, { a, ...o }); },
    bar(u0, y0, v0, u1, y1, v1, t, paint) { const q = p(u0, v0), r = p(u1, v1); f.b.bar([q[0], y0, q[1]], [r[0], y1, r[1]], t, paint); },
    block(u0, v0, u1, v1) { const q = p(u0, v0), r = p(u1, v1); f.block(q[0], q[1], r[0], r[1]); },
  };
}

// The blue and white pillow with triangles.
function pillow(f, F, u, y, v, w = 0.55, d = 0.36) {
  F.box(u, y, v, w, 0.1, d, WHITE);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const a = u - w / 2 + i * w / 4, b = v - d / 2 + j * d / 2, q = [F.p(a, b), F.p(a + w / 4, b), F.p(a + w / 8, b + d / 2)].map(([x, z]) => [x, y + 0.102, z]);
    const n = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]);
    f.b.face(n > 0 ? q : q.reverse(), (i + j) % 2 ? NAVY : '#6d93c9');
  }
}
// A single bed; its head is at +v.
function bed(f, x, z, a) {
  const F = at(f, x, z, a);
  F.box(0, 0.12, 0, 1.06, 0.22, 2.04, WOOD); F.box(0, 0.34, -0.02, 0.98, 0.14, 1.94, NAVY); F.box(0, 0, 1.05, 1.06, 0.82, 0.05, WOOD);
  pillow(f, F, 0, 0.48, 0.7); F.block(-0.53, -1.02, 0.53, 1.08);
}
// A bunk bed with timber ends, steel rails and a ladder on the side -u.
export function bunk(f, x, z, a) {
  const F = at(f, x, z, a);
  for (const v of [-1.04, 1.04]) F.box(0, 0, v, 1.02, v > 0 ? 1.98 : 1.86, 0.05, WOOD);
  for (const y of [0.2, 1.36]) { F.box(0, y, 0, 1.02, 0.18, 2.04, WOOD); F.box(0, y + 0.18, 0, 0.94, 0.14, 1.96, NAVY); pillow(f, F, 0, y + 0.32, 0.72); }
  F.box(0.49, 1.54, 0, 0.04, 0.34, 2.04, WOOD);
  F.bar(-0.53, 1.9, -1.0, -0.53, 1.9, 0.35, 0.04, STEEL);
  for (const v of [0.4, 0.82]) F.bar(-0.55, 0, v, -0.55, 2.05, v, 0.045, STEEL);
  for (const y of [0.45, 0.8, 1.15, 1.5]) F.bar(-0.55, y, 0.4, -0.55, y, 0.82, 0.035, STEEL);
  F.block(-0.58, -1.07, 0.52, 1.07);
}
// A desk against the wall at +v, with a black mesh chair.
export function desk(f, x, z, a, w = 1.2) {
  const F = at(f, x, z, a);
  F.box(0, 0.72, 0, w, 0.04, 0.58, WOOD); for (const s of [-1, 1]) F.box(s * (w / 2 - 0.02), 0, 0, 0.04, 0.72, 0.56, WOOD);
  F.box(0, 0.34, 0.27, w - 0.08, 0.3, 0.02, WOOD); F.block(-w / 2, -0.29, w / 2, 0.29);
  const c = F.p(0, -0.46); chair(f, c[0], c[1], a, DARK);
}
// Timber shelves with a few white doors, hung on the wall at +v.
export function shelves(f, x, z, a, w = 1.2, y = 1.35, h = 1.35) {
  const F = at(f, x, z, a), rows = 3, cols = Math.max(2, Math.round(w / 0.5)), cw = w / cols, rh = h / rows;
  F.box(0, y, 0.14, w, h, 0.02, '#a97e52');
  for (let j = 0; j <= rows; j++) F.box(0, y + j * rh - 0.015, 0, w, 0.03, 0.3, WOOD);
  for (let i = 0; i <= cols; i++) F.box(-w / 2 + i * cw, y, 0, 0.025, h, 0.3, WOOD);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j * 2) % 3 === 0) F.box(-w / 2 + (i + 0.5) * cw, y + j * rh + 0.015, -0.14, cw - 0.04, rh - 0.04, 0.03, WHITE);
}
// White wardrobe with a timber frame and band; its front is at -v.
export function wardrobe(f, x, z, a, w = 1.2) {
  const F = at(f, x, z, a), n = Math.max(2, Math.round(w / 0.6));
  F.box(0, 0, 0, w, 2.7, 0.55, WOOD);
  for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * w / n; F.box(u, 0.08, -0.285, w / n - 0.04, 0.66, 0.02, WHITE); F.box(u, 0.98, -0.285, w / n - 0.04, 1.22, 0.02, WHITE); F.box(u, 2.24, -0.285, w / n - 0.04, 0.42, 0.02, WHITE); }
  F.block(-w / 2, -0.3, w / 2, 0.28);
}
// Air conditioner on the wall at +v.
export function aircon(f, x, z, a) { const F = at(f, x, z, a); F.box(0, 2.45, -0.1, 0.95, 0.3, 0.22, WHITE); F.box(0, 2.45, -0.215, 0.82, 0.035, 0.01, DARK); }
// Curtain folds between two points.
export function curtain(f, x0, z0, x1, z1, paint, y1 = 2.75, deep = 0.06) {
  const n = 6, l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * deep, nz = (x1 - x0) / l * deep;
  const P = i => { const s = i % 2 ? 1 : -1, t = i / n; return [x0 + (x1 - x0) * t + nx * s, z0 + (z1 - z0) * t + nz * s]; };
  for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), face = [[p[0], 0.04, p[1]], [q[0], 0.04, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]; f.b.face(face, paint); f.b.face([...face].reverse(), paint); }
}
// Black-framed window and curtains on a wall across x at z = c, seen from the side -z.
export function window_(f, x0, x1, c, y0 = 0.9) {
  pane(f, x1, c - 0.085, x0, c - 0.085, y0, 2.7, { cols: 2, rows: 2 });
  curtain(f, x0 - 0.3, c - 0.2, x0 + 0.1, c - 0.2, '#a08d76'); curtain(f, x1 - 0.1, c - 0.2, x1 + 0.3, c - 0.2, '#a08d76');
}
// The tall balcony door's surroundings: panes beside and above the gap of 1.3 m around x, curtains, and the balcony outside.
export function balcony(f, x, c, x0, x1, deep) {
  for (const [p, q] of [[x - 1.15, x - 0.7], [x + 0.7, x + 1.15]]) pane(f, q, c - 0.085, p, c - 0.085, 0.05, 2.75, { cols: 1, rows: 2 });
  pane(f, x + 0.65, c - 0.085, x - 0.65, c - 0.085, 2.3, 2.75, { cols: 2, rows: 1 });
  curtain(f, x - 1.6, c - 0.2, x - 1.15, c - 0.2, '#a08d76'); curtain(f, x + 1.15, c - 0.2, x + 1.6, c - 0.2, '#a08d76');
  // Daylight beyond the balcony, left out of the view from above.
  f.b.side(x1 + 0.6, c + deep + 0.5, x0 - 0.6, c + deep + 0.5, -0.3, 3.6, '#dfe8ec', { led: true });
  const z = c + deep - 0.08; rail(f, x0 + 0.08, z, x1 - 0.08, z);
  for (const s of [x0 + 0.08, x1 - 0.08]) rail(f, s, c + 0.08, s, z);
  // The slanting black bars of the balustrade.
  for (let p = x0 + 0.15; p + 0.7 < x1; p += 0.7) { f.b.bar([p, 0.08, z], [p + 0.7, 1, z], 0.03, DARK); f.b.bar([p, 1, z], [p + 0.7, 0.08, z], 0.03, DARK); }
}
export function lamps(f, x0, z0, x1, z1) { const nx = Math.max(1, Math.round((x1 - x0) / 2.2)), nz = Math.max(1, Math.round((z1 - z0) / 2.2)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) f.b.lamp(x0 + (i + 0.5) * (x1 - x0) / nx, z0 + (j + 0.5) * (z1 - z0) / nz, H - 0.015); }

function guest(f) {
  const { b } = f;
  // Living room x 17.4 to 21.4: sofa on the right of somebody looking at the balcony, TV on the left.
  const S = at(f, 17.95, 6.1, Math.PI / 2); // u is -z, v is +x: the sofa faces +x
  S.box(0, 0.08, 0, 2.5, 0.32, 0.85, LEATHER); S.box(0, 0.4, -0.34, 2.5, 0.45, 0.18, LEATHER);
  for (const u of [-1.33, 1.33]) S.box(u, 0.08, 0, 0.18, 0.56, 0.85, LEATHER);
  for (const u of [-0.62, 0.62]) S.box(u, 0.4, 0.06, 1.2, 0.08, 0.66, '#9a4936');
  for (const [u, paint] of [[-0.95, '#55565a'], [-0.35, '#d8d3c8'], [0.35, '#d8d3c8'], [0.95, '#55565a']]) S.box(u, 0.48, -0.18, 0.5, 0.36, 0.12, paint);
  S.block(-1.43, -0.45, 1.43, 0.45);
  // Long glass table.
  b.up(18.85, 5.0, 19.55, 7.0, 0.42, '#bcd3dc', { glass: true }); b.box(19.2, 0.4, 6, 0.7, 0.012, 2, '#3a4146'); for (const x of [18.9, 19.5]) for (const z of [5.1, 6.9]) b.box(x, 0, z, 0.04, 0.4, 0.04, STEEL); f.block(18.85, 5, 19.55, 7);
  // Timber unit and TV.
  f.solid(21.08, 0, 6.2, 0.42, 0.45, 2.4, OAK); b.box(21.14, 0.45, 6.2, 0.18, 0.02, 0.5, DARK); b.box(21.14, 0.45, 6.2, 0.04, 0.14, 0.06, DARK); b.box(21.14, 0.58, 6.2, 0.05, 0.8, 1.4, DARK); b.side(21.11, 5.54, 21.11, 6.86, 0.62, 1.34, '#2b3846');
  aircon(f, 21.3, 4.4, Math.PI / 2);
  balcony(f, 19.4, 8.4, 17.4, 21.4, 1.3);
  lamps(f, 17.4, 2.2, 21.4, 8.4);
  // Bedroom x 21.4 to 25.4: a desk under a tall shelf, a blue bed.
  bed(f, 24.75, 6.9, 0); desk(f, 21.8, 6.6, -Math.PI / 2); shelves(f, 21.64, 6.6, -Math.PI / 2, 1.2, 1.2, 1.55);
  window_(f, 22.6, 23.9, 8.4); wardrobe(f, 25.02, 3.4, Math.PI / 2, 1.4); aircon(f, 25.3, 5.2, Math.PI / 2);
  lamps(f, 21.4, 2.2, 25.4, 8.4);
}

function twoBeds(f) {
  // x 13 to 17.4: a mirrored pair of bed, desk, shelves and wardrobe.
  for (const [s, x] of [[-1, 13], [1, 17.4]]) {
    const a = s * Math.PI / 2, w = k => x - s * k; // k metres out from that wall
    bed(f, w(0.66), 6.9, 0); desk(f, w(0.4), 5.15, a); shelves(f, w(0.24), 5.15, a); wardrobe(f, w(0.37), 3.55, a, 1.1);
  }
  window_(f, 14.5, 15.9, 8.4); aircon(f, 17.3, 6.9, Math.PI / 2);
  lamps(f, 13, 2.2, 17.4, 8.4);
}

function eight(f) {
  const { b } = f;
  // Kitchen along the left wall of the middle room: fridge, blue cupboards, sink, microwave.
  f.solid(4.62, 0, 5.1, 0.62, 1.68, 0.62, '#6f7276'); b.box(4.94, 1.08, 5.1, 0.01, 0.012, 0.6, DARK); b.box(4.945, 1.2, 4.92, 0.015, 0.34, 0.03, STEEL); b.box(4.94, 0.55, 5.15, 0.008, 0.28, 0.22, '#c8332c');
  f.solid(4.6, 0, 6.4, 0.56, 0.86, 1.9, OAK); b.box(4.61, 0.86, 6.4, 0.6, 0.04, 1.94, '#d9d6cf'); b.box(4.89, 0.38, 5.85, 0.01, 0.34, 0.55, DARK);
  b.box(4.62, 0.902, 6.85, 0.38, 0.006, 0.55, '#3b3f44'); b.bar([4.42, 0.9, 6.85], [4.42, 1.2, 6.85], 0.03, STEEL); b.bar([4.42, 1.2, 6.85], [4.62, 1.15, 6.85], 0.03, STEEL);
  for (let i = 0; i < 4; i++) f.b.box(4.46, 1.55, 5.68 + i * 0.48, 0.34, 0.85, 0.46, BLUE);
  b.cyl(4.55, 0, 7.6, 0.19, 0.68, STEEL, {}, 10); f.block(4.36, 7.41, 4.74, 7.79);
  aircon(f, 4.3, 4.6, -Math.PI / 2);
  // Whiteboard and a table on the other side.
  b.side(8.11, 6.2, 8.11, 7.8, 0.95, 1.95, '#fbfcfc'); b.box(8.1, 0.93, 7, 0.03, 0.03, 1.66, STEEL);
  table(f, 7.6, 7, 0.75, 1.3, '#d9bd93'); for (const z of [6.65, 7.35]) chair(f, 6.95, z, Math.PI / 2);
  lamps(f, 4.2, 2.2, 8.2, 9.2);
  // Two rooms for three: a bunk, a single bed, desks under long shelves. The second is the mirror of the first.
  for (const [s, x] of [[1, 0], [-1, 12.4]]) {
    const X = k => x + s * k, out = -s * Math.PI / 2;
    bunk(f, X(0.66), 9.9, 0); bed(f, X(3.1), 10.02, 0);
    for (const k of [1.05, 2.3]) desk(f, X(k), 5.6, Math.PI, 1.2);
    shelves(f, X(1.675), 5.44, Math.PI, 2.5, 1.3, 1.45);
    window_(f, Math.min(X(1.5), X(2.4)), Math.max(X(1.5), X(2.4)), 11.2);
    aircon(f, X(0.1), 7.0, out);
    lamps(f, Math.min(x, X(4.2)), 5.2, Math.max(x, X(4.2)), 11.2);
  }
  // The double room with the balcony.
  bunk(f, 4.86, 11.9, 0);
  desk(f, 7.8, 10.55, Math.PI / 2, 1.1); desk(f, 7.8, 11.75, Math.PI / 2, 1.1); shelves(f, 7.96, 11.15, Math.PI / 2, 2.2);
  balcony(f, 6.3, 13.6, 4.2, 8.2, 1.2);
  // The fan on the wall.
  const fan = [8.02, 2.45, 13.0]; for (let i = 0; i < 12; i++) { const p = i * Math.PI / 6, q = p + Math.PI / 6, r = 0.24; b.bar([fan[0], fan[1] + Math.sin(p) * r, fan[2] + Math.cos(p) * r], [fan[0], fan[1] + Math.sin(q) * r, fan[2] + Math.cos(q) * r], 0.015, '#e9ebec'); if (i % 3 === 0) b.bar(fan, [fan[0], fan[1] + Math.sin(p) * r, fan[2] + Math.cos(p) * r], 0.07, '#d5d8da'); }
  b.bar(fan, [8.1, 2.45, 13], 0.06, '#d5d8da');
  lamps(f, 4.2, 9.2, 8.2, 13.6);
  // Washrooms: a basin under a mirror cabinet, a shower behind a timber wall, a toilet.
  for (const [s, x] of [[1, 0], [-1, 12.4]]) {
    const X = k => x + s * k;
    // The basin unit on the wall at z = 2.2.
    f.solid(X(2.5), 0.3, 2.53, 1.15, 0.52, 0.48, OAK); b.box(X(2.5), 0.82, 2.53, 1.19, 0.05, 0.5, WHITE); b.cyl(X(2.5), 0.87, 2.55, 0.17, 0.02, '#dfe6ea', {}, 10); b.bar([X(2.5), 0.87, 2.34], [X(2.5), 1.08, 2.34], 0.03, STEEL); b.bar([X(2.5), 1.08, 2.34], [X(2.5), 1.06, 2.46], 0.03, STEEL);
    b.box(X(2.5), 1.25, 2.34, 0.66, 0.95, 0.1, '#cfdfe6');
    for (const d of [-0.48, 0.48]) { b.box(X(2.5 + d), 1.25, 2.38, 0.28, 0.95, 0.03, '#a97e52'); for (const y of [1.25, 1.56, 1.87, 2.17]) b.box(X(2.5 + d), y, 2.42, 0.3, 0.03, 0.2, WOOD); }
    b.box(X(2.9), 1.59, 2.44, 0.1, 0.11, 0.1, WHITE);
    // Shower corner and toilet.
    b.side(...(s > 0 ? [X(0.09), 4.6, X(0.09), 2.3] : [X(0.09), 2.3, X(0.09), 4.6]), 0, 2.4, WOOD);
    b.bar([X(0.18), 1.0, 3.0], [X(0.18), 2.1, 3.0], 0.025, STEEL); b.bar([X(0.18), 2.1, 3.0], [X(0.36), 2.05, 3.0], 0.025, STEEL); b.cyl(X(0.38), 2.0, 3.0, 0.08, 0.04, STEEL, {}, 8); b.box(X(0.16), 1.0, 3.0, 0.06, 0.09, 0.22, STEEL);
    b.face((q => s > 0 ? q : q.reverse())([[X(1.15), 0, 3.9], [X(1.15), 0, 2.3], [X(1.15), 2.1, 2.3], [X(1.15), 2.1, 3.9]]), '#bcd3dc', { glass: true });
    b.cyl(X(0.62), 0, 4.55, 0.2, 0.4, WHITE, {}, 10); f.solid(X(0.24), 0, 4.55, 0.22, 0.75, 0.45, WHITE); f.block(Math.min(X(0.1), X(0.85)), 4.33, Math.max(X(0.1), X(0.85)), 4.77);
    lamps(f, Math.min(x, X(4.2)), 2.2, Math.max(x, X(4.2)), 5.2);
  }
}

const R = (name, x0, z0, x1, z1, seen = SEEN) => ['', 'jflat', x0, z0, x1, z1, name, seen];
export const floor2 = {
  looks: {
    jflat: { floor: 'jflattile', wall: '#f1eee8', ceil: 'white', h: H, bare: true },
    jflathall: { floor: 'jflattile', wall: '#f3efe6', ceil: 'white', h: H, bare: true },
    jflatout: { floor: 'stone', wall: '#e8dfce', ceil: 'none', h: H, bare: true },
  },
  surfaces: { jflattile: [2.4, g => { g.fillStyle = '#dedcd5'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#c4c1b9'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }] },
  rooms: [
    ['', 'jflathall', 0, 0, 25.4, 2.2, 'Hành lang ký túc xá', false],
    R('Căn 8 giường · Phòng chung và bếp', 4.2, 2.2, 8.2, 9.2),
    R('Căn 8 giường · Phòng ba 1', 0, 5.2, 4.2, 11.2), R('Căn 8 giường · Phòng ba 2', 8.2, 5.2, 12.4, 11.2),
    R('Căn 8 giường · Phòng đôi', 4.2, 9.2, 8.2, 13.6),
    R('Căn 8 giường · Phòng tắm 1', 0, 2.2, 4.2, 5.2), R('Căn 8 giường · Phòng tắm 2', 8.2, 2.2, 12.4, 5.2),
    R('Phòng 2 giường', 13, 2.2, 17.4, 8.4),
    R('Căn khách · Phòng khách', 17.4, 2.2, 21.4, 8.4), R('Căn khách · Phòng ngủ', 21.4, 2.2, 25.4, 8.4),
    ['', 'jflatout', 4.2, 13.6, 8.2, 14.8, '', SEEN], ['', 'jflatout', 17.4, 8.4, 21.4, 9.7, '', SEEN],
  ],
  walls: [
    // Along the corridor.
    [0, 0, 25.4, 0], [0, 0, 0, 2.2, [[1.1, 1.8, 'gap']]],
    [0, 2.2, 25.4, 2.2, [[6.2, 1.1, 'wood', 'Căn 8 giường · Phòng chung và bếp'], [14.9, 1, 'wood', 'Phòng 2 giường'], [19.4, 1, 'wood', 'Căn khách · Phòng khách']]],
    // The flat for eight.
    [0, 2.2, 0, 11.2], [12.4, 2.2, 12.4, 11.2],
    [4.2, 2.2, 4.2, 9.2, [[3.6, 0.9, 'wood', 'Căn 8 giường · Phòng tắm 1'], [8.3, 1, 'wood', 'Căn 8 giường · Phòng ba 1']]],
    [8.2, 2.2, 8.2, 9.2, [[3.6, 0.9, 'wood', 'Căn 8 giường · Phòng tắm 2'], [8.3, 1, 'wood', 'Căn 8 giường · Phòng ba 2']]],
    [0, 5.2, 4.2, 5.2], [8.2, 5.2, 12.4, 5.2],
    [4.2, 9.2, 8.2, 9.2, [[6.2, 1, 'wood', 'Căn 8 giường · Phòng đôi']]],
    [4.2, 9.2, 4.2, 13.6], [8.2, 9.2, 8.2, 13.6], [0, 11.2, 4.2, 11.2], [8.2, 11.2, 12.4, 11.2],
    [4.2, 13.6, 8.2, 13.6, [[6.3, 1.3, 'frameless']]],
    // The two-bed room and the guest flat.
    [13, 2.2, 13, 8.4], [17.4, 2.2, 17.4, 8.4], [13, 8.4, 17.4, 8.4],
    [21.4, 2.2, 21.4, 8.4, [[3.4, 1, 'wood', 'Căn khách · Phòng ngủ']]], [25.4, 2.2, 25.4, 8.4],
    [17.4, 8.4, 25.4, 8.4, [[19.4, 1.3, 'frameless']]],
  ],
  sights: [
    ['Căn 8 giường trong ký túc xá', 2, 6.2, 2.9, 6.2, 9], ['Phòng 2 giường trong ký túc xá', 2, 15.2, 3.2, 14, 8], ['Căn khách trong ký túc xá', 2, 19.4, 3.1, 19.4, 8.4],
  ],
  detail(f) { eight(f); twoBeds(f); guest(f); },
};
