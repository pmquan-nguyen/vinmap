// Low-level mesh building: triangles, ribbons, walls and simple outline geometry.
import * as THREE from 'three';
import { ringArea, dist } from './geo.js';

export const TILE = 300;

// A list of numbers that grows. It fills far quicker than a plain array and takes half the memory, which phones are short of.
export class Numbers {
  constructor() { this.a = new Float32Array(192); this.length = 0; }
  room(n) { if (this.length + n > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.length + n)); b.set(this.a); this.a = b; } }
  push3(x, y, z) { let n = this.length; if (n + 3 > this.a.length) this.room(3); const a = this.a; a[n++] = x; a[n++] = y; a[n++] = z; this.length = n; }
  push2(x, y) { let n = this.length; if (n + 2 > this.a.length) this.room(2); const a = this.a; a[n++] = x; a[n++] = y; this.length = n; }
  push1(x) { if (this.length === this.a.length) this.room(1); this.a[this.length++] = x; }
  join(o) { this.room(o.length); this.a.set(o.a.subarray(0, o.length), this.length); this.length += o.length; }
  get all() { return this.a.subarray(0, this.length); }
}
export const heap = () => ({ pos: new Numbers(), nor: new Numbers(), uv: new Numbers(), slot: new Numbers() });

// Collects triangles per tile, then turns each tile into one mesh.
export class Bucket {
  constructor(size = TILE) { this.tiles = new Map(); this.size = size; }
  tile(p) {
    const k = Math.floor(p.x / this.size) + ',' + Math.floor(p.z / this.size);
    if (!this.tiles.has(k)) this.tiles.set(k, heap());
    return this.tiles.get(k);
  }
}
export function vert(t, x, y, z, nx, ny, nz, u, v, slot) { t.pos.push3(x, y, z); t.nor.push3(nx, ny, nz); t.uv.push2(u, v); t.slot.push1(slot); }

export function flatPolygon(t, outer, holes, y, slot) {
  const c = outer.map(p => new THREE.Vector2(p.x, p.z)), h = holes.map(r => r.map(p => new THREE.Vector2(p.x, p.z)));
  if (THREE.ShapeUtils.isClockWise(c)) c.reverse();
  for (const r of h) if (!THREE.ShapeUtils.isClockWise(r)) r.reverse();
  const all = [c, ...h].flat();
  for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(c, h))
    for (const i of [a, d, b]) vert(t, all[i].x, y, all[i].y, 0, 1, 0, 0, 0, slot);
}

// Flat ribbon along a line. Ends are round; a bend gets just the wedge that joins its two sides.
export function ribbon(t, pts, w, y, slot) {
  const h = w / 2;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = dist(a, b);
    if (l < 0.01) continue;
    const nx = -(b.z - a.z) / l * h, nz = (b.x - a.x) / l * h;
    const q = [[a.x + nx, a.z + nz], [b.x + nx, b.z + nz], [b.x - nx, b.z - nz], [a.x - nx, a.z - nz]];
    for (const k of [0, 1, 2, 0, 2, 3]) vert(t, q[k][0], y, q[k][1], 0, 1, 0, 0, 0, slot);
  }
  // Angles run from +z towards +x, so that every triangle faces up.
  const fan = (p, from, sweep, n) => {
    for (let k = 0; k < n; k++) {
      const a = from + sweep * k / n, b = from + sweep * (k + 1) / n;
      vert(t, p.x, y, p.z, 0, 1, 0, 0, 0, slot);
      vert(t, p.x + Math.sin(a) * h, y, p.z + Math.cos(a) * h, 0, 1, 0, 0, 0, slot);
      vert(t, p.x + Math.sin(b) * h, y, p.z + Math.cos(b) * h, 0, 1, 0, 0, 0, slot);
    }
  };
  const p = pts.filter((q, i) => !i || dist(q, pts[i - 1]) >= 0.01), way = i => Math.atan2(p[i + 1].x - p[i].x, p[i + 1].z - p[i].z), half = Math.PI / 2, caps = w > 4 ? 6 : 4;
  if (p.length < 2) return;
  const loop = p.length > 3 && dist(p[0], p.at(-1)) < 0.01;
  if (!loop) { fan(p[0], way(0) + half, Math.PI, caps); fan(p.at(-1), way(p.length - 2) - half, Math.PI, caps); }
  for (let i = loop ? 0 : 1; i < p.length - 1; i++) {
    const a = way(i ? i - 1 : p.length - 2), turn = Math.atan2(Math.sin(way(i) - a), Math.cos(way(i) - a));
    if (Math.abs(turn) < 0.02) continue;
    // The gap opens on the outside of the bend.
    if (turn > 0) fan(p[i], a - half, turn, Math.ceil(turn / 0.6)); else fan(p[i], a + turn + half, -turn, Math.ceil(-turn / 0.6));
  }
}

export function walls(t, r, y0, y1, slot, outward, plain = false) {
  const n = r.length, sign = (ringArea(r) > 0) === outward ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const a = sign > 0 ? r[i] : r[(i + 1) % n], b = sign > 0 ? r[(i + 1) % n] : r[i], l = dist(a, b);
    if (l < 0.05) continue;
    const nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
    const u = Math.max(1, Math.round(l / 3.4)), v0 = y0 / 3.4, v1 = y0 / 3.4 + Math.max(1, Math.round((y1 - y0) / 3.4));
    const q = [[a, y0, 0, v0], [b, y0, u, v0], [b, y1, u, v1], [a, y0, 0, v0], [b, y1, u, v1], [a, y1, 0, v1]];
    const s = plain || l < 2.4 || y1 - y0 < 2.6;    // too small for a window
    for (const [p, y, uu, vv] of q) vert(t, p.x, y, p.z, nx, 0, nz, s ? 0.02 : uu, s ? 0.02 : vv, slot);
  }
}


export function quad(t, p, slot, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
  const [a, b, c] = p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
  for (const i of [0, 1, 2, 0, 2, 3]) vert(t, ...p[i], n[0] / l, n[1] / l, n[2] / l, ...uv[i], slot);
}

// Outline running the same way round for every building, so "outward" is known.
export const wound = r => ringArea(r) > 0 ? [...r].reverse() : r;

// Each wall of an outline: ends, length, direction and outward normal.
export function sides(ring) {
  const r = wound(ring);
  return r.map((a, i) => {
    const b = r[(i + 1) % r.length], l = dist(a, b) || 1e-6, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
    return { a, b, l, dx, dz, nx: -dz, nz: dx };
  });
}

// Move an outline outward by d metres (inward when negative).
export function grow(ring, d) {
  const s = sides(ring);
  return s.map((e, i) => {
    const p = s[(i + s.length - 1) % s.length], x = p.nx + e.nx, z = p.nz + e.nz, k = Math.max(0.5, (x * x + z * z) / 2);
    return { x: e.a.x + x / k * d, z: e.a.z + z / k * d };
  });
}

// Tightest rectangle aligned with one of the walls.
export function box(ring) {
  let best = null;
  for (const { dx, dz, l } of sides(ring)) {
    if (l < 1) continue;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const p of ring) { const u = p.x * dx + p.z * dz, v = -p.x * dz + p.z * dx; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const w = u1 - u0, h = v1 - v0;
    if (!best || w * h < best.area - 0.01) best = { area: w * h, w, h, dx, dz, at: (u, v) => ({ x: (u0 + u1) / 2 * dx - (v0 + v1) / 2 * dz + u * dx - v * dz, z: (u0 + u1) / 2 * dz + (v0 + v1) / 2 * dx + u * dz + v * dx }) };
  }
  if (!best) return null;
  const { w, h, at } = best;
  best.corners = [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)];
  best.fill = Math.abs(ringArea(ring)) / (best.area || 1);
  return best;
}
