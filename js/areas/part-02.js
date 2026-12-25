// The Sapphire 1 (S1): eleven towers, their courts, the lighthouse, the whale pool and the Vinschool campuses.
// NOTES.md says what follows a reference and what is a guess.
const TOWERS = ['S1.01', 'S1.02', 'S1.03', 'S1.05', 'S1.06', 'S1.07', 'S1.08', 'S1.09', 'S1.10', 'S1.11', 'S1.12'];

const LL = (x, z) => [105.945 + x / 103970, 20.99 - z / 110720];

export default {
  id: 'part-02',
  colors: {
    wall: '#a7a8b1', frame: '#ece7dd', base: '#d5cec2', slit: '#4b4f5c', tile: '#dedad2', tileLine: '#c9c4ba', lawn: '#a5cc78',
    deck: '#b98a62', rim: '#f8f8f4', fence: '#f2f2ee', shade: '#fbf7ec', tan: '#c8a57a',
    white: '#f7f5ef', yellow: ['#f4c542', '#e0a92c'], teal: ['#2fb5b0', '#239a9c'], orange: ['#e5763c', '#c65f2e'], open: '#35404c', beam: ['#fff2c4', '#fff6c8'],
    splashBlue: '#4fb4d8', splashGreen: '#5cc58a', splashSand: '#f0dc86', splashGrey: '#8b8f96', jet: ['#e9f8fc', '#9fd6e4'], red: '#d8463a',
    pond: '#4aa7a0', pad: '#5f9e57', lily: ['#f08bb2', '#b45f83'], roofTile: '#a4553f', wood: '#8f6644',
    glowTeal: ['#9fe3dc', '#62f5e2'], glowWarm: ['#fff0c0', '#ffd97a'], stem: '#e8ecec',
    school: '#fbf9f4', ribbon: ['#54687a', '#a08a5a'], schoolRoof: '#c9ced2', vinRed: ['#cf2e35', '#a3262e'], mast: '#8d969e', net: '#4f8f76',
  },
  views: [
    { name: 'above', at: LL(-270, -560), distance: 780, look: 20, tilt: 0.75, night: true },
    { name: 'lighthouse', at: LL(-188, -440), distance: 75, look: 300, tilt: 0.95, night: true },
    { name: 'water-court', at: LL(-243, -434), distance: 105, look: 31, tilt: 0.3 },
    { name: 'whale-pool', at: LL(-166, -524), distance: 110, look: 301, tilt: 0.55 },
    { name: 'light-garden', at: LL(-92, -484), distance: 75, look: 330, tilt: 0.95, night: true },
    { name: 'lily-pond', at: LL(-63, -653), distance: 90, look: 31, tilt: 0.3 },
    { name: 'schools', at: LL(-245, -610), distance: 260, look: 20, tilt: 0.75 },
    { name: 'sports-west', at: LL(-535, -470), distance: 170, look: 250, tilt: 0.75 },
    { name: 'street-lighthouse', at: LL(-166, -430), street: true, look: 297 },
    { name: 'street-tower', at: LL(-92, -551), street: true, look: 235 },
  ],
  build(a) {
    const T = a.THREE, P = (x, z) => a.at(...LL(x, z)), TAU = Math.PI * 2;
    const mid = r => ({ x: r.reduce((s, p) => s + p.x, 0) / r.length, z: r.reduce((s, p) => s + p.z, 0) / r.length });
    const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p.x * q.z - q.x * p.z; }, 0) / 2;
    const bearing = (p, q) => Math.atan2(q.x - p.x, p.z - q.z) * 180 / Math.PI;
    // Walls of an outline with their outward side.
    const sides = ring => {
      const r = area(ring) > 0 ? ring : [...ring].reverse();
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: dz, nz: -dx }; }).filter(s => s.l > 0.05);
    };
    const grow = (ring, d) => {
      const s = sides(ring);
      return s.map((e, i) => { const f = s[(i + s.length - 1) % s.length], x = f.nx + e.nx, z = f.nz + e.nz, k = Math.max(0.5, (x * x + z * z) / 2); return { x: e.p.x + x / k * d, z: e.p.z + z / k * d }; });
    };
    const oval = (c, rx, rz, turn = 0, n = 20) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, u = Math.cos(t) * rx, v = Math.sin(t) * rz, g = turn * Math.PI / 180; return { x: c.x + u * Math.cos(g) - v * Math.sin(g), z: c.z + u * Math.sin(g) + v * Math.cos(g) }; });
    // Upright rectangles standing d metres in front of a wall, facing away from it.
    const mesh = v => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    const rect = (v, p, q, y0, y1) => v.push(p.x, y0, p.z, p.x, y1, p.z, q.x, y1, q.z, p.x, y0, p.z, q.x, y1, q.z, q.x, y0, q.z);
    const on = (s, u, d) => ({ x: s.p.x + s.dx * u + s.nx * d, z: s.p.z + s.dz * u + s.nz * d });
    const panel = (v, s, u0, u1, y0, y1, d) => rect(v, on(s, u0, d), on(s, u1, d), y0, y1);
    const rail = (p, q, y, w, c, kind = a.near) => { const l = a.dist(p, q); kind(new T.BoxGeometry(w, w, l), c, { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y, turn: bearing(p, q) }); };
    const post = (p, h, c, w = 0.12, kind = a.near) => kind(new T.CylinderGeometry(w / 2, w / 2, h, 5, 1, true), c, { x: p.x, z: p.z, y: h / 2 });
    const fence = (ring, h, gap, c, levels) => ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(a.dist(p, q) / gap));
      for (let k = 0; k < n; k++) post({ x: p.x + (q.x - p.x) * k / n, z: p.z + (q.z - p.z) * k / n }, h, c);
      for (const y of levels) rail(p, q, y, 0.1, c);
    });
    const sun = (p, r = 1.6) => { post(p, 2.5, 'stem', 0.1); a.near(new T.ConeGeometry(r, 0.7, 6, 1, true), 'shade', { x: p.x, z: p.z, y: 2.6 }); };
    const board = (text, p, turn, y = 2.2, h = 1.2) => { a.sign(text, { x: p.x, z: p.z, y, turn, height: h }); const g = turn * Math.PI / 180; for (const s of [-1, 1]) post({ x: p.x + Math.cos(g) * s * h * 1.5 - Math.sin(g) * 0.15, z: p.z + Math.sin(g) * s * h * 1.5 + Math.cos(g) * 0.15 }, y + h * 0.7, 'mast', 0.16); };

    // ---- Towers: slate walls behind a pale frame, and the dark gap between the two halves of each wing.
    const tower = Object.fromEntries(TOWERS.map(n => [n, a.buildings(b => b.name === 'Sapphire ' + n)[0]]));
    for (const b of Object.values(tower)) {
      a.restyle(b.id, { wall: 'wall', accent: 'frame', base: 'base' });
      const top = b.height, fins = [], slits = [], bands = [];
      for (const s of sides(b.outer)) {
        if (s.l < 5) continue;
        const end = s.l > 14 && s.l < 24, n = Math.max(1, Math.round(s.l / 7.5));
        for (let i = 0; i <= n; i++) {
          const u = 0.55 + (s.l - 1.1) * i / n;
          if (i && i < n && Math.abs(u - s.l / 2) < (end ? 2.5 : 8.2)) continue;    // the name sign goes here
          const w = 0.5, d = 0.6; panel(fins, s, u - w, u + w, 5.1, top + 1.8, d);
          rect(fins, on(s, u - w, 0), on(s, u - w, d), 5.1, top + 1.8); rect(fins, on(s, u + w, d), on(s, u + w, 0), 5.1, top + 1.8);
        }
        if (end) panel(slits, s, s.l / 2 - 1, s.l / 2 + 1, 5.1, top - 9, 0.2);
        const floors = Math.round((top - 4.6) / 3.3);
        for (let f = 1; f < floors; f++) { const y = 4.6 + (top - 4.6) * f / floors; panel(bands, s, 0, s.l, y - 0.16, y + 0.16, 0.16); }
      }
      a.far(mesh(fins), 'frame'); if (slits.length) a.far(mesh(slits), 'slit'); a.near(mesh(bands), 'frame');
    }

    // Satellite guesses at houses that lie on mapped sports courts.
    a.replace(['cf1cdaaf-9b8a-4986-abbd-e406edc07d60', '765d3805-1d32-4d60-98b8-cdb775187292', '747402ac-67de-4145-b073-8dd8887a2e1f', 'a6cf3b29-ef2b-41fe-ba8a-a2783ef0a308', '18eb3fdc-39b7-44ea-bd00-698a013ca04b']);

    // ---- Pale paving between the towers of each court, left open where a mapped court or pool lies.
    const cross = (o, p, q) => (p.x - o.x) * (q.z - o.z) - (p.z - o.z) * (q.x - o.x);
    const hull = pts => { const s = [...pts].sort((p, q) => p.x - q.x || p.z - q.z), half = l => { const h = []; for (const p of l) { while (h.length > 1 && cross(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(s), ...half([...s].reverse())]; };
    const open = a.areas(r => ['pitch', 'pool'].includes(r.kind));
    for (const group of [['S1.01', 'S1.02', 'S1.03'], ['S1.05', 'S1.06', 'S1.07'], ['S1.08', 'S1.09'], ['S1.10', 'S1.11', 'S1.12']]) {
      const ring = grow(hull(group.flatMap(n => tower[n].outer)), 3);
      const inner = open.filter(r => r.outer.every(p => a.inside(p, ring))), touching = [];
      for (const r of inner) {
        // Courts that share an edge would make overlapping holes, so shrink each one a little.
        touching.push(grow(r.outer.filter((p, i, l) => i === 0 || a.dist(p, l[i - 1]) > 0.05).filter((p, i, l) => i < l.length - 1 || a.dist(p, l[0]) > 0.05), -0.12));
      }
      a.paint(ring, 'tile', { holes: touching });
    }

    // ---- Lighthouse, 16 m: a slim white tower with coloured panels and a lit top.
    const lh = P(-188, -440), turn = 31;
    a.paint(oval(lh, 5.2, 5.2, 0, 18), 'tileLine'); a.paint(oval(lh, 4.4, 4.4, 0, 18), 'rim');
    a.far(new T.CylinderGeometry(2.5, 2.7, 0.7, 12), 'tan', { ...lh, y: 0.35 });
    a.far(new T.BoxGeometry(2.7, 12.2, 2.7), 'white', { ...lh, y: 6.8, turn });
    a.far(new T.BoxGeometry(3.6, 0.35, 3.6), 'frame', { ...lh, y: 13.05, turn });
    a.far(new T.CylinderGeometry(1, 1, 1.7, 10, 1, true), 'beam', { ...lh, y: 14.05 });
    a.far(new T.ConeGeometry(1.75, 1.1, 10), 'orange', { ...lh, y: 15.45 });
    const mosaic = ['yellow', 'teal', 'white', 'orange', 'teal', 'yellow', 'open', 'teal', 'yellow', 'white', 'teal', 'orange'];
    for (let f = 0; f < 4; f++) for (let r = 0; r < 9; r++) for (let c = 0; c < 2; c++) {
      const col = mosaic[(r * 5 + c * 3 + f * 7) % 12]; if (col === 'white') continue;
      const g = new T.PlaneGeometry(1.18, 1.18); g.translate(c * 1.27 - 0.635, 1.75 + r * 1.27, 1.39); a.far(g, col, { x: lh.x, z: lh.z, turn: turn + f * 90 });
    }
    for (let i = 0; i < 4; i++) { const t = (turn + 45 + i * 90) * Math.PI / 180; post({ x: lh.x + Math.sin(t) * 1.3, z: lh.z - Math.cos(t) * 1.3 }, 14.95, 'frame', 0.14); }
    board('HẢI ĐĂNG', P(-183.5, -437.5), 121, 1.1, 0.9);

    // ---- Water-jet yard in the court of S1.01 to S1.03: a round floor of coloured swirls.
    const sp = P(-244, -434), R = 10.1;
    a.paint(oval(sp, R + 6, R + 4, 31, 24), 'lawn'); a.paint(oval(sp, R + 0.5, R + 0.5, 0, 28), 'rim'); a.paint(oval(sp, R, R, 0, 28), 'splashBlue');
    for (const [dx, dz, rx, rz, t, c] of [[-4.6, 3.6, 4.2, 3.2, 40, 'splashGrey'], [4.4, 4.4, 4, 2.6, 130, 'splashGreen'], [4.8, -3.2, 4, 3, 60, 'splashSand'], [-4.4, -4.2, 3.8, 2.8, 140, 'splashSand'], [0.4, -6.8, 2.6, 2, 0, 'splashGreen'], [0, 0.4, 2.6, 2.6, 0, 'rim'], [-7, -0.4, 1.7, 1.7, 0, 'splashGreen']]) a.paint(oval({ x: sp.x + dx, z: sp.z + dz }, rx, rz, t, 14), c);
    for (let i = 0; i < 10; i++) { const t = i / 10 * TAU, r = i % 2 ? 7.4 : 4.4, h = i % 2 ? 1.5 : 2.3; a.near(new T.ConeGeometry(0.22, h, 5, 1, true), 'jet', { x: sp.x + Math.cos(t) * r, z: sp.z + Math.sin(t) * r, y: h / 2 }); }
    post(sp, 3, 'red', 0.3); a.near(new T.ConeGeometry(1.9, 0.9, 10, 1, true), 'red', { ...sp, y: 3.2 }); a.near(new T.ConeGeometry(2.2, 2.6, 10, 1, true), 'jet', { ...sp, y: 1.55, scale: [1, 1, 1] });

    // ---- Pools on their mapped outlines: timber deck, white rim and fence, sunshades.
    for (const [name, wide] of [['Sapphire Pool', 3.2], ['S1 Pool', 3.6]]) {
      const pool = a.areas(r => r.name === name)[0], ring = pool.outer.filter((p, i, l) => a.dist(p, l[(i + 1) % l.length]) > 0.3), deck = grow(ring, wide), c = mid(ring);
      a.paint(deck, 'deck', { holes: [ring] }); a.paint(grow(ring, 0.55), 'rim', { holes: [ring] });
      const outer = deck.filter((_, i) => ring.length < 20 || i % 2 === 0);
      fence(outer, 1.1, 3, 'fence', [1.05, 0.5]);
      const seat = grow(ring, wide * 0.62), step = Math.max(1, Math.round(ring.length / 7));
      seat.forEach((p, i) => { if (i % step) return; sun(p); const t = bearing(p, c); a.near(new T.BoxGeometry(0.7, 0.35, 1.8), 'shade', { x: p.x + 0.9, z: p.z + 0.6, y: 0.2, turn: t }); });
    }
    board('BỂ BƠI CÁ VOI', P(-152, -513), 121, 1.9, 1.1);

    // ---- Lily pond between S1.10, S1.11 and S1.12, inside the mapped service loop.
    const pc = P(-63.5, -653), pt = 32, pond = oval(pc, 15.5, 6.6, pt, 22).map((p, i) => { const k = 1 + 0.09 * Math.sin(i / 22 * TAU * 3); return { x: pc.x + (p.x - pc.x) * k, z: pc.z + (p.z - pc.z) * k }; });
    a.paint(grow(pond, 1), 'lawn'); a.paint(grow(pond, 0.35), 'rim'); a.paint(pond, 'pond');
    const g0 = pt * Math.PI / 180, inPond = (u, v) => ({ x: pc.x + u * Math.cos(g0) - v * Math.sin(g0), z: pc.z + u * Math.sin(g0) + v * Math.cos(g0) });
    for (let i = 0; i < 26; i++) {
      const t = i * 2.4, r = 0.35 + 0.5 * ((i * 0.29) % 1), p = inPond(Math.cos(t) * 14 * r, Math.sin(t) * 5.6 * r), s = 0.55 + 0.35 * ((i * 0.37) % 1);
      const d = new T.CircleGeometry(s, 8); d.rotateX(-Math.PI / 2); a.near(d, 'pad', { ...p, y: 0.12 });
      if (i % 2 === 0) a.near(new T.ConeGeometry(0.28, 0.45, 5), 'lily', { ...p, y: 0.35, scale: [1, -1, 1] });
    }
    for (const u of [-19, 19]) {
      const p = inPond(u, 0), s = 3.4, t = pt * Math.PI / 180;
      for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) post({ x: p.x + (i * Math.cos(t) - k * Math.sin(t)) * s * 0.42, z: p.z + (i * Math.sin(t) + k * Math.cos(t)) * s * 0.42 }, 2.7, 'wood', 0.22);
      a.near(new T.BoxGeometry(s, 0.25, s), 'wood', { ...p, y: 0.13, turn: pt }); const roof = new T.ConeGeometry(s * 0.82, 1.5, 4); roof.rotateY(Math.PI / 4); a.near(roof, 'roofTile', { ...p, y: 3.4, turn: pt });
    }

    // ---- Light garden south-east of S1.08 and S1.09: dandelion lamps on tall stems.
    const seed = (c, h, r, col) => {
      post(c, h, 'stem', 0.14); a.near(new T.IcosahedronGeometry(r * 0.3, 0), col, { ...c, y: h });
      const dirs = new T.IcosahedronGeometry(1, 0).attributes.position, seen = new Set();
      for (let i = 0; i < dirs.count; i++) {
        const v = new T.Vector3().fromBufferAttribute(dirs, i), key = v.toArray().map(n => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key);
        const s = new T.CylinderGeometry(0.05, 0.05, r, 3, 1, true); s.translate(0, r / 2, 0); s.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); a.near(s, col, { ...c, y: h });
        a.near(new T.OctahedronGeometry(0.3, 0), col, { x: c.x + v.x * r, z: c.z + v.z * r, y: h + v.y * r });
      }
    };
    [[-92, -489, 5.6, 1.7], [-86, -493, 4.4, 1.35], [-97, -494, 4.2, 1.3], [-84, -485, 3.6, 1.1], [-98, -485, 3.7, 1.15], [-91, -480, 4.7, 1.4], [-79, -521, 4.6, 1.4], [-74, -529, 3.8, 1.2], [-116, -466, 4.8, 1.4], [-109, -459, 3.8, 1.2], [-122, -457, 4.1, 1.25]]
      .forEach(([x, z, h, r], i) => seed(P(x, z), h, r, i % 2 ? 'glowWarm' : 'glowTeal'));
    a.paint(oval(P(-91, -488), 9.6, 7.6, 31, 20), 'lawn');
    board('VƯỜN ÁNH SÁNG', P(-119, -480), 301, 1.7, 1.1);

    // ---- Sports: fences and lights round the mapped tennis and football courts, goals, hoops.
    const box4 = (pts, d) => grow(hull(pts), d), court = (...names) => names.flatMap(n => a.areas(r => r.name === n)[0].outer);
    for (const [names, h, c] of [[['S1 Tennis Court 2', 'S1 Tennis Court 3', 'S1 Tennis Court 4', 'S1 Tennis Court 5'], 3.6, 'net'], [['S1 Tennis Court 6', 'S1 Tennis Court 7'], 3.6, 'net'], [['S1 Football Field 2', 'S1 Football Field 3'], 4, 'net'], [['S1 Football Field 1'], 4, 'net']]) {
      const raw = box4(court(...names), 0.9), n = raw.length, cor = raw.filter((p, i) => { const q = raw[(i + n - 1) % n], s = raw[(i + 1) % n], l = a.dist(p, q) * a.dist(p, s); return l > 1 && Math.abs(cross(p, q, s)) / l > 0.5; });
      fence(cor, h, 6, c, [h, h * 0.5]);
      for (const p of cor) { post(p, 9, 'mast', 0.22); a.near(new T.BoxGeometry(1.5, 0.3, 0.5), 'beam', { ...p, y: 9, turn: bearing(p, mid(cor)) }); }
    }
    for (const r of a.areas(r => /^S1 (Football|Tennis|Basketball)/.test(r.name))) {
      const s = sides(r.outer), long = s.reduce((p, q) => q.l > p.l ? q : p), c = mid(r.outer.filter((p, i, l) => i < l.length - 1 || a.dist(p, l[0]) > 0.1)), wide = Math.min(...s.filter(k => k.l > 2).map(k => k.l)), dir = Math.atan2(long.dx, -long.dz) * 180 / Math.PI;
      const go = (u, v) => ({ x: c.x + long.dx * u + long.nx * v, z: c.z + long.dz * u + long.nz * v });
      if (/Tennis/.test(r.name)) { rail(go(0, -wide * 0.4), go(0, wide * 0.4), 0.95, 0.1, 'mark'); for (const v of [-0.4, 0.4]) post(go(0, v * wide), 1, 'mast'); continue; }
      for (const e of [-1, 1]) {
        if (/Football/.test(r.name)) { const p = go(e * long.l * 0.43, -1.8), q = go(e * long.l * 0.43, 1.8); post(p, 2.1, 'mark', 0.14); post(q, 2.1, 'mark', 0.14); rail(p, q, 2.1, 0.14, 'mark'); }
        else if (long.l > 20 || e > 0) { const p = go(e * long.l * 0.46, 0), q = go(e * (long.l * 0.46 - 0.9), 0); post(p, 3.3, 'mast', 0.18); rail(p, q, 3.2, 0.12, 'mast'); a.near(new T.BoxGeometry(1.8, 1.1, 0.1), 'mark', { ...q, y: 3.4, turn: dir }); a.near(new T.CylinderGeometry(0.28, 0.28, 0.1, 8, 1, true), 'orange', { ...go(e * (long.l * 0.46 - 1.25), 0), y: 3.05 }); }
      }
    }

    // ---- Vinschool: white walls, dark ribbon windows, a red line under the roof, a white wall round each campus.
    const campus = a.areas(r => /Vinschool/.test(r.name) && r.kind === 'campus'), gates = [];
    for (const c of campus) {
      const roads = a.roads(r => !r.tunnel && r.pts.some(p => a.dist(p, mid(c.outer)) < 130));
      const clear = p => roads.every(r => r.pts.every((q, i) => { if (!i) return true; const o = r.pts[i - 1], l = (q.x - o.x) ** 2 + (q.z - o.z) ** 2 || 1, t = Math.max(0, Math.min(1, ((p.x - o.x) * (q.x - o.x) + (p.z - o.z) * (q.z - o.z)) / l)); return Math.hypot(p.x - o.x - (q.x - o.x) * t, p.z - o.z - (q.z - o.z) * t) > r.width / 2 + 0.7; }));
      const own = a.buildings(b => (b.kind === 'school' || b.kind === 'kindergarten') && a.inside(mid(b.outer), c.outer));
      for (const b of own) {
        a.restyle(b.id, { wall: 'school', roof: 'schoolRoof' });
        const glass = [], red = [], n = Math.max(2, Math.round(b.height / 3.6)), h = b.height / n;
        for (const s of sides(b.outer)) {
          if (s.l < 4) continue;
          // Some mapped driveways touch the wall: leave their ground floor plain.
          const low = [0, 0.25, 0.5, 0.75, 1].every(k => clear(on(s, s.l * k, 0))) ? 0 : 1;
          for (let f = low; f < n; f++) panel(glass, s, 0.7, s.l - 0.7, f * h + 1.15, f * h + 2.6, 0.12);
          if (s.l > 12) panel(red, s, 0, s.l, b.height - 0.35, b.height + 0.15, 0.16);
        }
        a.far(mesh(glass), 'ribbon'); a.far(mesh(red), 'vinRed');
      }
      for (const s of sides(c.outer)) {
        // Runs of wall between the places where a road or path passes through.
        const n = Math.max(1, Math.round(s.l / 1.5)); let from = null;
        for (let i = 0; i <= n; i++) {
          const ok = clear(on(s, s.l * i / n, 0)) && !a.buildingAt(on(s, s.l * i / n, 0));
          if (ok && from === null) from = i;
          if ((!ok || i === n) && from !== null) { const to = ok ? i : i - 1; if (to > from) { const p = on(s, s.l * from / n, 0), q = on(s, s.l * to / n, 0); a.near(new T.BoxGeometry(0.25, 1.7, a.dist(p, q)), 'school', { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y: 0.85, turn: bearing(p, q) }); gates.push({ c, p, q, s, l: a.dist(p, q) }); } from = null; }
        }
      }
    }
    // One name board on the wall that runs along the main street of each campus.
    for (const [re, text] of [[/Mầm non/, 'MẦM NON VINSCHOOL'], [/Tiểu học/, 'TIỂU HỌC VINSCHOOL'], [/Trung học cơ sở/, 'THCS VINSCHOOL'], [/Trung học phổ thông/, 'THPT VINSCHOOL']]) {
      const g = gates.filter(w => re.test(w.c.name)).sort((p, q) => q.l - p.l)[0]; if (!g) continue;
      const m = { x: (g.p.x + g.q.x) / 2 + g.s.nx * 0.4, z: (g.p.z + g.q.z) / 2 + g.s.nz * 0.4 }; board(text, m, Math.atan2(g.s.nx, -g.s.nz) * 180 / Math.PI, 1.9, 1.5);
    }
    // Ball courts in the two yards of the H-shaped primary school.
    const yard = (c, w, l, t, col) => { const g = t * Math.PI / 180, at = (u, v) => ({ x: c.x + u * Math.cos(g) - v * Math.sin(g), z: c.z + u * Math.sin(g) + v * Math.cos(g) }), r = [at(-l / 2, -w / 2), at(l / 2, -w / 2), at(l / 2, w / 2), at(-l / 2, w / 2)]; a.paint(r, col); a.line([at(0, -w / 2), at(0, w / 2)], 0.2, 'mark'); a.line([...r, r[0]].map((p, i) => i === 4 ? r[0] : p), 0.2, 'mark'); };
    yard(P(-272, -614.5), 18, 30, 121.5, 'football'); yard(P(-213, -578), 12, 20, 121.5, 'basketball');

    // ---- The five-storey car park beside S1.02.
    const park = a.buildings(b => b.kind === 'parking' && a.dist(b.center, P(-348, -508)) < 40)[0], ps = sides(park.outer).sort((p, q) => q.l - p.l)[0];
    a.sign('NHÀ ĐỂ XE', { ...on(ps, ps.l / 2, 0.5), y: 10.5, turn: Math.atan2(ps.nx, -ps.nz) * 180 / Math.PI, height: 2.6 });
  },
};
