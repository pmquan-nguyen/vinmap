// VinUni's main building I, part 1: the double-height main hall and its gallery. Drawn after VinUni's 360 tour, which
// is for looking at only. There is no floor plan: every size and place is a guess (hall 32 x 32 m, open part
// x 7 to 25 and z 12 to 32, columns 1.4 m thick, gallery floor at 4.3 m, ceiling at 8.4 m).
// The tour shows the hall looking along its axis (here towards -z, with the glazed end at z = 0) and to one side
// (here towards -x: curtained curved wall and the reception room). What neither picture shows is marked f.maybe.
import { SEEN } from './core.js';
import { BLACK, DAY, pane, plant } from './kit.js';

const W = 32, D = 32, X0 = 7, X1 = 25, Z0 = 12; // the open, double-height part
const UP = 4.3, TOP = 8.4, LOW = 3.6; // gallery floor, hall ceiling, ceiling under the gallery
const CREAM = '#e6d9c2', CREAM2 = '#d8c8ab', PALE = '#f1ece1', RED = '#7c2b25', TIMBER = 'doorWood', EDGE = '#1d1c1e';

export const looks = { ihall: { floor: 'none', wall: PALE, ceil: 'none', h: TOP, own: true } };

// Veined stone in large tiles.
const veined = (base, clouds, vein, lines, joints, tile) => (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = clouds[i % clouds.length]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 34, 3 + r() * 14, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = vein; for (let i = 0; i < lines; i++) { g.lineWidth = 0.6 + r() * 1.6; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += r() * 80 - 25, y += r() * 70 - 35); g.stroke(); }
  g.strokeStyle = joints; g.lineWidth = 2; for (let x = 0; x < 512; x += 512 / tile) for (let y = 0; y < 512; y += 512 / tile) g.strokeRect(x, y, 512 / tile, 512 / tile);
};
export const surfaces = {
  ihallgrey: [2.4, veined('#7f7e7d', ['rgba(60,60,62,.12)', 'rgba(190,188,186,.1)'], 'rgba(205,203,200,.35)', 30, 'rgba(50,50,52,.45)', 2)],
  ihallmarble: [3.2, veined('#dcd8d3', ['rgba(150,142,136,.12)', 'rgba(255,255,255,.2)'], 'rgba(108,100,96,.5)', 70, 'rgba(140,134,128,.35)', 2)],
  ihallstone: [2, veined('#e4d7c0', ['rgba(196,178,148,.12)', 'rgba(255,246,228,.16)'], 'rgba(168,146,112,.18)', 14, 'rgba(160,140,110,.25)', 1)],
};

// A round column: base mouldings, shaft and capital turned from one outline.
function column(f, x, z, y, h) {
  const { b } = f, n = 16, R = 0.68;
  const outline = [[R + 0.34, 0], [R + 0.34, 0.2], [R + 0.22, 0.34], [R + 0.27, 0.46], [R + 0.12, 0.6], [R + 0.04, 0.7], [R, 0.82], [R * 0.92, h - 0.95], [R + 0.04, h - 0.86], [R * 0.95, h - 0.7], [R + 0.3, h - 0.28], [R + 0.36, h - 0.22], [R + 0.36, h]];
  const at = (i, [r, t]) => [x + Math.cos(i / n * 6.2832) * r, y + t, z + Math.sin(i / n * 6.2832) * r];
  for (let k = 0; k + 1 < outline.length; k++) for (let i = 0; i < n; i++) b.face([at(i + 1, outline[k]), at(i, outline[k]), at(i, outline[k + 1]), at(i + 1, outline[k + 1])], 'ihallstone');
  f.block(x - R - 0.25, z - R - 0.25, x + R + 0.25, z + R + 0.25);
}

// A run along a wall from (x0, z0), on the viewer's left, to (x1, z1). at(t, o): t metres along it, o metres out.
function along(x0, z0, x1, z1) {
  const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l;
  return { l, at: (t, y, o = 0) => [x0 + ux * t - uz * o, y, z0 + uz * t + ux * o] };
}
function quad(f, r, t0, t1, y0, y1, o, paint, opt) { f.b.face([r.at(t0, y0, o), r.at(t1, y0, o), r.at(t1, y1, o), r.at(t0, y1, o)], paint, opt); }

// The gallery's front: a cream fascia with framed panels and the dark red lattice on top. y is the gallery floor.
function fascia(f, x0, z0, x1, z1, y) {
  const r = along(x0, z0, x1, z1), n = Math.max(1, Math.round(r.l / 3)), w = r.l / n;
  quad(f, r, 0, r.l, y - 0.95, y + 0.14, 0, CREAM);
  for (const [h0, h1, o] of [[y - 0.97, y - 0.83, 0.07], [y + 0.04, y + 0.18, 0.09]]) { quad(f, r, 0, r.l, h0, h1, o, CREAM2); f.b.face([r.at(0, h1, o), r.at(r.l, h1, o), r.at(r.l, h1, 0), r.at(0, h1, 0)], CREAM); f.b.face([r.at(0, h0, 0), r.at(r.l, h0, 0), r.at(r.l, h0, o), r.at(0, h0, o)], CREAM2); }
  for (let i = 0; i < n; i++) { // the sunk panel: four strips of moulding
    const a = i * w + 0.22, c = (i + 1) * w - 0.22, lo = y - 0.66, hi = y - 0.14, s = 0.055;
    quad(f, r, a, c, lo, lo + s, 0.025, CREAM2); quad(f, r, a, c, hi - s, hi, 0.025, '#f3ead8'); quad(f, r, a, a + s, lo + s, hi - s, 0.025, CREAM2); quad(f, r, c - s, c, lo + s, hi - s, 0.025, '#f3ead8');
  }
  // Lattice: flat strips seen from both sides.
  const lo = y + 0.22, hi = y + 1.12, m = Math.max(1, Math.round(r.l / 1.5)), p = r.l / m;
  const strip = (a, c, t) => { const [t0, y0] = a, [t1, y1] = c, l = Math.hypot(t1 - t0, y1 - y0) || 1, du = -(y1 - y0) / l * t / 2, dv = (t1 - t0) / l * t / 2, q = [r.at(t0 - du, y0 - dv), r.at(t1 - du, y1 - dv), r.at(t1 + du, y1 + dv), r.at(t0 + du, y0 + dv)]; f.b.face(q, RED); f.b.face([...q].reverse(), RED); };
  for (let i = 0; i < m; i++) {
    const a = i * p, c = a + p, h = hi - lo;
    // Diagonals both ways, cut to the panel.
    for (let k = -2; k < 5; k++) for (const s of [1, -1]) {
      const from = a + k * 0.36, u0 = Math.max(a, from), u1 = Math.min(c, from + h); if (u1 - u0 < 0.08) continue;
      const v = u => s > 0 ? lo + (u - from) : hi - (u - from); strip([u0, v(u0)], [u1, v(u1)], 0.028);
    }
    const mid = (a + c) / 2; for (const t of [-0.22, 0.22]) strip([mid + t, lo], [mid + t, hi], 0.025);
    for (const v of [lo + h * 0.3, hi - h * 0.3]) strip([mid - 0.22, v], [mid + 0.22, v], 0.025);
  }
  for (let i = 0; i <= m; i++) f.b.bar(r.at(i * p, y + 0.14), r.at(i * p, y + 1.2), 0.07, RED);
  for (const [h, t] of [[y + 0.22, 0.05], [y + 1.14, 0.09]]) f.b.bar(r.at(0, h), r.at(r.l, h), t, RED);
}

// A closed double door, `w` wide, at t along a run.
function doors(f, r, t, y, w, paint, frame) {
  quad(f, r, t - w / 2 - 0.1, t + w / 2 + 0.1, y, y + 2.55, 0.02, frame); quad(f, r, t - w / 2, t - 0.015, y, y + 2.45, 0.035, paint); quad(f, r, t + 0.015, t + w / 2, y, y + 2.45, 0.035, paint);
  for (const s of [-0.12, 0.12]) f.b.bar(r.at(t + s, y + 0.95, 0.07), r.at(t + s, y + 1.3, 0.07), 0.025, '#c9ced1');
}
const exitSign = (f, r, t, y) => { quad(f, r, t - 0.24, t + 0.24, y, y + 0.2, 0.05, '#17914a', { glow: true }); quad(f, r, t - 0.1, t + 0.1, y + 0.08, y + 0.12, 0.06, '#eafff0', { glow: true }); };
// A wall from floor to ceiling with a skirting; it stops walkers.
function wall(f, x0, z0, x1, z1, y0, y1, paint = 'ihallstone') {
  const r = along(x0, z0, x1, z1); quad(f, r, 0, r.l, y0, y1, 0, paint); quad(f, r, 0, r.l, y0, y0 + 0.12, 0.015, '#8b857c');
  if (!y0) f.block(Math.min(x0, x1) - 0.08, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, Math.max(z0, z1) + 0.08);
  return r;
}

// Brown curtains behind glass in a black frame, from t0 to t1 of a run.
function curtains(f, r, t0, t1, y) {
  quad(f, r, t0 - 0.08, t1 + 0.08, y, y + 3.0, 0.02, EDGE);
  const n = Math.round((t1 - t0) / 0.17), w = (t1 - t0) / n;
  for (let i = 0; i < n; i++) { const a = t0 + i * w, o = i % 2 ? [0.12, 0.04] : [0.04, 0.12]; f.b.face([r.at(a, y + 0.05, o[0]), r.at(a + w, y + 0.05, o[1]), r.at(a + w, y + 2.95, o[1]), r.at(a, y + 2.95, o[0])], i % 2 ? '#8a6a45' : '#6f5335'); }
  for (let i = 0; i <= 3; i++) f.b.bar(r.at(t0 + (t1 - t0) * i / 3, y, 0.15), r.at(t0 + (t1 - t0) * i / 3, y + 3, 0.15), 0.05, BLACK);
  f.b.face([r.at(t0, y, 0.16), r.at(t1, y, 0.16), r.at(t1, y + 3, 0.16), r.at(t0, y + 3, 0.16)], '#bcd3dc', { glass: true });
}
// A leafy tree in a tall dark pot.
function bigPlant(f, x, z, y, h = 2.6) {
  const { b } = f; b.cyl(x, y, z, 0.22, 0.25, '#2d2a2a', {}, 10); b.cyl(x, y + 0.25, z, 0.32, 0.55, '#2d2a2a', {}, 10); b.cyl(x, y + 0.8, z, 0.05, h * 0.4, '#8b6540', {}, 6);
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4, rad = 0.12 + (i % 5) * 0.13, t = y + 1.25 + (i * 7 % 13) / 13 * (h - 1.3), c = Math.cos(a), s = Math.sin(a), p = [[x + c * rad, t, z + s * rad], [x + c * (rad + 0.14) - s * 0.09, t + 0.07, z + s * (rad + 0.14) + c * 0.09], [x + c * (rad + 0.34), t - 0.06, z + s * (rad + 0.34)], [x + c * (rad + 0.14) + s * 0.09, t + 0.07, z + s * (rad + 0.14) - c * 0.09]], paint = ['#2f6b2c', '#41853a', '#255724'][i % 3];
    b.face(p, paint); b.face([...p].reverse(), paint);
  }
  f.block(x - 0.35, z - 0.35, x + 0.35, z + 0.35);
}
const downlights = (f, x0, z0, x1, z1, y, sx, sz) => { const nx = Math.max(1, Math.round((x1 - x0) / sx)), nz = Math.max(1, Math.round((z1 - z0) / sz)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) f.b.lamp(x0 + (i + 0.5) * (x1 - x0) / nx, z0 + (j + 0.5) * (z1 - z0) / nz, y, 0.11); };

// The floor of the hall: grey stone with a white marble field edged in black. y is its height.
function paving(f, y) {
  const { b } = f, x0 = 11.4, x1 = 20.6, z0 = 17, z1 = 30.5, e = 0.24;
  b.up(0, 0, W, z0, y, 'ihallgrey'); b.up(0, z1, W, D, y, 'ihallgrey'); b.up(0, z0, x0, z1, y, 'ihallgrey'); b.up(x1, z0, W, z1, y, 'ihallgrey');
  b.up(x0, z0, x1, z0 + e, y, EDGE); b.up(x0, z1 - e, x1, z1, y, EDGE); b.up(x0, z0 + e, x0 + e, z1 - e, y, EDGE); b.up(x1 - e, z0 + e, x1, z1 - e, y, EDGE);
  b.up(x0 + e, z0 + e, x1 - e, z1 - e, y, 'ihallmarble');
}
const COLUMNS = [[11, 15.6], [21, 15.6], [11, 26], [21, 26]];

// Below the gallery. y is the ground, and `full` is false when it is only looked down on from floor 2.
function ground(f, y, full) {
  const { b } = f, h = y + LOW;
  paving(f, y);
  for (const [x, z] of COLUMNS) column(f, x, z, y, TOP);

  // Across the far side: cream walls with a white double door either side of the passage.
  let r = wall(f, 0.1, Z0 - 1, 12, Z0 - 1, y, h); // the reception room lies behind its left part
  quad(f, r, 9.9, 10.9, y + 0.12, h, 0.02, TIMBER); doors(f, r, 8.4, y, 1.6, '#f6f4ee', '#d8d2c6'); exitSign(f, r, 8.4, y + 2.68);
  r = wall(f, 20, Z0 - 1, W - 0.1, Z0 - 1, y, h); quad(f, r, 1.1, 2.1, y + 0.12, h, 0.02, TIMBER); doors(f, r, 3.6, y, 1.6, '#f6f4ee', '#d8d2c6'); exitSign(f, r, 3.6, y + 2.68);

  // The passage to the glazed end: timber and dark red door frames on both sides.
  for (const side of [wall(f, 12, Z0 - 1, 12, 0.2, y, h, PALE), wall(f, 20, 0.2, 20, Z0 - 1, y, h, PALE)]) {
    for (let t = 1; t < side.l - 1.4; t += 3.1) { quad(f, side, t - 0.5, t, y + 0.12, y + 3, 0.02, TIMBER); doors(f, side, t + 1.2, y, 1.4, '#4a2c24', RED); }
  }
  if (!full) pane(f, 12, 0.2, 20, 0.2, y + 0.05, h, { cols: 6, rows: 2, paint: DAY });
  b.down(12, 0, 20, Z0, h, 'white'); downlights(f, 12.4, 0.5, 19.6, Z0, h - 0.012, 2.4, 2.2);
  // The long white stand with flowers in the middle of the passage, behind a low rope.
  f.solid(16, y, 5.6, 2.6, 0.55, 1, '#e9e7e2'); b.cyl(16, y, 7.4, 0.22, 0.75, '#d5d2cc', {}, 10); b.cyl(16, y + 0.75, 7.4, 0.32, 0.18, '#f4f2ee', {}, 10); f.block(15.7, 7.1, 16.3, 7.7);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, rad = 0.06 + (i % 7) * 0.075, t = y + 1.0 + (6 - i % 7) * 0.05 + (i % 3) * 0.04, c = 16 + Math.cos(a) * rad, d = 7.4 + Math.sin(a) * rad, s = 0.07; b.up(c - s, d - s, c + s, d + s, t, i % 4 ? '#f7f6f0' : '#4e8a46'); }
  for (const s of [-1, 1]) { b.cyl(16 + s * 1.6, y, 6.4, 0.025, 0.95, '#c9ced1', {}, 6); b.bar([16 + s * 1.6, y + 0.9, 6.4], [16, y + 0.72, 6.4], 0.03, RED); plant(f, 16 + s * 3.4, 2.2, 1.5, y); }
  plant(f, 19.2, 9.6, 1.8, y); plant(f, 19.2, 8.4, 1.6, y);

  // Left of the hall (towards -x): a curved cream wall with two curtained openings.
  const curve = [[3.4, 30.8], [4.3, 29.2], [4.6, 27.2], [4.6, 20.6], [4.2, 19.2], [3, 18.6], [0.1, 18.4]];
  for (let i = 0; i + 1 < curve.length; i++) wall(f, ...curve[i], ...curve[i + 1], y, h);
  const c = along(...curve[2], ...curve[3]); curtains(f, c, 0.35, 2.9, y); curtains(f, c, 3.8, 6.35, y);
  bigPlant(f, 5.4, 18.4, y);

  if (full) { // the reception room beyond, seen through: white panelled walls, tall windows, desk, sofa, portrait
    r = wall(f, 0.2, 18.4, 0.2, Z0 - 1, y, h, '#f5f3ee');
    for (const t of [1.2, 3.1, 5]) pane(f, ...r.at(t - 0.55, 0, 0.02).filter((_, i) => i !== 1), ...r.at(t + 0.55, 0, 0.02).filter((_, i) => i !== 1), y + 0.9, y + 3, { cols: 2, rows: 3 });
    for (let t = 0.25; t < r.l - 0.8; t += 1.9) { for (const v of [y + 0.3, y + 0.7]) quad(f, r, t, t + 1.5, v, v + 0.035, 0.012, '#dcd8d0'); }
    quad(f, r, 6.25, 7.15, y + 1.45, y + 2.5, 0.05, '#8a6a2f'); quad(f, r, 6.35, 7.05, y + 1.55, y + 2.4, 0.06, '#4a3f38');
    // The reception desk: timber, L-shaped, with a low screen.
    f.solid(3.6, y, 14.6, 0.7, 1.05, 2.6, TIMBER); f.solid(2.8, y, 13.1, 0.9, 1.05, 0.5, TIMBER); b.box(3.6, y + 1.05, 14.6, 0.82, 0.05, 2.7, '#e9ddc8'); b.box(3.55, y + 1.1, 15.2, 0.05, 0.36, 0.55, '#15171b'); b.box(3.97, y + 0.35, 14.4, 0.03, 0.55, 0.4, '#2e6db0');
    // The white round sofa in the corner.
    f.solid(1.4, y, 16.9, 1.7, 0.42, 0.8, '#efede8'); b.box(1.4, y + 0.42, 17.25, 1.7, 0.4, 0.2, '#efede8'); plant(f, 0.9, 12, 2, y);
    b.box(6.6, y, 12.9, 0.55, LOW, 0.55, 'concrete'); f.block(6.3, 12.6, 6.9, 13.2);
    downlights(f, 0.5, Z0 - 0.6, 6.6, 18, h - 0.012, 2, 2.2);
  }
  // The right side shows in neither picture except its near end: kept plain.
  f.maybe(true, () => {
    const side = wall(f, 29, Z0 - 1, 29, D - 0.1, y, h);
    for (const t of [3, 9, 15]) { doors(f, side, t, y, 1.6, '#f6f4ee', '#d8d2c6'); quad(f, side, t + 1.6, t + 2.8, y + 0.12, h, 0.02, TIMBER); }
    downlights(f, 25.5, Z0, 28.8, D - 0.4, h - 0.012, 2.6, 2.6);
  });
  // The tall pot plant of the hall's near right corner.
  bigPlant(f, 23.6, 24.4, y, 2.9);
  // Ceilings under the galleries.
  b.down(0, 0, 12, Z0, h, 'white'); b.down(20, 0, W, Z0, h, 'white'); b.down(0, Z0, X0, D, h, 'white'); b.down(X1, Z0, W, D, h, 'white');
  downlights(f, 1, 18.6, 3, D - 0.6, h - 0.012, 2.6, 2.4); downlights(f, 4.8, Z0 + 0.3, 6.8, D - 0.4, h - 0.012, 2, 2.4); downlights(f, 0.5, Z0 - 0.9, 11.6, Z0, h - 0.012, 2.8, 1.2); downlights(f, 20.4, Z0 - 0.9, 31.5, Z0, h - 0.012, 2.8, 1.2);
}

// The gallery and everything above it. y is the gallery floor.
function upper(f, y) {
  const { b } = f, top = y - UP + TOP;
  fascia(f, X0, Z0, X1, Z0, y); // far side, seen from the hall
  fascia(f, X0, D, X0, Z0, y); fascia(f, X1, Z0, X1, D, y);
  // Walls behind the gallery: cream piers, dark doorways, timber.
  const behind = [[9, Z0 - 8, 23, Z0 - 8], [2.5, D, 2.5, Z0 - 8], [29.5, Z0 - 8, 29.5, D]];
  for (const [x0, z0, x1, z1] of behind) {
    const r = wall(f, x0, z0, x1, z1, y, top, PALE);
    for (let t = 2; t < r.l - 1; t += 4.4) f.maybe(x0 !== 9, () => { doors(f, r, t, y, 1.8, '#3f2620', RED); quad(f, r, t + 1.4, t + 2.4, y + 0.12, top, 0.02, TIMBER); });
  }
  for (const [x0, x1] of [[2.5, 9], [23, 29.5]]) f.maybe(true, () => { wall(f, x0, Z0 - 8, x1, Z0 - 8, y, top, PALE); });
  // Cream piers that carry the top, at the corners of the opening.
  for (const [x, z] of [[X0 - 0.1, Z0 - 0.1], [X1 + 0.1, Z0 - 0.1]]) { b.box(x, y, z, 0.8, top - y, 0.8, 'ihallstone'); f.block(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
  // The entrance side is behind the camera in both pictures: a plain guess, tall windows over glass doors.
  f.maybe(true, () => {
    const g = y - UP, end = wall(f, W - 0.1, D - 0.08, 0.1, D - 0.08, g, top);
    for (const t of [10.9, 15.9, 20.9]) { pane(f, W - 0.1 - (t - 1.5), D - 0.1, W - 0.1 - (t + 1.5), D - 0.1, g + 0.05, g + 3, { cols: 2, rows: 1, paint: DAY }); pane(f, W - 0.1 - (t - 1.2), D - 0.1, W - 0.1 - (t + 1.2), D - 0.1, g + 4.8, g + 7.4, { cols: 2, rows: 3, paint: DAY }); }
    quad(f, end, 0, end.l, g + UP - 0.2, g + UP, 0.02, CREAM2);
  });
  // The brown timber ceiling with its downlights, round air vents as dark strips.
  b.down(0, 0, W, D, top, 'wood', { tint: '#c9a07a' }); downlights(f, 1.5, 4.5, 30.5, D - 0.5, top - 0.012, 3.2, 3);
  for (const x of [9.6, 16, 22.4]) b.down(x - 0.7, 19.9, x + 0.7, 20.2, top - 0.008, '#d9d7d2');
}

// Keeps walkers on the gallery: the open part, and what lies behind its walls.
function edges(f) {
  f.block(X0, Z0, X1, D);
  f.block(0, 0, W, Z0 - 8); f.block(0, 0, 2.5, D); f.block(29.5, 0, W, D);
}

const about = (n) => [['', 'ihall', 0, 0, W, D, n, SEEN]];
export const floor1 = {
  rooms: about('Sảnh chính'), looks, surfaces,
  sights: [['Sảnh chính Tòa I', 1, 16, 29, 16, 10], ['Lễ tân', 1, 9, 22, 1, 14]],
  detail: f => { ground(f, 0, true); upper(f, UP); },
};
export const floor2 = {
  rooms: about('Hành lang tầng 2'), looks, surfaces,
  sights: [['Ban công tầng 2', 2, 16, 10.6, 16, 30]],
  detail: f => {
    const { b } = f;
    ground(f, -UP, false); upper(f, 0);
    // The gallery floor round the opening.
    b.up(2.5, Z0 - 8, 29.5, Z0, 0, 'ihallgrey'); b.up(2.5, Z0, X0, D, 0, 'ihallgrey'); b.up(X1, Z0, 29.5, D, 0, 'ihallgrey');
    edges(f);
  },
};
