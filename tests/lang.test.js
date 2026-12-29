import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGS } from '../lang.js';
import { SIGNS } from '../rules.js';

const foods = JSON.parse(readFileSync(new URL('../app.js', import.meta.url), 'utf8').match(/const FOODS = (\[.*?\]);/s)[1].replace(/'/g, '"'));

test('every language has every sign, food, step and number', () => {
  for (const [id, L] of Object.entries(LANGS)) {
    if (!L) continue;
    for (const s of SIGNS) assert.ok(L.signs[s.id], `${id} is missing ${s.id}`);
    for (const f of foods) assert.ok(L.foods[f], `${id} is missing ${f}`);
    for (const p of ['My sister', 'My brother', 'My friend', 'My parent', 'My child', 'Me']) assert.ok(L.people[p], `${id} is missing ${p}`);
    assert.equal(L.red('911').length, 3);
    assert.equal(L.watch('911').length, 4);
    assert.ok(L.red('112')[0].includes('112') && L.watch('112')[3].includes('112'));
  }
});
