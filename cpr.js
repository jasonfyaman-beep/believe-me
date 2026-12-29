// CPR, one tap away. A steady beat you can hear, see and (on Android) feel.
// American Heart Association: push 100 to 120 times a minute. This runs at 110,
// 30 pushes and then a short stop for 2 breaths. The stop is 6.3 seconds, because
// it should always stay under 10.
export const BPM = 110;
const GAP = 60 / BPM;
export const PAUSE = [['ready', 1.7], ['blow', 1], ['out', 1.1], ['blow', 1], ['out', 1.1], ['hands', 0.4]];

let audio = null;
let timer = 0;
let next = 0;
let count = 0; // the push we're on, 1 to 30
let rest = -1; // where we are in the stop for breaths, or -1 while pushing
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

/** What comes next, and how long until the thing after it. */
function step() {
  if (rest >= 0) {
    const [type, long] = PAUSE[rest];
    const now = { type, long, n: rest < 3 ? 1 : 2 };
    rest = rest + 1 < PAUSE.length ? rest + 1 : -1;
    return now;
  }
  count = (count % 30) + 1;
  if (count === 30 && breaths) rest = 0;
  return { type: 'push', long: GAP, n: count };
}

/** Must be called from a tap, or phones block the sound. onStep runs on every push and every part of the breaths. */
export function startBeat(onStep, muted, withBreaths = true) {
  stopBeat();
  quiet = muted; breaths = withBreaths;
  startedAt = Date.now();
  count = 0; rest = -1;
  const Audio = window.AudioContext || window.webkitAudioContext;
  try { audio ??= Audio ? new Audio() : null; audio?.resume(); } catch { audio = null; }
  const now = () => (audio && audio.state === 'running' ? audio.currentTime : performance.now() / 1000);
  let clock = now();
  next = clock + 0.15;
  let source = audio?.state;
  // Beats are booked slightly ahead on the audio clock, so a busy phone can't make them drift.
  const plan = () => {
    if (audio?.state !== source) { source = audio?.state; next = now() + 0.05; }
    clock = now();
    while (next < clock + 0.12) {
      const s = step();
      if (audio?.state === 'running') {
        const at = Math.max(next, clock);
        if (s.type === 'push') { const f = s.n === 1 ? 1175 : 880; tone(at, f, f, 0.09, 0.9); }
        if (s.type === 'blow') tone(at, 330, 494, s.long, 0.35);
      }
      setTimeout(() => { if (timer) { onStep(s); if (s.type === 'push') navigator.vibrate?.(40); } }, Math.max(0, (next - clock) * 1000));
      next += s.long;
    }
  };
  timer = setInterval(plan, 25);
  plan();
}

export function stopBeat() { clearInterval(timer); timer = 0; }
export const setQuiet = (on) => { quiet = on; };
/** Turning breaths off in the middle of one goes straight back to pushing. */
export function setBreaths(on) { breaths = on; if (!on) rest = -1; }
export const beating = () => timer !== 0;
export const cprSeconds = () => (startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0);
