// The building that is open: its size, looks, rooms, walls and stairs. Each building is a module of its own.
// Metres: x runs along the building, z across it, y = 0 is the floor of every storey.
import { addSurfaces } from './surfaces.js';

const BUILDINGS = { M: () => import('./m.js'), A: () => import('./a.js'), B: () => import('./b.js'), K: () => import('./k.js'), I: () => import('./i.js'), J: () => import('./j.js'), L: () => import('./l.js'), C: () => import('./c.js'), G: () => import('./g.js'), E: () => import('./e.js'), F: () => import('./f.js') };

export const TITLES = { M: 'Tòa M, Giảng đường', A: 'Tòa A, Thư viện', B: 'Tòa B, Hội trường', C: 'Tòa C, Giảng đường', E: 'Tòa E, Căng tin và giảng đường', F: 'Tòa F, Trung tâm mô phỏng y khoa', G: 'Tòa G, Phòng thí nghiệm', K: 'Tòa K, Thể thao trong nhà', I: 'Tòa I, Sảnh chính', J: 'Tòa J, Ký túc xá', L: 'Phòng học VinUni (chưa rõ tòa)' };

// Looks shared by rooms. h is the height of the ceiling. A building may add its own, with these extras:
// own: walls, floor and ceiling are drawn in detail(); bare: no windows and lamps of the usual kind; dado: [height, paint] of a band along the foot of the walls.
export const LOOKS = {
  plain: { floor: 'vinyl', wall: '#f3efe6', ceil: 'white', h: 3 },
  corridor: { floor: 'vinyl', wall: '#f1ebdf', ceil: 'holes', h: 3 },
  stairs: { floor: 'stone', wall: '#f3efe6', ceil: 'white', h: 4.3 },
  class: { floor: 'vinyl', wall: '#eeeff3', ceil: 'tiles', h: 3 },
  office: { floor: 'vinyl', wall: '#f5f4f1', ceil: 'bluetiles', h: 3 },
  tunnel: { floor: 'herringbone', wall: 'concrete', ceil: 'none', h: 3 },
  lobby: { floor: 'herringbone', wall: '#f2f0ec', ceil: 'white', h: 3 },
  study: { floor: 'herringbone', wall: 'paleWood', ceil: 'white', h: 3 },
  blue: { floor: 'herringbone', wall: '#274a86', ceil: 'white', h: 3 },
  bluedark: { floor: 'darkvinyl', wall: '#274a86', ceil: 'copper', h: 2.85 },
  marble: { floor: 'marble', wall: '#f7f7f5', ceil: 'white', h: 3 },
  wet: { floor: 'stone', wall: '#cfe0e6', ceil: 'white', h: 2.8 },
  forum: { floor: 'carpet', wall: '#7389b8', ceil: 'none', h: 4.2 },
  hall: { floor: 'herringbone', wall: 'concrete', ceil: 'none', h: 9.8 },
  balcony: { floor: 'vinyl', wall: 'concrete', ceil: 'none', h: 3 },
  void: { floor: 'none', wall: 'concrete', ceil: 'none', h: 3 },
};

// What a building module exports as its default:
// name, title, size { w, d }, floors { 1: [parts], ... }, links, about [[heading, text], ...],
// and if wanted: words [photographed, not photographed], pane (paint of the windows), sky (what lies behind clear glass), named (rooms without a number are listed too), extra(floor).
// A part has any of: rooms, walls, fire, sights, looks, surfaces, detail(floor).
// place(part, x, z, turned) puts a part that has its own corner at 0, 0 somewhere else; turned: by half a turn, so that its corner is the far one.
// rooms: [code, look, x0, z0, x1, z1, name, seen]. Where rooms overlap, the first one wins. seen: photographed.
// walls: [x0, z0, x1, z1, doors, kind]. Doors: [where along the wall, width, kind, code or name of the room whose sign it carries].
// Door kinds: wood, grey, slit (wood with a glass slit), office (black frame), frameless, glazed (wood and glass), out (to the outside, shut), gap.
// fire: red stands with extinguishers: [x, z].
// links: where a floor can be left for another one, and the spot to stand on. sights: good places to begin: [name, floor, x, z, x and z to look at].
export let ID, PLAN, SIZE, FLOORS, ROOMS, WALLS, FIRE, LINKS, SIGHTS;

export async function load(id) {
  ID = BUILDINGS[id] ? id : 'M'; PLAN = (await BUILDINGS[ID]()).default; SIZE = PLAN.size; LINKS = PLAN.links; FLOORS = Object.keys(PLAN.floors).map(Number);
  const gather = what => Object.fromEntries(FLOORS.map(n => [n, PLAN.floors[n].flatMap(part => part[what] || [])]));
  ROOMS = gather('rooms'); WALLS = gather('walls'); FIRE = gather('fire'); SIGHTS = FLOORS.flatMap(n => gather('sights')[n]);
  for (const part of FLOORS.flatMap(n => PLAN.floors[n])) { Object.assign(LOOKS, part.looks); addSurfaces(part.surfaces); }
}
export const detail = (n, floor) => { for (const part of PLAN.floors[n]) part.detail?.(floor); };
export function place(part, ox, oz, turned) {
  const k = turned ? -1 : 1, X = x => ox + k * x, Z = z => oz + k * z, area = (x0, z0, x1, z1) => turned ? [X(x1), Z(z1), X(x0), Z(z0)] : [X(x0), Z(z0), X(x1), Z(z1)];
  return {
    ...part,
    rooms: part.rooms?.map(([code, look, x0, z0, x1, z1, ...more]) => [code, look, ...area(x0, z0, x1, z1), ...more]),
    walls: part.walls?.map(([x0, z0, x1, z1, doors = [], ...more]) => [...area(x0, z0, x1, z1), doors.map(([at, ...d]) => [z0 === z1 ? X(at) : Z(at), ...d]), ...more]),
    fire: part.fire?.map(([x, z]) => [X(x), Z(z)]), sights: part.sights?.map(([name, f, x, z, tx, tz]) => [name, f, X(x), Z(z), X(tx), Z(tz)]),
    detail(f) { const from = f.raised.length; f.b.place = f.place = [ox, oz, k]; part.detail?.(f); f.b.place = f.place = null; for (const r of f.raised.slice(from)) r.splice(0, 4, ...area(...r)); },
  };
}

export const roomAt = (floor, x, z) => ROOMS[floor].find(r => x >= r[2] && x <= r[4] && z >= r[3] && z <= r[5]);
// How doors and lists call a room: by its number, or else by its name.
export const idOf = r => r && (r[0] || r[6]);
// One entry per numbered room, with the point a visitor is sent to.
export function rooms() {
  const out = new Map();
  for (const f of FLOORS) for (const r of ROOMS[f]) {
    const [code, look, x0, z0, x1, z1, name, seen] = r, id = PLAN.named ? idOf(r) : code;
    if (!id || out.has(id) || look === 'void' || PLAN.skip?.includes(id)) continue;
    const door = WALLS[f].flatMap(w => (w[4] || []).filter(d => d[3] === id).map(d => w[1] === w[3] ? { x: d[0], z: w[1], across: true } : { x: w[0], z: d[0] }))[0];
    let to = { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    // Just inside the door, on the side of the room.
    if (door) to = door.across ? { x: door.x, z: door.z + 0.9 * Math.sign((z0 + z1) / 2 - door.z) } : { x: door.x + 0.9 * Math.sign((x0 + x1) / 2 - door.x), z: door.z };
    out.set(id, { id, code, name, floor: f, seen: !!seen, ...to, mid: { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } });
  }
  return [...out.values()].sort((a, b) => (a.code || '~').localeCompare(b.code || '~'));
}
