// Rules for the cards-only game. No drawing code here, so bots can play it in Node (see sim.js).
// The whole game state is plain JSON.
(() => {
const rnd = s => { s.r = (s.r + 0x6D2B79F5) | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (s, n) => Math.floor(rnd(s) * n);
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- tuning: change these first ---------- */
const RULES = { copies: 2 }; // copies of each card. With 2, no single rival can lock you out of a part
const PARTS = ['head', 'body', 'front', 'hind'];
const PART_NAME = { head: 'Head', body: 'Body', front: 'Front limbs', hind: 'Hind limbs' };
// Same ids as animal-racing-board, so its speeds and abilities can be added back when racing returns
const ANIMALS = { cheetah: 'Cheetah', eagle: 'Eagle', croc: 'Crocodile', snake: 'Snake', kangaroo: 'Kangaroo', elephant: 'Elephant', frog: 'Frog', goat: 'Goat', shark: 'Shark', monkey: 'Monkey', turtle: 'Turtle', rabbit: 'Rabbit' };
const KINDS = Object.keys(ANIMALS);

/* ---------- reading an animal ---------- */
const count = (parts, a) => PARTS.filter(k => parts[k] === a).length;
function best(parts) { // the animal these parts are closest to
  const a = PARTS.map(k => parts[k]).sort((x, y) => count(parts, y) - count(parts, x))[0]; return { a, n: count(parts, a) };
}
const having = (p, k, a) => ({ ...p.parts, [k]: a }); // this player's parts with one swapped

/* ---------- setting up ---------- */
function create(seed, seats) {
  const s = { v: 1, seed, r: seed | 0, round: 1, turn: 0, phase: 'draw', deck: {}, up: {}, drawn: null, last: null, over: null };
  PARTS.forEach(k => { s.deck[k] = shuffle(s, KINDS.flatMap(a => Array(RULES.copies).fill(a))); });
  s.players = seats.map(({ name, bot }, i) => ({ i, name, bot: !!bot, parts: {} }));
  // Everyone starts with four parts from four different animals
  s.players.forEach(p => PARTS.forEach(k => { const d = s.deck[k]; let j = d.length - 1; while (Object.values(p.parts).includes(d[j])) j--; p.parts[k] = d.splice(j, 1)[0]; }));
  PARTS.forEach(k => s.up[k] = [s.deck[k].pop()]);
  s.turn = s.first = ri(s, s.players.length); // going first helps, so it is random
  return s;
}
const me = s => s.players[s.turn];
const top = (s, k) => s.up[k].at(-1);

/* ---------- a turn: draw one card, then take it or keep yours ---------- */
function draw(s, k) { // from the face-down pile
  if (s.phase !== 'draw') return false;
  if (!s.deck[k].length) { const t = s.up[k].pop(); s.deck[k] = shuffle(s, s.up[k]); s.up[k] = [t]; }
  s.drawn = { part: k, a: s.deck[k].pop() }; s.phase = 'keep'; return true;
}
function grab(s, k) { // the top face-up card swaps straight in
  if (s.phase !== 'draw' || !top(s, k)) return false;
  return swap(s, k, s.up[k].pop(), 'up');
}
function choose(s, take) {
  if (s.phase !== 'keep') return false; const { part, a } = s.drawn; s.drawn = null;
  if (take) return swap(s, part, a, 'deck');
  s.up[part].push(a); s.last = { who: s.turn, part, a, did: 'kept' }; return next(s);
}
function swap(s, k, a, from) {
  const p = me(s); s.up[k].push(p.parts[k]); p.parts[k] = a; s.last = { who: s.turn, part: k, a, did: from };
  if (best(p.parts).n === 4) { s.over = { who: s.turn, a }; s.phase = 'over'; return true; }
  return next(s);
}
function next(s) { s.turn = (s.turn + 1) % s.players.length; if (s.turn === s.first) s.round++; s.phase = 'draw'; return true; }

/* ---------- a simple bot ---------- */
function goal(s, p) { // most matching parts, then whichever missing parts are easiest to get
  let g = null; KINDS.forEach(a => {
    let v = 0; PARTS.forEach(k => { v += p.parts[k] === a ? 10 : top(s, k) === a ? 3 : -s.players.filter(q => q !== p && q.parts[k] === a).length * 7 / RULES.copies; });
    if (!g || v > g.v) g = { a, v };
  }); return g.a;
}
function bot(s) { // takes one step of the current turn
  const p = me(s), a = goal(s, p), miss = PARTS.filter(k => p.parts[k] !== a);
  if (s.phase === 'draw') { const up = miss.find(k => top(s, k) === a); return up ? grab(s, up) : draw(s, miss[ri(s, miss.length)]); }
  if (s.phase === 'keep') {
    const { part, a: c } = s.drawn; if (c === a) return choose(s, true);
    if (best(p.parts).n < 3 && best(having(p, part, c)).n > best(p.parts).n) return choose(s, true);
    // Standoff: rivals hold everything this bot still needs. Now and then it swaps its spare part, which frees that card.
    const held = k => s.players.filter(q => q !== p && q.parts[k] === a).length >= RULES.copies;
    return choose(s, miss.includes(part) && miss.every(held) && rnd(s) < 0.25);
  }
  return false;
}

globalThis.Core = { RULES, PARTS, PART_NAME, ANIMALS, KINDS, count, best, having, create, me, top, draw, grab, choose, bot };
})();
