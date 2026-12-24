// Builds the 3D scene from the loaded map.
import * as THREE from 'three';
import { Grid, inRing, ringArea, closestOnSegment, dist, rng, clamp } from './geo.js';
import { decorate } from './landmarks.js';

export const DAY = {
  skyTop: 0x4aa8dc, skyLow: 0xdff1f4, ground: 0xe9e2d0, road: 0x79828e, roadEdge: 0xf6f3ea, walk: 0xd9c7a8, mark: 0xffffff, gold: 0xf2b632,
  water: 0x35b6c4, grass: 0x9ecb6b, park: 0x8fc263, wood: 0x74ad55, sand: 0xf6e3b0, pitch: 0x5fae6b, parking: 0xb9bdc2, plaza: 0xeed9bd, pool: 0x5fd3e6, campus: 0xe9e4cd, construction: 0xe3c9a4, cemetery: 0xcfd3b8, stadium: 0xd98f6a, fountain: 0x8fe0ee,
  walls: [0xfff6e6, 0xf7e3cc, 0xf3efe7, 0xe9d3ba, 0xfbead6, 0xe5e3dc], roofs: [0xd9774f, 0xc96a4a, 0xb9c0c6, 0xe0a070], flatRoof: 0xd8d3c8,
  leaf: 0x5c9e47, trunk: 0x8a6a4a, sun: 0xfff1d6, sunPower: 2.5, fill: 0xdcefff, bounce: 0xcbb994, fillPower: 1.55, lit: 0,
};
export const NIGHT = {
  skyTop: 0x0b1a33, skyLow: 0x2c4465, ground: 0x2c3442, road: 0x4a5464, roadEdge: 0x77818f, walk: 0x4d4c50, mark: 0xc9d2dd, gold: 0xd9a441,
  water: 0x14495f, grass: 0x2f4d3a, park: 0x2b4a37, wood: 0x25412f, sand: 0x57523f, pitch: 0x2b5a45, parking: 0x414a58, plaza: 0x4b4844, pool: 0x1f6e85, campus: 0x343f43, construction: 0x484038, cemetery: 0x353d3c, stadium: 0x5c433c, fountain: 0x2b7f96,
  walls: [0x7d8493, 0x777c8a, 0x838996, 0x6f7583, 0x80838d, 0x747b8a], roofs: [0x6e4a42, 0x654440, 0x59616d, 0x70574c], flatRoof: 0x565e6b,
  leaf: 0x35583c, trunk: 0x40372f, sun: 0xaec6ff, sunPower: 1.1, fill: 0x8fb0e8, bounce: 0x39404d, fillPower: 1.5, lit: 1,
};

const TILE = 300;
const BARE = new Set(['water', 'pool', 'pitch', 'fountain', 'stadium', 'parking', 'construction']);
const FLAT = ['campus', 'construction', 'cemetery', 'park', 'grass', 'wood', 'sand', 'plaza', 'parking', 'stadium', 'pitch', 'water', 'pool', 'fountain'];

// Collects triangles per tile, then turns each tile into one mesh.
class Bucket {
  constructor() { this.tiles = new Map(); }
  tile(p) {
    const k = Math.floor(p.x / TILE) + ',' + Math.floor(p.z / TILE);
    if (!this.tiles.has(k)) this.tiles.set(k, { pos: [], nor: [], uv: [], slot: [] });
    return this.tiles.get(k);
  }
}
function vert(t, x, y, z, nx, ny, nz, u, v, slot) { t.pos.push(x, y, z); t.nor.push(nx, ny, nz); t.uv.push(u, v); t.slot.push(slot); }

function flatPolygon(t, outer, holes, y, slot) {
  const c = outer.map(p => new THREE.Vector2(p.x, p.z)), h = holes.map(r => r.map(p => new THREE.Vector2(p.x, p.z)));
  if (THREE.ShapeUtils.isClockWise(c)) c.reverse();
  for (const r of h) if (!THREE.ShapeUtils.isClockWise(r)) r.reverse();
  const all = [c, ...h].flat();
  for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(c, h))
    for (const i of [a, d, b]) vert(t, all[i].x, y, all[i].y, 0, 1, 0, 0, 0, slot);
}

// Flat ribbon along a line, with a round cap at each vertex so corners join.
function ribbon(t, pts, w, y, slot) {
  const h = w / 2;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = dist(a, b);
    if (l < 0.01) continue;
    const nx = -(b.z - a.z) / l * h, nz = (b.x - a.x) / l * h;
    const q = [[a.x + nx, a.z + nz], [b.x + nx, b.z + nz], [b.x - nx, b.z - nz], [a.x - nx, a.z - nz]];
    for (const k of [0, 1, 2, 0, 2, 3]) vert(t, q[k][0], y, q[k][1], 0, 1, 0, 0, 0, slot);
  }
  for (const p of pts) for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2, b = (k + 1) / 10 * Math.PI * 2;
    vert(t, p.x, y, p.z, 0, 1, 0, 0, 0, slot);
    vert(t, p.x + Math.sin(b) * h, y, p.z + Math.cos(b) * h, 0, 1, 0, 0, 0, slot);
    vert(t, p.x + Math.sin(a) * h, y, p.z + Math.cos(a) * h, 0, 1, 0, 0, 0, slot);
  }
}

function walls(t, r, y0, y1, slot, outward) {
  const n = r.length, sign = (ringArea(r) > 0) === outward ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const a = sign > 0 ? r[i] : r[(i + 1) % n], b = sign > 0 ? r[(i + 1) % n] : r[i], l = dist(a, b);
    if (l < 0.05) continue;
    const nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
    const u = Math.max(1, Math.round(l / 3.4)), v0 = y0 / 3.4, v1 = y0 / 3.4 + Math.max(1, Math.round((y1 - y0) / 3.4));
    const q = [[a, y0, 0, v0], [b, y0, u, v0], [b, y1, u, v1], [a, y0, 0, v0], [b, y1, u, v1], [a, y1, 0, v1]];
    const s = l < 2.4 || y1 - y0 < 2.6;    // too small for a window
    for (const [p, y, uu, vv] of q) vert(t, p.x, y, p.z, nx, 0, nz, s ? 0.02 : uu, s ? 0.02 : vv, slot);
  }
}

function windowTexture(lit) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 128, 128);
  if (!lit) {
    g.fillStyle = 'rgba(120,100,80,.18)'; g.fillRect(0, 122, 128, 6);
    g.fillStyle = '#8fb3c4'; g.fillRect(34, 34, 60, 62);
    g.fillStyle = '#b9d6e0'; g.beginPath(); g.moveTo(34, 34); g.lineTo(80, 34); g.lineTo(34, 84); g.fill();
    g.fillStyle = '#fff'; g.fillRect(62, 34, 4, 62);
    g.fillStyle = 'rgba(90,70,50,.25)'; g.fillRect(30, 96, 68, 5);
  } else { g.fillStyle = '#ffcf7a'; g.fillRect(34, 34, 28, 62); g.fillRect(66, 34, 28, 62); }
  const x = new THREE.CanvasTexture(c);
  x.wrapS = x.wrapT = THREE.RepeatWrapping; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
  return x;
}

export class World {
  constructor(map) {
    this.map = map; this.scene = new THREE.Scene();
    this.slots = new Map(); this.painted = [];
    this.index();
    this.buildSky(); this.buildGround(); this.buildBuildings(); this.buildTrees();
    this.setNight(false);
  }

  index() {
    this.bGrid = new Grid(40); this.rGrid = new Grid(40); this.aGrid = new Grid(80);
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const r of this.map.roads) for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i];
      this.rGrid.add({ a, b, r }, Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z));
      x0 = Math.min(x0, a.x, b.x); x1 = Math.max(x1, a.x, b.x); z0 = Math.min(z0, a.z, b.z); z1 = Math.max(z1, a.z, b.z);
    }
    this.bounds = { x0, z0, x1, z1 };
    for (const a of this.map.areas) {
      const xs = a.outer.map(p => p.x), zs = a.outer.map(p => p.z);
      this.aGrid.add(a, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    }
    for (const b of this.map.buildings) {
      const xs = b.outer.map(p => p.x), zs = b.outer.map(p => p.z);
      this.bGrid.add(b, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    }
  }
  buildingAt(p) { for (const b of this.bGrid.near(p, 0.1)) if (b.base < 3 && inRing(p, b.outer) && !b.holes.some(h => inRing(p, h))) return b; return null; }
  roadNear(p, r = 30) {
    let best = null;
    for (const s of this.rGrid.near(p, r)) { const c = closestOnSegment(p, s.a, s.b); if (!best || c.d < best.d) best = { d: c.d, road: s.r }; }
    return best && best.d <= r ? best : null;
  }

  // Meshes carry a slot number per vertex instead of a colour, so that day and
  // night only need the colours rewritten.
  slot(name) { if (!this.slots.has(name)) this.slots.set(name, this.slots.size); return this.slots.get(name); }
  emit(bucket, material, opt = {}) {
    for (const t of bucket.tiles.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(t.nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(t.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(t.pos.length), 3));
      const m = new THREE.Mesh(g, material);
      m.renderOrder = opt.order || 0; m.receiveShadow = true; m.castShadow = !!opt.cast;
      m.matrixAutoUpdate = false;
      this.painted.push({ g, slot: t.slot });
      this.scene.add(m);
    }
  }

  buildSky() {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: 'varying float h; void main(){ h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 top, low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0., .55, h)), 1.);\n#include <colorspace_fragment>\n}',
    }));
    this.sky.scale.setScalar(3000); this.sky.renderOrder = -100; this.sky.frustumCulled = false;
    this.scene.add(this.sky);
    this.scene.fog = new THREE.Fog(0xffffff, 250, 1800);
    this.hemi = new THREE.HemisphereLight(); this.sun = new THREE.DirectionalLight();
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.4;
    this.scene.add(this.hemi, this.sun, this.sun.target);
  }

  // Ground layers are all at height 0 and painted back to front without a depth
  // test, which avoids flicker between them when seen from far away.
  buildGround() {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false, depthTest: false });
    const { x0, z0, x1, z1 } = this.bounds, m = 2500;
    const ground = new Bucket(), t = ground.tile({ x: 0, z: 0 });
    flatPolygon(t, [{ x: x0 - m, z: z0 - m }, { x: x1 + m, z: z0 - m }, { x: x1 + m, z: z1 + m }, { x: x0 - m, z: z1 + m }], [], 0, this.slot('ground'));
    this.emit(ground, mat, { order: -90 });
    FLAT.forEach((kind, i) => {
      const b = new Bucket();
      for (const a of this.map.areas) if (a.kind === kind) flatPolygon(b.tile(a.outer[0]), a.outer, a.holes, 0, this.slot(kind));
      this.emit(b, mat, { order: -80 + i });
    });
    const edge = new Bucket(), walk = new Bucket(), road = new Bucket(), mark = new Bucket();
    for (const r of this.map.roads) {
      if (r.tunnel || r.pts.length < 2) continue;
      if (r.walkOnly) { ribbon(walk.tile(r.pts[0]), r.pts, r.width, 0, this.slot('walk')); continue; }
      ribbon(edge.tile(r.pts[0]), r.pts, r.width + (r.kind === 'service' ? 0.8 : 3), 0, this.slot('roadEdge'));
      ribbon(road.tile(r.pts[0]), r.pts, r.width, 0, this.slot('road'));
      if (r.width >= 6) this.dashes(mark.tile(r.pts[0]), r);
    }
    this.emit(edge, mat, { order: -60 }); this.emit(walk, mat, { order: -59 });
    this.emit(road, mat, { order: -58 }); this.emit(mark, mat, { order: -57 });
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

  buildBuildings() {
    this.wallMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: windowTexture(false), emissiveMap: windowTexture(true), emissive: 0x000000 });
    const roofMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const w = new Bucket(), r = new Bucket();
    this.map.buildings.forEach((b, i) => {
      const own = b.landmark, t = w.tile(b.center), u = r.tile(b.center), key = own ? 'lm' + b.id : 'wall' + (i * 7 % DAY.walls.length);
      if (own) this.custom(b, own);
      const wall = this.slot(own ? key + 'w' : key), top = this.slot(own ? key + 'r' : 'flatRoof');
      const canopy = b.kind === 'roof', y0 = canopy ? Math.max(b.base, b.height - 0.6) : b.base;
      walls(t, b.outer, y0, b.height, wall, true);
      for (const h of b.holes) walls(t, h, y0, b.height, wall, false);
      if (own?.model && own.building === b) { flatPolygon(u, b.outer, b.holes, b.height, top); decorate(u, b, own, { wall, top, gold: this.slot('gold') }); }
      else if (!canopy && !own && b.outer.length === 4 && !b.holes.length && b.height < 18 && Math.abs(ringArea(b.outer)) < 420)
        this.hipRoof(u, b, own ? top : this.slot('roof' + (i * 5 % DAY.roofs.length)));
      else {
        flatPolygon(u, b.outer, b.holes, b.height, top);
        if (!canopy && b.height > 6) { walls(u, b.outer, b.height, b.height + 0.9, wall, true); walls(u, b.outer, b.height, b.height + 0.9, wall, false); }
      }
    });
    for (const m of this.map.landmarks) if (m.model && !m.building) {
      this.custom(m, m);
      decorate(r.tile(m), { center: m, height: 0 }, m, { wall: this.slot('lm' + m.id + 'w'), top: this.slot('lm' + m.id + 'r'), gold: this.slot('gold') });
    }
    this.emit(w, this.wallMat, { cast: true }); this.emit(r, roofMat, { cast: true });
  }
  custom(b, lm) {
    this.customColors ??= new Map();
    this.customColors.set('lm' + b.id + 'w', lm.wall_color || '#f6e9d2');
    this.customColors.set('lm' + b.id + 'r', lm.roof_color || '#b5593c');
  }
  hipRoof(t, b, slot) {
    const r = ringArea(b.outer) > 0 ? b.outer : [...b.outer].reverse();
    const long = dist(r[0], r[1]) >= dist(r[1], r[2]) ? 0 : 1, q = [0, 1, 2, 3].map(i => r[(i + long) % 4]);
    const mid = (a, c) => ({ x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 });
    const e0 = mid(q[3], q[0]), e1 = mid(q[1], q[2]), w = dist(q[1], q[2]), l = dist(e0, e1), k = clamp(w / 2 / l, 0, 0.45);
    const y = b.height, top = y + clamp(w * 0.32, 1.2, 4);
    const a = { x: e0.x + (e1.x - e0.x) * k, z: e0.z + (e1.z - e0.z) * k }, c = { x: e1.x + (e0.x - e1.x) * k, z: e1.z + (e0.z - e1.z) * k };
    const tri = (...v) => {
      const [p, s, u] = v.map(([o, h]) => new THREE.Vector3(o.x, h, o.z)), n = s.clone().sub(p).cross(u.clone().sub(p)).normalize(), f = n.y < 0;
      if (f) n.negate();
      for (const o of f ? [p, u, s] : [p, s, u]) vert(t, o.x, o.y, o.z, n.x, n.y, n.z, 0, 0, slot);
    };
    tri([q[0], y], [q[1], y], [c, top]); tri([q[0], y], [c, top], [a, top]);
    tri([q[2], y], [q[3], y], [a, top]); tri([q[2], y], [a, top], [c, top]);
    tri([q[3], y], [q[0], y], [a, top]); tri([q[1], y], [q[2], y], [c, top]);
  }

  buildTrees() {
    const rand = rng(7), spots = this.map.trees.map(p => ({ x: p.x, z: p.z }));
    const free = (p, gap) => {
      for (const a of this.aGrid.near(p, 0.1)) if ((BARE.has(a.kind) || a.campus) && inRing(p, a.outer)) return false;
      for (const s of this.rGrid.near(p, 14)) if (closestOnSegment(p, s.a, s.b).d < s.r.width / 2 + gap) return false;
      for (const b of this.bGrid.near(p, 4)) { if (inRing(p, b.outer)) return false; for (let i = 0; i < b.outer.length; i++) if (closestOnSegment(p, b.outer[i], b.outer[(i + 1) % b.outer.length]).d < 2.5) return false; }
      return true;
    };
    // Mapped trees come first. The rest are decoration outside the campus, not surveyed positions.
    for (const r of this.map.roads) {
      if (r.walkOnly || r.kind === 'service' || r.tunnel) continue;
      let next = 8;
      for (let i = 1, run = 0; i < r.pts.length; i++) {
        const a = r.pts[i - 1], b = r.pts[i], l = dist(a, b);
        for (; next < run + l; next += 15) {
          const k = (next - run) / l, o = r.width / 2 + 2.9;
          for (const s of [-1, 1]) { const p = { x: a.x + (b.x - a.x) * k - (b.z - a.z) / l * o * s, z: a.z + (b.z - a.z) * k + (b.x - a.x) / l * o * s }; if (free(p, 1.8)) spots.push(p); }
        }
        run += l;
      }
    }
    for (const a of this.map.areas) {
      const step = { wood: 9, park: 17, grass: 24 }[a.kind];
      if (!step || a.class === 'farmland' || a.campus) continue;
      const xs = a.outer.map(p => p.x), zs = a.outer.map(p => p.z);
      for (let x = Math.min(...xs); x < Math.max(...xs); x += step) for (let z = Math.min(...zs); z < Math.max(...zs); z += step) {
        const p = { x: x + rand() * step, z: z + rand() * step };
        if (spots.length < 6000 && inRing(p, a.outer) && !a.holes.some(h => inRing(p, h)) && free(p, 1.5)) spots.push(p);
      }
    }
    this.leafMat = new THREE.MeshLambertMaterial(); this.trunkMat = new THREE.MeshLambertMaterial();
    const crown = new THREE.IcosahedronGeometry(1, 2), simple = new THREE.IcosahedronGeometry(1, 0), trunk = new THREE.CylinderGeometry(0.13, 0.2, 1, 5); trunk.translate(0, 0.5, 0);
    this.treeTiles = [];
    const tiles = new Map(), o = new THREE.Object3D(), tint = new THREE.Color();
    for (const p of spots) { const k = Math.floor(p.x / TILE) + ',' + Math.floor(p.z / TILE); tiles.set(k, [...(tiles.get(k) || []), p]); }
    for (const list of tiles.values()) {
      const a = new THREE.InstancedMesh(crown, this.leafMat, list.length), b = new THREE.InstancedMesh(trunk, this.trunkMat, list.length), far = new THREE.InstancedMesh(simple, this.leafMat, list.length);
      list.forEach((p, i) => {
        const h = 2.6 + rand() * 1.6, r = 1.5 + rand() * 1.1;
        o.rotation.set(0, rand() * 6, 0);
        o.position.set(p.x, 0, p.z); o.scale.set(1, h, 1); o.updateMatrix(); b.setMatrixAt(i, o.matrix);
        o.position.y = h + r * 0.7; o.scale.set(r, r * 1.15, r); o.updateMatrix(); a.setMatrixAt(i, o.matrix); far.setMatrixAt(i, o.matrix);
        tint.setHSL(0.27 + rand() * 0.05, 0.25, 0.8 + rand() * 0.2); a.setColorAt(i, tint); far.setColorAt(i, tint);
      });
      a.castShadow = true; b.castShadow = true; for (const m of [a, b, far]) m.computeBoundingSphere();
      this.treeTiles.push({ a, b, far, at: a.boundingSphere.center }); this.scene.add(a, b, far);
    }
  }

  setNight(on) {
    const p = on ? NIGHT : DAY, colors = [], c = new THREE.Color();
    for (const [name, i] of this.slots) {
      const m = name.match(/^(wall|roof)(\d+)$/), own = this.customColors?.get(name);
      if (own) { c.set(own); if (on) c.multiplyScalar(0.33); }
      else c.set(m ? p[m[1] + 's'][m[2]] : p[name]);
      colors[i] = [c.r, c.g, c.b];
    }
    for (const { g, slot } of this.painted) {
      const a = g.attributes.color;
      slot.forEach((s, i) => a.setXYZ(i, ...colors[s]));
      a.needsUpdate = true;
    }
    this.sky.material.uniforms.top.value.set(p.skyTop); this.sky.material.uniforms.low.value.set(p.skyLow);
    this.scene.fog.color.set(p.skyLow);
    this.hemi.color.set(p.fill); this.hemi.groundColor.set(p.bounce); this.hemi.intensity = p.fillPower;
    this.sun.color.set(p.sun); this.sun.intensity = p.sunPower;
    this.leafMat.color.set(p.leaf); this.trunkMat.color.set(p.trunk);
    this.wallMat.emissive.set(on ? 0xffffff : 0); this.wallMat.emissiveIntensity = on ? 0.75 : 0; this.wallMat.needsUpdate = true;
  }

  // Keep sky, sun and shadows centred on what the camera looks at.
  follow(camera, focus, reach) {
    this.sky.position.copy(camera.position);
    const step = reach / 32, x = Math.round(focus.x / step) * step, z = Math.round(focus.z / step) * step;
    this.sun.target.position.set(x, 0, z); this.sun.position.set(x - 260, 420, z + 200);
    const s = this.sun.shadow.camera;
    if (s.right !== reach) { s.left = s.bottom = -reach; s.right = s.top = reach; s.near = 1; s.far = 1200; s.updateProjectionMatrix(); }
    // Round trees near the camera, simple ones further off.
    for (const k of this.treeTiles) {
      const d = k.at.distanceTo(camera.position);
      k.a.visible = d < 330; k.far.visible = !k.a.visible; k.b.visible = d < 1100;
    }
    const far = camera.position.y;
    this.scene.fog.near = 260 + far * 2.2; this.scene.fog.far = 1700 + far * 5;
  }
}
