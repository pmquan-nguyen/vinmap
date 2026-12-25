// VinUni's main hall at the foot of the tower, Building I. Only the public rooms are modelled.
// No floor plan is public: the size and where rooms lie are guesses; how they look follows VinUni's own pictures.
import * as hall from './i-hall.js';
import * as model from './i-model.js';
import { place } from './plan.js';

export default {
  name: 'Tòa I', title: 'Tòa I, Sảnh chính', size: { w: 34, d: 54 }, glass: 3.6, pane: '#dfe8ec', named: true,
  floors: { 1: [place(hall.floor1, 2, 22), place(model.floor1, 25, 22, true)], 2: [place(hall.floor2, 2, 22)] },
  links: [{ name: 'Lối lên xuống', x: 29, z: 36 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Sảnh lớn, phòng mô hình khuôn viên và quán cà phê Social Hub dựng theo ảnh tham quan của VinUni.'],
    ['Phần đoán', 'Vị trí các phòng, kích thước, chiều cao và lối lên tầng 2. Các phòng khác của tòa tháp không được dựng. Chưa có sơ đồ tầng nào được công bố. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
