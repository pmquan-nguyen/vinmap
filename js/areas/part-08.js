// Part 08: the Hải Âu low-rise zone, its walking street, park, sports courts and car park, and the Vinmec site.
// Every shape stands on an outline from the map data. See NOTES.md for what follows a source and what is a guess.

const GARAGE = 'w1145184186', STREET = 'w1296794247', PARK = 'w1149372974', VINMEC = 'w1225837277';
const DEG = 180 / Math.PI;

// ---- Outline helpers. Sides run the same way round as in the app, so that shop positions on a side match.
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j].x * r[i].z - r[i].x * r[j].z; return s / 2; };
function sides(ring) {
  const r = area(ring) > 0 ? [...ring].reverse() : ring;
  return r.map((a, i) => {
    const b = r[(i + 1) % r.length], l = Math.hypot(b.x - a.x, b.z - a.z) || 1e-6, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
    return { a, b, l, dx, dz, nx: -dz, nz: dx };
  });
}
function grow(ring, d) {
  const s = sides(ring);
  return s.map((e, i) => {
    const p = s[(i + s.length - 1) % s.length], x = p.nx + e.nx, z = p.nz + e.nz, k = Math.max(0.5, (x * x + z * z) / 2);
    return { x: e.a.x + x / k * d, z: e.a.z + z / k * d };
  });
}
function box(ring) {
  let best = null;
  for (const { dx, dz, l } of sides(ring)) {
    if (l < 1) continue;
    const u = ring.map(p => p.x * dx + p.z * dz), v = ring.map(p => -p.x * dz + p.z * dx);
    const u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), w = u1 - u0, h = v1 - v0;
    if (best && w * h > best.w * best.h - 0.01) continue;
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
    best = { w, h, dx, dz, at: (p, q) => ({ x: (cu + p) * dx - (cv + q) * dz, z: (cu + p) * dz + (cv + q) * dx }) };
  }
  return best;
}
const bearing = (nx, nz) => Math.atan2(nx, -nz) * DEG;

export default {
  id: 'part-08',
  colors: {
    tile: ['#d3854f', '#6b5350'], tileDark: ['#b96d42', '#5a4745'], trim: '#fdf6e6', fan: ['#8fb3c4', '#ffcf7a'], shutter: '#4f8f86', attic: '#f6e2bd',
    ramp: '#e9b566', fin: '#5b9aa0', finLight: '#dfe8e6', core: '#c9d3d3', clinic: ['#2f8f96', '#4fb7bd'],
    brick: ['#c98d68', '#7d5a41'], brickLight: ['#f1dcc0', '#b08a55'], post: '#54606a', bulb: ['#fff1c0', '#ffd984'], screenFace: ['#34508f', '#6fa0ff'],
    truckA: '#d9563f', truckB: '#3f8f8a', hatch: ['#dcecef', '#ffdf9a'], path: '#ead9bb', bedA: '#e58a94', bedB: '#f0c65a', bench: '#a8734c', roofPark: '#c4633f',
    fence: '#3c8f96', fenceTop: '#eef3f2', net: '#f3f3ee', hoop: '#e2653a', mesh: '#4d7f6d',
  },
  views: [
    { name: 'zone', at: [105.9545, 20.9905], distance: 800, look: 0, tilt: 0.75, night: true },
    { name: 'east', at: [105.9590, 20.9905], distance: 520, look: 320, tilt: 0.85 },
    { name: 'garage', at: [105.9563, 20.9911], distance: 230, look: 60, tilt: 0.95, night: true },
    { name: 'walking-street', at: [105.95262, 20.98875], distance: 170, look: 37, tilt: 0.85, night: true },
    { name: 'park', at: [105.9535, 20.9886], distance: 330, look: 310, tilt: 0.8 },
    { name: 'courts', at: [105.95385, 20.9910], distance: 170, look: 330, tilt: 0.85 },
    { name: 'vinmec', at: [105.9511, 20.9871], distance: 420, look: 30, tilt: 0.85 },
    { name: 'vinmec-gate', at: [105.95165, 20.98785], distance: 110, look: 215, tilt: 1 },
    { name: 'street-lakefront', at: [105.95375, 20.99256], street: true, look: 65 },
    { name: 'street-garage', at: [105.95561, 20.9901], street: true, look: 12 },
    { name: 'street-terraces', at: [105.9563, 20.9900], street: true, look: 90, night: true },
  ],

  build(a) {
    const T = a.THREE, UP = new T.Vector3(0, 1, 0);
    // Loose triangles: a list of [x, y, z] corners, three per triangle.
    const mesh = p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); return g; };
    const four = (p, q, r, s) => [p, q, r, p, r, s];
    // A box without its hidden underside.
    const block = (w, h, d) => {
      const x = w / 2, z = d / 2, P = (i, y, k) => [i * x, y * h, k * z];
      return mesh([...four(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1)), ...four(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1)), ...four(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1)), ...four(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1)), ...four(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1))]);
    };
    const pyramid = (w, h, d) => { const x = w / 2, z = d / 2, t = [0, h, 0]; return mesh([[-x, 0, z], [x, 0, z], t, [x, 0, z], [x, 0, -z], t, [x, 0, -z], [-x, 0, -z], t, [-x, 0, -z], [-x, 0, z], t]); };
    const bar = (put, p, q, r, c) => {
      const s = new T.Vector3(...p), e = new T.Vector3(...q), d = e.clone().sub(s), g = new T.CylinderGeometry(r, r, d.length(), 4, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate((s.x + e.x) / 2, (s.y + e.y) / 2, (s.z + e.z) / 2); put(g, c);
    };
    const bulb = new T.OctahedronGeometry(0.3, 0);
    const lampPost = p => { a.near(new T.CylinderGeometry(0.07, 0.09, 3.6, 5, 1, true), 'post', { ...p, y: 1.8 }); a.near(new T.OctahedronGeometry(0.34, 0), 'bulb', { ...p, y: 3.8 }); };
    const onSide = (s, d, o, y) => [s.a.x + s.dx * d + s.nx * o, y, s.a.z + s.dz * d + s.nz * o];
    const middle = (s, o) => ({ x: (s.a.x + s.b.x) / 2 + s.nx * o, z: (s.a.z + s.b.z) / 2 + s.nz * o });
    const taken = (b, edge, f, t) => (b.fronts?.[edge] || []).some(([p, q]) => p < t + 0.3 && q > f - 0.3);

    // A half-round fanlight that turns the opening below it into an arched one.
    const archOn = (s, d, y, r) => {
      const at = j => onSide(s, d + Math.cos(Math.PI * j / 5) * r, 0.06, y + Math.sin(Math.PI * j / 5) * r);
      a.near(mesh([1, 2, 3, 4].flatMap(j => [at(0), at(j), at(j + 1)])), 'fan');
    };

    // ---- Houses: tiled roofs over the terraces, attic rooms on the villas, arched windows on the street side.
    const rowHouse = b => b.home ? b.home === 'shophouse' : b.kind === 'terrace' || Math.abs(area(b.outer)) > 330;
    for (const b of a.buildings(b => b.zone === 'Hải Âu' && b.kind !== 'roof' && b.height >= 6)) {
      const size = Math.abs(area(b.outer)), o = box(b.outer), top = b.height; if (size < 35 || !o) continue;
      const fill = size / (o.w * o.h);
      a.restyle(b.id, rowHouse(b) ? { roof: 'tileDark' } : { roof: 'tile' });
      if (rowHouse(b)) {
        // The roof slopes in from the eaves on every side and is flat in the middle.
        const inset = Math.min(2.6, Math.min(o.w, o.h) * 0.24), low = top + 0.6, high = low + inset * 0.8, round = b.outer.length <= 12 || fill < 0.7;
        const eave = round ? grow(b.outer, 0.55) : grow([o.at(-o.w / 2, -o.h / 2), o.at(o.w / 2, -o.h / 2), o.at(o.w / 2, o.h / 2), o.at(-o.w / 2, o.h / 2)], 0.2);
        const ridge = grow(eave, -inset), n = eave.length, p = [];
        const e = sides(eave).map(s => s.a);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; p.push(...four([e[i].x, low, e[i].z], [e[j].x, low, e[j].z], [ridge[j].x, high, ridge[j].z], [ridge[i].x, high, ridge[i].z])); }
        a.far(mesh(p), 'tile');
        const flat = ridge.map(q => new T.Vector2(q.x, q.z));
        a.far(mesh(T.ShapeUtils.triangulateShape(flat, []).flatMap(t => t.map(i => [flat[i].x, high, flat[i].y]))), 'tileDark');
      } else if (fill > 0.66) {
        // An attic room breaks through the villa's roof.
        const w = Math.min(o.w, o.h) * 0.36, rise = Math.min(4, Math.max(1.2, Math.min(o.w, o.h) * 0.32)), turn = Math.atan2(o.dz, o.dx) * DEG, c = o.at(0, 0);
        const g = block(w, 1.7, w); a.far(g, 'attic', { x: c.x, z: c.z, y: top + rise - 0.9, turn }); a.far(pyramid(w + 0.9, 1.3, w + 0.9), 'tile', { x: c.x, z: c.z, y: top + rise + 0.8, turn });
      }
      // Street side only.
      for (const [edge, s] of sides(b.outer).entries()) {
        if (s.l < 5 || !a.roadNear(middle(s, 3), 17)) continue;
        // Windows in the app's walls are 3.4 m apart inside a house about 5.2 m wide; the arches sit on them.
        const row = rowHouse(b), n = row ? Math.max(1, Math.round(s.l / 5.2)) : 1, step = s.l / n, bays = Math.max(1, Math.round(step / 3.4)), pitch = step / bays;
        const foot = row ? 4.2 : 0, floors = Math.max(1, Math.round((top - foot) / 3.4)), storey = (top - foot) / floors, y = foot + storey * (row ? 0.735 : 1.735);
        const r = Math.min(pitch * 0.234, storey * 0.25);
        for (let k = 0; k < n; k++) {
          if (taken(b, edge, k * step, (k + 1) * step)) continue;
          for (let i = 0; i < bays; i++) if (!row || i === (k % bays)) archOn(s, k * step + (i + 0.5) * pitch, y, r);
          if (row && k % 3 === 1 && s.l > 14) {
            // Dormer in the tiled roof.
            const d = (k + 0.5) * step, w = 1.15, y0 = top + 0.7, y1 = y0 + 1.5, y2 = y1 + 0.85, back = -3.2;
            a.near(mesh([...four(onSide(s, d - w, -0.1, y0), onSide(s, d + w, -0.1, y0), onSide(s, d + w, -0.1, y1), onSide(s, d - w, -0.1, y1)), onSide(s, d - w, -0.1, y1), onSide(s, d + w, -0.1, y1), onSide(s, d, -0.1, y2)]), 'attic');
            a.near(mesh(four(onSide(s, d - 0.5, 0, y0 + 0.3), onSide(s, d + 0.5, 0, y0 + 0.3), onSide(s, d + 0.5, 0, y1 - 0.1), onSide(s, d - 0.5, 0, y1 - 0.1))), 'fan');
            a.near(mesh([...four(onSide(s, d - w - 0.2, 0.15, y1 - 0.15), onSide(s, d, 0.15, y2), onSide(s, d, back, y2), onSide(s, d - w - 0.2, back, y1 - 0.15)), ...four(onSide(s, d, 0.15, y2), onSide(s, d + w + 0.2, 0.15, y1 - 0.15), onSide(s, d + w + 0.2, back, y1 - 0.15), onSide(s, d, back, y2))]), 'tile');
          }
        }
        // A pale ledge under the upper floors.
        if (row && !b.fronts?.[edge]?.length) a.near(mesh([...four(onSide(s, 0, 0.35, 4.55), onSide(s, s.l, 0.35, 4.55), onSide(s, s.l, 0.35, 4.9), onSide(s, 0, 0.35, 4.9)), ...four(onSide(s, 0, 0.35, 4.9), onSide(s, s.l, 0.35, 4.9), onSide(s, s.l, 0, 4.9), onSide(s, 0, 0, 4.9))]), 'trim');
      }
    }

    // ---- Car park: open decks with a round ramp tower at two corners.
    const garage = a.building(GARAGE)[0];
    if (garage) {
      const H = garage.height, n = 5, step = H / n;
      a.restyle(GARAGE, { wall: 'slab' });
      for (const c of [{ x: 1134.9, z: -103.1, r: 11.3 }, { x: 1234, z: -158.4, r: 11.3 }]) {
        // The ramp winds up round the tower, one turn for each deck, from above the service road.
        const N = 18, p = []; for (let i = Math.ceil(4.5 / step * N); i < N * n; i++) {
          const at = (k, dy) => [c.x + Math.cos(k / N * Math.PI * 2) * c.r, Math.min(H + 0.6, k / N * step + dy), c.z + Math.sin(k / N * Math.PI * 2) * c.r];
          p.push(...four(at(i, 0.1), at(i + 1, 0.1), at(i + 1, 1.2), at(i, 1.2)));
        }
        a.far(mesh(p), 'ramp');
        a.far(new T.CylinderGeometry(3.2, 3.2, 3.6, 14, 1, true), 'core', { x: c.x, z: c.z, y: H + 1.8 }); a.far(new T.ConeGeometry(4, 1.3, 14, 1, true), 'ramp', { x: c.x, z: c.z, y: H + 4.2 });
      }
      const o = box(garage.outer);
      for (const u of [-0.12, 0.3]) { const p = { x: 1185 + u * 100, z: -132 }; a.far(block(7, 3.2, 5), 'core', { ...p, y: H }); }
      for (const s of sides(garage.outer)) {
        if (s.l < 30) continue;
        // Upright fins in two colours in front of the decks, above the ground floor.
        const m = Math.round(s.l / 2.4), d = s.l / m, two = [[], []];
        for (let i = 1; i < m; i++) two[(i >> 2) % 2].push(...four(onSide(s, i * d - 0.2, 0.3, 4), onSide(s, i * d + 0.2, 0.3, 4), onSide(s, i * d + 0.2, 0.3, H + 0.7), onSide(s, i * d - 0.2, 0.3, H + 0.7)), ...four(onSide(s, i * d, 0.1, 4), onSide(s, i * d, 0.8, 4), onSide(s, i * d, 0.8, H + 0.7), onSide(s, i * d, 0.1, H + 0.7)));
        a.near(mesh(two[0]), 'fin'); a.near(mesh(two[1]), 'finLight');
      }
      // Grey roof deck with parking bays marked on it.
      const deck = grow(garage.outer, -0.6).map(q => new T.Vector2(q.x, q.z));
      a.far(mesh(T.ShapeUtils.triangulateShape(deck, []).flatMap(t => t.map(i => [deck[i].x, H + 0.05, deck[i].y]))), 'parking');
      for (const z of [-160, -146, -118, -104]) for (let x = 1158; x <= 1214; x += 2.8) a.near(mesh(four([x, H + 0.12, z - 2.5], [x + 0.14, H + 0.12, z - 2.5], [x + 0.14, H + 0.12, z + 2.5], [x, H + 0.12, z + 2.5])), 'mark');
      // The Vinmec clinic takes part of the ground floor on the west side.
      const w = 1134.9; a.walls([{ x: w - 0.5, z: -140 }, { x: w + 2, z: -140 }, { x: w + 2, z: -119 }, { x: w - 0.5, z: -119 }], 0, 3.6, 'white', 'shop');
      a.near(block(2.4, 0.45, 22), 'clinic', { x: w - 1.1, z: -129.5, y: 3.6 });
      a.sign('VINMEC', { x: w - 1.6, z: -129.5, y: 4.2, turn: 270, height: 1.8 });
      a.sign('NHÀ ĐỂ XE HẢI ÂU', { x: w - 0.9, z: -141, y: 10.6, turn: 270, height: 3 });
      a.sign('NHÀ ĐỂ XE HẢI ÂU', { x: 1192, z: -92.5, y: 10.6, turn: 180, height: 3 });
    }

    // ---- Walking street: striped paving, a double row of stalls, strings of lights, food trucks and a screen.
    const plaza = a.areas(q => q.id === STREET)[0];
    if (plaza) {
      const o = box(plaza.outer), long = o.w > o.h, L = Math.max(o.w, o.h), W = Math.min(o.w, o.h), at = (u, v) => long ? o.at(u, v) : o.at(v, u);
      const free = p => a.inside(p, plaza.outer) && !a.buildingAt(p), p0 = at(0, 0), p1 = at(1, 0), axis = Math.atan2(p1.z - p0.z, p1.x - p0.x) * DEG;
      // The widest open stretch across the street at each step along it.
      const open = u => { let best = null, from = null; for (let v = -W / 2; v <= W / 2 + 0.5; v += 0.5) { if (v <= W / 2 && free(at(u, v))) from ??= v; else if (from !== null) { if (!best || v - from > best[1] - best[0]) best = [from, v - 0.5]; from = null; } } return best; };
      const rows = []; for (let u = -L / 2 + 5; u <= L / 2 - 5; u += 4) { const v = open(u); if (v && v[1] - v[0] > 7) rows.push({ u, v0: v[0], v1: v[1], mid: (v[0] + v[1]) / 2 }); }
      rows.forEach((r, i) => {
        a.paint([at(r.u, r.v0), at(r.u + 2, r.v0), at(r.u + 2, r.v1), at(r.u, r.v1)], i % 2 ? 'brick' : 'brickLight');
        const c = at(r.u, r.mid);
        if (i % 2 === 0 && i > 1 && i < rows.length - 2 && !a.roadNear(c, 1)) {
          const truck = i % 12 === 6;
          if (truck) {
            const body = i % 24 === 6 ? 'truckA' : 'truckB'; a.near(block(5.2, 1.9, 2.1), body, { ...c, y: 0.5, turn: axis }); a.near(block(1.5, 1.2, 2), 'hatch', { ...at(r.u + 3.2, r.mid), y: 0.5, turn: axis });
            a.near(block(3, 0.9, 2.16), 'hatch', { ...c, y: 1.1, turn: axis }); a.near(block(3.2, 0.12, 3.6), 'trim', { ...c, y: 2.4, turn: axis });
          } else {
            const k = 'awn' + [0, 3, 1, 4, 2][(i >> 1) % 5]; a.near(block(2.6, 0.95, 1.7), 'bench', { ...c, turn: axis }); a.near(pyramid(3.4, 0.8, 2.8), k, { ...c, y: 2.35, turn: axis });
            for (const [du, dv] of [[-1.3, -0.9], [1.3, 0.9], [-1.3, 0.9], [1.3, -0.9]]) a.near(new T.CylinderGeometry(0.06, 0.06, 2.4, 4, 1, true), 'post', { ...at(r.u + du, r.mid + dv), y: 1.2 });
          }
        }
        // Lights strung from side to side, crossing over the stalls.
        if (i % 2 === 0) {
          const q = rows[Math.min(rows.length - 1, i + 2)], s = at(r.u, i % 4 ? r.v0 + 0.3 : r.v1 - 0.3), e = at(q.u, i % 4 ? q.v1 - 0.3 : q.v0 + 0.3), y = t => 6.6 - Math.sin(Math.PI * t) * 1.3;
          for (let k = 0; k < 6; k++) { const f = t => [s.x + (e.x - s.x) * t, y(t), s.z + (e.z - s.z) * t]; bar(a.near, f(k / 6), f((k + 1) / 6), 0.05, 'post'); const m = f((k + 0.5) / 6); a.near(bulb, 'bulb', { x: m[0], y: m[1] - 0.15, z: m[2] }); }
          bar(a.near, [s.x, 0, s.z], [s.x, 6.6, s.z], 0.09, 'post');
        }
      });
      // A name board at each end and a big screen near one of them.
      for (const [r, d] of [[rows[0], -1], [rows[rows.length - 1], 1]]) if (r) {
        const c = at(r.u + d * 2, r.mid), turn = bearing((at(1, 0).x - p0.x) * d, (at(1, 0).z - p0.z) * d), w = 4.4;
        for (const v of [-w, w]) { const p = at(r.u + d * 2 - d * 0.3, r.mid + v); a.near(block(0.45, 6.4, 0.45), 'roofPark', { ...p, turn: axis }); }
        a.near(block(0.35, 2.5, 9.4), 'trim', { ...at(r.u + d * 1.7, r.mid), y: 4.8, turn: axis });
        a.sign('PHỐ ĐI BỘ HẢI ÂU', { ...c, y: 5, turn, height: 2.1 });
      }
      const r = rows[2]; if (r) { const c = at(r.u, r.mid); a.near(block(0.5, 3.8, 6.4), 'post', { ...c, y: 1.2, turn: axis }); a.near(block(0.56, 3.3, 5.9), 'screenFace', { ...c, y: 1.45, turn: axis }); a.near(block(1.4, 1.2, 5), 'core', { ...c, turn: axis }); }
    }

    // ---- Park: pale paths, round flower beds, benches and lamps.
    const park = a.areas(q => q.id === PARK)[0];
    if (park) {
      const inside = p => a.inside(p, park.outer) && !a.buildingAt(p);
      let k = 0;
      for (const r of a.roads(r => r.walkOnly && r.pts.some(inside))) {
        const pts = r.pts.filter((p, i) => inside(p) || inside(r.pts[i - 1] || p) || inside(r.pts[i + 1] || p));
        if (pts.length > 1) a.line(pts, 3.2, 'path');
        let gone = 0;
        for (let i = 1; i < r.pts.length; i++) {
          const p = r.pts[i - 1], q = r.pts[i], l = a.dist(p, q), dx = (q.x - p.x) / l, dz = (q.z - p.z) / l;
          for (let d = 24 - gone; d < l; d += 24) {
            const side = k++ % 2 ? 1 : -1, c = { x: p.x + dx * d - dz * 2.6 * side, z: p.z + dz * d + dx * 2.6 * side };
            if (!inside(c)) continue;
            lampPost(c); const turn = Math.atan2(dz, dx) * DEG, e = { x: c.x + dx * 3.5, z: c.z + dz * 3.5 };
            if (inside(e)) { a.near(block(2, 0.45, 0.55), 'bench', { ...e, turn }); const f = { x: e.x - dz * 3.5 * side, z: e.z + dx * 3.5 * side }, ring = R => Array.from({ length: 14 }, (_, j) => ({ x: f.x + Math.cos(j / 7 * Math.PI) * R, z: f.z + Math.sin(j / 7 * Math.PI) * R })); if (inside(f) && ring(3).every(inside)) { a.paint(ring(2.7), k % 4 < 2 ? 'bedA' : 'bedB'); a.paint(ring(1.4), 'trim'); } }
          }
          gone = (gone + l) % 24;
        }
      }
      const s = sides(park.outer).sort((p, q) => q.l - p.l)[0], c = middle(s, -5);
      for (const d of [-3.4, 3.4]) a.near(block(0.35, 1.8, 0.35), 'roofPark', { x: c.x + s.dx * d, z: c.z + s.dz * d });
      a.sign('CÔNG VIÊN HẢI ÂU', { ...c, y: 1.1, turn: bearing(s.nx, s.nz), height: 1.5 });
    }

    // ---- Sports courts: nets, hoops and a fence round the tennis court.
    for (const c of a.areas(q => q.kind === 'pitch' && /^Hai Au /.test(q.name))) {
      const o = box(c.outer); if (!o) continue;
      const long = o.w >= o.h, L = Math.max(o.w, o.h), S = Math.min(o.w, o.h), at = (u, v) => long ? o.at(u, v) : o.at(v, u), P = (u, v, y) => { const p = at(u, v); return [p.x, y, p.z]; }, turn = Math.atan2(at(1, 0).z - at(0, 0).z, at(1, 0).x - at(0, 0).x) * DEG;
      if (/Tennis Court|Badminton|Volleyball/.test(c.name) && !/Table/.test(c.name)) {
        const [y0, y1] = /Volley/.test(c.name) ? [1.3, 2.3] : /Badminton/.test(c.name) ? [0.8, 1.55] : [0.05, 1], w = S * 0.42;
        a.near(mesh(four(P(0, -w, y0), P(0, w, y0), P(0, w, y1), P(0, -w, y1))), 'net'); for (const v of [-w, w]) bar(a.near, P(0, v, 0), P(0, v, y1 + 0.1), 0.08, 'post');
      }
      if (/Basketball/.test(c.name)) for (const e of [-1, 1]) { bar(a.near, P(e * (L / 2 - 0.3), 0, 0), P(e * (L / 2 - 0.3), 0, 3), 0.1, 'post'); a.near(block(0.12, 1.1, 1.8), 'trim', { ...at(e * (L / 2 - 0.8), 0), y: 2.8, turn }); const h = new T.TorusGeometry(0.32, 0.06, 4, 8); h.rotateX(Math.PI / 2); a.near(h, 'hoop', { ...at(e * (L / 2 - 1.2), 0), y: 3.05 }); }
      if (/Table/.test(c.name)) for (const u of [-0.3, 0, 0.3]) { const p = at(u * L, 0); a.near(block(2.7, 0.1, 1.5), 'fin', { ...p, y: 0.75, turn }); a.near(block(0.3, 0.75, 1), 'post', { ...p, turn }); }
      if (/ Tennis Court/.test(c.name) && !/Table/.test(c.name)) for (const s of sides(c.outer)) {
        const n = Math.max(1, Math.round(s.l / 5)); for (let i = 0; i < n; i++) bar(a.near, onSide(s, i / n * s.l, 0, 0), onSide(s, i / n * s.l, 0, 3.4), 0.07, 'mesh');
        for (const y of [0.15, 1.7, 3.35]) a.near(mesh(four(onSide(s, 0, 0, y), onSide(s, s.l, 0, y), onSide(s, s.l, 0, y + 0.12), onSide(s, 0, 0, y + 0.12))), 'mesh');
      }
    }

    // ---- Vinmec site: a painted hoarding round bare ground. Nothing published says what stands inside.
    const site = a.areas(q => q.id === VINMEC)[0];
    if (site) {
      const all = sides(grow(site.outer, -2)), gate = all.filter(s => s.nx > 0 && s.nz < 0).sort((p, q) => q.l - p.l)[0];
      for (const s of all) for (const [f, t] of s === gate ? [[0, s.l / 2 - 6], [s.l / 2 + 6, s.l]] : [[0, s.l]]) {
        a.far(mesh(four(onSide(s, f, 0, 0), onSide(s, t, 0, 0), onSide(s, t, 0, 2.3), onSide(s, f, 0, 2.3))), 'fence');
        a.far(mesh(four(onSide(s, f, 0.05, 1.8), onSide(s, t, 0.05, 1.8), onSide(s, t, 0.05, 2.5), onSide(s, f, 0.05, 2.5))), 'fenceTop');
        for (let d = f + 6; d < t; d += 12) a.near(mesh(four(onSide(s, d, 0.1, 0.1), onSide(s, d + 0.5, 0.1, 0.1), onSide(s, d + 0.5, 0.1, 1.8), onSide(s, d, 0.1, 1.8))), 'fenceTop');
      }
      if (gate) {
        const at = (d, o) => { const p = onSide(gate, gate.l / 2 + d, o, 0); return { x: p[0], z: p[2] }; }, turn = Math.atan2(gate.dz, gate.dx) * DEG;
        for (const d of [-6, 6]) a.near(block(0.5, 3.4, 0.5), 'fenceTop', { ...at(d, 0), turn });
        a.near(block(5, 2.6, 2.4), 'finLight', { ...at(12, -5), turn });
        a.sign('DỰ ÁN VINMEC', { ...at(-13, 0.25), y: 2.7, turn: bearing(gate.nx, gate.nz), height: 2 });
        for (const d of [-16.8, -9.2]) a.near(block(0.2, 4.6, 0.2), 'post', { ...at(d, -0.1), turn });
      }
    }
  },
};
