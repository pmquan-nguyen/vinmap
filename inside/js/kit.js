// Things that more than one building uses. f is the Floor, f.b its Builder.
export const DAY = '#dfe8ec', STEEL = '#c9ced1', BLACK = '#1b1c1f';

// A window on a wall that runs from (x0, z0) to (x1, z1), with (x0, z0) on your left: daylight behind black bars.
export function pane(f, x0, z0, x1, z1, y0, y1, { cols = 2, rows = 2, paint = DAY, bar = 0.06 } = {}) {
  const { b } = f, l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, at = (t, o) => [x0 + (x1 - x0) * t + nx * o, z0 + (z1 - z0) * t + nz * o];
  b.side(...at(0, 0.015), ...at(1, 0.015), y0, y1, paint, { glow: true });
  for (let i = 0; i <= cols; i++) { const [x, z] = at(i / cols, 0.03); b.bar([x, y0, z], [x, y1, z], bar, BLACK); }
  for (let i = 0; i <= rows; i++) { const y = y0 + (y1 - y0) * i / rows, p = at(0, 0.03), q = at(1, 0.03); b.bar([p[0], y, p[1]], [q[0], y, q[1]], bar, BLACK); }
}
// A glass balustrade with a steel handrail. y0 and y1: height of the floor at both ends. It stops walkers.
export function rail(f, x0, z0, x1, z1, y0 = 0, y1 = y0) {
  const { b } = f, h = 1.05, n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.4));
  b.face([[x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + h, z1], [x0, y0 + h, z0]], '#bcd3dc', { glass: true }); b.bar([x0, y0 + h, z0], [x1, y1 + h, z1], 0.05, STEEL);
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; b.bar([x, y, z], [x, y + h, z], 0.035, STEEL); }
  f.block(Math.min(x0, x1) - 0.04, Math.min(z0, z1) - 0.04, Math.max(x0, x1) + 0.04, Math.max(z0, z1) + 0.04);
}
// A ceiling of wavy timber slats that run along z, side by side along x. edge(t) from 0 to 1 along x gives [z0, z1].
export function slats(f, x0, x1, y, edge, { step = 0.3, drop = 0.28, wave = 0.35, paint = 'doorWood', back = '#6f5138' } = {}) {
  const { b } = f, n = Math.round((x1 - x0) / step), m = 10;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * step, [a, c] = edge((i + 0.5) / n); if (c - a < 0.1) continue; const low = z => y - drop - wave * (0.5 + 0.5 * Math.sin(z * 0.9 + x * 0.35));
    b.down(x - step / 2, a, x + step / 2, c, y - 0.01, back);
    for (let k = 0; k < m; k++) {
      const p = a + (c - a) * k / m, q = a + (c - a) * (k + 1) / m, P = low(p), Q = low(q), w = 0.025;
      b.face([[x - w, P, p], [x - w, Q, q], [x - w, y, q], [x - w, y, p]], paint); b.face([[x + w, Q, q], [x + w, P, p], [x + w, y, p], [x + w, y, q]], paint); b.face([[x - w, P, p], [x + w, P, p], [x + w, Q, q], [x - w, Q, q]], '#e0c39c');
    }
  }
}
export function plant(f, x, z, h = 1.5, y = 0, leaf = '#3f7d3a') {
  const { b } = f; b.cyl(x, y, z, 0.2, 0.42, '#f1f0ec', {}, 10); b.cyl(x, y + 0.42, z, 0.025, h * 0.4, '#6a4c34', {}, 5);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.28 + (i % 3) * 0.1, t = y + h * (0.5 + (i % 7) / 14), c = Math.cos(a), s = Math.sin(a), p = [[x, t, z], [x + c * r - s * 0.1, t + 0.12, z + s * r + c * 0.1], [x + c * r * 1.7, t - 0.02, z + s * r * 1.7], [x + c * r + s * 0.1, t + 0.12, z + s * r - c * 0.1]]; b.face(p, leaf); b.face([...p].reverse(), leaf); }
  f.block(x - 0.2, z - 0.2, x + 0.2, z + 0.2);
}
// A tub chair that faces the angle a (0 looks to +z).
export function armchair(f, x, z, a = 0, paint = '#7a4fa3', y = 0) {
  const { b } = f, at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]; let p = at(0, 0.05); b.box(p[0], y + 0.08, p[1], 0.5, 0.34, 0.5, paint, { a });
  p = at(0, -0.27); b.box(p[0], y + 0.06, p[1], 0.7, 0.68, 0.13, paint, { a }); for (const s of [-0.3, 0.3]) { p = at(s, 0); b.box(p[0], y + 0.06, p[1], 0.12, 0.54, 0.5, paint, { a }); } f.block(x - 0.32, z - 0.32, x + 0.32, z + 0.32);
}
export function chair(f, x, z, a = 0, paint = '#24262a', y = 0) {
  const { b } = f, p = [x - Math.sin(a) * 0.21, z - Math.cos(a) * 0.21]; b.box(x, y + 0.42, z, 0.44, 0.06, 0.44, paint, { a }); b.box(p[0], y + 0.5, p[1], 0.42, 0.42, 0.05, paint, { a }); b.cyl(x, y, z, 0.03, 0.42, '#55585c', {}, 5);
}
export function table(f, x, z, w, d, paint = '#f0efec', y = 0) { const { b } = f; b.box(x, y + 0.7, z, w, 0.04, d, paint); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(x + s * (w / 2 - 0.08), y, z + t * (d / 2 - 0.08), 0.05, 0.7, 0.05, '#8d9196'); f.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2); }
