/* ================= a gunship at work close by =================
   One helicopter flown by script near us: it flies the way they all fly (heliGo, m7HeliPose), looks at what it hunts with a searchlight,
   rakes a line with its gun and empties its pods into a wall. gsNew(S, at, yaw, { mesh, lamp, voice }) gives the ship:
     W.to(points, { sp, acc })  the way it goes next (it stays over the last one)      W.face = () => point (null: where it is going)
     W.gun(line, dur, hit)      line(k) the point struck at k 0..1                      W.salvo(points, { gap, fn }) rockets, pods in turn
     W.lamp(point | null)       W.off()  it is taken away                               W.p its place, W.H the airframe */
/* a rocket coming: the shove of the motor, a tearing roar that swells as it nears and falls away behind. d: seconds it is in the air */
function gsRoar(from, to, d, k = 1) {
  if (!AU.ctx) return; const a = spatial(from, 45), b = spatial(to, 40), e = P.eyePos, L = v3().subVectors(to, from), u = clamp(v3().subVectors(e, from).dot(L) / Math.max(1, L.lengthSq()), 0.15, 1), near = from.clone().addScaledVector(L, u).distanceTo(e), g = k * clamp(1.5 - near / 120, 0.12, 1.3), tn = Math.max(0.08, d * u);
  noiseBurst({ dur: 0.35, f: 420, f2: 90, gain: 1.1 * k * Math.max(0.12, a.g), pan: a.pan, wet: 0.4, brown: true });
  swell({ dur: tn, noise: true, q: 0.8, f: 520, f2: 2300, g0: 0.03 * g, g1: 0.85 * g, pan: (a.pan + b.pan) / 2, wet: 0.25 }); noiseBurst({ t: tn, dur: 0.4, f: 1900, f2: 260, type: 'bandpass', q: 0.7, gain: 0.8 * g, pan: b.pan, wet: 0.4 });
  swell({ dur: tn, f: 95, f2: 175, type: 'sawtooth', g0: 0.02 * g, g1: 0.3 * g, wet: 0.2 }); tone({ t: tn, dur: 0.5, f: 170, f2: 48, type: 'sawtooth', gain: 0.32 * g, wet: 0.3 });
}
const _gsA = v3(), _gsB = v3();
function gsConeMat() { return MATS.gsCone || (MATS.gsCone = new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.075, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); }
const gsConeGeo = () => vg('gscone', () => { const g = new THREE.CylinderGeometry(0.16, 1, 1, 26, 1, true); g.translate(0, -0.5, 0); g.rotateX(Math.PI / 2); return g; }); /* from the origin along -z */
function gsNew(S, at, yaw, o = {}) {
  const m = o.mesh ? o.mesh() : airPool('hind').pop() || makeHindMesh(); m.root.visible = true; m.root.userData.noGuard = false; m.root.position.copy(at); const H = m7HeliObj(m, { yaw }); H.cp = at.clone(); const vl = o.vel ? o.vel.clone() : v3(), tok = G.token;
  const W = { H, m, p: H.cp, way: [], face: null, sp: 30, acc: 7, on: true, tgt: null, aim: 0, gunT: 0 }; let L = null, cone = null, eye = null, pool = null;
  if (o.lamp !== false) { cone = new THREE.Mesh(gsConeGeo(), gsConeMat()); cone.visible = false; cone.renderOrder = 4; cone.userData.noGuard = true; G.world.add(cone); (G.noAO = G.noAO || []).push(cone); eye = glow(0, -50, 0, 0xdce8ff, 3); pool = new THREE.Object3D(); G.world.add(pool); L = hostLamp(pool, 0xd6e4ff, 0, 15, 1.1, 0, 0, 0); }
  W.to = (pts, q = {}) => { W.way = pts.map((p) => (p.isVector3 ? p : v3(...p))); W.sp = q.sp || W.sp; W.acc = q.acc || W.acc; };
  W.lamp = (p) => { W.tgt = p ? (typeof p === 'function' ? p : () => p) : null; };
  W.off = () => { W.on = false; };
  const lp = at.clone(); let lk = 0;
  G.updaters.push((dt) => {
    if (W.falling && G.token === tok) { H.alive = false; W.on = false; if (cone) { G.world.remove(cone, eye, pool); L.userData.I = 0; } return true; } /* shot down: her airframe is somebody else's now (gsDown) */
    if (G.token !== tok || !W.on || G.mode !== 'play') { H.alive = false; G.world.remove(m.root); if (cone) { G.world.remove(cone, eye, pool); L.userData.I = 0; } return true; } if (dt <= 0) return;
    const q = W.way[0]; if (q) { if (W.way.length > 1 && H.cp.distanceTo(q) < Math.max(9, vl.length() * 0.55)) W.way.shift(); heliGo(H.cp, vl, W.way[0], W.way.length > 1 ? W.sp : Math.min(W.sp, 6 + H.cp.distanceTo(W.way[0]) * 0.8), dt, W.acc); }
    const f = W.face ? W.face() : null, fl = Math.hypot(vl.x, vl.z), want = f ? Math.atan2(-(f.x - H.cp.x), -(f.z - H.cp.z)) : fl > 4 ? Math.atan2(-vl.x, -vl.z) : H.yaw; H.yawRate = damp(H.yawRate, clamp(angDiff(H.yaw, want) * 1.7, -1.25, 1.25), 3, dt); H.yaw += H.yawRate * dt;
    W.aim = damp(W.aim, f ? clamp(Math.atan2(f.y - H.cp.y, Math.max(6, Math.hypot(f.x - H.cp.x, f.z - H.cp.z))) * 0.7, -0.3, 0.12) : 0, 2.2, dt); H.pitchBias = W.aim; H.sp = fl; m7HeliPose(H, H.cp.clone(), dt);
    if (cone) { const t = W.tgt && W.tgt(); lk = damp(lk, t ? 1 : 0, 5, dt); if (t) lp.lerp(t, 1 - Math.exp(-dt * 3.4)); m.root.updateMatrixWorld(true); m.root.localToWorld(_gsA.set(0, -1.35, -4.6)); const d = _gsA.distanceTo(lp), on = lk > 0.03; cone.visible = eye.visible = on; if (on) { cone.position.copy(_gsA); cone.lookAt(_gsB.copy(_gsA).multiplyScalar(2).sub(lp)); cone.rotateY(Math.PI); cone.scale.set(d * 0.075, d * 0.075, d); eye.position.copy(_gsA); _gsB.subVectors(P.eyePos, _gsA).normalize(); const face = clamp(_gsB.dot(v3().subVectors(lp, _gsA).normalize()), 0, 1); eye.scale.setScalar(lk * (1.6 + 13 * Math.pow(face, 24)) * (0.95 + 0.05 * Math.sin(G.time * 47))); } pool.position.copy(lp).addScaledVector(v3().subVectors(_gsA, lp).normalize(), 2.6); L.userData.I = 8 * lk; } });
  /* the gun under the chin: twenty rounds a second, each its own streak and its own strike */
  W.gun = (line, dur, hit) => { let t = 0, acc = 0; G.updaters.push((dt) => { if (!W.on || G.token !== tok || G.mode !== 'play') return true; t += dt; acc += dt * 20; let n = 0; while (acc >= 1 && n++ < 3) { acc--; const k = Math.min(1, t / dur), p = line(k); if (!p) continue; m.root.localToWorld(_gsA.set(rand(-0.05, 0.05), -1.35, -6.9)); const a = _gsA.clone(); tracer(a, p, [1, 0.55, 0.25], 520); particle({ add: true, x: a.x, y: a.y, z: a.z, life: 0.05, size: 1.5, color: [1, 0.75, 0.4] }); const s = spatial(a, 60); noiseBurst({ dur: 0.09, f: 1300, f2: 240, gain: 0.85 * Math.max(0.1, s.g), pan: s.pan, wet: 0.35 }); tone({ dur: 0.07, f: 120, f2: 55, gain: 0.5 * Math.max(0.1, s.g), pan: s.pan, wet: 0.1 }); if (hit) hit(p, k); else gsHit(p); } if (t > 0.05 && Math.random() < dt * 9) flashLight(_gsA, 0xffb060, 26, 26, 0.06); return t >= dur; }); return S.wait(dur); };
  let side = 1; W.salvo = (pts, q = {}) => { pts.forEach((p, i) => S.later(i * (q.gap ?? 0.14), () => { if (!W.on || G.token !== tok) return; side = -side; m.root.localToWorld(_gsA.set(side * (m.pods || 1.97), -0.55, -1.8)); gsRkt(_gsA.clone(), p.isVector3 ? p : v3(...p), { sp: q.sp, fn: (at) => q.fn && q.fn(at, i) }); })); return S.wait((pts.length - 1) * (q.gap ?? 0.14) + 0.4); };
  return W;
}
/* hit in the tail: she spins, burning, and falls about where to (x, z) says; what is left lies there and burns. Resolves as she strikes */
function gsDown(W, to) {
  const m = W.m, r = m.root, f = W.H.fl ? W.H.fl.v : v3(), D = { mode: 'tail', off: v3(0, 0.7, 6.4), vel: v3() }, h = Math.max(4, r.position.y - G.groundAt(to.x, to.z)), T = (2.6 + Math.sqrt(2.6 * 2.6 + 13 * h)) / 6.5; D.vel.set(lerp(f.x, (to.x - r.position.x) / T, 0.8), 2.6, lerp(f.z, (to.z - r.position.z) / T, 0.8));
  W.falling = true; r.userData.noGuard = true; r.userData.low = false; const snd = makeLoop('rotor');
  return new Promise((res) => G.updaters.push((dt) => { if (dt <= 0) return; if (!airDown(m, D, dt, snd, (q) => { if (m.rotor) m.rotor.rotation.y += q * 28; if (m.tail) m.tail.rotation.x += q * 6; })) return; if (G.mode !== 'play') { res(); return true; }
    const c = MATS.burntSkin || mat('burntSkin', { color: 0x1d1b19, rough: 1 }); r.traverse((o) => { if (!o.isMesh) return; if (o.material.transparent) o.visible = false; else o.material = c; }); r.position.y = G.groundAt(r.position.x, r.position.z) + 1.1; r.rotation.set(0.1, r.rotation.y, 0.42); G.world.add(r); res(); return true; }));
}
/* decoys: a string of burning lights let go under her, each falling on its own smoke */
function gsFlares(W, n = 12) { for (let i = 0; i < n; i++) S0later(i * 0.09, () => { if (!W.on) return; const p = W.p.clone(), v = v3((i % 2 ? 1 : -1) * rand(5, 9), rand(-1, 2), rand(-4, 4)), key = {}; let t = 0; flashLight(p, 0xffe0b0, 30, 40, 0.2); G.updaters.push((dt) => { t += dt; if (t > 2.6 || G.mode !== 'play') return true; v.y -= 5 * dt; v.x *= 1 - dt * 0.8; v.z *= 1 - dt * 0.8; p.addScaledVector(v, dt); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.08, size: 2.6 * (1 - t * 0.25), color: [1, 0.86, 0.6] }); ribbon(key, p, { life: 3.2, s0: 0.25, s1: 1.5, a: 0.5, c: [0.86, 0.85, 0.83], seg: 1.4 }); }); }); }
/* one rocket: out of the tube, its motor bright, a rope of smoke behind */
function gsRkt(from, to, o = {}) {
  const key = {}, L = from.distanceTo(to), d = v3().subVectors(to, from).normalize(), tok = G.token; let s = 0, v = 34; gsRoar(from, to, L / (o.sp || 105), o.k ?? 1); for (let i = 0; i < 7; i++) particle({ x: from.x, y: from.y, z: from.z, vx: -d.x * rand(2, 9) + rand(-1, 1), vy: rand(-1, 1), vz: -d.z * rand(2, 9) + rand(-1, 1), life: rand(0.5, 1.1), size: 0.6, size1: 2.6, alpha: 0.45, color: [0.72, 0.7, 0.67], drag: 2.4 }); flashLight(from, 0xffc070, 45, 26, 0.09);
  G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') return true; v = Math.min(o.sp || 105, v + 260 * dt); s = Math.min(L, s + v * dt); const p = from.clone().addScaledVector(d, s), w = 0.14 * Math.sin(s * 0.9) * (1 - s / L); p.x += w * d.z; p.z -= w * d.x; ribbon(key, p, { life: 3.6, s0: 0.2, s1: 1.7, a: 0.62, c: [0.74, 0.72, 0.69], seg: 1.3 }); particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.06, size: 1.3, color: [1, 0.78, 0.42] }); if (s >= L) { if (o.fn) o.fn(to); return true; } });
}
/* a heavy round landing: grit, a spark, a crack */
function gsHit(p) { for (let i = 0; i < 3; i++) particle({ x: p.x, y: p.y + 0.05, z: p.z, vx: rand(-2, 2), vy: rand(1.5, 5), vz: rand(-2, 2), life: rand(0.5, 1.1), size: 0.35, size1: 1.3, alpha: 0.4, color: [0.62, 0.6, 0.56], drag: 1.6 }); if (Math.random() < 0.5) particle({ add: true, x: p.x, y: p.y + 0.05, z: p.z, vx: rand(-5, 5), vy: rand(2, 7), vz: rand(-5, 5), life: 0.3, size: 0.07, color: [1, 0.8, 0.45], grav: 9 }); if (Math.random() < 0.45) SFX.impact(p); }
/* the air she pushes down on us */
function gsWash(k = 1) { const e = P.eyePos; for (let i = 0; i < 10 * k; i++) { const a = rand(0, TAU), r = rand(1, 6); particle({ x: e.x + Math.cos(a) * r, y: P.pos.y + 0.15, z: e.z + Math.sin(a) * r, vx: Math.cos(a) * rand(6, 12), vy: rand(0.2, 1.4), vz: Math.sin(a) * rand(6, 12), life: rand(0.6, 1.3), size: 0.5, size1: 2, alpha: 0.2, color: [0.8, 0.8, 0.8], drag: 1.5 }); } }
