/* Home: the hero (a post goes out, engagement ticks up, it becomes a paycheck), the payroll ledger, the paycheck lookup. */
(function () {
  const { usd, short } = SP; const { ic, esc, cheque, ledger, av } = UI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);
  UI.header(); UI.lenis(); UI.tickClocks();

  // images that may not exist yet fall back to the paycheck kit
  document.querySelectorAll('img[data-fallback]').forEach((im) => im.addEventListener('error', () => { if (im.dataset.fallback) { im.src = im.dataset.fallback; im.dataset.fallback = ''; } else im.remove(); }));

  // ---------------- hero ----------------
  const hero = document.querySelector('.hero');
  const mega = hero.querySelector('.mega');
  const flip = hero.querySelector('.flipper');
  const inner = flip.querySelector('.in');
  const meter = flip.querySelector('.meter');
  const stage = hero.querySelector('.stage');
  const pstack = hero.querySelector('.pstack');
  const MOUTH = { x: 0.085, y: 0.36 };

  const POSTS = [
    { h: 'tinyfrogcapital', n: 'tiny frog', pfp: 0, coin: 'TOAST', tx: 'went from 40 holders to 6,000 in nine days and the dev still replies to everyone. watching this one closely', v: 48200, rp: 312, lk: 1904, rep: 141, bots: 38, score: 87.4, pay: 48.20, rank: 3, of: 58 },
    { h: 'quiet_teller', n: 'quiet teller', pfp: 4, coin: 'GOOSE', tx: 'is the only coin I know that pays you to talk about it. got $31.06 yesterday for a post exactly like this one', v: 21900, rp: 120, lk: 860, rep: 77, bots: 12, score: 64.1, pay: 31.06, rank: 7, of: 44 },
    { h: 'pocketheron', n: 'pocket heron', pfp: 11, coin: 'BRICK', tx: 'chart is boring in the best way. 11k holders and every one of them posts. the payroll is the marketing', v: 90300, rp: 655, lk: 3410, rep: 260, bots: 91, score: 112.9, pay: 126.75, rank: 1, of: 61 },
  ];

  function postHTML(p) {
    return `<div class="who">${av(p.h, false, p.pfp)}<div><div class="nm">${esc(p.n)}</div><div class="hd">@${esc(p.h)} · 2h</div></div><span class="xp-more">${ic('ellipsis')}</span></div>
      <div class="tx"><b><img src="assets/img/coin-${p.coin.toLowerCase()}.webp" alt="">$${p.coin}</b> ${esc(p.tx)}</div>
      <div class="st"><span>${ic('message-circle')}<i data-k="rep">0</i></span><span>${ic('repeat-2')}<i data-k="rp">0</i></span><span class="lv">${ic('heart')}<i data-k="lk">0</i></span><span>${ic('eye')}<i data-k="v">0</i></span></div>`;
  }

  const pile = hero.querySelector('.pile');
  const ROT = 24;
  function layout() {
    const W = hero.clientWidth, H = hero.clientHeight, hr = hero.getBoundingClientRect();
    gsap.set(mega, { rotation: ROT });
    const m = mega.querySelector('.mouth').getBoundingClientRect();
    const mouth = { x: m.left - hr.left, y: m.top - hr.top };
    const h1 = hero.querySelector('h1').getBoundingClientRect();
    const l1 = hero.querySelector('h1 .l').getBoundingClientRect();
    const sub = hero.querySelector('.sub').getBoundingClientRect();
    const fw = flip.offsetWidth, fh = flip.offsetHeight;
    let x, y, pileAt = null;
    if (W < 760 || (W <= 1100 && H > W)) {
      x = W < 760 ? (W - fw) / 2 : W * .08; y = Math.max(h1.bottom - hr.top + (W < 760 ? 80 : 120), Math.min(mouth.y - fh * .9, sub.top - hr.top - fh - 26));
    } else {
      const pad = parseFloat(getComputedStyle(hero.querySelector('h1')).left) || 64;
      x = Math.max(l1.right - hr.left + W * .03, h1.right - hr.left - fw * .45); x = Math.min(x, W - pad - fw);
      y = Math.max(150, l1.top - hr.top + 40);
      // pile sits on the floor between the paste box and the megaphone
      const pw = pile.offsetWidth; pileAt = { x: Math.max(sub.right - hr.left + 24, W * .42 - pw / 2), y: H - pile.offsetHeight - H * .05 };
      gsap.set(pile, { x: pileAt.x, y: pileAt.y, opacity: 1 });
    }
    if (!pileAt) gsap.set(pile, { opacity: 0 });
    flip.style.left = x + 'px'; flip.style.top = y + 'px';
    if (pstack) { pstack.style.left = x + 'px'; pstack.style.top = y + 'px'; }
    return { mouth, card: { x: x + fw / 2, y: y + fh / 2 }, W, H, pileAt, pw: pile.offsetWidth, ph: pile.offsetHeight };
  }
  // the posts already out sit stacked under the live one, numbers filled in
  function fillStack() {
    if (!pstack) return;
    const done = (p) => postHTML(p).replace(/<i data-k="(\w+)">0<\/i>/g, (m, k) => `<i>${short(p[k])}</i>`);
    const [b2, b1] = pstack.children; b1.innerHTML = done(POSTS[1]); b2.innerHTML = done(POSTS[2]);
  }
  let L = layout(); fillStack();
  addEventListener('resize', () => { L = layout(); });

  // a slip of paper fires out of the bell
  const slips = [];
  for (let i = 0; i < 10; i++) { const im = new Image(); im.src = `assets/img/slip-${(i % 4) + 1}.webp`; im.className = 'slip ' + (i % 3 === 0 ? 'far' : i % 5 === 1 ? 'near' : ''); im.alt = ''; stage.appendChild(im); slips.push(im); }
  let si = 0;
  function fire(power = 1) {
    const im = slips[si++ % slips.length]; const far = im.classList.contains('far'), near = im.classList.contains('near');
    const { mouth, W, H } = L; const w = im.offsetWidth || 200;
    const tx = W * (-0.2 + Math.random() * 0.55), ty = near ? H * (0.75 + Math.random() * .35) : H * (-0.35 + Math.random() * 0.55);
    const s1 = far ? .55 : near ? 1.5 : 1;
    gsap.killTweensOf(im);
    gsap.set(im, { x: mouth.x - w / 2, y: mouth.y - w * .28, scale: .18, rotation: -20 + Math.random() * 40, opacity: 0 });
    const tl = gsap.timeline();
    tl.to(im, { opacity: 1, duration: .15 }, 0)
      .to(im, { x: tx, duration: 2.6 * power + Math.random(), ease: 'expo.out' }, 0)
      .to(im, { y: ty, duration: 2.6 * power + Math.random(), ease: 'power2.out' }, 0)
      .to(im, { scale: s1, rotation: '+=' + (-160 + Math.random() * 320), duration: 2.8, ease: 'power2.out' }, 0)
      .to(im, { opacity: 0, duration: .6 }, 2.2 * power);
    return tl;
  }

  function kick() { gsap.fromTo(mega, { x: 0, rotation: ROT }, { x: 16, rotation: ROT + 2, duration: .09, yoyo: true, repeat: 1, ease: 'power2.inOut' }); }

  function count(el, to, dur, fmt) { const o = { v: 0 }; return gsap.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); } }); }

  function play(i) {
    const p = POSTS[i % POSTS.length];
    inner.innerHTML = `<div class="face post">${postHTML(p)}</div>` + cheque({ handle: p.h, amount: p.pay, coin: p.coin, epoch: 214, rank: p.rank, of: p.of, score: p.score });
    meter.innerHTML = `<span class="chip lite">${ic('eye')}<i data-m="v">0</i> real views</span><span class="chip red">${ic('bot')}−<i data-m="b">0</i> bots</span><span class="chip">${ic('badge-check')}Score <i data-m="s">0</i></span>`;
    const chips = meter.children; const stamp = inner.querySelector('.stamp');
    const { mouth, card } = L;
    const dx = mouth.x - card.x, dy = mouth.y - card.y;
    gsap.set(flip, { x: dx, y: dy, scale: .12, rotation: 14, opacity: 0 });
    gsap.set(inner, { rotationY: 0 }); gsap.set(chips, { opacity: 0, y: 12 }); gsap.set(stamp, { opacity: 0, scale: 2.4 });
    const tl = gsap.timeline({ onComplete: () => play(i + 1) });
    tl.add(kick, 0).add(() => fire(1.1), 0).add(() => fire(.9), .08)
      .to(flip, { opacity: 1, duration: .12 }, 0)
      .to(flip, { x: 0, y: 0, scale: 1, rotation: -3, duration: 1.0, ease: 'back.out(1.25)' }, 0)
      .add(() => {
        const q = (k) => inner.querySelector(`[data-k="${k}"]`);
        count(q('v'), p.v, 2.2, short); count(q('lk'), p.lk, 2.2, short); count(q('rp'), p.rp, 2.2, short); count(q('rep'), p.rep, 2.2, short);
      }, .7)
      .to(chips[0], { opacity: 1, y: 0, duration: .35, ease: 'back.out(2)' }, 1.0)
      .add(() => count(meter.querySelector('[data-m="v"]'), p.v * .93, 1.6, short), 1.0)
      .to(chips[1], { opacity: 1, y: 0, duration: .35, ease: 'back.out(2)' }, 1.5)
      .add(() => count(meter.querySelector('[data-m="b"]'), p.bots, 1.2, (v) => Math.round(v)), 1.5)
      .to(chips[2], { opacity: 1, y: 0, duration: .35, ease: 'back.out(2)' }, 2.1)
      .add(() => count(meter.querySelector('[data-m="s"]'), p.score, 1.1, (v) => v.toFixed(1)), 2.1)
      .to(inner, { rotationY: 180, duration: 1.0, ease: 'power3.inOut' }, 3.6)
      .to(flip, { rotation: 2, scale: 1.04, duration: 1.0, ease: 'power3.inOut' }, 3.6)
      .to(chips, { opacity: 0, y: -10, duration: .3, stagger: .05 }, 3.6)
      .to(stamp, { opacity: .92, scale: 1, duration: .22, ease: 'power4.in' }, 4.75)
      .add(() => { if (window.SPS && scrollY < innerHeight * .6) SPS.kaching(.45); }, 4.95)
      .to(flip, { y: 6, duration: .07, yoyo: true, repeat: 1 }, 4.97)
      .add(() => { fire(.8); fire(.9); }, 4.95)
      .to(flip, { x: () => L.pileAt ? L.pileAt.x + L.pw / 2 - L.card.x : -L.W * .5, y: () => L.pileAt ? L.pileAt.y + L.ph * .3 - L.card.y : -L.H * .7, rotation: () => L.pileAt ? -8 : -24, scale: () => L.pileAt ? L.pw / flip.offsetWidth * .8 : .5, duration: .75, ease: 'power3.in' }, 7.1)
      .to(flip, { opacity: 0, duration: .12 }, 7.8)
      .add(() => { if (L.pileAt) gsap.fromTo(pile, { scaleY: .92, y: L.pileAt.y + 6 }, { scaleY: 1, y: L.pileAt.y, duration: .5, ease: 'elastic.out(1,.4)' }); }, 7.82);
    return tl;
  }

  // ambient slips between beats
  function ambient() { if (document.hidden) return; fire(1 + Math.random() * .4); }

  // entrance
  const h1lines = hero.querySelectorAll('h1 .l');
  if (reduce) {
    const p = POSTS[0];
    inner.innerHTML = `<div class="face post">${postHTML(p)}</div>` + cheque({ handle: p.h, amount: p.pay, coin: p.coin, epoch: 214, rank: p.rank, of: p.of, score: p.score });
    gsap.set(inner, { rotationY: 180 }); gsap.set(inner.querySelector('.stamp'), { opacity: .92 });
  } else {
    gsap.set(h1lines, { yPercent: 110 }); hero.querySelectorAll('h1 .l').forEach((l) => { l.style.overflow = 'hidden'; l.style.paddingBottom = '.04em'; });
    gsap.set(flip, { opacity: 0 });
    const tl = gsap.timeline({ paused: true });
    tl.from(mega, { x: '30vw', rotation: ROT + 18, duration: 1.3, ease: 'expo.out' }, 0)
      .to(h1lines, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .08 }, .1)
      .from('.hero .sub > *', { y: 24, opacity: 0, duration: .8, ease: 'expo.out', stagger: .06 }, .45)
      .add(() => { play(0); setInterval(ambient, 900); }, 1.0);
    // wait for the payroll preloader (wow.js) to lift
    if (window.__spReady) tl.play(); else addEventListener('sp:ready', () => tl.play(), { once: true });
    // parallax out of the hero
    gsap.to(mega, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } });
    gsap.to('.hero h1', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .5 } });
  }
  

  if (!reduce) document.querySelectorAll('.rest').forEach((r, i) => gsap.to(r, { y: -14 - i * 4, rotation: '+=' + (i % 2 ? 6 : -6), duration: 3 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 }));

  // go to the board page from the hero
  const hf = hero.querySelector('form'); if (hf) hf.addEventListener('submit', (e) => { e.preventDefault(); location.href = 'board.html?c=' + encodeURIComponent(UI.parseCoin(e.target.c.value)); });

  // ---------------- payroll ledger ----------------
  const led = document.getElementById('ledger');
  const chipsEl = document.querySelector('.coins');
  let current = 'TOAST';
  function showCoin(t) {
    current = UI.parseCoin(t); const c = SP.coin(current);
    ledger(led, c, { rows: 7, bots: 2 });
    const pp = document.getElementById('pp');
    if (pp) {
      pp.innerHTML = c.rows.slice(0, 3).map((p) => `<div class="pp-i"><span class="pp-pay"><b>+${usd(p.pay, 2)}</b> tonight · rank ${p.rank}</span>${UI.xpost(SP.topPost(c, p))}</div>`).join('');
      gsap.from(pp.children, { opacity: 0, y: 24, duration: .7, stagger: .08, ease: 'expo.out' });
    }
    chipsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === c.t));
    gsap.from(led.querySelectorAll('tbody tr'), { opacity: 0, x: -10, duration: .35, stagger: .03, ease: 'power2.out' });
    const pot = led.querySelector('[data-pot]'); count(pot, c.pot, 1.2, (v) => usd(v, 0));
  }
  // one caught bot post (made up): default avatar, copy-paste text, bought numbers
  const bp = document.getElementById('botpost');
  if (bp) bp.innerHTML = UI.xpost({ h: 'gemcall3r48213', name: 'GEM CALLS 💎', age: '41m', bot: true, tx: '🚨 $TOAST 🚨 next 100x gem 🚀🚀 dont miss this one ser 🔥🔥 LFG 💯 #solana #memecoin #100x', views: 31402, likes: 1206, reposts: 388, replies: 3, saves: 0 }) + '<span class="caught-flag">Filtered · copy-paste ×18</span>';
  chipsEl.innerHTML = SP.COINS.map((c) => `<button class="coinbtn" type="button" data-t="${c.t}" aria-pressed="false">${UI.coinMark(c)}$${c.t}</button>`).join('');
  chipsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showCoin(b.dataset.t); });
  document.querySelector('[data-go="ledger"]').addEventListener('submit', (e) => { e.preventDefault(); showCoin(e.target.querySelector('input').value); });
  showCoin('TOAST');

  // ---------------- my paycheck ----------------
  const big = document.getElementById('bigcheque'), stub = document.getElementById('stub');
  function showMe(h) {
    const me = SP.paycheck(h || 'mild_cashier'); if (!me) return;
    const top = me.lines.slice().sort((a, b) => b.pay - a.pay)[0];
    big.innerHTML = cheque({ handle: me.handle, amount: me.total, coin: me.lines.map((l) => l.coin.t).join(' + '), epoch: me.epoch, rank: top.rank, of: top.of, score: me.lines.reduce((s, l) => s + l.score, 0) });
    stub.innerHTML = `<div><small>Score</small><strong>${me.lines.reduce((s, l) => s + l.score, 0).toFixed(1)}</strong></div><div><small>Best rank</small><strong>#${top.rank}</strong></div><div><small>Coins</small><strong>${me.lines.length}</strong></div><div><small>Today</small><strong>${usd(me.total, 2)}</strong></div>`;
    stub.insertAdjacentHTML('afterend', '');
    const st = big.querySelector('.stamp');
    gsap.fromTo(big.firstElementChild, { rotation: -6, y: 30, opacity: 0 }, { rotation: 0, y: 0, opacity: 1, duration: .6, ease: 'back.out(1.4)' });
    gsap.fromTo(st, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: .92, duration: .22, ease: 'power4.in', delay: .55, onComplete: () => { if (window.SPS) SPS.kaching(.6); } });
    const more = document.getElementById('mylink'); if (more) more.href = 'paycheck.html?h=' + encodeURIComponent(me.handle);
  }
  stub.insertAdjacentHTML('afterend', `<p style="margin-top:22px"><a class="link" id="mylink" href="paycheck.html">Full pay stub and history ${ic('arrow-right')}</a></p>`);
  document.querySelector('[data-go="me"]').addEventListener('submit', (e) => { e.preventDefault(); showMe(e.target.querySelector('input').value); });
  showMe('mild_cashier');

  // split bar grows in as you scroll to it
  if (!reduce) {
    gsap.from('.splitbar > div', { flexGrow: 0.001, duration: 1.3, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.splitbar', start: 'top 80%', once: true } });
    gsap.from('.cta .stack', { yPercent: 30, rotation: 6, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
  }
})();

// step values come from the same simulated $TOAST payroll the ledger shows
(() => { const t = SP.coin('TOAST'); const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('sv-posts', t.rows.reduce((s, p) => s + p.posts, 0).toLocaleString('en-US'));
  set('sv-top', t.rows[0].score.toFixed(1)); set('sv-r3', SP.usd(t.rows[2].pay, 2)); })();
// short placeholder where the paste box is narrow
if (innerWidth < 500) document.querySelectorAll('.hero .paste input').forEach((i) => { i.placeholder = '$TOAST or a CA'; });
