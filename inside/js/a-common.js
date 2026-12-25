// Library A, part 1: x 0 to 33 on both floors, with the west wing and the courtyard.
// No plan is public: every position and size here is a guess, shaped after VinUni's own pictures of the
// reception (looking +x, courtyard glass on the right) and of the learning common (looking -x, booths and red wall).
import { SEEN } from './core.js';
import { BLACK, STEEL, armchair, chair, plant, slats, table } from './kit.js';

const H = 3.4, WOOD = 'doorWood', WHITE = '#f4f2ec', CREAM = '#e9e4d8', MAUVE = '#8b7f96';
const BOOKS = ['#b8443c', '#2f62a8', '#3f7f55', '#d9a43a', '#6a3fa0', '#e8e4da', '#33383f'];

// Carpet in fine streaks that run along x.
const streaks = (base, tones, n) => (g, random) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { g.fillStyle = tones[i % tones.length]; g.fillRect(random() * 560 - 48, random() * 512, 14 + random() * 90, 1 + random() * 1.6); }
};
const surfaces = {
  acommoncarpet: [4, streaks('#6f6e73', ['#5d5c62', '#828186', '#96959a', '#65646a'], 3200)],
  acommonlime: [4, streaks('#8fbf3f', ['#7cab31', '#a6d153', '#6f9a2e', '#b4d96a'], 3200)],
  // Tiles of grey and green, under the armchairs upstairs.
  acommonpatch: [4, (g, random) => {
    const tones = ['#6f6e73', '#8fbf3f', '#77747a', '#7fa83b', '#a3c95c', '#66666b'];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      g.fillStyle = tones[Math.floor(random() * tones.length)]; g.fillRect(i * 64, j * 64, 64, 64);
      for (let k = 0; k < 26; k++) { g.fillStyle = random() > 0.5 ? 'rgba(255,255,255,.14)' : 'rgba(30,30,34,.18)'; g.fillRect(i * 64 + random() * 30, j * 64 + random() * 63, 10 + random() * 30, 1.4); }
    }
  }],
};

// A white classical column with a plinth and a moulded head.
function column(f, x, z, s = 0.6) {
  f.solid(x, 0, z, s, H, s, WHITE);
  for (const [y, h, more] of [[0, 0.24, 0.12], [0.95, 0.06, 0.06], [H - 0.2, 0.18, 0.1]]) f.b.box(x, y, z, s + more, h, s + more, WHITE);
}
// White open shelves with books; a = 0 faces +z.
function shelves(f, x, z, a, w, h = 2.2) {
  const { b } = f, at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)], n = Math.max(1, Math.round(w / 0.8)), rows = Math.round(h / 0.45);
  let p = at(0, -0.17); b.box(p[0], 0, p[1], w, h, 0.03, '#e7e4de', { a });
  for (let i = 0; i <= n; i++) { p = at(-w / 2 + i * w / n, 0); b.box(p[0], 0, p[1], 0.04, h, 0.34, WHITE, { a }); }
  for (let j = 0; j <= rows; j++) b.box(x, j * (h - 0.04) / rows, z, w, 0.04, 0.34, WHITE, { a });
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    if ((i * 5 + j * 3) % 4 === 0) continue;
    const bw = 0.2 + ((i + j * 2) % 3) * 0.13; p = at(-w / 2 + (i + 0.5) * w / n + ((i + j) % 3 - 1) * 0.08, 0.02);
    b.box(p[0], j * (h - 0.04) / rows + 0.04, p[1], bw, 0.24 + ((i * 2 + j) % 3) * 0.04, 0.2, BOOKS[(i * 3 + j) % BOOKS.length], { a });
  }
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), dx = (w * c + 0.34 * s) / 2, dz = (w * s + 0.34 * c) / 2; f.block(x - dx, z - dz, x + dx, z + dz);
}
function pouf(f, x, z, paint, r = 0.32) { f.b.cyl(x, 0, z, r, 0.44, paint, {}, 12); f.block(x - r, z - r, x + r, z + r); }
function roundTable(f, x, z, y = 0) { const { b } = f; b.cyl(x, y + 0.66, z, 0.4, 0.04, '#f4f3f0', {}, 14); b.cyl(x, y, z, 0.035, 0.66, STEEL, {}, 6); b.cyl(x, y, z, 0.22, 0.03, STEEL, {}, 10); f.block(x - 0.35, z - 0.35, x + 0.35, z + 0.35); }
// A high-backed study booth for two who face each other along x.
function booth(f, x, z) {
  const { b } = f;
  for (const s of [-1, 1]) {
    b.box(x + s * 0.95, 0, z, 0.16, 1.42, 1.3, MAUVE); b.cyl(x + s * 0.95, 0, z + 0.65, 0.08, 1.42, MAUVE, {}, 8); b.cyl(x + s * 0.95, 0, z - 0.65, 0.08, 1.42, MAUVE, {}, 8);
    b.box(x + s * 0.64, 0, z, 0.46, 0.44, 1.2, s < 0 ? '#b8622f' : '#6d6873');
    f.block(x + s * 0.95 - 0.1, z - 0.72, x + s * 0.95 + 0.1, z + 0.72); f.block(x + s * 0.64 - 0.23, z - 0.6, x + s * 0.64 + 0.23, z + 0.6);
  }
  table(f, x, z, 0.6, 0.9, '#d8c3a0');
}
// The tree with orange leaves beside the timber pier.
function autumn(f, x, z) {
  const { b } = f; b.cyl(x, 0, z, 0.24, 0.45, '#f1f0ec', {}, 10); b.cyl(x, 0.45, z, 0.04, 1.5, '#6a4c34', {}, 5);
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4, r = 0.1 + (i % 6) * 0.11, y = 1.7 + ((i * 7) % 11) * 0.11, c = Math.cos(a), s = Math.sin(a), k = 0.13;
    const p = [[x + c * r, y, z + s * r], [x + c * (r + k) - s * k, y + 0.05, z + s * (r + k) + c * k], [x + c * (r + 2 * k), y - 0.04, z + s * (r + 2 * k)], [x + c * (r + k) + s * k, y + 0.05, z + s * (r + k) - c * k]];
    const paint = ['#d9541e', '#e8792a', '#c23d1c'][i % 3]; b.face(p, paint); b.face([...p].reverse(), paint);
  }
  f.block(x - 0.25, z - 0.25, x + 0.25, z + 0.25);
}

// The courtyard between the two wings, seen from floor 1 (base 0) or from the windows upstairs (base -4.3).
function courtyard(f, base) {
  const { b } = f, at = base + 0.01, top = base + 8;
  b.up(25, 21, 51, 40, base + 0.004, '#c9b79c');
  // Facades: two storeys of windows under a cornice. p(t) walks a wall from the viewer's left.
  const facade = (x0, z0, x1, z1, y0) => {
    const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, n = Math.round(l / 2.4);
    const p = (t, o) => [x0 + (x1 - x0) * t + nx * o, z0 + (z1 - z0) * t + nz * o];
    b.side(x0, z0, x1, z1, y0, top, CREAM);
    for (let i = 0; i < n; i++) for (const y of [base + 0.7, base + 4.9]) {
      if (y < y0) continue;
      b.side(...p((i + 0.14) / n, 0.02), ...p((i + 0.86) / n, 0.02), y, y + 2.3, '#8ea6b4', { glow: true });
      const [mx, mz] = p((i + 0.5) / n, 0.04); b.bar([mx, y, mz], [mx, y + 2.3, mz], 0.06, BLACK);
    }
    for (const y of [base + 4.3, top - 0.35]) { if (y < y0) continue; const [ax, az] = p(0, 0.08), [cx, cz] = p(1, 0.08); b.bar([ax, y, az], [cx, y, cz], 0.18, WHITE); }
    for (let i = 0; i <= n; i++) { const [x, z] = p(i / n, 0.1); b.bar([x, top, z], [x, top + 0.8, z], 0.12, WHITE); }
    const [ax, az] = p(0, 0.1), [cx, cz] = p(1, 0.1); b.bar([ax, top + 0.8, az], [cx, top + 0.8, cz], 0.14, WHITE);
  };
  facade(25.09, 40, 25.09, 21, base); facade(50.91, 21, 50.91, 40, base); b.side(25, 21.09, 51, 21.09, base + H, base + H + 1, CREAM);
  b.side(51, 39.98, 25, 39.98, base, top + 14, '#dfe8ec', { glow: true });
  // Low hedges round the beds, and a pebble patch or two.
  for (const [x0, z0, x1, z1] of [[26.5, 23, 33, 24], [35, 23, 41, 24], [44, 23, 49.5, 24], [26.5, 28, 28, 35], [33.5, 30, 40, 31], [43, 27, 44.2, 34], [47.5, 30, 49.5, 35], [30, 37, 46, 38]]) {
    b.box((x0 + x1) / 2, at, (z0 + z1) / 2, x1 - x0, 0.5, z1 - z0, '#4f8a3c'); f.block(x0, z0, x1, z1);
  }
  for (const [x, z] of [[31, 26], [42, 32], [46, 26]]) b.up(x - 0.9, z - 0.6, x + 0.9, z + 0.6, base + 0.012, '#8d877d');
  // Black metal tables and chairs.
  for (const [x, z] of [[30.5, 31], [37, 27], [37.5, 34.5], [46.5, 27.5], [41, 36], [31, 34.5]]) {
    b.cyl(x, at + 0.7, z, 0.42, 0.03, '#2a2c30', {}, 10); b.cyl(x, at, z, 0.04, 0.7, '#2a2c30', {}, 5); f.block(x - 0.4, z - 0.4, x + 0.4, z + 0.4);
    for (const a of [0.3, 2.4, 4.5]) chair(f, x - Math.sin(a) * 0.78, z - Math.cos(a) * 0.78, a, '#2a2c30', at);
  }
  // Lamp posts and the bare tree.
  for (const [x, z] of [[34, 26], [45, 35], [28, 37]]) { b.cyl(x, at, z, 0.06, 3.6, BLACK, {}, 6); b.box(x, base + 3.6, z, 0.3, 0.4, 0.3, '#fff0c8', { glow: true }); b.box(x, base + 4, z, 0.4, 0.08, 0.4, BLACK); f.block(x - 0.1, z - 0.1, x + 0.1, z + 0.1); }
  const tx = 34.5, tz = 33.5; b.cyl(tx, at, tz, 0.16, 3.2, '#8a7a66', {}, 7); f.block(tx - 0.2, tz - 0.2, tx + 0.2, tz + 0.2);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, y = base + 2.2 + (i % 7) * 0.45, r = 1.3 - (i % 7) * 0.12, mid = [tx + Math.cos(a) * r * 0.5, y + 0.6, tz + Math.sin(a) * r * 0.5], end = [tx + Math.cos(a + 0.4) * r, y + 1.2, tz + Math.sin(a + 0.4) * r];
    b.bar([tx, y, tz], mid, 0.07, '#8a7a66'); b.bar(mid, end, 0.035, '#8a7a66');
  }
}

export const floor1 = {
  surfaces,
  looks: {
    acommon: { floor: 'acommoncarpet', wall: '#f3f1ec', ceil: 'white', h: H, bare: true },
    agarden: { floor: 'none', wall: CREAM, ceil: 'none', h: H, own: true },
  },
  rooms: [['', 'acommon', 18, 0, 33, 21, 'Khu đón tiếp', SEEN], ['', 'acommon', 0, 0, 18, 21, 'Sảnh phía tây'], ['A101', 'acommon', 0, 21, 25, 40, 'Phòng học lớn'], ['', 'agarden', 25, 21, 51, 40, 'Sân trong', SEEN]],
  walls: [[0, 21, 25, 21, [[20, 1.6, 'office', 'A101']]]],
  sights: [['Khu đón tiếp', 1, 21.5, 16.5, 40, 15.5]],
  detail(f) {
    const { b } = f;
    courtyard(f, 0);

    // Lime strips along the glass, ragged towards the hall.
    b.up(25, 19, 33, 20.92, 0.004, 'acommonlime');
    for (const [x0, x1, z0] of [[22, 25, 19.4], [25, 27.6, 18.4], [29.4, 31.2, 18.6]]) b.up(x0, z0, x1, x0 < 25 ? 20.92 : 19, 0.0045, 'acommonlime');
    // The ceiling of wavy slats over the window side; its inner edge swings.
    slats(f, 18, 33, H, t => [11.4 + 1.4 * Math.sin(t * 4.4 + 0.6), 20.7], { back: '#4f3a29' });
    for (let x = 19; x < 33; x += 2.4) for (const z of [14.5, 18]) b.lamp(x + (z > 16 ? 1 : 0), z, H - 0.66, 0.07);
    // Linear lights in the flat white ceiling beside it.
    for (let x = 1.5; x < 32; x += 2.2) for (const z of [2.6, 5.8, 8.8]) b.down(x, z - 0.6, x + 0.16, z + 0.6, H - 0.012, '#ffffff', { glow: true });

    // Timber pier with its two plants.
    f.solid(27, 0, 12.8, 1.6, H, 1.1, WOOD);
    for (const y of [0.9, 2.2]) b.box(27, y, 12.8, 1.62, 0.02, 1.12, '#6f5138');
    autumn(f, 27.4, 14); plant(f, 25.9, 14, 1.7);
    // By the glass: column, plants, two grey return boxes, the sign on its stand, a pouf.
    column(f, 27.2, 20.35, 0.65);
    plant(f, 29.8, 20.3, 2.4); plant(f, 32, 20.35, 2.1);
    for (const x of [28.4, 29.7]) f.solid(x, 0, 19.3, 0.32, 0.72, 0.5, '#c9ccca');
    b.cyl(26, 0, 19, 0.2, 0.03, STEEL, {}, 10); b.cyl(26, 0, 19, 0.02, 1.15, STEEL, {}, 6); b.box(26, 1.14, 19, 0.04, 0.5, 0.78, STEEL);
    f.plate([25.975, 19], false, -1, 1.17, 0.72, 0.44, (g, w, h) => {
      g.fillStyle = '#fdfdfb'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b4f8c'; g.textAlign = 'center';
      g.font = '700 30px system-ui, sans-serif'; g.fillText('Giữ gìn thư viện', w / 2, 42);
      g.fillStyle = '#6a6f78'; for (let i = 0; i < 4; i++) g.fillRect(30, 62 + i * 15, w - 60 - (i % 2) * 26, 4);
    });
    f.block(25.8, 18.6, 26.2, 19.4);
    pouf(f, 23.6, 20.3, '#77767c', 0.45);
    // Armchairs at the far end.
    armchair(f, 30.6, 17, 1.9, '#7a4636'); armchair(f, 32.2, 17.6, -1.2, '#7a4636'); armchair(f, 31.4, 19, 2.9, '#55595d');
    roundTable(f, 31.3, 18.1);
    // The white shelf tower that stands on its own.
    b.box(31.2, 0, 14.2, 0.6, 0.08, 0.6, WHITE);
    for (const s of [-1, 1]) b.box(31.2, 0, 14.2 + s * 0.28, 0.5, 2.3, 0.04, WHITE);
    for (let y = 0.45; y < 2.35; y += 0.45) { b.box(31.2, y, 14.2, 0.5, 0.04, 0.56, WHITE); b.box(31.2, y + 0.04, 14.2 + (y % 0.9 > 0.4 ? 0.08 : -0.1), 0.22, 0.2, 0.16, BOOKS[Math.round(y * 7) % BOOKS.length]); }
    f.block(30.9, 13.9, 31.5, 14.5);

    // Not in any clear picture: the desk and the shelves of the west end.
    f.maybe(true, () => {
      f.solid(12, 0, 13, 0.8, 1.05, 3.2, WOOD); b.box(12, 1.05, 13, 0.95, 0.05, 3.35, WHITE);
      f.solid(11.1, 0, 14.4, 1.1, 1.05, 0.45, WOOD);
      for (const z of [12.2, 13.8]) { b.box(11.95, 1.1, z, 0.05, 0.34, 0.55, BLACK); chair(f, 11, z, Math.PI / 2); }
      for (const x of [3, 6, 9]) shelves(f, x, 1.2, 0, 2.4);
      for (const z of [8, 11, 14]) shelves(f, 0.4, z, Math.PI / 2, 2.4);
      for (const [x, z] of [[5, 16], [9, 18]]) { roundTable(f, x, z); armchair(f, x - 0.9, z, Math.PI / 2, MAUVE); armchair(f, x + 0.9, z, -Math.PI / 2, MAUVE); }
      for (let x = 2; x < 17; x += 3) for (let z = 12; z < 20; z += 3.4) b.lamp(x, z, H - 0.012);
      // A101: rows of tables facing a screen on the west wall.
      b.box(0.14, 1, 30.5, 0.06, 1.9, 3.6, BLACK); b.side(0.18, 32.2, 0.18, 28.8, 1.08, 2.82, '#e9eef2', { glow: true });
      f.solid(1.6, 0, 25, 0.7, 1.05, 1.4, WOOD);
      for (let x = 4.5; x < 19; x += 2.3) for (const z of [24.2, 28, 33, 36.8]) { table(f, x, z, 0.6, 2.2); for (const s of [-0.55, 0.55]) chair(f, x + 0.6, z + s, -Math.PI / 2); }
      for (let x = 3; x < 25; x += 4) for (const z of [25.5, 31, 36]) b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, H - 0.012, '#ffffff', { glow: true });
    });
  },
};

export const floor2 = {
  looks: { acommonup: { floor: 'acommoncarpet', wall: '#f3f1ec', ceil: 'tiles', h: H, bare: true } },
  rooms: [['', 'acommonup', 8, 0, 33, 21, 'Khu tự học', SEEN], ['', 'acommonup', 0, 0, 8, 21, 'Góc sách'], ['', 'acommonup', 0, 21, 25, 40, 'Khu đọc phía tây']],
  // A glass screen to the west wing, so that the window wall runs on as in the picture.
  walls: [[0, 21, 25, 21, [[12, 3, 'gap']], 'glass']],
  sights: [['Khu tự học', 2, 30, 16, 4, 15]],
  detail(f) {
    const { b } = f;
    courtyard(f, -4.3);

    b.up(11, 14.2, 29, 19, 0.003, 'acommonpatch');
    b.up(11, 19, 33, 20.92, 0.004, 'acommonlime');
    // The oval of wavy slats over the armchairs, with its white rim.
    const oval = t => { const r = 3.1 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); return [16.4 - r, 16.4 + r]; };
    slats(f, 13, 29, H, oval, { drop: 0.14, wave: 0.2 });
    for (let i = 0; i < 40; i++) {
      const at = k => { const a = k / 40 * 6.2832; return [21 + Math.cos(a) * 8.15, 16.4 + Math.sin(a) * 3.25]; }, [x0, z0] = at(i), [x1, z1] = at(i + 1);
      b.bar([x0, H - 0.14, z0], [x1, H - 0.14, z1], 0.12, WHITE, { tall: 0.28 });
    }
    for (let x = 15; x < 28; x += 2.4) b.lamp(x, 16.4, H - 0.5, 0.07);
    // Ceiling grid: square lights and long air vents.
    for (let x = 2; x < 32; x += 3.6) for (const z of [3, 7.2, 11]) b.down(x, z - 0.3, x + 1.2, z + 0.3, H - 0.012, '#ffffff', { glow: true });
    for (const [x, z] of [[11, 5], [20, 9], [29, 13]]) { b.down(x, z, x + 1.8, z + 0.45, H - 0.012, '#9a9da1'); for (let i = 1; i < 6; i++) b.down(x, z + i * 0.075, x + 1.8, z + i * 0.075 + 0.02, H - 0.016, '#55585c'); }
    for (const [x, z] of [[6, 16], [31, 16], [6, 6]]) b.lamp(x, z, H - 0.012);

    // The dark red wall and its words, with a framed drawing beside it.
    f.solid(9, 0, 13, 0.24, H, 10, '#8e2a33');
    for (let y = 0.6; y < H; y += 0.6) b.box(9, y, 13, 0.25, 0.012, 10.01, '#7a222b');
    const words = lines => (g, w) => {
      g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '800 54px system-ui, sans-serif';
      lines.forEach((t, i) => g.fillText(t, 8, 36 + i * 60, w - 16));
    };
    f.plate([9.13, 14], false, 1, 1.95, 2.3, 1.15, words(['FROM', 'ANOTHER']));
    f.plate([9.13, 14], false, 1, 0.8, 2.3, 1.15, words(['POINT', 'OF VIEW.']));
    b.box(9.14, 1.2, 16.6, 0.03, 0.95, 1.4, '#5a4632'); b.side(9.16, 17.23, 9.16, 15.97, 1.27, 2.08, '#ece7da');
    for (let i = 0; i < 7; i++) b.box(9.162, 1.4, 16.15 + i * 0.15, 0.003, 0.2 + ((i * 3) % 4) * 0.08, 0.08, '#6b6b66');

    // Two rows of round-ended booths.
    for (const x of [14, 17.4, 20.8, 24.2]) booth(f, x, 11.7);
    for (const x of [15.7, 19.1, 22.5]) booth(f, x, 8.4);
    // Armchairs, round tables and poufs under the oval.
    for (const [x, z, one, two] of [[15, 17.8, '#d9692c', '#7a4fa3'], [20, 17.6, '#7a4fa3', '#7a4fa3'], [25, 17.2, '#7a4fa3', '#d9692c']]) {
      roundTable(f, x, z); armchair(f, x - 0.95, z + 0.1, Math.PI / 2, one); armchair(f, x + 0.95, z - 0.1, -Math.PI / 2, two);
    }
    for (const [x, z, c] of [[17.4, 18.2, '#8a3f2e'], [18, 17.5, '#6b6a70'], [22.6, 18.4, '#6b6a70'], [26.8, 18.3, '#8a3f2e']]) pouf(f, x, z, c);
    column(f, 27.8, 18.9); column(f, 11.5, 19.2);
    plant(f, 27, 19.9, 1.9); plant(f, 13.2, 20.3, 1.6); plant(f, 11, 8, 1.4);
    for (const z of [2, 6, 10, 14, 18]) shelves(f, 0.5, z, Math.PI / 2, 2.6);
    for (const z of [9.5, 12.5, 15.5]) shelves(f, 6.5, z, -Math.PI / 2, 2.4);

    // Blurred or two pictures at once: white desks with black chairs, and a room with a pull-down screen.
    f.maybe(true, () => {
      for (const x of [12, 16.5, 21, 25.5, 30]) { table(f, x, 2.8, 2.6, 1.2); b.box(x, 0.74, 2.8, 2.5, 0.3, 0.04, '#c9ccca'); for (const s of [-0.65, 0.65]) { chair(f, x + s, 1.8, 0); chair(f, x + s, 3.8, Math.PI); } }
      b.box(0.14, 1, 30.5, 0.06, 1.9, 3.4, BLACK); b.side(0.18, 32.1, 0.18, 28.9, 1.06, 2.84, '#f3f5f6', { glow: true });
      for (const x of [5, 9.5, 14]) for (const z of [27, 33]) { table(f, x, z, 1.2, 2.4); for (const s of [-0.6, 0.6]) { chair(f, x + 0.95, z + s, -Math.PI / 2); chair(f, x - 0.95, z + s, Math.PI / 2); } }
      for (const x of [6, 11, 16, 21]) shelves(f, x, 39.4, Math.PI, 3.6);
      for (let x = 3; x < 25; x += 4) for (const z of [24.5, 30, 36]) b.down(x - 0.6, z - 0.3, x + 0.6, z + 0.3, H - 0.012, '#ffffff', { glow: true });
    });
  },
};
