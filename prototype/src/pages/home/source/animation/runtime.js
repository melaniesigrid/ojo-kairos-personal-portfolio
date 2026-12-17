export function createRuntime(root) {
  let active = true;
  const frames = new Set(), timers = new Set(), intervals = new Set();
  const cleanups = [], animations = new Set(), audio = new Set();
  const globals = new Map(['MOTION', 'WORK'].map(key => [key, Object.getOwnPropertyDescriptor(window, key)]));
  const snapshots = [];
  const saveNode = node => {
    snapshots.push({ node, children: [...node.childNodes], text: node.nodeType === Node.TEXT_NODE ? node.data : null, attributes: node.nodeType === Node.ELEMENT_NODE ? [...node.attributes].map(attribute => [attribute.name, attribute.value]) : null });
    node.childNodes.forEach(saveNode);
  };
  saveNode(root);
  const pageAttributes = [document.documentElement, document.body].map(node => [node, [...node.attributes].map(attribute => [attribute.name, attribute.value])]);
  const restoreAttributes = (node, attributes) => {
    for (const attribute of [...node.attributes]) node.removeAttribute(attribute.name);
    for (const [name, value] of attributes) node.setAttribute(name, value);
  };
  const guard = callback => function (...args) { if (active) return callback.apply(this, args); };

  return {
    listen(target, ...args) {
      if (!target || !active) return;
      target.addEventListener(...args);
      cleanups.push(() => target.removeEventListener(...args));
    },
    raf(callback) {
      if (!active) return 0;
      const id = requestAnimationFrame(time => { frames.delete(id); if (active) callback(time); });
      frames.add(id);
      return id;
    },
    timeout(callback, delay, ...args) {
      if (!active) return 0;
      const id = setTimeout(() => { timers.delete(id); if (active) callback(...args); }, delay);
      timers.add(id);
      return id;
    },
    interval(callback, delay, ...args) {
      if (!active) return 0;
      const id = setInterval(guard(callback), delay, ...args);
      intervals.add(id);
      return id;
    },
    observer(Observer, callback, options) {
      const observer = new Observer(guard(callback), options);
      cleanups.push(() => observer.disconnect());
      return observer;
    },
    then(promise, onFulfilled, onRejected) {
      return promise?.then(
        value => active ? onFulfilled ? onFulfilled(value) : value : undefined,
        error => { if (!active) return; if (onRejected) return onRejected(error); throw error; },
      );
    },
    fetch(input, options) {
      const controller = new AbortController();
      cleanups.push(() => controller.abort());
      return fetch(input, { ...options, signal: controller.signal });
    },
    handler(target, key, callback) {
      const previous = target[key];
      target[key] = guard(callback);
      cleanups.push(() => { target[key] = previous; });
      return target[key];
    },
    animate(target, ...args) {
      const animation = target.animate(...args);
      animations.add(animation);
      return animation;
    },
    appendBody(...nodes) {
      document.body.append(...nodes);
      cleanups.push(() => nodes.forEach(node => node.remove()));
      return nodes[0];
    },
    audioContext(Constructor) {
      const context = new Constructor();
      audio.add(context);
      return context;
    },
    context(canvas, ...args) {
      const context = canvas.getContext(...args);
      if (!context || !String(args[0]).startsWith('webgl')) return context;
      const resources = [
        ['Buffer', 'createBuffer'], ['Shader', 'createShader'], ['Program', 'createProgram'],
        ['Texture', 'createTexture'], ['Framebuffer', 'createFramebuffer'],
        ['Renderbuffer', 'createRenderbuffer'], ['VertexArray', 'createVertexArray'],
      ];
      for (const [kind, method] of resources) {
        const original = context[method];
        if (!original) continue;
        const items = new Set();
        context[method] = function (...parameters) { const item = original.apply(this, parameters); if (item) items.add(item); return item; };
        cleanups.push(() => { for (const item of items) context['delete' + kind](item); context[method] = original; });
      }
      cleanups.push(() => { context.useProgram(null); context.bindVertexArray?.(null); context.bindFramebuffer(context.FRAMEBUFFER, null); });
      return context;
    },
    dispose() {
      if (!active) return;
      active = false;
      frames.forEach(cancelAnimationFrame);
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
      animations.forEach(animation => animation.cancel());
      for (const cleanup of cleanups.reverse()) cleanup();
      for (const context of audio) context.close().catch(() => {});
      for (const snapshot of snapshots) {
        if (snapshot.attributes) restoreAttributes(snapshot.node, snapshot.attributes);
        if (snapshot.text !== null) snapshot.node.data = snapshot.text;
        if (snapshot.node.nodeType === Node.ELEMENT_NODE) snapshot.node.replaceChildren(...snapshot.children);
      }
      for (const [node, attributes] of pageAttributes) restoreAttributes(node, attributes);
      for (const [key, descriptor] of globals) {
        if (descriptor) Object.defineProperty(window, key, descriptor);
        else delete window[key];
      }
    },
  };
}
