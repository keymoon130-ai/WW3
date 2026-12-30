/* ================= small sounds close to the ear, made in code (as 08d-hurt-sfx.js, whose tools it borrows) =================
   One take = a mono Float32Array, brought to a peak of 0.9; how loud it is in a scene is the cue's business.
   A clip carries its cues: clip.snd = [[second, id, gain, pan, take], ...]; foleyRun(cues, from, to) starts the ones just passed.
   foleyLoad() in a mission's build renders them in a worker (nothing is made for missions that do not ask).
   MODE=snd tools/motion.cjs mixes the same takes into a WAV for a film. */
function foleySynFactory(kit) { /* (a plain function: its source also goes to the worker) */
const { SR, buf, biq, noise, add, dec, thud, lay, soft, done, rnd, nz, seed } = kit, PI2 = Math.PI * 2;
const line = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[K.length - 1][1]; };
const J = (k = 0.06) => 1 + (rnd() * 2 - 1) * k;
/* a struck thing: its own pitches, each dying at its own pace, and the knock itself in front */
function hit(sec, modes, knock = [2500, 0.0015, 0.5]) { const o = buf(sec), j = J(0.03); for (const [f, d, g] of modes) { const w = PI2 * f * j * J(0.01) / SR, p = rnd() * 6; for (let i = 0; i < o.length; i++) { const t = i / SR; if (t > d * 9) break; o[i] += Math.sin(w * i + p) * g * Math.min(1, t / 0.0004) * Math.exp(-t / d); } } if (knock) lay(o, biq(noise(Math.min(sec, 0.05), dec(knock[1], 0.0003)), 'bp', knock[0], 0.8), knock[2]); return o; }
/* grains: many tiny breaks, as many a second as rate(t) says. paper, glue, dry noodles */
function grains(sec, rate, lo, hi, d0, d1, q = 1.6) { const o = buf(sec); let t = 0; while (t < sec) { const r = rate(t); if (r < 1) { t += 0.004; continue; } const w = -Math.log(1 - rnd() * 0.999) / r; if (w > 0.02) { t += 0.02; continue; } /* the rate moves on: ask again */ t += w; if (t >= sec) break; const d = d0 + rnd() * (d1 - d0); add(o, biq(noise(d * 6, dec(d, 0.0002)), 'bp', lo * Math.pow(hi / lo, rnd()), q), 0.25 + 0.75 * Math.pow(rnd(), 2.5), t); } return o; }
/* a bubble closing under water: a short sine sliding up */
function bubble(f, d, up = 0.35) { const o = buf(d * 6); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; p += PI2 * f * (1 + up * t / d * 0.5) / SR; o[i] = Math.sin(p) * Math.min(1, t / 0.0008) * Math.exp(-t / d); } return o; }
function bubbles(sec, rate, lo, hi, d0 = 0.004, d1 = 0.016) { const o = buf(sec); let t = 0; while (t < sec) { const r = rate(t); if (r < 0.5) { t += 0.004; continue; } const w = -Math.log(1 - rnd() * 0.999) / r; if (w > 0.02) { t += 0.02; continue; } /* the rate moves on: ask again */ t += w; if (t >= sec) break; const [a, b] = [lo, hi].map((v) => (typeof v === 'function' ? v(t) : v)); add(o, bubble(a * Math.pow(b / a, rnd()), d0 + rnd() * (d1 - d0)), 0.2 + 0.8 * Math.pow(rnd(), 2), t); } return o; }
/* noise through a band that moves: worked out in short overlapping pieces */
function sweep(sec, env, f, q) { const o = buf(sec), n = 0.03; for (let t = 0; t < sec; t += n / 2) { const g = env(t + n / 2); if (g < 1e-4) continue; add(o, biq(noise(n * 1.0, (u) => Math.sin(Math.PI * u / n) ** 2), 'bp', f(t), q), g * Math.sqrt(q), t); } return o; }
/* a slow, uneven swell: hands are never even */
const uneven = (hz) => { const n = 64, a = Array.from({ length: n }, rnd); return (t) => { const x = t * hz, i = Math.floor(x), k = x - i; return a[i % n] * (1 - k) + a[(i + 1) % n] * k; }; };
const bell = (sec, a = 0.3) => (t) => (t < 0 || t > sec ? 0 : t < sec * a ? Math.sin(t / (sec * a) * Math.PI / 2) : Math.max(0, Math.cos((t - sec * a) / (sec * (1 - a)) * Math.PI / 2)) ** 1.5);
const CUP = [[245, 0.018, 1], [410, 0.014, 0.7], [690, 0.008, 0.4]], WOOD = [[118, 0.03, 0.9], [236, 0.02, 0.7], [395, 0.012, 0.45], [820, 0.006, 0.25]], TIN = [[512, 0.1, 0.7], [1090, 0.13, 0.9], [1734, 0.1, 0.65], [2620, 0.075, 0.5], [3880, 0.05, 0.32], [5350, 0.03, 0.2]], TINLID = [[2310, 0.05, 0.8], [3640, 0.06, 0.7], [5120, 0.04, 0.5], [7100, 0.025, 0.3]], STICK = [[1650, 0.007, 0.9], [2780, 0.006, 0.7], [4350, 0.004, 0.45]];
const voicey = (src, F) => { const o = buf(src.length / SR); for (const [f, q, g] of F) add(o, biq(src, 'bp', f, q), g * Math.sqrt(q)); return o; };
const K = {
  /* a sleeve moving */
  cloth() { const sec = 0.55 * J(0.15), u = uneven(26), b = bell(sec, 0.35), e = (t) => b(t) * (0.25 + 0.75 * u(t)), o = noise(sec, e), r = biq(biq(o, 'bp', 1500 * J(0.15), 0.6), 'hp', 380); return done(r, 0.9); },
  /* a gloved hand set down on or round something */
  touch() { const o = buf(0.3); lay(o, thud(190 * J(), 95, 0.018, 0.2), 0.8); lay(o, biq(noise(0.12, dec(0.014, 0.002)), 'bp', 1100, 0.7), 0.5); lay(o, grains(0.16, (t) => 260 * Math.exp(-t / 0.05), 1200, 3800, 0.0006, 0.002), 0.3, 0.004); return done(o, 0.9); },
  /* paper and foil creasing in the fingers */
  crinkle() { const sec = 0.5 * J(0.1), b = bell(sec, 0.25), u = uneven(18), o = buf(sec + 0.05); lay(o, grains(sec, (t) => 420 * b(t) * u(t) ** 2 + 2, 1700, 7200, 0.0004, 0.0024, 2.4), 1); lay(o, grains(sec, (t) => 50 * b(t), 480, 1300, 0.003, 0.008, 2), 0.5); return done(o, 0.9); },
  /* the tab snatched out of the fingers */
  slip() { const o = buf(0.5); lay(o, sweep(0.07, (t) => t / 0.07, (t) => 1500 + 40000 * t, 1.4), 0.8); lay(o, hit(0.12, [[620, 0.008, 1], [1480, 0.006, 0.8]], [3600, 0.002, 1]), 1, 0.066); lay(o, grains(0.32, (t) => 420 * Math.exp(-t / 0.05), 1500, 6000, 0.0005, 0.002), 0.4, 0.07); return done(o, 0.9); },
  /* the cup rocking back on the desk */
  cup() { const o = hit(0.25, CUP, [1500, 0.002, 0.35]); lay(o, hit(0.2, WOOD, null), 0.35); return done(o, 0.9); },
  /* the glue letting go: v is how fast the lid runs in p-lid.js, from 3.95 s to 6.05 s */
  peel() { const v = line([[0, 0.02], [0.34, 0.06], [0.39, 0.3], [0.42, 1], [0.5, 0.85], [0.53, 0.2], [0.62, 0.22], [0.66, 0.75], [0.87, 0.7], [0.91, 0.36], [0.98, 0.36], [1.03, 0.62], [1.38, 0.58], [1.44, 0.32], [1.55, 0.32], [1.66, 0.36], [1.94, 0.26], [2.04, 0]]), sec = 2.12, u = uneven(34), o = buf(sec);
    lay(o, grains(sec, (t) => 1500 * v(t) * (0.35 + 0.65 * u(t)), 900, 5600, 0.0005, 0.0022, 1.5), 1); const rip = noise(sec, (t) => v(t) ** 1.3 * (0.4 + 0.6 * u(t * 1.7 + 3)) * (0.55 + 0.45 * Math.sign(Math.sin(PI2 * (60 + 130 * v(t)) * t)))); lay(o, biq(rip, 'bp', 1900, 0.7), 0.62); lay(o, biq(rip, 'bp', 560, 1.6), 0.4); lay(o, hit(0.1, CUP, [2600, 0.002, 0.6]), 0.5, 0.39); return done(soft(o, 1.3), 0.9); },
  /* stiff paper bending over without tearing */
  fold() { const sec = 0.6, b = bell(sec, 0.4), o = buf(sec + 0.05); lay(o, grains(sec, (t) => 130 * b(t), 700, 3600, 0.0008, 0.004, 2), 1); lay(o, biq(noise(sec, (t) => b(t) * 0.7), 'bp', 900, 0.8), 0.28); return done(o, 0.9); },
  /* the kettle: hand on the grip, off the wood, swinging, set down */
  grip() { const o = buf(0.5); lay(o, K.touch(), 0.7); lay(o, hit(0.4, TINLID.map(([f, d, g]) => [f * 0.8, d * 0.6, g]), [3000, 0.001, 0.3]), 0.3, 0.02); lay(o, hit(0.3, TIN.map(([f, d, g]) => [f, d * 0.4, g]), null), 0.22, 0.03); return done(o, 0.9); },
  lift() { const o = buf(0.95); lay(o, sweep(0.1, bell(0.1), () => 700, 1.2), 0.5); lay(o, hit(0.6, TIN.map(([f, d, g]) => [f, d * 0.6, g]), null), 0.4, 0.07); lay(o, hit(0.4, TINLID, [5000, 0.001, 0.2]), 0.26, 0.13); lay(o, hit(0.3, TINLID, null), 0.14, 0.2); lay(o, slosh(0.8), 0.6, 0.12); return done(o, 0.9); },
  set() { const o = buf(1.0); lay(o, hit(0.5, WOOD, [900, 0.004, 0.6]), 1); lay(o, hit(0.8, TIN, [2400, 0.001, 0.3]), 0.42, 0.001); for (const [t, g] of [[0.035, 0.3], [0.083, 0.17], [0.12, 0.09]]) lay(o, hit(0.4, TINLID, null), g, t); lay(o, slosh(0.7), 0.4, 0.03); return done(o, 0.9); },
  /* the water, 12.0 to 14.45 s: first on dry noodles, then into itself, and the note of the cup climbs as it fills */
  pour() { const sec = 2.6, fl = line([[0, 0], [0.09, 0.05], [0.16, 0.5], [0.34, 0.8], [1.2, 1], [1.95, 1], [2.2, 0.3], [2.32, 0.04], [2.45, 0]]), full = line([[0.1, 0], [0.7, 0.25], [1.3, 0.6], [2.3, 1]]), u = uneven(19), g = (t) => fl(t) * (0.6 + 0.4 * u(t)), o = buf(sec);
    lay(o, sweep(sec, g, (t) => 620 + 780 * full(t) ** 1.3, 5), 0.85); lay(o, sweep(sec, g, (t) => 1700 + 1500 * full(t), 2.2), 0.45); lay(o, biq(biq(noise(sec, (t) => g(t) * (1 - 0.45 * full(t))), 'hp', 2600), 'lp', 9000), 0.3);
    lay(o, bubbles(sec, (t) => 210 * fl(t) * Math.min(1, full(t) * 3 + 0.1), (t) => 420 + 260 * full(t), (t) => 2100 + 900 * full(t)), 0.75); lay(o, grains(0.7, (t) => 420 * Math.exp(-(((t - 0.22) / 0.16) ** 2)), 2300, 7500, 0.0005, 0.002), 0.3); for (const [t, f, a] of [[2.38, 1250, 0.3], [2.5, 1480, 0.18]]) lay(o, bubble(f, 0.014), a, t); return done(soft(o, 1.15), 0.9); },
  /* dry noodles drinking: tiny ticks, fewer and fewer */
  soak() { const sec = 3, o = buf(sec); lay(o, grains(sec, (t) => 34 * Math.exp(-t / 1.1), 1900, 5200, 0.0005, 0.0016, 4), 1); lay(o, bubbles(sec, (t) => 9 * Math.exp(-t / 1.2), 900, 2600, 0.002, 0.006), 0.8); return done(o, 0.9); },
  /* the lid pressed down: paper, then the palm on it and the cup under it */
  press() { const o = buf(0.5); lay(o, grains(0.3, (t) => 200 * Math.exp(-t / 0.08), 900, 4200, 0.0008, 0.003, 2), 0.5); lay(o, hit(0.25, CUP.map(([f, d, g]) => [f * 0.85, d * 1.3, g]), [800, 0.006, 0.6]), 0.9, 0.012); lay(o, biq(noise(0.12, dec(0.02, 0.003)), 'lp', 900), 0.35, 0.01); return done(o, 0.9); },
  /* field glasses: rubber and a loose strap ring; on the lid, on the desk */
  take() { const o = buf(0.5); lay(o, K.touch(), 0.8); lay(o, sweep(0.16, bell(0.16, 0.3), () => 420, 1.6), 0.45, 0.05); lay(o, hit(0.2, [[3900, 0.012, 1], [6100, 0.009, 0.7]], null), 0.13, 0.12); return done(o, 0.9); },
  onlid() { const o = buf(0.6); lay(o, hit(0.3, [[150, 0.03, 1], [310, 0.018, 0.7], [560, 0.01, 0.4]], [1100, 0.005, 0.6]), 1); lay(o, hit(0.2, CUP, null), 0.5, 0.002); lay(o, grains(0.3, (t) => 260 * Math.exp(-t / 0.06), 1300, 4800, 0.0006, 0.002, 2), 0.3, 0.004); lay(o, hit(0.15, [[210, 0.015, 1], [620, 0.008, 0.6]], [1400, 0.003, 0.5]), 0.36, 0.07); return done(o, 0.9); },
  ondesk() { const o = buf(0.6); lay(o, hit(0.4, WOOD, [700, 0.006, 0.7]), 1); lay(o, hit(0.3, WOOD, [1300, 0.003, 0.5]), 0.4, 0.055); lay(o, hit(0.2, [[3900, 0.012, 1], [6100, 0.009, 0.7]], null), 0.1, 0.06); return done(o, 0.9); },
  /* a gloved finger on the desk */
  drum() { const o = buf(0.18); lay(o, hit(0.15, WOOD.map(([f, d, g]) => [f * 1.25, d * 0.7, g]), [650, 0.004, 0.8]), 1); return done(o, 0.9); },
  /* wooden chopsticks: picked up, stood on the desk to even them, against the cup */
  sticks() { const o = buf(0.5); for (const [t, g] of [[0, 0.5], [0.05, 0.9], [0.13, 0.6], [0.21, 0.4]]) lay(o, hit(0.08, STICK, [3800, 0.001, 0.4]), g * J(0.2), t + rnd() * 0.012); lay(o, sweep(0.2, bell(0.2), () => 2600, 1.3), 0.25, 0.03); return done(o, 0.9); },
  tap() { const o = buf(0.3); lay(o, hit(0.2, WOOD.map(([f, d, g]) => [f * 1.6, d * 0.7, g]), [2200, 0.002, 0.6]), 0.8); lay(o, hit(0.08, STICK, null), 0.7, 0.001); lay(o, hit(0.08, STICK, null), 0.4, 0.011 + rnd() * 0.006); return done(o, 0.9); },
  tick() { const o = hit(0.16, [...CUP, ...STICK.map(([f, d, g]) => [f, d, g * 0.5])], [2400, 0.001, 0.4]); return done(o, 0.9); },
  /* round and round in the broth, 31.95 to 33.4 s */
  stir() { const sec = 1.5, u = uneven(9), g = (t) => bell(sec, 0.2)(t) * (0.35 + 0.65 * Math.sin(PI2 * t / 0.88) ** 2) * (0.6 + 0.4 * u(t)), o = buf(sec); lay(o, sweep(sec, g, (t) => 520 + 260 * Math.sin(PI2 * t / 0.44), 2), 0.8); lay(o, bubbles(sec, (t) => 46 * g(t), 500, 1700, 0.005, 0.018), 0.8); return done(o, 0.9); },
  /* a bundle of wet noodles drawn up out of it */
  draw() { const sec = 0.8, b = bell(sec, 0.35), u = uneven(22), o = buf(sec); lay(o, sweep(sec, (t) => b(t) * (0.3 + 0.7 * u(t)), (t) => 700 + 900 * t, 1.5), 0.6); lay(o, bubbles(sec, (t) => 75 * b(t), 700, 2600, 0.003, 0.011), 1); return done(o, 0.9); },
  drip() { const o = buf(0.2), f = 1100 * J(0.35); lay(o, bubble(f, 0.011, 0.6), 1, 0.004); lay(o, biq(noise(0.02, dec(0.002, 0.0003)), 'bp', 3200, 1), 0.2); return done(o, 0.9); },
  /* breath: blowing on it, and out again after the first mouthful */
  blow() { const sec = 0.78, e = line([[0, 0], [0.08, 0.7], [0.25, 1], [0.5, 0.8], [0.7, 0.12], [0.78, 0]]), u = uneven(30), n = noise(sec, (t) => e(t) * (0.75 + 0.25 * u(t))), o = buf(sec); lay(o, biq(n, 'bp', 950, 0.9), 0.8); lay(o, biq(n, 'lp', 260), 0.55); lay(o, biq(n, 'hp', 3500), 0.12); return done(o, 0.9); },
  out() { const sec = 1.05, e = line([[0, 0], [0.06, 0.9], [0.18, 1], [0.6, 0.4], [1.05, 0]]), n = noise(sec, e); return done(voicey(n, [[620, 3, 1], [1180, 4, 0.7], [2550, 4, 0.28]]), 0.9); },
  /* noodles going in: air and broth through nearly shut lips. it flutters, climbs, and stops with a smack */
  slurp1() { return slurp(1.0, 0.86, [[0, 700], [0.5, 1050], [0.86, 1500]]); },
  slurp2() { return slurp(0.95, 0.8, [[0, 820], [0.45, 1250], [0.8, 1950]]); },
  /* inside the head: dull, wet, slow */
  chew() { const o = buf(0.32); lay(o, biq(kit.flesh(0.22, 14, 300, 1000), 'lp', 1300), 1); lay(o, thud(150 * J(), 85, 0.02, 0.2), 0.35); return done(o, 0.9); },
  gulp() { const o = buf(0.4); lay(o, bubble(260 * J(), 0.03, -0.5), 0.9); lay(o, bubble(420, 0.018, 0.8), 0.6, 0.085); lay(o, biq(noise(0.1, dec(0.01, 0.002)), 'bp', 900, 2), 0.4, 0.08); return done(biq(o, 'lp', 1500), 0.9); },
  /* a shell opening over the village, through a shut window: the glass keeps the top of it out */
  firework() { const o = buf(2.6), j = J(0.12); lay(o, thud(105 * j, 46, 0.13, 1.0), 0.9); lay(o, biq(noise(1.6, (t) => Math.min(1, t / 0.004) * Math.exp(-t / 0.22)), 'lp', 420 * j), 0.8); lay(o, biq(noise(2.4, (t) => Math.min(1, t / 0.25) * Math.exp(-t / 0.6)), 'lp', 190), 0.35); lay(o, biq(grains(2.3, (t) => (t < 0.35 ? 0 : 75 * Math.exp(-(t - 0.35) / 0.5)), 700, 2100, 0.002, 0.006, 1.2), 'lp', 1700), 0.17); return done(o, 0.9); },
};
/* out of breath: in through the mouth, out harder. one breath, two thirds of a second */
K.pant = () => { const sec = 0.64, j = J(0.08), a = noise(0.26, line([[0, 0], [0.1, 0.55], [0.2, 0.7], [0.26, 0]])), b = noise(0.36, line([[0, 0], [0.03, 1], [0.12, 0.8], [0.36, 0]])), o = buf(sec); lay(o, voicey(a, [[1500 * j, 2.4, 0.8], [2700 * j, 3, 0.5]]), 0.55); lay(o, voicey(b, [[560 * j, 2.6, 1], [1150 * j, 3, 0.8], [2400, 3, 0.3]]), 1, 0.27); return done(o, 0.9); };
/* a tank going by at arm's length: she is beside us at 2.1 s. the ground, the diesel, the links coming down one after another, dry pins */
K.tankby = () => { const sec = 4.6, e = (t) => 1 / (1 + ((t - 2.1) * (t < 2.1 ? 1.15 : 0.95)) ** 2 * 1.6), fade = (t) => Math.min(1, t / 0.5) * Math.min(1, (sec - t) / 0.9), u = uneven(9), o = buf(sec), g = (t) => e(t) * fade(t); lay(o, biq(noise(sec, (t) => g(t) * (0.7 + 0.3 * u(t))), 'lp', 130), 2.2); lay(o, biq(noise(sec, (t) => g(t) * (0.5 + 0.5 * Math.abs(Math.sin(PI2 * 17 * t)))), 'bp', 320, 0.8), 0.9);
  { const d = buf(sec); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / SR, f = 41 * (1 - 0.05 * Math.tanh((t - 2.1) * 2)); p += PI2 * f / SR; d[i] = Math.tanh((Math.sin(p) + 0.6 * Math.sin(p * 2 + 0.4) + 0.4 * Math.sin(p * 3.01) + 0.25 * Math.sin(p * 5.02)) * 1.6) * g(t); } lay(o, biq(d, 'lp', 420), 0.6); }
  for (let t = 0.05; t < sec - 0.3; t += 0.062 * J(0.18)) { const k = g(t); if (k > 0.03) lay(o, hit(0.16, [[180, 0.02, 0.9], [640, 0.018, 0.6], [1380, 0.016, 0.45], [2750, 0.01, 0.25]], [1900, 0.003, 0.7]), k * (0.35 + 0.4 * rnd()), t); }
  lay(o, sweep(sec - 0.1, (t) => g(t) * Math.max(0, u(t * 0.7 + 1) - 0.45) * 1.6, (t) => 1750 + 500 * u(t * 0.5 + 3), 9), 0.22); return done(o, 0.9); };
function slosh(sec) { const e = (t) => Math.sin(PI2 * 2.3 * t) ** 2 * Math.exp(-t / (sec * 0.45)), o = buf(sec); lay(o, sweep(sec, e, (t) => 330 + 160 * Math.sin(PI2 * 2.3 * t), 2.5), 0.8); lay(o, bubbles(sec, (t) => 34 * e(t), 320, 950, 0.008, 0.02), 0.6); return o; }
function slurp(sec, end, F) { const f = line(F), u = uneven(37), v = uneven(11), e = line([[0, 0], [0.05, 0.55], [end * 0.35, 0.8], [end - 0.03, 1], [end, 0]]), g = (t) => e(t) * (0.12 + 0.88 * u(t) ** 1.6) * (0.55 + 0.45 * v(t)), o = buf(sec); lay(o, sweep(end + 0.02, g, f, 3.2), 1); lay(o, sweep(end + 0.02, g, (t) => f(t) * 2.4, 3), 0.42); lay(o, bubbles(end, (t) => 120 * g(t), (t) => f(t) * 0.7, (t) => f(t) * 2, 0.002, 0.007), 0.6); lay(o, biq(noise(end, (t) => e(t) * 0.6), 'bp', 3800, 0.8), 0.14);
  lay(o, bubble(900, 0.006, 1.6), 0.5, end); lay(o, biq(noise(0.03, dec(0.003, 0.0004)), 'bp', 2100, 1.2), 0.5, end); return done(o, 0.9); }
/* a starter motor that turns an engine over and over and gets nothing for it: the gear's whine sinks at every compression */
const crank = (sec, hz, sag) => { const o = buf(sec + 0.1), w = buf(sec), q = buf(sec); let p = 0, c = 0; for (let i = 0; i < w.length; i++) { const t = i / SR, sl = 1 - sag * t / sec; c += PI2 * hz * sl / SR; const l = 0.5 + 0.5 * Math.sin(c), f = (300 + 95 * l) * sl; p += PI2 * f / SR; const e = Math.min(1, t / 0.04) * Math.min(1, (sec - t) / 0.05); w[i] = Math.tanh((Math.sin(p) + 0.6 * Math.sin(2 * p + 0.3) + 0.45 * Math.sin(3 * p) + 0.3 * Math.sin(5 * p)) * 1.3) * e * (0.35 + 0.65 * l); q[i] = Math.tanh(3 * Math.max(0, Math.sin(c + 0.8)) ** 3) * e; } lay(o, biq(w, 'bp', 900, 0.5), 0.8); lay(o, biq(noise(sec, (t) => q[Math.min(q.length - 1, Math.floor(t * SR))]), 'lp', 260), 1.5); lay(o, hit(0.12, [[320, 0.012, 0.9], [980, 0.01, 0.6]]), 0.7); lay(o, hit(0.16, [[210, 0.02, 0.9], [640, 0.014, 0.5]]), 0.5, sec); return o; };
K.starter = () => done(crank(1.35, 5.4 * J(0.05), 0.22), 0.9);
/* the third time it takes: it coughs, catches, and is given everything it has */
K.engine = () => { const sec = 7.6, o = buf(sec), d = buf(sec), rpm = line([[0, 0], [0.62, 9], [0.78, 24], [1.0, 58], [1.35, 92], [1.6, 60], [1.9, 74], [3.3, 118], [3.42, 78], [5.2, 116], [5.34, 84], [7.6, 112]]), g = line([[0, 0], [0.6, 0], [0.75, 0.6], [1.2, 1], [5, 1], [7.6, 0]]), u = uneven(13); lay(o, crank(0.72, 6, 0), 0.75); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / SR, f = rpm(t) * (1 + 0.02 * (u(t) - 0.5)); p += PI2 * f / SR; const s = Math.sin(p) + 0.7 * Math.sin(p * 0.5 + 1) + 0.5 * Math.sin(p * 2 + 0.4) + 0.4 * Math.sin(p * 3.01) + 0.28 * Math.sin(p * 5.02) + 0.16 * Math.sin(p * 8.03); d[i] = Math.tanh(s * 2) * g(t) * (0.82 + 0.18 * u(t * 1.7)); } lay(o, biq(d, 'lp', 1500), 0.8); lay(o, biq(noise(sec, (t) => g(t) * (0.45 + 0.55 * Math.abs(Math.sin(Math.PI * rpm(t) * t * 0.25)))), 'bp', 520, 0.7), 0.55); lay(o, sweep(sec - 0.1, (t) => g(t) * 0.5, (t) => 700 + rpm(t) * 17, 6), 0.18); lay(o, hit(0.4, [[95, 0.06, 1], [230, 0.04, 0.6]], [900, 0.004, 0.6]), 0.9, 0.66); return done(o, 0.95); };
/* a car window going: the crack, then all the little cubes of it */
K.shatter = () => { const o = buf(1.5); lay(o, biq(noise(0.2, dec(0.018, 0.0004)), 'hp', 1700), 1.1); lay(o, thud(210, 90, 0.03, 0.3), 0.6); lay(o, grains(1.3, (t) => 900 * Math.exp(-t / 0.16) + 90 * Math.exp(-t / 0.6), 2600, 9500, 0.001, 0.006, 5), 0.9, 0.01); for (let i = 0; i < 16; i++) lay(o, hit(0.12, TINLID.map(([f, q, g]) => [f * (1 + rnd() * 0.8), q * 0.5, g * 0.4])), 0.1 + rnd() * 0.16, 0.06 + rnd() * 0.9); return done(o, 0.95); };
const IDS = Object.keys(K), TAKES = { starter: 3, shatter: 2, cloth: 4, touch: 3, crinkle: 3, cup: 2, drum: 4, tap: 2, tick: 2, drip: 4, chew: 4, firework: 4, pant: 4, tankby: 2 };
function take(k, v = 0) { seed(5000 * (IDS.indexOf(k) + 1) + 131 * v); return K[k](); }
return { SR, IDS, TAKES, take };
}
const FOLEY = { raw: {}, buf: {}, live: new Set(), n: 0, want: 0, on: false };
function foleyLoad() {
  const F = FOLEY; if (F.on) return; F.on = true; const S = foleySynFactory(hurtSynFactory().kit), jobs = []; for (const id of S.IDS) for (let v = 0; v < (S.TAKES[id] || 1); v++) jobs.push([id, v]); F.want = jobs.length;
  const done = (id, v, a) => { if ((F.raw[id] ||= [])[v]) return; F.raw[id][v] = a; F.n++; };
  let fell = false; const main = () => { if (fell) return; fell = true; let i = 0; const step = () => { while (i < jobs.length && (F.raw[jobs[i][0]] || [])[jobs[i][1]]) i++; if (i >= jobs.length) return; const [id, v] = jobs[i++]; done(id, v, S.take(id, v)); setTimeout(step, 20); }; step(); };
  try { const w = new Worker(URL.createObjectURL(new Blob([hurtSynFactory.toString() + foleySynFactory.toString() + '\nconst S = foleySynFactory(hurtSynFactory().kit); onmessage = (e) => { for (const [id, v] of e.data) { const a = S.take(id, v); postMessage([id, v, a], [a.buffer]); } close(); };'], { type: 'text/javascript' })));
    w.onmessage = (e) => done(...e.data); w.onerror = (e) => { e.preventDefault && e.preventDefault(); main(); }; w.postMessage(jobs); } catch (e) { main(); }
}
/* one sound; wet = how much of the room. returns false when it is not ready */
function foleyPlay(id, gain = 1, pan = 0, take = 0, wet = 0.06) {
  const c = AU.ctx, L = FOLEY.raw[id]; if (!c || !L || !L.length) return false; const v = take % L.length, B = FOLEY.buf[id] ||= []; if (!L[v]) return false;
  if (!B[v]) { B[v] = c.createBuffer(1, L[v].length, 48000); B[v].copyToChannel(L[v], 0); }
  const s = c.createBufferSource(), g = c.createGain(), o = { s, g }; s.buffer = B[v]; g.gain.value = gain; s.connect(g); voiceOut(g, pan, wet); s.start(); FOLEY.live.add(o); s.onended = () => { FOLEY.live.delete(o); g.disconnect(); if (g._pan) g._pan.disconnect(); }; return true;
}
function foleyRun(cues, from, to) { for (const [t, id, g, pan, v] of cues) if (t > from && t <= to) foleyPlay(id, g, pan, v); }
function foleyStop() { const c = AU.ctx; for (const { s, g } of FOLEY.live) try { g.gain.setTargetAtTime(0, c.currentTime, 0.015); s.stop(c.currentTime + 0.1); } catch (e) {} FOLEY.live.clear(); }
