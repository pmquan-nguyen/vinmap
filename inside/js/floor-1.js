// Floor 1: the ground floor, with the tunnel, the study area, the offices and the locker hall.
import { SEEN, STUDY, coreRooms, coreWalls } from './core.js';
import { hall, planks } from './hall.js';

export const rooms = [...coreRooms(1),
  ['M103', 'class', 4.6, 0, 25.6, 12.2, ''], ['', 'corridor', 0, 12.2, 25.2, 16.2, 'Hành lang phía tây'], ['M102', 'class', 0, 16.2, 22, 28, ''], ['M150', 'plain', 22, 25.2, 25.2, 28, ''], ['M151', 'plain', 22, 16.2, 25.2, 25.2, ''],
  ['M182', 'f1lobby', 25.2, 10, 35.6, 28, 'Sảnh tủ đồ', SEEN], ['', 'plain', 35.6, 10, 38.4, 12.4, 'Lối vào nhà vệ sinh', SEEN], ['M156', 'plain', 39.5, 10, 46, 12.4, ''],
  ['M119', 'office', 46, 9.5, 51.2, 12.4, '', SEEN], ['M105', 'office', 46, 0, 53.6, 12.4, 'Phòng Tuyển sinh Sau đại học', SEEN], ['M116', 'office', 53.6, 0, 57, 4.4, '', SEEN], ['M115', 'office', 57, 0, 60.2, 4.4, '', SEEN],
  ['M117', 'plain', 53.6, 4.4, 57, 6.3, ''], ['M114', 'plain', 57, 4.4, 60.2, 6.3, ''], ['M160', 'plain', 53.6, 6.3, 60.2, 8.6, 'Hành lang văn phòng', SEEN], ['M113', 'office', 53.6, 8.6, 60.2, 12.4, '', SEEN], ['M112', 'office', 62.6, 9.4, 67, 12.4, '', SEEN], ['M104', 'office', 60.2, 0, 67, 12.4, 'Phòng Tuyển sinh', SEEN],
  ['', 'f1tunnel', 35.6, 12.4, 67, 16.2, 'Hành lang bê tông', SEEN], ['M101', 'class', 35.6, 16.2, 51.8, 28, ''], ['M109', 'blue', 51.8, 24.3, 56, 28, STUDY, SEEN], ['M108', 'blue', 56, 24.3, 60.2, 28, STUDY, SEEN], ['M107', 'blue', 60.2, 24.3, 63.8, 28, STUDY, SEEN], ['M106', 'blue', 63.8, 24.3, 67, 28, STUDY, SEEN],
  ['M141', 'study', 51.8, 16.2, 67, 24.3, 'Khu tự học', SEEN], ['M140', 'hall', 67, 6.8, 82, 28, 'Sảnh lớn', SEEN]];

// Looks and surfaces of this floor. hall.js uses the surfaces too, on floors 1 and 2.
export const looks = {
  f1tunnel: { floor: 'herringbone', wall: 'f1concrete', ceil: 'none', h: 3 },
  f1lobby: { floor: 'herringbone', wall: '#f2f0ec', ceil: 'white', h: 3 },
};
const dabs = (g, r, n, tones, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = tones[i % tones.length]; const x = r() * 512, y = r() * 512, a = w * (0.3 + r()), c = h * (0.3 + r()); for (const p of [0, -512]) for (const q of [0, -512]) { g.beginPath(); g.ellipse(x + p, y + q, a, c, 0, 0, 7); g.fill(); } } };
export const surfaces = {
  // Trowelled grey render with faint upright streaks.
  f1concrete: [4, (g, r) => { g.fillStyle = '#aaa6a2'; g.fillRect(0, 0, 512, 512); dabs(g, r, 420, ['rgba(196,192,188,.07)', 'rgba(118,114,111,.06)'], 26, 60); dabs(g, r, 500, ['rgba(226,222,218,.08)', 'rgba(92,88,86,.07)'], 5, 16); }],
  // Reddish veneer in narrow strips.
  f1veneer: [2.4, (g, r) => { g.fillStyle = '#856450'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 256; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '176,140,114' : '84,54,38'},${0.05 + r() * 0.13})`; g.fillRect(0, i * 2, 512, 2); } g.fillStyle = 'rgba(66,42,30,.35)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 64, 512, 1); }],
};

export const walls = [...coreWalls(1, 29.7),
  [0, 0, 82, 0, [[32.6, 1.7, 'out'], [71.8, 1.8, 'out']]], [0, 28, 67, 28, [[28.3, 1.9, 'out'], [32.6, 1.9, 'out'], [39.1, 1.7, 'out']]], [0, 0, 0, 28, [[8.6, 1.5, 'out'], [14.2, 1.6, 'out']]], [82, 0, 82, 6.8],
  [0, 12.2, 25.6, 12.2, [[2.1, 1.6, 'slit'], [6.4, 1.5, 'slit', 'M103'], [24, 1.5, 'slit', 'M103']]], [0, 16.2, 25.2, 16.2, [[1.7, 1.5, 'slit', 'M102'], [19.9, 1.5, 'slit', 'M102'], [23.2, 0.9, 'wood', 'M151']]], [22, 16.2, 22, 28], [25.2, 16.2, 25.2, 28, [[26.8, 0.9, 'wood', 'M150']]], [22, 25.2, 25.2, 25.2],
  [35.6, 12.4, 35.6, 28, [[14.3, 1.9, 'glazed']]], [35.6, 12.4, 38.4, 12.4], [46, 9.5, 51.2, 9.5, [[50.4, 1, 'office', 'M119']], 'glass'], [51.2, 9.5, 51.2, 12.4, [], 'glass'], [46, 12.4, 51.2, 12.4], [51.2, 12.4, 53.6, 12.4, [[52.4, 1.7, 'office', 'M105']], 'glass'], [53.6, 12.4, 60.2, 12.4], [60.2, 12.4, 62.6, 12.4, [[61.4, 1.7, 'office', 'M104']], 'glass'], [62.6, 12.4, 67, 12.4],
  [53.6, 0, 53.6, 4.4, [[3.6, 1, 'office', 'M116']], 'glass'], [53.6, 4.4, 53.6, 6.3, [[5.35, 0.85, 'pale', 'M117']]], [53.6, 6.3, 53.6, 8.6, [[7.45, 1.3, 'office']], 'glass'], [53.6, 8.6, 53.6, 12.4, [], 'glass'],
  [60.2, 0, 60.2, 4.4, [[3.6, 1, 'office', 'M115']], 'glass'], [60.2, 4.4, 60.2, 6.3, [[5.35, 0.85, 'pale', 'M114']]], [60.2, 6.3, 60.2, 8.6, [[7.45, 1.3, 'office']], 'glass'], [60.2, 8.6, 60.2, 12.4, [], 'glass'], [57, 0, 57, 6.3], [53.6, 4.4, 60.2, 4.4], [53.6, 6.3, 60.2, 6.3],
  [53.6, 8.6, 60.2, 8.6, [[54.5, 1, 'office', 'M113']], 'glass'], [62.6, 9.4, 67, 9.4, [[63.5, 1, 'office', 'M112']], 'glass'], [62.6, 9.4, 62.6, 12.4, [], 'glass'], [67, 6.8, 67, 12.4], [35.6, 16.2, 51.8, 16.2, [[41.8, 1.6, 'grey', 'M101']]], [51.8, 16.2, 51.8, 28], [67, 16.2, 67, 28],
  [51.8, 24.3, 67, 24.3, [[55.1, 1, 'frameless', 'M109'], [57, 1, 'frameless', 'M108'], [61.2, 1, 'frameless', 'M107'], [64.8, 1, 'frameless', 'M106']], 'clear'], [56, 24.3, 56, 28], [60.2, 24.3, 60.2, 28], [63.8, 24.3, 63.8, 28]];

export const fire = [[14, 0.4], [24.6, 12.6], [4.9, 27.6], [36.2, 27.6], [37.5, 12.8], [47.8, 15.8], [61, 0.4], [66, 12.8], [67.5, 25.6]];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const sights = [['Sảnh lớn', 1, 80, 13, 67, 19.5], ['Hành lang bê tông', 1, 65.5, 14.4, 40, 14], ['Khu tự học M141', 1, 60, 16.6, 59, 28], ['Phòng Tuyển sinh M104', 1, 65.2, 2.2, 60, 9], ['Sảnh tủ đồ M182', 1, 34, 13, 28, 24]];

// What the photos show, on top of the plan.
export function detail(f) {
  const { b } = f; hall(f, 1);
  // Concrete tunnel: walls that bend inwards at the top and stand out at the foot, rusty joints, a folded ceiling with light lines.
  const C = 'f1concrete', ribs = [35.7, 38.9, 42.1, 45.3, 48.5, 51.2, 54.2, 57.2, 60.2, 63.3, 66.9], z0 = 12.48, z1 = 16.12, front = f.wallDoors(1, 12.4), back = f.wallDoors(1, 16.2);
  const span = (a, c, doors) => { let at = a; const out = []; for (const [p, w] of [...doors].sort((i, j) => i[0] - j[0])) { if (p < a || p > c) continue; if (p - w / 2 - 0.1 > at) out.push([at, p - w / 2 - 0.1]); at = p + w / 2 + 0.55; } if (c > at) out.push([at, c]); return out; };
  for (const [z, s, doors, end] of [[z0, 1, front, 66.9], [z1, -1, back, 51.8]]) {
    const strip = (x, X, y, o, Y, O, tint) => { const p = [[x, y, z + s * o], [X, y, z + s * o], [X, Y, z + s * O], [x, Y, z + s * O]]; b.face(s > 0 ? p : p.reverse(), C, { tint }); };
    for (let i = 0; i + 1 < ribs.length; i++) { const x = ribs[i], X = Math.min(ribs[i + 1], end); if (X <= x) continue; if (s > 0 && doors.some(([p]) => p > x && p < X && X - x < 3.3)) continue; strip(x, X, 2.3, 0, 2.95, 0.22, i % 2 ? '#d2cfcc' : '#c6c3c0'); for (const [p, q] of span(x, X, doors)) strip(p, q, 0, 0.13, 0.85, 0, i % 2 ? '#ffffff' : '#efedeb'); }
    for (const x of ribs) if (x <= end && !doors.some(([p, w]) => Math.abs(p - x) < w / 2 + 0.12)) { const p = [[0, 0.14], [0.85, 0.02], [2.3, 0.02], [2.95, 0.24]]; for (let i = 0; i < 3; i++) b.bar([x, p[i][0], z + s * p[i][1]], [x, p[i + 1][0], z + s * p[i + 1][1]], 0.09, '#5b3428'); }
  }
  for (let i = 0; i + 1 < ribs.length; i++) {
    const x = ribs[i], X = ribs[i + 1], y = 2.96, m = (x + X) / 2, e = i % 2 ? 13.5 : 15, peak = [m, 2.7, e], c = [[x, y, z0], [X, y, z0], [X, y, 16.2], [x, y, 16.2]]; for (let k = 0; k < 4; k++) b.face([c[k], c[(k + 1) % 4], peak], C, { tint: ['#ffffff', '#d6d3d0', '#c4c1be', '#ebe8e5'][(k + i) % 4] });
    if (i % 2 === 0 || i > 6) b.bar([x, y - 0.03, z0 + 0.2], [x, y - 0.03, z1 - (x < 51 ? 0.2 : 0)], 0.045, '#ffffff', { led: true }); if (i % 2 === 0) { const h = x + 0.95; b.bar([x, y - 0.04, z0 + 0.2], [h, 2.83, 13.7], 0.035, '#fff1d6', { led: true }); b.bar([h, 2.83, 13.7], [h, 2.83, 14.9], 0.035, '#fff1d6', { led: true }); b.bar([h, 2.83, 14.9], [x, y - 0.04, z1 - 0.2], 0.035, '#fff1d6', { led: true }); }
  }
  for (const [x, w] of [[57.6, 0.9], [66.35, 1.2], [52.3, 0.9]]) f.solid(x, 0, 16.4, w, 3.05, 0.6, C);
  b.side(67, 16.6, 51.8, 16.6, 2.86, 3, C); b.down(51.8, 16.1, 67, 16.6, 2.86, C); b.side(51.8, 16.1, 67, 16.1, 2.86, 3, C);
  planks(b, [[66.6, 14.3, 1.3, 0, 0.4, 1], [65.4, 14.2, 1.1, 1, 0.3], [64.6, 14.3, 1.3, 0, 0.35, 1], [63.4, 14.2, 1, -1, 0.35], [62.7, 14.3, 1.2, 0, 0.35], [61.6, 14.2, 1.1, 0, 0.35, 1], [60.4, 14.3, 1, 0, 0.35], [59.3, 14.2, 1.1, 1, 0.35], [58.6, 14.3, 1, 0, 0.35], [34.4, 14.3, 1, 0, 0.4], [32.7, 14.4, 0.9, 1, 0.3], [31.9, 14.4, 1, 0, 0.3, 1], [30.6, 14.3, 0.9, 0, 0.3], [29.4, 14.4, 1, -1, 0.3, 1], [28.5, 14.3, 1.1, 0, 0.3], [27.2, 14.4, 0.8, 1, 0.3]]);
  // Air outlets in ceilings: a square diffuser, or a long grille along z.
  const vent = (x, z, r = 0.3) => { for (let i = 0; i < 6; i++) { const s = r * (1 - i / 6.5); b.down(x - s, z - s, x + s, z + s, 2.985 - i * 0.0015, i % 2 ? '#73767a' : '#dcdedf'); } }, grille = (x, z, w, d) => { b.down(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 2.984, '#d9dadb'); const n = 6; for (let i = 0; i < n; i++) { const u = z - d / 2 + (i + 0.5) * d / n; b.down(x - w / 2 + 0.03, u - d / n * 0.28, x + w / 2 - 0.03, u + d / n * 0.28, 2.982, '#55585b'); } };
  // Study area: slim wood strips with dark lines, a counter, lights in rows towards the glass rooms.
  for (const [x, s] of [[51.89, 1], [66.91, -1]]) { const p = [[16.9, 0], [19, 1.9], [17.4, 3], [21, 0.4], [22.6, 2.2], [21.2, 3], [24.1, 0.6]], l = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [1, 5]]; for (const [i, j] of l) b.bar([x + s * 0.01, p[i][1], p[i][0]], [x + s * 0.01, p[j][1], p[j][0]], 0.022, '#2a2420'); }
  for (let i = 0; i < 5; i++) { const x = 53.4 + i * 3; for (const z of [18.1, 20.6, 23.1]) { b.down(x - 0.08, z - 0.6, x + 0.08, z + 0.6, 2.985, '#ffffff', { glow: true }); b.lamp(x + 1.5, z + 0.5, 2.985); } for (const z of [19.35, 21.85]) b.down(x - 0.06, z - 0.6, x + 0.06, z + 0.6, 2.985, '#5c5a57'); }
  for (const x of [56, 60.2, 63.8]) b.box(x, 0, 24.24, 0.2, 3, 0.1, '#22406f');
  f.solid(65.6, 0, 18.6, 0.7, 1.02, 2.6, 'doorWood'); b.box(65.6, 1.02, 18.6, 0.8, 0.05, 2.7, '#f1efeb');
  // Locker hall: black tracks and strip lights, wood lockers with blue niches, a blue slope on the other wall, tall dark glazing at the entrances.
  for (const [x0, x1] of [[25.3, 25.5], [30.4, 30.75], [35.2, 35.5]]) b.down(x0, 10, x1, 28, 2.985, '#17181b'); for (const z of [12.6, 16.4, 20.2, 24]) b.down(25.3, z, 35.5, z + 0.28, 2.986, '#8d8a86');
  for (let j = 0; j < 9; j++) for (const x of [27.9, 33]) { const z = 10.8 + j * 1.95; b.down(x - 0.75, z - 0.07, x + 0.75, z + 0.07, 2.983, '#ffffff', { glow: true }); }
  for (const z of [14, 18, 22, 26]) grille(30.57, z, 0.3, 1.5);
  for (let i = 0; i < 5; i++) { const blue = i % 2 === 1, z = 17.6 + i * 1.45, w = 1.45; if (blue) { b.side(25.31, z + 0.72, 25.31, z - 0.72, 0.1, 2.35, '#22457c'); b.box(25.5, 0, z, 0.42, 0.42, 1.45, '#22457c'); b.box(25.5, 2.27, z, 0.42, 0.08, 1.45, 'doorWood'); } else { b.box(25.5, 0.08, z, 0.42, 2.27, w, 'doorWood'); for (let r = 1; r < 5; r++) b.side(25.72, z + w / 2, 25.72, z - w / 2, 0.08 + r * 0.454, 0.095 + r * 0.454, '#5b4030'); for (const o of [-w / 4, 0, w / 4]) b.side(25.722, z + o + 0.007, 25.722, z + o - 0.007, 0.08, 2.35, '#5b4030'); for (let r = 0; r < 5; r++) for (const o of [-3, -1, 1, 3]) b.side(25.724, z + o * w / 8 + 0.05, 25.724, z + o * w / 8 - 0.05, 0.43 + r * 0.454, 0.455 + r * 0.454, '#2f2722'); } } f.block(25.2, 16.8, 25.75, 24.2);
  b.face([[35.505, 0.35, 21.6], [35.505, 0.11, 26.2], [35.505, 2.25, 26.2], [35.505, 2.25, 23.4]], '#2d5b97');
  for (const x of [28.3, 32.6]) for (const s of [-1, 1]) { const m = x + s * 1.32; b.side(m + 0.36, 27.9, m - 0.36, 27.9, 0.05, 2.9, '#18212e'); for (const o of [-0.36, 0.36]) b.box(m + o, 0, 27.88, 0.07, 2.9, 0.07, '#1b1c1f'); } for (const x of [28.3, 32.6]) { b.side(x + 0.95, 27.9, x - 0.95, 27.906, 2.28, 2.9, '#18212e'); b.box(x, 2.86, 27.88, 3.4, 0.07, 0.07, '#1b1c1f'); } b.box(30.45, 0, 27.8, 0.9, 3, 0.24, '#f2f0ec');
  // Offices: a white border with lamps around the tiles, air outlets, slanting blue on the east wall, the whiteboard room.
  for (const [x0, x1, z] of [[60.28, 62.1, 12.3], [51.6, 53.52, 12.3]]) { b.down(x0, 0.08, x1, z, 2.986, 'white'); for (let k = 0; k < 6; k++) b.lamp((x0 + x1) / 2, 1.2 + k * 1.95, 2.98); }
  for (const [x, z] of [[63.4, 3.4], [65.8, 5.9], [63.4, 8.2], [47.6, 2.6], [49.8, 5], [47.6, 7.4]]) vent(x, z); grille(64.9, 1.9, 0.6, 0.6); grille(48.6, 4, 0.6, 0.6);
  b.face([[66.91, 0.11, 0.6], [66.91, 0.11, 9.3], [66.91, 2.5, 9.3], [66.91, 1.75, 6.4]], '#79aad6'); b.face([[66.91, 0.11, 9.5], [66.91, 0.11, 12.3], [66.91, 2.95, 12.3], [66.91, 2.6, 9.5]], '#79aad6');
  b.face([[46.09, 0.11, 9.3], [46.09, 0.11, 3], [46.09, 2.5, 9.3]], '#79aad6');
  // Meeting room M113, and the wood cupboards along the inner corridor.
  b.side(60, 11, 60, 9.4, 1, 2.1, '#eef0f0'); b.side(59.4, 12.3, 54.4, 12.3, 0.1, 2.2, '#274a86'); b.side(58.6, 12.29, 55.6, 12.29, 0.9, 2, '#f4f5f5');
  b.box(55.4, 0, 6.5, 3, 2.96, 0.24, 'doorWood'); b.side(54.4, 6.63, 56.4, 6.63, 0.95, 1.75, '#c9a27e'); b.box(55.4, 0.9, 6.63, 2.1, 0.05, 0.08, '#efece7'); f.block(53.9, 6.3, 56.9, 6.66);
}
