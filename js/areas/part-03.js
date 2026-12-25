// Part 03: The Sapphire 2 towers and their courts, the S2 car park, the east shore of Hồ San Hô, Brighton College.
// What follows a photo, a plan or a guess is listed in NOTES.md.
const S2 = [71, 72, 73, 74, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89].map(n => 'w7781911' + n);
const GARAGE = 'w1149372969', LAKE = 'w777888668', PARK = 'w896414896', SCHOOL = ['r16676568', 'r16676566'];

export default {
  id: 'part-03',
  colors: {
    taupe: '#cdbfb3', pier: ['#fbf8f1', '#8f96ab'], crown: ['#f6f2ea', '#f4f8ff'], led: ['#fbf8f1', '#fff1cf'], shopbase: '#d9d2c8',
    hull: ['#e2862e', '#8a5528'], hullDark: '#b5601c', red: ['#cf3f2e', '#7c3030'], slide: ['#f06a22', '#96502c'], turf: '#5fb052', lawn: '#a5cf72',
    garage: '#e0ddd5', paving: '#d3cbbf', pavingDark: '#a99f93', rail: '#46505a', wood: '#b98a5a', bronze: '#a5894f', jade: '#5f9a83', fence: '#3e7a5c',
    glass: ['#a9dbe6', '#7fc4d8'], rib: '#ffffff', brick: '#b0634a', brickRoof: '#8f979d', pitchGreen: '#58ad55', deck: '#efe2c9', parasol: '#f4f1e8', lamp: ['#fff3cf', '#ffe2a0'],
  },
  views: [
    { name: 'area', at: [105.9412, 20.9916], distance: 760, look: 20, tilt: 0.75, night: true },
    { name: 'ship-court', at: [105.94030, 20.99072], street: true, eye: 17, look: 338, night: true },
    { name: 'ship-top', at: [105.9401, 20.9912], distance: 120, look: 320, tilt: 0.15 },
    { name: 'garage', at: [105.9411, 20.9919], distance: 230, look: 140, tilt: 0.8, night: true },
    { name: 'shore', at: [105.9398, 20.9903], distance: 260, look: 60, tilt: 0.9 },
    { name: 'promenade', at: [105.93955, 20.99055], distance: 90, look: 330, tilt: 1.0 },
    { name: 'brighton', at: [105.9390, 20.9931], distance: 330, look: 40, tilt: 0.85, night: true },
    { name: 'pool', at: [105.9435, 20.9916], distance: 130, look: 300, tilt: 0.12 },
    { name: 'gardens', at: [105.9418, 20.99286], distance: 130, look: 300, tilt: 0.2 },
    { name: 'street-lake', at: [105.93978, 20.99081], street: true, look: 322 },
    { name: 'street-garage', at: [105.94052, 20.99163], street: true, look: 140 },
  ],
  build(a) {
    const T = a.THREE, deg = 180 / Math.PI;
    const FACES = { e: 0, w: 1, t: 2, b: 3, s: 4, n: 5 };
    // A box with only the faces that can be seen: e, w, s, n sides, t top. Its foot is at y = 0.
    const box = (w, h, d, faces = 'ewsnt') => {
      const g = new T.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position.array, q = [];
      for (const f of faces) q.push(...p.slice(FACES[f] * 18, FACES[f] * 18 + 18));
      const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(q, 3)); o.translate(0, h / 2, 0); return o;
    };
    const post = (r, h, n = 5) => { const g = new T.CylinderGeometry(r, r, h, n, 1, true); g.translate(0, h / 2, 0); return g; };
    const bar = (p, q, w) => {       // square bar between two local points [x, y, z]
      const u = new T.Vector3(...p), v = new T.Vector3(...q), l = u.distanceTo(v), g = new T.BoxGeometry(w, w, l);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), v.clone().sub(u).normalize())); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); return g;
    };
    const along = d => Math.atan2(d.z, d.x) * deg;                    // turn that lays a shape's x axis along d
    // Puts shapes given in a local frame (x right, z back) at a place on the map.
    const group = (c, turn, how = a.near) => (g, colour, x = 0, y = 0, z = 0) => { g.translate(x, y, z); how(g, colour, { x: c.x, y: c.y || 0, z: c.z, turn }); };
    const local = (c, turn, x, z) => { const t = turn / deg; return { x: c.x + x * Math.cos(t) - z * Math.sin(t), z: c.z + x * Math.sin(t) + z * Math.cos(t) }; };
    const oval = (c, rx, rz, turn = 0, n = 24) => Array.from({ length: n }, (_, i) => local(c, turn, Math.cos(i / n * 2 * Math.PI) * rx, Math.sin(i / n * 2 * Math.PI) * rz));
    const rect = (c, w, d, turn) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => local(c, turn, i * w / 2, j * d / 2));
    const sides = ring => ring.map((p, i) => {
      const q = ring[(i + 1) % ring.length], l = a.dist(p, q) || 1e-6, d = { x: (q.x - p.x) / l, z: (q.z - p.z) / l }, n = { x: d.z, z: -d.x }, m = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
      if (a.inside({ x: m.x + n.x * 0.3, z: m.z + n.z * 0.3 }, ring)) { n.x = -n.x; n.z = -n.z; }
      return { p, q, l, d, n, m, face: Math.atan2(n.x, -n.z) * deg };
    });
    // Runs along a wall, leaving the middle free for the name sign.
    const fins = (s, step, gap) => { const out = []; for (let u = step; u < s.l / 2 - gap; u += step) out.push(u, s.l - u); return out; };
    const corners = (ring, w, out, put) => {
      const S = sides(ring);
      S.forEach((s, i) => {
        const e = S[(i + S.length - 1) % S.length], k = w / 2 - out;
        if (Math.abs(s.d.x * e.d.x + s.d.z * e.d.z) > 0.25 || s.l < 4 || e.l < 4) return;
        const c = { x: s.p.x + (s.d.x - e.d.x) * k, z: s.p.z + (s.d.z - e.d.z) * k };
        if (a.inside(c, ring)) put(c, along(s.d));
      });
    };

    // ---- Towers: taupe walls between pale vertical piers that run past the roof edge.
    a.restyle(S2, { wall: 'taupe', accent: 'crown', base: 'shopbase' });
    for (const id of S2) for (const b of a.building(id)) {
      const y0 = 5.2, h = b.height - y0;
      corners(b.outer, 3.4, 0.3, (c, turn) => a.far(box(3.4, h + 3, 3.4), 'pier', { ...c, y: y0, turn }));
      // Lines of light above the shops and at the third floor.
      for (const s of sides(b.outer)) if (s.l > 4) for (const y of [5.5, 12]) a.far(box(s.l, 0.28, 0.5, 'ewsn'), 'led', { x: s.m.x + s.n.x * 0.35, z: s.m.z + s.n.z * 0.35, y, turn: Math.atan2(s.d.z, s.d.x) * deg });
      for (const s of sides(b.outer)) if (s.l > 24) for (const u of fins(s, 9, 9.4))
        a.far(box(1.1, h + 1.8, 0.7, 'ewn'), 'pier', { x: s.p.x + s.d.x * u + s.n.x * 0.15, z: s.p.z + s.d.z * u + s.n.z * 0.15, y: y0, turn: s.face });
    }

    // Old satellite shapes on mapped sports courts, on the garden court, or in the court seen open in the photo are not houses.
    const ship = a.at(105.94019, 20.99098), axis = 48, ringPlaza = a.at(105.93995, 20.99133), garden = a.at(105.94182, 20.99286);
    const courts = a.areas(k => k.kind === 'pitch' && (/^S2 /.test(k.name) || a.inside(garden, k.outer))), stray = a.buildings(b => !/^[wr]\d/.test(b.id) && !b.fronts && b.height < 12 && (a.dist(b.center, ringPlaza) < 48 || a.dist(b.center, ship) < 26 || courts.some(k => a.inside(b.center, k.outer) || b.outer.some(p => a.inside(p, k.outer)))));
    if (stray.length) a.replace([...new Set(stray.map(b => b.id))]);

    // ---- Court of S2.01, 02, 03 and 05: pirate ship on green play turf, then a round paved plaza.
    const open = a.at(105.93978, 20.99163); a.paint(oval(open, 14, 8, 132), 'lawn');
    a.paint(oval(ship, 17, 11.5, axis), 'lawn'); a.paint(oval(ship, 12, 8.2, axis), 'turf');
    {
      const put = group(local(ship, axis, 1.5, 1.5), axis - 12);
      const hullRing = k => new T.Shape([[-5, -1.5], [-4.2, -2], [1.5, -2.1], [4, -1.3], [6, 0], [4, 1.3], [1.5, 2.1], [-4.2, 2], [-5, 1.5]].map(([x, z]) => new T.Vector2(x * k, z * k)));
      const layer = (k, h) => { const g = new T.ExtrudeGeometry(hullRing(k), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; };
      put(layer(0.84, 0.7), 'hullDark', 0, 0); put(layer(0.93, 0.7), 'hull', 0, 0.7); put(layer(1, 0.7), 'hull', 0, 1.4);
      put(box(2.4, 1.1, 3.4), 'hull', -3.6, 2.1); put(bar([5.2, 2, 0], [8, 3, 0], 0.22), 'hullDark');
      for (const [x, z] of [[-4.6, 1.7], [-2.4, 1.9], [0, 2], [2.2, 1.8], [4.2, 1]]) for (const k of [-1, 1]) put(box(0.14, 1.1, 0.14, 'ewsn'), 'hullDark', x, 2.1, z * k);
      for (const k of [-1, 1]) { put(bar([-4.6, 3.2, 1.7 * k], [0, 3.2, 2 * k], 0.14), 'hullDark'); put(bar([0, 3.2, 2 * k], [4.2, 3.2, k], 0.14), 'hullDark'); }
      for (const x of [-1.6, 2]) { put(post(0.14, 5.4, 6), 'hullDark', x, 1.6); put(bar([x, 5.6, -1.6], [x, 5.6, 1.6], 0.14), 'hullDark'); }
      for (const z of [-0.45, 0.45]) put(bar([-0.4, 2.3, 2 + z * 0.1], [-0.4 + z, 0.15, 5.4], 0.12), 'slide');
      const chute = bar([0, 2.2, 1.9], [0, 0.2, 5.4], 0.24); chute.scale(4.4, 1, 1); put(chute, 'slide', -0.4);
      // Red climbing frame and curved tube slide beside the ship.
      const red = group(local(ship, axis, -6.5, -3), axis);
      for (const x of [-1.6, 0, 1.6]) for (const z of [-1, 1]) red(post(0.08, 2.6), 'red', x, 0, z);
      for (const y of [1.3, 2.5]) for (const z of [-1, 1]) red(bar([-1.6, y, z], [1.6, y, z], 0.1), 'red');
      for (const x of [-1.6, 0, 1.6]) red(bar([x, 2.5, -1], [x, 2.5, 1], 0.1), 'red');
      const tube = group(local(ship, axis, 4.5, -4.6), axis + 20), t = new T.TorusGeometry(2.4, 0.5, 6, 12, Math.PI * 1.1); t.rotateX(Math.PI / 2); t.rotateZ(0.32); tube(t, 'slide', 0, 1.5);
      for (const [x, z] of [[-2.4, 0], [0, 2.4], [2.4, 0]]) tube(post(0.09, 2.4), 'red', x, 0, z);
    }
    a.paint(oval(ringPlaza, 13, 8.6, 132), 'lawn'); a.paint(oval(ringPlaza, 6.6, 6.6), 'paving');
    a.paint(oval(ringPlaza, 5, 5), 'pavingDark', { holes: [oval(ringPlaza, 4.2, 4.2)] }); a.paint(oval(ringPlaza, 2.2, 2.2, 0, 14), 'pavingDark', { holes: [oval(ringPlaza, 1.5, 1.5, 0, 14)] });

    // ---- Fenced tennis courts, with nets.
    const longSide = ring => sides(ring).reduce((m, s) => s.l > m.l ? s : m);
    for (const k of a.areas(k => /^S2 Tennis/.test(k.name))) {
      const S = sides(k.outer).filter(s => s.l > 8), L = longSide(k.outer), c = { x: S.reduce((t, s) => t + s.m.x, 0) / S.length, z: S.reduce((t, s) => t + s.m.z, 0) / S.length };
      for (const s of S) {
        const n = Math.round(s.l / 5), f = group(s.p, along(s.d));
        for (let i = 0; i < n; i++) f(box(0.12, 3.4, 0.12, 'ewsn'), 'fence', i * s.l / n);
        for (const y of [0.1, 1.7, 3.35]) f(box(s.l, 0.12, 0.12, 'snt'), 'fence', s.l / 2, y);
      }
      a.near(box(11, 0.95, 0.12, 'snt'), 'mark', { ...c, turn: along(L.d) + 90 });
    }
    // Garden courts of the other tower groups: a lawn, a play set and a pergola on each.
    const playSet = (c, turn) => {
      const p = group(c, turn);
      for (const x of [-1, 1]) for (const z of [-1, 1]) p(post(0.09, 3), 'red', x, 0, z);
      p(box(2.2, 0.16, 2.2, 'ewsnt'), 'hull', 0, 1.4); const roof = new T.ConeGeometry(1.9, 1.2, 4, 1, true); roof.rotateY(Math.PI / 4); p(roof, 'slide', 0, 3.6);
      const chute = bar([1.1, 1.5, 0], [4, 0.2, 0], 0.2); chute.scale(1, 1, 4.5); p(chute, 'slide');
      for (const x of [-5.4, -2.6]) for (const z of [-1, 1]) p(bar([x, 0, z], [x, 2.4, 0], 0.12), 'red'); p(bar([-5.4, 2.4, 0], [-2.6, 2.4, 0], 0.14), 'red');
    };
    const pergola = (c, turn) => { const p = group(c, turn); for (const x of [-2, 2]) for (const z of [-1.4, 1.4]) p(box(0.18, 2.6, 0.18, 'ewsn'), 'wood', x, 0, z); for (let i = -3; i <= 3; i++) p(box(0.16, 0.16, 3.6, 'ewt'), 'wood', i * 0.75, 2.6); p(box(3, 0.45, 0.5, 'ewsnt'), 'wood', 0, 0, 0.9); };
    pergola(a.at(105.94026, 20.99111), 142);
    a.paint(oval(garden, 27, 9, 30, 28), 'lawn'); a.paint(oval(garden, 9, 6.5, 30), 'turf'); playSet(garden, 30); pergola(local(garden, 30, 17, 0), 30); pergola(local(garden, 30, -17, 0), 30);
    const small = a.at(105.94258, 20.99034); playSet(small, 120);
    const south = a.at(105.94232, 20.98972); a.paint(oval(south, 14, 7, 30), 'lawn'); a.paint(oval(south, 7, 5, 30), 'turf'); playSet(south, 30);

    // ---- Two free-form outdoor pools: a pale deck and parasols.
    for (const w of a.areas(k => k.kind === 'pool' && /^S2 /.test(k.name))) {
      const c = { x: w.outer.reduce((s, p) => s + p.x, 0) / w.outer.length, z: w.outer.reduce((s, p) => s + p.z, 0) / w.outer.length };
      const out = k => w.outer.map(p => { const l = a.dist(p, c) || 1; return { x: p.x + (p.x - c.x) / l * k, z: p.z + (p.z - c.z) / l * k }; });
      a.paint(out(8), 'lawn', { holes: [out(3.4)] }); a.paint(out(3.4), 'deck', { holes: [w.outer] });
      const R = out(2.2), n = R.length;
      for (let i = 0; i < 8; i++) { const p = R[Math.floor(i * n / 8)]; a.near(post(0.07, 2.3), 'rib', p); const g = new T.ConeGeometry(1.5, 0.6, 8, 1, true); a.near(g, i % 2 ? 'parasol' : 'glass', { ...p, y: 2.5 }); }
    }

    // ---- S2 car park: ramp drums at two corners, a glass-roofed pool hall on the top deck, the food plaza's name below.
    a.restyle(GARAGE, { wall: 'garage' });
    for (const g of a.building(GARAGE)) {
      const y = g.height, L = longSide(g.outer), turn = along(L.d), xs = g.outer.map(p => p.x), zs = g.outer.map(p => p.z), c = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 };
      const hall = group({ ...c, y }, turn, a.far), W = 46, H = 22;
      hall(box(W, 3, H, 'ewsn'), 'glass'); hall(box(W + 1, 0.5, H + 1), 'rib', 0, 3);
      const vault = r => { const v = new T.CylinderGeometry(r, r, W, 14, 1, true, 0, Math.PI); v.rotateZ(Math.PI / 2); v.scale(1, 0.55, 1); return v; };
      hall(vault(H / 2), 'glass', 0, 3.5);
      for (const e of [-1, 1]) { const f = new T.CircleGeometry(H / 2, 14, 0, Math.PI); f.rotateY(e * Math.PI / 2); f.scale(1, 0.55, 1); hall(f, 'glass', e * W / 2, 3.5); }
      for (let i = 0; i <= 6; i++) for (let k = 0; k < 7; k++) {
        const at = j => [0, Math.sin(j / 7 * Math.PI) * (H / 2 + 0.15) * 0.55, Math.cos(j / 7 * Math.PI) * (H / 2 + 0.15)];
        hall(bar(at(k), at(k + 1), 0.4), 'rib', (i / 6 - 0.5) * W, 3.5);
      }
      for (const [lon, lat] of [[105.94095, 20.99234], [105.941385, 20.99152]]) {
        const d = a.at(lon, lat), ring = new T.CylinderGeometry(11.3, 11.3, 2.2, 20, 1, true); ring.translate(0, y + 1.6, 0); a.far(ring, 'rib', d);
        const cone = new T.ConeGeometry(11.3, 2, 20, 1, true); cone.translate(0, y + 3.7, 0); a.far(cone, 'glass', d);
      }
      const front = sides(g.outer).filter(s => s.l > 30).sort((p, q) => q.n.z - p.n.z)[0];
      a.sign('XIMAOHUI FOOD PLAZA', { x: front.m.x + front.n.x * 0.6, z: front.m.z + front.n.z * 0.6, y: 3.6, turn: front.face, height: 2.6 });
      for (const s of sides(g.outer).filter(s => s.l > 30).slice(0, 2)) a.sign('NHÀ ĐỂ XE S2', { x: s.m.x + s.n.x * 0.6, z: s.m.z + s.n.z * 0.6, y: 10, turn: s.face, height: 2.6 });
    }

    // ---- Hồ San Hô, east shore: paved promenade, dark railing, petal-shaped canopies, exercise bars, barbecue tables.
    const lake = a.areas(k => k.id === LAKE)[0], park = a.areas(k => k.id === PARK)[0], south0 = a.at(0, 20.9888).z, north0 = a.at(0, 20.99118).z;
    // The lake runs north-west to south-east; only its town side, with parkland to the north-east, has the walk.
    const townSide = p => { const q = { x: p.x + 14, z: p.z - 10 }; return a.inside(q, park.outer) && !a.inside(q, lake.outer); };
    const shore = [], ring = sides(lake.outer); let walked = 0;
    for (const s of ring) {
      const inner = { x: s.m.x + s.n.x * 5, z: s.m.z + s.n.z * 5 };
      if (s.m.z > south0 || s.m.z < north0 || !townSide(s.m) || !a.inside(inner, park.outer)) continue;
      for (let u = 0; u < s.l; u += 1) { walked += 1; if (walked >= 9 || !shore.length) { walked = 0; shore.push({ x: s.p.x + s.d.x * u, z: s.p.z + s.d.z * u, n: s.n }); } }
    }
    const runs = []; for (const p of shore) { const r = runs.at(-1); if (r && a.dist(r.at(-1), p) < 24) r.push(p); else runs.push([p]); }
    const inland = (p, k) => ({ x: p.x + p.n.x * k, z: p.z + p.n.z * k });
    const free = p => a.inside(p, park.outer) && !a.inside(p, lake.outer) && !a.buildingAt(p);
    for (const r of runs) if (r.length > 1) {
      a.line(r.map(p => inland(p, 3)), 5.4, 'paving');
      for (let i = 0; i < r.length; i++) {
        const p = inland(r[i], 0.5); a.near(box(0.12, 1.15, 0.12, 'ewsn'), 'rail', p);
        if (i % 3 === 1) { const q = inland(r[i], 5.4); a.near(post(0.08, 4), 'rail', q); a.near(new T.SphereGeometry(0.26, 6, 4), 'lamp', { ...q, y: 4.1 }); }
        if (!i) continue;
        const o = inland(r[i - 1], 0.5), l = a.dist(o, p), m = { x: (o.x + p.x) / 2, z: (o.z + p.z) / 2, turn: along({ x: p.x - o.x, z: p.z - o.z }) };
        for (const y of [0.55, 1.08]) a.near(box(l, 0.12, 0.12, 'snt'), 'rail', { ...m, y });
      }
    }
    const canopy = (c, turn, colour, k = 1) => {
      const p = group(c, turn), stem = new T.CylinderGeometry(0.16, 0.34, 5.6, 6, 1, true); stem.translate(0, 2.8, 0); p(stem, colour);
      // A long petal: a shallow upturned cone stretched over the walk, with a raised tip.
      const g = new T.ConeGeometry(1, 1, 12, 1, true).toNonIndexed(), v = g.attributes.position; g.rotateX(Math.PI); g.scale(5.2 * k, 1.3, 2.7 * k); g.translate(1.2, 6, 0);
      for (let i = 0; i < v.count; i++) if (v.getX(i) > 4) v.setY(i, v.getY(i) + 0.6);
      g.computeVertexNormals(); a.near(g, colour, { x: c.x, z: c.z, turn });
    };
    const long = shore.filter(p => free(inland(p, 7)));
    const step = Math.floor(long.length / 12);
    for (let i = 0; i < 12; i++) { const p = long[i * step + 2]; if (!p) continue; canopy(inland(p, 5.6), Math.atan2(-p.n.z, -p.n.x) * deg, i % 3 === 1 ? 'bronze' : 'jade', i % 3 === 1 ? 0.85 : 1); }
    for (let i = 0; i < 4; i++) {
      const p = long[Math.floor((i + 0.55) * long.length / 4)], c = p && inland(p, 9.5); if (!c || !free(c)) continue;
      const g = group(c, along({ x: p.n.z, z: -p.n.x })); a.paint(oval(c, 5.5, 3.6, along({ x: p.n.z, z: -p.n.x }), 16), 'paving');
      for (const x of [-3, 0, 3]) { for (const z of [-1, 1]) g(box(0.14, 2.2, 0.14, 'ewsn'), 'wood', x, 0, z); g(box(0.14, 0.14, 2.6), 'wood', x, 2.2); }
    }
    for (let i = 0; i < 9; i++) {
      const p = long[Math.floor((i + 0.25) * long.length / 9)], c = p && inland(p, 15); if (!c || !free(c) || a.roadNear(c, 5)) continue;
      const g = group(c, along({ x: p.n.z, z: -p.n.x }));
      for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) g(box(0.14, 2.5, 0.14, 'ewsn'), 'wood', x, 0, z);
      const roof = new T.ConeGeometry(2.9, 1.1, 4, 1, true); roof.rotateY(Math.PI / 4); g(roof, 'jade', 0, 3);
      g(box(1.8, 0.75, 0.9), 'wood'); for (const z of [-0.95, 0.95]) g(box(1.8, 0.42, 0.35), 'wood', 0, 0, z); g(box(0.7, 0.9, 0.5), 'rail', 2.5);
    }

    // ---- Brighton College: red-brown brick with pale floor bands, a pale cornice and a covered entrance.
    a.restyle(SCHOOL, { wall: 'brick', roof: 'brickRoof', accent: 'pier' });
    for (const id of SCHOOL) for (const b of a.building(id)) {
      const S = sides(b.outer);
      for (const s of S) if (s.l > 3) for (const [y, h] of [[4.1, 0.45], [8.3, 0.45], [b.height - 0.2, 1.3]])
        a.far(box(s.l + 0.3, h, 0.5, 'nt'), 'pier', { x: s.m.x, z: s.m.z, y, turn: s.face });
      corners(b.outer, 1.6, 0.25, (c, turn) => a.far(box(1.6, b.height + 1.4, 1.6), 'pier', { ...c, turn }));
      const road = s => a.roadNear({ x: s.m.x + s.n.x * 22, z: s.m.z + s.n.z * 22 }, 14), door = S.filter(s => s.l > 24 && road(s)).sort((p, q) => q.l - p.l)[0] || longSide(b.outer);
      const p = group({ x: door.m.x + door.n.x * 2.2, z: door.m.z + door.n.z * 2.2 }, door.face);
      for (let i = -3; i <= 3; i++) if (i) p(box(0.6, 5, 0.6, 'ewsn'), 'pier', i * 2.6, 0, -1.4);
      p(box(18, 0.7, 4.6, 'ewsntb'), 'pier', 0, 5);
      a.sign('BRIGHTON COLLEGE', { x: door.m.x + door.n.x * 4.7, z: door.m.z + door.n.z * 4.7, y: 5.9, turn: door.face, height: 2.2 });
    }
    a.restyle(['w1356130096', 'w1356130095'], { wall: 'crown', roof: 'jade', shape: 'flat' });
    // One green pitch on the open ground of each block.
    for (const [lon, lat, w, d, turn] of [[105.93962, 20.99305, 34, 20, 121], [105.93932, 20.99243, 26, 16, 50]]) {
      const c = a.at(lon, lat), R = rect(c, w, d, turn); a.paint(R, 'pitchGreen');
      const L = rect(c, w - 2, d - 2, turn); for (let i = 0; i < 4; i++) a.line([L[i], L[(i + 1) % 4]], 0.25, 'mark');
      a.line([local(c, turn, 0, -d / 2 + 1), local(c, turn, 0, d / 2 - 1)], 0.25, 'mark'); a.paint(oval(c, 3, 3, 0, 16), 'mark', { holes: [oval(c, 2.75, 2.75, 0, 16)] });
      for (const e of [-1, 1]) { const g = group(local(c, turn, e * (w / 2 - 1), 0), turn + 90); for (const x of [-1.8, 1.8]) g(box(0.12, 2, 0.12, 'ewsn'), 'mark', x); g(box(3.7, 0.12, 0.12), 'mark', 0, 2); }
    }
  },
};
