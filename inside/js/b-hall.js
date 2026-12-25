// Theatre B: x 0 to 42, z 0 to 65. The stage is at z = 0, the foyer at z = 49 to 65, and visitors come in at z = 65.
// The look follows pictures of the hall; every size is a guess, except the centre screen (9 x 5 m), the two
// side screens (4 x 3 m) and about 1,500 seats, which VinUni publishes. Rows fan slightly and are laid out as
// three blocks and two banks, as on the small printed plan.
import { SEEN } from './core.js';

const PI = Math.PI, CREAM = '#e9d9b4', PALE = '#f3e8cc', TRIM = '#d6bd86', RED = '#bd1638', DEEP = '#7d0f22', BLACK = '#17181b', BROWN = '#8a4c2e';
const X0 = 3.5, X1 = 38.5, ZR = 49, TOP = 12;
const LOW = -1.8, STAGE = -0.8, HIGH = 0.28 * 13, ZP = 7.5, OPEN = [12.5, 29.5], LINTEL = 7.2;
// How far a row has come towards the stage at x, and where the front of the stage is.
const off = x => -2.2 * ((x - 21) / 17.5) ** 2, front = x => 9.6 - 1.2 * ((x - 21) / 12) ** 2;
// Floor bands from front to back: [start, end, height] at the middle of the hall.
const BANDS = [
  ...Array.from({ length: 18 }, (_, k) => [12.95 + 0.95 * k, 12.95 + 0.95 * (k + 1), LOW + 0.1 * k]),
  [30.05, 33.05, 0],
  ...Array.from({ length: 13 }, (_, k) => [33.05 + 0.98 * k, 33.05 + 0.98 * (k + 1), 0.28 * (k + 1)]),
];
const BACK = BANDS.at(-1)[1];
// Rows of seats: [z at the middle, floor height].
const ROWS = [...Array.from({ length: 18 }, (_, k) => [13.5 + 0.95 * k, LOW + 0.1 * k]), ...Array.from({ length: 13 }, (_, k) => [33.6 + 0.98 * k, 0.28 * (k + 1)])];
// Blocks of seats across the hall: [first x, number of seats]; a seat is 0.6 m wide.
const SEATS = [[4.6, 13], [14.1, 23], [29.6, 13]];
const STEPS = [[10, 12.6], [29.4, 32]];

// ---------- walls ----------
// at(u, v, d): u to the right for someone facing the wall, v up, d out of the wall.
function tools(b, at) {
  const flat = (u0, u1, v0, v1, paint, d = 0, o) => b.face([at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d)], paint, o);
  // Something that stands out of the wall, from depth d0 to d1.
  const ledge = (u0, u1, v0, v1, d0, d1, paint, caps = true) => {
    flat(u0, u1, v0, v1, paint, d1);
    b.face([at(u0, v1, d1), at(u1, v1, d1), at(u1, v1, d0), at(u0, v1, d0)], paint); b.face([at(u0, v0, d0), at(u1, v0, d0), at(u1, v0, d1), at(u0, v0, d1)], paint);
    if (caps) { b.face([at(u0, v0, d0), at(u0, v0, d1), at(u0, v1, d1), at(u0, v1, d0)], paint); b.face([at(u1, v0, d1), at(u1, v0, d0), at(u1, v1, d0), at(u1, v1, d1)], paint); }
  };
  const frame = (u0, u1, v0, v1, t, paint, d) => { for (const [a, c, e, g] of [[u0, u1, v0, v0 + t], [u0, u1, v1 - t, v1], [u0, u0 + t, v0 + t, v1 - t], [u1 - t, u1, v0 + t, v1 - t]]) flat(a, c, e, g, paint, d); };
  // A niche with a round head, dark timber inside, a cream moulding round it and a carved crest.
  const arch = (u, v0, w, h, d, crest = true) => {
    const r = w / 2, s = v0 + h - r, K = 8, p = (i, q) => [u + Math.cos(i / K * PI) * q, s + Math.sin(i / K * PI) * q];
    b.face([at(u - r, v0, d), at(u + r, v0, d), ...Array.from({ length: K + 1 }, (_, i) => at(...p(i, r), d))], 'btimber');
    for (let i = 0; i < K; i++) b.face([at(...p(i, r + 0.22), d + 0.06), at(...p(i + 1, r + 0.22), d + 0.06), at(...p(i + 1, r), d + 0.06), at(...p(i, r), d + 0.06)], PALE);
    for (const e of [-1, 1]) flat(u + e * (r + 0.11) - 0.11, u + e * (r + 0.11) + 0.11, v0, s, PALE, d + 0.06);
    flat(u - 0.14, u + 0.14, v0 + h - 0.05, v0 + h + 0.4, PALE, d + 0.08);
    if (!crest) return;
    const c = s - 0.15, k = d + 0.04, tri = (a, e, g, paint = TRIM) => b.face([at(u + a[0], c + a[1], k), at(u + e[0], c + e[1], k), at(u + g[0], c + g[1], k)], paint);
    tri([-0.28, 0], [0, -0.5], [0.28, 0]); tri([0.28, 0], [0, 0.45], [-0.28, 0], PALE);
    for (const e of [-1, 1]) { const m = (x, y) => [x * e, y], t = (a, q, g, paint) => e > 0 ? tri(m(...a), m(...q), m(...g), paint) : tri(m(...a), m(...g), m(...q), paint); t([0.22, -0.25], [0.72, -0.05], [0.22, 0.12], PALE); t([0.2, 0.15], [0.62, 0.42], [0.1, 0.4], TRIM); }
    tri([-0.3, 0.5], [0, 0.55], [-0.22, 0.78]); tri([0, 0.55], [0.3, 0.5], [0.22, 0.78]); tri([-0.1, 0.55], [0.1, 0.55], [0, 0.85]);
  };
  const pilaster = (u, v0, v1, w = 0.6, d = 0.22) => { ledge(u - w / 2, u + w / 2, v0, v1, 0.1, d, CREAM); ledge(u - w / 2 - 0.09, u + w / 2 + 0.09, v1 - 0.3, v1, 0.1, d + 0.08, PALE); ledge(u - w / 2 - 0.07, u + w / 2 + 0.07, v0, v0 + 0.35, 0.1, d + 0.06, PALE); };
  // Timber panels folded into low pyramids, as on the lower walls.
  const folds = (u0, u1, v0, v1, d) => {
    const n = Math.max(1, Math.round((u1 - u0) / 1.8)), w = (u1 - u0) / n;
    for (let i = 0; i < n; i++) { const a = u0 + i * w, c = a + w, m = [a + w / 2, (v0 + v1) / 2], q = [[a, v0], [c, v0], [c, v1], [a, v1]]; ['#8d8d8d', '#d8d8d8', '#ffffff', '#b4b4b4'].forEach((tint, k) => b.face([at(...q[k], d), at(...q[(k + 1) % 4], d), at(...m, d + 0.16)], 'btimber', { tint })); }
  };
  // Cream double door with two panels to a leaf.
  const door = (u, v, w, h, d) => {
    flat(u - w / 2, u + w / 2, v, v + h, PALE, d); frame(u - w / 2 - 0.14, u + w / 2 + 0.14, v - 0.02, v + h + 0.14, 0.14, CREAM, d + 0.03); flat(u - 0.015, u + 0.015, v, v + h, TRIM, d + 0.02);
    for (const e of [-1, 1]) for (const [a, c] of [[0.2, h * 0.38], [h * 0.45, h - 0.2]]) frame(u + e * w / 4 - w * 0.16, u + e * w / 4 + w * 0.16, v + a, v + c, 0.035, TRIM, d + 0.02);
    for (const e of [-0.09, 0.09]) flat(u + e - 0.025, u + e + 0.025, v + h * 0.4, v + h * 0.55, '#b8923c', d + 0.04);
    ledge(u - w / 2 - 0.25, u + w / 2 + 0.25, v + h + 0.55, v + h + 0.72, 0.1, d + 0.2, CREAM); frame(u - w / 2, u + w / 2, v + h + 0.18, v + h + 0.52, 0.04, TRIM, d + 0.03);
  };
  return { flat, ledge, frame, arch, pilaster, folds, door };
}

// The three storeys of a hall wall from u0 to u1: folded timber, the cream band, the arches and the cornice.
function hallWall(f, at, u0, u1, door) {
  const { b } = f, t = tools(b, at), n = Math.max(1, Math.round((u1 - u0) / 3.9)), w = (u1 - u0) / n;
  // The wall up to the doorway's height is in two parts, one on each side of it.
  const DOOR = 2.45;
  for (const [a, c] of [[u0, door - 0.9], [door + 0.9, u1]]) { t.flat(a, c, LOW, DOOR, CREAM, 0.1); t.flat(a, c, LOW, DOOR, 'btimber', 0.11); }
  t.flat(door - 0.9, door + 0.9, LOW, 0, CREAM, 0.1); t.flat(u0, u1, DOOR, TOP, CREAM, 0.1); t.flat(u0, u1, DOOR, 3.5, 'btimber', 0.11); t.folds(u0, u1, 3.5, 5.2, 0.11);
  t.ledge(u0, u1, 5.2, 5.4, 0.1, 0.5, PALE, false); t.ledge(u0, u1, 5.4, 6.3, 0.1, 0.34, CREAM, false); t.ledge(u0, u1, 6.3, 6.55, 0.1, 0.5, PALE, false);
  t.ledge(u0, u1, 10.7, 10.95, 0.1, 0.35, PALE, false); t.ledge(u0, u1, 11.65, TOP, 0.1, 0.45, PALE, false);
  for (let i = 0; i <= n; i++) { const u = Math.min(u1 - 0.35, Math.max(u0 + 0.35, u0 + i * w)); if (Math.abs(u - door) > 1.5) t.pilaster(u, LOW, 5.2, 0.6, 0.34); else t.pilaster(u, 2.7, 5.2, 0.6, 0.34); t.pilaster(u, 6.55, 9.3, 0.42); }
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w; t.arch(u, 6.75, Math.min(2.5, w - 1), 3.75, 0.12);
    for (const e of [-1, 1]) t.frame(u + e * w / 4 - w / 4 + 0.35, u + e * w / 4 + w / 4 - 0.35, 5.55, 6.15, 0.06, TRIM, 0.35);
  }
}

// A screen with a simple drawing of a campus on it; u is its middle and v its foot.
function screen(f, at, u, v, w, h) {
  const { b } = f, t = tools(b, at), glow = { glow: true };
  t.ledge(u - w / 2 - 0.12, u + w / 2 + 0.12, v - 0.12, v + h + 0.12, 0, 0.08, BLACK);
  t.flat(u - w / 2, u + w / 2, v, v + h, '#9fc4ea', 0.1, glow); t.flat(u - w / 2, u + w / 2, v + h * 0.65, v + h, '#7fadde', 0.11, glow); t.flat(u - w / 2, u + w / 2, v, v + h * 0.36, '#4f7d4a', 0.12, glow);
  const house = (a, c, top) => { t.flat(u + a * w, u + c * w, v + h * 0.3, v + h * top, '#f1eee6', 0.13, glow); for (let y = 0.34; y < top - 0.06; y += 0.09) t.flat(u + a * w + 0.05, u + c * w - 0.05, v + h * y, v + h * (y + 0.03), '#8d99a8', 0.14, glow); };
  house(-0.46, -0.2, 0.56); house(0.2, 0.46, 0.56); house(-0.2, -0.07, 0.5); house(0.07, 0.2, 0.5); house(-0.07, 0.07, 0.76); house(-0.025, 0.025, 0.86);
  b.face([at(u - w * 0.03, v + h * 0.86, 0.14), at(u + w * 0.03, v + h * 0.86, 0.14), at(u, v + h * 0.97, 0.14)], '#dcd6c8', glow);
  b.face([at(u - w * 0.14, v, 0.13), at(u + w * 0.14, v, 0.13), at(u + w * 0.025, v + h * 0.3, 0.13), at(u - w * 0.025, v + h * 0.3, 0.13)], '#cfc6b4', glow);
}

// ---------- the auditorium ----------
function floors(f) {
  const { b } = f, n = 10, w = (X1 - X0) / n, nose = '#8d8a85';
  for (let i = 0; i < n; i++) {
    const a = X0 + i * w, c = a + w, m = (a + c) / 2, tread = (p, q, y) => b.face([[a, y, q + off(a)], [c, y, q + off(c)], [c, y, p + off(c)], [a, y, p + off(a)]], 'bcarpet');
    b.face([[a, LOW, BANDS[0][0] + off(a)], [c, LOW, BANDS[0][0] + off(c)], [c, LOW, ZP], [a, LOW, ZP]], 'bcarpet'); f.raised.push([a, 0, c, BANDS[0][0] + off(m), LOW]);
    let last = LOW;
    for (const [p, q, y] of BANDS) {
      tread(p, q, y); f.raised.push([a, p + off(m), c, q + off(m), y]);
      if (y > last + 0.001) { b.face([[c, last, p + off(c)], [a, last, p + off(a)], [a, y, p + off(a)], [c, y, p + off(c)]], '#a7a39c'); b.bar([a, y, p + off(a)], [c, y, p + off(c)], 0.05, nose); }
      last = y;
    }
    b.face([[a, HIGH, ZR], [c, HIGH, ZR], [c, HIGH, BACK + off(c)], [a, HIGH, BACK + off(a)]], 'bcarpet'); f.raised.push([a, BACK + off(m), c, ZR, HIGH]);
  }
}

function seats(f) {
  const { b } = f;
  for (const [zc, y] of ROWS) for (const [x0, count] of SEATS) {
    for (let k = 0; k < count; k++) {
      const x = x0 + 0.3 + 0.6 * k, z = zc + off(x), ang = Math.atan(-4.4 * (x - 21) / 17.5 ** 2), c = Math.cos(ang), s = Math.sin(ang);
      // u along the row, v towards the back of the hall, h above the floor.
      const p = (u, h, v) => [x + u * c - v * s, y + h, z + u * s + v * c], W = 0.25;
      b.face([p(W, 0.45, 0.14), p(-W, 0.45, 0.14), p(-W, 0.45, -0.3), p(W, 0.45, -0.3)], RED);
      b.face([p(W, 0.31, -0.3), p(-W, 0.31, -0.3), p(-W, 0.45, -0.3), p(W, 0.45, -0.3)], '#9c1230');
      b.face([p(W, 0.45, 0.12), p(-W, 0.45, 0.12), p(-W, 0.99, 0.23), p(W, 0.99, 0.23)], '#cc1d42');
      b.face([p(-W, 0.3, 0.19), p(W, 0.3, 0.19), p(W, 0.82, 0.284), p(-W, 0.82, 0.284)], BROWN);
      b.face([p(-W, 0.82, 0.284), p(W, 0.82, 0.284), p(W, 0.96, 0.31), p(-W, 0.96, 0.31)], '#c21b40');
      b.face([p(W, 0.99, 0.23), p(-W, 0.99, 0.23), p(-W, 0.96, 0.31), p(W, 0.96, 0.31)], '#9c5a36');
      for (const e of k === count - 1 ? [-0.29, 0.29] : [-0.29]) {
        b.face([p(e + 0.035, 0.64, 0.2), p(e - 0.035, 0.64, 0.2), p(e - 0.035, 0.64, -0.22), p(e + 0.035, 0.64, -0.22)], '#a4683f');
        b.face([p(e + 0.03, 0, -0.14), p(e - 0.03, 0, -0.14), p(e - 0.03, 0.64, -0.14), p(e + 0.03, 0.64, -0.14)], '#9a9da1');
      }
      // Both faces of the two ends of a block, so that they are solid from the aisle.
      if (k === 0 || k === count - 1) { const e = k ? 0.32 : -0.32, q = [p(e, 0, -0.18), p(e, 0, 0.26), p(e, 0.66, 0.26), p(e, 0.66, -0.2)]; b.face(q, '#6e3b23'); b.face([...q].reverse(), '#6e3b23'); }
    }
    const x1 = x0 + 0.6 * count, m = Math.ceil((x1 - x0) / 2.4);
    for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * i / m, c = x0 + (x1 - x0) * (i + 1) / m, z = zc + off((a + c) / 2); f.block(a, z - 0.32, c, z + 0.3); }
  }
}

function stage(f) {
  const { b } = f, x0 = 9, x1 = 33, n = 24;
  for (let i = 0; i < n; i++) {
    const a = x0 + i, c = a + 1, A = front(a), C = front(c);
    b.face([[a, STAGE, A], [c, STAGE, C], [c, STAGE, 0.1], [a, STAGE, 0.1]], 'bred');
    b.face([[a, LOW, A], [c, LOW, C], [c, STAGE, C], [a, STAGE, A]], DEEP); b.bar([a, STAGE, A], [c, STAGE, C], 0.07, TRIM);
    f.raised.push([a, 0, c, Math.min(A, C), STAGE]);
    for (let u = a; u < c - 0.01; u += 0.5) if (!STEPS.some(([p, q]) => u >= p - 0.05 && u + 0.5 <= q + 0.05)) f.block(u, front(u + 0.25) - 0.08, u + 0.5, front(u + 0.25) + 0.08);
  }
  for (const [x, e] of [[x0, -1], [x1, 1]]) { const q = [[x, LOW, ZP], [x, LOW, front(x)], [x, STAGE, front(x)], [x, STAGE, ZP]]; b.face(e < 0 ? q : [...q].reverse(), DEEP); f.block(x - 0.08, ZP, x + 0.08, front(x)); }
  for (const [p, q] of STEPS) {
    const z = Math.min(front(p), front(q));
    for (let j = 0; j < 4; j++) { const y = STAGE - 0.2 * (j + 1), a = z + 0.38 * j + 0.3, c = a + 0.38; b.box((p + q) / 2, LOW, (a + c) / 2, q - p, y - LOW, 0.38, 'bred'); b.bar([p, y, c], [q, y, c], 0.05, TRIM); f.raised.push([p, a - (j ? 0 : 0.6), q, c, y]); }
  }
  // Monitors along the front, black cases on the floor, one chair and the table with a red cloth.
  for (const x of [15.5, 18.5, 23.5, 26.5]) { b.box(x, STAGE, front(x) - 0.45, 0.8, 0.26, 0.45, BLACK); b.box(x, LOW, front(x) + 0.5, 1.1, 0.5, 0.6, '#222428'); f.block(x - 0.55, front(x) + 0.2, x + 0.55, front(x) + 0.8); }
  for (const x of [5.2, 36.8]) f.solid(x, LOW, 9.4, 1.5, 1.05, 1, BLACK);
  f.solid(37.2, LOW, 13.6, 0.9, 0.85, 2.4, '#a3152f');
  b.box(13.6, STAGE + 0.42, 7.9, 0.45, 0.07, 0.45, '#8a2a20'); b.box(13.6, STAGE + 0.49, 7.69, 0.45, 0.5, 0.06, '#8a2a20');
}

function proscenium(f) {
  const { b } = f, at = (u, v, d) => [u, v, ZP + d], t = tools(b, at), [p, q] = OPEN, mid = 21;
  // The wall around the opening, with its thickness.
  t.flat(X0, p, LOW, TOP, CREAM, 0); t.flat(q, X1, LOW, TOP, CREAM, 0); t.flat(p, q, LINTEL, TOP, CREAM, 0);
  b.face([[p, STAGE, ZP - 0.5], [p, STAGE, ZP], [p, LINTEL, ZP], [p, LINTEL, ZP - 0.5]].reverse(), PALE); b.face([[q, STAGE, ZP], [q, STAGE, ZP - 0.5], [q, LINTEL, ZP - 0.5], [q, LINTEL, ZP]].reverse(), PALE);
  b.down(p, ZP - 0.5, q, ZP, LINTEL, PALE);
  f.block(X0, ZP - 0.4, p, ZP + 0.2); f.block(q, ZP - 0.4, X1, ZP + 0.2);
  // Rounded corners and mouldings of the opening.
  for (const [e, s] of [[p, 1], [q, -1]]) {
    const r = 1.3, K = 6, c = i => [e + s * r * (1 - Math.sin(i / K * PI / 2)), LINTEL - r * (1 - Math.cos(i / K * PI / 2))];
    for (let i = 0; i < K; i++) { const tri = [at(e, LINTEL, 0.02), at(...c(i), 0.02), at(...c(i + 1), 0.02)]; b.face(s > 0 ? tri.reverse() : tri, CREAM); b.bar(at(...c(i), 0.1), at(...c(i + 1), 0.1), 0.16, PALE); }
    t.ledge(e - s * 0.55 - 0.45, e - s * 0.55 + 0.45, LOW, 8.2, 0, 0.18, PALE); t.ledge(e - s * 0.55 - 0.55, e - s * 0.55 + 0.55, 6.9, 7.2, 0, 0.28, CREAM);
  }
  t.ledge(p - 1, q + 1, 8.2, 8.55, 0, 0.3, PALE); t.ledge(p - 0.2, q + 0.2, 7.55, 7.7, 0, 0.14, TRIM);
  t.ledge(X0, X1, 10.7, 10.95, 0, 0.3, PALE, false); t.ledge(X0, X1, 11.65, TOP, 0, 0.45, PALE, false);
  // The carved medallion over the middle.
  const ring = (r, k, paint) => b.face(Array.from({ length: 14 }, (_, i) => at(mid + Math.cos(i / 14 * 2 * PI) * r, 8.9 + Math.sin(i / 14 * 2 * PI) * r, k)), paint);
  ring(0.75, 0.34, PALE); ring(0.52, 0.36, TRIM); ring(0.28, 0.38, PALE);
  for (const s of [-1, 1]) for (const [a, c, h] of [[0.7, 1.7, 0.28], [1.6, 2.4, 0.16]]) { const tri = [at(mid + s * a, 9.15, 0.32), at(mid + s * a, 8.65, 0.32), at(mid + s * c, 8.9 - h, 0.32)]; b.face(tri, TRIM); b.face([...tri].reverse(), TRIM); }
  // Sides: timber below, arches above, the small screens in front.
  for (const [u0, u1] of [[X0, p - 1.1], [q + 1.1, X1]]) {
    t.flat(u0, u1, LOW, 3.6, 'btimber', 0.02); t.folds(u0, u1, 3.6, 5.2, 0.02); t.ledge(u0, u1, 5.2, 6.55, 0, 0.3, CREAM, false);
    for (let i = 0; i < 2; i++) t.arch(u0 + (i + 0.5) * (u1 - u0) / 2, 6.75, 2.3, 3.6, 0.03);
  }
  for (const x of [8.2, 33.8]) { screen(f, (u, v, d) => [u, v, ZP + 0.75 + d], x, 2.3, 4, 3); for (const s of [-1.6, 1.6]) b.bar([x + s, 5.4, ZP + 0.75], [x + s, TOP, ZP + 0.75], 0.025, BLACK); }
  // Loudspeakers hung at the corners of the opening.
  for (const x of [p + 0.2, q - 0.2]) { for (let i = 0; i < 5; i++) b.box(x, 6.2 - i * 0.34, ZP + 0.65 + i * i * 0.012, 0.95, 0.32, 0.5, BLACK); b.bar([x, 6.5, ZP + 0.65], [x, TOP, ZP + 0.65], 0.03, BLACK); }
  // Behind the opening: black back, red curtains in folds, a valance and the big screen.
  b.side(p - 3, 0.15, q + 3, 0.15, STAGE, TOP, '#0d0b0e'); b.side(p - 3, ZP - 0.5, p - 3, 0.15, STAGE, TOP, '#141114'); b.side(q + 3, 0.15, q + 3, ZP - 0.5, STAGE, TOP, '#141114');
  f.block(X0, 0, p - 3, ZP); f.block(q + 3, 0, X1, ZP);
  const drape = (u0, u1, v0, v1, z) => { const m = Math.max(2, Math.round((u1 - u0) / 0.35)), w = (u1 - u0) / m; for (let i = 0; i < m; i++) { const a = u0 + i * w, A = z + (i % 2) * 0.22, B = z + ((i + 1) % 2) * 0.22; b.face([[a, v0, A], [a + w, v0, B], [a + w, v1, B], [a, v1, A]], i % 2 ? DEEP : '#9d1730'); } };
  for (const [u0, u1] of [[p - 0.6, p + 1.9], [q - 1.9, q + 0.6]]) { drape(u0, u1, STAGE, 7.8, 5.6); drape(u0, u1, STAGE, 7.8, 2.6); }
  drape(p, q, 6.2, 7.8, 6.7);
  screen(f, (u, v, d) => [u, v, 1.1 + d], mid, STAGE + 1.1, 9, 5);
  b.side(mid - 4.62, 1.14, mid + 4.62, 1.14, STAGE, STAGE + 0.98, '#3a1018'); f.block(mid - 4.6, 0.1, mid + 4.6, 1.3);
  for (let x = 16; x <= 26; x += 2) b.box(x, STAGE, 1.7, 0.4, 0.22, 0.3, BLACK);
}

function walls(f) {
  const { b } = f;
  hallWall(f, (u, v, d) => [X0 + d, v, -u], -ZR, -ZP, -29.5);
  hallWall(f, (u, v, d) => [X1 - d, v, u], ZP, ZR, 29.5);
  // The doors to the side corridors, open: a surround on the wall.
  for (const [at, u] of [[(u, v, d) => [X0 + d, v, -u], -29.5], [(u, v, d) => [X1 - d, v, u], 29.5]]) {
    const t = tools(b, at); for (const s of [-1.1, 1.1]) t.ledge(u + s - 0.16, u + s + 0.16, 0, 2.6, 0.1, 0.42, CREAM); t.ledge(u - 1.35, u + 1.35, 2.45, 2.7, 0.1, 0.46, PALE);
    t.flat(u - 0.3, u + 0.3, 2.8, 3.05, '#1f9a5a', 0.36, { glow: true }); t.flat(u - 0.18, u + 0.18, 2.88, 2.97, '#e2ffef', 0.37, { glow: true });
  }
  // The back wall, above the last row: doors, the control room's window and arches.
  const at = (u, v, d) => [-u, v, ZR - d], t = tools(b, at);
  t.flat(-X1, -X0, LOW, TOP, CREAM, 0.1); t.flat(-X1, -X0, HIGH, 7.3, 'btimber', 0.11);
  for (let i = 0; i <= 8; i++) { const u = -X1 + 0.4 + i * (X1 - X0 - 0.8) / 8; t.pilaster(u, HIGH, 7.3, 0.55); t.pilaster(u, 8, 9.9, 0.42); }
  const bay = (X1 - X0 - 0.8) / 8, mid = i => -X1 + 0.4 + (i + 0.5) * bay;
  for (const i of [0, 2, 5, 7]) t.door(mid(i), HIGH, 1.7, 2.4, 0.13);
  t.ledge(-24.5, -17.5, 4.9, 6.3, 0.1, 0.2, PALE); t.flat(-24.2, -17.8, 5.1, 6.1, '#27333f', 0.22, { glow: true }); for (let u = -24.2; u <= -17.7; u += 1.6) t.flat(u - 0.03, u + 0.03, 5.1, 6.1, PALE, 0.23);
  t.ledge(-X1, -X0, 7.3, 8, 0.1, 0.36, PALE, false); t.ledge(-X1, -X0, 11.65, TOP, 0.1, 0.45, PALE, false);
  for (let i = 0; i < 8; i++) t.arch(mid(i), 8.15, 2.4, 3.2, 0.12);
  // Black loudspeakers on the side walls.
  for (const z of [17, 33]) { b.box(X0 + 0.5, 3.6, z, 0.35, 0.75, 0.45, BLACK); b.box(X1 - 0.5, 3.6, z, 0.35, 0.75, 0.45, BLACK); }
}

function ceiling(f) {
  const { b } = f;
  b.down(X0, 0, X1, ZR, TOP, PALE);
  // A grid of shallow beams, and many small lamps.
  const beam = (x0, z0, x1, z1) => { const y = TOP - 0.3; b.down(x0, z0, x1, z1, y, '#e7dabb'); b.side(x0, z1, x0, z0, y, TOP, TRIM); b.side(x1, z0, x1, z1, y, TOP, TRIM); b.side(x0, z0, x1, z0, y, TOP, TRIM); b.side(x1, z1, x0, z1, y, TOP, TRIM); };
  const xs = [8.5, 16, 26, 33.5], zs = [14, 21.5, 29, 36.5, 44];
  for (const x of xs) beam(x - 0.25, ZP, x + 0.25, ZR);
  for (const z of zs) { let a = X0; for (const x of [...xs, X1 + 0.25]) { beam(a, z - 0.25, x - 0.25, z + 0.25); a = x + 0.25; } }
  for (let x = 5; x < X1; x += 2) for (let z = 9; z < ZR - 1; z += 2.5) if (!xs.some(v => Math.abs(v - x) < 0.6) && !zs.some(v => Math.abs(v - z) < 0.6)) b.lamp(x, z, TOP - 0.012, 0.11);
  // Stage lights on two bars.
  for (const z of [11, 27]) { b.bar([12, TOP - 0.8, z], [30, TOP - 0.8, z], 0.12, BLACK); for (let x = 13; x <= 29; x += 2) b.box(x, TOP - 1.2, z, 0.34, 0.36, 0.34, BLACK); for (const x of [12, 30]) b.bar([x, TOP - 0.8, z], [x, TOP, z], 0.04, BLACK); }
}

// ---------- the foyer and the side corridors: guessed, the only picture is too poor to follow ----------
function foyer(f) {
  const { b } = f, H = 8, Z = 65;
  b.up(X0, ZR, X1, Z, 0, 'bmarble'); b.down(X0, ZR, X1, Z, H, PALE);
  // Two dark lines and brown scrolls round the floor.
  for (const [inset, t] of [[1.6, 0.28], [2.3, 0.14]]) { const a = X0 + inset, c = X1 - inset, p = ZR + inset, q = Z - inset, y = 0.004; b.up(a, p, c, p + t, y, '#3b3734'); b.up(a, q - t, c, q, y, '#3b3734'); b.up(a, p + t, a + t, q - t, y, '#3b3734'); b.up(c - t, p + t, c, q - t, y, '#3b3734'); }
  const curl = (x, z, s) => { let last; for (let i = 0; i <= 12; i++) { const a = i * 0.5, r = 0.45 * (1 - i / 16), q = [x + s * Math.cos(a) * r, 0.012, z + Math.sin(a) * r]; if (last) b.bar(last, q, 0.07, '#8a6a42', { tall: 0.01 }); last = q; } };
  for (let x = 8; x <= 34; x += 6.5) for (const z of [ZR + 3.4, Z - 3.4]) { curl(x - 0.45, z, 1); curl(x + 0.45, z, -1); }
  const side = (at, u0, u1, hole) => {
    const t = tools(b, at), n = Math.max(1, Math.round((u1 - u0) / 3.6)), w = (u1 - u0) / n;
    if (hole) { const [a, c] = hole; t.flat(u0, a, 0, H, 'bwall', 0.1); t.flat(c, u1, 0, H, 'bwall', 0.1); t.flat(a, c, 2.3, H, 'bwall', 0.1); } else t.flat(u0, u1, 0, H, 'bwall', 0.1);
    for (let i = 0; i <= n; i++) { const u = Math.min(u1 - 0.45, Math.max(u0 + 0.45, u0 + i * w)); if (hole && u > hole[0] - 0.5 && u < hole[1] + 0.5) continue; t.ledge(u - 0.36, u + 0.36, 0, 6.6, 0.1, 0.28, 'bwall'); t.ledge(u - 0.46, u + 0.46, 0, 0.5, 0.1, 0.36, '#c9c5bf'); t.ledge(u - 0.46, u + 0.46, 6.25, 6.6, 0.1, 0.36, '#dcd8d0'); t.frame(u - 0.22, u + 0.22, 1.9, 6, 0.04, '#e8e4dc', 0.29); }
    for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * w; if (hole && Math.abs(u - (hole[0] + hole[1]) / 2) < w / 2 + 1) continue; t.frame(u - w / 2 + 0.7, u + w / 2 - 0.7, 0.55, 1.55, 0.08, '#d5d1ca', 0.12); t.frame(u - w / 2 + 0.7, u + w / 2 - 0.7, 2, 6, 0.1, '#d5d1ca', 0.12); }
    t.ledge(u0, u1, 6.6, 7, 0.1, 0.4, '#dcd8d0', false); t.ledge(u0, u1, H - 0.3, H, 0.1, 0.35, PALE, false);
  };
  side((u, v, d) => [u, v, ZR + d], X0, X1);
  side((u, v, d) => [-u, v, Z - d], -X1, -X0, [-22.5, -19.5]);
  side((u, v, d) => [X0 + d, v, -u], -Z, -ZR, [-51.5, -49.5]);
  side((u, v, d) => [X1 - d, v, u], ZR, Z, [49.5, 51.5]);
  // White busts on pedestals.
  for (const [x, z] of [[10, ZR + 1], [32, ZR + 1], [15, ZR + 1], [27, ZR + 1], [10, Z - 1], [32, Z - 1]]) {
    b.box(x, 0, z, 0.75, 0.16, 0.6, '#d9d6cf'); b.box(x, 0.16, z, 0.55, 0.85, 0.42, '#efece6'); b.box(x, 1.01, z, 0.72, 0.12, 0.56, '#f4f2ec');
    b.box(x, 1.13, z, 0.5, 0.2, 0.26, '#eceae4'); b.cyl(x, 1.33, z, 0.07, 0.14, '#eceae4', {}, 8); b.cyl(x, 1.45, z, 0.15, 0.1, '#f1efe9', {}, 10); b.cyl(x, 1.55, z, 0.17, 0.14, '#f1efe9', {}, 10); b.cyl(x, 1.69, z, 0.11, 0.07, '#f1efe9', {}, 10);
    f.block(x - 0.4, z - 0.32, x + 0.4, z + 0.32);
  }
  for (let x = 7; x < X1; x += 4) for (let z = ZR + 2.5; z < Z; z += 3.7) b.lamp(x, z, H - 0.012, 0.16);
  // The side corridors.
  for (const x of [1.75, 40.25]) for (let z = 16; z < 52; z += 3) b.lamp(x, z, 3.588, 0.12);
}

export const floor1 = {
  looks: {
    bhall: { floor: 'none', wall: CREAM, ceil: 'none', h: TOP, own: true },
    bfoyer: { floor: 'none', wall: '#c9c5bf', ceil: 'none', h: 8, own: true },
    bcorridor: { floor: 'bcarpet', wall: '#eee2c6', ceil: 'white', h: 3.6 },
  },
  surfaces: {
    bcarpet: [3, (g, r) => { g.fillStyle = '#b7b4ae'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = i % 2 ? 'rgba(90,88,84,.16)' : 'rgba(235,232,226,.22)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 2, 2 + r() * 2); } }],
    bred: [3, (g, r) => { g.fillStyle = '#ae1334'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = i % 2 ? 'rgba(70,0,15,.2)' : 'rgba(240,80,100,.14)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); } }],
    btimber: [2.4, (g, r) => { g.fillStyle = '#7c4328'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(${i % 2 ? '190,120,75' : '55,25,12'},${0.1 + r() * 0.18})`; g.fillRect(0, r() * 512, 512, 1 + r() * 4); } for (let x = 0; x < 512; x += 128) { g.fillStyle = 'rgba(45,20,10,.45)'; g.fillRect(x, 0, 3, 512); } }],
    bmarble: [3, (g, r) => { g.fillStyle = '#d3d0cb'; g.fillRect(0, 0, 512, 512); g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(110,106,104,${0.12 + r() * 0.25})`; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += r() * 70 - 20, y += r() * 70 - 40); g.stroke(); } g.strokeStyle = '#b3afa9'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); }],
    bwall: [4, (g, r) => { g.fillStyle = '#b4b0ab'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { g.strokeStyle = i % 3 ? `rgba(85,82,80,${0.1 + r() * 0.28})` : 'rgba(240,238,232,.45)'; g.lineWidth = 1 + r() * 3; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += r() * 50 - 25, y += r() * 90 - 25); g.stroke(); } }],
  },
  rooms: [['', 'bhall', X0, 0, X1, ZR, 'Khán phòng', SEEN], ['', 'bfoyer', X0, ZR, X1, 65, 'Sảnh hội trường'], ['', 'bcorridor', 0, 14, X0, 52, 'Hành lang trái'], ['', 'bcorridor', X1, 14, 42, 52, 'Hành lang phải']],
  walls: [[3.5, 0, 38.5, 0], [3.5, 0, 3.5, 65, [[29.5, 1.8, 'pale', 'Khán phòng'], [50.5, 2, 'gap']]], [38.5, 0, 38.5, 65, [[29.5, 1.8, 'pale', 'Khán phòng'], [50.5, 2, 'gap']]], [3.5, 49, 38.5, 49], [3.5, 65, 38.5, 65, [[21, 3, 'out']]], [0, 14, 0, 52], [42, 14, 42, 52], [0, 14, 3.5, 14], [38.5, 14, 42, 14], [0, 52, 3.5, 52], [38.5, 52, 42, 52]],
  sights: [['Khán phòng', 1, 13.25, 46.6, 21, 4], ['Trước sân khấu', 1, 21, 31.6, 21, 4], ['Trên sân khấu', 1, 21, 6.8, 21, 45], ['Sảnh hội trường', 1, 6, 60, 30, 54]],
  detail(f) {
    floors(f); seats(f); stage(f); proscenium(f); walls(f); ceiling(f);
    f.maybe(true, () => foyer(f));
  },
};
