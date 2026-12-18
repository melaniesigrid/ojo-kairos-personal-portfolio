export function initAbout(runtime) {
   
  const RAMP = ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';
   
  const TINTS = [[156, 196, 245], [2, 112, 229], [8, 27, 66]];
  const N = RAMP.length;
  const tint = (k) => {
    const t = Math.pow(k / (N - 1), 0.9) * (TINTS.length - 1), i = Math.min(TINTS.length - 2, Math.floor(t)), f = t - i;
    const [a, b] = [TINTS[i], TINTS[i + 1]];
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`;
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const FONT = (px) => `500 ${px}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
  const rand = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const whenLoaded = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((r) => { runtime.listen(img, 'load', r, { once: true }); runtime.listen(img, 'error', r, { once: true }); }));
  const fontReady = document.fonts?.load ? document.fonts.load(FONT(12)).catch(() => {}) : Promise.resolve();

   
  class Glyphs {
    constructor(canvas, img, { cols, levels = [1], gamma = 1 }) {
      Object.assign(this, { canvas, img, want: cols, levels, gamma });
      this.ctx = runtime.context(canvas, '2d');
      this.ready = false; this.level = 1; this.reveal = 1; this.hidden = 0;
    }
    layout() {
      const { canvas, img } = this;
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H || !img.naturalWidth) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), top = this.levels[this.levels.length - 1];
      const cols = Math.max(top, Math.round(this.want(W) / top) * top);
      const cw = W / cols, ch = cw / 0.6;
      const rows = Math.max(top, Math.ceil(H / ch / top) * top);
      Object.assign(this, { W, H, cols, rows, cw, ch, dpr });
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);

       
      const s = document.createElement('canvas'); s.width = cols; s.height = rows;
      const x = runtime.context(s, '2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high';
      const k = Math.min(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
      x.drawImage(img, ((W - w) / 2) / cw, (H - h) / ch, w / cw, h / ch);           
      const d = x.getImageData(0, 0, cols, rows).data, n = cols * rows;
      const lum = new Float32Array(n), alpha = new Float32Array(n), sorted = [];
      for (let i = 0; i < n; i++) {
        alpha[i] = d[i * 4 + 3] / 255;
        lum[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
        if (alpha[i] > 0.5) sorted.push(lum[i]);
      }
      sorted.sort((a, b) => a - b);
      const lo = sorted[Math.floor(sorted.length * 0.03)] || 0, hi = sorted[Math.floor(sorted.length * 0.97)] || 1;
      for (let i = 0; i < n; i++) lum[i] = Math.pow(1 - clamp((lum[i] - lo) / Math.max(0.05, hi - lo)), this.gamma);    
       
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (alpha[i] < 0.42) continue;
        const open = c === 0 || alpha[i - 1] < 0.42 || c === cols - 1 || alpha[i + 1] < 0.42 || r === 0 || alpha[i - cols] < 0.42 || (r < rows - 1 && alpha[i + cols] < 0.42);
        if (open) lum[i] = Math.max(lum[i], 0.86);
      }
       
      this.maps = {};
      for (const L of this.levels) {
        const c2 = cols / L, r2 = rows / L, l2 = new Float32Array(c2 * r2), a2 = new Float32Array(c2 * r2);
        for (let r = 0; r < r2; r++) for (let c = 0; c < c2; c++) {
          let sl = 0, sa = 0;
          for (let y = 0; y < L; y++) for (let q = 0; q < L; q++) { const i = (r * L + y) * cols + c * L + q; sl += lum[i] * alpha[i]; sa += alpha[i]; }
          l2[r * c2 + c] = sa ? sl / sa : 0; a2[r * c2 + c] = sa / (L * L);
        }
        this.maps[L] = { lum: l2, alpha: a2, cols: c2 };
      }
       
      this.atlas = {};
      for (const L of this.levels) {
        const aw = Math.ceil(cw * L * dpr), ah = Math.ceil(ch * L * dpr);
        const off = 0;
        const a = document.createElement('canvas'); a.width = (aw + off) * N; a.height = ah + off;
        const g = runtime.context(a, '2d');
        g.font = FONT(ch * L * dpr * 1.04); g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 0; i < N; i++) {
          const x = (aw + off) * i + aw / 2, y = ah * 0.53;
          g.fillStyle = tint(i); g.fillText(RAMP[i], x, y);
        }
        this.atlas[L] = { a, aw, ah, off };
      }
      this.ready = true;
    }
    draw(t, live) {
      if (!this.ready) return;
      const { ctx, cols, rows, cw, ch, dpr, levels } = this;
      const top = levels[levels.length - 1];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const tick = Math.floor(t * 14);
      const scan = live ? ((t * 0.16) % 1.25 - 0.12) * rows : -99;         
      const shown = this.reveal * rows;
      for (let R = 0; R < rows; R += top) for (let C = 0; C < cols; C += top) {
        let L = this.level;
        if (!this.maps[L]) L = 1;
        const m = this.maps[L], at = this.atlas[L];
        for (let r = R; r < R + top; r += L) {
          if (r >= shown || r + L <= this.hidden) continue;
          for (let c = C; c < C + top; c += L) {
            const i = (r / L) * m.cols + c / L;
            if (m.alpha[i] < 0.42) continue;
            let v = m.lum[i];
            if (live) {
              v += 0.085 * Math.sin(c * 0.31 + r * 0.19 - t * 2.2) + 0.045 * Math.sin(r * 0.83 + t * 3.1);
              if (Math.abs(r + L / 2 - scan) < 1.6) v = rand(i, tick);                        
              else if (rand(i + 7, tick) < 0.03) v += (rand(i, tick + 3) - 0.5) * 0.5;         
            }
            const k = clamp(Math.round(v * (N - 1)), 4, N - 1);                                
            ctx.drawImage(at.a, k * (at.aw + at.off), 0, at.aw + at.off, at.ah + at.off, Math.round(c * cw * dpr), Math.round(r * ch * dpr), at.aw + at.off, at.ah + at.off);
          }
        }
      }
    }
  }

   
  const things = [...document.querySelectorAll('.thing')];
  const sayName = document.getElementById('thing-name');
  const sayNote = document.getElementById('thing-note');
  const pics = [];
  things.forEach((btn) => {
    const say = () => {
      if (sayName.textContent === btn.dataset.name) return;
      sayName.textContent = btn.dataset.name || '';
      sayNote.textContent = btn.dataset.note || '';
      if (!reduce) runtime.animate(sayName, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    runtime.listen(btn, 'pointerenter', say);
    runtime.listen(btn, 'focus', say);
    runtime.listen(btn, 'click', () => {
      const was = btn.classList.contains('is-on');
      things.forEach((b) => b.classList.remove('is-on'));
      btn.classList.toggle('is-on', !was);
      say();
    });
    const g = new Glyphs(btn.querySelector('canvas'), btn.querySelector('img'), { cols: () => 26, gamma: 0.75 });
    pics.push(g);
    runtime.then(Promise.all([whenLoaded(g.img), fontReady]), () => { g.layout(); g.draw(0, false); });
  });

   
  const fig = document.getElementById('portrait');
  const status = document.getElementById('portrait-status');
  let portrait = null;
  let intro = reduce ? 1 : 0, started = reduce;
  let wantPhoto = false, photo = 0, recode = 0;        
  if (fig) {
    const img = fig.querySelector('img');
    portrait = new Glyphs(fig.querySelector('canvas'), img, { cols: (W) => clamp(W / 5.2, 56, 120), levels: [1, 2, 4], gamma: 0.8 });
    if (!reduce) portrait.reveal = 0;                        
    runtime.then(Promise.all([whenLoaded(img), fontReady]), () => {
      if (img.naturalWidth) fig.style.setProperty('--ar', `${img.naturalWidth} / ${img.naturalHeight}`);
      portrait.layout();
      if (reduce) { portrait.draw(0, false); if (status) status.textContent = 'ASCII 100% complete'; }
    });
    const show = (on) => {
      if (on === wantPhoto) return;
      wantPhoto = on;
      fig.classList.toggle('is-photo', on);
      if (!on) recode = 0.42;                              
      if (reduce) { photo = on ? 1 : 0; fig.style.setProperty('--photo', photo); portrait.hidden = on ? portrait.rows : 0; portrait.draw(0, false); }
    };
    runtime.listen(fig, 'pointerenter', (e) => { if (e.pointerType === 'mouse') show(true); });
    runtime.listen(fig, 'pointerleave', (e) => { if (e.pointerType === 'mouse') show(false); });
    runtime.listen(fig, 'click', (e) => { if (e.pointerType !== 'mouse') show(!wantPhoto); });    
    runtime.listen(fig, 'focus', () => show(true));
    runtime.listen(fig, 'blur', () => show(false));
  }
   
  runtime.listen(window, 'flow:open', (e) => {
    if (e.detail !== 'about') return;
    started = true;
     
    const row = document.querySelector('.things');
    row?.classList.add('is-in');
    things.forEach((b, i) => { b.classList.add('is-landing'); runtime.timeout(() => b.classList.remove('is-landing'), 950 + i * 110); });
  });

  



  const marksEl = document.querySelector('.marks');
  const marks = marksEl ? [...marksEl.querySelectorAll('.mark')] : [];
  const sectionEl = document.getElementById('about');
  const textCol = sectionEl?.querySelector('.about__text');
  marks.forEach((m, i) => m.style.setProperty('--i', String(i)));
  function placeMarks() {
    if (!marks.length || !fig || !textCol) return;
    const stacked = fig.offsetTop >= textCol.offsetTop + textCol.offsetHeight - 1;    
    const gapL = textCol.offsetLeft + textCol.offsetWidth + 28, gapR = fig.offsetLeft - 8, room = gapR - gapL;
    marks.forEach((m) => m.classList.remove('is-compact', 'is-flip'));
    const tw = Math.max(...marks.map((m) => m.querySelector('.mark__txt').offsetWidth));
    const wide = !stacked && room >= tw + 56;
    const col = wide ? gapL + Math.max(0, room - tw - 56) * 0.38 : 0;    
    marks.forEach((m) => {
      const ax = fig.offsetLeft + fig.offsetWidth * Number(m.dataset.x), ay = fig.offsetTop + fig.offsetHeight * Number(m.dataset.y);
      let x0 = col, w = ax - col;
      if (!wide) {
        m.classList.add('is-compact');
        const cw = m.querySelector('.mark__txt').offsetWidth + 30;
        if (ax - cw >= 8) { x0 = ax - cw; w = cw; } else { m.classList.add('is-flip'); x0 = ax; w = cw; }
      }
      m.style.setProperty('--mx', `${x0.toFixed(1)}px`);
      m.style.setProperty('--my', `${ay.toFixed(1)}px`);
      m.style.setProperty('--mw', `${w.toFixed(1)}px`);
    });
  }
  const SCRAMBLE = RAMP.slice(12);
  function decode(el, delay) {
    const txt = (el.dataset.t ??= el.textContent);
    el.style.minWidth = `${el.offsetWidth}px`;                
    let f = 0;
    const n = 16;
    runtime.timeout(function tick() {
      f++;
      el.textContent = [...txt].map((c, i) => (c === ' ' || i / txt.length < f / n - 0.1 ? c : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0])).join('');
      if (f < n + 2) runtime.timeout(tick, 40); else { el.textContent = txt; el.style.minWidth = ''; }
    }, delay);
  }
  let marksShown = false;
  function showMarks() {
    if (marksShown || !marksEl) return;
    marksShown = true;
    placeMarks();
    marksEl.classList.add('is-on');
    if (!reduce) marks.forEach((m, i) => m.querySelectorAll('b, .mark__say').forEach((el) => decode(el, i * 160 + 480)));
  }
  if (fig) runtime.then(Promise.all([whenLoaded(fig.querySelector('img')), fontReady, document.fonts?.ready]), () => { placeMarks(); if (reduce) showMarks(); });

   
  const section = document.getElementById('about');
  let visible = false, looping = false, prev = 0, frameNo = 0;
  function frame(now) {
    if (!visible) { looping = false; return; }
    runtime.raf(frame);
    const M = window.MOTION;
    if (M?.aboutHidden) return;
    const zooming = (M?.zoomProgress || 0) > 0.05;
    const goal = zooming ? 0 : (wantPhoto && intro >= 1 ? 1 : 0);
    const wiping = portrait && photo !== goal;
    if (now - prev < 48 && !wiping) return;
    const dt = Math.min(0.1, (now - prev) / 1000), t = now / 1000;
    prev = now; frameNo++;
    if (portrait?.ready) {
      if (started && intro < 1) {
        intro = Math.min(1, intro + dt / 1.25);
        portrait.level = intro < 0.30 ? 4 : intro < 0.62 ? 2 : 1;                  
        portrait.reveal = clamp(intro / 0.28);
        if (status) status.textContent = intro < 1 ? `ASCII ${String(Math.round(intro * 100)).padStart(2, '0')}% complete` : 'ASCII 100% complete · point at it';
        if (intro >= 1) showMarks();
      }
       
      if (photo !== goal) {
        photo = goal ? Math.min(1, photo + dt / 0.34) : Math.max(0, photo - dt / 0.2);
        fig.style.setProperty('--photo', photo.toFixed(3));
        fig.style.setProperty('--wiping', photo > 0 && photo < 1 ? 1 : 0);
        portrait.hidden = photo * portrait.rows;
      }
      let levelChanged = false;
      if (intro >= 1) {
        const nextLevel = (recode > 0 && !wantPhoto)
          ? (recode -= dt, recode > 0.24 ? 4 : recode > 0 ? 2 : 1)
          : (reduce ? 1 : (M?.zoomProgress ?? 0) > 0.52 ? 4 : (M?.zoomProgress ?? 0) > 0.22 ? 2 : 1);
        levelChanged = nextLevel !== portrait.level;
        portrait.level = nextLevel;
      }
      if (!reduce && (!zooming || levelChanged || wiping || intro < 1)) portrait.draw(t, !zooming);
    }
    if (!reduce && (M?.zoomProgress || 0) <= 0.05 && frameNo % 2 === 0) pics.forEach((g) => g.draw(t, true));          
  }
  if (section) {
    runtime.observer(IntersectionObserver, (entries) => {
      const en = entries[entries.length - 1];
      visible = en.isIntersecting;
      if (en.intersectionRatio > 0.9 && !document.documentElement.classList.contains('flowing')) started = true;    
      if (visible && !looping) { looping = true; runtime.raf(frame); }
    }, { threshold: [0, 0.35, 0.9] }).observe(section);
  }
  let rz = 0;
  runtime.listen(window, 'resize', () => {
    clearTimeout(rz);
    rz = runtime.timeout(() => { placeMarks(); portrait?.layout(); pics.forEach((g) => { g.layout(); g.draw(0, false); }); if (reduce) portrait?.draw(0, false); }, 120);
  });
}
