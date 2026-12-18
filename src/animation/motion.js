export function initMotion(runtime) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const subs = new Set();

  function spring(x = 0, { k = 170, c = 22 } = {}) {
    return {
      x, v: 0, to: x, k, c,
      step(dt) {
        let n = Math.max(1, Math.ceil(dt / 0.006));
        const h = dt / n;
        while (n--) { this.v += (-this.k * (this.x - this.to) - this.c * this.v) * h; this.x += this.v * h; }
        return this.x;
      },
      snap(to) { this.x = this.to = to; this.v = 0; },
      get still() { return Math.abs(this.x - this.to) < 0.02 && Math.abs(this.v) < 0.1; },
    };
  }

   
  const GLIDE = 7.5;                                         
  let goal = scrollY, at = scrollY, mine = scrollY, gliding = false, tw = null;
  const maxY = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const put = (y) => { scrollTo({ top: y, behavior: 'instant' }); mine = scrollY; };
  if (!reduce) runtime.listen(window, 'wheel', (e) => {
    if (e.ctrlKey || e.metaKey || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? innerHeight * 0.9 : 1;
    if (!gliding || tw || Math.abs(scrollY - mine) > 2) at = goal = scrollY;    
    tw = null;
    goal = clamp(goal + e.deltaY * unit, 0, maxY());
    gliding = true;
  }, { passive: false });

  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
   
  function to(y, ms) {
    y = clamp(y, 0, maxY());
    if (reduce) { put(y); return; }
    const d = Math.abs(y - scrollY);
    tw = { from: scrollY, to: y, t: 0, dur: (ms ?? clamp(d * 0.42, 500, 2600)) / 1000 };
    at = scrollY; goal = y; gliding = true; mine = scrollY;
  }

  const M = window.MOTION = {
    reduce, y: scrollY, v: 0, vn: 0, dir: 1, t: 0, dt: 0.016,
    iris: 1, workClip: null, workGone: false, finale: 0,
    anchors: {},                                             
    on(fn) { subs.add(fn); return () => subs.delete(fn); },
    spring, clamp, to,
    jump(y) { tw = null; gliding = false; put(clamp(y, 0, maxY())); },
  };

  let last = performance.now(), py = scrollY;
  function tick(now) {
    runtime.raf(tick);
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    if (gliding) {
      if (Math.abs(scrollY - mine) > 2) { gliding = false; tw = null; }    
      else if (tw) {
        tw.t += dt;
        const k = clamp(tw.t / tw.dur);
        at = tw.from + (tw.to - tw.from) * easeIO(k);
        put(at);
        if (k >= 1) { tw = null; gliding = false; }
      } else {
        at += (goal - at) * (1 - Math.exp(-dt * GLIDE));
        if (Math.abs(goal - at) < 0.35) { at = goal; gliding = false; }
        put(at);
      }
    }
    const y = scrollY, raw = (y - py) / dt;
    M.jumped = Math.abs(y - py) > innerHeight * 0.6;         
    py = y;
    M.v += (raw - M.v) * (1 - Math.exp(-dt * 10));
    if (Math.abs(M.v) < 0.5) M.v = 0;
    M.vn = M.v / Math.max(1, innerHeight);
    if (Math.abs(raw) > 1) M.dir = Math.sign(raw);
    M.y = y; M.t = now / 1000; M.dt = dt;
    for (const fn of subs) fn(dt, now);
  }
  runtime.raf(tick);

   
  // In-page links carry data-scroll="#section" and are scrolled by the motion loop, not the browser.
  const follow = (e) => {
    const a = e.target.closest?.('[data-scroll]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (e.type === 'keydown' && e.key !== 'Enter') return;
    const id = a.getAttribute('data-scroll');
    if (!id || id.length < 2) return;
    const where = M.anchors[id];
    const el = document.querySelector(id);
    if (!where && !el) return;
    e.preventDefault();
    const y = where ? where() : el.getBoundingClientRect().top + scrollY;
    if (reduce) window.scrollTo(0, y); else to(y);
  };
  runtime.listen(document, 'click', follow);
  runtime.listen(document, 'keydown', follow);

   
  const sfx = M.sfx = (() => {
    let ctx = null, out = null, hiss = null, wind = null, on = false;
    try { on = localStorage.getItem('portfolio-sound') === '1'; } catch {   }
    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = runtime.audioContext(AC);
      out = ctx.createGain(); out.gain.value = 0.55; out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return ctx;
    }
    const live = () => on && ctx && ctx.state === 'running';
    function tone({ f = 880, to: f2 = f, dur = 0.08, type = 'sine', gain = 0.2, at: t0 = 0, attack = 0.002 }) {
      const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
    }
    function burst({ f = 3000, q = 1.2, dur = 0.04, gain = 0.2, at: t0 = 0 }) {
      const t = ctx.currentTime + t0, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = hiss; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    }
    const api = {
      get on() { return on; },
      set(v) {
        on = !!v;
        try { localStorage.setItem('portfolio-sound', on ? '1' : '0'); } catch {   }
        if (on) { ensure(); ctx?.resume(); } else if (ctx) { api.air(0); ctx.suspend(); }
        paint();
      },
      tick(loud = 1) { if (!live()) return; burst({ f: 5200, q: 2.4, dur: 0.02, gain: 0.1 * loud }); tone({ f: 2300, dur: 0.012, type: 'square', gain: 0.02 * loud }); },
       
      knock(power = 0.6, pitch = 0) {
        if (!live()) return;
        const p = clamp(power, 0.15, 1);
        tone({ f: 190 + pitch * 14, to: 62, dur: 0.17, type: 'triangle', gain: 0.34 * p });
        burst({ f: 1700 + pitch * 90, q: 0.9, dur: 0.05, gain: 0.2 * p });
        tone({ f: 1500 + pitch * 190, dur: 0.55, gain: 0.05 * p, attack: 0.001 });
        tone({ f: (1500 + pitch * 190) * 2.76, dur: 0.3, gain: 0.02 * p, attack: 0.001 });
      },
      land(power = 0.6) { if (!live()) return; tone({ f: 130, to: 48, dur: 0.14, type: 'sine', gain: 0.32 * power }); burst({ f: 700, q: 0.8, dur: 0.05, gain: 0.1 * power }); },
      shutter() { if (!live()) return; burst({ f: 3800, q: 1.4, dur: 0.03, gain: 0.26 }); burst({ f: 2400, q: 1.1, dur: 0.05, gain: 0.2, at: 0.075 }); tone({ f: 240, to: 110, dur: 0.07, type: 'triangle', gain: 0.12, at: 0.075 }); },
       
      bell() {
        if (!live()) return;
        for (const t0 of [0, 1.05]) for (let n = 0; n < 15; n++) {
          const f = n % 2 ? 1380 : 1720;
          tone({ f, dur: 0.11, gain: 0.07, at: t0 + n * 0.046, attack: 0.001 });
          tone({ f: f * 2.41, dur: 0.06, gain: 0.02, at: t0 + n * 0.046, attack: 0.001 });
        }
      },
       
      air(level) {
        if (!ctx || (!live() && !wind)) return;
        if (!wind) {
          if (level <= 0.01) return;
          const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
          s.buffer = hiss; s.loop = true; b.type = 'bandpass'; b.Q.value = 0.7; g.gain.value = 0;
          s.connect(b).connect(g).connect(out); s.start();
          wind = { b, g };
        }
        const t = ctx.currentTime, l = on ? clamp(level) : 0;
        wind.g.gain.setTargetAtTime(l * 0.16, t, 0.06);
        wind.b.frequency.setTargetAtTime(260 + l * 1500, t, 0.08);
      },
    };
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sound';
    const paint = () => { btn.innerHTML = `Sound <b>${on ? 'on' : 'off'}</b>`; btn.setAttribute('aria-pressed', on); };
    runtime.listen(btn, 'click', () => { api.set(!on); if (on) runtime.timeout(() => api.tick(), 60); });
    paint();
    runtime.appendBody(btn);
     
    if (on) {
      const wake = () => { ensure(); ctx?.resume(); removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); };
      runtime.listen(window, 'pointerdown', wake); runtime.listen(window, 'keydown', wake);
    }
    return api;
  })();
}
