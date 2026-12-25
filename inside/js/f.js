// VinUni's medical simulation centre in building F, shown as one floor.
import * as sim from './f-sim.js';

export default {
  name: 'Tòa F', title: 'Tòa F, Trung tâm mô phỏng y khoa', size: { w: 36, d: 20 }, named: true,
  floors: { 1: [sim.floor1] }, links: [],
  words: ['Dựng theo ảnh, vị trí phỏng đoán', 'Phỏng đoán, chưa có ảnh'],
  about: [
    ['Theo ảnh', 'Phòng cấp cứu, phòng mổ và hồi sức, phòng nội trú, phòng điều khiển F206, quầy điều dưỡng, phòng thảo luận, phòng kỹ năng và trạm khí y tế dựng theo ảnh.'],
    ['Phần đoán', 'VinUni cho biết trung tâm nằm ở ba tầng của tòa F và tầng 2 của tòa E; không rõ phòng nào ở tòa E. Trang này xếp các phòng trên một tầng cho dễ xem. Kích thước, thứ tự phòng và vị trí cửa là phỏng đoán. Không dùng trang này để tìm lối thoát hiểm.'],
  ],
};
