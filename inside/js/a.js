// VinUni's library, Building A. Outline from OpenStreetMap: a bar of 74 by 21 m with two wings around a courtyard.
// No floor plan is public, so where rooms lie is a guess; how they look follows VinUni's own pictures.
import * as common from './a-common.js';
import * as study from './a-rooms.js';

const shell = [[0, 0, 74, 0], [0, 0, 0, 40], [74, 0, 74, 40], [0, 40, 25, 40], [51, 40, 74, 40], [25, 21, 25, 40], [51, 21, 51, 40]];
export default {
  name: 'Tòa A', title: 'Tòa A, Thư viện', size: { w: 74, d: 40 }, glass: 3.4, pane: '#dfe8ec', sky: '#dfe8ec', named: true,
  floors: { 1: [common.floor1, study.floor1, { walls: [...shell, [25, 21, 51, 21, [[46.5, 1.8, 'office', 'Sân trong']], 'glass']] }], 2: [common.floor2, study.floor2, { walls: [...shell, [25, 21, 51, 21, [], 'glass']] }] },
  // The timber stair of the learning theatre: its foot on floor 1, its head on floor 2.
  links: [{ name: 'Cầu thang gỗ', x: 35, z: 11.5, at: { 2: [49.5, 11.5] } }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Khu đón tiếp, khu tự học, bậc ngồi quanh cầu thang gỗ và phòng thảo luận dựng theo ảnh tham quan của VinUni. Số phòng lấy từ trang đặt phòng của thư viện.'],
    ['Phần đoán', 'Vị trí các phòng, kích thước, chiều cao trần và mọi phòng chưa có ảnh rõ. Chưa có sơ đồ tầng nào được công bố. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
