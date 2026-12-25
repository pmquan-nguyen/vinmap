// Run with: node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readWish, rank, scrub, cleanWish, emptyWish, says, namesDish, trustOf, sourceOf } from '../js/ask.js';
import { post as askApi } from '../server/ask.js';
import { post as reportApi } from '../server/report.js';
import worker from '../server/worker.js';

const places = JSON.parse(await readFile(new URL('../data/places.json', import.meta.url))).features.map(f => f.properties);
const spots = [{ names: ['VinUni'], x: 0, z: 0 }, { names: ['Vincom'], x: 1, z: 1 }, { names: ['S2.05'], x: 2, z: 2 }];
const read = q => readWish(q, spots, places.map(p => p.name)), pick = (w, o = {}) => rank(places, w, { open: () => null, secs: () => 60, ...o });

test('reads the example question, with and without accents', () => {
  for (const q of ['quán phở gần VinUni còn mở', 'quan pho gan vinuni con mo']) {
    const w = read(q); assert.deepEqual(w.dishes, ['phở']); assert.equal(w.near.toLowerCase(), 'vinuni'); assert.equal(w.open, true);
    const top = pick(w).list.slice(0, 3); assert.equal(top.length, 3); for (const r of top) assert.ok(says(r.p.name, 'phở'), r.p.name);
  }
});
test('phở is not phố, ốc is not quốc', () => { assert.ok(!says('Cà Phê Phố', 'phở')); assert.ok(!says('Phở Lý Quốc Sư', 'ốc')); assert.ok(says('Pho 24', 'phở')); });
test('a dish needs its accents in an accented name', () => {
  assert.ok(!namesDish('Trung Nguyên Legend Cafe', 'trứng')); assert.ok(!namesDish('Trung Nguyen Legend Coffee', 'trứng')); assert.ok(!namesDish('Chao Quán', 'cháo'));
  assert.ok(namesDish('Pho 24', 'phở')); assert.ok(namesDish('Bụt Trà Quán', 'but tra quan')); assert.ok(namesDish('Cháo Hương', 'cháo'));
});
test('a mood gets three different ideas', () => { const { list } = pick({ ...emptyWish(), also: ['lẩu', 'phở', 'cháo'], kinds: ['hotpot', 'noodle'] }); assert.equal(new Set(list.slice(0, 3).map(r => r.word)).size, 3); });
test('the best matching kind comes first', () => assert.equal(pick({ ...emptyWish(), dishes: ['cake'], kinds: ['cake', 'dessert'] }).list[0].word, 'cake'));
test('reads towers, cuisines, moods, shop names', () => {
  assert.equal(read('trà sữa ở S2.05').near, 'S2.05'); assert.deepEqual(read('đồ hàn quốc').cuisines, ['korean']);
  assert.equal(read('cà phê ngồi học bài').kinds[0], 'coffee'); assert.equal(pick(read('haidilao mở không')).list[0].p.name, 'Haidilao'); assert.equal(read('quán nào gần đây').near, 'me');
});
test('a shop known to be closed is left out when it must be open', () => {
  const shut = places.find(p => p.name === 'Phở Trang'); const { list } = pick(read('phở còn mở'), { open: p => p === shut ? false : null }); assert.ok(!list.some(r => r.p === shut));
});
test('an allergy warns and is not searched for', () => { const w = read('mình dị ứng hải sản, ăn phở được không'); assert.ok(w.allergy); assert.ok(!w.dishes.includes('hải sản')); assert.ok(w.dishes.includes('phở')); });
test('positions and contacts are cut out', () => {
  for (const s of ['20.9901, 105.9432', '20,9901 105,9432', "20°59'24.1\"N 105°56'35.2\"E", 'https://maps.app.goo.gl/abc', '0912 345 678', '+84912345678', 'a@b.vn']) { const r = scrub(`phở gần ${s} ngon`); assert.equal(r, 'phở gần ngon', s); }
  assert.equal(scrub('phở gần S2.05 dưới 50.000'), 'phở gần S2.05 dưới'); assert.equal(scrub('S1.12'), 'S1.12');
});
test('an AI answer cannot bring in anything else', () => {
  const w = cleanWish({ dishes: ['phở', 5, {}], kinds: ['noodle', 'made-up'], cuisines: 'x', near: 3, open: 'yes', shops: ['Quán Bịa'] });
  assert.deepEqual(w, { ...emptyWish(), dishes: ['phở'], kinds: ['noodle'] }); assert.equal(cleanWish([]), null); assert.equal(cleanWish('x'), null);
});
test('every shop has a named source and a trust level', () => { for (const p of places) assert.notEqual(sourceOf(p), 'other', p.id); for (const p of places) assert.ok(['good', 'fair', 'low'].includes(trustOf(p))); });

const post = (path, body, headers = {}) => new Request('https://map.test/api/' + path, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Origin: 'https://map.test', ...headers } });
test('api/ask sends no position and passes on only the wish', async () => {
  let seen; const answer = '```json\n{"dishes":["phở"],"near":"VinUni","open":true,"text":"Quán Bịa rất ngon"}\n```';
  for (const out of [{ choices: [{ message: { content: answer } }] }, { response: answer }]) {
    const r = await askApi({ request: post('ask', { q: 'phở gần 20.9901,105.9432', lat: 20.99 }), env: { AI: { run: async (m, i) => { seen = JSON.stringify(i); return out; } } } });
    assert.equal(r.status, 200); const b = await r.json(); assert.deepEqual(b.wish.dishes, ['phở']); assert.ok(!JSON.stringify(b).includes('Bịa')); assert.ok(!/20\.99|105\.94/.test(seen));
  }
});
test('api/ask fails cleanly', async () => {
  const env = f => ({ AI: { run: f } }), code = async (req, e) => (await askApi({ request: req, env: e })).status;
  assert.equal(await code(post('ask', { q: 'phở' }), {}), 503); assert.equal(await code(post('ask', { q: 'phở' }), env(async () => { throw new Error('4006: daily free allocation'); })), 502);
  assert.equal(await code(post('ask', { q: 'phở' }), env(async () => ({ response: 'không biết' }))), 502); assert.equal(await code(post('ask', { q: 'phở' }, { Origin: 'https://evil.test' }), env(async () => ({}))), 403);
  assert.equal(await code(post('ask', { q: '' }), env(async () => ({}))), 400);
});
test('api/report checks its fields', async () => {
  const DB = {}, code = async b => (await reportApi({ request: post('report', b), env: { DB } })).status;
  assert.equal(await code({ place: "x'; DROP", kind: 'hours' }), 400); assert.equal(await code({ place: 'ensora', kind: 'rude' }), 400);
});
test('the server answers only its own paths and methods', async () => {
  const go = async (path, method = 'GET') => { const r = await worker.fetch(new Request('https://map.test' + path, { method }), {}); return [r.status, await r.json()]; };
  assert.deepEqual(await go('/api/status'), [200, { ai: false, reports: false }]); assert.equal((await go('/api/nothing'))[0], 404); assert.equal((await go('/api/ask'))[0], 405); assert.equal((await go('/api/status', 'POST'))[0], 405);
});
test('Trâu Quỳ is a place, not a buffalo dish, and its listed shops say where they come from', async () => {
  const more = JSON.parse(await readFile(new URL('../data/trau-quy/places.json', import.meta.url))).features.map(f => f.properties);
  const w = readWish('quán phở ở Trâu Quỳ', [...spots, { names: ['Trâu Quỳ'], x: 3, z: 3 }], more.map(p => p.name)); assert.deepEqual(w.dishes, ['phở']); assert.equal(w.near, 'Trâu Quỳ');
  const listed = more.find(p => p.id.startsWith('tq-')); assert.equal(sourceOf(listed), 'registry'); assert.equal(trustOf(listed), 'low'); assert.ok(more.every(p => sourceOf(p) !== 'other'));
});
