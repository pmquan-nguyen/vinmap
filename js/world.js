// Builds the 3D scene from the loaded map.
import * as THREE from 'three';
import { toWorld, Grid, inRing, closestOnSegment, dist } from './geo.js';
import { Bucket, TILE, vert, flatPolygon, ribbon } from './shapes.js';
import { buildBuildings, namePlates } from './buildings.js';
import { drawCourts, buildStreet } from './street.js';
import { placeVenues } from './venues.js';
import { areaSteps, buildAreas, NEAR } from './areas.js';

// One filtered look at the shadow map instead of five. The edges stay smooth and phones draw much faster.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/float radius = shadowRadius \* texelSize\.x;\s*float phi =[^;]*;\s*shadow = \([\s\S]*?\) \* 0\.2;/, 'shadow = texture( shadowMap, vec3( shadowCoord.xy, shadowCoord.z ) );');

export const DAY = {
  skyTop: 0x4aa8dc, skyLow: 0xdff1f4, ground: 0xe9e2d0, road: 0x79828e, roadEdge: 0xf6f3ea, walk: 0xd9c7a8, mark: 0xffffff, gold: 0xf2b632,
  water: 0x35b6c4, grass: 0x9ecb6b, park: 0x8fc263, wood: 0x74ad55, sand: 0xf6e3b0, pitch: 0x5fae6b, parking: 0xb9bdc2, plaza: 0xeed9bd, pool: 0x5fd3e6, campus: 0xe9e4cd, construction: 0xe3c9a4, cemetery: 0xcfd3b8, stadium: 0xd98f6a, fountain: 0x8fe0ee,
  walls: [0xfff6e6, 0xf7e3cc, 0xf3efe7, 0xe9d3ba, 0xfbead6, 0xe5e3dc], roofs: [0xd9774f, 0xc96a4a, 0xb9c0c6, 0xe0a070], flatRoof: 0xd8d3c8,
  trunk: 0x8a6a4a, sun: 0xfff1d6, sunPower: 2.35, fill: 0xdcefff, bounce: 0xe0d2b4, fillPower: 1.85, lit: 0,
  villaRed: 0xcf6a45, villaSlate: 0x6f8797, villaClay: 0xb9674f, villaSand: 0xd9a066, villaTeal: 0x6d9a94, cream: 0xfff3df, white: 0xfbfaf5, stone: 0xe4d6c0, blush: 0xf4dccb,
  tower1: 0xf4efe6, tower2: 0xeee3d3, tower3: 0xe2e6e8, tower4: 0xf6ead9, accentBlue: 0x7fa9bf, accentClay: 0xc98a68, accentSlate: 0x7c8894, accentGold: 0xd6b27a, podium: 0xcfc6b8, slab: 0xf7f4ee, plant: 0xbfc4c6,
  awn0: 0xd8463a, awn1: 0x2f8f6b, awn2: 0x2f6fb0, awn3: 0xe9b23c, awn4: 0xf2efe8, awn5: 0x8c5a3c, crane: 0xf0b429, screen: 0x2c4f9e, solar: 0x34475e,
  tennis: 0x3f7fb5, basketball: 0xc9713f, volleyball: 0xd9994e, badminton: 0x3e9a6a, tabletennis: 0x4a9aa0, football: 0x58ad55, pickleball: 0x5a74b8, playground: 0xe0a45f, shelter: 0x2f7f86,
  lab: 0xe57a6f, classroom: 0x6f83dd, library: 0xf0bf45, office: 0x4fb783, canteen: 0xa77bd8, dormitory: 0x5aa9e6, sports: 0x3fa9ad, hall: 0x8c97a5, hotel: 0xe07fb4, garage: 0x9aa4ae,
};
export const NIGHT = {
  skyTop: 0x0b1a33, skyLow: 0x2c4465, ground: 0x2c3442, road: 0x4a5464, roadEdge: 0x77818f, walk: 0x4d4c50, mark: 0xc9d2dd, gold: 0xd9a441,
  water: 0x14495f, grass: 0x2f4d3a, park: 0x2b4a37, wood: 0x25412f, sand: 0x57523f, pitch: 0x2b5a45, parking: 0x414a58, plaza: 0x4b4844, pool: 0x1f6e85, campus: 0x343f43, construction: 0x484038, cemetery: 0x353d3c, stadium: 0x5c433c, fountain: 0x2b7f96,
  walls: [0x7d8493, 0x777c8a, 0x838996, 0x6f7583, 0x80838d, 0x747b8a], roofs: [0x6e4a42, 0x654440, 0x59616d, 0x70574c], flatRoof: 0x565e6b,
  trunk: 0x40372f, sun: 0xaec6ff, sunPower: 1.1, fill: 0x8fb0e8, bounce: 0x39404d, fillPower: 1.5, lit: 1,
  villaRed: 0x623c38, villaSlate: 0x3a4961, villaClay: 0x593b3d, villaSand: 0x675449, villaTeal: 0x395160, cream: 0x777885, white: 0x757c90, stone: 0x6b6c76, blush: 0x726e7b,
  tower1: 0x727789, tower2: 0x6f717f, tower3: 0x6a738a, tower4: 0x737482, accentBlue: 0x415875, accentClay: 0x604a4a, accentSlate: 0x404960, accentGold: 0x655c53, podium: 0x626572, slab: 0x73798d, plant: 0x5c6479,
  awn0: 0x662c33, awn1: 0x1f4c4b, awn2: 0x1f3e6e, awn3: 0x6d5c34, awn4: 0x71778a, awn5: 0x463534, crane: 0x705d2a, screen: 0x1e3065, solar: 0x1c2738,
  tennis: 0x264570, basketball: 0x603f35, volleyball: 0x67513d, badminton: 0x26514b, tabletennis: 0x2b5166, football: 0x305a40, pickleball: 0x314172, playground: 0x6a5645, shelter: 0x1f4559,
  lab: 0x804b4d, classroom: 0x454f86, library: 0x866d37, office: 0x356958, canteen: 0x614b84, dormitory: 0x3b628b, sports: 0x2d626d, hall: 0x545969, hotel: 0x7e4d71, garage: 0x5b606e,
};

const ZONES = /Ngọc Trai|San Hô|Sao Biển|Hải Âu|Biển Hồ|Hải Đăng|Đại Dương/;
const FLAT = ['campus', 'construction', 'cemetery', 'park', 'grass', 'wood', 'sand', 'plaza', 'parking', 'stadium', 'pitch', 'water', 'pool', 'fountain'];

// The ground is one mesh, because its layers must be painted in order. Only the triangles in and around the view are
// drawn, still in that order: an index lists them, and is written again when the view moves to other blocks.
const BLOCK = 300, box = new THREE.Box3(), frustum = new THREE.Frustum(), seen = new THREE.Matrix4();
class Ground {
  constructor(mesh, lines) {
    const p = mesh.geometry.attributes.position.array, n = p.length / 9, cells = new Map(); this.mesh = mesh; this.runs = []; this.cells = [];
    let last = null, k = 0;
    for (let i = 0, o = 0; i < n; i++, o += 9) {
      const x0 = Math.min(p[o], p[o + 3], p[o + 6]), x1 = Math.max(p[o], p[o + 3], p[o + 6]), z0 = Math.min(p[o + 2], p[o + 5], p[o + 8]), z1 = Math.max(p[o + 2], p[o + 5], p[o + 8]);
      const cx = Math.floor((x0 + x1) / 2 / BLOCK), cz = Math.floor((z0 + z1) / 2 / BLOCK), key = cx * 4096 + cz;
      while (k < lines.length && i >= lines[k][1]) k++;
      const line = k < lines.length && i >= lines[k][0];
      let c = last?.cell; if (c?.key !== key) { c = cells.get(key); if (!c) { c = { key, x0, x1, z0, z1, on: false }; cells.set(key, c); this.cells.push(c); } }
      c.x0 = Math.min(c.x0, x0); c.x1 = Math.max(c.x1, x1); c.z0 = Math.min(c.z0, z0); c.z1 = Math.max(c.z1, z1);
      if (last && last.cell === c && last.line === line) last.n++; else this.runs.push(last = { from: i, n: 1, cell: c, line });
    }
    this.index = new THREE.BufferAttribute(new Uint32Array(n * 3), 1).setUsage(THREE.DynamicDrawUsage);
    mesh.geometry.setIndex(this.index); mesh.frustumCulled = false; this.drawn = -1;
  }
  // `margin` metres more than what is in view are kept ready, so that a moving view seldom needs a new index.
  update(camera, far) {
    const inView = (c, m) => { box.min.set(c.x0 - m, -1, c.z0 - m); box.max.set(c.x1 + m, 1, c.z1 + m); return frustum.intersectsBox(box); };
    let need = false, spare = 0, on = 0; const margin = Math.min(400, 60 + camera.position.y * 0.4);
    for (const c of this.cells) { if (c.on) { on++; if (!inView(c, margin * 2)) spare++; } else if (inView(c, 0)) need = true; }
    if (!need && spare < 6 + on * 0.3 && this.far === far && this.drawn >= 0) return;
    this.far = far; for (const c of this.cells) c.on = inView(c, margin);
    const a = this.index.array; let k = 0;
    for (const r of this.runs) if (r.cell.on && !(far && r.line)) for (let v = r.from * 3, end = v + r.n * 3; v < end; v++) a[k++] = v;
    this.drawn = k; this.mesh.visible = k > 0; this.mesh.geometry.setDrawRange(0, k); this.index.clearUpdateRanges(); this.index.addUpdateRange(0, k); this.index.needsUpdate = true;
  }
}

const packed = a => { const o = new Int16Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] * 32767; return o; };

export class World {
  constructor(map) {
    this.map = map; this.scene = new THREE.Scene();
    this.slots = new Map(); this.painted = []; this.customColors = new Map(); this.customNight = new Map();
    this.nearMeshes = []; this.grounds = []; this.night = false; this.dark = 0;
    this.bGrid = new Grid(40); this.rGrid = new Grid(40); this.aGrid = new Grid(80);
    this.bounds = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    this.index(map); this.solidMats = [];
    // The other parts of the map belong to it from the start, even before they are drawn.
    const edges = b => { const p = toWorld(b.slice(0, 2)), q = toWorld(b.slice(2)); return { x0: p.x, z0: q.z, x1: q.x, z1: p.z }; };
    for (const r of map.config.regions || []) { const o = this.bounds; r.edge = edges(r.box); r.near = (r.boxes || [r.box]).map(edges); for (const k of ['x0', 'z0']) o[k] = Math.min(o[k], r.edge[k]); for (const k of ['x1', 'z1']) o[k] = Math.max(o[k], r.edge[k]); }
    placeVenues(this, map.places.filter(p => !p.area), map.sizes);
  }
  // Builds everything. `rest` waits between two steps, so that the loading bar moves and the phone stays responsive.
  async build(rest) {
    for (const _ of areaSteps(this)) await rest();
    this.buildSky(); this.buildGround(); await rest(); buildBuildings(this); await rest(); buildStreet(this);
    this.setNight(false); return this;
  }

  index(map) {
    let { x0, z0, x1, z1 } = this.bounds;
    for (const r of map.roads) for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i];
      this.rGrid.add({ a, b, r }, Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z));
      x0 = Math.min(x0, a.x, b.x); x1 = Math.max(x1, a.x, b.x); z0 = Math.min(z0, a.z, b.z); z1 = Math.max(z1, a.z, b.z);
    }
    this.bounds = { x0, z0, x1, z1 };
    for (const a of map.areas) {
      const xs = a.outer.map(p => p.x), zs = a.outer.map(p => p.z);
      this.aGrid.add(a, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    }
    for (const b of map.buildings) {
      const xs = b.outer.map(p => p.x), zs = b.outer.map(p => p.z);
      this.bGrid.add(b, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    }
  }
  buildingAt(p) { for (const b of this.bGrid.near(p, 0.1)) if (b.base < 3 && inRing(p, b.outer) && !b.holes.some(h => inRing(p, h))) return b; return null; }
  // Walls, water and the edge of the map stop the bike in the demo ride. A road over water stays open.
  blocked(p) {
    const b = this.bounds; if (p.x < b.x0 || p.x > b.x1 || p.z < b.z0 || p.z > b.z1) return true;
    for (const [dx, dz] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]]) if (this.buildingAt({ x: p.x + dx, z: p.z + dz })) return !this.roadNear(p, 2.5);
    this.lakes ??= this.map.areas.filter(a => a.kind === 'water');
    return this.lakes.some(a => inRing(p, a.outer) && !(a.holes || []).some(h => inRing(p, h))) && !this.roadNear(p, 6);
  }
  roadNear(p, r = 30) {
    let best = null;
    for (const s of this.rGrid.near(p, r)) { const c = closestOnSegment(p, s.a, s.b); if (!best || c.d < best.d) best = { d: c.d, x: c.x, z: c.z, road: s.r }; }
    return best && best.d <= r ? best : null;
  }

  // Is a building between the camera and this point?
  hidden(x, y, z, eye) {
    const dx = eye.x - x, dz = eye.z - z, far = Math.hypot(dx, dz) || 1, rise = (eye.y - y) / far;
    for (let d = 3; d < far && y + rise * d < 130; d += 5) {
      const b = this.buildingAt({ x: x + dx / far * d, z: z + dz / far * d });
      if (b && b.height > y + rise * d) return true;
    }
    return false;
  }

  // Neighbourhood of the development, taken from the name of a street close by.
  zoneNear(p, r = 70) {
    let best = null, d = r;
    for (const s of this.rGrid.near(p, r)) {
      const z = s.r.zone ??= (s.r.name.match(ZONES) || [''])[0];
      if (z) { const c = closestOnSegment(p, s.a, s.b).d; if (c < d) { d = c; best = z; } }
    }
    return best;
  }

  // Meshes carry a slot number per vertex instead of a colour, so that day and
  // night only need the colours rewritten.
  slot(name) { if (!this.slots.has(name)) this.slots.set(name, this.slots.size); return this.slots.get(name); }
  emit(bucket, material, opt = {}) {
    if (opt.solid && !this.solidMats.includes(material)) this.solidMats.push(material);
    for (const t of bucket.tiles.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(t.pos.all.slice(), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(packed(t.nor.all), 3, true));
      if (material.map || material.emissiveMap) g.setAttribute('uv', new THREE.BufferAttribute(t.uv.all.slice(), 2));
      g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(t.pos.length), 3, true));
      const m = new THREE.Mesh(g, material);
      m.renderOrder = opt.order ?? (material.transparent ? 0 : -95); m.receiveShadow = true; m.castShadow = !!opt.cast;
      m.matrixAutoUpdate = false;
      this.painted.push({ g, slot: new Uint16Array(t.slot.all) });
      this.scene.add(m);
      opt.meshes?.push(m);
    }
  }
  // Called once the camera stands where the picture is taken from. Seen from far up, the dashes on the roads are thinner than a pixel.
  cull(camera) {
    camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const far = this.linesOff ? camera.position.y > 650 : camera.position.y > 800; this.linesOff = far; for (const g of this.grounds) g.update(camera, far);
  }
  // Fine detail is drawn only around the camera.
  detail(eye) {
    for (const m of this.nearMeshes) { const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); m.visible = s.center.distanceTo(eye) - s.radius < NEAR; }
  }

  buildSky() {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: 'varying float h; void main(){ h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 top, low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0., .55, h)), 1.);\n#include <colorspace_fragment>\n}',
    }));
    this.sky.scale.setScalar(900); this.sky.renderOrder = -100; this.sky.frustumCulled = false;
    this.scene.add(this.sky);
    this.scene.fog = new THREE.Fog(0xffffff, 250, 1800);
    this.hemi = new THREE.HemisphereLight(); this.sun = new THREE.DirectionalLight();
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.4;
    this.scene.add(this.hemi, this.sun, this.sun.target);
  }

  // Ground layers are all at height 0 and painted back to front without a depth
  // test, which avoids flicker between them when seen from far away.
  buildGround() {
    // All layers go into one mesh in painting order. It is drawn after the buildings, so what they hide costs nothing.
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false }), layers = [];
    const lay = (bucket, order) => { for (const t of bucket.tiles.values()) layers.push({ order, t }); };
    const { x0, z0, x1, z1 } = this.bounds, m = 2500;
    if (!this.region) {
      const ground = new Bucket(), t = ground.tile({ x: 0, z: 0 });
      flatPolygon(t, [{ x: x0 - m, z: z0 - m }, { x: x1 + m, z: z0 - m }, { x: x1 + m, z: z1 + m }, { x: x0 - m, z: z1 + m }], [], 0, this.slot('ground'));
      lay(ground, -90);
    }
    for (const a of this.map.areas) if (a.color) this.customColors.set('area' + a.id, a.color);
    FLAT.forEach((kind, i) => {
      const b = new Bucket();
      for (const a of this.map.areas) if (a.kind === kind) flatPolygon(b.tile(a.outer[0]), a.outer, a.holes, 0, this.slot(a.color ? 'area' + a.id : kind));
      lay(b, -80 + i);
    });
    drawCourts(this, lay);
    const edge = new Bucket(), walk = new Bucket(), road = new Bucket(), mark = new Bucket();
    for (const r of this.map.roads) {
      if (r.tunnel || r.pts.length < 2) continue;
      if (r.walkOnly) { ribbon(walk.tile(r.pts[0]), r.pts, r.width, 0, this.slot('walk')); continue; }
      ribbon(edge.tile(r.pts[0]), r.pts, r.width + (r.kind === 'service' ? 0.8 : 3), 0, this.slot('roadEdge'));
      ribbon(road.tile(r.pts[0]), r.pts, r.width, 0, this.slot('road'));
      if (r.width >= 6) this.dashes(mark.tile(r.pts[0]), r);
    }
    const paper = list => { const b = new Bucket(); for (const t of list) { const o = b.tile({ x: t.pos.a[0], z: t.pos.a[2] }); for (const k in o) o[k].join(t[k]); } return b; };
    lay(paper(this.areas.under), -62); lay(paper(this.areas.over), -56);
    lay(edge, -60); lay(walk, -59); lay(road, -58); lay(mark, -57);
    const all = new Bucket(), into = all.tile({ x: 0, z: 0 });
    const lines = [];
    for (const { t, order } of layers.sort((a, b) => a.order - b.order)) { const from = into.slot.length / 3; for (const k in into) into[k].join(t[k]); if (order === -57) lines.push([from, into.slot.length / 3]); }
    const made = []; this.emit(all, mat, { order: this.region ? -89 : -90, meshes: made });
    for (const m of made) this.grounds.push(new Ground(m, lines));
  }
  dashes(t, r) {
    let run = 0;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], l = dist(a, b);
      for (let d = 6 - (run % 9); d + 3 < l - 5; d += 9) {
        const at = k => ({ x: a.x + (b.x - a.x) * k / l, z: a.z + (b.z - a.z) * k / l });
        if (d < 5) continue;
        const p = at(d), q = at(d + 3), nx = -(b.z - a.z) / l * 0.09, nz = (b.x - a.x) / l * 0.09;
        for (const [s, w] of [[p, 1], [q, 1], [q, -1], [p, 1], [q, -1], [p, -1]]) vert(t, s.x + nx * w, 0, s.z + nz * w, 0, 1, 0, 0, 0, this.slot('mark'));
      }
      run += l;
    }
  }

  // Adds a part of the map to the scene: its shapes first, then the houses a few blocks at a time, nearest first.
  // `rest` waits between two steps, so that the picture keeps moving.
  async addRegion(map, parts, places, near, rest) {
    const r = Object.assign(Object.create(this), { region: true, plainTown: true, map, plates: [] }), from = this.painted.length;
    const fresh = () => { this.paint(this.painted.slice(this.fresh ?? from)); this.fresh = this.painted.length; this.shadowStale = true; };
    this.index({ roads: [], buildings: map.buildings, areas: map.areas });
    placeVenues(r, places, this.map.sizes); await rest();
    const all = { far: new Bucket(600), near: new Bucket(), under: [], over: [], walls: [], signs: [], stats: {} };
    for (const p of parts) {
      buildAreas(r, [p]); const a = r.areas;
      this.emit(a.near, this.nearMat, { solid: true, meshes: this.nearMeshes }); this.emit(a.far, this.solidMat, { cast: true, solid: true });
      for (const k of ['under', 'over', 'walls', 'signs']) all[k].push(...a[k]);
      Object.assign(all.stats, a.stats); fresh(); await rest();
    }
    this.partShapes = [from, this.painted.length];
    r.areas = all; r.buildGround(); fresh(); await rest();
    const cells = new Map(), key = p => Math.floor(p.x / 400) + ',' + Math.floor(p.z / 400);
    for (const b of map.buildings) { const k = key(b.center); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(b); }
    const order = [...cells.values()].sort((a, b) => dist(a[0].center, near) - dist(b[0].center, near));
    order.forEach((buildings, i) => { order[i] = { buildings, last: i === order.length - 1 }; });
    for (const c of order) {
      // Landmarks without a building, area walls and signs come with the last block.
      const w = Object.assign(Object.create(r), { tileSize: 1e9, unfinished: !c.last, map: { ...map, buildings: c.buildings }, areas: { ...all, far: new Bucket(1e9), walls: c.last ? all.walls : [], signs: c.last ? all.signs : [] } });
      buildBuildings(w); fresh(); await rest();
    }
    buildStreet(r); namePlates(r, r.plates); fresh(); this.lakes = null;
    return all.stats;
  }

  // Writes the colours of the day or the night into the given meshes.
  paint(list) {
    const k = this.dark, colors = [], c = new THREE.Color(), n = new THREE.Color();
    for (const [name, i] of this.slots) {
      const m = name.match(/^(wall|roof)(\d+)$/), own = this.customColors?.get(name);
      if (own) { const dark = this.customNight.get(name); c.set(own); n.set(dark || own); if (!dark) n.multiplyScalar(0.33); }
      else { const of = p => m ? p[m[1] + 's'][m[2]] : p[name]; c.set(of(DAY)); n.set(of(NIGHT)); }
      c.lerp(n, k);
      colors.push(c.r * 65535, c.g * 65535, c.b * 65535);
    }
    for (const { g, slot } of list) {
      const a = g.attributes.color, o = a.array;
      for (let i = 0, k = 0; i < slot.length; i++) { const s = slot[i] * 3; o[k++] = colors[s]; o[k++] = colors[s + 1]; o[k++] = colors[s + 2]; }
      a.needsUpdate = true;
    }
  }

  // From 0, full day, to 1, night. In between, the sky warms and the lamps come on.
  setNight(level) {
    const k = this.dark = Number(level), low = Math.sin(Math.PI * Math.min(1, k * 1.25)), lamps = Math.min(1, k * 1.6);
    this.night = k > 0.5; this.paint(this.painted); if (this.lampGlow) this.lampGlow.value = 0.72 * lamps * (k > 0.2);
    const mix = (c, name, warm, much = 0) => c.set(DAY[name]).lerp(new THREE.Color(NIGHT[name]), k).lerp(new THREE.Color(warm ?? 0), low * much), between = name => DAY[name] + (NIGHT[name] - DAY[name]) * k;
    mix(this.sky.material.uniforms.top.value, 'skyTop', 0x6a5f9a, 0.35); mix(this.sky.material.uniforms.low.value, 'skyLow', 0xffa45e, 0.7);
    this.scene.fog.color.copy(this.sky.material.uniforms.low.value);
    mix(this.hemi.color, 'fill'); mix(this.hemi.groundColor, 'bounce'); this.hemi.intensity = between('fillPower');
    mix(this.sun.color, 'sun', 0xffb070, 0.6); this.sun.intensity = between('sunPower');
    for (const m of this.wallMats) { m.emissive.set(k ? 0xffffff : 0); m.emissiveIntensity = 0.75 * lamps; }
    this.shadowStale = true;
  }

  // Keep sky, sun and shadows centred on what the camera looks at.
  follow(camera, focus, reach) {
    this.sky.position.copy(camera.position); this.detail(camera.position);
    const step = reach / 16, x = Math.round(focus.x / step) * step, z = Math.round(focus.z / step) * step;
    if (this.shadowStale || x !== this.shadowX || z !== this.shadowZ || reach !== this.shadowReach) {
      // The scene stands still, so shadows are redrawn only when the view moves on.
      this.shadowX = x; this.shadowZ = z; this.shadowReach = reach; this.shadowStale = false; this.shadowDirty = true;
    }
    this.sun.target.position.set(x, 0, z); this.sun.position.set(x - 260, 420, z + 200);
    const s = this.sun.shadow.camera;
    if (s.right !== reach) { s.left = s.bottom = -reach; s.right = s.top = reach; s.near = 1; s.far = 1200; s.updateProjectionMatrix(); }
    const far = camera.position.y;
    if (far < 3) { this.scene.fog.near = 220; this.scene.fog.far = 1100; } else { this.scene.fog.near = 260 + far * 2.2; this.scene.fog.far = 1700 + far * 5; }
  }
}
