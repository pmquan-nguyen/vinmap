// Tòa G: room G104 and the laboratories. Desks in G104 are 1.6 x 0.6 m; where the rooms lie, the ceiling and the
// sizes of the anatomy and chemistry rooms are guesses. G104 is turned so that the windows lie as in its picture:
// screen at x = 0, doors in the wall z = 13.5.
import { SEEN } from './core.js';
import { pane } from './kit.js';

const H = 3.1, BLACK = '#1b1c1f', WHITE = '#f4f3f0', METAL = '#c9ced1', STOOL = '#222327', OAK = '#d9a657', BROWN = '#5e4636', MUSTARD = '#d8a93a', BLUE = '#1c63c4', FABRIC = '#c9c3ba', IVORY = '#e8dfc4';

// A chair on a light frame, facing the angle a (0 looks to +z). About 40 triangles.
function seat(f, x, z, a, cloth, back) {
  const { b } = f, s = Math.sin(a), k = Math.cos(a), P = (u, y, v) => [x + u * k + v * s, y, z - u * s + v * k];
  b.face([P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22), P(0.23, 0.47, -0.2), P(-0.23, 0.47, -0.2)], cloth);
  b.face([P(0.23, 0.42, 0.22), P(-0.23, 0.42, 0.22), P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22)], cloth);
  const q = [P(-0.21, 0.6, -0.22), P(0.21, 0.6, -0.22), P(0.21, 0.94, -0.27), P(-0.21, 0.94, -0.27)];
  b.face(q, back); b.face([...q].reverse(), back);
  for (const u of [-0.2, 0.2]) { b.bar(P(u, 0, 0.22), P(u, 0.45, -0.12), 0.028, METAL); b.bar(P(u, 0, -0.24), P(u, 0.62, -0.22), 0.028, METAL); }
}
// A black lab stool: round seat, small back, foot ring and five-star foot. 42 triangles.
function stool(f, x, z, a, y = 0.62) {
  const { b } = f, at = (t, r, h) => [x + Math.cos(t) * r, h, z + Math.sin(t) * r], s = Math.sin(a), k = Math.cos(a), P = (u, h, v) => [x + u * k + v * s, h, z - u * s + v * k];
  b.face(Array.from({ length: 8 }, (_, i) => at(-i * 0.7854, 0.2, y)), STOOL);
  const q = [P(-0.16, y + 0.14, -0.2), P(0.16, y + 0.14, -0.2), P(0.16, y + 0.42, -0.23), P(-0.16, y + 0.42, -0.23)];
  b.face(q, STOOL); b.face([...q].reverse(), STOOL);
  b.bar([x, 0.05, z], [x, y, z], 0.05, STOOL);
  for (let i = 0; i < 6; i++) { const t = -i * 1.0472, u = t - 1.0472; b.face([at(t, 0.22, 0.24), at(u, 0.22, 0.24), at(u, 0.18, 0.24), at(t, 0.18, 0.24)], METAL); }
  for (let i = 0; i < 5; i++) { const t = i * 1.2566; b.face([at(t - 1.57, 0.03, 0.05), at(t, 0.3, 0.04), at(t + 1.57, 0.03, 0.05), [x, 0.06, z]].reverse(), STOOL); }
}
function lights(f, x0, z0, nx, nz, dx = 2.4, dz = 2.4) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * dx, z = z0 + j * dz; f.b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, H - 0.012, '#ffffff', { glow: true }); } }
function vents(f, list) { for (const [x, z] of list) { f.b.down(x - 0.45, z - 0.3, x + 0.45, z + 0.3, H - 0.014, '#8d9094'); for (const d of [-0.15, 0, 0.15]) f.b.down(x - 0.42, z + d - 0.025, x + 0.42, z + d + 0.025, H - 0.016, '#c4c6c8'); } }
function column(f, x, z) { f.solid(x, 0, z, 0.7, H, 0.7, WHITE); f.b.box(x, 0, z, 0.74, 0.12, 0.74, '#8b8d90'); }
// Flat things on the four walls of a room. w: 'n' is z = at seen from +z, 's' from -z, 'w' is x = at seen from +x, 'e' from -x.
function flat(f, w, at, p, q, y0, y1, paint, o) {
  const b = f.b;
  if (w === 'n') b.side(p, at, q, at, y0, y1, paint, o); else if (w === 's') b.side(q, at, p, at, y0, y1, paint, o);
  else if (w === 'e') b.side(at, p, at, q, y0, y1, paint, o); else b.side(at, q, at, p, y0, y1, paint, o);
}
// Fabric panels with white joints.
function panels(f, w, at, p, q, y0, y1, paint = FABRIC) {
  const n = Math.max(1, Math.round((q - p) / 1.2)), d = (q - p) / n; flat(f, w, at, p, q, y0, y1, '#f4f3f0');
  const front = at + (w === 'n' || w === 'w' ? 0.006 : -0.006);
  for (let i = 0; i < n; i++) flat(f, w, front, p + i * d + 0.025, p + (i + 1) * d - 0.025, y0 + 0.03, y1 - 0.03, paint);
}

function g104(f) {
  const { b } = f;
  // Oak up to 1 m, brown above, with mustard panels of different heights.
  for (const [w, at, p, q] of [['n', 0.095, 0.09, 25.91], ['w', 0.095, 0.09, 13.41], ['e', 25.905, 0.09, 1.2], ['e', 25.905, 2.8, 13.41], ['s', 13.405, 0.09, 11.2], ['s', 13.405, 13, 21.2], ['s', 13.405, 23, 25.91]]) {
    flat(f, w, at, p, q, 0.1, 1.0, OAK); flat(f, w, at, p, q, 1.0, H, BROWN); flat(f, w, at + (w === 'n' || w === 'w' ? 0.004 : -0.004), p, q, 0.97, 1.05, '#e6bd73');
  }
  for (const [x, w, y0, y1] of [[1.2, 0.9, 1.05, 2.4], [4.9, 1.2, 2.0, 3.1], [8.3, 0.8, 1.05, 3.1], [13.6, 1.1, 1.05, 2.1], [18.1, 0.9, 1.8, 3.1], [24.3, 1.0, 1.05, 2.7]]) flat(f, 'n', 0.102, x, x + w, y0, y1, MUSTARD);
  flat(f, 's', 13.398, 7, 8.2, 1.05, 2.5, MUSTARD); flat(f, 's', 13.398, 17, 18, 1.8, 3.1, MUSTARD);
  for (const x of [3, 6.8, 10.8, 15.8, 21.5]) pane(f, x, 0.11, x + 0.9, 0.11, 1.15, 2.45, { cols: 2, rows: 1, bar: 0.07 });
  // Projection screen, with the white board under and beside it.
  flat(f, 'w', 0.11, 2.6, 10.4, 0.85, 2.0, '#fbfbf9'); flat(f, 'w', 0.125, 4.6, 7.8, 0.95, 2.85, BLACK); flat(f, 'w', 0.135, 4.65, 7.75, 1.0, 2.8, '#eef2f8', { glow: true });
  column(f, 20.2, 10); column(f, 10.3, 10);
  // Two screens on black poles.
  for (const z of [3.8, 7.6]) { b.bar([9.4, 2.5, z], [9.4, H, z], 0.06, BLACK); b.box(9.4, 1.95, z, 0.06, 0.6, 1.0, BLACK); flat(f, 'e', 9.36, z - 0.47, z + 0.47, 1.98, 2.52, BLUE, { glow: true }); flat(f, 'w', 9.44, z - 0.47, z + 0.47, 1.98, 2.52, BLUE, { glow: true }); }
  // Ten rows of desks facing the screen, two chairs a desk.
  for (const x of [21.8, 20.2, 18.6, 17, 15.4, 13.8, 10.3, 8.7, 7.1, 5.5]) for (const z0 of [1.6, 6.4]) {
    for (const z of [z0 + 0.8, z0 + 2.4]) {
      b.box(x, 0.72, z, 0.6, 0.035, 1.58, '#fbfbfa');
      for (const d of [-0.66, 0.66]) { b.bar([x, 0.05, z + d], [x, 0.72, z + d], 0.045, METAL); b.bar([x - 0.26, 0.05, z + d], [x + 0.26, 0.05, z + d], 0.045, METAL); }
      for (const d of [-0.4, 0.4]) seat(f, x + 0.5, z + d, -Math.PI / 2, '#22356f', BLACK);
    }
    f.block(x - 0.3, z0, x + 0.72, z0 + 3.2);
  }
  // Spare chairs with yellow seats by the window wall.
  for (let i = 0; i < 12; i++) seat(f, 12.5 + i * 0.55, 0.55, 0, MUSTARD, '#3b3c40');
  f.block(12.2, 0.1, 18.9, 0.85);
  b.up(0.1, 9.9, 25.9, 11.3, 0.006, '#ddd0b4');
  lights(f, 1.4, 1.55, 11, 5); vents(f, [[5, 2.75], [14.6, 7.55], [21.8, 2.75], [9.8, 11]]);
}
function computers(f) {
  const { b } = f;
  for (const z of [20, 24.9]) for (const x of [2.8, 7.6, 12.4, 17.2]) {
    b.box(x, 0.86, z, 3.6, 0.04, 1.5, '#d5d7d6');
    for (const d of [-1.77, 1.77]) b.box(x + d, 0, z, 0.06, 0.86, 1.45, '#dcddda');
    b.box(x, 0.12, z, 3.0, 0.7, 0.45, '#3f57b8');
    b.box(x, 0.9, z, 0.45, 0.65, 0.45, '#dfe0dd'); b.box(x, 1.55, z, 0.46, 0.2, 0.46, '#fbfbfa');
    for (const s of [-1, 1]) for (const d of [-0.6, 0.6]) {
      const v = z + s * 0.14; b.bar([x + Math.sign(d) * 0.22, 1.3, v], [x + d, 1.18, v], 0.035, METAL);
      b.box(x + d, 1.0, v, 0.56, 0.35, 0.035, BLACK); flat(f, s > 0 ? 'n' : 's', v + s * 0.02, x + d - 0.26, x + d + 0.26, 1.02, 1.33, BLUE, { glow: true });
      b.up(x + d - 0.22, z + s * 0.45 - 0.08, x + d + 0.22, z + s * 0.45 + 0.08, 0.905, '#2a2b2e');
      stool(f, x + d * 1.4, z + s * 1.0, s > 0 ? Math.PI : 0);
    }
    f.block(x - 1.8, z - 0.75, x + 1.8, z + 0.75);
  }
  panels(f, 'w', 0.095, 16.6, 28.4, 0.1, H); panels(f, 'e', 19.905, 16.6, 28.4, 0.1, H);
  f.maybe(true, () => panels(f, 's', 28.405, 0.1, 19.9, 0.1, H));
  b.box(0.35, 0.08, 25.5, 0.5, 0.8, 4.5, '#3f57b8'); b.box(0.36, 0.88, 25.5, 0.55, 0.05, 4.6, '#d5d7d6'); f.block(0.1, 23.2, 0.65, 27.8);
  // Thin grey frames on the glass, two grey piers and the tilted screens on them.
  for (let i = 0; i <= 15; i++) b.bar([i * 1.18 + 0.1, i * 1.18 > 16.5 && i * 1.18 < 19 ? 2.25 : 0, 16.5], [i * 1.18 + 0.1, H, 16.5], 0.04, '#9a9e9f');
  for (const y of [1.0, 2.25]) b.bar([0.1, y, 16.5], [17.7, y, 16.5], 0.04, '#9a9e9f');
  for (const x of [5, 13]) {
    f.solid(x, 0, 16.78, 0.5, H, 0.4, '#d6d3cc');
    const q = [[x - 0.75, 2.05, 17.05], [x + 0.75, 2.05, 17.05], [x + 0.75, 2.9, 17.3], [x - 0.75, 2.9, 17.3]];
    b.face(q, BLUE, { glow: true }); b.face([...q].reverse(), BLACK);
  }
  lights(f, 1.6, 17.8, 8, 5); vents(f, [[4, 22.6], [13.6, 22.6]]);
}
function skeleton(f, x, z, y) {
  const { b } = f, bar = (p, q, t = 0.03) => b.bar([x + p[0], y + p[1], z], [x + q[0], y + q[1], z], t, IVORY);
  bar([0, 0.55], [0, 1.15], 0.04); b.box(x, y + 1.17, z, 0.15, 0.19, 0.16, IVORY); bar([-0.17, 1.08], [0.17, 1.08]);
  for (const h of [1.0, 0.92, 0.84]) bar([-0.13, h], [0.13, h]);
  bar([-0.11, 0.58], [0.11, 0.58], 0.07);
  for (const s of [-1, 1]) { bar([s * 0.17, 1.08], [s * 0.23, 0.55]); bar([s * 0.08, 0.56], [s * 0.1, 0]); }
  b.bar([x, y - 0.55, z], [x, y + 0.5, z], 0.03, METAL); b.box(x, 0, z, 0.4, 0.05, 0.4, BLACK); f.block(x - 0.2, z - 0.2, x + 0.2, z + 0.2);
}
function anatomy(f) {
  const { b } = f;
  for (const x of [24.9, 31.4, 37.9]) for (const z of [20, 24.8]) {
    b.box(x, 0.86, z, 2.4, 0.04, 1.2, '#fbfbfa');
    for (const u of [-1.1, 1.1]) for (const v of [-0.5, 0.5]) b.cyl(x + u, 0, z + v, 0.035, 0.86, METAL, {}, 6);
    for (const s of [-1, 1]) for (const d of [-0.75, 0, 0.75]) stool(f, x + d, z + s * 0.85, s > 0 ? Math.PI : 0, 0.55);
    f.block(x - 1.2, z - 0.6, x + 1.2, z + 0.6);
    b.box(x - 0.5, 0.9, z, 0.22, 0.1, 0.16, '#b4483c'); b.box(x + 0.6, 0.9, z + 0.1, 0.18, 0.08, 0.18, '#c99a45');
  }
  // Low partitions with drawers between the groups.
  for (const x of [28.15, 34.65]) {
    f.solid(x, 0, 23, 0.6, 0.85, 7.2, '#4a5063'); b.box(x, 0.85, 23, 0.66, 0.04, 7.3, '#fbfbfa'); b.box(x, 0.89, 23, 0.14, 0.21, 7.2, '#d5d6d4');
    for (let z = 20.6; z < 26; z += 1.2) for (const s of [-1, 1]) flat(f, s > 0 ? 'w' : 'e', x + s * 0.305, z, z + 0.03, 0.08, 0.8, '#d5d6d4');
    b.box(x - 0.22, 0.89, 21.3, 0.14, 0.12, 0.2, '#b4483c'); b.box(x + 0.22, 0.89, 24.6, 0.12, 0.14, 0.14, IVORY);
  }
  column(f, 34.65, 18.9); skeleton(f, 33.4, 19, 0.55);
  // The window wall: grey panels, small windows and three screens on poles.
  panels(f, 's', 28.405, 21.1, 41.9, 1.0, H, '#c2c3c4');
  for (const x of [23, 27.4, 29.4, 33.9, 35.9, 40.4]) pane(f, x + 0.8, 28.38, x, 28.38, 1.1, 2.2, { cols: 2, rows: 1, bar: 0.07 });
  for (const x of [25.2, 31.6, 38.2]) { b.bar([x, 2.6, 27.9], [x, H, 27.9], 0.05, BLACK); b.box(x, 1.75, 27.9, 1.45, 0.87, 0.06, BLACK); flat(f, 's', 27.86, x - 0.69, x + 0.69, 1.79, 2.58, BLUE, { glow: true }); }
  f.solid(31.5, 0, 28.1, 20.6, 0.85, 0.55, '#4a5063'); b.box(31.5, 0.85, 28.1, 20.7, 0.05, 0.6, '#e9eae8');
  // The back counter with a torso model.
  f.solid(41.6, 0, 22.5, 0.6, 0.85, 7, '#4a5063'); b.box(41.6, 0.85, 22.5, 0.65, 0.05, 7.1, '#e9eae8');
  b.box(41.6, 0.9, 21, 0.24, 0.55, 0.36, '#d9b48c'); b.box(41.47, 1.18, 20.93, 0.03, 0.2, 0.18, '#b4332c'); b.box(41.47, 0.98, 21.05, 0.03, 0.2, 0.22, '#c2842f'); b.box(41.6, 1.45, 21, 0.18, 0.2, 0.18, '#d9b48c');
  panels(f, 'e', 41.905, 16.6, 28.4, 1.0, H, '#c2c3c4');
  lights(f, 22.6, 17.8, 9, 5); vents(f, [[28.6, 22.6], [38.2, 22.6]]);
}
function chemistry(f) {
  const { b } = f, DARK = '#6a6d74';
  for (const z of [4, 9.4]) {
    b.box(32, 0.86, z, 8, 0.04, 1.5, '#a9adb1');
    for (const x of [28.2, 30.1, 32, 33.9, 35.8]) b.box(x, 0, z, 0.4, 0.86, 1.3, DARK);
    for (const x of [28.2, 30.1, 32, 33.9, 35.8]) for (const s of [-1, 1]) flat(f, s > 0 ? 'n' : 's', z + s * 0.655, x - 0.18, x + 0.18, 0.64, 0.67, METAL);
    // The open shelf along the middle, with bottles.
    for (let i = 0; i <= 4; i++) b.box(29 + i * 1.5, 0.9, z, 0.07, 0.85, 0.3, '#4c4f55');
    for (const y of [1.35, 1.7]) b.box(32, y, z, 6.1, 0.03, 0.32, '#8b8f94');
    for (let i = 0; i < 10; i++) { const x = 29.3 + i * 0.58, y = i % 3 ? 1.38 : 1.73, paint = ['#f2f2ee', '#b97a2a', '#f2f2ee'][i % 3]; b.box(x, y, z, 0.11, 0.17, 0.11, paint); b.box(x, y + 0.17, z, 0.06, 0.04, 0.06, '#2457b0'); }
    b.box(29.6, 0.9, z + 0.45, 0.7, 0.42, 0.4, '#8c9095'); flat(f, 'n', z + 0.655, 29.7, 29.9, 0.98, 1.18, '#55585d');
    for (const x of [32.4, 34.3]) { b.box(x, 0.9, z + 0.45, 0.28, 0.09, 0.34, '#eef0f0'); b.cyl(x, 0.99, z + 0.43, 0.08, 0.02, METAL, {}, 8); }
    for (const s of [-1, 1]) for (const x of [29.1, 31, 32.95, 34.9]) stool(f, x, z + s * 1.0, s > 0 ? Math.PI : 0);
    f.block(28, z - 0.75, 36, z + 0.75);
  }
  // A sink in the far corner.
  f.solid(36.55, 0, 1.3, 0.7, 0.88, 1.8, '#a9adb1'); b.up(36.3, 0.9, 36.8, 1.6, 0.882, '#55585d'); b.bar([36.8, 0.88, 1.25], [36.8, 1.2, 1.25], 0.035, METAL); b.bar([36.8, 1.2, 1.25], [36.55, 1.2, 1.25], 0.035, METAL);
  panels(f, 'e', 36.905, 0.1, 13.4, 1.15, H); panels(f, 'n', 0.095, 27.1, 36.9, 1.15, H); panels(f, 'w', 27.095, 0.1, 13.4, 1.15, H);
  for (const [p, q] of [[3.2, 4.8], [7, 9.4]]) { flat(f, 'e', 36.875, p - 0.04, q + 0.04, 1.91, 2.89, BLACK); flat(f, 'e', 36.865, p, q, 1.95, 2.85, '#eef2f8', { glow: true }); }
  lights(f, 28.4, 1.55, 4, 5); vents(f, [[29.6, 6.75], [34.4, 11.2]]);
}

const look = (floor, wall) => ({ floor, wall, ceil: 'tiles', h: H, bare: true });
const looks = { gmulti: look('#b9c3cb', '#e4dccb'), gcorr: look('#cfd2d3', '#f3f2ee'), gcomp: look('#e3e6e8', '#e9e8e4'), ganat: look('#cccdcb', '#f1f1ee'), gchem: look('#b4b1b0', '#eeede9') };
export const floor1 = {
  looks,
  rooms: [
    ['G104', 'gmulti', 0, 0, 26, 13.5, 'Phòng đa năng', SEEN], ['', 'gchem', 27, 0, 37, 13.5, 'Phòng thí nghiệm hóa', SEEN],
    ['', 'gcorr', 0, 13.5, 42, 16.5, 'Hành lang'],
    ['', 'gcomp', 0, 16.5, 20, 28.5, 'SuperLab, khu máy tính', SEEN], ['', 'ganat', 21, 16.5, 42, 28.5, 'Phòng giải phẫu', SEEN],
  ],
  walls: [
    [0, 0, 26, 0], [0, 0, 0, 13.5], [26, 0, 26, 13.5, [[2, 1.6, 'out']]],
    [0, 13.5, 26, 13.5, [[12.1, 1.8, 'wood'], [22.1, 1.8, 'wood']]], [26, 13.5, 27, 13.5],
    [27, 0, 37, 0], [27, 0, 27, 13.5], [37, 0, 37, 13.5], [27, 13.5, 37, 13.5, [[28.5, 1.1, 'slit']]], [37, 13.5, 42, 13.5],
    [0, 13.5, 0, 16.5], [42, 13.5, 42, 16.5],
    [0, 16.5, 20, 16.5, [[18.5, 1.5, 'frameless']], 'thin'], [20, 16.5, 21, 16.5], [21, 16.5, 42, 16.5, [[22.6, 1.6, 'wood']]],
    [0, 16.5, 0, 28.5], [20, 16.5, 20, 28.5], [21, 16.5, 21, 28.5], [42, 16.5, 42, 28.5], [0, 28.5, 20, 28.5], [21, 28.5, 42, 28.5],
  ],
  sights: [['Phòng đa năng G104', 1, 24.5, 12, 6, 4], ['SuperLab', 1, 19, 27.4, 6, 19], ['Phòng giải phẫu', 1, 40.6, 17.6, 28, 26], ['Phòng thí nghiệm hóa', 1, 27.8, 6.9, 37, 5.5]],
  detail(f) { g104(f); computers(f); anatomy(f); chemistry(f); f.maybe(true, () => { lights(f, 2.4, 15, 16, 1); }); },
};
