/* gunshot WAVs for listening: node tools/sfx-gen.cjs [outDir]   (default shots/sfx). The sound itself is src/engine/08b-gun-sfx.js (GUNSYN), what the game plays.
   each shot = supersonic crack (N-wave + hissing burst) + muzzle blast (filtered noise) + chest thump (falling sine) through a drive stage,
   + the action's metal clack, + slap-back off the buildings, + the long roll of the tail. Three takes per gun, near and far versions,
   and a preview strip (preview_all.wav) with single shots and bursts in a row. 48 kHz, 16-bit mono. */
const fs = require('fs'), path = require('path');
const GUNSYN = new Function(fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', '08b-gun-sfx.js'), 'utf8') + '\nreturn GUNSYN;')();
const { SR, GUNS, shot, norm, take, launch, rnd, setSeed } = GUNSYN, OUT = process.argv[2] || path.join(__dirname, '..', 'shots', 'sfx');
function wav(file, x) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); fs.writeFileSync(file, b); return b.length; }
fs.mkdirSync(OUT, { recursive: true }); let total = 0, ms = 0; const takes = {};
for (const [id, P] of Object.entries(GUNS)) { takes[id] = [];
  for (let v = 0; v < 3; v++) { const t0 = Date.now(), near = take(id, v); takes[id].push(near); total += wav(path.join(OUT, `${id}_${v + 1}.wav`), near); const far = take(id, v, true); ms += Date.now() - t0; total += wav(path.join(OUT, `${id}_far_${v + 1}.wav`), far); } }
/* the preview: each gun twice, then the automatics in bursts (takes rotated, a hair of timing jitter), then the far ones */
{ const parts = [], gap = (s) => parts.push(new Float32Array(Math.round(SR * s))), at = (arr, x, o) => { for (let i = 0; i < x.length && o + i < arr.length; i++) arr[o + i] += x[i]; };
  const burst = (id, n, rpm, g = 1) => { const step = 60 / rpm, L = Math.round(SR * (n * step + GUNS[id].len)), a = new Float32Array(L); for (let k = 0; k < n; k++) at(a, takes[id][k % 3].map((v) => v * g * (0.92 + 0.08 * rnd())), Math.round(SR * (k * step + (rnd() - 0.5) * 0.006))); return norm(a); };
  for (const id of ['rifle', 'usrifle', 'enemy', 'pistol', 'sniper', 'mg', 'hmg', 'cannon']) { parts.push(takes[id][0]); gap(0.15); parts.push(takes[id][1]); gap(0.5); }
  parts.push(burst('rifle', 10, 750)); gap(0.4); parts.push(burst('enemy', 8, 600)); gap(0.4); parts.push(burst('mg', 14, 700)); gap(0.4); parts.push(burst('hmg', 8, 500)); gap(0.6);
  for (const id of ['rifle', 'mg', 'cannon']) { setSeed(99); parts.push(norm(shot(GUNS[id], true), 0.5)); gap(0.3); }
  const n = parts.reduce((s, p) => s + p.length, 0), all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } total += wav(path.join(OUT, 'preview_all.wav'), all);
  console.log('preview', (n / SR).toFixed(1) + 's'); }
/* launches: RPG and Javelin, three takes each, and a strip of the two in turn */
{ const parts = []; for (const k of ['rpg', 'jav']) for (let v = 0; v < 3; v++) { const x = launch(k, v); total += wav(path.join(OUT, `${k}_launch_${v + 1}.wav`), x); if (v < 2) { parts.push(x); parts.push(new Float32Array(Math.round(SR * 0.4))); } }
  const n = parts.reduce((s, p) => s + p.length, 0), all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } total += wav(path.join(OUT, 'preview_launch.wav'), all); console.log('launch preview', (n / SR).toFixed(1) + 's'); }
/* the K4: three single shots, a burst at 340 rpm, then bursts landing ~1 s later */
{ const sh = [0, 1, 2].map((v) => launch('agl', v)), bl = [0, 1, 2].map((v) => launch('gl40', v)); sh.forEach((x, v) => { total += wav(path.join(OUT, `agl_${v + 1}.wav`), x); }); bl.forEach((x, v) => { total += wav(path.join(OUT, `gl40_${v + 1}.wav`), x); });
  const L = Math.round(SR * 14), a = new Float32Array(L), at = (x, t, g = 1) => { const o = Math.round(t * SR); for (let i = 0; i < x.length && o + i < L; i++) a[o + i] += x[i] * g; };
  at(sh[0], 0); at(sh[1], 1.2); at(sh[2], 2.4); for (let k = 0; k < 6; k++) { at(sh[k % 3], 4 + k * 60 / 340, 0.8); at(bl[k % 3], 5.6 + k * 60 / 340 + rnd() * 0.05, 0.55); } at(bl[0], 9.5); at(bl[1], 11.2, 0.7);
  let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); for (let i = 0; i < L; i++) a[i] *= 0.92 / m; total += wav(path.join(OUT, 'preview_agl.wav'), a); }
console.log('wrote', OUT, (total / 1048576).toFixed(2) + ' MB', 'synth', ms + ' ms');
