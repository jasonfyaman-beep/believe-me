// The feel of the whole site lives here.
// Moves creep, snap, then settle for a long time, and never fully stop.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** 0 to 1 while time runs from `start` for `length` seconds. */
export const span = (t, start, length) => clamp((t - start) / length);

/** Speed ramp: slow in, very fast middle, long settle. */
export function ramp(t, k = 13) {
  t = clamp(t);
  const e = t < 0.5 ? 0.5 * 2 ** (k * (2 * t - 1)) : 1 - 0.5 * 2 ** (k * (1 - 2 * t));
  const lo = 0.5 * 2 ** -k;
  return 0.95 * ((e - lo) / (1 - 2 * lo)) + 0.05 * t;
}
/** Starts fast, settles for a long time. */
export const out = (t, k = 9) => (1 - 2 ** (-k * clamp(t))) / (1 - 2 ** -k);
export const inOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };
