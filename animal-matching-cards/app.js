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
    return `<div class="rival ${p.i === g.turn && !g.over ? 'on' : ''}">${Art.pic(p.parts)}<div><b>${p.name}</b><small class="${b.n > 2 ? 'hot' : ''}">${status(p.parts)}</small></div><div class="minis">${SHOW.map(k => `<div class="mini ${matched(p.parts, k) ? 'ok' : ''} ${fresh(g, p, k) ? 'new flip' : ''}" style="--c:${Art.SKIN[p.parts[k]][0]}" role="img" aria-label="${thing(k, p.parts[k])}" title="${AN[p.parts[k]]} ${low(PN[k])}">${Art.part(k, p.parts[k])}</div>`).join('')}</div></div>`;
  }).join('')}</section>`;
}

/* ---------- the middle: a face-down and a face-up pile for each part ---------- */
function piles(g) {
  const mine = g.turn === ME && g.phase === 'draw', p = g.players[ME], off = mine ? '' : 'disabled';
  return `<div class="zone row ${mine ? 'live' : ''}">${SHOW.map(k => {
    const a = C.top(g, k), n = C.count(C.having(p, k, a), a), left = g.deck[k].length;
    return `<div><button class="back" id="dk-${k}" data-a="draw" data-v="${k}" ${off} aria-label="Draw from the ${low(PN[k])} pile, ${left} left" title="${left ? `${left} left` : 'Empty. The next draw shuffles the face-up cards back in, except the top one'}"><span class="num">${left}</span>${Art.icon(k).replace(/#e0304e/g, '#ffd34d').replace(/#2b234033/g, '#ffffff55')}${PN[k]}</button>
<button class="card ${n > 1 ? 'pair' : ''}" id="up-${k}" data-a="grab" data-v="${k}" data-try="${k} ${a}" style="--c:${Art.SKIN[a][0]}" ${off} aria-label="Take the face-up ${thing(k, a)}">${mine ? tag(n) : ''}${Art.part(k, a)}<b>${AN[a]}</b></button></div>`;
  }).join('')}</div>`;
}
function ending(g) {
  const w = g.players[g.over.who], x = a_an(low(AN[g.over.a]));
  return `<div class="zone end">${w.bot ? Art.pic(w.parts) : ''}<h2>${w.bot ? `${w.name} made ${x} first` : `You made ${x}!`}</h2><button class="btn" id="again" data-a="again">Play again</button></div>`;
}
const did = g => { const l = g.last, p = l && g.players[l.who]; return l ? `${p.bot ? p.name : 'You'} ${l.from === 'up' ? 'took' : 'drew'} the ${thing(l.part, l.a)}` : ''; };
function headline(g) {
  const p = C.me(g); if (g.over) return p.bot ? 'Game over' : 'You win';
  return p.bot ? `${p.name}'s turn` : 'Your turn: pick a card';
}
// The card that was just taken, by this player
const fresh = (g, p, k) => g.last?.who === p.i && g.last.part === k;

/* ---------- page ---------- */
function render() {
  const id = document.activeElement?.id, g = S.g, p = g.players[ME];
  $('#top').innerHTML = `<h1>Animal Matching Cards</h1><div class="seg" role="group" aria-label="Rivals"><span>Rivals</span>${[1, 2, 3].map(n => `<button id="n${n}" data-a="rivals" data-v="${n}" class="${S.rivals === n ? 'on' : ''}" aria-pressed="${S.rivals === n}">${n}</button>`).join('')}</div><button class="chip" id="new" data-a="again">New game</button>`;
  $('#main').innerHTML = `${rivals(g)}<div class="table">
<section class="you ${pop ? 'pop' : ''}" aria-label="Your animal"><div id="mine">${Art.pic(p.parts)}</div><h2 id="stat">${status(p.parts)}</h2><p>Your animal</p></section>
<div class="turn"><h2>${headline(g)}</h2><p>${did(g)}</p></div>${g.over ? ending(g) : piles(g)}
<section class="hand row" aria-label="Your cards">${SHOW.map(k => card(k, p.parts[k], `${matched(p.parts, k) ? 'ok' : ''} ${fresh(g, p, k) ? 'new flip' : ''}`, fresh(g, p, k) ? '<span class="tag">New</span>' : '')).join('')}</section></div>
<p class="rules">Each turn, take one face-down or face-up card. It always replaces your card for that part, which goes face up on its pile. There is only one of each card. First to four cards of one animal wins.</p>`;
  pop = false; shown = undefined; if (id) document.getElementById(id)?.focus({ preventScroll: true });
}
// Pointing at a card you could take shows your animal with it on
function preview(t) {
  const el = $('#mine'), g = S.g; if (!el || !g) return; const [k, a] = t ? t.split(' ') : [], p = g.players[ME].parts, q = t ? { ...p, [k]: a } : p;
  el.innerHTML = Art.pic(q); $('#stat').textContent = status(q);
}

/* ---------- running the game ---------- */
function flow() {
  clearTimeout(timer); save(); render(); const g = S.g; $('#say').textContent = g.over ? $('.end h2').textContent : `${did(g)}. ${headline(g)}`;
  if (!g.over && C.me(g).bot) timer = setTimeout(() => { C.bot(g); flow(); }, 1500);
}
function deal() {
  S.g = C.create(Math.floor(Math.random() * 2 ** 31), [{ name: 'You' }, ...NAMES.slice(0, S.rivals).map(name => ({ name, bot: true }))]); flow();
}
const act = {
  rivals(v) { S.rivals = +v; deal(); }, again: deal,
  draw(v) { if (C.draw(S.g, v)) { pop = true; flow(); } },
  grab(v) { if (C.grab(S.g, v)) { pop = true; flow(); } },
};
function boot() {
  const start = d => {
    S = { ...S, ...load(), ...(d?.S || {}) }; if (S.g?.v === 2) flow(); else deal();
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, v } = b.dataset;
      if (['draw', 'grab'].includes(a) && S.g.turn !== ME) return; act[a](v);
    });
    const hover = e => { if (e.pointerType === 'touch') return; const b = e.target.closest?.('[data-try]'), t = b && !b.disabled ? b.dataset.try : undefined; if (t !== shown) preview(shown = t); };
    document.addEventListener('pointerover', hover); document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hover(e); });
  };
  const h = window.claude?.hot; h?.snapshot?.(() => ({ S })); h?.ready ? h.ready(start) : start(h?.data ?? {});
}
return { boot, debug: { get S() { return S; }, flow } };
})();
