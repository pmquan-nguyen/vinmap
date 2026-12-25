// Library A, part 1: x 0 to 33 on both floors, with the west wing and the courtyard.
import { SEEN } from './core.js';

export const floor1 = {
  looks: { acommon: { floor: 'darkvinyl', wall: '#f3f1ec', ceil: 'white', h: 3.4 }, agarden: { floor: '#7da35a', wall: '#e9e4d8', ceil: 'none', h: 3.4, own: true } },
  rooms: [['', 'acommon', 0, 0, 33, 21, 'Khu đón tiếp', SEEN], ['A101', 'acommon', 0, 21, 25, 40, 'Phòng học lớn'], ['', 'agarden', 25, 21, 51, 40, 'Sân trong', SEEN]],
  walls: [[0, 21, 25, 21, [[20, 1.6, 'office', 'A101']]]],
  sights: [['Khu đón tiếp', 1, 14, 17, 40, 16]],
  detail(f) {},
};
export const floor2 = {
  rooms: [['', 'acommon', 0, 0, 33, 21, 'Khu tự học', SEEN], ['', 'acommon', 0, 21, 25, 40, 'Khu đọc phía tây']],
  walls: [[0, 21, 25, 21, [[12, 3, 'gap']]]],
  sights: [['Khu tự học', 2, 30, 16, 4, 15]],
  detail(f) {},
};
