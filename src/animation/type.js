export function initType(runtime) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  const fills = [...document.querySelectorAll('[data-fill]')].map((el) => {
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = part;
            words.push(s);
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return { el, words, last: -1 };
  });

  const passes = [...document.querySelectorAll('[data-pass]')].map((el) => ({
    el,
    track: el.querySelector('.pass__track'),
    cols: [...el.querySelectorAll('.pass__cols i')],
    drops: [...el.querySelectorAll('.pass__drops > *')],
    hit: Number(el.dataset.hit || 0),
    width: 0, sizes: [],
  }));
  const measure = () => passes.forEach((it) => {
    it.width = it.track ? it.track.scrollWidth : 0;
    it.sizes = it.drops.map((d) => [d.offsetWidth, d.offsetHeight]);
  });
  const SPIN = [-210, 150, -120, 240], LEAN = [-7, 5, -4, 9], NUDGE = [0.04, -0.03, 0.02, -0.05];

  let queued = false;
  function update() {
    queued = false;
    const vh = innerHeight;

    for (const it of fills) {
      const r = it.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
       
      const q = clamp((vh * 0.92 - r.top) / (vh * 0.47));
      if (Math.abs(q - it.last) < 0.004) continue;
      it.last = q;
      const n = it.words.length;
      it.words.forEach((w, i) => {
        w.style.setProperty('--o', (0.16 + 0.84 * clamp(q * (n + 1) - i)).toFixed(3));
      });
    }

    for (const it of passes) {
      const r = it.el.getBoundingClientRect();
      if (r.bottom < -vh * 0.4 || r.top > vh + 40) continue;
      const q = clamp((vh - r.top) / (vh + r.height));         
      let jolt = 0;
      it.cols.forEach((c, i) => {
        const land = 0.5 + Math.abs(i - it.hit) * 0.06;        
        const up = 1 - Math.pow(1 - clamp((q - land) / 0.3), 3);    
        c.style.transform = `scaleY(${up.toFixed(4)})`;
        const d = it.drops[i], size = it.sizes[i];
        if (!d || !size || !size[1]) return;
        const f = clamp((q - (land - 0.27)) / 0.27);           
        const k = (q - land) / 0.045, hitNow = k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0;
        jolt = Math.max(jolt, hitNow);
        const from = -r.top - size[1] * 1.3;                   
        const rest = r.height - size[1] * 0.96;                
        const y = from + (rest - from) * f * f - up * r.height;
        const x = ((i + 0.5) / it.cols.length + NUDGE[i % 4]) * r.width - size[0] / 2;
        const falling = f > 0 && f < 1 ? 1 : 0;
        const sx = 1 + 0.32 * hitNow - 0.06 * falling * f, sy = 1 - 0.36 * hitNow + 0.14 * falling * f;
        d.style.opacity = f > 0 ? 1 : 0;
        d.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${((1 - f * f) * SPIN[i % 4] + LEAN[i % 4] * (1 - up)).toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      });
       
      if (it.track) it.track.style.transform = `translate3d(${lerp(r.width * 0.62, r.width * 0.42 - it.width, q).toFixed(1)}px,${(-jolt * r.height * 0.035).toFixed(1)}px,0)`;
    }
  }
  const ask = () => { if (!queued) { queued = true; runtime.raf(update); } };
  runtime.listen(window, 'scroll', ask, { passive: true });
  runtime.listen(window, 'resize', () => { measure(); ask(); });
  runtime.then(document.fonts?.ready || Promise.resolve(), () => { measure(); ask(); });
  measure();
  update();
}
