// POST api/report { place, kind, note } → { ok }. Reports go to a private D1 database that only the site's owner can open.
// Only what the person typed is kept: no address, no position, no device.
import { reply, readBody, brake } from '../../server/guard.js';
import { scrub } from '../../js/ask.js';

const REASONS = ['closed', 'hours', 'position', 'other'], A_DAY = 300, busy = brake(5);
const TABLE = 'CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, at TEXT NOT NULL, place TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, note TEXT NOT NULL)';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return reply({ error: 'off' }, 503);
  const { body, refuse } = await readBody(request); if (refuse) return refuse;
  if (busy(request)) return reply({ error: 'busy' }, 429);
  const { place, kind } = body, note = scrub(body.note), name = typeof body.name === 'string' ? body.name.slice(0, 100) : '';
  if (typeof place !== 'string' || !/^[\w-]{1,60}$/.test(place) || !REASONS.includes(kind)) return reply({ error: 'fields' }, 400);
  try {
    await env.DB.prepare(TABLE).run();
    const at = new Date().toISOString(), today = await env.DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE at >= ?').bind(at.slice(0, 10)).first('n');
    if (today >= A_DAY) return reply({ error: 'full' }, 429);
    await env.DB.prepare('INSERT INTO reports (at, place, name, kind, note) VALUES (?, ?, ?, ?, ?)').bind(at, place, name, kind, note).run();
    return reply({ ok: true }, 201);
  } catch (e) { console.error('D1:', String(e?.message || '').slice(0, 120)); return reply({ error: 'store' }, 502); }
}
