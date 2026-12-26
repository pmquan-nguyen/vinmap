// Text labels over the map. The most important ones win where they would overlap.
import * as THREE from 'three';
import { nameOf, useOf, t } from './i18n.js';

const P = {
  cafe: 'M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5zM16 10h1.5a2.5 2.5 0 010 5H16M8 3v2.5M12 3v2.5', bubble_tea: 'M7 8h10l-1.4 13H8.4zM5.5 8h13M12 8l2-6M10.5 17h.01M13.5 17h.01M12 14h.01',
  bakery: 'M4 13a4 4 0 013-6h10a4 4 0 013 6l-1 6H5zM9 11l-1 4M15 11l1 4M12 11v4', convenience: 'M5 9h14l-1 12H6zM9 9V7a3 3 0 016 0v2', pharmacy: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', bar: 'M5 4h14l-7 8zM12 12v8M8 20h8',
  restaurant: 'M3 11h18a9 9 0 01-5 8H8a9 9 0 01-5-8zM8 7l1-3M12 7l1-3M16 7l1-3', point: 'M12 21s-7-6.5-7-11.5a7 7 0 0114 0c0 5-7 11.5-7 11.5zM12 7v5M9.5 9.5h5', street: 'M8 3L5 21M16 3l3 18M12 4v3M12 10.5v3M12 17v3', other: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6',
};
// A food place shows its model; everything else has a flat symbol.
export const icon = (kind, shop) => shop ? `<span class="ic pic"><img alt="" src="img/food/${shop}.webp"></span>` : `<span class="ic"><svg viewBox="0 0 24 24"><path d="${P[kind] || (['fast_food', 'canteen'].includes(kind) ? P.restaurant : P.other)}"/></svg></span>`;

const short = (s, n) => s.length > n ? s.slice(0, n - 2).trimEnd() + '…' : s;
const PIN = 36, EVERY = 260, FADE = 220, CLOSE = 140;

export class Labels {
  constructor(root, onPick, world) { this.root = root; this.onPick = onPick; this.world = world; this.items = []; this.v = new THREE.Vector3(); this.next = 0; }
  set(items) {
    this.root.textContent = '';
    this.items = items.sort((a, b) => b.rank - a.rank);
    for (const it of this.items) it.el = null;
  }
  refresh() { for (const it of this.items) { it.el?.remove(); it.el = null; it.on = false; } this.next = 0; }
  element(it) {
    const el = document.createElement(it.pick ? 'button' : 'div');
    el.className = 'lb ' + it.type;
    if (it.type === 'place') el.innerHTML = icon(it.data.category, it.data.shop);
    const s = document.createElement('span'); s.textContent = short(nameOf(it.data), it.type === 'place' ? 22 : 28); el.append(s);
    if (it.type === 'place' && it.data.venue) { const m = document.createElement('small'); m.className = 'tag'; m.textContent = t(it.data.photo ? 'photoTag' : 'drawnTag'); s.append(m); }
    const use = useOf(it.data);
    if (use) { const u = document.createElement('small'); u.className = 'use ' + it.data.use; u.textContent = use; s.append(u); }
    // Taps come through the map's own gestures. A click without one is a screen reader.
    if (it.pick) { el.tabIndex = -1; el.pick = it.data; el.onclick = e => { if (!e.detail) this.onPick(it.data); }; }
    this.root.append(el); it.w = el.offsetWidth; it.h = el.offsetHeight; it.el = el;
  }
  // Where the label goes on the screen. False when its point is behind the camera or outside the view.
  project(it, slack) {
    const v = this.v.set(it.x, this.above ? it.y : Math.min(it.y, 4.5), it.z).project(this.camera);
    if (v.z >= 1) return false;
    const place = it.type === 'place', pin = place && !this.above; it.px = (v.x + 1) / 2 * this.w; it.py = (1 - v.y) / 2 * this.h;
    if (it.el) { it.left = it.px - (pin ? PIN / 2 : it.w / 2); it.top = it.py - (pin ? it.h + 7 : !place ? it.h / 2 : it.low ? -4 : it.h + 4); }
    return Math.abs(v.x) < 1 + slack && Math.abs(v.y) < 1 + slack;
  }
  update(camera, w, h, above, skip, clear, now, zoom) {
    // Another view, destination or category asks for a new choice at once.
    const mode = above + '|' + (skip?.id ?? '') + '|' + this.all + '|' + w;
    if (mode !== this.mode || this.only !== this.was || now < this.last) { this.mode = mode; this.was = this.only; this.next = 0; }
    const turned = above !== this.above; Object.assign(this, { camera, w, h, above, zoom, last: now }); if (turned) this.dress();
    if (now >= this.next) { this.next = now + EVERY; this.choose(skip, clear, now); }
    for (const it of this.items) {
      if (!it.on && !(it.until > now)) continue;
      if (this.project(it, 0.25)) it.el.style.transform = `translate(${it.left.toFixed(1)}px,${it.top.toFixed(1)}px)`;
      else this.show(it, false, now);
    }
  }
  // From above a food place is only its name. At the street it is a pin with its picture and its name.
  dress() {
    this.root.classList.toggle('names', this.above);
    const list = this.items.filter(it => it.type === 'place' && it.el);
    for (const it of list) { it.mini = it.plate = it.low = false; it.el.classList.remove('mini', 'plate'); }
    for (const it of list) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }
  }
  // A pin without its name takes less room, so a place can stay on the map where the full label would not fit.
  shape(it, mini, behind) {
    if (it.mini !== mini) { it.mini = mini; it.el.classList.toggle('mini', mini); }
    // Close by, the shop itself is on the map. Say whether its model follows photos.
    const live = !!(it.type === 'place' && this.live?.(it.data)); if (!!it.live !== live) { it.live = live; it.el.classList.toggle('live', live); }
    if (it.behind !== behind) { it.behind = behind; it.el.classList.toggle('behind', behind); }
  }
  show(it, on, now) {
    if (!!it.on === on) return;
    it.on = on; it.el.dataset.on = on ? 1 : 0; if (!on) it.until = now + FADE;
  }
  // Labels on the screen stay as long as they reasonably can, so that they don't blink while the map moves.
  // They leave only when they clearly run into a more important one. New ones need clear space around them.
  choose(skip, clear, now) {
    const boxes = [...clear], cam = this.camera.position, max = this.above ? (this.w < 700 ? 20 : 40) : 7; let shown = 0;
    const box = (it, m, mini) => [it.left - m, it.top - m, it.left + (mini ? PIN : it.w) + m, it.top + it.h + m];
    const free = b => !boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const near = (it, room) => {
      const d = Math.hypot(cam.x - it.x, cam.z - it.z, cam.y);
      return this.above ? d < (it.type === 'place' && this.only ? 6000 : it.far) * room && d > (it.from || 0) / room : it.near && d < it.near * room && d > 4;
    };
    // At the street the places come in the order you reach them, and the next two carry a large name plate.
    let order = this.items, plates = 2;
    if (!this.above) { const d = it => it.type === 'place' ? Math.hypot(cam.x - it.x, cam.z - it.z) - 1e4 : 0; order = [...this.items].sort((a, b) => d(a) - d(b)); }
    const plate = it => {
      const on = !this.above && it.type === 'place' && plates > 0 && Math.hypot(cam.x - it.x, cam.z - it.z) < 75; if (on) plates--;
      if (!!it.plate !== on) { it.plate = on; it.el.classList.toggle('plate', on); it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; this.project(it, 0); }
    };
    // Seen from above, a name that finds no room over its place may stand under it.
    const flip = (it, fits) => { if (!this.above || it.type !== 'place') return false; it.low = !it.low; this.project(it, 0); if (fits()) return true; it.low = !it.low; this.project(it, 0); return false; };
    const behind = it => it.type === 'place' && this.world.hidden(it.x, it.y, it.z, cam);
    // The map stays free of food pins until a search asks for some (`only`), the view is close to the shops, or a trip runs (`all`).
    const wanted = it => it.data !== skip && (it.type !== 'place' || this.all || (this.only ? this.only.has(it.data) : this.zoom < CLOSE * (it.on ? 1.15 : 1)));
    // Places come first here: nothing else may push one off the map.
    const standing = order.filter(it => it.on), pins = standing.filter(it => it.type === 'place');
    const keep = list => { for (const it of list) {
      let ok = wanted(it) && near(it, 1.2) && this.project(it, 0.1), mini = it.type === 'place' && it.mini;
      // A place loses its name before it leaves, and gets it back once there is clear space.
      if (ok) plate(it);
      if (ok && !mini && !this.above && it.type === 'place' && !free(box(it, -4))) mini = true;
      if (ok) ok = free(box(it, mini ? -7 : -4, mini)) || flip(it, () => free(box(it, 0)));
      const back = ok && behind(it);
      if (back && !this.above) ok = false;
      if (ok) { this.shape(it, !!mini, back); boxes.push(box(it, 0, mini)); shown++; } else this.show(it, false, now);
    } };
    keep(pins);
    // Names come back only where they push nothing else away.
    const grow = () => {
      for (const it of pins) {
        if (!it.on || !it.mini || it.left + it.w > this.w) continue;
        const own = boxes.findIndex(b => b[0] === it.left && b[1] === it.top); if (own < 0) continue;
        const [mine] = boxes.splice(own, 1), ok = free(box(it, 8));
        boxes.push(ok ? box(it, 0) : mine); if (ok) this.shape(it, false, it.behind);
      }
    };
    // First what can be seen, then, close up, the places behind a building.
    const later = [];
    const add = (it, back) => {
      if (shown >= max) return;
      if (!it.el) { this.element(it); this.project(it, 0); }
      plate(it);
      const fits = b => b[0] >= 0 && b[2] <= this.w && b[1] >= 0 && free(b), pin = it.type === 'place' && !this.above;
      const full = fits(box(it, pin ? 9 : 6)) || flip(it, () => fits(box(it, 6)));
      if (!full && !(pin && fits(box(it, 9, true)))) return;
      this.shape(it, !full, back); boxes.push(box(it, 0, !full)); shown++; this.show(it, true, now);
    };
    // What a search found goes on the map before any other name, and shows through the towers in front of it.
    const found = this.above && this.only && !this.all;
    const fresh = list => { for (const it of list) {
      if (it.on || it.until > now || !wanted(it) || !near(it, 1) || !this.project(it, 0)) continue;
      const back = behind(it); if (!back || found && it.type === 'place') add(it, back); else if (this.above && this.zoom < 420) later.push(it);
    } };
    if (found) fresh(order.filter(it => it.type === 'place'));
    keep(standing.filter(it => it.type !== 'place')); grow();
    fresh(found ? order.filter(it => it.type !== 'place') : order);
    for (const it of later) add(it, true);
  }
}
