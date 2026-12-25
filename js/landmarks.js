// Extra shapes that make a landmark recognisable. A model is a list of parts,
// set per landmark id in data/config.json, for example
//   [{ "part": "tower", "width": 12, "height": 45, "spire": 14 }, { "part": "columns" }]
import * as THREE from 'three';
import { dist, ringArea, heading, angleDiff } from './geo.js';
import { box } from './shapes.js';
import { mainGate, fountainSquare, serviceGate } from './campus-models.js';

function add(t, geometry, matrix, slot) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.applyMatrix4(matrix);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    t.pos.push3(p.getX(i), p.getY(i), p.getZ(i)); t.nor.push3(n.getX(i), n.getY(i), n.getZ(i)); t.uv.push2(0, 0); t.slot.push1(slot);
  }
}

// Shapes set at map positions, such as a row of statues, are listed as { "at": ... }.
export function decorate(t, b, lm, { wall, top, slot: named }) {
  // Frame: the longest wall gives the building's direction; `front` is the way it faces.
  let long = 0, dir = 0;
  const r = !b.outer ? [] : ringArea(b.outer) > 0 ? b.outer : [...b.outer].reverse();
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = dist(p, q); if (l > long) { long = l; dir = heading(p, q); } });
  let turn = Number.isFinite(lm.front) ? lm.front * Math.PI / 180 : dir + Math.PI / 2, edge = 0, mid = b.center;
  if (lm.snap && b.outer) {
    // Square the front up with the wall that looks that way, and find that wall.
    const o = box(b.outer), ways = [[o.dx, o.dz, o.w], [-o.dx, -o.dz, o.w], [-o.dz, o.dx, o.h], [o.dz, -o.dx, o.h]].filter(k => k[2] <= Math.min(o.w, o.h) + 0.01).map(([x, z, l]) => ({ a: Math.atan2(x, -z), l }));
    const best = ways.sort((p, q) => Math.abs(angleDiff(turn, p.a)) - Math.abs(angleDiff(turn, q.a)))[0];
    turn = best.a; edge = best.l / 2; mid = o.at(0, 0);
  }
  const at = (part, y, spin = 0) => {
    const side = part.side || 0, ahead = (part.ahead || 0) + edge;
    return new THREE.Matrix4().makeRotationY(-turn + spin).setPosition(
      mid.x + Math.cos(turn) * side + Math.sin(turn) * ahead, y, mid.z + Math.sin(turn) * side - Math.cos(turn) * ahead);
  };
  for (const part of lm.model) {
    const w = part.width || 10, d = part.depth || w, h = part.height || 8, y = part.base ?? b.height, slot = part.color === 'roof' ? top : part.color ? named(part.color) : wall;
    const own = { mainGate, fountainSquare, serviceGate }[part.part];
    if (own) { const m = at(part, 0, part.turn ? -part.turn * Math.PI / 180 : 0); own((g, c) => add(t, g, m, named(c)), part); }
    if (part.part === 'box') add(t, new THREE.BoxGeometry(w, h, d), at(part, y + h / 2), slot);
    if (part.part === 'sphere') add(t, new THREE.SphereGeometry(w / 2, 24, 16), at(part, y + w / 2), slot);
    if (part.part === 'statue') statue(t, at(part, 0), part.scale || 1, wall);
    if (part.part === 'avenue') {
      // Pairs of statues facing each other along the building's front axis.
      for (let i = 0; i < part.count; i++) for (const k of [-1, 1])
        statue(t, at({ side: k * part.gap / 2, ahead: part.from + (part.to - part.from) * i / (part.count - 1) }, 0), 1, wall);
    }
    if (part.part === 'eiffel') eiffel(t, at(part, 0), h, named('trunk'));
    if (part.part === 'clock') {
      add(t, new THREE.BoxGeometry(4.6, h * 0.72, 4.6), at(part, h * 0.36), wall); add(t, new THREE.BoxGeometry(5.4, 0.6, 5.4), at(part, h * 0.72), named('slab'));
      add(t, new THREE.ConeGeometry(3.7, h * 0.3, 4), at(part, h * 0.87, Math.PI / 4), named('villaRed'));
      for (let i = 0; i < 4; i++) for (const [r, d, c] of [[1.75, 0.16, 'gold'], [1.45, 0.24, 'mark']]) {
        const g = new THREE.CylinderGeometry(r, r, d, 24); g.rotateX(Math.PI / 2); g.translate(0, 0, 2.35); add(t, g, at(part, h * 0.6, i * Math.PI / 2), named(c));
        const m = new THREE.BoxGeometry(0.16, 1.2, 0.1); m.translate(0, 0.5, 2.5); if (c === 'mark') { add(t, m, at(part, h * 0.6, i * Math.PI / 2), named('trunk')); const k = new THREE.BoxGeometry(0.9, 0.16, 0.1); k.translate(0.4, 0, 2.5); add(t, k, at(part, h * 0.6, i * Math.PI / 2), named('trunk')); }
      }
    }
    if (part.part === 'bridge') {
      add(t, new THREE.CylinderGeometry(9, 9, 0.12, 28), at(part, 0.06), named('water'));
      const n = 12, span = 13;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * 2 - 1, y0 = 0.35 + 2.1 * (1 - u * u), tilt = new THREE.Matrix4().makeRotationZ(-Math.atan(4.2 * u / (span / 2)));
        const put = (g, dy, z, c) => { g.applyMatrix4(tilt); g.translate(u * span / 2, y0 + dy, z); add(t, g, at(part, 0), named(c)); };
        put(new THREE.BoxGeometry(span / n * 1.15, 0.22, 2.4), 0, 0, 'accentClay');
        for (const z of [-1.2, 1.2]) { put(new THREE.BoxGeometry(span / n * 1.15, 0.14, 0.14), 1, z, 'awn0'); put(new THREE.BoxGeometry(0.14, 1, 0.14), 0.5, z, 'awn0'); }
      }
    }
    if (part.part === 'whale') {
      const L = part.length, spine = u => 4.6 - 3 * (u * 2 - 0.7) ** 2 * 0.6;
      for (let i = 0; i < 16; i++) {
        const u = i / 15, r = 0.5 + 2.9 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) ** 1.2, x = (u - 0.5) * L, y0 = Math.max(1.2, spine(u));
        const v = new THREE.SphereGeometry(0.5, 8, 6); v.translate(x, y0, 0); add(t, v, at(part, 0), named('white'));
        if (u < 0.75) { const g = new THREE.TorusGeometry(r, 0.13, 6, 18, Math.PI * 1.55); g.rotateZ(-Math.PI * 0.275); g.rotateY(Math.PI / 2); g.translate(x, Math.max(y0 - r, r * 0.72), 0); add(t, g, at(part, 0), named('white')); }
      }
      const head = new THREE.ConeGeometry(1.7, 7, 10); head.rotateZ(Math.PI / 2); head.translate(-L / 2 - 2.6, 2.6, 0); add(t, head, at(part, 0), named('white'));
      for (const z of [-1, 1]) { const f = new THREE.ConeGeometry(1.1, 4.4, 4); f.scale(1, 1, 0.22); f.rotateX(z * 1.1); f.translate(L / 2 + 0.6, 2.4, z * 1.7); add(t, f, at(part, 0), named('white')); }
    }
    if (part.part === 'facets') {
      // Cut-diamond blocks along the front.
      const n = part.count, w0 = w / n;
      for (let i = 0; i < n; i++) {
        const g = new THREE.CylinderGeometry(w0 * 0.32, w0 * 0.7, h, 4, 1); g.rotateY(Math.PI / 4); g.scale(1, 1, d / w0);
        add(t, g, at({ ...part, side: (part.side || 0) + (i + 0.5 - n / 2) * w0 }, h / 2), named(i % 3 === 1 ? 'accentBlue' : i % 3 ? 'tower3' : 'white'));
      }
    }
    if (part.part === 'vault') {
      // A barrel roof lying along the front, with a flat arch at each end.
      const g = new THREE.CylinderGeometry(d / 2, d / 2, w, 28, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.scale(1, h / (d / 2), 1); g.computeVertexNormals(); add(t, g, at(part, y), slot);
    }
    if (part.part === 'gable') add(t, extrude([[-w / 2, 0], [w / 2, 0], [0, h]], d), at(part, y), slot);
    if (part.part === 'drum') { add(t, new THREE.CylinderGeometry(w / 2, w / 2, h, 28), at(part, y + h / 2), slot); add(t, new THREE.CylinderGeometry(w / 2 + 0.6, w / 2 + 0.6, 0.7, 28), at(part, y + h), slot); }
    if (part.part === 'arch') {
      const o = part.open / 2, k = h * 0.72 - o, hole = [[-o, 0]];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14); hole.push([Math.cos(a) * o, k + Math.sin(a) * o]); }
      hole.push([o, 0]);
      add(t, extrude([[-w / 2, 0], ...hole, [w / 2, 0], [w / 2, h], [-w / 2, h]], d), at(part, 0), slot); add(t, new THREE.BoxGeometry(w + 1.4, 1, d + 1.4), at(part, h), slot);
      for (const s of [-1, 1]) add(t, new THREE.BoxGeometry(part.wing, h * 0.45, d * 0.8), at({ ...part, side: s * (w + part.wing) / 2 }, h * 0.225), slot);
    }
    if (part.part === 'colonnade') for (const s of [0, Math.PI]) {
      const r = w / 2, half = part.arc / 2;
      for (let i = 0; i < part.count; i++) { const a = s + (i / (part.count - 1) * 2 - 1) * half * 0.96; add(t, new THREE.CylinderGeometry(0.38, 0.45, h, 9), at({ side: Math.cos(a) * r, ahead: Math.sin(a) * r }, h / 2), slot); }
      add(t, arc(r - 0.9, r + 0.9, s - half, s + half, 0.9), at(part, h), slot);
    }
    // Curved steps behind a round stage.
    if (part.part === 'steps') for (let i = 0; i < part.count; i++) add(t, arc(w / 2 + i * d, w / 2 + (i + 1) * d, -Math.PI / 2 - part.arc / 2, -Math.PI / 2 + part.arc / 2, (i + 1) * h), at(part, 0), slot);
    if (part.part === 'screen') add(t, new THREE.BoxGeometry(w, h, 0.6), at(part, y + h / 2), slot);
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

// A flat outline, side by height, given a depth.
function extrude(points, d) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  return g;
}

// A curved block seen from above. Angle 0 is to the side, a quarter turn is straight ahead.
function arc(r0, r1, a0, a1, h) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 18 }); g.rotateX(-Math.PI / 2);
  return g;
}

function statue(t, m, k, slot) {
  const put = (g, y) => add(t, g, m.clone().multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(0, y, 0)), slot);
  put(new THREE.BoxGeometry(1.3, 1.5, 1.3), 0.75); put(new THREE.CylinderGeometry(0.3, 0.55, 1.7, 9), 2.35);
  put(new THREE.CylinderGeometry(0.42, 0.26, 0.5, 9), 3.3); put(new THREE.SphereGeometry(0.24, 10, 8), 3.8);
}

function eiffel(t, m, h, slot) {
  // Four curving legs that meet, two decks and a mast.
  const half = y => h * 0.2 * Math.exp(-3.1 * y / h) + h * 0.012, n = 9;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < n; i++) {
    const y0 = h * 0.88 * i / n, y1 = h * 0.88 * (i + 1) / n, a = new THREE.Vector3(sx * half(y0), y0, sz * half(y0)), b = new THREE.Vector3(sx * half(y1), y1, sz * half(y1));
    const l = a.distanceTo(b), w = Math.max(0.3, h * 0.055 * (1 - y0 / h)), g = new THREE.BoxGeometry(w, l * 1.04, w);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    add(t, g, m, slot);
  }
  for (const [y, k] of [[0.2, 2.5], [0.42, 2.7], [0.86, 5]]) { const w = half(h * y) * k, g = new THREE.BoxGeometry(w, h * 0.022, w); g.translate(0, h * y, 0); add(t, g, m, slot); }
  const mast = new THREE.ConeGeometry(h * 0.014, h * 0.14, 6); mast.translate(0, h * 0.94, 0); add(t, mast, m, slot);
}
