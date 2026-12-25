/* ================= 「늑대의 이름」: noticed =================
   A sentry who has made us out does not shout at once. He starts, brings his weapon up, and one hand goes for the radio: WF_WIN seconds
   to put him down before he keys it. A searchlight that has caught something moving stops, comes back and stands on us: lie still and it
   goes on, move and that is that. Too late, and the place decides how it ends (wfBust): machine-gun fire walking in over the snow, or a
   hand round the ankle under the truck. The second time at the same place it is cut to a couple of seconds; Space ends it at once. */
const WF_WIN = 3.0, WF_SEEN = {};
/* the rest of the world goes away and there is only the heart */
function wfHeart(on) { if (WF.deaf === on) return; WF.deaf = on; duckSfx(on ? 0.3 : 1, on ? 0.35 : 0.5); if (!on) return; const w = WF; let t = 0;
  if (AU.ctx) { tone({ dur: 1.1, f: 70, f2: 38, gain: 0.55, att: 0.01, wet: 0.2, dest: AU.out }); noiseBurst({ dur: 0.5, f: 2400, f2: 300, type: 'bandpass', q: 1.2, gain: 0.25, att: 0.01, wet: 0.2 }); }
  G.updaters.push((dt) => { if (WF !== w || !w.deaf) return true; if ((t -= dt) > 0) return; t = 0.52; if (AU.ctx) { tone({ dur: 0.13, f: 58, f2: 40, gain: 0.6, wet: 0, dest: AU.out }); tone({ t: 0.17, dur: 0.12, f: 50, f2: 36, gain: 0.42, wet: 0, dest: AU.out }); } }); }
/* ---- a man ---- */
function wfSpot(g) {
  const a = g.a, first = !WF.told; WF.told = true; WF.alarm = { g, t: G.time, win: WF_WIN }; a.state = 'combat'; a.alertT = G.time; a.flinch = 1; P.ghost = true; wfHeart(true);
  if (HANDS.mode === 'crawl' && !WF.busy) handsSet(null);
  hint(first ? '<b>들켰어요!</b> 무전기를 켜기 전에 쏘세요' : '무전기를 켜기 전에 쏘세요', 2.6);
  /* our eyes go to him, half of the way; the aiming is ours */
  const c = a.chest(v3()), dy = angDiff(P.yaw, wfDir(c.x - P.pos.x, c.z - P.pos.z)), dp = Math.atan2(c.y - P.eyePos.y, Math.hypot(c.x - P.pos.x, c.z - P.pos.z)) - P.pitch; let k0 = 0;
  if (!P.locked && !P.yawLim) WF.S.tween(0.45, (k) => { P.yaw += dy * 0.75 * (k - k0); P.pitch += dp * 0.75 * (k - k0); k0 = k; });
}
const WF_RAD = new THREE.Vector3();
/* called after the ordinary standing pose: the start, the weapon, the hand fumbling at the strap, the set at his mouth */
function wfSpotPose(g, dt) {
  const A = WF.alarm, a = g.a, m = a.m, t = G.time - A.t, st = Math.exp(-t * 5) * Math.min(1, t * 14); m.torso.rotation.x += 0.2 * st; m.head.rotation.x += -0.12 * st;
  if (!g.rad) { g.rad = new THREE.Mesh(vg('wfradio', () => new THREE.BoxGeometry(0.055, 0.15, 0.035)), mat('wfRadio', { color: 0x15181a, rough: 0.6 })); const an = new THREE.Mesh(vg('wfradioA', () => new THREE.CylinderGeometry(0.005, 0.005, 0.14, 5)), g.rad.material); an.position.set(0.016, 0.14, 0); g.rad.add(an); g.led = glow(0, 0.05, -0.03, 0xff3020, 0.09, g.rad); m.torso.add(g.rad); g.rad.position.set(-0.17, 0.4, -0.17); g.fx.push(g.rad); g.radAt = v3(-0.24, 0.1, -0.2); }
  const fum = clamp((t - 0.55) / 0.45, 0, 1), up = smooth(clamp((t - A.win + 0.75) / 0.6, 0, 1)); g.led.visible = t > A.win - 0.2;
  WF_RAD.set(-0.17, 0.38, -0.2); if (fum < 1) WF_RAD.lerp(_wB.set(-0.26, 0.05, -0.24), 1 - smooth(fum)); WF_RAD.x += Math.sin(t * 17) * 0.012 * fum * (1 - up); WF_RAD.y += Math.sin(t * 13.3) * 0.02 * fum * (1 - up); WF_RAD.lerp(_wB.set(-0.075, 0.57, -0.23), up);
  if (t > 0.3) { g.radAt.lerp(WF_RAD, 1 - Math.exp(-14 * dt)); armIK(m.armL, m.elL, g.radAt, -1); if (up > 0) { g.rad.position.set(g.radAt.x, g.radAt.y + 0.02, g.radAt.z - 0.03); m.head.rotation.y = damp(m.head.rotation.y, 0.2, 9, dt); } }
  if (t > A.win - 0.75 && !A.click) { A.click = 1; const s = spatial(a.pos, 9); if (AU.ctx) { noiseBurst({ dur: 0.05, f: 2600, type: 'bandpass', q: 3, gain: 0.5 * Math.max(0.25, s.g), pan: s.pan, wet: 0 }); noiseBurst({ t: 0.12, dur: 0.5, f: 1900, type: 'bandpass', q: 1.6, gain: 0.16, pan: s.pan, att: 0.02, wet: 0 }); } }
}
function wfAlarmTick() {
  const A = WF.alarm; if (!A || WF.over) return;
  if (!A.g.a.alive) { WF.alarm = null; wfHeart(false); hud.hint.classList.remove('on'); return; }
  if (!A.cov && G.time - A.t > 1.7 && G.time - (WF.covT ?? -99) > 25) { A.cov = 1; const w = Object.values(WF.mates).find((q) => !q.fix && !q.aim && Math.hypot(q.a.pos.x - A.g.a.pos.x, q.a.pos.z - A.g.a.pos.z) < 32 && hasLOS(q.a.pos.clone().setY(q.a.pos.y + (q.prone ? 0.45 : 1.1)), A.g.a.chest(v3()))); if (w) { WF.covT = G.time; wfShoot(w, A.g); subtitle(w.key === 'lopez' ? '로페즈 중위' : '레예스 상병', '(속삭임) …내가 잡았다. 한 번뿐이야.', 2.2); return; } }
  if (G.time - A.t > A.win) wfBust(A.g);
}
/* ---- a light ---- */
function wfHunt(L) { if (WF.hunt || WF.over || L.hk > 0.2) return; WF.hunt = L; L.hunt = { t: 0, mv: 0, on: 0, x: P.pos.x, z: P.pos.z }; wfHeart(true); hint('빛이 돌아와요 — <b>완전히 멈추세요</b>', 3); const lo = WF.mates.lopez; if (lo && !lo.fix) wfSig(lo, 'fist', '움직이지 마!', { dur: 1.6 }); }
/* where the lamp points while it hunts: it runs on a little, checks, swings back; then it stands on us, breathing */
function wfHuntTick(L, dt) {
  const H = L.hunt; if (!H) { L.hk = Math.max(0, (L.hk || 0) - dt / 1.7); return; }
  H.t += dt; if (H.t > 0.35) L.hk = Math.min(1, (L.hk || 0) + dt / 0.85); if (WF.over) { H.x = damp(H.x, P.pos.x, 5, dt); H.z = damp(H.z, P.pos.z, 5, dt); return; }
  if (!op0(L) || WF.black || P.pos.z < 58) { wfHuntEnd(L); return; }
  if (L.hk < 0.9) { H.x = P.pos.x; H.z = P.pos.z; return; } H.on += dt; const mv = P.speed > 0.3 || P.prone < 0.6 || G.time - (G.pShotT ?? -9) < 0.1; if (mv) { H.mv += dt; H.x = damp(H.x, P.pos.x, 3, dt); H.z = damp(H.z, P.pos.z, 3, dt); }
  if (H.mv > 0.35 && wfReal()) { wfBust(null, L); return; }
  if (H.on > 2.5) { subtitle(WF_RU, '…또 덤불이야!', 1.8); wfHuntEnd(L); }
}
function wfHuntEnd(L) { L.hunt = null; WF.hunt = null; L.op.a.sus = 0; if (!WF.alarm && !WF.over) wfHeart(false); }
/* ================= too late ================= */
async function wfBust(g, L) {
  if (WF.over) return; const S = WF.S, w = WF; WF.over = true; S.obj(''); G.objPos = null; S.obj = S.hint = () => {}; /* the run goes on under it for these seconds: it says nothing more */ document.body.classList.add('caught'); P.noFire = true; K.Space = false; const T = g && wfUnder(P.pos), kind = T && T.u < 0.1 && Math.hypot(g.a.pos.x - P.pos.x, g.a.pos.z - P.pos.z) < 8 ? 'truck' : P.pos.z > 57 && G.phaseI === 0 ? 'snow' : 'shout';
  const key = kind + G.phaseI, short = !!WF_SEEN[key]; WF_SEEN[key] = true; const E = { S, short, done: false };
  if (kind !== 'shout') { hint('<kbd>Space</kbd> 넘기기', 6); G.updaters.push(() => { if (WF !== w || E.done) return true; if (K.Space) { E.done = true; wfBustEnd(E); return true; } }); }
  if (kind === 'snow') await wfEndSnow(E, g, L || w.lights[0]); else if (kind === 'truck') await wfEndTruck(E, g, T); else { wfHeart(false); SFX.shout(g.a.pos); subtitle(WF_RU, WF.alarmLine || '침입자다! 침입자!', 1.8); await S.wait(1.4); }
  if (!E.done) { E.done = true; wfBustEnd(E); }
}
function wfBustEnd(E) { document.body.classList.remove('caught'); duckSfx(1, 0.3); if (WF) WF.deaf = false; hud.hint.classList.remove('on'); G.lookAt = null; G.rideRoll = 0; if (E.v) E.v.stop(0.4); E.S.fail(WF && WF.failLine || '발각됐습니다.'); }
const wfBlack = (sec) => { const f = $('fade'); f.style.transition = `opacity ${sec}s`; f.style.opacity = 1; };
/* the snow: the light on us, the siren, and a belt of tracer from the tower that walks in over the field */
async function wfEndSnow(E, g, L) {
  const S = E.S, w = WF, H = L.head.position, from = v3(), live = () => WF === w && !E.done; if (!L.hunt) { L.hunt = { t: 0.4, mv: 0, on: 0, x: P.pos.x, z: P.pos.z }; WF.hunt = L; } if (E.short) L.hk = Math.max(L.hk || 0, 0.8);
  L.hot = 1; wfHeart(false); subtitle(WF_RU, g ? '눈밭에 침입자! 비춰! 쏴!' : '움직였다! 사람이다! 쏴!', 1.8); if (g) SFX.shout(g.a.pos); await S.wait(E.short ? 0.1 : 0.75); if (!live()) return;
  { const at = v3(20, 12, -36), v = E.v = airVoice('base-siren', { ref: 60, wet: 0.4, gain: 0.9 }); if (v) G.updaters.push(() => { if (v.dead) return true; if (WF !== w || G.mode === 'menu') { v.stop(0.2); return true; } v.at(at); }); else if (AU.ctx) for (let t = 0; t < 6; t += 3) tone({ t, dur: 3, f: 300, f2: 450, type: 'triangle', gain: 0.1, att: 0.5, wet: 0.6 }); }
  if (!E.short) { await S.wait(0.55); if (!live()) return; subtitle('로페즈 중위', '들켰다! 흩어져!', 1.6); } for (const q of Object.values(w.mates)) { q.sig = null; const s = q.a.pos.x < P.pos.x ? -1 : 1; wfGo(q, [[q.a.pos.x + s * 5, q.a.pos.z + 5, { prone: false, sp: 4 }], [q.a.pos.x + s * 14, q.a.pos.z + 20, { sp: 4.4 }]], { wait: 99 }); }
  /* ten rounds a second; every one falls a little nearer, the last ones do not fall short */
  const N = E.short ? 13 : 27, dir = v3(H.x - P.pos.x, 0, H.z - P.pos.z).normalize(), side = v3(dir.z, 0, -dir.x), d0 = E.short ? 6 : 15; from.copy(H).add(v3(0.5, -0.45, 0.3)); let n = 0;
  await new Promise((res) => { S.every(0.1, () => { if (!live()) { res(); return true; } const k = n / (N - 1), hit = n >= N - 2, d = d0 * (1 - smooth(k)) + 1.5, o = rand(-1, 1) * (0.5 + d * 0.07), x = P.pos.x + dir.x * d + side.x * o, z = P.pos.z + dir.z * d + side.z * o, p = hit ? P.eyePos.clone().add(v3(rand(-0.2, 0.2), -0.1, 0)) : v3(x, G.groundAt(x, z) + 0.03, z);
    tracer(from, p, [1, 0.5, 0.3], 150); { const v = p.clone().sub(from), far = v.length(), len = hit ? far - 1.2 : far; v.multiplyScalar(150 / far); for (let i = 0; i < 6; i++) { const u = i * 0.7 / far; particle({ add: true, x: lerp(from.x, p.x, u), y: lerp(from.y, p.y, u), z: lerp(from.z, p.z, u), vx: v.x, vy: v.y, vz: v.z, life: Math.max(0.05, (len - i * 0.7) / 150), size: 0.3 - i * 0.03, size1: 0.24 - i * 0.03, alpha: 0.95 - i * 0.1, color: [1, 0.42, 0.16] }); } } FX.muzzle(from, p.clone().sub(from).normalize(), 1.5); SFX.shot('mg', from);
    if (!hit) for (let i = 0; i < 9; i++) particle({ x: p.x + rand(-0.1, 0.1), y: p.y, z: p.z + rand(-0.1, 0.1), vx: rand(-0.7, 0.7) + dir.x * 1.2, vy: rand(1.6, 4.4), vz: rand(-0.7, 0.7) + dir.z * 1.2, life: rand(0.5, 0.9), size: 0.12, size1: 0.55, alpha: 0.6, grav: 7, color: [0.82, 0.86, 0.94] });
    if (d < 6) { SFX.impact(p); G.shake = Math.max(G.shake, 0.55 - d * 0.07); }
    if (hit) { P.hp = Math.max(42, P.hp - 28); P.lastHit = G.time; SFX.hurt(45, false, from); dmgIndicator(from); P.punchP += 0.12; P.punchY += rand(-0.1, 0.1); G.shake = 0.8; scrFx(7, 0.35, 0.6, 0.15); }
    if (++n >= N) { res(); return true; } }); });
  if (!live()) return; wfBlack(0.35); await S.wait(E.short ? 0.45 : 0.9);
}
/* under the truck: boots, a knee in the snow, a torch in our eyes; and while we stare at it somebody has us by the ankle from the other side */
async function wfEndTruck(E, g, T) {
  const S = E.S, w = WF, live = () => WF === w && !E.done, tx = T.v.pos.x, sd = Math.sign(g.a.pos.x - tx) || 1, f = Math.cos(T.v.yaw) > 0 ? 1 : -1, L = w.lights[0], a = g.a, m = a.m; WF.busy = true; P.locked = true;
  /* the gap between two wheels nearest to us: that is where we go out */
  const zs = [-4.1, -0.83, 3.7].map((q) => T.v.pos.z + f * q * VSCALE), zg = zs.reduce((b, q) => Math.abs(q - P.pos.z) < Math.abs(b - P.pos.z) ? q : b), kz = P.pos.z, gy = G.groundAt(tx, zg);
  const Q = { k: 0, on: false, x: tx + sd * 2.15 }, B = { k: 0, butt: 0 };
  const lamp = glow(-0.5, 0.5, -0.72, 0xfff4dc, 0.01, m.root); g.fx.push(lamp); if (g.rad) g.rad.visible = false; if (g.torch) g.torch.visible = false; if (E.short) { a.pos.x = Q.x; a.pos.z = kz; Q.on = true; }
  g.fix = (q, dt) => { const dx = Q.x - a.pos.x, dz = (Math.abs(dx) > 0.5 && Math.abs(a.pos.x - tx) < 1.8 ? a.pos.z : kz + 0.1) - a.pos.z, d = Math.hypot(dx, dz), mv = d > 0.12 && !Q.on; if (mv) { const s = Math.min(3, 0.8 + d * 2); a.pos.x += dx / d * s * dt; a.pos.z += dz / d * s * dt; a.walk += s * dt * 2.1; g.stepD += s * dt; if (g.stepD > 0.72) { g.stepD = 0; wfStep(a.pos, 1.4); } }
    a.yaw = wfLerpA(a.yaw, mv && d > 0.8 ? wfDir(dx, dz) : wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z), 1 - Math.exp(-7 * dt)); Q.k = damp(Q.k, Q.on ? 1 : 0, 5.5, dt); a.crouch = Q.k; a.pos.y = G.groundAt(a.pos.x, a.pos.z);
    poseSoldier(m, { moving: mv, speed: 2, crouch: Q.k, walk: a.walk, aim: 0, pitch: 0 }, dt); m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw, 0); if (Q.k > 0.01) { const u = Q.k; m.hips.position.y = lerp(0.95, 0.46, u); m.legL.rotation.x = 1.5 * u; m.kneeL.rotation.x = -1.5 * u; m.legR.rotation.x = 0.05 * u; m.kneeR.rotation.x = -1.62 * u; m.torso.rotation.x = -1.12 * u; m.torso.rotation.z = 0.24 * u; m.head.rotation.x = 0.95 * u; } m.head.rotation.y = 0;
    if (Q.k > 0.05) armIK(m.armL, m.elL, _wA.set(-0.34, 0.3 + 0.12 * Q.k, -0.4), -1); lamp.scale.setScalar(0.01 + 0.95 * smooth(clamp((Q.k - 0.55) / 0.35, 0, 1))); if (Q.k > 0.6) { m.root.updateMatrixWorld(true); L.at = L.at || v3(); lamp.getWorldPosition(L.at); L.at.x -= sd * 0.7; if (B.k > 0) L.at.set(P.pos.x - sd * 0.3, gy + 1.0, P.pos.z + 0.7); } };
  /* our eyes go where he comes from */
  G.lookK = 6; G.lookAt = () => v3(a.pos.x, a.pos.y + lerp(0.25, 0.72, Q.k), a.pos.z); if (!E.short) { wfHeart(true); await S.until(() => !live() || Math.hypot(Q.x - a.pos.x, kz + 0.1 - a.pos.z) < 0.2 || G.time - w.alarm.t > w.alarm.win + 2.2); if (!live()) return; await S.wait(0.35); Q.on = true; SFX.impact(a.pos); await S.wait(0.62); if (!live()) return; scrFx(1.5, 0.9, 1.35, 0.2); await S.wait(0.5); if (!live()) return; }
  wfHeart(false); subtitle(WF_RU, '여기 있다! 끌어내!', 1.7); SFX.shout(a.pos);
  /* the other one, behind us: we never saw him come */
  const h = wfGuard(tx - sd * 3.6, zg, { hush: false, blind: true, yaw: wfDir(sd, 0) }), hm = h.a.m, root = new THREE.Object3D(); G.world.add(root); const off = [P.pos.x, P.pos.y, P.pos.z], x0 = off[0], x1 = tx - sd * 3.3;
  h.fix = (q, dt) => { const b = h.a, fx = P.pos.x - sd * lerp(1.45, 1.25, B.k); b.pos.x = B.k > 0 ? damp(b.pos.x, fx, 9, dt) : Math.abs(fx - tx) > 2.4 ? fx : tx - sd * 2.4; b.pos.z = P.pos.z; b.pos.y = G.groundAt(b.pos.x, b.pos.z); b.yaw = wfDir(sd, 0); b.walk += dt * 6 * (1 - B.k); poseSoldier(hm, { moving: B.k === 0, speed: 1.4, crouch: 0.35 * (1 - B.k), walk: b.walk, aim: B.k, pitch: -0.4 }, dt); hm.root.position.copy(b.pos); hm.root.rotation.set(0, b.yaw, 0); hm.torso.rotation.x = damp(hm.torso.rotation.x, lerp(-0.8, -0.18 - 0.5 * B.butt, B.k), 25, dt); hm.head.rotation.set(lerp(0.2, -0.45, B.k), 0, 0);
    if (hm.gun && B.k > 0) { const u = smooth(B.k); hm.gun.position.set(0.05, lerp(0.34, 0.5, u) - 0.34 * B.butt, lerp(-0.26, -0.36, u) - 0.38 * B.butt); hm.gun.rotation.set(lerp(-0.5, 1.6, u) + 0.55 * B.butt, 0, 0.25 * u); hm.gun.updateMatrix(); armIK(hm.armR, hm.elR, _wA.copy(GRIP_R).applyMatrix4(hm.gun.matrix), 1); armIK(hm.armL, hm.elL, _wA.copy(GRIP_L).applyMatrix4(hm.gun.matrix), -1); } };
  await S.wait(0.3); if (!live()) return; handsSet('crawl'); P.ride = { obj: root, off }; SFX.impact(P.pos); G.shake = 0.7; const pull = (k) => { const q = Math.min(k * 3, 2.9999), i = Math.floor(q); return (i + smooth(clamp((q - i) / 0.72, 0, 1))) / 3; }; let last = 0, n = -1;
  await S.tween(E.short ? 1.0 : 1.5, (k) => { if (!live()) return; const u = pull(k), i = Math.min(2, Math.floor(k * 3)); if (i !== n) { n = i; G.shake = Math.max(G.shake, 0.55); P.punchP += 0.09; if (AU.ctx) { noiseBurst({ dur: 0.38, f: 900, f2: 380, type: 'bandpass', q: 0.6, gain: 0.8, att: 0.03, wet: 0.03 }); noiseBurst({ dur: 0.12, f: 240, gain: 0.6, wet: 0.02 }); } } off[0] = lerp(x0, x1, u); off[2] = lerp(kz, zg, smooth(clamp(k * 2.4, 0, 1))); off[1] = damp(off[1], gy, 8, 1 / 60); HANDS.t += (k - last) * 5; last = k;
    for (let j = 0; j < 1; j++) particle({ x: P.pos.x + sd * rand(0.2, 0.7), y: P.pos.y + 0.08, z: P.pos.z + rand(-0.4, 0.4), vx: rand(-0.4, 0.4), vy: rand(0.4, 1.2), vz: rand(-0.4, 0.4), life: 0.7, size: 0.07, size1: 0.25, alpha: 0.45, grav: 4, color: [0.8, 0.84, 0.9] }); }, (k) => k); if (!live()) return;
  /* turned over on to our back: a man against the sky, and the butt of his rifle */
  G.lookAt = null; handsSet(null); P.hideVM = true; scrFx(0, 1, 1, 0.3); const y0 = P.yaw, dy = angDiff(y0, wfDir(-sd, 0)) || Math.PI, p0 = P.pitch; h.a.pos.x = P.pos.x - sd * 1.45; B.k = 0.001; SFX.step(true);
  await S.tween(0.55, (k) => { if (!live()) return; const u = smooth(k); P.yaw = y0 + dy * u; P.pitch = lerp(p0, 0.62, u); G.rideRoll = Math.sin(k * Math.PI) * 0.7; B.k = Math.max(0.001, u); }, (k) => k); if (!live()) return; G.rideRoll = 0.06; await S.wait(0.22);
  await S.tween(0.13, (k) => { B.butt = k * k; }, (k) => k); if (!live()) return; SFX.impact(P.eyePos); if (AU.ctx) noiseBurst({ dur: 0.2, f: 320, f2: 90, gain: 1.4, wet: 0.05 }); G.shake = 1; scrFx(9, 0.3, 0.5, 0.08); wfBlack(0.07); await S.wait(E.short ? 0.4 : 0.8);
}
