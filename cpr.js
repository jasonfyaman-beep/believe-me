// CPR, one tap away. A steady beat you can hear, see and (on Android) feel.
// American Heart Association and Red Cross: push 100 to 120 times a minute, 30
// pushes then 2 breaths, about 1 second each, and never stop pushing for 10
// seconds or more. This runs at 110 a minute, and the stop for breaths uses
// almost all of the 10 seconds, so there's time to move to the head and back.
export const BPM = 110;
export const GAP = 60 / BPM;
// After you tap Start: time to put the phone down and get your hands in place.
export const LEAD = [['place', 2], ['count', 1, 3], ['count', 1, 2], ['count', 1, 1]];
// Move to the head, blow, let it out, blow, move back, then 2-1 at the speed of the pushes.
// The stop itself can't be longer, so the warning starts 10 pushes early (WARN) instead.
export const PAUSE = [['ready', 3.7], ['blow', 1, 1], ['out', 1.3], ['blow', 1, 2], ['hands', 1.2], ['count', GAP, 2], ['count', GAP, 1]];
export const WARN = 20;

let audio = null;
let timer = 0;
let next = 0;
let count = 0; // the push we're on, 1 to 30
let queue = []; // the countdown or the stop for breaths. Empty while pushing
let resting = false;
let clock = 0;
let startedAt = 0;
let quiet = false;
let breaths = true;

function tone(at, from, to, long, loud) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.linearRampToValueAtTime(to, at + long);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(quiet ? 0.0001 : loud, at + Math.min(0.12, long * 0.05));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + long + 0.02);
}

const now = () => (audio && audio.state === 'running' ? audio.currentTime : performance.now() / 1000);

/** Wakes the sound up early, from the tap that opens the screen, so the first beat isn't late. */
export function wakeSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  try { audio ??= Audio ? new Audio() : null; audio?.resume(); } catch { audio = null; }
}

/** What comes next, and how long until the thing after it. */
function step() {
  if (queue.length) {
    const [type, long, n = 0] = queue.shift();
    return { type, long, n, resting };
  }
  resting = false;
  count = (count % 30) + 1;
  if (count === 30 && breaths) { queue = [...PAUSE]; resting = true; }
  return { type: 'push', long: GAP, n: count, resting: false };
}

/** Must be called from a tap, or phones block the sound. onStep runs on every push, count and part of the breaths. */
export function startBeat(onStep, muted, withBreaths = true) {
  stopBeat();
  wakeSound();
  quiet = muted; breaths = withBreaths;
  startedAt = Date.now() + LEAD.reduce((sum, [, long]) => sum + long, 0) * 1000;
  count = 0; queue = [...LEAD]; resting = false;
  clock = now();
  next = clock + 0.05;
  let source = audio?.state;
  // Beats are booked slightly ahead on the audio clock, so a busy phone can't make them drift.
  const plan = () => {
    // The sound turned on or off: move to the other clock without losing our place.
    if (audio?.state !== source) { source = audio?.state; next = now() + Math.max(0.02, next - clock); }
    clock = now();
    if (next < clock - 0.3) next = clock + 0.05; // the phone was asleep: carry on, don't rush to catch up
    while (next < clock + 0.12) {
      const s = step();
      if (audio?.state === 'running') {
        const at = Math.max(next, clock);
        if (s.type === 'push') { const f = s.n === 1 ? 1175 : 880; tone(at, f, f, 0.09, 0.9); }
        if (s.type === 'count') tone(at, 587, 587, 0.09, 0.7);
        if (s.type === 'ready') tone(at, 660, 440, 0.4, 0.6);
        if (s.type === 'blow') tone(at, 330, 494, s.long, 0.35);
      }
      const mine = timer;
      setTimeout(() => { if (timer && (timer === mine || !mine)) { onStep(s); if (s.type === 'push' || s.type === 'count') navigator.vibrate?.(40); } }, Math.max(0, (next - clock) * 1000));
      next += s.long;
    }
  };
  timer = setInterval(plan, 25);
  plan();
}

export function stopBeat() { clearInterval(timer); timer = 0; }
export const setQuiet = (on) => { quiet = on; };
/** Turning breaths off in the middle of a stop goes back to pushing, with time to get your hands back. */
export function setBreaths(on) {
  breaths = on;
  if (!on && resting && queue.length > 2) { queue = PAUSE.slice(-3); next = now() + 0.05; }
}
export const beating = () => timer !== 0;
export const cprSeconds = () => (startedAt ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000)) : 0);
// A phone call or another app can turn the sound off. Turn it back on when they return.
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && timer) audio?.resume(); });
