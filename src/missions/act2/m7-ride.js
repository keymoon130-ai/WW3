/* ========== 「남쪽으로」 out of 용산역 in the back of the last K808 ==========
   The ramp stays down: 리선우 runs for it with 23길 behind him, the station comes down behind them all, and its dust comes after us. The ramp
   shuts on the dust and it is dark in there: hits, a jolt, the lamp gone, smoke - until she stops, and the hatch over our heads is the way
   out (m7-bridge.js takes it from there). ysPieces() stands the front up in pieces while loading; brRide(S) plays it. */
const BR = { x: -9, z: [-287.6, -299, -310.4], roof: 2.99, me: [-0.34, 0.64, 2.72] };
/* what 용산역's front is made of, sorted into four pieces that can each go down on their own */
function ysPieces(inner, own) {
  const C = { hall: [-184, YZ], drum: [-150, YZ], north: [-176, YZ - 21], south: [-176, YZ + 24] }, L = {}, b = new THREE.Box3(), c = v3();
  for (const k in C) { const g = new THREE.Group(), a = new THREE.Group(), n = new THREE.Group(); g.position.set(C[k][0], 0, C[k][1]); a.position.set(-C[k][0], 0, -C[k][1]); n.position.copy(a.position); g.add(a, n); G.world.add(g); L[k] = { g, a, n }; }
  for (const o of [...G.ysOut.children, ...inner.children]) { o.updateMatrixWorld(true); b.setFromObject(o).getCenter(c); const k = c.z < YZ - 12.5 ? 'north' : c.z > YZ + 12.5 ? 'south' : c.x > -161 ? 'drum' : 'hall', q = L[k]; (o.isMesh && !o.isInstancedMesh && !o.material.transparent && !o.children.length && o.castShadow ? q.a : q.n).add(o); }
  for (const k in L) mergeLocal(L[k].a); G.ysOut = null; G.ysh.piece = L; G.ysh.own = own;
}
/* down it comes: the hall first, the drum over the forecourt, the wings after; a wall of dust down 23길 */
function ysDown(S, v) {
  const Q = G.ysh; if (Q.down) return; Q.down = true; const tok = G.token, L = Q.piece; for (const o of Q.own) if (o.parent === G.world) L[(o.position.x || -184) > -161 ? 'drum' : 'hall'].g.attach(o);
  const hit = (x, y, z, s) => { const p = v3(x, y, z); explode(p, { noPlayer: true, size: s, dmg: 0, vdmg: 0, radius: 1 }); flashLight(p, 0xffa050, 160, 120, 0.45); G.shake = Math.max(G.shake, 0.7); };
  hit(-157, 26, YZ + 3, 5); S.later(0.35, () => hit(-158, 12, YZ + 18, 4)); S.later(0.8, () => hit(-160, 30, YZ - 16, 5)); S.later(1.1, () => m7Debris(v3(-138, 24, YZ), v3(1, 0.2, 0), 26, 1.6));
  const P0 = [['hall', 0.7, 0.05, -0.05], ['drum', 1.0, -0.2, 0.03], ['north', 1.9, -0.09, 0.05], ['south', 2.5, -0.07, -0.05]]; let t = 0, acc = 0, rum = 0; if (AU.ctx) S.later(0.7, () => { SFX.explosion(v3(-150, 5, YZ), 2.2); noiseBurst({ dur: 6, f: 240, f2: 60, gain: 0.9, brown: true, wet: 0.4 }); });
  G.updaters.push((dt) => { if (G.token !== tok || t > 16) return true; t += dt; rum -= dt; if (t > 0.8 && t < 6 && rum < 0) { rum = 0.25; G.shake = Math.max(G.shake, 0.4); }
    for (const [k, t0, rz, rx] of P0) { const s = Math.max(0, t - t0), g = L[k].g; if (!s || L[k].gone) continue; const y = 2.6 * s * s; g.position.y = -y; const f = smooth(clamp(s / 3.4, 0, 1)); g.rotation.z = rz * f; g.rotation.x = rx * f; if (y > 40 && !L[k].gone) { L[k].gone = true; g.traverse((o) => { if (o.isLight) o.intensity = 0; else if (o.isMesh || o.isPoints) o.visible = false; }); } /* its lamps go out but stay: one light fewer and every material is made again */ if (y < 34 && Math.random() < dt * 9) { const p = g.position; ysDust(v3(p.x + rand(-14, 16), rand(2, 26 - y * 0.5), p.z + rand(-10, 10)), 3, 7, 3); } }
    /* the cloud: out over the forecourt, then down the street after us, never quite there */
    acc += dt * (SET.quality === 'high' ? 74 : 50); const run = Math.max(0, t - 1.2) * 15; while (acc > 1) { acc--; if (t < 0.9 || t > 13) continue; const back = Math.random() ** 2 * 34, s = Math.max(0, run - back); let x, z; if (s < 46) { x = -158 + s; z = YZ + rand(-34, 38) + s * 0.4; } else { const u = s - 46; if (u < 70) { x = -108 + rand(-15, 15); z = YZ + 18 + u; } else { x = -108 + (u - 70); z = -1552 + rand(-14, 14); } }
      if (v && Math.hypot(x - v.pos.x, z - v.pos.z) < 15) continue; const r = clamp(s / 40, 0.5, 1); particle({ x, y: rand(0.5, 16) * r, z, vx: rand(1, 7), vy: rand(0.2, 2.6), vz: rand(-1, 6), life: rand(2.8, 4.8), size: rand(8, 13), size1: rand(17, 26), alpha: 0.85, grav: -0.02, drag: 0.5, color: Math.random() < 0.3 ? [0.33, 0.2, 0.14] : [0.21, 0.145, 0.115] }); } });
}
/* the light in the closed hull: k 1 is black but for what we carry */
function brDim(k) { const L0 = [hemi, sun, vmHemi, vmDir], D = G.brd && G.brd.tok === G.token ? G.brd : (G.brd = { tok: G.token, I: L0.map((l) => l.intensity) }); D.k = k; L0.forEach((l, i) => { l.intensity = D.I[i] * lerp(1, i < 2 ? 0.015 : 0.06, k); }); }
/* knocked about in there */
function brJolt(k, side = 0) { P.landV = (P.landV || 0) - k * 1.5; G.shake = Math.max(G.shake, k); G.brRoll = side * k * 0.12; const f = () => { G.brRoll *= 0.94; G.rideRoll = G.brRoll; return Math.abs(G.brRoll) < 0.002; }; G.updaters.push(f); }
/* 리선우 on foot behind us, then up the ramp: a man moved by hand, running, his arm out for ours over the last of it */
function brLate(S, v) {
  const a = S.sq.lee; if (!a || !a.alive) return null; const root = v.m.root, R = { st: 0, u: 0, ph: 0, sp: 0, go: false, done: false }, tail = v3(), at = a.pos.clone(); a.hold = false; a.follow = null; a.passive = a.noShoot = true; a.invuln = true;
  a.puppet = (b, dt) => { const m = b.m; root.updateMatrixWorld(true); root.localToWorld(tail.set(0.36, 0, 5.4));
    if (R.st === 0) { const d = Math.hypot(tail.x - at.x, tail.z - at.z), want = R.go ? 8.2 : clamp((d - 7) * 1.6 + (v.cs || 0), 0, 6.6); R.sp = damp(R.sp, Math.min(want, 8.2), 3, dt); if (d < 0.35) { R.st = 1; b.from = at.clone(); SFX.metal(at); } else { const f = Math.min(1, R.sp * dt / d); at.x += (tail.x - at.x) * f; at.z += (tail.z - at.z) * f; } at.y = floorAt(at.x, at.z, 0.6); const yw = Math.atan2(-(tail.x - at.x), -(tail.z - at.z)); if (R.sp > 0.4) b.yaw += clamp(angDiff(b.yaw, yw), -6 * dt, 6 * dt); m.root.position.copy(at); }
    else { R.u += dt / 1.5; const k = Math.min(1, R.u), pts = [[0.36, 0, 5.4], [0.36, 0.3, 4.4], [0.4, 0.64, 3.3], [0.2, 0.64, 2.3], [0.2, 0.64, 1.9]], f = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), p = pts[i].map((q, j) => lerp(q, pts[i + 1][j], f - i)); root.localToWorld(at.set(...p)); b.yaw = v.yaw; m.root.position.copy(at); R.sp = damp(R.sp, 2.6, 4, dt); if (R.u > 0.35) R.done = true; if (k >= 1) { k808Rider(v, b.name, v3(0.2, 0.64, 1.9)); b.remove(); return; } }
    b.pos.copy(at); b.lastPos.copy(at); R.ph += R.sp * dt * 1.75; m.root.rotation.set(0, b.yaw, 0); poseSoldier(m, { moving: R.sp > 0.3, speed: Math.max(R.sp, 0.1), crouch: R.st ? 0.35 : 0, aim: 0, walk: R.ph, pitch: 0, skipIK: true }, dt); bend(m.torso, 'x', -(R.sp > 3 ? 0.24 : 0.1)); const d = R.st ? 0 : Math.hypot(tail.x - at.x, tail.z - at.z), rp = Math.sin(R.ph - 0.65), w = smooth(clamp((R.sp - 2) / 2, 0, 1)), g = R.st ? 1 - smooth(clamp((R.u - 0.25) / 0.3, 0, 1)) : smooth(clamp((2.6 - d) / 1.6, 0, 1));
    zRunArm(m.armR, m.elR, 1, rp, w); if (g < 0.98) zRunArm(m.armL, m.elL, -1, -rp, w * (1 - g)); if (g > 0.01) { m.root.updateMatrixWorld(true); root.localToWorld(_brH.set(...BR.me)); _brH.y += 1.0; _brH.x += (at.x - _brH.x) * 0.5; _brH.z += (at.z - _brH.z) * 0.5; m.torso.worldToLocal(_brH); if (_brH.length() > 0.96) _brH.setLength(0.96); armIK(m.armL, m.elL, _brH.lerpVectors(v3(-0.25, 0, -0.14), _brH.clone(), g), -1); } };
  return R;
}
const _brH = v3();
/* the way south: out of 23길, along 한강대로, onto the bridge, to where the cars stop everything */
function brWay(v, i) { const pts = []; for (const [x, z] of [[-104, -1570], [-97, -1556], [-60, -1551], [-22, -1549], [-10, -1532]]) if (z > v.pos.z + 2) pts.push(v3(x, 0, z)); const end = -BR.z[i]; for (let q = 1520; q > end + 10; q -= 12) { const p = hgPath(q, BR.x); pts.push(v3(p.x, 0, p.z)); } pts.push(v3(BR.x, 0, BR.z[i])); v.path = pts; v.pi = 0; v.stopped = false; v.o.noDetour = true; v.o.acc = 1.6; }
async function brRide(S) {
  G.roadDust = [0.2, 0.14, 0.115]; S.obj('마지막 K808 탑승'); for (const k of ['han', 'lee', 'yoon', 'park']) if (S.sq[k]) S.sq[k].follow = null;
  const ks = M7.k3 && M7.k3tok === G.token && M7.k3.every((v) => v.alive) ? M7.k3 : m7K808In(S), v = ks[2], root = v.m.root; v.k8mine = true;
  { const t0 = G.time; await S.until(() => ks.every((q) => q.pi >= q.path.length - 1 && (q.cs || 0) < 0.4) || G.time - t0 > 70); } for (const q of ks) { q.stopped = true; q.speed = 0; }
  k808Ramp(v, true); S.sayBg('박도현 중위', '마지막 차다! 타!', { dur: 1.6, act: 'beckon' }); for (const [k, dl] of [['yoon', 0], ['han', 0.7], ['park', 1.5]]) S.later(dl, () => giEmbark(S, S.sq[k], v));
  /* 리선우 stays at the corner of the forecourt, shooting, till we are in */
  { const a = S.sq.lee; if (a) { a.hold = true; a.stay = true; a.home = a.goal = v3(-125, 0, -1652); a.wantCrouch = true; } }
  const foes = []; const more = (n, z = -1722) => { for (let i = 0; i < n; i++) { const a = enemy(-104 + (i - n / 2) * 3 + rand(-1, 1), z - rand(0, 12), { tag: 'ride', view: 140, acc: 0.3, hold: false }); a.state = 'combat'; a.knownPos = P.pos.clone(); a.goal = v3(-106 + rand(-9, 9), 0, -1672 + rand(-8, 6)); foes.push(a); } };
  { const mk = S.every(0.15, () => { G.objPos = giRear(v).add(v3(0, 1.2, 0)); }); more(4); await S.until(() => { const p = giRear(v); return Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 2.8; }); S.stop(mk); G.objPos = null; }
  /* up the ramp, down on one knee inside the door, and round to look back out of it */
  root.updateMatrixWorld(true); const here = root.worldToLocal(P.pos.clone()); P.ride = { obj: root, off: [here.x, here.y, here.z] }; P.locked = true; P.noFire = true; v.m.inside.visible = true;
  { const segs = [P.ride.off.slice(), [0.15, 0.05, 4.9], [0.15, 0.64, 3.3], [-0.2, 0.64, 2.5], BR.me], y0 = P.yaw, p0 = P.pitch; await S.tween(2.2, (k) => { const f = k * (segs.length - 1), i = Math.min(segs.length - 2, Math.floor(f)); for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(segs[i][j], segs[i + 1][j], f - i); const a = smooth(clamp(k * 1.8, 0, 1)), b = smooth(clamp((k - 0.55) / 0.45, 0, 1)); P.yaw = y0 + angDiff(y0, v.yaw) * a + Math.PI * b; P.pitch = lerp(p0, -0.04, k); P.bob += 0.14; if (k > 0.75) P.crouchOn = true; }, (k) => k); P.ride.off = BR.me.slice(); }
  P.noFire = false; P.pitch = -0.04; { const n = { yoon: '윤성호 중사', han: '한지운 하사', park: '박도현 중위' }; for (const k in n) { const a = S.sq[k]; if (a && a.alive && !a.puppet) a.remove(); S.later(a && a.puppet ? 1.8 : 0, () => k808Rider(v, n[k])); } }
  /* our view goes round with the hull; the door is what we can see out of */
  let py = v.yaw; const tok = G.token, view = S.every(0, () => { const d = angDiff(py, v.yaw); py = v.yaw; P.yaw += d; P.yawLim = [v.yaw + Math.PI, M7.askT === tok ? 3.1 : 0.95]; P.pitchLim = [-0.5, 0.4]; });
  G.hitMul = 0.3; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2) P.hp = Math.min(100, P.hp + 6); });
  ks.forEach((q, i) => { brWay(q, i); q.speed = 15; }); brMag(v); v.stopped = true; S.later(1.4, () => { ks[1].stopped = false; }); ks[1].stopped = true;
  const R = brLate(S, v); S.obj('리선우 병장 엄호'); S.sayBg('한지운 하사', '리선우! 뛰어!', { dur: 1.4 }); more(5, -1716);
  S.later(2.4, () => { v.stopped = false; v.speed = 5.2; }); const t0 = G.time; S.later(3.5, () => more(4, -1712));
  await S.until(() => G.time - t0 > 4.6 && (foes.filter((a) => !a.alive).length >= 5 || G.time - t0 > 8.5)); G.lookK = 3; { const at = v3(-158, 15, YZ); G.lookAt = () => at; S.later(2.6, () => { G.lookAt = null; }); } ysDown(S, v); if (R) S.later(1.5, () => { R.go = true; }); /* our head goes round to it; nobody could not */
  /* his hand, ours */
  if (R) { await S.until(() => R.st === 1 || G.time - t0 > 22 || !S.sq.lee || !S.sq.lee.alive); P.noFire = true; handsSet('reach'); S.tween(0.3, (k) => { HANDS.k = k; }); await S.until(() => R.done || G.time - t0 > 24); foleyPlay('grip', 0.8, 0.2); foleyPlay('cloth', 0.7, 0.2); brJolt(0.25, 1); await S.wait(0.35); handsSet(null); P.noFire = false; brAsk(S, v); }
  for (const a of foes) S.later(rand(0.5, 2.5), () => { if (a.alive) a.hurt(9999); }); v.speed = 17; v.o.acc = 3; S.obj(''); /* the dust takes the street */
  await S.until(() => v.pos.x > -30 || G.time - t0 > 34); S.sayBg('박도현 중위', '램프 올려!', { dur: 1.2 });
  await k808Ramp(v, false, 2); for (const a of foes) if (a.m.root.parent) a.remove(); if (G.m7war) G.m7war.fight = false;
  /* shut in */
  P.ride.late = true; v.m.inside.traverse((q) => { if (q.isMesh && q.material === mat('k808dome')) (M7.domes || (M7.domes = [])).push(q); });
  const inL = holdLight(); if (inL) { inL.color.set(0xff9a70); inL.distance = 7; inL.decay = 1.4; inL.intensity = 0; } let lampK = 1, dim = 0, want = 1, lit = true; G.updaters.push((dt) => { if (!lit || G.token !== tok) return true; dim = damp(dim, want, 2.6, dt); brDim(dim); if (inL && inL.userData.held) { root.localToWorld(inL.position.set(0, 1.6, 1.7)); inL.intensity = damp(inL.intensity, lampK * 1.5 * (0.85 + 0.15 * Math.sin(G.time * 31)), 9, dt); } });
  for (const q of ks) { q.speed = 72; q.o.acc = 13; } S.every(0.05, () => { for (const [i, q] of ks.entries()) { const d = BR.z[i] - q.pos.z; if (d < 150) q.speed = Math.max(3, Math.min(q.speed, d * 0.9)), q.cs = Math.min(q.cs || 0, q.speed); } return ks.every((q) => q.stopped); }); P.yawLim = null; S.stop(view); py = v.yaw; const view2 = S.every(0, () => { const d = angDiff(py, v.yaw); py = v.yaw; P.yaw += d; }); duckSfx(0.55, 0.8);
  { const y0 = P.yaw; S.later(0.6, () => S.tween(1.2, (k) => { P.yaw += angDiff(P.yaw, v.yaw + Math.PI * 0.28 * (1 - k) + 0.35) * k * 0.2; })); }
  await brDark(S, v, { lamp: (k) => { lampK = k; } }); { let still = 0; await S.until(() => ks.every((q, i) => { const d = BR.z[i] - q.pos.z; return d < 1 || d < 9 && (q.pi >= q.path.length - 1); }) || (still = ks.every((q) => (q.cs || 0) < 0.3) ? still + 1 : 0) > 60); } for (const q of ks) { q.stopped = true; q.speed = 0; if (q.snd) { q.snd.stop(); q.snd = null; } q.sndKind = null; }
  { const at = ks.map((q) => q.pos.clone()); await S.tween(0.5, (k) => ks.forEach((q, i) => { q.pos.set(lerp(at[i].x, BR.x, k), 0, lerp(at[i].z, BR.z[i], k)); q.yaw = Math.PI; q.m.root.position.copy(q.pos); q.m.root.rotation.set(0, Math.PI, 0); })); brJolt(0.5, 1); } /* the last of the roll, to where the roofs meet */
  S.stop(regen); S.stop(view2); G.hitMul = 1;
  return { v, ks, light() { want = 0; dim = Math.min(dim, 0.25); }, off() { lit = false; brDim(0); if (inL) releaseLight(inL); } };
}
/* 박도현 in his seat, his rifle stood between his knees, thumbing rounds into a magazine from the moment he sits: at it long before we look */
function brMag(v) {
  let pk = null, gn = null, up = 0, hk = 0, f = 0; const mg = alMagMesh(), l = v3(), r = v3(), A = { stop: 0, look: 0 }; v.brA = A;
  const fx = (m, dt) => { up = damp(up, 1, 3.5, dt); hk = damp(hk, A.stop, A.stop ? 9 : 3, dt); f += dt * 7.5 * (1 - hk); const push = Math.max(0, Math.sin(f)); /* round after round, then not */
    mg.position.set(-0.045, 0.23 - 0.05 * hk, -0.36); mg.rotation.set(0.35, 0.35, 0.2); l.set(-0.07, 0.17 - 0.05 * hk, -0.34); r.set(0.03 + 0.035 * (1 - push) + 0.03 * hk, 0.33 - 0.035 * push - 0.09 * hk, -0.36); l.lerpVectors(v3(-0.22, -0.02, -0.2), l, up); r.lerpVectors(v3(0.22, -0.02, -0.2), r, up); armIK(m.armL, m.elL, l, -1); armIK(m.armR, m.elR, r, 1);
    A.h = damp(A.h || 0, A.look, 4, dt); m.head.rotation.x = 0.1 - 0.62 * up * (1 - A.h); m.head.rotation.y = lerp(m.head.rotation.y, -0.35 * A.h, up); };
  G.updaters.push(() => { if (!v.m.root.parent) return true; pk = (v.k8r || []).find((q) => q.name === '박도현 중위' && q.set); if (!pk || !v.k8r.some((q) => q !== pk && q.set && q.m.gun && q.m.gun.visible)) return; pk.m.torso.add(mg); pk.fx = fx; if (pk.m.gun) { gn = pk.m.gun.clone(true); pk.m.gun.visible = false; gn.visible = true; const nb = v.k8r.find((q) => q !== pk && q.set && q.m.gun && q.m.gun.visible); /* stood between his knees as the others have theirs, a hand's breadth further off */
    v.m.root.updateMatrixWorld(true); const M = nb.m.root.matrixWorld.clone().invert().multiply(nb.m.gun.matrixWorld); M.decompose(gn.position, gn.quaternion, gn.scale); gn.position.x += 0.1; gn.position.z -= 0.07; pk.m.root.add(gn); } return true; });
}
/* 한지운 asks after the second squad. The hands with the magazine stop; and that is all the answer there is */
async function brAsk(S, v) {
  const L = v.k8r || [], pk = L.find((r) => r.name === '박도현 중위'), hn = L.find((r) => r.name === '한지운 하사'), A = v.brA; if (!pk || !hn || !pk.fx) return;
  const turn = () => { const p = pk.m.head.getWorldPosition(v3()); hn.m.torso.worldToLocal(p).sub(v3(0, 0.62, 0)); return clamp(Math.atan2(-p.x, -p.z), -1.15, 1.15); };
  let q = 0, w = 0; hn.fx = (m, dt) => { q = damp(q, w, 5, dt); m.head.rotation.y = lerp(m.head.rotation.y, turn(), q); m.torso.rotation.x -= 0.16 * q; };
  await S.wait(1.9); /* 리선우 is past us and down */ w = 1; await S.wait(0.3); S.later(0.95, () => { A.stop = 1; });
  /* our head goes round to them at the question, and is told where to look */
  M7.askT = G.token; G.lookK = 5; { const at = v3(); G.lookAt = () => pk.m.torso.localToWorld(at.set(0, 0.36, -0.2)); } G.beatFov = 50;
  await S.say('한지운 하사', '소대장님! 2분대는—', { dur: 1.5 }); await S.wait(0.75); A.look = 1; await S.say('박도현 중위', '…앞에 봐.', { dur: 1.5 });
  w = 0; G.beatFov = 0; G.lookK = 3.5; { const at = v3(); G.lookAt = () => v.m.root.localToWorld(at.set(0, 1.5, 9)); } await S.wait(1.1); G.lookAt = null; M7.askT = 0; A.stop = A.look = 0;
}
/* the weapon station shot off our roof: the ring it stood on, torn, still smoking when we come up beside it */
function brTop(v) { if (v.brT) return; const t = v.m.turret, g = v.brT = new THREE.Group(), bs = mat('burntSkin', { color: 0x1d1b19, rough: 1 }); t.visible = false; g.position.copy(t.position); v.m.root.add(g); const R = mulberry32(9); mk(g, new THREE.CylinderGeometry(0.36, 0.42, 0.09, 20), bs, 0, 0.1, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mk(g, new THREE.BoxGeometry(0.03 + R() * 0.1, 0.05 + R() * 0.16, 0.02), bs, Math.cos(a) * 0.3, 0.16, Math.sin(a) * 0.3, R() - 0.5, -a, (R() - 0.5) * 1.3); } mk(g, new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), bs, 0.25, 0.17, 0.4, 1.35, 0.5, 0); mergeLocal(g); }
/* what comes through the hull: rounds that leave holes with the red sky in them, one close enough to lift her, the lamp, the smoke */
function brHoles(v) { const g = new THREE.Group(), H = []; const m = mat('brHole', { color: 0x000000, emissive: 0xff7a48, ei: 2.6 }), bm = MATS.brBeam || (MATS.brBeam = new THREE.MeshBasicMaterial({ color: 0xff8a5a, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  for (const [y, z] of [[1.55, 1.3], [1.42, 1.62], [1.62, 2.02], [1.36, 2.3], [1.52, 2.72], [1.6, 0.9]]) { const q = new THREE.Group(), c = new THREE.Mesh(new THREE.CircleGeometry(0.017, 9), m); c.rotation.y = -Math.PI / 2; q.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.05, 1.7, 8, 1, true), bm); b.rotation.z = Math.PI / 2 - 0.32; b.position.set(-0.8, -0.27, 0); q.add(b); q.position.set(1.215, y, z); q.visible = false; g.add(q); H.push(q); } v.m.inside.add(g); return H; }
async function brDark(S, v, o) {
  const H = M7.holes || (M7.holes = brHoles(v)), root = v.m.root, w = (x, y, z) => root.localToWorld(v3(x, y, z)), ping = (i) => { const q = H[i]; if (q.parent.parent !== v.m.inside) v.m.inside.add(q.parent); q.visible = true; const p = w(1.15, q.position.y, q.position.z); SFX.metal(p); SFX.impact(p); FX.sparks && FX.sparks(p, 7); G.shake = Math.max(G.shake, 0.22); };
  S.later(0.2, () => S.radio('수송 헬기 바이슨 3-1', '여기 바이슨 3-1, 노량진에 내린다. 오래는 못 기다린다.', { dur: 2.8 }));
  await S.wait(2.6); for (let i = 0; i < 4; i++) { ping(i); await S.wait([0.09, 0.09, 0.16, 0.5][i]); }
  await S.wait(1.6); { SFX.explosion(w(0.1, 2.4, -0.4), 2); explode(w(0.1, 2.7, -0.45), { noPlayer: true, size: 2, dmg: 0, vdmg: 0, radius: 1 }); brTop(v); for (const q of M7.domes || []) q.visible = false; brJolt(1.1, 1); o.lamp(0); FX.sparks && FX.sparks(w(0, 1.85, 2), 22); S.sayBg('박도현 중위', '꽉 잡아!', { dur: 1.1 }); await S.wait(0.42); SFX.impact(w(0, 0, 0)); SFX.metal(w(0, 0.5, 0)); brJolt(0.8, -1); }
  await S.wait(1.5); SFX.click(); S.flashlight(true); await S.wait(1.6); ping(4); await S.wait(0.12); ping(5);
  await S.until(() => BR.z[2] - v.pos.z < 210); { const p = w(0, 1, -1.5); SFX.explosion(p, 1.6); brJolt(1.3, -1); FX.sparks && FX.sparks(w(-0.2, 1.3, 0.4), 26); } M7.smk = true;
  S.every(0.09, () => { if (!M7.smk || G.phaseI !== 6) return true; const p = w(rand(-0.6, 0.3), rand(0.9, 1.5), 0.42); particle({ x: p.x, y: p.y, z: p.z, vx: rand(-0.2, 0.2), vy: rand(0.05, 0.3), vz: -rand(0.3, 0.9), life: rand(1.6, 2.8), size: 0.35, size1: 1.1, alpha: 0.32, drag: 0.8, color: [0.3, 0.28, 0.27] }); });
  await S.wait(0.8); S.sayBg('윤성호 중사', '엔진에 맞았습니다! 멈춥니다!', { dur: 1.7 });
}
