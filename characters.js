// Every sign gets a character that acts out what it feels like, so someone who
// is panicking (or can't read English well) can spot it fast.
// Hand-drawn SVG for this project. The CSS in styles.css does the acting.

const INK = '#0D0E12';

function eyes(x1, x2, y, { r = 8, look = [1.5, 0], lid = 0 } = {}) {
  const eye = (x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look[0]}" cy="${y + look[1]}" r="${r * 0.55}" fill="${INK}"/>`;
  const lids = lid
    ? `<g fill="var(--c)">${[x1, x2].map((x) => `<rect x="${x - r - 1}" y="${y - r - 1}" width="${r * 2 + 2}" height="${(r * 2 + 2) * lid}"/>`).join('')}</g>` : '';
  return `<g class="eyes">${eye(x1)}${eye(x2)}${lids}</g>`;
}

const mouth = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
const dots = (list, fill, r = 5.5) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

const ART = {
  breathing: ['#12A08F', `
    <path fill="var(--c)" d="M50 10c-6 0-8 5-9 13-15-6-30 9-34 32-3 18 2 31 14 31 13 0 25-7 29-17 4 10 16 17 29 17 12 0 17-13 14-31-4-23-19-38-34-32-1-8-3-13-9-13z"/>
    ${eyes(37, 63, 46)}<ellipse class="gasp" cx="50" cy="64" rx="6" ry="8" fill="${INK}"/>`],
  throat: ['#E0408F', `
    <path fill="var(--c)" d="M22 8h56c8 0 10 8 6 14L64 44c-3 4-3 8 0 12l20 22c4 6 2 14-6 14H22c-8 0-10-8-6-14l20-22c3-4 3-8 0-12L16 22C12 16 14 8 22 8z"/>
    ${eyes(38, 62, 23)}${mouth('M42 80c3-4 5-4 8 0s5 4 8 0')}`],
  swelling: ['#F2553D', `
    <path fill="var(--c)" d="M4 54c9-19 26-33 37-29 4 1 6 4 9 4s5-3 9-4c11-4 28 10 37 29-9 21-26 34-46 34S13 75 4 54z"/>
    <path d="M15 55c16 8 54 8 70 0" fill="none" stroke="#A82A18" stroke-width="5" stroke-linecap="round"/>
    ${eyes(36, 64, 41, { r: 7.5, look: [0, 2] })}`],
  faint: ['#8DA6CC', `
    <g transform="rotate(-16 50 54)"><rect x="6" y="27" width="88" height="54" rx="27" fill="var(--c)"/>
    ${eyes(37, 63, 49, { r: 9, look: [0, 3], lid: 0.52 })}${mouth('M45 68h10')}</g>`],
  'hives-many': ['#7B5CF0', `
    <rect x="10" y="10" width="80" height="80" rx="24" fill="var(--c)"/>
    ${dots([[26, 26], [74, 24], [50, 19], [22, 56], [79, 54], [34, 77], [62, 79], [50, 60]], '#FFA3C4', 6)}
    ${eyes(37, 63, 42, { look: [-1.5, 1.5] })}${mouth('M41 73c4-5 14-5 18 0')}`],
  vomiting: ['#4FAF57', `
    <path fill="var(--c)" d="M50 8c22 0 40 15 40 38 0 14-6 20-4 32 1 9-10 14-17 7-6-6-12-6-19 0-7 7-14 6-20 0-7-7-18-1-17-9 1-11-3-17-3-30C10 23 28 8 50 8z"/>
    ${eyes(37, 63, 37, { look: [0, -2] })}
    <path d="M37 58c0-5 26-5 26 0v7c0 4-6 4-6 9s-7 5-7 0-3-4-6-4-7-2-7-6z" fill="#C8F08A"/>`],
  doom: ['#3B3F8F', `
    <path fill="var(--c)" stroke="var(--c)" stroke-width="9" stroke-linejoin="round" d="M50 9l9 15 16-8 1 18 17 3-9 15 12 13-17 6 2 18-17-4-9 15-11-13-15 9-3-17-18 0 7-16-14-11 15-9-4-17 18 1z"/>
    ${eyes(37, 63, 45, { r: 11, look: [0, 0] })}${mouth('M42 68c3-6 13-6 16 0')}`],
  'mouth-itch': ['#F78B1F', `
    <path fill="var(--c)" d="M10 58c8-15 22-26 32-23 3 1 5 3 8 3s5-2 8-3c10-3 24 8 32 23-8 17-23 28-40 28S18 75 10 58z"/>
    <path d="M20 59c14 6 46 6 60 0" fill="none" stroke="#A85100" stroke-width="5" stroke-linecap="round"/>
    <g class="sparks" stroke="var(--c)" stroke-width="5" stroke-linecap="round"><path d="M22 28l-6-9M50 21V10M78 28l6-9"/></g>`],
  'hives-few': ['#A98BFF', `
    <circle cx="50" cy="50" r="38" fill="var(--c)"/>${dots([[28, 62], [70, 66], [66, 26]], '#FFC2D8', 6)}
    ${eyes(39, 63, 45, { look: [2, 2] })}`],
  nausea: ['#A3C62F', `
    <path fill="var(--c)" d="M36 12c20-6 48 8 50 36 2 26-18 42-38 40C28 86 12 76 14 60c1-12 14-10 16-20 2-9-8-24 6-28z"/>
    ${eyes(48, 70, 42, { look: [-1, 2] })}${mouth('M48 64c4-4 7-4 10 0s6 3 9 0')}`],
  nose: ['#35A7E6', `
    <path fill="var(--c)" d="M50 8c8 0 11 8 14 22 3 12 20 16 20 32 0 14-12 20-22 16-5-2-7-3-12-3s-7 1-12 3c-10 4-22-2-22-16 0-16 17-20 20-32C39 16 42 8 50 8z"/>
    ${eyes(41, 59, 40, { r: 7 })}<path class="drip" d="M37 76c-5 7-5 14 0 14s5-7 0-14z" fill="#A9DDFB"/>`],
};

export function character(id) {
  const [color, art] = ART[id];
  return `<svg class="char char-${id}" style="--c:${color}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="body">${art}</g></svg>`;
}

/** The mascot: a speech bubble that wants to be heard. */
export function mascot(cls = '') {
  return `<svg class="mascot ${cls}" style="--c:#2F6BFF" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="body">
    <path fill="var(--c)" d="M22 8h56a17 17 0 0 1 17 17v32a17 17 0 0 1-17 17H50L29 92c-3 3-7 1-7-3V74A17 17 0 0 1 5 57V25A17 17 0 0 1 22 8z"/>
    ${eyes(36, 64, 34, { r: 9, look: [2.5, 0] })}<ellipse class="talk" cx="50" cy="56" rx="9" ry="7" fill="${INK}"/></g></svg>`;
}
