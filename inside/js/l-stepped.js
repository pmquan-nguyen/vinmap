// Typical VinUni classrooms, part 6 (x 25 to 60 of building L): the large curved team classroom and the stepped theatre.
// Made after VinUni's tour pictures (looked at only). The tour does not say which building they are in.
// Every size is a guess: curved room 19.6 x 13.8 m, its ring 0.45 m up, ceiling 3.9 m; theatre 11.2 x 13 m, steps of 0.22 m.
// Also guesses: where the doors are, and whatever lies behind the two cameras. The corridor is the way in from part 5.
import { SEEN } from './core.js';
import { pane } from './kit.js';

// The corridor comes from x = 25 (that wall is opened by the lead) and runs between the two rooms.
const HZ0 = 13, HZ1 = 16, END = 45.6;

const BLACK = '#1b1c1f', SEAT = '#232428', STEEL = '#b9bec2', CREAM = '#e9e3d8', WHITE = '#f4f3ef', BOARD = '#f8f9f9', PANEL = '#e6d9c4', LAMP = '#fffaf0', TOPS = '#39424f';

const surfaces = {
  // Carpet tiles of 0.5 m, stripes turned a quarter from tile to tile.
  lstepcarpet: [2, (g, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = '#a69e90'; g.fillRect(i * 128, j * 128, 128, 128);
      for (let t = 0; t < 128;) { const h = 2 + r() * 8; g.fillStyle = ['#78746d', '#c3bbab', '#8f887b', '#5f5d59'][Math.floor(r() * 4)]; if ((i + j) % 2) g.fillRect(i * 128 + t, j * 128, h, 128); else g.fillRect(i * 128, j * 128 + t, 128, h); t += h + r() * 6; }
    }
  }],
  lstepbrown: [2, (g, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = '#76664f'; g.fillRect(i * 128, j * 128, 128, 128);
      for (let t = 0; t < 128;) { const h = 3 + r() * 9; g.fillStyle = ['#4f4638', '#96835f', '#66593f', '#3d382f'][Math.floor(r() * 4)]; if ((i + j) % 2) g.fillRect(i * 128 + t, j * 128, h, 128); else g.fillRect(i * 128, j * 128 + t, 128, h); t += h + r() * 7; }
    }
  }],
  // Timber panels with fine joints, for the walls and the round ceiling.
  lsteppanel: [2.4, (g, r) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.fillStyle = ['#c59a6c', '#bd9264', '#cca273'][(i + j * 2) % 3]; g.fillRect(i * 171, j * 256, 171, 256); }
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,235,205' : '110,75,45'},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, 0, 1 + r() * 3, 512); }
    g.strokeStyle = '#8f6b47'; g.lineWidth = 3; for (let i = 0; i < 3; i++) g.strokeRect(i * 171, 0, 171, 256), g.strokeRect(i * 171, 256, 171, 256);
  }],
};
const OWN = { floor: 'none', wall: CREAM, ceil: 'none', h: 3.9, own: true };

// ---------- shared furniture ----------
// A meeting chair on wheels that faces the angle a (0 looks to +z): seat, mesh back, two side frames. 32 triangles.
function seat(f, x, y, z, a) {
  const { b } = f, s = Math.sin(a), c = Math.cos(a), at = (u, v, h) => [x + u * c + v * s, y + h, z - u * s + v * c];
  b.box(x, y + 0.43, z, 0.46, 0.06, 0.44, SEAT, { a }); const p = at(0, -0.23, 0); b.box(p[0], y + 0.55, p[2], 0.44, 0.42, 0.05, SEAT, { a });
  for (const u of [-0.24, 0.24]) { const q = [at(u, -0.27, 0.02), at(u, -0.19, 0.02), at(u, 0.19, 0.46), at(u, 0.11, 0.46)]; b.face(q, STEEL); b.face([...q].reverse(), STEEL); }
}
// A round table for six.
function team(f, x, y, z, turn = 0) {
  const { b } = f; b.cyl(x, y + 0.72, z, 0.78, 0.035, WHITE, {}, 16); b.cyl(x, y, z, 0.05, 0.72, STEEL, {}, 6); b.cyl(x, y, z, 0.3, 0.03, STEEL, {}, 8);
  for (let i = 0; i < 6; i++) { const a = turn + i * 1.0472; seat(f, x + Math.sin(a) * 0.98, y, z + Math.cos(a) * 0.98, a + Math.PI); }
  f.block(x - 0.8, z - 0.8, x + 0.8, z + 0.8);
}
// A flat wall seen with (x0, z0) on the left, from y0 to y1.
const flat = (f, x0, z0, x1, z1, y0, y1, paint, o) => f.b.side(x0, z0, x1, z1, y0, y1, paint, o);
// Whiteboard with a thin grey frame on a wall; o is how far it stands off.
function board(f, x0, z0, x1, z1, y0, y1) {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * 0.02, nz = (x1 - x0) / l * 0.02;
  flat(f, x0 + nx, z0 + nz, x1 + nx, z1 + nz, y0, y1, BOARD);
  for (const y of [y0, y1]) f.b.bar([x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], 0.03, STEEL);
  const n = Math.round(l / 1.8); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n + nx, z = z0 + (z1 - z0) * i / n + nz; f.b.bar([x, y0, z], [x, y1, z], 0.015, STEEL); }
}
function lectern(f, x, z) {
  const { b } = f; f.solid(x, 0, z, 1.0, 1.08, 0.5, 'lsteppanel'); b.box(x, 1.08, z, 1.06, 0.04, 0.56, 'lsteppanel');
}
// A glazed door leaf standing open, hinged at (x, z) and swung into the corridor.
function doorway(f, x0, x1, z) {
  const { b } = f;
  for (const x of [x0, x1]) b.box(x, 0, z, 0.08, 2.25, 0.2, BLACK); b.box((x0 + x1) / 2, 2.21, z, x1 - x0, 0.08, 0.2, BLACK);
  b.side(x0, z, x1, z, 2.29, 2.9, '#bcd3dc', { glass: true });
  b.side(x0 + 0.05, z, x0 + 0.05, z - 1.2, 0.04, 2.18, '#bcd3dc', { glass: true }); for (const y of [0.04, 2.18]) b.bar([x0 + 0.05, y, z], [x0 + 0.05, y, z - 1.2], 0.07, BLACK); b.bar([x0 + 0.05, 0.04, z - 1.2], [x0 + 0.05, 2.18, z - 1.2], 0.07, BLACK);
}

// ---------- the curved classroom ----------
// The curve's centre, the outer wall, the half wall round the lower floor, the round timber ceiling; front wall at z = FZ.
const CX = 35.8, CZ = 20, R = 9.8, RI = 6.7, RC = 7.1, FZ = HZ1, RING = 0.45, H = 3.9, DOME = 4.7, N = 20;
// The door opens on the lower floor, left of the whiteboard.
const DOOR = [CX - RI + 0.35, CX - RI + 2.15];
// Steps through the half wall, at both ends, between these z.
const SZ0 = CZ - 2.2, SZ1 = CZ - 0.6;
const polar = (r, t, y) => [CX + r * Math.cos(t), y, CZ + r * Math.sin(t)];

function curved(f) {
  const { b } = f;
  // Floor: the lower half disc and the straight part before it, then the raised ring.
  b.up(CX - RI, FZ, CX + RI, CZ, 0, 'lstepcarpet');
  for (let i = 0; i < N; i++) {
    const a = Math.PI * i / N, c = Math.PI * (i + 1) / N;
    b.face([[CX, 0, CZ], polar(RI, c, 0), polar(RI, a, 0)], 'lstepcarpet');
    b.face([polar(RI, a, RING), polar(RI, c, RING), polar(R, c, RING), polar(R, a, RING)], 'lstepcarpet');
    // Half wall, both faces and its white top.
    const top = RING + 0.72, p = polar(RI, a, 0), q = polar(RI, c, 0), P = polar(RI + 0.14, a, 0), Q = polar(RI + 0.14, c, 0);
    flat(f, p[0], p[2], q[0], q[2], 0, top, WHITE); flat(f, Q[0], Q[2], P[0], P[2], RING, top, WHITE);
    b.face([polar(RI, a, top), polar(RI + 0.14, a, top), polar(RI + 0.14, c, top), polar(RI, c, top)].reverse(), '#ffffff');
    // Outer wall.
    const u = polar(R, a, 0), v = polar(R, c, 0); flat(f, u[0], u[2], v[0], v[2], RING, H, CREAM); b.bar([u[0], H, u[2]], [v[0], H, v[2]], 0.12, TOPS);
  }
  // Eight tall windows between pale piers.
  for (let i = 0; i < 8; i++) { const t = Math.PI * (i + 0.5) / 8, half = 0.075, p = polar(R - 0.12, t - half, 0), q = polar(R - 0.12, t + half, 0); pane(f, p[0], p[2], q[0], q[2], RING + 0.75, RING + 2.85, { cols: 2, rows: 1 }); const s = polar(R - 0.14, Math.PI * i / 8 + 0.001, 0); if (i) b.box(s[0], RING, s[2], 0.5, H - RING, 0.3, WHITE, { a: Math.PI / 2 - Math.PI * i / 8 }); }
  // Straight sides: ring along them, half wall with a gap for the steps.
  for (const s of [-1, 1]) {
    const xi = CX + s * RI, xo = CX + s * R, xw = CX + s * (RI + 0.14), top = RING + 0.72;
    b.up(Math.min(xi, xo), FZ, Math.max(xi, xo), CZ, RING, 'lstepcarpet');
    for (const [z0, z1] of [[FZ, SZ0], [SZ1, CZ]]) {
      b.box((xi + xw) / 2, 0, (z0 + z1) / 2, 0.14, top, z1 - z0, WHITE);
    }
    // Three steps up through the gap, inside the lower floor.
    for (let k = 1; k <= 3; k++) { const x0 = xi - s * 0.3 * (3 - k), w = 0.3; if (k < 3) b.box(x0 - s * w / 2, 0, (SZ0 + SZ1) / 2, w, 0.15 * k, SZ1 - SZ0, 'lstepcarpet'); }
    // The ledge where the steps go through.
    b.side(s > 0 ? xi : xi, s > 0 ? SZ0 : SZ1, xi, s > 0 ? SZ1 : SZ0, 0, RING, 'lstepcarpet');
    for (let k = 1; k <= 3; k++) { const e = xi - s * 0.3 * (3 - k); f.raised.push([s > 0 ? e - 0.3 : xo, SZ0, s > 0 ? xo : e + 0.3, SZ1, 0.15 * k]); }
  }
  // Walkers: the raised ring, as strips.
  for (let z = FZ; z < CZ + R; z += 0.25) {
    const zm = z + 0.125, dz = Math.max(0, zm - CZ), ro = dz < R ? Math.sqrt(R * R - dz * dz) : 0, ri = dz < RI ? Math.sqrt(RI * RI - dz * dz) : 0;
    if (ri) for (const s of [-1, 1]) f.raised.push([Math.min(CX + s * ri, CX + s * ro), z, Math.max(CX + s * ri, CX + s * ro), z + 0.25, RING]); else f.raised.push([CX - ro, z, CX + ro, z + 0.25, RING]);
    // Outside the curve.
    f.block(CX - R - 0.4, z, CX - ro, z + 0.25); f.block(CX + ro, z, CX + R + 0.4, z + 0.25);
  }
  for (let i = 0; i <= 90; i++) { const [x, , z] = polar(RI + 0.07, Math.PI * i / 90, 0); f.block(x - 0.1, z - 0.1, x + 0.1, z + 0.1); }
  for (const s of [-1, 1]) for (const [z0, z1] of [[FZ, SZ0], [SZ1, CZ]]) f.block(CX + s * RI - 0.14, z0, CX + s * RI + 0.14, z1);

  // Side walls: timber with whiteboards on the right, plain cream on the left.
  flat(f, CX + R, FZ, CX + R, CZ, RING, H, 'lsteppanel'); board(f, CX + R - 0.01, FZ + 0.3, CX + R - 0.01, CZ - 0.2, RING + 0.85, RING + 2.05);
  flat(f, CX - R, CZ, CX - R, FZ, RING, H, CREAM);

  // Front wall: low timber, long whiteboard, pale panels above, the door at the left end.
  const x0 = DOOR[1] + 0.6, x1 = CX + RI - 0.6;
  flat(f, DOOR[1], FZ, CX + R, FZ, 0, H, CREAM); flat(f, CX - R, FZ, DOOR[0], FZ, 0, H, 'lsteppanel'); flat(f, DOOR[0], FZ, DOOR[1], FZ, 2.9, H, CREAM);
  flat(f, x0, FZ + 0.015, x1, FZ + 0.015, 0, 0.85, 'lsteppanel'); board(f, x0 + 0.1, FZ + 0.02, x1 - 0.1, FZ + 0.02, 0.9, 2.15); flat(f, x0, FZ + 0.015, x1, FZ + 0.015, 2.2, 3.55, PANEL);
  for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 16) b.bar([x, 2.2, FZ + 0.02], [x, 3.55, FZ + 0.02], 0.012, '#c9b99d');
  flat(f, x0 - 0.5, FZ + 0.02, x0, FZ + 0.02, 0, H, 'lsteppanel');
  doorway(f, ...DOOR, FZ);
  f.block(CX - R - 0.4, FZ - 0.1, DOOR[0], FZ + 0.1); f.block(DOOR[1], FZ - 0.1, CX + R + 0.4, FZ + 0.1); f.block(CX + R, FZ, CX + R + 0.4, CZ); f.block(CX - R - 0.4, FZ, CX - R, CZ);
  lectern(f, CX - 0.6, FZ + 1.0);

  // Ceiling: a flat white rim at H, and inside it a round timber dish higher up.
  const zc = CZ - 0.2;
  for (let i = 0; i < N * 2; i++) {
    const a = Math.PI * i / N, c = a + Math.PI / N, P = (r, t, y) => [CX + r * Math.cos(t), y, zc + r * Math.sin(t) * 0.5];
    const out = t => { // where the ray from the middle leaves the room
      const s = Math.sin(t), co = Math.cos(t); let lo = 0, hi = 30; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2, x = CX + m * co, z = zc + m * s * 0.5; if (z >= FZ && Math.abs(x - CX) <= R && Math.hypot(x - CX, Math.max(0, z - CZ)) <= R) lo = m; else hi = m; } return lo; };
    b.face([P(RC, a, H), P(out(a), a, H), P(out(c), c, H), P(RC, c, H)], 'white');
    const p = P(RC, a, 0), q = P(RC, c, 0); flat(f, p[0], p[2], q[0], q[2], H, DOME, 'lsteppanel', { tint: '#e8d2bc' });
    b.bar([p[0], H + 0.32, p[2]], [q[0], H + 0.32, q[2]], 0.09, '#d8dadc');
    b.face([[CX, DOME, zc], P(RC, a, DOME), P(RC, c, DOME)], 'lsteppanel');
    if (i % 2 === 0) { b.lamp(...[P(RC + 1.1, a, 0)].flatMap(v => [v[0], v[2]]), H - 0.01, 0.11); b.lamp(...[P(RC * 0.72, a, 0)].flatMap(v => [v[0], v[2]]), DOME - 0.012, 0.13); }
  }
  for (const s of [-1, 1]) b.down(Math.min(CX + s * R, CX + s * (RC + 0.1)), FZ, Math.max(CX + s * R, CX + s * (RC + 0.1)), FZ + 3, H + 0.004, 'white');
  // Dark slots with lamps across the dish.
  for (const dx of [-3.2, 3.2]) { const half = 0.5 * Math.sqrt(RC * RC - dx * dx) - 0.1; b.down(CX + dx - 0.14, zc - half, CX + dx + 0.14, zc + half, DOME - 0.015, '#2a2c30'); for (let z = zc - half + 0.5; z < zc + half; z += 1.3) b.lamp(CX + dx, z, DOME - 0.02, 0.1); }
  // Two loudspeakers on the outer wall.
  for (const t of [Math.PI * 0.25, Math.PI * 0.75]) { const s = polar(R - 0.2, t, 0); b.box(s[0], 3.0, s[2], 0.3, 0.4, 0.22, '#dcdfe1', { a: Math.PI / 2 - t }); }

  // Tables: four below, one by the lectern, six on the ring.
  for (const [u, v] of [[-4.1, -0.6], [-2.3, 3.1], [2.3, 3.1], [4.1, -0.6]]) team(f, CX + u, 0, CZ + v, u);
  team(f, CX + 1.6, 0, CZ - 2.1, 0.5);
  for (const t of [0.09, 0.25, 0.41, 0.59, 0.75, 0.91]) { const s = polar((R + RI) / 2 + 0.05, Math.PI * t, 0); team(f, s[0], RING, s[2], t * 6); }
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
    b.up(X0, z, X1, end, y, 'lstepbrown');
    if (i) { flat(f, X1, z, X0, z, y - RISE, y, '#5b4f3d'); b.bar([X0, y, z], [X1, y, z], 0.04, '#c9b47a'); f.raised.push([X0, z, X1, Z1, y]); b.box(MID, y - RISE, z - 0.17, AISLE * 2 - 0.1, RISE / 2, 0.34, 'lstepbrown'); }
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
  flat(f, X0, TFZ, TDOOR[0], TFZ, 0, TH, 'lsteppanel'); flat(f, TDOOR[1], TFZ, X1, TFZ, 0, TH, 'lsteppanel'); flat(f, TDOOR[0], TFZ, TDOOR[1], TFZ, 2.9, TH, 'lsteppanel');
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
    for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n); if (skip.includes(i)) { flat(f, ...p, ...q, 0, TH, CREAM); continue; } flat(f, ...p, ...q, 0, 1.2, 'lsteppanel'); flat(f, ...p, ...q, 1.2, 2.75, PANEL); flat(f, ...p, ...q, 2.75, TH, 'lsteppanel'); const e = at(i / n); b.bar([e[0], 0, e[1]], [e[0], TH, e[1]], 0.035, '#a98a66'); }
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
const TGAP = X0 + 1.1, CGAP = (DOOR[0] + DOOR[1]) / 2;
function corridor(f) { for (let x = 27; x < END - 1; x += 2.6) f.b.lamp(x, (HZ0 + HZ1) / 2, 3.19); }

export const floor1 = {
  surfaces,
  looks: { lstepown: OWN, lstepway: { floor: 'vinyl', wall: CREAM, ceil: 'tiles', h: 3.2 } },
  rooms: [
    ['', 'lstepway', 25, HZ0, END, HZ1, 'Hành lang'],
    ['', 'lstepown', CX - R, HZ1, CX + R, CZ + R, 'Lớp học nhóm phòng cong', SEEN],
    ['', 'lstepown', X0, 0, X1, HZ0, 'Giảng đường bậc thang', SEEN],
  ],
  walls: [
    [25, HZ0, END, HZ0, [[TGAP, 1.6, 'gap']]],
    [25, HZ1, END, HZ1, [[CGAP, 1.8, 'gap']]],
    [END, HZ0, END, HZ1],
  ],
  sights: [
    ['Lớp học nhóm phòng cong', 1, CX + 1, CZ - 1.4, CX - 1, CZ + 8],
    ['Giảng đường bậc thang', 1, X1 - 0.6, HZ0 - 5.2, X0, HZ0 - 2.2],
  ],
  detail(f) { f.maybe(true, () => corridor(f)); curved(f); theatre(turned(f)); },
};
