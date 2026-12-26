/* ================= 「늑대의 이름」: going in =================
   Three Marines, no radio, hands instead of voices. WF holds the whole of it for one run of the mission:
     mates   로페즈 and 레예스, moved and posed here (flat on the snow, at a crouch, down on a knee, signalling, choking, dragging)
     guards  their sentries: routes, cigarettes, torches; what they notice is worked out here (wfSee), not by the soldier AI
     lights  the searchlight       trucks  the KamAZ column we crawl under
   One man noticing gives three seconds to stop him; what that looks like, and the endings, are in m4-caught.js */
let WF = null;
const WF_SAY = '로페즈 중위 (손짓)', WF_RU = '러시아 병사', wfReal = () => !G.testMode || window.__wfReal;
function wfInit(S) {
  WF = { S, mates: {}, guards: [], lights: [], trucks: [], bodies: [], prone: 0, flat: false, alarm: null, still: 0, auto: false, dark: [], over: false, hush: 0, tok: G.token };
  G.updaters.push((dt) => { if (!WF || WF.tok !== G.token || G.S !== WF.S) return true; wfTick(dt); });
}
const wfDir = (x, z) => Math.atan2(-x, -z), wfLerpA = (a, b, k) => a + angDiff(a, b) * k;
/* a boot in dry snow, heard from where it falls */
function wfStep(p, g = 1) { if (!AU.ctx) return; const s = spatial(p, 4.5); if (s.g < 0.03) return; noiseBurst({ dur: 0.1, f: rand(1300, 1900), type: 'bandpass', q: 0.9, gain: 0.5 * s.g * g, pan: s.pan, wet: 0.05 }); noiseBurst({ t: 0.05, dur: 0.12, f: 3600, type: 'bandpass', q: 0.7, gain: 0.22 * s.g * g, pan: s.pan, wet: 0.05 }); }
/* ---- figures ---- */
function wfFig(a) { const m = a.m; m.root.rotation.order = 'YXZ'; m.head.rotation.order = 'YXZ'; return { m, p: a.pos.clone(), yaw: a.yaw, q: {}, c: { ...DLQ }, rate: 6, L: null, R: null, hl: v3(-0.24, 0, -0.08), hr: v3(0.24, 0, -0.08), v: 0, ph: rand(0, 6), look: null, br: rand(1.4, 1.8), hands: 9, deck: false, gp: [0.07, 0.32, -0.24], gr: [-0.5, 0.12, 0] }; }
/* take over from the walking pose without a jump: start from the joints as they are */
function wfTake(f) { const m = f.m; Object.assign(f.c, { hy: m.hips.position.y, rx: 0, rz: 0, up: 0, tx: m.torso.rotation.x, ty: m.torso.rotation.y, tz: m.torso.rotation.z, hx: m.head.rotation.x, hh: m.head.rotation.y, lL: m.legL.rotation.x, lR: m.legR.rotation.x, kL: m.kneeL.rotation.x, kR: m.kneeR.rotation.x, sL: 0, sR: 0 });
  if (m.gun) { f.gp = m.gun.position.toArray(); f.gr = [m.gun.rotation.x, m.gun.rotation.y, m.gun.rotation.z]; m.gun.updateMatrix(); f.hl.copy(GRIP_L).applyMatrix4(m.gun.matrix); f.hr.copy(GRIP_R).applyMatrix4(m.gun.matrix); } }
function wfGun(f, p, r, dt) { const g = f.m.gun; if (!g) return; for (let i = 0; i < 3; i++) { f.gp[i] = damp(f.gp[i], p[i], 7, dt); f.gr[i] = damp(f.gr[i], r[i], 7, dt); } f.gunAt = [f.gp, f.gr]; g.position.set(...f.gp); g.rotation.set(...f.gr); g.updateMatrix(); }
const wfGrip = (f, G0) => { const v = v3().copy(G0).applyMatrix4(f.m.gun.matrix); return [v.x, v.y, v.z]; };
/* ---- our two ---- */
function wfMate(S, key, name, x, z, o = {}) {
  const a = ally(x, z, { hero: true, style: 'usmc', yaw: o.yaw || 0, kind: o.kind }); a.name = name; S.sq[key] = a; a.ignored = true; a.noShoot = true; a.hold = true; ghWear(a.m);
  const w = { key, a, f: wfFig(a), prone: !!o.prone, v: 0, path: null, i: 0, sp: 1.5, sig: null, hold: false, dl: false, look: null, stepD: 0, back: false }; if (o.prone) { w.dl = true; Object.assign(w.f.c, { rx: -1.47, up: 0.19, hx: 0.75 }); }
  a.puppet = (q, dt) => wfMateTick(w, dt); WF.mates[key] = w; return w;
}
function wfFree(w) { const m = w.a.m; w.a.puppet = null; m.root.rotation.set(0, w.a.yaw, 0); m.legL.rotation.z = m.legR.rotation.z = 0; m.head.rotation.set(0, 0, 0); w.a.home = w.a.pos.clone(); w.a.lastPos.copy(w.a.pos); delete WF.mates[w.key]; }
/* along these points; resolves when there. pts: [[x, z, { prone, sp }], ...] */
function wfGo(w, pts, o = {}) { w.path = pts; w.i = 0; w.wait4 = o.wait ?? 8.5; w.hold = false; return WF.S.until(() => w.path === null || w.path !== pts); }
/* a hand signal, with what it means in the caption (he says nothing). kind: fist, wait, point, two, go, drop */
function wfSig(w, kind, text, o = {}) { if (WF.over) return WF.S.wait(o.dur || 2.2); w.sig = { kind, t: 0, dur: o.dur || 2.2, at: o.at ? v3(o.at[0], o.at[1] ?? 1, o.at[2]) : null }; if (text) subtitle(WF_SAY, text, (o.dur || 2.2) + 0.6); return WF.S.wait(o.dur || 2.2); }
const _wA = v3(), _wB = v3();
/* how far along what is left of his way we are (metres from where he is now): 0 = behind him, more = we have gone on ahead */
function wfAhead(w) { let x = w.a.pos.x, z = w.a.pos.z, s = 0, best = 1e9, at = 0, end = false; for (let i = w.i; i < w.path.length; i++) { const [qx, qz] = w.path[i], ex = qx - x, ez = qz - z, l = Math.hypot(ex, ez) || 1e-6, k = clamp(((P.pos.x - x) * ex + (P.pos.z - z) * ez) / (l * l), 0, 1), d = Math.hypot(x + ex * k - P.pos.x, z + ez * k - P.pos.z); if (d < best - 0.05) { best = d; at = s + k * l; end = k === 1 && i === w.path.length - 1; } s += l; x = qx; z = qz; } return end ? at + best : at; /* past the end of it counts as well */ }
function wfMateTick(w, dt) {
  const a = w.a, m = a.m, f = w.f; let tgt = 0;
  if (w.fix) { w.fix(w, dt); return; } /* a scene has him by the hands (choke, drag) */
  if (w.path) { const p = w.path[w.i]; if (!p) w.path = null; else {
    const o = p[2] || {}, dx = p[0] - a.pos.x, dz = p[1] - a.pos.z, d = Math.hypot(dx, dz); if (o.prone !== undefined) w.prone = o.prone;
    const pd = Math.hypot(P.pos.x - a.pos.x, P.pos.z - a.pos.z), ah = pd > 4 ? wfAhead(w) : 0, behind = pd > w.wait4 && ah < 1; w.haste = damp(w.haste || 1, ah > 3.5 ? 1.45 : 1, 2, dt); /* we are on ahead: he hurries after us */
    if (d < 0.35) { w.i++; if (w.i >= w.path.length) w.path = null; }
    else { const want = wfDir(dx, dz), off = Math.abs(angDiff(a.yaw, want)); a.yaw = wfLerpA(a.yaw, want, 1 - Math.exp(-(w.prone ? 2.6 : 5) * dt)); const setting = w.prone ? f.c.rx > -1.2 : f.c.rx < -0.25;
      if (!behind && !w.hold && !(WF.auto && wfHush(a.pos)) && off < 0.8 && !setting) tgt = Math.min((w.prone ? o.sp || 1.5 : o.sp || 2.5) * w.haste, 0.5 + d * 1.6); } } }
  else if (w.aim) { const q = w.aim.a.pos; a.yaw = wfLerpA(a.yaw, wfDir(q.x - a.pos.x, q.z - a.pos.z), 1 - Math.exp(-4 * dt)); if (!w.aim.a.alive) w.aim = null; }
  else if (w.yaw !== undefined) a.yaw = wfLerpA(a.yaw, w.yaw, 1 - Math.exp(-3 * dt));
  w.v = damp(w.v, tgt, tgt > w.v ? 3.5 : 6, dt); if (w.v < 0.03) w.v = 0; a.pos.x -= Math.sin(a.yaw) * w.v * dt; a.pos.z -= Math.cos(a.yaw) * w.v * dt; a.pos.y = damp(a.pos.y, G.groundAt(a.pos.x, a.pos.z), 14, dt);
  w.stepD += w.v * dt; if (w.stepD > (w.prone ? 0.9 : 0.75)) { w.stepD = 0; wfStep(a.pos, w.prone ? 0.5 : 0.8); }
  const low = w.prone || f.c.rx < -0.08;
  if (w.v > 0.15 && !low && !w.sig) { if (w.dl) { w.dl = false; m.legL.rotation.z = m.legR.rotation.z = 0; m.head.rotation.set(0, 0, 0); }
    a.walk += w.v * dt * 2.4; a.crouch = damp(a.crouch, 1, 8, dt); poseSoldier(m, { moving: true, speed: w.v, crouch: 0.8, walk: a.walk, aim: 0.15, pitch: 0 }, dt); m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw, 0); return; }
  if (!w.dl) { w.dl = true; wfTake(f); }
  wfPose(w, dt);
}
function wfPose(w, dt) {
  const a = w.a, m = a.m, f = w.f, sig = w.sig; f.v = 0; f.yaw = a.yaw; f.rate = 5;
  const pr = clamp(-f.c.rx / 1.47, 0, 1), fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), bx = a.pos.x - fx * 0.95 * pr, bz = a.pos.z - fz * 0.95 * pr;
  if (w.prone) { /* flat: elbows and the insides of the knees, one side then the other; the head up under the helmet's rim */
    f.ph += w.v * dt * 3.3; const s = Math.sin(f.ph), k = clamp(w.v / 1.2, 0, 1), up = v3(bx + fx * 1.9, 0, bz + fz * 1.9), slope = Math.atan2(G.groundAt(up.x, up.z) - G.groundAt(bx, bz), 1.9);
    f.q = { rx: -1.47 + slope, up: 0.19 + 0.02 * k * Math.abs(s), hy: 0.95, tx: 0.13, ty: 0.12 * s * k, tz: 0.1 * s * k, hx: 0.72, hh: w.head || 0, sL: -0.16 - 0.34 * k * Math.max(0, s), sR: 0.16 + 0.34 * k * Math.max(0, -s), lL: 0.02, lR: 0.02, kL: -0.12 - 0.5 * k * Math.max(0, s), kR: -0.12 - 0.5 * k * Math.max(0, -s) };
    wfGun(f, [0.17, 0.42 + 0.06 * s * k, -0.17], [1.5, -0.25, 0], dt); f.R = wfGrip(f, GRIP_R); f.L = w.aim ? wfGrip(f, GRIP_L) : [-0.2, 0.5 + 0.13 * s * k, -0.17];
  } else { f.q = { ...DLP.knee, ty: 0, tx: -0.22, hh: w.head || 0, hx: 0.05 }; if (w.stand) f.q = { hy: 0.88, tx: -0.18, lL: 0.35, lR: -0.15, kL: -0.4, kR: -0.3 }; if (w.aim) { f.q.tx = -0.1; f.q.hx = -0.02; f.q.hh = -0.12; wfGun(f, [0.1, 0.5, -0.26 + (w.kick || 0) * 0.05], [0.1 + (w.kick || 0) * 0.05, 0, 0], dt); } else wfGun(f, [0.07, 0.32, -0.24], [-0.5, 0.12, 0], dt); f.R = wfGrip(f, GRIP_R); f.L = wfGrip(f, GRIP_L); } w.kick = Math.max(0, (w.kick || 0) - dt * 6);
  f.hands = 9; f.look = null;
  if (sig) { sig.t += dt; const t = sig.t, out = t > sig.dur; if (out) w.sig = null; else { f.hands = 11; const lift = w.prone ? 0.3 : 0; /* on his belly the arm goes up behind the chest's plane: up is +z there */
      const Pz = (x, y, z) => w.prone ? [x, y - 0.18, 0.12 + lift * (z < -0.3 ? 0.4 : 0.9)] : [x, y, z];
      if (sig.kind === 'fist') f.L = Pz(-0.3, 0.74, -0.18); else if (sig.kind === 'two') f.L = Pz(-0.24, 0.66 + 0.03 * Math.sin(t * 7), -0.3); else if (sig.kind === 'wait') f.L = w.prone ? [-0.36, 0.5 + 0.03 * Math.sin(t * 5), 0.02 + 0.05 * Math.sin(t * 5)] : [-0.3, 0.22 + 0.05 * Math.sin(t * 5), -0.42];
      else if (sig.kind === 'go') f.L = Pz(-0.26, 0.55 + 0.16 * Math.sin(t * 5.5), -0.28 - 0.12 * Math.cos(t * 5.5)); else if (sig.kind === 'drop') f.L = t < 0.12 ? [-0.28, 0.8, -0.12] : [-0.3, 0.02, -0.4];
      else if (sig.kind === 'point' && sig.at) f.L = () => { m.torso.updateWorldMatrix(true, false); const sh = m.torso.localToWorld(_wA.set(-0.2, 0.45, 0)); return v3().copy(sh).addScaledVector(_wB.copy(sig.at).sub(sh).normalize(), 0.56); }; } }
  if (w.look) f.look = w.look; else if (sig && sig.kind === 'point') f.look = () => sig.at; else if (sig && sig.kind !== 'drop' && sig.t < 1.1) f.look = () => P.eyePos; /* he turns his face to us first, then does it */
  f.p.set(bx, G.groundAt(bx, bz), bz); dlPose(f, dt); wfLevel(w, dt);
}
/* the barrel itself goes on to the man he has picked (whatever the back and the ground are doing), the hands with it; the laser is only the line of the barrel */
const _wQ = new THREE.Quaternion(), _wR = new THREE.Quaternion(), _wM = new THREE.Matrix4(), _wU = new THREE.Vector3(0, 1, 0);
function wfLevel(w, dt) {
  const m = w.a.m, g = m.gun; if (!g || !g.parent) return; const t = w.aim && w.aim.a.alive ? w.aim.a : null; if (t) w.aimAt = t.chest(w.aimAt || v3()); w.lv = damp(w.lv || 0, t && !w.sig ? 1 : 0, t ? 5 : 7, dt); if (w.lv < 0.01 || !w.aimAt) { w.lv = 0; return; }
  m.root.updateMatrixWorld(true); const p = g.getWorldPosition(_wA); _wB.copy(w.aimAt); _wB.x += Math.sin(G.time * 1.7) * 0.03; _wB.y += Math.sin(G.time * 2.3) * 0.03;
  _wQ.setFromRotationMatrix(_wM.lookAt(p, _wB, _wU)).premultiply(g.parent.getWorldQuaternion(_wR).invert());
  g.quaternion.slerp(_wQ, smooth(clamp(w.lv, 0, 1))); g.updateMatrix(); armIK(m.armR, m.elR, v3().copy(GRIP_R).applyMatrix4(g.matrix), 1); armIK(m.armL, m.elL, v3().copy(GRIP_L).applyMatrix4(g.matrix), -1); m.root.updateMatrixWorld(true);
}
/* ---- their sentries ---- */
function wfGuard(x, z, o = {}) {
  const a = enemy(x, z, { yaw: o.yaw || 0, tag: 'wf', passive: true, unarmed: !!o.unarmed, hp: 30, view: 26 }), g = { a, o, pts: o.pts || null, i: 0, wait: 0, v: 0, sp: o.sp || 1.3, act: o.act || null, yaw0: o.yaw || 0, R: o.R || 24, cone: o.cone || 1.05, ph: rand(0, 6), hl: v3(-0.24, 0, -0.06), hr: v3(0.24, 0, -0.06), stepD: 0, fx: [] };
  a.puppet = (q, dt) => wfGuardTick(g, dt); a.tier = 'wf';
  if (o.torch) { const l = glow(0.16, 1.12, -0.42, 0xfff2d0, 0.7, a.m.root), p = new THREE.Mesh(vg('wftorch', () => new THREE.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2)), wfPoolMat().clone()); p.material.color.set(0xe8dcc0); p.material.opacity = 0.62; p.position.set(0, 0.07, -4.6); a.m.root.add(p); (G.noAO = G.noAO || []).push(p); g.torch = p; g.fx.push(l, p); }
  a.o.onDeath = () => { for (const q of g.fx) q.visible = false; if (g.butt) g.butt.visible = false; if (WF && (g === WF.pa || g === WF.pb)) wfInSnow(g); if (WF) wfCut(g); if (WF && WF.watched) wfDown(g); if (WF && g.limp) WF.S.later(0, () => { if (WF) wfFall(g); }); };
  if (o.y !== undefined) a.pos.y = o.y; WF.guards.push(g); return g;
}
function wfRoute(g, pts, o = {}) { g.pts = pts; g.i = 0; g.wait = 0; g.loop = !!o.loop; if (o.sp) g.sp = o.sp; return WF.S.until(() => g.pts !== pts || !g.a.alive); }
function wfGuardTick(g, dt) {
  const a = g.a, m = a.m; let tgt = 0, want = g.yaw0; if (g.fix) { g.fix(g, dt); return; }
  if (WF.alarm && WF.alarm.g === g) { want = wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z); }
  else if (g.pts) { const p = g.pts[g.i]; if (g.wait > 0) { g.wait -= dt; want = p && p[3] !== undefined ? p[3] : a.yaw; if (g.wait <= 0) g.i++; } else if (!p) { if (g.loop) g.i = 0; else { g.pts = null; g.yaw0 = a.yaw; } }
    else { const dx = p[0] - a.pos.x, dz = p[1] - a.pos.z, d = Math.hypot(dx, dz); want = wfDir(dx, dz); if (d < 0.3) { if (p[2]) g.wait = p[2]; else g.i++; } else if (Math.abs(angDiff(a.yaw, want)) < 0.7) tgt = Math.min(g.sp, 0.35 + d * 1.5); } }
  else if (g.o.sway) want = g.yaw0 + Math.sin(G.time * 0.37 + g.ph) * g.o.sway;
  if (a.sus > 0.35 && !WF.alarm && a.susPos) want = wfLerpA(want, wfDir(a.susPos.x - a.pos.x, a.susPos.z - a.pos.z), clamp((a.sus - 0.35) * 2, 0, 1)), tgt *= 0.3; /* something there? he slows and turns his head to it */
  a.yaw = wfLerpA(a.yaw, want, 1 - Math.exp(-3.2 * dt)); g.v = damp(g.v, tgt, tgt > g.v ? 2.6 : 5, dt); if (g.v < 0.03) g.v = 0;
  a.pos.x -= Math.sin(a.yaw) * g.v * dt; a.pos.z -= Math.cos(a.yaw) * g.v * dt; a.pos.y = g.o.y ?? G.groundAt(a.pos.x, a.pos.z); a.walk += g.v * dt * 2.1; g.stepD += g.v * dt; if (g.stepD > 0.72) { g.stepD = 0; wfStep(a.pos); }
  const br = Math.sin(G.time * 1.5 + g.ph); a.flinch = damp(a.flinch || 0, 0, 5, dt);
  poseSoldier(m, { moving: g.v > 0.12, speed: g.v, crouch: g.o.sit && !(WF.alarm && WF.alarm.g === g) ? 1 : 0, walk: a.walk, aim: WF.alarm && WF.alarm.g === g && G.time - WF.alarm.t > 0.4 ? 1 : 0, pitch: 0, flinch: a.flinch }, dt);
  m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw, 0); m.torso.rotation.x += br * 0.0015; if (g.o.sit) { m.hips.position.y = damp(m.hips.position.y, 0.52, 9, dt); }
  m.head.rotation.y = damp(m.head.rotation.y, Math.sin(G.time * 0.6 + g.ph * 2) * 0.35 * (g.v > 0.12 ? 0.6 : 1), 4, dt);
  if (!m.gun) { const t = (G.time + g.ph) % 6.5; let L = _wA.set(-0.2, 0.0 + br * 0.01, -0.14), R = _wB.set(0.2, 0.02 + br * 0.01, -0.16);
    if (g.act === 'smoke') { const k = smooth(clamp(t / 0.7, 0, 1)) * (1 - smooth(clamp((t - 2) / 0.8, 0, 1))); R.set(lerp(0.22, 0.045, k), lerp(0.08, 0.62, k), lerp(-0.24, -0.2, k)); if (t > 2.2 && t < 3 && Math.random() < dt * 14) { const h = m.head.getWorldPosition(v3()); particle({ x: h.x - Math.sin(a.yaw) * 0.22, y: h.y, z: h.z - Math.cos(a.yaw) * 0.22, vx: -Math.sin(a.yaw) * 0.5, vy: 0.2, vz: -Math.cos(a.yaw) * 0.5, life: 1.6, size: 0.1, size1: 0.5, alpha: 0.22, color: [0.6, 0.62, 0.66] }); } }
    else if (g.act === 'warm') { const j = Math.sin(G.time * 3.1 + g.ph) * 0.02; L.set(-0.13, 0.24 + j, -0.42); R.set(0.13, 0.24 - j, -0.42); }
    else if (g.act === 'talk') { const e = Math.max(0, Math.sin(G.time * 1.1 + g.ph)); R.set(0.2, 0.05 + e * 0.3, -0.18 - e * 0.18 + Math.sin(G.time * 5) * 0.03 * e); }
    if (g.v < 0.12 || g.act === 'smoke') { g.hl.lerp(L, 1 - Math.exp(-6 * dt)); g.hr.lerp(R, 1 - Math.exp(-6 * dt)); armIK(m.armL, m.elL, g.hl, -1); armIK(m.armR, m.elR, g.hr, 1); } }
  if (WF.alarm && WF.alarm.g === g) { g.act = null; wfSpotPose(g, dt); }
  if (g.butt) { g.butt.visible = g.act === 'smoke'; if (g.butt.visible) { m.elR.updateWorldMatrix(true, false); g.butt.position.copy(m.elR.localToWorld(_wA.set(0, -0.35, -0.05))); } }
}
/* a body: out of the soldiers' list for good, moved by hand (dragged by the shoulders) and left where it is put */
function wfBody(g) { const a = g.a; a.alive = true; a.sus = 0; a.puppet = null; const i = G.actors.indexOf(a); if (i >= 0) G.actors.splice(i, 1); WF.guards.splice(WF.guards.indexOf(g), 1); for (const q of g.fx) q.visible = false; if (g.butt) g.butt.visible = false;
  const b = { a, f: wfFig(a), root: a.pos.clone(), drag: false, hid: false }; b.f.yaw = a.yaw; wfTake(b.f); if (a.m.gun) a.m.gun.visible = false; b.f.gunAt = null; WF.bodies.push(b); return b; }
/* shot where he stands: the knees go, then the back; from then on he can be dragged (a seated man only sinks forward over his knees) */
function wfFall(g) { const b = g.body = wfBody(g), yb = b.f.yaw; b.yaw = yb; b.f.rate = 8; wfArms(b, false); if (g.o.sit) { b.f.q = { hy: 0.5, tx: -0.62, hx: -0.75, hh: 0.3, tz: 0.12, lL: 1.45, lR: 1.25, kL: -1.5, kR: -1.2, sL: -0.1, sR: 0.12 }; b.f.rate = 4.5; b.f.L = [-0.16, -0.02, -0.3]; b.f.R = [0.2, -0.12, -0.2]; WF.S.later(3, () => { b.done = true; }); return b; }
  b.f.q = WF_SAG; WF.S.later(0.28, () => { b.f.q = WF_LAIN; b.f.rate = 5.2; }); WF.S.later(0.75, () => { wfThud(b.root, 0.7); b.f.q = WF_REST; }); return b; }
/* dragged: his shoulders are at the hands (hx, hz), the heels trail on their own line behind */
function wfDrag(b, hx, hz, dt) { const L = 1.42; let dx = b.root.x - hx, dz = b.root.z - hz, d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; b.root.x = hx + dx * L; b.root.z = hz + dz * L; b.root.y = G.groundAt(b.root.x, b.root.z); b.f.yaw = wfDir(dx, dz); /* his back to the ground, his feet away from us */ }
/* ---- what they notice ---- */
const wfUnder = (p) => WF.trucks.find((T) => Math.abs(p.x - T.v.pos.x) < 1.75 && Math.abs(p.z - T.v.pos.z) < 5.6 && Math.abs(Math.sin(T.v.yaw)) < 0.2);
/* is it a moment to lie still at p: a searchlight about to pass, or a sentry close by */
function wfHush(p) { for (const L of WF.lights) if (op0(L) && Math.hypot(L.c.x - p.x, L.c.z - p.z) < ((L.vx || 0) * (p.x - L.c.x) >= 0 ? 8.5 : 5.2)) return 'light'; /* coming on: down early. Going away: up as soon as it is past */ for (const g of WF.guards) if (g.a.alive && g.o.hush !== false && Math.hypot(g.a.pos.x - p.x, g.a.pos.z - p.z) < (g.o.hushR || 9)) return 'man'; return null; }
function wfNotice(g, k, p) { const a = g.a; a.sus = clamp((a.sus || 0) + k, 0, 1); a.susT = G.time; (a.susPos = a.susPos || v3()).copy(p || P.pos); if (a.sus >= 1 && !WF.alarm && !WF.over && wfReal()) { if (g.lamp) wfHunt(g.lamp); else wfSpot(g); } }
function wfSee(dt) {
  const v = P.speed || 0, pr = P.prone > 0.6, und = wfUnder(P.pos), eye = _wA, dark = WF.dark.some((d) => Math.hypot(d[0] - P.pos.x, d[1] - P.pos.z) < d[2]), shot = G.time - (G.pShotT ?? -9) < dt * 1.5, loud = shot && !curW().quiet;
  WF.still = v < 0.3 ? WF.still + dt : 0; const move = v < 0.3 ? 0.1 : 0.45 + v * 0.36, pose = pr ? (WF.still > 0.4 ? 0.13 : 0.3) /* a clump of brush, as long as it lies still */ : P.crouch > 0.5 ? 0.7 : 1.5;
  for (const g of WF.guards) { const a = g.a; if (!a.alive || (WF.alarm && WF.alarm.g === g) || g.o.blind || (G.phaseI < 2 && WF.hall && WF.hall.all.includes(g)) /* behind the hall's walls: none of the yard's business yet */) continue; if (a.state === 'combat') a.state = 'idle'; const d = Math.hypot(P.pos.x - a.pos.x, P.pos.z - a.pos.z), off = Math.abs(angDiff(a.yaw, wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z)));
    if (loud && d < 90) { wfNotice(g, 1); continue; }
    let r = 0;
    if (!WF.busy && d < g.R * (WF.black ? 0.4 : 1) && (off < g.cone || (d < 1.4 && v > 0.9))) { if (und && Math.abs(P.pos.z - a.pos.z) < 40) { if (d < 4.6 && v > 0.45) r = 0.75 * (1.4 - d / 4.6) * v; } else if (!(dark && v < 0.6) && hasLOS(a.eye(eye), P.eyePos)) r = clamp(1.3 - d / g.R, 0, 1.2) * pose * move * (dark ? 0.3 : 1) * (d < 4 && !pr && off < g.cone ? 2.2 : 1) * (WF.keen || 1); }
    if (d < 5 && v > 2.4 && !pr && !g.o.deaf) r += 0.5; /* boots behind him */
    /* a man going down in front of him, near enough to see it in this weather; one already lying in the snow only from close by. It takes him a good two seconds to believe it */
    if (!g.o.deaf) for (const b of G.actors) { if (b.alive || b.team !== 'enemy' || b.o.old) continue; const fresh = G.time - (b.diedAt ?? -9) < 1, w = b === g.saw; if (Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < (w ? 20 : fresh ? 15 : 7) * (WF.black ? 0.5 : 1) && Math.abs(angDiff(a.yaw, wfDir(b.pos.x - a.pos.x, b.pos.z - a.pos.z))) < g.cone && hasLOS(a.eye(eye), v3(b.pos.x, b.pos.y + 0.4, b.pos.z))) { g.saw = b; wfNotice(g, dt * 0.45, b.pos); r = -1; break; } }
    if (r > 0) wfNotice(g, r * dt); else if (r === 0) a.sus = Math.max(0, (a.sus || 0) - dt * 0.3); }
  for (const L of WF.lights) { const g = L.op; if (!g.a.alive) continue; const d = Math.hypot(L.c.x - P.pos.x, L.c.z - P.pos.z); if (d < L.r && !und && !WF.busy && P.pos.z > 59) { if (v > 0.3 || !pr) wfNotice(g, dt * (pr ? 1.9 : 3)); } if (WF.hunt || L.hk > 0.2) g.a.sus = Math.min(g.a.sus, 0.5); }
  wfCabs(dt); wfAlarmTick();
}
/* ---- the suppressed rifles ----
   ours says little past a few metres in this wind (nobody is roused by the shot, only by what he sees); wfShoot is one of our two firing once */
function wfShoot(w, g) { const a = w.a, m = a.m, to = g.a.chest(v3()), from = v3(); m.root.updateWorldMatrix(true, true); if (m.muzzle) m.muzzle.getWorldPosition(from); else from.copy(a.pos).setY(a.pos.y + 0.6); a.yaw = wfDir(to.x - a.pos.x, to.z - a.pos.z); w.kick = 1; tracer(from, to, [1, 0.8, 0.45], 500); FX.muzzle(from, to.clone().sub(from).normalize(), 0.3); SFX.shot('sd', from); FX.blood(to); g.a.hurt(999, a, false); }
/* together: we wait with the others until he fires (or somebody drops, or the time is up); then every man still up is taken within a breath */
async function wfTogether(gs, w, max, o = {}) {
  const S = WF.S, t0 = G.time, up = () => gs.filter((g) => g.a.alive && !g.body && WF.guards.includes(g)); if (!up().length) return false; WF.coverOff = true; w.aim = up().find((g) => g !== o.his) || up()[0];
  await S.until(() => (G.pShotT ?? -9) > t0 || up().length < gs.length || WF.alarm || G.time - t0 > max); const own = (G.pShotT ?? -9) > t0; let n = 0;
  await S.wait(own ? 0.14 : 0.05); for (const g of up().sort((a, b) => (a === o.his) - (b === o.his))) { if (g === o.his && own) { await S.wait(0.75); if (!g.a.alive || g.body) continue; } w.aim = g; wfShoot(w, g); n++; await S.wait(rand(0.34, 0.46)); } w.aim = null; return own; }
/* close behind a man who has not noticed: F takes him (any of them, any time we are on our feet) */
function wfReach(dt) {
  if (!WF.it) { WF.it = { pos: v3(0, -99, 0), label: '뒤에서 제압', r: 2.5, once: false, disabled: true, onUse: () => { const g = WF.itG; if (g && !WF.busy) { WF.it.disabled = true; wfOwnTake(g, { leave: true }); } } }; G.interactables.push(WF.it); }
  let best = null, bd = 2.3; if (!WF.busy && !WF.haul && !P.locked && wfReal() && (P.prone || 0) < 0.3) for (const g of WF.guards) { const a = g.a; if (!a.alive || g.o.blind || g.body || Math.abs(a.pos.y - P.pos.y) > 1) continue; const d = Math.hypot(P.pos.x - a.pos.x, P.pos.z - a.pos.z); if (d < bd && Math.abs(angDiff(a.yaw, wfDir(P.pos.x - a.pos.x, P.pos.z - a.pos.z))) > 1.25) { bd = d; best = g; } }
  WF.itG = best; WF.it.disabled = !best; if (best) best.a.chest(WF.it.pos); }
/* ---- searchlights ---- */
function wfLight(tower, o) {
  const head = wfTower(...tower), op = wfGuard(tower[0] + 0.1, tower[1] - 0.6, { hush: false, R: 0.1, blind: true }); op.a.pos.y += 8.32; op.fix = (g, dt) => { const a = g.a; a.yaw = wfLerpA(a.yaw, head.rotation.y, 1 - Math.exp(-3 * dt)); poseSoldier(a.m, { moving: false, speed: 0, crouch: 0, walk: 0, aim: 0, pitch: 0 }, dt); a.m.root.position.copy(a.pos); a.m.root.rotation.set(0, a.yaw, 0); a.sus = Math.max(0, (a.sus || 0) - dt * 0.35 * (G.time - (a.susT || 0) > 0.3 ? 1 : 0)); };
  if (!MATS.wfBeam) MATS.wfBeam = new THREE.MeshBasicMaterial({ map: canvasTex(4, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = q; g.fillRect(0, 0, 4, 128); }), color: 0xbcd0f0, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(vg('wfbeam', () => new THREE.CylinderGeometry(0.1, 1, 1, 24, 1, true).translate(0, -0.5, 0).rotateX(Math.PI / 2)), MATS.wfBeam); beam.renderOrder = 4; G.world.add(beam); (G.noAO = G.noAO || []).push(beam);
  const pool = new THREE.Mesh(vg('wfspot', () => new THREE.PlaneGeometry(1, 1, 6, 6).rotateX(-Math.PI / 2)), wfPoolMat().clone()); pool.material.color.set(0xb8c8ea); pool.material.opacity = 0.42; pool.renderOrder = 3; G.world.add(pool); G.noAO.push(pool); const flare = glow(0, 0, 0, 0xdfeaff, 3.2, head); flare.position.set(0, 0, -0.5);
  const L = { head, op, beam, pool, flare, r: 4.3, c: v3(tower[0], 0, tower[1] + 30), o, t: o.t || 0, z: 84, hk: 0, hunt: null }; op.lamp = L; L.lamp = new THREE.Object3D(); G.world.add(L.lamp); WF.lights.push(L); return L;
}
const op0 = (L) => L.op.a.alive; /* with nobody behind it the lamp stays where it was pointing */
function wfLightTick(L, dt) { const o = L.o; if (op0(L)) L.t += dt * (1 - (L.hk || 0)); wfHuntTick(L, dt); L.beam.visible = L.pool.visible = L.flare.visible = !WF.black; if (L.hl) L.hl.userData.I = WF.black ? 0 : (11 + 9 * L.hk) * (WF.dim ?? 1); L.pool.material.opacity = 0.42 + 0.3 * L.hk; L.flare.scale.setScalar(3.2 + 5 * L.hk); L.z = damp(L.z, clamp(L.lure ?? P.pos.z + o.dz, 66, 100), L.lure ? 0.5 : 0.25, dt); const w = TAU / o.T, hk = smooth(L.hk), H = L.hunt || L.was || L.c, x = lerp(o.x + Math.sin(L.t * w + o.p) * o.A, H.x + Math.sin(G.time * 1.9) * 0.25, hk), z = lerp(clamp(L.z + Math.sin(L.t * w * 0.63 + o.p * 2) * 5, 63, 104), H.z + Math.sin(G.time * 1.3) * 0.25, hk), y = G.groundAt(x, z), h = L.head;
  if (L.hunt) L.was = L.hunt; L.vx = x - L.c.x; L.c.set(x, y, z); const d = _wA.set(x, y + 0.2, z).sub(h.position), n = d.length(); h.rotation.y = wfDir(d.x, d.z); h.rotation.x = Math.atan2(d.y, Math.hypot(d.x, d.z)); L.beam.position.copy(h.position); L.beam.lookAt(x, y + 0.2, z); L.beam.scale.set(L.r * 0.85, L.r * 0.85, -n);
  { const k = v3(-d.x, 0, -d.z).normalize(), P0 = L.pool.geometry; L.pool.position.set(x, y + 0.16, z); L.pool.rotation.y = h.rotation.y; L.pool.scale.set(L.r * 2.5, 1, L.r * 3.3); } if (L.at) L.lamp.position.copy(L.at); else L.lamp.position.set(x, y + 3.2, z); }
/* ---- the KamAZ column: driven along one line by hand, so that each stops exactly where we are to lie ---- */
const WF_STOP = [38, 23.4, 8.8];
function wfConvoy() {
  const C = WF.curve = new THREE.CatmullRomCurve3([[230, -14], [120, -12], [62, -12], [26, -12], [9, -10.5], [1.6, -3.5], [0, 8], [0, 30], [0, 58], [0, 84], [5, 95], [18, 98.5], [60, 98], [230, 98]].map(([x, z]) => v3(x, 0, z)), false, 'centripetal'); C.arcLengthDivisions = 800; WF.len = C.getLength();
  const at = (z) => { let b = 0, bd = 1e9; for (let i = 0; i <= 3000; i++) { const p = C.getPointAt(i / 3000), d = Math.abs(p.z - z) + Math.abs(p.x) * 3; if (d < bd) { bd = d; b = i / 3000 * WF.len; } } return b; };
  WF.gateS = 0; for (let i = 0; i < 400 && !WF.gateS; i++) if (C.getPointAt(i / 400).x < 86) WF.gateS = i / 400 * WF.len;
  WF_STOP.forEach((z, i) => { const stop = at(z), T = { i, stop, s: 60 - i * 18, u: 0, goal: null, vmax: 7.5, cols: [] }; T.v = new Vehicle('truck', 200 + i * 12, -14, { team: 'enemy', armed: false, invuln: true, collide: false, yaw: Math.PI / 2 }); T.v.unoverlap = () => {}; T.v.hurt = () => {};
    for (let k = 0; k < 7; k++) T.cols.push(addCollider(0, -60, 0, 0.1, -59, 0.1, { dyn: true, ref: T.v })); const r = T.v.m.root; T.gl = []; for (const s of [-1, 1]) T.gl.push(glow(s * 0.92, 1.47, -3.95, 0xfff0cc, 2.6, r)); T.gl.push(glow(0.95, 0.98, 4.12, 0xff2818, 0.26, r), glow(-0.95, 0.98, 4.12, 0xff2818, 0.26, r));
    const p = new THREE.Mesh(vg('beampool', () => new THREE.PlaneGeometry(15, 13).rotateX(-Math.PI / 2)), wfPoolMat().clone()); p.material.color.set(0xffdf9c); p.material.opacity = 0.85; p.position.set(0, 0.07, -9.6); p.scale.set(0.55, 1, 0.75); r.add(p); (G.noAO = G.noAO || []).push(p); T.gl.push(p); wfPlace(T); WF.trucks.push(T); });
}
function wfPlace(T) { const u = clamp(T.s / WF.len, 0, 1), k = 3.1 / WF.len, a = WF.curve.getPointAt(clamp(u + k, 0, 1)), b = WF.curve.getPointAt(clamp(u - k, 0, 1)), v = T.v; v.pos.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); v.pos.y = G.groundAt(v.pos.x, v.pos.z); v.yaw = wfDir(a.x - b.x, a.z - b.z); }
function wfTruckTick(T, dt) {
  if (T.gone || (WF.over && WF.busy)) return; const v = T.v; if (T.goal !== null) { const rem = T.goal - T.s, ahead = WF.trucks[T.i - 1], gap = ahead && !ahead.gone ? ahead.s - T.s - 13.2 : 1e9, cap = Math.min(T.vmax, Math.sqrt(Math.max(0, 2 * 1.1 * rem)), Math.max(0, gap * 1.2)); T.u += clamp(cap - T.u, -3.2 * dt, 1.15 * dt); T.u = Math.max(0, T.u); T.s += T.u * dt; if (rem < 0.04) { T.s = T.goal; T.u = 0; T.goal = null; } } else T.u = 0;
  wfPlace(T); v.cs = T.u; if (T.run !== undefined && T.goal === null) v.idle = T.run;
  const on = Math.abs(Math.sin(v.yaw)) < 0.08, y = v.pos.y, S = VSCALE; T.cols.forEach((c, i) => { if (!on) { setColliderFromBox(c, 0, -60, 0, 0.1, 0.1, 0.1); return; } if (i === 6) setColliderFromBox(c, v.pos.x, y + 2.95, v.pos.z, 1.8, 1.62, 5.5); else { const f = Math.cos(v.yaw) > 0 ? 1 : -1; setColliderFromBox(c, v.pos.x + (i % 2 ? 1 : -1) * 1.03 * S, y + 0.9, v.pos.z + f * KZA[i >> 1] * S, 0.26, 0.9, 0.86); } });
  if (T.s > WF.len - 4) { T.gone = true; T.v.remove(); T.cols.forEach(removeCollider); WF.trucks.splice(WF.trucks.indexOf(T), 1); return; }
  if (T.u > 0.3 && Math.random() < dt * 9) { const q = v3(rand(-1.4, 1.4), 0.1, 3.4).applyMatrix4(v.m.root.matrixWorld); particle({ x: q.x, y: q.y, z: q.z, vx: rand(-0.6, 0.6), vy: rand(0.3, 0.9), vz: rand(-0.6, 0.6), life: 1.4, size: 0.4, size1: 1.6, alpha: 0.22, color: [0.75, 0.78, 0.82] }); }
  { const d = Math.abs(P.pos.x - v.pos.x) < 2 && Math.abs(P.pos.z - v.pos.z) < 6; if (d && (T.u > 0.1 || T.shudder > 0)) G.shake = Math.max(G.shake, 0.12); if (T.shudder > 0) { T.shudder -= dt; v.m.root.rotation.z += Math.sin(G.time * 50) * 0.004 * T.shudder; } }
}
/* the engine turns over, catches, and a breath later it rolls */
function wfDepart(T, delay = 2.6) { if (T.left) return; T.left = true; T.shudder = 1.6; const p = T.v.pos.clone(), sp = spatial(p, 9); for (let i = 0; i < 5; i++) noiseBurst({ t: i * 0.13, dur: 0.1, f: 260, f2: 130, type: 'bandpass', q: 2.5, gain: 1.1 * sp.g, pan: sp.pan, wet: 0.1 }); noiseBurst({ t: 0.7, dur: 0.8, f: 200, f2: 90, gain: 1.3 * sp.g, pan: sp.pan, brown: true }); for (let i = 0; i < 12; i++) WF.S.later(0.7 + i * 0.07, () => { const q = v3(1.3, 0.8, 1.2).applyMatrix4(T.v.m.root.matrixWorld); particle({ x: q.x, y: q.y, z: q.z, vx: rand(0.5, 1.6), vy: rand(0.2, 0.8), vz: rand(-0.4, 0.4), life: 2.4, size: 0.3, size1: 2.2, alpha: 0.4, color: [0.2, 0.2, 0.21] }); });
  WF.S.later(delay, () => { T.goal = WF.len; T.vmax = 6; T.gl.forEach((g) => { g.visible = true; }); }); }
/* ---- ourselves ---- */
function wfFlat(on) { WF.flat = on; if (on) { P.crouchOn = false; P.noSprint = true; } else { P.speedMul = 1; if (HANDS.mode === 'crawl') handsSet(null); P.crouchOn = true; } }
function wfSelf(dt) {
  if (P.prone !== WF.prone || WF.flat || WF.prone > 0) { WF.prone = damp(WF.prone, WF.flat ? 1 : 0, 3.2, dt); if (!WF.flat && WF.prone < 0.02) WF.prone = 0; P.prone = WF.prone; }
  if (!WF.flat) { if (WF.slow) P.speedMul = WF.slow; return; } P.crouchOn = false;
  const mv = (P.speed || 0) > 0.25, press = K.KeyW || K.KeyS || K.KeyA || K.KeyD; P.speedMul = 0.36 * (1 + 0.32 * Math.sin((HANDS.t || 0) * 5.2)); WF.mvT = press || mv ? 0 : (WF.mvT || 0) + dt; /* the pull and slide of each reach */
  if (!WF.busy) { if (press && !WF.alarm && HANDS.mode !== 'crawl') handsSet('crawl'); else if (!press && HANDS.mode === 'crawl' && WF.mvT > 0.5) handsSet(null); } if (HANDS.mode === 'crawl' && !press) HANDS.t -= dt; /* the arms stop where they are */
  if (mv) { P.stepD = 0; WF.sd = (WF.sd || 0) + P.speed * dt; if (WF.sd > 0.62) { WF.sd = 0; WF.side = -(WF.side || 1); if (AU.ctx) { noiseBurst({ dur: 0.34, f: 900, f2: 500, type: 'bandpass', q: 0.6, gain: 0.3, att: 0.08, pan: WF.side * 0.3, wet: 0.02 }); noiseBurst({ t: 0.03, dur: 0.12, f: 3200, type: 'bandpass', q: 0.8, gain: 0.08, pan: WF.side * 0.3, wet: 0.02 }); } if (!wfUnder(P.pos)) for (let i = 0; i < 2; i++) particle({ x: P.pos.x + rand(-0.4, 0.4) - Math.sin(P.yaw) * 0.5, y: P.pos.y + 0.08, z: P.pos.z + rand(-0.4, 0.4) - Math.cos(P.yaw) * 0.5, vx: rand(-0.4, 0.4), vy: rand(0.2, 0.7), vz: rand(-0.4, 0.4), life: 0.7, size: 0.06, size1: 0.2, alpha: 0.4, grav: 3, color: [0.8, 0.84, 0.9] }); } }
}
/* through the goggles: the thin beam from a rifle that has picked its man */
const WF_BACK = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
function wfLasers() { for (const w of Object.values(WF.mates)) { const on = !!(w.aim && G.nvg); if (!w.las) { if (!on) continue; w.las = new THREE.Mesh(vg('wflaser', () => new THREE.CylinderGeometry(0.006, 0.006, 1, 4, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2)), MATS.wfLaser || (MATS.wfLaser = new THREE.MeshBasicMaterial({ color: 0xd8ffe0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); w.las.frustumCulled = false; G.world.add(w.las); (G.noAO = G.noAO || []).push(w.las); }
  w.las.visible = on; if (on) { const m = w.a.m, to = w.aim.a.chest(_wA); m.muzzle.getWorldPosition(w.las.position); w.las.scale.set(1, 1, w.las.position.distanceTo(to)); m.gun.getWorldQuaternion(w.las.quaternion); w.las.quaternion.multiply(WF_BACK); /* out of the muzzle, along the barrel */ } } }
/* the yard's electricity: lamps, windows and both searchlights hang on one old generator */
function wfPower(on) { if (WF.black === !on) return; WF.black = !on; for (const o of WFM.lit) o.visible = on; const w = basicMat('wfWinL', 0xb98a48); w.color.set(on ? 0xb98a48 : 0x0e1318); const p = v3(WFM.gen[0], 1, WFM.gen[1]), s = spatial(p, 12); if (AU.ctx) { if (on) { for (let i = 0; i < 4; i++) noiseBurst({ t: i * 0.16, dur: 0.12, f: 240, f2: 120, type: 'bandpass', q: 2, gain: 1.0 * s.g, pan: s.pan }); } else noiseBurst({ dur: 1.5, f: 190, f2: 40, gain: 1.2 * s.g, pan: s.pan, brown: true }); } WF.genOn = on ? G.time + 0.6 : 1e9; }
function wfGenSound() { WF.S.every(0.1, () => { if (!WF) return true; if (!AU.ctx || G.time < (WF.genOn || 0)) return; const s = spatial(_wA.set(WFM.gen[0], 1, WFM.gen[1]), 11); if (s.g > 0.02) noiseBurst({ dur: 0.13, f: 130 + Math.random() * 26, f2: 90, type: 'lowpass', gain: 0.55 * s.g, att: 0.02, pan: s.pan, wet: 0.02 }); }); }
function wfTick(dt) { P.ghost = true; for (const T of [...WF.trucks]) wfTruckTick(T, dt); for (const L of WF.lights) wfLightTick(L, dt); wfSelf(dt); wfReach(dt); wfSee(dt); wfLasers(); for (const b of WF.bodies) if (!b.done) { b.f.p.copy(b.root); dlPose(b.f, dt); } if (WF.each) WF.each(dt); }
/* over to the ordinary soldiers: the watch ends, what is left of the sentries stays where it is */
function wfEnd() { if (!WF) return; if (WF.black) wfPower(true); { const i = G.interactables.indexOf(WF.it); if (i >= 0) G.interactables.splice(i, 1); } for (const w of Object.values(WF.mates)) wfFree(w); for (const g of [...WF.guards]) { const a = g.a; for (const q of g.fx || []) q.visible = false; if (a.alive && hiddenFromView(a.pos)) a.remove(); else { a.puppet = null; a.passive = false; a.lastPos.copy(a.pos); } } /* the yard's men are off behind the walls by now */ P.ghost = false; P.speedMul = 1; P.prone = 0; P.noSprint = false; P.noFire = false; P.locked = false; P.yawLim = null; if (HANDS.mode) handsSet(null); WF = null; }
