// Part 04: Masteri Waterfront, the beach and fence of Hồ Ngọc Trai, and the lakeside park.
// Fixed positions below are metres east and north of 105.945 E, 20.989 N, from OpenStreetMap (ODbL) through
// Overture Maps. What follows a reference and what is a guess is listed in NOTES.md.
const FENCE = [[[548.2,876.1],[593.1,909.6],[610.4,909.5],[644.7,882.3],[722.5,819.8],[765.1,785.4],[828.8,734.8],[850.8,717.7],[899.6,679.9],[942.6,645.8],[943.1,642.4],[943.6,639.5],[943.4,633.6],[942.3,626.3],[940.5,619.7],[934.4,610.1],[926.6,603.0],[921.0,599.7]],[[850.8,717.7],[832.8,695.2]],[[898.4,444.0],[915.2,422.2],[919.2,417.1],[905.3,407.6],[893.0,399.5],[880.4,393.9],[855.5,382.7],[826.0,367.0],[807.9,355.9],[789.8,342.9],[754.8,312.9],[749.4,307.5],[741.6,299.9],[730.0,287.9],[716.2,272.6],[704.6,259.4],[694.3,245.6],[678.6,223.2],[664.1,199.8],[647.6,172.8],[644.7,167.9],[642.8,166.7],[638.2,166.5],[586.9,197.3],[409.9,307.0],[339.1,351.1],[253.4,403.2],[132.2,476.6],[119.8,483.6],[114.8,486.9],[112.2,496.8],[117.5,505.2],[124.6,516.7],[129.5,524.7],[138.3,539.6],[147.0,552.8],[157.2,567.7],[167.2,582.4],[173.7,589.8],[186.2,604.5],[196.7,614.7],[204.7,621.7],[211.9,627.2],[215.1,628.6]]];
const STATUES = [[456.3,294.6],[519.1,263.1],[511.1,267.2],[511.2,251.3],[505.7,254.7],[567.9,223.0]];
const BENCHES = [[437.7,298.0],[470.4,296.3],[502.7,274.6],[526.7,245.6],[510.7,247.6],[503.5,251.1],[524.5,255.5],[564.8,237.6],[570.7,227.5]];
// Gates in the beach fence.
const GATES = [[132, 477], [915, 422], [943, 642], [428, 295], [749, 308]];
// Open ground between the towers: the block inside its footpath, less buildings and drives.
const MIAMI = [[[[-142.3,432.0],[-129.6,452.7],[-125.8,451.3],[-123.1,452.4],[-108.9,475.5],[-107.4,476.2],[-103.8,474.1],[-103.4,472.6],[-116.6,451.4],[-116.9,449.1],[-115.6,447.1],[-100.8,437.9],[-98.5,437.6],[-96.5,438.9],[-88.0,452.3],[-86.6,452.9],[-64.9,439.5],[-61.8,439.5],[-60.4,440.8],[-49.6,457.8],[-49.1,460.1],[-50.5,462.5],[-71.6,475.8],[-71.8,477.2],[-69.1,483.0],[-66.5,484.0],[-65.4,483.4],[-63.7,480.4],[-47.3,470.4],[-44.0,470.9],[-39.7,476.6],[-33.5,472.9],[-33.6,471.5],[-49.3,446.3],[-49.4,443.9],[-48.1,442.2],[-45.9,441.7],[-44.0,442.7],[-32.8,460.6],[-31.6,461.3],[-28.5,458.2],[-19.9,455.0],[-17.7,451.9],[-12.8,450.4],[-9.9,451.2],[-7.9,456.0],[-6.0,456.4],[1.4,451.7],[2.5,444.5],[1.4,443.1],[-2.7,442.9],[-4.3,441.1],[-5.1,433.2],[-4.2,431.4],[-2.0,430.0],[-1.7,428.7],[-12.1,412.2],[-13.6,412.4],[-20.8,417.5],[-16.0,426.3],[-16.7,429.8],[-34.3,440.7],[-36.6,441.2],[-39.1,439.6],[-58.3,408.7],[-59.7,408.7],[-83.7,423.3],[-86.0,423.8],[-88.5,422.1],[-97.6,407.4],[-98.2,404.5],[-101.1,403.2],[-102.2,403.8],[-102.4,405.2],[-93.3,420.4],[-93.2,423.4],[-94.4,424.7],[-103.0,430.0],[-103.6,433.3],[-104.7,434.9],[-117.8,442.8],[-120.1,443.0],[-122.0,441.8],[-137.6,416.8],[-138.8,416.9],[-158.5,428.9],[-158.5,430.4],[-154.6,436.1],[-145.8,431.3]]],[[[-186.3,455.6],[-185.7,453.7],[-189.6,447.8],[-197.8,452.1],[-200.5,466.3],[-155.3,539.7],[-146.1,541.8],[-109.2,519.3],[-109.1,517.5],[-123.2,494.6],[-127.6,493.5],[-131.2,488.7],[-135.8,490.5],[-138.7,489.7],[-150.8,470.1],[-151.5,467.6],[-152.7,466.8],[-158.5,470.0],[-159.0,471.8],[-141.2,501.1],[-140.8,503.7],[-142.4,505.9],[-158.9,515.8],[-160.9,516.1],[-162.7,515.3],[-194.2,463.7],[-194.3,461.6],[-193.5,460.1]]]];
const HAWAII = [[[[-62.3,678.1],[-61.6,675.0],[-62.6,674.0],[-65.4,675.3],[-67.2,684.0],[-16.6,767.3],[-7.9,780.4],[5.2,781.3],[11.4,773.0],[13.5,767.5],[46.1,729.8],[44.0,724.8],[42.0,724.6],[19.6,749.8],[17.5,750.9],[14.9,750.3],[-0.8,736.5],[-1.7,734.4],[-1.1,732.1],[13.2,715.7],[12.9,714.4],[8.4,710.4],[7.5,708.6],[8.1,706.0],[14.3,698.6],[9.4,691.2],[9.9,687.7],[18.8,681.3],[21.1,681.7],[24.5,685.5],[26.1,685.6],[46.6,663.2],[49.3,663.3],[54.6,667.7],[56.3,667.8],[70.4,651.9],[72.4,650.8],[74.7,651.2],[79.8,655.5],[82.2,656.3],[97.3,669.5],[99.0,669.8],[124.1,642.1],[125.2,631.1],[120.3,624.4],[114.6,628.0],[110.9,628.5],[110.5,630.3],[117.0,640.9],[116.9,643.6],[115.6,645.1],[96.6,656.3],[93.5,654.9],[74.3,624.1],[72.8,624.1],[48.2,639.2],[45.9,639.6],[43.6,638.3],[33.8,622.5],[33.3,618.3],[30.4,616.2],[2.4,633.4],[2.4,634.9],[11.7,650.4],[11.7,652.5],[10.3,654.2],[8.2,654.7],[6.3,653.6],[-3.4,637.9],[-5.0,637.7],[-9.9,640.7],[-10.6,642.0],[-10.3,647.1],[0.7,664.8],[1.1,667.4],[-0.5,669.6],[-27.6,686.4],[-27.5,687.9],[-9.7,716.8],[-9.2,718.7],[-10.6,721.5],[-27.3,731.4],[-29.6,731.2],[-31.1,729.9],[-61.8,680.0]]]];
const TOWERS = { w1223137486: 9, w1223137487: 11, w1223137488: 9, w1223137489: 9, w1223137490: 13, w1223137491: 9 };    // number of bands
// Lift and plant rooms on the roofs: position and bearing, in the widest part of each tower.
const CORES = [[-43.7, 682, 32], [59.2, 683.7, 138], [79.2, 607.8, 32], [-53.1, 393.1, 32], [-87.5, 469.7, 122], [-175.1, 466, 31]];
const LAKE = 'w761986902', PARK = 'w1223169238', SHORE_PARK = 'w1223169255', PLAZA = 'w1223169239', BEACHES = ['w854837620', 'w854837621'];

export default {
  id: 'part-04',
  colors: {
    ivory: '#f6f2ea', bronze: '#9a7d5c', ink: '#3a3f45', crown: ['#fbf6ea', '#ffe0a0'], glassTop: '#dcecf2',
    whiteSand: ['#fcf5e2', '#6a6656'], wetSand: '#dcc899', fence: '#a9d3da', rail: '#eef4f5',
    thatch: '#b08a55', thatchDark: '#8f6d40', post: '#5b4336', tile: '#d9d1c2', coal: '#2e2f33',
    tableRed: '#d6402f', tableGrey: '#8f979e', lounger: '#ffffff', kayakRed: '#e2503a', kayakYellow: '#f2b92f', kayakBlue: '#2f86c4',
    pole: '#59636b', lamp: ['#fff6dc', '#ffe2a0'], plinth: '#efeae0', figure: '#c9ccca', wood: '#b98a5c',
    lawn: '#a9d077', path: '#efe4cd', swirlBlue: '#3f74b5', swirlSky: '#8fbfe0', swirlGold: '#f0bf45', pond: ['#4fb6cc', '#1a5a70'], play: '#e88b5a', playBlue: '#4f9fd0',
  },
  views: [
    { name: 'above', at: [105.9482, 20.9940], distance: 900, look: 330, tilt: 0.7, night: true },
    { name: 'hawaii', at: [105.945433, 20.994916], distance: 330, look: 315, tilt: 0.55, night: true },
    { name: 'street-hawaii', at: [105.945827, 20.993941], street: true, look: 345, night: true },
    { name: 'beach', at: [105.952351, 20.995729], distance: 110, look: 60, tilt: 0.95 },
    { name: 'west-beach', at: [105.946732, 20.992929], distance: 90, look: 60, tilt: 0.95 },
    { name: 'park', at: [105.949849, 20.991421], distance: 110, look: 25, tilt: 0.9 },
    { name: 'street-miami', at: [105.945212, 20.993001], street: true, look: 232 },
    { name: 'street-west', at: [105.946049, 20.993353], street: true, look: 55 },
    { name: 'street-east', at: [105.952697, 20.996045], street: true, look: 225 },
  ],
  build(a) {
    const T = a.THREE, o = a.at(105.945, 20.989);
    const P = ([x, y]) => ({ x: o.x + x, z: o.z - y }), ring = r => r.map(P);
    const bearing = (p, q) => Math.atan2(q.x - p.x, p.z - q.z) * 180 / Math.PI;
    const box = (w, h, d) => new T.BoxGeometry(w, h, d), rod = (r, h, n = 5) => new T.CylinderGeometry(r, r, h, n, 1, true);
    const area = (id, i = 0) => a.areas(k => k.id === id)[i] || missing(id), missing = id => { throw new Error('no area ' + id); };
    const mesh = quads => {
      const v = []; for (const [p, q, r, s] of quads) v.push(...p, ...q, ...r, ...p, ...r, ...s);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
    };
    // Walls of an outline in the order that puts "outside" on the left, and the same outline moved out by d.
    const wind = r => { let s = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s += p.x * q.z - q.x * p.z; }); return s > 0 ? [...r].reverse() : r; };
    const grow = (r, d) => r.map((p, i) => {
      const u = r[(i + r.length - 1) % r.length], w = r[(i + 1) % r.length], l0 = a.dist(u, p) || 1, l1 = a.dist(p, w) || 1;
      const n0 = { x: -(p.z - u.z) / l0, z: (p.x - u.x) / l0 }, n1 = { x: -(w.z - p.z) / l1, z: (w.x - p.x) / l1 }, x = n0.x + n1.x, z = n0.z + n1.z, k = Math.max(0.5, (x * x + z * z) / 2);
      return { x: p.x + x / k * d, z: p.z + z / k * d };
    });
    const band = (inner, d, y0, y1, under = true) => {
      const outer = grow(inner, d), quads = [];
      inner.forEach((p, i) => {
        const j = (i + 1) % inner.length, q = inner[j], u = outer[i], w = outer[j];
        quads.push([[u.x, y0, u.z], [w.x, y0, w.z], [w.x, y1, w.z], [u.x, y1, u.z]], [[u.x, y1, u.z], [w.x, y1, w.z], [q.x, y1, q.z], [p.x, y1, p.z]]);
        if (under) quads.push([[w.x, y0, w.z], [u.x, y0, u.z], [p.x, y0, p.z], [q.x, y0, q.z]]);
      });
      return mesh(quads);
    };

    // ---- Six towers: ivory walls, a dark ground floor and long horizontal bars all the way round.
    a.restyle(Object.keys(TOWERS), { wall: 'ivory', accent: 'bronze', base: 'ink' });
    for (const [id, n] of Object.entries(TOWERS)) for (const b of a.building(id)) {
      const r = wind(b.outer), y0 = 9, y1 = b.height - 9.4;
      for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1), wide = i % 2 === 0; a.far(band(r, wide ? 1 : 0.6, y, y + (wide ? 0.9 : 0.6)), wide ? 'ivory' : 'bronze'); }
      a.walls(grow(r, 0.25), b.height - 3.1, b.height - 0.1, 'glassTop', 'glass');
      a.far(band(r, 0.9, b.height - 0.1, b.height + 0.9), 'crown');
    }

    for (const [x, y, turn] of CORES) { const p = P([x, y]), b = a.buildingAt(p); if (b) { a.far(box(9, 4.6, 13), 'ivory', { ...p, y: b.height + 2.3, turn }); a.far(box(9.6, 0.5, 13.6), 'bronze', { ...p, y: b.height + 4.7, turn }); } }

    // ---- Gardens between the towers.
    const disc = (c, r0, r1, a0 = 0, a1 = 360, n = 20) => {
      const p = [], at = (r, d) => ({ x: c.x + Math.sin(d * Math.PI / 180) * r, z: c.z - Math.cos(d * Math.PI / 180) * r });
      for (let i = 0; i <= n; i++) p.push(at(r1, a0 + (a1 - a0) * i / n));
      if (r0) for (let i = n; i >= 0; i--) p.push(at(r0, a0 + (a1 - a0) * i / n)); else if (a1 - a0 < 360) p.push(c);
      if (!r0 && a1 - a0 === 360) p.pop();
      return p;
    };
    const lawn = rings => a.paint(ring(rings[0]), 'lawn', { holes: rings.slice(1).map(ring) });
    MIAMI.forEach(lawn); HAWAII.forEach(lawn);
    // Paving in turning strokes of blue and gold round a pool of water.
    const swirl = (c, R, water) => {
      a.paint(disc(c, 0, R), 'path');
      const strokes = ['swirlBlue', 'swirlGold', 'swirlSky'];
      for (let k = 0; k < 6; k++) { const r = water + 0.8 + (R - water - 1.6) * k / 6; a.paint(disc(c, r, r + (R - water) / 9, k * 68, k * 68 + 235, 14), strokes[k % 3]); }
      a.paint(disc(c, 0, water), 'pond'); a.near(new T.TorusGeometry(water, 0.22, 4, 20).rotateX(Math.PI / 2), 'ivory', { ...c, y: 0.15 });
    };
    const hawaii = P([31, 652]), miami = P([-130, 514]), garden = P([-64, 427]);
    swirl(hawaii, 17, 7.5); swirl(miami, 13.5, 6);
    // Play yard: two coloured rounds, a slide and climbing frames.
    a.paint(disc(garden, 0, 11), 'play'); a.paint(disc(garden, 0, 6), 'playBlue');
    const by = (c, d, r) => ({ x: c.x + Math.sin(d * Math.PI / 180) * r, z: c.z - Math.cos(d * Math.PI / 180) * r });
    a.near(box(1.8, 0.2, 1.8), 'tableRed', { ...garden, y: 1.9 }); a.near(new T.ConeGeometry(1.7, 1.2, 4).rotateY(Math.PI / 4), 'swirlGold', { ...garden, y: 4.1 });
    for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) a.near(rod(0.08, 3.5), 'playBlue', { x: garden.x + x, z: garden.z + z, y: 1.75 });
    a.near(box(0.9, 0.15, 3.6).rotateX(0.52), 'swirlGold', { x: garden.x, z: garden.z + 2.4, y: 1 });
    for (const d of [70, 190, 300]) a.near(new T.TorusGeometry(1.3, 0.09, 4, 8, Math.PI), d === 190 ? 'tableRed' : 'swirlGold', { ...by(garden, d, 8), y: 0, turn: d });
    // Lookout pavilion on the Hawaii side.
    const look = by(hawaii, 125, 12.5);
    a.near(new T.CylinderGeometry(3.2, 3.4, 0.5, 12), 'plinth', { ...look, y: 0.25 }); a.near(new T.CylinderGeometry(3.5, 3.5, 0.35, 12), 'ivory', { ...look, y: 3.9 }); a.near(new T.ConeGeometry(2.6, 1.2, 12, 1, true), 'bronze', { ...look, y: 4.65 });
    for (let i = 0; i < 6; i++) a.near(rod(0.12, 3.4), 'ivory', { ...by(look, i * 60, 2.8), y: 2.1 });
    for (const [c, r, n] of [[hawaii, 19, 5], [miami, 14.5, 4]]) for (let i = 0; i < n; i++) seat(by(c, 200 + i * 38, r - 2), 200 + i * 38);

    // ---- Beach: white sand with a wet edge, inside a waist-high glass fence.
    const lake = area(LAKE);
    const sands = BEACHES.map(id => area(id));
    for (const s of sands) {
      a.paint(s.outer, 'whiteSand', { holes: s.holes });
      let run = [];
      const flush = () => { if (run.length > 1) a.line(run, 2.4, 'wetSand'); run = []; };
      for (const p of [...s.outer, s.outer[0]]) if (lake.outer.some(q => a.dist(p, q) < 0.6)) run.push(p); else flush();
      flush();
    }
    // Two rails and thin posts, so that the water shows through.
    const gates = GATES.map(P);
    for (const line of FENCE) {
      const pts = ring(line);
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i], l = a.dist(p, q), n = Math.max(1, Math.round(l / 6)), turn = bearing(p, q), at = u => ({ x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u });
        const cuts = [[0, 1]];
        for (const g of gates) { const u = ((g.x - p.x) * (q.x - p.x) + (g.z - p.z) * (q.z - p.z)) / (l * l), c = at(u); if (a.dist(c, g) < 4) for (const k of cuts.splice(0)) for (const m of [[k[0], Math.min(k[1], u - 2.5 / l)], [Math.max(k[0], u + 2.5 / l), k[1]]]) if (m[1] - m[0] > 0.3 / l) cuts.push(m); }
        for (const [u, v] of cuts) { const m = at((u + v) / 2), w = (v - u) * l; a.near(box(0.1, 0.1, w), 'rail', { ...m, y: 1.45, turn }); a.near(box(0.08, 0.5, w), 'fence', { ...m, y: 0.35, turn }); }
        for (let k = 0; k < n; k++) if (cuts.some(([u, v]) => k / n >= u && k / n <= v)) a.near(new T.CylinderGeometry(0.09, 0.09, 1.5, 3, 1, true), 'rail', { ...at(k / n), y: 0.75 });
      }
    }
    for (const g of gates) for (const s of [-1, 1]) { const b = gateLine(g); a.near(box(0.45, 2.6, 0.45), 'ivory', { x: g.x + Math.sin(b) * 2.7 * s, z: g.z - Math.cos(b) * 2.7 * s, y: 1.3 }); }
    function gateLine(g) { let best = 1e9, b = 0; for (const l of FENCE) { const p = ring(l); for (let i = 1; i < p.length; i++) { const m = { x: (p[i].x + p[i - 1].x) / 2, z: (p[i].z + p[i - 1].z) / 2 }, d = a.dist(m, g) - a.dist(p[i], p[i - 1]) / 2; if (d < best) { best = d; b = bearing(p[i - 1], p[i]) * Math.PI / 180; } } } return b; }

    // Walk along a line of the fence: a point every `step` metres, moved `off` metres towards the water.
    const onSand = p => sands.some(s => a.inside(p, s.outer)) && !a.inside(p, lake.outer);
    function along(line, from, to, step, off, fn) {
      const pts = ring(line); let run = 0, next = from, k = 0;
      for (let i = 1; i < pts.length && next <= to; i++) {
        const p = pts[i - 1], q = pts[i], l = a.dist(p, q);
        for (; next <= run + l && next <= to; next += step) {
          const u = (next - run) / l, m = { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u }, nx = -(q.z - p.z) / l, nz = (q.x - p.x) / l;
          for (const s of [1, -1]) { const c = { x: m.x + nx * s * off, z: m.z + nz * s * off }; if (onSand(c)) { fn(c, bearing(c, { x: c.x + nx * s, z: c.z + nz * s }), k++); break; } }
        }
        run += l;
      }
    }
    // Barbecue hut: a barrel roof with a straw fringe on dark posts, a paved floor and a grill.
    const vault = new T.CylinderGeometry(2.6, 2.6, 5.6, 7, 1, true, -Math.PI * 0.36, Math.PI * 0.72).rotateX(-Math.PI / 2);
    function hut(p, turn) {
      const b = turn * Math.PI / 180, q = (x, z) => ({ x: p.x + x * Math.cos(b) - z * Math.sin(b), z: p.z + x * Math.sin(b) + z * Math.cos(b), turn });
      a.near(box(5.4, 0.2, 6.2), 'tile', { ...q(0, 0), y: 0.1 }); a.near(vault, 'thatch', { ...q(0, 0), y: 1.5 });
      for (const s of [-1, 1]) {
        a.near(box(0.16, 0.6, 5.8), 'thatchDark', { ...q(s * 2.4, 0), y: 2.35 }); a.near(box(4.7, 0.6, 0.16), 'thatchDark', { ...q(0, s * 2.8), y: 2.5 });
        for (const z of [-2.5, 2.5]) a.near(rod(0.09, 2.4, 4), 'post', { ...q(s * 2.25, z), y: 1.2 });
      }
      a.near(box(1.3, 0.4, 0.6), 'coal', { ...q(0, -1.6), y: 1 }); a.near(rod(0.08, 0.8, 4), 'coal', { ...q(0, -1.6), y: 0.4 });
    }
    function table(p, turn) {
      const b = turn * Math.PI / 180, q = x => ({ x: p.x + x * Math.cos(b), z: p.z + x * Math.sin(b), turn });
      a.near(box(0.8, 0.1, 2), 'tableRed', { ...q(0), y: 0.8 }); for (const s of [-1, 1]) a.near(box(0.32, 0.1, 2), 'tableRed', { ...q(s * 0.85), y: 0.46 });
      for (const s of [-0.7, 0.7]) a.near(box(1.7, 0.42, 0.1), 'tableGrey', { x: p.x - s * Math.sin(b), z: p.z + s * Math.cos(b), y: 0.4, turn });
    }
    function parasol(p, turn) {
      a.near(rod(0.08, 2.4, 4), 'post', { ...p, y: 1.2 }); a.near(new T.ConeGeometry(1.7, 0.9, 8, 1, true), 'thatch', { ...p, y: 2.6 });
      const b = turn * Math.PI / 180; for (const s of [-1, 1]) a.near(box(0.65, 0.25, 1.9), 'lounger', { x: p.x + s * Math.cos(b), z: p.z + s * Math.sin(b), y: 0.3, turn });
    }
    function seat(p, turn) { a.near(box(1.8, 0.12, 0.5), 'wood', { ...p, y: 0.46, turn }); a.near(box(1.5, 0.4, 0.3), 'plinth', { ...p, y: 0.2, turn }); }
    function lamp(p) { a.near(new T.CylinderGeometry(0.07, 0.1, 4.2, 4, 1, true), 'pole', { ...p, y: 2.1 }); a.near(new T.SphereGeometry(0.32, 6, 4), 'lamp', { ...p, y: 4.4 }); }

    const [north, , round] = FENCE;
    along(north, 215, 345, 11, 11, hut); along(north, 218, 345, 11, 20, table);
    along(round, 90, 200, 12, 11, hut); along(round, 95, 200, 12, 20, table);
    along(north, 100, 200, 9, 16, parasol); along(round, 240, 330, 9, 14, parasol);
    along(round, 760, 960, 10, 16, parasol);
    along(round, 972, 996, 2.4, 24, (p, turn, k) => { for (const s of [1, -1]) a.near(new T.OctahedronGeometry(1).scale(0.42, 0.3, 1.9), ['kayakRed', 'kayakYellow', 'kayakBlue'][k % 3], { ...p, y: 0.3, turn }); });
    for (const l of [north, round]) along(l, 20, 1900, 34, 3, lamp);

    // ---- Lakeside park: the round plaza, its statues and benches.
    const walk = a.areas(k => [PARK, SHORE_PARK].includes(k.id));
    const plaza = P([511.4, 259.3]);
    a.paint(area(PLAZA).outer, 'path');
    for (const [r, c] of [[4.5, 'swirlSky'], [2.6, 'swirlGold']]) a.paint(disc(plaza, r - 0.5, r), c);
    for (const s of STATUES) {
      const p = P(s), turn = bearing(p, a.dist(p, plaza) < 20 ? plaza : P([600, 500]));
      a.near(box(1.4, 1, 1.4), 'plinth', { ...p, y: 0.5, turn }); a.near(new T.CylinderGeometry(0.28, 0.5, 1.7, 8, 1, true), 'figure', { ...p, y: 1.85, turn });
      a.near(new T.CylinderGeometry(0.42, 0.28, 0.6, 8), 'figure', { ...p, y: 2.95, turn }); a.near(new T.SphereGeometry(0.25, 7, 5), 'figure', { ...p, y: 3.5 });
    }
    for (const s of BENCHES) { const p = P(s); seat(p, bearing(p, P([560, 420]))); }
    const lit = [];
    for (const r of a.roads(r => r.walkOnly && r.pts.some(p => walk.some(k => a.inside(p, k.outer))))) for (const p of r.pts) {
      const q = { x: p.x + 1.6, z: p.z + 0.6 };
      if (walk.some(k => a.inside(q, k.outer)) && !a.buildingAt(q) && !a.inside(q, lake.outer) && a.dist(q, plaza) > 9 && !lit.some(k => a.dist(k, q) < 30)) { lit.push(q); lamp(q); }
    }

    // ---- Name boards.
    const board = (text, at, turn, height = 1.3) => { const p = P(at); a.sign(text, { ...p, y: 2.2, turn, height }); for (const s of [-1, 1]) { const b = turn * Math.PI / 180, d = s * height * 1.7; a.near(rod(0.1, 2.4), 'pole', { x: p.x + Math.cos(b) * d, z: p.z + Math.sin(b) * d, y: 1.2 }); } };
    board('HỒ NGỌC TRAI', [128, 489], 240); board('HỒ NGỌC TRAI', [752, 317], 145);
    board('VƯỜN NƯỚNG BBQ', [768, 772], 38); board('CÔNG VIÊN HỒ NGỌC TRAI - SAN HÔ', [433, 293], 215, 1.5);
    board('MASTERI MIAMI', [-9, 421], 122); board('MASTERI HAWAII', [96, 588], 125);
  },
};
