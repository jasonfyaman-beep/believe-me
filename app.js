import { SIGNS, assess } from './rules.js?v=0102014651';
import { shape } from './shapes.js?v=0102014651';
import { understand, QUESTIONS } from './ask.js?v=0102014651';
import { loadCard, setupForm } from './profile.js?v=0102014651';
import { WARN, startBeat, stopBeat, wakeSound, setQuiet, setBreaths, cprSeconds } from './cpr.js?v=0102014651';
import { blurIn, wordsIn, RAMP, SETTLE, calm } from './motion.js?v=0102014651';
import { BODIES, bodyFor, handsPic, mouthPic, PEN } from './guides.js?v=0102014651';
import { STEPS, WAIT } from './check.js?v=0102014651';
import { LANGS } from './lang.js?v=0102014651';

const FOODS = ['Peanuts', 'Tree nuts', 'Milk', 'Egg', 'Fish', 'Shellfish', 'Wheat', 'Soy', 'Sesame'];
const PEOPLE = ['My sister', 'My brother', 'My friend', 'My parent', 'My child', 'Me'];
const STARTS = [['', 'Not sure'], [0, 'just now'], [2, '2 minutes ago'], [5, '5 minutes ago'], [10, '10 minutes ago'], [20, 'over 20 minutes ago'], [60, 'over an hour ago']];
const NUMBERS = ['911', '112', '999'];
const STORE = 'believe-me-v2';
const COLORS = { ask: '#FDFDFD', emergency: '#C8102E', watch: '#FFD23F', 'card-red': '#C8102E', 'card-watch': '#FFD23F', cpr: '#0B0B0C', pen: '#FDFDFD', check1: '#FDFDFD', check2: '#FDFDFD', check3: '#FDFDFD', check4: '#FDFDFD' };

const app = document.getElementById('app');
const topEl = document.getElementById('top');
const params = new URLSearchParams(location.search);
const $ = (q) => app.querySelector(q);

const fresh = () => ({
  signs: [], food: '', otherFood: false, who: '', age: '', startedAt: null, startPick: '',
  view: 'main', check: 0, againAt: null, lang: 'en', cpr: false, pen: false, body: '', breaths: true, flipped: false, openedAt: Date.now(), redAt: null, epiAt: null,
});

let state = fresh();
// Practice mode is never saved, so calls can't stay off by accident.
let prefs = { practice: params.has('practice'), muted: false, number: '911' };
let spokenFor = '';
let wakeLock = null;
let shown = '';
let heard = null; // what the "type what's happening" box found

// ---------- small helpers ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function save() {
  // Stays on this phone, in this tab. Nothing is sent anywhere.
  try { sessionStorage.setItem(STORE, JSON.stringify({ state, prefs: { muted: prefs.muted, number: prefs.number }, savedAt: Date.now() })); } catch { /* private mode */ }
}

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved?.prefs) prefs = { ...prefs, ...saved.prefs };
    // An old reaction should never greet someone in a new emergency.
    if (saved?.state && Date.now() - saved.savedAt < 60 * 60000) state = { ...fresh(), ...saved.state, cpr: false, pen: false };
  } catch { /* nothing saved */ }
  try { const n = localStorage.getItem('believe-me-number'); if (NUMBERS.includes(n)) prefs.number = n; } catch { /* private mode */ }
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function startedText() {
  const m = state.startedAt ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 60000)) : 0;
  if (state.startPick !== '' && state.startPick >= 20) return m >= 60 ? 'Over an hour ago' : `Over ${m} minutes ago`;
  return m < 1 ? 'Just now' : `${plural(m, 'minute')} ago`;
}

// Until someone says when it started, the card only claims when it was first noticed here.
const startedLabel = () => (state.startPick === '' ? 'Noticed' : 'Started');

const epiSeconds = () => Math.max(0, Math.floor((Date.now() - state.epiAt) / 1000));
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function epiText() {
  const m = Math.floor(epiSeconds() / 60);
  return m < 1 ? 'Used just now' : `Used ${plural(m, 'minute')} ago`;
}

// FARE and the Red Cross: a second dose can be given about 5 minutes after the first.
const epiAdvice = () => (epiSeconds() < 300
  ? 'Stay with them. If they aren\'t better at 5:00, they may need a second one.'
  : 'It\'s been 5 minutes. Not better, or worse again? Use a second EpiPen if you have one.');

const listOf = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const lower = (s) => s[0].toLowerCase() + s.slice(1);

/** The saved card, but only if it belongs to the person having the reaction. */
const savedFor = () => { const card = loadCard(); return card?.name && state.who === card.name ? card : null; };

// Where a doubting adult can check for themselves.
const AAP = 'https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Anaphylaxis.aspx';
const FARE = 'https://www.foodallergy.org/symptoms';
const check = (href, name, words = '') => `<li><a href="${href}" target="_blank" rel="noopener">${name}</a>${words && `<p>${words}</p>`}</li>`;

// Plain facts, ready to text to a parent, a nurse, or whoever isn't in the room.
function textMessage() {
  const result = assess(state.signs);
  const card = savedFor();
  const age = state.age || card?.age;
  return [
    result.level === 'emergency' ? 'This could be a severe allergic reaction.' : 'This may be an allergic reaction.',
    state.who && `Who: ${state.who}${age ? `, age ${age}` : ''}`,
    `Signs: ${result.signs.map((s) => lower(s.card)).join('; ')}`,
    state.food && `Ate: ${state.food}`,
    card?.allergies && `Allergic to: ${card.allergies}`,
    `${startedLabel()}: ${startedText().toLowerCase()}`,
    state.epiAt && `EpiPen: ${epiText().toLowerCase()}`,
    result.level === 'emergency' && `This needs ${prefs.number} now, even if it looks better.`,
    `These signs are from the American Academy of Pediatrics. Check them: ${AAP}`,
  ].filter(Boolean).join('\n');
}

const spokenNumber = () => prefs.number.split('').join(' ');

function say(text) {
  if (prefs.muted || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

async function keepAwake() {
  try { wakeLock ??= await navigator.wakeLock?.request('screen'); } catch { /* not supported */ }
}

// ---------- pieces ----------

const callButton = (label, cls = '') => (prefs.practice
  ? `<button class="call ${cls}" data-act="practice-call">${label}</button>`
  : `<a class="call ${cls}" href="tel:${prefs.number}" data-act="call">${label}</a>`);

const ICON = {
  check: '<circle cx="12" cy="12" r="9.500"/><path d="M7.500 12.500l3 3 6-6.500"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>',
  muted: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  text: '<path d="M3 5h18v13h-9l-4.500 3.500V18H3z"/>',
  flip: '<path d="M7 4v15M7 19l-3-3M7 19l3-3M17 20V5M17 5l-3 3M17 5l3 3"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[name]}</svg>`;

// Small flat pictures for the steps.
const PIC = {
  epi: '<g transform="rotate(32 50 50)"><path d="M50 4v14" stroke="#2F6BFF" stroke-width="17"/><path d="M50 18v52" stroke="#0B0B0C" stroke-width="25"/><path d="M50 30v24" stroke="#fff" stroke-width="12"/><path d="M50 70v16" stroke="#FF8A2B" stroke-width="19"/></g>',
  flat: '<circle cx="15" cy="62" r="11" fill="#0B0B0C" stroke="none"/><path d="M31 65h31L88 33" stroke="#13A594" stroke-width="17"/><path d="M2 84h96" stroke="#CFCFCC" stroke-width="7"/>',
  talk: '<path d="M10 14h80v52H46L28 84V66H10z" fill="#C8102E" stroke="none"/><path d="M27 33h46M27 48h30" stroke="#fff" stroke-width="6.500"/>',
  drink: '<path d="M27 26h46l-6 60H33z" fill="#2F9DDE" stroke="none"/><path d="M50 26L60 6h14" stroke="#0B0B0C" stroke-width="6"/><path d="M12 92L88 14" stroke="#C8102E" stroke-width="10"/>',
  heart: '<circle cx="15" cy="62" r="11" fill="#0B0B0C" stroke="none"/><path d="M31 65h67" stroke="#13A594" stroke-width="17"/><path d="M52 4v32M36 24l16 16 16-16" stroke="#C8102E" stroke-width="11"/><path d="M2 84h96" stroke="#CFCFCC" stroke-width="7"/>',
  er: '<path d="M12 34h50v40H12z" fill="#C8102E" stroke="none"/><path d="M62 46h16l12 14v14H62z" fill="#0B0B0C" stroke="none"/><path d="M37 42v24M25 54h24" stroke="#fff" stroke-width="7"/><circle cx="29" cy="78" r="9" fill="#0B0B0C" stroke="#fff" stroke-width="4"/><circle cx="74" cy="78" r="9" fill="#0B0B0C" stroke="#fff" stroke-width="4"/>',
};
const pic = (name) => `<svg class="pic" viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">${PIC[name]}</svg>`;

function header(screen) {
  const sound = `<button class="nav" data-act="mute" aria-label="${prefs.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'}">${icon(prefs.muted ? 'muted' : 'sound')}</button>`;
  return `
  <div class="bar">
    ${screen === 'ask'
      ? `<button class="brand" data-act="top" aria-label="Believe Me, top of the page">${shape('mascot')}<span>Believe Me</span></button>`
      : `<button class="back" data-act="back">${icon('back')}Back</button>`}
    <span class="bar-end">
      ${['emergency', 'watch', 'cpr', 'pen'].includes(screen) ? sound : ''}
      ${screen === 'cpr' ? '' : '<button class="mini cpr-link" data-act="cpr">CPR</button>'}
      ${callButton(`Call ${prefs.number}`, 'mini')}
    </span>
  </div>
  ${prefs.practice ? '<p class="practice" role="status">Practice mode. Calls are off. <button data-act="practice">Stop practice</button></p>' : ''}`;
}

const pressed = (s) => `aria-pressed="${state.signs.includes(s.id)}"`;

const tile = (s) => `
  <button class="tile" data-sign="${s.id}" ${pressed(s)}><span class="art">${shape(s.id)}</span><span>${s.label}</span><span class="sub">${s.tile}</span></button>`;

const row = (s) => `
  <button class="row" data-sign="${s.id}" ${pressed(s)}><span class="art">${shape(s.id)}</span><span class="row-words"><span>${s.label}</span><span class="sub">${s.sub}</span></span></button>`;

// "Is it more than one thing?" Always right under the main buttons, so nobody has to go looking.
function alsoGrid(first) {
  return `
  <section class="also" aria-label="Other signs">
    <h2>${state.signs.length > 1 ? 'Anything else?' : 'Seeing anything else? Tap it too.'}</h2>
    <div class="also-grid">${SIGNS.filter((s) => s.id !== first).map((s) => `
      <button data-sign="${s.id}" ${pressed(s)} aria-label="${s.label}"><span class="art">${shape(s.id)}</span><span>${s.short}</span></button>`).join('')}
    </div>
  </section>`;
}

/** A blank in a sentence: plain text on top, the phone's own picker underneath. */
function blank(key, label, options, current, empty) {
  const now = options.find(([v]) => String(v) === String(current));
  return `<span class="blank ${now && now[0] !== '' ? 'filled' : ''}"><span aria-hidden="true">${esc(now && now[0] !== '' ? now[1] : empty)}</span><select data-input="${key}" aria-label="${label}">${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(current) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></span>`;
}

function facts() {
  const card = loadCard();
  const people = [['', 'Not saying'], ...(card?.name ? [[card.name, card.name]] : []), ...PEOPLE.map((p) => [p, p])];
  const typed = state.otherFood || (state.food && !FOODS.includes(state.food));
  return `
  <section class="facts" aria-label="Facts for the card">
    <h2>Fill in the facts</h2>
    <p class="soft">Skip anything you don't know. It all goes on the card.</p>
    <p class="fill">It's ${blank('who', 'Who is it?', people, state.who, 'who?')}</p>
    <p class="fill">Age <input class="write short" data-input="age" inputmode="numeric" maxlength="3" aria-label="Their age" placeholder="?" value="${esc(state.age || savedFor()?.age || '')}"></p>
    <p class="fill">They ate ${blank('food', 'What did they eat?', [['', 'Not sure'], ...FOODS.map((f) => [f, lower(f)]), ['other', 'something else']], typed ? 'other' : state.food, 'what?')}</p>
    ${typed ? `<p class="fill"><input class="write" data-input="food-text" maxlength="40" aria-label="What they ate" placeholder="type the food" value="${esc(FOODS.includes(state.food) ? '' : state.food)}"></p>` : ''}
    <p class="fill">It started ${blank('startPick', 'When did it start?', STARTS, state.startPick, 'when?')}</p>
    <div class="acts">
      <button class="solid" data-act="show">Show them the card</button>
      <button class="link" data-act="text">${icon('text')}Text it to ${esc(card?.contact || 'someone')}</button>
    </div>
  </section>`;
}

// ---------- typing instead of tapping ----------

const answerHTML = (item) => `<div class="answer"><h3>${item.q}</h3>${item.a.map((line) => `<p>${line}</p>`).join('')}${item.open ? `<button class="solid small" data-act="${item.open[0]}">${item.open[1]}</button>` : ''}<p class="soft">From ${item.from}</p></div>`;

function heardHTML() {
  if (!heard) return '';
  const signs = SIGNS.filter((s) => heard.signs.includes(s.id));
  const cpr = heard.cpr ? '<button class="solid urgent" data-act="cpr">Not breathing? Start CPR</button>' : '';
  if (!signs.length && !heard.answers.length) {
    return `<div class="answer"><h3>I didn't catch that.</h3><p>Tap the signs above instead. If you're scared or unsure, call ${prefs.number}.</p></div>`;
  }
  return `${cpr}
  ${signs.length ? `
    <p class="soft">Sounds like this. Tap one to take it off.</p>
    <div class="heard-signs">${signs.map((s) => `<button data-unhear="${s.id}" aria-label="Take off ${s.label}"><span class="art">${shape(s.id)}</span>${s.label}</button>`).join('')}</div>
    <button class="solid" data-act="use-heard">Yes, what do I do?</button>` : ''}
  ${heard.answers.map(answerHTML).join('')}`;
}

// ---------- screens ----------

const cprBar = () => '<button class="cpr-bar" data-act="cpr"><span>Won\'t wake up and not breathing?</span><b>Start CPR</b></button>';

function askScreen() {
  const severe = SIGNS.filter((s) => s.level === 'severe');
  const mild = SIGNS.filter((s) => s.level === 'mild');
  return `
  <main class="ask">
    <h1>Allergic reaction?<br>Tap what you see.</h1>
    <div class="first">${cprBar()}
      <button class="unsure" data-act="check"><span>Not sure?</span><b>Walk me through it</b></button></div>
    ${state.signs.length ? `<button class="resume" data-act="resume"><span class="art">${SIGNS.filter((s) => state.signs.includes(s.id)).slice(0, 4).map((s) => `<i>${shape(s.id)}</i>`).join('')}</span><b>See what to do</b></button>` : ''}
    <div class="signs">
      <div class="tiles">${severe.slice(0, 3).map(tile).join('')}</div>
      <div class="rows">${severe.slice(3).map(row).join('')}</div>
      <h2 class="soft">Smaller signs</h2>
      <div class="rows small">${mild.map(row).join('')}</div>
      <button class="none" data-act="check">None of these fit</button>
    </div>
    <form class="say" data-say>
      <label for="say">Or type it, or ask a question</label>
      <div class="say-line"><input id="say" class="write" autocomplete="off" autocapitalize="sentences" enterkeyhint="go" maxlength="160" placeholder="Can't breathe, lips burn"><button class="go">Go</button></div>
      <div class="heard" aria-live="polite">${heardHTML()}</div>
      <p class="tries">${['none', 'wrong', 'benadryl'].map((id) => `<button type="button" data-ask="${id}">${QUESTIONS.find((q) => q.id === id).q}</button>`).join('')}</p>
    </form>
  </main>`;
}

// For when nothing on the list seems to fit. Look, listen, ask.
function checkScreen() {
  const step = STEPS[state.check - 1];
  const picked = step.see.some(([id]) => state.signs.includes(id));
  return `
  <main class="check">
    <p class="soft">Step ${state.check} of ${STEPS.length}</p>
    <h1 tabindex="-1">${step.title}</h1>
    <p class="check-how">Tap anything that fits.</p>
    <div class="rows">
      ${state.check === 1 ? '<button class="row wake" data-act="cpr"><span class="art">' + shape('mascot') + '</span><span class="row-words"><span>Won\'t wake up and not breathing</span></span></button>' : ''}
      ${step.see.map(([id, words]) => `<button class="row" data-sign="${id}" aria-pressed="${state.signs.includes(id)}"><span class="art">${shape(id)}</span><span class="row-words"><span>${words}</span></span></button>`).join('')}
    </div>
    <button class="solid next" data-act="next">${picked ? 'Next' : 'None of these'}</button>
  </main>`;
}

const againSeconds = () => Math.max(0, Math.ceil((state.againAt - Date.now()) / 1000));
function nothingScreen() {
  return `
  <main class="check">
    <h1 tabindex="-1">No clear signs yet. Don't leave them.</h1>
    <p class="check-how">That doesn't mean they're okay. Signs can take minutes to a few hours to show up.</p>
    <ol class="check-do">
      <li>Stay with them, and tell an adult.</li>
      <li>Check again in <b data-live="again">${clock(againSeconds())}</b>. This page will tell you when.</li>
      <li>Something still feels wrong? Call ${prefs.number}. You don't have to be sure.</li>
    </ol>
    <button class="solid next" data-act="check">Check again now</button>
    ${callButton(`Call ${prefs.number}`, 'huge')}
    <section class="proof">
      <h2>Not from food?</h2>
      <p>Bee stings and medicine can cause the same signs. If you see one, do the same thing.</p>
      ${prefs.number === '911' ? `<p>Swallowed something they shouldn't have, or too much medicine? Poison Help is free, day and night: ${prefs.practice ? '1-800-222-1222' : '<a href="tel:18002221222">1-800-222-1222</a>'}</p>` : ''}
      <p class="soft">From AAAAI and the US government's Poison Help line</p>
    </section>
    <button class="link" data-act="restart">Back to the list</button>
  </main>`;
}

function whyText(signs) {
  const severe = signs.filter((s) => s.level === 'severe');
  if (!severe.length) return 'Signs in two parts of the body can mean a severe allergic reaction.';
  const names = severe.slice(0, 3).map((s, i) => (i ? lower(s.noun) : s.noun));
  return `${listOf(names)} after eating can mean a severe allergic reaction.`;
}

const step = (picture, title, body) => `<li>${pic(picture)}<div><h3>${title}</h3>${body}</div></li>`;

// The EpiPen comes before the call, so it sits above the call button.
function epiFirst(card) {
  if (state.epiAt) {
    return `
    <div class="epi-first">
      <p class="epi-clock"><span data-live="clock">${clock(epiSeconds())}</span> since the EpiPen</p>
      <p data-live="advice">${epiAdvice()}</p>
      <button class="link" data-act="undo-epi">Undo</button>
    </div>`;
  }
  return `
  <div class="epi-first">
    <p>Have an EpiPen? Use it first.${card?.pen ? ` <b>${esc(card.name || 'Saved')}'s: ${esc(card.pen)}.</b>` : ''}</p>
    <button class="link" data-act="pen">Show me how</button>
    <button class="link" data-act="epi">I used it</button>
  </div>`;
}

const isThis = (card) => (card?.name && !state.who
  ? `<button class="is-this" data-act="is-this"><span>Is this ${esc(card.name)}?</span><b>Yes, fill in the card</b></button>` : '');

function emergencyScreen(result) {
  const card = loadCard();
  const timing = prefs.practice && state.redAt ? `<p class="soft">Red screen in ${((state.redAt - state.openedAt) / 1000).toFixed(1)} seconds</p>` : '';
  return `
  <main class="alarm">
    <div class="alarm-top">
      <h1 class="shout" tabindex="-1">Call ${prefs.number} now.</h1>
      <div class="seen">${result.signs.map((s, i) => `<span class="${i === 0 ? 'spot' : ''}" data-seen="${s.id}">${shape(s.id)}</span>`).join('')}</div>
      <p class="lead" data-why>${whyText(result.signs)}</p>
      ${epiFirst(card)}
      <div class="big-two">
        ${callButton(`Call ${prefs.number}`, 'huge')}
        <button class="show" data-act="show">Show them the card</button>
      </div>
      ${isThis(card)}
      ${alsoGrid(result.signs[0].id)}
      ${cprBar()}
      <p class="backed">${icon('check')}<span>From the <b>American Academy of Pediatrics</b> and FARE emergency plans</span></p>
      ${timing}
    </div>
    <div class="alarm-rest">
      <section class="wait">
        <h2>While you wait for help</h2>
        <ol class="steps">
          ${step('talk', `Tell ${prefs.number} where you are`, '<p>Then say: "Someone is having anaphylaxis. They may need epinephrine." Stay on the line.</p>')}
          ${step('flat', 'Lay them flat, legs up', '<p>Hard to breathe? Let them sit up. Throwing up? Turn them on their side. Don\'t let them stand or walk, even if they feel better.</p>')}
          ${step('epi', 'EpiPen', `
            <p>Not better 5 minutes after the first one? Use a second if you have it.</p>
            <button class="link" data-act="pen">Show me how to use one</button>`)}
          ${step('drink', 'No drinks, and don\'t count on Benadryl', '<p>It works too slowly for this.</p>')}
          ${step('er', 'Go to the ER, even if it gets better', '<p>A reaction can come back hours later.</p>')}
        </ol>
      </section>
      ${facts()}
      <p class="soft end-note">You don't need anyone's permission to call ${prefs.number}. Steps are from FARE, the American Academy of Pediatrics, the American Red Cross, and Mayo Clinic.</p>
      <button class="link" data-act="restart">Start over</button>
    </div>
  </main>`;
}

function watchScreen(result) {
  return `
  <main class="alarm watch">
    <div class="alarm-top">
      <h1 tabindex="-1">Stay with them and keep watching.</h1>
      <div class="seen">${result.signs.map((s, i) => `<span class="${i === 0 ? 'spot' : ''}" data-seen="${s.id}">${shape(s.id)}</span>`).join('')}</div>
      <p class="lead">One small sign can turn serious fast. Tell an adult now, even if they brush it off. If a doctor gave them an allergy plan, follow it. Not sure? Call ${prefs.number}.</p>
      <div class="big-two"><button class="show" data-act="show">Show them the card</button></div>
      ${isThis(loadCard())}
      ${alsoGrid(result.signs[0].id)}
      ${cprBar()}
    </div>
    <div class="alarm-rest">
      ${facts()}
      <button class="link" data-act="restart">Start over</button>
    </div>
  </main>`;
}

const tongue = () => LANGS[state.lang] || null;

/** The two lines on the card that keep changing, in the card's language. */
function cardTimes() {
  const L = tongue();
  if (!L) return { started: startedText(), epi: epiText() };
  const m = state.startedAt ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 60000)) : 0;
  const e = Math.floor(epiSeconds() / 60);
  return {
    started: state.startPick !== '' && state.startPick >= 20 ? (m >= 60 ? L.hour : L.over(m)) : m < 1 ? L.now : L.ago(m),
    epi: e < 1 ? L.usedNow : L.used(e),
  };
}

function cardScreen(result) {
  const L = tongue();
  const red = result.level === 'emergency';
  const card = savedFor();
  const age = state.age || card?.age;
  const who = [L?.people[state.who] || state.who, age && (L ? L.age(age) : `age ${age}`)].filter(Boolean).join(', ');
  const steps = red
    ? [state.epiAt ? 'EpiPen used. If they aren\'t better 5 minutes after, they may need a second.' : 'Use an EpiPen now if there is one.',
       `Call ${prefs.number}. Say "anaphylaxis."`,
       'Lie down, legs up. Sit up if breathing is hard.',
       'Go to the ER, even if it gets better.']
    : ['Stay with them. Do not leave them alone.',
       'Tell their parents or emergency contact.',
       'Follow their allergy plan if a doctor gave them one.',
       `Any new or worse sign: use an EpiPen if there is one and call ${prefs.number}.`];
  if (L) steps.splice(0, 9, ...(red ? [state.epiAt ? L.epiUsed : L.epi, ...L.red(prefs.number)] : L.watch(prefs.number)));
  const times = cardTimes();
  const label = L?.facts || { who: 'Who', ate: 'Ate', allergic: 'Allergic to', noticed: 'Noticed', started: 'Started', pen: 'EpiPen' };
  const fact = (k, v, live = '') => (v ? `<div><dt>${k}</dt><dd ${live ? `data-live="${live}"` : ''}>${esc(v)}</dd></div>` : '');
  return `
  <main class="card ${state.flipped ? 'flipped' : ''}" lang="${state.lang}">
    <div class="card-top">
      <h1 tabindex="-1">${L ? L.title[red ? 0 : 1] : red ? 'Signs of a severe allergic reaction' : 'This may be an allergic reaction'}</h1>
      <ul>${result.signs.map((s) => `<li>${shape(s.id)}<span>${L ? L.signs[s.id] : s.card}</span></li>`).join('')}</ul>
      <p class="backed">${icon('check')}<span>${L ? L.from : 'From the <b>American Academy of Pediatrics</b> emergency plan'}</span></p>
    </div>
    <div class="card-rest">
      <p class="risk">${L ? L.risk[red ? 0 : 1] : red ? 'This can become life-threatening in minutes.' : 'This can get worse fast.'}</p>
      <ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <dl>${fact(label.who, who)}${fact(label.ate, L?.foods[state.food] || state.food)}${fact(label.allergic, card?.allergies)}${fact(state.startPick === '' ? label.noticed : label.started, times.started, 'started')}${state.epiAt ? fact(label.pen, times.epi, 'epi') : fact(label.pen, card?.pen)}</dl>
      <section class="proof">
        ${L ? '' : "<h2>Don't trust an app? Check it.</h2>"}
        <ul>
          ${check(AAP, 'American Academy of Pediatrics', L ? '' : red ? 'The main group for kids\u2019 doctors. Its plan says: \u201CIf in doubt, give epinephrine.\u201D' : 'The main group for kids\u2019 doctors. Its plan says to watch one mild sign closely, and use epinephrine if there\u2019s more than one.')}
          ${check(FARE, 'FARE (Food Allergy Research &amp; Education)', L ? '' : red ? 'Its emergency plan says to give epinephrine and call 911.' : 'Its emergency plan says to stay with them and watch for changes.')}
        </ul>
        ${L ? '' : `<p class="ask-them">Still not sure? Call ${prefs.number} and ask them.</p><p class="soft">These groups don't run this site. It uses their public plans, plus the Red Cross for how to lay someone down.</p>`}
      </section>
    </div>
  </main>
  <div class="tools">
    <div class="tongues" role="group" aria-label="Card language">${Object.entries(LANGS).map(([id, l]) => `<button data-act="lang" data-lang="${id}" lang="${id}" aria-pressed="${id === state.lang}">${l?.name || 'English'}</button>`).join('')}</div>
    <button data-act="flip">${icon('flip')}Flip</button>
    <button data-act="text">${icon('text')}Text it</button>
  </div>`;
}

// For when they stop breathing. First it helps you get in position. You tap Start,
// it counts you in, and then the beat begins.
const cprBody = () => state.body || bodyFor(state.age || savedFor()?.age);

function cprScreen() {
  const id = cprBody();
  const body = BODIES[id];
  const card = (picture, title, words) => `<li>${picture}<h2>${title}</h2>${words.map((w) => `<p>${w}</p>`).join('')}</li>`;
  return `
  <main class="cpr">
    <div class="cpr-top">
      <div class="bodies" role="group" aria-label="Who needs CPR?">${Object.entries(BODIES).map(([key, b]) => `<button data-act="body" data-body="${key}" aria-pressed="${key === id}"><b>${b.name}</b><span>${b.who}</span></button>`).join('')}</div>
${pushing ? `      <h1 tabindex="-1" data-cue>Get ready.</h1>
      <div class="press" aria-hidden="true"><i class="ring"></i><i class="ring"></i><i class="ring"></i><div class="press-block"><i class="rise"></i><i class="fill-up"></i><span data-beat></span></div><div class="press-floor"></div>
        <div class="line"><svg class="pulse" viewBox="0 0 1600 60" preserveAspectRatio="none"><path d="${Array.from({ length: 8 }, (_, k) => `M${k * 200} 34h84l8-26 14 48 10-22h84`).join('')}"/></svg></div></div>
      <p class="cpr-now" data-now>${body.deep}</p>` : `      <h1 tabindex="-1">Get in position.</h1>
      <p class="cpr-when">Only if they won't wake up and aren't breathing, or only gasp.</p>
      <div class="place">${handsPic(id).replace('0 0 300 190', id === 'baby' ? '36 8 228 182' : '78 0 144 190')}<ol>${body.place.map((line) => `<li>${line}</li>`).join('')}</ol></div>
      ${callButton(`1. Call ${prefs.number} on speaker`, 'huge')}
      <button class="call huge start" data-act="push">2. Start pushing</button>`}
      ${pushing ? callButton(`Call ${prefs.number} on speaker`, 'huge') : ''}
      <div class="cpr-line">${pushing ? `<span><span data-live="cpr">${clock(cprSeconds())}</span> of CPR</span>` : ''}<button class="link" data-act="breaths">${state.breaths ? "Can't do breaths? Just push" : 'Add the 2 breaths'}</button></div>
    </div>
    <ol class="cpr-cards">
      ${card(handsPic(id), '30 pushes', [body.hands, `<b>${body.deep}</b> Let the chest come all the way back up.`, body.also])}
      ${card(mouthPic(id), '2 breaths', [body.mouth, `<b>${body.blow}</b>`, "Didn't rise? Tilt the head again, then go back to pushing."])}
    </ol>
    <ul class="cpr-steps">
      <li><b>When to start:</b> they don't respond, and they aren't breathing or are only gasping. Lay them on their back on something firm.</li>
      <li><b>On the phone with ${prefs.number}?</b> Do what they say. A call can mute the beat, but the number on the screen keeps going.</li>
      <li><b>Don't stop</b> until help takes over or they start breathing.</li>
      <li><b>Tired?</b> Switch with someone about every 2 minutes.</li>
      <li><b>Someone else there?</b> Send them for an AED, the shock machine on the wall. Turn it on and it talks you through it.</li>
      <li><b>Scared to do breaths?</b> Pushing alone still helps. For a baby or child, breaths matter even more.</li>
    </ul>
    <p class="soft">From the American Heart Association (2025) and the Red Cross. This isn't a replacement for a CPR class. If ${prefs.number} tells you something different, do what they say.</p>
    <button class="link" data-act="back">${state.signs.length ? 'Back to the reaction' : 'Back to the start'}</button>
  </main>`;
}

function penScreen() {
  return `
  <main class="pen">
    <h1 tabindex="-1">EpiPen. 3 steps.</h1>
    <ol class="pen-steps">
      ${PEN.map((s, i) => `<li style="--card: ${s.bg}"><div class="pen-pic">${s.pic}${i === 2 ? '<button class="pen-count" data-act="count" aria-live="polite"><span data-count>Count with me</span></button>' : ''}</div><h2><span>${i + 1}</span>${s.title}</h2><p>${s.text}</p></li>`).join('')}
    </ol>
    <div class="pen-end">
      ${state.signs.length ? '<button class="solid" data-act="pen-used">I used it. Start the timer</button>' : ''}
      ${callButton(`Now call ${prefs.number}`, 'huge')}
      <p>Rub the spot for 10 seconds. Keep your fingers off the orange end the whole time.</p>
      <p>Little kid? Hold their leg still first.</p>
      <p><b>Not an EpiPen?</b> Other brands and nose sprays work differently. Follow the pictures on the label.</p>
      <p class="soft">From EpiPen's own instructions and FARE.</p>
    </div>
  </main>`;
}

let counting = 0;
let beatMove = null;
let ring = 0;
let pushing = false; // false while they get in position
let last = null;
function onBeat(s, again = false) {
  const { type, n, long, resting } = s;
  const label = $('[data-beat]');
  if (!label) { stopBeat(); return; }
  const first = last?.type === 'count';
  last = s;
  const block = $('.press-block');
  const body = BODIES[cprBody()];
  const put = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const push = type === 'push';
  const classes = $('.press').classList;
  classes.toggle('resting', resting);
  classes.toggle('waiting', !push && !resting);
  classes.toggle('digits', push || type === 'count');
  // The last 10 pushes count down to the breaths and say what to do next, so the stop isn't a surprise.
  const soon = push && state.breaths && n > WARN;
  $('.rise').style.transform = `scaleY(${soon ? (n - WARN) / 10 : 0})`;
  put($('[data-cue]'), push ? (soon ? `Breaths in ${31 - n}.` : 'Push with the beat.') : !resting ? 'Get ready.' : type === 'hands' || type === 'count' ? 'Back to pushing.' : 'Now 2 breaths.');
  put(label, { ready: body === BODIES.baby ? 'Head back a bit' : 'Tilt head back', blow: `${body === BODIES.baby ? 'Puff' : 'Blow'} ${n}`, out: 'Let it out', hands: 'Hands back on', place: 'Hands on chest' }[type] || String(n));
  put($('[data-now]'), type === 'ready' ? body.seal : soon ? `Next: ${lower(body.seal)}` : type === 'blow' || type === 'out' ? body.blow : body.deep);
  if (again) return;
  if (type === 'place') say('Hands on the chest.');
  if (type === 'count' && !resting) say(['', 'One', 'Two', 'Three'][n]);
  if (push && n === 1 && first) say('Push.');
  if (soon && n === WARN + 1) say('Ten more, then two breaths.');
  if (soon && n === 27) say('Get ready.');
  if (type === 'ready') say(body.say);
  if (type === 'blow') say(n === 2 ? 'Again.' : body === BODIES.baby ? 'Small puff.' : 'Blow.');
  if (type === 'hands') say('Hands back on the chest.');
  if (!push) {
    // A bar fills up to show how long each part lasts.
    if (type !== 'count') $('.fill-up').animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: long * 1000 });
    return;
  }
  beatMove?.cancel();
  beatMove = block.animate(
    { transform: ['translate3d(0, 0, 0)', 'translate3d(0, 2.25rem, 0)', 'translate3d(0, 0, 0)'], offset: [0, 0.2, 1], easing: ['cubic-bezier(0.3, 0, 0.2, 1)', 'cubic-bezier(0.3, 0, 0.4, 1)'] },
    { duration: 500 },
  );
  if (calm) return;
  const rings = [...app.querySelectorAll('.ring')];
  rings[ring = (ring + 1) % rings.length].animate({ transform: ['scale(1)', 'scale(1.5, 1.9)'], opacity: [0.75, 0] }, { duration: 1500, easing: 'cubic-bezier(0.1, 0.6, 0.3, 1)' });
}

// ---------- motion ----------

let opened = false;
function arrive(screen) {
  // No intro. The page is just there, ready to tap. The logo blinks once.
  if (!opened) setTimeout(() => document.body.classList.remove('first'), 1500);
  opened = true;
  if (calm) return;
  if (screen === 'emergency') {
    wordsIn($('.shout'), { step: 45, from: 'translate3d(0, 0.7em, 0)' });
    if (innerWidth >= 1088) $('.alarm-rest').animate({ transform: ['translate3d(100%, 0, 0)', 'none'] }, { duration: 650, easing: SETTLE });
  } else if (screen === 'watch') {
    wordsIn($('h1'), { step: 35 });
    if (innerWidth >= 1088) $('.alarm-rest').animate({ transform: ['translate3d(100%, 0, 0)', 'none'] }, { duration: 650, easing: SETTLE });
  } else if (screen === 'cpr' || screen === 'pen') {
    // Nothing here moves on its own. It has to be readable right away.
  } else if (screen !== 'ask') {
    blurIn($('.card'), 'translate3d(0, 24vh, 0)', { duration: 620, copies: 4, shutter: 7 });
  }
}

// The tapped row turns into the next screen: a flat block of color that opens
// from the exact spot you touched. The screen itself is drawn on a plain timer,
// so it shows up even if the animation doesn't.
let turning = 0;
function reveal(from, draw) {
  const next = assess(state.signs).level;
  if (calm || !from) { draw(); return; }
  document.querySelectorAll('.slab, .rider').forEach((old) => old.remove());
  const { left, top, width, height } = from.getBoundingClientRect();
  const art = from.querySelector('.art');
  const spot = art?.getBoundingClientRect();
  const slab = document.createElement('div');
  slab.className = 'slab';
  slab.style.background = COLORS[next];
  document.body.append(slab);
  if (art) {
    const rider = art.cloneNode(true);
    rider.className = 'rider';
    Object.assign(rider.style, { left: `${spot.left}px`, top: `${spot.top}px`, width: `${spot.width}px`, height: `${spot.height}px` });
    document.body.append(rider);
  }
  slab.animate([
    { transform: `translate3d(${left}px, ${top}px, 0) scale(${width / innerWidth}, ${height / innerHeight})` },
    { transform: 'none' },
  ], { duration: 300, easing: RAMP, fill: 'both' });
  clearTimeout(turning);
  turning = setTimeout(() => {
    draw();
    document.querySelectorAll('.slab, .rider').forEach((old) => old.remove());
    const land = $('.spot');
    if (!land || !spot) return;
    const to = land.getBoundingClientRect();
    blurIn(land, `translate3d(${spot.left - to.left}px, ${spot.top - to.top}px, 0) scale(${spot.width / to.width})`, { duration: 620, fade: false, copies: 5, shutter: 18 });
  }, 300);
}

// ---------- drawing ----------

const DEPTH = { ask: 0, check1: 0.1, check2: 0.2, check3: 0.3, check4: 0.4, watch: 1, emergency: 1, 'card-red': 2, 'card-watch': 2, pen: 3, cpr: 4 };
function render({ focus = false } = {}) {
  const result = assess(state.signs);
  if (result.level === 'none') state.view = 'main';

  let screen = 'ask';
  let html;
  if (state.cpr) {
    screen = 'cpr';
    html = cprScreen();
  } else if (state.pen) {
    screen = 'pen';
    html = penScreen();
  } else if (state.check) {
    screen = `check${state.check}`;
    html = state.check > STEPS.length ? nothingScreen() : checkScreen();
  } else if (state.view === 'list') {
    html = askScreen();
  } else if (state.view === 'card') {
    screen = result.level === 'emergency' ? 'card-red' : 'card-watch';
    html = cardScreen(result);
  } else if (result.level === 'emergency') {
    screen = 'emergency';
    html = emergencyScreen(result);
  } else if (result.level === 'watch') {
    screen = 'watch';
    html = watchScreen(result);
  } else {
    html = askScreen();
  }

  const changed = shown !== screen;
  // Each new screen is one step in the phone's history, so swiping back works too.
  if (changed && shown && DEPTH[screen] > DEPTH[shown]) history.pushState({ step: screen }, '');
  const typing = $('#say')?.value;
  shown = screen;
  if (screen !== 'cpr') stopBeat();
  document.body.dataset.screen = screen;
  document.querySelector('meta[name="theme-color"]').content = COLORS[screen];
  topEl.innerHTML = header(screen);
  app.innerHTML = html;
  if (!changed && typing) $('#say').value = typing;
  if (changed) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus && changed) $('h1')?.focus({ preventScroll: true });
  save();
  if (changed) arrive(screen);
}

function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('p');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 3500);
}

/** Every new set of signs goes through here, tapped or typed. */
function setSigns(ids, from) {
  // In the step-by-step check, small signs just get marked. A serious one, or two small ones, moves on.
  if (state.check) {
    if (assess(ids).level !== 'emergency') { state.signs = ids; if (ids.length) state.startedAt ??= Date.now(); render(); $(`[data-sign="${from?.dataset.sign}"]`)?.focus({ preventScroll: true }); return; }
    state.check = 0;
  }
  // From the list, taking a sign off keeps you on the list. Adding one moves you on.
  const list = state.view === 'list';
  const added = ids.length > state.signs.length;
  const before = list ? 'none' : assess(state.signs).level;
  state.signs = ids;
  if (list && !added) { if (!ids.length) state.view = 'main'; render(); return; }
  state.view = 'main';
  if (ids.length) state.startedAt ??= Date.now();
  const after = assess(ids).level;
  if (after === 'emergency' && before !== 'emergency') {
    state.redAt = Date.now();
    navigator.vibrate?.([200, 100, 200]);
    keepAwake();
    // Must run inside the tap, or phones block the sound.
    if (spokenFor !== 'emergency') say(`This could be a severe allergic reaction. If there's an EpiPen, use it now. Then call ${spokenNumber()}.`);
    spokenFor = 'emergency';
  }
  if (after !== before && after !== 'none') { reveal(from, () => render({ focus: true })); return; }
  if (after === before && after !== 'none') { addSign(from); return; }
  render({ focus: true });
}

// Adding a second or third sign keeps the page still. Only the small parts that changed move.
function addSign(from) {
  const result = assess(state.signs);
  const id = from?.dataset?.sign;
  const old = new Set([...app.querySelectorAll('[data-seen]')].map((el) => el.dataset.seen));
  render();
  if (!id) return;
  const button = $(`[data-sign="${id}"]`);
  button?.focus({ preventScroll: true });
  const chip = $(`[data-seen="${id}"]`);
  if (!calm && chip && !old.has(id) && button) {
    const a = button.querySelector('.art').getBoundingClientRect();
    const b = chip.getBoundingClientRect();
    blurIn(chip, `translate3d(${a.left - b.left}px, ${a.top - b.top}px, 0) scale(${a.width / b.width})`, { duration: 560, fade: false, copies: 4, shutter: 14 });
  }
  document.getElementById('status').textContent = result.signs.some((s) => s.id === id) ? 'Added to the card' : 'Taken off the card';
}

function hear(found) {
  heard = found;
  $('.heard').innerHTML = heardHTML();
  if (!calm) $('.heard').animate({ opacity: [0, 1], transform: ['translate3d(0, 0.75rem, 0)', 'none'] }, { duration: 380, easing: SETTLE });
}

/** One step back: CPR or the card to the reaction, the reaction to the list of signs. */
function goBack() {
  window.speechSynthesis?.cancel();
  if (state.cpr) state.cpr = false;
  else if (state.pen) state.pen = false;
  else if (state.check) { state.check = state.check > STEPS.length ? 0 : state.check - 1; if (!state.check && state.signs.length) state.view = 'list'; }
  else if (state.view === 'card') { state.view = 'main'; state.flipped = false; }
  else if (state.signs.length && state.view !== 'list') state.view = 'list';
  else return;
  leave(() => render({ focus: true }));
}
addEventListener('popstate', goBack);

// The screen you're leaving slides down and off, and the last one is already there.
function leave(draw) {
  if (calm) { draw(); return; }
  const slab = document.createElement('div');
  slab.className = 'slab';
  slab.style.background = COLORS[shown];
  draw();
  document.body.append(slab);
  slab.animate({ transform: ['none', 'translate3d(0, 101%, 0)'] }, { duration: 420, easing: RAMP, fill: 'both' });
  setTimeout(() => slab.remove(), 420);
}

const actions = {
  check() { state.check = 1; state.signs = []; state.againAt = null; heard = null; render({ focus: true }); say(STEPS[0].say); },
  next(el) {
    if (state.check < STEPS.length) { state.check += 1; render({ focus: true }); say(STEPS[state.check - 1].say); return; }
    if (state.signs.length) { state.check = 0; state.view = 'main'; keepAwake(); reveal(el, () => render({ focus: true })); return; }
    state.check += 1; state.againAt = Date.now() + WAIT * 1000; keepAwake();
    render({ focus: true });
    say(`No clear signs yet. Stay with them, and check again in 5 minutes. If something feels wrong, call ${spokenNumber()}.`);
  },
  show() { state.view = 'card'; keepAwake(); render({ focus: true }); },
  back() {
    // The phone's own back swipe and this button do the same thing.
    if (history.state?.step) history.back(); else goBack();
  },
  top() { window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); },
  resume(el) { state.view = 'main'; reveal(el, () => render({ focus: true })); },
  flip() {
    state.flipped = !state.flipped;
    $('.card').classList.toggle('flipped', state.flipped);
    // Upside down, the top of the card is at the bottom of the page.
    window.scrollTo({ top: state.flipped ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
    save();
  },
  lang(el) { state.lang = el.dataset.lang; render(); document.querySelector(`[data-lang="${state.lang}"]`)?.focus({ preventScroll: true }); },
  epi() { state.epiAt = Date.now(); render(); },
  pen() {
    state.pen = true;
    render({ focus: true });
    say('Pull off the blue cap. Push the orange end hard into the outer thigh, until it clicks. Hold for 3 seconds.');
  },
  count() {
    const el = $('[data-count]');
    clearInterval(counting);
    let n = 0;
    const tick = () => {
      n += 1;
      if (n > 3 || !el.isConnected) { clearInterval(counting); if (el.isConnected) el.textContent = 'Done. Pull it out.'; if (n > 3) say('Done. Pull it out. Now call for help.'); return; }
      el.textContent = n;
      navigator.vibrate?.(60);
      say(String(n));
      if (!calm) el.animate({ transform: ['scale(1.25)', 'none'] }, { duration: 420, easing: SETTLE });
    };
    tick();
    counting = setInterval(tick, 1000);
  },
  'pen-used'() { state.epiAt = Date.now(); actions.back(); },
  body(el) { state.body = el.dataset.body; render(); if (pushing && last) { onBeat(last, true); say(`${BODIES[state.body].place[2]}`); } else say(BODIES[state.body].ready); },
  breaths() { state.breaths = !state.breaths; setBreaths(state.breaths); render(); if (pushing && last) onBeat(last, true); },
  'is-this'() { const card = loadCard(); state.who = card.name; render(); document.getElementById('status').textContent = 'Filled in'; },
  'undo-epi'() { state.epiAt = null; render(); },
  text() {
    // Opens the phone's own messages app with the facts filled in. Nothing sends until they press send.
    const to = (loadCard()?.phone || '').replace(/[^\d+]/g, '');
    location.href = `sms:${to}?&body=${encodeURIComponent(textMessage())}`;
  },
  'use-heard'(el) {
    if (heard.food) state.food ||= heard.food;
    const ids = heard.signs;
    heard = null;
    setSigns(ids, el);
  },
  cpr() {
    state.cpr = true;
    navigator.vibrate?.(80);
    keepAwake();
    stopBeat();
    pushing = false;
    render({ focus: true });
    wakeSound();
    say(BODIES[cprBody()].ready);
  },
  push() {
    pushing = true; last = null;
    render();
    // Runs inside the tap, so the phone lets the sound play.
    startBeat(onBeat, prefs.muted, state.breaths);
  },
  mute() { prefs.muted = !prefs.muted; setQuiet(prefs.muted); if (prefs.muted) window.speechSynthesis?.cancel(); topEl.innerHTML = header(shown); save(); },
  practice() { prefs.practice = !prefs.practice; actions.restart(); window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); },
  restart() { window.speechSynthesis?.cancel(); spokenFor = ''; heard = null; state = fresh(); render(); },
  call() { window.speechSynthesis?.cancel(); },
  'practice-call'() { window.speechSynthesis?.cancel(); toast(`Practice only. For real, this calls ${prefs.number}.`); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-sign],[data-act],[data-ask],[data-unhear]');
  if (!el) return;
  const { sign, act, ask, unhear } = el.dataset;
  if (sign) setSigns(state.signs.includes(sign) ? state.signs.filter((s) => s !== sign) : [...state.signs, sign], el);
  else if (act) actions[act]?.(el);
  else if (ask) hear({ signs: [], food: '', answers: QUESTIONS.filter((q) => q.id === ask) });
  else if (unhear) hear({ ...heard, signs: heard.signs.filter((s) => s !== unhear) });
});

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const box = $('#say');
  if (!box.value.trim()) { box.focus(); return; }
  box.blur();
  hear(understand(box.value));
});

app.addEventListener('input', (e) => {
  const key = e.target.dataset.input;
  if (!key) return;
  const { value } = e.target;
  if (key === 'age') { state.age = e.target.value = value.replace(/\D/g, ''); save(); return; }
  if (key === 'food-text') { state.food = value.trim(); save(); return; }
  if (key === 'startPick') { state.startPick = value === '' ? '' : Number(value); state.startedAt = Date.now() - (state.startPick || 0) * 60000; }
  if (key === 'who') state.who = value;
  if (key === 'food') { state.otherFood = value === 'other'; state.food = value === 'other' ? '' : value; }
  render();
  $(state.otherFood && key === 'food' ? '[data-input="food-text"]' : `[data-input="${key}"]`)?.focus({ preventScroll: true });
});

document.getElementById('number').addEventListener('change', (e) => { prefs.number = e.target.value; try { localStorage.setItem('believe-me-number', prefs.number); } catch { /* private mode */ } render(); });

// Keep every clock on the screen true.
let toldSecond = false;
setInterval(() => {
  const put = (name, text) => {
    const el = $(`[data-live="${name}"]`);
    if (el && el.textContent !== text) el.textContent = text;
  };
  if (state.check > STEPS.length && state.againAt) {
    put('again', clock(againSeconds()));
    if (!againSeconds()) { state.againAt = null; navigator.vibrate?.([200, 100, 200]); say('Time to check them again.'); toast('Time to check them again'); }
  }
  if (state.cpr) put('cpr', clock(cprSeconds()));
  const times = cardTimes();
  put('started', times.started);
  if (!state.epiAt) { toldSecond = false; return; }
  put('clock', clock(epiSeconds()));
  put('advice', epiAdvice());
  put('epi', times.epi);
  if (epiSeconds() >= 300 && !toldSecond) { toldSecond = true; navigator.vibrate?.([200, 100, 200]); say('It has been 5 minutes since the EpiPen. If they are not better, use a second one.'); }
}, 1000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLock) { wakeLock = null; keepAwake(); }
});

// Drop ?practice from the address, so a bookmark or home screen icon always opens the real thing.
if (prefs.practice) history.replaceState(null, '', location.pathname + location.hash);

setupForm(document.querySelector('[data-mine]'), document.querySelector('[data-mine-note]'));
restore();
document.getElementById('number').innerHTML = NUMBERS.map((n) => `<option ${n === prefs.number ? 'selected' : ''}>${n}</option>`).join('');
render();

addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.installOffer = e; }, { once: true });

// The rest of the page: nice to have, never needed.
// It waits until the signs have landed, so nothing competes with them.
setTimeout(() => { import('./more.js?v=0102014651').catch(() => {}); }, 650);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
