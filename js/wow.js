/* Home wow layer: payroll preloader, the swarm (posts lock into tonight's payroll), the payout wire,
   magnetic buttons, number scramble and an opt-in ka-ching. Eases follow the wow playbook: expo for hero moves. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const mobile = innerWidth < 760;
  gsap.registerPlugin(ScrollTrigger);
  const T = SP.coin('TOAST');
  const { usd, short } = SP;

  // ---------------- sound: off by default, one master bus, synthesized (no files) ----------------
  const SPS = window.SPS = { on: false, ctx: null, bus: null };
  function ensure() {
    if (!SPS.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      SPS.ctx = new C(); SPS.bus = SPS.ctx.createGain(); SPS.bus.gain.value = .3; SPS.bus.connect(SPS.ctx.destination);
    }
    if (SPS.ctx.state === 'suspended') SPS.ctx.resume();
    return SPS.ctx;
  }
  SPS.kaching = (vol = 1) => {
    if (!SPS.on) return; const c = ensure(); if (!c) return;
    const t = c.currentTime + .01, pr = .95 + Math.random() * .1;
    // "ka": the cash drawer, a short band-passed noise knock
    const len = Math.floor(.08 * c.sampleRate), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const n = c.createBufferSource(); n.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1600 * pr; bp.Q.value = 1.1;
    const ng = c.createGain(); ng.gain.value = .8 * vol; n.connect(bp); bp.connect(ng); ng.connect(SPS.bus); n.start(t);
    // "ching": two bell partials, a bright overtone, a long tail
    [[2093, .45, 0], [2637, .32, .055], [4186, .1, .055], [5588, .05, .055]].forEach(([f, a, dl], i) => {
      const o = c.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f * pr;
      const g = c.createGain(); const st = t + .06 + dl;
      g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(a * vol, st + .006); g.gain.exponentialRampToValueAtTime(.0001, st + 1.2);
      o.connect(g); g.connect(SPS.bus); o.start(st); o.stop(st + 1.3);
    });
  };
  const snd = document.querySelector('.snd');
  if (snd) snd.addEventListener('click', () => {
    SPS.on = !SPS.on; ensure();
    snd.setAttribute('aria-pressed', SPS.on);
    snd.querySelector('use').setAttribute('href', SPS.on ? '#i-volume-2' : '#i-volume-x');
    snd.querySelector('span').textContent = SPS.on ? 'Sound on' : 'Sound off';
    if (SPS.on) SPS.kaching(.7);
  });

  // ---------------- preloader: an honest counter that rolls the payroll, then stamps it ----------------
  const html = document.documentElement;
  const loader = document.querySelector('.loader');
  let fired = false;
  function ready() { if (fired) return; fired = true; window.__spReady = true; dispatchEvent(new Event('sp:ready')); ScrollTrigger.refresh(); }
  if (!loader || html.classList.contains('no-loader')) { if (loader) loader.remove(); ready(); }
  else runLoader();

  function runLoader() {
    try { sessionStorage.setItem('spSeen', '1'); } catch (e) { /* private mode */ }
    if (window.__lenis) __lenis.stop();
    const odo = loader.querySelector('[data-odo]'), pct = loader.querySelector('.ld-pct'), slip = loader.querySelector('.ld-slip'), stamp = loader.querySelector('.ld-stamp');
    const target = Math.round(T.pot), str = target.toLocaleString('en-US'), nd = String(target).length;
    odo.innerHTML = [...str].map((ch) => ch === ',' ? '<span class="col comma"><span><b>,</b></span></span>' : `<span class="col"><span>${'0123456789'.split('').map((d) => `<b>${d}</b>`).join('')}</span></span>`).join('');
    const cols = [...odo.querySelectorAll('.col:not(.comma) > span')];
    // progress = what the hero actually needs: its images and the display face
    const jobs = [...document.querySelectorAll('.hero img')].map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }));
    jobs.push(document.fonts ? document.fonts.load('900 100px Archivo').then(() => document.fonts.ready) : Promise.resolve());
    let done = 0, goal = 0; const total = jobs.length;
    jobs.forEach((j) => j.then(() => { done++; goal = done / total; }));
    const shown = []; let v = 0, ended = false; const t0 = performance.now();
    function draw(x) {
      const s = String(Math.round(target * x)).padStart(nd, '0');
      cols.forEach((c, i) => { if (shown[i] !== s[i]) { shown[i] = s[i]; gsap.to(c, { yPercent: -10 * +s[i], duration: .35, ease: 'expo.out', overwrite: true }); } });
      pct.textContent = String(Math.round(x * 100)).padStart(2, '0') + '%';
    }
    function step() {
      if (ended) return;
      const el = (performance.now() - t0) / 1000;
      if (el > 3.2) goal = 1; // never hold anyone hostage on a slow network
      v += (Math.min(goal, el / .9) - v) * .14;
      if (goal === 1 && v > .995) return finish();
      draw(v);
    }
    gsap.ticker.add(step);
    function finish() {
      if (ended) return; ended = true; gsap.ticker.remove(step); draw(1);
      const tl = gsap.timeline({ onComplete: () => { loader.remove(); if (window.__lenis) __lenis.start(); } });
      tl.fromTo(stamp, { scale: 2.3, opacity: 0, rotation: -18 }, { scale: 1, opacity: 1, rotation: -12, duration: .22, ease: 'power4.in' }, .05)
        .to(slip, { y: 6, duration: .06, yoyo: true, repeat: 1 }, .27)
        .add(() => SPS.kaching(.8), .25)
        .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }, .5)
        .to(slip, { yPercent: -60, rotation: -6, duration: .9, ease: 'expo.inOut' }, .5)
        .add(ready, .78);
    }
    loader.addEventListener('click', finish);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') finish(); }, { once: true });
  }

  // ---------------- the swarm: every post today, bots fall off, the rest lock into tonight's payroll ----------------
  const sw = document.querySelector('.swarm');
  if (sw) swarm(sw);

  function swarm(sec) {
    const fill = (k, val) => sec.querySelectorAll(`[data-sw="${k}"]`).forEach((e) => { e.textContent = val; });
    const posts = T.rows.reduce((s, p) => s + p.posts, 0), views = T.rows.reduce((s, p) => s + p.views, 0) + T.botViews;
    fill('posts', posts.toLocaleString('en-US')); fill('views', short(views)); fill('bots', T.bots.length);
    fill('fake', short(T.botViews)); fill('n', T.rows.length); fill('pot', usd(T.pot, 0));

    const cv = sec.querySelector('canvas');
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) { sec.classList.add('nogl'); return; }
    if (reduce) sec.classList.add('still');

    const N = mobile ? 9000 : 22000;
    const botShare = Math.max(.06, T.botViews / views); // red dots in proportion to fake views (floored so you can see them go)
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
    const rnd = SP.rng('swarm');
    const aStart = new Float32Array(N * 2), aTarget = new Float32Array(N * 2), aR = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { aR[i * 4] = rnd(); aR[i * 4 + 1] = rnd(); aR[i * 4 + 2] = rnd(); aR[i * 4 + 3] = rnd() < botShare ? 1 : 0; }

    const VS = `
      attribute vec2 aStart; attribute vec2 aTarget; attribute vec4 aR;
      uniform float uP, uB, uT, uAsp, uSize;
      varying float vA; varying float vBot;
      void main() {
        float d = aR.x * .35;
        float p = smoothstep(0., 1., clamp((uP - d) / .65, 0., 1.));
        float bot = aR.w;
        float t = uT * .22 + aR.y * 6.2832;
        vec2 s = aStart;
        vec2 flow = vec2(sin(t + s.y * 2.7) + .5 * sin(t * 1.7 + s.x * 4.1), cos(t * .9 + s.x * 2.3) + .5 * cos(t * 1.3 + s.y * 3.7)) * .085;
        vec2 pos = mix(s + flow, aTarget, p * (1. - bot));
        float f = bot * uB;
        pos.y -= f * f * (1.3 + aR.y * 1.6);
        pos.x += f * (aR.z - .5) * .5;
        pos += vec2(sin(uT * 1.3 + aR.y * 40.), cos(uT * 1.1 + aR.z * 30.)) * .0016 * p;
        gl_Position = vec4(pos.x / uAsp, pos.y, 0., 1.);
        gl_PointSize = uSize * (.55 + aR.z * .9) * mix(1., .9, p) * (1. + bot * .9);
        vA = mix(.5, 1., p) * (1. - bot * smoothstep(.55, 1., uB));
        vBot = bot;
      }`;
    const FS = `
      precision mediump float;
      uniform vec3 uInk, uRed;
      varying float vA; varying float vBot;
      void main() {
        float r = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .3, r) * vA;
        vec3 c = mix(uInk, uRed, vBot);
        gl_FragColor = vec4(c * a, a);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    try { gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); } catch (e) { console.warn(e); sec.classList.add('nogl'); return; }
    gl.useProgram(prog);
    const U = {}; ['uP', 'uB', 'uT', 'uAsp', 'uSize', 'uInk', 'uRed'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
    gl.uniform3f(U.uInk, 16 / 255, 27 / 255, 59 / 255); gl.uniform3f(U.uRed, 220 / 255, 59 / 255, 38 / 255);
    const buf = (name, data, size) => { const b = gl.createBuffer(); const loc = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b; };
    const bStart = buf('aStart', aStart, 2), bTarget = buf('aTarget', aTarget, 2); buf('aR', aR, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let asp = 1;
    function layout() {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      asp = W / H; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
      const r2 = SP.rng('swarm-pos');
      for (let i = 0; i < N; i++) { const g = () => (r2() + r2() + r2()) / 1.5 - 1; aStart[i * 2] = g() * asp * 1.12; aStart[i * 2 + 1] = g() * 1.08; }
      // the number, drawn once and sampled into dot targets
      const tw = 1200, th = Math.round(tw / asp), c2 = document.createElement('canvas'); c2.width = tw; c2.height = th;
      const x = c2.getContext('2d', { willReadFrequently: true });
      const txt = usd(T.pot, 0);
      const setFont = (fs) => { x.font = `900 ${fs}px Archivo, sans-serif`; if ('fontStretch' in x) x.fontStretch = 'extra-condensed'; };
      setFont(100); const w100 = x.measureText(txt).width;
      const fs = Math.min(100 * tw * (mobile ? .9 : .74) / w100, th * .44);
      setFont(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(txt, tw / 2, th * (mobile ? .5 : .52));
      const img = x.getImageData(0, 0, tw, th).data, pts = [], stp = 2;
      for (let y = 0; y < th; y += stp) for (let xx = 0; xx < tw; xx += stp) if (img[(y * tw + xx) * 4 + 3] > 128) pts.push(xx, y);
      const n = pts.length / 2 || 1;
      for (let i = 0; i < N; i++) {
        const k = Math.floor(r2() * n) * 2, px = (pts[k] || tw / 2) + (r2() - .5) * stp, py = (pts[k + 1] || th / 2) + (r2() - .5) * stp;
        aTarget[i * 2] = (px / tw * 2 - 1) * asp; aTarget[i * 2 + 1] = -(py / th * 2 - 1);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, bStart); gl.bufferData(gl.ARRAY_BUFFER, aStart, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bTarget); gl.bufferData(gl.ARRAY_BUFFER, aTarget, gl.STATIC_DRAW);
      draw(performance.now() / 1000);
    }

    const st = { p: reduce ? 1 : 0, b: reduce ? 1 : 0 };
    const size = (mobile ? 2.1 : 2.6) * dpr;
    function draw(t) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uP, st.p); gl.uniform1f(U.uB, st.b); gl.uniform1f(U.uT, t); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uSize, size);
      gl.drawArrays(gl.POINTS, 0, N);
    }
    let live = false;
    gsap.ticker.add(() => { if (live && !document.hidden && !reduce) draw(performance.now() / 1000); });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (s) => { live = s.isActive; } });

    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    const start = () => {
      layout();
      if (reduce) return;
      const lines = (el) => (window.SplitText ? SplitText.create(el, { type: 'lines', mask: 'lines' }).lines : [el]);
      const c1 = sec.querySelector('.c1'), c2 = sec.querySelector('.c2'), c3 = sec.querySelector('.c3');
      const l1 = lines(c1.querySelector('h2')), l2 = lines(c2.querySelector('h2'));
      // chapter one arrives as the hero scrolls away
      gsap.from(l1, { yPercent: 110, ease: 'none', stagger: .08, scrollTrigger: { trigger: sec, start: 'top 75%', end: 'top 5%', scrub: .6 } });
      gsap.from(c1.querySelectorAll('p'), { opacity: 0, y: 20, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 55%', end: 'top 5%', scrub: .6 } });
      let locked = false;
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 1,
        onUpdate: () => { if (st.p > .985 && !locked) { locked = true; SPS.kaching(.55); } if (st.p < .6) locked = false; } } });
      tl.to(l1, { yPercent: -110, stagger: .02, duration: .06 }, .27)
        .to(c1.querySelectorAll('p'), { opacity: 0, duration: .05 }, .27)
        .from(l2, { yPercent: 110, stagger: .02, duration: .06 }, .34)
        .from(c2.querySelectorAll('p'), { opacity: 0, y: 16, duration: .05 }, .36)
        .to(st, { b: 1, duration: .22 }, .36)
        .to(l2, { yPercent: -110, stagger: .02, duration: .06 }, .56)
        .to(c2.querySelectorAll('p'), { opacity: 0, duration: .05 }, .56)
        .to(st, { p: 1, duration: .3 }, .56)
        .from(c3.children, { opacity: 0, y: 18, stagger: .03, duration: .06 }, .8)
        .to({}, { duration: .08 }, .92);
    };
    (document.fonts ? document.fonts.load('900 100px Archivo').then(() => document.fonts.ready) : Promise.resolve()).then(start);
  }

  // ---------------- the wire: payouts stream past, faster when you scroll ----------------
  const wire = document.querySelector('.wire');
  if (wire) {
    const items = [];
    const coins = SP.COINS.map((c) => SP.coin(c.t));
    for (let r = 0; r < 4; r++) coins.forEach((c) => { const p = c.rows[r * 2 + (c.t.length % 2)]; if (p) items.push({ h: p.h, pay: p.pay, t: c.t }); });
    const one = items.map((it) => `<span class="wi"><img src="assets/img/coin-${it.t.toLowerCase()}.webp" alt="" width="28" height="28"><b>@${UI.esc(it.h)}</b><em>+${usd(it.pay, 2)}</em><small>$${it.t}</small></span><i class="wd"></i>`).join('');
    const track = wire.querySelector('.wire-track');
    track.innerHTML = `<div class="wire-run">${one}</div><div class="wire-run" aria-hidden="true">${one}</div>`;
    if (!reduce) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      const w = track.firstElementChild.offsetWidth;
      const loop = gsap.fromTo(track, { x: 0 }, { x: -w, duration: w / 70, ease: 'none', repeat: -1 });
      loop.totalTime(loop.duration() * 200); // room to run backwards
      let dir = 1;
      ScrollTrigger.create({ trigger: wire, start: 'top bottom', end: 'bottom top', onUpdate(s) {
        const vel = s.getVelocity(); if (Math.abs(vel) < 4) return;
        dir = vel < 0 ? -1 : 1;
        loop.timeScale(dir * Math.min(1 + Math.abs(vel) / 220, 8));
        gsap.to(loop, { timeScale: dir, duration: .8, ease: 'power3.out', overwrite: true });
      } });
    });
  }

  // ---------------- magnetic buttons ----------------
  if (!reduce && !coarse) document.querySelectorAll('[data-magnet]').forEach((b) => {
    const k = parseFloat(b.dataset.magnet) || .35;
    if (!b.querySelector(':scope > .mg')) b.innerHTML = `<span class="mg">${b.innerHTML}</span>`;
    const lab = b.querySelector('.mg');
    const xTo = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3.out' });
    const lxTo = gsap.quickTo(lab, 'x', { duration: .4, ease: 'power3.out' }), lyTo = gsap.quickTo(lab, 'y', { duration: .4, ease: 'power3.out' });
    let r = null;
    b.addEventListener('pointerenter', () => { gsap.set(b, { x: 0, y: 0 }); r = b.getBoundingClientRect(); });
    b.addEventListener('pointermove', (e) => { if (!r) return; const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); xTo(dx * k); yTo(dy * k); lxTo(dx * k * .5); lyTo(dy * k * .5); });
    b.addEventListener('pointerleave', () => { r = null; gsap.to([b, lab], { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, 0.3)', overwrite: true }); });
    if (b.tagName === 'A') b.addEventListener('click', () => SPS.kaching(.6));
  });

  // ---------------- numbers scramble in as they arrive ----------------
  function scramble(el) {
    const fin = el.textContent, D = '0123456789', o = { p: 0 };
    gsap.to(o, { p: 1, duration: .9, ease: 'expo.out', onUpdate() { const k = Math.floor(o.p * fin.length); el.textContent = [...fin].map((ch, i) => (i < k || !/\d/.test(ch) ? ch : D[(Math.random() * 10) | 0])).join(''); }, onComplete() { el.textContent = fin; } });
  }
  if (!reduce) ScrollTrigger.batch('.lrow .v strong:not([data-clock]), .deduct em, .splitbar b, .stub strong', { start: 'top 88%', once: true, onEnter: (els) => els.forEach((e, i) => gsap.delayedCall(i * .06, () => scramble(e))) });

  // ---------------- payroll rows: the object peeks out under the cursor, rows slide on hover ----------------
  const peek = document.querySelector('.run .peek');
  if (peek && !coarse && !reduce) {
    const px = gsap.quickTo(peek, 'x', { duration: .55, ease: 'expo.out' }), py = gsap.quickTo(peek, 'y', { duration: .55, ease: 'expo.out' });
    const pr = gsap.quickTo(peek, 'rotation', { duration: .8, ease: 'expo.out' });
    let lx = 0;
    document.querySelectorAll('.lrow').forEach((row) => {
      const h = row.querySelector('h3');
      row.addEventListener('pointerenter', () => {
        peek.src = `assets/img/${row.dataset.img}.webp`;
        gsap.to(peek, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(h, { x: '1.6vw', duration: .6, ease: 'expo.out', overwrite: true });
        row.classList.add('on');
      });
      row.addEventListener('pointerleave', () => {
        gsap.to(peek, { opacity: 0, scale: .85, duration: .35, ease: 'power2.in', overwrite: 'auto' });
        gsap.to(h, { x: 0, duration: .6, ease: 'expo.out', overwrite: true });
        row.classList.remove('on');
      });
    });
    addEventListener('pointermove', (e) => { px(e.clientX); py(e.clientY); pr(gsap.utils.clamp(-14, 14, (e.clientX - lx) * .6)); lx = e.clientX; });
  }

  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
