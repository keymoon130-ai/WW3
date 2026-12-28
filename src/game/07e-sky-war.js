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
    uniforms: { uTime: { value: 0 }, uPx: { value: 600 }, uWind: { value: new THREE.Vector3(1.3, 0, 0.5) }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0 }, uFogB: { value: 0.3 } },
    vertexShader: `attribute vec3 aV; attribute vec4 aT; attribute vec4 aC; uniform float uTime, uPx, uFogD; uniform vec3 uWind; varying vec4 vC; varying float vFog;
      void main() { float age = uTime - aT.x, k = age / aT.y; if (aT.y <= 0.0 || k < 0.0 || k > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
        vec3 p = position + aV * age * (1.0 - 0.5 * k) + uWind * age; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float s = mix(aT.z, aT.w, sqrt(k)); gl_PointSize = clamp(s * uPx / max(-mv.z, 1.0), 0.0, 700.0);
        float a = aC.w * min(age / 0.5, 1.0) * pow(1.0 - k, 1.6); float d = -mv.z * uFogD; vFog = 1.0 - exp(-d * d); vC = vec4(aC.rgb, a); }`,
    fragmentShader: `uniform vec3 uFogC; uniform float uFogB; varying vec4 vC; varying float vFog;
      void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; if (r > 1.0) discard; float n = sin(q.x * 17.0 + q.y * 9.0) * sin(q.y * 13.0 - q.x * 7.0);
        float a = vC.a * smoothstep(1.0, 0.25, r) * (0.85 + 0.15 * n); vec3 c = mix(vC.rgb, uFogC, uFogB + (1.0 - uFogB) * vFog); gl_FragColor = vec4(c, a * (1.0 - 0.75 * vFog));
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
/* the trail from a to b: light smoke (a missile, a contrail) as one ribbon (06b), the black smoke of something falling as puffs, one every step metres */
function skyTrail(a, b, o = {}) { if (o.c !== SMOKE_C) { ribbonAB(a, b, { id: 2, s0: (o.s0 ?? 2) * 0.55, s1: (o.s1 ?? 14) * 0.9, life: o.life, a: Math.min(0.8, (o.a ?? 0.4) * 1.9), c: o.c }); return true; } const L = a.distanceTo(b), step = o.step ?? 6, n = Math.floor(L / step); if (n < 1) return false; for (let k = 1; k <= n; k++) skyPuff(_skA.lerpVectors(a, b, (k * step) / L), o); return true; }
const _skA = new THREE.Vector3(), _skB = new THREE.Vector3();
function skyTrTick() {
  ribTick();
  { const on = skyFogLive(); for (const s of [PS.add, PS.norm]) { const U = s.mat.uniforms; U.uSkyY.value = camera.position.y + 30; U.uSkyK.value = on ? SKYFOG.air : 1; } } /* sparks high up take the sky's fog (o.see) */
  const T = SKYTR; if (T.tok !== G.token || !T.pts) return; const u = T.pts.material.uniforms; u.uTime.value = G.time; u.uFogB.value = SKYFOG.puffB;
  u.uPx.value = innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360)); if (scene.fog) { u.uFogC.value.copy(scene.fog.color); u.uFogD.value = (scene.fog.density || 0) * SKYFOG.puffK; } /* thinner than the ground haze: trails high up read from afar */
  if (T.dirty) { T.dirty = false; for (const k of ['position', 'aV', 'aT', 'aC']) T.pts.geometry.attributes[k].needsUpdate = true; }
}
const SMOKE_C = [0.13, 0.12, 0.11], TRAIL_C = [0.82, 0.82, 0.83], CON_C = [0.93, 0.93, 0.95], FLAK_C = [0.2, 0.19, 0.18], CON_W = [1.0, 0.98, 0.96]; /* CON_W: o.see, white against an evening sky */

/* what things break into, unit sized: 'plate' torn, buckled sheet metal (now and then a bent spar), 'lump' broken concrete or a clod of
   earth. A handful of shapes of each, made once and shared */
const DEBG = {};
function debGeo(kind) {
  const L = DEBG[kind] || (DEBG[kind] = [0, 1, 2, 3, 4, 5].map((n) => {
    const h = (x, y, z) => { const s = Math.sin(x * 12.99 + y * 78.23 + z * 37.72 + n * 9.17) * 43758.55; return s - Math.floor(s); }, q = (v) => Math.round(v * 50) / 50, spar = n > 3;
    let g = kind === 'lump' ? new THREE.IcosahedronGeometry(0.56, 1) : spar ? new THREE.BoxGeometry(1.2, 0.2, 0.16, 5, 1, 1) : new THREE.BoxGeometry(1, 0.05, 1, 5, 1, 5); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = q(x), b = q(z);
      if (kind === 'lump') { const k = 0.68 + 0.5 * h(a, q(y), b); x *= k * (1 + n * 0.07); y *= k * 0.8; z *= k; }
      else if (spar) { y += 0.55 * x * x * (n - 3.4) + 0.1 * h(a, 0, 0); z += 0.22 * Math.sin(x * 4 + n); }
      else { const rim = Math.max(Math.abs(x), Math.abs(z)) > 0.45, u = h(a, 1, b), w = h(a, 2, b); y += (u - 0.5) * 0.2 + 0.7 * x * z * (n % 2 ? 1 : -1) + 0.5 * Math.max(0, x + z * 0.5 - 0.15) ** 2 * (1 + n * 0.4); if (rim) { x *= 0.62 + 0.42 * w; z *= 0.62 + 0.42 * u; } else { x += (w - 0.5) * 0.1; z += (u - 0.5) * 0.1; } }
      p.setXYZ(i, x, y, z); }
    g.computeVertexNormals(); g.userData.keep = true; return g; })); return pick(L);
}
/* clods of sand and earth thrown up where a round goes in: one instanced mesh, the oldest used again; they burst into dust where they land */
const CLOD = { N: 72, tok: -1, L: [], i: 0, m: null };
function clodInit() { if (CLOD.tok === G.token) return; CLOD.tok = G.token; CLOD.L = []; CLOD.i = 0; const m = CLOD.m = new THREE.InstancedMesh(debGeo('lump'), mat('sandclod', { map: 'sand', color: 0xb7a78a, rough: 1 }), CLOD.N), M = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < CLOD.N; i++) m.setMatrixAt(i, M); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; G.world.add(m); }
function sandClods(p, n = 10, s = 1) { clodInit(); const tok = G.token;
  if (!CLOD.on || CLOD.on !== tok) { CLOD.on = tok; const M = new THREE.Matrix4(), S = v3(), C = CLOD; G.updaters.push((dt) => { if (G.token !== tok) return true; let live = 0; for (let i = 0; i < C.N; i++) { const c = C.L[i]; if (!c || c.off) continue; live++; c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); c.q.multiply(c.w); if (c.p.y < G.groundAt(c.p.x, c.p.z) + c.s * 0.2 && c.v.y < 0) { c.off = true; C.m.setMatrixAt(i, M.makeScale(0, 0, 0)); FX.dust(c.p, 3, [0.6, 0.53, 0.42], 0.3 + c.s * 0.5); } else C.m.setMatrixAt(i, M.compose(c.p, c.q, S.set(c.s * c.f, c.s, c.s))); } C.m.instanceMatrix.needsUpdate = true; if (!live) { C.on = null; return true; } }); }
  for (let k = 0; k < n; k++) { const a = rand(0, TAU), r = rand(1.5, 6.5) * s; CLOD.L[CLOD.i] = { p: p.clone().add(v3(rand(-0.6, 0.6), 0.3, rand(-0.6, 0.6))), v: v3(Math.cos(a) * r, rand(6, 13) * Math.sqrt(s), Math.sin(a) * r), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(0, 6), rand(0, 6), 0)), w: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-0.12, 0.12), 0, rand(-0.12, 0.12))), s: rand(0.14, 0.5) * s, f: rand(0.8, 1.5) }; CLOD.i = (CLOD.i + 1) % CLOD.N; }
}

/* ---- falling wreckage: pieces of what was shot down, burning, smoking, bursting where they land (never hurting the player) ---- */
const SKYDEB = { list: [], tok: -1, geo: null };
function skyDebris(p, vel, n = 8, o = {}) {
  if (SKYDEB.tok !== G.token) { SKYDEB.tok = G.token; SKYDEB.list = []; }
  const m0 = mat('skyDeb2', { map: 'rust', color: 0x8f867c, rough: 0.85, metal: 0.15 });
  for (let k = 0; k < n && SKYDEB.list.length < 60; k++) {
    const sz = (o.size ?? 1) * rand(0.4, 1.6), mesh = new THREE.Mesh(debGeo('plate'), m0); mesh.scale.set(sz * rand(0.7, 2.1), sz * rand(0.5, 1), sz * rand(0.7, 1.7)); mesh.position.copy(p); G.world.add(mesh);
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
  const h = { id, o, on: true, I: o.intensity ?? 1, next: o.first ?? 3, last: [], t: {}, losses: 0, lossT: -99, lowT: -99 }; SKYW.list.push(h); skyTrInit(); if (o.see) { skySeeOn(true, o); skySeeWarm(h); }
  const W = Object.assign({ jets: 3, heli: 2, dogfight: 2, strike: 3, flak: 2, low: 1 }, o.events || {});
  h.h = S.every(0.5, () => {
    if (!h.on || (o.until && o.until())) { h.on = false; if (o.see) skySeeOn(false); return true; }
    if (o.see) { skySeeTick(h, S, W); return; }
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
function skyCan(h, k) { const t = h.t[k] ?? -99, gap = { low: 40, dogfight: 18, strike: 10, heli: 14, column: 14 }[k] ?? 0; if (G.time - t < gap) return false;
  if (k === 'strike') return !!skyTargets(h, 1).length; if (k === 'column') return (h.cols || []).filter((t) => t > G.time).length < 3; return true; }
function skyEnd(id) { const h = skyGet(id); if (h) { h.on = false; if (h.o.see) skySeeOn(false); } }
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
  jets(h) { const F = skyFrame(h); let y = rand(160, 320), [a, b] = skyEnds(F, rand(250, 700), 0, y, 1500);
    if (h.o.see) { const c = skyBest(F, () => { const D = rand(500, 1100), q = skyCross(F, D, rand(-0.5, 0.5) * D, rand(180, 320), 3000, 0.7); q.sp = 260; return q; }, 6); if (c) { a = c.a; b = c.b; } } /* the background: high and far, but where it shows */
    for (let k = 0; k < randi(2, 3); k++) setGameTimeout(() => { if (G.mode !== 'play') return; const off = v3(rand(-40, 40) * k, k * rand(6, 14), rand(30, 60) * k);
      jetPass([a.x + off.x, a.y + off.y, a.z + off.z], [b.x + off.x + rand(-80, 80), b.y + off.y, b.z + off.z + rand(-80, 80)], { speed: rand(230, 290), noPlayer: true, dmg: 0, pool: true, contrail: true, maxVoice: 2 }); }, k * rand(0.4, 0.9)); },
  /* a loose flight of our helicopters, low, each its own height and line */
  heli(h) { const F = skyFrame(h); let y = rand(55, 95), [a, b] = skyEnds(F, rand(350, 700), 0, y, 1000);
    if (h.o.see) { const c = skyBest(F, () => { const D = rand(300, 650), q = skyCross(F, D, rand(-0.4, 0.4) * D, rand(60, 100), 1800, 0.7); q.sp = 48; q.want = 8; return q; }, 6); if (c) { a = c.a; b = c.b; } }
    for (let k = 0; k < randi(2, 4); k++) setGameTimeout(() => { if (G.mode !== 'play') return; const lat = F.s.clone().multiplyScalar(k * rand(22, 40) * (k % 2 ? 1 : -1)), back = v3().subVectors(a, b).setLength(k * rand(20, 50));
      airPass('cobra', [a.x + lat.x + back.x, a.y + k * rand(2, 8), a.z + lat.z + back.z], [b.x + lat.x + rand(-40, 40), b.y + k * rand(2, 6), b.z + lat.z + rand(-40, 40)], { speed: rand(44, 52) }); }, k * rand(0.3, 1.1)); },
  /* one of ours behind one of theirs, far over the enemy side: a missile, theirs blown apart, burning pieces falling; or the other way
     round, theirs behind ours (2026-12-28 user), skyTail */
  dogfight(h, S) { if (h.o.see) return skyDogfightSee(h, S); const F = skyFrame(h), y = rand(130, 240), [a, b] = skyEnds(F, rand(600, 1000), 0, y, 1300), dir = v3().subVectors(b, a).normalize(), sp = rand(220, 250);
    const rev = Math.random() < SKYREV, run = skyJet(a, b, sp, rev ? undefined : 0x6a6458), hunt = skyJet(a.clone().addScaledVector(dir, -rand(380, 480)).add(v3(rand(-30, 30), rand(10, 30), rand(-30, 30))), b.clone().add(v3(0, 30, 0)), sp * 1.06, rev ? 0x6a6458 : undefined);
    setGameTimeout(() => skyTail(run, hunt, rev), rand(2.2, 3.6)); },
  /* a strike on the enemy side: Cobras with rockets, or a jet's bombs */
  strike(h, S) { const F = skyFrame(h), T = skyTargets(h, 3); if (!T.length) return; if (h.o.see) skyShout(h, S, 'strike', rand(6, 8)); /* they come in from behind: called as they come over */
    if (Math.random() < 0.6) { const n = Math.random() < 0.3 ? 3 : 2; for (let k = 0; k < n; k++) setGameTimeout(() => { if (G.mode !== 'play') return; const t0 = T[k % T.length], side = F.s.clone().multiplyScalar(rand(-120, 120) + k * 25);
        const a = v3(P.pos.x - F.f.x * rand(500, 650) + side.x, rand(28, 42), P.pos.z - F.f.z * rand(500, 650) + side.z), b = v3(t0.x + F.f.x * 700 + side.x * 0.3, rand(40, 60), t0.z + F.f.z * 700 + side.z * 0.3);
        const lose = h.losses < (h.o.maxLoss ?? 2) && G.time - h.lossT > 50 && Math.random() < (h.o.loss ?? 0.18); if (lose) { h.losses++; h.lossT = G.time; }
        airPass('cobra', [a.x, a.y, a.z], [b.x, b.y, b.z], Object.assign({ speed: rand(46, 54), rockets: T.slice(0, 3).map((p) => [p.x + rand(-6, 6), p.z + rand(-6, 6)]), vdmg: 260 }, lose ? { flak: true, onHit: h.o.onLoss } : {})); }, k * rand(0.6, 1.3)); }
    else { const t0 = T[0], a = v3(P.pos.x - F.f.x * 1600 + F.s.x * rand(-300, 300), rand(90, 140), P.pos.z - F.f.z * 1600 + F.s.z * rand(-300, 300)), b = v3(t0.x + (t0.x - a.x) * 0.8, a.y + rand(10, 40), t0.z + (t0.z - a.z) * 0.8);
      jetPass([a.x, a.y, a.z], [b.x, b.y, b.z], { speed: rand(220, 260), bombs: T.slice(0, 2).map((p) => [p.x, p.z]), noPlayer: true, noAlly: true, dmg: 220, pool: true, maxVoice: 2 }); } },
  /* flak over the enemy side: tracer streams climbing, airbursts hanging */
  flak(h) { const F = skyFrame(h); for (let g = 0; g < randi(1, 3); g++) { let p = F.at(rand(450, 900), rand(-400, 400), 0); p.y = G.groundAt(p.x, p.z) + 2; let aim = p.clone().add(v3(rand(-200, 200), rand(300, 600), rand(-200, 200)));
      if (h.o.see) for (let i = 0; i < 8; i++) { const D = rand(350, 800), q = F.at(D, rand(-0.5, 0.5) * D, 0); q.y = G.groundAt(q.x, q.z) + 2; const w = q.clone().add(v3(rand(-120, 120), rand(220, 420), rand(-120, 120))); p = q; aim = w; if (skySees(F, skyEye(), w, SKYFOG.puffK)) break; } /* bursts where the sky shows */
      for (let i = 0; i < randi(10, 18); i++) setGameTimeout(() => { if (G.mode !== 'play') return; const to = aim.clone().add(v3(rand(-40, 40), rand(-40, 40), rand(-40, 40))); tracer(p, to, [1, 0.55, 0.3], 520);
        if (Math.random() < 0.35) setGameTimeout(() => { flashLight(to, 0xffb070, 18, 120, 0.08); particle({ add: true, x: to.x, y: to.y, z: to.z, life: 0.15, size: 6, color: [1, 0.7, 0.4] }); skyPuff(to, { life: rand(25, 50), s0: 3, s1: 13, c: FLAK_C, a: 0.55 }); }, to.distanceTo(p) / 520); }, i * rand(0.08, 0.14) + g * 0.4);
      if (p.distanceTo(P.pos) < 1100) setGameTimeout(() => SFX.boomFar(p), 0.3); } },
  /* a jet low over the rooftops: the roar arrives late with distance, a shove of air as it goes */
  low(h, S) { const F = skyFrame(h); let best = null;
    if (h.o.see) { const near = Math.random() < 0.5; /* half of them 250-500 m off, where a pass stays in sight; the rest right over the roofs */
      for (let i = 0; i < 10; i++) { const D = near ? rand(250, 500) : rand(80, 220), q = skyCross(F, D, rand(-0.35, 0.35) * D, 0, 2200, 0.6), mid = q.a.clone().lerp(q.b, 0.5);
        const top = Math.max(skyLineTop(q.a, q.b), G.groundAt(mid.x, mid.z)) + rand(14, 22); q.a.y = q.b.y = top; q.sp = rand(240, 270); if (!skyOff(q.a)) continue;
        q.r = skyRun(F, q.a, q.b, q.sp, 0.25); if (!best || q.r.run > best.r.run + 0.3 || (Math.abs(q.r.run - best.r.run) <= 0.3 && top < best.a.y)) best = q; }
      if (best) { skyShout(h, S, 'low', (best.r.run > 0 ? best.r.t1 : 2) - 1.2); const { a, b } = best; setGameTimeout(() => { if (G.mode !== 'play') return; const y = Math.max(a.y, hgTopLine(a, b, 18) + 14); a.y = b.y = y; /* the exact roofline for the one flown, a frame after the choosing */ jetPass([a.x, a.y, a.z], [b.x, b.y, b.z], { speed: best.sp, noPlayer: true, dmg: 0, pool: true, sonic: true, contrail: false }); }, 1 / 30); return; } }
    for (let i = 0; i < 6; i++) { const side = rand(70, 200) * pick([-1, 1]), ang = rand(-0.5, 0.5), dir = v3(F.s.x * Math.cos(ang) + F.f.x * Math.sin(ang), 0, F.s.z * Math.cos(ang) + F.f.z * Math.sin(ang)).normalize(), mid = F.at(rand(60, 220), side * 0.4, 0);
      const a = mid.clone().addScaledVector(dir, -1100), b = mid.clone().addScaledVector(dir, 1100), top = Math.max(hgTopLine(a, b, 18), G.groundAt(mid.x, mid.z)) + rand(14, 22);
      if (!best || top < best.top) best = { a, b, top }; }
    const { a, b, top } = best; a.y = top; b.y = top; jetPass([a.x, a.y, a.z], [b.x, b.y, b.z], { speed: rand(240, 280), noPlayer: true, dmg: 0, pool: true, sonic: true, contrail: false }); },
  /* a column of smoke standing up into the sky from something burning out beyond the blocks, where it shows over them (o.see) */
  column(h) { const F = skyFrame(h), e = skyEye(); let p = null;
    for (let i = 0; i < 10 && !p; i++) { const D = rand(380, 900), q = F.at(D, rand(-0.5, 0.5) * D, 0); q.y = G.groundAt(q.x, q.z); if (q.y < -1) continue; if (skySees(F, e, _skA.set(q.x, Math.max(q.y, skyTop(q.x, q.z, 6)) + 70, q.z), SKYFOG.puffK)) p = q; }
    if (!p) return; const dur = rand(60, 90); (h.cols ||= []).push(G.time + dur + 40); skyColumn(p, dur, 1.3); },
};
/* the dogfight with o.see: across the sky ahead, half of them 250-500 m off; the missile goes when the one it is after is in the middle of
   the stretch in sight; theirs puts out flares; one of the squad calls it as it comes */
function skyDogfightSee(h, S) {
  const F = skyFrame(h), near = Math.random() < 0.5, sp = rand(180, 210);
  const c = skyBest(F, () => { const D = near ? rand(250, 500) : rand(600, 950), q = skyCross(F, D, rand(-0.45, 0.45) * D, near ? rand(100, 180) : rand(150, 250), 2400); q.sp = sp; return q; }, 7); if (!c) return;
  const { a, b } = c, dir = v3().subVectors(b, a).normalize(), r = c.r;
  const rev = Math.random() < SKYREV, run = skyJet(a, b, sp, rev ? undefined : 0x6a6458), oa = a.clone().addScaledVector(dir, -rand(330, 420)).add(v3(rand(-25, 25), rand(10, 25), rand(-25, 25))); let hunt = null;
  setGameTimeout(() => { if (G.mode === 'play') hunt = skyJet(oa.addScaledVector(dir, sp * 1.06 / 30), b.clone().add(v3(0, 30, 0)), sp * 1.06, rev ? 0x6a6458 : undefined); }, 1 / 30); /* the hunter a frame later, where she would be by then: the two lines' lifts not in one frame */
  const tk = r.run > 2.2 ? clamp((r.t1 + r.t2) / 2 + 0.5, r.t1 + 1.5, r.t2 - 0.3) : rand(3.5, 5);
  skyShout(h, S, rev ? 'tail' : Math.random() < 0.6 ? 'foe' : 'ours', (r.run > 0 ? r.t1 : tk - 2) - 1.0);
  setGameTimeout(() => skyTail(run, hunt, rev), Math.max(0.8, tk - 1.7));
}
/* the hunter's missile. Theirs in front: it gets there. Ours in front (rev): she drops flares, and two times in three it goes for them and bursts behind her */
const SKYREV = 0.4;
function skyTail(run, hunt, rev) {
  if (!run.alive || !hunt || !hunt.alive || G.mode !== 'play') return; if (G.testMode) console.log('PROBE TAIL ' + (rev ? 'theirs behind ours' : 'ours behind theirs')); const from = hunt.root.position.clone(), away = rev && Math.random() < 0.67; SFX.shot('rocket', from);
  skyMissile(from, () => run.root.position, (p) => { if (!away) { if (run.alive) run.kill(); return; } flashLight(p, 0xffb070, 60, 160, 0.15); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.3, size: 14, size1: 22, color: [1, 0.7, 0.35] }); for (let i = 0; i < 4; i++) skyPuff(p.clone().add(v3(rand(-4, 4), rand(-4, 4), rand(-4, 4))), { life: rand(20, 35), s0: 3, s1: 12, c: FLAK_C, a: 0.55 }); if (p.distanceTo(camera.position) < 2500) setGameTimeout(() => SFX.boomFar(p), p.distanceTo(camera.position) / 340); }, { flares: rev || SKYFOG.on ? run : null, away });
}
/* a jet flown by the sky war itself (the dogfight): kill() blows it apart in the air */
function skyJet(a, b, sp, color) {
  const pool = airPool('skyjet' + (color ?? '')), j = pool.pop() || makeJetMesh(color), r = j.root, L = a.distanceTo(b), dir = v3().subVectors(b, a).normalize(); flyLineLift(a, b, 12, 8);
  r.position.copy(a); r.lookAt(b); r.rotateY(Math.PI); G.world.add(r); skyDress(r, 'jet'); let t = 0, voice = null, lp = a.clone(); const J = { root: r, alive: true, t: () => t };
  J.kill = () => { if (!J.alive) return; J.alive = false; const p = r.position.clone(), vel = dir.clone().multiplyScalar(sp);
    const B = SKYFOG.on ? 2 : 1; /* o.see: a burst that reads at 500 m */ flashLight(p, 0xffa050, 140 * B, 260 * B, 0.4 * B); for (let i = 0; i < 14 * B; i++) particle({ add: true, x: p.x + rand(-4, 4) * B, y: p.y + rand(-4, 4) * B, z: p.z + rand(-4, 4) * B, vx: rand(-20, 20) * B, vy: rand(-10, 15) * B, vz: rand(-20, 20) * B, life: rand(0.5, 1.1) * (B > 1 ? 1.5 : 1), size: rand(8, 16) * B, color: [1, 0.6, 0.25] });
    if (B > 1) { particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.35, size: 60, size1: 90, color: [1, 0.92, 0.75] }); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 1.2, size: 40, size1: 70, alpha: 0.7, color: [1, 0.5, 0.18] }); }
    for (let i = 0; i < 10; i++) skyPuff(p.clone().add(v3(rand(-6, 6), rand(-6, 6), rand(-6, 6))), { v: vel.clone().multiplyScalar(0.03), life: rand(40, 80), s0: 6, s1: 30, c: SMOKE_C, a: 0.6 });
    skyDebris(p, vel, 9, { size: 1.6, big: true, fire: 0.85 }); if (p.distanceTo(camera.position) < 2500) setGameTimeout(() => SFX.boomFar(p), p.distanceTo(camera.position) / 340);
    G.world.remove(r); if (voice) { voice.stop(); JETV.n--; voice = null; } };
  G.updaters.push((dt) => { if (!J.alive) return true; t += dt; const k = Math.min(1, (t * sp) / L); r.position.lerpVectors(a, b, k);
    if (r.position.distanceTo(lp) > (SKYFOG.on ? 4 : 9)) { ribbon(J, r.position, SKYFOG.on ? { life: 24, s0: 3.4, s1: 13, c: CON_W, a: 0.55 } : { life: 20, s0: 3.4, s1: 12, c: CON_C, a: 0.26 }); lp.copy(r.position); }
    if (!voice && JETV.n < 2 && r.position.distanceTo(P.pos) < 1300) { voice = jetVoice(); if (voice) JETV.n++; } if (voice) voice.update(r.position, dt);
    if (k >= 1 || G.mode !== 'play') { J.alive = false; G.world.remove(r); if (voice) { voice.stop(); JETV.n--; } if (G.mode === 'play') pool.push(j); return true; } });
  return J;
}
/* a missile from 'from' homing on tgt(): a bright motor, a trail that stays; onHit when it gets there */
function skyMissile(from, tgt, onHit, o = {}) {
  const p = from.clone(), d = v3().subVectors(tgt(), p).normalize(), lp = p.clone(); let sp = 120, t = 0, fl = false, lure = null; /* o.away: the flares draw it off */
  G.updaters.push((dt) => { t += dt; if (G.mode !== 'play') return true; if (lure) lure.y -= 14 * dt; const q = lure || tgt(); _skA.subVectors(q, p).normalize(); if (t > 0.5 && d.dot(_skA) < 0.3) { if (p.distanceTo(q) < 60) onHit(p.clone()); return true; } /* gone past: it does not loop back (2026-12-18 user) */ d.lerp(_skA, Math.min(1, dt * 3)).normalize(); sp = Math.min(520, sp + dt * 400); p.addScaledVector(d, sp * dt);
    particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.12, size: SKYFOG.on ? 5 : 3, color: [1, 0.8, 0.5] });
    if (o.flares && !fl && p.distanceTo(q) < 170 && o.flares.alive) { fl = true; const J = o.flares; if (o.away) lure = q.clone().add(v3(rand(-12, 12), -10, rand(-12, 12))); for (let i = 0; i < 12; i++) setGameTimeout(() => { if (!J.alive) return; const f = J.root.position; particle({ add: true, x: f.x, y: f.y - 1, z: f.z, vx: rand(-18, 18), vy: rand(-10, 2), vz: rand(-18, 18), life: rand(1.4, 2.4), size: 2.4, size1: 1.0, color: [1, 0.9, 0.6], grav: 5 }); }, i * 0.05); } /* theirs puts out flares, too late */
    if (p.distanceTo(lp) > 4) { skyTrail(lp, p, SKYFOG.on ? { step: 3, life: rand(22, 36), s0: 3, s1: 10, c: CON_W, a: 0.5 } : { step: 3.5, life: rand(18, 32), s0: 3.5, s1: 10, c: TRAIL_C, a: 0.24 }); lp.copy(p); } /* puffs closer than they are wide: one smooth line, not beads */
    if (p.distanceTo(q) < 14 || t > 9) { if (t <= 9) onHit(p.clone()); return true; } });
}


/* ========== the sky one can see (2026-12-20 user, 세종대로 first: o.see) ==========
   The war above was fought 600-1,000 m off, past half the fog, on lines chosen only to start and end off the screen - behind the
   blocks either side of the avenue as often as not, for a second or two each. With o.see:
   - every line is chosen for the sky the private can see looking ahead: candidate lines are walked in time and each moment tested -
     inside the view ahead, the line from his eye to it clear of every building and the ground (the height map, SKY) and the fog it
     takes under half; the line with the longest such stretch is flown (three seconds or more where one can be found)
   - half the dogfights and low passes are close in (250-500 m); the rest stay out there as the background
   - aircraft, the sky's sparks and flares and the puffs take the fog less than half as much as the ground (SKYFOG), and at dusk
     (o.dusk) a jet shows her afterburners and blinking navigation lights, a helicopter its beacon
   - trails and contrails are whiter and denser, a kill bursts bigger
   - something is always up there: small things (far flights, flak, a smoke column hanging) every o.small s, the big ones (dogfight,
     low pass, strike) every o.big s, and now and then one of the squad calls it just before it shows (never over a line of speech
     or a radio call, never the same words twice) */
const SKYFOG = { on: false, tok: -1, air: 1, puffK: 0.55, puffB: 0.3, dusk: false, mats: new Map(), tex: null };
function skySeeOn(on, o = {}) { SKYFOG.on = on; SKYFOG.tok = G.token; SKYFOG.air = on ? 0.45 : 1; SKYFOG.puffK = on ? 0.42 : 0.55; SKYFOG.puffB = on ? 0.08 : 0.3; SKYFOG.dusk = on && !!o.dusk; }
/* the aircraft of the sky one can see made and dressed now (their materials and lights compiled in the next warm-up, not the first
   time one flies into view): a jet of ours and of theirs, a gunship, kept in the pools the passes take from */
function skySeeWarm(h) { const made = [];
  /* and the height map over the sky ahead (1.4 km out, 1.2 km either side, 400 m back) built a tile a frame now, not by the first line
     tested through it (1.2 km either side: the low passes' lines reach that far) (a new tile is several ms) */
  { const F = skyFrame(h), TS = SKY.S * SKY.T, ks = new Map(); for (let D = -400; D <= 1400; D += TS / 2) for (let L = -1200; L <= 1200; L += TS / 2) { const q = F.at(D, L, 0), ti = Math.floor(q.x / TS), tj = Math.floor(q.z / TS); ks.set(ti * 100003 + tj, [ti, tj]); }
    const list = [...ks.values()]; G.updaters.push(() => { if (!list.length || G.mode !== 'play') return true; const [ti, tj] = list.shift(); skyTile(ti, tj); }); }
  for (const [pool, mk, kind] of [['skyjet', () => makeJetMesh(), 'jet'], ['skyjet' + 0x6a6458, () => makeJetMesh(0x6a6458), 'jet'], ['jet', () => makeJetMesh(), 'jet'], usCobra() ? ['cobraus', () => makeSuperCobra(), 'heli'] : ['cobra', () => makeApache(), 'heli']]) {
    if (airPool(pool).length) continue; /* made behind the loading screen (airStock) */ const m = mk(); m.root.position.set(P.pos.x, P.pos.y + 5000, P.pos.z); m.root.userData.noGuard = true; G.world.add(m.root); /* far above everything (past the far plane): only compiled */ skyDress(m.root, kind); made.push([pool, m]); }
  setGameTimeout(() => { warmShaders(); setGameTimeout(() => { for (const [pool, m] of made) { G.world.remove(m.root); m.root.userData.noGuard = false; if (G.mode === 'play') airPool(pool).push(m); } }, 1.5); }, 0.1); }
function skyFogLive() { if (SKYFOG.on && SKYFOG.tok !== G.token) skySeeOn(false); return SKYFOG.on; }
/* an aircraft's material that takes SKYFOG.air of the fog (a clone, keyed by the original) */
function skyFogMat(m) {
  if (!m || !m.isMaterial || m.fog === false || m.isShaderMaterial) return m; if (m.userData.skyFogOf) return m; let c = SKYFOG.mats.get(m.uuid); if (c) return c;
  c = m.clone(); if (m === MATS.solPlain) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; } /* its gloss per vertex goes with it */ c.userData.skyFogOf = m; const k = SKYFOG.air.toFixed(3);
  shaderPatch(c, (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float skyFd = fogDensity * ${k}; float fogFactor = 1.0 - exp(- skyFd * skyFd * vFogDepth * vFogDepth);
  #else
    float fogFactor = smoothstep(fogNear, fogFar * 2.2, vFogDepth);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`); }, 'skyFog'); SKYFOG.mats.set(m.uuid, c); return c;
}
/* dress an aircraft for the sky one can see (or undress it back to the ground's fog): kind 'jet' | 'heli' | 'big' (a transport) */
function skyDress(root, kind = 'jet') {
  if (!root) return; const on = skyFogLive();
  if (on !== !!root.userData.skyFogOn) { root.traverse((o) => { if (!o.isMesh || o.userData.skyLight) return;
      if (on) o.material = Array.isArray(o.material) ? o.material.map(skyFogMat) : skyFogMat(o.material);
      else if (!Array.isArray(o.material) && o.material && o.material.userData.skyFogOf) o.material = o.material.userData.skyFogOf; });
    root.userData.skyFogOn = on; }
  skyLights(root, kind, on && SKYFOG.dusk);
}
/* afterburners and navigation lights: sprites that never shrink under a few pixels, red to port, green to starboard, a white strobe,
   a red beacon; the burners flicker */
function skyLights(root, kind, on) {
  let L = root.userData.skyL;
  if (!L && on) { if (!SKYFOG.tex) SKYFOG.tex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,.7)'); gr.addColorStop(0.5, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    const sp = (c, x, y, z, base, px, blink) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SKYFOG.tex, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      s.position.set(x, y, z); s.userData.skyLight = true; s.userData.base = base; s.userData.px = px; s.userData.blink = blink; s.renderOrder = 6; root.add(s); (G.noAO ||= []).push(s); return s; };
    let pts; const J = root.userData.jet; if (kind === 'jet' && J) pts = [[0xff3020, -J.tip[0], J.tip[1], J.tip[2], 0.9, 3], [0x30ff60, J.tip[0], J.tip[1], J.tip[2], 0.9, 3], [0xffffff, ...J.fin, 1.3, 5, 'strobe'], [0xff2a18, 0, J.belly - 0.05, 0.5, 0.8, 3, 'beacon'],
      ...J.burn.flatMap(([x, y, z]) => [[0xffb060, x, y, z + 0.5, 2.6, 6, 'burn'], [0xfff0d0, x, y, z + 0.1, 1.2, 3, 'burn']])]; /* where each type has them (03-jet.js) */
    else { const q = root.position.clone(), r = root.quaternion.clone(); root.position.set(0, 0, 0); root.quaternion.identity(); root.updateMatrixWorld(true); const B = new THREE.Box3().setFromObject(root); root.position.copy(q); root.quaternion.copy(r); root.updateMatrixWorld(true);
      const w = (B.max.x - B.min.x) * (kind === 'big' ? 0.5 : 0.32), cz = (B.min.z + B.max.z) / 2, cy = (B.min.y + B.max.y) / 2;
      pts = [[0xff3020, -w, cy, cz, 0.8, 3], [0x30ff60, w, cy, cz, 0.8, 3], [0xffffff, 0, cy, B.max.z, 1.1, 4, 'strobe'], [0xff2a18, 0, B.max.y, cz, 0.9, 4, 'beacon']]; }
    L = root.userData.skyL = pts.map(([c, x, y, z, b, px, k]) => sp(c, x, y, z, b, px, k)); }
  if (!L) return; for (const s of L) s.visible = on; if (!on || root.userData.skyLT) return;
  root.userData.skyLT = true; const ph = rand(0, 3);
  G.updaters.push(() => { if (!root.parent || !root.userData.skyL[0].visible || G.mode !== 'play') { root.userData.skyLT = false; return true; }
    const d = root.getWorldPosition(_skB).distanceTo(camera.position), ppm = innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, d), t = G.time + ph;
    for (const s of root.userData.skyL) { const u = s.userData; let k = 1;
      if (u.blink === 'strobe') k = (t % 1.1) < 0.07 ? 1.6 : 0; else if (u.blink === 'beacon') k = 0.35 + 0.65 * Math.max(0, Math.sin(t * 5.6)); else if (u.blink === 'burn') k = 0.85 + 0.25 * Math.sin(t * 47 + s.id) * Math.sin(t * 31);
      s.scale.setScalar(Math.max(u.base, u.px / ppm) * k); s.material.opacity = k > 0 ? 1 : 0; } });
}

/* ---- what the private can see of the sky, looking ahead ---- */
const SKYV = { e: new THREE.Vector3(), p: new THREE.Vector3() };
function skyEye() { return SKYV.e.set(P.pos.x, P.pos.y + 1.62, P.pos.z); }
/* nothing (building or ground) between the eye and p: the height map walked every 11 m (the blocks are wider than that) */
function skyClear(e, p) { const dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, L = Math.hypot(dx, dz), n = Math.ceil(L / 11);
  for (let i = 1; i < n; i++) { const k = i / n, y = e.y + dy * k; if (y > 330) return true; if (skyTop(e.x + dx * k, e.z + dz * k) > y) return false; } return true; }
/* the highest thing under a line, off the height map (cheap and rough, for choosing; every 16 m, 6 m either side) */
function skyLineTop(a, b) { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 16)); let m = -1e9; for (let i = 0; i <= n; i++) { const k = i / n; m = Math.max(m, skyTop(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k, 6)); } return m; }
/* inside the view looking level ahead (F.f), a little inside its edges */
function skyAhead(F, e, p) { const dx = p.x - e.x, dz = p.z - e.z, fa = dx * F.f.x + dz * F.f.z; if (fa <= 1) return false; const sa = dx * F.s.x + dz * F.s.z, hv = (camera.fov * Math.PI) / 360;
  const yaw = Math.atan2(sa, fa), el = Math.atan2(p.y - e.y, Math.hypot(dx, dz)); return Math.abs(yaw) < Math.atan(Math.tan(hv) * camera.aspect) * 0.9 && el > 0.02 && el < hv * 0.9; }
/* the fog this thing takes (k = its share of the scene's) under half */
function skyThin(d, k) { const x = d * ((scene.fog && scene.fog.density) || 0) * k; return x < 0.8326; }
function skySees(F, e, p, k = SKYFOG.air) { return skyAhead(F, e, p) && skyThin(p.distanceTo(e), k) && skyClear(e, p); }
/* a straight line a -> b at sp m/s walked every dt s: the longest stretch in sight { run, t1, t2 } (seconds from the start) */
function skyRun(F, a, b, sp, dt = 0.4) { const e = skyEye(), L = a.distanceTo(b), T = L / sp; let best = { run: 0, t1: -1, t2: -1 }, s0 = -1;
  for (let t = 0; t <= T + 1e-6; t += dt) { const v = skySees(F, e, SKYV.p.lerpVectors(a, b, t / T));
    if (v && s0 < 0) s0 = t; if ((!v || t + dt > T) && s0 >= 0) { const t2 = v ? t : t - dt; if (t2 - s0 > best.run) best = { run: t2 - s0, t1: s0, t2 }; s0 = -1; } }
  return best; }
/* the best of n candidate lines from gen() => { a, b, sp, ... } (a has to be off the screen), with its stretch in sight */
function skyBest(F, gen, n) { let best = null; for (let i = 0; i < n; i++) { const c = gen(); if (!c || !skyOff(c.a)) continue; c.r = skyRun(F, c.a, c.b, c.sp); if (!best || c.r.run > best.r.run) best = c; if (best.r.run >= (c.want ?? 4.5)) break; } return best; }
/* a line crossing the view: through the point D ahead and lat to the side at height y, heading across within +-maxA of square on */
function skyCross(F, D, lat, y, L, maxA = 0.9) { const m = F.at(D, lat, y), ang = rand(-maxA, maxA), s = Math.random() < 0.5 ? 1 : -1, dir = v3(F.s.x * Math.cos(ang) + F.f.x * Math.sin(ang), 0, F.s.z * Math.cos(ang) + F.f.z * Math.sin(ang)).multiplyScalar(s).normalize();
  return { a: m.clone().addScaledVector(dir, -L / 2), b: m.clone().addScaledVector(dir, L / 2).add(v3(0, rand(-15, 25), 0)), dir }; }

/* one of the squad calls what is coming, just before it shows: now and then, never over speech or a radio call, never the same words twice */
const SKYSHOUT = {
  foe: [['적기다! 위!', '적기라우! 위에!'], ['하늘! 적 전투기!', '하늘에 적기입네다!'], ['머리 위, 적 전투기다!', '머리 위에 적 전투기!']],
  ours: [['아군 전투기! 붙었다!', '우리 전투기입네다! 붙었시오!'], ['우리 전투기다, 쫓아간다!', '아군기가 쫓습네다!']],
  tail: [['적기가 뒤를 잡았다!', '적기가 뒤를 잡았습네다!'], ['아군기, 꼬리 물렸다!', '우리 전투기, 꼬리 물렸습네다!']],
  low: [['전투기 저공! 머리 숙여!', '저공이야요! 머리 숙이라우!'], ['낮게 온다, 엎드려!', '낮게 옵네다, 엎드리라우!'], ['저공 통과다!', '저공 통과입네다!']],
  strike: [['아군 코브라 들어온다!', '우리 코브라 들어옵네다!'], ['공격 헬기, 우리 편이다!', '공격 헬기, 우리 편이야요!']] };
function skyShout(h, S, kind, at) {
  if (!SKYSHOUT[kind] || Math.random() > (h.o.shoutP ?? 0.6)) return; const said = (h.said ||= new Set()), left = SKYSHOUT[kind].filter((l) => !said.has(l[0])); if (!left.length) return; const line = pick(left);
  setGameTimeout(() => { if (G.mode !== 'play' || G.cut || G.time - (G.lastSubT ?? -99) < 3 || performance.now() < (G.storyUntil || 0)) return;
    const men = Object.values((S && S.sq) || {}).filter((a) => a && a.alive && a.name && a.pos.distanceTo(P.pos) < 30); if (!men.length) return; const a = pick(men);
    if (bark(a.name, a.name === '리선우 병장' ? line[1] : line[0], 1.5)) said.add(line[0]); }, Math.max(0, at)); }

/* the scheduler with o.see: big things every o.big s, small ones every o.small s between them */
const SKYBIG = ['dogfight', 'low', 'strike'], SKYSMALL = ['jets', 'flak', 'column', 'heli'];
function skySeeTick(h, S, W) {
  if (G.cut) return; h.nb = (h.nb ?? h.o.first ?? 5) - 0.5; h.ns = (h.ns ?? 2) - 0.5;
  const fire = (list, bigOne) => { const ks = list.filter((k) => (W[k] ?? 0) > 0 && skyCan(h, k)); if (!ks.length) return false; let k, tries = 0;
    do { let r = Math.random() * ks.reduce((s, q) => s + W[q], 0); k = ks.find((q) => (r -= W[q]) < 0) || ks[0]; } while (h.last.includes(k) && ++tries < 6);
    h.last.push(k); if (h.last.length > 2) h.last.shift(); h.t[k] = G.time; if (G.testMode) console.log('PROBE SKY ' + h.id + ' ' + k + ' t ' + G.time.toFixed(0) + (bigOne ? ' big' : ''));
    SKYEV[k](h, S); return true; };
  if (h.nb <= 0) { const [a, b] = h.o.big || [15, 25]; h.nb = rand(a, b) / Math.max(0.2, h.I); fire(SKYBIG, true); h.ns = Math.max(h.ns, 2); }
  else if (h.ns <= 0) { const [a, b] = h.o.small || [3, 6]; h.ns = rand(a, b) / Math.max(0.2, h.I); fire(SKYSMALL, false); }
}
