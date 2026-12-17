import defaultLayout from '../config/momo-hero-layout.json';
export function initEditor(runtime) {
  const hero = document.querySelector('.hero');
  const toggle = document.getElementById('hero-edit-toggle');
  const panel = document.getElementById('hero-editor');
  const fields = document.getElementById('hero-editor-fields');
  const status = document.getElementById('hero-editor-status');
  if (!hero || !toggle || !panel || !fields || !status) return;

  const words = [...hero.querySelectorAll('[data-split]')].map((el, index) => ({
    el,
    id: index === 0 ? 'momo' : 'profile',
    text: el.textContent,
  }));
  const mode = matchMedia('(max-aspect-ratio: 4/5)').matches ? 'portrait' : 'landscape';
  const storageKey = `momo.hero.layout.v1.${mode}`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const round = (value) => Math.round(value * 100) / 100;
  let editing = false;
  let drag = null;
  let current = [];

  function capture() {
    const bounds = hero.getBoundingClientRect();
    return words.map((word) => {
      const rect = word.el.getBoundingClientRect();
      return {
        fontSizePx: round(parseFloat(getComputedStyle(word.el).fontSize)),
        xPct: round((rect.left + rect.width / 2 - bounds.left) / bounds.width * 100),
        yPct: round((rect.top + rect.height / 2 - bounds.top) / bounds.height * 100),
      };
    });
  }

  function apply(index) {
    const word = words[index];
    const layout = current[index];
    word.el.style.left = `${layout.xPct}%`;
    word.el.style.right = 'auto';
    word.el.style.top = `${layout.yPct}%`;
    word.el.style.bottom = 'auto';
    word.el.style.setProperty('--wx', '-50%');
    word.el.style.setProperty('--wy', '-50%');
    word.el.style.fontSize = `${layout.fontSizePx}px`;
  }

  function updateFields() {
    words.forEach((word, index) => {
      word.range.value = current[index].fontSizePx;
      word.number.value = current[index].fontSizePx;
      word.position.textContent = `X ${current[index].xPct.toFixed(1)}% · Y ${current[index].yPct.toFixed(1)}%`;
    });
  }

  function changed() {
    status.textContent = 'Unsaved changes. Save on this device or export the JSON.';
  }

  function update(index, values) {
    current[index] = { ...current[index], ...values };
    apply(index);
    updateFields();
    changed();
  }

  words.forEach((word, index) => {
    const group = document.createElement('div');
    group.className = 'hero-editor__group';
    const label = document.createElement('div');
    label.className = 'hero-editor__label';
    const name = document.createElement('strong');
    name.textContent = word.text;
    const position = document.createElement('span');
    position.className = 'hero-editor__position';
    label.append(name, position);
    const size = document.createElement('div');
    size.className = 'hero-editor__size';
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '8';
    range.max = '500';
    range.step = '1';
    range.setAttribute('aria-label', `${word.text} font size in pixels`);
    const number = document.createElement('input');
    number.type = 'number';
    number.min = '8';
    number.max = '500';
    number.step = '1';
    number.setAttribute('aria-label', `${word.text} exact font size in pixels`);
    size.append(range, number);
    group.append(label, size);
    fields.append(group);
    Object.assign(word, { range, number, position });

    runtime.listen(range, 'input', () => update(index, { fontSizePx: Number(range.value) }));
    runtime.listen(number, 'change', () => {
      const value = Number(number.value);
      if (!Number.isFinite(value)) { updateFields(); return; }
      update(index, { fontSizePx: clamp(value, 8, 500) });
    });

    word.el.tabIndex = -1;
    runtime.listen(word.el, 'pointerdown', (event) => {
      if (!editing || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = word.el.getBoundingClientRect();
      drag = {
        index,
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left - rect.width / 2,
        offsetY: event.clientY - rect.top - rect.height / 2,
      };
      word.el.setPointerCapture?.(event.pointerId);
      word.el.classList.add('is-editing-drag');
    });
    runtime.listen(word.el, 'pointermove', (event) => {
      if (!drag || drag.pointerId !== event.pointerId || drag.index !== index) return;
      event.preventDefault();
      event.stopPropagation();
      const bounds = hero.getBoundingClientRect();
      update(index, {
        xPct: round(clamp((event.clientX - drag.offsetX - bounds.left) / bounds.width * 100, -50, 150)),
        yPct: round(clamp((event.clientY - drag.offsetY - bounds.top) / bounds.height * 100, -50, 150)),
      });
    });
    const endDrag = (event) => {
      if (!drag || drag.pointerId !== event.pointerId || drag.index !== index) return;
      try { word.el.releasePointerCapture?.(event.pointerId); } catch {   }
      word.el.classList.remove('is-editing-drag');
      drag = null;
    };
    runtime.listen(word.el, 'pointerup', endDrag);
    runtime.listen(word.el, 'pointercancel', endDrag);
    runtime.listen(word.el, 'keydown', (event) => {
      if (!editing) return;
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (directions[event.key]) {
        event.preventDefault();
        const [dx, dy] = directions[event.key];
        const step = event.shiftKey ? 2 : 0.25;
        update(index, {
          xPct: round(clamp(current[index].xPct + dx * step, -50, 150)),
          yPct: round(clamp(current[index].yPct + dy * step, -50, 150)),
        });
      } else if (event.key === '+' || event.key === '=' || event.key === '-') {
        event.preventDefault();
        const direction = event.key === '-' ? -1 : 1;
        update(index, { fontSizePx: clamp(current[index].fontSizePx + direction * (event.shiftKey ? 10 : 1), 8, 500) });
      }
    });
  });

  function payload() {
    const bounds = hero.getBoundingClientRect();
    return {
      version: 1,
      viewport: { width: Math.round(bounds.width), height: Math.round(bounds.height), mode },
      words: words.map((word, index) => ({
        id: word.id,
        text: word.text,
        fontSizePx: current[index].fontSizePx,
        letterSpacing: getComputedStyle(word.el).letterSpacing,
        letterSpacingEm: Number((parseFloat(getComputedStyle(word.el).letterSpacing) / current[index].fontSizePx).toFixed(4)),
        xPct: current[index].xPct,
        yPct: current[index].yPct,
        xPx: round(bounds.width * current[index].xPct / 100),
        yPx: round(bounds.height * current[index].yPct / 100),
      })),
    };
  }

  function validLayout(data) {
    return data?.version === 1 && Array.isArray(data.words) && data.words.length === words.length && data.words.every((word) =>
      Number.isFinite(word.fontSizePx) && Number.isFinite(word.xPct) && Number.isFinite(word.yPct));
  }

  function restoreSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!validLayout(saved)) return false;
      current = saved.words.map((word) => ({
        fontSizePx: clamp(word.fontSizePx, 8, 500),
        xPct: clamp(word.xPct, -50, 150),
        yPct: clamp(word.yPct, -50, 150),
      }));
      current.forEach((_, index) => apply(index));
      status.textContent = 'Restored the layout saved on this device.';
      return true;
    } catch { return false; }
  }

  async function restoreExportedDefault() {
    try {
      const data = JSON.parse(JSON.stringify(defaultLayout));
      if (!validLayout(data)) return;
      current = data.words.map((word) => ({
        fontSizePx: clamp(word.fontSizePx, 8, 500),
        xPct: clamp(word.xPct, -50, 150),
        yPct: clamp(word.yPct, -50, 150),
      }));
      current.forEach((_, index) => apply(index));
      updateFields();
      status.textContent = 'Using the default momo-hero-layout.json.';
    } catch {   }
  }

  function setEditing(next) {
    editing = next;
    hero.classList.toggle('is-editing', next);
    toggle.setAttribute('aria-expanded', String(next));
    toggle.textContent = next ? 'Close editor' : 'Edit hero';
    panel.hidden = !next;
    hero.style.setProperty('--px', '0');
    hero.style.setProperty('--py', '0');
    hero.dispatchEvent(new Event('momo:editor-reset'));
    words.forEach((word) => { word.el.tabIndex = next ? 0 : -1; });
    if (next) {
      updateFields();
      words[0].number.focus();
    } else {
      if (drag) words[drag.index].el.classList.remove('is-editing-drag');
      drag = null;
      toggle.focus();
    }
  }

  runtime.listen(toggle, 'click', () => {
    if (!editing) { setEditing(true); return; }
    if (panel.hidden) {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.textContent = 'Close editor';
      updateFields();
      words[0].number.focus();
    } else setEditing(false);
  });
  runtime.listen(document.getElementById('hero-editor-arrange'), 'click', () => {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Show controls';
    words[0].el.focus();
  });
  runtime.listen(document.getElementById('hero-editor-close'), 'click', () => setEditing(false));
  runtime.listen(document, 'keydown', (event) => {
    if (event.key === 'Escape' && editing) setEditing(false);
  });
  runtime.listen(hero, 'wheel', (event) => {
    if (editing && !panel.contains(event.target)) event.preventDefault();
  }, { passive: false });

  runtime.listen(document.getElementById('hero-editor-save'), 'click', () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(payload()));
        status.textContent = 'Saved on this device. Reloading will restore this layout.';
    } catch {
      status.textContent = 'This browser could not save locally. Use Export JSON instead.';
    }
  });
  runtime.listen(document.getElementById('hero-editor-export'), 'click', () => {
    const blob = new Blob([JSON.stringify(payload(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'momo-hero-layout.json';
    runtime.appendBody(link);
    link.click();
    link.remove();
    runtime.timeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Exported momo-hero-layout.json.";
  });
  runtime.listen(document.getElementById('hero-editor-copy'), 'click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload(), null, 2));
      status.textContent = "JSON copied to clipboard.";
    } catch {
      status.textContent = 'Clipboard access was unavailable. Use Export JSON instead.';
    }
  });
  runtime.listen(document.getElementById('hero-editor-reset'), 'click', () => {
    try { localStorage.removeItem(storageKey); } catch {   }
    words.forEach((word) => {
      ['left', 'right', 'top', 'bottom', 'font-size', '--wx', '--wy'].forEach((property) => word.el.style.removeProperty(property));
    });
    current = capture();
    updateFields();
    status.textContent = 'Restored the coded layout, text and letter spacing.';
  });

  current = capture();
  if (!restoreSaved()) restoreExportedDefault();
  updateFields();
}
