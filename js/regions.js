// Parts of the map beyond Ocean Park 1. Their roads follow soon after the page opens, so that routes and search cover
// them. Their houses are fetched and built only when the view, the position or the destination comes near.
import { loadRegion } from './data.js';

const PARTS = { 'trau-quy': () => import('./areas/trau-quy/index.js') };
const away = (p, e) => Math.hypot(Math.max(e.x0 - p.x, 0, p.x - e.x1), Math.max(e.z0 - p.z, 0, p.z - e.z1));

export class Regions extends EventTarget {
  constructor(world, rest) { super(); this.world = world; this.map = world.map; this.rest = rest; this.list = this.map.config.regions || []; }
  get pending() { return this.list.some(r => !r.roads); }
  // Which part of the map a point is in, if it is not in Ocean Park 1.
  at(p) { return this.list.find(r => away(p, r.edge) === 0); }

  async loadRoads() {
    for (const r of this.list) if (!r.roads) {
      try {
        const m = await loadRegion(this.map.config, r.id, ['roads', 'areas', 'landmarks', 'places']);
        r.first = m.landmarks; r.places = m.places; this.map.places.push(...m.places); this.map.roads.push(...m.roads); this.map.landmarks.push(...m.landmarks); this.map.gates.push(...m.gates);
        this.world.index({ roads: m.roads, areas: [], buildings: [] }); r.roads = m.roads;
        this.dispatchEvent(new CustomEvent('roads', { detail: r }));
      } catch (e) { console.warn('Roads missing for', r.id, e.message); setTimeout(() => this.loadRoads(), 15000); return; }
    }
  }
  // spots: [{ x, z, reach }], everything that may need the houses around it.
  near(spots) {
    for (const r of this.list) if (r.roads && !r.busy) { const p = spots.find(p => away(p, r.edge) < p.reach); if (p) this.build(r, p); }
  }
  async build(r, p) {
    r.busy = true; const { map, world } = this; let m, parts;
    try { [m, { PARTS: parts }] = await Promise.all([loadRegion(map.config, r.id, ['buildings', 'areas', 'landmarks']), PARTS[r.id]()]); }
    catch (e) { console.warn('Houses missing for', r.id, e.message); setTimeout(() => { r.busy = false; }, 15000); return; }
    m.roads = r.roads; m.gates = [];
    r.stats = await world.addRegion(m, parts, r.places, p, this.rest);
    map.landmarks = map.landmarks.filter(l => !r.first.includes(l)).concat(m.landmarks);
    for (const k of ['buildings', 'areas', 'stops']) map[k].push(...m[k]);
    r.done = true; this.dispatchEvent(new CustomEvent('built', { detail: r }));
  }
}
