// Builds the detailed areas into the shared scene. A part never makes meshes or materials: it hands over
// shapes, paint and signs, which are merged with everything else so that phones draw them in few calls.
import * as THREE from 'three';
import { Bucket, vert, flatPolygon, ribbon, walls } from './shapes.js';
import { toWorld, toLonLat, inRing, dist } from './geo.js';
import { DAY } from './world.js';
import { PARTS } from './areas/index.js';

export const NEAR = 420;    // metres from the camera within which the fine detail is drawn
const count = t => t.pos.length / 9;
const total = b => [...b.tiles.values()].reduce((s, t) => s + count(t), 0);

export function buildAreas(world) {
  const { map } = world, byId = new Map(), out = world.areas = { far: new Bucket(), near: new Bucket(), under: [], over: [], walls: [], signs: [], stats: {} };
  for (const b of map.buildings) for (const k of new Set([b.id, b.whole])) if (k) byId.set(k, [...(byId.get(k) || []), b]);
  const pieces = id => byId.get(id) || [];
  for (const part of PARTS) {
    const S = out.stats[part.id] = { far: 0, near: 0, paint: 0, signs: 0, problems: [] }, problem = m => { if (S.problems.length < 40) S.problems.push(m); };
    const mine = { far: new Bucket(), near: new Bucket(), under: [], over: [], walls: [], signs: [], styles: [], gone: [] };
    for (const [name, c] of Object.entries(part.colors || {})) { const [day, night] = [c].flat(); world.customColors.set(part.id + name, day); if (night) world.customNight.set(part.id + name, night); }
    const colour = c => {
      if (part.colors?.[c]) return world.slot(part.id + c);
      if (typeof DAY[c] === 'number') return world.slot(c);
      throw new Error(`unknown colour "${c}"`);
    };
    const place = kind => (geometry, c, o = {}) => {
      const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(), k = o.scale ?? 1, s = Array.isArray(k) ? k : [k, k, k], q = colour(c);
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -(o.turn || 0) * Math.PI / 180), new THREE.Vector3(...s)));
      const p = g.attributes.position, n = g.attributes.normal;
      let x = 0, z = 0; for (let i = 0; i < p.count; i++) { x += p.getX(i); z += p.getZ(i); }
      const t = mine[kind].tile({ x: x / p.count, z: z / p.count });
      for (let i = 0; i < p.count; i++) vert(t, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), 0, 0, q);
    };
    const paper = o => { const t = { pos: [], nor: [], uv: [], slot: [] }; mine[o.over ? 'over' : 'under'].push(t); return t; };
    const api = {
      THREE, at: (lon, lat) => toWorld([lon, lat]), lonLat: toLonLat, inside: inRing, dist,
      buildings: f => map.buildings.filter(f), building: id => pieces(id), areas: f => map.areas.filter(f), roads: f => map.roads.filter(f), landmarks: f => map.landmarks.filter(f),
      roadNear: (p, r) => world.roadNear(p, r), buildingAt: p => world.buildingAt(p),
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
    try { part.build(api); } catch (e) { S.problems.unshift('build failed: ' + e.message); console.error(part.id, e); continue; }
    for (const [id, s] of mine.styles) for (const b of pieces(id)) b.style = { ...b.style, ...s };
    for (const id of mine.gone) for (const b of pieces(id)) b.replaced = true;
    for (const k of ['far', 'near']) {
      S[k] = total(mine[k]); S[k + 'Tile'] = Math.max(0, ...[...mine[k].tiles.values()].map(count));
      for (const [key, t] of mine[k].tiles) {
        if (!out[k].tiles.has(key)) out[k].tiles.set(key, { pos: [], nor: [], uv: [], slot: [] });
        const o = out[k].tiles.get(key); for (const f in o) for (const v of t[f]) o[f].push(v);
        if (t.pos.some(v => !Number.isFinite(v))) problem(`${k}: a shape has a coordinate that is not a number`);
      }
    }
    for (const w of mine.walls) S.far += w.ring.length * 2;
    for (const k of ['under', 'over']) for (const t of mine[k]) { S.paint += count(t); out[k].push(t); }
    out.walls.push(...mine.walls); out.signs.push(...mine.signs); S.signs = mine.signs.length; S.replaced = mine.gone.length; S.restyled = mine.styles.length;
  }
}
export const drawWalls = (list, B) => { for (const w of list) walls(B[w.look].tile(w.ring[0]), w.ring, w.y0, w.y1, w.slot, true); };
