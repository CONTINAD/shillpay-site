/* Payroll board for one coin. Simulated. */
(function () {
  const { usd, short } = SP; UI.header('board');
  const q = new URLSearchParams(location.search);
  function show(t) {
    const c = SP.coin(UI.parseCoin(t));
    document.title = `$${c.t} payroll · SHILLPAY`;
    document.getElementById('ct').textContent = '$' + c.t;
    const cm = document.getElementById('cm'); cm.style.setProperty('--tone', c.tone);
    cm.innerHTML = UI.esc(c.t.slice(0, 2)) + (c.img ? `<img src="assets/img/${c.img}.webp" alt="" onerror="this.remove()">` : '');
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
