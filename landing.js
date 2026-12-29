// The opening: the signs shoot up from below and land in their spots.
//
// All of it is drawn on one see-through layer, from small pictures made ahead of
// time, so the phone only has one thing to move. Each character is drawn several
// times per frame along its path, like a camera with its shutter open. That is
// what makes it look smooth at any frame rate. The real buttons are already
// underneath and work from the very first moment.
const SHUTTER = 15; // milliseconds
const TIME = 620;

// A fast launch with a long, soft landing that goes a hair past and settles.
const land = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.exp(-7.2 * x) * Math.cos(5.4 * x) * (1 - x * x * x);
};

export async function landing(arts, done) {
  let over = false;
  const finish = () => { if (over) return; over = true; layer?.remove(); arts.forEach((a) => { a.style.visibility = ''; }); removeEventListener('scroll', finish); removeEventListener('resize', finish); done?.(); };
  let layer;
  try {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const items = await Promise.all(arts.map(async (art, i) => {
      const r = art.getBoundingClientRect();
      const svg = art.querySelector('svg').outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('viewBox="0 0 100 100"', `viewBox="-15 -15 130 130" width="${r.width * 1.3 * dpr}" height="${r.height * 1.3 * dpr}"`);
      const img = new Image();
      img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      await img.decode();
      const pic = document.createElement('canvas');
      pic.width = Math.ceil(r.width * 1.3 * dpr); pic.height = Math.ceil(r.height * 1.3 * dpr);
      pic.getContext('2d').drawImage(img, 0, 0, pic.width, pic.height);
      return { art, pic, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * 1.3, h: r.height * 1.3, wait: i * 26, turn: (i % 2 ? 1 : -1) * (0.5 + (i % 3) * 0.2) };
    }));
    if (over) return;
    layer = document.createElement('canvas');
    layer.className = 'landing';
    layer.width = innerWidth * dpr; layer.height = innerHeight * dpr;
    const ctx = layer.getContext('2d');
    document.body.append(layer);
    const mid = innerWidth / 2;
    const from = innerHeight + 90;
    const at = (it, ms) => {
      const k = land((ms - it.wait) / TIME);
      return { x: mid + (it.x - mid) * (0.25 + 0.75 * k), y: from + (it.y - from) * k, r: it.turn * (1 - k), s: 0.7 + 0.3 * k };
    };
    const stamp = (it, p, a) => {
      const c = Math.cos(p.r) * p.s * dpr; const n = Math.sin(p.r) * p.s * dpr;
      ctx.setTransform(c, n, -n, c, p.x * dpr, p.y * dpr);
      ctx.globalAlpha = a;
      ctx.drawImage(it.pic, -it.w / 2, -it.h / 2, it.w, it.h);
    };
    items.forEach(({ art }) => { art.style.visibility = 'hidden'; });
    addEventListener('scroll', finish, { passive: true });
    addEventListener('resize', finish);
    let start = 0; let slow = 0; let last = 0;
    const end = TIME + items.at(-1).wait;
    const frame = (now) => {
      if (over) return;
      start ||= now;
      // A phone that can't keep up skips straight to the end.
      if (last && now - last > 45 && ++slow > 2) { finish(); return; }
      last = now;
      const ms = now - start;
      if (ms >= end) { finish(); return; }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, layer.width, layer.height);
      for (const it of items) {
        const a = at(it, ms - SHUTTER / 2); const b = at(it, ms + SHUTTER / 2);
        const far = Math.hypot(a.x - b.x, a.y - b.y);
        if (far < 1.5) { stamp(it, at(it, ms), 1); continue; }
        const n = Math.min(14, 3 + Math.ceil(far / 4));
        for (let k = 0; k < n; k++) stamp(it, at(it, ms + SHUTTER * ((k + 0.5) / n - 0.5)), 1 / (1 + (n - 1) * Math.min(1, far / (it.h * 0.9))));
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } catch { finish(); }
}
