// How eight whole animals move, and the ground they move over. No drawing code, so test.js can run it in Node.
// Units: pixels and seconds. y points down. Course heights in the section code point up.
(() => {
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sign = Math.sign, hyp = Math.hypot;
const ANIMALS = ['cheetah', 'snake', 'goat', 'frog', 'eagle', 'elephant', 'monkey', 'penguin'];
const LAND = { grass: 'Grass', sand: 'Sand', mud: 'Mud', rock: 'Rock', ice: 'Ice' };

/* ---------- tuning: [label, value, min, max]. These are the sliders on screen ---------- */
const TUNE = {
  cheetah: { walk: ['Trot speed', 230, 80, 400], top: ['Gallop speed', 620, 300, 900], build: ['Seconds to full gallop', 1.5, .2, 4], jump: ['Jump', 560, 200, 900], leap: ['Extra leap at a gallop', 110, 0, 300], stop: ['Braking grip', 1.1, .2, 3], swim: ['Swim speed', 150, 40, 500] },
  snake: { slither: ['Slither speed', 300, 80, 600], reach: ['Wall it can climb', 130, 30, 300], strike: ['Strike power', 620, 200, 1000], coil: ['Seconds to coil', .5, .1, 1.5], swim: ['Swim speed', 270, 80, 600] },
  goat: { run: ['Run speed', 350, 120, 600], jump: ['Jump', 640, 200, 900], grip: ['Hoof grip on rock', 2.3, .5, 4], kick: ['Wall kick', 560, 200, 900], kicks: ['Kicks before landing', 4, 0, 10], climb: ['Cliff climb speed', 260, 60, 500], steep: ['Steepest rock it can hold (degrees)', 84, 60, 90], swim: ['Swim speed', 140, 40, 500] },
  frog: { hop: ['Small hop height', 330, 150, 600], hopx: ['Small hop distance', 330, 100, 600], leap: ['Full leap height', 860, 400, 1200], leapx: ['Full leap distance', 430, 100, 800], charge: ['Seconds to full leap', .55, .1, 1.5], rest: ['Pause between hops', .09, .02, .6], swim: ['Swim kick', 430, 150, 900] },
  eagle: { walk: ['Walk speed', 120, 40, 300], takeoff: ['Take-off', 430, 200, 800], flap: ['Flap lift', 330, 100, 600], cruise: ['Glide speed', 340, 150, 600], sink: ['Glide sink rate', 70, 10, 300], pull: ['Dive turned into speed', 1, 0, 2], power: ['Flaps before tired', 7, 2, 30], swim: ['Swim speed', 90, 40, 500] },
  elephant: { run: ['Charge speed', 370, 150, 600], build: ['Seconds to full charge', 2.4, .3, 5], brake: ['Braking grip', .35, .1, 2], stomp: ['Stomp reach', 190, 60, 400], climb: ['Uphill strength', .75, .2, 1.5], swim: ['Wading speed', .8, .2, 1] },
  monkey: { run: ['Run speed', 320, 120, 600], jump: ['Jump', 610, 200, 900], arm: ['Arm length', 88, 45, 150], pump: ['Swing push', 900, 200, 2000], fling: ['Fling on release', 1.12, .8, 1.6], climb: ['Climb speed', 190, 60, 400], swim: ['Swim speed', 170, 40, 500] },
  penguin: { waddle: ['Waddle speed', 125, 40, 300], paddle: ['Belly push speed', 300, 100, 600], slip: ['Belly slipperiness', 1, .2, 2], jump: ['Hop', 470, 150, 800], swim: ['Swim speed', 560, 200, 900], porpoise: ['Leap out of water', 430, 100, 900] },
};
const INFO = {
  cheetah: { how: 'Builds up to a gallop on firm ground. Soft ground kills its speed and it needs room to stop.', keys: 'Space: jump, longer at a gallop' },
  snake: { how: 'The whole body follows the ground, over edges and up walls. Fits through low gaps.', keys: 'Hold Space to coil, let go to strike' },
  goat: { how: 'Bounds up almost vertical rock from foothold to foothold, and kicks off sheer walls.', keys: 'Space: jump, or kick off a wall. On a cliff, hold towards it to climb, let go to stand still, ↓: climb down' },
  frog: { how: 'Only hops, and sticks where it lands. Kicks through water in bursts.', keys: 'Hold Space to crouch, let go to leap' },
  eagle: { how: 'Clumsy on foot. In the air it trades height for speed and back.', keys: 'Space: flap. Hold Space: glide and pull up. ↓: dive' },
  elephant: { how: 'Never jumps. Slow to start, hard to stop, and walks along the bottom of water.', keys: 'Space: stomp, breaks boulders. A full charge does too' },
  monkey: { how: 'Swings from hand to hand and climbs walls.', keys: 'Space: jump. Hold Space near a ring to grab, let go to fling' },
  penguin: { how: 'Waddles on its feet, toboggans on its belly, and is quickest under water.', keys: '↓: flop on belly. Space: get up and hop. ↑ ↓: steer in water' },
};
// hx: half the hip distance. r: body radius. len: front and hind leg length. on: speed on each ground. mu: grip.
const BUILD = {
  cheetah: { hx: 34, r: 17, m: 1, len: [27, 28], on: { grass: 1, rock: .8, sand: .72, mud: .4, ice: .7 }, mu: { grass: 1.1, rock: 1, sand: .8, mud: .7, ice: .25 } },
  snake: { hx: 60, r: 8, m: .8, len: [0, 0], on: { grass: 1, rock: .85, sand: 1.2, mud: 1, ice: .6 } },
  goat: { hx: 28, r: 20, m: 1.25, len: [25, 25], on: { grass: 1, rock: 1.05, sand: .65, mud: .55, ice: .6 }, mu: { grass: 1.2, rock: 2.3, sand: .85, mud: .8, ice: .4 } },
  frog: { hx: 13, r: 16, m: .7, len: [7, 7], on: { grass: 1, rock: 1, sand: .8, mud: 1, ice: .9 }, mu: { grass: 3, rock: 3, sand: 2, mud: 3, ice: .12 } },
  eagle: { hx: 7, r: 16, m: .65, len: [19, 19], on: { grass: 1, rock: 1, sand: .8, mud: .55, ice: .7 }, mu: { grass: 1.1, rock: 1.4, sand: .9, mud: .9, ice: .25 } },
  elephant: { hx: 42, r: 34, m: 3, len: [28, 28], on: { grass: 1, rock: .9, sand: .8, mud: .95, ice: .6 }, mu: { grass: 1, rock: 1, sand: .9, mud: 1, ice: .28 } },
  monkey: { hx: 21, r: 17, m: .85, len: [25, 25], on: { grass: 1, rock: 1, sand: .65, mud: .5, ice: .55 }, mu: { grass: 1.1, rock: 1.5, sand: .85, mud: .8, ice: .32 } },
  penguin: { hx: 8, r: 20, m: 1.1, len: [9, 9], on: { grass: 1, rock: .85, sand: .75, mud: .7, ice: 1.2 }, mu: { grass: 1, rock: 1, sand: .8, mud: .8, ice: .5 } },
};
const SLIDE = { grass: .2, rock: .3, sand: .55, mud: .16, ice: .012 }; // belly friction

/* ---------- the course: one section per kind of terrain ---------- */
const SECTIONS = {
  flat: { n: 'Grass', land: 'grass', sky: '#8ed4ea', far: '#6fbf8b', t: 'Top speed, turning and stopping' },
  hills: { n: 'Hills', land: 'grass', sky: '#8ed4ea', far: '#6fbf8b', t: 'Uphill effort, downhill speed, taking off over crests' },
  steps: { n: 'Steps', land: 'rock', sky: '#c9d8e6', far: '#94a9bd', t: 'Ledges of 20, 40 and 60, then a drop' },
  boulders: { n: 'Boulders', land: 'rock', sky: '#c9d8e6', far: '#94a9bd', t: 'Push, jump or smash loose rocks' },
  jungle: { n: 'Jungle', land: 'mud', sky: '#b4cf9b', far: '#7d9f6c', t: 'Rings to swing on, branches to hop, deep mud below' },
  dunes: { n: 'Dunes', land: 'sand', sky: '#f9cf7a', far: '#e2a24d', t: 'Soft ground that swallows speed' },
  lake: { n: 'Lake', land: 'water', sky: '#79c7ea', far: '#4f9fc4', t: 'Swim it, wade it, or hop the logs' },
  ice: { n: 'Ice', land: 'ice', sky: '#c3e6f5', far: '#93c4dd', t: 'A slippery climb, a long slide and a ramp' },
  mountain: { n: 'Mountain', land: 'rock', sky: '#f4b98d', far: '#c98467', t: 'A sheer face to climb, or a muddy cave below' },
  cliff: { n: 'Cliff', land: 'rock', sky: '#f4b98d', far: '#c98467', t: 'Jump the hollow on to an almost vertical face, or take the tunnel below' },
  gap: { n: 'Low gap', land: 'rock', sky: '#f4b98d', far: '#c98467', t: 'Small animals go under, big ones go over' },
  canyon: { n: 'Canyon', land: 'rock', sky: '#f3a27c', far: '#c76a50', t: 'Rising air for wings, pillars for jumpers, a river below' },
};
const HOLD = 52; // height between footholds on a cliff
function makeCourse(ids = Object.keys(SECTIONS)) {
  const G = [], P = [], solids = [], water = [], rocks = [], rings = [], wind = [], holds = [], zones = [], deco = []; let x = 0, y = 0, X = 0, Y = 0;
  const g = (dx, up, s) => { x = X + dx; y = Y - up; G.push({ x, y, s }); };
  const wave = (a, b, n, amp, s, base = 0, end = base) => { const st = Math.ceil((b - a) / 30); for (let i = 0; i <= st; i++) { const k = i / st; g(a + (b - a) * k, base + (end - base) * k + amp * (1 - Math.cos(k * n * 2 * Math.PI)) / 2, s); } };
  const plat = (pts, s, look, o) => P.push({ pts: pts.map(([a, u]) => [X + a, Y - u]), s, look, ...o }), rock = (a, r) => rocks.push({ x: X + a, r });
  const make = {
    flat() { wave(0, 1100, 1, 14, 'grass'); },
    hills() { wave(0, 1700, 3, 135, 'grass'); },
    steps() { g(0, 0, 'rock'); g(260, 0, 'rock'); let u = 0, a = 260; for (const h of [20, 40, 60]) { u += h; g(a + 5, u, 'rock'); a += 240; g(a, u, 'rock'); } g(1230, 120, 'rock'); g(1235, 0, 'rock'); g(1500, 0, 'rock'); },
    boulders() { g(0, 0, 'rock'); g(1200, 0, 'rock'); rock(300, 17); rock(560, 26); rock(820, 36); rock(900, 22); },
    jungle() {
      g(0, 0, 'grass'); g(130, -34, 'mud'); wave(160, 1750, 7, 12, 'mud', -38); g(1880, 0, 'grass'); g(2000, 0, 'grass');
      for (let i = 0; i < 8; i++) rings.push({ x: X + 190 + i * 178, y: Y - 204 - (i % 3) * 14 });
      plat([[330, 62], [500, 66]], 'grass', 'branch'); plat([[690, 70], [880, 64]], 'grass', 'branch'); plat([[1070, 66], [1260, 72]], 'grass', 'branch'); plat([[1440, 66], [1620, 60]], 'grass', 'branch');
    },
    dunes() { wave(0, 1900, 3, 120, 'sand'); },
    lake() {
      wave(0, 180, .5, -30, 'grass'); g(320, -190, 'sand'); g(560, -330, 'sand'); wave(600, 1500, 2, 46, 'sand', -350); g(1860, -130, 'sand'); g(2080, 0, 'grass'); g(2200, 0, 'grass');
      water.push({ x0: X + 180, x1: X + 2020, y: Y + 62 }); [[300, 140], [690, 150], [1090, 150], [1500, 150]].forEach(([a, w]) => plat([[a, -48], [a + w, -48]], 'grass', 'log'));
    },
    ice() { g(0, 0, 'grass'); g(60, 0, 'ice'); wave(100, 960, .5, 120, 'ice'); g(1040, 120, 'ice'); wave(1080, 1900, .5, 0, 'ice', 120, -190); g(2000, -205, 'ice'); g(2060, -196, 'ice'); g(2130, -170, 'ice'); g(2190, -138, 'ice'); g(2198, -205, 'ice'); g(2650, -205, 'ice'); g(2850, -205, 'grass'); },
    mountain() {
      g(0, 0, 'rock'); g(560, 0, 'rock'); wave(600, 2300, 5, 14, 'mud'); g(2560, 0, 'rock');
      const top = [[620, 400], [980, 420], [1300, 395], [1650, 410], [2020, 250], [2300, 130]];
      plat([[230, 95], [360, 95]], 'rock', 'ledge'); plat([[400, 195], [500, 195]], 'rock', 'ledge'); plat([[270, 300], [390, 300]], 'rock', 'ledge');
      P.push({ pts: top.map(([a, u]) => [X + a, Y - u]), s: 'grass', look: 'none', solid: 1 });
      solids.push([...top, [2285, 122], [2000, 195], [1650, 205], [1200, 185], [700, 190], [612, 200]].map(([a, u]) => [X + a, Y - u])); rock(860, 22); rock(1300, 27); rock(1800, 20);
    },
    cliff() { // two faces of 76 and 82 degrees with a shelf between them, and a muddy tunnel underneath
      g(0, 0, 'rock'); g(420, 0, 'rock'); g(610, -200, 'rock'); wave(650, 1750, 3, 14, 'mud', -205); g(2150, 0, 'rock'); g(2300, 0, 'rock');
      const top = [[818, 590], [1060, 600], [1400, 330], [1750, 60]], face = (a, u, b, v) => { for (let q = Math.ceil((Y - v + 14) / HOLD) * HOLD; q < Y - u - 6; q += HOLD) holds.push({ x: X + a + (b - a) * (Y - q - u) / (v - u), y: q }); };
      solids.push([[600, -10], [680, 310], [780, 310], ...top, [1740, 30], [1500, -22], [1100, -14], [640, -24]].map(([a, u]) => [X + a, Y - u])); face(600, -10, 680, 310); face(780, 310, 818, 590);
      P.push({ pts: [[680, 310], [780, 310]].map(([a, u]) => [X + a, Y - u]), s: 'rock', look: 'none', solid: 1 }, { pts: top.map(([a, u]) => [X + a, Y - u]), s: 'grass', look: 'none', solid: 1 }); rock(1000, 24); rock(1450, 28);
    },
    gap() {
      g(0, 0, 'rock'); g(1500, 0, 'rock'); const top = [[440, 128], [1000, 128]];
      solids.push([...top, [1150, 46], [1130, 40], [350, 40], [330, 46]].map(([a, u]) => [X + a, Y - u])); plat([[150, 0], [335, 50], [440, 130], [1000, 130], [1150, 50], [1330, 0]], 'grass', 'ramp', { tall: 1 });
    },
    canyon() {
      g(0, 0, 'rock'); g(300, 0, 'rock'); g(330, -330, 'rock'); g(390, -470, 'rock'); g(520, -510, 'rock'); wave(560, 1500, 2, 26, 'sand', -510); g(1640, -460, 'rock'); g(2300, -70, 'rock'); g(2550, 0, 'rock');
      water.push({ x0: X + 310, x1: X + 1722, y: Y + 410 }); [[480, 120], [810, 120], [1140, 120], [1470, 130]].forEach(([a, w]) => plat([[a, -10], [a + w, -10]], 'rock', 'pillar')); plat([[1760, -40], [2120, -45], [2400, -30]], 'rock', 'arch'); wind.push({ x0: X + 860, x1: X + 1090, y0: Y - 330, y1: Y + 410 });
    },
  };
  g(-1500, 0, 'grass'); X = 0; g(0, 0, 'grass'); g(200, 0, 'grass');
  for (const id of ids) { X = x; Y = y; make[id](); zones.push({ id, x0: X, x1: x }); }
  X = x; Y = y; g(300, 0, 'grass'); g(1900, 0, 'grass');
  const C = { G: G.filter((p, i) => !i || p.x > G[i - 1].x + .5), P, solids, water, rings, wind, holds, zones, end: X + 250, stop: x - 300 };
  for (const p of P) { p.x0 = p.pts[0][0]; p.x1 = p.pts[p.pts.length - 1][0]; p.y0 = Math.min(...p.pts.map(q => q[1])); }
  C.spots = rocks; C.rocks = []; resetRocks(C, -1e9, 1e9); let n = 7; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  for (const z of zones) for (let q = z.x0 + 60; q < z.x1 - 60; q += 90 + rnd() * 170) deco.push({ x: q, y: surfY(C.G, q), c: z.id, v: rnd(), k: rnd() });
  C.deco = deco; return C;
}
function resetRocks(C, a, b) { C.rocks = C.rocks.filter(k => k.x0 < a || k.x0 > b).concat(C.spots.filter(s => s.x >= a && s.x <= b).map(s => ({ x0: s.x, x: s.x, y: surfY(C.G, s.x) - s.r, r: s.r, vx: 0, vy: 0, a: 0 }))); }
function segAt(G, x) { let a = 0, b = G.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (G[m].x <= x) a = m; else b = m; } return a; }
function surfY(G, x) { const i = segAt(G, x), p = G[i], q = G[i + 1]; return p.y + (q.y - p.y) * clamp((x - p.x) / (q.x - p.x), 0, 1); }

/* ---------- touching things ---------- */
const GRAV = 1500, STEP = 1 / 240;
const small = p => p.id === 'snake' || p.id === 'frog' || p.belly;
// Highest thing to stand on below a point. floor is how far above it may already be.
function footing(C, p, x, y, slack = 2) {
  const i = segAt(C.G, x), a = C.G[i], b = C.G[i + 1], gy = surfY(C.G, x); let best = gy > y - slack ? { y: gy, sl: Math.atan2(b.y - a.y, b.x - a.x), s: a.s, plat: null } : null;
  for (const P of C.P) {
    if (x < P.x0 || x > P.x1 || (p.drop > 0 && !P.solid && !P.tall) || (P.tall && small(p) && !(p.over === P))) continue;
    let j = 0; while (j < P.pts.length - 2 && P.pts[j + 1][0] <= x) j++; const [ax, ay] = P.pts[j], [bx, by] = P.pts[j + 1], q = ay + (by - ay) * (x - ax) / (bx - ax);
    if (q > y - slack && (!best || q < best.y)) best = { y: q, sl: Math.atan2(by - ay, bx - ax), s: P.s, plat: P };
  }
  return best;
}
const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [ax + dx * k, ay + dy * k]; };
// Deepest contact of a circle with solid ground or rock: [nx, ny, depth, surface] or null
function touch(C, cx, cy, r) {
  let out = null, bd = 1e9, bp = null, s = 'rock'; const G = C.G;
  for (let i = Math.max(0, segAt(G, cx - r - 30)); i < G.length - 1 && G[i].x < cx + r + 30; i++) { const n = near(cx, cy, G[i].x, G[i].y, G[i + 1].x, G[i + 1].y), d = hyp(n[0] - cx, n[1] - cy); if (d < bd) { bd = d; bp = n; s = G[i].s; } }
  const under = cy > surfY(G, cx); if (bp && (under || bd < r)) { const k = (under ? 1 : -1) / (bd || 1); out = [(bp[0] - cx) * k, (bp[1] - cy) * k, under ? bd + r : r - bd, s]; }
  for (const S of C.solids) {
    if (cx < S[0][0] - 200 || cx > S[0][0] + 1800) continue; let inside = false; bd = 1e9; bp = null;
    for (let i = 0, j = S.length - 1; i < S.length; j = i++) { const [ax, ay] = S[i], [bx, by] = S[j]; if ((ay > cy) !== (by > cy) && cx < (bx - ax) * (cy - ay) / (by - ay) + ax) inside = !inside; const n = near(cx, cy, ax, ay, bx, by), d = hyp(n[0] - cx, n[1] - cy); if (d < bd) { bd = d; bp = n; } }
    if (inside || bd < r) { const k = (inside ? 1 : -1) / (bd || 1), dep = inside ? bd + r : r - bd; if (!out || dep > out[2]) out = [(bp[0] - cx) * k, (bp[1] - cy) * k, dep, 'rock']; }
  }
  return out;
}
const waterAt = (C, x) => C.water.find(q => x > q.x0 && x < q.x1);

/* ---------- animals ---------- */
const defaults = id => Object.fromEntries(Object.entries(TUNE[id]).map(([k, v]) => [k, v[1]]));
function newAnimal(id, x, y, k) {
  const B = BUILD[id], p = { id, B, k: k || defaults(id), x, y, vx: 0, vy: 0, a: 0, w: 0, in: { l: 0, r: 0, u: 0, d: 0 }, was: 0, hold: 0, dir: 1, coy: 0, off: 0, drop: 0, foot: [null, null], wet: 0, gait: 0, mode: '', on: null, wall: null, sprint: 0, charge: 0, wait: 0, stam: 1, flap: 0, kicks: 0, ring: null, grab: 0, belly: false, stomp: 0, climb: 0, still: 0, mark: x, stroke: 0, ev: [], t: 0 };
  if (id === 'snake') snakeAt(p, x, y); return p;
}
const spawnY = (C, id, x) => surfY(C.G, x) - BUILD[id].r - BUILD[id].len[0] - 6;
const say = (p, t, o) => p.ev.push({ t, p, ...o });

// Body on two springy legs. o.want: speed asked for, o.mu: grip, o.acc: push, o.legs: false when lying down
function walk(C, p, dt, o) {
  const { hx, r, m, len } = p.B, ca = Math.cos(p.a), sa = Math.sin(p.a), I = m * (hx * hx + r * r) * .6; let fx = o.fx || 0, fy = m * GRAV * (o.grav ?? 1) + (o.fy || 0), tq = 0, slopes = 0, n = 0; p.foot = [null, null];
  if (o.legs !== false && p.off <= 0) for (let i = 0; i < 2; i++) {
    const ox = (i ? -1 : 1) * hx, x = p.x + ox * ca, y = p.y + ox * sa, rest = r + len[i] * (o.crouch ?? 1), f = footing(C, p, x, y); if (!f || f.y - y > rest + (o.stick || 5)) continue;
    const nx = Math.sin(f.sl), ny = -Math.cos(f.sl), vx = p.vx - p.w * ox * sa, vy = p.vy + p.w * ox * ca, vn = vx * nx + vy * ny; if (f.plat && !f.plat.solid && vn > 70) continue;
    const pen = (rest - (f.y - y)) * -ny, N = clamp(m * (170 * pen - 13 * vn), 0, m * 9000), tx = -ny, ty = nx, vt = vx * tx + vy * ty, mu = o.mu(f.s) * N, steep = -Math.sin(f.sl) * sign(o.want), want = o.want * p.B.on[f.s] * (o.uphill && steep > 0 ? Math.max(.15, 1 - steep * o.uphill) : 1);
    const same = want && vt * want > 0, dr = !want ? o.stop ?? 6 : same && Math.abs(vt) > Math.abs(want) ? 1.6 : same || Math.abs(vt) < 30 ? o.acc : o.stop ?? 6, F = clamp((want - vt) * dr * m * .5 - (want || Math.abs(vt) < 60 ? m * GRAV * ty * .5 : 0), -mu, mu); // the last part holds the body's weight on a slope
    fx += N * nx + F * tx; fy += N * ny + F * ty; tq += ox * ca * N * ny - ox * sa * N * nx + F * ty * ox * .2; slopes += f.sl; n++; p.foot[i] = f;
  }
  if (n) { if (p.coy <= 0 && p.vy > 240) say(p, 'land', { v: p.vy }); p.coy = .1; p.on = (p.foot[0] || p.foot[1]).s; }
  const aim = o.aim ?? (n ? slopes / n : clamp(p.vy * .0005 * sign(p.vx || 1), -.35, .45)); tq += ((aim - p.a) * (n ? 70 : 30) - p.w * 9) * I;
  p.vx += fx / m * dt; p.vy += fy / m * dt; p.w = clamp(p.w + tq / I * dt, -9, 9); p.x += p.vx * dt; p.y += p.vy * dt; p.a = clamp(p.a + p.w * dt, -1.4, 1.4); p.wall = null;
  for (const ox of hx > 12 ? [-hx, 0, hx] : [0]) {
    const cx = p.x + ox * Math.cos(p.a), cy = p.y + ox * Math.sin(p.a), rr = r * .92; let h = touch(C, cx, cy, rr);
    if (!h && p.drop <= 0 && p.vy >= -20) { const f = footing(C, p, cx, cy); if (f?.plat && f.y - cy < rr) h = [Math.sin(f.sl), -Math.cos(f.sl), (rr - f.y + cy) * Math.cos(f.sl), f.s]; }
    if (!h) continue; const [nx, ny, d, s] = h, vn = p.vx * nx + p.vy * ny; p.x += nx * d * .6; p.y += ny * d * .6;
    if (Math.abs(nx) > .8) p.wall = { dir: -sign(nx), s };
    if (vn < 0) { p.vx -= vn * nx; p.vy -= vn * ny; if (ny < -.5) { if (p.coy <= 0 && -vn > 240) say(p, 'land', { v: -vn }); p.coy = .1; p.on = s; const f = o.legs === false ? o.rub[s] : .5, tx = -ny, ty = nx, vt = p.vx * tx + p.vy * ty, dv = clamp(-vt, -f * GRAV * dt, f * GRAV * dt); p.vx += dv * tx; p.vy += dv * ty; p.lie = Math.atan2(nx, -ny); } }
  }
  return n;
}
function swim(C, p, q, dt, o) { // forces for a body in water; k is how much of it is under
  const k = p.wet, B = p.B, s = o.speed, up = p.in.u ? -1 : p.in.d ? 1 : 0, drag = (o.drag || 2.4) * k;
  return { fx: ((p.go * s) - p.vx) * drag * B.m, fy: -B.m * GRAV * (o.float ?? 1.05) * k + (up * s * .8 - p.vy) * drag * B.m };
}
const jump = (p, v) => { p.vy = Math.min(p.vy, 0) * .35 - v; p.off = .13; p.coy = 0; p.rise = 1; say(p, 'jump'); };
// The goat on rock too steep to walk: it bounds from foothold to foothold and stands still when nothing is held
function cliff(C, p, dt, c) {
  const k = p.k, was = p.cling, R = p.B.r + p.B.len[0] + 16, d = p.go || was?.dir; p.cling = null; if (!d || p.off > 0) return false;
  const fits = h => { const t = h && Math.atan2(Math.abs(h[0]), -h[1]) * 180 / Math.PI; return h && h[3] === 'rock' && h[0] * d < 0 && t > 60 && t <= k.steep; };
  let h = touch(C, p.x, p.y, R), r = R; if (!fits(h) && !was) { r = p.B.r + 8; h = touch(C, p.x + d * p.B.hx, p.y - 8, r); if (fits(h)) h = [h[0], h[1], R - (r - h[2]) - p.B.hx * Math.abs(h[0]), h[3]]; }
  if (!fits(h)) { if (was && h && h[1] < -.4 && p.vy < 0) { p.vy = -330; p.vx = d * 170; p.off = .1; p.a *= .6; } return false; } // over the top
  const [nx, ny] = h, dist = R - h[2], tx = -ny * d, ty = -Math.abs(nx); p.kicks = Math.round(k.kicks); p.on = 'rock'; p.foot = [null, null];
  if (c.press) { p.vy = -k.kick; p.vx = -d * 150; p.kick = .3; p.off = .13; p.coy = 0; p.rise = 0; p.mode = 'Wall kick'; say(p, 'kick', { dir: d }); return false; }
  const go = p.in.d ? -1.2 : p.go === d ? 1 : 0, f = p.y / HOLD - Math.floor(p.y / HOLD), v = go * k.climb * (.45 + 1.1 * Math.sin(f * Math.PI) ** 2), out = (p.B.r + p.B.len[0] * .6 + (go ? 5 * Math.sin(f * Math.PI) ** 2 : 0) - dist) * 12, e = Math.min(1, dt * 16);
  if (!was && p.vy > 200) say(p, 'land', { v: p.vy }); p.vx += (tx * v + nx * out - p.vx) * e; p.vy += (ty * v + ny * out - p.vy) * e; p.x += p.vx * dt; p.y += p.vy * dt;
  p.w = 0; p.a += (-d * Math.atan2(Math.abs(nx), -ny) * .8 - p.a) * Math.min(1, dt * 11); p.coy = .1; p.wall = null; p.dir = d; p.cling = { dir: d, nx, ny, dist, top: Math.min(...C.holds.filter(q => Math.abs(q.x - p.x) < 90).map(q => q.y)) }; p.mode = go > 0 ? 'Bounding up the cliff' : go ? 'Climbing down' : 'Standing on the cliff'; return true;
}
const MOVES = {
  cheetah(C, p, dt, c) {
    const k = p.k, firm = p.on === 'grass' || p.on === 'rock' || p.on === 'ice' ? 1 : 0, along = p.vx * p.go > 90;
    if (c.ground) p.sprint = clamp(p.sprint + (p.go && along && firm ? dt / k.build : -dt * 1.8), 0, 1); const turning = c.ground && Math.abs(p.vx) > 170 && p.vx * p.go <= 0;
    p.mode = c.swim ? 'Paddling' : !c.ground ? 'Leaping' : turning ? 'Skidding' : p.sprint > .45 ? 'Galloping' : Math.abs(p.vx) > 20 ? 'Trotting' : 'Standing';
    if (turning && Math.random() < .1) say(p, 'dust'); if (c.press && c.canJump) { jump(p, k.jump); p.vx += p.dir * k.leap * p.sprint; }
    const w = c.swim ? swim(C, p, c.water, dt, { speed: k.swim }) : { fx: c.ground ? 0 : c.air(k.walk + (k.top - k.walk) * p.sprint, 420) };
    walk(C, p, dt, { ...w, want: p.go * (k.walk + (k.top - k.walk) * p.sprint), acc: 7, stop: 5 * k.stop, mu: s => p.B.mu[s] * (turning || !p.go ? k.stop : 1) });
  },
  goat(C, p, dt, c) {
    const k = p.k; if (!c.swim && cliff(C, p, dt, c)) return; if (c.ground) p.kicks = Math.round(k.kicks); const wall = p.wall || (p.wallT > 0 ? p.lastWall : null); if (p.wall) { p.lastWall = p.wall; p.wallT = .14; } p.wallT -= dt;
    p.mode = c.swim ? 'Paddling' : !c.ground ? (p.kick > 0 ? 'Wall kick' : 'Jumping') : Math.abs(p.foot[0]?.sl || 0) > .6 ? 'Climbing' : Math.abs(p.vx) > 20 ? 'Running' : 'Standing'; p.kick -= dt;
    if (c.press) { if (c.canJump) jump(p, k.jump); else if (wall && p.kicks > 0 && !c.swim) { p.kicks--; p.vy = -k.kick; p.vx = -wall.dir * 150; p.kick = .3; p.wallT = 0; p.rise = 0; say(p, 'kick', { dir: wall.dir }); } }
    const w = c.swim ? swim(C, p, c.water, dt, { speed: k.swim }) : { fx: c.ground ? 0 : c.air(k.run, 700) };
    walk(C, p, dt, { ...w, want: p.go * k.run, acc: 8, stop: 9, mu: s => s === 'rock' ? k.grip : p.B.mu[s] });
  },
  frog(C, p, dt, c) {
    const k = p.k, soft = p.on === 'sand' ? .8 : 1; let crouch = 1; p.wait = c.ground ? p.wait + dt : 0; let hop = 0, c0 = 0;
    if (c.swim) {
      p.charge = 0; p.stroke -= dt; p.mode = p.stroke > .3 ? 'Kicking' : 'Drifting'; const dx = p.go, dy = p.in.u ? -1 : p.in.d ? 1 : 0; if ((dx || dy) && p.stroke <= 0) { const d = hyp(dx, dy) || 1; p.vx += dx / d * k.swim; p.vy += dy / d * k.swim * .8; p.stroke = .55; say(p, 'stroke'); }
      if (c.press && p.wet < .95) { p.vy = -Math.max(420, k.leap * .62); p.off = .13; say(p, 'jump'); }
      return void walk(C, p, dt, { fx: -p.vx * 1.7 * p.wet * p.B.m, fy: (-GRAV * 1.03 - p.vy * 1.7) * p.wet * p.B.m, want: 0, acc: 5, mu: () => .3, aim: clamp(p.vy * p.dir * .0015, -.5, .5) });
    }
    if (c.ground) {
      if (p.in.u) { p.charge = Math.min(1, p.charge + dt / k.charge); crouch = 1 - p.charge * .9; } else if (p.charge > 0) { hop = 1; c0 = Math.max(.12, p.charge); }
      else if (p.go && p.wait > k.rest) { hop = 1; c0 = 0; }
      if (hop) { const vx = (k.hopx + (k.leapx - k.hopx) * c0) * p.go * soft, up = Math.max(0, -Math.tan(p.foot[0]?.sl || 0) * p.go); p.vx = p.vx * .15 + vx; jump(p, (k.hop + (k.leap - k.hop) * c0) * soft + up * Math.abs(vx) * .7); p.rise = 0; p.charge = 0; p.big = c0; }
    } else if (!p.in.u) p.charge = 0;
    p.mode = !c.ground ? (p.big > .3 ? 'Leaping' : 'Hopping') : p.charge > 0 ? 'Crouching' : 'Sitting';
    walk(C, p, dt, { fx: c.ground ? 0 : c.air(k.hopx, 260), want: 0, acc: 9, stop: 16, crouch, stick: 9, mu: s => p.B.mu[s] });
  },
  eagle(C, p, dt, c) {
    const k = p.k, m = p.B.m; if (c.ground) { p.stam = Math.min(1, p.stam + dt * .6); p.mode = Math.abs(p.vx) > 20 ? 'Walking' : 'Standing'; }
    if (c.press && (c.canJump || c.swim)) { p.vy = -k.takeoff; p.vx += p.go * 90; p.off = .15; p.coy = 0; p.flap = .3; say(p, 'flap'); return void walk(C, p, dt, { want: 0, acc: 5, mu: () => 1 }); }
    if (c.swim) { p.mode = 'Floating'; return void walk(C, p, dt, { ...swim(C, p, c.water, dt, { speed: k.swim, float: 1.25 }), want: p.go * k.walk, acc: 6, mu: s => p.B.mu[s] }); }
    let fx = 0, fy = 0; if (!c.ground) {
      const dive = p.in.d, v = Math.abs(p.vx), way = sign(p.vx) || p.dir;
      if (c.press && p.stam > 0) { p.stam -= 1 / k.power; p.vy = Math.min(p.vy, 40) - k.flap; p.vy = Math.max(p.vy, -520); p.vx += p.go * 45; p.flap = .3; say(p, 'flap'); }
      if (dive) { fy += m * 500; fx += p.go * m * 160; p.mode = 'Diving'; }
      else { // open wings: falling is turned into forward speed, extra speed is turned back into height
        const sink = p.in.u ? k.sink : k.sink * 3.2, over = p.vy - sink; p.mode = p.flap > 0 ? 'Flapping' : p.in.u && p.vy < -30 && v > k.cruise ? 'Swooping up' : 'Gliding';
        if (over > 0) { const a = Math.min(over * 7, 3400); fy -= m * a; fx += way * m * Math.min(a, over * 2.2) * .55 * k.pull; }
        if (p.in.u && v > k.cruise * 1.02) { const e = v - k.cruise; fy -= m * Math.min(2400, e * 6 + 350); fx -= way * m * e * 1.1; }
        if (p.go) fx += clamp((p.go * k.cruise - p.vx) * 2, p.go > 0 && p.vx > k.cruise ? 0 : -900, p.go < 0 && p.vx < -k.cruise ? 0 : 900) * m; fx -= p.vx * .12 * m; if (p.vy > 0) p.stam = Math.min(1, p.stam + dt * .06);
        const wd = C.wind.find(q => p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1); if (wd) { fy -= m * clamp((p.vy + 330) * 8, 0, 3000); p.mode = 'Riding the wind'; p.stam = Math.min(1, p.stam + dt); }
      }
    }
    walk(C, p, dt, { fx, fy, want: p.go * k.walk, acc: 9, mu: s => p.B.mu[s], aim: c.ground ? undefined : clamp(Math.atan2(p.vy, Math.max(120, Math.abs(p.vx))) * .8, -.7, 1.1) * (sign(p.vx) || 1) });
  },
  elephant(C, p, dt, c) {
    const k = p.k, moving = p.vx * p.go > 40; if (c.ground || c.swim) p.sprint = clamp(p.sprint + (p.go && moving ? dt / k.build : -dt), 0, 1);
    if (c.press && c.ground && p.stomp <= 0) { p.stomp = .6; p.slam = 1; } if (p.stomp > 0) { p.stomp -= dt; if (p.stomp < .22 && p.slam) { p.slam = 0; say(p, 'stomp'); for (const q of C.rocks) { const d = Math.abs(q.x - p.x - p.dir * 40); if (d < k.stomp && Math.abs(q.y - p.y) < 90) { q.off = 1; say(p, 'smash', { k: q }); } } } }
    // Too heavy to jump, but it can heave itself up a ledge about as high as its chest
    const lip = p.wall && p.go === p.wall.dir ? surfY(C.G, p.x + p.go * (p.B.hx + p.B.r + 12)) : 0; if (lip && p.y + p.B.r + p.B.len[0] - lip < 80 && lip < p.y + 40) p.heave = .25;
    if (p.heave > 0) { p.heave -= dt; p.vy += (-150 - p.vy) * Math.min(1, dt * 12); p.vx += (p.go * 90 - p.vx) * Math.min(1, dt * 8); p.mode = 'Heaving up'; return void walk(C, p, dt, { grav: 0, want: p.go * 90, acc: 3, mu: () => 1, aim: -.35 * p.dir }); }
    const deep = c.swim, top = k.run * (.45 + .55 * p.sprint) * (deep ? k.swim : 1); p.mode = p.stomp > 0 ? 'Stomping' : deep ? 'Wading' : !c.ground ? 'Falling' : p.vx * p.go < -60 ? 'Braking' : p.sprint > .75 ? 'Charging' : Math.abs(p.vx) > 15 ? 'Walking' : 'Standing';
    const f = p.wet ? { fy: -p.B.m * (GRAV * .5 + p.vy * 2) * p.wet, fx: -p.vx * .25 * p.wet * p.B.m } : {}; if (!c.ground && !deep) f.fx = c.air(120, 120);
    walk(C, p, dt, { ...f, want: p.stomp > 0 ? 0 : p.go * top, acc: 2.6, stop: 4 * k.brake, uphill: 1 / k.climb * .9, mu: s => p.B.mu[s], aim: p.stomp > .22 ? -.42 * p.dir : undefined });
  },
  monkey(C, p, dt, c) {
    const k = p.k; if (p.grab > 0) p.grab -= dt;
    if (p.ring) {
      const q = p.ring; p.mode = 'Swinging'; if (!p.in.u) { p.last = q; p.ring = null; p.grab = .28; p.vx *= k.fling; p.vy = p.vy * k.fling - 170; p.off = .05; say(p, 'jump'); }
      else {
        const dx = p.x - q.x, dy = p.y - q.y, d = hyp(dx, dy) || 1, tx = dy / d, ty = -dx / d; let vt = p.vx * tx + p.vy * ty; const ag = GRAV * ty;
        vt += (ag + (p.go && dy > -10 ? p.go * k.pump : 0)) * dt; vt -= vt * (p.go ? .5 : 1.6) * dt; vt = clamp(vt, -720, 720); const L = d + (k.arm - d) * Math.min(1, dt * 12); p.vx = vt * tx; p.vy = vt * ty; p.x = q.x + dx / d * L + p.vx * dt; p.y = q.y + dy / d * L + p.vy * dt; p.a += (clamp(Math.atan2(-dx, dy) * .6, -1.2, 1.2) - p.a) * Math.min(1, dt * 10); p.w = 0; p.foot = [null, null]; p.coy = 0; return;
      }
    }
    if (p.in.u && !c.ground && p.grab <= 0) { let b = null, bd = k.arm + 24; for (const q of C.rings) { const d = hyp(q.x - p.x, q.y - p.y); if (d < bd && !(q === p.last && p.t - p.lastT < .7)) { b = q; bd = d; } } if (b) { p.ring = b; p.last = b; p.lastT = p.t; say(p, 'grab'); return; } }
    if (!p.ring && p.last) p.lastT ??= p.t;
    const wall = p.wall || (p.wallT > 0 ? p.lastWall : null); if (p.wall) { p.lastWall = p.wall; p.wallT = .16; } p.wallT -= dt; const cling = wall && wall.s !== 'ice' && p.go === wall.dir && !c.swim && (!c.ground || p.climb > 0 || p.stuck > .12);
    p.stuck = p.wall && c.ground && p.go === p.wall.dir ? (p.stuck || 0) + dt : 0;
    if (cling) { p.climb = .12; p.vy += (-k.climb - p.vy) * Math.min(1, dt * 14); p.vx = wall.dir * 90; p.coy = 0; p.off = .02; p.mode = 'Climbing'; if (c.press) { p.vy = -k.jump * .85; p.vx = -wall.dir * 260; p.climb = 0; p.wallT = 0; p.off = .2; say(p, 'jump'); } return void walk(C, p, dt, { grav: 0, legs: false, rub: { grass: 0, rock: 0, sand: 0, mud: 0, ice: 0 }, want: 0, acc: 1, mu: () => 0, aim: -1.25 * wall.dir }); }
    if (p.climb > 0) p.climb -= dt; if (c.press && c.canJump) jump(p, k.jump); p.mode = c.swim ? 'Paddling' : !c.ground ? 'Jumping' : Math.abs(p.vx) > 20 ? 'Running' : 'Standing';
    const w = c.swim ? swim(C, p, c.water, dt, { speed: k.swim }) : { fx: c.ground ? 0 : c.air(k.run, 900) }; walk(C, p, dt, { ...w, want: p.go * k.run, acc: 9, mu: s => p.B.mu[s] });
  },
  penguin(C, p, dt, c) {
    const k = p.k, sp = hyp(p.vx, p.vy), sl = p.foot[0]?.sl || 0;
    if (c.swim) {
      p.belly = true; p.mode = p.go || p.in.u || p.in.d ? 'Swimming' : 'Floating'; if (p.in.u && p.wet < .8 && c.pressOr(.05) && p.off <= 0) { p.vy = Math.min(p.vy, 0) * .6 - k.porpoise; p.off = .3; say(p, 'jump'); }
      const q = swim(C, p, c.water, dt, { speed: k.swim, drag: 2, float: 1.02 }); return void walk(C, p, dt, { ...q, legs: false, rub: SLIDE, want: 0, acc: 1, mu: () => 0, aim: sp > 60 ? clamp(Math.atan2(p.vy, Math.abs(p.vx) + 40), -1, 1) * p.dir : 0 });
    }
    const down = c.ground && sl * sign(p.vx || p.go) > .16 && Math.abs(p.vx) > 90;
    if (!p.belly && (p.in.d && !p.foot[0]?.plat || c.ground && p.go && p.on === 'ice' || down)) { p.belly = true; p.vx += p.go * 60; say(p, 'flop'); }
    if (p.belly) {
      p.bt = (p.bt || 0) + dt; const slow = c.ground && Math.abs(p.vx) < 45 && !p.in.d && p.on !== 'ice' && p.bt > .4; if (c.press && c.ground) { p.belly = false; p.bt = 0; p.y -= 10; jump(p, k.jump); } else if (slow) { p.belly = false; p.bt = 0; p.y -= 8; }
      const push = p.on === 'ice' ? 1 : p.on === 'mud' ? .75 : p.on === 'sand' ? .35 : .5; p.mode = !c.ground ? 'Flying off' : p.go && Math.abs(p.vx) < k.paddle ? 'Paddling on belly' : 'Belly slide'; const fr = 1 / k.slip;
      let fx = 0; if (c.ground && p.go && p.vx * p.go < k.paddle * push) fx = p.go * p.B.m * 520; else if (!c.ground) fx = c.air(200, 200);
      return void walk(C, p, dt, { fx, legs: false, rub: { grass: SLIDE.grass * fr, rock: SLIDE.rock * fr, sand: SLIDE.sand * fr, mud: SLIDE.mud * fr, ice: SLIDE.ice * fr }, want: 0, acc: 1, mu: () => 0, aim: c.ground ? p.lie || 0 : undefined });
    }
    p.bt = 0; if (c.press && c.canJump) jump(p, k.jump); p.mode = !c.ground ? 'Hopping' : Math.abs(p.vx) > 15 ? 'Waddling' : 'Standing';
    walk(C, p, dt, { fx: c.ground ? 0 : c.air(k.waddle * 1.3, 400), want: p.go * k.waddle, acc: 9, mu: s => p.B.mu[s], aim: 0 });
  },
};

/* ---------- the snake: a chain of joints that all push along the body ---------- */
const JOINTS = 15, GAPX = 10;
function snakeAt(p, x, y, dir = 1) { p.n = Array.from({ length: JOINTS }, (_, i) => ({ x: x - dir * i * GAPX, y, px: x - dir * i * GAPX, py: y, c: null })); p.gap = GAPX; }
function snake(C, p, dt, c) {
  const k = p.k, N = p.n, r = p.B.r; let ground = 0, wall = 0, wet = 0;
  if (p.go && p.go !== (p.face || 1)) { N.reverse(); } if (p.go) p.face = p.go; const face = p.face || 1;
  for (const q of N) { if (q.c) (Math.abs(q.c[0]) > .75 ? wall++ : ground++); } const climb = wall * GAPX < k.reach, any = ground + wall > 1;
  if (p.in.u && any && !p.wet) p.charge = Math.min(1, p.charge + dt / k.coil); let strike = 0; if (!p.in.u && p.charge > 0) { if (any) strike = Math.max(.25, p.charge); p.charge = 0; }
  p.gap += ((p.charge > 0 ? GAPX * (1 - .5 * p.charge) : GAPX) - p.gap) * Math.min(1, dt * (p.charge > 0 ? 10 : 22));
  if (strike) { say(p, 'jump'); p.air = .5; p.hit = strike; } p.air = Math.max(0, (p.air || 0) - dt);
  N.forEach((q, i) => {
    let vx = clamp((q.x - q.px) / dt, -1300, 1300), vy = clamp((q.y - q.py) / dt, -1300, 1300); q.px = q.x; q.py = q.y; const h = N[Math.max(0, i - 1)], w = waterAt(C, q.x), under = w ? clamp((q.y + r - w.y) / (2 * r), 0, 1) : 0; wet += under;
    let dx = h.x - q.x, dy = h.y - q.y, d = hyp(dx, dy); if (i === 0) { dx = face; dy = 0; if (q.c) { dx = -q.c[1] * face; dy = q.c[0] * face; } else if (p.nose > 0) { dx = face * .8; dy = -.6; } d = 1; } dx /= d || 1; dy /= d || 1;
    let gy = GRAV; if (under) { gy -= GRAV * 1.02 * under; const s = k.swim, up = p.in.u ? -1 : p.in.d ? 1 : 0; if (i < 4) { vx += (p.go * s - vx) * 5 * dt * under; vy += ((up || (q.y - r > w.y + 14 && !p.in.d ? -.35 : 0)) * s * .8 - vy) * 5 * dt * under; } else { vx -= vx * 1.2 * dt * under; vy -= vy * 2.4 * dt * under; } vy += Math.sin(p.gait * .06 - i * .75) * 260 * dt * (p.go ? 1 : 0) * under; }
    if (q.c) {
      const [nx, ny, , s] = q.c, steep = Math.abs(nx) > .75, f = p.B.on[s], tx = -ny, ty = nx; if (steep && climb && p.go && s !== 'ice') { gy *= .08; vx -= nx * 500 * dt; vy -= ny * 500 * dt; }
      const vt = vx * tx + vy * ty, hold = s === 'ice' ? .4 : steep && !climb ? 0 : 1; if (p.go && !p.charge && (climb || !steep)) { const t = k.slither * f, now = vx * dx + vy * dy, a = clamp((t - now) * 14, -2600, s === 'ice' ? 700 : 2600); vx += dx * a * dt; vy += dy * a * dt; } else { const dv = clamp(-vt * 12, -2200 * hold, 2200 * hold) * dt; vx += dv * tx; vy += dv * ty; if (hold === 1 && !steep) gy *= 1 - Math.min(.9, Math.abs(ty) * 1.1); }
    } else if (i === 0 && p.nose > 0) { gy *= .15; vx += face * 2200 * dt; }
    if (p.air > .4 && i < 9) { const e = 1 - i * .05; vx = (p.go || p.face || 1) * k.strike * .8 * p.hit * e; vy = -k.strike * .95 * p.hit * e; gy = 0; }
    q.x += vx * dt; q.y += (vy + gy * dt) * dt; if (i === 0) { p.vx = vx; p.vy = vy; }
  });
  for (let it = 0; it < 7; it++) {
    for (let i = 1; i < N.length; i++) { const a = N[i - 1], b = N[i], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, e = (d - p.gap) / d * .5; a.x += dx * e; a.y += dy * e; b.x -= dx * e; b.y -= dy * e; }
    for (const [s, lim] of [[2, 1.6], [4, 2.7], [7, 3.6]]) for (let i = s; i < N.length; i++) { const a = N[i - s], b = N[i], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, min = p.gap * lim; if (d < min) { const e = (d - min) / d * .25; a.x += dx * e; a.y += dy * e; b.x -= dx * e; b.y -= dy * e; } }
    if (it % 2) continue; for (const q of N) { let h = touch(C, q.x, q.y, r); if (!h && p.drop <= 0 && q.y >= q.py - .3) { const f = footing(C, p, q.x, q.py, -r * .4 + 1); if (f?.plat && f.y - q.y < r) h = [Math.sin(f.sl), -Math.cos(f.sl), (r - f.y + q.y) * Math.cos(f.sl), f.s]; } if (h) { q.x += h[0] * h[2]; q.y += h[1] * h[2]; q.h = h; } else if (!it) q.h = null; }
  }
  const was = N[0].c; for (const q of N) { q.c = q.h || touch(C, q.x, q.y, r + 1.5); } if (was && Math.abs(was[0]) > .5 && !N[0].c && climb) p.nose = .22; p.nose = Math.max(0, (p.nose || 0) - dt); if (N[0].c && Math.abs(N[0].c[0]) < .5) p.nose = 0;
  const H = N[3]; p.x = H.x; p.y = H.y; p.wet = wet / N.length; p.coy = any ? .1 : p.coy; const ct = N.find(q => q.c); if (ct) p.on = ct.c[3]; p.a = Math.atan2(N[0].y - N[3].y, (N[0].x - N[3].x) * face) * face;
  p.mode = p.wet > .4 ? 'Swimming' : p.charge > 0 ? 'Coiling' : p.air > .1 ? 'Striking' : wall > 2 ? 'Climbing' : !any ? 'Falling' : Math.abs(p.vx) > 20 ? (p.on === 'sand' ? 'Sidewinding' : 'Slithering') : 'Resting';
}

/* ---------- one tick ---------- */
function stepAnimal(C, p, dt) {
  const n = p.in; p.t += dt; p.go = n.r - n.l; if (p.go) p.dir = p.go; const press = n.u && !p.was; p.was = n.u; p.hold = n.u ? p.hold + dt : 0; for (const k of ['coy', 'off', 'drop', 'flap']) if (p[k] > 0) p[k] -= dt;
  const q = waterAt(C, p.x), r = p.B.r; if (p.id !== 'snake') p.wet = q ? clamp((p.y + r - q.y) / (2 * r), 0, 1) : 0; if (p.wet > 0 && !p.wasWet) say(p, 'splash', { y: q?.y ?? p.y }); p.wasWet = p.wet > 0;
  const ground = p.coy > 0, plat = p.foot[0]?.plat || p.foot[1]?.plat || (p.id === 'snake' && n.d && !p.wet), deep = p.wet > .35;
  if (n.d && plat && !plat.solid && !plat.tall) p.drop = .22;
  const c = { ground, press, water: q, swim: deep, canJump: ground && p.off <= 0, pressOr: t => press || p.hold > t, air: (top, A) => p.go && p.vx * p.go < top ? p.go * A * p.B.m : Math.abs(p.vx) > top ? -sign(p.vx) * (Math.abs(p.vx) - top) * .6 * p.B.m : 0 };
  if (deep && !['frog', 'penguin', 'eagle', 'snake', 'elephant'].includes(p.id) && n.u && p.y - r * .3 < q.y + r && press) { p.vy = -440; p.off = .13; p.rise = 0; say(p, 'jump'); }
  if (p.id === 'snake') snake(C, p, dt, c); else MOVES[p.id](C, p, dt, c);
  if (p.rise && p.vy > -120) p.rise = 0; if (p.rise && !n.u && p.id !== 'frog') { p.vy *= .6; p.rise = 0; }
  p.gait += p.vx * dt; p.x = clamp(p.x, -900, C.stop);
  if (!isFinite(p.x + p.y)) throw Error('Lost the ' + p.id);
}
function step(W, dt = STEP) {
  const C = W.course; W.t += dt; for (const p of W.all) stepAnimal(C, p, dt);
  for (const k of C.rocks) {
    k.vy += GRAV * dt; const w = waterAt(C, k.x); if (w && k.y > w.y) { k.vx -= k.vx * 2 * dt; k.vy -= k.vy * 2 * dt; } k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.vx / k.r * dt; const h = touch(C, k.x, k.y, k.r);
    if (h) { const vn = k.vx * h[0] + k.vy * h[1]; k.x += h[0] * h[2]; k.y += h[1] * h[2]; if (vn < 0) { k.vx -= 1.2 * vn * h[0]; k.vy -= 1.2 * vn * h[1]; } k.vx -= k.vx * 1.4 * dt; }
    for (const p of W.all.slice(0, 1)) { // only the animal you control moves rocks
      const M = k.r * k.r / 420, pts = p.id === 'snake' ? p.n : (p.B.hx > 12 ? [-p.B.hx, 0, p.B.hx] : [0]).map(o => ({ x: p.x + o * Math.cos(p.a), y: p.y + o * Math.sin(p.a) }));
      for (const c of pts) {
        const dx = k.x - c.x, dy = k.y - c.y, d = hyp(dx, dy) || 1, min = k.r + p.B.r * .95; if (d >= min || k.off) continue; if (p.id === 'elephant' && p.sprint > .75 && Math.abs(p.vx) > 180) { k.off = 1; p.vx *= .86; say(p, 'smash', { k }); break; }
        const nx = dx / d, ny = dy / d, T = M + p.B.m; if (p.id === 'snake') { if (p.n.indexOf(c) < 5 && Math.abs(nx) > .3) p.nose = .3; if (p.go === sign(nx) || !p.go) k.vx += nx * 12 * dt; c.x -= nx * (min - d); c.y -= ny * (min - d); c.h = c.c = [-nx, -ny, 0, 'rock']; k.vx += nx * 5 * dt; continue; }
        const vn = (k.vx - p.vx) * nx + (k.vy - p.vy) * ny; k.x += nx * (min - d) * p.B.m / T; k.y += ny * (min - d) * p.B.m / T; p.x -= nx * (min - d) * M / T; p.y -= ny * (min - d) * M / T; if (vn < 0) { const J = -1.05 * vn / (1 / M + 1 / p.B.m); k.vx += J * nx / M; k.vy += J * ny / M; p.vx -= J * nx / p.B.m; p.vy -= J * ny / p.B.m; if (ny > .4) { p.coy = .1; p.on = 'rock'; } } if (p.id === 'goat' && Math.abs(nx) > .7 && p.go === sign(nx)) p.wall = p.wall || (k.r > 24 ? { dir: sign(nx), s: 'rock' } : null);
      }
    }
  }
  C.rocks = C.rocks.filter(k => !k.off);
}

/* ---------- a simple driver, for the test and for showing all eight at once ---------- */
function drive(C, p) {
  const n = p.in, id = p.id, ground = p.coy > 0, look = p.x + p.B.hx + 24 + Math.max(0, p.vx) * .14; n.r = 1; n.l = 0; n.d = 0; let u = 0;
  const z = C.zones.find(z => p.x < z.x1)?.id, dy = surfY(C.G, look + 14) - surfY(C.G, look - 6), rock = C.rocks.find(k => k.x > p.x && k.x - p.x < p.B.hx + 70 + Math.max(0, p.vx) * .2 && Math.abs(k.y - p.y) < 90), P = p.foot[0]?.plat || p.foot[1]?.plat, edge = P && !P.solid && !P.tall && p.x + p.B.hx + Math.max(0, p.vx) * .06 > P.x1;
  if (Math.abs(p.x - p.mark) < 24) p.still += STEP; else { p.still = 0; p.mark = p.x; } const stuck = p.still > .6, beat = (p.t * 4 | 0) % 2;
  const up = C.P.find(q => !q.solid && !q.tall && q.x0 > p.x - 20 && q.x0 < p.x + 190 && p.y - q.y0 > 20 && p.y - q.y0 < 110 && q !== P);
  if (id === 'cheetah' || id === 'goat') u = p.off > 0 || p.vy < -150 && !ground ? 1 : ground && (dy < -24 || rock || edge || stuck && beat || up && z !== 'gap') ? 1 : p.wet > .3 && stuck ? beat : 0;
  if (id === 'goat') { if (p.wall && !ground) u = +!p.was; if (p.cling) u = 0; else if (z === 'cliff') { const a = p.x - C.zones.find(q => q.id === z).x0; u = +(ground && (a > 385 && a < 420 || a > 1690 && a < 1750) || p.was && p.vy < -150 || a > 1000 && !!rock); } }
  if (id === 'monkey') { const q = C.rings.find(q => q.x > p.x - 20 && q.x < p.x + 200 && q !== p.last); if (p.ring) u = +!(p.vx > 200 && p.x > p.ring.x + 24 && p.vy < 40); else u = ground ? +!!(dy < -60 || rock || edge || stuck && beat || (q && q.x - p.x < 150 && q.x - p.x > 40)) : +!!(q ? 1 : p.vy < 0 || p.wet > .3 && beat); if (p.climb > 0) u = 0; }
  if (id === 'frog') u = ground ? +((dy < -30 || rock || edge || up || stuck || p.charge > 0) && p.charge < (stuck || up ? 1 : .55)) : p.wet > .3 ? +(p.y > (waterAt(C, p.x)?.y ?? 0) + 30 || stuck && beat) : 0;
  if (id === 'eagle') { const low = Math.min(surfY(C.G, p.x + 50), surfY(C.G, p.x + 190), z === 'mountain' && p.x < C.zones.find(q => q.id === z).x0 + 700 ? surfY(C.G, p.x) - 400 : 1e9) - p.y; u = ground || p.wet > .2 ? beat : +!!(low < 120 && p.stam > .1 ? !p.was || p.flap > .12 : low < 260 || p.vx > 420); if (ground && p.stam < .8) u = 0; }
  if (id === 'elephant') u = +!!(rock && Math.abs(rock.x - p.x) < 130 && p.sprint < .75 || stuck && beat && 0);
  if (id === 'penguin') { const w = waterAt(C, p.x); if (p.wet > .1) { u = +!!(p.y > w.y + 70 || surfY(C.G, p.x + 60) < w.y + 80); if (p.y < w.y + 20 && !u) n.d = 1; } else { n.d = +(p.belly ? p.vx > 150 : z === 'gap' && p.x > C.zones.find(q => q.id === z).x0 + 60); u = +!!(ground && !p.belly && (dy < -12 || rock || edge) || stuck && beat); if (z === 'gap') u = 0; } }
  if (id === 'snake') u = +!!(stuck && p.charge < 1 && (p.t % 1.6) < 1.2) || +(p.wet > .3 && surfY(C.G, p.x + 60) < (waterAt(C, p.x)?.y ?? 0) + 50);
  n.u = u;
}
const makeWorld = ids => ({ course: makeCourse(ids), all: [], t: 0 });
globalThis.Move = { clamp, ANIMALS, LAND, TUNE, INFO, BUILD, SECTIONS, defaults, makeCourse, makeWorld, resetRocks, surfY, HOLD, spawnY, newAnimal, step, drive, waterAt, STEP, GRAV };
})();
