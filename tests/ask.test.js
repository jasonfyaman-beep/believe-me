import test from 'node:test';
import assert from 'node:assert/strict';
import { understand, QUESTIONS } from '../ask.js';
import { SIGNS, assess } from '../rules.js';

const signs = (t) => understand(t).signs.sort().join(',');

test('finds the signs people actually type', () => {
  assert.equal(signs("My sister can't breathe and her lips are burning"), 'breathing,mouth-itch');
  assert.equal(signs('She can\u2019t breathe'), 'breathing');
  assert.equal(signs('its hard for him to breathe'), 'breathing');
  assert.equal(signs('his tongue is swelling up'), 'swelling');
  assert.equal(signs('swollen lips'), 'swelling');
  assert.equal(signs('throat feels really tight'), 'throat');
  assert.equal(signs('hives all over her body'), 'hives-many');
  assert.equal(signs('a few hives on his arm'), 'hives-few');
  assert.equal(signs('he keeps throwing up'), 'vomiting');
  assert.equal(signs('she passed out'), 'faint');
  assert.equal(signs('itchy mouth'), 'mouth-itch');
  assert.equal(signs('she is freaking out and dizzy'), 'doom,faint');
  assert.equal(signs('tummy hurts and runny nose'), 'nausea,nose');
});

test('leaves out what they say is not there', () => {
  assert.equal(signs('no hives but wheezing'), 'breathing');
  assert.equal(signs('hello'), '');
  assert.equal(signs(''), '');
});

test('typed signs follow the same rules as tapped ones', () => {
  assert.equal(assess(understand("can't breathe").signs).level, 'emergency');
  assert.equal(assess(understand('itchy mouth and upset stomach').signs).level, 'emergency');
  assert.equal(assess(understand('runny nose').signs).level, 'watch');
});

test('picks up the food', () => {
  assert.equal(understand('ate a peanut butter cookie').food, 'Peanuts');
  assert.equal(understand('had shrimp, now wheezing').food, 'Shellfish');
});

test('answers questions instead of treating them as signs', () => {
  const ask = (t) => understand(t).answers[0]?.id;
  assert.equal(ask('can I give benadryl for hives?'), 'benadryl');
  assert.equal(signs('can I give benadryl for hives?'), '');
  assert.equal(ask("we don't have an epipen"), 'none');
  assert.equal(ask('what if im wrong'), 'wrong');
  assert.equal(ask('how do i use an epipen'), 'epi');
  assert.equal(ask('she feels better now'), 'better');
  assert.equal(ask('can he drink water'), 'drink');
  assert.equal(ask('what do i tell 911'), 'say');
});

test('someone who stopped breathing is an emergency and gets the CPR answer', () => {
  const r = understand('he stopped breathing');
  assert.ok(r.signs.includes('breathing'));
  assert.ok(r.answers.some((a) => a.id === 'cpr'));
});

test('not breathing or not waking up goes to CPR', () => {
  for (const s of ['she is not breathing', "he won't wake up", 'he stopped breathing', 'unconscious', 'how do i do cpr', 'my friend isnt responding']) {
    assert.ok(understand(s).cpr, s);
    assert.equal(understand(s).answers[0].id, 'cpr', s);
  }
  for (const s of ["she can't breathe", 'itchy mouth', 'dizzy', 'hard to breathe']) assert.equal(understand(s).cpr, false, s);
});

test('knows what to say about no signal', () => {
  assert.equal(understand('we are in the woods with no signal').answers[0].id, 'signal');
  assert.equal(understand("call won't go through").answers[0].id, 'signal');
});

test('every id is real and every answer names its source', () => {
  const ids = new Set(SIGNS.map((s) => s.id));
  for (const s of ["can't breathe", 'throat tight', 'swollen tongue', 'dizzy', 'hives everywhere', 'vomiting', 'confused', 'itchy lips', 'rash', 'nausea', 'sneezing']) {
    const found = understand(s).signs;
    assert.equal(found.length, 1, s);
    assert.ok(ids.has(found[0]));
  }
  for (const q of QUESTIONS) assert.ok(q.from && q.a.length);
});
