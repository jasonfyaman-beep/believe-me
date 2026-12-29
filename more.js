// Everything under the tool: the card you fill in ahead of time, the rules, and the questions.
import { shape } from './shapes.js?v=1229022336';
import { QUESTIONS } from './ask.js?v=1229022336';
import { wordsIn, words, onSee, calm } from './motion.js?v=1229022336';
import { glow } from './glow.js?v=1229022336';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

$$('[data-shape]').forEach((el) => { el.innerHTML = shape(el.dataset.shape); });
$('[data-questions]').innerHTML = QUESTIONS.map((item) => `<details><summary>${item.q}</summary><div>${item.a.map((line) => `<p>${line}</p>`).join('')}${item.open ? `<button class="solid small" data-act="${item.open[0]}">${item.open[1]}</button>` : ''}<p class="soft">From ${item.from}</p></div></details>`).join('');

// Saving itself: happens on the first visit, with nothing to tap. The note only
// shows once the copy is really on the phone.
const saved = $('[data-saved]');
const install = $('[data-install]');
const button = $('[data-install-button]');
const onHome = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (onHome) install.textContent = 'Done. You opened it from your home screen.';
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(async () => {
    if (!(await caches.match('index.html', { ignoreSearch: true }))) return;
    saved.hidden = false;
    // Ask the browser not to clear it to make room.
    navigator.storage?.persist?.().catch(() => {});
  }).catch(() => {});
}
// Android and Chrome can add it with one tap.
const offer = (e) => { button.hidden = false; install.hidden = true; button.onclick = async () => { e.prompt(); if ((await e.userChoice).outcome === 'accepted') { button.hidden = true; install.hidden = false; install.textContent = 'Done. It\'s on your home screen.'; } }; };
if (window.installOffer) offer(window.installOffer);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer(e); });

// Painted once, when you get close.
const canvas = $('[data-glow]');
const near = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  near.disconnect();
  glow(canvas);
}, { rootMargin: '900px' });
near.observe(canvas);

if (!calm) {
  $$('[data-words]').forEach((el) => {
    words(el);
    el.style.opacity = 0;
    onSee(el, () => { el.style.opacity = ''; wordsIn(el, { step: 45 }); }, 0.4);
  });
}
