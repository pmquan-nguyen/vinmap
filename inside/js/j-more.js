// VinUni's dormitory, Tòa J, floor 2 beside the flats: the shared kitchen, a pantry and the flat for four, after
// photos by the company that furnished the dormitory. VinUni puts the kitchen on floor 2, a pantry on every floor
// and two bedrooms of two in the flat for four; where they lie and every size are guesses. Zone: x 0 to 16.6, z 0 to 11.
import { SEEN } from './core.js';
import { STEEL, pane, table } from './kit.js';
import { bunk, desk, shelves, curtain, aircon, lamps } from './j-flats.js';

const OAK = '#e3b877', EDGE = '#b98c52', WOODEN = '#bd7f3f', TOP = '#1d1d20', WHITE = '#f4f3ef', DARK = '#2a2c30', LEATHER = '#8e3f2c', FRIDGE = '#8b8f94';

// An oak chair with a rounded back, facing the angle a (0 looks to +z). 30 triangles.
function oakChair(f, x, z, a) {
  const { b } = f, s = Math.sin(a), k = Math.cos(a), P = (u, y, v) => [x + u * k + v * s, y, z - u * s + v * k];
  b.face([P(-0.21, 0.46, 0.2), P(0.21, 0.46, 0.2), P(0.21, 0.46, -0.2), P(-0.21, 0.46, -0.2)], WOODEN);
  b.face([P(0.21, 0.41, 0.2), P(-0.21, 0.41, 0.2), P(-0.21, 0.46, 0.2), P(0.21, 0.46, 0.2)], EDGE);
  const back = [P(-0.2, 0.7, -0.22), P(0.2, 0.7, -0.22), P(0.24, 0.78, -0.24), P(0.16, 0.88, -0.25), P(-0.16, 0.88, -0.25), P(-0.24, 0.78, -0.24)];
  b.face(back, WOODEN); b.face([...back].reverse(), WOODEN);
  // The legs are flat strips, seen from both sides.
  for (const [u, v, h] of [[-0.18, 0.17, 0.46], [0.18, 0.17, 0.46], [-0.18, -0.2, 0.78], [0.18, -0.2, 0.78]]) { const q = [P(u - 0.02, 0, v), P(u + 0.02, 0, v), P(u + 0.02, h, v), P(u - 0.02, h, v)]; b.face(q, EDGE); b.face([...q].reverse(), EDGE); }
}
// A bent tap over a sink; the basin lies towards +x from the tap when s = 1.
function sink(f, x, z, s, y = 0.9) {
  const { b } = f, u = x + s * 0.3;
  b.up(Math.min(x + s * 0.1, u + s * 0.16), z - 0.26, Math.max(x + s * 0.1, u + s * 0.16), z + 0.26, y + 0.004, '#7d8388');
  b.bar([x, y, z], [x, y + 0.3, z], 0.03, STEEL); b.bar([x, y + 0.3, z], [x + s * 0.09, y + 0.36, z], 0.03, STEEL); b.bar([x + s * 0.09, y + 0.36, z], [x + s * 0.18, y + 0.27, z], 0.03, STEEL);
}

// ---------- shared kitchen, x 0 to 7, z 2.2 to 9 ----------
function kitchen(f) {
  const { b } = f;
  // The block in the middle: oak sides, black top, two rows of hobs, an open shelf unit at the near end.
  f.solid(3.5, 0, 5.8, 1.4, 0.86, 3.6, OAK); b.box(3.5, 0.86, 5.6, 1.44, 0.04, 4.04, TOP);
  for (const x of [2.8, 4.2]) b.box(x, 0, 3.8, 0.04, 0.86, 0.4, OAK);
  b.side(4.18, 3.99, 2.82, 3.99, 0.08, 0.84, EDGE);
  for (const y of [0.06, 0.44]) b.box(3.5, y, 3.8, 1.36, 0.035, 0.4, OAK);
  b.box(3.5, 0.08, 3.8, 0.035, 0.78, 0.4, OAK); f.block(2.8, 3.58, 4.2, 4);
  b.box(3.86, 0.48, 3.82, 0.56, 0.32, 0.36, DARK); b.side(4.04, 3.635, 3.7, 3.635, 0.53, 0.75, '#3c4650');
  b.box(3.5, 0.9, 3.95, 0.66, 0.38, 0.42, '#b9bec2'); b.side(3.76, 3.735, 3.36, 3.735, 0.97, 1.2, '#20242a');
  for (const x of [3.12, 3.88]) for (const z of [4.8, 5.8, 6.8]) b.up(x - 0.26, z - 0.36, x + 0.26, z + 0.36, 0.904, '#34373d');
  // The hanging oak cupboard with steel hoods beneath, and the white duct up to the ceiling.
  b.box(3.5, 1.83, 5.8, 1.2, 1.05, 3.2, OAK);
  for (const x of [2.895, 4.105]) for (const z of [5, 5.8, 6.6]) b.bar([x, 1.85, z], [x, 2.86, z], 0.012, EDGE);
  b.bar([3.5, 1.85, 4.19], [3.5, 2.86, 4.19], 0.012, EDGE);
  for (const z of [4.8, 5.8, 6.8]) b.box(3.5, 1.75, z, 1.0, 0.08, 0.7, STEEL);
  b.box(3.5, 2.88, 5.8, 0.9, 0.52, 2.4, WHITE);
  // Both side walls: a counter with three sinks, curved taps and a steel dish rack above.
  for (const [wall, s] of [[0, 1], [7, -1]]) {
    const at = d => wall + s * d;
    f.solid(at(0.4), 0, 6, 0.62, 0.86, 4.4, OAK); b.box(at(0.41), 0.86, 6, 0.66, 0.04, 4.44, TOP);
    for (const z of [4.6, 6, 7.4]) sink(f, at(0.17), z, s);
    for (const z of [3.85, 5.3, 6.7, 8.15]) b.bar([at(0.14), 0.9, z], [at(0.14), 1.52, z], 0.03, STEEL);
    for (const d of [0.12, 0.42]) for (const y of [1.36, 1.5]) b.bar([at(d), y, 3.85], [at(d), y, 8.15], 0.022, STEEL);
    for (let z = 4; z < 8.1; z += 0.3) b.bar([at(0.12), 1.36, z], [at(0.42), 1.36, z], 0.012, STEEL);
  }
  // The tall window in black frames.
  pane(f, 0.085, 4, 0.085, 7.6, 1.65, 3.2, { cols: 3, rows: 2 });
  for (const x of [1.8, 5.2]) for (const z of [3.4, 5.6, 7.8]) b.lamp(x, z, 3.388, 0.11);
}

// ---------- pantry, x 7 to 11, z 2.2 to 7 ----------
function pantry(f) {
  const { b } = f;
  // The oak unit with a white top along the wall x = 7, with wall cupboards and two frosted doors.
  f.solid(7.4, 0, 4.4, 0.6, 0.84, 2.4, OAK); b.box(7.42, 0.84, 4.4, 0.64, 0.05, 2.44, WHITE);
  for (const z of [3.8, 4.4, 5]) b.bar([7.71, 0.05, z], [7.71, 0.82, z], 0.012, EDGE);
  sink(f, 7.18, 4.5, 1, 0.89);
  b.box(7.28, 1.45, 4.4, 0.36, 1.05, 2.4, OAK);
  for (const y of [1.55, 2.05]) b.side(7.466, 4.95, 7.466, 3.95, y, y + 0.34, '#8d8a84');
  b.box(7.4, 0.89, 3.5, 0.4, 0.28, 0.46, DARK);
  // The steel drinking fountain.
  f.solid(7.33, 0, 6.05, 0.44, 0.86, 0.46, STEEL); b.box(7.42, 0.86, 6.05, 0.6, 0.09, 0.5, '#aeb3b7'); b.box(7.2, 0.95, 6.05, 0.18, 0.55, 0.46, STEEL); b.side(7.295, 6.2, 7.295, 5.9, 1.05, 1.42, '#80868b');
  table(f, 9.6, 4.6, 0.9, 1.8, WOODEN);
  for (const z of [4, 4.6, 5.2]) { oakChair(f, 8.98, z, Math.PI / 2); oakChair(f, 10.22, z, -Math.PI / 2); }
  // On the back wall: the glazed door in a black frame and a window high in the wall.
  pane(f, 8.6, 6.915, 7.6, 6.915, 0.03, 2.3, { cols: 1, rows: 2, bar: 0.09 });
  pane(f, 10.6, 6.915, 9.2, 6.915, 1.35, 2.85, { cols: 2, rows: 1, bar: 0.09 }); b.bar([9.2, 2.3, 6.88], [10.6, 2.3, 6.88], 0.09, '#1b1c1f');
  aircon(f, 10.91, 3.2, Math.PI / 2);
  lamps(f, 7, 2.2, 11, 7);
}

// ---------- flat for four, x 11 to 16.6, z 2.2 to 11 ----------
function flat(f) {
  const { b } = f;
  // The kitchen on the right of somebody coming in: units 2.6 m, sink, hood, grey fridge.
  f.solid(11.39, 0, 4, 0.58, 0.82, 2.6, OAK); b.box(11.41, 0.82, 4, 0.62, 0.05, 2.62, WHITE);
  for (const z of [3.35, 4, 4.65]) b.bar([11.685, 0.05, z], [11.685, 0.8, z], 0.012, EDGE);
  b.side(11.686, 3.95, 11.686, 3.4, 0.3, 0.68, DARK);
  sink(f, 11.18, 4.5, 1, 0.87);
  b.box(11.27, 1.5, 4, 0.36, 0.85, 2.6, OAK); b.box(11.27, 2.36, 4, 0.36, 0.6, 2.6, WHITE);
  for (let z = 3.35; z < 5; z += 0.65) b.bar([11.456, 1.52, z], [11.456, 2.94, z], 0.012, EDGE);
  b.box(11.38, 1.43, 3.5, 0.56, 0.07, 0.66, STEEL);
  f.solid(11.42, 0, 5.68, 0.62, 1.7, 0.62, FRIDGE); b.bar([11.735, 1.08, 5.38], [11.735, 1.08, 5.98], 0.012, DARK); b.bar([11.74, 1.15, 5.45], [11.74, 1.55, 5.45], 0.025, STEEL);
  b.box(11.42, 1.72, 5.68, 0.62, 1.26, 0.66, OAK);
  table(f, 13.25, 4.5, 0.75, 1.2, WOODEN);
  for (const z of [4.2, 4.8]) { oakChair(f, 12.68, z, Math.PI / 2); oakChair(f, 13.82, z, -Math.PI / 2); }
  // The living corner: leather sofa, low oak cabinet, glass coffee table.
  b.box(11.55, 0.08, 8.3, 0.82, 0.34, 2.2, LEATHER); b.box(11.22, 0.42, 8.3, 0.18, 0.45, 2.2, LEATHER);
  for (const z of [7.11, 9.49]) b.box(11.55, 0.08, z, 0.82, 0.58, 0.18, LEATHER);
  for (const z of [7.76, 8.84]) b.box(11.64, 0.42, z, 0.64, 0.07, 1.04, '#9a4936');
  f.block(11.1, 7, 11.98, 9.6);
  f.solid(13.9, 0, 9.4, 0.4, 0.45, 1.6, OAK); b.box(13.9, 0.45, 9.4, 0.44, 0.03, 1.64, EDGE);
  b.up(12.55, 7.9, 13.15, 8.9, 0.45, '#bcd3dc', { glass: true }); b.up(12.6, 7.95, 13.1, 8.85, 0.15, '#3a4146');
  for (const x of [12.57, 13.13]) for (const z of [7.92, 8.88]) b.bar([x, 0, z], [x, 0.45, z], 0.035, STEEL);
  f.block(12.55, 7.9, 13.15, 8.9);
  aircon(f, 13.91, 8.6, Math.PI / 2);
  // The tall window on the far wall, the balcony rail's slanting bars seen through it, and beige curtains.
  pane(f, 13.6, 10.915, 11.7, 10.915, 0.05, 2.85, { cols: 2, rows: 1 }); b.bar([11.7, 2.2, 10.88], [13.6, 2.2, 10.88], 0.06, '#1b1c1f');
  b.bar([11.7, 1.05, 10.87], [13.6, 1.05, 10.87], 0.04, DARK);
  for (let x = 11.7; x < 13.1; x += 0.32) b.bar([x, 0.1, 10.87], [x + 0.48, 1.03, 10.87], 0.022, DARK);
  curtain(f, 13.95, 10.82, 13.5, 10.82, '#cbb596', 2.9); curtain(f, 11.8, 10.82, 11.3, 10.82, '#cbb596', 2.9);
  lamps(f, 11, 2.2, 14.2, 11);
  // Two bedrooms on the left, each with one bunk bed, a desk under shelves and a window.
  const bedroom = (bunkZ, deskZ, a, z0, z1) => {
    bunk(f, 15.45, bunkZ, Math.PI / 2);
    desk(f, 15.6, deskZ, a, 1.4); shelves(f, 15.6, deskZ + Math.cos(a) * 0.13, a, 1.4, 1.35, 1.0);
    pane(f, 16.515, z0, 16.515, z1, 0.95, 2.75, { cols: 2, rows: 2 });
    curtain(f, 16.42, z0 - 0.3, 16.42, z0 + 0.05, '#cbb596');
    lamps(f, 14.2, z0 - 0.8, 16.6, z1 + 0.8);
  };
  bedroom(2.82, 6.2, 0, 3.7, 5.1);
  f.maybe(true, () => bedroom(10.38, 7.0, Math.PI, 8.1, 9.5));
}

const R = (name, x0, z0, x1, z1, look = 'jmroom') => ['', look, x0, z0, x1, z1, name, SEEN];
export const floor2 = {
  looks: {
    jmroom: { floor: 'jflattile', wall: '#f4f3ef', ceil: 'white', h: 3, bare: true },
    jmkitchen: { floor: 'jflattile', wall: '#f6f5f2', ceil: 'white', h: 3.4, bare: true },
  },
  rooms: [
    ['', 'jflathall', 0, 0, 16.6, 2.2, 'Hành lang', false],
    R('Bếp chung', 0, 2.2, 7, 9, 'jmkitchen'), R('Phòng pantry', 7, 2.2, 11, 7),
    R('Căn 4 giường · Bếp và phòng khách', 11, 2.2, 14.2, 11),
    R('Căn 4 giường · Phòng ngủ 1', 14.2, 2.2, 16.6, 6.6), R('Căn 4 giường · Phòng ngủ 2', 14.2, 6.6, 16.6, 11),
  ],
  walls: [
    [0, 0, 16.6, 0], [0, 0, 0, 2.2],
    [0, 2.2, 16.6, 2.2, [[3.5, 1.3, 'glazed', 'Bếp chung'], [8.2, 1, 'wood', 'Phòng pantry'], [12.6, 1, 'slit', 'Căn 4 giường']]],
    [0, 2.2, 0, 9], [7, 2.2, 7, 9], [0, 9, 7, 9], [11, 2.2, 11, 11], [7, 7, 11, 7],
    [14.2, 2.2, 14.2, 11, [[5.6, 0.9, 'wood', 'Căn 4 giường · Phòng ngủ 1'], [7.8, 0.9, 'wood', 'Căn 4 giường · Phòng ngủ 2']]],
    [16.6, 2.2, 16.6, 11], [14.2, 6.6, 16.6, 6.6], [11, 11, 16.6, 11],
  ],
  sights: [['Bếp chung', 2, 3.5, 2.75, 3.5, 8], ['Căn 4 giường', 2, 12.55, 2.9, 12.55, 10]],
  detail(f) { kitchen(f); pantry(f); flat(f); },
};
