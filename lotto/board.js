// The Hundred Board: playable screen. Rules live in core.js, section 3.
(() => {
const C = Core, T = C.TILES, { p2, money, $ } = App;
const el = id => document.getElementById(id);
let touch = false, stamp = 0; // stamp stops a double click from also pressing the button that takes its place
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const nm = (t, n) => `${T[t[n].k].n} on ${p2(n)}`;
const pawns = (t, n) => 2 ** C.side(n).filter(m => t[m]?.k === 'pawn').length;
const nextInRow = (t, n) => { for (let m = n + 1; Math.floor(m / 10) === Math.floor(n / 10); m++) if (t[m]) return m; return null; };
// Cells this tile looks at, whether or not they hold a tile yet
function reach(t, n) {
  const k = t[n]?.k, row = Math.floor(n / 10) * 10;
  if (k === 'speaker' || k === 'pawn') return C.side(n);
  if (k === 'rooster') return C.ring(n);
  if (k === 'mirror') return [C.flip(n)];
  if (k === 'lamp') return [C.shadow(n)];
  if (k === 'bike') { const m = nextInRow(t, n); return m == null ? [] : [m]; }
  if (k === 'row') return [...Array(10).keys()].map(i => row + i);
  if (k === 'col') return [...Array(10).keys()].map(i => i * 10 + n % 10);
  return [];
}
const SETS = ['speaker', 'mirror', 'lamp', 'bike'];
const incoming = (t, n) => Object.keys(t).map(Number).filter(m => m !== n && SETS.includes(t[m].k) && reach(t, m).includes(n));
function ties(t, n) { // in words
  const k = t[n].k, r = reach(t, n), on = r.filter(m => t[m] && m !== n), names = list(on.map(m => nm(t, m))), out = [];
  if (SETS.includes(k)) {
    if (r[0] === n) out.push('Here it sets itself off again.');
    else if (on.length) out.push(`Here it sets off the ${names}.`);
    else out.push(k === 'bike' ? 'No tile further along this row yet.' : k === 'speaker' ? 'No tiles beside it yet.' : `No tile on ${p2(r[0])} yet.`);
  }
  if (k === 'rooster') out.push(`${on.length || 'No'} tile${on.length === 1 ? '' : 's'} around it, so it pays ${4 * on.length}.`);
  if (k === 'pawn') out.push(on.length ? `Doubles the ${names}.` : 'No tiles beside it yet.');
  if (k === 'row') out.push(`Counts results from ${p2(r[0])} to ${p2(r[9])}.`);
  if (k === 'col') out.push(`Counts results ending in ${n % 10}.`);
  const inc = incoming(t, n); if (inc.length) out.push(`Set off by the ${list(inc.map(m => nm(t, m)))}.`);
  const pw = pawns(t, n); if (pw > 1) out.push(`Pawnshop beside it: pays x${pw}.`);
  return out.join(' ');
}
const stored = (t, n) => { const c = t[n]; return c.k === 'altar' ? (T.altar.pay + c.x) * pawns(t, n) : c.k === 'pig' ? c.x * 2 * pawns(t, n) : null; };

/* ---------- reveal state ---------- */
const live = (s, ui) => s.phase === 'result' && ui.rev;
const shown = (s, ui) => s.phase !== 'result' ? [] : live(s, ui) ? s.last.ev.slice(0, ui.i) : s.last.ev;
const sum = a => a.reduce((x, e) => x + e.p, 0);
const byCell = a => a.reduce((m, e) => (m.set(e.n, (m.get(e.n) || 0) + e.p), m), new Map());
const lampPay = s => s.tiles[s.lamp] ? 0 : sum(s.last.ev.filter(e => e.n === s.lamp && e.p > 1));
const cashNow = (s, ui) => live(s, ui) ? s.cash - s.last.total + (s.last.rent || 0) + sum(shown(s, ui)) : s.cash;
const chainOf = (s, i) => { const e = s.last.ev, k = e[i].slot; let a = i, b = i; while (a && e[a - 1].slot === k) a--; while (b < e.length - 1 && e[b + 1].slot === k) b++; return [a, b]; };

/* ---------- pieces ---------- */
function cell(s, ui, n, earned) {
  const t = s.tiles[n], lamp = s.lamp === n, st = t && s.phase === 'day' ? stored(s.tiles, n) : null, got = earned.get(n);
  const cls = ['cell', t && 'tile', earned.has(n) && 'lit', lamp && 'lamp', ui.sel === n && 'sel'].filter(Boolean).join(' ');
  return `<button class="${cls}" id="c${n}" data-a="cell" data-v="${n}" tabindex="${n === (ui.foc ?? 0) ? 0 : -1}" aria-label="${p2(n)}${t ? ', ' + T[t.k].n : ''}${lamp ? ', lantern' : ''}${st != null ? `, holds ${st}` : ''}"><span class="no">${p2(n)}</span>${t ? Art.tile(t.k) : ''}${lamp ? `<span class="lan">${Art.lantern}</span>` : ''}${st != null ? `<b class="st">${st}</b>` : ''}${t && got && s.phase === 'result' && !ui.rev ? `<b class="st got">+${got}</b>` : ''}</button>`;
}
const pic = k => `<span class="pic">${Art.tile(k)}</span>`;
function strip(s, ui) {
  const x = '<button class="chip" id="cancel" data-a="cancel">Cancel</button>';
  if (ui.mode === 'place') { const k = s.shop[ui.offer]; return `${pic(k)}<div class="say"><b>Place the ${T[k].n}</b><p id="hint">Choose an empty number. ${T[k].t}</p></div>${x}`; }
  if (ui.mode === 'move') return `${pic(s.tiles[ui.sel].k)}<div class="say"><b>Move the ${T[s.tiles[ui.sel].k].n} from ${p2(ui.sel)}</b><p id="hint">Choose an empty number.</p></div>${x}`;
  if (ui.mode === 'lamp') return `<span class="pic">${Art.lantern}</span><div class="say"><b>Hang the lantern</b><p id="hint">Choose any number. A tile there goes off two extra times if it falls, an empty number pays ${money(12 * s.week)}.</p></div>${x}`;
  if (ui.sel != null) {
    const n = ui.sel, t = s.tiles[n], st = t && stored(s.tiles, n), h = s.lamp === n ? '' : '<button class="chip" id="hang" data-a="hang">Lantern here</button>';
    return t ? `${pic(t.k)}<div class="say"><b>${T[t.k].n} on ${p2(n)}</b><p>${T[t.k].t} ${ties(s.tiles, n)}${st != null ? ` Next time it pays ${st}.` : ''}</p></div><div class="two"><button class="chip" id="move" data-a="move" ${s.moved ? 'disabled' : ''}>${s.moved ? 'Moved today' : 'Move it (one a day)'}</button>${h}</div>`
      : `<div class="say"><b>${p2(n)} is empty</b><p>It pays ${money(1)} each time it falls.</p></div>${h}`;
  }
  return `<div class="say"><b>${ui.note || 'Build your board'}</b><p>${s.lamp == null ? 'No lantern is hung tonight. It is free, and a good dream number often falls.' : `Your lantern is on ${p2(s.lamp)}. Run the draw when you are ready.`}</p></div>`;
}
function shop(s, ui) {
  const rc = 3 + 2 * s.rolls;
  return `<section class="shop"><div class="hd"><h2>Today's shop</h2><button class="chip" id="roll" data-a="roll" ${s.cash < rc ? 'disabled' : ''}>Reroll, ${money(rc)}</button></div><div class="offers">${s.shop.map((k, i) => {
    if (!k) return `<div class="offer sold">Sold</div>`;
    const c = C.price(s, k), poor = s.cash < c;
    return `<button class="offer ${poor ? 'poor' : ''} ${ui.mode === 'place' && ui.offer === i ? 'on' : ''}" id="of${i}" data-a="offer" data-v="${i}" aria-disabled="${poor}" aria-pressed="${ui.mode === 'place' && ui.offer === i}">${pic(k)}<span class="tx"><b>${T[k].n}</b><span>${T[k].t}</span></span><span class="pr">${money(c)}</span></button>`; }).join('')}</div>
<p class="mute2">Every tile you own makes the next one dearer.</p></section>`;
}
const dream = s => { const d = C.DREAMS[s.dream], day = s.phase === 'day'; return `<section class="paper dream"><div class="hd"><span class="pic">${Art.lantern}</span><p class="say">${day ? `<b>You dreamt of ${d[0]}, ${p2(d[1])}.</b> ${s.lamp == null ? 'Pick a reading below to hang your lantern on it.' : `Your lantern is on <b>${p2(s.lamp)}</b>.`}` : '<b>How the dreams came true</b>'}</p>${day ? `<button class="chip" id="lampbtn" data-a="lampmode">${s.lamp == null ? 'Hang the lantern' : 'Move lantern'}</button>` : ''}</div>${App.notebook(s, { act: 'num', mark: [s.lamp] })}</section>`; };
function balls(s, ui) {
  const ev = shown(s, ui), at = live(s, ui) ? (ev.length ? ev[ev.length - 1].slot : -1) : 26;
  return `<section><h2 id="cnt">${live(s, ui) ? `Tonight, ${at + 1} of 27 drawn` : 'Tonight\'s 27 results'}</h2><div class="balls">${s.tape.map((v, i) => `<i id="b${i}" class="${i <= at ? 'in' : ''} ${live(s, ui) && i === at ? 'now' : ''} ${i <= at && s.tiles[v] ? 'hit' : ''} ${i === 26 ? 'sp' : ''}">${i <= at ? p2(v) : ''}</i>`).join('')}</div></section>`;
}
function chainMsg(s, a, i) { // words for events a..i of one ball
  const ev = s.last.ev.slice(a, i + 1), n = ev[0].n, t = s.tiles[n], m = byCell(ev), got = sum(ev), lamp = n === s.lamp;
  const others = [...m.keys()].filter(c => c !== n).length;
  const head = !t ? `${p2(n)} falls, right on your lantern!` : `${p2(n)} falls. The ${T[t.k].n} ${others ? `sets off ${others} more tile${others > 1 ? 's' : ''}` : ev.length > 1 ? `goes off ${ev.length} times` : 'pays'}${lamp ? ', with the lantern lit' : ''}.`;
  const parts = [...m].map(([c, p]) => `${s.tiles[c] ? T[s.tiles[c].k].n : 'Lantern'} ${p}`), cut = parts.length > 7 ? parts.slice(0, 6).concat(`${parts.length - 6} more tiles`) : parts;
  return `<div class="ball">${p2(n)}</div><div><h3>${head}</h3><p>${list(cut)}. <b>${money(got)} from one ball.</b></p></div>`;
}
const idle = '<div class="ball q">?</div><div><h3>The draw is running</h3><p>27 numbers fall, one after another. Hits on your tiles show up here.</p></div>';
function summary(s) {
  const ev = s.last.ev, slots = Array(27).fill(0); ev.forEach(e => slots[e.slot] += e.p);
  const best = slots.indexOf(Math.max(...slots)), top = [...byCell(ev.filter(e => s.tiles[e.n]))].sort((a, b) => b[1] - a[1])[0];
  const lp = lampPay(s), lamp = s.lamp == null ? 'You hung no lantern.' : !s.last.lampHit ? `${p2(s.lamp)} did not fall.` : lp ? `${p2(s.lamp)} fell and paid ${money(lp)}.` : `${p2(s.lamp)} fell, so the ${T[s.tiles[s.lamp].k].n} went off extra times.`;
  const rows = [['Best ball', `${p2(s.tape[best])} brought in ${money(slots[best])}`], ['Best tile', top && top[1] ? `${nm(s.tiles, top[0])}, ${money(top[1])}` : 'None of your tiles paid'], ['Lantern', lamp]];
  if (s.last.rent) rows.push(['Rent', `${money(s.last.rent)} paid, ${money(s.cash)} left`]);
  else if (s.day < 7) { const r = C.BOARD.rent[s.week - 1], g = r - s.cash; rows.push(['Rent', g > 0 ? `${money(g)} more needed by day 7` : 'You have enough for day 7']); }
  return `<section class="paper rt sum"><h2>You earned ${money(s.last.total)}</h2><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`;
}
function view(s, ui) {
  const rev = live(s, ui), res = s.phase === 'result', earned = byCell(shown(s, ui)), rent = C.BOARD.rent[s.week - 1];
  const end = res && !rev ? App.endCard(s, `Four rents paid with ${C.owned(s)} tiles on the board, and ${money(s.cash)} left over.`, `Rent was ${money(rent)} and you had ${money(s.cash)}. You reached week ${s.week}.`) : '';
  const foot = rev ? `<div class="say"><b class="run" id="sofar">${money(sum(shown(s, ui)))}</b><p>so far tonight</p></div><button class="chip ${ui.fast ? 'on' : ''}" id="fast" data-a="fast" aria-pressed="${!!ui.fast}">Faster</button><button class="btn" id="skip" data-a="skip">Skip</button>`
    : res ? `<div class="say"><b>Day ${s.day} is done</b><p>Lit numbers fell or were set off tonight.</p></div>${s.over ? '' : '<button class="btn" id="next" data-a="next">Next day</button>'}`
    : `${strip(s, ui)}<button class="btn" id="run" data-a="run">Run the draw</button>`;
  return `${end}<div class="wrap"><div class="left"><div class="grid ${ui.mode ? 'pick' : ''} ${ui.mode === 'lamp' ? 'any' : ''}" id="grid">${Array.from({ length: 100 }, (_, n) => cell(s, ui, n, earned)).join('')}<div id="fx" aria-hidden="true"></div></div><div class="paper bar" id="bar">${foot}</div></div>
<div class="right">${rev ? `<section class="paper rt msg" id="msg">${ui.msg || idle}</section>${balls(s, ui)}` : res ? summary(s) + balls(s, ui) + dream(s) : shop(s, ui) + dream(s)}</div></div>`;
}

/* ---------- reveal animation: patches the page in place ---------- */
function arrow(from, to) {
  const a = el('c' + from), b = el('c' + to), w = a.offsetWidth, ax = a.offsetLeft + w / 2, ay = a.offsetTop + w / 2, bx = b.offsetLeft + w / 2, by = b.offsetTop + w / 2;
  const L = Math.hypot(bx - ax, by - ay), h = w * .2, len = L - w * .56, t = w * .075;
  return `<g transform="translate(${ax} ${ay}) rotate(${Math.atan2(by - ay, bx - ax) * 180 / Math.PI}) translate(${w * .28} 0)"><path class="ar" d="M0 ${-t}H${len - h}V${-h}L${len} 0L${len - h} ${h}V${t}H0z"/></g>`;
}
const clearFx = () => { const f = el('fx'); if (f) f.innerHTML = '<svg></svg>'; document.querySelectorAll('.game.board .hot').forEach(c => c.classList.remove('hot')); };
function bubble(n, p, big, from) { // sits on the side away from the tile that set it off, so arrows stay clear
  const c = el('c' + n), old = el('p' + n), v = p + (old ? +old.dataset.p : 0); old?.remove(); if (!v) return;
  const d = document.createElement('b'); d.id = 'p' + n; d.dataset.p = v; d.textContent = '+' + v; d.className = 'pop' + (big ? ' big' : '');
  const same = from == null || from === n, dx = same ? -1 : n % 10 - from % 10, low = same || Math.floor(n / 10) > Math.floor(from / 10), w = c.offsetWidth, g = el('grid').clientWidth;
  const at = old ? old.dataset.at.split(' ') : [Math.max(20, Math.min(c.offsetLeft + w * (dx < 0 ? .12 : .88), g - 22)), Math.max(10, c.offsetTop + w * (low ? .92 : .08))];
  d.dataset.at = at.join(' '); d.style.left = at[0] + 'px'; d.style.top = at[1] + 'px'; el('fx').append(d);
}
function finish(s, ui) { App.stop(); ui.rev = false; ui.msg = ''; stamp = Date.now(); App.render(); App.say(`You earned ${money(s.last.total)} tonight.`); if (s.over) scrollTo(0, 0); }
function reveal(s, ui) {
  const ev = s.last.ev; let run = 0;
  App.play(() => {
    if (!ui.rev || !el('grid')) return false;
    const i = ui.i; if (i >= ev.length) { finish(s, ui); return false; }
    const e = ev[i], [a, b] = chainOf(s, i), t = s.tiles[e.n], lamp = !t && b > a, speed = ui.fast ? .4 : 1;
    if (i === a) {
      clearFx(); document.querySelector('.game.board .balls .now')?.classList.remove('now');
      const q = el('b' + e.slot); q.textContent = p2(e.n); q.classList.add('in', 'now'); if (t) q.classList.add('hit');
      el('cnt').textContent = `Tonight, ${e.slot + 1} of 27 drawn`;
    }
    const c = el('c' + e.n); c.classList.add('lit'); if (t || lamp) c.classList.add('hot');
    c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    if (e.from != null && e.from !== e.n) el('fx').firstChild.insertAdjacentHTML('beforeend', arrow(e.from, e.n));
    bubble(e.n, e.p, sum(ev.slice(a, i + 1)) >= 50, e.from);
    if (t || lamp && i === b) { ui.msg = chainMsg(s, a, i); el('msg').innerHTML = ui.msg; }
    ui.i = i + 1; run = sum(ev.slice(0, i + 1));
    $('#st-cash b').textContent = money(cashNow(s, ui)); $('#st-earn b').textContent = el('sofar').textContent = money(run);
    if (i === ev.length - 1) return 1300 * speed;
    if (!t && !lamp) return 130 * speed;
    return (i < b ? Math.max(70, 300 - 18 * (i - a)) : b > a ? 1000 : 420) * speed;
  }, 130);
}

/* ---------- hover preview while placing ---------- */
function preview(s, ui, n) {
  document.querySelectorAll('.game.board .reach,.game.board .src,.game.board .aim').forEach(c => c.classList.remove('reach', 'src', 'aim'));
  if (!ui.mode || s.phase !== 'day' || n == null) return;
  const h = el('hint'); el('c' + n).classList.add('aim'); const tap = touch ? ' Tap it again to confirm.' : '';
  if (ui.mode === 'lamp') { h.textContent = (s.tiles[n] ? `If ${p2(n)} falls, the ${T[s.tiles[n].k].n} goes off two extra times.` : `If ${p2(n)} falls, it pays ${money(12 * s.week)}.`) + tap; return; }
  if (s.tiles[n]) { h.textContent = `${p2(n)} already holds a ${T[s.tiles[n].k].n}. Choose an empty number.`; return; }
  const t = { ...s.tiles }; if (ui.mode === 'move') { t[n] = t[ui.sel]; delete t[ui.sel]; } else t[n] = { k: s.shop[ui.offer], x: 0 };
  reach(t, n).forEach(m => m !== n && el('c' + m).classList.add('reach')); incoming(t, n).forEach(m => el('c' + m).classList.add('src'));
  h.textContent = `${p2(n)}: ${ties(t, n) || T[t[n].k].t}${tap}`;
}
const now = () => { const s = App.debug.S.board; return location.hash === '#board' && s && el('grid') ? [s, App.debug.ui] : null; };
const over = e => { const c = e.target.closest?.('.game.board .cell'), g = c && now(); if (!g) return; if (e.type === 'focusin') { document.querySelector('.game.board .cell[tabindex="0"]')?.setAttribute('tabindex', -1); c.tabIndex = 0; g[1].foc = +c.dataset.v; } if (g[1].mode && !touch) preview(...g, +c.dataset.v); };
document.addEventListener('mouseover', over); document.addEventListener('focusin', over);
document.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
document.addEventListener('keydown', e => {
  const g = now(); if (!g) return; const [s, ui] = g; touch = false;
  if (e.key === 'Escape' && (ui.mode || ui.sel != null)) { clear(ui); App.render(); return; }
  const c = document.activeElement; if (!c?.classList.contains('cell')) return;
  const n = +c.dataset.v, m = { ArrowLeft: n % 10 ? n - 1 : n, ArrowRight: n % 10 < 9 ? n + 1 : n, ArrowUp: n > 9 ? n - 10 : n, ArrowDown: n < 90 ? n + 10 : n }[e.key];
  if (m != null) { e.preventDefault(); el('c' + m).focus(); }
});

/* ---------- actions ---------- */
function clear(ui) { ui.mode = ui.sel = ui.offer = ui.tap = null; ui.note = ''; }
const toBoard = () => { const r = el('grid').getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) scrollBy({ top: r.top - 10, behavior: App.calm() ? 'auto' : 'smooth' }); };
function hang(s, ui, n) { C.boardLamp(s, n); clear(ui); ui.note = `Lantern hung on ${p2(n)}`; App.say(ui.note); App.update(); }
const acts = {
  offer(s, ui, v) {
    const k = s.shop[v], again = ui.mode === 'place' && ui.offer === +v; clear(ui);
    if (!again && k) { const c = C.price(s, k); if (s.cash < c) { ui.note = `You need ${money(c - s.cash)} more for the ${T[k].n}`; App.say(ui.note); } else { ui.mode = 'place'; ui.offer = +v; } }
    App.render(); if (ui.mode) toBoard();
  },
  cell(s, ui, v) {
    const n = +v; if (s.phase !== 'day') return;
    if (ui.mode) {
      const ok = ui.mode === 'lamp' || !s.tiles[n];
      if (ui.mode === 'move' && n === ui.sel) { clear(ui); return App.render(); }
      if (!ok || touch && ui.tap !== n) { ui.tap = n; return preview(s, ui, n); }
      if (ui.mode === 'lamp') return hang(s, ui, n);
      const mv = ui.mode === 'move', k = mv ? s.tiles[ui.sel].k : s.shop[ui.offer];
      if (mv ? !C.boardMove(s, ui.sel, n) : !C.boardBuy(s, ui.offer, n)) return;
      clear(ui); ui.note = `${T[k].n} ${mv ? 'moved to' : 'placed on'} ${p2(n)}`; App.say(ui.note); App.update(); const c = el('c' + n); c.classList.add('bump'); return;
    }
    const same = ui.sel === n; clear(ui); if (!same) ui.sel = n; App.render();
  },
  move(s, ui) { ui.mode = 'move'; App.render(); },
  hang(s, ui) { hang(s, ui, ui.sel); },
  num(s, ui, v) { if (s.phase === 'day') hang(s, ui, +v); },
  lampmode(s, ui) { const on = ui.mode === 'lamp'; clear(ui); if (!on) ui.mode = 'lamp'; App.render(); if (!on) toBoard(); },
  cancel(s, ui) { clear(ui); App.render(); },
  roll(s, ui) { clear(ui); if (C.boardRoll(s)) App.update(); },
  run(s, ui) {
    if (Date.now() - stamp < 400) return; clear(ui); if (!C.boardDraw(s)) return; stamp = Date.now();
    if (App.calm()) { App.update(); return finish(s, ui); }
    ui.rev = true; ui.i = 0; ui.msg = ''; App.update(); clearFx(); if (innerWidth < 1000) scrollBy({ top: el('grid').getBoundingClientRect().top - 8, behavior: 'smooth' }); reveal(s, ui);
  },
  skip(s, ui) { if (Date.now() - stamp > 400) finish(s, ui); },
  fast(s, ui, v, b) { ui.fast = !ui.fast; b.classList.toggle('on', ui.fast); b.setAttribute('aria-pressed', ui.fast); },
  next(s, ui) { if (Date.now() - stamp < 400) return; clear(ui); const was = s.last.total; if (C.boardNext(s)) { s.was = was; stamp = Date.now(); App.update(); if (innerWidth < 1000) scrollTo(0, 0); } },
};
App.add('board', {
  name: 'The Hundred Board', fresh: C.boardNew, view, acts,
  blurb: 'Turn the numbers 00 to 99 into a machine of tea stalls, loudspeakers and roosters, then watch 27 results set it off.',
  help: ['Buy tiles and place them on numbers. Tonight 27 results fall on the board.',
    'An empty number pays 1k₫ when it falls. A tile pays more, and some tiles set off others.',
    `One tile can go off at most ${C.BOARD.cap} times a night. Each tile you own makes the next one dearer.`,
    'You may move one tile a day for free. Click a tile to see what it connects to.',
    'Hang one lantern a day. If its number falls, a tile there goes off two extra times, and an empty number pays a bonus that grows each week.',
    `Rent is due after the draw on day 7: ${list(C.BOARD.rent.map(money))}. Pay all four to win.`],
  stats: (s, ui) => { const last = s.hist.length && s.phase === 'day' ? 'Earned last night' : 'Earned tonight'; return [['Cash', money(cashNow(s, ui)), 'st-cash'], ['Rent on day 7', money(C.BOARD.rent[s.week - 1])], [last, money(s.phase === 'result' ? sum(shown(s, ui)) : s.was ?? 0), 'st-earn']]; },
});
})();
