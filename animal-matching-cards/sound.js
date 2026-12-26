// Animals are real recordings from calls.js. Card and button sounds are made here with Web Audio, and so is a cartoon voice
// for each animal, used when it has no recording or the browser can't play it.
const Sound = (() => {
const tape = {}; // the recordings, once decoded
let ctx = null, out = null, on = true, hiss = null, asked = 0;
// Browsers only allow sound after a tap or a key press
function wake() { asked = Date.now(); try { ctx ??= new AudioContext(); if (!out) { out = ctx.createDynamicsCompressor(); out.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume(); load(); } catch {} }
function load() {
  if (typeof CALLS === 'undefined') return;
  for (const a in CALLS) if (!(a in tape)) { tape[a] = null; const b = Uint8Array.from(atob(CALLS[a].mp3), c => c.charCodeAt(0)); ctx.decodeAudioData(b.buffer, d => tape[a] = d, () => {}); }
}
function noise(c) { // one second of white noise
  if (hiss?.sampleRate === c.sampleRate) return hiss; hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return hiss;
}
/* One burst of voice.
   at, d: start and length in seconds    f: pitches it glides through, in Hz    type: wave shape, or 'none' for breath only
   air: breath noise, 0 to 1             form: [Hz, sharpness, loudness] of the mouth    am: [Hz, depth] flutter    vib: [Hz, cents] wobble    g: loudness */
function voice(c, to, t0, { at = 0, d = .3, f = [440], type = 'sawtooth', air = 0, form = null, am = null, vib = null, g = 1, a = .015 }) {
  const t = t0 + at, env = c.createGain(), mix = c.createGain(), stop = t + d + .05;
  env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(g, t + Math.min(a, d / 3)); env.gain.setValueAtTime(g, t + d * .6); env.gain.exponentialRampToValueAtTime(.001, t + d); env.connect(to);
  let end = env; if (am) { const m = c.createGain(), o = c.createOscillator(), dep = c.createGain(); m.gain.value = 1 - am[1] / 2; dep.gain.value = am[1] / 2; o.frequency.value = am[0]; o.connect(dep).connect(m.gain); o.start(t); o.stop(stop); m.connect(env); end = m; }
  if (form) form.forEach(([hz, q, loud]) => { const b = c.createBiquadFilter(), v = c.createGain(); b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = q; v.gain.value = loud; mix.connect(b).connect(v).connect(end); }); else mix.connect(end);
  if (type !== 'none') {
    const o = c.createOscillator(), v = c.createGain(); o.type = type; v.gain.value = 1 - air * .6; o.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(x, t + d * (i + 1) / (f.length - 1)));
    if (vib) { const w = c.createOscillator(), dep = c.createGain(); w.frequency.value = vib[0]; dep.gain.value = vib[1]; w.connect(dep).connect(o.detune); w.start(t); w.stop(stop); }
    o.connect(v).connect(mix); o.start(t); o.stop(stop);
  }
  if (air) { const n = c.createBufferSource(), v = c.createGain(); n.buffer = noise(c); n.loop = true; v.gain.value = air; n.connect(v).connect(mix); n.start(t, Math.random() * .5); n.stop(stop); }
}
const times = (n, gap, v) => Array.from({ length: n }, (_, i) => ({ ...v, at: (v.at || 0) + i * gap }));
const knock = (at, f, g) => ({ at, d: .09, f: [f, f * .6], type: 'sine', g, a: .002 });

/* ---------- animals: [loudness, ...bursts] ---------- */
const CALL = {
  cheetah: [1.75, { d: .85, f: [85, 120, 75], air: .35, am: [27, .8], form: [[320, 2, 1], [900, 2, .8], [2200, 2, .3]], a: .12 }],
  eagle: [0.48, { d: .5, f: [2300, 3300, 1900], air: .15, vib: [32, 60], form: [[2800, 1.5, 1]] }, { at: .55, d: .22, f: [2900, 2100], air: .15, form: [[2600, 1.5, .8]] }, { at: .8, d: .2, f: [2700, 1900], air: .15, form: [[2400, 1.5, .6]] }],
  croc: [0.6, { d: .65, f: [58, 72, 50], air: .3, am: [19, .95], form: [[180, 1.5, 1], [520, 2, .9], [1300, 2, .35]], a: .08 }, { at: .72, d: .06, type: 'none', air: 1, form: [[1900, .8, 2]], a: .002 }, knock(.72, 260, .8)],
  hippo: [1.03, { d: .3, f: [150, 115], air: .15, form: [[260, 3, 1], [620, 3, .8]] }, ...times(3, .19, { at: .36, d: .15, f: [120, 88], air: .15, form: [[260, 3, 1], [560, 3, .8]] })],
  kangaroo: [0.34, ...times(2, .13, { d: .07, type: 'none', air: 1, form: [[1500, 2, 1.4]], a: .004 }), { at: .3, d: .5, f: [170, 420, 300], type: 'triangle', vib: [15, 260], g: .8 }],
  elephant: [0.67, { d: .95, f: [300, 560, 640, 600, 360], air: .2, am: [55, .45], vib: [7, 40], form: [[700, 2, .8], [1300, 2, 1], [2500, 2, .6]], a: .05 }],
  frog: [2.27, { d: .13, f: [150, 170], am: [48, .95], form: [[650, 3, 1], [1700, 3, .7]] }, { at: .16, d: .2, f: [190, 290], am: [55, .9], form: [[850, 3, 1], [2000, 3, .7]] }],
  goat: [1.61, { d: .85, f: [430, 470, 390], am: [9.5, .85], vib: [9.5, 70], air: .08, form: [[760, 3, 1], [1750, 4, .9], [2600, 4, .4]], a: .04 }],
  shark: [0.91, { d: .28, f: [82, 82], form: [[165, 1.5, 1], [420, 2, .6]], a: .03 }, { at: .33, d: .42, f: [87, 87], form: [[175, 1.5, 1.1], [440, 2, .7]], a: .03 }, { at: .82, d: .07, type: 'none', air: 1, form: [[1400, .8, 2]], a: .002 }],
  monkey: [0.29, ...times(2, .17, { d: .13, f: [330, 520], type: 'triangle', form: [[480, 2, 1.6]] }), ...times(3, .14, { at: .38, d: .12, f: [720, 1050, 800], air: .1, form: [[1050, 2, 1], [2300, 3, .6]] })],
  turtle: [0.33, knock(0, 620, .7), knock(.16, 520, .7), { at: .36, d: .5, f: [210, 260, 170], type: 'triangle', air: .12, vib: [5, 40], form: [[330, 1.5, 1.5], [900, 2, .7]], a: .08 }],
  rabbit: [0.27, ...times(2, .14, { d: .09, f: [1300, 2000], type: 'triangle', g: .6 }), knock(.36, 170, 1.2), knock(.5, 170, 1.2)],
  giraffe: [1.1, { d: .95, f: [105, 128, 98], form: [[260, 2, 1], [520, 3, .7]], vib: [5, 25], a: .15 }],
  penguin: [1.65, { d: .34, f: [330, 390], am: [24, .8], air: .1, form: [[950, 2.5, 1], [2100, 3, .7]] }, { at: .4, d: .42, f: [410, 440, 300], am: [21, .8], air: .1, form: [[1050, 2.5, 1], [2200, 3, .7]] }],
  fox: [0.62, ...times(3, .17, { d: .12, f: [560, 1150, 680], air: .12, form: [[1100, 1.5, 1], [2400, 2, .5]] }), { at: .54, d: .3, f: [700, 1300, 560], air: .2, form: [[1200, 1.5, 1], [2500, 2, .5]] }],
  zebra: [1.12, ...[0, .27, .54].flatMap(at => [{ at, d: .13, f: [480, 900], air: .15, form: [[1000, 2, 1], [2200, 3, .5]] }, { at: at + .13, d: .12, f: [420, 330], air: .3, form: [[700, 2, .8], [1500, 3, .5]] }])],
};
/* ---------- cards and buttons ---------- */
const note = (at, f, d = .22, g = .5) => ({ at, d, f: [f], type: 'triangle', g, a: .005 });
const FX = {
  flip: [.5, { d: .1, type: 'none', air: 1, form: [[2600, 1, 1]], a: .01 }], slide: [.35, { d: .24, type: 'none', air: 1, form: [[1100, .8, 1]], a: .08 }],
  land: [.6, knock(0, 190, .8), { d: .04, type: 'none', air: .7, form: [[1800, 1, 1]], a: .002 }], tap: [.25, knock(0, 700, .6)],
  turn: [.35, note(0, 660), note(.11, 880)], match: [.45, note(0, 784), note(.09, 988), note(.18, 1175, .3)],
  win: [.6, note(0, 523), note(.13, 659), note(.26, 784), note(.39, 1047, .6)], lose: [.45, note(0, 392, .25), note(.2, 330, .25), note(.4, 262, .5)], badge: [.5, note(0, 1047), note(.1, 1319), note(.2, 1568), note(.3, 2093, .5)],
};
function build(c, to, t, [loud, ...parts], g = 1) { const m = c.createGain(); m.gain.value = loud * g; m.connect(to); parts.forEach(p => voice(c, m, t, p)); }
const can = () => on && ctx && (ctx.state === 'running' || Date.now() - asked < 500) && !document.hidden;
function go(set, wait, g) { if (can()) build(ctx, out, ctx.currentTime + .02 + wait, set, g); }
return {
  wake, tape, mute(v) { on = !v; }, CALL, FX, build,
  fx(name, wait = 0, g = 1) { go(FX[name], wait, g); },
  animal(a, wait = 0, g = 1) {
    if (tape[a] && can()) { const n = ctx.createBufferSource(), v = ctx.createGain(); n.buffer = tape[a]; v.gain.value = g * .8; n.connect(v).connect(out); n.start(ctx.currentTime + .02 + wait); return; }
    if (CALL[a]) go(CALL[a], wait, g);
  },
};
})();
