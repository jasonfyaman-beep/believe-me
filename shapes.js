// The symptom characters, drawn in code. Each one is having the symptom it
// stands for, so you can find the right one without reading.
// Hot red-orange always marks the part of the body that has the problem.

const INK = '#1B1026';
const HOT = ['#FFB25E', '#F4482F', '#C81235'];

const TONES = {
  breathing: ['#8CF0DA', '#1DB7A2', '#0B6C86'],
  throat: ['#FFB9DC', '#EE5AA6', '#A92C8C'],
  swelling: ['#FFD0A1', '#FF8A5B', '#DE4A4E'],
  faint: ['#F0F5FF', '#AFC2E6', '#6C7FB8'],
  'hives-many': ['#CDBBFF', '#8E6BF8', '#5134C4'],
  vomiting: ['#C9F29B', '#58BF66', '#1B7F62'],
  doom: ['#9DB4FF', '#4A59E0', '#2B2596'],
  'mouth-itch': ['#FFE3A0', '#FBAF3F', '#E8762A'],
  'hives-few': ['#EADFFF', '#B9A2FB', '#8467E0'],
  nausea: ['#EEF6A6', '#B4CC45', '#6E9A2E'],
  nose: ['#B9EBFF', '#4FB4F0', '#2470CC'],
};

const line = (d, w = 4, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const hot = 'url(#hot)';

// Open eyes: white with a pupil that can look around.
const eyes = (x, y, gap, r, p = r * 0.56, r2 = r) => `<g class="blink">${dot(x - gap, y, r, '#fff')}${dot(x + gap, y, r2, '#fff')}<g class="look">${dot(x - gap, y + 0.5, p)}${dot(x + gap, y + 0.5, p)}</g></g>`;
const brows = (x, y, gap, tilt = 3, half = 5) => line(`M${x - gap - half} ${y + tilt}L${x - gap + half} ${y - tilt}M${x + gap - half} ${y - tilt}L${x + gap + half} ${y + tilt}`, 3.4);
// A raised, itchy welt.
const welt = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FF6A4D" opacity="0.38"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="${hot}"/><circle cx="${x - r * 0.2}" cy="${y - r * 0.24}" r="${r * 0.17}" fill="#fff" opacity="0.75"/>`;
const shine = (x, y, rx, ry, turn = -28) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="0.42" transform="rotate(${turn} ${x} ${y})"/>`;

const ART = {
  // Lungs, airways lit up, mouth gasping
  breathing: {
    d: 'M50 6c-5 0-7 3.500-7.300 9l-.6 10.500c-.3 5-2.400 7.500-6 7.500C22 33 9 51 6 70c-2.400 15.500 3.500 24 14.500 24C34 94 45 88 50 78c5 10 16 16 29.500 16C90.500 94 96.400 85.500 94 70 91 51 78 33 63.900 33c-3.600 0-5.700-2.500-6-7.500L57.300 15C57 9.500 55 6 50 6z',
    under: `${line('M50 13v23M50 36c-2 6-9 7-18 10-9 3-14 12-15 22M50 36c2 6 9 7 18 10 9 3 14 12 15 22M23 57c5 5 7 13 5 23M77 57c-5 5-7 13-5 23', 4.4, hot)}`,
    face: `${eyes(50, 60, 11, 7.500)}<ellipse class="gasp" cx="50" cy="75" rx="4.600" ry="5.400" fill="${INK}"/>`,
    gloss: shine(22, 57, 4, 10, 24),
  },
  // A head and neck, with something squeezing the neck
  throat: {
    d: 'M50 4c20 0 32 13 32 30 0 13-7 21-16 25-2 5-2 11 1 15 6 5 21 6 27 14 3 4 0 8-5 8H11c-5 0-8-4-5-8 6-8 21-9 27-14 3-4 3-10 1-15-9-4-16-12-16-25C18 17 30 4 50 4z',
    face: `${eyes(50, 30, 12.500, 7.500)}${brows(50, 17.500, 12.500, 2.500, 4.500)}${line('M42 48c4-5 12-5 16 0', 4)}
      <g class="pinch"><path d="M31 63.500c12 5 26 5 38 0 3-1 5 .8 5 3.500v2.500c0 2.500-1.500 4-4 5-12 4.500-28 4.500-40 0-2.500-1-4-2.500-4-5V67c0-2.700 2-4.500 5-3.500z" fill="${hot}"/>
      ${line('M4 58l12 9.500L4 77M96 58l-12 9.500L96 77', 5.500, '#F4482F')}</g>`,
    gloss: shine(32, 17, 9, 4.500, -36),
  },
  // Huge lips and a tongue that no longer fits
  swelling: {
    d: 'M50 5c25 0 41 17 41 42 0 28-16 47-41 47S9 75 9 47C9 22 25 5 50 5z',
    face: `${eyes(50, 27, 14, 7.500)}${brows(50, 14.500, 14, 2.500, 4.500)}
      <path d="M13 60c0-13 12-21 23-19 6 1 9 4 14 4s8-3 14-4c11-2 23 6 23 19 0 16-17 25-37 25S13 76 13 60z" fill="#D92546"/>
      <path d="M13 60c0-13 12-21 23-19 6 1 9 4 14 4s8-3 14-4c11-2 23 6 23 19 0 16-17 25-37 25S13 76 13 60z" fill="${hot}" opacity="0.75"/>
      <path d="M24 60c7-5 16-5 26-5s19 0 26 5c-3 9-13 14-26 14s-23-5-26-14z" fill="${INK}"/>
      <path d="M31 58.500c6-2.500 12-3 19-3s13 .5 19 3l-1.500 3.500c-11 2-24 2-35 0z" fill="#fff"/>
      <path d="M33 72c0-7 7-10 17-10s17 3 17 10v11c0 9-7 14-17 14s-17-5-17-14z" fill="#FF7F92"/>${line('M50 71v14', 3, '#D9405F')}
      ${shine(29, 49, 7, 2.800, -14)}`,
    gloss: shine(25, 19, 4, 8, 40),
  },
  // Pale, tipping over, seeing stars
  faint: {
    turn: -14,
    d: 'M50 16c25 0 41 13 41 36S76 92 50 92 9 75 9 52s16-36 41-36z',
    face: `<g class="blink">${dot(33, 49, 11, '#fff')}${dot(67, 49, 11, '#fff')}</g>${line('M34 50c-1.600-1.800 1-4 3-2.400 2.800 2.400 .6 6.800-3.200 6.800-5 0-7.600-6-4.400-9.600M68 50c-1.600-1.800 1-4 3-2.400 2.800 2.400 .6 6.800-3.200 6.800-5 0-7.600-6-4.400-9.600', 2.800)}${line('M36 73c4-5 7-5 10-1s6 4 9 0 6-4 9 1', 4)}
      <ellipse cx="21" cy="64" rx="6" ry="4" fill="#5E8FE8" opacity="0.5"/><ellipse cx="79" cy="64" rx="6" ry="4" fill="#5E8FE8" opacity="0.5"/>`,
    over: `<g class="stars" fill="${hot}">${[[18, 11, 1], [50, 2, 1.250], [83, 12, 0.950]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-8.500l2.500 5.700 6.200.6-4.700 4.100 1.400 6.100L0 4.700l-5.400 3.200L-4 1.800l-4.700-4.100 6.200-.6z"/>`).join('')}</g>`,
    gloss: shine(26, 31, 9, 4, -34),
  },
  // Welts everywhere
  'hives-many': {
    d: 'M34 5h32c17 0 29 12 29 29v32c0 17-12 29-29 29H34C17 95 5 83 5 66V34C5 17 17 5 34 5z',
    under: [[21, 23, 12], [50, 13, 7.500], [79, 21, 10.500], [12, 50, 7], [89, 48, 8], [20, 77, 12.500], [47, 87, 8.500], [79, 78, 13], [66, 92, 4]].map((w) => welt(...w)).join(''),
    face: `${eyes(50, 44, 13, 8)}${brows(50, 30.500, 13, 2.800, 5)}${line('M40 66c5-6 15-6 20 0', 4.200)}`,
    gloss: '',
  },
  // Not holding it in
  vomiting: {
    d: 'M50 4c26 0 43 16 43 40 0 25-17 40-43 40S7 69 7 44C7 20 24 4 50 4z',
    face: `${line('M23 29l12 7-12 7M77 29l-12 7 12 7', 4.800)}
      <ellipse cx="50" cy="62" rx="17" ry="13" fill="${INK}"/>
      <path class="spill" d="M36 62c0-6 6-8 14-8s14 2 14 8l3 27c.6 6-4 10-8.500 8-3-1.400-4-4-7-4s-4 6-9 6-10-4-9.500-10z" fill="${hot}"/>
      ${dot(45, 73, 3, '#FFE0A3')}${dot(55, 83, 2.400, '#FFE0A3')}
      <ellipse cx="18" cy="52" rx="6.500" ry="4.500" fill="#0E6B57" opacity="0.35"/><ellipse cx="82" cy="52" rx="6.500" ry="4.500" fill="#0E6B57" opacity="0.35"/>`,
    gloss: shine(27, 17, 9, 4, -36),
  },
  // Wide eyes, head spinning
  doom: {
    d: 'M50 23c25 0 41 14 41 36S75 96 50 96 9 81 9 59s16-36 41-36z',
    face: `${eyes(50, 53, 15, 11.500, 4, 9)}${line('M31 79l6-5 6 5 7-5 6 5 7-5 6 5', 4)}
      <path d="M86 34c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#BFE6FF"/>`,
    over: `<g class="spin">${line('M50 13c-1-3 3-5 6-3 4 3 1 9-5 10-9 1-15-6-12-12C43-1 60-2 66 6c4 6 1 11-2 13', 4.800, hot)}</g>`,
    gloss: shine(23, 39, 4, 8, 44),
  },
  // Lips that burn
  'mouth-itch': {
    d: 'M50 7c25 0 42 16 42 42S75 93 50 93 8 75 8 49 25 7 50 7z',
    face: `${eyes(50, 34, 13.500, 7.500)}${brows(50, 21.500, 13.500, 2, 4.500)}
      <path d="M27 65c4-8 12-12 17-10 3 1 4 2 6 2s3-1 6-2c5-2 13 2 17 10-5 9-13 13-23 13s-18-4-23-13z" fill="${hot}"/>${line('M31 65c6 2.500 12 2 19 .5 7 1.500 13 2 19-.5', 3.200)}
      <g class="tingle">${line('M17 56l5 4M14 67h7M83 56l-5 4M86 67h-7M22 78l4-3.500M78 78l-4-3.500', 3.800, '#F4482F')}</g>`,
    gloss: shine(27, 20, 9, 4, -36),
  },
  // Three spots, one worried look
  'hives-few': {
    d: 'M50 7c25 0 42 16 42 43S75 93 50 93 8 77 8 50 25 7 50 7z',
    under: `${welt(75, 66, 10.500)}${welt(83, 47, 6.500)}${welt(62, 80, 7)}`,
    face: `${eyes(46, 42, 13.500, 7.500)}${line('M37 64c5-3 10-3 15 0', 4)}`,
    gloss: shine(26, 21, 9, 4, -36),
  },
  // Queasy
  nausea: {
    d: 'M47 9c27-3 46 14 46 40 0 27-18 44-45 43C22 91 7 75 8 51 9 27 24 11 47 9z',
    face: `<g class="blink">${dot(37, 42, 8, '#fff')}${dot(64, 42, 8, '#fff')}${dot(37, 45, 4)}${dot(64, 45, 4)}</g>
      <path d="M28 42.500a9 9 0 0 1 18 0zM55 42.500a9 9 0 0 1 18 0z" fill="#7FA22F"/>${line('M28 42.500h18M55 42.500h18', 3.200)}
      ${line('M32 67c4-6 8-6 12 0s8 6 12 0 8-6 12 0', 4.200)}
      <ellipse cx="20" cy="58" rx="7" ry="5" fill="${hot}" opacity="0.7"/><ellipse cx="81" cy="58" rx="7" ry="5" fill="${hot}" opacity="0.7"/>`,
    gloss: shine(27, 22, 9, 4, -36),
  },
  // Red nose, one long drip
  nose: {
    d: 'M50 6c24 0 40 16 40 41 0 26-16 43-40 43S10 73 10 47C10 22 26 6 50 6z',
    face: `${line('M24 36c3-4 9-4 12 0M64 36c3-4 9-4 12 0', 4.200)}${line('M30 75c4-3 8-3 11 0', 4)}
      <path class="drip" d="M57 58c5 8 9 14 9 20a8 8 0 0 1-16 0c0-6 3-12 7-20z" fill="#DDF5FF"/>
      <ellipse cx="50" cy="53" rx="14" ry="12" fill="${hot}"/>${shine(45, 48, 4, 2.400, -30)}`,
    gloss: shine(28, 19, 9, 4, -36),
  },
};

const stops = (c) => `<stop offset="0" stop-color="${c[0]}"/><stop offset="0.52" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>`;

export function shape(id) {
  if (id === 'mascot') {
    return `<svg class="shape shape-mascot" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M25 9h50a18 18 0 0 1 18 18v29a18 18 0 0 1-18 18H49L30 91c-3 2.700-7 .6-7-3.400V74A18 18 0 0 1 7 56V27A18 18 0 0 1 25 9z" fill="#0B0B0C"/><g class="blink"><g class="look">${dot(36, 38, 5.600, '#fff')}${dot(58, 38, 5.600, '#fff')}</g></g></svg>`;
  }
  const a = ART[id];
  const inner = `<path d="${a.d}" fill="url(#t-${id})"/>${a.under || ''}${a.gloss}${a.face}`;
  return `<svg class="shape shape-${id}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <defs><radialGradient id="t-${id}" cx="0.32" cy="0.18" r="0.95">${stops(TONES[id])}</radialGradient><linearGradient id="hot" x1="0.2" y1="0" x2="0.8" y2="1">${stops(HOT)}</linearGradient></defs>
  <g class="body">${a.turn ? `<g transform="rotate(${a.turn} 50 54)">${inner}</g>` : inner}</g>${a.over || ''}</svg>`;
}
