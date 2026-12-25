// Theatre B: x 0 to 42, z 0 to 65. The stage is at z = 0, the foyer at z = 49 to 65, and visitors come in at z = 65.
import { SEEN } from './core.js';

export const floor1 = {
  looks: { bhall: { floor: 'vinyl', wall: '#e8dcc3', ceil: 'white', h: 12, bare: true }, bfoyer: { floor: 'marble', wall: '#b9b6b2', ceil: 'white', h: 8, bare: true } },
  rooms: [['', 'bhall', 3.5, 0, 38.5, 49, 'Khán phòng', SEEN], ['', 'bfoyer', 3.5, 49, 38.5, 65, 'Sảnh hội trường'], ['', 'bfoyer', 0, 14, 3.5, 52, 'Hành lang trái'], ['', 'bfoyer', 38.5, 14, 42, 52, 'Hành lang phải']],
  walls: [[3.5, 0, 38.5, 0], [3.5, 0, 3.5, 65, [[33, 1.8, 'wood', 'Khán phòng'], [50.5, 2, 'gap']]], [38.5, 0, 38.5, 65, [[33, 1.8, 'wood', 'Khán phòng'], [50.5, 2, 'gap']]], [3.5, 49, 38.5, 49], [3.5, 65, 38.5, 65, [[21, 3, 'out']]], [0, 14, 0, 52], [42, 14, 42, 52], [0, 14, 3.5, 14], [38.5, 14, 42, 14], [0, 52, 3.5, 52], [38.5, 52, 42, 52]],
  sights: [['Khán phòng', 1, 21, 33, 21, 4], ['Sảnh hội trường', 1, 21, 62, 21, 50]],
  detail(f) {},
};
