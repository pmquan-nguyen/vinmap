// Builds the 3D scene from the loaded map.
import * as THREE from 'three';
import { Grid, inRing, closestOnSegment, dist, rng } from './geo.js';
import { Bucket, TILE, vert, flatPolygon, ribbon } from './shapes.js';
import { buildBuildings } from './buildings.js';
import { drawCourts, buildStreet, palmGeometry } from './street.js';

export const DAY = {
  skyTop: 0x4aa8dc, skyLow: 0xdff1f4, ground: 0xe9e2d0, road: 0x79828e, roadEdge: 0xf6f3ea, walk: 0xd9c7a8, mark: 0xffffff, gold: 0xf2b632,
  water: 0x35b6c4, grass: 0x9ecb6b, park: 0x8fc263, wood: 0x74ad55, sand: 0xf6e3b0, pitch: 0x5fae6b, parking: 0xb9bdc2, plaza: 0xeed9bd, pool: 0x5fd3e6, campus: 0xe9e4cd, construction: 0xe3c9a4, cemetery: 0xcfd3b8, stadium: 0xd98f6a, fountain: 0x8fe0ee,
  walls: [0xfff6e6, 0xf7e3cc, 0xf3efe7, 0xe9d3ba, 0xfbead6, 0xe5e3dc], roofs: [0xd9774f, 0xc96a4a, 0xb9c0c6, 0xe0a070], flatRoof: 0xd8d3c8,
  leaf: 0x5c9e47, trunk: 0x8a6a4a, sun: 0xfff1d6, sunPower: 2.35, fill: 0xdcefff, bounce: 0xe0d2b4, fillPower: 1.85, lit: 0,
  villaRed: 0xcf6a45, villaSlate: 0x6f8797, villaClay: 0xb9674f, villaSand: 0xd9a066, villaTeal: 0x6d9a94, cream: 0xfff3df, white: 0xfbfaf5, stone: 0xe4d6c0, blush: 0xf4dccb,
  tower1: 0xf4efe6, tower2: 0xeee3d3, tower3: 0xe2e6e8, tower4: 0xf6ead9, accentBlue: 0x7fa9bf, accentClay: 0xc98a68, accentSlate: 0x7c8894, accentGold: 0xd6b27a, podium: 0xcfc6b8, slab: 0xf7f4ee, plant: 0xbfc4c6,
  awn0: 0xd8463a, awn1: 0x2f8f6b, awn2: 0x2f6fb0, awn3: 0xe9b23c, awn4: 0xf2efe8, awn5: 0x8c5a3c, crane: 0xf0b429, screen: 0x2c4f9e,
  tennis: 0x3f7fb5, basketball: 0xc9713f, volleyball: 0xd9994e, badminton: 0x3e9a6a, tabletennis: 0x4a9aa0, football: 0x58ad55, pickleball: 0x5a74b8, playground: 0xe0a45f, shelter: 0x2f7f86,
  lab: 0xe57a6f, classroom: 0x6f83dd, library: 0xf0bf45, office: 0x4fb783, canteen: 0xa77bd8, dormitory: 0x5aa9e6, sports: 0x3fa9ad, hall: 0x8c97a5, hotel: 0xe07fb4, garage: 0x9aa4ae,
};
export const NIGHT = {
  skyTop: 0x0b1a33, skyLow: 0x2c4465, ground: 0x2c3442, road: 0x4a5464, roadEdge: 0x77818f, walk: 0x4d4c50, mark: 0xc9d2dd, gold: 0xd9a441,
  water: 0x14495f, grass: 0x2f4d3a, park: 0x2b4a37, wood: 0x25412f, sand: 0x57523f, pitch: 0x2b5a45, parking: 0x414a58, plaza: 0x4b4844, pool: 0x1f6e85, campus: 0x343f43, construction: 0x484038, cemetery: 0x353d3c, stadium: 0x5c433c, fountain: 0x2b7f96,
  walls: [0x7d8493, 0x777c8a, 0x838996, 0x6f7583, 0x80838d, 0x747b8a], roofs: [0x6e4a42, 0x654440, 0x59616d, 0x70574c], flatRoof: 0x565e6b,
  leaf: 0x35583c, trunk: 0x40372f, sun: 0xaec6ff, sunPower: 1.1, fill: 0x8fb0e8, bounce: 0x39404d, fillPower: 1.5, lit: 1,
  villaRed: 0x623c38, villaSlate: 0x3a4961, villaClay: 0x593b3d, villaSand: 0x675449, villaTeal: 0x395160, cream: 0x777885, white: 0x757c90, stone: 0x6b6c76, blush: 0x726e7b,
  tower1: 0x727789, tower2: 0x6f717f, tower3: 0x6a738a, tower4: 0x737482, accentBlue: 0x415875, accentClay: 0x604a4a, accentSlate: 0x404960, accentGold: 0x655c53, podium: 0x626572, slab: 0x73798d, plant: 0x5c6479,
  awn0: 0x662c33, awn1: 0x1f4c4b, awn2: 0x1f3e6e, awn3: 0x6d5c34, awn4: 0x71778a, awn5: 0x463534, crane: 0x705d2a, screen: 0x1e3065,
  tennis: 0x264570, basketball: 0x603f35, volleyball: 0x67513d, badminton: 0x26514b, tabletennis: 0x2b5166, football: 0x305a40, pickleball: 0x314172, playground: 0x6a5645, shelter: 0x1f4559,
  lab: 0x804b4d, classroom: 0x454f86, library: 0x866d37, office: 0x356958, canteen: 0x614b84, dormitory: 0x3b628b, sports: 0x2d626d, hall: 0x545969, hotel: 0x35557c, garage: 0x5b606e,
};

const ZONES = /Ngọc Trai|San Hô|Sao Biển|Hải Âu|Biển Hồ|Hải Đăng|Đại Dương/;
const BARE = new Set(['water', 'pool', 'pitch', 'fountain', 'stadium', 'parking', 'construction']);
const FLAT = ['campus', 'construction', 'cemetery', 'park', 'grass', 'wood', 'sand', 'plaza', 'parking', 'stadium', 'pitch', 'water', 'pool', 'fountain'];

export class World {
  constructor(map) {
    this.map = map; this.scene = new THREE.Scene();
    this.slots = new Map(); this.painted = []; this.keepClear = []; this.customColors = new Map();
    this.index();
    this.buildSky(); this.buildGround(); buildBuildings(this); buildStreet(this); this.buildTrees();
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
    for (const t of bucket.tiles.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(Int16Array.from(t.nor, v => v * 32767), 3, true));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(t.uv, 2));
      g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(t.pos.length), 3, true));
      const m = new THREE.Mesh(g, material);
      m.renderOrder = opt.order || 0; m.receiveShadow = true; m.castShadow = !!opt.cast;
      m.matrixAutoUpdate = false;
      this.painted.push({ g, slot: Uint16Array.from(t.slot) });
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
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false, depthTest: false });
    const { x0, z0, x1, z1 } = this.bounds, m = 2500;
    const ground = new Bucket(), t = ground.tile({ x: 0, z: 0 });
    flatPolygon(t, [{ x: x0 - m, z: z0 - m }, { x: x1 + m, z: z0 - m }, { x: x1 + m, z: z1 + m }, { x: x0 - m, z: z1 + m }], [], 0, this.slot('ground'));
    this.emit(ground, mat, { order: -90 });
    for (const a of this.map.areas) if (a.color) this.customColors.set('area' + a.id, a.color);
    FLAT.forEach((kind, i) => {
      const b = new Bucket();
      for (const a of this.map.areas) if (a.kind === kind) flatPolygon(b.tile(a.outer[0]), a.outer, a.holes, 0, this.slot(a.color ? 'area' + a.id : kind));
      this.emit(b, mat, { order: -80 + i });
    });
    drawCourts(this, mat);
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

  buildTrees() {
    const rand = rng(7), spots = this.map.trees.map(p => ({ x: p.x, z: p.z }));
    const free = (p, gap) => {
      if (this.keepClear.some(k => dist(k, p) < k.r)) return false;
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
    // Shade trees beside footpaths inside the development.
    for (const r of this.map.roads) {
      if (!(r.walkOnly || r.kind === 'service') || !this.zoneNear(r.pts[0], 160)) continue;
      let next = 5; const wide = r.walkOnly ? 1.7 : 2.4;
      for (let i = 1, run = 0, side = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1], b = r.pts[i], l = dist(a, b);
        for (; next < run + l; next += 13, side = -side) {
          const k = (next - run) / l, o = (r.width / 2 + wide) * side, p = { x: a.x + (b.x - a.x) * k - (b.z - a.z) / l * o, z: a.z + (b.z - a.z) * k + (b.x - a.x) / l * o };
          if (spots.length < 7500 && free(p, 1.2)) spots.push(p);
        }
        run += l;
      }
    }
    for (const a of [...this.map.areas].sort((p, q) => (q.kind === 'sand') - (p.kind === 'sand'))) {
      const step = { wood: 9, park: 17, grass: 24, sand: 13 }[a.kind];
      if (!step || a.class === 'farmland' || a.campus) continue;
      const xs = a.outer.map(p => p.x), zs = a.outer.map(p => p.z);
      for (let x = Math.min(...xs); x < Math.max(...xs); x += step) for (let z = Math.min(...zs); z < Math.max(...zs); z += step) {
        const p = { x: x + rand() * step, z: z + rand() * step };
        if ((spots.length < 9000 || a.kind === 'sand') && inRing(p, a.outer) && !a.holes.some(h => inRing(p, h)) && free(p, 1.5)) spots.push(p);
      }
    }
    // Palms line the sandy lake shores.
    const sand = this.map.areas.filter(a => a.kind === 'sand');
    const beach = p => { for (const a of this.aGrid.near(p, 14)) if (a.kind === 'sand' && (inRing(p, a.outer) || a.outer.some((q, i) => closestOnSegment(p, q, a.outer[(i + 1) % a.outer.length]).d < 14))) return true; return false; };
    const palms = sand.length ? spots.filter(beach) : [], isPalm = new Set(palms);
    this.palmMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.leafMat = new THREE.MeshLambertMaterial(); this.trunkMat = new THREE.MeshLambertMaterial();
    const crown = new THREE.IcosahedronGeometry(1, 2), simple = new THREE.IcosahedronGeometry(1, 0), trunk = new THREE.CylinderGeometry(0.13, 0.2, 1, 5); trunk.translate(0, 0.5, 0);
    this.treeTiles = [];
    const tiles = new Map(), o = new THREE.Object3D(), tint = new THREE.Color();
    for (const p of spots) { if (isPalm.has(p)) continue; const k = Math.floor(p.x / TILE) + ',' + Math.floor(p.z / TILE); tiles.set(k, [...(tiles.get(k) || []), p]); }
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
    const groups = new Map(), palm = palmGeometry();
    for (const p of palms) { const k = Math.floor(p.x / TILE) + ',' + Math.floor(p.z / TILE); groups.set(k, [...(groups.get(k) || []), p]); }
    for (const list of groups.values()) {
      const m = new THREE.InstancedMesh(palm, this.palmMat, list.length);
      list.forEach((p, i) => { o.position.set(p.x, 0, p.z); o.rotation.set((rand() - 0.5) * 0.14, rand() * 6, (rand() - 0.5) * 0.14); o.scale.setScalar(0.85 + rand() * 0.4); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.castShadow = true; m.computeBoundingSphere(); this.scene.add(m);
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
    for (const m of this.wallMats) { m.emissive.set(on ? 0xffffff : 0); m.emissiveIntensity = on ? 0.75 : 0; }
    this.palmMat.color.set(on ? 0x55606b : 0xffffff); this.shadowStale = true;
  }

  // Keep sky, sun and shadows centred on what the camera looks at.
  follow(camera, focus, reach) {
    this.sky.position.copy(camera.position);
    const step = reach / 16, x = Math.round(focus.x / step) * step, z = Math.round(focus.z / step) * step;
    if (this.shadowStale || x !== this.shadowX || z !== this.shadowZ || reach !== this.shadowReach) {
      // The scene stands still, so shadows are redrawn only when the view moves on.
      this.shadowX = x; this.shadowZ = z; this.shadowReach = reach; this.shadowStale = false; this.shadowDirty = true;
    }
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
