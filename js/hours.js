// Opening hours as OpenStreetMap writes them, such as "Mo-Fr 10:00-14:00,17:00-22:00; Sa,Su 09:30-02:00; Tu off".
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], DAY = 1440;

// Gives seven lists of [from, to] in minutes, Monday first, or null when the text can't be read with certainty.
// `to` is over 1440 when a shop closes after midnight.
export function readHours(text) {
  if (!text) return null;
  if (/^\s*24\/7\s*$/.test(text)) return DAYS.map(() => [[0, DAY]]);
  const week = DAYS.map(() => null); let known = false;
  for (const rule of text.split(';').map(r => r.trim()).filter(Boolean)) {
    const m = rule.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)?:?\s*(.*)$/);
    const days = m[1] ? readDays(m[1]) : [0, 1, 2, 3, 4, 5, 6]; if (!days) return null;
    const times = readTimes(m[2]); if (!times) return null;
    for (const d of days) { week[d] = times; known = true; }   // a later rule replaces an earlier one
  }
  return known ? week.map(d => d || []) : null;
}
function readDays(text) {
  const out = [];
  for (const part of text.split(',').map(p => p.trim()).filter(Boolean)) {
    if (part === 'PH') continue;   // public holidays are not in our calendar
    const [a, b] = part.split(/\s*-\s*/).map(d => DAYS.indexOf(d)); if (a < 0 || b < 0) return null;
    for (let d = a; ; d = (d + 1) % 7) { out.push(d); if (d === (b ?? a)) break; }
  }
  return out;
}
function readTimes(text) {
  if (/^(off|closed)$/i.test(text)) return [];
  const out = [];
  for (const part of text.split(',')) {
    const m = part.trim().match(/^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/); if (!m) return null;
    const a = +m[1] * 60 + +m[2]; let b = +m[3] * 60 + +m[4];
    if (a >= DAY || b > 2 * DAY || m[2] > 59 || m[4] > 59) return null;
    if (b <= a) b += DAY;
    out.push([a, b]);
  }
  return out.sort((p, q) => p[0] - q[0]);
}

// The shops are in Vietnam, seven hours ahead of UTC all year, whatever zone the phone is set to.
export function vietnamNow(ms = Date.now()) {
  const d = new Date(ms + 7 * 3600e3);
  return { day: (d.getUTCDay() + 6) % 7, min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

// { open, always, left, at, day, ahead }: `at` is the minute of the day of the next change, `day` its weekday,
// `ahead` how many days from today that is, and `left` the minutes until then.
export function openState(week, { day, min } = vietnamNow()) {
  const spans = [];
  for (let d = -2; d <= 8; d++) for (const [a, b] of week[(day + d + 14) % 7]) spans.push([a + d * DAY, b + d * DAY]);
  spans.sort((p, q) => p[0] - q[0]);
  const joined = [];
  for (const s of spans) { const l = joined.at(-1); if (l && s[0] <= l[1]) l[1] = Math.max(l[1], s[1]); else joined.push([...s]); }
  const now = joined.find(s => s[0] <= min && min < s[1]), next = joined.find(s => s[0] > min);
  const at = now ? now[1] : next?.[0];
  if (now && at - min > 6 * DAY) return { open: true, always: true };
  if (at === undefined) return { open: false, never: true };
  const ahead = Math.floor(at / DAY);
  return { open: !!now, at: ((at % DAY) + DAY) % DAY, ahead, day: (day + ahead) % 7, left: at - min };
}
export const clockOf = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
// Days in a row with the same hours, for a short table.
export function weekRows(week) {
  const rows = [];
  week.forEach((h, d) => { const key = JSON.stringify(h), l = rows.at(-1); if (l && l.key === key) l.to = d; else rows.push({ from: d, to: d, key, hours: h }); });
  return rows;
}
