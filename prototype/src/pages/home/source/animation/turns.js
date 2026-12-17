export function initTurns(runtime) {
  const M = window.MOTION;
  const root = document.documentElement;
  if (!M || M.reduce || !root.classList.contains('flowing')) return;
  const { clamp, spring } = M;
  const ease = (t) => t * t * (3 - 2 * t);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const backOut = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;
  const NS = 'http://www.w3.org/2000/svg';
  const rnd = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const say = (name) => dispatchEvent(new CustomEvent('flow:open', { detail: name }));
  const centre = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height });
  const angleFrom = (hub, x, y) => (Math.atan2(x - hub[0], -(y - hub[1])) / DEG + 360) % 360;    

  M.zoomProgress = 0;
  M.aboutHidden = false;

   
  const sweepEl = document.createElement('div');
  sweepEl.className = 'sweep'; sweepEl.setAttribute('aria-hidden', 'true');
  sweepEl.innerHTML = `<i class="sweep__trail"></i>
    <svg class="sweep__hand" viewBox="-60 -1010 120 1140">
      <path d="M-6 0 L-4.5 -560 C-6 -590 -32 -605 -30 -640 C-28 -675 -8 -690 -5 -720 L0 -1000 L5 -720 C8 -690 28 -675 30 -640 C32 -605 6 -590 4.5 -560 L6 0 Z"/>
      <rect x="-6" y="0" width="12" height="78"/><circle cy="98" r="22"/><circle r="20"/>
      <circle class="gem" cy="-640" r="11"/><circle class="gem" r="7"/>
    </svg>`;
  runtime.appendBody(sweepEl);
  const handEl = sweepEl.querySelector('.sweep__hand'), trailEl = sweepEl.querySelector('.sweep__trail');

  const newWipe = () => ({
    A: spring(0, { k: 155, c: 15.5 }),
    grow: spring(0, { k: 280, c: 26 }),
    target: 0, hub: [0, 0], len: 1000, phase: 'before', mask: 0, shown: -1,
  });
  function stepWipe(w, dt, onScreen) {
    const A = w.A;
    A.to = w.target;
    if (!onScreen || M.jumped) { A.snap(w.target); w.grow.snap(0); } else A.step(dt);
    const resting = Math.abs(A.x - A.to) < 0.08 && Math.abs(A.v) < 1.2;
    if (resting) A.snap(A.to);
    const a = clamp(A.x, 0, 360);
    w.mask = w.target >= 359.99 ? Math.max(w.mask, a) : w.target <= 0.01 ? Math.min(w.mask, a) : a;
    const doneAfter = w.target >= 359.99 && (resting || w.mask >= 359.6);
    const doneBefore = w.target <= 0.01 && (resting || w.mask <= 0.4);
    w.phase = doneBefore ? 'before' : doneAfter ? 'after' : 'during';
    if (doneAfter) w.mask = 360; else if (doneBefore) w.mask = 0;
    w.grow.to = w.phase === 'during' ? 1 : 0;
    if (onScreen && !M.jumped) w.grow.step(dt); else w.grow.snap(0);
    if (w.grow.to === 0 && Math.abs(w.grow.x) < 0.006) w.grow.snap(0);
  }
  let lenSet = 0;
  function drawHand(w) {
    const g = clamp(w.grow.x, 0, 1.2), a = w.A.x, sp = w.A.v;
    sweepEl.style.opacity = 1;
    sweepEl.style.transform = `translate(${w.hub[0].toFixed(1)}px,${w.hub[1].toFixed(1)}px)`;
    if (lenSet !== w.len) { lenSet = w.len; sweepEl.style.setProperty('--L', `${w.len.toFixed(0)}px`); }
    handEl.style.transform = `rotate(${a.toFixed(2)}deg) scale(${(0.5 + 0.5 * Math.min(1, g)).toFixed(3)},${g.toFixed(3)})`;
    const k = clamp(Math.abs(sp) / 300), s = (w.len * 2.1) / 400;
    trailEl.style.opacity = (k * Math.min(1, g)).toFixed(3);
    trailEl.style.transform = `rotate(${a.toFixed(2)}deg) scale(${(sp < 0 ? -s : s).toFixed(3)},${s.toFixed(3)})`;
    M.sfx.air(k * 0.9);
  }

   
  const flung = document.createElement('div');
  flung.className = 'flung'; flung.setAttribute('aria-hidden', 'true');
  runtime.appendBody(flung);
  const live = new Set();
  const GRAV = 2700;
  function makeBody(src, card, group = 'w1') {
    const el = document.createElement('img');
    el.alt = ''; el.src = src;
    if (card) el.className = 'is-card';
    el.style.width = el.style.height = '0px';
    flung.append(el);
    el.decode?.().catch(() => {});
    return { el, group, mode: 'off', x: 0, y: 0, w: 0, h: 0, vx: 0, vy: 0, rot: 0, vr: 0, sx: 1, sy: 1, t: 0, on: false };
  }
  const show = (b, on) => { if (b.on !== on) { b.on = on; b.el.style.opacity = on ? 1 : 0; } };
  function draw(b) {
    if (b.w !== b.pw || b.h !== b.ph) { b.pw = b.w; b.ph = b.h; b.el.style.width = `${b.w.toFixed(1)}px`; b.el.style.height = `${b.h.toFixed(1)}px`; }
    b.el.style.transform = `translate(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px) rotate(${b.rot.toFixed(1)}deg) scale(${b.sx.toFixed(3)},${b.sy.toFixed(3)})`;
  }
  function sparks(x, y, tx, ty) {
    const base = Math.atan2(-tx, ty) / DEG;
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      const a = base + (i - 2) * 24 + (Math.random() - 0.5) * 12, far = 40 + Math.random() * 46;
      flung.append(s);
      runtime.animate(s, [
        { transform: `translate(${x}px,${y}px) rotate(${a}deg) translateY(8px) scaleY(.3)`, opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${a}deg) translateY(${far}px) scaleY(1)`, opacity: 0 },
      ], { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();
    }
  }
  function strike(from, hub, omega) {
    const dx = from.x - hub[0], dy = from.y - hub[1], R = Math.hypot(dx, dy) || 1, dir = omega < 0 ? -1 : 1;
    return { dx: dx / R, dy: dy / R, tx: (-dy / R) * dir, ty: (dx / R) * dir, dir, s: clamp(380 + Math.abs(omega) * DEG * R * 0.5, 440, 1900) };
  }
  function knockOff(b, from, hub, omega, n) {
    const k = strike(from, hub, omega);
    Object.assign(b, from, { sx: 1, sy: 1, rot: 0, mode: 'air', t: 0 });
    b.vx = k.tx * k.s + k.dx * k.s * 0.3;
    b.vy = k.ty * k.s + k.dy * k.s * 0.3 - (300 + k.s * 0.2);
    b.vr = k.dir * (rnd(n, 2) > 0.3 ? 1 : -0.7) * (200 + k.s * 0.42);
    show(b, true); draw(b); live.add(b);
    sparks(from.x, from.y, k.tx, k.ty);
    return k;
  }
  function throwTo(b, from, hub, omega, slot, n, onLand, ready) {
    const k = strike(from, hub, omega);
    Object.assign(b, from, { sx: 1, sy: 1, rot: 0, mode: 'throw', t: 0 });
    b.from = from; b.slot = slot; b.onLand = onLand; b.ready = ready; b.handed = false;
    b.T = 0.64 + rnd(n, 3) * 0.16;
    b.turn = k.dir * 360;
    b.cx = k.tx * 130; b.lift = innerHeight * (0.2 + rnd(n, 4) * 0.1);
    show(b, true); draw(b); live.add(b);
    sparks(from.x, from.y, k.tx, k.ty);
    return k;
  }
  function recall(b, home, onHome) {
    if (!b || b.mode === 'off' || b.mode === 'back') { onHome?.(); return; }
    const h = home();
    if (b.mode === 'gone') { b.x = clamp(b.x, -b.w, innerWidth + b.w); b.y = innerHeight + b.h; }
    if (b.mode === 'kept' && b.slot) Object.assign(b, b.slot());
    b.from = { x: b.x, y: b.y, w: b.w || h.w, h: b.h || h.h, rot: b.rot % 360 };
    b.home = home; b.onHome = onHome; b.mode = 'back'; b.t = 0; b.sx = b.sy = 1;
    show(b, true); live.add(b);
  }
  function settleW1Bodies() {
    for (const b of [...live]) {
      if (b.group !== 'w1') continue;
      if (b.mode === 'throw' || b.mode === 'squash' || b.mode === 'rest') {
        b.onLand?.();
        b.mode = 'kept';
      } else {
        b.mode = 'gone';
      }
      show(b, false);
      live.delete(b);
    }
  }
  function stepBodies(dt) {
    const vw = innerWidth, vh = innerHeight;
    for (const b of live) {
      if (b.mode === 'air') {
        b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
        if (b.y - b.h > vh + 80 || b.x < -b.w - 400 || b.x > vw + b.w + 400) { b.mode = 'gone'; show(b, false); live.delete(b); continue; }
      } else if (b.mode === 'throw') {
        b.t += dt / b.T;
        const t = clamp(b.t), to = b.slot(), u = 1 - t;
        const mx = (b.from.x + to.x) / 2 + b.cx, my = Math.min(b.from.y, to.y) - b.lift;
        b.x = u * u * b.from.x + 2 * u * t * mx + t * t * to.x;
        b.y = u * u * b.from.y + 2 * u * t * my + t * t * to.y;
        b.w = lerp(b.from.w, to.w, ease(t)); b.h = lerp(b.from.h, to.h, ease(t));
        b.rot = b.turn * (1 - u * u);
        if (t >= 1) { b.mode = 'squash'; b.t = 0; M.sfx.land(0.7); }
      } else if (b.mode === 'squash') {
        b.t += dt / 0.44;
        const q = clamp(b.t), to = b.slot(), bump = Math.sin(q * Math.PI) * (1 - q * 0.45);
        b.sx = 1 + 0.27 * bump; b.sy = 1 - 0.31 * bump;
        b.w = to.w; b.h = to.h; b.rot = 0; b.x = to.x; b.y = to.y + to.h * 0.5 * (1 - b.sy);
        if (q >= 1) { b.mode = 'rest'; b.t = 0; b.sx = b.sy = 1; }
      } else if (b.mode === 'rest') {
        Object.assign(b, b.slot());
        if (!b.handed) { if (!b.ready || b.ready()) { b.handed = true; b.t = 0; b.onLand?.(); } }
        else { b.t += dt; if (b.t > 0.32) { b.mode = 'kept'; show(b, false); live.delete(b); continue; } }
      } else if (b.mode === 'back') {
        b.t += dt / 0.52;
        const t = clamp(b.t), h = b.home(), e = backOut(t);
        b.x = lerp(b.from.x, h.x, e); b.y = lerp(b.from.y, h.y, e);
        b.w = lerp(b.from.w, h.w, ease(t)); b.h = lerp(b.from.h, h.h, ease(t));
        b.rot = b.from.rot * (1 - ease(t));
        if (t >= 1) { b.mode = 'off'; show(b, false); live.delete(b); b.onHome?.(); continue; }
      }
      draw(b);
    }
  }

   
  const intro = document.querySelector('.intro');
  const hero = intro?.querySelector('.hero'), about = intro?.querySelector('.about');
  const marksEl = about?.querySelector('.marks');
  const hubEl = hero?.querySelector('.hands');
  const row = about?.querySelector('.things');
  const slots = row ? [...row.querySelectorAll('.thing')] : [];
  const KEEP = { 0: 1, 1: 0, 6: 3, 8: 2 };
  const W1 = newWipe();
  const hours = hero ? [...hero.querySelectorAll('.obj')].map((obj, n) => {
    const h = Number(obj.style.getPropertyValue('--h')) || 0;
    return { obj, img: obj.querySelector('img'), h, n, at: Math.max(1, h * 30 - 9), slot: KEEP[h] !== undefined ? slots[KEEP[h]] : null, body: null, off: false, tm: 0 };
  }) : [];

  const sw = [];
  const addSw = (el) => { if (el) { el.classList.add('sw'); sw.push({ el, th: 0, on: false }); } };
  if (about) {
    addSw(about.querySelector('.about__head'));
    about.querySelectorAll('[data-sweep]').forEach((el) => {
      const walk = (node) => [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.textContent = part; frag.append(s); addSw(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(el);
    });
    about.querySelectorAll('.about__facts > div, .things__say, .portrait figcaption').forEach(addSw);
  }

  let vhh = innerHeight, sweep = innerHeight * 1.15, hold = innerHeight * 0.3, covering = false;
  function measureIntro() {
    if (!intro || !hero) return;
    vhh = hero.offsetHeight; sweep = vhh * 1.15; hold = vhh * 0.3;
    const c = hubEl?.getBoundingClientRect(), h = hero.getBoundingClientRect();
    const hx = c ? c.left + c.width / 2 - h.left : h.width / 2, hy = c ? c.top + c.height / 2 - h.top : h.height * 0.52;
    W1.hub = [hx, hy];
    hero.style.setProperty('--hx', `${hx.toFixed(1)}px`); hero.style.setProperty('--hy', `${hy.toFixed(1)}px`);
    W1.len = Math.max(Math.hypot(hx, hy), Math.hypot(h.width - hx, hy), Math.hypot(hx, h.height - hy), Math.hypot(h.width - hx, h.height - hy)) * 1.08;
    const fitTolerance = Math.max(24, vhh * 0.03);
    covering = !!about && about.offsetHeight <= vhh + fitTolerance;
    root.classList.toggle('covering', covering);
    zoomWas = -1;
    const a = about?.getBoundingClientRect();
    if (a) for (const s of sw) { const r = s.el.getBoundingClientRect(); s.th = angleFrom(W1.hub, r.left + r.width / 2 - a.left, r.top + r.height / 2 - a.top); }
    W1.shown = -1;
  }

  let told = false;
  function knockHour(F, quiet) {
    F.off = true;
    F.obj.style.visibility = 'hidden';
    const b = F.body ||= makeBody(F.img.getAttribute('src'), false, 'w1');
    if (quiet) {
      b.mode = F.slot ? 'kept' : 'gone';
      if (F.slot) { b.slot = () => centre(F.slot.getBoundingClientRect()); F.slot.classList.add('is-here'); }
      else Object.assign(b, centre(F.img.getBoundingClientRect()));
      show(b, false); live.delete(b);
      return;
    }
    const from = centre(F.img.getBoundingClientRect());
    const k = F.slot
      ? throwTo(b, from, W1.hub, W1.A.v, () => centre(F.slot.getBoundingClientRect()), F.n, () => {
        F.slot.classList.add('is-here', 'is-landing');
        clearTimeout(F.tm); F.tm = runtime.timeout(() => F.slot.classList.remove('is-landing'), 1000);
      }, () => { const c = centre(F.slot.getBoundingClientRect()); return W1.mask >= 359.5 || W1.mask >= angleFrom(W1.hub, c.x, c.y) + 5; })
      : knockOff(b, from, W1.hub, W1.A.v, F.n);
    M.sfx.knock(clamp(k.s / 1500, 0.35, 1), F.h % 6);
    W1.A.v *= 0.88;
  }
  function restoreHour(F, quiet) {
    F.off = false;
    if (F.slot) { clearTimeout(F.tm); F.slot.classList.remove('is-here', 'is-landing'); }
    if (quiet || !F.body) { if (F.body) { F.body.mode = 'off'; show(F.body, false); live.delete(F.body); } F.obj.style.visibility = ''; return; }
    recall(F.body, () => centre(F.img.getBoundingClientRect()), () => { if (!F.off) F.obj.style.visibility = ''; });
  }
  function updateIntro(dt) {
    const r = intro.getBoundingClientRect(), vh = innerHeight;
    const onScreen = r.top > -(sweep + hold * 0.9) && r.top < vh;
    const pr = (-r.top - sweep * 0.06) / (sweep * 0.88);
    W1.target = 360 * easeIO(clamp(pr));
    stepWipe(W1, dt, onScreen);
    const a = W1.A.x, am = W1.mask;
    if (am !== W1.shown) {
      W1.shown = am;
      hero.style.setProperty('--wa', `${am.toFixed(2)}deg`);
      hero.classList.toggle('is-wiping', am > 0 && am < 360);
      hero.classList.toggle('is-gone', am >= 360);
      root.classList.toggle('past-hero', am >= 315);
      const full = am >= 359.5;
      for (const s of sw) { const on = full || am >= s.th + 3; if (on !== s.on) { s.on = on; s.el.classList.toggle('is-in', on); } }
      if (!told && am > 45) { told = true; say('about'); }
    }
    const quiet = !onScreen || M.jumped;
    for (const F of hours) {
      if (!F.off && a >= F.at) knockHour(F, quiet);
      else if (F.off && a < Math.max(0.4, F.at - 6)) restoreHour(F, quiet);
    }
  }

  








  const work = document.getElementById('work');
  const stage = work?.querySelector('.work__stage');
  const fig = about?.querySelector('.portrait');
  const PHRASE = 'SELECTED WORK · 2023 — 2026 · A FLOWER YOU CAN STEP INTO · ';
  let lensUnder = null, lensOver = null, lens = null, lensAll = null, lensRing = null;
  let lensBody = null, blades = [], irisState = '', dWas = 0;
  if (work && stage) {
    lensUnder = document.createElement('div');
    lensUnder.className = 'lens-under'; lensUnder.setAttribute('aria-hidden', 'true');
    lensUnder.innerHTML = '<i class="lens-disc"></i>';
    work.insertBefore(lensUnder, stage);
    lensBody = lensUnder.querySelector('.lens-disc');

    lensOver = document.createElement('div');
    lensOver.className = 'lens-over'; lensOver.setAttribute('aria-hidden', 'true');
    lensRing = document.createElement('canvas');
    lensRing.className = 'lens-ring';
    lens = document.createElementNS(NS, 'svg');
    lens.setAttribute('class', 'lens'); lens.setAttribute('aria-hidden', 'true');
    lens.innerHTML = `
      <defs>
        <clipPath id="lens-in"><circle r="100"/></clipPath>
        <linearGradient id="lens-shade" x1="0" y1="1" x2="0" y2=".68">
          <stop offset="0" stop-color="#fff" stop-opacity=".22"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="lens__all">
        <g clip-path="url(#lens-in)">${'<g class="lens__blade"><rect x="0" y="-320" width="320" height="320" fill="url(#lens-shade)"/><line x1="0" y1="0" x2="320" y2="0"/></g>'.repeat(6)}</g>
      </g>`;
    lensOver.append(lensRing, lens);
    work.append(lensOver);
    lensAll = lens.querySelector('.lens__all');
    blades = [...lens.querySelectorAll('.lens__blade')];
  }

   
  function paintLensRing() {
    if (!lensRing) return;
    const S = 1600, K = S / 320, C = 160;                    
    lensRing.width = lensRing.height = S;
    const g = runtime.context(lensRing, '2d');
    g.setTransform(K, 0, 0, K, C * K, C * K);
    g.clearRect(-C, -C, C * 2, C * 2);

     
    for (const rad of [100, 119]) {
      g.beginPath();
      g.arc(0, 0, rad, 0, TAU);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 0.45;
      g.stroke();
    }

     
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      const a = (i / 60) * TAU - Math.PI / 2;
      const r0 = 125.0, r1 = major ? 132.0 : 129.0;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      g.strokeStyle = major ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.8)';
      g.lineWidth = major ? 1.1 : 0.55;
      g.stroke();
    }

     
    const textR = 109;
    g.font = '500 5.3px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const full = PHRASE.repeat(2);
    const step = TAU / full.length;
    for (let i = 0; i < full.length; i++) {
      g.save();
      g.rotate(i * step);
      g.fillText(full[i], 0, -textR);
      g.restore();
    }
  }

  function drawLens(cx, cy, lim, o, body, alpha, W, H) {
    const rBlade = lim * lerp(0.1, 1.17, o);
     
    const rHole = o <= 0.004 ? 0 : lim * lerp(0.02, 1.17, o);
    const phi = lerp(-105, 0, o);

    lens.style.opacity = alpha.toFixed(3);
    lensAll.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(lim / 100).toFixed(5)})`);

    const ringDeg = (M.y * 0.05 + M.t * 3) % 360;
    lensRing.style.opacity = alpha.toFixed(3);
    lensRing.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${(lim / 100).toFixed(5)}) rotate(${ringDeg.toFixed(2)}deg)`;

    lensBody.style.opacity = body ? alpha.toFixed(3) : 0;
    if (body) {
      lensBody.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${((lim * body) / 400).toFixed(5)})`;
    }

    const ru = (rBlade / lim) * 100;
    blades.forEach((b, i) => {
      const a0 = (phi + 60 * i) * DEG;
      b.setAttribute('transform', `translate(${(ru * Math.cos(a0)).toFixed(2)} ${(ru * Math.sin(a0)).toFixed(2)}) rotate(${(phi + 60 * i + 120).toFixed(2)})`);
    });

    if (rHole <= 0.5) {
      stage.style.clipPath = 'inset(50%)';
      M.workClip = [0, 0, 0, 0];
      return;
    }
    const ap = rHole * Math.cos(30 * DEG);
    const steps = rHole <= lim ? 6 : 48, step = 360 / steps;
    let pts = '';
    for (let j = 0; j < steps; j++) {
      const th = (phi + j * step) * DEG, rho = Math.min(ap / Math.cos((((j * step) % 60) - 30) * DEG), lim);
      pts += `${(cx + rho * Math.cos(th)).toFixed(1)}px ${(cy + rho * Math.sin(th)).toFixed(1)}px,`;
    }
    stage.style.clipPath = `polygon(${pts.slice(0, -1)})`;
    const m = Math.min(rHole, lim);
    M.workClip = [clamp((cx - m) / W), clamp((cy - m) / H), clamp((cx + m) / W), clamp((cy + m) / H)];
  }

  function lensState(next) {
    if (irisState === next) return false;
    irisState = next;
    const vis = next === 'live' ? 'visible' : 'hidden';
    if (lensUnder) lensUnder.style.visibility = vis;
    if (lensOver) lensOver.style.visibility = vis;
    if (next !== 'live') root.classList.remove('on-blue-lens');
    if (next === 'below') {
      stage.style.clipPath = 'inset(50%)';
      stage.style.setProperty('--room', '0');
      M.workClip = [0, 0, 0, 0];
      M.iris = 0;
    }
    if (next === 'open') {
      stage.style.clipPath = '';
      stage.style.setProperty('--room', '1');
      M.workClip = null;
      M.iris = 1;
    }
    return true;
  }

  const bulge = spring(0, { k: 120, c: 9 });
  let zoomWas = -1, toldWork = false;
  const lensAt = (fig?.dataset.lens || '.378,.29,.05').split(',').map(Number);
  let zoomLens = { cx: 0, cy: 0, lim: 1, body: 0, alpha: 0 };

  function updateLens(dt) {
    const top = work.getBoundingClientRect().top, vh = innerHeight;
    const W = stage.clientWidth, H = stage.clientHeight;
    const Rb = Math.min(W, H) * 0.27;
    const through = (Math.hypot(W, H) / 2 / Rb) * 1.1;

    if (covering && fig) {
       
      const zoom = vhh * 0.95, s = -top;
       
      M.workLead = (zoom + vh * 0.15) / vh;
      if (s <= 0) {
        lensState('below');
        M.zoomProgress = 0;
        M.aboutHidden = false;
        about.classList.remove('is-zooming');
        if (zoomWas !== 0) {
          zoomWas = 0;
          about.style.transform = ''; about.style.willChange = ''; about.style.visibility = ''; about.style.opacity = '';
          if (marksEl) marksEl.style.opacity = '';
        }
        return;
      }

      if (s > 12 && live.size) settleW1Bodies();

      const d = clamp((s - zoom - vh * 0.3) / (vh * 0.5));
      M.iris = ease(clamp((s - zoom * 0.5) / (zoom * 0.5 + vh * 0.8)));
      if (d > 0.02 && dWas <= 0.02 && M.dir > 0) M.sfx.shutter();
      dWas = d;

      const e = clamp(s / zoom);
      M.zoomProgress = e;
      M.aboutHidden = e >= 1;
      about.classList.toggle('is-zooming', e < 1);
      if (marksEl) marksEl.style.opacity = e < 0.16 ? (1 - clamp(e / 0.16)).toFixed(3) : '0';

      if (e !== zoomWas) {
        zoomWas = e;
        const r0 = Math.max(12, fig.offsetWidth * lensAt[2]);
        const x0 = fig.offsetLeft + fig.offsetWidth * lensAt[0];
        const y0 = fig.offsetTop + fig.offsetHeight * lensAt[1];
        const body = (Math.hypot(W, H) / 2 / Rb) * 1.05;
        const S = Math.pow((Rb * body) / r0, easeIO(e));
        const k = ease(clamp(e / 0.8));
        const cx = lerp(x0, W / 2, k), cy = lerp(y0, H / 2, k);
        const barrel = lerp(1.32, body, easeIO(e));
        about.style.opacity = (1 - ease(clamp((e - 0.82) / 0.18))).toFixed(3);
        if (e < 1) {
          about.style.visibility = '';
          about.style.willChange = 'transform';
          about.style.transformOrigin = `${x0.toFixed(1)}px ${y0.toFixed(1)}px`;
          about.style.transform = `translate3d(${(cx - x0).toFixed(1)}px,${(cy - y0).toFixed(1)}px,0) scale(${S.toFixed(4)})`;
        } else {
          about.style.visibility = 'hidden';
          about.style.transform = '';
          about.style.willChange = '';
        }
        zoomLens = { cx, cy, lim: (r0 * S) / barrel, body: barrel, alpha: clamp(e / 0.05) };
      }

      if (d >= 1) { if (lensState('open')) say('work'); return; }
      lensState('live');
      root.classList.toggle('on-blue-lens', e > 0.65 && d < 0.78);
       
      const o = ease(clamp((s - zoom * 0.78) / (zoom * 0.22 + vh * 0.28)));
      if (!toldWork && o > 0.02) { toldWork = true; say('work'); }
      stage.style.setProperty('--room', ease(clamp((d - 0.35) / 0.65)).toFixed(3));
      const z = Math.pow(through, easeIO(d));
      drawLens(zoomLens.cx, zoomLens.cy, zoomLens.lim * z, o, zoomLens.body, zoomLens.alpha, W, H);
      return;
    }

     
    M.workLead = 0;
    M.zoomProgress = 0;
    M.aboutHidden = top <= 0;
    if (zoomWas !== -2) {
      zoomWas = -2;
      if (about) { about.classList.remove('is-zooming'); about.style.transform = ''; about.style.willChange = ''; about.style.visibility = ''; about.style.opacity = ''; }
      if (marksEl) marksEl.style.opacity = '';
    }
    if (top > -vh * 0.2 && top < vh * 1.2) {
      bulge.to = clamp(Math.abs(M.vn) * 0.075, 0, 0.15);
      bulge.step(dt);
      work.style.setProperty('--bulge', `${((0.032 + Math.max(-0.02, bulge.x)) * vh).toFixed(1)}px`);
    }
    if (top > vh * 1.02) { lensState('below'); return; }
    const d = clamp((vh * 0.04 - top) / (vh * 0.5));
    M.iris = ease(clamp((vh * 0.7 - top) / (vh * 1.1)));
    if (d > 0.02 && dWas <= 0.02 && M.dir > 0) M.sfx.shutter();
    dWas = d;
    if (d >= 1) { if (lensState('open')) say('work'); return; }
    if (lensState('live')) say('work');
    root.classList.toggle('on-blue-lens', top < vh * 0.12 && d < 0.78);
    const o = ease(clamp((vh * 0.78 - top) / (vh * 0.74)));
    stage.style.setProperty('--room', ease(clamp((d - 0.3) / 0.7)).toFixed(3));
    drawLens(W / 2, lerp(H * 0.44, H * 0.5, ease(clamp(1 - top / vh))), Rb * Math.pow(through, easeIO(d)), o, 0, 1, W, H);
  }

   
  const contact = document.getElementById('contact');
  const W2 = newWipe();
  const cards = new Map();
  let warmed = false, cardsOff = 0;

  function measureFinale() {
    if (!contact) return;
    W2.hub = [innerWidth / 2, innerHeight / 2];
    contact.style.setProperty('--hx', `${W2.hub[0].toFixed(1)}px`); contact.style.setProperty('--hy', `${W2.hub[1].toFixed(1)}px`);
    W2.len = Math.hypot(innerWidth, innerHeight) * 0.54;
    W2.shown = -1;
  }
  function updateFinale(dt) {
    const vh = innerHeight, fin = vhh * 0.75;
    const left = work.getBoundingClientRect().bottom - vh;
    const pr = (fin - left - fin * 0.06) / (fin * 0.86);
    W2.target = 360 * easeIO(clamp(pr));
    stepWipe(W2, dt, left < fin + vh * 0.6);
    const a = W2.A.x, am = W2.mask;
    if (am !== W2.shown) {
      W2.shown = am;
      contact.style.setProperty('--wa', `${am.toFixed(2)}deg`);
      contact.classList.toggle('is-out', am <= 0);
      contact.classList.toggle('is-wiping', am > 0 && am < 360);
      contact.classList.toggle('is-home', am >= 330);
      stage.classList.toggle('is-gone', am >= 360);
      M.finale = am / 360;
      M.workGone = am >= 360;
    }
    if (M.jumped && (am <= 0 || am >= 360)) {
      for (const [id, c] of cards) {
        c.off = false;
        c.body.mode = 'off';
        show(c.body, false);
        live.delete(c.body);
        window.WORK?.shed(id, am >= 360);
      }
      cardsOff = 0;
      return;
    }
    if (!warmed && left < fin + vh * 0.7 && window.WORK) {
      warmed = true;
      for (const s of window.WORK.seen()) if (!cards.has(s.id)) cards.set(s.id, { body: makeBody(s.src, true, 'w2'), off: false, th: 0, at: s });
    }
    if (W2.phase !== 'during' && !cardsOff) return;
    const seen = window.WORK?.seen() || [];
    const vw = innerWidth;
    if (W2.phase === 'during') for (const s of seen) {
      let c = cards.get(s.id);
      if (c?.off) { c.at = s; continue; }
      if (c) c.at = s;
      if (s.x < 0 || s.x > vw || s.y < 0 || s.y > vh) continue;
      const th = angleFrom(W2.hub, s.x, s.y);
      if (a < th - 3 || a - th > 28 || W2.A.v < 8) continue;
      if (!c) cards.set(s.id, c = { body: makeBody(s.src, true, 'w2'), off: false, th, at: s });
      c.off = true; c.th = th; c.at = s; cardsOff++;
      window.WORK.shed(s.id, true);
      const k = knockOff(c.body, { x: s.x, y: s.y, w: Math.min(s.w, vw * 0.5), h: Math.min(s.h, vh * 0.7) }, W2.hub, W2.A.v, s.id);
      M.sfx.knock(clamp(k.s / 1700, 0.3, 0.8), s.id % 6);
    }
    for (const [id, c] of cards) {
      if (!c.off || a >= c.th - 9) continue;
      c.off = false; cardsOff--;
      recall(c.body, () => ({ x: c.at.x, y: c.at.y, w: c.at.w, h: c.at.h }), () => { if (!c.off) window.WORK?.shed(id, false); });
    }
  }

   
  let first = true;
  function update(dt) {
    if (first) dt = 0.001;
    if (intro && hero) updateIntro(dt);
    if (work && stage && lens) updateLens(dt);
    if (work && stage && contact) updateFinale(dt);
    const w = W1.grow.x > 0.01 ? W1 : W2.grow.x > 0.01 ? W2 : null;
    if (w) drawHand(w); else if (sweepEl.style.opacity !== '0') { sweepEl.style.opacity = 0; M.sfx.air(0); }
    if (live.size) stepBodies(dt);
    first = false;
  }
  function measure() { measureIntro(); paintLensRing(); measureFinale(); }

  const docTop = (el) => el.getBoundingClientRect().top + scrollY;
  M.anchors['#top'] = () => 0;
  if (intro) M.anchors['#about'] = () => docTop(intro) + sweep * 0.985;
  if (work) M.anchors['#work'] = () => docTop(work) + innerHeight * Math.max(1.85, (M.workLead || 0) + 0.65);
  M.anchors['#contact'] = () => document.documentElement.scrollHeight;

  runtime.listen(window, 'resize', measure);
  runtime.listen(window, 'load', measure);
  runtime.then(document.fonts?.ready || Promise.resolve(), paintLensRing);
  measure();
  if (intro && hero) {
    const r = intro.getBoundingClientRect();
    W1.A.snap(360 * easeIO(clamp((-r.top - sweep * 0.06) / (sweep * 0.88))));
    W1.mask = clamp(W1.A.x, 0, 360);
    for (const F of hours) if (W1.A.x >= F.at) knockHour(F, true);
  }
  M.on(update);
}
