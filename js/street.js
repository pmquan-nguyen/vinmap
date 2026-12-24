// Things around the buildings: sports courts, bus shelters, building-site cranes, palms.
import * as THREE from 'three';
import { Bucket, vert, quad, flatPolygon, box } from './shapes.js';

const SPORTS = [['pickleball', /pickle/i], ['basketball', /basket/i], ['volleyball', /volley/i], ['badminton', /badminton/i], ['tabletennis', /table/i], ['tennis', /tennis/i], ['football', /foot|soccer|sân cỏ/i]];

export function drawCourts(world, mat) {
  const floor = new Bucket(), lines = new Bucket(), mark = world.slot('mark');
  for (const a of world.map.areas) {
    if (a.kind !== 'pitch' || a.class === 'track') continue;
    const sport = a.class === 'playground' ? 'playground' : (SPORTS.find(([, re]) => re.test(a.name)) || [])[0];
    if (!sport) continue;
    flatPolygon(floor.tile(a.outer[0]), a.outer, a.holes, 0, world.slot(sport));
    const o = box(a.outer);
    if (!o || o.fill < 0.85 || sport === 'playground' || Math.min(o.w, o.h) < 3) continue;
    const long = o.w >= o.h, L = Math.max(o.w, o.h), S = Math.min(o.w, o.h), m = S * 0.09, l = L / 2 - m, s = S / 2 - m, k = Math.max(0.07, S * 0.007);
    const at = (u, v) => { const p = long ? o.at(u, v) : o.at(v, u); return [p.x, 0, p.z]; }, t = lines.tile(a.outer[0]);
    const bar = (u0, v0, u1, v1) => { const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; for (const i of [0, 1, 2, 0, 2, 3]) vert(t, ...q[i], 0, 1, 0, 0, 0, mark); };
    const across = u => bar(u - k, -s, u + k, s), along = (v, a0 = -l, a1 = l) => bar(a0, v - k, a1, v + k);
    across(-l); across(l); along(-s); along(s); across(0);
    if (sport === 'tennis' || sport === 'pickleball' || sport === 'badminton') { across(-l * 0.54); across(l * 0.54); along(0, -l * 0.54, l * 0.54); along(-s * 0.76); along(s * 0.76); }
    if (sport === 'volleyball') { across(-l / 3); across(l / 3); }
    if (sport === 'basketball' || sport === 'football') {
      for (const e of [-1, 1]) { const d = l * (sport === 'football' ? 0.7 : 0.6) * e; bar(d - k, -s * 0.36, d + k, s * 0.36); along(-s * 0.36, Math.min(d, l * e), Math.max(d, l * e)); along(s * 0.36, Math.min(d, l * e), Math.max(d, l * e)); }
      const r = s * 0.24, n = 20;
      for (let i = 0; i < n; i++) { const [a0, a1] = [i, i + 1].map(j => j / n * Math.PI * 2), c = (q, w) => at(Math.cos(q) * w, Math.sin(q) * w), q = [c(a0, r - k), c(a0, r + k), c(a1, r + k), c(a1, r - k)]; for (const j of [0, 1, 2, 0, 2, 3]) vert(t, ...q[j], 0, 1, 0, 0, 0, mark); }
    }
  }
  floor.tiles.forEach(faceUp); lines.tiles.forEach(faceUp);
  world.emit(floor, mat, { order: -64 }); world.emit(lines, mat, { order: -63 });
}
// Turn any triangle that faces the ground.
function faceUp(t) {
  const p = t.pos;
  for (let i = 0; i < p.length; i += 9) {
    const up = (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]);
    if (up < 0) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
  }
}

function block(t, x, y, z, w, h, d, turn, slot) {
  const c = Math.cos(turn), s = Math.sin(turn), P = (u, v, k) => [x + u * w / 2 * c - k * d / 2 * s, y + v * h, z + u * w / 2 * s + k * d / 2 * c];
  quad(t, [P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1)], slot); quad(t, [P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1)], slot);
  quad(t, [P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1)], slot); quad(t, [P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1)], slot);
  quad(t, [P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1)], slot);
}

export function buildStreet(world) {
  const b = new Bucket(), { map } = world;
  for (const p of map.stops) {
    let turn = 0, best = null;
    for (const s of world.rGrid.near(p, 25)) { if (s.r.walkOnly) continue; const d = Math.hypot((s.a.x + s.b.x) / 2 - p.x, (s.a.z + s.b.z) / 2 - p.z); if (best === null || d < best) { best = d; turn = Math.atan2(s.b.z - s.a.z, s.b.x - s.a.x); } }
    const t = b.tile(p), S = world.slot('shelter'), c = Math.cos(turn), s = Math.sin(turn);
    block(t, p.x, 2.5, p.z, 4.4, 0.18, 1.9, turn, S); for (const u of [-1.9, 1.9]) block(t, p.x + u * c, 0, p.z + u * s, 0.12, 2.5, 0.12, turn, S);
    block(t, p.x, 0.45, p.z, 2.6, 0.1, 0.5, turn, world.slot('slab')); block(t, p.x + 2.9 * c, 0, p.z + 2.9 * s, 0.1, 2.9, 0.1, turn, S); block(t, p.x + 2.9 * c, 2.3, p.z + 2.9 * s, 0.7, 0.7, 0.08, turn, world.slot('awn2'));
  }
  // Sites mapped as under construction: a tower crane, no invented building.
  for (const a of map.areas) if (a.kind === 'construction' && a.name) {
    const o = box(a.outer); if (!o) continue;
    const Y = world.slot('crane'), p = o.at(o.w * 0.12, o.h * 0.1), t = b.tile(p), h = 58, turn = 0.7, c = Math.cos(turn), s = Math.sin(turn);
    block(t, p.x, 0, p.z, 2, h, 2, turn, Y); block(t, p.x + 15 * c, h, p.z + 15 * s, 46, 1.5, 1.5, turn, Y); block(t, p.x - 9 * c, h - 2.5, p.z - 9 * s, 5, 3, 2.4, turn, world.slot('accentSlate'));
    block(t, p.x, h, p.z, 1.6, 8, 1.6, turn, Y); block(t, p.x + 28 * c, h - 22, p.z + 28 * s, 0.25, 22, 0.25, turn, world.slot('accentSlate'));
    a.crane = p;
  }
  world.emit(b, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { cast: true });
}

export function palmGeometry() {
  const pos = [], col = [], tri = (c, ...p) => { for (const q of p) { pos.push(...q); col.push(...c); } }, H = 7;
  const bark = new THREE.Color(0x9b7a55), leaf = new THREE.Color(0x4f9a45), tip = new THREE.Color(0x79b851), C = c => [c.r, c.g, c.b];
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = (i + 1) / 5 * 6.283, P = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r]; tri(C(bark), P(a, 0.24, 0), P(a, 0.14, H), P(b, 0.14, H)); tri(C(bark), P(a, 0.24, 0), P(b, 0.14, H), P(b, 0.24, 0)); }
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283, c = Math.cos(a), s = Math.sin(a), up = i % 2 ? 0.9 : 0.35, P = (r, y, w) => [c * r - s * w, H + y, s * r + c * w];
    tri(C(leaf), P(0, 0, 0), P(1.7, up, -0.5), P(1.7, up, 0.5)); tri(C(tip), P(1.7, up, -0.5), P(3.5, up - 1.5, 0), P(1.7, up, 0.5));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}
