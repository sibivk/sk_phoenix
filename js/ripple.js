// Water ripples on the hero picture. Moving the pointer or touching the picture drops ripples into a small height
// field (damped 2D wave equation on the CPU); WebGL then draws the full-resolution picture refracted by that field,
// with a glossy sheen on the crests. Still picture at rest: the canvas only shows while the water moves.
(() => {
  'use strict';
  const img = document.getElementById('heroImg');
  const canvas = document.getElementById('heroRipple');
  const hero = document.getElementById('hero');
  if (!img || !canvas || !hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return;

  const DAMPING = 0.968;
  const REFRACT = 0.14;          // picture offset in grid cells per unit of slope
  const CALM = 0.08;
  const MAX_SIDE = 360;          // grid cells on the longest side

  const VS = 'attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }';
  const FS = [
    'precision highp float;',
    'varying vec2 v;',
    'uniform sampler2D pic; uniform sampler2D wave;',
    'uniform vec2 cell;',        // one grid cell in canvas uv
    'uniform vec4 cover;',       // picture box in canvas uv: x, y, w, h
    'uniform vec2 size;',        // canvas size in css px
    'uniform vec4 spot;',        // spotlight pool: centre in canvas uv, radius in px, strength
    'void main(){',
    '  vec4 n = texture2D(wave, v);',
    '  vec2 off = (n.rg * 255.0 - 128.0) / 4.0 * cell;',
    '  vec2 uv = clamp((v + off - cover.xy) / cover.zw, 0.0, 1.0);',
    '  vec2 d = (v - spot.xy) * size / vec2(spot.z * 1.25, spot.z * 0.5);',
    '  float L = spot.w * (1.0 - smoothstep(0.0, 1.0, dot(d, d)));',
    '  vec3 c = texture2D(pic, uv).rgb * (1.0 + 0.16 * L) + n.b * (1.0 + 2.2 * L) * vec3(0.96, 0.99, 1.05);',
    '  gl_FragColor = vec4(min(c, 1.0), 1.0);',
    '}',
  ].join('\n');

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  const vs = shader(gl.VERTEX_SHADER, VS);
  const fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uCell = gl.getUniformLocation(prog, 'cell');
  const uCover = gl.getUniformLocation(prog, 'cover');
  const uSize = gl.getUniformLocation(prog, 'size');
  const uSpot = gl.getUniformLocation(prog, 'spot');
  // Shared with js/drone.js: its spotlight (client px) brightens the crests under it; moving = water in motion
  const water = window.heroWater = window.heroWater || {};
  water.light = null;
  water.moving = false;
  gl.uniform1i(gl.getUniformLocation(prog, 'pic'), 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'wave'), 1);

  const picTex = gl.createTexture();
  const waveTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, waveTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let picReady = false;
  function loadPicture() {
    if (picReady || !img.complete || !img.naturalWidth) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const pot = (img.naturalWidth & (img.naturalWidth - 1)) === 0 && (img.naturalHeight & (img.naturalHeight - 1)) === 0;
    if (pot) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    picReady = true;
  }
  img.addEventListener('load', loadPicture);
  loadPicture();

  let boxW = 0, boxH = 0, simW = 0, simH = 0;
  let curr = new Float32Array(0), prev = new Float32Array(0), packed = new Uint8Array(0);
  let running = false;

  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = canvas.offsetWidth || r.width, h = canvas.offsetHeight || r.height;
    if (!w || !h || (w === boxW && h === boxH)) return;
    boxW = w; boxH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (w >= h) { simW = MAX_SIDE; simH = Math.max(120, Math.round(MAX_SIDE * h / w)); }
    else { simH = MAX_SIDE; simW = Math.max(120, Math.round(MAX_SIDE * w / h)); }
    curr = new Float32Array(simW * simH);
    prev = new Float32Array(simW * simH);
    packed = new Uint8Array(simW * simH * 4);
    gl.uniform2f(uCell, 1 / simW, 1 / simH);
    gl.uniform2f(uSize, w, h);
    // object-fit: cover + object-position: center 15% on a square picture
    const d = Math.max(w, h);
    gl.uniform4f(uCover, (w - d) * 0.5 / w, (h - d) * 0.15 / h, d / w, d / h);
    stop();
  }

  function drop(clientX, clientY, radius, strength) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    const cx = Math.floor(fx * simW), cy = Math.floor(fy * simH);
    const rr = radius * radius;
    for (let y = Math.max(1, cy - radius); y <= Math.min(simH - 2, cy + radius); y++) {
      const dy = y - cy;
      for (let x = Math.max(1, cx - radius); x <= Math.min(simW - 2, cx + radius); x++) {
        const dx = x - cx, q = dx * dx + dy * dy;
        if (q >= rr) continue;
        const f = 1 - Math.sqrt(q) / radius;
        prev[y * simW + x] -= strength * f * f * (3 - 2 * f);
      }
    }
    if (!running) { running = true; requestAnimationFrame(frame); }
  }

  function stop() {
    running = false;
    water.moving = false;
    curr.fill(0);
    prev.fill(0);
    canvas.classList.remove('on');
  }

  function frame() {
    if (!running) return;
    if (!picReady) loadPicture();
    const w = simW, h = simH;
    let maxAbs = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
        const val = ((prev[i - 1] + prev[i + 1] + prev[i - w] + prev[i + w]) * 0.5 - curr[i]) * DAMPING;
        curr[i] = val;
        const a = val < 0 ? -val : val;
        if (a > maxAbs) maxAbs = a;
      }
    }
    const t = prev; prev = curr; curr = t;
    if (maxAbs < CALM || !picReady) { stop(); return; }

    // slope -> picture offset (r, g) and crest sheen (b), interpolated smoothly by the GPU
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w; x < w; x++, i++) {
        const o = i * 4;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { packed[o] = 128; packed[o + 1] = 128; packed[o + 2] = 0; continue; }
        const dx = prev[i - 1] - prev[i + 1], dy = prev[i - w] - prev[i + w];
        let ox = 128 + dx * REFRACT * 4, oy = 128 + dy * REFRACT * 4;
        packed[o] = ox < 0 ? 0 : ox > 255 ? 255 : ox;
        packed[o + 1] = oy < 0 ? 0 : oy > 255 ? 255 : oy;
        const dir = -0.7 * (dx + dy);
        const sheen = (dir > 0 ? dir * 0.72 : 0) + ((dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy)) * 0.16;
        packed[o + 2] = sheen > 255 ? 255 : sheen;
      }
    }
    const lt = water.light, cr = canvas.getBoundingClientRect();
    if (lt && lt.a > 0.01 && cr.width) gl.uniform4f(uSpot, (lt.x - cr.left) / cr.width, (lt.y - cr.top) / cr.height, lt.r, lt.a);
    else gl.uniform4f(uSpot, 0, 0, 1, 0);
    water.moving = true;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, waveTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, packed);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picTex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.style.transform = getComputedStyle(img).transform;   // rides the parallax with the picture
    canvas.classList.add('on');
    requestAnimationFrame(frame);
  }

  // Pointer input over the hero (the picture itself lets clicks through). Never blocks scrolling.
  let lastX = 0, lastY = 0, hasLast = false;
  function down(x, y) {
    if (document.body.classList.contains('splash-active')) return;
    resize();
    hasLast = true; lastX = x; lastY = y;
    drop(x, y, 8, 420);
  }
  function move(x, y) {
    if (document.body.classList.contains('splash-active')) return;
    if (!boxW) resize();
    if (!hasLast) { hasLast = true; lastX = x; lastY = y; drop(x, y, 5, 180); return; }
    const dx = x - lastX, dy = y - lastY, dist = Math.hypot(dx, dy);
    if (dist < 1.5) return;
    const steps = Math.max(1, Math.min(10, Math.ceil(dist / 10)));
    for (let s = 1; s <= steps; s++) drop(lastX + dx * s / steps, lastY + dy * s / steps, 5, 180);
    lastX = x; lastY = y;
  }
  hero.addEventListener('pointerdown', e => down(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerleave', () => { hasLast = false; }, { passive: true });
  hero.addEventListener('touchmove', e => { if (e.touches.length) move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  window.addEventListener('pointerup', () => { hasLast = false; }, { passive: true });
  window.addEventListener('touchend', () => { hasLast = false; }, { passive: true });
  window.addEventListener('resize', () => { boxW = 0; resize(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); });
})();
