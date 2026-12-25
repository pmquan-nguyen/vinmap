// Collects flat pieces and turns them into one mesh for each surface.
import * as THREE from 'three';
import { isSurface, repeat, surface } from './surfaces.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new Map();
const color = c => { if (!C.has(c)) { const k = new THREE.Color(c); C.set(c, [k.r, k.g, k.b]); } return C.get(c); };
const GUESS = new THREE.Color('#9d7bff');

export class Builder {
  constructor() { this.bins = new Map(); this.extra = []; this.guess = false; }
  bin(kind) { const key = kind + (this.guess ? '|?' : ''); if (!this.bins.has(key)) this.bins.set(key, { p: [], n: [], c: [], u: [] }); return this.bins.get(key); }
  // A convex face; its corners run counter-clockwise seen from the front. paint: a colour, or the name of a surface.
  // tint is a colour for a surface. opt.glow: shines by itself; opt.led: so too, but left out in the view from above; opt.glass; opt.uv: corners in a picture; opt.kind: bin of that picture.
  face(points, paint, opt = {}) {
    const ps = points.map(p => p.isVector3 ? p : V(...p)), a = ps[0], n = V(0, 0, 0);
    for (let i = 1; i + 1 < ps.length && n.lengthSq() < 1e-9; i++) n.crossVectors(ps[i].clone().sub(a), ps[i + 1].clone().sub(a)); n.normalize();
    const tex = isSurface(paint), kind = opt.kind || (opt.led ? 'led' : opt.glow ? 'glow' : opt.glass ? 'glass' : tex ? 'map:' + paint : 'plain'), b = this.bin(kind), c = color(tex ? opt.tint || '#ffffff' : paint), size = tex ? repeat(paint) : 1;
    const uv = p => { if (Math.abs(n.y) > 0.8) return paint === 'herringbone' ? [(p.x + p.z) * 0.7071 / size, (p.x - p.z) * 0.7071 / size] : [p.x / size, -p.z / size]; const along = (Math.abs(n.x) > Math.abs(n.z) ? p.z : p.x) / size; return /[wW]ood$/.test(paint) && paint !== 'paleWood' ? [p.y / size, along] : [along, p.y / size]; };
    for (let i = 1; i + 1 < ps.length; i++) for (const j of [0, i, i + 1]) { const p = ps[j]; b.p.push(p.x, p.y, p.z); b.n.push(n.x, n.y, n.z); b.c.push(...c); b.u.push(...(opt.uv ? opt.uv[j] : uv(p))); }
  }
  up(x0, z0, x1, z1, y, paint, o) { this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], paint, o); }
  down(x0, z0, x1, z1, y, paint, o) { this.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], paint, o); }
  // An upright face from (x0,z0) to (x1,z1); you see it with (x0,z0) on your left.
  side(x0, z0, x1, z1, y0, y1, paint, o = {}) { const { uv } = o; this.face([[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], paint, uv ? { ...o, uv: [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] } : o); }
  // A box with its base at y, turned by a around its middle.
  box(x, y, z, w, h, d, paint, o = {}) {
    const a = o.a || 0, s = Math.sin(a), k = Math.cos(a), at = (u, v) => [x + u * k + v * s, z - u * s + v * k], q = [at(-w / 2, d / 2), at(w / 2, d / 2), at(w / 2, -d / 2), at(-w / 2, -d / 2)];
    for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; this.side(p[0], p[1], r[0], r[1], y, y + h, paint, o); }
    this.face(q.map(p => [p[0], y + h, p[1]]), paint, o); if (y > 0.05) this.face([...q].reverse().map(p => [p[0], y, p[1]]), paint, o);
  }
  // A thin bar between two points.
  bar(a, b, t, paint, o = {}) {
    a = V(...a); b = V(...b); const d = b.clone().sub(a).normalize(), s = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), u = d.clone().cross(s).normalize().multiplyScalar(t / 2), v = u.clone().cross(d).normalize().multiplyScalar((o.tall || t) / 2), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => u.clone().multiplyScalar(i).addScaledVector(v, j));
    for (let i = 0; i < 4; i++) { const p = k[i], q = k[(i + 1) % 4], f = [a.clone().add(p), a.clone().add(q), b.clone().add(q), b.clone().add(p)], mid = p.clone().add(q), n = f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])); this.face(n.dot(mid) > 0 ? f : f.reverse(), paint, o); }
  }
  cyl(x, y, z, r, h, paint, o = {}, n = 12) { const at = i => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]; for (let i = 0; i < n; i++) { const p = at(i + 1), q = at(i); this.side(p[0], p[1], q[0], q[1], y, y + h, paint, o); } this.face(Array.from({ length: n }, (_, i) => { const p = at(-i); return [p[0], y + h, p[1]]; }), paint, o); }
  // A lamp in a ceiling, seen from below only.
  lamp(x, z, y, r = 0.09) { this.face(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.6283) * r, y, z + Math.sin(i * 0.6283) * r]), '#fffaf0', { glow: true }); }
  // Soft darkening: strength at the first edge, nothing at the other one.
  shade(p, q, r, s, k = 0.3) { const b = this.bin('shade'); for (const [v, a] of [[p, k], [q, k], [r, 0], [p, k], [r, 0], [s, 0]]) { b.p.push(...v); b.n.push(0, 1, 0); b.c.push(0.05, 0.05, 0.08, a); b.u.push(0, 0); } }
  finish(pictures = {}) {
    const g = new THREE.Group();
    for (const [key, b] of this.bins) {
      const [kind, guess] = key.split('|'), geo = new THREE.BufferGeometry(), shade = kind === 'shade';
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(b.c, shade ? 4 : 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      const map = kind.startsWith('map:') ? surface(kind.slice(4)) : pictures[kind];
      const m = kind === 'glow' || kind === 'led' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : shade ? new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, side: THREE.DoubleSide })
        : kind === 'glass' ? new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
        : pictures[kind] ? new THREE.MeshBasicMaterial({ map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) : new THREE.MeshLambertMaterial({ vertexColors: true, map: map || null });
      const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = kind === 'glass' ? 3 : shade ? 1 : 0; mesh.userData = { guess: !!guess, kind, solid: m.isMeshLambertMaterial }; g.add(mesh);
    }
    this.bins.clear(); return g;
  }
}
// Colours the guessed parts violet, or takes that off again.
export function mark(group, on) { for (const m of group.children) if (m.userData.guess && m.userData.solid) { m.material.emissive.copy(GUESS); m.material.emissiveIntensity = on ? 0.42 : 0; } }
export function dispose(group) { for (const m of group.children) { if (m.isMesh) m.geometry.dispose(); if (m.userData.picture) m.material.map.dispose(); m.material.dispose(); } }
