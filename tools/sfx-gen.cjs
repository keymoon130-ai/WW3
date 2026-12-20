/* gunshot WAVs, made in code (no recordings): node tools/sfx-gen.cjs [outDir]   (default shots/sfx)
   each shot = supersonic crack (N-wave + hissing burst) + muzzle blast (filtered noise) + chest thump (falling sine) through a drive stage,
   + the action's metal clack, + slap-back off the buildings, + the long roll of the tail. Three takes per gun, near and far versions,
   and a preview strip (preview_all.wav) with single shots and bursts in a row. 48 kHz, 16-bit mono. */
const fs = require('fs'), path = require('path');
const SR = 48000, OUT = process.argv[2] || path.join(__dirname, '..', 'shots', 'sfx');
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
function wav(file, x) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); fs.writeFileSync(file, b); return b.length; }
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
fs.mkdirSync(OUT, { recursive: true }); let total = 0; const takes = {};
for (const [id, P] of Object.entries(GUNS)) { takes[id] = [];
  for (let v = 0; v < 3; v++) { seed = 1000 * (Object.keys(GUNS).indexOf(id) + 1) + v * 77; const near = norm(shot(P)); takes[id].push(near); total += wav(path.join(OUT, `${id}_${v + 1}.wav`), near);
    seed += 5; total += wav(path.join(OUT, `${id}_far_${v + 1}.wav`), norm(shot(P, true), 0.6)); } }
/* the preview: each gun twice, then the automatics in bursts (takes rotated, a hair of timing jitter), then the far ones */
{ const parts = [], gap = (s) => parts.push(new Float32Array(Math.round(SR * s))), at = (arr, x, o) => { for (let i = 0; i < x.length && o + i < arr.length; i++) arr[o + i] += x[i]; };
  const burst = (id, n, rpm, g = 1) => { const step = 60 / rpm, L = Math.round(SR * (n * step + GUNS[id].len)), a = new Float32Array(L); for (let k = 0; k < n; k++) at(a, takes[id][k % 3].map((v) => v * g * (0.92 + 0.08 * rnd())), Math.round(SR * (k * step + (rnd() - 0.5) * 0.006))); return norm(a); };
  for (const id of ['rifle', 'usrifle', 'enemy', 'pistol', 'sniper', 'mg', 'hmg', 'cannon']) { parts.push(takes[id][0]); gap(0.15); parts.push(takes[id][1]); gap(0.5); }
  parts.push(burst('rifle', 10, 750)); gap(0.4); parts.push(burst('enemy', 8, 600)); gap(0.4); parts.push(burst('mg', 14, 700)); gap(0.4); parts.push(burst('hmg', 8, 500)); gap(0.6);
  for (const id of ['rifle', 'mg', 'cannon']) { seed = 99; parts.push(norm(shot(GUNS[id], true), 0.5)); gap(0.3); }
  const n = parts.reduce((s, p) => s + p.length, 0), all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } total += wav(path.join(OUT, 'preview_all.wav'), all);
  console.log('preview', (n / SR).toFixed(1) + 's'); }
console.log('wrote', OUT, (total / 1048576).toFixed(2) + ' MB');
