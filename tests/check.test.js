import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../check.js';
import { SIGNS, assess } from '../rules.js';

test('the step-by-step check asks about every sign on the list', () => {
  const asked = new Set(STEPS.flatMap((s) => s.see.map(([id]) => id)));
  for (const s of SIGNS) assert.ok(asked.has(s.id), `never asks about ${s.id}`);
});
test('every serious answer goes straight to the emergency screen', () => {
  for (const [id] of STEPS.flatMap((s) => s.see)) {
    const sign = SIGNS.find((s) => s.id === id);
    assert.equal(assess([id]).level, sign.level === 'severe' ? 'emergency' : 'watch');
  }
});
