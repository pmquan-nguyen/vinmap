// The food finder's window: ask in plain words, get three shops with the reasons, sources and gaps. Also the question before
// GPS is switched on, the privacy page and the "wrong information" form. Which shops fit is decided in ask.js.
import { icon } from './labels.js';
import { readWish, rank, findSpot, scrub, cleanWish, allergyIn, sourceOf, trustOf, LONGEST } from './ask.js';
import { t, addText, nameOf } from './i18n.js';

addText({
  helper: 'Food finder', askHint: 'What do you feel like eating?', askGo: 'Find', usingAi: 'You are using AI. The information may be wrong.', usingWords: 'Searching by keywords, not AI. Shop information may be wrong.', aiFailed: 'The AI could not answer, so this is a keyword search.', thinking: 'Looking for places…',
  try: 'Try', tries: 'Pho near VinUni, still open|Quiet cafe to study in|Something hot for a cold day|Vegetarian food near Vincom', privacy: 'Privacy',
  whyDish: 'Its name says “{0}”', whyAlso: 'Fits what you described: its name says “{0}”', whyCuisine: '{0} food', whyKind: 'Sells {0}', whyMaybe: 'Sells {0}. Not known whether it has “{1}”', whyLoose: 'Its name or address says “{0}”', whyAny: 'Close by, sells {0}',
  away: 'about {0} by {1} from {2}', byBike: 'motorbike', byFoot: 'foot', noPrice: 'Price not known', noHoursPrice: 'Opening hours and price not known', source: 'Source: {0}', trust: 'Reliability: {0}', good: 'fairly good', fair: 'medium', low: 'low', go3: 'Directions', wrong: 'Report a mistake', more3: '3 more places',
  s_overture: 'Overture Maps', s_osm: 'OpenStreetMap', s_vincom: 'Vincom shop directory', s_vinuni: 'VinUni publications', s_news: 'a news article', s_web: 'a shop or news page', s_photo: 'a photo of the shop sign', s_registry: 'Gia Lâm commune food business list, May 2026', s_other: 'not recorded',
  notFood: 'I can only help find food and drink in Ocean Park 1.', nothing: 'No shop in the data matches this. Try another dish or a wider question.', noExact: 'No shop in the data names “{0}”. These sell something close to it.', allClosed: 'Every matching shop with known hours is closed right now.', unsureOpen: 'Many shops have no known hours. Call first if you need to be sure.', priceGap: 'The data has no prices, so I can’t sort by price.', spotLost: 'I could not find “{0}” on the map, so distances start from {1}.', fromStart: 'Distances start from {0}, because your location is off.',
  allergyTip: 'Allergy: please confirm with the shop. The data has nothing about ingredients.', moving: 'You are moving. Stop somewhere safe before you ask.',
  gpsAsk: 'Use your location?', gpsWhy: 'The map uses it to find routes from where you are and to guide you. The phone’s compass shows which way you are facing. Both stay on this phone. They are not sent to the AI or stored on our server. You can turn it off at any time.', gpsYes: 'Turn on location', gpsNo: 'Not now', gpsOff: 'Turn off', gpsOffDone: 'Location is off',
  report: 'What is wrong?', r_closed: 'The shop has closed down', r_hours: 'Wrong opening hours', r_position: 'Wrong position', r_other: 'Something else', note: 'Details (optional)', send: 'Send', sending: 'Sending…', thanks: 'Thank you. The report was sent.', notSent: 'The report was not sent. Please try again later.', reportInfo: 'Sent: the shop, what you picked, your note and the time. Not your position. Please leave out personal details.',
  p_location: 'Your location', p_locationText: 'It is used on this phone to find routes and to guide you, and the compass shows which way you face. Neither is sent to the AI or stored on our server. Turn them off with the round location button on the map.',
  p_question: 'Your questions', p_questionAi: 'What you type goes to this site’s server and to an AI model run by Cloudflare. Coordinates, map links, phone numbers and mail addresses are removed first. We do not store questions. Cloudflare says it does not use them to train AI and does not keep them after answering. If you type the name of a place, that name is sent too.', p_questionWords: 'The AI is not connected to this page yet, so questions are handled on this phone and sent nowhere.',
  p_answer: 'The answers', p_answerText: 'The AI only works out what you are looking for. The shops, reasons, hours and sources come from the map’s own data. “Fairly good” means a source we trust more, or a high score from the source and a point that matches the address. “Low” means the source itself is unsure. Nobody has checked the shops on site.',
  p_report: 'Reports', p_reportText: 'A report keeps the shop, what you picked, your note and the time. Only the owner of this map can read it.',
  p_phone: 'Kept on this phone', p_phoneText: 'Your language, vehicle, sound choices and whether you allowed location. No account and no advertising cookies.',
  p_others: 'Other services', p_othersText: 'The company that hosts this site and Google Fonts can see your network address, as with any website. “Photos on Google Maps” opens Google with the shop’s name.',
  k_pizza: 'pizza', k_veggie: 'vegetarian food', k_hotpot: 'hotpot', k_bread: 'banh mi', k_dessert: 'desserts', k_rice: 'rice dishes', k_grill: 'grilled food', k_noodle: 'noodles', k_chicken: 'chicken', k_seafood: 'seafood', k_sushi: 'Japanese food', k_beer: 'beer', k_icecream: 'ice cream', k_coffee: 'coffee', k_tea: 'tea', k_boba: 'bubble tea', k_cake: 'cakes', k_store: 'groceries', k_cocktail: 'bar drinks', k_tray: 'canteen meals', k_burger: 'fast food', k_meal: 'meals',
  c_korean: 'Korean', c_japanese: 'Japanese', c_vietnamese: 'Vietnamese', c_thai: 'Thai', c_chinese: 'Chinese', c_taiwanese: 'Taiwanese', c_indian: 'Indian', c_italian: 'Italian', c_greek: 'Greek', c_european: 'European', c_western: 'Western', c_asian: 'Asian',
}, {
  helper: 'Trợ lý tìm món', askHint: 'Bạn muốn ăn gì?', askGo: 'Tìm', usingAi: 'Bạn đang dùng AI, thông tin có thể sai.', usingWords: 'Đang tìm bằng từ khóa, chưa dùng AI. Thông tin quán có thể sai.', aiFailed: 'AI chưa trả lời được nên đây là kết quả tìm bằng từ khóa.', thinking: 'Đang tìm quán…',
  try: 'Thử hỏi', tries: 'Quán phở gần VinUni còn mở|Cà phê ngồi học bài|Trời lạnh ăn gì cho ấm|Đồ chay gần Vincom', privacy: 'Quyền riêng tư',
  whyDish: 'Tên quán có “{0}”', whyAlso: 'Hợp với ý bạn: tên quán có “{0}”', whyCuisine: 'Món {0}', whyKind: 'Quán bán {0}', whyMaybe: 'Quán bán {0}, chưa rõ có “{1}” không', whyLoose: 'Tên hoặc địa chỉ có “{0}”', whyAny: 'Ở gần, bán {0}',
  away: 'cách {2} khoảng {0} {1}', byBike: 'đi xe máy', byFoot: 'đi bộ', noPrice: 'Chưa rõ giá', noHoursPrice: 'Chưa rõ giờ mở cửa và giá', source: 'Nguồn: {0}', trust: 'Độ tin cậy: {0}', good: 'khá', fair: 'trung bình', low: 'thấp', go3: 'Chỉ đường', wrong: 'Báo sai', more3: 'Xem 3 quán khác',
  s_overture: 'Overture Maps', s_osm: 'OpenStreetMap', s_vincom: 'danh mục cửa hàng Vincom', s_vinuni: 'tài liệu của VinUni', s_news: 'một bài báo', s_web: 'trang của quán hoặc bài báo', s_photo: 'ảnh chụp biển hiệu quán', s_registry: 'Danh sách cơ sở kinh doanh thực phẩm, UBND xã Gia Lâm, 5/2026', s_other: 'chưa ghi lại',
  notFood: 'Mình chỉ giúp tìm đồ ăn, thức uống trong Ocean Park 1.', nothing: 'Không có quán nào trong dữ liệu khớp với câu này. Bạn thử món khác hoặc hỏi rộng hơn.', noExact: 'Chưa có quán nào trong dữ liệu ghi “{0}”. Đây là các quán bán món gần giống.', allClosed: 'Các quán phù hợp mà mình biết giờ đều đang đóng cửa.', unsureOpen: 'Nhiều quán chưa rõ giờ mở cửa. Bạn nên gọi trước nếu cần chắc chắn.', priceGap: 'Dữ liệu chưa có giá nên mình chưa xếp theo giá được.', spotLost: 'Mình không tìm thấy “{0}” trên bản đồ nên tính đường từ {1}.', fromStart: 'Đang tính đường từ {0} vì bạn chưa bật vị trí.',
  allergyTip: 'Dị ứng: hãy xác nhận với quán. Dữ liệu không có thông tin về thành phần món ăn.', moving: 'Bạn đang di chuyển. Hãy dừng ở chỗ an toàn rồi hỏi tiếp.',
  gpsAsk: 'Dùng vị trí của bạn?', gpsWhy: 'Bản đồ cần vị trí để tìm đường từ chỗ bạn đứng và dẫn đường. La bàn của máy cho biết bạn đang quay về hướng nào. Cả hai chỉ nằm trong máy này, không gửi cho AI và không lưu trên máy chủ. Bạn tắt được bất cứ lúc nào.', gpsYes: 'Bật vị trí', gpsNo: 'Để sau', gpsOff: 'Tắt vị trí', gpsOffDone: 'Đã tắt vị trí',
  report: 'Thông tin nào sai?', r_closed: 'Quán đã đóng cửa hẳn', r_hours: 'Sai giờ mở cửa', r_position: 'Sai vị trí', r_other: 'Lỗi khác', note: 'Chi tiết (không bắt buộc)', send: 'Gửi', sending: 'Đang gửi…', thanks: 'Cảm ơn bạn. Đã gửi báo sai.', notSent: 'Chưa gửi được. Bạn thử lại sau nhé.', reportInfo: 'Nội dung gửi đi: tên quán, lỗi bạn chọn, ghi chú và thời gian. Không gửi vị trí của bạn. Bạn đừng ghi thông tin cá nhân.',
  p_location: 'Vị trí của bạn', p_locationText: 'Vị trí được dùng ngay trên máy này để tìm đường và dẫn đường, la bàn cho biết bạn đang quay về hướng nào. Cả hai không gửi cho AI và không lưu trên máy chủ. Bạn tắt bằng nút định vị hình tròn trên bản đồ.',
  p_question: 'Câu hỏi của bạn', p_questionAi: 'Câu bạn gõ được gửi đến máy chủ của trang và một mô hình AI chạy trên Cloudflare. Tọa độ, link bản đồ, số điện thoại và email được xóa trước khi gửi. Trang không lưu câu hỏi. Cloudflare cho biết họ không dùng câu hỏi để huấn luyện AI và không giữ lại sau khi trả lời. Nếu bạn gõ tên một địa điểm thì tên đó cũng được gửi đi.', p_questionWords: 'Trang này chưa nối với AI, nên câu hỏi được xử lý ngay trên máy bạn và không gửi đi đâu.',
  p_answer: 'Câu trả lời', p_answerText: 'AI chỉ đoán bạn đang tìm gì. Tên quán, lý do, giờ mở cửa và nguồn đều lấy từ dữ liệu của bản đồ. “Khá” là nguồn đáng tin hơn, hoặc nguồn chấm điểm cao và vị trí khớp địa chỉ. “Thấp” là chính nguồn cũng không chắc. Chưa ai đến kiểm tra tận nơi.',
  p_report: 'Báo sai', p_reportText: 'Mỗi lần báo sai chỉ lưu tên quán, lỗi bạn chọn, ghi chú và thời gian. Chỉ chủ bản đồ đọc được.',
  p_phone: 'Lưu trên máy bạn', p_phoneText: 'Ngôn ngữ, loại xe, âm thanh và việc bạn đã cho phép vị trí hay chưa. Không có tài khoản, không có cookie quảng cáo.',
  p_others: 'Dịch vụ khác', p_othersText: 'Nơi đặt trang web và Google Fonts thấy được địa chỉ mạng của bạn, giống mọi trang web khác. Nút “Xem ảnh trên Google Maps” mở Google kèm tên quán.',
  k_pizza: 'pizza', k_veggie: 'đồ chay', k_hotpot: 'lẩu', k_bread: 'bánh mì', k_dessert: 'chè, đồ ngọt', k_rice: 'cơm', k_grill: 'đồ nướng', k_noodle: 'bún, phở, mì hoặc cháo', k_chicken: 'món gà', k_seafood: 'hải sản', k_sushi: 'món Nhật', k_beer: 'bia', k_icecream: 'kem', k_coffee: 'cà phê', k_tea: 'trà', k_boba: 'trà sữa', k_cake: 'bánh ngọt', k_store: 'hàng tiện lợi', k_cocktail: 'đồ uống quầy bar', k_tray: 'suất ăn căng tin', k_burger: 'đồ ăn nhanh', k_meal: 'món chính',
  c_korean: 'Hàn Quốc', c_japanese: 'Nhật', c_vietnamese: 'Việt', c_thai: 'Thái', c_chinese: 'Trung Quốc', c_taiwanese: 'Đài Loan', c_indian: 'Ấn Độ', c_italian: 'Ý', c_greek: 'Hy Lạp', c_european: 'châu Âu', c_western: 'Âu', c_asian: 'châu Á',
});

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const CROSS = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const ask = (path, body, ms) => fetch('api/' + path, { ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(ms), credentials: 'omit' }).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });

// `app` lends the map's own knowledge: places, spots, hours(p), openNow(p), secsFrom(at), here(), startName(), gpsOn(), gps(), foot(), clock(secs), go(p).
export class Assistant {
  constructor(app) { this.app = app; this.server = null; this.locked = false; this.turn = 0; }

  sheet(name, title, build) {
    const old = document.getElementById(name); if (old) { old.close(); old.remove(); }
    const d = el('dialog', 'sheet'), head = el('header'), h = el('h1', '', title), x = el('button', 'x'), body = el('div', 'body');
    d.id = name; h.id = name + 'Title'; d.setAttribute('aria-labelledby', h.id); x.innerHTML = CROSS; x.setAttribute('aria-label', t('close')); x.onclick = () => d.close();
    head.append(h, x); d.append(head, body); build(body, d); document.body.append(d);
    d.addEventListener('close', () => { if (name !== 'finder') d.remove(); });
    d.addEventListener('click', e => { if (e.target === d) d.close(); });   // a tap beside the window
    d.showModal(); return d;
  }

  // What the server offers, asked once. A page without a server works with keywords.
  ready() { return this.server ??= ask('status', null, 5000).then(s => ({ ai: s.ai === true, reports: s.reports === true })).catch(() => ({ ai: false, reports: false })); }

  async open() {
    const old = document.getElementById('finder');
    if (old && old.lang === document.documentElement.lang) { old.showModal(); this.refresh(); return; }
    let input;
    const d = this.sheet('finder', t('helper'), body => {
      const form = el('form'), go = el('button', '', t('askGo')), about = el('p', 'about'), link = el('button', 'link', t('privacy')); input = el('input');
      input.type = 'text'; input.maxLength = LONGEST; input.placeholder = t('askHint'); input.setAttribute('aria-label', t('askHint')); input.enterKeyHint = 'search'; input.autocomplete = 'off'; go.type = 'submit';
      form.append(input, go); form.onsubmit = e => { e.preventDefault(); input.blur(); this.ask(input.value); };
      link.type = 'button'; link.onclick = () => this.privacy(); about.append(el('span'), ' ', link);
      this.out = el('div', 'out'); this.out.setAttribute('aria-live', 'polite'); body.append(form, about, el('p', 'warn moving', t('moving')), this.out);
      this.input = input; this.go = go; this.about = about.firstChild;
      const list = el('div', 'tries'); list.append(el('p', '', t('try')));
      for (const q of t('tries').split('|')) { const b = el('button', '', q); b.onclick = () => { input.value = q; this.ask(q); }; list.append(b); }
      this.out.append(list);
    });
    d.lang = document.documentElement.lang; this.refresh();
  }
  async refresh() {
    this.lock(this.locked); const s = await this.ready(); this.about.textContent = t(s.ai ? 'usingAi' : 'usingWords');
  }
  close() { document.getElementById('finder')?.close(); }
  // While the phone moves at riding speed, nothing can be typed or asked.
  lock(on) {
    this.locked = on; const d = document.getElementById('finder'); if (!d) return;
    d.classList.toggle('locked', on); this.input.disabled = this.go.disabled = on; for (const b of d.querySelectorAll('.tries button')) b.disabled = on; if (on) this.input.blur();
  }

  async ask(text) {
    const q = scrub(text); if (!q || this.locked) return;
    const mine = ++this.turn; this.out.replaceChildren(el('p', 'wait', t('thinking'))); this.go.disabled = true;
    const server = await this.ready(); let wish = null, failed = false;
    if (server.ai) try { wish = cleanWish((await ask('ask', { q }, 12000)).wish); if (!wish) throw new Error('answer'); } catch { wish = null; failed = true; }
    if (mine !== this.turn) return;
    wish ??= readWish(q, this.app.spots, this.app.places.map(p => p.name));
    wish.allergy ||= allergyIn(text); this.go.disabled = this.locked; this.failed = failed;
    if (server.ai) this.about.textContent = t(failed ? 'usingWords' : 'usingAi');
    this.show(wish);
  }

  show(wish) {
    const { app, out } = this, notes = [], say = (text, cls = 'say') => notes.push(el('p', cls, text));
    if (this.failed) say(t('aiFailed'));
    if (wish.allergy) say(t('allergyTip'), 'warn');
    if (wish.off) { say(t('notFood')); return out.replaceChildren(...notes); }
    // Distances start from the place that was named, otherwise from the person or the start point.
    const spot = wish.near && wish.near !== 'me' ? findSpot(wish.near, app.spots) : null, from = spot || app.here(), start = app.startName();
    if (wish.near && wish.near !== 'me' && !spot) say(t('spotLost', wish.near, start));
    if (!spot && !app.gpsOn() && (wish.near === 'me' || !wish.near)) {
      const p = el('p', 'say', t('fromStart', start) + ' '), b = el('button', 'link', t('useMe')); b.onclick = () => { this.close(); app.gps(); }; p.append(b); notes.push(p);
    }
    const secs = app.secsFrom(from), { list, exact } = rank(app.places, wish, { open: app.openNow, secs: p => secs.get(p) ?? null });
    if (!list.length) { say(t(wish.open && rank(app.places, { ...wish, open: false }, { open: app.openNow, secs: () => 0 }).list.length ? 'allClosed' : 'nothing')); return out.replaceChildren(...notes); }
    if (!exact) say(t('noExact', wish.dishes[0]));
    if (wish.price) say(t('priceGap'));
    const cards = el('div', 'cards'), more = el('button', 'more3', t('more3')); let shown = 0;
    const next = () => {
      const part = list.slice(shown, shown + 3); shown += part.length; const made = part.map(r => this.card(r, wish, spot ? spot.said : start));
      cards.append(...made); more.hidden = shown >= Math.min(list.length, 12); return made;
    };
    if (wish.open && list.slice(0, 3).some(r => r.open === null)) say(t('unsureOpen'));
    next(); more.onclick = () => next()[0]?.querySelector('button').focus({ preventScroll: false });
    out.replaceChildren(...notes, cards, more);
  }

  card({ p, why, word, secs }, wish, from) {
    const { app } = this, c = el('article'), head = el('div', 'top'), box = el('div'), h = app.hours(p), sells = t('k_' + p.shop);
    head.innerHTML = icon(p.category, p.shop); box.append(el('h2', '', nameOf(p)), el('small', '', p.address || t(p.category))); head.append(box);
    const reason = why === 'kind' ? wish.dishes.length ? t('whyMaybe', sells, wish.dishes[0]) : t('whyKind', sells) : why === 'any' ? t('whyAny', sells) : why === 'cuisine' ? wish.dishes.length ? t('whyMaybe', t('whyCuisine', t('c_' + word)).replace(/^M/, 'm'), wish.dishes[0]) : t('whyCuisine', t('c_' + word)) : t({ dish: 'whyDish', also: 'whyAlso', loose: 'whyLoose' }[why], word);
    const far = secs == null ? '' : ', ' + t('away', app.clock(secs), t(app.foot() ? 'byFoot' : 'byBike'), from);
    const hours = el('p', 'hours ' + h.cls);
    if (h.cls === 'unknown' && !p.opening_hours) hours.textContent = t('noHoursPrice');
    else { hours.append(el('b', '', h.word), h.rest ? ' · ' + h.rest : '', ' · ' + t('noPrice')); }
    const acts = el('div', 'acts'), go = el('button', 'main', t('go3')); go.onclick = () => { this.close(); app.go(p); }; acts.append(go);
    this.ready().then(s => { if (s.reports) { const b = el('button', 'alt', t('wrong')); b.onclick = () => this.report(p); acts.append(b); } });
    c.append(head, el('p', 'why', reason + far + '.'), hours, el('p', 'src', `${t('source', t('s_' + sourceOf(p)))} · ${t('trust', t(trustOf(p)))}`), acts); return c;
  }

  // Asks before the browser does, so people know what the position is for. Runs `then` at once if they already agreed.
  consent(agreed, then) {
    if (agreed) return then();
    this.sheet('gpsAsk', t('gpsAsk'), (body, d) => {
      const yes = el('button', 'main', t('gpsYes')), no = el('button', 'alt', t('gpsNo')), link = el('button', 'link', t('privacy')), acts = el('div', 'acts');
      yes.onclick = () => { d.close(); then(true); }; no.onclick = () => d.close(); link.onclick = () => this.privacy(); acts.append(yes, no); body.append(el('p', '', t('gpsWhy')), link, acts);
    });
  }

  async privacy() {
    const s = await this.ready();
    this.sheet('privacy', t('privacy'), body => {
      for (const [k, v] of [['p_location', 'p_locationText'], ['p_question', s.ai ? 'p_questionAi' : 'p_questionWords'], ['p_answer', 'p_answerText'], ...(s.reports ? [['p_report', 'p_reportText']] : []), ['p_phone', 'p_phoneText'], ['p_others', 'p_othersText']]) body.append(el('h2', '', t(k)), el('p', '', t(v)));
      if (this.app.gpsOn()) { const b = el('button', 'alt', t('gpsOff')); b.onclick = () => { this.app.gps(); b.replaceWith(el('p', 'say', t('gpsOffDone'))); }; body.children[1].after(b); }
    });
  }

  report(p) {
    this.sheet('report', t('report'), (body, d) => {
      const form = el('form'), send = el('button', 'main', t('send')), note = el('textarea'), label = el('label', '', t('note')), state = el('p', 'say'); state.setAttribute('role', 'status');
      form.append(el('p', '', [nameOf(p), p.address].filter(Boolean).join(', ')));
      for (const k of ['closed', 'hours', 'position', 'other']) { const l = el('label', 'pick'), r = el('input'); r.type = 'radio'; r.name = 'kind'; r.value = k; r.required = true; l.append(r, t('r_' + k)); form.append(l); }
      note.maxLength = LONGEST; note.rows = 2; label.append(note); send.type = 'submit'; form.append(label, el('p', 'src', t('reportInfo')), state, send); body.append(form);
      form.onsubmit = async e => {
        e.preventDefault(); send.disabled = true; state.textContent = t('sending');
        try { await ask('report', { place: p.id, name: p.name, kind: new FormData(form).get('kind'), note: scrub(note.value) }, 9000); form.replaceChildren(el('p', 'say', t('thanks'))); d.querySelector('.x').focus(); }
        catch { state.textContent = t('notSent'); send.disabled = false; }
      };
    });
  }
}
