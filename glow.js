// A still, grainy green glow. Painted once, then it's just a picture, so it
// costs nothing while you scroll. Every color is light enough for black text.
const STOPS = [[0, [253, 253, 253]], [0.2, [226, 252, 214]], [0.45, [126, 231, 135]], [0.68, [52, 199, 123]], [0.86, [160, 240, 170]], [1, [253, 253, 253]]];

const mix = (a, b, t) => a + (b - a) * t;

export function glow(canvas) {
  const paint = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    if (!w || !h || canvas.dataset.for === `${w}x${h}`) return;
    canvas.dataset.for = `${w}x${h}`;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const px = new Uint32Array(img.data.buffer);
    // Colors are looked up from a table, and the noise is a fast random walk.
    const table = new Uint32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const g = i / 1023;
      let k = 1;
      while (k < STOPS.length - 1 && g > STOPS[k][0]) k++;
      const [g0, c0] = STOPS[k - 1]; const [g1, c1] = STOPS[k];
      const t = Math.min(1, Math.max(0, (g - g0) / (g1 - g0)));
      const s = t * t * (3 - 2 * t);
      table[i] = (255 << 24) | (mix(c0[2], c1[2], s) << 16) | (mix(c0[1], c1[1], s) << 8) | mix(c0[0], c1[0], s);
    }
    let seed = 1234567;
    for (let y = 0; y < h; y++) {
      const v = y / h;
      // Grain fades out at the very top and bottom, so the edges meet the white page.
      const edge = Math.min(1, v * 9, (1 - v) * 9);
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const wave = 0.075 * Math.sin(u * 2.6 + 0.4) + 0.03 * Math.sin(u * 5.2 + v * 6);
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        const noise = ((seed >>> 0) / 4294967296 - 0.5) * 0.17;
        const g = v + (wave + noise) * edge;
        px[y * w + x] = table[Math.min(1023, Math.max(0, (g * 1023) | 0))];
      }
    }
    ctx.putImageData(img, 0, 0);
  };
  paint();
  addEventListener('resize', paint);
}
