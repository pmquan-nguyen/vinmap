// One entry for each shop. build(k) draws it with the kit. k.guess marks what no photo shows.
// seen and guessed are shown to the visitor, so keep them true to the model.
import { TorusGeometry, IcosahedronGeometry, ConeGeometry, Shape } from 'three';

const SANS = '800 1px "Be Vietnam Pro"', BODY = '600 1px "Be Vietnam Pro"', BRUSH = '700 1px "Charm", "Be Vietnam Pro"', ROUND = '800 1px "Baloo 2", "Be Vietnam Pro"', TALL = '700 1px "Oswald", "Be Vietnam Pro"';
const DARK = '#25292d', WOOD = '#6b4128', WARM = '#ffd79a';

// The box a shop on the ground floor of a tower sits in: room, tower wall above it, pavement.
function unit(k, { w, d, h, f, wall, inside, floor, tower = '#d9d3c7', side = 3 }) {
  k.walk(-w / 2 + 0.45, -d + 0.5, w / 2 - 0.45, -0.3, f);
  for (const s of [-1, 1]) k.box(wall, side, h + 0.7, 0.3, s * (w / 2 + side / 2), 0, -0.15);
  k.guess(() => {
    k.box(inside, w + 0.3, f + h, 0.15, 0, 0, -d - 0.075); for (const s of [-1, 1]) k.box(inside, 0.15, f + h, d, s * (w / 2 + 0.075), 0, -d / 2);
    k.floor(...floor, w, d, 0, f, -d / 2, 2.4);
    k.top(() => { k.box('#e9e4da', w, 0.1, d, 0, f + h, -d / 2); k.box(tower, w + side * 2, 3.4, 1.2, 0, f + h + 0.75, -0.65); for (let x = -w / 2 - 1; x <= w / 2 + 1; x += 2.6) k.window(x, f + h + 1.5, -0.06, 1.5, 1.7, false, '#c4bcae'); });
  });
}
function villa(k, { w, h, d = 1.6, hole, color = '#f1ede4' }) {
  k.wall(color, w, 3.7, 0.35, 0, 0, -0.35, hole);
  k.top(() => { k.box(color, w, h - 3.7, d, 0, 3.7, -d / 2); for (const y of [3.65, 6.75]) k.box('#fbf8f1', w + 0.3, 0.2, d + 0.3, 0, y, -d / 2); });
}
const balcony = (k, x, y, w) => { k.box('#fbf8f1', w, 0.22, 0.95, x, y, 0.45); for (let i = 0; i <= w / 0.16; i++) k.box(DARK, 0.025, 0.8, 0.025, x - w / 2 + 0.04 + i * 0.16, y + 0.22, 0.88); k.box(DARK, w, 0.05, 0.05, x, y + 1.0, 0.88); for (const s of [-1, 1]) k.box('#fbf8f1', 0.28, 0.95, 0.28, x + s * w / 2, y + 0.2, 0.8); };
const room = (k, w, d, h, wall, floor, x = 0) => k.guess(() => { k.box(wall, w + 0.3, h, 0.15, x, 0, -d - 0.075); for (const s of [-1, 1]) k.box(wall, 0.15, h, d - 0.35, x + s * (w / 2 + 0.075), 0, -d / 2 - 0.17); k.floor(...floor, w, d, x, 0.02, -d / 2); k.top(() => k.box('#eee8dc', w, 0.1, d, x, h, -d / 2)); });
const phoLogo = g => { g.strokeStyle = '#fff'; g.lineWidth = 0.05; g.strokeRect(-0.6, -1.2, 1.2, 2.4); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-0.48, 0.42); g.lineTo(0.48, 0.42); g.quadraticCurveTo(0.42, 0.95, 0.2, 1.02); g.lineTo(-0.2, 1.02); g.quadraticCurveTo(-0.42, 0.95, -0.48, 0.42); g.fill(); };

export const SHOPS = [
  {
    id: 'pho-thuy', place: 'osm-n9593919773', name: 'Phở Thuý', where: 'Tòa S2.03', night: true, frame: { w: 8.4, h: 5.2, y: 2.1 }, room: { w: 8, d: 8 },
    source: ['myoceancity.vn', 'https://myoceancity.vn/address/pho-thuy-s203'],
    seen: 'Biển “Phở Bò Gia Truyền” viền đỏ, hộp đèn đỏ hình bát phở, tủ cứu hỏa, bậc thềm đen, cụm đèn tre, bàn ghế gỗ đen, mái ngói nhỏ trong quán.',
    guessed: 'Vách sau, bếp, trần, số bàn, chiều sâu phòng và phần tòa nhà phía trên.',
    build(k) {
      const f = 0.6, w = 7.4, d = 7;
      unit(k, { w, d, h: 3.3, f, wall: '#b9aea2', inside: '#f1e3c4', floor: ['tile', '#d8cdb9', '#bfb29b'] });
      k.box('#cdbfa9', 13.4, f, 2, 0, 0, 1); k.floor('tile', '#dccfb9', '#c2b49c', 13.4, 2, 0, f + 0.005, 1); k.steps('#3b3e41', '#6d6f70', 13.4, 3, 0.15, 0.38, 0, 2); k.floor('brick', '#c88a72', '#a96b55', 13.4, 5, 0, 0.004, 5.4, 1.2);
      k.walk(-5, 0.35, 5, 1.8, f); k.walk(-5, 3.4, 5, 7, 0);
      k.box(DARK, w, 0.12, 0.1, 0, f + 2.55, 0); k.glazing([-3.7, -2.1, -0.4, 1.7, 2.6].map(x => x), 2.6, DARK, 2, f); k.box('#1c1a1b', 1.15, 2.6, 0.12, 3.15, f, 0);
      for (const [a, b] of [[-3.7, -2.1], [-2.1, -0.4], [1.7, 2.6]]) { k.box('#e9e2d2', b - a - 0.08, 0.36, 0.012, (a + b) / 2, f + 1.02, 0.02, { m: 'water' }); k.box('#c8202b', 0.17, 0.26, 0.012, (a + b) / 2, f + 1.07, 0.035); }
      k.top(() => { k.box('#b3151f', 7.7, 0.82, 0.16, 0, f + 2.62, 0.1); });
      k.top(() => k.text([{ t: 'Phở  Bò  Gia  Truyền', s: 0.52, c: '#161616', y: -0.06, x: 0.1, f: BRUSH, max: 5.2 }, { t: 'Thưởng Thức Thời Thượng!', s: 0.15, c: '#262626', y: 0.27, f: BODY }, { t: 'Cơ sở 3: S2-03 VHOP', s: 0.1, c: '#262626', x: -2.35, y: 0.27, f: BODY }], 7.54, 0.7, 0, f + 3.03, 0.19, { bg: '#f6f0e2', lit: true }));
      k.text([{ t: 'phở', s: 0.5, c: '#fff', y: -0.78, x: -0.16, f: TALL }, { t: 'THÚY', s: 0.66, c: '#fff', y: -0.1, f: TALL, max: 1.02 }, { t: 'Since', s: 0.15, c: '#d3171f', y: 0.6, f: BODY }, { t: '1992', s: 0.16, c: '#d3171f', y: 0.8, f: BODY }], 1.0, 2.1, 3.15, f + 1.33, 0.075, { bg: '#d3171f', lit: true, draw: g => { g.scale(0.78, 0.84); phoLogo(g); g.scale(1 / 0.78, 1 / 0.84); } });
      k.box(DARK, 0.5, 0.05, 0.05, 4.1, f + 2.45, 0.2); k.at(4.5, f + 2.35, 0.45, 0.25, () => { k.box('#171717', 0.95, 0.8, 0.14, 0, -0.4, 0); k.text([{ t: 'phở', s: 0.26, c: '#fff', y: -0.2, f: TALL }, { t: 'THÚY', s: 0.32, c: '#fff', y: 0.1, f: TALL }], 0.88, 0.72, 0, 0, 0.075, { bg: '#d3171f', lit: true }); });
      k.top(() => { k.box('#2f3438', 13.4, 0.5, 0.1, 0, f + 3.6, 1.9); k.box('#5a6066', 13.4, 0.06, 1.9, 0, f + 3.58, 0.95); for (const x of [-2.4, 0, 2.4]) k.bulb(x, f + 3.56, 1.05, '#ffe3ae', 0.09, 1.3); });
      k.box('#c4161d', 1.05, 1.65, 0.3, -4.45, f + 0.1, 0.2); k.box('#1b1b1b', 0.82, 1.2, 0.03, -4.45, f + 0.2, 0.36); for (const x of [-4.7, -4.45, -4.2]) k.cyl('#e0252c', 0.09, 0.09, 0.45, x, f + 0.24, 0.42); for (const x of [-4.65, -4.25]) k.put(ring(0.16, 0.05), '#efe9dd', x, f + 1.15, 0.4); k.box('#ffd24a', 0.7, 0.1, 0.02, -4.45, f + 1.58, 0.36); k.cyl('#c4161d', 0.06, 0.06, 1.7, -4.05, f + 1.75, 0.12);
      k.at(0, f, 0, 0, () => {
        const set = () => { k.table('#2a1c15', '#1f1510', 1.5, 0.75); for (const x of [-0.38, 0.38]) for (const z of [-0.65, 0.65]) k.at(x, 0, z, 0, () => k.stool('#241811', 0.4)); k.bowl(-0.3, 0.75, 0.1); k.bowl(0.35, 0.75, -0.08); k.cyl('#b83a2d', 0.03, 0.035, 0.16, 0, 0.75, 0, {}, 8); };
        for (const [x, z] of [[-2.4, -1.5], [2.35, -1.7]]) k.at(x, 0, z, 0, set);
        k.guess(() => { for (const [x, z] of [[-2.4, -3.5], [2.35, -3.7]]) k.at(x, 0, z, 0, set); });
        k.top(() => { for (const [x, y, z, r] of [[-1.6, 2.2, -1.4, 0.2], [-1.3, 2.0, -2.1, 0.17], [-1.5, 1.95, -2.8, 0.18], [-1.1, 2.3, -3.4, 0.2], [-0.4, 2.35, -1.6, 0.24], [-0.6, 2.05, -2.6, 0.18], [1.0, 2.05, -1.7, 0.2], [1.5, 2.0, -2.4, 0.18], [2.2, 2.15, -1.9, 0.22]]) { k.cord(x, y + r * 2, 3.3, z); k.lantern('#f2bd68', r, r * 2.1, x, y, z, '#8a5f2c'); } });
        // A small tiled roof over the serving hatch at the back, and one over the lattice on the left wall.
        const eave = (x, z, l, ry) => k.at(x, 2.12, z, ry, () => { k.panel('roof', '#a84f33', '#74301e', l, 0.85, 0, 0.27, 0.36, { rx: -0.95 }, 1); k.box('#33211a', l, 0.09, 0.09, 0, 0, 0.62); for (const s of [-1, 0, 1]) k.box('#33211a', 0.08, 0.08, 0.6, s * (l / 2 - 0.15), 0, 0.33, { rx: -0.5 }); });
        eave(0.5, -d + 0.5, 3.8, 0); eave(-3.68, -2.4, 2.6, Math.PI / 2);
        for (const x of [-1.2, 2.2]) k.box('#33211a', 0.13, 2.2, 0.13, x, 0, -d + 0.95);
        for (let i = 0; i < 9; i++) k.box('#33211a', 0.04, 1.7, 0.05, -3.64, 0.55, -1.4 - i * 0.24); for (const y of [0.55, 1.35, 2.2]) k.box('#33211a', 0.05, 0.05, 2, -3.63, y, -2.36);
        k.guess(() => { k.at(0.5, 0, -d + 0.75, 0, () => k.counter('#33211a', '#1f1510', 3.2, 1.05, 0.6)); k.box('#fbf5e8', 3, 1, 0.02, 0.5, 1.1, -d + 0.02); for (const x of [-0.5, 0.5, 1.5]) k.cyl('#b9bec2', 0.24, 0.24, 0.36, x, 1.05, -d + 0.7); });
        k.at(3.2, 0, -0.9, 0, () => { k.box('#c4161d', 0.8, 0.95, 0.5, 0, 0, 0); k.box('#1f1510', 0.86, 0.05, 0.56, 0, 0.95, 0); k.block(0.6); });
        k.light(-1.4, 2.6, -2.2, WARM, 16); k.light(1.6, 2.6, -2.6, WARM, 14); k.light(0.5, 2.5, -5.6, WARM, 12); k.light(0, 3, 1.4, WARM, 12);
      });
    },
  },
  {
    id: 'pho-minh', place: 'ov-a36aec98-b13e', name: 'Phở Minh', where: 'Tòa S1.01', night: false, frame: { w: 7.4, h: 5, y: 2 }, room: { w: 6, d: 7 },
    source: ['camnangvinhomes.com', 'https://camnangvinhomes.com/pho-minh-s101.html'],
    seen: 'Biển xanh lá chữ vàng kem, mặt kính ba khoang, tay nắm inox dài, bàn xếp trắng với ghế trắng và xanh nõn, tranh xanh trên tường, bụi cây trước quán.',
    guessed: 'Quầy, bếp, vách sau, trần, số bàn và chiều sâu phòng.',
    build(k) {
      const f = 0.3, w = 6, d = 6.5;
      unit(k, { w, d, h: 3.1, f, wall: '#efe8da', inside: '#f3efe6', floor: ['tile', '#cfcac0', '#b1aba0'], tower: '#efe8da' });
      k.box('#6d6a66', 7.4, f, 2.1, 0, 0, 1.05); k.box('#4a4846', 7.4, 0.04, 0.12, 0, f - 0.02, 2.06); k.floor('brick', '#b9b2a6', '#958d80', 12, 5.4, 0, 0.004, 4.6, 1.2); k.walk(-3.4, 0.35, 3.4, 1.9, f); k.walk(-1.1, 1.9, 1.1, 6.6, 0);
      k.glazing([-3, -1.1, 1.1, 3], 2.5, '#1d2021', 1, f);
      k.top(() => { k.box('#17684f', 6.12, 0.84, 0.14, 0, f + 2.5, 0.08); k.text([{ t: 'PHỞ MINH', s: 0.42, c: '#f4e2ae', x: 0.35, y: -0.03, f: TALL }, { t: 'S101.01S09 · Vinhomes Ocean Park', s: 0.1, c: '#e7efe6', x: -1.95, y: 0.31, f: BODY }, { t: 'Ngon từ tâm · Dành cho bạn', s: 0.1, c: '#e7efe6', x: 2.1, y: 0.31, f: BODY }], 6.1, 0.82, 0, f + 2.92, 0.16, { bg: '#17684f', draw: g => { g.fillStyle = '#f4e2ae'; g.beginPath(); g.arc(-0.78, -0.02, 0.19, 0, 7); g.fill(); g.strokeStyle = '#17684f'; g.lineWidth = 0.022; g.beginPath(); g.arc(-0.78, 0, 0.09, 0, Math.PI); g.closePath(); g.stroke(); } });
        k.box('#4b4f52', 7.2, 0.32, 1.6, 0, f + 3.42, 0.75); for (const x of [-1.6, 1.6]) k.bulb(x, f + 3.4, 0.9, '#fff1d0', 0.08, 1); });
      k.box(DARK, 0.4, 0.04, 0.04, 3.3, f + 2.2, 0.2); k.at(3.65, f + 2.1, 0.4, 0.35, () => { k.box('#123f31', 0.75, 0.7, 0.12, 0, -0.35, 0); k.text([{ t: 'PHỞ', s: 0.2, c: '#f4e2ae', y: -0.12, f: TALL }, { t: 'MINH', s: 0.2, c: '#f4e2ae', y: 0.12, f: TALL }], 0.7, 0.65, 0, 0, 0.065, { bg: '#17684f' }); });
      const low = c => () => { k.stool(c, 0.38, 0.44); k.box(c, 0.38, 0.13, 0.04, 0, 0.56, -0.15); for (const x of [-0.17, 0.17]) k.box(c, 0.035, 0.16, 0.035, x, 0.44, -0.15); };
      const LIME = '#58c435', WHITE = '#f6f7f5';
      k.at(2.35, f, 1.05, 0, () => { k.box(WHITE, 1.15, 0.04, 0.8, 0, 0.71, 0); for (const z of [-0.3, 0.3]) for (const s of [-1, 1]) k.box('#d6d9da', 0.95, 0.03, 0.03, 0, 0.35, z, { rz: s * 0.78 }); k.shade(2, 1.6); k.block(0.85); for (const [x, z, c] of [[-0.3, 0.72, LIME], [0.3, 0.72, WHITE], [-0.3, -0.62, WHITE], [0.3, -0.62, LIME]]) k.at(x, 0, z, z > 0 ? Math.PI : 0, low(c)); k.bowl(-0.25, 0.75, 0.15); k.bowl(0.28, 0.75, -0.12); });
      k.at(-2.5, f, 0.7, 0.3, low(LIME));
      for (const [x, z, bw] of [[-3.4, 2.7, 3.4], [3.2, 2.8, 3], [4.3, 1.2, 1.6], [-4.4, 1.2, 1.8]]) k.at(x, 0, z, 0, () => { k.box('#5b5550', bw, 0.22, 0.7, 0, 0, 0); k.bush(bw, 0.75, 0.9, '#5f9a3e', '#8fbd4f'); });
      for (const x of [-1.5, 1.5]) { k.cyl('#26282a', 0.07, 0.07, 0.75, x, 0, 3.3); k.cyl('#fff3cf', 0.07, 0.07, 0.12, x, 0.62, 3.3, { m: 'glow' }); }
      k.at(0, f, 0, 0, () => {
        const chair = c => () => k.chair(c, '#e4e6e6', c), set = () => { k.table('#e3c79a', '#e4e6e6', 1.3, 0.7); for (const x of [-0.33, 0.33]) for (const s of [-1, 1]) k.at(x, 0, s * 0.62, s > 0 ? Math.PI : 0, chair((x > 0) === (s > 0) ? WHITE : '#8cc7a1')); k.bowl(-0.3, 0.75, 0.1); k.bowl(0.3, 0.75, -0.1); k.cyl('#17684f', 0.045, 0.045, 0.14, 0, 0.75, 0, {}, 8); };
        for (const [x, z] of [[-1.8, -1.5], [1.75, -1.6]]) k.at(x, 0, z, 0, set);
        k.guess(() => { for (const [x, z] of [[-1.8, -3.5], [1.75, -3.6]]) k.at(x, 0, z, 0, set); });
        k.at(2.97, 1.65, -2.1, -Math.PI / 2, () => { k.box('#a5794a', 1.5, 1.6, 0.05, 0, -0.8, 0); k.text([], 1.36, 1.46, 0, 0, 0.03, { bg: '#4d8a43', draw: g => { for (const [c, x, y, r] of [['#7fb24c', -0.4, -0.45, 0.42], ['#2f6d3d', 0.45, -0.5, 0.4], ['#a5c764', 0.35, 0.5, 0.45], ['#356f45', -0.5, 0.45, 0.36]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#3fa99a'; g.lineWidth = 0.2; g.beginPath(); g.moveTo(-0.7, 0.3); g.bezierCurveTo(-0.1, -0.5, 0.1, 0.7, 0.7, -0.2); g.stroke(); } }); });
        k.guess(() => { k.at(-0.6, 0, -d + 1.1, 0, () => k.counter('#17684f', '#e3c79a', 3.4)); k.at(1.2, 0, -d + 1.1, 0, () => { k.box('#cfd8d8', 0.5, 0.35, 0.4, -1.1, 1, 0); }); k.text([{ t: 'PHỞ MINH', s: 0.36, c: '#17684f', f: TALL }], 2.4, 0.5, -0.6, 2.45, -d + 0.02); k.at(2.4, 0, -d + 0.45, 0, () => { k.plant(1.4, '#efe8da'); k.block(0.4); }); k.top(() => { for (const x of [-1.8, 1.75]) for (const z of [-1.5, -3.5]) { k.cord(x, 2.3, 3.1, z); k.cyl('#17684f', 0.05, 0.22, 0.18, x, 2.15, z); k.bulb(x, 2.13, z, '#fff0cc', 0.07, 1); } }); });
        k.light(-1.8, 2.3, -2.4, '#fff0d2', 14); k.light(1.8, 2.3, -2.6, '#fff0d2', 14); k.light(0, 2.5, -5, '#fff0d2', 12); k.light(0, 2.9, 1.3, '#fff0d2', 10);
      });
    },
  },
  {
    id: 'minori', place: 'osm-n11372720513', name: 'Minori', where: 'San Hô 06-132', night: true, frame: { w: 9.4, h: 6.2, y: 2.5 }, room: { w: 9.4, d: 8 },
    source: ['nhahangminori.vn', 'https://nhahangminori.vn/nha-hang-nhat-ban-tai-ocean-park.html'],
    seen: 'Cửa gỗ đỏ nhiều lớp khung, biển gỗ hình đám mây, hai chòi tròn mái ngói sẫm, đèn lồng giấy, vách gỗ đỏ, nhà trắng phía trên, kệ sáng đèn sau cửa.',
    guessed: 'Gần như toàn bộ bên trong: quầy sushi, bàn, vách, sàn. Ảnh chỉ thấy kệ sáng đèn sau cửa.',
    build(k) {
      const d = 7, w = 9, RED = '#b3201c', ROSE = '#8a3a20';
      villa(k, { w: 11, h: 7.4, hole: [{ x: 0, y: 0, w: 2, h: 2.65 }, { x: -3.25, y: 0.75, w: 2.6, h: 1.9 }, { x: 3.25, y: 0.75, w: 2.6, h: 1.9 }] });
      k.top(() => { for (const x of [-4.2, -1.4, 1.4, 4.2]) k.window(x, 4.35, -0.02, 1.7, 1.9, false); });
      room(k, w, d, 3.2, '#ead9ba', ['plank', '#a87443', '#7d5230']);
      k.floor('tile', '#c9bfb0', '#a89d8d', 14, 9, 0, 0.002, 4.4, 2); k.box('#c9251f', 2, 0.02, 5, 0, 0.004, 3.6); k.walk(-0.75, -0.3, 0.75, 7, 0.02); k.walk(-4.1, -d + 0.5, 4.1, -0.5, 0.02); k.door = [0, 0.2];
      // Red door frames, each a little smaller and further back.
      for (let i = 0; i < 5; i++) { const x = 1.62 - i * 0.13, h = 3.35 - i * 0.13, z = 0.95 - i * 0.19; for (const s of [-1, 1]) k.box(i % 2 ? '#951a17' : RED, 0.13, h, 0.19, s * x, 0, z); k.top(() => k.box(i % 2 ? '#951a17' : RED, x * 2 + (i ? 0 : 0.5), 0.14, 0.19, 0, h, z)); }
      k.top(() => { const s = cloud(); k.shape(s, 0.07, '#8f5a2c', 0, 2.75, 1.08); k.text([{ t: 'NHÀ HÀNG NHẬT BẢN', s: 0.15, c: '#fff6df', y: -0.26, f: BODY }, { t: 'minori', s: 0.42, c: '#f3c44e', y: 0.02, f: ROUND }, { t: 'San Hô 06-132 Vinhomes Ocean Park', s: 0.095, c: '#fff6df', y: 0.31, f: BODY }], 2.2, 0.85, 0, 2.77, 1.16); });
      for (const s of [-1, 1]) k.at(s * 3.45, 0, 0.1, 0, () => {
        k.skirt('stone', '#a79c8a', '#d3c8b4', 1.72, 1.72, 0.55, 0, 0, 0, -Math.PI / 2, Math.PI); k.skirt('slat', '#9a4526', '#5d2614', 1.68, 1.68, 0.5, 0, 0.55, 0, -Math.PI / 2, Math.PI);
        for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; k.cyl(ROSE, 0.075, 0.075, 1.75, Math.sin(a) * 1.68, 1.05, Math.cos(a) * 1.68, {}, 8); }
        k.skirt('slat', '#a34a2a', '#4a1d10', 1.66, 1.66, 0.42, 0, 2.38, 0, -Math.PI / 2, Math.PI, 0.7);
        k.top(() => { k.skirt('roof', '#4c4a49', '#262424', 1.2, 2.25, 0.62, 0, 2.78, 0, -Math.PI / 2, Math.PI); for (let i = 0; i <= 22; i++) { const a = -Math.PI / 2 + i * Math.PI / 22; k.ball('#383635', 0.085, Math.sin(a) * 2.25, 2.78, Math.cos(a) * 2.25); } k.cyl('#4c4a49', 1.2, 1.2, 0.05, 0, 3.4, 0, { sz: 1 }); for (const a of [-0.9, 0.35]) { const x = Math.sin(a * s) * 1.98, z = Math.cos(a * s) * 1.98; k.cord(x, 2.62, 2.85, z); k.lantern('#ffd98c', 0.15, 0.52, x, 2.12, z); } });
        k.cyl('#7b4a2a', 1.6, 1.6, 0.03, 0, 0.5, 0, { sz: 0.95 }); k.guess(() => k.at(0, 0.5, 0.55, 0, () => { k.round('#8a5a34', '#5d3a20', 0.42, 0.62); }));
        k.top(() => { k.cord(0, 2.35, 2.9, 0.7); k.lantern('#ffe6b0', 0.2, 0.42, 0, 1.95, 0.7, '#2a1a12'); });
        for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; k.at(Math.sin(a) * 2.1, 0, Math.cos(a) * 2.1, a, () => k.bush(0.8, 0.42, 0.5, '#4d8a43', i % 2 ? '#8b7fc4' : '#7fae52')); }
      });
      k.at(-1.6, 0, 2.6, 0.3, () => { k.cyl(DARK, 0.22, 0.25, 0.03, 0, 0, 0); k.cyl(DARK, 0.03, 0.03, 1.05, 0, 0, 0); k.box('#1d1d1f', 0.75, 0.03, 0.5, 0, 1.05, 0, { rx: 0.6 }); k.text([{ t: 'Thực đơn', s: 0.11, c: '#f3c44e', f: BODY }], 0.7, 0.46, 0, 1.085, 0.01, { rx: 0.6 - Math.PI / 2 }); k.shade(0.8); });
      k.guess(() => {
        k.at(1.7, 0, -d + 1.9, 0, () => { k.counter('#7b4a2a', '#c99a5e', 4.6, 1.05, 0.7); for (let i = 0; i < 4; i++) { k.cyl('#2c2320', 0.19, 0.19, 0.05, -1.7 + i * 1.1, 0.68, 0.85); k.cyl('#2c2320', 0.03, 0.03, 0.68, -1.7 + i * 1.1, 0, 0.85); } for (let i = 0; i < 4; i++) k.at(-1.6 + i * 1.05, 1.05, 0.1, 0, () => { k.box('#26201d', 0.42, 0.03, 0.2, 0, 0, 0); for (const [x, c] of [[-0.12, '#f08a4b'], [0, '#d94a3a'], [0.12, '#f3b27a']]) { k.box('#fffaf0', 0.08, 0.05, 0.13, x, 0.03, 0); k.box(c, 0.085, 0.025, 0.14, x, 0.08, 0); } }); });
        for (const [x, z] of [[-3, -1.8], [-3, -4], [2.9, -1.9]]) k.at(x, 0, z, 0, () => { k.table('#8a5a34', '#4b2c19', 1.3, 0.8); for (const s of [-1, 1]) for (const q of [-0.32, 0.32]) k.at(q, 0, s * 0.68, s > 0 ? Math.PI : 0, () => k.chair('#7d1f1b', '#4b2c19')); k.box('#26201d', 0.36, 0.03, 0.2, 0.25, 0.75, 0); });
        for (let i = 0; i < 13; i++) k.box('#5d3a20', 0.05, 3.1, 0.06, -4.42, 0, -1 - i * 0.42); k.text([{ t: 'みのり', s: 0.75, c: '#b3201c', f: BRUSH }], 2.4, 1, -2.9, 1.9, -d + 0.02);
        k.top(() => { for (const x of [-3, 0.2, 2.9]) for (const z of [-1.9, -4]) { k.cord(x, 2.5, 3.2, z); k.lantern('#ffe0a0', 0.22, 0.44, x, 2.06, z, '#2a1a12'); } });
      });
      k.at(1.7, 0.95, -d + 0.25, 0, () => { k.shelf(3.6, 1.7, 4, '#7b4a2a'); k.box('#ffd98c', 3.5, 0.03, 0.02, 0, 1.66, 0.1, { m: 'glow' }); });
      k.light(0, 2.5, -1.6, WARM, 13); k.light(1.8, 2.3, -5.2, WARM, 16); k.light(-3, 2.3, -3, WARM, 12); k.light(0, 2.6, 2.4, WARM, 16, 12);
    },
  },
  {
    id: 'gio-bien', place: 'osm-n11372720516', name: 'Vựa Hải Sản Gió Biển', where: 'San Hô, căn SH06', night: true, frame: { w: 10.4, h: 9.6, y: 4.3 }, room: { w: 10, d: 9 },
    source: ['camnangvinhomes.com', 'https://camnangvinhomes.com/vua-hai-san-gio-bien-sh06.html'],
    seen: 'Biệt thự trắng mái nhọn, biển xanh chữ vàng, chữ đèn “Vựa Hải Sản” trên ban công, cửa vòm kính, bể cá xếp tầng hai bên, giàn mái đen, bàn tròn và đèn chùm sau cửa.',
    guessed: 'Bên trong ngoài phần nhìn qua cửa vòm: vách, quầy, các bàn còn lại, chiều sâu phòng.',
    build(k) {
      const d = 7.5, w = 7.6, WALL = '#eeeae1';
      villa(k, { w: 9, h: 9.6, d: 1.8, color: WALL, hole: [{ x: 0, y: 0, w: 1.9, h: 2.95, arch: true }, { x: -3.1, y: 0.7, w: 1.6, h: 1.9 }, { x: 3.1, y: 0.7, w: 1.6, h: 1.9 }] });
      room(k, w, d, 3.4, '#e9e5dc', ['tile', '#d5d0c6', '#b5afa3']);
      k.floor('tile', '#8f8c86', '#716e69', 13, 9, 0, 0.002, 4.5, 2.4); k.box('#a5a19a', 9, 0.12, 2.6, 0, -0.1, 1.3); k.walk(-1.1, -0.35, 1.1, 7, 0.02); k.walk(-3.4, -d + 0.5, 3.4, -0.6, 0.02); k.walk(-4.6, 3.4, 4.6, 7, 0.02); k.door = [0, 0.9];
      // Porch with its arch, then two floors and the gable.
      k.wall('#f7f4ec', 3.4, 3.7, 0.4, 0, 0, 0.95, [{ x: 0, y: 0, w: 2.1, h: 3, arch: true }]); for (const s of [-1, 1]) { k.box('#f7f4ec', 0.55, 3.7, 1, s * 1.45, 0, 0.45); k.box('#dcd6c8', 0.7, 0.55, 1.25, s * 1.45, 0, 0.75); }
      k.top(() => {
        k.box('#f7f4ec', 3.3, 6, 0.7, 0, 3.7, 0.25); k.gable('#f7f4ec', '#5b5d63', 0, 9.6, 0.62, 3.7, 1.9, 2.6); k.box('#5b5d63', 9.2, 0.2, 2.1, 0, 9.55, -0.9);
        k.window(0, 4.5, 0.6, 1.5, 1.6); k.window(0, 7.75, 0.6, 1.15, 2.4, true); for (const x of [-3.1, 3.1]) { k.window(x, 4.35, 0, 1.4, 2); k.window(x, 7.3, 0, 1.4, 1.7); }
        k.at(0, 0, 0.55, 0, () => balcony(k, 0, 3.75, 3.3));
        k.text([{ t: 'VỰA HẢI SẢN', s: 0.62, c: '#fff6e2', f: SANS, halo: '#ffb45e' }], 3.3, 0.9, 0, 4.42, 1.5, { lit: true });
        k.box('#173f86', 3.3, 0.98, 0.12, 0, 6.5, 0.72); k.text([{ t: 'VỰA HẢI SẢN GIÓ BIỂN', s: 0.32, c: '#f6c94a', y: -0.17, x: 0.1, f: BRUSH, max: 2.95 }, { t: 'HẢI SẢN CHO MỌI NHÀ', s: 0.19, c: '#f3f6fb', y: 0.17, f: SANS }, { t: 'SH06 - 118', s: 0.1, c: '#f3f6fb', y: 0.36, f: BODY }], 3.2, 0.9, 0, 6.99, 0.79, { bg: '#1f55ae', lit: true });
        for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) k.box('#212326', 0.05, 0.07, 3, s * (1.8 + i * 0.5), 3.25, 1.55); for (const z of [0.2, 1.6, 3]) k.box('#212326', 3.2, 0.09, 0.07, s * 3.3, 3.32, z); k.box('#aab4b8', 3.2, 0.02, 3, s * 3.3, 3.42, 1.55, { m: 'glass' }); for (const x of [2.4, 3.3, 4.2]) k.bulb(s * x, 3.16, 2.2, '#ffffff', 0.06, 0.8); }
      });
      for (const s of [-1, 1]) for (const x of [4.85]) k.box('#212326', 0.08, 3.3, 0.08, s * x, 0, 3);
      // Fish tanks, three steps on each side.
      for (const s of [-1, 1]) k.at(s * 3.3, 0, 1.55, 0, () => {
        k.box('#8f979b', 2.7, 0.62, 1.7, 0, 0, 0); k.shade(3.6, 2.6); for (const x of [-0.9, 0, 0.9]) k.block(1);
        for (let j = 0; j < 3; j++) { const z = 0.52 - j * 0.52, y = 0.62 + j * 0.52; if (j) k.box('#7c858a', 2.7, j * 0.52, 0.5, 0, 0.62, z);
          for (const x of [-0.9, 0, 0.9]) { k.box('#37b5e6', 0.84, 0.36, 0.44, x, y + 0.03, z, { m: 'water' }); k.box('#dff3fa', 0.88, 0.48, 0.48, x, y, z, { m: 'glass' }); k.box('#eaf6fb', 0.88, 0.025, 0.025, x, y + 0.47, z + 0.23); for (let i = 0; i < 3; i++) k.ball(['#d8643e', '#c7cfd4', '#e59a4a'][(i + j) % 3], 0.05, x - 0.24 + i * 0.22, y + 0.1 + (i * 5 % 3) * 0.07, z + 0.06, { sx: 1.8, sz: 0.6, ry: i }); } }
      });
      k.at(-4.9, 0, 3.6, 0, () => { k.cyl('#26282a', 0.05, 0.08, 3.1, 0, 0, 0); for (const s of [-1, 1]) { k.box('#26282a', 0.5, 0.05, 0.05, s * 0.25, 2.95, 0); k.bulb(s * 0.5, 2.8, 0, '#ffd08a', 0.17, 2); } });
      const dining = () => { k.round('#51361f', '#2b2523', 0.62); k.setting(5, 0.95, () => k.chair('#4c4a49', '#2b2523')); for (let i = 0; i < 4; i++) k.cyl('#fbfaf6', 0.12, 0.12, 0.015, Math.sin(i * 1.57) * 0.4, 0.75, Math.cos(i * 1.57) * 0.4); };
      k.at(0.3, 0, -3.3, 0, dining);
      k.top(() => { k.cord(0, 2.9, 3.4, -1.5); k.put(ring(0.34, 0.03), '#d9a441', 0, 2.72, -1.5, { rx: Math.PI / 2 }); for (let i = 0; i < 8; i++) k.bulb(Math.cos(i * 0.785) * 0.34, 2.78, -1.5 + Math.sin(i * 0.785) * 0.34, '#ffdf9a', 0.045, 0.4); });
      k.guess(() => { for (const [x, z] of [[-2.4, -1.9], [2.6, -5.6], [-2.5, -5.2]]) k.at(x, 0, z, x, dining); k.at(2.7, 0, -1.6, -Math.PI / 2, () => k.counter('#173f86', '#d8d2c4', 1.8)); k.box('#c9c4b8', 7.6, 0.9, 0.06, 0, 0, -d + 0.03); k.at(0, 1.5, -d + 0.03, 0, () => { for (let i = 0; i < 5; i++) k.box(i % 2 ? '#2f6fb7' : '#6cb4dc', 1.1, 0.75, 0.03, -2.6 + i * 1.3, 0, 0); }); });
      k.light(0, 2.4, -1.7, WARM, 14); k.light(1.8, 2.7, -4.6, '#ffe7c4', 13); k.light(-2, 2.7, -4.2, '#ffe7c4', 13); k.light(0, 3, 3, '#ffe7c4', 20, 14);
    },
  },
  {
    id: 'chao-quan', place: 'osm-n11372720517', name: 'Chao Quán', where: 'San Hô, căn SH11', night: true, frame: { w: 11.6, h: 9.4, y: 3.9 }, room: { w: 10, d: 9 },
    source: ['camnangvinhomes.com', 'https://camnangvinhomes.com/chao-quan-sh11.html'],
    seen: 'Biệt thự góc màu kem, cửa vòm, biển vàng, giàn mái che với dây đèn, bàn ghế đen ngoài sân, cửa chớp xanh, cổng mái ngói (cổng và cây cọ chỉ thấy trong ảnh phối cảnh thiết kế).',
    guessed: 'Toàn bộ bên trong, vì không có ảnh. Số bàn ngoài sân cũng chỉ là phỏng theo.',
    build(k) {
      const d = 7.5, w = 7.4, CREAM = '#f0e6d2';
      villa(k, { w: 8.4, h: 9.2, d: 1.8, color: CREAM, hole: [{ x: 0, y: 0, w: 1.8, h: 2.8, arch: true }, { x: -2.8, y: 0.6, w: 1.5, h: 2.2, arch: true }, { x: 2.8, y: 0.6, w: 1.5, h: 2.2, arch: true }] });
      for (const s of [-1, 1]) for (const q of [-1, 1]) k.box('#79a53a', 0.38, 1.6, 0.06, s * 2.8 + q * 0.98, 0.7, 0.03);
      room(k, w, d, 3.4, '#e6cfa6', ['tile', '#b98a64', '#8f6545']);
      k.floor('brick', '#a29a8f', '#7f776d', 15, 10, 0, 0.002, 5, 1.4); k.walk(-0.7, -0.4, 0.7, 1.6, 0.02); k.walk(-5, 0.9, 5, 6.6, 0.02); k.walk(-3.2, -d + 0.5, 3.2, -0.6, 0.02); k.door = [0, 0.2];
      k.top(() => {
        for (const s of [-1, 1]) { k.at(0, 0, 0.02, 0, () => { k.window(s * 2.8, 7, 0, 1.2, 1.9, true); k.window(s * 2.8, 4.7, 0, 1.1, 1.2); balcony(k, s * 2.8, 3.8, 2.1); balcony(k, s * 2.8, 6.75, 2.1); }); k.gable(CREAM, '#565a63', s * 2.8, 9.2, 0.15, 2.6, 1.3, 2); for (const x of [-0.7, 0.7]) for (const y of [4.02, 6.97]) k.at(s * 2.8 + x, y, 0.5, 0, () => k.plant(0.9, '#8b5a3c')); }
        k.box('#565a63', 8.6, 0.2, 2, 0, 9.15, -0.85); k.window(0, 7.4, 0, 1.5, 1.6); for (const x of [-1.15, 1.15]) for (const y of [5.4, 8.2]) { k.box(DARK, 0.12, 0.25, 0.12, x, y, 0.06); k.bulb(x, y + 0.3, 0.12, WARM, 0.05, 1.3); }
        k.box('#4a2c15', 3.1, 1.15, 0.1, 0, 5.15, 0.05); k.text([{ t: 'CHAO QUÁN', s: 0.62, c: '#ffd34f', f: ROUND, halo: '#ff9b2e' }], 3, 1.05, 0, 5.73, 0.12, { bg: '#3a210f', lit: true });
        // Roof frame over the left side of the yard, hung with lights.
        for (let i = 0; i < 8; i++) k.box('#26282a', 0.05, 0.07, 4.2, -5.6 + i * 0.62, 3.15, 2.5); for (const z of [0.5, 2.5, 4.5]) k.box('#26282a', 4.5, 0.08, 0.06, -3.45, 3.23, z); k.box('#aab4b8', 4.5, 0.02, 4.2, -3.45, 3.32, 2.5, { m: 'glass' });
        for (const z of [0.9, 1.9, 2.9, 3.9]) k.string([-5.6, 3.1, z], [-1.3, 3.1, z], 7, 0.18); k.string([-1.3, 3.1, 4.5], [5.4, 3, 4.9], 11, 0.4); k.string([-1.3, 3.1, 0.6], [5.4, 3, 4.9], 11, 0.5); k.string([1.2, 3.3, 0.1], [5.4, 3, 2.2], 7, 0.35);
      });
      for (const [x, z] of [[-5.6, 4.5], [-1.3, 4.5], [5.4, 4.9], [5.4, 2.2]]) k.box('#26282a', 0.08, 3.2, 0.08, x, 0, z);
      const set = n => () => { k.table('#2b2826', '#1d1b1a', 1.25, 0.75); for (const s of [-1, 1]) for (const q of n > 2 ? [-0.32, 0.32] : [0]) k.at(q, 0, s * 0.7, s > 0 ? Math.PI : 0, () => k.chair('#23211f', '#1a1918')); for (const [x, z, c] of [[-0.35, 0.1, '#d99a2b'], [0.3, -0.12, '#d99a2b'], [0.1, 0.18, '#d99a2b']]) k.cyl(c, 0.04, 0.035, 0.13, x, 0.75, z, {}, 8); k.cyl('#fbfaf6', 0.13, 0.1, 0.03, -0.05, 0.75, -0.12); };
      for (const [x, z, r] of [[-4.5, 1.6, 0], [-2.7, 1.7, 0.1], [-4.5, 3.6, 0], [-2.6, 3.7, -0.1], [2.5, 1.7, 0], [4.3, 1.9, 0.15], [2.4, 3.8, -0.1], [4.4, 4, 0.1]]) k.at(x, 0, z, r, set(4));
      k.at(0, 0, 6.3, 0, () => { for (const s of [-1, 1]) { k.box('#b0694a', 0.42, 2.4, 0.42, s * 1.15, 0, 0); for (let i = 0; i < 6; i++) k.box('#ffd98c', 0.12, 0.12, 0.02, s * 1.15, 0.35 + i * 0.33, 0.215, { m: 'glow' }); } k.top(() => { k.box('#5b3420', 2.9, 0.16, 0.5, 0, 2.4, 0); for (const s of [-1, 1]) k.panel('roof', '#a84f33', '#74301e', 3.2, 0.95, 0, 2.95, s * 0.36, { rx: s * -0.95 }, 1); k.text([{ t: 'CHAO QUÁN', s: 0.17, c: '#ffd34f', f: ROUND }], 1.6, 0.2, 0, 2.48, 0.26, { bg: '#5b3420', lit: true }); }); });
      for (const s of [-1, 1]) { k.at(s * 3.7, 0, 5.9, 0, () => { k.box('#7a6d5f', 3.6, 0.3, 0.55, 0, 0, 0); k.bush(3.5, 0.95, 0.75); }); k.at(s * 1.35, 0, 0.75, 0, () => { k.palm(1.9); }); }
      k.guess(() => { for (const [x, z] of [[-2.2, -2], [2.2, -2.1], [-2.2, -4.4], [2.2, -4.5]]) k.at(x, 0, z, 0, () => { k.table('#8a5a34', '#4b2c19', 1.4, 0.8); for (const s of [-1, 1]) for (const q of [-0.35, 0.35]) k.at(q, 0, s * 0.7, 0, () => k.stool('#6b4128')); k.cyl('#fbfaf6', 0.16, 0.12, 0.04, 0, 0.75, 0); }); k.at(0, 0, -d + 1.2, 0, () => k.counter('#8b3a24', '#5b3420', 3.6, 1.1)); k.at(0, 1.15, -d + 0.2, 0, () => k.shelf(3.6, 1.5, 3, WOOD, ['#d99a2b', '#3d6b3a', '#b7483a', '#efe6d4'])); k.top(() => { for (const x of [-2.2, 0, 2.2]) for (const z of [-2, -4.4]) { k.cord(x, 2.5, 3.4, z); k.lantern('#ffcf7a', 0.2, 0.4, x, 2.1, z, '#8b3a24'); } }); });
      k.light(-2, 2.5, -3, WARM, 14); k.light(2, 2.5, -3.4, WARM, 14); k.light(-3.4, 2.8, 2.6, WARM, 20, 12); k.light(3, 3, 3.2, WARM, 20, 12);
    },
  },
  {
    id: 'chop-coffee', place: 'ov-82eeccea-fe16', name: 'Chớp Coffee & Tea', where: 'Sao Biển 1, SP01-37', night: false, frame: { w: 6.6, h: 4.6, y: 1.8 }, room: { w: 6, d: 4 },
    source: ['queolua.vn', 'https://queolua.vn/dia-diem/chop-coffee-tea'],
    seen: 'Quầy bằng thùng container trắng, chữ “chớp” cam và “coffee & tea” vàng trên nóc, cửa sổ bán hàng khung gỗ với mái lật, chậu cây trên quầy, ô trắng, hoa giấy trước quán.',
    guessed: 'Bên trong quầy, cửa vào bên hông, bàn ghế ngoài trời và kích thước. Ảnh khá nhỏ nên chữ phụ có thể sai.',
    build(k) {
      const L = 5, D = 2.4, H = 2.6, W = '#eceae4', y0 = 0.15;
      k.floor('tile', '#c2bbb0', '#a29a8e', 13, 10, 0, 0.002, 1.6, 1.6); k.box('#7b7f82', L, y0, D, 0, 0, -D / 2);
      // Corrugated walls: front with the serving hatch, and a doorway in the right side.
      const ribs = (len, h, y, step = 0.16) => { for (let i = 0; i < Math.floor(len / step); i++) k.box(i % 2 ? '#d5d2ca' : W, step, h, i % 2 ? 0.05 : 0.09, -len / 2 + step * (i + 0.5), y, 0); };
      k.at(0, y0, 0, 0, () => { k.at(0, 0, 0, 0, () => ribs(L, 0.95, 0)); k.at(-2.2, 0, 0, 0, () => ribs(0.64, 1.35, 0.95)); k.at(1.95, 0, 0, 0, () => ribs(1.12, 1.35, 0.95)); });
      k.box(W, L + 0.06, 0.32, 0.14, 0, y0 + 2.28, 0); k.at(0, y0, -D, 0, () => k.guess(() => ribs(L, H, 0))); k.at(-L / 2, y0, -D / 2, Math.PI / 2, () => ribs(D, H, 0));
      k.at(L / 2, y0, -0.35, Math.PI / 2, () => ribs(0.7, H, 0)); k.guess(() => { k.at(L / 2, y0, -2.05, Math.PI / 2, () => ribs(0.7, H, 0)); k.box(W, 0.1, 0.5, 1, L / 2, y0 + 2.1, -1.2); k.at(L / 2 + 0.05, y0, -1.72, 0.25, () => k.box('#dcd9d1', 1, 2.05, 0.05, 0.5, 0, 0)); k.box('#8f8a82', 0.6, y0 / 2, 1, L / 2 + 0.35, 0, -1.2); });
      for (const x of [-1, 1]) for (const z of [0, -D]) k.box('#bdbab2', 0.14, H + 0.02, 0.14, x * L / 2, y0, z);
      k.top(() => { k.box('#dedbd3', L, 0.08, D, 0, y0 + H, -D / 2); });
      const [a, b] = [-1.86, 1.38], m = (a + b) / 2, hw = b - a; for (const x of [a, b]) k.box('#7a3d22', 0.09, 1.35, 0.16, x, y0 + 0.95, 0.02); for (const y of [0.93, 2.22]) k.box('#7a3d22', hw, 0.08, 0.16, m, y0 + y, 0.02); k.box('#7a3d22', 0.07, 1.3, 0.1, a + 0.9, y0 + 0.95, 0); k.box('#cfe3e6', 0.82, 1.2, 0.02, a + 0.47, y0 + 1, 0, { m: 'glass' }); k.box('#eceae4', hw + 0.2, 0.06, 0.45, m, y0 + 0.95, 0.24);
      k.top(() => { k.box('#e6e3db', hw + 0.3, 0.05, 1.15, m, y0 + 2.45, 0.62, { rx: -0.2 }); for (const s of [-1, 1]) k.box('#9a9c9c', 0.03, 1.1, 0.03, m + s * (hw / 2 + 0.05), y0 + 1.55, 0.5, { rx: 0.95 }); k.box('#f7f5ef', L, 0.4, 0.06, 0, y0 + 2.62, 0.1); k.text([{ t: 'SB01 - SP01 - 37 VHOP1', s: 0.17, c: '#3c4043', f: BODY }], L, 0.4, 0, y0 + 2.82, 0.135, { bg: '#f7f5ef' });
        for (const [q, z] of [[0.75, 0.1], [1, 0.14]]) k.text([{ t: 'chớp', s: 1.02, c: q < 1 ? '#a4521f' : '#ee8a4a', f: ROUND, x: -1.5, max: 1.9 }, { t: 'coffee & tea', s: 0.58, c: q < 1 ? '#a87a12' : '#f3bd2f', f: ROUND, x: 1.0, y: 0.1, max: 2.8 }], 5, 1.25, q < 1 ? 0.03 : 0, y0 + (q < 1 ? 3.42 : 3.45), z, { both: true });
        k.string([L / 2, 2.9, 0.1], [4.9, 3, 2.6], 7, 0.3); k.string([-L / 2, 2.9, 0.1], [-4.6, 2.9, 2.8], 7, 0.3); k.guess(() => { k.box('#26282a', 0.06, 3, 0.06, 4.9, 0, 2.6); k.box('#26282a', 0.06, 3, 0.06, -4.6, 0, 2.8); }); });
      k.at(L / 2 + 0.2, y0 + 1.6, -0.35, 0, () => k.box('#d3d6d6', 0.28, 0.5, 0.6, 0, 0, 0));
      for (const [x, s] of [[-1.4, 0.5], [0.15, 0.6], [1.1, 0.5]]) k.at(x, y0 + 1, 0.25, 0, () => k.plant(s, '#f3f1ea', '#4f8f45')); for (let i = 0; i < 5; i++) k.cyl('#fff', 0.05, 0.035, 0.12, -0.75 + i * 0.13, y0 + 1.01, 0.3, {}, 8);
      const flowers = n => { k.bush(n, 0.85, 0.9, '#5b8b3f', '#7fa84c'); for (let i = 0; i < n * 16; i++) k.put(blossom(0.055), i % 4 ? '#d6409a' : '#ef7fc0', (i * 0.618 % 1) * n - n / 2, 0.45 + (i * 0.37 % 1) * 0.6, ((i * 0.73 % 1) - 0.5) * 0.9); };
      k.at(-0.6, 0, 1.75, 0, () => flowers(2.6)); k.at(2.7, 0, 1.6, 0, () => flowers(1.4));
      k.at(-4, 0, 0.9, 0, () => { k.cyl('#f2f0ea', 0.03, 0.03, 2.5, 0, 0, 0); k.cyl('#8f8a82', 0.28, 0.3, 0.08, 0, 0, 0); k.top(() => k.put(cone(1.45, 0.5), '#f7f5ef', 0, 2.5, 0)); k.guess(() => { k.round('#f2f0ea', '#cfcac0', 0.42, 0.72); k.setting(3, 0.8, () => k.chair('#c98d52', '#8a5a34')); }); });
      k.guess(() => {
        k.floor('plank', '#b98a5a', '#8f6540', L - 0.1, D - 0.1, 0, y0 + 0.01, -D / 2); k.walk(-1.9, -1.55, 2.2, -0.95, y0); k.walk(2.2, -1.5, 3.2, -0.9, 0.05); k.walk(3.2, -1.5, 4.8, 5.4, 0); k.walk(-4.6, 2.9, 4.8, 5.6, 0); k.door = [2.5, -1.2];
        k.at(-0.4, y0, -D + 0.38, 0, () => { k.box('#7a3d22', 3.9, 0.85, 0.55, 0, 0, 0); k.box('#e8dcc6', 4, 0.05, 0.6, 0, 0.85, 0); k.box('#b9bec2', 0.75, 0.45, 0.42, -0.9, 0.9, 0); k.box('#2a2c2e', 0.75, 0.08, 0.42, -0.9, 1.35, 0); k.cyl('#2a2c2e', 0.09, 0.07, 0.35, 0.1, 0.9, 0); k.cyl('#d8dcde', 0.09, 0.09, 0.2, 0.5, 0.9, 0); });
        k.at(-0.4, y0 + 1.6, -D + 0.24, 0, () => k.shelf(3.6, 0.75, 2, '#f3f1ea', ['#ee8a4a', '#f3bd2f', '#ffffff', '#7a3d22', '#8fb57a'])); k.box('#f3f1ea', 3, 0.8, 0.4, -0.3, y0, -0.32);
      });
      k.top(() => { for (const x of [-1.2, 0.6]) k.bulb(x, y0 + 2.4, -1.1, '#fff1d0', 0.08, 1); }); k.light(-0.4, 2.3, -1.1, '#ffe9c8', 9, 7); k.light(0, 3, 3, '#ffe0ae', 12, 9);
    },
  },
];

function ring(r, t) { return new TorusGeometry(r, t, 8, 22); }
function blossom(r) { return new IcosahedronGeometry(r, 0); }
function cone(r, h) { return new ConeGeometry(r, h, 8, 1); }
function cloud() { const s = new Shape(); s.moveTo(-1.1, -0.42); s.bezierCurveTo(-0.5, -0.5, 0.5, -0.42, 1.1, -0.44); s.bezierCurveTo(1.3, -0.3, 1.18, -0.15, 1.28, 0.05); s.bezierCurveTo(1.25, 0.3, 0.9, 0.28, 0.75, 0.43); s.bezierCurveTo(0.2, 0.5, -0.4, 0.44, -0.8, 0.45); s.bezierCurveTo(-0.95, 0.3, -1.25, 0.3, -1.25, 0.05); s.bezierCurveTo(-1.15, -0.15, -1.32, -0.28, -1.1, -0.42); return s; }
