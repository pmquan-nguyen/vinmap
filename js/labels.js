// Text labels over the map. The most important ones win where they would overlap.
import * as THREE from 'three';
import { nameOf, useOf } from './i18n.js';

const P = {
  cafe: 'M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5zM16 10h1.5a2.5 2.5 0 010 5H16M8 3v2.5M12 3v2.5', bubble_tea: 'M7 8h10l-1.4 13H8.4zM5.5 8h13M12 8l2-6M10.5 17h.01M13.5 17h.01M12 14h.01',
  bakery: 'M4 13a4 4 0 013-6h10a4 4 0 013 6l-1 6H5zM9 11l-1 4M15 11l1 4M12 11v4', convenience: 'M5 9h14l-1 12H6zM9 9V7a3 3 0 016 0v2', bar: 'M5 4h14l-7 8zM12 12v8M8 20h8',
  restaurant: 'M3 11h18a9 9 0 01-5 8H8a9 9 0 01-5-8zM8 7l1-3M12 7l1-3M16 7l1-3', other: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6',
};
export const icon = kind => `<span class="ic"><svg viewBox="0 0 24 24"><path d="${P[kind] || (['fast_food', 'canteen'].includes(kind) ? P.restaurant : P.other)}"/></svg></span>`;

const short = s => s.length > 28 ? s.slice(0, 26).trimEnd() + '…' : s;

export class Labels {
  constructor(root, onPick) { this.root = root; this.onPick = onPick; this.items = []; this.v = new THREE.Vector3(); }
  set(items) {
    this.root.textContent = '';
    this.items = items.sort((a, b) => b.rank - a.rank);
    for (const it of this.items) it.el = null;
  }
  refresh() { for (const it of this.items) { it.el?.remove(); it.el = null; } }
  element(it) {
    const el = document.createElement(it.pick ? 'button' : 'div');
    el.className = 'lb ' + it.type;
    if (it.type === 'place') el.innerHTML = icon(it.data.category);
    const s = document.createElement('span'); s.textContent = short(nameOf(it.data)); el.append(s);
    const use = useOf(it.data);
    if (use) { const u = document.createElement('small'); u.className = 'use ' + it.data.use; u.textContent = use; s.append(u); }
    // Taps come through the map's own gestures. A click without one is a screen reader.
    if (it.pick) { el.tabIndex = -1; el.pick = it.data; el.onclick = e => { if (!e.detail) this.onPick(it.data); }; }
    this.root.append(el); it.w = el.offsetWidth; it.h = el.offsetHeight; it.el = el;
  }
  update(camera, w, h, above, skip, clear) {
    const boxes = [...clear], max = above ? (w < 700 ? 16 : 34) : 9, cam = camera.position; let shown = 0;
    for (const it of this.items) {
      let ok = shown < max && it.data !== skip && !(this.only && it.type === 'place' && it.data.category !== this.only);
      if (ok) {
        const d = Math.hypot(cam.x - it.x, cam.z - it.z, cam.y);
        ok = above ? d < it.far && d > (it.from || 0) : it.near && d < it.near && d > 5;
        if (ok) {
          this.v.set(it.x, above ? it.y : Math.min(it.y, 4.5), it.z).project(camera);
          ok = this.v.z < 1 && Math.abs(this.v.x) < 1 && Math.abs(this.v.y) < 1;
        }
        if (ok) {
          if (!it.el) this.element(it);
          const x = (this.v.x + 1) / 2 * w - (it.type === 'place' ? 13 : it.w / 2), y = (1 - this.v.y) / 2 * h - it.h / 2;
          const b = [x - 5, y - 3, x + it.w + 5, y + it.h + 3];
          ok = x > 2 && x + it.w < w - 2 && !boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
          if (ok) { boxes.push(b); shown++; it.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
        }
      }
      if (it.el && it.on !== ok) it.el.style.visibility = ok ? 'visible' : 'hidden';
      it.on = it.el ? ok : undefined;
    }
  }
}
