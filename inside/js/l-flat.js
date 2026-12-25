// Typical VinUni classrooms: the open study area, the multipurpose room and team-based classroom 1, drawn after
// VinUni's 360 tour, which is for looking at only. The tour does not say which building they are in. There is no
// plan: every size and place is a guess (rooms 10 x 10 m, study area 25 x 9 m, ceiling 3.2 m).
import { SEEN } from './core.js';
import { plant } from './kit.js';

const H = 3.2, BLACK = '#1b1c1f', WHITE = '#f4f3f0', TOP = '#ecebe8', METAL = '#c9ced1', TIMBER = '#c99d69', PALE = '#e6d3b6', NAVY = '#222a4d', ORANGE = '#d98a2b', SKY = '#dfe8ec';

// A mesh chair on a light frame, facing the angle a (0 looks to +z). About 40 triangles.
function seat(f, x, z, a, cloth = '#222327', back = cloth) {
  const { b } = f, s = Math.sin(a), k = Math.cos(a), P = (u, y, v) => [x + u * k + v * s, y, z - u * s + v * k];
  b.face([P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22), P(0.23, 0.47, -0.2), P(-0.23, 0.47, -0.2)], cloth);
  b.face([P(0.23, 0.42, 0.22), P(-0.23, 0.42, 0.22), P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22)], cloth);
  const q = [P(-0.21, 0.6, -0.22), P(0.21, 0.6, -0.22), P(0.21, 0.94, -0.27), P(-0.21, 0.94, -0.27)];
  b.face(q, back); b.face([...q].reverse(), back);
  for (const u of [-0.2, 0.2]) { b.bar(P(u, 0, 0.22), P(u, 0.45, -0.12), 0.028, METAL); b.bar(P(u, 0, -0.24), P(u, 0.62, -0.22), 0.028, METAL); }
}
// A white folding table with a black skirt on the side the students sit behind it.
function desk(f, x, z, w) {
  const { b } = f; b.box(x, 0.72, z, w, 0.035, 0.6, TOP); b.side(x - w / 2 + 0.1, z - 0.2, x + w / 2 - 0.1, z - 0.2, 0.32, 0.68, '#1f2023'); b.side(x + w / 2 - 0.1, z - 0.2, x - w / 2 + 0.1, z - 0.2, 0.32, 0.68, '#1f2023');
  for (const s of [-1, 1]) { const u = x + s * (w / 2 - 0.16); b.bar([u, 0, z - 0.2], [u, 0.72, z - 0.2], 0.05, WHITE); b.bar([u, 0.05, z - 0.28], [u, 0.05, z + 0.28], 0.05, WHITE); }
  f.block(x - w / 2, z - 0.3, x + w / 2, z + 0.3);
}
// A round team table with six chairs about it.
function team(f, x, z) {
  const { b } = f; b.cyl(x, 0.71, z, 0.75, 0.04, TOP, {}, 16); b.cyl(x, 0, z, 0.06, 0.71, METAL, {}, 6); b.cyl(x, 0, z, 0.36, 0.04, METAL, {}, 8);
  for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + 0.3; seat(f, x + Math.cos(t) * 0.95, z + Math.sin(t) * 0.95, Math.atan2(-Math.cos(t), -Math.sin(t))); }
  f.block(x - 0.7, z - 0.7, x + 0.7, z + 0.7);
}
function lights(f, x0, z0, nx, nz, dx, dz) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * dx, z = z0 + j * dz; f.b.down(x - 0.6, z - 0.3, x + 0.6, z + 0.3, H - 0.012, '#ffffff', { glow: true }); } }
function vents(f, list) { for (const [x, z] of list) { f.b.down(x - 0.45, z - 0.3, x + 0.45, z + 0.3, H - 0.014, '#8d9094'); for (const d of [-0.15, 0, 0.15]) f.b.down(x - 0.42, z + d - 0.025, x + 0.42, z + d + 0.025, H - 0.016, '#c4c6c8'); } }
function fan(f, x, z) {
  const { b } = f, y = H - 0.3; b.cyl(x, y, z, 0.05, 0.3, WHITE, {}, 6); b.cyl(x, y - 0.12, z, 0.13, 0.12, WHITE, {}, 8);
  for (let i = 0; i < 3; i++) { const t = i * 2.094 + x; b.bar([x, y - 0.06, z], [x + Math.cos(t) * 0.55, y - 0.06, z + Math.sin(t) * 0.55], 0.12, '#e9eaea', { tall: 0.012 }); }
}
// A tall window with a round head on the wall x = X, seen from +x (s = 1).
function arch(f, X, z, w = 1.7) {
  const { b } = f, x = X + 0.095, r = w / 2, y0 = 0.45, y1 = 2.2, n = 6, pts = [[x, y0, z + r], [x, y0, z - r]];
  for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; pts.push([x, y1 + Math.sin(t) * r, z - Math.cos(t) * r]); }
  b.face(pts, SKY, { glow: true });
  const u = x + 0.015; for (let i = 1; i < pts.length; i++) b.bar([u, pts[i][1], pts[i][2]], [u, pts[(i + 1) % pts.length][1], pts[(i + 1) % pts.length][2]], 0.07, BLACK); b.bar([u, y0, z - r], [u, y0, z + r], 0.07, BLACK);
  for (const y of [1.15, y1]) b.bar([u, y, z - r], [u, y, z + r], 0.05, BLACK); b.bar([u, y0, z], [u, y1 + r, z], 0.05, BLACK);
}
// The teaching wall at z = 0: timber, pale panels above, a long whiteboard with a steel tray, a lectern.
function front(f, x0) {
  const { b } = f, a = x0 + 0.9, c = x0 + 9.1, z = 0.09;
  b.side(a, z, c, z, 0, H - 0.1, TIMBER);
  for (let i = 0; i < 10; i++) { const p = a + 0.5 + i * 0.72; b.side(p, z + 0.004, p + 0.7, z + 0.004, 2.2, 3.0, PALE); }
  b.side(a + 0.45, z + 0.01, c - 0.45, z + 0.01, 0.95, 2.18, '#fbfbf9'); b.box((a + c) / 2, 0.88, z + 0.05, c - a - 0.9, 0.07, 0.09, METAL); b.box((a + c) / 2, 2.0, z + 0.02, c - a - 0.9, 0.012, 0.012, METAL);
  f.solid(x0 + 0.85, 0, 1.0, 0.75, 0.9, 0.55, TIMBER); b.face([[x0 + 0.5, 1.12, 0.78], [x0 + 0.5, 0.92, 1.24], [x0 + 1.2, 0.92, 1.24], [x0 + 1.2, 1.12, 0.78]], PALE); b.box(x0 + 0.85, 0.9, 0.78, 0.7, 0.2, 0.06, TIMBER);
  for (const s of [-1, 1]) fan(f, x0 + 5 + s * 2.2, 1.6);
}
// The timber cupboard wall with a clock that stands in the middle of the glass back wall, facing into the room.
function cupboard(f, x0) {
  const { b } = f, a = x0 + 3, c = x0 + 7, z = 9.45;
  f.solid((a + c) / 2, 0, (z + 10.08) / 2, c - a, H, 10.08 - z, TIMBER);
  for (let i = 1; i < 6; i++) { const u = a + i * (c - a) / 6; b.side(u + 0.008, z - 0.004, u - 0.008, z - 0.004, 0.05, 2.3, '#8a6840'); }
  for (const y of [1.2, 2.3]) b.side(c, z - 0.005, a, z - 0.005, y, y + 0.016, '#8a6840');
  const m = (a + c) / 2, y = 2.7, ring = (r, d, paint) => b.face(Array.from({ length: 14 }, (_, i) => { const t = -i / 14 * 6.2832; return [m + Math.cos(t) * r, y + Math.sin(t) * r, z - d]; }), paint);
  ring(0.21, 0.012, METAL); ring(0.18, 0.016, '#ffffff'); b.bar([m, y, z - 0.02], [m + 0.08, y + 0.07, z - 0.02], 0.014, BLACK); b.bar([m, y, z - 0.02], [m - 0.13, y + 0.04, z - 0.02], 0.009, BLACK);
}
function exit(f, x, z) { f.plate([x, z], false, -1, 2.55, 0.44, 0.2, (g, a, c) => { g.fillStyle = '#12813f'; g.fillRect(0, 0, a, c); g.fillStyle = '#eafff0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px sans-serif'; g.fillText('EXIT', a / 2, 40); g.font = '700 30px sans-serif'; g.fillText('LỐI THOÁT', a / 2, 94); }); }

function multipurpose(f) {
  const { b } = f;
  front(f, 0); cupboard(f, 0); for (const z of [2.2, 4.4, 6.6]) arch(f, 0, z);
  for (const z of [3.1, 4.9, 6.7, 8.4]) for (const cx of [2.45, 7.0]) { for (const s of [-0.76, 0.76]) desk(f, cx + s, z, 1.5); for (const s of [-0.95, 0, 0.95]) seat(f, cx + s, z + 0.52, Math.PI, NAVY); }
  // The narrow timber column with a small whiteboard beside the cupboard.
  f.solid(8.1, 0, 9.83, 1.1, H, 0.3, TIMBER); b.side(8.6, 9.672, 7.6, 9.672, 0.95, 2.35, '#fbfbf9');
  lights(f, 2.2, 2.0, 3, 3, 2.8, 2.8); vents(f, [[3.6, 3.4], [6.4, 6.2]]); exit(f, 9.9, 3.2);
}
function teamroom(f) {
  const { b } = f, x0 = 12.5;
  front(f, x0); cupboard(f, x0); for (const z of [2.2, 4.4, 6.6]) arch(f, x0, z);
  for (const z of [2.9, 5.4, 7.9]) for (const x of [x0 + 2.55, x0 + 7.1]) team(f, x, z);
  // The television on the white wall past the door.
  b.box(x0 + 9.86, 1.15, 8.1, 0.06, 0.95, 1.65, '#111317');
  lights(f, x0 + 2.2, 2.0, 3, 3, 2.8, 2.8); vents(f, [[x0 + 3.6, 3.4], [x0 + 6.4, 3.4], [x0 + 5, 7.6]]); exit(f, x0 + 9.9, 3.2);
}
function common(f) {
  const { b } = f;
  for (const z of [12.4, 16.2]) arch(f, 0, z, 2);
  // Round white tables with blue-backed, orange-seated chairs.
  for (const [x, z] of [[3.2, 13.2], [5.4, 16.6], [9, 14.4]]) {
    b.cyl(x, 0.72, z, 0.55, 0.035, '#fbfbfa', {}, 16); b.cyl(x, 0, z, 0.04, 0.72, METAL, {}, 6); b.cyl(x, 0, z, 0.3, 0.035, METAL, {}, 8); f.block(x - 0.5, z - 0.5, x + 0.5, z + 0.5);
    for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.6; seat(f, x + Math.cos(t) * 0.78, z + Math.sin(t) * 0.78, Math.atan2(-Math.cos(t), -Math.sin(t)), ORANGE, NAVY); }
  }
  // Right wall: notices, the red fire cabinet and white double doors.
  const X = 25 - 0.095;
  for (const [z, w, y, h] of [[11.0, 0.55, 1.35, 0.8], [11.8, 0.35, 1.3, 0.6]]) { b.side(X, z, X, z + w, y, y + h, '#f8f8f6'); b.side(X - 0.004, z + 0.03, X - 0.004, z + w - 0.03, y + h - 0.16, y + h - 0.03, '#2c4277'); }
  b.box(X - 0.05, 0.15, 13.2, 0.14, 1.1, 0.65, '#b7262a'); b.side(X - 0.125, 13.0, X - 0.125, 13.4, 0.45, 1.1, '#e7ecee'); b.box(X - 0.02, 1.4, 13.2, 0.04, 0.16, 0.4, '#b7262a');
  b.side(X, 14.6, X, 16.6, 0, 2.3, '#c9cbcc'); for (const [p, q] of [[14.66, 15.58], [15.62, 16.54]]) b.side(X - 0.008, p, X - 0.008, q, 0.02, 2.24, '#f2f2f0'); for (const z of [15.48, 15.72]) b.bar([X - 0.05, 0.95, z], [X - 0.05, 1.3, z], 0.025, METAL);
  plant(f, 23.6, 17.6, 1.5);
  for (const [x, z] of [[18.5, 13], [15, 15.5]]) b.box(x, 0, z, 0.3, 0.008, 0.3, METAL);
  lights(f, 2.5, 11.8, 7, 3, 3.3, 2.6); vents(f, [[7.4, 13], [17.3, 13], [12.4, 17]]);
}

const looks = {
  clearnroom: { floor: 'vinyl', wall: '#f3f2ee', ceil: 'tiles', h: H, bare: true },
  clearnopen: { floor: 'vinyl', wall: '#f5f4f1', ceil: 'tiles', h: H, bare: true },
};
const door = (z, x) => [x, 0, x, 10, [[z, 1.1, 'frameless']], 'glass'];
export const floor1 = {
  looks,
  rooms: [
    ['', 'clearnroom', 0, 0, 10, 10, 'Phòng đa năng', SEEN], ['', 'clearnopen', 10, 0, 12.5, 10, 'Hành lang'],
    ['', 'clearnroom', 12.5, 0, 22.5, 10, 'Phòng học nhóm 1', SEEN], ['', 'clearnopen', 22.5, 0, 25, 10, 'Hành lang'],
    ['', 'clearnopen', 0, 10, 25, 19, 'Khu tự học', SEEN],
  ],
  walls: [
    [0, 0, 25, 0], [0, 19, 25, 19], [0, 0, 0, 19], [25, 0, 25, 19, [[14.5, 3, 'gap']]], [12.5, 0, 12.5, 10],
    door(3.2, 10), [22.5, 0, 22.5, 6.5, [[3.2, 1.1, 'frameless']], 'glass'], [22.5, 6.5, 22.5, 10],
    [0, 10, 3, 10, [], 'glass'], [7, 10, 10, 10, [], 'glass'], [12.5, 10, 15.5, 10, [], 'glass'], [19.5, 10, 22.5, 10, [], 'glass'],
  ],
  sights: [['Khu tự học', 1, 12.5, 18.2, 6.5, 10], ['Phòng đa năng', 1, 4.75, 9.2, 4.75, 0], ['Phòng học nhóm 1', 1, 17.3, 9.2, 17.3, 0]],
  detail(f) { multipurpose(f); teamroom(f); common(f); },
};
