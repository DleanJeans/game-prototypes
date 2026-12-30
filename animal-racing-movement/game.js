// Movement test: pick an animal, run it over every kind of ground, change its numbers while it moves.
// How the animals move lives in core.js, how they look in art.js.
const Game = (() => {
const M = Move, $ = s => document.querySelector(s), INK = Art.INK, TAU = Math.PI * 2, clamp = M.clamp;
const GROUND = { grass: ['#58b04c', '#94633f'], sand: ['#f4cd6c', '#dba44b'], mud: ['#7a553c', '#573a2a'], rock: ['#c0917a', '#9a6b5b'], ice: ['#e4f7fd', '#a2d3e8'], water: ['#3f9fd0', '#3f9fd0'] };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, cap = s => s[0].toUpperCase() + s.slice(1), KEY = 'animal-racing-movement-1';
let S = { id: 'cheetah', k: {}, trail: true }, W, C, me, cam = { x: 0, y: 0, lead: 0 }, bits = [], dots = [], acc = 0, last = 0, slow = false, all = false, t = 0, zone = null, zt = 0, clean = false, toastT = 0;
const held = { l: 0, r: 0, u: 0, d: 0 };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) S = { ...S, ...d }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const nums = id => { const base = M.defaults(id), mine = S.k[id] || {}; for (const q in base) if (Number.isFinite(mine[q])) base[q] = mine[q]; return base; };
const fit = cv => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, r.width, r.height); return [x, r.width, r.height]; };

/* ---------- choosing an animal and a place ---------- */
function put(id, x, y) { const p = M.newAnimal(id, x, y ?? M.spawnY(C, id, x), nums(id)); W.all[0] = me = p; dots = []; return p; }
function pickAnimal(id) { // swaps in place, so the same bump can be tried by each animal in turn
  const o = me; S.id = id; save(); const y = o ? Math.min(o.y, M.spawnY(C, id, o.x)) : undefined; put(id, o ? o.x : 60, o && o.coy > 0 ? o.y + o.B.r + o.B.len[0] - M.BUILD[id].r - M.BUILD[id].len[0] - 6 : y); if (o) { me.vx = o.vx * .5; me.dir = o.dir; if (me.n && o.vx < 0) me.face = 1; } clean = false; ui();
}
function goTo(i) { const z = C.zones[i]; M.resetRocks(C, z.x0, z.x1); put(S.id, z.x0 + 45); cam.x = me.x + 160; cam.y = me.y - 60; cam.lead = 0; zone = null; if (all) crowd(); }
function crowd() { W.all.length = 1; if (all) M.ANIMALS.filter(a => a !== S.id).forEach((a, i) => { const x = Math.max(20, me.x - 26 * (i + 1)); W.all.push(M.newAnimal(a, x, M.spawnY(C, a, x), nums(a))); }); }
function ui() {
  const I = M.INFO[S.id]; document.querySelectorAll('#who button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === S.id)); $('#how').textContent = I.how; $('#keys').textContent = touch ? I.keys.replace(/Space/g, '▲').replace(/↓/g, '▼') : '← → move. ' + I.keys; if (!$('#panel').hidden) panel();
}
function panel() {
  const T = M.TUNE[S.id]; $('#panel').innerHTML = `<b>${cap(S.id)}</b>${Object.entries(T).map(([q, [n, v, a, b]]) => `<label class="${me.k[q] !== v ? 'ch' : ''}">${n}<output id="o-${q}">${me.k[q]}</output><input type="range" id="k-${q}" data-q="${q}" min="${a}" max="${b}" step="${b - a > 40 ? 5 : b - a > 8 ? 1 : .01}" value="${me.k[q]}"></label>`).join('')}<div><button id="reset">Reset ${S.id}</button><button id="copy">Copy my changes</button></div>`;
}
function changes() { return M.ANIMALS.flatMap(a => Object.entries(S.k[a] || {}).filter(([q, v]) => M.TUNE[a][q] && v !== M.TUNE[a][q][1]).map(([q, v]) => `${cap(a)}, ${M.TUNE[a][q][0].toLowerCase()}: ${M.TUNE[a][q][1]} to ${v}`)).join('\n'); }
const toast = s => { $('#toast').textContent = s; toastT = 2.4; };

/* ---------- loop ---------- */
const puff = (x, y, col, n = 6, v = 120, r = 6) => { if (bits.length < 260) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * v * 2, vy: -Math.random() * v, r: r * (.5 + Math.random()), col, t: .45 + Math.random() * .3 }); };
function events() {
  for (const p of W.all) { for (const e of p.ev) {
    const foot = p.y + p.B.r + p.B.len[0], dust = p.on ? Art.mix(GROUND[p.on][0], '#ffffff', .35) : '#fff';
    if (e.t === 'jump' || e.t === 'land' || e.t === 'flop') puff(p.x, foot, dust, 5, 90, 6); if (e.t === 'dust') puff(p.x + p.dir * -20 + p.vx * .05, foot, dust, 2, 80, 7); if (e.t === 'kick') puff(p.x + e.dir * p.B.r, p.y, '#e8cfc2', 7, 130, 5);
    if (e.t === 'splash') puff(p.x, e.y, '#d8f3ff', 9, 190, 6); if (e.t === 'stroke') puff(p.x - p.dir * 24, p.y + 8, '#d8f3ff', 4, 60, 4); if (e.t === 'flap') puff(p.x - 10, p.y + 12, '#fff', 3, 70, 4);
    if (e.t === 'stomp') { puff(p.x + p.dir * 40, foot, dust, 16, 230, 9); cam.shake = 9; } if (e.t === 'smash') { puff(e.k.x, e.k.y, '#9c8b86', 12, 230, 9); cam.shake = 7; }
  } p.ev.length = 0; }
}
const movers = () => [...W.all, ...C.rocks, ...W.all.flatMap(p => p.n || [])];
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000) * (slow ? .25 : 1); last = now; t += dt; acc += dt; Object.assign(me.in, held);
  while (acc >= M.STEP) { for (const p of W.all) if (p !== me) M.drive(C, p); for (const o of movers()) { o.ox = o.x; o.oy = o.y; o.oa = o.a; o.og = o.gait; } M.step(W); acc -= M.STEP; if (S.trail && !(Math.round(W.t / M.STEP) % 18)) { dots.push([me.x, me.y]); if (dots.length > 60) dots.shift(); } }
  events(); for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; } bits = bits.filter(b => b.t > 0); cam.shake = Math.max(0, (cam.shake || 0) - dt * 30);
  const k = acc / M.STEP, kept = []; for (const o of movers()) { if (o.ox === undefined || Math.abs(o.x - o.ox) > 60) continue; kept.push([o, o.x, o.y, o.a, o.gait]); o.x = o.ox + (o.x - o.ox) * k; o.y = o.oy + (o.y - o.oy) * k; if (o.a !== undefined) o.a = o.oa + (o.a - o.oa) * k; if (o.gait !== undefined) o.gait = o.og + (o.gait - o.og) * k; }
  draw(dt); for (const [o, x, y, a, g] of kept) { o.x = x; o.y = y; if (a !== undefined) o.a = a; if (g !== undefined) o.gait = g; } hud(dt);
}
let shown = '', readT = 0;
function hud(dt) {
  if ((readT -= dt) <= 0 || me.mode !== shown) { readT = .12; if (me.mode !== shown) $('#mode').textContent = shown = me.mode; const s = Math.hypot(me.vx, me.vy), v = Math.round(s / 10) * 10, on = me.wet > .35 ? 'in water' : me.coy > 0 && me.on ? 'on ' + me.on : 'in the air'; $('#read').textContent = `Speed ${v}, ${on}`; }
  if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').textContent = '';
  const i = C.zones.findIndex(z => me.x >= z.x0 && me.x < z.x1), z = C.zones[i] || null;
  if (z !== zone) { if (zone && z && z.x0 === zone.x1 && clean) toast(`${M.SECTIONS[zone.id].n}: ${(W.t - zt).toFixed(1)} seconds`); else if (zone && !z && me.x > zone.x1 && clean) toast(`${M.SECTIONS[zone.id].n}: ${(W.t - zt).toFixed(1)} seconds. End of the course`); clean = !zone || !z || z.x0 === zone.x1; zone = z; zt = W.t; document.querySelectorAll('#secs button').forEach((b, j) => { b.setAttribute('aria-pressed', j === i); if (j === i) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); }
}

/* ---------- scenery ---------- */
function skyAt(x, key) { const Z = C.zones; let i = Z.findIndex(z => x < z.x1); if (i < 0) i = Z.length - 1; const a = M.SECTIONS[Z[i].id], n = Z[i + 1] && M.SECTIONS[Z[i + 1].id], k = n ? clamp((x - Z[i].x1 + 400) / 400, 0, 1) : 0; return n && k ? Art.mix(a[key], n[key], Math.round(k * 20) / 20) : a[key]; }
function hillsLayer(x, W, H, col, f, amp, base, len) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); const off = cam.x * f, s0 = Math.floor(off / 12) * 12 - off; for (let q = s0 - 12; q <= W + 24; q += 12) { const u = (q + off) / len; x.lineTo(q, base - (Math.sin(u) + Math.sin(u * 2.3 + 1) * .5 + 1.2) * amp); } x.lineTo(W + 24, H); x.fill(); }
function strokeTop(x, pts, col, wd) { x.lineCap = 'butt'; x.lineJoin = 'round'; for (const [lw, s, o] of [[wd + 5, INK, 0], [wd, col, 0]]) { x.lineWidth = lw; x.strokeStyle = s; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b + wd / 2 + 1 + o) : x.moveTo(a, b + wd / 2 + 1 + o)); x.stroke(); } }
function deco(x, d) {
  const y = d.y, v = d.v, s = .8 + d.k * .6; x.save(); x.translate(d.x, y + 3); x.scale(s, s);
  if (d.c === 'flat' || d.c === 'hills') { if (v < .3) { Art.tube(x, [[0, 0], [0, -20]], 3, '#3d8a38'); for (let i = 0; i < 5; i++) Art.oval(x, Math.cos(i * 1.257) * 6, -24 + Math.sin(i * 1.257) * 6, 4.5, 4.5, 0, v < .15 ? '#ff8f7a' : '#fff', 2); Art.oval(x, 0, -24, 4, 4, 0, '#ffd93b', 0); } else if (v < .7) Art.poly(x, [[-10, 0], [-13, -14], [-4, -5], [0, -19], [4, -5], [13, -13], [10, 0]], '#418f3c', 2.5); else { Art.oval(x, -14, -10, 18, 14, 0, '#3f9440'); Art.oval(x, 10, -14, 20, 18, 0, '#4ea54a'); } }
  if (d.c === 'dunes') { if (v < .45) { Art.tube(x, [[0, 0], [0, -58]], 14, '#4c9a5c'); Art.tube(x, [[0, -22], [22, -24], [22, -44]], 9, '#4c9a5c'); if (v < .25) Art.tube(x, [[0, -32], [-19, -34], [-19, -50]], 8, '#4c9a5c'); } else if (v < .6) { Art.oval(x, 0, -10, 15, 11, 0, '#fff6e2'); Art.oval(x, 5, -11, 4, 4, 0, INK, 0); } }
  if (d.c === 'jungle') { for (const q of [-7, 1, 9]) { Art.tube(x, [[q, 0], [q + 3, -34 - q]], 2.5, '#5d8a45'); Art.oval(x, q + 3, -38 - q, 3.6, 9, .1, '#8a5a38', 2.4); } }
  if (d.c === 'ice') { if (v < .5) { Art.poly(x, [[-13, 0], [-7, -34], [0, -6], [5, -48], [15, 0]], '#cdeefa'); } else { Art.poly(x, [[-24, 0], [0, -34], [24, 0]], '#4f8f86'); Art.poly(x, [[-19, -20], [0, -54], [19, -20]], '#4f8f86'); Art.poly(x, [[-9, -38], [0, -54], [9, -38]], '#fff', 2.4); } }
  if (['canyon', 'mountain', 'cliff', 'steps', 'gap'].includes(d.c) && v < .4) Art.poly(x, [[-16, 0], [-11, -15], [2, -21], [14, -9], [18, 0]], '#a97b69');
  if (d.c === 'lake') { for (const q of [-9, 0, 9]) Art.tube(x, [[q, 0], [q + Math.sin(W.t * 2 + d.x) * 7, -20], [q + Math.sin(W.t * 2 + d.x + 1) * 6, -44 + Math.abs(q)]], 4, '#2f8f6d'); }
  x.restore();
}function platBack(x, P) {
  const G = C.G, a = P.pts[0], b = P.pts[P.pts.length - 1], q = a[0] * .55 + b[0] * .45, y = P.y0, gy = M.surfY(G, q);
  if (P.look === 'branch') { Art.tube(x, [[q, gy + 8], [q - 8, (gy + y) / 2], [q, y + 6]], 20, '#9a6a45'); }
  if (P.look === 'arch') for (const s of [P.x0 + 34, P.x1 - 34]) { const g = M.surfY(G, s); Art.poly(x, [[s - 15, y + 12], [s + 15, y + 12], [s + 20, g + 8], [s - 20, g + 8]], '#c98c62'); }
  if (P.look === 'pillar') { const g0 = M.surfY(G, P.x0), g1 = M.surfY(G, P.x1); Art.poly(x, [[P.x0 + 6, y + 6], [P.x1 - 6, y + 6], [P.x1 - 16, g1 + 8], [P.x0 + 16, g0 + 8]], '#b87c68'); x.strokeStyle = '#96604f'; x.lineWidth = 4; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(P.x0 + 22, y + i * 78); x.lineTo(P.x1 - 24, y + i * 78 - 12); x.stroke(); } }
}function platTop(x, P) {
  if (P.look === 'none') return strokeTop(x, P.pts, GROUND.grass[0], 13);
  if (P.look === 'log') { const y = P.y0; Art.tube(x, [[P.x0 + 8, y + 12], [P.x1 - 10, y + 12]], 19, '#a9744b'); Art.oval(x, P.x1 - 9, y + 12, 6, 9.5, 0, '#e2b581', 2.6); return; }
  if (P.look === 'branch') { x.save(); for (let q = P.x0 + 12, i = 0; q < P.x1; q += 38, i++) Art.oval(x, q, P.y0 + 20 + (i % 2) * 6, 25, 17, 0, i % 2 ? '#3f9440' : '#4ea54a', 2.6); x.restore(); strokeTop(x, P.pts, '#7cc75a', 12); return; }
  strokeTop(x, P.pts, P.look === 'arch' ? '#e5a878' : '#d1a08a', 17);
}function ringArt(x, r) { // a ring on a vine, hanging from the canopy
  const live = me.id === 'monkey', top = r.y - 190; Art.tube(x, [[r.x, top], [r.x, r.y - 11]], 3, '#5d8a45'); x.lineWidth = 11; x.strokeStyle = INK; x.beginPath(); x.arc(r.x, r.y, 11, 0, TAU); x.stroke(); x.lineWidth = 5; x.strokeStyle = live ? '#ffd93b' : '#c9b27c'; x.stroke();
}
function draw(dt) {
  const [x, wd, H] = fit($('#view')), z = clamp(Math.min(H / 620, wd / 900), .55, 1.9), vw = wd / z, vh = H / z;
  cam.lead += (clamp(me.vx * .2, -110, 110) - cam.lead) * (1 - Math.exp(-dt * 2.5)); const tx = me.x + (vw < 800 ? .06 : .1) * vw + cam.lead, ty = me.y - (touch ? -.02 : .02) * vh; cam.x += (tx - cam.x) * (1 - Math.exp(-dt * 6)); cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 5));
  const sx = cam.x - vw / 2, sy = cam.y - vh / 2, L = sx - 80, R = sx + vw + 80, seen = (a, b) => b > L && a < R, sky = skyAt(cam.x, 'sky'), far = skyAt(cam.x, 'far'), W0 = wd; x.fillStyle = sky; x.fillRect(0, 0, wd, H);
  x.fillStyle = '#fff6c9'; x.beginPath(); x.arc(wd * .8, H * .2, 52 * z, 0, TAU); x.fill(); x.fillStyle = Art.mix(sky, '#ffffff', .65); for (let i = 0; i < 6; i++) { const q = ((i * 390 - cam.x * .08) % (wd + 400) + wd + 400) % (wd + 400) - 200, y = H * (.1 + (i * 37 % 24) / 100); for (const [a, b, c, d] of [[0, 0, 62, 17], [26, -13, 32, 19], [-20, -9, 26, 15]]) { x.beginPath(); x.ellipse(q + a, y + b, c, d, 0, 0, TAU); x.fill(); } }
  const hy = clamp(-cam.y * .1, -80, 80); hillsLayer(x, wd, H, Art.mix(sky, far, .45), .12, 44, H * .72 + hy, 260); hillsLayer(x, wd, H, far, .28, 34, H * .86 + hy * 1.6, 170);
  const sh = calm ? 0 : cam.shake || 0; x.save(); x.scale(z, z); x.translate(-sx + (Math.random() - .5) * sh, -sy + (Math.random() - .5) * sh);
  for (const S of C.solids) if (S.length > 8 && seen(S[0][0], S[0][0] + 1800)) { x.fillStyle = '#4a3138'; x.beginPath(); const e = S.findIndex((q, i) => i && q[0] < S[i - 1][0]), under = S.slice(e); x.moveTo(S[0][0] + 24, M.surfY(C.G, S[0][0]) + 20); [...under].reverse().forEach(p => x.lineTo(p[0], p[1] - 4)); x.lineTo(S[e - 1][0] - 14, M.surfY(C.G, S[e - 1][0]) + 20); x.fill(); }
  for (const q of C.water) if (seen(q.x0, q.x1)) { x.fillStyle = '#3f9fd0'; x.fillRect(q.x0, q.y, q.x1 - q.x0, 900); }
  for (const q of C.zones) if (q.id === 'jungle' && seen(q.x0, q.x1)) for (let a = q.x0 + 60, i = 0; a < q.x1 - 40; a += 64, i++) Art.oval(x, a, M.surfY(C.G, q.x0) - 415 + (i % 3) * 12, 52, 34, 0, i % 2 ? '#3f9440' : '#4ea54a');
  for (const q of C.wind) if (seen(q.x0, q.x1)) { x.strokeStyle = '#ffffffb8'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const h = q.y1 - q.y0, a = q.x0 + 14 + (i * 61) % (q.x1 - q.x0 - 28), b = q.y1 - (t * 260 + i * 97) % h; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - 42); x.stroke(); } }
  for (const P of C.P) if (seen(P.x0, P.x1)) platBack(x, P.look === 'ramp' ? { ...P, look: '' } : P);
  for (const d of C.deco) if (d.x > L && d.x < R) deco(x, d);
  // Ground, one run per surface
  const G = C.G; let i = 0; while (i < G.length - 1) { let j = i + 1; while (j < G.length - 1 && G[j].s === G[i].s) j++; if (seen(G[i].x, G[j].x)) { const pts = G.slice(i, j + 1).map(p => [p.x, p.y]), g = GROUND[G[i].s]; x.fillStyle = g[1]; x.beginPath(); x.moveTo(pts[0][0] - 1, sy + vh + 900); pts.forEach(p => x.lineTo(...p)); x.lineTo(pts[pts.length - 1][0] + 1, sy + vh + 900); x.fill(); x.fillStyle = Art.mix(g[1], INK, .16); x.beginPath(); x.moveTo(pts[0][0] - 1, sy + vh + 900); pts.forEach(([a, b]) => x.lineTo(a, b + 105 + Math.sin(a * .021) * 16)); x.lineTo(pts[pts.length - 1][0] + 1, sy + vh + 900); x.fill(); strokeTop(x, pts, g[0], 15); } i = j; }
  for (const S of C.solids) if (seen(S[0][0], S[0][0] + 1800)) { Art.poly(x, S, '#b98570'); x.strokeStyle = '#9a6857'; x.lineWidth = 5; if (S.length > 11) for (const [a, b] of [[160, 80], [420, 130], [760, 90], [1010, 140], [1210, 100]]) { x.beginPath(); x.moveTo(S[0][0] + a, S[0][1] + b); x.lineTo(S[0][0] + a + 70, S[0][1] + b - 14); x.stroke(); } }
  for (const q of C.holds) if (q.x > L && q.x < R) Art.poly(x, [[q.x - 13, q.y - 3], [q.x + 5, q.y - 4], [q.x + 6, q.y + 9], [q.x - 5, q.y + 7]], '#d9b09c', 2.6);
  for (const P of C.P) if (seen(P.x0, P.x1)) platTop(x, P);
  for (const r of C.rings) if (r.x > L && r.x < R) ringArt(x, r);
  for (const q of C.zones) if (q.x0 > L && q.x0 < R) { const n = M.SECTIONS[q.id], a = q.x0 + 20, b = M.surfY(C.G, a); Art.tube(x, [[a, b + 6], [a, b - 64]], 7, '#c98c62'); x.font = '400 22px "Lilita One",sans-serif'; const v = x.measureText(n.n).width / 2 + 14; Art.poly(x, [[a - v, b - 104], [a + v, b - 104], [a + v, b - 62], [a - v, b - 62]], GROUND[n.land][0]); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = INK; x.strokeText(n.n, a, b - 75); x.fillStyle = '#fff'; x.fillText(n.n, a, b - 75); }
  for (const k of C.rocks) if (k.x > L && k.x < R) Art.rock(x, k);
  if (S.trail) dots.forEach(([a, b], i) => { x.globalAlpha = .15 + .6 * i / dots.length; x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); }); x.globalAlpha = 1;
  for (const p of [...W.all].reverse()) if (p.x > L - 80 && p.x < R + 80) { Art.animal(x, p, t); if (p !== me) { x.font = '900 15px Nunito,sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = INK; const y = p.y - p.B.r - 52; x.strokeText(cap(p.id), p.x, y); x.fillStyle = '#fff'; x.fillText(cap(p.id), p.x, y); } }
  if (W.all.length > 1 || me.charge > 0 || me.id === 'eagle') { const y = me.y - me.B.r - 58; if (me.charge > 0 || me.id === 'eagle' && me.stam < 1) { const v = me.charge > 0 ? me.charge : Math.max(0, me.stam); x.fillStyle = INK; x.fillRect(me.x - 31, y - 6, 62, 14); x.fillStyle = '#fff'; x.fillRect(me.x - 28, y - 3, 56, 8); x.fillStyle = me.charge > 0 ? '#f0452f' : '#3f9fd0'; x.fillRect(me.x - 28, y - 3, 56 * v, 8); } else if (W.all.length > 1) Art.poly(x, [[me.x - 10, y - 8], [me.x + 10, y - 8], [me.x, y + 6]], '#ffd93b', 3); }
  for (const q of C.water) if (seen(q.x0, q.x1)) { x.save(); const wl = Math.max(q.x0, Math.floor(L / 14) * 14); x.beginPath(); x.moveTo(wl, q.y); for (let a = wl; a <= Math.min(q.x1, Math.ceil(R / 14) * 14); a += 14) x.lineTo(a, Math.min(q.y + Math.sin(a * .035 + t * 3) * 3, M.surfY(G, a))); const wr = Math.min(q.x1, Math.ceil(R / 14) * 14); for (let a = wr; a >= wl; a -= 14) x.lineTo(a, Math.max(q.y, M.surfY(G, a))); x.closePath(); x.fillStyle = '#3f9fd06a'; x.fill(); x.restore(); x.strokeStyle = '#e8f8ff'; x.lineWidth = 4; x.beginPath(); let on = 0; for (let a = wl; a <= Math.min(q.x1, Math.ceil(R / 14) * 14); a += 14) { if (M.surfY(G, a) < q.y) { on = 0; continue; } const y = q.y + Math.sin(a * .035 + t * 3) * 3; on ? x.lineTo(a, y) : x.moveTo(a, y); on = 1; } x.stroke(); }
  for (const b of bits) { x.globalAlpha = clamp(b.t * 3, 0, 1); x.fillStyle = b.col; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); } x.globalAlpha = 1; x.restore();
}

/* ---------- wiring ---------- */
const keys = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd' };
function boot(d) {
  if (d && d.k) S = { ...S, ...d }; if (!M.ANIMALS.includes(S.id)) S.id = 'cheetah'; W = M.makeWorld(); C = W.course;
  $('#who').innerHTML = M.ANIMALS.map((a, i) => `<button data-id="${a}" aria-label="${cap(a)}" title="${cap(a)}, key ${i + 1}"><canvas width="80" height="80"></canvas>${cap(a)}</button>`).join(''); document.querySelectorAll('#who canvas').forEach((cv, i) => Art.icon(cv.getContext('2d'), M.ANIMALS[i], 80));
  $('#secs').innerHTML = C.zones.map((z, i) => `<button data-i="${i}" title="${M.SECTIONS[z.id].t}" style="border-bottom-color:${GROUND[M.SECTIONS[z.id].land][0]}">${M.SECTIONS[z.id].n}</button>`).join(''); $('#trail').setAttribute('aria-pressed', S.trail); goTo(0); ui();
  const free = e => e.currentTarget.blur(), flip = (b, v) => b.setAttribute('aria-pressed', v);
  $('#who').onclick = e => { const b = e.target.closest('button'); if (b) { pickAnimal(b.dataset.id); if (all) crowd(); b.blur(); } }; $('#secs').onclick = e => { const b = e.target.closest('button'); if (b) { goTo(+b.dataset.i); toast(M.SECTIONS[C.zones[b.dataset.i].id].t); b.blur(); } };
  $('#tune').onclick = e => { const h = $('#panel').hidden; $('#panel').hidden = !h; flip(e.currentTarget, h); if (h) panel(); free(e); }; $('#all').onclick = e => { all = !all; flip(e.currentTarget, all); crowd(); if (all) toast('The other seven run by themselves'); free(e); }; $('#slow').onclick = e => { slow = !slow; flip(e.currentTarget, slow); free(e); }; $('#trail').onclick = e => { S.trail = !S.trail; dots = []; save(); flip(e.currentTarget, S.trail); free(e); };
  const again = () => goTo(Math.max(0, C.zones.findIndex(z => me.x < z.x1) < 0 ? C.zones.length - 1 : C.zones.findIndex(z => me.x < z.x1))); $('#again').onclick = e => { again(); free(e); };
  $('#panel').addEventListener('input', e => { const q = e.target.dataset.q; if (!q) return; const v = +e.target.value; me.k[q] = v; (S.k[S.id] ||= {})[q] = v; $('#o-' + q).textContent = v; e.target.parentNode.classList.toggle('ch', v !== M.TUNE[S.id][q][1]); save(); });
  $('#panel').addEventListener('change', e => e.target.type === 'range' && e.target.blur());
  $('#panel').addEventListener('click', async e => { if (e.target.id === 'reset') { delete S.k[S.id]; me.k = nums(S.id); save(); panel(); } if (e.target.id === 'copy') { const s = changes(); if (!s) return toast('Nothing changed yet'); try { await navigator.clipboard.writeText(s); toast('Copied'); } catch { let a = $('#panel textarea'); if (!a) { a = document.createElement('textarea'); a.readOnly = true; $('#panel').append(a); } a.value = s; a.select(); toast('Copy the text in the panel'); } } });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'TEXTAREA') return; const k = keys[e.code]; if (e.code === 'Space' && e.target.tagName === 'BUTTON') return; if (k && e.target.type === 'range' && k !== 'u') return; if (k) { e.preventDefault(); held[k] = 1; } if (e.repeat) return; if (/^Digit[1-8]$/.test(e.code)) { pickAnimal(M.ANIMALS[e.code[5] - 1]); if (all) crowd(); } if (e.code === 'KeyR') again(); });
  addEventListener('keyup', e => { const k = keys[e.code]; if (k) held[k] = 0; }); addEventListener('blur', () => { for (const k in held) held[k] = 0; });
  $('#pads').querySelectorAll('button').forEach(q => { const k = q.dataset.k; q.addEventListener('pointerdown', e => { e.preventDefault(); q.setPointerCapture(e.pointerId); held[k] = 1; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) q.addEventListener(n, () => { held[k] = 0; }); q.addEventListener('contextmenu', e => e.preventDefault()); });
  last = performance.now(); requestAnimationFrame(frame);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(boot) : boot(hot?.data);
return { get me() { return me; }, get W() { return W; }, get C() { return C; }, held, goTo, pickAnimal };
})();
