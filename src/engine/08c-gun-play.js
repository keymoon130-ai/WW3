/* ================= the gunshot takes in the game =================
   rendered once, off the main thread (a worker running gunSynFactory) as soon as the page loads, so no frame waits on it; each take
   becomes an AudioBuffer when the audio starts. Until a gun's takes are ready, its old synthesized shot plays. A shot plays a near take,
   and past ~50 m more and more of a far take (darker, longer roll); the takes rotate, the pitch moves a hair, and the shots ringing at
   one moment are kept to a number (gunRoom): the faintest gives way, never our own. (It used to be 8 a gun, the oldest cut whatever it was:
   on the Incheon beach nineteen shots in twenty were silenced before they were heard, our own rifle among them) */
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
  const done = (id, v, far, a) => { const k = id + v + far; if (got.has(k)) return; got.add(k); const d = GUNSFX.data[id] || (GUNSFX.data[id] = { near: [], far: [], buf: { near: [], far: [] }, i: 0 });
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
const GUN_VL = [], GUN_CAP = 44, GUN_ALL = 64;
function gunLevel(L, T) { const a = T - L.t0; return a < 0 || T >= L.end ? 0 : L.g * Math.exp(-a / 0.3); }
function gunDrop(L, T) { L.end = T; const i = GUN_VL.indexOf(L); if (T <= L.t0 + 0.01 && i >= 0) GUN_VL.splice(i, 1); for (const p of L.parts) { try { p.gn.gain.setTargetAtTime(0, T, 0.025); p.s.stop(T + 0.14); } catch (e) {} } }
/* is there room for one more, g loud, at the moment T it will be heard? A shot of the same gun landing in the same twentieth of a second as one as loud
   cannot be told from it, and is not made (a beach asks for some 300 a second, and the audio thread fell behind). Else what sounds then is counted; when that
   is full the faintest gives way, or the newcomer stays out if it is fainter still */
function gunRoom(id, g, T, mine) {
  const now = AU.ctx.currentTime, on = []; let all = 0;
  for (let i = GUN_VL.length - 1; i >= 0; i--) { const L = GUN_VL[i]; if (L.end + 0.2 < now) { GUN_VL.splice(i, 1); continue; } if (!mine && L.id === id && Math.abs(L.t0 - T) < 0.045 && L.g >= g * 0.7) return false;
    if (L.end <= T) continue; all++; L.l = L.t0 > T ? L.g : gunLevel(L, T); if (L.l >= 0.003) { if (L.t0 <= T + 0.1) on.push(L); } else if (all > GUN_ALL) { gunDrop(L, T); all--; } }
  let k = on.length - GUN_CAP + 1; if (k <= 0) return true; on.sort((p, q) => (p.mine - q.mine) || p.l - q.l); if (!mine && (on[0].mine || on[0].l >= g)) return false;
  for (const L of on) { if (k-- <= 0 || L.mine || (L.l >= g && !mine)) break; gunDrop(L, L.t0 > T ? now : T); } return true;
}
/* play one shot from the takes; false = not ready (the caller synthesizes the old one) */
function gunPlay(kind, pos, wid) {
  const id = (wid && GUN_WID[wid]) || GUN_KIND[kind], d = id && GUNSFX.data[id]; if (!d) return false;
  const near = d.buf.near.filter(Boolean), far = d.buf.far.filter(Boolean); if (near.length < 3) return false;
  const c = AU.ctx, sp = spatial(pos, GUN_REF[id] || 25), g = sp.g * GUN_VOL[id]; if (g < 0.01) return true;
  const t0 = c.currentTime + (pos ? sp.d / 340 : 0), kf = pos && far.length === 3 ? smooth(clamp((sp.d - 50) / 160, 0, 1)) : 0;
  const rate = 0.97 + 0.06 * GUNSYN.rnd(), v = d.i = (d.i + 1) % 3;
  const ge = g * (1 - kf + kf * 1.5); if (ge < 0.004 || !gunRoom(id, ge, t0, !pos)) return true; const L = { id, g: ge, t0, end: t0, mine: !pos, parts: [] }; GUN_VL.push(L);
  const play = (b, gain, lp) => { if (gain < 0.004) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const gn = c.createGain(); gn.gain.value = gain; let head = s; if (lp < 17000) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; s.connect(fl); s._fl = fl; head = fl; } head.connect(gn);
    voiceOut(gn, sp.pan, pos ? 0.22 : 0.1); s.start(t0); /* (not in AU.vl: a street fight held that count at its cap, so a launch or a blast went silent) */ L.parts.push({ s, gn }); L.end = Math.max(L.end, t0 + b.duration / rate); s.onended = () => { voiceFree(s, gn); const i = GUN_VL.indexOf(L); if (i >= 0) GUN_VL.splice(i, 1); }; };
  play(near[v], g * (1 - kf), Math.max(sp.lp, GUN_NOFAR[id] ? 600 : 2500)); if (kf > 0) play(far[v], g * kf * 1.5, 18000);
  return true;
}
gunSfxStart();
