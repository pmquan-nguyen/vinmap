// Low-rise zones San Hô, Ngọc Trai, Sao Biển and Biển Hồ. Each zone has its own roof shape, colours and openings,
// so that a rider can tell them apart. Sources and guesses are listed in NOTES.md.
const ZONES = {
  'San Hô': { walls: ['ochre', 'ivory', 'straw'], roof: 'darkTile', shop: 'darkTile', leafs: 'teak', frame: 'ivory', rail: 'teak', roofShape: 'tiers' },
  'Ngọc Trai': { walls: ['ivory', 'pearl', 'shell'], roof: 'terracotta', shop: 'terracottaPale', leafs: 'sky', frame: 'pearl', rail: 'pearl', roofShape: 'mansard' },
  'Sao Biển': { walls: ['pearl', 'pearl', 'chalk'], roof: 'seaTile', shop: 'seaPale', leafs: 'glassBlue', frame: 'chalk', rail: 'seaTile', roofShape: 'gable' },
  'Biển Hồ': { walls: ['mist', 'pearl', 'mist'], roof: 'jade', shop: 'jadePale', leafs: 'glassBlue', frame: 'pearl', rail: 'jade', roofShape: 'hip' },
};
const NAMES = Object.keys(ZONES);

export default {
  id: 'part-09',
  colors: {
    ochre: '#f2d59a', ivory: '#fbf0d9', straw: '#f0e0b8', darkTile: '#75564c', teak: '#8a5a3a',
    pearl: '#fbfaf5', shell: '#f6e3d0', terracotta: '#cf5a41', terracottaPale: '#e0b0a0', sky: '#4f93c4',
    chalk: '#eaf2f5', seaTile: '#3b7fb2', seaPale: '#a9c6d8', glassBlue: ['#7fb0c6', '#ffd48a'],
    mist: '#e6efec', jade: '#4f9488', jadePale: '#b3cec7',
    deck: '#e3c79f', kerb: '#f4efe2', net: '#f2f4f5', post: '#5d6873', shade: '#f7f3ea', shadeBlue: '#3b8fc0', slide: '#e2574c', slideRoof: '#f0b83a',
  },
  views: [
    { name: 'above', at: [105.9500, 20.9955], distance: 900, look: 0, tilt: 0.6 },
    { name: 'san-ho', at: [105.9477, 20.9913], distance: 300, look: 0, tilt: 0.8, night: true },
    { name: 'ngoc-trai', at: [105.9478, 20.9965], distance: 330, look: 0, tilt: 0.75 },
    { name: 'sao-bien', at: [105.9558, 20.9971], distance: 260, look: 0, tilt: 0.8, night: true },
    { name: 'bien-ho', at: [105.9510, 20.9990], distance: 300, look: 0, tilt: 0.75 },
    { name: 'san-ho-street', at: [105.946453, 20.99132], street: true, look: 31 },
    { name: 'ngoc-trai-street', at: [105.946231, 20.996923], street: true, look: 54 },
    { name: 'sao-bien-street', at: [105.953838, 20.996254], street: true, look: 38, night: true },
    { name: 'sao-bien-sign', at: [105.95442, 20.99712], street: true, look: 128 },
    { name: 'sao-bien-fronts', at: [105.9552, 20.9966], distance: 130, look: 330, tilt: 1 },
    { name: 'ngoc-trai-pool', at: [105.9486, 20.9948], distance: 130, look: 0, tilt: 0.95 },
  ],
  build(a) {
    const T = a.THREE;
    // --- geometry helpers ---
    const area = r => { let s = 0; r.forEach((p, i) => { const q = r[(i + r.length - 1) % r.length]; s += q.x * p.z - p.x * q.z; }); return s / 2; };
    const sides = ring => {
      const r = area(ring) > 0 ? [...ring].reverse() : ring;
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: -dz, nz: dx }; });
    };
    // Tightest rectangle along one of the walls; at(u, v) runs along its long side and its short side.
    const rect = ring => {
      let best = null;
      for (const { dx, dz, l } of sides(ring)) {
        if (l < 1) continue;
        const u = ring.map(p => p.x * dx + p.z * dz), v = ring.map(p => p.z * dx - p.x * dz), u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), size = (u1 - u0) * (v1 - v0);
        if (!best || size < best.size - 0.01) best = { size, dx, dz, w: u1 - u0, h: v1 - v0, cu: (u0 + u1) / 2, cv: (v0 + v1) / 2 };
      }
      const { dx, dz, w, h, cu, cv, size } = best, swap = h > w, spot = (u, v) => ({ x: (cu + u) * dx - (cv + v) * dz, z: (cu + u) * dz + (cv + v) * dx });
      return { L: Math.max(w, h), S: Math.min(w, h), fill: Math.abs(area(ring)) / size, at: swap ? (u, v) => spot(v, u) : spot };
    };
    const solid = tris => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tris.flat(2), 3)); g.computeVertexNormals(); return g; };
    // Triangles from polygons, each turned to face away from the middle of the shape.
    const hull = (faces, mid) => solid(faces.flatMap(f => {
      const [p, q, r] = f, u = q.map((c, i) => c - p[i]), v = r.map((c, i) => c - p[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const g = n[0] * (p[0] - mid[0]) + n[1] * (p[1] - mid[1]) + n[2] * (p[2] - mid[2]) < 0 ? [...f].reverse() : f;
      return g.slice(2).map((_, i) => [g[0], g[i + 1], g[i + 2]]);
    }));
    const loop = (o, l, s, y) => [[-l, -s], [l, -s], [l, s], [-l, s]].map(([u, v]) => { const p = o.at(u, v); return [p.x, y, p.z]; });
    const band = (lo, hi) => lo.map((p, i) => { const j = (i + 1) % 4; return [p, lo[j], hi[j], hi[i]]; });
    const hip = (o, l, s, y, rise) => {
      const b = loop(o, l, s, y), k = Math.max(0.01, l - s), e = [o.at(-k, 0), o.at(k, 0)].map(p => [p.x, y + rise, p.z]);
      return [[b[0], b[1], e[1], e[0]], [b[2], b[3], e[0], e[1]], [b[1], b[2], e[1]], [b[3], b[0], e[0]]];
    };
    const mid = (o, y) => { const p = o.at(0, 0); return [p.x, y, p.z]; };

    // --- openings and fittings, all facing north before they are turned ---
    const arch = (w, h, n = 4) => {     // upright rectangle with a half-round top, base in the middle at the origin
      const r = w / 2, pts = [[-r, 0], [r, 0]];
      for (let i = 0; i <= n; i++) pts.push([Math.cos(i / n * Math.PI) * r, h - r + Math.sin(i / n * Math.PI) * r]);
      return solid(pts.slice(2).map((p, i) => [pts[0], pts[i + 1], p].map(([x, y]) => [x, y, 0])).filter(t => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) > 1e-6).map(t => [t[0], t[2], t[1]]));
    };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    // A box without the face against the wall (its +z side) and, if asked, without its underside.
    const stuck = (w, h, d, under = true) => { const g = box(w, h, d).toNonIndexed(), p = [...g.attributes.position.array], out = []; for (let i = 0; i < p.length; i += 9) { const t = [0, 1, 2].map(k => p.slice(i + k * 3, i + k * 3 + 3)); if (t.every(q => q[2] > 0) || (!under && t.every(q => q[1] < 0))) continue; out.push(t); } return solid(out); };
    const DOOR = arch(2.1, 3.3), DOORWAY = arch(2.8, 3.75), WINDOW = arch(1.35, 2.3), SURROUND = arch(1.95, 2.7), GABLE = arch(3.6, 3.2, 6), EYE = arch(1.5, 1.7);
    const BALCONY = stuck(1, 1.05, 1.1), POST = stuck(0.4, 2.5, 0.4, false);

    // --- the houses ---
    const lowRise = a.buildings(b => !b.name && b.height > 6 && b.height < 20 && !['roof', 'shelter', 'parking'].includes(b.kind) && Math.abs(area(b.outer)) > 35);
    const zoned = lowRise.filter(b => b.zone);
    // Some houses inside a zone carry no zone name in the data: they follow the neighbour within 45 m.
    const zoneOf = b => {
      if (b.zone) return b.zone;
      let best = null, d = 45; for (const o of zoned) { const e = a.dist(o.center, b.center); if (e < d) { d = e; best = o; } }
      return best && best.zone;
    };
    const offRoad = (p, gap) => { const r = a.roadNear(p, 20); return !r || (r.d > r.road.width / 2 + gap && !a.roadsNear(p, 20).filter(w => !w.tunnel && w.pts.some((q, i) => i && toLine(p, w.pts[i - 1], q) < w.width / 2 + gap)).length); };
    const toLine = (p, q, s) => { const x = s.x - q.x, z = s.z - q.z, t = Math.min(1, Math.max(0, ((p.x - q.x) * x + (p.z - q.z) * z) / (x * x + z * z || 1))); return Math.hypot(p.x - q.x - t * x, p.z - q.z - t * z); };
    const onLand = (p, gap) => !a.buildingAt(p) && offRoad(p, gap);
    const street = b => {               // the wall that looks at the nearest street
      let best = null;
      for (const s of sides(b.outer)) {
        if (s.l < 4.5) continue;
        const m = { x: (s.p.x + s.q.x) / 2, z: (s.p.z + s.q.z) / 2 };
        for (const r of [6, 9, 13, 18]) {
          if (!a.roadNear({ x: m.x + s.nx * 3, z: m.z + s.nz * 3 }, r)) continue;
          if (!best || r < best.r || (r === best.r && s.l > best.l)) best = { ...s, r, m };
          break;
        }
      }
      return best;
    };
    lowRise.forEach((b, i) => {
      if (a.landmarks(m => m.building === b).length) return;
      const zone = zoneOf(b), Z = ZONES[zone];
      if (!Z) return;
      const size = Math.abs(area(b.outer)), row = b.home ? b.home === 'shophouse' : b.kind === 'terrace' || size > 330, o = rect(b.outer), top = b.height;
      if (row) {
        a.restyle(b.id, { roof: Z.shop, accent: Z.frame });
        // Attic rooms on the roof, one for every two shop units.
        if (o.fill > 0.8 && o.S > 9) { const n = Math.floor(o.L / 11); for (let k = 0; k < n; k++) { const p = o.at((k + 0.5) / n * o.L - o.L / 2, 0), turn = Math.atan2(o.at(1, 0).z - o.at(0, 0).z, o.at(1, 0).x - o.at(0, 0).x) * 180 / Math.PI; if (a.inside(p, b.outer) && !b.holes.some(h => a.inside(p, h))) a.near(stuck(5, 2.6, Math.min(7, o.S * 0.5), false), Z.walls[k % 3], { ...p, y: top + 1.3, turn }); } }
        return;
      }
      if (zone === 'Biển Hồ') return;   // its few small houses are older village homes beside the new streets
      const cut = Math.min(1.2, o.S * 0.2), wall = Z.walls[i % 3], neat = o.fill > 0.66, l = o.L / 2, s = o.S / 2;
      a.restyle(b.id, { wall, roof: Z.roof, accent: Z.frame, ...(neat && Z.roofShape === 'mansard' ? { shape: 'flat' } : {}) });
      if (neat && Z.roofShape === 'mansard') a.far(hull([...band(loop(o, l + 0.6, s + 0.6, top), loop(o, l - cut, s - cut, top + 2.9)), loop(o, l - cut, s - cut, top + 2.9)], mid(o, top + 1)), Z.roof);
      if (neat && Z.roofShape === 'tiers') {
        const y = top + Math.min(4, Math.max(1.2, o.S * 0.32)) * 0.5, u = l * 0.6, v = s * 0.5;
        a.far(hull(band(loop(o, u, v, y), loop(o, u, v, y + 1.5)), mid(o, y + 0.7)), wall);
        a.far(hull(hip(o, u + 0.7, v + 0.7, y + 1.5, 2.6), mid(o, y + 1.5)), Z.roof);
      }
      const f = street(b);
      if (!f || b.fronts || !offRoad({ x: f.m.x + f.nx, z: f.m.z + f.nz }, 0.3)) return;
      const turn = Math.atan2(f.nx, -f.nz) * 180 / Math.PI, spot = (d, out) => ({ x: f.m.x + f.dx * d + f.nx * out, z: f.m.z + f.dz * d + f.nz * out, turn });
      if (Z.roofShape === 'gable') { a.far(GABLE, Z.frame, { ...spot(0, 0.62), y: top - 0.4 }); a.near(EYE, Z.leafs, { ...spot(0, 0.7), y: top + 0.5 }); }
      a.near(DOORWAY, Z.frame, { ...spot(0, 0.06), y: 0 }); a.near(DOOR, Z.leafs, { ...spot(0, 0.12), y: 0 });
      const d = Math.min(3.4, f.l / 2 - 1.2);
      if (d > 1.4) for (const e of [-d, d]) { a.near(SURROUND, Z.frame, { ...spot(e, 0.06), y: 4.3 }); a.near(WINDOW, Z.leafs, { ...spot(e, 0.12), y: 4.5 }); }
      if (f.l > 5.5) { const w = Math.min(f.l - 1, 6.4), q = spot(0, 0.55); a.near(BALCONY, Z.rail, { ...q, y: 8, scale: [w, 1, 1] }); }
      // Sao Biển: arched garden gates, where there is room between the house and the pavement.
      if (zone === 'Sao Biển') { const g = spot(0, 3); if ([-1.4, 0, 1.4].every(k => onLand(spot(k, 3), 0.5))) { for (const e of [-1.4, 1.4]) a.near(POST, Z.frame, { ...spot(e, 3), y: 1.25 }); a.near(box(3.4, 0.45, 0.5), Z.rail, { ...g, y: 2.7 }); } }
    });

    // --- shared gardens: pools, courts, playgrounds ---
    const near = (p, d) => { let best = null; for (const b of zoned) { const e = a.dist(p, b.center); if (e < d) { d = e; best = b.zone; } } return best; };
    const middle = r => ({ x: r.reduce((s, p) => s + p.x, 0) / r.length, z: r.reduce((s, p) => s + p.z, 0) / r.length });
    const grow = (ring, d) => { const s = sides(ring); return s.map((e, i) => { const p = s[(i + s.length - 1) % s.length], x = p.nx + e.nx, z = p.nz + e.nz, k = Math.max(0.5, (x * x + z * z) / 2); return { x: e.p.x + x / k * d, z: e.p.z + z / k * d }; }); };
    const free = p => onLand(p, 0.4) && !a.areas(x => ['water', 'pool', 'pitch'].includes(x.kind) && a.inside(p, x.outer)).length;
    for (const pool of a.areas(x => /^(San Ho Outdoor|Ngoc Trai|Sao Bien) Pool$/.test(x.name))) {
      a.paint(grow(pool.outer, 2.6), 'deck', { holes: [pool.outer] });
      const ring = sides(pool.outer), len = ring.reduce((s, e) => s + e.l, 0); let next = 3, run = 0, k = 0;
      for (const e of ring) { while (next < run + e.l) { const t = next - run, p = { x: e.p.x + e.dx * t + e.nx * 1.7, z: e.p.z + e.dz * t + e.nz * 1.7 }; next += len / 14; if (!free(p)) continue; const turn = Math.atan2(e.nx, -e.nz) * 180 / Math.PI + 180; k++;
        if (k % 2) { a.near(new T.CylinderGeometry(0.06, 0.06, 2.4, 5, 1, true), 'post', { ...p, y: 1.2 }); a.near(new T.ConeGeometry(1.6, 0.7, 8, 1, true), k % 4 === 1 ? 'shade' : 'shadeBlue', { ...p, y: 2.6 }); }
        else a.near(box(0.75, 0.35, 1.9), 'net', { ...p, y: 0.3, turn }); } run += e.l; }
    }
    // The Bien Ho courts belong to the tower gardens of part 05.
    for (const c of a.areas(x => x.kind === 'pitch' && !x.campus && x.class !== 'track' && !/^Bien Ho/.test(x.name))) {
      const m = middle(c.outer);
      if (!NAMES.includes(near(m, 90))) continue;
      const o = rect(c.outer), e = o.at(1, 0), z = o.at(0, 0), turn = Math.atan2(e.z - z.z, e.x - z.x) * 180 / Math.PI;
      if (c.class === 'playground') {
        const w = 1.8; if (!onLand(m, 4)) continue;
        for (const [u, v] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) { const p = o.at(u, v); a.near(new T.CylinderGeometry(0.09, 0.09, 3, 5, 1, true), 'shadeBlue', { ...p, y: 1.5 }); }
        a.near(box(w, 0.15, w), 'slideRoof', { ...z, y: 1.5, turn }); a.near(new T.ConeGeometry(1.7, 1.1, 4, 1, true), 'slideRoof', { ...z, y: 3.5, turn: turn + 45 });
        const p = [[0.9, -0.45, 1.6], [0.9, 0.45, 1.6], [3.6, 0.45, 0.25], [3.6, -0.45, 0.25]].map(([u, v, y]) => { const q = o.at(u, v); return [q.x, y, q.z]; }); a.near(solid([[p[0], p[1], p[2]], [p[0], p[2], p[3]]]), 'slide');
      } else if (/Tennis Court|Volley|Badminton|Pickle/i.test(c.name) && !/Table/i.test(c.name)) {
        const tall = /Volley/i.test(c.name) ? 2.4 : /Badminton/i.test(c.name) ? 1.55 : 1, v = o.S * 0.4, deep = Math.min(0.9, tall - 0.1);
        a.near(new T.PlaneGeometry(v * 2, deep), 'net', { ...z, y: tall - deep / 2, turn: turn + 90 });
        for (const k of [-v, v]) a.near(new T.CylinderGeometry(0.07, 0.07, tall + 0.1, 5, 1, true), 'post', { ...o.at(0, k), y: tall / 2 });
      } else if (/Basket/i.test(c.name)) {
        for (const k of o.L > 20 ? [-1, 1] : [1]) { const q = o.at(k * (o.L / 2 - 0.8), 0); a.near(new T.CylinderGeometry(0.1, 0.1, 3.2, 5, 1, true), 'post', { ...q, y: 1.6 }); a.near(box(0.12, 1.1, 1.8), 'net', { ...o.at(k * (o.L / 2 - 1.2), 0), y: 3.3, turn }); }
      }
    }
    // A name board for each zone, on the verge where its main inner street meets the avenue. Read from both directions.
    for (const [text, lon, lat, turn] of [['SAN HÔ', 105.946334, 20.990908, 121], ['NGỌC TRAI', 105.948544, 20.99618, 53], ['SAO BIỂN', 105.954585, 20.997016, 128], ['BIỂN HỒ', 105.952094, 21.001211, 128]]) {
      const p = a.at(lon, lat), t = turn * Math.PI / 180;
      for (const k of [0, 180]) a.sign(text, { ...p, y: 2.7, turn: turn + k, height: 1.2 });
      for (const k of [-1.9, 1.9]) a.near(new T.CylinderGeometry(0.1, 0.1, 3.9, 6, 1, true), 'post', { x: p.x + Math.cos(t) * k, z: p.z + Math.sin(t) * k, y: 1.95 });
    }
    // The canal lake inside Ngọc Trai gets a pale stone edge.
    for (const w of a.areas(x => x.kind === 'water' && !x.name && !x.campus && Math.abs(area(x.outer)) > 30000 && near(middle(x.outer), 150) === 'Ngọc Trai')) a.paint(grow(w.outer, 1.1), 'kerb', { holes: [w.outer] });
  },
};
