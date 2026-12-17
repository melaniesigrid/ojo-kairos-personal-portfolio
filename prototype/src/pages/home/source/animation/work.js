import { WORK_IMAGES } from '../workImages.ts';
export function initWork(runtime) {
  const section = document.getElementById('work');
  const canvas = document.getElementById('scene');
  const list = document.getElementById('work-index');
  if (!section || !canvas || !list) return;
  const stage = canvas.parentElement;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI = Math.PI;
  const RAD = PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
  const pad = (n) => String(n).padStart(2, '0');
  const norm = (d) => ((d % 360) + 540) % 360 - 180;    

   
  const projects = [...list.querySelectorAll('li')].map((li, i) => ({
    li,
    no: pad(i + 1),
    title: li.querySelector('.t')?.textContent.trim() || '',
    meta: li.querySelector('.m')?.textContent.trim() || '',
    blurb: li.dataset.blurb || '',
    images: (li.dataset.images || '').split(',').map((s) => s.trim()).filter(Boolean).map((key) => WORK_IMAGES[key] || key),
  }));
  const slots = [];                                      
  projects.forEach((p) => p.images.forEach((src) => slots.push({ p, src, i: slots.length, asp: 0.75 })));
  if (!slots.length) return;

  



  const NP = 6, LUNE = PI / 6;
  const ROW_K = [1, 2, 2, 2, 1];                           
  const LAT_RANGE = 72 * RAD, ROWH = (2 * LAT_RANGE) / ROW_K.length;
  const GAP = 0.04, PADDING = 0.022, RADIUS = 0.035, FOCUS_SCALE = 1.7;    
  const ROW_START = ROW_K.reduce((a, k, i) => (a.push(i ? a[i - 1] + NP * ROW_K[i - 1] : 0), a), []);
  const tiles = [];
  ROW_K.forEach((k, r) => {
    const lat = -LAT_RANGE + (r + 0.5) * ROWH, cw = (2 * LUNE) / k, row = [];
    for (let i = 0; i < NP; i++) for (let c = 0; c < k; c++) {
      row.push({
        petal: i, row: r, col: c, k, lat, cw,
        lon: -LUNE + (c + 0.5) * cw,                      
        u: lat / PI + 0.5,
        w: cw * Math.cos(lat), h: ROWH,                   
        quad: null, depth: 0, cx: 0, cy: 0,
        hov: 0, f: 0, dis: 0, scale: 1, gap: GAP, pad: PADDING, rad: RADIUS, bgA: 1, hiOn: 0, lifted: false, plane: null,
      });
    }
    tiles.push(...row.reverse());
  });
  tiles.forEach((t, i) => { t.i = i; });
  const NT = tiles.length;                                 
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  let stride = Math.max(1, Math.round(slots.length * 0.382));
  while (gcd(stride, slots.length) !== 1) stride++;
  tiles.forEach((t, k) => { t.slot = slots[(k * stride) % slots.length]; });

   
  const mul = (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
  const scaleAbout = (s, y) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, y - y * s, 0, 1];
  const apply = (M, p) => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
  const applyR = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[4] * p[0] + M[5] * p[1] + M[6] * p[2], M[8] * p[0] + M[9] * p[1] + M[10] * p[2]];    
  const unview = (M, p) => applyR(M, [p[0] - M[12], p[1] - M[13], p[2] - M[14]]);    

  



  const NU = 44, NV = 14, ROWV = NV + 1, PV = (NU + 1) * ROWV;
  const pos = new Float32Array(NP * PV * 3);
  const nor = new Float32Array(NP * PV * 3);
  const uvs = new Float32Array(NP * PV * 3);
  const idx = new Uint16Array(NP * NU * NV * 6);
  const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x) - 0.5; };
  const defs = Array.from({ length: NP }, (_, i) => {
    const outer = i % 2 === 1;
    return {
      phi: i * 60 * RAD,
      a0: (outer ? 20 : 11) * RAD,                           
      span: ((outer ? 148 : 118) + rnd(i) * 14) * RAD,       
      pow: outer ? 1.2 : 1.5,
      wide: outer ? 1.0 : 1.14,
      phase: i * 2.1,
      twist: rnd(i + 9) * 0.6,
      late: outer ? 0 : 1,                                   
    };
  });
  {
    let q = 0, e = 0;
    for (let i = 0; i < NP; i++) {
      for (let j = 0; j <= NU; j++) for (let k = 0; k <= NV; k++) { uvs[q++] = j / NU; uvs[q++] = (k / NV) * 2 - 1; uvs[q++] = i; }
      for (let j = 0; j < NU; j++) for (let k = 0; k < NV; k++) {
        const a = i * PV + j * ROWV + k, b = a + ROWV;
        idx[e++] = a; idx[e++] = b; idx[e++] = a + 1; idx[e++] = a + 1; idx[e++] = b; idx[e++] = b + 1;
      }
    }
  }
  function shapePetal(i, c) {
    const d = defs[i], o = 1 - c, base = i * PV * 3;
    const sr = Math.sin(d.phi), cr = Math.cos(d.phi);
    const ds = PI / NU;
    const angle = (u) => lerp(d.a0 + d.span * Math.pow(u, d.pow), PI / 2 - PI * u, c);    
    let r = 0, y = -1;
    for (let j = 0; j <= NU; j++) {
      const u = j / NU;
      if (j > 0) { const am = angle((j - 0.5) / NU); r += Math.sin(am) * ds; y += Math.cos(am) * ds; }
      const a = angle(u);
      const su = Math.sin(PI * u);
      const W = LUNE * su * lerp(d.wide, 0.965, c);                     
      let nr = lerp(-Math.cos(a), -1, c), ny = lerp(Math.sin(a), 0, c);  
      const nl = Math.hypot(nr, ny) || 1; nr /= nl; ny /= nl;
      const rho = Math.max(Math.max(r, 0) * (1 + 3.4 * u * u * o), W / 0.96, 1e-4);    
      for (let k = 0; k <= NV; k++) {
        const v = (k / NV) * 2 - 1;
        const psi = (v * W) / rho;
        const lat = rho * Math.sin(psi);
        let h = rho * (1 - Math.cos(psi));
         
        h += o * su * (0.085 * v * v * Math.sin(u * 20 + d.phase + (v > 0 ? 0 : 1.4)) + d.twist * 0.2 * v * u);
        h -= o * 0.2 * v * v * v * v * u * su;
        const rr = r + nr * h;
        const p = base + (j * ROWV + k) * 3;
        pos[p] = sr * rr + cr * lat;
        pos[p + 1] = y + ny * h;
        pos[p + 2] = cr * rr - sr * lat;
      }
    }
     
    for (let j = 0; j <= NU; j++) for (let k = 0; k <= NV; k++) {
      const p = base + (j * ROWV + k) * 3;
      const ja = base + (Math.min(NU, j + 1) * ROWV + k) * 3, jb = base + (Math.max(0, j - 1) * ROWV + k) * 3;
      const ka = base + (j * ROWV + Math.min(NV, k + 1)) * 3, kb = base + (j * ROWV + Math.max(0, k - 1)) * 3;
      const ax = pos[ja] - pos[jb], ay = pos[ja + 1] - pos[jb + 1], az = pos[ja + 2] - pos[jb + 2];
      const bx = pos[ka] - pos[kb], by = pos[ka + 1] - pos[kb + 1], bz = pos[ka + 2] - pos[kb + 2];
      let nx = ay * bz - az * by, nyy = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, nyy, nz);
      if (l < 1e-9) { nx = pos[p]; nyy = pos[p + 1] + 0.001; nz = pos[p + 2]; const l2 = Math.hypot(nx, nyy, nz) || 1; nx /= l2; nyy /= l2; nz /= l2; }
      else { nx /= l; nyy /= l; nz /= l; }
      nor[p] = nx; nor[p + 1] = nyy; nor[p + 2] = nz;
    }
  }
   
  function onPetal(i, u, v) {
    const fj = clamp(u) * NU, fk = clamp((v + 1) / 2) * NV;
    const j = Math.min(NU - 1, Math.floor(fj)), k = Math.min(NV - 1, Math.floor(fk));
    const tj = fj - j, tk = fk - k;
    const a = (i * PV + j * ROWV + k) * 3, b = a + 3, c2 = a + ROWV * 3, d = c2 + 3;
    const out = [0, 0, 0];
    for (let n = 0; n < 3; n++) out[n] = lerp(lerp(pos[a + n], pos[b + n], tk), lerp(pos[c2 + n], pos[d + n], tk), tj);
    return out;
  }

   
  function buildSolids() {
    const P = [], N = [], U = [], I = [];
    const tube = (path, radius, kind, steps = 28, sides = 8) => {
      const start = P.length / 3;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps;
        const c = path(t), a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
        let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let ux = 0, uy = 0, uz = 1;                          
        if (Math.abs(tz) > 0.9) { ux = 1; uz = 0; }
        let sx = ty * uz - tz * uy, sy = tz * ux - tx * uz, sz = tx * uy - ty * ux;
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const bx = sy * tz - sz * ty, by = sz * tx - sx * tz, bz = sx * ty - sy * tx;
        const rad = radius(t);
        for (let k = 0; k <= sides; k++) {
          const g = (k / sides) * PI * 2, cg = Math.cos(g), sg = Math.sin(g);
          const nx = sx * cg + bx * sg, ny = sy * cg + by * sg, nz = sz * cg + bz * sg;
          P.push(c[0] + nx * rad, c[1] + ny * rad, c[2] + nz * rad); N.push(nx, ny, nz); U.push(t, k / sides, kind);
        }
      }
      for (let j = 0; j < steps; j++) for (let k = 0; k < sides; k++) {
        const a = start + j * (sides + 1) + k, b = a + sides + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    };
    const bez = (p0, p1, p2, p3) => (t) => {
      const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
      return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1], a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2]];
    };
    const mark = () => I.length;

     
    const stem = bez([0, -1.01, 0], [0, -3.2, 0], [-1.1, -5.5, 0.5], [-0.5, -11, 0.2]);
    tube(stem, (t) => lerp(0.05, 0.062, t), 1, 48, 10);
     
    {
      const root = stem(0.42), start = P.length / 3, LU = 22, LV = 6;
      const spine = bez(root, [root[0] + 0.9, root[1] - 0.2, root[2] + 0.3], [root[0] + 1.8, root[1] - 1.3, root[2] + 0.5], [root[0] + 2.0, root[1] - 2.9, root[2] + 0.4]);
      for (let j = 0; j <= LU; j++) {
        const t = j / LU, c = spine(t), w = 0.3 * Math.pow(Math.sin(PI * Math.pow(t, 0.75)), 0.9);
        for (let k = 0; k <= LV; k++) {
          const v = (k / LV) * 2 - 1;
          P.push(c[0] - v * w * 0.35, c[1] + v * v * w * 0.45, c[2] + v * w);
          N.push(0.35, 0.9, -v * 0.6); U.push(t, v, 1);
        }
      }
      for (let j = 0; j < LU; j++) for (let k = 0; k < LV; k++) {
        const a = start + j * (LV + 1) + k, b = a + LV + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const stemCount = mark();

     
    for (let s = 0; s < 7; s++) {
      const centre = s === 6;
      const ph = (s * 60 + 30) * RAD, reach = centre ? 0.12 : 0.62 + rnd(s + 3) * 0.12, tall = centre ? 1.75 : 1.2 + rnd(s + 5) * 0.2;
      const dx = Math.sin(ph), dz = Math.cos(ph);
      const fil = bez([dx * 0.03, -0.98, dz * 0.03], [dx * 0.1, -0.2, dz * 0.1], [dx * reach * 0.5, -1 + tall * 0.8, dz * reach * 0.5], [dx * reach, -1 + tall, dz * reach]);
      tube(fil, (t) => lerp(0.02, 0.012, t), 2, 20, 6);
      const tip = fil(1);
      if (centre) {
        tube((t) => [tip[0], tip[1] - 0.05 + t * 0.14, tip[2]], (t) => 0.055 * Math.sin(PI * clamp(t, 0.02, 0.98)), 2, 8, 8);
      } else {
        const ax = dz, az = -dx;                              
        tube((t) => [tip[0] + ax * (t - 0.5) * 0.3, tip[1] + 0.01, tip[2] + az * (t - 0.5) * 0.3], (t) => 0.05 * Math.sin(PI * clamp(t, 0.02, 0.98)), 3, 10, 8);
      }
    }
    return { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), I: new Uint16Array(I), stemCount, stamenCount: I.length - stemCount };
  }

   
  const gl = runtime.context(canvas, 'webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) section.classList.add('no-gl');

  const VERT = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aUv;
  uniform mat4 uMV, uP; uniform vec2 uShift;
  out vec3 vN, vV; out vec2 vUv; flat out float vId;
  void main() {
    vec4 mv = uMV * vec4(aPos, 1.);
    vV = mv.xyz; vN = mat3(uMV) * aNor; vUv = aUv.xy; vId = aUv.z;
    gl_Position = uP * mv;
    gl_Position.xy += uShift * gl_Position.w;
  }`;

  

  const TILE = `
  float sdRoundBox(vec2 point, vec2 halfSize, float radius) {
    vec2 corner = abs(point) - halfSize + radius;
    return min(max(corner.x, corner.y), 0.0) + length(max(corner, 0.0)) - radius;
  }
  float hash(vec2 point) { return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453); }
  float valueNoise(vec2 point) {
    vec2 cell = floor(point), offset = fract(point);
    float bl = hash(cell), br = hash(cell + vec2(1., 0.)), tl = hash(cell + vec2(0., 1.)), tr = hash(cell + vec2(1., 1.));
    vec2 s = offset * offset * (3. - 2. * offset);
    return mix(bl, br, s.x) + (tl - bl) * s.y * (1. - s.x) + (tr - br) * s.x * s.y;
  }
  float fbm(vec2 point) {
    float value = 0., amplitude = .5;
    for (int octave = 0; octave < 3; octave++) { value += amplitude * valueNoise(point); point *= 2.; amplitude *= .5; }
    return value;
  }
  const vec3 TILE_BG = vec3(1.);
   
  float tileShape(vec2 point, vec2 tileSize, float gap, float pad, float radius, float aspect, out vec2 imageUv) {
    vec2 halfTile = tileSize * .5 - gap;
    vec2 content = halfTile - pad;
    float imageHalfHeight = min(content.x / aspect, content.y);
    vec2 imageHalfSize = vec2(imageHalfHeight * aspect, imageHalfHeight);
    imageUv = point / (imageHalfSize * 2.) + .5;
    float boxDistance = sdRoundBox(point, halfTile, radius);
    float boxAntialias = max(fwidth(boxDistance), 1e-5);
    return smoothstep(boxAntialias, -boxAntialias, boxDistance);
  }
   
  vec3 cardMetal(vec2 point, vec2 tileSize, float gap, float radius) {
    vec2 halfTile = max(tileSize * .5 - gap, vec2(1e-4));
    vec3 c = vec3(1.);
    float edge = sdRoundBox(point, halfTile, radius);
    float rim = 1. - smoothstep(0., .012, -edge);
    c *= 1. - rim * .16;
    return c;
  }
  bool inImage(vec2 uv) { return all(greaterThanEqual(uv, vec2(0.))) && all(lessThanEqual(uv, vec2(1.))); }
  vec2 layerUv(vec2 imageUv, float aspect) {                       
    return .5 + (vec2(imageUv.x, 1. - imageUv.y) - .5) * vec2(min(1., aspect), min(1., 1. / aspect));
  }
   
  float dissolve(vec2 uv, float amount, float seed, inout vec3 color) {
    if (amount <= 0.) return 1.;
    float threshold = mix(-.1, .95, amount);
    float edgeDistance = fbm(uv * 3. + seed * 7.13) - threshold;
    float edgeAntialias = max(fwidth(edgeDistance), 1e-5);
    color += (1. - smoothstep(0., .1, edgeDistance)) * .4;
    return smoothstep(-edgeAntialias, edgeAntialias, edgeDistance);
  }
  const float GAP = ${GAP}, PADDING = ${PADDING}, RADIUS = ${RADIUS};`;

  const FRAG = `#version 300 es
  precision highp float; precision highp sampler2DArray;
  in vec3 vN, vV; in vec2 vUv; flat in float vId;
  uniform sampler2DArray uTex;
  uniform int uImg[${NT}]; uniform float uDis[${NT}], uHov[${NT}], uAsp[${NT}];
  uniform float uSolid, uInside, uSurf, uReveal;
  out vec4 o;
  const float PI = 3.14159265, LUNE = ${LUNE.toFixed(6)};
  const float LAT0 = ${(-LAT_RANGE).toFixed(6)}, ROWH = ${ROWH.toFixed(6)};
  const int RK[${ROW_K.length}] = int[${ROW_K.length}](${ROW_K.join(', ')});
  const int RS[${ROW_K.length}] = int[${ROW_K.length}](${ROW_START.join(', ')});
  ${TILE}

   
  vec3 room(vec3 r) {
    float t = r.y * .5 + .5;
    vec3 c = mix(vec3(.40, .43, .50), vec3(.985, .99, 1.), smoothstep(.32, .60, t));
    c = mix(c, vec3(.60, .64, .71), smoothstep(.66, .71, t) * (1. - smoothstep(.76, .88, t)) * .9);
    c = mix(c, vec3(.07, .10, .20), smoothstep(.30, .12, t) * .9);
    c = mix(c, vec3(.80, .83, .88), smoothstep(.10, .0, t) * .6);
    c *= mix(.88, 1., sin(r.x * 5. + r.y * 3.) * .5 + .5);
    return c;
  }
  void main() {
     
    float surfA = 1.; vec3 surfRim = vec3(0.);
    if (uSurf > 0.) {
      vec2 np = uSolid > .5 ? vUv * vec2(2.4, 1.3) + 11. : vec2(vUv.x * 1.6, vUv.y * .5) + vId * 1.7;
      surfA = dissolve(np, uSurf, 3., surfRim);
    }
    vec3 n = normalize(vN), V = normalize(-vV);
    if (dot(n, V) < 0.) n = -n;
    float facing = max(dot(n, V), 0.);
    float fres = pow(1. - facing, 3.);
    vec3 r = reflect(-V, n);

    if (uSolid > .5) {
      vec3 c;
      if (vId < 1.5) c = room(r) * vec3(.20, .22, .26) + fres * .25;                        
      else if (vId < 2.5) c = mix(room(r), vec3(1.), .25);                                   
      else c = mix(vec3(.008, .44, .90) * (.55 + .55 * (n.y * .5 + .5)), vec3(1.), fres * .55 + pow(max(r.y, 0.), 12.) * .5);    
      c += surfRim;
      if (surfA < .01) discard;
      o = vec4(c * surfA, surfA); return;
    }

    float u = vUv.x, v = vUv.y;
     
    r.y += .20 * sin(u * 15. + v * 2.4 + vId * 1.7) + .08 * sin(u * 37. - v * 5.);
    r.x += .12 * sin(u * 8. - v * 3.6 + vId);
    vec3 col = room(normalize(r));
    col = mix(col, vec3(1.), fres * .55);
    col *= 1. - .16 * exp(-v * v * 220.) * smoothstep(0., .15, u) * (1. - smoothstep(.8, 1., u));    
    col = mix(col, mix(room(normalize(r)), vec3(.96), .5), uInside * .8);    
    col += surfRim;

     
    vec4 tile = vec4(0.);
    float lon = v * LUNE, lat = (u - .5) * PI;
    float rf = floor((lat - LAT0) / ROWH);
    if (rf >= 0. && rf < ${ROW_K.length}.) {
      int ri = int(rf), k = RK[ri];
      float cw = 2. * LUNE / float(k);
      float cf = clamp(floor((lon + LUNE) / cw), 0., float(k - 1));
      int t = RS[ri] + 6 * k - 1 - (int(vId + .5) * k + int(cf));
      float dis = uDis[t];
      if (dis < 1.5) {                                     
        float latc = LAT0 + (rf + .5) * ROWH, lonc = -LUNE + (cf + .5) * cw, cl = cos(latc);
        vec2 size = vec2(cw * cl, ROWH);
        vec2 point = vec2(-(lon - lonc) * cl, lat - latc);
        float aspect = uAsp[t];
        vec2 imageUv;
        float a = tileShape(point, size, GAP, PADDING, RADIUS, aspect, imageUv);
        vec3 c = inImage(imageUv) ? texture(uTex, vec3(layerUv(imageUv, aspect), float(uImg[t]))).rgb : cardMetal(point, size, GAP, RADIUS) * (.92 + .08 * facing) + fres * .1;
        a *= dissolve(point / size + .5, max(dis, .5 * (1. - uReveal)), float(t), c);
        a *= uReveal * (1. - .3 * uHov[t]);
        tile = vec4(c, a);
      }
    }
     
    float alpha = tile.a + (1. - tile.a) * surfA;
    if (alpha < .004) discard;
    o = vec4(tile.rgb * tile.a + col * surfA * (1. - tile.a), alpha);
  }`;

  const POST_V = `#version 300 es
  out vec2 vUv;
  void main() { vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUv * 2. - 1., 0., 1.); }`;
   
   
  const POST_F = `#version 300 es
  precision highp float;
  in vec2 vUv; uniform sampler2D uScene;
  uniform float uStrength, uRadius, uSmoothness, uDispersion, uMotion, uMotionStrength;
  uniform int uSamples;
  out vec4 o;
  const int MAX_SAMPLES = 24;
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main() {
    vec2 toCenter = vUv - .5;
    float distanceFromCenter = length(toCenter);
    float radius = uRadius * (1. - .7 * uMotion);
    float mask = smoothstep(radius, radius + uSmoothness, distanceFromCenter);
    float amount = mask * mask * uStrength + mask * uMotion * uMotionStrength;
    if (amount <= .003) { o = texture(uScene, vUv); return; }
    vec3 color = vec3(0.); float alpha = 0., total = 0.;
    int taps = clamp(int(ceil(amount * 44.)), 5, min(uSamples, MAX_SAMPLES));
    float jitter = ign(gl_FragCoord.xy);
    for (int sampleIndex = 0; sampleIndex < MAX_SAMPLES; sampleIndex++) {
      if (sampleIndex >= taps) break;
      float progress = (float(sampleIndex) + jitter) / float(taps);
      float weight = 1. - progress * .6;
      float scale = 1. - amount * progress;
      float spread = uDispersion * amount * progress;
      vec4 mid = texture(uScene, .5 + toCenter * scale);
      color.r += texture(uScene, .5 + toCenter * (scale + spread)).r * weight;
      color.g += mid.g * weight;
      color.b += texture(uScene, .5 + toCenter * (scale - spread)).b * weight;
      alpha += mid.a * weight;
      total += weight;
    }
    o = vec4(color / total, alpha / total);
  }`;
   
   
  const PICK_V = `#version 300 es
  layout(location=0) in vec2 aPos; layout(location=1) in vec2 aSt;
  out vec2 vSt;
  void main() { vSt = aSt; gl_Position = vec4(aPos, 0., 1.); }`;
  const PICK_F = `#version 300 es
  precision highp float; precision highp sampler2DArray;
  in vec2 vSt;
  uniform sampler2DArray uTex; uniform sampler2D uHi;
  uniform vec2 uSize;
  uniform float uLayer, uAsp, uHiOn, uGap, uPad, uRad, uBgA, uDissolve, uSeed, uOpacity;
  out vec4 o;
  ${TILE}
  void main() {
    vec2 point = vec2(vSt.x - .5, .5 - vSt.y) * uSize;
    vec2 imageUv;
    float a = tileShape(point, uSize, uGap, uPad, uRad, uAsp, imageUv);
    bool inside = inImage(imageUv);
    vec3 c = cardMetal(point, uSize, uGap, uRad);
    if (inside) c = mix(texture(uTex, vec3(layerUv(imageUv, uAsp), uLayer)).rgb, texture(uHi, vec2(imageUv.x, 1. - imageUv.y)).rgb, uHiOn);
    a *= inside ? 1. : uBgA;
    a *= dissolve(point / uSize + .5, uDissolve, uSeed, c);
    a *= uOpacity;
    o = vec4(min(c, 1.) * a, a);
  }`;

  const GN = 25;                                           
  const gridSt = new Float32Array(GN * GN * 2), gridIdx = new Uint16Array((GN - 1) * (GN - 1) * 6), gridPos = new Float32Array(GN * GN * 2);
  for (let j = 0, q = 0; j < GN; j++) for (let i = 0; i < GN; i++) { gridSt[q++] = i / (GN - 1); gridSt[q++] = j / (GN - 1); }
  for (let j = 0, e = 0; j < GN - 1; j++) for (let i = 0; i < GN - 1; i++) {
    const a = j * GN + i, b = a + GN;
    gridIdx[e++] = a; gridIdx[e++] = b; gridIdx[e++] = a + 1; gridIdx[e++] = a + 1; gridIdx[e++] = b; gridIdx[e++] = b + 1;
  }

  let G = null;                                            
  function setupGL() {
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
    const main = program(VERT, FRAG), post = program(POST_V, POST_F), pick = program(PICK_V, PICK_F);
    const U = (p, n) => gl.getUniformLocation(p, n);
    const loc = {
      mv: U(main, 'uMV'), p: U(main, 'uP'), shift: U(main, 'uShift'), tex: U(main, 'uTex'),
      img: U(main, 'uImg[0]'), dis: U(main, 'uDis[0]'), hov: U(main, 'uHov[0]'), asp: U(main, 'uAsp[0]'),
      solid: U(main, 'uSolid'), inside: U(main, 'uInside'), surf: U(main, 'uSurf'), reveal: U(main, 'uReveal'),
      scene: U(post, 'uScene'), strength: U(post, 'uStrength'), radius: U(post, 'uRadius'), smooth: U(post, 'uSmoothness'),
      dispersion: U(post, 'uDispersion'), motion: U(post, 'uMotion'), motionStrength: U(post, 'uMotionStrength'), samples: U(post, 'uSamples'),
      k: Object.fromEntries(['uTex', 'uHi', 'uSize', 'uLayer', 'uAsp', 'uHiOn', 'uGap', 'uPad', 'uRad', 'uBgA', 'uDissolve', 'uSeed', 'uOpacity'].map((n) => [n, U(pick, n)])),
    };
    const mesh = (P, N, UV, I, dynamic) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const bufs = [P, N, UV].map((data, n) => {
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, dynamic && n < 2 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
        gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, 3, gl.FLOAT, false, 0, 0);
        return b;
      });
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, bufs };
    };
    const solids = buildSolids();
    const petalMesh = mesh(pos, nor, uvs, idx, true);
    const solidMesh = mesh(solids.P, solids.N, solids.U, solids.I, false);

     
    const pickVao = gl.createVertexArray(); gl.bindVertexArray(pickVao);
    const pickPos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pickPos);
    gl.bufferData(gl.ARRAY_BUFFER, gridPos.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pickSt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pickSt); gl.bufferData(gl.ARRAY_BUFFER, gridSt, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    const pickIb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pickIb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIdx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

     
    const LS = 768, layers = Math.min(slots.length, 64);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(LS)) + 1, gl.RGBA8, LS, LS, layers);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    const scratch = document.createElement('canvas'); scratch.width = LS; scratch.height = LS;
    const sctx = runtime.context(scratch, '2d');
    let left = layers;
    const doneOne = () => {
      if (--left > 0) return;
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      tiles.forEach((t) => { G.asp[t.i] = t.slot.asp; });
      G.loaded = true;
    };
    slots.slice(0, layers).forEach((s, layer) => {
      const im = new Image();
      runtime.handler(im, "onload", () => {
        s.asp = im.naturalWidth / im.naturalHeight;
        const k = Math.min(LS / im.naturalWidth, LS / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
        sctx.fillStyle = '#ffffff'; sctx.fillRect(0, 0, LS, LS);
        sctx.drawImage(im, (LS - w) / 2, (LS - h) / 2, w, h);                  
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, LS, LS, 1, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
        doneOne();
      });
      runtime.handler(im, "onerror", doneOne);
      im.src = s.src;
    });

     
    const samples = 0, maxSamples = gl.getParameter(gl.MAX_SAMPLES);    
    const fboMS = gl.createFramebuffer(), rbC = gl.createRenderbuffer(), rbD = gl.createRenderbuffer();
    const fbo = gl.createFramebuffer(), sceneTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    G = { main, post, pick, loc, petalMesh, solidMesh, solids, tex, layers, samples, maxSamples, fboMS, rbC, rbD, fbo, sceneTex, pickVao, pickPos, blank,
      w: 0, h: 0, loaded: false, reveal: reduce ? 1 : 0, revealing: false, lens: 0.9, motion: 0, distPrev: null, hi: new Map(),
      img: new Int32Array(NT), dis: new Float32Array(NT), hov: new Float32Array(NT), asp: new Float32Array(NT).fill(0.75) };
    tiles.forEach((t) => { G.img[t.i] = Math.min(t.slot.i, layers - 1); });
  }
  


  const Q = { scale: 1, slow: 0, sharp: false, at: 0 };
  const PIXELS = 3.2e6;
  function density() {
    const base = Math.min(devicePixelRatio || 1, 2);
    if (Q.sharp) return base;
    const cap = Math.sqrt(PIXELS / Math.max(1, stage.clientWidth * stage.clientHeight));
    return Math.max(Math.min(1, base) * 0.8, Math.min(base, cap) * Q.scale);
  }
  function govern(ms, now) {                               
    if (ms > 200 || Q.sharp) return;                       
    Q.slow = ms > 21 ? Q.slow + ms : Math.max(0, Q.slow - ms * 0.5);
    if (Q.slow > 700 && Q.scale > 0.62 && now - Q.at > 1500) { Q.scale = Math.max(0.6, Q.scale - 0.13); Q.slow = 0; Q.at = now; }
  }
  function resize() {
    if (!G) return;
    const dpr = density();
    const w = Math.max(2, Math.round(stage.clientWidth * dpr)), h = Math.max(2, Math.round(stage.clientHeight * dpr));
    if (w === G.w && h === G.h) return;
    G.w = canvas.width = w; G.h = canvas.height = h;
    G.samples = Math.min(dpr >= 1.4 ? 2 : 4, G.maxSamples);    
    gl.bindRenderbuffer(gl.RENDERBUFFER, G.rbC); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, G.samples, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, G.rbD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, G.samples, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.fboMS);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, G.rbC);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, G.rbD);
    gl.bindTexture(gl.TEXTURE_2D, G.sceneTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, G.sceneTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  if (gl) {
    try { setupGL(); } catch (err) { console.error(err); G = null; section.classList.add('no-gl'); }
  }

   
  const ring = document.getElementById('wall-ring');
  const wallEl = ring?.parentElement;
  function buildWall() {
    if (!ring) return;
    const text = (ring.dataset.text || 'SELECTED WORK ').repeat(2);
    const ctx = runtime.context(document.createElement('canvas'), '2d');
    ctx.font = '500 100px "Bodoni Moda", serif';
    const widths = [...text].map((c) => ctx.measureText(c).width / 100 + 0.035);
    const total = widths.reduce((a, b) => a + b, 0);
    ring.textContent = '';
    let at = 0;
    [...text].forEach((c, i) => {
      const mid = at + widths[i] / 2;
      at += widths[i];
      if (c === ' ') return;
      const s = document.createElement('span');
      s.textContent = c;
      s.style.setProperty('--a', `${(-(mid / total) * 360).toFixed(3)}deg`);    
      ring.append(s);
    });
    ring.dataset.em = total;
    sizeWall();
  }
  function sizeWall() {
    if (!ring || !ring.dataset.em) return;
    const radius = parseFloat(getComputedStyle(wallEl).perspective) || innerWidth * 0.36;
    ring.style.setProperty('--fs', `${((2 * PI * radius) / ring.dataset.em).toFixed(1)}px`);
  }
  runtime.then(document.fonts?.ready || Promise.resolve(), buildWall);
  runtime.listen(window, 'resize', () => { sizeWall(); resize(); });

   
  const nowNo = document.getElementById('work-no');
  const nowName = document.getElementById('work-name');
  const nowMeta = document.getElementById('work-meta');
  const hint = document.getElementById('work-hint');
  const enterBtn = document.getElementById('work-enter');
  let shown = null;
  function show(p) {
    if (p === shown || !p) return;
    if (shown) shown.li.classList.remove('is-hot');
    shown = p;
    p.li.classList.add('is-hot');
    nowNo.textContent = p.no;
    nowName.textContent = p.title;
    nowMeta.textContent = p.meta;
    if (!reduce && nowName.animate) {
      runtime.animate(nowName, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }

   
  const st = {
    spin: 200, vel: 0, lift: 0,           
    p: 0, intro: reduce ? 1 : 0, started: reduce,
    close: -1, inside: 0,
    focus: null, focusTile: null, hover: null, hoverTile: null, drag: null,
    mx: 0, my: 0, px: 0, py: 0, wall: 0, since: 0,
  };
  let insideNow = false;
  const tileLon = (t) => defs[t.petal].phi / RAD + t.lon / RAD;           

  projects.forEach((p) => {
    const btn = p.li.querySelector('button');
    const on = () => { st.focus = p; st.focusTile = null; };
    const off = () => { if (st.focus === p) st.focus = null; };
    runtime.listen(btn, 'pointerenter', on);
    runtime.listen(btn, 'pointerleave', off);
    runtime.listen(btn, 'focus', on);
    runtime.listen(btn, 'blur', off);
    runtime.listen(btn, 'click', () => {
      const mine = tiles.filter((t) => t.slot.p === p);
      const best = mine.sort((a, b) => (a.quad ? Math.hypot(a.cx, a.cy) : 9) - (b.quad ? Math.hypot(b.cx, b.cy) : 9))[0];
      if (best) openViewer(best);
    });
  });

   
  const inQuad = (q, x, y) => {
    let s = 0;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (c === 0) continue;
      if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false;
    }
    return true;
  };
  function tileAt(x, y) {
    let hit = null;
    for (const t of tiles) if (t.quad && inQuad(t.quad, x, y) && (!hit || t.depth < hit.depth)) hit = t;
    return hit;
  }
  function rectOf(t) {
    const r = canvas.getBoundingClientRect();
    const xs = t.quad.map((q) => q[0]), ys = t.quad.map((q) => q[1]);
    const l = Math.min(...xs), tp = Math.min(...ys);
    return { left: r.left + l, top: r.top + tp, width: Math.max(...xs) - l, height: Math.max(...ys) - tp };
  }

   
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  runtime.listen(canvas, 'pointerdown', (e) => {
    if (e.button !== 0 || view.on) return;
    st.drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  runtime.listen(canvas, 'pointermove', (e) => {
    const [x, y] = local(e);
    st.mx = (x / canvas.clientWidth) * 2 - 1; st.my = (y / canvas.clientHeight) * 2 - 1;
    const d = st.drag;
    if (!d) {
      const t = view.on ? null : tileAt(x, y);
      st.hoverTile = t;
      st.hover = t ? t.slot.p : null;
      canvas.classList.toggle('is-over', !!t);
      return;
    }
    const dx = e.clientX - d.lx, dy = e.clientY - d.ly;
    d.lx = e.clientX; d.ly = e.clientY;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true;           
    if (!d.moved) return;
    const dir = insideNow ? -1 : 1;                         
    const k = (insideNow ? 95 : 150) / canvas.clientWidth;
    st.spin += dx * k * dir; st.vel = dx * k * dir;
    if (e.pointerType === 'mouse') st.lift = clamp(st.lift + dy * k * dir * 0.8, -40, 40);
  });
  const release = (e) => {
    const d = st.drag;
    if (!d) return;
    st.drag = null;
    canvas.classList.remove('is-dragging');
    if (e.type === 'pointerup' && !d.moved) {
      const t = tileAt(...local(e));
      if (t) openViewer(t);
    }
  };
  runtime.listen(canvas, 'pointerup', release);
  runtime.listen(canvas, 'pointercancel', release);
  runtime.listen(canvas, 'pointerleave', () => { st.hover = null; st.hoverTile = null; st.mx = st.my = 0; canvas.classList.remove('is-over'); });

   
  runtime.listen(enterBtn, 'click', () => {
    const top = section.getBoundingClientRect().top + scrollY + (window.MOTION?.workLead || 0) * innerHeight;
    const to = top + innerHeight * (insideNow ? 0.45 : 1.9);                        
    if (window.MOTION && !reduce) window.MOTION.to(to); else scrollTo({ top: to, behavior: 'auto' });
  });

   
  const bezier = (x1, y1, x2, y2) => (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 10; i++) {
      const fx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
      const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
      if (Math.abs(fx) < 1e-6 || !d) break;
      t = clamp(t - fx / d);
    }
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };
  const E_FOCUS = bezier(0.7, 0.03, 0.26, 0.99), E_REVEAL = bezier(0.4, 0.2, 0.15, 1), E_OUT = bezier(0.16, 1, 0.3, 1);
  const FOCUS_S = 1, REVEAL_S = 2;
  const tweens = [];
  function tween(obj, key, to, dur, { ease: ez = E_FOCUS, delay = 0, done } = {}) {
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].key === key) tweens.splice(i, 1);
    tweens.push({ obj, key, from: obj[key], to, dur, ez, t: -delay, done });
  }
  function runTweens(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i];
      w.t += dt;
      if (w.t < 0) continue;
      const k = clamp(w.t / Math.max(w.dur, 1e-4));
      w.obj[w.key] = w.from + (w.to - w.from) * w.ez(k);
      if (k >= 1) { tweens.splice(i, 1); w.done?.(); }
    }
  }

  


  const viewer = document.getElementById('viewer');
  const vMainBtn = viewer?.querySelector('.viewer__main');
  const vMain = viewer?.querySelector('.viewer__main img');
  const vPrev = viewer?.querySelector('.viewer__side--prev img');
  const vNext = viewer?.querySelector('.viewer__side--next img');
  const vSideBtn = { '-1': viewer?.querySelector('.viewer__side--prev'), 1: viewer?.querySelector('.viewer__side--next') };
  const EASE = 'cubic-bezier(.16,1,.3,1)';
  let vAt = 0;                                             
  function fillText(s, no) {
    viewer.querySelector('.viewer__no').textContent = `（ ${s.p.no} ）  ${pad(no + 1)} / ${pad(slots.length)}`;
    viewer.querySelector('h3').textContent = s.p.title;
    viewer.querySelector('.viewer__meta').textContent = s.p.meta;
    viewer.querySelector('.viewer__blurb').textContent = s.p.blurb;
  }
  function fillPlain(k) {
    const n = slots.length;
    vAt = ((k % n) + n) % n;
    const s = slots[vAt];
    vMain.src = s.src; vMain.alt = `${s.p.title} — placeholder image`;
    vPrev.src = slots[(vAt - 1 + n) % n].src;
    vNext.src = slots[(vAt + 1) % n].src;
    fillText(s, vAt);
    viewer.querySelectorAll('.viewer__side').forEach((b) => { b.hidden = n < 2; });
  }
  function fly(el, from, ms) {                             
    if (reduce || !from || !el.animate) return;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    runtime.animate(el, [
      { transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transformOrigin: '0 0', transform: 'none' },
    ], { duration: ms, easing: EASE });
  }

   
  const view = {
    on: false,           
    active: null,        
    k: 0,                
    cam: { spin: 0, tilt: 0, dist: 0 },
    surf: 0,             
    side: [],            
    lifted: new Set(),   
  };
  const camNow = { spin: 0, tilt: 0, dist: 0, fov: 0, aspect: 1, shift: [0, 0] };    
  let MVnow = null, MVPnow = null;

  


  function focusCam(t) {
    const C = onPetal(t.petal, t.u, t.lon / LUNE);
    const inside = camNow.dist < Math.hypot(...C) * 0.9;
    let a = inside ? Math.atan2(C[0], -C[2]) : Math.atan2(-C[0], C[2]);
    const spin = camNow.spin + norm(a / RAD - camNow.spin);
    a = spin * RAD;
    const z1 = -Math.sin(a) * C[0] + Math.cos(a) * C[2];
    const tilt = (inside ? Math.atan2(-C[1], -z1) : Math.atan2(C[1], z1)) / RAD;
    const zr = (inside ? -1 : 1) * Math.hypot(C[1], z1);
    const J = (1.9 * Math.max(t.w, t.h)) / 2 / Math.tan(camNow.fov / 2);
    const cam = { spin, tilt, dist: J + zr, J };
    const MV = mul(mul(move(0, 0, -cam.dist), rotX(cam.tilt * RAD)), rotY(cam.spin * RAD));
    return { cam, MV, C, right: applyR(MV, [1, 0, 0]), up: applyR(MV, [0, 1, 0]) };
  }
   
  function placeSides(t, F) {
    for (const s of view.side) if (!s.gone) {
      s.gone = true;
      tween(s, 'dis', 1, 0.8 * FOCUS_S, { done: () => { const i = view.side.indexOf(s); if (i >= 0) view.side.splice(i, 1); } });
    }
    if (NT < 2) return;
    const a = F.cam.J + 1.5 * t.w;
    const sx = Math.tan(camNow.fov / 2) * a * camNow.aspect - t.w / 2 - 0.15 * t.w;
    const add = () => {
      if (view.active !== t) return;
      for (const d of [-1, 1]) {
        const n = tiles[(t.i + d + NT) % NT];
        const s = { tile: n, d, c: unview(F.MV, [d * sx, 0, -a]), right: F.right, up: F.up, dis: 1, gone: false };
        view.side.push(s);
        tween(s, 'dis', 0, 0.8 * FOCUS_S);
      }
    };
    if (view.side.some((s) => s.gone)) runtime.timeout(add, 0.8 * FOCUS_S * 1000); else add();    
  }
  function setActive(t) {
    const old = view.active;
    view.active = t;
    for (const x of tiles) {
      const on = x === t, other = t !== null && !on;
      if (on || x === old) {
        if (on) {
          const F = focusCam(x);
          x.plane = { C: F.C, right: F.right, up: F.up };
          x.target = F;
          view.lifted.add(x);
          tween(view.cam, 'spin', F.cam.spin, FOCUS_S);
          tween(view.cam, 'tilt', F.cam.tilt, FOCUS_S);
          tween(view.cam, 'dist', F.cam.dist, FOCUS_S);
          placeSides(x, F);
          hiTex(x.slot);
        }
        tween(x, 'f', on ? 1 : 0, FOCUS_S, { done: () => { if (!on && view.active !== x) view.lifted.delete(x); } });
        tween(x, 'scale', on ? FOCUS_SCALE : 1, FOCUS_S);
        tween(x, 'gap', on ? 0 : GAP, FOCUS_S);
        tween(x, 'pad', on ? 0 : PADDING, FOCUS_S);
        tween(x, 'rad', on ? 0 : RADIUS, FOCUS_S);
        tween(x, 'bgA', on || other ? 0 : 1, FOCUS_S);
        if (!on) tween(x, 'hiOn', 0, 0.4);
      }
      tween(x, 'dis', other ? 1 : 0, FOCUS_S);
    }
    if (t === null) {
       
      st.spin += view.cam.spin - camNow.spin;
      if (insideNow) st.lift = clamp(st.lift + view.cam.tilt - camNow.tilt, -40, 40);    
      for (const s of view.side) if (!s.gone) { s.gone = true; tween(s, 'dis', 1, 0.8 * FOCUS_S, { done: () => { const i = view.side.indexOf(s); if (i >= 0) view.side.splice(i, 1); } }); }
      tween(view, 'k', 0, FOCUS_S, { done: () => { if (view.active === null) { view.on = false; view.lifted.clear(); } } });
      tween(view, 'surf', 0, FOCUS_S);
    } else {
      tween(view, 'k', 1, FOCUS_S);
      tween(view, 'surf', 1, FOCUS_S);
      fillText(t.slot, t.slot.i);
    }
  }
  function hiTex(s) {                                      
    let h = G.hi.get(s);
    if (h) return h;
    h = { tex: null };
    G.hi.set(s, h);
    const im = new Image();
    runtime.handler(im, "onload", () => {
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      runtime.context(c, '2d').drawImage(im, 0, 0, c.width, c.height);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, c.width, c.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      h.tex = tex;
    });
    im.src = s.src;
    return h;
  }
  function useGL() {
    if (!G || reduce || !G.loaded || !MVnow) return false;
    const r = stage.getBoundingClientRect();
    return Math.abs(r.top) < 2 && r.height >= innerHeight - 2;               
  }

  function openViewer(t) {
    if (!viewer || !viewer.showModal || viewer.open) return;
    const gl3 = useGL();
    viewer.classList.toggle('is-gl', gl3);
    if (!gl3) {                                            
      [vMainBtn, vSideBtn[-1], vSideBtn[1]].forEach((el) => el?.removeAttribute('style'));
      fillPlain(t.slot.i);
      viewer.showModal();
      if (!reduce && viewer.animate) {
        runtime.animate(viewer, [{ backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: '#fff' }], { duration: 500, easing: 'ease-out' });
        if (t.quad) fly(vMain, rectOf(t), 850);
        else runtime.animate(vMain, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE });
      }
      return;
    }
    vMain.src = t.slot.src; vMain.alt = `${t.slot.p.title} — placeholder image`;
    viewer.showModal();
    st.drag = null; st.vel = 0; st.hover = null; st.hoverTile = null;
    canvas.classList.remove('is-over', 'is-dragging');
    if (!view.on) { view.cam.spin = camNow.spin; view.cam.tilt = camNow.tilt; view.cam.dist = camNow.dist; }
    view.on = true;
    setActive(t);
  }
  function closeViewer() {
    if (!viewer?.open) return;
    if (!view.on) {
      if (reduce || !viewer.animate) { viewer.close(); return; }
      runtime.then(runtime.animate(viewer, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished, () => viewer.close());
      return;
    }
    const words = runtime.animate(viewer, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in' });
    if (words) runtime.then(words.finished, () => viewer.close()); else viewer.close();
    setActive(null);
  }
  function stepViewer(d) {
    if (!view.on) {
      const from = (d > 0 ? vNext : vPrev).getBoundingClientRect();
      fillPlain(vAt + d);
      fly(vMain, from, 620);
      if (!reduce) [vPrev, vNext].forEach((im) => runtime.animate(im, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }));
      return;
    }
    if (!view.active) return;
    const n = tiles[(view.active.i + d + NT) % NT];
    vMain.src = n.slot.src; vMain.alt = `${n.slot.p.title} — placeholder image`;
    setActive(n);
    if (!reduce) viewer.querySelectorAll('.viewer__text, .viewer__info').forEach((el) => runtime.animate(el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, easing: EASE, fill: 'backwards' }));
  }
  runtime.listen(viewer, 'click', (e) => {
    if (e.target === viewer) { closeViewer(); return; }    
    const t = e.target.closest('[data-step], [data-close]');
    if (!t) return;
    if (t.dataset.step) stepViewer(Number(t.dataset.step)); else closeViewer();
  });
  runtime.listen(viewer, 'cancel', (e) => { e.preventDefault(); closeViewer(); });
  runtime.listen(viewer, 'keydown', (e) => {
    if (e.key === 'ArrowRight') stepViewer(1);
    if (e.key === 'ArrowLeft') stepViewer(-1);
  });
  ['wheel', 'touchmove'].forEach((ev) => runtime.listen(viewer, ev, (e) => { if (viewer.open) e.preventDefault(); }, { passive: false }));

   
  const toNdc = (q) => {
    const M = MVPnow;
    const w = M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15];
    if (w < 0.01) return null;
    return [(M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12]) / w + camNow.shiftNow[0], (M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13]) / w + camNow.shiftNow[1]];
  };
   
  function gridForTile(t) {
    const { C, right, up } = t.plane;
    for (let j = 0, q = 0; j < GN; j++) for (let i = 0; i < GN; i++, q += 2) {
      const a = i / (GN - 1), b = j / (GN - 1);
      const lat = t.lat + (0.5 - b) * t.h, lon = t.lon - ((a - 0.5) * t.w) / Math.cos(t.lat);
      const P = onPetal(t.petal, lat / PI + 0.5, lon / LUNE);
      const px = (a - 0.5) * t.w, py = (0.5 - b) * t.h;
      const m = [0, 1, 2].map((n) => C[n] + t.scale * lerp(P[n] - C[n], right[n] * px + up[n] * py, t.f));
      const s = toNdc(m);
      if (!s) return false;
      gridPos[q] = s[0]; gridPos[q + 1] = s[1];
    }
    return true;
  }
  function gridForSide(s) {
    const t = s.tile;
    for (let j = 0, q = 0; j < GN; j++) for (let i = 0; i < GN; i++, q += 2) {
      const px = (i / (GN - 1) - 0.5) * t.w, py = (0.5 - j / (GN - 1)) * t.h;
      const p = toNdc([0, 1, 2].map((n) => s.c[n] + s.right[n] * px + s.up[n] * py));
      if (!p) return false;
      gridPos[q] = p[0]; gridPos[q + 1] = p[1];
    }
    return true;
  }
   
  function cover(btn) {
    if (!btn) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let q = 0; q < gridPos.length; q += 2) {
      x0 = Math.min(x0, gridPos[q]); x1 = Math.max(x1, gridPos[q]); y0 = Math.min(y0, gridPos[q + 1]); y1 = Math.max(y1, gridPos[q + 1]);
    }
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    Object.assign(btn.style, {
      left: `${((x0 + 1) / 2 * cw).toFixed(1)}px`, top: `${((1 - y1) / 2 * ch).toFixed(1)}px`,
      width: `${((x1 - x0) / 2 * cw).toFixed(1)}px`, height: `${((y1 - y0) / 2 * ch).toFixed(1)}px`,
    });
  }
  function drawPick(t, side) {
    const k = G.loc.k;
    gl.uniform2f(k.uSize, t.w, t.h);
    gl.uniform1f(k.uLayer, G.img[t.i]);
    gl.uniform1f(k.uAsp, G.asp[t.i]);
    const hi = side ? null : G.hi.get(t.slot)?.tex;
    if (hi && t === view.active && t.f > 0.5 && t.hiOn < 1 && !tweens.some((w) => w.obj === t && w.key === 'hiOn')) tween(t, 'hiOn', 1, 0.35, { ease: E_OUT });
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, hi || G.blank);
    gl.uniform1f(k.uHiOn, hi ? t.hiOn : 0);
    gl.uniform1f(k.uGap, side ? 0 : t.gap);
    gl.uniform1f(k.uPad, side ? 0 : t.pad);
    gl.uniform1f(k.uRad, side ? 0 : t.rad);
    gl.uniform1f(k.uBgA, side ? 0 : t.bgA);
    gl.uniform1f(k.uDissolve, side ? side.dis : t.dis);
    gl.uniform1f(k.uSeed, t.i);
    gl.uniform1f(k.uOpacity, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.pickPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, gridPos);
    gl.drawElements(gl.TRIANGLES, gridIdx.length, gl.UNSIGNED_SHORT, 0);
  }
  function drawPicks() {
    if (!view.lifted.size && !view.side.length) return;
    gl.useProgram(G.pick);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, G.tex);
    gl.uniform1i(G.loc.k.uTex, 0); gl.uniform1i(G.loc.k.uHi, 1);
    gl.bindVertexArray(G.pickVao);
    for (const s of view.side) {
      if (s.dis >= 0.999 || !gridForSide(s)) continue;
      if (!s.gone && viewer.open) cover(vSideBtn[s.d]);
      drawPick(s.tile, s);
    }
    const order = [...view.lifted].sort((a, b) => (a === view.active) - (b === view.active));    
    for (const t of order) {
      if (!t.plane || !gridForTile(t)) continue;
      if (t === view.active && viewer.open) cover(vMainBtn);
      drawPick(t, null);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }

  

  window.WORK = {
    seen() {
      const r = canvas.getBoundingClientRect(), out = [];
      for (const t of tiles) {
        if (!t.quad) continue;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const q of t.quad) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        out.push({ id: t.i, src: t.slot.src, x: r.left + (x0 + x1) / 2, y: r.top + (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 });
      }
      return out;
    },
    shed(id, on) { if (tiles[id]) tiles[id].shed = !!on; },
  };

   
  let visible = false;
  let last = performance.now();
  runtime.observer(IntersectionObserver, (entries) => {
    const en = entries[entries.length - 1];
    visible = en.isIntersecting;
    if (en.intersectionRect.height > innerHeight * 0.97 && !document.documentElement.classList.contains('flowing')) st.started = true;    
    if (visible) { last = performance.now(); runtime.raf(frame); }
  }, { threshold: [0, 0.05, 0.12, 0.2, 0.25, 0.3] }).observe(section);
   
  runtime.listen(window, 'flow:open', (e) => { if (e.detail === 'work') st.started = true; });

  function frame(now) {
    if (!visible) return;
    const took = now - last;
    const dt = Math.min(0.05, took / 1000);
    last = now;
    runtime.raf(frame);
    if (viewer?.open && !view.on) return;                  
    const M = window.MOTION;
    if (M?.workGone && !view.on && !tweens.length) return;    
    govern(took, now);
    runTweens(dt);

     
    const r = section.getBoundingClientRect();
    const vh = innerHeight;
     
     
    const rTop = r.top + (M?.workLead || 0) * vh;
     
     
    const bloomAt = reduce ? 1 : clamp((vh * 0.5 - rTop) / (vh * 0.85));
    if (bloomAt > 0) st.started = true;
    const target = clamp((-rTop - vh * 0.4) / (vh * 1.45));
     
    const leave = 0;
    if (!view.on) st.p += (target - st.p) * (reduce ? 1 : 0.11);
    st.intro += (bloomAt - st.intro) * (reduce ? 1 : 1 - Math.exp(-dt * 7));     
    if (st.intro > 0.999) st.intro = 1;
    const p = st.p;
    const dolly = ease(clamp(p / 0.6));
    const shut = ease(clamp((p - 0.3) / 0.64));
    const inside = ease(clamp((p - 0.42) / 0.52));
    const bloom = ease(st.intro);
    const close = Math.max(shut * (1 - leave), 1 - bloom);
    const pop = reduce ? 1 : 0.25 + 0.75 * (1 + 2.2 * Math.pow(clamp(st.intro * 3.2) - 1, 3) + 1.2 * Math.pow(clamp(st.intro * 3.2) - 1, 2));    
    st.inside = inside;

    const wide = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const tall = wide < 0.8;

     
    if (st.focus && !st.focusTile) {
      const mine = tiles.filter((t) => t.slot.p === st.focus);
      const want = (t) => Math.abs(norm(180 - tileLon(t) - st.spin)) + Math.abs(t.u - 0.5) * 200;
      st.focusTile = mine.sort((a, b) => want(a) - want(b))[0] || null;
    }
    if (view.on) {
      st.vel = 0;                                          
    } else if (st.drag) {
      st.since = 0;
    } else if (st.focus && st.focusTile) {
      const t = st.focusTile;
      st.spin += norm(180 - tileLon(t) - st.spin) * 0.08;
      st.lift += (clamp(-(t.u - 0.5) * 180 * inside, -40, 40) - st.lift) * 0.08;
      st.vel = 0;
    } else {
      st.vel *= 0.93;
      st.since += dt;
      const drift = reduce || st.hover ? 0 : lerp(6, 2.4, inside) * dt;
      st.spin += st.vel + drift;
      if (!insideNow && st.since > 1.5) st.lift *= 0.97;   
    }
    if (!view.on) { st.px += (st.mx - st.px) * 0.06; st.py += (st.my - st.py) * 0.06; }

     
    const fovOut = 30 * RAD, fovIn = (tall ? 96 : 70) * RAD;    
    const fov = lerp(fovOut, fovIn, ease(clamp((p - 0.12) / 0.8)));
    const fit = 2.25 / (Math.tan(fovOut / 2) * Math.min(wide * (tall ? 1 : 0.62), 1.05));    
    const out = 1 - ease(clamp(p / 0.7));
    const irisK = M ? ease(clamp(((M.iris ?? 1) - 0.35) / 0.65)) : 1;
    const shift = tall ? [0, 0.2 * out * irisK] : [-0.2 * out * irisK, -0.06 * out * irisK];
    Object.assign(camNow, {
      dist: lerp(fit, 0, dolly),
      tilt: lerp(50, 0, ease(clamp((p - 0.15) / 0.75))) + st.lift + st.py * lerp(-3, 4, inside),
      spin: st.spin + st.px * lerp(4, -5, inside),
      fov, aspect: wide, shift,
    });
    const k = view.k;
    const dist = lerp(camNow.dist, view.cam.dist, k), tilt = lerp(camNow.tilt, view.cam.tilt, k), spin = lerp(camNow.spin, view.cam.spin, k);
    camNow.shiftNow = [shift[0] * (1 - k), shift[1] * (1 - k)];
    const P = persp(fov, wide, 0.02, 80);
    const head = mul(mul(move(0, 0, -dist), rotX(tilt * RAD)), scaleAbout(pop, 0));
    const MV = mul(head, rotY(spin * RAD));
    MVnow = MV;

     
    if (Math.abs(close - st.close) > 0.0004) {
      st.close = close;
      for (let i = 0; i < NP; i++) {
        const open = clamp((1 - close) * 1.22 - 0.22 * defs[i].late);
        shapePetal(i, 1 - open);
      }
      if (G) {
        gl.bindBuffer(gl.ARRAY_BUFFER, G.petalMesh.bufs[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
        gl.bindBuffer(gl.ARRAY_BUFFER, G.petalMesh.bufs[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
      }
    }

     
    const MVP = mul(P, MV);
    MVPnow = MVP;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    const sh = camNow.shiftNow;
    const project = (q) => {
      const w = MVP[3] * q[0] + MVP[7] * q[1] + MVP[11] * q[2] + MVP[15];
      if (w < 0.02) return null;
      const x = (MVP[0] * q[0] + MVP[4] * q[1] + MVP[8] * q[2] + MVP[12]) / w + sh[0];
      const y = (MVP[1] * q[0] + MVP[5] * q[1] + MVP[9] * q[2] + MVP[13]) / w + sh[1];
      return [x, y, w];
    };
    let front = null, best = 1e9;
    for (const t of tiles) {
      const pts = [];
      const hw = (t.cw / 2) * 0.96, hh = (t.h / 2) * 0.96;
      for (const [sx, sy] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const q = project(onPetal(t.petal, (t.lat + sy * hh) / PI + 0.5, (t.lon + sx * hw) / LUNE));
        if (!q) { pts.length = 0; break; }
        pts.push(q);
      }
      if (!pts.length) { t.quad = null; continue; }
      t.cx = pts[0][0] - sh[0]; t.cy = pts[0][1] - sh[1]; t.depth = pts[0][2];
      t.quad = pts.slice(1).map((q) => [(q[0] * 0.5 + 0.5) * cw, (0.5 - q[1] * 0.5) * ch]);
      const d = Math.hypot(t.cx, t.cy * 0.8) + t.depth * 0.02;
      if (d < best) { best = d; front = t; }
    }
    const lead = view.active ? view.active.slot.p : st.hover || st.focus || (front && front.slot.p);
    show(lead);
    for (const t of tiles) {                               
      const want = t === st.hoverTile ? 1 : 0;
      t.hov = damp(t.hov, want, want ? 14 : 9, dt);
    }

     
    const nowIn = inside > 0.6;
    if (nowIn !== insideNow) {
      insideNow = nowIn;
      section.classList.toggle('is-inside', nowIn);
      if (hint) hint.textContent = nowIn ? 'Drag to look round · pick a picture' : 'Drag to turn · scroll to step inside · pick a picture';
      if (enterBtn) enterBtn.textContent = nowIn ? 'Step out ↑' : 'Step inside ↓';
    }
    stage.style.setProperty('--in', (inside * (1 - leave)).toFixed(3));
    stage.style.setProperty('--veil', k.toFixed(3));
    if (ring) {
      if (!reduce && !view.on) st.wall += 3.2 * dt;
      ring.style.setProperty('--wall', `${(st.wall + p * 120 - st.spin * 0.12).toFixed(2)}deg`);
    }

     
    if (!G) return;
     
    const sharp = !!view.active && k > 0.985;
    if (sharp !== Q.sharp) Q.sharp = sharp;
    resize();
    if (G.loaded && st.started && !G.revealing && G.reveal < 1) { G.revealing = true; tween(G, 'reveal', 1, REVEAL_S * 1.2, { ease: E_REVEAL }); }    
    for (const t of tiles) { G.dis[t.i] = view.lifted.has(t) || t.shed ? 2 : t.dis; G.hov[t.i] = t.hov; }
     
    const clip = view.on ? null : M?.workClip;
    if (clip && (clip[2] - clip[0] < 0.002 || clip[3] - clip[1] < 0.002)) return;
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.fboMS);
    gl.viewport(0, 0, G.w, G.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (clip) {                                            
      const x0 = Math.max(0, Math.floor(clip[0] * G.w) - 8), x1 = Math.min(G.w, Math.ceil(clip[2] * G.w) + 8);
      const y0 = Math.max(0, Math.floor((1 - clip[3]) * G.h) - 8), y1 = Math.min(G.h, Math.ceil((1 - clip[1]) * G.h) + 8);
      gl.scissor(x0, y0, x1 - x0, y1 - y0);
      gl.enable(gl.SCISSOR_TEST);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(G.main);
    gl.uniformMatrix4fv(G.loc.p, false, P);
    gl.uniform2f(G.loc.shift, sh[0], sh[1]);
    gl.uniform1f(G.loc.inside, inside);
    gl.uniform1f(G.loc.surf, view.surf);
    gl.uniform1f(G.loc.reveal, G.reveal);
    gl.uniform1iv(G.loc.img, G.img);
    gl.uniform1fv(G.loc.dis, G.dis);
    gl.uniform1fv(G.loc.hov, G.hov);
    gl.uniform1fv(G.loc.asp, G.asp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, G.tex); gl.uniform1i(G.loc.tex, 0);

    const flower = view.surf < 0.999 || tiles.some((t) => !view.lifted.has(t) && t.dis < 0.999);
    gl.uniform1f(G.loc.solid, 0);
    gl.uniformMatrix4fv(G.loc.mv, false, MV);
    gl.bindVertexArray(G.petalMesh.vao);
    if (flower) gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);

    gl.uniform1f(G.loc.solid, 1);
    gl.bindVertexArray(G.solidMesh.vao);
    gl.uniformMatrix4fv(G.loc.mv, false, head);            
    if (view.surf < 0.999) gl.drawElements(gl.TRIANGLES, G.solids.stemCount, gl.UNSIGNED_SHORT, 0);
    const grow = ease(clamp((1 - close) * 1.6 - 0.5)) * (1 - ease(clamp(p / 0.3)));
    if (grow > 0.01 && view.surf < 0.999) {                
      gl.uniformMatrix4fv(G.loc.mv, false, mul(MV, scaleAbout(grow, -1)));
      gl.drawElements(gl.TRIANGLES, G.solids.stamenCount, gl.UNSIGNED_SHORT, G.solids.stemCount * 2);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    drawPicks();

    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, G.fboMS);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, G.fbo);
    gl.blitFramebuffer(0, 0, G.w, G.h, 0, 0, G.w, G.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, G.w, G.h);
    gl.disable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (clip) gl.enable(gl.SCISSOR_TEST);
    gl.useProgram(G.post);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.sceneTex); gl.uniform1i(G.loc.scene, 0);
     
     
    G.lens = damp(G.lens, view.active ? 0 : 0.9, 5, dt);
    if (G.distPrev !== null && dt > 0) G.motion = damp(G.motion, Math.min((Math.abs(dist - G.distPrev) / dt) * 0.1, 1), 14, dt);
    G.distPrev = dist;
     
     
    const pull = view.on ? 0 : Math.max(1 - (M?.iris ?? 1), Math.min(0.5, Math.abs(M?.vn || 0) * 0.16));
    gl.uniform1f(G.loc.strength, G.lens);
    gl.uniform1f(G.loc.radius, 0.3);
    gl.uniform1f(G.loc.smooth, 0.5);
    gl.uniform1f(G.loc.dispersion, 0.35);
    gl.uniform1f(G.loc.motion, Math.max(G.motion, pull));
    gl.uniform1f(G.loc.motionStrength, 0.4);
    gl.uniform1i(G.loc.samples, 16);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
  }
}
