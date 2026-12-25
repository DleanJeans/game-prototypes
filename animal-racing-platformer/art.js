// All drawing. Every part is painted in the colours of the body it is stitched to.
const Art = (() => {
const C = Core, INK = '#2b1f2b', TAU = Math.PI * 2;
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
  // The stitches that hold it all together
  c.strokeStyle = INK; c.lineWidth = 1.8; for (const s of [-1, 1]) { path(() => { const q = s * B.hx * .62; c.moveTo(q, -r * .55); c.quadraticCurveTo(q + s * 4, 0, q, r * .45); for (let i = -2; i <= 2; i++) { c.moveTo(q - 3.4 + s * 1.6, i * r * .19); c.lineTo(q + 3.4 + s * 1.6, i * r * .19); } }); c.stroke(); }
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

/* ---------- the whole animal ---------- */
// p: x, y, a, gait, t, feet [{y, sl}|null, ...], plus moods. Used by the garage and the race alike.
function creature(ctx, b, p) {
  c = ctx; const s = p.s || C.specOf(b), B = s.B, z = .62 + B.r / 48, k = { b: coat(b.body, b.body), h: coat(b.body, b.head), f: coat(b.body, b.front), r: coat(b.body, b.hind) };
  const ca = Math.cos(p.a), sa = Math.sin(p.a), at = (x, y) => [p.x + x * ca - y * sa, p.y + x * sa + y * ca], fast = Math.min(1, Math.abs(p.vx || 0) / 160);
  const pair = (i, far) => {
    const id = i ? b.hind : b.front, kk = i ? k.r : k.f, L = i ? s.h : s.f, foot = p.feet[i], [hx, hy] = at((i ? -1 : 1) * B.hx * .9 + (far ? 7 : -3), B.r * .3), rest = B.r * .7 + L.len, ph = p.gait / (15 + L.len * .75) + (far ? 2.2 : 0) + (i ? 1.4 : 0);
    const gy = foot ? foot.y : hy + rest + 4, ang = foot ? foot.sl : p.a;
    if (id === 'snake') return coils(hx, hy, Math.min(gy, hy + rest + 10), kk, far, z, p.gait, ang);
    if (id === 'eagle' && !i && (!foot || p.wet > .4)) return wing(hx, hy - B.r * .5, kk, far, z, p.flap, 1, p.t, p.a);
    if (id === 'penguin' && !i) { const up = !foot || p.slide || p.wet > .4; return flipper(hx, hy - B.r * .3, kk, far, z * (up ? 1 : Math.min(1.1, (gy - hy + B.r * .3) / 30 / z)), up ? 1.1 + Math.sin(p.t * 12 + (far ? 1 : 0)) * (p.wet > .2 ? .6 : .15) : Math.sin(ph) * .5 * fast, p.a); }
    let fx, fy, lift = 0;
    if (p.wet > .4) { fx = hx + Math.cos(ph + p.t * 8) * 13 * z - 6; fy = hy + rest * .8 + Math.sin(ph + p.t * 8) * 7; }
    else if (!foot || p.slide) { fx = hx + (i ? -1 : 1) * (p.slide ? 26 : 13) * z; fy = p.slide && foot ? Math.min(gy - 3, hy + 8) : hy + rest * (p.vy < 0 && i ? 1.05 : .82); lift = i ? .7 : -.3; }
    else { const st = (9 + L.len * .45) * fast; fx = hx + Math.cos(ph) * st + 2; lift = Math.max(0, -Math.sin(ph)) * fast; const y0 = gy + (fx - hx) * Math.tan(clamp(foot.sl, -1.1, 1.1)); fy = y0 - lift * (6 + L.len * .35); }
    limb(id, !i, hx, hy, fx, fy, kk, far, z, lift, ang); if (id === 'eagle' && !i) wing(hx, hy - B.r * .6, kk, far, z * .9, 0, 0, p.t, p.a);
  };
  const clamp = C.clamp;
  pair(1, true); pair(0, true);
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); tail(b.body, B, k.b, p.t);
  const nx = B.hx + B.r * .2, ny = -B.r * .55, hz = .58 + B.r / 42, nl = (b.head === 'snake' ? 17 : 9) * hz, hx = nx + nl * .75, hy = ny - nl - 5 * hz + Math.sin(p.gait / 24) * 1.6 * fast;
  tube([[nx - B.r * .3, ny + B.r * .35], [hx, hy]], 13 * hz, k.b.base); body(b.body, B, k.b); c.restore();
  pair(1, false); if (!(b.front === 'eagle' && !p.feet[0])) pair(0, false);
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); tube([[hx - 5 * hz, hy + 7 * hz], [hx, hy]], 11 * hz, k.b.base);
  c.translate(hx + 1, hy); c.rotate(-p.a * .55 + (p.charge ? .5 : 0)); c.scale(hz, hz); HEAD[b.head](k.h, { open: p.open, stun: p.stun, t: p.t, flick: Math.sin(p.t * 3) > .75 }); c.restore();
  if (b.front === 'eagle' && !p.feet[0]) pair(0, false);
}
// One part on its own, for the picker
function part(ctx, slot, id, bodyId, w, h) {
  c = ctx; const k = coat(bodyId, id), B = C.BODIES[id]; c.save(); c.translate(w / 2, h / 2);
  if (slot === 'head') { c.scale(w / 72, w / 72); c.translate(-4, 11); if (id === 'goat') c.translate(3, 4); HEAD[id](k, { t: 0 }); }
  if (slot === 'body') { const own = coat(id, id), z = w / (B.hx * 2 + B.r * 1.2 + 48) * (.72 + B.r / 120); c.scale(z, z); c.translate(8, 0); tail(id, B, own, 0); body(id, B, own); }
  if (slot === 'front' || slot === 'hind') {
    const f = slot === 'front', z = w / 62; c.scale(z, z);
    if (id === 'snake') { c.translate(0, 9); coils(0, 0, 0, k, false, f ? 1 : .85, 0, 0); if (!f) tube([[-18, -6], [-28, -8]], 6, k.base); }
    else if (id === 'eagle' && f) { c.translate(30, 26); c.scale(.72, .72); wing(0, 0, k, false, 1, 0, 1, 0, .35); }
    else if (id === 'penguin' && f) flipper(-3, -13, k, false, 1.05, .15, 0);
    else limb(id, f, f ? 1 : -4, -17, f ? 0 : -1, 21, k, false, id === 'elephant' ? .95 : 1.05, 0, 0);
  }
  c.restore();
}

/* ---------- food and things on the course ---------- */
const FOOD = {
  meat() { tube([[-13, 9], [-5, 3]], 5, '#fff6e2'); oval(-14, 7, 3.4, 3.4, 0, '#fff6e2', 2.4); oval(-11, 12, 3.4, 3.4, 0, '#fff6e2', 2.4); tube([[-12, 9], [-5, 3]], 4, '#fff6e2'); oval(4, -3, 13, 10.5, -.6, '#c8452f'); oval(6, -6, 6, 3.6, -.6, '#ec8a69', 0); },
  fruit() { curve([0, -9, 5, -19, 12, -16, 8, -8, 0, -9], '#5da33a', 2.4); oval(-5, 3, 9.5, 10.5, 0, '#f0452f'); oval(6, 4, 9, 9.8, 0, '#f0452f'); oval(.5, 5, 7, 8.6, 0, '#f0452f', 0); oval(-7, -1, 2.6, 3.6, .5, '#ffb1a0', 0); },
  leaf() { tube([[0, 14], [0, 4]], 3, '#8a5b34'); curve([0, 8, -20, 6, -15, -10, -4, -8, 0, 8], '#6fb93f'); curve([0, 8, 20, 6, 15, -10, 4, -8, 0, 8], '#6fb93f'); curve([0, 7, -11, -8, 0, -18, 11, -8, 0, 7], '#93d155'); },
  bug(t) { c.save(); const q = Math.sin(t * 30) * .3; for (const s of [-1, 1]) oval(s * 8, -8, 9, 5, s * (.6 + q), '#e8f7ff', 2.2); c.restore(); oval(0, 2, 8, 10, 0, '#7a4a8c'); oval(0, -8, 5.5, 5, 0, '#4d2d5c'); c.strokeStyle = '#ffd24a'; c.lineWidth = 3; path(() => { c.moveTo(-6, 1); c.lineTo(6, 1); c.moveTo(-5, 6); c.lineTo(5, 6); }); c.stroke(); },
  fish(t) { const w = Math.sin(t * 9) * 3; poly([[-9, 0], [-19, -8 + w], [-17, 8 + w]], '#f07f2c'); curve([-12, 0, 0, -14, 15, 0, 0, 14, -12, 0], '#ff9d3e'); c.strokeStyle = '#fff'; c.lineWidth = 3; path(() => { c.moveTo(0, -5); c.quadraticCurveTo(3, 0, 0, 5); }); c.stroke(); eye(7, -2, 3, {}); },
};
function food(ctx, k, x, y, t, z = 1) { c = ctx; c.save(); c.translate(x, y); c.scale(z, z); FOOD[k](t); c.restore(); }
function rock(ctx, k) { c = ctx; c.save(); c.translate(k.x, k.y); c.rotate(k.a); const r = k.r; poly([[-r, -4], [-r * .7, -r * .75], [0, -r], [r * .75, -r * .7], [r, 2], [r * .65, r * .8], [-r * .1, r], [-r * .8, r * .65]], '#9c8b86'); poly([[-r * .5, -r * .5], [0, -r * .75], [r * .35, -r * .45], [-r * .1, -r * .2]], '#bdb0a8', 0); c.strokeStyle = INK; c.lineWidth = 2; path(() => { c.moveTo(r * .2, r * .1); c.lineTo(r * .45, r * .45); }); c.stroke(); c.restore(); }
function peel(ctx, x, y) { c = ctx; c.save(); c.translate(x, y); curve([-3, -20, -7, -10, -21, -3, -12, 3, 0, -7, 12, 3, 21, -3, 7, -10, 3, -20, 0, -23, -3, -20], '#ffd93b', 2.6); c.restore(); }
return { SKIN, INK, mix, coat, creature, part, food, rock, peel, use: x => { c = x; }, tube: (x, ...a) => { c = x; tube(...a); }, oval: (x, ...a) => { c = x; oval(...a); }, poly: (x, ...a) => { c = x; poly(...a); }, curve: (x, ...a) => { c = x; curve(...a); } };
})();
