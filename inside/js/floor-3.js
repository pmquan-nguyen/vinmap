// Floor 3: the big classroom M306. The two extinguisher stands in it are drawn in room306.
import { SEEN, STUDY, coreRooms, coreWalls } from './core.js';

export const rooms = [...coreRooms(3),
  ['M361', 'plain', 0, 12.2, 4.6, 28, ''], ['M306', 'f3forum', 4.6, 0, 25.5, 28, 'Lớp học đa năng', SEEN], ['M360', 'plain', 25.5, 10, 28.5, 15.8, 'Tiền sảnh M306', SEEN], ['M351', 'plain', 25.5, 15.8, 28.5, 22.3, ''], ['M350', 'plain', 25.5, 22.3, 28.5, 28, ''], ['M356', 'plain', 39.5, 10, 46, 12.4, ''],
  ['M305', 'bluedark', 41.4, 16.2, 46, 19.8, STUDY], ['M304', 'bluedark', 41.4, 19.8, 46, 23.7, STUDY], ['M303', 'bluedark', 41.4, 23.7, 46, 28, STUDY], ['M340', 'corridor', 28.5, 10, 46, 28, 'Khu sinh hoạt tầng 3'],
  ['M307', 'class', 46, 0, 67, 12.2, ''], ['M302', 'class', 46, 16.2, 67, 28, ''], ['M301', 'class', 67, 16.2, 82, 28, ''], ['M341', 'corridor', 67, 6.8, 82, 16.2, 'Khu sinh hoạt phía đông'], ['', 'corridor', 46, 12.2, 67, 16.2, 'Hành lang tầng 3']];

export const walls = [...coreWalls(3, 32.3),
  [0, 0, 82, 0], [0, 28, 82, 28], [0, 0, 0, 28], [82, 0, 82, 28],
  [0, 12.2, 4.6, 12.2, [[2.3, 1.6, 'slit']]], [4.6, 12.2, 4.6, 28, [[24.4, 1.5, 'slit', 'M306']]], [25.5, 10, 25.5, 28, [[14.2, 1.6, 'slit', 'M306'], [26.9, 0.9, 'wood', 'M350']]], [28.5, 10, 28.5, 28, [[14.2, 1.6, 'slit']]], [25.5, 15.8, 28.5, 15.8, [[27.5, 0.9, 'wood', 'M351']]], [25.5, 22.3, 28.5, 22.3],
  [41.4, 16.2, 46, 16.2], [41.4, 16.2, 41.4, 28, [[17, 1, 'frameless', 'M305'], [20.7, 1, 'frameless', 'M304'], [24.6, 1, 'frameless', 'M303']], 'clear'], [41.4, 19.8, 46, 19.8], [41.4, 23.7, 46, 23.7], [46, 16.2, 46, 28],
  [46, 12.2, 67, 12.2, [[47.6, 1.5, 'slit', 'M307'], [65.3, 1.5, 'slit', 'M307']]], [67, 6.8, 67, 12.2], [46, 16.2, 82, 16.2, [[47.6, 1.5, 'slit', 'M302'], [65.4, 1.5, 'slit', 'M302'], [68.6, 1.5, 'slit', 'M301'], [80.4, 1.5, 'slit', 'M301']]], [67, 16.2, 67, 28]];

export const fire = [[28.9, 24.3], [38.4, 12.8], [54.6, 15.8], [58.8, 0.4], [59.2, 27.6], [67.5, 27.5]];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const sights = [['Lớp học đa năng M306', 3, 7.2, 1.6, 20, 18], ['Trên bục M306', 3, 23.4, 14.2, 6, 15]];

// M306 lies three steps below its doors: doors stand at 0, the main floor at LOW. Heights and depths are measured
// from one photograph against a person in it, so they are estimates. HIGH is the ceiling.
const LOW = -0.45, HIGH = 6.55, BLUE = '#697a98', UNDER = '#4b5872', FRAME = '#8493b0', SHADE = { tint: '#dadee6' };
export const looks = { f3forum: { floor: 'none', wall: 'f3fabric', ceil: 'none', h: HIGH } };
export const surfaces = {
  // Carpet tiles: angular patches, each hatched in its own direction.
  f3carpet: [2.8, (g, r) => {
    g.fillStyle = '#8b8a8c'; g.fillRect(0, 0, 512, 512); const tone = ['#5c5b60', '#a9a8a8', '#6d6c70', '#b7b5b3', '#7c7b7f'];
    for (let i = 0; i < 120; i++) {
      const x = r() * 512, y = r() * 512, a = r() * 6.28, l = 34 + r() * 60, w = 14 + r() * 26, bend = (r() - 0.5) * 30, marks = Array.from({ length: 70 }, () => [r(), r(), 3 + r() * 6]);
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        if (x + dx < -100 || x + dx > 612 || y + dy < -100 || y + dy > 612) continue;
        g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.beginPath(); g.moveTo(-l, 0); g.lineTo(-l * 0.3, -w); g.lineTo(l, bend - w * 0.4); g.lineTo(l * 0.5, bend + w); g.lineTo(-l * 0.5, w * 0.8); g.closePath(); g.clip();
        g.globalAlpha = 0.5; g.fillStyle = tone[i % 5]; g.fillRect(-l, -80, 2 * l, 160); g.fillStyle = tone[(i + 1) % 5]; for (const [p, q, s] of marks) g.fillRect((p * 2 - 1) * l, (q * 2 - 1) * w * 1.4, s, 1.6); g.restore();
      }
    }
  }],
  // Blue acoustic boards with fine joints.
  f3fabric: [2.4, (g, r) => { g.fillStyle = BLUE; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(30,40,62,.14)' : 'rgba(190,204,228,.12)'; g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 1); } g.fillStyle = 'rgba(38,48,72,.55)'; g.fillRect(0, 0, 512, 2); g.fillRect(0, 0, 2, 512); g.fillRect(256, 0, 2, 512); }],
  // Squares of fine holes with plain bands between them.
  f3holes: [1.3, g => { g.fillStyle = '#d2cfcc'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#7f7d7d'; for (const x of [0, 256]) for (const y of [0, 256]) for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { g.beginPath(); g.arc(x + 30 + i * 14, y + 30 + j * 14, 3.4, 0, 7); g.fill(); } }],
};

// What the photos show, on top of the plan.
export function detail(f) {
  const { b } = f; room306(f);
  b.box(25.62, 1.12, 15.32, 0.05, 0.24, 0.1, '#17181b'); // the card reader beside M306's door
  f.maybe(true, () => {
    // No photograph of these: study rooms like the ones a floor below, classrooms like M205.
    for (const z of [19.8, 23.7]) b.box(41.4, 0, z, 0.18, 2.8, 0.18, '#3b69ad');
    for (const [z, w] of [[18, 1.5], [21.8, 1.7], [25.9, 1.7]]) b.side(45.9, z - w / 2, 45.9, z + w / 2, 1, 1.95, '#c9c6c0');
    classroom(f, 46, 67, 16.2, 1); classroom(f, 67, 82, 16.2, 1); classroom(f, 46, 67, 12.2, -1);
  });
}

// The front wall on the corridor side at z, seen from side s: a blue strip on the floor, panels, a screen and a lectern.
function classroom(f, x0, x1, z, s) {
  const { b } = f, p0 = x0 + 0.1, p1 = x1 - 0.1, at = z + s * 0.1;
  const wall = (p, q, o, y0, y1, c) => b.side(...(s > 0 ? [p, at + o, q, at + o] : [q, at - o, p, at - o]), y0, y1, c);
  b.up(p0, s > 0 ? at : z - 2.4, p1, s > 0 ? z + 2.4 : at, 0.006, 'bluevinyl');
  const free = (p, q) => !f.wallDoors(3, z).some(([d, w]) => d + w / 2 > p - 0.6 && d - w / 2 < q + 0.1);
  for (let x = p0 + 0.05, i = 0; x + 1.25 < p1; x += 1.3, i++) if (free(x, x + 1.25)) { wall(x, x + 1.25, 0.01, 0.1, 0.95, '#1f3f70'); wall(x, x + 1.25, 0.01, 0.97, 2.8, i % 3 === 1 ? '#3a66a0' : '#f0f0f4'); }
  const m = (x0 + x1) / 2; wall(m - 1, m + 1, 0.05, 1.25, 2.4, '#14171c'); f.solid(m - 2.6, 0, z + s * 1.5, 0.8, 1.05, 0.55, 'wood');
}

function room306(f) {
  const { b } = f, W = 'doorWood', C = 'f3carpet', F = 'f3fabric', BLACK = '#1b1c1f', DARK = '#3a393c';
  const X0 = 4.68, X1 = 25.42, Z0 = 0.08, Z1 = 27.92, EDGE = 18.7, GAP = [12.1, 14.5], SCREEN = 5.9, S0 = 4, S1 = 23;
  // Faces that look west, east, north (to z = 0) and south; p is the lower coordinate, q the higher one.
  const west = (x, p, q, y0, y1, c, o) => b.side(x, p, x, q, y0, y1, c, o), east = (x, p, q, y0, y1, c, o) => b.side(x, q, x, p, y0, y1, c, o);
  const north = (z, p, q, y0, y1, c, o) => b.side(q, z, p, z, y0, y1, c, o), south = (z, p, q, y0, y1, c, o) => b.side(p, z, q, z, y0, y1, c, o);

  // Floors. The gap in the low wall holds three steps.
  b.up(X0, Z0, EDGE, Z1, LOW, C); f.raised.push([4.6, 0, EDGE, 28, LOW], [EDGE, 0, 25.6, GAP[0], 0], [EDGE, GAP[1], 25.6, 28, 0], [EDGE + 0.6, GAP[0], 25.6, GAP[1], 0]);
  b.up(EDGE, Z0, 25.5, GAP[0], 0, C); b.up(EDGE, GAP[1], 25.5, Z1, 0, C); b.up(EDGE + 0.6, GAP[0], 25.5, GAP[1], 0, C);
  for (const [i, x] of [EDGE, EDGE + 0.3, EDGE + 0.6].entries()) {
    const y = LOW + 0.15 * (i + 1); west(x, ...GAP, y - 0.15, y, DARK); west(x - 0.004, ...GAP, y - 0.02, y, '#b9b6b2');
    if (i < 2) { b.up(x, GAP[0], x + 0.3, GAP[1], y, '#4d4c50'); f.raised.push([x, GAP[0], x + 0.3, GAP[1], y]); }
  }
  south(GAP[0], EDGE, EDGE + 0.6, LOW, 0, DARK); north(GAP[1], EDGE, EDGE + 0.6, LOW, 0, DARK);
  // Low wood walls with a pale cap and sockets.
  for (const [p, q, sockets] of [[Z0, GAP[0], [2.5, 6.2, 10]], [GAP[1], 27.6, [16.8, 20, 23, 26]]]) {
    b.box(EDGE + 0.04, LOW, (p + q) / 2, 0.16, 1.14, q - p, W); b.box(EDGE + 0.04, 0.69, (p + q) / 2, 0.22, 0.035, q - p + 0.03, '#d9bfa2'); f.block(EDGE - 0.04, p, EDGE + 0.12, q);
    for (const z of sockets) for (let i = 0; i < 4; i++) west(EDGE - 0.05, z + i * 0.12, z + i * 0.12 + 0.1, -0.12, 0, '#f1efea');
  }

  // Ceiling: bands of perforated squares, dark gaps with grilles and twin spots, rows of small lights.
  b.down(4.6, 0, 25.5, 28, HIGH, 'f3holes');
  for (const [i, x] of [6.35, 9.65, 12.95, 16.25, 19.55, 22.85].entries()) {
    b.down(x - 0.18, 0.1, x + 0.18, 27.1, HIGH - 0.015, '#131418');
    for (let z = 2, k = 0; z < 26.5; z += 1.7, k++) {
      if (k % 2) { b.down(x - 0.13, z - 0.8, x + 0.13, z + 0.8, HIGH - 0.02, '#34363b'); for (const o of [-0.07, 0, 0.07]) b.down(x + o - 0.012, z - 0.8, x + o + 0.012, z + 0.8, HIGH - 0.024, '#7b7d82'); } else for (const o of [-0.09, 0.09]) b.lamp(x, z + o, HIGH - 0.024, 0.06);
    }
    for (const o of i < 5 ? [1.1, 2.2] : [1.1]) for (let z = 1.3; z < 27; z += 1.85) b.lamp(x + o, z, HIGH - 0.012, 0.1);
  }

  // The wall with the doors: a blue band above, a deep wood portal around the double door, two screens.
  const band = 24.65, under = 4.15, high = 4.75, back = X1 - 0.06, [p0, p1, i0, i1] = [12.1, 16.3, 12.85, 15.55], front = 24.35, top = 4.25, inner = 3.6;
  west(band, 0.1, 27.2, under, HIGH, F); b.down(band, 0.1, X1, 27.9, under, UNDER);
  west(front, p0, i0, 0, top, W); west(front, i1, p1, 0, top, W); west(front, i0, i1, inner, top, W); b.up(front, p0, band, p1, top, W); north(p0, front, X1, 0, top, W); south(p1, front, X1, 0, top, W);
  south(i0, front, X1, 0, inner, W); north(i1, front, X1, 0, inner, W); b.down(front, i0, X1, i1, inner, W);
  for (const [p, q, y] of [[i0, 13.36, 0], [15.04, i1, 0], [13.36, 15.04, 2.34]]) west(X1 - 0.02, p, q, y, inner, W);
  for (const [p, q] of [[p0, i0], [i1, p1]]) { f.block(front, p, X1, q); for (const y of [1.45, 2.9]) west(front - 0.004, p, q, y, y + 0.012, '#6d4c38'); }
  // The lower wall, set back under the band, left open at the two doors.
  for (const [p, q, y] of [[Z0, p0, 0], [p1, 26.4, 0], [26.4, 27.4, 2.32], [27.4, Z1, 0]]) west(back, p, q, y, under, F, SHADE);
  for (const z of [7.4, 21.4]) { b.box(X1 - 0.1, 1.15, z, 0.2, 1.75, 2.9, FRAME); west(X1 - 0.215, z - 1.08, z + 1.08, 1.4, 2.62, '#0e1013'); }
  for (const z of [11.2, 17]) for (let i = 0; i < 4; i++) west(back - 0.01, z + i * 0.13, z + i * 0.13 + 0.1, 1.15, 1.27, '#e4e6e8');

  // The window wall at z, seen from side dir: tall windows over wood panels, set back between blue piers.
  const windows = (z, dir) => {
    const wall = dir < 0 ? north : south, pier = z + dir * 0.2, bars = z + dir * 0.03, floor = x => x < EDGE ? LOW : 0;
    let x = X0; const run = to => { for (const [p, q] of [[x, Math.min(to, EDGE)], [Math.max(x, EDGE), to]]) if (q > p) wall(pier, p, q, floor(p), high, F, SHADE); };
    for (const [p, q, t = high - 0.02] of [[6.75, 8.15], [8.75, 10.2], [11.4, 12.75], [13.4, 14.75], [17.4, 18.5], [19, 20.3], [23.9, 25.2, 3.45]]) {
      const lo = p < EDGE ? 0.82 : 0.75, ground = floor(p); run(p); x = q; wall(z, p, q, ground, lo, W); wall(z, p, q, lo, t, '#101620', { glow: true }); if (t < high - 0.1) { wall(pier, p, q, t, high, F, SHADE); b.down(p, Math.min(z, pier), q, Math.max(z, pier), t, BLUE); }
      for (const k of [p, q]) b.side(...((k === p) === (dir > 0) ? [k, z + dir * 0.2, k, z] : [k, z, k, z + dir * 0.2]), ground, t, BLUE);
      for (const k of [p + 0.04, (p + q) / 2, q - 0.04]) b.bar([k, lo, bars], [k, t, bars], 0.08, BLACK); for (const y of [lo + 0.04, lo + (t - lo) * 0.52, t - 0.04]) b.bar([p, y, bars], [q, y, bars], 0.08, BLACK);
      b.box((p + q) / 2, t - 0.12, z + dir * 0.12, q - p, 0.12, 0.14, '#e3dfd6'); // the rolled-up blind
    }
    run(X1); const edge = z + dir * 0.72; wall(edge, X0, band, high, HIGH, F); b.down(X0, Math.min(edge, z), band, Math.max(edge, z), high, UNDER);
    // A column that carries a screen.
    const c = z + dir * 0.45, s = c + dir * 0.6; b.box(16.15, LOW, c, 1.9, HIGH - LOW, 1, F); f.block(15.2, c - 0.5, 17.1, c + 0.5); b.box(16.15, 0.85, s, 2.9, 1.75, 0.22, FRAME); wall(s + dir * 0.115, 15.05, 17.25, 1.1, 2.35, '#0e1013');
  };
  const bottles = (x, y, z) => { for (const o of [-0.1, 0.1]) { b.cyl(x + o, y, z, 0.075, 0.46, '#cf2a26', {}, 10); b.cyl(x + o, y + 0.46, z, 0.03, 0.1, '#222', {}, 6); } f.block(x - 0.2, z - 0.1, x + 0.2, z + 0.1); };
  windows(Z1 - 0.02, -1); bottles(14.85, LOW, 27.5); bottles(21, 0, 27.5);

  // Front wall: a white frame around blue with two large dark screens, over a dark base that is set back.
  east(SCREEN, S0, S1, LOW + 0.55, HIGH, '#efece6'); east(SCREEN + 0.02, S0 + 0.5, S1 - 0.5, 0.45, 4.7, F); for (const z of [8.7, 18.3]) east(SCREEN + 0.035, z - 3.2, z + 3.2, 0.95, 4.2, '#14161a');
  b.down(SCREEN - 0.35, S0, SCREEN, S1, LOW + 0.55, '#d9d6d0'); east(SCREEN - 0.35, S0, S1, LOW, LOW + 0.55, '#3d4c6c'); north(S0, X0, SCREEN, LOW, HIGH, F); south(S1, X0, SCREEN, LOW, HIGH, F); f.block(4.6, S0, SCREEN, S1);
  // Lectern, with a slotted back towards the screens.
  const x = 7.7, z = 11.2; f.solid(x, LOW, z, 0.78, 1, 0.95, W); b.box(x + 0.36, LOW + 1, z, 0.05, 0.16, 0.95, W); for (const o of [-0.45, 0.45]) b.box(x + 0.05, LOW + 1, z + o, 0.68, 0.12, 0.05, W);
  for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) west(x - 0.395, z - 0.38 + k * 0.2, z - 0.24 + k * 0.2, LOW + 0.14 + i * 0.11, LOW + 0.18 + i * 0.11, '#2b2624');

  f.maybe(true, () => {
    // Not in the photograph: the wall behind the camera, copied from the window wall, and the steps from M361's door.
    windows(Z0 + 0.02, 1); bottles(23.6, 0, 0.42); east(X0, Z0, S0, LOW, 0, F); east(X0, S1, Z1, LOW, 0, F);
    for (const [p, q, y] of [[X0, 5.5, 0], [5.5, 5.8, -0.15], [5.8, 6.1, -0.3]]) { b.up(p, 23.3, q, 25.5, y, C); east(q, 23.3, 25.5, y - 0.15, y, DARK); south(25.5, p, q, LOW, y, W); north(23.3, p, q, LOW, y, W); f.raised.push([p - 0.1, 23.3, q, 25.5, y]); }
  });
}
