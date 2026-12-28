// Rig the Draw: the screen. All rules live in core.js.
(() => {
const C = Core, R = C.RIG, K = C.CARDS, { p2, money } = App;
const LONG = { '7th': 'Seventh', '6th': 'Sixth', '5th': 'Fifth', '4th': 'Fourth', '3rd': 'Third', '2nd': 'Second', '1st': 'First', Special: 'Special' };
const HINT = { copy: 'Pick a prediction to copy onto the slot after it.', back: 'Pick a prediction to copy onto the slot before it.', trio: 'Pick a prediction to copy onto both neighbours.', extra: 'Pick a prediction to add a slot with the same number.', promote: 'Pick a prediction to copy into the next prize up.' };
const pct = p => Math.round(p * 100) + '%';
const SELF = ['flip', 'up', 'down', 'shadow', 'twin'];
const xf = v => '×' + +v.toFixed(2), hitsTxt = h => `${h} hit${h === 1 ? '' : 's'}`;
const staked = s => s.bets.reduce((a, b) => a + b.amt, 0);
const room = s => Math.max(0, Math.floor(s.cash - staked(s)));
const busy = (s, ui) => s.phase === 'result' && !!ui.hid && ui.step < ui.hid.length;
// Slots the player can see at this moment
const shown = (s, ui) => s.phase === 'day' ? [] : busy(s, ui) ? ui.hid.slice(0, ui.step) : s.tape.map((_, i) => i);
const sofar = (s, ui) => { const up = shown(s, ui); return s.last.rows.reduce((a, b) => a + Math.round(b.amt * C.rigHits(s, b.n, up).x), 0); };
// Why this card cannot go on slot i, or ''
function bar(s, id, i) {
  if (!s.g[i]) return 'The bot has no prediction there. Pick a slot with a number.';
  if (C.rigWhat(s, id, i)) return '';
  return SELF.includes(id) ? `${p2(s.g[i].v)} would stay the same.` : id === 'back' ? 'There is no slot before the first one.' : 'Nothing comes after the special prize.';
}
function tape(s, ui) {
  const up = shown(s, ui), last = s.tape.length - 1, day = s.phase === 'day', id = day && ui.sel != null ? s.hand[ui.sel] : null, bets = s.bets.map(b => b.n), fresh = busy(s, ui) ? ui.hid[ui.step - 1] : -1;
  const slot = i => {
    const sp = i === last ? 'sp' : '', q = s.g[i];
    if (up.includes(i)) { const v = s.tape[i]; return `<button class="s ${sp} ${bets.includes(v) ? 'hit' : ''} ${i === fresh ? 'new' : ''}" disabled aria-label="${p2(v)}${q ? q.v === v ? ', predicted right' : ', predicted ' + p2(q.v) : ''}">${p2(v)}${q ? `<span class="${q.v === v ? 'ok1' : 'no1'}">${q.v === v ? '✓' : '✗'}</span>` : ''}</button>`; }
    if (!q) return `<button class="s h ${sp}" id="s${i}" tabindex="-1" data-a="slot" data-v="${i}" aria-label="Hidden"></button>`;
    const v = q.v, no = id && bar(s, id, i), pv = id && !no && SELF.includes(id) ? C.rigWhat(s, id, i)[0][1] : null;
    return `<button class="s gs ${sp} ${bets.includes(v) ? 'hit' : ''} ${id ? (no ? 'no' : 'ok') : ''}" id="s${i}" data-a="slot" data-v="${i}" ${day ? '' : 'disabled'} aria-label="Predicted ${p2(v)}, ${pct(s.p[q.o])}${pv != null ? `, becomes ${p2(pv)}` : id ? '' : day ? ', bet on it' : ''}">${p2(v)}<small>${pv != null ? `→ ${p2(pv)}` : pct(s.p[q.o])}</small></button>`;
  };
  const row = t => `<div class="tr"><span class="tl"><b>${LONG[t]}</b><i>${t}</i><em>${xf(C.PAYS[t] * s.mul)}</em></span><div class="ss">${s.tier.map((x, i) => x === t ? slot(i) : '').join('')}</div></div>`;
  const T = C.TIERS.map(t => t[0]);
  return `<section class="paper rt sheet"><div class="hd"><h2>Tonight's results</h2><span class="mute">${day ? 'A hit returns your stake × the prize. Dashed numbers are predictions.' : busy(s, ui) ? 'The draw is running.' : 'All results are in.'}</span></div><div class="tr3">${T.slice(5).map(row).join('')}</div>${T.slice(0, 5).reverse().map(row).join('')}</section>`;
}
const totTxt = s => { const l = room(s); return l ? `You can still stake <b>${money(l)}</b>. There is no limit.` : 'You are all in.'; };
const retTxt = (s, b) => { const q = C.rigOdds(s, b.n); return (b.amt >= 1e4 ? `<b>${money(b.amt)}</b> bet, ` : '') + (q.n ? `<b>${pct(q.p)}</b> chance, ${q.n > 1 ? 'up to' : 'returns'} <b class="${q.x > 1 ? 'pos' : 'neg'}">${money(Math.round(b.amt * q.x))}</b> (${xf(q.x)})` : 'no prediction, a pure gamble'); };
// Typed stakes are in thousands unless they end in m, b or t
const parse = t => { const m = /^([\d.]+)(k|m|b|t)?$/.exec(t.toLowerCase().replace(/[,\s₫]/g, '')), v = m ? m[1] * { k: 1, m: 1e3, b: 1e6, t: 1e9 }[m[2] || 'k'] : NaN; return v >= 1 ? v : null; };
const editStake = n => { const e = document.getElementById('stk' + n); if (e) { e.focus({ preventScroll: true }); e.select(); } };
function betPanel(s, ui) {
  if (s.phase === 'result') {
    const go = busy(s, ui), up = shown(s, ui), l = s.last, got = l.win + l.back;
    return `<section class="paper betp res"><h2>${go ? 'Your bets' : l.st ? (got > l.st ? `Up ${money(got - l.st)}` : got < l.st ? `Down ${money(l.st - got)}` : 'Broke even') : 'You sat out'}</h2>
${l.rows.map(b => { const { h, x } = C.rigHits(s, b.n, up); return `<div class="b"><div class="num">${p2(b.n)}</div><div><b class="d">${money(Math.round(b.amt * x))}</b><br>${hitsTxt(h)}, ${xf(x)} on a ${money(b.amt)} bet</div></div>`; }).join('')}
${go ? '' : `${l.back ? `<div class="fx">Sore loser: ${money(l.back)} of losing stakes came back.</div>` : ''}${l.st ? '' : '<p>You gain two favours.</p>'}${s.quiet && !s.over ? '<div class="fx">You talked too much. The bot is shut down tomorrow.</div>' : ''}
${!s.over && s.day === 7 ? `<div class="fx">Week ${s.week} rent met. Your cash goes back to ${money(R.stake)}. Next rent: ${money(R.targets[s.week])}.</div>` : ''}`}</section>`;
  }
  const left = room(s);
  return `<section class="paper betp"><h2>Your bets</h2><p class="tot" id="tot">${totTxt(s)}</p>
${s.mul > 1 ? `<div class="fx">Every hit pays ${xf(s.mul)} of normal tonight.</div>` : ''}${s.sore ? '<div class="fx">Sore loser: half of a losing stake comes back.</div>' : ''}
${s.bets.map(b => { const n = b.n; return `<div class="b"><div class="num">${p2(n)}</div><div><form class="stk" data-a="stake" data-n="${n}"><input id="stk${n}" data-n="${n}" name="v" inputmode="decimal" autocomplete="off" value="${b.amt.toLocaleString('en-US')}" aria-label="Stake on ${p2(n)}, in thousands of dong"><b class="d">k₫</b><button type="button" class="chip" id="r${n}" data-a="drop" data-v="${n}" aria-label="Remove the bet on ${p2(n)}">✕</button></form><div class="bb fr">${[[25, '¼', 'a quarter'], [50, '½', 'half'], [100, 'All in', 'all']].map(([f, t, w]) => `<button class="chip" id="f${f}-${n}" data-a="frac" data-v="${n}:${f}" aria-label="Bet ${w} of your cash on ${p2(n)}">${t}</button>`).join('')}</div><p id="ret${n}">${retTxt(s, b)}</p></div></div>`; }).join('')}${s.bets.length ? '<p class="mute tipk">Type any stake. 1.5m and 2b work too, and more than you have means all in.</p>' : ''}
${s.bets.length < R.bets ? `<form data-a="type"><label for="numin">${s.bets.length ? 'Another number' : 'Click a prediction, or type any number from 00 to 99'}</label><input id="numin" name="v" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="00"><button class="chip" ${left ? '' : 'disabled'}>Bet</button></form><button class="chip wide" id="pick" data-a="pick" ${left ? '' : 'disabled'}>Pick from 00 to 99</button>` : ''}</section>`;
}
// The prediction bot. Soi cầu is what players call hunting for patterns in past results.
function botPanel(s, ui) {
  const n = C.nights(s), all = s.phase === 'result' && !busy(s, ui), rows = s.p.map((p, o) => ({ p, o, at: Object.keys(s.g).map(Number).filter(i => s.g[i].o === o) })).filter(r => r.at.length).sort((a, b) => b.p - a.p);
  const ok = r => r.at.some(i => s.g[i].v === s.tape[i]);
  const line = r => { const i = r.at[r.at.length - 1], v = s.g[i].v, t = all ? 'span' : 'button'; return `<li><${t} class="ln ${s.bets.some(b => b.n === v) ? 'on' : ''}" ${all ? '' : `id="b${r.o}" data-a="num" data-v="${v}" ${s.phase === 'day' ? '' : 'disabled'}`} aria-label="${p2(v)}, ${pct(r.p)}"><b class="d">${p2(v)}</b><span class="tk">${LONG[s.tier[i]]}${r.at.length > 1 ? `, ${r.at.length} slots` : ''}</span><span class="br"><i style="width:${pct(r.p)}"></i></span><b class="pc">${all ? (ok(r) ? '✓' : '✗') : pct(r.p)}</b></${t}></li>`; };
  const msg = s.off ? 'Shut down for tonight. Somebody talked.' : !n && !rows.length ? 'No past results to learn from yet. Come back tomorrow.' : all ? `${rows.filter(ok).length} of ${rows.length} right tonight.` : `Learned from ${n} night${n === 1 ? '' : 's'} of results.`;
  return `<section class="bot"><h2>Soi Cầu AI</h2><p>${msg}</p><ul>${rows.map(line).join('')}</ul>${n && !s.off ? `<p class="dim">Usually right ${pct(C.rigSkill(n))} of the time. It gets better every night.</p>` : ''}</section>`;
}
function dreamPanel(s, ui) {
  const h = s.hist[s.hist.length - 1], v = busy(s, ui) ? { ...s, phase: 'day', hist: s.hist.slice(0, -1), prev: h.prev } : s;
  return `<section class="paper dream"><h2>Dream: ${C.DREAMS[s.dream][0]}</h2>${App.notebook(v, { act: 'num', mark: s.bets.map(b => b.n), on: s.phase === 'day' }).replace('<th>Shadow</th>', '<th class="sh" title="Bóng dương: each digit moves five along, so 14 becomes 69">Shadow</th>')}</section>`;
}
// "Adds a Snitch" gets a little card explaining it on hover or focus
const tip = t => t.replace(/Adds a Snitch( to your deck)?/, m => `<span class="snw">${m}<span class="tip" role="tooltip">${Art.card('snitch')}<b>Snitch</b>A dead card. You can't play it, it just takes up a place in your hand.</span></span>`);
const SHADOW = `<b>Bóng dương</b>Each digit moves five along, going past 9 back to 0: 0↔5, 1↔6, 2↔7, 3↔8, 4↔9. So 14 becomes 69.`;
const title = id => id === 'shadow' ? `<span class="snw">${K[id].n}<span class="tip" role="tooltip">${SHADOW}</span></span>` : K[id].n;
// A worked example for each card: slots before, slots after. '?' is a hidden slot, '*' marks what changed.
const EX = { copy: ['27 ?', '27 *27'], back: ['? 27', '*27 27'], flip: ['27', '*72'], up: ['58', '*59'], down: ['60', '*59'], shadow: ['14', '*69'], twin: ['53', '*55'], extra: ['27', '27 *27'], trio: ['? 27 ?', '*27 27 *27'], peek: ['41%', '*51%'], tea: ['×2', '*×2.5'], mouth: ['×2', '*×4'] };
const mini = t => `<span class="mr">${t.split(' ').map(v => v === '?' ? '<i class="q"></i>' : v[0] === '*' ? `<i class="n">${v.slice(1)}</i>` : `<i>${v}</i>`).join('')}</span>`;
const ex = id => id === 'promote' ? `<span class="ex up"><span class="mr"><small>4th</small><i class="n">27</i></span><b>↑</b><span class="mr"><small>5th</small><i>27</i></span></span>`
  : EX[id] ? `<span class="ex ${EX[id][0].split(' ').length > 1 ? 'st' : ''}">${mini(EX[id][0])}<b>${EX[id][0].split(' ').length > 1 ? '↓' : '→'}</b>${mini(EX[id][1])}</span>` : `<span class="ex">${Art.card(id)}</span>`;
const face = id => `${ex(id)}<h3>${title(id)}</h3><p>${tip(K[id].t)}</p>`;
const guideBtn = ui => `<button class="chip" id="guide" data-a="guide" aria-expanded="${!!ui.guide}">${ui.guide ? 'Close guide' : 'Card guide'}</button>`;
const guide = (s, ui) => ui.guide ? `<section class="paper gd"><h2>What every card does</h2><p class="mute">The red number is what the card changes. Cards in your deck come first.</p><div class="gl">${Object.keys(K).sort((a, b) => s.deck.includes(b) - s.deck.includes(a)).map(c => `<div>${ex(c)}<div><h3>${title(c)}${s.deck.includes(c) ? '<small>in your deck</small>' : ''}</h3><p>${K[c].t}</p><p class="use">${K[c].use}</p></div></div>`).join('')}</div></section>` : '';
// The first two nights walk through a gamble, then one card, one bet and the draw
function coach(s, ui) {
  if (s.week > 1 || s.day > 2 || s.phase !== 'day') return '';
  const w = (h, t) => `<div class="coach" role="note"><b>${h}</b><span>${t}</span></div>`;
  if (s.day === 1 && !s.p.length) return w('First night', s.bets.length ? 'Run the draw when you are ready. The bot will learn from the results.' : 'The bot and your cards start tomorrow. Bet a little on a dream number, or sit out for two favours and let it watch.');
  const n = s.bets.length ? 4 : ui.sel != null ? 2 : s.hand.length < R.hand ? 3 : 1;
  return w(`Step ${n} of 4`, ['', 'The dashed numbers are the bot\'s predictions, with the chance each is right. Click a card below; its picture shows what it changes.', `You picked ${ui.sel != null ? K[s.hand[ui.sel]].n : ''}. Now click a glowing prediction to play it there. Undo takes it back.`, 'Build on one number, then click it to bet. Copies of a prediction are right or wrong together.', 'Type your stake. The bet shows its chance and what it returns. If the bot is wrong the stake is gone, so going all in every night rarely lasts.'][n]);
}
const count = s => { const m = {}; s.deck.forEach(c => m[c] = (m[c] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const deckBtn = (s, ui) => `<button class="chip" id="deck" data-a="deck" aria-expanded="${!!ui.deck}">${ui.deck ? 'Hide deck' : `Your deck, ${s.deck.length} cards`}</button>`;
const deckList = (s, ui) => ui.deck ? `<div class="paper deck"><ul>${count(s).map(([c, n]) => `<li><b>${n}</b> ${K[c].n}</li>`).join('')}</ul></div>` : '';
// Cards that change predictions stay hidden on a night without any
const usable = (s, c) => s.p.length > 0 || !(K[c].aim || K[c].dead || c === 'peek');
function handPanel(s, ui) {
  const none = !s.hand.some(c => usable(s, c)) && !s.p.length;
  if (none) return `<section class="handp"><p class="paper wait"><b>No cards tonight.</b> ${s.off ? 'Cards change the bot\'s predictions, and it is shut down. Both are back tomorrow.' : 'Cards change the bot\'s predictions, and it needs to see one draw first. You get your cards tomorrow.'}</p></section>`;
  const id = ui.sel != null ? s.hand[ui.sel] : null;
  const hint = id ? HINT[id] || 'Pick a glowing prediction. It shows what the number would become.' : s.day === 7 ? `Rent of ${money(R.targets[s.week - 1])} is due after tonight's draw.` : s.p.length ? 'Play cards now, before the draw. They change the dashed predictions above.' : 'The bot is shut down, so only these cards work tonight.';
  return `<section class="handp"><div class="bar"><span class="hint ${ui.msg ? 'bad' : ''}" id="hint">${ui.msg || hint}</span>${guideBtn(ui)}<button class="chip" id="ask" data-a="ask" ${s.fav < 2 || s.off || !s.p.length || s.p.every(p => p >= 0.9) ? 'disabled' : ''}>Retrain bot +10%, 2 favours</button><button class="chip" id="undo" data-a="undo" ${s.undo.length ? '' : 'disabled'}>Undo</button>${deckBtn(s, ui)}</div>${deckList(s, ui)}${guide(s, ui)}
<div class="cards">${s.hand.map((c, i) => !usable(s, c) ? '' : `<div class="cw"><button class="card ${K[c].dead ? 'dead' : ''} ${ui.sel === i ? 'sel' : ''}" id="c${i}" data-a="card" data-v="${i}" ${K[c].dead ? 'disabled' : ''} aria-pressed="${ui.sel === i}">${face(c)}</button><button class="chip" id="w${i}" data-a="swap" data-v="${i}" ${s.fav < 1 ? 'disabled' : ''} aria-label="Swap ${K[c].n} for a new card, 1 favour">Swap, 1 favour</button></div>`).join('') || '<p>No cards left tonight.</p>'}</div></section>`;
}
const canDrop = (s, ui) => ui.take != null && s.fav + (ui.take === 'none' ? 1 : 0) >= 3 && s.deck.length + (ui.take === 'none' ? 0 : 1) > 6;
function resultPanel(s, ui) {
  if (busy(s, ui)) return `<section class="handp"><div class="paper win">${s.bets.length ? 'Won so far' : 'You sat out tonight'}<b class="d">${money(sofar(s, ui))}</b></div></section>`;
  if (s.over) return '';
  const ok = canDrop(s, ui);
  return `<section class="handp"><div class="bar"><h2 class="hint" style="font-size:24px;font-weight:400">Take a new card to use from tomorrow</h2>${guideBtn(ui)}${deckBtn(s, ui)}</div>${deckList(s, ui)}${guide(s, ui)}
<div class="cards of">${s.offer.map((c, i) => `<button class="card ${ui.take === i ? 'sel' : ''}" id="o${i}" data-a="take" data-v="${i}" aria-pressed="${ui.take === i}">${face(c)}</button>`).join('')}<button class="card ${ui.take === 'none' ? 'sel' : ''}" id="onone" data-a="take" data-v="none" aria-pressed="${ui.take === 'none'}"><span class="ex">${Art.card("bribe")}</span><h3>No card</h3><p>Gain 1 favour instead.</p></button></div>
<div class="paper drop"><b>Remove a card from your deck, 3 favours</b> <span class="mute">Optional. ${ui.take == null ? 'Choose above first.' : ok ? 'A thinner deck draws your best cards more often.' : s.deck.length < 6 ? 'Your deck is too small.' : 'Not enough favours, or the deck is too small.'}</span>${ok ? `<div class="cards cut">${count(s).map(([c, n]) => `<button class="card ${ui.drop === c ? 'sel' : ''}" id="x${c}" data-a="cut" data-v="${c}" aria-pressed="${ui.drop === c}">${face(c)}${n > 1 ? `<span class="cnt" aria-label="${n} in your deck">×${n}</span>` : ''}${ui.drop === c ? '<span class="rm">Removing one</span>' : ''}</button>`).join('')}</div>` : ''}</div></section>`;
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
  if (old) return editStake(n);
  if (!left) return tell(ui, 'You have nothing left to stake. Lower another bet first.');
  C.rigBet(s, n, Math.min(Math.max(1, Math.floor(s.cash / 4)), left)); ui.msg = ''; App.say(`Bet on ${p2(n)}`); App.update();
  if (matchMedia('(hover:hover)').matches) editStake(n);
}
function finish(s, ui) {
  App.stop(); ui.hid = null; App.render();
  App.say(s.over ? (s.over === 'win' ? 'You made it.' : 'The run is over.') : `You won ${money(s.last.win)}.`);
  if (innerWidth <= 1240) intoView(s.over ? '.rig .end' : '.rig .betp');
}
// The number picker: all 100 numbers with how often each fell. It lives outside #main, so redrawing the page leaves it alone.
const PK = { span: 'all', n: null }, SPAN = { last: 'Last night', week: 'This week', all: 'All nights' };
const pastOf = s => PK.span === 'last' ? s.hist.slice(-1) : PK.span === 'week' ? s.hist.filter(h => h.w === s.week) : s.hist;
function readings(s, n) { // which dream or last-special readings give this number
  const o = []; C.READ.forEach(r => { if (r.f(C.dreamNum(s)) === n) o.push(`the dream, ${r.name.toLowerCase()}`); if (s.hist.length && r.f(s.prev) === n) o.push(`last special, ${r.name.toLowerCase()}`); }); return o;
}
function pickInfo(s, past) {
  const n = PK.n; if (n == null) return s.hist.length ? 'Choose a number to see when it fell.' : 'No past draws yet. Results collect here from tomorrow.';
  const days = s.hist.map(h => ({ h, c: h.res.filter(v => v === n).length })).filter(x => x.c), q = C.rigOdds(s, n), rd = readings(s, n), l = days[days.length - 1];
  return [days.length ? `Fell on ${days.length} of ${s.hist.length} night${s.hist.length === 1 ? '' : 's'}, last on day ${l.h.d}${l.h.w === s.week ? '' : ` of week ${l.h.w}`}${l.h.res[l.h.res.length - 1] === n ? ' as the special' : ''}.` : `Has not fallen in ${s.hist.length} night${s.hist.length === 1 ? '' : 's'}.`, q.n ? `The bot gives it <b>${pct(q.p)}</b> tonight, paying ${xf(q.x)}.` : 'The bot does not predict it tonight.', rd.length ? `It is ${rd.join(' and ')}.` : ''].join(' ');
}
function drawPick(s) {
  const d = document.getElementById('pickd'), past = pastOf(s), cnt = Array(100).fill(0); past.forEach(h => h.res.forEach(v => cnt[v]++));
  const max = Math.max(1, ...cnt), foc = document.activeElement?.id, on = PK.n != null && s.bets.some(b => b.n === PK.n), full = s.bets.length >= R.bets;
  d.innerHTML = `<div class="hd"><h2>Pick a number</h2><button class="chip" id="pkx" data-a="pickx">Close</button></div>
<div class="bb">${Object.entries(SPAN).map(([k, t]) => `<button class="chip ${PK.span === k ? 'on' : ''}" id="sp-${k}" data-a="picks" data-v="${k}" aria-pressed="${PK.span === k}">${t}</button>`).join('')}</div>
<div class="pg">${cnt.map((c, n) => { const q = C.rigOdds(s, n), r = readings(s, n).length; return `<button id="k${n}" data-a="pickn" data-v="${n}" tabindex="${n === (PK.n ?? 0) ? 0 : -1}" class="${c ? 'f' : ''} ${q.n ? 'q' : ''} ${PK.n === n ? 'on' : ''} ${s.bets.some(b => b.n === n) ? 'bt' : ''}" ${c ? `style="--h:${Math.round(25 + 75 * c / max)}%"` : ''} aria-pressed="${PK.n === n}" aria-label="${p2(n)}, fell ${c} time${c === 1 ? '' : 's'}${q.n ? `, bot ${pct(q.p)}` : ''}${r ? ', dream reading' : ''}"><b>${p2(n)}</b><small>${q.n ? pct(q.p) : c ? '×' + c : ''}</small>${r ? '<i></i>' : ''}</button>`; }).join('')}</div>
<p class="key"><span><u class="f"></u>Fell before, brighter means more often</span><span><u class="q"></u>Bot prediction tonight</span><span><u class="r"></u>Dream or last special reading</span></p>
<div class="pf"><p>${PK.n == null ? '' : `<b class="num">${p2(PK.n)}</b>`}<span>${pickInfo(s, past)}</span></p><button class="btn" id="pkb" data-a="pickb" ${PK.n == null || on || full || !room(s) ? 'disabled' : ''}>${on ? 'Already bet' : PK.n == null ? 'Bet' : `Bet on ${p2(PK.n)}`}</button></div>`;
  if (foc) document.getElementById(foc)?.focus({ preventScroll: true });
}
const closePick = () => document.getElementById('pickd')?.remove();
function openPick(s) {
  closePick(); PK.n = null; const d = document.createElement('dialog'); d.id = 'pickd'; d.className = 'rig'; d.setAttribute('aria-label', 'Pick a number'); document.body.append(d); drawPick(s); d.showModal(); d.querySelector('.pg button').focus();
  d.addEventListener('close', () => { d.remove(); document.getElementById('pick')?.focus({ preventScroll: true }); });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', e => { const b = e.target.closest('.pg button'); if (!b) return; const n = +b.dataset.v, m = { ArrowLeft: n - 1, ArrowRight: n + 1, ArrowUp: n - 10, ArrowDown: n + 10 }[e.key]; if (m == null) return; e.preventDefault(); if (m >= 0 && m < 100) document.getElementById('k' + m).focus(); });
}
addEventListener('hashchange', closePick);
// On a touch screen, tapping a card name's dotted underline opens its tooltip and leaves the card unpicked
addEventListener('click', e => {
  const t = e.target.closest('.rig h3 .snw'); document.querySelectorAll('.rig .snw.open').forEach(x => x !== t && x.classList.remove('open'));
  if (t && matchMedia('(hover:none)').matches) { e.stopPropagation(); t.classList.toggle('open'); }
}, true);
const acts = {
  pick(s) { if (s.phase === 'day') openPick(s); },
  pickx() { document.getElementById('pickd').close(); },
  picks(s, ui, v) { PK.span = v; drawPick(s); },
  pickn(s, ui, v) { PK.n = PK.n === +v ? null : +v; drawPick(s); },
  pickb(s, ui) { const n = PK.n; closePick(); bet(s, ui, n); },
  card(s, ui, v) {
    v = +v; const id = s.hand[v]; if (s.phase !== 'day' || !id) return; ui.msg = '';
    if (ui.sel === v) { ui.sel = null; return App.render(); }
    if (K[id].aim) { ui.sel = v; App.render(); App.say(HINT[id] || 'Pick a result.'); return intoView('.rig .sheet'); }
    if (id === 'peek' && s.off) return tell(ui, 'The bot is shut down tonight.');
    ui.sel = null; if (C.rigPlay(s, v)) App.say(`Played ${K[id].n}`); App.update();
  },
  slot(s, ui, v) {
    if (s.phase !== 'day') return; const i = +v;
    if (ui.sel == null) return s.g[i] ? bet(s, ui, s.g[i].v) : tell(ui, 'The bot has no prediction there.');
    const id = s.hand[ui.sel], no = bar(s, id, i); if (no) return tell(ui, no);
    if (!C.rigPlay(s, ui.sel, i)) return tell(ui, 'That card cannot go there.');
    ui.sel = null; ui.msg = ''; App.say(`Played ${K[id].n}`); App.update();
  },
  num(s, ui, v) { bet(s, ui, +v); },
  type(s, ui, v) { if (v === undefined) return; // the shell also sends plain clicks inside the form
    v = String(v).trim(); if (!/^\d{1,2}$/.test(v)) return tell(ui, 'Type a number from 00 to 99.'); bet(s, ui, +v); },
  frac(s, ui, v) { const [n, f] = v.split(':').map(Number); C.rigBet(s, n, Math.max(1, Math.floor(s.cash * f / 100))); ui.msg = ''; App.update(); },
  stake() { document.activeElement?.blur(); },
  guide(s, ui) { ui.guide = !ui.guide; App.render(); },
  drop(s, ui, v) { C.rigBet(s, +v, 0); ui.msg = ''; App.update(); },
  swap(s, ui, v) { ui.sel = null; ui.msg = ''; C.rigSwap(s, +v); App.update(); },
  ask(s, ui) { ui.msg = ''; C.rigAsk(s); App.update(); },
  undo(s, ui) { ui.sel = null; ui.msg = ''; C.rigUndo(s); App.update(); },
  deck(s, ui) { ui.deck = !ui.deck; App.render(); },
  draw(s, ui) {
    if (s.phase !== 'day') return;
    const hid = s.tape.map((_, i) => i), last = s.tape.length - 1;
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
  blurb: 'Play cards to change tonight\'s results with help from a prediction bot, then bet on what you rigged.',
  help: [
    'Tonight\'s results already exist, but nobody has seen them. Soi Cầu AI studies past results and predicts some, with the chance that each is right. It starts with nothing on day 1 and gets better every night.',
    'You play cards before the draw, on the bot\'s predictions. A card changes the real result under the prediction. If the bot was wrong about it, your copies are wrong too.',
    `Each hit returns your stake times the prize it landed in, from ${xf(C.PAYS['7th'])} for the seventh to ${xf(C.PAYS.Special)} for the special. Hits add up.`,
    'Copying past the end of a prize lands in the next prize up. That is how you climb to the big ones.',
    'There is no limit on your stake, but at zero cash the run is over.',
    'Favours retrain the bot, swap cards and thin your deck. Sitting out a night gives you two.',
    `Have the rent by the end of day 7. Cash then goes back to ${money(R.stake)}, but you keep your deck and favours.`,
    'Tonight\'s dream hints at a number. The Dream panel shows which way of reading it has been coming true.',
  ],
  fresh: C.rigNew, fix: C.rigFix,
  stats: (s, ui) => [['Cash this week', money(busy(s, ui) ? s.cash - s.last.win - s.last.back + sofar(s, ui) : s.cash)], ['Rent on day 7', money(R.targets[s.week - 1])], ['Favours', busy(s, ui) && !s.last.st ? s.fav - 2 : s.fav]],
  view: (s, ui) => {
    const go = busy(s, ui), need = R.targets[s.week - 1];
    const end = go ? '' : App.endCard(s, `Four weeks of rent paid, and nobody proved a thing. You finished with ${money(s.cash)}.`, s.cash < 1 ? `You ran out of cash on day ${s.day} of week ${s.week}.` : `Week ${s.week} rent was ${money(need)} and you had ${money(s.cash)}.`);
    return `${end}${coach(s, ui)}${tape(s, ui)}${betPanel(s, ui)}<div class="side">${botPanel(s, ui)}${dreamPanel(s, ui)}</div>${s.phase === 'day' ? handPanel(s, ui) : resultPanel(s, ui)}${runBtn(s, ui)}`;
  },
  acts,
});
// With a card picked, pointing at a result shows which slots it would write to
const aim = e => {
  const s = App.debug.S.rig, ui = App.debug.ui; if (location.hash !== '#rig' || !s) return;
  document.querySelectorAll('.rig .s.tgt').forEach(b => { b.classList.remove('tgt'); b.querySelector('u')?.remove(); });
  const b = e.target.closest?.('.rig .sheet .s'), id = s.phase === 'day' && ui.sel != null ? s.hand[ui.sel] : null; if (!b || !id || SELF.includes(id)) return;
  (C.rigWhat(s, id, +b.dataset.v) || []).forEach(([j, v]) => { const t = document.getElementById('s' + j); t.classList.add('tgt'); t.insertAdjacentHTML('beforeend', `<u>${p2(v)}</u>`); });
};
// The stake counts as you type, without redrawing the page, so a click on Run the draw is never lost
// Letters never get into the number box, and only 0-9 , . k m b t into a stake
document.addEventListener('input', e => {
  const t = e.target, bad = t.id === 'numin' ? /\D/g : t.matches?.('.rig .stk input') ? /[^\d.,kmbt]/gi : null;
  if (bad && t.value.search(bad) >= 0) { const at = t.selectionStart, v = t.value; t.value = v.replace(bad, ''); const c = v.slice(0, at).replace(bad, '').length; t.setSelectionRange(c, c); }
}, true);
document.addEventListener('input', e => {
  const n = e.target.dataset?.n, s = App.debug.S.rig; if (n == null || !e.target.matches('.rig .stk input') || s.phase !== 'day') return;
  const v = parse(e.target.value), b = s.bets.find(b => b.n === +n); if (!b || !v) return;
  C.rigBet(s, +n, v); document.getElementById('ret' + n).innerHTML = retTxt(s, b); document.getElementById('tot').innerHTML = totTxt(s);
  const go = document.querySelector('.rig form[data-a="type"] button'); if (go) go.disabled = !room(s);
});
document.addEventListener('focusout', e => { const n = e.target.dataset?.n, b = n != null && e.target.matches('.rig .stk input') && App.debug.S.rig.bets.find(b => b.n === +n); if (b) e.target.value = b.amt.toLocaleString('en-US'); });
document.addEventListener('mouseover', aim); document.addEventListener('focusin', aim);
})();
