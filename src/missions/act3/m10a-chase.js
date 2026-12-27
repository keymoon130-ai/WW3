/* ================= 수도, stage 3: the K2, the gun, the Assembly =================
   국회대로 after them. Our K808 is hit and burning; the K2 comes alongside and we jump. Its commander is killed over us, and the gun is
   ours: about a minute of it, with no belt to change and nothing to wait for. At the end of the road stands 국회의사당, and the officer. */
const AS = { x: -872, z: -1843, w: 142, d: 96, h: 43.5, py: 5.4, front: -1891, dome: 37 }; /* the building itself: m10a-assembly.js */
function sandbagWall(x, z, w, y) { const m = mat('sbag', { map: 'sandbag', color: 0x9a8a66, rough: 1 }); for (let r = 0; r < 4; r++) for (let i = 0; i < Math.floor(w / 0.62) - (r % 2); i++) addMesh(sboxG(0.62, 0.22, 0.4), m, x - w / 2 + 0.31 + i * 0.62 + (r % 2) * 0.31, y + 0.11 + r * 0.2, z + rand(-0.03, 0.03), { rot: [0, rand(-0.06, 0.06), 0] }); addCollider(x - w / 2, y, z - 0.25, x + w / 2, y + 0.9, z + 0.25); }

/* a vehicle let off the line on to a curve of its own */
function cpCurve(c, pts) { c.off = true; const cur = new THREE.CatmullRomCurve3([c.v.pos.clone().setY(0), ...pts.map(([x, z]) => v3(x, 0, z))], false, 'centripetal'), L = cur.getLength(); c.cu = 0; c.cl = L; const v = c.v, tok = G.token; return new Promise((res) => G.updaters.push((dt) => { if (G.token !== tok || !v.alive || !v.m.root.parent) { res(); return true; } const left = L - c.cu; if (c.cut) { res(); return true; } c.sp += clamp(Math.min(c.top || 9, Math.sqrt(2 * 2.4 * Math.max(0, left)) + 0.15) - c.sp, -5 * dt, 2 * dt); c.cu = Math.min(L, c.cu + c.sp * dt); const u = c.cu / L, p = cur.getPointAt(u), t = cur.getTangentAt(u); v.pos.x = p.x; v.pos.z = p.z; v.yaw += clamp(angDiff(v.yaw, Math.atan2(-t.x, -t.z)), -1.4 * dt, 1.4 * dt); v.cs = c.sp; v.syncCol(); if (left < 0.1) { c.sp = v.cs = 0; res(); return true; } })); }
/* the cupola: its lid thrown open behind, the dark of the turret under it, and the man in it */
function cpTC(v) {
  const m = v.m, T = m.turret, g = new THREE.Group(), y = 0.82; g.position.set(0.62, 0, 0.05); T.add(g); mk(g, new THREE.CircleGeometry(0.335, 24), basicMat('k2hole', 0x050505), 0, y + 0.112, 0, -Math.PI / 2); mk(g, new THREE.CylinderGeometry(0.34, 0.36, 0.06, 24), mat('k2lid', { color: 0x4a5439, rough: 0.8 }), 0, y + 0.13, 0.74, 0.1); /* laid right over on the roof behind: standing up it would be a wall in our face when we look back */ for (const q of g.children) q.castShadow = true;
  const s = makeSoldierMesh(G.allyStyle || 'rok', { unarmed: true }); s.root.rotation.order = 'YXZ'; g.add(s.root); const q = { m: s, g, hit: 0, sink: 0 }; let ph = rand(0, 5);
  G.updaters.push((dt) => { if (!s.root.parent || !v.m.root.parent) return true; ph += dt; poseSoldier(s, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0, skipIK: true }, dt); const h = smooth(q.hit); s.root.position.set(0, -0.22 - q.sink, 0.03); s.torso.rotation.x += -0.9 * h; s.torso.rotation.z += 0.35 * h; s.head.rotation.x = 0.55 * h * -1; s.head.rotation.y = Math.sin(ph * 0.6) * 0.5 * (1 - h); s.armL.rotation.set(-0.95 + 0.6 * h, 0, 0.25); s.armR.rotation.set(-1.05 + 0.7 * h, 0, -0.3); s.elL.rotation.x = s.elR.rotation.x = 0.9 * (1 - h); if (q.hit > 0) q.hit = Math.min(1, q.hit + dt / 0.5); if (q.sink > 0) { q.sink = Math.min(1.7, q.sink + dt * (0.2 + q.sink * 2)); if (q.sink >= 1.7) { g.remove(s.root); return true; } } });
  return (v.tc = q);
}
const CPK = { hatch: () => [0.62, -0.13, 0.05], ride: { park: [-0.72, 2.43, 1.25, 0.1], lee: [1.0, 1.7, 3.42, 0.2], han: [-1.05, 1.7, 3.42, -0.2] } };
/* the K2 we fight from: its gun, its recoil, and where its cupola is as the turret turns */
function cpK2(S, c) {
  const v = c.v, m = v.m, K = { v, kick: 0, aim: null, ty: 0, c }; if (!v.tc) cpTC(v); v.o.armed = v.armed = false;
  G.updaters.push((dt) => { if (!m.root.parent || G.cpKK !== K) return true; K.kick = Math.max(0, K.kick - dt); m.tube.position.z = 0.42 * smooth(clamp(K.kick / 0.5, 0, 1)); const t = K.aim ? clamp(angDiff(v.yaw, Math.atan2(-(K.aim.x - v.pos.x), -(K.aim.z - v.pos.z))), -0.9, 0.9) : 0; K.ty += clamp(angDiff(K.ty, t), -0.75 * dt, 0.75 * dt); m.turret.rotation.y = K.ty; K.on = Math.abs(angDiff(K.ty, t)) < 0.02; });
  G.cpKK = K; return K;
}
async function cpShell(S, K, at, fn) { K.aim = at.clone(); const t0 = G.time; await S.until(() => K.on || G.time - t0 > 2.4); await S.wait(0.12); cpFire(K, at); await S.wait(0.12); explode(at, { noPlayer: true, noAlly: true, size: 4, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.6); flashLight(at, 0xffa040, 150, 90, 0.4); if (fn) fn(); await S.wait(0.8); K.aim = null; }
/* our three on the back of it, holding on, firing past us */
function cpHang(S, k, v, from) {
  const a = S.sq[k], [x, y, z, r] = CPK.ride[k]; a.follow = a.goal = a.route = a.goTo = null; a.hold = true; a.noShoot = false; a.invuln = true; let t = from ? 0 : 9, fc = rand(0.4, 1.5), b = 0, rec = 0, ph = rand(0, 6); const w = v3(), f0 = v3(); a.rideOn = true;
  a.puppet = (q, dt) => { t += dt; const R = v.m.root, tur = k === 'park', o = tur ? v.m.turret : R; o.updateWorldMatrix(true, false); w.set(x, y - (tur ? 1.57 : 0), z + (tur ? 0.05 : 0)); o.localToWorld(w); const u = clamp((t - 0.25) / 0.85, 0, 1), e = smooth(u); if (u < 1) { f0.copy(from()); q.pos.lerpVectors(f0, w, e); q.pos.y += Math.sin(u * Math.PI) * 0.75; } else q.pos.copy(w); q.lastPos.copy(q.pos); if (u >= 1 && !q.landed) { q.landed = true; if (from) { SFX.impact(q.pos); SFX.metal(q.pos); } }
    const tg = u >= 1 && !G.cpNoFire ? aliveEnemies().find((n) => !n.ignored && n.pos.distanceTo(q.pos) < 90 && Math.abs(angDiff(v.yaw, Math.atan2(-(n.pos.x - q.pos.x), -(n.pos.z - q.pos.z)))) < 1.3) : null, yw = tg ? Math.atan2(-(tg.pos.x - q.pos.x), -(tg.pos.z - q.pos.z)) : v.yaw + r + Math.sin(G.time * 0.5 + ph) * 0.35; q.yaw += angDiff(q.yaw, yw) * Math.min(1, dt * 4); fc -= dt; rec = damp(rec, 0, 14, dt);
    if (tg && fc <= 0) { if (b <= 0) b = randi(2, 4); b--; rec = 1; fc = b > 0 ? 0.13 : rand(1.2, 2.6); const h = tg.eye(v3()).add(v3(rand(-1, 1), rand(-0.6, 0.5), rand(-1, 1))), mz = q.eye(v3()); mz.y -= 0.15; tracer(mz, h, [1, 0.8, 0.4], 420); SFX.shot('rifle', mz); }
    const land = u >= 1 ? Math.max(0, 1 - (t - 1.1) * 2) : 0; q.m.root.position.copy(q.pos); q.m.root.rotation.order = 'YXZ'; q.m.root.rotation.set(R.rotation.x * 0.7 + (u < 1 ? -0.25 : 0), q.yaw, R.rotation.z * 0.7 + Math.sin(G.time * 2.3 + ph) * 0.025); poseSoldier(q.m, { moving: u < 1, speed: 4, crouch: u < 1 ? 0.2 : 0.85 + land * 0.15, aim: tg ? 1 : 0.2, walk: t * 7, pitch: tg ? Math.atan2(tg.pos.y + 1.2 - q.pos.y - 1.1, 40) : 0, recoil: rec }, dt); };
}
/* the lorry-loads in the open beds, turned round on us over the tailboard */
function cpRiders(S, c, n) {
  const v = c.v; c.men = []; for (let i = 0; i < n; i++) { const x = (i % 2 ? 0.55 : -0.55), z = 2.55 - Math.floor(i / 2) * 1.0, a = enemy(v.pos.x, v.pos.z, { tag: 'cv', state: 'combat', hp: 80, acc: 0.25 }), ph = rand(0, 6); a.noPool = true; let fc = rand(0.5, 2), b = 0, rec = 0; c.men.push(a); const w = v3();
    a.puppet = (q, dt) => { const R = v.m.root; w.set(x, 1.27, z); R.localToWorld(w); q.pos.copy(w); q.lastPos.copy(w); const dx = P.pos.x - w.x, dz = P.pos.z - w.z, d = Math.hypot(dx, dz), yw = Math.atan2(-dx, -dz); q.yaw += angDiff(q.yaw, yw) * Math.min(1, dt * 5); fc -= dt; rec = damp(rec, 0, 14, dt); if (d < 120 && fc <= 0 && !G.cpNoFire) { if (b <= 0) b = randi(3, 6); q.shoot(PT); rec = 1; b--; fc = b > 0 ? 0.11 : rand(0.8, 1.9); }
      q.m.root.position.copy(w); q.m.root.rotation.set(R.rotation.x * 0.5, q.yaw, R.rotation.z * 0.5 + Math.sin(G.time * 2.4 + ph) * 0.03); poseSoldier(q.m, { moving: false, speed: 0, crouch: i % 3 === 0 ? 0.35 : 0.8, aim: d < 130 ? 1 : 0.3, walk: 0, pitch: Math.atan2(P.eyePos.y - w.y - 1.3, d), recoil: rec }, dt); }; }
}
/* the officer in the hatch of the last carrier but none: cap, and looking back at us */
function cpHead(v) { const T = v.m.turret || v.m.root, s = makeSoldierMesh('enemy', { bare: true, unarmed: true, face: faceOf('그 장교') || undefined }); s.root.rotation.order = 'YXZ'; cpCap(s); T.add(s.root); G.updaters.push((dt) => { if (!s.root.parent || !v.m.root.parent) return true; poseSoldier(s, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0, skipIK: true }, dt); s.root.position.set(0.32, -0.15, 0.15); T.updateWorldMatrix(true, false); const l = T.worldToLocal(P.eyePos.clone()); s.root.rotation.y = Math.atan2(-l.x, -l.z); s.armL.rotation.set(-0.9, 0, 0.3); s.elL.rotation.x = 0.9; s.armR.rotation.set(-0.9, 0, -0.3); s.elR.rotation.x = 0.9; }); return s; }

async function cpChase(S) { cpSun();
  P.bounds = null; G.armorFree = true; const H = G.cpChase && G.cpChase.tok === G.token ? G.cpChase : null; G.cpChase = null; G.cpNoFire = false; const at = (q, d) => (q ? -q.pos.z : d); if (!H && CP.tok === G.token) for (const c of [...CP.cars]) { c.v.remove(); cpDrop(c); }
  const lead = cpCar(S, at(H && H.lead, 1884), -8, { v: H && H.lead, type: 'k808' }), kc = cpCar(S, at(H && H.k2, 1860), -8, { v: H && H.k2, type: 'k2', armed: false }), me = cpCar(S, at(H && H.me, 1834), -8, { v: H && H.me, type: 'k808' }), K = cpK2(S, kc), V = kc.v; for (const c of [lead, kc, me]) c.free = true;
  P.ride = { obj: me.v.m.root, off: CPO.slice() }; P.locked = false; P.noFire = false; P.hideVM = false; P.yawLim = null; P.speedMul = 1; P.noSprint = false; S.give('k21mg'); for (const k of ['park', 'lee', 'han', 'yoon']) if (S.sq[k]) S.sq[k].remove(); if (!H) { P.yaw = 0; P.pitch = 0; giTunnelCollapse(S, -1540, GT.z1, -1684, []); S.fade(0, 1.2); }
  G.hitMul = 0.5; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2) P.hp = Math.min(100, P.hp + 6); });
  /* them: well up the road and round the bend */
  const conv = [], add = (s, lat, type, o = {}) => { const c = cpCar(S, s, lat, { type, team: 'enemy', armed: type === 'bmp', reload: 5, canvas: false, hp: type === 'bmp' ? 620 : 950 }); c.fix = c.free = true; c.want = 0; c.v.invuln = !!o.inv; c.acc = 3; c.lat1 = Math.sign(lat) * 14.6; c.spin1 = pick([-1, 1]) * rand(0.2, 0.38); c.brk = 3.2; /* hit, it runs off on to the pavement: our lane stays ours */ conv.push(c); return c; };
  const t1 = add(2196, -6.8, 'truck'), t2 = add(2216, 5.6, 'truck'), b1 = add(2240, -5.2, 'bmp'), t3 = add(2262, 8.4, 'truck'), boss = add(2290, 5.0, 'bmp', { inv: true }); for (const t of [t1, t2, t3]) cpRiders(S, t, 6); cpHead(boss.v);
  const drive = S.every(0.05, () => { if (G.cpEnd) return true; for (const c of [t1, b1]) { const by = c.s > 2596 && c.s < 2654; if (by && c.f0 == null) { c.f0 = c.file; c.file = -12.4; } else if (!by && c.f0 != null && c.s > 2654) { c.file = c.f0; c.f0 = null; } } /* the two on our side of the median go round the bus */ const liv = conv.filter((c) => !c.dead && !c.off && c !== boss); liv.forEach((c, i) => { const gap = c.s - kc.s; if (gap > 105 && kc.sp < 4) { c.want = 0; return; } c.want = clamp(kc.sp + (38 + i * 19 - gap) * 0.4, 0, 18); }); const gb = boss.s - kc.s, wb = Math.max(74, 52 + liv.length * 19); boss.want = clamp(kc.sp + (wb - gb) * 0.4, 0, 18); }); G.cpEnd = false; void drive;
  /* all three away together */
  const base = 11.5; lead.want = me.want = kc.want = base; S.obj('도주하는 적 부대를 추격하라'); S.sayBg('박도현 중위', '밟아. 한 놈도 보내지 마.', { dur: 2 });
  const run = S.every(0.05, () => { if (G.cpEnd || me.dead) return true; lead.want = clamp(base + (me.s + 46 - lead.s) * 0.3, 3, 15); kc.want = clamp(base + (me.s + 22 - kc.s) * 0.3, 3, 15); }); 
  await S.until(() => me.s > 1935); const rk = (c, dx) => { const p = cpAt(c.s + c.sp * 0.55 + 1, c.lat + dx), a = cpAt(c.s + 95, 14.5), A = v3(a.x, 2, a.z), B = v3(p.x, 1.7, p.z); SFX.shot('rpg', A); let u = 0; const key = {}; return new Promise((res) => G.updaters.push((dt) => { u += dt / 0.55; const k = Math.min(1, u), q = A.clone().lerp(c.v.pos.clone().setY(1.7), k); ribbon(key, q, { life: 2.4, s0: 0.16, s1: 1.1, a: 0.6, c: [0.72, 0.7, 0.67], seg: 7 }); particle({ add: true, x: q.x, y: q.y, z: q.z, life: 0.07, size: 1.1, color: [1, 0.7, 0.35] }); if (k < 1) return; explode(q, { noPlayer: true, noAlly: true, size: 2.6, dmg: 0, vdmg: 0 }); SFX.explosion(q, 2.2); flashLight(q, 0xffa040, 90, 60, 0.3); void B; res(); return true; })); };
  await rk(lead, 0); lead.brk = 3.4; cpKill(S, lead, -15.2, 0.35); S.sayBg('한지운 하사', '1호차 피격!', { dur: 1.2 }); await S.wait(1.7);
  await rk(me, 0); G.shake = 1.5; damagePlayer(18, me.v.pos.clone().add(v3(5, 2, -5)), true); SFX.metal(P.pos); SFX.ring && SFX.ring(2.5); S.stop(run);
  /* the engine goes: fire from the louvres in front of us, the hull dragging to one side */
  const fr = me.v.m.root, fire = addEmitter(me.v.pos.clone(), 'fire', 1.1, 22), smk = addEmitter(me.v.pos.clone(), 'smoke', 2.0, 5); G.updaters.push(() => { if (me.dead) { fire.life = smk.life = 0.01; return true; } fr.localToWorld(fire.pos.set(0.7, 2.1, -2.2)); fr.localToWorld(smk.pos.set(0.7, 2.6, -2.2)); });
  me.acc = 1; me.want = 8.5; me.file = -9.2; kc.file = -5.1; kc.fix = me.fix = true; G.hitMul = 0.25; S.take('k21mg'); P.noFire = true; P.hideVM = true; handsSet('brace'); HANDS.k = 0.6; const side = S.every(0.05, () => { if (me.dead) return true; kc.want = clamp(me.sp + (me.s - 1.2 - kc.s) * 0.9, 2, 16); if (Math.random() < 0.3) G.shake = Math.max(G.shake, 0.12); });
  S.sayBg('박도현 중위', '엔진 나갔다! 이 차는 끝이야! 전차 붙여!', { dur: 2.4 }); await S.wait(1.4); S.sayBg('박도현 중위', '옆에 붙었다! 넘어가! 뛰어!', { dur: 1.8 }); S.obj('옆에 붙은 K2로 뛰어라');
  { const t0 = G.time; await S.until(() => (Math.abs(kc.s - me.s) < 3.2 && Math.abs(kc.lat + 5.1) < 0.7) || G.time - t0 > 7); }
  await cpLeap(S, me, kc); S.stop(side);
  /* the others, one after another, across the same gap */
  const Y = V.yaw; squad(S, ['park', 'han', 'lee'].map((k, i) => ({ key: k, name: { park: '박도현 중위', han: '한지운 하사', lee: '리선우 병장' }[k], x: me.v.pos.x - 1, z: me.v.pos.z + i }))); const roof = (d) => () => me.v.m.root.localToWorld(v3(0.9, 2.62, d));
  for (const k of ['park', 'han', 'lee']) S.sq[k].puppet = (q, dt) => { const w = roof({ park: 0.2, han: 1.1, lee: 2.0 }[k])(); q.pos.copy(w); q.lastPos.copy(w); q.yaw = V.yaw - Math.PI / 2; q.m.root.position.copy(w); q.m.root.rotation.set(0, q.yaw, 0); poseSoldier(q.m, { moving: false, speed: 0, crouch: 0.75, aim: 0, walk: 0, pitch: 0 }, dt); };
  await fwLook(S, Y + 1.5, 0.05, 0.6); cpHang(S, 'park', V, roof(0.2)); await S.wait(0.55); cpHang(S, 'han', V, roof(1.1)); await S.wait(0.6); cpHang(S, 'lee', V, roof(2.0)); await S.wait(1.2);
  cpKill(S, me, -13.6, 0.7); kc.fix = false; kc.file = -5.2; kc.want = 9; G.shake = 1; S.sayBg('한지운 하사', '다 탔습니다! 가십쇼!', { dur: 1.4 }); await S.wait(0.7);
  /* a burst across the turret, and the man in the cupola goes back in his hatch */
  fwLook(S, V.yaw - 0.15, 0.12, 0.8); await S.wait(0.7); const tc = V.tc, tp = tc.g.getWorldPosition(v3()).add(v3(0, 1.2, 0)); for (let i = 0; i < 9; i++) S.later(i * 0.06, () => { const q = tc.g.getWorldPosition(v3()).add(v3(rand(-0.7, 0.7), rand(0.7, 1.5), rand(-0.3, 0.3))), a = cpAt(kc.s + 70, 13); tracer(v3(a.x, 2.4, a.z), q, [0.6, 1, 0.5], 420); FX.sparks(q, 4); SFX.metal(q); }); void tp; S.later(0.2, () => { tc.hit = 0.01; FX.blood(tc.g.getWorldPosition(v3()).add(v3(0, 1.3, 0))); }); await S.wait(1.3); S.sayBg('리선우 병장', '전차장이 맞았습네다!', { dur: 1.4 }); tc.sink = 0.01; await S.wait(1.3);
  await S.say('박도현 중위', '…기관총이 비었다.', { dur: 1.5 }); await S.wait(0.35); S.sayBg('박도현 중위', '서한준. …잡아라.', { dur: 2.2 }); await S.wait(0.6);
  hint('<kbd>F</kbd> 포탑 기관총 잡기', 5); S.obj('포탑 기관총을 잡아라'); { const t0 = G.time; let r = false; await S.until(() => { r = r || K0('KeyF'); return r || (G.testMode && G.time - t0 > 0.6) || G.time - t0 > 6; }); } hint('', 0.01);
  /* up the bustle, over the roof and down into the ring */
  { const E = G.cpE, a = E.position.clone(), b = v3(0.2, 1.57 + 0.86, 1.5), h = CPK.hatch(), c = v3(h[0], 1.57 + h[1], h[2] - 0.05), p0 = P.pitch, y0 = P.yaw; handsSet('ladder'); await S.tween(0.8, (k) => { E.position.lerpVectors(a, b, k); E.position.y += Math.sin(k * Math.PI) * 0.12; HANDS.k = k * 2; P.pitch = lerp(p0, -0.35, k); P.yaw = y0 + angDiff(y0, V.yaw) * k; }); SFX.metal(P.pos); await S.tween(0.75, (k) => { E.position.lerpVectors(b, c, k); P.crouch = 0.5 * (1 - k); P.pitch = lerp(-0.35, 0, k); }); handsSet(null); }
  P.crouchOn = false; P.prone = 0; cpSeat(V); if (V.m.mg) V.m.mg.visible = false; S.give('k6'); P.switchT = 0.4; P.noFire = false; G.hitMul = 0.4; S.obj('전부 쓸어버려라'); hint('<kbd>좌클릭</kbd> — 탄은 떨어지지 않아요', 5);
  /* the minute */
  kc.want = 12.4; kc.acc = 1.6; S.later(0.5, () => { if (MUSIC.playing !== GI.bgm) S.music(GI.bgm); });
  cpSides(S, kc); cpBus(S, kc); cpRoadblock(S, kc, K); S.until(() => kc.s > 2760).then(() => { const L = conv.filter((c) => c !== boss && !c.dead); L.forEach((c, i) => S.later(i * 3.2, () => { if (c.dead) return; cpShell(S, K, c.v.pos.clone().add(v3(0, 1.2, 0)), () => cpWreck(S, c)); })); });
  for (const c of conv) if (c !== boss) S.until(() => c.dead).then(() => { for (const a of c.men || []) if (a.alive) a.hurt(9999, PT); });
  const said = [['한지운 하사', '1호 트럭 잡았다!'], ['리선우 병장', '더 있습네다! 앞에!'], ['한지운 하사', '계속 쏴! 멈추지 마!']]; let nd = 0; S.every(0.3, () => { const n = conv.filter((c) => c.dead).length; if (n > nd && n <= 3) { S.sayBg(said[n - 1][0], said[n - 1][1], { dur: 1.4 }); } nd = Math.max(nd, n); return G.cpEnd; });
  S.until(() => kc.s > 2570).then(() => S.sayBg('박도현 중위', '저 맨 앞 장갑차. …저놈이다.', { dur: 2.4 }));
  S.until(() => kc.s > 2340).then(() => ydAir(S)); S.until(() => kc.s > 2660).then(() => cpBurning(S));
  await S.until(() => kc.s > 2872); G.cpEnd = true; for (const c of conv) if (c !== boss && !c.dead) cpWreck(S, c);
  /* left at the crossing and in at the gate, his carrier first: m10a-lawn.js */
  boss.top = 13; kc.top = 10.5; lwSet(S); boss.want = 13; await S.until(() => boss.s > 2930);
  S.later(4.4, async () => { SFX.radio(); await S.radio('상황실', '교전 중에 국회에 불이 붙었다. 국회 경비대와 직원 서른여 명이 안에 갇혀 있다. 서둘러라.', { dur: 3.8 }); S.sayBg('박도현 중위', '들었지. 다 타기 전에 꺼내 온다.', { dur: 2 }); });
  S.later(0.2, () => S.sayBg('리선우 병장', '국회로 들어갑네다!', { dur: 1.6 }));
  await lwGateIn(S, kc, boss, K); S.stop(regen); S.take('k6'); G.cpHall = { tok: G.token, k2: V }; G.hitMul = 1; G.armorFree = false; G.cpNoFire = true;
}
const K0 = (k) => !!K[k];
/* one of theirs brought down by something that is not our gun */
function cpWreck(S, c) { const v = c.v; if (!v.alive) return; v.invuln = false; v.hp = 0; v.die(); for (const a of c.men || []) if (a.alive) a.hurt(9999, null); }
/* our place in the ring, wherever the turret points */
function cpSeat(V) { const h = CPK.hatch(); P.ride = { obj: V.m.turret, off: h }; if (G.cpE) { G.cpE.parent && G.cpE.parent.remove(G.cpE); G.cpE = null; } }
/* across: out of the hatch, a step on the roof, and the gap with the road going by under it */
async function cpLeap(S, me, kc) {
  const E = new THREE.Group(), a = me.v.m.root, b = kc.v.m.root; G.cpE = E; G.world.add(E); P.locked = true; P.vel.set(0, 0, 0); P.hideVM = true; const w = (o, x, y, z) => o.localToWorld(v3(x, y, z)); E.position.copy(w(a, ...CPO)); P.ride = { obj: E, off: [0, 0, 0] }; let st = 0, u = 0, on = true; const p = [() => w(a, ...CPO), () => w(a, 1.05, 2.62, 1.0), () => w(b, -0.35, 1.7, 3.45)];
  G.updaters.push(() => { if (!on) return true; const A = p[Math.max(0, st - 1)](), B = p[st](); E.position.lerpVectors(A, B, u); if (st === 2) E.position.y += Math.sin(u * Math.PI) * 1.05; if (st === 1) E.position.y += Math.sin(u * Math.PI) * 0.2; });
  fwLook(S, kc.v.yaw - Math.PI / 2 - 0.25, -0.22, 0.9); st = 1; handsSet('brace'); await S.tween(0.95, (k) => { u = k; HANDS.k = k; P.crouch = 0.6 * k; }); SFX.metal(P.pos); hint('<kbd>Space</kbd> 뛰기', 5); { const t0 = G.time; let r = false; await S.until(() => { r = r || K0('Space') || K0('KeyF') || K0('KeyW'); return r || (G.testMode && G.time - t0 > 0.4) || G.time - t0 > 5; }); } hint('', 0.01);
  st = 2; u = 0; handsSet('reach'); noiseBurst({ dur: 0.7, f: 500, f2: 1400, type: 'bandpass', q: 0.8, gain: 0.5, att: 0.25 }); await S.tween(0.72, (k) => { u = k; HANDS.k = k; P.crouch = 0.6 * (1 - k); P.pitch = lerp(-0.22, -0.3, k); }, (k) => k); on = false; G.shake = 0.9; SFX.impact(P.pos); SFX.metal(P.pos); if (AU.ctx) dlThud(1);
  b.attach(E); E.position.set(-0.35, 1.7, 3.45); E.rotation.set(0, 0, 0); P.ride = { obj: E, off: [0, 0, 0] }; P.crouchOn = true; handsSet('cling'); S.tween(0.5, (k) => { HANDS.k = k; E.position.y = 1.7 - 0.12 * Math.sin(k * Math.PI); }); S.obj(null);
}
/* rifles and a rocket on the pavement, every seventy metres or so. The rocket man goes first, or his rocket comes */
function cpSides(S, kc) {
  for (const [s, sd] of [[2204, 1], [2258, -1], [2308, 1], [2350, -1], [2560, 1], [2606, -1], [2668, 1], [2716, -1], [2772, 1], [2826, -1], [2876, 1]]) { let men = null, fired = false; S.every(0.15, () => { if (G.cpEnd || !kc.v.m.root.parent) return true; const d = s - kc.s; if (!men && d < 185) { men = [0, 1, 2, 3].map((i) => { const p = cpAt(s - 5 + i * 2.8, sd * (15.2 + (i % 2) * 1.6)); return enemy(p.x, p.z, { tag: 'side', hold: true, view: 170, crouch: i % 2 === 0, kind: i === 2 ? 'heavy' : 'rifle', acc: 0.6 }); }); men[3].isAT = true; soldierTube(men[3], 'rpg', { aim: () => kc.v.pos }); men[3].noShoot = true; }
    if (men && !fired && d < 74) { fired = true; if (men[3].alive) { if (Math.random() < 0.7) S.sayBg('한지운 하사', (sd > 0 ? '우측' : '좌측') + ' 로켓!', { dur: 1 }); S.later(1.5, () => { const a = men[3]; if (!a.alive || G.cpEnd) return; const A = a.eye(v3()), q = cpAt(kc.s + kc.sp * 0.7 + 7, kc.lat + sd * 2.6), B = v3(q.x, 0.2, q.z); SFX.shot('rpg', A); let u = 0; const key = {}; G.updaters.push((dt) => { u += dt / 0.62; const k = Math.min(1, u), p = A.clone().lerp(B, k); ribbon(key, p, { life: 2.2, s0: 0.15, s1: 1, a: 0.55, c: [0.72, 0.7, 0.67], seg: 7 }); if (k < 1) return; explode(p, { noPlayer: true, noAlly: true, size: 2.2, dmg: 0, vdmg: 0 }); SFX.explosion(p, 1.8); G.shake = Math.max(G.shake, 0.9); damagePlayer(16, p, true); return true; }); }); } }
    if (d < -34) { for (const a of men || []) if (a.alive || a.m.root.parent) S.later(a.alive ? 0 : 4, () => a.remove()); return true; } }); }
}
/* a bus burning across our lane: 55 tonnes do not go round it. The gun goes up over its roof, the bow takes it amidships, and from then on it is
   exactly where the bow has put it: pushed on ahead and swinging round until it comes off our left shoulder */
function cpBusMake() {
  const b = makeElecCity(0x3f9a45, { burnt: true }); b.doors.forEach((d, i) => d.set(i ? 0.5 : 1)); const r = b.root || b; r.position.set(0, 0, 0); r.rotation.set(0, 0, 0);
  const g = new THREE.Group(), B = new THREE.Box3(); for (const [q, m, cast] of pfFlat(r)) { const k = new THREE.Mesh(q, m); k.castShadow = cast; k.receiveShadow = true; g.add(k); q.computeBoundingBox(); B.union(q.boundingBox); } g.userData.box = B; return g;
}
function cpBus(S, kc) {
  const s0 = 2640, p = cpAt(s0, -5.6), g = G.cpBusM = cpBusMake(), B = g.userData.box, hw = Math.max(-B.min.x, B.max.x), hl = (B.max.z - B.min.z) / 2, zc = (B.max.z + B.min.z) / 2, gy = G.groundAt(p.x, p.z), V = kc.v, bar = V.m.barrel; kc.busS = s0;
  let on = false, up = 0, vx = 0, vz = 0, w = 0, t = 0, yaw = p.yaw + 0.78; const q = v3(p.x, gy, p.z); /* q: the middle of the bus on the road */
  const f = addEmitter(v3(p.x, gy + 2.2, p.z), 'fire', 1.8, 24), sm = addEmitter(v3(p.x, gy + 3, p.z), 'smoke', 2.6, 5);
  const put = () => { g.position.set(q.x - Math.sin(yaw) * zc, gy, q.z - Math.cos(yaw) * zc); g.rotation.set(0, yaw, 0); f.pos.set(q.x, gy + 2.2, q.z); sm.pos.set(q.x, gy + 3, q.z); }; put(); G.world.add(g);
  /* two boxes on the ground, hull and bus: how deep, and which way the bus has to go to be out of it */
  const HW = 1.95, HL = 3.95, hit = () => {
    const fx = -Math.sin(V.yaw), fz = -Math.cos(V.yaw), hx = V.pos.x, hz = V.pos.z, dx = q.x - hx, dz = q.z - hz, ax = [[fx, fz], [-fz, fx], [Math.sin(yaw), Math.cos(yaw)], [Math.cos(yaw), -Math.sin(yaw)]]; let best = 1e9, n = null;
    for (const [x, z] of ax) { const d = dx * x + dz * z, r = HL * Math.abs(fx * x + fz * z) + HW * Math.abs(-fz * x + fx * z) + hl * Math.abs(Math.sin(yaw) * x + Math.cos(yaw) * z) + hw * Math.abs(Math.cos(yaw) * x - Math.sin(yaw) * z), o = r - Math.abs(d); if (o <= 0) return null; if (o < best) { best = o; n = d < 0 ? [-x, -z] : [x, z]; } }
    return { o: best, n }; };
  /* never through the median on our right nor the buildings on the left */
  const keep = () => { const c = cpAt(kc.s, 0), cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), l = (q.x - c.x) * cs - (q.z - c.z) * sn, a = yaw - c.yaw, e = hl * Math.abs(Math.sin(a)) + hw * Math.abs(Math.cos(a)), m = clamp(l, Math.min(-e - 0.45, Math.max(-13.2, e - 17.6)), -e - 0.45) - l; q.x += m * cs; q.z -= m * sn; };
  G.updaters.push((dt) => { if (G.world !== g.parent || !V.m.root.parent) return true; const d = s0 - kc.s; if (d < 34 && !on) up = damp(up, 1, 2.6, dt); if (on) { t += dt; if (t > 1.7) up = damp(up, 0, 1.6, dt); } if (d < 40) bar.rotation.x = 0.36 * smooth(clamp(up * 1.1, 0, 1)); if (d > 14) return;
    const fx = -Math.sin(V.yaw), fz = -Math.cos(V.yaw), rx = -fz, rz = fx; q.x += vx * dt; q.z += vz * dt; yaw += w * dt; let h = hit(), any = h;
    for (let i = 0; h && i < 6; i++) { q.x += h.n[0] * (h.o + 0.01); q.z += h.n[1] * (h.o + 0.01); keep(); h = hit(); }
    for (let i = 0; h && i < 60; i++) { q.x += fx * 0.1; q.z += fz * 0.1; keep(); h = hit(); } /* pinned against something: then it goes on ahead of the bow */
    if (any) { if (!on) { on = true; G.shake = Math.max(G.shake, 1.5); SFX.metal(q); SFX.explosion(q, 1.2); SFX.impact(q); kc.sp *= 0.72; for (let i = 0; i < 34; i++) particle({ add: true, x: q.x + rand(-2, 2), y: gy + rand(0.5, 2.6), z: q.z + rand(-2, 2), vx: rand(-7, 7), vy: rand(2, 9), vz: rand(-9, 3), life: rand(0.4, 1.1), size: 0.12, color: [1, 0.7, 0.3], grav: 11 }); }
      const front = Math.max(0, fx * any.n[0] + fz * any.n[1]), sp = kc.sp; vx = damp(vx, fx * sp * 0.96 * front - rx * 3.4, 7, dt); vz = damp(vz, fz * sp * 0.96 * front - rz * 3.4, 7, dt);
      /* taken off its middle by the bow, it swings until it lies along the road */
      const a = angDiff(yaw, V.yaw), al = Math.abs(a) > Math.PI / 2 ? a - Math.sign(a) * Math.PI : a; w = damp(w, clamp(al * 1.6, -1.1, 1.1), 4, dt);
      if (Math.random() < 0.5) { SFX.metal(q); FX.sparks(v3(q.x - any.n[0] * 1.6, gy + 0.5, q.z - any.n[1] * 1.6), 5); } }
    else if (on) { const e = Math.exp(-dt * 2.4); vx *= e; vz *= e; w *= e; }
    put(); g.rotation.z = clamp(Math.hypot(vx, vz) * 0.012, 0, 0.09);
    const gone = (V.pos.x - q.x) * fx + (V.pos.z - q.z) * fz; if (on && gone > 14 && Math.hypot(vx, vz) < 0.1) { bar.rotation.x = 0; addCollider(q.x - 2.6, gy, q.z - 2.6, q.x + 2.6, gy + 2.9, q.z + 2.6); return true; } });
}
/* one tank left behind to hold the bridge: he shoots first, and high */
function cpRoadblock(S, kc, K) {
  const p = cpAt(2362, -19.4), t = new Vehicle('tank', p.x, p.z, { yaw: p.yaw + Math.PI, speed: 0, armed: false, invuln: true, hp: 4000 }); t.unoverlap = t.unwall = () => {};
  S.until(() => kc.s > 2206 || G.cpEnd).then(async () => { S.sayBg('한지운 하사', '다리 앞 적 전차!', { dur: 1.3 }); await S.wait(1.5); t.m.root.updateMatrixWorld(true); const mz = t.m.muzzle.getWorldPosition(v3()), q = V3(kc.v.pos.x - 2.6, 3.4, kc.v.pos.z + 6); FX.muzzle(mz, v3().subVectors(q, mz).normalize(), 5); SFX.shot('cannon', mz); tracer(mz, q, [1, 0.6, 0.3], 520); await S.wait(0.2); SFX.metal(P.pos); G.shake = 1.1; FX.sparks(kc.v.m.turret.getWorldPosition(v3()).add(v3(-1, 0.8, 0)), 20); await S.wait(0.5); await cpShell(S, K, t.pos.clone().add(v3(0, 1.6, 0)), () => { t.invuln = false; t.die(); }); });
}
const V3 = (x, y, z) => v3(x, y, z);

/* ================= the steps ================= */
async function cpHall(S) {
  if (AS.tour) return asTour(S);
  cpSun(); cpBurning(S); const H = G.cpHall && G.cpHall.tok === G.token ? G.cpHall : null, cp = Math.max(S.cpGet ? S.cpGet() : 0, AS.from || 0); AS.from = 0; G.cpHall = null; G.cpNoFire = false; P.bounds = null; G.hitMul = 1; let V; lwSet(S);
  const O = cpOfficer(-872, -1880, 0); cpKeep(O); O.floor = true; O.m.root.visible = false; O.gun.visible = true;
  if (H) { V = H.k2;
  /* down off the tank */
  { const E = new THREE.Group(), p = P.pos.clone(); G.world.add(E); E.position.copy(p); P.ride = { obj: E, off: [0, 0, 0] }; P.locked = true; const R = V.m.root, a = R.localToWorld(v3(-0.3, 2.44, 1.4)), b = R.localToWorld(v3(-1.3, 1.7, 3.3)), c = R.localToWorld(v3(-1.5, 0, 5.0)); c.y = G.groundAt(c.x, c.z); handsSet('brace'); for (const [u, w, d, h] of [[p, a, 0.7, 0.1], [a, b, 0.55, 0.05], [b, c, 0.55, 0.25]]) { await S.tween(d, (k) => { E.position.lerpVectors(u, w, k); E.position.y += Math.sin(k * Math.PI) * h; HANDS.k = k; }); SFX.metal(P.pos); } G.shake = 0.2; SFX.impact(P.pos); handsSet(null); const y = P.yaw; P.ride = null; setPlayer(c.x, c.z, y); G.world.remove(E); P.locked = false; P.noFire = false; P.hideVM = false; P.crouchOn = false; P.switchT = 0.4; if (P.weapons.includes('k6')) S.take('k6'); }
  const A = S.sq, off = { park: [2.6, 1.8], han: [-2.4, 3.6], lee: [2.4, 4.6] }; for (const k in off) { const a = A[k]; if (a.puppet) { const f = a.pos.clone(), R = V.m.root, to = R.localToWorld(v3(off[k][0], 0, off[k][1])); to.y = G.groundAt(to.x, to.z); let t = -rand(0, 0.5); a.puppet = (q, dt) => { t += dt; const u = clamp(t / 0.8, 0, 1); q.pos.lerpVectors(f, to, smooth(u)); q.pos.y = lerp(f.y, to.y, u * u) + Math.sin(u * Math.PI) * 0.35; q.lastPos.copy(q.pos); q.m.root.position.copy(q.pos); q.m.root.rotation.set(0, q.yaw, 0); poseSoldier(q.m, { moving: u > 0 && u < 1, speed: 3, crouch: u >= 1 ? 0.6 : 0.3, aim: 0, walk: t * 8, pitch: 0 }, dt); if (u >= 1) { q.puppet = null; q.invuln = false; q.rideOn = q.landed = false; } }; } }
    for (const k of ['park', 'han', 'lee']) { const a = A[k]; a.hold = true; a.follow = null; } }
  else { V = new Vehicle('tank', LW.x + LW.k2[0], LW.z + LW.k2[1], { team: 'ally', armed: false, invuln: true, speed: 0, yaw: LW.k2[2] }); V.unoverlap = V.unwall = () => {}; cpTC(V); V.tc.g.remove(V.tc.m.root); if (V.m.mg) V.m.mg.visible = false; lwSmokes(V); lwTrack(V.pos.clone(), LW.k2[2]); const p = [[5, 11], [-3, 88.4], [-12, 252.6]][Math.min(cp, 2)]; S.player(LW.x + p[0], LW.z + p[1], Math.PI); squad(S, [{ key: 'park', name: '박도현 중위', x: LW.x + p[0] + 2.4, z: LW.z + p[1] + 0.4 }, { key: 'han', name: '한지운 하사', x: LW.x + p[0] - 2.2, z: LW.z + p[1] - 0.6 }, { key: 'lee', name: '리선우 병장', x: LW.x + p[0] + 1, z: LW.z + p[1] - 2.2 }]); S.fade(0, 1); }
  P.speedMul = 1; const B = lwSet(S); if (cp < 3) await lwLawn(S, H, cp); else aiSkip(S, B, cp); void O; /* the officer waits on the roof (next stage), and until that is built the river follows straight on */
  await aiFight(S, B, cp); await cpQuiet(S); S.flashlight(false); await cpRiver(S);
}
/* he steps out from behind a column. The others lower their rifles; this one is not theirs */
async function cpLast(S, O) {
  const A = S.sq, py = AS.py, zf = AS.front, X = [-872 - G.asm.sp / 2, -872 + G.asm.sp / 2, -872], a = enemy(-872, zf + 6, { tag: 'boss', hold: true, hp: 110, view: 10, y: py }); a.noPool = true; a.noShoot = true; a.ignored = true; a.m.root.visible = false; let spot = 1, u = 1, from = v3(X[2], py, zf + 6), to = v3(X[1] + 3.6, py, zf + 3.6), out = 0, fc = 1.6, pk = 0; O.go = null; O.floor = true; O.deck = false; O.face = null; O.rate = 8; O.m.root.visible = true; O.p.copy(from); O.live = false; O.v = 0; let done = false;
  a.puppet = (q, dt) => { q.m.root.visible = false; if (u < 1) { u = Math.min(1, u + dt / Math.max(0.6, from.distanceTo(to) / 4.2)); const p = O.p.clone(); O.p.lerpVectors(from, to, smooth(u)); O.v = Math.min(4.5, O.p.distanceTo(p) / Math.max(dt, 1e-3)); O.yaw += angDiff(O.yaw, Math.atan2(-(to.x - from.x), -(to.z - from.z))) * Math.min(1, dt * 8); O.q = {}; O.R = null; pk = 1.2; } else { O.v = damp(O.v, 0, 8, dt); O.yaw += angDiff(O.yaw, Math.atan2(-(P.pos.x - O.p.x), -(P.pos.z - O.p.z))) * Math.min(1, dt * 6); pk -= dt; O.R = () => { const d = v3().subVectors(P.eyePos, O.p).setY(0).normalize(); return O.p.clone().add(v3(d.x * 0.55 - d.z * 0.12, 1.42, d.z * 0.55 + d.x * 0.12)); }; O.q = { ...DLP.guard, tx: -0.08 }; fc -= dt; if (fc <= 0 && P.alive && !done) { fc = rand(0.8, 1.5); const m = O.p.clone().add(v3(0, 1.45, 0)), hit = Math.random() < 0.35 && rayWorld(m, v3().subVectors(P.eyePos, m).normalize(), m.distanceTo(P.eyePos)).t >= m.distanceTo(P.eyePos) - 0.4, t = P.eyePos.clone().add(hit ? v3() : v3(rand(-0.8, 0.8), rand(-0.3, 0.6), rand(-0.8, 0.8))); SFX.shot('pistol', m); FX.muzzle(m.clone().addScaledVector(v3().subVectors(t, m).normalize(), 0.7), v3().subVectors(t, m).normalize(), 0.7); tracer(m, t, [1, 0.8, 0.4], 420); if (hit) damagePlayer(11, m, false); }
      if (pk < -4.5) { spot = (spot + 1) % 3; from = O.p.clone(); to = v3(X[spot] + (spot === 2 ? 0 : 3.6), py, zf + (spot === 2 ? 8 : 3.6)); u = 0; } }
    q.pos.copy(O.p); q.lastPos.copy(O.p); q.yaw = O.yaw; q.m.root.position.copy(O.p); dlPose(O, dt); };
  u = 0; for (const k of ['park', 'han', 'lee']) { const m = A[k]; m.noShoot = true; m.follow = null; m.goTo = null; m.hold = true; m.wantCrouch = true; } S.stopLead && S.stopLead(); duckSfx(0.6, 1.5);
  S.sayBg('한지운 하사', '저놈… 저 새끼입니다!', { dur: 1.5 }); await S.wait(1.3); S.sayBg('박도현 중위', '쏘지 마. …서한준.', { dur: 2.4 }); const mk = S.every(0.1, () => { if (!a.alive) return true; G.objPos = O.p.clone().add(v3(0, 1.9, 0)); }); S.obj('그 장교를 끝내라');
  await S.until(() => !a.alive); done = true; S.stop(mk); G.objPos = null; S.obj(null); a.m.root.visible = false; S.later(0.05, () => a.remove()); a.m.root.visible = false;
  /* he goes down against the foot of a column, and that is all it is */
  { const d = v3().subVectors(P.pos, O.p).setY(0).normalize(), w = v3(O.p.x - d.x * 0.5, py, O.p.z - d.z * 0.5); if (Math.abs(w.z - (zf + 2.2)) < 2.2) w.z = zf + 4.6; const f = O.p.clone(); O.R = null; O.v = 0; O.rate = 5; O.hands = 3; O.br = 0; O.look = null; O.gun.parent && G.world.attach(O.gun); const g0 = O.gun.position.clone(); FX.blood(O.p.clone().add(v3(0, 1.2, 0))); let t = 0; G.updaters.push((dt) => { t += dt; if (!O.m.root.parent) return true; O.p.lerpVectors(f, w, smooth(clamp(t / 0.6, 0, 1))); O.q = t < 0.45 ? { hy: 0.62, tx: 0.2, lL: 0.9, kL: -1.4, lR: 0.7, kR: -1.5, hx: 0.3 } : { ...DLP.sit, tx: 0.3, hx: -0.75, hh: 0.3, tz: 0.14 }; dlPose(O, dt); O.gun.position.y = Math.max(py + 0.03, g0.y - 4.9 * t * t); if (O.gun.position.y > py + 0.04) O.gun.rotation.x += dt * 5; return t > 60; }); S.later(0.5, () => SFX.metal(O.p)); }
  await S.wait(2.6); duckSfx(1, 3);
}
/* over the bridge the smoke thins: 여의도 stands up in front of us all at once */
function ydAir(S) { const a = G.env.fogD; let n = 0; S.every(0.25, () => { n++; S.env({ fogD: lerp(a, 0.0021, smooth(Math.min(1, n / 18))) }); return n >= 18; }); }
/* nobody says anything. The dome stands (2026-12-27 user) */
async function cpQuiet(S) { const A = S.sq; for (const k of ['park', 'han', 'lee']) { const m = A[k]; if (!m) continue; m.noShoot = true; m.wantCrouch = false; } S.obj(null); await S.wait(1.6); await S.fade(1, 2.6); await S.wait(0.8); }
/* a burning room behind a tall window: white-hot at the sill, orange above, soot and the bars of the frame in front of it */
function asHotMat() {
  if (MATS.ashot) return MATS.ashot; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), L = g.createLinearGradient(0, 128, 0, 0); for (const [k, v] of [[0, '#ffd27a'], [0.18, '#ff9a34'], [0.45, '#d9520f'], [0.75, '#6e1f06'], [1, '#1c0a05']]) L.addColorStop(k, v); g.fillStyle = L; g.fillRect(0, 0, 64, 128);
  fixedDice('ashot', () => { for (let i = 0; i < 34; i++) { const x = rnd() * 64, h = 20 + rnd() * 75, w = 4 + rnd() * 9; g.fillStyle = i % 3 ? 'rgba(255,' + (120 + rnd() * 90 | 0) + ',40,0.22)' : 'rgba(20,6,2,0.3)'; g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x - w * 0.6, 128 - h * 0.6, x + w * 0.3, 128 - h); g.quadraticCurveTo(x + w, 128 - h * 0.5, x + w, 128); g.fill(); } });
  g.fillStyle = '#0c0705'; for (const x of [0, 30, 61]) g.fillRect(x, 0, 3, 128); for (const y of [0, 42, 85, 125]) g.fillRect(0, y, 64, 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (MATS.ashot = new THREE.MeshBasicMaterial({ map: t }));
}
/* the Assembly on fire: flame out of the windows and over the edge of the roof, its light on the columns and the steps, a wall of smoke going up
   from behind the dome. It is lit from our crossing of the bridge on, and burns until the end */
function cpBurning(S) {
  const A = AS, Q = G.asm; if (Q.fire === G.token) return; Q.fire = G.token; const em = (x, y, z, k, a, b) => addEmitter(v3(x, y, z), k, a, b), hot = Q.hot.filter((w) => w[5] < 1), M = asHotMat();
  hot.forEach(([x, y, z, w, h], i) => { if (i % 2 === 0) em(x, y + h * 0.7, z - 0.5, 'fire', 1.5, 13); if (i % 3 === 0) em(x, y + h + 0.6, z - 0.7, 'smoke', 1.5, 2.2); });
  for (const [x, z, a] of [[66, -40, 2.6], [54, -47, 1.8], [68, -14, 2.4], [60, 8, 2]]) { em(A.x + x, A.h + 4, A.z + z, 'fire', a, 18); em(A.x + x, A.h + 6, A.z + z, 'smoke', a * 1.5, 3.2); }
  for (const [x, z] of [[62, -20], [52, 16]]) em(A.x + x, A.h + 9, A.z + z, 'smoke', 5.5, 1.8);
  /* the big flames, thrown by hand: long tongues up the front from the broken windows, and the roof alight along both edges and round the foot of the dome */
  const tongue = hot.filter((w, i) => i % 3 === 0).slice(0, 14), roof = [[46, -48, 0.7], [56, -48, 1], [66, -44, 1.3], [70, -28, 1.1], [70, -10, 1], [62, -34, 1.2]]; let bn = 0;
  const blaze = (dt) => { const d = Math.hypot(P.pos.x - A.x, P.pos.z - A.front); if (d > 420) return; bn += dt * (d > 200 ? 30 : 75); while (bn > 1) { bn--; const r = Math.random();
    if (r < 0.42) { const [x, y, z, w, h] = pick(tongue); particle({ add: true, x: x + rand(-w, w) * 0.4, y: y + rand(-0.1, 0.45) * h, z: z - rand(0.3, 1), vx: rand(-0.5, 0.5), vy: rand(3.5, 7.5), vz: rand(-1.6, -0.4), life: rand(0.5, 1), size: rand(1.4, 2.8), size1: 0.4, alpha: 0.8, color: [1, rand(0.36, 0.6), 0.12] }); }
    else if (r < 0.92) { const [x, z, k] = pick(roof); particle({ add: true, x: A.x + x + rand(-4, 4), y: A.h + 4.5 + rand(0, 1.5), z: A.z + z + rand(-2, 2), vx: rand(-1, 1), vy: rand(6, 12) * k, vz: rand(-1.4, 0.4), life: rand(0.6, 1.3), size: rand(3, 6) * k, size1: 1, alpha: 0.8, color: [1, rand(0.32, 0.55), 0.1] }); }
    else { const [x, z, k] = pick(roof); particle({ x: A.x + x, y: A.h + 9, z: A.z + z, vx: rand(-1, 3), vy: rand(6, 10), vz: rand(-1, 1), life: rand(7, 11), size: 6 * k, size1: 26, alpha: 0.5, color: [0.13, 0.1, 0.085] }); } } };
  const gr = new THREE.Object3D(); G.world.add(gr); const L = [[44, 29, 60, 4], [0, 9.8, 44, 9], [46, 54, 80, 14]].map(([x, y, d, z]) => hostLamp(gr, 0xff7a2c, 0, d, 1.1, A.x + x, y, A.front + z));
  let t = 0; const tok = G.token; G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt; const f = (k) => 0.72 + 0.16 * Math.sin(t * 7.3 + k * 2) + 0.12 * Math.sin(t * 17.1 + k * 5); L.forEach((l, i) => { l.userData.I = [320, 130, 520][i] * f(i); }); { const g = 0.75 + 0.4 * f(3); M.color.setRGB(g, g, g); }
    blaze(dt);
    if (Math.random() < dt * 14 && P.pos.distanceTo(v3(A.x, 0, A.front)) < 190) { const x = P.pos.x + rand(-26, 26), z = P.pos.z + rand(4, 34); particle({ add: true, x, y: P.pos.y + rand(3, 15), z, vx: rand(-1.4, 1.4), vy: rand(-0.7, 0.5), vz: rand(-3.4, -1), life: rand(2.5, 5), size: rand(0.03, 0.08), color: [1, rand(0.4, 0.65), 0.15] }); } });
  /* the sky over it goes with it: the haze takes the colour of the fire, what is not lit by it falls dark */
  const f0 = G.env.fogD; let n = 0; S.every(0.25, () => { n++; const k = smooth(Math.min(1, n / 26)); G.csFire = k; S.env({ fogD: lerp(f0, 0.0019, k) }); return n >= 26; });
}
/* the river, that evening */
async function cpRiver(S) {
  const A = S.sq; for (const a of aliveEnemies()) a.remove(); for (const k of ['park', 'han', 'lee']) if (A[k]) A[k].remove(); const R = (x, z) => { const p = ydRv(x, z); return { x: p.x, z: p.z }; }; { const p = R(-228.4, -2556); setPlayer(p.x, p.z, ydRvYaw(1.12)); } P.pitch = 0.02; P.locked = true; P.noFire = true; P.hideVM = true; P.yawLim = [1.15, 1.1]; S.obj(null); G.objPos = null;
  squad(S, [{ key: 'park', name: '박도현 중위', ...R(-230.7, -2559.4) }, { key: 'lee', name: '리선우 병장', ...R(-230.8, -2554.6) }, { key: 'han', name: '한지운 하사', ...R(-230.7, -2563.6) }]); for (const [k, y] of [['park', 1.5], ['lee', 1.35], ['han', 1.75]]) { const a = A[k] || S.sq[k]; a.hold = true; a.noShoot = true; a.follow = null; a.yaw = a.faceYaw = ydRvYaw(y); a.wantCrouch = k === 'lee'; }
  /* the city on the other bank, on fire from end to end */
  const fires = []; for (let i = 0; i < 16; i++) { const p = ydRv(rand(-1050, -940), -2080 - i * 62 + rand(-20, 20)); fires.push([p.x, rand(8, 70), p.z, rand(0.8, 1.7)]); } const burn = S.every(0.05, () => { for (const [x, y, z, k] of fires) { if (Math.random() < 0.7) particle({ add: true, x: x + rand(-9, 9) * k, y: y + rand(-6, 6), z: z + rand(-9, 9) * k, vy: rand(6, 14), life: rand(0.8, 1.7), size: 16 * k, size1: 5, alpha: 0.75, color: [1, rand(0.32, 0.55), 0.12] }); if (Math.random() < 0.07) particle({ x, y: y + 14, z, vx: rand(3, 6), vy: rand(9, 14), vz: rand(-3, 1), life: rand(9, 14), size: 16 * k, size1: 70 * k, alpha: 0.5, color: [0.1, 0.085, 0.08] }); } }); void burn;
  G.csNight = 1; G.csFire = 0; G.csK = 1.15; csApply(1.15); S.env({ fogD: 0.0009, exposure: (G.env.exposure ?? 1) * 1.1 }); S.music('sad'); await S.wait(0.6); await S.fade(0, 3); await S.wait(3.2); const p = S.sq.park;
  await S.say('박도현 중위', '윤 중사. 보고해—', { dur: 1.5 }); p.faceYaw = ydRvYaw(2.3); await S.wait(3.4);
  await S.say('리선우 병장', '…한 명입네다.', { dur: 2 }); await S.wait(1.1); await S.say('리선우 병장', '전사, 한 명.', { dur: 2.2 }); p.faceYaw = ydRvYaw(1.5); await S.wait(3.6); await S.say('박도현 중위', '…내일, 한강 건넌다.', { dur: 2.6 }); await S.wait(2.2); await S.fade(1, 3.2); P.yawLim = null; P.locked = false; P.hideVM = false; P.noFire = false;
}
