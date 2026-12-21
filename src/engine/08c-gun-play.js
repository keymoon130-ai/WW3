/* ================= the gunshot takes in the game =================
   rendered once, off the main thread (a worker running gunSynFactory) as soon as the page loads, so no frame waits on it; each take
   becomes an AudioBuffer when the audio starts. Until a gun's takes are ready, its old synthesized shot plays. A shot plays a near take,
   and past ~50 m more and more of a far take (darker, longer roll); the takes rotate, the pitch moves a hair, and each gun keeps at most
   8 shots ringing (the oldest is faded out: a minigun would otherwise stack hundreds of tails) */
const GUNSFX = { data: {}, n: 0, jobs: 0, ms: 0, started: false };
const GUN_ORDER = ['rifle', 'enemy', 'mg', 'rpgL', 'javPop', 'javFly', 'agl', 'gl40', 'usrifle', 'pistol', 'hmg', 'sniper', 'cannon'], GUN_NOFAR = { rpgL: 1, javPop: 1, javFly: 1, agl: 1, gl40: 1 }; /* the launches: one take each distance (a lowpass for far) */
const GUN_KIND = { rifle: 'rifle', enemy: 'enemy', pistol: 'pistol', sniper: 'sniper', mg: 'mg', hmg: 'hmg', cannon: 'cannon', rpg: 'rpgL', javPop: 'javPop', javFly: 'javFly', agl: 'agl', gl40: 'gl40' };
const GUN_WID = { heligl: 'agl', usrifle: 'usrifle', ak: 'enemy', nkpistol: 'pistol' }; /* the player's own guns that sound like another */
const GUN_VOL = { rifle: 0.78, usrifle: 0.78, enemy: 0.7, pistol: 0.66, sniper: 0.9, mg: 0.76, hmg: 0.86, cannon: 1.05, rpgL: 1.05, javPop: 0.9, javFly: 1.0, agl: 0.95, gl40: 1.0 };
const GUN_REF = { sniper: 35, hmg: 35, cannon: 60, rpgL: 50, javPop: 25, javFly: 45, agl: 25, gl40: 45 };
function gunSfxStart() {
  if (GUNSFX.started) return; GUNSFX.started = true;
  const jobs = []; for (const far of [false, true]) for (const id of GUN_ORDER) for (let v = 0; v < 3; v++) if (!(far && GUN_NOFAR[id])) jobs.push([id, v, far]); GUNSFX.jobs = jobs.length;
  const t0 = performance.now(), got = new Set();
  const done = (id, v, far, a) => { const k = id + v + far; if (got.has(k)) return; got.add(k); const d = GUNSFX.data[id] || (GUNSFX.data[id] = { near: [], far: [], buf: { near: [], far: [] }, live: [], i: 0 });
    (far ? d.far : d.near)[v] = a; if (++GUNSFX.n === jobs.length) GUNSFX.ms = performance.now() - t0; gunSfxBuffers(); };
  let fell = false; const main = () => { if (fell) return; fell = true; let i = 0; const step = () => { while (i < jobs.length && got.has(jobs[i][0] + jobs[i][1] + jobs[i][2])) i++; if (i >= jobs.length) return; const [id, v, far] = jobs[i++]; done(id, v, far, GUNSYN.take(id, v, far)); setTimeout(step, 40); }; step(); };
  try { const src = gunSynFactory.toString() + '\nconst S = gunSynFactory(); onmessage = (e) => { for (const [id, v, far] of e.data) { const a = S.take(id, v, far); postMessage([id, v, far, a], [a.buffer]); } };';
    const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onmessage = (e) => done(...e.data); w.onerror = (e) => { e.preventDefault && e.preventDefault(); main(); }; w.postMessage(jobs);
  } catch (e) { main(); } /* no workers here (a sandboxed frame): one take at a time between frames instead */
}
/* turn the rendered takes into AudioBuffers (once there is an audio context) */
function gunSfxBuffers() {
  const c = AU.ctx; if (!c) return;
  for (const id in GUNSFX.data) { const d = GUNSFX.data[id]; for (const k of ['near', 'far']) d[k].forEach((a, v) => { if (!a || d.buf[k][v]) return; const b = c.createBuffer(1, a.length, GUNSYN.SR); b.copyToChannel(a, 0); d.buf[k][v] = b; d[k][v] = null; /* the raw copy goes: ~21 MB is enough once */ }); }
}
/* play one shot from the takes; false = not ready (the caller synthesizes the old one) */
function gunPlay(kind, pos, wid) {
  const id = (wid && GUN_WID[wid]) || GUN_KIND[kind], d = id && GUNSFX.data[id]; if (!d) return false;
  const near = d.buf.near.filter(Boolean), far = d.buf.far.filter(Boolean); if (near.length < 3) return false;
  const c = AU.ctx, sp = spatial(pos, GUN_REF[id] || 25), g = sp.g * GUN_VOL[id]; if (g < 0.01) return true;
  const t0 = c.currentTime + (pos ? sp.d / 340 : 0), kf = pos && far.length === 3 ? smooth(clamp((sp.d - 50) / 160, 0, 1)) : 0;
  const rate = 0.97 + 0.06 * GUNSYN.rnd(), v = d.i = (d.i + 1) % 3;
  const play = (b, gain, lp) => { if (gain < 0.004) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const gn = c.createGain(); gn.gain.value = gain; let head = s; if (lp < 17000) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; s.connect(fl); head = fl; } head.connect(gn);
    voiceOut(gn, sp.pan, pos ? 0.22 : 0.1); s.start(t0); /* (not in AU.voices: each gun keeps its own cap of 8, and a street fight held the shared count at its cap, so a launch or a blast went silent) */ const L = { s, gn }; d.live.push(L); s.onended = () => { const i = d.live.indexOf(L); if (i >= 0) d.live.splice(i, 1); }; };
  while (d.live.length >= 8) { const o = d.live.shift(); try { o.gn.gain.setTargetAtTime(0, c.currentTime, 0.02); o.s.stop(c.currentTime + 0.12); } catch (e) {} }
  play(near[v], g * (1 - kf), Math.max(sp.lp, GUN_NOFAR[id] ? 600 : 2500)); if (kf > 0) play(far[v], g * kf * 1.5, 18000);
  return true;
}
gunSfxStart();
