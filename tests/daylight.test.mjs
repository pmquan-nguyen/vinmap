import test from 'node:test';
import assert from 'node:assert/strict';
import { darkness, sunHeight } from '../js/daylight.js';

const at = (day, time) => Date.parse(`${day}T${time}:00+07:00`);
test('day, night and the hours between, in winter and in summer', () => {
  for (const day of ['2026-12-25', '2026-06-21']) {
    assert.equal(darkness(at(day, '12:00')), 0); assert.equal(darkness(at(day, '08:00')), 0);
    assert.equal(darkness(at(day, '20:00')), 1); assert.equal(darkness(at(day, '03:00')), 1);
  }
  assert.ok(darkness(at('2026-12-25', '17:25')) > 0 && darkness(at('2026-12-25', '17:25')) < 1);
  assert.equal(darkness(at('2026-12-25', '18:20')), 1); assert.ok(darkness(at('2026-06-21', '18:20')) < 0.5);
});
test('the sun crosses the horizon when it does in Hanoi', () => {
  // Published sunrise and sunset in Hanoi in late December are close to 06:31 and 17:21.
  for (const t of ['06:31', '17:21']) assert.ok(Math.abs(sunHeight(at('2026-12-25', t)) + 0.83) < 1, t + ' ' + sunHeight(at('2026-12-25', t)));
});
