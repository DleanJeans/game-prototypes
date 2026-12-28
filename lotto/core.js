// Rules for the three Lotto prototypes. No drawing code here, so bots can play it in Node.
// Every game state is plain JSON. Money is in thousands of dong.
(() => {
const rnd = s => { s.r = (s.r + 0x6D2B79F5) | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (s, n) => Math.floor(rnd(s) * n);
const pick = (s, a) => a[ri(s, a.length)];
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- shared: the draw, the dreams, the calendar ---------- */
const TIERS = [['7th', 4], ['6th', 3], ['5th', 6], ['4th', 4], ['3rd', 6], ['2nd', 2], ['1st', 1], ['Special', 1]];
const SLOT_TIER = TIERS.flatMap(([t, c]) => Array(c).fill(t));
const flip = n => (n % 10) * 10 + Math.floor(n / 10);
const shadow = n => ((Math.floor(n / 10) + 5) % 10) * 10 + (n % 10 + 5) % 10;
const READ = [
  { id: 'straight', name: 'As it is', f: n => n },
  { id: 'flip', name: 'Flipped', f: flip },
  { id: 'shadow', name: 'Shadow', f: shadow },
  { id: 'next', name: 'One up', f: n => (n + 1) % 100 },
];
// Placeholder dream numbers: swap in a real sổ mơ later.
const DREAMS = [['a snake', 32], ['a dog', 13], ['a cat', 18], ['a wedding', 46], ['losing a tooth', 3], ['a flood', 70], ['a pig', 27], ['a coffin', 5], ['a baby', 41], ['a fire', 87],
  ['a buffalo', 9], ['gold', 64], ['a teacher', 58], ['a train', 92], ['a fish', 28], ['a ghost', 74], ['your grandmother', 36], ['a rooster', 81], ['a motorbike', 53], ['rain', 60]];
const TRUE_CHANCE = 0.85;

const base = (game, seed) => ({ game, seed, r: seed | 0, week: 1, day: 1, phase: 'day', hist: [], over: null });
function newWeek(s) { s.rule = ri(s, 4); s.echo = ri(s, 4); }
function newDream(s) { let i; do i = ri(s, DREAMS.length); while (i === s.dream); s.dream = i; }
const dreamNum = s => DREAMS[s.dream][1];
// 27 results. The true reading of the dream, and of last night's special, usually land somewhere.
function makeDraw(s) {
  const d = Array.from({ length: 27 }, () => ri(s, 100));
  const a = ri(s, 26); let b; do b = ri(s, 26); while (b === a);
  if (rnd(s) < TRUE_CHANCE) d[a] = READ[s.rule].f(dreamNum(s));
  if (rnd(s) < TRUE_CHANCE) d[b] = READ[s.echo].f(s.prev);
  return d;
}
function record(s, res) {
  s.hist.push({ w: s.week, d: s.day, dream: s.dream, prev: s.prev, res: res.slice() });
  s.prev = res[res.length - 1];
}
function start(s) { s.prev = ri(s, 100); newWeek(s); newDream(s); return s; }
// Moves the calendar on. Returns true when a new week begins.
function tick(s) { newDream(s); if (s.day === 7) { s.day = 1; s.week++; newWeek(s); return true; } s.day++; return false; }

/* ---------- 1. Rig the Draw ---------- */
// What one hit in each prize returns, times the stake. Copied from the original Godot game (scripts/draw_engine.gd).
const PAYS = { '7th': 1, '6th': 2, '5th': 3, '4th': 5, '3rd': 10, '2nd': 20, '1st': 40, Special: 70 };
const CARDS = {
  copy: { n: 'Copy', t: 'Copy a prediction onto the slot after it.', use: 'Two hits instead of one. The last slot of a prize copies into the next prize up.', aim: 1 },
  back: { n: 'Copy back', t: 'Copy a prediction onto the slot before it.', use: 'Same as Copy, for when the good slot is on the left.', aim: 1 },
  flip: { n: 'Flip', t: 'Swap the two digits of a prediction.', use: 'Turn a prediction into a number you already have, or into the dream number.', aim: 1 },
  up: { n: 'Nudge up', t: 'Add 1 to a prediction.', use: 'Fix a near miss: 58 becomes the 59 you bet on.', aim: 1 },
  down: { n: 'Nudge down', t: 'Take 1 from a prediction.', use: 'Fix a near miss: 60 becomes the 59 you bet on.', aim: 1 },
  shadow: { n: 'Shadow', t: 'Move each digit of a prediction five away.', use: 'Turn a prediction into its shadow, or a shadow back into your number.', aim: 1 },
  peek: { n: 'More data', t: 'The bot prints two more predictions, and every prediction gains 10 points.', use: 'Play it before the others, so you know which prediction to build on.' },
  twin: { n: 'Twin', t: 'Make a prediction\'s second digit match its first.', use: 'Any two predictions in the fifties can both become 55.', aim: 1, pool: 1 },
  extra: { n: 'Slip one in', t: 'Add an extra slot with the same number next to a prediction.', use: 'Best on the highest prize the bot has predicted, because the new slot pays the same.', aim: 1, pool: 1 },
  trio: { n: 'Both sides', t: 'Copy a prediction onto both neighbours. Adds a Snitch to your deck.', use: 'Three hits from one card.', aim: 1, pool: 1, snitch: 1 },
  promote: { n: 'Promote', t: 'Copy a prediction into the next prize up. Adds a Snitch to your deck.', use: 'Climb the ladder. Promote again from the new slot to climb further.', aim: 1, pool: 1, snitch: 1, rare: 1 },
  tea: { n: 'Buy him tea', t: 'Every hit pays 25% more tonight.', use: 'Save it for a night with a big bet.', pool: 1 },
  mouth: { n: 'Big mouth', t: 'Every hit pays double tonight. The bot gets shut down tomorrow.', use: 'Great on day 7, or when tonight is already huge.', pool: 1 },
  sore: { n: 'Sore loser', t: 'Get back half of any losing stake tonight.', use: 'Insurance for a gamble on the dream number.', pool: 1 },
  bribe: { n: 'Envelope', t: 'Gain two favours.', use: 'Favours retrain the bot, swap cards and thin your deck.', pool: 1 },
  snitch: { n: 'Snitch', t: 'Does nothing except take up space in your hand.', use: 'Swap it away for 1 favour, or remove it after a draw for 3.', dead: 1 },
};
// The prediction bot. count: how many slots it predicts a night. reach: the highest prize it can read. Both grow every week.
const RIG = { v: 4, stake: 500, targets: [5000, 50000, 500000, 5000000], count: [4, 5, 6, 7], reach: [2, 2, 3, 4], fall: 0.6, bets: 3, hand: 5 };
// Chance that a prediction is right after watching n draws. It knows nothing on the first night.
const rigSkill = n => n ? 0.75 - 0.55 * Math.exp(-(n - 1) / 10) : 0;
const nights = s => (s.week - 1) * 7 + s.day - 1;
function rigNew(seed) {
  const s = start(base('rig', seed));
  Object.assign(s, { v: RIG.v, cash: RIG.stake, fav: 4, deck: ['copy', 'copy', 'copy', 'flip', 'flip', 'up', 'up', 'down', 'shadow', 'peek', 'peek'], pile: [] });
  rigDay(s); return s;
}
const rigFix = s => s.v === RIG.v ? s : rigNew(s.seed); // the rules changed too much to carry an old run over
function rigHand(s) { if (!s.pile.length) s.pile = shuffle(s, s.deck.slice()); return s.pile.pop(); }
// Dreams come true less often here than in the other games, and only up to the fourth prize
function rigTape(s) {
  const d = Array.from({ length: 27 }, () => ri(s, 100)), a = ri(s, 17); let b; do b = ri(s, 17); while (b === a);
  if (rnd(s) < RIG.fall) d[a] = READ[s.rule].f(dreamNum(s));
  if (rnd(s) < RIG.fall) d[b] = READ[s.echo].f(s.prev);
  return d;
}
// g[i] is the prediction for slot i: v the number it says, o which prediction it came from. p[o] is the chance that o is right.
// Copies share their o, so they are right or wrong together.
const rigFree = s => { const t = TIERS.slice(0, RIG.reach[s.week - 1] + 1).map(x => x[0]); return s.tape.map((_, i) => i).filter(i => t.includes(s.tier[i]) && !s.g[i]); };
function rigGuess(s, k, p) {
  shuffle(s, rigFree(s)).slice(0, k).forEach(i => {
    const q = clamp(p + (rnd(s) - 0.5) * 0.16, 0.08, 0.9); let v = s.tape[i];
    if (rnd(s) >= q) do v = ri(s, 100); while (v === s.tape[i]);
    s.g[i] = { v, o: s.p.length }; s.p.push(q);
  });
}
// More data: each prediction gains `add`, and some wrong ones get corrected so that the new percentage is honest
function rigTrain(s, add) {
  s.p.forEach((p, o) => { const q = Math.min(0.9, p + add), fix = q > p && rnd(s) < (q - p) / (1 - p); s.p[o] = q; if (fix) for (const i in s.g) if (s.g[i].o === o) s.g[i].v = s.tape[i]; });
}
function rigDay(s) {
  s.phase = 'day'; s.tape = rigTape(s); s.tier = SLOT_TIER.slice(); s.g = {}; s.p = [];
  if (s.quiet) s.off = true; else { s.off = false; if (nights(s)) rigGuess(s, RIG.count[s.week - 1], rigSkill(nights(s))); } s.quiet = false;
  s.hand = []; while (s.hand.length < RIG.hand) s.hand.push(rigHand(s));
  s.bets = []; s.mul = 1; s.loud = false; s.sore = false; s.last = null; s.undo = [];
}
function rigSnap(s) { s.undo.push(JSON.stringify({ tape: s.tape, tier: s.tier, g: s.g, p: s.p, hand: s.hand, deck: s.deck, fav: s.fav, mul: s.mul, loud: s.loud, sore: s.sore })); }
function rigUndo(s) { if (!s.undo.length || s.phase !== 'day') return false; Object.assign(s, JSON.parse(s.undo.pop())); return true; }
const ONE = { flip, shadow, up: v => (v + 1) % 100, down: v => (v + 99) % 100, twin: v => Math.floor(v / 10) * 11 };
// Which slots a card would write to if played on slot i, as [slot, number it would show]. Null when it cannot go there.
function rigWhat(s, id, i) {
  const last = s.tape.length - 1, v = s.g[i]?.v;
  if (v == null) return null;
  if (ONE[id]) return ONE[id](v) === v ? null : [[i, ONE[id](v)]];
  if (id === 'copy') return i < last ? [[i + 1, v]] : null;
  if (id === 'back') return i > 0 ? [[i - 1, v]] : null;
  if (id === 'trio') return [i - 1, i + 1].filter(j => j >= 0 && j <= last).map(j => [j, v]);
  if (id === 'promote') { const j = s.tier.findIndex((t, j) => j > i && t !== s.tier[i]); return j < 0 ? null : [[j, v]]; }
  return id === 'extra' ? [] : null;
}
function rigPlay(s, hi, i) {
  const id = s.hand[hi], c = CARDS[id];
  if (s.phase !== 'day' || !c || c.dead) return false;
  const w = c.aim ? rigWhat(s, id, i) : []; if (!w) return false;
  if (id === 'peek' && s.off) return false;
  rigSnap(s);
  // The card changes the real result, whatever the bot said it was
  if (c.aim) { const real = ONE[id] ? ONE[id](s.tape[i]) : s.tape[i], o = s.g[i].o; w.forEach(([j, v]) => { s.tape[j] = real; s.g[j] = { v, o }; }); }
  if (id === 'extra') { s.tape.splice(i + 1, 0, s.tape[i]); s.tier.splice(i, 0, s.tier[i]); const g = {}; for (const j in s.g) g[+j > i ? +j + 1 : j] = s.g[j]; g[i + 1] = { ...s.g[i] }; s.g = g; }
  if (id === 'peek') { rigTrain(s, 0.1); rigGuess(s, 2, Math.max(0.2, rigSkill(nights(s))) + 0.1); s.undo = []; }
  if (id === 'tea') s.mul *= 1.25;
  if (id === 'mouth') { s.mul *= 2; s.loud = true; }
  if (id === 'sore') s.sore = true;
  if (id === 'bribe') s.fav += 2;
  if (c.snitch) s.deck.push('snitch');
  s.hand.splice(hi, 1); return true;
}
function rigSwap(s, hi) { if (s.fav < 1 || s.phase !== 'day') return false; s.fav--; s.hand[hi] = rigHand(s); s.undo = []; return true; }
function rigAsk(s) { if (s.fav < 2 || s.phase !== 'day' || s.off || !s.p.length || s.p.every(p => p >= 0.9)) return false; s.fav -= 2; rigTrain(s, 0.1); s.undo = []; return true; }
const rigStaked = s => s.bets.reduce((a, b) => a + b.amt, 0);
function rigBet(s, n, amt) {
  if (s.phase !== 'day') return false;
  const b = s.bets.find(b => b.n === n), room = s.cash - rigStaked(s) + (b ? b.amt : 0);
  amt = Math.floor(clamp(amt, 0, room));
  if (!b && (s.bets.length >= RIG.bets || amt <= 0)) return false;
  if (b) { b.amt = amt; if (!amt) s.bets = s.bets.filter(x => x !== b); } else s.bets.push({ n, amt });
  return true;
}
// Hits on n among the given slots, and what they return per unit staked
const rigHits = (s, n, up = s.tape.keys()) => { let h = 0, x = 0; for (const i of up) if (s.tape[i] === n) { h++; x += PAYS[s.tier[i]]; } return { h, x: x * s.mul }; };
// What the predictions promise for number n: p the chance of any hit, x the return if every one is right, sure when it all hangs on one prediction
function rigOdds(s, n) {
  const m = {}; for (const i in s.g) if (s.g[i].v === n) m[s.g[i].o] = (m[s.g[i].o] || 0) + PAYS[s.tier[i]] * s.mul;
  const o = Object.keys(m); return { p: 1 - o.reduce((a, k) => a * (1 - s.p[k]), 1), x: o.reduce((a, k) => a + m[k], 0), ev: o.reduce((a, k) => a + m[k] * s.p[k], 0), n: o.length };
}
function rigDraw(s) {
  if (s.phase !== 'day') return false;
  const st = rigStaked(s); let win = 0, back = 0;
  const rows = s.bets.map(b => { const { h, x } = rigHits(s, b.n), pay = Math.round(b.amt * x); win += pay; if (!h && s.sore) back += Math.round(b.amt / 2); return { ...b, h, pay }; });
  s.cash += win + back - st; if (!st) s.fav += 2; s.quiet = s.loud;
  s.last = { rows, win, back, st }; record(s, s.tape); s.phase = 'result';
  if (s.day === 7 && s.cash < RIG.targets[s.week - 1]) s.over = 'lose';
  else if (s.day === 7 && s.week === RIG.targets.length) s.over = 'win';
  else if (s.cash < 1) s.over = 'lose';
  if (!s.over) { s.offer = []; const pool = Object.keys(CARDS).filter(k => CARDS[k].pool || ['copy', 'peek'].includes(k)); while (s.offer.length < 3) { const k = pick(s, pool); if (s.offer.includes(k) || CARDS[k].rare && rnd(s) < 0.5) continue; s.offer.push(k); } }
  return true;
}
function rigNext(s, take, drop) {
  if (s.phase !== 'result' || s.over) return false;
  if (take != null && s.offer[take]) { s.deck.push(s.offer[take]); s.pile.push(s.offer[take]); } else s.fav += 1;
  if (drop != null && s.fav >= 3 && s.deck.length > 6) { s.fav -= 3; const i = s.deck.indexOf(drop); if (i >= 0) s.deck.splice(i, 1); const j = s.pile.indexOf(drop); if (j >= 0) s.pile.splice(j, 1); }
  if (tick(s)) s.cash = RIG.stake;
  rigDay(s); return true;
}

/* ---------- 2. The Bookie ---------- */
const FOLK = [
  { n: 'Cô Lan', k: 'straight', q: 'Dreamt of {d}. You know what that means.' },
  { n: 'Chú Bảy', k: 'flip', q: 'Everyone reads dreams the wrong way round. Not me.' },
  { n: 'Bà Tư', k: 'shadow', q: 'Always play the shadow, my dear.' },
  { n: 'Anh Dũng', k: 'next', q: 'One above the dream. Trust me.' },
  { n: 'Thầy Hùng', k: 'hot', q: 'Last night\'s special will fall again.' },
  { n: 'Chị Hoa', k: 'hotflip', q: 'Last night\'s special, turned around.' },
  { n: 'Ông Sáu', k: 'fixed', num: 19, q: 'Nineteen. Same as every day since 1975.' },
  { n: 'Tí', k: 'small', q: 'Mum gave me change from the market.' },
  { n: 'Anh Long', k: 'big', q: 'Special prize. Go big or go home.' },
];
const PERKS = {
  phone: { n: 'Second phone', t: 'Passing a bet up earns 12% instead of 5%.' },
  lookout: { n: 'Lookout on the corner', t: 'You always know which strangers are police.' },
  cheap: { n: 'Old friend upstairs', t: 'Covering a number costs 3% instead of 15%.' },
  tea: { n: 'Free iced tea', t: 'The first two people you refuse each day do not mind.' },
  ear: { n: 'Ear at the lottery office', t: 'See three of tonight\'s results each morning and five more after you close. Never the special.' },
  tight: { n: 'Tight odds', t: 'You pay 60 to 1 on the special instead of 70.' },
};
const BOOK = { ear: 3, earClose: 5, cash: 1500, rent: [300, 600, 900, 1300], lo: 3, de: 70 };
function bookNew(seed) {
  const s = start(base('book', seed));
  Object.assign(s, { cash: BOOK.cash, trust: FOLK.map(() => 3), perks: [] }); bookDay(s); return s;
}
const has = (s, p) => s.perks.includes(p);
function bookDay(s) {
  s.phase = 'day'; s.at = 0; s.led = []; s.refused = 0; s.last = null; s.leak = []; s.slots = []; s.fine = 0; s.log = '';
  s.tape = makeDraw(s); const sc = 1 + 0.4 * (s.week - 1), d = dreamNum(s), q = [];
  const lo = () => 10 * Math.round((3 + ri(s, 10)) * sc);
  FOLK.forEach((f, i) => {
    if (s.trust[i] <= 0 || rnd(s) > 0.8) return;
    const n = { hot: s.prev, hotflip: flip(s.prev), fixed: f.num, small: ri(s, 100), big: rnd(s) < 0.5 ? d : ri(s, 100) }[f.k] ?? READ.find(r => r.id === f.k).f(d);
    const kind = f.k === 'big' || rnd(s) < 0.12 ? 'de' : 'lo';
    q.push({ who: i, n, kind, amt: f.k === 'small' ? 10 : kind === 'de' ? 5 * Math.round((1 + ri(s, 3)) * sc) : lo(), q: f.q.replace('{d}', DREAMS[s.dream][0]) });
  });
  if (rnd(s) < 0.45) { // a rumour: the whole alley piles onto one reading
    const r = ri(s, 4), n = READ[r].f(d); s.rumour = n;
    for (let i = 0; i < 3; i++) q.push({ who: -1, n, kind: 'lo', amt: lo(), q: pick(s, ['The whole alley is on this one.', 'My cousin heard it at the barber.', 'Same as next door, please.']) });
  } else s.rumour = null;
  if (s.week > 1 || s.day > 2) {
    const cop = rnd(s) < 0.4, shoes = rnd(s) < (cop ? 0.8 : 0.15);
    q.push({ who: -2, cop, shoes, n: ri(s, 100), kind: 'lo', amt: Math.round(lo() * 1.5 / 10) * 10, q: shoes ? 'So this is where one places a bet?' : 'A friend sent me. Quick, please.' });
  }
  s.queue = shuffle(s, q);
  if (has(s, 'ear')) bookLeak(s, BOOK.ear);
}
// Leaks n results not leaked yet today. s.slots holds their places in the draw.
function bookLeak(s, n) { s.slots = s.slots || []; const more = shuffle(s, [...Array(26).keys()].filter(i => !s.slots.includes(i))).slice(0, n); s.slots.push(...more); s.leak.push(...more.map(i => s.tape[i])); }
function bookAct(s, a) {
  const c = s.queue[s.at]; if (s.phase !== 'day' || !c) return false;
  if (a === 'refuse') {
    s.refused++; s.log = c.who === -2 ? (c.cop ? 'A plain-clothes officer walks off. Good call.' : 'The stranger shrugs and leaves. Just a customer.') : '';
    if (c.who >= 0 && !(has(s, 'tea') && s.refused <= 2)) { s.trust[c.who]--; s.log = `${FOLK[c.who].n} ${s.trust[c.who] <= 0 ? 'will not come back.' : 'looks hurt.'}`; }
  } else if (c.cop) { const f = 250 * s.week; s.cash -= f; s.fine += f; s.log = `Police! You pay a fine of ${f}k₫.`; }
  else if (a === 'take') { s.cash += c.amt; s.led.push({ n: c.n, kind: c.kind, amt: c.amt, who: c.who }); s.log = ''; }
  else { const f = Math.max(1, Math.round(c.amt * (has(s, 'phone') ? 0.12 : 0.05))); s.cash += f; s.log = `Passed up. You keep ${f}k₫.`; }
  s.at++;
  if (s.at >= s.queue.length) { s.phase = 'close'; if (has(s, 'ear')) bookLeak(s, BOOK.earClose); }
  return true;
}
const dePay = s => has(s, 'tight') ? 60 : BOOK.de;
// What one lô hit, or the special prize, on number n would cost you
const owed = (s, n) => s.led.filter(b => b.n === n).reduce((a, b) => { a.lo += b.kind === 'lo' ? b.amt * BOOK.lo : 0; a.de += b.kind === 'de' ? b.amt * dePay(s) : 0; a.st += b.amt; return a; }, { lo: 0, de: 0, st: 0 });
const coverCost = (s, n) => Math.ceil(owed(s, n).st * (has(s, 'cheap') ? 1.03 : 1.15));
function bookCover(s, n) { const c = coverCost(s, n); if (s.phase !== 'close' || !c || c > s.cash) return false; s.cash -= c; s.led = s.led.filter(b => b.n !== n); return true; }
function bookDraw(s) {
  if (s.phase !== 'close') return false;
  const cnt = {}; s.tape.forEach(v => cnt[v] = (cnt[v] || 0) + 1); let paid = 0; const took = s.led.reduce((a, b) => a + b.amt, 0);
  const rows = s.led.map(b => { const h = b.kind === 'lo' ? cnt[b.n] || 0 : +(s.tape[26] === b.n), p = Math.round(b.amt * (b.kind === 'lo' ? BOOK.lo : dePay(s)) * h); paid += p; if (h && b.who >= 0) s.trust[b.who] = Math.min(5, s.trust[b.who] + 1); return { ...b, h, pay: p }; });
  s.cash -= paid; s.last = { rows, paid, took }; record(s, s.tape); s.phase = 'result';
  if (s.cash < 0) s.over = 'lose';
  else if (s.day === 7) { const r = BOOK.rent[s.week - 1]; if (s.cash < r) s.over = 'lose'; else { s.cash -= r; s.last.rent = r; if (s.week === BOOK.rent.length) s.over = 'win'; } }
  s.offer = !s.over && [3, 7].includes(s.day) ? shuffle(s, Object.keys(PERKS).filter(p => !has(s, p))).slice(0, 3) : [];
  return true;
}
function bookNext(s, take) { if (s.phase !== 'result' || s.over) return false; if (s.offer[take]) s.perks.push(s.offer[take]); tick(s); bookDay(s); return true; }

/* ---------- 3. The Hundred Board ---------- */
const TILES = {
  tea: { n: 'Tea stall', c: 8, t: 'Pays 6 when hit.', pay: 6 },
  speaker: { n: 'Loudspeaker', c: 14, t: 'Pays 1, then sets off the four tiles around it.', pay: 1 },
  bike: { n: 'Motorbike', c: 10, t: 'Pays 2, then sets off the next tile along its row.', pay: 2 },
  mirror: { n: 'Mirror', c: 10, t: 'Pays 3, then sets off its flipped number. 27 sets off 72.', pay: 3 },
  lamp: { n: 'Street lamp', c: 10, t: 'Pays 3, then sets off its shadow. 27 sets off 72, 14 sets off 69.', pay: 3 },
  altar: { n: 'Altar', c: 16, t: 'Pays 2, and 2 more every time it is set off, for good.', pay: 2 },
  pig: { n: 'Clay pig', c: 12, t: 'Saves 4 on each day it is missed. Pays it all, doubled, when hit.', pay: 0 },
  rooster: { n: 'Rooster', c: 14, t: 'Pays 4 for each tile around it, corners included.', pay: 0 },
  pawn: { n: 'Pawnshop', c: 20, t: 'Tiles beside it pay double. Pays 1.', pay: 1 },
  row: { n: 'Row banner', c: 14, t: 'Pays 3 for each result in its row tonight.', pay: 0 },
  col: { n: 'Column banner', c: 14, t: 'Pays 3 for each result in its column tonight.', pay: 0 },
  cat: { n: 'Lucky cat', c: 18, t: 'Pays 5. Half the time it goes off again.', pay: 5 },
};
const BOARD = { cash: 45, rent: [70, 220, 600, 1500], cap: 4, shop: 4, creep: 0.12 };
const side = n => { const x = n % 10, y = Math.floor(n / 10); return [y && n - 10, x < 9 && n + 1, y < 9 && n + 10, x && n - 1].filter((v, i) => [y > 0, x < 9, y < 9, x > 0][i]); };
const ring = n => { const x = n % 10, y = Math.floor(n / 10), o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < 10 && y + b >= 0 && y + b < 10) o.push((y + b) * 10 + x + a); return o; };
function boardNew(seed) {
  const s = start(base('board', seed));
  Object.assign(s, { cash: BOARD.cash, tiles: {} }); const at = ri(s, 8) * 10 + 11 + ri(s, 8); s.tiles[at] = { k: 'tea', x: 0 }; boardDay(s); return s;
}
const boardShop = s => { s.shop = shuffle(s, Object.keys(TILES)).slice(0, BOARD.shop); };
const owned = s => Object.keys(s.tiles).length;
const price = (s, k) => Math.round(TILES[k].c * (1 + BOARD.creep * owned(s))); // every tile you own makes the next one dearer
function boardDay(s) { s.phase = 'day'; s.lamp = null; s.moved = false; s.rolls = 0; s.last = null; boardShop(s); }
function boardBuy(s, i, n) { const k = s.shop[i]; if (s.phase !== 'day' || !k || !(n >= 0 && n < 100) || s.tiles[n] || s.cash < price(s, k)) return false; s.cash -= price(s, k); s.tiles[n] = { k, x: 0 }; s.shop[i] = null; return true; }
function boardRoll(s) { const c = 3 + 2 * s.rolls; if (s.phase !== 'day' || s.cash < c) return false; s.cash -= c; s.rolls++; boardShop(s); return true; }
function boardMove(s, a, b) { if (s.phase !== 'day' || s.moved || !s.tiles[a] || s.tiles[b]) return false; s.tiles[b] = s.tiles[a]; delete s.tiles[a]; s.moved = true; return true; }
function boardLamp(s, n) { if (s.phase !== 'day') return false; s.lamp = n; return true; }
function boardDraw(s) {
  if (s.phase !== 'day') return false;
  const d = makeDraw(s), ev = [], cnt = {}, hit = new Set(d); let total = 0;
  const rows = Array(10).fill(0), cols = Array(10).fill(0); d.forEach(v => { rows[Math.floor(v / 10)]++; cols[v % 10]++; });
  const fire = (n0, slot, from0) => {
    const q = [[n0, from0]];
    while (q.length) {
      const [n, from] = q.shift(), t = s.tiles[n]; if (!t || (cnt[n] || 0) >= BOARD.cap) continue; cnt[n] = (cnt[n] || 0) + 1;
      let p = TILES[t.k].pay;
      if (t.k === 'altar') { p += t.x; t.x += 2; }
      if (t.k === 'pig') { p = t.x * 2; t.x = 0; }
      if (t.k === 'rooster') p = 4 * ring(n).filter(m => s.tiles[m]).length;
      if (t.k === 'row') p = 3 * rows[Math.floor(n / 10)];
      if (t.k === 'col') p = 3 * cols[n % 10];
      for (const m of side(n)) if (s.tiles[m]?.k === 'pawn') p *= 2;
      total += p; ev.push({ slot, n, p, from });
      if (t.k === 'speaker') side(n).forEach(m => q.push([m, n]));
      if (t.k === 'bike') { for (let m = n + 1; Math.floor(m / 10) === Math.floor(n / 10); m++) if (s.tiles[m]) { q.push([m, n]); break; } }
      if (t.k === 'mirror') q.push([flip(n), n]);
      if (t.k === 'lamp') q.push([shadow(n), n]);
      if (t.k === 'cat' && rnd(s) < 0.5) q.push([n, n]);
    }
  };
  d.forEach((v, i) => {
    if (!s.tiles[v]) { total += 1; ev.push({ slot: i, n: v, p: 1, from: null }); }
    fire(v, i, null);
    if (v === s.lamp) { if (s.tiles[v]) { fire(v, i, null); fire(v, i, null); } else { const p = 12 * s.week; total += p; ev.push({ slot: i, n: v, p, from: null }); } }
  });
  for (const n in s.tiles) if (s.tiles[n].k === 'pig' && !cnt[n]) s.tiles[n].x += 4;
  s.cash += total; s.tape = d; s.last = { total, ev, lampHit: hit.has(s.lamp) }; record(s, d); s.phase = 'result';
  if (s.day === 7) { const r = BOARD.rent[s.week - 1]; if (s.cash < r) s.over = 'lose'; else { s.cash -= r; s.last.rent = r; if (s.week === BOARD.rent.length) s.over = 'win'; } }
  return true;
}
function boardNext(s) { if (s.phase !== 'result' || s.over) return false; tick(s); boardDay(s); return true; }

globalThis.Core = { owned, rnd, ri, TIERS, SLOT_TIER, READ, DREAMS, flip, shadow, dreamNum, side, ring, CARDS, RIG, rigNew, rigPlay, rigUndo, rigSwap, rigAsk, rigBet, rigStaked, rigHits, rigWhat, rigFix, rigSkill, rigOdds, nights, PAYS, rigDraw, rigNext, FOLK, PERKS, BOOK, bookNew, bookAct, owed, dePay, coverCost, bookCover, bookDraw, bookNext, has, TILES, BOARD, boardNew, price, boardBuy, boardRoll, boardMove, boardLamp, boardDraw, boardNext };
})();
