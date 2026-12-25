// VinUni's Building M: rooms, walls and doors of its three floors.
// Traced from the evacuation plans on the walls, flattened and laid on one grid. Metres: x runs along the
// building, z across it. The plans have no scale; 82 m is an estimate, the proportions are measured.
import { addSurfaces } from './surfaces.js';
import * as one from './floor-1.js';
import * as two from './floor-2.js';
import * as three from './floor-3.js';

export const SIZE = { w: 82, d: 28 };

// Looks shared by rooms. h is the height of the ceiling.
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

// The floors, each in a file of its own.
// rooms: [code, look, x0, z0, x1, z1, name, seen]. Where rooms overlap, the first one wins. seen: photographed.
// walls: [x0, z0, x1, z1, doors, kind]. Doors: [where along the wall, width, kind, room whose sign it carries].
// Door kinds: wood, grey, slit (wood with a glass slit), office (black frame), frameless, glazed (wood and glass), out (to the outside, shut), gap.
// fire: red stands with extinguishers, where the plans mark them: [x, z].
const FLOORS = { 1: one, 2: two, 3: three }, pick = what => ({ 1: one[what], 2: two[what], 3: three[what] });
export const ROOMS = pick('rooms'), WALLS = pick('walls'), FIRE = pick('fire'), detail = (n, floor) => FLOORS[n].detail(floor);
// Where a floor can be left for another one, and the spot to stand on.
export const LINKS = [
  { name: 'Cầu thang chính', x: 29.7, z: 8.6 }, { name: 'Thang máy M-L1', x: 68.65, z: 5, lift: true }, { name: 'Cầu thang phía tây', x: 2.2, z: 9.8 }, { name: 'Cầu thang phía đông', x: 71.8, z: 5 },
];
// Good places to begin: [name, floor, x, z, x and z to look at].
export const SIGHTS = [1, 2, 3].flatMap(n => FLOORS[n].sights);

// A floor may bring looks and surfaces of its own.
for (const f of Object.values(FLOORS)) { Object.assign(LOOKS, f.looks); addSurfaces(f.surfaces); }

export const roomAt = (floor, x, z) => ROOMS[floor].find(r => x >= r[2] && x <= r[4] && z >= r[3] && z <= r[5]);
// One entry per numbered room, with the point a visitor is sent to.
export function rooms() {
  const out = new Map();
  for (const f of [1, 2, 3]) for (const [code, look, x0, z0, x1, z1, name, seen] of ROOMS[f]) {
    if (!code || out.has(code) || look === 'void' || code === 'M158') continue; // the plan shows no door for M158
    const door = WALLS[f].flatMap(w => (w[4] || []).filter(d => d[3] === code).map(d => w[1] === w[3] ? { x: d[0], z: w[1], across: true } : { x: w[0], z: d[0] }))[0];
    let to = { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    // Just inside the door, on the side of the room.
    if (door) to = door.across ? { x: door.x, z: door.z + 0.9 * Math.sign((z0 + z1) / 2 - door.z) } : { x: door.x + 0.9 * Math.sign((x0 + x1) / 2 - door.x), z: door.z };
    out.set(code, { code, name, floor: f, seen: !!seen, ...to, mid: { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } });
  }
  return [...out.values()].sort((a, b) => a.code.localeCompare(b.code));
}
