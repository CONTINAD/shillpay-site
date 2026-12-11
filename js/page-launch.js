/* Launch flow (stub): nothing is created, nothing is signed. */
(function () {
  UI.header('launch');
  const $ = (id) => document.getElementById(id);
  function render() {
    const t = ($('lt').value || 'COIN').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'COIN';
    $('lt').value = t;
    const s = +$('ls').value; $('lso').textContent = s + '%';
    const pot = 2400 * s / 100;
    $('lpc').innerHTML = UI.cheque({ handle: 'your_first_poster', amount: pot * 0.042, coin: t, epoch: 1, rank: 4, of: 37, score: 58.3 });
    const nm = ($('ln').value || t).trim(), lg = SP.logo(t);
    $('lcoin').innerHTML = `<small class="lc-k">How it shows on pump.fun</small>
      <div class="lc-card"><img src="assets/img/${lg}.webp" alt=""><div class="lc-b">
        <div class="lc-n"><b>${UI.esc(nm)}</b> <span>$${UI.esc(t)}</span></div>
        <div class="lc-m">created by you · 2m ago · <em>payroll on</em></div>
        <div class="lc-c">market cap <b>$5.1K</b></div>
        <div class="lc-bar"><i style="width:7%"></i></div>
        <p>${UI.esc(nm)} pays ${s}% of its creator fees to the holders who post about it. Bots get nothing.</p>
      </div></div>
      <small class="lc-note">Preview mascot. You upload your own at launch.</small>`;
    $('lms').innerHTML = `<div style="flex:${s};background:var(--mint)">${s}% posters</div><div style="flex:${90 - s};background:var(--field)">${90 - s}% you</div><div style="flex:10;background:var(--ink);color:var(--paper)">10%</div>`;
  }
  ['lt', 'ls', 'ln'].forEach((id) => $(id).addEventListener('input', render));
  $('lgo').addEventListener('click', () => { $('lmsg').hidden = false; gsap.fromTo('#lmsg', { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: .3 }); });
  render();
})();
