// The visit: walk through a building (?toa=A; Building M without it), change floors, or be led to a room.
import * as THREE from 'three';
import { Floor } from './floors.js';
import { dispose, mark } from './build.js';
import { FLOORS, ID, LINKS, PLAN, SIGHTS, SIZE, TITLES, idOf, load, roomAt, rooms } from './plan.js';
import { Walk } from './walk.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V = (x, y, z) => new THREE.Vector3(x, y, z), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const EYE = 1.62, SPEED = 2.6, calm = matchMedia('(prefers-reduced-motion: reduce)');
const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

async function start() {
  await load(new URLSearchParams(location.search).get('toa')?.toUpperCase());
  document.title = 'Tham quan ' + PLAN.title; $('name').textContent = PLAN.title; $('view').setAttribute('aria-label', `Mô hình 3D bên trong ${PLAN.name}. Kéo để nhìn quanh, chạm vào sàn để bước tới.`);
  $('marks').before(...PLAN.about.flatMap(([h, p]) => [el('h2', '', h), el('p', '', p)]));
  $('floors').hidden = FLOORS.length < 2; $('floors').replaceChildren(...[...FLOORS].reverse().map(n => { const b = el('button', '', String(n)); b.dataset.floor = n; b.setAttribute('aria-label', `Tầng ${n}`); return b; }));
  const canvas = $('view'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('where').textContent = 'Trình duyệt này không vẽ được 3D. Hãy thử Chrome hoặc Safari mới.'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  // Signs are drawn once, so their typeface has to be here first.
  await Promise.race([Promise.all(['700 30px "Be Vietnam Pro"', '800 30px "Be Vietnam Pro"'].map(f => document.fonts.load(f, 'Tòa M học'))), new Promise(r => setTimeout(r, 3000))]).catch(() => {});

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 1, 0.06, 260); scene.background = new THREE.Color('#22304a');
  const sky = new THREE.HemisphereLight('#ffffff', '#fbf6f0', 2.35), a = new THREE.DirectionalLight('#fff4e2', 0.75), c = new THREE.DirectionalLight('#dfe8ff', 0.4); a.position.set(0.5, 0.75, 0.9); c.position.set(-0.8, 0.3, -0.45); scene.add(sky, a, c);

  const WORDS = PLAN.words || ['Dựng theo ảnh', 'Theo sơ đồ, chưa có ảnh'], list = rooms(), s = { floor: 0, model: null, walk: null, x: 0, z: 0, y: EYE, yaw: 0, pitch: -0.04, mode: 'walk', marks: false, route: null, auto: false, stick: [0, 0], keys: new Set(), steps: null, az: 0, el: 1.05, zoom: 1, cx: SIZE.w / 2, cz: SIZE.d / 2, awake: 0, last: 0 };
  let W = 1, H = 1, dock = 80, tipTimer; const wake = (ms = 300) => { s.awake = Math.max(s.awake, performance.now() + ms); };
  const tip = (text, ms = 4500) => { $('tip').textContent = text; clearTimeout(tipTimer); if (text) tipTimer = setTimeout(() => { $('tip').textContent = ''; }, ms); };
  const ribbon = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#1f6fff', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); ribbon.renderOrder = 2; ribbon.frustumCulled = false;
  const beacon = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#1f6fff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); pole.position.y = 1.2; beacon.add(pole); beacon.renderOrder = 4;
  const me = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1f6fff', depthTest: false })), nose = new THREE.Mesh(new THREE.CircleGeometry(0.9, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), me.material); nose.position.z = -0.75; me.add(nose); me.renderOrder = 6; nose.renderOrder = 6; ribbon.visible = beacon.visible = me.visible = false; scene.add(ribbon, beacon, me);

  // ---------- floors ----------
  function toFloor(n) {
    if (s.floor === n) return; if (s.model) { for (const g of [s.model.group, s.model.labels]) { scene.remove(g); dispose(g); } }
    s.floor = n; s.model = new Floor(n); s.walk = new Walk(s.model); mark(s.model.group, s.marks); scene.add(s.model.group, s.model.labels); show(); s.steps = null; wake();
  }
  function show() { const above = s.mode === 'above'; scene.background.set(!above && PLAN.sky || '#22304a'); s.model.labels.visible = me.visible = above; for (const g of s.model.group.children) if (g.userData.kind === 'led') g.visible = !above; }
  function stand(n, x, z, tx, tz) { toFloor(n); const p = s.walk.near(x, z, 6) || { x, z }; s.x = p.x; s.z = p.z; s.y = s.walk.y(p.x, p.z) + EYE; if (tx !== undefined) { s.yaw = Math.atan2(tx - p.x, p.z - tz); s.pitch = -0.02; } s.steps = null; follow(); paint(); }
  // Up or down a stair or lift: you come out at the same spot on the other floor.
  // Where a stair or lift is on floor f; a long stair ends elsewhere: at { floor: [x, z] }.
  const spot = (l, f) => l.at?.[f] ? { x: l.at[f][0], z: l.at[f][1] } : { x: l.x, z: l.z };
  function change(n, link) { const auto = s.auto, p = spot(link, n); stand(n, p.x, p.z, p.x, p.z + 9); s.auto = auto; tip(`Bạn đang ở tầng ${n}.`, 2500); }
  const linkHere = () => s.mode === 'walk' && LINKS.find(l => { const p = spot(l, s.floor); return Math.hypot(p.x - s.x, p.z - s.z) < 2.4; });

  // ---------- the way to a room ----------
  function lead(room) { s.route = { room }; s.auto = false; setMode('walk'); follow(); paint(); if (s.route) tip('Đi theo vệt xanh, hoặc bấm Đưa tôi đi.'); }
  function follow() {
    const r = s.route; ribbon.visible = beacon.visible = false; if (!r) return;
    let target = r.room; r.link = null;
    if (r.room.floor !== s.floor) {
      // The stair or lift with the shortest way on this floor; the straight line stands for the rest.
      const ways = LINKS.map(l => ({ l, way: s.walk.path(s, spot(l, s.floor)), out: spot(l, r.room.floor) })).filter(w => w.way).sort((p, q) => p.way.length + Math.hypot(p.out.x - r.room.x, p.out.z - r.room.z) - q.way.length - Math.hypot(q.out.x - r.room.x, q.out.z - r.room.z)); if (!ways.length) { s.route = null; return tip('Không tìm được đường từ chỗ này.'); } r.link = ways[0].l; target = spot(r.link, s.floor);
    }
    const way = s.walk.path(s, target); if (!way) { s.route = null; return tip('Không tìm được đường từ chỗ này.'); }
    r.points = way.points; r.length = way.length; r.end = way.points.at(-1); draw(r.points); beacon.position.set(r.end.x, s.walk.y(r.end.x, r.end.z), r.end.z); beacon.visible = true;
  }
  function draw(points) {
    const p = [], w = s.mode === 'above' ? 0.3 : 0.16; const quad = (A, B, C, D) => p.push(...A, ...B, ...C, ...A, ...C, ...D);
    for (let i = 1; i < points.length; i++) { const q = points[i - 1], r = points[i], l = Math.hypot(r.x - q.x, r.z - q.z) || 1, dx = (r.x - q.x) / l, dz = (r.z - q.z) / l, n = Math.max(1, Math.ceil(l / 0.4)); for (let k = 0; k < n; k++) { const e = [k / n, (k + 1) / n].map(t => [q.x + dx * (l * t + (t === 1 ? w * 0.8 : 0)), q.z + dz * (l * t + (t === 1 ? w * 0.8 : 0))]), y = Math.max(...e.map(f => s.walk.y(...f))) + 0.03; quad([e[0][0] - dz * w, y, e[0][1] + dx * w], [e[1][0] - dz * w, y, e[1][1] + dx * w], [e[1][0] + dz * w, y, e[1][1] - dx * w], [e[0][0] + dz * w, y, e[0][1] - dx * w]); } }
    ribbon.geometry.dispose(); ribbon.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ribbon.visible = true;
  }
  function arrived() {
    const r = s.route; if (!r) return; if (r.link) { if (s.auto) change(r.room.floor, r.link); return; }
    s.route = null; s.auto = false; ribbon.visible = beacon.visible = false; tip(`Đã đến ${title(r.room)}.`); paint();
  }
  const title = r => [r.code, r.name].filter(Boolean).join(' · ');

  // ---------- state to screen ----------
  function paint() {
    const room = s.mode === 'above' ? null : roomAt(s.floor, s.x, s.z), name = s.mode === 'above' ? PLAN.title : room ? [room[0], room[6]].filter(Boolean).join(' · ') || PLAN.name : PLAN.name;
    $('name').textContent = name; $('where').textContent = `Tầng ${s.floor}` + (s.mode === 'above' ? '' : ' · ' + (room?.[7] ? WORDS[0] : WORDS[1]));
    for (const b of $('floors').children) b.setAttribute('aria-pressed', +b.dataset.floor === s.floor); $('above').textContent = s.mode === 'above' ? 'Đi bộ' : 'Từ trên'; $('above').setAttribute('aria-pressed', s.mode === 'above'); $('stick').hidden = s.mode === 'above'; $('marks').setAttribute('aria-pressed', s.marks);
    const r = s.route; $('route').hidden = !r; if (r) { $('to').textContent = 'Đến ' + title(r.room); $('left').textContent = r.link ? `${Math.round(r.length)} m tới ${r.link.name.toLowerCase().replace('m-l1', 'M-L1')}, rồi ${r.room.floor > s.floor ? 'lên' : 'xuống'} tầng ${r.room.floor}` : `Khoảng ${Math.round(r.length)} m`; $('walk').textContent = s.auto ? 'Dừng' : 'Đưa tôi đi'; }
    const link = linkHere(), key = link ? link.name + s.floor : ''; if ($('link').dataset.key !== key) { $('link').dataset.key = key; $('link').hidden = !link; $('link').replaceChildren(...(link ? FLOORS.filter(n => n !== s.floor).map(n => { const b = el('button', '', `${n > s.floor ? 'Lên' : 'Xuống'} tầng ${n}`); b.onclick = () => change(n, link); return b; }) : [])); }
    const h = $('dock').offsetHeight; if (h !== dock) { dock = h; document.documentElement.style.setProperty('--dock', h + 'px'); } wake();
  }
  function setMode(m) { if (s.mode === m) return; s.mode = m; if (m === 'above') { s.cx = SIZE.w / 2; s.cz = SIZE.d / 2; s.zoom = 1; s.az = W < H ? Math.PI / 2 : 0; s.el = 1.12; s.auto = false; tip('Chạm vào chỗ bạn muốn đứng. Kéo để xoay, chụm hai ngón để phóng to.'); } show(); if (s.route?.points) draw(s.route.points); paint(); }
  function rowsFor() {
    const q = plain($('find').value.trim()), out = [], row = (text, small, main, jump) => { const d = el('div'), b = el('button', 'main', text), j = el('button', 'jump', 'Đến ngay'); b.append(el('small', '', small)); b.onclick = () => { picker(false); main(); }; j.onclick = () => { picker(false); jump(); }; j.setAttribute('aria-label', 'Đến ngay ' + text); d.append(b, j); return d; };
    const go = f => { s.route = null; s.auto = false; setMode('walk'); f(); tip('Kéo để nhìn quanh. Dùng cần tròn hoặc chạm vào sàn để đi.'); };
    const sights = SIGHTS.filter(v => plain(v[0]).includes(q)), hits = list.filter(r => plain(title(r)).includes(q));
    if (sights.length) out.push(el('h2', '', 'Nên xem'), ...sights.map(([t, f, x, z, tx, tz]) => row(t, `Tầng ${f} · ${WORDS[0]}`, () => lead({ code: '', name: t, floor: f, x, z }), () => go(() => stand(f, x, z, tx, tz)))));
    for (const f of FLOORS) { const h = hits.filter(r => r.floor === f); if (h.length) out.push(el('h2', '', `Tầng ${f}`), ...h.map(r => row(title(r), r.seen ? WORDS[0] : WORDS[1], () => lead(r), () => go(() => stand(f, r.x, r.z, r.mid.x, r.mid.z))))); }
    const others = Object.entries(TITLES).filter(([id, name]) => id !== ID && plain(name).includes(q)); if (others.length) out.push(el('h2', '', 'Tòa khác'), ...others.map(([id, name]) => { const d = el('div'), a = el('a', 'main', name); a.href = '?toa=' + id; d.append(a); return d; }));
    $('rows').replaceChildren(...(out.length ? out : [el('p', '', 'Không có phòng nào khớp. Thử tên hoặc số phòng khác.')]));
  }
  function picker(on) { $('picker').hidden = !on; $('pick').setAttribute('aria-expanded', on); if (on) { $('find').value = ''; rowsFor(); $('rows').scrollTop = 0; } }
  $('pick').onclick = () => picker(true); $('shut').onclick = () => picker(false); $('find').oninput = rowsFor;
  $('above').onclick = () => setMode(s.mode === 'above' ? 'walk' : 'above'); $('marks').onclick = () => { s.marks = !s.marks; mark(s.model.group, s.marks); paint(); };
  $('about').onclick = () => { const on = $('info').hidden; $('info').hidden = !on; $('about').setAttribute('aria-expanded', on); };
  $('walk').onclick = () => { s.auto = !s.auto; if (s.auto) { follow(); if (s.route?.length < 0.6) arrived(); } paint(); }; $('stop').onclick = () => { s.route = null; s.auto = false; follow(); paint(); };
  for (const b of $('floors').children) b.onclick = () => { const n = +b.dataset.floor; if (n === s.floor) return; s.auto = false; stand(n, s.x, s.z); };

  // ---------- fingers, mouse and keys ----------
  const touches = new Map(); let gap = 0, moved = 0, downAt = 0, twist = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 1) { moved = 0; downAt = e.timeStamp; } else moved = 99; gap = 0; wake(); });
  canvas.addEventListener('pointermove', e => {
    const was = touches.get(e.pointerId); if (!was) return; const dx = e.clientX - was[0], dy = e.clientY - was[1]; touches.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); wake(); if (moved < 6) return;
    if (s.mode === 'walk') { if (touches.size === 1) { s.yaw -= dx * 0.0046; s.pitch = clamp(s.pitch + dy * 0.0038, -1.2, 1.2); } return; }
    if (touches.size === 2) { const [p, q] = [...touches.values()], g = Math.hypot(p[0] - q[0], p[1] - q[1]), t = Math.atan2(q[1] - p[1], q[0] - p[0]); if (gap) { s.zoom = clamp(s.zoom * g / gap, 0.8, 7); s.az -= Math.atan2(Math.sin(t - twist), Math.cos(t - twist)); } gap = g; twist = t; }
    // Zoomed in, one finger moves the plan; zoomed out, it turns it.
    if (s.zoom > 1.3 || touches.size === 2) { const k = away() * 1.35 / H / (touches.size); s.cx = clamp(s.cx - (dx * Math.cos(s.az) + dy * Math.sin(s.az)) * k, 0, SIZE.w); s.cz = clamp(s.cz - (dy * Math.cos(s.az) - dx * Math.sin(s.az)) * k, 0, SIZE.d); } else { s.az -= dx * 0.006; s.el = clamp(s.el + dy * 0.004, 0.45, 1.5); }
  });
  const ray = new THREE.Raycaster();
  function up(e) {
    if (!touches.delete(e.pointerId)) return; gap = 0; if (e.type !== 'pointerup' || touches.size || moved > 8 || e.timeStamp - downAt > 500) return;
    ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), camera); const { direction: d, origin: o } = ray.ray;
    if (s.mode === 'above') { if (d.y > -0.05) return; const k = o.y / -d.y, x = o.x + d.x * k, z = o.z + d.z * k; if (x < -1 || z < -1 || x > SIZE.w + 1 || z > SIZE.d + 1) return; const yaw = s.yaw; stand(s.floor, x, z); s.yaw = yaw; setMode('walk'); return tip('Kéo để nhìn quanh. Dùng cần tròn hoặc chạm vào sàn để đi.'); }
    const h = s.y - s.walk.y(s.x, s.z), far = d.y < -0.04 ? Math.min(h / -d.y, 14) : 4, end = { x: o.x + d.x * far, z: o.z + d.z * far }, to = s.walk.near(end.x, end.z, 2.5); if (!to) return; const way = s.walk.path(s, to); if (way && way.length < 30) { s.auto = false; s.steps = way.points.slice(1); wake(); paint(); }
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', e => { e.preventDefault(); if (s.mode === 'above') { s.zoom = clamp(s.zoom * Math.exp(-e.deltaY * 0.0012), 0.8, 7); wake(); } }, { passive: false });
  const stick = $('stick'), knob = stick.firstElementChild, push = e => { const r = stick.getBoundingClientRect(), k = r.width / 2; let x = (e.clientX - r.left - k) / k, y = (e.clientY - r.top - k) / k; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; s.stick = [x, y]; knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`; s.steps = null; s.auto = false; wake(); }, drop = () => { s.stick = [0, 0]; knob.style.transform = ''; };
  stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); push(e); }); stick.addEventListener('pointermove', e => { if (stick.hasPointerCapture(e.pointerId)) push(e); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(t, drop);
  addEventListener('keydown', e => { if (e.key === 'Escape') picker(false); if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'q', 'e'].includes(k)) { if (e.target !== document.body && e.target !== canvas) return; e.preventDefault(); s.keys.add(k); s.steps = null; s.auto = false; wake(); } });
  addEventListener('keyup', e => s.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => s.keys.clear());

  // ---------- moving ----------
  let shown = '', drawnAt = 0;
  function tick(dt) {
    const k = s.keys, on = (...n) => n.some(i => k.has(i)) ? 1 : 0; s.yaw += (on('arrowright', 'e') - on('arrowleft', 'q')) * 1.9 * dt; if (on('arrowright', 'arrowleft', 'q', 'e')) wake();
    let fx = s.stick[0] + on('d') - on('a'), fy = -s.stick[1] + on('w', 'arrowup') - on('s', 'arrowdown'), walked = false; const l = Math.hypot(fx, fy);
    if (l > 0.12) { const v = SPEED * 1.25 * Math.min(1, l) * dt / l, dx = (Math.sin(s.yaw) * fy + Math.cos(s.yaw) * fx) * v, dz = (-Math.cos(s.yaw) * fy + Math.sin(s.yaw) * fx) * v; if (s.walk.open(s.x + dx, s.z)) s.x += dx; if (s.walk.open(s.x, s.z + dz)) s.z += dz; walked = true; }
    else {
      const path = s.auto && s.route ? s.route.points.slice(1) : s.steps;
      if (path?.length) {
        const p = path[0], dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), v = SPEED * (s.auto ? 1.15 : 1) * dt; walked = true;
        if (s.auto && d > 0.05) { // Look a little ahead, so that corners are taken in a curve.
          let far = 1.8, q = { x: s.x, z: s.z }, at = q; for (const n of path) { const g = Math.hypot(n.x - q.x, n.z - q.z); if (g >= far) { at = { x: q.x + (n.x - q.x) * far / g, z: q.z + (n.z - q.z) * far / g }; break; } far -= g; q = at = n; } const want = Math.atan2(at.x - s.x, s.z - at.z), turn = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw)); s.yaw += turn * Math.min(1, dt * 3.4); s.pitch += (-0.06 - s.pitch) * Math.min(1, dt * 2);
        }
        if (d <= v) { s.x = p.x; s.z = p.z; if (s.auto) { s.route.points.shift(); s.route.points[0] = { x: s.x, z: s.z }; } else s.steps.shift(); } else { s.x += dx / d * v; s.z += dz / d * v; if (s.auto) s.route.points[0] = { x: s.x, z: s.z }; }
      }
    }
    const y = s.walk.y(s.x, s.z) + EYE; if (Math.abs(y - s.y) > 0.002) { s.y += (y - s.y) * Math.min(1, dt * 9); wake(); }
    if (walked) {
      wake(); if (s.route?.end) { if (Math.hypot(s.route.end.x - s.x, s.route.end.z - s.z) < 0.5) { arrived(); } else if (performance.now() - drawnAt > 220) { drawnAt = performance.now(); if (s.auto) { let g = 0, p = s.route.points; for (let i = 1; i < p.length; i++) g += Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z); s.route.length = g; draw(p); } else follow(); paint(); } }
      const now = (roomAt(s.floor, s.x, s.z)?.join() || '') + (linkHere()?.name || ''); if (now !== shown) { shown = now; paint(); }
    }
  }
  function away() { const t = Math.tan(camera.fov * Math.PI / 360), side = Math.abs(Math.cos(s.az)), w = SIZE.w * side + SIZE.d * (1 - side), d = SIZE.d * side + SIZE.w * (1 - side), free = clamp((H - dock - 90) / H, 0.4, 1); return Math.max(w / (2 * t * camera.aspect), d / (2 * t * free)) * 1.16 / s.zoom; }
  function frame(now, force) {
    const dt = Math.min(0.06, (now - s.last) / 1000 || 0.016); s.last = now; if (!force && now > s.awake) return; if (s.mode === 'walk') tick(dt);
    const above = s.mode === 'above', fov = above ? 40 : W < H ? 78 : 64; if (camera.fov !== fov) { camera.fov = fov; }
    camera.near = above ? 1 : 0.06; camera.setViewOffset(W, H, 0, above ? (dock - 80) / 2 : dock * 0.35, W, H);
    if (above) { const d = away(); camera.position.set(s.cx + Math.sin(s.az) * Math.cos(s.el) * d, Math.sin(s.el) * d, s.cz + Math.cos(s.az) * Math.cos(s.el) * d); camera.lookAt(s.cx, 0, s.cz); me.position.set(s.x, 3.2, s.z); me.rotation.y = -s.yaw; const px = 2 * Math.tan(fov * Math.PI / 360) / H, metre = 1 / (px * d); for (const l of s.model.labels.children) { const u = l.userData; l.visible = u.small * metre > 16 && u.wide * metre > 26; l.scale.set(46 * px, 17 * px, 1); } }
    else { camera.position.set(s.x, s.y, s.z); camera.lookAt(s.x + Math.sin(s.yaw) * Math.cos(s.pitch), s.y + Math.sin(s.pitch), s.z - Math.cos(s.yaw) * Math.cos(s.pitch)); }
    if (beacon.visible && !calm.matches) { pole.scale.x = pole.scale.z = 1 + Math.sin(now / 320) * 0.12; wake(60); }
    renderer.render(scene, camera);
  }
  function layout() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); wake(); }
  addEventListener('resize', layout); layout();
  // #M205 opens at that room; without it the visit starts in the great hall.
  function open() { const id = decodeURIComponent(location.hash.slice(1)).toLowerCase(), r = list.find(i => i.id.toLowerCase() === id); if (r) stand(r.floor, r.x, r.z, r.mid.x, r.mid.z); else { const [, f, x, z, tx, tz] = SIGHTS[0]; stand(f, x, z, tx, tz); } }
  addEventListener('hashchange', () => { s.route = null; s.auto = false; setMode('walk'); open(); }); open(); tip('Kéo để nhìn quanh. Dùng cần tròn hoặc chạm vào sàn để đi.', 7000);
  if (window.INSIDE_TEST) window.inside = { s, frame, stand, setMode, lead, tick, renderer, list, paint, SIGHTS, LINKS, change, roomAt, idOf, FLOORS }; else renderer.setAnimationLoop(t => frame(t)); frame(performance.now(), true);
}
start().catch(e => { console.error(e); $('where').textContent = 'Không dựng được mô hình. Hãy tải lại trang.'; });
