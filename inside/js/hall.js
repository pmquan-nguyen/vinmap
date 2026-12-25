// The great hall (M140): two storeys high, seen from its floor or from the balcony on floor 2.
import { WALLS } from './plan.js';

const BLACK = '#0c0d0f', NIGHT = '#141a23', UP = 4.3, TOP = 9.8;
const X0 = 67.08, X1 = 81.92, Z0 = 6.88, Z1 = 27.92;
// Folds on the west wall, measured in the photos: corners [u, v, depth], then triangles.
const SHARDS = [[[-18.1,9.7,0],[-18.1,5.5,0.1],[-9.96,5.73,0.1],[-9.96,9.7,0],[-13.45,9.7,0],[-11.66,9.7,0],[-17.26,7.89,0],[-15.25,7.89,0],[-14.21,8.1,0.05],[-18.1,7.32,0.5],[-16.38,7.26,0.55],[-14.07,7.53,0.55],[-16.69,6.75,0],[-15.27,6.7,0.05],[-15.29,5.5,0.45],[-13.58,5.75,0.45],[-16.3,5.84,0.05],[-13.69,6.0,0],[-16.29,9.29,0.4],[-14.33,8.65,0.35],[-14.09,9.7,0],[-15.83,9.7,0],[-14.0,8.5,0.55],[-12.17,8.6,0.55],[-13.41,9.02,0],[-12.33,9.0,0],[-12.44,7.8,0],[-13.9,7.67,0],[-13.99,6.56,0.55],[-12.1,6.66,0.55],[-12.41,7.14,0],[-13.17,6.97,0],[-12.19,5.82,0.1],[-12.07,9.7,0.4],[-11.45,9.7,0],[-11.64,8.24,0],[-10.62,8.19,0],[-10.49,7.14,0.3],[-9.96,5.5,0.05]], [[14,16,1],[9,6,0],[13,7,10],[13,16,14],[7,13,11],[37,36,35],[3,37,2],[36,37,3],[32,38,2],[37,32,2],[34,36,3],[36,34,35],[6,12,10],[12,6,9],[12,13,10],[13,12,16],[12,9,1],[16,12,1],[18,21,0],[6,18,0],[21,18,7],[7,18,10],[18,6,10],[22,27,26],[8,7,11],[27,8,11],[8,27,22],[15,14,38],[32,15,38],[29,32,37],[29,37,35],[23,26,35],[34,23,35],[25,5,33],[5,23,34],[23,5,25],[4,25,33],[8,19,7],[19,8,22],[19,21,7],[21,19,20],[26,30,35],[30,29,35],[17,15,32],[15,17,14],[24,23,25],[4,24,25],[24,22,26],[23,24,26],[24,4,20],[19,24,20],[24,19,22],[30,31,29],[29,31,32],[31,17,32],[27,31,26],[31,30,26],[31,27,11],[28,31,11],[31,28,17],[13,28,11],[28,13,14],[17,28,14]]];
// Copper piers and the corners: [left, right, surface, levels from the floor up as [height, inset on both sides, depth]].
const COLUMNS = [
  [-27.92, -25.6, 'copper', [[0, 0.05, 0.4], [0.4, 0.5, 0.06], [2, 0.5, 0.05], [2.5, 0, 0.45], [3.1, 0.9, 0.06], [5.5, 0.1, 0.06]]],
  [-27.92, -25.6, 'f1concrete', [[5.5, 0, 0.4], [6, 0.5, 0.05], [6.9, 0, 0.45], [7.4, 0.6, 0.05], [8.2, 0.1, 0.45], [8.7, 0.6, 0.05], [9.8, 0.3, 0.05]]],
  [-18.1, -15.95, 'copper', [[0, 0.05, 0.4], [0.5, 0.6, 0.08], [2.1, 0.65, 0.05], [2.6, 0, 0.5], [2.95, 0.55, 0.06], [3.7, 0.55, 0.05], [4.3, 0, 0.45], [4.7, 0.1, 0.06], [5.5, 0, 0.1]]],
  [-15.95, -12.5, 'copper', [[2.95, 0, 0.5], [4.2, 0.7, 0.06], [5.5, 0.15, 0.1]]],
  [-12.5, -11, 'copper', [[0, 0.05, 0.4], [0.55, 0.45, 0.06], [1.6, 0.5, 0.04], [2.4, 0, 0.45], [3, 0.55, 0.05], [4.2, 0.35, 0.04], [5.5, 0, 0.3]]],
  [-11, -9, 'copper', [[0, 0.5, 0.08], [0.35, 0, 0.5], [1.3, 0.5, 0.06], [3.5, 0, 0.55], [5.2, 0.6, 0.06], [5.5, 0.6, 0.06]]]];
export function hall(f, n) {
  const { b } = f, base = n === 1 ? 0 : -UP;
  // Points on each wall: u runs to the right for someone facing it, v up, d into the hall.
  const W = (u, v, d) => [X0 + d, v + base, -u], S = (u, v, d) => [-u, v + base, Z1 - d], E = (u, v, d) => [X1 - d, v + base, u], N = (u, v, d) => [u, v + base, Z0 + d];
  const flat = (at, u0, u1, v0, v1, paint, d = 0, o) => b.face([at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d)], paint, o);
  const line = (at, p, q, t, paint, d, o) => b.bar(at(...p, d), at(...q, d), t, paint, o);
  // A wall with openings [u0, u1, v0, v1], none above another.
  const holed = (at, u0, u1, v0, v1, holes, paint) => { let u = u0; for (const h of [...holes].sort((p, q) => p[0] - q[0])) { flat(at, u, h[0], v0, v1, paint); if (h[2] > v0) flat(at, h[0], h[1], v0, h[2], paint); if (h[3] < v1) flat(at, h[0], h[1], h[3], v1, paint); u = h[1]; } flat(at, u, u1, v0, v1, paint); };
  const window = (at, u, v, w, h) => { flat(at, u - w / 2, u + w / 2, v, v + h, NIGHT, 0.02, { glow: true }); for (const o of [-w / 2, 0, w / 2]) line(at, [u + o, v], [u + o, v + h], 0.08, BLACK, 0.05); for (const o of [0, h]) line(at, [u - w / 2, v + o], [u + w / 2, v + o], 0.08, BLACK, 0.05); };
  const arch = (at, u, w, h, door) => {
    const r = w / 2, k = 14, curve = Array.from({ length: k + 1 }, (_, i) => [u + Math.cos(i / k * Math.PI) * r, h - r + Math.sin(i / k * Math.PI) * r]), out = 0.1; b.face([at(u - r, 0, 0.03), at(u + r, 0, 0.03), ...curve.map(p => at(...p, 0.03))], NIGHT, { glow: true });
    for (let i = 0; i < k; i++) line(at, curve[i], curve[i + 1], 0.13, BLACK, out); for (const o of [-r, r]) line(at, [u + o, 0], [u + o, h - r], 0.13, BLACK, out); line(at, [u - r, h - r], [u + r, h - r], door ? 0.24 : 0.1, BLACK, out); for (const a of [0.8, 1.57, 2.34]) line(at, [u + Math.cos(a) * r * 0.5, h - r + Math.sin(a) * r * 0.5], [u + Math.cos(a) * r, h - r + Math.sin(a) * r], 0.07, BLACK, out);
    const inner = Array.from({ length: 9 }, (_, i) => [u + Math.cos(i / 8 * Math.PI) * r * 0.5, h - r + Math.sin(i / 8 * Math.PI) * r * 0.5]); for (let i = 0; i < 8; i++) line(at, inner[i], inner[i + 1], 0.07, BLACK, out);
    for (const o of door ? [-r * 0.5, 0, r * 0.5] : [-r * 0.33, r * 0.33]) line(at, [u + o, 0], [u + o, h - r], 0.08, BLACK, out); line(at, [u - r, 1.05], [u + r, 1.05], 0.07, BLACK, out);
  };
  if (n === 2) b.up(67, 6.8, 82, 28, base, 'herringbone');
  // A face turned so that its front looks along `to` (u, v, depth); without a tint, upward faces are lighter than hanging ones.
  const poly = (at, ps, paint, to = [0, 0, 1], o = {}) => {
    const [p, q] = [ps[0], ps[1]]; let m = [0, 0, 0];
    for (let i = 2; i < ps.length && Math.hypot(...m) < 1e-6; i++) { const e = q.map((c, k) => c - p[k]), g = ps[i].map((c, k) => c - p[k]); m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; }
    const len = Math.hypot(...m); if (len < 1e-6) return; const front = m[0] * to[0] + m[1] * to[1] + m[2] * to[2] >= 0, ny = (front ? 1 : -1) * m[1] / len, nu = (front ? 1 : -1) * m[0] / len;
    const t = Math.round(Math.max(108, Math.min(255, 196 + ny * (ny > 0 ? 95 : 110) + nu * 26)) / 6) * 6, tint = '#' + Math.min(255, t).toString(16).padStart(2, '0').repeat(3); b.face((front ? ps : [...ps].reverse()).map(c => at(...c)), paint, { tint, ...o });
  };
  const relief = (at, [ps, ts], paint) => { for (const t of ts) poly(at, t.map(i => [ps[i][0], ps[i][1], ps[i][2] + 0.03]), paint); };
  // A folded pier: a middle face that swings in and out from level to level, with a slanting face on each side.
  const column = (at, u0, u1, lv, paint) => { for (let i = 0; i + 1 < lv.length; i++) { const [v, a, d] = lv[i], [V, A, D] = lv[i + 1], k = 0.03; poly(at, [[u0 + a, v, d], [u1 - a, v, d], [u1 - A, V, D], [u0 + A, V, D]], paint); for (const [e, g, G] of [[u0, u0 + a, u0 + A], [u1, u1 - a, u1 - A]]) { poly(at, [[e, v, k], [g, v, d], [G, V, D]], paint); poly(at, [[e, v, k], [G, V, D], [e, V, k]], paint); } } };
  // One box of the concrete grid on the south and north walls, open to the front, with folds inside.
  const cell = (at, u0, u1, v0, v1, kind, D = 0.5) => {
    const e = 0.035, l = u0 + e, r = u1 - e, d = v0 + e, t = v1 - e, w = r - l, h = t - d, k = 0.05, c = 'f1concrete'; for (const [p, q, x, y] of [[u0, l, v0, v1], [r, u1, v0, v1], [l, r, v0, d], [l, r, t, v1]]) flat(at, p, q, x, y, c, D);
    const rim = [[l, d, D], [r, d, D], [r, t, D], [l, t, D]], sink = ins => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; poly(at, [rim[i], rim[j], ins[j], ins[i]], c); } poly(at, ins, c); };
    if (kind === 'frustum') sink([[l + w * 0.24, d + h * 0.42, k], [r - w * 0.24, d + h * 0.42, k], [r - w * 0.2, t - h * 0.1, k], [l + w * 0.2, t - h * 0.1, k]]);
    else if (kind === 'lean') sink([[l + w * 0.1, d + h * 0.12, k], [r - w * 0.45, d + h * 0.12, k], [r - w * 0.2, t - h * 0.06, k], [l + w * 0.34, t - h * 0.06, k]]);
    else if (kind === 'shelf') { const m = d + h * 0.52, x = l + w * 0.6; sink([[l + 0.02, d + 0.1, k], [r - 0.02, d + 0.1, k], [r - 0.02, t - 0.03, k], [l + 0.02, t - 0.03, k]]); poly(at, [[l, m, D], [r, m, D], [x, m + h * 0.14, k]], c, [0, 1, 0.01]); poly(at, [[l, m, D], [r, m, D], [x, m - h * 0.16, k]], c, [0, -1, 0.01]); }
    else if (kind === 'fold') { const p = [l + w * 0.42, d + h * 0.3, k], q = [l + w * 0.58, t - h * 0.12, k]; for (const ps of [[rim[0], rim[1], p], [rim[1], rim[2], q, p], [rim[2], rim[3], q], [rim[3], rim[0], p, q]]) { poly(at, ps.slice(0, 3), c); if (ps[3]) poly(at, [ps[0], ps[2], ps[3]], c); } }
    else if (kind === 'open') for (const [p, q, to] of [[[l, d], [r, d], [0, 1, 0]], [[r, d], [r, t], [-1, 0, 0]], [[r, t], [l, t], [0, -1, 0]], [[l, t], [l, d], [1, 0, 0]]]) poly(at, [[...p, D], [...q, D], [...q, 0], [...p, 0]], c, to);
  };
  // A thick front with an arched hole: from u0 to u1, up to v1.
  const vault = (at, u0, u1, v1, u, w, h, D, paint) => {
    const r = w / 2 + 0.06, s = h - w / 2, K = 12, c = Array.from({ length: K + 1 }, (_, i) => [u + Math.cos(i / K * Math.PI) * r, s + Math.sin(i / K * Math.PI) * r]);
    flat(at, u0, u - r, 0, v1, paint, D); flat(at, u + r, u1, 0, v1, paint, D);
    for (let i = 0; i < K; i++) { const [p, q] = [c[i], c[i + 1]]; poly(at, [[...p, D], [p[0], v1, D], [q[0], v1, D], [...q, D]], paint, [0, 0, 1], { tint: '#d6d6d6' }); poly(at, [[...p, D], [...q, D], [...q, 0], [...p, 0]], paint, [u - (p[0] + q[0]) / 2, s - (p[1] + q[1]) / 2, 0]); }
    for (const o of [-1, 1]) poly(at, [[u + o * r, 0, D], [u + o * r, s, D], [u + o * r, s, 0], [u + o * r, 0, 0]], paint, [-o, 0, 0]);
  };
  const door = (at, u, w, h) => { flat(at, u - w / 2, u + w / 2, 0, h, NIGHT, 0.03, { glow: true }); for (const o of [-w / 2, 0, w / 2]) line(at, [u + o, 0], [u + o, h], 0.1, BLACK, 0.08); for (const v of [2.35, h]) line(at, [u - w / 2, v], [u + w / 2, v], 0.1, BLACK, 0.08); for (const o of [-0.13, 0.13]) line(at, [u + o, 0.75], [u + o, 1.75], 0.03, '#c9ced1', 0.17); };
  const exit = (at, u, v, d) => { for (const o of [-0.2, 0.2]) line(at, [u + o, v], [u + o, v + 1.1], 0.015, '#c9ced1', d); flat(at, u - 0.3, u + 0.3, v - 0.1, v + 0.1, '#1f9a5a', d + 0.01, { glow: true }); flat(at, u - 0.2, u + 0.2, v - 0.03, v + 0.05, '#d9ffe9', d + 0.015, { glow: true }); };
  const C = 'f1concrete';

  // West: a plain panel with the brass chevron, copper folds around the way to the study area, concrete shards above.
  holed(W, -Z1, -Z0, 0, TOP, [[-15.95, -12.5, 0, 2.95], [-9.96, -Z0, UP, UP + 3]], C); if (n === 1) flat(W, -10, -6.8, UP, UP + 3, '#e8e2d6', -0.1); // the way from the balcony to the corridor
  relief(W, SHARDS, C); for (const [u0, u1, paint, lv] of COLUMNS) column(W, u0, u1, lv, paint); flat(W, -9.96, -Z0, UP + 3.05, TOP, C, 0.02);
  f.block(67, 8.9, 67.5, 12.5); f.block(67, 15.95, 67.5, 18.1);
  { // The band that crosses the panel from the floor to the ceiling, with a mirror at its upper end.
    const band = [[-25.5, 1.9, 0.02], [-25.5, 2.45, 0.02], [-21.6, 4.3, 0.02], [-20.7, 5.9, 0.02], [-18.15, 9.35, 0.02], [-18.15, 8.55, 0.02], [-21.4, 3.7, 0.02], [-21.5, 4, 0.3], [-18.15, 8.95, 0.3], [-25.5, 2.4, 0.3]];
    for (const [t, i] of [['#8f8c8a', [0, 6, 7, 9]], ['#f4f2f0', [9, 7, 2, 1]], ['#a19e9b', [7, 6, 5, 8]], ['#f4f2f0', [7, 8, 4, 3]], ['#e2dfdc', [7, 3, 2]]]) poly(W, i.map(k => band[k]), C, undefined, { tint: t });
    poly(W, [[-20.35, 7.05, 0.05], [-18.75, 9.72, 0.05], [-19.85, 9.78, 0.05]], '#b7b1a6'); line(W, [-24.6, 0], [-22.8, 2.4], 0.03, '#5c5957', 0.02);
    const d = 0.42, m = -21.75, p = [[-23.9, 5.45], [m, 3.42], [-19.6, 5.58], [-19.6, 3.55], [m, 1.24], [-23.9, 3.37]], L = [p[0], p[5], p[4], p[1]], R = [p[1], p[4], p[3], p[2]]; for (const [q, t] of [[L, '#e3e4d6'], [R, '#b9bbae']]) b.face(q.map(c => W(...c, d)), 'brass', { tint: t }); for (const l of [[[-23.8, 4.75], [-23.2, 4.5], [-22.9, 3.9], [-22.1, 3.45]], [[-23.8, 4.1], [-23, 3.7], [-22.5, 2.9], [-21.85, 2.5]], [[-23.4, 3], [-22.6, 2.75], [-22.2, 2]], [[-21, 3.9], [-20.2, 4.5]]]) for (let i = 0; i + 1 < l.length; i++) line(W, l[i], l[i + 1], 0.035, '#efe6c4', d); const ring = [0, 5, 4, 3, 2, 1].map(i => p[i]); ring.forEach((a, i) => { const c = ring[(i + 1) % 6]; b.face([W(...a, d - 0.09), W(...c, d - 0.09), W(...c, d), W(...a, d)], '#8a7338'); });
  }
  // South: a grid of deep concrete boxes, two arched windows, a door and the upper windows.
  flat(S, -X1, -X0, 0, TOP, C); for (const u of [-79.4, -75.4, -73.3, -71.1, -69]) window(S, u, 6.65, 1.25, 2.9);
  for (const [v0, v1, k] of [[0, 1.8, 'frustum'], [1.8, 3.8, 'fold'], [3.8, 6.55, 'lean'], [6.55, TOP, 'fold']]) cell(S, -81.9, -80.15, v0, v1, k);
  cell(S, -80.15, -78.65, 0, 3.8, 'open'); door(S, -79.4, 1.4, 3.7); cell(S, -80.15, -78.65, 3.8, 4.85, 'frustum'); cell(S, -80.15, -78.65, 4.85, 6.55, 'frustum'); cell(S, -80.15, -78.65, 6.55, TOP, 'open');
  cell(S, -78.65, -77.75, 0, 3.8, 'lean'); cell(S, -77.75, -76.9, 0, 3.8, 'lean'); cell(S, -78.65, -76.9, 3.8, 4.85, 'frustum'); cell(S, -78.65, -76.9, 4.85, 6.55, 'frustum'); cell(S, -78.65, -76.9, 6.55, TOP, 'lean');
  vault(S, -76.9, -72.1, 4.85, -74.5, 3.4, 4.2, 0.5, C); vault(S, -72.1, -67.1, 4.85, -69.8, 3.2, 4.1, 0.5, C);
  for (const [u0, u1, k] of [[-76.9, -73, 'shelf'], [-73, -71.1, 'frustum'], [-71.1, -69.5, 'shelf'], [-69.5, -67.1, 'fold']]) cell(S, u0, u1, 4.85, 6.55, k); for (const [u0, u1, k] of [[-76.9, -76.1, 'fold'], [-76.1, -74.35, 'open'], [-74.35, -72.35, 'open'], [-72.35, -71.9, 'fold'], [-71.9, -70.1, 'open'], [-70.1, -68.15, 'open'], [-68.15, -67.1, 'fold']]) cell(S, u0, u1, 6.55, TOP, k);
  arch(S, -74.5, 3.4, 4.2); arch(S, -69.8, 3.2, 4.1); f.block(67, 27.4, 82, 28);
  // East: pale stone blocks, a band between the storeys, piers, three arches and a door.
  flat(E, Z0, Z1, 0, TOP, 'blocks'); b.box(X1 - 0.16, base + 4.5, (Z0 + Z1) / 2, 0.34, 1.75, Z1 - Z0 - 1, 'blocks'); for (const u of [11.2, 16, 22.3]) b.box(X1 - 0.2, base, u, 0.42, TOP, 0.9, 'blocks');
  arch(E, 8.5, 1.9, 3.7, true); arch(E, 19.4, 3.5, 4.3, true); arch(E, 24.9, 3.2, 4.2); door(E, 14, 1.6, 3.4); for (const u of [9.4, 13.5, 18.2, 20.3, 23.6, 25.7]) window(E, u, 6.5, 1.3, 2.9); exit(E, 14, 2.75, 0.5); exit(E, 19.4, 3, 0.5); exit(E, 8.5, 2.6, 0.5);
  // North: doors below and on the balcony, folded boxes beside them.
  const doors = WALLS[1].find(w => w[1] === 6.8 && w[3] === 6.8)[4].map(([p, w]) => [p - w / 2, p + w / 2]);
  holed(N, X0, X1, 0, UP - 0.2, doors.map(([p, q]) => [p, q, 0, 2.25]), C); holed(N, X0, X1, UP, TOP, doors.map(([p, q]) => [p, q, UP, UP + 2.25]), C);
  for (const [p, q] of doors) flat(N, p, q, n === 1 ? UP : 0, (n === 1 ? UP : 0) + 2.25, n === 1 ? '#e8e2d6' : 'doorWood', -0.12);
  for (const [u0, u1, v0, v1, k] of [[72.9, 74.5, 0, 3.9, 'lean'], [74.5, 76.3, 0, 1.75, 'frustum'], [76.3, 78.1, 0, 1.75, 'fold'], [78.1, 80, 0, 1.75, 'frustum'], [80, 81.9, 0, 3.9, 'lean'], [74.5, 77.2, 1.75, 3.9, 'lean'], [77.2, 80, 1.75, 3.9, 'frustum']]) cell(N, u0, u1, v0, v1, k, 0.32);
  for (const [u0, u1, v0, v1, k] of [[72.9, 75.2, 0, 2.1, 'fold'], [75.2, 77.4, 0, 2.1, 'frustum'], [77.4, 79.6, 0, 2.1, 'lean'], [79.6, 81.9, 0, 2.1, 'frustum'], [72.9, 74.9, 2.1, 5.5, 'frustum'], [74.9, 77.2, 2.1, 5.5, 'lean'], [77.2, 79.4, 2.1, 5.5, 'frustum'], [79.4, 81.9, 2.1, 5.5, 'fold']]) cell(N, u0, u1, UP + v0, UP + v1, k, 0.32);
  f.block(72.9, 6.8, 82, 7.3);
  // Balcony: slab and glass rail.
  if (n === 1) b.up(67, 6.8, 82, 10, base + UP, 'vinyl'); b.down(67, 6.8, 82, 10, base + UP - 0.32, 'white'); b.side(67, 10, 82, 10, base + UP - 0.32, base + UP, '#e9e6e1'); if (n === 1) { b.side(82, 9.99, 67, 9.99, base + UP - 0.32, base + UP, '#e9e6e1'); for (const x of [69, 72, 75, 78, 81]) b.lamp(x, 8.5, base + UP - 0.33); }
  b.side(67.1, 10.03, 81.9, 10.03, base + UP - 0.15, base + UP + 1.12, '#cfe3e6', { glass: true }); b.bar([67.1, base + UP + 1.12, 10.03], [81.9, base + UP + 1.12, 10.03], 0.035, '#dfe5e6'); for (let x = 68; x < 82; x += 2) b.bar([x, base + UP - 0.25, 10.03], [x, base + UP + 1.12, 10.03], 0.015, '#dfe5e6');
  if (n === 2) f.block(67, 9.9, 82, 28);

  // Ceiling: five wood fields joined by dark gaps, concrete around them, light lines where the two meet. Corners were measured in two photos.
  const y = base + TOP, q = { a: [72.1, 21.1], b: [72.3, 13.9], c: [76.7, 17.2], d: [81.85, 13.4], e: [81.85, 21.7], f: [76.3, 25], g: [71.6, 27.85], h: [67.15, 25.4], i: [67.15, 17.2], j: [67.15, 9.3], k: [71.7, 7], l: [76.8, 8.75], m: [81.85, 7.1], n: [80.5, 27.85] };
  b.down(67, 6.8, 82, 28, y, C);
  for (const ps of ['iacb', 'afgh', 'cefa', 'bcdl', 'jblk']) {
    const c = [0, 1].map(e => [...ps].reduce((s, p) => s + q[p][e], 0) / ps.length), at = (k, d) => { const r = [...ps].map(p => [c[0] + (q[p][0] - c[0]) * k, y - d, c[1] + (q[p][1] - c[1]) * k]); let s = 0; r.forEach((p, i) => { const o = r[(i + 1) % r.length]; s += p[0] * o[2] - o[0] * p[2]; }); return s > 0 ? r : r.reverse(); };
    b.face(at(1, 0.05), '#121315'); b.face(at(0.925, 0.06), 'f1veneer');
  }
  for (const [s, t] of ['ai', 'ib', 'bj', 'jk', 'kl', 'ld', 'dc', 'ce', 'ef', 'fg', 'gh', 'ha', 'lm', 'fn']) b.bar([q[s][0], y - 0.05, q[s][1]], [q[t][0], y - 0.05, q[t][1]], 0.07, '#ffffff', { led: true });
  // Air grilles in the gaps, then the lamps.
  for (const [s, t, k] of ['ac3', 'cb5', 'af5', 'bl5', 'ce4', 'ib5', 'ai5']) { const [p, r] = [q[s], q[t]], o = +k / 10, l = Math.hypot(r[0] - p[0], r[1] - p[1]), e = [(r[0] - p[0]) / l, (r[1] - p[1]) / l], m = [p[0] + (r[0] - p[0]) * o, p[1] + (r[1] - p[1]) * o]; b.face([[-0.75, -0.08], [-0.75, 0.08], [0.75, 0.08], [0.75, -0.08]].map(([g, w]) => [m[0] + e[0] * g - e[1] * w, y - 0.065, m[1] + e[1] * g + e[0] * w]).reverse(), '#77736f'); }
  for (let x = 68.4; x < 81.8; x += 2.6) for (let z = 8.2; z < 27.6; z += 2.7) b.lamp(x, z, y - 0.075, 0.1);
  if (n === 1) planks(b, [[72.9, 14.6, 1.2, 1, 0.9], [72.4, 14.6, 1.5, -1, 0.35], [71.6, 14.4, 1.5, 0, 0.35, 1], [70.3, 14.6, 1, 1, 0.3], [69.6, 14.4, 1.3, -1, 0.35], [68.9, 14.4, 1.2, 0, 0.35, 1], [67.8, 14.3, 1, 1, 0.35]]);
}
// Blue and red planks set into the herringbone: [x of the tip, z, length across, side (0 both), width, 1 for a red band beside the blue one]. Tips point to the great hall.
export function planks(b, list) {
  list.forEach(([x, z, len, side, w = 0.35, red], i) => { for (const s of side ? [side] : [-1, 1]) for (const [o, c] of red ? [[0, '#a55a57'], [w, '#7490b3']] : [[0, '#7490b3']]) { const e = side || s > 0 ? 0 : 0.06, p = x - o - e * 5, y = 0.008 + i * 0.0002, l = len * (s > 0 ? 1 : 0.85), f = [[p, y, z - e], [p - w, y, z - e], [p - w - l, y, z + s * l], [p - l, y, z + s * l]]; b.face(s > 0 ? f : f.reverse(), c); } });
}
