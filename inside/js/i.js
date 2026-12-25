// VinUni's main hall at the foot of the tower, Building I. Only the public rooms are modelled.
// No floor plan is public: the size and where rooms lie are guesses; how they look follows VinUni's own pictures.
import * as hall from './i-hall.js';
import * as model from './i-model.js';

export default {
  name: 'Tòa I', title: 'Tòa I, Sảnh chính', size: { w: 64, d: 36 }, pane: '#dfe8ec', sky: '#dfe8ec', named: true, skip: ['Cầu thang'],
  floors: { 1: [hall.floor1, model.floor1], 2: [hall.floor2] },
  links: [{ name: 'Cầu thang', x: 31, z: 28.4 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Sảnh lớn, phòng mô hình khuôn viên và quán cà phê Social Hub dựng theo ảnh tham quan của VinUni.'],
    ['Phần đoán', 'Vị trí các phòng, kích thước, chiều cao và cầu thang. Các phòng khác của tòa tháp không được dựng. Chưa có sơ đồ tầng nào được công bố. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
