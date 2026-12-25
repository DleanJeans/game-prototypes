// Start screen, race loop, camera, input and scenery. Rules live in core.js, animals in art.js.
const Game = (() => {
const C = Core, $ = s => document.querySelector(s), INK = Art.INK, TAU = Math.PI * 2, clamp = C.clamp;
const GROUND = { grass: ['#58b04c', '#94633f'], sand: ['#f4cd6c', '#dba44b'], mud: ['#7a553c', '#573a2a'], rock: ['#c0917a', '#9a6b5b'], ice: ['#e4f7fd', '#a2d3e8'], water: ['#3f9fd0', '#3f9fd0'] };
const RIVAL = ['#ffd93b', '#ff8f7a', '#7fd6c2', '#c9a6f0'];
const deal = () => C.randomBuild({ r: Math.random() * 1e9 | 0 });
const START = { build: deal(), track: 'green', mute: false, best: {} };
let S = { ...START }, w = null, raf = 0, last = 0, acc = 0, cam = { x: 0, y: 0, lead: 0 }, bits = [], texts = [], shake = 0, ended = 0, sub = '';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const okBuild = b => b && C.SLOTS.every(s => C.ANIMALS.includes(b[s]));
try { const d = JSON.parse(localStorage.getItem('animal-racing-platformer-1')); if (d) S = { ...START, ...d, build: START.build }; } catch {}
const save = () => { try { localStorage.setItem('animal-racing-platformer-1', JSON.stringify(S)); } catch {} };
const fit = cv => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, r.width, r.height); return [x, r.width, r.height]; };

/* ---------- sound: tiny synth blips ---------- */
let ac = null;
function blip(f, to, t = .12, type = 'square', v = .05) {
  if (S.mute || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), n + t);
  g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(ac.destination); o.start(); o.stop(n + t);
}
const wake = () => { try { ac ||= new AudioContext(); ac.resume(); } catch {} };

/* ---------- garage ---------- */
const LABEL = { head: 'Head', body: 'Body', front: 'Front limbs', hind: 'Hind limbs' };
const cap = s => s[0].toUpperCase() + s.slice(1), list = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function buildRows() {
  $('#rows').innerHTML = C.SLOTS.map(s => `<div class="row"><canvas width="160" height="160" id="p-${s}"></canvas><p id="t-${s}"></p></div>`).join('');
  $('#tracks').innerHTML = C.TRACKS.map(t => `<button data-t="${t.id}" id="tr-${t.id}">${t.n}<span>${(t.c || Object.keys(C.CHUNKS)).map(c => `<i style="background:${GROUND[C.CHUNKS[c].land][0]}"></i>`).join('')}</span><small>${t.c ? list([...new Set(t.c)].map(c => C.CHUNKS[c].n.toLowerCase())) : 'Six random stretches, new every race'}</small><small id="best-${t.id}"></small></button>`).join('');
  $('#keys').innerHTML = touch ? 'Use the buttons on screen. The higher a part floats, the better it suits what comes next.' : '<b>← →</b> run, <b>Space</b> jump, flap or swim up, <b>↓</b> drop, slide or dive, <b>X</b> use your head. The higher a part floats, the better it suits what comes next.';
}
function garage() {
  const b = S.build, s = C.specOf(b); $('#name').textContent = C.nameOf(b);
  for (const k of C.SLOTS) { const p = C.PARTS[k][b[k]]; $('#t-' + k).innerHTML = `<b>${cap(b[k])} ${LABEL[k].toLowerCase()}: ${p.n}.</b> ${p.t}${p.eats ? ` Eats ${list(p.eats.map(f => C.FOODS[f].toLowerCase()))}.` : ''}`; }
  for (const k of C.SLOTS) { const x = $('#p-' + k).getContext('2d'); x.clearRect(0, 0, 160, 160); Art.part(x, k, b[k], b.body, 160, 160); }
  document.querySelectorAll('#tracks button').forEach(q => { q.setAttribute('aria-pressed', S.track === q.dataset.t); const t = S.best[q.dataset.t]; $('#best-' + q.dataset.t).textContent = t ? `Best ${t.toFixed(1)}s` : ''; });
  const bars = [...Object.keys(C.LAND).map(k => [C.LAND[k], s.on[k] / 460, GROUND[k][k === 'ice' ? 1 : 0]]), ['Water', s.swim / 660, GROUND.water[0]], ['Jump', s.jump / 860, '#f0452f'], ['Flight', s.fly / 1.65, '#ff9d3e']];
  $('#stats').innerHTML = bars.map(([n, v, col]) => `<div>${n}<i><b style="width:${clamp(v * 100, 0, 100)}%;background:${col}"></b></i></div>`).join('') + `<p>${s.climb > 1 ? 'Can climb steep rock.' : 'Cannot climb steep rock.'} ${s.fly > .5 ? 'Can fly in short bursts.' : ''}</p>`;
}
let petT = 0;
function pet(now) {
  if (!$('#run').hidden) return; const [x, W, H] = fit($('#pet')), b = S.build, s = C.specOf(b), t = calm ? 1 : now / 1000, z = Math.min(W / 250, H / 165, 2.6), gy = H * .84;
  x.save(); x.translate(W / 2 - 6 * z, gy); x.scale(z, z); x.fillStyle = '#2b1f2b33'; x.beginPath(); x.ellipse(0, 0, s.hx + s.r + 16, 7, 0, 0, TAU); x.fill();
  Art.creature(x, b, { s, x: 0, y: -s.r - (s.f.len + s.h.len) / 2, a: s.tilt, gait: calm ? 0 : t * 150, vx: 160, vy: 0, t, feet: [{ y: 0, sl: 0 }, { y: 0, sl: 0 }], flap: 0, wet: 0, open: petT > now }); x.restore(); requestAnimationFrame(pet);
}

/* ---------- race ---------- */
const keys = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd', KeyX: 'act', KeyE: 'act', ShiftLeft: 'act', ShiftRight: 'act', Enter: 'act' };
const held = { l: 0, r: 0, u: 0, d: 0, act: 0 };
function start() {
  wake(); const seed = (Date.now() ^ Math.random() * 1e9) | 0, s = { r: seed };
  w = C.newRace(C.makeTrack(S.track, seed), [S.build, C.randomBuild(s), C.randomBuild(s), C.randomBuild(s)], { seed });
  bits = []; texts = []; ended = 0; shake = 0; sub = ''; for (const k in held) held[k] = 0; cam = { x: w.racers[0].x + 150, y: -120, lead: 0 };
  $('#garage').hidden = true; $('#run').hidden = false; $('#done').hidden = true; hudKey = ''; document.activeElement?.blur(); mute();
  cancelAnimationFrame(raf); last = performance.now(); acc = 0; raf = requestAnimationFrame(frame);
}
function stop() { cancelAnimationFrame(raf); $('#run').hidden = true; $('#garage').hidden = false; S.build = deal(); garage(); requestAnimationFrame(pet); $('#race').focus({ preventScroll: true }); }
const puff = (x, y, col, n = 6, v = 120, r = 6) => { if (bits.length < 220) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * v * 2, vy: -Math.random() * v, r: r * (.5 + Math.random()), col, t: .5 + Math.random() * .3 }); };
const shout = (x, y, s, col = '#fff') => texts.push({ x, y, s, col, t: 1.2 });
function events() {
  const me = w.racers[0], VERB = { bite: 'Bitten!', venom: 'Poisoned!', butt: 'Headbutted!', tongue: 'Tongued!', screech: 'Screeched!', toss: 'Tossed!', peel: 'Slipped!', immune: 'Venom proof' };
  for (const e of w.ev) {
    const r = e.r, mine = r === me, y = r.y - r.s.r - 40;
    if (e.t === 'jump') { puff(r.x, r.y + r.s.r + 10, '#fff', 4, 70, 5); if (mine) blip(240, 480, .12); }
    if (e.t === 'flap') { puff(r.x - 10, r.y + 10, '#fff', 3, 80, 4); if (mine) blip(180, 300, .1, 'triangle', .12); }
    if (e.t === 'land') puff(r.x, r.y + r.s.r + r.s.f.len, '#f3e6cf', 5, 90, 6);
    if (e.t === 'splash') { puff(r.x, e.y, '#d8f3ff', 10, 190, 6); if (mine) blip(500, 120, .2, 'sine', .1); }
    if (e.t === 'eat') { puff(e.f.x, e.f.y, '#ffd93b', 8, 150, 5); if (mine) { shout(r.x, y, 'Yum! Speed up', '#ffd93b'); blip(520, 1040, .16); } }
    if (e.t === 'nofood') shout(r.x, y, `${cap(me.b.head)} heads don't eat ${C.FOODS[e.f.k].toLowerCase()}`);
    if (e.t === 'pad') { puff(r.x, r.y + r.s.r, '#ff8f7a', 7, 130, 5); if (mine) blip(200, 900, .22, 'triangle', .12); }
    if (e.t === 'smash') { puff(e.k.x, e.k.y, '#9c8b86', 12, 230, 9); if (mine) { shake = 8; blip(130, 40, .2, 'sawtooth', .1); } }
    if (e.t === 'hit') { puff(r.x, r.y, e.kind === 'venom' ? '#8fd14a' : '#ff8f7a', 8, 170, 6); if (mine || e.by === me) { shout(r.x, y, VERB[e.kind], mine ? '#ff8f7a' : '#fff'); if (mine) shake = 9; blip(mine ? 200 : 420, mine ? 70 : 800, .2, 'sawtooth', .08); } }
    if (e.t === 'use' && mine) blip(330, 220, .12, 'sawtooth', .06);
    if (e.t === 'swap') { puff(r.x, r.y, '#fff', 14, 210, 9); puff(e.p.x, e.p.y, Art.SKIN[r.b.body][0], 8, 170, 6); if (mine) { const v = e.p.slot; shout(r.x, y - 18, `${cap(e.p.id)} ${LABEL[v].toLowerCase()}!`, '#ffd93b'); blip(300, 620, .1, 'triangle', .16); setTimeout(() => blip(620, 1240, .16, 'triangle', .14), 90); } }
    if (e.t === 'save') shout(r.x, y, mine ? 'Carried over' : '');
    if (e.t === 'finish' && mine) { ended = 1.6; blip(520, 1560, .5, 'triangle', .15); for (let i = 0; i < 5; i++) puff(w.track.finish + 40 * i, r.y - 140, RIVAL[i % 4], 9, 260, 6); }
  }
  w.ev.length = 0;
}
function frame(now) {
  raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
  if ($('#done').hidden) {
    Object.assign(w.racers[0].in, held); const t0 = w.t; acc += dt; while (acc >= C.STEP) { for (const o of movers()) { o.px = o.x; o.py = o.y; o.pa = o.a; o.pg = o.gait; } C.step(w); acc -= C.STEP; }
    if (w.t < 0 && Math.ceil(-t0) !== Math.ceil(-w.t) || t0 < 0 && w.t >= 0) blip(w.t >= 0 ? 880 : 440, w.t >= 0 ? 880 : 440, w.t >= 0 ? .35 : .15, 'triangle', .15);
    events(); if (ended && (ended -= dt) <= 0) results();
  }
  for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; } bits = bits.filter(b => b.t > 0);
  for (const q of texts) { q.t -= dt; q.y -= 34 * dt; } texts = texts.filter(q => q.t > 0); shake = Math.max(0, shake - dt * 30);
  between(acc / C.STEP, () => draw(dt)); hud();
}
// The physics ticks 240 times a second, which never lines up exactly with the screen. Draw everything
// part way between the last two ticks, or the world visibly stutters as the camera moves.
const movers = () => [...w.racers, ...w.track.rocks, ...w.shots];
function between(k, fn) {
  const kept = []; for (const o of movers()) { if (o.px === undefined || Math.abs(o.x - o.px) > 60) continue; kept.push([o, o.x, o.y, o.a, o.gait]); o.x = o.px + (o.x - o.px) * k; o.y = o.py + (o.y - o.py) * k; if (o.a !== undefined) o.a = o.pa + (o.a - o.pa) * k; if (o.gait !== undefined) o.gait = o.pg + (o.gait - o.pg) * k; }
  fn(); for (const [o, x, y, a, g] of kept) { o.x = x; o.y = y; if (a !== undefined) o.a = a; if (g !== undefined) o.gait = g; }
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
let hudKey = '';
let worn = {};
function chips(me) { // what you are wearing right now. A chip pops when it changes.
  const el = $('#chips'); if (!el.children.length) el.innerHTML = C.SLOTS.map(() => '<canvas width="112" height="112"></canvas>').join('');
  C.SLOTS.forEach((q, i) => { const cv = el.children[i], x = cv.getContext('2d'); x.clearRect(0, 0, 112, 112); Art.part(x, q, me.b[q], me.b.body, 112, 112); if (worn[q] && worn[q] !== me.b[q] && !calm) cv.animate([{ transform: 'scale(1.6)', background: '#ffd93b' }, { transform: 'scale(1)' }], 500); }); worn = { ...me.b };
}
function hud() {
  const me = w.racers[0], p = C.standing(w).indexOf(me) + 1, H = me.s.H, ready = 1 - clamp(me.cd / H.cd, 0, 1), fly = me.s.fly > .5;
  const k = [p, ready >= 1, fly, ...C.SLOTS.map(q => me.b[q])].join(); if (k !== hudKey) { hudKey = k; chips(me); $('#actb').textContent = H.n; $('#place').textContent = ord(p); $('#bars').innerHTML = `<div><i id="b-act" style="background:${ready >= 1 ? '#ffd93b' : '#e2dade'}"></i><span>${H.n}${ready >= 1 && !touch ? ' (X)' : ''}</span></div><div><i id="b-boost" style="background:#ff9d3e"></i><span>Food boost</span></div>${fly ? '<div><i id="b-stam" style="background:#8ed4ea"></i><span>Wing power</span></div>' : ''}`; }
  $('#b-act').style.transform = `scaleX(${ready})`; $('#b-boost').style.transform = `scaleX(${clamp(me.boost / 4.5, 0, 1)})`; if (fly) $('#b-stam').style.transform = `scaleX(${clamp(me.stam, 0, 1)})`;
  $('#actb').classList.toggle('on', ready >= 1);
  const z = w.track.zones.find(z => me.x > z.x0 - 760 && me.x < z.x0 + 60), txt = w.t < 0 ? `${Math.ceil(-w.t)}` : w.t < .7 ? 'Go!' : me.done ? `${ord(me.place)} place!` : z && w.t > .8 ? `<small>${C.CHUNKS[z.c].n} ahead: ${C.CHUNKS[z.c].t}</small>` : '';
  if (txt !== sub) { sub = txt; $('#big').innerHTML = txt; }
}
function results() {
  ended = 0; const me = w.racers[0]; for (let i = 0; i < 240 * 90 && w.fin < 4; i++) C.step(w); w.ev.length = 0; // let the others finish
  const best = S.best[S.track], rec = S.track !== 'mix' && (!best || me.done < best); if (S.track !== 'mix' && rec) { S.best[S.track] = me.done; save(); }
  const o = C.standing(w); $('#done').innerHTML = `<div role="dialog" aria-label="Results"><h2>${me.place === 1 ? 'You win!' : `You came ${ord(me.place)}`}</h2><ol>${o.map((r, i) => `<li class="${r === me ? 'me' : ''}"><b>${i + 1}</b><canvas width="184" height="124"></canvas><span>${r.name}${r === me ? ' (you)' : ''}<small>Started as ${r.from}, ${r.swaps} swap${r.swaps === 1 ? '' : 's'}</small></span><b>${r.done ? r.done.toFixed(1) + 's' : 'Out'}</b></li>`).join('')}</ol>${rec && best ? '<p style="text-align:center;margin-bottom:12px"><b>New best time on this course.</b></p>' : ''}<div class="go"><button class="btn" id="again">Race again</button><button class="chip" id="back">Change course</button></div></div>`;
  $('#done').hidden = false; $('#done').querySelectorAll('canvas').forEach((cv, i) => { const r = o[i], x = cv.getContext('2d'), z = 1.05; x.scale(z, z); x.translate(88 - 4, 112); const k = Math.min(1, 62 / (r.s.hx + r.s.r + 10)); x.scale(k, k); Art.creature(x, r.b, { s: r.s, x: 0, y: -r.s.r - (r.s.f.len + r.s.h.len) / 2, a: r.s.tilt, gait: 20, vx: 60, vy: 0, t: 1, feet: [{ y: 0, sl: 0 }, { y: 0, sl: 0 }], flap: 0, wet: 0 }); });
  $('#again').onclick = () => { S.build = deal(); start(); }; $('#back').onclick = stop; $('#again').focus();
}

/* ---------- scenery ---------- */
function skyAt(x, key) { const Z = w.track.zones; let i = Z.findIndex(z => x < z.x1); if (i < 0) i = Z.length - 1; const z = Z[i], n = Z[i + 1], k = n ? clamp((x - z.x1 + 500) / 500, 0, 1) : 0; return n && k ? Art.mix(C.CHUNKS[z.c][key], C.CHUNKS[n.c][key], Math.round(k * 20) / 20) : C.CHUNKS[z.c][key]; }
function hillsLayer(x, W, H, col, f, amp, base, len) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); const off = cam.x * f, s0 = Math.floor(off / 12) * 12 - off; for (let q = s0 - 12; q <= W + 24; q += 12) { const u = (q + off) / len; x.lineTo(q, base - (Math.sin(u) + Math.sin(u * 2.3 + 1) * .5 + 1.2) * amp); } x.lineTo(W + 24, H); x.fill(); }
function strokeTop(x, pts, col, wd) { x.lineCap = 'butt'; x.lineJoin = 'round'; for (const [lw, s, o] of [[wd + 5, INK, 0], [wd, col, 0]]) { x.lineWidth = lw; x.strokeStyle = s; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b + wd / 2 + 1 + o) : x.moveTo(a, b + wd / 2 + 1 + o)); x.stroke(); } }
function deco(x, d) {
  const y = d.y, v = d.v, s = .8 + d.k * .6; x.save(); x.translate(d.x, y + 3); x.scale(s, s);
  if (d.c === 'meadow') { if (v < .3) { Art.tube(x, [[0, 0], [0, -20]], 3, '#3d8a38'); for (let i = 0; i < 5; i++) Art.oval(x, Math.cos(i * 1.257) * 6, -24 + Math.sin(i * 1.257) * 6, 4.5, 4.5, 0, v < .15 ? '#ff8f7a' : '#fff', 2); Art.oval(x, 0, -24, 4, 4, 0, '#ffd93b', 0); } else if (v < .7) Art.poly(x, [[-10, 0], [-13, -14], [-4, -5], [0, -19], [4, -5], [13, -13], [10, 0]], '#418f3c', 2.5); else { Art.oval(x, -14, -10, 18, 14, 0, '#3f9440'); Art.oval(x, 10, -14, 20, 18, 0, '#4ea54a'); } }
  if (d.c === 'dunes') { if (v < .45) { Art.tube(x, [[0, 0], [0, -58]], 14, '#4c9a5c'); Art.tube(x, [[0, -22], [22, -24], [22, -44]], 9, '#4c9a5c'); if (v < .25) Art.tube(x, [[0, -32], [-19, -34], [-19, -50]], 8, '#4c9a5c'); } else if (v < .6) { Art.oval(x, 0, -10, 15, 11, 0, '#fff6e2'); Art.oval(x, 5, -11, 4, 4, 0, INK, 0); } }
  if (d.c === 'swamp') { for (const q of [-7, 1, 9]) { Art.tube(x, [[q, 0], [q + 3, -34 - q]], 2.5, '#5d8a45'); Art.oval(x, q + 3, -38 - q, 3.6, 9, .1, '#8a5a38', 2.4); } }
  if (d.c === 'glacier') { if (v < .5) { Art.poly(x, [[-13, 0], [-7, -34], [0, -6], [5, -48], [15, 0]], '#cdeefa'); } else { Art.poly(x, [[-24, 0], [0, -34], [24, 0]], '#4f8f86'); Art.poly(x, [[-19, -20], [0, -54], [19, -20]], '#4f8f86'); Art.poly(x, [[-9, -38], [0, -54], [9, -38]], '#fff', 2.4); } }
  if ((d.c === 'canyon' || d.c === 'cliff') && v < .4) Art.poly(x, [[-16, 0], [-11, -15], [2, -21], [14, -9], [18, 0]], '#a97b69');
  if (d.c === 'lake') { for (const q of [-9, 0, 9]) Art.tube(x, [[q, 0], [q + Math.sin(w.t * 2 + d.x) * 7, -20], [q + Math.sin(w.t * 2 + d.x + 1) * 6, -44 + Math.abs(q)]], 4, '#2f8f6d'); }
  x.restore();
}
function platBack(x, P) {
  const G = w.track.G, a = P.pts[0], b = P.pts[P.pts.length - 1], q = a[0] * .55 + b[0] * .45, y = P.y0, gy = C.surfY(G, q);
  if (P.look === 'branch') { Art.tube(x, [[q, gy + 8], [q - 8, (gy + y) / 2], [q, y + 6]], 20, '#9a6a45'); }
  if (P.look === 'arch') for (const s of [P.x0 + 34, P.x1 - 34]) { const g = C.surfY(G, s); Art.poly(x, [[s - 15, y + 12], [s + 15, y + 12], [s + 20, g + 8], [s - 20, g + 8]], '#c98c62'); }
  if (P.look === 'pillar') { const g0 = C.surfY(G, P.x0), g1 = C.surfY(G, P.x1); Art.poly(x, [[P.x0 + 6, y + 6], [P.x1 - 6, y + 6], [P.x1 - 16, g1 + 8], [P.x0 + 16, g0 + 8]], '#b87c68'); x.strokeStyle = '#96604f'; x.lineWidth = 4; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(P.x0 + 22, y + i * 78); x.lineTo(P.x1 - 24, y + i * 78 - 12); x.stroke(); } }
}
function platTop(x, P) {
  if (P.look === 'none') return strokeTop(x, P.pts, GROUND.grass[0], 13);
  if (P.look === 'log') { const y = P.y0; Art.tube(x, [[P.x0 + 8, y + 12], [P.x1 - 10, y + 12]], 19, '#a9744b'); Art.oval(x, P.x1 - 9, y + 12, 6, 9.5, 0, '#e2b581', 2.6); return; }
  if (P.look === 'branch') { x.save(); for (let q = P.x0 + 12, i = 0; q < P.x1; q += 38, i++) Art.oval(x, q, P.y0 + 20 + (i % 2) * 6, 25, 17, 0, i % 2 ? '#3f9440' : '#4ea54a', 2.6); x.restore(); strokeTop(x, P.pts, '#7cc75a', 12); return; }
  strokeTop(x, P.pts, P.look === 'arch' ? '#e5a878' : '#d1a08a', 17);
}
function draw(dt) {
  const [x, W, H] = fit($('#view')), T = w.track, me = w.racers[0], z = clamp(Math.min(H / 640, W / 980), .52, 1.7), vw = W / z, vh = H / z, t = Math.max(0, w.t + 3);
  cam.lead += (clamp(me.vx * .16, -60, 90) - cam.lead) * (1 - Math.exp(-dt * 2.5)); // eased, so bumps underfoot do not shake the view
  const tx = me.x + vw * (vw < 800 ? .16 : .2) + cam.lead, ty = me.y - vh * (touch ? -.02 : .06); cam.x += (tx - cam.x) * (1 - Math.exp(-dt * 6)); cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 5));
  const sx = cam.x - vw / 2, sy = cam.y - vh / 2, L = sx - 80, R = sx + vw + 80, seen = (a, b) => b > L && a < R;
  const sky = skyAt(cam.x, 'sky'), far = skyAt(cam.x, 'far'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff6c9'; x.beginPath(); x.arc(W * .8, H * .2, 52 * z, 0, TAU); x.fill(); x.fillStyle = Art.mix(sky, '#ffffff', .65); for (let i = 0; i < 6; i++) { const q = ((i * 390 - cam.x * .08) % (W + 400) + W + 400) % (W + 400) - 200, y = H * (.1 + (i * 37 % 24) / 100); for (const [a, b, c, d] of [[0, 0, 62, 17], [26, -13, 32, 19], [-20, -9, 26, 15]]) { x.beginPath(); x.ellipse(q + a, y + b, c, d, 0, 0, TAU); x.fill(); } }
  const hy = clamp(-cam.y * .1, -80, 80); hillsLayer(x, W, H, Art.mix(sky, far, .45), .12, 44, H * .72 + hy, 260); hillsLayer(x, W, H, far, .28, 34, H * .86 + hy * 1.6, 170);
  x.save(); x.scale(z, z); x.translate(-sx + (calm ? 0 : (Math.random() - .5) * shake), -sy + (calm ? 0 : (Math.random() - .5) * shake));
  for (const S of T.solids) if (seen(S[0][0], S[0][0] + 1800)) { x.fillStyle = '#4a3138'; x.beginPath(); const under = S.slice(6); x.moveTo(S[0][0] + 24, C.surfY(T.G, S[0][0]) + 20); [...under].reverse().forEach(p => x.lineTo(p[0], p[1] - 4)); x.lineTo(S[5][0] - 14, C.surfY(T.G, S[5][0]) + 20); x.fill(); }
  for (const q of T.water) if (seen(q.x0, q.x1)) { x.fillStyle = '#3f9fd0'; x.fillRect(q.x0, q.y, q.x1 - q.x0, 900); }
  for (const P of T.P) if (seen(P.x0, P.x1)) platBack(x, P);
  for (const d of T.deco) if (d.x > L && d.x < R) deco(x, d);
  // Ground, one run per surface
  const G = T.G; let i = 0; while (i < G.length - 1) { let j = i + 1; while (j < G.length - 1 && G[j].s === G[i].s) j++; if (seen(G[i].x, G[j].x)) { const pts = G.slice(i, j + 1).map(p => [p.x, p.y]), g = GROUND[G[i].s]; x.fillStyle = g[1]; x.beginPath(); x.moveTo(pts[0][0] - 1, sy + vh + 900); pts.forEach(p => x.lineTo(...p)); x.lineTo(pts[pts.length - 1][0] + 1, sy + vh + 900); x.fill(); x.fillStyle = Art.mix(g[1], INK, .16); x.beginPath(); x.moveTo(pts[0][0] - 1, sy + vh + 900); pts.forEach(([a, b]) => x.lineTo(a, b + 105 + Math.sin(a * .021) * 16)); x.lineTo(pts[pts.length - 1][0] + 1, sy + vh + 900); x.fill(); strokeTop(x, pts, g[0], 15); } i = j; }
  for (const p of w.ice) if (seen(p.x0, p.x1)) { const pts = []; for (let q = p.x0; q <= p.x1; q += 20) pts.push([q, C.surfY(G, q)]); strokeTop(x, pts, '#e4f7fd', 15); }
  for (const S of T.solids) if (seen(S[0][0], S[0][0] + 1800)) { Art.poly(x, S, '#b98570'); x.strokeStyle = '#9a6857'; x.lineWidth = 5; for (const [a, b] of [[160, 80], [420, 130], [760, 90], [1010, 140], [1210, 100]]) { x.beginPath(); x.moveTo(S[0][0] + a, S[0][1] + b); x.lineTo(S[0][0] + a + 70, S[0][1] + b - 14); x.stroke(); } }
  for (const P of T.P) if (seen(P.x0, P.x1)) platTop(x, P);
  for (const p of T.pads) if (p.x > L && p.x < R) { const k = p.hit && w.t - p.hit < .2 ? .6 : 1; Art.tube(x, [[p.x, p.y + 4], [p.x, p.y - 12 * k]], 13, '#fff6e2'); Art.curve(x, [p.x - 32, p.y - 9 * k, p.x - 26, p.y - 40 * k, p.x, p.y - 38 * k, p.x + 26, p.y - 40 * k, p.x + 32, p.y - 9 * k, p.x, p.y - 2 * k, p.x - 32, p.y - 9 * k], '#f0452f'); Art.oval(x, p.x - 12, p.y - 22 * k, 5, 4, 0, '#fff', 0); Art.oval(x, p.x + 9, p.y - 27 * k, 6, 4, 0, '#fff', 0); }
  for (const [q, s] of [[130, 'START'], [T.finish, 'FINISH']]) if (seen(q - 60, q + 200)) { const g = C.surfY(G, q); Art.tube(x, [[q, g + 6], [q, g - 230]], 8, '#fff'); Art.tube(x, [[q + 170, g + 6], [q + 170, g - 230]], 8, '#fff'); Art.poly(x, [[q - 8, g - 244], [q + 178, g - 244], [q + 178, g - 190], [q - 8, g - 190]], '#f0452f'); x.fillStyle = '#fff'; x.font = '400 34px "Lilita One",sans-serif'; x.textAlign = 'center'; x.fillText(s, q + 85, g - 205); }
  for (const f of T.foods) if (!f.off && f.x > L && f.x < R) { const mine = me.s.H.eats.includes(f.k), y = f.y + Math.sin(t * 3 + f.x) * 4; if (mine) { x.fillStyle = '#ffffffa0'; x.beginPath(); x.arc(f.x, y, 27, 0, TAU); x.fill(); } x.globalAlpha = mine ? 1 : .5; Art.food(x, f.k, f.x, y, t, mine ? 1.1 : .9); x.globalAlpha = 1; }
  for (const q of T.gates) if (q.x > L && q.x < R) { Art.tube(x, [[q.x, q.y + 6], [q.x, q.y - 74]], 8, '#c98c62'); const n = C.CHUNKS[q.c]; Art.poly(x, [[q.x - 72, q.y - 118], [q.x + 62, q.y - 118], [q.x + 86, q.y - 94], [q.x + 62, q.y - 70], [q.x - 72, q.y - 70]], GROUND[n.land][0]); x.font = '400 25px "Lilita One",sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = INK; x.strokeText(n.n, q.x, q.y - 85); x.fillStyle = '#fff'; x.fillText(n.n, q.x, q.y - 85); }
  for (const p of T.parts) if (!p.off && p.x > L && p.x < R) pickup(x, p, me, t);
  for (const k of T.rocks) if (!k.off && k.x > L && k.x < R) Art.rock(x, k);
  for (const p of w.peels) Art.peel(x, p.x, p.y);
  for (const r of [...w.racers].reverse()) if (r.x > L - 60 && r.x < R + 60) racer(x, r, t);
  for (const p of w.shots) { Art.oval(x, p.x, p.y, 9, 6, 0, '#8fd14a', 2.6); Art.oval(x, p.x - 14, p.y + 2, 4, 3, 0, '#8fd14a', 2); }
  for (const q of T.water) if (seen(q.x0, q.x1)) { x.save(); const wl = Math.max(q.x0, Math.floor(L / 14) * 14); x.beginPath(); x.moveTo(wl, q.y); for (let a = wl; a <= Math.min(q.x1, Math.ceil(R / 14) * 14); a += 14) x.lineTo(a, Math.min(q.y + Math.sin(a * .035 + t * 3) * 3, C.surfY(G, a))); const wr = Math.min(q.x1, Math.ceil(R / 14) * 14); for (let a = wr; a >= wl; a -= 14) x.lineTo(a, Math.max(q.y, C.surfY(G, a))); x.closePath(); x.fillStyle = '#3f9fd06a'; x.fill(); x.restore(); x.strokeStyle = '#e8f8ff'; x.lineWidth = 4; x.beginPath(); let on = 0; for (let a = wl; a <= Math.min(q.x1, Math.ceil(R / 14) * 14); a += 14) { if (C.surfY(G, a) < q.y) { on = 0; continue; } const y = q.y + Math.sin(a * .035 + t * 3) * 3; on ? x.lineTo(a, y) : x.moveTo(a, y); on = 1; } x.stroke(); }
  for (const b of bits) { x.globalAlpha = clamp(b.t * 3, 0, 1); x.fillStyle = b.col; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  x.textAlign = 'center'; x.lineJoin = 'round'; for (const q of texts) { x.globalAlpha = clamp(q.t * 3, 0, 1); x.font = '400 25px "Lilita One",sans-serif'; x.lineWidth = 7; x.strokeStyle = INK; x.strokeText(q.s, q.x, q.y); x.fillStyle = q.col; x.fillText(q.s, q.x, q.y); } x.globalAlpha = 1; x.restore();
  map(x, W, H);
}
// A floating part. The arrow says whether it would make you faster on the terrain it was placed for.
function pickup(x, p, me, t) {
  const same = me.b[p.slot] === p.id, gone = same || p.gate && me.gate === p.gate, y = p.y + Math.sin(t * 2.4 + p.x + p.y) * 4, d = same ? 0 : C.rate(C.withPart(me.b, p), p.land) - C.rate(me.b, p.land); x.globalAlpha = gone ? .3 : 1;
  Art.oval(x, p.x, y, 34, 34, 0, '#ffffffd9', 3.5); x.save(); x.translate(p.x - 27, y - 27); Art.part(x, p.slot, p.id, me.b.body, 54, 54); x.restore();
  if (Math.abs(d) > 6) { const s = d > 0 ? -1 : 1, a = p.x + 27, b = y - 25; Art.oval(x, a, b, 12, 12, 0, d > 0 ? '#58b04c' : '#f0452f', 2.6); Art.poly(x, [[a - 6, b - s * 3], [a + 6, b - s * 3], [a, b + s * 6]], '#fff', 0); }
  x.font = '900 14px Nunito,sans-serif'; x.textAlign = 'left'; x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = INK; const n = `${cap(p.id)} ${{ head: 'head', body: 'body', front: 'front', hind: 'hind' }[p.slot]}`; x.strokeText(n, p.x + 42, y + 5); x.fillStyle = '#fff'; x.fillText(n, p.x + 42, y + 5); x.globalAlpha = 1;
}
function racer(x, r, t) {
  const me = r === w.racers[0], top = r.y - r.s.r - 62;
  if (r.boost > 0 || r.charge > 0) { x.strokeStyle = r.charge > 0 ? '#fff' : '#ffd93b'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { const y = r.y - r.s.r + i * r.s.r * .8, q = r.x - r.s.hx - 34 - (t * 400 + i * 31) % 40; x.beginPath(); x.moveTo(q, y); x.lineTo(q - 26, y); x.stroke(); } }
  if (r.tongue) { const o = r.tongue.o, a = [r.x + r.s.hx + 26, r.y - r.s.r - 8]; Art.tube(x, [a, o ? [o.x, o.y] : [a[0] + 90, a[1]]], 6, '#f2607a'); }
  const pop = r.morph > 0 && !calm ? 1 + Math.sin(r.morph / .45 * Math.PI) * .22 : 1; x.save(); x.translate(r.x, r.y); x.scale(pop, pop); x.translate(-r.x, -r.y);
  Art.creature(x, r.b, { s: r.s, x: r.x, y: r.y, a: r.a, vx: r.vx, vy: r.vy, gait: r.gait, t, feet: r.foot, flap: r.flap, wet: r.wet, slide: r.sliding, open: r.use > 0, stun: r.stun > 0 || r.slip > 0, charge: r.charge > 0 }); x.restore();
  if (r.b.head === 'eagle' && r.use > 0) { x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.arc(r.x, r.y, 290 * (1 - r.use / .35), 0, TAU); x.stroke(); }
  if (r.poison > 0) for (let i = 0; i < 3; i++) Art.oval(x, r.x - 20 + i * 20, r.y - r.s.r - 14 - (t * 50 + i * 17) % 34, 5, 5, 0, '#8fd14a', 2);
  if (r.stun > 0) for (let i = 0; i < 3; i++) Art.poly(x, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(j => { const a = j * Math.PI / 5, q = j % 2 ? 3.5 : 8, X = r.x + r.s.hx + Math.cos(t * 6 + i * 2.1) * 26; return [X + Math.sin(a) * q, r.y - r.s.r - 50 + Math.sin(t * 6 + i * 2.1) * 6 - Math.cos(a) * q]; }), '#ffd93b', 2);
  if (me) { const y = top - 14 + Math.sin(t * 5) * 3; Art.poly(x, [[r.x - 10, y - 10], [r.x + 10, y - 10], [r.x, y + 4]], '#ffd93b', 3); }
  else { x.font = '900 15px Nunito,sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = INK; x.strokeText(r.name, r.x, top); x.fillStyle = RIVAL[r.i]; x.fillText(r.name, r.x, top); }
}
function map(x, W, H) { // how far everyone has come, over the terrain still ahead
  const T = w.track, a = 24, b = W - 24, y = touch ? 162 : H - 26, at = q => a + (b - a) * clamp(q / T.finish, 0, 1); x.fillStyle = INK; x.fillRect(a - 3, y - 8, b - a + 6, 16); x.fillStyle = GROUND.grass[0]; x.fillRect(a, y - 5, b - a, 10);
  for (const z of T.zones) { x.fillStyle = GROUND[C.CHUNKS[z.c].land][0]; x.fillRect(at(z.x0), y - 5, at(z.x1) - at(z.x0), 10); }
  for (const r of [...w.racers].reverse()) { x.beginPath(); x.arc(at(r.x), y, r.i ? 8 : 11, 0, TAU); x.fillStyle = RIVAL[r.i]; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); }
}

/* ---------- wiring ---------- */
const mute = () => { $('#mute').textContent = S.mute ? 'Sound off' : 'Sound on'; };
function boot(d) {
  if (okBuild(d?.build)) S = { ...S, ...d }; buildRows(); garage(); requestAnimationFrame(pet); document.fonts?.ready.then(() => $('#run').hidden && garage());
  $('#tracks').addEventListener('click', e => { const q = e.target.closest('button'); if (q) { S.track = q.dataset.t; save(); garage(); } });
  $('#race').onclick = start; $('#quit').onclick = stop; $('#mute').onclick = e => { S.mute = !S.mute; save(); mute(); e.target.blur(); };
  addEventListener('keydown', e => { if ($('#run').hidden || !$('#done').hidden) return; if (e.code === 'Escape') return stop(); const k = keys[e.code]; if (k && !(e.target.closest?.('button') && e.code === 'Enter')) { e.preventDefault(); held[k] = 1; } });
  addEventListener('keyup', e => { const k = keys[e.code]; if (k) { if (!$('#run').hidden && $('#done').hidden) e.preventDefault(); held[k] = 0; } });
  addEventListener('blur', () => { for (const k in held) held[k] = 0; });
  $('#pads').querySelectorAll('button').forEach(q => { const k = q.dataset.k; q.addEventListener('pointerdown', e => { e.preventDefault(); q.setPointerCapture(e.pointerId); held[k] = 1; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) q.addEventListener(n, () => { held[k] = 0; }); q.addEventListener('contextmenu', e => e.preventDefault()); });
}
const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(boot) : boot(hot?.data);
return { start, get w() { return w; }, get S() { return S; }, held, set(b, t) { S.build = b; S.track = t; garage(); } };
})();
