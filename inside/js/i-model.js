// VinUni's Tòa I, part 2: the room with the campus model, and the Social Hub café.
// Both follow one overlaid picture each of VinUni's tour, main scene only. All sizes are guesses:
// model room 14 x 13 m, model table 3.6 m across, café 11 x 22 m, ceilings 3.6 m.
import { SEEN } from './core.js';
import { write } from './surfaces.js';
import { pane, plant } from './kit.js';

// Where the two rooms lie on their floor: change these four numbers to move them.
const MX = 0, MZ = 0, CX = 14, CZ = 0;
const MW = 14, MD = 13, CW = 11, CD = 22, H = 3.6;

const BLACK = '#1b1c1f', STEEL = '#c9ced1', CREAM = '#f1ede3', TIMBER = '#d9b98c', TIMBER2 = '#c29a6a', SOFA = '#ddd5c6', RED = '#b8323a';

const surfaces = {
  // Grey and white marble squares of 0.6 m.
  icheck: [1.2, (g, r) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#d9d9d6' : '#54575c'; g.fillRect(i * 256, j * 256, 256, 256); }
    for (let k = 0; k < 60; k++) { let x = r() * 512, y = r() * 512; g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(60,60,66,.16)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); for (let n = 0; n < 3; n++) g.lineTo(x += r() * 50 - 15, y += r() * 50 - 25); g.stroke(); }
  }],
  // Timber boards of different lengths with dark gaps, running along x.
  islats: [2.4, (g, r) => {
    g.fillStyle = '#4a3424'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 12; j++) { let x = -r() * 200; while (x < 512) { const l = 160 + r() * 220; g.fillStyle = ['#c89b6c', '#b8895b', '#d4aa7c', '#bf9263'][Math.floor(r() * 4)]; g.fillRect(x, j * 42.67 + 4, l, 27); x += l + 6 + r() * 30; } }
  }],
  igreen: [3, (g, r) => { g.fillStyle = '#8c9a58'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3500; i++) { g.fillStyle = ['rgba(62,78,34,.3)', 'rgba(190,198,130,.3)', 'rgba(120,128,70,.3)'][i % 3]; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); } }],
};

// ---------- campus-model room ----------
// A ring of flat ground between radius r0 and r1 at height y.
function ring(f, x, z, r0, r1, y, paint, o, n = 24, from = 0, to = 6.2832) {
  for (let i = 0; i < n; i++) {
    const a = from + (to - from) * i / n, c = from + (to - from) * (i + 1) / n, p = (r, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
    f.b.face([p(r0, a), p(r0, c), p(r1, c), p(r1, a)], paint, o);
  }
}
// The same ring seen from below (for ceilings).
function ringDown(f, x, z, r0, r1, y, paint, o, n = 24) {
  for (let i = 0; i < n; i++) {
    const a = 6.2832 * i / n, c = 6.2832 * (i + 1) / n, p = (r, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
    f.b.face([p(r1, a), p(r1, c), p(r0, c), p(r0, a)], paint, o);
  }
}
function campus(f, x, z) {
  const { b } = f, top = 0.86;
  b.cyl(x, 0, z, 2.15, 0.16, '#e7e2d8', {}, 24); b.cyl(x, 0.16, z, 1.72, 0.52, TIMBER, {}, 24); b.cyl(x, 0.68, z, 1.86, top - 0.68, '#f4f2ee', {}, 24);
  ring(f, x, z, 1.3, 1.68, top + 0.004, '#5fa8c4'); ring(f, x, z, 0, 1.3, top + 0.008, '#6f8f45');
  // Paths, then the little buildings: the tower in the middle, wings and blocks round it.
  b.up(x - 0.04, z - 1.25, x + 0.04, z + 1.25, top + 0.012, '#d8d0bd'); b.up(x - 1.25, z - 0.04, x + 1.25, z + 0.04, top + 0.013, '#d8d0bd');
  const house = (u, v, w, h, d, roof = '#9c5b48', a = 0) => { b.box(x + u, top, z + v, w, h, d, '#ead9b4', { a }); b.box(x + u, top + h, z + v, w + 0.02, 0.025, d + 0.02, roof, { a }); };
  house(0, 0, 0.5, 0.14, 0.22); house(0, 0, 0.14, 0.34, 0.14, '#ead9b4'); b.cyl(x, top + 0.365, z, 0.05, 0.08, '#e2c25a', {}, 6); b.bar([x, top + 0.44, z], [x, top + 0.6, z], 0.018, '#e2c25a');
  for (const s of [-1, 1]) { house(s * 0.36, 0.14, 0.14, 0.12, 0.34); house(s * 0.62, -0.42, 0.4, 0.1, 0.16, '#8d9095', s * 0.5); house(s * 0.72, 0.3, 0.18, 0.09, 0.4, '#8d9095'); house(s * 0.3, 0.66, 0.34, 0.08, 0.18); }
  house(0, -0.72, 0.56, 0.07, 0.26, '#f4f4f2');
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 0.34 + 0.9 * ((i * 7) % 46) / 46, u = x + r * Math.cos(a), v = z + r * Math.sin(a), s = 0.035 + (i % 3) * 0.008; b.cyl(u, top, v, s, 0.05 + (i % 2) * 0.03, i % 3 ? '#3f6e34' : '#557f3a', {}, 4); }
  f.block(x - 1.9, z - 1.9, x + 1.9, z + 1.9);
}
function barrier(f, x, z, r) {
  const { b } = f, p = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  p.forEach(([u, v], i) => { const [s, t] = p[(i + 1) % 4]; b.cyl(u, 0, v, 0.17, 0.035, '#8b8f94', {}, 8); b.cyl(u, 0.035, v, 0.028, 0.95, STEEL, {}, 6); b.bar([u, 0.93, v], [s, 0.93, t], 0.012, RED, { tall: 0.055 }); f.block(Math.min(u, s) - 0.03, Math.min(v, t) - 0.03, Math.max(u, s) + 0.03, Math.max(v, t) + 0.03); });
}
// A beige sofa that faces the angle a (0 looks to +z).
function sofa(f, x, z, a, w = 2.2) {
  const { b } = f, at = v => [x + v * Math.sin(a), z + v * Math.cos(a)]; let p = at(0); b.box(p[0], 0.1, p[1], w, 0.32, 0.78, SOFA, { a });
  p = at(-0.33); b.box(p[0], 0.42, p[1], w, 0.34, 0.14, SOFA, { a });
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), hw = (w * c + 0.8 * s) / 2, hd = (w * s + 0.8 * c) / 2; f.block(x - hw, z - hd, x + hw, z + hd);
}
function modelRoom(f) {
  const { b } = f, X = MX + MW / 2, Z = MZ + 6, y = H - 0.012;
  campus(f, X, Z); barrier(f, X, Z, 2.45);
  // Grey floor round the table; the green carpet is beyond.
  ring(f, X, Z, 0, 3.3, 0.006, '#c9c8c4');
  // Board in front of the barrier, tilted towards the reader.
  b.box(X, 0, Z - 2.85, 0.5, 0.82, 0.3, '#e8e5de'); b.face([[X + 0.6, 0.83, Z - 3.1], [X - 0.6, 0.83, Z - 3.1], [X - 0.6, 1.06, Z - 2.72], [X + 0.6, 1.06, Z - 2.72]], '#f7f7f5'); b.bar([X - 0.6, 1.06, Z - 2.72], [X + 0.6, 1.06, Z - 2.72], 0.03, '#27357a'); b.bar([X - 0.6, 0.83, Z - 3.1], [X + 0.6, 0.83, Z - 3.1], 0.03, '#27357a'); f.block(X - 0.6, Z - 3.1, X + 0.6, Z - 2.7);
  // Round skylight over the table.
  ringDown(f, X, Z, 0, 2.2, y - 0.004, '#cfe6f6', { glow: true }); ringDown(f, X, Z, 2.2, 2.55, y - 0.006, '#d9c9a8'); ringDown(f, X, Z, 0.6, 1.5, y - 0.008, '#f2f8fd', { glow: true });
  // Curved timber wall with the clock, behind the table.
  const R = 5.2, cz = Z - 0.6, pt = t => [X - 0.4 + R * Math.sin(t), cz + R * Math.cos(t)], n = 8, from = -0.36, to = 0.14;
  for (let i = 0; i < n; i++) { const t0 = from + (to - from) * i / n, t1 = from + (to - from) * (i + 1) / n, p = pt(t0), q = pt(t1); b.side(...p, ...q, 0, H, i % 2 ? TIMBER : '#d2b082'); b.side(...q, ...p, 0, H, TIMBER2); f.block(Math.min(p[0], q[0]), Math.min(p[1], q[1]) - 0.08, Math.max(p[0], q[0]), Math.max(p[1], q[1]) + 0.08); }
  const k = pt(-0.11); f.plate([k[0], k[1] - 0.09], true, -1, 2.45, 0.62, 0.62, (g, w, h) => {
    g.fillStyle = TIMBER; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.scale(w / 128, h / 128);
    g.fillStyle = '#4a4c50'; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(0, 0, 55, 0, 7); g.fill();
    g.strokeStyle = '#1b1c1f'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.sin(a) * 42, -Math.cos(a) * 42); g.lineTo(Math.sin(a) * 50, -Math.cos(a) * 50); g.stroke(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(-27, -15); g.lineTo(0, 0); g.lineTo(14, -38); g.stroke(); g.restore();
  });
  // Timber-clad round columns with metal bands, and cream pillars between the windows.
  for (const [u, v] of [[MX + MW - 2.2, Z + 1.4], [MX + 2.2, Z + 3.6]]) { b.cyl(u, 0, v, 0.55, H, TIMBER, {}, 16); for (const h of [0.95, 2.1]) b.cyl(u, h, v, 0.56, 0.02, STEEL, {}, 16); f.block(u - 0.5, v - 0.5, u + 0.5, v + 0.5); }
  // Windows all round, on the far wall and on the side away from the café.
  const Z1 = MZ + MD - 0.1, X0 = MX + 0.1, X1 = MX + MW - 0.1, o = { cols: 3, rows: 2 };
  for (let i = 0; i < 4; i++) { const p = MX + 0.5 + i * 3.35; pane(f, p + 2.95, Z1, p, Z1, 0.15, 3, o); }
  for (let i = 0; i < 3; i++) { const p = MZ + 1.2 + i * 3.9; pane(f, X0, p + 3.3, X0, p, 0.15, 3, o); }
  // Ring lamps.
  for (const [u, v, r] of [[MX + 3, MZ + 10.4, 0.55], [MX + 3.7, MZ + 10, 0.35], [MX + 10.8, MZ + 10.6, 0.5], [MX + 11.6, MZ + 10.1, 0.32]]) { ringDown(f, u, v, r - 0.05, r, 2.85, '#ffe2a0', { glow: true }, 16); ring(f, u, v, r - 0.05, r, 2.875, '#8a6d2f', {}, 16); b.bar([u + r, 2.87, v], [u + r, H, v], 0.008, BLACK); }
  for (const u of [MX + 2.6, MX + 11.4]) for (const v of [MZ + 2, MZ + 5.5]) b.down(u - 0.3, v - 0.3, u + 0.3, v + 0.3, y, '#ffffff', { glow: true });
  sofa(f, MX + 1.1, MZ + 6.4, Math.PI / 2, 2.4); sofa(f, MX + 2.4, MZ + 11.6, Math.PI, 2.4); sofa(f, MX + 10.6, MZ + 11.6, Math.PI, 1.8);
  plant(f, MX + 0.8, MZ + 8.6, 1.7); plant(f, MX + 9.2, MZ + 12, 1.6);
}

// ---------- Social Hub café ----------
// A bent-plywood chair that faces the angle a.
function chair(f, x, z, a) {
  const { b } = f, at = (u, v, y) => [x + u * Math.cos(a) + v * Math.sin(a), y, z - u * Math.sin(a) + v * Math.cos(a)];
  b.box(x, 0.43, z, 0.42, 0.04, 0.42, TIMBER, { a });
  const back = [at(-0.12, -0.2, 0.55), at(0.12, -0.2, 0.55), at(0.2, -0.22, 0.72), at(0.14, -0.23, 0.86), at(-0.14, -0.23, 0.86), at(-0.2, -0.22, 0.72)]; b.face(back, TIMBER); b.face([...back].reverse(), TIMBER2);
  b.bar(at(0, -0.2, 0.45), at(0, -0.2, 0.57), 0.08, TIMBER2);
  for (const u of [-1, 1]) for (const v of [-1, 1]) b.bar(at(u * 0.15, v * 0.15, 0.43), at(u * 0.21, v * 0.21, 0), 0.022, STEEL);
}
function set(f, x, z) {
  const { b } = f; b.box(x, 0.72, z, 1.3, 0.04, 0.75, '#e3c79c'); b.cyl(x, 0.02, z, 0.035, 0.7, STEEL, {}, 6); b.cyl(x, 0, z, 0.25, 0.02, '#8b8f94', {}, 8);
  for (const s of [-1, 1]) for (const u of [-0.34, 0.34]) chair(f, x + u, z + s * 0.6, s > 0 ? Math.PI : 0);
  f.block(x - 0.65, z - 0.7, x + 0.65, z + 0.7);
}
function cafe(f) {
  const { b } = f, X0 = CX + 0.1, X1 = CX + CW - 0.1, Z1 = CZ + CD - 0.1, y = H - 0.012;
  // Seen looking along +z: the glass wall is on the left (x high), the counter on the right (x low).
  for (let i = 0; i < 5; i++) {
    const p = CZ + 1 + i * 4.1, q = p + 3.6;
    // Green of the garden behind the lower glass.
    b.side(X1 - 0.008, p, X1 - 0.008, q, 0.15, 0.55, '#8d9a84', { glow: true }); for (let k = 0; k < 4; k++) { const u = p + 0.3 + k * 0.85; b.face([[X1 - 0.012, 0.55, u], [X1 - 0.012, 0.55, u + 0.6], [X1 - 0.012, 0.9 + (k % 2) * 0.2, u + 0.3]], '#5d8a4a', { glow: true }); }
    pane(f, X1 - 0.02, p, X1 - 0.02, q, 0.9, 3.1, { cols: 3, rows: 1 });
    for (const u of [p, p + 1.2, p + 2.4, q]) b.bar([X1 - 0.05, 0.1, u], [X1 - 0.05, 0.9, u], 0.06, BLACK); b.bar([X1 - 0.05, 0.12, p], [X1 - 0.05, 0.12, q], 0.06, BLACK);
  }
  pane(f, CX + 6.9, Z1, CX + 4.1, Z1, 0.05, 2.7, { cols: 2, rows: 1, bar: 0.09 });
  // Tables, with the aisle between them and the counter.
  for (const z of [4.2, 7.4, 10.6, 13.8, 17]) { set(f, CX + 9.2, CZ + z); set(f, CX + 6.3, CZ + z + 0.4); }
  // Counter with a timber front, a glass case and a till.
  const a = CZ + 6, c = CZ + 13, m = (a + c) / 2, face = CX + 2.2;
  f.solid(face - 0.35, 0, m, 0.7, 1, c - a, TIMBER2); b.box(face - 0.35, 1, m, 0.78, 0.05, c - a + 0.08, '#ecebe7');
  b.box(face - 0.35, 1.05, a + 1.4, 0.55, 0.42, 2.2, '#bcd3dc', { glass: true }); b.box(face - 0.35, 1.47, a + 1.4, 0.6, 0.03, 2.24, BLACK);
  for (let i = 0; i < 9; i++) b.box(face - 0.35, 1.06, a + 0.5 + i * 0.23, 0.3, 0.09, 0.16, ['#d59a4e', '#b8732f', '#e8c27a'][i % 3]);
  b.box(face - 0.4, 1.05, c - 2.2, 0.12, 0.34, 0.45, BLACK);
  // Back wall of the shop, shelves and the sign board above.
  b.side(X0 + 0.02, c, X0 + 0.02, a, 0, 2.5, '#9a6b45');
  for (const h of [1.2, 1.65]) { b.box(X0 + 0.15, h, m - 1.4, 0.24, 0.03, 3.4, TIMBER); for (let i = 0; i < 12; i++) b.box(X0 + 0.15, h + 0.03, m - 2.9 + i * 0.27, 0.12, 0.2, 0.14, ['#e9e4d6', '#7b4a2c', '#5d8a4a'][i % 3]); }
  f.plate([X0 + 0.03, m + 1.9], false, 1, 1.25, 1.9, 1.1, (g, w, h) => { g.fillStyle = '#26211d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { write(g, ['CÀ PHÊ', 'BÁNH MÌ', 'ĐỒ UỐNG'][i], w * (i + 0.5) / 3, 24, 16, w / 3 - 8, '#f2e6c8', 800); g.fillStyle = 'rgba(242,230,200,.7)'; for (let k = 0; k < 5; k++) g.fillRect(w * i / 3 + 12, 46 + k * 15, w / 3 - 24 - (k % 2) * 14, 4); } });
  b.box(X0 + 1.05, 2.5, m, 2.1, 0.75, c - a, '#c08f5f');
  f.plate([face + 0.01, m], false, 1, 2.52, 3.4, 0.7, (g, w, h) => { g.fillStyle = '#c08f5f'; g.fillRect(0, 0, w, h); g.save(); g.scale(1, (h / w) * (3.4 / 0.7)); write(g, 'FRESH GARDEN', w / 2, w * 0.7 / 3.4 / 2, 30, w - 16, '#ffffff', 800); g.restore(); });
  // White posters beside the counter.
  for (const z of [c + 0.9, c + 2.2]) f.plate([X0 + 0.03, z], false, 1, 0.5, 1.1, 2.2, (g, w, h) => { g.fillStyle = '#f6f5ef'; g.fillRect(0, 0, w, h); g.save(); g.scale(w / 110, h / 220); write(g, 'FRESH GARDEN', 55, 20, 12, 98, '#3f6b35', 800); write(g, 'Bánh tươi', 55, 52, 20, 98, '#2f4a2a', 600); write(g, 'mỗi ngày', 55, 76, 20, 98, '#2f4a2a', 600); for (let i = 0; i < 26; i++) { g.fillStyle = ['#6f9a45', '#d59a4e', '#c2603a', '#e8c27a', '#4f7d38'][i % 5]; g.beginPath(); g.ellipse(14 + (i * 37) % 84, 120 + (i * 23) % 88, 14, 9, i, 0, 7); g.fill(); } g.restore(); });
  // Steel bin and the big plant in its black pot.
  b.cyl(CX + 0.75, 0, a - 0.7, 0.26, 0.85, STEEL, {}, 10); f.block(CX + 0.45, a - 1, CX + 1.05, a - 0.4);
  b.cyl(CX + 1.5, 0, a - 1.8, 0.33, 0.75, '#26282b', {}, 12); plant(f, CX + 1.5, a - 1.8, 1.1, 0.5);
  // Long lamps and air grilles under the timber ceiling.
  for (const u of [2.4, 6, 9]) for (let z = 2.2; z < CD - 1; z += 3.6) b.down(CX + u - 0.55, CZ + z, CX + u + 0.55, CZ + z + 0.1, y - 0.004, '#fffdf4', { glow: true });
  for (const [u, z] of [[3.8, 5], [7.6, 8.6], [3.8, 15.8]]) b.down(CX + u - 0.6, CZ + z, CX + u + 0.6, CZ + z + 0.35, y - 0.006, '#d9d9d5');
}

export const floor1 = {
  surfaces,
  looks: { imodel: { floor: 'igreen', wall: CREAM, ceil: 'tiles', h: H, bare: true }, icafe: { floor: 'icheck', wall: CREAM, ceil: 'islats', h: H, bare: true } },
  rooms: [['', 'imodel', MX, MZ, MX + MW, MZ + MD, 'Phòng sa bàn', SEEN], ['', 'icafe', CX, CZ, CX + CW, CZ + CD, 'Social Hub', SEEN]],
  // Where the doors are is a guess.
  walls: [
    // The glass front closes the passage of the great hall.
    [MX, MZ, MX + 3, MZ], [MX + 3, MZ, MX + 11, MZ, [[MX + MW / 2, 2.4, 'gap']], 'glass'], [MX + 11, MZ, MX + MW, MZ], [MX, MZ + MD, MX + MW, MZ + MD], [MX, MZ, MX, MZ + MD],
    [CX, CZ, CX + CW, CZ], [CX, CZ + CD, CX + CW, CZ + CD], [CX, CZ, CX, CZ + CD, [[CZ + 2.7, 1.6, 'gap']]], [CX + CW, CZ, CX + CW, CZ + CD],
  ],
  sights: [['Phòng sa bàn', 1, MX + 7, MZ + 1.2, MX + 7, MZ + 6], ['Social Hub', 1, CX + 4.4, CZ + 1.4, CX + 4.8, CZ + 12]],
  detail(f) { modelRoom(f); cafe(f); },
};
