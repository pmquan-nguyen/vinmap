// Part 05: The Zenpark and its Japanese garden, Ruby car park, The Pavilion and its Botanic Garden,
// The Senique, the lake plaza of Công viên Biển Hồ, and the building sites of Masteri Lakeside and LUMIÈRE.
// Plans below are written as [east, north] in metres from ORIGIN. NOTES.md says what is measured and what is guessed.
const ORIGIN = [105.9445, 21.0015];
const ZENPARK = ['w1223678104', 'w1223678101', 'w1223678102', 'w1223678103'];
const PAVILION = ['w1223678109', 'w1223678107', 'w1223678108', 'w1223678110'];
const GARAGE = 'w1223678105';

export default {
  id: 'part-05',
  colors: {
    zenWall: '#b9bbc0', zenBalcony: '#7e838c', frame: '#f6f5f1', amber: ['#eea436', '#a8701f'], zenBase: '#8d9097',
    pavWall: '#f1efe9', pavBalcony: '#8b979c', pavBase: '#cdbfa6',
    koi: '#4d9486', rim: '#8fa0a8', rock: '#a9b4ba', rockDark: '#8b979f', gravel: '#f1ede2', rake: '#d9d2c2', red: ['#d3222b', '#7d1d24'], black: '#33343a',
    pagoda: '#d8c6a6', pagodaRoof: '#b39f80', lantern: ['#fff1c9', '#ffdf98'], lawn: '#a3cf72', timber: '#b77b4d', woven: ['#cf9a45', '#a9793a'], weave: '#cda585',
    glassRoof: '#dfeef2', poolBlue: ['#3fb4e0', '#1d7fae'], teal: '#35a3a0', purple: '#b56fb0', yellow: '#efd06b', toyRed: '#d9483f', toyBlue: '#3f7fc4',
    senWall: '#e8d5c4', senRoof: '#cfc0b0', terracotta: '#cb8b6b',
    concrete: '#c3c1ba', core: '#a5a39c', net: '#35a08a', fence: '#e6e9ea', fenceBlue: '#2f5f9e', rust: '#a9623f',
  },
  views: [
    { name: 'above', at: [105.9462, 21.0011], distance: 850, look: 20, tilt: 0.75, night: true },
    { name: 'zen-garden', at: [105.94283, 21.00136], distance: 75, look: 285, tilt: 0.95, night: true },
    { name: 'zen-top', at: [105.94285, 21.00138], distance: 95, look: 0, tilt: 0.3 },
    { name: 'pavilion-garden', at: [105.94570, 21.00248], distance: 90, look: 330, tilt: 0.75 },
    { name: 'ruby-roof', at: [105.94415, 21.00200], distance: 190, look: 300, tilt: 0.6 },
    { name: 'senique', at: [105.95055, 21.00130], distance: 430, look: 40, tilt: 0.9, night: true },
    { name: 'sites', at: [105.94690, 21.00190], distance: 520, look: 20, tilt: 0.8 },
    { name: 'plaza', at: [105.94745, 21.00093], distance: 150, look: 30, tilt: 0.7 },
    { name: 'zen-shops', at: [105.94283, 21.00136], distance: 120, look: 0, tilt: 1.1 },
    { name: 'zen-row', at: [105.94338, 21.00185], distance: 40, look: 234, tilt: 1.15, night: true },
    { name: 'street-zenpark', at: [105.94279, 20.99982], street: true, look: 330 },
    { name: 'street-senique', at: [105.94945, 21.00132], street: true, look: 110 },
    { name: 'street-pavilion', at: [105.94560, 21.00130], street: true, look: 40 },
  ],

  build(a) {
    const T = a.THREE, O = a.at(...ORIGIN), P = (e, n) => ({ x: O.x + e, z: O.z - n }), ring = r => r.map(p => P(...p));
    const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
    const bearing = (e, n) => Math.atan2(e, n) * 180 / Math.PI;
    // A plan frame: origin, and the direction its first axis runs. The second axis points to the right of it.
    const plan = (e0, n0, e, n) => { const l = Math.hypot(e, n), c = e / l, s = n / l; return { at: (u, v) => [e0 + u * c + v * s, n0 + u * s - v * c], turn: bearing(c, s) }; };
    const box = (kind, c, [e, n], y, w, h, d, turn = 0) => a[kind](new T.BoxGeometry(w, h, d), c, { ...P(e, n), y: y + h / 2, turn });
    const bar = (kind, c, p, q, r, sides = 4) => {
      const d = q.clone().sub(p), g = new T.CylinderGeometry(r, r, d.length(), sides, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); a[kind](g, c);
    };
    // A flat plate with the outline of a plan, facing up.
    const plate = (kind, c, pts, y) => {
      const s = new T.Shape(pts.map(([e, n]) => new T.Vector2(e, n))), g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(O.x, y, O.z); a[kind](g, c);
    };
    const oval = (e, n, rx, ry, k = 20, turn = 0) => Array.from({ length: k }, (_, i) => { const t = i / k * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry, c = Math.cos(turn), s = Math.sin(turn); return [e + x * c - y * s, n + x * s + y * c]; });

    // ---- Strips on a facade: thin raised bands, a few triangles each.
    const walls = pts => {
      let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p.x * q.z - q.x * p.z; });
      const r = area > 0 ? [...pts].reverse() : pts;
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q.x - p.x, q.z - p.z) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, l, dx, dz, nx: -dz, nz: dx }; });
    };
    const face = () => {
      const pos = [], quad = (A, B, C, D) => pos.push(...A, ...B, ...C, ...A, ...C, ...D);
      return {
        // From u0 to u1 along the wall and y0 to y1 up it, standing `out` metres proud. `edges`: which narrow faces to close.
        strip(s, u0, u1, y0, y1, out, edges = '') {
          const at = (u, y, o) => [s.p.x + s.dx * u + s.nx * o, y, s.p.z + s.dz * u + s.nz * o];
          quad(at(u0, y0, out), at(u1, y0, out), at(u1, y1, out), at(u0, y1, out));
          if (edges.includes('t')) quad(at(u0, y1, out), at(u1, y1, out), at(u1, y1, 0), at(u0, y1, 0));
          if (edges.includes('b')) quad(at(u0, y0, 0), at(u1, y0, 0), at(u1, y0, out), at(u0, y0, out));
          if (edges.includes('s')) { quad(at(u0, y0, 0), at(u0, y0, out), at(u0, y1, out), at(u0, y1, 0)); quad(at(u1, y0, out), at(u1, y0, 0), at(u1, y1, 0), at(u1, y1, out)); }
          if (edges.includes('i')) quad(at(u1, y0, -0.1), at(u0, y0, -0.1), at(u0, y1, -0.1), at(u1, y1, -0.1));
        },
        // A slanted band on the wall.
        slant(s, u0, y0, u1, y1, w, out) {
          const at = (u, y) => [s.p.x + s.dx * u + s.nx * out, y, s.p.z + s.dz * u + s.nz * out];
          if (u1 > u0) quad(at(u0, y0 - w), at(u1, y1 - w), at(u1, y1), at(u0, y0)); else quad(at(u1, y1 - w), at(u0, y0 - w), at(u0, y0), at(u1, y1));
        },
        add(kind, c) { if (!pos.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); a[kind](g, c); },
      };
    };
    const lamp = (e, n) => {
      const p = P(e, n); a.near(new T.CylinderGeometry(0.07, 0.11, 3.6, 5, 1, true), 'black', { ...p, y: 1.8 });
      for (const [dx, y] of [[-0.45, 3.5], [0.45, 3.5], [0, 4]]) a.near(new T.CylinderGeometry(0.2, 0.13, 0.5, 5), 'lantern', { x: p.x + dx, z: p.z, y });
      a.near(new T.BoxGeometry(1, 0.1, 0.1), 'black', { ...p, y: 3.2 });
    };
    const bench = (e, n, turn) => { box('near', 'timber', [e, n], 0.4, 1.9, 0.12, 0.55, turn); box('near', 'rockDark', [e, n], 0, 1.4, 0.4, 0.35, turn); };

    // ==== The Zenpark: grey walls in a white grid, orange-yellow frames round the lowest floors.
    a.restyle(ZENPARK, { wall: 'zenWall', accent: 'zenBalcony', base: 'zenBase' });
    for (const id of ZENPARK) for (const b of a.building(id)) {
      const top = b.height, white = face(), amber = face();
      for (const s of walls(b.outer)) {
        if (s.l < 3) continue;
        const bays = Math.max(1, Math.round(s.l / 11));
        for (let i = 0; i <= bays; i++) {
          const u = Math.min(s.l - 0.45, Math.max(0.45, s.l * i / bays)); white.strip(s, u - 0.45, u + 0.45, 18, top + 1.8, 0.3);
        }
        for (let y = 31; y < top - 4; y += 13.2) white.strip(s, 0, s.l, y, y + 0.9, 0.35);
        if (s.l < 9) continue;
        const wide = Math.max(1, Math.round(s.l / 14) | 1);    // an odd number of bays keeps the name sign clear
        amber.strip(s, 0, s.l, 17.2, 18, 0.7, 'tb');
        for (let i = 0; i <= wide; i++) { const u = Math.min(s.l - 0.35, Math.max(0.35, s.l * i / wide)); amber.strip(s, u - 0.35, u + 0.35, 5.2, 17.2, 0.7, 's'); }
      }
      white.add('far', 'frame'); amber.add('near', 'amber');
    }
    // The shop row at street level (from a photo of one Zenpark frontage): mustard posts carried down to the pavement and slatted
    // canopies at two alternating heights, only where a wall faces a road. Which walls carry them is a guess.
    const facing = s => s.l >= 9 && a.roadNear({ x: s.p.x + s.dx * s.l / 2 + s.nx * 3, z: s.p.z + s.dz * s.l / 2 + s.nz * 3 }, 17);
    const fronts = [];
    // Nothing of the row may reach over a carriageway.
    const clear = (s, u, out) => { const r = a.roadNear({ x: s.p.x + s.dx * u + s.nx * out, z: s.p.z + s.dz * u + s.nz * out }, 9); return !r || r.road.walkOnly || r.road.tunnel || r.d > (r.road.width || 6) / 2 + 0.3; };
    for (const id of ZENPARK) for (const b of a.building(id)) {
      if (b.base > 0.5) continue;
      const post = face(), slats = face();
      for (const s of walls(b.outer)) {
        if (!facing(s)) continue;
        const wide = Math.max(1, Math.round(s.l / 14) | 1), step = s.l / wide;
        for (let i = 0; i <= wide; i++) { const u = Math.min(s.l - 0.35, Math.max(0.35, step * i)); if ([u - 0.35, u, u + 0.35].every(v => clear(s, v, 0.7))) post.strip(s, u - 0.35, u + 0.35, 0, 5.2, 0.7, 's'); }
        for (let i = 0; i < wide; i++) {
          const u0 = step * i + 0.8, u1 = step * (i + 1) - 0.8, y = i % 2 ? 3.95 : 3.55;
          if (!Array.from({ length: 9 }, (_, k) => u0 + (u1 - u0) * k / 8).every(u => clear(s, u, 1.7))) continue;
          post.strip(s, u0, u1, y, y + 0.3, 1.7, 'tbs');
          for (let u = u0 + 0.5; u < u1 - 0.3; u += 1.7) slats.strip(s, u, u + 0.16, y, y + 0.3, 1.72);
        }
        fronts.push(s);
      }
      post.add('near', 'amber'); slats.add('near', 'timber');
    }
    // The curved row of yellow posts by the planting, bowed towards the road, on the longest front with room for it.
    const row = f => Array.from({ length: 30 }, (_, i) => {
      const t = i / 29, u = f.l / 2 + (t - 0.5) * Math.min(18, f.l), out = 2.1 + 0.9 * Math.sin(t * Math.PI);
      return { u, out, x: f.p.x + f.dx * u + f.nx * out, z: f.p.z + f.dz * u + f.nz * out };
    });
    const fit = fronts.sort((p, q) => q.l - p.l).find(f => row(f).every(q => clear(f, q.u, q.out + 0.2)));
    if (fit) { for (const q of row(fit)) a.near(new T.BoxGeometry(0.2, 1.1, 0.2), 'amber', { x: q.x, z: q.z, y: 0.55 }); }

    // ---- Japanese garden, in the arms of R1.02, looking out between R1.02 and R1.01.
    // A stray building outline lies across the tennis court; the court is the surveyed one.
    a.replace(a.buildings(b => b.id === 'dbe60244-398d-415a-a2af-5c6081b3858d').map(b => b.id));
    a.paint(ring([[-197, 1], [-169, 21], [-153, 8], [-157, -1], [-157, -9], [-149.5, -27], [-157, -34.5], [-164, -34], [-172, -43], [-179, -38], [-179, -28]]), 'lawn');
    const pond = [[-170, 15], [-162.5, 11], [-159, 4], [-160.5, -5], [-166, -11], [-169.5, -15], [-169, -20], [-165, -25], [-163.5, -31], [-167, -34], [-174, -33.5], [-177, -28], [-175.5, -21], [-176, -14], [-183, -9.5], [-190, -4], [-189.5, 3], [-180, 11.5]];
    const grown = pond.map(([e, n]) => { const c = [-172, -6], l = Math.hypot(e - c[0], n - c[1]); return [e + (e - c[0]) / l * 0.8, n + (n - c[1]) / l * 0.8]; });
    a.paint(ring(grown), 'rim'); a.paint(ring(pond), 'koi');
    const edge = [];
    pond.forEach((p, i) => { const q = pond[(i + 1) % pond.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 2.6)); for (let k = 0; k < n; k++) edge.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    const atBridge = ([e, n]) => Math.abs(n + 17.5) < 2.2 || Math.abs(n + 28.5) < 2.6;
    edge.forEach((p, i) => {
      if (atBridge(p) || p[1] < -29.5) return;
      const r = 0.65 + (i * 7 % 5) * 0.16, big = i % 9 === 4 ? 1.9 : 1;
      a.near(new T.DodecahedronGeometry(r * big, 0), i % 3 ? 'rock' : 'rockDark', { ...P(...p), y: r * big * 0.55, turn: i * 47, scale: [1.25, 0.8, 1] });
    });
    // An arched bridge: deck, side beams, and railings with capped posts.
    const bridge = ([e, n], turn, span, rise, wide, c, deck, posts) => {
      const o = P(e, n), t = turn * Math.PI / 180, at = (u, y, v) => V(o.x + Math.cos(t) * u - Math.sin(t) * v, y, o.z + Math.sin(t) * u + Math.cos(t) * v);
      const lift = u => 0.3 + rise * (1 - (u * 2 / span) ** 2), N = 10;
      for (let i = 0; i < N; i++) {
        const u0 = (i / N - 0.5) * span, u1 = ((i + 1) / N - 0.5) * span, y0 = lift(u0), y1 = lift(u1), g = new T.BoxGeometry(Math.hypot(u1 - u0, y1 - y0) + 0.05, 0.22, wide);
        g.rotateZ(Math.atan2(y1 - y0, u1 - u0)); a.near(g, deck, { x: at((u0 + u1) / 2, 0, 0).x, z: at((u0 + u1) / 2, 0, 0).z, y: (y0 + y1) / 2, turn });
        for (const v of [-wide / 2, wide / 2]) for (const [dy, r] of [[-0.1, 0.17], [0.55, 0.06], [1, 0.09]]) bar('near', c, at(u0, y0 + dy, v), at(u1, y1 + dy, v), r);
      }
      for (let i = 0; i <= posts; i++) for (const v of [-wide / 2, wide / 2]) {
        const u = (i / posts - 0.5) * span, y = lift(u), q = at(u, 0, v), end = i === 0 || i === posts;
        a.near(new T.BoxGeometry(0.26, end ? 1.7 : 1.4, 0.26), c, { x: q.x, z: q.z, y: y + (end ? 0.65 : 0.5), turn });
        a.near(new T.ConeGeometry(0.2, 0.35, 5), 'black', { x: q.x, z: q.z, y: y + (end ? 1.65 : 1.35) });
      }
    };
    bridge([-170.2, -28.5], 14, 17.5, 1.5, 2.4, 'red', 'timber', 8);
    bridge([-172.6, -17.5], 0, 8.4, 0.9, 1.8, 'black', 'black', 4);
    // Stone pagoda: a stepped base, five roofs that shrink towards the top, and a ringed finial.
    {
      const e = -158.6, n = -15.5, q = P(e, n), turn = 20;
      box('near', 'pagoda', [e, n], 0, 4.4, 0.7, 4.4, turn); box('near', 'pagoda', [e, n], 0.7, 3.5, 0.8, 3.5, turn);
      let y = 1.5;
      for (let i = 0; i < 5; i++) {
        const k = 1 - i * 0.12, h = 1.05 * k + 0.15; box('near', 'pagoda', [e, n], y, 1.75 * k, h, 1.75 * k, turn); y += h;
        a.near(new T.CylinderGeometry(1.15 * k, 2.35 * k, 0.55, 4), 'pagodaRoof', { ...q, y: y + 0.27, turn: turn + 45 }); box('near', 'pagodaRoof', [e, n], y - 0.12, 3.32 * k, 0.14, 3.32 * k, turn); y += 0.52;
      }
      a.near(new T.CylinderGeometry(0.12, 0.42, 1.9, 7), 'pagoda', { ...q, y: y + 0.95 });
      for (let i = 0; i < 3; i++) a.near(new T.CylinderGeometry(0.42 - i * 0.08, 0.42 - i * 0.08, 0.14, 7), 'pagodaRoof', { ...q, y: y + 0.45 + i * 0.45 });
    }
    // Torii over the garden path, square to it.
    {
      const p = [-152.2, 3.6], t = plan(...p, 0.78, -0.62), turn = t.turn - 90;
      for (const s of [-1, 1]) { const q = P(...t.at(s * 2, 0)); a.near(new T.CylinderGeometry(0.2, 0.26, 4.6, 8, 1, true), 'red', { ...q, y: 2.3 }); a.near(new T.CylinderGeometry(0.34, 0.36, 0.5, 8), 'black', { ...q, y: 0.25 }); }
      box('near', 'red', p, 3.55, 5, 0.32, 0.26, turn); box('near', 'red', p, 4.5, 5.6, 0.36, 0.42, turn); box('near', 'black', p, 4.86, 6.3, 0.26, 0.62, turn); box('near', 'red', p, 3.85, 0.4, 0.7, 0.2, turn);
    }
    // Dry garden: raked gravel rings round three stones. Low stone lanterns by the water.
    a.paint(ring(oval(-181.6, -15, 4.8, 3.6, 18, 0.9)), 'gravel');
    for (const [e, n, r] of [[-183.2, -13.8, 0.9], [-179.6, -16.2, 0.7], [-181.2, -16, 0.5]]) { a.paint(ring(oval(e, n, r + 1, r + 1, 12)), 'rake'); a.paint(ring(oval(e, n, r + 0.7, r + 0.7, 12)), 'gravel'); a.near(new T.DodecahedronGeometry(r, 0), 'rockDark', { ...P(e, n), y: r * 0.8, scale: [1, 1.2, 0.8] }); }
    for (const [e, n] of [[-162, -9.5], [-158, 9], [-186, 7.5], [-162, -23]]) {
      const q = P(e, n); a.near(new T.CylinderGeometry(0.16, 0.26, 0.9, 6, 1, true), 'pagoda', { ...q, y: 0.45 }); a.near(new T.BoxGeometry(0.55, 0.45, 0.55), 'lantern', { ...q, y: 1.12 }); a.near(new T.ConeGeometry(0.7, 0.45, 6), 'pagodaRoof', { ...q, y: 1.55 });
    }
    for (const p of [[-155, -13], [-153, -24], [-159, 13], [-172, 18], [-192, 0]]) lamp(...p);
    for (const [e, n, t] of [[-156.2, 5, 60], [-155, -19, 70], [-166, 15.5, 30]]) bench(e, n, t);

    // ==== Ruby car park: the pool under a white glazed frame, plant block, round timber deck and roof lawn.
    a.restyle(GARAGE, { wall: 'white', roof: 'slab' });
    {
      const G = plan(-80, 73, 0.8, 0.595), top = (a.building(GARAGE)[0]?.height || 16) + 0.15, rect = (s0, s1, t0, t1) => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => G.at(s, t));
      const mid = (s0, s1, t0, t1) => G.at((s0 + s1) / 2, (t0 + t1) / 2);
      plate('far', 'timber', rect(-3, 48, 15, 45), top); plate('far', 'poolBlue', rect(0, 45, 21, 38), top + 0.12);
      plate('far', 'lawn', rect(-13, 26, 47, 62), top); plate('far', 'timber', oval(6, 66, 9.5, 9.5, 18), top + 0.1); plate('far', 'timber', rect(14, 24, 50, 60), top + 0.1);
      box('far', 'frame', mid(50, 65, 15, 50), top, 35, 5, 15, G.turn);
      // Glazed roof: beams across and along, with panes left open over the middle of the pool.
      const H = 6.2;
      for (let i = 0; i <= 8; i++) { const s = -2 + i * 50 / 8; box('far', 'frame', G.at(s, 30), top + H, 30, 0.5, 0.5, G.turn); for (const t of [15.3, 44.7]) box('near', 'frame', G.at(s, t), top, 0.4, H, 0.4, G.turn); }
      for (const t of [15.3, 25, 35, 44.7]) box('far', 'frame', G.at(23, t), top + H + 0.1, 0.5, 0.45, 50, G.turn);
      for (const [s0, s1] of [[-2, 10.5], [35.5, 48]]) for (const t0 of [16, 35.5]) plate('far', 'glassRoof', rect(s0, s1, t0, t0 + 8.7), top + H + 0.3);
      for (const [s, t] of [[-8, 52], [0, 58], [8, 53]]) { const q = P(...G.at(s, t)); a.near(new T.ConeGeometry(2, 0.8, 6), s ? 'yellow' : 'toyBlue', { ...q, y: top + 2.8 }); a.near(new T.CylinderGeometry(0.07, 0.07, 2.5, 4, 1, true), 'frame', { ...q, y: top + 1.25 }); }
    }

    // ==== The Pavilion: pale towers with fine upright ribs, and white frames standing above the roof.
    a.restyle(PAVILION, { wall: 'pavWall', accent: 'pavBalcony', base: 'pavBase' });
    for (const id of PAVILION) for (const b of a.building(id)) {
      const top = b.height, rib = face(), crown = face();
      for (const s of walls(b.outer)) {
        if (s.l < 6) continue;
        const n = Math.max(1, Math.round(s.l / 6.5));
        for (let i = 0; i <= n; i++) { const u = Math.min(s.l - 0.25, Math.max(0.25, s.l * i / n)); rib.strip(s, u - 0.25, u + 0.25, 8, top, 0.3); }
        if (s.l > 14) { crown.strip(s, 0, s.l, top - 1.5, top + 1, 0.5); crown.strip(s, 0, s.l, top + 3.8, top + 5.2, 0.5, 'ti'); for (const u of [0.6, s.l / 2, s.l - 0.6]) crown.strip(s, u - 0.6, u + 0.6, top + 1, top + 3.8, 0.5, 'i'); }
      }
      rib.add('far', 'frame'); crown.add('far', 'frame');
    }

    // ---- Botanic Garden: lawn, pond with the yoga island under a woven shell, nest seats and the tropical play area.
    a.paint(ring([[122, 153], [145, 120], [151.5, 106], [150, 95], [153, 78], [134, 62], [100, 106], [84, 129]]), 'lawn');
    a.paint(ring([[113, 231], [122.5, 219.5], [40, 174], [31, 188.5]]), 'lawn');
    const lake = [[135.4, 118.7], [142, 114.2], [143.4, 107.7], [139.4, 100.6], [133.9, 97.7], [128.2, 99.2], [122.2, 101.2], [115.5, 101.9], [109.3, 105.9], [107.4, 112.1], [110, 117.9], [113.9, 123], [119.6, 124.5], [124, 123], [129.5, 123.5]], isle = [125.3, 110.8];
    a.paint(ring(lake.map(([e, n]) => [isle[0] + (e - isle[0]) * 1.06, isle[1] + (n - isle[1]) * 1.06])), 'slab'); a.paint(ring(lake), 'pool');
    // Wide steps under the water show as paler rings.
    a.paint(ring(oval(...isle, 10.6, 9.4, 22)), 'fountain'); a.paint(ring(oval(...isle, 8.9, 7.8, 22)), 'pool');
    a.paint(ring(oval(...isle, 7.2, 6.4, 20)), 'slab'); a.paint(ring(oval(...isle, 6.5, 5.7, 20)), 'lawn');
    {
      // The shell: arches that lean back and shrink, tied together by slanted strips.
      const F = plan(isle[0], isle[1] + 0.4, -0.35, 0.94), R = 6, M = 9, node = (i, k) => { const s = i / 5, r = 5.2 - s * 1.5, h = 6 - s * 2.2, t = Math.PI * k / M, [e, n] = F.at(-3 + s * 6.4, -Math.cos(t) * r), p = P(e, n); return V(p.x, Math.sin(t) * h + 0.1, p.z); };
      for (let i = 0; i < R; i++) for (let k = 0; k < M; k++) { bar('near', 'woven', node(i, k), node(i, k + 1), i ? 0.13 : 0.28); if (i < R - 1) { bar('near', 'woven', node(i, k), node(i + 1, k + 1), 0.11); bar('near', 'woven', node(i, k + 1), node(i + 1, k), 0.11); } }
    }
    const nest = (e, n) => {
      const q = P(e, n), at = (k, i) => { const t = i * Math.PI * 2 / 7, r = [1.35, 1.75, 1.45, 0.75, 0.05][k]; return V(q.x + Math.cos(t) * r, [0.1, 1.1, 2.3, 3.2, 3.8][k], q.z + Math.sin(t) * r); };
      for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) bar('near', 'woven', at(k, i), at(k + 1, i + (k % 2 ? 0.5 : -0.5) * 0.6), 0.09);
      for (const [y, r] of [[1.1, 1.75], [2.3, 1.45]]) { const g = new T.TorusGeometry(r, 0.08, 4, 9); g.rotateX(Math.PI / 2); a.near(g, 'woven', { ...q, y }); }
      a.near(new T.CylinderGeometry(1.2, 1.2, 0.4, 9), 'timber', { ...q, y: 0.2 });
    };
    for (const p of [[119, 135], [141.5, 92.5], [132.5, 69], [21, 150]]) nest(...p);
    a.paint(ring([[131.8, 95.5], [139.5, 94], [143, 88.6], [138.5, 84.5], [133, 86.5]]), 'yellow', { over: true });
    a.paint(ring([[149.6, 87], [152, 82], [144.5, 81], [137, 76.5], [129, 69], [124, 74.4], [123, 82], [131, 79.5], [138, 85]]), 'teal', { over: true });
    a.paint(ring([[148, 80], [149.4, 77], [143, 79], [140, 77], [139, 69.5], [134.6, 66], [131, 69], [136, 71.8], [137, 77.5], [142, 81.5]]), 'purple', { over: true });
    // Play castle: coloured cubes with pointed roofs, joined by a tunnel.
    {
      const F = plan(129, 77.5, 0.83, 0.56);
      [['toyRed', 'yellow'], ['yellow', 'toyBlue'], ['toyBlue', 'toyRed'], ['toyRed', 'toyBlue']].forEach(([c, r], i) => { const q = F.at(i * 3.6, 0), h = i % 2 ? 2.6 : 1.8; box('near', c, q, 0, 1.8, h, 1.8, F.turn); a.near(new T.ConeGeometry(1.5, 1.2, 4), r, { ...P(...q), y: h + 0.6, turn: F.turn + 45 }); });
      box('near', 'yellow', F.at(5.4, 0), 0.6, 0.9, 0.9, 10, F.turn);
    }
    for (const p of [[105, 121], [117, 139], [137, 124], [147, 101], [128, 91], [110, 101]]) lamp(...p);
    for (const [e, n, t] of [[106, 124, 50], [121, 129, 0], [145, 105, 80], [118, 96, 10]]) bench(e, n, t);

    // ==== The lake plaza of Công viên Biển Hồ: a paved eye shape with a round shelter, and a rail on the water side.
    for (const id of ['w1194836333', 'w1194836330', 'w1194836329']) for (const area of a.areas(x => x.id === id)) {
      const r = area.outer, c = r.reduce((s, p) => ({ x: s.x + p.x / r.length, z: s.z + p.z / r.length }), { x: 0, z: 0 });
      a.paint(r.map(p => ({ x: c.x + (p.x - c.x) * 0.9, z: c.z + (p.z - c.z) * 0.9 })), 'gravel');
      a.paint(r.map(p => ({ x: c.x + (p.x - c.x) * 0.84, z: c.z + (p.z - c.z) * 0.84 })), 'plaza');
    }
    for (const b of a.building('w1294907467')) {
      const r = Math.max(...b.outer.map(p => a.dist(p, b.center))), q = b.center;
      a.near(new T.CylinderGeometry(r * 0.35, r + 1, 1.3, 18), 'frame', { x: q.x, z: q.z, y: b.height + 0.65 }); a.near(new T.CylinderGeometry(r * 0.3, r * 0.35, 0.5, 18), 'glassRoof', { x: q.x, z: q.z, y: b.height + 1.5 });
    }
    for (const p of [[293, -57], [322, -60], [300, -73], [317, -47], [381, -152], [394, -180], [464, -240], [492, -262]]) lamp(...p);
    for (const [e, n, t] of [[297, -56, 60], [320, -66, 120], [306, -75, 0], [378, -160, 60], [391, -176, 60], [466, -260, 60]]) bench(e, n, t);

    // ==== The Senique: three finished 37-floor towers, each two offset slabs running from the inner road to the avenue.
    {
      const site = a.areas(x => x.kind === 'construction' && /Senique/.test(x.name || ''))[0]; if (site) a.built(site.id);
      // First axis: along the site to the south-east. Second axis (negated) points to the avenue.
      const S = plan(478.2, 37.7, 0.594, -0.805), at = (u, v) => S.at(u, -v), top = 122, up = 118;
      const tower = (u0, u1, shift, v0, vm, v1) => {
        const r = ring([[u0, v0], [u1, v0], [u1, vm], [u1 + shift, vm], [u1 + shift, v1], [u0 + shift, v1], [u0 + shift, vm], [u0, vm]].map(p => at(...p)));
        a.walls(r, 4.6, top, 'senWall', 'tower'); a.walls(r, 0, 4.6, 'terracotta', 'shop');
        const g = new T.ShapeGeometry(new T.Shape(r.map(p => new T.Vector2(p.x, -p.z)))); g.rotateX(-Math.PI / 2); a.far(g, 'senRoof', { y: top });
        const band = face(), weave = face();
        for (const s of walls(r)) {
          band.strip(s, 0, s.l, 4.6, 5.8, 0.5, 'tb'); band.strip(s, 0, s.l, 60, 61.2, 0.4, 'tb'); band.strip(s, 0, s.l, up - 1, up, 0.4, 'tb'); band.strip(s, 0, s.l, top + 5, top + 6, 0.4, 'tbi');
          const n = Math.max(1, Math.round(s.l / 13)), w = s.l / n;
          // A loose lattice up the wall, closing to a tight one round the crown.
          if (s.l > 14) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const y = 6 + k * 28, c = (i + k) % 2; weave.slant(s, (i + c) * w, y, (i + 1 - c) * w, y + 28, 1.5, 0.3); }
          const m = Math.max(1, Math.round(s.l / 6)), q = s.l / m; for (let i = 0; i < m; i++) { weave.slant(s, i * q, up + 0.8, (i + 1) * q, top + 5.4, 0.8, 0.35); weave.slant(s, (i + 1) * q, up + 0.8, i * q, top + 5.4, 0.8, 0.4); }
        }
        band.add('far', 'terracotta'); weave.add('far', 'weave');
        for (const [u, v] of [[(u0 + u1) / 2, vm - 14], [(u0 + u1) / 2 + shift, vm + 14]]) box('far', 'senRoof', at(u, v), top, 9, 5.5, 13, S.turn);
      };
      tower(6, 31, 7, 9, 58, 108); tower(73, 98, -5, 9, 58, 112); tower(204, 228, 6, 9, 60, 112);
      // Central garden between Senique II and Premier.
      a.paint(ring([[104, 8], [198, 8], [198, 118], [104, 118]].map(p => at(...p))), 'lawn'); a.paint(ring(oval(...at(151, 62), 32, 21, 24, -0.93)), 'plaza'); a.paint(ring(oval(...at(151, 62), 28, 17, 24, -0.93)), 'lawn');
      a.paint(ring([[134, 88], [184, 88], [184, 96], [134, 96]].map(p => at(...p))), 'pool');
    }

    // ==== Building sites: bare floors as high as last reported, safety net on the newest ones, and a hoarding.
    const frame = (F, u, v, w, d, floors) => {
      const c = F.at(u, v), h = 3.4;
      box('far', 'core', c, 0, w - 3, floors * h, d - 3, F.turn);
      const slabs = face(), net = face(), r = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => P(...F.at(u + y, v + x)));
      for (const s of walls(r)) {
        for (let i = 1; i <= floors - 3; i++) slabs.strip(s, 0, s.l, i * h - 0.35, i * h, 0, 'b');
        const n = Math.max(1, Math.round(s.l / 8)); for (let i = 0; i <= n; i++) { const m = Math.min(s.l - 0.4, Math.max(0.4, s.l * i / n)); slabs.strip(s, m - 0.4, m + 0.4, 0, (floors - 3) * h, -0.05); }
        net.strip(s, 0, s.l, (floors - 3) * h, floors * h + 1.2, 0.5, 'i');
      }
      slabs.add('far', 'concrete'); net.add('far', 'net'); box('far', 'concrete', c, floors * h - 0.3, w, 0.3, d, F.turn);
      for (let i = 0; i < 5; i++) for (const x of [-0.35, 0, 0.35]) box('near', 'rust', F.at(u + (i - 2) * d / 5.5, v + x * w), floors * h, 0.7, 2.2, 0.7, F.turn);
    };
    // Lakeside: the Z-shaped L1 by the main road, then L2 and L3. About 16 floors reported in September 2025.
    const K = plan(139.6, 237.6, 0.86, 0.51);
    frame(K, 47, 27, 22, 34, 16); frame(K, 78, 37, 22, 30, 16); frame(K, 140, 62, 26, 44, 15); frame(K, 60, 112, 26, 44, 15);
    // LUMIÈRE: Palma 1 and 2 with the pool deck between them, about 5 floors reported in January 2026.
    const L = plan(-80.6, -188.1, 0.806, 0.592);
    frame(L, 250, 32, 24, 52, 5); frame(L, 325, 44, 24, 52, 5); box('far', 'concrete', L.at(287, 40), 0, 34, 4, 22, L.turn);
    for (const area of a.areas(x => x.kind === 'construction' && /LUMI|Lakeside/.test(x.name || ''))) {
      const w = face(), blue = face();
      for (const s of walls(area.outer)) { w.strip(s, 0, s.l, 0, 2.4, -0.6, 't'); w.strip(s, 0, s.l, 0, 2.4, -0.7, 'i'); blue.strip(s, 0, s.l, 1.9, 2.3, -0.5); }
      w.add('near', 'fence'); blue.add('near', 'fenceBlue');
    }
  },
};
