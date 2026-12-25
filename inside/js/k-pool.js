// Sports complex K, part 5: z 27 to 62 on floor 1: the pool hall, and the changing rooms at x 0 to 9.
import { SEEN } from './core.js';

export const floor1 = {
  looks: { kpool: { floor: 'stone', wall: '#f4f5f3', ceil: 'white', h: 11, bare: true, dado: [1.5, '#6fa9d0'] }, kchange: { floor: 'stone', wall: '#dfe9ee', ceil: 'white', h: 3 } },
  rooms: [['', 'kpool', 9, 27, 71, 62, 'Bể bơi', SEEN], ['', 'kchange', 0, 27, 9, 62, 'Phòng thay đồ']],
  walls: [[9, 27, 9, 62, [[60.4, 1.6, 'wood', 'Phòng thay đồ']]]],
  sights: [['Bể bơi', 1, 11, 47, 60, 47]],
  detail(f) {},
};
