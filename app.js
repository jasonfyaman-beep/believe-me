import { SIGNS, assess } from './rules.js?v=1228191006';
import { shape } from './shapes.js?v=1228191006';
import { blurIn, wordsIn, RAMP, calm } from './motion.js?v=1228191006';

const FOODS = ['Peanuts', 'Tree nuts', 'Milk', 'Egg', 'Fish', 'Shellfish', 'Wheat', 'Soy', 'Sesame'];
const PEOPLE = ['My sister', 'My brother', 'My friend', 'My parent', 'My child', 'Me'];
const STARTS = [[0, 'Just now'], [5, '5 min ago'], [10, '10 min ago'], [20, '20+ min ago']];
const NUMBERS = ['911', '112', '999'];
const STORE = 'believe-me-v1';
const COLORS = { ask: '#FDFDFD', emergency: '#C8102E', watch: '#FFD23F', 'card-red': '#C8102E', 'card-watch': '#FFD23F' };

const app = document.getElementById('app');
const root = document.documentElement;
const params = new URLSearchParams(location.search);

const fresh = () => ({
  signs: [], food: '', who: '', age: '', startedAt: null, startPick: 0,
  view: 'ask', flipped: false, openedAt: Date.now(), redAt: null, epiAt: null,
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

const epiSeconds = () => Math.max(0, Math.floor((Date.now() - state.epiAt) / 1000));
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function epiText() {
  const m = Math.floor(epiSeconds() / 60);
  return m < 1 ? 'Used just now' : `Used ${m} minute${m === 1 ? '' : 's'} ago`;
}

// FARE and the Red Cross: a second dose can be given about 5 minutes after the first.
const epiAdvice = () => (epiSeconds() < 300
  ? 'Stay with them. If they aren\'t better at 5:00, they may need a second one.'
  : 'It\'s been 5 minutes. Not better, or worse again? Use a second EpiPen if you have one.');

// Plain facts, ready to text to a parent, a nurse, or whoever isn't in the room.
function textMessage() {
  const result = assess(state.signs);
  const lines = [
    result.level === 'emergency' ? 'This could be a severe allergic reaction.' : 'This may be an allergic reaction.',
    state.who && `Who: ${state.who}${state.age ? `, age ${state.age}` : ''}`,
    `Signs: ${result.signs.map((s) => s.card.toLowerCase()).join('; ')}`,
    state.food && `Ate: ${state.food}`,
    `Started: ${startedText().toLowerCase()}`,
    state.epiAt && `EpiPen: ${epiText().toLowerCase()}`,
    result.level === 'emergency' && `This needs ${prefs.number} now, even if it looks better.`,
  ];
  return lines.filter(Boolean).join('\n');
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
  text: '<path d="M5 5.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.500 3.500v-3.500H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/>',
  flip: '<path d="M7 4v15M7 19l-3-3M7 19l3-3M17 20V5M17 5l-3 3M17 5l3 3"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[name]}</svg>`;

function topbar({ story = false } = {}) {
  return `
  <header class="top">
    <span class="brand">${shape('mascot')}Believe Me</span>
    <span class="top-actions">
      ${story && !prefs.practice ? '<a class="nav" href="story.html">Story</a>' : ''}
      <button class="nav" data-act="practice">${prefs.practice ? 'Stop practice' : 'Practice'}</button>
      <button class="nav" data-act="mute" aria-label="${prefs.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'}">${icon(prefs.muted ? 'muted' : 'sound')}</button>
    </span>
  </header>
  ${prefs.practice ? '<p class="practice" role="status">Practice mode. Calls are off.</p>' : ''}`;
}

const pressed = (s) => `aria-pressed="${state.signs.includes(s.id)}"`;

const tile = (s) => `
  <button class="tile" data-sign="${s.id}" ${pressed(s)}>
    <span class="art">${shape(s.id)}</span><span class="name">${s.label}</span>
  </button>`;

const row = (s) => `
  <button class="row" data-sign="${s.id}" ${pressed(s)}>
    <span class="art">${shape(s.id)}</span><span class="words"><span class="name">${s.label}</span><span class="sub">${s.sub}</span></span>
  </button>`;

function signList(list) {
  const severe = list.filter((s) => s.level === 'severe');
  const mild = list.filter((s) => s.level === 'mild');
  return `
  ${severe.length ? `<div class="tiles">${severe.slice(0, 3).map(tile).join('')}</div>` : ''}
  ${severe.length > 3 ? `<div class="rows">${severe.slice(3).map(row).join('')}</div>` : ''}
  ${mild.length ? `<h2 class="smaller">Smaller signs</h2><div class="rows small">${mild.map(row).join('')}</div>` : ''}`;
}

const chips = (name, options, current) => `<div class="chips">${options.map(([value, label]) => `
  <button class="chip" data-set="${name}" data-value="${esc(value)}" aria-pressed="${String(current) === String(value)}">${esc(label)}</button>`).join('')}</div>`;

const asks = (text) => `<h3 class="asks">${text}</h3>`;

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
  ${topbar({ story: true })}
  <main class="ask">
    <h1><span>Allergic reaction?</span> <span>Tap what you see.</span></h1>
    <div class="list">${signList(SIGNS)}</div>
  </main>
  <div class="dock">${callButton(`Call ${prefs.number}`)}</div>
  <footer class="foot">
    <p>This can't diagnose anyone. If you're scared or unsure, call.</p>
    <label>Emergency number <select data-input="number">${NUMBERS.map((n) => `<option ${n === prefs.number ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <p><a href="story.html">Why I made this, how it works, and sources</a></p>
  </footer>`;
}

// What to do in the minutes before help gets there.
function whileYouWait() {
  return `
  <section class="wait" aria-label="Until help comes">
    <h2>Until help comes</h2>
    <div class="epi-box ${state.epiAt ? 'on' : ''}">
      ${state.epiAt ? `
        <p class="epi-clock"><span data-live="clock">${clock(epiSeconds())}</span><span>since the EpiPen</span></p>
        <p data-live="advice">${epiAdvice()}</p>
        <button class="undo" data-act="undo-epi">Undo</button>` : `
        <p class="epi-q">Used an EpiPen?</p>
        <p>Tap right when you use it. It starts a timer and goes on the card.</p>
        <button class="black" data-act="epi">We used it</button>`}
    </div>
    <ul class="todo">
      <li><b>Tell ${prefs.number}</b> "Someone is having anaphylaxis. They may need epinephrine." Then give the address.</li>
      <li><b>Lay them flat</b> with their legs up. Keep them warm.</li>
      <li><b>Hard to breathe?</b> Let them sit up.</li>
      <li><b>Throwing up?</b> Turn them on their side.</li>
      <li><b>Don't wait on Benadryl or an inhaler.</b> They don't stop a severe reaction.</li>
    </ul>
    <details class="how">
      <summary>How to use an EpiPen</summary>
      <ol>
        <li>Take it out of the clear tube.</li>
        <li>Make a fist around it, orange tip down. Pull the blue cap straight up.</li>
        <li>Push it hard into the middle of the outer thigh until it clicks. Hold for 3 seconds.</li>
        <li>Take it out. Rub the spot for 10 seconds.</li>
      </ol>
      <p>Different brand? Follow the pictures on its label.</p>
    </details>
  </section>`;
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
    <p class="lead"><span class="spot">${shape((first || result.signs[0]).id)}</span><span>${why}</span></p>
    <p class="epi">Have an EpiPen? Use it first, then call. <button class="how-link" data-act="how">How to use it</button></p>
    ${callButton(`Call ${prefs.number}`, 'huge')}
    <button class="show" data-act="show">Show them the card</button>
    <p class="permission">You don't need anyone's permission to call.</p>
    ${timing}
    <button class="send" data-act="text">${icon('text')}Text this to someone</button>
    <div class="below">${whileYouWait()}${details()}</div>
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
    <button class="send" data-act="text">${icon('text')}Text this to someone</button>
    ${details()}
  </main>
  <div class="dock">${callButton(`Not sure? Call ${prefs.number}`)}</div>`;
}

function cardScreen(result) {
  const red = result.level === 'emergency';
  const who = [state.who || 'Someone here', state.age && `age ${state.age}`].filter(Boolean).join(', ');
  const steps = red
    ? [state.epiAt ? 'EpiPen used. If they aren\'t better 5 minutes after, they may need a second.' : 'Use an EpiPen now if there is one.',
       `Call ${prefs.number}. Say "anaphylaxis."`,
       'Lie down, legs up. Sit up if breathing is hard.',
       'Go to the ER, even if it gets better.']
    : ['Stay with them. Do not leave them alone.',
       'Tell their parents or emergency contact.',
       'Follow their allergy plan if a doctor gave them one.',
       `Any new or worse sign: use an EpiPen if there is one and call ${prefs.number}.`];
  return `
  <main class="card ${state.flipped ? 'flipped' : ''}">
    <p class="brand">${shape('mascot')}Believe Me</p>
    <h1 tabindex="-1">${red ? 'Signs of a severe allergic reaction' : 'This may be an allergic reaction'}</h1>
    <ul class="now">${result.signs.map((s) => `<li>${shape(s.id)}<span>${s.card}</span></li>`).join('')}</ul>
    <dl>
      <div><dt>Who</dt><dd>${esc(who)}</dd></div>
      <div><dt>Ate</dt><dd>${esc(state.food || 'Not sure')}</dd></div>
      <div><dt>Started</dt><dd data-live="started">${startedText()}</dd></div>
      ${state.epiAt ? `<div><dt>EpiPen</dt><dd data-live="epi">${epiText()}</dd></div>` : ''}
    </dl>
    <p class="risk">${red ? 'This can become life-threatening in minutes.' : 'This can get worse fast.'}</p>
    <ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p class="source">From the FARE Food Allergy &amp; Anaphylaxis Emergency Care Plan and the American Red Cross</p>
  </main>
  <div class="dock card-dock">
    <button class="tool back" data-act="back" aria-label="Back">${icon('back')}</button>
    <button class="tool" data-act="flip">Flip to face them</button>
    ${callButton(`Call ${prefs.number}`)}
  </div>`;
}

// ---------- motion ----------

const $ = (q) => app.querySelector(q);

function arrive(screen) {
  if (calm) return;
  if (screen === 'emergency') {
    wordsIn($('.shout'), { step: 45, from: 'translate3d(0, 0.7em, 0)' });
  } else if (screen === 'watch') {
    wordsIn($('main > h1'), { step: 35 });
  } else if (screen === 'ask') {
    app.querySelectorAll('h1 > span').forEach((line, i) => wordsIn(line, { delay: i * 90, step: 45 }));
    // Every sign works from the first moment, even while its picture is still landing.
    app.querySelectorAll('.list .art').forEach((art, i) => blurIn(art, 'translate3d(0, 3.5rem, 0)', { delay: i * 22, duration: 750, copies: 3 }));
  } else {
    blurIn($('.card'), 'translate3d(0, 32vh, 0)', { duration: 700, copies: 6, shutter: 9 });
  }
}

// ---------- drawing ----------

let shown = '';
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

  const changed = shown !== screen;
  shown = screen;
  document.body.dataset.screen = screen;
  document.querySelector('meta[name="theme-color"]').content = COLORS[screen];
  app.innerHTML = html;
  if (changed) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus && changed) app.querySelector('h1')?.focus({ preventScroll: true });
  save();
  if (changed) arrive(screen);
}

// The tapped row turns into the next screen: a flat block of color that opens
// from the exact spot you touched. The screen itself is drawn on a plain timer,
// so it shows up even if the animation doesn't.
let turning = 0;
function reveal(from, draw) {
  const next = assess(state.signs).level;
  if (calm || !from) { draw(); return; }
  const { left, top, width, height } = from.getBoundingClientRect();
  const art = from.querySelector('.art');
  const spot = art.getBoundingClientRect();
  document.querySelectorAll('.slab, .rider').forEach((old) => old.remove());
  const slab = document.createElement('div');
  slab.className = 'slab';
  slab.style.background = COLORS[next];
  const rider = art.cloneNode(true);
  rider.className = 'rider';
  Object.assign(rider.style, { left: `${spot.left}px`, top: `${spot.top}px`, width: `${spot.width}px`, height: `${spot.height}px` });
  document.body.append(slab, rider);
  slab.animate([
    { transform: `translate3d(${left}px, ${top}px, 0) scale(${width / innerWidth}, ${height / innerHeight})` },
    { transform: 'none' },
  ], { duration: 300, easing: RAMP, fill: 'both' });
  clearTimeout(turning);
  turning = setTimeout(() => {
    draw();
    slab.remove();
    rider.remove();
    const land = app.querySelector('.spot');
    if (!land) return;
    const to = land.getBoundingClientRect();
    blurIn(land, `translate3d(${spot.left - to.left}px, ${spot.top - to.top}px, 0) scale(${spot.width / to.width})`, { duration: 620, fade: false, copies: 6, shutter: 20 });
  }, 300);
}

function tapSign(id, from) {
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
  if (after !== before && after !== 'none') reveal(from, () => { render({ focus: true }); });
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
  epi() { state.epiAt = Date.now(); render(); },
  'undo-epi'() { state.epiAt = null; render(); },
  how() {
    const el = app.querySelector('.how');
    el.open = true;
    el.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' });
  },
  text() {
    // Opens the phone's own messages app with the facts filled in. Nothing sends until they press send.
    const body = encodeURIComponent(textMessage());
    location.href = `sms:?&body=${body}`;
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
    return tapSign(el.dataset.sign, el);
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

// Keep every clock on the screen true.
let toldSecond = false;
setInterval(() => {
  const put = (name, text) => {
    const el = app.querySelector(`[data-live="${name}"]`);
    if (el && el.textContent !== text) el.textContent = text;
  };
  put('started', startedText());
  if (!state.epiAt) { toldSecond = false; return; }
  put('clock', clock(epiSeconds()));
  put('advice', epiAdvice());
  put('epi', epiText());
  if (epiSeconds() >= 300 && !toldSecond) { toldSecond = true; navigator.vibrate?.([200, 100, 200]); say('It has been 5 minutes since the EpiPen.'); }
}, 1000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLock) { wakeLock = null; keepAwake(); }
});

// Drop ?practice from the address, so a bookmark or home screen icon always opens the real thing.
if (prefs.practice) history.replaceState(null, '', location.pathname + location.hash);

restore();
render();

// Eyes follow the mouse. Phones skip this.
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let queued = false;
  addEventListener('pointermove', (e) => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const move = `translate(${((e.clientX / innerWidth - 0.5) * 7).toFixed(1)}px, ${((e.clientY / innerHeight - 0.5) * 5).toFixed(1)}px)`;
      app.querySelectorAll('.list .look').forEach((look) => { look.style.transform = move; });
    });
  }, { passive: true });
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
