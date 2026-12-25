// Library A, part 2: x 33 to 74 on both floors: the learning theatre with its timber stair and the void above it,
// the discussion rooms, studios 1 and 2, the writing lab and the Mac lab. Drawn after VinUni's 360 tour, which is for
// looking at only. There is no floor plan: every size and place is a guess (stair x 35 to 49, theatre x 36 to 52 and
// z 10 to 18.4, rooms 3.1 to 3.4 m wide), and what no clear picture shows is marked with f.maybe.
import { SEEN } from './core.js';
import { rail, slats } from './kit.js';
import { isSurface } from './surfaces.js';

const BLACK = '#1b1c1f', WHITE = '#f4f3f0', TOP = '#e9e8e5', GREEN = '#8cab45', WOOD = '#c59a68', METAL = '#c9ced1';

// A room's own coordinates: u across from 0 to W, v from 0 (entrance) to D (far wall). turn: quarter turns,
// 0 when v runs along +z, 1 along -x, 2 along -z, 3 along +x. The corner (x, z) is the rectangle's smallest.
function frame(f, { x, z, w, d, turn = 0, dy = 0, ghost = false }) {
  const { b } = f, W = turn % 2 ? d : w, D = turn % 2 ? w : d;
  const P = (u, v) => turn === 1 ? [x + w - v, z + u] : turn === 2 ? [x + w - u, z + d - v] : turn === 3 ? [x + v, z + d - u] : [x + u, z + v];
  const P3 = (u, y, v) => { const [a, c] = P(u, v); return [a, y + dy, c]; };
  const R = {
    f, W, D, P,
    face: (p, paint, o) => b.face(p.map(q => P3(...q)), paint, o),
    up: (u0, v0, u1, v1, y, paint, o) => R.face([[u0, y, v1], [u1, y, v1], [u1, y, v0], [u0, y, v0]], paint, o),
    down: (u0, v0, u1, v1, y, paint, o) => R.face([[u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1]], paint, o),
    // Upright, the first point on the viewer's left.
    side: (u0, v0, u1, v1, y0, y1, paint, o) => R.face([[u0, y0, v0], [u1, y0, v1], [u1, y1, v1], [u0, y1, v0]], paint, o),
    box: (u, y, v, wu, h, dv, paint, o = {}) => { const [a, c] = P(u, v); b.box(a, y + dy, c, turn % 2 ? dv : wu, h, turn % 2 ? wu : dv, paint, o.a ? { ...o, a: o.a } : o); },
    bar: (p, q, t, paint, o) => b.bar(P3(...p), P3(...q), t, paint, o),
    cyl: (u, y, v, r, h, paint, o, n) => { const [a, c] = P(u, v); b.cyl(a, y + dy, c, r, h, paint, o, n); },
    lamp: (u, v, y, r) => { const [a, c] = P(u, v); b.lamp(a, c, y + dy, r); },
    block: (u0, v0, u1, v1) => { if (!ghost) f.block(...P(u0, v0), ...P(u1, v1)); },
    solid: (u, y, v, wu, h, dv, paint, o) => { R.box(u, y, v, wu, h, dv, paint, o); R.block(u - wu / 2, v - dv / 2, u + wu / 2, v + dv / 2); },
    raise: (u0, v0, u1, v1, h) => { if (ghost) return; const p = P(u0, v0), q = P(u1, v1); f.raised.push([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), h]); },
    guess: fn => f.maybe(true, fn),
  };
  return R;
}

export const surfaces = {
  // Timber with rows of small holes, the walls of the studios.
  agrouppeg: [1.2, (g, r) => { g.fillStyle = '#b98a5c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,232,196' : '110,72,40'},${0.04 + r() * 0.08})`; g.fillRect(r() * 512, 0, 2 + r() * 10, 512); } g.fillStyle = 'rgba(62,40,22,.8)'; for (let i = 0; i < 22; i++) for (let j = 0; j < 22; j++) { g.beginPath(); g.arc(i * 23.3 + 11, j * 23.3 + 11, 3.2, 0, 7); g.fill(); } g.fillStyle = 'rgba(80,52,30,.55)'; g.fillRect(0, 0, 3, 512); g.fillRect(0, 0, 512, 3); }],
  // Grey carpet planks in two directions.
  agroupcarpet: [2, (g, r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * 128 + 64, j * 128 + 64); if ((i + j) % 2) g.rotate(Math.PI / 2); g.fillStyle = '#85868a'; g.fillRect(-64, -64, 128, 128); for (let k = 0; k < 46; k++) { g.fillStyle = ['#66686d', '#a4a5a9', '#75777b', '#96979b'][k % 4]; g.fillRect(-64 + r() * 120, -64, 1 + r() * 4, 128); } g.restore(); } }],
  // The writing wall: the handwriting is made up here, none of it is copied.
  agroupboard: [1, g => {
    g.fillStyle = '#f6f6f3'; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
    // The picture is stretched to about twice as wide as high.
    const say = (t, x, y, s, c, a = 0) => { g.save(); g.translate(x, y); g.scale(0.55, 1); g.rotate(a); g.fillStyle = c; g.font = `600 ${s}px "Comic Sans MS", "Segoe Print", "Be Vietnam Pro", cursive`; g.fillText(t, 0, 0); g.restore(); };
    say('WEEKLY CHALLENGE:', 256, 120, 40, '#3f5f3a'); say('★ Mục tiêu năm mới của bạn là… ★', 262, 172, 36, '#2f67b1'); say('xin chào!', 196, 60, 34, '#222'); say('hello :)', 130, 238, 36, '#555'); say('Cố lên!', 340, 232, 34, '#b02f2f'); say('Đọc 12 cuốn sách', 140, 300, 24, '#1f7a4d', -0.05); say('Ngủ đủ 8 tiếng', 352, 292, 24, '#6a3fa0', 0.04); say('bonjour', 70, 180, 24, '#333', -0.1); say('Chạy 5 km', 250, 340, 26, '#222'); say('Keep going ♥', 430, 190, 24, '#c2571a', -0.12); say('A+ !!!', 438, 330, 32, '#b02f2f', 0.1); say('Tết sắp đến rồi ~', 76, 110, 22, '#2b2b2b', 0.06); say('you got this', 420, 90, 26, '#2f67b1', -0.08);
    g.strokeStyle = '#444'; g.lineWidth = 2.5; g.beginPath(); g.arc(462, 250, 18, 0, 7); g.stroke(); for (const x of [456, 468]) { g.beginPath(); g.arc(x, 246, 2, 0, 7); g.stroke(); } g.beginPath(); g.arc(462, 253, 9, 0.3, 2.8); g.stroke();
  }],
};

// A black mesh office chair; it faces +v when a = 0.
function chair(R, u, v, a = 0, y = 0) {
  const s = Math.sin(a), k = Math.cos(a), at = (p, q) => [u + p * k + q * s, v - p * s + q * k], bar = (p, q, t, c, o) => { const [m, n] = at(p[0], p[2]), [i, j] = at(q[0], q[2]); R.bar([m, y + p[1], n], [i, y + q[1], j], t, c, o); };
  bar([0, 0.46, -0.22], [0, 0.46, 0.22], 0.44, '#222327', { tall: 0.07 }); bar([-0.21, 0.82, -0.25], [0.21, 0.82, -0.25], 0.04, BLACK, { tall: 0.36 });
  bar([0, 0.46, -0.22], [0, 0.66, -0.25], 0.06, BLACK); bar([0, 0.06, 0], [0, 0.43, 0], 0.05, '#55575c'); bar([-0.27, 0.05, 0], [0.27, 0.05, 0], 0.05, BLACK); bar([0, 0.05, -0.27], [0, 0.05, 0.27], 0.05, BLACK);
}
function table(R, u, v, wu, dv, h = 0.74) { R.box(u, h - 0.03, v, wu, 0.03, dv, TOP); for (const i of [-1, 1]) R.box(u + i * (wu / 2 - 0.07), 0, v, 0.05, h - 0.03, dv - 0.12, '#d5d6d8'); R.block(u - wu / 2, v - dv / 2, u + wu / 2, v + dv / 2); }
// A screen on a stand with its picture towards -v (s = 1) or +v (s = -1).
function screen(R, u, v, s, y = 0.74) { R.box(u, y + 0.13, v, 0.6, 0.38, 0.035, '#101216'); R.bar([u, y, v + s * 0.06], [u, y + 0.2, v + s * 0.03], 0.05, METAL); R.box(u, y, v + s * 0.04, 0.2, 0.015, 0.16, METAL); R.up(u - 0.19, v - s * 0.3 - 0.065, u + 0.19, v - s * 0.3 + 0.065, y + 0.008, '#e7e8ea'); }
function lamps(R, y, lights) { for (const [u, v] of lights) R.down(u - 0.3, v - 0.3, u + 0.3, v + 0.3, y - 0.014, '#ffffff', { glow: true }); }

// Group discussion room: two white tables pushed together, a television, a glass wall with frosted stripes.
function discussion(f, at, seats) {
  const R = frame(f, at), { W, D } = R, cu = W / 2, cv = D / 2 + 0.2, long = seats > 4 ? 2.4 : 1.5;
  lamps(R, 3, [[W * 0.3, D * 0.62], [W * 0.7, D * 0.38]]);
  for (const i of [-1, 1]) table(R, cu + i * 0.33, cv, 0.65, long);
  const n = seats >= 8 ? 3 : seats >= 6 ? 3 : 2; for (let i = 0; i < n; i++) { const v = cv - long / 2 + (i + 0.5) * long / n; chair(R, cu - 0.9, v, Math.PI / 2); chair(R, cu + 0.9, v, -Math.PI / 2); }
  if (seats >= 8) for (let i = 0; i < seats - 6; i++) chair(R, cu + (i % 2 ? 0.34 : -0.34), i < 2 ? cv + long / 2 + 0.32 : cv - long / 2 - 0.32, i < 2 ? Math.PI : 0);
  // Television on the left wall.
  R.box(W - 0.12, 1.15, cv - 0.1, 0.05, 0.75, 1.3, '#111317');
  // Frost on the glass front, either side of the door.
  for (const [a, b] of [[0.14, W / 2 - 0.56], [W / 2 + 0.56, W - 0.14]]) for (let y = 0.85; y < 1.6; y += 0.15) { R.side(a, 0.012, b, 0.012, y, y + 0.055, '#dfe5e6'); R.side(b, -0.012, a, -0.012, y, y + 0.055, '#dfe5e6'); }
}
// What hangs beside a discussion room's door, on the corridor side: the policy sheet and the green door release.
// The sheet's lines are drawn as bars; it carries no logo.
function doorNotice(f, at) {
  const R = frame(f, at);
  R.box(0, 1.35, 0, 0.3, 0.42, 0.012, '#fbfbf8'); R.box(0, 1.71, -0.008, 0.2, 0.018, 0.004, '#2a2d33'); for (let i = 0; i < 6; i++) R.side(0.125 - 0.01 * (i % 3), -0.008, -0.125, -0.008, 1.62 - i * 0.042, 1.628 - i * 0.042, '#8a8d92');
  R.box(-0.04, 1.08, -0.01, 0.11, 0.11, 0.04, '#1f9a4c'); R.box(-0.04, 1.12, -0.035, 0.08, 0.025, 0.008, '#f2f2ee'); R.box(0.08, 1.09, 0, 0.045, 0.1, 0.02, '#b9bdc0');
}

// Writing lab: the wall covered in handwriting, desks with screens before it.
function writingLab(f, at) {
  const R = frame(f, at), { W, D } = R;
  R.guess(() => lamps(R, 3, [[W * 0.3, D * 0.35], [W * 0.7, D * 0.35], [W * 0.3, D * 0.7], [W * 0.7, D * 0.7]]));
  R.side(W - 0.1, D - 0.11, 0.1, D - 0.11, 0.55, 2.65, 'agroupboard', { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
  R.box(W / 2, 0.5, D - 0.12, W - 0.2, 0.05, 0.05, METAL); R.box(W * 0.28, 0.95, D - 0.14, 0.2, 0.13, 0.07, '#9fd34a'); R.box(W * 0.28, 1.04, D - 0.19, 0.14, 0.03, 0.025, '#1d5c34'); R.box(W * 0.52, 1.0, D - 0.13, 0.08, 0.2, 0.03, BLACK);
  // Number magnets low on the left.
  ['#e8702a', '#2f9e5c', '#d8456b', '#e9b522', '#3b69c4', '#b03fa0'].forEach((c, i) => { R.box(W * 0.62 + i * 0.13, 0.86 + (i % 2) * 0.07, D - 0.125, 0.07, 0.11, 0.015, c); });
  R.guess(() => { const rows = D > 5 ? 3 : 1, n = Math.max(2, Math.floor((W - 1.5) / 1.3)); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const u = W / 2 + (i - (n - 1) / 2) * 1.3, v = D - 1.3 - j * 1.8; table(R, u, v, 1.2, 0.65); screen(R, u, v + 0.15, -1); chair(R, u, v - 0.62, 0); } });
}

// Mac lab: rows of white desks with all-in-one screens. Only faint screens and chairs show in the picture.
function macLab(f, at) {
  const R = frame(f, at), { W, D } = R;
  const lights = []; for (let u = 1.5; u < W; u += 2.8) for (let v = 1.5; v < D; v += 2.8) lights.push([u, v]); R.guess(() => lamps(R, 3, lights));
  R.guess(() => {
    const n = Math.max(2, Math.floor((W - 1.2) / 1.05)), rows = Math.max(1, Math.floor((D - 1.9) / 1.9));
    for (let j = 0; j < rows; j++) { const v = 2 + j * 1.9; table(R, W / 2, v, n * 1.05, 0.7); for (let i = 0; i < n; i++) { const u = W / 2 + (i - (n - 1) / 2) * 1.05; screen(R, u, v + 0.12, -1); chair(R, u, v - 0.65, 0); } }
    R.box(W / 2, 1.0, D - 0.13, 2.2, 1.2, 0.05, '#111317');
  });
}

// A studio lamp with barn doors, hanging from y or standing on a tripod, lit towards (du, dv).
function lampHead(R, u, y, v, du, dv) {
  const n = Math.hypot(du, dv), a = du / n, c = dv / n, p = [-c, a];
  R.bar([u - a * 0.16, y, v - c * 0.16], [u + a * 0.12, y - 0.04, v + c * 0.12], 0.26, '#17181a');
  const q = (s, h) => [u + a * 0.14 + p[0] * s, y - 0.03 + h, v + c * 0.14 + p[1] * s];
  R.face([q(-0.11, -0.11), q(0.11, -0.11), q(0.11, 0.11), q(-0.11, 0.11)], '#fff6e0', { glow: true }); R.face([q(-0.11, 0.11), q(0.11, 0.11), q(0.11, -0.11), q(-0.11, -0.11)], '#fff6e0', { glow: true });
  for (const s of [-1, 1]) { R.bar(q(s * 0.17, -0.12), q(s * 0.17, 0.12), 0.015, '#222326', { tall: 0.11 }); R.bar(q(-0.12, s * 0.17), q(0.12, s * 0.17), 0.11, '#222326', { tall: 0.015 }); }
}
function tripod(R, u, v, h) { for (let i = 0; i < 3; i++) R.bar([u + Math.sin(i * 2.094) * 0.42, 0.02, v + Math.cos(i * 2.094) * 0.42], [u, 0.55, v], 0.03, BLACK); R.bar([u, 0.55, v], [u, h, v], 0.03, BLACK); R.block(u - 0.25, v - 0.25, u + 0.25, v + 0.25); }

// Studios 1 and 2: perforated timber walls, a green screen, a glass writing board on an aluminium frame.
function studio(f, at, number) {
  const R = frame(f, at), { W, D } = R, H = 3.1, o = { tint: number === 2 ? '#a89484' : '#ffffff' }, G = '#69bc3a';
  lamps(R, H, [[W * 0.2, D * 0.25], [W * 0.8, D * 0.25]]);
  // Studio 2's boards are darker: the look gives the wall of studio 1, this lines the other one.
  if (number === 2) { R.side(W - 0.09, D - 0.09, 0.09, D - 0.09, 0.1, H, 'agrouppeg', o); R.side(W - 0.09, 0.09, W - 0.09, D - 0.09, 0.1, H, 'agrouppeg', o); R.side(0.09, D - 0.09, 0.09, 0.09, 0.1, H, 'agrouppeg', o); }
  // The green backdrop, rolled down from a tube.
  const g0 = W / 2 - Math.min(1.5, W / 2 - 0.5), g1 = W - g0; R.side(g1, D - 0.2, g0, D - 0.2, 0.05, 2.85, G, { glow: false }); R.bar([g0 - 0.15, 2.88, D - 0.2], [g1 + 0.15, 2.88, D - 0.2], 0.09, BLACK);
  // Glass board: a frame on two legs with a tray; it stands free in front of the backdrop.
  const v = D - 1.35, u0 = W / 2 - 0.95, u1 = W / 2 + 0.95;
  for (const u of [u0, u1]) { R.box(u, 0.05, v, 0.07, 2.0, 0.07, METAL); R.box(u, 0, v, 0.08, 0.07, 0.6, METAL); }
  for (const y of [0.88, 1.9]) R.bar([u0, y, v], [u1, y, v], 0.05, METAL);
  R.side(u0, v, u1, v, 0.9, 1.88, '#dff0ea', { glass: true }); R.box(W / 2, 0.82, v - 0.09, u1 - u0, 0.03, 0.16, METAL); R.box(W / 2, 0.14, v, u1 - u0, 0.66, 0.02, '#e4ebe8');
  ['#c23a3a', '#2f67b1', '#2f9e5c', '#222'].forEach((c, i) => R.box(W / 2 - 0.3 + i * 0.14, 0.85, v - 0.11, 0.11, 0.025, 0.03, c));
  R.block(u0 - 0.05, v - 0.2, u1 + 0.05, v + 0.2);
  // Lighting truss on the ceiling, two hanging lamps, one panel light on a tripod, two ceiling cameras.
  for (const tv of [D - 2.1, D - 0.7]) R.bar([0.1, H - 0.18, tv], [W - 0.1, H - 0.18, tv], 0.05, '#26282b');
  for (const u of [W / 2 - 0.85, W / 2 + 0.85]) { R.bar([u, H - 0.18, D - 2.1], [u, H - 0.45, D - 2.1], 0.03, BLACK); lampHead(R, u, H - 0.55, D - 2.1, (W / 2 - u) * 0.3, 1); }
  const lu = 0.65, lv = D - 1.5; tripod(R, lu, lv, 1.45); R.box(lu, 1.45, lv, 0.3, 0.42, 0.08, '#17181a'); R.face([[lu - 0.12, 1.49, lv - 0.045], [lu - 0.12, 1.83, lv - 0.045], [lu + 0.12, 1.83, lv - 0.045], [lu + 0.12, 1.49, lv - 0.045]], '#fffaf0', { glow: true });
  for (const u of [0.35, W - 0.35]) { const cv = D - 0.9; R.cyl(u, H - 0.14, cv, 0.09, 0.14, '#f2f2f0', {}, 10); R.cyl(u, H - 0.28, cv, 0.065, 0.14, '#e8e9ea', {}, 10); R.box(u, H - 0.25, cv - 0.065, 0.06, 0.06, 0.02, BLACK); }
  // The screen on a stand, faint in the pictures of studio 2.
  if (number === 2) R.guess(() => { R.box(W - 0.3, 1.05, D * 0.35, 0.07, 0.75, 1.25, '#111317'); R.box(W - 0.3, 0, D * 0.35, 0.06, 1.05, 0.08, '#55575c'); R.box(W - 0.3, 0, D * 0.35, 0.5, 0.05, 0.6, '#55575c'); R.block(W - 0.55, D * 0.35 - 0.6, W - 0.1, D * 0.35 + 0.6); });
}

// Learning theatre: three curved steps of seating with green tops, beside a timber stair with a glass rail.
// u = W is the side of the windows; v runs from the stair's head (x = 52) to its foot.
function theatre(f, at) {
  const R = frame(f, at), { W, D } = R, v0 = 2.6, v1 = D - 2.4, N = 14, RISE = 0.4, TIER = 1.6;
  const bend = v => 0.5 * Math.sin((v - v0) / (v1 - v0) * Math.PI * 1.7 + 0.4), edge = (k, v) => W - 1.1 - k * TIER + (k < 2 ? bend(v) : bend(v) * 0.6); // front edge of step k
  for (let k = 0; k < 3; k++) {
    const y = RISE * (k + 1), back = v => k < 2 ? edge(k + 1, v) : 2.6;
    for (let i = 0; i < N; i++) {
      const p = v0 + i * (v1 - v0) / N, q = v0 + (i + 1) * (v1 - v0) / N, a = edge(k, p), c = edge(k, q), flight = i % 5 === 2; // every fifth piece is a timber step
      R.face([[a, y - RISE, p], [a, y, p], [c, y, q], [c, y - RISE, q]], flight ? WOOD : WHITE);
      R.face([[c, y, q], [a, y, p], [back(p), y, p], [back(q), y, q]], 'agroupcarpet');
      if (!flight) R.face([[c - 0.06, y + 0.012, q], [a - 0.06, y + 0.012, p], [a - 0.56, y + 0.012, p], [c - 0.56, y + 0.012, q]], GREEN);
      if (flight) { const m = (a + c) / 2; R.face([[a + 0.34, y - RISE, p], [a + 0.34, y - RISE / 2, p], [c + 0.34, y - RISE / 2, q], [c + 0.34, y - RISE, q]], WOOD); R.face([[c + 0.34, y - RISE / 2, q], [a + 0.34, y - RISE / 2, p], [a, y - RISE / 2, p], [c, y - RISE / 2, q]], WOOD); R.face([[a, y - RISE, p], [a, y - RISE / 2, p], [a + 0.34, y - RISE / 2, p], [a + 0.34, y - RISE, p]], WOOD); R.face([[c + 0.34, y - RISE, q], [c + 0.34, y - RISE / 2, q], [c, y - RISE / 2, q], [c, y - RISE, q]], WOOD); R.raise(Math.min(m, m + 0.34), p, m + 0.34, q, y - RISE / 2); }
      R.raise(Math.max(0, back((p + q) / 2)), p, (a + c) / 2, q, y);
    }
    // Ends of the step.
    for (const [v, s] of [[v0, 1], [v1, -1]]) { const a = edge(k, v), c = back(v), p = [[c, 0, v], [a, 0, v], [a, y, v], [c, y, v]]; R.face(s > 0 ? p : p.reverse(), WHITE); }
  }
  R.block(2.6, v0 - 0.05, edge(2, v0), v0 + 0.05); R.block(2.6, v1 - 0.05, edge(2, v1), v1 + 0.05);
  // The stair behind the seating climbs a whole storey towards the entrance, white near its head.
  const sv0 = D + 0.6, sv1 = 3, n = 27, su = 1.4, wide = 2.4, h1 = 4.3;
  for (let i = 0; i < n; i++) { const v = sv0 + (sv1 - sv0) * (i + 0.5) / n, y = h1 * (i + 1) / n, d = Math.abs(sv1 - sv0) / n + 0.02; R.box(su, y - 0.22, v, wide, 0.22, d, i > n * 0.66 ? WHITE : WOOD); R.box(su + wide / 2 + 0.02, y - 0.36, v, 0.04, 0.38, d, i > n * 0.66 ? WHITE : '#6f5137'); }
  for (const u of [su - wide / 2, su + wide / 2 + 0.02]) {
    const lo = [u, 0.2, sv0], hi = [u, h1 + 0.2, sv1], top = [u, h1 + 1.05, sv1], bot = [u, 1.05, sv0];
    R.face([lo, hi, top, bot], '#bcd3dc', { glass: true }); R.bar([u, 1.1, sv0], [u, h1 + 1.1, sv1], 0.05, METAL);
    for (let i = 0; i <= 6; i++) { const t = i / 6, v = sv0 + (sv1 - sv0) * t, y = h1 * t; R.bar([u, y + 0.1, v], [u, y + 1.1, v], 0.03, METAL); }
  }
  // Timber wall under the stair; the space behind it is shut.
  const tri = [[su + wide / 2, 0.01, sv0], [su + wide / 2, 0.01, sv1], [su + wide / 2, h1 - 0.3, sv1]]; R.face(tri, WOOD); R.face([...tri].reverse(), WOOD);
  R.block(su - wide / 2, sv1, su + wide / 2, D - 0.2);
  // The white column by the windows.
  R.solid(W + 0.9, 0, D * 0.62, 0.45, 4.3, 0.45, WHITE);
  // Far end: a turning bookshelf, a black cabinet, a plant.
  const bu = W - 1.2, bv = D - 0.2; R.cyl(bu, 0, bv, 0.28, 0.06, WHITE, {}, 10); R.box(bu, 0, bv, 0.05, 1.7, 0.05, WHITE); for (let j = 1; j <= 4; j++) { R.box(bu, j * 0.4, bv, 0.42, 0.03, 0.34, WHITE); ['#8a3b32', '#35597a', '#4c6b3c'].forEach((c, i) => R.box(bu - 0.11 + i * 0.09, j * 0.4 + 0.03, bv, 0.06, 0.2 + (i + j) % 2 * 0.05, 0.2, c)); } R.block(bu - 0.3, bv - 0.3, bu + 0.3, bv + 0.3);
  R.solid(W - 2.3, 0, D + 0.4, 0.6, 1.75, 0.45, '#17181b');
  const pu = W - 3.6, pv = D + 0.2; R.cyl(pu, 0, pv, 0.24, 0.55, '#eeede9', {}, 10); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.25 + (i % 4) * 0.09, y = 0.95 + (i % 5) * 0.16, c = i % 2 ? '#2f6b39' : '#3f8248', tip = [pu + Math.cos(a) * r, y, pv + Math.sin(a) * r], mid = [pu + Math.cos(a) * r * 0.5, y + 0.14, pv + Math.sin(a) * r * 0.5]; R.bar([pu, 0.55, pv], mid, 0.015, '#4a5a33'); R.bar(mid, tip, 0.14, c, { tall: 0.012 }); } R.block(pu - 0.3, pv - 0.3, pu + 0.3, pv + 0.3);
}

// The plan of this part. Discussion rooms along the far wall, their glass fronts on the hall.
const G1 = [['A102', 8], ['A103', 8], ['A104', 4], ['A105', 4], ['A106', 8], ['A107', 8], ['A108', 8], ['A109', 8], ['A110', 4], ['A111', 4], ['A112', 4], ['A113', 10], ['A114', 8]];
const G2 = [['A212', 4], ['A213', 4], ['A214', 4], ['A215', 4], ['A216', 6], ['A217', 6]];
const W1 = 41 / 13, W2 = 3.4;
const row = (list, w) => list.map(([c], i) => [c, 'agroup', 33 + i * w, 0, 33 + (i + 1) * w, 5.6, 'Phòng thảo luận', SEEN]);
const doors = (list, w) => [[33, 5.6, 33 + list.length * w, 5.6, list.map(([c], i) => [33 + (i + 0.5) * w, 0.95, 'office', c]), 'glass'], ...list.map((c, i) => [33 + (i + 1) * w, 0, 33 + (i + 1) * w, 5.6])];
function groups(f, list, w) {
  list.forEach(([, seats], i) => { const x = 33 + i * w; discussion(f, { x, z: 0, w, d: 5.6, turn: 2 }, seats); doorNotice(f, { x: x + 0.45, z: 5.72, w: 0, d: 0, turn: 2 }); });
}
// Round lamps in the ceiling of the open hall.
function hallLamps(f, x0, z0, x1, z1) { for (let x = x0 + 1.4; x < x1; x += 2.8) for (let z = z0 + 1.3; z < z1; z += 2.6) f.b.lamp(x, z, 3.388); }
const THEATRE = { x: 36, z: 10, w: 16, d: 8.4, turn: 1 };

const looks = {
  agroup: { floor: 'agroupcarpet', wall: '#f3f1ec', ceil: 'tiles', h: 3, bare: true },
  agroupstudio: { floor: 'agroupcarpet', wall: 'agrouppeg', ceil: 'tiles', h: 3.1, bare: true },
  agrouplab: { floor: 'agroupcarpet', wall: '#f3f1ec', ceil: 'tiles', h: 3, bare: true },
  agroupclass: { floor: 'agroupcarpet', wall: '#f3f1ec', ceil: 'tiles', h: 3 },
  agrouphall: { get floor() { return isSurface('acommoncarpet') ? 'acommoncarpet' : 'darkvinyl'; }, wall: '#f3f1ec', ceil: 'white', h: 3.4 },
  // Under and over the opening: no ceiling below, no floor above.
  agroupwell: { get floor() { return isSurface('acommoncarpet') ? 'acommoncarpet' : 'darkvinyl'; }, wall: '#f3f1ec', ceil: 'none', h: 3.4 },
  agroupvoid: { floor: 'none', wall: '#f3f1ec', ceil: 'none', h: 3.4 },
};

export const floor1 = {
  looks, surfaces,
  rooms: [...row(G1, W1), ['', 'agroupwell', 36, 10, 49, 18.4, 'Bậc ngồi học', SEEN], ['', 'agrouphall', 33, 5.6, 74, 21, 'Bậc ngồi học', SEEN], ['A117', 'agroupclass', 51, 26, 74, 40, 'Phòng học'], ['', 'agrouphall', 51, 21, 74, 26, 'Hành lang phía đông']],
  walls: [...doors(G1, W1), [51, 26, 74, 26, [[55, 1.6, 'office', 'A117']]]],
  sights: [['Bậc ngồi học và cầu thang gỗ', 1, 53, 18.6, 40, 13.5], ['Phòng thảo luận A102', 1, 33.55, 5, 35.2, 1.5]],
  detail(f) {
    const { b } = f;
    theatre(f, THEATRE); groups(f, G1, W1);
    // The floor above, seen from below: the white edge of the opening, its glass rail and the slats over it.
    const ring = [[36, 10], [49, 10], [49, 18.4], [36, 18.4]];
    ring.forEach(([x0, z0], i) => { const [x1, z1] = ring[(i + 1) % 4]; b.side(x0, z0, x1, z1, 3.4, 4.3, '#f4f3f0'); if (i !== 1) b.face([[x0, 4.35, z0], [x1, 4.35, z1], [x1, 5.35, z1], [x0, 5.35, z0]], '#bcd3dc', { glass: true }); });
    ring.forEach(([x0, z0], i) => { const [x1, z1] = ring[(i + 1) % 4]; b.side(x0, z0, x1, z1, 4.3, 7.7, '#e9e6df'); }); // the upper storey's far walls
    slats(f, 36, 49, 7.7, () => [10, 18.4], { step: 0.5 });
    hallLamps(f, 49, 5.6, 74, 21); hallLamps(f, 33, 5.6, 49, 10); hallLamps(f, 33, 18.4, 49, 21); hallLamps(f, 51, 21, 74, 26);
    f.maybe(true, () => { // the classroom: thirty seats by the room list, their places guessed
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const R = frame(f, { x: 55 + i * 2.6, z: 29 + j * 2.1, w: 2, d: 2 }); table(R, 1, 1, 1.3, 0.55); chair(R, 1, 0.35, 0); }
      b.box(63, 1.1, 39.8, 3, 1.3, 0.06, '#15171b');
      for (let x = 54; x < 73; x += 3.2) for (let z = 28; z < 39; z += 3.2) b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, 2.986, '#ffffff', { glow: true });
    });
  },
};

export const floor2 = {
  rooms: [...row(G2, W2), ['', 'agroupvoid', 36, 10, 49, 18.4, ''], ['', 'agrouphall', 33, 5.6, 74, 21, 'Quanh khoảng thông tầng', SEEN],
    ['A202', 'agroupstudio', 53.4, 0, 62, 5.6, 'Studio bán chuyên'], ['A203', 'agroupstudio', 62, 0, 70, 5.6, 'Studio một nút bấm'], ['', 'agrouphall', 70, 0, 74, 5.6, ''],
    ['A204', 'agrouplab', 51, 31, 63, 40, 'Không gian sáng chế'], ['', 'agrouplab', 63, 31, 74, 40, 'Phòng Mac'], ['A205', 'agrouplab', 51, 23.5, 62, 31, 'Hỗ trợ tiếng Anh'], ['A207', 'agrouplab', 64, 23.5, 74, 31, 'Phòng VR'], ['', 'agrouphall', 51, 21, 74, 31, 'Hành lang phía đông']],
  walls: [...doors(G2, W2), [62, 0, 62, 5.6], [70, 0, 70, 5.6], [53.4, 5.6, 74, 5.6, [[55, 1.2, 'wood', 'A202'], [64, 1.2, 'wood', 'A203']]],
    [51, 31, 74, 31, [[57, 1.4, 'wood', 'A204'], [68.5, 1.4, 'wood', 'Phòng Mac']]], [63, 31, 63, 40], [51, 23.5, 62, 23.5], [64, 23.5, 74, 23.5], [62, 23.5, 62, 31, [[26, 1, 'wood', 'A205']]], [64, 23.5, 64, 31, [[26, 1, 'wood', 'A207']]]],
  sights: [['Nhìn xuống bậc ngồi học', 2, 50.5, 16.5, 40, 13.5], ['Studio 1 (A202)', 2, 57.7, 4.7, 57.7, 0], ['Studio 2 (A203)', 2, 66, 4.7, 66, 0], ['Phòng luyện viết (A205)', 2, 61, 25.8, 51, 27.3], ['Phòng Mac', 2, 68.5, 31.9, 68.5, 40]],
  detail(f) {
    const { b } = f;
    groups(f, G2, W2);
    // The theatre and its stair below the opening.
    theatre(f, { ...THEATRE, dy: -4.3, ghost: true });
    b.up(36, 10, 49, 18.4, -4.31, 'darkvinyl');
    const ring = [[36, 10], [49, 10], [49, 18.4], [36, 18.4]];
    ring.forEach(([x0, z0], i) => { const [x1, z1] = ring[(i + 1) % 4]; b.side(x0, z0, x1, z1, -0.9, 0, '#f4f3f0'); b.side(x0, z0, x1, z1, -4.31, -0.9, '#dedbd3'); });
    // Lime strips along the courtyard glass, carried on from part 1.
    for (let x = 33.4; x < 50; x += 3.2) b.up(x, 19.2 + (Math.round(x) % 2) * 0.5, x + 2.6, 19.4 + (Math.round(x) % 2) * 0.5, 0.008, isSurface('acommonlime') ? 'acommonlime' : '#8fbf3f');
    rail(f, 36, 10, 49, 10); rail(f, 49, 12.8, 49, 18.4); rail(f, 49, 18.4, 36, 18.4); rail(f, 36, 18.4, 36, 12.8);
    f.block(36, 10, 49, 18.4);
    slats(f, 36, 49, 3.4, () => [10, 18.4], { step: 0.5 });
    hallLamps(f, 49, 5.6, 74, 21); hallLamps(f, 33, 5.6, 49, 10); hallLamps(f, 33, 18.4, 49, 21); hallLamps(f, 51, 21, 74, 23.5);
    f.maybe(true, () => { studio(f, { x: 53.4, z: 0, w: 8.6, d: 5.6, turn: 2 }, 1); studio(f, { x: 62, z: 0, w: 8, d: 5.6, turn: 2 }, 2); });
    f.maybe(true, () => { writingLab(f, { x: 51, z: 23.5, w: 11, d: 7.5, turn: 1 }); macLab(f, { x: 63, z: 31, w: 11, d: 9 }); });
    f.maybe(true, () => { // maker space and VR room: known by name only
      const M = frame(f, { x: 51, z: 31, w: 12, d: 9 });
      lamps(M, 3, [[3, 3], [9, 3], [3, 6.5], [9, 6.5]]);
      for (const u of [3, 8.5]) for (const v of [3, 6]) { table(M, u, v, 2.4, 1.1, 0.9); M.box(u - 0.6, 0.9, v, 0.45, 0.45, 0.45, '#2c2f34'); M.box(u + 0.5, 0.9, v, 0.5, 0.06, 0.35, '#c59a68'); }
      const V = frame(f, { x: 64, z: 23.5, w: 10, d: 7.5, turn: 3 });
      lamps(V, 3, [[V.W / 2, 3], [V.W / 2, 7]]);
      table(V, V.W / 2, V.D - 1.2, 2.4, 0.7); screen(V, V.W / 2, V.D - 1.1, -1); chair(V, V.W / 2, V.D - 1.9, 0);
      for (const u of [V.W * 0.3, V.W * 0.7]) V.cyl(u, 0.008, 3.5, 1.1, 0.006, '#3b69ad', {}, 20);
    });
  },
};
