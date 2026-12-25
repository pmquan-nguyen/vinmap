// VinUni's Building M: three floors, traced from the evacuation plans on the walls, flattened and laid on one grid.
// The plans have no scale; 82 m is an estimate, the proportions are measured.
import * as one from './floor-1.js';
import * as two from './floor-2.js';
import * as three from './floor-3.js';
import { SIZE, WALLS } from './plan.js';
import { write } from './surfaces.js';

export default {
  name: 'Tòa M', title: 'Tòa M, VinUni', size: { w: 82, d: 28 }, floors: { 1: [one], 2: [two], 3: [three] }, extra: cores,
  skip: ['M158'], // the plan shows no door for it
  links: [{ name: 'Cầu thang chính', x: 29.7, z: 8.6 }, { name: 'Thang máy M-L1', x: 68.65, z: 5, lift: true }, { name: 'Cầu thang phía tây', x: 2.2, z: 9.8 }, { name: 'Cầu thang phía đông', x: 71.8, z: 5 }],
  about: [
    ['Theo ảnh và sơ đồ', 'Vị trí phòng, tường và cửa của cả ba tầng lấy từ sơ đồ thoát hiểm. Sảnh lớn, hành lang bê tông, khu tự học, các phòng tuyển sinh, sảnh tủ đồ, M202–M205, M240, M251, M256 và M306 dựng theo ảnh gửi tháng 12/2026.'],
    ['Phần đoán', 'Kích thước theo mét, chiều cao trần, cửa sổ và các phòng chưa có ảnh. Tòa nhà đang hoàn thiện nên thực tế có thể khác. Không dùng trang này thay cho sơ đồ thoát hiểm.'],
  ],
};

function cores(f) {
  const { b, n } = f;
  // The main stair climbs around a square well; the two others are plain.
  f.stairs([[31.3, 5.8, 33.5, 2.6, 0, 1.6, 'z'], [31.3, 0.4, 33.5, 2.6, 1.6, 1.6, 'z'], [31.3, 0.4, 28.4, 2.6, 1.6, 2.9, 'x'], [26, 0.4, 28.4, 2.6, 2.9, 2.9, 'z'], [26, 2.6, 28.2, 5.8, 2.9, 4.3, 'z']], true); f.block(26, 0, 33.9, 5.9);
  b.box(29.75, 0, 2.75, 3, 1.1, 0.1, 'perforated');
  f.maybe(true, () => { f.stairs([[2.5, 5.8, 4, 3, 0, 2.1, 'z'], [0.5, 1.6, 4, 3, 2.1, 2.1, 'z'], [0.5, 3, 2, 5.8, 2.1, 4.3, 'z']]); f.block(0, 0, 4.6, 6); f.stairs([[75.6, 3.6, 78.8, 5.2, 0, 2.1, 'x'], [78.8, 0.7, 80.4, 5.2, 2.1, 2.1, 'x'], [78.8, 0.7, 75.6, 2.3, 2.1, 4.3, 'x']]); f.block(75.4, 0, 82, 6.8); });
  // The plan of this floor, as it hangs on the wall near the stair.
  const at = { 1: [20, 12.32], 2: [13.8, 12.32], 3: [43, 12.52] }[n]; f.plate(at, true, 1, 1.35, 0.8, 0.4, (g, w, h) => { g.fillStyle = '#f7f9f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7d32'; g.fillRect(0, 0, w, 34); write(g, `TÒA M · TẦNG ${n}`, w / 2, 18, 22, w - 20, '#fff', 800); g.strokeStyle = '#1d2329'; g.lineWidth = 1.4; const k = (w - 20) / SIZE.w; for (const [a, c, d, e] of WALLS[n]) { g.beginPath(); g.moveTo(10 + a * k, 40 + c * k); g.lineTo(10 + d * k, 40 + e * k); g.stroke(); } if (n < 3) g.strokeRect(10, 40, SIZE.w * k, SIZE.d * k); });
}
