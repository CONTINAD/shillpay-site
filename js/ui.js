/* Shared UI: icons, header, guilloche paper, cheque + ledger builders. */
(function () {
  const { usd, short, amountWords, epochLeft } = SP;
  const ic = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // security-paper guilloche, drawn once as an SVG data URI
  (function guilloche() {
    const W = 880, H = 500; let p = '';
    for (let k = 0; k < 22; k++) {
      let d = ''; const amp = 10 + (k % 5) * 3, f = 0.018 + (k % 3) * 0.004, ph = k * 0.55, y0 = 20 + k * 21.5;
      for (let x = 0; x <= W; x += 8) { const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * .25; d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); }
      p += `<path d="${d}"/>`;
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><g fill='none' stroke='%233F7A5F' stroke-opacity='.16' stroke-width='1.1'>${p.replace(/"/g, "'")}</g></svg>`;
    document.documentElement.style.setProperty('--guilloche', `url("data:image/svg+xml,${svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`);
  })();

  const SIG = '<svg viewBox="0 0 200 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 30c10-22 18-24 16-8s8 4 14-8 6 18 14 12 10-20 18-14-4 16 6 14 12-10 20-8 6 10 16 6 14-6 22-4 20 2 30 0"/></svg>';

  const KNOWN = ['TOAST', 'GOOSE', 'BRICK', 'MOTH', 'SARDINE', 'CONE'];
  const badges = (coins) => String(coins).split(/\s*\+\s*/).filter((c) => KNOWN.includes(c)).map((c) => `<img class="cb" src="assets/img/coin-${c.toLowerCase()}.webp" alt="">`).join('');
  function cheque(o) {
    // o: {handle, amount, coin, epoch, rank, of, score, no}
    const amt = usd(o.amount, 2).replace('$', '');
    const no = String(o.no || o.epoch * 7 + 31).padStart(6, '0');
    const d = new Date(); const date = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' }).toUpperCase().replace(',', '');
    const w = amountWords(o.amount).toLowerCase().replace(/^\w/, (m) => m.toUpperCase());
    return `<div class="face cheque">
      <div class="row"><div class="co">SHILL<i>PAY</i> PAYROLL</div><div class="no">No. ${no}</div></div>
      <div class="row cq-r2"><div class="lab">${badges(o.coin)}$${esc(o.coin)} creator-fee pot</div><div class="cq-date"><span>Date</span>${date}</div></div>
      <div class="lab" style="margin-top:auto">Pay to the order of</div>
      <div class="to" style="margin-top:.15em"><div class="h">@${esc(o.handle)}</div><div class="amt"><span>$</span>**${amt}</div></div>
      <div class="cq-wd"><span>${w}</span><i></i><b>DOLLARS</b></div>
      <div class="ft"><div class="memo">Memo: epoch ${o.epoch} · rank ${o.rank} of ${o.of} · score ${o.score.toFixed(1)}</div><div class="sig">${SIG}Authorized by the pot</div></div>
      <div class="micr"><span>⑆${String(o.epoch).padStart(4, '0')}⑆</span><span>${no}⑈</span><span>${String(Math.round(o.amount * 100)).padStart(7, '0')}</span><em>Preview · not negotiable</em></div>
      <div class="stamp">PAID</div>
    </div>`;
  }

  const AV_TONES = ['var(--ink)', 'var(--av-1)', 'var(--av-2)', 'var(--c-moth)', 'var(--mint-ink)', 'var(--c-toast)', 'var(--c-cone)'];
  const PFP = 17;
  // real-looking PFPs for posters; bots keep the grey default avatar they really have
  const av = (h, bot = false, pfp = null) => bot
    ? `<span class="av av-def" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4.2"/><path d="M3.5 22c1.4-4.6 4.6-7 8.5-7s7.1 2.4 8.5 7z"/></svg></span>`
    : `<span class="av" style="background:${AV_TONES[SP.hash(h) % AV_TONES.length]}"><img src="assets/img/pfp/p${pfp ?? SP.hash(h + 'pfp') % PFP}.webp" alt="" loading="lazy" decoding="async"></span>`;
  // a real-looking X post card (made-up poster, Flow-made PFP and attachment, never a real account)
  const xn = (v) => v >= 1000 ? SP.short(v) : String(v);
  function xpost(o, { compact = false } = {}) {
    const tx = esc(o.tx).replace(/\$[A-Z]{2,10}\b/g, (m) => `<span class="ct">${m}</span>`).replace(/\n/g, '<br>');
    return `<article class="xp${compact ? ' xp-c' : ''}">
      <div class="xp-h">${av(o.h, !!o.bot, o.pfp ?? null)}<div class="xp-id"><b>${esc(o.name)}</b><span>@${esc(o.h)} · ${esc(o.age)}</span></div><span class="xp-more">${ic('ellipsis')}</span></div>
      <p class="xp-tx">${tx}</p>
      ${o.img ? `<figure class="xp-m"><img src="${o.img}" alt="" loading="lazy" decoding="async"></figure>` : ''}
      <div class="xp-st"><span>${ic('message-circle')}${xn(o.replies)}</span><span>${ic('repeat-2')}${xn(o.reposts)}</span><span class="lv">${ic('heart')}${xn(o.likes)}</span><span>${ic('bar-chart-2')}${xn(o.views)}</span><span>${ic('bookmark')}${xn(o.saves)}</span></div>
    </article>`;
  }

  const coinMark = (c, cls = 'cm') => c.img ? `<span class="${cls}" style="--tone:${c.tone}">${esc(c.t.slice(0, 2))}<img src="assets/img/${c.img}.webp" alt="" onerror="this.remove()"></span>` : `<span class="${cls}" style="--tone:${c.tone}">${esc(c.t.slice(0, 2))}</span>`;

  function ledger(el, c, { rows = 8, bots = 2, me = null, full = false } = {}) {
    const max = c.rows[0].score;
    const list = c.rows.slice(0, rows);
    const left = epochLeft();
    el.dataset.coin = c.t;
    el.innerHTML = `
      <div class="lh">
        ${coinMark(c)}
        <div><h3>$${esc(c.t)}</h3><div class="meta">${c.name} · ${c.holders.toLocaleString('en-US')} holders · ${c.split}% of creator fees to posters</div></div>
        <div class="kpi pot"><small>Pot today</small><strong data-pot>${usd(c.pot, 0)}</strong></div>
        <div class="kpi"><small>Pays out in</small><strong data-clock>${left.txt}</strong></div>
      </div>
      <table class="tbl">
        <thead><tr><th>#</th><th>Poster</th><th class="num hide-m">Posts</th><th class="num hide-m">Real views</th><th class="hide-m">Score</th><th>Today</th></tr></thead>
        <tbody>
          ${list.map((p) => `<tr data-h="${esc(p.h)}" tabindex="0" title="Open @${esc(p.h)}’s pay stub"${me && p.h === me ? ' class="me"' : ''}><td class="rk">${p.rank}</td><td><span class="hnd">${av(p.h, false, p.pfp)}@${esc(p.h)}</span></td><td class="num hide-m">${p.posts}</td><td class="num hide-m">${short(p.views)}</td><td class="hide-m"><span class="bar"><i style="width:${(p.score / max * 100).toFixed(1)}%"></i></span>${p.score.toFixed(1)}</td><td><span class="pay">${usd(p.pay, 2)}</span></td></tr>`).join('')}
          ${c.bots.slice(0, bots).map((b) => `<tr class="bot"><td class="rk">–</td><td><span class="hnd">${av(b.h, true)}<span><span class="hn">@${esc(b.h)}</span><small class="why-m">${esc(b.why)}</small></span></span></td><td class="why hide-m" colspan="${full ? 3 : 3}">${ic('ban')} ${esc(b.why)}</td><td><span class="pay">$0.00</span></td></tr>`).join('')}
        </tbody>
      </table>
      <div class="lf"><span>${c.rows.length} posters on payroll · <span style="color:var(--red)">${c.bots.length} accounts filtered</span> (${short(c.botViews)} fake views) · <span class="hint">Tap a poster for their pay stub</span></span>${full ? '' : `<a class="link" href="board.html?c=${encodeURIComponent(c.t)}">Open the full board ${ic('arrow-right')}</a>`}</div>`;
  }

  function tickClocks() {
    const t = epochLeft().txt;
    document.querySelectorAll('[data-clock]').forEach((e) => { e.textContent = t; });
  }
  setInterval(tickClocks, 1000);

  function header(active) {
    const top = document.querySelector('.top');
    if (!top) return;
    const on = () => top.classList.toggle('stuck', scrollY > 40);
    addEventListener('scroll', on, { passive: true }); on();
    if (active) top.querySelector(`[data-nav="${active}"]`)?.setAttribute('aria-current', 'page');
  }

  // coin input: accepts $TICKER, ticker, or a pump.fun URL/CA (CA maps to a made-up coin in the preview)
  function parseCoin(v) {
    v = String(v || '').trim();
    if (!v) return 'TOAST';
    const m = v.match(/pump\.fun\/(?:coin\/)?([A-Za-z0-9]{30,})/); if (m) v = m[1];
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v)) { return SP.COINS[SP.hash(v) % SP.COINS.length].t; }
    return v.replace(/^\$/, '');
  }

  function lenis() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.Lenis) return null;
    const l = new Lenis({ lerp: 0.1 }); window.__lenis = l;
    if (window.ScrollTrigger) { l.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); l.scrollTo(t, { offset: -70 }); } }));
    return l;
  }

  window.UI = { ic, esc, cheque, ledger, av, xpost, coinMark, header, parseCoin, lenis, tickClocks };
})();
