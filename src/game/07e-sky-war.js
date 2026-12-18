/* ========== 9-4 step 8: the war in the sky (S.skyWar) ==========
   One scheduler for the air war seen over a mission, switched on only by the missions that want it (none of 0시/혁명/장악 call it).
   Every few seconds (fewer in a cut-scene: none) one of: a pair of jets high across the sky leaving contrails, a loose flight of our
   helicopters, a dogfight (one of ours behind one of theirs, a missile, theirs blown apart and falling in burning pieces), a ground
   strike (Cobra rockets or a jet's bombs on the enemy's side of the battle zone, or on what the mission names; now and then a gunship
   is caught by flak and goes down), flak (tracer streams and airbursts) or a jet low over the rooftops. Nothing is made where it can
   be seen: every aircraft comes in from beyond the fog or off the screen.
   What it leaves stays: missile trails, contrails, flak bursts and the smoke of what was shot down hang in the sky 30-90 s, drifting
   (SKYTR: one Points cloud, a ring of puffs), so the sky fills up with the war as it goes on. */

/* ---- the trace cloud ---- */
const SKYTR = { N: 6000, tok: -1, pts: null, i: 0, dirty: false };
function skyTrInit() {
  if (SKYTR.tok === G.token && SKYTR.pts && SKYTR.pts.parent) return SKYTR;
  SKYTR.tok = G.token; const N = SKYTR.N, g = new THREE.BufferGeometry();
  SKYTR.aP = new Float32Array(N * 3); SKYTR.aV = new Float32Array(N * 3); SKYTR.aT = new Float32Array(N * 4); SKYTR.aC = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) SKYTR.aT[i * 4 + 1] = -1; /* life < 0: never drawn */
  g.setAttribute('position', new THREE.BufferAttribute(SKYTR.aP, 3)); g.setAttribute('aV', new THREE.BufferAttribute(SKYTR.aV, 3));
  g.setAttribute('aT', new THREE.BufferAttribute(SKYTR.aT, 4)); g.setAttribute('aC', new THREE.BufferAttribute(SKYTR.aC, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPx: { value: 600 }, uWind: { value: new THREE.Vector3(1.3, 0, 0.5) }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0 } },
    vertexShader: `attribute vec3 aV; attribute vec4 aT; attribute vec4 aC; uniform float uTime, uPx, uFogD; uniform vec3 uWind; varying vec4 vC; varying float vFog;
      void main() { float age = uTime - aT.x, k = age / aT.y; if (aT.y <= 0.0 || k < 0.0 || k > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
        vec3 p = position + aV * age * (1.0 - 0.5 * k) + uWind * age; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float s = mix(aT.z, aT.w, sqrt(k)); gl_PointSize = clamp(s * uPx / max(-mv.z, 1.0), 0.0, 700.0);
        float a = aC.w * min(age / 0.5, 1.0) * pow(1.0 - k, 1.6); float d = -mv.z * uFogD; vFog = 1.0 - exp(-d * d); vC = vec4(aC.rgb, a); }`,
    fragmentShader: `uniform vec3 uFogC; varying vec4 vC; varying float vFog;
      void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; if (r > 1.0) discard; float n = sin(q.x * 17.0 + q.y * 9.0) * sin(q.y * 13.0 - q.x * 7.0);
        float a = vC.a * smoothstep(1.0, 0.25, r) * (0.85 + 0.15 * n); vec3 c = mix(vC.rgb, uFogC, 0.3 + 0.7 * vFog); gl_FragColor = vec4(c, a * (1.0 - 0.75 * vFog));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; pts.userData.skyTr = true; G.world.add(pts); SKYTR.pts = pts; SKYTR.i = 0;
  (G.noAO ||= []).push(pts); /* no normals: the AO pass would draw it black */
  return SKYTR;
}
/* one puff: at p, drifting with v (and the wind), growing s0 -> s1 metres over life seconds; c = [r, g, b], a = opacity */
function skyPuff(p, o = {}) {
  const T = skyTrInit(), i = T.i; T.i = (T.i + 1) % T.N; const v = o.v;
  T.aP[i * 3] = p.x; T.aP[i * 3 + 1] = p.y; T.aP[i * 3 + 2] = p.z; T.aV[i * 3] = v ? v.x : 0; T.aV[i * 3 + 1] = v ? v.y : 0; T.aV[i * 3 + 2] = v ? v.z : 0;
  T.aT[i * 4] = G.time; T.aT[i * 4 + 1] = o.life ?? rand(30, 90); T.aT[i * 4 + 2] = o.s0 ?? 2; T.aT[i * 4 + 3] = o.s1 ?? 14;
  const c = o.c || [0.85, 0.85, 0.86]; T.aC[i * 4] = c[0]; T.aC[i * 4 + 1] = c[1]; T.aC[i * 4 + 2] = c[2]; T.aC[i * 4 + 3] = o.a ?? 0.4; T.dirty = true;
}
/* a line of puffs from a to b, one every step metres (a missile trail, a contrail) */
function skyTrail(a, b, o = {}) { const L = a.distanceTo(b), step = o.step ?? 6, n = Math.floor(L / step); if (n < 1) return false; for (let k = 1; k <= n; k++) skyPuff(_skA.lerpVectors(a, b, (k * step) / L), o); return true; }
const _skA = new THREE.Vector3(), _skB = new THREE.Vector3();
function skyTrTick() {
  const T = SKYTR; if (T.tok !== G.token || !T.pts) return; const u = T.pts.material.uniforms; u.uTime.value = G.time;
  u.uPx.value = innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360)); if (scene.fog) { u.uFogC.value.copy(scene.fog.color); u.uFogD.value = (scene.fog.density || 0) * 0.55; } /* thinner than the ground haze: trails high up read from afar */
  if (T.dirty) { T.dirty = false; for (const k of ['position', 'aV', 'aT', 'aC']) T.pts.geometry.attributes[k].needsUpdate = true; }
}
const SMOKE_C = [0.13, 0.12, 0.11], TRAIL_C = [0.82, 0.82, 0.83], CON_C = [0.93, 0.93, 0.95], FLAK_C = [0.2, 0.19, 0.18];

/* ---- falling wreckage: pieces of what was shot down, burning, smoking, bursting where they land (never hurting the player) ---- */
const SKYDEB = { list: [], tok: -1, geo: null };
function skyDebris(p, vel, n = 8, o = {}) {
  if (SKYDEB.tok !== G.token) { SKYDEB.tok = G.token; SKYDEB.list = []; }
  SKYDEB.geo = SKYDEB.geo || new THREE.BoxGeometry(1, 1, 1); const m0 = mat('skyDeb', { color: 0x2b2926, rough: 0.8, metal: 0.3 });
  for (let k = 0; k < n && SKYDEB.list.length < 60; k++) {
    const sz = (o.size ?? 1) * rand(0.4, 1.6), mesh = new THREE.Mesh(SKYDEB.geo, m0); mesh.scale.set(sz * rand(0.6, 2.2), sz * rand(0.15, 0.5), sz * rand(0.6, 1.8)); mesh.position.copy(p); G.world.add(mesh);
    const v = vel.clone().multiplyScalar(rand(0.3, 0.9)).add(v3(rand(-14, 14), rand(-4, 12), rand(-14, 14)));
    SKYDEB.list.push({ mesh, v, w: v3(rand(-6, 6), rand(-6, 6), rand(-6, 6)), t: 0, fire: Math.random() < (o.fire ?? 0.7), lp: p.clone(), big: k === 0 && o.big });
  }
}
function skyDebrisTick(dt) {
  if (SKYDEB.tok !== G.token) return; const L = SKYDEB.list;
  for (let i = L.length - 1; i >= 0; i--) { const d = L[i], m = d.mesh, p = m.position; d.t += dt; d.v.y -= 9.8 * dt; d.v.multiplyScalar(1 - dt * 0.12); p.addScaledVector(d.v, dt);
    m.rotation.x += d.w.x * dt; m.rotation.y += d.w.y * dt; m.rotation.z += d.w.z * dt;
    if (d.fire && Math.random() < 0.6) particle({ add: true, x: p.x, y: p.y, z: p.z, life: rand(0.2, 0.4), size: rand(0.8, 1.8) * (d.big ? 2 : 1), color: [1, 0.55, 0.2] });
    if (p.distanceTo(d.lp) > 2.5) { skyPuff(p, { life: rand(20, 45), s0: d.big ? 4 : 2.5, s1: d.big ? 16 : 8, c: SMOKE_C, a: d.fire ? 0.4 : 0.25 }); d.lp.copy(p); }
    const gy = G.groundAt(p.x, p.z); let hit = p.y <= gy + 0.3; if (!hit && d.v.y < 0 && p.y < gy + 80) { const r = rayWorld(p, _skB.set(0, -1, 0), Math.max(0.6, -d.v.y * dt * 1.5)); if (r.c) hit = true; }
    if (hit || d.t > 25 || G.mode !== 'play') { G.world.remove(m); L.splice(i, 1);
      if (hit && G.mode === 'play') { const cd = p.distanceTo(camera.position); if (cd < 900) { explode(p.clone(), { noPlayer: true, noAlly: true, dmg: 0, vdmg: 0, radius: 1, size: d.big ? rand(2, 3) : rand(0.7, 1.3) }); if (d.fire && cd < 500) addEmitter(p.clone().add(v3(0, 0.5, 0)), 'fire', d.big ? 1.2 : 0.5, 14, rand(6, 16)); }
        skyPuff(p.clone().add(v3(0, 2, 0)), { v: v3(0, 2.5, 0), life: rand(30, 60), s0: 3, s1: d.big ? 30 : 14, c: SMOKE_C, a: 0.45 }); } } }
}
/* a smoke column standing where something burns (a crash site): rising puffs for dur seconds */
function skyColumn(p, dur = 60, big = 1) { const q = p.clone(); let t = 0, n = 0; G.updaters.push((dt) => { t += dt; if (t > dur || G.mode !== 'play') return true; if ((n -= dt) > 0) return; n = 0.35 / big;
  skyPuff(_skA.set(q.x + rand(-2, 2), q.y + rand(0, 3), q.z + rand(-2, 2)), { v: v3(rand(-0.4, 0.4), rand(3, 5), rand(-0.4, 0.4)), life: rand(40, 80), s0: 4 * big, s1: 34 * big, c: SMOKE_C, a: 0.5 }); }); }

/* ---- the scheduler ---- */
const SKYW = { list: [], tok: -1 };
function skyGet(id) { if (SKYW.tok !== G.token) { SKYW.tok = G.token; SKYW.list = []; } return SKYW.list.find((h) => h.id === id); }
function skyWar(S, id, o = {}) {
  if (SKYW.tok !== G.token) { SKYW.tok = G.token; SKYW.list = []; }
  const old = skyGet(id); if (old && old.on && G.updaters.includes(old.h)) return old;
  const h = { id, o, on: true, I: o.intensity ?? 1, next: o.first ?? 3, last: [], t: {}, losses: 0, lossT: -99, lowT: -99 }; SKYW.list.push(h); skyTrInit();
  const W = Object.assign({ jets: 3, heli: 2, dogfight: 2, strike: 3, flak: 2, low: 1 }, o.events || {});
  h.h = S.every(0.5, () => {
    if (!h.on || (o.until && o.until())) { h.on = false; return true; }
    if (G.cut || (h.next -= 0.5) > 0) return; /* quiet through a cut-scene */
    const [a, b] = o.every || [6, 11]; h.next = rand(a, b) / Math.max(0.2, h.I);
    const kinds = Object.keys(W).filter((k) => (typeof W[k] === 'object' || W[k] > 0) && skyCan(h, k)); if (!kinds.length) return;
    let k, tries = 0; do { const wt = (q) => (typeof W[q] === 'object' ? W[q].w ?? 6 : W[q]); let r = Math.random() * kinds.reduce((s, q) => s + wt(q), 0); k = kinds.find((q) => (r -= wt(q)) < 0) || kinds[0]; } while (h.last.includes(k) && !(W[k] && W[k].rep) && ++tries < 6); /* not the same thing twice running (a mission's own mixed event may) */
    h.last.push(k); if (h.last.length > 2) h.last.shift(); h.t[k] = G.time;
    if (G.testMode) console.log('PROBE SKY ' + id + ' ' + k + ' t ' + G.time.toFixed(0));
    const fn = typeof W[k] === 'object' && W[k].fn ? W[k].fn : SKYEV[k]; if (fn) fn(h, S);
  });
  return h;
}
/* gaps per kind, and what each needs */
function skyCan(h, k) { const t = h.t[k] ?? -99, gap = { low: 40, dogfight: 18, strike: 10, heli: 14 }[k] ?? 0; if (G.time - t < gap) return false;
  if (k === 'strike') return !!skyTargets(h, 1).length; return true; }
function skyEnd(id) { const h = skyGet(id); if (h) h.on = false; }
function skyIntensity(id, I) { const h = skyGet(id); if (h) h.I = I; }
/* the frame of reference: c = the camera, f = toward the enemy (o.front, or the battle zone's own front), s = to its side */
function skyFrame(h) { const c = camera.position.clone(); let f = null; const z = h.o.zone ? bzGet(h.o.zone) : null;
  if (z && z.on) { const a = bzW(z, 0, 0), b = bzW(z, 0, -150); f = v3(b.x - a.x, 0, b.z - a.z); }
  else if (h.o.front) { const q = typeof h.o.front === 'function' ? h.o.front() : h.o.front; f = v3(q[0], 0, q[1]); }
  else f = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
  f.normalize(); return { c, f, s: v3(-f.z, 0, f.x), at: (along, side, y) => v3(c.x + f.x * along - f.z * side, y, c.z + f.z * along + f.x * side) }; }
/* where a strike may land: what the mission names, or the enemy side of the battle zone (their men first), never within 60 m of us */
function skyTargets(h, n) { const out = [], far = (p) => p.distanceTo(P.pos) > 60;
  if (h.o.targets) { for (const p of h.o.targets() || []) if (far(p) && out.length < n) out.push(p); return out; }
  const z = h.o.zone ? bzGet(h.o.zone) : null; if (!z || !z.on) return out;
  const men = aliveEnemies().filter((e) => far(e.pos) && e.pos.distanceTo(bzW(z, 0, -120)) < 220); while (out.length < n && men.length) out.push(men.splice(randi(0, men.length - 1), 1)[0].pos.clone());
  for (let i = 0; out.length < n && i < 12; i++) { const p = bzW(z, rand(-60, 60), -rand(60, 260)); if (far(p)) out.push(p); }
  return out; }
/* a pass line kept off the screen at both ends: from behind/side of the view, beyond the fog where it can */
function skyOff(p) { const v = _skA.copy(p).project(camera); return v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1 || p.distanceTo(camera.position) > 2.4 / Math.max(1e-4, (scene.fog && scene.fog.density) || 0.002); }
function skyEnds(F, along, side, y, span) { for (let i = 0; i < 8; i++) { const d = Math.random() < 0.5 ? 1 : -1, a = F.at(along, -d * span, y), b = F.at(along + rand(-200, 200), d * span, y + rand(-20, 25)); if (skyOff(a)) return [a, b]; span *= 1.15; }
  return [F.at(along, -span, y), F.at(along, span, y)]; }
const JETV = { n: 0 };
const SKYEV = {
  /* a pair of jets high across, contrails behind them */
  jets(h) { const F = skyFrame(h), y = rand(160, 320), [a, b] = skyEnds(F, rand(250, 700), 0, y, 1500);
    for (let k = 0; k < randi(2, 3); k++) setGameTimeout(() => { if (G.mode !== 'play') return; const off = v3(rand(-40, 40) * k, k * rand(6, 14), rand(30, 60) * k);
      jetPass([a.x + off.x, a.y + off.y, a.z + off.z], [b.x + off.x + rand(-80, 80), b.y + off.y, b.z + off.z + rand(-80, 80)], { speed: rand(230, 290), noPlayer: true, dmg: 0, pool: true, contrail: true, maxVoice: 2 }); }, k * rand(0.4, 0.9)); },
  /* a loose flight of our helicopters, low, each its own height and line */
  heli(h) { const F = skyFrame(h), y = rand(55, 95), [a, b] = skyEnds(F, rand(350, 700), 0, y, 1000);
    for (let k = 0; k < randi(2, 4); k++) setGameTimeout(() => { if (G.mode !== 'play') return; const lat = F.s.clone().multiplyScalar(k * rand(22, 40) * (k % 2 ? 1 : -1)), back = v3().subVectors(a, b).setLength(k * rand(20, 50));
      airPass('cobra', [a.x + lat.x + back.x, a.y + k * rand(2, 8), a.z + lat.z + back.z], [b.x + lat.x + rand(-40, 40), b.y + k * rand(2, 6), b.z + lat.z + rand(-40, 40)], { speed: rand(44, 52) }); }, k * rand(0.3, 1.1)); },
  /* one of ours behind one of theirs, far over the enemy side: a missile, theirs blown apart, burning pieces falling */
  dogfight(h) { const F = skyFrame(h), y = rand(130, 240), [a, b] = skyEnds(F, rand(600, 1000), 0, y, 1300), dir = v3().subVectors(b, a).normalize(), sp = rand(220, 250);
    const foe = skyJet(a, b, sp, 0x6a6458), ours = skyJet(a.clone().addScaledVector(dir, -rand(380, 480)).add(v3(rand(-30, 30), rand(10, 30), rand(-30, 30))), b.clone().add(v3(0, 30, 0)), sp * 1.06);
    setGameTimeout(() => { if (!foe.alive || G.mode !== 'play') return; const from = ours.root.position.clone(); SFX.shot('rocket', from); skyMissile(from, () => foe.root.position, () => { if (!foe.alive) return; foe.kill(); }); }, rand(2.2, 3.6)); },
  /* a strike on the enemy side: Cobras with rockets, or a jet's bombs */
  strike(h) { const F = skyFrame(h), T = skyTargets(h, 3); if (!T.length) return;
    if (Math.random() < 0.6) { const n = Math.random() < 0.3 ? 3 : 2; for (let k = 0; k < n; k++) setGameTimeout(() => { if (G.mode !== 'play') return; const t0 = T[k % T.length], side = F.s.clone().multiplyScalar(rand(-120, 120) + k * 25);
        const a = v3(P.pos.x - F.f.x * rand(500, 650) + side.x, rand(28, 42), P.pos.z - F.f.z * rand(500, 650) + side.z), b = v3(t0.x + F.f.x * 700 + side.x * 0.3, rand(40, 60), t0.z + F.f.z * 700 + side.z * 0.3);
        const lose = h.losses < (h.o.maxLoss ?? 2) && G.time - h.lossT > 50 && Math.random() < (h.o.loss ?? 0.18); if (lose) { h.losses++; h.lossT = G.time; }
        airPass('cobra', [a.x, a.y, a.z], [b.x, b.y, b.z], Object.assign({ speed: rand(46, 54), rockets: T.slice(0, 3).map((p) => [p.x + rand(-6, 6), p.z + rand(-6, 6)]), vdmg: 260 }, lose ? { flak: true, onHit: h.o.onLoss } : {})); }, k * rand(0.6, 1.3)); }
    else { const t0 = T[0], a = v3(P.pos.x - F.f.x * 1600 + F.s.x * rand(-300, 300), rand(90, 140), P.pos.z - F.f.z * 1600 + F.s.z * rand(-300, 300)), b = v3(t0.x + (t0.x - a.x) * 0.8, a.y + rand(10, 40), t0.z + (t0.z - a.z) * 0.8);
      jetPass([a.x, a.y, a.z], [b.x, b.y, b.z], { speed: rand(220, 260), bombs: T.slice(0, 2).map((p) => [p.x, p.z]), noPlayer: true, noAlly: true, dmg: 220, pool: true, maxVoice: 2 }); } },
  /* flak over the enemy side: tracer streams climbing, airbursts hanging */
  flak(h) { const F = skyFrame(h); for (let g = 0; g < randi(1, 3); g++) { const p = F.at(rand(450, 900), rand(-400, 400), 0); p.y = G.groundAt(p.x, p.z) + 2; const aim = p.clone().add(v3(rand(-200, 200), rand(300, 600), rand(-200, 200)));
      for (let i = 0; i < randi(10, 18); i++) setGameTimeout(() => { if (G.mode !== 'play') return; const to = aim.clone().add(v3(rand(-40, 40), rand(-40, 40), rand(-40, 40))); tracer(p, to, [1, 0.55, 0.3], 520);
        if (Math.random() < 0.35) setGameTimeout(() => { flashLight(to, 0xffb070, 18, 120, 0.08); particle({ add: true, x: to.x, y: to.y, z: to.z, life: 0.15, size: 6, color: [1, 0.7, 0.4] }); skyPuff(to, { life: rand(25, 50), s0: 3, s1: 13, c: FLAK_C, a: 0.55 }); }, to.distanceTo(p) / 520); }, i * rand(0.08, 0.14) + g * 0.4);
      if (p.distanceTo(P.pos) < 1100) setGameTimeout(() => SFX.boomFar(p), 0.3); } },
  /* a jet low over the rooftops: the roar arrives late with distance, a shove of air as it goes */
  low(h) { const F = skyFrame(h); let best = null;
    for (let i = 0; i < 6; i++) { const side = rand(70, 200) * pick([-1, 1]), ang = rand(-0.5, 0.5), dir = v3(F.s.x * Math.cos(ang) + F.f.x * Math.sin(ang), 0, F.s.z * Math.cos(ang) + F.f.z * Math.sin(ang)).normalize(), mid = F.at(rand(60, 220), side * 0.4, 0);
      const a = mid.clone().addScaledVector(dir, -1100), b = mid.clone().addScaledVector(dir, 1100), top = Math.max(hgTopLine(a, b, 18), G.groundAt(mid.x, mid.z)) + rand(14, 22);
      if (!best || top < best.top) best = { a, b, top }; }
    const { a, b, top } = best; a.y = top; b.y = top; jetPass([a.x, a.y, a.z], [b.x, b.y, b.z], { speed: rand(240, 280), noPlayer: true, dmg: 0, pool: true, sonic: true, contrail: false }); },
};
/* a jet flown by the sky war itself (the dogfight): kill() blows it apart in the air */
function skyJet(a, b, sp, color) {
  const pool = airPool('skyjet' + (color ?? '')), j = pool.pop() || makeJetMesh(color), r = j.root, L = a.distanceTo(b), dir = v3().subVectors(b, a).normalize(); flyLineLift(a, b, 12, 8);
  r.position.copy(a); r.lookAt(b); r.rotateY(Math.PI); G.world.add(r); let t = 0, voice = null, lp = a.clone(); const J = { root: r, alive: true };
  J.kill = () => { if (!J.alive) return; J.alive = false; const p = r.position.clone(), vel = dir.clone().multiplyScalar(sp);
    flashLight(p, 0xffa050, 140, 260, 0.4); for (let i = 0; i < 14; i++) particle({ add: true, x: p.x + rand(-4, 4), y: p.y + rand(-4, 4), z: p.z + rand(-4, 4), vx: rand(-20, 20), vy: rand(-10, 15), vz: rand(-20, 20), life: rand(0.5, 1.1), size: rand(8, 16), color: [1, 0.6, 0.25] });
    for (let i = 0; i < 10; i++) skyPuff(p.clone().add(v3(rand(-6, 6), rand(-6, 6), rand(-6, 6))), { v: vel.clone().multiplyScalar(0.03), life: rand(40, 80), s0: 6, s1: 30, c: SMOKE_C, a: 0.6 });
    skyDebris(p, vel, 9, { size: 1.6, big: true, fire: 0.85 }); if (p.distanceTo(camera.position) < 2500) setGameTimeout(() => SFX.boomFar(p), p.distanceTo(camera.position) / 340);
    G.world.remove(r); if (voice) { voice.stop(); JETV.n--; voice = null; } };
  G.updaters.push((dt) => { if (!J.alive) return true; t += dt; const k = Math.min(1, (t * sp) / L); r.position.lerpVectors(a, b, k);
    if (r.position.distanceTo(lp) > 9) { skyPuff(r.position, { life: rand(14, 26), s0: 6, s1: 14, c: CON_C, a: 0.12 }); lp.copy(r.position); }
    if (!voice && JETV.n < 2 && r.position.distanceTo(P.pos) < 1300) { voice = jetVoice(); if (voice) JETV.n++; } if (voice) voice.update(r.position, dt);
    if (k >= 1 || G.mode !== 'play') { J.alive = false; G.world.remove(r); if (voice) { voice.stop(); JETV.n--; } if (G.mode === 'play') pool.push(j); return true; } });
  return J;
}
/* a missile from 'from' homing on tgt(): a bright motor, a trail that stays; onHit when it gets there */
function skyMissile(from, tgt, onHit) {
  const p = from.clone(), d = v3().subVectors(tgt(), p).normalize(), lp = p.clone(); let sp = 120, t = 0;
  G.updaters.push((dt) => { t += dt; if (G.mode !== 'play') return true; const q = tgt(); _skA.subVectors(q, p).normalize(); if (t > 0.5 && d.dot(_skA) < 0.3) { if (p.distanceTo(q) < 60) onHit(); return true; } /* gone past: it does not loop back (2026-12-18 user) */ d.lerp(_skA, Math.min(1, dt * 3)).normalize(); sp = Math.min(520, sp + dt * 400); p.addScaledVector(d, sp * dt);
    particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.12, size: 3, color: [1, 0.8, 0.5] });
    if (p.distanceTo(lp) > 4) { skyTrail(lp, p, { step: 3.5, life: rand(18, 32), s0: 3.5, s1: 10, c: TRAIL_C, a: 0.24 }); lp.copy(p); } /* puffs closer than they are wide: one smooth line, not beads */
    if (p.distanceTo(q) < 14 || t > 9) { if (t <= 9) onHit(); return true; } });
}

