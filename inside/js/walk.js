// Where a visitor can stand, and the shortest way between two spots on one floor.
import { SIZE } from './plan.js';

const CELL = 0.2, BODY = 0.3, D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
let W = 0, H = 0;
export class Walk {
  constructor({ blocks, raised }) {
    W = Math.round(SIZE.w / CELL); H = Math.round(SIZE.d / CELL);
    this.shut = new Uint8Array(W * H); this.close = new Uint8Array(W * H); this.raised = raised;
    const mark = (to, pad) => { for (const [x0, z0, x1, z1] of blocks) for (let j = Math.max(0, Math.ceil((z0 - pad) / CELL - 0.5)); j < Math.min(H, (z1 + pad) / CELL - 0.5); j++) for (let i = Math.max(0, Math.ceil((x0 - pad) / CELL - 0.5)); i < Math.min(W, (x1 + pad) / CELL - 0.5); i++) to[j * W + i] = 1; };
    mark(this.shut, BODY); mark(this.close, 0.65);
  }
  cell(x, z) { const i = Math.floor(x / CELL), j = Math.floor(z / CELL); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; }
  open(x, z) { const c = this.cell(x, z); return c >= 0 && x > BODY && z > BODY && x < SIZE.w - BODY && z < SIZE.d - BODY && !this.shut[c]; }
  // Height of the floor: 0, or that of the highest raised or sunken part here.
  y(x, z) { let y = -Infinity; for (const [x0, z0, x1, z1, h] of this.raised) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) y = Math.max(y, h); return y > -Infinity ? y : 0; }
  near(x, z, far = 4) { for (let r = 0; r <= far; r += 0.15) for (let a = 0; a < 16; a++) { const p = x + Math.cos(a * 0.3927) * r, q = z + Math.sin(a * 0.3927) * r; if (this.open(p, q)) return { x: p, z: q }; } return null; }
  clear(a, b, roomy) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!this.open(x, z) || (roomy && this.close[this.cell(x, z)])) return false; } return true; }
  // A* over the cells; keeping off the walls is worth a small detour.
  path(from, to) {
    const a = this.near(from.x, from.z), b = this.near(to.x, to.z); if (!a || !b) return null;
    const s = this.cell(a.x, a.z), t = this.cell(b.x, b.z), g = new Float32Array(W * H).fill(Infinity), back = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), heap = [], ti = t % W, tj = Math.floor(t / W);
    const push = (c, f) => { let i = heap.push([f, c]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k][0] < heap[m][0]) m = k; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
    g[s] = 0; push(s, 0);
    while (heap.length) {
      const c = pop(); if (c === t) break; if (done[c]) continue; done[c] = 1; const i = c % W, j = Math.floor(c / W);
      for (const [x, y, l] of D) { const p = i + x, q = j + y, k = q * W + p; if (p < 0 || q < 0 || p >= W || q >= H || this.shut[k] || this.shut[j * W + p] || this.shut[q * W + i]) continue; const n = g[c] + l * (this.close[k] ? 2 : 1); if (n < g[k]) { g[k] = n; back[k] = c; push(k, n + Math.hypot(p - ti, q - tj)); } }
    }
    if (back[t] < 0 && s !== t) return null;
    const raw = []; for (let c = t; c >= 0; c = back[c]) raw.push({ x: (c % W + 0.5) * CELL, z: (Math.floor(c / W) + 0.5) * CELL }); raw.reverse();
    const out = [raw[0]]; for (let i = 0; i < raw.length - 1;) { let k = Math.min(raw.length - 1, i + 220); while (k > i + 1 && !this.clear(raw[i], raw[k], true)) k--; out.push(raw[k]); i = k; }
    const points = []; for (const p of out) { const l = points.at(-1), m = points.at(-2); if (l && m && Math.abs((l.x - m.x) * (p.z - l.z) - (l.z - m.z) * (p.x - l.x)) < 0.02) points[points.length - 1] = p; else points.push(p); }
    let length = 0; for (let i = 1; i < points.length; i++) length += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z); return { points, length };
  }
}
