// Bot races in Node: node test.js [races] [first race]. Run several with different first races to go faster.
// Fails if any racer cannot finish, then prints which parts racers end up winning with.
require('./core.js'); const C = Core, N = +process.argv[2] || 60, FROM = +process.argv[3] || 0, s = { r: 7 + FROM * 977 };
const pts = {}, avg = {}; let swaps = 0, saved = 0, stuck = 0, slow = 0, fast = 1e9, n = 0; const where = {};
for (let i = FROM; i < FROM + N; i++) {
  const T = C.TRACKS[i % 4], t = C.makeTrack(T.id, i * 31 + 1), w = C.newRace(t, [0, 1, 2, 3].map(() => C.randomBuild(s)), { seed: i, allBots: true });
  while (w.t < 180 && w.fin < 4) { C.step(w); for (const e of w.ev) if (e.t === 'save') { const z = t.zones.find(z => e.r.x < z.x1 + 170) || {}, k = z.c + '@' + Math.round((e.r.x - 170 - z.x0) / 50) * 50; where[k] = (where[k] || 0) + 1; } w.ev.length = 0; if (w.racers.some(r => !isFinite(r.x + r.y + r.a))) throw Error('NaN ' + JSON.stringify(w.racers.map(r => r.b))); }
  C.standing(w).forEach((r, p) => { n++; if (!r.done) { stuck++; console.log('STUCK', T.id, Math.round(r.x), Math.round(r.y), JSON.stringify(r.b)); } saved += r.saved || 0; swaps += r.swaps; if (r.done) { slow = Math.max(slow, r.done); fast = Math.min(fast, r.done); (avg[T.id] ||= []).push(r.done); }
    for (const k of C.SLOTS) { const q = pts[k + ' ' + r.b[k]] ||= [0, 0]; q[0] += p + 1; q[1]++; } });
}
console.log(`${n} racers, ${stuck} did not finish, ${saved} rescues, ${(swaps / n).toFixed(1)} swaps each, fastest ${fast.toFixed(1)}s, slowest ${slow.toFixed(1)}s`, where);
for (const k in avg) console.log(k, 'average', (avg[k].reduce((a, b) => a + b) / avg[k].length).toFixed(1) + 's');
console.log(Object.entries(pts).map(([k, [a, b]]) => [k, a / b]).sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k} ${v.toFixed(2)}`).join('\n'));
if (stuck) process.exit(1);
