// Draws a shop from data (see SPEC.md). Everything not marked real is marked as a guess in the kit.
import { Kit } from './kit.js';

export const FONTS = { sans: '800 1px "Be Vietnam Pro"', plain: '600 1px "Be Vietnam Pro"', brush: '700 1px "Charm", "Be Vietnam Pro"', round: '800 1px "Baloo 2", "Be Vietnam Pro"', tall: '700 1px "Oswald", "Be Vietnam Pro"' };
const DARK = '#25292d', lines = l => (l || []).map(q => ({ ...q, f: FONTS[q.f] || FONTS.sans }));
const PAVE = { tower: ['brick', '#b9b2a6', '#958d80'], villa: ['tile', '#c2bbb0', '#a29a8e'], mall: ['tile', '#e3dccf', '#cfc6b6'], kiosk: ['tile', '#c2bbb0', '#a29a8e'], campus: ['tile', '#cfcac0', '#b4aea2'] };

// Small foods and drinks for tables, counters and displays.
const DISH = {
  bowl: k => k.bowl(0, 0, 0), plate: k => { k.cyl('#fbfaf6', 0.13, 0.09, 0.025, 0, 0, 0); k.ball('#d99a5a', 0.06, 0, 0.04, 0, { sy: 0.6 }); k.ball('#5aa845', 0.03, 0.06, 0.04, 0.03); },
  cup: k => { k.cyl('#ffffff', 0.05, 0.035, 0.08, 0, 0, 0, {}, 10); k.cyl('#6b4128', 0.043, 0.043, 0.008, 0, 0.076, 0, {}, 10); k.cyl('#ffffff', 0.075, 0.075, 0.01, 0, 0, 0, {}, 12); },
  boba: k => { k.cyl('#d3a36f', 0.045, 0.034, 0.15, 0, 0, 0, {}, 10); k.cyl('#fff', 0.048, 0.048, 0.012, 0, 0.15, 0, {}, 10); k.cyl('#e86a8a', 0.008, 0.008, 0.1, 0.01, 0.15, 0, {}, 5); },
  beer: k => { k.cyl('#eab13a', 0.045, 0.04, 0.12, 0, 0, 0, {}, 10); k.cyl('#fff', 0.047, 0.047, 0.03, 0, 0.12, 0, {}, 10); }, hotpot: k => { k.cyl('#9aa3a8', 0.2, 0.17, 0.1, 0, 0, 0); k.cyl('#c8402c', 0.185, 0.185, 0.01, 0, 0.094, 0); for (let i = 0; i < 4; i++) k.ball(i % 2 ? '#5aa845' : '#f0d9a8', 0.03, Math.cos(i * 1.6) * 0.1, 0.105, Math.sin(i * 1.6) * 0.1); },
  grill: k => { k.cyl('#2a2c2e', 0.2, 0.18, 0.06, 0, 0, 0); k.cyl('#e0662c', 0.16, 0.16, 0.01, 0, 0.056, 0); for (let i = -1; i < 2; i++) k.box('#8a4a32', 0.07, 0.02, 0.05, i * 0.09, 0.07, i * 0.03); }, pizza: k => { k.cyl('#d89a4e', 0.18, 0.18, 0.02, 0, 0, 0, {}, 20); k.cyl('#f2c14b', 0.155, 0.155, 0.01, 0, 0.018, 0, {}, 20); for (let i = 0; i < 5; i++) k.cyl('#c8372c', 0.028, 0.028, 0.01, Math.cos(i * 1.26) * 0.09, 0.026, Math.sin(i * 1.26) * 0.09, {}, 8); },
  sushi: k => { k.box('#26201d', 0.36, 0.025, 0.18, 0, 0, 0); for (const [x, c] of [[-0.11, '#f08a4b'], [0, '#d94a3a'], [0.11, '#f3b27a']]) { k.box('#fffaf0', 0.07, 0.04, 0.12, x, 0.025, 0); k.box(c, 0.075, 0.022, 0.13, x, 0.065, 0); } }, bread: k => k.ball('#d89a4e', 0.06, 0, 0.045, 0, { sx: 1.9, sy: 0.75 }), cake: k => { k.cyl('#f7dfe4', 0.07, 0.07, 0.07, 0, 0, 0, {}, 12); k.ball('#d9382e', 0.018, 0, 0.085, 0); }, burger: k => { k.cyl('#6b4128', 0.062, 0.062, 0.03, 0, 0.02, 0, {}, 10); k.cyl('#5aa845', 0.068, 0.068, 0.012, 0, 0.05, 0, {}, 10); k.ball('#d89a4e', 0.065, 0, 0.06, 0, { sy: 0.6 }); k.cyl('#d89a4e', 0.06, 0.055, 0.022, 0, 0, 0, {}, 10); },
};
const seat = (k, i) => i.seat === 'stool' ? k.stool(i.seatColor || '#2f6fd0') : k.chair(i.seatColor || '#8a5a34', i.leg || DARK, i.back || i.seatColor || i.leg || DARK);
const dish = (k, d, x, y, z) => { const f = DISH[d]; if (f) k.at(x, y, z, 0, () => f(k)); };

// Each kind of item is drawn round its own middle, on the floor, with its front towards +z.
export const ITEMS = {
  table(k, i) { const n = i.seats ?? 4, w = i.w ?? (n > 2 ? 1.25 : 0.7), d = i.d ?? 0.72; k.table(i.top || '#b98a5a', i.leg || DARK, w, d, 0.75, i.pillar ? 2 : 1); const per = Math.ceil(n / 2); for (let j = 0; j < n; j++) { const s = j < per ? 1 : -1, c = j % per; k.at((c - (per - 1) / 2) * (w / per), 0, s * (d / 2 + 0.27), s > 0 ? Math.PI : 0, () => seat(k, i)); dish(k, i.dish, (c - (per - 1) / 2) * (w / per), 0.75, s * d * 0.24); } },
  round(k, i) { const r = i.r ?? 0.45, n = i.seats ?? 4; k.round(i.top || '#b98a5a', i.leg || DARK, r); k.setting(n, r + 0.34, () => seat(k, i)); for (let j = 0; j < Math.min(n, 4); j++) dish(k, i.dish, Math.sin(j * 1.57) * r * 0.55, 0.75, Math.cos(j * 1.57) * r * 0.55); if (i.centre) dish(k, i.centre, 0, 0.75, 0); },
  booth(k, i) { const w = i.w ?? 1.2, c = i.color || '#a5432f'; k.table(i.top || '#b98a5a', DARK, w, 0.7, 0.75, 2); for (const s of [-1, 1]) { k.box(c, w, 0.45, 0.45, 0, 0, s * 0.72); k.box(c, w, 0.6, 0.14, 0, 0.45, s * 0.92); } for (const x of [-0.3, 0.3]) for (const s of [-1, 1]) dish(k, i.dish, x, 0.75, s * 0.17); k.block(1.05); },
  sofa(k, i) { const w = i.w ?? 1.6, c = i.color || '#5c7a6b'; k.box(c, w, 0.42, 0.7, 0, 0, 0); k.box(c, w, 0.42, 0.18, 0, 0.4, -0.28); for (const s of [-1, 1]) k.box(c, 0.16, 0.6, 0.7, s * w / 2, 0, 0); k.shade(w * 1.4, 1.3); k.block(0.7); },
  chair(k, i) { seat(k, i); }, stools(k, i) { const n = i.n ?? 3; for (let j = 0; j < n; j++) k.at((j - (n - 1) / 2) * 0.65, 0, 0, 0, () => { k.cyl(i.color || '#2c2320', 0.18, 0.18, 0.05, 0, 0.68, 0); k.cyl(DARK, 0.025, 0.025, 0.68, 0, 0, 0, {}, 8); k.cyl(DARK, 0.17, 0.18, 0.02, 0, 0, 0); k.shade(0.6); }); },
  counter(k, i) { const w = i.w ?? 3; k.counter(i.color || '#7b4a2a', i.top || '#e3c79a', w, i.h ?? 1, i.d ?? 0.6); const on = i.on || []; on.forEach((o, j) => k.at((j + 0.5) / on.length * w - w / 2, i.h ?? 1, 0, 0, () => { if (GEAR[o]) GEAR[o](k); else DISH[o]?.(k); })); },
  display(k, i) { const w = i.w ?? 1.6; k.box(i.color || '#7b4a2a', w, 0.45, 0.65, 0, 0, 0); for (const y of [0.45, 0.82]) k.box('#f3f1ea', w - 0.04, 0.02, 0.6, 0, y, 0); k.box('#cfe3e6', w, 0.8, 0.65, 0, 0.45, 0, { m: 'glass' }); k.box(DARK, w, 0.03, 0.66, 0, 1.25, 0); const n = Math.floor(w / 0.22); for (const y of [0.47, 0.84]) for (let j = 0; j < n; j++) dish(k, i.dish || 'cake', (j + 0.5) / n * w - w / 2, y, 0.1); k.shade(w * 1.3, 1.2); for (let x = -w / 2 + 0.3; x < w / 2; x += 0.6) k.at(x, 0, 0, 0, () => k.block(0.6)); },
  shelf(k, i) { k.at(0, i.y ?? 0, 0, 0, () => k.shelf(i.w ?? 2, i.h ?? 1.6, i.rows ?? 4, i.color || '#6b4128', i.goods)); if (!i.y) k.block(0.5); },
  fridge(k, i) { const w = i.w ?? 0.75; k.box(i.color || '#d9dde0', w, 1.95, 0.65, 0, 0, 0); k.box('#f4fbff', w - 0.1, 1.55, 0.02, 0, 0.15, 0.32, { m: 'glow' }); for (let r = 0; r < 4; r++) for (let j = 0; j < Math.floor(w / 0.13); j++) k.cyl(['#c8372c', '#3f86c9', '#5aa845', '#f0b429'][(j + r) % 4], 0.03, 0.035, 0.24, -w / 2 + 0.13 + j * 0.12, 0.2 + r * 0.38, 0.36, {}, 6); k.block(0.5); },
  tank(k, i) { const n = i.tiers ?? 2, w = i.w ?? 2; k.box('#8f979b', w, 0.6, 0.5 * n, 0, 0, 0); for (let j = 0; j < n; j++) { const y = 0.6 + j * 0.5, z = (n / 2 - 0.5 - j) * 0.5; if (j) k.box('#7c858a', w, j * 0.5, 0.48, 0, 0.6, z); k.box('#37b5e6', w - 0.06, 0.36, 0.42, 0, y + 0.03, z, { m: 'water' }); k.box('#dff3fa', w, 0.47, 0.46, 0, y, z, { m: 'glass' }); for (let f = 0; f < w * 3; f++) k.ball(['#d8643e', '#c7cfd4', '#e59a4a'][f % 3], 0.045, -w / 2 + 0.2 + f * 0.31, y + 0.1 + (f * 5 % 3) * 0.07, z, { sx: 1.8, sz: 0.6 }); } for (let x = -w / 2 + 0.3; x < w / 2; x += 0.6) k.at(x, 0, 0, 0, () => k.block(0.7)); },
  bbq(k, i) { k.box('#3a3d40', i.w ?? 1.2, 0.75, 0.5, 0, 0, 0); k.box('#e0662c', (i.w ?? 1.2) - 0.1, 0.02, 0.38, 0, 0.75, 0, { m: 'glow' }); for (let x = -0.45; x < 0.5; x += 0.15) { k.box('#b67a47', 0.012, 0.012, 0.5, x, 0.8, 0.05); for (const z of [-0.1, 0, 0.1]) k.box(z ? '#8a4a32' : '#5aa845', 0.05, 0.04, 0.07, x, 0.79, z); } k.block(0.75); },
  plant(k, i) { k.plant(i.s ?? 1.2, i.pot, i.leaf); k.block(0.3); }, bush(k, i) { k.box(i.box || '#5b5550', i.w ?? 1.6, 0.22, 0.6, 0, 0, 0); k.bush(i.w ?? 1.6, i.h ?? 0.7, 0.75, i.a, i.b); }, palm(k, i) { k.palm(i.h ?? 1.9); },
  umbrella(k, i) { k.cyl('#d9d6cf', 0.03, 0.03, 2.4, 0, 0, 0); k.cyl('#8f8a82', 0.26, 0.28, 0.07, 0, 0, 0); k.top(() => k.cyl(i.color || '#f7f5ef', 0.04, 1.3, 0.45, 0, 2.2, 0, {}, 8)); },
  aframe(k, i) { k.box(DARK, 0.62, 0.95, 0.05, 0, 0, 0, { rx: -0.14 }); k.text(lines(i.lines), 0.54, 0.84, 0, 0.5, 0.04, { bg: i.bg || '#2b2f33', rx: -0.14 }); k.shade(0.9); },
  // These hang on a wall or from the ceiling. y is the middle of a board, or how high a lamp hangs.
  board(k, i) { const w = i.w ?? 1.2, h = i.h ?? 0.7; k.box(i.edge || DARK, w + 0.08, h + 0.08, 0.05, 0, (i.y ?? 2.1) - h / 2 - 0.04, 0); k.text(lines(i.lines), w, h, 0, i.y ?? 2.1, 0.03, { bg: i.bg || '#2b2f33', lit: i.lit }); },
  words(k, i) { k.text(lines(i.lines).map(l => i.neon ? { ...l, halo: i.neon } : l), i.w ?? 2, i.h ?? 0.6, 0, i.y ?? 2.1, 0.02, { lit: !!i.neon }); },
  art(k, i) { const w = i.w ?? 0.9, h = i.h ?? 0.9, c = i.colors || ['#e8c36a', '#b7483a', '#2f6d57']; k.box(i.edge || '#8a5a34', w + 0.08, h + 0.08, 0.04, 0, (i.y ?? 1.7) - h / 2 - 0.04, 0); k.text([], w, h, 0, i.y ?? 1.7, 0.025, { bg: c[0], draw: g => { c.slice(1).forEach((q, j) => { g.fillStyle = q; g.beginPath(); g.arc((j % 2 ? 0.2 : -0.2) * w, (j % 3 - 1) * 0.22 * h, Math.min(w, h) * (0.3 - j * 0.04), 0, 7); g.fill(); }); } }); },
  lamp(k, i) { const y = i.y ?? 2.1, H = k.roomHeight, c = i.color || '#2b2f33'; k.top(() => { k.cord(0, y, H, 0); if (i.style === 'lantern') k.lantern(c, i.r ?? 0.2, (i.r ?? 0.2) * 2.2, 0, y - 0.4, 0); else if (i.style === 'globe') k.bulb(0, y, 0, i.light || '#ffe2ae', i.r ?? 0.13, 1.2); else { k.cyl(c, 0.05, i.r ?? 0.2, 0.18, 0, y - 0.1, 0); k.bulb(0, y - 0.12, 0, i.light || '#ffe2ae', 0.06, 1); } }); },
  string(k, i) { k.top(() => k.string([0, i.y ?? 2.9, 0], i.to, i.n ?? 8, i.sag ?? 0.3)); },
  awning(k, i) { const w = i.w ?? 3, n = Math.max(2, Math.round(w / 0.35)); k.top(() => { for (let j = 0; j < n; j++) k.box(j % 2 ? i.b || '#ffffff' : i.a || '#c8372c', w / n, 0.04, 1.1, (j + 0.5) / n * w - w / 2, Math.min(i.y ?? 2.2, 2.2), 0.5, { rx: 0.35 }); }); },
  rug(k, i) { k.box(i.color || '#a5432f', i.w ?? 1.6, 0.012, i.d ?? 1.1, 0, 0, 0); }, slats(k, i) { const w = i.w ?? 2, h = i.h ?? 2.6; for (let x = 0; x < w; x += 0.13) k.box(i.color || '#8a5a34', 0.05, h, 0.05, x - w / 2, 0, 0); }, wall(k, i) { k.panel(i.kind || 'brick', i.a || '#a8553c', i.b || '#d8c3ae', i.w ?? 3, i.h ?? 3, 0, (i.y ?? 0) + (i.h ?? 3) / 2, 0.01, {}, i.size ?? 1.2); },
  box(k, i) { k.box(i.color || '#cccccc', i.w ?? 0.5, i.h ?? 0.5, i.d ?? 0.5, 0, i.y ?? 0, 0, i.glow ? { m: 'glow' } : {}); if (i.solid) k.block(Math.max(i.w ?? 0.5, i.d ?? 0.5) / 2 + 0.25); }, cyl(k, i) { k.cyl(i.color || '#cccccc', i.r ?? 0.2, i.r0 ?? i.r ?? 0.2, i.h ?? 0.5, 0, i.y ?? 0, 0, i.glow ? { m: 'glow' } : {}); if (i.solid) k.block((i.r ?? 0.2) + 0.3); },
};
// Machines that stand on a counter.
export const GEAR = {
  till: k => { k.box('#2a2c2e', 0.34, 0.26, 0.03, 0, 0.08, 0, { rx: 0.25 }); k.box('#2a2c2e', 0.2, 0.08, 0.2, 0, 0, 0); }, espresso: k => { k.box('#b9bec2', 0.7, 0.42, 0.45, 0, 0, 0); k.box('#2a2c2e', 0.7, 0.08, 0.45, 0, 0.42, 0); for (const x of [-0.18, 0.18]) k.cyl('#2a2c2e', 0.035, 0.03, 0.1, x, 0.2, 0.25, {}, 8); }, grinder: k => { k.box('#2a2c2e', 0.17, 0.3, 0.22, 0, 0, 0); k.cyl('#6b4128', 0.11, 0.05, 0.2, 0, 0.3, 0); }, pot: k => { k.cyl('#b9bec2', 0.23, 0.23, 0.36, 0, 0, 0); k.cyl('#d9b77a', 0.2, 0.2, 0.01, 0, 0.355, 0); }, shaker: k => { for (const x of [-0.12, 0.02, 0.16]) k.cyl(x ? '#d8dcde' : '#c98d52', 0.045, 0.04, 0.2, x, 0, 0, {}, 10); }, dispenser: k => { for (const [x, c] of [[-0.15, '#c98d52'], [0.15, '#d98a3a']]) { k.cyl(c, 0.12, 0.12, 0.32, x, 0.12, 0); k.cyl('#d8dcde', 0.13, 0.13, 0.12, x, 0, 0); k.cyl('#d8dcde', 0.13, 0.13, 0.04, x, 0.44, 0); } }, oven: k => { k.box('#3a3d40', 0.75, 0.5, 0.5, 0, 0, 0); k.box('#ffb45e', 0.5, 0.22, 0.02, -0.06, 0.12, 0.25, { m: 'glow' }); }, jar: k => { k.cyl('#e8c36a', 0.08, 0.08, 0.2, 0, 0, 0); k.cyl('#8a5a34', 0.085, 0.085, 0.03, 0, 0.2, 0); }, flowers: k => k.plant(0.55),
};

export function build(k, m) {
  const s = m.shell, real = new Set(m.basis === 'reference' ? m.real || [] : []), sure = (part, fn) => real.has(part) ? fn() : k.guess(fn);
  const w = s.w, d = s.d, h = s.h ?? 3.1, f = s.step ?? 0.15, frame = s.frame || DARK, type = s.type, outer = s.wall || '#e6dfd2', side = type === 'kiosk' ? 0 : 2.6;
  const edges = s.panes || [-w / 2, -w / 6, w / 6, w / 2], door = s.door ?? 1, open = s.front === 'open', hatch = s.front === 'hatch', pane = hatch ? 2.35 : 2.5, inside = s.inside || '#f3ead9';
  k.roomHeight = h; k.door = [0, 0];
  k.walk(-w / 2 + 0.4, -d + 0.45, w / 2 - 0.4, -0.35, f); k.walk(-w / 2 - 1, 0.45, w / 2 + 1, 5.6, 0);
  const pave = s.pave || PAVE[type]; k.guess(() => { k.floor(...pave, w + 5.5, 8.4, 0, 0.003, 4.2, 1.6); if (type === 'mall') k.floor(...pave, w + 5.5, d, 0, -0.002, -d / 2, 1.6); });
  sure('inside', () => { for (const x of [-1, 1]) k.box(inside, 0.14, f + h, d, x * (w / 2 + 0.07), 0, -d / 2); k.box(inside, w + 0.28, f + h, 0.14, 0, 0, -d - 0.07); k.floor(...(s.floor || ['tile', '#d8d0c2', '#bfb5a4']), w, d, 0, f + 0.002, -d / 2, 1.8); k.top(() => k.box(s.ceiling || '#d9d2c5', w + 0.28, 0.1, d, 0, f + h, -d / 2)); });
  sure('front', () => {
    if (f > 0.02) { k.box('#8a857d', w + side * 2, f, 0.6, 0, 0, 0.3); if (f > 0.2) { const n = Math.ceil(f / 0.16) - 1; if (n) k.steps('#77726a', '#8f8a82', w + side * 2, n, f / (n + 1), 0.32, 0, 0.6); } }
    const gap = edges[door], end = edges[door + 1]; k.door = [(gap + end) / 2, 0];
    if (open) for (const x of [-w / 2, w / 2]) k.box(frame, 0.12, h, 0.14, x, f, 0);
    else if (hatch) {
      for (let i = 1; i < edges.length; i++) { const a = edges[i - 1], b = edges[i], c = (a + b) / 2; if (i - 1 === door) continue; k.box(outer, b - a, 0.95, 0.12, c, f, 0); k.box(s.top || '#e3c79a', b - a + 0.06, 0.05, 0.5, c, f + 0.95, 0.14); }
      for (const x of edges) k.box(frame, 0.08, pane, 0.12, x, f, 0);
    } else k.glazing(edges, pane, frame, door, f);
    k.top(() => { k.box(frame, w, 0.1, 0.12, 0, f + pane, 0); k.box(outer, w, h - pane + 0.5, 0.12, 0, f + pane + 0.1, -0.05); });
    if (side) for (const x of [-1, 1]) k.box(outer, side, f + h + 0.6, 0.3, x * (w / 2 + side / 2), 0, -0.15);
  });
  k.top(() => sure('building', () => {
    const top = f + h + 0.6, all = w + side * 2;
    if (type === 'tower' || type === 'campus') { k.box(s.above || outer, all, 3.3, 1.2, 0, top, -0.6); if (s.canopy !== null) k.box(s.canopy || '#3a4045', all, 0.28, 1.5, 0, top - 0.12, 0.72); for (let x = -all / 2 + 1.3; x < all / 2 - 0.6; x += 2.3) k.window(x, top + 0.95, 0, type === 'campus' ? 1.9 : 1.4, 1.7, false, '#cfc7b8'); }
    if (type === 'villa') { const n = (s.floors ?? 3) - 1; k.box(outer, all, n * 2.95, 1.4, 0, top, -0.7); for (let j = 0; j < n; j++) { const y = top + j * 2.95; k.box('#fbf8f1', all + 0.2, 0.16, 1.6, 0, y, -0.65); for (const x of [-all / 3, 0, all / 3]) k.window(x, y + 0.7, 0, 1.15, 1.75, j === n - 1); } const y = top + n * 2.95; k.box(s.roof || '#565a63', all + 0.3, 0.16, 1.8, 0, y, -0.65); k.gable(outer, s.roof || '#565a63', 0, y, 0.1, Math.min(4, all * 0.5), 1.4, 1.6); }
    if (type === 'mall') { k.box('#f1eee8', all, 0.7, 2.6, 0, top, 1.1); for (let x = -all / 2 + 1; x < all / 2; x += 1.6) k.cyl('#fff6e0', 0.09, 0.09, 0.03, x, top - 0.02, 1.6, { m: 'glow' }); }
    if (type === 'kiosk') k.box(s.roof || '#f3f1ea', w + 0.4, 0.14, d + 0.2, 0, f + h + 0.1, -d / 2 - 0.12);
  }));
  if (m.sign) sure('sign', () => k.top(() => { const g = m.sign, sh = Math.min(g.h ?? 0.8, 1.3), sw = Math.min(g.w ?? w, w + 1), y = f + pane + 0.1 + sh / 2; k.box(g.edge || g.bg || '#222', sw + 0.06, sh + 0.06, 0.14, 0, y - sh / 2 - 0.03, 0.12); k.text(lines(g.lines), sw, sh, 0, y, 0.2, { bg: g.bg || '#222222', lit: g.lit ?? m.night }); }));
  if (m.blade) sure('sign', () => { const g = m.blade, x = w / 2 + 0.45; k.box(DARK, 0.05, 0.05, 0.5, x, f + 2.45, 0.25); k.at(x, f + 2, 0.55, 0.5, () => { k.box(g.bg || '#222', 0.78, 0.72, 0.1, 0, -0.36, 0); k.text(lines(g.lines), 0.72, 0.66, 0, 0, 0.055, { bg: g.bg || '#222', lit: true }); }); });
  for (const i of m.items || []) { const draw = () => k.at(i.x ?? 0, (i.z ?? 0) < 0.6 ? f : 0, i.z ?? 0, (i.ry ?? 0) * Math.PI / 180, () => ITEMS[i.k](k, i)); if (i.real && m.basis === 'reference') draw(); else k.guess(draw); }
  const warm = m.light || '#ffe2b4', power = Math.min(15, 2.2 + w * d * 0.36); for (const [x, z] of [[-w / 4, -d * 0.28], [w / 4, -d * 0.42], [0, -d * 0.78]]) k.light(x, f + h - 0.3, z, warm, power); k.light(0, 2.9, 1.8, warm, 13, 9);
}
export const asShop = (m, place = {}) => ({ id: m.id, place: m.id, name: m.name || place.name, where: m.where || place.address || '', night: !!m.night, basis: m.basis, seen: m.seen || '', guessed: m.guessed || '', source: m.refs?.[0] ? [new URL(m.refs[0]).hostname.replace('www.', ''), m.refs[0]] : null,
  frame: { w: m.shell.w + 2.2, h: m.shell.type === 'villa' ? 3.7 + ((m.shell.floors ?? 3) - 1) * 2.95 + 1.6 : m.shell.type === 'kiosk' ? 4.2 : 5.2, y: m.shell.type === 'villa' ? 4.2 : 2 }, room: { w: m.shell.w + 0.5, d: m.shell.d }, build: k => build(k, m) });
