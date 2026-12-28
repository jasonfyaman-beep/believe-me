import { SIGNS, assess } from './rules.js?v=1228182825';
import { shape } from './shapes.js?v=1228182825';

const FOODS = ['Peanuts', 'Tree nuts', 'Milk', 'Egg', 'Fish', 'Shellfish', 'Wheat', 'Soy', 'Sesame'];
const PEOPLE = ['My sister', 'My brother', 'My friend', 'My parent', 'My child', 'Me'];
const STARTS = [[0, 'Just now'], [5, '5 min ago'], [10, '10 min ago'], [20, '20+ min ago']];
const NUMBERS = ['911', '112', '999'];
const STORE = 'believe-me-v1';
const COLORS = { ask: '#F8F8F5', emergency: '#D3122E', watch: '#FFD54A', 'card-red': '#D3122E', 'card-watch': '#FFD54A' };

const app = document.getElementById('app');
const root = document.documentElement;
const params = new URLSearchParams(location.search);

const fresh = () => ({
  signs: [], food: '', who: '', age: '', startedAt: null, startPick: 0,
  view: 'ask', flipped: false, openedAt: Date.now(), redAt: null,
});

let state = fresh();
// Practice mode is never saved, so calls can't stay off by accident.
let prefs = { practice: params.has('practice'), muted: false, number: '911' };
let spokenFor = '';
let wakeLock = null;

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
    if (saved?.state && Date.now() - saved.savedAt < 60 * 60000) state = { ...fresh(), ...saved.state };
  } catch { /* nothing saved */ }
}

function minutesAgo() {
  if (!state.startedAt) return 0;
  return Math.max(0, Math.floor((Date.now() - state.startedAt) / 60000));
}

function startedText() {
  const m = minutesAgo();
  if (state.startPick === 20) return `More than ${m} minutes ago`;
  if (m < 1) return 'Just now';
  return `${m} minute${m === 1 ? '' : 's'} ago`;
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

const callButton = (label, cls = '') => prefs.practice
  ? `<button class="call ${cls}" data-act="practice-call">${label}</button>`
  : `<a class="call ${cls}" href="tel:${prefs.number}" data-act="call">${label}</a>`;

const ICON = {
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>',
  muted: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  flip: '<path d="M7 4v15M7 19l-3-3M7 19l3-3M17 20V5M17 5l-3 3M17 5l3 3"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[name]}</svg>`;

function topbar() {
  return `
  <header class="top">
    <span class="brand"><span data-slot="mascot">${shape('mascot')}</span>Believe Me</span>
    <span class="top-actions">
      ${prefs.practice
        ? '<button class="mini on" data-act="practice">Stop practice</button>'
        : '<button class="mini" data-act="practice">Practice</button>'}
      <button class="round" data-act="mute" aria-label="${prefs.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'}">${icon(prefs.muted ? 'muted' : 'sound')}</button>
    </span>
  </header>
  ${prefs.practice ? '<p class="practice" role="status">Practice mode. Calls are off.</p>' : ''}`;
}

const pressed = (s) => `aria-pressed="${state.signs.includes(s.id)}"`;

const tile = (s) => `
  <button class="tile" data-sign="${s.id}" ${pressed(s)}>
    <span class="art" data-slot="${s.id}">${shape(s.id)}</span><span class="name">${s.label}</span>
  </button>`;

const row = (s) => `
  <button class="row" data-sign="${s.id}" ${pressed(s)}>
    <span class="art" data-slot="${s.id}">${shape(s.id)}</span><span class="words"><span class="name">${s.label}</span><span class="sub">${s.sub}</span></span>
  </button>`;

function signList(list) {
  const severe = list.filter((s) => s.level === 'severe');
  const mild = list.filter((s) => s.level === 'mild');
  return `
  ${severe.length ? `<div class="tiles">${severe.slice(0, 3).map(tile).join('')}</div>` : ''}
  ${severe.length > 3 ? `<div class="rows">${severe.slice(3).map(row).join('')}</div>` : ''}
  ${mild.length ? `<h2 class="smaller">Smaller signs</h2><div class="rows">${mild.map(row).join('')}</div>` : ''}`;
}

const chips = (name, options, current) => `<div class="chips">${options.map(([value, label]) => `
  <button class="chip" data-set="${name}" data-value="${esc(value)}" aria-pressed="${String(current) === String(value)}">${esc(label)}</button>`).join('')}</div>`;

const asks = (text) => `<h3 class="asks">${shape('mascot')}<span>${text}</span></h3>`;

function details() {
  const foodIsCustom = state.food && !FOODS.includes(state.food);
  return `
  <section class="details" aria-label="Details for the card">
    <h2>Fill in the card</h2>
    <p class="hint">Skip anything you're not sure about.</p>
    ${asks('What did they eat?')}
    ${chips('food', FOODS.map((f) => [f, f]), state.food)}
    <input class="field" data-input="food" maxlength="40" placeholder="Something else" aria-label="Something else they ate" value="${foodIsCustom ? esc(state.food) : ''}">
    ${asks('Who is it?')}
    ${chips('who', PEOPLE.map((p) => [p, p]), state.who)}
    <label class="age">Age <input class="field" data-input="age" inputmode="numeric" maxlength="3" value="${esc(state.age)}"></label>
    ${asks('When did it start?')}
    ${chips('startPick', STARTS, state.startPick)}
    ${asks('What else do you see?')}
    ${signList(SIGNS)}
    <button class="restart" data-act="restart">Start over</button>
  </section>`;
}

// ---------- screens ----------

function askScreen() {
  return `
  <div class="window">
    ${topbar()}
    <main>
      <h1>What do you see?</h1>
      ${signList(SIGNS)}
      <div class="foot">
        <p>This can't diagnose anyone. If you're scared or unsure, call.</p>
        <label>Emergency number <select data-input="number">${NUMBERS.map((n) => `<option ${n === prefs.number ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
    </main>
    <div class="dock">${callButton(`Call ${prefs.number}`)}</div>
  </div>`;
}

function emergencyScreen(result) {
  const first = result.signs.find((s) => s.level === 'severe');
  const why = first
    ? `${first.card} after eating can be a severe allergic reaction.`
    : 'Signs in two parts of the body can be a severe allergic reaction.';
  const timing = prefs.practice && state.redAt
    ? `<p class="timing">Red screen in ${((state.redAt - state.openedAt) / 1000).toFixed(1)} seconds</p>` : '';
  return `
  ${topbar()}
  <main>
    <h1 class="shout" tabindex="-1"><span>Call ${prefs.number}</span> <span>now.</span></h1>
    <p class="lead">${why}</p>
    <p class="epi">Have an EpiPen? Use it first, then call.</p>
    ${callButton(`Call ${prefs.number}`, 'huge')}
    <button class="show" data-act="show">Show them the card</button>
    <p class="permission">You don't need anyone's permission to call.</p>
    ${timing}
    ${details()}
  </main>`;
}

function watchScreen() {
  return `
  ${topbar()}
  <main>
    <h1 tabindex="-1">Stay with them and keep watching.</h1>
    <p class="lead">One small sign can turn serious fast. Tell an adult now, even if they brush it off.</p>
    <button class="show" data-act="show">Show them the card</button>
    <section class="more">
      <h2>Tap the second anything new starts</h2>
      ${signList(SIGNS.filter((s) => !state.signs.includes(s.id)))}
    </section>
    ${details()}
  </main>
  <div class="dock">${callButton(`Not sure? Call ${prefs.number}`)}</div>`;
}

function cardScreen(result) {
  const red = result.level === 'emergency';
  const who = [state.who || 'Someone here', state.age && `age ${state.age}`].filter(Boolean).join(', ');
  const steps = red
    ? ['Use an EpiPen now if there is one.',
       `Call ${prefs.number}. Say "anaphylaxis."`,
       'Lie down, legs up. Sit up if breathing is hard.',
       'Go to the ER, even if it gets better.']
    : ['Stay with them. Do not leave them alone.',
       'Tell their parents or emergency contact.',
       'Follow their allergy plan if a doctor gave them one.',
       `Any new or worse sign: use an EpiPen if there is one and call ${prefs.number}.`];
  return `
  <main class="card ${state.flipped ? 'flipped' : ''}">
    <p class="card-brand">${shape('mascot')}Believe Me</p>
    <h1 tabindex="-1">${red ? 'Signs of a severe allergic reaction' : 'This may be an allergic reaction'}</h1>
    <ul class="now">${result.signs.map((s) => `<li>${shape(s.id)}<span>${s.card}</span></li>`).join('')}</ul>
    <dl>
      <div><dt>Who</dt><dd>${esc(who)}</dd></div>
      <div><dt>Ate</dt><dd>${esc(state.food || 'Not sure')}</dd></div>
      <div><dt>Started</dt><dd data-live="started">${startedText()}</dd></div>
    </dl>
    <p class="risk">${red ? 'This can become life-threatening in minutes.' : 'This can get worse fast.'}</p>
    <ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p class="source">From the FARE Food Allergy &amp; Anaphylaxis Emergency Care Plan and the American Red Cross</p>
  </main>
  <div class="dock card-dock">
    <button class="round big" data-act="back" aria-label="Back">${icon('back')}</button>
    <button class="tool" data-act="flip">Flip to face them</button>
    ${callButton(`Call ${prefs.number}`)}
  </div>`;
}

// ---------- drawing ----------

function render({ focus = false } = {}) {
  const result = assess(state.signs);
  if (result.level === 'none') state.view = 'ask';

  let screen = 'ask';
  let html;
  if (state.view === 'card') {
    screen = result.level === 'emergency' ? 'card-red' : 'card-watch';
    html = cardScreen(result);
  } else if (result.level === 'emergency') {
    screen = 'emergency';
    html = emergencyScreen(result);
  } else if (result.level === 'watch') {
    screen = 'watch';
    html = watchScreen();
  } else {
    html = askScreen();
  }

  const changed = document.body.dataset.screen !== screen;
  document.body.dataset.screen = screen;
  document.querySelector('meta[name="theme-color"]').content = COLORS[screen];
  app.innerHTML = html;
  if (changed) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus && changed) app.querySelector('h1')?.focus({ preventScroll: true });
  save();
  if (changed) document.dispatchEvent(new CustomEvent('screen', { detail: screen }));
}

// The new color grows out of the exact spot that was tapped.
function reveal(point, draw) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || calm || !point) return draw();
  document.documentElement.style.setProperty('--x', `${point.x}px`);
  document.documentElement.style.setProperty('--y', `${point.y}px`);
  document.documentElement.dataset.reveal = '';
  const t = document.startViewTransition(draw);
  t.finished.finally(() => delete document.documentElement.dataset.reveal);
}

function tapSign(id, point) {
  const before = assess(state.signs).level;
  state.signs = state.signs.includes(id) ? state.signs.filter((s) => s !== id) : [...state.signs, id];
  state.startedAt ??= Date.now();
  const after = assess(state.signs).level;
  if (after === 'emergency' && before !== 'emergency') {
    state.redAt = Date.now();
    navigator.vibrate?.([200, 100, 200]);
    keepAwake();
    // Must run inside the tap, or phones block the sound.
    if (spokenFor !== 'emergency') say(`This could be a severe allergic reaction. Call ${spokenNumber()} now.`);
    spokenFor = 'emergency';
  }
  if (after !== before && after !== 'none') reveal(point, () => render({ focus: true }));
  else render({ focus: true });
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

const actions = {
  show() { state.view = 'card'; keepAwake(); render({ focus: true }); },
  back() { state.view = 'main'; state.flipped = false; render({ focus: true }); },
  flip() {
    state.flipped = !state.flipped;
    app.querySelector('.card').classList.toggle('flipped', state.flipped);
    save();
  },
  mute() { prefs.muted = !prefs.muted; if (prefs.muted) window.speechSynthesis?.cancel(); render(); },
  practice() { prefs.practice = !prefs.practice; actions.restart(); },
  restart() { window.speechSynthesis?.cancel(); spokenFor = ''; state = fresh(); render(); },
  call() { window.speechSynthesis?.cancel(); },
  'practice-call'() { window.speechSynthesis?.cancel(); toast(`Practice only. For real, this calls ${prefs.number}.`); },
};

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-sign],[data-act],[data-set]');
  if (!el) return;
  if (el.dataset.sign) {
    const b = el.getBoundingClientRect();
    return tapSign(el.dataset.sign, { x: e.clientX || b.x + b.width / 2, y: e.clientY || b.y + b.height / 2 });
  }
  if (el.dataset.act) return actions[el.dataset.act]();
  const { set, value } = el.dataset;
  if (set === 'startPick') {
    state.startPick = Number(value);
    state.startedAt = Date.now() - state.startPick * 60000;
  } else {
    state[set] = state[set] === value ? '' : value;
  }
  render();
});

app.addEventListener('input', (e) => {
  const key = e.target.dataset.input;
  if (!key) return;
  if (key === 'number') { prefs.number = e.target.value; render(); return; }
  if (key === 'age') e.target.value = e.target.value.replace(/\D/g, '');
  state[key] = e.target.value.trim();
  if (key === 'food') {
    app.querySelectorAll('[data-set="food"]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.value === state.food)));
  }
  save();
});

// Links in the story can start practice mode without reloading the page.
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-practice]')) return;
  e.preventDefault();
  prefs.practice = true;
  actions.restart();
  document.dispatchEvent(new CustomEvent('go-top'));
});

// Keep "4 minutes ago" true while the card is up.
setInterval(() => {
  const live = app.querySelector('[data-live="started"]');
  if (live) live.textContent = startedText();
}, 5000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLock) { wakeLock = null; keepAwake(); }
});

// Drop ?practice from the address, so a bookmark or home screen icon always opens the real thing.
if (prefs.practice) history.replaceState(null, '', location.pathname + location.hash);

restore();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
// On a home screen, or in the middle of an emergency, there is no opening. Straight to the signs.
const film = assess(state.signs).level === 'none' && !calm && !installed && !location.hash;
if (film) root.classList.add('filming');
render();

// Everything above works without this. The animation is a bonus, never a requirement.
const giveUp = setTimeout(() => root.classList.remove('filming'), 2500);
import('./play.js?v=1228182825').then((m) => { clearTimeout(giveUp); m.start({ film, calm }); }).catch(() => root.classList.remove('filming'));

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
