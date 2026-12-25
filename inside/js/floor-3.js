// Floor 3: the big classroom M306.
import { SEEN, coreRooms, coreWalls } from './core.js';

export const rooms = [...coreRooms(3),
  ['M361', 'plain', 0, 12.2, 4.6, 28, ''], ['M306', 'forum', 4.6, 0, 25.5, 28, 'Lớp học đa năng', SEEN], ['M360', 'plain', 25.5, 10, 28.5, 15.6, 'Tiền sảnh M306', SEEN], ['M351', 'plain', 25.5, 15.6, 28.5, 22.3, ''], ['M350', 'plain', 25.5, 22.3, 28.5, 28, ''], ['M356', 'plain', 39.5, 10, 46, 12.4, ''],
  ['M305', 'plain', 41.4, 16.2, 46, 19.8, ''], ['M304', 'plain', 41.4, 19.8, 46, 23.7, ''], ['M303', 'plain', 41.4, 23.7, 46, 28, ''], ['M340', 'corridor', 28.5, 10, 46, 28, 'Khu sinh hoạt tầng 3'],
  ['M307', 'class', 46, 0, 67, 12.2, ''], ['M302', 'class', 46, 16.2, 67, 28, ''], ['M301', 'class', 67, 16.2, 82, 28, ''], ['M341', 'corridor', 67, 6.8, 82, 16.2, 'Khu sinh hoạt phía đông'], ['', 'corridor', 46, 12.2, 67, 16.2, 'Hành lang tầng 3']];

export const walls = [...coreWalls(3, 32.3),
  [0, 0, 82, 0], [0, 28, 82, 28], [0, 0, 0, 28], [82, 0, 82, 28],
  [0, 12.2, 4.6, 12.2, [[2.3, 1.6, 'slit']]], [4.6, 12.2, 4.6, 28, [[24.4, 1.5, 'slit', 'M306']]], [25.5, 10, 25.5, 28, [[14.2, 1.6, 'slit', 'M306'], [26.9, 0.9, 'wood', 'M350']]], [28.5, 10, 28.5, 28, [[14.2, 1.6, 'slit']]], [25.5, 15.6, 28.5, 15.6, [[27.5, 0.9, 'wood', 'M351']]], [25.5, 22.3, 28.5, 22.3],
  [41.4, 16.2, 46, 16.2], [41.4, 16.2, 41.4, 28, [[17, 0.9, 'wood', 'M305'], [20.7, 0.9, 'wood', 'M304'], [24.6, 0.9, 'wood', 'M303']]], [41.4, 19.8, 46, 19.8], [41.4, 23.7, 46, 23.7], [46, 16.2, 46, 28],
  [46, 12.2, 67, 12.2, [[47.6, 1.5, 'slit', 'M307'], [65.3, 1.5, 'slit', 'M307']]], [67, 6.8, 67, 12.2], [46, 16.2, 82, 16.2, [[47.6, 1.5, 'slit', 'M302'], [65.4, 1.5, 'slit', 'M302'], [68.6, 1.5, 'slit', 'M301'], [80.4, 1.5, 'slit', 'M301']]], [67, 16.2, 67, 28]];

export const fire = [[23.6, 0.4], [20.6, 27.6], [28.9, 24.3], [38.4, 12.8], [54.6, 15.8], [58.8, 0.4], [59.2, 27.6], [67.5, 27.5]];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const sights = [['Lớp học đa năng M306', 3, 23.6, 21, 9, 8]];

// What the photos show, on top of the plan.
export function detail(f) {
  const { b } = f; const W = 'wood', x0 = 4.7, x1 = 25.4, h = 4.2;
  // The big room: perforated ceiling in bands with dark gaps and many small lights.
  b.down(4.6, 0, 25.5, 28, h, 'darkholes'); for (let x = 7; x < 25; x += 3) { b.down(x - 0.16, 0.1, x + 0.16, 27.9, h - 0.01, '#15171c'); for (let z = 1.2; z < 27.5; z += 1.75) for (const o of [-1, 0.95]) b.lamp(x + o, z, h - 0.012, 0.075); }
  for (const [z, s] of [[0.09, 1], [27.91, -1]]) b.side(...(s > 0 ? [x0, z, x1, z] : [x1, z, x0, z]), 0, 0.82, W);
  // Raised rows along the west wall behind wood fronts, open at the aisle and at the door in the wood frame.
  const run = (x, y, p, q) => { b.box(x, y - 0.3, (p + q) / 2, 0.14, 1.08, q - p, W); b.box(x, y + 0.78, (p + q) / 2, 0.24, 0.04, q - p, '#c79a72'); f.block(x - 0.1, p, x + 0.1, q); };
  for (const [x, X, y] of [[7.4, 10.4, 0.3], [4.7, 7.4, 0.6]]) { b.up(x, 0.1, X, 22.6, y, 'carpet'); b.side(X, 22.6, X, 0.1, 0, y, W); b.side(x, 22.6, X, 22.6, 0, y, W); f.raised.push([x, 0.1, X, 22.6, y]); run(X, y, 0.1, 10.6); run(X, y, 11.9, 22.6); b.box(X + 0.22, y - 0.3, 11.25, 0.44, 0.15, 1.3, 'carpet'); f.raised.push([X, 10.6, X + 0.44, 11.9, y - 0.15]); }
  b.box(8.9, 0, 22.6, 3, 1.1, 0.14, W); f.block(4.7, 22.5, 10.4, 22.7); b.box(6, 0, 22.6, 2.8, 1.4, 0.14, W);
  for (const z of [22.95, 25.85]) b.box(4.85, 0, z, 0.34, 3.2, 0.7, W); b.box(4.85, 2.4, 24.4, 0.34, 0.8, 2.3, W);
  for (const z of [4.5, 9, 14, 19.5]) b.side(4.75, z + 0.8, 4.75, z - 0.8, 1.9, 2.8, '#14171c');
  // Front wall with screens, a lectern, a pillar with a screen by the windows.
  for (const z of [6, 10.4, 18, 22.4]) { b.side(25.33, z - 1.2, 25.33, z + 1.2, 1, 2.5, '#eef0f2'); b.side(25.32, z - 0.95, 25.32, z + 0.95, 1.15, 2.3, '#14171c'); } f.solid(21.6, 0, 8, 0.6, 1.1, 0.9, W);
  f.solid(14.4, 0, 0.4, 0.8, h, 0.7, '#7389b8'); b.side(13.75, 0.78, 15.05, 0.78, 1.5, 2.3, '#14171c');
}
