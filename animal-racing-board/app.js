// The page: start screen, board, player panels. All rules live in core.js.
const App = (() => {
const C = Core, KEY = 'animal-racing-board-1', { ANIMALS: AN, PART_NAME: PN } = C;
// Left to right as on the drawn animal, which faces right
const SHOW = [...C.PARTS].reverse();
const LIMBS = ['front', 'hind'], COLOR = ['#e0304e', '#f0a50f', '#8b4fd0', '#0f8a7b'], NAMES = ['Moss', 'Biscuit', 'Dynamo', 'Pickle'];
let S = { seats: ['you', 'bot', 'bot', 'off'], line: false, fast: false, g: null }, ui = {}, timer = null, busy = false, hop = null;
const $ = q => document.querySelector(q);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const low = t => t.toLowerCase();
const skin = a => Art.SKIN[a][0];
const signed = n => (n < 0 ? '−' : '+') + Math.abs(n);
const steps = n => `${signed(n)} step${Math.abs(n) === 1 ? '' : 's'}`;

/* ---------- words for a card ---------- */
function stat(k, a, sep = ', ') { // sep '<br>' gives one fact per line, short enough not to wrap on a card
  const x = AN[a];
  if (k === 'head') return [C.ABILITY[x.head.ab].n, `Eats ${x.head.eats.join(', ')}`].join(sep);
  if (k === 'body') return { S: ['Small', '+1 step'], M: ['Medium', `Food +${C.RULES.foodM} steps`], L: ['Large, −1 step', 'Attack-proof'] }[x.body].join(sep);
  return [x[k].sp ? steps(x[k].sp) : '', ...x[k].sk.map(s => C.SKILL[s])].filter(Boolean).join(sep);
}
const card = (k, a, ok) => `<div class="card ${ok ? 'ok' : ''}" style="--c:${skin(a)}">${Art.part(k, a)}<div><b>${AN[a].n}</b>${stat(k, a, '<br>')}</div></div>`;

/* ---------- board ---------- */
const U = 130, BOX = (C.SIZE_LOOP / 4 + 1) * U + 10, px = n => [C.N[n].x * U + U / 2 + 5, C.N[n].y * U + U / 2 + 5];
const GROUND = { grass: ['#bfe59a', '#9fd077'], water: ['#5cc0ee', '#2f93c9'], rock: ['#c9b8a8', '#96816f'], gap: ['#6a4a86', '#3f2a57'] };
const inset = (svg, x, y, w, h) => svg.replace(/<svg class="\w+"/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
const wave = (x, y) => `<path d="M${x - 14},${y} q7,-7 14,0 t14,0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
function ground(t, x, y) { // small marks that say which terrain this is without relying on colour
  if (t === 'water') return wave(x - 28, y + 38) + wave(x + 22, y - 36);
  if (t === 'rock') return `<path d="M${x - 50},${y + 48} l18,-26 l14,18 l9,-10 l13,18z" fill="#96816f"/><path d="M${x + 14},${y - 30} l14,-19 l16,19z" fill="#96816f"/>`;
  if (t === 'gap') return `<path d="M${x - 40},${y - 8} l16,14 l12,-10 l14,16 l14,-14 l20,10" fill="none" stroke="#b79bd6" stroke-width="5" stroke-linejoin="round"/>`;
  return '';
}
function mark(k, x, y) {
  const g = (d, s) => `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
  if (k === 'fruit') return g(Art.fruit, 1.35); if (k === 'meat') return g(Art.meat, 1.25); if (k === 'start') return g(Art.flag, 1.5);
  if (k === 'lab') return g(Art.flask, 1.35); return C.PARTS.includes(k) ? g(Art.sign(k), 1.5) : '';
}
const SPOT = { start: 'Start and finish. Pass it for a bonus draw', lab: 'Lab: draw from any pile', fruit: 'Fruit', meat: 'Meat', '': '' };
const land = n => { const m = C.N[n], k = m.k; return C.PARTS.includes(k) ? `${low(PN[k])} draw` : k === 'start' ? 'the start line' : k === 'lab' ? 'a lab' : k || { water: 'water', rock: 'rock', gap: 'canyon', grass: 'grass' }[m.t]; };
// At a fork: the shortcut a route takes, or the main track
const route = path => C.PATHS.find(q => path.includes(q.id + 1))?.n || 'Main track';
const label = n => { const m = C.N[n]; return [C.PARTS.includes(m.k) ? `Draw from the ${low(PN[m.k])} pile` : SPOT[m.k], { water: 'water', rock: 'rock', gap: 'gap', grass: m.k ? '' : 'grass' }[m.t]].filter(Boolean).join(', '); };
let backdrop = '';
function scenery() {
  if (backdrop) return backdrop;
  const line = pts => 'M' + pts.map(n => px(n).join(',')).join(' L');
  const path = p => line([p.from, ...p.at.map((_, i) => p.id + (i + 1)), p.to]);
  const [r, m, c] = C.PATHS.map(path), loop = line([...Array(C.SIZE_LOOP).keys()]) + 'Z';
  const st = (d, col, w, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
  const peak = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60,40 L-8,-52 L10,-26 L22,-40 L66,40Z" fill="#a8937f"/><path d="M-8,-52 L10,-26 L2,-18 L-8,-28 L-20,-18 L-24,-24Z" fill="#fff"/></g>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="10" width="10" height="22" rx="4" fill="#7a5233"/><circle cy="-6" r="24" fill="#4f9f45"/><circle cx="-8" cy="-12" r="9" fill="#6fbb5a"/></g>`;
  return backdrop = `<rect width="${BOX}" height="${BOX}" fill="#7cc65b"/>${st(loop, '#5fa844', 124)}${st(loop, '#e9d7a4', 112)}
${st(r, '#2f93c9', 116)}${st(r, '#5cc0ee', 100)}${st(m, '#96816f', 104)}${st(c, '#3f2a57', 118)}${st(c, '#523773', 92)}
${peak(560, 330, 1.25)}${peak(676, 348, .9)}${tree(930, 975, 1.3)}${tree(845, 1000, 1)}${tree(960, 640, 1.1)}${tree(690, 985, .9)}
${C.PATHS.map((p, i) => { const [x, y] = [[260, 922], [262, 266], [921, 262]][i]; return `<text x="${x}" y="${y}" text-anchor="middle" font-size="27" fill="${['#0d4a70', '#4a392b', '#fff'][i]}" transform="rotate(${[45, -45, 45][i]} ${x} ${y})">${p.n}</text>`; }).join('')}`;
}
// How many cards are in a stack. An empty pile says that the next draw reshuffles it.
function count(x, y, n, deck) {
  const out = deck && !n, w = out ? 104 : 54;
  return `<g style="pointer-events:none"><rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="${out ? '#e0304e' : deck ? '#ffd34d' : '#fff'}" stroke="#2b2340" stroke-width="4"/><text x="${x}" y="${y + (out ? 7 : 9)}" text-anchor="middle" font-size="${out ? 17 : 25}" fill="${out ? '#fff' : '#2b2340'}">${out ? 'Reshuffle' : n}</text></g>`;
}
// One big card on the board
function bigCard(k, c, x, y, s, cls = '') {
  const lines = [PN[k], ...stat(k, c, '<br>').split('<br>')];
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><rect x="6" y="8" width="250" height="340" rx="24" fill="#0006"/><rect width="250" height="340" rx="24" fill="${skin(c)}" stroke="#fff" stroke-width="7"/><rect x="15" y="15" width="220" height="172" rx="13" fill="#fffdf6"/>${inset(Art.part(k, c), 25, 22, 200, 158)}<rect x="15" y="197" width="220" height="128" rx="13" fill="#fffdf6"/><text x="125" y="228" text-anchor="middle" font-size="26" fill="#2b2340">${AN[c].n}</text>${lines.map((t, j) => `<text x="125" y="${251 + j * 22}" text-anchor="middle" style="font:${j ? 800 : 500} 19px Nunito,sans-serif" fill="${j ? '#2b2340' : '#5d5574'}">${t}</text>`).join('')}</g></g>`;
}
// What was just drawn. A bot's card pops up over its pile. A person sees it beside their own card, with a button under each.
function drawnCards(g) {
  const { part, cards } = g.drawn, p = C.me(g), old = p.parts[part];
  if (p.bot) return cards.map((c, i) => bigCard(part, c, Math.max(20, 376 + SHOW.indexOf(part) * 152.5 + (i - cards.length / 2) * 195), 300, .72, 'flip')).join('');
  const all = [...cards.map((c, i) => ({ c, v: i, id: `keep-${i}`, top: 'New', act: 'Take' })), { c: old, v: 'no', id: 'toss', top: 'Yours', act: 'Keep' }];
  const n = all.length, s = n > 2 ? 1.32 : 1.5, w = 250 * s, gap = 50, x0 = (BOX - n * w - (n - 1) * gap) / 2, y = 225, by = y + 340 * s + 78;
  return all.map(({ c, v, id, top, act }, i) => {
    const x = x0 + i * (w + gap), m = x + w / 2, mine = v === 'no', count = C.PARTS.filter(k => k === part || p.parts[k] === c).length;
    return `<text x="${m}" y="${y - 24}" text-anchor="middle" font-size="40" fill="#fff">${top}</text>${bigCard(part, c, x, y, s, mine ? '' : 'flip')}<text x="${m}" y="${by - 24}" text-anchor="middle" font-size="31" fill="${count > 1 ? '#ffd34d' : '#ffffffb0'}">${count > 1 ? `${count} of 4 ${low(AN[c].n)}` : 'No match'}</text>
<g class="choose" id="${id}" data-a="keep" data-v="${v}" role="button" tabindex="0" aria-label="${act} ${low(AN[c].n)} ${low(PN[part])}"><rect x="${x}" y="${by + 9}" width="${w}" height="112" rx="26" fill="${mine ? '#8f88a3' : '#97162d'}"/><rect class="face" x="${x}" y="${by}" width="${w}" height="112" rx="26" fill="${mine ? '#fff' : '#e0304e'}"/><text x="${m}" y="${by + 73}" text-anchor="middle" font-size="50" fill="${mine ? '#2b2340' : '#fff'}">${act}</text></g>`;
  }).join('');
}
// A thief's choice: each close rival's cards above your own, so every swap reads straight down
function stealCards(g) {
  const p = C.me(g), rows = [...g.steal.map(i => g.players[i]), p], s = { 2: 1, 3: .74, 4: .55 }[rows.length], w = 250 * s, h = 340 * s, gap = 24, x0 = (BOX - 4 * w - 3 * gap) / 2, step = h + 62, y0 = (BOX - rows.length * step - 112) / 2 + 36;
  return rows.map((q, j) => `<text x="${BOX / 2}" y="${y0 + j * step - 14}" text-anchor="middle" font-size="32" fill="#fff">${q === p ? 'Yours' : `${q.name === 'You' ? 'Your' : q.name + "'s"} parts`}</text>${SHOW.map((k, i) => {
    const x = x0 + i * (w + gap), y = y0 + j * step, a = q.parts[k], c = bigCard(k, a, x, y, s); if (q === p) return c;
    const n = C.PARTS.filter(o => o === k || p.parts[o] === a).length, t = `Take ${low(AN[a].n)} ${low(PN[k])} and give your ${low(AN[p.parts[k]].n)} ${low(PN[k])}`;
    return `<g class="loot" id="st-${q.i}-${k}" data-a="steal" data-v="${q.i} ${k}" role="button" tabindex="0" aria-label="${t}"><title>${t}</title>${c}<rect class="edge" x="${x}" y="${y}" width="${w}" height="${h}" rx="${24 * s}" fill="none" stroke="${n > 1 ? '#ffd34d' : '#fff'}" stroke-width="9"/>${n > 1 ? `<g transform="translate(${x + w / 2} ${y + 12}) scale(.8)"><rect x="-58" y="-21" width="116" height="42" rx="21" fill="#ffd34d" stroke="#2b2340" stroke-width="4"/><text y="9" text-anchor="middle" font-size="26" fill="#2b2340">${n} of 4</text></g>` : ''}</g>`;
  }).join('')}`).join('') + `<g class="choose" id="nosteal" data-a="steal" data-v="no" role="button" tabindex="0">${[['#8f88a3', 8, ''], ['#fff', 0, 'face']].map(([f, dy, cl]) => `<rect class="${cl}" x="${BOX / 2 - 230}" y="${y0 + rows.length * step - 38 + dy}" width="460" height="92" rx="26" fill="${f}"/>`).join('')}<text x="${BOX / 2}" y="${y0 + rows.length * step + 22}" text-anchor="middle" font-size="42" fill="#2b2340">Don't steal</text></g>`;
}
function boardSvg(g) {
  const human = !C.me(g).bot && !busy, lit = human && g.phase === 'draw', robbing = human && g.phase === 'steal', choosing = robbing || human && g.phase === 'keep', r = human && g.phase === 'move' ? C.reach(g) : {};
  const spots = Object.keys(C.N).map(n => {
    const [x, y] = px(n), m = C.N[n], [f, e] = GROUND[m.t], on = r[n], eat = on && !g.ate && C.food(C.me(g), n);
    return `<g ${on ? `data-a="move" data-v="${n}" role="button" tabindex="0" id="sp-${n}"` : ''} aria-label="${label(n)}"><title>${label(n)}</title><rect x="${x - 57}" y="${y - 57}" width="114" height="114" rx="${isNaN(n) ? 50 : 20}" fill="${m.k === 'start' ? '#fff' : m.k === 'lab' ? '#e3d2f7' : f}" stroke="${m.k === 'start' ? '#2b2340' : m.k === 'lab' ? '#8b4fd0' : e}" stroke-width="5"/>${ground(m.t, x, y)}${mark(m.k, x, y)}${on ? `<rect class="ring" x="${x - 54}" y="${y - 54}" width="108" height="108" rx="${isNaN(n) ? 48 : 18}" fill="#fff2" stroke="${eat ? '#ff7a1a' : '#e0304e'}" stroke-width="9"/>` : ''}</g>`;
  }).join('');
  const piles = `<g transform="translate(-46 -73) scale(1.25)">${SHOW.map((k, i) => {
    const x = 276 + i * 122, up = C.top(g, k), go = human && C.may(g, k), goUp = human && C.mayUp(g, k);
    return `<g><g ${lit && !go ? 'opacity=".3"' : ''} ${go ? `data-a="deck" data-v="${k}" role="button" tabindex="0" id="dk-${k}" aria-label="Draw from the ${low(PN[k])} pile"` : ''}><title>${g.deck[k].length} left in the ${low(PN[k])} pile. When it is empty, the next draw shuffles the face-up cards back in, except the top one.</title><rect x="${x + 4}" y="402" width="112" height="122" rx="14" fill="#1d1730"/><rect x="${x}" y="394" width="112" height="122" rx="14" fill="#2b2340" stroke="#fff" stroke-width="4"/><g transform="translate(${x + 52} 448) scale(1.42)">${Art.sign(k, '#ffd34d', '#ffffff55')}</g><text x="${x + 56}" y="503" text-anchor="middle" font-size="19" fill="#fff">${PN[k].replace(' limbs', '')}</text>${go ? `<rect class="ring" x="${x - 3}" y="391" width="118" height="128" rx="16" fill="none" stroke="#ffd34d" stroke-width="9"/>` : ''}</g>
<g ${lit && !goUp ? 'opacity=".3"' : ''} ${goUp ? `data-a="up" data-v="${k}" role="button" tabindex="0" id="up-${k}" aria-label="Take the face-up ${up ? AN[up].n : ''} ${low(PN[k])}"` : ''}><title>${g.up[k].length} face-up ${low(PN[k])} card${g.up[k].length === 1 ? '' : 's'}</title><rect x="${x}" y="534" width="112" height="126" rx="14" fill="${up ? skin(up) : '#0001'}" stroke="#fff" stroke-width="4" ${up ? '' : 'stroke-dasharray="8 8"'}/>${up ? `<rect x="${x + 8}" y="542" width="96" height="110" rx="8" fill="#fffdf6"/>${inset(Art.part(k, up), x + 14, 546, 84, 76)}<text x="${x + 56}" y="643" text-anchor="middle" font-size="${AN[up].n.length > 8 ? 15.5 : AN[up].n.length > 7 ? 17 : 19}" fill="#2b2340">${AN[up].n}</text>` : ''}${goUp ? `<rect class="ring" x="${x - 3}" y="531" width="118" height="132" rx="16" fill="none" stroke="#ffd34d" stroke-width="9"/>` : ''}</g>${count(x + 56, 394, g.deck[k].length, true)}${count(x + 56, 534, g.up[k].length)}</g>`;
  }).join('')}</g>`;
  return `<svg id="board" viewBox="0 0 ${BOX} ${BOX}" role="group" aria-label="Race board">${scenery()}${spots}${choosing ? '' : '<text x="660" y="806" text-anchor="middle" font-size="26" fill="#23451a">Finish a lap to take a face-up card</text>'}${Object.values(r).map(o => `<path d="M${[C.me(g).pos, ...o.path].map(n => px(n).join(',')).join(' L')}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 24"/>`).join('')}${lit || choosing ? '' : piles}<g id="tokens">${tokens(g)}</g>${lit ? `<rect class="dim" width="${BOX}" height="${BOX}" fill="#17122b"/>${piles}` : ''}${g.phase === 'keep' && !busy ? `${human ? `<rect class="dim still" width="${BOX}" height="${BOX}" fill="#17122b"/>` : ''}${drawnCards(g)}` : ''}${robbing ? `<rect class="dim still" width="${BOX}" height="${BOX}" fill="#17122b"/>${stealCards(g)}` : ''}</svg>`;
}
// Animals are drawn facing right. This is -1 where the track runs left. Going straight up or down keeps the last facing:
// the left side is reached running left, the right side running right.
const facing = n => { const m = C.N[n], dx = C.N[m.next[0]].x - m.x; return dx < 0 || (!dx && m.x === 0) ? -1 : 1; };
function tokens(g) {
  const where = g.players.map(p => hop && hop.who === p.i ? hop.at : p.pos);
  return g.players.map((p, i) => i).sort((a, b) => (a === g.turn) - (b === g.turn)).map(i => {
    const p = g.players[i], mates = where.map((w, j) => C.same(w, where[i]) ? j : -1).filter(j => j >= 0), k = mates.indexOf(i), n = mates.length;
    const [x, y] = px(where[i]), dx = n === 1 ? 0 : (k % 2 ? 30 : -30), dy = n === 1 ? 6 : n === 2 ? 6 : (k < 2 ? -22 : 30), s = n === 1 ? .36 : .25;
    return `<g transform="translate(${x + dx} ${y + dy})" style="pointer-events:none"><ellipse cy="${n === 1 ? 26 : 16}" rx="${n === 1 ? 46 : 30}" ry="${n === 1 ? 17 : 11}" fill="${COLOR[i]}" stroke="#fff" stroke-width="${i === g.turn ? 6 : 3}"/><g transform="translate(0 ${n === 1 ? 27 : 17}) scale(${facing(where[i])} 1)">${Art.animal(p.parts, s)}</g></g>`;
  }).join('');
}

/* ---------- panels ---------- */
const WHY = { turn: 'Draw a part', lap: 'Lap finished: bonus draw', lab: 'The lab: bonus draw', space: 'Bonus draw' };
function action(g) {
  const p = C.me(g), wrap = (h, b) => `<section class="paper act" style="--pc:${COLOR[g.turn]}"><h2>${h}</h2>${b}</section>`;
  if (g.phase === 'over') { const w = g.players[g.over.who]; return `<section class="paper act end" style="--pc:${COLOR[w.i]}">${Art.pic(w.parts)}<h2>${w.name === 'You' ? 'You win' : w.name + ' wins'} with a whole ${low(AN[g.over.a].n)}</h2><button class="btn" id="again" data-a="again">Play again</button></section>`; }
  const turn = p.name === 'You' ? 'Your turn' : `${p.name}'s turn`;
  if (p.bot || busy) { const l = g.log.filter(l => l.who === g.turn).at(-1); return wrap(p.bot ? turn : 'Off you go', `<div class="row">${g.phase !== 'draw' && g.moved || g.phase === 'move' ? Art.dice(g.dice) : ''}<span>${p.bot && g.phase === "keep" ? `${p.name} drew ${g.drawn.cards.map(a => low(AN[a].n)).join(" and ")} ${low(PN[g.drawn.part])}.` : p.bot && l && (ui.from ?? 0) < ui.seen ? `${p.name} ${l.t}.` : p.bot ? 'Thinking it over.' : ''}</span></div>`); }
  if (g.phase === 'draw') {
    const d = g.draws[0], t = d.part ? `Tap the glowing ${low(PN[d.part])} pile.` : d.why === 'lap' ? 'Tap a glowing pile, or take one of the face-up cards.' : 'Tap one of the four glowing piles on the board.';
    return wrap(d.why === 'turn' ? `${turn}: draw a part` : WHY[d.why], `<div class="row"><span style="flex:1 1 200px">${t}</span><button class="chip" id="skip" data-a="skip">Skip this draw</button></div>`);
  }
  if (g.phase === 'keep') {
    const { part, cards } = g.drawn, an = a => (/^[aeiou]/i.test(AN[a].n) ? 'an ' : 'a ') + low(AN[a].n);
    return wrap(cards.length > 1 ? `You drew two ${part === 'body' ? 'bodies' : part === 'head' ? 'heads' : low(PN[part])}` : `You drew ${LIMBS.includes(part) ? low(AN[cards[0]].n) : an(cards[0])} ${low(PN[part])}`, `<p style="margin-top:8px">Take ${cards.length > 1 ? 'one' : 'it'}, or keep yours.</p>`);
  }
  if (g.phase === 'steal') return wrap('Steal a part?', `<p style="margin-top:8px">Tap a rival's card to swap it for yours, or leave them alone.</p>`);
  if (g.phase === 'roll') { const hurt = p.limp + (p.poison ? C.RULES.poison : 0); return wrap('Roll and run', `<p class="mute">One die ${signed(C.speed(p))} from your body and limbs${hurt ? `, −${hurt} because you are ${[p.limp && 'bitten', p.poison && 'poisoned'].filter(Boolean).join(' and ')}` : ''}.</p><div class="row"><button class="btn" id="roll" data-a="roll">Roll the die</button></div>`); }
  if (g.phase === 'move') {
    const r = Object.entries(C.reach(g)), fork = r.length > 1, title = g.moved ? `Yum. ${g.steps} more steps` : `${g.steps} step${g.steps === 1 ? '' : 's'}`;
    const sum = g.moved ? '' : `${g.die} rolled${g.sum.speed ? `, ${signed(g.sum.speed)} from your parts` : ''}${g.sum.hurt ? `, −${g.sum.hurt} from attacks` : ''}. `;
    return wrap(fork ? `${title}. Which way?` : title, `<div class="row">${g.moved ? '' : Art.dice(g.dice)}<span style="flex:1 1 180px">${sum}${fork ? '' : `You land on ${land(r[0][0])}.`}</span></div>${fork ? `<div class="row">${r.map(([n, o]) => `<button class="chip" id="go-${n}" data-a="move" data-v="${n}">${route(o.path)}: ${land(n)}</button>`).join('')}</div>` : ''}`);
  }
  return wrap('Turn over', '');
}
function mat(g, p) {
  const b = C.best(p), h = C.head(p), sk = [...C.skills(p)], ab = C.ABILITY[h.ab];
  return `<section class="paper mat"><div>${Art.pic(p.parts)}</div><div><h2>${b.n > 1 ? `${b.n} of 4 ${low(AN[b.a].n)}` : 'No match yet'}</h2><ul class="facts"><li><b>${steps(C.speed(p))}</b> on every roll</li><li><b>${sk.length ? sk.map(s => C.SKILL[s]).join(', ') : 'No terrain skills'}</b></li><li><b>${ab.n}.</b> ${ab.s || ab.t}</li><li><b>${h.eats.map(e => e[0].toUpperCase() + e.slice(1)).join(' and ')}</b> gives ${C.boost(p)} more steps</li></ul></div>
<div class="cards">${SHOW.map(k => card(k, p.parts[k], b.n > 1 && p.parts[k] === b.a)).join('')}</div></section>`;
}
function racers(g) {
  return `<section class="paper"><h3 style="margin-bottom:6px">Racers, round ${g.round}</h3><div class="who">${g.players.map(p => {
    const b = C.best(p), st = [`${p.laps} lap${p.laps === 1 ? '' : 's'}`, p.limp && 'bitten', p.poison && 'poisoned'].filter(Boolean).join(', ');
    return `<div class="pl ${p.i === g.turn ? 'on' : ''}">${Art.pic(p.parts)}<div><b><i style="background:${COLOR[p.i]}"></i>${p.name}</b><small>${b.n > 1 ? `${b.n} of 4 ${low(AN[b.a].n)}` : 'No match'}</small><small class="mute">${st}</small></div><div class="sw">${SHOW.map(k => `<button id="sw-${p.i}-${k}" data-tip="${p.i} ${k}" style="--c:${skin(p.parts[k])}" aria-label="${p.name}: ${AN[p.parts[k]].n} ${low(PN[k])}, ${stat(k, p.parts[k])}">${Art.icon(k).replace(/#e0304e/g, '#2b2340').replace(/#2b234033/g, '#ffffff88')}</button>`).join('')}</div></div>`;
  }).join('')}</div></section>`;
}
const logs = g => `<section class="paper"><h3 style="margin-bottom:6px">What happened</h3><ul class="log">${g.log.slice(-6).reverse().map(l => `<li><b style="--pc:${COLOR[l.who] === '#f0a50f' ? '#8f5f00' : COLOR[l.who]}">${g.players[l.who].name}</b> ${g.players[l.who].name === 'You' ? l.t.replace(/^is /, 'are ').replace('and wins', 'and win') : l.t}</li>`).join('') || '<li class="mute">Nothing yet.</li>'}</ul></section>`;
function help(line) {
  return `<details class="paper help" id="help" style="margin-top:16px" ${ui.help ? 'open' : ''}><summary>How to play</summary><ul>
<li>Your animal is four cards: head, body, front limbs and hind limbs. <b>Collect four of the same animal${line ? ', then cross the start line as that animal, to win' : ' to win'}.</b></li>
<li>There are ${C.RULES.copies} of every card, so one rival can never lock you out of a part.</li>
<li>Each turn, draw from one of the four piles. Take the new part or keep yours. Then roll one die, add your speed and run exactly that far.</li>
<li>The roll decides where you land. You only choose the way at a fork. A space with a part on it, or a lab, gives another draw.</li>
<li>The numbers show how many cards each stack holds. When a face-down pile is empty, the next draw from it shuffles the face-up cards below back in, except the top one.</li>
<li>Every lap gives a bonus draw, and only that one can take a face-up card.</li>
<li>Water and rock cost ${C.RULES.rough} steps to enter, or 1 if you can swim or climb. Without enough steps left, you stop in front of it. The canyon needs wings or a jump.</li>
<li>Food your head can eat gives more steps at once, one time per turn.</li>
<li>Biting, poisonous and ramming heads hit rivals on your space or one space away when you stop. A monkey head can swap a part with one of them instead. None of this works on large bodies or rabbit heads.</li></ul>
<div class="scroll"><table><tr><th>Animal</th>${SHOW.map(k => `<th>${PN[k]}</th>`).join('')}</tr>${C.KINDS.map(a => `<tr><td><b>${AN[a].n}</b></td>${SHOW.map(k => `<td>${stat(k, a)}</td>`).join('')}</tr>`).join('')}</table></div>
<p style="margin-top:10px"><b>Heads:</b> ${Object.values(C.ABILITY).map(a => `${a.n}: ${low(a.t[0]) + a.t.slice(1)}`).join('. ')}.</p></details>`;
}

/* ---------- the card that pops up over a racer's small squares ---------- */
// It lives outside #main and is kept by key, so it stays open and up to date while the bots play.
let tipKey = null;
function tip(key) {
  tipKey = key; const el = $('#tip'), b = key && document.querySelector(`[data-tip="${key}"]`);
  if (!b) { tipKey = null; el.hidden = true; return; }
  const [i, k] = key.split(' '), p = S.g.players[i], a = p.parts[k], ab = k === 'head' ? C.ABILITY[AN[a].head.ab] : null;
  const same = C.PARTS.filter(x => p.parts[x] === a).length;
  el.innerHTML = `<div class="card" style="--c:${skin(a)}">${Art.part(k, a)}<div><b>${AN[a].n} ${low(PN[k])}</b>${stat(k, a, '<br>')}${ab && AN[a].head.ab !== 'tongue' ? `<p>${ab.t}</p>` : ''}${same > 1 ? `<p><b>${same} of 4 ${low(AN[a].n)}</b></p>` : ''}</div></div>`;
  el.hidden = false; const q = b.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.left + q.width / 2 - w / 2)) + 'px';
  el.style.top = (q.top - h - 10 > 8 ? q.top - h - 10 : q.bottom + 10) + 'px';
}
function tips() {
  const of = e => e.target.closest?.('[data-tip]')?.dataset.tip;
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') { const k = of(e); if (k !== (tipKey ?? undefined)) tip(k); } });
  document.addEventListener('focusin', e => { const k = of(e); if (k && e.target.matches(':focus-visible')) tip(k); });
  document.addEventListener('focusout', e => { if (of(e) && e.relatedTarget) tip(null); });
  document.addEventListener('click', e => { if (e.pointerType === 'touch') { const k = of(e); tip(k && k !== tipKey ? k : null); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') tip(null); });
  addEventListener('scroll', () => { if (tipKey) tip(tipKey); }, { passive: true });
}

/* ---------- pages ---------- */
const MIX = [{ head: 'croc', body: 'snake', front: 'eagle', hind: 'eagle' }, { head: 'elephant', body: 'kangaroo', front: 'kangaroo', hind: 'kangaroo' }, { head: 'frog', body: 'goat', front: 'snake', hind: 'elephant' }, { head: 'goat', body: 'croc', front: 'frog', hind: 'cheetah' }];
const SEAT = { you: 'Human', bot: 'Bot', off: 'Empty' };
function startPage() {
  const n = S.seats.filter(x => x !== 'off').length;
  return `<div class="start"><h1>Animal Racing Board Game</h1><p>Your racer is made of spare parts. Swap heads, bodies and limbs as you race, and be the first to become one whole animal.</p>
<div class="field">${MIX.map(m => Art.pic(m)).join('')}</div>
<div class="seats">${S.seats.map((x, i) => `<div class="paper" style="--pc:${COLOR[i]}"><h3>Seat ${i + 1}</h3><button class="chip" id="seat-${i}" data-a="seat" data-v="${i}" aria-label="Seat ${i + 1}: ${SEAT[x]}. Change">${SEAT[x]}</button></div>`).join('')}</div>
<div class="rule"><button class="paper ${S.line ? '' : 'on'}" id="r0" data-a="rule" data-v="0" aria-pressed="${!S.line}"><b>Match to win</b>The race ends the moment someone has four matching parts.</button><button class="paper ${S.line ? 'on' : ''}" id="r1" data-a="rule" data-v="1" aria-pressed="${S.line}"><b>Match, then finish</b>After matching, you must also cross the start line in one piece. Longer, with a chase at the end.</button></div>
<div class="center">${n > 1 ? `<button class="btn" id="play" data-a="play">Start the race</button>` : '<b>Fill at least two seats to start.</b>'}</div>${help(S.line)}</div>`;
}
function render() {
  const id = document.activeElement?.id, y = scrollY, g = S.g;
  $('#top').innerHTML = g ? `<h1>Animal Racing Board Game</h1><button class="chip ${S.fast ? 'on' : ''}" id="fast" data-a="fast" aria-pressed="${S.fast}">Fast bots</button><button class="chip" id="quit" data-a="quit">${ui.ask ? 'Yes, leave this race' : 'New game'}</button>${ui.ask ? '<button class="chip" id="noquit" data-a="noquit">Keep playing</button>' : ''}` : '';
  if (!g) $('#main').innerHTML = startPage();
  else {
    const me = C.me(g).bot ? g.players[ui.view ?? 0].bot ? g.players.find(p => !p.bot) || C.me(g) : g.players[ui.view ?? 0] : C.me(g); ui.view = me.i;
    $('#main').innerHTML = `<div class="game"><div>${boardSvg(g)}</div><div class="side">${action(g)}${mat(g, me)}${racers(g)}${logs(g)}</div></div>${help(g.line)}`;
  }
  if (id) document.getElementById(id)?.focus({ preventScroll: true }); scrollTo(0, y); if (tipKey) tip(tipKey);
}

/* ---------- running the game ---------- */
const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
// Shows the current state, then lets a bot act, or passes the turn on when it is over
function flow() {
  save(); render(); const g = S.g; clearTimeout(timer); if (!g || g.phase === 'over') { if (g) $('#say').textContent = `${g.players[g.over.who].name} wins`; return; }
  const p = C.me(g), l = g.log.at(-1); if (l) $('#say').textContent = `${g.players[l.who].name} ${l.t}`;
  if (g.phase === 'done') return later(() => { ui.from = g.log.length; ui.seen = g.log.length; C.endTurn(g); flow(); }, p.bot ? wait() : 700);
  if (g.phase === 'move' && !p.bot) { const r = Object.keys(C.reach(g)); if (r.length === 1) return later(() => { const from = p.pos; if (C.move(g, r[0])) run(g, p, from); }, 900); return; }
  if (p.bot) later(() => { const from = p.pos, was = g.phase; C.bot(g); ui.seen = g.log.length; was === 'move' ? run(g, p, from) : flow(); }, wait() * (g.phase === 'keep' ? 1.4 : 1));
}
const wait = () => S.fast ? 160 : 750;
// Walks the token along g.path before showing what happened there
function run(g, p, from) {
  if (calm()) return flow();
  const path = [from, ...g.path], ms = p.bot && S.fast ? 45 : 150; busy = true; save(); let i = 0; hop = { who: p.i, at: from }; render();
  const next = () => { i++; if (i >= path.length || S.g !== g) { busy = false; hop = null; return flow(); } hop.at = path[i]; $('#tokens').innerHTML = tokens(g); later(next, ms); };
  later(next, ms);
}
const act = {
  seat(v) { const o = ['you', 'bot', 'off']; S.seats[v] = o[(o.indexOf(S.seats[v]) + 1) % 3]; save(); render(); },
  rule(v) { S.line = v === '1'; save(); render(); },
  play() {
    const on = S.seats.filter(x => x !== 'off'), solo = on.filter(x => x === 'you').length === 1; let b = 0, h = 0;
    S.g = C.create(Math.floor(Math.random() * 2 ** 31), on.map(x => x === 'bot' ? { name: NAMES[b++], bot: true } : { name: solo ? 'You' : `Player ${++h}` }), S.line); ui = {}; scrollTo(0, 0); flow();
  },
  again() { act.play(); },
  quit() { if (S.g.phase === 'over' || ui.ask) { clearTimeout(timer); busy = false; hop = null; S.g = null; ui = {}; save(); render(); scrollTo(0, 0); } else { ui.ask = true; render(); } },
  noquit() { ui.ask = false; render(); },
  fast() { S.fast = !S.fast; save(); render(); },
};
const play = { // only on a human turn
  deck: (g, v) => C.take(g, v, 'deck'), up: (g, v) => C.take(g, v, 'up'), skip: g => C.skip(g), keep: (g, v) => C.keep(g, v === 'no' ? null : +v), roll: g => C.roll(g),
  steal: (g, v) => { const [i, k] = v.split(' '); return v === 'no' ? C.rob(g, null) : C.rob(g, +i, k); },
};
function press(b) {
  const { a, v } = b.dataset, g = S.g; if (act[a]) return act[a](v);
  if (!g || busy || C.me(g).bot) return; ui.ask = false;
  if (a === 'move') { const p = C.me(g), from = p.pos; if (C.move(g, v)) run(g, p, from); return; }
  if (play[a]?.(g, v)) flow();
}
function boot() {
  const start = d => {
    S = { ...S, ...load(), ...(d?.S || {}) }; if (S.g && S.g.v !== 5) S.g = null; /* races saved under older rules */ flow();
    tips();
    document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) press(b); });
    document.addEventListener('keydown', e => { const b = e.target.closest?.('g[data-a]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b); } });
    document.addEventListener('toggle', e => { if (e.target.id === 'help') ui.help = e.target.open; }, true);
  };
  const h = window.claude?.hot; h?.snapshot?.(() => ({ S })); h?.ready ? h.ready(start) : start(h?.data ?? {});
}
return { boot, debug: { get S() { return S; }, flow } };
})();
