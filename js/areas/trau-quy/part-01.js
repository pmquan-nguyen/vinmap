// Học viện Nông nghiệp Việt Nam and the land west of it. Sources and guesses: NOTES.md.
const OLD = /^(Giảng [đĐ]ường (A|B|C|D|E|khoa cơ điện|Giáo dục Quốc Phòng)|Khoa (Nông Học|công nghệ thực phẩm|cơ điện|Quản Lý|Môi trường)|Trung tâm dạy nghề|Thư viện|Nhà thể chất Học Viện|Trạm Y tế|Nhà Xuất Bản|Nhà Khí tượng|Khu thực hành|Phòng thực hành|Viện nghiên cứu và phát triển c.y trồng|Trung tâm (nghiên cứu giống|thực nghiệm)|Văn Phòng tư vấn)/;
const NEW = /^(Tòa nhà (Trung tâm|Thể chế|Khoa)|Khoa Chăn nuôi|Trung tâm Nghiên cứu xuất sắc|Giảng đường Trung tâm|Bệnh viện Thú y)/;
const DORM = /^Kí túc xá/;
const HALLS = /^Giảng [đĐ]ường (A|B|C|D|E)$|^Thư viện/;
const PONDS = /^Hồ (Tình bạn|Tình Yêu|Hi Vọng|Tuyệt vọng)$/i;

export default {
  id: 'tq-01',
  colors: {
    ochre: ['#f3d98b', '#7d7560'], brickRoof: ['#bf5a3c', '#5f3a36'], dorm: ['#f6e3a6', '#7f7965'], green: ['#4f9b6e', '#2b5444'],
    modern: ['#f7f5ee', '#767d90'], slate: ['#6d8494', '#3a4960'], band: ['#fffaf0', '#8b8f9c'], rail: ['#e8d7a4', '#6f6b5e'],
    film: ['#e3f0ee', '#5b7077'], filmEdge: ['#b9d3d0', '#465b62'], pad: ['#5fae62', '#2c5a44'], lotus: ['#f290b5', '#8a5470'], jet: ['#d8f4f8', '#7fa9b8'],
    cropA: ['#b9d777', '#3b563c'], cropB: ['#8fbf5c', '#2c4a35'], cropC: ['#dccf86', '#514f3b'], petalA: ['#e7b98f', '#5a4c42'], petalB: ['#f8ead4', '#57534e'],
    mound: ['#86bf5b', '#2d4c38'], bench: ['#cfc8ba', '#5a5c62'], sill: ['#5e6f7a', '#333f4d'],
  },
  views: [
    { name: 'above', at: [105.9335, 21.0050], distance: 800, look: 0, tilt: 0.75, night: true },
    { name: 'centre', at: [105.9328, 21.0122], distance: 330, look: 330, tilt: 0.85 },
    { name: 'ponds', at: [105.9327, 21.0049], distance: 260, look: 340, tilt: 0.9, night: true },
    { name: 'square', at: [105.9309, 21.0052], distance: 170, look: 60, tilt: 0.85 },
    { name: 'dorms', at: [105.9368, 21.0021], distance: 260, look: 20, tilt: 0.85 },
    { name: 'fields', at: [105.9270, 21.0085], distance: 600, look: 0, tilt: 0.75 },
    { name: 'gate', at: [105.93549, 21.01163], street: true, look: 250 },
    { name: 'gate-above', at: [105.9349, 21.0114], distance: 110, look: 290, tilt: 1.0 },
    { name: 'main', at: [105.9322, 21.0126], distance: 120, look: 320, tilt: 1.0 },
    { name: 'bank', at: [105.93285, 21.0049], street: true, look: 285 },
    { name: 'street', at: [105.9330, 21.0040], street: true, look: 350 },
  ],
  build(a) {
    const T = a.THREE, box = (w, h, d) => new T.BoxGeometry(w, h, d), named = a.buildings(b => b.name);
    const pick = re => named.filter(b => re.test(b.name.trim()));
    const deg = (dx, dz) => Math.atan2(dz, dx) * 180 / Math.PI;
    // The straight walls of a building, longest first, each with its outward direction.
    const sides = (b, least = 12) => {
      const r = b.outer, out = [];
      for (let i = 0; i < r.length; i++) {
        const p = r[i], q = r[(i + 1) % r.length], l = a.dist(p, q); if (l < least) continue;
        const ux = (q.x - p.x) / l, uz = (q.z - p.z) / l, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2;
        const s = a.inside({ x: mx - uz * 0.5, z: mz + ux * 0.5 }, r) ? -1 : 1;
        out.push({ l, ux, uz, mx, mz, nx: -uz * s, nz: ux * s, turn: deg(ux, uz) });
      }
      return out.sort((s, t) => t.l - s.l);
    };
    // True when no carriageway runs within `gap` metres of the wall.
    const clear = (e, gap) => { const n = Math.ceil(e.l / 4); for (let i = 0; i <= n; i++) { const s = (i / n - 0.5) * e.l, p = { x: e.mx + e.ux * s + e.nx * gap, z: e.mz + e.uz * s + e.nz * gap }; if (onRoad(p, 1.2)) return false; } return true; };
    const strip = (kind, e, y, h, d, colour, extra = 0) => a[kind](box(e.l + extra, h, d), colour, { x: e.mx + e.nx * d / 2, y: y + h / 2, z: e.mz + e.nz * d / 2, turn: e.turn });
    const post = new T.CylinderGeometry(0.22, 0.22, 1, 4, 1, true);
    // An open corridor on every floor, the mark of the academy's older halls.
    const gallery = (b, e, floors, step) => {
      const f = b.height / floors, out = 1.5;
      for (let i = 1; i <= floors; i++) strip('near', e, i * f - 0.25, 0.25, out, 'band');
      for (let i = 1; i < floors; i++) a.near(box(e.l, 0.75, 0.12), 'rail', { x: e.mx + e.nx * out, y: i * f + 0.5, z: e.mz + e.nz * out, turn: e.turn });
      if (!step) return;
      const n = Math.max(2, Math.round(e.l / step));
      for (let i = 0; i <= n; i++) { const s = (i / n - 0.5) * (e.l - 0.5); a.near(post, 'band', { x: e.mx + e.ux * s + e.nx * out, y: b.height / 2, z: e.mz + e.uz * s + e.nz * out, turn: e.turn + 45, scale: [1, b.height, 1] }); }
    };

    // Colours first: they cost nothing.
    for (const b of pick(OLD)) a.restyle(b.id, { wall: 'ochre', roof: 'brickRoof', accent: 'band' });
    for (const b of pick(DORM)) a.restyle(b.id, { wall: 'dorm', roof: 'brickRoof', accent: 'band' });
    for (const b of pick(NEW)) a.restyle(b.id, { wall: 'modern', roof: 'slate', accent: 'slate', shape: 'flat' });
    for (const b of pick(/^(Giảng đường Nguyễn Đăng|Nhà Truyền thống)$/)) a.restyle(b.id, { wall: 'modern', roof: 'green', accent: 'green', shape: 'flat' });
    for (const b of pick(/^Sân Văn Hóa/)) a.restyle(b.id, { wall: 'ochre', roof: 'brickRoof' });

    // Older halls: corridors with railings on the longest side.
    for (const b of pick(HALLS)) for (const e of sides(b, 20).filter(e => clear(e, 1.5)).slice(0, 2)) gallery(b, e, Math.max(2, Math.round(b.height / 4)), 8);
    // Dormitories: rows of balconies on both long sides.
    for (const b of pick(DORM)) for (const e of sides(b, 25).filter(e => clear(e, 1.5)).slice(0, 2)) gallery(b, e, Math.max(3, Math.round(b.height / 3.4)), 0);
    // New faculty buildings: a pale roof band and upright fins.
    for (const b of pick(NEW)) for (const e of sides(b, 14).filter(e => clear(e, 0.6)).slice(0, 4)) {
      strip('far', e, b.height - 0.9, 1.3, 0.6, 'band', 0.8);
      const n = Math.round(e.l / 6); for (let i = 0; i <= n; i++) { const s = (i / n - 0.5) * (e.l - 1); a.near(post, 'slate', { x: e.mx + e.ux * s + e.nx * 0.35, y: b.height / 2, z: e.mz + e.uz * s + e.nz * 0.35, turn: e.turn + 45, scale: [1.3, b.height - 1.5, 1.3] }); }
    }
    // Nguyễn Đăng hall and the tradition house: white uprights under a green roof edge.
    for (const b of pick(/^(Giảng đường Nguyễn Đăng|Nhà Truyền thống)$/)) for (const e of sides(b, 18).filter(e => clear(e, 1))) {
      strip('far', e, b.height - 0.5, 1.1, 1, 'green', 1);
      const n = Math.round(e.l / 7); for (let i = 0; i <= n; i++) { const s = (i / n - 0.5) * (e.l - 1); a.near(post, 'band', { x: e.mx + e.ux * s + e.nx * 0.8, y: b.height / 2 - 0.2, z: e.mz + e.uz * s + e.nz * 0.8, turn: e.turn + 45, scale: [1.5, b.height - 0.4, 1.5] }); }
    }
    // Central building: a tall porch on the side that faces the round garden.
    const garden = a.at(105.93312, 21.01202), main = pick(/^Tòa nhà Trung tâm$/).sort((s, t) => t.height - s.height)[0];
    if (main) {
      const e = sides(main, 14).filter(s => (garden.x - s.mx) * s.nx + (garden.z - s.mz) * s.nz > 0).sort((s, t) => t.l - s.l)[0], h = main.height - 4;
      const at = (s, o) => ({ x: e.mx + e.ux * s + e.nx * o, z: e.mz + e.uz * s + e.nz * o, turn: e.turn });
      a.far(box(24, 1.4, 6), 'band', { ...at(0, 3), y: h + 0.7 });
      for (let i = 0; i < 6; i++) a.far(new T.CylinderGeometry(0.55, 0.55, h, 8, 1, true), 'band', { ...at(-10.5 + i * 4.2, 5.2), y: h / 2 });
      for (let i = 0; i < 3; i++) a.near(box(26 + i * 1.5, 0.2, 7 + i * 1.2), 'bench', { ...at(0, (7 + i * 1.2) / 2), y: 0.5 - i * 0.2 });
    }

    // Greenhouses: rows of pale round-backed roofs.
    const arch = new T.CylinderGeometry(1, 1, 1, 6, 1, false, 0, Math.PI); arch.rotateZ(Math.PI / 2); arch.rotateX(-Math.PI / 2);
    arch.computeBoundingBox(); if (arch.boundingBox.min.y < -0.01) arch.rotateX(Math.PI);
    for (const b of a.buildings(b => b.kind === 'greenhouse' || /nhà lưới/i.test(b.name || ''))) {
      a.restyle(b.id, { wall: 'film', roof: 'film', shape: 'flat' });
      const e = sides(b, 5); if (e.length < 2 || b.outer.length > 7) continue;
      const w = e.find(s => Math.abs(s.ux * e[0].ux + s.uz * e[0].uz) < 0.4); if (!w) continue;
      const n = Math.max(1, Math.min(6, Math.round(w.l / 9))), r = w.l / n / 2;
      const dir = w.nx * e[0].ux + w.nz * e[0].uz;          // from the short end into the house
      for (let i = 0; i < n; i++) { const s = (i + 0.5) / n * w.l - w.l / 2; if ([0, 0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.94, 1].some(t => onRoad({ x: w.mx + w.ux * s - e[0].ux * dir * e[0].l * t, z: w.mz + w.uz * s - e[0].uz * dir * e[0].l * t }, t % 1 ? r - 0.8 : r / 2))) continue; a.far(arch, i % 2 ? 'film' : 'filmEdge', { x: w.mx + w.ux * s - e[0].ux * dir * e[0].l / 2, y: b.height, z: w.mz + w.uz * s - e[0].uz * dir * e[0].l / 2, turn: e[0].turn, scale: [e[0].l - 0.5, 1.8, r] }); }
    }

    // Lotus ponds: flat pads, pink flowers, stone benches on the bank.
    const padShape = new T.CircleGeometry(1, 5); padShape.rotateX(-Math.PI / 2); const flower = new T.SphereGeometry(0.42, 5, 2, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    for (const pond of a.areas(p => p.kind === 'water' && PONDS.test((p.name || '').trim()))) {
      const r = pond.outer, xs = r.map(p => p.x), zs = r.map(p => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      let k = 0;
      for (let z = z0 + 3; z < z1; z += 7) for (let x = x0 + 3; x < x1; x += 7) {
        k++; const p = { x: x + Math.sin(k * 2.4) * 1.9, z: z + Math.cos(k * 3.7) * 1.9 };
        if (![[3, 0], [-3, 0], [0, 3], [0, -3]].every(([i, j]) => a.inside({ x: p.x + i, z: p.z + j }, r))) continue;
        a.near(padShape, 'pad', { ...p, y: 0.4, turn: k * 37, scale: 1.3 + (k % 4) * 0.4 });
        if (k % 3 === 0) a.near(flower, 'lotus', { x: p.x + 0.4, z: p.z, y: 0.9 });
      }
      for (let i = 0; i < 6; i++) {
        const t = i / 6 * Math.PI * 2 + 0.4; let d = 5; while (d < 60 && a.inside({ x: cx + Math.cos(t) * d, z: cz + Math.sin(t) * d }, r)) d += 1;
        const p = { x: cx + Math.cos(t) * (d + 2.2), z: cz + Math.sin(t) * (d + 2.2) }; if (onRoad(p, 1.5)) continue;
        a.near(box(2.4, 0.45, 0.6), 'bench', { ...p, y: 0.23, turn: t * 180 / Math.PI + 90 });
      }
    }
    // Fountain between the ponds.
    const f = a.at(105.93237, 21.00488);
    a.near(new T.CylinderGeometry(1.4, 1.7, 0.7, 12, 1, false), 'bench', { ...f, y: 0.35 });
    a.near(new T.ConeGeometry(0.7, 4.5, 8, 1, true), 'jet', { ...f, y: 2.9 });
    for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; a.near(new T.ConeGeometry(0.25, 2, 5, 1, true), 'jet', { x: f.x + Math.cos(t) * 3, y: 1.1, z: f.z + Math.sin(t) * 3 }); }

    // Student Square: the ring of ten petals from the map, around a low grass mound.
    const petals = a.areas(p => p.kind === 'plaza' && p.class === 'pedestrian').map(p => ({ p, c: mid(p.outer) })).filter(({ c }) => a.dist(c, a.at(105.93071, 21.00508)) < 25);
    petals.forEach(({ p }, i) => a.paint(p.outer, i % 2 ? 'petalA' : 'petalB'));
    if (petals.length) {
      const c = mid(petals.map(q => q.c)), dome = new T.SphereGeometry(1, 16, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      a.near(dome, 'mound', { ...c, y: 0, scale: [7, 1.5, 7] });
    }

    // Fields: beds laid along the longest edge of each mapped plot.
    const CROPS = ['cropA', 'cropB', 'cropC'];
    a.areas(p => p.class === 'farmland').forEach((p, no) => {
      const r = p.outer; let best = 0, dx = 1, dz = 0;
      for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length], l = a.dist(r[i], q); if (l > best) { best = l; dx = (q.x - r[i].x) / l; dz = (q.z - r[i].z) / l; } }
      const uv = r.map(q => [q.x * dx + q.z * dz, -q.x * dz + q.z * dx]), v0 = Math.min(...uv.map(q => q[1])), v1 = Math.max(...uv.map(q => q[1]));
      const n = Math.max(2, Math.round((v1 - v0) / (v1 - v0 > 400 ? 24 : 12))), w = (v1 - v0) / n;
      const cut = v => { const s = []; uv.forEach((p1, i) => { const p2 = uv[(i + 1) % uv.length]; if ((p1[1] > v) !== (p2[1] > v)) s.push(p1[0] + (v - p1[1]) / (p2[1] - p1[1]) * (p2[0] - p1[0])); }); return s.sort((s1, s2) => s1 - s2); };
      const world = (u, v) => ({ x: u * dx - v * dz, z: u * dz + v * dx });
      for (let i = 0; i < n; i += 1) {
        const va = v0 + (i + 0.08) * w, vb = v0 + (i + 0.92) * w, A = cut(va), B = cut(vb); if (A.length !== B.length) continue;
        for (let j = 0; j + 1 < A.length; j += 2) a.paint([world(A[j], va), world(A[j + 1], va), world(B[j + 1], vb), world(B[j], vb)], CROPS[(no + (i >> 1)) % 3 === 2 && i % 2 ? 2 : (no + i) % 2]);
      }
    });

    // Main entrance: a plain gate over the two carriageways from Phố Ngô Xuân Quảng. Place from the map, shape a guess.
    const g1 = a.at(105.93506, 21.01144), g2 = a.at(105.93388, 21.01184), k1 = a.at(105.93502, 21.01133), k2 = a.at(105.93383, 21.01172);
    const s = { x: (g1.x + k1.x) / 2, z: (g1.z + k1.z) / 2 }, e = { x: (g2.x + k2.x) / 2, z: (g2.z + k2.z) / 2 }, L = a.dist(s, e), ux = (e.x - s.x) / L, uz = (e.z - s.z) / L, gx = s.x + ux * 14, gz = s.z + uz * 14, turn = deg(-uz, ux);
    const gate = (v, y) => ({ x: gx - uz * v, y, z: gz + ux * v, turn });
    const half = Math.abs((g1.x - s.x) * -uz + (g1.z - s.z) * ux), edge = half + 4.6;
    for (const v of [-edge, edge]) { a.far(box(1.8, 7.6, 1.8), 'ochre', gate(v, 3.8)); a.far(box(2.3, 0.4, 2.3), 'brickRoof', gate(v, 7.8)); }
    if (half > 4.6) a.far(box(1.2, 5.2, 1.2), 'ochre', gate(0, 2.6));
    a.far(box(edge * 2, 1.9, 1), 'band', gate(0, 6.15));
    a.far(box(edge * 2, 0.3, 1.5), 'brickRoof', gate(0, 7.25));
    a.sign('HỌC VIỆN NÔNG NGHIỆP', { x: gx - ux * 0.7, z: gz - uz * 0.7, y: 5.2, turn: (Math.atan2(-ux, uz) * 180 / Math.PI + 360) % 360, height: 1.9 });

    function mid(r) { return { x: r.reduce((n, p) => n + p.x, 0) / r.length, z: r.reduce((n, p) => n + p.z, 0) / r.length }; }
    function onRoad(p, gap) { return a.roadsNear(p, 1).some(q => !q.walkOnly && q.pts.some((s, j) => j && apart(p, q.pts[j - 1], s) < q.width / 2 + gap)); }
    function apart(p, q, s1) { const dx = s1.x - q.x, dz = s1.z - q.z, t = Math.max(0, Math.min(1, ((p.x - q.x) * dx + (p.z - q.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(q.x + dx * t - p.x, q.z + dz * t - p.z); }
  },
};
