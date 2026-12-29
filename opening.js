// The opening: the whole screen is red, then all of it pours into the Call 911 button.
//
// The red is on the page before any code runs, so there is never a white flash.
// Only one thing moves: a circle that shrinks. That's the easiest thing for a
// phone to draw, so it stays smooth. The real buttons are already underneath,
// and a tap goes straight through to them from the very first moment.
const DISC = 512;

export function opening(button, calm) {
  const cover = document.querySelector('.open');
  if (!cover) return;
  const end = () => cover.remove();
  const spot = button?.getBoundingClientRect();
  if (calm || !spot?.width || scrollY > 40) { end(); return; }

  const x = spot.left + spot.width / 2; const y = spot.top + spot.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  const disc = document.createElement('i');
  Object.assign(disc.style, { left: `${x - DISC / 2}px`, top: `${y - DISC / 2}px`, width: `${DISC}px`, height: `${DISC}px`, transform: `scale(${(reach * 2) / DISC})` });
  cover.prepend(disc);
  cover.style.background = 'none';

  const wait = Math.max(0, 260 - performance.now());
  const face = cover.querySelector('svg');
  face.animate({ transform: ['none', 'scale(0.72)'], opacity: [1, 0] }, { delay: wait, duration: 200, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)', fill: 'forwards' });
  const pour = disc.animate(
    { transform: [`scale(${(reach * 2) / DISC})`, 'scale(0)'] },
    { delay: wait, duration: 640, easing: 'cubic-bezier(0.62, 0.02, 0.12, 1)', fill: 'forwards' },
  );
  // The button takes the hit, then settles.
  button.animate({ transform: ['none', 'scale(1.16)', 'none'], offset: [0, 0.35, 1], easing: ['cubic-bezier(0.2, 0, 0.3, 1)', 'cubic-bezier(0.3, 0, 0.1, 1)'] }, { delay: wait + 330, duration: 460 });
  pour.onfinish = end;
  setTimeout(end, wait + 1200);
}
