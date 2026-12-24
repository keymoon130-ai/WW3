/* ================= the big transports' sounds =================
   Recorded parts (src/media/il-*.mp3, made by tools/sfx/il76.py), each played from where the aircraft is: the four engines at take-off
   thrust (a loop), the take-off from brakes off, the missile coming in, the hit, the burning fall, the building, the one blown up in the air. Fetched and decoded
   while the mission loads. Without them (the page opened as a bare file) the callers keep the old engine loop and explosions. */
const AIRSFX = { raw: {}, buf: {}, asked: {} }, AIR_PARTS = ['roar', 'takeoff', 'inbound', 'hit', 'fall', 'crash', 'blast', 'navy-gun', 'navy-launch', 'navy-hwa', 'navy-hoo'];
function airSfxLoad(parts = AIR_PARTS) {
  { for (const n of parts) { if (AIRSFX.asked[n]) continue; AIRSFX.asked[n] = true; const f = (/^(navy|base)-/.test(n) ? n : 'il-' + n) + '.mp3', d = window.__MEDIA && window.__MEDIA[f];
    if (d) { const s = atob(d.slice(d.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); AIRSFX.raw[n] = a.buffer; }
    else fetch('media/' + f).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { AIRSFX.raw[n] = b; airSfxDecode(); }).catch(() => { AIRSFX.asked[n] = false; }); } }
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
