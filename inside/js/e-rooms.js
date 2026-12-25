// The rooms of Building E (see e.js). Metres: x along, z across, y up.
import { SEEN } from './core.js';
import { pane, table, chair, BLACK } from './kit.js';

const WHITE = '#f4f3f0', TOP = '#ecebe8', METAL = '#c9ced1', OAK = '#c98f55', GREY = '#d3d4d2', DARK = '#6d7074', BEAM = '#e0b57e', BLUE = '#22356f';

// A chair on a light folding frame, facing the angle a (0 looks to +z). 40 triangles.
function seat(f, x, z, a) {
  const { b } = f, s = Math.sin(a), k = Math.cos(a), P = (u, y, v) => [x + u * k + v * s, y, z - u * s + v * k];
  b.face([P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22), P(0.23, 0.47, -0.2), P(-0.23, 0.47, -0.2)], BLUE);
  b.face([P(0.23, 0.42, 0.22), P(-0.23, 0.42, 0.22), P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22)], BLUE);
  const q = [P(-0.21, 0.6, -0.22), P(0.21, 0.6, -0.22), P(0.21, 0.92, -0.27), P(-0.21, 0.92, -0.27)];
  b.face(q, '#202125'); b.face([...q].reverse(), '#202125');
  for (const u of [-0.2, 0.2]) { b.bar(P(u, 0, 0.22), P(u, 0.45, -0.12), 0.028, METAL); b.bar(P(u, 0, -0.24), P(u, 0.62, -0.22), 0.028, METAL); }
}
// A white folding desk 1.6 x 0.6 m, its long side along x, or along z when turned. 32 triangles.
function desk(f, x, z, turned) {
  const { b } = f, w = turned ? 0.6 : 1.6, d = turned ? 1.6 : 0.6;
  b.box(x, 0.72, z, w - 0.01, 0.035, d - 0.01, TOP);
  for (const s of [-0.64, 0.64]) {
    const u = turned ? x : x + s, v = turned ? z + s : z; b.bar([u, 0, v], [u, 0.72, v], 0.05, WHITE);
    if (turned) b.up(u - 0.28, v - 0.03, u + 0.28, v + 0.03, 0.04, METAL); else b.up(u - 0.03, v - 0.28, u + 0.03, v + 0.28, 0.04, METAL);
  }
  f.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
}
function lights(f, x0, z0, nx, nz, dx, dz, h = 3.1) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * dx, z = z0 + j * dz; f.b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, h - 0.012, '#ffffff', { glow: true }); } }
function vents(f, list) { for (const [x, z] of list) { f.b.down(x - 0.45, z - 0.3, x + 0.45, z + 0.3, 3.086, '#8d9094'); for (const d of [-0.15, 0, 0.15]) f.b.down(x - 0.42, z + d - 0.025, x + 0.42, z + d + 0.025, 3.084, '#c4c6c8'); } }
// The white and grey panels high on a wall that runs from (x0, z0), on your left, to (x1, z1), with the thin dark stripe under them.
function band(f, x0, z0, x1, z1, skip = () => false) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.6), nx = -(z1 - z0) / l * 0.086, nz = (x1 - x0) / l * 0.086;
  for (let i = 0; i < n; i++) {
    const at = t => [x0 + (x1 - x0) * t + nx, z0 + (z1 - z0) * t + nz], p = at(i / n), q = at((i + 0.97) / n), m = at((i + 0.5) / n);
    if (skip(...m)) continue;
    f.b.side(...p, ...q, 1.9, 2.6, i % 2 ? GREY : '#fbfbfa'); f.b.side(...p, ...q, 1.82, 1.88, DARK);
  }
}
const exit = (f, x, z, flat, s, y = 2.5) => f.plate([x, z], flat, s, y, 0.44, 0.22, (g, a, c) => { g.fillStyle = '#12813f'; g.fillRect(0, 0, a, c); g.fillStyle = '#eafff0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px sans-serif'; g.fillText('EXIT', a / 2, c / 2); });
const word = (text, back, ink, size) => (g, a, c) => { g.fillStyle = back; g.fillRect(0, 0, a, c); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px sans-serif`; g.fillText(text, a / 2, c / 2, a - 8); };

function canteen(f) {
  const { b } = f;
  // Open timber grid under a black ceiling, black spotlights and two round fans.
  b.down(4, 3.4, 24, 17.4, 3.2, '#17181a');
  for (let i = 0; i < 14; i++) { const z = 3.9 + i; b.down(4.08, z - 0.06, 23.92, z + 0.06, 2.95, BEAM); b.side(4.08, z + 0.06, 23.92, z + 0.06, 2.95, 3.17, '#cfa06a'); b.side(23.92, z - 0.06, 4.08, z - 0.06, 2.95, 3.17, '#cfa06a'); }
  for (let x = 4.8; x < 23.5; x += 1.5) { b.down(x - 0.04, 3.48, x + 0.04, 17.32, 3.06, '#cfa06a'); for (const s of [-1, 1]) b.side(x + s * 0.04, s > 0 ? 17.32 : 3.48, x + s * 0.04, s > 0 ? 3.48 : 17.32, 3.06, 3.16, '#b98c59'); }
  for (const z of [5.4, 9.4, 13.4]) for (const x of [6.2, 11.2, 16.2, 21.2]) b.cyl(x, 2.78, z, 0.06, 0.17, BLACK, {}, 6);
  for (const x of [9.5, 17.5]) { b.cyl(x, 2.72, 8, 0.32, 0.16, '#f6f6f4', {}, 12); b.cyl(x, 2.88, 8, 0.04, 0.3, WHITE, {}, 6); b.down(x - 0.2, 7.8, x + 0.2, 8.2, 2.715, '#dfe2e4'); }
  // The far wall: a glazed double door under a wide arched window, a narrow glazed door to its left.
  pane(f, 11.8, 3.48, 12.6, 3.48, 0.02, 2.3, { cols: 1, rows: 3 }); pane(f, 12.6, 3.48, 15.4, 3.48, 0.02, 2.3, { cols: 2, rows: 1 }); pane(f, 15.4, 3.48, 16.2, 3.48, 0.02, 2.3, { cols: 1, rows: 3 });
  const arc = Array.from({ length: 11 }, (_, i) => [14 - Math.cos(Math.PI * i / 10) * 2.2, 2.3 + Math.sin(Math.PI * i / 10) * 0.75, 3.495]);
  b.face(arc, '#dfe8ec', { glow: true });
  for (let i = 0; i < 10; i++) b.bar(arc[i], arc[i + 1], 0.07, BLACK);
  for (const x of [12.6, 14, 15.4]) b.bar([x, 2.3, 3.51], [x, x === 14 ? 3.05 : 2.93, 3.51], 0.05, BLACK);
  for (const x of [13.85, 14.15]) b.bar([x, 0.85, 3.54], [x, 1.35, 3.54], 0.03, METAL);
  pane(f, 8.6, 3.48, 9.6, 3.48, 0.02, 2.2, { cols: 1, rows: 1 }); exit(f, 10.6, 3.49, true, 1); exit(f, 17.4, 3.49, true, 1);
  // Serving counter: white front, glass guard, the white recess with shelves behind, the orange sign band above.
  f.solid(22.8, 0, 6.75, 0.6, 0.95, 4.5, '#e9edf0'); b.box(22.8, 0.95, 6.75, 0.7, 0.04, 4.55, METAL);
  b.face([[22.55, 0.99, 4.5], [22.55, 0.99, 9], [22.55, 1.4, 9], [22.55, 1.4, 4.5]], '#bcd3dc', { glass: true }); b.bar([22.55, 1.4, 4.5], [22.55, 1.4, 9], 0.03, METAL);
  for (let i = 0; i < 4; i++) b.box(22.8, 0.99, 5.1 + i * 1.1, 0.35, 0.08, 0.6, ['#b9bfc3', '#d9a441', '#8aa35a', '#b9bfc3'][i]);
  b.side(23.91, 4.5, 23.91, 9, 0.95, 2.1, '#fdfdfc'); for (const y of [1.25, 1.65]) { b.box(23.78, y, 6.75, 0.26, 0.03, 4.3, METAL); for (let i = 0; i < 9; i++) b.box(23.78, y + 0.03, 4.9 + i * 0.46, 0.16, 0.16, 0.2, i % 3 ? '#dcdfe1' : '#a9b0b5'); }
  b.side(23.6, 4.5, 23.6, 9, 2.1, 2.8, '#f0b469'); b.down(23.6, 4.5, 23.92, 9, 2.1, '#c98f55');
  f.plate([23.59, 6.3], false, -1, 2.1, 1.4, 0.7, word('Foodology', '#f0b469', '#23201c', 46));
  b.side(23.59, 7.6, 23.59, 8.8, 2.14, 2.5, BLACK); for (const y of [2.24, 2.34]) b.side(23.585, 7.75, 23.585, 8.6, y, y + 0.025, '#d9d9d4');
  // Coffee stand: black shelves with small boxes, the red chest freezer, the glass cake cabinet.
  f.solid(4.3, 0, 8, 0.4, 2.6, 2.8, '#1d1a18'); const X = 4.505;
  for (const [j, y] of [0.55, 1.0, 1.45, 1.9].entries()) { b.box(4.45, y - 0.04, 8, 0.18, 0.04, 2.7, '#7b5b3d'); for (let i = 0; i < 8; i++) { const z = 6.8 + i * 0.33; b.side(X, z + 0.22, X, z, y, y + 0.22 + (i % 3) * 0.05, ['#c8a15a', '#8a4b2a', '#e8dfc8', '#4f7a5a', '#a63b32'][(i + j) % 5]); } }
  f.plate([4.52, 8], false, 1, 2.22, 0.7, 0.35, word('coffee desk', '#17181a', '#f3efe6', 40));
  f.solid(5.4, 0, 10.6, 0.7, 0.82, 1.6, '#b3202b'); b.box(5.4, 0.82, 10.6, 0.7, 0.03, 1.6, '#e5e8ea'); b.up(5.14, 9.9, 5.66, 11.3, 0.853, '#9fb8c2');
  f.solid(5.4, 0, 8.7, 0.7, 0.75, 1.1, '#2a2826'); for (const y of [0.95, 1.18]) { b.box(5.4, y, 8.7, 0.6, 0.025, 1.0, METAL); for (let i = 0; i < 4; i++) b.cyl(5.4, y + 0.025, 8.35 + i * 0.24, 0.09, 0.08, ['#e8c36a', '#f1d9b5', '#8a4b2a', '#e8a0a0'][i], {}, 6); }
  b.face([[5.76, 0.75, 9.25], [5.76, 0.75, 8.15], [5.76, 1.42, 8.15], [5.76, 1.42, 9.25]], '#bcd3dc', { glass: true }); b.box(5.4, 1.42, 8.7, 0.74, 0.04, 1.12, BLACK);
  for (const [x, z] of [[5.73, 8.17], [5.73, 9.23], [5.07, 8.17], [5.07, 9.23]]) b.bar([x, 0.75, z], [x, 1.42, z], 0.035, BLACK);
  // The dining tables are not in the picture.
  f.maybe(true, () => { for (const x of [8, 13, 18]) for (const z of [12.6, 15.5]) { table(f, x, z, 1.2, 0.8, '#f6f6f4'); for (const u of [-0.3, 0.3]) { chair(f, x + u, z - 0.62, 0); chair(f, x + u, z + 0.62, Math.PI); } } });
}

function e403(f) {
  const { b } = f;
  for (let r = 0; r < 8; r++) { const z = 4.2 + r * 1.7; for (const [x0, n] of [[1.9, 3], [8.2, 4], [16.1, 3]]) for (let i = 0; i < n; i++) { const x = x0 + 0.8 + i * 1.6; desk(f, x, z); for (const s of [-0.4, 0.4]) seat(f, x + s, z + 0.52, Math.PI); } }
  const wins = [3, 7, 11, 15], atWin = (x, z) => wins.some(c => Math.abs(z - c) < 1.15);
  for (const c of wins) for (const [a, d] of [[-0.9, -0.1], [0.1, 0.9]]) { pane(f, 0.085, c + d, 0.085, c + a, 0.95, 2.35, { cols: 1, rows: 2 }); pane(f, 22.715, c + a, 22.715, c + d, 0.95, 2.35, { cols: 1, rows: 2 }); }
  band(f, 0, 17.4, 0, 0, atWin); band(f, 22.8, 0, 22.8, 17.4, atWin); band(f, 0, 0, 22.8, 0); band(f, 22.8, 17.4, 0, 17.4, x => Math.abs(x - 2) < 1.1 || Math.abs(x - 20) < 1.1);
  for (const x of [3.6, 15.4]) { b.side(x, 0.09, x + 3.8, 0.09, 1.05, 2.9, BLACK); b.side(x + 0.06, 0.095, x + 3.74, 0.095, 1.11, 2.84, '#f7f9fb', { glow: true }); }
  // Lectern with its touch panel, the small television, two stools at the high oak shelf.
  f.solid(20.4, 0, 1.6, 1.1, 0.95, 0.6, '#c4743a'); b.face([[19.9, 1.1, 1.35], [19.9, 0.96, 1.85], [20.5, 0.96, 1.85], [20.5, 1.1, 1.35]], '#202228'); b.box(20.2, 0.93, 1.35, 0.66, 0.16, 0.05, '#c4743a');
  b.box(11.4, 1.5, 17.27, 1.3, 0.75, 0.05, '#15161a'); b.side(12, 17.24, 10.8, 17.24, 1.55, 2.2, '#40556e');
  f.solid(7.45, 1.02, 17.18, 1.3, 0.05, 0.28, OAK); for (const x of [7.15, 7.75]) { b.cyl(x, 0.74, 16.85, 0.17, 0.05, BLACK, {}, 8); b.cyl(x, 0, 16.85, 0.03, 0.74, '#3a3c40', {}, 5); b.cyl(x, 0, 16.85, 0.18, 0.025, '#3a3c40', {}, 8); f.block(x - 0.17, 16.68, x + 0.17, 17.02); }
  lights(f, 2.4, 1.8, 7, 7, 3, 2.3); vents(f, [[3.9, 5.2], [18.9, 5.2], [9.9, 9.8], [12.9, 14.4], [3.9, 14.4]]);
  for (const x of [6, 16.8]) b.box(x, 2.82, 6.4, 0.45, 0.16, 0.4, '#e9eaea');
  exit(f, 21.4, 17.31, true, -1, 2.62);
}
function e402(f) {
  const { b } = f;
  for (let r = 0; r < 10; r++) { const x = 2.5 + r * 1.95; for (const z of [23.2, 24.8, 27.6, 29.2]) { desk(f, x, z, true); for (const s of [-0.4, 0.4]) seat(f, x - 0.52, z + s, Math.PI / 2); } }
  // Touch screens on black poles, four on each long wall.
  for (const x of [5, 9.5, 14, 18.5]) for (const [z, s] of [[20.62, 1], [31.78, -1]]) {
    b.box(x, 1.0, z - s * 0.04, 1.6, 0.95, 0.06, '#121317'); b.side(x - s * 0.76, z, x + s * 0.76, z, 1.04, 1.91, '#1c63c4', { glow: true });
    for (const u of [-0.5, 0.5]) b.bar([x + u, 1.95, z - s * 0.04], [x + u, 3.1, z - s * 0.04], 0.04, BLACK);
  }
  band(f, 0, 20.4, 24, 20.4, x => Math.abs(x - 2) < 1.1 || Math.abs(x - 22) < 1.1); band(f, 24, 32, 0, 32); band(f, 0, 32, 0, 20.4);
  b.side(23.91, 21.2, 23.91, 31.2, 0.95, 2.95, '#fbfcfc');
  lights(f, 2.4, 22.4, 8, 4, 2.8, 2.55); vents(f, [[6.6, 24.9], [15, 27.5], [20.6, 24.9]]); b.box(13, 2.82, 26.2, 0.45, 0.16, 0.4, '#e9eaea'); b.bar([13, 2.95, 26.2], [13, 3.1, 26.2], 0.06, METAL);
}
function e401(f) {
  const { b } = f;
  for (let r = 0; r < 4; r++) { const x = 27.4 + r * 1.65; for (const z of [22.8, 24.4, 26]) { desk(f, x, z, true); for (const s of [-0.4, 0.4]) seat(f, x - 0.52, z + s, Math.PI / 2); } }
  b.side(25.09, 28.31, 25.09, 20.49, 1.95, 2.15, GREY); b.side(27.3, 20.49, 35.9, 20.49, 1.95, 2.15, GREY); b.side(35.9, 28.31, 25.09, 28.31, 1.95, 2.15, GREY);
  b.side(29, 20.495, 31.2, 20.495, 0.4, 2.7, '#fbfcfc'); for (const x of [29, 31.2]) b.bar([x, 0.4, 20.5], [x, 2.7, 20.5], 0.03, METAL);
  b.side(35.91, 22.8, 35.91, 26, 1.25, 2.85, '#b9bec4'); b.side(35.905, 22.87, 35.905, 25.93, 1.31, 2.79, '#eef3ff', { glow: true }); b.side(35.91, 22.8, 35.91, 26, 0.85, 1.15, '#fbfcfc');
  lights(f, 27, 22.4, 4, 2, 2.6, 3.9); vents(f, [[29, 24.4], [33.5, 26.6]]); b.box(32.3, 2.82, 24.4, 0.45, 0.16, 0.4, '#e9eaea'); b.bar([32.3, 2.95, 24.4], [32.3, 3.1, 24.4], 0.06, METAL);
}

const room = (dado, h = 3.1) => ({ floor: 'vinyl', wall: '#f5f4f1', ceil: 'tiles', h, bare: true, ...(dado && { dado: [dado, OAK] }) });
export const floor1 = {
  looks: { ecanteen: { floor: '#eceae4', wall: '#f7f6f2', ceil: 'none', h: 3.2, bare: true } },
  rooms: [['', 'ecanteen', 4, 3.4, 24, 17.4, 'Căng tin', SEEN]],
  walls: [[4, 3.4, 24, 3.4], [4, 3.4, 4, 17.4], [4, 17.4, 24, 17.4], [24, 3.4, 24, 17.4, [[9.8, 1.8, 'gap']]]],
  sights: [['Căng tin', 1, 15.5, 16.9, 15.2, 3.4]],
  detail: canteen,
};
const door = (x, code) => [x, 1.5, 'wood', code];
export const floor4 = {
  looks: { eroom403: room(0.9), eroom402: room(0.95), eroom401: room(), ehall: room() },
  rooms: [
    ['E403', 'eroom403', 0, 0, 22.8, 17.4, 'Giảng đường E403', SEEN], ['', 'ehall', 0, 17.4, 36, 20.4, 'Hành lang'], ['', 'ehall', 22.8, 8.2, 24, 17.4, 'Hành lang'],
    ['E402', 'eroom402', 0, 20.4, 24, 32, 'Phòng học E402', SEEN], ['E401', 'eroom401', 25, 20.4, 36, 28.4, 'Phòng học E401', SEEN],
  ],
  walls: [
    [0, 0, 22.8, 0], [0, 0, 0, 17.4], [22.8, 0, 22.8, 17.4], [0, 17.4, 22.8, 17.4, [door(2, 'E403'), door(20, 'E403')]],
    [22.8, 8.2, 24, 8.2], [24, 8.2, 24, 17.4, [[9.8, 1.8, 'gap']]], [30, 17.4, 36, 17.4], [0, 17.4, 0, 20.4], [36, 17.4, 36, 20.4],
    [0, 20.4, 24, 20.4, [door(2, 'E402'), door(22, 'E402')]], [24, 20.4, 25, 20.4], [25, 20.4, 36, 20.4, [door(26.2, 'E401')]],
    [0, 20.4, 0, 32], [24, 20.4, 24, 32], [0, 32, 24, 32], [25, 20.4, 25, 28.4], [25, 28.4, 36, 28.4], [36, 20.4, 36, 28.4, [[21.5, 1.3, 'out'], [27.3, 1.3, 'out']]],
  ],
  sights: [['E403', 4, 21.6, 16.6, 9, 4], ['E402', 4, 0.9, 26.2, 24, 26.2], ['E401', 4, 25.7, 27.7, 35, 23]],
  detail(f) { e403(f); e402(f); e401(f); },
};
