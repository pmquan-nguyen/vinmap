// Building C, floor 4: C401, the large team classroom. VinUni's plan of its furniture shows two curved halves that face each other
// across an aisle, with raised tables behind a white parapet; its look follows VinUni's pictures (looked at only).
// Drawn as one half, used twice: x 0 to 19.6, the aisle's middle at z = 0. Guesses: every size, and 28 of the plan's 33 tables.
import { SEEN } from './core.js';
import { pane } from './kit.js';
import { board, flat, seat } from './c-theatre.js';

const BLACK = '#1b1c1f', STEEL = '#b9bec2', CREAM = '#e9e3d8', WHITE = '#f4f3ef', OAK = 'csteppanel';
// Middle of the curve, outer wall, parapet, dish of the ceiling; steps, ceilings; faces along the curve.
const CX = 9.8, CZ = 2.4, R = 9.8, RI = 6.7, RC = 8.2, RING = 0.45, H = 3.9, DOME = 4.4, N = 20, DOOR = 0.8;
const polar = (r, t, y) => [CX + r * Math.cos(t), y, CZ + r * Math.sin(t)];

const surfaces = {
  // Carpet tiles of 0.5 m, stripes turned a quarter from tile to tile.
  cteamcarpet: [2, (g, r) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = '#a69e90'; g.fillRect(i * 128, j * 128, 128, 128);
      for (let t = 0; t < 128;) { const h = 2 + r() * 8; g.fillStyle = ['#78746d', '#c3bbab', '#8f887b', '#5f5d59'][Math.floor(r() * 4)]; if ((i + j) % 2) g.fillRect(i * 128 + t, j * 128, h, 128); else g.fillRect(i * 128, j * 128 + t, 128, h); t += h + r() * 6; }
    }
  }],
};
function team(f, x, y, z, turn) {
  const { b } = f; b.cyl(x, y + 0.72, z, 0.78, 0.035, WHITE, {}, 14); b.cyl(x, y, z, 0.05, 0.72, STEEL, {}, 5);
  for (let i = 0; i < 6; i++) { const a = turn + i * 1.0472; seat(f, x + Math.sin(a) * 0.98, y, z + Math.cos(a) * 0.98, a + Math.PI); }
  f.block(x - 0.8, z - 0.8, x + 0.8, z + 0.8);
}
function half(f) {
  const { b } = f, C = 'cteamcarpet';
  b.up(0, 0, 2 * R, CZ, 0, C);
  for (let i = 0; i < N; i++) {
    const a = Math.PI * i / N, c = Math.PI * (i + 1) / N, top = RING + 0.72;
    b.face([[CX, 0, CZ], polar(RI, c, 0), polar(RI, a, 0)], C); b.face([polar(RI, a, RING), polar(RI, c, RING), polar(R, c, RING), polar(R, a, RING)], C);
    // The parapet, both faces and its top, and the outer wall.
    const p = polar(RI, a, 0), q = polar(RI, c, 0), P = polar(RI + 0.14, a, 0), Q = polar(RI + 0.14, c, 0), u = polar(R, a, 0), v = polar(R, c, 0);
    flat(f, p[0], p[2], q[0], q[2], 0, top, WHITE); flat(f, Q[0], Q[2], P[0], P[2], RING, top, WHITE); b.face([polar(RI, c, top), polar(RI + 0.14, c, top), polar(RI + 0.14, a, top), polar(RI, a, top)], '#ffffff');
    flat(f, u[0], u[2], v[0], v[2], 0, H, CREAM); b.bar([u[0], H, u[2]], [v[0], H, v[2]], 0.12, '#39424f');
  }
  for (let i = 0; i < 8; i++) { const t = Math.PI * (i + 0.5) / 8, p = polar(R - 0.12, t - 0.075, 0), q = polar(R - 0.12, t + 0.075, 0); pane(f, p[0], p[2], q[0], q[2], RING + 0.75, RING + 2.55, { cols: 2, rows: 1 }); }
  // Two steps lead from the aisle to each end of the raised part.
  for (const [x0, x1] of [[0, CX - RI], [CX + RI, 2 * R]]) {
    for (const [z, y] of [[CZ - 0.6, 0.15], [CZ - 0.3, 0.3], [CZ, RING]]) { flat(f, x1, z, x0, z, y - 0.15, y, '#8b8375'); if (y < RING) b.up(x0, z, x1, z + 0.3, y, C); f.raised.push([x0, z, x1, z + 0.3, y]); b.bar([x0, y, z], [x1, y, z], 0.03, '#c9b47a'); }
    const x = x0 ? x0 : x1; b.side(...(x0 ? [x, CZ, x, CZ - 0.6] : [x, CZ - 0.6, x, CZ]), 0, 0.15, C);
  }
  for (let z = CZ; z < CZ + R; z += 0.25) {
    const d = z + 0.125 - CZ, ro = Math.sqrt(Math.max(0, R * R - d * d)), ri = d < RI ? Math.sqrt(RI * RI - d * d) : 0;
    if (ri) for (const s of [-1, 1]) f.raised.push([Math.min(CX + s * ri, CX + s * ro), z, Math.max(CX + s * ri, CX + s * ro), z + 0.25, RING]); else f.raised.push([CX - ro, z, CX + ro, z + 0.25, RING]);
    f.block(-0.4, z, CX - ro, z + 0.25); f.block(CX + ro, z, 2 * R + 0.4, z + 0.25);
  }
  for (let i = 0; i <= 90; i++) { const [x, , z] = polar(RI + 0.07, Math.PI * i / 90, 0); f.block(x - 0.1, z - 0.1, x + 0.1, z + 0.1); }
  // The two ends of the aisle: oak, with a door in the middle and a screen beside it.
  for (const s of [0, 1]) {
    const x = s * 2 * R, k = s ? -0.02 : 0.02, run = (z0, z1, y0, y1, paint, o = 0) => flat(f, ...(s ? [x + o * k, z0, x + o * k, z1] : [x + o * k, z1, x + o * k, z0]), y0, y1, paint);
    run(DOOR, CZ, 0, H, OAK); run(0, DOOR, 2.2, H, WHITE); run(DOOR + 0.15, CZ - 0.05, 1.55, 3.1, '#dfe9f6', 1); run(DOOR + 0.15, CZ - 0.05, 0.9, 1.5, '#f8f9f9', 1);
    f.block(x - 0.08, DOOR, x + 0.08, CZ);
  }
  // Ceiling: timber with two pale rings and dark slots, a little higher than the white edge round it.
  const P = (r, t, y) => [CX + r * Math.cos(t), y, r * Math.sin(t)], out = t => { let lo = 0, hi = 30; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2, x = CX + m * Math.cos(t), z = m * Math.sin(t); if (Math.abs(x - CX) <= R && Math.hypot(x - CX, Math.max(0, z - CZ)) <= R) lo = m; else hi = m; } return lo; };
  for (let i = 0; i < N; i++) {
    const a = Math.PI * i / N, c = Math.PI * (i + 1) / N, p = P(RC, a, 0), q = P(RC, c, 0);
    b.face([P(RC, a, H), P(out(a), a, H), P(out(c), c, H), P(RC, c, H)], 'white'); flat(f, p[0], p[2], q[0], q[2], H, DOME, OAK); b.face([[CX, DOME, 0], P(RC, a, DOME), P(RC, c, DOME)], OAK);
    for (const r of [6.6, 3.2]) b.face([P(r, a, DOME - 0.012), P(r + 0.28, a, DOME - 0.012), P(r + 0.28, c, DOME - 0.012), P(r, c, DOME - 0.012)], '#cfd2d3');
    if (i % 2) for (const r of [7.5, 5, 2]) { const l = P(r, a, 0); if (r > 2 || i % 4 === 1) b.lamp(l[0], l[2], DOME - 0.014, 0.12); }
  }
  for (const t of [Math.PI / 6, Math.PI / 2, Math.PI * 5 / 6]) { const n = [Math.sin(t) * 0.1, -Math.cos(t) * 0.1], p = P(0.6, t, DOME - 0.016), q = P(RC - 0.1, t, DOME - 0.016); b.face([[p[0] + n[0], p[1], p[2] + n[1]], [q[0] + n[0], q[1], q[2] + n[1]], [q[0] - n[0], q[1], q[2] - n[1]], [p[0] - n[0], p[1], p[2] - n[1]]], '#2a2c30'); }
  for (const x of [CX - 2.6, CX + 2.6]) { b.bar([x, DOME, 1.6], [x, DOME - 0.7, 1.6], 0.05, STEEL); b.box(x, DOME - 0.9, 1.6, 0.45, 0.2, 0.36, '#eceeef'); }
  for (const [u, v] of [[-4.3, 0.2], [-1.5, 0.6], [1.5, 0.6], [4.3, 0.2], [-2.8, 3.2], [2.8, 3.2], [0, 4.2]]) team(f, CX + u, 0, CZ + v, u);
  for (const t of [0.09, 0.225, 0.36, 0.5, 0.64, 0.775, 0.91]) { const s = polar((R + RI) / 2 + 0.05, Math.PI * t, 0); team(f, s[0], RING, s[2], t * 6); }
}

export const room = {
  surfaces, looks: { cteam: { floor: 'none', wall: CREAM, ceil: 'none', h: H, own: true } },
  rooms: [['C401', 'cteam', 0, -CZ - R, 2 * R, CZ + R, 'Phòng học nhóm lớn', SEEN]],
  sights: [['Phòng học nhóm lớn C401', 4, 2.2, 0, 14, 1.5]],
  // The door at the far end, shut.
  detail(f) { const x = 2 * R, { b } = f; b.side(x, -DOOR, x, DOOR, 0, 2.2, 'doorWood'); b.box(x - 0.02, 0, 0, 0.03, 2.2, 0.02, BLACK); for (const z of [-0.14, 0.14]) { b.box(x - 0.03, 0.9, z, 0.02, 0.9, 0.08, '#dfe8ec'); } f.block(x - 0.08, -DOOR, x + 0.08, DOOR); },
};
export const side = { detail: half };
