// Motion only. If any of this fails to load, the tool still works.
import { animate, stagger } from './vendor/motion.js?v=1228184509';
import { paintField } from './field.js?v=1228184509';

const root = document.documentElement;
const settle = [0.16, 1, 0.3, 1];
const COLOR = { ask: 'ask', emergency: 'red', 'card-red': 'red', watch: 'watch', 'card-watch': 'watch' };

let calm = false;
let recolor = () => {};

function onScreen(screen) {
  recolor(COLOR[screen]);
  if (calm) return;
  if (screen === 'emergency') {
    animate('.shout span', { y: ['0.35em', '0em'] }, { duration: 0.8, ease: settle, delay: stagger(0.07) });
    animate('#app .huge', { scale: [0.94, 1] }, { type: 'spring', stiffness: 260, damping: 18 });
  }
  if (screen.startsWith('card')) {
    const el = document.querySelector('#app .card');
    animate(el, { y: [innerHeight * 0.5, 0], rotate: [4, 0], scale: [0.92, 1] }, { type: 'spring', stiffness: 150, damping: 20 })
      .then(() => { el.style.transform = ''; });
  }
}

// Pupils follow the mouse, or a finger.
function eyesFollow() {
  let x = 0; let y = 0; let gx = 0; let gy = 0; let running = false;
  const step = () => {
    x += (gx - x) * 0.16; y += (gy - y) * 0.16;
    root.style.setProperty('--lx', x.toFixed(2));
    root.style.setProperty('--ly', y.toFixed(2));
    running = Math.abs(gx - x) + Math.abs(gy - y) > 0.03;
    if (running) requestAnimationFrame(step);
  };
  addEventListener('pointermove', (e) => {
    gx = (e.clientX / innerWidth - 0.5) * 6;
    gy = (e.clientY / innerHeight - 0.5) * 5;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
}

export function start({ calm: quiet }) {
  calm = quiet;
  const screen = document.body.dataset.screen;
  recolor = paintField(document.getElementById('field'), COLOR[screen], { still: calm });
  document.addEventListener('screen', (e) => onScreen(e.detail));
  if (calm) return;
  eyesFollow();
  // The characters pop in, but every button works from the first moment.
  if (screen === 'ask') {
    animate('.ask .art', { scale: [0.72, 1], rotate: [-9, 0] }, { type: 'spring', stiffness: 300, damping: 15, delay: stagger(0.028) });
  }
}
