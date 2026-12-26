// Bots play many games to check length and balance: node sim.js [games] [players] [animals] [animals to build] [1 = all at the same time] [1 = hidden cards]
require('./core.js'); const C = globalThis.Core;
const G = +process.argv[2] || 5000, P = +process.argv[3] || 3, A = +process.argv[4] || C.KINDS.length, B = +process.argv[5] || 1, T = process.argv[6] === '1', H = process.argv[7] === '1', len = [], order = Array(P).fill(0), by = {}; let stuck = 0;
for (let g = 0; g < G; g++) {
  const s = C.create(g * 7919 + 1, Array.from({ length: P }, (_, i) => ({ name: 'P' + i, bot: true })), A, B, T, H); let n = 0;
  if (s.players.some(p => p.hands.some(x => C.best(x).n > 1))) throw new Error('bad deal');
  while (!s.over && n++ < 5000) {
    if (!C.bot(s)) throw new Error(`stuck in ${s.phase}, seed ${s.seed}`);
    if (!s.over && s.players.some(p => p.hands.filter(x => C.best(x).n === 4).length !== (T ? p.done.length : 0))) throw new Error('dealt a whole animal');
    for (const k of C.PARTS) for (const a of s.kinds) { const n = [...s.deck[k], ...s.up[k], ...s.players.flatMap(p => p.hands.map(x => x[k]))].filter(x => x === a).length; if (n !== (!T && s.players.some(p => p.done.includes(a)) && !(s.over?.a === a) ? 0 : C.RULES.copies)) throw new Error(`${n} copies of ${a} ${k}`); }
  }
  if (!s.over) { stuck++; continue; }
  len.push(s.round); order[(s.over.who - s.first + P) % P]++; by[s.over.a] = (by[s.over.a] || 0) + 1;
}
len.sort((a, b) => a - b); const q = f => len[Math.floor(len.length * f)];
console.log({ games: G, players: P, animals: Math.max(A, C.least(P, B)), toBuild: B, together: T, hidden: H, unfinished: stuck, rounds: { p10: q(.1), median: q(.5), p90: q(.9), max: len.at(-1) }, winsByTurnOrder: order, winsByAnimal: by });
