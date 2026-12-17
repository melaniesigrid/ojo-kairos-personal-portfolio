export function initContact(runtime) {
  const section = document.getElementById('contact');
  const canvas = document.getElementById('phones');
  const titleEl = document.getElementById('contact-title');
  if (!section || !canvas || !titleEl) return;
  const gl = runtime.context(canvas, 'webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI = Math.PI, TAU = PI * 2, RAD = PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const pad = (n) => String(n).padStart(2, '0');
  const rnd = (i) => { const x = Math.sin(i * 91.345 + 7.13) * 43758.5453; return x - Math.floor(x); };

   
  const mul = (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
  const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const scale = (s) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1];
  const scale3 = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];

  

  const ATTACH = [0, 1.16, -0.02];
  function buildHandset() {
    const P = [], U = [], I = [];
    const se = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e);
    const grid = (nu, nv, f) => {
      const s = P.length / 3;
      for (let j = 0; j <= nu; j++) for (let k = 0; k <= nv; k++) { const p = f(j / nu, k / nv); P.push(p[0], p[1], p[2]); U.push(p[3], p[4], p[5]); }
      for (let j = 0; j < nu; j++) for (let k = 0; k < nv; k++) { const a = s + j * (nv + 1) + k, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    };
     
    const H = 0.9, A = 0.165, B = 0.12;
    grid(56, 32, (u, v) => {
      const y = lerp(-H, H, u), ph = v * TAU;
      const zc = -0.13 * (1 - (y / H) ** 2);
      return [A * se(Math.cos(ph), 0.5), y, zc + B * se(Math.sin(ph), 0.5), 0, 0, 0];
    });
     
    for (const [cy, R] of [[0.84, 0.37], [-0.84, 0.35]]) {
      const D = 0.165, z0 = 0.06;
      grid(36, 56, (u, v) => {
        const s = u * PI, ph = v * TAU;
        const rho = R * Math.pow(Math.sin(s), 0.6), z = z0 + D * se(Math.cos(s), 0.6);
        const x = rho * Math.cos(ph), y = rho * Math.sin(ph);
        return [x, cy + y, z, x / R, y / R, z > z0 + D * 0.55 ? 1 : 0];
      });
    }
     
    const N = new Float32Array(P.length), key = new Map(), ids = new Int32Array(P.length / 3);
    for (let i = 0; i < P.length / 3; i++) {
      const k = `${P[i * 3].toFixed(4)},${P[i * 3 + 1].toFixed(4)},${P[i * 3 + 2].toFixed(4)}`;
      if (!key.has(k)) key.set(k, i);
      ids[i] = key.get(k);
    }
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
      const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
      const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const v of [a, b, c]) { const r = ids[v] * 3; N[r] += nx; N[r + 1] += ny; N[r + 2] += nz; }
    }
    for (let i = 0; i < P.length / 3; i++) {
      const r = ids[i] * 3, l = Math.hypot(N[r], N[r + 1], N[r + 2]) || 1;
      N[i * 3] = N[r] / l; N[i * 3 + 1] = N[r + 1] / l; N[i * 3 + 2] = N[r + 2] / l;
    }
    return { P: new Float32Array(P), N, U: new Float32Array(U), I: new Uint32Array(I) };
  }
   
  const COILS = 34, CSEG = COILS * 12, CSIDE = 7;
  function buildCord() {
    const T = [], I = [];
    for (let j = 0; j <= CSEG; j++) for (let k = 0; k <= CSIDE; k++) T.push(j / CSEG, (k / CSIDE) * TAU);
    for (let j = 0; j < CSEG; j++) for (let k = 0; k < CSIDE; k++) { const a = j * (CSIDE + 1) + k, b = a + CSIDE + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    return { T: new Float32Array(T), I: new Uint32Array(I) };
  }

   
  const BODY_V = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aUv;
  uniform mat4 uM, uV, uP;
  out vec3 vN, vV, vUv;
  void main() {
    vec4 v = uV * uM * vec4(aPos, 1.);
    vV = v.xyz; vN = mat3(uV) * mat3(uM) * aNor; vUv = aUv;
    gl_Position = uP * v;
  }`;
  const CORD_V = `#version 300 es
  layout(location=0) in vec2 aT;
  uniform mat4 uV, uP; uniform vec3 uA, uB; uniform float uSpin;
  out vec3 vN, vV, vUv;
  void main() {
    float t = aT.x, ph = aT.y;
    vec3 axis = uB - uA, ax = normalize(axis);
    vec3 X = normalize(cross(ax, vec3(0., 0., 1.))), Z = cross(X, ax);
    float ends = smoothstep(0., .02, t) * smoothstep(1., .955, t);        
    float th = 6.2831853 * ${COILS}. * t + uSpin;
    vec3 radial = cos(th) * X + sin(th) * Z;
    vec3 n = cos(ph) * radial + sin(ph) * ax;
    vec3 p = uA + axis * t + radial * .085 * ends + n * .026;
    vec4 v = uV * vec4(p, 1.);
    vV = v.xyz; vN = mat3(uV) * n; vUv = vec3(t, 0., 2.);
    gl_Position = uP * v;
  }`;
  

  const TOON = `
  const vec3 KEYL = normalize(vec3(-.4, .8, .45));
  const vec3 INK = vec3(.043, .043, .047);
  const vec3 CH_D = vec3(.62, .66, .73), CH_M = vec3(.85, .87, .91), CH_L = vec3(.975, .98, .985);    
  const vec3 BK_D = vec3(.03, .03, .036), BK_M = vec3(.075, .078, .09), BK_L = vec3(.22, .23, .27);    
  const vec3 BL_D = vec3(0., .25, .64), BL_M = vec3(.008, .44, .9), BL_L = vec3(.38, .64, 1.);           
  vec3 toon(vec3 n, vec3 V, vec3 dk, vec3 md, vec3 lt, float glint) {
    float l = dot(n, KEYL), a = fwidth(l) + 1e-3;
    vec3 c = mix(dk, md, smoothstep(.04 - a, .04 + a, l));
    c = mix(c, lt, smoothstep(.8 - a, .8 + a, l));
    float s = dot(reflect(-V, n), KEYL), b = fwidth(s) + 1e-3;
    return mix(c, vec3(1.), smoothstep(.94 - b, .94 + b, s) * glint);
  }
  float outline(vec3 n, vec3 V) { float e = dot(n, V), a = fwidth(e) + 1e-3; return 1. - smoothstep(.2 - a, .2 + a, e); }`;
  const BODY_F = `#version 300 es
  precision highp float;
  in vec3 vN, vV, vUv;
  uniform int uMat;
  out vec4 o;
  ${TOON}
  void main() {
    vec3 n = normalize(vN), V = normalize(-vV);
    if (dot(n, V) < 0.) n = -n;
    float holes = 0., groove = 0.;
    if (vUv.z > .5 && vUv.z < 1.5) {                                     
      vec2 q = vUv.xy; float r = length(q);
      float d = r - .075;
      for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; d = min(d, length(q - .29 * vec2(cos(a), sin(a))) - .06); }
      for (int i = 0; i < 12; i++) { float a = float(i) * .5236 + .26; d = min(d, length(q - .54 * vec2(cos(a), sin(a))) - .052); }
      float aa = max(fwidth(d), 1e-4);
      holes = 1. - smoothstep(-aa, aa, d);
      float gw = fwidth(r) * 1.2;
      groove = 1. - smoothstep(.012, .012 + gw, abs(r - .76));
    }
    vec3 c;
    if (uMat == 0) c = toon(n, V, CH_D, CH_M, CH_L, 1.);
    else if (uMat == 1) c = toon(n, V, BK_D, BK_M, BK_L, .9);
    else c = toon(n, V, BL_D, BL_M, BL_L, .9);
    c = mix(c, INK, max(holes, groove));
    if (vUv.z < 1.5) c = mix(c, INK, outline(n, V));                      
    o = vec4(c, 1.);
  }`;

   
  const TYPE_V = `#version 300 es
  uniform mat4 uM, uV, uP;
  out vec2 vQ;
  void main() {
    vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
    vQ = q;
    gl_Position = uP * uV * uM * vec4(q, 0., 1.);
  }`;
  const TYPE_F = `#version 300 es
  precision highp float;
  in vec2 vQ;
  uniform sampler2D uTex;
  uniform float uIn;
  uniform vec3 uCol;
  out vec4 o;
  void main() {
    vec2 uv = vec2(vQ.x, -vQ.y) * .5 + .5;                              
    uv.y -= (1. - uIn) * 1.02;                                           
    if (uv.y < 0. || uv.y > 1.) discard;
    float a = texture(uTex, uv).a;
    if (a < .004) discard;
    o = vec4(uCol * a, a);
  }`;

  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = (v, f) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, v)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  let bodyP, cordP, typeP;
  try { bodyP = program(BODY_V, BODY_F); cordP = program(CORD_V, BODY_F); typeP = program(TYPE_V, TYPE_F); }
  catch (err) { console.error(err); return; }
  section.classList.add('has-gl');
  const U = (p, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const uB = U(bodyP, ['uM', 'uV', 'uP', 'uMat']);
  const uC = U(cordP, ['uV', 'uP', 'uA', 'uB', 'uSpin', 'uMat']);
  const uT = U(typeP, ['uM', 'uV', 'uP', 'uTex', 'uIn', 'uCol']);

  const hs = buildHandset();
  const hsVao = gl.createVertexArray(); gl.bindVertexArray(hsVao);
  [hs.P, hs.N, hs.U].forEach((d, i) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, hs.I, gl.STATIC_DRAW);
  const cord = buildCord();
  const cordVao = gl.createVertexArray(); gl.bindVertexArray(cordVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cord.T, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cord.I, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const emptyVao = gl.createVertexArray();

   
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const hex = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const DEPTH = [-1.3, 1.5, -0.2, 0.9];                     
  const PADY = 0.35;                                        
  const lines = [...titleEl.querySelectorAll('.l')].map((el, i) => ({
    el, i, z: DEPTH[i % DEPTH.length], tex: gl.createTexture(), w: 0, h: 0, key: '',
    t: 0, in: reduce ? 1 : 0, oy: 0, vy: 0, cx: 0, cy: 0,
  }));
  const paint = document.createElement('canvas'), pctx = runtime.context(paint, '2d');
  function drawLines(force) {
    const c = canvas.getBoundingClientRect();
    for (const L of lines) {
      const r = L.el.getBoundingClientRect(), cs = getComputedStyle(L.el.querySelector('em') || L.el);
      L.cx = r.left + r.width / 2 - c.left; L.cy = r.top + r.height / 2 - c.top;
      L.w = r.width; L.h = r.height * (1 + PADY * 2);
      const k = Math.min(2, 2048 / Math.max(1, L.w));
      const key = `${L.w.toFixed(1)}|${L.h.toFixed(1)}|${cs.font}|${k}`;
      if (key === L.key && !force) continue;
      L.key = key;
      paint.width = Math.max(2, Math.round(L.w * k)); paint.height = Math.max(2, Math.round(L.h * k));
      const g = pctx;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, L.w, L.h);
      g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      const m = g.measureText(L.el.textContent.trim());
      g.fillText(L.el.textContent.trim(), L.w / 2, L.h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      gl.bindTexture(gl.TEXTURE_2D, L.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paint);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
  }
  runtime.then(document.fonts?.ready, () => drawLines(true));

   
  const FOV = 30 * RAD, CAMZ = 19;
  const G = 40, K = 110, CD = 2.6;                          
  let W = 0, H = 0, aspect = 1, phones = [];
  const halfH = (z) => (CAMZ - z) * Math.tan(FOV / 2);
  function layout() {
    const tall = aspect < 0.8;
    const n = tall ? 6 : 9;
    const zs = [-3, 1.2, -1.6, 2.2, -4.2, 0.4, -2.4, 1.6, -0.8];
    const mats = tall ? [0, 1, 2, 0, 1, 0] : [0, 1, 0, 1, 2, 0, 1, 0, 1];
    const old = phones;
    phones = Array.from({ length: n }, (_, i) => {
      const z = zs[i % zs.length], hh = halfH(z), hw = hh * aspect;
      const f = -0.9 + (1.8 * (i + 0.5)) / n + (rnd(i) - 0.5) * 0.08;
      const frac = lerp(0.24, 0.66, rnd(i + 30));           
      const s = lerp(1.0, 1.18, rnd(i + 40));
      const top = hh + 3.2;                                 
      const yc = hh - frac * 2 * hh;
      const rest = top - yc - ATTACH[1] * s;
      const p = old[i] && old[i].z === z ? old[i] : { l: 0.3, lv: 0, th: 0, tv: 0, ps: 0, pv: 0, out: false, ring: -9, at: 0 };
      return Object.assign(p, {
        i, x: f * hw, z, top, s, rest, mat: mats[i],
        ps0: (rnd(i + 50) - 0.5) * 2.6, tx: (rnd(i + 60) - 0.5) * 0.35, sx: 0, sy: 0, sr: 0,
      });
    });
    if (reduce) phones.forEach((p) => { p.out = true; p.l = p.rest; });
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (w === W && h === H) return;
    W = canvas.width = w; H = canvas.height = h;
    const a = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    if (Math.abs(a - aspect) > 1e-3 || !phones.length) { aspect = a; layout(); }
  }

   
  let pointer = null;
  runtime.listen(section, 'pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (pointer) {
      const dx = x - pointer.x;
      for (const p of phones) {
        const near = 1 - clamp(Math.hypot(x - p.sx, y - p.sy) / (p.sr * 1.15));
        if (near <= 0) continue;
        p.tv += clamp(dx * 0.006, -0.5, 0.5) * near;
        p.pv += clamp(dx * 0.02, -1.5, 1.5) * near;
      }
    }
    pointer = { x, y };
  });
  runtime.listen(section, 'pointerleave', () => { pointer = null; });
  runtime.listen(canvas, 'click', (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 1e9;
    for (const p of phones) { const d = Math.hypot(x - p.sx, y - p.sy); if (d < p.sr && d < bd) { bd = d; best = p; } }
    if (best) ring(best);
  });
  function ring(p) {
    p.ring = 0; p.tv += (rnd(p.i + performance.now()) - 0.5) * 0.4;
    lines.forEach((L) => { L.vy += (rnd(p.i + L.i * 7) - 0.3) * 1.6 / (1 + Math.abs(L.z - p.z)); });    
    window.MOTION?.sfx?.bell();
  }
   
  const bell = (t) => (t < 0 || t > 1.9 ? 0 : (t < 0.7 || (t > 1.05 && t < 1.75) ? 1 : 0));

   
  function opened() {
    const top = section.getBoundingClientRect().top, vh = innerHeight;
     
     
    const M = window.MOTION;
    if (M && !reduce && document.documentElement.classList.contains('flowing')) {
      const e = clamp(M.finale * 1.25);
      return { e, top: e > 0 ? 0 : vh * 2, vh, hidden: e <= 0 };
    }
    return { e: clamp((vh * 0.62 - top) / (vh * 0.6)), top, vh, hidden: false };
  }

   
  let visible = false, last = performance.now(), clock = 0, wasHidden = false;
  const cam = { x: 0, y: 0 };
  runtime.observer(IntersectionObserver, ([en]) => {
    visible = en.isIntersecting;
    if (visible) { last = performance.now(); runtime.raf(frame); }
  }).observe(section);
  runtime.listen(window, 'resize', resize);

  function step(p, dt, t) {
    if (!p.out) return;
     
    const slack = p.rest - G / K;
    const stretch = p.l - slack;
    const la = G - (stretch > 0 ? K * stretch + CD * p.lv : 0);
    p.lv += la * dt; p.l += p.lv * dt;
     
    const L = p.l + 1.2 * p.s;
    p.tv += (-(G / L) * Math.sin(p.th) - 0.35 * p.tv) * dt;
    p.th += p.tv * dt;
     
    const want = p.ps0 + 0.35 * Math.sin(t * 0.27 + p.i * 1.7);
    p.pv += (-2.2 * (p.ps - want) - 0.6 * p.pv + 0.5 * p.lv * (stretch > 0 ? 1 : 0)) * dt;
    p.ps += p.pv * dt;
  }

  function frame(now) {
    if (!visible) return;
    runtime.raf(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; clock += dt;
    resize();
    const { e, top, vh, hidden } = opened();

     
    if (top > vh * 1.05 && !reduce) phones.forEach((p) => { p.out = false; p.l = 0.3; p.lv = 0; p.th = 0; p.tv = 0; p.at = 0; });
    if (hidden) {                                            
      lines.forEach((L) => { L.t = 0; L.in = 0; });
      if (!wasHidden) { wasHidden = true; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
      return;
    }
    wasHidden = false;
    if (e > 0.45) phones.forEach((p, n) => {
      if (p.out) return;
      p.at += dt;
      if (p.at > ((n * 5) % phones.length) * 0.09) { p.out = true; p.lv = 2; }
    });
    const sub = 4;
    for (let s = 0; s < sub; s++) for (const p of phones) step(p, dt / sub, clock);
    for (const p of phones) if (p.ring > -9) { p.ring += dt; if (p.ring > 2.2) p.ring = -9; }

     
    if (top > vh * 1.05 && !reduce) lines.forEach((L) => { L.t = 0; L.in = 0; });
    for (const L of lines) {
      if (e > 0.35 && !reduce) { L.t += dt; L.in = 1 - Math.pow(1 - clamp((L.t - 0.15 - L.i * 0.13) / 0.9), 3); }
      L.vy += (-90 * L.oy - 7 * L.vy) * dt; L.oy += L.vy * dt;
    }
     
    {
      const mx = pointer ? (pointer.x / canvas.clientWidth) * 2 - 1 : 0, my = pointer ? (pointer.y / canvas.clientHeight) * 2 - 1 : 0;
      cam.x += ((reduce ? 0 : mx * 0.45) - cam.x) * (1 - Math.exp(-dt * 3));
      cam.y += ((reduce ? 0 : -my * 0.25) - cam.y) * (1 - Math.exp(-dt * 3));
    }
    drawLines(false);

     
    const P = persp(FOV, aspect, 1, 80), V = move(-cam.x, -cam.y, -CAMZ), VP = mul(P, V);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    for (const p of phones) {
      if (!p.out && !reduce) { p.sr = 0; continue; }
      const b = bell(p.ring);
      const th = p.th + b * 0.05 * Math.sin(clock * 58 + p.i);
      const ps = p.ps + b * 0.12 * Math.sin(clock * 47);
      const l = p.l + b * 0.04 * Math.sin(clock * 71);
      const A = [p.x, p.top, p.z];
      const B = [A[0] + Math.sin(th) * l, A[1] - Math.cos(th) * l, A[2]];
      const M = mul(mul(mul(mul(mul(move(...B), rotZ(th)), rotY(ps)), rotX(p.tx)), scale(p.s)), move(-ATTACH[0], -ATTACH[1], -ATTACH[2]));
       
      const c3 = [B[0] - Math.sin(th) * ATTACH[1] * p.s, B[1] - Math.cos(th) * ATTACH[1] * p.s, B[2]];
      const w = VP[3] * c3[0] + VP[7] * c3[1] + VP[11] * c3[2] + VP[15];
      p.sx = ((VP[0] * c3[0] + VP[4] * c3[1] + VP[8] * c3[2] + VP[12]) / w * 0.5 + 0.5) * cw;
      p.sy = (0.5 - (VP[1] * c3[0] + VP[5] * c3[1] + VP[9] * c3[2] + VP[13]) / w * 0.5) * ch;
      p.sr = (1.25 * p.s * ch) / (2 * halfH(p.z));
      gl.useProgram(bodyP);
      gl.uniformMatrix4fv(uB.uM, false, M); gl.uniformMatrix4fv(uB.uV, false, V); gl.uniformMatrix4fv(uB.uP, false, P);
      gl.uniform1i(uB.uMat, p.mat);
      gl.bindVertexArray(hsVao);
      gl.drawElements(gl.TRIANGLES, hs.I.length, gl.UNSIGNED_INT, 0);
      gl.useProgram(cordP);
      gl.uniformMatrix4fv(uC.uV, false, V); gl.uniformMatrix4fv(uC.uP, false, P);
      const end = [B[0] - Math.sin(th) * 0.02, B[1] + Math.cos(th) * 0.02, B[2]];
      gl.uniform3f(uC.uA, ...A); gl.uniform3f(uC.uB, ...end);
      gl.uniform1f(uC.uSpin, -ps * 0.5);
      gl.uniform1i(uC.uMat, p.mat === 0 ? 1 : p.mat);
      gl.bindVertexArray(cordVao);
      gl.drawElements(gl.TRIANGLES, cord.I.length, gl.UNSIGNED_INT, 0);
    }

     
    gl.depthMask(false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(typeP);
    gl.uniformMatrix4fv(uT.uV, false, V); gl.uniformMatrix4fv(uT.uP, false, P);
    gl.uniform3f(uT.uCol, ...hex(css('--blue') || '#0270E5'));
    gl.bindVertexArray(emptyVao);
    for (const L of lines) {
      if (L.in <= 0 || !L.w) continue;
      const hz = halfH(L.z);
       
      const X = ((L.cx / cw) * 2 - 1) * hz * aspect, Y = (1 - (L.cy / ch) * 2) * hz + L.oy * 0.12;
      const Mt = mul(mul(move(X, Y, L.z), rotZ(L.oy * 0.02 * (L.i % 2 ? 1 : -1))), scale3((L.w / ch) * hz, (L.h / ch) * hz, 1));
      gl.uniformMatrix4fv(uT.uM, false, Mt);
      gl.uniform1f(uT.uIn, L.in);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.tex); gl.uniform1i(uT.uTex, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);
  }
}
