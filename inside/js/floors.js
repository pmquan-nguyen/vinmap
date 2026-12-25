// Turns the plan of one floor into a model, and adds what the photos show.
import * as THREE from 'three';
import { Builder } from './build.js';
import { Atlas, isSurface, write } from './surfaces.js';
import { FIRE, LOOKS, ROOMS, SIZE, WALLS, detail, roomAt } from './plan.js';

const HALF = 0.08, DOOR = 2.25, BLACK = '#1b1c1f', NIGHT = '#131a27';

export class Floor {
  constructor(n) {
    this.n = n; this.b = new Builder(); this.blocks = []; this.raised = []; this.signs = new Atlas(256, 128, 8, 10); this.names = new Atlas(256, 96, 8, 8); this.tags = [];
    this.rooms(); for (const w of WALLS[n]) this.wall(w); this.windows(); for (const [x, z] of FIRE[n]) this.fire(x, z);
    this.cores(); detail(n, this);
    this.group = this.b.finish({ signs: this.signs.texture() }); for (const m of this.group.children) m.userData.picture = m.userData.kind === 'signs';
    // Room numbers for the view from above: always upright, shown when the room is large enough on the screen.
    this.labels = new THREE.Group(); const all = this.names.texture(); for (const t of this.tags) { const map = all.clone(); map.offset.set(t.uv[0], t.uv[1]); map.needsUpdate = true; map.repeat.set(t.uv[2] - t.uv[0], t.uv[3] - t.uv[1]); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, sizeAttenuation: false })); m.position.set(t.x, 0.5, t.z); m.renderOrder = 5; m.userData = { small: Math.min(t.w, t.d), wide: Math.max(t.w, t.d), picture: true }; this.labels.add(m); }
  }
  // Runs fn with everything in it marked as guessed.
  maybe(guess, fn) { const was = this.b.guess; this.b.guess = guess; fn(); this.b.guess = was; }
  block(x0, z0, x1, z1) { this.blocks.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]); }
  solid(x, y, z, w, h, d, paint, o) { this.b.box(x, y, z, w, h, d, paint, o); this.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2); }

  rooms() {
    const { b, n } = this, list = ROOMS[n], named = new Set();
    // Cut the floor into the cells between all room edges, so that overlapping rooms need no special care.
    const xs = [...new Set(list.flatMap(r => [r[2], r[4]]))].sort((p, q) => p - q), zs = [...new Set(list.flatMap(r => [r[3], r[5]]))].sort((p, q) => p - q);
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < xs.length;) {
      const r = roomAt(n, (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2); let k = i + 1; while (r && k + 1 < xs.length && roomAt(n, (xs[k] + xs[k + 1]) / 2, (zs[j] + zs[j + 1]) / 2) === r) k++;
      if (r) { const L = LOOKS[r[1]]; this.maybe(!r[7], () => { if (L.floor !== 'none') b.up(xs[i], zs[j], xs[k], zs[j + 1], 0, L.floor); if (L.ceil !== 'none') b.down(xs[i], zs[j], xs[k], zs[j + 1], L.h, L.ceil); }); } else this.block(xs[i], zs[j], xs[k], zs[j + 1]);
      i = k;
    }
    for (const r of list) {
      const [code, look, x0, z0, x1, z1, , seen] = r, w = x1 - x0, d = z1 - z0, h = LOOKS[look].h - 0.012;
      if (code && !named.has(code)) { named.add(code); const uv = this.names.add((g, a, c) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(4, 10, a - 8, c - 20, 30); g.fill(); write(g, code, a / 2, c / 2 + 3, 58, a - 40, '#14202e', 800); }); this.tags.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w, d, uv }); }
      this.maybe(!seen, () => {
        const grid = (sx, sz, fn, m = 0.6) => { const nx = Math.max(1, Math.round((w - m) / sx)), nz = Math.max(1, Math.round((d - m) / sz)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + 0.5) * w / nx, z = z0 + (j + 0.5) * d / nz; if (roomAt(n, x, z) === r) fn(x, z, i, j); } };
        if (look === 'class' || look === 'office') grid(3, 2.4, (x, z) => b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, h, '#ffffff', { glow: true }));
        else if (look === 'lobby') { grid(2.6, 2.3, (x, z) => b.down(x - 0.75, z - 0.07, x + 0.75, z + 0.07, h, '#ffffff', { glow: true })); for (const x of [x0 + 0.6, x0 + w * 0.55]) b.down(x, z0, x + 0.28, z1, h + 0.005, '#17181b'); for (const z of [z0 + 6, z0 + 12]) b.down(x0, z, x1, z + 0.2, h + 0.004, '#17181b'); }
        else if (look === 'marble') grid(9, 2.6, (x, z) => b.down(x - 0.3, z - 0.3, x + 0.3, z + 0.3, h, '#ffffff', { glow: true }));
        else if (['plain', 'corridor', 'wet', 'stairs', 'blue', 'bluedark'].includes(look)) grid(2.4, 2.2, (x, z) => b.lamp(x, z, h));
      });
    }
  }

  // One wall. Each side takes the look of the room it faces.
  wall([x0, z0, x1, z1, doors = [], kind]) {
    const { b, n } = this, flat = z0 === z1, a0 = flat ? x0 : z0, a1 = flat ? x1 : z1, c = flat ? z0 : x0, P = (a, off) => flat ? [a, c + off] : [c + off, a];
    const span = (p, q, y0, y1, fn) => { // calls fn for both sides, cut where rooms change
      for (const s of [-1, 1]) {
        const cuts = [p, ...new Set(ROOMS[n].flatMap(r => flat ? [r[2], r[4]] : [r[3], r[5]])).values()].filter(v => v >= p && v < q).concat(q).sort((i, j) => i - j).filter((v, i, l) => !i || v - l[i - 1] > 0.01);
        for (let i = 0; i + 1 < cuts.length; i++) { const r = roomAt(n, ...P((cuts[i] + cuts[i + 1]) / 2, s * 0.25)); fn(cuts[i], cuts[i + 1], s, r, y0, y1); }
      }
    };
    // Left and right as seen from side s.
    const seg = (p, q, s, off = HALF) => { const right = flat ? s > 0 : s < 0; const A = P(right ? p : q, s * off), B = P(right ? q : p, s * off); return [...A, ...B]; };
    const own = r => r && (['hall', 'void', 'balcony'].includes(r[1])); // drawn in hall.js
    const paintSide = (p, q, s, r, y0, y1) => {
      if (own(r)) return; const L = r ? LOOKS[r[1]] : null, top = Math.min(y1, L ? L.h : 3); if (top <= y0) return;
      this.maybe(r ? !r[7] : true, () => {
        const w = L ? L.wall : '#ddd6c8', e = seg(p, q, s), glossy = isSurface(w);
        if (r && r[1] === 'corridor' && n === 2 && r[3] === 12.2 && r[2] === 0 && (p + q) / 2 < 4.6) b.side(...e, y0, top, '#a5202c'); // the red end of the corridor
        else if (r?.[1] === 'wet') { b.side(...e, y0, Math.min(top, 1.3), '#8fb3c4'); if (top > 1.3) b.side(...e, Math.max(y0, 1.3), top, '#eef3f4'); } else b.side(...e, y0, top, w);
        if (!y0 && L && !glossy) b.side(...seg(p, q, s, HALF + 0.012), 0, 0.1, '#ffffff');
        if (!y0 && L) { const A = P(p, s * HALF), B = P(q, s * HALF), C = P(q, s * (HALF + 0.55)), D = P(p, s * (HALF + 0.55)), k = 0.006; b.shade([A[0], k, A[1]], [B[0], k, B[1]], [C[0], k, C[1]], [D[0], k, D[1]], 0.26); }
      });
    };
    const top = (p, q) => { const h = Math.max(...[-0.25, 0.25].map(o => { const r = roomAt(n, ...P((p + q) / 2, o)); return r ? own(r) ? 3 : LOOKS[r[1]].h : 3; })); const [A, B] = [P(p, -HALF), P(q, HALF)]; b.up(Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[0], B[0]), Math.max(A[1], B[1]), h, '#39424f'); };
    const glass = (p, q) => {
      const h = 3, frame = kind === 'glass'; if (q - p < 0.05) return;
      const [A, B] = [P(p, 0), P(q, 0)]; b.side(...A, ...B, 0.03, h, '#bcd3dc', { glass: true });
      if (!frame) { b.bar([A[0], 0.03, A[1]], [B[0], 0.03, B[1]], 0.05, '#d9dcde'); b.bar([A[0], h, A[1]], [B[0], h, B[1]], 0.05, '#d9dcde'); return; }
      const m = Math.max(1, Math.round((q - p) / 1.3)); for (let i = 0; i <= m; i++) { const [x, z] = P(p + (q - p) * i / m, 0); b.box(x, 0, z, 0.07, h, 0.07, BLACK); } for (const y of [0.04, 2.3, h - 0.04]) b.bar([A[0], y, A[1]], [B[0], y, B[1]], 0.07, BLACK);
    };
    // A little longer than drawn, so that corners close.
    const more = kind ? 0 : HALF - 0.004; let at = a0 - more; const solidRun = (p, q) => { if (q - p < 0.02) return; if (kind) glass(p, q); else { span(p, q, 0, 9, paintSide); top(p, q); } const [A, B] = [P(p, -0.06), P(q, 0.06)]; this.block(A[0], A[1], B[0], B[1]); };
    for (const [pos, w, type, code] of [...doors].sort((p, q) => p[0] - q[0])) {
      const p = pos - w / 2, q = pos + w / 2; solidRun(at, p); at = q;
      if (type === 'out' || type === 'lift') { const [A, B] = [P(p, -0.06), P(q, 0.06)]; this.block(A[0], A[1], B[0], B[1]); }
      if (!kind) { span(p, q, DOOR, 9, paintSide); top(p, q); for (const e of [p, q]) { const [A, B] = [P(e, -HALF), P(e, HALF)]; b.side(...(e === p) === flat ? [...B, ...A] : [...A, ...B], 0, DOOR, type === 'grey' ? '#7d7b79' : '#e8e2d6'); } }
      else if (kind === 'glass') { const [A, B] = [P(p, 0), P(q, 0)]; b.side(...A, ...B, DOOR, 3, '#bcd3dc', { glass: true }); for (const y of [DOOR + 0.05, 2.96]) b.bar([A[0], y, A[1]], [B[0], y, B[1]], 0.07, BLACK); }
      this.door({ P, flat, p, q, w, type, code, pos });
    }
    solidRun(at, a1 + more);
    if (!kind) for (const [e, first] of [[a0 - more, true], [a1 + more, false]]) { const side = P(e + (first ? -0.1 : 0.1), 0), r = roomAt(n, ...side), L = r && LOOKS[r[1]], A = P(e, -HALF), B = P(e, HALF); if (r && !own(r)) b.side(...(first === flat ? [...A, ...B] : [...B, ...A]), 0, L.h, L.wall); }
  }

  door({ P, flat, p, q, w, type, code, pos }) {
    if (type === 'gap') return; const { b, n } = this, two = w >= 1.25;
    const look = { wood: 'doorWood', slit: 'doorWood', grey: 'concrete', pale: '#ecdcbc', office: BLACK, out: BLACK, frameless: '#cfd6da', glazed: 'doorWood', lift: '#9fb0b8' }[type], frame = { grey: 'concrete', office: BLACK, out: BLACK, frameless: null, pale: '#ffffff', lift: '#c9ced1' }[type] ?? (type === 'frameless' ? null : 'doorWood');
    // Doors open into the room they belong to, or away from the corridor.
    const rooms = [-1, 1].map(s => roomAt(n, ...P(pos, s * 0.4))), into = code ? (rooms[1]?.[0] === code ? 1 : -1) : (['corridor', 'tunnel', 'lobby', 'hall'].includes(rooms[1]?.[1]) || !rooms[1] ? -1 : 1), seen = rooms.some(r => r?.[7]);
    this.maybe(!seen, () => {
      if (frame) { for (const e of [p, q]) { const [x, z] = P(e, 0); b.box(x, 0, z, flat ? 0.08 : 0.24, DOOR, flat ? 0.24 : 0.08, frame); } const m = P(pos, 0); b.box(m[0], DOOR - 0.04, m[1], flat ? w + 0.08 : 0.24, 0.08, flat ? 0.24 : w + 0.08, frame); }
      const shut = type === 'out' || type === 'lift', lw = (two || shut ? w / 2 : w) - 0.04;
      for (const k of two || shut ? [0, 1] : [0]) {
        const hinge = k ? q - 0.03 : p + 0.03, dir = k ? -1 : 1, open = shut ? 0 : 1.42;
        // A unit along the leaf, from hinge to handle.
        const ux = Math.cos(open) * dir, uz = Math.sin(open) * into, leaf = (t, off = 0) => { const a = hinge + ux * t - uz * off, c = uz * t + ux * off; return P(a, c); };
        const end = leaf(lw), start = leaf(0), angle = Math.atan2(-(end[1] - start[1]), end[0] - start[0]), box = (t, y, ww, h, d, paint, o = {}) => { const m = leaf(t); b.box(m[0], y, m[1], ww, h, d, paint, { a: angle, ...o }); };
        if (type === 'office' || type === 'out' || type === 'glazed') { for (const t of [0.05, lw - 0.05]) box(t, 0.02, 0.1, 2.16, 0.05, look); for (const y of [0.02, 2.06]) box(lw / 2, y, lw, 0.12, 0.05, look); b.side(...leaf(0.1), ...leaf(lw - 0.1), 0.14, 2.06, type === 'office' ? '#dfeeea' : NIGHT, type === 'office' ? { glass: true } : {}); b.side(...leaf(lw - 0.1), ...leaf(0.1), 0.14, 2.06, type === 'office' ? '#dfeeea' : NIGHT, type === 'office' ? { glass: true } : {}); }
        else if (type === 'frameless') { b.side(...leaf(0), ...leaf(lw), 0.03, 2.2, '#bcd3dc', { glass: true }); for (const s of [-0.05, 0.05]) { const h = leaf(lw - 0.1, s); b.cyl(h[0], 0.6, h[1], 0.016, 1.2, '#e6e9ea', {}, 6); } }
        else if (type === 'slit' && (k || !two)) { box(lw / 2, 0.02, lw, 2.18, 0.045, look); for (const s of [-0.028, 0.028]) { const e = [leaf(lw - 0.32, s), leaf(lw - 0.12, s)]; b.side(...e[s > 0 ? 0 : 1], ...e[s > 0 ? 1 : 0], 0.5, 1.95, '#1f2a38'); b.side(...e[s > 0 ? 1 : 0], ...e[s > 0 ? 0 : 1], 0.5, 1.95, '#1f2a38'); } }
        else box(lw / 2, 0.02, lw, 2.18, 0.045, look);
        if (!['frameless', 'lift'].includes(type)) for (const s of [-0.05, 0.05]) { const h0 = leaf(lw - 0.07, s), h1 = leaf(lw - 0.2, s); if (type === 'out' || type === 'glazed') b.cyl(h0[0], 0.8, h0[1], 0.014, 0.9, '#c9ced1', {}, 6); else b.bar([h0[0], 1, h0[1]], [h1[0], 1, h1[1]], 0.025, '#d5d8da'); }
      }
      if (type === 'lift') for (const s of [-1, 1]) this.plate(P(pos, s * 0.12), flat, s, 2.45, 0.5, 0.25, (g, a, c) => { write(g, 'M-L1', a / 2, c / 2, 60, a, '#22272d', 800); });
    });
    // The sign stands beside the handle, on the side people come from.
    const s = -into; if (code) { const room = ROOMS[n].find(r => r[0] === code); const glass = type === 'frameless', side = q + (two ? 0.42 : 0.36); this.plate(P(side, s * (glass ? 0.02 : 0.095)), flat, s, 1.42, 0.44, 0.22, (g, a, c) => this.sign(g, a, c, code, room?.[6])); }
    if (type === 'out' || (type === 'slit' && !code)) for (const e of [-1, 1]) if (rooms[(e + 1) / 2]) this.plate(P(pos, e * 0.1), flat, e, 2.42, 0.56, 0.24, (g, a, c) => { g.fillStyle = '#12813f'; g.fillRect(0, 0, a, c); write(g, 'EXIT', a / 2, 42, 60, a, '#eafff0', 800); write(g, 'LỐI THOÁT', a / 2, 96, 34, a, '#eafff0', 700); });
  }
  // A small picture on a wall, facing side s.
  plate([x, z], flat, s, y, w, h, draw) { const uv = this.signs.add(draw), e = flat ? [x - s * w / 2, z, x + s * w / 2, z] : [x, z + s * w / 2, x, z - s * w / 2]; this.b.side(...e, y, y + h, '#ffffff', { kind: 'signs', uv }); }
  sign(g, w, h, code, name) {
    g.fillStyle = '#d9d7d3'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0702c'; g.fillRect(0, 8, w, 48); write(g, code, w - 12, 33, 36, 120, '#fff', 800, 'right'); g.fillStyle = '#fff'; for (const [x, y] of [[14, 22], [24, 22], [14, 32], [44, 22], [54, 32], [74, 22], [74, 32], [84, 42]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    if (name) { const words = name.split(' '), half = name.length > 18 ? Math.ceil(words.length / 2) : words.length; const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')].filter(Boolean); lines.forEach((t, i) => write(g, t.toUpperCase(), w / 2, 90 + (i - (lines.length - 1) / 2) * 30, 27, w - 24, '#2b2f34', 700)); }
  }

  windows() {
    const { b, n } = this, outs = WALLS[n].filter(w => (w[0] === w[2] && [0, SIZE.w].includes(w[0])) || (w[1] === w[3] && [0, SIZE.d].includes(w[1])));
    for (const [x0, z0, x1, z1, doors = []] of outs) for (const r of ROOMS[n]) {
      if (['stairs', 'hall', 'void', 'wet'].includes(r[1]) || (r[4] - r[2] < 2.2) || (r[1] === 'plain' && r[3] === 0 && r[2] === 67)) continue; const flat = z0 === z1, c = flat ? z0 : x0;
      if (flat ? r[3] !== c && r[5] !== c : r[2] !== c && r[4] !== c) continue;
      const lo = Math.max(flat ? r[2] : r[3], flat ? x0 : z0), hi = Math.min(flat ? r[4] : r[5], flat ? x1 : z1), len = hi - lo; if (len < 2) continue;
      const s = c === 0 ? 1 : -1, m = Math.max(1, Math.floor(len / 2.9)), forum = r[1] === 'forum', low = 0.85, high = forum ? 3.3 : 2.65;
      this.maybe(!r[7], () => { for (let i = 0; i < m; i++) {
        const at = lo + (i + 0.5) * len / m, w = 1.2, P = (a, o) => flat ? [a, c + s * o] : [c + s * o, a]; if (doors.some(d => Math.abs(d[0] - at) < 1.75)) continue;
        const right = flat ? s > 0 : s < 0, A = P(right ? at - w / 2 : at + w / 2, HALF + 0.015), B = P(right ? at + w / 2 : at - w / 2, HALF + 0.015); b.side(...A, ...B, low, high, NIGHT, { glow: true });
        const o = HALF + 0.03; for (const d of [-w / 2, 0, w / 2]) b.bar([P(at + d, o)[0], low, P(at + d, o)[1]], [P(at + d, o)[0], high, P(at + d, o)[1]], 0.07, BLACK); for (const y of [low, high]) b.bar([P(at - w / 2, o)[0], y, P(at - w / 2, o)[1]], [P(at + w / 2, o)[0], y, P(at + w / 2, o)[1]], 0.07, BLACK);
      } });
    }
  }
  fire(x, z) { const { b } = this; this.solid(x, 0, z, 0.46, 0.22, 0.24, '#b01c20'); for (const s of [-0.1, 0.1]) { b.cyl(x + s, 0.1, z, 0.07, 0.42, '#cf2a26', {}, 10); b.cyl(x + s, 0.52, z, 0.03, 0.1, '#222', {}, 6); } }

  // Blue and red planks that run along a path of [x, z, heading].
  arrows(list) { const { b } = this, tint = ['#5f86b4', '#b4454a']; list.forEach(([x, z, a, w = 1.5, k = 0], i) => { const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, 0.008 + i * 0.0002, z + u * s + v * c]; for (const m of [-1, 1]) { const f = [at(0, m * 0.05), at(-w * 0.75, m * w * 0.8), at(-w * 0.75 + 0.42, m * w * 0.8), at(0.42, m * 0.05)]; b.face(m > 0 ? f : f.reverse(), tint[(i + k + (m > 0 ? 1 : 0)) % 3 ? 0 : 1]); } }); }
  // Pyramids on a plane; at(u, v, d) gives a point, u to the right and d out of the plane.
  facets(at, u0, u1, v0, v1, nu, nv, deep, paint, seed = 7, tints = ['#ffffff']) { facets(this.b, at, u0, u1, v0, v1, nu, nv, deep, paint, seed, tints); }

  stairs(flights, blue) { // [x0, z0, x1, z1, y0, y1, axis x or z] from bottom to top
    const { b } = this;
    for (const [x0, z0, x1, z1, y0, y1, axis] of flights) {
      const n = Math.max(2, Math.round((y1 - y0) / 0.16)), lx = Math.min(x0, x1), hx = Math.max(x0, x1), lz = Math.min(z0, z1), hz = Math.max(z0, z1);
      if (y0 === y1) { b.box((x0 + x1) / 2, y0 - 0.16, (z0 + z1) / 2, hx - lx, 0.16, hz - lz, 'stone'); b.down(lx, lz, hx, hz, y0 - 0.17, blue ? '#4f86b8' : '#f3efe6'); continue; }
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = y0 + (y1 - y0) * (i + 1) / n; if (axis === 'x') b.box(x0 + (x1 - x0) * t, y - 0.17, (z0 + z1) / 2, Math.abs(x1 - x0) / n + 0.02, 0.17, hz - lz, 'stone'); else b.box((x0 + x1) / 2, y - 0.17, z0 + (z1 - z0) * t, hx - lx, 0.17, Math.abs(z1 - z0) / n + 0.02, 'stone'); }
      // Sloping soffit and the white parapets with small triangles cut out.
      const p = axis === 'x' ? [[x0, z0], [x0, z1], [x1, z1], [x1, z0]] : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ys = axis === 'x' ? [y0, y0, y1, y1] : [y0, y0, y1, y1], under = p.map(([x, z], i) => [x, ys[i] - 0.18, z]); for (const f of [under, [...under].reverse()]) b.face(f, blue ? '#4f86b8' : '#f3efe6');
      for (const k of [0, 1]) { const A = axis === 'x' ? [x0, k ? z1 : z0] : [k ? x1 : x0, z0], B = axis === 'x' ? [x1, k ? z1 : z0] : [k ? x1 : x0, z1], f = [[A[0], y0 - 0.25, A[1]], [B[0], y1 - 0.25, B[1]], [B[0], y1 + 0.95, B[1]], [A[0], y0 + 0.95, A[1]]]; b.face(f, blue ? 'perforated' : '#e9e6e0'); b.face([...f].reverse(), blue ? 'perforated' : '#e9e6e0'); }
    }
  }
  cores() {
    const { b, n } = this;
    // The main stair climbs around a square well; the two others are plain.
    this.stairs([[31.3, 5.8, 33.5, 2.6, 0, 1.6, 'z'], [31.3, 0.4, 33.5, 2.6, 1.6, 1.6, 'z'], [31.3, 0.4, 28.4, 2.6, 1.6, 2.9, 'x'], [26, 0.4, 28.4, 2.6, 2.9, 2.9, 'z'], [26, 2.6, 28.2, 5.8, 2.9, 4.3, 'z']], true); this.block(26, 0, 33.9, 5.9);
    b.box(29.75, 0, 2.75, 3, 1.1, 0.1, 'perforated');
    this.maybe(true, () => { this.stairs([[2.5, 5.8, 4, 3, 0, 2.1, 'z'], [0.5, 1.6, 4, 3, 2.1, 2.1, 'z'], [0.5, 3, 2, 5.8, 2.1, 4.3, 'z']]); this.block(0, 0, 4.6, 6); this.stairs([[75.6, 3.6, 78.8, 5.2, 0, 2.1, 'x'], [78.8, 0.7, 80.4, 5.2, 2.1, 2.1, 'x'], [78.8, 0.7, 75.6, 2.3, 2.1, 4.3, 'x']]); this.block(75.4, 0, 82, 6.8); });
    // The plan of this floor, as it hangs on the wall near the stair.
    const at = { 1: [20, 12.32], 2: [13.8, 12.32], 3: [43, 12.52] }[n]; this.plate(at, true, 1, 1.35, 0.8, 0.4, (g, w, h) => { g.fillStyle = '#f7f9f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7d32'; g.fillRect(0, 0, w, 34); write(g, `TÒA M · TẦNG ${n}`, w / 2, 18, 22, w - 20, '#fff', 800); g.strokeStyle = '#1d2329'; g.lineWidth = 1.4; const k = (w - 20) / SIZE.w; for (const [a, c, d, e] of WALLS[n]) { g.beginPath(); g.moveTo(10 + a * k, 40 + c * k); g.lineTo(10 + d * k, 40 + e * k); g.stroke(); } if (n < 3) g.strokeRect(10, 40, SIZE.w * k, SIZE.d * k); });
  }

  wallDoors(n, z) { return WALLS[n].filter(w => w[1] === z && w[3] === z).flatMap(w => w[4] || []); }
}
export function facets(b, at, u0, u1, v0, v1, nu, nv, deep, paint, seed, tints) {
  let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  const node = []; for (let j = 0; j <= nv; j++) { node.push([]); for (let i = 0; i <= nu; i++) node[j].push([u0 + (u1 - u0) * (i + (i && i < nu ? (r() - 0.5) * 0.7 : 0)) / nu, v0 + (v1 - v0) * (j + (j && j < nv ? (r() - 0.5) * 0.6 : 0)) / nv]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const c = [node[j][i], node[j][i + 1], node[j + 1][i + 1], node[j + 1][i]], k = 0.25 + r() * 0.5, m = 0.25 + r() * 0.5, d = r() < 0.18 ? 0.02 : deep * (0.35 + r() * 0.65), mix = (a, e) => (c[0][e] * (1 - k) + c[1][e] * k) * (1 - m) + (c[3][e] * (1 - k) + c[2][e] * k) * m, top = at(mix(0, 0), mix(0, 1), d);
    for (let q = 0; q < 4; q++) b.face([at(...c[q], 0), at(...c[(q + 1) % 4], 0), top], paint, { tint: tints[Math.floor(r() * tints.length)] });
  }
}
