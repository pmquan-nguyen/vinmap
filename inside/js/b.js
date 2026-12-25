// VinUni's theatre, Building B: the auditorium and its foyer. The rest of the building is not modelled.
// The size follows the outline in OpenStreetMap; no scaled plan is public, so depths and heights are guesses.
import * as hall from './b-hall.js';

export default {
  name: 'Tòa B', title: 'Tòa B, Hội trường', size: { w: 42, d: 65 }, named: true, pane: '#dfe8ec', floors: { 1: [hall.floor1] }, links: [],
  words: ['Dựng theo ảnh, kích thước phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Sân khấu, màn hình, dãy ghế đỏ, vòm tường và trần của khán phòng dựng theo ảnh tham quan của VinUni.'],
    ['Phần đoán', 'Kích thước, số ghế, độ dốc và sảnh đá, vì ảnh sảnh không rõ. Các phòng phụ không được dựng. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
