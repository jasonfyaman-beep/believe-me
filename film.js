// The opening. About five seconds, then the same characters land in the real tool.
//
// Everything is a pure function of time, so each frame can be drawn several
// times across the moment the shutter is "open". That is what gives fast
// moves real motion blur instead of a stutter.
import { drawShape } from './shapes.js?v=1228182825';
import { ramp, out, inOut, lerp, span, clamp } from './ease.js?v=1228182825';

const END = 5.3;
const SAMPLES = 10;
const SHUTTER = 0.9 / 60;

// Where each character floats around the words, as a share of the screen.
const WIDE = {
  breathing: [-0.30, -0.27, 0.074, -0.05], throat: [-0.075, -0.31, 0.066, 0.12], swelling: [0.21, -0.29, 0.078, -0.08],
  faint: [-0.33, 0.21, 0.074, 0.03], 'hives-many': [-0.12, 0.27, 0.064, 0.16], vomiting: [0.115, 0.255, 0.07, -0.06], doom: [0.32, 0.17, 0.076, 0.1],
};
const TALL = {
  breathing: [-0.27, -0.29, 0.18, -0.05], throat: [0.06, -0.235, 0.155, 0.12], swelling: [0.3, -0.33, 0.185, -0.08],
  faint: [-0.31, 0.15, 0.18, 0.03], 'hives-many': [-0.02, 0.21, 0.15, 0.16], vomiting: [0.31, 0.125, 0.165, -0.06], doom: [0.22, 0.31, 0.175, 0.1],
};
const ORDER = Object.keys(WIDE);

export function playFilm({ onReveal, onDone }) {
  const root = document.documentElement;
  const box = document.createElement('div');
  box.className = 'film';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `
    <p class="film-line film-a">You're overreacting.</p>
    <p class="film-line film-b">Believe Me</p>
    <p class="film-line film-c"><span>It's an</span> <span>allergic</span> <span>reaction.</span></p>
    <canvas></canvas>`;
  document.body.append(box);
  const [a, b, c] = box.querySelectorAll('.film-line');
  const words = [...c.children];
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const win = document.querySelector('.window');
  const slotEls = Object.fromEntries([...document.querySelectorAll('#app [data-slot]')].map((el) => [el.dataset.slot, el]));

  for (const id of [...ORDER, 'mascot']) slotEls[id]?.classList.add('flying');

  let W; let H; let dpr; let m;
  const measure = () => {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const slots = {};
    for (const [id, el] of Object.entries(slotEls)) {
      const r = el.getBoundingClientRect();
      slots[id] = { x: r.x + r.width / 2, y: r.y + r.height / 2, size: r.width };
    }
    const wide = W > 760;
    m = {
      slots, wide, places: wide ? WIDE : TALL,
      a: a.offsetWidth, b: b.offsetWidth, c: c.offsetWidth,
      w0: words[0].offsetLeft + words[0].offsetWidth / 2,
      ball: Math.max(44, a.offsetHeight * 1.12),
      zoom: wide ? 3.1 : 2.5,
    };
  };
  measure();
  addEventListener('resize', measure);

  const camera = (T) => lerp(m.zoom, 1, ramp(span(T, 2.05, 1.5), 9)) * (1 - 0.035 * span(T, 3.2, 1.2));

  // The mascot rolls across and swaps one sentence for the other.
  const wipeX = (T) => {
    const far = m.a / 2 + m.ball * 1.05;
    const near = m.b / 2 + m.ball * 1.15;
    return lerp(-far, near, ramp(span(T, 0.05, 1.75), 12));
  };
  function mascot(T) {
    const land = ramp(span(T, 3.62, 1.15), 12);
    if (T < 3.4) {
      const leave = ramp(span(T, 1.62, 0.8), 12);
      const x = W / 2 + wipeX(T) + leave * W * 0.75;
      return { x, y: H / 2, size: m.ball, rot: Math.sin(ramp(span(T, 0.05, 1.75), 12) * Math.PI) * 0.16, look: lerp(5, -5, inOut(span(T, 1.05, 0.5))), blink: blink(T, 0.55) };
    }
    const s = m.slots.mascot;
    return { x: lerp(-m.ball * 1.8, s.x, land), y: lerp(s.y + H * 0.2, s.y, land), size: lerp(m.ball * 1.6, s.size, land), rot: (1 - land) * -0.5, look: 4 * (1 - land), blink: 1 };
  }
  const blink = (T, at) => 1 - Math.max(0, 1 - Math.abs(T - at) / 0.07);

  function actor(id, i, T) {
    const [px, py, ps, tilt] = m.places[id];
    const cam = camera(T);
    const unit = m.wide ? Math.min(W, H * 1.75) : W;
    const drift = T * 0.9 + i * 1.7;
    const x0 = W / 2 + px * unit * cam + Math.sin(drift) * 5;
    const y0 = H / 2 + py * (m.wide ? unit / 1.72 : H) * cam + Math.cos(drift * 0.9) * 5;
    const at = 3.55 + i * 0.035;
    const fx = ramp(span(T, at, 1.2), 12);
    const fy = ramp(span(T, at + 0.05, 1.2), 12);
    const s = m.slots[id];
    return {
      x: lerp(x0, s.x, fx), y: lerp(y0, s.y, fy),
      size: lerp(ps * unit * cam, s.size, fx),
      rot: lerp(tilt + Math.sin(drift * 0.8) * 0.06, 0, fx),
      look: lerp(Math.sign(-px) * 4, 0, fx), lookY: lerp(Math.sign(-py) * 3, 0, fx),
      blink: blink(T, 3.05 + (i % 3) * 0.12),
    };
  }

  const pad = document.createElement('canvas');
  const pen = pad.getContext('2d');

  // Draws a character once, then stamps it several times across one frame and averages the result.
  function blurred(id, at, T) {
    const from = at(T - SHUTTER / 2);
    const to = at(T + SHUTTER / 2);
    const mid = at(T);
    if (mid.x < -mid.size || mid.x > W + mid.size || mid.y < -mid.size || mid.y > H + mid.size) return;
    const travel = Math.hypot(to.x - from.x, to.y - from.y);
    if (travel < 1.2) { drawShape(ctx, id, mid); return; }
    const room = Math.ceil(mid.size * 1.5);
    pad.width = room * dpr; pad.height = room * dpr;
    pen.scale(dpr, dpr);
    drawShape(pen, id, { ...mid, x: room / 2, y: room / 2, rot: 0 });
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 / SAMPLES;
    for (let k = 0; k < SAMPLES; k++) {
      const s = at(T + SHUTTER * ((k + 0.5) / SAMPLES - 0.5));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      const z = s.size / mid.size;
      ctx.drawImage(pad, -room / 2 * z, -room / 2 * z, room * z, room * z);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  const put = (el, x, y, scale, opacity, blur = 0) => {
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
    el.style.opacity = opacity;
    el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : '';
  };

  let revealed = false;
  function draw(T) {
    // Line one, wiped away
    const x = wipeX(T);
    const leave = ramp(span(T, 1.62, 0.8), 12);
    const speed = Math.abs(ramp(span(T + 0.008, 1.62, 0.8), 12) - ramp(span(T - 0.008, 1.62, 0.8), 12)) * W;
    put(a, 0, 0, 1, T < 1.7 ? 1 : 0);
    a.style.clipPath = `inset(-20% -5% -20% ${clamp(x + m.a / 2, 0, m.a)}px)`;
    put(b, -leave * W * 0.45, 0, 1, 1 - span(T, 1.98, 0.12), speed * 0.12);
    b.style.clipPath = `inset(-20% ${clamp(m.b / 2 - x, 0, m.b)}px -20% -5%)`;

    // Line two, close up first, then the camera pulls back
    const cam = camera(T);
    const pull = ramp(span(T, 2.05, 1.5), 9);
    const enter = out(span(T, 2.02, 0.6), 8);
    const shift = lerp(m.c / 2 - m.w0, 0, pull) * cam + (1 - enter) * W * 0.32;
    put(c, shift, 0, cam, 1, (1 - enter) * 14);
    words.forEach((w, k) => {
      const inn = out(span(T, 2.03 + k * 0.42, 0.55), 8);
      const gone = span(T, 3.62 + (2 - k) * 0.055, 0.05);
      w.style.opacity = Math.min(1, inn * 1.4) * (1 - gone);
      w.style.transform = `translate3d(0, ${(k ? 1 - inn : 0) * 0.45}em, 0)`;
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (T > 2.05) ORDER.forEach((id, i) => blurred(id, (t) => actor(id, i, t), T));
    blurred('mascot', mascot, T);

    // The app opens around them, top to bottom
    const open = ramp(span(T, 3.68, 1.25), 11);
    box.style.setProperty('--open', open);
    root.style.setProperty('--open', open);
    if (win) win.style.transform = m.wide ? `translate3d(${(1 - open) * 90}px, 0, 0)` : '';
    if (!revealed && T > 4.15) { revealed = true; onReveal(); }
  }

  // The signs work as soon as they have landed. A tap that began before that
  // can't press one by accident, or it could set off a false alarm.
  let live = false;
  let early = false;
  const down = () => { early = !live; };
  const guard = (e) => {
    if (early && !e.target.closest?.('.skip, .call')) { e.preventDefault(); e.stopPropagation(); }
    early = false;
  };
  const goLive = () => { live = true; root.classList.add('live'); };
  addEventListener('pointerdown', down, true);
  addEventListener('click', guard, true);

  let T = 0;
  let last = 0;
  let rate = 1;
  let alive = true;
  const finish = () => {
    if (!alive) return;
    alive = false;
    removeEventListener('resize', measure);
    if (!revealed) onReveal();
    if (win) win.style.transform = '';
    goLive();
    root.classList.remove('filming', 'live');
    box.remove();
    setTimeout(() => { removeEventListener('pointerdown', down, true); removeEventListener('click', guard, true); }, 1500);
    document.querySelectorAll('.flying').forEach((el) => el.classList.remove('flying'));
    onDone();
  };
  const loop = (now) => {
    if (!alive) return;
    // If the phone hiccups, slow down instead of skipping ahead.
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
    last = now;
    T += dt * rate;
    draw(Math.min(T, END));
    if (!live && T > 4.6) goLive();
    if (T >= END) finish(); else requestAnimationFrame(loop);
  };
  draw(0);
  requestAnimationFrame(loop);

  return {
    hurry() { rate = 5; },
    finish,
    seek(t) { rate = 0; T = t; draw(t); },
  };
}
