/* ---------------- soldier tiers and the AI budget ----------------
   ③ active: the whole Actor (perception, cover, targets). ② scripted: an Actor on a saver mode for set pieces — no think(), no
   sight checks, no cover search; it runs the mission's route (run / walk / drop behind cover / hold) and fires for show (muzzle
   flash, tracer, sound that go near where the fight is but are aimed never to hit anyone). ① background troops are a separate
   system (step 3), never Actors.
   A scripted man turns active on the spot (same body, same place, same speed carried over) the moment the fight reaches him: the
   private within 35 m, hit, a round of ours past him within 2 m, the private in sight within 25 m, or a scripted mate within 20 m
   turning. Back to scripted (on the rest of his route) once he is 80 m+ from the private with no fighting for 15 s.
   The budget: a soldier ranks his targets first and checks sight lines best first (stops at the first clear one); sight checks are
   capped per frame as a spike guard (think() comes back a moment later when the cap is spent), men past 80 m think at most once a
   second, and men off screen past 60 m are posed every few frames instead of every frame. */
const TIER = { cand: [], candS: [], losCap: 160, losN: 0, losT: -1, frust: new THREE.Frustum(), frT: -1, _m: new THREE.Matrix4(), _r: { d: null, s: 0, f: null }, _d: v3(), _p: v3() };
/* the per-frame sight-check allowance: true and one taken if there is one left this frame */
function losBudget(n = 1) { if (TIER.losT !== G.time) { TIER.losT = G.time; TIER.losN = 0; } if (TIER.losN >= TIER.losCap) return false; TIER.losN += n; return true; }
/* is a point inside the camera's view (frustum only, no occlusion), worked out once a frame */
function inFrustum(p, r = 1.2) { if (TIER.frT !== G.time) { TIER.frT = G.time; camera.updateMatrixWorld(); TIER._m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); TIER.frust.setFromProjectionMatrix(TIER._m); } TIER._p.copy(p); TIER._p.y += 0.9; return TIER.frust.containsPoint(TIER._p) || TIER.frust.intersectsSphere({ center: TIER._p, radius: r }); }

/* put men on a scripted route. pts: [[x, z, { run, crouch, wait: s, fire: [x, y, z] | 'player' }], ...] (fire: where his show fire
   goes while he waits there; 'player' = past the private, never into him). o: { onActive(a), loop, spread } */
function setScripted(men, pts, o = {}) {
  const P0 = pts.map((p) => (Array.isArray(p) ? Object.assign({ x: p[0], z: p[1] }, p[2] || {}) : p));
  men.forEach((a, k) => { if (!a || !a.alive) return; const sp = o.spread ?? 1.6, ang = k * 2.39996, r = k ? sp * Math.sqrt(k) * 0.7 : 0; /* each man his own spot round each point */
    a.tier = 'scripted'; a.scr = { pts: P0, i: 0, ox: Math.cos(ang) * r, oz: Math.sin(ang) * r, waitT: 0, fireT: rand(0.3, 1.5), delay: rand(0, 0.6) + k * 0.12, o, chk: rand(0, 0.25), done: false };
    a.state = 'combat'; a.goal = null; a.goTo = null; a.follow = null; a.route = null; a.hold = true; a.target = null; a.sees = false; a.scr0 = true; });
  return men;
}
/* one frame of a scripted man: fills TIER._r with the way to go, the speed and the facing (or nulls) */
function scriptStep(a, dt) {
  const R = TIER._r, s = a.scr; R.d = null; R.s = a.speed; R.f = null;
  if (s.delay > 0) { s.delay -= dt; return R; }
  const w = s.pts[s.i]; if (!w && !s.o.loop && s.o.endActive !== false) { promote(a, 'end'); return R; } /* the route's end is where he joins the fight */
  if (!w) { s.done = true; if (s.o.loop) s.i = 0; a.wantCrouch = true; scriptFire(a, s.pts[s.pts.length - 1] || {}, dt); return R; }
  const gx = w.x + s.ox, gz = w.z + s.oz, dx = gx - a.pos.x, dz = gz - a.pos.z, d = Math.hypot(dx, dz);
  if (s.waitT > 0) { s.waitT -= dt; a.wantCrouch = w.crouch !== false; scriptFire(a, w, dt); if (s.waitT <= 0) s.i++; return R; }
  if (d < 0.9 || (s.bi === s.i && G.time - s.bt > 6 && d < 3)) { if (w.wait) { s.waitT = w.wait * rand(0.8, 1.25); if (Math.random() < 0.6) a.wantCrouch = true; } else s.i++; return R; }
  if (s.bi !== s.i) { s.bi = s.i; s.bt = G.time; }
  R.d = TIER._d.set(dx / d, 0, dz / d); R.s = w.run ? rand(4.6, 5.0) : 2.4; a.wantCrouch = false;
  if (w.fireMove && Math.random() < dt * 0.8) scriptFire(a, w, 1); /* a burst on the run now and then */
  return R;
}
/* show fire: the gun goes off toward the fight (a point given, or past the private), tracer and all, aimed to miss everything */
function scriptFire(a, w, dt) { if (truceOn()) return;
  const s = a.scr; s.fireT -= dt; if (s.fireT > 0 || !a.m.muzzle) return; const shots = (s.burst = (s.burst ?? randi(2, 4)) - 1); s.fireT = shots > 0 ? 0.13 : rand(1.2, 2.8); if (shots <= 0) s.burst = randi(2, 4);
  if (!w.fire && a.team !== 'enemy') return; /* our men fire for show only where they are told to, never past the private */
  const f = w.fire === 'player' || !w.fire ? null : w.fire; let tx, ty, tz;
  if (f) { tx = f[0] + rand(-3, 3); ty = f[1] + rand(0, 2); tz = f[2] + rand(-3, 3); }
  else { const ang = rand(0, TAU), off = rand(3, 7); tx = P.pos.x + Math.cos(ang) * off; ty = P.pos.y + rand(0.5, 3.5); tz = P.pos.z + Math.sin(ang) * off; } /* 3-7 m wide of the private: the crack overhead, never the hit */
  a.yaw += clamp(angDiff(a.yaw, Math.atan2(-(tx - a.pos.x), -(tz - a.pos.z))), -0.4, 0.4); a.m.muzzle.getWorldPosition(_sw);
  if (!showShot(_sw, TIER._p.set(tx, ty, tz), a.team === 'enemy' ? [0.6, 1, 0.5] : [1, 0.75, 0.4])) return; if (_sw.distanceToSquared(P.pos) < 220 * 220) SFX.shot(a.kind === 'heavy' ? 'mg' : a.team === 'enemy' ? 'enemy' : 'rifle', _sw.clone());
  a.lastFire = G.time; a.recoilT = 0.06; a.aimHold = true;
}
/* the checks that wake a scripted man up, a few times a second each (staggered) */
function scriptCheck(a, dt) {
  const s = a.scr; if ((s.chk -= dt) > 0) return; s.chk = 0.25;
  const d = a.pos.distanceTo(P.pos); if (d < 35) return promote(a, 'near');
  if (d < 60 && losBudget() && hasLOS(a.eye(_v), P.eyePos)) return promote(a, 'seen'); /* in plain sight up to 60 m (35 m came first, so 25 m never fired) */
}
/* scripted → active, where he stands: perception on, straight into the fight with the private as his last known */
function promote(a, why = '') {
  if (!a || !a.alive || a.tier !== 'scripted') return; if (a.zoneCap && why !== 'hit' && why !== 'near' && a.zoneCap()) return; /* a battle zone's cap on full-AI men */ a.tier = 'active'; a.scr.why = why; a.engT = G.time; a.aimHold = false;
  a.state = 'combat'; a.knownPos = P.pos.clone(); a.target = PT; a.repath = 0; a.losT = 0; a.hold = false; a.goal = null; a.wantCrouch = Math.random() < 0.5;
  if (a.scr.o.onActive) a.scr.o.onActive(a);
  for (const b of G.actors) if (b !== a && b.alive && b.tier === 'scripted' && b.team === a.team && b.pos.distanceToSquared(a.pos) < 400) promote(b, 'mate');
}
/* active → scripted again, on what was left of his route, once he is out of it: far from the private and quiet for a while */
function demoteCheck(a, dt) {
  if (a.sees || G.time - (a.lastFire || -99) < 2) a.engT = G.time;
  if ((a.dmT = (a.dmT || 0) - dt) > 0) return; a.dmT = 1;
  if (a.pos.distanceTo(P.pos) > 80 && G.time - (a.engT || 0) > 15) { const s = a.scr; a.tier = 'scripted'; s.waitT = 0; s.delay = 0; s.chk = 0.25; s.bi = -1; a.target = null; a.sees = false; a.hold = true; a.goal = null;
    let bi = s.i, bd = 1e9; for (let i = s.i; i < s.pts.length; i++) { const dd = Math.hypot(s.pts[i].x - a.pos.x, s.pts[i].z - a.pos.z); if (dd < bd) { bd = dd; bi = i; } } s.i = bi; }
}
/* a round of ours went from o along d for len m: scripted men within 2 m of its line wake up (the crack and the dirt kicked up by them) */
function scriptedNearShot(o, d, len) {
  for (const a of G.actors) { if (a.tier !== 'scripted' || !a.alive) continue; const px = a.pos.x - o.x, py = a.pos.y + 1 - o.y, pz = a.pos.z - o.z, t = px * d.x + py * d.y + pz * d.z; if (t < 0 || t > len + 2) continue;
    const qx = px - d.x * t, qy = py - d.y * t, qz = pz - d.z * t; if (qx * qx + qy * qy + qz * qz < 4) promote(a, 'shot'); }
}

/* a show round (scripted and background men): the tracer stops where it meets a wall or the ground, with a puff of dust there.
   If the muzzle has no line at all (a wall within 4 m) it tries over the top (+3 m, +7 m); with none of those it is not fired.
   Returns false when not fired. At most 30 such checks a frame: past that the round is not fired either */
const SHOT = { n: 0, f: -1, d: v3(), e: v3() };
function showShot(from, to, col) {
  if (SHOT.f !== G.time) { SHOT.f = G.time; SHOT.n = 0; } /* per tick */ if (SHOT.n >= 30) return false;
  for (const up of [0, 3, 7]) {
    SHOT.n++; const d = SHOT.d.set(to.x - from.x, to.y + up - from.y, to.z - from.z), L = d.length(); if (L < 0.5) return false; d.divideScalar(L);
    const r = rayWorld(from, d, L); const t = r.c ? r.t : L;
    if (t < 4 && L > 4) { if (SHOT.n >= 30) return false; continue; }
    const e = SHOT.e.copy(from).addScaledVector(d, t); tracer(from, e, col);
    if (r.c && e.distanceToSquared(camera.position) < 160 * 160) FX.dust(e.clone(), 3, r.c === 'ground' && (G.env.snow || G.env.snowGround) ? [0.85, 0.87, 0.9] : [0.5, 0.47, 0.42], 0.12);
    return r.c || up ? 0.5 : true; } /* only a clean straight line counts as a hit */
  return false;
}
