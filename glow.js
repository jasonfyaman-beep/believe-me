// The grainy color behind "Get ready": cream, a band of blue, black and red, then
// orange. Painted once, then it's just a picture, so it costs nothing while you
// scroll. The dark band always falls in the empty gap between step 1 and step 2,
// so words only ever sit on colors that are light enough to read.
const PAGE = [253, 253, 253]; const CREAM = [255, 240, 220]; const BLUE = [31, 75, 255]; const INK = [7, 8, 15];
const RED = [232, 56, 44]; const ORANGE = [255, 143, 43]; const PALE = [255, 196, 128];
const mix = (a, b, t) => a + (b - a) * t;

export function glow(canvas) {
  const steps = [...canvas.parentElement.querySelectorAll('.prep > li')];
  const paint = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    if (!w || !h || steps.length < 3 || canvas.dataset.for === `${w}x${h}`) return;
    canvas.dataset.for = `${w}x${h}`;
    canvas.width = w; canvas.height = h;
    const top = canvas.getBoundingClientRect().top;
    const box = (el) => { const r = el.getBoundingClientRect(); return [r.top - top, r.bottom - top]; };
    const a = Math.max(box(steps[0])[1], box(canvas.parentElement.querySelector('.big'))[1]); const [b, c] = box(steps[1]); const d = box(steps[2])[1];
    const gap = b - a; const lean = Math.min(44, gap * 0.2);
    const from = a + lean + 8; const to = b - lean;
    const at = (k) => mix(from, to, k);
    const stops = [[0, PAGE], [Math.min(150, a * 0.4), CREAM], [from, CREAM], [at(0.26), BLUE], [at(0.42), BLUE], [at(0.62), INK], [at(0.7), INK], [at(0.98), RED], [to + 70, ORANGE], [mix(b, c, 0.55), ORANGE], [c, PALE], [mix(c, d, 0.8), CREAM], [h, PAGE]];

    // One color per pixel row, looked up from a table. The noise is a fast random walk.
    const table = new Uint32Array(h + 1);
    for (let y = 0, k = 1; y <= h; y++) {
      while (k < stops.length - 1 && y > stops[k][0]) k++;
      const [y0, c0] = stops[k - 1]; const [y1, c1] = stops[k];
      const t = Math.min(1, Math.max(0, (y - y0) / Math.max(1, y1 - y0))); const s = t * t * (3 - 2 * t);
      table[y] = (255 << 24) | (mix(c0[2], c1[2], s) << 16) | (mix(c0[1], c1[1], s) << 8) | mix(c0[0], c1[0], s);
    }
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const px = new Uint32Array(img.data.buffer);
    let seed = 1234567;
    for (let y = 0; y < h; y++) {
      const edge = Math.min(1, y / 90, (h - y) / 90);
      const near = Math.max(0, 1 - Math.abs(y - (from + to) / 2) / (gap * 1.2)); // the band leans, the rest stays level
      for (let x = 0; x < w; x++) {
        const u = x / w;
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        const noise = ((seed >>> 0) / 4294967296 - 0.5) * 62;
        const v = y + (Math.sin((u - 0.5) * 2.6) * lean * near + noise) * edge;
        px[y * w + x] = table[Math.min(h, Math.max(0, v | 0))];
      }
    }
    ctx.putImageData(img, 0, 0);
  };
  paint();
  document.fonts?.ready.then(() => { delete canvas.dataset.for; paint(); });
  addEventListener('resize', paint);
}
