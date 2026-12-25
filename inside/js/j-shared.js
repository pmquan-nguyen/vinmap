// VinUni's dormitory, Building J, part 3: the shared rooms on the ground floor. x 0 to 42, z 0 to 16, one floor.
// How they look follows overlaid screenshots of VinUni's tour; where they lie, every size, and the order of the rooms are guesses.
// Guessed sizes: cafeteria 18 by 16 m, social hub 10 m wide, reading room 6 m, lobby 8 m, ceiling 4 m.
import { SEEN } from './core.js';
import { write } from './surfaces.js';
import { pane, plant } from './kit.js';

const H = 4, BLACK = '#1b1c1f', METAL = '#aeb3b7', CHAIR = '#b98d5c', TOP = '#e6d3ad', GREEN = '#8aa62f', MINT = '#a9d3a0', OAK = '#c9a574', WHITE = '#f3f2ee', ORANGE = '#e8912d', MOULD = '#e2e0da';

// ---------- furniture ----------
function place(x, z, a) { const k = Math.cos(a), s = Math.sin(a); return (u, v, y) => [x + u * k + v * s, y, z - u * s + v * k]; }
// A bent-plywood chair on thin steel legs, facing the angle a (0 looks to +z).
function bentChair(f, x, z, a) {
  const { b } = f, at = place(x, z, a);
  b.box(x, 0.43, z, 0.42, 0.035, 0.4, CHAIR, { a });
  const back = [at(-0.13, -0.19, 0.46), at(0.13, -0.19, 0.46), at(0.21, -0.25, 0.8), at(0.14, -0.26, 0.9), at(-0.14, -0.26, 0.9), at(-0.21, -0.25, 0.8)];
  b.face(back, CHAIR); b.face([...back].reverse(), '#c99d6b');
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.face([at(u * 0.2 - 0.012, v * 0.19, 0), at(u * 0.2 + 0.012, v * 0.19, 0), at(u * 0.15 + 0.012, v * 0.14, 0.43), at(u * 0.15 - 0.012, v * 0.14, 0.43)], METAL, { kind: 'plain' });
}
// A long pale table running along z, with n chairs on each side and a basket of napkins.
function longTable(f, x, z0, z1, n) {
  const { b } = f, len = z1 - z0;
  b.box(x, 0.72, (z0 + z1) / 2, 0.8, 0.04, len, TOP);
  for (let z = z0 + 0.25; z <= z1; z += (len - 0.5) / 2) for (const u of [-0.3, 0.3]) b.bar([x + u, 0, z], [x + u, 0.72, z], 0.045, METAL);
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * len / n; bentChair(f, x - 0.55, z, Math.PI / 2); bentChair(f, x + 0.55, z, -Math.PI / 2); }
  b.box(x, 0.76, z0 + len * 0.55, 0.16, 0.14, 0.16, '#a9824f');
  f.block(x - 0.75, z0, x + 0.75, z1);
}
// A green cone lamp on a long cord.
function cone(f, x, z, y = 2.5) {
  const { b } = f, n = 10, p = (r, h, i) => [x + Math.cos(i / n * 6.2832) * r, h, z + Math.sin(i / n * 6.2832) * r];
  for (let i = 0; i < n; i++) b.face([p(0.24, y, i + 1), p(0.24, y, i), p(0.05, y + 0.34, i), p(0.05, y + 0.34, i + 1)], MINT);
  b.lamp(x, z, y + 0.01, 0.2); b.bar([x, y + 0.34, z], [x, H, z], 0.012, '#e9e9e6');
}
// A round paper lantern.
function globe(f, x, z, y = 2.75) {
  const { b } = f, n = 10, rings = [[0.1, 0], [0.24, 0.1], [0.27, 0.24], [0.2, 0.38], [0.08, 0.44]], p = ([r, h], i) => [x + Math.cos(i / n * 6.2832) * r, y + h, z + Math.sin(i / n * 6.2832) * r];
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) b.face([p(rings[k], i + 1), p(rings[k], i), p(rings[k + 1], i), p(rings[k + 1], i + 1)], '#f6e3c1', { glow: true });
  b.lamp(x, z, y, 0.1); b.bar([x, y + 0.44, z], [x, H, z], 0.012, '#4a4c50');
}
// The raised frames on the white walls. The wall runs from (x0, z0) to (x1, z1), (x0, z0) on your left.
function panels(f, x0, z0, x1, z1, y1 = 3.7) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.2)), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, at = (t, y) => [x0 + (x1 - x0) * t + nx * 0.02, y, z0 + (z1 - z0) * t + nz * 0.02];
  for (const y of [0.12, 1.15, 2.45, y1]) f.b.bar(at(0, y), at(1, y), 0.035, MOULD);
  for (let i = 0; i <= n; i++) f.b.bar(at(i / n, 0.12), at(i / n, y1), 0.035, MOULD);
}
// A tall window with a round head on a wall that faces +z (the front wall at z).
function arched(f, x, z, w = 2.4, spring = 2.3) {
  const { b } = f, r = w / 2, n = 12, arc = (q, i, o = 0.02) => [x - Math.cos(i / n * Math.PI) * q, spring + Math.sin(i / n * Math.PI) * q, z + o];
  b.face([[x - r, 0.15, z + 0.01], [x + r, 0.15, z + 0.01], ...Array.from({ length: n + 1 }, (_, i) => arc(r, n - i, 0.01))], '#cfe3d6', { glow: true });
  // Green of the garden along the foot.
  b.face([[x - r, 0.15, z + 0.014], [x + r, 0.15, z + 0.014], [x + r, 0.95, z + 0.014], [x - r, 0.95, z + 0.014]], '#8fb873', { glow: true });
  const bar = (p, q, t = 0.07) => b.bar(p, q, t, BLACK);
  for (let i = 0; i < n; i++) { bar(arc(r, i), arc(r, i + 1)); bar(arc(r * 0.55, i), arc(r * 0.55, i + 1), 0.045); }
  for (const i of [3, 6, 9]) bar(arc(r * 0.55, i), arc(r, i), 0.045);
  for (const u of [-r, -r / 3, r / 3, r]) bar([x + u, 0.15, z + 0.03], [x + u, spring, z + 0.03], Math.abs(u) === r ? 0.07 : 0.05);
  for (const y of [0.15, 1.7, spring]) bar([x - r, y, z + 0.03], [x + r, y, z + 0.03]);
}

// ---------- cafeteria, x 0 to 18 ----------
// Words of the serving wall, drawn across several plates.
function lettering(f, x, z, flat, s, y, w, h, n, draw) {
  const W = w * 100, T = h * 100;
  for (let i = 0; i < n; i++) {
    const pw = w / n, along = -w / 2 + pw * (i + 0.5), at = flat ? [x + s * along, z] : [x, z - s * along];
    f.plate(at, flat, s, y, pw, h, (g, cw, ch) => { g.scale(cw / (pw * 100), ch / T); g.translate(-i * pw * 100, 0); draw(g, W, T); });
  }
}
function cafeteria(f) {
  const { b } = f;
  // The serving wall on the left (x = 0): a green band full of greetings, the counter, trays and the queue posts.
  b.side(0.095, 14, 0.095, 2, 2.25, 3.25, GREEN);
  b.side(0.095, 14, 0.095, 13, 0, 2.25, GREEN); b.side(0.095, 3, 0.095, 2, 0, 2.25, GREEN);
  lettering(f, 0.11, 8, false, 1, 2.3, 9.6, 0.9, 6, (g, w, h) => {
    write(g, 'ENJOY YOUR MEAL!', w / 2, h * 0.5, 44, w * 0.42, '#ffffff', 800);
    for (const [t, x, y, s] of [['BON APPÉTIT', 0.11, 0.3, 26], ['GUTEN APPETIT', 0.13, 0.72, 24], ['BUEN PROVECHO', 0.87, 0.3, 24], ['CHÚC NGON MIỆNG', 0.86, 0.72, 24], ['いただきます', 0.29, 0.2, 18], ['맛있게 드세요', 0.7, 0.2, 18], ['用餐愉快', 0.3, 0.82, 20], ['BUON APPETITO', 0.7, 0.82, 18]]) write(g, t, w * x, h * y, s, w * 0.17, '#eef4d8', 700);
  });
  f.solid(0.55, 0, 8, 0.9, 0.9, 9, '#d8dbdd'); b.box(0.55, 0.9, 8, 0.95, 0.04, 9.05, '#aab0b4'); b.side(1.01, 12.4, 1.01, 3.6, 0.15, 0.8, GREEN);
  for (let z = 4.5; z < 12; z += 1.5) { b.box(0.5, 0.94, z, 0.45, 0.1, 0.9, '#8f969b'); b.face([[1.0, 1.05, z + 0.6], [1.0, 1.05, z - 0.6], [0.75, 1.5, z - 0.6], [0.75, 1.5, z + 0.6]], '#d5e4ea', { glass: true }); b.bar([0.75, 1.5, z - 0.6], [0.75, 1.5, z + 0.6], 0.035, METAL); }
  for (let z = 4; z <= 12; z += 2) { b.cyl(2.2, 0, z, 0.14, 0.03, BLACK, {}, 8); b.bar([2.2, 0, z], [2.2, 0.95, z], 0.05, BLACK); if (z < 12) b.bar([2.2, 0.9, z], [2.2, 0.9, z + 2], 0.035, BLACK); f.block(2.12, z - 0.08, 2.28, z + 0.08); }
  // Three long tables, then small ones near the windows.
  for (const x of [4.6, 7.6, 10.6]) longTable(f, x, 5, 13, 9);
  for (const x of [13.8, 16.3]) longTable(f, x, 7.4, 11.4, 4);
  // The green column.
  f.solid(12.2, 0, 5.2, 0.5, H - 0.01, 0.5, GREEN);
  // Front wall: arched windows. Back wall: framed panels, a door and two dark windows.
  for (const x of [3.5, 7.8, 12.1, 16]) arched(f, x, 0.085);
  panels(f, 17.9, 15.9, 0.1, 15.9);
  for (const x of [5, 13]) pane(f, x + 0.8, 15.87, x - 0.8, 15.87, 1.0, 2.8, { cols: 1, rows: 1 });
  lettering(f, 9, 15.88, true, -1, 1.35, 2.6, 1.5, 2, (g, w, h) => {
    write(g, 'Love', w * 0.3, h * 0.13, 30, w, '#2c2d2b', 500); write(g, 'YOURSELF', w / 2, h * 0.34, 46, w - 10, '#b58a2b', 800);
    write(g, 'ENOUGH TO LIVE A', w / 2, h * 0.54, 24, w - 10, '#2c2d2b'); write(g, 'HEALTHY', w / 2, h * 0.67, 18, w, '#2c2d2b'); write(g, 'LIFESTYLE', w / 2, h * 0.84, 40, w - 10, '#2c2d2b', 800);
  });
  // The tray trolley.
  for (const y of [0.3, 0.85]) b.box(2.9, y, 2.4, 0.9, 0.03, 0.55, METAL);
  for (const u of [-0.42, 0.42]) for (const v of [-0.25, 0.25]) { b.bar([2.9 + u, 0.08, 2.4 + v], [2.9 + u, 0.95, 2.4 + v], 0.03, METAL); b.box(2.9 + u, 0, 2.4 + v, 0.05, 0.1, 0.09, '#c5352f'); }
  f.block(2.4, 2.1, 3.4, 2.7);
  plant(f, 17.3, 14.8, 1.5); plant(f, 1, 1, 1.4);
  for (let x = 2.5; x < 17; x += 3.6) for (let z = 2.5; z < 15; z += 3.6) b.lamp(x, z, H - 0.012, 0.11);
  for (const x of [4.3, 11.5]) for (const z of [4.3, 11.5]) b.down(x - 0.4, z - 0.3, x + 0.4, z + 0.3, H - 0.014, '#8a8d90');
}

// ---------- social hub, x 18 to 28 ----------
// The back wall: dark panelling in square frames with two outlined words, and strings of small flags under the grid.
function slogan(f) {
  const { b } = f;
  b.side(27.9, 15.9, 18.1, 15.9, 0, H - 0.01, '#2f3033');
  for (let x = 18.1; x < 28; x += 0.98) b.bar([x, 0, 15.89], [x, H - 0.01, 15.89], 0.035, '#45464a');
  for (let y = 0.4; y < H; y += 0.9) b.bar([18.1, y, 15.89], [27.9, y, 15.89], 0.035, '#45464a');
  for (const [word, y, w, h] of [['HAND', 2.15, 2.2, 0.62], ['HEAD', 1.15, 3.4, 0.95]]) f.plate([23, 15.86], true, -1, y, w, h, (g, cw, ch) => {
    g.font = `300 ${Math.round(ch * 0.95)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = Math.max(2, ch * 0.025); g.strokeStyle = '#ffffff';
    g.strokeText(word, cw / 2, ch * 0.54, cw * 0.96);
  });
  const colours = ['#b8232a', '#2b56b0', '#e0c32f', '#1f7a46', '#f3f2ee', '#e0761f'];
  [4, 8, 12].forEach((z, k) => {
    b.bar([18.6, 3.36, z], [27.4, 3.36, z], 0.01, '#e9e9e6');
    for (let i = 0; i < 8; i++) { const x = 19 + i * 1.1; b.face([[x + 0.18, 3.36, z], [x, 3.02, z], [x - 0.18, 3.36, z]], colours[(i + k * 2) % 6]); }
  });
}
function poolTable(f, x, z) {
  const { b } = f, w = 1.45, d = 2.7, red = '#8a3a22';
  b.box(x, 0.62, z, w, 0.18, d, red); b.up(x - w / 2 + 0.11, z - d / 2 + 0.11, x + w / 2 - 0.11, z + d / 2 - 0.11, 0.805, '#8fb6dd');
  for (const s of [-1, 1]) { b.box(x + s * (w / 2 - 0.06), 0.8, z, 0.12, 0.045, d, red); b.box(x, 0.8, z + s * (d / 2 - 0.06), w - 0.24, 0.045, 0.12, red); for (const t of [-1, 1]) b.box(x + s * (w / 2 - 0.16), 0, z + t * (d / 2 - 0.2), 0.14, 0.62, 0.14, '#5d2a1a'); }
  ['#e0c32f', '#2b56b0', '#b8232a', '#5c3b86', '#e0761f', '#1f7a46', '#1b1c1f', '#ffffff', '#b8232a'].forEach((c, i) => b.box(x + Math.sin(i * 2.3) * 0.45, 0.806, z + Math.cos(i * 1.7) * 0.95, 0.055, 0.055, 0.055, c, { a: i }));
  f.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
}
function cafeSet(f, x, z) {
  const { b } = f; b.cyl(x, 0.72, z, 0.4, 0.035, '#f1efe9', {}, 12); b.cyl(x, 0, z, 0.04, 0.72, '#dddcd8', {}, 6); b.cyl(x, 0, z, 0.25, 0.03, '#dddcd8', {}, 8);
  f.block(x - 0.4, z - 0.4, x + 0.4, z + 0.4);
  for (const a of [0.6, 2.7, 4.8]) deskChair(f, x - Math.sin(a) * 0.68, z - Math.cos(a) * 0.68, a);
}
// The folding chair with a black mesh back and an orange seat, on castors.
function deskChair(f, x, z, a, seat = ORANGE, mesh = '#2b2d31') {
  const { b } = f, at = place(x, z, a);
  b.box(x, 0.45, z, 0.46, 0.06, 0.44, seat, { a });
  const back = [at(-0.19, -0.23, 0.6), at(0.19, -0.23, 0.6), at(0.22, -0.28, 0.95), at(-0.22, -0.28, 0.95)];
  b.face(back, mesh); b.face([...back].reverse(), mesh);
  for (const u of [-0.21, 0.21]) { b.bar(at(u, -0.23, 0.45), at(u, -0.27, 0.9), 0.028, METAL); b.bar(at(u, -0.22, 0.04), at(u, 0.14, 0.45), 0.028, METAL); b.bar(at(u, 0.24, 0.04), at(u, -0.14, 0.45), 0.028, METAL); for (const v of [-0.22, 0.24]) { const p = at(u, v, 0); b.box(p[0], 0, p[2], 0.04, 0.055, 0.06, BLACK, { a }); } }
}
function hub(f) {
  const { b } = f;
  // The open grid of timber slats under the ceiling.
  for (let x = 18.6; x < 27.6; x += 0.9) b.box(x, 3.45, 8, 0.09, 0.16, 15.6, OAK);
  for (let z = 0.6; z < 15.7; z += 1.5) b.box(23, 3.53, z, 9.7, 0.09, 0.08, OAK);
  for (const [x, z] of [[20.2, 4], [22.4, 7], [20.6, 10.6], [23.4, 12.6]]) globe(f, x, z, 2.6);
  poolTable(f, 24.8, 6.2); cone(f, 24.8, 5.5, 2.3); cone(f, 24.8, 6.9, 2.3);
  cafeSet(f, 20.4, 4.2); cafeSet(f, 20.8, 10.6);
  arched(f, 23, 0.085, 3.2, 2.4); slogan(f);
  f.maybe(true, () => {
    // A sofa and a low table at the back.
    f.solid(24.8, 0, 14.9, 2.6, 0.42, 0.8, '#b9a58a'); b.box(24.8, 0.42, 15.2, 2.6, 0.45, 0.2, '#b9a58a'); for (const s of [-1.22, 1.22]) b.box(24.8 + s, 0.42, 14.85, 0.18, 0.22, 0.7, '#b9a58a');
    f.solid(24.8, 0, 13.6, 1.1, 0.4, 0.6, OAK);
  });
  plant(f, 27.2, 1, 1.7); plant(f, 18.8, 15.1, 1.4);
  for (let z = 2.5; z < 15; z += 3.6) for (const x of [20.5, 25.5]) b.lamp(x, z, H - 0.012, 0.11);
}

// ---------- reading room, x 28 to 34 ----------
// A white folding table on grey legs with castors.
function foldingTable(f, x, z) {
  const { b } = f;
  b.box(x, 0.73, z, 1.4, 0.035, 0.6, WHITE);
  for (const s of [-0.6, 0.6]) { b.bar([x + s, 0.07, z], [x + s, 0.73, z], 0.05, METAL); b.bar([x + s, 0.07, z - 0.27], [x + s, 0.07, z + 0.27], 0.045, METAL); for (const t of [-0.27, 0.27]) b.box(x + s, 0, z + t, 0.05, 0.06, 0.05, BLACK); }
  f.block(x - 0.7, z - 0.3, x + 0.7, z + 0.3);
}
// Lilac-grey fabric panels with white joints, from 0.9 m up, on a wall from (x0, z0) on your left to (x1, z1). doors: [from, to] along the wall.
function fabric(f, x0, z0, x1, z1, doors = []) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.2)), at = t => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.02) / n), q = at((i + 0.98) / n), u = i / n * l, v = (i + 1) / n * l, door = doors.some(([a, c]) => v > a && u < c);
    for (let j = door ? 2 : 0; j < 3; j++) f.b.side(p[0], p[1], q[0], q[1], 0.92 + j * 0.92, 1.8 + j * 0.92, '#a79fb0');
  }
}
// A felt study pod that opens towards -z: corners cut to look rounded, a dark frame, a glass door and a blue inside.
function pod(f, x, z) {
  const { b } = f, felt = '#cfc9d0', frame = '#5f686d', blue = '#0f8fc4', h = 2.2, w = 0.65, d = 0.6, c = 0.1;
  const out = [[-w + c, -d], [-w, -d + c], [-w, d - c], [-w + c, d], [w - c, d], [w, d - c], [w, -d + c], [w - c, -d]].map(([u, v]) => [x + u, z + v]);
  for (let i = 0; i < 7; i++) b.side(...out[i], ...out[i + 1], 0, h, felt);
  b.face(out.map(([u, v]) => [u, h, v]).reverse(), felt);
  const i = w - c, front = z - d, back = z + d - 0.09;
  b.side(x + i, back, x - i, back, 0.05, h - 0.12, blue); b.side(x - i, back, x - i, front, 0.05, h - 0.12, blue); b.side(x + i, front, x + i, back, 0.05, h - 0.12, blue);
  b.down(x - i, front, x + i, back, h - 0.12, '#e8eaec'); b.up(x - i, front, x + i, back, 0.02, '#55585c');
  const m = x + 0.02;
  for (const u of [x - w + c, m, x + w - c]) b.bar([u, 0, front - 0.01], [u, h, front - 0.01], 0.07, frame);
  for (const y of [0.05, h - 0.06]) b.bar([x - w + c, y, front - 0.01], [x + w - c, y, front - 0.01], 0.1, frame);
  b.side(m, front - 0.02, x - w + c, front - 0.02, 0.1, h - 0.1, '#bcd3dc', { glass: true });
  b.bar([x - 0.1, 1.0, front - 0.05], [x - 0.1, 1.14, front - 0.05], 0.03, BLACK);
  b.box(x, 0.72, back - 0.2, 0.9, 0.035, 0.38, WHITE); b.cyl(x + 0.15, 0.4, z - 0.1, 0.17, 0.06, '#8d9196', {}, 8); b.cyl(x + 0.15, 0, z - 0.1, 0.03, 0.4, CHAIR, {}, 5);
  b.lamp(x, z, h - 0.13, 0.07);
  f.block(x - w, z - d, x + w, z + d);
}
function reading(f) {
  const { b } = f;
  arched(f, 31, 0.085, 3, 2.3);
  for (const z of [2.6, 4.4, 6.2, 8, 9.8]) for (const x of [29.6, 32.4]) { foldingTable(f, x, z); for (const s of [-0.33, 0.33]) deskChair(f, x + s, z - 0.55, 0, '#1b1c1f', '#c2185b'); }
  // The white board between the two pods.
  b.side(32, 15.86, 30, 15.86, 0.95, 2.15, '#fbfcfc'); b.box(31, 0.91, 15.86, 2.05, 0.04, 0.08, METAL); b.box(31, 2.15, 15.87, 2.05, 0.04, 0.03, METAL);
  for (const x of [29.05, 32.95]) pod(f, x, 15.25);
  fabric(f, 28.095, 15.9, 28.095, 0.1, [[1.6, 3.4]]); fabric(f, 33.905, 0.1, 33.905, 15.9, [[10.9, 13]]);
  fabric(f, 33.9, 15.9, 28.1, 15.9); fabric(f, 28.1, 0.095, 29.4, 0.095); fabric(f, 32.6, 0.095, 33.9, 0.095);
  plant(f, 28.7, 1.1, 1.6);
  for (const x of [29.5, 31, 32.5]) for (const z of [2.5, 5, 7.5, 10, 12.5]) b.lamp(x, z, H - 0.012, 0.09);
}

// ---------- lobby, x 34 to 42 ----------
// The wall of greetings, on the wall x = 42. Words and colours after the picture; no logo.
function greetings(f) {
  const W = 700, T = 300, RED = '#b03038', NAVY = '#2e2a66', BLUE = '#3a78b0';
  // [word, x, y, size, width, colour, upright]
  const words = [['VINUNIVERSITY', 350, 122, 96, 680, NAVY], ['Здравствуйте', 170, 62, 40, 220, RED], ['여보세요', 160, 24, 32, 130, NAVY], ['CIAO', 292, 24, 36, 90, NAVY], ['ALO', 345, 40, 46, 80, NAVY, 1], ['OLA', 462, 24, 40, 80, NAVY], ['BONJOUR', 485, 62, 46, 200, RED], ['OHAYO', 582, 22, 24, 90, BLUE], ['こんにちは', 628, 62, 22, 110, NAVY], ['SALAM', 130, 190, 38, 130, NAVY], ['HELLO', 232, 222, 48, 115, RED, 1], ['OLA', 318, 196, 56, 110, BLUE], ['HALLO', 432, 190, 36, 100, RED], ['XIN CHÀO', 558, 226, 44, 135, RED, 1], ['TASHI DELEK', 505, 228, 22, 125, BLUE, 1], ['NAMASTE', 630, 186, 26, 100, NAVY], ['SALUTO', 634, 228, 30, 100, BLUE], ['你好', 318, 248, 28, 60, NAVY], ['MERHEBA', 420, 236, 24, 100, NAVY, 1], ['SALUT', 420, 214, 14, 50, NAVY], ['BONJOUR', 130, 228, 20, 100, NAVY], ['NOROC', 58, 130, 16, 60, BLUE], ['OHAYO', 62, 205, 30, 90, BLUE], ['SALVE', 372, 262, 12, 40, NAVY]];
  const cols = 4, rows = 3, pw = 7 / cols, ph = 3 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const along = -3.5 + pw * (i + 0.5);
    // s = -1: the wall is seen from -x, so left is towards -z.
    f.plate([41.9, 8 + along], false, -1, 3.45 - ph * (j + 1), pw, ph, (g, cw, ch) => {
      g.scale(cw / (W / cols), ch / (T / rows)); g.translate(-i * W / cols, -j * T / rows);
      for (const [t, x, y, size, max, colour, up] of words) { g.save(); g.translate(x, y); if (up) g.rotate(-Math.PI / 2); write(g, t, 0, 0, size, max, colour, 800); g.restore(); }
    });
  }
}
function lobby(f) {
  const { b } = f;
  greetings(f);
  pane(f, 35, 0.085, 36.6, 0.085, 0.15, 3.2, { cols: 2, rows: 3 }); pane(f, 39.4, 0.085, 41, 0.085, 0.15, 3.2, { cols: 2, rows: 3 });
  panels(f, 41.9, 15.9, 34.1, 15.9, 3.5);
  f.maybe(true, () => {
    // A reception desk at the back, and two benches.
    f.solid(38, 0, 13.6, 2.8, 1.05, 0.7, '#d9c29a'); b.box(38, 1.05, 13.6, 2.95, 0.05, 0.8, WHITE);
    for (const z of [4.4, 8.4]) { f.solid(34.75, 0.3, z, 0.55, 0.14, 1.8, '#5a6b7d'); for (const s of [-0.75, 0.75]) b.box(34.75, 0, z + s, 0.45, 0.3, 0.08, BLACK); }
  });
  plant(f, 41.3, 13.2, 1.7); plant(f, 34.7, 1, 1.5);
  for (const x of [36, 40]) for (let z = 2; z < 15; z += 3) b.lamp(x, z, H - 0.012, 0.13);
}

export const floor1 = {
  looks: { jcafe: { floor: 'jtile', wall: WHITE, ceil: 'white', h: H, bare: true }, jlobby: { floor: 'jtile', wall: WHITE, ceil: 'white', h: H, bare: true } },
  surfaces: {
    jtile: [2.4, g => { g.fillStyle = '#d6d5d0'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#b6b5b0'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }],
  },
  rooms: [
    ['', 'jcafe', 0, 0, 18, 16, 'Nhà ăn', SEEN], ['', 'jcafe', 18, 0, 28, 16, 'Phòng sinh hoạt chung', SEEN],
    ['', 'jcafe', 28, 0, 34, 16, 'Phòng đọc', SEEN], ['', 'jlobby', 34, 0, 42, 16, 'Sảnh ký túc xá'],
  ],
  walls: [
    [0, 0, 42, 0, [[38, 2.4, 'out']]], [0, 16, 42, 16], [0, 0, 0, 16], [42, 0, 42, 16, [[1.6, 1.8, 'gap']]],
    [18, 0, 18, 16, [[3, 1.8, 'gap'], [14, 1.8, 'gap']], 'glass'],
    [28, 0, 28, 16, [[12.6, 1.6, 'gap']]], [34, 0, 34, 16, [[12, 1.8, 'glazed']]],
  ],
  sights: [['Nhà ăn', 1, 3.2, 14.6, 9, 6], ['Phòng sinh hoạt chung', 1, 22.2, 13.2, 24.5, 3], ['Phòng đọc', 1, 31, 13.4, 31, 0], ['Sảnh ký túc xá', 1, 35.5, 4, 42, 9]],
  detail(f) { cafeteria(f); hub(f); reading(f); lobby(f); },
};
