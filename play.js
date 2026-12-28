// The motion layer. Springs come from Motion (motion.dev). If this file fails
// to load, the tool still works exactly the same, just without the bounce.
import { animate, inView, stagger } from './vendor/motion.js?v=1228173733';
import { character, mascot } from './characters.js?v=1228173733';
import { SIGNS } from './rules.js?v=1228173733';
import { paintField } from './field.js?v=1228173733';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pop = { type: 'spring', stiffness: 420, damping: 22 };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function fillArt() {
  $$('[data-mascot]').forEach((el) => { el.outerHTML = mascot(el.dataset.mascot); });
  $$('[data-char]').forEach((el) => { el.outerHTML = character(el.dataset.char); });
  $$('[data-cast]').forEach((el) => {
    el.innerHTML = SIGNS.filter((s) => s.level === el.dataset.cast)
      .map((s) => `<button class="actor" type="button">${character(s.id)}<span>${s.label}</span></button>`).join('');
    el.addEventListener('click', (e) => { const a = e.target.closest('.actor'); if (a) act(a); });
  });
  const hundred = $('.hundred');
  hundred.innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < 22 ? 'on' : ''}"></i>`).join('');
}

function act(el) {
  el.classList.remove('acting');
  void el.offsetWidth;
  el.classList.add('acting');
  setTimeout(() => el.classList.remove('acting'), 1200);
}

// "You're overreacting." gets wiped away by the mascot and replaced with the question.
async function wipeHeadline() {
  const h1 = $('h1.wipe');
  const seen = (() => { try { return sessionStorage.getItem('wiped'); } catch { return '1'; } })();
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!h1 || seen || installed) return;
  try { sessionStorage.setItem('wiped', '1'); } catch { /* fine */ }
  const fresh = $('.wipe-new', h1);
  const old = document.createElement('span');
  old.className = 'wipe-old';
  old.setAttribute('aria-hidden', 'true');
  old.textContent = "You're overreacting.";
  h1.append(old);
  h1.insertAdjacentHTML('beforeend', mascot('wiper'));
  const wiper = $('.wiper', h1);
  const width = h1.clientWidth;
  const size = wiper.getBoundingClientRect().width;
  const place = (v) => {
    const x = -size + v * (width + size * 1.4);
    const cut = Math.max(0, Math.min(width, x + size / 2));
    wiper.style.transform = `translateX(${x}px) rotate(${Math.sin(v * Math.PI) * 8}deg)`;
    old.style.clipPath = `inset(-20% -10% -20% ${cut}px)`;
    fresh.style.clipPath = `inset(-20% ${width - cut}px -20% -10%)`;
  };
  place(0);
  await wait(380);
  await animate(0, 1, { duration: 0.75, ease: [0.6, 0, 0.2, 1], onUpdate: place });
  old.remove();
  wiper.remove();
  fresh.style.clipPath = '';
}

let round = 0;
async function performOnce() {
  const mine = ++round;
  await wait(1700);
  for (const tile of $$('#app main > .signs .sign')) {
    if (mine !== round || document.body.dataset.screen !== 'ask' || !tile.isConnected) return;
    act(tile);
    await wait(650);
  }
}

let clearAlarm = null;
function onScreen(screen) {
  round++;
  const red = screen === 'emergency' || screen === 'card-red';
  if (red && !clearAlarm) clearAlarm = paintField(renewCanvas('alarm'), 'alarm', { still: calm });
  if (!red && clearAlarm) { clearAlarm(); clearAlarm = null; }
  if (calm) return;
  if (screen === 'emergency') {
    animate('#app .shout', { scale: [0.86, 1] }, pop);
    animate('#app .call', { scale: [0.92, 1] }, { ...pop, delay: 0.08 });
  }
  if (screen.startsWith('card')) {
    animate('.tag', { rotate: [-7, 0], y: [-70, 0] }, { type: 'spring', stiffness: 210, damping: 13 })
      .then(() => { const t = $('.tag'); if (t) t.style.transform = ''; });
  }
}

// A canvas can only be used once after its context is dropped, so swap in a new one.
function renewCanvas(id) {
  const old = document.getElementById(id);
  const next = old.cloneNode(false);
  delete next.dataset.on;
  old.replaceWith(next);
  return next;
}

function chatScene(box) {
  const items = [...box.children];
  items.forEach((el) => { el.style.opacity = 0; });
  let at = 0;
  inView(box, () => {
    items.forEach((el, i) => {
      at += i === 0 ? 0.1 : el.classList.contains('clock') ? 0.9 : i === items.length - 1 ? 1 : 0.75;
      const from = el.classList.contains('me') ? 40 : el.classList.contains('them') ? -40 : 0;
      animate(el, { opacity: [0, 1] }, { duration: 0.15, delay: at });
      animate(el, { x: [from, 0], scale: [0.7, 1] }, { ...pop, delay: at });
    });
  }, { amount: 0.35 });
}

function popIn(box, items, opts) {
  items.forEach((el) => { el.style.opacity = 0; });
  inView(box, () => {
    animate(items, { opacity: [0, 1] }, { duration: 0.12, delay: stagger(opts.gap) });
    animate(items, { scale: [opts.from, 1], y: [opts.y ?? 0, 0] }, { ...pop, delay: stagger(opts.gap) });
  }, { amount: 0.25 });
}

export function start() {
  fillArt();
  inView('#dawn', () => paintField($('#dawn'), 'dawn', { still: calm }), { margin: '200px' });
  document.addEventListener('screen', (e) => onScreen(e.detail));
  if (document.body.dataset.screen !== 'ask') onScreen(document.body.dataset.screen);
  if (calm) return;

  if (document.body.dataset.screen === 'ask') {
    // Tiles are tappable from the first frame. They only bounce, they never hide.
    animate('#app main > .signs .sign .char', { scale: [0.4, 1] }, { ...pop, delay: stagger(0.035) });
    wipeHeadline().then(performOnce);
  }
  chatScene($('[data-play="chat"]'));
  popIn($('[data-play="steps"]'), $$('.steps .scene > *'), { from: 0.7, gap: 0.18, y: 24 });
  popIn($('[data-play="hundred"]'), $$('.hundred i'), { from: 0, gap: 0.008 });
  $$('.cast').forEach((c) => popIn(c, $$('.actor .char', c), { from: 0.3, gap: 0.05 }));
}
