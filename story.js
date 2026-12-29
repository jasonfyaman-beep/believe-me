// Page 2. Each scene plays once, when you reach it.
import { shape, SHAPES } from './shapes.js?v=1228191006';
import { blurIn, wordsIn, words, onSee, calm, RAMP } from './motion.js?v=1228191006';
import { ribs } from './ribs.js?v=1228191006';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

$$('[data-shape]').forEach((el) => { el.innerHTML = shape(el.dataset.shape); });
$$('[data-ribs]').forEach((el, i) => ribs(el, { still: calm, rest: 0.5 }));

// Headlines: hidden until you reach them, then the words come up one at a time.
wordsIn($('[data-now]'), { delay: 150, step: 70 });
$$('[data-words]').forEach((el) => {
  if (calm) return;
  words(el);
  el.style.opacity = 0;
  onSee(el, () => { el.style.opacity = ''; wordsIn(el); }, 0.5);
});

// The conversation
const chat = $('[data-chat]');
if (!calm) {
  const lines = $$('p', chat);
  lines.forEach((p) => { p.style.opacity = 0; });
  onSee(chat, async () => {
    for (const p of lines) {
      p.style.opacity = '';
      const gap = p.classList.contains('gap');
      if (gap) p.animate({ opacity: [0, 1] }, { duration: 400 });
      else blurIn($('span', p), `translate3d(${p.classList.contains('me') ? '4rem' : '-4rem'}, 0, 0)`, { duration: 650 });
      await wait(gap ? 900 : 620);
    }
  }, 0.25);
}

// Tap, loud, card
const how = $('[data-how]');
const step = (n) => $$('.step', how).forEach((el, i) => el.classList.toggle('on', i === n));
const show = (q) => { const el = $(q, how); el.classList.add('showing'); return el; };
async function play() {
  const panel = $('.panel', how);
  await wait(900);
  const hit = $('.hit', how);
  hit.classList.add('pressed');
  await wait(260);
  const slab = show('.mini-slab');
  slab.animate([{ transform: `translate3d(0, ${hit.offsetTop}px, 0) scale(1, ${hit.offsetHeight / panel.offsetHeight})` }, { transform: 'none' }], { duration: 420, easing: RAMP, fill: 'both' });
  await wait(400);
  step(1);
  show('.mini-red');
  wordsIn($('.mini-shout', how), { step: 60, from: 'translate3d(0, 0.7em, 0)' });
  $$('.voice i', how).forEach((bar, i) => bar.animate(
    { transform: [0.06, 0.5 + 0.5 * Math.abs(Math.sin(i * 2.1)), 0.18, 0.35 + 0.6 * Math.abs(Math.sin(i * 1.3 + 1)), 0.1].map((s) => `scaleY(${s})`) },
    { duration: 700 + (i % 5) * 80, iterations: 3, easing: 'ease-in-out', delay: 250 + i * 25 },
  ));
  await wait(2700);
  step(2);
  blurIn(show('.mini-card'), 'translate3d(0, 60%, 0)', { duration: 800, copies: 6, shutter: 9 });
}
if (calm) { show('.mini-slab'); show('.mini-red'); show('.mini-card'); } else onSee(how, play, 0.55);

// 100 people, 22 of them with no warning
const hundred = $('[data-hundred]');
const picked = new Set([3, 8, 11, 16, 20, 25, 29, 34, 42, 47, 51, 55, 58, 63, 66, 70, 74, 79, 82, 88, 91, 96]);
hundred.innerHTML = Array.from({ length: 100 }, (_, i) => `<svg viewBox="6 8 88 85" class="${picked.has(i) ? 'hit' : ''}" style="transition-delay:${(i % 10) * 45 + Math.floor(i / 10) * 45}ms"><path d="${SHAPES.mascot.d}"/></svg>`).join('');
onSee(hundred, () => hundred.classList.add('on'), 0.5);

// The three rules
const blocks = $('[data-blocks]');
if (!calm) {
  blocks.style.visibility = 'hidden';
  onSee(blocks, () => {
    blocks.style.visibility = '';
    [...blocks.children].forEach((b, i) => blurIn(b, 'translate3d(0, 6rem, 0)', { delay: i * 90, duration: 800, copies: 3 }));
  }, 0.2);
}
