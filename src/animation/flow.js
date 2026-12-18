export function initFlow(runtime) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('contact');
  const timeEl = document.getElementById('contact-time');
  const pad = (n) => String(n).padStart(2, '0');

  let shownTime = '';
  function clock() {                                         
    const d = new Date();
    const stamp = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    if (timeEl && stamp !== shownTime) { shownTime = stamp; timeEl.textContent = stamp; timeEl.dateTime = stamp; }
  }

  if (reduce) {
    contact?.classList.add('is-home');
    clock();
    runtime.interval(clock, 1000);
    return;
  }
  document.documentElement.classList.add('flowing');

  let seen = -1;
  function update() {
    const y = scrollY;
    if (y !== seen) {
      seen = y;
       
      if (hero) hero.style.setProperty('--out', (ease(clamp(y / (innerHeight * 1.1))) * 0.16).toFixed(4));
    }
  }
  if (window.MOTION) window.MOTION.on(update); else { runtime.listen(window, 'scroll', update, { passive: true }); update(); }
  clock();
  runtime.interval(clock, 1000);
}
