// VinUni's indoor sports complex, Building K. Outline from OpenStreetMap, 71 by 62 m without the porch.
// Published: pool 50 by 25 m, hall of 840 m2, which rooms are on which floor. No plan is public, so their places are guesses.
import * as sports from './k-sports.js';
import * as pool from './k-pool.js';

const NORTH = [[0, 0, 0, 27], [71, 0, 71, 27]], stair = f => f.maybe(true, () => { f.stairs([[50.4, 19, 47.2, 20.6, 0, 2.15, 'x'], [45.7, 17.2, 47.2, 20.6, 2.15, 2.15, 'x'], [47.2, 17.2, 50.4, 18.8, 2.15, 4.3, 'x']]); f.block(45.6, 17, 50.5, 20.7); });
export default {
  name: 'Tòa K', title: 'Tòa K, Thể thao trong nhà', size: { w: 71, d: 62 }, pane: '#dfe8ec', named: true, skip: ['Hành lang sau'], extra: stair,
  floors: {
    // The wall at z = 27 divides the two parts; its glazed door leads from the lobby to the pool.
    1: [sports.floor1, pool.floor1, { walls: [...NORTH, [0, 27, 71, 27, [[4.5, 1.2, 'wood', 'Phòng thay đồ'], [41, 1.8, 'glazed', 'Bể bơi']]], [0, 27, 0, 62], [71, 27, 71, 62], [0, 62, 71, 62]] }],
    2: [sports.floor2, { walls: [[37, 0, 37, 27], [71, 0, 71, 27], [37, 27, 71, 27]] }],
  },
  links: [{ name: 'Cầu thang', x: 51.2, z: 22 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Nhà thi đấu và bể bơi dựng theo ảnh tham quan của VinUni. Bể dài 50 m, rộng 25 m và nhà thi đấu 840 m² là số VinUni công bố.'],
    ['Phần đoán', 'Vị trí các phòng, chiều cao, sảnh và phòng tập, vì ảnh không rõ, cùng toàn bộ tầng 2. Chưa có sơ đồ tầng nào được công bố. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
