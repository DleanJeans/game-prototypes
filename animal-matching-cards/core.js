// Rules for the cards-only game. No drawing code here, so bots can play it in Node (see sim.js).
// The whole game state is plain JSON.
(() => {
const rnd = s => { s.r = (s.r + 0x6D2B79F5) | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (s, n) => Math.floor(rnd(s) * n);
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- tuning: change these first ---------- */
const RULES = { copies: 1 }; // copies of each card. With 1, a part is on one player or in its piles
const PARTS = ['head', 'body', 'front', 'hind'];
// Shared animals keep their ids from animal-racing-board, so its speeds and abilities can be added back when racing returns
// All are vertebrates with four limbs, so every part has a match on every other animal
const KINDS = ['cheetah', 'eagle', 'croc', 'hippo', 'kangaroo', 'elephant', 'frog', 'goat', 'shark', 'monkey', 'turtle', 'rabbit', 'giraffe', 'penguin', 'fox', 'zebra'];
// Fewest animals that always leave cards to draw. Finished animals leave the game, so longer games need more of them
const least = (players, goal) => Math.max(6, players * goal + 2);

/* ---------- reading an animal ---------- */
const count = (parts, a) => PARTS.filter(k => parts[k] === a).length;
function best(parts) { // the animal these parts are closest to
  const a = PARTS.map(k => parts[k]).sort((x, y) => count(parts, y) - count(parts, x))[0]; return { a, n: count(parts, a) };
}
const having = (p, k, a) => ({ ...p.parts, [k]: a }); // this player's parts with one swapped

/* ---------- setting up ---------- */
// n = how many animals are in the game, picked at random. goal = how many animals a player must build to win
function create(seed, seats, n = KINDS.length, goal = 1) {
  const s = { v: 5, goal, seed, r: seed | 0, round: 1, turn: 0, moves: 0, phase: 'draw', deck: {}, up: {}, last: null, over: null };
  n = Math.min(KINDS.length, Math.max(least(seats.length, goal), n)); const picked = shuffle(s, [...KINDS]).slice(0, n); s.kinds = KINDS.filter(a => picked.includes(a));
  // Everyone starts with four parts from four different animals. With few animals a deal can fail, so deal again until it works.
  do {
    PARTS.forEach(k => { s.deck[k] = shuffle(s, s.kinds.flatMap(a => Array(RULES.copies).fill(a))); });
    s.players = seats.map(({ name, bot }, i) => ({ i, name, bot: !!bot, done: [], parts: Object.fromEntries(PARTS.map(k => [k, s.deck[k].pop()])) }));
  } while (s.players.some(p => best(p.parts).n > 1));
  PARTS.forEach(k => s.up[k] = [s.deck[k].pop()]);
  s.turn = s.first = ri(s, s.players.length); // going first helps, so it is random
  return s;
}
const me = s => s.players[s.turn];
const top = (s, k) => s.up[k].at(-1);

/* ---------- a turn: take one card from a face-down or a face-up pile. It always replaces yours ---------- */
function draw(s, k) { // blind, from the face-down pile
  if (s.phase !== 'draw') return false;
  if (!s.deck[k].length) { const t = s.up[k].pop(); s.deck[k] = shuffle(s, s.up[k]); s.up[k] = [t]; }
  return swap(s, k, s.deck[k].pop(), 'deck');
}
function grab(s, k) { // the top face-up card
  if (s.phase !== 'draw' || !top(s, k)) return false;
  return swap(s, k, s.up[k].pop(), 'up');
}
function swap(s, k, a, from) {
  const p = me(s); s.up[k].push(p.parts[k]); p.parts[k] = a; s.last = { who: s.turn, part: k, a, from }; s.moves = (s.moves || 0) + 1;
  if (best(p.parts).n === 4) {
    p.done.push(a); if (p.done.length >= s.goal) { s.over = { who: s.turn, a }; s.phase = 'over'; return true; }
    s.last.built = a; restart(s, p);
  }
  return next(s);
}
// After building an animal its cards are out of the game, and the player gets a new mixed-up hand from the draw piles.
function restart(s, p) {
  const find = () => { // the most mixed hand out of many tries
    let hand = null; if (PARTS.every(k => s.deck[k].length)) for (let i = 0; i < 80 && !(hand && best(hand).n === 1); i++) { const h = Object.fromEntries(PARTS.map(k => [k, s.deck[k][ri(s, s.deck[k].length)]])); if (!hand || best(h).n < best(hand).n) hand = h; }
    return hand;
  };
  let hand = find();
  // When the draw piles are too small for that, everything but the top face-up cards goes in first
  if (!hand || best(hand).n > 1) { PARTS.forEach(k => { const t = s.up[k].pop(); s.deck[k].push(...s.up[k]); s.up[k] = [t]; }); hand = find(); }
  PARTS.forEach(k => { const d = s.deck[k]; d.splice(d.indexOf(hand[k]), 1); shuffle(s, d); }); p.parts = hand;
}
function next(s) { s.turn = (s.turn + 1) % s.players.length; if (s.turn === s.first) s.round++; s.phase = 'draw'; return true; }

/* ---------- a simple bot ---------- */
function goal(s, p) { // most matching parts, then whichever missing parts are easiest to get
  const gone = s.players.flatMap(q => q.done); let g = null; s.kinds.filter(a => !gone.includes(a)).forEach(a => {
    let v = 0; PARTS.forEach(k => { v += p.parts[k] === a ? 10 : top(s, k) === a ? 3 : -s.players.filter(q => q !== p && q.parts[k] === a).length * 7 / RULES.copies; });
    if (!g || v > g.v) g = { a, v };
  }); return g.a;
}
function bot(s) { // takes one whole turn
  const p = me(s), a = goal(s, p), miss = PARTS.filter(k => p.parts[k] !== a), up = miss.find(k => top(s, k) === a);
  if (up) return grab(s, up);
  // Give up a part the next player is not collecting, if there is a choice
  const q = s.players[(s.turn + 1) % s.players.length], safe = miss.filter(k => p.parts[k] !== best(q.parts).a), from = safe.length ? safe : miss;
  return draw(s, from[ri(s, from.length)]);
}

globalThis.Core = { RULES, PARTS, KINDS, least, count, best, having, create, me, top, draw, grab, bot };
})();
