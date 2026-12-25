// Part 02 of Trâu Quỳ: Phố Ngô Xuân Quảng and the town centre. The white shophouse rows, the two Blue Star towers,
// Đình Chính Trung, the lower secondary school, the supermarket and the run of shop signs along the main streets.
// NOTES.md says what follows a source and what is guessed.
const TOWERS = ['w1180263373', 'w1180263374'], SCHOOL = 'w1362853286', KINDERGARTEN = 'w1119201318', MARKET = 'w1235239091';
const DINH = 'w1231813009', PAGODA = ['w1231813010', 'w1231813011', 'w1231813012'], ELECTRONICS = ['w1315009031', 'w1315009033', 'w1315009034'];
const FOOTBALL = 'w1128642972', PICKLEBALL = 'w1556262633';
// The centre, from the academy's east edge to Phố Thuận An and from Quốc lộ 5 to the south side of Phố Thành Trung.
const AREA = [[105.93516, 21.01105], [105.93532, 21.01137], [105.936, 21.013], [105.93598, 21.01303], [105.93567, 21.01309], [105.93565, 21.01311], [105.93577, 21.01345], [105.93566, 21.01353], [105.93559, 21.01362], [105.93567, 21.01523], [105.93558, 21.01557], [105.9358, 21.01698], [105.93607, 21.01806], [105.93648, 21.01952], [105.93675, 21.02074], [105.93671, 21.02076], [105.9335, 21.02046], [105.9335, 21.02089], [105.9367, 21.0212], [105.9385, 21.0207], [105.9425, 21.0187], [105.9407, 21.0168], [105.9406, 21.015], [105.9413, 21.0128], [105.9413, 21.0093], [105.9398, 21.0097], [105.938, 21.0101], [105.93488, 21.01064]];
// Streets lined with shops: how far a house front may stand from the middle of the road, and the share of houses with a roof tank.
const STREETS = { 'Phố Ngô Xuân Quảng': 17, 'Phố Thành Trung': 17, 'Phố Chính Trung': 14, 'Phố Cửu Việt': 14, 'Phố Nguyễn Khiêm Ích': 14 };
const SIGNS = ['signRed', 'signBlue', 'signYellow', 'signRed', 'signGreen', 'signOrange', 'signWhite', 'signBlue', 'signYellow'];
const HOUSE_WALLS = ['lime', 'lime', 'butter', 'paleBlue', 'peach', 'greyWall', 'mint'], HOUSE_ROOFS = ['rust', 'tin', 'slabRoof', 'tinBlue', 'slabRoof', 'rust'];

export default {
  id: 'tq-02',
  colors: {
    rowWall: '#f7f4ec', mansard: '#4b525b', dormer: '#fbf9f3', pane: ['#6f8b9a', '#ffd488'], iron: '#2f3338',
    towerWall: '#f5f6f6', towerBand: '#50647a', towerTop: '#dfe4e8',
    lime: '#f1eee5', butter: '#eedfae', paleBlue: '#cfdfe8', peach: '#efd3bd', greyWall: '#d5d5d0', mint: '#d3e3d2',
    rust: '#a8513f', tin: '#b9c0c4', slabRoof: '#cbc6bb', tinBlue: '#6f93ad',
    signRed: ['#cf3030', '#c02c2c'], signBlue: ['#2263b0', '#2461b0'], signYellow: ['#f2bd2c', '#d9a724'], signGreen: ['#2f8f55', '#2a8450'], signOrange: ['#ec7a26', '#d06a20'], signWhite: ['#f8f8f4', '#dcdcd2'],
    letters: ['#ffffff', '#fff3cf'], dark: ['#3a3d44', '#54585f'], glass: ['#7f98a4', '#ffdc96'], steel: '#d4dadd',
    xanhBlue: ['#1f78c8', '#2a86dc'], xanhBlack: '#26282c', xanhYellow: ['#f5b81f', '#e0a51c'],
    schoolWall: '#f0d990', schoolRoof: '#a94c3b', kidsWall: '#f6e3a4', kidsRoof: '#5b9ec4', haproWall: '#f3efe6', haproBand: ['#c9343a', '#b52f35'],
    tile: '#9d4a34', ridge: '#7c3a2a', timber: '#7a4a31', dinhWall: '#ecd9a8',
    court: '#3f7fb3', courtEdge: '#5a9a72',
  },
  views: [
    { name: 'above', at: [105.9384, 21.0142], distance: 900, look: 0, tilt: 0.7, night: true },
    { name: 'rows-towers', at: [105.9396, 21.0109], distance: 300, look: 335, tilt: 0.95, night: true },
    { name: 'rows', at: [105.9383, 21.0106], distance: 130, look: 10, tilt: 0.95 },
    { name: 'electronics', at: [105.93682, 21.01796], street: true, look: 68 },
    { name: 'street-middle', at: [105.9369, 21.0172], distance: 190, look: 20, tilt: 0.85 },
    { name: 'dinh', at: [105.93725, 21.0154], distance: 90, look: 30, tilt: 0.9 },
    { name: 'school', at: [105.9383, 21.0143], distance: 230, look: 330, tilt: 0.85 },
    { name: 'market', at: [105.9376, 21.0202], distance: 170, look: 320, tilt: 0.85 },
    { name: 'ride-ngo-xuan-quang', at: [105.93670, 21.01704], street: true, look: 13, night: true },
    { name: 'ride-ngo-xuan-quang-south', at: [105.93641, 21.0149], street: true, look: 183 },
    { name: 'ride-thanh-trung', at: [105.93775, 21.01046], street: true, look: 105, night: true },
  ],

  build(a) {
    const T = a.THREE, ring = AREA.map(p => a.at(...p)), num = p => Math.floor(Math.abs(p.x * 3 + p.z * 7));
    // The sides of an outline, each with its direction and its outward normal.
    const sides = pts => {
      let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p.x * q.z - q.x * p.z; });
      const r = area > 0 ? [...pts].reverse() : pts;
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q.x - p.x, q.z - p.z) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, l, dx, dz, nx: -dz, nz: dx }; });
    };
    const on = (s, u, y, o) => [s.p.x + s.dx * u + s.nx * o, y, s.p.z + s.dz * u + s.nz * o];
    // Faces are collected by colour and handed over at the end, one shape per colour and place.
    const heaps = new Map();
    const heap = (kind, c, s) => { const k = `${kind}|${c}|${Math.floor(s.p.x / 60)}|${Math.floor(s.p.z / 60)}`; if (!heaps.has(k)) heaps.set(k, []); return heaps.get(k); };
    const quad = (h, A, B, C, D) => h.push(...A, ...B, ...C, ...A, ...C, ...D);
    const front = (kind, c, s, u0, u1, y0, y1, o) => quad(heap(kind, c, s), on(s, u0, y0, o), on(s, u1, y0, o), on(s, u1, y1, o), on(s, u0, y1, o));
    // A board on a wall: its face, its underside and top, and its ends.
    const board = (kind, c, s, u0, u1, y0, y1, o) => {
      const h = heap(kind, c, s); front(kind, c, s, u0, u1, y0, y1, o);
      quad(h, on(s, u0, y1, o), on(s, u1, y1, o), on(s, u1, y1, 0), on(s, u0, y1, 0)); quad(h, on(s, u0, y0, 0), on(s, u1, y0, 0), on(s, u1, y0, o), on(s, u0, y0, o));
      quad(h, on(s, u0, y0, 0), on(s, u0, y0, o), on(s, u0, y1, o), on(s, u0, y1, 0)); quad(h, on(s, u1, y0, o), on(s, u1, y0, 0), on(s, u1, y1, 0), on(s, u1, y1, o));
    };
    // A long moulding: face and underside only.
    const ledge = (c, s, y0, y1, o) => { front('near', c, s, 0, s.l, y0, y1, o); quad(heap('near', c, s), on(s, 0, y0, 0), on(s, s.l, y0, 0), on(s, s.l, y0, o), on(s, 0, y0, o)); };
    // The outline moved inwards (or outwards, if d < 0) by d metres.
    const inset = (pts, d) => { const w = sides(pts); return w.map((s, i) => { const q = w[(i + w.length - 1) % w.length], k = 1 + s.nx * q.nx + s.nz * q.nz, f = -d / Math.max(k, 0.4); return { x: s.p.x + (s.nx + q.nx) * f, z: s.p.z + (s.nz + q.nz) * f }; }); };
    const plate = (kind, c, pts, y) => { const g = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(p.x, -p.z)))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); a[kind](g, c); };
    const slope = (kind, c, low, high, y0, y1) => { const L = sides(low), H = sides(high); L.forEach((s, i) => { const n = (i + 1) % L.length, P = (q, y) => [q.p.x, y, q.p.z]; quad(heap(kind, c, s), P(s, y0), P(L[n], y0), P(H[n], y1), P(H[i], y1)); }); };
    const free = (s, u, o = 1.6) => { const [x, , z] = on(s, u, 0, o); return !a.buildingAt({ x, z }); };
    // True where a carriageway runs: some mapped alleys pass right along, or under, a mapped house.
    const onRoad = ([x, , z], pad = 0.15) => lies([x, 0, z], a.roadsNear({ x, z }, 8).filter(q => !q.walkOnly && !q.tunnel), pad);
    const lies = ([x, , z], roads, pad) => roads.some(q => q.pts.some((e, i) => {
      if (!i) return false; const d = q.pts[i - 1], dx = e.x - d.x, dz = e.z - d.z, t = Math.min(1, Math.max(0, ((x - d.x) * dx + (z - d.z) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(d.x + dx * t - x, d.z + dz * t - z) < q.width / 2 + pad;
    }));
    const mine = a.buildings(b => a.inside(b.center, ring)), special = new Set([...TOWERS, SCHOOL, KINDERGARTEN, MARKET, DINH, ...PAGODA, ...ELECTRONICS]);

    // ---- The white shophouse rows: shop glass below, iron balconies, a dark mansard roof with round dormers.
    const rows = mine.filter(b => b.kind === 'terrace');
    a.restyle(rows.map(b => b.id), { wall: 'rowWall', roof: 'mansard' });
    for (const b of rows) {
      if (b.height < 7) continue;
      const y = b.height, top = inset(b.outer, 2.1);
      slope('far', 'mansard', inset(b.outer, 0.25), top, y, y + 3.1); plate('far', 'mansard', top, y + 3.1);
      a.walls(inset(b.outer, -0.08), 0, 6.9, 'rowWall', 'shop');
      for (const s of sides(b.outer)) {
        if (s.l < 2.5 || !free(s, s.l / 2)) continue;
        ledge('dormer', s, y - 0.35, y + 0.15, 0.45);
        ledge('dormer', s, 6.85, 7.15, 0.3);
        const n = Math.max(1, Math.round(s.l / 5.4)), step = s.l / n, corner = n === 1;
        for (let i = 0; i < n; i++) {
          const m = (i + 0.5) * step;
          if (!corner || s.l > 3.4) {
            const h = heap('near', 'iron', s), w = 1.15, o = 0.8, y0 = 7.2, y1 = 8.15;
            front('near', 'iron', s, m - w, m + w, y0, y1, o); quad(h, on(s, m - w, y0, 0), on(s, m - w, y0, o), on(s, m - w, y1, o), on(s, m - w, y1, 0)); quad(h, on(s, m + w, y0, o), on(s, m + w, y0, 0), on(s, m + w, y1, 0), on(s, m + w, y1, o));
          }
          if (!corner && i % 2) continue;
          // A round dormer; the one on a cut corner is wider and taller.
          const r = corner ? Math.min(1.9, s.l * 0.4) : 1.05, y0 = y + 0.1, y1 = y0 + (corner ? 2 : 1.2), k = 4, o = corner ? 0.05 : -0.1, back = o - 1.9, h = heap('near', 'dormer', s);
          const arc = Array.from({ length: k + 1 }, (_, j) => { const t = Math.PI * j / k; return [m + Math.cos(t) * r, y1 + Math.sin(t) * r]; });
          front('near', 'dormer', s, m - r, m + r, y0, y1, o);
          for (let j = 0; j < k; j++) { const [u0, v0] = arc[j], [u1, v1] = arc[j + 1]; h.push(...on(s, m, y1, o), ...on(s, u0, v0, o), ...on(s, u1, v1, o)); quad(heap('near', 'mansard', s), on(s, u0, v0, o), on(s, u0, v0, back), on(s, u1, v1, back), on(s, u1, v1, o)); }
          quad(h, on(s, m + r, y0, o), on(s, m + r, y0, back), on(s, m + r, y1, back), on(s, m + r, y1, o)); quad(h, on(s, m - r, y0, back), on(s, m - r, y0, o), on(s, m - r, y1, o), on(s, m - r, y1, back));
          front('near', 'pane', s, m - r * 0.5, m + r * 0.5, y0 + 0.3, y1 + r * 0.35, o + 0.06);
        }
      }
    }

    // ---- Blue Star: white towers with dark vertical bands and a stepped top.
    a.restyle(TOWERS, { wall: 'towerWall', roof: 'towerTop' });
    for (const id of TOWERS) for (const b of a.building(id)) {
      const y = b.height;
      for (const s of sides(b.outer)) {
        if (s.l < 5) continue;
        const n = Math.max(1, Math.round(s.l / 11)), step = s.l / n;
        for (let i = 0; i < n; i++) { const m = (i + 0.5) * step, w = Math.min(1.5, step * 0.18), h = heap('far', 'towerBand', s), o = 0.45;
          front('far', 'towerBand', s, m - w, m + w, 7, y + 1.6, o); quad(h, on(s, m - w, 7, 0), on(s, m - w, 7, o), on(s, m - w, y + 1.6, o), on(s, m - w, y + 1.6, 0)); quad(h, on(s, m + w, 7, o), on(s, m + w, 7, 0), on(s, m + w, y + 1.6, 0), on(s, m + w, y + 1.6, o)); }
      }
      // The steps are blocks along the long axis of the tower, smaller towards the top.
      const long = sides(b.outer).reduce((p, q) => q.l > p.l ? q : p), c = b.center, turn = Math.atan2(long.dz, long.dx) * 180 / Math.PI;
      let U = 0, V = 0; for (const p of b.outer) { U = Math.max(U, Math.abs((p.x - c.x) * long.dx + (p.z - c.z) * long.dz)); V = Math.max(V, Math.abs((p.x - c.x) * long.nx + (p.z - c.z) * long.nz)); }
      for (const [k, h, col] of [[0.62, 4, 'towerWall'], [0.4, 7.5, 'towerBand'], [0.2, 10, 'towerWall']]) a.far(new T.BoxGeometry(U * 2 * k, h, V * 2 * k * 0.8), col, { x: c.x, y: y + h / 2, z: c.z, turn });
      const s = [...sides(b.outer)].sort((p, q) => q.l - p.l).find(q => free(q, q.l / 2, 6)) || long, [x, , z] = on(s, s.l / 2, 0, 0.6);
      a.sign('HANHOMES BLUE STAR', { x, y: 8, z, turn: Math.atan2(s.nx, -s.nz) * 180 / Math.PI, height: 2.6 });
    }

    // ---- The communal house and the temple beside it: low walls under a wide tiled roof with raised corners.
    a.restyle([DINH, ...PAGODA], { wall: 'dinhWall', roof: 'tile', shape: 'flat' });
    for (const id of [DINH, ...PAGODA]) for (const b of a.building(id)) {
      if (b.outer.length < 4) continue;
      const w = sides(b.outer), long = w.reduce((p, q) => q.l > p.l ? q : p), c = b.center; let U = 0, V = 0;
      for (const p of b.outer) { U = Math.max(U, Math.abs((p.x - c.x) * long.dx + (p.z - c.z) * long.dz)); V = Math.max(V, Math.abs((p.x - c.x) * long.nx + (p.z - c.z) * long.nz)); }
      const P = (u, y, v) => [c.x + long.dx * u + long.nx * v, y, c.z + long.dz * u + long.nz * v], e = b.height - 0.25, h = Math.min(4.6, V * 0.85), ru = Math.max(U - V * 0.55, U * 0.4), OU = U + 1, OV = V + 1;
      const h1 = heap('far', 'tile', w[0]), tri = (...p) => h1.push(...p.flat()), up = 0.9, k = 0.62;
      for (const q of [1, -1]) {
        // Each long slope hangs low in the middle and lifts at the two corners.
        const E = [P(-OU * q, e + up, OV * q), P(-OU * q * k, e, OV * q), P(OU * q * k, e, OV * q), P(OU * q, e + up, OV * q)], R = [P(-ru * q, e + h, 0), P(ru * q, e + h, 0)];
        tri(E[0], E[1], R[0]); quad(h1, E[1], E[2], R[1], R[0]); tri(E[2], E[3], R[1]);
        const G = [P(OU * q, e + up, OV * q), P(OU * q, e, OV * q * 0.5), P(OU * q, e, -OV * q * 0.5), P(OU * q, e + up, -OV * q)], S = P(ru * q, e + h, 0);
        tri(G[0], G[1], S); tri(G[1], G[2], S); tri(G[2], G[3], S);
        a.near(new T.ConeGeometry(0.35, 1.3, 4), 'ridge', { x: S[0], y: e + h + 0.5, z: S[2] });
      }
      a.near(new T.BoxGeometry(ru * 2 + 0.6, 0.45, 0.45), 'ridge', { x: c.x, y: e + h + 0.12, z: c.z, turn: Math.atan2(long.dz, long.dx) * 180 / Math.PI });
      for (const s of w) if (s.l > 6 && free(s, s.l / 2)) for (let i = 0, n = Math.round(s.l / 2.8); i <= n; i++) { const q = on(s, i * s.l / n, 0, 0.55), [x, , z] = q; if (!onRoad(q, 0.3)) a.near(new T.CylinderGeometry(0.16, 0.18, e, 6, 1, true), 'timber', { x, y: e / 2, z }); }
    }

    // ---- Schools and the supermarket: colours, and the name on the wall that faces the nearest street.
    a.restyle(SCHOOL, { wall: 'schoolWall', roof: 'schoolRoof' }); a.restyle(KINDERGARTEN, { wall: 'kidsWall', roof: 'kidsRoof' }); a.restyle(MARKET, { wall: 'haproWall', roof: 'tin' });
    const facing = (b, street) => { const pts = a.roads(r => r.name === street).flatMap(r => r.pts); const d = s => { const [x, , z] = on(s, s.l / 2, 0, 3); return Math.min(...pts.map(p => Math.hypot(p.x - x, p.z - z))); }; return sides(b.outer).filter(s => s.l > 11 && free(s, s.l / 2)).sort((p, q) => d(p) - d(q))[0]; };
    const name = (text, s, y, height, o = 0.35) => { const [x, , z] = on(s, s.l / 2, 0, o); a.sign(text, { x, y, z, turn: Math.atan2(s.nx, -s.nz) * 180 / Math.PI, height }); };
    for (const [id, street, text, y, h] of [[SCHOOL, 'Phố Nguyễn Khiêm Ích', 'THCS GIA LÂM', 9, 2.2], [KINDERGARTEN, 'Phố Nguyễn Mậu Tài', 'MẦM NON GIA LÂM', 8, 1.8], [MARKET, 'Phố Ngô Xuân Quảng', 'HAPROMART', 4.4, 2]]) {
      const b = a.building(id)[0], s = b && facing(b, street); if (s) name(text, s, y, h);
      if (b && id === MARKET) for (const w of sides(b.outer)) if (w.l > 5) { board('near', 'haproBand', w, 0, w.l, 3.7, 4.3, 0.25); if (free(w, w.l / 2)) front('near', 'glass', w, 1, w.l - 1, 0.2, 3.4, 0.08); }
    }

    // ---- House fronts along the shopping streets.
    const segments = Object.entries(STREETS).map(([n, reach]) => ({ name: n, reach, main: n === 'Phố Ngô Xuân Quảng', segs: a.roads(r => r.name === n).flatMap(r => r.pts.slice(1).map((q, i) => [r.pts[i], q])) }));
    const hit = (p, reach, segs) => {
      let best = null;
      for (const [q, r] of segs) { const dx = r.x - q.x, dz = r.z - q.z, l = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((p.x - q.x) * dx + (p.z - q.z) * dz) / l)), x = q.x + dx * t - p.x, z = q.z + dz * t - p.z, d = Math.hypot(x, z); if (d < reach && (!best || d < best.d)) best = { d, x: x / d, z: z / d }; }
      return best;
    };
    const houses = mine.filter(b => b.kind !== 'terrace' && !special.has(b.id) && b.height < 30);
    // Runs of about 45 m share a palette, and houses next to each other still differ.
    const styles = new Map();
    // The map draws some alleys through a house. Those houses keep their plain colour, since the check would take them for obstacles of ours.
    for (const b of houses) { const run = Math.floor(b.center.x / 45) * 3 + Math.floor(b.center.z / 45) * 5, k = num(b.center); const w = HOUSE_WALLS[Math.abs(run + (k % 3)) % 7], r = HOUSE_ROOFS[Math.abs(run + k % 4) % 6], key = w + '|' + r; if (!styles.has(key)) styles.set(key, []); styles.get(key).push(b.id); }
    for (const [k, ids] of styles) { const [wall, roof] = k.split('|'); a.restyle(ids, { wall, roof }); }
    for (const b of houses) {
      if (b.height < 6) continue;
      const close = new Set(a.roadsNear(b.center, 30).map(q => q.name)), streets = segments.filter(q => close.has(q.name));
      if (!streets.length) continue;
      let shown = false;
      for (const [edge, s] of sides(b.outer).entries()) {
        if (s.l < 2.8 || s.l > 40) continue;
        const [x, , z] = on(s, s.l / 2, 0, 0), street = streets.find(q => { const g = hit({ x, z }, q.reach, q.segs); return g && g.x * s.nx + g.z * s.nz > 0.8; });
        if (!street || !free(s, s.l / 2)) continue;
        shown = street.main ? 'main' : shown || 'side';
        // A place with a model of its own already has a sign.
        if (b.fronts && Object.keys(b.fronts).length) continue;
        const n = Math.max(1, Math.round(s.l / 6)), step = s.l / n;
        for (let i = 0; i < n; i++) {
          const k = num({ x: x + i * 5, z }), c = SIGNS[k % 9], u0 = i * step + 0.2, u1 = (i + 1) * step - 0.2, y0 = 3.15, y1 = y0 + [1.1, 1.5, 2.6, 1.3][k % 4], ink = c === 'signWhite' || c === 'signYellow' ? 'signRed' : 'letters', w = u1 - u0, mid = (y0 + y1) / 2;
          if ([u0, (u0 + u1) / 2, u1].some(u => onRoad(on(s, u, 0, 0.3)))) continue;
          front('near', 'glass', s, u0, u1, 0.15, 2.9, 0.06); front('near', c, s, u0, u1, y0, y1, street.main ? 0.3 : 0.12);
          if (!street.main) { front('near', ink, s, u0 + w * 0.14, u1 - w * 0.2, mid - 0.22, mid + 0.22, 0.16); continue; }
          const h = heap('near', c, s); quad(h, on(s, u0, y0, 0), on(s, u1, y0, 0), on(s, u1, y0, 0.3), on(s, u0, y0, 0.3));
          quad(h, on(s, u0, y0, 0), on(s, u0, y0, 0.3), on(s, u0, y1, 0.3), on(s, u0, y1, 0)); quad(h, on(s, u1, y0, 0.3), on(s, u1, y0, 0), on(s, u1, y1, 0), on(s, u1, y1, 0.3));
          front('near', ink, s, u0 + w * 0.14, u1 - w * (0.14 + (k % 3) * 0.08), mid - 0.22, mid + 0.22, 0.34);
          // Narrow signs that stand out from the wall.
          if (street.main && k % 4 === 0 && b.height > 9) { const h = heap('near', SIGNS[(k + 4) % 9], s), u = u1, p = 5.9, q = 8.3; for (const e of [0, 0.16]) quad(h, on(s, u - e, p, e ? 1.1 : 0.15), on(s, u - e, p, e ? 0.15 : 1.1), on(s, u - e, q, e ? 0.15 : 1.1), on(s, u - e, q, e ? 1.1 : 0.15)); }
        }
      }
      // Steel water tanks on the roofs.
      if (shown === 'main' && num(b.center) % 3 === 0) { const g = new T.CylinderGeometry(0.62, 0.62, 1.7, 6); g.rotateZ(Math.PI / 2); a.near(g, 'steel', { x: b.center.x, y: b.height + 1.1, z: b.center.z, turn: num(b.center) % 180 }); }
    }

    // ---- The electronics shop at 115-119: one low, wide front across three houses.
    const shop = ELECTRONICS.flatMap(id => a.building(id));
    a.restyle(shop.map(b => b.id), { wall: 'paleBlue', roof: 'rust' });
    const road = segments[0], edges = shop.flatMap(b => sides(b.outer)).filter(s => { const [x, , z] = on(s, s.l / 2, 0, 0), g = hit({ x, z }, 24, road.segs); return s.l > 3 && g && g.x * s.nx + g.z * s.nz > 0.8 && free(s, s.l / 2); });
    if (edges.length) {
      // One straight front from the first house to the last, just ahead of the foremost wall.
      const e = edges[0], along = p => (p.x - e.p.x) * e.dx + (p.z - e.p.z) * e.dz, out = p => (p.x - e.p.x) * e.nx + (p.z - e.p.z) * e.nz, ends = edges.flatMap(s => [s.p, { x: s.p.x + s.dx * s.l, z: s.p.z + s.dz * s.l }]);
      const u0 = Math.min(...ends.map(along)), o = Math.max(...ends.map(out)) + 0.15, l = Math.max(...ends.map(along)) - u0, s = { ...e, p: { x: e.p.x + e.dx * u0 + e.nx * o, z: e.p.z + e.dz * u0 + e.nz * o }, l };
      front('near', 'glass', s, 0, l, 0.15, 3.8, 0.05); board('near', 'xanhBlue', s, 0, l * 0.66, 3.8, 6.6, 0.5); board('near', 'xanhBlack', s, l * 0.66, l, 3.8, 6.6, 0.5); board('near', 'xanhYellow', s, 0, l, 6.6, 6.95, 0.6);
      for (let i = 0; i <= 3; i++) board('near', 'xanhYellow', s, i * (l - 0.5) / 3, i * (l - 0.5) / 3 + 0.5, 0, 3.8, 0.3);
      for (let i = 0; i < 6; i++) { const u = (i + 0.5) * l / 6; board('near', 'dark', s, u - 0.06, u + 0.06, 7, 7.12, 1.5); }
      name('ĐIỆN MÁY XANH', { ...s, l: l * 0.66 }, 4.2, Math.min(2, l * 0.13), 0.75);
    }

    // ---- Sports ground: lines on the football field, courts on the pickleball ground.
    const field = id => a.areas(q => q.id === id).map(q => { const w = sides(q.outer), s = w.reduce((p, r) => r.l > p.l ? r : p); let v = 0; for (const p of q.outer) v = Math.max(v, -((p.x - s.p.x) * s.nx + (p.z - s.p.z) * s.nz)); return { s, l: s.l, v, outer: q.outer }; })[0];
    const xz = ([x, , z]) => ({ x, z }), F = field(FOOTBALL), K = field(PICKLEBALL);
    const rect = (s, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => xz(on(s, u, 0, -v)));
    const inside = (q, r) => r.every(p => a.inside(p, q.outer));
    const outline = (r, w) => { const o = [...r, r[0]]; o.slice(1).forEach((p, i) => a.line([o[i], p], w, 'mark', { over: true })); };
    if (F) { const m = 2.5, r = rect(F.s, m, F.l - m, m, F.v - m); if (inside(F, r)) { outline(r, 0.2); a.line([xz(on(F.s, F.l / 2, 0, -m)), xz(on(F.s, F.l / 2, 0, m - F.v))], 0.2, 'mark', { over: true }); } }
    if (K) for (let u = 2.5; u + 13.4 < K.l; u += 16) for (let v = 2; v + 6.1 < K.v; v += 8.6) { const r = rect(K.s, u, u + 13.4, v, v + 6.1); if (!inside(K, r)) continue; a.paint(r, 'court', { over: true }); a.line([xz(on(K.s, u + 6.7, 0, -v)), xz(on(K.s, u + 6.7, 0, -v - 6.1))], 0.15, 'mark', { over: true }); }

    for (const [k, pos] of heaps) { const [kind, c] = k.split('|'), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); a[kind](g, c); }
  },
};
