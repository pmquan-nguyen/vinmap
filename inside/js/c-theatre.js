// Building C, floor 2: the stepped theatre, C202, made after VinUni's tour picture (looked at only).
// The tour names no building. That this is C202 is a match by eye: same carpet, desks and timber wall as VinUni's own picture of C202.
// Guesses: every size (11.2 x 13 m, steps of 0.22 m), the doors, and whatever lies behind the camera.
import { SEEN } from './core.js';
import { pane } from './kit.js';

// The corridor in front of it.
const HZ0 = 13, HZ1 = 16, START = 30.8, END = 42.3;

const BLACK = '#1b1c1f', SEAT = '#232428', STEEL = '#b9bec2', CREAM = '#e9e3d8', WHITE = '#f4f3ef', BOARD = '#f8f9f9', PANEL = '#e6d9c4', LAMP = '#fffaf0', TOPS = '#39424f';

const surfaces = {
  cstepbrown: [2, (g, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = '#76664f'; g.fillRect(i * 128, j * 128, 128, 128);
      for (let t = 0; t < 128;) { const h = 3 + r() * 9; g.fillStyle = ['#4f4638', '#96835f', '#66593f', '#3d382f'][Math.floor(r() * 4)]; if ((i + j) % 2) g.fillRect(i * 128 + t, j * 128, h, 128); else g.fillRect(i * 128, j * 128 + t, 128, h); t += h + r() * 7; }
    }
  }],
  // Timber panels with fine joints, for the walls and the round ceiling.
  csteppanel: [2.4, (g, r) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.fillStyle = ['#c59a6c', '#bd9264', '#cca273'][(i + j * 2) % 3]; g.fillRect(i * 171, j * 256, 171, 256); }
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,235,205' : '110,75,45'},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, 0, 1 + r() * 3, 512); }
    g.strokeStyle = '#8f6b47'; g.lineWidth = 3; for (let i = 0; i < 3; i++) g.strokeRect(i * 171, 0, 171, 256), g.strokeRect(i * 171, 256, 171, 256);
  }],
};
const OWN = { floor: 'none', wall: CREAM, ceil: 'none', h: 3.9, own: true };

// ---------- shared furniture ----------
// A meeting chair on wheels that faces the angle a (0 looks to +z): seat, mesh back, two side frames. 32 triangles.
export function seat(f, x, y, z, a) {
  const { b } = f, s = Math.sin(a), c = Math.cos(a), at = (u, v, h) => [x + u * c + v * s, y + h, z - u * s + v * c];
  b.box(x, y + 0.43, z, 0.46, 0.06, 0.44, SEAT, { a }); const p = at(0, -0.23, 0); b.box(p[0], y + 0.55, p[2], 0.44, 0.42, 0.05, SEAT, { a });
  for (const u of [-0.24, 0.24]) { const q = [at(u, -0.27, 0.02), at(u, -0.19, 0.02), at(u, 0.19, 0.46), at(u, 0.11, 0.46)]; b.face(q, STEEL); b.face([...q].reverse(), STEEL); }
}
// A flat wall seen with (x0, z0) on the left, from y0 to y1.
export const flat = (f, x0, z0, x1, z1, y0, y1, paint, o) => f.b.side(x0, z0, x1, z1, y0, y1, paint, o);
// Whiteboard with a thin grey frame on a wall; o is how far it stands off.
export function board(f, x0, z0, x1, z1, y0, y1) {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * 0.02, nz = (x1 - x0) / l * 0.02;
  flat(f, x0 + nx, z0 + nz, x1 + nx, z1 + nz, y0, y1, BOARD);
  for (const y of [y0, y1]) f.b.bar([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], 0.03, STEEL);
  const n = Math.round(l / 1.8); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n + nx, z = z0 + (z1 - z0) * i / n + nz; f.b.bar([x, y0, z], [x, y1, z], 0.015, STEEL); }
}
export function lectern(f, x, z) {
  const { b } = f; f.solid(x, 0, z, 1.0, 1.08, 0.5, 'csteppanel'); b.box(x, 1.08, z, 1.06, 0.04, 0.56, 'csteppanel');
}
// A glazed door leaf standing open, hinged at (x, z) and swung into the corridor.
function doorway(f, x0, x1, z) {
  const { b } = f;
  for (const x of [x0, x1]) b.box(x, 0, z, 0.08, 2.25, 0.2, BLACK); b.box((x0 + x1) / 2, 2.21, z, x1 - x0, 0.08, 0.2, BLACK);
  b.side(x0, z, x1, z, 2.29, 2.9, '#bcd3dc', { glass: true });
  b.side(x0 + 0.05, z, x0 + 0.05, z - 1.2, 0.04, 2.18, '#bcd3dc', { glass: true }); for (const y of [0.04, 2.18]) b.bar([x0 + 0.05, y, z], [x0 + 0.05, y, z - 1.2], 0.07, BLACK); b.bar([x0 + 0.05, 0.04, z - 1.2], [x0 + 0.05, 2.18, z - 1.2], 0.07, BLACK);
}

// ---------- the learning theatre ----------
// x0..x1 across, front wall (whiteboard) at FZ, rows climb towards +z.
// Built with its front wall at z = 0 and then turned half round, so that the wall stands on the corridor.
const X0 = 31, X1 = 42.2, Z1 = HZ0, MID = (X0 + X1) / 2 - 0.5, AISLE = 0.65, TH = 3.9, RISE = 0.22;
const TFZ = 0, TDOOR = [X1 - 1.9, X1 - 0.3];
// Front edge of each tier; the first is the flat floor.
const TIER = [TFZ, 4.2, 5.9, 7.6, 9.3, 11];

function theatre(f) {
  const { b } = f;
  TIER.forEach((z, i) => {
    const end = TIER[i + 1] ?? Z1, y = i * RISE;
    b.up(X0, z, X1, end, y, 'cstepbrown');
    if (i) { flat(f, X1, z, X0, z, y - RISE, y, '#5b4f3d'); b.bar([X0, y, z], [X1, y, z], 0.04, '#c9b47a'); f.raised.push([X0, z, X1, Z1, y]); b.box(MID, y - RISE, z - 0.17, AISLE * 2 - 0.1, RISE / 2, 0.34, 'cstepbrown'); }
  });
  // Rows of desks: a long white top, a front panel, two legs, chairs behind, facing the board.
  const row = (x0, x1, z, y) => {
    const w = x1 - x0, x = (x0 + x1) / 2;
    b.box(x, y + 0.73, z, w, 0.04, 0.55, WHITE); b.box(x, y + 0.4, z - 0.24, w - 0.1, 0.33, 0.03, '#d9dbdc');
    for (const u of [x0 + 0.2, x1 - 0.2]) b.box(u, y, z, 0.07, 0.73, 0.4, STEEL);
    const n = Math.floor(w / 0.95); for (let i = 0; i < n; i++) seat(f, x0 + (i + 0.5) * w / n, y, z + 0.55, Math.PI);
    f.block(x0, z - 0.3, x1, z + 0.75);
  };
  [3.0, ...TIER.slice(1).map(z => z + 0.35)].forEach((z, i) => { row(X0 + 0.5, MID - AISLE, z, i * RISE); row(MID + AISLE, X1 - 0.8, z, i * RISE); });

  // Front wall: timber, a long whiteboard, a clock, the door at the right end.
  flat(f, X0, TFZ, TDOOR[0], TFZ, 0, TH, 'csteppanel'); flat(f, TDOOR[1], TFZ, X1, TFZ, 0, TH, 'csteppanel'); flat(f, TDOOR[0], TFZ, TDOOR[1], TFZ, 2.9, TH, 'csteppanel');
  board(f, X0 + 0.7, TFZ + 0.01, TDOOR[0] - 0.7, TFZ + 0.01, 0.95, 2.2);
  const cx = X0 + 3, cy = 2.75, ring = r => Array.from({ length: 16 }, (_, i) => [cx + r * Math.cos(i * 0.3927), cy + r * Math.sin(i * 0.3927), TFZ + (r > 0.2 ? 0.03 : 0.035)]);
  b.face(ring(0.23), BLACK); b.face(ring(0.19), '#ffffff'); b.bar([cx, cy, TFZ + 0.045], [cx, cy + 0.14, TFZ + 0.045], 0.018, BLACK); b.bar([cx, cy, TFZ + 0.045], [cx + 0.1, cy - 0.04, TFZ + 0.045], 0.022, BLACK);
  doorway(f, ...TDOOR, TFZ);
  b.box(TDOOR[0] - 0.35, 2.55, TFZ + 0.14, 0.3, 0.42, 0.24, '#e8eaeb');
  lectern(f, X0 + 3.2, TFZ + 1.2);
  f.block(X0, TFZ - 0.1, TDOOR[0], TFZ + 0.1); f.block(TDOOR[1], TFZ - 0.1, X1, TFZ + 0.1);

  // The other three walls: timber low and high, pale panels between, in uneven steps as in the picture.
  const wall = (ax, az, bx, bz, skip = []) => {
    const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 1.4), at = t => [ax + (bx - ax) * t, az + (bz - az) * t];
    for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n); if (skip.includes(i)) { flat(f, ...p, ...q, 0, TH, CREAM); continue; } flat(f, ...p, ...q, 0, 1.2, 'csteppanel'); flat(f, ...p, ...q, 1.2, 2.75, PANEL); flat(f, ...p, ...q, 2.75, TH, 'csteppanel'); const e = at(i / n); b.bar([e[0], 0, e[1]], [e[0], TH, e[1]], 0.035, '#a98a66'); }
    b.bar([ax, TH, az], [bx, TH, bz], 0.12, TOPS);
  };
  // Far side (+x): the window near the back.
  wall(X1, TFZ, X1, Z1, [7]); pane(f, X1 - 0.02, 10.2, X1 - 0.02, 11.45, 1.3, 3.2, { cols: 2, rows: 1 });
  wall(X1, Z1, X0, Z1); wall(X0, Z1, X0, TFZ);
  f.block(X0 - 0.4, TFZ, X0, Z1); f.block(X1, TFZ, X1 + 0.3, Z1); f.block(X0, Z1, X1, Z1 + 0.4);

  // Ceiling: white tiles, two white beams, square lamps, grilles, two wall fans.
  b.down(X0, TFZ, X1, Z1, TH, 'tiles');
  for (const x of [X0 + 3.6, X0 + 7.6]) b.box(x, TH - 0.18, (TFZ + Z1) / 2, 0.55, 0.18, Z1 - TFZ, WHITE);
  for (const x of [X0 + 1.8, X0 + 5.6, X0 + 9.4]) for (let z = 1.8; z < Z1 - 0.5; z += 2.7) { b.down(x - 0.45, z - 0.45, x + 0.45, z + 0.45, TH - 0.012, LAMP, { glow: true }); b.down(x - 0.35, z + 0.9, x + 0.35, z + 1.4, TH - 0.011, '#8d9094'); }
  for (const [x, s] of [[X0, 1], [X1, -1]]) { const u = x + s * 0.3, y = 3.05, z = TFZ + 5; b.box(x + s * 0.1, y - 0.1, z, 0.2, 0.22, 0.14, WHITE); b.bar([x + s * 0.2, y, z], [u, y, z], 0.07, WHITE); for (let i = 0; i < 12; i++) { const a = i * 0.5236, c = a + 0.5236; b.bar([u, y + 0.27 * Math.sin(a), z + 0.27 * Math.cos(a)], [u, y + 0.27 * Math.sin(c), z + 0.27 * Math.cos(c)], 0.018, '#c5c9cc'); if (i % 3 === 0) b.bar([u, y, z], [u, y + 0.27 * Math.sin(a), z + 0.27 * Math.cos(a)], 0.012, '#c5c9cc'); } }
}

// A floor seen turned half round about the middle of the theatre: x to X0 + X1 - x, z to HZ0 - z.
function turned(f) {
  const ax = X0 + X1, az = HZ0, at = p => p.isVector3 ? p.clone().set(ax - p.x, p.y, az - p.z) : [ax - p[0], p[1], az - p[2]];
  const b = Object.create(f.b); b.face = (points, paint, o) => f.b.face(points.map(at), paint, o);
  const t = { b, raised: { push: ([x0, z0, x1, z1, y]) => f.raised.push([ax - x1, az - z1, ax - x0, az - z0, y]) }, block: (x0, z0, x1, z1) => f.block(ax - x1, az - z1, ax - x0, az - z0) };
  t.solid = (x, y, z, w, h, d, paint, o) => { b.box(x, y, z, w, h, d, paint, o); t.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2); };
  return t;
}

// ---------- the corridor ----------
const TGAP = X0 + 1.1;
export const floor2 = {
  surfaces,
  looks: { cstepown: OWN, cstepway: { floor: 'vinyl', wall: CREAM, ceil: 'tiles', h: 3.2 } },
  rooms: [
    ['', 'cstepway', START, HZ0, END, HZ1, 'Hành lang'],
    ['C202', 'cstepown', X0, 0, X1, HZ0, 'Giảng đường bậc', SEEN],
  ],
  walls: [[START, HZ0, END, HZ0, [[TGAP, 1.6, 'gap']]], [START, HZ1, END, HZ1], [END, HZ0, END, HZ1]],
  sights: [['Giảng đường bậc C202', 2, X1 - 0.6, HZ0 - 5.2, X0, HZ0 - 2.2]],
  detail(f) {
    f.maybe(true, () => { for (let x = START + 1.2; x < END; x += 2.6) f.b.lamp(x, (HZ0 + HZ1) / 2, 3.19); f.plate([TGAP + 1.25, HZ0 + 0.1], true, 1, 1.42, 0.44, 0.22, (g, w, h) => f.sign(g, w, h, 'C202', 'Giảng đường bậc')); });
    theatre(turned(f));
  },
};
