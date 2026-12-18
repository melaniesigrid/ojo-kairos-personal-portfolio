export function initHero(runtime) {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hands = {
    h: document.getElementById('hand-h'),
    m: document.getElementById('hand-m'),
    s: document.getElementById('hand-s'),
    gh: [...document.querySelectorAll('#ghosts-h > use')],
    gm: [...document.querySelectorAll('#ghosts-m > use')],
    gs: [...document.querySelectorAll('#ghosts-s > use')],
  };
  const trail = document.getElementById('trail');
  const slot = document.getElementById('slot');
  const digital = document.getElementById('digital');
  const objs = [...document.querySelectorAll('.obj')].map((el) => ({
    el,
    img: el.querySelector('img'),
    hour: Number(el.style.getPropertyValue('--h')),
    name: el.dataset.name || '',
  }));
  const byHour = (h) => objs.find((o) => o.hour === h);

   
  document.querySelectorAll('[data-split]').forEach((word, w) => {
    const text = word.textContent;
    const blueLetters = w === 0 ? new Set([0, 1]) : new Set([3, 4, 5]);
    word.textContent = '';
    [...text].forEach((c, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = blueLetters.has(i) ? 'ch ch--blue' : 'ch';
      outer.setAttribute('aria-hidden', 'true');
      inner.textContent = c;
      inner.style.setProperty('--i', String(i + w * 5));
      outer.append(inner);
      word.append(outer);
    });
  });

   
  const wordL = hero.querySelector('.word--l'), wordR = hero.querySelector('.word--r');
  const nav = document.querySelector('.nav');
  const dialEl = document.getElementById('dial'), handsEl = hero.querySelector('.hands');
  const tallMQ = matchMedia('(max-aspect-ratio: 4/5)');

  const chrome = objs.filter((o) => /(^|\/)(heart-chrome|star|cursor|pin|disco|heart-compact|silver-key|origami-crane|chrome-shell)\.(?:png|webp)/.test(o.img.getAttribute('src') || ''));
  function measureChrome() {
    for (const o of chrome) {
      if (!o.in) continue;
      const r = o.in.getBoundingClientRect();
      o.cx = r.left + r.width / 2;
      o.cy = r.top + r.height / 2;
      o.cw = Math.max(24, r.width);
      o.ch = Math.max(24, r.height);
    }
  }

  function fitWords() {
    measureChrome();
  }
  let fitTimer = 0;
  const refit = () => { clearTimeout(fitTimer); fitTimer = runtime.timeout(fitWords, 60); };
  runtime.listen(window, 'resize', refit);
  objs.forEach((o) => { if (!o.img.complete) runtime.listen(o.img, 'load', refit, { once: true }); });
  runtime.then(document.fonts?.ready || Promise.resolve(), fitWords);

   
  let shown = slot.textContent;
  let hovered = null;
  let nowName = shown;

  function say(text) {
    if (text === shown) return;
    shown = text;
    if (reduce || !slot.animate) { slot.textContent = text; return; }
    const out = runtime.animate(slot, [{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], { duration: 160, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    out.onfinish = () => {
      slot.textContent = shown;
      out.cancel();
      runtime.animate(slot, [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
  }

  objs.forEach((o) => {
    const on = () => { hovered = o; say(o.name); };
    const off = () => { if (hovered === o) { hovered = null; say(nowName); } };
    runtime.listen(o.el, 'pointerenter', on);
    runtime.listen(o.el, 'pointerleave', off);
    runtime.listen(o.el, 'focus', on);
    runtime.listen(o.el, 'blur', off);
  });

   
  const target = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  runtime.listen(hero, 'hero:editor-reset', () => {
    target.x = target.y = cur.x = cur.y = 0;
    hero.style.setProperty('--px', '0');
    hero.style.setProperty('--py', '0');
  });
  let ptrSpeed = 0, lastPtr = null;
  if (!reduce && matchMedia('(hover: hover)').matches) {
    runtime.listen(hero, 'pointermove', (e) => {
      if (hero.classList.contains('is-editing')) return;
      const r = hero.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      const now = performance.now();
      if (lastPtr) {
        const dt = Math.max(8, now - lastPtr.t);
        const v = Math.hypot(e.clientX - lastPtr.x, e.clientY - lastPtr.y) / dt;
        ptrSpeed = Math.min(1, ptrSpeed * 0.55 + Math.min(1, v / 2.6) * 0.45);
      }
      lastPtr = { x: e.clientX, y: e.clientY, t: now };
    }, { passive: true });
    runtime.listen(hero, 'pointerleave', () => { target.x = 0; target.y = 0; lastPtr = null; });
  }

   
  const pad = (n) => String(n).padStart(2, '0');
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const INTRO_DELAY = 350;
  const INTRO_MS = 2600;
  const start = performance.now();
  let prevSec = null;
  let prevAS = null, ghostSpread = 5.0, ghostDir = 1;
  let lastStamp = '';
  if (!reduce) hero.classList.add('wind');
  const sfx = () => window.MOTION?.sfx;

  function nudge(o) {
    if (o.drag || !o.in) return;
    o.vy -= 115;
    o.vr += (o.hour % 2 ? 1 : -1) * 36;
    o.wasDragged = false;
    o.returning = true;
  }
   
  function fling(o, k) {
    o.flung = true;
    o.el.classList.add('is-flung');
    const host = o.in || o.el.querySelector('.obj__in');
    if (!host?.animate) return;
    const R = handsEl.getBoundingClientRect().width / 2 || 300;
    const a = o.hour * 30 * Math.PI / 180, sx = Math.sin(a), cy = -Math.cos(a);
    const dx = -sx * R, dy = -cy * R;
    const bow = R * 0.22, mx = dx * 0.42 - cy * bow, my = dy * 0.42 + sx * bow;
    const spin = (o.hour % 2 ? 1 : -1) * (220 + (o.hour * 37) % 160);
    const dur = 760 + k * 40;
    o.introAnim = runtime.animate(host, [
      { translate: `${dx}px ${dy}px`, scale: '.12', rotate: `${spin}deg`, opacity: 0, easing: 'cubic-bezier(.15,.55,.35,1)' },
      { offset: 0.1, opacity: 1 },
      { offset: 0.6, translate: `${mx.toFixed(1)}px ${my.toFixed(1)}px`, scale: '1.04', rotate: `${(spin * 0.12).toFixed(1)}deg`, easing: 'cubic-bezier(.5,0,.75,.6)' },
      { offset: 0.78, translate: '0 0', scale: '1.16 .82', rotate: `${(-spin * 0.02).toFixed(1)}deg`, easing: 'cubic-bezier(.3,1.6,.5,1)' },
      { offset: 0.9, scale: '.95 1.06', rotate: '0deg' },
      { translate: '0 0', scale: '1', rotate: '0deg', opacity: 1 },
    ], { duration: dur, fill: 'backwards' });
    sfx()?.tick(0.8);
    runtime.timeout(() => {
      sfx()?.land(0.22 + (parseFloat(o.el.style.getPropertyValue('--w')) || 0.3) * 0.5);
      measureChrome();
    }, dur * 0.78);
  }
  let flungN = 0;
  function windUp(aS, force) {
    for (const o of objs) if (!o.flung && (force || aS >= o.hour * 30)) fling(o, flungN++);
  }

  function frame(t) {
    runtime.raf(frame);
    if (hero.classList.contains('is-gone')) return;

    const d = new Date();
    const sec = d.getSeconds() + (reduce ? 0 : d.getMilliseconds() / 1000);
    const min = d.getMinutes() + sec / 60;
    const hr = (d.getHours() % 12) + min / 60;

    const raw = Math.min(1, Math.max(0, (t - start - INTRO_DELAY) / INTRO_MS));
    const p = reduce ? 1 : easeIO(raw);
    const wound = reduce ? 0 : Math.min(scrollY, innerHeight * 1.2);
    const lap = reduce ? 0 : 360;
    const aH = hr * 30 * p + wound * 0.03;
    const aM = min * 6 * p + wound * 0.22;
    const aS = (sec * 6 + lap) * p + wound * 1.1;
    if (!reduce && flungN < objs.length) windUp((sec * 6 + lap) * p, raw >= 1 || wound > 4 || t - start > INTRO_DELAY + INTRO_MS + 400);
    hands.h.setAttribute('transform', `rotate(${aH.toFixed(3)})`);
    hands.m.setAttribute('transform', `rotate(${aM.toFixed(3)})`);
    hands.s.setAttribute('transform', `rotate(${aS.toFixed(3)})`);
    trail.style.rotate = `${aS.toFixed(2)}deg`;

    if (!reduce) {
      const da = prevAS === null ? 0.1 : aS - prevAS;
      prevAS = aS;
      if (Math.abs(da) > 0.02) ghostDir = da < 0 ? -1 : 1;
      const boost = Math.min(1, Math.max(0, (Math.abs(da) - 0.12) / 2.2));
      ghostSpread += ((4.8 + boost * 2.8) - ghostSpread) * 0.14;
      const stepH = 4.6 + (ghostSpread - 4.8) * 0.6;
      const stepM = 3.4 + (ghostSpread - 4.8) * 0.7;
      for (let i = 0; i < hands.gh.length; i++) {
        hands.gh[i].setAttribute('transform', `rotate(${(aH - ghostDir * (i + 1) * stepH).toFixed(2)})`);
      }
      for (let i = 0; i < hands.gm.length; i++) {
        hands.gm[i].setAttribute('transform', `rotate(${(aM - ghostDir * (i + 1) * stepM).toFixed(2)})`);
      }
      for (let i = 0; i < hands.gs.length; i++) {
        hands.gs[i].setAttribute('transform', `rotate(${(aS - ghostDir * (i + 1) * ghostSpread).toFixed(2)})`);
      }
    }

    if (p === 1 && !reduce && wound < 4) {
      const a360 = ((aS % 360) + 360) % 360;
      if (prevSec !== null) {
        for (const o of objs) {
          const a = o.hour * 30;
          const crossed = prevSec <= a360 ? (a > prevSec && a <= a360) : (a > prevSec || a <= a360);
          if (crossed) nudge(o);
        }
        if (Math.floor(prevSec / 6) !== Math.floor(a360 / 6) && scrollY < innerHeight * 0.5) sfx()?.tick(0.45);
      }
      prevSec = a360;
    } else prevSec = null;

    if (raw < 1 && !reduce) {
      const all = Math.floor((d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) * p);
      const run = `${pad(Math.floor(all / 3600))}:${pad(Math.floor(all / 60) % 60)}:${pad(all % 60)}`;
      if (run !== lastStamp) { lastStamp = run; digital.textContent = run; }
      cur.x += (target.x - cur.x) * 0.07; cur.y += (target.y - cur.y) * 0.07;
      hero.style.setProperty('--px', cur.x.toFixed(4)); hero.style.setProperty('--py', cur.y.toFixed(4));
      return;
    }

    const stamp = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    if (stamp !== lastStamp) {
      lastStamp = stamp;
      digital.textContent = stamp;
      digital.dateTime = stamp;
      const o = byHour(d.getHours() % 12);
      if (o && o.name !== nowName) {
        nowName = o.name;
        if (!hovered) say(nowName);
      }
    }

    cur.x += (target.x - cur.x) * 0.07;
    cur.y += (target.y - cur.y) * 0.07;
    hero.style.setProperty('--px', cur.x.toFixed(4));
    hero.style.setProperty('--py', cur.y.toFixed(4));
  }

   
  const motion = window.MOTION;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clampNum = (v, a, b) => Math.min(b, Math.max(a, v));

  function drawObject(o) {
    o.in.style.setProperty('--dx', `${o.dx.toFixed(2)}px`);
    o.in.style.setProperty('--dy', `${o.dy.toFixed(2)}px`);
    o.in.style.setProperty('--drot', `${o.rot.toFixed(2)}deg`);
  }
  function resetObject(o) {
    o.drag = null;
    o.returning = false;
    o.wasDragged = false;
    o.dx = o.dy = o.vx = o.vy = o.rot = o.vr = 0;
    o.el.classList.remove('is-dragging', 'is-returning');
    o.in.style.removeProperty('--dx');
    o.in.style.removeProperty('--dy');
    o.in.style.removeProperty('--drot');
    o.in.style.removeProperty('translate');
    o.in.style.removeProperty('rotate');
  }

  for (const o of objs) {
    o.in = o.el.querySelector('.obj__in');
    o.dx = o.dy = o.vx = o.vy = o.rot = o.vr = 0;
    o.drag = null;
    o.returning = false;
    o.wasDragged = false;
    if (chrome.includes(o)) {
      o.el.classList.add('obj--chrome');
      o.in.style.setProperty('--sheen-image', `url("${o.img.src}")`);
    }
    runtime.listen(o.el, 'click', (e) => {
      if (o.suppressClick) { e.preventDefault(); e.stopPropagation(); }
      o.suppressClick = false;
    });
    runtime.listen(o.el, 'pointerdown', (e) => {
      if (e.button !== 0 || !o.flung || scrollY > 12 || o.el.style.visibility === 'hidden') return;
      if (o.introAnim?.playState === 'running') return;
      o.introAnim?.cancel();
      o.returning = false;
      o.el.classList.remove('is-returning');
      o.vx = o.vy = o.vr = 0;
      o.drag = {
        id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY,
        t: performance.now(), baseX: o.dx, baseY: o.dy, baseRot: o.rot, moved: false,
      };
      o.el.setPointerCapture?.(e.pointerId);
    });
    runtime.listen(o.el, 'pointermove', (e) => {
      const d = o.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      o.el.classList.add('is-dragging');
      const now = performance.now(), dt = clampNum((now - d.t) / 1000, 0.008, 0.08);
      const mix = 0.42;
      o.vx = o.vx * (1 - mix) + ((e.clientX - d.lx) / dt) * mix;
      o.vy = o.vy * (1 - mix) + ((e.clientY - d.ly) / dt) * mix;
      o.vr = o.vr * (1 - mix) + ((dx - (d.px || 0)) / dt * 0.08) * mix;
      d.px = dx;
      d.lx = e.clientX; d.ly = e.clientY; d.t = now;
      o.dx = d.baseX + dx;
      o.dy = d.baseY + dy;
      o.rot = clampNum(d.baseRot + dx * 0.08 + dy * 0.025, -32, 32);
      drawObject(o);
      e.preventDefault();
    });
    const release = (e, cancelled = false) => {
      const d = o.drag;
      if (!d || d.id !== e.pointerId) return;
      o.drag = null;
      try { if (o.el.hasPointerCapture?.(e.pointerId)) o.el.releasePointerCapture(e.pointerId); } catch {   }
      o.el.classList.remove('is-dragging');
      if (!d.moved) { resetObject(o); return; }
      o.suppressClick = true;
      runtime.timeout(() => { o.suppressClick = false; }, 300);
      if (cancelled || reduce) { resetObject(o); return; }
      if (performance.now() - d.t > 90) o.vx = o.vy = o.vr = 0;
      o.vx = clampNum(o.vx, -2400, 2400) * 0.82;
      o.vy = clampNum(o.vy, -2400, 2400) * 0.82;
      o.vr = clampNum(o.vr, -360, 360);
      o.wasDragged = true;
      o.returning = true;
      o.el.classList.add('is-returning');
    };
    runtime.listen(o.el, 'pointerup', (e) => release(e));
    runtime.listen(o.el, 'pointercancel', (e) => release(e, true));
    runtime.listen(o.el, 'lostpointercapture', (e) => { if (o.drag?.id === e.pointerId) release(e, true); });
  }

  fitWords();

  if (finePointer && !reduce) {
    runtime.listen(hero, 'pointermove', (e) => {
      if (hero.classList.contains('is-gone')) return;
      for (const o of chrome) {
        if (!o.flung || !o.cw) continue;
        const cx = o.cx + o.dx, cy = o.cy + o.dy;
        const rx = (e.clientX - cx) / Math.max(o.cw * 1.8, 180);
        const ry = (e.clientY - cy) / Math.max(o.ch * 1.8, 180);
        const sx = clampNum(0.5 + rx * 0.42, 0.12, 0.88) * 100;
        const sy = clampNum(0.5 + ry * 0.42, 0.12, 0.88) * 100;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const boost = 0.28 + 0.48 * Math.exp(-dist / 240);
        o.in.style.setProperty('--sheen-x', `${sx.toFixed(1)}%`);
        o.in.style.setProperty('--sheen-y', `${sy.toFixed(1)}%`);
        o.in.style.setProperty('--sheen-a', boost.toFixed(3));
      }
    }, { passive: true });
    runtime.listen(hero, 'pointerleave', () => {
      for (const o of chrome) {
        o.in.style.setProperty('--sheen-x', '36%');
        o.in.style.setProperty('--sheen-y', '28%');
        o.in.style.setProperty('--sheen-a', '0.26');
      }
    });
  }

  runtime.listen(window, 'scroll', () => {
    if (scrollY <= 12) return;
    for (const o of objs) if (o.drag || o.returning) resetObject(o);
  }, { passive: true });

  let typeSpeed = 0, drawnType = -1;
  function detailFrame(dt) {
    if (hero.classList.contains('is-gone')) {
      ptrSpeed = 0;
      return;
    }
    ptrSpeed *= Math.exp(-dt * 7);
    const scrollSpd = motion && !reduce ? clampNum(Math.abs(motion.vn) * 1.45, 0, 1) : 0;
    const speed = !reduce ? clampNum(Math.max(scrollSpd, ptrSpeed * 0.65), 0, 1) : 0;
    typeSpeed += (speed - typeSpeed) * (1 - Math.exp(-dt * 10));
    if (Math.abs(typeSpeed - drawnType) > 0.003) {
      const opsz = Math.round(96 - typeSpeed * 48);
      wordL?.style.setProperty('font-variation-settings', `"wght" ${Math.round(500 + typeSpeed * 165)}, "opsz" ${opsz}`);
      wordR?.style.setProperty('font-variation-settings', `"wght" ${Math.round(400 + typeSpeed * 165)}, "opsz" ${opsz}`);
      drawnType = typeSpeed;
    }
    for (const o of objs) {
      if (!o.returning) continue;
      let n = Math.max(1, Math.ceil(dt / 0.006));
      const h = dt / n;
      while (n--) {
        o.vx += (-58 * o.dx - 11 * o.vx) * h;
        o.vy += (-58 * o.dy - 11 * o.vy) * h;
        o.vr += (-90 * o.rot - 13 * o.vr) * h;
        o.dx += o.vx * h;
        o.dy += o.vy * h;
        o.rot += o.vr * h;
      }
      if (Math.hypot(o.dx, o.dy) < 0.22 && Math.hypot(o.vx, o.vy) < 0.8 && Math.abs(o.rot) < 0.05) {
        const loud = o.wasDragged;
        resetObject(o);
        if (loud) sfx()?.land(0.16);
      } else drawObject(o);
    }
  }
  if (motion) motion.on(detailFrame);
  else {
    let detailLast = performance.now();
    const detailLoop = (now) => {
      const dt = clampNum((now - detailLast) / 1000, 0.001, 0.05);
      detailLast = now;
      detailFrame(dt);
      runtime.raf(detailLoop);
    };
    runtime.raf(detailLoop);
  }

  const first = byHour(new Date().getHours() % 12);
  if (first) { nowName = shown = first.name; slot.textContent = first.name; }
  runtime.raf(frame);
}
