// VinUni's dormitory, Building J: the shared rooms on floor 1 and the shared kitchen and one flat of each kind on floor 2.
// No floor plan is public, so where rooms lie, and on which floor, is a guess.
import * as shared from './j-shared.js';
import * as flats from './j-flats.js';
import * as more from './j-more.js';
import { place } from './plan.js';

const stair = f => f.maybe(true, () => { f.stairs([[42.2, 3.6, 44.4, 7, 0, 2.15, 'z'], [42.2, 7, 47.8, 9, 2.15, 2.15, 'x'], [45.6, 7, 47.8, 3.6, 2.15, 4.3, 'z']]); f.block(42, 3.4, 48, 9.2); });
const hall = [['', 'stairs', 42, 0, 48, 9.2, 'Cầu thang']], round = [[42, 0, 48, 0], [48, 0, 48, 9.2], [42, 9.2, 48, 9.2]];
export default {
  name: 'Tòa J', title: 'Tòa J, Ký túc xá', size: { w: 48, d: 16 }, pane: '#dfe8ec', named: true, skip: ['Cầu thang'], extra: stair,
  floors: { 1: [shared.floor1, { rooms: hall, walls: round }], 2: [place(flats.floor2, 16.6, 0), more.floor2, { rooms: hall, walls: [...round, [42, 0, 42, 9.2, [[1.1, 1.8, 'gap']]]] }] },
  links: [{ name: 'Cầu thang', x: 45, z: 1.7 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Nhà ăn, phòng sinh hoạt chung, phòng đọc, bức tường lời chào, bếp chung, pantry và bốn kiểu căn hộ dựng theo ảnh của VinUni và bên thi công nội thất.'],
    ['Phần đoán', 'Vị trí các phòng, số tầng, kích thước và cầu thang. Tầng 2 đặt cạnh nhau mỗi kiểu căn hộ một căn để dễ xem, không phải cách bố trí thật. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
