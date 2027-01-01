import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BPM, GAP, LEAD, PAUSE } from '../cpr.js';

const total = (steps) => steps.reduce((sum, [, long]) => sum + long, 0);

test('pushes are 100 to 120 a minute', () => { assert.ok(BPM >= 100 && BPM <= 120); });
test('2 breaths of 1 second each, with time to let the air out', () => {
  assert.deepEqual(PAUSE.filter(([type]) => type === 'blow').map(([, long]) => long), [1, 1]);
  assert.ok(PAUSE.find(([type]) => type === 'out')[1] >= 1);
});
test('pushing never stops for 10 seconds, but there is time to move', () => {
  assert.ok(total(PAUSE) + GAP < 10);
  assert.ok(PAUSE[0][1] >= 3.5);
  assert.ok(total(PAUSE.slice(4)) >= 2.2);
});
test('Start gives you 5 seconds and a 3-2-1', () => {
  assert.equal(total(LEAD), 5);
  assert.deepEqual(LEAD.slice(1).map((step) => step[2]), [3, 2, 1]);
});
