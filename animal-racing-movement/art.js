// Drawing for the whole animals: parts first, then a natural pose for each way of moving.
const Art = (() => {
const clamp = Move.clamp, INK = '#2b1f2b', TAU = Math.PI * 2;
const SKIN = { // base coat, belly, markings, and the pattern drawn on the body
  cheetah: ['#eeb04a', '#fdeabf', '#5a3420'], snake: ['#7db544', '#e6e79a', '#3c6b2c'], goat: ['#d9cfc0', '#f8f3ea', '#8b7762'], frog: ['#4fb573', '#e3f0a8', '#23704c'],
  eagle: ['#a9683c', '#f3dfb8', '#5e3420'], elephant: ['#93a4b8', '#c8d3dd', '#5f7088'], monkey: ['#b06a42', '#f1c79c', '#6d3a24'], penguin: ['#46648c', '#f7f6ef', '#25395a'],
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const memo = {}; const mix = (a, b, k) => memo[a + b + k] ||= '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
// A part keeps a hint of its own animal, but mostly takes the body's coat
const coat = (body, own) => { const b = SKIN[body], o = SKIN[own], k = body === own ? 0 : .14; return { base: mix(b[0], o[0], k), belly: mix(b[1], o[1], k), mark: mix(b[2], o[2], k), far: mix(mix(b[0], o[0], k), b[2], .42) }; };

let c; // current canvas context
const path = f => { c.beginPath(); f(); };
const fs = (fill, lw = 3) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
const oval = (x, y, a, b, r = 0, fill, lw) => { path(() => c.ellipse(x, y, a, b, r, 0, TAU)); fs(fill, lw); };
const poly = (pts, fill, lw) => { path(() => { pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }); fs(fill, lw); };
const curve = (d, fill, lw, open) => { path(() => { c.moveTo(d[0], d[1]); for (let i = 2; i < d.length; i += 4) c.quadraticCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3]); if (!open) c.closePath(); }); fs(fill, lw); };
// A fat line with an outline: legs, necks, tails, trunks
function tube(pts, w, col) {
  const go = () => { c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else pts.slice(1).forEach(p => c.lineTo(...p)); };
  c.lineCap = c.lineJoin = 'round'; go(); c.lineWidth = w + 6; c.strokeStyle = INK; c.stroke(); go(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function eye(x, y, r, m = {}) {
  if (m.stun) { c.strokeStyle = INK; c.lineWidth = 2.6; path(() => { c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); }); c.stroke(); return; }
  oval(x, y, r, r, 0, '#fff', 2.2); oval(x + r * .32, y + .4, r * .55, r * .6, 0, INK, 0); oval(x + r * .5, y - r * .25, r * .2, r * .2, 0, '#fff', 0);
}

/* ---------- heads. Origin is the neck joint, facing right, about 40 tall ---------- */
const HEAD = {
  cheetah(k, m) {
    oval(-5, -21, 6, 7, -.3, k.base); oval(-5, -20, 2.6, 3.4, -.3, k.mark, 0);
    curve([-13, -4, -16, -22, 2, -23, 15, -23, 19, -12, 30, -11, 29, -2, 27, 5, 12, 6, -4, 10, -13, -4], k.base);
    curve([17, -10, 29, -11, 28, -3, 26, 4, 14, 4, 11, -4, 17, -10], k.belly, 0); if (m.open) { curve([13, 2, 24, 3, 27, 0, 25, 14, 14, 10, 12, 6, 13, 2], '#c8323a'); poly([[18, 2], [21, 8], [24, 1.5]], '#fff', 1.5); }
    oval(27.5, -8, 3.4, 2.8, 0, INK, 0); eye(11, -13, 5, m); c.strokeStyle = k.mark; c.lineWidth = 2.6; path(() => { c.moveTo(14, -7); c.quadraticCurveTo(15, -2, 18, 1); }); c.stroke();
    for (const [x, y] of [[-6, -11], [-1, -17], [-7, -3], [0, -6]]) oval(x, y, 2, 1.8, 0, k.mark, 0);
  },
  snake(k, m) {
    if (m.open || m.flick) { c.strokeStyle = '#d3263c'; c.lineWidth = 2.6; path(() => { c.moveTo(26, 0); c.lineTo(38, 1); c.lineTo(43, -3); c.moveTo(38, 1); c.lineTo(43, 5); }); c.stroke(); }
    curve([-12, -5, -10, -21, 6, -20, 24, -19, 31, -7, 33, 1, 22, 4, 4, 9, -8, 6, -13, 2, -12, -5], k.base); curve([31, -4, 31, 2, 22, 3, 6, 8, -6, 5, 8, 2, 31, -4], k.belly, 0);
    if (m.open) { curve([12, 1, 24, 0, 30, -2, 28, 13, 16, 11, 11, 7, 12, 1], '#c8323a'); poly([[23, -1], [25, 7], [27, -1.5]], '#fff', 1.5); } else { c.strokeStyle = INK; c.lineWidth = 2.2; path(() => { c.moveTo(30, -3); c.quadraticCurveTo(18, 3, 8, 0); }); c.stroke(); }
    poly([[-6, -14], [0, -18], [5, -14], [0, -10]], k.mark, 0); poly([[-11, -5], [-6, -8], [-2, -4], [-6, 0]], k.mark, 0);
    if (m.stun) eye(12, -12, 5, m); else { oval(12, -12, 5, 5, 0, '#ffe04d', 2.2); oval(13, -12, 1.5, 4, 0, INK, 0); } oval(27, -8, 1.3, 1.3, 0, INK, 0);
  },
  goat(k, m) {
    curve([-2, -20, -26, -44, -30, -14, -30, -4, -21, -5, -22, -26, 4, -16, 2, -20, -2, -20], '#e9d9ae'); c.strokeStyle = '#a98f5c'; c.lineWidth = 2; for (const [a, b, x, y] of [[-14, -31, -10, -22], [-24, -27, -17, -20], [-29, -15, -21, -14]]) { path(() => { c.moveTo(a, b); c.lineTo(x, y); }); c.stroke(); }
    curve([-12, -3, -12, -23, 4, -22, 14, -21, 20, -10, 30, 0, 26, 6, 20, 10, 10, 5, -4, 10, -12, -3], k.base); curve([18, -8, 30, 0, 26, 6, 20, 9, 13, 4, 12, -3, 18, -8], k.belly, 0);
    curve([14, 8, 20, 22, 11, 21, 8, 14, 9, 6, 12, 8, 14, 8], k.belly); curve([-6, -12, -22, -12, -19, -4, -12, 0, -4, -7, -5, -9, -6, -12], k.base); oval(25, 0, 1.6, 1.3, 0, INK, 0); eye(9, -12, 5, m);
    c.strokeStyle = INK; c.lineWidth = 2; path(() => { c.moveTo(25, 5); c.lineTo(17, 3); }); c.stroke();
  },
  frog(k, m) {
    curve([-14, -4, -14, -19, 6, -18, 30, -18, 30, -5, 30, 7, 8, 8, -12, 9, -14, -4], k.base); curve([30, -3, 30, 7, 8, 7, -10, 8, -13, -1, 10, 6, 30, -3], k.belly, 0);
    c.strokeStyle = INK; c.lineWidth = 2.6; path(() => { c.moveTo(29, -5); c.quadraticCurveTo(12, 5, -4, -1); }); c.stroke(); if (m.open) oval(23, -1, 6, 5, 0, '#c8323a');
    oval(8, -20, 9.5, 9.5, 0, k.base); eye(9, -20, 6.4, m); oval(-3, -9, 2.6, 2, 0, k.mark, 0); oval(2, -5, 1.8, 1.5, 0, k.mark, 0); oval(26, -11, 1.2, 1.2, 0, INK, 0);
  },
  eagle(k, m) {
    curve([-13, 4, -20, -8, -14, -10, -18, -18, -8, -19, -2, -28, 8, -22, 20, -18, 17, -5, 12, 9, -2, 8, -8, 10, -13, 4], k.belly);
    curve([14, -16, 32, -16, 31, 2, 26, -3, 15, -4, 12, -9, 14, -16], '#f6b52c'); if (m.open) curve([14, -4, 22, -2, 25, 3, 20, 9, 12, 2, 12, -2, 14, -4], '#e29a1c'); c.strokeStyle = INK; c.lineWidth = 2; path(() => { c.moveTo(14, -7); c.lineTo(23, -7); }); c.stroke();
    eye(7, -13, 4.8, m); poly([[-1, -20], [14, -17], [13, -14], [0, -16]], k.mark, 0); oval(20, -12, 1.4, 1, 0, INK, 0);
  },
  elephant(k, m) {
    const s = m.open ? 1 : 0, w = Math.sin((m.t || 0) * 5) * 2;
    tube([[17, -6], s ? [44, -4] : [30, 4 + w], s ? [44, -30] : [24 + w, 22]], 10, k.base); c.strokeStyle = k.mark; c.lineWidth = 2; if (!s) for (const y of [4, 9, 14]) { path(() => { c.moveTo(20, y); c.lineTo(27, y - 1); }); c.stroke(); }
    curve([14, 2, 24, 12, 33, 4, 28, 18, 13, 9, 11, 5, 14, 2], '#fff8e6', 2.6); curve([-14, -4, -14, -28, 6, -27, 24, -26, 23, -8, 22, 8, 6, 8, -10, 9, -14, -4], k.base);
    curve([-3, -20, -30, -34, -29, -8, -28, 10, -9, 9, 2, 4, 1, -8, 2, -18, -3, -20], k.base); curve([-6, -15, -24, -24, -23, -8, -22, 3, -10, 3, -4, 0, -4, -8, -3, -13, -6, -15], mix(k.belly, '#e9a3a3', .35), 0); eye(12, -13, 4.4, m);
  },
  monkey(k, m) {
    oval(-10, -11, 7, 8, 0, k.base); oval(-10, -11, 3.6, 4.6, 0, k.belly, 0); curve([-10, -4, -13, -26, 5, -25, 20, -25, 19, -10, 28, -6, 23, 3, 18, 9, 4, 8, -8, 9, -10, -4], k.base);
    curve([3, -18, 11, -22, 17, -16, 19, -12, 18, -9, 27, -5, 22, 2, 16, 8, 6, 5, 2, 1, 6, -5, -1, -12, 3, -18], k.belly, 0); eye(12, -13, 4.8, m); oval(22, -6, 1.3, 1.1, 0, INK, 0);
    c.strokeStyle = INK; c.lineWidth = 2.4; path(() => { c.moveTo(22, 0); c.quadraticCurveTo(15, 5, 9, 1); }); c.stroke(); if (m.open) oval(17, 2, 5, 4, 0, '#c8323a', 2.2); poly([[0, -24], [-3, -32], [4, -28], [7, -33], [9, -24]], k.base, 2.6);
  },
  penguin(k, m) {
    curve([-12, 2, -14, -25, 5, -25, 21, -24, 19, -8, 18, 9, 3, 8, -10, 9, -12, 2], k.base); curve([5, -17, 15, -20, 17, -11, 18, 7, 4, 6, -3, 5, 0, -3, 5, -7, 5, -17], k.belly, 0);
    if (m.open) { poly([[15, -9], [33, -10], [16, -3]], '#f6a12c', 2.6); poly([[15, -3], [28, 3], [14, 2]], '#e58a1c', 2.6); } else poly([[15, -9], [34, -3], [15, 0]], '#f6a12c', 2.6);
    eye(11, -14, 4.6, m); oval(4, -2, 4, 3, 0, '#ffb7a0', 0);
  },
};

/* ---------- bodies and tails, in body space ---------- */
function tail(id, B, k, t) {
  const x = -B.hx - B.r * .5, y = -B.r * .35, w = Math.sin(t * 6) * 5;
  if (id === 'cheetah') { tube([[x, y], [x - 26, y + 8], [x - 38, y - 18 + w]], 6, k.base); oval(x - 38, y - 18 + w, 5, 5, 0, k.mark, 0); }
  if (id === 'snake') { tube([[x + 4, y + 4], [x - 22, y + 16], [x - 40, y + w * .7]], 9, k.base); tube([[x - 40, y + w * .7], [x - 46, y - 5 + w]], 3, k.mark); }
  if (id === 'goat') poly([[x + 6, y - 6], [x - 12, y - 16 + w * .4], [x - 6, y + 3], [x + 4, y + 6]], k.belly);
  if (id === 'eagle') { for (const a of [-7, 0, 7]) poly([[x + 8, y], [x - 24, y + a + 4 + w * .3], [x - 20, y + a + 11 + w * .3]], a ? k.base : k.mark, 2.6); }
  if (id === 'elephant') { tube([[x + 4, y], [x - 14, y + 8], [x - 14 + w * .5, y + 26]], 4, k.base); oval(x - 14 + w * .5, y + 29, 4, 6, 0, k.mark, 2); }
  if (id === 'monkey') { c.lineCap = 'round'; for (const [lw, col] of [[12, INK], [6, k.base]]) { path(() => { c.moveTo(x + 4, y); c.bezierCurveTo(x - 26, y + 14, x - 44, y - 6 + w, x - 28, y - 26 + w); c.bezierCurveTo(x - 20, y - 36 + w, x - 10, y - 22 + w, x - 20, y - 18 + w); }); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } }
  if (id === 'penguin') poly([[x + 8, y], [x - 12, y + 10 + w * .3], [x + 6, y + 12]], k.mark);
}
function body(id, B, k) {
  const X = B.hx + B.r * .55, r = B.r;
  const shape = () => {
    c.moveTo(-X, 0);
    if (id === 'elephant') { c.bezierCurveTo(-X, -r * 1.35, -B.hx * .2, -r * 1.3, X * .55, -r); c.bezierCurveTo(X * 1.05, -r * .8, X, r * .2, X * .8, r * .6); c.bezierCurveTo(X * .3, r * 1.15, -X * .6, r * 1.1, -X * .85, r * .7); c.quadraticCurveTo(-X, r * .4, -X, 0); }
    else if (id === 'cheetah') { c.bezierCurveTo(-X, -r * 1.2, -X * .4, -r * .7, 0, -r * .75); c.bezierCurveTo(X * .5, -r * 1.2, X * 1.05, -r, X, 0); c.bezierCurveTo(X * .95, r * 1.2, X * .35, r * 1.1, 0, r * .6); c.bezierCurveTo(-X * .5, r * .5, -X, r * 1.1, -X, 0); }
    else { c.bezierCurveTo(-X, -r * 1.3, X, -r * 1.3, X, 0); c.bezierCurveTo(X, r * 1.3, -X, r * 1.3, -X, 0); }
  };
  path(shape); c.fillStyle = k.base; c.fill(); c.save(); c.clip();
  if (id === 'penguin') oval(X * .25, r * .55, X * .95, r * .85, 0, k.belly, 0); else oval(X * .05, r * 1.02, X * .95, r * .62, 0, k.belly, 0);
  if (id === 'cheetah') for (let i = 0; i < 15; i++) oval(-X + 8 + i * (2 * X / 15), (i % 3 - 1.2) * r * .42 - 1, 2.6, 2.2, i, k.mark, 0);
  if (id === 'snake') for (let q = -X + 6; q < X; q += 17) poly([[q, -r], [q + 8, -r * .2], [q + 16, -r], [q + 8, -r * 1.4]], k.mark, 0);
  if (id === 'goat') { c.strokeStyle = k.mark; c.lineWidth = 2.2; for (let q = -X + 9; q < X - 4; q += 9) { path(() => { c.moveTo(q, r * .1 + (q & 3)); c.quadraticCurveTo(q - 3, r * .35, q - 5, r * .62); }); c.stroke(); } }
  if (id === 'frog') for (const [a, b, d] of [[-.6, -.5, 4.5], [-.25, -.75, 3], [.1, -.45, 5], [.5, -.7, 3.4], [-.35, -.05, 2.6]]) oval(a * X, b * r, d, d * .8, 0, k.mark, 0);
  if (id === 'eagle') { c.strokeStyle = k.mark; c.lineWidth = 2; for (let j = 0; j < 3; j++) for (let q = -X; q < X; q += 11) { path(() => c.arc(q + j * 5.5, -r * .55 + j * 8, 5.5, .2, Math.PI - .2)); c.stroke(); } }
  if (id === 'elephant') { c.strokeStyle = k.mark; c.lineWidth = 2; for (const [a, b] of [[-.62, -.3], [-.5, .1], [.2, -.55], [.35, -.2], [-.15, .25]]) { path(() => { c.moveTo(a * X, b * r); c.quadraticCurveTo(a * X + 8, b * r + 4, a * X + 15, b * r); }); c.stroke(); } }
  if (id === 'monkey') { c.strokeStyle = k.mark; c.lineWidth = 2.2; for (let q = -X + 7; q < X; q += 8) { path(() => { c.moveTo(q, -r * .72); c.lineTo(q - 4, -r * .42); }); c.stroke(); } }
  c.restore(); path(shape); fs(null, 3);
}

/* ---------- limbs, in world space: hip (hx, hy) to foot (fx, fy) ---------- */
const THICK = { cheetah: 7, goat: 6.5, frog: 8, eagle: 5, elephant: 15, monkey: 8, penguin: 9, snake: 9 };
function limb(id, front, hx, hy, fx, fy, k, far, z, lift, ang) {
  const col = far ? k.far : k.base, w = THICK[id] * z, dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy) || 1, bend = front ? -1 : 1;
  const L = Math.max(d * .56, (id === 'frog' && !front ? 27 : 17) * z), h = Math.sqrt(Math.max(0, L * L - d * d / 4)), kx = hx + dx / 2 + bend * h * dy / d, ky = hy + dy / 2 - bend * h * dx / d;
  if (id === 'elephant') { tube([[hx, hy], [hx + dx * .5, hy + dy * .5], [fx, fy - w * .45]], w, col); c.fillStyle = k.belly; for (const q of [-.35, 0, .35]) oval(fx + q * w, fy - 1.5, 2.6 * z, 2.2 * z, 0, k.belly, 1.4); return; }
  if (id !== 'eagle' || front) oval(hx, hy, w * (front ? .85 : 1.1), w * 1.1, 0, col, 3);
  tube([[hx, hy], [kx, ky], [fx, fy - Math.max(3 * z, w * .5 + 2)]], w, col); if (id !== 'eagle' || front) oval(hx, hy, w * (front ? .72 : .95), w * .95, 0, col, 0);
  c.save(); c.translate(fx, fy); c.rotate(ang + lift * .5); c.scale(z, z);
  if (id === 'cheetah') { oval(3, -4, 8, 5, 0, col, 2.6); c.strokeStyle = INK; c.lineWidth = 1.6; path(() => { c.moveTo(4, -1); c.lineTo(5, -5); c.moveTo(8, -1); c.lineTo(8, -4); }); c.stroke(); }
  if (id === 'goat') poly([[-5, -8], [5, -8], [9, 0], [-5, 0]], '#4b3a34', 2.4);
  if (id === 'frog') { poly([[-4, -6], [14, -5], [18, 0], [11, -1], [12, 1], [4, -1], [2, 1], [-5, 0]], mix(col, '#ffd24a', .35), 2.4); }
  if (id === 'eagle') { c.strokeStyle = '#e0931b'; for (const [lw, s] of [[6, INK], [3, '#f6b52c']]) { c.lineWidth = lw; c.strokeStyle = s; path(() => { c.moveTo(-1, -9); c.lineTo(0, -3); c.lineTo(11, 0); c.moveTo(0, -3); c.lineTo(5, 0); c.moveTo(0, -3); c.lineTo(-7, 0); }); c.stroke(); } }
  if (id === 'monkey') { oval(4, -4, 8.5, 4.6, 0, k.belly, 2.6); oval(-2, -7, 3, 4, -.6, k.belly, 2.2); }
  if (id === 'penguin') poly([[-5, -5], [8, -6], [15, 0], [-6, 0]], '#f6a12c', 2.4);
  c.restore();
}
function wing(hx, hy, k, far, z, flap, air, t, ang) {
  const col = far ? k.far : k.base; c.save(); c.translate(hx, hy); c.rotate(ang); c.scale(z, z);
  if (air) { const a = flap > 0 ? Math.sin((.28 - flap) / .28 * Math.PI) * 1.5 - .55 : -.35 + Math.sin(t * 5) * .1; c.rotate(a); curve([4, 4, -4, -26, -26, -40, -46, -52, -78, -46, -66, -38, -70, -33, -56, -29, -58, -23, -44, -20, -44, -13, -28, -10, -26, -2, -12, 6, 4, 4], col); c.strokeStyle = k.mark; c.lineWidth = 2.4; for (const [a, b, x, y] of [[-20, -25, -56, -34], [-14, -17, -44, -23], [-8, -9, -28, -12]]) { path(() => { c.moveTo(a, b); c.lineTo(x, y); }); c.stroke(); } }
  else { curve([8, -8, -4, -18, -16, -10, -36, 4, -48, 14, -36, 15, -30, 11, -24, 16, -18, 11, -4, 16, 6, 8, 12, 2, 8, -8], col); c.strokeStyle = k.mark; c.lineWidth = 2.2; for (const q of [-22, -12, -2]) { path(() => { c.moveTo(q, -2); c.quadraticCurveTo(q - 2, 5, q - 8, 9); }); c.stroke(); } }
  c.restore();
}
// Belly coils stand in for legs on a snake
function coils(x, y, gy, k, far, z, t, ang) {
  if (far) return; c.save(); c.translate(x, gy); c.rotate(ang); for (const q of [-13, 0, 13]) oval(q * z, -7 * z + Math.sin(t * .09 + q) * 1.2, 11 * z, 7.5 * z, 0, k.base, 2.8);
  for (const q of [-13, 0, 13]) oval(q * z + 1, -4.4 * z + Math.sin(t * .09 + q) * 1.2, 8 * z, 3 * z, 0, k.belly, 0); c.restore();
}
function flipper(hx, hy, k, far, z, sw, ang) { c.save(); c.translate(hx, hy); c.rotate(ang + sw); c.scale(z, z); curve([-7, -4, -12, 18, -3, 31, 6, 28, 8, 8, 9, -3, 4, -7, -2, -9, -7, -4], far ? k.far : k.base); c.restore(); }

/* ---------- poses. Drawn facing right around the body centre, then flipped if needed ---------- */
const SHAPE = { cheetah: { hx: 34, r: 17 }, goat: { hx: 28, r: 20 }, frog: { hx: 19, r: 17 }, eagle: { hx: 19, r: 16 }, elephant: { hx: 42, r: 34 }, monkey: { hx: 22, r: 17 }, penguin: { hx: 21, r: 20 } };
const LEN = { cheetah: 28, goat: 25, elephant: 28, monkey: 21, frog: 10, eagle: 19, penguin: 9 };
function animal(ctx, p, t) {
  c = ctx; const id = p.id; if (id === 'snake') return serpent(p, t);
  const S = SHAPE[id], z = .62 + S.r / 48, hz = .58 + S.r / 42, k = coat(id, id), D = p.dir, A = p.a * D, air = !p.foot[0] && !p.foot[1], fast = Math.min(1, Math.abs(p.vx) / 150), g = p.gait * D, m = p.mode;
  c.save(); c.translate(p.x, p.y); c.scale(D, 1);
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], F = D > 0 ? p.foot : [p.foot[1], p.foot[0]], down = S.r + LEN[id], floor = i => F[i] ? F[i].y - p.y : null, slope = i => F[i] ? F[i].sl * D : A;
  const head = (a, turn, open, stun) => { const nl = 9 * hz, nx = S.hx + S.r * .2, ny = -S.r * .55, h = rot(nx + nl * .75, ny - nl - 5 * hz, a), n0 = rot(nx - S.r * .3, ny + S.r * .35, a); return { neck() { tube([n0, h], 13 * hz, k.base); }, face() { c.save(); c.translate(h[0] + 1, h[1]); c.rotate(turn); c.scale(hz, hz); HEAD[id](k, { open, stun, t }); c.restore(); } }; };
  const trunk = a => { c.save(); c.rotate(a); tail(id, S, k, t); c.restore(); }, torso = (a, sx = 1, sy = 1) => { c.save(); c.rotate(a); c.scale(sx, sy); body(id, S, k); c.restore(); };
  if (id === 'frog') {
    const sit = air ? 0 : -.32, a = A + sit, sq = 1 - p.charge * .22, dy = air ? 0 : p.charge * 3, kick = m === 'Kicking', drift = m === 'Drifting', at = rot(S.hx * .62, -S.r * .5, a); c.translate(0, dy);
    const legs = far => { const o = far ? 6 : -2, h = rot(-S.hx * .75, S.r * .25, a), f = rot(S.hx * .7, S.r * .4, a); let hf, ff;
      if (kick) { hf = [-46, 8 + o]; ff = [6, 20]; } else if (drift) { hf = [-20, 24 + o]; ff = [26, 12]; } else if (air) { const up = p.vy < 0; hf = up ? [-36, 24 + o * .5] : [-16, 27]; ff = up ? [24, 20] : [30, 22]; } else { hf = [-9 + o, (floor(1) ?? down) - dy]; ff = [22 + o * .6, (floor(0) ?? down) - dy]; }
      limb(id, false, h[0] + o, h[1], hf[0], hf[1], k, far, z, air ? .8 : 0, air ? .5 : slope(1)); limb(id, true, f[0] + o, f[1], ff[0], ff[1], k, far, z, 0, air ? .3 : slope(0)); };
    legs(true); torso(a, 1 + p.charge * .1, sq); legs(false); // no neck: the head sits right on the shoulders
    c.save(); c.translate(at[0], at[1] + p.charge * 2); c.rotate(a * .55); HEAD.frog(k, { t, open: m === 'Leaping' }); c.restore();
  } else if (id === 'eagle') {
    const up = air || p.wet > .3, dive = m === 'Diving', a = up ? A : A - .7, H = head(a, up ? A * .3 : 0, p.flap > .15), hip = rot(-3, S.r * .5, a), w = far => { const s = rot(S.hx * .35, -S.r * .5, a); if (up && !dive) wing(s[0], s[1], k, far, z * 1.18, p.flap, 1, t, a + (m === 'Swooping up' ? .4 : 0)); else wing(s[0], s[1], k, far, z * (dive ? 1.15 : .95), 0, 0, t, a + (up ? 0 : .12)); };
    const leg = far => { const o = far ? 5 : -3, ph = g / 11 + (far ? Math.PI : 0); if (up) limb(id, false, hip[0] + o, hip[1], -22 + o, hip[1] + 13, k, far, z, 1, .8); else { const y = floor(0) ?? down; limb(id, false, hip[0] + o, hip[1], hip[0] + 5 + o + Math.cos(ph) * 9 * fast, y - Math.max(0, -Math.sin(ph)) * 7 * fast, k, far, z, 0, slope(0)); } };
    w(true); leg(true); trunk(a); H.neck(); torso(a); leg(false); H.face(); w(false);
  } else if (id === 'penguin') {
    const flat = p.belly || p.wet > .35, ph = g / 9, a = flat ? A : -1.32 + Math.sin(ph) * .13 * fast, y0 = flat ? 2 : -9, swimming = m === 'Swimming', pad = m === 'Paddling on belly';
    c.translate(0, y0); const fy = (floor(0) ?? down) - y0, foot = (x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); poly([[-6, -7], [5, -7], [15, 0], [-6, 0]], '#f6a12c', 2.6); c.restore(); }, tip = rot(-S.hx - S.r * .45, 3, a);
    if (flat) { const w = swimming ? Math.sin(t * 16) * .35 : 0; foot(tip[0] - 4, tip[1] + 2, Math.PI + a + w); foot(tip[0] - 2, tip[1] + 7, Math.PI + a - w); } else for (const far of [1, 0]) { const q = ph + far * Math.PI; foot((far ? 5 : -4) + Math.cos(q) * 7 * fast, fy - (air ? -2 : Math.max(0, -Math.sin(q)) * 6 * fast), air ? .4 : slope(0)); }
    const fl = far => { const s = rot(S.hx * .35, flat ? -2 : 0, a), sw = swimming ? Math.sin(t * 14 + far) * .8 : pad ? Math.sin(p.gait / 14) * .7 : air ? -.5 + Math.sin(t * 25) * .3 : Math.sin(ph + far) * .25 * fast; flipper(s[0], s[1], k, far, z, flat ? 1.15 + sw + a : .15 + sw + (air ? .9 : 0), 0); };
    fl(1); trunk(a); torso(a); const h = flat ? rot(S.hx + 9, -7, a) : rot(S.hx + 13, 1, a), n0 = rot(S.hx * .6, 0, a); tube([n0, h], 17 * hz, k.base); c.save(); c.translate(...h); c.rotate(flat ? a * .7 : 0); c.scale(hz, hz); HEAD.penguin(k, { t, open: m === 'Hopping' }); c.restore(); fl(0);
  } else {
    const gallop = m === 'Galloping', big = id === 'elephant', hang = !!p.ring, climb = m === 'Climbing' && id === 'monkey', wall = p.cling, skid = m === 'Skidding' || m === 'Braking', L = LEN[id], ph = g / (gallop ? 30 : 13 + L * .55), flex = gallop ? Math.sin(ph) * .09 : 0, a = hang ? A - 1.05 : id === 'monkey' && !climb ? A - .3 : A + flex, sx = gallop ? 1 + Math.cos(ph) * .07 : 1;
    const H = head(a, hang ? .1 : climb ? .9 : -a * .55, big && (m === 'Wading' || p.stomp > 0 || m === 'Charging') || m === 'Leaping', false), off = gallop ? [0, .55, Math.PI, Math.PI + .55] : big ? [0, Math.PI, Math.PI / 2, Math.PI * 1.5] : [0, Math.PI, Math.PI, 0];
    const leg = (i, far) => {
      const h = rot((i ? -1 : 1) * S.hx * .9 * sx + (far ? 7 : -3), S.r * .3, a); let x, y, lift = 0, an = slope(i);
      if (hang) { if (!i) { const q = p.ring; const gx = (q.x - p.x) * D, gy = q.y - p.y, u = clamp(p.vx * D / 320, -1, 1), end = far ? [h[0] + 30 + u * 22, h[1] - 6 - u * 26] : [gx, gy]; tube(far ? [h, [h[0] + 26 + u * 4, h[1] + 16 - u * 14], end] : [h, [(h[0] + gx) / 2 + 3, (h[1] + gy) / 2], end], 7.5 * z, far ? k.far : k.base); oval(end[0], end[1], 6.5, 5.5, 0, k.belly, 2.6); return; } x = h[0] - 10 + (far ? 12 : 0) - clamp(p.vx * D * .03, -9, 9); y = h[1] + 25; an = .6; }
      else if (wall) { // every hoof stays on a foothold until the body has gone past it
        const n = [wall.nx * D, wall.ny], up = [-n[1], n[0]], s = wall.dist + h[0] * n[0] + h[1] * n[1], b = [h[0] - n[0] * s, h[1] - n[1] * s], q = -(p.y + b[1]) / Move.HOLD + (i ? .1 : .35), w = Math.floor(q), e = clamp((q - w - (far ? .3 : .42)) / .5, 0, 1), sm = e * e * (3 - 2 * e), y1 = Math.max(wall.top, -(w + sm) * Move.HOLD) - p.y, g = (y1 - b[1]) / up[1]; lift = Math.sin(e * Math.PI);
        x = b[0] + up[0] * g + n[0] * lift * 9; y = y1 + n[1] * lift * 9; an = Math.atan2(up[1], up[0]) * (lift > .1 ? .8 : .55); }
      else if (climb) { const q = t * 13 + (i + far) * Math.PI; x = S.r + 7; y = h[1] - (i ? 6 : 24) + Math.sin(q) * (i ? 11 : 17); an = -1.4; }
      else if (p.wet > .4 && !big) { const q = t * 9 + off[i * 2 + +far]; x = h[0] + Math.cos(q) * 13 * z; y = h[1] + 22 + Math.sin(q) * 8; }
      else if (!F[i]) { const up = p.vy < 0, kick = m === 'Wall kick'; if (big) { x = h[0] + (i ? -4 : 8); y = Math.min(h[1] + S.r * .7 + L, (F[1 - i] ? F[1 - i].y - p.y : 1e9)); if (p.stomp > .2 && !i) { x = h[0] + 22 - (far ? 8 : 0); y = h[1] + 26; } } else { x = h[0] + (i ? -1 : 1) * (up || kick ? 22 : 9) * z * (id === 'monkey' && !i ? 1.6 : 1) + (far ? 5 : 0); y = h[1] + (S.r * .7 + L) * (up ? (i ? .85 : .55) : .9); } lift = i ? .7 : -.3; an = a; }
      else { const st = (gallop ? 27 : 9 + L * .42) * fast, q = ph + off[i * 2 + +far]; x = h[0] + (skid ? 17 - i * 4 : Math.cos(q) * st + 2); lift = skid ? 0 : Math.max(0, -Math.sin(q)) * fast; y = floor(i) + (x - h[0]) * Math.tan(clamp(an, -1.1, 1.1)) - lift * (gallop ? 19 : big ? 11 : 6 + L * .35); if (skid) an -= .25; }
      limb(id, !i, h[0], h[1], x, y, k, far, z, lift, an);
    };
    leg(1, true); leg(0, true); trunk(a); H.neck(); torso(a, sx); leg(1, false); if (!hang) leg(0, false); H.face(); if (hang) leg(0, false);
  }
  c.restore();
}
function serpent(p, t) {
  const k = coat('snake', 'snake'), N = p.n, face = p.face || 1, move = Math.min(1, Math.abs(p.vx) / 120) * (p.charge ? 0 : 1), pts = [];
  for (let i = 0; i < N.length - 1; i++) for (let j = 0; j < 4; j++) { const q = i + j / 4, a = N[Math.max(0, i - 1)], b = N[i], d = N[i + 1], e = N[Math.min(N.length - 1, i + 2)], u = j / 4, f = n => .5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3), w = q < 2 ? 6.5 + q * .9 : 8.4 * Math.min(1, (15 - q) / 8); pts.push([f('x'), f('y') - Math.max(0, Math.sin(p.gait * face * .075 + q * .95)) * 4.5 * move * (b.c || d.c ? 1 : .3) - p.charge * (q < 1.5 ? 15 : (1 + Math.sin(q * 1.9 + 1)) * 8), Math.max(1.6, w), q]); }
  c.fillStyle = INK; for (const [x, y, w] of pts) { c.beginPath(); c.arc(x, y, w + 3, 0, TAU); c.fill(); } c.fillStyle = k.base; for (const [x, y, w] of pts) { c.beginPath(); c.arc(x, y, w, 0, TAU); c.fill(); }
  pts.forEach(([x, y, w, q], i) => { if (i % 6 === 4 && q < 13) oval(x, y - w * .35, w * .5, w * .42, 0, k.mark, 0); });
  const h = { x: N[0].x, y: N[0].y - p.charge * 15 }, b = N[2], a = p.charge ? 0 : Math.atan2(h.y - b.y, (h.x - b.x) * face); c.save(); c.translate(h.x, h.y); c.scale(face, 1); c.rotate(clamp(a, -1.5, 1.5)); c.scale(.92, .92); c.translate(-2, 3); HEAD.snake(k, { t, open: p.mode === 'Striking', flick: Math.sin(t * 3) > .6 }); c.restore();
}
function icon(ctx, id, w) { c = ctx; c.save(); c.translate(w / 2, w / 2); c.scale(w / 74, w / 74); c.translate(-4, 11); if (id === 'goat') c.translate(3, 4); HEAD[id](coat(id, id), { t: 0 }); c.restore(); }

function rock(ctx, k) { c = ctx; c.save(); c.translate(k.x, k.y); c.rotate(k.a); const r = k.r; poly([[-r, -4], [-r * .7, -r * .75], [0, -r], [r * .75, -r * .7], [r, 2], [r * .65, r * .8], [-r * .1, r], [-r * .8, r * .65]], '#9c8b86'); poly([[-r * .5, -r * .5], [0, -r * .75], [r * .35, -r * .45], [-r * .1, -r * .2]], '#bdb0a8', 0); c.strokeStyle = INK; c.lineWidth = 2; path(() => { c.moveTo(r * .2, r * .1); c.lineTo(r * .45, r * .45); }); c.stroke(); c.restore(); }
return { SKIN, INK, mix, animal, icon, rock, use: x => { c = x; }, tube: (x, ...a) => { c = x; tube(...a); }, oval: (x, ...a) => { c = x; oval(...a); }, poly: (x, ...a) => { c = x; poly(...a); }, curve: (x, ...a) => { c = x; curve(...a); } };
})();
