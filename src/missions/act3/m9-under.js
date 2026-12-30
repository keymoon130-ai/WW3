/* ================= 인천: the man at the charge (2026-12-30) =================
   Under 청라하늘대교, in the last passage before the bomb: the private hears a radio, puts his lamp out and looks round the edge of the girder.
   A demolition man of theirs is on his knees by it, a handset at his ear; he is being told to stay and let it off. Seen from our own eyes, the
   hand on the steel; then we have the rifle back and it is ours to finish. Left alone he goes for his weapon, so nothing ever waits on us. */
const EN = { eye: [-8.6, -2687.95], way: [-6.9, -2685.7], at: [-12.0, -2692.6], sill: [-8.46, -2688.62] };
function enRadio() {
  const g = new THREE.Group(), bk = mat('enradio', { color: 0x23262a, rough: 0.6 }), dk = mat('enradioD', { color: 0x0f1112, rough: 0.8 }), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
  add(boxGeo(0.058, 0.15, 0.034), bk, 0, 0, 0); add(boxGeo(0.044, 0.05, 0.004), dk, 0, 0.034, 0.018); add(new THREE.CylinderGeometry(0.006, 0.008, 0.17, 8), dk, 0.018, 0.155, 0); add(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 10), dk, -0.012, 0.082, 0);
  const l = add(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: 0x40ff60 }), -0.02, 0.066, 0.017); g.userData.led = l; return g;
}
/* the voice in a small speaker: a click and a breath of carrier before it */
function enSquelch(p, len = 0) { const s = spatial(p, 6); noiseBurst({ dur: 0.09, f: 2600, type: 'bandpass', q: 1.2, gain: 0.16 * s.g, pan: s.pan }); if (len) noiseBurst({ t: 0.08, dur: len, f: 1900, type: 'bandpass', q: 0.9, gain: 0.02 * s.g, pan: s.pan }); }
function enMake(S, B) {
  const [x, z] = EN.at, y = B.floor + 0.02, a = enemy(x, z, { y, tag: 'eng', hold: true, style: 'enemy2', keepStyle: true, kind: 'rifle', view: 0.1, acc: 0.6}); a.yaw = Math.atan2(-0.8, 0.6);
  const w = a.wk = { q: { ...HBP.kneel, lean: 0.3, hx: 0.34, busy: 1 }, c: { ...HBQ, ...HBP.kneel, lean: 0.3 }, v: 0, hl: v3(-0.2, -0.05, -0.2), hr: v3(0.18, 0.4, -0.1), kl: 0, kr: 1, look: 0, lookT: 1e9, acc: 0, n: 0, y, pace: 1 }; a.ph = 1.3; a.pos.y = y; a.ammo = false;
  const E = { a, w, fear: 0.6, dead: false, gun: null, radio: enRadio(), t: 0 }; if (a.m.gun) { a.m.gun.visible = false; E.gun = a.m.gun.clone(true); E.gun.visible = true; G.world.add(E.gun); E.gun.position.set(x + 0.62, y + 0.05, z + 0.3); E.gun.rotation.set(0, 0.5, Math.PI / 2); } /* laid down beside him */
  G.world.add(E.radio); hbTake(a, E.radio, [0.155, 0.6, -0.1], 0, [0.12, 0.5, -0.12]); w.tool.L = undefined; w.tool.R = [0.175, 0.53, -0.1];
  a.puppet = (q, dt) => { E.t += dt; const f = E.fear, sh = Math.sin(E.t * 31) * 0.006 * f + Math.sin(E.t * 47 + 1) * 0.004 * f, br = Math.sin(E.t * (3.4 + f)) * 0.035 * f; w.lookT = 1e9; w.see = 0; hbTick(q, dt); bend(q.m.torso, 'x', br * 0.5 + sh); bend(q.m.torso, 'z', sh * 0.8); bend(q.m.head, 'y', sh * 2.2); };
  a.o.onDeath = () => { E.dead = true; a.deathKind = 2; a.fallDir = -1; a.deadT = 0.3; enDrop(E, B); };
  return E;
}
/* out of the hand, off the grating once, and it lies there with its light on */
function enDrop(E, B) {
  const o = E.radio; if (!o || E.dropped) return; E.dropped = true; E.w.tool = null; o.updateWorldMatrix(true, false); G.world.attach(o); const v = v3(0.5, 0.9, 0.7), w = v3(5, 3, -4), y = B.floor + 0.022; let n = 0;
  G.updaters.push((dt) => { if (G.mode === 'menu' || !o.parent) return true; v.y -= 9.8 * dt; o.position.addScaledVector(v, dt); o.rotation.x += w.x * dt; o.rotation.y += w.y * dt; o.rotation.z += w.z * dt; if (o.position.y < y) { o.position.y = y; SFX.metal(o.position); n++; v.set(v.x * 0.45, -v.y * 0.28, v.z * 0.45); w.multiplyScalar(0.4); if (n > 2) { o.rotation.set(Math.PI / 2, 0, o.rotation.y); return true; } } });
}
async function enScene(S, B, lite) {
  const E = B.eng, a = E.a, w = E.w, box = B.pos.clone().add(v3(-0.12, 0.02, 0.12)); P.locked = true; P.noFire = true; P.crouchOn = true; S.obj(''); G.objPos = null; const rad = () => E.radio.getWorldPosition(v3());
  if (lite) { lite.color.set(0xffd2a0); lite.position.set(-11.75, B.floor + 1.25, -2693.35); lite.distance = 11; } const glow = () => { if (lite) lite.intensity = damp(lite.intensity, 3.4, 4, 0.05); }; const gl = S.every(0.05, glow);
  /* the lamp out, down on one knee to the edge of the steel, and only then the head past it */
  SFX.click(); S.flashlight(false); enSquelch(rad(), 0.8);
  const go = async (to, T, look, pitch) => { const p0 = P.pos.clone(), y0 = P.yaw, h0 = P.pitch, d = Math.hypot(to[0] - p0.x, to[1] - p0.z); let st = 0; await S.tween(T, (k) => { P.pos.set(lerp(p0.x, to[0], k), p0.y - Math.abs(Math.sin(k * d * 4)) * 0.012, lerp(p0.z, to[1], k)); P.yaw = y0 + angDiff(y0, look) * k; P.pitch = lerp(h0, pitch, k); if (k * d - st > 0.6) { st = k * d; SFX.step(false); } }); };
  const aim = (x, z) => Math.atan2(-(EN.at[0] - x), -(EN.at[1] - z));
  if (Math.hypot(P.pos.x - EN.way[0], P.pos.z - EN.way[1]) > 0.5) await go(EN.way, clamp(Math.hypot(P.pos.x - EN.way[0], P.pos.z - EN.way[1]) / 1.9, 0.5, 1.7), Math.atan2(EN.eye[0] - EN.way[0], EN.eye[1] - EN.way[1]) + Math.PI, 0);
  handsSet('hold'); const grip = HANDS.hold2 = { R: () => v3(EN.sill[0], P.eyePos.y - 0.12, EN.sill[1]), strain: 0.3 }; G.beatFov = 41;
  await go(EN.eye, 1.5, aim(...EN.eye), -0.06); P.yawLim = [P.yaw, 0.3]; P.pitchLim = [-0.3, 0.2];
  /* he looks at the thing, his hand goes out to it */
  enSquelch(rad(), 2.6); w.q = { ...w.q, hx: 0.12, hy: 0 }; await S.say('볼코프 대령', '얼른. 국가를 위해 희생하는 거다.', { dur: 2.8 }); enSquelch(rad());
  E.fear = 1; w.q = { ...w.q, rate: 3, hr: 3.2, L: box, lean: 0.42, twist: -0.3, hx: 0.05, hy: -0.4 }; await S.wait(1.5); E.fear = 1.7; await S.wait(0.7);
  /* and will not: it comes back to his chest, he folds over it, shaking his head */
  w.q = { ...HBP.kneel, busy: 1, rate: 4.5, hr: 6, L: [-0.05, 0.3, -0.2], lean: 0.62, hx: 0.5 }; await S.wait(0.55); const nay = S.every(0.02, () => { w.q.hy = Math.sin(E.t * 7.5) * 0.3; });
  noiseBurst({ dur: 0.07, f: 2200, type: 'bandpass', q: 1.5, gain: 0.05 }); await S.say('러시아 공병', '못 하겠습니다… 죽기 싫습니다…', { dur: 3.2 }); S.stop(nay); w.q = { ...w.q, hy: 0, hx: 0.62, lean: 0.7 }; E.fear = 1.4;
  /* ours again */
  if (HANDS.hold2 === grip) HANDS.hold2 = null; handsSet(null); G.beatFov = 0; P.yawLim = null; P.pitchLim = null; P.locked = false; P.noFire = false; S.obj('적 공병 처치', a.pos.clone().add(v3(0, 0.9, 0)));
  const t0 = G.time, sh0 = P.shots || 0; await S.until(() => E.dead || !a.alive || G.time - t0 > 6 || P.pos.distanceTo(a.pos) < 2.6 || (P.shots || 0) > sh0 + 5);
  if (a.alive) { /* he has heard us: round, the rifle up off the floor */ E.fear = 0.7; const yw = hbYaw(a, P.pos.x, P.pos.z), y0 = a.yaw; w.q = { ...HBP.kneel, busy: 1, rate: 8, hr: 9, lean: 0.5, L: E.gun ? E.gun.position.clone() : null }; S.tween(0.7, (k) => { a.yaw = y0 + angDiff(y0, yw) * k; }); await S.wait(0.75); if (a.alive) { enDrop(E, B); if (E.gun) E.gun.visible = false; if (a.m.gun) a.m.gun.visible = true; a.puppet = null; a.o.view = 60; a.state = 'combat'; a.target = PT; a.knownPos = P.pos.clone(); const t1 = G.time; await S.until(() => !a.alive || G.time - t1 > 25); if (a.alive) a.hurt(9999, null); } }
  S.obj(''); G.objPos = null; P.crouchOn = false; await S.wait(1.25); enSquelch(rad(), 1.5); await S.say('볼코프 대령', '쓸모없는 놈.', { dur: 1.7 }); enSquelch(rad()); if (E.radio.userData.led) E.radio.userData.led.visible = false; S.stop(gl); S.flashlight(true);
}
