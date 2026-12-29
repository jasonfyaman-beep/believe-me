// Smooth movement with real motion blur, and no libraries.
//
// Only transform and opacity ever move, so the phone's graphics chip does the
// work and nothing stutters. The blur is made the way a camera makes it: a few
// see-through copies of the same thing, each a few thousandths of a second apart.
// Fast movement spreads the copies into a smear. Slow movement stacks them back
// into one sharp shape.

export const SETTLE = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const RAMP = 'cubic-bezier(0.7, 0, 0.08, 1)';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;

/** Moves el from an offset to where it belongs. el needs a positioned parent. */
export function blurIn(el, from, { duration = 700, delay = 0, easing = SETTLE, copies = 5, shutter = 16, fade = true } = {}) {
  if (calm || !el) return;
  const path = [{ transform: from }, { transform: 'none' }];
  const time = { duration, easing, fill: 'backwards' };
  el.animate(path, { ...time, delay });
  if (fade) el.animate({ opacity: [0, 0.4, 1, 1], offset: [0, 0.08, 0.4, 1] }, { duration, delay, fill: 'backwards' });
  for (let i = 1; i <= copies; i++) {
    const ghost = el.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('ghost');
    Object.assign(ghost.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px` });
    el.parentNode.append(ghost);
    ghost.animate(path, { ...time, delay: delay + (shutter * i) / copies, fill: 'both' });
    ghost.animate({ opacity: [0, 0.3, 0], offset: [0, 0.08, 0.45] }, { duration, delay, fill: 'both' }).onfinish = () => ghost.remove();
  }
}

/** Splits text into words, so each one can arrive on its own. */
export function words(el) {
  if (el.dataset.split === undefined) {
    el.dataset.split = '';
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== 3) continue;
      const bits = node.textContent.split(/(\s+)/).map((t) => {
        if (!t.trim()) return document.createTextNode(t ? ' ' : '');
        const w = document.createElement('span');
        w.className = 'w';
        w.append(Object.assign(document.createElement('span'), { textContent: t }));
        return w;
      });
      node.replaceWith(...bits);
    }
  }
  return [...el.querySelectorAll('.w > span:not(.ghost)')];
}

export function wordsIn(el, { delay = 0, step = 55, from = 'translate3d(0, 0.9em, 0)', ...rest } = {}) {
  if (calm || !el) return;
  words(el).forEach((w, i) => blurIn(w, from, { delay: delay + i * step, duration: 800, copies: 4, ...rest }));
}

/** Runs once, the first time el is on screen. */
export function onSee(el, run, amount = 0.4) {
  if (!el) return;
  if (calm || !('IntersectionObserver' in window)) { run(); return; }
  const seen = new IntersectionObserver((list) => {
    if (list.some((e) => e.isIntersecting)) { seen.disconnect(); run(); }
  }, { threshold: amount });
  seen.observe(el);
}
