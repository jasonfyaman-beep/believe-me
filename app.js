import { SIGNS, assess } from './rules.js?v=1228173733';
import { character, mascot } from './characters.js?v=1228173733';

const FOODS = ['Peanuts', 'Tree nuts', 'Milk', 'Egg', 'Fish', 'Shellfish', 'Wheat', 'Soy', 'Sesame'];
const PEOPLE = ['My sister', 'My brother', 'My friend', 'My parent', 'My child', 'Me'];
const STARTS = [[0, 'Just now'], [5, '5 min ago'], [10, '10 min ago'], [20, '20+ min ago']];
const NUMBERS = ['911', '112', '999'];
const STORE = 'believe-me-v1';
const COLORS = { ask: '#FFFFFF', emergency: '#B81029', watch: '#FFD23F', 'card-red': '#B81029', 'card-watch': '#FFD23F' };

const app = document.getElementById('app');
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

function topbar() {
  return `
  <header class="top">
    <span class="brand">${mascot()}Believe Me</span>
    <span class="top-actions">
      <button class="quiet" data-act="mute" aria-pressed="${prefs.muted}">${prefs.muted ? 'Sound off' : 'Sound on'}</button>
      ${prefs.practice ? '' : '<button class="quiet" data-act="practice">Practice</button>'}
    </span>
  </header>
  ${prefs.practice ? '<p class="practice" role="status">Practice mode. Calls are off. <button data-act="practice">Stop</button></p>' : ''}`;
}

function signButtons(list) {
  return `<div class="signs">${list.map((s) => `
    <button class="sign ${s.level}" data-sign="${s.id}" aria-pressed="${state.signs.includes(s.id)}">${character(s.id)}<span>${s.label}</span></button>`).join('')}</div>`;
}

const chips = (name, options, current) => `<div class="chips">${options.map(([value, label]) => `
  <button class="chip" data-set="${name}" data-value="${esc(value)}" aria-pressed="${String(current) === String(value)}">${esc(label)}</button>`).join('')}</div>`;

function details() {
  const foodIsCustom = state.food && !FOODS.includes(state.food);
  return `
  <section class="details" aria-label="Details for the card">
    <h2>Fill in the card</h2>
    <p>Skip anything you're not sure about.</p>
    <h3>${mascot()}<span>What did they eat?</span></h3>
    ${chips('food', FOODS.map((f) => [f, f]), state.food)}
    <input class="field" data-input="food" maxlength="40" placeholder="Something else" aria-label="Something else they ate" value="${foodIsCustom ? esc(state.food) : ''}">
    <h3>${mascot()}<span>Who is it?</span></h3>
    ${chips('who', PEOPLE.map((p) => [p, p]), state.who)}
    <label class="age">Age <input class="field" data-input="age" inputmode="numeric" maxlength="3" value="${esc(state.age)}"></label>
    <h3>${mascot()}<span>When did it start?</span></h3>
    ${chips('startPick', STARTS, state.startPick)}
    <h3>${mascot()}<span>What else do you see?</span></h3>
    ${signButtons(SIGNS)}
  </section>`;
}

// ---------- screens ----------

function askScreen() {
  return `
  ${topbar()}
  <main>
    <h1 class="wipe"><span class="wipe-new">What's happening to them?</span></h1>
    <p class="lead">They ate something and now something's wrong. Tap the first thing you see.</p>
    ${signButtons(SIGNS.filter((s) => s.level === 'severe'))}
    <h2 class="split">Or something smaller</h2>
    ${signButtons(SIGNS.filter((s) => s.level === 'mild'))}
    <footer class="foot">
      <p>This can't diagnose anyone. If you're scared or unsure, call.</p>
      <label>Emergency number
        <select data-input="number">${NUMBERS.map((n) => `<option ${n === prefs.number ? 'selected' : ''}>${n}</option>`).join('')}</select>
      </label>
    </footer>
  </main>
  <div class="dock">${callButton(`Call ${prefs.number}`, 'small')}</div>`;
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
    <h1 class="shout" tabindex="-1">Call ${prefs.number} now.</h1>
    <p class="lead">${why}</p>
    <p class="epi">Have an EpiPen? Use it first, then call.</p>
    ${callButton(`Call ${prefs.number}`)}
    <button class="show" data-act="show">Show them the card</button>
    <p class="permission">You don't need anyone's permission to call.</p>
    ${timing}
    ${details()}
    <button class="restart" data-act="restart">Start over</button>
  </main>`;
}

function watchScreen() {
  const more = SIGNS.filter((s) => !state.signs.includes(s.id));
  return `
  ${topbar()}
  <main>
    <h1 tabindex="-1">Stay with them and keep watching.</h1>
    <p class="lead">One small sign can turn serious fast. Tell an adult now, even if they brush it off.</p>
    <button class="show" data-act="show">Show them the card</button>
    <h2 class="split">Tap the second anything new starts</h2>
    ${signButtons(more)}
    <p class="unsure">Not sure? Call anyway.</p>
    ${details()}
    <button class="restart" data-act="restart">Start over</button>
  </main>
  <div class="dock">${callButton(`Call ${prefs.number}`, 'small')}</div>`;
}

function cardScreen(result) {
  const red = result.level === 'emergency';
  const who = [state.who || 'Someone here', state.age && `age ${state.age}`].filter(Boolean).join(', ');
  const signs = result.signs.map((s) => s.card);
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
  <main class="tag ${state.flipped ? 'flipped' : ''}">
    <div class="tag-band">
      <span class="hole" aria-hidden="true"></span>
      <h1 tabindex="-1">${red ? 'Signs of a severe allergic reaction' : 'This may be an allergic reaction'}</h1>
    </div>
    <dl>
      <div><dt>Who</dt><dd>${esc(who)}</dd></div>
      <div><dt>Ate</dt><dd>${esc(state.food || 'Not sure')}</dd></div>
      <div class="now"><dt>Now</dt><dd><ul>${signs.map((s) => `<li>${s}</li>`).join('')}</ul></dd></div>
      <div><dt>Started</dt><dd data-live="started">${startedText()}</dd></div>
    </dl>
    <p class="risk">${red ? 'This can become life-threatening in minutes.' : 'This can get worse fast.'}</p>
    <ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p class="source">From the FARE Food Allergy &amp; Anaphylaxis Emergency Care Plan and the American Red Cross</p>
  </main>
  <div class="dock tag-dock">
    <button class="tool" data-act="back">Back</button>
    <button class="tool" data-act="flip">Flip to face them</button>
    ${callButton(`Call ${prefs.number}`, 'small')}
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
  if (changed) window.scrollTo(0, 0);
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
  flip() { state.flipped = !state.flipped; render(); },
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
render();

// Everything above works without this. The animation is a bonus, never a requirement.
import('./play.js?v=1228173733').then((m) => m.start()).catch(() => {});

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
