// CPR, one tap away. A steady beat you can hear, see and (on Android) feel.
// American Heart Association: push 100 to 120 times a minute. This runs at 110.
export const BPM = 110;
const GAP = 60 / BPM;

let audio = null;
let timer = 0;
let next = 0;
let count = 0;
let startedAt = 0;
let quiet = false;

function click(at, strong) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.setValueAtTime(strong ? 1175 : 880, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(quiet ? 0.0001 : 0.9, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + 0.1);
}

/** Must be called from a tap, or phones block the sound. onBeat(n) runs on every push, n from 1 to 30. */
export function startBeat(onBeat, muted) {
  stopBeat();
  quiet = muted;
  startedAt = Date.now();
  count = 0;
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
      count = (count % 30) + 1;
      const n = count;
      if (audio?.state === 'running') click(Math.max(next, clock), n === 1);
      setTimeout(() => { if (timer) { onBeat(n); navigator.vibrate?.(40); } }, Math.max(0, (next - clock) * 1000));
      next += GAP;
    }
  };
  timer = setInterval(plan, 25);
  plan();
}

export function stopBeat() { clearInterval(timer); timer = 0; }
export const setQuiet = (on) => { quiet = on; };
export const beating = () => timer !== 0;
export const cprSeconds = () => (startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0);
