/* My paycheck: score, rank, payout for a (made-up) handle. */
(function () {
  const { usd, short } = SP; UI.header('paycheck');
  const q = new URLSearchParams(location.search);
  function show(h) {
    const me = SP.paycheck(h || 'mild_cashier'); if (!me) return;
    const top = me.lines.slice().sort((a, b) => b.pay - a.pay)[0];
    const sc = me.lines.reduce((s, l) => s + l.score, 0);
    document.getElementById('bc').innerHTML = UI.cheque({ handle: me.handle, amount: me.total, coin: me.lines.map((l) => l.coin.t).join(' + '), epoch: me.epoch, rank: top.rank, of: top.of, score: sc });
    document.getElementById('pt').innerHTML = `Pay day,<br><em>@${UI.esc(me.handle)}.</em>`;
    document.getElementById('cl').textContent = usd(me.total, 2);
    document.getElementById('tr').textContent = Math.round(me.trust * 100) + ' / 100';
    document.getElementById('st').innerHTML = `<caption>Earnings statement · epoch ${me.epoch}</caption>
      <thead><tr><th>Coin</th><th class="hide-m">Posts</th><th class="hide-m">Real views</th><th class="hide-m">Real engagements</th><th class="hide-m">Trust</th><th>Score</th><th>Rank</th><th class="hide-m">Share</th><th>Pay</th></tr></thead>
      <tbody>${me.lines.map((l) => `<tr><td><a class="link" href="board.html?c=${l.coin.t}">$${l.coin.t}</a></td><td class="hide-m">${l.posts}</td><td class="hide-m">${short(l.views)}</td><td class="hide-m">${l.eng.toLocaleString('en-US')}</td><td class="hide-m">${l.trust.toFixed(2)}</td><td>${l.score.toFixed(1)}</td><td>${l.rank} / ${l.of}</td><td class="hide-m">${(l.share * 100).toFixed(2)}%</td><td>${usd(l.pay, 2)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>Total</td><td class="hide-m"></td><td class="hide-m"></td><td class="hide-m"></td><td class="hide-m"></td><td>${sc.toFixed(1)}</td><td></td><td class="hide-m"></td><td>${usd(me.total, 2)}</td></tr></tfoot>`;
    const mx = Math.max(...me.hist);
    document.getElementById('hi').innerHTML = me.hist.map((v) => `<i style="height:${(v / mx * 100).toFixed(0)}%" title="${usd(v, 2)}"></i>`).join('');
    history.replaceState(null, '', '?h=' + me.handle);
    const st = document.querySelector('#bc .stamp');
    gsap.fromTo('#bc .cheque', { rotation: -5, y: 30, opacity: 0 }, { rotation: 0, y: 0, opacity: 1, duration: .6, ease: 'back.out(1.4)' });
    gsap.fromTo(st, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: .92, duration: .22, ease: 'power4.in', delay: .55 });
    gsap.from('#hi i', { scaleY: 0, transformOrigin: '50% 100%', duration: .5, stagger: .03, ease: 'power3.out' });
  }
  document.getElementById('pf').addEventListener('submit', (e) => { e.preventDefault(); show(document.getElementById('pq').value); });
  const h = q.get('h'); if (h) document.getElementById('pq').value = h;
  show(h || 'mild_cashier');
})();
