// Shared by ask.js, report.js and status.js. Nothing here stores who is asking.
export const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' } });

// Only this site's own pages may call. Gives the parsed body, or a refusal to send back.
export async function readBody(request, max = 2000) {
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin) return { refuse: reply({ error: 'origin' }, 403) };
  if (!/^application\/json\b/.test(request.headers.get('Content-Type') || '')) return { refuse: reply({ error: 'type' }, 415) };
  if (Number(request.headers.get('Content-Length')) > max) return { refuse: reply({ error: 'size' }, 413) };
  const text = await request.text(); if (text.length > max) return { refuse: reply({ error: 'size' }, 413) };
  try { const body = JSON.parse(text); if (body && typeof body === 'object' && !Array.isArray(body)) return { body }; } catch { /* below */ }
  return { refuse: reply({ error: 'json' }, 400) };
}

// A gentle brake for one address, kept in memory only and forgotten after a minute. The free daily allowance is the hard limit:
// once it is used up the AI stops, nothing is billed, and the page goes on with keywords.
export function brake(perMinute) {
  let seen = new Map(), since = 0;
  return request => {
    const now = Date.now(); if (now - since > 60e3) { seen = new Map(); since = now; }
    const who = request.headers.get('CF-Connecting-IP') || '', n = (seen.get(who) || 0) + 1; seen.set(who, n); return n > perMinute;
  };
}
