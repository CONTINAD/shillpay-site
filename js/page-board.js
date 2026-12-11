/* Payroll board for one coin. Simulated. */
(function () {
  const { usd, short } = SP; UI.header('board');
  const q = new URLSearchParams(location.search);
  // market card: seeded candles ending at the coin's market cap (simulated), pump.fun-style CA
  function ccard(c) {
    const r = SP.rng('chart:' + c.t), N = 48;
    const start = c.mcap * (0.28 + r() * 0.22); let v = start; const k = [];
    for (let i = 0; i < N; i++) {
      const drift = Math.log(c.mcap / start) / N; const o = v;
      const cl = i === N - 1 ? c.mcap : o * Math.exp(drift + (r() - .5) * .16);
      const hi = Math.max(o, cl) * (1 + r() * .05), lo = Math.min(o, cl) * (1 - r() * .05);
      k.push({ o, c: cl, h: hi, l: lo }); v = cl;
    }
    const mx = Math.max(...k.map((x) => x.h)), mn = Math.min(...k.map((x) => x.l));
    const W = 320, H = 120, cw = W / N, y = (p) => (H - 4 - (p - mn) / (mx - mn) * (H - 8)).toFixed(1);
    const bars = k.map((x, i) => { const up = x.c >= x.o, cx = (i * cw + cw / 2).toFixed(1); const t = y(Math.max(x.o, x.c)), b = y(Math.min(x.o, x.c));
      return `<g class="${up ? 'u' : 'd'}"><line x1="${cx}" x2="${cx}" y1="${y(x.h)}" y2="${y(x.l)}"/><rect x="${(i * cw + 1).toFixed(1)}" y="${t}" width="${(cw - 2).toFixed(1)}" height="${Math.max(1, b - t).toFixed(1)}"/></g>`; }).join('');
    const ch = (k[N - 1].c / k[N - 25].c - 1) * 100;
    const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    const ca = Array.from({ length: 40 }, () => B58[Math.floor(r() * 58)]).join('') + 'pump';
    return `<div class="cc-top"><b>${UI.esc(c.name)}</b><span>$${UI.esc(c.t)}</span><em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%</em></div>
      <div class="cc-mc"><small>Market cap</small><strong>$${short(c.mcap)}</strong></div>
      <svg class="cc-k" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>
      <div class="cc-meta"><span>Holders <b>${c.holders.toLocaleString('en-US')}</b></span><span>Vol 24h <b>$${short(c.vol)}</b></span><span>Age <b>${UI.esc(String(c.age).replace(' days', 'd'))}</b></span></div>
      <div class="cc-ca"><span>CA</span><code>${ca.slice(0, 5)}…${ca.slice(-8)}</code><small>simulated</small></div>`;
  }
  function show(t) {
    const c = SP.coin(UI.parseCoin(t));
    document.title = `$${c.t} payroll · SHILLPAY`;
    document.getElementById('ct').textContent = '$' + c.t;
    const cm = document.getElementById('cm'); cm.style.setProperty('--tone', c.tone);
    cm.innerHTML = UI.esc(c.t.slice(0, 2)) + (c.img ? `<img src="assets/img/${c.img}.webp" alt="" onerror="this.remove()">` : '');
    document.getElementById('cc').innerHTML = ccard(c);
    document.getElementById('ck').innerHTML = `
      <div class="pot"><small>Pot today</small><strong data-pot>${usd(c.pot, 0)}</strong></div>
      <div><small>Pays out in</small><strong data-clock>--:--:--</strong></div>
      <div><small>On payroll</small><strong>${c.rows.length}</strong></div>
      <div><small>Filtered</small><strong style="color:var(--red)">${c.bots.length}</strong></div>
      <div><small>Split to posters</small><strong>${c.split}%</strong></div>`;
    document.getElementById('ledger').classList.add('full'); UI.ledger(document.getElementById('ledger'), c, { rows: c.rows.length, bots: c.bots.length, full: true });
    const r = SP.rng('ep:' + c.t); const eps = Array.from({ length: 7 }, (_, i) => ({ n: c.epoch - 1 - i, v: c.pot * (0.5 + r() * 0.9) }));
    const mx = Math.max(...eps.map((e) => e.v));
    document.getElementById('eps').innerHTML = eps.map((e) => `<div class="ep"><span>#${e.n}</span><i style="width:${(e.v / mx * 100).toFixed(0)}%"></i><strong>${usd(e.v, 0)}</strong></div>`).join('');
    UI.tickClocks();
    history.replaceState(null, '', '?c=' + c.t);
    gsap.from('#ledger tbody tr', { opacity: 0, x: -10, duration: .3, stagger: .015 });
  }
  document.getElementById('cf').addEventListener('submit', (e) => { e.preventDefault(); show(document.getElementById('cq').value); });
  show(q.get('c') || 'TOAST');
})();
