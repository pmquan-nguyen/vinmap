// VinUni's Building G: room G104 and three laboratories, drawn after pictures that are for looking at only.
import * as labs from './g-labs.js';

export default {
  name: 'Tòa G', title: 'Tòa G, Phòng thí nghiệm', size: { w: 42, d: 28.5 }, glass: 3.1, pane: '#dfe8ec', named: true,
  floors: { 1: [labs.floor1] }, links: [],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Phòng G104 (theo ảnh và sơ đồ bàn ghế), khu máy tính SuperLab, phòng giải phẫu và phòng thí nghiệm hóa.'],
    ['Phần đoán', 'Vị trí các phòng, chiều cao trần và kích thước phòng giải phẫu, phòng hóa là phỏng đoán. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
