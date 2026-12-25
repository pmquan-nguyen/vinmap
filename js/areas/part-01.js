// VinUniversity campus, TechnoPark Tower and the Trái Đất globe.
// Everything here lies square to the campus axis, so it is built in one local frame centred on the VinUni tower:
// x runs to the right as seen from the main gate, z towards the gate, y up. The outlines come from the map data.
const SX = 0.85450, SZ = 0.51946;                     // the campus axes in world space
const CAMPUS = { tower: 'w896414917', base: 'w896414915', porch: 'w896414898' };

export default {
  id: 'part-01',
  colors: {
    towerStone: ['#f7f5ef', '#ffd68c'], towerTrim: ['#ffffff', '#ffe6a3'], lantern: ['#f7f5ef', '#ffd272'], spire: ['#a8987a', '#e6ab4c'], spireRib: ['#ffffff', '#ffdf98'], porchStone: ['#f7f5ef', '#e6bd80'], porchLight: ['#dedad0', '#ffe2a0'],
    crown: ['#bfe0e6', '#2f7bff'], crownRail: ['#e4eef2', '#8fc4ff'], hall: ['#eceae8', '#c2bdcc'], hallTrim: ['#ffffff', '#ffffff'], hallGlass: ['#5b7482', '#46566c'], hallBright: ['#8fb3bf', '#a9c9c6'], hallRed: ['#a63a3c', '#7d2f38'], uplight: ['#eceae8', '#ffa64a'], hallFoot: '#6c7177',
    wave: ['#eeeae4', '#cfc6bd'], waveEdge: ['#ffffff', '#fff4df'], soffit: ['#c98a55', '#d98f4e'], ensGlass: ['#8fb7bd', '#ffdc9c'], ensFrame: ['#5d6a6e', '#6b5a44'], planter: ['#5f9a4c', '#4b7a40'], door: ['#b5622c', '#c9702f'], doorGlass: ['#e9cf9f', '#ffe0a0'], plaster: ['#fbf8f2', '#c9bda8'], glazed: ['#c4e0dd', '#ffe6b0'], rail: '#33373b',
    stone: ['#f7f5ef', '#7c8297'], shade: ['#dedad0', '#666b7d'], trim: ['#ffffff', '#8d93a8'], pane: ['#5f7c8d', '#ffe3a6'], dark: ['#48606f', '#ffd38a'],
    roof: '#c6cbd0', lawn: '#8db05e', bed: '#6f9a4b', path: '#dcb99b', ochre: '#cfa468', canopyGlass: ['#a8d5cf', '#5f93a0'], solar: '#2f4159', solarEdge: '#8fa3b5',
    bronze: ['#a8987a', '#b79a5e'], gold: ['#e0a520', '#ffcf5a'], pale: '#e7eaeb', cream: ['#f6ecd6', '#7f7f8a'],
    glassDeep: ['#54788f', '#2e4964'], glassLight: ['#a9cbd9', '#7fa6cf'], fin: ['#e4eef2', '#a9c6e6'], lobby: ['#bfe0e6', '#ffdfa0'], lit: ['#8fb4c6', '#d6eaff'],
    track: '#b9483c', lane: '#efe6dc', turfA: '#4f9a4c', turfB: '#5fac56', sandD: '#dcc59d', rose: '#d9b3a0', roseDark: '#c0937f', tile: '#efe4d3', tileLine: '#ad9f8d', slabLight: '#f3efe6',
    seat: '#c9ced2', globe: ['#d9a93a', '#ffd46a'], land: ['#a8741f', '#c98a2c'], ribbon: ['#f1f3f4', '#c5cede'], flower: '#cf4f5c',
  },
  views: [
    { name: 'overview', at: [105.9447, 20.9886], distance: 720, look: 20, tilt: 0.85, night: true },
    { name: 'tower', at: [105.94475, 20.9890], distance: 270, look: 31, tilt: 1.02, night: true },
    { name: 'wings', at: [105.9446, 20.98915], distance: 190, look: 75, tilt: 0.85 },
    { name: 'halls', at: [105.9455, 20.98925], distance: 190, look: 10, tilt: 0.95 },
    { name: 'technopark', at: [105.9421, 20.98885], distance: 560, look: 40, tilt: 1.22, night: true },
    { name: 'globe', at: [105.94145, 20.9877], distance: 70, look: 20, tilt: 1.1 },
    { name: 'sports', at: [105.9468, 20.98975], distance: 330, look: 30, tilt: 0.75 },
    { name: 'street-axis', at: [105.94428, 20.98815], street: true, look: 31, night: true },
    { name: 'street-techno', at: [105.94205, 20.98745], street: true, look: 345 },
    { name: 'street-hall', at: [105.94542, 20.98885], street: true, look: 40 },
  ],

  build(a) {
    const T = a.THREE, O = a.building(CAMPUS.tower)[0].center;
    const W = (x, z) => ({ x: O.x + x * SX - z * SZ, z: O.z + x * SZ + z * SX });
    const L = p => { const u = p.x - O.x, v = p.z - O.z; return { x: u * SX + v * SZ, z: v * SX - u * SZ }; };

    // ---- triangles, gathered by distance, colour and 300 m tile, and handed over at the end
    const sets = new Map();
    const tri = (kind, c, p, q, r) => {
      // Upward faces must be wound upwards, or their own shadow speckles them. Only undersides ('shade') look down.
      const ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); if (ny < -1e-6 && c !== 'shade' && c !== 'porchLight' && c !== 'soffit') [q, r] = [r, q];
      const w = [p, q, r].map(([x, y, z]) => { const g = W(x, z); return [g.x, y, g.z]; });
      const k = [kind, c, Math.floor((w[0][0] + w[1][0] + w[2][0]) / 900), Math.floor((w[0][2] + w[1][2] + w[2][2]) / 900)].join('|');
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(...w[0], ...w[1], ...w[2]);
    };
    const quad = (k, c, p, q, r, s) => { tri(k, c, p, q, r); tri(k, c, p, r, s); };
    // A box between two corners, without its floor.
    const box = (k, c, x0, x1, y0, y1, z0, z1, top = c) => {
      quad(k, c, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); quad(k, c, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
      quad(k, c, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); quad(k, c, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
      if (top) quad(k, top, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    };
    const flat = (k, c, x0, x1, z0, z1, y) => quad(k, c, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
    // A projecting ledge round a rectangle: face, top and the underside seen from the street.
    const ledge = (k, c, x0, x1, y0, y1, z0, z1, out) => { box(k, c, x0 - out, x1 + out, y0, y1, z0 - out, z1 + out); flat(k, 'shade', x0 - out, x1 + out, z0 - out, z1 + out, y0); };
    // A round body from a list of [radius, height].
    const turned = (k, c, cx, cz, prof, n = 14, cap = true) => {
      const at = (i, [r, y]) => [cx + Math.cos(i / n * 2 * Math.PI) * r, y, cz + Math.sin(i / n * 2 * Math.PI) * r];
      for (let i = 0; i < n; i++) {
        for (let j = 1; j < prof.length; j++) quad(k, c, at(i + 1, prof[j - 1]), at(i, prof[j - 1]), at(i, prof[j]), at(i + 1, prof[j]));
        if (cap) tri(k, c, at(i + 1, prof.at(-1)), at(i, prof.at(-1)), [cx, prof.at(-1)[1], cz]);
      }
    };
    const post = (k, c, x, z, r, y0, y1, n = 7) => turned(k, c, x, z, [[r, y0], [r * 0.86, y1]], n, false);
    const disc = (k, c, cx, cz, r, y, a0 = 0, a1 = 2 * Math.PI, n = 16) => { for (let i = 0; i < n; i++) { const p = t => [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]; tri(k, c, [cx, y, cz], p(a0 + (a1 - a0) * (i + 1) / n), p(a0 + (a1 - a0) * i / n)); } };
    const arcStep = (k, side, top, cx, cz, r0, r1, y0, y1, a0, a1, n) => {
      const p = (r, t, y) => [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r];
      for (let i = 0; i < n; i++) { const s = a0 + (a1 - a0) * i / n, e = a0 + (a1 - a0) * (i + 1) / n; quad(k, side, p(r0, s, y0), p(r0, e, y0), p(r0, e, y1), p(r0, s, y1)); quad(k, top, p(r0, s, y1), p(r0, e, y1), p(r1, e, y1), p(r1, s, y1)); }
    };

    // ---- walls: an outline in the local frame, cleaned of doubled points, with outward normals
    const outline = b => {
      let r = b.outer.map(L); r = r.filter((p, i) => Math.hypot(p.x - r[(i + 1) % r.length].x, p.z - r[(i + 1) % r.length].z) > 0.5);
      return r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length], s = r[(i + 1) % r.length]; return Math.abs((p.x - q.x) * (s.z - p.z) - (p.z - q.z) * (s.x - p.x)) > 0.4; });
    };
    const edges = ring => {
      let area = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; area += p.x * q.z - q.x * p.z; });
      const r = area > 0 ? [...ring].reverse() : ring;
      return r.map((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q.x - p.x, q.z - p.z), dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { p, l, dx, dz, nx: -dz, nz: dx }; });
    };
    const on = (e, d, o, y) => [e.p.x + e.dx * d + e.nx * o, y, e.p.z + e.dz * d + e.nz * o];
    const bays = l => Math.max(1, Math.round(l / 3.4));           // the spacing of the windows painted on the walls
    const open = (e, d) => { const [x, , z] = on(e, d, 1.4, 0); return !a.buildingAt(W(x, z)); };
    const board = (e, d) => e.l > 12 && Math.abs(d - e.l / 2) < 4.6;   // the middle of a long wall carries the building's name
    const slabOn = (k, c, e, d0, d1, o, y0, y1) => quad(k, c, on(e, d0, o, y0), on(e, d1, o, y0), on(e, d1, o, y1), on(e, d0, o, y1));
    // A flat strip that stands out from the wall, with its two edges.
    const rib = (k, c, e, d0, d1, o, y0, y1) => { slabOn(k, c, e, d0, d1, o, y0, y1); for (const d of [d0, d1]) quad(k, c, on(e, d, 0, y0), on(e, d, o, y0), on(e, d, o, y1), on(e, d, 0, y1)); };
    const arch = (e, m, w, y0, spring, o, c, k = 'near', n = 6) => {
      slabOn(k, c, e, m - w, m + w, o, y0, spring);
      for (let i = 0; i < n; i++) { const p = t => on(e, m - Math.cos(t) * w, o, spring + Math.sin(t) * w); tri(k, c, on(e, m, o, spring), p(Math.PI * (i + 1) / n), p(Math.PI * i / n)); }
    };
    const arched = (e, m, w, y0, spring) => { arch(e, m, w + 0.32, y0, spring, 0.14, 'trim'); arch(e, m, w, y0, spring, 0.26, 'pane'); };
    // The classical front of a wing: arches or doors at street level, flat pillars above, a cornice at the top.
    const dress = (b, { ground = 'arch', ribs = true, top = b.height, out = 0.9, skip = () => false, high = 0.9 } = {}) => {
      const ring = outline(b);
      for (const e of edges(ring)) {
        if (e.l < 2.2) continue;
        const n = bays(e.l), step = e.l / n;
        for (let i = 0; i < n; i++) {
          const m = (i + 0.5) * step; if (!open(e, m) || skip(on(e, m, 0, 0))) continue;
          if (ground === 'arch') arched(e, m, Math.min(1.05, step * 0.33), 0.5, 2.85);
          if (ground === 'door') { slabOn('near', 'trim', e, m - 1.3, m + 1.3, 0.14, 0.2, 3.9); slabOn('near', 'pane', e, m - 1.05, m + 1.05, 0.26, 0.2, 3.65); }
          if (ribs && b.height > 7) rib('near', 'trim', e, i * step - 0.35, i * step + 0.35, 0.28, board(e, i * step) ? 7.5 : 4.9, top - 0.3);
        }
        if (open(e, e.l / 2)) { // cornice, seen from everywhere
          slabOn('far', 'trim', e, -out, e.l + out, out, top - 0.15, top + high); quad('far', 'shade', on(e, -out, out, top - 0.15), on(e, e.l + out, out, top - 0.15), on(e, e.l, 0, top - 0.15), on(e, 0, 0, top - 0.15));
          quad('far', 'trim', on(e, -out, out, top + high), on(e, e.l + out, out, top + high), on(e, e.l, -0.4, top + high), on(e, 0, -0.4, top + high));
        }
      }
    };
    const one = id => a.building(id).find(b => b.id === id) || a.building(id)[0];

    // ---- plain restyling: white stone and pale roofs for the whole old campus
    const WHITE = ['w896414898', 'w896414915', 'w896414899', 'w896414900', 'w896414929', 'w896414902', 'w896414903', 'w896414904', 'w896414905', 'w896414906', 'w896414907', 'w896414908', 'w896414909', 'w896414910', 'w896414911',
      'w896414901', 'w896414922', 'w896414923', 'w896414924', 'w896414919', 'w896414920', 'w896414912', 'w896414913', 'w896414914', 'w896414926', 'w896414927', 'w896414928'].filter(i => a.building(i).length);
    a.restyle(WHITE, { wall: 'stone', roof: 'roof', shape: 'flat' });
    // Their real roofs, laid over the colour that marks each building's use; that colour stays as the band on the wall.
    const cover = (b, c) => { const r = outline(b), n = T.ShapeUtils.triangulateShape(r.map(p => new T.Vector2(p.x, p.z)), []); for (const t of n) tri('far', c, ...t.map(i => [r[i].x, b.height + 0.2, r[i].z])); };
    a.replace(['9a434d55-077b-455f-98b4-26ebe1a3f9d6', '4f0412bc-a51b-4639-8a63-5d18627064cf'].filter(i => a.building(i).length)); // false detections: part of the porch, and a house on the globe's traffic island
    a.replace(['w896414917', 'w896414918', 'w896414925', 'w896414921', 'w896414916', 'w1574132293'].filter(i => a.building(i).some(b => b.id === i)));

    // ================= Tòa I: the tower =================
    // Heights of the steps are read from photographs, scaled to the published 108 m.
    const F = 'far', N = 'near';
    let ST = 'stone', TR = 'trim';      // the upper tower and its turrets are lit in colour at night
    const tier = (x, z, y0, y1, out) => { a.walls([[-x, -z], [x, -z], [x, z], [-x, z]].map(([u, v]) => W(u, v)), y0, y1 - 1.4, 'towerStone', 'house'); ledge(F, 'towerTrim', -x, x, y1 - 1.4, y1, -z, z, out); };
    const base = one(CAMPUS.base), bx = [-25, 23.9], bz = [-23.8, 24.8];
    ledge(F, 'stone', bx[0], bx[1], 21, 22.4, bz[0], bz[1], 0.05); ledge(F, 'trim', bx[0], bx[1], 22.4, 24, bz[0], bz[1], 1.9);
    tier(18.5, 17, 24, 36, 1.1); tier(14, 12.6, 36, 46.5, 1); box(F, 'towerStone', -10, 10, 46.5, 50, -8.2, 8.4, 'roof');
    // Pillars between the windows on the lower steps.
    for (const [x0, x1, z0, z1, y0, y1] of [[...bx, ...bz, 4.9, 22.4], [-18.5, 18.5, -17, 17, 24, 34.6], [-14, 14, -12.6, 12.6, 36, 45]])
      for (const e of edges([{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }])) { const n = bays(e.l); for (let i = 0; i <= n; i++) { const d = i * e.l / n; if (y0 > 6 || open(e, Math.min(e.l - 0.5, Math.max(0.5, d)))) rib(N, y0 > 6 ? 'towerTrim' : 'trim', e, d - 0.4, d + 0.4, 0.3, y0, y1); } }
    // The formal roof garden round the foot of the second step.
    flat(F, 'path', bx[0] - 1.2, bx[1] + 1.2, bz[0] - 1.2, bz[1] + 1.2, 24.03);
    for (const s of [-1, 1]) {
      for (const [m, len, side] of [[24.6, 18.5, 1], [23.6, 17, 0], ]) {
        const lo = side ? 17.6 : 19.2, bed = (u0, u1, v0, v1) => side ? flat(N, 'lawn', u0, u1, Math.min(s * v0, s * v1), Math.max(s * v0, s * v1), 24.12) : flat(N, 'lawn', Math.min(s * v0, s * v1), Math.max(s * v0, s * v1), u0, u1, 24.12);
        for (const q of [-1, 1]) for (const [u0, u1] of [[5.5, 9.6], [10.4, 14.4]]) bed(Math.min(q * u0, q * u1), Math.max(q * u0, q * u1), lo + 0.4, m - 0.7);
        side ? disc(N, 'slabLight', 0, s * (lo - 0.4), 4.4, 24.14, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 2 * Math.PI, 10) : disc(N, 'slabLight', s * (lo - 0.6), 0, 3.8, 24.14, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : 1.5 * Math.PI, 10);
      }
      for (const q of [-1, 1]) flat(F, 'lawn', Math.min(s * 19.4, s * 23.2), Math.max(s * 19.4, s * 23.2), Math.min(q * 17.8, q * 23.4), Math.max(q * 17.8, q * 23.4), 24.1);
      box(F, 'bed', -13, 13, 36, 36.5, s > 0 ? 15 : -16.4, s > 0 ? 16.4 : -15); box(F, 'bed', s > 0 ? 16.6 : -17.9, s > 0 ? 17.9 : -16.6, 36, 36.5, -11, 11);
    }
    // A corner turret: a square shaft with a crown that steps in twice.
    const turret = (x, z, w, y0, y1, k = 1) => {
      if (y1 > y0) { box(F, ST, x - w, x + w, y0, y1, z - w, z + w); for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const e = { p: { x: x + dx * w + dz * w, z: z + dz * w - dx * w }, dx: -dz, dz: dx, nx: dx, nz: dz, l: 2 * w }; slabOn(N, 'pane', e, w - 1, w + 1, 0.15, y0 + 0.9, y1 - 0.8); } }
      ledge(F, TR, x - w, x + w, y1, y1 + 0.55 * k, z - w, z + w, 0.65);
      box(F, ST, x - w * 0.8, x + w * 0.8, y1 + 0.55 * k, y1 + 1.7 * k, z - w * 0.8, z + w * 0.8); box(F, TR, x - w * 0.95, x + w * 0.95, y1 + 1.7 * k, y1 + 2.1 * k, z - w * 0.42, z + w * 0.42); box(F, TR, x - w * 0.42, x + w * 0.42, y1 + 1.7 * k, y1 + 2.1 * k, z - w * 0.95, z + w * 0.95);
      box(F, ST, x - w * 0.5, x + w * 0.5, y1 + 2.1 * k, y1 + 3.6 * k, z - w * 0.5, z + w * 0.5); box(F, TR, x - w * 0.66, x + w * 0.66, y1 + 3.6 * k, y1 + 4.05 * k, z - w * 0.66, z + w * 0.66);
    };
    [ST, TR] = ['towerStone', 'towerTrim'];
    for (const s of [-1, 1]) for (const q of [-1, 1]) turret(s * 16.2, q * 14.7, 2.8, 36, 39.6, 0.9);
    // The square stage with one tall arched opening on each side.
    box(F, ST, -5.9, 5.9, 50, 61.6, -5.9, 5.9); ledge(F, TR, -5.9, 5.9, 61.2, 62, -5.9, 5.9, 0.6); ledge(F, TR, -5.9, 5.9, 62, 63.2, -5.9, 5.9, 1.3); ledge(F, TR, -6.2, 6.2, 50, 51.2, -6.2, 6.2, 0.4);
    for (const e of edges([{ x: -5.9, z: -5.9 }, { x: 5.9, z: -5.9 }, { x: 5.9, z: 5.9 }, { x: -5.9, z: 5.9 }])) {
      arch(e, 5.9, 2, 51.2, 57.4, 0.12, 'shade', F, 8); arch(e, 5.9, 1.55, 51.2, 57.4, 0.22, 'dark', F, 8);
      for (const d of [0.9, 10.9]) rib(N, TR, e, d - 0.7, d + 0.7, 0.3, 51.2, 61.2); for (const d of [2.9, 8.9]) slabOn(N, 'dark', e, d - 0.35, d + 0.35, 0.15, 52.4, 57.6);
      for (const y of [53.2, 55.3, 57.4]) slabOn(N, TR, e, 4.35, 7.45, 0.3, y - 0.07, y + 0.07); slabOn(N, TR, e, 5.83, 5.97, 0.3, 51.2, 58.9);
    }
    [ST, TR] = ['stone', 'trim'];
    // Round, stepped lantern with rings of columns, then the ribbed spire and the gilded sunburst.
    turned(F, 'lantern', 0, 0, [[4.9, 63.2], [4.9, 64.8], [3.3, 64.8], [3.3, 70.6], [4.7, 70.9], [4.7, 71.9], [2.7, 72], [2.7, 75.4], [3.7, 75.7], [3.7, 76.5], [2.4, 76.6], [2, 79], [1.6, 79.6], [2.9, 81.4], [1.3, 81.5]], 14);
    for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * 2 * Math.PI; post(N, 'towerTrim', Math.cos(t) * 4.2, Math.sin(t) * 4.2, 0.42, 64.8, 70.8, 6); post(N, 'towerTrim', Math.cos(t) * 3.25, Math.sin(t) * 3.25, 0.28, 72, 75.6, 5); const e = { p: { x: Math.cos(t - 0.13) * 3.4, z: Math.sin(t - 0.13) * 3.4 }, dx: -Math.sin(t), dz: Math.cos(t), nx: Math.cos(t), nz: Math.sin(t) }; slabOn(N, 'dark', { ...e, p: { x: Math.cos(t + 0.26) * 3.4, z: Math.sin(t + 0.26) * 3.4 } }, -0.35, 0.35, 0.05, 65.6, 69.6); }
    turned(F, 'spire', 0, 0, [[1.5, 81.4], [1.25, 90], [0.85, 101.4]], 8, false);
    for (let i = 0; i < 8; i++) { const t = i / 8 * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), g = 0.2; quad(N, 'spireRib', [c * 1.62 - s * g, 81.6, s * 1.62 + c * g], [c * 1.62 + s * g, 81.6, s * 1.62 - c * g], [c * 0.95 + s * g * 0.6, 101.4, s * 0.95 - c * g * 0.6], [c * 0.95 - s * g * 0.6, 101.4, s * 0.95 + c * g * 0.6]); }
    turned(F, 'towerTrim', 0, 0, [[0.9, 101.4], [1.75, 102.8], [1.75, 103.2]], 10);
    turned(F, 'gold', 0, 0, [[0.7, 103.2], [1.5, 104.2], [1.75, 105.3], [1.4, 106.5], [0.4, 107.3]], 9);
    for (let i = 0; i < 12; i++) { // rays, in two tilted rings
      const t = i / 12 * 2 * Math.PI, up = i % 2 ? 0.75 : -0.35, c = Math.cos(t), s = Math.sin(t), y = 105.2, tip = [c * 3, y + up * 3.6, s * 3], g = 0.55;
      tri(F, 'gold', [c * 1.4 - s * g, y + up - 0.3, s * 1.4 + c * g], [c * 1.4 + s * g, y + up - 0.3, s * 1.4 - c * g], tip); tri(F, 'gold', [c * 1.4, y + up + 0.7, s * 1.4], [c * 1.4 - s * g, y + up - 0.3, s * 1.4 + c * g], tip);
    }
    // Main porch: a flat roof on tall columns. The campus road runs under it, between the two rows.
    box(F, 'trim', -17.5, 16.3, 9.4, 11, 24.8, 48.4, 'roof'); flat(F, 'porchLight', -17.5, 16.3, 24.8, 48.4, 9.4); ledge(F, 'porchStone', -17.5, 16.3, 10.6, 11.2, 24.8, 48.4, 0.6); flat(F, 'roof', -16.4, 15.2, 25, 47.4, 11.24);
    for (const x of [-15.6, -12.4, -6, 4.8, 11.2, 14.4]) { box(F, 'ochre', x - 1, x + 1, 0, 1.2, 45.6, 47.6); post(F, 'porchStone', x, 46.6, 0.78, 1.2, 9.4, 10); box(N, 'porchStone', x - 1, x + 1, 8.8, 9.4, 45.6, 47.6); }
    for (const x of [-15.6, -6, 4.8, 14.4]) post(F, 'porchStone', x, 35.6, 0.78, 0, 9.4, 8);
    for (const x of [-10.5, -5.5, -0.5, 4.5, 9.5]) { quad(N, 'pane', [x - 2, 0.2, 31.8], [x + 2, 0.2, 31.8], [x + 2, 5, 31.8], [x - 2, 5, 31.8]); }

    // ================= Wings C, D, E, F and the open galleries between them =================
    const body = (x0, x1) => { // rows of white slats over the roof, a garden, and the plain part
      for (let i = 0; i < 9; i++) for (const z of [-7.5, 5]) box(N, 'trim', x0 + 2 + i * 1.5, x0 + 2.5 + i * 1.5, 19.6, 19.9, z - 3, z + 3); };
    for (const id of ['w896414902', 'w896414907']) dress(one(id), { ground: 'door', top: 17 });
    for (const id of ['w896414903', 'w896414904', 'w896414905', 'w896414906', 'w896414908', 'w896414909', 'w896414910', 'w896414911', 'w896414912', 'w896414926']) {
      const b = one(id); if (!b) continue;
      const r = outline(b), xs = r.map(p => p.x), zs = r.map(p => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), w = Math.min(x1 - x0, z1 - z0) / 2;
      turret((x0 + x1) / 2, (z0 + z1) / 2, w, b.height + 1.05, b.height + 1.05); dress(b, { ground: 'arch', ribs: false, out: 0.7 });
    }
    body(-75, -60);
    flat(F, 'lawn', -60, -47, -11.5, 9.3, 17.4); flat(N, 'path', -57, -50, -2.2, 0.4, 17.52); flat(N, 'path', -54.8, -52.6, -11.5, 9.3, 17.52);
    flat(F, 'lawn', 47, 63, -13, 8, 17.4); disc(N, 'path', 55, -2.5, 3, 17.52, 0, 6.2832, 12); disc(N, 'bed', 55, -2.5, 1.5, 17.62, 0, 6.2832, 10); flat(N, 'path', 54, 56, -13, 8, 17.5); flat(N, 'path', 47, 63, -3.4, -1.6, 17.51);
    // Galleries: dark openings behind white posts, three floors high.
    const gallery = id => { const b = one(id); if (!b) return; for (const e of edges(outline(b))) { if (e.l < 4) continue; const n = Math.max(1, Math.round(e.l / 3)), s = e.l / n; for (let i = 0; i < n; i++) { const m = (i + 0.5) * s; if (!open(e, m)) continue; for (let y = 0; y + 4 < b.height; y += 4.2) { slabOn(N, 'shade', e, m - s / 2, m + s / 2, 0.1, y + 0.2, y + 4); slabOn(N, 'dark', e, m - s / 2 + 0.4, m + s / 2 - 0.4, 0.2, y + 1.1, y + 3.6); } } } dress(b, { ground: '', ribs: false, out: 0.5, high: 0.8 }); };
    for (const id of ['w896414919', 'w896414920', 'w896414914', 'w896414913', 'w896414927', 'w896414928']) gallery(id);
    // End blocks D and F: arches at street level, higher pavilions with flat, wide roofs at the outer corners.
    dress(one('w896414901'), { top: 13 }); dress(one('w896414922'), { top: 13 });
    for (const id of ['w896414923', 'w896414924']) dress(one(id), { top: 17, out: 1.3, high: 0.6 });
    for (const [z0, z1] of [[18.7, 29.5], [60.4, 69.8]]) { // D mirrors F
      a.walls([[-117.1, z0], [-105.5, z0], [-105.5, z1], [-117.1, z1]].map(([u, v]) => W(u, v)), 13, 17, 'stone', 'house'); ledge(F, 'trim', -117.1, -105.5, 16.8, 17.6, z0, z1, 1.3); flat(F, 'roof', -116.8, -105.8, z0 + 0.3, z1 - 0.3, 17.65);
    }
    for (const s of [-1, 1]) { const x = s < 0 ? -99.5 : 95.5; flat(F, 'lawn', x - 5, x + 5, 31, 51, 13.4); disc(F, 'path', x, 41, 4.8, 13.5, 0, 6.2832, 16); disc(N, 'bed', x, 41, 3.5, 13.6, 0, 6.2832, 16); disc(N, 'slabLight', x, 41, 0.9, 13.7, 0, 6.2832, 8); }

    // ================= Library A, laboratories G and H =================
    dress(one('w896414899'), { ribs: false, top: 9, high: 0.6 });
    for (const e of edges(outline(one('w896414899')))) { const n = bays(e.l), s = e.l / n; for (let i = 0; i < n; i++) if (open(e, (i + 0.5) * s) && !board(e, (i + 0.5) * s)) arched(e, (i + 0.5) * s, 0.95, 5.3, 7); }
    for (const [x0, x1, z0, z1] of [[-36, -26, -61, -26], [25, 36, -61, -26], [-12.4, 11, -61.5, -44]]) flat(F, 'lawn', x0, x1, z0, z1, 9.4);
    for (const [x, z] of [[-31, -34], [-31, -52], [30.5, -34], [30.5, -52], [0, -53]]) { disc(N, 'path', x, z, 3.6, 9.52, 0, 6.2832, 12); disc(N, 'bed', x, z, 2.2, 9.62, 0, 6.2832, 10); }
    for (const x of [-31, 30.5]) flat(N, 'path', x - 0.9, x + 0.9, -61, -26, 9.5); flat(N, 'path', -12, 11, -53.9, -52.1, 9.5);
    a.paint([[-13.6, -42], [12, -42], [12, -24], [-13.6, -24]].map(([u, v]) => W(u, v)), 'roseDark'); a.paint([[-8, -38], [6.4, -38], [6.4, -28], [-8, -28]].map(([u, v]) => W(u, v)), 'lawn', { over: true, holes: [[[-3, -35], [1.4, -35], [1.4, -31], [-3, -31]].map(([u, v]) => W(u, v))] }); a.paint([[-3, -35], [1.4, -35], [1.4, -31], [-3, -31]].map(([u, v]) => W(u, v)), 'water', { over: true });
    // Two glazed walkways cross the roof from the tower to the laboratories.
    for (const x of [-18.5, 17]) { box(F, 'canopyGlass', x - 1.8, x + 1.8, 9.1, 12.4, -63, -24.6); for (let z = -62; z < -25; z += 4) box(N, 'trim', x - 1.95, x + 1.95, 9.1, 12.55, z, z + 0.3); }
    dress(one('w896414900'), { ground: 'door', top: 13 });
    for (const s of [-13.8, 11.2]) for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) flat(N, 'solarEdge', s - 7.2 + i * 2.45, s - 7.05 + i * 2.45, -107.6 + j * 2.5, -105.1 + j * 2.5, 13.78);
    // Hall H: tall arches above plain doors, and a very shallow pale roof.
    { const b = one('w896414929'), x0 = -88, x1 = -31.4, z0 = -119.2, z1 = -80.8, y = 9.9, m = (z0 + z1) / 2;
      dress(b, { ground: 'door', ribs: true, top: 9 });
      for (const e of edges(outline(b))) { const n = bays(e.l), s = e.l / n; for (let i = 0; i < n; i++) if (open(e, (i + 0.5) * s) && !board(e, (i + 0.5) * s)) arched(e, (i + 0.5) * s, 1, 5.3, 7.3); }
      quad(F, 'pale', [x0, y, z1], [x1, y, z1], [x1, y + 1.5, m], [x0, y + 1.5, m]); quad(F, 'pale', [x1, y, z0], [x0, y, z0], [x0, y + 1.5, m], [x1, y + 1.5, m]); for (const x of [x0, x1]) tri(F, 'trim', [x, y, z0], [x, y, z1], [x, y + 1.5, m]); }
    // The plant buildings behind H keep low, pale boxes; the larger one carries a row of cooling fans.
    a.restyle(['w1224041000', 'w1224041001'].filter(i => a.building(i).length), { wall: 'stone', roof: 'roof', shape: 'flat' });
    if (one('w1224041001')) for (let i = 0; i < 6; i++) for (const z of [-157, -152.5]) { const x = -81 + i * 3.4; box(N, 'solarEdge', x - 1.4, x + 1.4, 11, 12.8, z - 1.9, z + 1.9); disc(N, 'dark', x, z, 1.1, 12.9, 0, 6.2832, 8); }
    // Solar roofs over the car park, where the aerial photographs show them.
    const shed = a.buildings(b => { const p = L(b.center); return p.x > -141 && p.x < -134 && p.z > -89 && p.z < -17 && b.height < 14; }).map(b => b.id);
    if (shed.length) a.replace(shed);
    // They stand 4.7 m up, clear of the lanes; the posts stand between the lanes.
    const rows = [-81.2, -69.6, -56.8, -42, -29.7].flatMap(z => [[-130.6, -122.8, z - 3.7, z + 3.7], [-121, -113.2, z - 3.7, z + 3.7]]);
    for (const [x0, x1, z0, z1] of [[-140.4, -135, -88, -64], [-140.4, -135, -50, -18], ...rows]) {
      quad(F, 'solar', [x0, 4.8, z1], [x1, 4.8, z1], [x1, 5.4, z0], [x0, 5.4, z0]); quad(F, 'solarEdge', [x0, 4.6, z1], [x1, 4.6, z1], [x1, 4.8, z1], [x0, 4.8, z1]);
      for (const x of [x0 + 0.7, x1 - 0.9]) post(N, 'seat', x, (z0 + z1) / 2, 0.14, 0, 5.05, 5); for (let k = 1; k < 4; k++) { const x = x0 + (x1 - x0) * k / 4; quad(N, 'solarEdge', [x - 0.06, 4.88, z1], [x + 0.06, 4.88, z1], [x + 0.06, 5.48, z0], [x - 0.06, 5.48, z0]); }
    }

    // ================= Tòa B: the auditorium =================
    { a.replace('w896414930');
      const x0 = 26.3, x1 = 92.8, z0 = -117.2, z1 = -68, ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([u, v]) => W(u, v)); a.walls(ring, 1.5, 12.4, 'stone', 'house');
      ledge(F, 'ochre', x0, x1, 0, 1.5, z0, z1, 0.3); ledge(F, 'trim', x0, x1, 12.2, 13.8, z0, z1, 1.1); flat(F, 'roof', x0, x1, z0, z1, 13.86);
      // Barrel roof with a broad arched gable at each end.
      const cz = -93.5, R = 19, H = 9, n = 14, at = (i, k = 1, up = 0) => { const t = Math.PI * i / n; return [13.86 + Math.sin(t) * H * k + up, cz + Math.cos(t) * R * k]; };
      for (let i = 0; i < n; i++) {
        const [y, z] = at(i), [y2, z2] = at(i + 1); quad(F, 'pale', [x0 + 3, y, z], [x1 - 3, y, z], [x1 - 3, y2, z2], [x0 + 3, y2, z2]);
        for (const [x, s] of [[x0 + 1.4, 1], [x1 - 1.4, -1]]) { const [oy, oz] = at(i, 1.07), [oy2, oz2] = at(i + 1, 1.07); tri(F, 'stone', [x + s, 13.86, cz], [x + s, y, z], [x + s, y2, z2]); quad(F, 'trim', [x, y - 0.8, z], [x, oy, oz], [x, oy2, oz2], [x, y2 - 0.8, z2]); quad(F, 'trim', [x, oy, oz], [x + s * 1.8, oy, oz], [x + s * 1.8, oy2, oz2], [x, oy2, oz2]); }
      }
      for (let i = 1; i < 8; i++) { const x = x0 + 3 + i * 7.6; for (let k = 0; k < n; k++) { const [y, z] = at(k, 1, 0.08), [y2, z2] = at(k + 1, 1, 0.08); quad(N, 'roof', [x, y, z], [x + 0.25, y, z], [x + 0.25, y2, z2], [x, y2, z2]); } }
      // Columns in front of both ends, pillars along the back.
      for (const x of [x0 - 1.3, x1 + 1.3]) { for (let i = 0; i < 8; i++) { const z = cz - 12.6 + i * 3.6; box(N, 'ochre', x - 0.8, x + 0.8, 0, 1.6, z - 0.8, z + 0.8); post(N, 'trim', x, z, 0.62, 1.6, 11.2, 8); } box(F, 'trim', x - 1.1, x + 1.1, 11.2, 12.4, cz - 14, cz + 14); }
      for (let i = 0; i <= 14; i++) box(N, 'trim', x0 + 1 + i * 4.6 - 0.5, x0 + 1 + i * 4.6 + 0.5, 1.5, 12.2, z0 - 0.4, z0);
      // Entrance block to the south-west: a temple front between two turrets.
      const f0 = 40.8, f1 = 75.8, f = -52.3; box(F, 'stone', f0, f1, 0, 11.6, -68, f - 7, 'roof'); ledge(F, 'ochre', f0, f1, 0, 1.5, -67, f - 7, 0.25);
      for (const s of [-1, 1]) { const x = s < 0 ? f0 + 3.3 : f1 - 3.3; box(F, 'stone', x - 3.3, x + 3.3, 0, 13.2, f - 7.2, f); box(F, 'ochre', x - 3.55, x + 3.55, 0, 1.6, f - 7, f + 0.25); turret(x, f - 3.6, 3.3, 13.2, 13.2, 0.95);
        const e = { p: { x: x - 3.3, z: f }, dx: 1, dz: 0, nx: 0, nz: 1 }; slabOn(N, 'trim', e, 1.7, 4.9, 0.2, 2.4, 8.6); slabOn(N, 'dark', e, 2.2, 4.4, 0.3, 2.4, 8); post(N, 'trim', x, f + 0.9, 0.42, 1.4, 4, 7); box(N, 'ochre', x - 0.7, x + 0.7, 0, 1.5, f + 0.3, f + 1.6); }
      const p0 = f0 + 6.6, p1 = f1 - 6.6, w = p1 - p0, mid = (p0 + p1) / 2; box(F, 'ochre', p0, p1, 0, 1.3, f - 7, f + 1);
      for (let i = 0; i < 6; i++) { const x = p0 + 1.5 + i * (w - 3) / 5; box(N, 'ochre', x - 0.95, x + 0.95, 1.3, 2.1, f - 1.2, f + 0.7); post(F, 'stone', x, f - 0.25, 0.72, 2, 10.4, 9); box(N, 'gold', x - 0.85, x + 0.85, 9.7, 10.4, f - 1.1, f + 0.6); }
      box(F, 'trim', p0, p1, 10.4, 12, f - 8, f + 0.8); flat(F, 'shade', p0, p1, f - 8, f + 0.8, 10.4);
      tri(F, 'stone', [p0, 12, f + 0.6], [p1, 12, f + 0.6], [mid, 16.2, f + 0.6]); for (const s of [-1, 1]) { const x = s < 0 ? p0 - 0.5 : p1 + 0.5; quad(F, 'pale', [x, 12, f + 1.3], [mid, 16.7, f + 1.3], [mid, 16.7, -72], [x, 12, -72]); quad(F, 'trim', [x, 11.7, f + 1.3], [mid, 16.1, f + 1.3], [mid, 16.8, f + 1.3], [x, 12.4, f + 1.3]); }
      for (let i = 0; i < 5; i++) { const x = p0 + 1.5 + (i + 0.5) * (w - 3) / 5; quad(N, 'pane', [x - 1.2, 1.4, f - 6.9], [x + 1.2, 1.4, f - 6.9], [x + 1.2, 6.4, f - 6.9], [x - 1.2, 6.4, f - 6.9]); }
    }

    // ================= Sports hall K, dormitory J, grandstand and track =================
    { a.restyle('w881048981', { wall: 'stone', roof: 'pale', shape: 'flat' }); const b = one('w881048981'); cover(b, 'pale'); dress(b, { ground: 'door', ribs: false, high: 1.2, out: 1 });
      for (let i = 0; i < 9; i++) post(N, 'trim', 187.6 + i * 3.62, -166.6, 0.5, 0, 7, 8); box(F, 'trim', 186.4, 217.8, 7, 8.2, -167.8, -165.6); }
    { const wings = ['w1082884764', 'w1082884765', 'w1082884768', 'w1082884767', 'w1082884766'].filter(i => a.building(i).length); a.restyle(wings, { wall: 'cream', roof: 'pale' });
      for (const b of a.buildings(b => b.whole === 'w1082884766' || wings.includes(b.id))) { const r = outline(b); cover(b, 'pale'); if (r.length < 12) dress(b, { ribs: b.height > 12, high: 0.7 }); }
      for (const x of [289, 353.5]) { flat(F, 'lawn', x, x + 10.5, -228, -196, 14.6); flat(N, 'path', x + 4.4, x + 6.2, -228, -196, 14.7); disc(N, 'path', x + 5.3, -212, 3.2, 14.72, 0, 6.2832, 12); }
      const c = one('w1082884767') || a.building('w1082884766').find(b => b.name === 'Tòa J'); const p = c ? L(c.center) : { x: 324, z: -186 }; turned(F, 'trim', p.x, p.z, [[7.4, 10.7], [8.1, 10.9], [8.1, 11.7], [6.4, 11.8], [6.2, 12.9], [0.6, 13.6]], 18);
      for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI; post(N, 'trim', p.x + Math.cos(t) * 7.6, p.z + Math.sin(t) * 7.6, 0.34, 4.4, 10.8, 6); } }
    { a.replace('w854837615'); const rows = 9, top = 7.6; // seats climb away from the track
      for (let i = 0; i < rows; i++) { const x = 97 + i * 2.15, k = i / (rows - 1), z0 = -237 + k * k * 14, z1 = -176 - k * k * 9, y = 0.9 + i * (top - 0.9) / rows; box(F, i % 3 === 2 ? 'stone' : 'seat', x, x + 2.2, 0, y, z0, z1); }
      for (const z of [-226, -216.5, -207, -197.5, -188]) for (let i = 0; i < rows - 1; i++) { const x = 97 + i * 2.15, y = 0.9 + i * (top - 0.9) / rows; box(N, 'trim', x, x + 2.15, y, y + 0.35, z - 0.7, z + 0.7); }
      box(N, 'stone', 116.3, 116.9, 0, top + 1.1, -222, -186); }
    { const field = a.areas(x => x.id === 'w854837614')[0], run = a.areas(x => x.id === 'r11716819')[0];
      if (field && run) {
        const oval = run.holes[0].map(L), c = { x: 59.9, z: -204.8 }, W2 = r => r.map(p => W(p.x, p.z)), size = d => oval.map(p => { const l = Math.hypot(p.x - c.x, p.z - c.z); return { x: c.x + (p.x - c.x) * (l + d) / l, z: c.z + (p.z - c.z) * (l + d) / l }; });
        a.paint(run.outer, 'track', { holes: [run.holes[0]] }); a.paint(W2(oval.filter(p => p.z > -170.5)), 'sandD'); a.paint(W2(oval.filter(p => p.z < -238.5)), 'track');
        for (const d of [0, 2.4, 4.8, 7.2]) a.paint(W2(size(d + 0.35)), 'lane', { over: true, holes: [W2(size(d))] });
        for (let i = 0; i < 12; i++) a.paint([[35.2, -240.2 + i * 5.9], [84.6, -240.2 + i * 5.9], [84.6, -234.3 + i * 5.9], [35.2, -234.3 + i * 5.9]].map(([u, v]) => W(u, v)), i % 2 ? 'turfA' : 'turfB');
        const bar = (x0, x1, z0, z1) => a.paint([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([u, v]) => W(u, v)), 'mark', { over: true });
        for (const z of [-238.4, -204.9, -171.4]) bar(37, 82.8, z, z + 0.3); for (const x of [37, 82.5]) bar(x, x + 0.3, -238.4, -171.1);
        for (const [z, s] of [[-238.4, 1], [-171.2, -1]]) { const q = z + s * 11; bar(46, 74, Math.min(q, q + 0.3), Math.max(q, q + 0.3)); for (const x of [46, 73.7]) bar(x, x + 0.3, Math.min(z, q), Math.max(z, q)); }
        const circle = r => Array.from({ length: 20 }, (_, i) => W(c.x + Math.cos(i * Math.PI / 10) * r, c.z + Math.sin(i * Math.PI / 10) * r)); a.paint(circle(6), 'mark', { over: true, holes: [circle(5.7)] });
      } }
    // Open-air stage: a round paved floor, with stone and grass steps on its north and east sides.
    { const c = [129.6, -55.6], ring = (r, n = 28) => Array.from({ length: n }, (_, i) => W(c[0] + Math.cos(i / n * 6.2832) * r, c[1] + Math.sin(i / n * 6.2832) * r));
      a.paint(ring(16.5), 'slabLight'); a.paint(ring(12), 'tileLine', { over: true, holes: [ring(10.8)] }); a.paint(ring(6), 'tileLine', { over: true, holes: [ring(5)] }); a.paint(ring(2, 14), 'rose', { over: true });
      for (let i = 0; i < 5; i++) { arcStep(F, 'stone', 'stone', ...c, 15 + i * 1.75, 15.9 + i * 1.75, i * 0.42, (i + 1) * 0.42, -2.75, 0.75, 20); arcStep(N, 'stone', 'lawn', ...c, 15.9 + i * 1.75, 16.8 + i * 1.75, i * 0.42, (i + 1) * 0.42 + 0.01, -2.75, 0.75, 20); }
      const rim = (t, r, y) => [c[0] + Math.cos(t) * r, y, c[1] + Math.sin(t) * r]; for (let i = 0; i < 20; i++) quad(F, 'lawn', rim(-2.75 + i * 0.175, 25.2, 0), rim(-2.575 + i * 0.175, 25.2, 0), rim(-2.575 + i * 0.175, 23.8, 2.1), rim(-2.75 + i * 0.175, 23.8, 2.1));
      for (const t of [-2.75, 0.75]) for (let i = 0; i < 5; i++) quad(F, 'stone', rim(t, 15 + i * 1.75, 0), rim(t, 16.8 + i * 1.75, 0), rim(t, 16.8 + i * 1.75, (i + 1) * 0.42), rim(t, 15 + i * 1.75, (i + 1) * 0.42)); }

    // ================= The forecourt =================
    const rect = (x0, x1, z0, z1, c, o) => a.paint([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([u, v]) => W(u, v)), c, o);
    rect(-20, 18, 48.5, 73, 'rose'); for (let i = 0; i < 9; i++) rect(-20, 18, 49.5 + i * 2.7, 50.2 + i * 2.7, 'roseDark', { over: true });
    rect(-26, 23, 76, 124, 'tile');
    for (let i = 0; i <= 6; i++) { rect(-26 + i * 8, -25.2 + i * 8, 76, 124, 'tileLine', { over: true }); rect(-26, 22.8, 76 + i * 7.87, 76.8 + i * 7.87, 'tileLine', { over: true }); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = -21.6 + i * 8, z = 80.3 + j * 7.87, d = (r, k) => [[x - r, z], [x, z - r * k], [x + r, z], [x, z + r * k]].map(([u, v]) => W(u, v)); a.paint(d(3.1, 0.98), 'tileLine', { over: true, holes: [d(2.3, 0.98)] }); }
    // Long pale slabs, staggered, on the lawns in front of wings C and E.
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const x = s < 0 ? -84 + i * 3 : 38.5 + i * 2.9, k = [0, 5, 2, 7][i % 4]; rect(x, x + 1.1, 27, 46 - k, 'slabLight', { over: true }); }

    const label = (text, x, z, y, face, h) => { const p = W(x, z), d = { front: 211.3, back: 31.3, left: 301.3, right: 121.3 }[face]; a.sign(text, { ...p, y, turn: d, height: h }); };

    // ================= New buildings M, P, Q, R, S, T, U =================
    // Position and floors are approximate, so far only Q and S have been photographed; the others keep the campus colours.
    const fresh = a.buildings(b => /^vinuni-phase2-[^QS]/.test(b.id || '')).map(b => b.id); if (fresh.length) a.restyle([...new Set(fresh)], { wall: 'cream', roof: 'pale' });

    // ================= Laboratories Q and S beside the roundabout =================
    // After the owner's photographs: white uprights, a line of light at every floor and an open frame round the roof terrace.
    // Which letter belongs to which block follows the campus map; sizes are counted from the window bays.
    const laboratory = (id, dressing) => {
      const b = one(id); if (!b) return; a.replace(id);
      const r = outline(b), xs = r.map(p => p.x), zs = r.map(p => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), foot = 4.8, floor = 4.2, roof = foot + 5 * floor, top = roof + 4.2;
      const rect = o => [{ x: x0 + o, z: z0 + o }, { x: x1 - o, z: z0 + o }, { x: x1 - o, z: z1 - o }, { x: x0 + o, z: z1 - o }];
      box(F, 'hallFoot', x0 + 1.6, x1 - 1.6, 0, foot, z0 + 1.6, z1 - 1.6, null); box(F, 'hallGlass', x0 + 0.5, x1 - 0.5, foot, roof, z0 + 0.5, z1 - 0.5, null); flat(F, 'shade', x0, x1, z0, z1, foot);
      flat(F, 'slabLight', x0, x1, z0, z1, roof + 0.1); box(F, 'hall', x0 + 6.5, x1 - 6.5, roof, roof + 3.2, z0 + 6.5, z1 - 6.5, 'lab');
      for (const e of edges(rect(0))) {
        const side = e.nz < -0.5 ? 'north' : e.nx < -0.5 ? 'west' : '', n = Math.round(e.l / 4.4), s = e.l / n, special = dressing[side] || (() => null);
        for (let f = 0; f <= 5; f++) for (let i = 0, from = 0; i <= n; i++) { // floor lines stop where the wall opens
          const gap = i === n || (f > 0 && f < 5 && special(i, n)); if (gap) { if (i > from) slabOn(F, 'hallTrim', e, from * s, i * s, 0.12, foot + f * floor - 0.3, foot + f * floor + 0.3); from = i + 1; }
        }
        for (let i = 0; i < n; i++) {
          const kind = special(i, n), y0 = kind ? foot + 4 * floor : foot;
          for (const k of [0, 0.5]) { slabOn(F, 'hall', e, (i + k) * s, (i + k) * s + s * 0.27, 0, y0, roof); quad(N, 'hall', on(e, (i + k + 0.27) * s, 0, y0), on(e, (i + k + 0.27) * s, -0.5, y0), on(e, (i + k + 0.27) * s, -0.5, roof), on(e, (i + k + 0.27) * s, 0, roof)); }
          for (let f = kind ? 4 : 0; f < 5; f++) if (f === 0 || f === 4 || (i * 3 + f) % 5 === 0) for (const k of [0, 0.5]) slabOn(N, 'uplight', e, (i + k + 0.05) * s, (i + k + 0.22) * s, 0.06, foot + f * floor + 0.3, foot + f * floor + 1.3);
          if (kind === 'red') { slabOn(F, 'hallRed', e, i * s, (i + 1) * s, -0.1, foot, y0); for (let k = 0; k < 6; k++) slabOn(N, 'hall', e, (i + k / 6) * s, (i + k / 6) * s + 0.09, 0, foot, y0); for (let f = 1; f < 4; f++) slabOn(N, 'dark', e, i * s, (i + 1) * s, 0, foot + f * floor - 0.12, foot + f * floor + 0.12); }
          if (kind === 'glass') { slabOn(F, 'hallBright', e, i * s, (i + 1) * s, -0.2, 0.3, y0); for (const k of [0, 0.5]) slabOn(N, 'hallTrim', e, (i + k) * s, (i + k) * s + 0.12, -0.1, 0.3, y0); for (let f = 0; f < 9; f++) slabOn(N, 'hallGlass', e, i * s, (i + 1) * s, -0.15, 1.9 + f * 2.1, 2.05 + f * 2.1); }
        }
        // The open frame round the roof terrace.
        slabOn(F, 'hallTrim', e, 0, e.l, 0, top - 0.7, top); quad(F, 'hall', on(e, 0, 0, top), on(e, e.l, 0, top), on(e, e.l, -0.9, top), on(e, 0, -0.9, top)); slabOn(F, 'hall', e, 0, e.l, -0.9, top - 0.7, top); slabOn(F, 'hall', e, 0, e.l, 0, roof, roof + 1);
        for (let i = 0; i <= n; i++) { const d = Math.min(e.l - 0.6, i * s); slabOn(F, 'hall', e, d, d + 0.6, 0, roof + 1, top - 0.7); quad(N, 'hall', on(e, d, 0, roof), on(e, d, -0.9, roof), on(e, d, -0.9, top - 0.7), on(e, d, 0, top - 0.7)); quad(N, 'hall', on(e, d + 0.6, 0, roof), on(e, d + 0.6, -0.9, roof), on(e, d + 0.6, -0.9, top - 0.7), on(e, d + 0.6, 0, top - 0.7)); }
        if (side) { const q = on(e, e.l * (side === 'north' ? 0.3 : 0.12), 0.35, 0); label(b.name, q[0], q[2], foot + floor - 0.95, side === 'north' ? 'back' : 'left', 2); }
      }
    };
    const recess = (i, n) => i >= n - 5 && i < n - 3 ? 'glass' : null;       // counted from the east, so near the west end
    laboratory('vinuni-phase2-Q', { north: recess, west: (i, n) => { const m = Math.abs(i + 0.5 - n / 2); return m < 3.1 ? 'glass' : m < 5.1 ? 'red' : null; } });
    laboratory('vinuni-phase2-S', { north: recess });
    // A satellite detection at this corner that the photographs show to be open lawn.
    { const hut = a.buildings(b => { const p = L(b.center); return Math.abs(p.x + 142) < 6 && Math.abs(p.z + 265) < 8 && !b.fronts; }).map(b => b.id); if (hut.length) a.replace(hut); }

    // ================= Ensora Bistro & Café, at the corner of Đại Dương =================
    // After the owner's photographs. Its front looks at the road (towards -x); z runs along the front from left to right.
    if (a.building('ensora-building').length) {
      a.replace('ensora-building');
      const X = -159.5, back = -143, Z0 = 162, Z1 = 186, WAVE = [[-0.6, 6.4], [0, 9], [1.6, 11.6], [4, 12.9], [6.4, 12.4], [9, 10.6], [12, 9.3], [15.5, 8.9], [19, 9.3], [22, 9.7], [24.4, 9.3], [25.6, 8.4]];
      const wave = u => { let i = 1; while (i < WAVE.length - 1 && WAVE[i][0] < u) i++; const [a0, b0] = WAVE[i - 1], [a1, b1] = WAVE[i], t = Math.min(1, Math.max(0, (u - a0) / (a1 - a0))), m = k => k <= 0 || k >= WAVE.length - 1 ? 0 : (WAVE[k + 1][1] - WAVE[k - 1][1]) / (WAVE[k + 1][0] - WAVE[k - 1][0]), h = a1 - a0; return (2 * t ** 3 - 3 * t * t + 1) * b0 + (t ** 3 - 2 * t * t + t) * h * m(i - 1) + (3 * t * t - 2 * t ** 3) * b1 + (t ** 3 - t * t) * h * m(i); };
      // How far the front steps back at each point: straight, then rounded at the right-hand corner.
      const R = 7, front = (u, o = 0) => { const v = u - (Z1 - Z0 - R); return X - o + (v > 0 ? (R + o) - Math.sqrt(Math.max(0, (R + o) ** 2 - v * v)) : 0); };
      const us = Array.from({ length: 33 }, (_, i) => i * 0.75), roofs = Array.from({ length: 33 }, (_, i) => -0.6 + i * 26.2 / 32);
      const shell = (k, c, y0, y1, o) => { for (let i = 1; i < us.length; i++) { const u = us[i - 1], v = us[i], t = f => typeof f === 'function' ? f : () => f; quad(k, c, [front(u, o), t(y0)(u), Z0 + u], [front(v, o), t(y0)(v), Z0 + v], [front(v, o), t(y1)(v), Z0 + v], [front(u, o), t(y1)(u), Z0 + u]); } };
      shell(F, 'ensGlass', 0.5, 4, 0); shell(F, 'soffit', 4, 4.35, 0.9); shell(F, 'planter', 4.35, 5.5, 1); shell(F, 'ensGlass', 5.5, u => wave(u) - 0.3, 0); shell(F, 'plaster', 0, 0.5, 0.15);
      for (let i = 1; i < us.length; i++) { const u = us[i - 1], v = us[i]; flat(F, 'soffit', Math.min(front(u, 0.9), X + 6), X + 8, Z0 + u, Z0 + v, 4); quad(F, 'planter', [front(u, 1), 5.5, Z0 + u], [front(v, 1), 5.5, Z0 + v], [front(v), 5.5, Z0 + v], [front(u), 5.5, Z0 + u]); }
      for (let i = 0; i < us.length; i += 3) for (const [y0, y1] of [[0.5, 4], [5.5, wave(us[i]) - 0.3]]) { const u = us[i], x = front(u) - 0.06; quad(N, 'ensFrame', [x, y0, Z0 + u - 0.07], [x, y0, Z0 + u + 0.07], [x, y1, Z0 + u + 0.07], [x, y1, Z0 + u - 0.07]); }
      // Side and rear walls.
      const c1 = front(Z1 - Z0); quad(F, 'ensGlass', [c1, 0.5, Z1], [back, 0.5, Z1], [back, 9, Z1], [c1, 9, Z1]); quad(F, 'soffit', [c1, 4, Z1 + 0.1], [back, 4, Z1 + 0.1], [back, 5.4, Z1 + 0.1], [c1, 5.4, Z1 + 0.1]);
      quad(F, 'plaster', [back, 0, Z0], [X, 0, Z0], [X, 8.8, Z0], [back, 8.8, Z0]); for (let i = 1; i < us.length; i++) quad(F, 'plaster', [back, 0, Z0 + us[i]], [back, 0, Z0 + us[i - 1]], [back, wave(us[i - 1]) - 0.3, Z0 + us[i - 1]], [back, wave(us[i]) - 0.3, Z0 + us[i]]);
      // The roof: a wave with two pale lips and a wooden underside.
      for (let i = 1; i < roofs.length; i++) {
        const u = roofs[i - 1], v = roofs[i], yu = wave(u), yv = wave(v), fu = front(u, 2.2), fv = front(v, 2.2), z = Z0 + u, w = Z0 + v, b = back + 0.8;
        quad(F, 'wave', [fu, yu + 0.7, z], [fv, yv + 0.7, w], [b, yv + 0.7, w], [b, yu + 0.7, z]); quad(F, 'soffit', [fu, yu - 0.25, z], [fv, yv - 0.25, w], [b, yv - 0.25, w], [b, yu - 0.25, z]);
        quad(F, 'waveEdge', [fu, yu + 0.25, z], [fv, yv + 0.25, w], [fv, yv + 0.7, w], [fu, yu + 0.7, z]); quad(F, 'wave', [fu + 0.25, yu - 0.25, z], [fv + 0.25, yv - 0.25, w], [fv + 0.25, yv + 0.25, w], [fu + 0.25, yu + 0.25, z]); quad(F, 'wave', [b, yu - 0.25, z], [b, yv - 0.25, w], [b, yv + 0.7, w], [b, yu + 0.7, z]);
      }
      for (const u of [roofs[0], roofs.at(-1)]) quad(F, 'waveEdge', [front(u, 2.2), wave(u) - 0.25, Z0 + u], [back + 0.8, wave(u) - 0.25, Z0 + u], [back + 0.8, wave(u) + 0.7, Z0 + u], [front(u, 2.2), wave(u) + 0.7, Z0 + u]);
      // A panel stands upright against the front; its outline is given as [along the front, height].
      const face = (k, c, pts, o) => { for (let i = 2; i < pts.length; i++) tri(k, c, ...[pts[0], pts[i - 1], pts[i]].map(([u, y]) => [X - o, y, Z0 + u])); };
      const round = (u, y, r, n = 20) => Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);
      face(F, 'soffit', [[0.2, 5.5], [8, 5.5], [8, 11], [6.4, 12], [4, 12.5], [1.6, 11.2], [0.2, 9]], 0.12); face(F, 'waveEdge', round(4.3, 8.9, 2.75), 0.2); face(F, 'door', round(4.3, 8.9, 2.45), 0.26); face(F, 'doorGlass', round(4.3, 8.9, 1.9), 0.32); face(N, 'door', round(4.3, 8.9, 0.9), 0.38); face(N, 'doorGlass', round(4.3, 8.9, 0.65), 0.44);
      const gate = (u, w, h) => [[u - w, 0.5], [u + w, 0.5], [u + w, h], ...Array.from({ length: 7 }, (_, i) => [u + Math.cos((i + 1) * Math.PI / 8) * w, h + Math.sin((i + 1) * Math.PI / 8) * w * 0.8]), [u - w, h]];
      face(F, 'door', gate(12, 1.55, 2.7), 0.15); for (const s of [-1, 1]) face(N, 'doorGlass', gate(12 + s * 0.72, 0.45, 2.5), 0.22); face(N, 'door', gate(12.2, 0.9, 7.5).map(([u, y]) => [u, y < 1 ? 5.5 : y]), 0.15); face(N, 'doorGlass', gate(12.2, 0.55, 7.4).map(([u, y]) => [u, y < 1 ? 5.7 : y]), 0.22);
      for (let i = 0; i < 3; i++) box(F, 'slabLight', X - 2.7 + i * 0.75, X, i * 0.17, (i + 1) * 0.17, Z0 + 8 + i * 0.3, Z0 + 16 - i * 0.3);
      label('ENSORA Bistro & Café', X - 1.05, Z0 + 12.5, 4.35, 'left', 2);
      // White garden wall with round windows, then the white glasshouse beside it.
      box(F, 'plaster', -160.2, -159.8, 0, 5, 141, Z0); for (const z of [144.5, 149.5, 154.5, 158.8]) { const o = -(X + 160.26); face(N, 'waveEdge', round(z - Z0, 2.9, 1, 14), -o + 0.05); face(N, 'doorGlass', round(z - Z0, 2.9, 0.75, 14), -o + 0.1); }
      { const x0 = -160.6, x1 = -152.6, z0 = 120, z1 = 139, m = (x0 + x1) / 2; box(F, 'plaster', x0, x1, 0, 0.9, z0, z1, null); box(F, 'glazed', x0 + 0.1, x1 - 0.1, 0.9, 3.9, z0 + 0.1, z1 - 0.1, null); box(F, 'plaster', x0 - 0.2, x1 + 0.2, 3.9, 4.3, z0 - 0.2, z1 + 0.2, null);
        quad(F, 'glazed', [x0 - 0.2, 4.3, z0], [x0 - 0.2, 4.3, z1], [m, 7, z1], [m, 7, z0]); quad(F, 'glazed', [x1 + 0.2, 4.3, z0], [x1 + 0.2, 4.3, z1], [m, 7, z1], [m, 7, z0]); for (const z of [z0, z1]) tri(F, 'glazed', [x0, 4.3, z], [x1, 4.3, z], [m, 7, z]);
        for (let z = z0; z <= z1 + 0.1; z += 1.9) { for (const s of [x0, x1]) { box(N, 'plaster', s - 0.12, s + 0.12, 0.9, 3.9, z - 0.12, z + 0.12, null); quad(N, 'plaster', [s, 4.42, z - 0.08], [s, 4.42, z + 0.08], [m, 7.08, z + 0.08], [m, 7.08, z - 0.08]); } }
        // The gable over the middle, towards the road.
        const g = (z0 + z1) / 2; tri(F, 'plaster', [x0 - 0.3, 4.3, g - 2.6], [x0 - 0.3, 4.3, g + 2.6], [x0 - 0.3, 6.8, g]); tri(N, 'glazed', [x0 - 0.38, 4.6, g - 1.8], [x0 - 0.38, 4.6, g + 1.8], [x0 - 0.38, 6.3, g]); for (const s of [-1, 1]) quad(F, 'plaster', [x0 - 0.3, 4.3, g + s * 2.6], [x0 - 0.3, 6.8, g], [m, 6.8, g], [x0 + 2, 4.3, g + s * 2.6]); }
      // Paved garden, a fence with white posts, and the wooden arch at the corner.
      a.paint([[-162, 118], [-151.5, 118], [-151.5, 141], [-143, 141], [-143, 206], [-154.5, 213], [-162, 203]].map(([u, v]) => W(u, v)), 'slabLight', { over: true });
      const run = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 3.6)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box(F, 'plaster', x - 0.24, x + 0.24, 0, 1.6, z - 0.24, z + 0.24); box(N, 'plaster', x - 0.33, x + 0.33, 1.6, 1.75, z - 0.33, z + 0.33); if (i < n) { const u = x0 + (x1 - x0) * (i + 1) / n, w = z0 + (z1 - z0) * (i + 1) / n; for (const [y0, y1, c, k] of [[0, 0.35, 'plaster', F], [0.35, 0.95, 'planter', N], [0.98, 1.05, 'rail', N], [1.3, 1.37, 'rail', N]]) quad(k, c, [x, y0, z], [u, y0, w], [u, y1, w], [x, y1, z]); } } };
      run(-162.4, 118, -162.4, 169.5); run(-162.4, 178.5, -162.4, 194.5); run(-162.4, 199.5, -162.4, 203.5); run(-162.4, 203.5, -154.5, 214);
      const hoop = (r, o) => Array.from({ length: 11 }, (_, i) => { const t = Math.PI * i / 10; return [o, 2.6 + Math.sin(t) * r, 197 + Math.cos(t) * r]; });
      for (let i = 1; i < 11; i++) { const [A, B2] = [hoop(2.3, -162.9), hoop(1.8, -162.9)], C = hoop(2.3, -161.9); quad(F, 'door', A[i - 1], A[i], B2[i], B2[i - 1]); quad(F, 'door', A[i - 1], A[i], C[i], C[i - 1]); } for (const s of [-1, 1]) box(F, 'door', -162.9, -161.9, 0, 2.6, 197 + s * 2.05 - 0.25, 197 + s * 2.05 + 0.25);
      label('ENSORA', -163, 197, 3.4, 'left', 0.75);
    }

    // ================= TechnoPark Tower =================
    // Two glass slabs that open like a V: a tall one with a clear crown, and a lower one whose roof slopes.
    { const all = a.buildings(b => b.whole === 'w778191164'), main = all.find(b => /Techno/.test(b.name)) || all[0]; a.replace(all.filter(b => b !== main && b.id !== main.id).map(b => b.id)); a.restyle(main.id, { wall: 'glassLight', roof: 'roof' });
      const floor = 186.2 / 45, P = pts => pts.map(([x, z]) => ({ x, z }));
      const skin = (ring, height, from = 1) => { // floor lines, upright bars and a scatter of brighter panes
        for (const e of edges(ring)) {
          const h0 = height(e.p), h1 = height({ x: e.p.x + e.dx * e.l, z: e.p.z + e.dz * e.l }), top = Math.max(h0, h1), low = Math.min(h0, h1);
          for (let f = from; f * floor < top - 0.5; f++) { const y = f * floor; let d0 = 0, d1 = e.l; if (y > low) { const cut = e.l * (y - h0) / (h1 - h0); if (h1 > h0) d0 = cut; else d1 = cut; } if (d1 - d0 > 0.6) slabOn(N, 'fin', e, d0, d1, 0.2, y - 0.22, y + 0.22); }
          const n = Math.max(1, Math.round(e.l / 4.2)); for (let i = 1; i < n; i++) { const d = i * e.l / n, h = h0 + (h1 - h0) * i / n; slabOn(N, 'glassDeep', e, d - 0.13, d + 0.13, 0.17, (from - 1) * floor, h); }
          for (let f = from; (f + 1) * floor < low; f++) for (let i = 0; i < n; i++) if ((f * 7 + i * 5 + Math.round(e.p.x) * 3 + ((f * i) % 4)) % 9 === 0) slabOn(N, 'lit', e, (i + 0.1) * e.l / n, (i + 0.9) * e.l / n, 0.12, f * floor + 0.4, (f + 1) * floor - 0.4);
        }
        // Bright edges up every corner.
        for (const e of edges(ring)) { const h = height(e.p); slabOn(F, 'fin', e, 0, 0.55, 0.24, 0, h); const q = { ...e, p: { x: e.p.x + e.dx * e.l, z: e.p.z + e.dz * e.l } }; slabOn(F, 'fin', q, -0.55, 0, 0.24, 0, height(q.p)); }
      };
      const A = P([[-235.1, 128.4], [-255.4, 149.1], [-255.4, 178.3], [-223.7, 178.3], [-223.5, 128.4]]);
      skin(A, () => 186.2);
      // Clear crown: a glass screen above the roof with a bright rail.
      for (const e of edges(A)) { slabOn(F, 'crown', e, 0, e.l, 0.1, 177.6, 189.4); slabOn(F, 'crownRail', e, -0.2, e.l + 0.2, 0.3, 188.8, 189.8); slabOn(F, 'crownRail', e, 0, e.l, 0.3, 177.2, 178); }
      box(F, 'roof', -248, -230, 186.2, 188.6, 146, 170);
      // The lower slab. Its roof climbs from the lake side to the middle, as the mapped floor counts do (39 to 43).
      const slope = p => Math.min(177.9, 161.5 + Math.max(0, (p.x + 314.6)) * 0.72), B = P([[-314.7, 117.5], [-314.4, 140.4], [-305, 150.4], [-291.8, 151], [-273.3, 151.4], [-247.2, 124.6], [-247.3, 117.1], [-291.8, 117.4]]);
      a.walls(B.map(p => W(p.x, p.z)), 0, 161.5, 'glassLight', 'glass');
      for (const e of edges(B)) { const q = { x: e.p.x + e.dx * e.l, z: e.p.z + e.dz * e.l }, h0 = slope(e.p), h1 = slope(q); quad(F, 'crown', on(e, 0, 0, 161.5), on(e, e.l, 0, 161.5), on(e, e.l, 0, h1), on(e, 0, 0, h0)); quad(F, 'crownRail', on(e, 0, 0.3, h0 - 0.5), on(e, e.l, 0.3, h1 - 0.5), on(e, e.l, 0.3, h1 + 0.7), on(e, 0, 0.3, h0 + 0.7)); }
      const roof = (...i) => { for (let k = 2; k < i.length; k++) tri(F, 'canopyGlass', ...[i[0], i[k - 1], i[k]].map(j => [B[j].x, slope(B[j]), B[j].z])); }; roof(0, 1, 2, 3, 7); roof(3, 4, 5, 6, 7);
      skin(B, slope);
      // The link between the slabs, set back, with the glazed lobbies that fold down to the ground on both sides.
      const link = P([[-263.4, 141.3], [-255.4, 149.1], [-239, 132.4], [-247.2, 124.6]]); a.walls(link.map(p => W(p.x, p.z)), 0, 173.8, 'glassDeep', 'glass'); tri(F, 'roof', ...[0, 1, 2].map(i => [link[i].x, 173.8, link[i].z])); tri(F, 'roof', ...[0, 2, 3].map(i => [link[i].x, 173.8, link[i].z]));
      const fold = (p, q, r, s, y0, y1) => { quad(F, 'lobby', [p[0], y1, p[1]], [q[0], y1, q[1]], [r[0], y0, r[1]], [s[0], y0, s[1]]); quad(F, 'lobby', [s[0], 0, s[1]], [r[0], 0, r[1]], [r[0], y0, r[1]], [s[0], y0, s[1]]);
        for (let i = 0; i <= 6; i++) { const u = i / 6, m = (a0, b0) => [a0[0] + (b0[0] - a0[0]) * u, a0[1] + (b0[1] - a0[1]) * u], t = m(p, q), b = m(s, r), g = 0.16; quad(F, 'fin', [t[0] - g, y1 + 0.1, t[1] - g], [t[0] + g, y1 + 0.1, t[1] + g], [b[0] + g, y0 + 0.1, b[1] + g], [b[0] - g, y0 + 0.1, b[1] - g]); } };
      fold([-263.4, 141.3], [-255.4, 149.1], [-255.4, 165.4], [-271, 149.1], 7, 20.6); fold([-239, 132.4], [-247.2, 124.6], [-247.3, 117.1], [-223.5, 117.1], 8, 20.6);
      quad(F, 'lobby', [-239, 20.6, 132.4], [-223.5, 8, 117.1], [-223.5, 8, 128.4], [-235.1, 20.6, 128.4]); quad(F, 'lobby', [-223.5, 0, 117.1], [-223.5, 0, 128.4], [-223.5, 8, 128.4], [-223.5, 8, 117.1]);
    }

    // ================= Trái Đất =================
    // A golden globe carried by ribbons that twist up from a round flower mound.
    { const m = a.landmarks(l => l.id === 'earth-sculpture')[0], c = m ? L(m) : { x: -227.6, z: 288 }, gy = 8.2, R = 2.7;
      turned(F, 'flower', c.x, c.z, [[8.2, 0], [7.4, 0.5], [5.4, 0.8]], 20); turned(F, 'lawn', c.x, c.z, [[5.4, 0.8], [4.6, 1.2]], 20); turned(F, 'stone', c.x, c.z, [[3, 1.1], [3, 1.6]], 16);
      const ball = (lat, lon, r) => [c.x + Math.cos(lat) * Math.cos(lon) * r, gy + Math.sin(lat) * r, c.z + Math.cos(lat) * Math.sin(lon) * r];
      const patch = (k, col, la0, la1, lo0, lo1, r) => quad(k, col, ball(la0, lo1, r), ball(la0, lo0, r), ball(la1, lo0, r), ball(la1, lo1, r)), D = Math.PI / 180;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 14; j++) patch(F, 'globe', (-90 + i * 22.5) * D, (-67.5 + i * 22.5) * D, j / 14 * 2 * Math.PI, (j + 1) / 14 * 2 * Math.PI, R);
      // Rough continents on a 15 degree grid: latitude, then the longitudes covered.
      for (const [lat, ...lons] of [[60, -120, -105, -90, -45, 15, 30, 60, 75, 90, 105, 120, 135], [45, -120, -105, -90, -75, 0, 15, 30, 60, 75, 90, 105, 120], [30, -120, -105, -90, 0, 15, 30, 45, 60, 75, 90, 105, 120], [15, -105, 0, 15, 30, 45, 75, 105], [0, -75, -60, 0, 15, 30, 105, 120], [-15, -75, -60, -45, 15, 30, 120, 135], [-30, -75, -60, 15, 30, 120, 135], [-45, -75]]) for (const lon of lons) patch(N, 'land', (lat - 7.5) * D, (lat + 7.5) * D, -(lon + 15) * D, -lon * D, R + 0.1);
      for (let i = 0; i < 4; i++) { let was = null; for (let k = 0; k <= 8; k++) { const u = k / 8, t = i * Math.PI / 2 + u * 1.5, r = 2.7 - 5.6 * u + 5.2 * u * u, y = 1.5 + u * 5.6, w = 0.95 - 0.5 * Math.sin(Math.PI * u), p = s => [c.x + Math.cos(t + s * w / Math.max(1, r)) * r, y, c.z + Math.sin(t + s * w / Math.max(1, r)) * r], now = [p(-0.6), p(0.6)]; if (was) quad(F, 'ribbon', was[0], was[1], now[1], now[0]); was = now; } }
    }

    // ---- names that the rebuilt walls would otherwise lose, and the entrances people ask for
    label('Tòa I', -0.6, 49.3, 9.5, 'front', 1.5); label('Tòa B', 58.3, -50.9, 10.5, 'front', 1.3); label('Tòa B', 94.6, -93.5, 11.1, 'right', 1.4); label('Tòa J', 294.5, -171.2, 5.2, 'front', 2); label('Tòa J', 358, -170.6, 5.2, 'front', 2); label('TechnoPark', -239.5, 178.8, 9, 'front', 3.2); label('TechnoPark', -223.2, 154, 9, 'right', 3.2);

    for (const [k, pos] of sets) { const [kind, c] = k.split('|'), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); a[kind](g, c); }
  },
};
