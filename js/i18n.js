const T = {
  en: {
    title: 'Ocean Park food map', search: 'Search food', nearby: 'Food nearby', above: 'Above', walk: 'Walk', drive: 'Drive',
    motorbike: 'Motorbike', foot: 'On foot', gps: 'Use my location', start: 'Start with GPS', sim: 'Try a simulated ride', end: 'End', close: 'Close', back: 'Back',
    all: 'All', cafe: 'Coffee', restaurant: 'Meals', fast_food: 'Fast food', bubble_tea: 'Bubble tea', bakery: 'Bakery', canteen: 'Canteen', convenience: 'Convenience', bar: 'Bar', landmark: 'Landmark', building: 'Building',
    left: 'Turn left', right: 'Turn right', slight_left: 'Keep left', slight_right: 'Keep right', uturn: 'Make a U-turn', arrive: 'Destination', straight: 'Continue',
    onto: 'onto {0}', arrived: 'You have arrived', walkLast: 'Then walk {0} to the door', done: 'Done', min: 'min', remaining: 'to go', kmh: 'km/h', arriveAt: 'Arrive {0}',
    none: 'Nothing matches. Try another word or category.', noPlaces: 'Food places are not loaded yet.', noRoute: 'No road on the map reaches this place from here.',
    gpsDenied: 'This page can’t read your location. Allow location in your browser, or try the simulated ride.', gpsWait: 'Finding your location…', gpsWeak: 'Weak GPS signal, about {0} m off',
    gpsFar: 'You are {0} from the mapped area, so navigation can’t start here. Try the simulated ride.', moved: 'Start point set here', rerouted: 'New route found', approx: 'Position is approximate', site: 'Building site. No finished towers are drawn here.', unfinished: 'Handover of these towers is not confirmed yet.',
    gate: 'This route uses a private campus gate. Check with security that you may enter.', recenter: 'Follow me', voice: 'Voice', hours: 'Hours', floor: 'Floor', phone: 'Phone', address: 'Address', speed: 'Ride speed', lang: 'Tiếng Việt', from: 'from your position',
    loadFail: 'The map files did not load. Check your connection and reload the page.', noGl: 'This browser can’t draw 3D graphics. Try an up-to-date Chrome, Safari or Firefox.', inM: 'In {0}, {1}', gpsStop: 'Stop using my location',
  },
  vi: {
    title: 'Bản đồ ăn uống Ocean Park', search: 'Tìm quán ăn', nearby: 'Quán ăn gần đây', above: 'Trên cao', walk: 'Đi bộ', drive: 'Lái xe',
    motorbike: 'Xe máy', foot: 'Đi bộ', gps: 'Dùng vị trí của tôi', start: 'Bắt đầu với GPS', sim: 'Chạy thử mô phỏng', end: 'Kết thúc', close: 'Đóng', back: 'Quay lại',
    all: 'Tất cả', cafe: 'Cà phê', restaurant: 'Món chính', fast_food: 'Đồ ăn nhanh', bubble_tea: 'Trà sữa', bakery: 'Bánh', canteen: 'Căng tin', convenience: 'Tiện lợi', bar: 'Quán bar', landmark: 'Địa danh', building: 'Tòa nhà',
    left: 'Rẽ trái', right: 'Rẽ phải', slight_left: 'Đi chếch trái', slight_right: 'Đi chếch phải', uturn: 'Quay đầu', arrive: 'Điểm đến', straight: 'Đi tiếp',
    onto: 'vào {0}', arrived: 'Bạn đã đến nơi', walkLast: 'Đi bộ thêm {0} đến cửa', done: 'Xong', min: 'phút', remaining: 'còn lại', kmh: 'km/h', arriveAt: 'Đến lúc {0}',
    none: 'Không có kết quả. Thử từ khóa hoặc loại khác.', noPlaces: 'Chưa có dữ liệu quán ăn.', noRoute: 'Không có đường nào trên bản đồ đến được đây.',
    gpsDenied: 'Trang không đọc được vị trí. Hãy cho phép vị trí trong trình duyệt, hoặc chạy thử mô phỏng.', gpsWait: 'Đang tìm vị trí…', gpsWeak: 'Sóng GPS yếu, lệch khoảng {0} m',
    gpsFar: 'Bạn đang cách khu vực bản đồ {0} nên chưa thể dẫn đường. Hãy chạy thử mô phỏng.', moved: 'Đã đặt điểm xuất phát', rerouted: 'Đã tìm đường mới', approx: 'Vị trí gần đúng', site: 'Công trường đang xây, nên chưa vẽ tòa nhà hoàn thiện.', unfinished: 'Chưa xác nhận các tòa này đã bàn giao.',
    gate: 'Đường này đi qua cổng riêng. Hỏi bảo vệ xem có được vào không.', recenter: 'Theo tôi', voice: 'Giọng nói', hours: 'Giờ mở', floor: 'Tầng', phone: 'Điện thoại', address: 'Địa chỉ', speed: 'Tốc độ chạy thử', lang: 'English', from: 'từ vị trí của bạn',
    loadFail: 'Không tải được bản đồ. Kiểm tra kết nối rồi tải lại trang.', noGl: 'Trình duyệt không hiển thị được đồ họa 3D. Hãy thử Chrome, Safari hoặc Firefox mới.', inM: '{0} nữa, {1}', gpsStop: 'Ngừng dùng vị trí',
  },
};
export const store = {
  get(k) { try { return localStorage.getItem('opmap.' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('opmap.' + k, v); } catch { /* private mode */ } },
};
export let lang = store.get('lang') || ((navigator.language || '').startsWith('vi') || /Ho_Chi_Minh|Saigon/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'vi' : 'en');
export function setLang(l) { lang = l; store.set('lang', l); }
export const t = (k, ...a) => (T[lang][k] ?? T.en[k] ?? k).replace(/\{(\d)\}/g, (_, i) => a[i]);
export const nameOf = p => (lang === 'en' && p.name_en) || p.name || p.name_en || '';
export function metres(m) {
  if (m >= 995) return (m / 1000).toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' km';
  return (m > 100 ? Math.round(m / 10) * 10 : m > 20 ? Math.round(m / 5) * 5 : Math.max(0, Math.round(m))) + ' m';
}
// Search that ignores Vietnamese accents.
export const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
