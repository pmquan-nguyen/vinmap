// Trâu Quỳ part 05: Công viên Gia Lâm with its lotus gate, square and lake bridge, the commune offices, the hospital,
// Eurowindow Twin Parks, Gia Lâm Central Metropolitan, the Thuận An shophouse row facing the park, and Kiên Thành.
// Positions are [metres east, metres north] of ORIGIN; outlines come from the map data.
// NOTES.md says which features follow a source and which are guesses.
const ORIGIN = [105.943, 21.0125];
const BORDER = [[105.9413, 21.0093], [105.9413, 21.0128], [105.9406, 21.015], [105.9407, 21.0168], [105.9425, 21.0187], [105.946, 21.0158], [105.9505, 21.0127], [105.9535, 21.0106], [105.9535, 21.0082], [105.9505, 21.0065], [105.9473, 21.0048], [105.9449, 21.0034], [105.9452, 21.0036], [105.9432, 21.0069]];
const LAKE = 'w1512585403', PATH = 'e97ab4de-ae72-43e5-874d-e310fa0fd5a0:0';
const UBND = 'r14965765', OFFICES = 'r14965767', ROW = 'w1241128429';
const METRO = ['w1231837149', 'r16831303', 'w1231837151'];
const WARD = ['0b11e8b7-0fe9-4573-acf4-41e02e9b451b', '0eb455ce-ccf1-44dc-afb3-3f93cd27534f', 'w978332515', 'w978332512', 'w1311570133', 'w978332514', 'w978332518', 'w978332513', 'w978332516', 'w978332517'];
const SHEDS = ['w1315470568', 'w1315470569', 'bb32a0aa-ec85-4884-bd6d-aac13e34320f'];

export default {
  id: 'tq-05',
  colors: {
    petal: ['#fbeef1', '#e9b9ca'], petalEdge: ['#e58fab', '#c9647f'], paving: '#ddd5c6', ring: '#c98f72', ringPale: '#f1ebdf', step: '#cfc8ba', stage: '#e9e4d8',
    coping: '#d6d2c8', rail: ['#f4f5f3', '#9aa3b5'], post: '#8c949b', lamp: ['#fff6da', '#ffe2a0'], hoop: ['#d8322f', '#c23a38'], jet: ['#e4f6fa', '#9ccfe6'], deck: '#b98f63',
    hut: '#a5533a', hutPost: '#7c5a42', bedPink: '#e88fae', bedGold: '#f0c04c',
    office: '#f6ead0', officeRoof: '#a9583f', trim: '#ffffff', flag: ['#d92b2b', '#b92f2f'], star: '#ffd83a',
    ward: '#fbfbf8', wardRoof: '#7fb2c4', wardBase: '#c9dde2',
    villa: '#fbf8f0', slate: '#4a4f58', metro: '#f3ead9', metroTrim: '#fffaf0', metroRoof: '#6a6f78', iron: '#30343a', pane: ['#7fa3b3', '#ffcf7a'],
    lime: '#f3e8c6', butter: '#eed9a3', mint: '#cfe0cf', sky: '#c9dbe6', brick: '#d8b49c', bone: '#f4efe4', grey: '#d3d2cc',
    tin: '#b0604e', tinBlue: '#5f8fb0', tinGreen: '#6f9a86', slab: '#bdbab2', steel: '#dfe5e8', hall: '#d9dee0', hallRoof: '#4f86a8',
  },
  views: [
    { name: 'above', at: [105.9462, 21.0100], distance: 900, look: 0, tilt: 0.7 },
    { name: 'park', at: [105.9428, 21.0128], distance: 330, look: 320, tilt: 0.95, night: true },
    { name: 'gate', at: [105.94243, 21.01350], distance: 75, look: 126, tilt: 1.15 },
    { name: 'bridge', at: [105.9432, 21.0109], distance: 130, look: 320, tilt: 0.95 },
    { name: 'eurowindow', at: [105.9468, 21.0081], distance: 230, look: 320, tilt: 0.9 },
    { name: 'metropolitan', at: [105.9465, 21.0125], distance: 200, look: 40, tilt: 1.0 },
    { name: 'hospital', at: [105.9438, 21.0096], distance: 190, look: 130, tilt: 0.9 },
    { name: 'kien-thanh', at: [105.9508, 21.0085], distance: 280, look: 320, tilt: 0.85 },
    { name: 'offices', at: [105.9421, 21.0141], distance: 240, look: 310, tilt: 0.95 },
    { name: 'street-gate', at: [105.94204, 21.01327], street: true, look: 55 },
    { name: 'street-thuan-an', at: [105.94138, 21.01165], street: true, look: 15, night: true },
    { name: 'street-metropolitan', at: [105.9462, 21.01262], street: true, look: 130 },
  ],
  build(a) {
    const T = a.THREE, P = (e, n) => a.at(ORIGIN[0] + e / 103900, ORIGIN[1] + n / 110740);
    const cube = (w, h, d) => new T.BoxGeometry(w, h, d), post = (r, h, n = 5) => new T.CylinderGeometry(r, r, h, n, 1, true);
    const disc = (c, r, n = 36) => Array.from({ length: n }, (_, i) => ({ x: c.x + Math.cos(i / n * Math.PI * 2) * r, z: c.z + Math.sin(i / n * Math.PI * 2) * r }));
    const bearing = (x, z) => Math.atan2(x, -z) * 180 / Math.PI;
    // Edges of an outline with the direction that points outward.
    const edges = ring => {
      let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p.x * q.z - q.x * p.z; });
      const r = s > 0 ? ring : [...ring].reverse();
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: dz, nz: -dx }; }).filter(e => e.l > 0.05);
    };
    // The outline moved outward by d metres.
    const grown = (ring, d) => { const e = edges(ring); return e.map((s, i) => { const b = e[(i + e.length - 1) % e.length], x = s.nx + b.nx, z = s.nz + b.nz, k = Math.max(0.7, (x * x + z * z) / 2); return { x: s.p.x + x / k * d, z: s.p.z + z / k * d }; }); };
    // Quads as one geometry; each quad is four [x, y, z] points.
    const sheet = list => { const v = []; for (const [p, q, r, s] of list) v.push(...p, ...q, ...r, ...p, ...r, ...s); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    // A sloping band all round an outline, from (y0, out d0) to (y1, out d1), and a flat lid over an outline.
    const band = (ring, y0, d0, y1, d1) => { const u = grown(ring, d0), v = grown(ring, d1); return sheet(u.map((p, i) => { const j = (i + 1) % u.length; return [[u[j].x, y0, u[j].z], [p.x, y0, p.z], [v[i].x, y1, v[i].z], [v[j].x, y1, v[j].z]]; })); };
    const lid = (ring, y, d) => { const g = new T.ShapeGeometry(new T.Shape(grown(ring, d).map(p => new T.Vector2(p.x, -p.z)))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
    // Points every `step` metres along a line, with the direction of travel.
    const along = (pts, step, closed) => {
      const out = [], line = closed ? [...pts, pts[0]] : pts; let left = 0;
      for (let i = 1; i < line.length; i++) { const p = line[i - 1], q = line[i], l = a.dist(p, q); if (l < 0.01) continue; const dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; let d = left; for (; d < l; d += step) out.push({ x: p.x + dx * d, z: p.z + dz * d, dx, dz }); left = d - l; }
      return out;
    };
    const rail = (p, q, h = 1.05) => {
      const l = a.dist(p, q), turn = bearing(q.x - p.x, q.z - p.z), m = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, turn };
      for (const y of [h, h * 0.55]) a.near(post(0.08, l, 4).rotateX(Math.PI / 2), 'rail', { ...m, y }); a.near(post(0.1, h, 4), 'rail', { ...p, y: h / 2, turn });
    };
    const lamp = p => { a.near(post(0.09, 4.4), 'post', { ...p, y: 2.2 }); a.near(new T.OctahedronGeometry(0.34), 'lamp', { ...p, y: 4.6 }); };

    park(); offices(); hospital(); metropolitan(); thuanAn(); houses(); pitch();

    // ---------- Công viên Gia Lâm ----------
    function park() {
      const lake = a.areas(q => q.id === LAKE)[0], path = a.roads(r => r.id === PATH)[0], bridge = a.roads(r => r.id.startsWith('d34f4c0f'));
      const c = P(9, 76), gate = P(-60.5, 111.5), front = bearing(gate.x - P(-51, 105).x, gate.z - P(-51, 105).z);

      // The round square on the lake: stone paving with rings, a low stage and seating steps on the water side.
      a.paint([P(-46, 98), P(-37, 110), P(-6, 106), P(-20, 57)], 'paving'); a.paint(disc(c, 35), 'paving');
      for (const [r, w, k] of [[33, 1.4, 'ringPale'], [25, 1.1, 'ring'], [17, 1.1, 'ringPale'], [11, 0.9, 'ring']]) a.paint(disc(c, r), k, { holes: [disc(c, r - w)] });
      a.near(new T.CylinderGeometry(6, 6.5, 0.6, 20), 'stage', { ...c, y: 0.3 });
      for (const [r0, r1, h] of [[28, 30, 0.45], [30, 32.2, 0.9]]) {
        const n = 14, list = [], q = (i, r, y) => { const w = (45 + i / n * 125) * Math.PI / 180; return [c.x + Math.sin(w) * r, y, c.z - Math.cos(w) * r]; };
        for (let i = 0; i < n; i++) list.push([q(i, r0, 0), q(i + 1, r0, 0), q(i + 1, r0, h), q(i, r0, h)], [q(i, r0, h), q(i + 1, r0, h), q(i + 1, r1, h), q(i, r1, h)], [q(i + 1, r1, 0), q(i, r1, 0), q(i, r1, h), q(i + 1, r1, h)]);
        a.near(sheet(list), 'step');
      }

      lotus(gate, front);
      for (const [e, n, k] of [[-75, 92, 'bedPink'], [-44, 126, 'bedPink'], [-83, 84, 'bedGold'], [-36, 136, 'bedGold']]) a.paint(disc(P(e, n), 3, 12), k);

      if (lake) {
        a.line([...lake.outer, lake.outer[0]].filter((p, i, l) => !i || i === l.length - 1 || i % 2 === 0), 1.1, 'coping');
        // Railing along the bank, open at the square's steps and where the bridge leaves the shore.
        const ends = bridge.flatMap(r => [r.pts[0], r.pts.at(-1)]), pts = along(lake.outer, 9, true);
        pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (a.dist(p, q) > 12 || a.dist(p, c) < 42 || a.dist(q, c) < 42 || ends.some(e => a.dist(e, p) < 9 || a.dist(e, q) < 9)) return; rail(p, q); });
      }
      if (path) {
        const spots = along(path.pts, 30); let side = 1, out = p => ({ x: p.x + p.dz * side * 3.2, z: p.z - p.dx * side * 3.2 });
        // The outer side of the path is the one away from the lake's middle.
        const mid = P(0, -80); if (a.dist(out(spots[3]), mid) < a.dist(spots[3], mid)) side = -1;
        spots.forEach(p => { if (a.dist(p, gate) > 14) lamp(out(p)); });
        // Rest huts on the grass by the path.
        for (const i of [6, 13, 18, 22, 27]) { const p = spots[i]; if (p && a.dist(p, gate) > 40) hut({ x: p.x + p.dz * side * 8, z: p.z - p.dx * side * 8 }); }
        // Red arches over the path beside the square.
        const near = along([P(-30, 132.5), P(-14, 154)], 4.6);
        for (const p of near) { const g = new T.TorusGeometry(3.3, 0.17, 4, 12, Math.PI); g.scale(1, 2, 1); a.near(g, 'hoop', { x: p.x, z: p.z, turn: bearing(p.dx, p.dz) }); }
      }
      // The walking bridge that curves out over the lake.
      for (const r of bridge) if (r.pts.length > 3) for (const s of [-1, 1]) {
        const half = r.width / 2 + 0.35, line = along(r.pts, 6).map(p => ({ x: p.x - p.dz * s * half, z: p.z + p.dx * s * half }));
        for (let i = 1; i < line.length; i++) { const p = line[i - 1], q = line[i]; rail(p, q, 1.15); a.far(cube(0.5, 0.28, a.dist(p, q) + 0.2), 'trim', { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y: 0.14, turn: bearing(q.x - p.x, q.z - p.z) }); if (i % 3 === 1) lamp(p); }
      }
      // Fountains on the lake.
      const f = P(100, 30);
      for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2; a.far(new T.ConeGeometry(0.7, 7, 5, 1, true), 'jet', { x: f.x + Math.cos(w) * 11, z: f.z + Math.sin(w) * 11, y: 3.5 }); }
      a.far(new T.ConeGeometry(1.1, 13, 6, 1, true), 'jet', { ...f, y: 6.5 });
    }

    // Welcome gate in the shape of a five-petalled lotus; the way in runs under the middle petal.
    function lotus(p, turn) {
      const outline = (h, w, base) => { const s = new T.Shape(); s.moveTo(-base, 0); s.bezierCurveTo(-w * 1.25, h * 0.3, -w * 1.1, h * 0.68, 0, h); s.bezierCurveTo(w * 1.1, h * 0.68, w * 1.25, h * 0.3, base, 0); return s; };
      const arch = s => { const o = new T.Path(); o.moveTo(-3, 0.02); o.lineTo(-3, 3.8); o.quadraticCurveTo(-2.8, 6.4, 0, 8.2); o.quadraticCurveTo(2.8, 6.4, 3, 3.8); o.lineTo(3, 0.02); s.holes.push(o); return s; };
      for (const [u, h, w, base, tilt, back] of [[0, 14, 5.4, 4.2, 0, 0], [-6.4, 11.8, 3.3, 1.5, 17, 0.9], [6.4, 11.8, 3.3, 1.5, 17, 0.9], [-9.4, 9.4, 2.9, 1.3, 38, 1.8], [9.4, 9.4, 2.9, 1.3, 38, 1.8]]) for (const [k, inset, deep] of [['petalEdge', 1, 0.7], ['petal', 0.88, 1]]) {
        const s = outline(h * (inset === 1 ? 1 : 0.94), w * inset, base * inset), g = new T.ExtrudeGeometry(u ? s : arch(s), { depth: deep, bevelEnabled: false, curveSegments: 7 });
        g.translate(0, 0, back - deep / 2); g.rotateZ(-Math.sign(u) * tilt * Math.PI / 180); g.translate(u, 0, 0); const v = g.attributes.position; for (let i = 0; i < v.count; i++) if (v.getY(i) < 0) v.setY(i, 0); a.far(g, k, { ...p, turn });
      }
    }
    function hut(p) {
      for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; a.near(post(0.13, 2.7), 'hutPost', { x: p.x + Math.cos(w) * 2.1, z: p.z + Math.sin(w) * 2.1, y: 1.35 }); }
      a.near(new T.ConeGeometry(3.3, 1.9, 6), 'hut', { ...p, y: 3.6 }); a.near(new T.CylinderGeometry(2.5, 2.5, 0.25, 6), 'step', { ...p, y: 0.13 });
    }

    // ---------- Commune offices, 1 and 3 Thuận An ----------
    function offices() {
      a.restyle(['r14965764', OFFICES], { wall: 'office', roof: 'officeRoof', accent: 'trim' });
      for (const [id, name] of [[UBND, 'UBND XÃ GIA LÂM'], [OFFICES, 'KHU LIÊN CƠ QUAN']]) {
        const b = a.building(id)[0]; if (!b) continue;
        a.far(band(b.outer, b.height - 0.5, 0.1, b.height + 0.5, 0.9), 'trim'); a.far(band(b.outer, 4.1, 0.25, 4.7, 0.25), 'trim');
        // The long wall that looks towards the park.
        const to = P(0, 80), e = edges(b.outer).filter(s => s.l > 20).sort((s, t) => ((t.nx - s.nx) * (to.x - b.center.x) + (t.nz - s.nz) * (to.z - b.center.z)))[0]; if (!e) continue;
        const turn = bearing(e.nx, e.nz), at = (u, o) => ({ x: e.p.x + e.dx * (e.l / 2 + u) + e.nx * o, z: e.p.z + e.dz * (e.l / 2 + u) + e.nz * o, turn });
        a.far(cube(13, 0.7, 5), 'trim', { ...at(0, 2.5), y: 5 }); a.near(cube(13, 0.4, 5.4), 'step', { ...at(0, 2.7), y: 0.2 });
        for (const u of [-5.8, -2.2, 2.2, 5.8]) a.near(post(0.32, 4.4, 8), 'trim', { ...at(u, 4.5), y: 2.4 });
        a.sign(name, { ...at(0, 0.4), y: 6, height: 2.2 });
        if (id === UBND) { const f = at(0, 11); a.near(post(0.1, 13), 'post', { ...f, y: 6.5 }); a.near(cube(2.7, 1.8, 0.1), 'flag', { x: f.x + e.dx * 1.4, z: f.z + e.dz * 1.4, y: 12, turn }); a.near(new T.CylinderGeometry(0.42, 0.42, 0.16, 5).rotateX(Math.PI / 2), 'star', { x: f.x + e.dx * 1.4, z: f.z + e.dz * 1.4, y: 12, turn }); }
      }
    }

    // ---------- Bệnh viện Đa khoa Gia Lâm ----------
    function hospital() {
      for (const b of a.buildings(q => WARD.includes(q.id))) {
        a.restyle(b.id, { wall: 'ward', roof: 'wardRoof', accent: 'ward', shape: 'flat' });
        a.far(band(b.outer, 4.6, 0.15, 5.1, 0.15), 'wardBase'); a.far(band(b.outer, b.height + 0.1, 0.1, b.height + 0.7, 0.6), 'trim');
      }
      // The mapped gate towards the park, with the name above it.
      const g = a.at(105.9432225, 21.0099946), h = a.at(105.9431095, 21.0099338), n = a.at(105.9431858, 21.0100244), dx = n.x - h.x, dz = n.z - h.z, l = Math.hypot(dx, dz), turn = bearing(dz, -dx);
      for (const s of [-1, 1]) a.near(cube(0.9, 5.2, 0.9), 'ward', { x: g.x + dx / l * s * 4.6, z: g.z + dz / l * s * 4.6, y: 2.6, turn });
      a.near(cube(10.6, 0.5, 1.1), 'wardRoof', { ...g, y: 5.3, turn }); a.sign('BỆNH VIỆN ĐA KHOA GIA LÂM', { ...g, y: 5.6, turn, height: 2 });
    }

    // ---------- Gia Lâm Central Metropolitan: five-floor shophouse blocks ----------
    function metropolitan() {
      for (const id of METRO) for (const b of a.building(id)) {
        a.restyle(id, { wall: 'metro', roof: 'metroRoof', accent: 'metroTrim' });
        a.walls(grown(b.outer, 0.15), 0, 4, 'metroTrim', 'shop');
        a.far(band(b.outer, 4, 0.2, 4.4, 1), 'metroTrim'); a.far(band(b.outer, b.height - 0.4, 0.1, b.height + 0.5, 0.9), 'metroTrim');
        for (const e of edges(b.outer)) {
          if (e.l < 12) continue; const n = Math.round(e.l / 5.6), turn = bearing(e.nx, e.nz);
          for (let i = 0; i <= n; i++) { const d = e.l * i / n; a.near(cube(0.5, b.height - 4.8, 0.36), 'metroTrim', { x: e.p.x + e.dx * d + e.nx * 0.16, z: e.p.z + e.dz * d + e.nz * 0.16, y: 4.4 + (b.height - 4.8) / 2, turn }); }
        }
      }
      const e = a.building(METRO[1]).flatMap(b => edges(b.outer).map(s => ({ ...s, h: b.height }))).filter(s => s.l > 30).sort((s, t) => s.nz * -1 + s.nx - t.nx + t.nz).at(0);
      if (e) a.sign('CENTRAL METROPOLITAN', { x: e.p.x + e.dx * e.l / 2 + e.nx * 0.5, z: e.p.z + e.dz * e.l / 2 + e.nz * 0.5, y: 13, turn: bearing(e.nx, e.nz), height: 2 });
    }

    // ---------- The white shophouse row on Thuận An, facing the park ----------
    function thuanAn() {
      const b = a.building(ROW)[0]; if (!b) return;
      a.restyle(ROW, { wall: 'villa', roof: 'slate', accent: 'trim' });
      a.walls(grown(b.outer, 0.15), 0, 7, 'trim', 'shop');
      const h = b.height; a.far(band(b.outer, 7, 0.2, 7.4, 0.8), 'trim'); a.far(band(b.outer, h - 0.3, 0.1, h + 0.3, 0.8), 'trim');
      a.far(band(b.outer, h + 0.3, 0.3, h + 3.2, -1), 'slate'); a.far(lid(b.outer, h + 3.2, -1), 'slate');
      // One round dormer for every second house, and a small iron balcony under it.
      const lakeSide = P(0, -60);
      for (const e of edges(b.outer)) {
        if (e.l < 20 || e.nx * (lakeSide.x - e.p.x) + e.nz * (lakeSide.z - e.p.z) < 0) continue; const n = Math.round(e.l / 5), turn = bearing(e.nx, e.nz);
        for (let i = 0; i < n; i++) {
          const d = e.l * (i + 0.5) / n, at = o => ({ x: e.p.x + e.dx * d + e.nx * o, z: e.p.z + e.dz * d + e.nz * o, turn });
          a.near(cube(1.7, 0.9, 0.5), 'iron', { ...at(0.4), y: 7.95 });
          if (i % 2) continue;
          a.near(new T.CylinderGeometry(1.25, 1.25, 1.2, 12).rotateX(Math.PI / 2), 'trim', { ...at(0.05), y: h + 1.6 }); a.near(new T.CylinderGeometry(0.8, 0.8, 1.3, 10).rotateX(Math.PI / 2), 'pane', { ...at(0.08), y: h + 1.6 });
        }
      }
    }

    // ---------- Everything else: Eurowindow villas, factory halls, and the streets of narrow houses ----------
    function houses() {
      const border = BORDER.map(p => a.at(...p)), euro = [[105.9450, 21.0068], [105.9457, 21.0060], [105.9482, 21.0088], [105.9468, 21.0098]].map(p => a.at(...p));
      const done = new Set([UBND, 'r14965764', OFFICES, ROW, ...METRO]); a.restyle(SHEDS, { wall: 'hall', roof: 'hallRoof', accent: 'hallRoof' }); SHEDS.forEach(i => done.add(i));
      const WALLS = ['lime', 'bone', 'butter', 'grey', 'bone', 'mint', 'lime', 'sky', 'bone', 'brick'], ROOFS = ['slab', 'tin', 'slab', 'tinBlue', 'slab', 'tin', 'tinGreen'];
      for (const b of a.buildings(q => a.inside(q.center, border))) {
        if (done.has(b.id) || done.has(b.whole) || b.height < 3.5 || WARD.includes(b.id)) continue;
        const k = Math.abs(Math.floor(b.center.x * 7) + Math.floor(b.center.z * 13));
        if (a.inside(b.center, euro) && b.height > 9) {
          // White villas with a cornice and a dark skirt roof.
          a.restyle(b.id, { wall: 'villa', roof: 'slate', accent: 'trim', shape: 'flat' }); if (b.outer.length > 6) continue;
          a.far(band(b.outer, b.height - 0.4, 0.1, b.height + 0.4, 0.7), 'trim'); a.far(band(b.outer, b.height + 0.4, 0.5, b.height + 2.7, -1.5), 'slate'); a.far(lid(b.outer, b.height + 2.7, -1.5), 'slate'); continue;
        }
        const roof = ROOFS[k % ROOFS.length]; a.restyle(b.id, { wall: WALLS[(k >> 2) % WALLS.length], roof });
        // Steel water tanks and stair heads on the flat roofs.
        if (roof !== 'slab' || b.height < 9 || k % 3) continue;
        const e = edges(b.outer).sort((s, t) => t.l - s.l)[0], turn = bearing(e.dx, e.dz);
        a.near(new T.CylinderGeometry(0.62, 0.62, 1.7, 6).rotateX(Math.PI / 2), 'steel', { ...b.center, y: b.height + 1.9, turn }); a.near(post(0.85, 1.3, 4), 'slab', { ...b.center, y: b.height + 0.65, turn });
      }
    }

    // The football pitch at the edge of Kiên Thành gets its two goals.
    function pitch() {
      const f = a.areas(q => q.id === 'w1220475749')[0]; if (!f) return;
      const e = edges(f.outer).sort((s, t) => t.l - s.l)[0], turn = bearing(e.dx, e.dz);
      for (const s of [0.08, 0.92]) { const p = { x: e.p.x + e.dx * e.l * s - e.nx * 12, z: e.p.z + e.dz * e.l * s - e.nz * 12 }; if (!a.inside(p, f.outer)) continue; for (const u of [-2.5, 2.5]) a.near(cube(0.14, 2.2, 0.14), 'rail', { x: p.x + e.nx * u, z: p.z + e.nz * u, y: 1.1, turn }); a.near(cube(5.1, 0.14, 0.14), 'rail', { ...p, y: 2.2, turn }); }
    }
  },
};
