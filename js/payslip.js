/* Pay stub: click a poster in any ledger and the row grows into their payout breakdown (GSAP Flip). */
(function () {
  if (!window.Flip || !window.UI) return;
  gsap.registerPlugin(Flip);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { esc, av, ic, xpost } = UI; const { usd, short } = SP;
  const ROW = '.ledger .tbl tbody tr[data-h]';
  let open = null;

  document.addEventListener('click', (e) => { const tr = e.target.closest(ROW); if (tr && !open) show(tr); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { close(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && !open && e.target.matches && e.target.matches(ROW)) { e.preventDefault(); show(e.target); }
  });

  function show(tr) {
    const led = tr.closest('.ledger'); const c = SP.coin(led.dataset.coin || 'TOAST');
    const p = c.rows.find((r) => r.h === tr.dataset.h); if (!p) return;
    const sq = Math.sqrt(p.eng), lg = Math.log10(p.views), hb = Math.min(1.25, 1 + p.hold / 160);
    const scrim = document.createElement('div'); scrim.className = 'stub-scrim';
    const card = document.createElement('div'); card.className = 'stubx';
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', `Pay stub for @${p.h}`);
    card.innerHTML = `<div class="sx-in">
      <div class="sx-top"><span>SHILLPAY pay stub · $${esc(c.t)} · epoch ${c.epoch}</span><button class="sx-x" type="button" aria-label="Close">${ic('x')}</button></div>
      <div class="sx-body"><div class="sx-post"><small class="sx-k">Top post this epoch</small>${xpost(SP.topPost(c, p))}</div><div class="sx-calc">
      <div class="sx-who">${av(p.h, false, p.pfp)}<div><b>@${esc(p.h)}</b><small>Rank ${p.rank} of ${c.rows.length} · held $${esc(c.t)} for ${p.hold} days</small></div></div>
      <table class="sx-t"><tbody>
        <tr><td>Posts this epoch</td><td>${p.posts}</td><td></td></tr>
        <tr><td>Real views</td><td>${short(p.views)}</td><td class="f">log₁₀ = ${lg.toFixed(2)}</td></tr>
        <tr><td>Real replies, reposts, likes</td><td>${p.eng.toLocaleString('en-US')}</td><td class="f">√ = ${sq.toFixed(1)}</td></tr>
        <tr><td>Account trust</td><td>${p.trust.toFixed(2)}</td><td class="f">× ${p.trust.toFixed(2)}</td></tr>
        <tr><td>Hold bonus</td><td>${p.hold} days</td><td class="f">× ${hb.toFixed(2)}</td></tr>
        <tr class="sum"><td>Score</td><td colspan="2">${sq.toFixed(1)} × ${lg.toFixed(2)} × ${p.trust.toFixed(2)} × ${hb.toFixed(2)} = <b>${p.score.toFixed(1)}</b></td></tr>
        <tr><td>Share of the pot</td><td colspan="2">${(p.share * 100).toFixed(2)}% of ${usd(c.pot, 0)} <span class="f">(cap 15%)</span></td></tr>
      </tbody></table>
      <div class="sx-net"><div><small>Net pay tonight</small><strong data-net>$0.00</strong></div><b class="sx-stamp">Paid</b></div></div></div>
      <p class="sx-note">${ic('info')} Simulated poster and numbers. Payouts aren’t live in the preview.</p>
    </div>`;
    const inner = card.querySelector('.sx-in');
    tr.dataset.flipId = 'stub';
    const state = Flip.getState(tr);
    card.dataset.flipId = 'stub';
    document.body.append(scrim, card);
    if (window.__lenis) __lenis.stop();
    open = { card, scrim, tr };
    gsap.set(inner.children, { opacity: 0, y: 14 });
    gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' });
    const net = card.querySelector('[data-net]'), stamp = card.querySelector('.sx-stamp');
    gsap.set(stamp, { opacity: 0 });
    Flip.from(state, { targets: card, duration: reduce ? .01 : .9, ease: 'expo.inOut', absolute: true });
    const tl = gsap.timeline({ delay: reduce ? 0 : .55 });
    tl.to(inner.children, { opacity: 1, y: 0, duration: .5, ease: 'expo.out', stagger: .06 })
      .add(() => { const o = { v: 0 }; gsap.to(o, { v: p.pay, duration: .9, ease: 'expo.out', onUpdate: () => { net.textContent = usd(o.v, 2); } }); }, .2)
      .fromTo(stamp, { opacity: 0, scale: 2.3, rotation: -20 }, { opacity: .95, scale: 1, rotation: -12, duration: .22, ease: 'power4.in' }, 1.0)
      .add(() => { if (window.SPS) SPS.kaching(.7); }, 1.2);
    card.querySelector('.sx-x').addEventListener('click', close);
    scrim.addEventListener('click', close);
    card.querySelector('.sx-x').focus({ preventScroll: true });
  }

  function close() {
    if (!open || open.closing) return; open.closing = true;
    const { card, scrim, tr } = open;
    gsap.to(card.querySelector('.sx-in'), { opacity: 0, duration: .18 });
    gsap.to(scrim, { opacity: 0, duration: .5, delay: .2 });
    Flip.fit(card, tr, { duration: reduce ? .01 : .7, ease: 'expo.inOut', delay: .12, onComplete: () => {
      card.remove(); scrim.remove(); delete tr.dataset.flipId; open = null;
      if (window.__lenis) __lenis.start(); tr.focus({ preventScroll: true });
    } });
  }
})();
