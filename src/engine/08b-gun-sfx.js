/* ================= gunshots made in code: each one rendered once into a buffer (the sound of tools/sfx-gen.cjs, which reads this file) =================
   a shot = supersonic crack (N-wave + hissing burst) + muzzle blast (filtered noise) + chest thump (falling sine) through a drive stage,
   + the action's metal clack, + slap-back off the buildings, + the long roll of the tail. Three takes per gun, near and far. Its own
   random numbers (not Math.random: a SEED'd test map stays the same) */
function gunSynFactory() { /* (a plain function: its source also goes to the worker that renders the takes) */
const SR = 48000;
let seed = 1; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, nz = () => rnd() * 2 - 1;
/* RBJ biquad, run over an array in place */
function biquad(x, type, f, q = 0.707) {
  const w = 2 * Math.PI * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q); let b0, b1, b2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = a; b1 = 0; b2 = -a; }
  const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; } return x;
}
const filt = (x, type, f, q, n = 1) => { for (let k = 0; k < n; k++) biquad(x, type, f, q); return x; };
const j = (v, k = 0.06) => v * (1 + nz() * k); /* a take differs a little from the last */
function shot(P, far = false) {
  const len = Math.round(SR * (P.len + (far ? 0.6 : 0))), out = new Float32Array(len), ms = (t) => Math.round(t * SR / 1000);
  /* the blast: crack + body + thump, driven */
  const B = new Float32Array(ms(400));
  if (!far || P.farCrack) { const nw = ms(j(P.nwave ?? 0.6)); for (let i = 0; i < nw; i++) B[i] += (i < 3 ? i / 3 : 1 - 2 * (i - 3) / (nw - 3)) * P.crack * (far ? 0.35 : 1);
    const hiss = new Float32Array(ms(30)); for (let i = 0; i < hiss.length; i++) hiss[i] = nz() * Math.exp(-i / ms(j(P.hissT ?? 3))); filt(hiss, 'hp', j(P.hissF ?? 2500), 0.7, 2); for (let i = 0; i < hiss.length; i++) B[i] += hiss[i] * P.crack * 1.6 * (far ? 0.3 : 1); }
  { const body = new Float32Array(B.length), tau = ms(j(P.bodyT) * (far ? 1.8 : 1)); for (let i = 0; i < body.length; i++) body[i] = nz() * (i < 12 ? i / 12 : 1) * Math.exp(-i / tau);
    filt(body, 'lp', j(P.bodyF) * (far ? 0.35 : 1), 0.8, 2); if (P.bodyHP) filt(body, 'hp', P.bodyHP, 0.7); for (let i = 0; i < B.length; i++) B[i] += body[i] * P.body * 2.2; }
  { let ph = 0; const T = ms(j(P.thumpT) * (far ? 1.6 : 1)); for (let i = 0; i < B.length; i++) { const t = i / SR, f = P.f1 + (j(P.f0, 0.04) - P.f1) * Math.exp(-t / 0.018); ph += 2 * Math.PI * f / SR; B[i] += Math.sin(ph) * Math.exp(-i / T) * (1 - Math.exp(-i / 24)) * P.thump; } }
  const D = P.drive * (far ? 0.6 : 1); for (let i = 0; i < B.length; i++) B[i] = Math.tanh(B[i] * D) / Math.tanh(D);
  for (let i = 0; i < B.length; i++) out[i] += B[i];
  /* the action: bolt carrier / slide / belt, a couple of ringing clacks */
  if (!far) for (const [t, f, g] of P.mech || []) { const k = new Float32Array(ms(25)); for (let i = 0; i < k.length; i++) k[i] = nz() * Math.exp(-i / ms(3)); filt(k, 'bp', j(f, 0.04), 9, 2); const o = ms(j(t, 0.05)); for (let i = 0; i < k.length && o + i < len; i++) out[o + i] += k[i] * g * 6; }
  /* slap-back off the street walls: the blast again, darker and later each time */
  for (const [t, g, f] of P.slap) { const e = B.slice(0, ms(160)); filt(e, 'lp', j(f) * (far ? 0.6 : 1), 0.7, 2); const o = ms(j(t, 0.1)) + (far ? ms(40) : 0); for (let i = 0; i < e.length && o + i < len; i++) out[o + i] += e[i] * g * (far ? 1.3 : 1); }
  /* the tail: the shot rolling off down the street, a low brown roar */
  { const tl = new Float32Array(len); let b = 0; const T = SR * j(P.tailT) * (far ? 1.4 : 1); for (let i = 0; i < len; i++) { b = (b + 0.04 * nz()) / 1.04; tl[i] = (b * 3 + nz() * 0.15) * (1 - Math.exp(-i / ms(12))) * Math.exp(-i / T); }
    filt(tl, 'lp', P.tailF * (far ? 0.6 : 1), 0.7, 2); for (let i = 0; i < len; i++) out[i] += tl[i] * P.tail * (far ? 1.6 : 1); }
  /* far: the air eats the top; the whole of it arrives as a boom with a roll */
  if (far) filt(out, 'lp', P.farF || 1400, 0.7, 2);
  filt(out, 'hp', 28, 0.7); for (let i = len - ms(30); i < len; i++) out[i] *= (len - i) / ms(30);
  return out;
}
const norm = (x, peak = 0.89) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const k = peak / (m || 1); for (let i = 0; i < x.length; i++) x[i] *= k; return x; };
/* the guns. crack: supersonic snap; body/bodyF/bodyT: the blast's weight, colour and length (ms); thump f0->f1 Hz over thumpT ms;
   drive: how hard it is pushed (bite); mech: [ms, Hz, gain]; slap: [ms, gain, lowpass Hz]; tail: gain / seconds / lowpass */
const STREET = [[38, 0.5, 2400], [92, 0.38, 1700], [165, 0.27, 1200], [260, 0.18, 900], [390, 0.1, 700]];
const GUNS = {
  rifle:  { len: 1.5, crack: 0.9, nwave: 0.5, hissF: 3000, body: 0.85, bodyF: 3400, bodyT: 22, thump: 0.95, f0: 150, f1: 48, thumpT: 55, drive: 3.2, mech: [[34, 3600, 0.25], [58, 2700, 0.18]], slap: STREET, tail: 0.95, tailT: 0.45, tailF: 900 },
  usrifle:{ len: 1.5, crack: 0.95, nwave: 0.45, hissF: 3400, body: 0.8, bodyF: 3800, bodyT: 19, thump: 0.9, f0: 160, f1: 52, thumpT: 50, drive: 3.4, mech: [[30, 3900, 0.22], [52, 3000, 0.16]], slap: STREET, tail: 0.9, tailT: 0.42, tailF: 950 },
  enemy:  { len: 1.6, crack: 0.75, nwave: 0.7, hissF: 2200, body: 1.0, bodyF: 2400, bodyT: 30, thump: 1.05, f0: 125, f1: 42, thumpT: 70, drive: 3.0, mech: [[40, 2400, 0.25], [66, 1900, 0.2]], slap: STREET, tail: 1.0, tailT: 0.5, tailF: 800 },
  pistol: { len: 1.1, crack: 0.7, nwave: 0.35, hissF: 3800, hissT: 2, body: 0.9, bodyF: 4200, bodyT: 14, bodyHP: 180, thump: 0.6, f0: 210, f1: 70, thumpT: 35, drive: 3.6, mech: [[22, 4300, 0.3], [40, 3200, 0.22]], slap: STREET.slice(0, 3), tail: 0.6, tailT: 0.3, tailF: 1100 },
  sniper: { len: 2.6, crack: 1.0, nwave: 0.9, hissF: 2600, hissT: 5, body: 1.0, bodyF: 2600, bodyT: 40, thump: 1.25, f0: 110, f1: 34, thumpT: 110, drive: 3.0, mech: [[420, 2200, 0.25], [520, 1700, 0.22]], slap: [[55, 0.55, 2000], [140, 0.42, 1300], [260, 0.3, 900], [420, 0.2, 650], [640, 0.12, 500]], tail: 0.85, tailT: 0.9, tailF: 650 },
  mg:     { len: 1.6, crack: 0.85, nwave: 0.7, hissF: 2400, body: 1.0, bodyF: 2600, bodyT: 30, thump: 1.15, f0: 120, f1: 40, thumpT: 70, drive: 3.4, mech: [[30, 2100, 0.3], [48, 1500, 0.22]], slap: STREET, tail: 1.05, tailT: 0.5, tailF: 780 },
  hmg:    { len: 2.0, crack: 1.0, nwave: 1.1, hissF: 2000, hissT: 4, body: 1.15, bodyF: 1800, bodyT: 42, thump: 1.4, f0: 90, f1: 30, thumpT: 95, drive: 3.0, mech: [[36, 1600, 0.35], [70, 1200, 0.25]], slap: [[45, 0.5, 1700], [110, 0.38, 1200], [210, 0.26, 850], [340, 0.16, 600]], tail: 1.2, tailT: 0.75, tailF: 600 },
  cannon: { len: 3.8, crack: 0.45, nwave: 2.5, hissF: 1200, hissT: 8, body: 0.9, bodyF: 700, bodyT: 110, thump: 1.5, f0: 60, f1: 22, thumpT: 260, drive: 1.5, mech: [[900, 900, 0.3]], slap: [[80, 0.6, 900], [210, 0.5, 650], [400, 0.36, 480], [680, 0.24, 380], [1050, 0.15, 300]], tail: 1.1, tailT: 1.5, tailF: 380, farF: 700 },
};
/* launches. RPG: the backblast (a cannon-weight boom out of an open tube), the motor catching with a ripping crackle and tearing off
   downrange (the roar's colour falls as it goes), the street throwing it back. Javelin: the soft-launch pop (hollow thump, a ring of
   the tube), a beat of near silence, then the flight motor lighting: a hard crack and a rising scream that rips away, a rumble after */
function noiseSweep(len, f0, f1, q, env) { const x = new Float32Array(len), seg = 512; for (let i = 0; i < len; i++) x[i] = nz();
  const y = new Float32Array(len); for (let s0 = 0; s0 < len; s0 += seg) { const u = s0 / len, f = f0 * Math.pow(f1 / f0, u), part = x.slice(Math.max(0, s0 - 2048), Math.min(len, s0 + seg)); filt(part, 'bp', f, q, 2); const off = s0 - Math.max(0, s0 - 2048); for (let i = 0; i < seg && s0 + i < len; i++) y[s0 + i] = part[off + i]; }
  for (let i = 0; i < len; i++) y[i] *= env(i / SR); return y; }
function boom(P) { /* crack + body + thump through a drive, as a gun's blast, longer */
  const B = new Float32Array(ms(P.blen || 700)); const nw = ms(P.nwave); for (let i = 0; i < nw; i++) B[i] += (i < 4 ? i / 4 : 1 - 2 * (i - 4) / (nw - 4)) * P.crack;
  const hs = new Float32Array(ms(60)); for (let i = 0; i < hs.length; i++) hs[i] = nz() * Math.exp(-i / ms(P.hissT || 6)); filt(hs, 'hp', P.hissF || 1800, 0.7, 2); for (let i = 0; i < hs.length; i++) B[i] += hs[i] * P.crack * 1.4;
  const body = new Float32Array(B.length), tau = ms(j(P.bodyT)); for (let i = 0; i < body.length; i++) body[i] = nz() * (i < 20 ? i / 20 : 1) * Math.exp(-i / tau); filt(body, 'lp', j(P.bodyF), 0.8, 2); for (let i = 0; i < B.length; i++) B[i] += body[i] * P.body * 2.2;
  let ph = 0; const T = ms(P.thumpT); for (let i = 0; i < B.length; i++) { const t = i / SR, f = P.f1 + (j(P.f0, 0.04) - P.f1) * Math.exp(-t / 0.03); ph += 2 * Math.PI * f / SR; B[i] += Math.sin(ph) * Math.exp(-i / T) * (1 - Math.exp(-i / ms(1.5))) * P.thump; }
  for (let i = 0; i < B.length; i++) B[i] = Math.tanh(B[i] * P.drive) / Math.tanh(P.drive); return B; }
const ms = (t) => Math.round(t * SR / 1000);
function mixIn(out, x, at, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < x.length && o + i < out.length; i++) out[o + i] += x[i] * g; }
function slapTail(out, B, at, slaps, tail, tailT, tailF) {
  for (const [t, g, f] of slaps) { const e = B.slice(0, ms(220)); filt(e, 'lp', j(f), 0.7, 2); mixIn(out, e, at + j(t, 0.1) / 1000, g); }
  const tl = new Float32Array(out.length); let b = 0; const o = Math.round(at * SR), T = SR * j(tailT); for (let i = o; i < out.length; i++) { const k = i - o; b = (b + 0.04 * nz()) / 1.04; tl[i] = (b * 3 + nz() * 0.12) * (1 - Math.exp(-k / ms(20))) * Math.exp(-k / T); }
  filt(tl, 'lp', tailF, 0.7, 2); for (let i = 0; i < out.length; i++) out[i] += tl[i] * tail; }
function crackle(len, from, to, rate, g, f) { const x = new Float32Array(len); for (let i = Math.round(from * SR); i < Math.min(len, to * SR); i++) if (rnd() < rate / SR) { const a = g * (0.4 + rnd()) * (1 - (i / SR - from) / (to - from)); for (let k = 0; k < ms(4) && i + k < len; k++) x[i + k] += nz() * a * Math.exp(-k / ms(0.8)); } filt(x, 'lp', 5000, 0.7, 2); return filt(x, 'hp', f, 0.7, 2); }
const LAUNCH = {
  rpg() { const len = Math.round(SR * 4.2), out = new Float32Array(len);
    const B = boom({ crack: 1.0, nwave: 1.6, hissF: 1600, hissT: 9, body: 1.15, bodyF: 1100, bodyT: 85, thump: 1.6, f0: 75, f1: 24, thumpT: 230, drive: 2.6, blen: 900 }); mixIn(out, B, 0);
    /* the motor: catches at once, a tearing roar falling in pitch as it goes, its own crackle */
    const ml = Math.round(SR * 1.9), roar = noiseSweep(ml, j(2600), j(650), 0.9, (t) => Math.min(1, t / 0.03) * Math.exp(-t / 0.85) * (0.8 + 0.2 * Math.sin(t * 2 * Math.PI * 23)));
    const low = noiseSweep(ml, 420, 140, 0.7, (t) => Math.min(1, t / 0.04) * Math.exp(-t / 1.1)); mixIn(out, roar, 0.03, 0.7); mixIn(out, low, 0.03, 1.3);
    mixIn(out, crackle(ml, 0.02, 1.2, 220, 0.5, 900), 0.03, 0.6);
    mixIn(out, smokeHiss(Math.round(SR * 2.4), 0.02, (t) => Math.exp(-t / 0.7), 2800, 900), 0.015, 0.45); /* the backblast's smoke venting out behind: 푸쉬익 */
    slapTail(out, B, 0, [[45, 0.6, 1900], [110, 0.48, 1400], [200, 0.36, 1000], [320, 0.24, 760], [480, 0.14, 600]], 1.6, 1.0, 600);
    filt(out, 'hp', 26, 0.7); for (let i = len - ms(40); i < len; i++) out[i] *= (len - i) / ms(40); return out; },
  /* the K4 40 mm (the user's 뽕 stays the voice: 2026-12-17): a hollow round pop falling 260 -> 105 Hz with a gas pop on its edge,
     driven harder and with a deep weight under it, then the bolt slamming home and the feed pawl, the street throwing it back */
  agl() { const len = Math.round(SR * 2.0), out = new Float32Array(len), L = ms(450), B = new Float32Array(L); let p1 = 0, p2 = 0, p3 = 0;
    for (let i = 0; i < L; i++) { const t = i / SR, f = 105 + (j(260, 0.03) - 105) * Math.exp(-t / 0.045), fs = 38 + (j(95, 0.04) - 38) * Math.exp(-t / 0.06); p1 += 2 * Math.PI * f / SR; p2 += 4 * Math.PI * f / SR; p3 += 2 * Math.PI * fs / SR;
      const a = 1 - Math.exp(-i / ms(1.2)); B[i] = a * (Math.sin(p1) * 1.2 * Math.exp(-t / 0.09) + Math.sin(p2) * 0.25 * Math.exp(-t / 0.05) + Math.sin(p3) * 1.1 * Math.exp(-t / 0.16)); }
    { const g = new Float32Array(ms(70)); for (let i = 0; i < g.length; i++) g[i] = nz() * Math.exp(-i / ms(9)); filt(g, 'bp', j(760), 1.8, 2); for (let i = 0; i < g.length; i++) B[i] += g[i] * 2.4; }
    { const b = new Float32Array(L); for (let i = 0; i < L; i++) b[i] = nz() * (i < 20 ? i / 20 : 1) * Math.exp(-i / ms(32)); filt(b, 'lp', j(700), 0.8, 2); for (let i = 0; i < L; i++) B[i] += b[i] * 1.6; }
    for (let i = 0; i < L; i++) B[i] = Math.tanh(B[i] * 2.2) / Math.tanh(2.2); mixIn(out, B, 0);
    for (const [t, f, g, q] of [[j(68, 0.05), 1250, 0.55, 7], [j(72, 0.05), 2300, 0.3, 9], [j(150, 0.05), 1700, 0.3, 8]]) { const k = new Float32Array(ms(60)); for (let i = 0; i < k.length; i++) k[i] = nz() * Math.exp(-i / ms(6)); filt(k, 'bp', j(f, 0.04), q, 2); mixIn(out, k, t / 1000, g * 1.4); }
    mixIn(out, smokeHiss(ms(260), 0.01, (t) => Math.exp(-t / 0.07), 4200, 2600), 0.02, 0.06); /* only a breath of hiss as the round leaves */
    slapTail(out, B, 0, [[40, 0.5, 1800], [100, 0.38, 1300], [180, 0.26, 950], [290, 0.16, 720]], 0.9, 0.5, 650);
    filt(out, 'hp', 26, 0.7); for (let i = len - ms(30); i < len; i++) out[i] *= (len - i) / ms(30); return out; },
  /* a 40 mm round bursting: a hard crack, the body of the blast, the steel of its case ringing out and spattering, a roll off the walls */
  gl40() { const len = Math.round(SR * 3.0), out = new Float32Array(len);
    const B = boom({ crack: 1.0, nwave: 1.1, hissF: 2200, hissT: 7, body: 1.1, bodyF: 2200, bodyT: 60, thump: 1.4, f0: 80, f1: 26, thumpT: 180, drive: 3.2, blen: 800 }); mixIn(out, B, 0);
    mixIn(out, crackle(Math.round(SR * 1.2), 0.03, 0.9, 340, 0.45, 2200), 0.02, 0.7); /* fragments spattering */
    { const d = new Float32Array(Math.round(SR * 1.6)); for (let i = 0; i < d.length; i++) if (rnd() < 40 / SR) { const a = 0.25 * (0.3 + rnd()) * Math.exp(-i / (SR * 0.5)); for (let k = 0; k < ms(30) && i + k < d.length; k++) d[i + k] += nz() * a * Math.exp(-k / ms(5)); } filt(d, 'bp', 3200, 1.2, 1); mixIn(out, d, 0.25, 0.9); } /* debris coming down */
    mixIn(out, smokeHiss(Math.round(SR * 1.4), 0.02, (t) => Math.exp(-t / 0.35), 1800, 600), 0.01, 0.3);
    slapTail(out, B, 0, [[45, 0.55, 2000], [115, 0.42, 1400], [210, 0.3, 1000], [340, 0.2, 760], [500, 0.12, 600]], 1.3, 0.85, 620);
    filt(out, 'hp', 26, 0.7); for (let i = len - ms(40); i < len; i++) out[i] *= (len - i) / ms(40); return out; },
  /* the Javelin in two pieces, played when each happens in the game: the soft launch, and the flight motor (~0.3 s on, at the missile) */
  javPop() { const len = Math.round(SR * 1.6), out = new Float32Array(len);
    const pop = boom({ crack: 0.25, nwave: 2.2, hissF: 900, hissT: 4, body: 0.9, bodyF: 520, bodyT: 45, thump: 1.4, f0: 118, f1: 44, thumpT: 120, drive: 1.8, blen: 400 }); mixIn(out, pop, 0, 0.9);
    { const r = new Float32Array(ms(260)); for (let i = 0; i < r.length; i++) r[i] = nz() * Math.exp(-i / ms(60)); filt(r, 'bp', j(820, 0.03), 14, 2); mixIn(out, r, 0.004, 0.9); }
    mixIn(out, smokeHiss(Math.round(SR * 1.2), 0.012, (t) => Math.exp(-t / 0.28), 2600, 1500), 0.01, 0.42); /* the ejection gas: 푸쉭 */
    filt(out, 'hp', 26, 0.7); for (let i = len - ms(40); i < len; i++) out[i] *= (len - i) / ms(40); return out; },
  javFly() { const len = Math.round(SR * 5.2), out = new Float32Array(len);
    const ig = boom({ crack: 1.0, nwave: 0.8, hissF: 2600, hissT: 5, body: 0.9, bodyF: 2600, bodyT: 40, thump: 0.9, f0: 95, f1: 36, thumpT: 110, drive: 3.0, blen: 500 }); mixIn(out, ig, 0, 0.95);
    const ml = Math.round(SR * 2.6), env = (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.75);
    mixIn(out, noiseSweep(ml, j(900), j(3400), 1.4, (t) => env(t) * (1 - 0.6 * Math.min(1, t / 2.2))), 0, 1.0);
    { const w = new Float32Array(ml); let ph = 0; for (let i = 0; i < ml; i++) { const t = i / SR, f = 1100 + 1900 * (1 - Math.exp(-t / 0.5)) - 500 * Math.max(0, t - 0.9); ph += 2 * Math.PI * f / SR; w[i] = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * env(t) * 0.22; } filt(w, 'lp', 4200, 0.7); mixIn(out, w, 0); }
    mixIn(out, noiseSweep(ml, 480, 140, 0.7, (t) => Math.min(1, t / 0.05) * Math.exp(-t / 1.0) * 1.1), 0, 1.25);
    mixIn(out, crackle(ml, 0.0, 1.0, 160, 0.35, 1200), 0, 0.5);
    /* the smoke it trails all the way: a steady rushing hiss, fluttering, going darker and fainter as it climbs away */
    mixIn(out, smokeHiss(len - ms(60), 0.06, (t) => 1 / (1 + t * 0.55) * Math.min(1, Math.exp(-(t - 3.6) / 0.6)), 3200, 900), 0.02, 0.5);
    slapTail(out, ig, 0, [[50, 0.5, 2000], [125, 0.38, 1400], [230, 0.26, 1000], [360, 0.16, 700]], 1.4, 1.0, 560);
    filt(out, 'hp', 26, 0.7); for (let i = len - ms(40); i < len; i++) out[i] *= (len - i) / ms(40); return out; },
  jav() { const a = LAUNCH.javPop(), b = LAUNCH.javFly(), t1 = Math.round(SR * 0.32), out = new Float32Array(t1 + b.length); mixIn(out, a, 0); mixIn(out, b, 0.32); return out; }, /* (the listening strip) */
};
/* gas rushing out: wide-band noise, a slow turbulent flutter in its level, its colour falling from f0 to f1 over its length */
function smokeHiss(len, att, env, f0, f1) { let a = 0, tgt = 1; const flut = new Float32Array(len); for (let i = 0; i < len; i++) { if (i % 900 === 0) tgt = 0.65 + 0.35 * rnd(); a += (tgt - a) * 0.004; flut[i] = a; }
  const x = noiseSweep(len, f0, f1, 0.45, (t) => Math.min(1, t / att) * env(t)); for (let i = 0; i < len; i++) x[i] *= flut[i]; return filt(x, 'lp', 6500, 0.7); }
const LAUNCH_ID = { rpgL: 'rpg', javPop: 'javPop', javFly: 'javFly', agl: 'agl', gl40: 'gl40' }; /* the takes the game plays, by its id */
function launch(kind, v = 0) { seed = 9000 + ({ rpg: 0, jav: 400, javPop: 400, javFly: 700, agl: 1100, gl40: 1500 })[kind] + v * 31; return norm(LAUNCH[kind](), 0.92); }
/* one take: the same seeds as the preview strip the user listened to (near); far takes their own */
function take(id, v, far = false) { if (LAUNCH_ID[id]) return launch(LAUNCH_ID[id], v); const ids = Object.keys(GUNS); seed = 1000 * (ids.indexOf(id) + 1) + v * 77 + (far ? 500 : 0); return norm(shot(GUNS[id], far), far ? 0.6 : 0.89); }
return { SR, GUNS, shot, norm, take, launch, rnd, setSeed: (s) => { seed = s; } };
}
const GUNSYN = gunSynFactory();
