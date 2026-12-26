// The page. All rules live in core.js, all drawing in art.js.
const App = (() => {
const C = Core, KEY = 'animal-matching-cards-1', SITE = 'https://dleanjeans.github.io/game-prototypes/animal-matching-cards/';
// Left to right as on the drawn animal, which faces right
const SHOW = [...C.PARTS].reverse(), NAMES = ['Moss', 'Biscuit', 'Dynamo'], SEATS = 4;
let S = { rivals: 2, animals: C.KINDS.length, goal: 1, g: null, lang: null, name: '', sound: true, won: {} }, timer = null, pop = false, shown, busy = false;
let prize = null; // what the last finished game earned
let net = null; // the online room this page is in, or null when playing against bots
const $ = q => document.querySelector(q);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); // names come from other people
const game = () => net ? net.g : S.g, seat = () => net ? net.seat : 0;

/* ---------- words ---------- */
const lang = () => S.lang || ((navigator.languages?.[0] || navigator.language || 'en').toLowerCase().startsWith('vi') ? 'vi' : 'en');
let T = TEXT.en;
function speak() { T = TEXT[lang()]; document.documentElement.lang = lang(); document.title = T.title; }
const low = t => t.toLowerCase(), AN = a => T.animals[a], PN = k => T.parts[k];
const thing = (k, a) => T.thing(low(PN(k)), low(AN(a)));
const status = parts => { const b = C.best(parts); return b.n > 1 ? T.of4(b.n, low(AN(b.a))) : T.noMatch; };
const matched = (parts, k) => C.count(parts, parts[k]) > 1;
const who = p => p.i === seat() ? T.you : p.name + (p.left ? ` (${T.bot})` : '');

/* ---------- cards ---------- */
const label = a => `<b class="${AN(a).length > 9 ? 'long' : ''}">${AN(a)}</b>`;
const card = (k, a, cls = '', more = '', id = '') => `<div class="card ${cls}" ${id && `id="${id}"`} style="--c:${Art.SKIN[a][0]}">${more}${Art.part(k, a)}${label(a)}</div>`;
const back = k => `${Art.icon(k).replace(/#e0304e/g, '#ffd34d').replace(/#2b234033/g, '#ffffff55')}${PN(k)}`;
const tag = n => n > 1 ? `<span class="tag">${T.of4(n)}</span>` : '';

// Animals already built, when a game needs more than one
const slots = (g, p) => g.goal > 1 ? `<div class="slots" role="img" aria-label="${p.done.length} / ${g.goal}">${Array.from({ length: g.goal }, (_, i) => { const a = p.done[i]; return `<span class="${a ? 'full' : ''}">${a ? Art.pic({ head: a, body: a, front: a, hind: a }) : ''}</span>`; }).join('')}</div>` : '';
function rivals(g) {
  const n = g.players.length, rs = g.players.slice(1).map((_, i) => g.players[(seat() + 1 + i) % n]); // in the order they play after you
  return `<section class="rivals r${rs.length}" style="--n:${rs.length}" aria-label="${T.rivals}">${rs.map(p => {
    const b = C.best(p.parts);
    return `<div class="rival ${p.i === g.turn && !g.over ? 'on' : ''}">${Art.pic(p.parts)}<div><b class="name">${esc(who(p))}</b><small class="${b.n > 2 ? 'hot' : ''}">${status(p.parts)}</small>${slots(g, p)}</div><div class="minis">${SHOW.map(k => card(k, p.parts[k], `${matched(p.parts, k) ? 'ok' : ''} ${fresh(g, p, k) ? 'new' : ''}`, '', `at-${p.i}-${k}`)).join('')}</div></div>`;
  }).join('')}</section>`;
}

/* ---------- the middle: a face-down and a face-up pile for each part ---------- */
function piles(g) {
  const mine = g.turn === seat() && g.phase === 'draw', p = g.players[seat()], off = mine ? '' : 'disabled';
  return `<div class="zone row ${mine ? 'live' : ''}">${SHOW.map(k => {
    const a = C.top(g, k), n = C.count(C.having(p, k, a), a), left = g.deck[k].length;
    return `<div><button class="back" id="dk-${k}" data-a="draw" data-v="${k}" ${off} aria-label="${T.drawFrom(low(PN(k)), left)}" title="${T.left(left)}"><span class="num">${left}</span>${back(k)}</button>
<button class="card ${n > 1 ? 'pair' : ''}" id="up-${k}" data-a="grab" data-v="${k}" data-try="${k} ${a}" style="--c:${Art.SKIN[a][0]}" ${off} aria-label="${T.take(thing(k, a))}">${mine ? tag(n) : ''}${Art.part(k, a)}${label(a)}</button></div>`;
  }).join('')}</div>`;
}
const gameId = g => g.gid || String(g.seed);
function ending(g) {
  const w = g.players[g.over.who], x = T.one(low(AN(g.over.a))), mine = w.i === seat();
  const next = net && !net.host ? `<p>${T.waitAgain}</p>` : `<button class="btn" id="again" data-a="again">${T.again}</button>${net ? `<button class="chip" id="settings" data-a="settings">${T.settings}</button>` : ''}`;
  return `<div class="zone end">${mine ? '' : Art.pic(w.parts)}<h2>${esc(g.goal > 1 ? T[mine ? 'iBuilt' : 'theyBuilt'](who(w), g.goal) : mine ? T.iMade(x) : T.theyMade(who(w), x))}</h2>${prize?.a.length && prize.id === gameId(g) ? `<p class="prize">${T.newBadge(prize.a.map(a => low(AN(a))).join(', '), got(), C.KINDS.length)}</p>` : ''}${next}</div>`;
}
const did = g => { const l = g.last; return l?.built ? T.built(who(g.players[l.who]), T.one(low(AN(l.built)))) : l ? T[l.from === 'up' ? 'took' : 'drew'](who(g.players[l.who]), thing(l.part, l.a)) : ''; };
function headline(g) {
  if (g.over) return g.over.who === seat() ? T.win : T.over;
  return g.turn === seat() ? T.myTurn : T.turnOf(who(C.me(g)));
}
// The card that was just taken, by this player
const fresh = (g, p, k) => g.last?.who === p.i && g.last.part === k && !g.last.built;

/* ---------- page ---------- */
const stepper = (id, name, n, lo, hi) => `<div class="seg" role="group" aria-label="${name}"><span>${name}</span><button data-a="${id}" id="${id}-less" data-v="-1" aria-label="${T.fewer}" ${n <= lo ? 'disabled' : ''}>−</button><b id="${id}-n">${n}</b><button data-a="${id}" id="${id}-more" data-v="1" aria-label="${T.more}" ${n >= hi ? 'disabled' : ''}>+</button></div>`;
const speech = () => `<button class="chip" id="lang" data-a="lang" lang="${lang() === 'vi' ? 'en' : 'vi'}" aria-label="${T.other}" title="${T.other}">${T.short}</button>`;
const extras = () => `<button class="chip icon" id="sound" data-a="sound" aria-label="${T.sound}" aria-pressed="${S.sound}" title="${T.sound}"><svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="${S.sound ? 'M16 8.5q3 3.5 0 7M18.5 5.5q6 6.5 0 13' : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>${speech()}<button class="chip" id="open-badges" data-a="badges" aria-label="${T.badges}: ${got()} / ${C.KINDS.length}" title="${T.badges}"><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3q0 6 5 6M17 5h4q0 6-5 6M12 14v4M8 20.5h8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${got()}/${C.KINDS.length}</button>`;
const got = () => C.KINDS.filter(a => S.won[a]).length;
// Published on claude.ai the page may not connect to other browsers, so there the button is a link to the public site
const caged = () => !!window.claude || /claude/.test(location.hostname);
function bar() {
  if (net) return `<h1>${T.title}</h1>${net.code ? `<b class="code">${T.room} ${net.code}</b>` : ''}${extras()}<button class="chip" id="leave" data-a="leave">${net.code ? T.leave : T.back}</button>`;
  return `<h1>${T.title}</h1>${extras()}${caged() ? `<a class="chip" id="online" href="${SITE}#online" target="_blank" rel="noopener">${T.online}</a>` : `<button class="chip" id="online" data-a="online">${T.online}</button>`}<button class="chip" id="new" data-a="setup">${T.newGame}</button>`;
}
function render() {
  const id = document.activeElement?.id, g = game(); speak(); $('#top').innerHTML = bar();
  if (!g || net && net.view !== 'game') $('#main').innerHTML = roomPage(); else table(g);
  fit(); pop = false; shown = undefined; if (id) document.getElementById(id)?.focus({ preventScroll: true });
}
function table(g) {
  const p = g.players[seat()];
  $('#main').innerHTML = `${net?.retrying ? `<p class="alert">${T.retry}…</p>` : ''}${rivals(g)}<div class="table">
<section class="you ${pop ? 'pop' : ''}" aria-label="${T.yourAnimal}"><div id="mine">${Art.pic(p.parts)}</div><h2 id="stat">${status(p.parts)}</h2><p>${T.yourAnimal}</p>${slots(g, p)}</section>
<div class="turn"><h2>${esc(headline(g))}</h2><p>${esc(did(g))}</p></div>${g.over ? ending(g) : piles(g)}
<section class="hand row" aria-label="${T.yourCards}">${SHOW.map(k => card(k, p.parts[k], `${matched(p.parts, k) ? 'ok' : ''} ${fresh(g, p, k) ? 'new' : ''}`, fresh(g, p, k) ? `<span class="tag">${T.fresh}</span>` : '', `at-${p.i}-${k}`)).join('')}</section></div>
<p class="rules">${T.rules} ${g.goal > 1 ? T.goalRule(g.goal) : T.matchRule}</p>
<p class="rules"><b>${T.list(g.kinds.length)}</b> ${g.kinds.map(a => g.goal > 1 && g.players.some(q => q.done.includes(a)) ? `<s>${low(AN(a))}</s>` : low(AN(a))).join(', ')}.</p>`;
}
// Zoom out a little for the few mixes that are too tall or too wide for the usual frame
function fit() {
  document.querySelectorAll('.whole').forEach(v => {
    const b = v.lastElementChild.getBBox(), m = 12, x = Math.min(-190, b.x - m), y = Math.min(-258, b.y - m), X = Math.max(200, b.x + b.width + m);
    v.setAttribute('viewBox', `${x} ${y} ${X - x} ${16 - y}`);
  });
}
// Pointing at a card you could take shows your animal with it on
function preview(t) {
  const el = $('#mine'), g = game(); if (!el || !g) return; const [k, a] = t ? t.split(' ') : [], p = g.players[seat()].parts, q = t ? { ...p, [k]: a } : p;
  el.innerHTML = Art.pic(q); fit(); $('#stat').textContent = status(q);
}

/* ---------- cards on the move ---------- */
// Plays one turn: the new card flies from its pile to the player, and the old one flies from the player to the face-up pile.
// The rules run first. The page is only redrawn when both cards have landed.
const MS = { deck: 1150, up: 650 };
function turn(play) {
  const seated = game().turn, had = C.best(game().players[seated].parts).n; if (busy || !play(game())) return;
  const g = game(); if (net?.host) tellGame();
  const { part: k, a, from } = g.last, old = C.top(g, k), slot = $(`#at-${seated}-${k}`), pile = $(`#up-${k}`), src = from === 'deck' ? $(`#dk-${k}`) : pile;
  const mine = seated === seat(), loud = mine ? 1 : .5, built = g.last.built, better = mine && !g.over && !built && C.best(g.players[seated].parts).n > had;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !slot || !slot.animate, lasts = calm ? 0 : MS[from] / 1000;
  if (from === 'deck' && !calm) { Sound.fx('flip', .08, loud); Sound.animal(a, .3, loud); Sound.fx('slide', lasts * .62, loud); } else { Sound.fx('slide', 0, loud); Sound.animal(a, .1, loud); }
  Sound.fx('land', lasts, loud); if (better) Sound.fx('match', lasts + .1);
  if (!net) save(); pop = true;
  if (calm) return built ? cheer(seated, built) : flow();
  busy = true; const ms = MS[from], home = pile.getBoundingClientRect(), box = document.createElement('div'); box.id = 'fly'; document.body.append(box);
  // Every flying card is as big as a pile card and is scaled to fit where it is
  const spot = (el, z = 1) => { const q = el.getBoundingClientRect(), f = Math.min(q.width / home.width, q.height / home.height) * z; return { x: q.left + q.width / 2 - home.width / 2, y: q.top + q.height / 2 - home.height / 2, f }; };
  const to = ({ x, y, f }) => `translate(${x}px,${y}px) scale(${f})`;
  const ghost = (kind, z) => { const d = document.createElement('div'); d.className = 'ghost'; d.style.cssText = `width:${home.width}px;height:${home.height}px;z-index:${z}`; d.innerHTML = `<div class="turnover">${card(k, kind)}<div class="back">${back(k)}</div></div>`; box.append(d); return d; };
  const A = spot(src), B = spot(slot), P = spot(pile), fly = ghost(a, 2), out = ghost(old, 1);
  // What is left behind: an empty place in the hand, and the next face-up card if the top one was taken
  slot.style.visibility = 'hidden'; document.querySelectorAll('.live').forEach(e => e.classList.remove('live')); document.querySelectorAll('.zone .tag').forEach(e => e.remove());
  if (from === 'up') { const under = g.up[k].at(-2); if (under) { pile.style.setProperty('--c', Art.SKIN[under][0]); pile.innerHTML = `${Art.part(k, under)}${label(under)}`; } else pile.style.opacity = 0; }
  const ease = 'cubic-bezier(.45,.05,.3,1)', opt = { duration: ms, fill: 'both', easing: 'linear' };
  if (from === 'deck') { // lift, turn over, hold long enough to read, then go
    const up = { x: A.x, y: A.y + home.height * .12, f: 1.22 };
    fly.animate([{ transform: to(A), easing: 'ease-out' }, { transform: to(up), offset: .3 }, { transform: to(up), offset: .58, easing: ease }, { transform: to(B) }], opt);
    fly.firstChild.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0)', offset: .32 }, { transform: 'rotateY(0)' }], opt);
  } else fly.animate([{ transform: to(A), easing: ease }, { transform: to(B) }], opt);
  const start = from === 'deck' ? .5 : .12;
  out.animate([{ transform: to(B) }, { transform: to(B), offset: start, easing: ease }, { transform: to(P) }], opt);
  timer = setTimeout(() => { if (built) cheer(seated, built); else { land(); flow(); } }, ms + 30);
}
// A moment for a finished animal before its player gets new cards
function cheer(i, a) {
  busy = true; const mine = i === seat(), g = game(), p = g.players[i], el = document.createElement('div'); el.id = 'cheer'; if (p.done.length) el.innerHTML = `<div>${Art.pic({ head: a, body: a, front: a, hind: a })}<h2>${esc(T.built(who(p), T.one(low(AN(a)))))}</h2><b>${p.done.length} / ${g.goal}</b></div>`;
  document.body.append(el); fit(); Sound.fx('match', 0, mine ? 1.3 : .7); Sound.animal(a, .35, mine ? 1 : .6); timer = setTimeout(() => { land(); flow(); }, 1700);
}
function land() { busy = false; $('#fly')?.remove(); $('#cheer')?.remove(); }

/* ---------- online: one player's browser is the host. It runs the rules and tells everybody else what happened ---------- */
const nameNow = () => (S.name.trim() || T.guest).slice(0, 14);
// A lasting secret id lets a player who drops out come back to the same seat
const myId = () => { let id; try { id = sessionStorage.getItem(KEY + '-id'); if (!id) sessionStorage.setItem(KEY + '-id', id = crypto.randomUUID()); } catch {} return id || (myId.v ??= String(Math.random())); };
function roomPage() {
  const wrong = net.error ? `<p class="alert" role="alert">${T[net.error]}</p>` : '';
  if (net.view === 'wait') return `<section class="room"><h2>${T.connecting}…</h2></section>`;
  if (net.view === 'setup') return `<form class="room" id="joiner"><h2>${T.online}</h2><p>${T.onlineIntro}</p>${wrong}
<label>${T.name}<input id="name" maxlength="14" autocomplete="nickname" value="${esc(S.name)}"></label>
${net.invited ? '' : `<button type="button" class="btn" id="create" data-a="create">${T.create}</button><hr><p>${T.orJoin}</p>`}
<div class="pair2"><label>${T.code}<input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(net.typed || '')}"></label><button class="btn ${net.invited ? '' : 'w'}" id="join">${T.join}</button></div></form>`;
  const all = net.people, bots = net.host ? spare() : net.bots, few = all.length + bots < 2;
  return `<section class="room">${net.retrying ? `<p class="alert">${T.retry}…</p>` : ''}<p>${T.code}</p><div class="big">${net.code}</div>
${net.host ? `<p>${T.share}</p><button class="btn w" id="copy" data-a="copy">${net.copied ? T.copied : T.copy}</button>` : ''}
<h2>${T.players}</h2><ul class="people">${all.map((n, i) => `<li>${esc(n)} <small>${[i === 0 && T.host, i === net.at && T.me].filter(Boolean).join(', ')}</small></li>`).join('')}${NAMES.slice(0, bots).map(n => `<li>${n} <small>${T.bot}</small></li>`).join('')}</ul>
${net.host ? `${stepper('bots', T.bots, bots, 0, SEATS - all.length)}${choices()}<button class="btn" id="start" data-a="again" ${few ? 'disabled' : ''}>${T.start}</button>${few ? `<p>${T.needTwo}</p>` : ''}` : `<p>${net.playing ? T.waitNext : T.waitStart}</p>`}</section>`;
}
const spare = () => Math.min(net.bots, SEATS - net.members.length); // bots only fill empty seats

/* host */
function openRoom() {
  const me = { id: myId(), name: nameNow(), me: true };
  net = { host: true, view: 'wait', members: [me], people: [me.name], at: 0, bots: 0, g: null, seat: 0, inbox: [] };
  const mine = net; net.wire = Net.host({
    open(code) { if (net !== mine) return; net.code = code; net.view = 'lobby'; history.replaceState(null, '', '#room-' + code); render(); },
    msg(l, m) { if (net === mine) hear(l, m); },
    lost(l) { if (net === mine) drop(l); },
    fail() { if (net === mine) quit('errNet'); },
  }); render();
}
function hear(l, m) {
  if (m.t === 'hi') {
    const id = String(m.id).slice(0, 60), name = String(m.name || T.guest).slice(0, 14); let who = net.members.find(x => x.id === id && !x.me);
    if (who) { who.link?.close(); } else if (net.members.length >= SEATS) { l.send({ t: 'full' }); return; } else net.members.push(who = { id });
    who.name = name; who.link = l; const p = net.g?.players.find(q => q.mid === id);
    if (p) { p.name = name; p.bot = p.left = false; } // back in their old seat
    return changed();
  }
  const who = net.members.find(x => x.link === l); if (!who) return;
  if (m.t === 'bye') return drop(l);
  if (m.t === 'play') { net.inbox.push({ id: who.id, a: m.a, v: m.v }); if (!busy) next(); }
}
function drop(l) { // a bot plays on for whoever leaves
  const who = net.members.find(x => x.link === l); if (!who) return; l.close();
  net.members = net.members.filter(x => x !== who); const p = net.g?.players.find(q => q.mid === who.id);
  if (p) p.bot = p.left = true; changed();
}
function changed() { tellRoom(); if (net.view === 'game') { tellGame(); if (!busy) flow(); } else render(); }
function tellRoom() {
  net.people = net.members.map(x => x.name);
  net.members.forEach((x, at) => x.link?.send({ t: 'room', people: net.people, at, bots: spare(), playing: net.view === 'game' }));
}
function tellGame() { // the order of the face-down cards stays with the host
  const { gid, moves, kinds, turn, last, over, phase, up, goal } = net.g, deck = Object.fromEntries(C.PARTS.map(k => [k, net.g.deck[k].length]));
  const players = net.g.players.map(({ name, bot, left, parts, done }) => ({ name, bot, left: !!left, parts, done }));
  net.members.forEach(x => { const seat = net.g.players.findIndex(p => p.mid === x.id); if (seat >= 0) x.link?.send({ t: 'game', seat, g: { gid, moves, kinds, turn, last, over, phase, up, goal, deck, players } }); });
}

/* guest */
function enter(code) {
  net = { host: false, view: 'wait', code, people: [], at: -1, bots: 0, g: null, seat: 0, queue: [], typed: code };
  const mine = net; net.wire = Net.join(code, {
    open(l) { if (net !== mine) return; net.link = l; net.retrying = net.sent = false; l.send({ t: 'hi', id: myId(), name: nameNow() }); if (net.view !== 'wait' && !busy) render(); },
    retry() { if (net !== mine) return; net.retrying = true; if (!busy) render(); },
    fail(why) { if (net === mine) quit(why, code); },
    msg(l, m) {
      if (net !== mine) return;
      if (m.t === 'full') return quit('errFull', code); if (m.t === 'end') return quit('errEnd');
      if (m.t === 'room' && Array.isArray(m.people)) {
        net.sent = false;
        Object.assign(net, { people: m.people.slice(0, SEATS).map(n => String(n).slice(0, 14)), at: +m.at, bots: Math.max(0, Math.min(SEATS, +m.bots || 0)), playing: !!m.playing });
        if (net.view === 'wait') history.replaceState(null, '', '#room-' + code);
        if (net.view !== 'game' || !net.playing) { clearTimeout(timer); land(); net.view = 'lobby'; net.queue = []; render(); }
      }
      if (m.t === 'game') { const g = clean(m.g); if (g && g.players[m.seat]) { net.queue.push({ g, seat: +m.seat }); if (!busy) next(); } }
    },
  }); render();
}
// Rebuilds a game sent by another browser from known values only, so nothing unexpected reaches the page
function clean(x) {
  try {
    const ok = a => { if (!C.KINDS.includes(a)) throw 0; return a; }, int = (n, hi) => { if (!Number.isInteger(n) || n < 0 || n >= hi) throw 0; return n; };
    const part = k => { if (!C.PARTS.includes(k)) throw 0; return k; }, each = f => Object.fromEntries(C.PARTS.map(k => [k, f(k)])), n = x.players.length; if (n < 2 || n > SEATS) return null;
    return {
      gid: String(x.gid), goal: int(x.goal, 4), moves: int(x.moves, 1e6), kinds: x.kinds.slice(0, 99).map(ok), turn: int(x.turn, n), phase: x.over ? 'over' : 'draw',
      last: x.last && { who: int(x.last.who, n), part: part(x.last.part), a: ok(x.last.a), from: x.last.from === 'up' ? 'up' : 'deck', built: x.last.built ? ok(x.last.built) : null }, over: x.over && { who: int(x.over.who, n), a: ok(x.over.a) },
      up: each(k => { if (!x.up[k].length) throw 0; return x.up[k].slice(-99).map(ok); }), deck: each(k => Array(int(x.deck[k], 99)).fill(null)),
      players: x.players.map((p, i) => ({ i, name: String(p.name).slice(0, 14), bot: !!p.bot, left: !!p.left, done: p.done.slice(0, 3).map(ok), parts: each(k => ok(p.parts[k])) })),
    };
  } catch { return null; }
}

function quit(error, typed) { // back to the online page with a reason, or to the game against bots without one
  const old = net; clearTimeout(timer); land(); old.wire?.close(); history.replaceState(null, '', location.pathname + location.search);
  net = error ? { view: 'setup', error, typed, g: null, seat: 0 } : null; error ? render() : flow();
}
// The next thing that arrived while cards were moving
function next() {
  if (!net) return;
  if (net.host) {
    const m = net.inbox.shift(); if (!m) return; const p = net.g && C.me(net.g);
    if (p && net.view === 'game' && !net.g.over && p.mid === m.id && C.PARTS.includes(m.v) && (m.a === 'draw' || m.a === 'grab')) turn(g => C[m.a](g, m.v)); else next();
    return;
  }
  const m = net.queue.shift(); if (!m) return; const g = net.g, step = net.view === 'game' && g && g.gid === m.g.gid && m.g.moves === g.moves + 1;
  net.view = 'game'; net.seat = m.seat; net.sent = false;
  if (step) turn(() => { net.g = m.g; return true; }); else { net.g = m.g; flow(); }
}

/* ---------- running the game ---------- */
function flow() {
  clearTimeout(timer); land(); const g = game(), on = g && (!net || net.view === 'game'); if (on && g.over) finish(g); if (!net) save(); render(); if (!on) return;
  if (net && !g.over && g.turn === seat() && g.last && g.last.who !== seat()) Sound.fx('turn', .05);
  $('#say').textContent = g.over ? $('.end h2').textContent : `${did(g)}. ${headline(g)}`;
  if (net && (net.host ? net.inbox : net.queue).length) return next();
  if (!g.over && C.me(g).bot && (!net || net.host)) timer = setTimeout(() => { if (C.me(g).bot) turn(C.bot); }, 650);
}
// Counts a finished game once, even after a reload
function finish(g) {
  const id = gameId(g), won = g.over.who === seat(), a = g.over.a; if (S.counted === id) return; S.counted = id; prize = { id, a: [] };
  if (won) g.players[seat()].done.forEach(x => { if (!S.won[x]) prize.a.push(x); S.won[x] = (S.won[x] || 0) + 1; }); // every animal built in a won game counts
  save(); Sound.fx(won ? 'win' : 'lose'); Sound.animal(a, won ? .75 : .8, won ? 1 : .6); if (prize.a.length) Sound.fx('badge', 1.75);
}
function box(title, html) {
  const el = $('#box'); el.innerHTML = `<div class="top"><h2 id="box-title">${title}</h2><button class="chip" id="shut" data-a="shut">${T.close}</button></div>${html}`;
  if (!el.open) el.showModal(); fit();
}
function setup() { // choices for the next game against bots
  const id = document.activeElement?.id;
  box(T.newGame, `<div class="room">${stepper('rivals', T.rivals, S.rivals, 1, NAMES.length)}${choices()}<button class="btn" id="deal" data-a="again">${T.start}</button></div>`); if (id) document.getElementById(id)?.focus();
}
// Finished animals leave the game, so more players or more animals to build need more of them
const fewest = () => C.least(net ? net.members.length + spare() : S.rivals + 1, S.goal);
const choices = () => stepper('animals', T.count, Math.max(S.animals, fewest()), fewest(), C.KINDS.length) + stepper('goal', T.goal, S.goal, 1, 3);
function badges() {
  box(T.badges, `<p>${T.badgesIntro(got(), C.KINDS.length)}</p>
<ul class="badges">${C.KINDS.map(a => `<li class="${S.won[a] ? 'won' : 'locked'}">${Art.pic({ head: a, body: a, front: a, hind: a })}<b>${AN(a)}</b><small>${S.won[a] ? T.wins(S.won[a]) : T.locked}</small></li>`).join('')}</ul>`);
}
function deal() {
  const seed = Math.floor(Math.random() * 2 ** 31), bot = name => ({ name, bot: true });
  if (!net) { S.g = C.create(seed, [{ name: '' }, ...NAMES.slice(0, S.rivals).map(bot)], S.animals, S.goal); return flow(); }
  const people = net.members, bots = spare(); if (people.length + bots < 2) { net.view = 'lobby'; tellRoom(); return render(); }
  net.g = C.create(seed, [...people, ...NAMES.slice(0, bots).map(bot)], S.animals, S.goal); net.g.gid = String(Math.random()); net.inbox = [];
  people.forEach((x, i) => net.g.players[i].mid = x.id); net.seat = 0; net.view = 'game'; tellRoom(); tellGame(); flow();
}
const act = {
  animals(v) { S.animals = Math.max(S.animals, fewest()); pickOne('animals', v, fewest(), C.KINDS.length); }, goal(v) { pickOne('goal', v, 1, 3); }, rivals(v) { pickOne('rivals', v, 1, NAMES.length); },
  again() { if ($('#box').open) $('#box').close(); deal(); },
  draw(v) { play('draw', v); }, grab(v) { play('grab', v); },
  lang() { S.lang = lang() === 'vi' ? 'en' : 'vi'; save(); if (busy) { clearTimeout(timer); flow(); } else { render(); } },
  online() { clearTimeout(timer); land(); net = { view: 'setup', g: null, seat: 0 }; render(); scrollTo(0, 0); },
  create: openRoom, badges, setup, shut() { $('#box').close(); },
  sound() { S.sound = !S.sound; Sound.mute(!S.sound); save(); render(); Sound.fx('tap'); },
  bots(v) { net.bots = Math.max(0, Math.min(SEATS - net.members.length, spare() + +v)); tellRoom(); render(); },
  settings() { net.view = 'lobby'; tellRoom(); render(); },
  copy() { const url = location.href.split('#')[0] + '#room-' + net.code; navigator.clipboard?.writeText(url).then(() => { if (net) { net.copied = true; render(); setTimeout(() => { if (net?.copied) { net.copied = false; if (net.view === 'lobby') render(); } }, 2000); } }, () => {}); },
  leave() { if (net.host) net.members.forEach(x => x.link?.send({ t: 'end' })); else net.link?.send({ t: 'bye' }); quit(); },
};
function pickOne(key, v, lo, hi) { S[key] = Math.max(lo, Math.min(hi, S[key] + +v)); save(); if (net) render(); else setup(); }
function play(a, v) {
  const g = game(); if (busy || !g || g.over || g.turn !== seat()) return;
  if (!net || net.host) return turn(x => C[a](x, v));
  if (!net.sent && !net.retrying) { net.sent = true; net.link.send({ t: 'play', a, v }); }
}
function invited() { // a link to a room, or to the online page
  const code = /^#room-/.test(location.hash) && Net.readCode(location.hash.slice(6)); if (caged() || !code && location.hash !== '#online') return false;
  net = { view: 'setup', g: null, seat: 0, invited: !!code, typed: code || '' }; return true;
}
function boot() {
  const start = d => {
    document.body.insertAdjacentHTML('afterbegin', Art.defs);
    S = { ...S, ...load(), ...(d?.S || {}) }; speak(); if (S.g?.v !== 5) S.g = C.create(Math.floor(Math.random() * 2 ** 31), [{ name: '' }, ...NAMES.slice(0, S.rivals).map(name => ({ name, bot: true }))], S.animals, S.goal);
    invited() ? render() : flow();
    addEventListener('hashchange', () => { if ((!net || net.view === 'setup') && invited()) { clearTimeout(timer); land(); render(); } });
    if (!S.won || typeof S.won !== 'object') S.won = {}; Sound.mute(!S.sound);
    ['pointerdown', 'keydown', 'click'].forEach(k => document.addEventListener(k, Sound.wake, true));
    const el = $('#box'); el.addEventListener('close', () => { el.innerHTML = ''; }); el.addEventListener('click', e => { if (e.target === el) el.close(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && !['draw', 'grab', 'sound'].includes(b.dataset.a)) Sound.fx('tap'); if (b && !b.disabled) act[b.dataset.a](b.dataset.v); });
    document.addEventListener('input', e => { if (e.target.id === 'name') { S.name = e.target.value; save(); } if (e.target.id === 'code') net.typed = e.target.value; });
    document.addEventListener('submit', e => { e.preventDefault(); const code = Net.readCode(net.typed || ''); if (code) enter(code); else { net.error = 'errCode'; render(); } });
    const hover = e => { if (e.pointerType === 'touch') return; const b = e.target.closest?.('[data-try]'), t = b && !b.disabled && !busy ? b.dataset.try : undefined; if (t !== shown) preview(shown = t); };
    document.addEventListener('pointerover', hover); document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hover(e); });
  };
  const h = window.claude?.hot; h?.snapshot?.(() => ({ S })); h?.ready ? h.ready(start) : start(h?.data ?? {});
}
return { boot, debug: { get S() { return S; }, get net() { return net; }, get busy() { return busy; }, game, flow } };
})();
