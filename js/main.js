import { followDaylight } from './daylight.js';
import * as THREE from 'three';
import { loadMap } from './data.js';
import { World } from './world.js';
import { Router } from './route.js';
import { Navigator } from './nav.js';
import { RouteLine, Marker, Sign, handlebars } from './overlay.js';
import { MapView } from './gestures.js';
import { Labels, icon } from './labels.js';
import { shopKind } from './shops.js';
import { Venues, Cutaway } from './venues.js';
import { Rider } from './rider.js';
import { Sound } from './sound.js';
import { Tilt } from './tilt.js';
import { Compass } from './compass.js';
import { readHours, openState, clockOf, weekRows, vietnamNow } from './hours.js';
import { readPoint } from './find.js';
import { Assistant } from './assistant.js';
import { index, matcher, isQuestion, areaIn, ZONES } from './search.js';
import { Regions } from './regions.js';
import { toLonLat, toWorld, dist, clamp, lerp, angleDiff, heading } from './geo.js';
import { t, nameOf, noteOf, useOf, metres, plain, lang, setLang, store } from './i18n.js';

// Buildings that can be walked through, see inside/: theatre, library, sports complex and Building M.
const INSIDE = { 'b:vinuni-phase2-M': 'M', 'vinuni-library': 'A', 'vinuni-auditorium': 'B', 'vinuni-sports': 'K', 'vinuni-tower': 'I', 'vinuni-dorm': 'J', 'vinuni-building-c': 'C', 'vinuni-building-e': 'E', 'vinuni-building-f': 'F', 'vinuni-building-g': 'G' };

const $ = id => document.getElementById(id), body = document.body, RAD = Math.PI / 180;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ARROWS = {
  left: 'M34 42V24a6 6 0 00-6-6H8M18 7L7 18l11 11', right: 'M14 42V24a6 6 0 016-6h20M30 7l11 11-11 11', slight_left: 'M32 43V29L14 11M13 26V10h16', slight_right: 'M16 43V29l18-18M35 26V10H19',
  uturn: 'M34 43V18a10 10 0 00-20 0v18M5 27l9 10 9-10', straight: 'M24 43V7M11 20L24 7l13 13', arrive: 'M24 44S9 29 9 18a15 15 0 0130 0c0 11-15 26-15 26zM24 13v10',
};

async function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $('map'), antialias: true, stencil: true, powerPreference: 'high-performance' }); }
  catch { return fail('noGl'); }
  let map;
  try { map = await loadMap(p => { $('bar').value = p * 0.8; }); }
  catch (e) { console.error(e); return fail('loadFail'); }
  await Promise.race([document.fonts.load('800 40px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

  let built = 0; const world = await new World(map).build(() => { $('bar').value = 0.8 + Math.min(0.19, ++built * 0.015); return new Promise(r => setTimeout(r)); }), scene = world.scene;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 9000); scene.add(camera);
  renderer.localClippingEnabled = true; renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false;
  // Sharp when the map rests, a little softer while it moves, which keeps the movement smooth.
  let quality = Math.min(devicePixelRatio, 2), moving = false, movedAt = 0;
  const pixels = () => moving ? Math.min(quality, 1.5) : quality;

  const config = map.config, begin = toWorld(config.start.at);
  const nav = new Navigator(world, { ...begin, heading: config.start.heading * RAD });
  const routers = {}, router = m => routers[m] ??= new Router(map.roads, map.gates, m);
  const line = new RouteLine(scene), marker = new Marker(scene), sign = new Sign(scene), bars = handlebars(), rider = new Rider(scene), sound = new Sound(store.get('sound') !== '0'), tilt = new Tilt(), compass = new Compass();
  bars.position.set(0, -0.44, -0.78); camera.add(bars);

  const s = { view: 'above', mode: 'browse', vehicle: store.get('vehicle') === 'foot' ? 'foot' : 'motorbike', dest: null, moved: false, finding: false, asked: null, cat: 'all', area: null, yaw: 0, pitch: 0, routes: {}, voice: store.get('voice') === '1', bend: 0, hands: 0, arrows: false };
  let W = 1, H = 1, shift = { x: 0, y: 0 }, slid = { x: 0, y: 0 }, awake = 0, ways = null;
  const wake = (ms = 600) => { awake = Math.max(awake, performance.now() + ms); };

  // ---------- views ----------
  const view = new MapView(camera, $('stage'), world.bounds);
  view.addEventListener('change', e => wake((e.detail || 0) + 800));
  view.addEventListener('touch', () => { s.held = true; $('search').blur(); if (s.mode === 'browse' && s.finding) { if (!$('search').value.trim()) leave(); else if (size() === 'tall') resize('low'); } if (s.legend) { s.legend = false; paintLegend(); } wake(); });
  view.addEventListener('tap', () => { if (s.mode === 'browse' && size() === 'mid') resize('low'); });
  view.addEventListener('pick', e => { if (s.mode !== 'nav') choose(e.detail.pick); });
  view.addEventListener('look', ({ detail: { dx, dy } }) => { if (rider.busy) return; s.yaw = clamp(s.yaw - dx * 0.004, -2.6, 2.6); s.pitch = clamp(s.pitch + dy * 0.003, -0.6, 0.9); wake(); });
  // Holding a finger on the ground offers that point as the destination. Its card can also make it the start.
  view.addEventListener('hold', ({ detail: p }) => { if (s.mode !== 'nav' && !outside(p)) choose(pointAt(p)); });
  // How far a point lies outside the mapped area, or 0.
  const outside = p => { const b = world.bounds; return Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.z0 - p.z, 0, p.z - b.z1)); };
  // A destination that is no place on the map: named after the building it is in, with what is close by.
  function pointAt({ x, z }) {
    const [lon, lat] = toLonLat({ x, z }), b = world.buildingAt({ x, z }), road = world.roadNear({ x, z }, 60)?.road.name, at = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    return { id: 'point:' + at, category: 'point', x, z, roof: b?.height || 0, name: b?.name || '', name_en: b?.name_en || '', at, near: b?.name ? '' : road || '' };
  }
  function startHere() {
    const p = s.dest, back = s.before;
    nav.pos = { x: p.x, z: p.z }; s.moved = true; ways = null; toast(t('moved')); if (back) choose(back); else clear();
  }

  const flyTo = (target, d, b, tilt = 0.9, ms = 900) => view.fly({ x: target.x, z: target.z, d, b, tilt }, calm.matches ? 0 : ms);
  const bearingNow = () => view.at.b;
  function fit(points) {
    const b = bearingNow(), c = Math.cos(b), n = Math.sin(b);
    const u = points.map(p => p.x * c + p.z * n), v = points.map(p => -p.x * n + p.z * c);
    const mid = a => (Math.min(...a) + Math.max(...a)) / 2, span = a => Math.max(...a) - Math.min(...a);
    const mu = mid(u), mv = mid(v), free = { w: W - 2 * Math.abs(shift.x) - Math.min(190, W * 0.38), h: H - low - (s.mode === 'nav' ? 210 : 150) };
    const k = 2 * Math.tan(25 * RAD) / H;
    const d = Math.max(span(u) / (k * Math.max(free.w, 160)), span(v) * 0.85 / (k * Math.max(free.h, 140)), 220) * 1.12;
    flyTo({ x: mu * c - mv * n, z: mu * n + mv * c }, Math.min(d, 3100), b, 0.72);
  }
  const street = () => s.vehicle === 'foot' ? 'walk' : 'drive';
  function setView(v) {
    s.view = v; body.dataset.view = v; s.yaw = s.pitch = 0;
    view.above = marker.g.visible = v === 'above'; bars.visible = v === 'drive'; if (v !== 'drive') rider.stop(); letGoGas();
    bars.scale.setScalar(W < H ? 0.8 : 1); camera.fov = v === 'above' ? 50 : W < H ? 72 : 62; camera.updateProjectionMatrix();
    if (v === 'above') flyTo(nav.pos, 420, nav.heading, 0.85, 0);
    paint(); wake();
  }

  // The view from above during a trip: close, turned the way you go, with the position in the lower part and the road ahead over it.
  function follow(on, at) { s.follow = on; s.held = false; if (on) s.lock = { d: s.vehicle === 'foot' ? 130 : 190, tilt: 0.55 }; if (at) followFrame(1e3); paintTools(); wake(); }
  function followFrame(dt) {
    const v = view.at, aim = d => ({ x: nav.pos.x + Math.sin(nav.heading) * d * 0.16, z: nav.pos.z - Math.cos(nav.heading) * d * 0.16 });
    if (view.touching || view.glide || view.flight) return;
    if (s.held) {
      // After a gesture: a new zoom is kept, but a map that was dragged away stays where it was put.
      s.held = false; if (view.dragged || dist(v, aim(v.d)) > v.d * 0.25 || Math.abs(angleDiff(v.b, nav.heading)) > 0.5) return follow(false);
      s.lock = { d: v.d, tilt: v.tilt };
    }
    const k = 1 - Math.exp(-dt * 4), to = aim(s.lock.d);
    v.x = lerp(v.x, to.x, k); v.z = lerp(v.z, to.z, k); v.d = lerp(v.d, s.lock.d, k); v.tilt = lerp(v.tilt, s.lock.tilt, k); v.b = angleDiff(0, v.b + angleDiff(v.b, nav.heading) * (1 - Math.exp(-dt * 2.5)));
  }
  function cameraFrame(dt, now) {
    if (s.view === 'above') {
      if (s.mode === 'nav' && s.follow) followFrame(dt);
      view.frame(dt, now);
      const d = view.at.d;
      camera.near = Math.max(1, d / 60); camera.far = 9000; world.follow(camera, view.at, Math.min(1000, 160 * 1.3 ** Math.ceil(Math.max(0, Math.log(d / 200) / Math.log(1.3)))));
      marker.g.position.set(nav.pos.x, 0, nav.pos.z); marker.face(compass.value, nav, dt);
      marker.g.scale.setScalar(Math.max(3, d * 0.021));
      line.update(now / 1000, Math.max(5, d * 0.0105), nav.running ? nav.at : 0, true);
    } else {
      const drive = s.view === 'drive', r = nav.route;
      // High enough to see where the blue line goes, and higher still when a turn is near.
      const gap = nav.running && r && !nav.arrived ? r.next(nav.at).at - nav.at : 1e3;
      s.rise = lerp(s.rise ?? 0, clamp((85 - gap) / 45, 0, 1), 1 - Math.exp(-dt * 1.6));
      const eye = drive ? 3.5 + 1.7 * s.rise : 2.4 + 0.8 * s.rise; let back = drive ? 3 + 1.5 * s.rise : 1;
      while (back > 0.6 && world.buildingAt({ x: nav.pos.x - Math.sin(nav.heading) * back, z: nav.pos.z + Math.cos(nav.heading) * back })) back -= 0.6;
      if (nav.running && !view.touching) { const k = Math.exp(-dt * 1.2); s.yaw *= k; s.pitch *= k; }
      let h = nav.heading + s.yaw;
      if (nav.arrived && s.dest && dist(nav.pos, s.dest) > 1) { s.turn = angleDiff(0, (s.turn ?? 0) + angleDiff(nav.heading + (s.turn ?? 0), heading(camera.position, s.dest)) * (1 - Math.exp(-dt * 2))); h += s.turn; } else s.turn = 0;
      const lean = drive ? 0.17 + 0.07 * s.rise : 0.1 + 0.05 * s.rise;
      camera.position.set(nav.pos.x - Math.sin(nav.heading) * back, eye, nav.pos.z + Math.cos(nav.heading) * back);
      if (drive) {
        rider.update(dt, nav.pos, nav.heading, nav.speed, s.bend);
        // Through the rider's eyes the whole bike comes up, or swings round.
        camera.position.y += rider.lift * 0.35; h += rider.slide * 0.6;
      }
      camera.rotation.set(-lean + s.pitch + (drive ? rider.lift * 0.62 : 0), -h, drive ? -s.bend * 0.13 - rider.slide * 0.2 : 0, 'YXZ');
      if (drive) {
        bars.rotation.z = -s.bend * 0.3 + rider.slide * 0.45; bars.position.y = -0.44 + rider.lift * 0.17; rider.watch(camera, nav.pos, nav.heading, dt, world); bars.visible = rider.mix < 0.05;
        const fov = (W < H ? 72 : 62) + clamp((nav.speed - 11) * 0.9, 0, 12) * (1 - rider.mix) - 12 * rider.mix; if (Math.abs(fov - camera.fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
      }
      camera.near = 0.1; camera.far = 1150;
      world.follow(camera, { x: nav.pos.x + Math.sin(h) * 90, z: nav.pos.z - Math.cos(h) * 90 }, 170);
      line.update(now / 1000, drive ? 1.8 : 1.1, nav.running ? nav.at - back - 1 : 0, false);
    }
    camera.aspect = W / H;
    // Slide to the middle of the free part of the screen, but never under a finger.
    if (!view.touching || s.view !== 'above') { const k = s.view === 'above' && !calm.matches ? 1 - Math.exp(-dt * 10) : 1; slid.x = lerp(slid.x, shift.x, k); slid.y = lerp(slid.y, shift.y, k); }
    camera.setViewOffset(W, H, s.view === 'above' ? -slid.x : 0, slid.y, W, H);
    if (s.dest) sign.update(s.dest.pin || s.dest, s.dest.pinRoof ?? s.dest.roof, camera, s.view === 'above', now / 1000, W < H);
  }

  // ---------- location, only after asking ----------
  const withGps = then => assistant.consent(nav.watch != null || store.get('gpsOk') === '1', asked => { if (asked) store.set('gpsOk', '1'); then(); });
  // Turning it off also forgets where the person was and that they agreed.
  function gpsOff() {
    nav.stopGps(); compass.stop(); s.located = s.pending = false; nav.speed = 0; store.set('gpsOk', '0'); nav.pos = { x: begin.x, z: begin.z }; s.moved = false; ways = null; assistant.lock(false);
    if (s.dest) plan(); paint(); wake();
  }
  const toggleGps = () => nav.watch != null ? gpsOff() : withGps(() => { toast(t('gpsWait'), 20000); compass.start(); nav.startGps(); });
  const startName = () => t(nav.source === 'gps' ? 'me' : s.moved ? 'chosen' : 'campus');

  // ---------- text on the map ----------
  const describe = p => { p.shop = shopKind(p); p.week = readHours(p.opening_hours); if (/^(https?:|unnamed$)/i.test(p.address)) p.address = ''; };
  map.places.forEach(describe);
  const labels = new Labels($('labels'), d => choose(d), world);
  function buildLabels() {
    buildings.length = 0;
    const items = [], roof = p => { const b = world.buildingAt(p); return b ? b.height : 0; };
    for (const p of map.places) {
      const v = p.venue, mall = p.inside?.startsWith('Vincom'); p.roof = roof(p);
      // The pin stands in front of the shop, just above its sign.
      p.pin = v ? { x: v.x + v.nx, z: v.z + v.nz } : { x: p.x, z: p.z }; p.pinRoof = v ? v.y : p.roof;
      if (mall && !v) continue;
      items.push({ type: 'place', data: p, ...p.pin, y: v ? v.y + 5.2 : p.pinRoof + 0.5, rank: (mall ? 30 : 50) + (p.data_confidence || 0), far: mall ? 260 : 1500, near: 130, pick: true });
    }
    for (const l of map.landmarks) {
      const site = l.kind === 'construction_site', cluster = l.kind === 'tower_cluster', lake = l.kind === 'lake', crane = site && map.areas.find(a => a.id === l.osm_id)?.crane;
      if (crane) Object.assign(l, crane);
      l.category = 'landmark'; l.roof = crane ? 60 : cluster ? 8 : Math.max(l.building?.height || 0, Number(l.height) || 0, l.model?.[0].part === 'arch' ? l.model[0].height : 0);
      items.push({ type: cluster ? 'zone' : lake ? 'water' : 'landmark', data: l, x: l.x, z: l.z, y: cluster ? 95 : l.roof + (lake ? 0 : 4), rank: cluster ? 78 : lake ? 40 : l.id === 'vinuni-tower' || l.id === 'vincom-mega-mall' ? 90 : site ? 45 : 60,
        from: cluster ? 600 : 0, far: /^(vinuni-(building|sports|stand|rose|front|north|dorm|amphi|stadium)|vinschool|hai-au-parking)/.test(l.id) ? 1100 : 6000, near: 0 });
    }
    const seen = new Set(map.landmarks.flatMap(l => [l.name, l.name_en].map(plain))), lakes = new Set(map.landmarks.map(l => l.osm_id));
    for (const b of map.buildings) {
      if (!b.name || seen.has(plain(b.name)) || b.campus && map.landmarks.some(l => l.building?.campus && l.name.match(/Tòa [A-Z]\b/)?.[0] === b.name)) continue;
      seen.add(plain(b.name));
      const d = { id: 'b:' + b.id, name: b.name, name_en: b.name_en, category: 'building', ...b.center, roof: b.height, use: b.use, use_vi: b.use_vi, use_en: b.use_en, rough: b.rough, status: b.status };
      buildings.push(d); items.push({ type: 'building', data: d, x: d.x, z: d.z, y: b.height + 2, rank: b.use ? 59 : 20 + b.height / 100, far: b.use ? 1100 : 700, near: 0 });
    }
    // Neighbourhood names, placed at the middle of what carries the name.
    const groups = new Map(), join = (n, p) => { if (!groups.has(n)) groups.set(n, []); groups.get(n).push(p); };
    for (const r of map.roads) { const m = r.name.match(/^(Ngọc Trai|San Hô|Sao Biển|Hải Âu|Biển Hồ) \d/); if (m) join('Khu ' + m[1], r.pts[r.pts.length >> 1]); }
    for (const [name, p] of groups) items.push({ type: 'zone', data: { name, name_en: name.replace('Khu ', '') }, x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length, y: 12, rank: 70, from: 750, far: 6000, near: 0 });
    for (const p of map.stops) if (p.name) items.push({ type: 'stop', data: p, x: p.x, z: p.z, y: 3.4, rank: 12, far: 330, near: 90 });
    const roads = new Map();
    for (const r of map.roads) if (r.name && !r.walkOnly) for (let i = 1; i < r.pts.length; i++) { const l = dist(r.pts[i - 1], r.pts[i]); if (l > (roads.get(r.name)?.l || 25)) roads.set(r.name, { l, a: r.pts[i - 1], b: r.pts[i] }); }
    for (const [name, { a, b }] of roads) items.push({ type: 'road', data: { name }, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: 0, rank: 10, far: 900 });
    for (const a of map.areas) if (a.name && a.kind === 'water' && !lakes.has(a.id)) { const c = a.outer.reduce((m, p) => ({ x: m.x + p.x / a.outer.length, z: m.z + p.z / a.outer.length }), { x: 0, z: 0 }); items.push({ type: 'water', data: a, ...c, y: 0, rank: 30, far: 3000 }); }
    labels.set(items);
  }
  const buildings = [], streets = [];
  // One entry for each street name, at the middle of the street.
  function addStreets(roads) {
    const by = new Map(); for (const r of roads) if (r.name) { if (!by.has(r.name)) by.set(r.name, []); by.get(r.name).push(...r.pts); }
    for (const [name, pts] of by) {
      const c = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, z: a.z + p.z / pts.length }), { x: 0, z: 0 }), p = pts.reduce((a, q) => dist(q, c) < dist(a, c) ? q : a);
      streets.push({ id: 'street:' + name, name: name[0].toUpperCase() + name.slice(1), category: 'street', x: p.x, z: p.z, roof: 0 });
    }
  }
  addStreets(map.roads); buildLabels();
  // Places people name in a question, such as "VinUni", "Vincom" or "S2.05".
  const spots = [];
  function fillSpots() {
    spots.length = 0; spots.push({ names: ['VinUni', 'VinUniversity', 'Vin Uni', 'trường VinUni', 'campus'], x: begin.x, z: begin.z, place: map.landmarks.find(l => l.id === 'vinuni-tower') });
    const also = { 'vincom-mega-mall': ['Vincom', 'Mega Mall', 'mall'], 'vinuni-dorm': ['ký túc xá VinUni', 'ký túc xá', 'kí túc xá VinUni', 'kí túc xá', 'ktx', 'dorm'], 'vinuni-library': ['thư viện VinUni', 'thư viện'], technopark: ['TechnoPark', 'Techno Park'], 'salt-lake': ['biển hồ', 'hồ nước mặn'], vinmec: ['Vinmec'] };
    const short = n => [n, n.replace(/^(The|Sapphire) /, ''), ...n.split(/[()]/)].map(x => x.trim()).filter(x => x.length > 3);
    for (const l of map.landmarks) spots.push({ names: [...new Set([...short(l.name || ''), ...short(l.name_en || ''), ...(also[l.id] || [])])], x: l.x, z: l.z, place: l });
    for (const b of buildings) spots.push({ names: [...new Set(short(b.name))], x: b.x, z: b.z, place: b });
    for (const q of streets) spots.push({ names: [q.name], x: q.x, z: q.z, place: q });
    for (const zone of ['San Hô', 'Ngọc Trai', 'Hải Âu', 'Sao Biển']) { const own = streets.filter(q => q.name.startsWith(zone + ' ')); if (own.length) spots.push({ names: [zone], x: own.reduce((a, q) => a + q.x, 0) / own.length, z: own.reduce((a, q) => a + q.z, 0) / own.length }); }
    const middle = list => { const m = k => list.map(p => p[k]).sort((a, b) => a - b)[list.length >> 1]; return { x: m('x'), z: m('z') }; }, tq = map.places.filter(p => p.area === 'trau-quy');
    if (tq.length) spots.push({ names: ['Trâu Quỳ'], ...middle(tq) });
    fillAreas();
  }
  const assistant = new Assistant({
    places: map.places, spots, hours: p => hoursNow(p), openNow: p => p.week ? openState(p.week).open : null, here: () => nav.pos, startName, gpsOn: () => nav.watch != null, gps: toggleGps, foot: () => s.vehicle === 'foot', clock: n => clock(n), go: p => choose(p),
    wayFrom: at => router(s.vehicle).from(at), locked: () => { if (s.mode === 'browse' && s.finding && !s.asked) paintList(); },
    // The map follows the answer, but never pulls away from a shop that was opened meanwhile.
    shown: list => { labels.only = new Set(list); wake(); if (list.length && s.mode === 'browse') showFound(list); },
  }, $('answer'));
  // The rest of the map comes later; one step of its building fits between two pictures.
  const regions = new Regions(world, () => new Promise(done => { wake(300); setTimeout(done, 24); }));
  regions.addEventListener('roads', ({ detail: r }) => {
    for (const k in routers) delete routers[k];
    r.places.forEach(describe); addStreets(r.roads); ways = null; buildLabels(); fillSpots();
    if (s.mode === 'preview' && !nav.route) { plan(); overview(); }
    if (s.mode !== 'nav') paint(); if (s.asked && s.mode === 'browse') assistant.again(); wake();
  });
  regions.addEventListener('built', () => { venues.list = map.places.filter(p => p.venue); buildLabels(); fillSpots(); if (s.mode === 'preview') paintCard(); wake(1500); });
  let lookAt = 0;
  function lookAhead(now) {
    if (now - lookAt < 300 && now > lookAt) return; lookAt = now;
    const spots = [{ ...nav.pos, reach: nav.running ? 900 : 250 }];
    if (s.view === 'above') spots.unshift({ x: view.at.x, z: view.at.z, reach: Math.min(1200, 150 + view.at.d * 0.4) });
    if (s.dest) spots.unshift({ x: s.dest.x, z: s.dest.z, reach: 100 });
    regions.near(spots);
  }
  const venues = new Venues(world, map.places), cutaway = new Cutaway(world);
  venues.onReady = () => wake();

  // ---------- list and place card ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const clock = secs => Math.max(1, Math.round(secs / 60)) + ' ' + t('min');
  // The way from the position to a place along the roads, { secs, metres } or null. Worked out again once the position has moved.
  function wayTo(p) { if (ways?.mode !== s.vehicle) ways = { mode: s.vehicle, at: { ...nav.pos }, to: router(s.vehicle).from(nav.pos) }; return ways.to(p); }
  const away = p => wayTo(p)?.metres ?? 1e9;
  function showWay(e, p) { const w = wayTo(p); e.replaceChildren(...(w ? [el('b', '', metres(w.metres)), clock(w.secs)] : [])); }

  // ---------- search ----------
  // One box for both: keywords show the matching places and areas at once, a question goes to the AI when it is sent.
  // What the words of a place are, kept for each language.
  let known = new Map(), knownLang = '';
  function wordsFor(p) {
    if (knownLang !== lang) { known = new Map(); knownLang = lang; }
    // Noodles and desserts are labelled with several dishes, so their label would show a bún shop to someone who wants phở.
    const label = p.shop && !/noodle|dessert/.test(p.shop) ? t('k_' + p.shop) : '';
    if (!known.has(p)) known.set(p, { kind: index(p.shop ? [t(p.category), label].join(' ') : ''), name: index([p.name, p.name_en].filter(Boolean).join(' ')), all: index([p.name, p.name_en, p.cuisine, p.address, p.inside, p.use_vi, p.use_en, p.shop && areaName(areaOf(p)), t(p.category), label].filter(Boolean).join(' | ')) });
    return known.get(p);
  }
  let centres = [];
  function fillAreas() {
    const mean = list => ({ x: list.reduce((a, q) => a + q.x, 0) / list.length, z: list.reduce((a, q) => a + q.z, 0) / list.length });
    centres = ZONES.map(z => [z, streets.filter(q => q.name.startsWith(z + ' '))]).filter(([, l]) => l.length).map(([id, l]) => ({ id, ...mean(l) }));
    for (const l of map.landmarks) if (l.kind === 'tower_cluster') centres.push({ id: { 'sapphire-1': 'S1', 'sapphire-2': 'S2' }[l.id] || l.id, x: l.x, z: l.z, place: l });
    known = new Map();
  }
  const areaOf = p => areaIn(p) || centres.map(c => ({ id: c.id, d: dist(c, p) })).filter(c => c.d < 450).sort((a, b) => a.d - b.d)[0]?.id || '';
  const areaName = id => { const c = centres.find(c => c.id === id); return c?.place && !/^S\d$/.test(id) ? nameOf(c.place) : /^S\d$|^trau/.test(id) ? t(id.toLowerCase()) : id; };

  function find(q) {
    const run = loose => {
      const m = matcher(q, loose), tier = p => { const w = wordsFor(p), name = m(w.name);
        // Someone looking for "cà phê" wants the nearest one, whether or not its name says so.
        return m(w.kind) === 2 ? 3 : name ? [p.name, p.name_en].some(n => n && index(n).words.join(' ') === exact) ? 4 : name + 1 : m(w.all) ? 1 : 0; };
      const pick = list => list.map(p => ({ p, n: tier(p) })).filter(r => r.n);
      return { food: pick(map.places.filter(p => s.cat === 'all' || p.category === s.cat)), other: s.cat === 'all' ? pick([...map.landmarks, ...buildings, ...streets]) : [] };
    };
    const exact = index(q).words.join(' '); let r = s.cat === 'all' ? run(false) : { food: map.places.filter(p => p.category === s.cat).map(p => ({ p, n: 1 })), other: [] };
    if (!r.food.length && !r.other.length) r = run(true);
    r.food.sort((a, b) => b.n - a.n || away(a.p) - away(b.p)); r.other = r.other.sort((a, b) => b.n - a.n).slice(0, 14);
    return r;
  }
  function row(p) {
    const b = el('button', 'row' + (p.shop ? '' : ' other')), box = el('div'), e = el('em'); b.innerHTML = icon(p.category, p.shop);
    box.append(el('b', '', nameOf(p)), el('small', '', [useOf(p) || t(p.category), p.address].filter(Boolean).join(', ')));
    if (p.week) { const h = hoursNow(p); box.append(el('small', 'hours ' + h.cls, h.word + (h.rest ? ' · ' + h.rest.replace(/ \(.*/, '') : ''))); }
    showWay(e, p); e.place = p; b.append(box, e); b.onclick = () => choose(p); return b;
  }
  function askRow(q) {
    const b = el('button', 'askai'), box = el('div'), label = el('b', '', t('askAi')); b.innerHTML = SPARK; b.disabled = assistant.locked;
    box.append(label, el('small', '', assistant.locked ? t('moving') : q)); b.append(box); b.onclick = () => ask(q);
    assistant.ready().then(({ ai }) => { if (!ai) label.textContent = t('askWords'); }); return b;
  }
  const SPARK = '<svg viewBox="0 0 24 24"><path d="M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM18.5 15.5v5M16 18h5"/></svg>';
  let found = { food: [], other: [], question: false };
  function paintList() {
    const q = $('search').value.trim(), typed = readPoint(q), open = s.mode === 'browse' && s.finding;
    $('wipe').hidden = !s.finding; $('lang').hidden = s.finding;
    if (!open) { if (!q) labels.only = null; return; }
    $('rows').hidden = !!s.asked; $('answer').hidden = !s.asked; $('areas').hidden = true; $('basis').hidden = true;
    if (s.asked) { $('nearby').textContent = s.asked; return; }
    if (!q) return paintIdeas();
    if (typed) { labels.only = new Set(); $('nearby').textContent = t('results'); return paintTyped(typed); }
    found = find(q); const { other } = found, areas = new Map();
    for (const { p } of found.food) { const id = areaOf(p); if (id) areas.set(id, [...(areas.get(id) || []), p]); }
    if (!areas.has(s.area)) s.area = null;
    const food = s.area ? found.food.filter(r => areaOf(r.p) === s.area) : found.food;
    found.shown = food.map(r => r.p); found.question = isQuestion(q, [...found.food, ...other].some(r => r.n > 1)); labels.only = new Set(found.shown);
    $('nearby').textContent = food.length ? t('shops', food.length) : t(found.question ? 'p_question' : 'results');
    // The areas that have a match, nearest first. One tap shows only that area.
    if (areas.size > 1) {
      $('areas').hidden = false; $('areas').setAttribute('aria-label', t('areas'));
      $('areas').replaceChildren(...[...areas].map(([id, list]) => ({ id, list, m: Math.min(...list.map(away)) })).sort((a, b) => a.m - b.m).map(({ id, list, m }) => {
        const b = el('button'); b.append(el('b', '', areaName(id)), [t('shops', list.length), m < 1e9 && metres(m)].filter(Boolean).join(' · ')); b.setAttribute('aria-pressed', id === s.area);
        b.onclick = () => { const x = $('areas').scrollLeft; s.area = s.area === id ? null : id; $('rows').scrollTop = 0; paintList(); $('areas').scrollLeft = x; if (!wide()) resize('mid'); showFound(); }; return b;
      }));
    } else $('areas').scrollLeft = 0;
    if (food.length || other.length) paintBasis();
    const rows = [...food.slice(0, 80), ...(s.area ? [] : other)].sort((a, b) => b.n - a.n)
      .map(r => Object.assign(row(r.p), { exact: r.n === 4 }));
    if (found.question) rows.unshift(askRow(q)); else if (!rows.length) rows.push(el('p', 'empty', t(map.places.length ? 'none' : 'noPlaces')));
    if (!found.question && q.length > 2 && s.cat === 'all' && !rows.some(b => b.exact)) rows.push(askRow(q));
    $('rows').replaceChildren(...rows);
  }
  // Before anything is typed: words to tap and questions to try.
  function paintIdeas() {
    labels.only = null; $('nearby').textContent = t('quick');
    const chips = el('div', 'chips'), tries = el('div', 'tries'), title = el('h2', '', t('try')), link = el('button', 'link', t('privacy')); link.onclick = () => assistant.privacy();
    for (const c of new Set(map.places.map(p => p.category))) { const b = el('button', '', t(c)); b.onclick = () => { s.cat = c; $('search').value = t(c); submit(); }; chips.append(b); }
    for (const q of t('tries').split('|')) { const b = el('button', '', q); b.disabled = assistant.locked; b.onclick = () => { $('search').value = q; ask(q); }; tries.append(b); }
    if (assistant.locked) tries.prepend(el('p', 'warn', t('moving')));
    assistant.ready().then(({ ai }) => { if (!ai) title.textContent = t('tryWords'); });
    $('rows').replaceChildren(chips, title, tries, link);
  }
  // Says where the distances start, because without a location that is the campus.
  function paintBasis() {
    const e = $('basis'); e.hidden = false; e.replaceChildren(t('basis', t(s.vehicle === 'foot' ? 'byFoot' : 'byBike'), startName()));
    if (nav.watch == null) { const b = el('button', 'link', t('useMe')); b.onclick = toggleGps; e.append(' ', b); }
  }
  // Brings the matches that are close together onto the map.
  function showFound(list = found.shown) { const by = [...list].sort((a, b) => away(a) - away(b)), at = by.slice(0, 10).filter(p => away(p) <= Math.max(1200, away(by[0]) * 1.6)).map(p => p.pin || p); if (at.length && s.view === 'above') fit(at.length > 1 ? at : [at[0], nav.pos]); }
  function ask(q) { if (assistant.locked) return; s.asked = q; s.finding = true; $('search').blur(); paintList(); resize(wide() ? 'mid' : 'tall'); assistant.ask(q); }
  // The search key: a question or something the map does not know goes to the AI, one clear match opens, several are shown on the map.
  function submit() {
    const q = $('search').value.trim(); if (!q || s.mode !== 'browse') return;
    s.finding = true; paintList(); if (readPoint(q)) return $('rows').querySelector('.row')?.click();
    const all = [...found.food, ...found.other], top = all.filter(r => r.n === 4);
    if (found.question || !all.length && /\s/.test(q)) return ask(q);
    if (all.length === 1 || top.length === 1) return choose((top[0] || all[0]).p);
    $('search').blur(); resize(all.length ? 'mid' : 'tall'); showFound();
  }
  // The position has moved while results are open: new distances in the same rows, so nothing jumps under a finger.
  function freshen() {
    if (!ways || dist(ways.at, nav.pos) < 40) return; ways = null;
    if (s.mode === 'browse' && s.finding && !s.asked) for (const e of $('rows').querySelectorAll('em')) if (e.place) showWay(e, e.place);
  }
  // Coordinates or a map link in the search box: one row that goes there, or the reason why it can't.
  function paintTyped(at) {
    const say = text => { const e = el('p', 'empty', text); $('rows').replaceChildren(e); };
    if (at.bad) return say(t('badLink'));
    const w = toWorld([at.lon, at.lat]), far = outside(w); if (far) return say(t('outside', metres(far)));
    const p = pointAt(w), b = el('button', 'row other'), box = el('div'); b.innerHTML = icon('point');
    box.append(el('b', '', t('goPoint', nameOf(p) || p.at)), el('small', '', nameOf(p) ? p.at : p.near ? t('nearTo', p.near) : t('point'))); b.append(box); b.onclick = () => choose(p); $('rows').replaceChildren(b);
  }
  fillSpots();
  const titleOf = p => nameOf(p) || t(p.category);
  function plan() {
    s.routes = { motorbike: router('motorbike').route(nav.pos, s.dest), foot: router('foot').route(nav.pos, s.dest) };
    if (!s.routes[s.vehicle]) { const o = s.vehicle === 'foot' ? 'motorbike' : 'foot'; if (s.routes[o]) s.vehicle = o; }
    useRoute(s.routes[s.vehicle]);
  }
  function useRoute(r) { nav.setRoute(r); line.set(r); wake(); }
  function choose(p) {
    if (s.mode === 'nav') return;
    if (p.category === 'point') { if (s.dest && s.dest.category !== 'point') s.before = s.dest; } else s.before = null;
    s.dest = p; s.mode = 'preview'; $('search').blur(); resize('low');
    sign.g.visible = true;
    // Already in front of the shop: stay there, only the card opens.
    const here = s.view === 'above' && p.pin && view.at.d < 120 && Math.hypot(p.pin.x - view.at.x, p.pin.z - view.at.z) < 40;
    if (s.view !== 'above') setView('above');
    plan(); paint(); if (!here) overview();
  }
  function overview() { const r = nav.route; fit([nav.pos, s.dest, ...(r ? r.pts : [])]); }
  function clear() { s.mode = 'browse'; s.dest = s.before = null; s.pending = false; sign.g.visible = false; useRoute(null); s.finding = !!$('search').value.trim(); resize(s.finding ? 'mid' : 'low'); paint(); }
  // Places with a 3D model to visit. The tour is a page of its own, so the map loads only this list of ids.
  let tours = new Set();
  fetch('tour/ids.json').then(r => r.ok ? r.json() : []).then(ids => { tours = new Set(ids); if (s.mode === 'preview') paint(); }).catch(() => {});
  // ---------- opening hours ----------
  // What to say about a shop right now. Unknown hours are called unknown, never guessed.
  function hoursNow(p) {
    if (!p.week) return { cls: 'unknown', word: p.opening_hours ? t('readHours', p.opening_hours) : t('noHours'), rest: '' };
    const o = openState(p.week); if (o.always) return { cls: 'open', word: t('openAll'), rest: '' };
    if (o.never) return { cls: 'closed', word: t('closedNow'), rest: '' };
    const when = clockOf(o.at) + (o.open || o.ahead === 0 ? '' : ' ' + (o.ahead === 1 ? t('tomorrow') : t('days').split(',')[o.day]));
    const n = p.opening_hours_note || '', mall = /^Mall hours/.test(n) ? ` (${t('mallHours')})` : /^From a listing/.test(n) ? ` (${t('unsure')})` : '';
    return o.open ? { cls: o.left <= 45 ? 'soon' : 'open', word: t(o.left <= 45 ? 'closing' : 'openNow'), rest: t('closesAt', when) + mall } : { cls: 'closed', word: t(o.left <= 45 ? 'opening' : 'closedNow'), rest: t('opensAt', when) + mall };
  }
  function statusLine(p) { const h = hoursNow(p), e = el('p', 'hours ' + h.cls); e.append(el('b', '', h.word)); if (h.rest) e.append(' · ' + h.rest); return e; }
  function hoursTable(p) {
    const box = el('dl', 'week'), names = t('days').split(','), today = vietnamNow().day;
    for (const r of weekRows(p.week)) {
      const d = el('div', today >= r.from && today <= r.to ? 'today' : ''), all = r.from === 0 && r.to === 6;
      d.append(el('dt', '', all ? t('everyDay') : r.from === r.to ? names[r.from] : `${names[r.from]} – ${names[r.to]}`), el('dd', '', !r.hours.length ? t('dayOff') : r.hours.map(([a, b]) => b - a >= 1440 ? t('allDay') : `${clockOf(a)} – ${b === 1440 ? '24:00' : clockOf(b)}`).join('\n'))); box.append(d);
    }
    const note = el('p', 'tip', [p.opening_hours_note && noteOf(p.opening_hours_note), t('holidays')].filter(Boolean).join(' ')); return [box, note];
  }
  // The clock moves on while a card is open.
  function tick() { const old = $('card').querySelector('.hours'); if (s.mode === 'preview' && old && s.dest?.shop) { const n = statusLine(s.dest); if (n.textContent !== old.textContent || n.className !== old.className) old.replaceWith(n); } }
  setInterval(tick, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  // Real photos of the shops, and for every shop its page on Google Maps, where people post theirs.
  let album = {};
  fetch('data/photos.json').then(r => r.ok ? r.json() : {}).then(a => { album = a; if (s.mode === 'preview') paint(); }).catch(() => {});
  const CAMERA = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3.5-4 4.5 5"/></svg>';
  function mapsLink(p, cls) {
    const where = p.address || '', a = el('a', cls); a.innerHTML = CAMERA; a.append(el('span', '', t('photosOn')));
    a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([p.name, where, /ocean park|gia lam/.test(plain(where)) ? '' : p.area ? 'Trâu Quỳ, Gia Lâm' : 'Vinhomes Ocean Park, Gia Lâm'].filter(Boolean).join(', '));
    a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }
  function photoStrip(p) {
    const shots = album[p.id]; if (!shots?.length) return mapsLink(p, 'maps');
    const strip = el('div', 'strip'); strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', t('photos'));
    shots.forEach((q, i) => {
      const b = el('button'), im = new Image(q.w, q.h); im.src = `img/places/${p.id}/${i + 1}s.webp`; im.alt = `${nameOf(p)}, ${t('photoN', i + 1, shots.length)}`; im.loading = 'lazy'; im.draggable = false;
      b.append(im); b.onclick = () => { if (performance.now() > ignoreClick) openViewer(p, i, b); }; strip.append(b);
    });
    strip.append(mapsLink(p, 'tile')); return strip;
  }
  let viewedFrom = null;
  function openViewer(p, i, from) {
    const shots = album[p.id], slides = $('slides'), caption = () => {
      const n = clamp(Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth)), 0, shots.length - 1), q = shots[n];
      const text = [nameOf(p), t('photoN', n + 1, shots.length)].join(' · '); $('caption').replaceChildren(text);
      if (q.credit) { const c = el(q.url ? 'a' : 'span', '', '© ' + [q.credit, q.license].filter(Boolean).join(', ')); if (q.url && /^https:/.test(q.url)) { c.href = q.url; c.target = '_blank'; c.rel = 'noopener noreferrer'; } $('caption').append(el('br'), c); }
    };
    slides.replaceChildren(...shots.map((q, k) => { const f = el('div'), im = new Image(); im.src = `img/places/${p.id}/${k + 1}.webp`; im.alt = `${nameOf(p)}, ${t('photoN', k + 1, shots.length)}`; im.loading = Math.abs(k - i) < 2 ? 'eager' : 'lazy'; im.draggable = false; f.append(im); return f; }));
    viewedFrom = from; $('viewerClose').setAttribute('aria-label', t('close')); $('viewer').hidden = false; slides.onscroll = caption; slides.scrollLeft = i * slides.clientWidth; caption(); $('viewerClose').focus();
  }
  function closeViewer() { if ($('viewer').hidden) return; $('viewer').hidden = true; $('slides').replaceChildren(); viewedFrom?.focus(); }
  $('viewerClose').onclick = closeViewer; $('slides').onclick = e => { if (e.target.tagName !== 'IMG') closeViewer(); };
  addEventListener('keydown', e => { if ($('viewer').hidden) return; if (e.key === 'Escape') closeViewer(); const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); $('slides').scrollBy({ left: d * $('slides').clientWidth, behavior: calm.matches ? 'auto' : 'smooth' }); } });
  function paintCard() {
    const p = s.dest, card = $('card'), r = nav.route;
    const head = el('div', 'head'), box = el('div'), x = el('button', 'x'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>'; x.setAttribute('aria-label', t('close')); x.onclick = clear;
    box.append(el('h1', '', titleOf(p)), el('small', '', p.at ? [p.at, p.near && t('nearTo', p.near)].filter(Boolean).join(', ') : [useOf(p) || t(p.category), p.cuisine].filter(Boolean).join(', ').replaceAll(';', ', ').replaceAll('_', ' '))); head.append(box, x);
    const modes = el('div', 'modes'); modes.setAttribute('role', 'radiogroup');
    for (const m of ['motorbike', 'foot']) {
      const q = s.routes[m], b = el('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', m === s.vehicle); b.disabled = !q;
      b.append(el('b', '', q ? clock(q.seconds) : '–'), `${t(m)}${q ? ', ' + metres(q.length) : ''}`);
      b.onclick = () => { s.vehicle = m; store.set('vehicle', m); useRoute(q); paint(); overview(); }; modes.append(b);
    }
    const gps = nav.source === 'gps', from = el('div', 'from'); from.append(el('span', '', t('from', startName())));
    if (!gps && !s.pending) { const u = el('button', '', t('useMe')); u.onclick = toggleGps; from.append(u); }
    if (gps) { const u = el('button', '', t('gpsOff')); u.onclick = gpsOff; from.append(u); }
    const go = el('div', 'go'), a = el('button', 'main', t(s.pending ? 'starting' : 'start')), c = el('button', 'alt', t('sim')); a.id = 'startGps'; c.id = 'startSim';
    a.onclick = () => withGps(() => { compass.start(); launch('gps'); }); c.onclick = () => launch('sim'); a.disabled = !r || s.pending; c.disabled = !r; go.append(a, c);
    const info = el('dl'), more = el('div', 'more');
    for (const [k, v] of [['address', p.address], ['floor', p.floor], ['phone', p.phone]]) if (v) { const d = el('div'); d.append(el('dt', '', t(k)), el('dd', '', v)); info.append(d); }
    card.replaceChildren(head, from, modes);
    if (p.shop) { head.after(photoStrip(p)); box.append(statusLine(p)); }
    if (p.at && !gps) { const b = el('button', 'fromHere', t('asStart')); b.onclick = startHere; modes.after(b); }
    if (p.category === 'street') card.append(el('p', 'note', t('midStreet')));
    if (p.at && r?.lastLeg > 60) card.append(el('p', 'note', t('farRoad', metres(r.lastLeg))));
    if (!r) card.append(el('p', 'note', t(regions.pending ? 'roadsComing' : 'noRoute')));
    else if (r.gate) card.append(el('p', 'note', t('gate')));
    if (p.rough) more.append(el('p', 'note', t('rough')));
    if (p.status && p.status !== 'built') more.append(el('p', 'note', t(p.kind === 'construction_site' ? 'site' : 'unfinished')));
    if (p.location_confidence === 'approximate') more.append(el('p', 'note', t('approx') + (p.location_note ? `. ${noteOf(p.location_note)}` : '')));
    if (p.area && /^tq-/.test(p.id)) more.append(el('p', 'note', t('registry')));
    more.append(info); if (!gps) more.append(el('p', 'tip', t('holdTip')));
    if (p.venue) more.prepend(el('p', 'note', t(p.photo ? 'byPhoto' : 'drawn')));
    if (p.week) more.prepend(...hoursTable(p));
    if (p.shop) assistant.ready().then(({ reports }) => { if (reports) { const b = el('button', 'wrong', t('wrong')); b.onclick = () => assistant.report(p); more.append(b); } });
    if (tours.has(p.id)) { const v = el('a', 'tour', t('tour')); v.href = 'tour/index.html#' + encodeURIComponent(p.id); more.append(v); }
    if (INSIDE[p.id]) { const v = el('a', 'tour', t('inside')); v.href = 'inside/index.html?toa=' + INSIDE[p.id]; card.append(v); }
    card.append(go, more);
  }

  // ---------- navigation ----------
  function launch(source) {
    if (source === 'gps') {
      s.pending = !nav.fix; nav.startGps();
      if (!nav.fix) { paint(); return nav.watch != null && toast(t('gpsWait'), 20000); }
      if (nav.fix.away > 400) return toast(t('gpsFar', metres(nav.fix.away)), 7000);
      plan(); if (!nav.route) return paint();
    }
    s.pending = false; s.mode = 'nav'; s.said = null; nav.rate = 1; nav.go(source); s.bend = 0; s.arrows = false; if (source === 'sim') { sound.open(); setTimeout(() => { if (playing()) backfire(3); }, 250); hearing(); }
    setView(street()); lock(true);
  }
  function finish() { nav.stop(); tilt.stop(); s.arrows = false; rider.stop(); sound.close(); lock(false); wipe(); ways = null; clear(); setView('above'); flyTo(nav.pos, 420, nav.heading, 0.85, 0); }
  let screenLock = null;
  async function lock(on) { try { if (on) screenLock = await navigator.wakeLock?.request('screen'); else { await screenLock?.release(); screenLock = null; } } catch { /* not allowed here */ } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); nav.refreshGps(); if (nav.running) lock(true); } });

  let slowed = 0;
  nav.addEventListener('gpsfix', e => {
    // Faster than a run: the finder stays locked until the phone has been slow for a few seconds.
    if (nav.speed > 3) { clearTimeout(slowed); slowed = 0; if (!assistant.locked) assistant.lock(true); } else if (assistant.locked && !slowed) slowed = setTimeout(() => { slowed = 0; assistant.lock(false); }, 6000);
    freshen(); wake(1500); $('gps').setAttribute('aria-pressed', 'true');
    if (s.pending) launch('gps');
    else if (!s.located) { s.located = true; $('toast').hidden = true; if (s.mode !== 'nav') { ways = null; if (s.dest) { plan(); overview(); } else flyTo(nav.fix, 420, bearingNow()); paint(); if (s.asked && !s.dest) assistant.again(); } }
    if (e.detail.accuracy > 45 && performance.now() - (s.weak || -1e9) > 30000) { s.weak = performance.now(); toast(t('gpsWeak', Math.round(e.detail.accuracy))); }
  });
  nav.addEventListener('gpsfar', e => { if (nav.source !== 'sim') toast(t('gpsFar', metres(e.detail)), 7000); s.pending = false; nav.stopGps(); if (s.mode !== 'nav') paint(); });
  nav.addEventListener('gpswait', () => toast(t('gpsWait'), 5000));
  nav.addEventListener('gpserror', () => { s.pending = false; toast(t('gpsDenied') + inApp(), 12000); if (s.mode !== 'nav') paint(); });
  nav.addEventListener('offroute', () => {
    const r = router(s.vehicle).route(nav.pos, s.dest);
    if (r) { nav.setRoute(r); line.set(r); s.said = null; if (nav.source === 'gps') nav.applyFix(nav.fix); toast(t('rerouted')); }
  });
  nav.addEventListener('arrived', () => { letGoGas(); if (nav.source === 'sim') { if (playing()) sound.tada(); sound.quiet(); } speak(t('arrived')); paintRide(); });

  // ---------- demo ride: throttle, steering, stunts ----------
  // Only in the demo ride. With real GPS the person may be on the road, so nothing here is offered.
  const playing = () => s.mode === 'nav' && nav.source === 'sim' && s.view === 'drive';
  // Pages opened inside a chat app often get no location or motion.
  function inApp() { const app = /FBAN|FBAV|FB_IAB|MESSENGER/i.test(navigator.userAgent) ? 'Messenger' : navigator.userAgent.match(/Instagram|Zalo|TikTok|Line(?=\/)/i)?.[0]; return app ? ' ' + t('inApp', app) : ''; }
  let popped = -1e9;
  function backfire(n) { popped = performance.now(); for (const d of sound.pops(n)) setTimeout(() => rider.bang(), d * 1000); }
  function pressGas() { if (!playing() || nav.arrived || nav.gas) return; nav.gas = true; $('gas').classList.add('down'); sound.open(); backfire(3); }
  function letGoGas() { if (!nav.gas) return; nav.gas = false; $('gas').classList.remove('down'); if (nav.running) backfire(4 + Math.floor(Math.random() * 4)); }
  function hold(id, down, up) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* finger already gone */ } down(); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  hold('gas', pressGas, letGoGas);
  const push = { goLeft: false, goRight: false };
  function lean(id, on) { push[id] = on; $(id).classList.toggle('down', on); s.hands = push.goRight - push.goLeft; }
  for (const id of ['goLeft', 'goRight']) hold(id, () => lean(id, true), () => lean(id, false));
  function drop() { letGoGas(); lean('goLeft', false); lean('goRight', false); }
  addEventListener('blur', drop); document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); sound.quiet(); } });
  const KEYS = { ArrowLeft: 'goLeft', a: 'goLeft', ArrowRight: 'goRight', d: 'goRight' };
  addEventListener('keydown', e => { if (!playing() || e.repeat || e.target.closest?.('input, button') && e.key === ' ') return; const k = KEYS[e.key]; if (k) { if (!nav.free) { s.arrows = true; nav.rate = 1; nav.setFree(true); paintTools(); } lean(k, true); } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); pressGas(); } });
  addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) lean(k, false); if (e.key === ' ' || e.key === 'ArrowUp') letGoGas(); });
  $('tilt').onclick = async () => {
    if (tilt.on || s.arrows) { tilt.stop(); s.arrows = false; nav.setFree(false); return paintTools(); }
    const ok = await tilt.start(); if (!playing() || nav.arrived) return tilt.stop();
    s.arrows = !ok; nav.rate = 1; nav.setFree(true); toast(ok ? t('tiltOn') : t('tiltNo') + inApp(), ok ? 5000 : 9000); paintTools(); paintRide();
  };
  function toDrift() { sound.screech(0.3, 1.25); sound.screech(1.7, 1.25); setTimeout(() => { if (nav.running) backfire(5); }, 3000); sound.horn(3.2); }
  function stunt(kind) {
    if (!playing() || nav.arrived || !rider.start(kind, nav.steer)) return;
    sound.open(); s.yaw = s.pitch = 0; paintTools();
    if (kind === 'wheelie') { backfire(5); sound.whistle(true, 0.3); sound.boing(2.95); sound.horn(3.3); }
    else if (kind === 'backflip') { sound.drum(0.35, 1.05); sound.whistle(true, 1.42); sound.boing(2.3); sound.tada(2.6); setTimeout(() => { if (nav.running) backfire(4); }, 3500); }
    if (kind === 'drift') toDrift();
  }
  $('wheelie').onclick = () => stunt('wheelie'); $('backflip').onclick = () => stunt('backflip'); $('drift').onclick = () => stunt('drift');
  // Also works in the middle of a stunt.
  rider.first = store.get('eye') === '1';
  $('eye').onclick = () => { rider.first = !rider.first; store.set('eye', rider.first ? '1' : '0'); paintTools(); };
  // Turning the sound on also lets off a few bangs, so it is clear at once whether it can be heard.
  $('sound').onclick = () => { sound.set(!sound.on || sound.blocked); store.set('sound', sound.on ? '1' : '0'); if (sound.on) { backfire(4); hearing(); } paintTools(); };
  const hearing = () => setTimeout(() => { if (playing() && sound.blocked) toast(t('soundNo') + inApp(), 9000); }, 1200);
  // iPhones accept the end of a touch as permission for sound, not its start.
  for (const k of ['touchend', 'click']) document.addEventListener(k, () => { if (playing()) sound.open(); }, { passive: true });
  nav.addEventListener('bump', () => { if (performance.now() - (s.bumped || -1e9) > 2500) { s.bumped = performance.now(); sound.bonk(); } });
  let stunting = false;
  function playFrame(dt) {
    const on = playing() && !nav.arrived, aim = nav.free ? s.arrows ? s.hands : tilt.value : 0;
    nav.steer = on ? aim : 0; s.bend = lerp(s.bend, nav.steer, 1 - Math.exp(-dt * 7)); if (Math.abs(s.bend) < 0.002) s.bend = 0;
    if (on && nav.gas && performance.now() - popped > 1300 && Math.random() < dt * 1.5) backfire(2);
    if (on) sound.engine(clamp(nav.speed / 25, 0, 1), nav.gas); else sound.quiet();
    if (stunting !== rider.busy) { stunting = rider.busy; paintTools(); }
  }

  function speak(text) {
    if (!s.voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'vi' ? 'vi-VN' : 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function paintRide() {
    if (s.mode !== 'nav') return;
    const r = nav.route, step = r.next(nav.at), gap = step.at - nav.at, here = nav.arrived, far = gap > 400 && step.kind !== 'arrive';
    const act = t(step.kind) + (step.kind !== 'arrive' && step.road ? ' ' + t('onto', step.road) : '');
    $('turn').classList.toggle('here', here);
    $('arrow').firstElementChild.setAttribute('d', ARROWS[here ? 'arrive' : far ? 'straight' : step.kind]);
    set($('turnDist'), here ? titleOf(s.dest) : metres(gap));
    set($('turnText'), here ? (r.lastLeg > 8 ? t(s.dest.at || s.dest.category === 'street' ? 'walkPoint' : 'walkLast', metres(r.lastLeg)) : t('arrived')) : step.kind === 'arrive' ? titleOf(s.dest) : act);
    $('turnDist').style.fontSize = here ? '24px' : '';
    set($('speed').firstElementChild, String(Math.round(nav.speed * 3.6)));
    const secs = r.seconds * nav.left / r.length;
    set($('eta').firstElementChild, here ? metres(r.length) : clock(secs));
    set($('eta').lastElementChild, here ? s.dest.address || '' : metres(nav.left) + ' · ' + new Date(Date.now() + secs * 1000).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
    set($('end'), t(here ? 'done' : 'end')); $('rate').hidden = nav.source !== 'sim' || here || nav.free; const play = playing() && !here; if ($('play').hidden === play) paintTools(); set($('rate'), nav.rate + '×');
    if (!here) for (const at of s.vehicle === 'foot' ? [12] : [30, 150]) {
      const id = step.at + '@' + at;
      if (gap < at && gap > at * 0.4 && !(s.said ??= new Set()).has(id)) { s.said.add(id); speak(at > 40 ? t('inM', metres(gap), act) : act); break; }
    }
  }
  const set = (el, v) => { if (el.textContent !== v) el.textContent = v; };

  // ---------- controls ----------
  let toastTimer;
  function toast(text, ms = 3500) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, ms); }
  function paintTools() {
    const on = s.mode === 'nav', above = s.view === 'above';
    $('whole').hidden = !on || above; $('centre').hidden = !on || !above || s.follow; $('resume').hidden = !on || !above; $('voice').hidden = !on || !window.speechSynthesis;
    const play = playing() && !nav.arrived; $('play').hidden = !play; body.classList.toggle('play', play); $('sound').hidden = !play; $('sound').setAttribute('aria-pressed', sound.on);
    $('tilt').setAttribute('aria-pressed', nav.free); $('tilt').lastElementChild.textContent = t(s.arrows ? 'wheel' : 'tilt'); $('wheel').hidden = !s.arrows; $('wheelie').disabled = $('backflip').disabled = $('drift').disabled = rider.busy; $('eye').lastElementChild.textContent = t(rider.first ? 'eye1' : 'eye3');
    $('gps').hidden = on; $('gps').setAttribute('aria-pressed', nav.watch != null); $('voice').setAttribute('aria-pressed', s.voice);
  }
  function paint() {
    body.dataset.mode = s.mode; document.documentElement.lang = lang; document.title = t('title');
    $('search').placeholder = t('search'); $('search').setAttribute('aria-label', t('search')); $('lang').textContent = lang === 'vi' ? 'EN' : 'VI'; $('lang').setAttribute('aria-label', t('lang'));
    for (const [id, k] of [['back', 'back'], ['wipe', 'wipe'], ['grip', 'more'], ['compass', 'compass'], ['colours', 'colours'], ['whole', 'whole'], ['centre', 'centre'], ['sound', 'sound'], ['eye', 'eyeTip'], ['goLeft', 'goLeft'], ['goRight', 'goRight']]) { $(id).setAttribute('aria-label', t(k)); $(id).title = t(k); }
    $('gps').setAttribute('aria-label', t(nav.watch != null ? 'gpsStop' : 'gps')); $('gps').title = t('gps'); $('voice').setAttribute('aria-label', t('voice')); $('resume').lastElementChild.textContent = t('resume');
    for (const id of ['wheelie', 'backflip', 'drift', 'gas']) $(id).lastElementChild.textContent = t(id);
    $('speed').lastElementChild.textContent = t('kmh'); $('rate').setAttribute('aria-label', t('speed')); $('credit').textContent = config.credit;
    $('legend').firstElementChild.textContent = t('legend'); $('legend').lastElementChild.replaceChildren(...uses.map(u => el('li', 'use ' + u, t(u === 'canteen' ? 'dining' : u))));
    const on = s.mode === 'nav';
    $('top').hidden = on; $('panel').hidden = on || s.mode === 'browse' && !s.finding; labels.all = on; $('turn').hidden = $('ride').hidden = !on;
    $('list').hidden = s.mode !== 'browse'; $('card').hidden = s.mode !== 'preview';
    paintList(); if (s.mode === 'preview') paintCard();
    paintTools(); paintRide(); layout();
  }
  // ---------- layout ----------
  // On a phone the panel at the bottom has three heights: low shows the map, mid shows both, tall is for reading and searching.
  let low = 0;
  const size = () => $('panel').dataset.size, wide = () => W >= 760 || W >= 560 && H <= 480, SIZES = ['low', 'mid', 'tall'], small = () => 122 + parseFloat(getComputedStyle($('panel')).paddingBottom);
  function resize(to) { $('panel').dataset.size = to; $('panel').style.height = ''; body.dataset.size = to; $('back').hidden = to !== 'tall' || s.mode !== 'browse' || !s.finding; $('glass').style.display = $('back').hidden ? '' : 'none'; if (to === 'low') $('rows').scrollTop = 0; layout(); }
  function layout() {
    W = innerWidth; H = innerHeight;
    const nav = s.mode === 'nav', none = $('panel').hidden, h = none && !nav ? 0 : nav ? $('ride').offsetHeight : s.mode === 'browse' && !wide() ? { low: small(), mid: H * 0.45, tall: small() }[size()] : size() === 'tall' ? low : $('panel').offsetHeight;
    low = wide() && !nav ? 24 : h + (wide() ? 14 : 0);
    body.style.setProperty('--dock', low + 'px'); body.style.setProperty('--topdock', (nav ? $('turn').offsetHeight + 22 : 74) + 'px');
    shift = { x: wide() && !nav && !none && s.view === 'above' ? 190 : 0, y: s.view === 'drive' ? 40 : wide() ? 0 : Math.max(0, low / 2 - (nav ? 70 : 40)) };
    renderer.setPixelRatio(pixels()); renderer.setSize(W, H, false); camera.aspect = W / H; wake();
  }
  new ResizeObserver(layout).observe(body);
  // Drag the panel by its handle or heading, or tap the handle to open and close it.
  let pull = null;
  const pullable = e => !wide() && s.mode !== 'nav' && !e.target.closest('#rows, #areas, #answer, #basis button, .strip, .maps, .modes, .go, .x, .from button') && !(s.mode === 'preview' && size() === 'tall' && e.target.closest('.more'));
  $('panel').addEventListener('pointerdown', e => { if (e.isPrimary && pullable(e)) pull = { id: e.pointerId, y: e.clientY, at: e.clientY, h: $('panel').offsetHeight, t: e.timeStamp }; });
  addEventListener('pointermove', e => {
    if (!pull || e.pointerId !== pull.id) return;
    pull.at = e.clientY; const up = pull.y - e.clientY;
    if (Math.abs(up) > 6) pull.on = true;
    if (pull.on && s.mode === 'browse') { $('panel').style.transition = 'none'; $('panel').style.height = clamp(pull.h + up, 120, H - 80) + 'px'; }
  });
  const letGo = e => {
    if (!pull || e.pointerId !== pull.id) return;
    const p = pull, up = p.y - p.at, fast = Math.abs(up) / Math.max(1, e.timeStamp - p.t) > 0.5; pull = null; $('panel').style.transition = '';
    if (!p.on) return;
    p.done = true; ignoreClick = performance.now() + 60;
    if (s.mode === 'preview') return resize(up > 0 ? 'tall' : 'low');
    const h = p.h + up, hs = [small(), H * 0.45, H - 80], now = SIZES.indexOf(size());
    resize(SIZES[fast ? clamp(now + Math.sign(up), 0, 2) : hs.reduce((b, v, i) => Math.abs(v - h) < Math.abs(hs[b] - h) ? i : b, 0)]);
  };
  let ignoreClick = 0;
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  $('grip').onclick = () => { if (performance.now() > ignoreClick) resize(s.mode === 'preview' ? (size() === 'tall' ? 'low' : 'tall') : { low: 'mid', mid: 'tall', tall: 'low' }[size()]); };
  $('search').oninput = () => { s.cat = 'all'; s.area = null; if (s.asked) { s.asked = null; assistant.stop(); } if (s.mode === 'browse') { s.finding = true; $('rows').scrollTop = 0; paint(); resize('tall'); } };
  $('search').onfocus = () => { if (s.mode === 'preview') clear(); s.finding = true; paint(); resize('tall'); };
  // The phone keyboard can push the page up. Put it back once the keyboard closes.
  $('search').onblur = () => scrollTo(0, 0);
  function wipe() { $('search').value = ''; s.cat = 'all'; s.area = null; if (s.asked) { s.asked = null; assistant.stop(); } s.finding = false; labels.only = null; }
  function leave() { wipe(); $('search').blur(); resize('low'); paint(); }
  $('search').onkeydown = e => { if (e.isComposing) return; if (e.key === 'Escape') leave(); if (e.key === 'Enter') submit(); };
  $('back').onclick = leave;
  $('wipe').onclick = () => { if (s.mode === 'preview') clear(); leave(); };
  $('lang').onclick = () => { setLang(lang === 'vi' ? 'en' : 'vi'); labels.refresh(); sign.key = null; paint(); assistant.again(); };
  $('gps').onclick = toggleGps;
  $('whole').onclick = () => { setView('above'); follow(true, true); };
  $('centre').onclick = () => follow(true);
  $('resume').onclick = () => setView(street());
  $('compass').onclick = () => view.fly({ ...view.at, b: 0 }, calm.matches ? 0 : 350);
  $('colours').onclick = () => { s.legend = !s.legend; paintLegend(); };
  $('voice').onclick = () => { s.voice = !s.voice; store.set('voice', s.voice ? '1' : '0'); paintTools(); if (s.voice) speak(t('voice')); };
  $('rate').onclick = () => { nav.rate = { 1: 2, 2: 4, 4: 1 }[nav.rate]; paintRide(); };
  $('end').onclick = finish;

  // The light over the map follows the real time of day, and the panels and labels follow the map.
  followDaylight(k => { document.documentElement.dataset.theme = k > 0.5 ? 'dark' : 'light'; world.setNight(k); venues.night(k > 0.3); wake(); });

  // ---------- main loop ----------
  let last = performance.now(), frames = 0, slow = 0, paintAt = 0;
  // The shops close by, and which way the camera should look at them.
  let faced = null, eyeAt = '';
  function shopFrame(now) {
    const above = s.view === 'above', at = above ? view.at : { x: nav.pos.x + Math.sin(nav.heading) * 26, z: nav.pos.z - Math.cos(nav.heading) * 26, d: 90 };
    const key = [...camera.position.toArray(), ...camera.rotation.toArray().slice(0, 3)].map(n => n.toFixed(3)).join();
    if (key !== eyeAt) { eyeAt = key; movedAt = now; }
    const still = now - movedAt > 160 || now < movedAt, busy = view.touching || !still;
    if (venues.update(camera, at, at.d, now, still) || venues.changed) { venues.changed = false; labels.next = 0; wake(500); }
    cutaway.update(camera, at, above && at.d < 130);
    if (moving !== (!still && quality > 1.5)) { moving = !moving; renderer.setPixelRatio(pixels()); if (moving) wake(500); }
    // Coming close from behind: once the fingers let go, turn to the front of the nearest shop. Only once for each shop.
    if (!above || at.d > 75 || s.mode === 'nav') { faced = null; return; }
    if (busy || view.flight || view.glide || now - movedAt < 260) return;
    const aim = view.ground(W / 2, H * 0.42) || at, turn = v => Math.abs(angleDiff(at.b, Math.atan2(-v.nx, v.nz)));
    const close = venues.list.map(p => ({ p, d: Math.hypot(p.venue.x + p.venue.nx * 3 - aim.x, p.venue.z + p.venue.nz * 3 - aim.z) })).filter(q => q.d < 40).sort((a, b) => a.d - b.d);
    // A shop front that is already in view is good enough.
    const near = close.find(q => q.d < close[0].d + 7 && turn(q.p.venue) < 1) || close[0];
    if (!near || near.p === faced) return;
    faced = near.p;
    const v = near.p.venue;
    if (turn(v) >= 1) flyTo({ x: v.x + v.nx * 3, z: v.z + v.nz * 3 }, Math.max(at.d, 26), Math.atan2(-v.nx, v.nz), Math.max(at.tilt, 1.15), 900);
  }
  function frame(now, force) {
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (!force && !nav.running && nav.source !== 'gps' && now > awake) return;
    playFrame(dt); nav.update(dt);
    if (s.dest) sign.text(titleOf(s.dest), metres(nav.running ? nav.left + nav.route.lastLeg : nav.route ? nav.route.length + nav.route.lastLeg : dist(nav.pos, s.dest)));
    cameraFrame(dt, now); shopFrame(now); lookAhead(now);
    if (world.shadowDirty) { renderer.shadowMap.needsUpdate = true; world.shadowDirty = false; }
    world.cull(camera); renderer.render(scene, camera); paintLegend();
    const clearBoxes = [];
    if (s.dest) { const v = sign.sprite.getWorldPosition(new THREE.Vector3()).project(camera), w = sign.sprite.scale.x / (2 * Math.tan(camera.fov / 2 * RAD) * camera.position.distanceTo(sign.g.position)) * H; if (v.z < 1) { const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; clearBoxes.push([x - w / 2, y - w * 0.375, x + w / 2, y]); } }
    labels.live = p => venues.shown(p); labels.update(camera, W, H, s.view === 'above', s.dest, clearBoxes, now, view.at.d);
    if (nav.running && now - paintAt > 120) { paintAt = now; paintRide(); }
    // Slow device: draw fewer pixels first, then drop shadows.
    if (!force && dt < 0.1) { frames++; slow = lerp(slow, dt, 0.05); if (frames > 90 && slow > 0.036) { frames = 0; if (quality > 1) { quality = Math.max(1, quality * 0.7); layout(); } else if (world.sun.castShadow) world.sun.castShadow = false; } }
  }
  // The key to the campus colours is offered only while the campus is in view from above.
  const campus = map.buildings.filter(b => b.campus && b.use), uses = ['classroom', 'lab', 'library', 'office', 'canteen', 'hall', 'sports', 'dormitory', 'hotel'].filter(u => campus.some(b => b.use === u));
  const span = campus.reduce((a, { center: c }) => [Math.min(a[0], c.x), Math.max(a[1], c.x), Math.min(a[2], c.z), Math.max(a[3], c.z)], [Infinity, -Infinity, Infinity, -Infinity]);
  function paintLegend() {
    const p = view.at, near = s.view === 'above' && s.mode === 'browse' && p.d < 1200 && p.x > span[0] - 80 && p.x < span[1] + 80 && p.z > span[2] - 80 && p.z < span[3] + 80;
    if (!near) s.legend = false;
    $('colours').hidden = !near; $('colours').setAttribute('aria-expanded', !!s.legend); $('legend').hidden = !s.legend;
    $('compass').hidden = s.view !== 'above' || s.mode === 'nav' && s.follow || s.mode === 'preview' && H < 640 || Math.abs(p.b) < 0.03; $('compass').firstElementChild.style.rotate = -p.b + 'rad';
  }
  const home = toWorld(config.home.at);
  paint(); setView('above'); flyTo(home, config.home.distance * (W < H ? 1.35 : 1), config.home.bearing * RAD, 0.95, 0); wake(3000);
  // Coming back from a visit opens the same place again.
  const back = map.places.find(p => '#' + encodeURIComponent(p.id) === location.hash); if (back) choose(back);
  // Test access to the app's insides, on a developer's own machine only.
  if (['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('test')) window.app = { labels, regions, frame, nav, s, map, choose, setView, launch, finish, world, camera, router, flyTo, renderer, view, rider, sound, tilt, compass, marker, stunt };
  else renderer.setAnimationLoop(n => frame(n));
  frame(performance.now(), true);
  $('load').remove();
  setTimeout(() => regions.loadRoads(), 700);
}
function fail(key) { $('bar').hidden = true; $('loadText').textContent = t(key); }
$('load').firstElementChild.textContent = t('title');
start().catch(e => { console.error(e); fail('loadFail'); });
