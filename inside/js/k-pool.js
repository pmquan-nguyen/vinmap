// Sports complex K, part 5: z 27 to 62 on floor 1: the pool hall, and the changing rooms at x 0 to 9.
// Published: a 50 by 25 m pool, 1.2 to 1.8 m deep, 8 lanes. Guesses: the hall (62 x 35 x 11 m), the width of each deck,
// which end is deep, the stand's rows, the door's place, the way through the stand and the changing rooms.
// The lane width is 25 / 8 m; VinUni's "1.6 m" does not add up to 25 m.
import { SEEN } from './core.js';
import { BLACK, STEEL, pane } from './kit.js';

const POOL = { x0: 15, x1: 65, z0: 33, z1: 58 }, LANE = (POOL.z1 - POOL.z0) / 8;
const WHITE = '#f4f5f3', BLUE = '#6fa9d0', NAVY = '#1f3a73', LINE = '#1d3a45';
const depth = x => 1.2 + 0.6 * (x - POOL.x0) / (POOL.x1 - POOL.x0);

function deck(f) {
  const { b } = f, { x0, x1, z0, z1 } = POOL;
  for (const r of [[9, 27, 71, z0], [9, z1, 71, 62], [9, z0, x0, z1], [x1, z0, 71, z1]]) b.up(...r, 0, 'kpooltile');
  // The grey band along both long sides, and the overflow grate around the water.
  for (const z of [z0 - 1.7, z1 + 0.8]) b.up(x0 - 2, z, x1 + 2, z + 0.9, 0.004, '#9a9c9b');
  for (const r of [[x0 - 0.35, z0 - 0.35, x1 + 0.35, z0], [x0 - 0.35, z1, x1 + 0.35, z1 + 0.35], [x0 - 0.35, z0, x0, z1], [x1, z0, x1 + 0.35, z1]]) b.up(...r, 0.006, '#d5d8d6');
  for (let x = x0; x < x1; x += 0.25) for (const z of [z0 - 0.33, z1 + 0.03]) b.up(x, z, x + 0.07, z + 0.3, 0.008, '#8f9493');
  f.block(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
}

function basin(f) {
  const { b } = f, { x0, x1, z0, z1 } = POOL, a = -depth(x0), c = -depth(x1), tile = '#8cc3c9';
  b.face([[x0, a, z1], [x1, c, z1], [x1, c, z0], [x0, a, z0]], '#74b2bb');
  b.face([[x0, a, z0], [x1, c, z0], [x1, 0, z0], [x0, 0, z0]], tile);
  b.face([[x1, c, z1], [x0, a, z1], [x0, 0, z1], [x1, 0, z1]], tile);
  b.side(x0, z1, x0, z0, a, 0, tile); b.side(x1, z0, x1, z1, c, 0, tile);
  // On the bottom: a dark line with a T at both ends in each lane, and rows of small lamps.
  const bed = x => -depth(x) + 0.012, strip = (p, q, za, zb, paint, opt) => b.face([[p, bed(p), zb], [q, bed(q), zb], [q, bed(q), za], [p, bed(p), za]], paint, opt);
  for (let i = 0; i < 8; i++) {
    const z = z0 + (i + 0.5) * LANE;
    strip(x0 + 2, x1 - 2, z - 0.16, z + 0.16, LINE);
    for (const x of [x0 + 2, x1 - 2.4]) strip(x, x + 0.4, z - 0.75, z + 0.75, LINE);
    for (const s of [-1, 1]) for (let x = x0 + 3; x < x1 - 3; x += 2) strip(x, x + 0.55, z + s * 0.95 - 0.05, z + s * 0.95 + 0.05, '#e9fbff', { glow: true });
  }
  // Water: a thin tint that the bottom shows through.
  b.up(x0, z0, x1, z1, -0.14, '#2f93ad', { glass: true });
  // The bright windows mirrored in the water: faint broken streaks along the window side and the far end.
  const shine = (p, q, za, zb) => b.up(p, za, q, zb, -0.13, '#ffffff', { glass: true });
  for (let i = 0; i < 13; i++) {
    const x = 11.4 + i * 4.75 + (i % 2) * 0.08;
    for (const dx of [-0.9, 0, 0.9]) { const p = Math.max(x + dx - 0.33, x0), q = Math.min(x + dx + 0.33, x1); if (q > p) for (const [za, zb] of [[z1 - 1.5, z1 - 0.05], [z1 - 3.6, z1 - 1.9]]) shine(p, q, za, zb); }
  }
  for (let z = 35.5; z < z1; z += 4.5) for (const dz of [-0.8, 0, 0.8]) for (const [p, q] of [[x1 - 2.2, x1 - 0.05], [x1 - 5, x1 - 2.8]]) shine(p, q, z + dz - 0.3, z + dz + 0.3);
  // Lane ropes; the far half of the middle one is yellow.
  for (let i = 1; i < 8; i++) for (let k = 0; k < 50; k++) {
    const paint = i === 4 && k > 27 ? (k % 2 ? '#e0a92e' : '#c98a1f') : k % 2 ? '#c92f2a' : '#9e1f22';
    b.box(x0 + k + 0.5, -0.19, z0 + i * LANE, 0.94, 0.11, 0.13, paint);
  }
  // Steel ladders.
  for (const x of [x0 + 4, x1 - 4]) for (const [z, s] of [[z0, -1], [z1, 1]]) for (const d of [-0.3, 0.3]) {
    b.bar([x + d, -0.7, z - s * 0.1], [x + d, 0.75, z - s * 0.1], 0.045, STEEL); b.bar([x + d, 0.75, z - s * 0.1], [x + d, 0.75, z + s * 0.4], 0.045, STEEL); b.bar([x + d, 0.75, z + s * 0.4], [x + d, 0, z + s * 0.4], 0.045, STEEL);
  }
}

// A lifebuoy flat on a wall that faces -z.
function buoy(f, x, y, z) {
  const at = (a, r) => [x - Math.cos(a) * r, y + Math.sin(a) * r, z];
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = a + Math.PI / 6; f.b.face([at(a, 0.38), at(c, 0.38), at(c, 0.23), at(a, 0.23)].reverse(), i % 3 ? '#d8352b' : '#ffffff'); }
}

function windows(f) {
  const { b } = f;
  // The long wall with the two rows of windows, between white piers.
  for (let i = 0; i < 13; i++) {
    const x = 11.4 + i * 4.75;
    if (x + 1.4 > 70.8) break;
    pane(f, x + 1.35, 61.92, x - 1.35, 61.92, 0.15, 4.5, { cols: 3, rows: 4, bar: 0.08 });
    pane(f, x + 1.35, 61.92, x - 1.35, 61.92, 6.1, 9, { cols: 3, rows: 3, bar: 0.08 });
    const p = x + 2.37;
    if (p < 70.5) { f.solid(p, 0, 61.72, 0.75, 11, 0.4, '#dcdfdb'); b.box(p, 0, 61.72, 0.77, 1.2, 0.42, BLUE); if (i % 3 === 1) buoy(f, p, 1.75, 61.5); }
  }
  b.box(40, 5.15, 61.7, 62, 0.35, 0.45, WHITE);
  // The far end.
  for (let i = 0; i < 7; i++) {
    const z = 31 + i * 4.5, door = i === 5;
    pane(f, 70.92, z - 1.2, 70.92, z + 1.2, door ? 0.03 : 0.15, 3.9, { cols: door ? 2 : 3, rows: door ? 2 : 4, bar: door ? 0.12 : 0.08 });
    pane(f, 70.92, z - 1.2, 70.92, z + 1.2, 5.9, 8.5, { cols: 3, rows: 3, bar: 0.08 });
    if (door) f.plate([70.88, z], false, -1, 4.05, 0.8, 0.4, (g, w, h) => { g.fillStyle = '#12813f'; g.fillRect(0, 0, w, h); g.fillStyle = '#eafff0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 64px sans-serif'; g.fillText('EXIT', w / 2, h / 2); });
  }
  b.box(70.75, 4.9, 44.5, 0.35, 0.3, 35, WHITE);
  // Fire cabinets and a long pole by the far corner.
  for (const z of [33.3, 56]) { f.solid(70.78, 0.45, z, 0.24, 1.2, 0.8, '#c22a24'); b.side(70.655, z - 0.25, 70.655, z + 0.25, 0.65, 1.45, '#3a2224'); }
  b.bar([70.8, 0, 57.2], [70.88, 3, 57.2], 0.04, '#b4453c');
  // The blue lifeguard chair.
  for (const dx of [-0.35, 0.35]) for (const dz of [-0.35, 0.35]) b.bar([44 + dx * 1.5, 0, 59.6 + dz * 1.5], [44 + dx, 1.8, 59.6 + dz], 0.06, STEEL);
  for (const y of [0.45, 0.9, 1.35]) b.bar([43.55, y, 59.1], [44.45, y, 59.1], 0.05, STEEL);
  b.box(44, 1.8, 59.6, 0.8, 0.08, 0.8, '#2a62b8'); b.box(44, 1.88, 59.96, 0.8, 0.7, 0.08, '#2a62b8'); f.block(43.4, 59, 44.6, 60.2);
}

// The spectators' stand along z = 27, with a way through to the lobby door at x = 41.
function stand(f) {
  const { b } = f, FRONT = 30.4, ROW = 0.85;
  for (const [a, c] of [[14, 39.45], [42.55, 58]]) {
    const x = (a + c) / 2, w = c - a;
    for (let i = 0; i < 4; i++) {
      const z = FRONT - ROW * (i + 0.5), y = 1 + i * 0.4;
      b.box(x, 0, z, w, y, ROW, i ? '#c9ccd0' : '#5b93cc');
      b.box(x, y + 0.34, z - 0.05, w - 0.5, 0.1, 0.4, NAVY); b.box(x, y + 0.44, z - 0.27, w - 0.5, 0.35, 0.06, NAVY);
    }
    for (const y of [1.5, 2.05]) b.bar([a, y, FRONT - 0.04], [c, y, FRONT - 0.04], 0.05, STEEL);
    for (let p = a; p <= c + 0.01; p += w / Math.round(w / 1.5)) b.bar([p, 1, FRONT - 0.04], [p, 2.05, FRONT - 0.04], 0.04, STEEL);
    f.block(a, 27, c, FRONT);
  }
  // Steps at the far end.
  f.maybe(true, () => {
    for (let i = 0; i < 6; i++) b.box(59.9 - i * 0.34, 0, 29.6, 0.34, (i + 1) / 6, 1.6, '#aeb2b6');
    b.bar([60.1, 1, 30.4], [58.05, 2.05, 30.4], 0.05, STEEL); f.block(58, 28.8, 60.1, 30.4);
  });
  // The words on the wall above, and the dark truss with its lamps over the stand.
  f.plate([50, 27.11], true, 1, 4.1, 7, 3.5, (g, w, h) => { g.fillStyle = NAVY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px "Arial Narrow", Arial, sans-serif'; g.fillText('DREAM', w / 2, h * 0.27, w - 8); g.font = '900 72px "Arial Narrow", Arial, sans-serif'; g.fillText('BIGGER', w / 2, h * 0.73, w - 8); });
  b.down(12, 27.1, 68, 29.6, 8.4, '#2a2c2f');
  for (let x = 13; x < 68; x += 2) b.lamp(x, 28.9, 8.39, 0.13);
}

function ceiling(f) {
  const { b } = f, TOP = 11;
  b.down(9, 27, 71, 62, TOP, '#e9eae6');
  // The open middle: dark, with steel trusses and two rows of lamps. Only undersides, so the view from above stays clear.
  b.down(9, 43, 71, 49, TOP - 0.02, '#26292c');
  for (const z of [43.6, 45.2, 46.8, 48.4]) b.down(9, z - 0.06, 71, z + 0.06, TOP - 0.3, '#54595e');
  for (let x = 9.5; x < 70; x += 2.4) {
    b.down(x, 43, x + 0.12, 49, TOP - 0.32, '#5d6267');
    for (const [p, q] of [[43.6, 45.2], [46.8, 48.4]]) b.face([[x, TOP - 0.31, p], [x + 0.14, TOP - 0.31, p], [x + 1.27, TOP - 0.31, q], [x + 1.13, TOP - 0.31, q]], '#4a4f54');
    for (const z of [45.2, 46.8]) b.lamp(x + 1.2, z, TOP - 0.45, 0.14);
  }
  // Two bays of pale green slats, lower towards the walls, tipped to show their faces from the near end.
  for (const [za, zb, ya, yb] of [[31, 43, 9.3, 10.3], [49, 60, 10.3, 9.3]]) {
    for (let x = 9.6, i = 0; x < 70; x += 0.8, i++) {
      b.face([[x, ya + 0.22, za], [x + 0.55, ya, za], [x + 0.55, yb, zb], [x, yb + 0.22, zb]], i % 2 ? '#d5dbc9' : '#c8cfbc');
    }
    for (let x = 12; x < 69; x += 4) for (const t of [0.25, 0.75]) { const z = za + (zb - za) * t, y = ya + (yb - ya) * t - 0.04; b.down(x - 0.6, z - 0.09, x + 0.6, z + 0.09, y, '#ffffff', { glow: true }); }
  }
}

// No picture shows these, so all of it is a guess.
function changing(f) {
  const { b } = f;
  f.maybe(true, () => {
    for (let z = 33; z < 58; z += 6) {
      f.solid(3.9, 0, z, 5.4, 2.1, 0.7, '#4d7fb8');
      for (let x = 1.8; x < 6.6; x += 0.6) for (const s of [-1, 1]) b.box(x, 0.1, z + s * 0.36, 0.03, 1.9, 0.02, '#dfe6ec');
      f.solid(3.9, 0, z + 1.6, 4.4, 0.45, 0.4, '#b58c66');
    }
    for (let x = 1; x < 8; x += 2.6) for (let z = 30; z < 60; z += 4) b.lamp(x + 0.3, z, 2.98);
  });
}

export const floor1 = {
  looks: { kpool: { floor: 'none', wall: WHITE, ceil: 'none', h: 11, bare: true, dado: [1.2, BLUE] }, kchange: { floor: 'stone', wall: '#dfe9ee', ceil: 'white', h: 3 } },
  surfaces: {
    kpooltile: [2.4, g => { g.fillStyle = '#d9dad6'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#bfc1bd'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }],
  },
  rooms: [['', 'kpool', 9, 27, 71, 62, 'Bể bơi', SEEN], ['', 'kchange', 0, 27, 9, 62, 'Phòng thay đồ']],
  walls: [[9, 27, 9, 62, [[60.4, 1.6, 'wood', 'Phòng thay đồ']]]],
  sights: [['Bể bơi', 1, 10.5, 45.5, 65, 45.5]],
  detail(f) { deck(f); basin(f); windows(f); stand(f); ceiling(f); changing(f); },
};
