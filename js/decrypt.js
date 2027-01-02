// Hero name decrypt: on Enter the name comes into
// focus from a blur while its letters cycle through glyphs and lock in one by one; the closing
// period appears when it is sharp. The focus lens hunts for the same 5.5 s and then rests.
(function () {
  const name = document.querySelector('.hero-name');
  if (!name) return;
  const lens = document.getElementById('heroLens');
  const dot = name.querySelector('.hero-dot');
  const G = ['0', '1', 'Δ', '∑', '8', '#', '/', 'X'];
  const KF = [{t:0,b:18},{t:.16,b:5},{t:.30,b:14},{t:.46,b:2},{t:.60,b:9},{t:.75,b:1},{t:.87,b:4},{t:1,b:0}];
  const DUR = 5500, STEP = 105, STAGGER = 220, FIRST = 950;

  // Every text node of the name except the period dot; letters get one running index (left to right).
  const parts = [];
  let count = 0;
  const walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (dot && dot.contains(n)) continue;
    const text = n.nodeValue;
    const letters = [];
    [...text].forEach((c, i) => { if (c.trim() && c !== '.') letters.push([i, count++]); });
    if (letters.length) parts.push({ n, text, letters });
  }

  // The blur is tuned for an 8rem (128 px) name; scale it to the real size.
  const line = name.querySelector('.hero-name-line');
  const scale = line ? parseFloat(getComputedStyle(line).fontSize) / 128 : 1;
  const ease = x => -(Math.cos(Math.PI * x) - 1) / 2;
  function blurAt(p) {
    for (let i = 0; i < KF.length - 1; i++) {
      if (p >= KF[i].t && p <= KF[i + 1].t) return KF[i].b + (KF[i + 1].b - KF[i].b) * ease((p - KF[i].t) / (KF[i + 1].t - KF[i].t));
    }
    return 0;
  }
  function scramble(t) {
    parts.forEach(({ n, text, letters }) => {
      const o = [...text];
      letters.forEach(([i, k]) => { if (t < FIRST + k * STAGGER) o[i] = G[Math.floor(Math.random() * G.length)]; });
      n.nodeValue = o.join('');
    });
  }
  function paint(t) {
    const b = blurAt(t / DUR) * scale;
    name.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : 'none';
    name.style.letterSpacing = (0.02 + (b / scale / 18) * 0.09).toFixed(3) + 'em';
  }
  function finish() {
    parts.forEach(({ n, text }) => { n.nodeValue = text; });
    name.style.filter = '';
    name.style.letterSpacing = '';
    if (dot) dot.classList.add('on');
    document.querySelectorAll('.glow-letter').forEach(el => el.classList.add('glow-active'));
    decrypted = true;
    onScroll();
  }

  // Scrolling turns the lens rings with the page and blurs the name as it moves away;
  // scrolling back turns them back, and at the top the lens is still and the name sharp.
  const rings = lens ? [
    [lens.querySelector('#ring-outer'), 0.22],
    [lens.querySelector('#ring-middle'), -0.34],
    [lens.querySelector('#iris-blades-group'), 0.12],
  ].filter(([el]) => el) : [];
  const BLUR_MAX = 16;
  let decrypted = false, scrollPending = false;
  function applyScroll() {
    scrollPending = false;
    const y = Math.max(0, window.scrollY);
    const h = window.innerHeight;
    if (y > h * 1.5 && name.dataset.far) return;   // hero long gone, nothing visible to update
    name.dataset.far = y > h * 1.5 ? '1' : '';
    rings.forEach(([el, k]) => { el.style.rotate = (y * k).toFixed(2) + 'deg'; });
    if (!decrypted) return;   // the decrypt owns the blur until the name is in focus
    const b = Math.min(1, y / (h * 0.6)) * BLUR_MAX * scale;
    name.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : '';
  }
  function onScroll() {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(applyScroll);
    if (!greekRunning && greeks.length) { greekRunning = true; requestAnimationFrame(greekFrame); }
  }

  // Greek letters: grow out of the centre of the name and spread across it as the page scrolls,
  // each ring turning with the scroll; scrolling back draws them in and they vanish at the top.
  const anchor = document.querySelector('.hero-name-anchor');
  const greeks = anchor ? [...anchor.querySelectorAll('.greek-item')].map(el => ({
    el, ring: el.querySelector('.greek-ring'),
    factor: parseFloat(el.dataset.factor) || 0,
    speed: parseFloat(el.dataset.speed) || 1,
    dir: parseFloat(el.dataset.dir) || 1,
  })) : [];
  let greekP = 0, greekRunning = false;
  function greekFrame() {
    const target = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.48)));
    greekP += (target - greekP) * 0.14;
    if (Math.abs(target - greekP) < 0.0005) greekP = target;
    const p = greekP, eased = 1 - Math.pow(1 - p, 3);
    const w = anchor.offsetWidth || 320;
    const op = p < 0.01 ? 0 : Math.min(1, p * 1.45), sc = 0.25 + 0.75 * eased;
    greeks.forEach(g => {
      g.el.style.opacity = op.toFixed(3);
      g.el.style.transform = `translate3d(calc(-50% + ${(g.factor * w * eased).toFixed(1)}px), -50%, 0) scale(${sc.toFixed(3)})`;
      g.ring.style.transform = `rotate(${(p * 360 * g.speed * g.dir).toFixed(2)}deg)`;
    });
    if (greekP !== target) requestAnimationFrame(greekFrame);
    else greekRunning = false;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.runNameDecrypt = finish;
    return;
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Out of focus and scrambled behind the splash until Enter.
  paint(0);
  scramble(0);

  window.runNameDecrypt = function () {
    if (lens) lens.classList.add('lens-focusing');
    let start = null, last = -1;
    function frame(now) {
      if (start === null) start = now;
      const t = now - start;
      if (t >= DUR) { finish(); return; }
      paint(t);
      const tick = Math.floor(t / STEP);
      if (tick !== last) { last = tick; scramble(t); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
