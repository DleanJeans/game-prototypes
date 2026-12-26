// The page. All rules live in core.js, all drawing in art.js.
const App = (() => {
const C = Core, KEY = 'animal-matching-cards-1', AN = C.ANIMALS, PN = C.PART_NAME;
// Left to right as on the drawn animal, which faces right
const SHOW = [...C.PARTS].reverse(), NAMES = ['Moss', 'Biscuit', 'Dynamo'];
let S = { rivals: 2, g: null }, timer = null, pop = false, shown;
const $ = q => document.querySelector(q);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const low = t => t.toLowerCase();
const thing = (k, a) => `${low(AN[a])} ${low(PN[k])}`;
const a_an = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t;
const status = parts => { const b = C.best(parts); return b.n > 1 ? `${b.n} of 4 ${low(AN[b.a])}` : 'No match'; };
const matched = (parts, k) => C.count(parts, parts[k]) > 1;
const ME = 0;

/* ---------- cards ---------- */
const card = (k, a, cls = '', more = '') => `<div class="card ${cls}" style="--c:${Art.SKIN[a][0]}">${more}${Art.part(k, a)}<b>${AN[a]}</b></div>`;
const tag = n => n > 1 ? `<span class="tag">${n} of 4</span>` : '';

function rivals(g) {
  const rs = g.players.filter(p => p.bot);
  return `<section class="rivals" style="--n:${rs.length}" aria-label="Rivals">${rs.map(p => {
    const b = C.best(p.parts);
    return `<div class="rival ${p.i === g.turn && !g.over ? 'on' : ''}">${Art.pic(p.parts)}<div><b>${p.name}</b><small class="${b.n > 2 ? 'hot' : ''}">${status(p.parts)}</small></div><div class="minis">${SHOW.map(k => `<div class="mini ${matched(p.parts, k) ? 'ok' : ''}" style="--c:${Art.SKIN[p.parts[k]][0]}" role="img" aria-label="${thing(k, p.parts[k])}" title="${AN[p.parts[k]]} ${low(PN[k])}">${Art.part(k, p.parts[k])}</div>`).join('')}</div></div>`;
  }).join('')}</section>`;
}

/* ---------- the middle: piles, or the card you just drew beside yours ---------- */
function piles(g) {
  const mine = g.turn === ME && g.phase === 'draw', p = g.players[ME], off = mine ? '' : 'disabled';
  return `<div class="zone row ${mine ? 'live' : ''}">${SHOW.map(k => {
    const a = C.top(g, k), n = C.count(C.having(p, k, a), a), left = g.deck[k].length, peek = g.phase === 'keep' && g.drawn.part === k;
    return `<div class="over"><button class="back" id="dk-${k}" data-a="draw" data-v="${k}" ${off} aria-label="Draw from the ${low(PN[k])} pile, ${left} left" title="${left ? `${left} left` : 'Empty. The next draw shuffles the face-up cards back in, except the top one'}"><span class="num">${left}</span>${Art.icon(k).replace(/#e0304e/g, '#ffd34d').replace(/#2b234033/g, '#ffffff55')}${PN[k]}</button>
<button class="card ${n > 1 ? 'pair' : ''}" id="up-${k}" data-a="grab" data-v="${k}" data-try="${k} ${a}" style="--c:${Art.SKIN[a][0]}" ${off} aria-label="Take the face-up ${thing(k, a)}">${mine ? tag(n) : ''}${Art.part(k, a)}<b>${AN[a]}</b></button>${peek ? `<div class="peek flip">${card(k, g.drawn.a)}</div>` : ''}</div>`;
  }).join('')}</div>`;
}
function pick(g) {
  const { part: k, a } = g.drawn, p = g.players[ME], old = p.parts[k];
  const one = (c, cls, label, v, btn) => `<div>${card(k, c, cls, tag(C.count(C.having(p, k, c), c))).replace('<b>', `<b><small>${label}</small>`)}<button class="btn ${btn}" id="pick-${v}" data-a="choose" data-v="${v}" ${v ? `data-try="${k} ${a}"` : ''} aria-label="${v ? 'Take' : 'Keep'} the ${thing(k, c)}">${v ? 'Take' : 'Keep'}</button></div>`;
  return `<div class="zone pick">${one(a, 'flip', 'New', 1, '')}${one(old, '', 'Yours', 0, 'w')}</div>`;
}
function ending(g) {
  const w = g.players[g.over.who], x = a_an(low(AN[g.over.a]));
  return `<div class="zone end">${w.bot ? Art.pic(w.parts) : ''}<h2>${w.bot ? `${w.name} made ${x} first` : `You made ${x}!`}</h2><button class="btn" id="again" data-a="again">Play again</button></div>`;
}
const did = (g, l) => { const who = g.players[l.who].bot ? g.players[l.who].name : 'You'; return `${who} ${l.did === 'kept' ? `passed on the ${thing(l.part, l.a)}` : `took the ${thing(l.part, l.a)}`}`; };
function headline(g) {
  const p = C.me(g); if (g.over) return g.players[g.over.who].bot ? 'Game over' : 'You win';
  if (!p.bot) return g.phase === 'keep' ? `You drew ${low(PN[g.drawn.part])}` : 'Your turn: pick a card';
  return g.phase === 'keep' ? `${p.name} drew the ${thing(g.drawn.part, g.drawn.a)}` : g.last ? did(g, g.last) : `${p.name} goes first`;
}

/* ---------- page ---------- */
function render() {
  const id = document.activeElement?.id, g = S.g, p = g.players[ME], picking = g.turn === ME && g.phase === 'keep';
  $('#top').innerHTML = `<h1>Animal Matching Cards</h1><div class="seg" role="group" aria-label="Rivals"><span>Rivals</span>${[1, 2, 3].map(n => `<button id="n${n}" data-a="rivals" data-v="${n}" class="${S.rivals === n ? 'on' : ''}" aria-pressed="${S.rivals === n}">${n}</button>`).join('')}</div><button class="chip" id="new" data-a="again">New game</button>`;
  $('#main').innerHTML = `<div class="${picking ? 'picking' : ''}">${rivals(g)}<div class="table">
<section class="you ${pop ? 'pop' : ''}" aria-label="Your animal"><div id="mine">${Art.pic(p.parts)}</div><h2 id="stat">${status(p.parts)}</h2><p>Your animal</p></section>
<h2 class="turn">${headline(g)}</h2>${g.over ? ending(g) : picking ? pick(g) : piles(g)}
<section class="hand row" aria-label="Your cards">${SHOW.map(k => card(k, p.parts[k], matched(p.parts, k) ? 'ok' : '')).join('')}</section></div>
<p class="rules">Draw a face-down card, then take it or keep yours. Or grab a face-up card, which swaps straight in. First to four cards of one animal wins.</p></div>`;
  pop = false; shown = undefined; if (id) document.getElementById(id)?.focus({ preventScroll: true });
}
// Pointing at a card you could take shows your animal with it on
function preview(t) {
  const el = $('#mine'), g = S.g; if (!el || !g) return; const [k, a] = t ? t.split(' ') : [], p = g.players[ME].parts, q = t ? { ...p, [k]: a } : p;
  el.innerHTML = Art.pic(q); $('#stat').textContent = status(q);
}

/* ---------- running the game ---------- */
function flow() {
  clearTimeout(timer); save(); render(); const g = S.g; $('#say').textContent = g.over ? $('.end h2').textContent : headline(g);
  if (!g.over && C.me(g).bot) timer = setTimeout(() => { C.bot(g); flow(); }, g.phase === 'keep' ? 1100 : 900);
}
function deal() {
  S.g = C.create(Math.floor(Math.random() * 2 ** 31), [{ name: 'You' }, ...NAMES.slice(0, S.rivals).map(name => ({ name, bot: true }))]); flow();
}
const act = {
  rivals(v) { S.rivals = +v; deal(); }, again: deal,
  draw(v) { if (C.draw(S.g, v)) flow(); },
  grab(v) { if (C.grab(S.g, v)) { pop = true; flow(); } },
  choose(v) { if (C.choose(S.g, v === '1')) { pop = v === '1'; flow(); } },
};
function boot() {
  const start = d => {
    S = { ...S, ...load(), ...(d?.S || {}) }; if (S.g?.v === 1) flow(); else deal();
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, v } = b.dataset;
      if (['draw', 'grab', 'choose'].includes(a) && S.g.turn !== ME) return; act[a](v);
    });
    const hover = e => { if (e.pointerType === 'touch') return; const b = e.target.closest?.('[data-try]'), t = b && !b.disabled ? b.dataset.try : undefined; if (t !== shown) preview(shown = t); };
    document.addEventListener('pointerover', hover); document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hover(e); });
  };
  const h = window.claude?.hot; h?.snapshot?.(() => ({ S })); h?.ready ? h.ready(start) : start(h?.data ?? {});
}
return { boot, debug: { get S() { return S; }, flow } };
})();
