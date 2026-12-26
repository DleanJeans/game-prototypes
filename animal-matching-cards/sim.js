// Bots play many games to check length and balance: node sim.js [games] [players]
require('./core.js'); const C = globalThis.Core;
const G = +process.argv[2] || 5000, P = +process.argv[3] || 3, len = [], order = Array(P).fill(0), by = {}; let stuck = 0;
for (let g = 0; g < G; g++) {
  const s = C.create(g * 7919 + 1, Array.from({ length: P }, (_, i) => ({ name: 'P' + i, bot: true }))); let n = 0;
  while (!s.over && n++ < 5000) {
    if (!C.bot(s)) throw new Error(`stuck in ${s.phase}, seed ${s.seed}`);
    for (const k of C.PARTS) for (const a of C.KINDS) { const n = [...s.deck[k], ...s.up[k], ...s.players.map(p => p.parts[k]), ...(s.drawn?.part === k ? [s.drawn.a] : [])].filter(x => x === a).length; if (n !== C.RULES.copies) throw new Error(`${n} copies of ${a} ${k}`); }
  }
  if (!s.over) { stuck++; continue; }
  len.push(s.round); order[(s.over.who - s.first + P) % P]++; by[s.over.a] = (by[s.over.a] || 0) + 1;
}
len.sort((a, b) => a - b); const q = f => len[Math.floor(len.length * f)];
console.log({ games: G, unfinished: stuck, rounds: { p10: q(.1), median: q(.5), p90: q(.9), max: len.at(-1) }, winsByTurnOrder: order, winsByAnimal: by });
