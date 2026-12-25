// Run with: node --test tests/*.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { index, matcher, isQuestion, areaIn } from '../js/search.js';
import { setOrigin, toWorld } from '../js/geo.js';
import { Router } from '../js/route.js';

const hit = (q, text, loose) => matcher(q, loose)(index(text));

test('typed accents count, missing ones do not', () => {
  assert.equal(hit('phở', 'Phở Lý Quốc Sư'), 2); assert.equal(hit('phở', 'Cà Phê Phố'), 0); assert.equal(hit('phở', 'Pho 24'), 2);
  assert.equal(hit('pho ly', 'Phở Lý Quốc Sư'), 2); assert.equal(hit('trà sưa', 'Trà sữa'), 0); assert.equal(hit('trà sưa', 'Trà sữa', true), 2);
});
test('finds beginnings, parts of long words, house numbers and buildings', () => {
  assert.equal(hit('high', 'Highlands Coffee'), 1); assert.equal(hit('lands', 'Highlands Coffee'), 1); assert.equal(hit('San Hô 6', 'San Hô 06-132'), 2);
  assert.equal(hit('tòa m', 'Tòa M'), 2); assert.equal(hit('tòa m', 'Tòa Masteri'), 0); assert.equal(hit('s2.05', 'S2.05 Vinhomes'), 2);
});
test('tells questions from keywords', () => {
  for (const q of ['quán phở gần VinUni còn mở', 'quan pho gan vinuni con mo', 'Trời lạnh ăn gì cho ấm', 'Cà phê ngồi học bài', 'phở ở đâu ngon', 'haidilao mở không', 'Đồ chay gần Vincom', 'where can I eat pho', 'phở?', 'tôi muốn ăn lẩu', 'an gi bay gio']) assert.ok(isQuestion(q), q);
  for (const q of ['phở', 'trà sữa', 'cà phê San Hô', 'Highlands Coffee', 'bún đậu', 'bun dau', 'S2.05', 'Sao Biển 18', 'cơm tấm', 'Tòa M', 'gà rán']) assert.ok(!isQuestion(q), q);
  assert.ok(!isQuestion('Matcha Ngon', true)); assert.ok(isQuestion('Matcha Ngon?', true));
});
test('reads the area from the address', () => {
  assert.equal(areaIn({ address: 'San Hô 06-132, Vinhomes' }), 'San Hô'); assert.equal(areaIn({ address: 'S212, 01S03' }), 'S2'); assert.equal(areaIn({ address: 'Nội khu s202' }), 'S2'); assert.equal(areaIn({ address: 'SP.03-05' }), '');
  assert.equal(areaIn({ inside: 'Vincom Mega Mall Ocean Park' }), 'Vincom'); assert.equal(areaIn({ area: 'trau-quy', address: 'S1.02' }), 'trau-quy');
});

test('the distance in the list is the length of the route, along roads', async () => {
  const read = async f => JSON.parse(await readFile(new URL(`../data/${f}.json`, import.meta.url))), config = await read('config'); setOrigin(...config.origin);
  const roads = [];
  for (const { properties: p, geometry: g } of (await read('roads')).features) for (const l of g.type === 'LineString' ? [g.coordinates] : g.coordinates) roads.push({ name: p.name || '', kind: p.highway || 'residential', pts: l.map(toWorld), oneway: p.oneway === 'yes' ? 1 : p.oneway === '-1' ? -1 : 0, motorcycle: p.motorcycle, foot: p.foot });
  const places = (await read('places')).features.map(f => toWorld(f.geometry.coordinates)), start = toWorld(config.start.at);
  for (const mode of ['motorbike', 'foot']) {
    const r = new Router(roads, [], mode), way = r.from(start); let seen = 0, longer = 0;
    for (const p of places) {
      const w = way(p), route = r.route(start, p); assert.equal(!!w, !!route); if (!w) continue; seen++;
      assert.ok(Math.abs(w.metres - route.length) < 2, `${w.metres} ${route.length}`); assert.ok(Math.abs(w.secs - route.seconds) < 0.01);
      const line = Math.hypot(route.pts.at(-1).x - route.pts[0].x, route.pts.at(-1).z - route.pts[0].z); assert.ok(w.metres >= line - 0.5); if (w.metres > line * 1.1) longer++;
    }
    assert.ok(seen > places.length * 0.9); assert.ok(longer > seen / 2);
  }
});
