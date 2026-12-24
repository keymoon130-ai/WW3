/* ================= 인천: the airport assault (2026-12-24) =================
   Beach -> our Black Hawks (헬릭스 2) to the raised road of 제2터미널 -> through the building on foot -> out of the bus gate into the war on
   the apron: a transport shot down in front of us, a second one blown up in the air by our own charge -> the Black Hawk again, up the
   north road over their missile roofs, the fleet and 영종대교 under and beside us, the deck of 청라하늘대교 raked from the door.
   Everything heavy (aircraft, crews, ships, the pieces of the transport) is built with the mission and waits hidden: nothing is made in play. */
const AP_MEN = [['park', '박도현 중위', [0.62, -0.91, 2.0], 0], ['lee', '리선우 병장', [0, -0.91, 2.0], 0], ['han', '한지운 하사', [-0.62, -0.91, 2.0], 0], ['yoon', '윤하린 중사', [0.62, -0.91, -0.4], Math.PI]];
const AP_LZ = { beach: [22, -447], kerb: [-779, -1000], apron: [-470, -1060], deck: [5, -2551] };
function icnBuild(S) {
  const A = G.ap = { nap: false }; airSfxLoad();
  const heli = (i, men) => { const H = m7Uh(-1200 - i * 40, 160, 700, 0, i === 0); H.root.visible = false; H.root.userData.noGuard = true; H.men = men; H.seated = m7Seated(H.root, men.map(([, name, p, ry]) => [name, ...p, ry])); for (const r of H.seated.rigs) r.root.visible = false; return H; };
  A.mine = heli(0, AP_MEN); A.wing = [1, 2].map((i) => heli(i, [[0, '이준호 상병', [0.42, -0.91, 2.0], 0], [1, '정우성 일병', [-0.42, -0.91, 2.0], 0], [2, '오태민 병장', [0.62, -0.91, -0.4], Math.PI]]));
  G.ygIl = ygTransportPark(); A.il2 = ygTransportPark({ x: -425, z: -960, yaw: Math.PI, hush: true }); A.bits = icnSplit(A.il2.m); A.jets = [0, 1].map(() => { const j = makeJetMesh(); j.root.scale.setScalar(1.05); j.root.visible = false; j.root.userData.noGuard = true; G.world.add(j.root); return j; });
  A.fleet = ygFleetPark(); ygWavesPark(); ygHulk(0);
}
/* a transport's own triangles sorted into nose, wings and tail (and what holds them together): the pieces it breaks into */
function icnSplit(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), B = [[], [], [], [], []], C = [[0, 0, -14], [-13, 2, -3], [13, 2, -3], [0, 4, 16], [0, 0, 2]], a = v3(), m4 = new THREE.Matrix4();
  root.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.normal) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position; m4.multiplyMatrices(inv, o.matrixWorld); const V = []; for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i).applyMatrix4(m4); V.push([a.x, a.y, a.z]); }
    for (let i = 0; i + 2 < V.length; i += 3) { const x = (V[i][0] + V[i + 1][0] + V[i + 2][0]) / 3, z = (V[i][2] + V[i + 1][2] + V[i + 2][2]) / 3, k = x < -3.6 && z < 9 ? 1 : x > 3.6 && z < 9 ? 2 : z < -7 ? 0 : z > 9 ? 3 : 4; for (const q of [V[i], V[i + 1], V[i + 2]]) B[k].push(q[0] - C[k][0], q[1] - C[k][1], q[2] - C[k][2]); } });
  const M = mat('apchunk', { color: 0x3c3f41, rough: 0.8, metal: 0.2, side: THREE.DoubleSide });
  return B.map((b, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(b.length / 3 * 2), 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M); m.visible = false; m.castShadow = true; G.world.add(m); return { m, at: v3(...C[k]) }; });
}
/* one of ours called up from where it waits out of sight */
function icnCall(H, x, y, z, yaw) { H.alive = true; H.root.visible = true; H.cp = null; H.pv = null; H.sp = 0; H.acc = 0; H.lift = H.liftV = H.liftClr = 0; H.wv = null; H.lastYaw = undefined; H.yaw = yaw; H.yawRate = 0; H.landed = false; H.calm = false; H.vCap = undefined; H.root.userData.noGuard = false; m7HeliPose(H, v3(x, y, z), 0); if (H.root.userData.fly) { const f = H.root.userData.fly; f.off = f.ov = 0; f.pbase = null; f.out = null; } }
function icnPark(H) { H.root.visible = false; H.root.userData.noGuard = true; H.flying = false; H.flyId = (H.flyId || 0) + 1; if (H.hov) { H.hov.stop(); H.hov = null; } m7HeliPose(H, v3(-1200, 160, 700), 0); }
/* down onto a spot: the flight model brings her in, the guard is off for the last of it (she is meant to touch), then she sits */
async function icnLand(S, H, pts, at, yaw, o = {}) {
  const [x, y, z] = at; const free = o.near || 150; S.until(() => Math.hypot(H.pos.x - x, H.pos.z - z) < free).then(() => { H.root.userData.noGuard = true; });
  /* the flare: the nose comes up a little over the last stretch, and goes down again as she settles */
  let fl = true; S.every(0.02, () => { if (!fl) return true; const d = Math.hypot(H.pos.x - x, H.pos.z - z); H.pitchBias = 0.085 * smooth(clamp((95 - d) / 60, 0, 1)) * smooth(clamp(d / 22, 0, 1)); });
  await flyPath(H, [...pts, v3(x, y + (o.over ?? 2.4), z)], Object.assign({ speed: 36, dec: 3, slow: [150, 12], weave: 0.5, faceEnd: yaw, faceDist: 60, endSpeed: 0.2, free }, o)); fl = false;
  H.root.userData.noGuard = true; H.hov = m7Hover(H, v3(x, y, z), yaw, { land: true, sink: 0.85 }); H.calm = true; await Promise.race([S.until(() => H.landed), S.wait(8)]);
}
function icnGo(H) { if (H.hov) { H.hov.stop(); H.hov = null; } H.calm = false; if (H.unblock) { H.unblock(); H.unblock = null; } }
/* she lifts and leaves: the guard back once she is well clear of what she stood on */
function icnLeave(S, H, pts, o = {}) { icnGo(H); S.later(6, () => { if (H.flying) H.root.userData.noGuard = false; }); return flyPath(H, [(H.cp || H.pos).clone(), ...pts], Object.assign({ speed: 40 }, o)); }
/* the men in, one behind the other: each runs to the door, and where he stood his seated self climbs */
function icnIn(S, H, men, gap = 0.8) {
  const door = () => H.root.localToWorld(v3(-2.1, -1.65, 0.13)); let free = Promise.resolve();
  return Promise.all(men.map(async (a, i) => { const [, , p, ry] = H.men[i], rig = H.seated.rigs[i]; if (!a || !a.alive) { rig.root.visible = true; return; } await S.wait(i * gap); const d = door(), side = H.root.localToWorld(v3(-3.6, -1.65, 0.13 + (i - 1) * 1.1)); a.follow = null;
    const prev = free; let done; free = new Promise((r) => { done = r; }); S.route(a, [...bhRound(H, a), [side.x, side.z, { run: true }]]); await S.until(() => !a.alive || Math.hypot(a.pos.x - side.x, a.pos.z - side.z) < 1.3); await prev;
    S.route(a, [[d.x, d.z, { run: true }]]); await S.until(() => !a.alive || Math.hypot(a.pos.x - d.x, a.pos.z - d.z) < 0.75); SFX.step(false); a.remove(); S.later(0.95, done); await bhClimb(H, rig, p, ry, m7Sit); }));
}
/* and out: down off the sill one after the other, each off to his own spot. y = the floor out there */
async function icnOut(S, H, to, y, make) {
  const all = []; for (const [i, [key, name, p, ry]] of H.men.entries()) { const rig = H.seated.rigs[i]; if (!rig.root.visible) continue; all.push(bhClimb(H, rig, p, ry, m7Sit, -1).then(() => { rig.root.visible = false; H.root.updateMatrixWorld(true); const d = H.root.localToWorld(v3(-1.95, -1.65, 0.13)), [x, z] = to[i]; let a;
      if (make) { a = ally(d.x, d.z, { y: y + 0.05, hp: 200, acc: 1.5 }); a.yaw = H.yaw + Math.PI / 2; make.push(a); } else { const old = S.sq[key]; if (old && old.alive) old.remove(); delete S.sq[key]; squad(S, [{ key, name, x: d.x, z: d.z, yaw: H.yaw + Math.PI / 2, o: { y: y + 0.05 } }]); a = S.sq[key]; }
      a.hold = true; a.home = v3(x, y, z); S.route(a, [[x, z, { run: true }]]); SFX.step(false); })); await S.wait(0.8); }
  await Promise.all(all);
}
/* while we ride: their rifles only seem to reach us, wounds close, the view stays in the door */
function icnRide(S, H) {
  const hm = G.hitMul, on = () => P.ride && P.ride.obj === H.root; G.hitMul = 0.35; G.rideMiss = true; G.rideFar = 110; P.ride.vel = H.vel; let t = 0;
  G.updaters.push((dt) => { if (!on() || G.mode !== 'play') { G.rideMiss = false; G.rideFar = 0; G.hitMul = hm; return true; } P.yawLim = P.ride.rope ? null : [H.yaw + Math.PI / 2, 1.5]; /* (on the rope he turns in to face it) */ if ((t += dt) > 0.5) { t = 0; if (P.alive && P.hp < 100 && G.time - P.lastHit > 2) P.hp = Math.min(100, P.hp + 6); } });
}
/* started from a checkpoint: already in our seats */
function icnSeat(H) { for (const r of H.seated.rigs) r.root.visible = true; H.k4.k = 1; H.k4.place(); P.ride = { obj: H.root, off: M7UH.seat.slice(), frame: true }; P.yaw = H.yaw + Math.PI / 2; P.pitch = 0; }
async function icnStepOut(S, H, y, over = 0.6) { S.take('doorgl'); if (curId() === 'doorgl' || !P.weapons.length) S.give('rifle'); const o = H.root.localToWorld(v3(-3.0, 0, over)); o.y = y; await m7HeliOut(S, H, o); }
/* a group on a floor: placed a man at a time, a tenth of a second apart (all at once stalls the picture) */
function icnMen(S, tag, y, list, o = {}) { ygHoldAlive(); list.forEach(([x, z, k], i) => S.later(i * 0.1, () => { const a = enemy(x, z, Object.assign({ tag, y: y + 0.03, hold: true, view: 90, crouch: i % 2 === 1, kind: k ? 'heavy' : 'rifle', acc: 0.85 }, o)); a.yaw = o.yaw ?? Math.PI / 2; })); return list.length; }

/* ---------------- 3. 천둥: the call on the beach, the flight to 제2터미널 ---------------- */
async function icnBoardBeach(S) {
  const A = G.ap, H = A.mine, [lx, lz] = AP_LZ.beach, gy = (x, z) => G.groundAt(x, z) + 1.65; P.bounds = [-170, -640, 180, 900];
  for (const v of G.vehicles) if (v.alive && v.team === 'ally' && !v.air && !v.o.anchor && v.type !== 'acv') { const s = v.pos.x < ygCx(v.pos.z) ? -6.5 : 6.5, pts = []; if (v.pos.z > -462) for (const p of (v.path || []).slice(v.pi)) pts.push(p); for (let z = Math.min(v.pos.z, -470) - 14; z > YG.air1; z -= 14) pts.push(v3(ygCx(z) + s, 0, z)); v.path = pts; v.pi = 0; v.stopped = false; v.speed = 8; v.o.noDetour = true; v.o.yieldPeople = true; S.every(1, () => { if (!v.alive) return true; if (v.pos.z < -760 && v.pos.distanceTo(P.pos) > 280) { v.remove(); return true; } }); } /* our armour goes on by the south road; it is waiting at the bridge when we get there */
  S.obj('해안도로에 집결');
  await S.radio('인천상륙작전사령부', '천둥 하나, 적이 인천공항에서 수송기로 병력을 빼고 있다. 제2터미널로 강습해 계류장을 장악하라, 이상.', { dur: 4.6 });
  await S.say('박도현 중위', '천둥 하나, 알았다.', { dur: 1.6 });
  const beach = (H2, i, x, z, at, off) => { icnCall(H2, x + off, 34, 10 + at * 7, 0); H2.sp = 34; return icnLand(S, H2, [(H2.cp).clone(), v3(x + off * 0.5, 33, -150), v3(x - 2, 26, -290), v3(x, 14, z + 62)], [x, gy(x, z), z], rand(-0.12, 0.12)); };
  const land = [beach(A.wing[0], 0, -52, -444, 0, -18), beach(H, 1, lx, lz, 13, 6), beach(A.wing[1], 2, 70, -449, 30, 22)];
  await S.say('박도현 중위', '천둥, 주목! 우리 팀이 인천공항을 뚫는다. 헬기를 타고 이동한다.', { dur: 3.4 });
  ygHoverOut(S); /* our lift is on its way in: the hovercraft close up and go back for the second wave */
  S.radio('헬릭스 2-1', '여기 헬릭스 2-1, 해안도로 접근 중. 모래바람 조심하라.', { dur: 2.8 }); S.obj('블랙호크 접근 — 착륙지점 대기', v3(lx - 9, gy(lx, lz), lz + 1));
  for (const [i, k] of ['park', 'lee', 'yoon', 'han'].entries()) { const a = S.sq[k]; if (a && a.alive) { a.follow = null; S.route(a, [[lx - 9.5 - (i % 2) * 1.4, lz - 3 + i * 2, { run: i < 2 }]]); } }
  /* two sections of ours for the other two aircraft, up out of the dunes to where they come down */
  const teams = [[-52, -444], [70, -449]].map(([x, z]) => [0, 1, 2].map((k) => { const a = ally(x - 13 - rand(0, 3), z + 12 + k * 2, { hp: 300 }); a.hold = true; S.route(a, [[x - 9 - rand(0, 1.5), z - 2 + k * 2, { run: true }]]); return a; }));
  /* the wash: sand torn up under each of them as she comes down */
  S.every(0.05, () => { for (const Q of [H, ...A.wing]) { const h = Q.pos.y - G.groundAt(Q.pos.x, Q.pos.z); if (!Q.root.visible || h > 13 || Q.pos.z < -470) continue; const a = rand(0, TAU), r = rand(3, 8); particle({ x: Q.pos.x + Math.cos(a) * r, y: G.groundAt(Q.pos.x, Q.pos.z) + 0.3, z: Q.pos.z + Math.sin(a) * r, vx: Math.cos(a) * rand(7, 13), vy: rand(0.4, 2), vz: Math.sin(a) * rand(7, 13), life: rand(0.8, 1.6), size: rand(1, 2), size1: rand(4, 7), alpha: 0.3 * (1 - h / 14), color: [0.7, 0.64, 0.52], drag: 1.6 }); } return G.phaseI !== 2 || H.sp > 20; });
  land.forEach((p, i) => { if (i !== 1) p.then(() => icnIn(S, A.wing[i ? 1 : 0], teams[i ? 1 : 0])); });
  m7UhBlock(H); await land[1]; S.say('박도현 중위', '탑승! 한 명씩, 머리 숙이고!', { dur: 2 });
  await Promise.race([icnIn(S, H, AP_MEN.map(([k]) => S.sq[k])), S.wait(11)]);
  await S.use(H.root.localToWorld(v3(-2.1, -0.65, 0.13)), '블랙호크 탑승', 3.2);
  for (const [i, [k]] of AP_MEN.entries()) { const a = S.sq[k]; if (a && a.alive) a.remove(); delete S.sq[k]; H.seated.rigs[i].root.visible = true; }
  await m7HeliBoard(S, H); P.bounds = null;
}
async function icnFlyIn(S) {
  const A = G.ap, H = A.mine, F = T2.F3; m7UhGrip(S, H); icnRide(S, H); S.env({ fogD: 0.0012 }); S.obj('인천공항 제2터미널로');
  S.radio('헬릭스 2-1', '전원 탑승. 천둥, 꽉 잡아라. 이륙한다!', { dur: 2.2 });
  for (const [i, W] of A.wing.entries()) S.later(1.2 + i * 2.3, () => { const o = i ? 46 : 38, z = i ? 70 : 34; icnLeave(S, W, [v3(W.pos.x - 6, 24, W.pos.z - 12), v3(-70 + o * 0.4, 62, -560 + z), v3(-235 + o, 70, -680 + z), v3(-385 + o, 80, -860 + z), v3(-400 + o, 98, -1180 + z), v3(-430, 84, -1420 - o * 0.6), v3(-600, 66, -1440 - o * 0.4), v3(-850 - i * 24, 60, -1330)], { speed: 37 }).then(() => icnWingKerb(S, W, i)); });
  /* their men and trucks out on the apron, for the door gun as we go down the face of the terminal */
  icnMen(S, 'apr', YG.land, [[-520, -846], [-526, -842, 1], [-515, -851], [-508, -850], [-531, -851], [-590, -1112], [-585, -1118, 1], [-580, -1111], [-520, -1118], [-514, -1112], [-508, -1121, 1]], { view: 300, yaw: -Math.PI / 2 });
  for (const [x, z, r] of [[-522, -855, 0.4], [-512, -842, 1.2], [-584, -1105, 2.4]]) { const v = new Vehicle('truck', x, z, { team: 'enemy', armed: false, speed: 0 }); v.yaw = r; v.m.root.rotation.y = r; v.stopped = true; }
  icnMen(S, 'kerb', F, [[-764, -1016], [-766, -988, 1], [-763, -972], [-765, -1032], [-782, -958]], { view: 160, yaw: -0.4 });
  t2On(F, () => { sandbags(-768, -1012, 3.2, 0.2); sandbags(-769, -985, 3.2, -0.3); });
  S.until(() => H.pos.x < -200).then(() => S.sayBg('윤하린 중사', '인천공항입니다… 다 불타고 있습니다.', { dur: 2.6 }));
  S.until(() => H.pos.z < -800).then(() => S.sayBg('박도현 중위', '왼쪽이 제2터미널이다! 계류장 적 보이면 갈겨!', { dur: 2.6 }));
  S.until(() => H.pos.x < -640).then(() => S.radio('헬릭스 2-1', '뒤로 돌아 출국장 앞 고가도로에 내린다. 문 앞에 적!', { dur: 2.8 }));
  const flak = S.every(0.5, () => { if (!P.ride || P.ride.obj !== H.root || G.phaseI !== 2) return true; if (rnd() < 0.45) return; const g = v3(H.pos.x + rand(-300, -60), YG.land + 1, H.pos.z + rand(-260, 160)), aim = H.pos.clone().add(v3(rand(-26, 26), rand(4, 26), rand(-40, 20))); for (let i = 0; i < 4; i++) S.later(i * 0.08, () => tracer(g, aim.clone().add(v3(rand(-5, 5), rand(-5, 5), rand(-5, 5))), [1, 0.5, 0.25], 520)); });
  icnGo(H); S.later(5, () => { H.root.userData.noGuard = false; }); const [kx, kz] = AP_LZ.kerb;
  await icnLand(S, H, [(H.cp || H.pos).clone(), v3(20, 16, -455), v3(-20, 46, -520), v3(-130, 66, -590), v3(-290, 62, -660), v3(-400, 50, -780), v3(-432, 46, -900), v3(-436, 46, -1060), v3(-440, 50, -1210), v3(-500, 58, -1330), v3(-620, 74, -1384), v3(-735, 76, -1366), v3(-806, 66, -1296), v3(-838, 50, -1204), v3(-826, 35, -1130), v3(-796, 21, -1062), v3(-782, 15, -1024)], [kx, F + 1.65, kz], Math.PI, { speed: 40, acc: 5.5, dec: 3.5, slow: [180, 12], near: 330 });
  S.stop(flak); G.shake += 0.2; SFX.impact(H.pos); await S.wait(0.3); await S.say('박도현 중위', '하차! 하차! 입구로 붙어!', { dur: 1.5 });
}
/* the second and third aircraft put their sections down further along the raised road, and go */
async function icnWingKerb(S, W, i) {
  const z = i ? -1042 : -938, F = T2.F3; W.root.userData.noGuard = true; await flyPath(W, [(W.cp || W.pos).clone(), v3(-838, 47, z - 150), v3(-804, 28, z - 66), v3(-781, F + 4.4, z)], { speed: 28, dec: 3, weave: 0.4, faceEnd: Math.PI, faceDist: 60, endSpeed: 0.2, slow: [130, 11], free: 200 });
  W.hov = m7Hover(W, v3(-779, F + 1.65, z), Math.PI, { land: true, sink: 0.9 }); W.calm = true; await Promise.race([S.until(() => W.landed), S.wait(8)]);
  const men = []; await icnOut(S, W, [[-766, z - 3], [-767, z + 1], [-765, z + 4]], F, men);
  allyTeam(S, 0, -766, z, i ? [[-764, -1036, { w: 3 }], [-750, -1031, { w: 4 }], [-730, -1031, { w: 4 }], [-712, -1031, { w: 4 }]] : [[-764, -968, { w: 3 }], [-752, -969.5, { w: 4 }], [-730, -969.5, { w: 4 }], [-712, -969.5, { w: 4 }]], { men, y: F, lead: 34, acc: 1.5 });
  icnLeave(S, W, [v3(-790, 34, z + 30), v3(-830, 70, z + 190), v3(-900, 110, z + 700)]).then(() => icnPark(W));
}

/* ---------------- 4. inside 제2터미널 ---------------- */
async function icnInside(S) {
  const F = T2.F3, z = T2.z; G.upFloor = F; P.bounds = [-791, z - 61, -505, z + 61]; S.env({ exposure: 1.0 });
  icnMen(S, 'h1', F, [[-742, z + 17.4], [-734, z - 17.2, 1], [-724, z + 16.8], [-716, z - 10], [-712, z + 12, 1], [-728, z - 24.6], [-737, z + 25], [-706, z + 4], [-708, z - 16], [-722, z + 36.2]], { view: 80 });
  t2On(F, () => S.ammoCrate(-757.5, z + 9));
  S.until(() => P.pos.x > -752).then(() => { icnMen(S, 'h2', F, [[-689, z + 6.4], [-688.5, z - 9, 1], [-690, z - 1], [-697.6, z + 9.6], [-687.6, z + 2.6]]); });
  S.until(() => P.pos.x > -727).then(() => { icnMen(S, 'gd', F, [[-664, z - 10.8], [-663.4, z + 11.4, 1], [-672, z - 12.4], [-671, z + 13], [-662.5, z + 2.6], [-676, z - 24.6], [-664, z + 24.4]]); });
  S.until(() => P.pos.x > -690).then(() => { icnMen(S, 'p1', F, [[-640, z + 6.4], [-632, z - 6.2, 1], [-622, z + 9], [-612, z - 5], [-611, z + 6], [-616, z - 12.4]]); });
  S.until(() => P.pos.x > -640).then(() => { icnMen(S, 'p2', F, [[-584, z + 7], [-578, z - 6.6, 1], [-570, z + 3], [-563, z - 9.6], [-552, z + 6.4], [-549, z - 6]]); });
  S.until(() => P.pos.x > -585).then(() => { icnMen(S, 'lg', T2.F1, [[-514, z + 6.4], [-517, z - 6.4, 1], [-512.6, z + 1.6], [-520, z + 10.6]]); });
  /* the fight goes on around the building: blows that shake dust from the ceiling, glass going, the lamps flickering */
  const rumble = S.every(7, () => { if (P.pos.x > -530) return true; const p = v3(P.pos.x + rand(-60, 60), F + 30, z + pick([-1, 1]) * rand(90, 160)); SFX.explosion(p, 1.4); G.shake += rand(0.08, 0.2); for (let i = 0; i < 14; i++) particle({ x: P.pos.x + rand(-9, 9), y: F + rand(5, 6.5), z: P.pos.z + rand(-9, 9), vx: rand(-0.2, 0.2), vy: rand(-1.4, -0.4), vz: rand(-0.2, 0.2), life: rand(2, 4), size: 0.25, size1: rand(0.8, 1.6), alpha: 0.35, color: [0.75, 0.73, 0.68], drag: 0.4 }); });
  S.later(0.8, () => S.sayBg('윤하린 중사', '출국장에 적 다수! 탑승 수속 카운터 뒤입니다!', { dur: 2.4 }));
  S.until(() => P.pos.x > -676).then(() => S.sayBg('리선우 병장', '건물 안에 숲이 다 있습네다…', { dur: 2 }));
  S.until(() => P.pos.x > -634).then(() => S.sayBg('윤하린 중사', '오른쪽 창밖! 수송기에 병력을 싣고 있습니다!', { dur: 2.6 }));
  await S.lead('park', [
    [-764.5, z - 1.5, { run: true, crouch: true, fight: 'kerb', leave: 1, fightMax: 5 }],
    [-754.5, z - 3, { run: true, crouch: true, fight: 'h1', leave: 5, fightMax: 11 }],
    [-738, z - 6, { run: true, crouch: true, fight: 'h1', leave: 2, fightMax: 9 }],
    [-717, z - 3, { run: true, say: ['박도현 중위', '정면 보안검색대! 통과해서 탑승동으로 간다!'], bg: true }],
    [-704, z - 1.4, { crouch: true, fight: 'h2', leave: 1, fightMax: 9 }],
    [-691, z - 0.9, { run: true }],
    [-684, z + 0.6, { crouch: true, fight: 'gd', leave: 2, fightMax: 11, say: ['윤하린 중사', '실내정원입니다. 나무 뒤 조심하십시오!'], bg: true }],
    [-662, z + 0.6, { run: true }],
    [-653, z - 4.6, { crouch: true, fight: 'p1', leave: 3, fightMax: 9, say: ['한지운 하사', '탑승동이다! 유리창에 붙지 마!'], bg: true }],
    [-628, z - 4.6, { run: true, crouch: true, fight: 'p1', leave: 1, fightMax: 7 }],
    [-600, z - 4.6, { run: true, crouch: true, fight: 'p2', leave: 3, fightMax: 8 }],
    [-572, z - 4.6, { run: true, crouch: true, fight: 'p2', leave: 1, fightMax: 7 }],
    [-549, z, { run: true, say: ['박도현 중위', '버스 탑승구로 내려간다! 나가면 바로 계류장이다. 엄폐물부터 찾아!'], bg: true }],
    [-526.5, z, { crouch: true, fight: 'lg', leave: 1, fightMax: 7 }],
    [-513.5, z - 1.4, { run: true }],
  ], { follow: ['han', 'lee', 'yoon'], label: '박도현 중위를 따라 탑승동으로', waitDist: 15 });
  S.stop(rumble);
}

/* ---------------- 5. out onto the apron ---------------- */
async function icnRunway(S) {
  const A = G.ap, L = YG.land, z = T2.z, il = A.il2; G.upFloor = 0; P.bounds = [-560, z - 78, -398, z + 92]; S.env({ exposure: 1.12, fogD: 0.0011 }); G.hitMul = 0.6; for (const t of ['h1', 'h2', 'gd', 'p1', 'p2', 'kerb', 'apr']) for (const a of aliveEnemies(t)) a.remove();
  const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 3) P.hp = Math.min(100, P.hp + 4); });
  /* the war out there: our tanks from the beach against their armour across the runway, shells on the concrete, gunships over */
  const war = []; const V = (k, x, zz, o) => { const v = new Vehicle(k, x, zz, Object.assign({ armed: true, invuln: true, speed: 3.4, reload: 5, range: 420, yieldPeople: false, noDetour: true }, o)); war.push(v); return v; };
  V('tank', -352, -760, { team: 'ally', color: 0x4f5539, path: [[-352, -958]] }); S.later(0.3, () => V('tank', -374, -730, { team: 'ally', color: 0x4f5539, path: [[-374, -915]] })); S.later(0.6, () => V('bmp', -340, -1206, { team: 'enemy', path: [[-346, -1140]] })); S.later(0.9, () => V('tank', -396, -1235, { team: 'enemy', path: [[-396, -1165]] })); S.later(1.2, () => V('bmp', -418, -1262, { team: 'enemy', path: [[-418, -1190]] }));
  const shells = S.every(1.25, () => { if (G.phaseI !== 4) return true; if (truceOn()) return; const p = v3(rand(-390, -190), L, z + rand(-230, 230)); if (p.distanceTo(P.pos) < 34 || Math.abs(p.x + 425) < 34) return; explode(p, { noPlayer: true, size: rand(1.6, 3), radius: 4, dmg: 60 }); });
  const bullets = S.every(0.16, () => { if (G.phaseI !== 4) return true; if (truceOn() || rnd() < 0.4) return; const s = rnd() < 0.5 ? 1 : -1, a = v3(rand(-330, -230), L + 1.6, z + s * rand(120, 240)), b = v3(rand(-360, -210), L + rand(1, 6), z - s * rand(120, 260)); tracer(a, b, s > 0 ? [1, 0.75, 0.4] : [0.5, 1, 0.45], 520); });
  /* nothing is fired until the first transport is down: the take-off, the missile and the crash have the apron to themselves (2026-12-24 user).
     Their men are at the far side of the second transport, boarding; the crash brings them out at a run */
  G.truce = G.token; for (const a of aliveEnemies('lg')) { if (hiddenFromView(a.pos)) a.remove(); else a.noTruce = true; }
  /* its body stops men and rounds while it stands there (the wheels and the space under the wings stay open) */
  { const T = il.p; il.col = addCollider(T.x - 2.1, L + 1, T.z - 20, T.x + 2.1, L + 6, T.z + 20, {}); }
  const post = { ap: [[-467, z - 17], [-460, z + 8.6, 1], [-451, z - 7.4], [-449, z + 1], [-444, z + 20], [-458, z - 30, 1], [-446, z - 37], [-441, z - 16]], il: [[-431.5, z + 26], [-420, z + 20], [-431, z + 52, 1], [-419, z + 60], [-433, z + 12]] };
  icnMen(S, 'ap', L, post.ap.map((q, i) => [-413.5 + (i % 2) * 2.4, z + 28 + i * 3.1, q[2]]), { view: 200, acc: 0.8, yaw: Math.PI / 2 }); icnMen(S, 'il', L, post.il.map((q, i) => [-409 + (i % 2) * 2.2, z + 30 + i * 4.6, q[2]]), { view: 120, acc: 0.7, yaw: Math.PI / 2 });
  const rush = () => { for (const t of ['ap', 'il']) aliveEnemies(t).forEach((a, i) => { const q = post[t][i % post[t].length], n = q[1] > z + 40; S.later(rand(0, 1.6), () => { if (a.alive) S.route(a, [...(Math.abs(q[0] + 414.5) < 9 ? [] : [[-413 + rand(-1, 1), n ? z + 68 : z + 12, { run: true }], [-424, n ? z + 70 : z + 9, { run: true }]]), [q[0], q[1], { run: true, crouch: i % 2 === 1 }]], { force: true }); /* round the tail or the nose, never through the plane */ }); }); };
  const loose = () => { G.truce = 0; airPass('cobra', [-250, 46, -640], [-470, 40, -1500], { speed: 48, rockets: [[-346, -1160], [-396, -1195], [-448, -1120]] }); };
  ygTransportRun(S, { hold: () => P.pos.x > -507 }); /* its engines are running up as we come down the stair; it lets go once we are outside to see it */
  S.sayBg('박도현 중위', '나간다! 버스 뒤로 붙어!', { dur: 1.8 });
  await S.lead('park', [[-503.5, z - 1.2, { run: true }], [-489.5, z - 3.4, { run: true, crouch: true }]], { follow: ['han', 'lee', 'yoon'], label: '계류장으로 돌파', waitDist: 14 });
  /* nobody walks off while it goes down */
  await Promise.race([S.until(() => G.ygIlDown), S.wait(32)]); rush(); await S.wait(2.6); loose(); await S.wait(3.2);
  await S.say('윤하린 중사', '수송기가 한 대 더 있습니다! 정면, 엔진 돌리고 있습니다!', { dur: 2.6 });
  await S.say('한지운 하사', '저것도 확 쏴 버리죠!', { dur: 1.6 });
  await S.say('박도현 중위', '안 돼. 여기서 터지면 유류 배관까지 같이 간다. 폭탄을 심어서 하늘에서 날린다. 서한준, 연기 속으로 따라와!', { dur: 4.6 });
  await S.lead('park', [[-479, z - 7.6, { run: true, crouch: true, fight: 'ap', leave: 3, fightMax: 7 }], [-456.5, z + 0.4, { run: true }], [-445, z + 12, { run: true, crouch: true, fight: 'il', leave: 2, fightMax: 7 }], [-434.5, z + 32, { run: true, crouch: true }]], { follow: ['han', 'lee', 'yoon'], label: '연기에 숨어 수송기로 접근', waitDist: 13 });
  S.sayBg('박도현 중위', '바퀴 지지대다! 빨리 붙여! 엄호한다!', { dur: 2 });
  /* the strut between the wheels, on our side */
  const at = il.m.localToWorld(v3(3.06, -2.12, 0.3)); S.obj('수송기 착륙장치에 폭약 설치', at.clone()); await S.use(at.clone(), '폭약 설치', 2.6);
  const hm = G.hitMul; G.hitMul = 0.25; S.flashlight(true); /* it is black under the belly */ const ch = await bombPlant(S, { at: v3(3.052, -2.12, 0.3), face: Math.PI / 2, parent: il.m, quick: 1.15, floor: G.groundAt(-429, z + 40), eye: [0, 0.12, 0.62] }); G.hitMul = hm; S.flashlight(false);
  S.sayBg('서한준', '설치 완료!', { dur: 1.2 }); il.snd.set(0.5, 0, 30); S.later(0.8, () => S.sayBg('박도현 중위', '빠져! 빠져! 저거 움직인다!', { dur: 2 }));
  const roll = icnTakeoff(S, il); for (const a of aliveEnemies('il')) if (hiddenFromView(a.pos)) a.remove();
  await S.lead('park', [[-446, z + 13, { run: true }], [-447.5, z, { run: true }], [-450.5, z - 9.4, { run: true, crouch: true }]], { follow: ['han', 'lee', 'yoon'], label: '엄폐물 뒤로 물러나기', waitDist: 40 });
  S.obj('기폭 장치 준비 — 이륙할 때까지 대기'); const clack = bombClacker(S);
  if (il.p.y < L + 12) await S.say('박도현 중위', '기다려… 바퀴가 뜰 때까지 기다려…', { dur: 2.2 });
  await S.until(() => il.p.y > L + 27); S.sayBg('박도현 중위', '지금이다! 눌러!', { dur: 1.4 }); S.obj('기폭 장치 누르기');
  /* the device is in our hands: the prompt goes wherever we look. If nobody presses, it goes before the plane is lost to sight */
  { const it = { pos: v3(), label: '기폭 장치 누르기', r: 3, res: null }, d = v3(); await Promise.race([new Promise((res) => { it.res = res; G.interactables.push(it); S.every(0.03, () => { if (!G.interactables.includes(it)) return true; camera.getWorldDirection(d); it.pos.copy(P.eyePos || camera.position).addScaledVector(d, 0.7); }); S.hint('<kbd>F</kbd> 기폭 장치 누르기', 6); }), S.until(() => il.p.y > L + 74)]); const i = G.interactables.indexOf(it); if (i >= 0) G.interactables.splice(i, 1); }
  clack.squeeze(); hud.hint.classList.remove('on'); await S.wait(0.16); roll.stop(); ch.off = true; icnBlowPlane(S, il, A.bits); S.obj('');
  await S.wait(2.6); await S.say('한지운 하사', '와… 저걸 진짜 하늘에서 터뜨리네.', { dur: 2.2 }); icnNorthFoes(S);
  await S.say('박도현 중위', '잘했다, 서한준. 헬릭스, 천둥 하나. 계류장 장악. 태우러 와라!', { dur: 3 });
  /* she comes back for us */
  const H = A.mine, [px, pz] = AP_LZ.apron; icnGo(H); icnCall(H, -352, 74, -300, 0.4); H.sp = 30; /* from the beach side, behind the hangars: straight in over the apron, nose already the way she will leave */
  S.radio('헬릭스 2-1', '헬릭스 2-1, 확인. 계류장으로 진입한다, 20초!', { dur: 2.4 }); S.obj('블랙호크 도착까지 버티기', v3(px - 8, L + 1.5, pz + 6));
  for (const [i, k] of ['park', 'lee', 'yoon', 'han'].entries()) { const a = S.sq[k]; if (a && a.alive) { a.follow = null; S.route(a, [[px - 9 - (i % 2) * 1.3, pz - 3 + i * 2, { run: true }]]); } }
  m7UhBlock(H); await icnLand(S, H, [(H.cp || H.pos).clone(), v3(-392, 72, -420), v3(-428, 66, -560), v3(-446, 50, -700), v3(-454, 33, -830), v3(-458, 21, -930), v3(-466, 12, -1005)], [px, L + 0.03 + 1.65, pz], 0.05, { speed: 48, acc: 6, slow: [105, 13], near: 170 });
  S.sayBg('박도현 중위', '타! 타! 빨리!', { dur: 1.4 }); await Promise.race([icnIn(S, H, AP_MEN.map(([k]) => S.sq[k]), 0.6), S.wait(10)]);
  await S.use(H.root.localToWorld(v3(-2.1, -0.65, 0.13)), '블랙호크 탑승', 3.2);
  for (const [i, [k]] of AP_MEN.entries()) { const a = S.sq[k]; if (a && a.alive) a.remove(); delete S.sq[k]; H.seated.rigs[i].root.visible = true; }
  await m7HeliBoard(S, H); P.bounds = null; S.stop(regen); S.stop(shells); S.stop(bullets); G.hitMul = 1; S.later(14, () => { for (const v of war) if (v.alive) v.remove(); for (const a of [...aliveEnemies('ap'), ...aliveEnemies('il'), ...aliveEnemies('lg')]) a.remove(); });
}
/* the second transport's roll: brakes off, slowly at first, then the whole weight of it going down the lane past the fire, nose up, off */
function icnTakeoff(S, st) { if (st.col) { removeCollider(st.col); st.col = null; }
  st.go = true; const m = st.m, p = st.p, k = {}; let v = 0, on = true, t = 0, vy = 0; const roar = airVoice('roar', { loop: true, ref: 260, from: 3 }); let up = null;
  G.updaters.push((dt) => { if (!on || G.mode !== 'play') return true; t += dt; p.z += acRoll(k, p, m, dt, t < 6 ? 0.35 + t * 0.14 : lerp(1.2, 7.4, smooth(clamp((t - 6) / 2.5, 0, 1)))); v = k.v; vy = k.air ? 9 : 0; m.position.copy(p); m.position.y += k.bob; st.snd.at(p, 150, 1.6, 30 + v * 0.4); if (roar) { const q = smooth(clamp(t / 9, 0, 1)); roar.at(p, 0.3 + 0.7 * smooth(clamp((t - 16) / 3, 0, 1)), 0.72 + 0.34 * q); if (!up && t > 4.6) { up = airVoice('takeoff', { ref: 300, gain: 1.5 }); } if (up) { up.at(p, 1); up.sync(t - 4.6); } }
    if (rnd() < 0.6 && vy < 2) { const s = pick([-1, 1]); particle({ x: p.x + s * rand(8, 17), y: YG.land + 0.6, z: p.z - rand(4, 18), vx: s * rand(0, 3), vy: rand(0.5, 2), vz: -rand(12, 26), life: rand(1, 2.4), size: rand(1.5, 3), size1: rand(6, 11), alpha: 0.28, color: [0.6, 0.58, 0.54], drag: 1.2 }); }
    { const d = p.distanceTo(P.pos); if (d < 90) G.shake = Math.max(G.shake, 0.05 + 0.12 * (1 - d / 90) * Math.min(1, t / 3)); } });
  return { stop() { on = false; st.snd.stop(); if (roar) roar.stop(0.03); if (up) up.stop(0.03); } };
}
/* the charge goes with the tanks full: a white flash under the wing, the ball, and five burning pieces of it coming down on the shore */
function icnBlowPlane(S, st, bits) {
  const m = st.m, at = st.p.clone(); G.ygIl2Down = true; m.updateMatrixWorld(true); const q0 = m.quaternion.clone(), fwd = v3(0, 0, -1).applyQuaternion(q0); m.visible = false; G.world.remove(m);
  flashLight(at, 0xfff0d0, 900, 1600, 0.18); S.later(0.1, () => flashLight(at, 0xff9a40, 500, 1500, 1.4));
  const own = airBlow('blast', at, { gain: 1.5, delay: at.distanceTo(P.pos) / 340 }); if (own) { duckSfx(0.45, 0.5); S.later(4.5, () => duckSfx(1, 3)); }
  for (let k = 0; k < 6; k++) S.later(k * 0.15, () => { const p = at.clone().addScaledVector(fwd, rand(-14, 26)).add(v3(rand(-20, 20), rand(-5, 9), 0)); explode(p, { noPlayer: true, size: k ? 9 : 17, dmg: 0, vdmg: 0, mute: own }); if (!own) SFX.explosion(p, k ? 2 : 4); });
  for (let i = 0; i < 130; i++) { const d = v3(rand(-1, 1), rand(-0.7, 1), rand(-1, 1)).normalize(), s = rand(12, 46), hot = i < 70; particle({ add: hot, x: at.x + d.x * 5, y: at.y + d.y * 5, z: at.z + d.z * 5, vx: d.x * s + fwd.x * 22, vy: d.y * s, vz: d.z * s + fwd.z * 22, life: hot ? rand(1.2, 2.8) : rand(7, 13), size: rand(12, 26), size1: rand(36, 70), alpha: 0.9, color: hot ? [1, 0.62, 0.22] : [0.1, 0.09, 0.08], color1: hot ? [0.5, 0.12, 0.02] : [0.2, 0.19, 0.18], drag: 1.1, grav: -0.6 }); }
  bits.forEach((b, k) => { const M = b.m; M.visible = true; M.position.copy(b.at).applyQuaternion(q0).add(at); M.quaternion.copy(q0); const out = b.at.clone().applyQuaternion(q0).normalize(), v = fwd.clone().multiplyScalar(rand(34, 52)).addScaledVector(out, rand(9, 17)).add(v3(rand(-4, 4), rand(4, 13), 0)), ax = v3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w = k === 1 || k === 2 ? rand(2, 3.2) : rand(0.7, 1.4); let n = 0;
    G.updaters.push((dt) => { if (G.mode !== 'play') return true; v.y -= 9.8 * dt; v.multiplyScalar(Math.exp(-0.12 * dt)); M.position.addScaledVector(v, dt); M.rotateOnWorldAxis(ax, w * dt); ribbon(M, M.position, { s0: 5, s1: 20, life: 14, a: 0.9, c: [0.07, 0.065, 0.06] });
      if (rnd() < 0.8) particle({ add: true, x: M.position.x + rand(-2, 2), y: M.position.y + rand(-1, 1), z: M.position.z + rand(-2, 2), life: rand(0.3, 0.7), size: rand(7, 12), size1: 2, alpha: 1, color: [1, 0.6, 0.2], color1: [0.7, 0.15, 0.02] });
      const gy = Math.max(-0.4, G.groundAt(M.position.x, M.position.z)); if (M.position.y < gy + 1) { M.position.y = gy + 0.6; explode(M.position.clone(), { noPlayer: true, size: 3.4, dmg: 0, vdmg: 0 }); if (gy > 0.5 && k !== 4) addEmitter(M.position.clone(), 'fire', 2.4, 14, 120); if (k % 2 === 0) ygSmoke(M.position.x, gy + 1, M.position.z, { w: 12, h: 200, flames: 3, n: 10 }); return true; } if (++n > 1500) return true; }); });
  S.later(1.4, () => { G.shake += 0.35; }); /* the blow itself, a second and a half after the light */
}

/* ---------------- 6. the north road, the sea, the deck ---------------- */
function icnNorthFoes(S) {
  if (G.ap.nap) return; G.ap.nap = true; const L = YG.land;
  G.t2Sam.forEach((U, i) => { for (let k = 0; k < 4; k++) S.later(1 + i * 0.4 + k * 0.1, () => { const a = enemy(U.x + rand(-6, 5), U.z + rand(2.6, 5), { tag: 'sam', y: U.y + 0.05, hold: true, view: 420, acc: 1.1, crouch: k % 2 === 0, kind: k ? 'rifle' : 'heavy' }); a.box = [U.x - 8, U.x + 6, U.z - 5, U.z + 6]; U.crew.push(a); }); t2SamRun(S, U); });
  G.ap.convoy = []; for (let i = 0; i < 7; i++) S.later(4 + i * 0.3, () => { const z = -1430 - i * rand(46, 58), s = i % 2 ? 5.6 : -5.6, pts = []; for (let q = z - 20; q > -2070; q -= 20) pts.push([T2.rd(q) + s, q]); const v = new Vehicle(i % 3 === 1 ? 'bmp' : 'truck', T2.rd(z) + s, z, { team: 'enemy', armed: i % 3 === 1, speed: rand(4.6, 5.4), path: pts, noDetour: true, yieldPeople: false, range: 260 }); G.ap.convoy.push(v); });
  for (let i = 0; i < 10; i++) S.later(6 + i * 0.12, () => { const z = -1450 - i * 40 + rand(-8, 8); enemy(T2.rd(z) + pick([-1, 1]) * rand(13.4, 18), z, { tag: 'nr', view: 260, hold: true, acc: 0.8, crouch: rnd() < 0.5, kind: rnd() < 0.3 ? 'heavy' : 'rifle' }); });
}
/* a missile roof: the launcher swings after us, a missile goes past now and then; one of our grenades close by and the lot goes up */
function t2SamRun(S, U) {
  let cd = rand(1, 4); U.on = true;
  G.updaters.push((dt) => { if (G.mode !== 'play' || !U.alive) return true; const H = G.ap && G.ap.mine; if (!H) return true; U.spin.rotation.y += dt * 2.2; const d = Math.hypot(H.pos.x - U.x, H.pos.z - U.z); if (d > 700) return;
    const want = Math.atan2(-(H.pos.x - U.x), -(H.pos.z - U.z)); U.tur.rotation.y += clamp(angDiff(U.tur.rotation.y, want), -1.1 * dt, 1.1 * dt); if (!P.ride || P.ride.obj !== H.root || d > 460 || H.pos.z > -1330) return;
    if ((cd -= dt) <= 0) { cd = rand(4, 6.5); const from = U.cr.localToWorld(v3(pick([-0.42, 0.42]), pick([0, 0.76]), -4.4)), side = v3(-(H.pos.z - U.z), 0, H.pos.x - U.x).normalize().multiplyScalar(pick([-1, 1]) * rand(9, 18)), to = H.pos.clone().addScaledVector(H.vel, d / 190).add(side).add(v3(0, rand(3, 12), 0)); /* always wide of us: near enough to feel */
      new Proj('missile', from, to.sub(from).normalize().multiplyScalar(120), { team: 'enemy', accel: 150, vmax: 320, life: 4.5, noPlayer: true }); SFX.shot('rpg', from); for (let i = 0; i < 9; i++) particle({ x: from.x, y: from.y - 1, z: from.z, vx: rand(-5, 5), vy: rand(-1, 3), vz: rand(-5, 5), life: rand(1, 2.4), size: 2, size1: 8, alpha: 0.5, color: [0.8, 0.79, 0.76], drag: 1.4 }); S.later(d / 260, () => { G.shake += 0.12; SFX.whiz && SFX.whiz(rand(-0.6, 0.6)); }); } });
}
function t2SamKill(S, U, mine = true) {
  if (!U.alive) return; U.alive = false; const p = U.pos.clone(); explode(p, { noPlayer: true, size: 3.4, radius: 9, dmg: 600, vdmg: 0 }); G.shake += 0.12;
  /* the reloads: a string of blows across the roof, one missile loose and corkscrewing away, then the roof burning */
  for (let k = 0; k < 4; k++) S.later(0.25 + k * rand(0.22, 0.34), () => { const q = p.clone().add(v3(rand(-7, 7), rand(-0.6, 1.4), rand(-6, 6))); explode(q, { noPlayer: true, size: rand(1.8, 3), radius: 6, dmg: 300, vdmg: 0 }); });
  S.later(0.5, () => { const a = rand(0, TAU); let v = v3(Math.cos(a) * 46, 40, Math.sin(a) * 46), t = 0; const q = p.clone().add(v3(0, 2, 0)); G.updaters.push((dt) => { if (G.mode !== 'play') return true; t += dt; v.applyAxisAngle(v3(0.3, 0.9, 0.2).normalize(), dt * 4.4); v.y -= dt * 22; q.addScaledVector(v, dt); ribbon(q, q, { s0: 0.7, s1: 4, life: 4, a: 0.75, c: [0.82, 0.8, 0.76] }); if (t > 2.4 || q.y < YG.land + 1) { explode(q.clone(), { noPlayer: true, size: 2, dmg: 0, vdmg: 0 }); return true; } }); });
  U.cr.rotation.x = -0.35; U.tur.rotation.z = 0.24; U.tur.position.y = 0.7; U.spin.rotation.z = 0.9; for (const a of U.crew) if (a.alive) a.hurt(9999, mine ? PT : null);
  addEmitter(p.clone(), 'fire', 1.8, 14, 90); addEmitter(p.clone().add(v3(0, 2, 0)), 'smoke', 3, 2.4, 120);
}
async function icnNorth(S) {
  const A = G.ap, H = A.mine, J = G.ygJump; G.ygJump = false; for (const [i, [q]] of AP_MEN.entries()) { const a = S.sq[q]; if (a && a.alive) a.remove(); delete S.sq[q]; H.seated.rigs[i].root.visible = true; }
  m7UhGrip(S, H); icnRide(S, H); S.env({ fogD: 0.001 }); S.obj('북쪽 도로의 적 대공 미사일 부대 격파'); if (!J) icnNorthFoes(S);
  const old = G.onExplode; G.onExplode = (p, o) => { if (old) old(p, o); if (o && o.src === PT) for (const U of G.t2Sam) if (U.alive && U.on && Math.hypot(p.x - U.x, p.z - U.z) < 8.5 && Math.abs(p.y - U.y) < 7) t2SamKill(S, U); };
  /* our wingman off the right side, a little behind and never in step: what we miss, he takes */
  const W = A.wing[0]; if (!J) { icnCall(W, -420, 60, -930, 0.3); S.later(3, () => flyPath(W, [W.pos.clone(), v3(-440, 66, -1130), v3(-520, 76, -1270), v3(-640, 86, -1380), v3(-682, 88, -1500), v3(-690, 86, -1700), v3(-682, 90, -1880), v3(-690, 96, -2080), v3(-690, 100, -2330), v3(-560, 104, -2600), v3(-420, 110, -3000)], { speed: 27 }).then(() => icnPark(W))); }
  for (const U of G.t2Sam) S.until(() => H.pos.z < U.z - 62).then(() => { if (!U.alive || !U.on) return; const f = W.root.visible ? W.pos.clone() : H.pos.clone().add(v3(60, 10, 40)); for (let k = 0; k < 2; k++) S.later(k * 0.18, () => { const q = U.pos.clone().add(v3(rand(-1, 1), 0, rand(-1, 1))); new Proj('rocket', f.clone().add(v3(0, -1.5, 0)), q.sub(f).normalize().multiplyScalar(170), { look: 'hydra', team: 'ally', life: 4, noPlayer: true }); }); S.later(f.distanceTo(U.pos) / 190 + 0.1, () => t2SamKill(S, U, false)); });
  if (!J) { S.radio('헬릭스 2-1', '이륙한다! 북쪽 도로를 따라 영종대교 방면으로 빠진다!', { dur: 2.8 });
    S.until(() => H.pos.z < -1330).then(() => S.sayBg('윤하린 중사', '전방 옥상마다 대공 미사일입니다! 한둘이 아닙니다!', { dur: 2.6 }));
    S.until(() => H.pos.z < -1400).then(() => S.sayBg('박도현 중위', '서한준, 유탄으로 옥상을 싹 갈아 버려! 미사일 상자를 맞춰!', { dur: 2.8 }));
    S.until(() => G.t2Sam.filter((U) => !U.alive).length >= 3).then(() => S.sayBg('한지운 하사', '터진다, 터진다! 줄줄이 터진다!', { dur: 2 }));
    S.until(() => H.pos.z < -1900).then(() => S.radio('헬릭스 2-1', '대공망 뚫렸다! 바다로 나간다!', { dur: 2.2 })); }
  /* over the water: the fleet coming through under us as the bridge behind it goes */
  let fleet = null; S.until(() => H.pos.z < -1900).then(() => { fleet = G.ygFleetRun = ygFleet(S); for (const v of A.convoy || []) S.later(9, () => { if (v.alive) v.remove(); }); S.later(9, () => { for (const t of ['nr', 'sam']) for (const a of aliveEnemies(t)) a.remove(); }); });
  S.until(() => H.pos.z < -2130).then(() => { S.obj('해협 통과 — 청라하늘대교로'); S.radio('구축함 세종대왕', '여기는 세종대왕. 해협 진입한다. 머리 위 헬기는 아군, 사격 금지.', { dur: 3.4 }); });
  S.until(() => H.pos.z < -2290).then(async () => { icnFleetRoar(S); await S.wait(1.6); G.ygTalk = true; ygYjCollapse(S); await S.wait(3.2); await S.say('한지운 하사', 'ㅁ...뭐야... 씨발...', { dur: 2.2 });
    await S.say('윤하린 중사', '사령부, 여기는 천둥 하나! 영종대교가 통째로 무너졌습니다! 호위함 한 척도 잔해에 깔렸습니다!', { radio: true, dur: 4.2 });
    await S.radio('인천상륙작전사령부', '천둥 하나, 여기는 사령부! 퇴각하던 적이 영종대교를 폭파했다! 우리 기갑부대가 못 건너게 길을 끊은 것이다!', { dur: 5 });
    await S.radio('인천상륙작전사령부', '남은 길은 청라하늘대교뿐이다. 그 다리 밑에도 시한폭탄이 확인됐다! 상판을 쓸어 버리고 폭약을 해체하라, 이상!', { dur: 5 }); S.obj('청라하늘대교 확보 — 남은 유일한 길'); G.ygTalk = false; });
  S.until(() => H.pos.x > -560 && H.pos.z < -2400).then(() => icnDeckFoes(S));
  S.until(() => H.pos.x > -200 && H.pos.z < -2400 && !G.ygTalk).then(() => { S.obj('다리 상판의 적 소탕'); S.sayBg('박도현 중위', '저 새끼들이 우리 전차를 막고 있다! 상판을 쓸어 버려!', { dur: 2.8 }); });
  const D = YG.deck, [dx, dz] = AP_LZ.deck, a0 = J ? [] : [v3(-476, 12, -1072), v3(-492, 34, -1140), v3(-530, 56, -1260), v3(-640, 70, -1365), v3(-722, 74, -1452), v3(-752, 73, -1560), v3(-758, 71, -1700), v3(-754, 72, -1840)];
  if (!J) { icnGo(H); S.later(5, () => { H.root.userData.noGuard = false; }); await flyPath(H, [(H.cp || H.pos).clone(), ...a0, v3(-752, 76, -1935)], { speed: 26, acc: 4.5, endSpeed: 24, weave: 0.6 }); }
  await flyPath(H, [(H.cp || H.pos).clone(), v3(-752, 80, -2060), v3(-758, 84, -2200), v3(-766, 86, -2380), v3(-742, 82, -2540), v3(-660, 74, -2680), v3(-520, 66, -2765), v3(-330, 60, -2790), v3(-190, 56, -2765), v3(-100, 48, -2690), v3(-66, 44, -2590), v3(-62, 43, -2470), v3(-62, 45, -2350), v3(-54, 54, -2262), v3(-10, 60, -2208), v3(48, 60, -2222), v3(68, 50, -2290), v3(66, 45, -2390), v3(66, 46, -2480), v3(54, 52, -2538)], { speed: 30, acc: 4.5, endSpeed: 9, weave: 0.6, dec: 2.6 });
  S.radio('헬릭스 2-1', '상판 위에 붙인다! 길 터졌다!', { dur: 2 });
  /* a hover over the deck, thirteen metres up, and down the ropes (2026-12-24 user: we simply fell out of her) */
  { const hy = D + 14.6; S.until(() => Math.hypot(H.pos.x - dx, H.pos.z - dz) < 46).then(() => { H.root.userData.noGuard = true; }); await flyPath(H, [(H.cp || H.pos).clone(), v3(32, 52, -2533), v3(10, hy + 6, -2535), v3(dx + 0.5, hy + 2, dz + 6)], { speed: 9, /* in between two fans of stays, then forward over the lanes */ dec: 3, slow: [150, 9], weave: 0.4, faceEnd: 0, faceDist: 200, endSpeed: 0.3, free: 46 }); H.root.userData.noGuard = true; H.hov = m7Hover(H, v3(dx, hy, dz), 0); H.calm = true; await Promise.race([S.until(() => Math.abs(H.pos.y - hy) < 0.35 && Math.hypot(H.pos.x - dx, H.pos.z - dz) < 0.5 && Math.abs(angDiff(H.yaw, 0)) < 0.05), S.wait(7)]); }
  if (G.onExplode) G.onExplode = old || null; await icnFastRope(S, H, [[4.2, -2562], [2.2, -2559], [8.6, -2561], [11, -2558]], D);
  S.later(1.2, () => icnLeave(S, H, [v3(6, 58, -2546), v3(30, 78, -2530), v3(70, 86, -2515), v3(200, 90, -2420), v3(420, 120, -1900)]).then(() => icnPark(H)));
}
function icnFleetRoar(S) { /* horns, turbines, the bow waves: right underneath */
  tone({ dur: 3.2, f: 88, f2: 84, type: 'sawtooth', gain: 0.16, wet: 0.5 }); tone({ t: 0.05, dur: 3.1, f: 132, f2: 126, type: 'sawtooth', gain: 0.09, wet: 0.5 }); noiseBurst({ dur: 5, f: 160, f2: 90, type: 'lowpass', q: 0.8, gain: 0.5, wet: 0.2 }); S.tween(5, (k) => { G.shake = Math.max(G.shake, 0.1 * Math.sin(k * Math.PI)); });
}
/* the deck: a crowd of them behind sandbags and four vehicles across the lanes, holding our column at the 영종 end */
function icnDeckFoes(S) {
  if (G.ap.deck) return; G.ap.deck = true; ygHoldAlive(); ygBarGet();
  const sp = []; for (let i = 0; i < 22; i++) sp.push([(i % 2 ? 1 : -1) * rand(2.4, 12.6), -2405 - i * 6.2 + rand(-2, 2), 'br']); for (let i = 0; i < 14; i++) sp.push([(i % 2 ? 1 : -1) * rand(2, 12.6), rand(-2622, -2690), 'deck']);
  sp.forEach(([x, z, tag], i) => S.later(i * 0.12, () => { const a = enemy(x, z, { y: G.groundAt(x, z) + 0.05, tag, hold: rnd() < 0.8, view: tag === 'br' ? 230 : 160, crouch: rnd() < 0.5, kind: rnd() < 0.3 ? 'heavy' : 'rifle', acc: 0.85 }); a.yaw = tag === 'br' ? Math.PI : 0; }));
  const A = G.ap; A.dv = []; [['tank', -9, -2432], ['bmp', 9.4, -2446], ['tank', 9, -2492], ['bmp', -9.2, -2508]].forEach(([k, x, z], i) => S.later(0.5 + i * 0.35, () => { const v = new Vehicle(k, x, z, { team: 'enemy', armed: true, speed: 0, reload: 6, range: 260, hp: k === 'tank' ? 260 : 170 }); v.yaw = Math.PI + rand(-0.12, 0.12); v.m.root.rotation.y = v.yaw; v.stopped = true; A.dv.push(v); }));
  A.ours = []; [['tank', -4.4, -2236], ['k808', 4.6, -2246], ['tank', 4.4, -2222], ['k808', -4.6, -2212]].forEach(([k, x, z], i) => S.later(1.9 + i * 0.35, () => { const v = k === 'tank' ? new Vehicle('tank', x, z, { team: 'ally', armed: true, invuln: true, speed: 0, color: 0x4f5539, reload: 4.5, range: 260, yieldPeople: true, noDetour: true }) : S.allyBMP(x, z, 0, { k808: true, invuln: true, speed: 0, sam: false, rpg: false }); v.o.noDetour = true; v.stopped = true; A.ours.push(v); }));
}
/* ---------------- 7. on the deck: the covering party, the ladder, the charge ---------------- */
async function icnDeck(S) {
  const D = YG.deck, A = G.ap; P.bounds = [-170, YG.end - 60, 180, 900]; if (!A.deck) { icnDeckFoes(S); await S.wait(2); }
  G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
  for (const a of aliveEnemies('br')) if (hiddenFromView(a.pos)) a.remove();
  for (const v of A.ours || []) { if (!v.alive) continue; v.path = [v3(v.pos.x, 0, v.pos.x < 0 ? -2574 : -2520)]; v.pi = 0; v.stopped = false; v.speed = 7; } /* the way is open: our column comes on up behind us */
  for (const v of A.dv || []) if (v.alive) v.die();
  followMode(S, ['park', 'han', 'lee', 'yoon']); const bar = G.ygBridgeBar; if (bar && bar.alive) (async () => { await S.wait(1.6); await S.say('박도현 중위', '바리케이드가 길을 막고 있다! 전차, 날려 버려!', { dur: 2.2 }); const v = (A.ours || []).find((q) => q.alive && q.type === 'tank'); if (v) { const f = v.pos.clone().add(v3(0, 2.4, -5)); flashLight(f, 0xffc070, 120, 160, 0.2); SFX.shot('cannon', f); tracer(f, v3(0, YG.deck + 1.4, bar.z), [1, 0.8, 0.5], 900); } await S.wait(0.12); bar.blow(); })();
  allyTeam(S, 4, 10.5, -2536, [[11, -2572, { w: 3 }], [10.4, -2594, { w: 4 }], [9, -2622, { w: 4 }], [9, -2640, { w: 4 }], [9, -2660, { w: 4 }]], { y: D + 0.05, lead: 26, acc: 1.8, hp: 200, until: () => !aliveEnemies('deck').length });
  await S.say('박도현 중위', '후퇴는 없다, 우리가 뚫는다! 상판 엄호 병력을 제압하겠다! 전원 엄폐하고 사격 개시!', { dur: 3.6 });
  const cnt = S.every(0.5, () => { const n = aliveEnemies('deck').length; S.obj(`상판 적 엄호 병력 제압 (남은 적 ${n})`); if (!n) return true; }), t0 = G.time;
  /* never a hunt for the last man: after a while our tank deals with whoever is left */
  await S.until(() => { const L = aliveEnemies('deck'); if (L.length && G.time - t0 > 55 && L.length < 5 || G.time - t0 > 100) for (const a of L) { explode(a.pos.clone().add(v3(0, 0.5, 0)), { noPlayer: true, size: 1.8, radius: 3, dmg: 300 }); a.hurt(9999, null); } return !L.length; });
  S.stop(cnt); S.stop(regen); G.hitMul = 1;
  await S.say('박도현 중위', '상판 적 병력 제압 완료! 점검 계단을 타고 하부 거더 구조물로 하강한다, 이상!', { radio: true, dur: 3.6 });
  // the squad holds the deck at the barricade; nobody follows us onto the ladder
  for (const k of ['park', 'han', 'lee', 'yoon']) { const a = S.sq[k]; if (a && a.alive) { a.follow = null; a.hold = true; S.route(a, [[rand(3, 9), rand(-2620, -2632)]]); } }
  const U = YG_UD; await S.use(v3(14.4, U.top + 1, U.lz), '난간 틈의 점검 사다리로 하강', 2.6);
  await ygLadder(S, U.top, U.y, -1);
  for (const v of A.dv || []) v.remove(); /* pushed over the side by our column while we are below */
  S.player(14.9, U.lz - 1.4, Math.PI / 2, U.y + 0.02); S.flashlight(true);
  await S.radio('박도현 중위', '서한준, 하부는 시야가 없다. 소리 듣고 찾아라. 시간 없다!', { dur: 3.2 });
  await ygDefuse(S);
  await S.say('박도현 중위', '하부 거더 및 교각 폭약 해체 완료! 기폭 회로 완전 차단했다! 교량 하중 이상 무, 후속 기갑여단 통과하라, 이상!', { radio: true, dur: 5.2 });
  S.music('advance'); G.bossMusic = true; G.musicMin = 0.8;
  await S.use(v3(14.9, U.y + 1, U.lz), '사다리로 상판 복귀', 2.2); S.flashlight(false);
  await ygLadder(S, U.y, U.top, 1);
  S.player(13.6, -2648.5, Math.PI / 2 - 0.5, U.top); // the fleet keeps firing on 청라's shore through what follows
}
function ygBarGet() { return G.ygBridgeBar || (G.ygBridgeBar = ygBarricade(-2610)); }
/* the squad on foot at a checkpoint */
function icnSquadAt(S, y, list, lead = true) { for (const [k] of AP_MEN) { const a = S.sq[k]; if (a) a.remove(); delete S.sq[k]; } squad(S, AP_MEN.map(([key, name], i) => ({ key, name, x: list[i][0], z: list[i][1], yaw: list[i][2] ?? 0, o: { y: y + 0.05 } }))); if (lead) followMode(S, ['park', 'han', 'lee', 'yoon']); }
/* what the beach left behind, cleared away for a start further on */
function icnClear() { for (const v of [...G.vehicles]) if (!v.air) v.remove(); for (const a of [...G.actors]) if (a.alive) a.remove(); }
const icnPhases = [
  { setup(S) { ygHoverPark(); S.player(-3, -458, 0); }, async run(S) { await icnBoardBeach(S); await icnFlyIn(S); const H = G.ap.mine; await icnStepOut(S, H, T2.F3 + 0.02); await icnOut(S, H, [[-767, -1002], [-767, -998], [-768.5, -1005], [-768.5, -995]], T2.F3);
      S.later(1.5, () => icnLeave(S, H, [v3(-792, 26, -962), v3(-820, 60, -800), v3(-900, 110, -300)]).then(() => icnPark(H))); } },
  { setup(S) { icnClear(); G.upFloor = T2.F3; S.player(-771, -1001, -Math.PI / 2, T2.F3 + 0.1); icnSquadAt(S, T2.F3, [[-767, -1002, -1.57], [-767, -998, -1.57], [-768.5, -1005, -1.57], [-768.5, -995, -1.57]], false); }, async run(S) { await icnInside(S); } },
  { setup(S) { icnClear(); S.player(-516, -1000.6, -Math.PI / 2, T2.F1 + 0.1); icnSquadAt(S, T2.F1, [[-513.5, -1001.4, -1.57], [-516, -997.6, -1.57], [-518, -1003, -1.57], [-519, -999, -1.57]], false); }, async run(S) { await icnRunway(S); } },
  { setup(S) { icnClear(); const H = G.ap.mine, [x, z] = G.ygJump ? [-742, -1905] : AP_LZ.apron; if (G.ygIl) { G.ygIl.go = true; G.world.remove(G.ygIl.m); } G.world.remove(G.ap.il2.m); G.ap.il2.go = true; if (G.ap.il2.col) { removeCollider(G.ap.il2.col); G.ap.il2.col = null; } icnCall(H, x, G.ygJump ? 76 : YG.land + 1.68, z, 0.05); if (!G.ygJump) { H.root.userData.noGuard = true; H.hov = m7Hover(H, v3(x, YG.land + 1.68, z), 0.05, { land: true }); H.calm = true; } else H.sp = 24; icnSeat(H); }, async run(S) { await icnNorth(S); } },
  { setup(S) { icnClear(); S.player(3.4, -2556, 0, YG.deck + 0.1); ygYjGone(); icnSquadAt(S, YG.deck, [[4.2, -2562], [2.2, -2559], [8.6, -2561], [11, -2558]]); if (!G.ygFleetRun) S.later(1, () => { if (!G.ygFleetRun) G.ygFleetRun = ygFleet(S, 60); }); }, async run(S) { await icnDeck(S); } },
];
/* a start after the fall of 영종대교: it is already down */
function ygYjGone() { const B = G.yjBridge; if (B && !B.down) { B.down = true; B.mid.visible = false; B.broken.visible = true; B.t2.rotation.x = 1.42; B.t2.position.y = -6; G.yjDownT = G.time - 200; } }
