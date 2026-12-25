// Sports complex K, part 4: z 0 to 27 on both floors: lobby, gymnasium, fitness room, and the rooms above.
// The gymnasium follows two clear pictures of VinUni's tour; the lobby and fitness room only overlaid ones; the rest has none.
// All sizes are guesses except the hall's 840 m2 (35 by 24 m): court 28 by 15 m, stand of six rows, ceiling 9 m, lobby 4.2 m.
import { SEEN } from './core.js';
import { write } from './surfaces.js';
import { chair, pane, plant } from './kit.js';

const BLUE = '#2450a8', NAVY = '#27357a', RUBBER = '#2c2e33', FRAME = '#1b1c1f', METAL = '#9aa0a6', TAN = '#a98d77', WHITE = '#f4f4f1';

const planks = (g, r) => {
  g.fillStyle = '#c99c63'; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 16; j++) {
    let x = -r() * 200;
    while (x < 512) { const l = 90 + r() * 220; g.fillStyle = ['#cda169', '#c4955b', '#d2a870', '#c89a61'][Math.floor(r() * 4)]; g.fillRect(x, j * 32, l, 31); g.fillStyle = 'rgba(100,66,30,.3)'; g.fillRect(x + l - 1, j * 32, 1.5, 32); x += l; }
    g.fillStyle = 'rgba(100,66,30,.22)'; g.fillRect(0, j * 32 + 31, 512, 1);
  }
};
// Upright wall panels, 0.6 m wide and 1.5 m high.
const panels = (g, r) => {
  g.fillStyle = '#d6ae8c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,235,210' : '110,70,40'},.07)`; g.fillRect(i * 128, 0, 128, 512); }
  g.fillStyle = 'rgba(95,62,40,.45)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 3, 512); for (const y of [0, 320]) g.fillRect(0, y, 512, 3);
};

// ---------- drawing helpers ----------
// A flat line on the floor, from (x0, z0) to (x1, z1).
function line(f, x0, z0, x1, z1, paint, w = 0.07, y = 0.012) {
  const l = Math.hypot(x1 - x0, z1 - z0) || 1, px = -(z1 - z0) / l * w / 2, pz = (x1 - x0) / l * w / 2;
  f.b.face([[x0 + px, y, z0 + pz], [x1 + px, y, z1 + pz], [x1 - px, y, z1 - pz], [x0 - px, y, z0 - pz]], paint);
}
function arc(f, x, z, r, from, to, paint, w, y, n = 20) {
  for (let i = 0; i < n; i++) { const a = from + (to - from) * i / n, c = from + (to - from) * (i + 1) / n; line(f, x + r * Math.cos(a), z + r * Math.sin(a), x + r * Math.cos(c), z + r * Math.sin(c), paint, w, y); }
}
const frameRect = (f, x0, z0, x1, z1, paint, w, y) => { line(f, x0, z0, x1, z0, paint, w, y); line(f, x1, z0, x1, z1, paint, w, y); line(f, x1, z1, x0, z1, paint, w, y); line(f, x0, z1, x0, z0, paint, w, y); };
// A large picture on a wall, cut into n plates so that it stays sharp. draw(g, W, H) works in centimetres.
// s: the side of the wall it faces, as in f.plate. upright: cut from top to bottom.
function mural(f, x, z, flat, s, y, w, h, n, draw, upright = false) {
  const W = w * 100, H = h * 100;
  for (let i = 0; i < n; i++) {
    const pw = upright ? w : w / n, ph = upright ? h / n : h, along = upright ? 0 : -w / 2 + pw * (i + 0.5);
    const at = flat ? [x + s * along, z] : [x, z - s * along];
    f.plate(at, flat, s, upright ? y + h - ph * (i + 1) : y, pw, ph, (g, cw, ch) => { g.scale(cw / (pw * 100), ch / (ph * 100)); g.translate(upright ? 0 : -i * pw * 100, upright ? -i * ph * 100 : 0); draw(g, W, H); });
  }
}
// An upright banner with its word written from top to bottom.
function banner(f, x, z, flat, s, word) {
  mural(f, x, z, flat, s, 5.1, 0.72, 2.9, 3, (g, w, h) => {
    g.fillStyle = NAVY; g.fillRect(0, 0, w, h); g.fillStyle = '#c3333c'; g.beginPath(); g.moveTo(0, h - 44); g.lineTo(w / 2, h - 16); g.lineTo(w, h - 44); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.save(); g.translate(w / 2, (h - 40) / 2); g.rotate(Math.PI / 2); write(g, word, 0, 0, 36, h - 70, '#ffffff', 800); g.restore();
  }, true);
}
const tube = (f, a, c, t = 0.05, paint = FRAME) => f.b.bar(a, c, t, paint);
// Places parts of a machine that faces the angle a (0 looks to +z): u to its right, v to its front.
function local(x, z, a) { const k = Math.cos(a), s = Math.sin(a); return (u, v, y) => [x + u * k + v * s, y, z - u * s + v * k]; }
function box(f, at, u, v, y, w, h, d, paint, a) { const p = at(u, v, y); f.b.box(p[0], y, p[2], w, h, d, paint, { a }); }
function bike(f, x, z, a) {
  const at = local(x, z, a);
  box(f, at, 0, 0.02, 0.02, 0.45, 0.06, 0.1, FRAME, a); box(f, at, 0, -0.45, 0.02, 0.45, 0.06, 0.1, FRAME, a); tube(f, at(0, -0.45, 0.08), at(0, 0.45, 0.12), 0.07, METAL);
  box(f, at, 0, 0.3, 0.14, 0.09, 0.46, 0.46, RUBBER, a); tube(f, at(0, -0.2, 0.1), at(0, -0.3, 0.92), 0.06, METAL); box(f, at, 0, -0.32, 0.92, 0.18, 0.07, 0.28, RUBBER, a);
  tube(f, at(0, 0.32, 0.55), at(0, 0.42, 1.12), 0.06, METAL); tube(f, at(-0.24, 0.42, 1.12), at(0.24, 0.42, 1.12)); for (const u of [-0.24, 0.24]) tube(f, at(u, 0.42, 1.12), at(u, 0.22, 1.16));
  box(f, at, 0, 0.48, 1.16, 0.2, 0.14, 0.05, '#3a4a66', a); box(f, at, 0, 0, 0.22, 0.34, 0.04, 0.09, '#d99a2b', a);
  f.block(x - 0.3, z - 0.3, x + 0.3, z + 0.3);
}
function elliptical(f, x, z, a) {
  const at = local(x, z, a);
  box(f, at, 0, 0, 0.02, 0.62, 0.1, 1.55, RUBBER, a); box(f, at, 0, 0.55, 0.12, 0.34, 0.55, 0.45, FRAME, a);
  for (const u of [-0.2, 0.2]) { box(f, at, u, -0.2, 0.2 + u * 0.3, 0.16, 0.05, 0.42, '#d99a2b', a); tube(f, at(u, -0.2, 0.22), at(u * 1.3, 0.5, 0.4)); tube(f, at(u * 1.5, 0.45, 0.4), at(u * 1.5, 0.3, 1.55)); }
  tube(f, at(0, 0.6, 0.6), at(0, 0.62, 1.4), 0.09, METAL); box(f, at, 0, 0.62, 1.4, 0.36, 0.28, 0.07, '#3a4a66', a);
  f.block(x - 0.45, z - 0.7, x + 0.45, z + 0.7);
}
function treadmill(f, x, z, a) {
  const at = local(x, z, a);
  box(f, at, 0, -0.1, 0.02, 0.78, 0.16, 1.7, FRAME, a); box(f, at, 0, -0.18, 0.18, 0.52, 0.02, 1.4, '#43464c', a);
  for (const u of [-0.36, 0.36]) { tube(f, at(u, 0.6, 0.15), at(u, 0.72, 1.25), 0.07); tube(f, at(u, 0.7, 1.05), at(u, 0.25, 1.0)); }
  box(f, at, 0, 0.74, 1.2, 0.8, 0.26, 0.1, '#3a4a66', a);
  f.block(x - 0.45, z - 0.95, x + 0.45, z + 0.95);
}
function weights(f, x, z, len) {
  const { b } = f;
  for (const y of [0.45, 0.85]) b.box(x, y, z, len, 0.05, 0.35, METAL);
  for (const u of [-len / 2 + 0.05, len / 2 - 0.05]) b.box(x + u, 0, z, 0.08, 0.9, 0.4, FRAME);
  for (let i = 0; i < Math.floor(len / 0.32); i++) for (const y of [0.5, 0.9]) { const u = x - len / 2 + 0.2 + i * 0.32; b.box(u, y, z, 0.12, 0.14, 0.14, RUBBER); tube(f, [u, y + 0.07, z - 0.14], [u, y + 0.07, z + 0.14], 0.03, METAL); }
  f.block(x - len / 2, z - 0.25, x + len / 2, z + 0.25);
}
function bench(f, x, z, along = 1.4) { const { b } = f; b.box(x, 0.42, z, along, 0.1, 0.36, RUBBER); for (const u of [-0.4, 0.4]) b.box(x + u * along, 0, z, 0.08, 0.42, 0.3, METAL); f.block(x - along / 2, z - 0.18, x + along / 2, z + 0.18); }
// A mirror with steel uprights on a wall from (x0, z0) to (x1, z1), (x0, z0) on your left.
function mirror(f, x0, z0, x1, z1, y0 = 0.15, y1 = 2.6) {
  const { b } = f, n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.5);
  b.side(x0, z0, x1, z1, y0, y1, '#b9cad3', { glow: true });
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; b.bar([x, y0, z], [x, y1, z], 0.03, '#e9edef'); }
}
const panelLights = (f, x0, z0, x1, z1, nx, nz, y) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + 0.5) * (x1 - x0) / nx, z = z0 + (j + 0.5) * (z1 - z0) / nz; f.b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, '#ffffff', { glow: true }); } };

// ---------- gymnasium ----------
function courts(f) {
  const cz = 9.5;
  // Badminton, three courts across the hall, in white.
  for (const cx of [9.5, 17.5, 25.5]) {
    frameRect(f, cx - 3.05, cz - 6.7, cx + 3.05, cz + 6.7, WHITE, 0.05, 0.012);
    for (const u of [-2.59, 2.59]) line(f, cx + u, cz - 6.7, cx + u, cz + 6.7, WHITE, 0.05, 0.012);
    for (const v of [-5.94, -1.98, 1.98, 5.94]) line(f, cx - 3.05, cz + v, cx + 3.05, cz + v, WHITE, 0.05, 0.012);
    for (const s of [-1, 1]) line(f, cx, cz + s * 1.98, cx, cz + s * 6.7, WHITE, 0.05, 0.012);
  }
  // Basketball in blue, along the hall.
  const B = (a, c, d, e, w = 0.09) => line(f, a, c, d, e, BLUE, w, 0.018);
  frameRect(f, 3.5, cz - 7.5, 31.5, cz + 7.5, BLUE, 0.09, 0.018); B(17.5, cz - 7.5, 17.5, cz + 7.5, 0.16); arc(f, 17.5, cz, 1.8, 0, 2 * Math.PI, BLUE, 0.1, 0.018, 28);
  for (const [end, s] of [[3.5, 1], [31.5, -1]]) {
    const hoop = end + s * 1.575, ft = end + s * 5.8, t = Math.asin(6.6 / 6.75), mid = s > 0 ? 0 : Math.PI;
    B(end, cz - 2.45, ft, cz - 2.45); B(end, cz + 2.45, ft, cz + 2.45); B(ft, cz - 2.45, ft, cz + 2.45);
    arc(f, ft, cz, 1.8, mid - Math.PI / 2, mid + Math.PI / 2, BLUE, 0.09, 0.018, 16);
    arc(f, hoop, cz, 6.75, mid - t, mid + t, BLUE, 0.09, 0.018, 28);
    const bend = hoop + s * 6.75 * Math.cos(t); for (const v of [-6.6, 6.6]) B(end, cz + v, bend, cz + v);
  }
}
// The basketball stand at the end wall x = wallX; s points from that wall into the hall.
function hoop(f, wallX, s) {
  const { b } = f, cz = 9.5, x = wallX + s * 2.2, board = wallX + s * 4.7, rim = board + s * 0.38;
  for (const v of [-0.55, 0.55]) { b.box(x, 0, cz + v, 0.3, 2.3, 0.3, '#2a48a8'); tube(f, [x, 2.3, cz + v], [board - s * 0.06, 3.3, cz + v * 0.5], 0.09, '#d9dcde'); tube(f, [x, 1.5, cz + v], [board - s * 0.06, 3.0, cz + v * 0.5], 0.06, '#d9dcde'); }
  b.face([[board, 2.9, cz - 0.9], [board, 2.9, cz + 0.9], [board, 3.95, cz + 0.9], [board, 3.95, cz - 0.9]], '#cfe3ea', { glass: true });
  for (const [y0, y1, a, c] of [[2.9, 2.9, -0.9, 0.9], [3.95, 3.95, -0.9, 0.9], [2.9, 3.95, -0.9, -0.9], [2.9, 3.95, 0.9, 0.9], [3.05, 3.05, -0.3, 0.3], [3.5, 3.5, -0.3, 0.3], [3.05, 3.5, -0.3, -0.3], [3.05, 3.5, 0.3, 0.3]]) tube(f, [board, y0, cz + a], [board, y1, cz + c], 0.05, WHITE);
  b.box(board, 2.84, cz, 0.1, 0.1, 1.9, '#2a48a8');
  const ring = i => [rim + 0.23 * Math.cos(i * Math.PI / 5), cz + 0.23 * Math.sin(i * Math.PI / 5)];
  for (let i = 0; i < 10; i++) { const [p, q] = [ring(i), ring(i + 1)]; tube(f, [p[0], 3.05, p[1]], [q[0], 3.05, q[1]], 0.035, '#e0561c'); tube(f, [p[0], 3.05, p[1]], [rim + (q[0] - rim) * 0.6, 2.65, cz + (q[1] - cz) * 0.6], 0.012, WHITE); }
  f.block(x - 0.3, cz - 0.75, x + 0.3, cz + 0.75);
}
// The blue pull-out stand along z = 24: six rows, aisles with half steps, a black rail behind the top row.
function stand(f) {
  const { b } = f, x0 = 3, x1 = 32, z0 = 19.3, deep = 0.74, rise = 0.3, aisles = [3.0, 10.2, 17.5, 24.8, 31.2], aw = 0.8;
  for (let i = 0; i < 6; i++) {
    const z = z0 + i * deep, h = rise * (i + 1);
    b.box((x0 + x1) / 2, 0, z + deep / 2, x1 - x0, h - 0.1, deep, '#6f737a');
    for (let k = 0; k + 1 < aisles.length; k++) { const a = aisles[k] + aw, c = aisles[k + 1]; b.box((a + c) / 2, h - 0.1, z + 0.22, c - a - 0.06, 0.14, 0.34, NAVY); b.box((a + c) / 2, h + 0.02, z + 0.44, c - a - 0.06, 0.24, 0.07, BLUE); }
    for (const a of aisles.slice(0, -1)) for (const [dz, dy] of [[0.18, -0.15], [0.55, 0]]) b.box(a + aw / 2, h - 0.1 + dy, z + dz, aw - 0.06, 0.1, 0.34, '#b4b8bd');
  }
  const top = 6 * rise, back = z0 + 6 * deep + 0.02;
  for (let x = x0; x < x1 - 0.5; x += 1.45) { const a = x + 0.08, c = x + 1.35; tube(f, [a, top - 0.1, back], [a, top + 1.05, back], 0.045); tube(f, [c, top - 0.1, back], [c, top + 1.05, back], 0.045); tube(f, [a, top + 1.05, back], [c, top + 1.05, back], 0.045); for (const u of [0.33, 0.64, 0.95]) tube(f, [a + u, top, back], [a + u, top + 1.05, back], 0.022); }
  f.block(x0, z0 - 0.05, x1, 24);
}
function gym(f) {
  const { b } = f;
  courts(f); hoop(f, 0, 1); f.maybe(true, () => hoop(f, 35, -1)); stand(f);
  // Ledge around the hall, the columns, and the banners above it.
  b.box(17.5, 4.1, 23.8, 34.8, 0.5, 0.22, TAN); b.box(17.5, 4.1, 0.2, 34.8, 0.3, 0.22, TAN); b.box(0.2, 4.1, 12, 0.22, 0.3, 23.6, TAN); b.box(34.8, 4.1, 12, 0.22, 0.3, 23.6, TAN);
  for (const x of [4.5, 11, 18.3, 27]) b.box(x, 0, 23.78, 0.55, 8.99, 0.26, '#b79a88');
  for (const z of [4.5, 14]) { b.box(0.22, 0, z, 0.26, 8.99, 0.55, '#b79a88'); }
  banner(f, 18.3, 23.63, true, -1, 'CREATIVITY'); banner(f, 11, 23.63, true, -1, 'ENTREPRENEURIAL MINDSET'); banner(f, 4.5, 23.63, true, -1, 'LEADERSHIP');
  banner(f, 0.37, 14, false, 1, 'COMMITMENT'); banner(f, 0.37, 4.5, false, 1, 'CREATIVITY');
  mural(f, 18.3, 23.54, true, -1, 4.12, 7.2, 0.5, 5, (g, w, h) => { g.save(); g.transform(1, 0, -0.18, 1, 9, 0); write(g, 'VINUNIVERSITY', w / 2, h / 2 + 2, 58, w - 20, '#1f2f7c', 800); g.restore(); });
  // Two rows of black windows on the side wall z = 0 and the hoop wall.
  for (let x = 3; x < 34; x += 4.1) for (const [y0, y1] of [[1.0, 3.6], [5.0, 7.7]]) pane(f, x - 1.05, 0.085, x + 1.05, 0.085, y0, y1, { cols: 3, rows: 4 });
  for (const z of [2.3, 7.1, 11.6, 16.6, 20.6]) for (const [y0, y1] of [[1.0, 3.6], [5.0, 7.7]]) { if (z > 19 && y0 < 2) continue; pane(f, 0.085, z + 1, 0.085, z - 1, y0, y1, { cols: 3, rows: 4 }); }
  // The rolled-up white screen high on the window wall.
  b.box(11.2, 7.9, 0.2, 5.4, 0.9, 0.12, WHITE);
  // Padding along the foot of the walls, and net posts put away by the hoop.
  b.box(17.5, 0, 0.14, 34.7, 0.9, 0.08, '#9a7a68');
  for (const z of [6.4, 6.9, 12.2, 12.7]) { b.box(0.55, 0, z, 0.55, 0.08, 0.3, METAL); tube(f, [0.55, 0.08, z], [0.55, 1.6, z], 0.06, '#d9dcde'); }
  // Ceiling lamps and air vents, and a lower strip with small lamps round the edge.
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) b.lamp(3 + i * 4.85, 3.4 + j * 5.6, 8.98, 0.24);
  for (let i = 0; i < 6; i++) for (const z of [6.2, 17.4]) b.down(5 + i * 5, z - 0.3, 5.6 + i * 5, z + 0.3, 8.985, '#55585c');
  for (const [a, c, d, e] of [[0.1, 0.1, 34.9, 1.2], [0.1, 22.8, 34.9, 23.9], [0.1, 1.2, 1.2, 22.8], [33.8, 1.2, 34.9, 22.8]]) b.down(a, c, d, e, 8.7, '#e8e5df');
  for (let x = 2; x < 34; x += 2.6) for (const z of [0.7, 23.3]) b.lamp(x, z, 8.69, 0.11);
  for (let z = 2.6; z < 22; z += 2.6) for (const x of [0.65, 34.35]) b.lamp(x, z, 8.69, 0.11);
}

// ---------- lobby ----------
// A drop-shaped badge with a simple figure: run, swim, ball or shuttle.
const badge = (colour, kind) => (g, w, h) => {
  g.fillStyle = colour; g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, 8); g.bezierCurveTo(w - 6, h * 0.7, w * 0.75, h * 0.86, w / 2, h - 4); g.bezierCurveTo(w * 0.25, h * 0.86, 6, h * 0.7, 8, 8); g.fill();
  g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  g.beginPath(); g.arc(w * 0.54, h * 0.2, 7, 0, 7); g.fill();
  if (kind === 0) { L(w * 0.5, h * 0.32, w * 0.45, h * 0.52, w * 0.62, h * 0.62, w * 0.55, h * 0.76); L(w * 0.45, h * 0.52, w * 0.3, h * 0.68, w * 0.2, h * 0.66); L(w * 0.28, h * 0.42, w * 0.5, h * 0.34, w * 0.7, h * 0.44); }
  else if (kind === 1) { L(w * 0.22, h * 0.5, w * 0.5, h * 0.32, w * 0.66, h * 0.46); for (const y of [0.6, 0.71]) L(w * 0.24, h * y, w * 0.38, h * (y - 0.05), w * 0.52, h * y, w * 0.66, h * (y - 0.05), w * 0.76, h * y); }
  else { L(w * 0.5, h * 0.32, w * 0.5, h * 0.55, w * 0.38, h * 0.76); L(w * 0.5, h * 0.55, w * 0.64, h * 0.74); L(w * 0.3, h * 0.3, w * 0.5, h * 0.38, w * 0.72, h * 0.28); g.beginPath(); g.arc(w * 0.76, h * 0.22, 9, 0, 7); kind === 2 ? g.fill() : g.stroke(); }
};
const word = (text, size, colour, italic) => (g, w, h) => { g.save(); if (italic) g.transform(1, 0, -0.2, 1, h * 0.1, 0); write(g, text, w / 2, h / 2, size, w - 10, colour, 800); g.restore(); };
function lobby(f) {
  const { b } = f;
  // Glazed front on either side of the entrance.
  for (const [a, c] of [[35.3, 38.2], [41.8, 44.7]]) pane(f, a, 0.085, c, 0.085, 0.15, 3.9, { cols: 3, rows: 3 });
  pane(f, 38.5, 0.085, 41.5, 0.085, 2.4, 3.9, { cols: 4, rows: 1 });
  // Black bands in the floor, running to the doors.
  for (const x of [38.0, 38.45, 41.55, 42.0]) line(f, x, 0.4, x, 23.4, '#26272b', 0.14, 0.008);
  // The white wall of sports badges and words, seen on the left when facing the entrance.
  [[10.8, '#c3333c', 2], [8.6, NAVY, 0], [6.4, '#c3333c', 1], [4.2, '#1f8a5a', 3]].forEach(([z, c, k]) => mural(f, 35.1, z, false, 1, 2.35 + (z > 9 ? 0.45 : z > 7 ? 0.2 : 0), 0.85, 1.1, 2, badge(c, k), true));
  [['HIGHER', 10.9], ['STRONGER', 7.3], ['FASTER', 3.6]].forEach(([t, z]) => mural(f, 35.1, z, false, 1, 1.45, 3.1, 0.55, 2, word(t, 46, '#232833', true)));
  plant(f, 35.75, 12.3, 1.7);
  for (let i = 0; i < 3; i++) chair(f, 35.65, 5.6 + i * 0.62, Math.PI / 2, '#3a3d44');
  // The black-framed front of the fitness room, with its lettering, up to the lobby ceiling.
  b.side(44.93, 0.1, 44.93, 13, 3, 4.19, '#2c323b'); b.side(45.07, 13, 45.07, 0.1, 3, 3.4, '#e9e8e4');
  for (let z = 0.1; z <= 13.01; z += 1.29) b.bar([44.9, 3, z], [44.9, 4.19, z], 0.07, FRAME);
  b.bar([44.9, 3.6, 0.1], [44.9, 3.6, 13], 0.07, FRAME);
  ['BODY', 'MIND', 'SPIRIT'].forEach((t, i) => mural(f, 44.88, 4.3, false, -1, 1.95 - i * 0.45, 2.2, 0.42, 2, word(t, 38, '#f6f6f6', true)));
  mural(f, 44.88, 11.5, false, -1, 2.35, 2.6, 0.5, 2, (g, w, h) => { g.fillStyle = '#c3333c'; g.beginPath(); g.moveTo(6, 8); g.lineTo(44, h / 2); g.lineTo(6, h - 8); g.fill(); write(g, 'GYM AND FITNESS', w / 2 + 22, h / 2, 30, w - 66, '#ffffff', 800); });
  // The lobby ceiling is higher than the passages next to it: close the step.
  b.side(44.995, 13, 44.995, 27, 3.59, 4.2, '#f2f2f0'); b.side(45, 24, 35, 24, 3.59, 4.2, '#f2f2f0');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) b.lamp(36.8 + i * 3.2, 2 + j * 3.4, 4.19, 0.13);
  // The passage behind the gymnasium: benches, leaving both doors at z = 27 free.
  for (const x of [11, 19, 27]) bench(f, x, 24.35, 2.4);
  for (let x = 2; x < 45; x += 3.4) b.lamp(x, 25.5, 3.59, 0.11);
}

// ---------- fitness, yoga ----------
function fitness(f) {
  for (let x = 47.3; x < 70; x += 3.15) pane(f, x - 1.35, 0.085, x + 1.35, 0.085, 0.25, 3.0, { cols: 2, rows: 2 });
  for (const z of [2.2, 5.4, 8.6]) pane(f, 70.915, z - 1.35, 70.915, z + 1.35, 0.25, 3.0, { cols: 2, rows: 2 });
  for (let i = 0; i < 5; i++) elliptical(f, 49 + i * 2, 2.1, Math.PI);
  for (let i = 0; i < 4; i++) treadmill(f, 60.2 + i * 1.9, 2.3, Math.PI);
  for (let i = 0; i < 9; i++) bike(f, 50 + i * 1.7, 4.9, Math.PI);
  weights(f, 58, 12.55, 3.4); weights(f, 63, 12.55, 3.4);
  for (const x of [57, 59.5, 62, 64.5]) { bench(f, x, 10.4, 1.3); tube(f, [x - 0.8, 0.75, 10.75], [x + 0.8, 0.75, 10.75], 0.035, METAL); for (const u of [-0.75, 0.75]) f.b.box(x + u, 0.58, 10.75, 0.08, 0.34, 0.34, RUBBER); }
  for (const x of [68, 69.6]) { const { b } = f; for (const u of [-0.55, 0.55]) b.box(x + u * 0.9, 0, 10, 0.09, 2.2, 0.09, FRAME); tube(f, [x - 0.5, 2.2, 10], [x + 0.5, 2.2, 10], 0.07); tube(f, [x - 0.7, 1.3, 10], [x + 0.7, 1.3, 10], 0.04, METAL); for (const u of [-0.66, 0.66]) b.box(x + u, 1.08, 10, 0.07, 0.44, 0.44, RUBBER); f.block(x - 0.7, 9.75, x + 0.7, 10.25); }
  f.b.side(70, 12.9, 52.4, 12.9, 2.05, 3.05, '#1d2233');
  mural(f, 61.2, 12.88, true, -1, 2.08, 13.6, 0.95, 5, (g, w, h) => { g.transform(1, 0, -0.18, 1, 8, 0); write(g, "IF IT DOESN'T CHALLENGE YOU,", w / 2, h * 0.3, 40, w - 60, '#ffffff', 800); write(g, "IT DOESN'T CHANGE YOU", w / 2, h * 0.73, 40, w - 60, '#ffffff', 800); });
  panelLights(f, 45.5, 0.5, 70.5, 12.5, 8, 4, 3.388);
}
function yoga(f) {
  const { b } = f;
  mirror(f, 53, 13.095, 70, 13.095);
  const mats = ['#7e5aa8', '#3f8f86', '#c46a78', '#4f76b8'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 55.5 + i * 3.7, z = 16 + j * 2.7; b.up(x - 0.33, z - 0.9, x + 0.33, z + 0.9, 0.012, mats[(i + j) % 4]); }
  for (const z of [15.5, 16.6]) { b.box(70.5, 0, z, 0.55, 0.45, 0.9, '#d3bd9b'); for (let k = 0; k < 4; k++) b.box(70.5, 0.45 + k * 0.001, z - 0.3 + k * 0.2, 0.16, 0.16, 0.16, mats[k]); f.block(70.2, z - 0.5, 70.9, z + 0.5); }
  plant(f, 70.4, 26.4, 1.5);
  panelLights(f, 52.5, 13.5, 70.5, 26.5, 5, 4, 3.388);
}

// ---------- floor 2 ----------
function music(f) {
  const { b } = f;
  // An upright piano with its stool.
  f.solid(37.45, 0, 3, 0.6, 1.25, 1.5, '#17181a'); b.box(37.85, 0.7, 3, 0.25, 0.08, 1.4, '#17181a'); b.box(37.86, 0.78, 3, 0.16, 0.025, 1.3, '#f4f2ea'); for (let i = 0; i < 9; i++) if (i % 3 !== 2) b.box(37.83, 0.805, 2.45 + i * 0.135, 0.09, 0.02, 0.05, '#17181a'); b.box(38.5, 0, 3, 0.35, 0.48, 0.7, '#2b2320');
  // A drum kit.
  const drum = (x, z, r, y, h) => { b.cyl(x, y, z, r, h, '#a5262c', {}, 12); b.cyl(x, y + h, z, r * 0.96, 0.015, '#efece4', {}, 12); };
  drum(43, 2, 0.38, 0.05, 0.45); drum(42.4, 2.7, 0.19, 0.55, 0.16); drum(43.6, 2.7, 0.22, 0.5, 0.3); drum(42.7, 1.6, 0.14, 0.75, 0.16); drum(43.3, 1.6, 0.14, 0.75, 0.16);
  for (const [x, z] of [[42, 1.6], [44.1, 1.8]]) { b.cyl(x, 0, z, 0.015, 1.15, METAL, {}, 5); b.cyl(x, 1.15, z, 0.26, 0.012, '#c9a54a', {}, 14); }
  b.cyl(43, 0, 3.5, 0.2, 0.5, '#222', {}, 10); f.block(41.8, 1.2, 44.4, 3.8);
  for (const [x, z] of [[39.2, 6.6], [40.8, 7.3], [42.6, 6.6]]) { chair(f, x, z + 0.8, Math.PI); b.cyl(x, 0, z, 0.015, 1.0, FRAME, {}, 5); b.box(x, 1.0, z, 0.45, 0.32, 0.03, FRAME); }
  for (let z = 1.2; z < 10; z += 1.7) b.side(44.91, z - 0.6, 44.91, z + 0.6, 0.9, 2.3, '#6b7280');
  panelLights(f, 37.5, 0.5, 44.5, 10.5, 3, 4, 3.388);
}
function dance(f) {
  const { b } = f;
  mirror(f, 70.8, 12.905, 52, 12.905);
  // The barre along the windows.
  b.bar([47, 1.05, 0.45], [69.5, 1.05, 0.45], 0.06, '#b08563'); for (let x = 47; x <= 69.6; x += 2.5) { b.bar([x, 0, 0.45], [x, 1.05, 0.45], 0.04, METAL); }
  f.block(46.9, 0.3, 69.6, 0.55);
  b.box(46, 0, 0.9, 0.5, 0.9, 0.5, '#2c2e33'); f.block(45.7, 0.6, 46.3, 1.2);
  panelLights(f, 45.5, 0.5, 70.5, 12.5, 7, 3, 3.388);
}
function kendo(f) {
  const { b } = f;
  frameRect(f, 56, 14.5, 67, 25.5, WHITE, 0.08, 0.012); for (const u of [-1.2, 1.2]) line(f, 61.5 + u, 19.6, 61.5 + u, 20.4, WHITE, 0.08, 0.012);
  // Bamboo swords in racks, and armour on stands.
  for (const z of [16, 20, 24]) { b.box(70.75, 0.3, z, 0.12, 0.08, 1.8, '#6a4c34'); b.box(70.75, 1.15, z, 0.12, 0.08, 1.8, '#6a4c34'); for (let i = 0; i < 9; i++) b.bar([70.68, 0.2, z - 0.8 + i * 0.2], [70.68, 1.45, z - 0.8 + i * 0.2], 0.035, '#d9b56d'); f.block(70.55, z - 0.95, 70.9, z + 0.95); }
  for (let i = 0; i < 5; i++) { const x = 55 + i * 2.4, z = 26.4; b.box(x, 0, z, 0.55, 0.3, 0.4, '#6a4c34'); b.box(x, 0.3, z, 0.42, 0.5, 0.26, '#1d2436'); b.box(x, 0.8, z, 0.3, 0.3, 0.3, '#14161c'); for (let k = -1; k <= 1; k++) b.bar([x + k * 0.07, 0.82, z - 0.17], [x + k * 0.07, 1.08, z - 0.17], 0.012, METAL); f.block(x - 0.3, z - 0.22, x + 0.3, z + 0.22); }
  panelLights(f, 52.5, 13.5, 70.5, 26.5, 5, 4, 3.388);
}
function upstairs(f) {
  const { b } = f;
  for (const x of [39.5, 43]) bench(f, x, 26.4, 2); plant(f, 37.6, 12, 1.5); plant(f, 37.6, 26.2, 1.5);
  for (let z = 13; z < 27; z += 3.2) b.lamp(41, z, 3.59, 0.11);
}

export const floor1 = {
  looks: {
    kgym: { floor: 'kgymfloor', wall: 'kgympanel', ceil: 'tiles', h: 9, bare: true },
    kgymlobby: { floor: 'stone', wall: '#f2f2f0', ceil: 'white', h: 4.2, bare: true },
    kgymfit: { floor: 'darkvinyl', wall: '#e9e8e4', ceil: 'tiles', h: 3.4, bare: true },
    klobby: { floor: 'vinyl', wall: '#f2f2f0', ceil: 'white', h: 3.6, bare: true },
    kroom: { floor: 'kgymfloor', wall: '#e9e8e4', ceil: 'tiles', h: 3.4 },
  },
  surfaces: { kgymfloor: [3, planks], kgympanel: [2.4, panels] },
  rooms: [['', 'kgym', 0, 0, 35, 24, 'Nhà thi đấu', SEEN], ['', 'klobby', 0, 24, 45, 27, 'Hành lang'], ['', 'kgymlobby', 35, 0, 45, 27, 'Sảnh thể thao'], ['', 'kgymfit', 45, 0, 71, 13, 'Phòng gym'], ['', 'stairs', 45, 17, 52, 24, 'Cầu thang'], ['', 'klobby', 45, 13, 52, 27, 'Hành lang sau'], ['', 'kroom', 52, 13, 71, 27, 'Phòng yoga']],
  walls: [[0, 0, 71, 0, [[40, 3, 'out']]], [35, 0, 35, 24, [[14, 1.8, 'glazed', 'Nhà thi đấu']]], [0, 24, 35, 24], [45, 0, 45, 13, [[9, 1.8, 'office', 'Phòng gym']], 'glass'], [45, 17, 45, 24], [45, 17, 52, 17], [45, 24, 52, 24, [[51.1, 1.4, 'gap']]], [45, 13, 71, 13], [52, 13, 52, 27, [[25.6, 1.2, 'wood', 'Phòng yoga']]]],
  sights: [['Nhà thi đấu', 1, 30, 4, 4, 18], ['Sảnh thể thao', 1, 40, 17, 40, 0], ['Phòng gym', 1, 47, 8, 62, 3]],
  detail(f) { gym(f); f.maybe(true, () => { lobby(f); fitness(f); yoga(f); }); },
};
export const floor2 = {
  rooms: [['', 'stairs', 45, 17, 52, 24, 'Cầu thang'], ['', 'kroom', 37, 0, 45, 11, 'Phòng nhạc'], ['', 'kroom', 45, 0, 71, 13, 'Phòng nhảy'], ['', 'kroom', 52, 13, 71, 27, 'Phòng Kendo'], ['', 'klobby', 37, 11, 52, 27, 'Hành lang tầng 2']],
  walls: [[37, 0, 71, 0], [45, 0, 45, 13], [37, 11, 45, 11, [[41, 1.2, 'wood', 'Phòng nhạc']]], [45, 13, 71, 13, [[48.5, 1.6, 'wood', 'Phòng nhảy']]], [45, 17, 45, 24], [45, 17, 52, 17], [45, 24, 52, 24, [[51.1, 1.4, 'gap']]], [52, 13, 52, 27, [[25.6, 1.2, 'wood', 'Phòng Kendo']]]],
  sights: [['Phòng nhảy', 2, 47, 11, 62, 6]],
  detail(f) { f.maybe(true, () => { music(f); dance(f); kendo(f); upstairs(f); }); },
};
