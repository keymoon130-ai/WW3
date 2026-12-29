/* ================= being hit: made in code, as the gunshots are (08b, 08c) =================
   light  = a round through the sleeve / into the plate: a dry slap and a small thud
   mid    = a round in the body: slap, a heavy thud in the chest, wet tissue, the breath knocked out
   heavy  = badly hit: all of it deeper, a heartbeat comes through, a faint ringing
   blast  = a shell close by: the pressure in the chest, grit on the kit, ringing ears
   Rendered once in a worker as the page loads (three takes each); tools/hurt-gen.cjs writes the same takes out as WAVs. */
function hurtSynFactory() { /* (a plain function: its source also goes to the worker) */
const SR = 48000;
let s = 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, nz = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.round(sec * SR));
function biq(x, type, f, q = 0.7) { const w = 2 * Math.PI * f / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let b0, b1, b2; if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -(1 + c); } else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const noise = (sec, env) => { const a = buf(sec); for (let i = 0; i < a.length; i++) a[i] = nz() * env(i / SR); return a; };
const add = (o, x, g = 1, at = 0) => { const k = Math.round(at * SR); for (let i = 0; i < x.length && k + i < o.length; i++) o[k + i] += x[i] * g; };
const dec = (d, a = 0.0008) => (t) => Math.min(1, t / a) * Math.exp(-t / d);
function thud(f0, f1, d, sec) { const a = buf(sec); let p = 0; for (let i = 0; i < a.length; i++) { const t = i / SR; p += 2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t / 0.028)) / SR; a[i] = Math.sin(p) * Math.min(1, t / 0.002) * Math.exp(-t / d); } return a; }
/* wet tissue: small grains of band-passed noise, thick at first and thinning */
function flesh(sec, n, lo, hi) { const a = buf(sec); for (let k = 0; k < n; k++) { const at = 0.004 + Math.pow(rnd(), 2) * sec * 0.6, d = 0.004 + rnd() * 0.012; add(a, biq(noise(d * 6, dec(d, 0.001)), 'bp', lo + rnd() * (hi - lo), 2.2), 0.9 * (1 - at / sec), at); } return a; }
/* the breath driven out: air through a closing throat (three formants), no voice in it, so it never sounds like a cartoon */
function breath(sec, up = 1) { const e = (t) => Math.min(1, t / 0.018) * Math.exp(-t / (sec * 0.3)), src = noise(sec, e), o = buf(sec); let p = 0; for (let i = 0; i < src.length; i++) { const t = i / SR; p += (118 - 45 * t / sec) * up / SR; src[i] += ((p % 1) * 2 - 1) * 0.35 * Math.exp(-t / 0.07) * Math.min(1, t / 0.01); } /* only a short catch of the throat at the front */
  for (const [f, q, g] of [[520, 5, 1.3], [1150, 6, 0.8], [2500, 5, 0.3]]) add(o, biq(src, 'bp', f * up, q), g); return o; }
const soft = (x, k) => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k); return x; };
function done(x, pk) { x = biq(x, 'hp', 32); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const F = Math.round(0.03 * SR); for (let i = 0; i < x.length; i++) x[i] *= pk / m * Math.min(1, (x.length - i) / F); return x; }
const beat = (o, at, g) => { add(o, thud(62, 44, 0.07, 0.3), g, at); add(o, thud(54, 40, 0.06, 0.3), g * 0.65, at + 0.2); };
function ring(sec, f, g) { const a = buf(sec); for (let i = 0; i < a.length; i++) { const t = i / SR; a[i] = g * Math.min(1, t / 0.12) * Math.exp(-t / (sec * 0.33)) * (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.006 * t)); } return a; }
const slap = (f, d) => biq(noise(0.12, dec(d, 0.0004)), 'bp', f, 0.9);
/* a layer brought to peak 1 first, so the gains below are the balance one hears (narrow bands come out of the filter far quieter than the thud) */
const lay = (o, x, g, at = 0) => { let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); add(o, x, g / m, at); };
const K = {
  light() { const o = buf(0.42), j = 0.92 + rnd() * 0.16; lay(o, slap(2100 * j, 0.012), 0.75); lay(o, slap(800 * j, 0.026), 0.95, 0.001); lay(o, thud(210 * j, 105, 0.04, 0.3), 0.5); lay(o, flesh(0.18, 9, 600, 1600), 0.5, 0.008); return done(soft(o, 1.4), 0.62); },
  mid() { const o = buf(0.75), j = 0.92 + rnd() * 0.16; lay(o, slap(1600 * j, 0.016), 0.8); lay(o, slap(560 * j, 0.042), 1.15, 0.001); lay(o, thud(190 * j, 74, 0.065, 0.45), 0.7); lay(o, flesh(0.28, 18, 380, 1300), 0.7, 0.008); lay(o, breath(0.42, j), 0.5, 0.075 + rnd() * 0.02); return done(soft(o, 1.6), 0.8); },
  heavy() { const o = buf(1.7), j = 0.92 + rnd() * 0.12; lay(o, slap(1250 * j, 0.02), 0.85); lay(o, slap(430 * j, 0.06), 1.35, 0.001); lay(o, thud(170 * j, 58, 0.1, 0.7), 0.85); lay(o, flesh(0.4, 30, 280, 1100), 0.85, 0.008); lay(o, breath(0.62, j * 0.9), 0.62, 0.09); soft(o, 1.8); beat(o, 0.62, 0.42); beat(o, 1.2, 0.3); add(o, ring(1.5, 3900, 0.028), 1, 0.05); return done(o, 0.92); },
  blast() { const o = buf(2.2), j = 0.94 + rnd() * 0.12; lay(o, thud(120 * j, 42, 0.16, 1.0), 0.95); lay(o, biq(noise(0.8, dec(0.13, 0.001)), 'bp', 300, 0.5), 1.5); lay(o, slap(1000 * j, 0.026), 0.9); lay(o, breath(0.55, j * 0.88), 0.5, 0.13); soft(o, 1.7);
    for (let k = 0; k < 34; k++) { const d = 0.002 + rnd() * 0.005; lay(o, biq(noise(d * 6, dec(d, 0.0003)), 'bp', 2200 + rnd() * 3800, 3), 0.16 * rnd(), 0.1 + Math.pow(rnd(), 1.6) * 0.6); } add(o, ring(2.1, 4300, 0.06), 1, 0.04); return done(o, 0.95); },
};
const IDS = Object.keys(K);
function take(k, v) { s = 1000 * (IDS.indexOf(k) + 1) + 77 * v; return K[k](); }
return { SR, IDS, take, kit: { SR, buf, biq, noise, add, dec, thud, flesh, lay, soft, done, rnd, nz, seed: (v) => { s = v; } } };
}
const HURTSFX = { raw: {}, buf: {}, live: [], i: 0, n: 0, last: { heavy: -9, blast: -9, mid: -9 }, played: {} };
const HURT_VOL = { light: 0.95, mid: 1.05, heavy: 1.15, blast: 1.15 };
function hurtSfxBuffers() {
  const c = AU.ctx; if (!c) return;
  for (const id in HURTSFX.raw) HURTSFX.raw[id].forEach((a, v) => { if (!a) return; const b = c.createBuffer(1, a.length, 48000); b.copyToChannel(a, 0); (HURTSFX.buf[id] ||= [])[v] = b; HURTSFX.raw[id][v] = null; });
}
{ const jobs = []; for (const id of ['mid', 'light', 'heavy', 'blast']) for (let v = 0; v < 3; v++) jobs.push([id, v]);
  const got = new Set(), done = (id, v, a) => { if (got.has(id + v)) return; got.add(id + v); (HURTSFX.raw[id] ||= [])[v] = a; HURTSFX.n++; hurtSfxBuffers(); };
  let fell = false; const main = () => { if (fell) return; fell = true; const S = hurtSynFactory(); let i = 0; const step = () => { while (i < jobs.length && got.has(jobs[i].join(''))) i++; if (i >= jobs.length) return; const [id, v] = jobs[i++]; done(id, v, S.take(id, v)); setTimeout(step, 60); }; step(); };
  try { const w = new Worker(URL.createObjectURL(new Blob([hurtSynFactory.toString() + '\nconst S = hurtSynFactory(); onmessage = (e) => { for (const [id, v] of e.data) { const a = S.take(id, v); postMessage([id, v, a], [a.buffer]); } close(); };'], { type: 'text/javascript' })));
    w.onmessage = (e) => done(...e.data); w.onerror = (e) => { e.preventDefault && e.preventDefault(); main(); }; w.postMessage(jobs); } catch (e) { main(); } }
/* how bad it sounds: by what this hit took and what it left. false = not ready (the caller plays the old synthesized thud) */
function hurtPlay(dmg, explosive, from) {
  const H = HURTSFX, c = AU.ctx, now = c.currentTime;
  let k = explosive ? (dmg >= 22 ? 'blast' : 'mid') : dmg >= 32 || P.hp < 30 ? 'heavy' : dmg >= 14 || P.hp < 65 ? 'mid' : 'light';
  /* under a burst the long ones do not pile up: one deep blow, then body hits, then slaps */
  if ((k === 'heavy' || k === 'blast') && now - H.last[k] < 1.3) k = 'mid'; if (k === 'mid' && now - H.last.mid < 0.28) k = 'light';
  const L = (H.buf[k] || []).filter(Boolean); if (L.length < 3) return false; H.last[k] = now; H.played[k] = (H.played[k] || 0) + 1;
  while (H.live.length >= 3) { const o = H.live.shift(); try { o.g.gain.setTargetAtTime(0, now, 0.03); o.s.stop(now + 0.2); } catch (e) {} }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = L[H.i = (H.i + 1) % 3]; s.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = HURT_VOL[k];
  s.connect(g); voiceOut(g, from ? clamp(spatial(from).pan, -1, 1) * 0.35 : 0, 0); s.start(); /* it is in our own body: only a lean to the side it came from */
  const o = { s, g }; H.live.push(o); s.onended = () => { const i = H.live.indexOf(o); if (i >= 0) H.live.splice(i, 1); };
  if (k === 'heavy' && P.hp < 35) G.hbT = 1.75; /* the take has its own two beats: the heart goes on after them */
  return true;
}
