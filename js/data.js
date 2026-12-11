/* SHILLPAY preview data. Everything here is simulated: made-up coins, made-up posters, no X API calls. */
(function () {
  const hash = (s) => { let h = 2166136261; for (const c of String(s).toLowerCase()) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let a = typeof seed === 'number' ? seed : hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  const COINS = [
    { t: 'TOAST', name: 'Toast', img: 'coin-toast', tone: 'var(--c-toast)', mcap: 2.84e6, vol: 1.92e6, holders: 6120, split: 60, age: '9 days' },
    { t: 'GOOSE', name: 'Goose Desk', img: 'coin-goose', tone: 'var(--c-goose)', mcap: 1.31e6, vol: 0.88e6, holders: 3480, split: 70, age: '4 days' },
    { t: 'BRICK', name: 'Brick', img: 'coin-brick', tone: 'var(--c-brick)', mcap: 5.6e6, vol: 3.1e6, holders: 11240, split: 50, age: '23 days' },
    { t: 'MOTH', name: 'Moth Lamp', img: 'coin-moth', tone: 'var(--c-moth)', mcap: 0.42e6, vol: 0.31e6, holders: 1290, split: 75, age: '2 days' },
    { t: 'SARDINE', name: 'Sardine Can', img: 'coin-sardine', tone: 'var(--c-sardine)', mcap: 0.97e6, vol: 0.54e6, holders: 2210, split: 60, age: '6 days' },
    { t: 'CONE', name: 'Cone Zone', img: 'coin-cone', tone: 'var(--c-cone)', mcap: 3.3e6, vol: 2.2e6, holders: 7810, split: 65, age: '15 days' },
  ];

  const A = ['tiny', 'quiet', 'night', 'loud', 'paper', 'soft', 'brick', 'moth', 'chart', 'late', 'sour', 'mild', 'pocket', 'lucky', 'dusty', 'blue', 'cold', 'slow', 'bent', 'humble', 'oat', 'velvet', 'thin', 'yard'];
  const B = ['frog', 'desk', 'goose', 'clerk', 'broker', 'caller', 'pigeon', 'poster', 'intern', 'baker', 'cashier', 'teller', 'trader', 'otter', 'tapir', 'heron', 'dealer', 'courier', 'printer', 'ledger', 'moose', 'clam', 'walrus', 'stamp'];
  const C = ['capital', '', 'hq', 'fm', '_', 'labs', 'sol', '', 'daily', 'wire', '', 'desk', 'xyz', ''];
  function handleFor(r) {
    const a = A[Math.floor(r() * A.length)], b = B[Math.floor(r() * B.length)], c = C[Math.floor(r() * C.length)], j = r() < .45 ? '_' : '', n = r() < .25 ? String(Math.floor(r() * 90 + 10)) : '';
    for (const h of [a + j + b + c + n, a + j + b + c, a + j + b + n, a + j + b, a + b]) { const t = h.replace(/_+$/, ''); if (t.length <= 15) return t; }
    return (a + b).slice(0, 15);
  }

  const FLAGS = [
    { k: 'ring', why: 'Engagement ring: 31 accounts like each other within 40s' },
    { k: 'bot', why: 'Account 6 days old, 0 replies ever, posts every 4 min' },
    { k: 'bought', why: 'Views up 40x with no new followers (bought impressions)' },
    { k: 'copy', why: 'Same text as 18 other posts, word for word' },
    { k: 'bot', why: 'Default avatar, 3 followers, 1,200 likes from one cluster' },
  ];

  // every coin gets a mascot logo: the six built-ins have their own, any other ticker gets one from the Flow pool
  const FALLBACK = 20;
  function logo(t) {
    t = String(t || '').replace(/^\$/, '').toUpperCase();
    const base = COINS.find((c) => c.t === t);
    if (base) return base.img;
    const KW = [['PICKLE', 0], ['POTATO', 1], ['SPUD', 1], ['CAT', 2], ['DUCK', 3], ['SHROOM', 4], ['HAMSTER', 5], ['PIZZA', 6], ['CACTUS', 7], ['PENGU', 8], ['BURNT', 18], ['HONK', 19], ['PAIN', 18]];
    const k = KW.find(([w]) => t.includes(w));
    return 'fallback/f' + (k ? k[1] : hash('logo:' + t) % FALLBACK);
  }
  function coin(t) {
    t = String(t || 'TOAST').replace(/^\$/, '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'TOAST';
    const base = COINS.find((c) => c.t === t);
    const r = rng('coin:' + t);
    const c = base ? { ...base } : { t, name: t.charAt(0) + t.slice(1).toLowerCase(), img: logo(t), tone: 'var(--ink)', mcap: 2e5 + r() * 4e6, vol: 1e5 + r() * 2e6, holders: Math.floor(400 + r() * 9000), split: [50, 60, 65, 70][Math.floor(r() * 4)], age: Math.floor(1 + r() * 30) + ' days', custom: true };
    // creator fee on pump.fun is tiered by market cap; use a flat illustrative 0.30% of volume for the preview
    c.feesToday = c.vol * 0.003;
    c.pot = c.feesToday * c.split / 100;
    c.epoch = 180 + Math.floor(r() * 90);
    // posters
    const n = 40 + Math.floor(r() * 24);
    const rows = [];
    for (let i = 0; i < n; i++) {
      const pr = rng('p:' + t + ':' + i);
      const posts = 1 + Math.floor(pr() * 7);
      const views = Math.floor(Math.pow(pr(), 2.2) * 180000 + 800);
      const eng = Math.floor(views * (0.01 + pr() * 0.05));
      const trust = 0.55 + pr() * 0.45;
      rows.push({ h: handleFor(pr), posts, views, eng, trust, hold: Math.floor(pr() * 40 + 1) });
    }
    const bots = [];
    for (let i = 0; i < 5 + Math.floor(r() * 5); i++) {
      const pr = rng('b:' + t + ':' + i); const f = FLAGS[(Math.floor(r() * 5) + i) % FLAGS.length];
      bots.push({ h: (handleFor(pr).slice(0, 10) + Math.floor(pr() * 9000 + 1000)), flag: f.k, why: f.why, views: Math.floor(pr() * 90000 + 4000) });
    }
    rows.forEach((p) => { p.score = score(p); });
    rows.sort((a, b) => b.score - a.score);
    const total = rows.reduce((s, p) => s + p.score, 0);
    rows.forEach((p, i) => { p.rank = i + 1; p.share = p.score / total; p.pay = c.pot * p.share; p.pfp = (hash("pfp:" + t) + i * 7) % 17; });
    c.rows = rows; c.bots = bots; c.total = total;
    c.botViews = bots.reduce((s, b) => s + b.views, 0);
    return c;
  }

  // ---- a poster's best post this epoch: CT copy, believable engagement, an attachment when the coin has art ----
  const LINES = [
    (c, p) => `ok I get it now. $${c.t} pays you out of creator fees for posting about it. got ${usd(p.pay, 2)} last night for a tweet I wrote in line at the post office`,
    (c) => `$${c.t} holders are getting paid to post and the chart is starting to act like it knows`,
    (c, p) => `day ${p.hold} of holding $${c.t}. payroll hit my wallet again. not selling, posting`,
    (c) => `the $${c.t} dev replied to my reply to his reply. ${c.holders.toLocaleString('en-US')} holders. most online coin alive`,
    (c) => `everyone in the $${c.t} chat is a marketer now and honestly I can't even be mad`,
    (c) => `bots got cut from the $${c.t} payroll and suddenly my posts are worth something`,
    (c) => `$${c.t} at $${short(c.mcap)} with ${short(c.holders)} holders who all post. do the math`,
    (c) => `not financial advice but $${c.t} literally pays me to say this`,
    (c) => `if you're not posting about $${c.t} you're leaving money on the table. there is a table. the money is on it`,
    (c) => `$${c.t} chart looks like stairs. boring. love it`,
    (c, p) => `rank ${p.rank} on the $${c.t} payroll today. my mom still thinks I work in marketing. I mean`,
    (c) => `watched $${c.t} go from ${Math.round(c.holders / 140)} holders to ${c.holders.toLocaleString('en-US')} and every one of them posts. this is what a cult with a payroll looks like`,
  ];
  const FLAVOR = {
    TOAST: 'buttered and paid',
    GOOSE: 'the goose is at his desk. the goose is stamping checks',
    BRICK: 'brick by brick. literally',
    MOTH: 'we are all moths and the payroll is the lamp',
    SARDINE: 'packed in tight and getting paid',
    CONE: 'cone zone stays open',
  };
  // distinct scenes per coin (near-duplicate variants dropped); the coin's own logo is a real-world attachment too
  const ART = { TOAST: ['toast-1', 'toast-3', 'toast-4'], GOOSE: ['goose-1', 'goose-3'], BRICK: ['brick-1', 'brick-3'], MOTH: ['moth-1', 'moth-3'], SARDINE: ['sardine-1', 'sardine-3'], CONE: ['cone-1', 'cone-3'] };
  function displayName(h) {
    const l = h.toLowerCase();
    for (const a of A) if (l.startsWith(a)) { const rest = l.slice(a.length).replace(/^_+/, ''); for (const b of B) if (rest.startsWith(b)) return a + ' ' + b; }
    return l.replace(/[_\d]+/g, ' ').trim() || h;
  }
  function topPost(c, p) {
    const r = rng('post:' + c.t + ':' + p.h);
    const views = Math.floor(p.views * (0.32 + r() * 0.3));
    const eng = Math.floor(p.eng * (0.3 + r() * 0.3));
    const likes = Math.floor(eng * (0.68 + r() * 0.08)), reposts = Math.floor(eng * (0.14 + r() * 0.05));
    const replies = Math.max(1, eng - likes - reposts), saves = Math.floor(likes * (0.04 + r() * 0.05));
    // neighbouring ranks never share a line or a picture
    const base = hash('lines:' + c.t);
    let tx = LINES[(base + p.rank * 5) % LINES.length](c, p);
    if (FLAVOR[c.t] && (base + p.rank) % 4 === 0) tx += '\n\n' + FLAVOR[c.t];
    const pics = ART[c.t] ? [...ART[c.t].map((a) => `assets/img/post/${a}.webp`), `assets/img/logo/${c.t.toLowerCase()}.webp`] : [];
    const slot = (base + p.rank) % (pics.length + 1);
    const img = pics.length && slot < pics.length ? pics[slot] : null;
    return { h: p.h, name: displayName(p.h), age: (2 + Math.floor(r() * 19)) + 'h', tx, img, views, likes, reposts, replies, saves, coin: c.t, pfp: p.pfp };
  }

  // score = sqrt(real engagements) x log10(real views) x trust x min(1.25, 1 + holdDays/160)
  function score(p) { return Math.sqrt(p.eng) * Math.log10(p.views) * p.trust * Math.min(1.25, 1 + p.hold / 160); }

  function paycheck(handle) {
    handle = String(handle || '').trim().replace(/^@/, '').replace(/^https?:\/\/(x|twitter)\.com\//i, '').split(/[/?#\s]/)[0].replace(/[^A-Za-z0-9_]/g, '').slice(0, 15);
    if (!handle) return null;
    const r = rng('me:' + handle.toLowerCase());
    const picks = [...COINS].sort(() => r() - .5).slice(0, 1 + Math.floor(r() * 3));
    const lines = picks.map((cn) => {
      const c = coin(cn.t);
      const posts = 1 + Math.floor(r() * 5), views = Math.floor(Math.pow(r(), 1.6) * 120000 + 2400);
      const p = { h: handle, posts, views, eng: Math.floor(views * (0.015 + r() * 0.04)), trust: 0.62 + r() * 0.36, hold: Math.floor(r() * 30 + 2) };
      p.score = score(p);
      const rank = 1 + c.rows.filter((x) => x.score > p.score).length;
      const share = p.score / (c.total + p.score);
      return { coin: c, ...p, rank, of: c.rows.length + 1, share, pay: c.pot * share };
    });
    const total = lines.reduce((s, l) => s + l.pay, 0);
    const hist = Array.from({ length: 14 }, (_, i) => total * (0.35 + r() * 0.9) * (0.6 + i / 26));
    hist[13] = total;
    return { handle, lines, total, hist, trust: lines.reduce((s, l) => s + l.trust, 0) / lines.length, epoch: lines[0].coin.epoch };
  }

  const usd = (v, d) => '$' + (d == null ? (v >= 100 ? v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
  const short = (v) => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1) + 'K' : String(Math.round(v));

  const ONES = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
  const TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  function words(n) {
    n = Math.floor(n);
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' HUNDRED' + (n % 100 ? ' ' + words(n % 100) : '');
    return words(Math.floor(n / 1000)) + ' THOUSAND' + (n % 1000 ? ' ' + words(n % 1000) : '');
  }
  const amountWords = (v) => words(v) + ' AND ' + String(Math.round((v % 1) * 100)).padStart(2, '0') + '/100';

  function epochLeft() {
    const now = new Date(); const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    const s = Math.max(0, Math.floor((end - now) / 1000));
    return { s, txt: [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map((x) => String(x).padStart(2, '0')).join(':') };
  }

  window.SP = { COINS, coin, paycheck, usd, short, amountWords, epochLeft, rng, hash, topPost, displayName, logo };
})();
