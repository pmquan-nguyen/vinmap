// A small 3D model for each kind of food place. The same model stands at the street and is the picture on the pin.
import * as THREE from 'three';

// The words a place uses in its own name say most about what it sells, then its cuisine, then its category.
const NAMES = [
  ['pizza', /pizza/], ['veggie', /chay|vegan/], ['hotpot', /lẩu|hot ?pot|haidilao|kichi|manwah/], ['bread', /bánh mì|bami/], ['dessert', /chè|bingsu|granola|sữa chua/], ['rice', /cơm/],
  ['grill', /nướng|bbq|yakiniku|gogi|gyros|xiên/], ['noodle', /phở|bún|ramen|cháo|miến/], ['chicken', /chicken|donchicken|popeyes|kfc|gà/], ['seafood', /hải sản|hải sư|ốc|cua|cá|lươn|làng chài/], ['sushi', /nhật|japan/], ['beer', /beer/],
];
const CUISINES = { hot_pot: 'hotpot', barbecue: 'grill', korean_barbecue: 'grill', seafood: 'seafood', pizza: 'pizza', chicken: 'chicken', vegetarian: 'veggie', japanese: 'sushi', ice_cream: 'icecream' };
const CATEGORIES = { cafe: 'coffee', bubble_tea: 'boba', bakery: 'cake', convenience: 'store', bar: 'cocktail', canteen: 'tray', fast_food: 'burger', restaurant: 'meal' };
// Whole words only: "ốc" must not match in "quốc". \b does not know Vietnamese letters.
const has = (name, re) => new RegExp(`(?<![\\p{L}])(?:${re.source})(?![\\p{L}])`, 'u').test(name);

export function shopKind(p) {
  const name = String(p.name || '').normalize('NFC').toLowerCase(), base = CATEGORIES[p.category];
  if (p.category === 'cafe') return /coff|caf|kaf|cà phê/.test(name) ? 'coffee' : has(name, /chè|bingsu/) ? 'dessert' : has(name, /trà|tea/) ? 'tea' : 'coffee';
  if (p.category === 'restaurant' || p.category === 'fast_food') return NAMES.find(([, re]) => has(name, re))?.[0] || CUISINES[p.cuisine] || base;
  return CUISINES[p.cuisine] || base || 'meal';
}

const C = { white: 0xfffaf2, cream: 0xf6e3bf, brown: 0x6b4128, latte: 0xc8935f, wood: 0xb67a47, red: 0xd9382e, orange: 0xf08a34, yellow: 0xf6c445, green: 0x5aa845, leaf: 0x2f7d3e, pink: 0xf39bb0, blue: 0x3f86c9, grey: 0x9aa5ae, dark: 0x35404a, crust: 0xd89a4e, glass: 0xbfe6ee };

// Every model is about one unit tall and stands on y = 0, with its front towards +z.
function shapes(put) {
  const cyl = (c, r1, r0, h, x, y, z, o) => put(new THREE.CylinderGeometry(r1, r0, h, Math.max(r1, r0) > 0.12 ? 14 : 6), c, x, y + h / 2, z, o);
  const box = (c, w, h, d, x, y, z, o) => put(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o);
  const ball = (c, r, x, y, z, o) => put(new THREE.SphereGeometry(r, ...(r > 0.21 ? [12, 7] : r > 0.1 ? [8, 5] : [6, 4])), c, x, y, z, o);
  const ring = (c, r, w, x, y, z, o) => put(new THREE.TorusGeometry(r, w, 5, 14), c, x, y, z, o);
  const flat = { rx: Math.PI / 2 };
  const plate = (r = 0.62, c = C.white) => { cyl(c, r, r * 0.7, 0.09, 0, 0, 0); ring(c, r - 0.02, 0.035, 0, 0.09, 0, flat); };
  const bowl = (c, r = 0.56, h = 0.42) => { cyl(c, r * 0.5, r * 0.55, 0.06, 0, 0, 0); cyl(c, r, r * 0.48, h, 0, 0.06, 0); ring(c, r - 0.01, 0.04, 0, h + 0.06, 0, flat); };
  const sticks = (x, y, z) => { for (const d of [0, 0.09]) cyl(C.wood, 0.024, 0.018, 1.05, x + d, y, z - d, { rz: -0.75, rx: -0.25 }); };
  const steam = (y, n = 2) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.26; ball(C.white, 0.075, x, y, 0); ball(C.white, 0.055, x + 0.05, y + 0.13, 0); ball(C.white, 0.035, x, y + 0.23, 0); } };
  return {
    coffee() { cyl(C.white, 0.56, 0.42, 0.07, 0, 0, 0); cyl(C.white, 0.42, 0.27, 0.5, 0, 0.07, 0); cyl(C.brown, 0.37, 0.37, 0.02, 0, 0.565, 0); ring(C.white, 0.17, 0.05, 0.45, 0.35, 0); steam(0.76); },
    tea() { ball(C.leaf, 0.4, 0, 0.36, 0, { sy: 0.85 }); cyl(C.leaf, 0.2, 0.24, 0.07, 0, 0.66, 0); ball(C.yellow, 0.07, 0, 0.78, 0); cyl(C.leaf, 0.05, 0.1, 0.4, -0.47, 0.3, 0, { rz: 0.8 }); ring(C.leaf, 0.2, 0.045, 0.43, 0.4, 0); cyl(C.leaf, 0.24, 0.26, 0.06, 0, 0, 0); },
    boba() { cyl(C.latte, 0.36, 0.25, 0.72, 0, 0, 0); for (let i = 0; i < 16; i++) { const a = i * 2.4; ball(C.dark, 0.055, Math.cos(a) * (0.26 + (i % 4) * 0.018), 0.07 + (i % 4) * 0.085, Math.sin(a) * (0.26 + (i % 4) * 0.018)); } cyl(C.white, 0.4, 0.4, 0.05, 0, 0.72, 0); ball(C.white, 0.34, 0, 0.76, 0, { sy: 0.45 }); cyl(C.pink, 0.05, 0.05, 0.62, 0.05, 0.6, 0, { rz: -0.18 }); },
    dessert() { cyl(C.glass, 0.26, 0.3, 0.06, 0, 0, 0); cyl(C.glass, 0.06, 0.06, 0.18, 0, 0.05, 0); cyl(C.red, 0.3, 0.16, 0.2, 0, 0.22, 0); cyl(C.yellow, 0.38, 0.3, 0.15, 0, 0.42, 0); cyl(C.green, 0.44, 0.38, 0.12, 0, 0.57, 0); for (const [x, z] of [[-0.2, 0], [0.2, 0.05], [0, 0.2], [0, -0.2], [0, 0]]) ball(C.white, 0.2, x, 0.74 + (x || z ? 0 : 0.12), z); ball(C.red, 0.08, 0, 1.08, 0); },
    icecream() { cyl(C.crust, 0.32, 0.04, 0.6, 0, 0, 0); ball(C.pink, 0.31, 0, 0.7, 0); ball(C.cream, 0.25, 0, 0.99, 0); ball(C.red, 0.08, 0, 1.25, 0); },
    cake() { cyl(C.white, 0.6, 0.6, 0.05, 0, 0, 0); cyl(C.pink, 0.5, 0.5, 0.34, 0, 0.05, 0); cyl(C.white, 0.51, 0.51, 0.08, 0, 0.36, 0); cyl(C.cream, 0.32, 0.32, 0.26, 0, 0.44, 0); for (let i = 0; i < 7; i++) ball(C.red, 0.065, Math.cos(i * 0.9) * 0.41, 0.48, Math.sin(i * 0.9) * 0.41); cyl(C.blue, 0.03, 0.03, 0.2, 0, 0.7, 0); ball(C.yellow, 0.05, 0, 0.95, 0, { sy: 1.5 }); },
    bread() { ball(C.crust, 0.3, 0, 0.27, 0, { sx: 2.3, sy: 0.85 }); box(C.green, 1.1, 0.07, 0.3, 0, 0.3, 0.17, { rx: 0.5 }); box(C.red, 0.95, 0.06, 0.2, 0, 0.36, 0.2, { rx: 0.5 }); ball(C.crust, 0.27, 0, 0.47, -0.05, { sx: 2.4, sy: 0.7 }); for (const x of [-0.35, 0, 0.35]) box(C.cream, 0.05, 0.03, 0.26, x, 0.64 - Math.abs(x) * 0.12, -0.03, { ry: 0.5 }); },
    noodle() { bowl(C.red); cyl(C.yellow, 0.5, 0.5, 0.03, 0, 0.45, 0); for (const r of [0.38, 0.27, 0.15]) ring(C.cream, r, 0.045, 0, 0.5, 0, flat); ball(C.white, 0.12, 0.2, 0.53, 0.2, { sy: 0.5 }); ball(C.orange, 0.06, 0.2, 0.58, 0.2, { sy: 0.6 }); for (const [x, z] of [[-0.25, 0.15], [-0.1, 0.3], [-0.3, -0.05]]) ball(C.green, 0.07, x, 0.55, z); sticks(0.1, 0.42, -0.1); },
    rice() { bowl(C.blue); ball(C.white, 0.49, 0, 0.47, 0, { sy: 0.75 }); box(C.orange, 0.34, 0.07, 0.2, 0.08, 0.77, 0.2, { rx: 0.6 }); ball(C.green, 0.08, -0.22, 0.74, 0.2); sticks(0.12, 0.5, -0.15); },
    pizza() { cyl(C.wood, 0.68, 0.68, 0.05, 0, 0, 0); cyl(C.yellow, 0.56, 0.56, 0.07, 0, 0.05, 0); ring(C.crust, 0.56, 0.08, 0, 0.11, 0, flat); for (let i = 0; i < 6; i++) cyl(C.red, 0.1, 0.1, 0.04, Math.cos(i * 1.05) * 0.33, 0.11, Math.sin(i * 1.05) * 0.33); cyl(C.red, 0.1, 0.1, 0.04, 0, 0.11, 0); for (let i = 0; i < 4; i++) ball(C.green, 0.05, Math.cos(i * 1.6 + 0.5) * 0.2, 0.15, Math.sin(i * 1.6 + 0.5) * 0.2); },
    chicken() { cyl(C.red, 0.46, 0.32, 0.5, 0, 0, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; box(C.white, 0.09, 0.48, 0.03, Math.sin(a) * 0.4, 0.01, Math.cos(a) * 0.4, { ry: a, rx: 0 }); } for (const [x, z, r] of [[-0.18, 0.1, -0.5], [0.2, 0.05, 0.45], [0, -0.18, 0]]) { ball(C.crust, 0.23, x, 0.62, z, { sy: 1.15 }); cyl(C.cream, 0.05, 0.05, 0.34, x * 1.7, 0.75, z, { rz: -r }); ball(C.white, 0.08, x * 2.2, 1.1, z); } },
    burger() { cyl(C.crust, 0.5, 0.46, 0.18, 0, 0, 0); cyl(C.brown, 0.53, 0.53, 0.14, 0, 0.18, 0); box(C.yellow, 0.84, 0.04, 0.84, 0, 0.32, 0, { ry: 0.6 }); cyl(C.red, 0.5, 0.5, 0.07, 0, 0.36, 0); cyl(C.green, 0.57, 0.55, 0.06, 0, 0.43, 0); ball(C.crust, 0.52, 0, 0.5, 0, { sy: 0.72 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + i * 0.03; ball(C.cream, 0.03, Math.cos(a) * r, 0.5 + 0.37 * Math.sqrt(1 - (r / 0.52) ** 2) , Math.sin(a) * r); } },
    hotpot() { cyl(C.dark, 0.34, 0.4, 0.16, 0, 0, 0); cyl(C.grey, 0.62, 0.5, 0.34, 0, 0.16, 0); ring(C.grey, 0.61, 0.045, 0, 0.5, 0, flat); put(new THREE.CylinderGeometry(0.57, 0.57, 0.03, 12, 1, false, 0, Math.PI), C.red, 0, 0.5, 0); put(new THREE.CylinderGeometry(0.57, 0.57, 0.03, 12, 1, false, Math.PI, Math.PI), C.cream, 0, 0.5, 0); for (const s of [-1, 1]) ring(C.dark, 0.12, 0.04, s * 0.7, 0.4, 0, flat); for (const [x, z, c] of [[0.25, 0.2, C.green], [0.3, -0.15, C.orange], [-0.25, 0.15, C.leaf], [-0.2, -0.2, C.white]]) ball(c, 0.1, x, 0.55, z); steam(0.78, 3); },
    grill() { cyl(C.dark, 0.58, 0.34, 0.3, 0, 0.18, 0); for (const a of [0.5, 2.6, 4.7]) cyl(C.dark, 0.045, 0.045, 0.24, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); cyl(C.orange, 0.52, 0.52, 0.02, 0, 0.47, 0); for (const z of [-0.26, 0, 0.26]) { box(C.wood, 1.35, 0.03, 0.04, 0.05, 0.55, z); for (const [i, c] of [C.brown, C.green, C.red, C.brown].entries()) box(c, 0.17, 0.16, 0.17, -0.3 + i * 0.2, 0.49, z); } },
    seafood() { ball(C.red, 0.36, 0, 0.34, 0, { sx: 1.35, sy: 0.65 }); for (const s of [-1, 1]) { ball(C.white, 0.07, s * 0.14, 0.66, 0.2); ball(C.dark, 0.04, s * 0.14, 0.67, 0.26); cyl(C.red, 0.05, 0.05, 0.4, s * 0.52, 0.36, 0.14, { rz: -s * 0.6 }); ball(C.red, 0.18, s * 0.66, 0.82, 0.14, { sy: 1.2 }); box(C.white, 0.08, 0.2, 0.4, s * 0.66, 0.9, 0.14); for (const z of [-0.2, 0, 0.2]) cyl(C.red, 0.035, 0.03, 0.42, s * 0.53, 0.02, z, { rz: s * 0.9 }); } },
    sushi() { box(C.wood, 1.35, 0.08, 0.75, 0, 0.1, 0); for (const x of [-0.45, 0.45]) box(C.wood, 0.1, 0.1, 0.7, x, 0, 0); for (const [x, c] of [[-0.42, C.orange], [0, C.red]]) { ball(C.white, 0.2, x, 0.3, 0, { sz: 1.5, sy: 0.8 }); box(c, 0.32, 0.1, 0.62, x, 0.4, 0); box(C.dark, 0.34, 0.24, 0.1, x, 0.28, 0); } cyl(C.dark, 0.19, 0.19, 0.3, 0.44, 0.18, 0); cyl(C.white, 0.16, 0.16, 0.02, 0.44, 0.48, 0); cyl(C.orange, 0.07, 0.07, 0.03, 0.44, 0.49, 0); },
    veggie() { bowl(C.wood, 0.56, 0.36); for (let i = 0; i < 8; i++) ball(i % 2 ? C.green : C.leaf, 0.2, Math.cos(i * 0.785) * 0.32, 0.5, Math.sin(i * 0.785) * 0.32); ball(C.green, 0.26, 0, 0.6, 0); for (const [x, z] of [[0.2, 0.28], [-0.25, 0.2], [0.05, -0.25]]) ball(C.red, 0.11, x, 0.68, z); ball(C.leaf, 0.2, 0.1, 0.95, 0, { sx: 0.45, sz: 0.2, sy: 1.3, rz: -0.4 }); ball(C.leaf, 0.17, -0.1, 0.92, 0, { sx: 0.45, sz: 0.2, sy: 1.3, rz: 0.5 }); },
    meal() { plate(0.66); ball(C.grey, 0.5, 0, 0.13, 0, { sy: 0.95 }); cyl(C.yellow, 0.53, 0.53, 0.06, 0, 0.09, 0); ball(C.yellow, 0.08, 0, 0.66, 0); },
    tray() { box(C.orange, 1.35, 0.07, 0.95, 0, 0, 0); cyl(C.white, 0.3, 0.2, 0.2, -0.32, 0.07, 0.12); ball(C.white, 0.26, -0.32, 0.27, 0.12, { sy: 0.7 }); cyl(C.blue, 0.24, 0.16, 0.16, 0.25, 0.07, 0.2); cyl(C.green, 0.2, 0.2, 0.03, 0.25, 0.22, 0.2); cyl(C.yellow, 0.24, 0.2, 0.07, 0.1, 0.07, -0.26); ball(C.brown, 0.15, 0.1, 0.18, -0.26, { sy: 0.7 }); cyl(C.red, 0.13, 0.1, 0.42, 0.52, 0.07, -0.22); },
    store() { box(C.white, 1.2, 0.62, 0.75, 0, 0, 0); box(C.glass, 0.5, 0.32, 0.03, -0.27, 0.14, 0.38); box(C.blue, 0.3, 0.44, 0.03, 0.32, 0, 0.38); for (let i = 0; i < 6; i++) box(i % 2 ? C.white : C.green, 0.2, 0.05, 0.36, -0.5 + i * 0.2, 0.55, 0.5, { rx: 0.45 }); box(C.green, 1.24, 0.22, 0.79, 0, 0.62, 0); box(C.white, 0.7, 0.1, 0.02, 0, 0.68, 0.4); },
    beer() { cyl(C.yellow, 0.34, 0.34, 0.68, 0, 0.04, 0); cyl(C.glass, 0.37, 0.37, 0.07, 0, 0, 0); ring(C.glass, 0.2, 0.055, 0.42, 0.4, 0); for (let i = 0; i < 6; i++) ball(C.white, 0.16, Math.cos(i * 1.05) * 0.2, 0.76, Math.sin(i * 1.05) * 0.2); ball(C.white, 0.2, 0, 0.85, 0); },
    cocktail() { cyl(C.glass, 0.32, 0.34, 0.05, 0, 0, 0); cyl(C.glass, 0.035, 0.035, 0.42, 0, 0.04, 0); cyl(C.pink, 0.5, 0.03, 0.42, 0, 0.44, 0); ring(C.white, 0.5, 0.03, 0, 0.87, 0, flat); ball(C.green, 0.08, 0.12, 0.92, 0.1); cyl(C.wood, 0.015, 0.015, 0.6, 0.15, 0.7, 0.05, { rz: -0.7 }); cyl(C.orange, 0.17, 0.17, 0.04, -0.47, 0.83, 0, { rx: Math.PI / 2 }); },
  };
}

const material = new THREE.MeshLambertMaterial({ vertexColors: true });
const made = new Map();
function geometry(kind) {
  if (made.has(kind)) return made.get(kind);
  const pos = [], nor = [], col = [], c = new THREE.Color(), m = new THREE.Matrix4(), e = new THREE.Euler();
  shapes((g, color, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) => {
    g = g.toNonIndexed(); g.scale(sx, sy, sz); g.applyMatrix4(m.makeRotationFromEuler(e.set(rx, ry, rz)).setPosition(x, y, z)); c.set(color);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  })[kind]();
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  made.set(kind, g); return g;
}

// Pictures of the models for the pins and the list. Without them the flat symbols stay.
export function shopPictures(kinds) {
  const out = {};
  try {
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), size = 112;
    r.setSize(size, size, false);
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20), sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(-2, 4, 3); scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xd8c8b8, 2));
    const eye = new THREE.Vector3(1.6, 3.1, 4.4), v = new THREE.Vector3();
    for (const kind of kinds) {
      const mesh = new THREE.Mesh(geometry(kind), material); scene.add(mesh);
      cam.position.copy(eye); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      // Fill the picture whatever the shape of the model.
      const b = new THREE.Box3(), p = mesh.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(cam.matrixWorldInverse));
      const half = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 * 1.04, x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2;
      Object.assign(cam, { left: x - half, right: x + half, top: y + half, bottom: y - half }); cam.updateProjectionMatrix();
      r.render(scene, cam); out[kind] = r.domElement.toDataURL('image/png'); scene.remove(mesh);
    }
    r.dispose(); r.forceContextLoss();
  } catch (e) { console.warn('No model pictures', e); }
  return out;
}

// The models at the street. One draw call for each kind.
export class Shops {
  constructor(world, places) {
    this.world = world; this.sets = []; this.size = 0;
    const kinds = new Map();
    for (const p of places) if (p.pin && !p.pinRoof) { if (!kinds.has(p.shop)) kinds.set(p.shop, []); kinds.get(p.shop).push(p); }
    for (const [kind, list] of kinds) {
      const mesh = new THREE.InstancedMesh(geometry(kind), material, list.length), at = list.map(p => {
        const r = world.roadNear(p.pin, 70), a = r ? Math.atan2(r.x - p.pin.x, r.z - p.pin.z) : 0; return { ...p.pin, a };
      });
      world.scene.add(mesh); this.sets.push({ mesh, at });
    }
  }
  // Larger from above, so that a model can be told apart at a glance, and shop-sign size at the street.
  update(above, zoom) {
    const size = above ? 7 : 2.4, on = !above || zoom < 1000;
    for (const s of this.sets) s.mesh.visible = on;
    if (size === this.size) return;
    this.size = size;
    const m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), k = new THREE.Vector3(size, size, size), v = new THREE.Vector3();
    for (const { mesh, at } of this.sets) { at.forEach((p, i) => mesh.setMatrixAt(i, m.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(up, p.a), k))); mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
  }
}
