// Reads a position out of typed or pasted text: coordinates in the usual ways of writing them, or a map link that holds them.
const NUM = '(-?\\d{1,3}(?:\\.\\d+)?)', DEC = '(-?\\d{1,3}\\.\\d+)';
const PAIR = new RegExp(`^${DEC}\\s*°?\\s*[NB]?[\\s,;]+${DEC}\\s*°?\\s*[EĐD]?$`, 'i');
const COMMA = /^(-?\d{1,3},\d{2,})[\s;,]+(-?\d{1,3},\d{2,})$/;   // 20,9901 105,9432
const DMS = /(\d{1,3})\s*[°º]\s*(\d{1,2})\s*['′’]\s*(\d{1,2}(?:[.,]\d+)?)?\s*(?:["″”]|'')?\s*([NSEWBĐ])?/gi;
const LINK = [new RegExp(`!3d${DEC}!4d${DEC}`), new RegExp(`[?&](?:q|query|ll|sll|daddr|destination|center|coordinate)=(?:loc:)?${NUM},\\+?\\s*${NUM}`), new RegExp(`@${DEC},${DEC}`), new RegExp(`/${DEC},\\+?\\s*${DEC}`), new RegExp(`^geo:${NUM},${NUM}`)];

// Gives { lat, lon }, or { bad: 'link' } for a link without a position in it, or null for ordinary text.
export function readPoint(text) {
  let s = text.trim().replace(/^[(\[]|[)\]]$/g, '');
  const link = s.match(/(?:https?:\/\/|geo:)\S+|(?:maps\.app\.)?goo\.gl\/\S+/i);
  if (link) {
    try { s = decodeURIComponent(link[0]); } catch { s = link[0]; }
    for (const r of LINK) { const m = s.match(r); if (m) return order(+m[1], +m[2]); }
    return { bad: 'link' };
  }
  let m = s.match(PAIR); if (m) return order(+m[1], +m[2]);
  m = s.match(COMMA); if (m) return order(...m.slice(1).map(v => +v.replace(',', '.')));
  const d = [...s.matchAll(DMS)];
  if (d.length === 2) {
    const v = d.map(([, a, b, c, w]) => (+a + b / 60 + (c ? +c.replace(',', '.') : 0) / 3600) * (/[SW]/i.test(w || '') ? -1 : 1));
    return order(...v);
  }
  return null;
}
// Latitude comes first, but many tools write longitude first. In Vietnam the two can't be confused.
function order(a, b) {
  if (Math.abs(a) > 90 || a > 100 && b < 30) [a, b] = [b, a];
  return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? { lat: a, lon: b } : null;
}
