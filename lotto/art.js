// All pictures, drawn as SVG strings.
const Art = (() => {
const svg = (b, w, h, x = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${x}>${b}</svg>`;
const G = '#12594c', R = '#d3281e', K = '#1f1a14', T = '#bfe0d6', Y = '#f0b735';
const big = (t, c = G) => `<text x="44" y="60" font-family="Lalezar" font-size="52" text-anchor="middle" fill="${c}">${t}</text>`;
const slab = (x, y, c, w = 26, h = 38) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
const card = {
  copy: slab(8, 24, G) + slab(54, 24, T) + `<path d="M36 40h8v-7l11 10-11 10v-7h-8z" fill="${R}"/>`,
  back: slab(8, 24, T) + slab(54, 24, G) + `<path d="M52 40h-8v-7L33 43l11 10v-7h8z" fill="${R}"/>`,
  flip: `<path d="M22 34a22 22 0 0 1 40-6M66 50a22 22 0 0 1-40 6" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/><path d="M66 14v17H49zM22 70V53h17z" fill="${G}"/>`,
  up: big('+1'), down: big('−1'), shadow: `<text x="50" y="66" font-family="Lalezar" font-size="50" text-anchor="middle" fill="${T}">+5</text>` + big('+5'), twin: big('22'),
  peek: `<path d="M6 42q38-38 76 0q-38 38-76 0z" fill="#fff" stroke="${G}" stroke-width="6"/><circle cx="44" cy="42" r="13" fill="${G}"/><circle cx="49" cy="37" r="4" fill="#fff"/>`,
  extra: slab(12, 28, T) + slab(50, 28, T) + `<path d="M31 8h26v38H31z" fill="${G}"/><path d="M41 16h6v8h8v6h-8v8h-6v-8h-8v-6h8z" fill="#fff"/><path d="M36 54h16l-8 12z" fill="${R}"/>`,
  trio: slab(4, 26, T, 26, 36) + slab(58, 26, T, 26, 36) + slab(29, 16, G, 30, 50),
  promote: `<path d="M44 4l12 25 27 4-20 19 5 27-24-13-24 13 5-27L5 33l27-4z" fill="${R}"/><path d="M44 24v28M33 36l11-12 11 12" stroke="#fff" stroke-width="6" fill="none"/>`,
  tea: `<path d="M20 18h48l-6 54H26z" fill="${T}"/><path d="M23 34h42l-5 38H27z" fill="#9c5a1c"/><rect x="32" y="40" width="14" height="14" fill="#fff" opacity=".6" transform="rotate(12 39 47)"/><path d="M58 4L48 44" stroke="${R}" stroke-width="5"/>`,
  mouth: `<path d="M8 34q18-20 36-8q18-12 36 8q-14 34-36 34T8 34z" fill="${R}"/><path d="M18 36h52q-8 18-26 18T18 36z" fill="#5c0f0a"/><path d="M24 36h40v7H24z" fill="#fff"/>`,
  sore: `<circle cx="44" cy="42" r="32" fill="${Y}"/><path d="M26 32l12 6M62 32l-12 6" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M30 62q14-14 28 0" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M64 42q9 14 0 16q-9-2 0-16z" fill="#3a7ca5"/>`,
  wipe: `<path d="M60 6L42 42" stroke="#7a4a24" stroke-width="7" stroke-linecap="round"/><path d="M28 38l24 12-10 26q-18 2-30-10z" fill="${Y}"/><path d="M28 38l24 12-3 7-24-12z" fill="${R}"/><circle cx="66" cy="66" r="4" fill="${G}"/><circle cx="76" cy="56" r="3" fill="${G}"/>`,
  bribe: `<path d="M10 20h68v46H10z" fill="${R}"/><path d="M10 20l34 26 34-26z" fill="#a51b13"/><circle cx="44" cy="46" r="9" fill="${Y}"/>`,
  snitch: `<path d="M8 32h72q-8 8-36 8T8 32z" fill="${K}"/><path d="M24 32q0-24 20-24t20 24z" fill="#4a4640"/><path d="M22 44h18v11H24zM48 44h18l-2 11H48z" fill="${K}"/><path d="M38 47h12" stroke="${K}" stroke-width="4"/><path d="M34 68h20" stroke="${R}" stroke-width="5" stroke-linecap="round"/>`,
};
const tile = {
  tea: `<path d="M4 18L12 6h40l8 12z" fill="${R}"/><path d="M4 18h14v7q-7 6-14 0zM32 18h14v7q-7 6-14 0z" fill="${R}"/><path d="M18 18h14v7q-7 6-14 0zM46 18h14v7q-7 6-14 0z" fill="#fff"/><path d="M10 40h44v6H10zM14 46h5v14h-5zM45 46h5v14h-5z" fill="#7a4a24"/><path d="M24 30h12v10H24z" fill="${G}"/>`,
  speaker: `<path d="M8 26h12L46 8v48L20 38H8z" fill="${G}"/><path d="M46 8q12 24 0 48z" fill="#0b3d35"/><path d="M14 38h9l4 18h-9z" fill="#6d6250"/>`,
  bike: `<circle cx="15" cy="46" r="11" fill="${K}"/><circle cx="49" cy="46" r="11" fill="${K}"/><circle cx="15" cy="46" r="5" fill="#fff"/><circle cx="49" cy="46" r="5" fill="#fff"/><path d="M8 32q12-10 22 0l8 6 6-22h8l4 24-8 6H22z" fill="#3a7ca5"/><path d="M10 24h24v6H10z" fill="${K}"/>`,
  mirror: `<rect x="14" y="4" width="36" height="56" rx="18" fill="#7a4a24"/><rect x="20" y="10" width="24" height="44" rx="12" fill="${T}"/><path d="M24 34l14-18M28 44l14-18" stroke="#fff" stroke-width="4"/>`,
  lamp: `<path d="M28 20h7v40h-7z" fill="${K}"/><path d="M14 22L24 6h16l10 16z" fill="${G}"/><ellipse cx="32" cy="24" rx="14" ry="6" fill="#ffc93a"/>`,
  altar: `<path d="M8 34h48v8H8zM14 42h6v18h-6zM44 42h6v18h-6z" fill="#8f1710"/><path d="M22 22h20l-3 12H25z" fill="#d99a1c"/><path d="M27 22V6M32 22V2M37 22V6" stroke="${R}" stroke-width="3"/>`,
  pig: `<ellipse cx="32" cy="36" rx="25" ry="18" fill="#d9704a"/><path d="M14 48h9v10h-9zM40 48h9v10h-9z" fill="#b65532"/><circle cx="54" cy="34" r="8" fill="#e98b68"/><path d="M40 20l10-8 2 13z" fill="#b65532"/><path d="M24 22h16" stroke="#5c2512" stroke-width="4"/><circle cx="46" cy="31" r="2.5" fill="${K}"/>`,
  rooster: `<path d="M10 14q-6 34 22 42q22-4 18-32l-8-8-10 14q-14 4-22-16z" fill="#a8481c"/><path d="M10 14q-10 20 6 36q-2-20 8-22z" fill="${G}"/><path d="M38 16q0-10 9-10t9 10v10H40z" fill="#d9822b"/><path d="M40 8q2-8 6-3q4-6 6 0q5-2 3 5z" fill="${R}"/><path d="M56 15l7 4-7 3z" fill="${Y}"/><circle cx="49" cy="14" r="2.4" fill="${K}"/><path d="M28 55v7M38 53v9" stroke="#d99a1c" stroke-width="4"/>`,
  pawn: `<path d="M6 22h52v36H6z" fill="#3a5a78"/><path d="M2 22L12 8h40l10 14z" fill="#24405a"/><path d="M14 34h14v24H14z" fill="#1b2d3d"/><circle cx="44" cy="40" r="9" fill="${Y}"/><path d="M44 34v12M40 38h8" stroke="#7a4a24" stroke-width="2.5"/>`,
  row: `<path d="M4 16h50v28H4l9-14z" fill="${R}"/><path d="M52 8h6v52h-6z" fill="#7a4a24"/><path d="M22 30h22" stroke="#ffe28a" stroke-width="6"/>`,
  col: `<path d="M20 4h24v48l-12-9-12 9z" fill="${R}"/><path d="M32 12l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#ffe28a"/><path d="M14 2h36v5H14z" fill="#7a4a24"/>`,
  cat: `<path d="M14 20L16 6l11 8h10l11-8 2 14q4 10-4 18l6 22H12l6-22q-8-8-4-18z" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="25" cy="24" r="2.6" fill="${K}"/><circle cx="39" cy="24" r="2.6" fill="${K}"/><path d="M20 38h24v5H20z" fill="${R}"/><circle cx="32" cy="47" r="5" fill="${Y}"/>`,
};
const HAIR = {
  short: c => `<path d="M-60 40q-4-60 60-62t60 62q-10-30-34-36q-40 14-66-2q-16 10-20 38z" fill="${c}"/>`,
  bun: c => `<path d="M-62 90q-14-120 62-116t62 116q-4-60-40-84q-44 30-74 14q-8 30-10 70z" fill="${c}"/><circle cy="-34" r="22" fill="${c}"/>`,
  long: c => `<path d="M-60 150q-24-176 60-174t60 174q-14 4-22-8q14-90-14-132q-36 24-62 8q-12 60 2 126q-10 10-24 6z" fill="${c}"/>`,
  bald: c => `<path d="M-61 66q-8-30 6-42q-2 26 4 40zM61 66q8-30-6-42q2 26-4 40z" fill="${c}"/>`,
  spiky: c => `<path d="M-60 36l-4-36 18 8 2-28 20 16 12-26 16 24 20-18 4 26 22-6-10 40q-14-22-30-24q-36 10-52 0q-12 8-18 24z" fill="${c}"/>`,
  nonla: () => `<path d="M-60 60q-4-40 60-40t60 40z" fill="#231a16"/><path d="M0-66L96 24q-96 28-192 0z" fill="#e8cf94"/><path d="M0-66L96 24q-48 14-96 14z" fill="#caa963"/>`,
  cap: () => `<path d="M-60 16q0-46 60-46t60 46z" fill="#2f3a3a"/><path d="M-74 14h148q-20 18-74 18T-74 14z" fill="#1e2626"/>`,
};
const FACE = {
  'Cô Lan': ['bun', '#231a16', '#b5446e', 0], 'Chú Bảy': ['short', '#4a4640', '#3a7ca5', 1, 'tash'], 'Bà Tư': ['bun', '#c9c5bd', '#6b4a8a', 0], 'Anh Dũng': ['spiky', '#1c1512', '#d2691e', 1], 'Thầy Hùng': ['short', '#231a16', '#f4f1ea', 0, 'specs'],
  'Chị Hoa': ['long', '#3a2015', '#c23b22', 0], 'Ông Sáu': ['bald', '#c9c5bd', '#7d8a4a', 1, 'beard'], 'Tí': ['spiky', '#1c1512', '#2f9e8f', 0], 'Anh Long': ['short', '#1c1512', '#1f1a14', 1, 'shades'],
  stranger: ['cap', '', '#5a5f63', 0, 'shades'], n0: ['nonla', '', '#4b7f52', 1], n1: ['long', '#1c1512', '#d99a1c', 0], n2: ['bald', '#4a4640', '#8a5a9c', 1],
};
const face = key => {
  const [h, hc, shirt, dark, ex] = FACE[key] || FACE.n0, a = dark ? '#d9a273' : '#e8b88c', b = dark ? '#bf8456' : '#cf9a6b', ln = '#9c623a';
  const X = { tash: `<path d="M-24 82q24-14 48 0q-12 4-24 0q-12 4-24 0z" fill="${hc}"/>`, beard: `<path d="M-30 92q30 14 60 0q-4 44-30 50q-26-6-30-50z" fill="${hc}"/>`,
    specs: `<g fill="none" stroke="${K}" stroke-width="4"><circle cx="-23" cy="58" r="15"/><circle cx="23" cy="58" r="15"/><path d="M-8 58H8"/></g>`, shades: `<path d="M-44 48h38l-4 20h-30zM6 48h38l-4 20H10z" fill="#15181a"/><path d="M-10 53h20" stroke="#15181a" stroke-width="5"/>` }[ex] || '';
  return `<path d="M-92 420V250q0-112 92-112t92 112v170z" fill="${shirt}"/><path d="M0 138q50 0 74 40l18 72v170H0z" opacity=".13"/><path d="M-24 104h48v44q-24 26-48 0z" fill="${b}"/>
<ellipse cy="58" rx="58" ry="68" fill="${a}"/><path d="M14-9q44 10 44 67t-44 67q24-60 0-134z" fill="${b}" opacity=".55"/><circle cx="-58" cy="62" r="12" fill="${a}"/><circle cx="58" cy="62" r="12" fill="${b}"/>
${HAIR[h](hc)}<path d="M-34 42q12-8 22 0M12 42q12-8 22 0" stroke="#2a1d14" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-22" cy="58" r="5" fill="#2a1d14"/><circle cx="23" cy="58" r="5" fill="#2a1d14"/><path d="M-2 62q-9 16 3 18" stroke="${ln}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${key === 'stranger' ? 'M-14 98h28' : 'M-18 96q18 14 36 0'}" stroke="#7a2c20" stroke-width="5" fill="none" stroke-linecap="round"/>${X}`;
};
const stall = keys => svg(`<rect width="790" height="620" fill="${Y}"/><rect width="790" height="54" fill="#0b3d35" opacity=".12"/>
<rect x="36" y="100" width="150" height="250" fill="${G}"/><path d="M111 100v250M36 142h150M36 184h150M36 226h150M36 268h150M36 310h150" stroke="#0b3d35" stroke-width="5"/><rect x="26" y="88" width="170" height="16" fill="#d99a1c"/>
<rect x="600" y="80" width="160" height="420" fill="#7a4a24"/><rect x="614" y="94" width="132" height="406" fill="#2b1a10"/><path d="M0 470h790v150H0z" fill="#c98f1c"/>
<path d="M0 56q100 50 200 20t220 14 220-6 150-20" stroke="${K}" stroke-width="3" fill="none"/>${[60, 190, 320, 450, 580, 720].map((x, i) => `<path d="M${x - 18} ${[74, 78, 78, 92, 86, 78][i]}h36l-18 34z" fill="${[R, '#fffaf0', G][i % 3]}"/>`).join('')}
${keys[2] ? `<g transform="translate(690 262) scale(.8)">${face(keys[2])}</g>` : ''}${keys[1] ? `<g transform="translate(560 248) scale(.86)">${face(keys[1])}</g>` : ''}${keys[0] ? `<g transform="translate(330 200) scale(1.45)">${face(keys[0])}</g>` : ''}
<path d="M0 560h790v60H0z" fill="#8a4f25"/><path d="M0 560h790v18H0z" fill="#b06a34"/>
<g transform="translate(60 496)"><path d="M0 24h110l-8 72H8z" fill="${R}"/><path d="M0 24h110l-2 14H2z" fill="#a51b13"/><ellipse cx="55" cy="24" rx="55" ry="12" fill="#e9584e"/><path d="M34 20h42" stroke="#5c0f0a" stroke-width="5"/><text x="55" y="76" font-size="25" fill="#fff" text-anchor="middle" font-family="Lalezar">TIỀN</text></g>
<g transform="translate(690 482)"><path d="M0 10h60l-7 92H7z" fill="#fff" opacity=".45"/><path d="M3 40h54l-5 60H8z" fill="#9c5a1c"/><rect x="14" y="46" width="18" height="18" fill="#fff" opacity=".6" transform="rotate(12 23 55)"/><path d="M40-16L28 50" stroke="${G}" stroke-width="5"/></g>`, 790, 620, 'class="stall" preserveAspectRatio="xMidYMax slice"');
const house = (i) => { // one shopfront for the start page
  const c = [['#e8d9b8', R], ['#d8694f', G], ['#7fb5a6', R]][i], shut = (x, y) => `<rect x="${x}" y="${y}" width="58" height="84" fill="${G}"/><path d="M${x + 29} ${y}v84M${x} ${y + 21}h58M${x} ${y + 42}h58M${x} ${y + 63}h58" stroke="#0b3d35" stroke-width="3"/>`;
  const front = [
    `<rect x="40" y="286" width="220" height="114" fill="#2b1a10"/>` + [72, 72, 27].map((n, j) => `<g transform="translate(${64 + j * 60} 304)"><rect width="52" height="66" rx="6" fill="${j < 2 ? R : '#fffaf0'}"/><text x="26" y="46" font-family="Lalezar" font-size="34" text-anchor="middle" fill="${j < 2 ? '#fff' : K}">${n}</text></g>`).join(''),
    `<rect x="40" y="286" width="220" height="114" fill="#2b1a10"/><g transform="translate(150 312) scale(.62)">${face('Chú Bảy')}</g><path d="M30 384h240v16H30z" fill="#b06a34"/>`,
    `<rect x="40" y="286" width="220" height="114" fill="#0b3d35"/>` + Array.from({ length: 18 }, (_, j) => `<rect x="${49 + j % 6 * 34}" y="${293 + Math.floor(j / 6) * 34}" width="30" height="30" rx="3" fill="${[7, 8, 13].includes(j) ? '#ffe28a' : '#1d6e5f'}"/>`).join('') + `<g transform="translate(86 329) scale(.42)">${tile.speaker}</g><g transform="translate(120 329) scale(.42)">${tile.rooster}</g><g transform="translate(86 363) scale(.42)">${tile.tea}</g>`][i];
  return svg(`<path d="M20 ${[40, 14, 56][i]}h260v390H20z" fill="${c[0]}"/><path d="M8 ${[28, 2, 44][i]}h284v18H8z" fill="#fffaf0"/>${shut(66, 96)}${shut(176, 96)}<path d="M44 196h212v8H44zM52 178v18M84 178v18M116 178v18M150 178v18M184 178v18M216 178v18M248 178v18M44 174h212" stroke="${K}" stroke-width="4" fill="${K}"/>${front}
<path d="M20 238h260l18 44H2z" fill="${c[1]}"/>${[0, 2, 4].map(j => `<path d="M${20 + j * 43 + 43} 238h43.500l${(j - 1) * 3 + 3} 44h-49z" fill="#fffaf0"/>`).join('')}`, 300, 400);
};
const lantern = `<path d="M26 0v8" stroke="${K}" stroke-width="3"/><ellipse cx="26" cy="30" rx="23" ry="20" fill="${R}"/><path d="M26 10q-14 20 0 40q14-20 0-40z" fill="#f0695f"/><path d="M16 8h20v5H16zM16 47h20v5H16z" fill="#d99a1c"/><path d="M26 52v12" stroke="#d99a1c" stroke-width="4"/>`;
return { card: k => svg(card[k], 88, 84), tile: k => svg(tile[k], 64, 64), stall, house, lantern: svg(lantern, 52, 64) };
})();
