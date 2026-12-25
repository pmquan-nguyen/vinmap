// Medical simulation centre, Tòa F, drawn after reference pictures. No plan:
// sizes, room order and doors are guesses.
import { SEEN } from './core.js';

const H = 3, BLACK = '#1b1c1f', WHITE = '#f4f3ef', METAL = '#c9ced1', GREY = '#8b9097', OAK = '#b8935a', LOUVRE = '#8a6c42', CREAM = '#ece6d6', SKY = '#2fa3cf', SKIN = '#d9a77c', BEIGE = '#e6cdb3', FABRIC = '#c3c8ca', TROLLEY = '#3f7fa6', CURTAIN = '#f0cf86', BROWN = '#6b4634', BLUE = '#1226e0', COPPER = '#a5582f', DARK = '#2b2f2e', PAL = '#fbfbf8', WOOD = '#c59a63';

// A mesh chair on a light frame, facing the angle a (0 looks to +z). 40 triangles, 44 with arms.
function seat(f, x, z, a, arms) {
  const { b } = f, s = Math.sin(a), k = Math.cos(a), P = (u, y, v) => [x + u * k + v * s, y, z - u * s + v * k], cloth = '#222327';
  b.face([P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22), P(0.23, 0.47, -0.2), P(-0.23, 0.47, -0.2)], cloth);
  b.face([P(0.23, 0.42, 0.22), P(-0.23, 0.42, 0.22), P(-0.23, 0.47, 0.22), P(0.23, 0.47, 0.22)], cloth);
  const q = [P(-0.21, 0.6, -0.22), P(0.21, 0.6, -0.22), P(0.21, 1.02, -0.28), P(-0.21, 1.02, -0.28)];
  b.face(q, '#33353b'); b.face([...q].reverse(), '#33353b');
  for (const u of [-0.2, 0.2]) { b.bar(P(u, 0, 0.22), P(u, 0.45, -0.12), 0.028, METAL); b.bar(P(u, 0, -0.24), P(u, 0.62, -0.22), 0.028, BLACK); }
  if (arms) for (const u of [-0.27, 0.23]) b.face([P(u, 0.66, 0.14), P(u + 0.04, 0.66, 0.14), P(u + 0.04, 0.66, -0.22), P(u, 0.66, -0.22)], BLACK);
}
function lights(f, x0, z0, nx, nz, dx, dz) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * dx, z = z0 + j * dz; f.b.down(x - 0.45, z - 0.3, x + 0.45, z + 0.3, H - 0.012, '#ffffff', { glow: true }); } }
function vents(f, list) { for (const [x, z] of list) { f.b.down(x - 0.45, z - 0.3, x + 0.45, z + 0.3, H - 0.014, '#8d9094'); for (const d of [-0.15, 0, 0.15]) f.b.down(x - 0.42, z + d - 0.025, x + 0.42, z + d + 0.025, H - 0.016, '#c4c6c8'); } }

// A strip on the inner face of the wall of room [x0, z0, x1, z1]: 0 the wall at z0, 1 at z1, 2 at x0, 3 at x1.
function strip(f, [x0, z0, x1, z1], w, p, q, y0, y1, paint, off = 0.095, o) {
  const { b } = f;
  if (w === 0) b.side(p, z0 + off, q, z0 + off, y0, y1, paint, o); else if (w === 1) b.side(q, z1 - off, p, z1 - off, y0, y1, paint, o);
  else if (w === 2) b.side(x0 + off, q, x0 + off, p, y0, y1, paint, o); else b.side(x1 - off, p, x1 - off, q, y0, y1, paint, o);
}
// The dark skirting of a room, broken at doors: gaps is { wall: [[from, to]] }.
function skirt(f, r, gaps = {}) {
  for (let w = 0; w < 4; w++) {
    let at = w < 2 ? r[0] + 0.08 : r[1] + 0.08; const end = w < 2 ? r[2] - 0.08 : r[3] - 0.08;
    for (const [p, q] of [...(gaps[w] || []), [end, end]]) { if (p - at > 0.05) strip(f, r, w, at, p, 0, 0.12, '#4a4e55'); at = Math.max(at, q); }
  }
}
function band(f, r, gaps = {}) {
  for (let w = 0; w < 4; w++) {
    const a = (w < 2 ? r[0] : r[1]) + 0.1, c = (w < 2 ? r[2] : r[3]) - 0.1, n = Math.round((c - a) / 0.96), s = (c - a) / n;
    for (let i = 0; i < n; i++) { const p = a + i * s + 0.03, q = a + (i + 1) * s - 0.03; if (!(gaps[w] || []).some(g => p < g[1] && q > g[0])) strip(f, r, w, p, q, 2.1, 2.8, BEIGE); }
  }
}
// A hospital bed along x, its head towards d (1 or -1), a mannequin on the pillow. About 150 triangles.
function bed(f, x, z, d) {
  const { b } = f;
  for (const s of [-1, 1]) {
    b.box(x + s * 1.02, 0.3, z, 0.07, 0.62, 1.0, CREAM); b.box(x - d * 0.1, 0.34, z + s * 0.5, 1.5, 0.3, 0.05, CREAM);
    b.side(x - d * 0.1 - s * 0.68, z + s * 0.53, x - d * 0.1 + s * 0.68, z + s * 0.53, 0.42, 0.5, SKY);
    for (const t of [-1, 1]) b.box(x + s * 0.85, 0, z + t * 0.36, 0.1, 0.12, 0.1, DARK);
  }
  b.side(x - d * 1.062, z - d * 0.45, x - d * 1.062, z + d * 0.45, 0.62, 0.74, SKY);
  b.box(x, 0.12, z, 1.8, 0.2, 0.6, METAL); b.box(x, 0.42, z, 1.98, 0.18, 0.92, '#fdfdfc'); b.box(x + d * 0.72, 0.6, z, 0.34, 0.08, 0.62, '#ffffff'); b.box(x + d * 0.7, 0.68, z, 0.22, 0.17, 0.2, SKIN);
  f.block(x - 1.1, z - 0.55, x + 1.1, z + 0.55);
}
function headRail(f, x, z, dir) {
  const { b } = f; b.box(x + dir * 0.03, 1.36, z, 0.06, 0.18, 1.5, '#fbfbf8');
  for (let i = 0; i < 6; i++) { const p = z - 0.55 + i * 0.22; b.side(x + dir * 0.063, p + dir * 0.035, x + dir * 0.063, p - dir * 0.035, 1.42, 1.49, DARK); }
}
function curtain(f, x, z) {
  const { b } = f, at = i => { const t = -i / 10 * 6.2832, r = i % 2 ? 0.14 : 0.24; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; };
  for (let i = 0; i < 10; i++) { const p = at(i), q = at(i + 1); b.side(...p, ...q, 0.2, 2.5, i % 2 ? CURTAIN : '#f6dc9f'); }
  b.bar([x, 2.52, z], [x, H, z], 0.02, WHITE); f.block(x - 0.2, z - 0.2, x + 0.2, z + 0.2);
}
function drip(f, x, z) { const { b } = f; b.bar([x, 0, z], [x, 2.0, z], 0.03, METAL); b.bar([x - 0.2, 1.98, z], [x + 0.2, 1.98, z], 0.025, METAL); b.box(x, 0, z, 0.45, 0.05, 0.45, DARK); }
function trolley(f, x, z) {
  f.solid(x, 0.1, z, 0.6, 0.85, 0.45, TROLLEY); const { b } = f;
  for (const y of [0.3, 0.48, 0.66, 0.82]) b.side(x - 0.24, z + 0.228, x + 0.24, z + 0.228, y, y + 0.13, '#c6d6de');
  b.box(x - 0.08, 0.95, z, 0.3, 0.22, 0.22, WHITE); for (const s of [-1, 1]) b.box(x + s * 0.24, 0, z, 0.08, 0.1, 0.35, DARK);
}
function hung(f, x, z) {
  const { b } = f, q = [[x - 0.6, 1.95, z], [x + 0.6, 1.95, z], [x + 0.6, 2.6, z + 0.22], [x - 0.6, 2.6, z + 0.22]];
  b.face(q, BLACK); b.face([...q].reverse(), BLACK); b.face([[x - 0.55, 1.99, z + 0.02], [x + 0.55, 1.99, z + 0.02], [x + 0.55, 2.55, z + 0.21], [x - 0.55, 2.55, z + 0.21]], '#7f9fc4', { glow: true }); b.bar([x, 2.3, z + 0.1], [x, H, z + 0.1], 0.05, BLACK);
}

const ER = [0, 0, 12, 8], ICU = [12, 0, 20, 8], WARD = [20, 0, 28, 8], CTRL = [28, 0, 36, 8], TALK = [20, 11, 28, 20], SKILL = [9, 11, 20, 20], GAS = [28, 11, 36, 20], NURSE = [0, 11, 9, 17];
const gap = x => [[x - 0.66, x + 0.66]];

function emergency(f) {
  const { b } = f; band(f, ER, { 1: gap(6) }); skirt(f, ER, { 1: gap(6) });
  bed(f, 10.6, 4.9, 1); bed(f, 9.0, 1.4, 1); bed(f, 2.2, 1.4, 1); headRail(f, 11.92, 4.9, -1); headRail(f, 11.92, 1.8, -1);
  for (const [x, z] of [[5.2, 1.3], [7.3, 0.7], [11.4, 3.3], [11.4, 6.5]]) curtain(f, x, z);
  for (const x of [4.6, 7.2, 11.2]) b.bar([x, 2.85, 0.4], [x, 2.85, 6.8], 0.03, WHITE);
  for (const z of [0.7, 3.3]) b.bar([4.6, 2.85, z], [11.6, 2.85, z], 0.03, WHITE);
  hung(f, 4.6, 3.6); hung(f, 5.6, 2.0); trolley(f, 4.1, 0.55); drip(f, 9.4, 3.9);
  f.solid(7.9, 0, 0.45, 0.8, 0.85, 0.45, METAL); b.box(11.55, 0.95, 3.95, 0.06, 0.32, 0.45, BLACK); f.solid(11.55, 0, 3.95, 0.5, 0.7, 0.5, OAK);
  lights(f, 2, 1.8, 4, 3, 2.7, 2.3); vents(f, [[4.5, 4.2], [9.5, 2.8]]);
}
function icu(f) {
  const on = (...a) => strip(f, ICU, ...a);
  const { b } = f; band(f, ICU, { 1: gap(16) }); skirt(f, ICU, { 1: gap(16) });
  bed(f, 16.0, 3.9, 1);
  b.bar([17.0, H, 3.4], [16.4, 2.5, 3.6], 0.09, WHITE);
  for (const [x, z] of [[16.05, 3.55], [16.75, 4.2]]) {
    b.bar([16.4, 2.5, 3.6], [x, 2.22, z], 0.06, WHITE); b.cyl(x, 2.12, z, 0.25, 0.1, WHITE, {}, 10);
    for (let i = 0; i < 5; i++) { const t = i * 1.2566, u = x + Math.cos(t) * 0.13, v = z + Math.sin(t) * 0.13; b.down(u - 0.045, v - 0.045, u + 0.045, v + 0.045, 2.118, '#dfeaf2', { glow: true }); }
  }
  for (const [x, z] of [[17.75, 2.7], [17.75, 5.2]]) {
    b.cyl(x, 1.2, z, 0.15, H - 1.2, GREY, {}, 10); b.box(x - 0.08, 1.35, z + 0.14, 0.3, 0.75, 0.16, WHITE);
    for (let i = 0; i < 6; i++) { const u = x - 0.18 + (i % 2) * 0.12, y = 1.45 + Math.floor(i / 2) * 0.2; b.side(u, z + 0.222, u + 0.07, z + 0.222, y, y + 0.07, DARK); }
    for (const y of [1.22, 1.65]) b.box(x - 0.45, y, z, 0.55, 0.05, 0.4, GREY);
    b.box(x - 0.45, 1.7, z - 0.05, 0.4, 0.28, 0.05, BLACK); f.block(x - 0.7, z - 0.25, x + 0.2, z + 0.25);
  }
  on(0, 12.9, 15.3, 1.15, 2.05, '#0c0d10', 0.09);
  for (const [y, paint] of [[1.82, '#35d05a'], [1.58, '#e8453c'], [1.34, '#f0d23a']]) for (let i = 0; i < 8; i++) { const x = 13.0 + i * 0.22, up = i % 3 === 1 ? 0.12 : 0; b.face([[x, y, 0.105], [x + 0.11, y + up, 0.105], [x + 0.11, y + up + 0.018, 0.105], [x, y + 0.018, 0.105]], paint, { glow: true }); b.face([[x + 0.11, y + up, 0.105], [x + 0.22, y, 0.105], [x + 0.22, y + 0.018, 0.105], [x + 0.11, y + up + 0.018, 0.105]], paint, { glow: true }); }
  trolley(f, 15.2, 0.6); drip(f, 17.3, 3.2);
  lights(f, 13.5, 1.6, 3, 3, 2.5, 2.4); vents(f, [[15, 2.8], [18.8, 4]]);
}
function ward(f) {
  const on = (...a) => strip(f, WARD, ...a);
  const { b } = f; band(f, WARD, { 1: gap(24), 2: [[1.1, 2.4]] }); skirt(f, WARD, { 1: gap(24), 2: [[1.1, 4.5]] });
  bed(f, 26.75, 4.2, 1); headRail(f, 27.92, 4.2, -1); on(3, 3.5, 4.9, 1.12, 1.18, METAL);
  f.solid(26.0, 0, 0.38, 2.2, 2.2, 0.6, WOOD); on(0, 24.96, 27.1, 0.08, 2.17, PAL, 0.684); on(0, 24.96, 27.1, 0.85, 1.25, WOOD, 0.688);
  for (const x of [25.5, 26.03, 26.56]) on(0, x, x + 0.012, 0.08, 2.17, '#b9b7b0', 0.692);
  f.solid(24.45, 0, 0.35, 0.75, 0.75, 0.52, WOOD); on(0, 24.12, 24.78, 0.52, 0.535, LOUVRE, 0.615);
  on(2, 1.2, 2.3, 0, 2.25, BROWN); on(2, 2.1, 2.18, 1.0, 1.04, METAL, 0.102);
  f.solid(20.38, 0, 3.35, 0.56, 0.82, 1.5, WOOD); b.box(20.39, 0.82, 3.35, 0.6, 0.08, 1.56, PAL); b.up(20.22, 3.0, 20.55, 3.7, 0.902, '#c6ced2'); b.bar([20.16, 0.9, 3.35], [20.16, 1.08, 3.35], 0.04, METAL); b.bar([20.16, 1.08, 3.35], [20.34, 1.08, 3.35], 0.03, METAL);
  on(2, 2.6, 4.1, 0.9, 1.5, '#c9d9ea');
  lights(f, 22, 2.2, 3, 2, 2.2, 3); vents(f, [[21.8, 4], [25.6, 2.4]]);
}
function control(f) {
  const on = (...a) => strip(f, CTRL, ...a);
  const { b } = f; skirt(f, CTRL, { 1: gap(32) });
  const G = '#9aa3ad', tops = [G, G, BLUE, BLUE, BLACK, BLUE, BLUE], lows = [G, G, BLACK, BLUE, BLACK, BLUE, BLUE];
  for (let i = 0; i < 7; i++) for (const [y, c] of [[1.05, lows[i]], [1.74, tops[i]]]) {
    const w = i < 5 ? 0 : 3, p = i < 5 ? 29.85 + i * 1.2 : 0.12 + (i - 5) * 1.2;
    on(w, p, p + 1.19, y, y + 0.68, BLACK, 0.09); on(w, p + 0.035, p + 1.155, y + 0.035, y + 0.645, c, 0.096, c === BLACK ? undefined : { glow: true });
  }
  f.solid(32.6, 0, 0.32, 6.6, 0.75, 0.48, OAK); f.solid(35.65, 0, 1.68, 0.54, 0.75, 2.24, OAK); b.box(32.6, 0.75, 0.34, 6.62, 0.04, 0.53, '#caa56c');
  for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) { const x = 29.45 + i * 0.7; on(0, x, x + 0.55, 0.16 + k * 0.13, 0.19 + k * 0.13, LOUVRE, 0.562); }
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const z = 0.66 + i * 0.7; on(3, z, z + 0.55, 0.16 + k * 0.13, 0.19 + k * 0.13, LOUVRE, 0.624); }
  for (const [x, z, a] of [[30.45, 3.3, 0.33], [32.2, 3.0, 0], [33.95, 3.3, -0.33]]) {
    b.box(x, 0.72, z, 1.8, 0.04, 0.75, '#c9a066', { a }); const P = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
    for (const u of [-0.82, 0.82]) { const p = P(u, 0); b.box(p[0], 0, p[1], 0.06, 0.72, 0.65, BLACK, { a }); }
    f.block(x - 0.9, z - 0.45, x + 0.9, z + 0.45);
  }
  for (const [x, z, a] of [[30.7, 3.13, 0.33], [31.7, 2.82, 0], [32.7, 2.82, 0], [33.7, 3.13, -0.33]]) {
    b.box(x, 0.86, z, 0.62, 0.38, 0.04, BLACK, { a }); b.box(x, 0.76, z, 0.08, 0.12, 0.05, BLACK, { a });
    const P = u => [x + u * Math.cos(a) + 0.022 * Math.sin(a), z - u * Math.sin(a) + 0.022 * Math.cos(a)]; b.side(...P(-0.28), ...P(0.28), 0.89, 1.21, '#2c62e6', { glow: true }); b.box(x + 0.3 * Math.sin(a), 0.76, z + 0.3 * Math.cos(a), 0.44, 0.02, 0.15, DARK, { a });
  }
  for (const [x, z, a] of [[29.85, 3.5, 0.33], [34.55, 3.5, -0.33]]) { b.box(x, 0.76, z, 0.26, 0.4, 0.24, BLACK, { a }); b.side(x - 0.06, z + 0.16, x + 0.06, z + 0.16, 0.86, 0.98, '#e8e8e4'); }
  for (const [x, z, a] of [[30.6, 4.05, 0.33], [32.2, 3.8, 0], [33.6, 4.05, -0.33]]) seat(f, x, z, Math.PI + a, true);
  f.solid(28.34, 0, 4.2, 0.5, 2.4, 3.2, OAK);
  for (let i = 0; i < 4; i++) { const z = 2.65 + i * 0.8; on(2, z, z + 0.66, 0.95, 2.28, '#8fa0a8', 0.595); on(2, z, z + 0.66, 1.6, 1.63, OAK, 0.6); on(2, z - 0.07, z - 0.05, 0.05, 2.35, LOUVRE, 0.6); }
  f.plate([35.92, 3.5], false, -1, 1.65, 0.62, 0.24, (g, a, c) => { g.fillStyle = '#d9dbdd'; g.fillRect(0, 0, a, c); g.fillStyle = '#22346e'; g.fillRect(0, c * 0.55, a, c * 0.45); g.fillStyle = BLACK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px sans-serif'; g.fillText('F206', a / 2, c * 0.3); });
  lights(f, 30, 2.2, 3, 2, 2, 2.8); vents(f, [[30, 3.6], [34, 3.6]]);
}
function corridor(f) {
  const { b } = f, r = [0, 8, 36, 11];
  skirt(f, r, { 0: [6, 16, 24, 32].flatMap(gap), 1: [[0, 9], ...[14.5, 24, 32].flatMap(gap)] });
  for (const [z, a, c, doors] of [[8.14, 0.1, 35.9, [6, 16, 24, 32]], [10.86, 9.1, 35.9, [14.5, 24, 32]]]) { let at = a; for (const d of [...doors, c + 0.8]) { b.box((at + d - 0.8) / 2, 0.86, z, d - 0.8 - at, 0.09, 0.07, '#cfa46a'); at = d + 0.8; } }
  lights(f, 2.5, 9.5, 8, 1, 4.4, 1);
}
function nurses(f) {
  const on = (...a) => strip(f, NURSE, ...a);
  const { b } = f; skirt(f, NURSE, { 0: [[0, 9]] });
  f.solid(6.7, 0, 13.3, 4.5, 1.01, 0.5, OAK); b.box(6.7, 1.01, 13.28, 4.55, 0.05, 0.64, PAL);
  f.solid(4.7, 0, 14.5, 0.5, 1.01, 1.9, OAK); b.box(4.72, 1.01, 14.55, 0.64, 0.05, 1.9, PAL); on(0, 4.45, 8.95, 0, 0.1, METAL, 2.042);
  f.solid(6.7, 0, 16.6, 3, 0.88, 0.6, OAK); b.box(6.7, 0.88, 16.58, 3.05, 0.05, 0.66, PAL); b.box(6.7, 1.45, 16.74, 3, 0.85, 0.34, OAK);
  for (let i = 1; i < 6; i++) on(1, 5.2 + i * 0.5, 5.212 + i * 0.5, 1.45, 2.3, LOUVRE, 0.435);
  b.up(6.45, 16.4, 6.95, 16.75, 0.932, '#c6ced2'); b.bar([6.7, 0.93, 16.8], [6.7, 1.15, 16.8], 0.035, METAL); b.bar([6.7, 1.15, 16.8], [6.7, 1.15, 16.62], 0.03, METAL);
  on(2, 13.4, 14.8, 1.45, 2.25, '#101114', 0.1);
  on(1, 1.4, 2.5, 0, 2.25, BROWN);
  for (const x of [8.7, 8.4]) { b.cyl(x, 0, 12.75, 0.11, 0.45, '#c1272d', {}, 8); b.box(x, 0.45, 12.75, 0.07, 0.1, 0.07, BLACK); } f.block(8.25, 12.6, 8.85, 12.9);
  lights(f, 2.5, 12.8, 2, 2, 4, 2.6); vents(f, [[4.5, 14]]);
}
function debrief(f) {
  const on = (...a) => strip(f, TALK, ...a);
  const { b } = f; skirt(f, TALK, { 0: gap(24) });
  for (let i = 0; i < 9; i++) { const z = 11.15 + i * 0.97; if (i % 2) { on(3, z, z + 0.3, 0.14, 2.9, FABRIC); on(3, z + 0.33, z + 0.94, 0.14, 0.95, '#d9dcdd'); on(3, z + 0.33, z + 0.94, 1.0, 2.9, '#ffffff'); } else { on(3, z, z + 0.94, 0.95, 2.3, '#ffffff'); on(3, z, z + 0.45, 0.14, 0.9, FABRIC); on(3, z, z + 0.45, 2.35, 2.9, FABRIC); } }
  on(2, 13, 17.5, 0.95, 2.25, '#fbfdfd'); on(2, 13, 17.5, 0.92, 0.95, METAL, 0.1);
  for (let i = 0; i < 7; i++) { const z = 12 + i * 1.05; on(2, z, z + 0.7, 2.32, 2.92, FABRIC); }
  for (const x of [20.9, 26.6]) { on(1, x, x + 0.8, 1.9, 2.75, FABRIC); on(1, x + 0.28, x + 0.52, 2.15, 2.55, '#f6f6f4', 0.11); }
  f.solid(24, 0.72, 15.3, 1.2, 0.04, 4, '#fbfbfa'); for (const z of [13.8, 16.8]) { b.box(24, 0, z, 0.1, 0.72, 0.1, BLACK); b.box(24, 0, z, 0.9, 0.05, 0.1, BLACK); }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { seat(f, 24 + s * 0.82, 13.7 + i * 0.8, -s * Math.PI / 2, true); }
  f.block(22.9, 13.3, 25.1, 17.3);
  for (const x of [23.85, 24.15]) b.box(x, 0, 19.3, 0.07, 1.2, 0.07, BLACK); b.box(24, 0, 19.3, 0.9, 0.05, 0.5, BLACK); f.solid(24, 1.1, 19.3, 1.7, 0.98, 0.08, BLACK); b.side(24.8, 19.255, 23.2, 19.255, 1.15, 2.03, '#3a3f47');
  lights(f, 22, 12.8, 2, 3, 4, 2.8); vents(f, [[25.6, 17.5]]);
}
function table(f, x, z) {
  const { b } = f; f.solid(x, 0.74, z, 1.6, 0.04, 0.8, '#fbfbfa');
  b.side(x - 0.6, z + 0.2, x + 0.6, z + 0.2, 0.2, 0.7, DARK); b.side(x + 0.6, z + 0.2, x - 0.6, z + 0.2, 0.2, 0.7, DARK);
  for (let i = 0; i < 8; i++) for (const y of [0.34, 0.48]) b.side(x + 0.53 - i * 0.14, z + 0.196, x + 0.47 - i * 0.14, z + 0.196, y, y + 0.04, '#606468');
  for (const s of [-0.7, 0.7]) { b.box(x + s, 0, z + 0.2, 0.05, 0.74, 0.05, BLACK); b.box(x + s, 0, z, 0.06, 0.04, 0.6, BLACK); }
  f.block(x - 0.8, z - 0.4, x + 0.8, z + 0.4);
}
function stool(f, x, z) { const { b } = f; b.cyl(x, 0.52, z, 0.18, 0.07, BLACK, {}, 8); b.bar([x, 0, z], [x, 0.52, z], 0.05, METAL); b.box(x, 0, z, 0.36, 0.03, 0.36, BLACK); }
function skills(f) {
  const { b } = f; skirt(f, SKILL, { 0: gap(14.5) });
  table(f, 13, 14.2);
  b.box(12.9, 0.78, 14.1, 0.85, 0.02, 0.2, '#141518', { a: 0.35 });
  const arm = [[12.58, 0.85, 14.19], [12.78, 0.85, 14.13], [12.98, 0.86, 14.07], [13.2, 0.87, 13.99]]; for (let i = 0; i < 3; i++) b.bar(arm[i], arm[i + 1], 0.07 + i * 0.025, SKIN); b.box(12.54, 0.8, 14.2, 0.1, 0.09, 0.11, SKIN, { a: 0.35 });
  b.box(13.25, 0.78, 14.38, 0.34, 0.04, 0.2, METAL);
  for (let i = 0; i < 6; i++) for (const [j, c] of ['#2f9a55', '#e0b23a', '#c8343a'].entries()) { const x = 13.13 + i * 0.048, z = 14.33 + j * 0.05; b.box(x, 0.82, z, 0.028, 0.09, 0.028, '#f2f4f5'); b.box(x, 0.91, z, 0.033, 0.025, 0.033, c); }
  b.box(13.5, 0.78, 14.05, 0.28, 0.09, 0.2, WHITE);
  f.maybe(true, () => {
    for (const [x, z] of [[11, 16], [14, 16.6], [17, 16], [17, 13.6]]) { table(f, x, z); stool(f, x - 0.4, z - 0.65); stool(f, x + 0.4, z + 0.65); }
    for (let i = 0; i < 5; i++) { const x = 10.5 + i * 2; f.solid(x, 0, 19.55, 1.5, 0.85, 0.6, WOOD); b.box(x, 0.85, 19.53, 1.56, 0.05, 0.66, PAL); strip(f, SKILL, 1, x, x + 0.015, 0.08, 0.82, LOUVRE, 0.755); }
    lights(f, 11, 13, 4, 3, 2.4, 2.7); vents(f, [[14.5, 15]]);
  });
}
function gas(f) {
  const on = (...a) => strip(f, GAS, ...a);
  const { b } = f; skirt(f, GAS, { 0: gap(32) });
  const cx = 31.6, cy = 0.62, r = 0.4, ring = (z, k = 1) => Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.2832; return [cx + Math.cos(t) * r * k, cy + Math.sin(t) * r * k, z]; });
  const rows = [ring(13.4, 0.6), ring(13.55), ring(15.0), ring(15.15, 0.6)];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; b.face([rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i]], PAL); }
  b.face([...rows[0]].reverse(), PAL); b.face(rows[3], PAL);
  for (const z of [13.8, 14.8]) b.box(cx, 0, z, 0.5, 0.26, 0.12, DARK);
  b.box(cx, 1.0, 13.8, 0.95, 0.5, 0.35, '#fbfbf8'); b.side(cx + 0.2, 13.62, cx - 0.2, 13.62, 1.09, 1.42, BLACK); b.side(cx + 0.14, 13.615, cx - 0.14, 13.615, 1.17, 1.34, '#8b9599');
  for (const s of [-0.35, 0.35]) { b.side(cx + s + 0.07, 13.62, cx + s - 0.07, 13.62, 1.12, 1.26, '#e8b820'); b.side(cx + s + 0.035, 13.616, cx + s - 0.035, 13.616, 1.155, 1.225, '#c8343a'); }
  f.block(31.1, 13.3, 32.1, 15.25);
  for (const [x, z] of [[30.2, 17.4], [32.6, 18.9]]) { b.cyl(x, 0, z, 0.35, 1.8, PAL); b.cyl(x, 1.8, z, 0.22, 0.1, PAL); f.block(x - 0.35, z - 0.35, x + 0.35, z + 0.35); }
  for (const [x, z] of [[34.5, 15.4], [34.2, 18.4]]) { f.solid(x, 0.08, z, 0.8, 1.32, 0.8, DARK); b.side(x + 0.01, z - 0.405, x - 0.39, z - 0.405, 0.18, 1.36, '#fbfbf8'); b.side(x - 0.08, z - 0.41, x - 0.33, z - 0.41, 1.05, 1.28, DARK); b.box(x, 1.4, z + 0.2, 0.5, 0.85, 0.12, '#fbfbf8'); }
  for (const [w, p, y] of [[3, 14.2, 0.9], [3, 17.2, 0.9], [2, 14.5, 0.9], [2, 17.8, 0.9], [1, 31.2, 1.2], [1, 34.8, 1.2]]) { on(w, p, p + 0.05, y, H, COPPER, 0.11); on(w, p + 0.14, p + 0.18, y + 0.3, H, COPPER, 0.11); }
  b.bar([32.0, 1.0, 14.6], [35.85, 1.0, 14.2], 0.05, COPPER);
  lights(f, 30.5, 13.5, 2, 2, 3, 3.5); vents(f, [[32, 15.5]]);
}

const room = { floor: '#7d8683', wall: WHITE, ceil: 'tiles', h: H, bare: true };
const door = (x, code) => [x, 1.2, 'wood', code];
export const floor1 = {
  looks: { froom: room },
  rooms: [
    ['', 'froom', ...ER, 'Phòng cấp cứu', SEEN], ['', 'froom', ...ICU, 'Phòng mổ và hồi sức (ICU)', SEEN], ['', 'froom', ...WARD, 'Phòng nội trú', SEEN], ['F206', 'froom', ...CTRL, 'Phòng điều khiển', SEEN],
    ['', 'froom', 0, 8, 36, 11, 'Hành lang', SEEN], ['', 'froom', ...NURSE, 'Quầy điều dưỡng', SEEN], ['', 'froom', ...SKILL, 'Phòng kỹ năng', SEEN], ['', 'froom', ...TALK, 'Phòng thảo luận', SEEN],
    ['', 'froom', ...GAS, 'Trạm khí y tế (khu kỹ thuật)', SEEN],
  ],
  walls: [
    [0, 0, 36, 0], [9, 20, 36, 20], [0, 17, 9, 17], [0, 0, 0, 17], [36, 0, 36, 20], [9, 11, 9, 20], [12, 0, 12, 8], [20, 0, 20, 8], [28, 0, 28, 8], [20, 11, 20, 20], [28, 11, 28, 20],
    [0, 8, 36, 8, [door(6), door(16), door(24), door(32, 'F206')]], [9, 11, 36, 11, [door(14.5), door(24), door(32)]],
  ],
  sights: [['Phòng cấp cứu', 1, 4.6, 7.4, 8.8, 2.6], ['Phòng mổ và hồi sức (ICU)', 1, 13.2, 6.9, 16.6, 2.6], ['Phòng điều khiển F206', 1, 30.6, 6.6, 33, 1], ['Quầy điều dưỡng', 1, 7.6, 9.2, 6, 15]],
  detail(f) { emergency(f); icu(f); ward(f); control(f); corridor(f); nurses(f); debrief(f); skills(f); gas(f); },
};
