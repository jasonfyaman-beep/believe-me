// Everything under the tool: the card you fill in ahead of time, the rules, and the questions.
import { shape } from './shapes.js?v=1228193213';
import { QUESTIONS } from './ask.js?v=1228193213';
import { wordsIn, words, onSee, calm } from './motion.js?v=1228193213';
import { ribs } from './ribs.js?v=1228193213';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

$$('[data-shape]').forEach((el) => { el.innerHTML = shape(el.dataset.shape); });
$('[data-questions]').innerHTML = QUESTIONS.map((item) => `<details><summary>${item.q}</summary><div>${item.a.map((line) => `<p>${line}</p>`).join('')}<p class="soft">From ${item.from}</p></div></details>`).join('');

if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('[data-install]').textContent = 'Done. You\'re using it from your home screen, and it works with no signal.';

// Painted only when you get close, so it never slows down the tool.
const glass = $('[data-ribs]');
if ('IntersectionObserver' in window) {
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    ribs(glass, { still: calm, rest: 0.62, tall: 0.62 });
  }, { rootMargin: '700px' });
  near.observe(glass);
}

if (!calm) {
  $$('[data-words]').forEach((el) => {
    words(el);
    el.style.opacity = 0;
    onSee(el, () => { el.style.opacity = ''; wordsIn(el, { step: 45 }); }, 0.4);
  });
}
