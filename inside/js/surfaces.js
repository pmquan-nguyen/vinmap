// Repeating surfaces and signs, all drawn here. No photograph is used.
import * as THREE from 'three';

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function random(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }

function clouds(g, r, n, light, dark, max) {
  for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, s = 30 + r() * max, tone = r() > 0.5 ? light : dark; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { if (x + dx < -s || x + dx > 512 + s || y + dy < -s || y + dy > 512 + s) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s); q.addColorStop(0, `rgba(${tone},.16)`); q.addColorStop(1, `rgba(${tone},0)`); g.fillStyle = q; g.fillRect(x + dx - s, y + dy - s, s * 2, s * 2); } }
}
function specks(g, r, n, colors, size) { for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect(r() * 512, r() * 512, 1 + r() * size, 1 + r() * size); } }
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); };
function grain(g, r, x, y, w, h, tone) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = tone; g.fillRect(x, y, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,250,240' : '70,55,45'},${0.05 + r() * 0.09})`; g.fillRect(x, y + r() * h, w, 1 + r() * 3); } g.restore(); }

// name: [metres covered by one repeat, painter]
const PAINT = {
  // Planks six times as long as wide. The floor turns this by 45 degrees.
  herringbone: [2.1, (g, r) => {
    const n = 6, w = 512 / (2 * n), tones = ['#bab2a8', '#aea59b', '#c1b9af', '#a89f96', '#b4aba1'], plank = (x, y, a, b) => { for (const dx of [0, -512]) for (const dy of [0, -512, 512]) { g.save(); g.translate(x + dx, y + dy); g.fillRect(0, 0, a, b); for (const [t, o, h] of lines) { g.fillStyle = t; if (a > b) g.fillRect(0, o * b, a, h); else g.fillRect(o * a, 0, h, b); } g.strokeStyle = 'rgba(70,60,52,.4)'; g.lineWidth = 1; g.strokeRect(0, 0, a, b); g.restore(); g.fillStyle = tone; } };
    let lines, tone; const next = i => { tone = tones[(i * 3) % 5]; g.fillStyle = tone; lines = Array.from({ length: 7 }, () => [`rgba(${r() > 0.5 ? '240,234,226' : '84,72,62'},${0.06 + r() * 0.12})`, r(), 1 + r() * 3]); };
    for (let k = 0; k < 2 * n; k++) { next(k); plank(k * w, k * w, n * w, w); next(k + 2); plank(k * w, (k - 2 * n + 1) * w, w, n * w); }
  }],
  concrete: [4, (g, r) => { fill(g, '#a5a19d'); clouds(g, r, 70, '190,186,182', '112,108,106', 120); specks(g, r, 500, ['rgba(80,76,74,.12)', 'rgba(220,216,212,.12)'], 1); }],
  copper: [4, (g, r) => { fill(g, '#94705f'); clouds(g, r, 40, '180,142,122', '108,78,66', 130); }],
  brass: [2, (g, r) => { fill(g, '#b99a4b'); clouds(g, r, 24, '250,226,150', '130,100,40', 160); }],
  vinyl: [4, (g, r) => { fill(g, '#a5a39f'); clouds(g, r, 26, '190,188,184', '130,128,126', 150); specks(g, r, 4000, ['rgba(70,70,72,.16)', 'rgba(235,235,232,.2)'], 0.8); g.fillStyle = 'rgba(225,225,222,.5)'; g.fillRect(0, 0, 2, 512); }],
  darkvinyl: [4, (g, r) => { fill(g, '#57575a'); specks(g, r, 1600, ['rgba(30,30,32,.4)', 'rgba(150,150,150,.25)'], 1.6); }],
  bluevinyl: [4, (g, r) => { fill(g, '#5e8cbd'); clouds(g, r, 30, '130,170,210', '64,104,150', 120); specks(g, r, 3000, ['rgba(40,80,120,.18)', 'rgba(200,225,245,.16)'], 0.8); }],
  stone: [3.6, (g, r) => { fill(g, '#b9b5ae'); clouds(g, r, 30, '205,202,196', '150,146,140', 130); g.strokeStyle = 'rgba(110,106,100,.6)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.strokeRect(i * 171, j * 171, 171, 171); }],
  marble: [2.4, (g, r) => { fill(g, '#8d8b89'); clouds(g, r, 40, '170,168,166', '92,90,90', 110); g.lineWidth = 1.5; for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(232,230,228,.45)'; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += r() * 90 - 25, y += r() * 90 - 45); g.stroke(); } g.strokeStyle = '#d8d6d2'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 0, 256, 256); g.strokeRect(0, 256, 256, 256); g.strokeRect(256, 256, 256, 256); }],
  carpet: [3, (g, r) => { fill(g, '#7d7e80'); const tones = ['#6a6c70', '#94959a', '#a7a8ac', '#5b5d62', '#83858a']; for (let i = 0; i < 260; i++) { g.save(); g.translate(r() * 512, r() * 512); g.rotate(Math.floor(r() * 6) * Math.PI / 6); g.globalAlpha = 0.6; g.fillStyle = tones[i % 5]; g.beginPath(); const s = 14 + r() * 34; g.moveTo(-s, -s * 0.3); g.lineTo(s * 0.5, -s * 0.5); g.lineTo(s, s * 0.3); g.lineTo(-s * 0.4, s * 0.45); g.fill(); g.restore(); } specks(g, r, 2600, ['rgba(40,42,46,.3)', 'rgba(230,230,235,.22)'], 2); }],
  white: [4, g => fill(g, '#f2efe9')],
  tiles: [1.2, (g, r) => { fill(g, '#efeeeb'); specks(g, r, 700, ['rgba(120,118,114,.35)'], 2.2); g.strokeStyle = '#c3c1bc'; g.lineWidth = 5; for (const x of [0, 256]) for (const y of [0, 256]) g.strokeRect(x, y, 256, 256); }],
  bluetiles: [1.2, (g) => { fill(g, '#8fa3bb'); g.strokeStyle = '#c4cfdb'; g.lineWidth = 5; for (const x of [0, 256]) for (const y of [0, 256]) g.strokeRect(x, y, 256, 256); }],
  holes: [1.2, g => { fill(g, '#eceae5'); g.fillStyle = '#8c8a86'; for (let i = 3; i < 29; i++) for (let j = 3; j < 29; j++) { g.beginPath(); g.arc(i * 16.5 + 3, j * 16.5 + 3, 3.6, 0, 7); g.fill(); } }],
  darkholes: [1.2, g => { fill(g, '#b7bac1'); g.fillStyle = '#6d7079'; for (let i = 3; i < 29; i++) for (let j = 3; j < 29; j++) { g.beginPath(); g.arc(i * 16.5 + 3, j * 16.5 + 3, 3.6, 0, 7); g.fill(); } }],
  wood: [2.4, (g, r) => { for (let i = 0; i < 8; i++) grain(g, r, 0, i * 64, 512, 64, ['#a57d60', '#9d7558', '#ac8567', '#977053'][i % 4]); }],
  doorWood: [2, (g, r) => { for (let i = 0; i < 6; i++) grain(g, r, 0, i * 86, 512, 86, ['#b08563', '#aa7f5d', '#b68b69'][i % 3]); }],
  paleWood: [2.4, (g, r) => { fill(g, '#d3bd9b'); for (let i = 0; i < 32; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,244,220' : '120,90,55'},${0.08 + r() * 0.12})`; g.fillRect(i * 16, 0, 16, 512); g.fillStyle = 'rgba(96,72,44,.55)'; g.fillRect(i * 16, 0, 2, 512); } }],
  blocks: [3.2, (g, r) => { fill(g, '#e6e3de'); specks(g, r, 1500, ['rgba(90,86,84,.35)', 'rgba(160,150,140,.4)'], 3); g.strokeStyle = '#8f8b86'; g.lineWidth = 3; for (let j = 0; j < 4; j++) { g.strokeRect((j % 2) * -200, j * 128, 330, 128); g.strokeRect(330 + (j % 2) * -200, j * 128, 330, 128); } }],
  perforated: [1.6, (g, r) => { fill(g, '#f2f0ec'); const u = 512 / 12; g.fillStyle = '#5c6570'; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) for (const k of [0, 1, 2, 3]) { if (r() < 0.32) continue; g.save(); g.translate((i + 0.5) * u, (j + 0.5) * u); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(3, -4); g.lineTo(u * 0.42, -u * 0.36); g.lineTo(u * 0.42, -4); g.fill(); g.restore(); } }],
  pegs: [0.6, g => { fill(g, '#eceae6'); g.fillStyle = '#a9a7a3'; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.beginPath(); g.arc(i * 42.7 + 21, j * 42.7 + 21, 6, 0, 7); g.fill(); } }],
};
const made = new Map();
export const addSurfaces = more => Object.assign(PAINT, more);
export function surface(name) {
  if (!made.has(name)) { const c = canvas(512, 512), g = c.getContext('2d'); PAINT[name][1](g, random(name.length * 977 + 13)); const t = texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; made.set(name, t); }
  return made.get(name);
}
export const isSurface = name => name in PAINT;
export const repeat = name => PAINT[name]?.[0] || 1;

// Many small signs in one picture, so that a floor's signs are one mesh.
export class Atlas {
  constructor(cellW, cellH, cols, rows) { Object.assign(this, { cellW, cellH, cols, rows, n: 0 }); this.c = canvas(cellW * cols, cellH * rows); this.g = this.c.getContext('2d'); }
  // Runs draw(g, w, h) in the next cell and returns that cell's corners in the texture.
  add(draw) {
    const i = this.n++; if (i >= this.cols * this.rows) throw new Error('Too many signs on one floor');
    const x = (i % this.cols) * this.cellW, y = Math.floor(i / this.cols) * this.cellH, g = this.g; g.save(); g.beginPath(); g.rect(x, y, this.cellW, this.cellH); g.clip(); g.translate(x, y); draw(g, this.cellW, this.cellH); g.restore();
    return [(x + 1) / this.c.width, 1 - (y + this.cellH - 1) / this.c.height, (x + this.cellW - 1) / this.c.width, 1 - (y + 1) / this.c.height];
  }
  texture() { return this.map ??= texture(this.c); }
}
const FONT = '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
export function write(g, text, x, y, size, max, color, weight = 700, align = 'center') { g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${FONT}`; const w = g.measureText(text).width; if (w > max) g.font = `${weight} ${size * max / w}px ${FONT}`; g.fillText(text, x, y); }
