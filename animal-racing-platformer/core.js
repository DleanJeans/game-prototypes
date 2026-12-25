// Rules, physics, courses and rivals for the animal racing platformer.
// No drawing code here, so bots can race in Node (see test.js).
// Units: pixels and seconds. y points down. Course heights in the chunk code point up.
(() => {
const rnd = s => { s.r = (s.r + 0x6D2B79F5) | 0; let t = Math.imul(s.r ^ s.r >>> 15, 1 | s.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- animals and their parts ---------- */
const ANIMALS = ['cheetah', 'snake', 'goat', 'frog', 'eagle', 'elephant', 'monkey', 'penguin'];
const SLOTS = ['head', 'body', 'front', 'hind'];
const FOODS = { meat: 'Meat', fruit: 'Fruit', leaf: 'Leaves', bug: 'Bugs', fish: 'Fish' };
const LAND = { grass: 'Grass', sand: 'Sand', mud: 'Mud', rock: 'Rock', ice: 'Ice' };

// eats: foods that give a speed boost. reach: extra distance the head can grab food from. cd: seconds between uses.
const HEADS = {
  cheetah: { n: 'Bite', eats: ['meat', 'fish'], reach: 0, cd: 5, t: 'Lunge and bite the racer in front. They stagger, you speed up.' },
  snake: { n: 'Venom spit', eats: ['meat', 'bug'], reach: 0, cd: 5, t: 'Spit venom ahead. A poisoned racer is slow for 3.5 seconds.' },
  goat: { n: 'Headbutt', eats: ['leaf', 'fruit'], reach: 0, cd: 5, t: 'Charge forward. Knocks racers away and smashes boulders.' },
  frog: { n: 'Tongue', eats: ['bug'], reach: 55, cd: 4.5, t: 'Hook the racer ahead, pull yourself past and drag them back.' },
  eagle: { n: 'Screech', eats: ['fish', 'meat'], reach: 0, cd: 6, t: 'Everyone close to you freezes for a moment and loses their boost.' },
  elephant: { n: 'Trunk toss', eats: ['leaf', 'fruit'], reach: 20, cd: 7, t: 'Grab a racer or boulder beside you and throw it backwards.' },
  monkey: { n: 'Banana peel', eats: ['fruit', 'bug'], reach: 15, cd: 4, t: 'Drop a peel. The next racer to step on it slips.' },
  penguin: { n: 'Ice breath', eats: ['fish'], reach: 0, cd: 7, t: 'Freeze the ground ahead for 6 seconds. Great if your feet like ice.' },
};
// hx: half the distance between front and hind hips. r: body radius. m: mass.
const BODIES = {
  cheetah: { n: 'Slim', hx: 34, r: 17, m: 1, acc: 1.35, jump: 1, t: 'Light and springy. Reaches top speed quickest.' },
  snake: { n: 'Long', hx: 42, r: 13, m: .85, acc: 1.1, jump: 1, immune: 1, t: 'Long and low. Venom does nothing to it.' },
  goat: { n: 'Sturdy', hx: 28, r: 20, m: 1.25, acc: 1.05, jump: 1, steady: .45, t: 'Hard to knock about. Hits stagger it half as long.' },
  frog: { n: 'Squat', hx: 23, r: 18, m: .85, acc: 1.1, jump: 1.14, t: 'Small and bouncy. Adds to every jump.' },
  eagle: { n: 'Feathered', hx: 20, r: 16, m: .65, acc: 1.1, jump: 1.05, glide: 1, t: 'The lightest body. Wings lift it best and it falls slowly.' },
  elephant: { n: 'Huge', hx: 42, r: 34, m: 2.6, acc: .85, jump: .85, smash: 1, wade: 1, t: 'Heavy. Shoves racers aside, runs through boulders, too heavy to fly far.' },
  monkey: { n: 'Nimble', hx: 22, r: 17, m: .85, acc: 1.2, jump: 1.05, air: 1.8, t: 'Steers best in the air. Good for hopping between branches.' },
  penguin: { n: 'Round', hx: 22, r: 22, m: 1.15, acc: .95, jump: .95, slide: 1, swim: 1.12, t: 'Belly-slides far when you hold Down. Swims faster.' },
};
// run: top speed on its feet. jump: take-off speed. swim: speed in water. fly: lift per flap. len: leg length.
// on: how well it runs on each terrain, 1 is full speed. Rock above 1 can climb steep faces.
const FRONT = {
  cheetah: { n: 'Sprint paws', run: 440, jump: 560, swim: 150, fly: 0, len: 27, on: { grass: 1, sand: .62, mud: .38, rock: .7, ice: .5 }, t: 'Fastest on grass, poor on everything soft.' },
  snake: { n: 'Belly scales', run: 330, jump: 440, swim: 270, fly: 0, len: 4, on: { grass: .95, sand: 1.18, mud: .95, rock: .7, ice: .75 }, t: 'No legs at all. Glides over sand and mud.' },
  goat: { n: 'Hooves', run: 350, jump: 620, swim: 140, fly: 0, len: 25, on: { grass: 1, sand: .68, mud: .55, rock: 1.12, ice: .62 }, t: 'Climbs steep rock.' },
  frog: { n: 'Webbed hands', run: 320, jump: 660, swim: 430, fly: 0, len: 12, on: { grass: 1, sand: .7, mud: 1.12, rock: .8, ice: .6 }, t: 'Good in water and mud.' },
  eagle: { n: 'Wings', run: 280, jump: 540, swim: 90, fly: 1, len: 18, on: { grass: 1, sand: .75, mud: .55, rock: .8, ice: .7 }, t: 'Press jump in the air to flap. Hold it to glide.' },
  elephant: { n: 'Pillars', run: 325, jump: 430, swim: 210, fly: 0, len: 24, on: { grass: 1, sand: .85, mud: .95, rock: .7, ice: .75 }, t: 'Steady on every ground, weak jump.' },
  monkey: { n: 'Long arms', run: 340, jump: 640, swim: 160, fly: 0, len: 23, on: { grass: 1, sand: .68, mud: .6, rock: 1.06, ice: .55 }, t: 'Climbs rock and jumps well.' },
  penguin: { n: 'Flippers', run: 275, jump: 500, swim: 620, fly: 0, len: 10, on: { grass: 1, sand: .7, mud: .75, rock: .6, ice: 1.75 }, t: 'Fastest in water, quick on ice, slow on land.' },
};
const HIND = {
  cheetah: { n: 'Sprint legs', run: 450, jump: 580, swim: 150, fly: 0, len: 28, on: FRONT.cheetah.on, t: 'Fastest on grass, poor on everything soft.' },
  snake: { n: 'Slither tail', run: 330, jump: 430, swim: 290, fly: 0, len: 4, on: FRONT.snake.on, t: 'No legs at all. Glides over sand and mud.' },
  goat: { n: 'Mountain legs', run: 350, jump: 680, swim: 140, fly: 0, len: 25, on: FRONT.goat.on, t: 'Climbs steep rock with a strong jump.' },
  frog: { n: 'Spring legs', run: 320, jump: 850, swim: 440, fly: 0, len: 15, on: FRONT.frog.on, t: 'The highest jump of all. Good in water.' },
  eagle: { n: 'Talons', run: 290, jump: 600, swim: 90, fly: .2, len: 19, on: { grass: 1, sand: .8, mud: .55, rock: 1, ice: .8 }, t: 'Light feet that hold on to rock. Help wings lift.' },
  elephant: { n: 'Pillars', run: 325, jump: 420, swim: 210, fly: 0, len: 24, on: FRONT.elephant.on, t: 'Steady on every ground, weak jump.' },
  monkey: { n: 'Gripping feet', run: 340, jump: 690, swim: 160, fly: 0, len: 19, on: FRONT.monkey.on, t: 'Climbs rock and jumps well.' },
  penguin: { n: 'Paddle feet', run: 275, jump: 500, swim: 540, fly: 0, len: 8, on: FRONT.penguin.on, t: 'Strong in water, quick on ice, slow on land.' },
};
const PARTS = { head: HEADS, body: BODIES, front: FRONT, hind: HIND };

const BITS = { cheetah: ['Chee', 'eta', 'tah'], snake: ['Sna', 'ako', 'nake'], goat: ['Goa', 'oa', 'goat'], frog: ['Fro', 'ogo', 'frog'], eagle: ['Ea', 'aglo', 'gle'], elephant: ['Ele', 'epha', 'phant'], monkey: ['Mon', 'onka', 'key'], penguin: ['Pen', 'engui', 'guin'] };
function nameOf(b) {
  if (SLOTS.every(s => b[s] === b.head)) return b.head[0].toUpperCase() + b.head.slice(1);
  const mid = b.front !== b.head ? b.front : b.body, x = BITS[b.head][0] + (mid !== b.head && mid !== b.hind ? BITS[mid][1] : '') + BITS[b.hind][2];
  return b.head === b.hind ? BITS[b.head][0] + BITS[b.front !== b.head ? b.front : b.body][2] : x.replace(/([aeiou])\1+/g, '$1');
}
// Everything the physics needs about one build
function specOf(b) {
  const B = BODIES[b.body], f = FRONT[b.front], h = HIND[b.hind], H = HEADS[b.head], on = {};
  for (const k in LAND) on[k] = (f.run * f.on[k] + h.run * h.on[k]) / 2;
  const fly = f.fly ? (f.fly + h.fly) / Math.sqrt(B.m) * (B.glide ? 1.1 : 1) : 0;
  return { b, B, f, h, H, on, m: B.m, hx: B.hx, r: B.r, jump: (f.jump * .35 + h.jump * .65) * B.jump, swim: (f.swim * .55 + h.swim * .45) * (B.swim || 1), fly, climb: (f.on.rock + h.on.rock) / 2, tilt: Math.atan2(h.len - f.len, 2 * B.hx) };
}
// A starting animal: four parts from four different animals
function randomBuild(s) { const left = [...ANIMALS]; return Object.fromEntries(SLOTS.map(k => [k, left.splice(Math.floor(rnd(s) * left.length), 1)[0]])); }

/* ---------- courses, built from chunks ---------- */
// Rule of thumb for every chunk: stay on the ground for the plain route, jump to take the high one.
const CHUNKS = {
  meadow: { n: 'Meadow', land: 'grass', sky: '#8ed4ea', far: '#6fbf8b', t: 'Fast grass below, branches full of fruit above' },
  lake: { n: 'Lake', land: 'water', sky: '#79c7ea', far: '#4f9fc4', t: 'Swim for fish, or hop across the logs' },
  cliff: { n: 'Mountain', land: 'rock', sky: '#f4b98d', far: '#c98467', t: 'Climb over the top, or wade through the muddy cave' },
  dunes: { n: 'Dunes', land: 'sand', sky: '#f9cf7a', far: '#e2a24d', t: 'Deep sand below, stone arches above' },
  swamp: { n: 'Swamp', land: 'mud', sky: '#b4cf9b', far: '#7d9f6c', t: 'Sticky mud and bugs below, vines and fruit above' },
  glacier: { n: 'Glacier', land: 'ice', sky: '#c3e6f5', far: '#93c4dd', t: 'A slippery climb, then a very fast slide' },
  canyon: { n: 'Canyon', land: 'rock', sky: '#f3a27c', far: '#c76a50', t: 'Fly or leap between pillars, or drop to the river' },
};
const TRACKS = [
  { id: 'green', n: 'Green Mile', c: ['meadow', 'lake', 'cliff', 'swamp', 'dunes', 'meadow'] },
  { id: 'hot', n: 'Hot Rocks', c: ['dunes', 'canyon', 'meadow', 'cliff', 'swamp', 'dunes'] },
  { id: 'cold', n: 'Cold Feet', c: ['glacier', 'lake', 'canyon', 'meadow', 'glacier', 'lake'] },
  { id: 'mix', n: 'Grab Bag', c: null },
];
function makeTrack(id, seed) {
  const s = { r: seed | 0 }, ps = { r: (seed ^ 0x5bd1e995) | 0 }, gates = [], G = [], P = [], solids = [], water = [], foods = [], rocks = [], pads = [], parts = [], forks = [], zones = [], deco = [];
  let x = -900, y = 0, X0 = 0, Y0 = 0;
  const g = (dx, up, surf) => { x = X0 + dx; y = Y0 - up; G.push({ x, y, s: surf }); };
  const wave = (a, b, n, amp, surf, base = 0, end = base) => { const st = Math.ceil((b - a) / 36); for (let i = 0; i <= st; i++) { const k = i / st; g(a + (b - a) * k, base + (end - base) * k + amp * (1 - Math.cos(k * n * 2 * Math.PI)) / 2, surf); } };
  const plat = (pts, surf, look) => P.push({ pts: pts.map(([a, u]) => [X0 + a, Y0 - u]), s: surf, look });
  const food = (k, ...at) => at.forEach(([a, u]) => foods.push({ k, x: X0 + a, y: Y0 - u, off: 0 }));
  const fork = (a, need, up) => forks.push({ x: X0 + a, need, up });
  // Part pickups inside a stretch: one near the ground, one up high
  const extra = (land, ...at) => at.forEach(([a, u]) => { const slot = pick(ps, SLOTS); parts.push({ slot, id: pick(ps, ANIMALS), land, x: X0 + a, y: Y0 - u, gate: 0, off: 0 }); });
  const gate = land => { g(40, 0, 'grass'); g(760, 0, 'grass'); const n = X0 + 1; gateParts(ps, land).forEach((p, i) => parts.push({ ...p, land, x: X0 + 520, y: Y0 - [52, 168, 245][i], gate: n, lvl: i, off: 0 })); gates.push({ x: X0 + 230, y: Y0 }); };
  const EXTRA = { meadow: [[1400, 130], [1400, 310]], lake: [[1440, -200], [1360, 90]], cliff: [[1560, 120], [1100, 580]], dunes: [[2050, 200], [1490, 330]], swamp: [[1440, 105], [1030, 300]], glacier: [[1930, 150], [1200, 440]], canyon: [[960, -400], [1330, 100]] };
  const chunk = {
    meadow() {
      wave(0, 2500, 4, 46, 'grass'); pads.push({ x: X0 + 430, p: 830 }); 
      plat([[520, 165], [860, 175]], 'grass', 'branch'); plat([[1000, 190], [1330, 200]], 'grass', 'branch'); plat([[1470, 185], [1900, 175]], 'grass', 'branch');
      food('fruit', [620, 205], [780, 210], [1120, 230], [1260, 235], [1600, 220], [1800, 215]);
      food('meat', [900, 80], [1650, 80]); food('leaf', [1200, 80], [2150, 80]); food('bug', [2250, 60]); fork(330, 'jump', 150);
    },
    lake() {
      wave(0, 200, .5, -30, 'grass'); g(340, -190, 'sand'); g(620, -400, 'sand'); wave(660, 1760, 2, 50, 'sand', -410); g(2150, -120, 'sand'); g(2350, 0, 'grass');
      water.push({ x0: X0 + 200, x1: X0 + 2300, y: Y0 + 62 });
      [[310, 130], [700, 150], [1130, 150], [1580, 150]].forEach(([a, w]) => plat([[a, -48], [a + w, -48]], 'grass', 'log'));
      food('fish', [560, -200], [800, -300], [1040, -230], [1320, -300], [1620, -210], [1900, -140]); food('bug', [660, 0], [1250, 0]); food('fruit', [775, 60], [1655, 60]); food('meat', [1205, 160]);
    },
    cliff() {
      g(0, 0, 'rock'); g(380, 0, 'rock'); wave(420, 2350, 5, 14, 'mud'); g(2600, 0, 'rock');
      const top = [[620, 430], [980, 450], [1300, 425], [1650, 440], [2020, 270], [2300, 120]];
      plat([[190, 105], [350, 105]], 'rock', 'ledge'); plat([[340, 105], [480, 262], [622, 430]], 'rock', 'ledge');
      P.push({ pts: top.map(([a, u]) => [X0 + a, Y0 - u]), s: 'grass', look: 'none', solid: 1 });
      solids.push([...top, [2280, 112], [2000, 205], [1650, 225], [1200, 205], [700, 215], [640, 260]].map(([a, u]) => [X0 + a, Y0 - u]));
      [760, 1200, 1700].forEach(a => rocks.push({ x: X0 + a, y: Y0 - 60, r: 27 }));
      food('leaf', [480, 330], [800, 485], [1150, 480]); food('fruit', [1450, 470]); food('meat', [1000, 60]); food('bug', [600, 50], [1420, 60], [1950, 60]); fork(110, 'climb', 105);
    },
    dunes() {
      wave(0, 2500, 4, 105, 'sand'); plat([[300, 185], [560, 200]], 'rock', 'arch'); plat([[690, 215], [980, 205]], 'rock', 'arch'); plat([[1120, 225], [1420, 215]], 'rock', 'arch'); plat([[1560, 215], [1900, 200]], 'rock', 'arch');
      food('leaf', [430, 235], [1270, 262]); food('fruit', [840, 250], [1730, 250]); food('meat', [620, 60], [1500, 140], [2180, 140]); food('bug', [1250, 60], [1850, 70]); fork(215, 'jump', 125);
    },
    swamp() {
      g(0, 0, 'grass'); g(130, -14, 'grass'); wave(160, 2200, 6, 16, 'mud', -18); g(2300, 0, 'grass'); g(2400, 0, 'grass');
      plat([[300, 105], [560, 120]], 'grass', 'branch'); plat([[690, 150], [960, 145]], 'grass', 'branch'); plat([[1100, 165], [1370, 150]], 'grass', 'branch'); plat([[1510, 150], [1900, 120]], 'grass', 'branch');
      food('bug', [450, 40], [820, 40], [1240, 40], [1660, 40], [2050, 40]); food('fruit', [420, 160], [830, 190], [1230, 200], [1700, 180]); food('leaf', [1040, 210]); food('meat', [1450, 40]); fork(215, 'jump', 105);
    },
    glacier() {
      wave(0, 160, .5, 0, 'grass'); wave(200, 1000, .5, 200, 'ice'); wave(1040, 2350, 3, 34, 'ice', 200, -210); g(2600, -210, 'grass');
      plat([[420, 235], [700, 300]], 'rock', 'ledge'); plat([[830, 325], [1130, 330]], 'rock', 'ledge'); plat([[1270, 290], [1560, 240]], 'rock', 'ledge');
      food('fish', [600, 170], [1250, 210], [1700, 95], [2150, -60]); food('meat', [560, 310], [1420, 305]); food('leaf', [980, 370]); fork(330, 'jump', 170);
    },
    canyon() {
      g(0, 0, 'rock'); g(330, 0, 'rock'); g(362, -330, 'rock'); g(420, -480, 'rock'); g(560, -520, 'rock'); wave(600, 1500, 2, 30, 'sand', -520); g(1640, -470, 'rock'); g(2240, -90, 'rock'); g(2500, 0, 'rock');
      water.push({ x0: X0 + 340, x1: X0 + 1722, y: Y0 + 420 });
      [[520, 120], [840, 120], [1160, 120], [1480, 130]].forEach(([a, w]) => plat([[a, -10], [a + w, -10]], 'rock', 'pillar')); plat([[1760, -40], [2120, -45], [2370, -30]], 'rock', 'arch');
      food('meat', [740, 130], [1380, 130]); food('fruit', [1060, 90]); food('leaf', [580, 30], [1540, 30]); food('fish', [800, -480], [1100, -480], [1400, -480]);
    },
  };
  g(-1800, 0, 'grass'); g(0, 0, 'grass'); g(180, 0, 'grass');
  const T = TRACKS.find(t => t.id === id) || TRACKS[0]; let ids = T.c;
  if (!ids) { const k = Object.keys(CHUNKS); ids = []; while (ids.length < 6) { const c = pick(s, k); if (c !== ids[ids.length - 1] && ids.filter(q => q === c).length < 2) ids.push(c); } }
  for (const c of ids) { const land = CHUNKS[c].land; X0 = x; Y0 = y; gate(land); gates[gates.length - 1].c = c; X0 = x; Y0 = y; chunk[c](); extra(land, ...EXTRA[c]); zones.push({ c, x0: X0, x1: x }); }
  X0 = x; Y0 = y; g(400, 0, 'grass'); g(1500, 0, 'grass');
  const G2 = G.filter((p, i) => !i || p.x > G[i - 1].x + .5), finish = X0 + 330;
  for (const p of P) { p.x0 = p.pts[0][0]; p.x1 = p.pts[p.pts.length - 1][0]; p.y0 = Math.min(...p.pts.map(q => q[1])); }
  const T2 = { id: T.id, n: T.n, seed, ids, G: G2, P, solids, water, foods, parts, gates, rocks: rocks.map(r => ({ ...r, vx: 0, vy: 0, a: 0, off: 0 })), pads, forks, zones, finish, end: x };
  const onG = q => surfY(T2.G, q); rocks.forEach((r, i) => { T2.rocks[i].y = onG(r.x) - r.r; }); pads.forEach(p => { p.y = onG(p.x); });
  for (const z of zones) for (let q = z.x0 + 60; q < z.x1 - 60; q += 90 + rnd(s) * 170) deco.push({ x: q, y: onG(q), c: z.c, v: rnd(s), k: rnd(s) });
  T2.deco = deco; return T2;
}
function segAt(pts, x) { let a = 0, b = pts.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (pts[m].x <= x) a = m; else b = m; } return a; }
function surfY(G, x) { const i = segAt(G, x), p = G[i], q = G[i + 1]; return p.y + (q.y - p.y) * clamp((x - p.x) / (q.x - p.x), 0, 1); }

/* ---------- swapping parts mid-race ---------- */
// How well a build copes with a kind of terrain. Used for the arrows on pickups and by rivals choosing one.
function rate(b, land) { const s = specOf(b); return (land === 'water' ? s.swim : s.on[land]) + s.jump * .08 + (s.fly > .5 ? 45 : 0) + (land === 'rock' && s.climb > 1 ? 60 : 0); }
const withPart = (b, p) => ({ ...b, [p.slot]: p.id });
// Every gate offers three different slots. The higher it floats, the better it suits the stretch ahead.
function gateParts(s, land) {
  const lim = ['front', 'hind'], slots = [...SLOTS]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  const top = pick(s, lim), rest = slots.filter(k => k !== top), good = [...ANIMALS].sort((a, b) => limbFor(top, b, land) - limbFor(top, a, land));
  return [{ slot: rest[0], id: pick(s, ANIMALS) }, { slot: rest[1], id: pick(s, ANIMALS) }, { slot: top, id: pick(s, good.slice(0, 3)) }];
}
const limbFor = (slot, id, land) => { const l = PARTS[slot][id]; return land === 'water' ? l.swim : l.run * l.on[land]; };
function setPart(w, r, p) {
  const old = r.s, was = r.b[p.slot]; r.b = withPart(r.b, p); r.s = specOf(r.b); r.name = nameOf(r.b);
  const tall = q => q.r + Math.max(q.f.len, q.h.len); r.y -= Math.max(0, tall(r.s) - tall(old)); r.swaps++; r.morph = .45; if (p.slot === 'head') r.cd = Math.min(r.cd, .6);
  emit(w, 'swap', { r, p, was });
}

/* ---------- the race ---------- */
const GRAV = 1500, STEP = 1 / 240, WAIT = 3;
function newRacer(b, i, x, bot) {
  const s = specOf(b);
  return { i, b, s, name: nameOf(b), bot, x, y: -s.r - Math.max(s.f.len, s.h.len) - 4, a: s.tilt, vx: 0, vy: 0, w: 0, in: { l: 0, r: 0, u: 0, d: 0, act: 0 }, was: {}, stam: 1, boost: 0, poison: 0, stun: 0, slip: 0, charge: 0, cd: 1.5, off: 0, coy: 0, foot: [null, null], wet: 0, gait: 0, dir: 1, drop: 0, flap: 0, use: 0, done: 0, still: 0, mark: x, skill: 1, eaten: 0, swaps: 0, morph: 0, gate: 0, from: nameOf(b), lift: 0, bestAir: 0 };
}
// builds[0] is the player unless allBots is set
function newRace(track, builds, { seed = 1, allBots = false } = {}) {
  const w = { track, t: -WAIT, s: { r: seed | 0 }, ev: [], shots: [], peels: [], ice: [], fin: 0 };
  w.racers = builds.map((b, i) => newRacer(b, i, 60 - i * 62, allBots || i > 0));
  if (!allBots) w.racers.forEach((r, i) => { if (i) r.skill = [1, 1.07, 1.04, 1][i % 4]; });
  return w;
}
const emit = (w, t, o) => w.ev.push({ t, ...o });
const iced = (w, x) => w.ice.some(p => x > p.x0 && x < p.x1);

// The best thing to stand on below a hip: ground or any platform top
function footing(w, r, hx, hy) {
  const T = w.track, i = segAt(T.G, hx), p = T.G[i], q = T.G[i + 1]; let best = null;
  const gy = surfY(T.G, hx); if (gy > hy - 2) best = { y: gy, sl: Math.atan2(q.y - p.y, q.x - p.x), s: iced(w, hx) ? 'ice' : p.s, plat: null };
  for (const P of T.P) {
    if (hx < P.x0 || hx > P.x1 || (r.drop > 0 && !P.solid)) continue;
    let j = 0; while (j < P.pts.length - 2 && P.pts[j + 1][0] <= hx) j++;
    const [ax, ay] = P.pts[j], [bx, by] = P.pts[j + 1], y = ay + (by - ay) * (hx - ax) / (bx - ax);
    if (y > hy - 2 && (!best || y < best.y)) best = { y, sl: Math.atan2(by - ay, bx - ax), s: iced(w, hx) ? 'ice' : P.s, plat: P };
  }
  return best;
}
const grip = (s, limb) => s === 'ice' ? .1 + .55 * limb.on.ice : s === 'rock' ? .3 + .98 * limb.on.rock : .95;
const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [ax + dx * k, ay + dy * k]; };
// Deepest contact of a circle with solid ground or rock: [nx, ny, depth] or null
function hitSolid(T, cx, cy, r) {
  let out = null; const G = T.G; let bd = 1e9, bp = null;
  for (let i = Math.max(0, segAt(G, cx - r - 30)); i < G.length - 1 && G[i].x < cx + r + 30; i++) { const n = near(cx, cy, G[i].x, G[i].y, G[i + 1].x, G[i + 1].y), d = Math.hypot(n[0] - cx, n[1] - cy); if (d < bd) { bd = d; bp = n; } }
  const inG = cy > surfY(G, cx);
  if (bp && (inG || bd < r)) { const k = (inG ? 1 : -1) / (bd || 1); out = [(bp[0] - cx) * k, (bp[1] - cy) * k, inG ? bd + r : r - bd]; }
  for (const S of T.solids) {
    if (cx < S[0][0] - 60 || cx > S[0][0] + 1800) continue;
    let inside = false; bd = 1e9; bp = null;
    for (let i = 0, j = S.length - 1; i < S.length; j = i++) {
      const [ax, ay] = S[i], [bx, by] = S[j]; if ((ay > cy) !== (by > cy) && cx < (bx - ax) * (cy - ay) / (by - ay) + ax) inside = !inside;
      const n = near(cx, cy, ax, ay, bx, by), d = Math.hypot(n[0] - cx, n[1] - cy); if (d < bd) { bd = d; bp = n; }
    }
    if (inside || bd < r) { const k = (inside ? 1 : -1) / (bd || 1), dep = inside ? bd + r : r - bd; if (!out || dep > out[2]) out = [(bp[0] - cx) * k, (bp[1] - cy) * k, dep]; }
  }
  return out;
}
const waterAt = (T, x) => T.water.find(q => x > q.x0 && x < q.x1);

function hurt(w, r, by, kind, time) {
  if (r.done || r.safe > 0) return false;
  const k = r.s.B.steady || 1; r.boost = 0; r.stun = Math.max(r.stun, time * k); r.safe = 1.2; emit(w, 'hit', { r, by, kind }); return true;
}
function useHead(w, r) {
  const id = r.b.head, H = r.s.H, rivals = w.racers.filter(o => o !== r && !o.done);
  const ahead = d => rivals.filter(o => o.x > r.x - 10 && o.x < r.x + d && Math.abs(o.y - r.y) < 130).sort((a, b) => a.x - b.x)[0];
  r.cd = H.cd; r.use = .35; emit(w, 'use', { r, id });
  if (id === 'cheetah') { r.vx += 190; const o = ahead(130 + r.s.r); if (o && hurt(w, o, r, 'bite', .75)) { o.vx *= .4; r.boost = Math.max(r.boost, 1.3); } }
  if (id === 'snake') w.shots.push({ x: r.x + r.s.hx + 24, y: r.y - r.s.r - 8, vx: 640 + r.vx, vy: -150, by: r, t: 1.6 });
  if (id === 'goat') { r.charge = .55; r.vx = Math.max(r.vx, 0) + 230; }
  if (id === 'frog') { const o = ahead(360); if (o) { r.tongue = { o, t: .28 }; r.vx += 260; r.vy -= 120; hurt(w, o, r, 'tongue', .35); o.vx *= .3; } else { r.tongue = { o: null, t: .2 }; r.cd = 1; } }
  if (id === 'eagle') for (const o of rivals) if (Math.hypot(o.x - r.x, o.y - r.y) < 290) hurt(w, o, r, 'screech', .7);
  if (id === 'elephant') {
    const o = rivals.filter(o => Math.hypot(o.x - r.x, o.y - r.y) < 125 + r.s.r).sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0];
    if (o && hurt(w, o, r, 'toss', .6)) { o.vx = -330; o.vy = -430; o.off = .2; }
    else { const k = w.track.rocks.find(k => !k.off && Math.hypot(k.x - r.x, k.y - r.y) < 130 + r.s.r); if (k) { k.vx = -380; k.vy = -420; k.x = r.x - r.s.hx - 30; k.y = r.y - r.s.r - k.r; } else r.cd = 1; }
  }
  if (id === 'monkey') w.peels.push({ x: r.x - r.s.hx - 26, y: r.y, vy: 0, by: r, t: 25, age: 0 });
  if (id === 'penguin') w.ice.push({ x0: r.x - 60, x1: r.x + 520, t: 6 });
}

/* ---------- rivals ---------- */
function think(w, r) {
  const n = r.in, s = r.s, T = w.track, ground = r.coy > 0; n.l = 0; n.r = 1; n.d = 0; n.act = 0; let jump = 0, hold = 0;
  const P = r.foot[0]?.plat || r.foot[1]?.plat, reach = s.jump * s.jump / (2 * GRAV) + 25;
  for (const f of T.forks) if (ground && r.x > f.x && r.x < f.x + 60 && r.forkX !== f.x) {
    r.forkX = f.x; const good = f.need === 'climb' ? s.climb > 1 : s.fly > .5 || reach > f.up; if (good) jump = 1;
  }
  if (P && !P.solid && ground) { const px = r.x + s.hx + Math.max(0, r.vx) * .05; if (px > P.x1 && r.x < P.x1 + 10) { const nx = T.P.find(q => q !== P && q.x0 > P.x1 - 20 && q.x0 < P.x1 + 340 && Math.abs(q.pts[0][1] - P.pts[P.pts.length - 1][1]) < 140); if (nx) jump = 1; } }
  if (ground && !P && T.G) { const a = r.x + s.hx + 30, dy = surfY(T.G, a + 40) - surfY(T.G, a); if (dy > 60) jump = 1; }
  if (ground) for (const k of T.rocks) if (!k.off && k.x > r.x && k.x - r.x < s.hx + 60 + r.vx * .16 && Math.abs(k.y - r.y) < 80 && !s.B.smash) jump = 1;
  // Choose a part: hop for a good one, hop over a bad one
  const g0 = T.parts.find(p => p.gate && p.gate !== r.gate && p.x > r.x && p.x - r.x < 420);
  if (g0 && ground) {
    if (r.eye !== g0.gate) { r.eye = g0.gate; const now = rate(r.b, g0.land), opts = T.parts.filter(p => p.gate === g0.gate).map(p => [p, rate(withPart(r.b, p), g0.land) - now + rnd(w.s) * 30 - (p.lvl === 2 && reach < 175 && s.fly < .5 ? 999 : 0)]).sort((a, b) => b[1] - a[1]); r.want = opts[0][1] > -15 ? opts[0][0].lvl : 1; }
    const lead = r.want === 0 ? 0 : Math.max(60, r.vx * s.jump / GRAV * (r.want === 1 && reach > 150 ? .45 : .85)); if (g0.x - r.x < lead) jump = 1;
  }
  if (r.still > .5 && ground) jump = 1;
  if (!ground && !r.wet) {
    hold = r.vy < 0 || s.fly > .5; const low = surfY(T.G, r.x + 60) - r.y;
    if (s.fly > .5 && r.vy > 60 && r.stam > .2 && (low > 190 || r.still > .4)) jump = 1;
  }
  if (r.wet > .3) {
    const wt = waterAt(T, r.x); const f = s.swim > 230 && T.foods.find(f => f.k === 'fish' && s.H.eats.includes('fish') && !f.off && f.x > r.x + 20 && f.x < r.x + 420);
    if (f) { hold = f.y < r.y - 12; n.d = +(f.y > r.y + 12); } else hold = 1;
    if (wt && r.y - s.r < wt.y + 14 && (r.still > .4 || surfY(T.G, r.x + s.hx + 30) < wt.y + 60)) { hold = 1; jump = (w.t * 3 | 0) % 2; }
  }
  if (s.B.slide && !P && ground && r.foot[0] && r.foot[0].sl > .2 && r.vx > 260) n.d = 1;
  n.u = +(jump && r.was.u ? 0 : jump || hold); // let go for a tick so the next press counts
  if (r.cd <= 0) {
    const rel = w.racers.filter(o => o !== r && !o.done).map(o => [o.x - r.x, Math.abs(o.y - r.y)]), has = (a, b, h = 110) => rel.some(([d, y]) => d > a && d < b && y < h), h = r.b.head;
    const go = h === 'cheetah' ? has(0, 120) : h === 'snake' ? has(80, 520, 70) : h === 'goat' ? has(0, 130) || T.rocks.some(k => !k.off && k.x > r.x && k.x < r.x + 120 && Math.abs(k.y - r.y) < 60) : h === 'frog' ? has(50, 330) : h === 'eagle' ? has(-200, 250, 200) : h === 'elephant' ? has(-60, 120) : h === 'monkey' ? has(-420, -50) : s.on.ice > s.on[r.foot[0]?.s || 'grass'] * 1.05;
    if (go && rnd(w.s) < .012) n.act = 1;
  }
}

/* ---------- one physics step ---------- */
function stepRacer(w, r, dt) {
  const T = w.track, s = r.s, n = r.in, live = w.t >= 0;
  for (const k of ['boost', 'poison', 'stun', 'slip', 'charge', 'cd', 'off', 'coy', 'drop', 'flap', 'use', 'safe', 'morph']) if (r[k] > 0) r[k] -= dt;
  if (r.tongue && (r.tongue.t -= dt) <= 0) r.tongue = null;
  if (r.bot && live && !r.done) think(w, r);
  const can = live && !r.done && r.stun <= 0, go = can ? n.r - n.l : 0, press = can && n.u && !r.was.u, act = can && n.act && !r.was.act;
  if (go) r.dir = go; if (r.stun <= 0 || !n.u) r.was.u = n.u; r.was.act = n.act;
  let pace = r.skill * (r.boost > 0 ? 1.42 : 1) * (r.poison > 0 ? .58 : 1) * (r.charge > 0 ? 1.5 : 1);
  if (r.band) pace *= r.band;
  const ca = Math.cos(r.a), sa = Math.sin(r.a), I = s.m * (s.hx * s.hx + s.r * s.r) * .55, wt = waterAt(T, r.x);
  let fx = 0, fy = s.m * GRAV, tq = 0;
  r.wet = wt ? clamp((r.y + s.r - wt.y) / (2 * s.r), 0, 1) : 0;
  if (r.wet && !r.wasWet) emit(w, 'splash', { r, y: wt.y }); r.wasWet = r.wet > 0;
  // Legs: each pair is a spring that pushes off whatever is under its hip
  const onPlat = r.foot[0]?.plat || r.foot[1]?.plat;
  if (can && n.d && onPlat && !onPlat.solid && r.coy > 0) r.drop = .22;
  const slide = can && n.d && !onPlat && r.wet < .3; r.sliding = slide && r.coy > 0;
  let slopes = 0, touch = 0; r.foot = [null, null];
  for (let i = 0; i < 2; i++) {
    const limb = i ? s.h : s.f, ox = (i ? -1 : 1) * s.hx, hx = r.x + ox * ca, hy = r.y + ox * sa, rest = s.r + limb.len * (slide ? .15 : 1), f = r.off > 0 ? null : footing(w, r, hx, hy);
    if (!f || f.y - hy > rest + 5) continue;
    const nx = Math.sin(f.sl), ny = -Math.cos(f.sl), vhx = r.vx - r.w * ox * sa, vhy = r.vy + r.w * ox * ca, vn = vhx * nx + vhy * ny;
    if (f.plat && !f.plat.solid && vn > 70) continue;
    const pen = (rest - (f.y - hy)) * -ny, N = clamp(s.m * (170 * pen - 13 * vn), 0, s.m * 9000), tx = -ny, ty = nx, vt = vhx * tx + vhy * ty;
    const lowPace = 1 - .55 * r.wet * (s.B.wade ? .4 : 1), top = limb.run * (limb.on[f.s] || 1) * pace * lowPace;
    let mu = grip(f.s, limb), want = go * top, dr = 9 * s.B.acc;
    if (r.slip > 0) { mu = .03; } else if (slide) { mu = s.B.slide ? .015 : .16; want = 0; dr = 6; }
    else if (!go) dr = f.s === 'ice' ? 1 : 5; else if (vt * go > top) dr = 1.6; // coast down gently from a boost
    const drive = clamp((want - vt) * dr * s.m * .5, -mu * N, mu * N);
    fx += N * nx + drive * tx; fy += N * ny + drive * ty; tq += ox * ca * (N * ny) - ox * sa * (N * nx) + drive * ty * ox * .2;
    slopes += f.sl; touch++; r.foot[i] = f;
    if (r.drop <= 0) for (const p of T.pads) if (!f.plat && Math.abs(hx - p.x) < 30 && r.vy > -200) { r.vy = -p.p; r.off = .15; r.coy = 0; p.hit = w.t; emit(w, 'pad', { r }); }
  }
  if (touch && r.off <= 0) { if (r.coy <= 0 && r.vy > 260) emit(w, 'land', { r, v: r.vy }); r.coy = .1; r.stam = Math.min(1, r.stam + dt * .55); }
  // Water
  if (r.wet) {
    const k = r.wet, up = n.u && can, dn = n.d && can, sw = s.swim * pace; fy -= s.m * GRAV * 1.04 * k; const drag = 2.4 * k;
    fx += (go * sw - r.vx) * drag * s.m; fy += ((dn ? sw * .8 : up ? -sw * .8 : 0) - r.vy) * drag * s.m; tq -= r.w * I * 4;
    if (press && r.y - s.r * .4 < wt.y + s.r) { r.vy = -Math.max(420, s.jump * .8); r.off = .12; emit(w, 'jump', { r }); }
    r.stam = Math.min(1, r.stam + dt * .1);
  }
  // Air
  if (!touch && r.wet < .5) {
    const top = Math.max(s.fly > .5 ? 370 : 0, (s.f.run + s.h.run) * .47) * pace, A = 620 * (s.B.air || 1);
    if (go && r.vx * go < top) fx += go * A * s.m; const over = Math.abs(r.vx) - top; if (over > 0) fx -= Math.sign(r.vx) * over * 1.5 * s.m; // air slows a boosted leap
    if (can && n.u && r.vy > 0) { const lim = s.fly > .5 ? 110 + 70 * s.m : s.B.glide ? 330 : 0; if (lim && r.vy > lim) fy -= (r.vy - lim) * 14 * s.m; }
    if (s.fly > .5 && press && r.coy <= 0 && r.stam > .12) { r.stam -= .2; r.vy = Math.min(r.vy, 60) - 400 * s.fly; r.vy = Math.max(r.vy, -560); r.flap = .28; emit(w, 'flap', { r }); }
  }
  if (press && r.coy > 0 && r.off <= 0) {
    const mud = r.foot[0]?.s === 'mud' && s.on.mud < 230 ? .85 : 1; r.vy = Math.min(r.vy, 0) * .35 - s.jump * mud; r.off = .13; r.coy = 0; r.rise = 1; emit(w, 'jump', { r });
  }
  if (r.rise && r.vy > -120) r.rise = 0; if (r.rise && !n.u) { r.vy *= .6; r.rise = 0; }
  if (act && r.cd <= 0) useHead(w, r);
  // Keep the spine level with whatever is underneath, or level in the air
  const aim = touch ? slopes / touch + s.tilt : clamp(r.vy * .0005, -.35, .45), spin = r.slip > 0 ? 0 : 1;
  tq += ((aim - r.a) * (touch ? 70 : 26) - r.w * 9) * I * spin;
  r.vx += fx / s.m * dt; r.vy += fy / s.m * dt; r.w += tq / I * dt; r.w = clamp(r.w, -9, 9);
  r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.w * dt; r.a = clamp(r.a, -1.25, 1.25);
  // Hull against anything solid, and landing on one-way platforms when the legs give way
  for (const ox of [-s.hx, 0, s.hx]) {
    const cx = r.x + ox * Math.cos(r.a), cy = r.y + ox * Math.sin(r.a), rr = s.r * .92; let h = hitSolid(T, cx, cy, rr);
    if (!h && r.drop <= 0 && r.vy >= 0) for (const P of T.P) if (!P.solid && cx > P.x0 && cx < P.x1) { const f = footing(w, r, cx, cy); if (f?.plat && f.y - cy < rr) h = [Math.sin(f.sl), -Math.cos(f.sl), (rr - f.y + cy) * Math.cos(f.sl)]; break; }
    if (!h) continue; const [nx, ny, d] = h, vn = r.vx * nx + r.vy * ny; r.x += nx * d * .6; r.y += ny * d * .6;
    if (vn < 0) { r.vx -= vn * nx; r.vy -= vn * ny; r.w += clamp(ox * ny * -vn / (s.hx * s.hx + s.r * s.r) * .25, -1, 1); const k = slide ? .05 : .6; r.vx -= r.vx * k * dt * (s.B.slide ? .3 : 1); if (ny < -.6 && r.off <= 0) r.coy = .1; }
  }
  r.x = clamp(r.x, -840, T.end - 60); r.gait += r.vx * dt;
  // Part pickups: touching one swaps it in on the spot. Only one per gate.
  if (live && !r.done) for (const p of T.parts) if (!p.off && Math.abs(p.x - r.x) < 160 && (!p.gate || r.gate !== p.gate) && r.b[p.slot] !== p.id) {
    const dx = p.x - clamp(p.x, r.x - r.s.hx * .8, r.x + r.s.hx * .8); if (Math.hypot(dx, p.y - r.y) > r.s.r + 27) continue;
    p.off = 1.6; if (p.gate) r.gate = p.gate; setPart(w, r, p); break;
  }
  // Food
  if (live && !r.done) for (const f of T.foods) if (!f.off && Math.abs(f.x - r.x) < 150 && Math.hypot(f.x - r.x - s.hx * .6, f.y - r.y + s.r * .4) < s.r + 34 + s.H.reach) {
    if (s.H.eats.includes(f.k)) { f.off = 7; r.boost = Math.min(4.5, Math.max(r.boost, 0) + 2.1); r.stam = 1; r.eaten++; emit(w, 'eat', { r, f }); } else if (!r.bot && !r['no' + f.k]) { r['no' + f.k] = 1; emit(w, 'nofood', { r, f }); }
  }
  // Rescue anyone who is truly stuck
  if (live && !r.done) {
    if (go && Math.abs(r.x - r.mark) < 26) r.still += dt; else { r.still = 0; r.mark = r.x; }
    if (r.still > 4) { const x = r.x + 170; let y = surfY(T.G, x); r.x = x; r.y = y - 190; r.vx = 120; r.vy = 0; r.a = 0; r.still = 0; r.mark = x; r.saved = (r.saved || 0) + 1; emit(w, 'save', { r }); }
    if (r.x >= T.finish) { r.done = w.t; r.place = ++w.fin; emit(w, 'finish', { r }); }
  }
}
function step(w, dt = STEP) {
  const T = w.track, R = w.racers; w.t += dt;
  if (!R[0].bot) for (const r of R) if (r.bot) { const d = r.x - R[0].x; r.band = d > 700 ? .9 : d > 250 ? .96 : d < -900 ? 1.18 : d < -300 ? 1.09 : 1; }
  for (const r of R) stepRacer(w, r, dt);
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { // racers shove each other, the heavy one wins
    const a = R[i], b = R[j]; if (a.done || b.done || w.t < 0) continue; const dx = b.x - a.x, dy = b.y - a.y, min = (a.s.hx + b.s.hx) * .7 + (a.s.r + b.s.r) * .4;
    if (Math.abs(dy) > (a.s.r + b.s.r) * .9 || Math.abs(dx) > min) continue; const k = Math.sign(dx || 1), push = (min - Math.abs(dx)) * 16, M = a.s.m + b.s.m;
    for (const [p, q, d] of [[a, b, -k], [b, a, k]]) { p.vx += d * push * q.s.m / M * dt * 6; if (q.charge > 0 && p.safe !== undefined ? p.safe <= 0 : q.charge > 0) { if (hurt(w, p, q, 'butt', .8)) { p.vx = d * 260; p.vy = -330; p.off = .15; } } }
  }
  for (const k of T.rocks) {
    if (k.off) continue; k.vy += GRAV * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.vx / k.r * dt;
    const h = hitSolid(T, k.x, k.y, k.r); if (h) { const vn = k.vx * h[0] + k.vy * h[1]; k.x += h[0] * h[2]; k.y += h[1] * h[2]; if (vn < 0) { k.vx -= 1.25 * vn * h[0]; k.vy -= 1.25 * vn * h[1]; } k.vx -= k.vx * 1.6 * dt; }
    for (const r of R) for (const ox of [-r.s.hx, 0, r.s.hx]) {
      const cx = r.x + ox * Math.cos(r.a), cy = r.y + ox * Math.sin(r.a), dx = k.x - cx, dy = k.y - cy, d = Math.hypot(dx, dy) || 1, min = k.r + r.s.r; if (d >= min || k.off) continue;
      if (r.charge > 0 || r.s.B.smash && Math.abs(r.vx) > 90) { k.off = 1; emit(w, 'smash', { r, k }); break; }
      const nx = dx / d, ny = dy / d, m = 1.6, M = m + r.s.m, vn = (k.vx - r.vx) * nx + (k.vy - r.vy) * ny; k.x += nx * (min - d) * r.s.m / M; k.y += ny * (min - d) * r.s.m / M; r.x -= nx * (min - d) * m / M; r.y -= ny * (min - d) * m / M;
      if (vn < 0) { const J = -1.1 * vn / (1 / m + 1 / r.s.m); k.vx += J * nx / m; k.vy += J * ny / m; r.vx -= J * nx / r.s.m; r.vy -= J * ny / r.s.m; if (ny > .5) r.coy = .1; }
    }
  }
  for (const p of w.shots) {
    p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > surfY(T.G, clamp(p.x, -800, T.end))) p.t = 0;
    for (const o of R) if (p.t > 0 && o !== p.by && !o.done && Math.hypot(o.x - p.x, o.y - p.y) < o.s.r + o.s.hx * .6 + 12) { p.t = 0; if (!o.s.B.immune) { o.poison = 3.5; o.boost = 0; } emit(w, 'hit', { r: o, by: p.by, kind: o.s.B.immune ? 'immune' : 'venom' }); }
  }
  w.shots = w.shots.filter(p => p.t > 0);
  for (const p of w.peels) {
    p.t -= dt; p.age += dt; const f = footing(w, { drop: 0 }, p.x, p.y - 6); p.vy += GRAV * dt; p.y += p.vy * dt; if (f && p.y >= f.y) { p.y = f.y; p.vy = 0; }
    for (const o of R) if (p.t > 0 && !o.done && (o !== p.by || p.age > 2) && Math.abs(o.x - p.x) < o.s.hx + 8 && Math.abs(o.y + o.s.r + 16 - p.y) < 34) { p.t = 0; if (hurt(w, o, p.by, 'peel', .55)) { o.slip = .9; o.w = -5; } }
  }
  w.peels = w.peels.filter(p => p.t > 0);
  for (const p of w.ice) p.t -= dt; w.ice = w.ice.filter(p => p.t > 0);
  for (const p of T.parts) if (p.off > 0 && (p.off -= dt) <= 0) { // comes back as a different part, so racers do not all turn into the same animal
    p.off = 0; const pool = p.lvl === 2 ? [...ANIMALS].sort((a, b) => limbFor(p.slot, b, p.land) - limbFor(p.slot, a, p.land)).slice(0, 4) : ANIMALS; p.id = pick(w.s, pool.filter(a => a !== p.id));
  }
  for (const f of T.foods) if (f.off > 0) f.off = Math.max(0, f.off - dt);
}
const standing = w => [...w.racers].sort((a, b) => (a.done || 1e9) - (b.done || 1e9) || b.x - a.x);

globalThis.Core = { rnd, pick, clamp, ANIMALS, SLOTS, FOODS, LAND, PARTS, HEADS, BODIES, FRONT, HIND, CHUNKS, TRACKS, nameOf, specOf, randomBuild, rate, withPart, setPart, makeTrack, surfY, footing, newRace, step, standing, STEP, WAIT };
})();
