// The thinking part of the food finder, without any page code, so the browser, the server and the tests share it.
// A question becomes a wish: { dishes, also, kinds, cuisines, near, open, price, allergy, off }. The AI on the server or
// readWish() here makes the wish. The shops are always picked by rank(), from the map's own data, so no shop can be made up.
import { shopKind } from './shops.js';

export const KINDS = ['pizza', 'veggie', 'hotpot', 'bread', 'dessert', 'rice', 'grill', 'noodle', 'chicken', 'seafood', 'sushi', 'beer', 'icecream', 'coffee', 'tea', 'boba', 'cake', 'store', 'pharmacy', 'cocktail', 'tray', 'burger', 'meal'];
export const CUISINES = ['korean', 'japanese', 'vietnamese', 'thai', 'chinese', 'taiwanese', 'indian', 'italian', 'greek', 'european', 'western', 'asian'];
export const LONGEST = 200;

const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const wordsOf = s => String(s || '').normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}.]+/u).map(w => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);
// "pho" typed without accents means "phở", but "phố" does not.
const same = (a, b) => a === b || fold(a) === fold(b) && (a === fold(a) || b === fold(b));
// Where a run of words starts inside another, or -1.
export function findWords(text, part) {
  if (part.length) for (let i = 0; i + part.length <= text.length; i++) if (part.every((w, k) => same(text[i + k], w))) return i;
  return -1;
}
export const says = (text, phrase) => findWords(wordsOf(text), wordsOf(phrase)) >= 0;
// Whether a shop's name says a dish. Vietnamese names carry their accents, so "Trung Nguyên" is no "trứng" and "Chao Quán" no "cháo".
// A name written wholly without accents still counts for phở and bún, and for dishes of two words or more.
export function namesDish(name, dish) {
  const n = wordsOf(name), d = wordsOf(dish), bare = n.every(w => w === fold(w)), typed = d.every(w => w === fold(w));
  if (typed || bare && (d.length > 1 || ['phở', 'bún'].includes(d[0]))) return findWords(n, d) >= 0;
  return n.some((_, i) => d.every((w, k) => n[i + k] === w));
}

// ---------- privacy ----------
// Positions, links, phone numbers and mail addresses are cut out before a question leaves the phone, and once more on the server.
export function scrub(text) {
  return String(text || '').normalize('NFC')
    .replace(/(?:https?:\/\/|www\.|geo:|maps\.app\.|goo\.gl)\S*/gi, ' ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/\d{1,3}\s*[°º]\s*(?:\d{1,2}(?:[.,]\d+)?\s*['′’]?\s*)?(?:\d{1,2}(?:[.,]\d+)?\s*["″”]?)?\s*[NSEWBĐ]?(?!\p{L})/giu, ' ')
    .replace(/-?\d{1,3}[.,]\d{3,}/g, ' ')
    .replace(/(?:\+|\b)\d(?:[\s.-]?\d){7,}/g, ' ')
    .replace(/(^|\s)[,;.]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LONGEST);
}

// ---------- the wish ----------
export const emptyWish = () => ({ dishes: [], also: [], kinds: [], cuisines: [], near: '', open: false, price: false, allergy: false, off: false });
const ALLERGY = ['dị ứng', 'allergy', 'allergic', 'allergies', 'không dung nạp', 'gluten', 'lactose', 'celiac', 'sốc phản vệ', 'kiêng đậu phộng', 'nut free', 'không ăn được', 'can’t eat', "can't eat"];
export const allergyIn = text => ALLERGY.some(a => says(text, a));

// Whatever the AI answers is cut down to this shape. Anything else in it is dropped.
export function cleanWish(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const list = (v, n) => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string').map(x => x.trim().slice(0, 40)).filter(x => wordsOf(x).length).slice(0, n);
  const from = (v, all) => [...new Set(list(v, 12).map(x => x.toLowerCase()).filter(x => all.includes(x)))];
  return { dishes: list(raw.dishes, 4), also: list(raw.also, 6), kinds: from(raw.kinds, KINDS), cuisines: from(raw.cuisines, CUISINES), near: typeof raw.near === 'string' ? raw.near.trim().slice(0, 60) : '',
    open: raw.open === true, price: raw.price === true, allergy: raw.allergy === true, off: raw.off === true };
}

// Phrases the keyword search knows: [phrases, kinds, cuisines, words to look for in shop names]. Without words, the phrase itself is the dish.
const TERMS = [
  ['phở|bún bò|bún chả|bún đậu|bún cá|bún riêu|bún|miến|ramen|mì|cháo|noodles', ['noodle']],
  ['cơm tấm|cơm thố|cơm văn phòng|cơm|rice', ['rice']], ['bánh mì', ['bread']], ['bánh xèo|nem nướng|nem', ['meal', 'grill']], ['pizza', ['pizza']], ['pasta|mì ý|spaghetti', ['pizza']],
  ['lẩu|hotpot|hot pot', ['hotpot'], [], ['lẩu', 'hotpot']], ['nướng|bbq|barbecue', ['grill'], [], ['nướng', 'bbq']],
  ['gà rán|fried chicken', ['chicken'], [], ['gà rán', 'chicken']], ['gà|chicken', ['chicken']], ['vịt|ngan|bò|dê|trâu|lươn|cá|cua|ốc|tôm', []], ['hải sản|seafood', ['seafood']],
  ['sushi|sashimi', ['sushi'], ['japanese']], ['ăn chay|đồ chay|quán chay|chay|thuần chay|vegetarian|vegan', ['veggie'], [], ['chay', 'vegan']],
  ['cà phê|cafe|coffee|cf|cà fê', ['coffee'], [], []], ['trà sữa|bubble tea|milk tea|boba', ['boba'], [], ['trà sữa']], ['trà|tea', ['tea', 'boba'], [], ['trà', 'tea']], ['matcha', ['tea', 'boba', 'coffee']],
  ['bánh kem|bánh ngọt|bánh sinh nhật|cake|bakery|tiệm bánh', ['cake'], [], ['bánh']], ['kem|ice cream', ['icecream']], ['chè|bingsu|sữa chua', ['dessert']], ['tráng miệng|đồ ngọt|dessert', ['dessert', 'icecream', 'cake'], [], []],
  ['bia|beer', ['beer', 'cocktail'], [], ['beer', 'bia']], ['cocktail|bar|rượu', ['cocktail'], [], ['cocktail', 'bar']], ['nhậu', ['beer', 'seafood', 'grill'], [], []],
  ['burger|đồ ăn nhanh|fast food', ['burger', 'chicken'], [], []], ['ăn vặt|xiên|snack', ['burger'], [], ['ăn vặt', 'xiên']], ['dimsum|dim sum', [], ['chinese'], ['dimsum']],
  ['căng tin|căn tin|canteen', ['tray'], [], ['căng tin']], ['siêu thị|cửa hàng tiện lợi|tiện lợi|tạp hóa|convenience store|supermarket|mart', ['store'], [], []], ['nhà thuốc|hiệu thuốc|quầy thuốc|tiệm thuốc|mua thuốc|thuốc|pharmacy|drugstore|medicine', ['pharmacy'], [], []],
  ['đồ hàn|món hàn|hàn quốc|korean', [], ['korean'], []], ['đồ nhật|món nhật|nhật bản|japanese', ['sushi'], ['japanese'], []], ['đồ thái|món thái|thái lan|thai', [], ['thai'], ['thai']], ['đồ trung|món trung|trung hoa|trung quốc|chinese', [], ['chinese', 'taiwanese'], ['trung hoa']],
  ['đài loan|taiwanese', [], ['taiwanese'], ['đài loan', 'taipei']], ['ấn độ|indian', [], ['indian'], ['indian']], ['món ý|italian', ['pizza'], ['italian'], []], ['đồ tây|món tây|western', ['pizza'], ['western', 'european', 'italian'], ['steak']], ['món việt|đồ việt|vietnamese', ['noodle', 'rice'], ['vietnamese'], []],
  ['ăn sáng|bữa sáng|breakfast', ['noodle', 'bread'], [], []], ['ăn trưa|bữa trưa|lunch|ăn tối|bữa tối|dinner', ['rice', 'noodle', 'meal'], [], []], ['trời lạnh|nóng hổi|ấm bụng', ['hotpot', 'noodle'], [], []], ['trời nóng|giải khát|mát lạnh', ['tea', 'boba', 'icecream', 'dessert'], [], []],
  ['học bài|làm việc|ngồi học|study|laptop', ['coffee'], [], []], ['đồ uống|uống|drink|drinks', ['coffee', 'tea', 'boba'], [], []],
].flatMap(([p, kinds, cuisines = [], dishes]) => p.split('|').map(x => ({ words: wordsOf(x), kinds, cuisines, dishes: dishes || [x] }))).sort((a, b) => b.words.length - a.words.length);
const FLAGS = [
  ['open', 'còn mở|đang mở|mở cửa|còn bán|giờ này|bây giờ|open now|open|mở không|khuya|ăn đêm|late night'],
  ['price', 'rẻ|giá rẻ|bình dân|giá|bao nhiêu tiền|cheap|price|budget|ngon bổ rẻ|dưới'],
].map(([k, p]) => [k, p.split('|').map(wordsOf)]);
const ME = 'gần đây|gần tôi|gần mình|gần em|quanh đây|chỗ tôi|chỗ mình|near me|nearby|around here'.split('|').map(wordsOf);
const NEAR = 'gần|cạnh|quanh|ngay|ở|tại|near|around|close to|at'.split('|').map(wordsOf);
const ANY = 'quán|quán ăn|ăn gì|ăn|đói|món|đồ ăn|food|eat|restaurant|hungry|nhà hàng'.split('|').map(wordsOf);

// Understands a question by known words alone. `spots` are the named things on the map, `shops` the shop names.
export function readWish(text, spots = [], shops = []) {
  const wish = emptyWish(); let words = wordsOf(text), any = false;
  const take = part => { const i = findWords(words, part); if (i < 0) return false; words = [...words.slice(0, i), '|', ...words.slice(i + part.length)]; return true; };
  // A shop asked for by its whole name comes first, so that its words don't count as dishes.
  const names = shops.map(n => ({ n, w: wordsOf(n) })).filter(({ w }) => w.join('').length > 5 && !(w.length === 1 && TERMS.some(t => t.words.length === 1 && same(t.words[0], w[0])))).sort((a, b) => b.w.length - a.w.length);
  for (const { n, w } of names) if (wish.dishes.length < 2 && take(w)) wish.dishes.push(n);
  if (ME.some(take)) wish.near = 'me';
  else { const spot = findSpot(words.join(' '), spots); if (spot) { wish.near = spot.said; take(wordsOf(spot.said)); } }
  wish.allergy = allergyIn(text);
  // What someone can't eat is not what they are looking for.
  if (wish.allergy) for (const a of ['dị ứng', 'allergic to', 'allergy', 'không ăn được', "can't eat"]) { const i = findWords(words, wordsOf(a)); if (i >= 0) words.splice(i, wordsOf(a).length + 2, '|'); }
  for (const [k, ps] of FLAGS) for (const p of ps) if (take(p)) wish[k] = true;
  for (const t of TERMS) if (take(t.words)) {
    wish.dishes.push(...t.dishes); wish.kinds.push(...t.kinds); wish.cuisines.push(...t.cuisines);
  }
  for (const p of ANY) if (take(p)) any = true;
  for (const k of ['dishes', 'kinds', 'cuisines']) wish[k] = [...new Set(wish[k])];
  // Nothing known in it: look for its longer words in shop names and addresses, as the search box does.
  const left = words.filter(w => w !== '|' && w.length > 2 && !NEAR.some(n => same(n[0], w)));
  if (!wish.dishes.length && !wish.kinds.length && !wish.cuisines.length && !any && !wish.open && !wish.near && !wish.allergy) wish.loose = left;
  return wish;
}

// ---------- places people name ----------
// `spots` is a list of { names: [...], x, z }. The longest name in the text wins.
export function findSpot(text, spots) {
  const words = wordsOf(text); let best = null;
  for (const s of spots) for (const n of s.names) { const w = wordsOf(n); if ((!best || w.length > best.size) && w.length && findWords(words, w) >= 0) best = { ...s, said: n, size: w.length }; }
  return best;
}

// ---------- picking shops ----------
const LOOSE_KIND = new Set(['meal', 'store', 'tray', 'burger']);
// Gives { list, exact }: shops best first, each { p, why, word, secs, open }. `why` is dish, also, cuisine, kind, loose or any.
// `open(p)` tells true, false or null for unknown; `secs(p)` the travel time, or null.
export function rank(places, wish, { open, secs }) {
  const asked = wish.dishes.length || wish.also.length || wish.kinds.length || wish.cuisines.length, out = [];
  for (const p of places) {
    const name = [p.name, p.name_en].filter(Boolean).join(' | '), kind = p.shop || shopKind(p), cuisines = String(p.cuisine || '').split(/[;,]/).map(c => c.trim());
    const hit = list => list.find(d => namesDish(p.name, d) || p.name_en && namesDish(p.name_en, d));
    let why, word, score;
    if (word = hit(wish.dishes)) why = 'dish', score = 100 - 6 * wish.dishes.indexOf(word);
    else if (word = cuisines.find(c => wish.cuisines.some(w => c === w || c.startsWith(w + '_')))) why = 'cuisine', score = 85, word = wish.cuisines.find(w => word.startsWith(w));
    else if (word = hit(wish.also)) why = 'also', score = 65;
    else if (wish.kinds.includes(kind)) why = 'kind', word = kind, score = (LOOSE_KIND.has(kind) && wish.kinds.length > 1 ? 30 : 45) - 6 * wish.kinds.indexOf(kind);
    else if (wish.loose?.length) { const text = [name, p.address, p.inside].filter(Boolean).join(' '), n = wish.loose.filter(w => says(text, w)).length; if (n * 2 < wish.loose.length || !n) continue; why = 'loose'; word = wish.loose.find(w => says(text, w)); score = 60 * n / wish.loose.length; }
    else if (asked || wish.loose) continue;
    else { if (kind === 'store' || kind === 'pharmacy') continue; why = 'any'; word = kind; score = 40; }
    if (why !== 'kind' && why !== 'any' && wish.kinds.includes(kind)) score += 8;
    const now = open(p), time = secs(p);
    if (wish.open && now === false) continue;
    score += now === true ? (wish.open ? 22 : 5) : now === false ? -12 : 0;
    score -= time == null ? 30 : Math.min(30, time / 60 * (wish.near ? 4 : 2));
    score += (p.data_confidence ?? 0.75) * 10;
    out.push({ p, why, word, secs: time, open: now, score });
  }
  out.sort((a, b) => b.score - a.score || (a.secs ?? 1e9) - (b.secs ?? 1e9));
  // For a mood rather than a dish, the first three show different ideas: hotpot, phở and cháo, not phở three times.
  if (out[0]?.why === 'also') {
    const seen = new Set(), first = out.filter(o => o.why === 'also' && !seen.has(o.word) && seen.add(o.word)).slice(0, 3); out.splice(0, out.length, ...first, ...out.filter(o => !first.includes(o)));
  }
  return { list: out, exact: !wish.dishes.length || out.some(o => o.why === 'dish') };
}

// ---------- where a shop's data comes from ----------
export const sourceOf = p => ({ ov: 'overture', osm: 'osm', vincom: 'vincom', campus: 'vinuni', ensora: 'news', photo: 'photo', web: 'web', retail: /^Sign seen/.test(p.location_note || '') ? 'photo' : 'chain', tq: 'registry' })[p.id.split('-')[0]] || 'other';
// Nobody has checked the shops on site, so there is no "certain".
export function trustOf(p) {
  const s = sourceOf(p), c = p.data_confidence;
  if (s === 'overture') return c >= 0.9 && p.location_confidence === 'exact' ? 'good' : c < 0.6 ? 'low' : 'fair';
  // The commune's list proves a registration, not that the shop is still open, and its positions are estimated from the address.
  return s === 'vincom' ? 'good' : s === 'registry' ? 'low' : 'fair';
}
