// VinUni's Building C: two of its classrooms. C401 is certain, C202 a match by eye; the lobby and the stair between them are made up.
import * as team from './c-team.js';
import * as theatre from './c-theatre.js';
import { place } from './plan.js';

const lobby = { rooms: [['', 'stairs', 0, 3.2, 6, 21, 'Sảnh thang']] }, shell = [[0, 3.2, 6, 3.2], [0, 3.2, 0, 21], [0, 21, 6, 21]];
const stair = f => f.maybe(true, () => { f.stairs([[0.2, 8.8, 2.4, 5.4, 0, 2.15, 'z'], [0.2, 3.4, 5.8, 5.4, 2.15, 2.15, 'x'], [3.6, 5.4, 5.8, 8.8, 2.15, 4.3, 'z']]); f.block(0, 3.2, 6, 9); });
export default {
  name: 'Tòa C', title: 'Tòa C, Giảng đường', size: { w: 25.6, d: 24.4 }, pane: '#dfe8ec', named: true, extra: stair,
  floors: {
    2: [place(theatre.floor2, -24.8, 0), { ...lobby, walls: [...shell, [6, 3.2, 6, 21, [[14.5, 2, 'gap']]]] }],
    4: [place(team.room, 6, 12.2), place(team.side, 6, 12.2), place(team.side, 25.6, 12.2, true), { ...lobby, walls: [...shell, [6, 3.2, 6, 21, [[12.2, 1.6, 'slit', 'C401']]]] }],
  },
  links: [{ name: 'Cầu thang', x: 3, z: 11 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh và sơ đồ bàn ghế', 'Phòng C401 dựng theo ảnh và sơ đồ bàn ghế của VinUni. Giảng đường bậc dựng theo ảnh tham quan.'],
    ['Phần đoán', 'Giảng đường bậc được cho là phòng C202 vì trông giống ảnh phòng này. Kích thước, sảnh, cầu thang và chỗ của hai phòng trên mỗi tầng cũng là phỏng đoán. Các phòng khác của tòa không được dựng. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
