/* ================= the big transports' sounds =================
   Recorded parts (src/media/il-*.mp3, made by tools/sfx/il76.py), each played from where the aircraft is: the four engines at take-off
   thrust (a loop), the take-off from brakes off, the missile coming in, the hit, the burning fall, the building, the one blown up in the air. Fetched and decoded
   while the mission loads. Without them (the page opened as a bare file) the callers keep the old engine loop and explosions. */
const AIRSFX = { raw: {}, buf: {}, asked: {} }, AIR_PARTS = ['roar', 'takeoff', 'inbound', 'hit', 'fall', 'crash', 'blast', 'navy-gun', 'navy-launch', 'navy-hwa', 'navy-hoo'];
function airSfxLoad(parts = AIR_PARTS) {
  { for (const n of parts) { if (AIRSFX.asked[n]) continue; AIRSFX.asked[n] = true; const f = (/^(navy|base|fight)-/.test(n) ? n : 'il-' + n) + '.mp3', d = window.__MEDIA && window.__MEDIA[f];
    if (d) { const s = atob(d.slice(d.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); AIRSFX.raw[n] = a.buffer; }
    else fetch('media/' + f).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { AIRSFX.raw[n] = b; airSfxDecode(); }).catch(() => { AIRSFX.asked[n] = false; if (n === 'fight-hits' && location.protocol === 'file:' && !airSfxLoad.js) { const e = document.createElement('script'); airSfxLoad.js = true; e.src = 'media/' + n + '.js'; e.onload = () => airSfxLoad([n]); document.head.appendChild(e); } }); } } /* a page opened as a bare file may not fetch, but it may load a script: the fist fight comes that way (build.py) */
  airSfxDecode();
}
function airSfxDecode() { if (!AU.ctx) return; for (const n in AIRSFX.raw) { const b = AIRSFX.raw[n]; delete AIRSFX.raw[n]; AU.ctx.decodeAudioData(b).then((q) => { AIRSFX.buf[n] = q; }, () => {}); } }
/* one part, following a point. ref: the distance it halves at. Not on the effects bus, so the gunfire can be turned down under it. null = not there */
function airVoice(name, o = {}) {
  const c = AU.ctx, b = AIRSFX.buf[name]; if (!c || !b) { airSfxDecode(); return null; }
  const g = c.createGain(), lp = c.createBiquadFilter(), pn = c.createStereoPanner ? c.createStereoPanner() : null, wet = c.createGain(); g.gain.value = 0; lp.type = 'lowpass'; wet.gain.value = o.wet ?? 0.2; lp.connect(g); if (pn) { g.connect(pn); pn.connect(AU.out); } else g.connect(AU.out); g.connect(wet); wet.connect(AU.revIn);
  let s = null, t0 = 0, off = 0, rate = o.rate || 1, first = true;
  const V = { dead: false,
    play(at = 0, delay = 0) { if (s) { s.onended = null; try { s.stop(); } catch (e) {} } s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; if (o.loop) { s.loop = true; s.loopStart = 0.1; s.loopEnd = 8.1; } else s.onended = () => V.stop(); s.connect(lp); t0 = c.currentTime + delay; off = at; s.start(t0, Math.min(at, b.duration - 0.05)); },
    at(pos, vol = 1, r) { if (V.dead) return; const sp = spatial(pos, o.ref || 300), t = c.currentTime, k = first ? 0.005 : 0.06; first = false; g.gain.setTargetAtTime(sp.g * vol * (o.gain || 1), t, k); lp.frequency.setTargetAtTime(Math.max(3800, sp.lp * 3) * (V.open ?? 1), t, k); if (pn) pn.pan.setTargetAtTime(sp.pan, t, k); if (r && o.loop) s.playbackRate.setTargetAtTime(r, t, 0.15); },
    /* keep a one-shot on the picture: after a pause, or if frames ran slow, it picks up where the scene is */
    sync(x) { if (!V.dead && Math.abs(off + (c.currentTime - t0) * rate - x) > 0.4) V.play(x); },
    stop(fade = 0.05) { if (V.dead) return; V.dead = true; const i = (AU.loops || []).indexOf(V); if (i >= 0) AU.loops.splice(i, 1); g.gain.setTargetAtTime(0, c.currentTime, fade); setTimeout(() => { try { s.onended = null; s.stop(); } catch (e) {} g.disconnect(); wet.disconnect(); if (pn) pn.disconnect(); }, fade * 6000 + 200); } };
  V.play(o.from || 0, o.delay || 0); (AU.loops = AU.loops || []).push(V); return V;
}
/* the fist fight (tools/sfx/fight.py): one strip, a take every 1.6 s; where each really starts is looked up once, so a blow sounds on its frame.
   Straight to the output: duckSfx turns the battle down under it. false = not there, make the old one */
const FIGHT = { names: 'punch0 punch1 punch2 punch3 punch4 punch5 kick0 kick1 slam0 slam1 slam2 fall0 fall1 swish0 swish1 swish2 grab0 grab1 pain0 pain1 pain2 pain3 pain4 effort0 effort1 effort2 effort3 effort4 choke0 in0 out0 in1 out1'.split(' '), at: {} };
function fightHit(name, gain = 1, o = {}) {
  const c = AU.ctx, b = AIRSFX.buf['fight-hits'], i = FIGHT.names.indexOf(name); if (!c || !b || i < 0) { airSfxDecode(); return false; }
  if (FIGHT.at[name] === undefined) { const x = b.getChannelData(0), r = b.sampleRate; let k = Math.floor(i * 1.6 * r); const e = k + Math.floor(0.3 * r); while (k < e && Math.abs(x[k]) < 0.02) k++; FIGHT.at[name] = Math.max(0, k / r - 0.002); }
  const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), pn = c.createStereoPanner(), t = c.currentTime + (o.delay || 0); s.buffer = b; s.playbackRate.value = (o.rate || 1) * rand(0.92, 1.07); lp.type = 'lowpass'; lp.frequency.value = o.cut || 18000; g.gain.value = gain; pn.pan.value = clamp((o.pan || 0) + rand(-0.06, 0.06), -1, 1);
  s.connect(lp); lp.connect(g); g.connect(pn); pn.connect(AU.out); const w = c.createGain(); w.gain.value = 0.12; g.connect(w); w.connect(AU.revIn); s.start(t, FIGHT.at[name], 1.42); s.onended = () => { pn.disconnect(); w.disconnect(); g.disconnect(); }; return true;
}
/* the fighting around us holds its fire (rifles, vehicles, the far battle) while something else has to be heard and seen: G.truce = G.token
   starts it, 0 ends it; it dies with the mission run. The private can still shoot; men marked noTruce, and those fighting them, do too */
const truceOn = () => !!G.truce && G.truce === G.token;
/* a single blow at a place; false = not there, make the old one */
function airBlow(name, pos, o = {}) { const v = airVoice(name, { ref: 600, wet: 0.45, ...o }); if (!v) return false; v.at(pos, 1); return true; }
/* a missile going over (tools/sfx/navy.py): far off the breath is shut (a hoo), it opens to a great "hwaaaa" as it comes past and shuts again.
   p: the projectile; it is followed until it is gone, its pitch falling as it goes away */
function navyFlight(p) {
  const a = airVoice('navy-hoo', { loop: true, ref: 420, wet: 0.35, from: rand(0.2, 7) }), b = airVoice('navy-hwa', { loop: true, ref: 420, wet: 0.35, from: rand(0.2, 7) }); if (!a || !b) { if (a) a.stop(); if (b) b.stop(); return; }
  let t = 0, tick = 0; const l = v3(); G.updaters.push((dt) => { t += dt; if (!p.alive || a.dead || G.mode === 'menu') { a.stop(0.25); b.stop(0.25); return true; } if (G.mode !== 'play' || (tick -= dt) > 0) return; tick = 0.05;
    l.subVectors(p.pos, camera.position); const d = l.length() || 1, vr = p.vel.dot(l) / d, r = clamp(1 / (1 + vr / 340 * 0.6), 0.72, 1.5), op = clamp(Math.pow(Math.min(1, 95 / d), 0.55) * 1.12 - 0.1, 0, 1), v = 0.9 * Math.min(1, t / 0.7); a.at(p.pos, v * (1 - op * 0.8), r); b.at(p.pos, v * op * 1.2, r); }); }
