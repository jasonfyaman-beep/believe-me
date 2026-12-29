import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGNS, assess } from '../rules.js';

const severe = SIGNS.filter((s) => s.level === 'severe');
const mild = SIGNS.filter((s) => s.level === 'mild');

test('nothing tapped gives no result', () => {
  assert.equal(assess([]).level, 'none');
});

test('every single severe sign is an emergency by itself', () => {
  for (const s of severe) assert.equal(assess([s.id]).level, 'emergency', s.id);
});

test('one mild sign means keep watching', () => {
  for (const s of mild) assert.equal(assess([s.id]).level, 'watch', s.id);
});

test('mild signs in two body areas are an emergency', () => {
  assert.equal(assess(['mouth-itch', 'nausea']).level, 'emergency');
  assert.equal(assess(['hives-few', 'nose']).level, 'emergency');
});

test('unknown ids are ignored', () => {
  assert.equal(assess(['not-real']).level, 'none');
});

test('all possible combinations follow the rules, and more signs never lower the level', () => {
  const rank = { none: 0, watch: 1, emergency: 2 };
  const total = 2 ** SIGNS.length;
  const levelOf = (mask) => assess(SIGNS.filter((_, i) => mask & (1 << i)).map((s) => s.id)).level;

  for (let mask = 0; mask < total; mask++) {
    const picked = SIGNS.filter((_, i) => mask & (1 << i));
    const level = levelOf(mask);
    const anySevere = picked.some((s) => s.level === 'severe');
    const areas = new Set(picked.map((s) => s.area)).size;
    const expected = picked.length === 0 ? 'none' : anySevere || areas >= 2 ? 'emergency' : 'watch';
    assert.equal(level, expected);
    for (let i = 0; i < SIGNS.length; i++) {
      assert.ok(rank[levelOf(mask | (1 << i))] >= rank[level]);
    }
  }
});

test('every sign has the words the screens need', () => {
  for (const s of SIGNS) {
    assert.ok(s.label && s.short && s.sub && s.card, s.id);
    if (s.level === 'severe') assert.ok(s.noun, s.id);
  }
});
