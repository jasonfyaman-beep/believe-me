// What CPR and the EpiPen look like: the words for each body size, and the pictures.
// CPR follows the American Heart Association's 2025 guidelines and the Red Cross.

export const BODIES = {
  baby: {
    name: 'Baby', who: 'Under 1',
    hands: 'Two thumbs in the middle of the chest, just below the nipples. Wrap your hands around the back.',
    also: "Can't reach around? Use the heel of one hand.",
    deep: 'Push about 1\u00BD inches deep.',
    seal: 'Cover the mouth and nose with your mouth.',
    mouth: 'Tilt the head back a little. Cover the mouth and nose with your mouth.',
    blow: 'Two small puffs, 1 second each. Watch the chest rise.',
    say: 'Stop. Tilt the head a little. Cover the mouth and nose.',
    place: ['Lay them on their back on something firm.', 'Stand or kneel beside them.', 'Two thumbs in the middle of the chest.'],
    ready: 'Lay the baby on their back on something firm. Put two thumbs in the middle of the chest. Call 911 on speaker. Then tap start.',
  },
  child: {
    name: 'Child', who: '1 to about 12',
    hands: 'Heel of one hand in the middle of the chest.',
    also: 'Not deep enough? Use two hands.',
    deep: 'Push about 2 inches deep.',
    seal: 'Lift the chin, pinch the nose, and seal your mouth over theirs.',
    mouth: 'Tilt the head back, lift the chin, and pinch the nose. Seal your mouth over theirs.',
    blow: 'Two breaths, 1 second each. Watch the chest rise.',
    say: 'Stop. Tilt the head back. Pinch the nose.',
    place: ['Lay them flat on their back, on the floor.', 'Kneel beside their chest.', 'One hand in the middle of the chest.'],
    ready: 'Lay them flat and kneel beside them. Put one hand in the middle of the chest. Call 911 on speaker. Then tap start.',
  },
  adult: {
    name: 'Teen or adult', who: '13 and up',
    hands: 'Heel of one hand in the middle of the chest. Other hand on top. Arms straight.',
    also: 'Use your body weight, not just your arms.',
    deep: 'Push at least 2 inches deep.',
    seal: 'Lift the chin, pinch the nose, and seal your mouth over theirs.',
    mouth: 'Tilt the head back, lift the chin, and pinch the nose. Seal your mouth over theirs.',
    blow: 'Two breaths, 1 second each. Watch the chest rise.',
    say: 'Stop. Tilt the head back. Pinch the nose.',
    place: ['Lay them flat on their back, on the floor.', 'Kneel beside their chest.', 'Both hands in the middle of the chest.'],
    ready: 'Lay them flat and kneel beside them. Put both hands in the middle of the chest. Call 911 on speaker. Then tap start.',
  },
};

/** Picks a size from an age, if we know it. */
export const bodyFor = (age) => { const n = parseInt(age, 10); return Number.isNaN(n) ? 'adult' : n < 1 ? 'baby' : n < 13 ? 'child' : 'adult'; };

const svg = (w, h, inner, cls = 'scene') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true" focusable="false">${inner}</svg>`;
const TEAL = '#13A594'; const WHITE = '#fff'; const INK = '#0B0B0C'; const RED = '#FF4A5E';

// A hand seen from above, fingers pointing up. The heel (the bottom) is what pushes.
const hand = (x, y, s, turn, fill = WHITE) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" fill="${fill}" stroke="${INK}" stroke-width="3">
  <rect x="-23" y="-70" width="11" height="44" rx="5.500"/><rect x="-11.500" y="-78" width="11" height="52" rx="5.500"/><rect x="0" y="-76" width="11" height="50" rx="5.500"/><rect x="11.500" y="-66" width="11" height="40" rx="5.500"/>
  <path d="M-23 -34h46v26a23 20 0 0 1-46 0z"/><path d="M-23 -22c-12-4-17-12-20-20"/></g>`;
// A body lying on its back, seen from above.
const lying = (s) => `<g transform="translate(150 118) scale(${s})"><circle cx="0" cy="-92" r="30" fill="${WHITE}"/><circle cx="-10" cy="-94" r="3.600" fill="${INK}"/><circle cx="10" cy="-94" r="3.600" fill="${INK}"/><path d="M-52 -34v72M52 -34v72" stroke="${TEAL}" stroke-width="19" stroke-linecap="round"/><path d="M-38 -56h76a12 12 0 0 1 12 12v112h-100v-112a12 12 0 0 1 12-12z" fill="${TEAL}"/></g>`;

export const handsPic = (body) => svg(300, 190, {
  adult: `${lying(0.94)}<circle cx="150" cy="122" r="25" fill="${RED}"/>${hand(150, 134, 0.92, 90, '#D6D6D8')}${hand(150, 134, 0.92, 62)}`,
  child: `${lying(0.86)}<circle cx="150" cy="122" r="22" fill="${RED}"/>${hand(150, 132, 0.86, 74)}`,
  baby: `<g transform="translate(150 104) scale(1.080)"><circle cx="0" cy="-54" r="33" fill="${WHITE}"/><circle cx="-11" cy="-54" r="3.800" fill="${INK}"/><circle cx="11" cy="-54" r="3.800" fill="${INK}"/><rect x="-36" y="-20" width="72" height="98" rx="26" fill="${TEAL}"/></g><circle cx="150" cy="122" r="17" fill="${RED}"/>
    <g fill="${WHITE}" stroke="${INK}" stroke-width="3"><path d="M44 104c18-14 42-10 60 0l38 8a9 9 0 0 1-3 18l-34-3c-6 22-26 34-61 30z"/><path d="M256 104c-18-14-42-10-60 0l-38 8a9 9 0 0 0 3 18l34-3c6 22 26 34 61 30z"/></g>`,
}[body]);

const face = (x, y, turn, r) => `<g transform="translate(${x} ${y}) rotate(${turn})"><circle r="${r}" fill="${WHITE}"/><path d="M${r - 4} -7l12 8-12 7" fill="${WHITE}"/><circle cx="${r * 0.46}" cy="${-r * 0.24}" r="4" fill="${INK}"/></g>`;
export const mouthPic = (body) => svg(300, 190, `
  <path d="M8 168h284" stroke="#3A3A3D" stroke-width="10" stroke-linecap="round"/>
  <path d="M150 142h130" stroke="${TEAL}" stroke-width="${body === 'baby' ? 34 : 42}" stroke-linecap="round"/>
  ${face(104, 124, -108, body === 'baby' ? 32 : 37)}${face(110, 36, 82, 32)}
  <path d="M94 74v13M107 76v13" stroke="#5B8BFF" stroke-width="6" stroke-linecap="round"/>
  <path d="M52 144a54 54 0 0 1 4-52" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><path d="M46 98l11-9 6 13" stroke="${RED}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);

// ---------- the EpiPen ----------

const pen = (cap) => `${cap ? '<rect x="-11" y="-99" width="22" height="24" rx="6" fill="#2F6BFF"/>' : ''}<rect x="-18" y="-76" width="36" height="122" rx="9" fill="${INK}"/><rect x="-10" y="-58" width="20" height="50" rx="4" fill="${WHITE}"/><path d="M-13 46h26v18a8 8 0 0 1-8 8H-5a8 8 0 0 1-8-8z" fill="#FF8A2B"/>`;
const arrow = (d, head) => `<path d="${d}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${head}" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
const fist = (x, y) => `<g transform="translate(${x} ${y})" fill="#FFC9A3" stroke="${INK}" stroke-width="3.500"><rect x="-34" y="-34" width="68" height="70" rx="20"/><path d="M-30 -16h48M-30 2h48M-30 20h48" stroke-linecap="round"/></g>`;
const leg = `<path d="M-20 206C70 176 170 176 340 206V260H-20z" fill="#2F6BFF"/><path d="M-20 206C70 176 170 176 340 206" stroke="${INK}" stroke-width="0"/>`;

export const PEN = [
  { title: 'Blue cap off', text: 'Hold it in your fist, orange end down. Pull the blue cap straight up.', bg: '#DCE7FF',
    pic: svg(320, 230, `<g transform="translate(160 142)">${pen(false)}</g>${fist(160, 128)}<g transform="translate(160 118)"><rect x="-13" y="-99" width="26" height="28" rx="7" fill="#2F6BFF"/></g>${arrow('M214 66V22', 'M198 38l16-17 16 17')}`) },
  { title: 'Orange into the thigh', text: 'Push hard into the outside of the upper leg until it clicks. Right through clothes is fine.', bg: '#FFE4C7',
    pic: svg(320, 230, `${leg}<g transform="translate(160 116)">${pen(false)}</g>${fist(160, 96)}${arrow('M234 60v58', 'M217 102l17 18 17-18')}<path d="M100 172l-16-10M112 158l-10-16M220 172l16-10" stroke="#E8382C" stroke-width="7" stroke-linecap="round"/>`) },
  { title: 'Hold for 3 seconds', text: 'Keep pushing while you count. Then pull it out.', bg: '#FFDADF',
    pic: svg(320, 230, `${leg}<g transform="translate(104 116)">${pen(false)}</g>${fist(104, 96)}`) },
];
