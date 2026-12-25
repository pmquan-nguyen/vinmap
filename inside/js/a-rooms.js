// Library A, part 2: x 33 to 74 on both floors: the learning theatre with its stair, discussion rooms, labs and studios.
import { SEEN } from './core.js';

const row = (codes, x0, w) => codes.map((c, i) => [c, 'agroup', x0 + i * w, 0, x0 + (i + 1) * w, 5.6, 'Phòng thảo luận', SEEN]);
const doors = (codes, x0, w) => [[x0, 5.6, x0 + codes.length * w, 5.6, codes.map((c, i) => [x0 + (i + 0.5) * w, 0.95, 'office', c]), 'glass'], ...codes.map((c, i) => [x0 + i * w, 0, x0 + i * w, 5.6])];
const G1 = ['A102', 'A103', 'A104', 'A105', 'A106', 'A107', 'A108', 'A109', 'A110', 'A111', 'A112', 'A113', 'A114'], G2 = ['A212', 'A213', 'A214', 'A215', 'A216', 'A217'];
export const floor1 = {
  looks: { agroup: { floor: 'darkvinyl', wall: '#f3f1ec', ceil: 'tiles', h: 3 }, ahall: { floor: 'darkvinyl', wall: '#f3f1ec', ceil: 'white', h: 3.4 } },
  rooms: [...row(G1, 33, 41 / 13), ['', 'ahall', 33, 5.6, 74, 21, 'Bậc ngồi học', SEEN], ['A117', 'ahall', 51, 26, 74, 40, 'Phòng học'], ['', 'ahall', 51, 21, 74, 26, 'Hành lang phía đông']],
  walls: [...doors(G1, 33, 41 / 13), [51, 26, 74, 26, [[55, 1.6, 'office', 'A117']]]],
  sights: [['Bậc ngồi học và cầu thang gỗ', 1, 35, 18, 48, 13]],
  detail(f) {},
};
export const floor2 = {
  rooms: [...row(G2, 33, 3.4), ['', 'ahall', 33, 5.6, 74, 21, 'Quanh khoảng thông tầng', SEEN],
    ['A202', 'ahall', 53.4, 0, 62, 5.6, 'Studio bán chuyên'], ['A203', 'ahall', 62, 0, 74, 5.6, 'Studio một nút bấm'], ['A204', 'ahall', 51, 31, 74, 40, 'Không gian sáng chế'], ['A205', 'ahall', 51, 23.5, 62, 31, 'Hỗ trợ tiếng Anh'], ['A207', 'ahall', 64, 23.5, 74, 31, 'Phòng VR'], ['', 'ahall', 51, 21, 74, 31, 'Hành lang phía đông']],
  walls: [...doors(G2, 33, 3.4), [53.4, 0, 53.4, 5.6], [62, 0, 62, 5.6], [53.4, 5.6, 74, 5.6, [[55, 1.2, 'wood', 'A202'], [64, 1.2, 'wood', 'A203']]], [51, 31, 74, 31, [[63, 1.4, 'wood', 'A204']]], [51, 23.5, 62, 23.5], [64, 23.5, 74, 23.5], [62, 23.5, 62, 31, [[26, 1, 'wood', 'A205']]], [64, 23.5, 64, 31, [[26, 1, 'wood', 'A207']]]],
  sights: [],
  detail(f) {},
};
