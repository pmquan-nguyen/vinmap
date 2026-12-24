// Map projection and small geometry helpers.
// World space is in metres around an origin: x = east, z = south, y = up.
let lon0 = 105.945, lat0 = 20.989, kx = 1, ky = 1;

export function setOrigin(lon, lat) {
  lon0 = lon; lat0 = lat;
  ky = 110574 + 1120 * Math.sin(lat * Math.PI / 180) ** 2;
  kx = 111320 * Math.cos(lat * Math.PI / 180);
}
export const toWorld = ([lon, lat]) => ({ x: (lon - lon0) * kx, z: -(lat - lat0) * ky });
export const toLonLat = p => [lon0 + p.x / kx, lat0 - p.z / ky];

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t) });
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Heading in radians, clockwise from north.
export const heading = (a, b) => Math.atan2(b.x - a.x, -(b.z - a.z));
export const angleDiff = (from, to) => {
  let d = (to - from) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

// Closest point to p on segment ab: { x, z, t, d }.
export function closestOnSegment(p, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz;
  const t = l2 ? clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / l2, 0, 1) : 0;
  const x = a.x + dx * t, z = a.z + dz * t;
  return { x, z, t, d: Math.hypot(p.x - x, p.z - z) };
}

export function inRing(p, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a.z > p.z) !== (b.z > p.z) && p.x < (b.x - a.x) * (p.z - a.z) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

export function ringArea(r) {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j].x * r[i].z - r[i].x * r[j].z;
  return s / 2;
}
export function centroid(r) {
  let x = 0, z = 0;
  for (const p of r) { x += p.x; z += p.z; }
  return { x: x / r.length, z: z / r.length };
}

// Uniform grid used to look up nearby items by bounding box.
export class Grid {
  constructor(size = 40) { this.size = size; this.cells = new Map(); }
  add(item, x0, z0, x1, z1) {
    const s = this.size;
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = i + ',' + j;
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(item);
      }
  }
  near(p, r) {
    const s = this.size, out = new Set();
    for (let i = Math.floor((p.x - r) / s); i <= Math.floor((p.x + r) / s); i++)
      for (let j = Math.floor((p.z - r) / s); j <= Math.floor((p.z + r) / s); j++)
        for (const it of this.cells.get(i + ',' + j) || []) out.add(it);
    return out;
  }
}

// Repeatable random numbers, so trees stand in the same place on every visit.
export function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
