// VinUni's dormitory, Building J: the shared rooms on floor 1 and one flat of each kind on floor 2.
// The outline in OpenStreetMap is about 60 by 21 m. No floor plan is public, so where rooms lie, and on which floor, is a guess.
import * as shared from './j-shared.js';
import * as flats from './j-flats.js';

const stair = f => f.maybe(true, () => { f.stairs([[27.4, 5.8, 29.6, 2.4, 0, 2.15, 'z'], [27.4, 0.4, 32.6, 2.4, 2.15, 2.15, 'x'], [30.4, 2.4, 32.6, 5.8, 2.15, 4.3, 'z']]); f.block(27, 0, 33, 6); });
export default {
  name: 'Tòa J', title: 'Tòa J, Ký túc xá', size: { w: 60, d: 21 }, pane: '#dfe8ec', named: true, skip: ['Cầu thang'], extra: stair,
  floors: { 1: [shared.floor1], 2: [flats.floor2] },
  links: [{ name: 'Cầu thang', x: 30, z: 7.6 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Nhà ăn, phòng sinh hoạt chung, phòng đọc, bức tường lời chào và ba kiểu căn hộ dựng theo ảnh tham quan của VinUni.'],
    ['Phần đoán', 'Vị trí các phòng, số tầng, kích thước và cầu thang. Tầng 2 đặt cạnh nhau mỗi kiểu căn hộ một căn để dễ xem, không phải cách bố trí thật. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
