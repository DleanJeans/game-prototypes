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
function best(parts) { // the animal these parts are closest to. Cards nobody can see are null and count for nothing
  const a = PARTS.map(k => parts[k]).filter(Boolean).sort((x, y) => count(parts, y) - count(parts, x))[0]; return { a, n: a ? count(parts, a) : 0 };
}
const having = (parts, k, a) => ({ ...parts, [k]: a }); // these parts with one swapped
const open = p => p.hands.map((_, h) => h).filter(h => best(p.hands[h]).n < 4); // the animals this player is still building

/* ---------- hidden cards ---------- */
// What everybody at the table knows about a player's cards. With hidden cards that is only what they took face up, and
// the animals they finished. Bots plan with this, so they never look at a hidden card.
const known = (s, p) => !s.hidden ? p.hands : p.hands.map((x, h) => best(x).n === 4 ? x : Object.fromEntries(PARTS.map(k => [k, p.open[h]?.[k] ? x[k] : null])));
// The game as player i may see it. All cards are shown again when the game is over.
function view(s, i) {
  if (!s.hidden || s.over) return s; const none = Object.fromEntries(PARTS.map(k => [k, null])), l = s.last, d = s.held;
  return { ...s, players: s.players.map(p => p.i === i ? p : { ...p, hands: p.hands.map(x => best(x).n === 4 ? x : none) }),
    last: l && l.who !== i && l.from === 'deck' && !l.built ? { ...l, a: null } : l, held: d && s.turn !== i && d.from === 'deck' ? { ...d, a: null } : d };
}

/* ---------- setting up ---------- */
// n = how many animals are in the game, picked at random. goal = how many animals a player must build to win
// together = build them all at the same time, each with its own four cards, instead of one after another
// hidden = rivals' cards stay face down
function create(seed, seats, n = KINDS.length, goal = 1, together = false, hidden = false) {
  together = together && goal > 1; const s = { v: 7, goal, together, hidden, seed, r: seed | 0, round: 1, turn: 0, moves: 0, phase: 'draw', deck: {}, up: {}, held: null, last: null, over: null };
  n = Math.min(KINDS.length, Math.max(least(seats.length, goal), n)); const picked = shuffle(s, [...KINDS]).slice(0, n); s.kinds = KINDS.filter(a => picked.includes(a));
  // Every animal starts as four parts from four different animals. With few animals a deal can fail, so deal again until it works.
  do {
    PARTS.forEach(k => { s.deck[k] = shuffle(s, s.kinds.flatMap(a => Array(RULES.copies).fill(a))); });
    s.players = seats.map(({ name, bot }, i) => ({ i, name, bot: !!bot, done: [], open: [], // open: which cards were taken face up, for each hand
      hands: Array.from({ length: together ? goal : 1 }, () => Object.fromEntries(PARTS.map(k => [k, s.deck[k].pop()]))) }));
  } while (s.players.some(p => p.hands.some(x => best(x).n > 1)));
  PARTS.forEach(k => s.up[k] = [s.deck[k].pop()]);
  s.turn = s.first = ri(s, s.players.length); // going first helps, so it is random
  return s;
}
const me = s => s.players[s.turn];
const top = (s, k) => s.up[k].at(-1);

/* ---------- a turn: take one card from a face-down or a face-up pile. It always replaces one of yours ---------- */
function draw(s, k) { // blind, from the face-down pile
  if (s.phase !== 'draw') return false;
  if (!s.deck[k].length) { const t = s.up[k].pop(); s.deck[k] = shuffle(s, s.up[k]); s.up[k] = [t]; }
  return hold(s, k, s.deck[k].pop(), 'deck');
}
function grab(s, k) { // the top face-up card
  if (s.phase !== 'draw' || !top(s, k)) return false;
  return hold(s, k, s.up[k].pop(), 'up');
}
// With one animal to build the card goes straight on it. With more, the player sees the card and then picks an animal.
function hold(s, part, a, from) {
  const o = open(me(s)); s.held = { part, a, from }; s.phase = 'place'; if (o.length === 1) return place(s, o[0]);
  s.last = { who: s.turn, hand: -1, part, a, from }; s.moves++; return true;
}
function place(s, h) {
  const p = me(s), parts = p.hands[h]; if (s.phase !== 'place' || !parts || best(parts).n === 4) return false;
  const { part: k, a, from } = s.held; s.held = null; s.up[k].push(parts[k]); parts[k] = a; (p.open[h] ??= {})[k] = from === 'up'; s.last = { who: s.turn, hand: h, part: k, a, from }; s.moves++;
  if (best(parts).n === 4) {
    p.done.push(a); if (p.done.length >= s.goal) { s.over = { who: s.turn, a }; s.phase = 'over'; return true; }
    s.last.built = a; if (!s.together) restart(s, p);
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
  PARTS.forEach(k => { const d = s.deck[k]; d.splice(d.indexOf(hand[k]), 1); shuffle(s, d); }); p.hands = [hand]; p.open = [];
}
function next(s) { s.turn = (s.turn + 1) % s.players.length; if (s.turn === s.first) s.round++; s.phase = 'draw'; return true; }

/* ---------- a simple bot ---------- */
// For each animal it is building: the one with most matching parts, then whichever missing parts are easiest to get
function goals(s, p) {
  const gone = s.players.flatMap(q => q.done), others = s.players.filter(q => q !== p).map(q => known(s, q)), g = {}, all = [];
  open(p).forEach(h => s.kinds.filter(a => !gone.includes(a)).forEach(a => {
    let v = 0; PARTS.forEach(k => { v += p.hands[h][k] === a ? 10 : top(s, k) === a ? 3 : -others.filter(l => l.some(x => x[k] === a)).length * 7 / RULES.copies; }); all.push({ h, a, v });
  }));
  all.sort((x, y) => y.v - x.v).forEach(({ h, a }) => { if (g[h] === undefined && !Object.values(g).includes(a)) g[h] = a; }); return g;
}
function bot(s) { // takes one whole turn, or finishes one that somebody else began
  const p = me(s), g = goals(s, p), at = s.moves, pick = l => l[ri(s, l.length)];
  // In a very long game it now and then gives up any card, so bots can't wait for each other's cards for ever
  const lost = s.round > 40 && rnd(s) < .2, miss = open(p).flatMap(h => PARTS.filter(k => lost || p.hands[h][k] !== g[h]).map(k => ({ h, k })));
  // Give up a part the next player is not collecting, if there is a choice
  const q = s.players[(s.turn + 1) % s.players.length], wants = known(s, q).map(x => best(x).a), safe = l => { const x = l.filter(({ h, k }) => !wants.includes(p.hands[h][k])); return pick(x.length ? x : l); };
  if (s.phase === 'draw') { const up = lost ? null : miss.find(({ h, k }) => top(s, k) === g[h]); if (up) grab(s, up.k); else draw(s, safe(miss).k); }
  if (s.phase === 'place' && me(s) === p) {
    const { part, a } = s.held, o = open(p), fits = lost ? undefined : o.find(h => g[h] === a), l = miss.filter(x => x.k === part);
    place(s, fits ?? (l.length ? safe(l).h : o.sort((x, y) => best(p.hands[x]).n - best(p.hands[y]).n)[0]));
  }
  s.moves = at + 1; return true;
}

globalThis.Core = { RULES, PARTS, KINDS, least, count, best, having, open, view, create, me, top, draw, grab, place, bot };
})();
