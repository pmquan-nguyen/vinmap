// Draws every building in a style that suits it: apartment tower, glass office,
// shophouse row, villa or plain house. Colours are a design choice, not surveyed.
import * as THREE from 'three';
import { Bucket, vert, quad, flatPolygon, walls, sides, grow, box } from './shapes.js';
import { decorate } from './landmarks.js';
import { CAMPUS_COLORS, CAMPUS_NIGHT } from './campus-models.js';
import { toWorld, dist, inRing, ringArea, clamp, closestOnSegment } from './geo.js';
import { DAY } from './world.js';
import { drawWalls } from './areas.js';

const VILLA = {
  'Ngọc Trai': { roof: 'villaRed', walls: ['cream', 'white', 'stone'] }, 'San Hô': { roof: 'villaSlate', walls: ['white', 'cream', 'stone'] },
  'Sao Biển': { roof: 'villaClay', walls: ['blush', 'cream', 'white'] }, 'Hải Âu': { roof: 'villaSand', walls: ['white', 'stone', 'cream'] },
  'Biển Hồ': { roof: 'villaTeal', walls: ['cream', 'white', 'blush'] },
};
const TOWER = [
  [/^(Sapphire )?S1\./, 'tower1', 'accentBlue'], [/^(Sapphire )?S2\./, 'tower2', 'accentClay'], [/^Masteri/, 'tower3', 'accentSlate'],
  [/^(Zenpark|The Pavilion)/, 'tower4', 'accentGold'], [/^/, 'tower1', 'accentSlate'],
];

// Roofs of the narrow houses in the old town: concrete, and sheet metal in a few colours.
const TOWN = ['flatRoof', 'flatRoof', 'plant', 'roof0', 'accentBlue', 'roof2', 'villaSlate'];
const USES = { lab: 1, classroom: 1, library: 1, office: 1, canteen: 1, dormitory: 1, sports: 1, hall: 1, hotel: 1, parking: 1 };

function texture(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const fill = (g, c, ...r) => { g.fillStyle = c; for (let i = 0; i < r.length; i += 4) g.fillRect(r[i], r[i + 1], r[i + 2], r[i + 3]); };
function pane(g, x, y, w, h) {
  fill(g, '#8fb3c4', x, y, w, h); g.fillStyle = '#b9d6e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.75, y); g.lineTo(x, y + h * 0.8); g.fill();
}
// One repeat of each texture is one floor high. The lit version glows at night.
const LOOKS = {
  house: { w: 128, bays: 1, paint(g) { fill(g, '#fff', 0, 0, 128, 128); fill(g, 'rgba(120,100,80,.18)', 0, 122, 128, 6); pane(g, 34, 34, 60, 62); fill(g, '#fff', 62, 34, 4, 62); fill(g, 'rgba(90,70,50,.25)', 30, 96, 68, 5); },
    lit(g) { fill(g, '#ffcf7a', 34, 34, 28, 62, 66, 34, 28, 62); } },
  tower: { w: 512, bays: 4, paint(g) {
    fill(g, '#fff', 0, 0, 512, 128); fill(g, 'rgba(70,80,90,.16)', 0, 120, 512, 8);
    pane(g, 26, 30, 76, 60); fill(g, '#fff', 62, 30, 4, 60);
    fill(g, '#6f8390', 140, 18, 104, 104); pane(g, 152, 26, 80, 70); fill(g, '#f4f6f6', 136, 88, 112, 5, 136, 116, 112, 8); fill(g, 'rgba(244,246,246,.75)', 136, 93, 112, 23);
    pane(g, 282, 30, 76, 60); fill(g, '#fff', 318, 30, 4, 60); pane(g, 410, 44, 34, 40); pane(g, 462, 30, 26, 60);
  }, lit(g) { fill(g, '#ffcf7a', 26, 30, 36, 60, 152, 26, 80, 60); fill(g, '#c9dcff', 410, 44, 34, 40); fill(g, '#ffb862', 322, 30, 36, 60); } },
  glass: { w: 128, bays: 1, paint(g) { fill(g, '#e9f3f7', 0, 0, 128, 128); fill(g, '#c5dbe6', 6, 6, 116, 88); g.fillStyle = '#f6fbfd'; g.beginPath(); g.moveTo(6, 6); g.lineTo(90, 6); g.lineTo(6, 80); g.fill(); fill(g, '#9fb9c6', 0, 98, 128, 26); }, lit(g) { fill(g, '#8fb8e8', 6, 6, 116, 88); } },
  shop: { w: 256, bays: 1.5, paint(g) {
    fill(g, '#fff', 0, 0, 256, 128); fill(g, 'rgba(60,60,60,.25)', 0, 124, 256, 4); fill(g, '#94a1a9', 12, 30, 232, 96); pane(g, 18, 36, 102, 88); pane(g, 128, 36, 60, 88); pane(g, 194, 36, 44, 88); fill(g, '#e8edf0', 122, 30, 5, 98, 189, 30, 4, 98);
  }, lit(g) { fill(g, '#ffdf9a', 18, 36, 102, 88, 128, 36, 60, 88, 194, 36, 44, 88); } },
};

// At night the very bright colours are lamps and lit walls: they keep their brightness in the dark.
function lamps(world, m) {
  world.lampGlow ??= { value: 0 };
  m.onBeforeCompile = s => { s.uniforms.lampGlow = world.lampGlow; s.fragmentShader = 'uniform float lampGlow;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * lampGlow * smoothstep(0.62, 0.9, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'lamps'; return m;
}

export function buildBuildings(world) {
  const { map } = world, slot = n => world.slot(n), B = {};
  // Later parts of the map share the materials of the first.
  const mats = world.wallLooks || {};
  for (const k in LOOKS) {
    const L = LOOKS[k]; B[k] = new Bucket(world.tileSize);
    mats[k] ??= new THREE.MeshLambertMaterial({ vertexColors: true, map: texture(L.w, 128, g => L.paint(g)), emissiveMap: texture(L.w, 128, g => { fill(g, '#000', 0, 0, L.w, 128); L.lit(g); }), emissive: 0x000000 });
  }
  if (!world.wallLooks) { world.wallLooks = mats; world.wallMats = Object.values(mats); world.solidMat = lamps(world, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); }
  const solid = world.areas.far, plates = world.plates || [];
  const custom = (id, lm) => { world.customColors.set('lm' + id + 'w', lm.wall_color || '#f6e9d2'); world.customColors.set('lm' + id + 'r', lm.roof_color || '#b5593c'); };

  // A wall panel with its texture scaled to whole bays of about 3.4 m.
  const panel = (look, s, from, to, y0, y1, color, floors) => {
    const t = B[look].tile(s.a), L = LOOKS[look], p = (d, y) => [s.a.x + s.dx * d, y, s.a.z + s.dz * d], u = Math.max(1, Math.round((to - from) / 3.4)) / L.bays;
    const v = floors ?? Math.max(1, Math.round((y1 - y0) / 3.4));
    quad(t, [p(from, y0), p(to, y0), p(to, y1), p(from, y1)], color, [[0, 0], [u, 0], [u, v], [0, v]]);
  };

  const parapet = (b, y, h, color) => { const u = solid.tile(b.center); walls(u, b.outer, y, y + h, color, true, true); walls(u, b.outer, y, y + h, color, false, true); };
  const canopy = (ring, y, thick, color, tile) => { const u = solid.tile(tile); flatPolygon(u, ring, [], y + thick, color); walls(u, ring, y, y + thick, color, true, true); };

  // A detailed area may give a building colours of its own.
  const styled = (b, k, slot) => b.style?.[k] ?? slot;

  function tower(b) {
    const c = b.cluster, [, wall, accent] = TOWER.find(([re]) => re.test(b.name)), top = b.height, W = styled(b, 'wall', slot(c ? 'lm' + c.id + 'w' : wall)), A = styled(b, 'accent', slot(c ? 'lm' + c.id + 'a' : accent)), base = styled(b, 'base', slot(c?.base_color ? 'lm' + c.id + 'b' : 'podium')), foot = Math.min(4.6, top / 4);
    for (const s of sides(b.outer)) {
      if (s.l < 0.1) continue;
      panel(s.l > 6 ? 'shop' : 'house', s, 0, s.l, 0, foot, base, 1);
      // Long fronts get a coloured strip up the middle.
      const strip = s.l > 16 ? Math.min(7, s.l * 0.28) : 0, m0 = (s.l - strip) / 2;
      if (!strip) panel(s.l > 5 ? 'tower' : 'house', s, 0, s.l, foot, top, W);
      else { panel('tower', s, 0, m0, foot, top, W); panel('house', s, m0, m0 + strip, foot, top, A); panel('tower', s, m0 + strip, s.l, foot, top, W); }
    }
    for (const h of b.holes) walls(B.house.tile(b.center), h, 0, top, W, false);
    flatPolygon(solid.tile(b.center), b.outer, b.holes, top, styled(b, 'roof', slot('flatRoof'))); parapet(b, top, 1.8, A);
    canopy(grow(b.outer, 1.3), foot, 0.45, slot('slab'), b.center);
    const o = box(b.outer);
    if (o) for (const k of [-0.24, 0.24]) {
      const p = o.at(o.w > o.h ? o.w * k : 0, o.w > o.h ? 0 : o.h * k), r = [[-4, -3], [4, -3], [4, 3], [-4, 3]].map(([u, v]) => ({ x: p.x + u * o.dx - v * o.dz, z: p.z + u * o.dz + v * o.dx }));
      if (r.every(q => inRing(q, b.outer))) { const u = solid.tile(p); walls(u, r, top, top + 4.5, slot('plant'), true, true); flatPolygon(u, r, [], top + 4.5, slot('plant')); }
    }
    if (b.name) {
      const text = b.name.replace(/^(Sapphire|The|Masteri Waterfront) /, m => m.startsWith('Mas') ? 'Masteri ' : '');
      sides(b.outer).filter(s => s.l > 9).sort((x, y) => y.l - x.l).slice(0, 5).forEach((s, i) => { if (i < 3) plates.push({ s, text, y: top - 7.5, h: 4 }); plates.push({ s, text, y: foot + 1, h: 1.7 }); });
    }
  }

  function office(b, own) {
    const W = styled(b, 'wall', own ? slot('lm' + b.id + 'w') : slot('tower3'));
    walls(B.glass.tile(b.center), b.outer, b.base, b.height, W, true);
    flatPolygon(solid.tile(b.center), b.outer, b.holes, b.height, styled(b, 'roof', own ? slot('lm' + b.id + 'r') : slot('flatRoof')));
  }

  function mall(b) {
    for (const s of sides(b.outer)) { if (s.l < 0.1) continue; panel('shop', s, 0, s.l, 0, 5.5, slot('white'), 1); panel('glass', s, 0, s.l, 5.5, b.height, styled(b, 'wall', slot('lm' + b.id + 'w'))); }
    flatPolygon(solid.tile(b.center), b.outer, b.holes, b.height, styled(b, 'roof', slot('lm' + b.id + 'r'))); parapet(b, b.height, 1.6, slot('white')); canopy(grow(b.outer, 1.6), 5.5, 0.5, slot('slab'), b.center);
  }

  function shops(b, i, zone) {
    const v = VILLA[zone] || VILLA['San Hô'], foot = 4.2, top = b.height;
    for (const [edge, s] of sides(b.outer).entries()) {
      if (s.l < 0.1) continue;
      const shop = b.fronts?.[edge] || [], front = s.l > 4 && world.roadNear({ x: (s.a.x + s.b.x) / 2 + s.nx * 3, z: (s.a.z + s.b.z) / 2 + s.nz * 3 }, 17), n = front ? Math.max(1, Math.round(s.l / 5.2)) : 1, step = s.l / n;
      for (let k = 0; k < n; k++) {
        const id = Math.floor(Math.abs(s.a.x * 3 + s.a.z * 5)) + k, wall = styled(b, 'wall', slot(v.walls[id % 3]));
        panel(front ? 'shop' : 'house', s, k * step, (k + 1) * step, 0, foot, wall, 1);
        panel('house', s, k * step, (k + 1) * step, foot, top, wall);
        // A shop with a model of its own has its own sign and awning.
        if (front && step > 3 && !shop.some(([f, t]) => f < (k + 1) * step - 0.3 && t > k * step + 0.3)) {
          const at = (d, o, y) => [s.a.x + s.dx * d + s.nx * o, y, s.a.z + s.dz * d + s.nz * o], x0 = k * step + 0.25, x1 = (k + 1) * step - 0.25;
          quad(solid.tile(s.a), [at(x0, 1.5, foot - 0.75), at(x1, 1.5, foot - 0.75), at(x1, 0, foot), at(x0, 0, foot)], slot('awn' + (id * 7 + (id >> 2)) % 6));
        }
      }
    }
    for (const h of b.holes) walls(B.house.tile(b.center), h, 0, top, slot(v.walls[0]), false);
    flatPolygon(solid.tile(b.center), b.outer, b.holes, top, styled(b, 'roof', slot('flatRoof'))); parapet(b, top, 0.9, styled(b, 'accent', styled(b, 'wall', slot(v.walls[i % 3]))));
  }

  function villa(b, i, zone) {
    const v = VILLA[zone] || VILLA['San Hô'], wall = styled(b, 'wall', slot(v.walls[i % 3])), o = box(b.outer), u = solid.tile(b.center);
    walls(B.house.tile(b.center), b.outer, b.base, b.height, wall, true);
    if (o && o.fill > 0.66 && b.style?.shape !== 'flat') hipRoof(u, grow(o.corners, 0.55), b.height, styled(b, 'roof', slot(v.roof)));
    else { flatPolygon(u, b.outer, b.holes, b.height, styled(b, 'roof', slot('flatRoof'))); parapet(b, b.height, 0.9, wall); }
  }

  // Campus buildings: the roof and a band above the ground floor show what the building is for.
  function campus(b, own) {
    const use = slot(b.use === 'parking' ? 'garage' : b.use), wall = styled(b, 'wall', slot(own ? 'lm' + b.id + 'w' : 'cream')), foot = Math.min(4.4, b.height * 0.5), u = solid.tile(b.center);
    for (const s of sides(b.outer)) {
      if (s.l < 0.1) continue;
      if (b.height < 7) { panel('house', s, 0, s.l, b.base, b.height, wall); continue; }
      panel('house', s, 0, s.l, b.base, foot, wall, 1); panel('house', s, 0, s.l, foot, b.height, wall);
    }
    for (const h of b.holes) walls(B.house.tile(b.center), h, b.base, b.height, wall, false);
    if (b.height >= 7) walls(u, grow(b.outer, 0.12), foot - 0.35, foot + 0.45, use, true, true);
    flatPolygon(u, b.outer, b.holes, b.height, use); parapet(b, b.height, 0.9, wall);
    // One name sign on each long wall of the building's main piece.
    const main = own ? own.building === b : !!b.name;
    if (main && b.height < 60) sides(b.outer).filter(s => s.l > 12).sort((x, y) => y.l - x.l).slice(0, 4).forEach(s => plates.push({ s, text: b.name.replace(/ \(.*/, ''), y: foot + 0.8, h: 2 }));
  }

  function plain(b, i, own) {
    const t = B.house.tile(b.center), u = solid.tile(b.center), key = own ? 'lm' + b.id + 'w' : 'wall' + (i * 7 % DAY.walls.length);
    const wall = styled(b, 'wall', slot(key)), top = styled(b, 'roof', slot(own ? 'lm' + b.id + 'r' : world.plainTown ? TOWN[Math.floor(Math.abs(b.center.x * 7 + b.center.z * 3)) % TOWN.length] : 'flatRoof')), open = b.kind === 'roof', y0 = open ? Math.max(b.base, b.height - 0.6) : b.base;
    walls(t, b.outer, y0, b.height, wall, true);
    for (const h of b.holes) walls(t, h, y0, b.height, wall, false);
    if (!open && !own && b.style?.shape !== 'flat' && (!world.plainTown || b.height < 7) && b.outer.length === 4 && !b.holes.length && b.height < 18 && Math.abs(ringArea(b.outer)) < 420) return hipRoof(u, b.outer, b.height, styled(b, 'roof', slot('roof' + (i * 5 % DAY.roofs.length))));
    flatPolygon(u, b.outer, b.holes, b.height, top);
    if (!open && b.height > 6 && (!world.plainTown || own || b.name || Math.abs(ringArea(b.outer)) > 500)) parapet(b, b.height, 0.9, wall);
  }

  function garage(b, own) {
    const deck = styled(b, 'wall', slot(own ? 'lm' + b.id + 'w' : 'slab')), n = Math.max(2, Math.round(b.height / 3.2)), step = b.height / n;
    walls(solid.tile(b.center), grow(b.outer, -1.6), 0, b.height - 0.2, slot('accentSlate'), true, true);
    for (let i = 0; i <= n; i++) { const y = Math.max(0, i * step - 0.4); canopy(b.outer, y, 0.35, deck, b.center); walls(solid.tile(b.center), b.outer, y + 0.35, y + 1.1, deck, true, true); }
  }
  for (const m of map.landmarks) if (m.kind === 'tower_cluster') { custom(m.id, m); world.customColors.set('lm' + m.id + 'a', '#' + new THREE.Color(m.wall_color).lerp(new THREE.Color(m.roof_color), 0.42).getHexString()); if (m.base_color) world.customColors.set('lm' + m.id + 'b', m.base_color); }

  // Models given with "open" stand on the nearest clear ground, since their exact spot is not published.
  const clear = (m, r) => {
    for (let k = 0; k < 260; k++) {
      const a = k * 2.4, d = 3.2 * Math.sqrt(k), p = { x: m.x + Math.cos(a) * d, z: m.z + Math.sin(a) * d };
      if ([...world.bGrid.near(p, r)].some(b => inRing(p, b.outer) || sides(b.outer).some(s => closestOnSegment(p, s.a, s.b).d < r))) continue;
      if ([...world.rGrid.near(p, r)].some(s => !s.r.walkOnly && closestOnSegment(p, s.a, s.b).d < r * 0.7 + s.r.width / 2)) continue;
      if ([...world.aGrid.near(p, r)].some(a => ['pitch', 'water', 'pool'].includes(a.kind) && (inRing(p, a.outer) || sides(a.outer).some(s => closestOnSegment(p, s.a, s.b).d < r)))) continue;
      return p;
    }
    return m;
  };

  map.buildings.forEach((b, i) => {
    // In the old town a landmark without colours of its own looks like any house.
    const own = world.plainTown && !b.landmark?.wall_color && !b.landmark?.model ? null : b.landmark;
    if (own) custom(b.id, own);
    if (b.replaced) return;
    const area = Math.abs(ringArea(b.outer)), zone = b.campus ? null : b.zone;
    if (own?.kind === 'office_tower' || (b.kind === 'office' && b.height > 60)) office(b, own);
    else if (b.campus && b.use in USES) campus(b, own);
    else if (b.kind === 'parking' || own?.kind === 'parking_garage') garage(b, own);
    else if (own?.kind === 'mall') mall(b);
    else if (own) plain(b, i, own);
    else if (b.height > 45) tower(b);
    else if (!VILLA[zone] || b.height < 6 || b.kind === 'roof' || b.kind === 'shelter' || area < 35) plain(b, i);
    else if (b.home ? b.home === 'shophouse' : b.kind === 'terrace' || area > 330) shops(b, i, zone);
    else villa(b, i, zone);
    if (own?.model && own.building === b) decorate(solid.tile(b.center), b, own, { wall: slot('lm' + b.id + 'w'), top: slot('lm' + b.id + 'r'), slot });
  });
  for (const [name, colour] of Object.entries(CAMPUS_COLORS)) world.customColors.set(name, colour);
  for (const [name, colour] of Object.entries(CAMPUS_NIGHT)) world.customNight.set(name, colour);
  if (!world.unfinished) for (const m of map.landmarks) if (m.model && !m.building) {
    custom(m.id, m);
    const at = m.model[0].at ? toWorld(m.model[0].at) : m.model[0].open ? clear(m, m.model[0].open) : m;
    m.stand = at;
    decorate(solid.tile(at), { center: at, height: 0 }, m, { wall: slot('lm' + m.id + 'w'), top: slot('lm' + m.id + 'r'), slot });
  }
  drawWalls(world.areas.walls, B);
  // Signs from the areas: a board whose left end, direction and facing follow from where it stands and looks.
  for (const g of world.areas.signs) {
    const h = g.height || 1.6, l = h * 4 + 1, a = (g.turn || 0) * Math.PI / 180, n = { x: Math.sin(a), z: -Math.cos(a) }, d = { x: n.z, z: -n.x };
    plates.push({ s: { a: { x: g.x - d.x * l / 2, z: g.z - d.z * l / 2 }, dx: d.x, dz: d.z, nx: n.x, nz: n.z, l }, text: g.text, y: g.y || 0, h });
  }
  for (const k in B) world.emit(B[k], mats[k], { cast: true, solid: true });
  world.emit(solid, world.solidMat, { cast: true, solid: true });
  if (world.plates) return;
  world.nearMat = lamps(world, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  world.emit(world.areas.near, world.nearMat, { solid: true, meshes: world.nearMeshes });
  namePlates(world, plates);
  towerSigns(world);
}

function hipRoof(t, ring, y, slot) {
  const r = ringArea(ring) > 0 ? ring : [...ring].reverse();
  const long = dist(r[0], r[1]) >= dist(r[1], r[2]) ? 0 : 1, q = [0, 1, 2, 3].map(i => r[(i + long) % 4]);
  const mid = (a, c) => ({ x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 });
  const e0 = mid(q[3], q[0]), e1 = mid(q[1], q[2]), w = dist(q[1], q[2]), l = dist(e0, e1), k = clamp(w / 2 / l, 0, 0.45);
  const top = y + clamp(w * 0.32, 1.2, 4), a = { x: e0.x + (e1.x - e0.x) * k, z: e0.z + (e1.z - e0.z) * k }, c = { x: e1.x + (e0.x - e1.x) * k, z: e1.z + (e0.z - e1.z) * k };
  const tri = (...v) => {
    const [p, s, u] = v.map(([o, h]) => new THREE.Vector3(o.x, h, o.z)), n = s.clone().sub(p).cross(u.clone().sub(p)).normalize(), f = n.y < 0;
    if (f) n.negate();
    for (const o of f ? [p, u, s] : [p, s, u]) vert(t, o.x, o.y, o.z, n.x, n.y, n.z, 0, 0, slot);
  };
  tri([q[0], y], [q[1], y], [c, top]); tri([q[0], y], [c, top], [a, top]);
  tri([q[2], y], [q[3], y], [a, top]); tri([q[2], y], [a, top], [c, top]);
  tri([q[3], y], [q[0], y], [a, top]); tri([q[1], y], [q[2], y], [c, top]);
}

// The company sign near the top of an office tower, on each long outer wall. Set in data/config.json as "sign".
function towerSigns(world) {
  const b = new Bucket();
  for (const c of world.map.buildings) {
    if (c.landmark?.sign !== 'vinfast') continue;
    for (const s of sides(c.outer)) {
      const m = { x: (s.a.x + s.b.x) / 2 + s.nx * 2, z: (s.a.z + s.b.z) / 2 + s.nz * 2 };
      if (s.l < 18 || c.height < 100 || world.buildingAt(m)) continue;
      const w = Math.min(30, s.l * 0.8), h = w * 0.75, y = c.height - 6 - h, k = s.l / 2, at = (d, yy) => [s.a.x + s.dx * d + s.nx * 0.4, yy, s.a.z + s.dz * d + s.nz * 0.4];
      quad(b.tile(s.a), [at(k - w / 2, y), at(k + w / 2, y), at(k + w / 2, y + h), at(k - w / 2, y + h)], world.slot('mark'));
    }
  }
  if (!b.tiles.size) return;
  const map = texture(512, 384, g => {
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(20,40,60,.55)'; g.lineWidth = 6; g.lineJoin = 'round';
    for (const p of [[[56, 34], [150, 34], [256, 196], [256, 262]], [[456, 34], [362, 34], [256, 196], [256, 262]], [[186, 34], [232, 34], [256, 84], [280, 34], [326, 34], [256, 150]]]) { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); g.fill(); }
    g.font = '800 84px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.strokeText('VINFAST', 256, 356, 480); g.fillText('VINFAST', 256, 356, 480);
  });
  world.emit(b, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }), { solid: true });
}

// Tower names on the walls: large near the roof, small above the entrance.
export function namePlates(world, plates) {
  if (!plates.length) return;
  const names = [...new Set(plates.map(p => p.text))], rows = 32, cols = names.length > 128 ? 8 : names.length > 64 ? 4 : 2;
  if (names.length > rows * cols) console.warn('Too many sign texts:', names.length);
  const tex = texture(cols * 256, 2048, g => {
    fill(g, '#17324d', 0, 0, cols * 256, 2048); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    names.forEach((n, i) => { g.font = '800 46px "Be Vietnam Pro", "Segoe UI", sans-serif'; g.fillText(n, (i % cols + 0.5) * 256, (Math.floor(i / cols) + 0.54) * 64, 240); });
  });
  const b = new Bucket();
  for (const { s, text, y, h } of plates) {
    const i = names.indexOf(text); if (i >= rows * cols) continue;
    const w = Math.min(h * 4, s.l - 1), m = s.l / 2, at = (d, yy) => [s.a.x + s.dx * d + s.nx * 0.25, yy, s.a.z + s.dz * d + s.nz * 0.25];
    const u0 = (i % cols) / cols, u1 = u0 + 1 / cols, v1 = 1 - Math.floor(i / cols) / rows, v0 = v1 - 1 / rows, hh = w / 4;
    quad(b.tile(s.a), [at(m - w / 2, y), at(m + w / 2, y), at(m + w / 2, y + hh), at(m - w / 2, y + hh)], world.slot('mark'), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  }
  world.emit(b, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), { solid: true });
}
