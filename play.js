// The motion layer: opening, scroll scenes, and small touches.
// If this file fails to load, the tool still works exactly the same.
import { animate, inView, stagger, Lenis } from './vendor/motion.js?v=1228182825';
import { shape, drawShape } from './shapes.js?v=1228182825';
import { playFilm } from './film.js?v=1228182825';
import { ramp, out, inOut, lerp, span, clamp } from './ease.js?v=1228182825';
import { paintField } from './field.js?v=1228182825';

const root = document.documentElement;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const settle = [0.16, 1, 0.3, 1];
let calm = false;
let lenis = null;

// ---------- words that rise in one at a time ----------

function splitWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  return $$('.w > span', el);
}
function raise(words, delay = 0) {
  animate(words, { opacity: [0, 1], y: ['0.5em', '0em'], filter: ['blur(6px)', 'blur(0px)'] }, { duration: 0.95, ease: settle, delay: stagger(0.075, { startDelay: delay }) });
}

// ---------- the chat ----------

function chat(box) {
  const list = $('.chat-list', box);
  const view = $('.chat-view', box);
  const items = [...list.children];
  const face = $('.chat-face', box);
  const label = $('.chat-label', box);
  const count = $('.count', box);
  if (calm) return;
  box.classList.add('waiting');
  items.forEach((el) => { el.style.opacity = 0; });
  label.style.clipPath = 'inset(0 0 0 100%)';

  const scrollTo = (el) => {
    const over = Math.max(0, el.offsetTop + el.offsetHeight + 28 - view.clientHeight);
    list.style.transform = `translate3d(0, ${-over}px, 0)`;
  };
  scrollTo(items[0]);
  inView(box, () => { run(); }, { amount: 0.45 });

  async function run() {
    box.classList.remove('waiting');
    // The face rolls across and leaves the name behind it.
    const far = label.offsetWidth + 18;
    animate(0, 1, { duration: 1.1, ease: 'linear', onUpdate(t) {
      const x = lerp(far, 0, ramp(t, 11));
      face.style.transform = `translate3d(${x}px, 0, 0) rotate(${(x / far) * 140}deg)`;
      label.style.clipPath = `inset(-10% 0 -10% ${Math.max(0, x - 6)}px)`;
    } });
    await wait(0.45);
    for (const [i, el] of items.entries()) {
      scrollTo(el);
      const mine = el.classList.contains('me');
      if (el.classList.contains('gap')) {
        animate(el, { opacity: [0, 1] }, { duration: 0.3 });
        await animate(2, 10, { duration: 1.5, ease: [0.6, 0, 0.2, 1], onUpdate(v) { count.textContent = Math.round(v); } });
        await wait(0.35);
        continue;
      }
      animate(el, { opacity: [0, 1] }, { duration: 0.18 });
      animate(el, { scale: [0.6, 1], y: [34, 0] }, { type: 'spring', stiffness: 260, damping: 24 });
      el.style.transformOrigin = mine ? '100% 100%' : '0 100%';
      await wait([0.95, 0.95, 1.2, 1.0, 0, 1.45, 0][i] ?? 1);
    }
  }
}

// ---------- the phone ride: scroll is the play button ----------

function ride(section) {
  const stage = $('.ride-stage', section);
  const phone = $('.phone', section);
  const hit = $('.hit', section);
  const finger = $('.finger', section);
  const red = $('.ride-red', section);
  const mockRed = $('.mock-red', section);
  const card = $('.ride-card', section);
  const waves = $$('.waves i', section);
  const lines = $$('.line', section).map((el) => ({ el, words: splitWords(el) }));
  if (calm) { section.classList.add('calm'); return; }

  let goal = 0;
  let p = 0;
  let last = 0;
  let on = false;
  let geo;
  const measure = () => {
    const keep = phone.style.transform;
    phone.style.transform = '';
    const s = stage.getBoundingClientRect();
    const f = phone.getBoundingClientRect();
    const h = hit.getBoundingClientRect();
    phone.style.transform = keep;
    geo = {
      W: s.width, H: s.height, wide: s.width > 860,
      hx: h.x + h.width / 2 - f.x, hy: h.y + h.height / 2 - f.y,
      cx: f.x + f.width / 2 - s.x, cy: f.y + f.height / 2 - s.y, fw: f.width, fh: f.height,
    };
  };

  function lineAt({ el, words }, from, to) {
    const n = words.length;
    words.forEach((w, i) => {
      const a = out(span(p, from + i * 0.011, 0.075), 7);
      const b = inOut(span(p, to + (n - i) * 0.005, 0.03));
      w.style.opacity = a * (1 - b);
      w.style.transform = `translate3d(0, ${(1 - a) * 0.55 - b * 0.35}em, 0)`;
    });
    el.style.visibility = p > from - 0.01 && p < to + 0.09 ? 'visible' : 'hidden';
  }

  function draw(now) {
    const { W, H, wide, hx, hy, cx, cy, fw, fh } = geo;
    const rise = out(span(p, 0, 0.16), 6);
    const back = ramp(span(p, 0.6, 0.2), 9);
    const float = Math.sin(now / 1700) * 5;
    const scale = lerp(0.88, 1, rise) * lerp(1, 0.9, back) * (1 + p * 0.03);
    const tilt = lerp(9, 0, rise) + lerp(0, -5, back);
    const px = wide ? lerp(0, -W * 0.05, back) : 0;
    const py = (1 - rise) * H * 0.35 + float + lerp(0, wide ? 0 : H * 0.05, back);
    phone.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${scale}) rotate(${tilt}deg)`;

    // Finger comes in, presses, leaves
    const come = ramp(span(p, 0.12, 0.13), 8);
    const press = Math.sin(span(p, 0.235, 0.05) * Math.PI);
    const go = inOut(span(p, 0.3, 0.06));
    finger.style.opacity = come * (1 - go);
    finger.style.transform = `translate3d(${lerp(fw * 0.95, hx, come)}px, ${lerp(fh * 0.95, hy + 8, come)}px, 0) translate(-50%, -50%) scale(${1 - press * 0.25})`;
    hit.style.transform = `scale(${1 - press * 0.07})`;
    hit.style.background = `rgba(11, 11, 12, ${0.045 + come * 0.05})`;

    // Red grows out of the tap, first the phone, then the whole room
    const grow = ramp(span(p, 0.27, 0.17), 8);
    const room = ramp(span(p, 0.29, 0.19), 8);
    const calmDown = ramp(span(p, 0.63, 0.17), 8);
    mockRed.style.clipPath = `circle(${grow * 150}% at ${(hx / fw) * 100}% ${(hy / fh) * 100}%)`;
    const ox = cx + px - fw / 2 + hx;
    const oy = cy + py - fh / 2 + hy;
    const reach = Math.hypot(W, H) * 1.05;
    red.style.clipPath = `circle(${room * (1 - calmDown) * reach}px at ${ox}px ${oy}px)`;
    stage.classList.toggle('is-red', room * (1 - calmDown) > 0.42);

    waves.forEach((w, i) => { w.style.transform = `scaleY(${0.25 + 0.75 * Math.abs(Math.sin(now / 160 + i * 0.9)) * grow})`; });

    // The card leaves the phone and comes to you
    const lift = ramp(span(p, 0.62, 0.22), 8);
    const hold = span(p, 0.8, 0.2);
    const end = wide ? 1.12 : 1;
    card.style.opacity = clamp(lift * 50);
    card.style.transform = `translate3d(${px * (1 - lift) + (wide ? lift * W * 0.02 : 0)}px, ${lerp(fh * 0.16, wide ? 0 : -H * 0.005, lift) + float * 0.6}px, 0) scale(${lerp(0.62, end + hold * 0.03, lift)}) rotate(${Math.sin(lift * Math.PI) * -7 + (1 - hold) * lift * 1.5}deg)`;

    lineAt(lines[0], 0.03, 0.29);
    lineAt(lines[1], 0.36, 0.6);
    lineAt(lines[2], 0.7, 2);
  }

  const read = () => {
    const r = section.getBoundingClientRect();
    goal = clamp((innerHeight * 0.35 - r.top) / (r.height - innerHeight * 0.65));
  };
  const loop = (now) => {
    if (!on) return;
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    read();
    p += (goal - p) * (1 - Math.exp(-dt * 7.5));
    draw(now);
    requestAnimationFrame(loop);
  };
  measure();
  addEventListener('resize', () => { measure(); });
  read(); p = goal; draw(0);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = 0; measure(); requestAnimationFrame(loop); }
    if (!e.isIntersecting) on = false;
  }, { rootMargin: '10% 0px' }).observe(section);
}

// ---------- one hundred kids ----------

function crowd(canvas) {
  const ctx = canvas.getContext('2d');
  const picks = new Set();
  let seed = 7;
  while (picks.size < 22) { seed = (seed * 16807) % 2147483647; picks.add(seed % 100); }
  let t = calm ? 9 : 0;
  let last = 0;
  let on = false;
  let size;
  const fit = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = size * dpr; canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const mix = (k) => { const a = [204, 205, 200]; const b = [211, 18, 46]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
  const draw = () => {
    ctx.clearRect(0, 0, size, size * 1.1);
    const cell = size / 10;
    for (let i = 0; i < 100; i++) {
      const cx = i % 10; const cy = Math.floor(i / 10);
      const far = Math.hypot(cx - 0, 9 - cy) / 12.7;
      const inn = out(span(t, far * 0.7, 0.9), 8);
      if (inn <= 0.01) continue;
      const picked = picks.has(i);
      const turn = picked ? ramp(span(t, 1.5 + ((i * 37) % 22) * 0.045, 0.7), 8) : 0;
      const hop = picked ? Math.sin(span(t, 1.5 + ((i * 37) % 22) * 0.045, 0.7) * Math.PI) : 0;
      const idle = Math.sin(t * 1.3 + i * 0.8);
      drawShape(ctx, 'mascot', {
        x: (cx + 0.5) * cell, y: (cy + 0.65) * cell + (1 - inn) * 26 - hop * cell * 0.32 + (picked ? idle * 1.2 : 0),
        size: cell * 0.74 * lerp(0.3, 1, inn) * (1 + turn * 0.08), rot: picked ? idle * 0.05 * turn : 0,
        color: mix(turn), look: picked ? 0 : Math.sin(t * 0.5 + i) * 3, lookY: picked ? -turn * 3 : 2,
        blink: Math.abs(((t + i * 0.37) % 4.2) - 0.07) < 0.07 ? 0.1 : 1,
      });
    }
  };
  const loop = (now) => {
    if (!on) return;
    t += Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    draw();
    requestAnimationFrame(loop);
  };
  fit();
  addEventListener('resize', () => { fit(); draw(); });
  if (calm) { draw(); return; }
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio > 0.3 && !on) { on = true; last = 0; requestAnimationFrame(loop); }
    if (!e.isIntersecting) on = false;
  }, { threshold: [0, 0.3] }).observe(canvas);
}

// ---------- the red screen ----------

let clearAlarm = null;
function onScreen(screen) {
  const redNow = screen === 'emergency' || screen === 'card-red';
  if (redNow && !clearAlarm) {
    const old = $('#alarm');
    const next = old.cloneNode(false);
    delete next.dataset.on;
    old.replaceWith(next);
    clearAlarm = paintField(next, 'alarm', { still: calm });
  }
  if (!redNow && clearAlarm) { clearAlarm(); clearAlarm = null; }
  lenis?.resize();
  if (calm) return;
  if (screen === 'emergency') {
    animate('.shout span', { y: ['0.35em', '0em'] }, { duration: 0.8, ease: settle, delay: stagger(0.07) });
    animate('#app .huge', { scale: [0.94, 1] }, { type: 'spring', stiffness: 260, damping: 18 });
  }
  if (screen.startsWith('card')) {
    const el = $('#app .card');
    animate(el, { y: [innerHeight * 0.5, 0], rotate: [4, 0], scale: [0.92, 1] }, { type: 'spring', stiffness: 150, damping: 20 })
      .then(() => { el.style.transform = ''; });
  }
}

// ---------- small touches ----------

function eyesFollow() {
  let x = 0; let y = 0; let gx = 0; let gy = 0; let running = false;
  const step = () => {
    x += (gx - x) * 0.14; y += (gy - y) * 0.14;
    root.style.setProperty('--lx', x.toFixed(2));
    root.style.setProperty('--ly', y.toFixed(2));
    running = Math.abs(gx - x) + Math.abs(gy - y) > 0.03;
    if (running) requestAnimationFrame(step);
  };
  addEventListener('pointermove', (e) => {
    gx = (e.clientX / innerWidth - 0.5) * 9;
    gy = (e.clientY / innerHeight - 0.5) * 7;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
}

function toTop() {
  if (lenis) lenis.scrollTo(0, { duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
}

export async function start({ film, calm: quiet }) {
  calm = quiet;
  $$('[data-shape]').forEach((el) => { el.innerHTML = shape(el.dataset.shape); });
  document.addEventListener('screen', (e) => onScreen(e.detail));
  document.addEventListener('go-top', toTop);
  if (document.body.dataset.screen !== 'ask') onScreen(document.body.dataset.screen);

  if (!calm && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: true });
    const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    eyesFollow();
  }

  chat($('[data-chat]'));
  ride($('[data-ride]'));
  crowd($('[data-crowd]'));
  inView('#dawn', () => paintField($('#dawn'), 'dawn', { still: calm }), { margin: '200px' });
  if (calm) { root.classList.remove('filming'); return; }

  const pitch = $('.pitch');
  const pitchWords = splitWords($('.big', pitch));
  $$('.story [data-words]').forEach((el) => {
    const words = splitWords(el);
    words.forEach((w) => { w.style.opacity = 0; });
    inView(el, () => { raise(words); }, { amount: 0.6 });
  });
  $$('.aside, .last-how, .last .pill, .last-face').forEach((el) => {
    el.style.opacity = 0;
    inView(el, () => { animate(el, { opacity: [0, 1], y: [18, 0] }, { duration: 1, ease: settle, delay: 0.25 }); }, { amount: 0.4 });
  });
  $$('[data-pop]').forEach((box) => {
    const items = [...box.children];
    items.forEach((el) => { el.style.opacity = 0; });
    inView(box, () => {
      animate(items, { opacity: [0, 1] }, { duration: 0.25, delay: stagger(0.1) });
      animate(items, { y: [70, 0], scale: [0.94, 1] }, { type: 'spring', stiffness: 170, damping: 22, delay: stagger(0.1) });
    }, { amount: 0.3 });
  });

  if (!film) return;
  pitchWords.forEach((w) => { w.style.opacity = 0; });
  const rest = $$('.pitch-more, .pitch-links');
  rest.forEach((el) => { el.style.opacity = 0; });
  await Promise.race([document.fonts.ready, wait(0.7)]);
  lenis?.stop();
  const show = playFilm({
    onReveal() {
      $('.skip')?.remove();
      raise(pitchWords, 0.1);
      animate(rest, { opacity: [0, 1], y: [16, 0] }, { duration: 1, ease: settle, delay: stagger(0.12, { startDelay: 0.55 }) });
    },
    onDone() { lenis?.start(); $('.skip')?.remove(); },
  });
  const skip = document.createElement('button');
  skip.className = 'skip';
  skip.textContent = 'Need help now? Skip this';
  skip.addEventListener('click', () => show.finish());
  document.body.append(skip);
  window.film = show;
  // Any touch, key or scroll fast-forwards. Someone in a hurry never waits.
  const hurry = () => show.hurry();
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(ev, hurry, { once: true, passive: true });
}
