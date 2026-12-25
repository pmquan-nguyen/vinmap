// Part 07: Vincom Mega Mall, Quảng trường Cá Voi, and the salt lake with its beach.
// Positions are written as [metres east, metres north] of a fixed point by the lake; outlines come from the map data.
// Which features follow photographs and which are guesses is listed in NOTES.md.
const ORIGIN = [105.9555, 20.9940], MALL = 'w911712331';

export default {
  id: 'part-07',
  colors: {
    foldLight: ['#ffffff', '#4f83ff'], foldShade: ['#cbd3da', '#2446c4'], foldEdge: ['#eef1f3', '#3560dc'],   // white by day, lit blue at night
    plain: '#f8f6f0', glass: ['#86bfd3', '#3f5f7a'], roof: '#c3c9cd', fin: ['#d8b25c', '#e2b355'], canopy: ['#dfe2e4', '#8e95a6'], column: ['#c5cbd1', '#7fa4e8'],
    letter: ['#d3202f', '#ff6a70'], screenFrame: '#2b3036', screenGlow: ['#3f74b8', '#6aa8ff'], posterA: ['#f2b91f', '#e0a91c'], posterB: ['#e5703a', '#e2703c'], posterC: ['#2f9cc4', '#3aa6d6'],
    paving: '#dedad1', pavingLine: '#c6bfb2',
    beach: '#fcf7ea', shallow: ['#a9ece6', '#2c7f8f'], mid: ['#5fd8da', '#1d6a80'], deep: ['#27bccb', '#14566e'],
    straw: '#a98556', strawDark: '#876640', timber: '#9a6238', bone: ['#ffffff', '#fff0c8'], bronze: '#4a4440', basin: '#d5cfc4', jet: ['#c9f1f6', '#8fd6ea'],
    mast: '#aeb5bb', lamp: ['#f7f4ea', '#fff2c4'], booth: ['#2f86c9', '#2a6ca6'], poolGlass: ['#63b9d8', '#4a9cc4'],
    red: '#e2473c', yellow: '#f5c22e', green: '#43ae62', orange: '#ef8432', kayak: '#f7b51c', buoy: '#1f6fd0',
  },
  views: [
    { name: 'above', at: [105.9567, 20.9936], distance: 850, look: 20, tilt: 0.7, night: true },
    { name: 'mall', at: [105.9592, 20.9937], distance: 230, look: 40, tilt: 1.05, night: true },
    { name: 'mall-from-lake', at: [105.9583, 20.9941], distance: 300, look: 80, tilt: 1.12 },
    { name: 'whale', at: [105.9543, 20.9938], distance: 230, look: 285, tilt: 0.85, night: true },
    { name: 'fountain', at: [105.95447, 20.99311], distance: 60, look: 330, tilt: 1.1 },
    { name: 'beach', at: [105.9554, 20.9943], distance: 260, look: 250, tilt: 0.8 },
    { name: 'street-mall', at: [105.95835, 20.99400], street: true, look: 110, night: true },
    { name: 'street-mall-south', at: [105.96035, 20.99255], street: true, look: 325 },
  ],
  build(a) {
    const T = a.THREE, o = a.at(...ORIGIN), P = (e, n) => ({ x: o.x + e, z: o.z - n }), V = (p, y) => new T.Vector3(p.x, y, p.z);
    const mix = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u });

    // Loose triangles in world space.
    const sheet = () => { const pos = []; return { tri: (...v) => { for (const p of v) pos.push(p.x, p.y, p.z); }, get done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; } }; };
    // A straight bar between two points.
    const bar = (p, q, r0, r1 = r0, sides = 5) => {
      const d = q.clone().sub(p), g = new T.CylinderGeometry(r1, r0, d.length(), sides, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); return g;
    };
    const cube = (w, h, d) => new T.BoxGeometry(w, h, d);
    const disc = (c, r, n = 32) => Array.from({ length: n }, (_, i) => ({ x: c.x + Math.cos(i / n * Math.PI * 2) * r, z: c.z + Math.sin(i / n * Math.PI * 2) * r }));

    // Edges of an outline with the direction that points outward.
    const edges = ring => {
      let area = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; area += p.x * q.z - q.x * p.z; });
      const r = area > 0 ? ring : [...ring].reverse();
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: dz, nz: -dx }; });
    };
    // The outline moved inward by d metres, for the bands of colour in the water.
    const inset = (ring, d) => { const e = edges(ring); return e.map((s, i) => { const b = e[(i + e.length - 1) % e.length], x = s.nx + b.nx, z = s.nz + b.nz, k = Math.max(0.6, (x * x + z * z) / 2); return { x: s.p.x - x / k * d, z: s.p.z - z / k * d }; }); };

    mall(); square(); whale(); lake(); beach();

    // ---------- Vincom Mega Mall: two white folded blocks with a glass middle between them ----------
    function mall() {
      const b = a.building(MALL)[0]; if (!b) return;
      a.restyle(MALL, { wall: 'glass', roof: 'roof' });
      const all = edges(b.outer), local = p => [p.x - o.x, o.z - p.z], sum = s => { const [e, n] = local(mix(s.p, s.q, 0.5)); return { e, n }; };
      const top = b.height + 1.6;
      const north = all.filter(s => { const m = sum(s); return m.e < 347 && !(m.e > 345 && m.n > 60) && !(m.n > 60 && m.e > 335); });
      const south = all.filter(s => { const m = sum(s); return m.n < -58 && m.e > 440 && s.l < 60; });
      const middle = all.filter(s => { const m = sum(s); return m.e > 347 && m.e < 437 && m.n < 12 && m.n > -54; });
      folds(north, 6.1, 16.4, 3); folds(south, 6.1, top + 1, 4);

      // Gold fins over the glass, broken at the top floor on the walls where restaurants have their fronts.
      for (const s of middle) {
        const m = sum(s), open = (m.e > 365 && m.e < 383) || (m.e > 383 && m.e < 403 && m.n < -30);
        const n = Math.max(1, Math.round(s.l / 2.6)), turn = Math.atan2(s.nx, -s.nz) * 180 / Math.PI;
        for (let i = 0; i <= n; i++) {
          const p = { x: s.p.x + s.dx * s.l * i / n + s.nx * 0.3, z: s.p.z + s.dz * s.l * i / n + s.nz * 0.3 };
          if (!open) { a.far(cube(0.28, 15.2, 0.6), 'fin', { ...p, y: 13.7, turn }); continue; }
          a.far(cube(0.28, 8.3, 0.6), 'fin', { ...p, y: 10.25, turn }); a.far(cube(0.28, 2.7, 0.6), 'fin', { ...p, y: 20, turn });
        }
      }

      // The projecting middle: screen, entrance roof on two branching columns, and the name on the roof.
      const f = middle.filter(s => s.l > 20).sort((s, t) => sum(s).n + sum(s).e * 0.2 - sum(t).n - sum(t).e * 0.2).find(s => { const m = sum(s); return m.e > 380 && m.e < 392; });
      if (!f) return;
      const c = mix(f.p, f.q, 0.5), out = (side, ahead) => ({ x: c.x + f.dx * side + f.nx * ahead, z: c.z + f.dz * side + f.nz * ahead }), turn = Math.atan2(f.nx, -f.nz) * 180 / Math.PI;
      a.far(cube(17, 7, 0.5), 'screenFrame', { ...out(0, 0.75), y: 11, turn }); a.far(cube(16, 6.1, 0.2), 'screenGlow', { ...out(0, 1.08), y: 11, turn });
      a.far(cube(31, 0.5, 10), 'canopy', { ...out(0, 5.4), y: 6.6, turn }); a.far(cube(28, 0.5, 8.4), 'canopy', { ...out(0, 5), y: 6.15, turn });
      for (const side of [-9, 9]) {
        const p = out(side, 7); a.far(new T.CylinderGeometry(0.5, 0.7, 4, 8, 1, true), 'column', { ...p, y: 2 });
        for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; a.near(bar(V(p, 3), V({ x: p.x + Math.cos(w) * 2.4, z: p.z + Math.sin(w) * 2.4 }, 6.1), 0.24, 0.12), 'column'); }
      }
      name('VINCOM MEGA MALL', out, f.l, top + 0.3, turn);

      // Advertising boards on the lake side of the north block.
      const w = north.filter(s => s.l > 50)[0];
      if (w) { const at = d => ({ x: w.p.x + w.dx * d + w.nx * 1.5, z: w.p.z + w.dz * d + w.nz * 1.5 }), t = Math.atan2(w.nx, -w.nz) * 180 / Math.PI; [['posterA', 4], ['posterB', 9], ['posterC', 4.6]].reduce((d, [k, l]) => { a.far(cube(l, 4.2, 0.4), k, { ...at(d + l / 2), y: 11.2, turn: t }); return d + l + 0.4; }, w.l * 0.42); }

      // Paved forecourt between the mall and the road.
      a.paint([[303, 27], [303, 8.5], [333.7, -16.8], [385.4, -58.1], [420, -85.6], [450.7, -110.1], [487, -108], [441, -68], [430, -46], [360, 14], [315, 40]].map(p => P(...p)), 'paving');
    }

    // Folded white panels: tall triangles that lean in and out by turns.
    function folds(list, y0, y1, rows) {
      const light = sheet(), shade = sheet(), cap = sheet();
      for (const s of list) {
        const n = Math.max(1, Math.round(s.l / 2.5)), h = (y1 - y0) / rows;
        const at = (i, r) => { const k = (i + r) % 2 ? 1.25 : 0.4, d = s.l * i / n; return new T.Vector3(s.p.x + s.dx * d + s.nx * k, y0 + h * r, s.p.z + s.dz * d + s.nz * k); };
        for (let i = 0; i < n; i++) {
          for (let r = 0; r < rows; r++) {
            const [p, q, u, v] = [at(i, r), at(i + 1, r), at(i + 1, r + 1), at(i, r + 1)];
            if ((i + r) % 2) { light.tri(p, v, q); shade.tri(v, u, q); } else { shade.tri(p, u, q); light.tri(p, v, u); }
          }
          const p = at(i, rows), q = at(i + 1, rows), e = j => new T.Vector3(s.p.x + s.dx * s.l * j / n - s.nx * 0.3, y1, s.p.z + s.dz * s.l * j / n - s.nz * 0.3);
          cap.tri(p, e(i), q); cap.tri(q, e(i), e(i + 1));
        }
      }
      a.far(light.done, 'foldLight'); a.far(shade.done, 'foldShade'); a.far(cap.done, 'foldEdge');
    }

    // Plain block capitals made of bars.
    function name(text, out, length, y, turn) {
      const G = { V: [[0, 1, .5, 0], [.5, 0, 1, 1]], I: [[.5, 0, .5, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], M: [[0, 0, 0, 1], [0, 1, .5, .3], [.5, .3, 1, 1], [1, 1, 1, 0]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .8, .5], [0, 0, 1, 0]], G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, .5], [1, .5, .55, .5]], A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .4, .78, .4]], L: [[0, 1, 0, 0], [0, 0, 1, 0]] };
      const wide = ch => ch === ' ' ? 0.9 : ch === 'I' ? 0.7 : ch === 'M' ? 1.75 : 1.4, gap = 0.55, H = 3.3, total = [...text].reduce((s, ch) => s + wide(ch) + gap, -gap), k = Math.min(1.15, length / total);
      let u = -total * k / 2;
      for (const ch of text) {
        const w = wide(ch) * k;
        for (const [x0, y0, x1, y1] of G[ch] || []) {
          // Seen from the front, the reading direction runs along the wall from left to right.
          const ax = u + x0 * w, bx = u + x1 * w, ay = y0 * H, by = y1 * H, l = Math.hypot(bx - ax, by - ay), g = cube(l + 0.34, 0.4, 0.45);
          g.rotateZ(Math.atan2(by - ay, bx - ax)); g.translate((ax + bx) / 2, (ay + by) / 2 + 0.2, 0); g.rotateY(Math.PI); a.far(g, 'letter', { ...out(0, 0.2), y, turn });
        }
        u += w + gap * k;
      }
      for (const s of [-0.45, -0.15, 0.15, 0.45]) a.near(bar(V(out(s * length, -0.4), y - 0.6), V(out(s * length, 0), y + 1.6), 0.09), 'screenFrame');
    }

    // ---------- Whale square: a pale round plaza with a mermaid fountain in the middle ----------
    function square() {
      const area = a.areas(q => q.name === 'Quảng trường Cá voi')[0], c = P(-107, -98); if (area) a.paint(area.outer, 'paving');
      for (const r of [31, 22, 13]) a.paint(disc(c, r, 36), 'pavingLine', { holes: [disc(c, r - 0.7, 36)] });
      a.far(new T.CylinderGeometry(6.6, 6.9, 0.7, 20), 'basin', { ...c, y: 0.35 }); a.far(new T.CylinderGeometry(6, 6, 0.1, 20), 'jet', { ...c, y: 0.72 });
      a.far(new T.CylinderGeometry(1.5, 2.3, 1.1, 9), 'bronze', { ...c, y: 1.1 });
      for (const s of [0, Math.PI]) {
        // One mermaid: the tail winds round the other's, then the body rises with an arm lifted.
        const q = (w, r, y) => V({ x: c.x + Math.cos(w + s) * r, z: c.z + Math.sin(w + s) * r }, y);
        const line = [q(-2.6, 1.7, 1.5), q(-1.5, 1.05, 2.0), q(-0.4, 0.8, 2.7), q(0.5, 0.65, 3.4), q(0.9, 0.55, 4.4)], R = [0.2, 0.42, 0.5, 0.44, 0.4];
        for (let i = 1; i < line.length; i++) a.near(bar(line[i - 1], line[i], R[i - 1], R[i], 7), 'bronze');
        a.near(new T.SphereGeometry(0.32, 8, 6), 'bronze', { x: line[4].x, z: line[4].z, y: 4.95 });
        a.near(bar(q(0.9, 0.55, 4.35), q(0.55, 1.25, 5.0), 0.15, 0.1), 'bronze'); a.near(bar(q(0.55, 1.25, 5.0), q(0.7, 0.95, 5.8), 0.1, 0.07), 'bronze'); a.near(bar(q(0.9, 0.55, 4.3), q(1.7, 0.95, 3.7), 0.15, 0.09), 'bronze');
        const fin = new T.ConeGeometry(0.75, 1.1, 4); fin.scale(1, 1, 0.25); a.near(fin, 'bronze', { x: line[0].x, z: line[0].z, y: 1.75, turn: 40 + s * 57.3 });
      }
      for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2, p = r => V({ x: c.x + Math.cos(w) * r, z: c.z + Math.sin(w) * r }, 0); const x = p(5.4), y = p(4.2), z = p(2.7); x.y = 0.75; y.y = 2.2; z.y = 0.9; a.near(bar(x, y, 0.09, 0.07, 4), 'jet'); a.near(bar(y, z, 0.07, 0.05, 4), 'jet'); }
      // Tall floodlight masts.
      for (const [e, n] of [[-68, -99], [-148, -116]]) {
        const p = P(e, n); a.far(new T.CylinderGeometry(0.16, 0.38, 24, 7, 1, true), 'mast', { ...p, y: 12 }); a.far(new T.CylinderGeometry(1.5, 1.5, 0.3, 8), 'mast', { ...p, y: 24 });
        for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; a.far(cube(0.95, 0.75, 0.4), 'lamp', { x: p.x + Math.cos(w) * 1.7, z: p.z + Math.sin(w) * 1.7, y: 23.6, turn: w * 57.3 + 90 }); }
      }
    }

    // ---------- The whale skeleton: a walk under white ribs, high near the square and low at the tail ----------
    function whale() {
      const path = new T.CatmullRomCurve3([[-110, -57], [-117, -42], [-120.5, -20], [-120, 2], [-119.5, 20], [-123.5, 40], [-126, 56], [-132, 68]].map(p => V(P(...p), 0)));
      const tall = u => u < 0.28 ? 6.4 + 4 * Math.sin(u / 0.28 * Math.PI / 2) : 3.3 + 7.1 * Math.cos((u - 0.28) / 0.72 * Math.PI / 2) ** 0.9;
      const foot = (u, s) => { const k = Math.min(1, Math.max(0, u)), p = path.getPointAt(k), t = path.getTangentAt(k), r = tall(k) * 0.9; return new T.Vector3(p.x - t.z * r * s, 0, p.z + t.x * r * s); };
      const rib = (u0, u1, r) => {
        const p = foot(u0, -1), q = foot(u1, 1), h = tall((Math.min(1, Math.max(0, u0)) + Math.min(1, Math.max(0, u1))) / 2), pts = [];
        for (let i = 0; i <= 10; i++) { const w = Math.PI * i / 10, k = (1 - Math.cos(w)) / 2; pts.push(new T.Vector3(p.x + (q.x - p.x) * k, Math.sin(w) * h, p.z + (q.z - p.z) * k)); }
        a.far(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, r, 4, false), 'bone');
      };
      // The front half is a lattice of crossing ribs, the tail has single ones.
      for (let i = 0; i <= 9; i++) { const u = i * 0.058; rib(u - 0.04, u + 0.07, 0.17); rib(u + 0.07, u - 0.04, 0.17); }
      for (let u = 0.62; u < 1.01; u += 0.055) rib(u, u, 0.16);
      const spine = []; for (let i = 0; i <= 14; i++) { const p = path.getPointAt(i / 14); spine.push(new T.Vector3(p.x, tall(i / 14) + 0.05, p.z)); }
      a.far(new T.TubeGeometry(new T.CatmullRomCurve3(spine), 22, 0.26, 5, false), 'bone');
      a.line([0, 0.2, 0.4, 0.6, 0.8, 1].map(u => { const p = path.getPointAt(u); return { x: p.x, z: p.z }; }), 4.5, 'paving');
    }

    // ---------- Salt lake: turquoise water, pale at the edge, with white sand round it ----------
    function lake() {
      const water = a.areas(q => q.kind === 'water' && q.name === 'Hồ Biển Mặn')[0]; if (!water) return;
      const mid = water.outer[0], sand = a.areas(q => q.kind === 'sand' && q.holes?.length && q.outer.some(p => a.dist(p, mid) < 90))[0];
      if (sand) a.paint(sand.outer, 'beach', { holes: sand.holes });
      a.paint(water.outer, 'shallow'); a.paint(inset(water.outer, 5), 'mid'); a.paint(inset(water.outer, 14), 'deep');
      for (const [e, n, t] of [[40, -40, 65], [66, -22, 40], [150, -30, 100]]) {
        const g = new T.SphereGeometry(1, 8, 5); g.scale(0.42, 0.28, 1.9); a.near(g, 'kayak', { ...P(e, n), y: 0.2, turn: t });
        a.near(new T.CylinderGeometry(0.2, 0.26, 0.8, 6), 'orange', { ...P(e, n), y: 0.7 }); a.near(new T.SphereGeometry(0.17, 6, 4), 'timber', { ...P(e, n), y: 1.25 });
      }
      for (const [e, n] of [[-6, -62], [10, -72], [40, -76], [75, -68], [110, -66], [146, -68], [190, -74]]) a.near(cube(1, 0.8, 1), 'buoy', { ...P(e, n), y: 0.3 });
    }

    // ---------- On the sand ----------
    function beach() {
      const hut = (e, n, k = 1) => {
        const p = P(e, n); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) a.near(new T.CylinderGeometry(0.1, 0.12, 2.6, 5, 1, true), 'timber', { x: p.x + x * 1.4 * k, z: p.z + z * 1.4 * k, y: 1.3 });
        a.near(new T.ConeGeometry(2.9 * k, 1.1, 9, 1, true), 'strawDark', { ...p, y: 2.9 }); a.near(new T.ConeGeometry(2.2 * k, 1.9, 9, 1, true), 'straw', { ...p, y: 3.75 });
        a.near(cube(2 * k, 0.4, 0.8), 'timber', { ...p, y: 0.25 });
      };
      for (let i = 0; i < 9; i++) hut(22 + i * 8.2, -109 + (i % 2) * 4.5, 1);
      for (let i = 0; i < 5; i++) hut(58 + i * 9, 129 - i * 1.5 + (i % 2) * 4, 0.95);
      const shades = ['red', 'yellow', 'green', 'orange', 'posterC'];
      const shade = (e, n, i) => {
        const p = P(e, n); a.near(new T.CylinderGeometry(0.06, 0.06, 2.4, 5, 1, true), 'mast', { ...p, y: 1.2 }); a.near(new T.ConeGeometry(1.7, 0.7, 8, 1, true), shades[i % 5], { ...p, y: 2.5 });
        a.near(cube(0.7, 0.25, 1.9), 'plain', { x: p.x + 1.1, z: p.z, y: 0.35, turn: 60 });
      };
      [[-46, -52], [-45, -40], [-47, -28], [-43, -14], [-38, -2], [-31, 8], [-24, 18], [-15, 28], [-6, 42], [0, 55], [6, 68], [10, 80], [18, 92], [24, 104]].forEach(([e, n], i) => shade(e, n, i));

      // Painted booths and a timber fence at the mall end of the beach.
      for (const [e, n, t] of [[284, -58, 90], [281, -41, 78], [272, -26, 62]]) { const p = P(e, n); a.far(cube(11, 2.9, 3), 'booth', { ...p, y: 1.45, turn: t }); a.far(cube(12, 0.25, 4), 'timber', { ...p, y: 3, turn: t }); }
      const f = [[262, -90], [270, -84], [275, -76], [277, -68]].map(p => P(...p));
      for (let i = 1; i < f.length; i++) { const p = f[i - 1], q = f[i], n = Math.round(a.dist(p, q) / 0.8); for (const y of [0.5, 1.1]) a.near(bar(V(p, y), V(q, y), 0.06, 0.06, 4), 'timber'); for (let k = 0; k < n; k++) a.near(cube(0.16, 1.5, 0.16), 'timber', { ...mix(p, q, k / n), y: 0.75 }); }

      // White arch on the west beach.
      const g = P(-36, 22); for (const s of [-2, 2]) a.near(cube(0.5, 3.6, 0.5), 'plain', { x: g.x + s * 0.65, z: g.z + s * 0.76, y: 1.8, turn: 49 }); a.near(cube(5, 0.6, 0.7), 'plain', { ...g, y: 3.8, turn: 49 });

      // Beach house: low white roofs over blue glass, in place of two blocks that the data shows too tall.
      let step = 0; for (const b of a.buildings(q => { const e = q.center.x - o.x, n = o.z - q.center.z; return e > -74 && e < -58 && n > -56 && n < -22 && q.height < 12; })) {
        if (b.fronts) continue;
        a.replace(b.id); a.walls(b.outer, 0, 3.4, 'poolGlass', 'glass');
        const s = edges(b.outer).sort((x, y) => y.l - x.l)[0], wide = Math.max(...b.outer.map(p => Math.abs((p.x - s.p.x) * s.nx + (p.z - s.p.z) * s.nz))), turn = Math.atan2(s.nx, -s.nz) * 180 / Math.PI;
        a.far(cube(s.l + 4, 0.55, wide + 4.5), 'plain', { ...b.center, y: 3.7 + 0.65 * step++, turn });
      }
    }
  },
};
