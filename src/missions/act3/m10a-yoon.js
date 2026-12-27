/* ================= 수도, stage 2: the noise tunnel =================
   Aboard again past 신월IC and into the tunnel; it comes down on us. Out through the hole, and 윤하린 with us — until the last of the roof
   goes, and she pushes us clear of it. Her legs are under it and her radio still works. What follows happens a few metres in front of our
   eyes while we lie still. Then the sky she called in arrives, in the order it always did. */
/* the ride up to it. jump: the admin key, a few seconds short of the tunnel */
async function cpTunnel(S) { cpSun();
  P.bounds = null; G.armorFree = true; const jump = G.m10aJump; G.m10aJump = false; if (jump) G.giTunJumped = G.token;
  const old = (G.cpGrid || []).filter((c) => CP.tok === G.token && !c.dead && c.v.alive && c.v.m.root.parent);
  let me = CP.tok === G.token && G.cpMine && !G.cpMine.dead && G.cpMine.v.alive ? G.cpMine : null; if (!me) me = cpCar(S, 1010, -8, { type: 'k808' }); me.free = false; me.file = -8; me.to = 1078; me.off = false;
  /* who goes where, so that nobody has to pass through anybody: the tanks from those in front of us, the carriers from those behind; whoever else is in front leads on ahead, the rest close up behind */
  const take = (t, s, lat) => { const f = t === 'k2', L = old.filter((c) => (c.v.type === 'tank') === f && (c.s > me.s) === f && Math.sign(c.file) === Math.sign(lat) || jump).sort((a, b) => b.s - a.s); let c = L[0]; if (c) { old.splice(old.indexOf(c), 1); c.off = false; } else c = cpCar(S, f ? s - 98 : Math.min(me.s, ...CP.cars.map((q) => q.s)) - 16, lat, { type: t }); c.file = lat; c.to = s; return c; };
  const mine = me.v, tk = [take('k2', 1138, -5.6), take('k2', 1146, 5.6)], ca = [me, take('k808', 1062, 8), take('k808', 1050, -8), take('k808', 1040, 8)], tanks = tk.map((c) => c.v), arr = ca.map((c) => c.v), k21s = []; G.cpMine = me;
  { const n = { '-1': 0, 1: 0 }, f = { '-1': 0, 1: 0 }; for (const c of old.sort((a, b) => b.s - a.s)) { const sd = Math.sign(c.file); c.off = false; c.free = false; if (c.s > me.s) { c.lead = true; c.to = 1236 - f[sd]++ * 16; } else c.to = 1016 - n[sd]++ * 16; } }
  const on = S.every(0.2, () => { let n = 0; for (const c of old) { if (!c.lead || c.gone) continue; n++; if (!G.cpGo) continue; c.want = 16; if (c.s - me.s > 210) { c.gone = true; cpDrop(c); c.v.remove(); } } return !n; }); void on;
  if (!S.sq.park || !S.sq.park.alive) squad(S, [{ key: 'park', name: '박도현 중위', x: P.pos.x + 2, z: P.pos.z - 2 }, { key: 'yoon', name: '윤하린 중사', x: P.pos.x + 3, z: P.pos.z + 1 }, { key: 'lee', name: '리선우 병장', x: P.pos.x - 1, z: P.pos.z + 2 }, { key: 'han', name: '한지운 하사', x: P.pos.x + 1, z: P.pos.z + 3 }]);
  const all = [...tk, ...ca, ...old];
  if (jump) { for (const c of all) c.free = true; tk[0].s = 1622; tk[1].s = 1634; ca.forEach((c, i) => { c.s = 1560 - [0, 14, 26, 38][i]; }); for (const c of [...tk, ...ca]) { c.lat = c.file; c.sp = 9; c.want = null; } for (const c of old) { cpDrop(c); c.v.remove(); } for (const k of ['park', 'yoon', 'lee', 'han']) if (S.sq[k]) S.sq[k].remove(); P.ride = { obj: mine.m.root, off: CPO.slice() }; P.yaw = 0; P.locked = false; P.noFire = false; }
  else {
    /* the road is open: the column comes through under the broken bridge and ours pulls in for us */
    const pull = S.every(0.05, () => { if (G.cpGo) return true; let n = 0; for (const c of all) { if (c.off) continue; const left = c.to - c.s; c.want = left < 0.6 ? 0 : clamp(Math.sqrt(2 * 2.1 * Math.max(0, left)), 0.8, 11); if (left > 0.6) n++; } return !n; }); G.cpGo = false; void pull;
    S.radio('박도현 중위', '램프 끝났다! 대열, 그대로 통과! 우리 차 앞으로 대!', { dur: 2.8 }); followMode(S, ['park', 'yoon', 'han', 'lee']);
    S.sayBg('한지운 하사', '저 새끼들, 지들 있는 다리를 끊네…', { dur: 2.2 });
    const near = giRear(mine); S.obj('K808에 다시 탑승하라', v3(-8, 1, -1078 + 6)); S.route('park', [[-26, -1082, { run: true }], [-11, -1070, { run: true }]]); void near;
    await S.until(() => me.sp < 0.05 && me.s > 1070); for (const k of ['park', 'yoon', 'han', 'lee']) giEmbark(S, S.sq[k], mine);
    await giBoard(S, mine, CPO.slice(), 'K808에 다시 탑승하라', ['박도현 중위', '윤하린 중사', '한지운 하사', '리선우 병장']); G.cpGo = true;
    for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
  }
  S.give('k21mg'); G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
  /* the apartments go by on both sides: rifles on the shoulders, one in a window, the K2s answering the windows */
  if (!jump) cpApts(S, tk);
  CP.v = 11.5; for (const c of [...tk, ...ca]) { c.want = null; c.acc = c === me ? 2.4 : 2.6; }
  const keep = S.every(0.1, () => { if (G.tunStep) return true; tk.forEach((c, i) => { if (!c.off) c.want = clamp(CP.v + (me.s + 62 + i * 12 - c.s) * 0.35, 3, 17); }); ca.slice(1).forEach((c, i) => { if (!c.off) c.want = clamp(CP.v + (me.s - [16, 28, 42][i] - c.s) * 0.35, 0, 16); }); }); G.tunStep = null; void keep;
  S.obj('국회대로로 진격'); if (!G.cpSp.down) cpSpansDown();
  if (!jump) { S.radio('박도현 중위', '신월IC 넘었다! 여의도까지 안 선다!', { dur: 2.4 }); S.until(() => me.s > 1180).then(() => S.radio('윤하린 중사', '좌우 아파트, 창문마다 있습니다! 전차가 먼저 칩니다!', { dur: 2.8 })); }
  await S.until(() => me.s > 1590); for (const a of aliveEnemies()) a.remove();
  await S.until(() => me.s > 1684 - me.sp * 0.4);
  /* whoever is under it is brought up short where he is, ours at 1684 exactly: the gap in the wreck and the way we crawl are built round it there */
  const skid = new Map(); for (const c of [...CP.cars]) { if (c.off || c.s < 1536 || c.s > -GT.z1 + 3) continue; const s0 = c.s, D = c === me ? 1684 - c.s : c.sp * 0.4, v0 = c.sp; skid.set(c.v, D); c.off = true; let t = 0; G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / 0.8); c.sp = v0 * (1 - k); c.s = s0 + D * (1 - (1 - k) * (1 - k)); if (!c.v.m.root.parent) return true; cpPut(c, dt); return k >= 1; }); }
  const X = { arr, k21s, tanks, mine, under: null, tok: G.token };
    for (const v of [...arr, ...k21s]) { v.stopped = true; v.speed = 0; v.cs = 0; v.path = [v.pos.clone()]; v.pi = 1; }
    const under = [...arr, ...k21s, ...tanks].filter((v) => v.pos.z < -1536 && v.pos.z > GT.z1 - 3); /* the K2s too, if they had not got clear of it */
    for (const v of tanks) if (under.includes(v)) { v.stopped = true; v.speed = 0; v.cs = 0; v.path = [v.pos.clone()]; v.pi = 1; }
    for (const v of [...arr, ...k21s]) if (!under.includes(v)) { v.armed = false; if (v.snd) { v.snd.stop(); v.snd = null; } v.sndKind = null; }
    for (let i = 0; i < 10; i++) S.later(i * 0.18, () => { const p = v3(rand(-15, 15), GT.wall + GT.rise + rand(-1, 2), rand(-1560, -1700)); explode(p, { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); flashLight(p, 0xffa050, 120, 160, 0.3); });
    /* no cut: we are in the hatch when it hits. A bang right overhead, the roof above us comes down first and the rest of the
       tunnel folds in behind; slabs and ribs come straight down on top of us, and we are knocked half out under them:
       the picture swims and dims and comes back with the ears ringing, and he comes round with a groan */
    { const top = v3(mine.pos.x + 3, GT.wall + GT.rise, mine.pos.z - 10); explode(top, { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); flashLight(top, 0xffb060, 120, 120, 0.3); SFX.explosion(top, 3); }
    G.shakeK = 1; S.later(5, () => { G.shakeK = 0.38; }); G.shake += 2.2; for (const v of under) v.pos.z -= skid.get(v) || 0; giTunnelCollapse(S, -1540, GT.z1, mine.pos.z, under); for (const v of under) v.pos.z += skid.get(v) || 0; handsSet('brace'); S.tween(0.9, (k) => { HANDS.k = k; });
    { const over = G.giTun.bays.filter((b) => Math.abs(b.z - mine.pos.z) < 9), t0 = G.time; P.pitch = Math.max(P.pitch, 0.35); /* eyes go up to the bang */
      // what comes down on us: slabs of panel and a bent rib dropping out of the roof right onto the hatch, the last one into our face
      const heapM = mat('gtpaneD', { color: 0x8d8f8a, rough: 0.7, metal: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), ribM = mat('gtrib', { color: 0x2f5f90, rough: 0.6, metal: 0.4 }), cp = camera.position.clone(), fw = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), rt = v3(-fw.z, 0, fw.x);
      [[1.6, -1.2, 0.1, 0, 2.6, 0.12, 1.8, heapM], [2.2, 1.4, -0.3, 0.12, 3.2, 0.12, 2.2, heapM], [1.2, 0.3, 0.05, 0.28, 0.2, 0.2, 4.2, ribM], [0.75, -0.2, 0.35, 0.5, 2.4, 0.1, 1.6, heapM]].forEach(([f, r, endY, dl, w, h, d, m]) => S.later(dl, () => {
        const msh = new THREE.Mesh(boxGeo(w, h, d), m), end = cp.clone().addScaledVector(fw, f).addScaledVector(rt, r); end.y += endY; msh.position.copy(end).add(v3(0, 7, 0)); msh.rotation.set(rand(-0.6, 0.6), P.yaw + rand(-0.5, 0.5), rand(-0.6, 0.6)); G.world.add(msh); let t = 0;
        G.updaters.push((dt) => { t += dt; const e = Math.min(1, t * t * 3.4); msh.position.y = end.y + 7 * (1 - e); if (e >= 1) { G.shake += 0.6; SFX.metal(end); FX.dust(end, 4, [0.55, 0.52, 0.48], 0.8); return true; } }); }));
      await S.until(() => over.every((b) => b.down) || G.time - t0 > 1.8); }
    // the blow: the view swims, dims and comes back, the ears ring and the sound goes thin; slumped down into the hatch
    G.shake += 1.8; SFX.metal(mine.pos.clone().add(v3(0, 3, 0))); handsSet(null); P.locked = true; P.noFire = true;
    const env0 = Object.assign({}, G.env); S.env({ fogD: 0.012, fog: 0x8a8174, exposure: (env0.exposure ?? 1) * 0.55 }); /* the air full of dust, the light cut off by the wreck on top of us */
    S.fade(0.68, 0.12); S.blur(9, 0.2); SFX.ring(7); G.ringT = 6;
    /* the blow knocks us down through the hatch into the hull: a drop, and we are flat on the compartment floor looking up at the roof
       caving in, the hatch slammed shut and buried, the dome light hanging and sparking, a slab of the tunnel through the left side */
    const hull = mine.m, ins = hull.inside; S.take('k21mg'); P.hideVM = true; /* torn off the gun as we go down */ if (ins) { ins.visible = true; k808Hatch(mine, false, 0.15); giHullWreck(mine); }
    { const o0 = P.ride.off.slice(), fall = [0.25, 0.62, 1.35]; P.prone = 0; S.tween(0.45, (k) => { for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(o0[j], fall[j], k * k); P.prone = k; }, (k) => k).then(() => { G.shake += 1.2; SFX.impact(P.pos.clone()); SFX.metal(P.pos.clone()); }); }
    { const y0 = P.yaw, p0 = P.pitch, yT = mine.yaw + 0.4; let t = 0; const daze = (dt) => { t += dt; const k = Math.min(1, t / 5), w = (1 - k) * 0.09;
        P.yaw = y0 + angDiff(y0, yT) * smooth(k) + Math.sin(t * 1.3) * w; P.pitch = lerp(p0, 1.05, smooth(k)) + Math.sin(t * 0.9 + 1) * w * 0.7; if (t >= 5) return true; }; G.updaters.push(daze); }
    await S.wait(1.1); S.fade(0.3, 0.9); await S.wait(1.0); S.fade(0.6, 0.8); S.blur(6, 1.5); await S.wait(0.9);
    S.fade(0.2, 1.1); S.blur(3, 1.5); await S.say('서한준 이병', '으...', { dur: 1.8 });
    S.fade(0, 1.4); S.blur(0, 2.2); await S.wait(1.0);
    await S.say('박도현 중위', '콜록... 콜록... 전원 살아있나?! 해치 막혔다, 옆구리 뚫린 데로 기어 나와!', { dur: 3.6 }); /* from outside, through the hole */
    const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' };
    for (const k of ['park', 'han', 'yoon', 'lee']) { const a = S.sq[k]; if (a) a.remove(); }
    G.tunStep = 'crawl'; for (const c of [...CP.cars]) cpDrop(c); const crawl = giCrawlers(S, names, true); /* our four are already down there in the gap, coughing, getting their breath: they wait for the order */
    /* out through the hole: roll over, eyes on the light coming in at the torn side, and drag ourselves on the forearms under the
       wrecked bench and out through the gap in the hull plating, down onto the road under the slabs, where the gap begins */
    P.hideVM = false; P.locked = true; handsSet('crawl'); P.crouchOn = true;
    { const yw0 = P.yaw, pt0 = P.pitch; await S.tween(1.2, (k) => { P.yaw = yw0 + angDiff(yw0, mine.yaw + Math.PI / 2) * smooth(k); P.pitch = lerp(pt0, -0.08, smooth(k)); }); }
    S.later(2.6, () => S.env({ exposure: (env0.exposure ?? 1) * 0.42, fogD: 0.03, fog: 0x5e5850 })); /* the dark of the gap comes with getting into it, before anyone speaks */
    { const root = hull.root, to = root.worldToLocal(v3(GT.crawl[0][0], G.groundAt(GT.crawl[0][0], GT.crawl[0][1]), GT.crawl[0][1])), way = [P.ride.off.slice(), [-0.6, 0.62, 1.9], [-1.12, 0.64, 2.05], [-1.7, (0.64 + to.y) / 2, 2.05], [to.x, to.y, to.z]];
      await S.tween(4.2, (k) => { HANDS.k = (k * 6) % 1; const f = k * (way.length - 1), i = Math.min(way.length - 2, Math.floor(f)), t = smooth(f - i); for (let jj = 0; jj < 3; jj++) P.ride.off[jj] = lerp(way[i][jj], way[i + 1][jj], t); P.yaw = mine.yaw + Math.PI / 2 - smooth(Math.max(0, (k - 0.6) / 0.4)) * (Math.PI / 2 - Math.atan2(-(GT.crawl[1][0] - GT.crawl[0][0]), -(GT.crawl[1][1] - GT.crawl[0][1])) + mine.yaw); if (Math.random() < 0.05) SFX.metal(P.pos.clone()); }, (k) => k); }
    if (ins) ins.visible = false; S.later(0.2, () => { if (hull.giWreck) hull.giWreck(); });
    P.ride = null; P.locked = false; P.prone = 1; P.speedMul = 0; handsSet(null);
    for (let i = 0; i < 24; i++) particle({ x: P.pos.x + rand(-3, 3), y: rand(0.3, 2), z: P.pos.z + rand(0.5, 4), vx: rand(-0.5, 0.5), vy: rand(0, 0.6), vz: rand(-0.5, 0.5), life: rand(4, 7), size: 0.8, size1: 2.6, alpha: 0.25, color: [0.55, 0.52, 0.48], drag: 1 });

    SFX.radio(); await S.radio('수도방위사령부', '치직-... 선봉 제대... 치직-... 방음터널 구역 피탄... 2차 포격 경보... 치직-...!', { dur: 4 });
    await S.say('박도현 중위', '철골 때문에 무전 안 터진다. 왼쪽 벽 밑에 틈 있다, 낮은 포복으로 빠져나간다!', { dur: 3.8 });
    // the crawl: flat on the forearms in the gap under the shells leaning on the left wall, out towards the light
    P.crouchOn = true; P.speedMul = 0.24; P.noSprint = true; P.noFire = true; handsSet('crawl'); crawl.go();
    // no light down here: only the dust, hanging and drifting, the wreckage settling and ticking overhead
    X.under = under;
    const dust = S.every(0.2, () => { for (let i = 0; i < 6; i++) particle({ x: P.pos.x + rand(-2.5, 2.5), y: rand(0.05, 0.9), z: P.pos.z + rand(-3.5, 1), vx: rand(-0.25, 0.25), vy: rand(-0.05, 0.12), vz: rand(-0.25, 0.25), life: rand(2.5, 4.5), size: rand(0.3, 0.7), size1: rand(1, 2), alpha: 0.28, color: [0.5, 0.47, 0.43], drag: 0.6 });
      if (Math.random() < 0.06) { G.shake += 0.06; SFX.metal(P.pos.clone().add(v3(rand(-2, 2), 1.2, rand(-3, 0)))); for (let i = 0; i < 12; i++) particle({ x: P.pos.x + rand(-1, 1), y: 0.85, z: P.pos.z + rand(-2, 0), vy: rand(-1.5, -0.4), life: 1.4, size: 0.04, color: [0.45, 0.42, 0.38], grav: 6 }); } });
    S.stop(regen); X.crawl = crawl; X.env0 = env0; cpField(S, X); G.cpX = X;
    await S.reach(GT.crawl[GT.crawl.length - 1], 1.8, '잔해 틈으로 기어 나가라'); S.stop(dust);
}
/* the blocks either side, on the move: nobody gets out here */
function cpApts(S, tk) {
  for (const [z, sd, n] of [[-1166, -1, 4], [-1204, 1, 4], [-1262, -1, 4], [-1318, 1, 4], [-1376, -1, 5], [-1410, 1, 3]]) for (let i = 0; i < n; i++) enemy(sd * rand(13.6, 16.2), z - i * 2.2 + rand(-0.6, 0.6), { tag: 'apt', hold: true, view: 120, crouch: Math.random() < 0.6, kind: i === 0 ? 'heavy' : 'rifle' });
  const sn = GI.snipers.map(([x, z, h]) => { const a = enemy(x * 31.8, z, { tag: 'snip', hold: true, view: 200, acc: 0.8, y: h, yaw: x < 0 ? -Math.PI / 2 : Math.PI / 2 }); return { a, x, z, h, hit: false }; });
  S.every(0.2, () => { for (const q of sn) { if (q.hit) continue; const c = tk.find((t) => !t.dead && Math.abs(-t.s - q.z) < 52 && -t.s > q.z + 18); if (!c) continue; q.hit = true; const v = c.v, m = v.m, at = v3(q.x * 33, q.h + 1.2, q.z), K = c.K || (c.K = { v, kick: 0 }); S.later(0.9, () => { if (!v.alive) return; cpFire(K, at); explode(at, { noPlayer: true, noAlly: true, size: 3.4, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.2); flashLight(at, 0xffa040, 120, 80, 0.35); if (q.a.alive) q.a.hurt(9999, null); cpFace(at, q.x); }); void m; } return sn.every((q) => q.hit); });
}
/* a corner of an apartment front comes away: slabs, window frames, a sheet of dust down the face */
function cpFace(at, sd) {
  const con = MT.concrete(), mv = []; for (let i = 0; i < 16; i++) { const b = i < 6, m = new THREE.Mesh(boxGeo(b ? rand(0.8, 2.2) : rand(0.3, 0.8), b ? rand(0.5, 1.6) : 0.3, rand(0.3, 1.6), 2), con); m.position.set(at.x, at.y + rand(-1.5, 1.5), at.z + rand(-3, 3)); m.castShadow = true; G.world.add(m); mv.push({ m, v: v3(-sd * rand(2, 8), rand(1, 7), rand(-3, 3)), w: v3(rand(-4, 4), rand(-4, 4), rand(-4, 4)), t: 0 }); }
  for (let i = 0; i < 26; i++) particle({ x: at.x - sd * rand(0, 2), y: at.y - rand(0, at.y * 0.8), z: at.z + rand(-4, 4), vx: -sd * rand(0.5, 2.5), vy: rand(-3, 0.5), vz: rand(-1, 1), life: rand(3, 6), size: 2, size1: 7, alpha: 0.4, color: [0.6, 0.58, 0.54], drag: 0.8 });
  addEmitter(at.clone(), 'smoke', 1.8, 3, 60); addEmitter(at.clone(), 'fire', 1.2, 12, 60);
  G.updaters.push((dt) => { let n = 0; for (const q of mv) { if (q.dn) continue; n++; q.v.y -= 9.8 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.z += q.w.z * dt; const g = G.groundAt(q.m.position.x, q.m.position.z) + 0.25; if (q.m.position.y < g) { q.m.position.y = g; q.dn = true; if (Math.random() < 0.3) SFX.impact(q.m.position); } } return !n; });
}
/* what is waiting outside, put there while we are still down in the hole */
function cpField(S, X) {
  const { arr, k21s, under, tanks } = X;
  /* meanwhile, out past the mouth (out of sight from in here): the two K2s where they made their stand, left and right of the road
       ahead of the hole, 2호차 with a track blown off and burning; their armour and infantry up the road towards the bend; a gunship */
    const k2s = tanks.filter((v) => !under.includes(v) && v.alive); while (k2s.length < 2) k2s.push(new Vehicle('tank', 0, -1760, { team: 'ally', armed: true, invuln: true, speed: 0, reload: 6, range: 330, yieldPeople: false })); /* the pair that got clear of the tunnel (or the next two up, out there already) */
    for (const v of k2s) { v.pose = false; v.unoverlap = v.unwall = () => {}; }
    const k2a = k2s[0], k2b = k2s[1];
    for (const v of [...arr, ...k21s]) if (!under.includes(v) && v.pos.z < GT.z1) v.remove(); /* anything of ours that got out ahead (it would sit in the edge of the wreck) is gone while we are down in the hole */
    [[k2a, -15.6, -1740, 0.55], [k2b, 3.0, -1746, -0.74]].forEach(/* close in front of the hole, slewed round 35-45 degrees where they stopped to fight */ ([v, x, z, yw]) => { v.pos.set(x, G.groundAt(x, z), z); v.yaw = yw; v.path = [v.pos.clone()]; v.pi = 1; v.speed = 0; v.cs = 0; v.stopped = true; v.invuln = true; v.armed = true; v.o.range = 330; v.o.reload = v === k2b ? 8 : 5.5; v.o.accurate = false; v.m.root.position.copy(v.pos); v.m.root.rotation.y = yw; if (v.syncCol) v.syncCol(); });
    { const tr = MT.burnt(), wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10); /* 2호차: the right track blown off and lying out behind it in a curl, a road wheel off; burning on the engine deck */
      for (let i = 0; i < 16; i++) { const t = i / 15, x = k2b.pos.x + 1.8 + Math.sin(t * 2.6) * 1.6, z = k2b.pos.z + 2.2 + t * 6.5; addMesh(boxGeo(0.62, 0.09, 0.42), tr, x, 0.06 + Math.max(0, Math.sin(t * 9)) * 0.08, z, { rot: [rand(-0.15, 0.15), t * 1.4 + rand(-0.2, 0.2), rand(-0.15, 0.15)], dynamic: true }); }
      addMesh(wheel, tr, k2b.pos.x + 3.0, 0.42, k2b.pos.z + 5.2, { rot: [0.3, 0.6, Math.PI / 2 - 0.4], dynamic: true }); addMesh(wheel, tr, k2b.pos.x + 1.4, 0.17, k2b.pos.z + 8.6, { rot: [Math.PI / 2, 0, 0.2], dynamic: true });
      addEmitter(k2b.pos.clone().add(v3(0.3, 2.0, 1.6)), 'smoke', 1.4, 3); addEmitter(k2b.pos.clone().add(v3(0.6, 1.65, 1.8)), 'fire', 0.7, 10); }
    const foes = [[-16.1, -1846, 0.04], [16.1, -1880, -0.03], [-16.0, -1897, -0.02], [16.1, -1830, 0.05]] /* tight on the shoulders (any further in and their wrecks stop the column after us), staggered, barely slewed so the hulls clear the noise walls */.map(([x, z, a]) => /* staggered up both shoulders, each slewed its own way; never in the lanes (their wrecks would block the column after us) */ new Vehicle('tank', x, z, { yaw: Math.PI + a, path: [[x, z + 3]], speed: 1.0, reload: rand(6, 9), hp: 4000, invuln: true, armed: true, range: 320, target: 'veh' }));
    for (const [x, z, r] of [[-13.6, -1870, 0.2], [13.6, -1890, -0.2], [-13.6, -1910, 2.95], [13.6, -1920, 2.95]] /* on the shoulders: a car is life-size, and its box must stay out of the way of the column after us */) carProp(x, z, r, 0x4a5560, true, Math.random() < 0.5);
    for (const [x, z] of [[-13.8, -1884], [13.9, -1858], [-14.2, -1918]]) sandbags(x, z, 3.4, Math.PI / 2);
    for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = rand(-1855, -1935); enemy(i % 5 === 4 ? s * rand(0.8, 1.6) : s * rand(11.6, 15.2), z, { tag: 'tz', view: 150, crouch: Math.random() < 0.6, hold: true, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' }); }
    const heli = new Vehicle('aheli', 24, -1996, { y: 40, /* in the open over the road: from 60 its way in went through the corner of the 52 m block */ armed: true, target: 'veh', hp: 99999 }); heli.invuln = true; heli.stopped = true;
    const hv = { to: v3(14, 26, -1858), look: v3(0, 0, -1745), sp: 14, v: v3() }; /* flown by hand: it goes where we tell it, nose on what we tell it */
    G.updaters.push((dt) => { if (!heli.alive || hv.off) return true; heliGo(heli.pos, hv.v, hv.to, hv.sp, dt, 8);
      const want = Math.atan2(-(hv.look.x - heli.pos.x), -(hv.look.z - heli.pos.z)); heli.yaw += angDiff(heli.yaw, want) * Math.min(1, dt * 1.5); });
    /* two more of their gunships working over the road ahead, each on its own lazy circuit, nose round onto us now and then */
    const escorts = [[-26, 34, -1886, 22, 0.35, 0], [16, 42, -1928, 20, -0.27, 2.1]] /* clear of the 52 m block at x 47 */.map(([cx, cy, cz, r, w, ph]) => { const v = new Vehicle('aheli', cx + r, cz, { y: cy, armed: true, target: 'veh', hp: 99999 }); v.invuln = true; v.stopped = true; const o = { v, cx, cy, cz, r, w, ph, on: true };
      G.updaters.push((dt) => { if (!v.alive || !o.on) return true; o.ph += o.w * dt; const x = o.cx + Math.cos(o.ph) * o.r, z = o.cz + Math.sin(o.ph) * o.r * 0.7, y = o.cy + Math.sin(o.ph * 1.7) * 3, want = Math.atan2(-(x - v.pos.x), -(z - v.pos.z));
        v.pos.set(x, y, z); v.yaw += angDiff(v.yaw, want) * Math.min(1, dt * 2); }); return o; });
  for (const a of G.actors) if (a.team === 'enemy' && a.tag === 'tz') { a.noShoot = true; a.ignored = true; }
  /* the lorries and the carrier they will leave in, standing up the road from the start */
  X.flee = [[1874, 4.6, 'bmp'], [1862, 8.2, 'truck'], [1846, 4.6, 'truck']].map(([s, lat, type]) => { const c = cpCar(S, s, lat, { type, team: 'enemy', armed: false, canvas: false }); c.free = c.fix = true; c.want = 0; c.acc = 2.6; return c; });
  /* the men who will come to look, and their officer: out there from the start, in cover by the far tanks; they work their way down to us */
  X.W = [[[-10.5, -1838], [-11.6, -1800], [-7.2, -1752], [-9.4, -1737], [-8.9, -1732.4]], [[-12.4, -1841], [-13.2, -1806], [-10.6, -1754], [-11.9, -1736], [-13.55, -1731.6], [-13.35, -1728.9, 2.2], [-9.4, -1734.5]], [[11.4, -1824], [9.6, -1790], [2.2, -1754], [-1.6, -1741], [-2.6, -1735]], [[-14.6, -1839], [-14.9, -1790], [-17.4, -1751], [-17.4, -1737.5]], [[13.2, -1821], [12.6, -1784], [7.8, -1752], [5.4, -1736]], [[9.4, -1828], [4.4, -1790], [-3.4, -1754], [-5.0, -1739]]].map((p, i) => { const w = cpWalker('enemy', p, { v: [1.75, 1.7, 1.6, 1.8, 1.65, 1.7][i], heavy: i === 2, wait: 1e9, look: i === 1 ? null : () => v3(-10, 0, -1724) }); w.cr = 0.8; return w; });
  X.O = cpKeep(cpOfficer(-8.6, -1846, Math.PI)); X.O.sp = 1.6;
  Object.assign(X, { k2a, k2b, foes, heli, hv, escorts });
}
/* their gunship puts two missiles into 1호차 */
async function cpK2a(S, X) {
  const { heli, hv, k2a, k2b, foes } = X; hv.to.set(-3, 21, -1806); hv.look.copy(k2a.pos); hv.sp = 22;
  { const t0 = G.time; await S.until(() => heli.pos.distanceTo(hv.to) < 6 || G.time - t0 > 7); }
    { const ms = [-1, 1].map((sd, i) => new Promise((res) => S.later(i * 0.45, () => { const fw = v3(-Math.sin(heli.yaw), 0, -Math.cos(heli.yaw)), from = heli.pos.clone().add(v3(Math.cos(heli.yaw) * sd * 1.6, -1.2, -Math.sin(heli.yaw) * sd * 1.6));
        const pr = new Proj('missile', from, fw.multiplyScalar(70).add(v3(0, -8, 0)), { team: 'enemy', guide: () => k2a.pos.clone().add(v3(0, 1.4, 0)), turn: 5, accel: 160, vmax: 300, life: 5, noPlayer: true }); SFX.shot('cannon', from);
        S.until(() => !pr.alive || pr.pos.distanceTo(k2a.pos) < 4).then(res); })));
      await ms[0]; explode(k2a.pos.clone().add(v3(0, 1.6, 0)), { noPlayer: true, size: 3, dmg: 0, vdmg: 0 }); G.shake += 0.3; await ms[1]; }
    k2a.invuln = false; k2a.die(); explode(k2a.pos.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 6, radius: 8, dmg: 0, vdmg: 0 }); flashLight(k2a.pos.clone().add(v3(0, 3, 0)), 0xffa040, 160, 90, 0.5); SFX.explosion(k2a.pos, 3.5); G.shake += 0.8;
    addEmitter(k2a.pos.clone().add(v3(0, 2.6, 0)), 'smoke', 2.4, 3.4);
    G.tunStep = 'k2a'; await S.say('박도현 중위', '1호차 피격!', { dur: 1.6 });
    SFX.radio(); S.radio('K2 2호차', '1호차 응답 없음. 2호차 단독 교전 중. 잔여 탄 여섯 발.', { dur: 3.4 });
    // it sideslips away over their tanks to line up on 2호차
    const prey = foes[3]; hv.to.set(-3, 10, -1757); hv.look.copy(k2b.pos); hv.sp = 12; /* it slides in close and low, right in the middle of the picture between our two K2s and their line: the centre of the shot */
}
/* four gunships of ours: in low over the wreck of the tunnel, up the road until they hang over their armour, and there they work. Two missiles
   into a tank apiece, the pods into what is dug in behind it, the gun up and down the road; a shift sideways, again; then on after the rest */
function cpGuns(S, X) {
  const { foes } = X, tg = foes.filter((v, i) => i !== 3), Gs = X.guns = G.cpGuns = [], tok = G.token;
  const hv = [[3, 15, -1766], [19, 20, -1786], [-10, 25, -1799], [24, 31, -1812]], from = [[-31, 31, -1598], [4, 33, -1586], [-12, 35, -1560], [32, 35, -1572]], again = [[-4, 17, -1780], [14, 21, -1803], [-15, 27, -1824], [25, 32, -1834]];
  const boom = (v) => { if (!v.alive) return; v.invuln = false; v.die(); const at = v.pos.clone().add(v3(0, 2, 0)); explode(at, { noPlayer: true, size: 7, dmg: 0, vdmg: 0 }); SFX.explosion(at, 3.6); flashLight(at.clone().add(v3(0, 3, 0)), 0xffa040, 200, 120, 0.5); G.shake = Math.max(G.shake, 1.2); addEmitter(at, 'fire', 1.5, 20); addEmitter(at.clone().add(v3(0, 2, 0)), 'smoke', 2.4, 4); };
  const men = (p, r) => { for (const a of aliveEnemies('tz')) if (Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < r) a.hurt(9999, null); };
  const one = async (i) => {
    const W = gsNew(S, v3(...from[i]), 0, { mesh: () => airPool('cobra').pop() || makeApache(), lamp: false, vel: v3(0, 0, -30) }), H = v3(...hv[i]), t = tg[i]; Gs[i] = W; W.m.pods = 1.7; W.to([[lerp(from[i][0], hv[i][0], 0.6), 27 + i * 3, -1706], hv[i]], { sp: 36, acc: 11 });
    const rake = (x0, z0, x1, z1, d) => W.gun((k) => { const x = lerp(x0, x1, k) + rand(-1.3, 1.3), z = lerp(z0, z1, k) + rand(-1.6, 1.6); return v3(x, G.groundAt(x, z) + 0.1, z); }, d, (p) => { gsHit(p); men(p, 3.4); });
    const t0 = G.time; await S.until(() => W.p.z < -1722 || G.time - t0 > 9); const mark = t || { pos: v3(12, 0, -1908), alive: false }; W.face = () => mark.pos.clone().add(v3(0, 1.4, 0));
    await S.until(() => W.p.distanceTo(H) < 34 || G.time - t0 > 12); await S.wait(0.25 + i * 0.3);
    /* the missiles: off one rail, then the other, and the tank goes up under us */
    if (t) { await W.salvo([t.pos.clone().add(v3(0.4, 1.8, 0)), t.pos.clone().add(v3(-0.4, 1.4, 0.8))], { gap: 0.55, sp: 135, fn: (at, n) => { explode(at, { noPlayer: true, size: 3.4, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.6); G.shake = Math.max(G.shake, 0.6); if (n) boom(t); } }); await S.wait(0.9); }
    const m = mark.pos; W.face = () => v3(m.x * 0.4, 0, m.z - 16); await rake(m.x > 0 ? 14 : -14, m.z + 14, m.x > 0 ? 9 : -9, m.z - 24, 2.4);
    W.to([again[i]], { sp: 13, acc: 6 }); await S.wait(1.1 + i * 0.2);
    await W.salvo(Array.from({ length: 8 }, (_, k) => { const x = (i % 2 ? 1 : -1) * rand(10.5, 15.5), z = -1862 - k * 8 + rand(-3, 3); return v3(x, G.groundAt(x, z) + 0.2, z); }), { gap: 0.13, fn: (at) => { explode(at, { noPlayer: true, size: 2.6, dmg: 0, vdmg: 0 }); SFX.explosion(at, 1.9); men(at, 6); } });
    await rake(rand(-9, 9), -1850, rand(-9, 9), -1925, 2.8); await S.wait(0.4); W.face = null;
    /* and on up the road after the ones that ran */
    const x = [-12, 8, -36, 34][i]; W.to([...(i ? [] : [[-1, 15, -1852]]) /* the lead goes out low, under the one still at work behind him */, [x, 44 + i * 6, -2010], [x * 1.3, 62 + i * 6, -2560]], { sp: 40, acc: 7 }); S.until(() => W.p.z < -2480 || G.token !== tok).then(() => W.off());
  };
  const all = [0, 1, 2, 3].map((i) => S.wait(1.9 + i * 0.8).then(() => one(i))); S.later(17, () => { for (const a of aliveEnemies('tz')) a.hurt(9999, null); for (const v of tg) boom(v); }); return Promise.all(all);
}
/* what she called in: the order is the one it has always had. prey: the tank it falls on */
async function cpSky(S, X) {
  const { heli, hv, foes, escorts } = X, prey = foes[3];
    { const tail = () => heli.pos.clone().add(v3(Math.sin(heli.yaw) * 6.5, 0.4, Math.cos(heli.yaw) * 6.5)), pr = new Proj('missile', v3(-30, 70, -1560), v3(10, -14, -160), { team: 'ally', guide: tail, turn: 7, accel: 260, vmax: 520, life: 6, noPlayer: true });
      await S.until(() => !pr.alive || pr.pos.distanceTo(tail()) < 5); }
    /* the tail rotor goes: it spins down on its own torque, across the road and straight onto their tank below; both go up together */
    hv.off = true; explode(heli.pos.clone().add(v3(Math.sin(heli.yaw) * 6.5, 0.4, Math.cos(heli.yaw) * 6.5)), { noPlayer: true, size: 2.4, dmg: 0, vdmg: 0 }); SFX.explosion(heli.pos, 2);
    heli.m.root.userData.noGuard = true; /* its crash onto the tank is meant to hit */
    const crashed = new Promise((res) => { const p0 = heli.pos.clone(), end = prey.pos.clone().add(v3(0, 2.4, 0)), T = 3.2; let t = 0, spin = 0;
      G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / T); spin += dt * (3.5 + t * 3.2); heli.yaw += dt * (3.5 + t * 3.2);
        heli.pos.set(lerp(p0.x, end.x, smooth(k)) + Math.sin(spin * 0.5) * (1 - k) * 3, lerp(p0.y, end.y, k * k), lerp(p0.z, end.z, smooth(k)) + Math.cos(spin * 0.5) * (1 - k) * 3);
        heli.m.root.position.copy(heli.pos); heli.m.root.rotation.set(Math.sin(spin) * 0.25, heli.yaw, 0.35 + Math.cos(spin) * 0.15);
        particle({ x: heli.pos.x, y: heli.pos.y + 0.5, z: heli.pos.z, vy: 1, life: 3, size: 2, size1: 7, alpha: 0.7, color: [0.1, 0.09, 0.08] });
        if (k >= 1) { heli.invuln = false; heli.die(); heli.falling = false; prey.invuln = false; prey.die(); const at = prey.pos.clone().add(v3(0, 2, 0));
          explode(at, { noPlayer: true, size: 8, radius: 10, dmg: 0, vdmg: 0 }); flashLight(at.clone().add(v3(0, 4, 0)), 0xffa040, 220, 140, 0.6); SFX.explosion(at, 4); G.shake += 0.9;
          S.later(0.45, () => { explode(at.clone().add(v3(1.5, 1, -1)), { noPlayer: true, size: 5, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.5); }); addEmitter(at.clone().add(v3(0, 1, 0)), 'fire', 1.6, 22); addEmitter(at.clone().add(v3(0, 3, 0)), 'smoke', 2.8, 4);
          G.tunStep = 'crash'; res(); return true; } }); });
    await S.wait(1.2); S.say('서한준 이병', '...어?', { dur: 1.4 });
    await crashed;
    /* right on the crash, a pair of our fighters comes over the tunnel wreck low and fast, straight up the road, gone before the sound catches up */
    S.later(0.25, () => { jetPass([-6, 23, -1420], [26, 60, -3100], { speed: 240 }); G.shake += 0.35; });
    S.later(0.7, () => { jetPass([14, 30, -1380], [52, 70, -3080], { speed: 235 }); G.shake += 0.25; });
    await S.wait(0.6);
    await S.say('한지운 하사', '...뭐야. 누가 쐈어?', { dur: 1.8 });
    // the answer comes over the tunnel behind us: the music, and the army's helicopters in a wave, low over our heads and on up the road
    /* the lift ships go straight on over us and up the road, each in a lane and a height of its own; the gunships come in underneath them and stay */
    G.tunStep = 'wave'; const wave = []; duckSfx(0.2, 3); /* the fight goes quiet under what is coming */
    for (let f = 0; f < 2; f++) S.later(1.2 + f * 2.6, () => { for (let k = 0; k < 4; k++) { const x = [-50, -17, 17, 50][k] + (f ? 9 : 0) + rand(-2, 2), z0 = -1604 + (k % 2) * 26 + rand(-4, 4), y = Math.max(46 + [0, 7, 3, 10][k] + f * 5, skyTop(x, z0, 14) + 6), sp = 23 + rand(-0.3, 0.3); wave.push(new Vehicle('heli', x, z0, { team: 'ally', armed: false, invuln: true, y, path: [[x + rand(-2, 2), y, -1900], [x * 1.25 + 30, y + 26, -2520]], speed: sp, onArrive: (v) => { if (v.pi >= v.path.length) v.remove(); } })); wave[wave.length - 1].cs = sp; /* already at speed */ } });
    /* the music comes in the moment the first of them comes over the wreck into sight above us */
    S.until(() => wave.some((v) => v.pos.z < P.pos.z + 6)).then(() => { const fg = MUSIC.fileGain; MUSIC.fileGain = 1.2; cpFlee(S, X); S.music(GI.bgm); MUSIC.fileGain = fg; G.bossMusic = true; G.musicMin = 0.9; S.later(11, () => duckSfx(0.7, 4)); S.later(24, () => duckSfx(1, 4)); /* the music up over a hushed fight, then the guns come back under it */
      /* and their two other gunships are taken out of the sky by our attack helicopters' missiles, one, then the other */
      escorts.forEach((o, i) => S.later(2.6 + i * 1.5, () => { const sh = X.guns && X.guns[i], a = sh ? sh.p.clone().add(v3(i ? 2 : -2, -0.8, -3)) : wave[i].pos.clone(); gsRoar(a, o.v.pos, 1.4, 0.8); const pr = new Proj('missile', a, v3(0, -4, -120), { team: 'ally', guide: () => o.v.pos.clone(), turn: 7, accel: 260, vmax: 480, life: 6, noPlayer: true });
        S.until(() => !pr.alive || pr.pos.distanceTo(o.v.pos) < 5).then(() => { o.on = false; o.v.invuln = false; o.v.die(); explode(o.v.pos.clone(), { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); SFX.explosion(o.v.pos, 2.5); }); })); });
    S.later(2.6, () => { G.shake += 0.25; SFX.radio(); S.radio('항공 통제', '둘하나가 부른 좌표로 진입한다. 지상은 머리 숙여라. …둘하나, 잘 보고 있나?', { dur: 4.4 }); });
    X.sky = cpGuns(S, X);
  /* the recon company down the slip road, the way it always came: a K808 to lead, a K2, and ours last, nearest to us */
  const rescue = [-1862, -1838, -1812].map((ze, i) => { const o = { path: [[-112 + i * 4, -1688], [-14, -1796], [-8, ze]] }, x = -166 - i * 19, z = -1629 + i * 21; const v = i === 1 ? new Vehicle('tank', x, z, { team: 'ally', armed: false, invuln: true, speed: 10, yaw: 2.4, path: o.path }) : S.allyBMP(x, z, 2.4, Object.assign({ k808: true, real: true, invuln: true, speed: 10, sam: false, rpg: false }, o)); v.o.yieldPeople = true; giArrivalFX(v); return v; });
  X.rescue = rescue; return rescue;
}

/* ================= what happens at the mouth of the hole ================= */
const CPY = { eye: [-13.75, -1726.15], yoon: [-16.45, -1724.95, -0.34], park: [-12.45, -1725.35], hand: [-13.42, 0.075, -1727.0], radio: [-15.35, -1727.05] };
/* starting here (a retry): the tunnel already down, us and the three others flat in front of it */
async function cpScene(S) {
  $('fade').style.opacity = 1; const mine = S.allyBMP(-8, -1684, 0, { k808: true, real: true, invuln: true, speed: 0, sam: false, rpg: false }), arr = [mine, S.allyBMP(8, -1668, 0, { k808: true, real: true, invuln: true, speed: 0, sam: false, rpg: false }), S.allyBMP(-8, -1656, 0, { k808: true, real: true, invuln: true, speed: 0, sam: false, rpg: false })];
  for (const v of arr) { v.unoverlap = v.unwall = () => {}; } const env0 = Object.assign({}, G.env); giTunnelCollapse(S, -1540, GT.z1, -1684, arr); giHullWreck(mine); if (mine.m.inside) mine.m.inside.visible = false; if (mine.m.giWreck) mine.m.giWreck();
  setPlayer(GT.crawl[9][0], GT.crawl[9][1] + 0.6, 0); P.prone = 1; P.crouchOn = true; P.locked = true; P.speedMul = 0;
  const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' }; for (const k in names) if (S.sq[k]) S.sq[k].remove();
  const X = { arr, k21s: [], tanks: [], under: arr, mine, env0, tok: G.token }; X.crawl = giCrawlers(S, names, false); for (const c of X.crawl.crew) { c.s = X.crawl.tot; } cpField(S, X); G.cpX = X; await S.wait(3.4); return X;
}
/* a scripted man of theirs: walks a line of points at his own pace, rifle across him, eyes on the wreck */
function cpWalker(style, pts, o = {}) {
  const m = makeSoldierMesh(style, { heavy: o.heavy }), w = { m, p: v3(pts[0][0], 0, pts[0][1]), i: 1, pts, sp: 0, yaw: Math.atan2(-(pts[1][0] - pts[0][0]), -(pts[1][1] - pts[0][1])), ph: rand(0, 6), k0: rand(0, 6), v: o.v ?? 1.6, aim: o.aim ?? 0.35, aa: 0.3, on: true, wait: o.wait || 0, look: o.look || null, cr: 0 }; m.root.rotation.order = 'YXZ'; G.world.add(m.root);
  G.updaters.push((dt) => { if (!w.on || !m.root.parent) { if (m.root.parent) G.world.remove(m.root); return true; } if (w.wait > 0) w.wait -= dt; const q = w.wait > 0 ? null : w.pts[w.i]; let want = 0, yw = w.yaw;
    if (q) { const dx = q[0] - w.p.x, dz = q[1] - w.p.z, d = Math.hypot(dx, dz); if (d < 0.25) { w.i++; if (q[2]) w.wait = q[2]; } else { yw = Math.atan2(-dx, -dz); want = Math.min(w.p.z < -1764 && !w.back ? w.v * 2.1 : w.v, 0.5 + d * 1.4) * Math.max(0.15, Math.cos(angDiff(w.yaw, yw))); } } else if (w.look) { const t = w.look(); yw = Math.atan2(-(t.x - w.p.x), -(t.z - w.p.z)); }
    w.yaw += clamp(angDiff(w.yaw, yw), -3 * dt, 3 * dt); w.sp += clamp(want - w.sp, -4 * dt, 2.4 * dt); w.p.x -= Math.sin(w.yaw) * w.sp * dt; w.p.z -= Math.cos(w.yaw) * w.sp * dt; w.p.y = G.groundAt(w.p.x, w.p.z); const s0 = Math.floor(w.ph / Math.PI); w.ph += w.sp * dt * 3.0; if (Math.floor(w.ph / Math.PI) !== s0 && w.p.distanceTo(P.pos) < 14) cpBoot(w.p, w.sp);
    w.aa = damp(w.aa, w.aim, 5, dt); m.root.position.copy(w.p); m.root.rotation.set(0, w.yaw, 0); poseSoldier(m, { moving: w.sp > 0.1, speed: w.sp, crouch: (w.ck = damp(w.ck ?? w.cr, w.cr, 3, dt)), aim: w.aa, walk: w.ph, pitch: w.pitch || 0 }, dt); m.head.rotation.y = Math.sin(G.time * 0.7 + w.k0) * 0.35 * (1 - w.aa * 0.5); /* set, not added to: added, it wound round and round */ });
  return w;
}
/* a boot on grit and glass, close to the ear */
function cpBoot(p, sp = 1.4) { if (!AU.ctx) return; const s = spatial(p, 9), g = 0.55 * (s.gain ?? s.g ?? 1); noiseBurst({ dur: 0.07, f: 420, f2: 160, gain: g * 0.9, pan: s.pan || 0, wet: 0.1 }); noiseBurst({ t: 0.03, dur: 0.16, f: 3400, f2: 1800, type: 'bandpass', q: 1.2, gain: g * 0.5 * Math.min(1.4, sp), pan: s.pan || 0, wet: 0.08 }); }
/* her radio, squawking on the road beside her */
function cpSquelch(p, dur = 0.3, k = 1) { if (!AU.ctx) return; const s = spatial(p, 8); noiseBurst({ dur, f: 2400, f2: 1700, type: 'bandpass', q: 2.2, gain: 0.5 * k, pan: s.pan || 0, wet: 0.1 }); }
function cpRadioSet() { const g = new THREE.Group(), k = mat('cprad', { color: 0x2c3128, rough: 0.7 }), d = mat('gunM', { color: 0x1a1b1c }); mk(g, sboxG(0.075, 0.05, 0.19), k, 0, 0.026, 0); mk(g, new THREE.CylinderGeometry(0.006, 0.009, 0.24, 8), d, 0.022, 0.034, -0.21, Math.PI / 2); mk(g, new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10), d, -0.018, 0.034, -0.1, Math.PI / 2); mk(g, boxGeo(0.045, 0.004, 0.05), mat('cplcd', { color: 0x7fae72, emissive: 0x35502c, ei: 0.7 }), 0, 0.052, -0.03); mk(g, boxGeo(0.05, 0.004, 0.06), d, 0, 0.052, 0.045); return g; }
/* what a heel leaves of it, and it stays there: the case split in two halves lying apart, the board and its wires between them, the battery
   knocked out, the aerial bent over, the glass in splinters */
function cpRadioWreck(rs) {
  const k = mat('cprad'), d = mat('gunM'), w = mat('cpwire', { color: 0x9a3a20, rough: 0.6 }), pcb = mat('cppcb', { color: 0x23512f, rough: 0.5 }); for (const c of [...rs.children]) rs.remove(c); rs.position.y = 0.004; rs.rotation.set(0, rs.rotation.y, 0);
  const b = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = mk(rs, g, m, x, y, z, rx, ry, rz); q.castShadow = q.receiveShadow = true; return q; };
  b(sboxG(0.075, 0.022, 0.12), k, -0.045, 0.011, 0.03, 0, 0.5, 0.12); b(sboxG(0.075, 0.02, 0.085), k, 0.06, 0.01, -0.035, 0.08, -0.7, -0.2); b(boxGeo(0.06, 0.004, 0.13), pcb, 0.012, 0.018, 0.03, 0.1, -0.25, 0.16); b(sboxG(0.05, 0.028, 0.065), d, 0.13, 0.014, 0.09, 0, 0.9, 0); b(new THREE.CylinderGeometry(0.006, 0.008, 0.11, 8), d, -0.02, 0.012, -0.12, Math.PI / 2, 0, 0.3); b(new THREE.CylinderGeometry(0.004, 0.006, 0.12, 8), d, 0.035, 0.03, -0.215, 1.15, 0, -0.75); b(boxGeo(0.03, 0.003, 0.04), mat('cplcd'), -0.12, 0.003, 0.0, 0, 0.8, 0);
  for (let i = 0; i < 5; i++) b(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-0.02 + i * 0.012, 0.018, 0.02), v3(rand(-0.03, 0.05), rand(0.03, 0.06), rand(-0.03, 0.03)), v3(rand(0.02, 0.09), 0.01, rand(-0.06, 0.03))]), 8, 0.0016, 5), i % 2 ? w : d, 0, 0, 0);
  for (let i = 0; i < 26; i++) b(boxGeo(rand(0.006, 0.03), rand(0.003, 0.009), rand(0.006, 0.026)), i % 4 ? k : mat('cplcd'), rand(-0.22, 0.24), 0.004, rand(-0.24, 0.2), rand(-0.3, 0.3), rand(0, 6), rand(-0.3, 0.3));
  for (let i = 0; i < 10; i++) particle({ add: true, x: rs.position.x, y: 0.04, z: rs.position.z, vx: rand(-1.4, 1.4), vy: rand(0.6, 2.2), vz: rand(-1.4, 1.4), life: rand(0.15, 0.4), size: 0.03, color: [1, 0.8, 0.5], grav: 9 });
}
/* an officer's peaked cap on a bare head */
function cpCap(m) { const c = mat('cpcap', { color: 0x4a5340, rough: 0.85 }), b = mat('cpcapb', { color: 0x7a1c18, rough: 0.7 }), v = mat('cpvis', { color: 0x0d0d0d, rough: 0.25, metal: 0.2 }), g = new THREE.Group(); mk(g, new THREE.CylinderGeometry(0.112, 0.106, 0.045, 26), b, 0, 0, 0); { const t = new THREE.CylinderGeometry(0.15, 0.113, 0.05, 28); mk(g, t, c, 0, 0.046, 0); mk(g, new THREE.SphereGeometry(0.15, 26, 8, 0, TAU, 0, Math.PI / 2), c, 0, 0.068, 0).scale.y = 0.18; } { const q = new THREE.CylinderGeometry(0.118, 0.118, 0.008, 20, 1, false, Math.PI * 0.72, Math.PI * 0.56), e = mk(g, q, v, 0, -0.026, -0.036, 0.32); e.scale.z = 1.25; } mk(g, new THREE.CylinderGeometry(0.016, 0.016, 0.008, 10), mat('cpbadge', { color: 0xd8b23a, rough: 0.3, metal: 0.6 }), 0, 0.03, -0.126, Math.PI / 2 - 0.3); for (const q of g.children) q.castShadow = true; g.position.set(0, 0.185, 0.004); g.rotation.x = 0.06; m.head.add(g); return g; }
FACES['그 장교'] = { skin: 0xc79c78, jaw: 0.96, long: 1.1, brow: 1.2, browA: 0.16, stub: 0.1, cheek: 1.35, nose: 1.0, hairC: 0x15120f, scar: true };
function cpOfficer(x, z, yaw) { const f = dlFig('enemy', '그 장교', { bare: true, at: [x, 0, z], yaw }); f.deck = false; f.cap = cpCap(f.m); f.gun = dlPistol(); dlHold(f, f.gun); f.rate = 7; f.hands = 9; return f; }
/* figures kept posed every frame; go: a walk along points */
function cpKeep(f) { f.live = true; G.updaters.push((dt) => { if (!f.live || !f.m.root.parent) return true; if (f.go) { const q = f.go[0], dx = q[0] - f.p.x, dz = q[1] - f.p.z, d = Math.hypot(dx, dz), yw = Math.atan2(-dx, -dz); f.yaw += clamp(angDiff(f.yaw, yw), -2.6 * dt, 2.6 * dt); const s0 = Math.floor(f.ph / Math.PI); f.v += clamp(Math.min(f.sp || 1.35, 0.35 + d * 1.5) * Math.max(0.1, Math.cos(angDiff(f.yaw, yw))) - f.v, -4 * dt, 2 * dt); f.p.x -= Math.sin(f.yaw) * f.v * dt; f.p.z -= Math.cos(f.yaw) * f.v * dt; f.p.y = (f.floor ? floorAt(f.p.x, f.p.z, f.p.y + 0.3) : G.groundAt(f.p.x, f.p.z)) - PB_TOP * (f.deck === false ? 0 : 1); if (d < 0.2) { f.go.shift(); if (!f.go.length) f.go = null; } dlPose(f, dt); if (Math.floor(f.ph / Math.PI) !== s0 && f.p.distanceTo(P.pos) < 14) cpBoot(f.p, f.v); } else { f.v = Math.max(0, f.v - 3.5 * dt); if (f.face) f.yaw += clamp(angDiff(f.yaw, f.face()), -1.9 * dt, 1.9 * dt); dlPose(f, dt); } }); return f; }
const cpPt = (f, x, y, z) => f.m.root.localToWorld(v3(x, y, z));

async function cpYoon(S) { cpSun();
  const X = G.cpX && G.cpX.tok === G.token ? G.cpX : await cpScene(S), { hv, k2a, k2b, foes, heli, env0, crawl } = X, crew = crawl.crew, cY = crew.find((c) => c.key === 'yoon'), cP = crew.find((c) => c.key === 'park'), Y0 = P.pos.clone();
  G.tunStep = 'exit'; P.bounds = null; G.hitMul = 0.4; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100) P.hp = Math.min(100, P.hp + 5); }); P.noFire = true; P.prone = 1; P.crouchOn = true; P.speedMul = 0; P.noSprint = true; P.locked = true; P.vel.set(0, 0, 0); for (const id of ['k21mg', 'rpg', 'sam', 'desig']) if (P.weapons.includes(id)) S.take(id);
  const E = new THREE.Group(); E.position.copy(P.pos); G.world.add(E); P.ride = { obj: E, off: [0, 0, 0] };
  /* 윤하린 is out just ahead of us: from here she is ours to pose */
  cY.own = true; const Y = { m: cY.m, p: v3(cY.m.root.position.x, 0, cY.m.root.position.z), yaw: cY.m.root.rotation.y, q: {}, c: { ...DLQ, rx: -1.5, hy: 0.95, up: 0.16 }, rate: 6, L: null, R: null, hl: v3(-0.24, 0, -0.08), hr: v3(0.24, 0, -0.08), v: 0, ph: 0, look: null, br: 1.6, hands: 9, deck: false }; Y.m.root.rotation.order = Y.m.head.rotation.order = 'YXZ'; Y.p.set(-15.75, 0, -1726.0); Y.q = { hy: 0.5, tx: -0.75, lL: 1.35, kL: -1.7, lR: 0.35, kR: -1.8 }; Y.face = () => Math.atan2(-(E.position.x - Y.p.x), -(E.position.z - Y.p.z)); cpKeep(Y); if (Y.m.gun) Y.m.gun.visible = false; if (Y.m.muzzle) Y.m.muzzle.visible = false;
  crawl.finish(); cP.slot = [CPY.park[0], CPY.park[1]]; S.fade(0, 1.2); handsSet('reach'); S.tween(0.7, (k) => { HANDS.k = k; });
  S.env({ exposure: env0.exposure, fogD: env0.fogD * 1.8, fog: env0.fog }); S.later(5, () => S.env({ fogD: env0.fogD }));
  /* the last of the roof, still leaning over the hole */
  const sl = new THREE.Group(), con = MT.concreteD(); sl.position.set(-15.5, 4.3, -1724.0); sl.rotation.set(0.5, 0.1, -0.5); G.world.add(sl); { const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(boxGeo(w, h, d, 2), m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; sl.add(q); }; b(3.0, 0.34, 1.7, con, 0, 0, 0); b(0.9, 0.3, 0.9, con, 1.5, 0.05, 0.5, 0.1, 0.5, 0.1); b(3.6, 0.2, 0.22, mat('gtrib', { color: 0x2f5f90, rough: 0.6, metal: 0.4 }), 0.1, 0.27, -0.35, 0, 0.12, 0.05); const r = mat('gtrust', { color: 0x6a4a36, rough: 0.8 }); for (let i = 0; i < 7; i++) b(0.018, 0.018, rand(0.4, 0.9), r, -1.3 + i * 0.42, rand(-0.1, 0.1), -0.85 - rand(0.1, 0.35), rand(-0.4, 0.4), rand(-0.5, 0.5)); }
  const hand = () => { const g = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), r = v3(-g.z, 0, g.x); return P.eyePos.clone().addScaledVector(g, 0.5).addScaledVector(r, 0.05).setY(P.eyePos.y - 0.08); }; Y.R = hand; Y.look = () => P.eyePos;
  const turn = (yaw, pitch, d) => fwLook(S, yaw, pitch, d), toY = () => Math.atan2(-(Y.p.x - E.position.x), -(Y.p.z - 1.2 - E.position.z));
  turn(Math.atan2(-(Y.p.x - E.position.x), -(Y.p.z - E.position.z)), 0.2, 0.8); await S.wait(0.75); S.sayBg('윤하린 중사', '잡았습니다! 당깁니다!', { dur: 1.4 }); SFX.impact(P.pos);
  { const a = E.position.clone(), b = v3(CPY.eye[0] - 0.5, 0, CPY.eye[1] + 0.45); await S.tween(1.3, (k) => { E.position.lerpVectors(a, b, k); E.position.y = Math.abs(Math.sin(k * 6)) * 0.03; }); }
  /* it lets go. She hears it before we do */
  dlThud && SFX.metal(sl.position); G.shake = Math.max(G.shake, 0.3); for (let i = 0; i < 30; i++) particle({ x: sl.position.x + rand(-1.6, 1.6), y: rand(2.8, 4.2), z: -1724.2 + rand(-0.8, 0.8), vy: rand(-3, -0.4), life: 1.3, size: rand(0.05, 0.14), color: [0.5, 0.48, 0.44], grav: 7 });
  Y.look = () => sl.position; S.tween(0.7, (k) => { sl.rotation.z = -0.5 + k * 0.16; sl.position.y = 4.3 - k * 0.3; }); await S.wait(0.72);
  Y.rate = 16; Y.hands = 22; Y.L = hand; Y.look = () => P.eyePos; Y.q = { hy: 0.42, tx: -1.1, lL: 1.0, kL: -1.2, lR: -0.5, kR: -0.5 }; noiseBurst({ dur: 0.3, f: 700, f2: 300, gain: 0.5 }); S.sayBg('윤하린 중사', '비켜!', { dur: 0.9 });
  { const a = E.position.clone(), b = v3(CPY.eye[0], 0, CPY.eye[1]), y0 = P.yaw; S.tween(0.34, (k) => { E.position.lerpVectors(a, b, k); P.yaw = y0 - 0.5 * Math.sin(k * Math.PI); P.roll = 0.35 * Math.sin(k * Math.PI); }, (k) => 1 - (1 - k) * (1 - k)); handsSet('floor'); G.shake = Math.max(G.shake, 0.5); }
  await S.wait(0.12); { const p0 = sl.position.clone(), r0 = sl.rotation.clone(); await S.tween(0.42, (k) => { sl.position.set(lerp(p0.x, -16.72, k), lerp(p0.y, 0.47, k), lerp(p0.z, -1724.75, k)); sl.rotation.set(lerp(r0.x, 0.05, k), lerp(r0.y, 0.22, k), lerp(r0.z, 0.07, k)); if (k > 0.6) { Y.q = { rx: -1.52, hy: 0.95, up: 0.17, tx: 0.12, lL: 0.05, lR: 0.02, kL: -0.05, kR: -0.05, hx: -0.5 }; Y.face = () => CPY.yoon[2]; Y.p.x = lerp(Y.p.x, CPY.yoon[0], 0.4); Y.p.z = lerp(Y.p.z, CPY.yoon[1], 0.4); } }, (k) => k * k); }
  Y.p.set(CPY.yoon[0], 0, CPY.yoon[1]); Y.yaw = CPY.yoon[2]; Y.L = null; Y.R = null; const G1 = () => { Y.L = () => v3(-16.45, 0.06, -1727.0); Y.R = () => v3(-15.62, 0.06, -1726.95); }; G1();
  G.shake = 1.4; SFX.explosion(sl.position, 1.1); SFX.impact(sl.position); SFX.metal(sl.position); FX.dust(v3(-16.4, 0.3, -1725), 20, [0.56, 0.53, 0.48], 1.6); scrFx(4, 0.7, 0.75, 0.05); S.later(0.3, () => scrFx(0, 1, 1, 1.4)); noiseBurst({ t: 0.12, dur: 0.5, f: 1500, f2: 700, type: 'bandpass', q: 3, gain: 0.35, wet: 0.1 });
  S.later(0.5, () => { S.sayBg('윤하린 중사', '으윽…!', { dur: 1.2 }); }); turn(toY(), -0.02, 1.0); await S.wait(1.5);
  Y.rate = 4; Y.hands = 7; Y.look = () => sl.position.clone().add(v3(0.6, 0, 0)); S.sayBg('리선우 병장', '중사님 다리! 다리 깔렸습네다!', { dur: 1.8 }); await S.wait(1.0);
  /* on to it with both hands, and it does not come */
  { const a = E.position.clone(), b = v3(-14.75, 0, -1725.55), yw = Math.atan2(-(sl.position.x + 0.9 - b.x), -(sl.position.z - b.z)); turn(yw, 0.02, 0.9); await S.tween(1.0, (k) => { E.position.lerpVectors(a, b, k); P.prone = 1 - k * 0.55; }); }
  hint('<kbd>F</kbd> 누르고 있기 — 잔해 들어 올리기', 6); S.obj('윤하린 중사의 다리를 빼내라'); handsSet('grip'); let gr = 0; await dlHoldKey(S, 'KeyF', 3.6, (u, dt) => { HANDS.k = Math.min(0.55, u); HANDS.strain = 1; G.shake = Math.max(G.shake, 0.05 + u * 0.05); sl.position.y = 0.47 + Math.sin(u * 40) * 0.004 + 0.035 * Math.sin(Math.min(1, u * 1.25) * Math.PI); gr -= dt; if (gr < 0) { gr = 0.8; dlGasp(0.9, false); SFX.metal(sl.position); } });
  sl.position.y = 0.47; SFX.impact(sl.position); Y.q = { ...Y.q, hx: 0.25 }; S.obj(null); handsSet('floor'); S.sayBg('윤하린 중사', '…안 됩니다. 그만하십시오.', { dur: 2 }); { const a = E.position.clone(), b = v3(CPY.eye[0], 0, CPY.eye[1]); turn(toY(), -0.02, 1.0); await S.tween(1.0, (k) => { E.position.lerpVectors(a, b, k); P.prone = 0.45 + 0.55 * k; }); }
  /* he keeps on at the rubble with his bare hands. The ten of the trench (철의 겨울) come back; for once he has no answer */
  await S.say('리선우 병장', '…파면 됩네다. 조금만 더 파면 됩네다.', { dur: 2.4 }); await S.wait(0.5); await S.say('윤하린 중사', '…이거까지 열한 개째다.', { dur: 2.6 }); await S.wait(2.2);
  Y.q = { ...Y.q, hx: -0.55, tx: 0.2 }; Y.look = () => cP.m.head.getWorldPosition(v3()); await S.wait(0.6); await S.say('윤하린 중사', '소대장님. 무전기는 멀쩡합니다.', { dur: 2.2 });
  /* her radio: she calls it in, one place after another, as if from a desk */
  const rs = cpRadioSet(); G.world.add(rs); const inHand = () => { Y.m.elL.updateWorldMatrix(true, false); return Y.m.elL.localToWorld(v3(0, -0.3, -0.03)); }; let held = true; Y.L = () => { const h = Y.m.head.getWorldPosition(v3()); return h.add(v3(-0.09, -0.03, -0.12)); }; Y.look = () => v3(2, 4, -1800);
  G.updaters.push(() => { if (!rs.parent) return true; if (!held) return; rs.position.copy(inHand()); rs.rotation.set(1.2, 0.4, 0); });
  turn(-0.3, 0.05, 1.4); S.obj('엎드린 채 대기'); await S.wait(0.6); SFX.radio();
  S.radio('윤하린 중사', '여기는 둘하나. 방음터널 북쪽 출구. 적 전차 넷, 공격헬기 셋, 보병 일개 중대. 화력 요청.', { dur: 4.6 }); await S.wait(3.2);
  S.sayBg('한지운 하사', '12시, 적 공격헬기!', { dur: 1.6 }); await cpK2a(S, X);
  /* with our tank burning, theirs come on: up from behind the armour one after another, at a run, then slower the nearer they get */
  X.go = G.time; X.W.forEach((w, i) => { w.wait = 0.3 + i * 0.55; w.cr = 0; }); S.later(1.6, () => { X.O.go = [[-9.6, -1800], [-9.8, -1756], [-12.7, -1737], [-12.9, -1734.6]]; X.O.sp = 3.6; S.until(() => X.O.p.z > -1764).then(() => { X.O.sp = 1.6; }); }); await S.wait(1.6);
  { const f = foes[0], a = k2b.pos.clone().add(v3(-0.6, 1.7, -2.2)); if (f.alive) cpFire({ v: f, kick: 0 }, a); await S.wait(0.25); k2b.invuln = false; k2b.die(); explode(a, { noPlayer: true, size: 5, dmg: 0, vdmg: 0 }); SFX.explosion(a, 3); flashLight(a, 0xffa040, 150, 90, 0.4); G.shake = Math.max(G.shake, 0.8); } hv.to.set(20, 30, -1840); hv.look.set(0, 0, -1760); hv.sp = 9;
  await S.wait(1.4); turn(toY() * 0.6, 0.02, 1.4); S.radio('윤하린 중사', '좌표, 터널 출구에서 북쪽 백에서 이백. 도로 위 전부 적입니다. …전부입니다.', { dur: 4.2 }); await S.wait(4.4);
  SFX.radio(); await S.radio('상황실', '둘하나, 수신했다. 확인 중이다. 대기하라.', { dur: 2.4 });
  /* the tank burning ten metres off is the light all this happens in */
  const glow = holdLight(); if (glow) { glow.color.set(0xff9a50); glow.distance = 17; glow.decay = 1.3; S.every(0.03, () => { glow.position.set(-13.2 + Math.sin(G.time * 7) * 0.1, 2.3, -1730.6); glow.intensity = 11 + Math.sin(G.time * 11) * 1.6 + Math.sin(G.time * 23) * 1.0; if (G.tunStep === 'wave' || G.tunStep === 'crash') { releaseLight(glow); return true; } }); }
  /* they come to look */
  const W = X.W, O = X.O; await S.until(() => W.some((w) => w.p.z > -1764) || G.time - X.go > 26);
  S.sayBg('박도현 중위', '…보병이다. 이쪽으로 온다.', { dur: 1.8 }); await S.wait(2.0); await S.say('박도현 중위', '엎드려. 죽은 척해. 숨도 쉬지 마.', { dur: 2.4 });
  held = false; { const a = rs.position.clone(), b = v3(CPY.radio[0], 0.0, CPY.radio[1]), q0 = rs.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.7, 0)); S.tween(0.7, (k) => { rs.position.lerpVectors(a, b, k); rs.quaternion.slerpQuaternions(q0, q1, k); }); } G1(); Y.look = null; Y.q = { ...Y.q, hx: 0.12, hh: -0.75, tx: 0.02 };
  /* we may look about, and that is all. Touch anything else while they are near and it is over */
  handsSet(null); P.hideVM = true; eyesSet(0.76, 0.4, 0.88, 1); G.dazeHead = null; S.obj('죽은 척하라'); hint('아무 키도 누르지 마세요 — 눈만 움직일 수 있어요', 7); P.yawLim = [0.42, 0.95]; let dead = false, live = true, moved = 0; const pl = P.pitch; void pl;
  S.every(0.05, () => { if (!live) return true; P.pitch = clamp(P.pitch, -0.2, 0.42); const k = K.KeyW || K.KeyA || K.KeyS || K.KeyD || K.Space || K.KeyC || K.KeyR || K.KeyF || MS.l; if (k && !G.testMode && !G.paused) moved += 0.05; else moved = Math.max(0, moved - 0.02); if (moved > 0.55 && !dead) { dead = true; live = false; for (const w of W) { w.wait = 0; w.pts = []; w.look = () => P.pos; w.aim = 1; w.pitch = -0.25; } S.sayBg('적 병사', '살아 있다!', { dur: 1.2 }); S.later(0.7, () => { for (let i = 0; i < 6; i++) S.later(i * 0.09, () => { SFX.shot('rifle', W[1].p); G.shake = Math.max(G.shake, 0.4); }); S.later(0.35, () => S.fail('움직여서 들켰어요. 적이 돌아갈 때까지 아무 키도 누르지 마세요.')); }); return true; } });
  const breath = S.every(1.7, () => { if (!live) return true; dlGasp(0.35, Math.random() < 0.5); }); void breath;
  /* our hand on the road in front of us, and his that comes down on it */
  const mh = fpHand(1, fpLook(), G.world); mh.pose(FPP.flat); mh.place(v3(...CPY.hand), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.25, 0)), v3(CPY.hand[0] + 0.12, 0.13, CPY.hand[2] + 0.52)); let press = 0, pT = 0; cP.fx = (c, dt) => { press = damp(press, pT, 5, dt); if (press < 0.01) return; c.m.root.updateMatrixWorld(true); const h = c.m.torso.worldToLocal(v3(CPY.hand[0] + 0.02, lerp(0.3, 0.13, press), CPY.hand[2] - 0.02)); armIK(c.m.armL, c.m.elL, c.m._hl ? c.m._hl.lerp(h, 0.15) : (c.m._hl = h.clone()), -1); c.m.head.rotation.y = 0.7 * press; };
  await S.until(() => (X.O.go !== undefined && !O.go) || dead); if (dead) return new Promise(() => {}); O.look = () => k2a.pos.clone().setY(1.5); O.face = () => 0.35; await S.wait(1.6);
  await S.until(() => W[1].i >= 5); await S.wait(1.2); O.look = null; O.go = [[-11.3, -1738.6]]; await S.wait(0.9);
  /* and then it speaks */
  cpSquelch(rs.position, 0.35, 1.1); await S.wait(0.3); S.sayBg('윤하린의 무전기', '둘하나. 둘하나. 좌표 확인했다. 항공 출격했다. …둘하나, 응답하라.', { dur: 4.4 }); { let n = 0; const q = S.every(0.16, () => { if (n++ > 24 || X.crush) return true; cpSquelch(rs.position, rand(0.06, 0.16), rand(0.3, 0.8)); }); void q; }
  await S.wait(0.35); O.go = null; O.q = { ty: 0.5 }; O.look = () => rs.position; for (const w of W) { w.wait = 0; } W[1].pts.push([-10.6, -1733.2]); W[0].look = W[5].look = () => Y.p; await S.wait(0.9); O.q = {}; O.sp = 1.15; O.go = [[-13.6, -1732.6], [-15.0, -1729.4], [-15.35, -1728.55]]; pT = 1; duckSfx(0.35, 2);
  S.tween(1.6, (k) => { P.yawLim[0] = lerp(0.42, 0.72, k); P.yawLim[1] = lerp(0.95, 0.6, k); }); const y1 = P.yaw; if (Math.abs(angDiff(P.yaw, 0.9)) > 0.45) S.tween(1.5, () => { P.yaw += angDiff(P.yaw, 0.86) * 0.05; }); void y1;
  /* her eyes find ours. A small shake of the head: no */
  Y.rate = 3; Y.hk = 4; Y.q = { ...Y.q, hh: 0, hx: -0.35 }; let sh = 0; Y.look = () => { const e = P.eyePos.clone(), a = Math.atan2(e.z - Y.p.z, e.x - Y.p.x); e.x += -Math.sin(a) * sh; e.z += Math.cos(a) * sh; return e; };
  await S.wait(1.7); S.tween(1.9, (k) => { sh = Math.sin(k * Math.PI * 4) * 0.62 * Math.sin(k * Math.PI); }, (k) => k); await S.until(() => !O.go || dead); if (dead) return new Promise(() => {});
  sh = 0; O.face = () => Math.atan2(-(-16.0 - O.p.x), -(-1726.6 - O.p.z)); O.look = () => v3(-16.0, 0.25, -1726.6); O.q = { tx: -0.12 }; await S.wait(1.5); Y.look = null; Y.q = { ...Y.q, hh: 0.2, hx: -0.75, tx: 0.3 }; Y.look = () => O.m.head.getWorldPosition(v3()); await S.wait(1.1);
  /* no hurry in it at all */
  O.hands = 3.2; O.R = () => O.p.clone().add(v3(-0.34, 1.22, 0.62)); await S.wait(1.5);
  { const z = cpPt(O, 0, 0, 0).set(O.p.x - 0.42, 1.15, O.p.z + 0.86); SFX.shot('pistol', O.p.clone().setY(1.2)); flashLight(z, 0xffc070, 26, 9, 0.06); FX.muzzle(z, v3(-0.3, -0.6, 0.75).normalize(), 0.6); G.shake = Math.max(G.shake, 0.16); O.hands = 14; O.R = () => O.p.clone().add(v3(-0.32, 1.32, 0.56)); S.later(0.12, () => { O.hands = 4; O.R = () => O.p.clone().add(v3(-0.34, 1.2, 0.6)); }); }
  Y.rate = 10; Y.look = null; Y.br = 0; Y.hands = 4; Y.q = { rx: -1.55, hy: 0.95, up: 0.15, tx: -0.03, lL: 0.05, lR: 0.02, kL: -0.05, kR: -0.05, hx: 0.42, hh: 0.62 }; Y.L = () => v3(-16.55, 0.05, -1726.85); Y.R = () => v3(-15.6, 0.05, -1726.75); SFX.ring && SFX.ring(1.6); duckSfx(0.12, 0.3); pT = 1.0; S.tween(0.12, () => { G.shake = Math.max(G.shake, 0.08); }); dlGasp(0.5, true);
  await S.wait(2.4); /* the case, rolling; the static, still going */ if (AU.ctx) for (const t of [0, 0.16, 0.27, 0.35]) tone({ t, dur: 0.05, f: 4200 - t * 900, type: 'triangle', gain: 0.05, wet: 0.2 }); cpSquelch(rs.position, 0.9, 0.7); S.sayBg('윤하린의 무전기', '둘하나, 응답하라. 둘하나.', { dur: 1.8 }); O.hands = 4; O.R = null; O.look = () => rs.position; await S.wait(1.0);
  /* his heel on it */
  { const d = Math.atan2(-(rs.position.x - O.p.x), -(rs.position.z - O.p.z)); O.face = () => d; O.rate = 6; const p0 = O.p.clone(), f = v3(-Math.sin(d), 0, -Math.cos(d)); S.tween(0.8, (k) => { O.p.copy(p0).addScaledVector(f, k * 0.72); }); O.q = { lR: 1.0, kR: -1.15, tx: -0.08 }; await S.wait(0.85); O.rate = 26; O.q = { lR: 0.34, kR: -0.2, tx: -0.2 }; await S.wait(0.1); X.crush = true; SFX.impact(rs.position); if (AU.ctx) { noiseBurst({ dur: 0.12, f: 2600, f2: 900, gain: 0.9, wet: 0.1 }); noiseBurst({ t: 0.09, dur: 0.22, f: 5200, f2: 2600, type: 'bandpass', q: 1.4, gain: 0.5, wet: 0.1 }); } cpRadioWreck(rs); O.rate = 6; await S.wait(0.7); O.q = { ty: 0.1 }; }
  /* his face goes along the row of us. It stays on ours a little too long */
  O.look = () => cP.m.head.getWorldPosition(v3()); O.face = () => Math.atan2(-(-12.4 - O.p.x), -(-1726.4 - O.p.z)); await S.wait(1.3); O.look = () => P.eyePos; O.face = () => Math.atan2(-(P.pos.x - O.p.x), -(P.pos.z - O.p.z)); await S.wait(2.2);
  S.sayBg('적 병사', '대대장님! 철수 차량 준비됐습니다!', { dur: 2 }); await S.wait(0.5); O.look = null; O.face = null; O.sp = 1.5; O.go = [[-13.2, -1731.4], [-10.6, -1740], [-5, -1752], [-2.2, -1775], [2, -1800]]; for (const [i, w] of W.entries()) { w.wait = 0.3 + i * 0.25; w.v = 2.1; w.back = true; w.pts = [[w.p.x, w.p.z], [w.p.x * 0.7 + 1, w.p.z - 16], [rand(-6, 5), -1778], [rand(-4, 5), -1802]]; w.i = 1; w.look = null; w.aim = 0.25; }
  await S.wait(3.2); live = false; eyesSet(0.9, 0.1, 0.95, 1); pT = 0; await S.wait(1.4); duckSfx(1, 4); S.obj('엎드린 채 대기'); P.yawLim = null; turn(-0.35, 0.08, 1.8);
  /* and now their armour has all the time in the world: the tank's gun and the gunship's nose come round to the heap */
  { const p = foes[3]; p.armed = false; const T = p.m.turret; if (T) { const w = () => angDiff(p.yaw, Math.atan2(-(P.pos.x - p.pos.x), -(P.pos.z - p.pos.z))), a = T.rotation.y; S.tween(4.6, (k) => { T.rotation.y = a + angDiff(a, w()) * k; }); } p.speed = 1.6; p.path = [v3(12.4, 0, -1812)]; p.pi = 0; }
  hv.to.set(-3, 10, -1757); hv.look.set(P.pos.x, 0, P.pos.z); hv.sp = 12; S.sayBg('한지운 하사', '…저 새끼, 이쪽 봅니다.', { dur: 1.8 }); await S.wait(3.2); eyesOff(); await S.say('박도현 중위', '…엎드려 있어.', { dur: 1.4 }); await S.wait(1.2);
  const rescue = await cpSky(S, X); await S.wait(5.0); await S.say('박도현 중위', '아군 항공이다. 고개 숙이고 있어.', { dur: 2.2 }); await Promise.race([X.sky, S.wait(17)]); await S.wait(1.5);
  await cpFour(S, X, { Y, rs, E, mh, cP }); S.stop(regen); void rescue;
}
/* he gets away: his carrier and the lorries of his company, up the road ahead of everything that is falling on it */
function cpFlee(S, X) {
  for (const w of X.W || []) S.later(rand(0.2, 1.6), () => { w.on = false; }); if (X.O) S.later(1.2, () => { X.O.live = false; G.world.remove(X.O.m.root); });
  const L = X.flee; L.forEach((c, i) => S.later(0.4 + i * 0.7, () => { c.want = 15; }));
  S.every(0.5, () => { for (const c of L) if (c.s > 2060 && !c.off) { c.v.remove(); cpDrop(c); } return L.every((c) => c.off); });
}
/* four of us get up */
async function cpFour(S, X, D) {
  const { Y, rs, E, mh } = D, crawl = X.crawl; await S.say('박도현 중위', '…일어나.', { dur: 1.6 }); mh.free(); handsSet('brace'); S.tween(1.3, (k) => { HANDS.k = k; });
  crawl.stand(['park', 'han', 'lee']); await S.tween(1.5, (k) => { P.prone = 1 - k; P.crouchOn = k < 0.7; }); handsSet(null); P.prone = 0; P.crouchOn = false; const px = E.position.x, pz = E.position.z, yw = P.yaw; P.ride = null; setPlayer(px, pz, yw); G.world.remove(E); P.locked = false; P.speedMul = 0.55; P.noSprint = true; P.hideVM = true; S.obj(null); await S.until(() => S.sq.park && S.sq.park.alive);
  const { park, han, lee } = S.sq; for (const a of [park, han, lee]) { a.follow = null; a.hold = true; a.noShoot = true; a.wantCrouch = false; }
  /* 리선우 goes to her; 박도현 kneels by what is left of the radio; nobody says anything for a while */
  han.faceYaw = Math.PI * 0.75; S.route('lee', [[-15.3, -1727.6]]).then(() => { lee.wantCrouch = true; }); S.later(1.2, () => S.route('park', [[-13.9, -1728.3], [-14.6, -1727.7]]).then(() => { park.wantCrouch = true; }));
  { const y0 = Math.atan2(-(Y.p.x - P.pos.x), -(Y.p.z - 1.4 - P.pos.z)); fwLook(S, y0, -0.45, 1.8); } await S.wait(3.6);
  /* he shuts her eyes; nobody covers her, nobody says anything. The radio stays where it was broken */
  { let k = 0; const L = lee; const old = Y.look; void old; S.tween(0.9, (u) => { k = u; }); let on = true; S.later(2.6, () => { S.tween(0.8, (u) => { k = 1 - u; }).then(() => { on = false; }); }); const pz = lee.m.custom; lee.m.custom = (m, st, dt) => { if (pz) pz(m, st, dt); if (!on) { L.m.custom = pz; return; } m.root.updateMatrixWorld(true); const h = Y.m.head.getWorldPosition(v3()).add(v3(0, 0.06, 0)); if (h.distanceTo(L.pos) < 1.7) { const t = m.torso.worldToLocal(h); armIK(m.armL, m.elL, v3(-0.2, 0.05, -0.25).lerp(t, smooth(k)), -1); m.torso.rotation.x -= 0; } }; }
  await S.wait(2.4); park.wantCrouch = false; await S.wait(1.4); await S.say('박도현 중위', '…위치 표시해라. 데리러 온다.', { dur: 2.4 }); await S.say('한지운 하사', '…예.', { dur: 1.2 }); lee.wantCrouch = false; await S.wait(0.6);
  const v = X.rescue[2]; { const t0 = G.time; await S.until(() => (v.pi >= v.path.length && (v.cs || 0) < 0.3) || G.time - t0 > 30); } P.speedMul = 1; P.noSprint = false; P.hideVM = false; P.noFire = false; P.switchT = 0.45; for (const a of [park, han, lee]) { a.noShoot = false; a.faceYaw = null; a.hold = false; }
  SFX.radio(); S.radio('상황실', '터널 출구 부대, 도주하는 적 차량 확인. 국회대로 방향. 추격 가능한가.', { dur: 3.2 }); S.later(3.4, () => S.sayBg('박도현 중위', '…가능하다.', { dur: 1.4 }));
  for (const k of ['park', 'han', 'lee']) giEmbark(S, S.sq[k], v); await giBoard(S, v, CPO.slice(), '탑승 — K808 후방 해치로', ['박도현 중위', '한지운 하사', '리선우 병장']);
  G.cpChase = { tok: G.token, me: v, k2: X.rescue[1], lead: X.rescue[0] };
}
