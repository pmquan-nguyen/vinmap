// Keyword search without page code: which words of a name match what was typed, whether the text is a question for the AI,
// and which area a food place belongs to.
import { wordsOf, findWords } from './ask.js';

const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
// House and street numbers are written both as 6 and as 06.
const split = text => wordsOf(String(text || '').replace(/(^|[^\d.])0+(?=\d)/g, '$1'));
export const index = text => { const words = split(text); return { words, bare: words.map(fold) }; };

// Reads the typed text once and gives match(index): 0 no match, 1 words that start or hold what was typed, 2 whole words.
// Accents that were typed count, so "phở" does not find "phố". `loose` ignores them.
export function matcher(typed, loose = false) {
  const query = split(typed).map(w => ({ w: loose ? fold(w) : w, f: fold(w) }));
  return ({ words, bare }) => {
    let whole = true;
    for (const { w, f } of query) {
      const accents = w !== f, near = i => accents ? words[i].startsWith(w) || words[i] === bare[i] && bare[i].startsWith(f) : bare[i].startsWith(f) || f.length > 3 && bare[i].includes(f);
      const full = i => (accents ? words[i] === w || words[i] === bare[i] && bare[i] === f : bare[i] === f);
      if (words.some((_, i) => full(i))) continue;
      // A word of one or two letters, such as the M in "Tòa M", must match a whole word.
      if (f.length < 3 && query.length > 1 && !/\d/.test(f) || !words.some((_, i) => near(i))) return 0;
      whole = false;
    }
    return whole ? 2 : 1;
  };
}

// ---------- question or keywords ----------
// Said in a question or a wish, hardly ever in a name. Phrases of two words or more also count without their accents.
const ASKING = ('ăn gì|uống gì|món gì|có gì|chỗ nào|quán nào|món nào|ở đâu|đi đâu|chỗ ăn|thế nào|bao nhiêu|mấy giờ|mở không|được không|gợi ý|tư vấn|giới thiệu|giúp tôi|giúp mình|cho tôi|cho mình|cho em|tôi muốn|mình muốn|em muốn|muốn ăn|muốn uống|tôi cần|nên ăn|nên uống|'
  + 'còn mở|đang mở|mở cửa|giờ này|bây giờ|ăn đêm|dị ứng|không ăn được|giá rẻ|trời lạnh|trời nóng|học bài|làm việc|ngồi học|gần đây|gần tôi|gần mình|gần vinuni|gần vincom|quanh đây|'
  + 'where|what|which|how|is there|are there|any|i want|i need|i am|looking for|recommend|suggest|something|near|nearby|open now|still open|cheap|best|allergic|allergy').split('|').map(wordsOf);
const EXACT = new Set(['gì', 'nào', 'gần', 'rẻ', 'ngon', 'nên', 'thèm', 'đói', 'khuya', 'quanh']);
// `known`: every word is already part of one name on the map, so it is that name and not a question.
export function isQuestion(text, known = false) {
  if (/\?\s*$/.test(text)) return true;
  const words = wordsOf(text); if (known || words.length < 2) return false;
  return words.some(w => EXACT.has(w)) || ['không', 'khong'].includes(words.at(-1)) || ASKING.some(p => findWords(words, p) >= 0);
}

// ---------- areas ----------
export const ZONES = ['San Hô', 'Ngọc Trai', 'Hải Âu', 'Sao Biển', 'Biển Hồ'];
// The area a place's own data names, or ''. The page falls back on the nearest one.
export function areaIn(p) {
  if (p.area) return p.area;
  if (p.inside?.startsWith('VinUni')) return 'VinUni';
  if (p.inside?.startsWith('Vincom')) return 'Vincom';
  const text = String(p.address || '').normalize('NFC'), zone = ZONES.find(z => findWords(wordsOf(text), wordsOf(z)) >= 0);
  return zone || text.match(/(?<![\p{L}\p{N}])S ?0?([12])(?=[.\d-])/iu)?.[1].replace(/^/, 'S') || '';
}
