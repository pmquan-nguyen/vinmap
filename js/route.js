// Road graph and shortest-time routing.
import { dist, mix, heading, angleDiff, closestOnSegment, Grid } from './geo.js';

// Typical speeds in km/h. A road missing from a mode's table can't be used by it.
const SPEED = {
  motorbike: { motorway: 0, trunk: 45, primary: 40, secondary: 35, tertiary: 32, unclassified: 26, residential: 24, living_street: 14, service: 16, road: 22, busway: 0, track: 10 },
  foot: { trunk: 4.2, primary: 4.4, secondary: 4.6, tertiary: 4.8, unclassified: 4.8, residential: 4.8, living_street: 5, service: 4.8, road: 4.8, track: 4.5, pedestrian: 5, footway: 5, path: 4.6, steps: 2.4, cycleway: 4.8, corridor: 4 },
};
// Private ways are a last resort: used only when the trip starts or ends behind them.
const PRIVATE_COST = 900;

function speedOn(road, mode) {
  const use = mode === 'foot' ? road.foot : road.motorcycle;
  return use === 'no' ? 0 : SPEED[mode][road.kind.replace(/_link$/, '')] || 0;
}

class Heap {
  constructor() { this.a = []; }
  push(k, v) {
    const a = this.a; let i = a.length; a.push([k, v]);
    while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        let c = 2 * i + 1; if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[i][0] <= a[c][0]) break;
        [a[c], a[i]] = [a[i], a[c]]; i = c;
      }
    }
    return top;
  }
  get size() { return this.a.length; }
}

export class Router {
  constructor(roads, gates, mode) {
    this.mode = mode;
    this.nodes = []; this.out = []; this.segs = [];
    this.grid = new Grid(50);
    const ids = new Map();
    const node = p => {
      const k = Math.round(p.x * 5) + ',' + Math.round(p.z * 5);   // 20 cm
      if (!ids.has(k)) { ids.set(k, this.nodes.length); this.nodes.push({ x: p.x, z: p.z }); this.out.push([]); }
      return ids.get(k);
    };
    for (const road of roads) {
      const v = speedOn(road, mode) / 3.6;
      if (!v) continue;
      const ow = mode === 'foot' ? 0 : road.oneway;
      for (let i = 1; i < road.pts.length; i++) {
        const a = node(road.pts[i - 1]), b = node(road.pts[i]);
        if (a === b) continue;
        const len = dist(this.nodes[a], this.nodes[b]);
        this.segs.push({ a, b, len, v, road, private: (mode === 'foot' ? road.foot : road.motorcycle) === 'private', fwd: ow >= 0, back: ow <= 0 });
      }
    }
    this.gate = new Map();
    for (const g of gates) {
      const id = ids.get(Math.round(g.x * 5) + ',' + Math.round(g.z * 5));
      if (id !== undefined && !(mode === 'foot' && g.foot === 'yes') && (g.access === 'no' || g.access === 'private')) this.gate.set(id, g.access);
    }
    this.segs = this.segs.filter(s => this.gate.get(s.a) !== 'no' && this.gate.get(s.b) !== 'no');
    this.keepMainNetwork();
    for (const s of this.segs) {
      if (s.fwd) this.out[s.a].push({ to: s.b, s });
      if (s.back) this.out[s.b].push({ to: s.a, s });
      const p = this.nodes[s.a], q = this.nodes[s.b];
      this.grid.add(s, Math.min(p.x, q.x), Math.min(p.z, q.z), Math.max(p.x, q.x), Math.max(p.z, q.z));
    }
  }

  // Drop small islands that no route could leave.
  keepMainNetwork() {
    const parent = this.nodes.map((_, i) => i);
    const find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
    for (const s of this.segs) parent[find(s.a)] = find(s.b);
    const total = new Map();
    for (const s of this.segs) total.set(find(s.a), (total.get(find(s.a)) || 0) + s.len);
    const best = [...total].sort((a, b) => b[1] - a[1])[0]?.[0];
    this.segs = this.segs.filter(s => find(s.a) === best);
  }

  snap(p) {
    for (let r = 30; r <= 2000; r *= 2) {
      let best = null;
      for (const s of this.grid.near(p, r)) {
        const c = closestOnSegment(p, this.nodes[s.a], this.nodes[s.b]);
        if (c.d <= r && (!best || c.d < best.d)) best = { ...c, s };
      }
      if (best) return best;
    }
    return null;
  }

  // Dijkstra over nodes. `cost` decides the route and includes the private-way charge;
  // `time` is the honest travel time. Turns add a few seconds for a motorbike.
  search(start, goalNodes) {
    const n = this.nodes.length, cost = new Float64Array(n).fill(Infinity), time = new Float64Array(n), len = new Float64Array(n), prev = new Array(n), heap = new Heap();
    const seed = (id, l) => { const c = l / start.s.v; if (c < cost[id]) { cost[id] = time[id] = c; len[id] = l; prev[id] = { from: -1, h: heading(start, this.nodes[id]), s: start.s }; heap.push(c, id); } };
    const { s, t } = start;
    if (s.fwd) seed(s.b, (1 - t) * s.len);
    if (s.back) seed(s.a, t * s.len);
    const left = goalNodes && new Set(goalNodes);
    while (heap.size) {
      const [c, id] = heap.pop();
      if (c > cost[id]) continue;
      if (left) { left.delete(id); if (!left.size) break; }
      for (const e of this.out[id]) {
        const h = heading(this.nodes[id], this.nodes[e.to]);
        const turn = Math.abs(angleDiff(prev[id].h, h));
        const delay = this.mode === 'foot' ? 0 : turn > 2.6 ? 25 : turn > 0.9 ? 4 : 0;
        const secs = e.s.len / e.s.v + delay;
        const k = c + secs + (this.gate.get(e.to) === 'private' ? PRIVATE_COST : 0) + (e.s.private ? secs * 4 : 0);
        if (k < cost[e.to]) { cost[e.to] = k; time[e.to] = time[id] + secs; len[e.to] = len[id] + e.s.len; prev[e.to] = { from: id, h, s: e.s }; heap.push(k, e.to); }
      }
    }
    return { cost, time, len, prev };
  }

  finish(start, goal, res) {
    const opts = [], g = goal.s;
    if (g === start.s && (goal.t >= start.t ? g.fwd : g.back))
      { const l = Math.abs(goal.t - start.t) * g.len; opts.push({ c: l / g.v, secs: l / g.v, metres: l, node: -1 }); }
    const add = (node, share) => { const c = share * g.len / g.v; opts.push({ c: res.cost[node] + c, secs: res.time[node] + c, metres: res.len[node] + share * g.len, node }); };
    if (g.fwd) add(g.a, goal.t);
    if (g.back) add(g.b, 1 - goal.t);
    return opts.filter(o => isFinite(o.c)).sort((a, b) => a.c - b.c)[0] || null;
  }

  // One search from p, then the way to any target: { secs, metres } along the roads, the same as route() gives, or null
  // where no road gets there. Each target is worked out when it is first asked for.
  from(p) {
    const start = this.snap(p), res = start && this.search(start), known = new Map();
    return q => {
      if (!known.has(q)) { const g = start && this.snap(q), f = g && this.finish(start, g, res); known.set(q, f ? { secs: f.secs, metres: f.metres } : null); }
      return known.get(q);
    };
  }

  route(from, to) {
    const start = this.snap(from), goal = this.snap(to);
    if (!start || !goal) return null;
    const res = this.search(start, [goal.s.a, goal.s.b]);
    const end = this.finish(start, goal, res);
    if (!end) return null;
    const pts = [{ x: goal.x, z: goal.z }], roads = [goal.s.road];
    let gate = false;
    for (let id = end.node; id >= 0; id = res.prev[id].from) { gate ||= this.gate.has(id); pts.push(this.nodes[id]); roads.push(res.prev[id].s.road); }
    pts.push({ x: start.x, z: start.z });
    // roads[i] is the road between pts[i] and pts[i + 1].
    return Object.assign(new Route(pts.reverse(), roads.reverse(), end.secs, to), { gate });
  }
}

export class Route {
  constructor(pts, roads, seconds, dest) {
    this.pts = [pts[0]]; this.roads = [];
    for (let i = 1; i < pts.length; i++)
      if (dist(pts[i], this.pts.at(-1)) > 0.05) { this.pts.push(pts[i]); this.roads.push(roads[i - 1]); }
    if (this.pts.length < 2) { this.pts.push({ x: pts[0].x + 0.1, z: pts[0].z }); this.roads.push(roads[0]); }
    this.at = [0];
    for (let i = 1; i < this.pts.length; i++) this.at.push(this.at[i - 1] + dist(this.pts[i - 1], this.pts[i]));
    this.length = this.at.at(-1);
    this.seconds = seconds;
    this.dest = dest;
    this.lastLeg = dist(this.pts.at(-1), dest);
    this.steps = this.findSteps();
  }

  index(d) {
    let lo = 0, hi = this.at.length - 2;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.at[m] <= d) lo = m; else hi = m - 1; }
    return lo;
  }
  point(d) {
    d = Math.max(0, Math.min(this.length, d));
    const i = this.index(d), l = this.at[i + 1] - this.at[i];
    return mix(this.pts[i], this.pts[i + 1], l ? (d - this.at[i]) / l : 0);
  }
  // Heading taken over a few metres, so the camera turns smoothly through corners.
  heading(d, span = 7) {
    const a = this.point(Math.max(0, Math.min(d - span * 0.3, this.length - span))), b = this.point(Math.min(this.length, Math.max(d + span, span)));
    return dist(a, b) > 0.05 ? heading(a, b) : 0;
  }
  // Nearest position along the route, preferring what lies close to `near`.
  project(p, near = null) {
    let best = null;
    for (let i = 1; i < this.pts.length; i++) {
      const c = closestOnSegment(p, this.pts[i - 1], this.pts[i]);
      const at = this.at[i - 1] + c.t * (this.at[i] - this.at[i - 1]);
      const score = c.d + (near === null ? 0 : Math.abs(at - near) * 0.05);
      if (!best || score < best.score) best = { at, d: c.d, score };
    }
    return best;
  }

  findSteps() {
    const steps = [], name = r => r?.name || '';
    for (let i = 1; i < this.pts.length - 1; i++) {
      const at = this.at[i];
      if (at < 4 || this.length - at < 4) continue;
      const before = heading(this.point(at - 9), this.pts[i]), after = heading(this.pts[i], this.point(at + 9));
      const turn = angleDiff(before, after), abs = Math.abs(turn);
      const changed = name(this.roads[i]) !== name(this.roads[i - 1]);
      if (abs < (changed ? 0.5 : 0.75)) continue;
      const side = turn > 0 ? 'right' : 'left';
      const kind = abs > 2.6 ? 'uturn' : abs < 0.85 ? 'slight_' + side : side;
      const last = steps.at(-1);
      if (last && at - last.at < 14) { if (abs > last.abs) steps[steps.length - 1] = { at, kind, abs, road: name(this.roads[i]) }; continue; }
      steps.push({ at, kind, abs, road: name(this.roads[i]) });
    }
    steps.push({ at: this.length, kind: 'arrive', abs: 0, road: '' });
    return steps;
  }
  next(d) { return this.steps.find(s => s.at > d + 1) || this.steps.at(-1); }
}
