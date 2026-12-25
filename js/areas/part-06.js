// Part 06: The Zurich, The Beverly, The London and The Paris.
// What follows a reference and what is a guess is listed in NOTES.md.
const RAD = Math.PI / 180;

export default {
  id: 'part-06',
  colors: {
    zWall: '#f3f1ea', zAccent: '#6f93b5', zBand: '#ffffff', zBase: '#c9ced3',
    bWall: '#fbfaf6', bWood: '#a8744c', bBand: '#ffffff', bBase: '#cbbfae',
    lWall: '#ead9c4', lBrick: '#b0654a', lBand: '#f6eee0', lBase: '#8d5844',
    pWall: '#efe5d2', pAccent: '#dccbae', pBand: '#fbf5e8', pBase: '#4a4744', slate: ['#59636e', '#3a4454'],
    paving: '#e8e1d5', pavingDark: '#cfc8bc', lawn: '#a5cf72', paleBlue: '#9ccdea', deepBlue: '#3d7fb8', lakeGreen: '#3fa58c', foam: ['#e6f6fa', '#9fc3d6'],
    pink: '#ef8fa8', yellow: '#f6c945', purple: '#a582cf', turquoise: '#45c3c4', orange: '#f0924a', red: '#d8443a', courtGreen: '#5fb074', courtBlue: '#3f7fc4',
    timber: '#b98455', rock: '#b9b4aa', steel: '#d7dde2', dark: '#3c434b', bronze: ['#d9a765', '#a9794a'], coral: '#e07a62', peach: '#f3b79b', rose: '#c95d5d',
    dryPool: '#c6dde4', hoarding: '#2f6f9f', hoardingTop: '#f2efe6', earth: '#d5bd97', lamp: ['#fff3cf', '#ffe2a0'],
  },
  views: [
    { name: 'above', at: [105.9378, 20.9973], distance: 850, look: 20, tilt: 0.75, night: true },
    { name: 'zurich', at: [105.9368, 20.9954], distance: 330, look: 35, tilt: 0.85, night: true },
    { name: 'zurich-garden', at: [105.93662, 20.99502], distance: 120, look: 40, tilt: 0.75, night: true },
    { name: 'beverly', at: [105.9399, 20.9973], distance: 330, look: 315, tilt: 0.8 },
    { name: 'beverly-gate', at: [105.93985, 20.99642], distance: 75, look: 330, tilt: 0.95 },
    { name: 'beverly-pool', at: [105.9407, 20.9983], distance: 230, look: 60, tilt: 0.7 },
    { name: 'london', at: [105.9382, 20.9992], distance: 380, look: 140, tilt: 0.9 },
    { name: 'paris', at: [105.9352, 20.9970], distance: 420, look: 50, tilt: 0.85, night: true },
    { name: 'street-zurich', at: [105.93599, 20.99520], street: true, look: 118 },
    { name: 'street-paris', at: [105.93448, 20.99684], street: true, look: 95 },
    { name: 'street-beverly', at: [105.94003, 20.99612], street: true, look: 325 },
  ],
  build(a) {
    const T = a.THREE;

    // ---- Shapes that follow a building's outline.
    const wound = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.z - q.x * p.z; }, 0) > 0 ? r : [...r].reverse();
    const edges = ring => { const r = wound(ring); return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: dz, nz: -dx }; }); };
    const grow = (ring, d) => { const s = edges(ring); return s.map((e, i) => { const f = s[(i + s.length - 1) % s.length], x = f.nx + e.nx, z = f.nz + e.nz, k = Math.max(0.5, (x * x + z * z) / 2); return { x: e.p.x + x / k * d, z: e.p.z + z / k * d }; }); };
    // Faces are listed as four corners [x, y, z]; the last value says which way they look.
    const faces = list => {
      const pos = [], nor = [];
      for (const [c, n] of list) for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...c[i]); nor.push(...n); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
    };
    // A ledge all round a building. From the ground nobody sees its top, so `lid` is only for the roof edge.
    const ledge = (ring, y, h, out, colour, lid = false) => {
      const i = wound(ring), o = grow(ring, out), f = [];
      o.forEach((p, k) => {
        const q = o[(k + 1) % o.length], u = i[k], v = i[(k + 1) % i.length], l = a.dist(p, q); if (l < 0.3) return;
        f.push([[[p.x, y, p.z], [q.x, y, q.z], [q.x, y + h, q.z], [p.x, y + h, p.z]], [(q.z - p.z) / l, 0, -(q.x - p.x) / l]]);
        f.push([[[u.x, y, u.z], [v.x, y, v.z], [q.x, y, q.z], [p.x, y, p.z]], [0, -1, 0]]);
        if (lid) f.push([[[u.x, y + h, u.z], [v.x, y + h, v.z], [q.x, y + h, q.z], [p.x, y + h, p.z]], [0, 1, 0]]);
      });
      a.far(faces(f), colour);
    };
    // A sloping roof edge that leans in from the outline, closed by a flat top.
    const mansard = (ring, y, h, inset, colour, top) => {
      const o = grow(ring, 0.5), i = grow(ring, -inset), f = [];
      o.forEach((p, k) => { const q = o[(k + 1) % o.length], u = i[k], v = i[(k + 1) % i.length], l = a.dist(p, q) || 1, n = new T.Vector3((q.z - p.z) / l * h, inset, -(q.x - p.x) / l * h).normalize(); f.push([[[p.x, y, p.z], [q.x, y, q.z], [v.x, y + h, v.z], [u.x, y + h, u.z]], [n.x, n.y, n.z]]); });
      a.far(faces(f), colour); lid(i, y + h, top);
    };
    const lid = (ring, y, colour) => {
      const s = new T.ShapeGeometry(new T.Shape(ring.map(p => new T.Vector2(p.x, -p.z)))); s.rotateX(-Math.PI / 2); a.far(s, colour, { y });
    };
    // An upright strip on the middle or the ends of a wall.
    const fin = (e, at, w, y0, y1, out, colour) => a.far(new T.BoxGeometry(w, y1 - y0, out), colour, { x: e.p.x + e.dx * at + e.nx * out / 2, z: e.p.z + e.dz * at + e.nz * out / 2, y: (y0 + y1) / 2, turn: Math.atan2(e.nx, -e.nz) / RAD });

    const towers = re => a.buildings(b => re.test(b.name || '') && b.height > 45);
    const style = (list, s) => a.restyle([...new Set(list.map(b => b.id))], s);

    // ---- Towers.
    const zurich = towers(/^The Zurich ZR/), beverly = towers(/^The Beverly BE/), london = towers(/^The London LD/), paris = towers(/^The Paris PR/);
    style(zurich, { wall: 'zWall', accent: 'zAccent', base: 'zBase' });
    style(beverly, { wall: 'bWall', accent: 'bWood', base: 'bBase' });
    style(london, { wall: 'lWall', accent: 'lBrick', base: 'lBase' });
    style(paris, { wall: 'pWall', accent: 'pAccent', base: 'pBase', roof: 'slate' });

    for (const b of zurich) {
      // Long balcony lines, and an open white frame round the roof.
      for (const k of [0.27, 0.78]) ledge(b.outer, b.height * k, 0.6, 0.7, 'zBand');
      if (/ZR1/.test(b.name)) ledge(b.outer, 4.6 + 19 * (b.height - 4.6) / 36, 3, 0.35, 'zAccent');       // service floor 20
      ledge(b.outer, b.height + 4.4, 0.9, 0.6, 'zBand', true); ledge(b.outer, b.height + 4.4, 0.9, -0.9, 'zBand');
      for (const e of edges(b.outer)) if (e.l > 8) for (const at of [0.5, e.l - 0.5]) fin(e, at, 0.9, b.height + 1.6, b.height + 4.6, 0.8, 'zBand');
    }
    for (const b of beverly) {
      // Square white frames and a thin roof plate that sticks out; timber-coloured strips come from the restyle.
      ledge(b.outer, b.height + 1.8, 0.7, 1.5, 'bBand', true);
      ledge(b.outer, b.height - 7.4, 0.5, 0.6, 'bWood');
      for (const e of edges(b.outer)) if (e.l > 18) for (const at of [0.6, e.l - 0.6]) fin(e, at, 1.2, 4.9, b.height + 1.8, 0.7, 'bBand');
    }
    for (const b of london) {
      // Pale stone string courses, brick piers that rise above the roof edge.
      for (const y of [11.5, b.height * 0.5, b.height - 10]) ledge(b.outer, y, 0.8, 0.45, 'lBand');
      ledge(b.outer, b.height + 1.6, 0.7, 0.8, 'lBand', true);
      for (const e of edges(b.outer)) if (e.l > 14) for (const at of [1, e.l - 1]) { fin(e, at, 2, 4.9, b.height + 4.6, 0.6, 'lBrick'); fin(e, at, 2.6, b.height + 4.6, b.height + 5.3, 1, 'lBand'); }
    }
    for (const b of paris) {
      // Dark stone foot, strong level bands, slate roof slope.
      a.walls(grow(b.outer, 0.3), 5.05, 11.2, 'pBase', 'house');
      for (const y of [11.2, b.height * 0.35, b.height * 0.62, b.height - 7]) ledge(b.outer, y, 0.9, 0.9, 'pBand', y === 11.2);
      mansard(b.outer, b.height + 1.8, 5, 2.6, 'slate', 'slate');
      ledge(b.outer, b.height + 1.2, 0.7, 1.1, 'pBand', true);
    }

    // ---- Garden pieces are placed on the developer's plan: u runs right and v down on the sheet.
    // o = where the sheet's corner falls, turn = bearing of "right", k = metres per unit.
    const sheet = ([lon, lat], turn, k) => {
      const o = a.at(lon, lat), rx = Math.sin(turn * RAD), rz = -Math.cos(turn * RAD), face = turn - 90;
      const at = (u, v) => ({ x: o.x + (rx * u - rz * v) * k, z: o.z + (rz * u + rx * v) * k });
      return {
        at, face, ring: list => list.map(p => at(...p)),
        round: (u, v, r, n = 28) => { const c = at(u, v); return Array.from({ length: n }, (_, i) => ({ x: c.x + Math.cos(i / n * 2 * Math.PI) * r, z: c.z + Math.sin(i / n * 2 * Math.PI) * r })); },
        rect: (u, v, w, h) => [at(u - w / 2, v - h / 2), at(u + w / 2, v - h / 2), at(u + w / 2, v + h / 2), at(u - w / 2, v + h / 2)],
        put: (g, c, u, v, y = 0, turn = 0) => a.near(g, c, { ...at(u, v), y, turn: face + turn }),
        big: (g, c, u, v, y = 0, turn = 0) => a.far(g, c, { ...at(u, v), y, turn: face + turn }),
      };
    };
    const box = (w, h, d) => { const g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
    const post = (r, h, n = 6) => { const g = new T.CylinderGeometry(r, r, h, n, 1, true); g.translate(0, h / 2, 0); return g; };
    const kerb = (r0, r1, h, n = 28) => { const g = new T.LatheGeometry([[r0, 0], [r0, h], [r1, h], [r1, 0]].map(p => new T.Vector2(...p)), n).toNonIndexed(); g.computeVertexNormals(); return g; };
    const lamp = (s, u, v) => { s.put(post(0.09, 4, 5), 'dark', u, v); s.put(new T.SphereGeometry(0.32, 6, 4), 'lamp', u, v, 4.1); };
    const shelter = (s, u, v, r = 2.4) => { for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * Math.PI, c = s.at(u, v); a.near(post(0.1, 2.7, 5), 'steel', { x: c.x + Math.cos(t) * r * 0.85, z: c.z + Math.sin(t) * r * 0.85 }); } s.put(new T.ConeGeometry(r * 1.2, 1, 12), 'zBand', u, v, 3.2); };
    const court = (s, u, v, w, h, c, key) => {
      a.paint(s.rect(u, v, w, h), c); const e = s.rect(u, v, w * 0.86, h * 0.88); a.line([...e, e[0]], 0.18, 'mark');
      if (key) a.paint(key, 'pink');
    };
    // Climbing frame with a slide.
    const playset = (s, u, v, main, second, turn = 0) => {
      const c = s.at(u, v), base = s.face + turn, t = base * RAD, put = (g, col, x, z, y = 0) => a.near(g, col, { x: c.x + Math.cos(t) * x - Math.sin(t) * z, z: c.z + Math.sin(t) * x + Math.cos(t) * z, y, turn: base });
      for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) put(post(0.13, 4, 6), main, x, z);
      put(box(2.9, 0.2, 2.9), second, 0, 0, 1.8); put(new T.ConeGeometry(2.3, 1.5, 4, 1).rotateY(Math.PI / 4), main, 0, 0, 4.7);
      const slide = new T.BoxGeometry(1, 0.16, 4.6); slide.rotateX(0.43); put(slide, second, 0, 3.4, 1);
      const hoop = new T.TorusGeometry(1.6, 0.14, 5, 12, Math.PI); put(hoop, main, -3.4, 0);
    };
    // Paving laid out like a clock face.
    const dial = (s, u, v, r) => {
      a.paint(s.round(u, v, r), 'paleBlue'); a.paint(s.round(u, v, r * 0.9), 'zBand'); a.paint(s.round(u, v, r * 0.62), 'paleBlue'); a.paint(s.round(u, v, r * 0.5), 'zBand'); const c = s.at(u, v);
      for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, w = i % 3 ? 0.025 : 0.05, p = (q, g) => ({ x: c.x + Math.cos(t + g) * q * r, z: c.z + Math.sin(t + g) * q * r }); a.paint([p(0.66, -w), p(0.86, -w), p(0.86, w), p(0.66, w)], 'deepBlue'); }
    };
    // Small buildings in the data that stand where the plan shows a garden.
    const gone = new Set();
    const clearing = ring => { const ids = a.buildings(b => !b.name && b.height < 12 && !b.fronts && !gone.has(b.id) && a.inside(b.center, ring)).map(b => b.id); for (const id of new Set(ids)) { gone.add(id); a.replace(id); } };

    for (const b of [...zurich, ...beverly]) clearing(grow(b.outer, 16));

    // ---- The Zurich: garden on the corner facing Ho San Ho.
    {
      const s = sheet([105.93381, 20.994797], 50.24, 0.2778);
      const garden = s.ring([[718, 560], [732, 546], [905, 556], [915, 568], [964, 572], [964, 672], [740, 672], [716, 650]]);
      clearing(garden); a.paint(garden, 'lawn');
      // Paved ground between the towers.
      a.paint(s.ring([[850, 285], [1025, 290], [1025, 398], [850, 398]]), 'paving');
      a.paint(s.ring([[1020, 478], [1395, 478], [1395, 535], [1290, 535], [1290, 520], [1085, 520], [1085, 555], [1000, 555], [925, 560], [925, 500], [1020, 500]]), 'paving');
      a.line([s.at(764, 588), s.at(800, 640), s.at(890, 655), s.at(955, 655)], 2.2, 'paving');
      a.line([s.at(790, 560), s.at(815, 590), s.at(800, 640)], 2, 'paving');
      // Swiss square: white and blue rings. The clock tower itself is the app's own model.
      a.paint(s.round(757, 632, 11), 'zBand'); a.paint(s.round(757, 632, 9.9), 'paleBlue'); a.paint(s.round(757, 632, 7.6), 'zBand'); a.paint(s.round(757, 632, 6), 'deepBlue'); a.paint(s.round(757, 632, 5.2), 'zBand');
      a.paint(s.round(754, 576, 7), 'paleBlue'); a.paint(s.round(754, 576, 5.4), 'zBand'); a.paint(s.round(754, 576, 3.6), 'deepBlue');
      s.put(kerb(3.1, 3.7, 0.5, 20), 'zBand', 754, 576); s.put(new T.CylinderGeometry(0.05, 0.2, 2.6, 6, 1, true), 'foam', 754, 576, 1.5);
      for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, c = s.at(754, 576); a.near(new T.CylinderGeometry(0.05, 0.1, 1.3, 5, 1, true), 'foam', { x: c.x + Math.cos(t) * 2.1, z: c.z + Math.sin(t) * 2.1, y: 0.75 }); }
      // Name wall at the corner.
      s.big(box(11, 1.9, 0.8), 'zBand', 745, 664, 0, 225); s.big(box(12, 0.4, 1.4), 'deepBlue', 745, 664, 0, 225);
      { const c = s.at(745, 664), t = (s.face + 225) * RAD; a.sign('THE ZURICH', { x: c.x + Math.sin(t) * 0.45, z: c.z - Math.cos(t) * 0.45, y: 0.45, turn: s.face + 225, height: 1.3 }); }
      // Small green lake, footbridge, and the stepped waterfall at its head.
      const lake = s.ring([[822, 570], [838, 553], [866, 552], [884, 566], [886, 592], [872, 618], [850, 632], [826, 624], [816, 600]]);
      a.paint(grow(lake, 0.9), 'rock'); a.paint(lake, 'lakeGreen');
      [[848, 551, 9, 2.4], [850, 558, 7, 1.6], [851, 565, 5.4, 0.8]].forEach(([u, v, w, h]) => { s.put(box(w, h, 2), 'rock', u, v); s.put(box(w * 0.55, h + 0.06, 2.1), 'foam', u, v); });
      { const p = s.at(808, 612), q = s.at(894, 580), l = a.dist(p, q), turn = Math.atan2(q.z - p.z, q.x - p.x) / RAD, n = 8, h = u => 0.35 + 1.2 * Math.sin(Math.PI * u);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n, slope = Math.atan(1.2 * Math.PI * Math.cos(Math.PI * u) / l), m = { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u, y: h(u), turn }, bit = (w, y, z, c) => { const g = new T.BoxGeometry(l / n * 1.05, w, z ? 0.16 : 2.2); g.translate(0, y, z); g.rotateZ(slope); a.near(g, c, m); };
          bit(0.2, 0, 0, 'timber'); for (const z of [-1.05, 1.05]) bit(0.16, 1, z, 'zBand');
          for (const z of [-1.05, 1.05]) { const g = new T.BoxGeometry(0.14, 1, 0.14); g.translate(0, 0.5, z); a.near(g, 'zBand', m); }
        } }
      // Bright round play area with red equipment.
      for (const [u, v, r, c] of [[918, 603, 11.5, 'yellow'], [900, 590, 6, 'purple'], [932, 588, 4.4, 'orange'], [938, 634, 5, 'turquoise'], [908, 622, 3.4, 'purple']]) a.paint(s.round(u, v, r, 22), c);
      playset(s, 924, 606, 'red', 'yellow', 20); for (const [u, v] of [[898, 588], [906, 598]]) { const g = new T.TorusGeometry(1.3, 0.15, 5, 12, Math.PI); s.put(g, 'purple', u, v, 0, 40); }
      // Zurich Fountain and the water yard.
      a.paint(s.round(957, 528, 9), 'paleBlue'); a.paint(s.round(957, 528, 6.4), 'zBand'); a.paint(s.round(960, 532, 4.6), 'deepBlue');
      s.big(kerb(4.5, 5.1, 0.6, 24), 'zBand', 960, 532); s.put(kerb(1.3, 1.6, 1.3, 14), 'zBand', 960, 532); s.put(new T.CylinderGeometry(0.12, 0.5, 3, 7, 1, true), 'foam', 960, 532, 2.2);
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, c = s.at(960, 532); a.near(new T.CylinderGeometry(0.05, 0.1, 1.6, 5, 1, true), 'foam', { x: c.x + Math.cos(t) * 3.2, z: c.z + Math.sin(t) * 3.2, y: 0.8 }); }
      dial(s, 1306, 505, 9.5); dial(s, 1010, 374, 5); dial(s, 918, 340, 4.6);
      // Courts beside ZR3.
      court(s, 990, 252, 16, 25, 'courtGreen'); a.paint(s.round(1003, 252, 3.6, 18), 'pink'); a.paint(s.rect(1008, 252, 6, 5), 'pink');
      s.put(post(0.14, 3.2), 'dark', 1018, 252); s.put(box(0.12, 1.2, 1.9), 'zBand', 1014, 252, 2.9);
      court(s, 1004, 318, 9, 15, 'courtBlue'); s.put(box(7.6, 0.9, 0.1), 'zBand', 1004, 318, 0.55);
      // Lawn and play hill north of ZR3.
      a.paint(s.ring([[868, 130], [985, 125], [985, 205], [925, 205], [880, 170]]), 'lawn'); a.line([s.at(885, 135), s.at(925, 150), s.at(945, 200)], 2, 'paving');
      playset(s, 958, 158, 'red', 'orange', 70);
      for (const [u, v] of [[926, 192], [888, 350], [932, 550]]) shelter(s, u, v);
      for (const [u, v] of [[790, 562], [806, 645], [880, 648], [950, 648], [868, 390], [930, 510], [1040, 498], [1150, 498], [1250, 498], [1385, 500]]) lamp(s, u, v);
    }

    // ---- The Beverly.
    {
      const s = sheet([105.940426, 21.001299], 140.3, 0.371);
      // Paved strips round and between the towers.
      const yard = s.ring([[728, 795], [975, 790], [1000, 842], [1040, 1050], [1000, 1062], [765, 1062], [765, 860], [735, 850]]);
      a.paint(yard, 'paving');
      a.paint(s.ring([[365, 780], [715, 780], [715, 800], [365, 800]]), 'lawn'); a.paint(s.ring([[862, 785], [972, 785], [982, 815], [875, 815]]), 'lawn');
      a.paint(s.ring([[978, 835], [1002, 835], [1030, 1010], [995, 1020]]), 'lawn'); a.line([s.at(990, 838), s.at(1003, 930), s.at(1014, 1020)], 3, 'paving');
      // Children's yard between BE2 and BE3.
      a.paint(s.ring([[762, 812], [812, 812], [812, 835], [795, 850], [762, 846]]), 'coral'); a.paint(s.round(776, 830, 5, 18), 'yellow'); a.paint(s.round(798, 822, 4, 18), 'orange'); a.paint(s.round(796, 838, 2.6, 16), 'turquoise');
      playset(s, 788, 828, 'orange', 'turquoise', 15);
      // Stepped pools between BE3 and BE4, with yellow kerbs. Shown without running water.
      const pools = [[[808, 938], [868, 938], [868, 950], [808, 950]], [[872, 936], [902, 936], [902, 952], [872, 952]], [[908, 920], [966, 912], [972, 938], [940, 952], [908, 950]], [[790, 958], [836, 958], [828, 976], [790, 976]]];
      pools.forEach((q, i) => { const r = s.ring(q); clearing(r); a.paint(grow(r, 0.9), i % 2 ? 'zBand' : 'yellow'); a.paint(r, 'paleBlue'); const e = edges(r); for (const f of e) a.near(box(f.l + 0.4, [0.35, 0.6, 0.9, 0.35][i], 0.4), 'zBand', { x: (f.p.x + f.q.x) / 2, z: (f.p.z + f.q.z) / 2, turn: Math.atan2(f.dz, f.dx) / RAD }); });
      // Entrance square: triangles of warm paving, and the pair of hands.
      const m = [1030, 1040], rim = [[992, 1022], [1012, 1004], [1036, 1006], [1050, 1030], [1056, 1052], [1034, 1066], [1002, 1062]];
      clearing(s.ring(rim)); rim.forEach((p, i) => a.paint(s.ring([m, p, rim[(i + 1) % rim.length]]), ['coral', 'peach', 'rose', 'peach', 'coral', 'pink', 'rose'][i]));
      hands(s, ...m);
      { const c = s.at(1036, 1052), turn = 185; a.far(box(9, 1.7, 0.7), 'bBand', { ...c, turn }); a.sign('THE BEVERLY', { x: c.x + Math.sin(turn * RAD) * 0.4, z: c.z - Math.cos(turn * RAD) * 0.4, y: 0.3, turn, height: 1.2 }); }
      // Pool park across the road: basin and deck laid, still being built when last reported.
      a.paint(s.ring([[752, 545], [752, 480], [752, 455], [815, 375], [835, 385], [848, 455], [822, 500], [790, 560], [765, 560]]), 'timber');
      a.paint(s.ring([[757, 500], [757, 462], [800, 412], [812, 382], [832, 392], [824, 450], [800, 480], [776, 505]]), 'dryPool'); a.paint(s.ring([[756, 520], [768, 512], [782, 520], [782, 540], [766, 550], [756, 542]]), 'dryPool');
      const fence = [[742, 572], [742, 372], [842, 366], [862, 460], [850, 572]].map(p => s.at(...p)); hoard([...fence, fence[0]], 2.1);
      for (const [u, v] of [[985, 850], [994, 900], [1005, 960], [1012, 1000], [850, 966], [900, 962], [775, 855]]) lamp(s, u, v);
    }

    // Two cupped hands, palms facing, about 5 m tall.
    function hands(s, u, v) {
      const c = s.at(u, v), face = s.face + 100;
      const part = (g, col = 'bronze') => a.far(g, col, { x: c.x, z: c.z, turn: face });
      part(new T.CylinderGeometry(2.6, 3, 0.7, 14).translate(0, 0.35, 0), 'bBand');
      for (const k of [-1, 1]) {
        const lean = g => { g.rotateZ(-k * 0.3); g.translate(k * 0.55, 0.7, 0); part(g); };
        lean(new T.CylinderGeometry(0.42, 0.5, 1, 7).translate(0, 0.5, 0));
        lean(new T.BoxGeometry(0.5, 1.7, 1.8).translate(0, 1.7, 0));
        [[-0.68, 1.35], [-0.23, 1.75], [0.23, 1.65], [0.68, 1.2]].forEach(([z, h]) => { const g = new T.CylinderGeometry(0.15, 0.21, h, 6); g.translate(0, h / 2, 0); g.rotateZ(k * 0.18); g.translate(0, 2.5, z); lean(g); });
        const thumb = new T.CylinderGeometry(0.17, 0.24, 1.3, 6); thumb.translate(0, 0.65, 0); thumb.rotateX(-0.75); thumb.translate(-k * 0.15, 1.4, -0.8); lean(thumb);
      }
    }
    // Site hoarding along a line, `gap` = index of a stretch left open.
    function hoard(pts, h, gap = -1) {
      for (let i = 1; i < pts.length; i++) {
        if (i - 1 === gap) continue;
        const p = pts[i - 1], q = pts[i], l = a.dist(p, q), o = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, turn: Math.atan2(q.z - p.z, q.x - p.x) / RAD };
        a.near(box(l, h, 0.14), 'hoarding', o); a.near(box(l, 0.25, 0.2), 'hoardingTop', { ...o, y: h });
      }
    }

    // ---- The London: paving round the towers only, since no plan of its garden was found.
    for (const b of london) a.paint(grow(b.outer, 5), 'paving');

    // ---- The Paris: not handed over, so the court is still a fenced site.
    const site = a.areas(r => r.id === 'w1225581694')[0];
    if (site) {
      for (const b of paris) a.paint(grow(b.outer, 4), 'pavingDark');
      const r = grow(site.outer, -2.5); hoard([...r, r[0]], 2.6);
      // Name boards on the hoarding, on its two longest sides.
      edges(r).sort((x, y) => y.l - x.l).slice(0, 2).forEach(e => a.sign('THE PARIS', { x: (e.p.x + e.q.x) / 2 + e.nx * 0.25, z: (e.p.z + e.q.z) / 2 + e.nz * 0.25, y: 0.5, turn: Math.atan2(e.nx, -e.nz) / RAD, height: 1.7 }));
    }
  },
};
