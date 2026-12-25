// Trâu Quỳ, part 04: the student quarter round the academy. Đường Trâu Quỳ, Cửu Việt, Vườn Dâu, Đào Nguyên and old An Đào.
// About 2,100 narrow houses keep their plain shape and get local colours. Shapes are spent on what makes the
// streets recognisable: storey-high shop signs, rental blocks with balconies, tin roofs and steel water tanks.
// What follows a source and what is a guess is listed in NOTES.md.

// The border of the part, slightly simplified. Buildings belong here by their middle point.
const BORDER = [[105.9345, 20.9983], [105.934439, 20.99901], [105.935809, 20.998879], [105.935999, 20.999579], [105.937279, 20.99948], [105.937475, 20.999731], [105.938698, 21.000563], [105.938831, 21.0013], [105.937918, 21.001562], [105.938182, 21.002208], [105.936933, 21.003077], [105.937009, 21.003205], [105.936678, 21.003353], [105.936755, 21.003576], [105.936928, 21.003685], [105.93722, 21.004287], [105.937355, 21.005031], [105.934172, 21.00549], [105.934426, 21.007029], [105.933727, 21.007343], [105.933716, 21.007469], [105.93546, 21.006745], [105.935636, 21.007014], [105.935888, 21.007493], [105.935031, 21.007899], [105.935583, 21.009048], [105.934506, 21.009545], [105.934606, 21.010069], [105.934554, 21.010144], [105.934876, 21.010637], [105.938, 21.0101], [105.9398, 21.0097], [105.9413, 21.0093], [105.9432, 21.0069], [105.9452, 21.0036], [105.9449, 21.0034], [105.9431, 21.00242], [105.9417, 21.0019], [105.941103, 21.001616], [105.9437, 20.9985], [105.94395, 20.9978], [105.9434, 20.9968], [105.9425, 20.9964], [105.941, 20.9972], [105.94215, 20.99865], [105.9418, 20.9988], [105.9403, 21.0003], [105.9396, 21.0006], [105.9397, 21.00095], [105.9385, 21.0002], [105.9371, 20.9992], [105.9355, 20.99835], [105.9335, 20.9975]];
// The middle of Đường Trâu Quỳ from north to south. Its southern half is stored with Ocean Park 1, so it is repeated here.
const MAIN = [[105.93473, 21.010388], [105.934519, 21.009696], [105.934514, 21.009555], [105.934617, 21.00946], [105.935573, 21.009025], [105.935965, 21.008703], [105.936544, 21.008092], [105.936888, 21.00765], [105.936923, 21.007426], [105.936917, 21.00691], [105.937048, 21.006375], [105.937256, 21.005956], [105.938045, 21.004999], [105.93811, 21.004856], [105.93808, 21.00468], [105.937749, 21.004046], [105.937301, 21.00353], [105.936988, 21.003075], [105.937039, 21.003005], [105.937924, 21.002451], [105.938618, 21.001924], [105.939647, 21.001002]];
const ALLEYS = /^(Ngõ|Ngách) (367|215|133|139|149|161|173|86|68|62|46|20|82|113)( |\/)/;

// [wall, roof] pairs. Each block of about 20 m leans towards one pair.
const TOWN = [['butter', 'tinRed'], ['ivory', 'concrete'], ['mint', 'tinBlue'], ['peach', 'concrete'], ['ivory', 'tinGreen'], ['lemon', 'concrete'], ['sky', 'tinRed'], ['pearl', 'tinBlue']];
const STUDENT = [['pearl', 'concrete'], ['lemon', 'tinBlue'], ['mint', 'concrete'], ['butter', 'tinRed'], ['ivory', 'tinBlue'], ['sky', 'concrete']];
const VILLAGE = [['butter', 'tile'], ['ivory', 'tile'], ['ochre', 'tileOld'], ['pearl', 'tinRed'], ['lemon', 'tile'], ['ivory', 'concrete']];
const BOARDS = ['signRed', 'signOrange', 'signRed', 'signYellow', 'signRed', 'signBlue', 'signOrange', 'signCream', 'signYellow', 'signGreen'];
const SCHOOLS = [
  { id: 'w384534318', text: 'TH GIA LÂM', near: [105.93812, 21.00482] },
  { id: 'w1124817466', text: 'TH GIA LÂM', near: [105.93997, 21.00752] },
  { id: 'w1225398933', text: 'TH NÔNG NGHIỆP', near: [105.93733, 21.00367] },
  { id: 'w1217825598', text: 'MẦM NON GIA LÂM', near: [105.94037, 21.0082] },
];
const PITCH = 'w426515304', MEMORIAL = 'w1124817467', MEMORIAL_PARK = 'w1124817471';

export default {
  id: 'tq-04',
  colors: {
    butter: '#f6dc9c', ivory: '#fbf1dc', mint: '#d5e6d3', peach: '#f3d0b4', lemon: '#f7e9b0', sky: '#d3e2ea', pearl: '#f7f6f1', ochre: '#ecc982',
    tinRed: '#b65a48', tinBlue: '#6f9dbd', tinGreen: '#7fa58c', concrete: '#cfccc2', tile: '#c8694a', tileOld: '#a5604a',
    signRed: ['#d6342c', '#f0584c'], signOrange: ['#ee7a26', '#ff9a48'], signYellow: ['#f5c428', '#ffd75a'], signBlue: ['#2c6db3', '#4e94e0'], signGreen: ['#2f9360', '#4cbd82'], signCream: ['#f3ead2', '#d8cfb6'],
    letters: ['#fffdf5', '#ffffff'], lettersDark: ['#8e2420', '#7a1c1a'], shopGlass: ['#5f7482', '#ffd998'],
    steel: '#d5dce0', plaster: '#ece6d8', rail: '#fbfaf6', railBlue: '#6f9cc0', slabEdge: '#e4ddcd', dark: '#6d757c',
    school: '#f5d680', schoolRoof: '#b9523c', yard: '#dcc3a4', gate: '#c8553f', flag: '#da251d', star: '#ffde00',
    stone: '#dedbd3', stoneDark: '#b8b3a8', path: '#dfd3c0', mast: '#9aa3aa', lamp: ['#f5f3ea', '#fff1c0'], net: '#5e8f70', line: '#f6faf4',
  },
  views: [
    { name: 'above', at: [105.9382, 21.0068], distance: 900, look: 0, tilt: 0.6, night: true },
    { name: 'cuu-viet', at: [105.9385, 21.0087], distance: 260, look: 340, tilt: 0.9 },
    { name: 'main-street', at: [105.93692, 21.0072], distance: 170, look: 350, tilt: 1.0, night: true },
    { name: 'memorial', at: [105.9391, 21.0067], distance: 170, look: 330, tilt: 0.95 },
    { name: 'school', at: [105.9386, 21.0045], distance: 190, look: 45, tilt: 0.85 },
    { name: 'an-dao', at: [105.9417, 20.9999], distance: 300, look: 330, tilt: 0.85 },
    { name: 'street-north', at: [105.93692, 21.00715], street: true, look: 0, night: true },
    { name: 'street-south', at: [105.93845, 21.00206], street: true, look: 130 },
    { name: 'street-school', at: [105.93779, 21.00412], street: true, look: 25 },
  ],
  build(a) {
    const T = a.THREE, P = ([lon, lat]) => a.at(lon, lat), border = BORDER.map(P), main = MAIN.map(P);
    const area = r => { let s = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s += p.x * q.z - q.x * p.z; }); return s / 2; };
    // Edges of an outline with the direction that points outward.
    const edges = ring => {
      const r = area(ring) > 0 ? ring : [...ring].reverse();
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = a.dist(p, q) || 1e-6, dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, q, l, dx, dz, nx: dz, nz: -dx, mx: (p.x + q.x) / 2, mz: (p.z + q.z) / 2 }; });
    };
    const toLine = (p, line) => {
      let best = { d: 1e9 };
      for (let i = 1; i < line.length; i++) {
        const s = line[i - 1], e = line[i], dx = e.x - s.x, dz = e.z - s.z, u = Math.min(1, Math.max(0, ((p.x - s.x) * dx + (p.z - s.z) * dz) / (dx * dx + dz * dz || 1))), x = s.x + dx * u, z = s.z + dz * u, d = Math.hypot(p.x - x, p.z - z);
        if (d < best.d) best = { d, x, z };
      }
      return best;
    };
    // A fixed number from 0 to 1 for a place, so that the town looks the same each time.
    const pick = (x, z, k = 0) => { const v = Math.sin(Math.round(x) * 12.9898 + Math.round(z) * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
    const of = (list, u) => list[Math.min(list.length - 1, Math.floor(u * list.length))];

    const offRoad = p => !a.roadsNear(p, 6).some(r => !r.walkOnly && toLine(p, r.pts).d < r.width / 2 + 0.05);
    const spots = (e, d0, d1, o) => { const n = Math.max(2, Math.ceil((d1 - d0) / 3)); return Array.from({ length: n + 1 }, (_, i) => { const d = d0 + (d1 - d0) * i / n; return { x: e.p.x + e.dx * d + e.nx * o, z: e.p.z + e.dz * d + e.nz * o }; }); };

    // Loose faces, collected per colour and 300 m block, then handed over together.
    const sheets = new Map();
    const face = (colour, ...pts) => {
      const k = `${colour}|${Math.floor(pts[0][0] / 300)}|${Math.floor(pts[0][2] / 300)}`; if (!sheets.has(k)) sheets.set(k, []);
      const pos = sheets.get(k); for (let i = 2; i < pts.length; i++) pos.push(...pts[0], ...pts[i - 1], ...pts[i]);
    };
    // A point on a wall: d metres along, o metres out, y up.
    const on = (e, d, o, y) => [e.p.x + e.dx * d + e.nx * o, y, e.p.z + e.dz * d + e.nz * o];
    // Corners run clockwise seen from outside, so that the light falls on the right side.
    const board = (colour, e, d0, d1, y0, y1, o) => face(colour, on(e, d0, o, y0), on(e, d0, o, y1), on(e, d1, o, y1), on(e, d1, o, y0));
    const flat = (colour, e, d0, d1, o0, o1, y0, y1 = y0) => face(colour, on(e, d0, o0, y0), on(e, d1, o0, y0), on(e, d1, o1, y1), on(e, d0, o1, y1));

    const lo = { x: Math.min(...border.map(p => p.x)), z: Math.min(...border.map(p => p.z)) }, hi = { x: Math.max(...border.map(p => p.x)), z: Math.max(...border.map(p => p.z)) };
    const own = a.buildings(b => b.center.x > lo.x && b.center.x < hi.x && b.center.z > lo.z && b.center.z < hi.z && a.inside(b.center, border));
    const special = new Set([MEMORIAL]), campuses = SCHOOLS.map(s => ({ ...s, area: a.areas(o => o.id === s.id)[0] })).filter(s => s.area);

    schools(); memorial(); pitch();
    houses();
    for (const [k, pos] of sheets) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); a.near(g, k.split('|')[0]); }

    // ---------- Houses ----------
    function houses() {
      const andao = P([105.94, 21.0012]).z, daoNguyen = P([105.94, 21.0043]).z, west = P([105.937, 21.007]), alleys = new Map();
      for (const r of a.roads(r => ALLEYS.test(r.name))) for (let i = 1; i < r.pts.length; i++) {
        const s = r.pts[i - 1], e = r.pts[i], n = Math.max(1, Math.ceil(a.dist(s, e) / 12));
        for (let k = 0; k < n; k++) { const x = s.x + (e.x - s.x) * (k + 0.5) / n, z = s.z + (e.z - s.z) * (k + 0.5) / n, key = Math.floor(x / 24) + ',' + Math.floor(z / 24); alleys.set(key, [...(alleys.get(key) || []), { line: [s, e], width: r.width }]); }
      }
      const alleyNear = p => { let best = null; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of alleys.get((Math.floor(p.x / 24) + i) + ',' + (Math.floor(p.z / 24) + j)) || []) { const t = toLine(p, s.line); if (!best || t.d < best.d) best = { ...t, width: s.width }; } return best; };
      for (const b of own) {
        if (special.has(b.id) || b.landmark) continue;
        const { x, z } = b.center, size = Math.abs(area(b.outer)), village = z > andao, palette = village ? VILLAGE : x < west.x && z < daoNguyen ? STUDENT : z > daoNguyen ? VILLAGE.concat(TOWN) : TOWN;
        const u = pick(x, z), run = pick(Math.floor(x / 20), Math.floor(z / 20), 5), [wall, roof] = of(palette, u < 0.55 ? run : pick(x, z, 1));
        a.restyle(b.id, { wall, roof: b.height < 7 ? (pick(x, z, 2) < 0.6 ? 'tile' : 'tinRed') : roof });
        const street = toLine(b.center, main), e = edges(b.outer);
        let shop = false;
        if (street.d < 32) shop = front(b, e, street, 3.5, true);
        else if (u > 0.5) { const l = alleyNear(b.center); if (l && l.d < 14) shop = front(b, e, l, l.width / 2, false); }
        if (b.height > 9 && size > 32 && size < 420 && b.outer.length === 4) top(b, e, size, village, shop);
        if (!village && b.height > 13 && size > 85 && size < 420 && pick(x, z, 7) < 0.5) balconies(b, e, shop);
      }
    }

    // A shop: glass, a storey-high flat sign with a strip for the letters, and on the main street an awning.
    function front(b, list, road, half, big) {
      if (b.fronts) return false;
      const to = { x: road.x - b.center.x, z: road.z - b.center.z }, l = Math.hypot(to.x, to.z) || 1;
      const e = list.filter(s => s.l > 2.6 && (s.nx * to.x + s.nz * to.z) / l > 0.72).sort((s, t) => Math.hypot(s.mx - road.x, s.mz - road.z) - Math.hypot(t.mx - road.x, t.mz - road.z))[0];
      if (!e) return false;
      const gap = Math.min(...[[e.p.x, e.p.z], [e.mx, e.mz], [e.q.x, e.q.z]].map(([x, z]) => Math.hypot(x - road.x, z - road.z)));
      if (gap < half + 0.4 || gap > half + (big ? 11 : 5) || a.buildingAt({ x: e.mx + e.nx * 1.2, z: e.mz + e.nz * 1.2 })) return false;
      const n = Math.max(1, Math.round(e.l / 5.5)), w = e.l / n, low = b.height < 7; let any = false;
      for (let i = 0; i < n; i++) {
        const u = pick(e.mx + i * 5, e.mz, 3), v = pick(e.mx + i * 5, e.mz, 4), d0 = i * w + 0.15, d1 = (i + 1) * w - 0.15, y0 = low ? 2.7 : 3.2, y1 = low ? 3.9 : y0 + (big ? 1.5 + v * 1.9 : 1 + v * 0.9), c = of(BOARDS, u);
        if (!spots(e, d0, d1, 0.3).every(offRoad)) continue;
        any = true;
        board('shopGlass', e, d0 + 0.15, d1 - 0.15, 0.25, y0 - 0.1, 0.1);
        if (big || v > 0.35) {
          board(c, e, d0, d1, y0, y1, 0.22);
          const m = (y0 + y1) / 2, h = Math.min(0.45, (y1 - y0) * 0.2), s = w * (0.1 + 0.14 * v);
          board(c === 'signYellow' || c === 'signCream' ? 'lettersDark' : 'letters', e, d0 + s, d1 - s, m - h, m + h * 0.7, 0.32);
        }
        if (big && gap > half + 2 && v < 0.6 && spots(e, d0, d1, 1.4).every(offRoad)) flat(of(['signRed', 'signGreen', 'signBlue', 'signCream'], pick(e.mx + i * 5, e.mz, 6)), e, d0, d1, 0.1, 1.4, y0 - 0.05, y0 - 0.6);
      }
      return any && e;
    }

    // On the roof: a tin roof over the drying terrace, or a stair head with a steel water tank.
    function top(b, e, size, village, shop) {
      const u = pick(b.center.x, b.center.z, 8), y = b.height, long = e[0].l + e[2].l > e[1].l + e[3].l ? 0 : 1, s = e[long], L = s.l, W = Math.min(e[long + 1].l, e[(long + 3) % 4].l), r = o => o * W;
      if (L < 5 || W < 3) return;
      const inn = (d, o, h) => on(s, d, -o, h), rich = village ? 0.75 : 1;
      if (u < 0.15 * rich) {
        // Low gable of sheet metal on a light frame, open at the sides.
        const c = of(['tinRed', 'tinBlue', 'tinRed', 'tinGreen'], pick(b.center.x, b.center.z, 9)), d0 = L * 0.3, d1 = L + 0.2, e0 = y + 2.3, e1 = y + 3.1;
        face(c, inn(d0, r(-0.03), e0), inn(d1, r(-0.03), e0), inn(d1, r(0.5), e1), inn(d0, r(0.5), e1));
        face(c, inn(d0, r(0.5), e1), inn(d1, r(0.5), e1), inn(d1, r(1.03), e0), inn(d0, r(1.03), e0));
        face('plaster', inn(d0, r(0.05), y), inn(d0, r(0.05), e0), inn(d0, r(0.5), e1), inn(d0, r(0.95), e0), inn(d0, r(0.95), y));
        for (const k of [0.04, 0.96]) face('dark', inn(L - 0.25, r(k), y), inn(L - 0.1, r(k), y), inn(L - 0.1, r(k), e0), inn(L - 0.25, r(k), e0));
      } else if (u < 0.33 * rich) {
        const w = Math.min(3, W * 0.8), l = Math.min(4, L * 0.35), h = 2.5, d = L * 0.35, o = (W - w) / 2, q = [[d, o], [d + l, o], [d + l, o + w], [d, o + w]];
        q.forEach((p, i) => { const n = q[(i + 1) % 4]; face('plaster', inn(...p, y), inn(...n, y), inn(...n, y + h), inn(...p, y + h)); });
        face('concrete', ...q.map(p => inn(...p, y + h)));
        if (u < 0.19 * rich) tank(inn(d + l / 2, W / 2, y + h), s);
      } else if (u < 0.37 * rich) tank(inn(L * 0.7, W / 2, y + 0.5), s);
    }
    function tank([x, y, z], s) {
      const g = new T.CylinderGeometry(0.6, 0.6, 1.9, 6, 1); g.rotateZ(Math.PI / 2);
      a.near(g, 'steel', { x, y: y + 0.65, z, turn: Math.atan2(s.dz, s.dx) * 180 / Math.PI });
    }

    // Rental blocks: a balcony along each upper floor of the longest free side.
    function balconies(b, list, shop) {
      const e = list.filter(s => s.l > 7 && s !== shop && free(s, 1.6)).sort((s, t) => t.l - s.l)[0];
      if (e) gallery(e, b.height, of(['rail', 'railBlue', 'rail', 'slabEdge'], pick(b.center.x, b.center.z, 11)), 1.1, 1);
    }
    function free(s, o) { return spots(s, 0.4, s.l - 0.4, o).every(p => !a.buildingAt(p) && offRoad(p)); }
    function gallery(e, height, colour, out, from) {
      const n = Math.max(1, Math.round(height / 3.4));
      for (let i = from; i < n; i++) { const y = i * height / n; board(colour, e, 0.3, e.l - 0.3, y - 0.2, y + 0.95, out); flat('slabEdge', e, 0.3, e.l - 0.3, 0, out, y - 0.05); }
    }

    // ---------- Schools: yellow walls, red roofs, open corridors towards the yard, a gate and the flag ----------
    function schools() {
      for (const s of campuses) {
        const ring = s.area.outer, blocks = own.filter(b => a.inside(b.center, ring) || (['school', 'kindergarten'].includes(b.kind) && toLine(b.center, [...ring, ring[0]]).d < 6)), big = blocks.filter(b => Math.abs(area(b.outer)) > 120);
        a.paint(ring, 'yard');
        for (const b of blocks) { special.add(b.id); a.restyle(b.id, { wall: 'school', roof: 'schoolRoof', shape: 'flat' }); }
        for (const b of big) {
          const list = edges(b.outer).filter(e => e.l > 14 && a.inside({ x: e.mx + e.nx * 6, z: e.mz + e.nz * 6 }, ring) && free(e, 2)).sort((x, y) => y.l - x.l).slice(0, 2);
          for (const e of list) gallery(e, b.height, 'rail', 1.8, 1);
        }
        // The gate stands in the side of the grounds nearest the given point, a little inside.
        const at = P(s.near), e = edges(ring).filter(o => o.l > 8).sort((x, y) => toLine(at, [x.p, x.q]).d - toLine(at, [y.p, y.q]).d)[0], g = toLine(at, [e.p, e.q]);
        const k = Math.min(e.l - 5, Math.max(5, Math.hypot(g.x - e.p.x, g.z - e.p.z))), spot = (d, y, o = -1.5) => { const [x, , z] = on(e, k + d, o, 0); return { x, y, z }; }, turn = Math.atan2(e.nx, -e.nz) * 180 / Math.PI;
        for (const d of [-3.4, 3.4]) a.near(new T.BoxGeometry(0.8, 5, 0.8), 'gate', { ...spot(d, 2.5), turn });
        a.near(new T.BoxGeometry(8.4, 0.5, 1.3), 'schoolRoof', { ...spot(0, 6.5), turn }); a.near(new T.BoxGeometry(7.6, 1.7, 0.5), 'gate', { ...spot(0, 5.4), turn });
        a.sign(s.text, { ...spot(0, 4.75, -1.1), turn, height: 1.35 });
        flagpole(yard(ring, blocks));
      }
    }
    // The clearest spot of a school yard.
    function yard(ring, blocks) {
      const xs = ring.map(p => p.x), zs = ring.map(p => p.z), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, h = Math.max(...zs) - z0, walls = [ring, ...blocks.map(b => b.outer)].map(r => [...r, r[0]]); let best = { d: -1, ...ring[0] };
      for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) { const p = { x: x0 + w * i / 10, z: z0 + h * j / 10 }; if (!a.inside(p, ring) || blocks.some(b => a.inside(p, b.outer))) continue; const d = Math.min(...walls.map(l => toLine(p, l).d)); if (d > best.d) best = { ...p, d }; }
      return best;
    }
    function star(r, y0 = 0) { const v = []; for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2, q = i % 2 ? r * 0.4 : r; v.push([Math.sin(t) * q, y0 + Math.cos(t) * q, 0]); } const pos = []; v.forEach((p, i) => pos.push(0, y0, 0, ...v[(i + 1) % 10], ...p)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
    function flagpole({ x, z }) {
      a.near(new T.BoxGeometry(2.4, 0.5, 2.4), 'stone', { x, y: 0.25, z }); a.near(new T.CylinderGeometry(0.07, 0.1, 9, 5, 1, true), 'steel', { x, y: 5, z });
      a.near(new T.PlaneGeometry(2.7, 1.8), 'flag', { x: x + 1.45, y: 8.4, z });
      for (const o of [-0.06, 0.06]) a.near(star(0.5), 'star', { x: x + 1.45, y: 8.4, z: z + o });
    }

    // ---------- Martyrs' memorial: a stone pillar with a gold star, looking over its three square ponds ----------
    function memorial() {
      const b = a.building(MEMORIAL)[0], park = a.areas(o => o.id === MEMORIAL_PARK)[0]; if (!b || !park) return;
      a.replace(MEMORIAL);
      const c = b.center, ponds = a.areas(o => o.kind === 'water' && a.dist(o.outer[0], c) < 45), e = edges(b.outer), H = b.height;
      const m = ponds.reduce((s, o) => ({ x: s.x + o.outer[0].x / ponds.length, z: s.z + o.outer[0].z / ponds.length }), { x: 0, z: 0 }), look = e.sort((p, q) => (q.nx * (m.x - c.x) + q.nz * (m.z - c.z)) - (p.nx * (m.x - c.x) + p.nz * (m.z - c.z)))[0], turn = Math.atan2(look.nx, -look.nz) * 180 / Math.PI, w = Math.min(...e.map(s => s.l));
      const square = k => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([u, v]) => ({ x: c.x + look.dx * u + look.nx * v, z: c.z + look.dz * u + look.nz * v }));
      a.paint(square(w * 0.95), 'path');
      for (const [k, y] of [[1, 0.25], [0.78, 0.75], [0.56, 1.25]]) a.near(new T.BoxGeometry(w * k, 0.5, w * k), k === 1 ? 'stoneDark' : 'stone', { x: c.x, y, z: c.z, turn });
      const pillar = new T.CylinderGeometry(0.62, 1.05, H - 3.3, 4, 1); pillar.rotateY(Math.PI / 4);
      a.far(pillar, 'stone', { x: c.x, y: 1.5 + (H - 3.3) / 2, z: c.z, turn });
      a.near(new T.BoxGeometry(2, 1.6, 2), 'stoneDark', { x: c.x, y: 2.3, z: c.z, turn });
      for (const t of [turn, turn + 180]) a.far(star(0.95), 'star', { x: c.x + Math.sin(t * Math.PI / 180) * 0.07, y: H - 0.95, z: c.z - Math.cos(t * Math.PI / 180) * 0.07, turn: t });
      a.sign('TỔ QUỐC GHI CÔNG', { x: c.x + look.nx * 1.15, y: 1.95, z: c.z + look.nz * 1.15, turn, height: 1 });
    }

    // ---------- Sân bóng Cửu Việt: netting posts, two goals and four lamps ----------
    function pitch() {
      const f = a.areas(o => o.id === PITCH)[0]; if (!f) return;
      const e = edges(f.outer);
      for (const s of e) { const n = Math.round(s.l / 9); for (let i = 0; i < n; i++) { const [x, , z] = on(s, s.l * i / n, -0.4, 0); a.near(new T.CylinderGeometry(0.07, 0.07, 6, 4, 1, true), 'net', { x, y: 3, z }); } for (const y of [0.9, 3.4, 5.9]) board('net', s, 0, s.l, y, y + 0.1, -0.4); }
      const ends = [...e].sort((x, y) => x.l - y.l).slice(0, 2);
      for (const s of ends) { const m = s.l / 2; for (const d of [-2.5, 2.4]) board('line', s, m + d, m + d + 0.12, 0, 2.1, -2); board('line', s, m - 2.5, m + 2.52, 2.1, 2.22, -2); }
      for (const s of e) { const [x, , z] = on(s, 1.5, -1, 0); a.far(new T.CylinderGeometry(0.1, 0.16, 11, 5, 1, true), 'mast', { x, y: 5.5, z }); a.far(new T.BoxGeometry(1.8, 0.7, 0.4), 'lamp', { x, y: 11, z, turn: Math.atan2(-s.nx, s.nz) * 180 / Math.PI }); }
      a.sign('SÂN BÓNG CỬU VIỆT', (([x, , z], s) => ({ x, y: 3.6, z, turn: Math.atan2(s.nx, -s.nz) * 180 / Math.PI, height: 1.4 }))(on(ends[0], ends[0].l / 2, -0.2, 0), ends[0]));
    }
  },
};
