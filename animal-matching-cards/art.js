// All drawing. Every part is drawn in the colours of the body it is attached to, so a mixed animal still looks like one animal.
const Art = (() => {
// base, light (belly, muzzle), dark (markings), size on the page
const SKIN = {
  cheetah: ['#efac3d', '#fde6b3', '#5b3517', 1], eagle: ['#94603c', '#f1e1c9', '#4d2e1b', .86], croc: ['#5d9e4c', '#d3e79c', '#2c5a33', 1.12], hippo: ['#9c7bb5', '#e9d3ea', '#55396e', 1.1],
  kangaroo: ['#cc8052', '#f6d9b8', '#6d3a21', 1], elephant: ['#8f9fbb', '#cfd8e8', '#4d5a78', 1.16], frog: ['#2f9ccf', '#c6f0ee', '#174f79', .84], goat: ['#e6d8c2', '#fffaf0', '#7a6650', .96],
  shark: ['#48638f', '#eef4fa', '#233552', 1.06], monkey: ['#6b4337', '#f3cfa4', '#331d18', .96], turtle: ['#a9c244', '#eef3b8', '#6a4a24', 1.06], rabbit: ['#f0a3ba', '#fff1f5', '#9c4766', .84],
  giraffe: ['#f4cf57', '#fff3c9', '#a9632a', 1], penguin: ['#465069', '#fbfbf7', '#1b2030', .9], fox: ['#d9452b', '#fff4ea', '#4a1c1c', .9], zebra: ['#dcdde3', '#ffffff', '#2b2a35', 1],
};
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const pal = k => { const [b, l, d] = SKIN[k]; return { b, l, d, m: mix(b, d, .22), far: mix(b, d, .4) }; };
const E = (x, y, rx, ry, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry ?? rx}" fill="${f}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, r = 5) => E(x, y, r, r, '#1d1a22') + E(x + r * .35, y - r * .4, r * .35, r * .35, '#fff');

/* ---------- necks: drawn behind the body, so only the part above the back shows ---------- */
const NECK = {
  cheetah: c => L('M-14,14 L20,-24', c.b, 42) + E(2, -16, 3.6, 3.2, c.d) + E(14, -10, 3.6, 3.2, c.d),
  eagle: c => P('M-32,10 Q-14,-30 6,-52 L48,-24 Q44,-6 26,2 Q14,20 2,28Z', c.l) + L('M-20,14 L-10,2 M-6,20 L2,8 M8,14 L14,4', c.b, 6),
  croc: c => L('M-16,12 L14,-14', c.b, 46),
  kangaroo: c => L('M-16,14 L18,-26', c.b, 34),
  elephant: c => L('M-14,8 L22,-24', c.b, 58),
  frog: c => L('M-14,8 L16,-10', c.b, 46),
  goat: c => L('M-16,14 L18,-28', c.b, 36),
  shark: c => L('M-16,8 L14,-14', c.b, 52),
  monkey: c => L('M-14,14 L18,-22', c.b, 34),
  turtle: c => L('M-18,14 Q12,14 18,-26', c.b, 28) + L('M-6,8 l10,8 M4,-4 l12,6', c.m, 4),
  rabbit: c => L('M-14,14 L16,-20', c.b, 34),
  giraffe: c => L('M-12,14 L22,-70', c.b, 28) + [[-8, 4, 8, 7], [8, -14, 7, 8], [0, -32, 7, 8], [18, -48, 7, 8]].map(p => E(...p, c.d)).join(''),
  penguin: c => L('M-14,12 L14,-22', c.b, 44),
  zebra: c => P('M-38,8 L-34,-8 L-40,-12 L-26,-24 L-30,-32 L-14,-42 L-16,-52 L-2,-58 L0,-72 L14,-68 L26,-62 L-6,4Z', c.d) + L('M-14,14 L16,-40', c.b, 36) + L('M-24,2 L0,12 M-16,-14 L10,-4 M-6,-30 L12,-23', c.d, 6),
  hippo: c => L('M-14,8 L16,-20', c.b, 56),
  fox: c => L('M-14,14 L16,-24', c.b, 36),
};
/* ---------- heads, without the neck: the neck joins the body at 0,0 and the face looks right ---------- */
const HEAD = {
  cheetah: c => E(14, -56, 11, 12, c.b) + E(14, -55, 5, 6, c.d) + E(30, -34, 30, 27, c.b) + E(52, -24, 17, 13, c.l) + P('M60,-36 Q72,-36 68,-28 Q62,-24 58,-30Z', c.d) + L('M64,-26 Q62,-17 50,-17', c.d, 3) + eye(38, -40) + L('M43,-34 Q46,-26 44,-18', c.d, 3.5) + [[20, -48], [8, -36], [18, -28]].map(p => E(...p, 3.6, 3.2, c.d)).join(''),
  eagle: c => P('M-14,-60 Q8,-74 34,-64 Q56,-54 52,-30 Q46,-11 26,-11 Q2,-11 -2,-32 Q0,-48 -14,-60Z', c.l) + P('M46,-52 Q80,-52 76,-14 Q66,-28 46,-26Z', '#f5b321') + L('M48,-38 L62,-36', '#b8780b', 2.5) + eye(36, -44, 6) + L('M26,-56 L46,-49', c.d, 5),
  croc: c => E(16, -17, 15, 18, c.b) + P('M0,-34 Q14,-52 34,-42 L104,-28 Q118,-24 116,-14 L20,-8Z', c.b) + P('M10,-8 L112,-10 Q112,4 98,4 L30,12 Q12,12 4,4Z', c.m) + P('M40,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10 l6,10 l6,-10z', '#fff') + E(24, -42, 12, 11, c.b) + eye(27, -43, 5.5) + E(106, -25, 3.5, 2.5, c.d) + [[52, -31], [68, -28], [84, -25]].map(p => E(...p, 3, 2.4, c.m)).join(''),
  kangaroo: c => E(10, -76, 9, 26, c.b, -16) + E(10, -74, 4, 18, c.l, -16) + E(28, -78, 9, 26, c.b, 8) + E(28, -76, 4, 18, c.l, 8) + E(28, -40, 25, 21, c.b, 18) + E(52, -28, 20, 13, c.b, 20) + E(56, -22, 14, 8, c.l, 18) + E(68, -28, 7, 6, c.d) + L('M64,-17 Q56,-13 48,-18', c.d, 3) + eye(36, -44),
  elephant: c => L('M62,-24 C96,-16 72,30 98,36', c.b, 22) + L('M70,-8 l12,-4 M74,6 l12,-2 M78,18 l12,-5', c.m, 3.5) + E(34, -34, 38, 36, c.b) + P('M54,-6 Q66,14 88,2 Q74,0 68,-12Z', '#fff6df') + E(4, -28, 29, 38, c.m, -8) + E(5, -26, 20, 28, c.l, -8) + eye(48, -42),
  frog: c => E(16, -44, 14, 14, c.b) + E(48, -44, 14, 14, c.b) + E(30, -20, 44, 27, c.b) + P('M-6,-10 Q34,10 73,-16 Q66,10 32,10 Q2,10 -6,-10Z', c.l) + L('M-2,-14 Q34,4 72,-18', c.d, 3.5) + E(18, -46, 9, 9, '#fff') + E(50, -46, 9, 9, '#fff') + E(20, -46, 4.5, 6, '#1d1a22') + E(52, -46, 4.5, 6, '#1d1a22') + E(66, -26, 2, 2, c.d) + E(2, -24, 6, 4.5, c.d) + E(34, -32, 5, 3.6, c.d),
  goat: c => L('M20,-58 C10,-88 -22,-84 -26,-58', '#8a7358', 11) + L('M8,-76 l-3,8 M-6,-79 l1,9 M-18,-72 l6,6', '#cbb492', 3) + P('M44,-10 Q50,16 38,24 Q34,8 32,-8Z', c.m) + E(32, -38, 26, 22, c.b, 28) + E(52, -20, 16, 13, c.b, 30) + E(57, -16, 11, 9, c.l, 30) + E(6, -40, 17, 7, c.m, -14) + L('M58,-6 Q52,-4 48,-8', c.d, 3) + E(64, -20, 2.5, 2.5, c.d) + E(38, -44, 7, 6, '#ffd75e') + `<rect x="33" y="-46" width="10" height="4" rx="1.5" fill="#1d1a22"/>`,
  shark: c => P('M-14,-30 Q14,-62 56,-52 Q96,-44 112,-26 Q100,-14 70,-12 L10,2 Q-12,-4 -14,-30Z', c.b) + P('M14,-2 Q40,-20 104,-20 Q92,-12 78,-10 Q74,12 36,16 Q16,14 14,-2Z', c.l) + P('M46,-12 Q66,-16 86,-15 Q76,4 50,4 Q44,-4 46,-12Z', '#7d1f33') + P('M47,-13 l5,9 l6,-10 l5,9 l6,-10 l5,9 l5,-9z M52,4 l4,-7 l5,6 l4,-7 l5,5z', '#fff') + eye(56, -34, 5.5) + L('M48,-45 L64,-41', c.d, 4) + L('M8,-26 q-6,10 0,20 M20,-28 q-6,10 0,20', c.d, 3.5) + E(98, -29, 3, 2.2, c.d),
  monkey: c => E(2, -44, 14, 15, c.b) + E(2, -44, 8, 9, c.l) + E(32, -46, 32, 31, c.b) + P('M24,-76 Q30,-92 42,-90 Q36,-84 44,-74Z', c.b) + E(38, -52, 15, 15, c.l) + E(52, -51, 13, 14, c.l) + E(48, -30, 22, 16, c.l) + eye(40, -52) + eye(55, -52) + E(53, -37, 2, 2.4, c.d) + E(60, -37, 2, 2.4, c.d) + L('M36,-28 Q50,-16 64,-27', c.d, 3.5),
  turtle: c => E(34, -40, 32, 24, c.b) + P('M20,-26 Q46,-22 66,-36 Q66,-18 42,-16 Q26,-16 20,-26Z', c.l) + L('M38,-24 Q52,-22 62,-31', c.d, 3.5) + E(38, -46, 9.5, 10, '#fff') + E(41, -45, 4.5, 6, '#1d1a22') + P('M27,-48 Q38,-62 50,-48Z', c.m) + E(60, -42, 2, 2, c.d) + [[14, -48], [20, -56], [8, -38]].map(p => E(...p, 4, 3.4, c.m)).join(''),
  rabbit: c => E(4, -80, 10, 30, c.b, -20) + E(4, -80, 4.5, 21, c.l, -20) + E(28, -80, 10, 30, c.b, 4) + E(28, -80, 4.5, 21, c.l, 4) + E(28, -36, 29, 25, c.b) + E(48, -26, 15, 12, c.l) + P('M56,-36 Q66,-36 63,-30 Q59,-26 55,-31Z', c.d) + P('M48.5,-18 h13 v11.5 q-6.5,4 -13,0z', c.d) + P('M50,-17 h4.4 v10 q-2.5,.6 -4.4,-.4z M55.6,-17 h4.4 v9.6 q-2,1 -4.4,.4z', '#fff') + L('M59,-28 Q58,-18 48,-19', c.d, 3) + eye(36, -42, 5.5) + E(26, -28, 6, 4, c.m) + L('M44,-26 L30,-22 M44,-22 L32,-15', c.d, 1.8),
  giraffe: c => L('M20,-88 L16,-104 M36,-90 L36,-106', c.b, 6) + E(16, -105, 5.5, 5, c.d) + E(36, -106, 5.5, 5, c.d) + E(4, -82, 15, 7, c.b, 22) + E(4, -82, 9, 3.5, c.m, 22) + E(32, -76, 25, 18, c.b, 14) + E(58, -64, 21, 14, c.b, 14) + E(64, -60, 16, 11, c.l, 14) + E(72, -65, 2.4, 2.4, c.d) + L('M72,-53 Q62,-49 54,-54', c.d, 3) + eye(36, -80, 5.5),
  penguin: c => E(22, -40, 33, 32, c.b) + P('M20,-46 Q34,-62 48,-46 Q58,-22 34,-12 Q14,-14 14,-32 Q14,-42 20,-46Z', c.l) + P('M46,-46 Q66,-46 78,-34 Q64,-28 46,-29Z', '#f5a021') + L('M50,-37 L72,-35', '#b8660b', 2.5) + eye(36, -44, 5.5) + E(32, -28, 5, 3.4, '#f7b7a3'),
  zebra: c => P('M4,-32 L-8,-40 L0,-50 L-4,-60 L8,-64 L10,-76 L20,-68 L30,-60Z', c.d) + E(24, -45, 20, 19, c.b) + P('M12,-62 Q8,-84 20,-88 Q30,-78 26,-60Z', c.b) + P('M16,-66 Q14,-78 20,-81 Q25,-74 23,-64Z', c.m) + L('M26,-50 L58,-26', c.b, 32) + E(63, -22, 18, 16, c.d, 30) + E(68, -26, 3, 2.4, c.m) + L('M66,-12 Q58,-10 52,-15', c.m, 2.5) + L('M22,-64 L30,-54 M36,-60 L38,-48 M28,-28 L38,-34 M40,-20 L48,-30', c.d, 6) + eye(36, -44, 5.5),
  hippo: c => E(4, -66, 9, 10, c.b, -20) + E(4, -65, 4.5, 5.5, c.l, -20) + E(24, -70, 9, 10, c.b, 10) + E(24, -69, 4.5, 5.5, c.l, 10) + E(24, -42, 34, 28, c.b) + P('M36,-58 Q58,-56 70,-52 Q108,-54 108,-24 Q106,-6 74,-4 Q50,-4 40,-14 Q26,-34 36,-58Z', c.b) + P('M34,-14 Q66,0 104,-14 Q98,8 66,8 Q40,8 34,-14Z', c.l) + P('M84,-9 l3,-11 l8,8z M58,-7 l2,-10 l8,9z', '#fff') + L('M36,-14 Q66,0 104,-14', c.d, 3.5) + E(84, -46, 4, 3, c.d) + E(98, -42, 4, 3, c.d) + eye(38, -54, 5.5) + E(66, -28, 6, 4, c.m),
  fox: c => P('M-6,-50 L-8,-94 L22,-68Z', c.b) + P('M-2,-60 L-4,-82 L12,-68Z', c.d) + P('M22,-66 L36,-94 L46,-56Z', c.b) + P('M29,-68 L36,-84 L41,-62Z', c.d) + P('M-10,-44 Q4,-72 32,-66 Q50,-62 58,-44 L86,-28 Q88,-20 76,-18 Q46,-6 20,-10 Q-6,-16 -10,-44Z', c.b) + P('M-4,-26 Q14,-34 32,-30 Q56,-32 82,-24 Q80,-19 74,-17 Q46,-4 20,-9 Q2,-14 -4,-26Z', c.l) + E(84, -28, 6.5, 5.5, '#1d1a22') + L('M74,-19 Q62,-15 52,-19', c.d, 3) + eye(38, -44, 5.5),
};

/* ---------- bodies: centred on 0,0, with the joints ---------- */
const J = { cheetah: [62, -10, 56, 10, -56, 8], eagle: [44, -16, 26, -4, -26, 16], croc: [74, -4, 58, 14, -56, 14], hippo: [70, -12, 52, 14, -52, 14], kangaroo: [46, -18, 36, -2, -30, 12], elephant: [70, -22, 54, 10, -54, 10], frog: [40, -10, 32, 8, -32, 8], goat: [52, -18, 42, 10, -44, 10], shark: [66, -8, 46, 12, -46, 12], monkey: [46, -22, 36, -2, -36, 10], turtle: [74, 2, 52, 16, -52, 16], rabbit: [44, -14, 34, 8, -34, 10], giraffe: [58, -30, 48, 8, -48, 12], penguin: [40, -22, 28, -6, -22, 16], fox: [54, -16, 44, 8, -44, 10], zebra: [58, -18, 50, 10, -50, 10] };
const BODY = {
  cheetah: c => L('M-70,-10 C-108,-10 -100,-58 -128,-60', c.b, 13) + L('M-118,-56 L-128,-60', c.d, 14) + L('M-108,-38 l-10,4', c.d, 6) + P('M-78,0 Q-78,-34 -44,-32 Q0,-22 46,-36 Q80,-36 80,-4 Q74,32 40,30 Q0,16 -44,30 Q-78,30 -78,0Z', c.b) + P('M-30,25 Q4,12 42,30 Q12,30 -30,25Z', c.l) + [[-58, -14], [-40, -20], [-48, 2], [-24, -14], [-28, 8], [-6, -16], [-8, 4], [12, -20], [14, 0], [32, -24], [34, -4], [52, -18], [54, 6], [30, 14], [-64, 6]].map(p => E(...p, 5, 4.2, c.d)).join(''),
  eagle: c => P('M-44,-6 L-108,8 L-100,20 L-112,26 L-96,34 L-40,24Z', c.m) + L('M-60,8 L-100,12 M-58,16 L-100,26', c.d, 3) + P('M-60,8 Q-50,-34 10,-40 Q58,-42 60,-8 Q56,34 6,38 Q-46,38 -60,8Z', c.b) + P('M60,-12 Q56,34 6,38 Q30,16 34,-18Z', c.l) + [[-34, 0], [-14, 6], [-24, 18], [-4, 22], [-12, -10], [8, -6], [12, 12]].map(([x, y]) => L(`M${x - 7},${y} q7,9 14,0`, c.d, 3)).join(''),
  croc: c => P('M-60,-26 Q-120,-14 -158,24 Q-110,30 -60,28Z', c.b) + [-140, -122, -104, -84, -62, -40, -18, 4, 26, 48].map((x, i) => P(`M${x - 11},${i < 4 ? 18 - i * 10 : -24} l11,-${i < 4 ? 14 : 17} l11,${i < 4 ? 8 : 14}z`, c.d)).join('') + P('M-96,4 Q-90,-32 -30,-34 Q50,-40 90,-14 Q98,14 70,28 Q0,42 -70,30 Q-96,22 -96,4Z', c.b) + P('M-80,26 Q0,24 82,16 Q74,30 60,32 Q0,42 -70,30Z', c.l) + [[-56, -8], [-30, -14], [-34, 6], [-6, -8], [-10, 12], [18, -16], [16, 6], [42, -12], [40, 10]].map(p => E(...p, 6, 4, c.m)).join(''),
  kangaroo: c => P('M-40,-12 Q-86,0 -140,40 Q-138,52 -124,50 Q-80,34 -30,34Z', c.b) + P('M-60,10 Q-56,-34 -4,-42 Q50,-52 62,-18 Q66,20 24,36 Q-18,48 -46,38 Q-60,30 -60,10Z', c.b) + P('M58,-6 Q54,28 20,37 Q0,40 -10,38 Q30,22 36,-8Z', c.l) + L('M4,20 Q24,30 44,10', c.d, 3.5),
  elephant: c => L('M-84,-10 Q-108,6 -102,34', c.b, 8) + E(-102, 38, 6, 9, c.d) + P('M-96,6 Q-96,-56 -20,-58 Q60,-64 90,-24 Q100,20 70,44 Q0,56 -70,46 Q-96,34 -96,6Z', c.b) + P('M-70,46 Q0,34 72,42 Q0,58 -70,46Z', c.l) + L('M-70,-20 q8,8 2,18 M-40,-34 q10,2 14,-4 M20,-38 q10,4 16,-2 M-10,10 q8,6 16,0 M-60,16 q8,4 14,-2', c.m, 4),
  frog: c => P('M-60,14 Q-56,-28 0,-36 Q50,-40 58,-8 Q58,28 16,34 Q-44,40 -60,14Z', c.b) + P('M58,-2 Q56,28 16,34 Q-30,38 -46,30 Q20,24 58,-2Z', c.l) + [[-36, -6, 9], [-16, -20, 7], [-10, 4, 8], [10, -14, 9], [30, -22, 6], [32, 0, 6]].map(([x, y, r]) => E(x, y, r, r * .8, c.d)).join(''),
  goat: c => P('M-60,-16 Q-84,-26 -84,-44 Q-64,-44 -50,-28Z', c.b) + P('M-70,0 Q-70,-38 -30,-38 Q30,-42 62,-34 Q76,-4 62,20 l-8,14 l-8,-10 l-10,14 l-10,-11 l-10,13 l-12,-12 l-11,13 l-11,-13 l-12,12 l-11,-13 l-12,10 Q-70,18 -70,0Z', c.b) + L('M-46,-14 q6,8 14,2 M-20,-22 q6,8 14,2 M6,-12 q6,8 14,2 M30,-24 q6,8 14,2 M-30,8 q6,8 14,2 M20,10 q6,8 14,2', c.m, 4),
  shark: c => P('M-22,-28 Q-14,-62 18,-74 Q12,-50 24,-28Z', c.b) + P('M-84,2 Q-56,-32 0,-36 Q60,-38 82,-12 Q84,14 66,26 Q10,42 -40,26 Q-82,18 -84,2Z', c.b) + P('M-66,14 Q0,16 80,4 Q78,20 66,26 Q10,42 -40,26 Q-56,20 -66,14Z', c.l) + L('M44,-20 q-7,12 0,24 M54,-20 q-7,12 0,24', c.d, 3.5) + L('M-60,-6 Q-20,-14 20,-10', c.m, 4),
  monkey: c => L('M-52,2 C-92,14 -118,-10 -104,-38 C-94,-58 -72,-46 -82,-32', c.b, 10) + P('M-60,12 Q-60,-26 -14,-38 Q36,-50 60,-28 Q68,6 36,28 Q0,42 -38,36 Q-60,30 -60,12Z', c.b) + P('M60,-20 Q62,12 32,29 Q6,38 -14,37 Q24,22 34,-16Z', c.l) + L('M-34,-14 l-7,7 M-18,-22 l-7,7 M-28,4 l-7,7 M-8,-8 l-7,7', c.m, 4),
  turtle: c => P('M-76,16 Q-98,18 -108,32 Q-86,36 -66,28Z', c.b) + P('M-82,16 L88,8 Q86,34 60,36 L-54,38 Q-80,34 -82,16Z', c.l) + P('M-88,18 Q-84,-54 0,-60 Q82,-58 92,12 Q92,22 80,22 L-78,26 Q-88,26 -88,18Z', c.d) + P('M-20,-46 L22,-46 L34,-18 L18,8 L-18,8 L-32,-18Z M-28,-44 L-42,-18 L-28,8 L-70,10 Q-70,-24 -28,-44Z M30,-45 L45,-18 L30,8 L76,6 Q72,-32 30,-45Z', mix(c.d, c.b, .5)) + L('M-80,17 L84,13', mix(c.d, c.b, .3), 6),
  rabbit: c => E(-62, -8, 17, 16, c.l) + P('M-60,10 Q-58,-34 -8,-38 Q44,-42 58,-12 Q60,24 20,34 Q-46,42 -60,10Z', c.b) + P('M58,-8 Q58,24 20,34 Q-6,38 -24,34 Q24,22 36,-14Z', c.l) + L('M-36,-10 q6,7 13,1 M-16,-22 q6,7 13,1 M-14,2 q6,7 13,1', c.m, 4),
  giraffe: c => L('M-66,-6 Q-92,10 -88,36', c.b, 7) + E(-88, 42, 7, 10, c.d) + P('M-74,6 Q-74,-22 -40,-26 Q10,-36 48,-56 Q80,-56 78,-18 Q74,30 44,34 Q0,26 -44,34 Q-74,34 -74,6Z', c.b) + ['-60,-14 l18,-6 l6,14 l-14,10 l-14,-6', '-34,-20 l20,-4 l6,14 l-14,8 l-16,-6', '-4,-28 l20,-6 l8,14 l-12,12 l-18,-6', '26,-40 l22,-10 l10,14 l-12,14 l-18,-6', '-62,10 l12,-2 l8,12 l-10,8 l-10,-6', '-34,6 l18,-2 l4,14 l-16,4 l-10,-6', '-4,2 l18,-4 l6,14 l-14,8 l-14,-6', '28,-12 l18,-2 l6,16 l-14,8 l-14,-8', '60,-20 l12,-4 l0,18 l-10,4'].map(d => P(`M${d}Z`, c.d)).join(''),
  penguin: c => P('M-46,8 L-69,24 L-61,32 L-38,32Z', c.d) + P('M-58,14 Q-54,-34 0,-44 Q52,-46 60,-14 Q58,34 8,42 Q-46,44 -58,14Z', c.b) + P('M60,-18 Q60,34 8,42 Q-18,44 -32,38 Q22,26 30,-38 Q54,-38 60,-18Z', c.l) + L('M-40,2 Q-34,-20 -12,-28', c.m, 5),
  zebra: c => L('M-70,-8 Q-96,6 -92,30', c.b, 8) + E(-92, 38, 7, 12, c.d) + P('M-78,2 Q-78,-36 -44,-36 Q0,-28 46,-40 Q78,-42 78,-6 Q74,32 42,32 Q0,24 -44,32 Q-78,32 -78,2Z', c.b) + ['M-66,-24 Q-54,-6 -70,14', 'M-50,-35 Q-34,-6 -50,28', 'M-30,-34 Q-16,-4 -28,20', 'M-10,-32 Q4,-2 -6,18', 'M12,-34 Q24,-2 14,18', 'M34,-38 Q46,-4 36,22', 'M56,-39 Q68,-6 58,24'].map(d => L(d, c.d, 7)).join(''),
  hippo: c => L('M-88,-6 Q-104,2 -100,16', c.b, 9) + P('M-94,8 Q-94,-42 -30,-46 Q50,-52 88,-22 Q98,16 72,38 Q0,52 -70,40 Q-94,32 -94,8Z', c.b) + P('M-74,36 Q0,24 82,26 Q78,36 72,38 Q0,52 -74,36Z', c.l) + L('M-66,-16 q8,8 14,2 M-30,-28 q8,8 14,2 M16,-26 q8,8 14,2 M-8,-2 q8,8 14,2 M-52,10 q8,8 14,2 M40,-2 q8,8 14,2', c.m, 4),
  fox: c => P('M-52,-2 Q-84,-2 -92,-28 Q-106,-66 -140,-58 Q-160,-34 -136,-2 Q-106,30 -56,16Z', c.b) + P('M-140,-58 Q-160,-34 -145,-13 L-134,-22 L-128,-12 L-122,-28 L-110,-26 L-116,-47 Q-126,-60 -140,-58Z', c.l) + P('M-66,4 Q-64,-30 -34,-30 Q10,-26 40,-36 Q68,-38 68,-8 Q64,28 36,28 Q0,18 -34,28 Q-66,28 -66,4Z', c.b) + P('M68,-10 Q64,28 36,28 Q8,20 -14,23 Q28,12 46,-18Z', c.l) + L('M-40,-12 q6,7 13,1 M-16,-16 q6,7 13,1 M10,-16 q6,7 13,1', c.m, 4),
};

/* ---------- limbs: the joint is at 0,0 and the ground is at y=72 ---------- */
const toes = (x, y, c, n = 3) => Array.from({ length: n }, (_, i) => L(`M${x + 2 + i * 6},${y - 5} v5`, c, 2.4)).join('');
const FRONT = {
  cheetah: c => L('M0,0 L10,34', c.b, 25) + L('M10,34 L4,64', c.b, 15) + P('M-6,72 Q-6,58 8,58 Q24,60 24,72Z', c.b) + toes(8, 71, c.d, 2) + E(4, 14, 4, 3.4, c.d) + E(12, 30, 3.4, 3, c.d),
  eagle: c => P('M14,14 Q-2,-30 -34,-92 Q-46,-104 -52,-88 Q-66,-98 -70,-80 Q-86,-84 -84,-66 Q-100,-66 -92,-48 Q-106,-42 -92,-28 Q-98,-14 -80,-8 Q-50,18 -6,24Z', c.m) + P('M14,14 Q-6,-26 -30,-58 Q-54,-50 -62,-22 Q-40,12 -6,20Z', c.b) + L('M-36,-78 L-24,-44 M-60,-70 L-40,-38 M-78,-46 L-52,-24 M-80,-22 L-52,-8', c.d, 3.5),
  croc: c => L('M0,0 L-8,22 L4,38', c.b, 26) + P('M-12,50 Q-10,34 6,34 L32,44 L34,50Z', c.b) + P('M20,50 l8,-8 l8,8z M8,50 l6,-7 l7,7z', '#fff6df') + E(-5, 20, 5, 4, c.m),
  kangaroo: c => L('M0,0 L16,24 L38,14', c.b, 15) + E(44, 8, 14, 13, '#e23b4e') + E(37, 16, 6, 6, '#e23b4e') + L('M30,12 L38,24', '#fff', 5),
  elephant: c => P('M-20,-8 L20,-8 L20,62 Q22,72 10,72 L-14,72 Q-22,72 -20,62Z', c.b) + E(16, 69, 4, 4, c.l) + E(6, 69, 4, 4, c.l) + E(-5, 69, 4, 4, c.l) + L('M-10,34 h16 M-8,44 h16', c.m, 3.5),
  frog: c => L('M0,0 L14,30 L6,60', c.b, 14) + P('M-10,72 L2,54 L14,60 L34,72Z', c.l) + [[-10, 69], [6, 69], [20, 69], [34, 69]].map(p => E(...p, 5, 4, c.b)).join('') + L('M6,58 L-8,68 M6,58 L8,68 M6,58 L30,68', c.b, 4),
  goat: c => P('M-14,-6 L16,-6 L13,24 l-6,8 l-5,-6 l-6,7 l-6,-8Z', c.b) + L('M2,24 L2,58', c.b, 11) + P('M-7,58 L12,58 L15,72 L-8,72Z', c.d) + L('M5,64 V72', c.l, 2),
  shark: c => P('M-16,-8 L18,-8 Q22,14 14,34 Q-2,66 -34,72 Q-48,72 -40,58 Q-20,28 -16,-8Z', c.b) + L('M-10,34 Q-18,50 -30,62 M2,30 Q-6,46 -18,58', c.m, 3.5),
  monkey: c => L('M0,0 L4,58', c.b, 14) + E(8, 65, 11, 7.5, c.l) + L('M2,64 v7 M9,64 v8 M16,64 v6', c.d, 2.2),
  turtle: c => P('M-14,-10 L16,-10 Q22,18 44,50 Q56,70 40,72 Q8,72 -8,40 Q-18,14 -14,-10Z', c.b) + [[4, 10, 5], [12, 26, 5.5], [22, 42, 5], [34, 58, 4.5], [2, 26, 3.5], [14, 46, 4]].map(([x, y, r]) => E(x, y, r, r * .85, c.m)).join(''),
  rabbit: c => L('M0,0 L10,32', c.b, 20) + L('M10,32 L8,64', c.b, 13) + P('M0,72 Q0,58 12,58 Q26,60 26,72Z', c.l) + toes(12, 71, c.d, 2),
  giraffe: c => L('M0,0 L4,34 L2,62', c.b, 17) + E(2, 8, 6, 7, c.d) + E(6, 26, 5, 6, c.d) + E(2, 42, 4, 5, c.d) + P('M-8,58 L12,58 L16,72 L-8,72Z', c.d),
  penguin: c => P('M-14,-8 Q8,-18 18,2 Q24,34 6,62 Q-4,68 -8,56 Q-22,22 -14,-8Z', c.b) + L('M-6,8 Q-6,32 0,50 M6,6 Q8,28 4,42', c.d, 3.5),
  zebra: c => L('M0,0 L6,34 L2,62', c.b, 18) + L('M-8,8 L10,12 M-4,24 L13,26 M-3,40 L11,42', c.d, 5.5) + P('M-8,56 L12,56 L16,72 L-8,72Z', c.d),
  hippo: c => P('M-19,-10 L19,-10 L17,60 Q20,72 8,72 L-14,72 Q-23,72 -19,60Z', c.b) + E(13, 69, 4.5, 4, c.l) + E(3, 69, 4.5, 4, c.l) + E(-8, 69, 4.5, 4, c.l) + L('M-10,50 h14', c.m, 3.5),
  fox: c => L('M0,0 L6,34', c.b, 19) + L('M6,32 L3,62', c.d, 13) + P('M-6,72 Q-5,59 7,59 Q21,60 21,72Z', c.d) + toes(6, 71, c.m, 2),
};
const HIND = {
  cheetah: c => E(-2, 6, 25, 27, c.b) + L('M2,16 L-18,42 L-8,64', c.b, 15) + P('M-18,72 Q-16,58 -4,58 Q12,60 12,72Z', c.b) + toes(-4, 71, c.d, 2) + [[-10, -4], [6, 4], [-4, 14]].map(p => E(...p, 4, 3.6, c.d)).join(''),
  eagle: c => P('M-20,-12 Q22,-16 18,18 L6,42 l-6,-6 l-6,8 l-5,-9 Q-24,16 -20,-12Z', c.b) + L('M2,36 L2,62 M2,62 L24,70 M2,62 L6,71 M2,62 L-14,70', '#f5b321', 8) + L('M24,70 l5,1 M6,71 l4,1 M-14,70 l-5,1', '#4a3520', 4),
  croc: c => E(-2, 6, 26, 20, c.b) + L('M-4,14 L-15,28 L-8,40', c.b, 23) + P('M-24,50 Q-20,34 -4,34 L26,44 L28,50Z', c.b) + P('M14,50 l8,-8 l8,8z M2,50 l6,-7 l7,7z', '#fff6df') + E(-8, 4, 5, 4, c.m),
  kangaroo: c => E(0, 6, 31, 28, c.b, 24) + L('M10,22 L-24,44', c.b, 19) + L('M-24,44 L-18,64', c.b, 14) + P('M-26,72 Q-28,56 -10,58 L34,62 Q42,66 40,72Z', c.b) + L('M28,66 h8 M18,65 h4', c.d, 3),
  elephant: c => P('M-24,-10 L20,-10 L18,62 Q20,72 8,72 L-16,72 Q-24,72 -22,62Z', c.b) + E(14, 69, 4, 4, c.l) + E(4, 69, 4, 4, c.l) + E(-7, 69, 4, 4, c.l) + L('M-12,30 h16 M-14,40 h16', c.m, 3.5),
  frog: c => E(4, 6, 30, 17, c.b, 22) + L('M22,18 L-22,40', c.b, 17) + L('M-22,40 L-4,64', c.b, 12) + P('M-16,72 L-6,58 L10,60 L34,72Z', c.l) + L('M-4,62 L-14,69 M-4,62 L10,69 M-4,62 L32,69', c.b, 5) + E(8, 2, 6, 4.5, c.d) + E(-8, 34, 5, 4, c.d),
  goat: c => P('M-22,-12 L20,-10 L14,18 l-8,12 l-6,-6 l-8,8 l-6,-10 Q-24,10 -22,-12Z', c.b) + L('M-4,22 L-14,42 L-6,60', c.b, 11) + P('M-14,58 L4,58 L7,72 L-15,72Z', c.d) + L('M-3,64 V72', c.l, 2),
  // One tail instead of two legs. Its lower fin reaches the ground
  shark: c => P('M14,-20 Q-22,-18 -56,2 Q-78,-14 -98,-48 Q-104,-6 -78,20 Q-92,46 -96,72 Q-62,62 -50,26 Q-18,28 14,4Z', c.b) + L('M-70,8 Q-84,-8 -92,-28 M-68,28 Q-78,44 -86,60', c.m, 3.5),
  monkey: c => E(-2, 4, 21, 20, c.b, 20) + L('M4,14 L-16,38 L-6,60', c.b, 14) + P('M-16,72 Q-16,58 -2,58 L22,60 Q34,64 30,72Z', c.l) + L('M4,60 Q12,50 20,54', c.l, 7) + L('M14,66 h12 M14,70 h12', c.d, 1.8),
  turtle: c => P('M-22,-12 L20,-12 Q22,18 14,42 L22,62 Q24,72 12,72 L-16,72 Q-26,72 -22,58Z', c.b) + [[-8, 6, 5.5], [6, 14, 5], [-6, 24, 5], [6, 34, 4.5], [-8, 42, 4.5]].map(([x, y, r]) => E(x, y, r, r * .85, c.m)).join('') + E(16, 69, 4, 4, c.l) + E(6, 69, 4, 4, c.l) + E(-5, 69, 4, 4, c.l),
  rabbit: c => E(-2, 8, 29, 25, c.b, 30) + L('M4,24 L-24,46', c.b, 17) + L('M-24,46 L-16,64', c.b, 13) + P('M-26,72 Q-28,57 -10,58 L28,62 Q38,65 36,72Z', c.l) + L('M22,66 h8 M14,66 h4', c.d, 2.4) + L('M-14,0 Q0,-12 14,2', c.m, 4),
  giraffe: c => E(-2, 6, 21, 24, c.b) + L('M0,16 L-12,40 L-6,62', c.b, 16) + E(-6, 0, 7, 8, c.d) + E(8, 10, 5, 7, c.d) + E(-8, 22, 5, 5, c.d) + P('M-16,58 L4,58 L8,72 L-16,72Z', c.d),
  penguin: c => P('M-20,-8 Q18,-14 18,8 Q16,24 2,28 Q-18,26 -20,-8Z', c.b) + P('M-14,20 L6,18 L36,36 L36,42 L-16,42 Q-20,30 -14,20Z', '#f5a021') + L('M8,30 L16,41 M0,30 L2,41', '#b8660b', 3),
  zebra: c => E(-2, 6, 24, 26, c.b) + L('M2,16 L-14,42 L-8,62', c.b, 17) + L('M-20,-4 Q-4,2 14,-8 M-22,12 Q-4,16 18,6 M-14,28 L6,26 M-20,42 L-4,44', c.d, 5.5) + P('M-18,56 L2,56 L6,72 L-18,72Z', c.d),
  hippo: c => E(-2, 6, 28, 27, c.b) + P('M-24,8 L20,8 L16,60 Q19,72 7,72 L-15,72 Q-25,72 -21,60Z', c.b) + E(12, 69, 4.5, 4, c.l) + E(2, 69, 4.5, 4, c.l) + E(-9, 69, 4.5, 4, c.l) + L('M-12,48 h14 M-14,0 q8,10 18,4', c.m, 3.5),
  fox: c => E(-2, 6, 22, 23, c.b, 15) + L('M2,16 L-15,40', c.b, 15) + L('M-15,40 L-8,62', c.d, 13) + P('M-18,72 Q-16,59 -5,59 Q10,60 10,72Z', c.d) + toes(-5, 71, c.m, 2),
};
const LIMB = { front: FRONT, hind: HIND };
// The bodies whose light belly reaches where a limb joins, and the few limbs that still miss it
const BELLY = { front: 'eagle croc hippo kangaroo elephant frog shark monkey turtle rabbit penguin fox', hind: 'croc hippo elephant frog shark turtle rabbit penguin' };
const MISS = { front: { elephant: 'kangaroo monkey' }, hind: { rabbit: 'cheetah eagle croc goat monkey giraffe fox zebra' } };
// How far each limb reaches down from its joint
const reach = (k, a) => a === 'croc' ? 50 : a === 'penguin' && k === 'hind' ? 42 : 72;
const at = (x, y, g, more = '') => `<g transform="translate(${x} ${y})${more}">${g}</g>`;

// A whole animal from four parts. Everything takes its colour and size from the body.
function animal(parts, scale = 1) {
  const c = pal(parts.body), f = { ...c, b: c.far, l: c.m, m: c.d }, [nx, ny, fx, fy, hx, hy] = J[parts.body], k = SKIN[parts.body][3] * scale, g = reach('hind', parts.hind) + hy;
  // Wings, flippers and boxing arms do not touch the ground, so that animal rears up on its hind limbs.
  // A penguin body then stands straight, with its arms hanging down and its head level.
  const lean = parts.front === 'eagle' ? -13 : parts.front === 'kangaroo' ? -17 : parts.front === 'penguin' ? -18 : 0, tall = lean && parts.body === 'penguin', up = tall ? -52 : lean, hang = tall ? (parts.front === 'penguin' ? 46 : 34) : 0, drop = hy - fy;
  // With one short pair of limbs the body tilts until all the feet are on the ground
  const tilt = lean ? 0 : Math.asin((reach('hind', parts.hind) - reach('front', parts.front)) / (fx - hx)) * 180 / Math.PI, turn = up || tilt;
  const limb = (set, p, x, y, joint) => at(x, y, joint ? `<g mask="url(#joint-${joint})">${set(p)}</g>` : set(p), set === FRONT[parts.front] && (hang || tilt) ? ` rotate(${hang || -tilt})` : '');
  // Only limbs that lie over a light belly fade into it. A turtle's always do, just below its shell
  const joint = k => tall && (k === 'hind' || parts.front === 'penguin') ? '' : parts.body === 'turtle' ? 'shell' : !BELLY[k].includes(parts.body) || MISS[k][parts.body]?.includes(parts[k]) ? '' : parts[k] === 'kangaroo' && k === 'front' ? 'arm' : 'leg';
  const F = FRONT[parts.front], H = HIND[parts.hind], y = fy + (up ? 0 : drop), wing = parts.front === 'eagle', tail = parts.hind === 'shark'; // the shark's hind limb is one tail behind the body
  // Far legs start further in than the near ones, so the body always covers where they join it
  const farX = wing ? 16 : up ? 8 : -17;
  const top = set => at(nx, ny, set[parts.head](c), turn ? ` rotate(${-turn * (tall ? 1 : .8)})` : '');
  // Each near leg is drawn twice: whole behind the body, then over it with its top fading out. So the belly and the markings
  // show through the joint, and any part of the leg outside the body stays solid.
  const fs = tall ? fx - 9 : fx, ys = tall ? y - 11 : y; // shoulders sit further back on a standing penguin
  const torso = limb(F, f, fx + farX, y - farX * Math.tan(tilt * Math.PI / 180)) + (wing ? '' : limb(F, c, fs, ys)) + top(NECK) + BODY[parts.body](c) + (wing ? '' : limb(F, c, fs, ys, joint('front'))) + top(HEAD) + (wing ? limb(F, c, fx - 6, y) : '');
  return `<g transform="scale(${k}) translate(0 ${-g})">${tail ? '' : limb(H, f, hx + 18, hy)}${limb(H, c, hx, hy)}<g transform="rotate(${turn} ${hx} ${hy})">${torso}</g>${tail ? '' : limb(H, c, hx, hy, joint('hind'))}</g>`;
}
// The fades. The page needs these once, see app.js.
const fade = (id, grad) => `<mask id="joint-${id}" maskUnits="userSpaceOnUse" x="-150" y="-150" width="320" height="260"><rect x="-150" y="-150" width="320" height="260" fill="url(#fade-${id})"/></mask>${grad}`;
const stops = '<stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/>';
const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${fade('leg', `<linearGradient id="fade-leg" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="24">${stops}</linearGradient>`)}${fade('shell', `<linearGradient id="fade-shell" gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="22">${stops}</linearGradient>`)}${fade('arm', `<radialGradient id="fade-arm" gradientUnits="userSpaceOnUse" cx="0" cy="-4" r="26">${stops}</radialGradient>`)}</defs></svg>`;
const pic = (parts, cls = '') => `<svg class="pic whole ${cls}" viewBox="-190 -258 390 274" aria-hidden="true"><ellipse cx="0" cy="2" rx="105" ry="9" fill="#0002"/><g>${animal(parts)}</g></svg>`;
// Frames for the cards. Each head has its own, so small and large heads both fill the card.
const HEAD_BOX = { cheetah: '-18 -84 104 92', eagle: '-22 -86 106 92', croc: '-8 -67 132 92', hippo: '-18 -89 134 105', kangaroo: '-18 -113 104 112', elephant: '-42 -80 158 136', frog: '-22 -70 104 92', goat: '-34 -87 114 119', shark: '-22 -65 142 92', monkey: '-23 -98 104 92', turtle: '-18 -86 104 92', rabbit: '-29 -120 104 122', giraffe: '-21 -124 111 92', penguin: '-19 -86 105 92', fox: '-18 -102 117 102', zebra: '-16 -96 111 105' };
const BOX = { body: '-162 -84 262 148', front: '-52 -26 114 106', hind: '-66 -36 122 116' };
const box = (k, a) => k === 'head' ? HEAD_BOX[a] : k === 'front' && a === 'eagle' ? '-112 -112 140 146' : k === 'hind' && a === 'shark' ? '-114 -58 140 140' : k === 'front' && a === 'kangaroo' ? '-34 -26 114 74' : BOX[k];
const part = (k, a) => `<svg class="pic" viewBox="${box(k, a)}" aria-hidden="true">${{ head: HEAD, body: BODY, ...LIMB }[k][a](pal(a))}</svg>`;

/* ---------- small signs ---------- */
// A plain animal with one part picked out, used wherever the game means "a head", "hind limbs" and so on
const sign = (k, on = '#e0304e', off = '#2b234033') => { const f = p => p === k ? on : off; return `<path d="M-19,2 L-22,18" stroke="${f('hind')}" stroke-width="8" stroke-linecap="round"/><path d="M-10,4 L-10,18" stroke="${f('hind')}" stroke-width="8" stroke-linecap="round"/><path d="M6,4 L6,18 M15,2 L17,18" stroke="${f('front')}" stroke-width="8" stroke-linecap="round"/><rect x="-27" y="-11" width="46" height="19" rx="9.5" fill="${f('body')}"/><path d="M14,-8 L16,-22 L22,-17 L34,-15 Q37,-6 26,-4 L20,2Z" fill="${f('head')}"/>`; };
const icon = (k, box = '-30 -26 70 50') => `<svg class="ico" viewBox="${box}" aria-hidden="true">${sign(k)}</svg>`;
return { SKIN, animal, pic, part, icon, defs };
})();
if (typeof module !== 'undefined') module.exports = Art;
