// Extra shapes that make a landmark recognisable. A model is a list of parts,
// set per landmark id in data/config.json, for example
//   [{ "part": "tower", "width": 12, "height": 45, "spire": 14 }, { "part": "columns" }]
import * as THREE from 'three';
import { dist, ringArea, heading } from './geo.js';

function add(t, geometry, matrix, slot) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.applyMatrix4(matrix);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    t.pos.push(p.getX(i), p.getY(i), p.getZ(i)); t.nor.push(n.getX(i), n.getY(i), n.getZ(i)); t.uv.push(0, 0); t.slot.push(slot);
  }
}

// Shapes set at map positions, such as a row of statues, are listed as { "at": ... }.
export function decorate(t, b, lm, { wall, top, gold }) {
  // Frame: the longest wall gives the building's direction; `front` is the way it faces.
  let long = 0, dir = 0;
  const r = !b.outer ? [] : ringArea(b.outer) > 0 ? b.outer : [...b.outer].reverse();
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = dist(p, q); if (l > long) { long = l; dir = heading(p, q); } });
  const front = Number.isFinite(lm.front) ? lm.front * Math.PI / 180 : null;
  const turn = front ?? dir + Math.PI / 2;
  const at = (part, y, spin = 0) => {
    const side = part.side || 0, ahead = part.ahead || 0;
    return new THREE.Matrix4().makeRotationY(-turn + spin).setPosition(
      b.center.x + Math.cos(turn) * side + Math.sin(turn) * ahead, y, b.center.z + Math.sin(turn) * side - Math.cos(turn) * ahead);
  };
  for (const part of lm.model) {
    const w = part.width || 10, d = part.depth || w, h = part.height || 8, y = part.base ?? b.height, slot = { roof: top, gold }[part.color] ?? wall;
    if (part.part === 'box') add(t, new THREE.BoxGeometry(w, h, d), at(part, y + h / 2), slot);
    if (part.part === 'sphere') add(t, new THREE.SphereGeometry(w / 2, 24, 16), at(part, y + w / 2), slot);
    if (part.part === 'statue') statue(t, at(part, 0), part.scale || 1, wall);
    if (part.part === 'avenue') {
      // Pairs of statues facing each other along the building's front axis.
      for (let i = 0; i < part.count; i++) for (const k of [-1, 1])
        statue(t, at({ side: k * part.gap / 2, ahead: part.from + (part.to - part.from) * i / (part.count - 1) }, 0), 1, wall);
    }
    if (part.part === 'tower') {
      const s = part.spire || w * 0.9;
      add(t, new THREE.BoxGeometry(w, h - y, d), at(part, (y + h) / 2), wall);
      add(t, new THREE.BoxGeometry(w * 1.12, 0.9, d * 1.12), at(part, h), wall);
      add(t, new THREE.ConeGeometry(w * 0.74, s, 4, 1), at(part, h + s / 2 + 0.4, Math.PI / 4), top);
    }
    if (part.part === 'dome') {
      add(t, new THREE.CylinderGeometry(w / 2, w / 2, h, 24), at(part, y + h / 2), wall);
      add(t, new THREE.SphereGeometry(w / 2 * 1.04, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), at(part, y + h), top);
      add(t, new THREE.ConeGeometry(w * 0.05, w * 0.3, 8), at(part, y + h + w * 0.65), wall);
    }
    if (part.part === 'pitched') {
      const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
      const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
      add(t, g, at(part, y), top);
    }
    if (part.part === 'columns') {
      const n = part.count || 6, ch = part.height || b.height * 0.7;
      for (let i = 0; i < n; i++) add(t, new THREE.CylinderGeometry(0.55, 0.65, ch, 10), at({ ...part, side: (part.side || 0) + (i / (n - 1) - 0.5) * w }, ch / 2), wall);
      add(t, new THREE.BoxGeometry(w + 3, 1.4, d === w ? 4 : d), at(part, ch + 0.7), wall);
    }
  }
}

function statue(t, m, k, slot) {
  const put = (g, y) => add(t, g, m.clone().multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(0, y, 0)), slot);
  put(new THREE.BoxGeometry(1.3, 1.5, 1.3), 0.75); put(new THREE.CylinderGeometry(0.3, 0.55, 1.7, 9), 2.35);
  put(new THREE.CylinderGeometry(0.42, 0.26, 0.5, 9), 3.3); put(new THREE.SphereGeometry(0.24, 10, 8), 3.8);
}
