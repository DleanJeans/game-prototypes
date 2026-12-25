// Shared shell. Each game calls App.add(id, def). See CONTRACT.md.
const App = (() => {
const games = {}, order = ['rig', 'book', 'board'], C = Core;
let S = {}, ui = {}, cur = '', timer = null;
const $ = s => document.querySelector(s);
const p2 = n => String(n).padStart(2, '0');
// v is in thousands of dong. The sign goes last, as in Vietnam: 580k₫, 12.5m₫, 12b₫, 12t₫
const money = v => { const n = Math.abs(v), s = v < 0 ? '−' : '', f = (x, u) => s + x.toLocaleString('en-US', { maximumFractionDigits: x < 100 ? 1 : 0 }) + u + '₫'; return n >= 1e10 ? f(n / 1e9, 't') : n >= 1e7 ? f(n / 1e6, 'b') : n >= 1e4 ? f(n / 1000, 'm') : f(Math.round(n), 'k'); };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const say = t => { $('#say').textContent = t; };
const save = () => { try { localStorage.setItem('lotto-proto-1', JSON.stringify(S)); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem('lotto-proto-1')) || {}; } catch { return {}; } };
const seed = () => Math.floor(Math.random() * 2 ** 31);
// Runs fn(step) every ms until it returns false. Only one runs at a time.
function play(fn, ms) { clearTimeout(timer); const go = i => { const r = fn(i); if (r !== false) timer = setTimeout(go, typeof r === 'number' ? r : ms, i + 1); }; go(0); }
const stop = () => { clearTimeout(timer); timer = null; };
// The notebook of how past dreams came true. mark = number to highlight. Clicking a number calls action `act`.
function notebook(s, { act = 'num', mark = [], on = true } = {}) {
  const tab = ui.tab || 'dream', dream = tab === 'dream', key = h => dream ? C.DREAMS[h.dream][1] : h.prev;
  const rows = s.hist.filter(h => h.w === s.week).slice(-6), now = dream ? C.dreamNum(s) : s.prev, done = s.phase === 'result';
  const past = done ? null : now, last = rows.length;
  return `<div class="tabs"><button class="chip ${dream ? 'on' : ''}" id="tab-d" data-a="_tab" data-v="dream">Dreams</button><button class="chip ${dream ? '' : 'on'}" id="tab-l" data-a="_tab" data-v="last">Last special</button></div>
<p class="mute" style="font-size:14px;margin-bottom:6px">${dream ? 'One way of reading dreams keeps coming true. It changes every Monday.' : 'One reading of last night\'s special keeps coming back. It changes every Monday.'}</p>
<table class="note"><tr><th>${dream ? 'Dream' : 'Special'}</th>${C.READ.map(r => `<th>${r.name}</th>`).join('')}</tr>
${rows.map(h => `<tr><td>${dream ? C.DREAMS[h.dream][0].replace(/^(a|your) /, '') + ', ' : ''}${p2(key(h))}</td>${C.READ.map(r => { const y = h.res.includes(r.f(key(h))); return `<td class="${y ? 'y' : 'x'}">${y ? '✓' : 'miss'}<span style="font-size:13px"> ${p2(r.f(key(h)))}</span></td>`; }).join('')}</tr>`).join('')}
${past == null ? '' : `<tr><td><b>${dream ? C.DREAMS[s.dream][0].replace(/^(a|your) /, '') + ', ' : ''}${p2(now)}</b></td>${C.READ.map((r, i) => { const n = r.f(now); return `<td><button class="big ${mark.includes(n) ? 'sel' : ''}" id="rd-${tab}-${i}" data-a="${act}" data-v="${n}" ${on ? '' : 'disabled'} aria-label="${r.name}: ${p2(n)}">${p2(n)}</button></td>`; }).join('')}</tr>`}</table>`;
}
function endCard(s, win, lose) { return s.over ? `<section class="paper end ${s.over === 'win' ? 'gt' : 'rt'}"><h2>${s.over === 'win' ? 'You made it' : 'The run is over'}</h2><p>${s.over === 'win' ? win : lose}</p><button class="btn" id="again" data-a="_new">Start a new run</button></section>` : ''; }
function header() {
  const g = games[cur], s = S[cur];
  if (!g) { $('#top').innerHTML = '<h1>Lotto prototypes</h1>'; return; }
  $('#top').innerHTML = `<button class="home" id="home" data-a="_home">All games</button><h1>${g.name}</h1><div class="days"><b>Week ${s.week} of 4</b>${[1, 2, 3, 4, 5, 6, 7].map(d => `<i class="${d < s.day ? 'p' : d === s.day ? 'n' : ''}">${d}</i>`).join('')}</div><div class="stats">${g.stats(s, ui).map(([a, b, c]) => `<div${c ? ` id="${c}"` : ''}><small>${a}</small><b>${b}</b></div>`).join('')}</div>`;
}
function homePage() {
  const live = id => S[id] && !S[id].over && (S[id].week > 1 || S[id].day > 1);
  return `<p class="intro">Three takes on the same nightly draw. Rent is due every seven days, and last night's dream may be worth money. All of it is pretend.</p>
<div class="street">${order.map((id, i) => `<button data-a="_go" data-v="${id}" aria-label="Play ${games[id].name}">${Art.house(i)}</button>`).join('')}</div>
<div class="signs">${order.map((id, i) => `<div><button class="pic" data-a="_go" data-v="${id}" tabindex="-1" aria-hidden="true">${Art.house(i)}</button><h2>${games[id].name}</h2><p>${games[id].blurb}</p><button class="btn" id="go-${id}" data-a="_go" data-v="${id}">${live(id) ? `Continue, week ${S[id].week} day ${S[id].day}` : 'Play'}</button></div>`).join('')}</div>`;
}
function render() {
  const id = document.activeElement?.id, y = scrollY; header();
  if (!games[cur]) $('#main').innerHTML = homePage();
  else { const g = games[cur], s = S[cur]; $('#main').innerHTML = `<div class="game ${cur}">${g.view(s, ui)}</div><details class="help" id="help" ${ui.help ? 'open' : ''}><summary>How to play</summary><ul>${g.help.map(h => `<li>${h}</li>`).join('')}</ul></details><div class="foot"><button class="chip" id="restart" data-a="_ask">${ui.ask ? 'Yes, drop this run' : 'Start over'}</button>${ui.ask ? '<button class="chip" id="keep" data-a="_keep">Keep playing</button>' : ''}<span>Run number ${s.seed}</span></div>`; }
  if (id) document.getElementById(id)?.focus({ preventScroll: true });
  scrollTo(0, y);
}
const update = () => { save(); render(); };
function fresh(id, sd) { stop(); S[id] = games[id].fresh(sd ?? seed()); ui = { help: false }; }
function show() { stop(); const h = location.hash.slice(1); cur = games[h] ? h : ''; ui = {}; if (cur && S[cur] && games[cur].fix) S[cur] = games[cur].fix(S[cur]); if (cur && !S[cur]) { fresh(cur); ui.help = true; } render(); scrollTo(0, 0); }
const own = {
  _home() { location.hash = ''; }, _go(v) { location.hash = v; }, _tab(v) { ui.tab = v; render(); },
  _ask() { if (ui.ask) { fresh(cur); update(); scrollTo(0, 0); } else { ui.ask = true; render(); } }, _keep() { ui.ask = false; render(); }, _new() { fresh(cur); update(); scrollTo(0, 0); },
};
function boot() {
  const start = d => {
    S = { ...load(), ...(d?.S || {}) }; addEventListener('hashchange', show); show();
    document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || b.tagName === 'FORM') return; const a = b.dataset.a; if (own[a]) return own[a](b.dataset.v); const f = games[cur]?.acts[a]; if (f) { ui.ask = false; f(S[cur], ui, b.dataset.v, b); } });
    document.addEventListener('submit', e => { e.preventDefault(); const a = e.target.dataset.a, f = games[cur]?.acts[a]; if (f) f(S[cur], ui, new FormData(e.target).get('v'), e.target); });
    document.addEventListener('toggle', e => { if (e.target.id === 'help') ui.help = e.target.open; }, true);
  };
  const h = window.claude?.hot; h?.snapshot?.(() => ({ S })); h?.ready ? h.ready(start) : start(h?.data ?? {});
}
return { add: (id, g) => { games[id] = g; }, boot, render, update, header, play, stop, calm, say, money, p2, notebook, endCard, $, debug: { get S() { return S; }, get ui() { return ui; }, fresh: (id, sd) => { fresh(id, sd); update(); } } };
})();
