// The great hall (M140): two storeys high, seen from its floor or from the balcony on floor 2.
import { WALLS } from './plan.js';

const STONE = ['#ffffff', '#dcd9d6', '#c2bfbc', '#eceae8'], RUST = ['#ffffff', '#e6cdbf', '#c9a797', '#f4e0d4'], BLACK = '#1b1c1f', NIGHT = '#131a27', UP = 4.3, TOP = 8.2;
const X0 = 67.08, X1 = 81.92, Z0 = 6.88, Z1 = 27.92;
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

  // West: concrete with the brass chevron, and copper folds around the way to the study area.
  const gate = [-15.95, -12.5, 0, 2.95]; holed(W, -Z1, -Z0, 0, TOP, [gate, [-9.96, -Z0, UP, UP + 3]], 'concrete'); if (n === 1) flat(W, -10, -6.8, UP, UP + 3, '#e8e2d6', -0.1); // the way from the balcony to the corridor
  f.facets(W, -11, -9.96, UP + 0.05, TOP - 0.1, 1, 3, 0.4, 'concrete', 11, STONE); f.facets(W, -9.96, -Z0, UP + 3.05, TOP - 0.1, 3, 1, 0.3, 'concrete', 12, STONE); f.facets(W, -17.6, -11, UP - 0.1, TOP - 0.1, 5, 3, 0.45, 'concrete', 23, STONE);
  f.facets(W, -12.5, -8.6, 0, UP - 0.15, 3, 3, 0.5, 'copper', 5, RUST); f.facets(W, -17.6, -15.95, 0, UP - 0.15, 2, 3, 0.4, 'copper', 9, RUST); f.facets(W, -15.95, -12.5, 2.95, UP - 0.15, 3, 1, 0.35, 'copper', 31, RUST); f.facets(W, -Z1, -26, 0, 3.9, 2, 3, 0.35, 'copper', 17, RUST); f.facets(W, -Z1, -26, 3.9, TOP - 0.1, 2, 3, 0.4, 'concrete', 19, STONE);
  f.block(67, 8.4, 67.4, 12.4); f.block(67, 16.2, 67.4, 17.7);
  { const d = 0.34, m = -22.1, p = [[-24.3, 4.55], [m, 2.75], [-19.7, 4.75], [-19.7, 2.75], [m, 0.95], [-24.3, 2.6]]; const L = [p[0], p[5], p[4], p[1]], R = [p[1], p[4], p[3], p[2]]; for (const [q, t] of [[L, '#ffffff'], [R, '#ecd9a4']]) b.face(q.map(c => W(...c, d)), 'brass', { tint: t }); for (let i = 0; i < 6; i++) { const a = p[i], c = p[(i + 1) % 6]; b.face([W(...a, 0), W(...a, d), W(...c, d), W(...c, 0)], '#7d6630'); b.face([W(...c, 0), W(...c, d), W(...a, d), W(...a, 0)], '#7d6630'); }
    // The steel blade that crosses the wall behind it.
    b.face([W(-25.8, 1.4, 0.1), W(-20.4, 4.7, 0.1), W(-18.2, 7.9, 0.1), W(-19.4, 7.2, 0.1)], '#b9b4ae'); b.face([W(-25.8, 1.4, 0.1), W(-19.4, 7.2, 0.1), W(-20.2, 5.6, 0.2)], '#dedad4'); }
  // South: concrete folds, two arched windows and a door, small windows above.
  flat(S, -X1, -X0, 0, TOP, 'concrete');
  for (const [p, q, seed] of [[-81.9, -80.2, 3], [-77.9, -76.2, 7], [-72.7, -72, 13], [-68.4, -67.1, 21]]) f.facets(S, p, q, 0, 3.7, 1, 4, 0.35, 'concrete', seed, STONE); f.facets(S, -81.9, -67.1, 3.75, 5.2, 9, 1, 0.45, 'concrete', 41, STONE); f.facets(S, -81.9, -67.1, 7.3, TOP - 0.05, 9, 1, 0.3, 'concrete', 43, STONE);
  arch(S, -74.45, 3.3, 3.6); arch(S, -70.2, 3, 3.6); flat(S, -79.8, -78.2, 0, 2.5, NIGHT, 0.03, { glow: true }); for (const u of [-79.8, -79, -78.2]) line(S, [u, 0], [u, 2.5], 0.1, BLACK, 0.08); line(S, [-79.8, 2.5], [-78.2, 2.5], 0.1, BLACK, 0.08); for (const u of [-80.2, -76.6, -75.1, -72.2, -70.7, -68.6]) window(S, u, 5.3, 1, 1.9);
  // East: pale stone blocks with the arched entrances.
  flat(E, Z0, Z1, 0, TOP, 'blocks'); b.box(X1 - 0.1, base + 4.15, (Z0 + Z1) / 2, 0.24, 0.3, Z1 - Z0, 'blocks'); for (const u of [11.1, 16.9, 22]) b.box(X1 - 0.12, base, u, 0.28, TOP, 0.9, 'blocks');
  arch(E, 8.7, 2.2, 3.3, true); arch(E, 19.5, 3.6, 3.8, true); flat(E, 13.2, 14.8, 0, 2.6, NIGHT, 0.03, { glow: true }); for (const u of [13.2, 14, 14.8]) line(E, [u, 0], [u, 2.6], 0.1, BLACK, 0.08); line(E, [13.2, 2.6], [14.8, 2.6], 0.1, BLACK, 0.08); flat(E, 24, 25.4, 0.9, 2.8, NIGHT, 0.03, { glow: true }); for (const u of [8.2, 9.6, 13.4, 14.8, 18.8, 20.2, 24.6, 26]) window(E, u, 5.2, 1, 2);
  // North: doors below and on the balcony, folds beside them.
  const doors = WALLS[1].find(w => w[1] === 6.8 && w[3] === 6.8)[4].map(([p, w]) => [p - w / 2, p + w / 2]);
  holed(N, X0, X1, 0, UP - 0.2, doors.map(([p, q]) => [p, q, 0, 2.25]), 'concrete'); holed(N, X0, X1, UP, TOP, doors.map(([p, q]) => [p, q, UP, UP + 2.25]), 'concrete');
  for (const [p, q] of doors) flat(N, p, q, n === 1 ? UP : 0, (n === 1 ? UP : 0) + 2.25, n === 1 ? '#e8e2d6' : 'doorWood', -0.12);
  f.facets(N, 73, X1, 0.05, UP - 0.25, 6, 3, 0.3, 'concrete', 51, STONE); f.facets(N, 73, X1, UP + 0.05, UP + 3.2, 6, 2, 0.3, 'concrete', 57, STONE); f.block(73, 6.8, 82, 7.2);
  // Balcony: slab and glass rail.
  if (n === 1) b.up(67, 6.8, 82, 10, base + UP, 'vinyl'); b.down(67, 6.8, 82, 10, base + UP - 0.32, 'white'); b.side(67, 10, 82, 10, base + UP - 0.32, base + UP, '#e9e6e1'); if (n === 1) { b.side(82, 9.99, 67, 9.99, base + UP - 0.32, base + UP, '#e9e6e1'); for (const x of [69, 72, 75, 78, 81]) b.lamp(x, 8.5, base + UP - 0.33); }
  b.side(67.1, 10.03, 81.9, 10.03, base + UP - 0.15, base + UP + 1.12, '#cfe3e6', { glass: true }); b.bar([67.1, base + UP + 1.12, 10.03], [81.9, base + UP + 1.12, 10.03], 0.035, '#dfe5e6'); for (let x = 68; x < 82; x += 2) b.bar([x, base + UP - 0.25, 10.03], [x, base + UP + 1.12, 10.03], 0.015, '#dfe5e6');
  if (n === 2) f.block(67, 9.9, 82, 28);

  // Ceiling: wood fields joined by dark gaps, concrete around them, light lines on the border.
  const y = base + TOP, q = { a: [68.6, 9.4], b: [73.4, 7.4], c: [79.6, 9.6], d: [81.2, 14.8], e: [79.4, 19.8], f: [80.6, 25.6], g: [76.4, 27.4], h: [71.2, 24.6], i: [69.4, 19.4], j: [71, 14.6], k: [75.2, 13.2], l: [74.6, 19.2], m: [76, 23.6] }, at = p => [q[p][0], y - 0.05, q[p][1]];
  b.down(67, 6.8, 82, 28, y, 'concrete');
  // Dark underlay, a little lower than the concrete, shows as the gaps between the wood fields.
  for (const ps of ['abkj', 'bck', 'cdk', 'jkl', 'kdel', 'ijlh', 'lemh', 'efgm', 'mgh']) { const c = [0, 1].map(e => [...ps].reduce((s, p) => s + q[p][e], 0) / ps.length); for (const [k, d, paint] of [[1, 0.05, '#17181b'], [0.96, 0.06, 'wood']]) b.face([...ps].map(p => [c[0] + (q[p][0] - c[0]) * k, y - d, c[1] + (q[p][1] - c[1]) * k]), paint); }
  const rim = [...'abcdefghij']; rim.forEach((p, i) => { const r = rim[(i + 1) % rim.length]; b.bar(at(p), at(r), 0.09, '#ffffff', { led: true }); });
  for (const [p, r] of [[at('a'), [67.1, y - 0.03, 7]], [at('c'), [81.9, y - 0.03, 7]], [at('d'), [81.9, y - 0.03, 15.6]], [at('f'), [81.9, y - 0.03, 27.8]], [at('h'), [67.1, y - 0.03, 26.4]], [at('j'), [67.1, y - 0.03, 13]]]) b.bar(p, r, 0.06, '#ffffff', { led: true });
  for (let x = 68.6; x < 81.8; x += 2.3) for (let z = 8; z < 27.6; z += 2.5) b.lamp(x, z, y - 0.075, 0.1);
  if (n === 1) f.arrows([[72.6, 15.2, 2.7, 1.9, 1], [70.8, 14.6, 2.9, 1.6], [69, 14.4, 3, 1.7, 2]]);
}
