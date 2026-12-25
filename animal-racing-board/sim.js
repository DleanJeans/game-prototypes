// Bots play many games to check length and balance: node sim.js [games] [players] [line]
require('./core.js'); const C = globalThis.Core;
const G = +process.argv[2] || 2000, P = +process.argv[3] || 4, len = [], seat = Array(P).fill(0), by = {}, use = {}; let laps = 0, turns = 0, acts = 0, stuck = 0;
for (let g = 0; g < G; g++) {
  const s = C.create(g * 7919 + 1, Array.from({ length: P }, (_, i) => ({ name: 'P' + i, bot: true })), process.argv[4] === 'line'); let n = 0;
  while (!s.over && n++ < 20000) {
    const ph = s.phase, ok = C.bot(s); if (!ok) throw new Error(`stuck in ${ph}, seed ${s.seed}`);
    if (ph === 'move') s.path.forEach(x => { if (/1$/.test(x) && isNaN(x)) use[x[0]] = (use[x[0]] || 0) + 1; });
    if (ph === 'roll') turns++;
    for (const k of C.PARTS) { const c = s.deck[k].length + s.up[k].length + P + (s.drawn?.part === k ? s.drawn.cards.length : 0); if (c !== C.KINDS.length * C.RULES.copies) throw new Error('cards lost'); }
  }
  if (!s.over) { stuck++; continue; }
  len.push(s.round); seat[s.over.who]++; by[s.over.a] = (by[s.over.a] || 0) + 1; laps += s.players.reduce((a, p) => a + p.laps, 0) / P;
}
len.sort((a, b) => a - b); const q = f => len[Math.floor(len.length * f)];
console.log({ games: G, unfinished: stuck, rounds: { p10: q(.1), median: q(.5), p90: q(.9), max: len.at(-1) }, lapsEach: +(laps / G).toFixed(1), winsBySeat: seat, winsByAnimal: by, shortcutsPerGame: Object.fromEntries(Object.entries(use).map(([k, v]) => [k, +(v / G).toFixed(1)])) });
