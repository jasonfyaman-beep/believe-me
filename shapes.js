// The symptom characters. Each one is the shape of what it means: lungs, a pinched
// throat, swollen lips. Flat color, two eyes, and a few small marks that say what's wrong.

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


const DARK = 'rgb(0 0 0 / 0.26)';
const LIGHT = 'rgb(255 255 255 / 0.55)';
const line = (d, w = 3.6, color = DARK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// The small marks. Same flat style, one shade darker or lighter than the body.
const MARKS = {
  breathing: line('M50 15v25M50 40c-3 5-8 6-15 8M50 40c3 5 8 6 15 8M25 60c-5 4-7 9-7 15M75 60c5 4 7 9 7 15') + '<ellipse cx="50" cy="70" rx="3.600" ry="4.600" fill="rgb(0 0 0 / 0.42)"/>',
  throat: line('M37 45.500h26M35.500 53h29') + line('M23 41l8 8.500-8 8.500M77 41l-8 8.500 8 8.500', 4.600, '#E8479B') + line('M44 37c3-3 9-3 12 0', 3.200),
  swelling: line('M15 55c13 5 23-1 35 1.500 12-2.500 22 3.500 35-1.500', 3.800) + line('M27 40c4-5 8-6.500 12-6', 4, LIGHT) + line('M35 71c9 3.500 21 3.500 30 0', 3.400),
  faint: line('M50 63.500c3-3.500 6-3 8.500-.5s5.500 2.500 8-1', 3.400) + line('M22 47c1-4 3-6.500 7-8', 4, LIGHT),
  'hives-many': line('M44 63c3.500-4 8.500-4 12 0', 3.600),
  vomiting: '<path d="M49 54h18c1 8-3 11-9 11s-10-3-9-11z" fill="rgb(0 0 0 / 0.42)"/><path d="M53 59h10l1.500 17c0 4-3 5.500-5.500 4-2 3.500-7.500 2-7.500-2.500z" fill="#D8F0A0"/>',
  doom: line('M38 38l8-3.500M62 38l-8-3.500', 3.600, LIGHT) + line('M41 65l4.500-4 4.500 4 4.500-4 4.500 4', 3.600, LIGHT),
  'mouth-itch': line('M19 54c12 4 21-1 31 1 10-2 19 3 31-1', 3.600) + line('M50 6v9M28 11l4 8M72 11l-4 8', 4.200, '#F58B2C'),
  'hives-few': line('M40 63c4-2.500 10-2.500 14 0', 3.400),
  nausea: line('M37 63c3.500-4.500 7-4.500 10 0s7 4.500 10 0 6.500-4.500 10 0', 3.600),
  nose: line('M27 63c.5-6 3-10 7-15', 4.200, LIGHT) + line('M45 74c3-2 7-2 10 0', 3.400),
};

const sleepyLid = (x, y, r, color) => `<rect x="${x - r - 1}" y="${y - r - 1}" width="${2 * r + 2}" height="${r + 1.500}" fill="${color}"/>`;

export function shape(id) {
  const s = SHAPES[id];
  const [x, y, gap, r] = s.eyes;
  const eyes = [x - gap, x + gap].map((ex) => `<circle cx="${ex}" cy="${y}" r="${r}" fill="#fff"/>${s.sleepy ? sleepyLid(ex, y, r, s.color) : ''}`).join('');
  const spots = (s.spots || []).map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="${c}" fill="${s.spot}"/>`).join('');
  return `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="${s.d}" fill="${s.color}"/>${spots}${MARKS[id] || ''}<g class="look">${eyes}</g></svg>`;
}
