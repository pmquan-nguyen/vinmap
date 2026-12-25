// Floor 2: the corridor with benches, the copper study rooms and classroom M205.
import { SEEN, STUDY, coreRooms, coreWalls } from './core.js';
import { hall } from './hall.js';

// The far part of the corridor, up to this x, is dark red.
const RED = 11.6;
export const looks = {
  f2red: { floor: 'vinyl', wall: '#a01f2a', ceil: '#7c1a22', h: 3 },
  f2study: { floor: 'darkvinyl', wall: '#274a86', ceil: 'f2copper', h: 2.5 },
};
export const surfaces = { // the tan metal of the frame, brushed lengthwise
  f2copper: [4, (g, r) => { g.fillStyle = '#c0957a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '232,196,172' : '132,94,74'},${0.02 + r() * 0.03})`; g.fillRect(0, r() * 512, 512, 1 + r() * 5); } }],
};

export const rooms = [...coreRooms(2),
  ['M206', 'class', 4.6, 0, 25.6, 12.2, ''], ['M251', 'marble', 0, 16.2, 4.6, 28, 'Phòng locker', SEEN], ['M205', 'class', 4.6, 16.2, 25.6, 28, 'Lớp học đa năng', SEEN], ['', 'f2red', 4.6, 12.2, RED, 16.2, 'Hành lang ghế dài', SEEN], ['', 'corridor', 0, 12.2, 25.6, 16.2, 'Hành lang ghế dài', SEEN], ['M256', 'plain', 39.5, 10, 46, 12.4, 'Phòng pantry', SEEN],
  ['M204', 'f2study', 37, 16.2, 41.4, 19.6, STUDY, SEEN], ['M203', 'f2study', 37, 19.6, 41.4, 23.6, STUDY, SEEN], ['M202', 'f2study', 37, 23.6, 41.4, 28, STUDY, SEEN], ['M250', 'plain', 41.4, 16.2, 46, 28, ''],
  ['M201', 'class', 46, 16.2, 67, 28, ''], ['M207', 'class', 46, 0, 60.2, 12.2, ''], ['M241', 'corridor', 60.2, 0, 67, 12.4, 'Sảnh nghỉ tầng 2', SEEN], ['', 'balcony', 67, 6.8, 82, 10, 'Ban công nhìn xuống sảnh lớn', SEEN], ['M284', 'void', 67, 10, 82, 28, 'Khoảng trống trên sảnh lớn', SEEN],
  ['M240', 'corridor', 25.6, 10, 46, 28, 'Khu sinh hoạt tầng 2', SEEN], ['', 'corridor', 46, 12.2, 67, 16.2, 'Hành lang tầng 2']];

export const walls = [...coreWalls(2, 29.7),
  [0, 0, 82, 0], [0, 28, 67, 28], [0, 0, 0, 28], [82, 0, 82, 6.8],
  [0, 12.2, 25.6, 12.2, [[2.1, 1.6, 'slit'], [6.4, 1.5, 'slit', 'M206'], [24, 1.5, 'slit', 'M206']]], [0, 16.2, 25.6, 16.2, [[2.4, 1.5, 'slit', 'M251'], [6.4, 1.5, 'slit', 'M205'], [24, 1.5, 'slit', 'M205']]], [4.6, 16.2, 4.6, 28], [25.6, 16.2, 25.6, 28],
  [37, 16.2, 46, 16.2, [[45.2, 1, 'grey', 'M250']]], [37, 19.6, 41.4, 19.6], [37, 23.6, 41.4, 23.6], [37, 19.6, 37, 28, [[20.4, 1, 'frameless', 'M203'], [24.4, 1, 'frameless', 'M202']], 'clear'], [41.4, 16.2, 41.4, 28], [46, 16.2, 46, 28],
  [46, 12.2, 60.2, 12.2, [[47.6, 1.5, 'slit', 'M207'], [58.9, 1.5, 'slit', 'M207']]], [60.2, 0, 60.2, 12.2], [46, 16.2, 67, 16.2, [[47.4, 1.5, 'slit', 'M201'], [65.2, 1.5, 'slit', 'M201']]], [67, 10, 67, 28]];

export const fire = [[5.1, 0.4], [26, 11.6], [25.95, 24.4], [13.8, 27.6], [37, 12.2], [57.8, 0.4], [66.6, 5.6], [59.6, 27.6]];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const sights = [['Hành lang ghế dài', 2, 27.6, 13.4, 4, 14], ['Lớp học đa năng M205', 2, 23.6, 17.6, 8, 21.5], ['Khu sinh hoạt M240', 2, 30.6, 17.8, 38, 19.4], ['Ban công sảnh lớn', 2, 70, 8.6, 78, 22]];

// What the photos show, on top of the plan.
export function detail(f) {
  hall(f, 2); corridor(f); lounge(f); studyRooms(f); classroom205(f); pantry(f); liftHall(f);
}

// A square air outlet and a round loudspeaker in a ceiling at height y.
function outlet(b, x, z, y) { ['#f3f2ef', '#8d8f92', '#f3f2ef', '#8d8f92', '#e6e5e2'].forEach((c, i) => { const r = 0.3 - i * 0.055; b.down(x - r, z - r, x + r, z + r, y - i * 0.002, c); }); }
function speaker(b, x, z, y) { b.face(Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * 0.13, y, z + Math.sin(i * 0.5236) * 0.13]), '#c9c8c5'); }
const socket = (b, x, y, z, w = 0.12, d = 0.02) => b.box(x, y, z, w, 0.09, d, '#ffffff');

// Seats in niches along both walls. The plan shows the walls set back between the doors.
function corridor(f) {
  const { b } = f, deep = 0.42;
  for (const [wall, s] of [[12.28, 1], [16.12, -1]]) for (const [x0, x1, red] of [[7.7, RED - 0.15, 1], [RED + 0.15, 22.6, 0]]) {
    const w = x1 - x0, m = (x0 + x1) / 2, at = o => wall + s * o, face = (y0, y1, paint, o) => b.side(...(s > 0 ? [x0, at(0.02), x1, at(0.02)] : [x1, at(0.02), x0, at(0.02)]), y0, y1, paint, o);
    face(0.1, 2.6, red ? '#8c1b25' : '#fdeccb');
    b.box(m, 2.6, at(deep / 2), w, 0.39, deep, red ? '#7c1a22' : '#f4ecdc'); // lowered edge that hides the light
    b.bar([x0 + 0.05, 2.58, at(0.08)], [x1 - 0.05, 2.58, at(0.08)], 0.05, red ? '#ff9a86' : '#ffe9bf', { led: true });
    for (const x of [x0 - 0.1, x1 + 0.1]) f.solid(x, 0, at(deep / 2), 0.2, 2.99, deep, red ? '#a01f2a' : '#f4ecdc');
    b.box(m, 0, at(0.17), w, 0.3, 0.3, red ? '#6d161f' : '#a57d60'); b.box(m, 0.3, at(0.2), w, 0.14, 0.4, red ? '#c0525a' : '#f1e9da'); f.block(x0, wall, x1, at(0.42));
    const n = Math.round(w / 0.75), k = w / n; for (let i = 0; i < n; i++) b.box(x0 + (i + 0.5) * k, 0.5, at(0.07), k - 0.05, 0.36, 0.1, red ? '#c0525a' : '#f6efe2');
  }
  for (let x = 5.6; x < RED; x += 2) b.lamp(x, 14.2, 2.985);
  for (const x of [15, 21]) outlet(b, x, 14.2, 2.985);
  // Card readers outside M205.
  for (const x of [5.4, 23]) b.box(x, 1.2, 16.1, 0.09, 0.2, 0.05, '#17181b');
}

// M240: only the strip in line with the corridor has the perforated ceiling, the rest is smooth.
function smooth(b, x0, z0, x1, z1) {
  b.down(x0, z0, x1, z1, 2.97, 'white'); const nx = Math.max(1, Math.round((x1 - x0) / 2.6)), nz = Math.max(1, Math.round((z1 - z0) / 2.4));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.lamp(x0 + (i + 0.5) * (x1 - x0) / nx, z0 + (j + 0.5) * (z1 - z0) / nz, 2.96, 0.1);
}
function lounge(f) {
  const { b } = f; smooth(b, 25.68, 10.08, 38.32, 12.2); smooth(b, 25.68, 17.4, 34.6, 27.92); outlet(b, 28.5, 14.2, 2.985);
  // Drinking fountain: bottle filler above, basin below, steel cooler beside it.
  const x = 25.68, z = 10.95, steel = '#8c9295'; b.box(x + 0.06, 1.02, z, 0.12, 0.5, 0.46, '#7b8184'); b.box(x + 0.13, 1.1, z, 0.02, 0.26, 0.24, '#2b2f32'); b.box(x + 0.13, 1.42, z, 0.02, 0.05, 0.3, '#c9ced1');
  b.box(x + 0.22, 0.86, z, 0.44, 0.14, 0.5, steel); b.up(x + 0.05, z - 0.2, x + 0.4, z + 0.2, 1.004, '#c9ced1'); b.box(x + 0.16, 0.5, z, 0.32, 0.36, 0.42, '#747a7d'); b.box(x + 0.14, 0.46, z - 0.52, 0.28, 0.5, 0.48, '#a3a7a8'); f.block(x, z - 0.76, x + 0.46, z + 0.25);
  // Switches and sockets on the wall of M205.
  for (const y of [1.3, 1.5]) b.box(25.7, y, 18.1, 0.03, 0.15, 0.36, '#1c1e21'); for (const o of [0.34, 0.46, 0.58]) b.box(25.69, 1.3, 18.1 - o, 0.02, 0.09, 0.09, '#2a2c2f'); b.box(25.69, 0.3, 18.6, 0.02, 0.09, 0.42, '#ffffff');
}

// M202 to M204 stand back behind one large folded copper-coloured frame. M204 has no glass front.
function studyRooms(f) {
  const { b } = f, cu = 'f2copper', X = 34.6, G = 36.98, fold = (p, tint) => b.face(p, cu, { tint });
  const light = '#ffffff', mid = '#e6dcd6', dark = '#a3958d', shade = '#c6b8b0';
  // Pillar: two front facets, the deep inner cheek, and the plain side along the corridor.
  fold([[X, 0, 16.32], [X - 0.12, 0, 16.85], [X, 3, 17.02], [X, 3, 16.2]], mid); fold([[X - 0.12, 0, 16.85], [X, 0, 17.35], [X, 2.7, 17.02], [X, 3, 17.02]], light);
  fold([[X, 0, 17.35], [G, 0, 16.55], [X, 2.7, 17.02]], dark); fold([[G, 0, 16.55], [G, 2.36, 16.55], [X, 2.7, 17.02]], shade);
  fold([[G, 0, 16.2], [X, 0, 16.32], [X, 3, 16.2], [G, 3, 16.2]], mid); f.block(X - 0.1, 16.2, G, 16.6); f.block(X - 0.1, 16.2, X + 0.6, 17.3);
  // Edge above, then the ceiling sloping down to the glass, folded once.
  fold([[X, 2.7, 17.02], [X, 2.7, 27.92], [X, 3, 27.92], [X, 3, 17.02]], light);
  const a = [X, 2.7, 17.02], c = [X, 2.7, 27.92], r0 = [G, 2.36, 16.55], r1 = [35.7, 2.42, 27.92], g1 = [G, 2.5, 27.92];
  fold([a, r0, r1], mid); fold([a, r1, c], shade); fold([r0, g1, r1], dark);
  b.side(37.02, 27.92, 37.02, 16.3, 2.3, 2.5, cu, { tint: dark }); // the same edge, seen from the rooms
  // Glass above the two doors, and the blue ends of the partitions.
  for (const z of [20.4, 24.4]) { b.side(37, z - 0.5, 37, z + 0.5, 2.22, 2.5, '#bcd3dc', { glass: true }); for (const y of [0.02, 2.14]) b.box(37, y, z - 0.42, 0.06, 0.1, 0.16, '#d5d8da'); }
  for (const z of [19.6, 23.6]) b.box(37, 0, z, 0.2, 2.5, 0.18, '#3b69ad');
  for (const [z0, z1] of [[16.2, 19.6], [19.6, 23.6], [23.6, 28]]) {
    const z = (z0 + z1) / 2; b.box(41.27, 1.0, z, 0.07, 0.85, 1.45, '#15171b'); b.box(41.3, 0.4, z + 0.2, 0.02, 0.09, 0.12, '#fff');
    b.down(38.6, z - 0.15, 39.8, z + 0.15, 2.488, '#ffffff', { glow: true }); b.down(38, z + 0.9, 38.8, z + 1.1, 2.488, '#8d8f92'); b.box(39.4, 1.15, z1 - 0.1, 0.1, 0.1, 0.02, '#fff');
  }
}

// M256: the sink runs along the far part of the north wall, round the corner to an open shelf.
function pantry(f) {
  const { b } = f, N = 10.08, E = 45.92, x0 = 43.9, top = '#f6f5f2', gap = '#6f5341', L = 0.6;
  f.solid((x0 + E) / 2, 0, N + L / 2, E - x0, 0.84, L, 'wood'); f.solid(E - L / 2, 0, 11, L, 0.84, 0.64, 'wood');
  b.box((x0 + E) / 2, 0.84, N + L / 2, E - x0 + 0.02, 0.04, L + 0.03, top); b.box(E - L / 2 - 0.01, 0.84, 11.01, L + 0.03, 0.04, 0.6, top);
  b.side(x0, N + 0.01, E, N + 0.01, 0.88, 1.42, '#f8f7f3'); b.side(E - 0.01, N, E - 0.01, 11.3, 0.88, 1.42, '#f8f7f3');
  // Wall cupboards with an open shelf below them.
  for (const [x, z, w, d] of [[(x0 + E) / 2, N + 0.18, E - x0, 0.36], [E - 0.18, 10.88, 0.36, 0.88]]) { b.box(x, 1.42, z, w, 0.03, d, 'wood'); b.box(x, 1.72, z, w, 1.24, d, 'wood'); }
  b.side(x0, N + 0.03, E, N + 0.03, 1.45, 1.72, gap); b.side(E - 0.03, N, E - 0.03, 11.32, 1.45, 1.72, gap); b.box(x0 + 0.015, 1.42, N + 0.18, 0.03, 0.32, 0.36, 'wood');
  // Joints between the doors.
  for (const x of [44.55, 45.2]) { b.box(x, 0.06, N + L + 0.002, 0.012, 0.74, 0.006, gap); b.box(x, 1.74, N + 0.362, 0.012, 1.2, 0.006, gap); }
  for (const [x, z, y, h] of [[E - L, 11, 0.06, 0.74], [E - 0.36, 10.9, 1.74, 1.2], [E - 0.55, 11.8, 2.1, 0.84]]) b.box(x - 0.002, y, z, 0.006, h, 0.012, gap);
  // Tall unit: a cupboard above open shelves.
  for (const z of [11.34, 12.28]) b.box(E - 0.275, 0, z, 0.55, 2.96, 0.04, 'wood'); b.box(E - 0.275, 2.06, 11.81, 0.55, 0.9, 0.9, 'wood'); for (const y of [0.42, 0.8, 1.2, 1.62]) b.box(E - 0.2, y, 11.81, 0.4, 0.06, 0.9, 'wood'); f.block(E - 0.55, 11.3, E, 12.32);
  // Sink, tap, air conditioner, sockets and the air outlet.
  b.box(44.5, 0.875, N + 0.31, 0.62, 0.012, 0.42, '#3a3c3f'); b.up(44.23, N + 0.14, 44.77, N + 0.48, 0.889, '#1e2022'); const t = '#d5d8da', y = 0.88; b.bar([44.5, y, N + 0.07], [44.5, y + 0.3, N + 0.07], 0.03, t); b.bar([44.5, y + 0.3, N + 0.07], [44.5, y + 0.3, N + 0.25], 0.03, t); b.bar([44.5, y + 0.3, N + 0.25], [44.5, y + 0.2, N + 0.25], 0.03, t);
  b.box(42.5, 2.2, N + 0.12, 0.95, 0.3, 0.24, '#fbfbfa'); b.box(42.5, 2.23, N + 0.245, 0.85, 0.05, 0.01, '#4b4e52'); for (const [x, h] of [[43.2, 0.35], [45.2, 1.15]]) socket(b, x, h, N + 0.02); outlet(b, 43.4, 11.3, 2.985);
}

// M241: smooth ceiling, the fire cabinet, and the concrete way through to the lift and the balcony.
function liftHall(f) {
  const { b } = f; smooth(b, 60.28, 0.08, 66.92, 12.2); for (const z of [3, 7.5]) { outlet(b, 65.4, z, 2.965); b.down(61, z - 0.12, 61.9, z + 0.12, 2.965, '#a9abad'); }
  b.box(66.86, 0.35, 5.1, 0.1, 1.25, 0.72, '#c22a26'); for (const o of [-0.17, 0.17]) b.box(66.8, 0.55, 5.1 + o, 0.02, 0.75, 0.2, '#e9d9d6'); b.box(66.8, 1.42, 5.1, 0.02, 0.1, 0.5, '#ffffff'); b.box(66.9, 1.7, 5.1, 0.02, 0.6, 0.3, '#f4f1ea');
  for (const z of [6.72, 10.08]) b.box(67, 0, z, 0.3, 3, 0.2, 'concrete'); b.box(67, 2.7, 8.4, 0.3, 0.3, 3.2, 'concrete');
  f.solid(66.7, 0, 12.3, 0.44, 2.97, 0.6, '#f1ebdf');
}

// Multipurpose classroom. The teaching side runs along the corridor, the raised seats along the windows.
function classroom205(f) {
  const { b } = f, x0 = 4.68, x1 = 25.52, wall = 16.28, end = 27.92, W = 22.4, H = 0.48, BACK = 25.3, NAVY = '#24406a', BLUE = '#44679a', PALE = '#f1f0f4', GREY = '#d9d7d3';
  // Blue floor and, above it, a navy ceiling with a white edge: both narrow towards the ends of the room.
  const strip = (d, e) => [[x0, wall], [x1, wall], [x1, 17.2 + e], [22 + e / 2, d + e], [8 - e / 2, d + e], [x0, 17.2 + e]];
  b.face(strip(18.8, 0).map(([x, z]) => [x, 0.006, z]).reverse(), 'bluevinyl'); b.face(strip(18.5, 0.45).map(([x, z]) => [x, 2.95, z]), '#f4f3f1'); b.face(strip(18.5, 0).map(([x, z]) => [x, 2.94, z]), '#1c355c');
  for (let x = 6.2; x < 24.6; x += 1.45) for (const z of [17.35, 17.85]) if (z < 17.6 || (x > 7 && x < 23)) b.lamp(x, z, 2.93, 0.085);
  for (const [p, q] of [[6.2, 12.4], [17.6, 23.8]]) { b.down(p, 16.38, q, 16.78, 2.932, '#b9bbbe'); b.down(p + 0.06, 16.44, q - 0.06, 16.72, 2.928, '#0f1013'); b.down(p + 0.06, 16.56, q - 0.06, 16.6, 2.924, '#a7a9ac'); }
  // Acoustic panels on the teaching wall: navy below, white above in two staggered rows with narrow blue ones between.
  const doors = f.wallDoors(2, 16.2), cut = (p, q, y0, y1, paint, o = 0) => { // leaves the doors open
    let parts = [[p, q]]; if (y0 < 2.4) for (const [d, w] of doors) parts = parts.flatMap(([u, v]) => [[u, Math.min(v, d - w / 2 - 0.12)], [Math.max(u, d + w / 2 + 0.12), v]]).filter(([u, v]) => v - u > 0.03);
    for (const [u, v] of parts) b.side(u, wall + 0.012 + o, v, wall + 0.012 + o, y0, y1, paint);
  };
  cut(x0, x1, 0.1, 2.4, '#b9bac2'); cut(x0, x1, 2.4, 2.94, '#b9bac2');
  for (let x = x0, i = 0; x < x1 - 0.1; x += 1.2, i++) {
    const e = Math.min(x + 1.19, x1), m = x + 0.6; cut(x, m - 0.01, 0.1, 0.98, NAVY, 0.004); cut(m, e, 0.1, 0.98, NAVY, 0.004);
    if (i % 3 === 1) { cut(x, m - 0.01, 1, 2.08, PALE, 0.004); cut(m, Math.min(m + 0.42, e), 1, 2.08, BLUE, 0.004); cut(m + 0.43, e, 1, 2.08, PALE, 0.004); } else cut(x, e, 1, 2.08, PALE, 0.004);
    if (i % 3 === 2) { cut(x, x + 0.36, 2.41, 2.94, BLUE, 0.004); cut(x, x + 0.36, 2.1, 2.4, BLUE, 0.004); cut(x + 0.37, e, 2.41, 2.94, PALE, 0.004); cut(x + 0.37, e, 2.1, 2.4, PALE, 0.004); } else { cut(x, e, 2.41, 2.94, PALE, 0.004); cut(x, e, 2.1, 2.41, PALE, 0.004); }
  }
  for (const x of [9.4, 21.2]) socket(b, x, 0.3, wall + 0.03);

  // Both ends: white panels, blue wedges around hanging screens. at(u, y, o): u to the right, o out of the wall.
  for (const east of [false, true]) {
    const at = east ? (u, y, o) => [x1 - o, y, wall + u] : (u, y, o) => [x0 + o, y, end - u], len = end - wall, poly = (p, paint, o = 0.02) => b.face(p.map(([u, y]) => at(u, y, o)), paint), u = z => east ? z - wall : end - z, quad = (p, q, y0, y1, paint, o) => poly([[p, y0], [q, y0], [q, y1], [p, y1]], paint, o);
    quad(0, len, 0.1, 1, GREY, 0.014); for (let p = 0; p < len - 0.1; p += 1.3) quad(p + 0.008, Math.min(p + 1.292, len), 1.01, 2.98, PALE, 0.014);
    for (const [z, y] of [[18.9, 1.5], [23.6, 1.75]]) {
      const c = u(z); poly([[c - 1.25, 2.98], [c - 1.05, 1.95], [c - 0.75, 2.98]], NAVY); poly([[c - 1.75, 2.05], [c - 1.3, 1.25], [c - 1.3, 2.05]], NAVY); poly([[c + 0.35, 1.01], [c + 1.25, 1.01], [c + 1.25, 1.9]], NAVY); poly([[c + 1.3, 2.98], [c + 1.8, 2.1], [c + 1.8, 2.98]], NAVY);
      const [sx, , sz] = at(c, 0, 0.11); b.box(sx, y, sz, 0.07, 0.72, 1.25, '#15171b'); for (const o of [-0.12, 0.12]) { const [px, , pz] = at(c + o, 0, 0.05); b.bar([px, y + 0.5, pz], [px, 2.99, pz], 0.045, '#23262b'); }
    }
  }
  // Screens between the windows.
  for (const x of [10.6, 16.6, 22.6]) { b.box(x, 1.62, end - 0.1, 1.15, 0.68, 0.07, '#15171b'); for (const o of [-0.12, 0.12]) b.bar([x + o, 2.2, end - 0.05], [x + o, 2.99, end - 0.05], 0.045, '#23262b'); }

  // Raised seating behind a low perforated wall, with one flight of steps in the middle.
  const P = 14.2, Q = 16, S = W + 0.9; for (const r of [[x0, W, P, end], [Q, W, x1, end], [P, S, Q, end]]) { b.up(...r, H, 'vinyl'); f.raised.push([...r, H]); }
  for (const i of [0, 1]) { const z = W + i * 0.45, y = H * (i + 1) / 3; b.box((P + Q) / 2, 0, z + 0.225, Q - P, y, 0.45, '#bdbbb6'); b.box((P + Q) / 2, y - 0.03, z + 0.02, Q - P, 0.034, 0.05, '#8d8b87'); f.raised.push([P, z, Q, z + 0.45, y]); } b.side(P, S, Q, S, H * 2 / 3, H, '#bdbbb6');
  for (const x of [P, Q]) f.solid(x, 0, W + 0.4, 0.14, 1.42, 1, GREY);
  const front = (p, q, h) => { b.box((p + q) / 2, 0, W, q - p, h, 0.18, 'pegs'); b.box((p + q) / 2, h, W, q - p, 0.035, 0.26, '#f6f5f2'); };
  for (const s of [-1, 1]) {
    let u = s < 0 ? P : Q; const stop = s < 0 ? x0 : x1, run = (len, fn) => { const v = s < 0 ? Math.max(stop, u - len) : Math.min(stop, u + len); if (Math.abs(v - u) > 0.05) fn(Math.min(u, v), Math.max(u, v)); u = v; };
    const full = (p, q) => front(p, q, 1.38), glass = (p, q) => { front(p, q, 0.82); b.side(p, W, q, W, 0.86, 1.38, '#a9cfc4', { glass: true }); b.bar([p, 1.38, W], [q, 1.38, W], 0.02, '#cfe3dc'); }, tv = (p, q) => { front(p, q, 0.6); b.box((p + q) / 2, 0.66, W + 0.03, q - p - 0.06, 0.74, 0.07, '#15171b'); };
    run(0.5, full); run(0.95, tv); run(1.5, (p, q) => { full(p, q); b.box((p + q) / 2, 0.42, W - 0.1, 0.42, 0.1, 0.02, '#ffffff'); }); run(1.1, glass); run(2.3, (p, q) => { full(p, q); b.box((p + q) / 2, 0.42, W - 0.1, 0.42, 0.1, 0.02, '#ffffff'); }); run(1.3, glass); run(9, full);
    f.block(s < 0 ? x0 : Q, W - 0.1, s < 0 ? P : x1, W + 0.1);
  }
  f.maybe(true, () => { // a second row is likely, but no photo looks over the wall
    b.up(x0, BACK, x1, end, H + 0.32, 'vinyl'); b.side(x1, BACK, x0, BACK, H, H + 0.32, GREY); f.raised.push([x0, BACK, x1, end, H + 0.32]); for (const x of [6, (P + Q) / 2, 24.2]) { b.box(x, H, BACK - 0.2, 1.6, 0.16, 0.4, '#c9c7c2'); f.raised.push([x - 0.8, BACK - 0.4, x + 0.8, BACK, H + 0.16]); }
  });

  // Lectern, its open side with slats towards the wall.
  const lx = 15.1, lz = 17.9; f.solid(lx, 0, lz, 1.05, 1.02, 0.6, 'wood'); for (const o of [-0.51, 0.51]) b.box(lx + o, 1.02, lz, 0.04, 0.12, 0.6, 'wood'); b.box(lx, 1.02, lz + 0.28, 1.05, 0.12, 0.04, 'wood'); for (let i = 0; i < 6; i++) b.box(lx, 0.14 + i * 0.14, lz - 0.305, 0.9, 0.05, 0.01, '#4a3527');
  // On the ceiling: air outlets, loudspeakers, projectors and orbit fans.
  for (const x of [7.2, 11.4, 18.8, 23]) { outlet(b, x, 20.4, 2.985); outlet(b, x + 0.6, 24.6, 2.985); speaker(b, x + 1.2, 19.9, 2.985); }
  for (const x of [10.2, 20]) { b.box(x, 2.6, 21.2, 0.42, 0.14, 0.32, '#f7f7f6'); b.cyl(x + 0.1, 2.64, 21.0, 0.04, 0.06, '#22262b', {}, 8); b.bar([x, 2.74, 21.2], [x, 3, 21.2], 0.05, '#cfd2d4'); }
  for (const [x, z] of [[8.6, 22], [13, 22], [17.2, 22], [21.8, 22]]) { b.box(x, 2.86, z, 0.16, 0.14, 0.16, '#eceae6'); b.bar([x, 2.86, z], [x, 2.72, z - 0.14], 0.05, '#dcdad6'); const ring = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.6283) * 0.2, 2.64 + Math.sin(i * 0.6283) * 0.18, z - 0.2 - Math.sin(i * 0.6283) * 0.08]); ring.forEach((p, i) => { b.bar(p, ring[(i + 1) % 10], 0.014, '#d3d1cc'); if (i % 2) b.bar(p, [x, 2.64, z - 0.2], 0.02, '#e6e4df'); }); }
}
