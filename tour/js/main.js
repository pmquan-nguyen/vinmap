// The visit: pick a shop, look at its front, walk in, or look down into it.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { SHOPS } from './shops.js';
import { asShop } from './model.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), EYE = 1.6;

async function start() {
  // Models made from data. Those built by hand from photos win.
  const get = f => fetch(f).then(r => r.ok ? r.json() : [], () => []), more = window.TOUR_DATA ? await get(window.TOUR_DATA) : (await Promise.all(['photos.json', 'models.json'].map(get))).flat();
  const mine = new Set(SHOPS.map(p => p.place)); for (const m of more) if (!mine.has(m.id) || window.TOUR_DATA) { SHOPS.push(asShop(m)); mine.add(m.id); }
  const canvas = $('view');
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch { $('where').textContent = 'Trình duyệt này không vẽ được 3D. Hãy thử Chrome hoặc Safari mới.'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  // The signs are drawn once, so their typefaces have to be here first.
  await Promise.race([Promise.all(['800 40px "Be Vietnam Pro"', '600 40px "Be Vietnam Pro"', '700 40px "Charm"', '800 40px "Baloo 2"', '700 40px "Oswald"'].map(f => document.fonts.load(f, 'Phở Quán Hải Sản'))), new Promise(r => setTimeout(r, 4000))]).catch(() => {});

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120), sky = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.normalBias = 0.04; sun.shadow.radius = 4; sun.position.set(-9, 16, 14); scene.add(sky, sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshLambertMaterial()); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; ground.receiveShadow = true; scene.add(ground);

  const s = { shop: null, kit: null, mode: 'front', night: true, marks: false, az: 0, el: 0.1, zoom: 1, yaw: 0, pitch: 0, pos: V(0, 2, 10), look: V(0, 2, 0), move: null, awake: 0 };
  const wake = (ms = 400) => { s.awake = Math.max(s.awake, performance.now() + ms); };
  let W = 1, H = 1, tipTimer;
  const tip = (text, ms = 5000) => { $('tip').textContent = text; clearTimeout(tipTimer); tipTimer = setTimeout(() => { $('tip').textContent = ''; }, ms); };

  // ---------- where the camera goes ----------
  // Distance at which a box of w by h fits between the header and the dock.
  function reach(w, h) { const t = Math.tan(camera.fov * Math.PI / 360), free = clamp((H - 235) / H, 0.4, 1); return Math.max(w / (2 * t * camera.aspect), h / (2 * t * free)) * 1.03; }
  function orbit() {
    const f = s.shop.frame, r = s.shop.room, above = s.mode === 'above', at = above ? V(0, 0.4, -r.d * 0.3) : V(0, f.y, 0);
    const d = (above ? Math.max(reach(r.w + 1, r.d + 1.5), 9) : reach(f.w, f.h)) / s.zoom + (above ? 0 : 1);
    return { pos: V(at.x + Math.sin(s.az) * Math.cos(s.el) * d, Math.max(0.5, at.y + Math.sin(s.el) * d), at.z + Math.cos(s.az) * Math.cos(s.el) * d), look: at };
  }
  const facing = () => V(s.pos.x + Math.sin(s.yaw) * Math.cos(s.pitch), s.pos.y + Math.sin(s.pitch), s.pos.z - Math.cos(s.yaw) * Math.cos(s.pitch));
  // Moves through the points in turn. The view swings to where it ends.
  function glide(points, look, ms, done) {
    if (calm.matches || !s.ready) ms = 0;
    const path = [s.pos.clone(), ...points], len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + path[i].distanceTo(path[i - 1]));
    s.move = { path, len, from: s.look.clone(), look, t0: performance.now(), ms, done }; wake(ms + 200);
  }
  function glideFrame(now) {
    const m = s.move, u = m.ms ? clamp((now - m.t0) / m.ms, 0, 1) : 1, e = u * u * (3 - 2 * u), total = m.len.at(-1), at = e * total;
    let i = 1; while (i < m.len.length - 1 && m.len[i] < at) i++;
    s.pos.lerpVectors(m.path[i - 1], m.path[i], total ? (at - m.len[i - 1]) / Math.max(1e-6, m.len[i] - m.len[i - 1]) : 1); s.look.lerpVectors(m.from, m.look, e);
    if (u === 1) { s.move = null; m.done?.(); }
  }

  // ---------- walking ----------
  const inside = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  function floorAt(x, z) { const r = s.kit.walks.filter(r => inside(r, x, z)); return r.length ? Math.max(...r.map(r => r.y)) : null; }
  const open = (x, z) => floorAt(x, z) !== null && !s.kit.blocks.some(b => Math.hypot(b.x - x, b.z - z) < b.r);
  // The free spot nearest to where the finger pointed.
  function freeSpot(x, z) { for (let r = 0; r < 3; r += 0.15) for (let a = 0; a < 12; a++) { const px = x + Math.cos(a * 0.524) * r, pz = z + Math.sin(a * 0.524) * r; if (open(px, pz)) return { x: px, z: pz }; } return null; }
  function walkTo(p) {
    const q = freeSpot(p.x, p.z); if (!q) return; const door = s.kit.door, out = z => z > door[1], stops = [];
    if (out(s.pos.z) !== out(q.z)) stops.push(V(door[0], (floorAt(door[0], door[1] - 0.6) ?? 0) + EYE, door[1]));
    const end = V(q.x, floorAt(q.x, q.z) + EYE, q.z), far = s.pos.distanceTo(end);
    if (far < 0.05) return;
    const dir = facing().sub(s.pos); glide([...stops, end], end.clone().add(dir), clamp(far * 380, 350, 2600));
  }
  function enter() {
    const k = s.kit, side = s.shop.id === 'chop-coffee', y = floorAt(0, -1.2) + EYE, end = side ? V(1.7, floorAt(1.7, -1.25) + EYE, -1.25) : (() => { const q = freeSpot(k.door[0], Math.min(-0.5, k.door[1] - 0.6)); return V(q.x, y, q.z); })();
    const mid = { x: 0, z: -(s.shop.room.d - 1) * 0.75 }; s.yaw = side ? -1.45 : clamp(Math.atan2(mid.x - end.x, Math.max(0.6, end.z - mid.z)), -0.9, 0.9); s.pitch = -0.08; const from = s.pos.clone(), look = V(end.x + Math.sin(s.yaw), end.y - 0.06, end.z - Math.cos(s.yaw)), path = side ? [V(4.2, 1.65, 2.5), V(3.9, 1.65, -1.2), end] : [V(k.door[0], EYE + 0.4, 4.6), V(k.door[0], y, k.door[1] + 0.9), end];
    s.pos.copy(from); glide(path, look, 3600, () => tip('Chạm vào sàn để bước tới. Kéo để nhìn quanh.'));
  }
  function setMode(mode, first) {
    const was = s.mode; s.mode = mode; s.zoom = 1; s.marksShown = null;
    if (mode === 'inside') { if (first || was === 'above') { s.az = 0; s.el = 0.1; s.mode = 'front'; const o = orbit(); s.mode = 'inside'; if (was === 'above' || first) { s.pos.copy(o.pos); s.look.copy(o.look); } } enter(); }
    else { s.az = mode === 'above' ? -0.55 : s.shop.id === 'chop-coffee' ? 0.3 : -0.28; s.el = mode === 'above' ? 0.95 : 0.09; const o = orbit(), via = was === 'inside' && mode === 'front' ? [V(s.kit.door[0], s.pos.y, s.kit.door[1] + 0.3)] : []; glide([...via, o.pos], o.look, first ? 0 : 1600); tip(mode === 'above' ? 'Mái và tầng trên đã được nhấc ra.' : 'Kéo để xoay, chụm hai ngón để phóng to.', 3500); }
    paint();
  }

  // ---------- state to screen ----------
  function light() {
    const n = s.night; scene.background = new THREE.Color(n ? '#1d2c49' : '#a9d8ef'); scene.fog = new THREE.Fog(scene.background, 28, 60); ground.material.color.set(n ? '#46536b' : '#b7b5a6');
    sky.color.set(n ? '#7f9bd6' : '#ffffff'); sky.groundColor.set(n ? '#5a4c44' : '#d8cbb8'); sky.intensity = n ? 1.15 : 2.1; sun.color.set(n ? '#9db4ea' : '#fff3dc'); sun.intensity = n ? 0.55 : 2.2;
  }
  function paint() {
    const p = s.shop; s.marks &&= p.basis !== 'illustrative'; $('name').textContent = p.name; $('where').textContent = [p.basis === 'illustrative' ? 'Minh họa' : 'Theo ảnh', p.where].filter(Boolean).join(' · '); $('seen').textContent = p.seen; $('guessed').textContent = p.guessed;
    $('map').href = '../index.html#' + encodeURIComponent(p.place); const a = $('source').querySelector('a'); a.hidden = !p.source; a.previousSibling.textContent = 'Mô hình tự dựng, không dùng ảnh gốc. Kích thước là ước lượng.' + (p.source ? ' Nguồn tham khảo: ' : ''); if (p.source) { a.textContent = p.source[0]; a.href = p.source[1]; }
    for (const b of $('modes').querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === s.mode);
    $('real').hidden = $('marks').hidden = p.basis === 'illustrative'; $('about').textContent = p.basis === 'illustrative' ? 'Mô hình minh họa' : 'Thật hay đoán?';
    $('time').textContent = s.night ? 'Ban ngày' : 'Buổi tối'; $('marks').setAttribute('aria-pressed', s.marks);
    s.kit.show({ above: s.mode === 'above', night: s.night, marks: s.marks }); light(); renderer.shadowMap.needsUpdate = true; wake();
  }
  function open3d(p, first) {
    if (s.kit) { scene.remove(s.kit.group); s.kit.dispose(); }
    const k = new Kit(); p.build(k); k.finish(); scene.add(k.group); s.kit = k; s.shop = p; s.night = p.night; s.move = null;
    const o = (s.mode = 'front', orbit()); s.pos.copy(o.pos); s.look.copy(o.look); setMode('front', true); s.ready = true; if (!first) history.replaceState(null, '', '#' + encodeURIComponent(p.place));
  }
  // The list of shops. Those modelled from photos come first.
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), photo = p => p.basis !== 'illustrative';
  const sorted = [...SHOPS].sort((a, b) => photo(b) - photo(a) || a.name.localeCompare(b.name, 'vi'));
  function list() {
    const q = plain($('find').value.trim()), hits = sorted.filter(p => plain(p.name + ' ' + p.where).includes(q));
    $('shops').replaceChildren(...hits.map(p => { const b = document.createElement('button'), n = document.createElement('span'), i = document.createElement('small'); n.textContent = p.name; i.textContent = photo(p) ? 'Theo ảnh' : 'Minh họa'; b.append(n, i); b.className = photo(p) ? 'photo' : ''; b.setAttribute('aria-pressed', p === s.shop); b.onclick = () => { picker(false); open3d(p); }; return b; }));
    if (!hits.length) { const e = document.createElement('p'); e.textContent = 'Không có quán nào khớp. Thử từ khác.'; $('shops').append(e); }
  }
  function picker(on) { $('picker').hidden = !on; $('pick').setAttribute('aria-expanded', on); if (on) { $('find').value = ''; list(); $('shops').scrollTop = 0; } }
  $('pick').onclick = () => picker(true); $('shut').onclick = () => picker(false); $('find').oninput = list; addEventListener('keydown', e => { if (e.key === 'Escape') picker(false); });
  for (const b of $('modes').querySelectorAll('[data-mode]')) b.onclick = () => setMode(b.dataset.mode);
  $('time').onclick = () => { s.night = !s.night; paint(); };
  $('marks').onclick = () => { s.marks = !s.marks; paint(); };
  $('about').onclick = () => { const on = $('info').hidden; $('info').hidden = !on; $('about').setAttribute('aria-expanded', on); };
  const named = () => SHOPS.find(p => ['#' + p.id, '#' + p.place].includes(decodeURIComponent(location.hash)));
  addEventListener('hashchange', () => { const p = named(); if (p && p !== s.shop) open3d(p, true); });

  // ---------- fingers, mouse and keys ----------
  const touches = new Map(); let gap = 0, moved = 0, downAt = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 1) { moved = 0; downAt = e.timeStamp; } else moved = 99; gap = 0; wake(); });
  canvas.addEventListener('pointermove', e => {
    const was = touches.get(e.pointerId); if (!was) return;
    const dx = e.clientX - was[0], dy = e.clientY - was[1]; touches.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); wake();
    if (moved < 6 || s.move && s.mode !== 'inside') return;
    if (touches.size === 2) { const [a, b] = [...touches.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap && s.mode !== 'inside') s.zoom = clamp(s.zoom * g / gap, 0.75, 3); gap = g; return; }
    if (s.mode === 'inside') { if (s.move) return; s.yaw -= dx * 0.0045; s.pitch = clamp(s.pitch + dy * 0.0035, -1, 0.9); }
    else { s.az -= dx * 0.006; s.el += dy * 0.005; if (s.mode === 'front') { s.az = clamp(s.az, -1.25, 1.25); s.el = clamp(s.el, -0.02, 0.7); } else s.el = clamp(s.el, 0.45, 1.45); }
  });
  const ray = new THREE.Raycaster();
  function up(e) {
    if (!touches.delete(e.pointerId)) return; gap = 0;
    if (e.type !== 'pointerup' || touches.size || moved > 8 || e.timeStamp - downAt > 500 || s.mode !== 'inside' || s.move) return;
    ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), camera); const d = ray.ray.direction, o = ray.ray.origin;
    // A tap above the horizon means "that way", so walk a few steps.
    const far = d.y < -0.05 ? Math.min(EYE / -d.y, 7) : 2.5; walkTo({ x: o.x + d.x * far, z: o.z + d.z * far });
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (s.mode !== 'inside') { s.zoom = clamp(s.zoom * Math.exp(-e.deltaY * 0.0012), 0.75, 3); wake(); } }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const turn = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key], step = { ArrowUp: 1, w: 1, ArrowDown: -1, s: -1 }[e.key]; if (!turn && !step) return; e.preventDefault(); if (s.move) return;
    if (s.mode !== 'inside') { s.az = s.mode === 'front' ? clamp(s.az + (turn || 0) * 0.12, -1.25, 1.25) : s.az + (turn || 0) * 0.12; s.el = clamp(s.el + (step || 0) * 0.08, s.mode === 'front' ? 0 : 0.45, s.mode === 'front' ? 0.7 : 1.45); }
    else if (turn) s.yaw += turn * 0.16; else walkTo({ x: s.pos.x + Math.sin(s.yaw) * step * 0.9, z: s.pos.z - Math.cos(s.yaw) * step * 0.9 });
    wake();
  });

  function layout() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); wake(); }
  addEventListener('resize', layout);
  function frame(now, force) {
    if (!force && now > s.awake) return;
    if (s.move) glideFrame(now); else if (s.mode === 'inside') s.look.copy(facing()); else { const o = orbit(); s.pos.copy(o.pos); s.look.copy(o.look); }
    // Wider inside, and the picture sits in the free space above the dock when outside.
    const fov = s.mode === 'inside' ? (W < H ? 74 : 62) : 42; if (camera.fov !== fov) { camera.fov = s.move && !force ? lerp(camera.fov, fov, 0.08) : fov; if (Math.abs(camera.fov - fov) < 0.2) camera.fov = fov; else wake(); }
    camera.setViewOffset(W, H, 0, s.mode === 'inside' ? 20 : 38, W, H); camera.position.copy(s.pos); camera.lookAt(s.look); scene.fog.near = Math.max(28, s.pos.length() + 12); scene.fog.far = scene.fog.near + 32; renderer.render(scene, camera);
  }
  camera.fov = 42; layout(); open3d(named() || SHOPS[0], true);
  if (window.TOUR_TEST) window.tour = { s, frame, setMode, open3d, SHOPS, walkTo, renderer, paint, open }; else renderer.setAnimationLoop(t => frame(t));
  frame(performance.now(), true);
}
start().catch(e => { console.error(e); $('where').textContent = 'Không dựng được mô hình. Hãy tải lại trang.'; });
