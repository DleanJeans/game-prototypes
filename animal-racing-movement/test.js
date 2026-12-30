// node test.js [animal ...]: drives each whole animal over each section and prints the seconds it took.
require('./core.js'); const M = Move, ids = Object.keys(M.SECTIONS), who = process.argv.slice(2).length ? process.argv.slice(2) : M.ANIMALS; let bad = 0;
console.log(''.padEnd(9), ids.map(s => s.slice(0, 8).padStart(9)).join(''));
for (const a of who) {
  const modes = {}, row = ids.map(id => {
    const W = M.makeWorld([id]), C = W.course, p = M.newAnimal(a, 60, M.spawnY(C, a, 60)); W.all = [p]; let t0 = 0, best = 0;
    while (p.x < C.zones[0].x1 + 100 && W.t < 60) { M.drive(C, p); M.step(W); p.ev.length = 0; if (!t0 && p.x > C.zones[0].x0) t0 = W.t; best = Math.max(best, p.x - C.zones[0].x0); modes[p.mode] = 1; }
    if (W.t >= 60) { bad++; return ('x@' + Math.round(best)).padStart(9); } return (W.t - t0).toFixed(1).padStart(9);
  });
  console.log(a.padEnd(9), row.join(''), ' ', Object.keys(modes).join(', '));
}
if (bad) { console.log(bad, 'sections not finished'); process.exit(1); }
