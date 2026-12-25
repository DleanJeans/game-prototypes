// Rig the Draw: the screen. All rules live in core.js.
(() => {
const C = Core, R = C.RIG, K = C.CARDS, { p2, money } = App;
const LONG = { '7th': 'Seventh', '6th': 'Sixth', '5th': 'Fifth', '4th': 'Fourth', '3rd': 'Third', '2nd': 'Second', '1st': 'First', Special: 'Special' };
const PV = { flip: C.flip, up: v => (v + 1) % 100, down: v => (v + 99) % 100, shadow: C.shadow, twin: v => Math.floor(v / 10) * 11 };
const HINT = { copy: 'Pick a result to copy onto the slot after it.', back: 'Pick a result to copy onto the slot before it.', trio: 'Pick a result to copy onto both neighbours.', extra: 'Pick a result to add an extra slot with the same number.', promote: 'Pick a result to copy onto the special prize.', wipe: 'Pick a number. Every copy of it gets scrambled, hidden ones too.' };
const x1 = v => '×' + v.toFixed(v < 1 ? 2 : 1), hitsTxt = h => `${h} hit${h === 1 ? '' : 's'}`;
const staked = s => s.bets.reduce((a, b) => a + b.amt, 0);
const room = s => Math.max(0, Math.floor(Math.min(s.cash, R.limit) - staked(s)));
const busy = (s, ui) => s.phase === 'result' && !!ui.hid && ui.step < ui.hid.length;
// Slots the player can see at this moment
const shown = (s, ui) => s.phase === 'day' ? s.seen : busy(s, ui) ? [...s.seen, ...ui.hid.slice(0, ui.step)] : s.tape.map((_, i) => i);
const hits = (s, up, n) => up.reduce((a, i) => a + (s.tape[i] === n ? (i === s.tape.length - 1 ? 4 : 1) : 0), 0);
const pay = (s, amt, h, odds) => Math.round(amt * odds * C.rigUnits(h) * (s.dbl ? 2 : 1));
const sofar = (s, ui) => { const up = shown(s, ui); return s.last.rows.reduce((a, b) => a + pay(s, b.amt, hits(s, up, b.n), s.last.o0), 0); };
// Why this card cannot go on slot i, or ''
function bar(s, id, i) {
  const last = s.tape.length - 1, v = s.tape[i];
  if (!s.seen.includes(i)) return 'That result is still hidden. Pick a face-up one.';
  if (id === 'copy' && i === last) return 'There is no slot after the special prize.';
  if ((id === 'back' || id === 'trio') && i < 1) return 'There is no slot before the first one.';
  if (id === 'promote' && i === last) return 'That already is the special prize.';
  if (PV[id] && PV[id](v) === v) return `${p2(v)} would stay the same.`;
  return '';
}
function forecast(s) {
  const st = staked(s), h = s.bets.reduce((a, b) => a + hits(s, s.seen, b.n), 0);
  const f = !st ? R.rest : !h ? (st >= R.baitMin ? R.bait : R.rest) : R.hitCut ** h * (s.dbl ? 0.5 : 1);
  return Math.max(0.3, Math.min(R.max, s.odds * f));
}
function tape(s, ui) {
  const up = shown(s, ui), last = s.tape.length - 1, day = s.phase === 'day', id = day && ui.sel != null ? s.hand[ui.sel] : null, bets = s.bets.map(b => b.n), fresh = busy(s, ui) ? ui.hid[ui.step - 1] : -1;
  const slot = i => {
    const v = s.tape[i], sp = i === last ? 'sp' : '';
    if (!up.includes(i)) return `<button class="s h ${sp}" tabindex="-1" data-a="slot" data-v="${i}" aria-label="Hidden"></button>`;
    const no = id && bar(s, id, i), pv = id && !no && PV[id] ? PV[id](v) : null;
    return `<button class="s ${sp} ${bets.includes(v) ? 'hit' : ''} ${id ? (no ? 'no' : 'ok') : ''} ${pv != null ? 'pv' : ''} ${i === fresh ? 'new' : ''}" id="s${i}" data-a="slot" data-v="${i}" ${day ? '' : 'disabled'} aria-label="${p2(v)}${pv != null ? `, becomes ${p2(pv)}` : id ? '' : day ? ', bet on it' : ''}">${p2(v)}${pv != null ? `<small>→ ${p2(pv)}</small>` : ''}</button>`;
  };
  const row = t => `<div class="tr"><span class="tl"><b>${LONG[t]}</b><i>${t}</i></span><div class="ss">${s.tier.map((x, i) => x === t ? slot(i) : '').join('')}</div></div>`;
  const T = C.TIERS.map(t => t[0]);
  return `<section class="paper rt sheet"><div class="hd"><h2>Tonight's results</h2><span class="mute">${day ? `${s.seen.length} of ${s.tape.length} leaked to you. The special counts as 4 hits.` : busy(s, ui) ? 'The draw is running.' : 'All results are in.'}</span></div><div class="tr3">${T.slice(5).map(row).join('')}</div>${T.slice(0, 5).reverse().map(row).join('')}</section>`;
}
function betPanel(s, ui) {
  if (s.phase === 'result') {
    const go = busy(s, ui), up = shown(s, ui), l = s.last;
    return `<section class="paper betp res"><h2>${go ? 'Your bets' : l.st ? (l.win + l.back > l.st ? `Up ${money(l.win + l.back - l.st)}` : l.win + l.back < l.st ? `Down ${money(l.st - l.win - l.back)}` : 'Broke even') : 'You sat out'}</h2>
${l.rows.map(b => { const h = hits(s, up, b.n); return `<div class="b"><div class="num">${p2(b.n)}</div><div><b class="d">${money(pay(s, b.amt, h, l.o0))}</b><br>${hitsTxt(h)} on a ${money(b.amt)} bet</div></div>`; }).join('')}
${go ? '' : `${l.back ? `<div class="fx">Sore loser: ${money(l.back)} of losing stakes came back.</div>` : ''}<div class="b"><div><p>${l.why}</p><p>Odds: <b>${x1(l.o0)}</b> before, <b>${x1(l.o1)}</b> now.</p></div></div>
${!s.over && s.day === 7 ? `<div class="fx">Week ${s.week} rent met. Your cash goes back to ${money(R.stake)}. Next rent: ${money(R.targets[s.week])}.</div>` : ''}`}</section>`;
  }
  const left = room(s);
  return `<section class="paper betp"><h2>Your bets</h2><p class="tot">${left ? `You can still stake <b>${money(left)}</b> tonight.` : `Nothing left to stake.`} <span class="mute">Limit ${money(R.limit)}.</span></p>
${s.dbl ? '<div class="fx">Big mouth: hits pay double tonight.</div>' : ''}${s.sore ? '<div class="fx">Sore loser: losing stakes come back tonight.</div>' : ''}
${s.bets.map(b => { const h = hits(s, s.seen, b.n), n = b.n; return `<div class="b"><div class="num">${p2(n)}</div><div><b class="d">${money(b.amt)}</b>${h ? `${hitsTxt(h)} showing, pays <b>${money(pay(s, b.amt, h, s.odds))}</b>` : 'no hits showing'}<div class="bb"><button class="chip" id="m${n}" data-a="less" data-v="${n}" aria-label="100 less on ${p2(n)}">−100</button><button class="chip" id="p${n}" data-a="more" data-v="${n}" ${left ? '' : 'disabled'} aria-label="100 more on ${p2(n)}">+100</button><button class="chip" id="a${n}" data-a="all" data-v="${n}" ${left ? '' : 'disabled'}>All in</button><button class="chip" id="r${n}" data-a="drop" data-v="${n}" aria-label="Remove the bet on ${p2(n)}">✕</button></div></div></div>`; }).join('')}
${s.bets.length < R.bets ? `<form data-a="type"><label for="numin">${s.bets.length ? 'Another number' : 'Click a result, or type any number from 00 to 99'}</label><input id="numin" name="v" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="00"><button class="chip" ${left ? '' : 'disabled'}>Bet</button></form>` : ''}</section>`;
}
function oddsPanel(s, ui) {
  const day = s.phase === 'day', go = busy(s, ui), now = go ? s.last.o0 : s.odds, pts = (go ? s.oh.slice(0, -1) : s.oh).slice(-6), fc = day ? forecast(s) : null;
  if (day) pts[pts.length - 1] = now; // Buy him tea moves tonight's odds
  const all = fc == null ? pts : [...pts, fc], flat = Math.max(...all) - Math.min(...all) < 0.1 ? 0.2 : 0, lo = Math.min(...all) - flat, hi = Math.max(...all) + flat, step = 150 / Math.max(1, all.length - 1);
  const P = all.map((v, i) => [12 + i * step, 72 - (v - lo) / (hi - lo) * 58].map(z => +z.toFixed(1))), k = pts.length - 1;
  return `<section class="paper odds"><p>The house pays you, per hit</p><div class="r"><b class="d x">${x1(now)}</b><svg viewBox="0 0 176 84" role="img" aria-label="Odds over recent nights"><path d="M4 81H172" stroke="#0003"/><polyline points="${P.slice(0, k + 1).join(' ')}" fill="none" stroke="#12594c" stroke-width="4" stroke-linejoin="round"/>${fc == null ? '' : `<path d="M${P[k]}L${P[k + 1]}" stroke="#d3281e" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/><circle cx="${P[k + 1][0]}" cy="${P[k + 1][1]}" r="6" fill="#d3281e"/>`}<circle cx="${P[k][0]}" cy="${P[k][1]}" r="7" fill="#12594c"/></svg></div>
${fc == null ? '' : `<p class="fc">${x1(fc)} after tonight, going by what you can see</p>`}<p>Each hit cuts the odds by a quarter.</p><p>Losing ${money(R.baitMin)} or more raises them by about a third.</p></section>`;
}
function dreamPanel(s, ui) {
  const h = s.hist[s.hist.length - 1], v = busy(s, ui) ? { ...s, phase: 'day', hist: s.hist.slice(0, -1), prev: h.prev } : s;
  return `<section class="paper dream"><h2>Dream: ${C.DREAMS[s.dream][0]}</h2>${App.notebook(v, { act: 'num', mark: s.bets.map(b => b.n), on: s.phase === 'day' })}</section>`;
}
// "Adds a Snitch" gets a little card explaining it on hover or focus
const tip = t => t.replace(/Adds a Snitch( to your deck)?/, m => `<span class="snw">${m}<span class="tip" role="tooltip">${Art.card('snitch')}<b>Snitch</b>A dead card. You can't play it, it just takes up a place in your hand.</span></span>`);
const face = id => `${Art.card(id)}<h3>${K[id].n}</h3><p>${tip(K[id].t)}</p>`;
const count = s => { const m = {}; s.deck.forEach(c => m[c] = (m[c] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const deckBtn = (s, ui) => `<button class="chip" id="deck" data-a="deck" aria-expanded="${!!ui.deck}">${ui.deck ? 'Hide deck' : `Your deck, ${s.deck.length} cards`}</button>`;
const deckList = (s, ui) => ui.deck ? `<div class="paper deck"><ul>${count(s).map(([c, n]) => `<li><b>${n}</b> ${K[c].n}</li>`).join('')}</ul></div>` : '';
function handPanel(s, ui) {
  const id = ui.sel != null ? s.hand[ui.sel] : null;
  const hint = id ? HINT[id] || 'Pick a glowing result. It shows what the number would become.' : s.day === 7 ? `Rent of ${money(R.targets[s.week - 1])} is due after tonight's draw.` : 'Play a card to change the results, or click a result to bet on it.';
  return `<section class="handp"><div class="bar"><span class="hint ${ui.msg ? 'bad' : ''}" id="hint">${ui.msg || hint}</span><button class="chip" id="ask" data-a="ask" ${s.fav < 2 ? 'disabled' : ''}>Leak four more, 2 favours</button><button class="chip" id="undo" data-a="undo" ${s.undo.length ? '' : 'disabled'}>Undo</button>${deckBtn(s, ui)}</div>${deckList(s, ui)}
<div class="cards">${s.hand.map((c, i) => `<div class="cw"><button class="card ${K[c].dead ? 'dead' : ''} ${ui.sel === i ? 'sel' : ''}" id="c${i}" data-a="card" data-v="${i}" ${K[c].dead ? 'disabled' : ''} aria-pressed="${ui.sel === i}">${face(c)}</button><button class="chip" id="w${i}" data-a="swap" data-v="${i}" ${s.fav < 1 ? 'disabled' : ''} aria-label="Swap ${K[c].n} for a new card, 1 favour">Swap, 1 favour</button></div>`).join('') || '<p>No cards left tonight.</p>'}</div></section>`;
}
const canDrop = (s, ui) => ui.take != null && s.fav + (ui.take === 'none' ? 1 : 0) >= 3 && s.deck.length + (ui.take === 'none' ? 0 : 1) > 6;
function resultPanel(s, ui) {
  if (busy(s, ui)) return `<section class="handp"><div class="paper win">${s.bets.length ? 'Won so far' : 'You sat out tonight'}<b class="d">${money(sofar(s, ui))}</b></div></section>`;
  if (s.over) return '';
  const ok = canDrop(s, ui);
  return `<section class="handp"><div class="bar"><h2 class="hint" style="font-size:24px;font-weight:400">Take one for your deck</h2>${deckBtn(s, ui)}</div>${deckList(s, ui)}
<div class="cards of">${s.offer.map((c, i) => `<button class="card ${ui.take === i ? 'sel' : ''}" id="o${i}" data-a="take" data-v="${i}" aria-pressed="${ui.take === i}">${face(c)}</button>`).join('')}<button class="card ${ui.take === 'none' ? 'sel' : ''}" id="onone" data-a="take" data-v="none" aria-pressed="${ui.take === 'none'}">${Art.card("up")}<h3>No card</h3><p>Gain 1 favour instead.</p></button></div>
<div class="paper drop"><b>Remove a card from your deck, 3 favours</b> <span class="mute">Optional. ${ui.take == null ? 'Choose above first.' : ok ? 'A thinner deck draws your best cards more often.' : s.deck.length < 6 ? 'Your deck is too small.' : 'Not enough favours, or the deck is too small.'}</span>${ok ? `<div class="bb">${count(s).map(([c, n]) => `<button class="chip ${ui.drop === c ? 'on' : ''}" id="x${c}" data-a="cut" data-v="${c}" aria-pressed="${ui.drop === c}">${K[c].n}${n > 1 ? ` (${n})` : ''}</button>`).join('')}</div>` : ''}</div></section>`;
}
function runBtn(s, ui) {
  if (s.phase === 'day') return `<div class="run"><button class="btn" id="go" data-a="draw">${s.bets.length ? 'Run the draw' : 'Sit out tonight'}${s.bets.length ? '' : '<small>Gain 2 favours</small>'}</button></div>`;
  if (busy(s, ui)) return `<div class="run"><button class="btn g" id="go" data-a="skip">Skip</button></div>`;
  if (s.over) return '';
  return `<div class="run"><button class="btn" id="go" data-a="next" ${ui.take == null ? 'disabled' : ''}>${ui.take == null ? 'Take a card or a favour first' : s.day === 7 ? `Start week ${s.week + 1}` : 'Next day'}</button></div>`;
}
const intoView = q => { const e = App.$(q); if (!e) return; const r = e.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.5) e.scrollIntoView({ block: 'start', behavior: App.calm() ? 'auto' : 'smooth' }); };
const tell = (ui, t) => { ui.msg = t; App.say(t); App.render(); };
function bet(s, ui, n) {
  if (s.phase !== 'day') return;
  const old = s.bets.find(b => b.n === n), left = room(s);
  if (!old && s.bets.length >= R.bets) return tell(ui, 'Three numbers is the most you can bet on.');
  if (!left) return tell(ui, 'You have nothing left to stake. Lower another bet first.');
  C.rigBet(s, n, (old ? old.amt : 0) + Math.min(100, left)); ui.msg = ''; App.say(`Bet on ${p2(n)}`); App.update();
}
function finish(s, ui) {
  App.stop(); ui.hid = null; App.render();
  App.say(s.over ? (s.over === 'win' ? 'You made it.' : 'The run is over.') : `You won ${money(s.last.win)}. ${s.last.why}`);
  if (innerWidth <= 1240) intoView(s.over ? '.rig .end' : '.rig .betp');
}
const acts = {
  card(s, ui, v) {
    v = +v; const id = s.hand[v]; if (s.phase !== 'day' || !id) return; ui.msg = '';
    if (ui.sel === v) { ui.sel = null; return App.render(); }
    if (K[id].aim) { ui.sel = v; App.render(); App.say(HINT[id] || 'Pick a result.'); return intoView('.rig .sheet'); }
    if (id === 'peek' && s.seen.filter(i => i < s.tape.length - 1).length >= s.tape.length - 1) return tell(ui, 'Everything but the special is already showing.');
    ui.sel = null; if (C.rigPlay(s, v)) App.say(`Played ${K[id].n}`); App.update();
  },
  slot(s, ui, v) {
    if (s.phase !== 'day') return; const i = +v;
    if (ui.sel == null) return s.seen.includes(i) ? bet(s, ui, s.tape[i]) : tell(ui, 'That result is hidden. Peek or ask for a leak to see more.');
    const id = s.hand[ui.sel], no = bar(s, id, i); if (no) return tell(ui, no);
    if (!C.rigPlay(s, ui.sel, i)) return tell(ui, 'That card cannot go there.');
    ui.sel = null; ui.msg = ''; App.say(`Played ${K[id].n}`); App.update();
  },
  num(s, ui, v) { bet(s, ui, +v); },
  type(s, ui, v) { if (v === undefined) return; // the shell also sends plain clicks inside the form
    v = String(v).trim(); if (!/^\d{1,2}$/.test(v)) return tell(ui, 'Type a number from 00 to 99.'); bet(s, ui, +v); },
  less(s, ui, v) { const b = s.bets.find(b => b.n === +v); if (b) { C.rigBet(s, b.n, b.amt - 100); ui.msg = ''; App.update(); } },
  more(s, ui, v) { bet(s, ui, +v); },
  all(s, ui, v) { C.rigBet(s, +v, R.limit); ui.msg = ''; App.update(); },
  drop(s, ui, v) { C.rigBet(s, +v, 0); ui.msg = ''; App.update(); },
  swap(s, ui, v) { ui.sel = null; ui.msg = ''; C.rigSwap(s, +v); App.update(); },
  ask(s, ui) { if (s.seen.filter(i => i < s.tape.length - 1).length >= s.tape.length - 1) return tell(ui, 'Everything but the special is already showing.'); ui.msg = ''; C.rigAsk(s); App.update(); },
  undo(s, ui) { ui.sel = null; ui.msg = ''; C.rigUndo(s); App.update(); },
  deck(s, ui) { ui.deck = !ui.deck; App.render(); },
  draw(s, ui) {
    if (s.phase !== 'day') return;
    const hid = s.tape.map((_, i) => i).filter(i => !s.seen.includes(i)), last = s.tape.length - 1;
    if (!C.rigDraw(s)) return;
    Object.assign(ui, { sel: null, msg: '', deck: false, take: null, drop: null, hid, step: 0 }); App.update();
    if (App.calm() || !hid.length) return finish(s, ui);
    intoView('.rig .sheet');
    App.play(i => { if (i > hid.length) { finish(s, ui); return false; } if (i === hid.length) { ui.hid = [...hid, -1]; ui.step = i; App.render(); return 700; } ui.step = i; App.render(); return hid[i] === last ? 1000 : 100; }, 100);
  },
  skip(s, ui) { finish(s, ui); },
  take(s, ui, v) { ui.take = v === 'none' ? v : +v; if (!canDrop(s, ui)) ui.drop = null; App.render(); },
  cut(s, ui, v) { ui.drop = ui.drop === v ? null : v; App.render(); },
  next(s, ui) {
    if (ui.take == null || busy(s, ui)) return;
    if (!C.rigNext(s, ui.take === 'none' ? null : ui.take, canDrop(s, ui) ? ui.drop : null)) return;
    Object.assign(ui, { take: null, drop: null, deck: false, sel: null, msg: '' }); App.update(); scrollTo(0, 0);
  },
};
App.add('rig', {
  name: 'Rig the Draw',
  blurb: 'Play cards to change tonight\'s results before anyone sees them, then bet on what you rigged.',
  help: [
    'Tonight\'s results already exist, and a few have leaked to you. Play cards to change them, then bet and run the draw.',
    'Each time your number shows up is a hit. Later hits pay more than the first, so stack copies of one number.',
    'Every hit makes the house cut your odds. Lose a bet of ₫100k or more on purpose and they go back up.',
    'Favours swap cards, buy leaks and thin your deck. Sitting out a night gives you two.',
    'Have the rent by the end of day 7. Cash then goes back to ₫500k, but your deck and odds carry over.',
    'Tonight\'s dream hints at a number. The Dream panel shows which way of reading it has been coming true.',
  ],
  fresh: C.rigNew,
  stats: (s, ui) => [['Cash this week', money(busy(s, ui) ? s.cash - s.last.win - s.last.back + sofar(s, ui) : s.cash)], ['Rent on day 7', money(R.targets[s.week - 1])], ['Favours', busy(s, ui) && !s.last.st ? s.fav - 2 : s.fav]],
  view: (s, ui) => {
    const go = busy(s, ui), need = R.targets[s.week - 1];
    const end = go ? '' : App.endCard(s, `Four weeks of rent paid, and nobody proved a thing. You finished with ${money(s.cash)}.`, s.cash < 1 ? `You ran out of cash on day ${s.day} of week ${s.week}.` : `Week ${s.week} rent was ${money(need)} and you had ${money(s.cash)}.`);
    return `${end}${tape(s, ui)}${betPanel(s, ui)}<div class="side">${oddsPanel(s, ui)}${dreamPanel(s, ui)}</div>${s.phase === 'day' ? handPanel(s, ui) : resultPanel(s, ui)}${runBtn(s, ui)}`;
  },
  acts,
});
})();
