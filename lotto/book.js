// The Bookie: stall, ledger grid, draw reveal. Rules live in core.js.
(() => {
const C = Core, { FOLK, PERKS, BOOK } = C, m = App.money, p2 = App.p2;
const short = v => v >= 1000 ? (v / 1000).toFixed(v < 9950 ? 1 : 0).replace('.0', '') + 'm' : v + 'k';
const cur = s => s.phase === 'day' ? s.queue[s.at] : null;
const keyOf = (s, i) => { const c = s.queue[i]; return !c ? null : c.who >= 0 ? FOLK[c.who].n : c.who === -2 ? 'stranger' : 'n' + i % 3; };
const nameOf = c => c.who >= 0 ? FOLK[c.who].n : c.who === -2 ? 'A stranger' : 'A neighbour';
const low = t => t.replace(/^A /, 'a ');
const free = s => C.has(s, 'tea') ? Math.max(0, 2 - s.refused) : 0;
const comm = (s, c) => Math.max(1, Math.round(c.amt * (C.has(s, 'phone') ? 0.12 : 0.05)));
const times = n => ['', 'once', 'twice', 'three times'][n] || n + ' times';
const revealing = ui => ui.rev !== undefined;
const startCash = s => s.cash + s.last.paid + (s.last.rent || 0);
// What the first k results have cost so far
const winsAt = (s, i) => s.last.rows.filter(b => b.n === s.tape[i] && (b.kind === 'lo' || i === 26)).map(b => ({ ...b, p: b.amt * (b.kind === 'lo' ? BOOK.lo : C.dePay(s)) }));
const costAt = (s, i) => winsAt(s, i).reduce((a, b) => a + b.p, 0);
const paidBy = (s, k) => { let t = 0; for (let i = 0; i < k; i++) t += costAt(s, i); return t; };
const bigFirst = s => [...new Set(s.led.map(b => b.n))].map(n => { const o = C.owed(s, n); return { n, ...o, all: o.lo + o.de }; }).sort((a, b) => b.all - a.all);
const callout = (s, i) => { const w = winsAt(s, i), pre = i === 26 ? `Special prize: ${p2(s.tape[i])}.` : `${p2(s.tape[i])} falls.`; return w.length ? `${pre} You pay ${m(costAt(s, i))}.` : `${pre} Nothing on it.`; };

function takeLine(s, c) {
  const o = C.owed(s, c.n), lo = o.lo + (c.kind === 'lo' ? c.amt * BOOK.lo : 0), de = o.de + (c.kind === 'de' ? c.amt * C.dePay(s) : 0), cash = s.cash + c.amt;
  let t, bad = false;
  if (c.kind === 'lo' && s.leak.includes(c.n)) { bad = true; t = `Your friend says ${p2(c.n)} falls tonight. Take this bet and you pay at least <b>${m(lo)}</b>.`; }
  else if (c.kind === 'lo') {
    const h = Math.floor(cash / lo) + 1; bad = h <= 1;
    t = `Take this bet and one hit on ${p2(c.n)} costs you <b>${m(lo)}</b>.` + (h <= 1 ? ' <b>That would clean you out.</b>' : h <= 3 ? ` ${['', '', 'Two', 'Three'][h]} hits would clean you out.` : '');
    if (de) { t += ` As the special prize it costs <b>${m(lo + de)}</b>.`; bad = bad || lo + de > cash; }
  } else { bad = lo + de > cash; t = `Take this bet and you pay <b>${m(lo + de)}</b> if ${p2(c.n)} is the special prize. ${bad ? '<b>That would clean you out.</b>' : 'Any other special and you keep the stake.'}`; }
  return { t, bad };
}
function cellLine(s, n, ui) {
  const o = C.owed(s, n), N = p2(n);
  if (s.phase === 'result' && !revealing(ui)) {
    const h = s.tape.filter(v => v === n).length, pay = s.last.rows.filter(b => b.n === n).reduce((a, b) => a + b.pay, 0);
    return `${N} ${h ? 'fell ' + times(h) + (s.tape[26] === n ? ', once as the special' : '') : 'did not fall'}. ` + (o.st ? `You held ${m(o.st)} in bets on it and paid out <b>${m(pay)}</b>.` : 'You had no bets on it.');
  }
  if (!o.st) return `No bets on ${N}. It can fall all it likes.`;
  return `You hold ${m(o.st)} in bets on ${N}. ` + (o.lo ? `Each hit costs <b>${m(o.lo)}</b>. ` : '') + (o.de ? `As the special prize it costs <b>${m(o.lo + o.de)}</b>.` : 'No special prize bets on it.');
}
const coverBtn = (s, n, id) => { const c = C.coverCost(s, n); return `<button class="chip cov" id="${id}" data-a="cover" data-v="${n}" ${c > s.cash ? 'disabled' : ''} aria-label="Cover ${p2(n)} for ${m(c)}">Cover for ${m(c)}</button>`; };

function grid(s, ui) {
  const c = cur(s), res = s.phase === 'result', k = revealing(ui) ? ui.rev : 27, fell = res ? s.tape.slice(0, k) : [];
  const sel = ui.sel ?? c?.n, cash = Math.max(1, res ? startCash(s) : s.cash), costly = new Set(fell.filter((v, i) => costAt(s, i)));
  let line, bad = false;
  if (c && sel === c.n) ({ t: line, bad } = takeLine(s, c));
  else if (sel != null) line = cellLine(s, sel, ui);
  else line = res ? (revealing(ui) ? 'Red means you are paying somebody.' : 'Tap a number to see how it did.') : s.led.length ? 'Tap a number with bets on it to see the risk or cover it.' : 'You hold no bets tonight.';
  const cells = Array.from({ length: 100 }, (_, n) => {
    const o = C.owed(s, n), all = o.lo + o.de, r = Math.min(1, all / cash), a = all ? Math.round(18 + 82 * r) : 0;
    const cls = [all ? 'has' : '', a > 62 ? 'hot' : '', o.de ? 'de' : '', c?.n === n ? 'cur' : '', ui.sel === n ? 'sel' : '', !res && s.leak.includes(n) ? 'leaked' : '', costly.has(n) ? 'pay' : fell.includes(n) ? 'fell' : ''].join(' ');
    return `<button id="c-${n}" class="${cls}" ${all ? `style="--a:${a}%"` : ''} data-a="num" data-v="${n}" aria-label="${p2(n)}${!res && s.leak.includes(n) ? ', falls tonight' : ''}${all ? `, up to ${m(all)} owed` : ''}"><b>${p2(n)}</b>${all ? `<i>${short(all)}</i>` : ''}</button>`;
  }).join('');
  return `<section class="paper gt owe"><div class="hd"><h2>${res && !revealing(ui) ? "What fell tonight" : "What you owe if a number falls"}</h2>${s.led.some(b => b.kind === 'de') ? '<span class="key">Special prize bet included</span>' : ''}</div><div class="cells">${cells}</div>
<div class="line ${bad ? 'bad' : ''}">${sel != null ? `<b class="d tag">${p2(sel)}</b>` : ''}<p>${line}</p>${s.phase === 'close' && sel != null && C.owed(s, sel).st ? coverBtn(s, sel, 'cov-sel') : ''}</div></section>`;
}

function day(s) {
  const c = cur(s), reg = c.who >= 0, N = p2(c.n), look = C.has(s, 'lookout'), f = free(s), fine = 250 * s.week;
  const wait = [1, 2].map(i => s.queue[s.at + i]).filter(Boolean).map(x => low(nameOf(x)));
  const ref = c.who === -2 ? 'No hard feelings' : !reg ? 'No hard feelings' : f ? `Iced tea: ${f} free today` : s.trust[c.who] <= 1 ? 'Last heart, gone for good' : 'Loses a heart';
  return `<div class="scene"><div class="art">${Art.stall([keyOf(s, s.at), keyOf(s, s.at + 1), keyOf(s, s.at + 2)])}
${s.rumour != null ? `<p class="rum">Rumour in the alley: everyone is on <b>${p2(s.rumour)}</b></p>` : ''}
<div class="say"><div class="who"><b>${nameOf(c)}</b>${reg ? `<span class="hearts" role="img" aria-label="${s.trust[c.who]} of 5 hearts">${[0, 1, 2, 3, 4].map(i => `<svg class="${i < s.trust[c.who] ? 'on' : ''}" viewBox="0 0 20 18"><path d="M10 17L2 9a4.600 4.600 0 0 1 8-5 4.600 4.600 0 0 1 8 5z"/></svg>`).join('')}</span>` : ''}</div><p>${c.q}</p>${c.who === -2 ? `<p class="shoes">${c.shoes ? 'Very shiny shoes' : 'Dusty sandals'}</p>` : ''}</div></div>
<div class="counter"><div class="mid"><div class="slip"><small>Bet slip</small><strong class="d">${N}</strong><b>${c.kind === 'lo' ? 'Lô' : 'Đề, special prize'}, ${m(c.amt)}</b><small>${c.kind === 'lo' ? `Each hit pays ${m(c.amt * BOOK.lo)}` : `Pays ${m(c.amt * C.dePay(s))} if it is the special`}</small></div>
<div class="talk">${s.leak.length ? `<p class="tip">Lottery office says these fall tonight: <span>${[...new Set(s.leak)].map(n => `<b class="${n === c.n ? 'on' : ''}">${p2(n)}</b>`).join('')}</span></p>` : ''}${s.log ? `<p class="log ${/^Police/.test(s.log) ? 'red' : ''}">${s.log}</p>` : ''}${c.who === -2 ? `<p>${look ? (c.cop ? '<b>Your lookout whistles: police.</b> ' : '<b>Your lookout waves: not police.</b> ') : ''}${!look || c.cop ? `Take or pass a police bet and you are fined <b>${m(fine)}</b>.` : ''}</p>` : ''}<p>${wait.length ? 'Waiting: ' + wait.join(', then ') : 'Nobody else is waiting. You close after this one.'}</p></div></div>
<div class="acts"><button class="btn g" id="a-take" data-a="act" data-v="take"><kbd>1</kbd>Take it<small>Keep ${m(c.amt)}, carry the risk</small></button><button class="btn w" id="a-pass" data-a="act" data-v="pass"><kbd>2</kbd>Pass it up<small>Earn ${m(comm(s, c))}, no payout risk</small></button><button class="btn" id="a-refuse" data-a="act" data-v="refuse"><kbd>3</kbd>Refuse<small>${ref}</small></button></div></div></div>`;
}

const bg = () => `<div class="bg">${Art.stall([]).replace('<svg ', '<svg preserveAspectRatio="xMinYMax slice" ')}</div>`;
function close(s, ui) {
  const took = s.led.reduce((a, b) => a + b.amt, 0), top = bigFirst(s), leak = [...new Set(s.leak)], worst = top[0];
  return `<div class="scene back">${bg()}<section class="paper rt"><h2>The stall is closed</h2>${s.log || ui.note ? `<p class="log">${ui.note || s.log}</p>` : ''}
<p>You are holding <b>${m(took)}</b> in stakes on ${top.length} number${top.length === 1 ? '' : 's'}. It is already in the tin.</p>
${leak.length ? `<div class="leak"><p>Your friend at the lottery office says these will fall:</p><div>${leak.map(n => { const o = C.owed(s, n); return `<button class="chip ${o.lo ? 'hit' : ''}" id="lk-${n}" data-a="num" data-v="${n}">${p2(n)}${o.lo ? ', costs ' + m(o.lo) : ''}</button>`; }).join('')}</div></div>` : ''}
${top.length ? `<h3>Your biggest risks</h3><p class="mute">Cover a number and the big bookie takes over every bet on it.</p><ul class="risks">${top.slice(0, 4).map(o => `<li><b class="d tag">${p2(o.n)}</b><span>${o.lo ? `${m(o.lo)} a hit` : ''}${o.lo && o.de ? '<br>' : ''}${o.de ? `${m(o.lo + o.de)} as special` : ''}</span>${coverBtn(s, o.n, 'cov-' + o.n)}</li>`).join('')}</ul>` : ''}
<button class="btn go" id="draw" data-a="draw">Run the draw<small>27 results, the special prize last</small></button></section></div>`;
}
const ball = (s, i, on) => { const c = on && costAt(s, i); return `<span id="b-${i}" class="ball ${i === 26 ? 'sp' : ''} ${on ? 'on' : ''} ${c ? 'pay' : ''}">${on ? p2(s.tape[i]) : ''}</span>`; };
function result(s, ui) {
  const rv = revealing(ui), k = rv ? ui.rev : 27, L = s.last, balls = `<div class="balls">${s.tape.map((_, i) => ball(s, i, i < k)).join('')}</div>`;
  if (rv) return `<div class="scene back">${bg()}<section class="paper rt"><h2>The draw</h2>${balls}<p class="call" id="call">${k ? callout(s, k - 1) : 'The drum is turning.'}</p>
<div class="sum"><div><small>Cash in the tin</small><b id="run">${m(startCash(s) - paidBy(s, k))}</b></div><div><small>Paid to winners</small><b id="paid">${m(paidBy(s, k))}</b></div></div><button class="btn go g" id="skip" data-a="skip">Skip to the result</button></section></div>`;
  const pr = L.took - L.paid, wins = L.rows.filter(b => b.pay), rent = BOOK.rent[s.week - 1], pk = s.offer[ui.perk];
  const end = App.endCard(s, `Four weeks of rent paid and ${m(s.cash)} left in the tin. Nobody in the alley runs a better stall.`, s.cash < 0 ? `The winners wanted ${m(-s.cash)} more than you had. A bookie who cannot pay is not a bookie.` : `Rent was ${m(rent)} and the tin held only ${m(s.cash)}.`);
  return `<div class="scene back">${bg()}${end}<section class="paper ${pr < 0 ? 'rt' : 'gt'}"><h2>${pr < 0 ? 'A bad night' : L.rows.length ? 'A good night' : 'A quiet night'}</h2>${balls}
<div class="sum"><div><small>Stakes you held</small><b>${m(L.took)}</b></div><div><small>Paid to winners</small><b>${m(L.paid)}</b></div><div class="${pr < 0 ? 'neg' : 'pos'}"><small>${pr < 0 ? 'Loss on bets' : 'Profit on bets'}</small><b>${m(Math.abs(pr))}</b></div></div>
${wins.length ? `<ul class="wins">${wins.map(b => `<li>${nameOf(b)} had ${p2(b.n)}${b.kind === 'de' ? ' as the special' : b.h > 1 ? `, which fell ${times(b.h)}` : ''}: <b>${m(b.pay)}</b></li>`).join('')}</ul>${wins.some(b => b.who >= 0) ? '<p class="mute">Regulars who win gain a heart.</p>' : ''}` : `<p>${L.rows.length ? 'Nobody won. You keep every stake.' : 'You held no bets, so nothing was at risk.'}</p>`}
${s.fine ? `<p>Police fines today: <b>${m(s.fine)}</b>, already taken from the tin.</p>` : ''}${L.rent ? `<p class="rent">Rent paid: <b>${m(L.rent)}</b>. ${m(s.cash)} left in the tin.</p>` : ''}
${s.over ? '' : `${s.offer.length ? `<h3>Pick one perk to keep</h3><div class="perks">${s.offer.map((p, i) => `<button id="pk-${i}" class="${ui.perk === i ? 'on' : ''}" aria-pressed="${ui.perk === i}" data-a="perk" data-v="${i}"><b>${PERKS[p].n}</b><span>${PERKS[p].t}</span></button>`).join('')}</div>` : ''}
<button class="btn go" id="next" data-a="next" ${s.offer.length && !pk ? 'disabled' : ''}>${s.offer.length && !pk ? 'Pick a perk first' : 'Next day'}${pk ? `<small>Keep ${PERKS[pk].n}</small>` : ''}</button>`}</section></div>`;
}

// Every perk in the game, opened from the header. It replaces the game area until closed.
function perkNote(s) {
  if (s.over) return `You ended this run with ${s.perks.length} of ${Object.keys(PERKS).length} perks.`;
  if (s.phase === 'result' && s.offer.length) return 'You can pick one of the perks marked "On offer now".';
  if (s.perks.length === Object.keys(PERKS).length) return 'You have every perk.';
  const d = s.day + (s.phase === 'result' ? 1 : 0), day = d > 7 ? 3 : d <= 3 ? 3 : 7;
  return `You pick one after the draw on days 3 and 7 of each week. Next pick: ${d > 7 ? 'next week, ' : ''}day ${day}.`;
}
function allPerks(s) {
  const ids = Object.keys(PERKS), offer = s.phase === 'result' ? s.offer : [];
  const state = p => C.has(s, p) ? ['mine', 'Yours'] : offer.includes(p) ? ['offer', 'On offer now'] : ['', 'Not yours yet'];
  return `<section class="paper gt allp"><div class="hd"><h2>All perks</h2><button class="chip" id="perks-back" data-a="perks">Back to the stall</button></div>
<p>${perkNote(s)}</p>
<ul>${ids.map(p => { const [c, t] = state(p); return `<li class="${c}"><h3>${PERKS[p].n}</h3><p>${PERKS[p].t}</p><small>${t}</small></li>`; }).join('')}</ul></section>`;
}

function view(s, ui) {
  if (ui.perks) return allPerks(s);
  const c = cur(s), rv = revealing(ui), h = s.hist[s.hist.length - 1];
  const nb = rv ? { ...s, phase: 'close', prev: h.prev, hist: s.hist.slice(0, -1) } : s; // do not spoil the draw
  return `<div class="cols">${s.phase === 'day' ? day(s) : s.phase === 'close' ? close(s, ui) : result(s, ui)}
<div class="side">${grid(s, ui)}<section class="paper nb"><h2>Your notebook</h2>${App.notebook(nb, { act: 'num', mark: c ? [c.n] : [] })}</section></div></div>
${s.perks.length ? `<section class="paper own"><h3>Your perks</h3><ul>${s.perks.map(p => `<li><b>${PERKS[p].n}.</b> ${PERKS[p].t}</li>`).join('')}</ul></section>` : ''}`;
}
function finish(s, ui) {
  App.stop(); delete ui.rev; ui.sel = undefined; App.render();
  App.say(`Draw over. You paid out ${m(s.last.paid)}. ${s.over === 'lose' ? 'The run is over.' : m(s.cash) + ' in the tin.'}`);
}
function top() { if (innerWidth > 1000) return; document.querySelector('.game.book')?.scrollIntoView({ block: 'start' }); }
function step(s, ui, i) {
  if (i > 26) { finish(s, ui); return false; }
  ui.rev = i + 1; const v = s.tape[i], cost = costAt(s, i), $ = App.$, cell = $('#c-' + v), left = startCash(s) - paidBy(s, i + 1);
  $('#b-' + i).outerHTML = ball(s, i, true); $('#call').textContent = callout(s, i); $('#call').classList.toggle('red', !!cost);
  if (cost) { cell.classList.remove('fell'); cell.classList.add('pay'); } else if (!cell.classList.contains('pay')) cell.classList.add('fell');
  $('#run').textContent = $('#cash b').textContent = m(left); $('#paid').textContent = m(paidBy(s, i + 1)); $('#run').parentNode.classList.toggle('neg', left < 0);
  return i === 26 ? 1300 : i === 25 ? 900 : cost ? 380 : 120;
}

App.add('book', {
  name: 'The Bookie',
  blurb: 'You run the numbers stall. Decide whose bets to hold, whose to pass on, and hope their numbers do not fall.',
  help: [
    'Each night 27 two-digit results are drawn. A <b>lô</b> bet pays 3 times the stake for every result it matches. A <b>đề</b> bet pays 70 times, but only on the last result, the special prize.',
    'Take a bet to keep the stake and carry the risk. Pass it up for a small commission. Refuse it, and a regular loses a heart. At no hearts they stop coming.',
    'Most numbers miss, so holding bets usually earns money. The danger is a crowd on one number that dreams or rumours have right. Your notebook shows which readings keep coming true.',
    'Some strangers are police, who fine you if you take or pass their bet. Shiny shoes usually mean police, but not always.',
    'After closing you can cover a number. You pay the big bookie the stakes on it plus 15%, and those bets are no longer yours.',
    'Rent is due after the draw on day 7. If the tin drops below zero after a draw, or cannot pay the rent, the run is over.',
    'You pick a perk after the draw on days 3 and 7. Press the perks button at the top to see all of them. Keys 1, 2 and 3 take, pass and refuse.',
  ],
  fresh: C.bookNew,
  stats: (s, ui) => [['Cash in the tin', m(revealing(ui) ? startCash(s) - paidBy(s, ui.rev) : s.cash), 'cash'], ['Rent on day 7', m(BOOK.rent[s.week - 1])], ['Customers left', s.phase === 'day' ? s.queue.length - s.at : 0],
    ['', `<button id="bookperks" data-a="perks" aria-expanded="${!!ui.perks}" aria-label="All perks, you have ${s.perks.length} of ${Object.keys(PERKS).length}" ${revealing(ui) ? 'disabled' : ''}>Perks ${s.perks.length}/${Object.keys(PERKS).length}</button>`]],
  view,
  acts: {
    act(s, ui, v) {
      if (!C.bookAct(s, v)) return; ui.sel = undefined; ui.note = ''; App.update();
      const c = cur(s); App.say(`${s.log} ${c ? `${nameOf(c)} wants ${p2(c.n)}, ${m(c.amt)}.` : 'The stall is closed.'}`); if (!c) top();
    },
    num(s, ui, v) { ui.sel = ui.sel === +v ? undefined : +v; App.render(); },
    cover(s, ui, v) { const c = C.coverCost(s, +v); if (!C.bookCover(s, +v)) return; ui.sel = undefined; ui.note = `Covered ${p2(+v)} for ${m(c)}. It cannot hurt you now.`; App.update(); App.say(ui.note); },
    draw(s, ui) { if (!C.bookDraw(s)) return; ui.sel = undefined; ui.note = ''; if (App.calm()) { App.update(); return finish(s, ui); } ui.rev = 0; App.update(); top(); App.play(i => i ? step(s, ui, i - 1) : 500, 120); },
    skip(s, ui) { finish(s, ui); },
    perks(s, ui) { if (revealing(ui)) return; ui.perks = !ui.perks; App.render(); scrollTo(0, 0); document.getElementById(ui.perks ? 'perks-back' : 'bookperks')?.focus({ preventScroll: true }); },
    perk(s, ui, v) { ui.perk = ui.perk === +v ? undefined : +v; App.render(); },
    next(s, ui) { if (!C.bookNext(s, ui.perk)) return; ui.perk = ui.sel = undefined; App.update(); scrollTo(0, 0); },
  },
});
document.addEventListener('keydown', e => {
  if (location.hash !== '#book' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.key === 'Escape' && App.debug.ui.perks) return document.getElementById('perks-back')?.click();
  if (App.debug.S.book?.phase === 'day' && '123'.includes(e.key)) document.getElementById({ 1: 'a-take', 2: 'a-pass', 3: 'a-refuse' }[e.key])?.click();
});
})();
