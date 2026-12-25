const T = {
  en: {
    title: 'Ocean Park food map', search: 'Search food or ask a question', wipe: 'Clear the search', quick: 'Quick search', areas: 'Areas', shops: '{0} places', basis: 'Road distance by {0} from {1}.', s1: 'Sapphire 1', s2: 'Sapphire 2', 'trau-quy': 'Trâu Quỳ', point: 'Chosen point', street: 'Street', goPoint: 'Go to {0}', nearTo: 'near {0}', asStart: 'Start from this point', farRoad: 'The nearest road on the map is {0} from this point. The route stops there.', midStreet: 'The route goes to the middle of this street.', outside: 'This point is {0} outside the mapped area.', badLink: 'This link holds no coordinates. Open it in the maps app, then copy the coordinates or the full link.', results: 'Results', centre: 'Follow my position', openNow: 'Open', openAll: 'Open all day', closesAt: 'closes {0}', closing: 'Closing soon', closedNow: 'Closed', opensAt: 'opens {0}', opening: 'Opening soon', tomorrow: 'tomorrow', noHours: 'Opening hours not known', readHours: 'Hours: {0}', mallHours: 'mall hours', unsure: 'check before you go', dayOff: 'Closed', allDay: 'All day', everyDay: 'Every day', days: 'Mon,Tue,Wed,Thu,Fri,Sat,Sun', holidays: 'Vietnam time. Hours may differ on public holidays.', photosOn: 'Photos on Google Maps', photos: 'Photos', photoN: 'Photo {0} of {1}', walkPoint: 'Then walk {0} to the point', drift: 'Drift', eye1: '1st person', eye3: '3rd person', eyeTip: 'Change the view for the wheelie and the drift',
    wheelie: 'Wheelie', backflip: 'Backflip', tilt: 'Tilt to steer', wheel: 'Steer', gas: 'Throttle', goLeft: 'Steer left', goRight: 'Steer right', sound: 'Ride sounds', soundNo: 'This browser is blocking the sound. Tap the music note to try again.', tiltOn: 'Turn your phone like a steering wheel. How you hold it now means straight on.', tiltNo: 'No motion access here, so steer with the two arrows.', inApp: 'The browser inside {0} may block this. Open the menu ••• and choose to open the page in Safari or Chrome.', 
    motorbike: 'Motorbike', foot: 'On foot', gps: 'Use my location', start: 'Start', sim: 'Demo ride', tour: 'Walk inside', inside: 'Walk inside in 3D (trial)', drawn: 'The 3D model of this shop is an illustration, not made after photos. Where it stands on the building is a guess.', byPhoto: 'The 3D model of this shop is made after photos. Where it stands on the building is a guess.', drawnTag: 'Illustration', photoTag: 'After photos', starting: 'Finding you…', whole: 'View from above', resume: 'Back to navigation', compass: 'Turn north up', colours: 'Building colours', me: 'your location', chosen: 'the point you set on the map', campus: 'VinUni campus', useMe: 'Use my location', holdTip: 'Hold a finger on the map to go to any point, or to start from there.', more: 'Show more or less', end: 'End', close: 'Close', back: 'Back',
    legend: 'VinUni buildings by use', lab: 'Labs', classroom: 'Classrooms', library: 'Library', office: 'Offices', dining: 'Canteen', dormitory: 'Dormitory', sports: 'Sports', hall: 'Hall', hotel: 'Guest rooms',
    all: 'All', cafe: 'Coffee', restaurant: 'Meals', fast_food: 'Fast food', bubble_tea: 'Bubble tea', bakery: 'Bakery', canteen: 'Canteen', convenience: 'Convenience', pharmacy: 'Pharmacy', bar: 'Bar', landmark: 'Landmark', building: 'Building',
    left: 'Turn left', right: 'Turn right', slight_left: 'Keep left', slight_right: 'Keep right', uturn: 'Make a U-turn', arrive: 'Destination', straight: 'Continue',
    onto: 'onto {0}', arrived: 'You have arrived', walkLast: 'Then walk {0} to the door', done: 'Done', min: 'min', remaining: 'to go', kmh: 'km/h',
    none: 'Nothing matches. Try another word or category.', noPlaces: 'Food places are not loaded yet.', registry: 'Listed by Gia Lâm commune in May 2026 (Danh sách cơ sở kinh doanh thực phẩm, UBND xã Gia Lâm). It may have closed or moved since.', roadsComing: 'Still loading the roads of this area. One moment.', noRoute: 'No road on the map reaches this place from here.',
    gpsDenied: 'This page can’t read your location. Allow location in your browser, or try the demo ride.', gpsWait: 'Finding your location…', gpsWeak: 'Weak GPS signal, about {0} m off',
    gpsFar: 'You are {0} from the mapped area, so navigation can’t start here. Try the demo ride.', moved: 'Start point set here', rerouted: 'New route found', approx: 'Position is approximate', rough: 'The shape of this building is approximate.', site: 'Building site. No finished towers are drawn here.', unfinished: 'Not confirmed as finished and open yet.',
    gate: 'Uses a private gate. Check with security.', voice: 'Voice', hours: 'Hours', floor: 'Floor', phone: 'Phone', address: 'Address', speed: 'Ride speed', lang: 'Tiếng Việt', from: 'From: {0}',
    loadFail: 'The map files did not load. Check your connection and reload the page.', noGl: 'This browser can’t draw 3D graphics. Try an up-to-date Chrome, Safari or Firefox.', inM: 'In {0}, {1}', gpsStop: 'Stop using my location',
  },
  vi: {
    title: 'Bản đồ ăn uống Ocean Park', search: 'Tìm món, quán hoặc hỏi AI', wipe: 'Xóa tìm kiếm', quick: 'Tìm nhanh', areas: 'Khu vực', shops: '{0} quán', basis: 'Quãng đường {0} từ {1}.', s1: 'Sapphire 1', s2: 'Sapphire 2', 'trau-quy': 'Trâu Quỳ', point: 'Điểm đã chọn', street: 'Đường', goPoint: 'Đến {0}', nearTo: 'gần {0}', asStart: 'Đặt làm điểm xuất phát', farRoad: 'Điểm này cách đường gần nhất trên bản đồ {0}. Tuyến đường dừng ở đó.', midStreet: 'Tuyến đường dẫn đến khoảng giữa con đường này.', outside: 'Điểm này nằm ngoài khu vực bản đồ, cách {0}.', badLink: 'Link này không chứa tọa độ. Bạn mở link trong ứng dụng bản đồ, rồi sao chép tọa độ hoặc link đầy đủ.', results: 'Kết quả', centre: 'Bám theo vị trí của tôi', openNow: 'Đang mở', openAll: 'Mở cả ngày', closesAt: 'đóng lúc {0}', closing: 'Sắp đóng cửa', closedNow: 'Đã đóng cửa', opensAt: 'mở lúc {0}', opening: 'Sắp mở cửa', tomorrow: 'ngày mai', noHours: 'Chưa có giờ mở cửa', readHours: 'Giờ mở: {0}', mallHours: 'theo giờ Vincom', unsure: 'nên kiểm tra lại', dayOff: 'Nghỉ', allDay: 'Cả ngày', everyDay: 'Hằng ngày', days: 'Thứ Hai,Thứ Ba,Thứ Tư,Thứ Năm,Thứ Sáu,Thứ Bảy,Chủ Nhật', holidays: 'Theo giờ Việt Nam. Ngày lễ có thể khác.', photosOn: 'Xem ảnh trên Google Maps', photos: 'Ảnh quán', photoN: 'Ảnh {0}/{1}', walkPoint: 'Đi bộ thêm {0} đến điểm đã chọn', drift: 'Drift', eye1: 'Góc thứ nhất', eye3: 'Góc thứ ba', eyeTip: 'Đổi góc nhìn khi bốc đầu và drift',
    wheelie: 'Bốc đầu', backflip: 'Backflip', tilt: 'Nghiêng để lái', wheel: 'Tự lái', gas: 'Vít ga', goLeft: 'Lái sang trái', goRight: 'Lái sang phải', sound: 'Âm thanh chạy thử', soundNo: 'Trình duyệt đang chặn âm thanh. Bấm nút nốt nhạc để thử lại.', tiltOn: 'Xoay điện thoại như vô lăng để rẽ. Tư thế đang cầm là đi thẳng.', tiltNo: 'Chưa dùng được cảm biến nghiêng, nên bạn lái bằng hai nút mũi tên.', inApp: 'Trình duyệt trong {0} có thể chặn tính năng này. Bấm ••• rồi chọn mở trang bằng Safari hoặc Chrome.', 
    motorbike: 'Xe máy', foot: 'Đi bộ', gps: 'Dùng vị trí của tôi', start: 'Bắt đầu', sim: 'Chạy thử', tour: 'Đi vào trong quán', inside: 'Tham quan 3D bên trong (thử nghiệm)', drawn: 'Mô hình 3D của quán là minh họa, không dựng theo ảnh. Vị trí trên mặt tòa nhà là phỏng đoán.', byPhoto: 'Mô hình 3D của quán dựng theo ảnh. Vị trí trên mặt tòa nhà là phỏng đoán.', drawnTag: 'Minh họa', photoTag: 'Theo ảnh', starting: 'Đang tìm bạn…', whole: 'Nhìn từ trên cao', resume: 'Về dẫn đường', compass: 'Xoay về hướng bắc', colours: 'Màu tòa nhà', me: 'vị trí của bạn', chosen: 'điểm bạn đặt trên bản đồ', campus: 'khuôn viên VinUni', useMe: 'Dùng vị trí của tôi', holdTip: 'Giữ ngón tay trên bản đồ để đi đến điểm bất kỳ, hoặc xuất phát từ đó.', more: 'Mở rộng hoặc thu gọn', end: 'Kết thúc', close: 'Đóng', back: 'Quay lại',
    legend: 'Tòa nhà VinUni theo chức năng', lab: 'Phòng lab', classroom: 'Lớp học', library: 'Thư viện', office: 'Văn phòng', dining: 'Căn tin', dormitory: 'Ký túc xá', sports: 'Thể thao', hall: 'Hội trường', hotel: 'Lưu trú',
    all: 'Tất cả', cafe: 'Cà phê', restaurant: 'Món chính', fast_food: 'Đồ ăn nhanh', bubble_tea: 'Trà sữa', bakery: 'Bánh', canteen: 'Căng tin', convenience: 'Tiện lợi', pharmacy: 'Nhà thuốc', bar: 'Quán bia, bar', landmark: 'Địa danh', building: 'Tòa nhà',
    left: 'Rẽ trái', right: 'Rẽ phải', slight_left: 'Đi chếch trái', slight_right: 'Đi chếch phải', uturn: 'Quay đầu', arrive: 'Điểm đến', straight: 'Đi tiếp',
    onto: 'vào {0}', arrived: 'Bạn đã đến nơi', walkLast: 'Đi bộ thêm {0} đến cửa', done: 'Xong', min: 'phút', remaining: 'còn lại', kmh: 'km/h',
    none: 'Không có kết quả. Thử từ khóa hoặc loại khác.', noPlaces: 'Chưa có dữ liệu quán ăn.', registry: 'Theo Danh sách cơ sở kinh doanh thực phẩm, UBND xã Gia Lâm, 5/2026. Quán có thể đã đóng cửa hoặc chuyển đi.', roadsComing: 'Đang tải đường của khu vực này, bạn đợi một chút.', noRoute: 'Không có đường nào trên bản đồ đến được đây.',
    gpsDenied: 'Trang không đọc được vị trí. Hãy cho phép vị trí trong trình duyệt, hoặc bấm Chạy thử.', gpsWait: 'Đang tìm vị trí…', gpsWeak: 'Sóng GPS yếu, lệch khoảng {0} m',
    gpsFar: 'Bạn đang cách khu vực bản đồ {0} nên chưa thể dẫn đường. Bạn có thể bấm Chạy thử.', moved: 'Đã đặt điểm xuất phát', rerouted: 'Đã tìm đường mới', approx: 'Vị trí gần đúng', rough: 'Hình khối của tòa này là gần đúng.', site: 'Công trường đang xây, nên chưa vẽ tòa nhà hoàn thiện.', unfinished: 'Chưa xác nhận đã xây xong và đi vào sử dụng.',
    gate: 'Đi qua cổng riêng, hãy hỏi bảo vệ trước.', voice: 'Giọng nói', hours: 'Giờ mở', floor: 'Tầng', phone: 'Điện thoại', address: 'Địa chỉ', speed: 'Tốc độ chạy thử', lang: 'English', from: 'Từ: {0}',
    loadFail: 'Không tải được bản đồ. Kiểm tra kết nối rồi tải lại trang.', noGl: 'Trình duyệt không hiển thị được đồ họa 3D. Hãy thử Chrome, Safari hoặc Firefox mới.', inM: '{0} nữa, {1}', gpsStop: 'Ngừng dùng vị trí',
  },
};
// Text of a part of the app that keeps its own words.
export function addText(en, vi) { Object.assign(T.en, en); Object.assign(T.vi, vi); }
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
// What a campus building is for, such as "Thư viện" or "Library".
export const useOf = p => (lang === 'en' ? p.use_en || p.use_vi : p.use_vi) || '';
// The data's notes are in English. These are all of its sentences, in Vietnamese.
const NOTES = [
  ['Sign seen in a published photo that may be some years old.', 'Biển hiệu thấy trong một ảnh đã đăng, có thể từ vài năm trước.'],
  ['Position estimated from the house number; shop door not confirmed.', 'Vị trí ước tính theo số nhà, chưa xác nhận cửa quán.'],
  ['Point is on the street in its address; house number not checked.', 'Điểm nằm trên đúng đường ghi trong địa chỉ, chưa kiểm tra số nhà.'],
  ['Point is on the alley in its address; how far along is a guess.', 'Điểm nằm trong đúng ngõ ghi ở địa chỉ, nhưng vị trí dọc ngõ là phỏng đoán.'],
  ['Point is where the alley in its address leaves the street; the alley itself is not mapped.', 'Điểm nằm ở đầu ngõ ghi trong địa chỉ, vì ngõ này chưa có trên bản đồ.'],
  ['Placed at the building in its address; shop door not confirmed.', 'Đặt tại tòa nhà ghi trong địa chỉ, chưa xác nhận cửa quán.'],
  [/Mall hours, not the shop’s own\./, 'Đây là giờ của trung tâm thương mại, không phải giờ riêng của quán.'],
  [/From the mall’s page\./, 'Theo trang của trung tâm thương mại.'],
  [/From the restaurant’s website, for all its branches\./, 'Theo trang web của nhà hàng, áp dụng cho mọi chi nhánh.'],
  [/From the chain’s website, for all its branches\./, 'Theo trang web của chuỗi, áp dụng cho mọi chi nhánh.'],
  [/From the shop’s own page\./, 'Theo trang của quán.'],
  [/From OpenStreetMap\./, 'Theo OpenStreetMap.'],
  [/From a listing page, so check before you go\./, 'Theo một trang danh bạ, hãy kiểm tra trước khi đi.'],
  [/Point is on the street in its address; house number not checked\./, 'Điểm nằm trên đúng con đường trong địa chỉ, chưa kiểm tra số nhà.'],
  [/Address gives no tower or street to check the point against\./, 'Địa chỉ không ghi tòa hay đường nên chưa đối chiếu được.'],
  [/Listed in the mall directory; point is the middle of the mall, not the shop\./, 'Có trong danh mục trung tâm thương mại. Điểm này là giữa tòa nhà, không phải cửa quán.'],
  [/Inside the mall\. The point is not the shop door; enter by a mall entrance\./, 'Nằm trong trung tâm thương mại. Điểm này không phải cửa quán, hãy vào bằng cửa chính.'],
  [/Point is within 40 m of tower (\S+), the tower in its address\. Shop door not confirmed\./, 'Điểm cách tòa $1 trong địa chỉ không quá 40 m. Chưa xác nhận cửa quán.'],
  [/Official source gives building and floor only; the point is on the building edge, entrance not confirmed\./, 'Nguồn chính thức chỉ ghi tòa nhà và tầng. Điểm nằm ở mép tòa, chưa xác nhận lối vào.'],
  [/New building, position approximate and entrance unknown\./, 'Tòa mới, vị trí gần đúng, chưa rõ lối vào.'],
  [/From a 2022 guide, so check it still runs\./, 'Theo cẩm nang năm 2022, hãy kiểm tra còn hoạt động không.'],
  [/Source point was (\d+) m from tower (\S+), which its address names, so it was moved to the edge of \S+\. Shop door unknown\./, 'Điểm gốc cách tòa $2 trong địa chỉ $1 m nên đã được dời về mép tòa. Chưa rõ cửa quán.'],
  [/Point mapped by OpenStreetMap volunteers; shop door not confirmed\./, 'Điểm do cộng đồng OpenStreetMap đánh dấu, chưa xác nhận cửa quán.'],
  [/Placed from photos of the street corner\. Could be off by about 20 m\./, 'Đặt theo ảnh chụp góc đường, có thể lệch khoảng 20 m.'],
  [/Sign read from a photo of tower (\S+), December 2026\. Position along the wall is estimated\./, 'Tên đọc từ biển hiệu trong ảnh chụp tòa $1, 12/2026. Vị trí dọc bức tường là ước tính.'],
  [/Placed by hand from its published description; could be off by 100 m or more\. Needs a check on site\./, 'Đặt thủ công theo mô tả, có thể lệch từ 100 m trở lên. Cần kiểm tra tại chỗ.'],
];
export const noteOf = s => lang === 'en' ? s : NOTES.reduce((a, [from, to]) => a.replace(from, to), s);
