// One set of shapes, used twice: as SVG in the page and drawn on canvas in the
// opening, so a character can fly across the screen and land in its row.
// Each one is the shape of what it means: lungs, a pinched throat, swollen lips.

export const SHAPES = {
  mascot: { color: '#0B0B0C', eyes: [47, 38, 11, 5.6], d: 'M25 9h50a18 18 0 0 1 18 18v29a18 18 0 0 1-18 18H49L30 91c-3 2.700-7 .6-7-3.400V74A18 18 0 0 1 7 56V27A18 18 0 0 1 25 9z' },
  breathing: { color: '#13A594', eyes: [50, 57, 13, 5.4], d: 'M50 9c-5 0-7.500 4-8 12-.4 6-2 9-6 9C22 30 9 48 7 68c-1.500 15 4 23 14 23 14 0 25-6 29-15 4 9 15 15 29 15 10 0 15.500-8 14-23-2-20-15-38-29-38-4 0-5.600-3-6-9-.5-8-3-12-8-12z' },
  throat: { color: '#E8479B', eyes: [50, 24, 11, 5.4], d: 'M23 8h54c9 0 12 8 7 15L65 43c-4 5-4 9 0 14l19 20c5 7 2 15-7 15H23c-9 0-12-8-7-15l19-20c4-5 4-9 0-14L16 23C11 16 14 8 23 8z' },
  swelling: { color: '#F0553D', eyes: [50, 45, 12, 5.4], d: 'M5 53C15 34 30 21 40 24c4 1.200 7 4 10 4s6-2.800 10-4c10-3 25 10 35 29-9 21-26 32-45 32S14 74 5 53z' },
  faint: { color: '#8097BE', eyes: [58, 47, 12, 5.4], sleepy: true, d: 'M26.800 82.300a24 24 0 0 1-13.600-46L62.300 21.400a24 24 0 0 1 24.900 41.100z' },
  'hives-many': { color: '#7D5CF6', eyes: [50, 47, 13, 5.4], spots: [[24, 26, 9], [71, 21, 5.5], [85, 40, 4], [20, 70, 5], [36, 84, 4], [73, 74, 11]], spot: '#FF9DB6', d: 'M35 8h30a27 27 0 0 1 27 27v30a27 27 0 0 1-27 27H35A27 27 0 0 1 8 65V35A27 27 0 0 1 35 8z' },
  vomiting: { color: '#45B163', eyes: [58, 40, 12, 5.4], d: 'M44 10c24-6 47 11 47 38 0 27-20 44-43 43-20-1-38-9-39-23-1-13 13-15 19-22 8-9-2-32 16-36z' },
  doom: { color: '#3F4CC9', eyes: [50, 50, 12, 6.2], d: 'M50 6c4 0 6 13 11 15 5 2.500 15-6 18-3s-5 13-3 18 18 7 18 11-15 6-17 11 7 16 4 19-14-5-19-3-8 17-12 17-6-15-11-17-16 6-19 3 5-14 3-19S6 51 6 47s15-6 17-11-7-15-4-18 13 5.500 18 3S46 6 50 6z' },
  'mouth-itch': { color: '#F58B2C', eyes: [50, 47, 12, 5.4], d: 'M8 53c10-17 24-28 33-25 4 1.200 6 3.500 9 3.500s5-2.300 9-3.500c9-3 23 8 33 25-8 18-24 28-42 28S16 71 8 53z' },
  'hives-few': { color: '#A48BFA', eyes: [48, 45, 13, 5.4], spots: [[72, 64, 8], [33, 76, 5]], spot: '#FFB3C7', d: 'M50 9a41 41 0 1 1 0 82 41 41 0 0 1 0-82z' },
  nausea: { color: '#9CBB33', eyes: [52, 43, 12, 5.4], d: 'M34 17c22-12 54 2 57 31 2 26-19 42-43 39C24 84 8 71 9 52c.6-15 11-27 25-35z' },
  nose: { color: '#2F9DDE', eyes: [50, 60, 12, 5.4], d: 'M50 7c5 0 8 5 13 14 9 16 24 27 24 43 0 17-16 28-37 28S13 81 13 64c0-16 15-27 24-43 5-9 8-14 13-14z' },
};

const sleepyLid = (x, y, r, color) => `<rect x="${x - r - 1}" y="${y - r - 1}" width="${2 * r + 2}" height="${r + 1.500}" fill="${color}"/>`;

export function shape(id, cls = '') {
  const s = SHAPES[id];
  const [x, y, gap, r] = s.eyes;
  const eyes = [x - gap, x + gap].map((ex) => `<circle cx="${ex}" cy="${y}" r="${r}" fill="#fff"/>${s.sleepy ? sleepyLid(ex, y, r, s.color) : ''}`).join('');
  const spots = (s.spots || []).map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="${s.spot}"/>`).join('');
  return `<svg class="shape shape-${id} ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="body"><path class="skin" d="${s.d}" fill="${s.color}"/>${spots}<g class="look"><g class="blink">${eyes}</g></g></g></svg>`;
}

const paths = {};
/** Draws one character centered at x, y. Everything is plain fills, so it is cheap. */
export function drawShape(ctx, id, { x, y, size, rot = 0, look = 0, lookY = 0, blink = 1, color }) {
  const s = SHAPES[id];
  const k = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.translate(-50, -50);
  ctx.fillStyle = color || s.color;
  ctx.fill(paths[id] ??= new Path2D(s.d));
  if (s.spots) {
    ctx.fillStyle = s.spot;
    for (const [a, b, c] of s.spots) { ctx.beginPath(); ctx.arc(a, b, c, 0, 7); ctx.fill(); }
  }
  const [ex, ey, gap, r] = s.eyes;
  ctx.fillStyle = '#fff';
  for (const side of [-gap, gap]) {
    ctx.beginPath();
    if (s.sleepy) ctx.arc(ex + side + look, ey + lookY, r, 0.1, Math.PI - 0.1);
    else ctx.ellipse(ex + side + look, ey + lookY, r, Math.max(0.6, r * blink), 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
