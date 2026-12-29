// Ribbed glass: a band of color seen through flat vertical strips.
//
// One strip is painted once. Every rib is that same picture, sliding up and down
// on the graphics chip, so the page itself does no work while it moves. When you
// scroll, each rib follows at its own speed and the color ripples.

const STOPS = [
  [0, '#FDFDFD'], [0.1, '#FDFDFD'], [0.24, '#2F6BFF'], [0.315, '#0B1030'], [0.355, '#120A14'],
  [0.45, '#E2322B'], [0.62, '#FF8A2B'], [0.8, '#FFD3A1'], [1, '#FDFDFD'],
];

function paintStrip(w, band, slack, dpr) {
  const W = Math.ceil(w * dpr); const B = Math.ceil(band * dpr); const S = Math.ceil(slack * dpr);
  const ramp = Object.assign(document.createElement('canvas'), { width: 1, height: B });
  let c = ramp.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, B);
  STOPS.forEach(([at, color]) => g.addColorStop(at, color));
  c.fillStyle = g; c.fillRect(0, 0, 1, B);
  // Glass bends it: each pixel to the right sits a little lower than the last.
  const strip = Object.assign(document.createElement('canvas'), { width: W, height: B + S });
  c = strip.getContext('2d');
  c.fillStyle = '#FDFDFD'; c.fillRect(0, 0, W, B + S);
  for (let x = 0; x < W; x++) c.drawImage(ramp, x, S * (x / W) ** 1.7);
  return strip.toDataURL('image/png');
}

export function ribs(box, { still = false, rest = 0.5, tall = 0.85 } = {}) {
  let list = [];
  let size = '';
  let entered = still;
  let seen = false;

  function build() {
    const W = box.clientWidth; const H = box.clientHeight;
    if (!W || !H || size === `${W}`) return;
    size = `${W}`;
    const count = Math.max(7, Math.round(W / 104));
    const w = W / count;
    const band = H * tall; const slack = Math.max(H * 0.2, w * 1.3);
    const picture = paintStrip(w, band, slack, Math.min(devicePixelRatio || 1, 1.5));
    box.replaceChildren();
    list = Array.from({ length: count }, (_, i) => {
      const k = i / (count - 1);
      const rib = document.createElement('div');
      const color = document.createElement('div');
      rib.className = 'rib';
      Object.assign(rib.style, { left: `${i * w}px`, width: `${w + 0.5}px`, height: `${band + slack}px`, top: `${H * rest - slack * 0.5}px` });
      color.style.backgroundImage = `url(${picture})`;
      rib.append(color);
      box.append(rib);
      const mid = H * 0.075 * Math.sin(k * 3.4 + 0.5);
      const sway = H * 0.045;
      color.style.transform = `translate3d(0, ${mid}px, 0)`;
      const drift = still ? null : color.animate(
        { transform: [`translate3d(0, ${mid - sway}px, 0)`, `translate3d(0, ${mid + sway}px, 0)`] },
        { duration: 5200, delay: -k * 4600 - 5200, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' },
      );
      if (!seen) drift?.pause();
      return { rib, drift, k, y: 0, speed: 3 + 6 * k };
    });
    const glass = document.createElement('div');
    glass.className = 'glass';
    glass.style.backgroundSize = `${w}px 100%`;
    box.append(glass);
  }

  build();
  addEventListener('resize', build);
  if (still) return;

  let running = false;
  let last = 0;
  const step = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const goal = Math.max(-300, Math.min(300, -box.getBoundingClientRect().top * 0.2));
    let moving = false;
    for (const r of list) {
      r.y += (goal - r.y) * (1 - Math.exp(-dt * r.speed));
      if (Math.abs(goal - r.y) > 0.3) moving = true;
      r.rib.style.translate = `0 ${r.y.toFixed(1)}px`;
    }
    running = moving && seen;
    if (running) requestAnimationFrame(step);
  };
  addEventListener('scroll', () => {
    if (!seen || running) return;
    running = true; last = 0;
    requestAnimationFrame(step);
  }, { passive: true });

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    list.forEach(({ drift }) => (seen ? drift.play() : drift.pause()));
    if (seen && !entered) {
      entered = true;
      list.forEach(({ rib, k }) => rib.animate(
        { transform: ['translate3d(0, 75%, 0)', 'none'] },
        { duration: 1500, delay: k * 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
      ));
    }
  }).observe(box);
}
