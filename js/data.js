// Loads the map files and turns GeoJSON into plain objects in world metres.
import { setOrigin, toWorld, centroid } from './geo.js';

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const rings = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const lines = g => !g ? [] : g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
const ring = r => { const p = r.map(toWorld); const a = p[0], b = p.at(-1); if (p.length > 1 && Math.hypot(a.x - b.x, a.z - b.z) < 0.01) p.pop(); return p; };

const ROAD_WIDTH = { motorway: 15, trunk: 14, primary: 13, secondary: 11, tertiary: 9, unclassified: 7, residential: 6.5, living_street: 5.5, service: 4.5, pedestrian: 5, footway: 2, path: 1.6, steps: 2, cycleway: 2.2, track: 3 };
const NONE = { features: [] };
const TYPICAL_HEIGHT = { house: 11, detached: 11, villa: 11, terrace: 14, residential: 14, apartments: 75, dormitory: 30, university: 20, school: 14, hospital: 26, retail: 10, commercial: 16, kiosk: 3.5, roof: 5, garage: 3, guardhouse: 3.2, hut: 3 };

// A part of the map that is fetched later, such as Trâu Quỳ: its roads first, the rest once somebody comes near.
export async function loadRegion(config, id, names) {
  const files = await Promise.all(names.map(n => json(`data/${id}/${n}.json`)));
  return read(config, Object.fromEntries(names.map((n, i) => [n, files[i]])));
}

export async function loadMap(onProgress = () => {}) {
  let done = 0;
  const get = name => json(`data/${name}.json`).catch(e => {
    if (name === 'roads' || name === 'buildings') throw e;
    console.warn('Map file missing:', e.message);
    return { features: [] };
  }).then(d => { onProgress(++done / 5); return d; });
  // All at once: on a phone every round trip counts.
  const [config, sizes, roads, buildings, areas, places, landmarks] = await Promise.all([json('data/config.json'), json('data/shops.json').catch(() => ({})), ...['roads', 'buildings', 'areas', 'places', 'landmarks'].map(get)]);
  setOrigin(...config.origin);
  return Object.assign(read(config, { roads, buildings, areas, places, landmarks }), { sizes });
}

function read(config, { roads = NONE, buildings = NONE, areas = NONE, places = NONE, landmarks = NONE }) {
  const map = { config, roads: [], buildings: [], areas: [], gates: [], stops: [], places: [], landmarks: [] };

  for (const { properties: p, geometry } of roads.features)
    for (const l of lines(geometry)) {
      const kind = p.highway || 'residential', base = kind.replace(/_link$/, '');
      map.roads.push({
        id: p.id, name: p.name || '', kind, pts: l.map(toWorld), width: num(p.width) || ROAD_WIDTH[base] || 5,
        oneway: p.oneway === 'yes' ? 1 : p.oneway === '-1' ? -1 : 0, motorcycle: p.motorcycle, foot: p.foot, tunnel: !!p.tunnel,
        walkOnly: ['footway', 'path', 'steps', 'pedestrian', 'cycleway', 'corridor'].includes(base),
      });
    }
  for (const { properties: p, geometry } of buildings.features)
    for (const poly of rings(geometry)) {
      const levels = num(p.levels ?? p['building:levels']);
      const outer = ring(poly[0]);
      if (outer.length < 3) continue;
      map.buildings.push({
        id: p.osm_id || p.id, whole: p.part_of_osm_id || p.osm_id, name: p.name || '', name_en: p.name_en || '', kind: p.building || 'yes', campus: !!p.campus, zone: p.zone || null, home: p.home_type || null, use: p.function || null, use_vi: p.function_label || '', use_en: p.function_label_en || '', rough: p.outline === 'approximate', status: p.status || '',
        outer, holes: poly.slice(1).map(ring).filter(r => r.length > 2),
        height: config.heights?.[p.osm_id || p.id] || num(p.height) || (levels ? levels * 3.4 + 1 : TYPICAL_HEIGHT[p.building] || 11),
        base: num(p.min_height) || 0, center: centroid(outer),
      });
    }
  for (const { properties: p, geometry } of areas.features) {
    if (geometry?.type === 'Point') {
      const at = toWorld(geometry.coordinates);
      if (p.kind === 'bus_stop') map.stops.push({ ...at, name: p.name || '' });
      if (p.kind === 'gate') map.gates.push({ ...at, access: p.access, foot: p.foot, on_road: p.on_road });
    }
    for (const poly of rings(geometry)) {
      const outer = ring(poly[0]);
      if (outer.length > 2) map.areas.push({ kind: p.kind || 'grass', id: p.osm_id, class: p.class, campus: p.campus, name: p.name || '', name_en: p.name_en || '', outer, holes: poly.slice(1).map(ring).filter(r => r.length > 2) });
    }
  }
  for (const { properties: p, geometry } of landmarks.features) {
    const poly = rings(geometry)[0], at = geometry.type === 'Point' ? toWorld(geometry.coordinates) : poly && centroid(ring(poly[0]));
    if (!at) continue;
    const m = { ...p, ...at, model: config.models?.[p.id] || null, sign: config.signs?.[p.id], front: p.id.startsWith('vinuni') ? config.campusFront : undefined };
    // A stepped building arrives in pieces; its tallest piece carries the model.
    const pieces = p.building_id ? map.buildings.filter(b => b.id === p.building_id || b.whole === p.building_id) : [];
    for (const b of pieces) b.landmark = m;
    m.building = pieces.sort((a, b) => b.height - a.height)[0] || null;
    if (m.building?.campus) m.name = m.name.replace(/^Nhà (?=[A-Z]\b)/, 'Tòa ');
    if (m.building) { const { center, use, use_vi, use_en, rough } = m.building; Object.assign(m, center, { use, use_vi, use_en, rough }); }
    // A cluster of towers sits at the middle of its buildings and lends them its colours.
    if (p.building_ids) {
      const own = map.buildings.filter(b => p.building_ids.includes(b.id) || p.building_ids.includes(b.whole));
      for (const b of own) b.cluster = m;
      if (own.length) Object.assign(m, { x: own.reduce((s, b) => s + b.center.x, 0) / own.length, z: own.reduce((s, b) => s + b.center.z, 0) / own.length });
    }
    map.landmarks.push(m);
  }
  for (const m of map.landmarks) {
    const to = map.landmarks.find(o => o.id === config.faces?.[m.id]);
    if (to) m.snap = true, m.front = Math.atan2(to.x - m.x, m.z - to.z) * 180 / Math.PI;
    if (m.kind === 'lake') for (const a of map.areas) { if (a.id === m.osm_id) a.color = m.wall_color; if (a.id === m.sand_osm_id) a.color = m.sand_color; }
  }
  for (const { properties: p, geometry } of places.features)
    if (geometry?.type === 'Point') map.places.push({ ...p, id: String(p.id), ...toWorld(geometry.coordinates), lonlat: geometry.coordinates });
  return map;
}
