// VinUni's Building E: the canteen on floor 1 and rooms E401, E402 and E403 on floor 4.
// Sizes are read from the furniture plans by the desk length; how the rooms lie, the stair and the heights are guesses.
import * as rooms from './e-rooms.js';

const stair = f => f.maybe(true, () => { f.stairs([[24.2, 11.8, 26.4, 15.2, 0, 2.15, 'z'], [24.2, 15.2, 29.8, 17.2, 2.15, 2.15, 'x'], [27.6, 15.2, 29.8, 11.8, 2.15, 4.3, 'z']]); f.block(24, 11.6, 30, 17.4); });
const hall = [['', 'stairs', 24, 8.2, 30, 17.4, 'Cầu thang']], round = [[24, 8.2, 30, 8.2], [30, 8.2, 30, 17.4], [24, 17.4, 30, 17.4]];
export default {
  name: 'Tòa E', title: 'Tòa E, Căng tin và giảng đường', size: { w: 36, d: 32 }, pane: '#9fb3bd', named: true, skip: ['Cầu thang', 'Hành lang'], extra: stair,
  floors: { 1: [rooms.floor1, { rooms: hall, walls: round }], 4: [rooms.floor4, { rooms: hall, walls: round }] },
  links: [{ name: 'Cầu thang', x: 27, z: 9.9 }],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Căng tin dựng theo một ảnh được cho là chụp căng tin này (trang đăng ảnh không ghi tên tòa). Phòng E401, E402, E403 dựng theo ảnh và sơ đồ bàn ghế.'],
    ['Phần đoán', 'Kích thước căng tin, bàn ăn, cách ba phòng nằm cạnh nhau, cầu thang và chiều cao tầng. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
