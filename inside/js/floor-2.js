// Floor 2: the corridor with benches, the copper study rooms and classroom M205.
import { SEEN, STUDY, coreRooms, coreWalls } from './core.js';
import { hall } from './hall.js';

export const rooms = [...coreRooms(2),
  ['M206', 'class', 4.6, 0, 25.6, 12.2, ''], ['M251', 'marble', 0, 16.2, 4.6, 28, 'Phòng locker', SEEN], ['M205', 'class', 4.6, 16.2, 25.6, 28, 'Lớp học đa năng', SEEN], ['', 'corridor', 0, 12.2, 25.6, 16.2, 'Hành lang ghế dài', SEEN], ['M256', 'plain', 39.5, 10, 46, 12.4, 'Phòng pantry', SEEN],
  ['M204', 'bluedark', 37, 16.2, 41.4, 19.6, STUDY, SEEN], ['M203', 'bluedark', 37, 19.6, 41.4, 23.6, STUDY, SEEN], ['M202', 'bluedark', 37, 23.6, 41.4, 28, STUDY, SEEN], ['M250', 'plain', 41.4, 16.2, 46, 28, ''],
  ['M201', 'class', 46, 16.2, 67, 28, ''], ['M207', 'class', 46, 0, 60.2, 12.2, ''], ['M241', 'corridor', 60.2, 0, 67, 12.4, 'Sảnh nghỉ tầng 2', SEEN], ['', 'balcony', 67, 6.8, 82, 10, 'Ban công nhìn xuống sảnh lớn', SEEN], ['M284', 'void', 67, 10, 82, 28, 'Khoảng trống trên sảnh lớn', SEEN],
  ['M240', 'corridor', 25.6, 10, 46, 28, 'Khu sinh hoạt tầng 2', SEEN], ['', 'corridor', 46, 12.2, 67, 16.2, 'Hành lang tầng 2']];

export const walls = [...coreWalls(2, 29.7),
  [0, 0, 82, 0], [0, 28, 67, 28], [0, 0, 0, 28], [82, 0, 82, 6.8],
  [0, 12.2, 25.6, 12.2, [[2.1, 1.6, 'slit'], [6.4, 1.5, 'slit', 'M206'], [24, 1.5, 'slit', 'M206']]], [0, 16.2, 25.6, 16.2, [[2.4, 1.5, 'slit', 'M251'], [6.4, 1.5, 'slit', 'M205'], [24, 1.5, 'slit', 'M205']]], [4.6, 16.2, 4.6, 28], [25.6, 16.2, 25.6, 28],
  [37, 16.2, 46, 16.2, [[45.2, 1, 'grey', 'M250']]], [37, 19.6, 41.4, 19.6], [37, 23.6, 41.4, 23.6], [37, 19.6, 37, 28, [[20.4, 1, 'frameless', 'M203'], [24.4, 1, 'frameless', 'M202']], 'clear'], [41.4, 16.2, 41.4, 28], [46, 16.2, 46, 28],
  [46, 12.2, 60.2, 12.2, [[47.6, 1.5, 'slit', 'M207'], [58.9, 1.5, 'slit', 'M207']]], [60.2, 0, 60.2, 12.2], [46, 16.2, 67, 16.2, [[47.4, 1.5, 'slit', 'M201'], [65.2, 1.5, 'slit', 'M201']]], [67, 10, 67, 28]];

export const fire = [[5.1, 0.4], [26, 11.6], [25.95, 24.4], [13.8, 27.6], [37, 12.2], [57.8, 0.4], [66.6, 5.6], [59.6, 27.6]];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const sights = [['Hành lang ghế dài', 2, 27.6, 13.4, 4, 14], ['Lớp học đa năng M205', 2, 23.4, 17.6, 6, 20], ['Khu sinh hoạt M240', 2, 31.5, 17, 38, 21.5], ['Ban công sảnh lớn', 2, 70, 8.6, 78, 22]];

// What the photos show, on top of the plan.
export function detail(f) {
  const { b } = f; hall(f, 2);
  // Benches in the lit niches of the corridor.
  for (const [x0, x1] of [[8, 14.6], [15.4, 22.4]]) { b.box((x0 + x1) / 2, 0, 12.56, x1 - x0, 0.42, 0.5, '#f0e6d2'); for (let x = x0 + 0.1; x < x1; x += 0.16) b.box(x, 0.42, 12.34, 0.05, 1.9, 0.06, '#e9dcc4'); b.bar([x0, 2.36, 12.36], [x1, 2.36, 12.36], 0.05, '#ffe9bf', { led: true }); f.block(x0, 12.2, x1, 12.8); }
  // Drinking fountain and its steel panel.
  b.box(25.84, 0.95, 10.8, 0.36, 0.3, 0.5, '#8c9295'); b.box(25.74, 1.25, 10.8, 0.12, 0.6, 0.5, '#6f7578'); f.block(25.6, 10.4, 26.1, 11.2);
  classroom205(f);
  // Copper frame around the study rooms.
  const cu = 'copper'; b.face([[33.8, 3, 16.2], [37.05, 2.75, 16.2], [37.05, 2.75, 28], [33.8, 3, 28]], cu); b.face([[33.8, 2.99, 16.2], [35.6, 2.4, 19.4], [37.05, 2.8, 16.2]].reverse(), cu, { tint: '#d8c0b2' }); b.face([[35.6, 2.4, 19.4], [37.05, 2.8, 16.2], [37.05, 2.8, 23]].reverse(), cu, { tint: '#f2d8c8' }); b.face([[33.8, 2.99, 16.2], [33.8, 2.99, 28], [35.6, 2.4, 19.4]].reverse(), cu, { tint: '#b99a8a' }); b.face([[33.8, 2.99, 28], [37.05, 2.8, 23], [35.6, 2.4, 19.4]].reverse(), cu);
  b.face([[33.8, 2.99, 28], [37.05, 2.8, 28], [37.05, 2.8, 23]].reverse(), cu, { tint: '#d8c0b2' });
  { const fold = (p, t) => b.face(p, cu, { tint: t }), A = [34.6, 0, 16.75], B = [35.5, 0, 16.75], T0 = [33.8, 3, 17], T1 = [36.9, 2.8, 17], K = [35, 1.5, 17.3]; fold([A, B, K], '#ffffff'); fold([B, T1, K], '#e4c8b8'); fold([T1, T0, K], '#c7a797'); fold([T0, A, K], '#f2d8c8'); fold([[36.9, 2.8, 16.2], [33.8, 3, 16.2], [34.6, 0, 16.2], [35.5, 0, 16.2]], '#d8c0b2'); fold([[33.8, 3, 16.2], [33.8, 3, 17], [34.6, 0, 16.75], [34.6, 0, 16.2]], '#b99a8a'); fold([[35.5, 0, 16.2], [35.5, 0, 16.75], [36.9, 2.8, 17], [36.9, 2.8, 16.2]], '#e4c8b8'); f.block(34.4, 16.1, 35.7, 17); }
  for (const z of [19.6, 23.6]) b.box(37, 0, z, 0.18, 2.8, 0.18, '#3b69ad'); for (const [z, w] of [[17.9, 1.5], [21.6, 1.7], [26, 1.7]]) b.side(41.3, z + w / 2, 41.3, z - w / 2, 1, 1.95, '#c9c6c0');
  // Pantry.
  f.solid(43.6, 0, 10.42, 3.4, 0.86, 0.62, 'wood'); b.box(43.6, 0.86, 10.42, 3.44, 0.04, 0.66, '#f6f5f2'); b.box(43.6, 1.5, 10.3, 3.4, 0.95, 0.38, 'wood'); f.solid(45.6, 0, 11.5, 0.6, 2.45, 1.5, 'wood'); b.box(42.7, 0.9, 10.42, 0.6, 0.012, 0.42, '#26282a'); b.bar([42.7, 0.9, 10.2], [42.7, 1.2, 10.2], 0.03, '#d5d8da'); b.bar([42.7, 1.2, 10.2], [42.7, 1.18, 10.42], 0.03, '#d5d8da');
  // Fire cabinet and concrete frame by the lift.
  b.box(66.86, 0.5, 5.1, 0.08, 1.3, 0.7, '#c22a26'); b.box(66.84, 1.1, 5.1, 0.06, 0.6, 0.6, '#7d1a18');
}

function classroom205(f) {
  const { b } = f, x0 = 4.68, x1 = 25.52, front = 16.29, N = '#1f3f70';
  b.face([[x0, 0.006, 19.4], [7.6, 0.006, 18.2], [22.6, 0.006, 18.2], [x1, 0.006, 19.4], [x1, 0.006, 16.28], [x0, 0.006, 16.28]], 'bluevinyl');
  b.box((x0 + x1) / 2, 2.8, 17, x1 - x0, 0.28, 1.4, N); for (let x = 6; x < 25; x += 1.6) for (const o of [0, 0.35]) b.lamp(x + o, 17, 2.79, 0.08);
  // Panels on the front wall: dark below, white and blue above.
  const free = (p, q) => !f.wallDoors(2, 16.2).some(([d, w]) => d + w / 2 > p - 0.1 && d - w / 2 < q + 0.1); for (let x = x0 + 0.05, i = 0; x + 1.25 < x1; x += 1.3, i++) if (free(x, x + 1.25)) { b.side(x, front, x + 1.25, front, 0.1, 0.95, N); b.side(x, front, x + 1.25, front, 0.97, 2.78, '#f0f0f4'); if (i % 3 === 1) b.side(x + 0.6, front + 0.005, x + 1.25, front + 0.005, 0.97, 2.4, '#3a66a0'); }
  for (const [x, s] of [[x0 + 0.01, 1], [x1 - 0.01, -1]]) { for (const [z, y, k] of [[17.5, 2.7, 1], [19.2, 1.6, -1], [21, 2.7, 1], [23.4, 1.9, -1], [25.6, 2.7, 1]]) { const tri = [[x, y, z - 0.7], [x, y, z + 0.7], [x, y - k * 1.1, z + 0.5]]; b.face((s > 0) === (k > 0) ? tri : tri.reverse(), '#3a66a0'); } const z = 20.6; b.side(...(s > 0 ? [x + 0.06, z + 0.75, x + 0.06, z - 0.75] : [x - 0.06, z - 0.75, x - 0.06, z + 0.75]), 1.5, 2.35, '#14171c'); }
  // Two raised rows behind pegboard fronts, with two flights of steps.
  const aisles = [[10.3, 11.5], [18.7, 19.9]], runs = [[x0 + 1.4, 10.3], [11.5, 18.7], [19.9, x1 - 1.4]];
  for (const [z, y, Z] of [[20.6, 0.32, 24], [24, 0.64, 27.9]]) {
    b.up(x0, z, x1, Z, y, 'vinyl'); b.side(x1, z, x0, z, 0, y, '#dcdad6'); b.side(x0, z, x1, z, 0, y, '#dcdad6'); f.raised.push([x0, z, x1, Z, y]);
    for (const [p, q] of [...runs, ...(z === 20.6 ? [[x0, x0 + 1.4], [x1 - 1.4, x1]] : [])]) { b.box((p + q) / 2, y - 0.32, z, q - p, 1.12, 0.16, 'pegs'); b.box((p + q) / 2, y + 0.8, z, q - p, 0.04, 0.24, '#f4f3f0'); f.block(p, z - 0.1, q, z + 0.1); }
    for (const [p, q] of aisles) { b.box((p + q) / 2, y - 0.32, z - 0.25, q - p, 0.16, 0.5, '#c9c7c2'); f.raised.push([p, z - 0.5, q, z, y - 0.16]); }
    for (const x of [8.2, 13.4, 16.8, 22]) { b.side(x + 0.45, z - 0.1, x - 0.45, z - 0.1, y + 0.05, y + 0.62, '#17191d'); }
  }
  f.solid(9.2, 0, 17.7, 0.8, 1.05, 0.55, 'wood'); for (const x of [12, 18]) { b.box(x, 2.72, 20.8, 0.4, 0.16, 0.3, '#f5f5f5'); b.bar([x, 2.86, 20.8], [x, 3, 20.8], 0.04, '#cfd2d4'); }
}
