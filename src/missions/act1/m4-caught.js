/* ================= 「늑대의 이름」: noticed =================
   A sentry who has made us out does not shout at once. He starts, brings his weapon up, and one hand goes for the radio: WF_WIN seconds
   to put him down before he keys it. A searchlight that has caught something moving stops, comes back and stands on us: lie still and it
   goes on, move and that is that. Too late, and the place decides how it ends (wfBust): machine-gun fire walking in over the snow, a
   hand round the ankle under the truck, every lamp in the yard and a ring of rifles, the hall gone dark and a torch from the catwalk,
   or the colonel himself at our door. The second time at the same place it is cut to a couple of seconds; Space ends it at once. */
const WF_WIN = 3.0, WF_SEEN = {};
/* the rest of the world goes away and there is only the heart */
function wfHeart(on) { if (WF.deaf === on) return; WF.deaf = on; duckSfx(on ? 0.3 : 1, on ? 0.35 : 0.5); if (!on) return; const w = WF; let t = 0;
  if (AU.ctx) { tone({ dur: 1.1, f: 70, f2: 38, gain: 0.55, att: 0.01, wet: 0.2, dest: AU.out }); noiseBurst({ dur: 0.5, f: 2400, f2: 300, type: 'bandpass', q: 1.2, gain: 0.25, att: 0.01, wet: 0.2 }); }
  G.updaters.push((dt) => { if (WF !== w || !w.deaf) return true; if ((t -= dt) > 0) return; t = 0.52; if (AU.ctx) { tone({ dur: 0.13, f: 58, f2: 40, gain: 0.6, wet: 0, dest: AU.out }); tone({ t: 0.17, dur: 0.12, f: 50, f2: 36, gain: 0.42, wet: 0, dest: AU.out }); } }); }
/* ---- a man ---- */
function wfSpot(g) {
  const a = g.a, first = !WF.told, late = WF.watched && WF.luck; WF.told = true; WF.alarm = { g, t: G.time, win: late ? 1.4 : WF_WIN }; a.state = 'combat'; a.alertT = G.time; a.flinch = 1; P.ghost = true; wfHeart(true);
  if (HANDS.mode === 'crawl' && !WF.busy) handsSet(null);
  hint(late ? '<b>들켰어요!</b>' : first ? '<b>들켰어요!</b> 무전기를 켜기 전에 쏘세요' : '무전기를 켜기 전에 쏘세요', 2.6);
  /* our eyes go to him, half of the way; the aiming is ours */
  const c = a.chest(v3()), dy = angDiff(P.yaw, wfDir(c.x - P.pos.x, c.z - P.pos.z)), dp = Math.atan2(c.y - P.eyePos.y, Math.hypot(c.x - P.pos.x, c.z - P.pos.z)) - P.pitch; let k0 = 0;
  if (!P.locked && !P.yawLim) WF.S.tween(0.45, (k) => { P.yaw += dy * 0.75 * (k - k0); P.pitch += dp * 0.75 * (k - k0); k0 = k; });
}
const WF_RAD = new THREE.Vector3();
/* called after the ordinary standing pose: the start, the weapon, the hand fumbling at the strap, the set at his mouth */
function wfSpotPose(g, dt) {
  const A = WF.alarm, a = g.a, m = a.m, t = G.time - A.t, st = Math.exp(-t * 5) * Math.min(1, t * 14); bend(m.torso, 'x', 0.2 * st); bend(m.head, 'x', -0.12 * st);
  if (!g.rad) { g.rad = new THREE.Mesh(vg('wfradio', () => new THREE.BoxGeometry(0.055, 0.15, 0.035)), mat('wfRadio', { color: 0x15181a, rough: 0.6 })); const an = new THREE.Mesh(vg('wfradioA', () => new THREE.CylinderGeometry(0.005, 0.005, 0.14, 5)), g.rad.material); an.position.set(0.016, 0.14, 0); g.rad.add(an); g.led = glow(0, 0.05, -0.03, 0xff3020, 0.09, g.rad); m.torso.add(g.rad); g.rad.position.set(-0.17, 0.4, -0.17); g.fx.push(g.rad); g.radAt = v3(-0.24, 0.1, -0.2); }
  const fum = clamp((t - 0.55) / 0.45, 0, 1), up = smooth(clamp((t - A.win + 0.75) / 0.6, 0, 1)); g.led.visible = t > A.win - 0.2;
  WF_RAD.set(-0.17, 0.38, -0.2); if (fum < 1) WF_RAD.lerp(_wB.set(-0.26, 0.05, -0.24), 1 - smooth(fum)); WF_RAD.x += Math.sin(t * 17) * 0.012 * fum * (1 - up); WF_RAD.y += Math.sin(t * 13.3) * 0.02 * fum * (1 - up); WF_RAD.lerp(_wB.set(-0.075, 0.57, -0.23), up);
  if (t > 0.3) { g.radAt.lerp(WF_RAD, 1 - Math.exp(-14 * dt)); armIK(m.armL, m.elL, g.radAt, -1); if (up > 0) { g.rad.position.set(g.radAt.x, g.radAt.y + 0.02, g.radAt.z - 0.03); m.head.rotation.y = damp(m.head.rotation.y, 0.2, 9, dt); } }
  if (t > A.win - 0.75 && !A.click) { A.click = 1; const s = spatial(a.pos, 9); if (AU.ctx) { noiseBurst({ dur: 0.05, f: 2600, type: 'bandpass', q: 3, gain: 0.5 * Math.max(0.25, s.g), pan: s.pan, wet: 0 }); noiseBurst({ t: 0.12, dur: 0.5, f: 1900, type: 'bandpass', q: 1.6, gain: 0.16, pan: s.pan, att: 0.02, wet: 0 }); } }
}
function wfAlarmTick() {
  const A = WF.alarm; if (!A || WF.over) return;
  if (!A.g.a.alive) { WF.alarm = null; wfHeart(false); hud.hint.classList.remove('on'); return; }
  if (!A.cov && !(WF.watched && WF.luck) && G.time - A.t > 1.7 && G.time - (WF.covT ?? -99) > 25) { A.cov = 1; const w = Object.values(WF.mates).find((q) => !q.fix && !q.aim && Math.hypot(q.a.pos.x - A.g.a.pos.x, q.a.pos.z - A.g.a.pos.z) < 32 && hasLOS(q.a.pos.clone().setY(q.a.pos.y + (q.prone ? 0.45 : 1.1)), A.g.a.chest(v3()))); if (w) { WF.covT = G.time; wfShoot(w, A.g); subtitle(w.key === 'lopez' ? '로페즈 중위' : '레예스 상병', '(속삭임) …내가 잡았다. 한 번뿐이야.', 2.2); return; } }
  if (G.time - A.t > A.win) wfBust(A.g);
}
/* ---- the drivers ----
   while the column stands in the yard (WF.watched) there is a man in every cab with the whole lane in front of him and in his mirrors: a
   sentry who drops is seen, however quiet the rifle was. Once, and only for a man who had already made us out, the driver is looking elsewhere. */
function wfDown(g) {
  const w = WF; if (w.over || w.downSeen || !wfReal() || g.lamp || g === w.pa || g === w.pb) return;
  if (w.alarm && w.alarm.g === g && !w.luck) { w.luck = true; g.a.o.old = true; w.S.later(1.1, () => WF === w && !w.over && subtitle('로페즈 중위', '(속삭임) …운전병이 딴 데를 보고 있었다. 두 번은 없어.', 2.8)); return; }
  wfCabSees(g.a.pos, '어이! 저기 사람이 쓰러졌다! 경보!', '쓰러진 병사를 트럭 운전병이 봤어요. 여기서는 쏘지 말고 트럭 밑에 숨어 지나가세요.');
}
function wfCabSees(at, cry, why) {
  const w = WF, S = w.S; if (w.downSeen || w.over) return; w.downSeen = true; w.failLine = why;
  const T = w.trucks.filter((t) => !t.gone).sort((p, q) => p.v.pos.distanceTo(at) - q.v.pos.distanceTo(at))[0], p = T ? T.v.pos : at; wfHeart(true);
  S.later(0.55, () => { if (WF !== w || w.over) return; if (T) for (const i of [0, 1, 4]) T.gl[i].visible = true; subtitle('러시아 운전병', cry, 2); SFX.shout(p);
    if (AU.ctx) { const s = spatial(p, 26), k = Math.max(0.3, s.g); for (const [t, d] of [[0.1, 0.28], [0.5, 1.5]]) for (const f of [233, 294, 349]) tone({ t, dur: d, f, type: 'sawtooth', gain: 0.13 * k, att: 0.03, pan: s.pan, wet: 0.35 }); } });
  S.later(1.7, () => { if (WF !== w || w.over) return; const U = wfUnder(P.pos), d = (g) => Math.hypot(g.a.pos.x - P.pos.x, g.a.pos.z - P.pos.z); let g = null;
    if (U && U.u < 0.1) { g = [w.k, w.n, w.d].filter((q) => q.a.alive && d(q) < 16).sort((q, r) => d(q) - d(r))[0]; if (!g) { const q = wfPosts(1, 8, 13, 1)[0]; if (q && Math.hypot(q.s.x - P.pos.x, q.s.z - P.pos.z) < 17) g = wfGuard(q.s.x, q.s.z, { hush: false, blind: true }); } if (g) w.alarm = { g, t: G.time, win: WF_WIN }; }
    wfBust(g); });
}
/* and we ourselves, out in the lane beside the trucks instead of under them */
function wfCabs(dt) {
  const w = WF, p = P.pos; if (!w.watched || w.busy || w.downSeen || !wfReal() || w.trucks.some((T) => T.i === 2 && T.goal !== null)) return;
  if (!w.checked) { w.checked = true; const b = [w.k, w.n, w.d].find((g) => !g.a.alive && !g.a.o.old); if (b) { wfDown(b); return; } } /* put down before the column came in: the drivers find him */
  const out = p.z > 2 && p.z < 43.5 && Math.abs(p.x) > 2.3 && Math.abs(p.x) < 16; w.out = clamp((w.out || 0) + (out ? dt * (P.prone > 0.6 ? 1 : 1.8) : -dt), 0, 9);
  if (w.out > 1.2 && G.time - (w.outT ?? -9) > 6) { w.outT = G.time; hint('운전병 거울에 보여요 — <b>트럭 밑으로</b>', 3); }
  if (w.out > 4.5) wfCabSees(p, '저기 바닥에 뭐가 기어간다! 경보!', '트럭 운전병이 봤어요. 트럭 밑으로 숨어서 지나가세요.');
}
/* ---- the two on their round, put down where the light comes by ----
   the lamp is worked along the field as before, only its line drifts to where he lies: within a sweep or so it runs over him. Off by the
   fence, where they go to smoke, it does not reach. A man who had already made us out is let off (the snow is quick). */
function wfInSnow(g) {
  const w = WF, L = w.lights[0], o = L && L.o; if (!L || w.over || !wfReal() || G.phaseI > 0 || Math.abs(g.a.pos.x - o.x) > o.A + L.r - 0.6) return; w.lain = w.lain || [];
  if (w.alarm && w.alarm.g === g && !w.lain.length) { w.S.later(1.1, () => WF === w && !w.over && subtitle('로페즈 중위', '(속삭임) …눈이 덮어 주길 빌어. 다음은 없어.', 2.6)); return; }
  w.lain.push(g.a.pos.clone()); if (w.lain.length > 1) return; let on = 0;
  w.S.later(1.2, () => WF === w && !w.over && op0(L) && subtitle('로페즈 중위', '(속삭임) 교신 중이던 놈들이야…! 빛까지 오면 끝이다.', 3));
  G.updaters.push((dt) => { if (WF !== w || w.over || w.downSeen || !op0(L) || G.phaseI > 1) { L.lure = undefined; return true; } L.lure = w.lain[0].z; if (w.hunt || w.black) return;
    const b = w.lain.find((q) => Math.hypot(L.c.x - q.x, L.c.z - q.z) < L.r * 0.95); on = b ? on + dt : 0; if (on > 0.3) wfLit(L, b); });
}
function wfLit(L, b) {
  const w = WF, S = w.S; w.downSeen = true; w.failLine = '탐조등이 쓰러진 순찰병을 비췄어요. “교신 끝”이라고 하고 담배를 피우러 갈 때까지 기다렸다가 쏘세요.'; L.hunt = { t: 0, mv: 0, on: 0, x: b.x, z: b.z, body: true }; w.hunt = L; wfHeart(true);
  S.later(1.1, () => { if (WF !== w || w.over) return; subtitle(WF_RU, '저기 누가 쓰러져 있다! 순찰이 당했다!', 2.2); SFX.shout(L.head.position); });
  S.later(3.1, () => { if (WF === w && !w.over) wfBust(null, L); });
}
/* ---- a light ---- */
function wfHunt(L) { if (WF.hunt || WF.over || L.hk > 0.2) return; WF.hunt = L; L.hunt = { t: 0, mv: 0, on: 0, x: P.pos.x, z: P.pos.z }; wfHeart(true); hint('빛이 돌아와요 — <b>완전히 멈추세요</b>', 3); const lo = WF.mates.lopez; if (lo && !lo.fix) wfSig(lo, 'fist', '움직이지 마!', { dur: 1.6 }); }
/* where the lamp points while it hunts: it runs on a little, checks, swings back; then it stands on us, breathing */
function wfHuntTick(L, dt) {
  const H = L.hunt; if (!H) { L.hk = Math.max(0, (L.hk || 0) - dt / 1.7); return; }
  if (H.body && !WF.over) { H.t += dt; L.hk = Math.min(1, (L.hk || 0) + dt / 0.7); return; } /* it has found the man lying there and stays on him */
  H.t += dt; if (H.t > 0.35) L.hk = Math.min(1, (L.hk || 0) + dt / 0.85); if (WF.over) { H.x = damp(H.x, P.pos.x, 5, dt); H.z = damp(H.z, P.pos.z, 5, dt); return; }
  if (!op0(L) || WF.black || P.pos.z < 58) { wfHuntEnd(L); return; }
  if (L.hk < 0.9) { H.x = P.pos.x; H.z = P.pos.z; return; } H.on += dt; const mv = P.speed > 0.3 || P.prone < 0.6 || G.time - (G.pShotT ?? -9) < 0.1; if (mv) { H.mv += dt; H.x = damp(H.x, P.pos.x, 3, dt); H.z = damp(H.z, P.pos.z, 3, dt); }
  if (H.mv > 0.35 && wfReal()) { wfBust(null, L); return; }
  if (H.on > 2.5) { subtitle(WF_RU, '…또 덤불이야!', 1.8); wfHuntEnd(L); }
}
function wfHuntEnd(L) { L.hunt = null; WF.hunt = null; L.op.a.sus = 0; if (!WF.alarm && !WF.over) wfHeart(false); }
/* ================= too late ================= */
async function wfBust(g, L, how) {
  if (WF.over) return; const S = WF.S, w = WF; WF.over = true; S.obj(''); G.objPos = null; S.obj = S.hint = () => {}; /* the run goes on under it for these seconds: it says nothing more */ document.body.classList.add('caught'); P.noFire = true; K.Space = false; const T = g && wfUnder(P.pos), at = P.pos, kind = how || (T && T.u < 0.1 && Math.hypot(g.a.pos.x - at.x, g.a.pos.z - at.z) < (WF.downSeen ? 18 : 8) ? 'truck' : at.z > 57 && G.phaseI === 0 ? 'snow' : G.phaseI < 3 || at.x < -12.3 ? 'yard' : at.x > 21.6 && at.z > -47.2 && at.z < -30.8 ? 'door' : 'hall');
  const key = kind + G.phaseI, short = !!WF_SEEN[key]; WF_SEEN[key] = true; const E = { S: { ...S }, short, done: false }; S.wait = S.until = S.say = S.use = S.reach = S.tween = () => new Promise(() => {}); /* and it goes no further: whoever was in the middle of a line stops there */
  hint('<kbd>Space</kbd> 넘기기', 6); G.updaters.push(() => { if (WF !== w || E.done) return true; if (K.Space) { E.done = true; wfBustEnd(E); return true; } });
  if (kind === 'rush') await wfEndRush(E); else if (kind === 'snow') await wfEndSnow(E, g, L || w.lights[0]); else if (kind === 'truck') await wfEndTruck(E, g, T); else await (kind === 'yard' ? wfEndYard : kind === 'hall' ? wfEndHall : wfEndDoor)(E, g);
  if (!E.done) { E.done = true; wfBustEnd(E); }
}
function wfBustEnd(E) { document.body.classList.remove('caught'); duckSfx(1, 0.3); if (WF) WF.deaf = false; hud.hint.classList.remove('on'); G.lookAt = null; G.rideRoll = 0; { const q = hud.white; q.style.transition = 'opacity .5s'; q.style.opacity = 0; } if (E.v) E.v.stop(0.4); E.S.fail(WF && WF.failLine || '발각됐습니다.'); }
const wfBlack = (sec) => { const f = $('fade'); f.style.transition = `opacity ${sec}s`; f.style.opacity = 1; };
function wfWail(E) { const w = WF; const at = v3(20, 12, -36), v = E.v = airVoice('base-siren', { ref: 170, wet: 0.35, gain: 0.8 }); /* as 잠룡's scramble has it */ if (v) G.updaters.push(() => { if (v.dead) return true; if (WF !== w || G.mode === 'menu') { v.stop(0.2); return true; } v.at(at); }); else if (AU.ctx) for (let t = 0; t < 6; t += 3) tone({ t, dur: 3, f: 300, f2: 450, type: 'triangle', gain: 0.1, att: 0.5, wet: 0.6 }); }
/* the snow: the light on us, the siren, and a belt of tracer from the tower that walks in over the field */
async function wfEndSnow(E, g, L) {
  const S = E.S, w = WF, H = L.head.position, from = v3(), live = () => WF === w && !E.done; if (!L.hunt) { L.hunt = { t: 0.4, mv: 0, on: 0, x: P.pos.x, z: P.pos.z }; WF.hunt = L; } if (E.short) L.hk = Math.max(L.hk || 0, 0.8);
  L.hot = 1; wfHeart(false); subtitle(WF_RU, g ? '눈밭에 침입자! 비춰! 쏴!' : w.downSeen ? '저기 또 있다! 움직인다! 쏴!' : '움직였다! 사람이다! 쏴!', 1.8); if (g) SFX.shout(g.a.pos); await S.wait(E.short ? 0.1 : 0.75); if (!live()) return;
  wfWail(E);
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
/* ================= the yard, the hall, the door =================
   what the three share: a lamp over the place, men who come out from behind something and stop with their weapons on us */
function wfKey(x, y, z, col, dist) { const o = new THREE.Object3D(); o.position.set(x, y, z); G.world.add(o); if (!(G.spareLamps || []).length && WF.weldH) { const l = WF.weldL; l.color.set(col); l.distance = dist; l.decay = 1.1; WF.weldKey = 0; o.position.copy(WF.weldH.position.set(x, y, z)); return { o: WF.weldH, l, set: (v) => { WF.weldKey = v; } }; } const l = (G.spareLamps || []).length ? hostLamp(o, col, 0, dist, 1.1, 0, 0, 0) : { userData: {} }; return { o, l, set: (v) => { l.userData.I = v; } }; }
/* held where we are, so that the head can go over to one side (G.rideRoll) */
function wfPin() { const o = new THREE.Object3D(); G.world.add(o); P.ride = { obj: o, off: [P.pos.x, P.pos.y, P.pos.z] }; }
const wfOpen = (x, z, r = 0.42) => { const y = G.groundAt(x, z), q = v3(x, y, z); return !moveCircle(q, 0, 0, r, y, 1.8); };
function wfClear(a, b) { const d = v3().subVectors(b, a), n = d.length(); d.y = 0; d.normalize(); for (let i = 0; i <= n; i += 0.4) if (!wfOpen(a.x + d.x * i, a.z + d.z * i, 0.36)) return false; return true; }
/* places round us with a clear line to our face, spread as evenly as the yard allows, each with somewhere out of our sight to come from */
function wfPosts(n, r0, r1, front = 0) { /* front: this many of them where we are looking */
  const eye = P.eyePos.clone(), all = [], base = P.yaw; for (let i = 0; i < 24; i++) { const b = base + i * TAU / 24, dx = -Math.sin(b), dz = -Math.cos(b); for (let r = r0; r <= r1; r += 1.1) { const p = v3(P.pos.x + dx * r, 0, P.pos.z + dz * r); p.y = G.groundAt(p.x, p.z); if (!wfOpen(p.x, p.z) || !hasLOS(eye, v3(p.x, p.y + 1.35, p.z))) continue;
    let s = null; for (const [k, l] of [[0, 6], [0.7, 6], [-0.7, 6], [0, 4], [1.2, 5], [-1.2, 5], [1.5, 7], [-1.5, 7], [0, 10], [0.6, 10], [-0.6, 10], [1.1, 11], [-1.1, 11], [0.3, 14], [-0.3, 14]]) { const q = v3(p.x - Math.sin(b + k) * l, 0, p.z - Math.cos(b + k) * l); q.y = G.groundAt(q.x, q.z); if (wfClear(q, p) && (hiddenFromView(q) || !hasLOS(eye, v3(q.x, q.y + 1.2, q.z)))) { s = q; break; } } if (s) { all.push({ p, s, b, r }); break; } } }
  const out = []; while (out.length < n && all.length) { let bi = 0, bs = -1; all.forEach((c, i) => { if (out.length < front && Math.abs(angDiff(c.b, base)) > 0.75) return; const m = out.length ? Math.min(...out.map((o) => Math.hypot(o.p.x - c.p.x, o.p.z - c.p.z))) : 9 - Math.abs(angDiff(c.b, base)); if (m > bs) { bs = m; bi = i; } }); if (out.length && bs < 1.6) { if (out.length < front) { front = 0; continue; } break; } out.push(all.splice(bi, 1)[0]); } return out;
}
/* a rifleman of this scene: runs in along pts, plants his feet, brings the weapon up; the lamp on it is in our eyes. o: { y, low, sp, delay } */
function wfGunman(x, z, pts, o = {}) {
  const g = o.g || wfGuard(x, z, { hush: false, blind: true, y: o.y, yaw: wfDir(P.pos.x - x, P.pos.z - z) }), a = g.a, m = a.m, M = { g, a, i: 0, up: 0, on: false, butt: 0, bk: 0, kick: 0, t: -(o.delay || 0), lamp: glow(...(m.muzzle ? m.muzzle.position.clone().add(v3(0, 0, -0.1)).toArray() : [0, 0.02, -0.72]), 0xfff2d8, 0.01, m.muzzle ? m.muzzle.parent : m.root), lvl: { a, aim: null, sig: null }, eye: { a: { alive: true, chest: (q) => q.copy(P.eyePos).setY(P.eyePos.y - 0.12) } }, there: () => M.i >= pts.length }; g.fx.push(M.lamp); let v = 0; const lag = rand(3.5, 6), sway = rand(0, 6);
  g.fix = (q, dt) => { M.t += dt; const p = M.t > 0 && pts[M.i]; let mv = false; if (p) { const dx = p[0] - a.pos.x, dz = p[1] - a.pos.z, d = Math.hypot(dx, dz), last = M.i === pts.length - 1; if (d < 0.14) M.i++; else { v = damp(v, last ? Math.min(o.sp || 4, 0.7 + d * 2.4) : o.sp || 4, 5, dt); const s = Math.min(d, v * dt); a.pos.x += dx / d * s; a.pos.z += dz / d * s; mv = true; a.yaw = wfLerpA(a.yaw, last && d < 1.6 ? wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z) : wfDir(dx, dz), 1 - Math.exp(-9 * dt)); g.stepD += s; a.walk += s * 2.1; if (g.stepD > 0.85) { g.stepD = 0; if (o.y || G.phaseI >= 3) wfBoot(a.pos, 0.8); else wfStep(a.pos, 1.5); } } } else v = 0;
    a.pos.y = o.y ?? G.groundAt(a.pos.x, a.pos.z); if (!mv && M.t > 0) a.yaw = wfLerpA(a.yaw, wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z), 1 - Math.exp(-7 * dt)); M.up = damp(M.up, mv ? 0.25 : 1, lag, dt); M.kick = Math.max(0, M.kick - dt * 6); const ey = P.eyePos, pt = Math.atan2(ey.y - a.pos.y - 1.4, Math.hypot(ey.x - a.pos.x, ey.z - a.pos.z));
    poseSoldier(m, { moving: mv, speed: v, crouch: o.low && !mv ? 0.9 * M.up : 0, walk: a.walk, aim: M.up, pitch: pt * M.up + Math.sin(G.time * 1.3 + sway) * 0.008 }, dt); m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw, 0); bend(m.torso, 'x', 0.12 * M.kick); m.head.rotation.y = 0; if (!M.bk) { M.lvl.aim = !mv && M.t > 0 ? M.eye : null; wfLevel(M.lvl, dt); } /* down the barrel, into our eyes */
    if (M.bk > 0 && m.gun) { const u = smooth(M.bk), B = M.butt; m.torso.rotation.x = lerp(m.torso.rotation.x, -0.12 - 0.42 * B, u); m.torso.rotation.y = lerp(0, 0.45 - 0.75 * B, u); m.gun.position.set(0.1 - 0.06 * B, lerp(0.42, 0.56, u) - 0.1 * B, lerp(-0.26, -0.2, u) - 0.42 * B); m.gun.rotation.set(lerp(0, 1.35, u) + 0.4 * B, 0, 0.3 * u); m.gun.updateMatrix(); armIK(m.armR, m.elR, _wA.copy(GRIP_R).applyMatrix4(m.gun.matrix), 1); armIK(m.armL, m.elL, _wA.copy(GRIP_L).applyMatrix4(m.gun.matrix), -1); }
    const k = M.on ? 1 : 0; M.lk = damp(M.lk || 0, k, 26, dt); M.lamp.visible = M.lk > 0.02; M.lamp.scale.setScalar(0.01 + (o.lamp || 0.85) * M.lk * (0.94 + 0.06 * Math.sin(G.time * 23 + sway)) + 1.5 * M.kick); M.lamp.material.color.setRGB(1, 0.95 - 0.35 * M.kick, 0.85 - 0.6 * M.kick); if (M.beam) wfBeamTo(M); };
  return M;
}
function wfClick(p, g = 1) { if (!AU.ctx) return; const s = spatial(p, 12); noiseBurst({ dur: 0.03, f: 3400, type: 'bandpass', q: 4, gain: 0.55 * g * Math.max(0.3, s.g), pan: s.pan, wet: 0.35 }); }
/* our two: nothing to be done; the muzzles go down, the hands come up */
function wfYield(w) { const a = w.a; w.path = null; w.sig = null; w.aim = null; let t = 0; w.fix = (q, dt) => { const f = w.f; t += dt; if (!w.dl) { w.dl = true; wfTake(f); } f.v = 0; f.rate = 4; f.hands = 5; f.yaw = a.yaw; f.p.copy(a.pos); f.q = w.prone ? { rx: -1.47, up: 0.19, hx: 0.7 } : { ...DLP.knee, tx: -0.02, hx: -0.05 }; if (!w.prone) { f.L = t > 0.45 ? [-0.34, 0.72, -0.12] : [-0.24, 0.2, -0.3]; f.R = t > 0.6 ? [0.35, 0.7, -0.1] : [0.24, 0.2, -0.3]; wfGun(f, [0.05, 0.05, -0.2], [-1.35, 0, 0.35], dt); } dlPose(f, dt); }; }
/* everybody who has us in his sights fires at once; who(): the men doing it. We go down over T seconds */
async function wfVolley(E, who, T, live) {
  let n = 0, tn = 0; const t1 = G.time; let sees = who(); wfPin(); await new Promise((res) => { G.updaters.push((dt) => { if (!live()) { res(); return true; } const u = (G.time - t1) / T; if (u >= 1) { res(); return true; } P.crouchOn = u > 0.35; G.rideRoll = 0.3 * smooth(clamp((u - 0.3) / 0.7, 0, 1)); if ((tn -= dt) > 0 || !sees.length) return; tn = 0.028; if (n % 8 === 7) { const q = who(); if (q.length) sees = q; } const m = sees[n % sees.length], from = v3(); (m.a.m.muzzle || m.a.m.root).getWorldPosition(from); const e = P.eyePos, hit = n % 8 === 5, to = hit ? e.clone().add(v3(0, -0.25, 0)) : v3(e.x + rand(-0.9, 0.9), e.y + rand(-0.8, 0.4), e.z + rand(-0.9, 0.9)); m.kick = 1;
      const d = to.clone().sub(from).normalize(); tracer(from, hit ? to : to.clone().addScaledVector(d, 5), [1, 0.6, 0.32], 190); FX.muzzle(from, d, 1.2); SFX.shot(n % 3 ? 'enemy' : 'mg', from); if (!hit) { const q = v3(to.x + d.x * 1.4, 0, to.z + d.z * 1.4); q.y = G.groundAt(q.x, q.z); for (let i = 0; i < 4; i++) particle({ x: q.x, y: q.y + 0.04, z: q.z, vx: rand(-0.8, 0.8), vy: rand(1.4, 3.6), vz: rand(-0.8, 0.8), life: 0.6, size: 0.1, size1: 0.5, alpha: 0.55, grav: 7, color: [0.82, 0.86, 0.94] }); }
      else { P.hp = Math.max(42, P.hp - 16); P.lastHit = G.time; SFX.hurt(40, false, from); dmgIndicator(from); P.punchP += rand(-0.02, 0.12); P.punchY += rand(-0.14, 0.14); G.shake = 0.9; if (u > 0.45) scrFx(9 * u, 0.4, 0.75, 0.1); } n++; if (u > 0.72 && !E.blk) { E.blk = 1; wfBlack(0.3); } }); });
}
/* the yard: the lamps come on bank after bank until there is no dark left to be in, boots from every side, one breath, and the whole ring fires */
async function wfEndYard(E, g) {
  const S = E.S, w = WF, sh = E.short, live = () => WF === w && !E.done, L = w.lights[0], p0 = P.pos.clone(); P.locked = true; const back = w.black;
  const key = wfKey(p0.x - Math.sin(P.yaw) * 4, p0.y + 8, p0.z - Math.cos(P.yaw) * 4, 0xf2f4ff, 40); SFX.shout(g ? g.a.pos : p0); subtitle(WF_RU, '마당이다! 불 켜! 전부 다!', 1.6); await S.wait(sh ? 0.15 : 0.95); if (!live()) return;
  const men = [], posts = wfPosts(sh ? 6 : 8, 6, 12, 4), banks = WFM.flood.map((q) => ({ q, d: Math.hypot(q[0] - p0.x, q[2] - p0.z) })).sort((a, b) => a.d - b.d).slice(0, 8), spr = []; wfHeart(false);
  /* the generator takes the load, then one contactor after another */
  const bank = (i) => { const [x, y, z] = banks[i].q, s = glow(x, y - 0.1, z + (y > 9 && z > 40 ? -0.3 : 0.3), 0xf4f6ff, 0.1); spr.push([s, G.time, 4.6]); if (i === 0) { if (back) wfPower(true); if (G.nvg) { G.nvg = false; S.white(sh ? 0.35 : 0.6); } } key.set((op0(L) && G.phaseI < 3 ? 0.5 : 1) * (3 + 10 * (i + 1) / banks.length)); if (AU.ctx) { const a = spatial(v3(x, y, z), 22), k = Math.max(0.35, a.g); tone({ dur: 0.16, f: 96, f2: 46, gain: 0.9 * k, pan: a.pan, wet: 0.35 }); noiseBurst({ dur: 0.06, f: 2300, type: 'bandpass', q: 1.4, gain: 0.7 * k, pan: a.pan, wet: 0.4 }); tone({ t: 0.05, dur: 1.4, f: 100, type: 'sawtooth', gain: 0.018 * k, pan: a.pan, wet: 0.2 }); } G.shake = Math.max(G.shake, 0.12); };
  G.updaters.push(() => { if (WF !== w) return true; for (const [s, t, z] of spr) { const u = G.time - t; s.scale.setScalar(z * (u < 0.05 ? 0.5 : u < 0.11 ? 0.2 : Math.min(1, 0.35 + u * 2.6))); } });
  if (op0(L) && G.phaseI < 3) { L.hunt = { t: 0.4, mv: 0, on: 0, x: L.c.x, z: L.c.z }; w.hunt = L; w.dim = 0.3; /* the yard's own lamps are on as well: snow, not a white sheet */ } for (const T of w.trucks) for (const i of [0, 1, 4]) if (T.gl[i]) T.gl[i].visible = true;
  posts.forEach((q, i) => { const M = () => { if (!live()) return; const m = wfGunman(sh ? q.p.x : q.s.x, sh ? q.p.z : q.s.z, [[q.p.x, q.p.z]], { low: i % 3 === 1, sp: rand(3.7, 4.6), delay: sh ? 0 : 0.25 * i % 0.9 }); m.on = sh; men.push(m); }; S.later(sh ? 0.02 * i : 0.12 + i * 0.13, M); });
  for (let i = 0; i < banks.length; i++) { bank(i); await S.wait(sh ? 0.07 : i < 2 ? 0.34 : 0.17); if (!live()) return; }
  const mates = Object.values(w.mates); for (const q of mates) { q.path = null; q.sig = null; } if (!sh) S.later(0.2, () => live() && subtitle('로페즈 중위', '…멈춰. 총 들지 마.', 1.5));
  /* they arrive one by one: a lamp in the face, a voice from another side each time */
  const cry = ['움직이지 마!', '손 들어! 손!', '셋이다! 세 놈이야!', '총 버려!']; let c = 0; const t0 = G.time; for (const m of men) m.said = false; await S.until(() => { if (!live()) return true; for (const m of men) if (!m.said && m.there()) { m.said = true; m.on = true; wfClick(m.a.pos); SFX.shout(m.a.pos); if (c < cry.length && !(c % 2 && sh)) subtitle(WF_RU, cry[c], 1.3); c++; } return men.every((m) => m.said) || G.time - t0 > (sh ? 0.3 : 3.4); }); if (!live()) return; for (const q of mates) wfYield(q);
  if (!sh) { await S.wait(0.5); if (!live()) return; wfHeart(true); await S.wait(1.35); if (!live()) return; subtitle('러시아 장교', '…쏴.', 1); await S.wait(0.75); if (!live()) return; wfHeart(false); }
  const gs = men.filter((m) => m.there() || hasLOS(m.a.chest(v3()), P.eyePos)); await wfVolley(E, () => gs, sh ? 0.7 : 1.35, live);
  if (!live()) return; if (!E.blk) wfBlack(0.2); wfHeart(false); if (AU.ctx) for (let i = 0; i < 3; i++) S.later(0.25 + i * 0.16, () => SFX.shot('enemy', p0.clone().add(v3(6, 1, 5)))); await S.wait(sh ? 0.4 : 1.1);
}
/* a shaft from a torch to our face */
function wfBeamTo(M) { const b = M.beam, p = M.lamp.getWorldPosition(b.position); _wB.copy(P.pos); _wB.x += M.bx; _wB.z += M.bz; _wB.y += 0.1; const d = p.distanceTo(_wB); b.lookAt(_wB); b.scale.set(0.7, 0.7, -d); b.visible = M.lk > 0.05; }
function wfBeam(M) { const b = M.beam = new THREE.Mesh(vg('wfbeam'), MATS.wfBeam); b.renderOrder = 4; b.frustumCulled = false; G.world.add(b); (G.noAO = G.noAO || []).push(b); M.g.fx.push(b); const s = rand(0, TAU); M.bx = Math.cos(s) * 1.5; M.bz = Math.sin(s) * 1.5; } /* each on the floor beside us, crossing */
/* the hall: the arc stops, the lamps go, nothing at all; steps on the grating over us, a torch, two more; and something small comes down off the rail */
async function wfEndHall(E, g) {
  const S = E.S, w = WF, sh = E.short, live = () => WF === w && !E.done; P.locked = true; w.weldDead = true; SFX.shout(g ? g.a.pos : P.pos); subtitle(WF_RU, '불 꺼! 안에 누가 있다!', 1.5);
  if (AU.ctx) for (const [t, x, z] of [[0.18, 14, -31.5], [0.34, 14, -29.2], [0.5, 17, -38.4]]) { const s = spatial(v3(x, 0.4, z), 9); noiseBurst({ t, dur: 0.22, f: 700, f2: 380, type: 'bandpass', q: 3, gain: 0.6 * s.g, pan: s.pan, wet: 0.35 }); } await S.wait(sh ? 0.3 : 1.15); if (!live()) return;
  /* row by row to nothing */
  const dark = (k) => { if (AU.ctx) { tone({ dur: 0.2, f: 88, f2: 40, gain: 0.9, wet: 0.5 }); noiseBurst({ dur: 0.07, f: 1500, type: 'bandpass', q: 1.5, gain: 0.6, wet: 0.5 }); } scrFx(0, 1 - 0.3 * k, 1 - 0.62 * k, 0.05); if (k && w.bulkL) w.bulkL.userData.I = 0; }; if (!sh) { WFM.lit.forEach((o, i) => { if (i % 2) o.visible = false; }); dark(0.5); await S.wait(0.42); if (!live()) return; } WFM.lit.forEach((o) => { o.visible = false; }); if (w.offL) w.offL.userData.I = 0; G.nvg = false; dark(1); wfHeart(true);
  const xs = []; for (let x = -1.4; x <= 15.4; x += 0.7) if (hasLOS(P.eyePos, v3(x, WFH.cat + 1.3, -50.55))) xs.push(x); const near = (x) => xs.length ? xs.reduce((b, q) => Math.abs(q - x) < Math.abs(b - x) ? q : b) : null, men = [], px = clamp(P.pos.x, 1, 13), up = [...new Set([px + 0.6, px - 4.6, px + 5].map(near).filter((x) => x !== null))]; for (const x of up) men.push(wfGunman(x + (men.length ? 0 : 1.6), -50.55, men.length ? [] : [[x, -50.55]], { y: WFH.cat, sp: 1.1, lamp: 1.7, delay: 0.7 }));
  for (const q of wfPosts(5 - men.length, 5, 10)) { men.push(wfGunman(q.p.x, q.p.z, [], { lamp: 1.2 })); } for (const m of men) wfBeam(m); if (!men.length) { await S.wait(0.6); return; }
  await S.wait(sh ? 0.25 : 2.6); if (!live()) return; const M = men[0], key = wfKey(P.pos.x, 2.6, P.pos.z, 0xfff0d4, 11), kd = v3(M.a.pos.x - P.pos.x, 0, M.a.pos.z - P.pos.z).normalize(); key.o.position.addScaledVector(kd, 1.6); G.lookK = 7; G.lookAt = () => M.lamp.getWorldPosition(_wB.clone());
  M.on = true; key.set(9); wfClick(M.a.pos, 1.6); if (w.bulkO) { w.bulkO.position.set(M.a.pos.x + 0.8, 7.4, -50.7); w.bulkL.userData.I = 11; w.bulkL.distance = 14; dark(0); } /* the one lamp behind them: men against the wall */ scrFx(0, 0.9, 0.95, 0.06); wfHeart(false); await S.wait(sh ? 0.15 : 0.95); if (!live()) return; for (const m of men.slice(1)) { m.on = true; wfClick(m.a.pos, 1.4); await S.wait(sh ? 0.05 : rand(0.16, 0.34)); if (!live()) return; }
  subtitle(WF_RU, '거기 있군.', 1.3); await S.wait(sh ? 0.3 : 1.2); if (!live()) return;
  /* it is let go over the rail, turns in the light, rings on the concrete and rolls to us */
  const f = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), a = M.a.chest(v3()).addScaledVector(kd, -0.55), end = v3(P.pos.x + f.x * 1.35, 0, P.pos.z + f.z * 1.35); if (!wfOpen(end.x, end.z, 0.1)) end.set(P.pos.x + kd.x * 0.75, 0, P.pos.z + kd.z * 0.75); const b1 = end.clone().addScaledVector(kd, 1.2), can = new THREE.Group(), D = mat('wfBinD', {}), tl = Math.max(0.55, Math.sqrt(2 * Math.max(0.6, a.y) / 9.8)); mk(can, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 14), mat('wfSteel', {}), 0, 0, 0); for (const y of [-0.055, 0.055]) mk(can, new THREE.CylinderGeometry(0.036, 0.036, 0.022, 6), D, 0, y, 0); mk(can, boxGeo(0.012, 0.09, 0.014), D, 0.036, 0.02, 0); G.world.add(can); can.position.copy(a);
  if (AU.ctx) { const s = spatial(a, 10); tone({ dur: 0.05, f: 4200, f2: 3600, gain: 0.12 * Math.max(0.4, s.g), pan: s.pan, wet: 0.4 }); } const ring = (k) => { if (!AU.ctx) return; const s = spatial(can.position, 8); for (const q of [2100, 3370, 5140]) tone({ dur: 0.22, f: q * rand(0.97, 1.03), f2: q, gain: 0.16 * k * Math.max(0.4, s.g), pan: s.pan, wet: 0.45 }); noiseBurst({ dur: 0.05, f: 2600, type: 'bandpass', q: 1, gain: 0.5 * k, pan: s.pan, wet: 0.3 }); }; G.lookK = 11; G.lookAt = () => can.position.clone();
  await S.tween(tl, (k) => { can.position.set(lerp(a.x, b1.x, k), lerp(a.y, 0.04, k * k), lerp(a.z, b1.z, k)); can.rotation.set(k * 9, 0, k * 5); }, (k) => k); if (!live()) return; ring(1); if (!sh) subtitle('레예스 상병', '섬광탄—!', 0.9); let bn = 0; await S.tween(0.62, (k) => { const h = k < 0.45 ? Math.sin(k / 0.45 * Math.PI) * 0.22 : k < 0.7 ? Math.sin((k - 0.45) / 0.25 * Math.PI) * 0.06 : 0; if ((k > 0.45 && bn < 1) || (k > 0.7 && bn < 2)) { bn++; ring(0.5 / bn); } can.position.lerpVectors(b1, end, 1 - (1 - k) ** 2); can.position.y = 0.036 + h; can.rotation.set(Math.PI / 2, 0, 9 + k * 11); }, (k) => k); if (!live()) return; await S.wait(sh ? 0.1 : 0.42); if (!live()) return;
  { const q = hud.white; q.style.transition = 'none'; q.style.opacity = 1; } G.shake = 1.2; scrFx(12, 0.2, 1.6, 0.02); if (AU.ctx) { noiseBurst({ dur: 0.35, f: 6000, gain: 1.6, wet: 0.5, dest: AU.out }); tone({ dur: 0.3, f: 70, f2: 28, gain: 1.4, wet: 0, dest: AU.out }); tone({ t: 0.05, dur: 3.2, f: 3150, f2: 3120, gain: 0.16, att: 0.02, wet: 0, dest: AU.out }); } duckSfx(0.06, 0.1); await S.wait(sh ? 0.25 : 0.6); if (!live()) return; wfBlack(sh ? 0.3 : 1.0); await S.wait(sh ? 0.4 : 1.7);
}
/* the store and the office: he does not shout. The door comes in, two men with it, and he after them in his own time */
async function wfEndDoor(E, g) {
  const S = E.S, w = WF, sh = E.short, live = () => WF === w && !E.done, { V, A } = w.staff, off = P.pos.z > -39, D = off ? v3(22.2, 0, -34) : v3(22.0, 0, -43.4), dr = off ? WFH.od : WFH.sd, H = w.hall; w.busy = true; P.locked = true; if (HANDS.mode) handsSet(null); wfHeart(true);
  /* whatever he was doing, he leaves it */
  for (const f of [V, A]) { f.wn = (f.wn || 0) + 1; f.wt = undefined; f.v = 0; f.L = f.R = null; f.look = null; f.q = { hy: 0.95, tx: 0.02 }; f.rate = 4; } V.gun.visible = false; if (!off && !sh) { V.look = () => v3(23, 1.2, -42.8); subtitle(WF_COL, '…안에 누구냐.', 1.6); } else if (off) subtitle(WF_RU, '여기다! 사무실에 있다!', 1.5);
  if (off) { V.off = false; V.m.root.visible = true; V.p.set(20.2, 0, -39.4); V.yaw = Math.PI; } const wx = off ? 19.9 : 20.3, wz = off ? -38.2 : -42.0, out = V.p.x > 21.3; const vw = (async () => { if (off) return; if (out) { await dlWalk(S, V, 22.2, -34, 2.2); await dlWalk(S, V, 20.4, -34.6, 2.2); } await dlWalk(S, V, wx, wz, Math.hypot(wx - V.p.x, wz - V.p.z) > 3 ? 2.1 : 1.2, wfDir(1, -0.6)); })(); if (!off) dlWalk(S, A, 19.2, -40.6, 1.4, wfDir(0.6, -1));
  await S.wait(sh ? 0.15 : 1.7); if (!live()) return;
  /* two places on the way from the door to us, one each side of the line, and his own between them */
  const near = Math.hypot(D.x - P.pos.x, D.z - P.pos.z) < 2.1, Q = near ? v3(24.1, P.pos.y, off ? -33.7 : -42.3) : P.pos.clone(); /* too close to the door: it throws us back */
  const u = v3(D.x - Q.x, 0, D.z - Q.z), dd = u.length(); u.normalize(); const side = (s) => { for (const r of [1.45, 1.7, 1.25, 2.1]) for (const k of [0.75, 1.0, 0.5, 1.3]) { const c = Math.cos(k * s), n = Math.sin(k * s), x = Q.x + (u.x * c - u.z * n) * r, z = Q.z + (u.x * n + u.z * c) * r; if (x > 22 && wfOpen(x, z, 0.3) && Object.values(w.mates).every((q) => Math.hypot(q.a.pos.x - x, q.a.pos.z - z) > 0.6)) return [x, z]; } return [D.x + 0.2, D.z + 0.4 * s]; };
  const gz = off ? [-36.6, -31.9] : [-46.4, -47.2], s1 = side(1), s2 = side(-1), own = off && H.off && H.off.a.alive && !H.off.body, g1 = own ? wfGunman(0, 0, [s1], { g: H.off, sp: 1.6, lamp: 1.1 }) : wfGunman(19.9, gz[0], [[20.7, D.z], [D.x, D.z], s1], { sp: 3.4, lamp: 1.1 }), g2 = wfGunman(19.4, gz[1], [[20.5, D.z], [D.x, D.z], s2], { sp: 3.2, lamp: 1.1, delay: 0.55 });
  if (H.walk) H.walk.o.blind = true; G.lookK = 6; G.lookAt = () => v3(D.x - 0.3, 1.45, D.z); await S.wait(sh ? 0.25 : 0.55); if (!live()) return; wfHeart(false); const key = wfKey(20.6, 2.1, D.z, 0xffdca8, 10); key.set(16); if (w.bulkL) w.bulkL.userData.I = 0;
  if (near) { const p0 = P.pos.clone(); G.shake = 1; P.punchP -= 0.16; if (!off) SFX.impact(P.eyePos); S.tween(0.42, (k) => { if (live()) P.pos.lerpVectors(p0, Q, 1 - (1 - k) ** 2); }, (k) => k); } if (dr.k < 0.6) { dr.swing(S, 1, 0.2); if (AU.ctx) { noiseBurst({ dur: 0.18, f: 900, f2: 200, gain: 1.5, wet: 0.35 }); tone({ dur: 0.16, f: 110, f2: 48, gain: 1.1, wet: 0.3 }); noiseBurst({ t: 0.2, dur: 0.1, f: 1500, gain: 0.8, wet: 0.35 }); } G.shake = 0.8; for (let i = 0; i < 22; i++) particle({ x: 21.7, y: rand(0.2, 2), z: D.z + rand(-0.5, 0.5), vx: rand(0.6, 2.6), vy: rand(-0.2, 0.8), vz: rand(-0.6, 0.6), life: 1.1, size: 0.06, size1: 0.3, alpha: 0.3, grav: 1.2, color: [0.6, 0.55, 0.48] }); }
  g1.on = g2.on = true; SFX.shout(D); subtitle(WF_RU, '움직이지 마! 총 버려!', 1.6); for (const q of Object.values(w.mates)) S.later(rand(0.25, 0.7), () => live() && wfYield(q)); await S.until(() => !live() || (g1.there() && g2.there()) || G.time - (E.t0 = E.t0 || G.time) > 3.2); if (!live()) return; P.hideVM = true; if (AU.ctx) { noiseBurst({ dur: 0.09, f: 1200, gain: 0.8, wet: 0.2 }); noiseBurst({ t: 0.12, dur: 0.06, f: 2300, type: 'bandpass', q: 2, gain: 0.5, wet: 0.2 }); } /* our rifle on the floor */
  /* his boots, unhurried; he stands and looks at us for as long as he likes */
  const at = Math.max(0.3, dd - 2.0), vx = Q.x + u.x * Math.min(dd + 0.2, Math.max(2.0, dd - at)), vz = Q.z + u.z * Math.min(dd + 0.2, Math.max(2.0, dd - at)); if (sh) { V.p.set(20.5, 0, D.z); V.yaw = wfDir(1, 0); } else await vw; if (!live()) return; if (!off && w.offH) { w.offH.position.set(P.pos.x + 0.2 * u.x, 2.1, P.pos.z + 0.2 * u.z); w.offL.userData.I = 2.6; w.offL.distance = 4.5; } /* what their torches throw back off the walls, on his face */ V.look = () => P.eyePos; V.L = [-0.1, 0.02, 0.15]; V.R = [0.1, 0.02, 0.15]; G.lookK = 4; G.lookAt = () => dlHead(V); if (off && !sh) await dlWalk(S, V, 20.3, -34.6, 1.6); if (!sh) await dlWalk(S, V, 20.7, D.z, 1.3); if (!live()) return; await dlWalk(S, V, vx, vz, sh ? 2.2 : 1.2, wfDir(P.pos.x - vx, P.pos.z - vz)); if (!live()) return;
  if (!sh) { V.q = { hy: 0.95, tx: -0.06, hz: 0 }; await S.wait(0.9); if (!live()) return; subtitle(WF_COL, '…풀이 걸어 들어왔군.', 1.9); await S.wait(2.0); if (!live()) return; subtitle(WF_RU, '쏩니까, 대령님?', 1.2); await S.wait(1.5); if (!live()) return; }
  subtitle(WF_COL, '살려 둬. 물어볼 게 있다.', 2.2); await S.wait(sh ? 0.7 : 1.9); if (!live()) return; V.look = null; const y0 = V.yaw; S.tween(0.8, (k) => { V.yaw = y0 + Math.PI * 0.92 * k; }); V.L = null; V.R = null; await S.wait(sh ? 0.1 : 0.5); if (!live()) return;
  /* the other end of the rifle */
  G.lookK = 9; G.lookAt = () => dlHeadOf(g1.a); g1.on = false; await S.tween(sh ? 0.25 : 0.42, (k) => { g1.bk = k; }); if (!live()) return; await S.wait(0.1); await S.tween(0.12, (k) => { g1.butt = k * k; }, (k) => k); if (!live()) return; SFX.impact(P.eyePos); if (AU.ctx) noiseBurst({ dur: 0.2, f: 320, f2: 90, gain: 1.4, wet: 0.05 }); G.shake = 1; G.lookAt = null; P.punchY += 0.4; wfPin(); G.rideRoll = 0.5; scrFx(9, 0.3, 0.5, 0.08); wfBlack(0.09); if (!sh) for (let i = 0; i < 4; i++) S.later(0.5 + i * 0.52, () => live() && wfBoot(v3(21 - i, 0, D.z), 1.4)); await S.wait(sh ? 0.4 : 2.2);
}
const dlHeadOf = (a) => a.m.head.getWorldPosition(v3());
