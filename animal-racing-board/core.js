// Rules for the board game. No drawing code here, so bots can play it in Node (see sim.js).
// The whole game state is plain JSON.
(() => {
const rnd = s => { s.r = (s.r + 0x6D2B79F5) | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (s, n) => Math.floor(rnd(s) * n);
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- tuning: change these first ---------- */
const RULES = {
  dice: 1,          // dice rolled each turn
  copies: 2,        // copies of each part. A racer can only hold one of them, so with 2 nobody can lock a rival out alone
  rough: 3,         // steps to enter water or rock without the right limbs (1 with them). Too few left: you stop before it
  graze: 1,         // extra steps from food for the Big appetite head
  food: 3,          // extra steps from food your head can eat
  foodM: 4,         // the same, for a medium body
  bite: 2,          // steps lost on the next turn
  poison: 1,        // steps lost per turn
  poisonTurns: 3,
  steady: 2,        // the turtle head draws a card on a roll this low
  ram: 3,           // spaces pushed back
};
const PARTS = ['head', 'body', 'front', 'hind'];
const PART_NAME = { head: 'Head', body: 'Body', front: 'Front limbs', hind: 'Hind limbs' };
const SIZE = { S: { n: 'Small', step: 1, t: '+1 step' }, M: { n: 'Medium', step: 0, t: `Food gives ${RULES.foodM} steps, not ${RULES.food}` }, L: { n: 'Large', step: -1, t: '−1 step. Attacks do nothing to you' } };
const SKILL = { swim: 'Swim', climb: 'Climb', air: 'Cross gaps' };

/* ---------- animals ---------- */
// head: eats + one ability. body: size. limbs: steps + skills.
const ANIMALS = {
  cheetah:  { n: 'Cheetah',  head: { eats: ['meat'], ab: 'bite' },            body: 'M', front: { n: 'Sprinting legs', sp: 2, sk: [] },              hind: { n: 'Sprinting legs', sp: 2, sk: [] } },
  eagle:    { n: 'Eagle',    head: { eats: ['meat'], ab: 'eye' },             body: 'S', front: { n: 'Wings', sp: 1, sk: ['air'] },                  hind: { n: 'Talons', sp: 1, sk: ['climb'] } },
  croc:     { n: 'Crocodile', head: { eats: ['meat'], ab: 'bite' },           body: 'L', front: { n: 'Paddle legs', sp: 1, sk: ['swim'] },           hind: { n: 'Paddle legs', sp: 1, sk: ['swim'] } },
  snake:    { n: 'Snake',    head: { eats: ['meat'], ab: 'poison' },          body: 'S', front: { n: 'Coil', sp: 0, sk: ['swim', 'climb'] },         hind: { n: 'Rattle coil', sp: 0, sk: ['swim', 'climb'] } },
  kangaroo: { n: 'Kangaroo', head: { eats: ['fruit'], ab: 'graze' },          body: 'M', front: { n: 'Boxing arms', sp: 1, sk: ['climb'] },          hind: { n: 'Jumping legs', sp: 2, sk: ['air'] } },
  elephant: { n: 'Elephant', head: { eats: ['fruit'], ab: 'trunk' },          body: 'L', front: { n: 'Tree trunk legs', sp: 1, sk: ['swim'] },       hind: { n: 'Tree trunk legs', sp: 1, sk: ['swim'] } },
  frog:     { n: 'Frog',     head: { eats: ['fruit', 'meat'], ab: 'tongue' }, body: 'S', front: { n: 'Gliding hands', sp: 0, sk: ['swim', 'air'] },  hind: { n: 'Springy legs', sp: 1, sk: ['swim', 'air'] } },
  goat:     { n: 'Goat',     head: { eats: ['fruit'], ab: 'ram' },            body: 'M', front: { n: 'Hooves', sp: 1, sk: ['climb'] },               hind: { n: 'Hooves', sp: 1, sk: ['climb'] } },
  shark:    { n: 'Shark',    head: { eats: ['meat'], ab: 'maul' },            body: 'M', front: { n: 'Fins', sp: 1, sk: ['swim'] },                  hind: { n: 'Tail fins', sp: 2, sk: ['swim'] } },
  monkey:   { n: 'Monkey',   head: { eats: ['fruit'], ab: 'steal' },          body: 'M', front: { n: 'Swinging arms', sp: 0, sk: ['climb', 'air'] }, hind: { n: 'Grabby feet', sp: 1, sk: ['climb'] } },
  turtle:   { n: 'Turtle',   head: { eats: ['fruit'], ab: 'steady' },         body: 'L', front: { n: 'Flippers', sp: 1, sk: ['swim'] },              hind: { n: 'Sturdy legs', sp: 1, sk: ['swim', 'climb'] } },
  rabbit:   { n: 'Rabbit',   head: { eats: ['fruit'], ab: 'alert' },          body: 'S', front: { n: 'Quick paws', sp: 2, sk: [] },                  hind: { n: 'Leaping legs', sp: 2, sk: ['air'] } },
};
const KINDS = Object.keys(ANIMALS);
const ABILITY = {
  bite:   { n: 'Bite', s: `Slows close rivals by ${RULES.bite} steps`, t: `Rivals beside you lose ${RULES.bite} steps next turn` },
  poison: { n: 'Poison', s: `Slows close rivals for ${RULES.poisonTurns} turns`, t: `Rivals beside you lose ${RULES.poison} step${RULES.poison === 1 ? "" : "s"} for ${RULES.poisonTurns} turns` },
  ram:    { n: 'Ram', s: `Knocks close rivals back ${RULES.ram}`, t: `Rivals beside you go back ${RULES.ram} spaces` },
  eye:    { n: 'Sharp eyes', s: 'Bonus draws show 2 cards', t: 'Bonus draws show 2 cards. Keep the one you want' },
  graze:  { n: 'Big appetite', t: `Food gives ${RULES.graze} more step` },
  trunk:  { n: 'Trunk', t: 'Reaches food one space away' },
  maul:   { n: 'Shark bite', s: 'Bites twice as hard on water', t: `Rivals beside you lose ${RULES.bite} steps next turn, or ${RULES.bite * 2} if you stop on water` },
  steal:  { n: 'Steal', s: 'Swaps a part with a close rival', t: 'When you stop beside a rival, you may swap one part with them' },
  steady: { n: 'Slow and steady', s: `Rolling 1 to ${RULES.steady} gives a draw`, t: `Rolling 1 to ${RULES.steady} gives a bonus draw` },
  alert:  { n: 'Big ears', s: 'Attacks miss you', t: 'Attacks and thieves miss you' },
  tongue: { n: 'Long tongue', t: 'Eats fruit and meat' },
};

/* ---------- the board: a loop of 32 spaces with three shortcuts ---------- */
// t = terrain (grass, water, rock, gap). k = what happens when you stop there.
const LOOP = ['start', '', 'fruit', 'head', '', 'meat', '~', 'fruit', 'lab', 'body', '^', 'meat', '', 'fruit', 'front', '^', 'lab', 'meat', '~', 'hind', '', 'fruit', '^', 'meat', 'lab', 'head', '~', 'fruit', '', 'body', 'meat', ''];
const N = {}, SIZE_LOOP = LOOP.length;
LOOP.forEach((k, i) => {
  const e = SIZE_LOOP / 4, [x, y] = i <= e ? [e - i, e] : i <= 2 * e ? [0, 2 * e - i] : i <= 3 * e ? [i - 2 * e, 0] : [e, i - 3 * e];
  N[i] = { id: i, x, y, t: k === '~' ? 'water' : k === '^' ? 'rock' : 'grass', k: k === '~' || k === '^' ? '' : k, next: [(i + 1) % SIZE_LOOP], at: i };
});
const PATHS = [
  { n: 'River', from: 4, to: 12, t: 'water', skill: 'swim', id: 'r', at: [[3, 7, ''], [2, 6, 'meat'], [1, 5, '']] },
  { n: 'Mountain pass', from: 12, to: 20, t: 'rock', skill: 'climb', id: 'm', at: [[1, 3, ''], [2, 2, 'fruit'], [3, 1, '']] },
  { n: 'Canyon', from: 20, to: 28, t: 'gap', skill: 'air', id: 'c', at: [[5, 1, ''], [6, 2, ''], [7, 3, '']] },
];
PATHS.forEach(p => p.at.forEach(([x, y, k], i) => {
  const id = p.id + (i + 1), last = i === p.at.length - 1;
  N[id] = { id, x, y, t: p.t, k, next: [last ? p.to : p.id + (i + 2)], at: p.from + (p.to - p.from) * (i + 1) / (p.at.length + 1), fork: p.from };
  if (!i) N[p.from].next.push(id);
}));
const same = (a, b) => String(a) === String(b);
const beside = (a, b) => same(a, b) || N[a].next.some(n => same(n, b)) || N[b].next.some(n => same(n, a));

/* ---------- reading an animal ---------- */
const size = p => ANIMALS[p.parts.body].body;
const head = p => ANIMALS[p.parts.head].head;
const speed = p => ANIMALS[p.parts.front].front.sp + ANIMALS[p.parts.hind].hind.sp + SIZE[size(p)].step;
const skills = p => new Set([...ANIMALS[p.parts.front].front.sk, ...ANIMALS[p.parts.hind].hind.sk]);
const ATTACKS = ['bite', 'maul', 'poison', 'ram', 'steal'];
const safe = p => size(p) === 'L' || head(p).ab === 'alert'; // nobody can attack or rob them
const NEED = { water: 'swim', rock: 'climb', gap: 'air' };
// Steps to enter a space. Gaps are closed without wings or a jump.
const cost = (sk, n) => N[n].t === 'grass' || sk.has(NEED[N[n].t]) ? 1 : N[n].t === 'gap' ? Infinity : RULES.rough;
const boost = p => (size(p) === 'M' ? RULES.foodM : RULES.food) + (head(p).ab === 'graze' ? RULES.graze : 0);
function best(p) { // the animal this player is closest to
  const c = {}; PARTS.forEach(k => c[p.parts[k]] = (c[p.parts[k]] || 0) + 1);
  const a = Object.keys(c).sort((x, y) => c[y] - c[x])[0]; return { a, n: c[a] };
}

/* ---------- setting up ---------- */
// line: false = win the moment all four parts match. true = then you must also cross START as a whole animal.
function create(seed, seats, line = false) {
  const s = { v: 5, line, seed, r: seed | 0, round: 1, turn: 0, deck: {}, up: {}, log: [], over: null };
  PARTS.forEach(k => { s.deck[k] = shuffle(s, KINDS.flatMap(a => Array(RULES.copies).fill(a))); });
  s.players = seats.map(({ name, bot }, i) => ({ i, name, bot: !!bot, pos: 0, laps: 0, limp: 0, poison: 0, parts: {} }));
  // Everyone starts as a complete mess: four parts from four different animals.
  s.players.forEach(p => PARTS.forEach(k => { const d = s.deck[k]; let j = d.length - 1; while (Object.values(p.parts).includes(d[j])) j--; p.parts[k] = d.splice(j, 1)[0]; }));
  PARTS.forEach(k => s.up[k] = [s.deck[k].pop()]);
  begin(s); return s;
}
const me = s => s.players[s.turn];
const note = (s, t) => { s.log.push({ who: s.turn, t }); if (s.log.length > 40) s.log.shift(); };
function begin(s) { Object.assign(s, { draws: [{ part: null, why: 'turn' }], drawn: null, moved: false, ate: false, hit: [], steal: null, stole: false, die: 0, steps: 0, phase: 'draw' }); }

/* ---------- drawing cards ---------- */
const top = (s, k) => s.up[k][s.up[k].length - 1];
const may = (s, k) => s.phase === 'draw' && (!s.draws[0].part || s.draws[0].part === k);
// Face-up cards are the prize for racing: only finishing a lap lets you take one.
const mayUp = (s, k) => may(s, k) && s.draws[0].why === 'lap' && !!top(s, k);
function blind(s, k) {
  if (!s.deck[k].length) { const t = s.up[k].pop(); s.deck[k] = shuffle(s, s.up[k]); s.up[k] = t ? [t] : []; note(s, `reshuffled the ${PART_NAME[k].toLowerCase()} pile`); }
  return s.deck[k].pop();
}
function place(s, k, a) { const p = me(s), old = p.parts[k]; p.parts[k] = a; s.up[k].push(old); }
function take(s, k, from) {
  if (!may(s, k)) return false;
  if (from === 'up') { if (!mayUp(s, k)) return false; const a = s.up[k].pop(); place(s, k, a); note(s, `took the face-up ${ANIMALS[a].n.toLowerCase()} ${PART_NAME[k].toLowerCase()}`); return drew(s); }
  const cards = [blind(s, k)]; if (head(me(s)).ab === 'eye' && s.draws[0].why !== 'turn') cards.push(blind(s, k));
  s.drawn = { part: k, cards: cards.filter(Boolean) }; if (!s.drawn.cards.length) { s.drawn = null; return false; }
  s.phase = 'keep'; return true;
}
// i = which drawn card to attach, or null to toss them all
function keep(s, i) {
  if (s.phase !== 'keep') return false;
  const { part, cards } = s.drawn; cards.forEach((a, j) => { if (j !== i) s.up[part].push(a); });
  if (i != null && cards[i]) { place(s, part, cards[i]); note(s, `took ${ANIMALS[cards[i]].n.toLowerCase()} ${PART_NAME[part].toLowerCase()}`); }
  else note(s, `drew ${PART_NAME[part].toLowerCase()} and kept the old one`);
  s.drawn = null; return drew(s);
}
function skip(s) { if (s.phase !== 'draw') return false; return drew(s); }
function drew(s) {
  if (best(me(s)).n === 4 && !s.line) return win(s);
  s.draws.shift(); return go(s);
}
function win(s, who = s.turn) { s.over = { who, a: s.players[who].parts.head }; s.phase = 'over'; s.log.push({ who, t: `is a whole ${ANIMALS[s.over.a].n.toLowerCase()} and wins` }); return true; }
function go(s) { s.phase = s.draws.length ? 'draw' : s.moved ? 'done' : 'roll'; return true; }

/* ---------- moving ---------- */
function roll(s) {
  if (s.phase !== 'roll') return false; const p = me(s);
  s.dice = Array.from({ length: RULES.dice }, () => 1 + ri(s, 6)); s.die = s.dice.reduce((a, b) => a + b, 0); const hurt = p.limp + (p.poison ? RULES.poison : 0);
  s.sum = { die: s.die, speed: speed(p), hurt }; s.steps = Math.max(1, s.die + s.sum.speed - hurt);
  p.limp = 0; if (p.poison) p.poison--; s.phase = 'move';
  if (head(p).ab === 'steady' && s.die <= RULES.steady) { s.draws.push({ part: null, why: 'steady' }); note(s, `rolled ${s.die} and earned a draw`); }
  return true;
}
// Where the roll takes this player: { id: { path } }. All steps are used, so there is one landing space, or one per route at a fork.
function reach(s) {
  const p = me(s), sk = skills(p), out = {};
  const walk = (id, left, path) => {
    const go = N[id].next.filter(n => cost(sk, n) <= left);
    // A route you cannot afford is not offered while another is open. With none open you stop, but never without moving.
    if (left > 0 && go.length) return go.forEach(n => walk(n, left - cost(sk, n), [...path, n]));
    if (!path.length) path = [N[id].next[0]];
    const end = path[path.length - 1]; if (!out[end]) out[end] = { path };
  };
  walk(p.pos, s.steps, []); return out;
}
function move(s, id) {
  const r = s.phase === 'move' && reach(s)[id]; if (!r) return false; const p = me(s);
  p.pos = N[id].id; s.path = r.path; s.moved = true;
  if (r.path.some(n => same(n, 0))) { p.laps++; if (s.line && best(p).n === 4) return win(s); s.draws.push({ part: null, why: 'lap' }); note(s, 'finished a lap'); }
  const n = N[id]; if (PARTS.includes(n.k)) s.draws.push({ part: n.k, why: 'space' }); if (n.k === 'lab') s.draws.push({ part: null, why: 'lab' });
  attack(s);
  s.again = !s.ate && !!food(p, id);
  if (s.again) { s.ate = true; s.steps = boost(p); note(s, `ate ${food(p, id)} for ${s.steps} more steps`); }
  if (head(p).ab === 'steal' && !s.stole) s.steal = near(s).filter(q => !safe(q)).map(q => q.i);
  if (s.steal?.length) { s.phase = 'steal'; return true; }
  return onward(s);
}
function onward(s) { s.steal = null; if (s.again) { s.phase = 'move'; return true; } return go(s); } // run on after food, or finish the turn
// Rivals this player can reach from where they stopped. Nobody is touched on the starting line.
const near = s => s.players.filter(q => q !== me(s) && beside(me(s).pos, q.pos) && (q.pos !== 0 || q.laps));
// Swap part k with rival i, or pass null to leave them alone
function rob(s, i, k) {
  if (s.phase !== 'steal') return false; if (i == null) return onward(s);
  if (!s.steal.includes(i) || !PARTS.includes(k)) return false;
  const p = me(s), q = s.players[i], a = q.parts[k]; q.parts[k] = p.parts[k]; p.parts[k] = a; s.stole = true;
  note(s, `stole ${ANIMALS[a].n.toLowerCase()} ${PART_NAME[k].toLowerCase()} from ${q.name}`);
  if (!s.line) { if (best(p).n === 4) return win(s); if (best(q).n === 4) return win(s, i); }
  return onward(s);
}
function food(p, id) {
  const h = head(p), near = h.ab === 'trunk' ? Object.keys(N).filter(n => beside(id, n)) : [id];
  const f = near.find(n => h.eats.includes(N[n].k)); return f == null ? null : N[f].k;
}
function attack(s) {
  const p = me(s), ab = head(p).ab; if (!ATTACKS.includes(ab) || ab === 'steal') return;
  near(s).forEach(q => {
    if (s.hit.includes(q.i)) return;
    s.hit.push(q.i); if (safe(q)) return note(s, `could not hurt ${q.name}`);
    if (ab === 'bite') { q.limp = RULES.bite; note(s, `bit ${q.name}`); }
    if (ab === 'maul') { const w = N[p.pos].t === 'water'; q.limp = RULES.bite * (w ? 2 : 1); note(s, `bit ${q.name}${w ? ' hard' : ''}`); }
    if (ab === 'poison') { q.poison = RULES.poisonTurns; note(s, `poisoned ${q.name}`); }
    if (ab === 'ram') { q.pos = N[q.pos].fork ?? Math.max(0, q.pos - RULES.ram); note(s, `rammed ${q.name} backwards`); }
  });
}
function endTurn(s) { if (s.phase !== 'done') return false; s.turn = (s.turn + 1) % s.players.length; if (!s.turn) s.round++; begin(s); return true; }

/* ---------- a simple bot ---------- */
function goal(s, p) { // most matching parts, then whichever missing parts are least held by rivals
  let g = null; KINDS.forEach(a => {
    let v = 0; PARTS.forEach(k => { v += p.parts[k] === a ? 10 : top(s, k) === a ? 3 : -s.players.filter(q => q !== p && q.parts[k] === a).length * 7 / RULES.copies; }); // copies rivals hold are out of reach
    if (!g || v > g.v) g = { a, v };
  }); return g.a;
}
const mob = p => speed(p) + skills(p).size * 0.7;
function better(p, k, a) { return mob({ parts: { ...p.parts, [k]: a } }) > mob(p) + 0.4; }
function bot(s) { // takes one step of the current turn
  const p = me(s), a = best(p).n === 4 ? p.parts.head : goal(s, p), miss = PARTS.filter(k => p.parts[k] !== a);
  if (s.phase === 'draw') {
    const ok = PARTS.filter(k => may(s, k)), up = ok.find(k => miss.includes(k) && mayUp(s, k) && top(s, k) === a); if (up) return take(s, up, 'up');
    const want = ok.filter(k => miss.includes(k)); return want.length ? take(s, want[ri(s, want.length)], 'deck') : skip(s);
  }
  if (s.phase === 'keep') {
    const { part, cards } = s.drawn; let i = cards.indexOf(a);
    if (i < 0 && best(p).n < 3) i = cards.findIndex(c => PARTS.some(k => k !== part && p.parts[k] === c) && p.parts[part] !== a);
    if (i < 0 && p.parts[part] !== a) i = cards.findIndex(c => better(p, part, c));
    // Standoff: rivals hold everything this bot still needs. Now and then it swaps its spare part, which frees that card.
    const held = k => s.players.filter(q => q !== p && q.parts[k] === a).length >= RULES.copies;
    if (i < 0 && miss.includes(part) && miss.every(held) && rnd(s) < 0.25) i = 0;
    return keep(s, i < 0 ? null : i);
  }
  if (s.phase === 'roll') return roll(s);
  if (s.phase === 'move') {
    const r = reach(s); let g = null;
    for (const id in r) {
      const n = N[id], lap = r[id].path.some(x => same(x, 0)); let v = n.at * 0.22 + (lap ? SIZE_LOOP * 0.22 + 3 : 0);
      if (miss.includes(n.k) || n.k === 'lab') v += 3; if (!s.ate && food(p, id)) v += 2;
      if (best(p).n < 4 && ATTACKS.includes(head(p).ab)) s.players.forEach(q => { if (q !== p && beside(id, q.pos) && !safe(q)) v += best(q).n * 0.4; });
      if (!g || v > g.v) g = { id, v };
    }
    return move(s, g.id);
  }
  if (s.phase === 'steal') { // take what helps, or break up a rival's set, but never hand anyone the win
    let g = { v: 0 }; const n = q => PARTS.filter(k => q.parts[k] === a).length;
    s.steal.forEach(i => PARTS.forEach(k => {
      const q = s.players[i], x = { parts: { ...p.parts, [k]: q.parts[k] } }, y = { parts: { ...q.parts, [k]: p.parts[k] } };
      const v = best(p).n === 4 || best(y).n === 4 ? 0 : 10 * (n(x) - n(p)) + 3 * (best(q).n - best(y).n); if (v > g.v) g = { v, i, k };
    })); return rob(s, g.i ?? null, g.k);
  }
  if (s.phase === 'done') return endTurn(s);
  return false;
}

globalThis.Core = { RULES, PARTS, PART_NAME, SIZE, SKILL, ANIMALS, KINDS, ABILITY, N, PATHS, SIZE_LOOP, same, beside, size, head, speed, skills, boost, best, create, me, top, may, mayUp, take, keep, skip, roll, reach, move, rob, near, safe, food, endTurn, bot, goal };
})();
