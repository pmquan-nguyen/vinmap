// Typical VinUni classrooms, side by side. The tour does not say which building they are in, so this place is not a real floor.
import * as flat from './l-flat.js';
import * as stepped from './l-stepped.js';

export default {
  name: 'Phòng học VinUni', title: 'Phòng học VinUni', size: { w: 45.6, d: 30 }, glass: 3, pane: '#dfe8ec', named: true,
  floors: { 1: [flat.floor1, stepped.floor1] }, links: [],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Khu tự học và bốn kiểu phòng học dựng theo ảnh tham quan của VinUni.'],
    ['Phần đoán', 'Ảnh không nói các phòng này ở tòa nào, nên trang này xếp chúng cạnh nhau để dễ xem, không phải một tầng có thật. Kích thước cũng là phỏng đoán. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
