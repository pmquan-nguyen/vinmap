// Builds the detailed areas into the shared scene. A part never makes meshes or materials: it hands over
// shapes, paint and signs, which are merged with everything else so that phones draw them in few calls.
import * as THREE from 'three';
import { Bucket, heap, flatPolygon, ribbon, walls } from './shapes.js';
import { toWorld, toLonLat, inRing, dist } from './geo.js';
import { DAY } from './world.js';
import { PARTS } from './areas/index.js';

export const NEAR = 420;    // metres from the camera within which the fine detail is drawn
const count = t => t.pos.length / 9;
const sizes = b => new Map([...b.tiles].map(([k, t]) => [k, t.pos.length]));
const undo = (b, was) => { for (const [k, t] of b.tiles) { const n = (was.get(k) || 0) / 3; t.pos.length = t.nor.length = n * 3; t.uv.length = n * 2; t.slot.length = n; } };

export function buildAreas(world, parts = PARTS) { for (const _ of areaSteps(world, parts)); }
// The same, one part at a time, so that whoever calls it can let the page breathe in between.
export function* areaSteps(world, parts = PARTS) {
  const { map } = world, byId = new Map(), out = world.areas = { far: new Bucket(), near: new Bucket(), under: [], over: [], walls: [], signs: [], stats: {} };
  for (const b of map.buildings) for (const k of new Set([b.id, b.whole])) if (k) byId.set(k, [...(byId.get(k) || []), b]);
  const pieces = id => byId.get(id) || [];
  for (const part of parts) {
    const S = out.stats[part.id] = { far: 0, near: 0, paint: 0, signs: 0, problems: [] }, problem = m => { if (S.problems.length < 40) S.problems.push(m); };
    const mine = { under: [], over: [], walls: [], signs: [], styles: [], gone: [] };
    for (const [name, c] of Object.entries(part.colors || {})) { const [day, night] = [c].flat(); world.customColors.set(part.id + name, day); if (night) world.customNight.set(part.id + name, night); }
    const before = { far: sizes(out.far), near: sizes(out.near) };
    const colour = c => {
      if (part.colors?.[c]) return world.slot(part.id + c);
      if (typeof DAY[c] === 'number') return world.slot(c);
      throw new Error(`unknown colour "${c}"`);
    };
    const place = kind => (geometry, c, o = {}) => {
      let g = geometry; const k = o.scale ?? 1, s = Array.isArray(k) ? k : [k, k, k], q = colour(c);
      if (!g.attributes.normal) { g = g.index ? g.toNonIndexed() : g.clone(); g.computeVertexNormals(); }
      // Read straight through the index: copying every shape first took longer than placing it.
      const p = g.attributes.position.array, n = g.attributes.normal.array, at = g.index?.array, many = at ? at.length : p.length / 3, a = (o.turn || 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), ox = o.x || 0, oy = o.y || 0, oz = o.z || 0;
      let mx = 0, mz = 0; for (let j = 0; j < many; j++) { const i = (at ? at[j] : j) * 3; mx += p[i]; mz += p[i + 2]; }
      mx = mx / many * s[0]; mz = mz / many * s[2];
      const { pos, nor, uv, slot } = out[kind].tile({ x: ox + mx * cos - mz * sin, z: oz + mx * sin + mz * cos });
      for (let j = 0; j < many; j++) {
        const i = (at ? at[j] : j) * 3, x = p[i] * s[0], z = p[i + 2] * s[2], u = n[i] / s[0], v = n[i + 1] / s[1], w = n[i + 2] / s[2], l = Math.sqrt(u * u + v * v + w * w) || 1;
        pos.push3(ox + x * cos - z * sin, oy + p[i + 1] * s[1], oz + x * sin + z * cos);
        nor.push3((u * cos - w * sin) / l, v / l, (u * sin + w * cos) / l); uv.push2(0, 0); slot.push1(q);
      }
      if (!Number.isFinite(pos.a[pos.length - 1] + pos.a[pos.length - 2] + pos.a[pos.length - 3])) problem(`${kind}: a shape has a coordinate that is not a number`);
    };
    const paper = o => { const t = heap(); mine[o.over ? 'over' : 'under'].push(t); return t; };
    const api = {
      THREE, at: (lon, lat) => toWorld([lon, lat]), lonLat: toLonLat, inside: inRing, dist,
      buildings: f => map.buildings.filter(f), building: id => pieces(id), areas: f => map.areas.filter(f), roads: f => map.roads.filter(f), landmarks: f => map.landmarks.filter(f),
      roadsNear: (p, r) => [...new Set([...world.rGrid.near(p, r)].map(s => s.r))], roadNear: (p, r) => world.roadNear(p, r), buildingAt: p => world.buildingAt(p),
      far: place('far'), near: place('near'),
      paint: (ring, c, o = {}) => flatPolygon(paper(o), ring, o.holes || [], 0, colour(c)),
      line: (pts, width, c, o = {}) => ribbon(paper(o), pts, width, 0, colour(c)),
      walls: (ring, y0, y1, c, look = 'tower') => { if (!['tower', 'house', 'glass', 'shop'].includes(look)) throw new Error(`unknown wall look "${look}"`); mine.walls.push({ ring, y0, y1, slot: colour(c), look }); },
      sign: (text, o) => mine.signs.push({ text, ...o }),
      restyle: (ids, style) => { const s = {}; for (const k of ['wall', 'roof', 'accent', 'base']) if (style[k]) s[k] = colour(style[k]); if (style.shape) s.shape = style.shape; for (const id of [ids].flat()) { if (!pieces(id).length) problem(`restyle: no building ${id}`); mine.styles.push([id, s]); } },
      // The site is finished: no crane.
      built: id => { const a = map.areas.filter(a => a.id === id); if (!a.length) problem(`built: no area ${id}`); for (const o of a) o.built = true; },
      replace: ids => { for (const id of [ids].flat()) { const p = pieces(id); if (!p.length) problem(`replace: no building ${id}`); if (p.some(b => b.fronts)) { problem(`replace: ${id} has a food place in its wall, restyle it instead`); continue; } mine.gone.push(id); } },
    };
    // A part that fails is left out whole; the plain map stays as it was.
    try { part.build(api); } catch (e) { S.problems.unshift('build failed: ' + e.message); console.error(part.id, e); undo(out.far, before.far); undo(out.near, before.near); yield; continue; }
    for (const [id, s] of mine.styles) for (const b of pieces(id)) b.style = { ...b.style, ...s };
    for (const id of mine.gone) for (const b of pieces(id)) b.replaced = true;
    for (const k of ['far', 'near']) {
      const added = [...out[k].tiles].map(([key, t]) => (t.pos.length - (before[k].get(key) || 0)) / 9);
      S[k] = added.reduce((a, b) => a + b, 0); S[k + 'Tile'] = Math.max(0, ...added);
    }
    for (const w of mine.walls) S.far += w.ring.length * 2;
    for (const k of ['under', 'over']) for (const t of mine[k]) { S.paint += count(t); out[k].push(t); }
    out.walls.push(...mine.walls); out.signs.push(...mine.signs); S.signs = mine.signs.length; S.replaced = mine.gone.length; S.restyled = mine.styles.length;
    yield;
  }
}
export const drawWalls = (list, B) => { for (const w of list) walls(B[w.look].tile(w.ring[0]), w.ring, w.y0, w.y1, w.slot, true); };
