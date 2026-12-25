// How dark it is over Ocean Park right now, from the height of the sun at the real time.
// It follows the place, not the phone: the clock behind it is universal, so the phone's time zone does not matter.
const RAD = Math.PI / 180, LON = 105.945, LAT = 20.995;

// The height of the sun above the horizon in degrees, good to a fraction of a degree.
export function sunHeight(ms) {
  const d = ms / 86400e3 - 10957.5, g = (357.529 + 0.98560028 * d) * RAD;            // days since noon on 1 January 2000
  const l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
  const hour = (280.46061837 + 360.98564736629 * d + LON) * RAD - ra;
  return Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) + Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(hour)) / RAD;
}
// 0 is full day and 1 is night. Dusk and dawn pass in eighths, so the colours are rewritten only a few times.
export const darkness = ms => { const t = Math.min(1, Math.max(0, (3 - sunHeight(ms)) / 9)); return Math.round(t * t * (3 - 2 * t) * 8) / 8; };

// Calls back now and whenever the light changes. "?time=18:10" in the address shows another hour of today in Vietnam.
export function followDaylight(change, asked = new URLSearchParams(location.search).get('time')) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(asked || ''), zone = 7 * 3600e3;
  const fixed = m && Math.floor((Date.now() + zone) / 86400e3) * 86400e3 - zone + (m[1] * 60 + +m[2]) * 60e3;
  let was = null;
  const look = () => { const k = darkness(fixed || Date.now()); if (k !== was) change(was = k); };
  look(); setInterval(look, 30e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
}
