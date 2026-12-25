// All drawing. Every part is drawn in the colours of the body it is attached to, so a mixed animal still looks like one animal.
const Art = (() => {
// base, light (belly, muzzle), dark (markings), size on the page
const SKIN = {
  cheetah: ['#efac3d', '#fde6b3', '#5b3517', 1], eagle: ['#94603c', '#f1e1c9', '#4d2e1b', .86], croc: ['#5d9e4c', '#d3e79c', '#2c5a33', 1.12], snake: ['#e2604a', '#ffd9a6', '#7e2130', .84],
  kangaroo: ['#cc8052', '#f6d9b8', '#6d3a21', 1], elephant: ['#8f9fbb', '#cfd8e8', '#4d5a78', 1.16], frog: ['#2f9ccf', '#c6f0ee', '#174f79', .84], goat: ['#e6d8c2', '#fffaf0', '#7a6650', .96],
};
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const pal = k => { const [b, l, d] = SKIN[k]; return { b, l, d, m: mix(b, d, .22), far: mix(b, d, .4) }; };
const E = (x, y, rx, ry, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry ?? rx}" fill="${f}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, r = 5) => E(x, y, r, r, '#1d1a22') + E(x + r * .35, y - r * .4, r * .35, r * .35, '#fff');

/* ---------- heads: the neck joins at 0,0 and the face looks right ---------- */
const HEAD = {
  cheetah: c => L('M-14,14 L20,-24', c.b, 42) + E(14, -56, 11, 12, c.b) + E(14, -55, 5, 6, c.d) + E(30, -34, 30, 27, c.b) + E(52, -24, 17, 13, c.l) + P('M60,-36 Q72,-36 68,-28 Q62,-24 58,-30Z', c.d) + L('M64,-26 Q62,-17 50,-17', c.d, 3) + eye(38, -40) + L('M43,-34 Q46,-26 44,-18', c.d, 3.5) + [[20, -48], [8, -36], [18, -28], [2, -16], [14, -10]].map(p => E(...p, 3.6, 3.2, c.d)).join(''),
  eagle: c => P('M-32,10 Q-14,-30 6,-52 Q-4,-62 -14,-60 Q8,-74 34,-64 Q56,-54 52,-30 Q46,-8 26,2 Q14,20 2,28Z', c.l) + L('M-20,14 L-10,2 M-6,20 L2,8 M8,14 L14,4', c.b, 6) + P('M46,-52 Q80,-52 76,-14 Q66,-28 46,-26Z', '#f5b321') + L('M48,-38 L62,-36', '#b8780b', 2.5) + eye(36, -44, 6) + L('M26,-56 L46,-49', c.d, 5),
  croc: c => L('M-16,12 L14,-14', c.b, 46) + P('M0,-34 Q14,-52 34,-42 L104,-28 Q118,-24 116,-14 L20,-8Z', c.b) + P('M10,-8 L112,-10 Q112,4 98,4 L30,12 Q12,12 4,4Z', c.m) + P('M40,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10z', '#fff') + E(24, -42, 12, 11, c.b) + eye(27, -43, 5.5) + E(106, -25, 3.5, 2.5, c.d) + [[52, -31], [68, -28], [84, -25]].map(p => E(...p, 3, 2.4, c.m)).join(''),
  snake: c => L('M-18,14 C24,16 -14,-40 26,-46', c.b, 34) + L('M66,-40 L86,-38 M86,-38 L95,-45 M86,-38 L95,-32', '#d3254a', 4) + P('M8,-52 Q26,-74 54,-62 Q76,-52 70,-40 Q50,-24 22,-28 Q6,-34 8,-52Z', c.b) + P('M24,-31 Q50,-28 70,-41 Q66,-30 48,-26 Q34,-24 24,-31Z', c.l) + P('M56,-35 l3,11 l4,-13z', '#fff') + E(44, -52, 7, 7, '#ffe14d') + E(45, -52, 2.4, 6.4, '#1d1a22') + L('M34,-62 L52,-59', c.d, 4) + L('M-6,8 L6,18 M-4,-12 L12,-8 M0,-34 L10,-22', c.d, 6),
  kangaroo: c => E(10, -76, 9, 26, c.b, -16) + E(10, -74, 4, 18, c.l, -16) + E(28, -78, 9, 26, c.b, 8) + E(28, -76, 4, 18, c.l, 8) + L('M-16,14 L18,-26', c.b, 34) + E(28, -40, 25, 21, c.b, 18) + E(52, -28, 20, 13, c.b, 20) + E(56, -22, 14, 8, c.l, 18) + E(68, -28, 7, 6, c.d) + L('M64,-17 Q56,-13 48,-18', c.d, 3) + eye(36, -44),
  elephant: c => L('M62,-24 C96,-16 72,30 98,36', c.b, 22) + L('M70,-8 l12,-4 M74,6 l12,-2 M78,18 l12,-5', c.m, 3.5) + L('M-14,8 L22,-24', c.b, 58) + E(34, -34, 38, 36, c.b) + P('M54,-6 Q66,14 88,2 Q74,0 68,-12Z', '#fff6df') + E(4, -28, 29, 38, c.m, -8) + E(5, -26, 20, 28, c.l, -8) + eye(48, -42),
  frog: c => L('M-14,8 L16,-10', c.b, 46) + E(16, -44, 14, 14, c.b) + E(48, -44, 14, 14, c.b) + E(30, -20, 44, 27, c.b) + P('M-6,-10 Q34,10 73,-16 Q66,10 32,10 Q2,10 -6,-10Z', c.l) + L('M-2,-14 Q34,4 72,-18', c.d, 3.5) + E(18, -46, 9, 9, '#fff') + E(50, -46, 9, 9, '#fff') + E(20, -46, 4.5, 6, '#1d1a22') + E(52, -46, 4.5, 6, '#1d1a22') + E(66, -26, 2, 2, c.d) + E(2, -24, 6, 4.5, c.d) + E(34, -32, 5, 3.6, c.d),
  goat: c => L('M20,-58 C10,-88 -22,-84 -26,-58', '#8a7358', 11) + L('M8,-76 l-3,8 M-6,-79 l1,9 M-18,-72 l6,6', '#cbb492', 3) + L('M-16,14 L18,-28', c.b, 36) + P('M44,-10 Q50,16 38,24 Q34,8 32,-8Z', c.l) + E(32, -38, 26, 22, c.b, 28) + E(52, -20, 16, 13, c.b, 30) + E(57, -16, 11, 9, c.l, 30) + E(6, -40, 17, 7, c.m, -14) + L('M58,-6 Q52,-4 48,-8', c.d, 3) + E(64, -20, 2.5, 2.5, c.d) + E(38, -44, 7, 6, '#ffd75e') + `<rect x="33" y="-46" width="10" height="4" rx="1.5" fill="#1d1a22"/>`,
};

/* ---------- bodies: centred on 0,0, with the joints ---------- */
const J = { cheetah: [62, -10, 56, 10, -56, 8], eagle: [44, -16, 26, -4, -26, 16], croc: [74, -4, 58, 14, -56, 14], snake: [68, -4, 48, 4, -48, 6], kangaroo: [46, -18, 36, -2, -30, 12], elephant: [70, -22, 54, 10, -54, 10], frog: [40, -10, 32, 8, -32, 8], goat: [52, -18, 42, 10, -44, 10] };
const BODY = {
  cheetah: c => L('M-70,-10 C-108,-10 -100,-58 -128,-60', c.b, 13) + L('M-118,-56 L-128,-60', c.d, 14) + L('M-108,-38 l-10,4', c.d, 6) + P('M-78,0 Q-78,-34 -44,-32 Q0,-22 46,-36 Q80,-36 80,-4 Q74,32 40,30 Q0,16 -44,30 Q-78,30 -78,0Z', c.b) + P('M-30,25 Q4,12 42,30 Q12,30 -30,25Z', c.l) + [[-58, -14], [-40, -20], [-48, 2], [-24, -14], [-28, 8], [-6, -16], [-8, 4], [12, -20], [14, 0], [32, -24], [34, -4], [52, -18], [54, 6], [30, 14], [-64, 6]].map(p => E(...p, 5, 4.2, c.d)).join(''),
  eagle: c => P('M-44,-6 L-108,8 L-100,20 L-112,26 L-96,34 L-40,24Z', c.m) + L('M-60,8 L-100,12 M-58,16 L-100,26', c.d, 3) + P('M-60,8 Q-50,-34 10,-40 Q58,-42 60,-8 Q56,34 6,38 Q-46,38 -60,8Z', c.b) + P('M60,-12 Q56,34 6,38 Q30,16 34,-18Z', c.l) + [[-34, 0], [-14, 6], [-24, 18], [-4, 22], [-12, -10], [8, -6], [12, 12]].map(([x, y]) => L(`M${x - 7},${y} q7,9 14,0`, c.d, 3)).join(''),
  croc: c => P('M-60,-26 Q-120,-14 -158,24 Q-110,30 -60,28Z', c.b) + [-140, -122, -104, -84, -62, -40, -18, 4, 26, 48].map((x, i) => P(`M${x - 11},${i < 4 ? 18 - i * 10 : -24} l11,-${i < 4 ? 14 : 17} l11,${i < 4 ? 8 : 14}z`, c.d)).join('') + P('M-96,4 Q-90,-32 -30,-34 Q50,-40 90,-14 Q98,14 70,28 Q0,42 -70,30 Q-96,22 -96,4Z', c.b) + P('M-80,26 Q0,24 82,16 Q74,30 60,32 Q0,42 -70,30Z', c.l) + [[-56, -8], [-30, -14], [-34, 6], [-6, -8], [-10, 12], [18, -16], [16, 6], [42, -12], [40, 10]].map(p => E(...p, 6, 4, c.m)).join(''),
  snake: c => L('M-70,2 C-104,6 -96,-34 -122,-32 S-136,-52 -128,-60', c.b, 17) + P('M-86,2 Q-80,-24 -30,-20 Q20,-34 66,-24 Q88,-16 86,2 Q80,24 40,22 Q0,12 -40,24 Q-82,26 -86,2Z', c.b) + P('M-60,24 Q-20,8 40,22 Q0,26 -60,24Z', c.l) + [-62, -36, -10, 16, 42].map(x => L(`M${x},-20 q8,20 0,38`, c.d, 9)).join('') + L('M-92,-8 l-10,-4 M-112,-36 l2,8', c.d, 6),
  kangaroo: c => P('M-40,-12 Q-86,0 -140,40 Q-138,52 -124,50 Q-80,34 -30,34Z', c.b) + P('M-60,10 Q-56,-34 -4,-42 Q50,-52 62,-18 Q66,20 24,36 Q-18,48 -46,38 Q-60,30 -60,10Z', c.b) + P('M58,-6 Q54,28 20,37 Q0,40 -10,38 Q30,22 36,-8Z', c.l) + L('M4,20 Q24,30 44,10', c.d, 3.5),
  elephant: c => L('M-84,-10 Q-108,6 -102,34', c.b, 8) + E(-102, 38, 6, 9, c.d) + P('M-96,6 Q-96,-56 -20,-58 Q60,-64 90,-24 Q100,20 70,44 Q0,56 -70,46 Q-96,34 -96,6Z', c.b) + P('M-70,46 Q0,34 72,42 Q0,58 -70,46Z', c.l) + L('M-70,-20 q8,8 2,18 M-40,-34 q10,2 14,-4 M20,-38 q10,4 16,-2 M-10,10 q8,6 16,0 M-60,16 q8,4 14,-2', c.m, 4),
  frog: c => P('M-60,14 Q-56,-28 0,-36 Q50,-40 58,-8 Q58,28 16,34 Q-44,40 -60,14Z', c.b) + P('M58,-2 Q56,28 16,34 Q-30,38 -46,30 Q20,24 58,-2Z', c.l) + [[-36, -6, 9], [-16, -20, 7], [-10, 4, 8], [10, -14, 9], [30, -22, 6], [32, 0, 6]].map(([x, y, r]) => E(x, y, r, r * .8, c.d)).join(''),
  goat: c => P('M-60,-16 Q-84,-26 -84,-44 Q-64,-44 -50,-28Z', c.b) + P('M-70,0 Q-70,-38 -30,-38 Q30,-42 62,-34 Q76,-4 62,20 l-8,14 l-8,-10 l-10,14 l-10,-11 l-10,13 l-12,-12 l-11,13 l-11,-13 l-12,12 l-11,-13 l-12,10 Q-70,18 -70,0Z', c.b) + L('M-46,-14 q6,8 14,2 M-20,-22 q6,8 14,2 M6,-12 q6,8 14,2 M30,-24 q6,8 14,2 M-30,8 q6,8 14,2 M20,10 q6,8 14,2', c.m, 4),
};

/* ---------- limbs: the joint is at 0,0 and the ground is at y=72 ---------- */
const toes = (x, y, c, n = 3) => Array.from({ length: n }, (_, i) => L(`M${x + 2 + i * 6},${y - 5} v5`, c, 2.4)).join('');
const FRONT = {
  cheetah: c => L('M0,0 L10,34', c.b, 25) + L('M10,34 L4,64', c.b, 15) + P('M-6,72 Q-6,58 8,58 Q24,60 24,72Z', c.b) + toes(8, 71, c.d, 2) + E(4, 14, 4, 3.4, c.d) + E(12, 30, 3.4, 3, c.d),
  eagle: c => P('M14,14 Q-2,-30 -34,-92 Q-46,-104 -52,-88 Q-66,-98 -70,-80 Q-86,-84 -84,-66 Q-100,-66 -92,-48 Q-106,-42 -92,-28 Q-98,-14 -80,-8 Q-50,18 -6,24Z', c.m) + P('M14,14 Q-6,-26 -30,-58 Q-54,-50 -62,-22 Q-40,12 -6,20Z', c.b) + L('M-36,-78 L-24,-44 M-60,-70 L-40,-38 M-78,-46 L-52,-24 M-80,-22 L-52,-8', c.d, 3.5),
  croc: c => L('M0,0 L-12,34 L4,60', c.b, 26) + P('M-12,72 Q-10,56 6,56 L32,66 L34,72Z', c.b) + P('M20,72 l8,-8 l8,8z M8,72 l6,-7 l7,7z', '#fff6df') + E(-6, 28, 5, 4, c.m),
  snake: c => L('M0,0 C36,16 34,60 2,62 C-24,62 -22,34 0,36', c.b, 20) + L('M22,20 l12,-7 M20,52 l10,9 M-8,54 l-6,10', c.d, 6),
  kangaroo: c => L('M0,0 L16,24 L38,14', c.b, 15) + E(44, 8, 14, 13, '#e23b4e') + E(37, 16, 6, 6, '#e23b4e') + L('M30,12 L38,24', '#fff', 5),
  elephant: c => P('M-20,-8 L20,-8 L20,62 Q22,72 10,72 L-14,72 Q-22,72 -20,62Z', c.b) + E(16, 69, 4, 4, c.l) + E(6, 69, 4, 4, c.l) + E(-5, 69, 4, 4, c.l) + L('M-10,34 h16 M-8,44 h16', c.m, 3.5),
  frog: c => L('M0,0 L14,30 L6,60', c.b, 14) + P('M-10,72 L2,54 L14,60 L34,72Z', c.l) + [[-10, 69], [6, 69], [20, 69], [34, 69]].map(p => E(...p, 5, 4, c.b)).join('') + L('M6,58 L-8,68 M6,58 L8,68 M6,58 L30,68', c.b, 4),
  goat: c => P('M-14,-6 L16,-6 L13,24 l-6,8 l-5,-6 l-6,7 l-6,-8Z', c.b) + L('M2,24 L2,58', c.b, 11) + P('M-7,58 L12,58 L15,72 L-8,72Z', c.d) + L('M5,64 V72', c.l, 2),
};
const HIND = {
  cheetah: c => E(-2, 6, 25, 27, c.b) + L('M2,16 L-18,42 L-8,64', c.b, 15) + P('M-18,72 Q-16,58 -4,58 Q12,60 12,72Z', c.b) + toes(-4, 71, c.d, 2) + [[-10, -4], [6, 4], [-4, 14]].map(p => E(...p, 4, 3.6, c.d)).join(''),
  eagle: c => P('M-20,-12 Q22,-16 18,18 L6,42 l-6,-6 l-6,8 l-5,-9 Q-24,16 -20,-12Z', c.b) + L('M2,36 L2,62 M2,62 L24,70 M2,62 L6,71 M2,62 L-14,70', '#f5b321', 8) + L('M24,70 l5,1 M6,71 l4,1 M-14,70 l-5,1', '#4a3520', 4),
  croc: c => E(-2, 8, 26, 22, c.b) + L('M-4,16 L-22,40 L-8,62', c.b, 23) + P('M-24,72 Q-20,56 -4,56 L26,66 L28,72Z', c.b) + P('M14,72 l8,-8 l8,8z M2,72 l6,-7 l7,7z', '#fff6df') + E(-8, 4, 5, 4, c.m),
  snake: c => L('M0,0 C28,22 20,62 -10,62 C-36,62 -30,38 -46,30', c.b, 19) + L('M14,20 l12,-6 M8,52 l9,9 M-24,54 l-4,9', c.d, 6) + [[-48, 24, 9], [-52, 14, 7], [-55, 6, 5]].map(([x, y, r]) => E(x, y, r, r * .8, '#f2c96b')).join(''),
  kangaroo: c => E(0, 6, 31, 28, c.b, 24) + L('M10,22 L-24,44', c.b, 19) + L('M-24,44 L-18,64', c.b, 14) + P('M-26,72 Q-28,56 -10,58 L34,62 Q42,66 40,72Z', c.b) + L('M28,66 h8 M18,65 h4', c.d, 3),
  elephant: c => P('M-24,-10 L20,-10 L18,62 Q20,72 8,72 L-16,72 Q-24,72 -22,62Z', c.b) + E(14, 69, 4, 4, c.l) + E(4, 69, 4, 4, c.l) + E(-7, 69, 4, 4, c.l) + L('M-12,30 h16 M-14,40 h16', c.m, 3.5),
  frog: c => E(4, 6, 30, 17, c.b, 22) + L('M22,18 L-22,40', c.b, 17) + L('M-22,40 L-4,64', c.b, 12) + P('M-16,72 L-6,58 L10,60 L34,72Z', c.l) + L('M-4,62 L-14,69 M-4,62 L10,69 M-4,62 L32,69', c.b, 5) + E(8, 2, 6, 4.5, c.d) + E(-8, 34, 5, 4, c.d),
  goat: c => P('M-22,-12 L20,-10 L14,18 l-8,12 l-6,-6 l-8,8 l-6,-10 Q-24,10 -22,-12Z', c.b) + L('M-4,22 L-14,42 L-6,60', c.b, 11) + P('M-14,58 L4,58 L7,72 L-15,72Z', c.d) + L('M-3,64 V72', c.l, 2),
};
const LIMB = { front: FRONT, hind: HIND };
const at = (x, y, g, more = '') => `<g transform="translate(${x} ${y})${more}">${g}</g>`;

// A whole animal from four parts. Everything takes its colour and size from the body.
function animal(parts, scale = 1) {
  const c = pal(parts.body), f = { ...c, b: c.far, l: c.m, m: c.d }, [nx, ny, fx, fy, hx, hy] = J[parts.body], k = SKIN[parts.body][3] * scale, g = 72 + hy;
  // Wings and boxing arms do not touch the ground, so that animal rears up on its hind limbs.
  const up = parts.front === 'eagle' ? -13 : parts.front === 'kangaroo' ? -17 : 0, drop = hy - fy;
  const fr = (p, x) => at(fx + x, fy + (up ? 0 : drop), FRONT[parts.front](p));
  const torso = fr(f, 16) + BODY[parts.body](c) + (parts.front === 'eagle' ? '' : fr(c, 0)) + at(nx, ny, HEAD[parts.head](c), up ? ` rotate(${-up * .8})` : '') + (parts.front === 'eagle' ? fr(c, -6) : '');
  return `<g transform="scale(${k}) translate(0 ${-g})">${at(hx + 18, hy, HIND[parts.hind](f))}<g transform="rotate(${up} ${hx} ${hy})">${torso}</g>${at(hx, hy, HIND[parts.hind](c))}</g>`;
}
const pic = (parts, cls = '') => `<svg class="pic ${cls}" viewBox="-190 -258 390 274" aria-hidden="true"><ellipse cx="0" cy="2" rx="105" ry="9" fill="#0002"/>${animal(parts)}</svg>`;
const BOX = { head: '-44 -112 168 160', body: '-162 -84 262 148', front: '-52 -26 114 106', hind: '-66 -36 122 116' };
const box = (k, a) => k === 'front' && a === 'eagle' ? '-112 -112 140 146' : k === 'front' && a === 'kangaroo' ? '-34 -26 114 74' : BOX[k];
const part = (k, a) => `<svg class="pic" viewBox="${box(k, a)}" aria-hidden="true">${{ head: HEAD, body: BODY, ...LIMB }[k][a](pal(a))}</svg>`;

/* ---------- small signs ---------- */
// A plain animal with one part picked out, used wherever the game means "a head", "hind limbs" and so on
const sign = (k, on = '#e0304e', off = '#2b234033') => { const f = p => p === k ? on : off; return `<path d="M-19,2 L-22,18" stroke="${f('hind')}" stroke-width="8" stroke-linecap="round"/><path d="M-10,4 L-10,18" stroke="${f('hind')}" stroke-width="8" stroke-linecap="round"/><path d="M6,4 L6,18 M15,2 L17,18" stroke="${f('front')}" stroke-width="8" stroke-linecap="round"/><rect x="-27" y="-11" width="46" height="19" rx="9.5" fill="${f('body')}"/><path d="M14,-8 L16,-22 L22,-17 L34,-15 Q37,-6 26,-4 L20,2Z" fill="${f('head')}"/>`; };
const icon = (k, box = '-30 -26 70 50') => `<svg class="ico" viewBox="${box}" aria-hidden="true">${sign(k)}</svg>`;
const fruit = P('M0,-10 C-22,-24 -28,8 -10,20 Q-4,23 0,19 Q4,23 10,20 C28,8 22,-24 0,-10Z', '#e0304e') + L('M0,-10 Q0,-20 5,-24', '#5b3517', 4) + E(12, -21, 9, 4.5, '#3f9a45', -20) + E(-10, -3, 3.5, 6, '#ffffff88', 20);
const meat = L('M10,8 L22,20', '#fffaf0', 8) + E(24, 17, 5, 5, '#fffaf0') + E(19, 23, 5, 5, '#fffaf0') + E(-4, -5, 20, 16, '#a8432c', 42) + E(-8, -9, 10, 7, '#d4755a', 42);
const flask = P('M-7,-24 H7 V-8 L21,16 Q23,24 14,24 H-14 Q-23,24 -21,16 L-7,-8Z', '#fff') + P('M-14,4 H14 L21,16 Q23,24 14,24 H-14 Q-23,24 -21,16Z', '#8b4fd0') + E(-5, 14, 4, 4, '#d9bcf7') + E(6, 9, 3, 3, '#d9bcf7') + L('M-10,-25 H10', '#2b2340', 5);
const flag = L('M-14,26 V-26', '#2b2340', 5) + [0, 1, 2, 3].flatMap(x => [0, 1, 2].map(y => `<rect x="${-12 + x * 9}" y="${-25 + y * 9}" width="9" height="9" fill="${(x + y) % 2 ? '#fff' : '#2b2340'}"/>`)).join('');
const die = (n, x = 0) => `<g transform="translate(${x} 0)"><rect x="2" y="2" width="56" height="56" rx="12" fill="#fff" stroke="#2b2340" stroke-width="4"/>${{ 1: [[30, 30]], 2: [[17, 17], [43, 43]], 3: [[16, 16], [30, 30], [44, 44]], 4: [[17, 17], [43, 17], [17, 43], [43, 43]], 5: [[16, 16], [44, 16], [30, 30], [16, 44], [44, 44]], 6: [[17, 15], [43, 15], [17, 30], [43, 30], [17, 45], [43, 45]] }[n].map(([a, b]) => E(a, b, 5.5, 5.5, '#2b2340')).join('')}</g>`;
const dice = a => `<svg class="dice" viewBox="0 0 ${a.length * 68 - 8} 60" role="img" aria-label="Rolled ${a.join(' and ')}">${a.map((n, i) => die(n, i * 68)).join('')}</svg>`;
return { SKIN, animal, pic, part, sign, icon, fruit, meat, flask, flag, dice };
})();
if (typeof module !== 'undefined') module.exports = Art;
