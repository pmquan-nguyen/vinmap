// The shops themselves: each one is set into the wall of its building, facing the street, and its 3D model
// appears there when the map is close. The models are those of the visits in tour/.
import * as THREE from 'three';
import { dist, closestOnSegment, clamp } from './geo.js';
import { sides } from './shapes.js';

// ---------- where each shop is ----------
// The position of a place is often only approximate, so this looks for the wall that suits it best: near the point,
// on a street, wide enough, and not taken by another shop. Shops in the mall go to the outer wall of their own floor.
// Places whose whole building is modelled in js/areas, so no shop model is set into a wall.
const BUILT = new Set(['ensora']);
export function placeVenues(world, places, sizes) {
  const taken = new Map(), mall = world.map.landmarks.find(l => l.kind === 'mall')?.building;
  const order = places.filter(p => sizes[p.id] && !BUILT.has(p.id)).sort((a, b) => !!world.buildingAt(b) - !!world.buildingAt(a));
  for (const p of order) {
    const [w, d, h, photo] = sizes[p.id], inMall = mall && p.inside?.startsWith('Vincom'), level = inMall ? Math.max(1, parseInt(p.floor) || 1) : 1;
    const own = inMall ? mall : world.buildingAt(p); let best = null;
    for (const b of inMall ? [mall] : new Set(world.bGrid.near(p, 45))) {
      if (b.base > 0.5 || b.height < 3.4 || b.kind === 'roof') continue;
      sides(b.outer).forEach((s, edge) => {
        const room = s.l - 0.5, k = Math.min(1, room / w, (b.height - 0.2) / (h + 0.6)); if (k < 0.5) return;
        const c = closestOnSegment(p, s.a, s.b), away = c.d; if (!inMall && away > 45) return;
        const half = w * k / 2, busy = taken.get(b.id + '|' + edge + '|' + level) || [], along = clamp(dist(s.a, c), half + 0.25, s.l - half - 0.25);
        // The free spot on this wall that is nearest to the point.
        const spots = [along, ...busy.flatMap(([f, t]) => [f - half - 0.4, t + half + 0.4])].filter(m => m >= half + 0.2 && m <= s.l - half - 0.2 && busy.every(([f, t]) => m + half + 0.3 < f || m - half - 0.3 > t));
        for (const m of spots) {
          const at = o => ({ x: s.a.x + s.dx * m + s.nx * o, z: s.a.z + s.dz * m + s.nz * o }), out = at(3);
          if ([1, 3, 5.5].some(o => world.buildingAt(at(o)))) continue;
          const r = world.roadNear(out, 28), facing = r && ((r.x - out.x) * s.nx + (r.z - out.z) * s.nz) / (r.d || 1);
          const street = !r ? 30 : (r.road.walkOnly ? 7 : 0) + Math.max(0, r.d - r.road.width / 2 - 4) * 0.5 + (facing < 0.3 && r.d > 1 ? 9 : 0);
          const score = away * (inMall ? 0.1 : 1) + Math.abs(m - along) * 0.6 + street + (1 - k) * 14 + (own && b !== own ? 14 : 0);
          if (!best || score < best.score) best = { score, b, edge, m, half, k, s, at };
        }
      });
    }
    p.photo = !!photo;
    if (!best) {
      // An open-air place, or one far from any building, stands on its own at the edge of the street.
      if (inMall) continue;
      const r = world.roadNear(p, 60), l = r?.d || 1, nx = r ? (r.x - p.x) / l : 0, nz = r ? (r.z - p.z) / l : 1, far = r ? Math.max(0, r.road.width / 2 + 4 - r.d) : 0;
      p.venue = { x: p.x - nx * far, z: p.z - nz * far, nx, nz, y: 0, k: 1, w, d, h, b: null }; continue;
    }
    const { b, edge, m, half, k, s, at } = best, key = b.id + '|' + edge + '|' + level;
    if (!taken.has(key)) taken.set(key, []);
    taken.get(key).push([m - half, m + half]);
    if (level === 1) ((b.fronts ??= {})[edge] ??= []).push([m - half, m + half]);
    const { x, z } = at(0);
    p.venue = { x, z, nx: s.nx, nz: s.nz, y: level > 1 ? Math.min(5.6 + (level - 2) * 4.7, b.height - (h + 0.7) * k) : 0, k, w, d, h, b };
  }
}

// ---------- the models ----------
const glow = { value: 0.2 };
const lit = m => { m.onBeforeCompile = s => { s.uniforms.glow = glow; s.fragmentShader = 'uniform float glow;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * glow;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'venue'; return m; };
const SHOWN = 5, KEPT = 9;

export class Venues {
  constructor(world, places) {
    this.world = world; this.list = places.filter(p => p.venue); this.live = new Map(); this.want = []; this.built = 0; this.refs = Array.from({ length: KEPT }, (_, i) => i + 1);
    this.portal = [
      // An opening in the wall. First it is marked where nothing stands in front of it, then the wall behind the mark loses its depth.
      ref => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: ref, stencilZPass: THREE.ReplaceStencilOp }),
      ref => new THREE.ShaderMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc,
        vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' }),
    ];
  }
  night(on) { glow.value = on ? 0.62 : 0.2; }
  // The scripts and the data of the models are only fetched once somebody comes close.
  load() {
    return this.loading ??= (async () => {
      const [kit, hand, data, photos, models] = await Promise.all([import('../tour/js/kit.js'), import('../tour/js/shops.js'), import('../tour/js/model.js'), ...['photos', 'models'].map(f => fetch(`tour/${f}.json`).then(r => r.json()))]);
      await Promise.race([Promise.all(['800 40px "Be Vietnam Pro"', '600 40px "Be Vietnam Pro"', '700 40px "Charm"', '800 40px "Baloo 2"', '700 40px "Oswald"'].map(f => document.fonts.load(f, 'Phở Quán Hải Sản'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
      this.Kit = kit.Kit; this.shops = new Map([...models, ...photos].map(m => [m.id, data.asShop(m)])); for (const s of hand.SHOPS) this.shops.set(s.place, { ...s, hand: true });
      this.ready = true; this.onReady?.();
    })().catch(e => { console.warn('Shop models did not load', e); this.loading = null; this.retry = performance.now() + 8000; });
  }
  // Which shops should be there for this camera. Returns true while there is still one to build.
  update(camera, focus, range, now, calm) {
    if (range > 330) { for (const v of this.live.values()) v.group.visible = false; this.want = []; return false; }
    if (!this.ready) { if (!(this.retry > now)) this.load(); return false; }
    if (now - (this.looked || 0) > 120 || now < this.looked) {
      this.looked = now;
      const reach = clamp(range * 0.75, 28, 70), eye = camera.position;
      this.want = range > 150 ? [] : this.list.map(p => ({ p, d: Math.hypot(p.venue.x - focus.x, p.venue.z - focus.z) })).filter(({ p, d }) => d < reach && (eye.x - p.venue.x) * p.venue.nx + (eye.z - p.venue.z) * p.venue.nz > 0.5).sort((a, b) => a.d - b.d).slice(0, SHOWN).map(q => q.p);
      for (const [p, v] of this.live) v.group.visible = this.want.includes(p);
    }
    const next = this.want.find(p => !this.live.has(p)); if (!next) return false;
    // Building one takes a moment, so wait for the fingers to rest, but not for long.
    if (calm || now - this.built > 700) { this.built = now; this.build(next, now); this.changed = true; }
    return this.want.some(p => !this.live.has(p));
  }
  shown(p) { return !!this.live.get(p)?.group.visible; }
  drop(p) { const v = this.live.get(p); this.world.scene.remove(v.group); for (const d of v.trash) d.dispose(); this.refs.push(v.ref); this.live.delete(p); }
  build(p) {
    for (const q of this.live.keys()) { if (this.live.size < KEPT) break; if (!this.want.includes(q)) this.drop(q); }
    const shop = this.shops.get(p.id), v = p.venue, ref = this.refs.pop(), kit = new this.Kit(), group = new THREE.Group(), trash = [];
    shop.build(kit); kit.finish(); kit.group.updateMatrixWorld(true);
    // Only what belongs to the shop is kept: the room behind the opening, and what stands or hangs in front of it.
    const top = shop.hand ? 3.75 : v.h + 0.6, wide = v.w / 2 + 0.25, free = !v.b, high = shop.hand && v.b?.height > 10 ? 9.3 : top - 0.12, upstairs = v.y > 0;
    const inside = { stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc }, mats = new Map();
    const material = (m, back) => {
      const key = m.uuid + back; if (mats.has(key)) return mats.get(key);
      const c = m.clone(); Object.assign(c, back ? inside : {}, { fog: false }); if (c.isMeshLambertMaterial) lit(c); mats.set(key, c); trash.push(c); return c;
    };
    const add = (g, m, back) => { const o = new THREE.Mesh(g, material(m, back)); o.renderOrder = back ? 7 + (m.transparent ? 1 : 0) : 5; o.matrixAutoUpdate = false; group.add(o); trash.push(g); return o; };
    for (const o of kit.group.children) {
      if (!o.isMesh) continue;
      const g = o.geometry, P = g.attributes.position;
      if (o.material.map) {
        g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld), y = (b.min.y + b.max.y) / 2, z = (b.min.z + b.max.z) / 2, back = !free && z < 0.02;
        if (back ? y > top : y > high || upstairs && z > 0.5 || b.max.y < 0.06 || Math.abs(b.min.x + b.max.x) / 2 > wide + 0.6) continue;
        trash.push(o.material.map); add(g, o.material, back).matrix.copy(o.matrixWorld); continue;
      }
      for (const back of free ? [false] : [true, false]) {
        const keep = [];
        for (let i = 0; i < P.count; i += 3) {
          const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
          if (!free && z < 0.005 !== back || (back ? Math.abs(x) > wide || y > top + 0.1 : Math.abs(x) > wide + 0.6 || y > high || upstairs && z > 0.5)) continue;
          keep.push(i);
        }
        if (!keep.length) continue;
        const n = new THREE.BufferGeometry();
        for (const name of ['position', 'normal', 'color']) { const from = g.attributes[name].array, to = new Float32Array(keep.length * 9); keep.forEach((i, j) => to.set(from.subarray(i * 3, i * 3 + 9), j * 9)); n.setAttribute(name, new THREE.BufferAttribute(to, 3)); }
        add(n, o.material, back);
      }
      g.dispose();
    }
    if (!free) { const hole = new THREE.PlaneGeometry(v.w, top); hole.translate(0, top / 2, 0.02); trash.push(hole);
    this.portal.forEach((make, i) => { const m = make(ref), o = new THREE.Mesh(hole, m); o.renderOrder = 5.2 + i * 0.2; trash.push(m); group.add(o); }); }
    group.position.set(v.x + v.nx * 0.03, v.y, v.z + v.nz * 0.03); group.rotation.y = Math.atan2(v.nx, v.nz); group.scale.set(v.k, v.k, v.k);
    this.world.scene.add(group); group.updateMatrixWorld(true); this.live.set(p, { group, trash, ref });
  }
}

// ---------- seeing past the buildings in front ----------
// Cuts away the buildings between the camera and what it looks at, but only while something is in the way.
export class Cutaway {
  constructor(world) { this.world = world; this.plane = new THREE.Plane(); this.on = false; }
  update(camera, at, active) {
    let cut = null;
    if (active) {
      const dx = camera.position.x - at.x, dz = camera.position.z - at.z, far = Math.hypot(dx, dz) || 1, ux = dx / far, uz = dz / far, rise = (camera.position.y - 1.5) / far, own = this.world.buildingAt(at);
      for (let d = 2; d < far; d += 1.5) { const b = this.world.buildingAt({ x: at.x + ux * d, z: at.z + uz * d }); if (b && b !== own && b.height > 1.5 + rise * d) { cut = d - 1.5; break; } }
      if (cut !== null) this.plane.set(new THREE.Vector3(-ux, 0, -uz), (at.x + ux * cut) * ux + (at.z + uz * cut) * uz);
    }
    if (this.on !== (cut !== null)) { this.on = cut !== null; for (const m of this.world.solidMats) m.clippingPlanes = this.on ? [this.plane] : null; }
  }
}
