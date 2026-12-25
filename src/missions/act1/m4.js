/* ========== MISSION 4 「늑대의 이름」: three Marines (에단 콜, 로페즈, 레예스) ==========
   stage 1 of the remake (2026-12-25): the ridge, the snow under the searchlights, under the KamAZ column, three men at once.
   The hall, the paper and the way out (phases 3, 4) still wait for stages 2 and 3; the map is in m4-world.js, the sneaking in
   m4-sneak.js, the take and the paper in m4-take.js */
const WF_LO = '로페즈 중위', WF_RE = '레예스 상병';
/* where everybody is when a phase (and its checkpoint) begins: used for a retry; played through, they walk there */
function wfSet(S) {
  const ph = G.phaseI, cp = S.cpGet(); wfInit(S);
  const at = ph === 0 ? (cp ? [[-12.6, 104.6], [-15.4, 105.4], [-13.9, 107.4]] : [[-9.3, 148.9], [-13.4, 150.3], [-11.2, 151.2]]) : ph === 1 ? [[-12.9, 49.6], [-15.2, 52.6], [-14, 54.4]] : [[-6.4, -10.9], [-4.6, -11.2], [-5.6, -12 + 0.9]];
  if (ph === 2) at.splice(0, 3, [-7.9, -10.4], [-4.3, -10.9], [-6.1, -5.9]);
  wfMate(S, 'lopez', WF_LO, at[0][0], at[0][1], { prone: ph < 2 }); wfMate(S, 'reyes', WF_RE, at[1][0], at[1][1], { prone: ph < 2, kind: 'heavy' }); S.wfAt = at[2];
  WF.lights.length = 0; wfLight(WFM.towers[0], { x: -16, A: 21, T: 17, p: 0.4, dz: 1, t: 0 }); wfLight(WFM.towers[1], { x: -9, A: 24, T: 23, p: 2.6, dz: -3, t: 0 }); if (ph < 1 || cp >= 0) wfConvoy();
  if (ph >= 2) { for (const T of [...WF.trucks]) if (T.i < 2) { T.gone = true; T.v.remove(); T.cols.forEach(removeCollider); WF.trucks.splice(WF.trucks.indexOf(T), 1); } else { T.s = T.stop; T.left = true; } }
  const pal = [[42, 80.5], [17, 80.5]]; WF.pa = wfGuard(ph ? 60 : 44, ph ? 40 : 80.5, { torch: true, pts: ph ? [[60, 40, 8], [60, 20, 8]] : pal, hushR: 11, R: 22 }); WF.pb = wfGuard(ph ? 60 : 45.8, ph ? 42 : 81.6, { pts: ph ? [[61, 42, 8], [61, 22, 8]] : pal.map(([x, z]) => [x + 1.7, z + 1.1]), hushR: 11, R: 22 }); WF.pa.loop = WF.pb.loop = true;
  WF.k = wfGuard(7.2, 33.5, { unarmed: true, act: 'smoke', yaw: -Math.PI / 2, sway: 0.3, R: 17, hush: false }); WF.k.butt = glow(0, 0, 0, 0xff7a30, 0.09); WF.n = wfGuard(8.6, 34.4, { unarmed: true, act: 'talk', yaw: Math.PI / 2 - 0.6, sway: 0.2, R: 15, hush: false }); WF.d = wfGuard(6.6, 9.8, { yaw: Math.PI / 2 + 0.2, sway: 0.35, R: 15, hush: false });
  WF.A = wfGuard(-3.6, -19.2, { unarmed: true, act: 'smoke', yaw: -Math.PI / 2, sway: 0.18, R: 13, hush: false }); WF.A.butt = glow(0, 0, 0, 0xff7a30, 0.09); WF.B = wfGuard(5.35, -18.9, { unarmed: true, act: 'warm', sit: true, yaw: 0.75, sway: 0.1, R: 12, cone: 0.8, hush: false }); WF.C = wfGuard(2.7, -24.7, { yaw: -2.5, sway: 0.2, R: 13, cone: 0.75, hush: false });
  WF.q1 = wfGuard(48, -16, { torch: true, pts: [[48, -16, 5], [36, -15, 5]], R: 21 }); WF.q2 = wfGuard(49.6, -17.2, { pts: [[49.4, -17.2, 5], [37.6, -16.2, 5]], R: 21 }); WF.q1.loop = WF.q2.loop = true; WF.dark = [[...WFM.dark, 1.9]];
}
function wfLamps() { for (const L of WF.lights) hostLamp(L.lamp, 0xcfdcff, 11, 12, 1.5, 0, 0, 0); const f = new THREE.Object3D(); f.position.set(WFM.drum[0], G.groundAt(...WFM.drum) + 1.3, WFM.drum[1]); G.world.add(f); const l = hostLamp(f, 0xff8a3c, 9, 13, 1.6, 0, 0, 0); let e = 0; G.updaters.push((dt) => { l.userData.I = 8 + Math.sin(G.time * 11) * 0.9 + Math.sin(G.time * 17.3) * 0.8; if ((e -= dt) < 0) { e = 0.12; if (P.pos.distanceTo(f.position) < 60) particle({ add: true, x: f.position.x + rand(-0.15, 0.15), y: f.position.y - 0.42, z: f.position.z + rand(-0.15, 0.15), vx: rand(-0.1, 0.1), vy: rand(0.7, 1.3), vz: rand(-0.1, 0.1), life: rand(0.4, 0.8), size: 0.32, size1: 0.06, alpha: 0.8, color: [1, 0.5, 0.16] }); } });
  const T = WF.trucks[WF.trucks.length > 1 ? 0 : -1]; if (T) { const t = new THREE.Object3D(); t.position.set(0, 1.2, -6.4); T.v.m.root.add(t); hostLamp(t, 0xffe2a8, 24, 15, 1.5, 0, 0, 0); } }
/* follow the lieutenant: the marker rides on him (never on a sentry) */
function wfFollow(S, text) { S.obj(text); const w = WF.mates.lopez; const h = S.every(0.1, () => { if (!WF) return true; G.objPos = w.a.pos.clone().add(v3(0, w.prone ? 0.9 : 1.7, 0)); }); return () => { S.stop(h); G.objPos = null; }; }
const wfNear = (w, d) => Math.hypot(P.pos.x - w.a.pos.x, P.pos.z - w.a.pos.z) < d;

defMission({
  id: 'm4', act: '1막 · 국경 붕괴', num: '미션 3', title: '늑대의 이름', stealth: true, allyStyle: 'usmc', foe: 'ru', noChatter: true,
  dateText: '2032년 1월 5일 02:10', dateShort: '2032.01.05', place: '무산 인근 · 적 전방 지휘소 (폐공장)', placeShort: '적 전방 지휘소', who: '에단 콜 하사 · 미 해병대 선발대', whoShort: '에단 콜',
  env: Object.assign({}, ENV.nightSnow, { snow: 1.5, wind: 6, stars: false, exposure: 1.1, viewDist: 28, fogD: 0.0072, fog: 0x141a23, hemi: [0x6b7c9c, 0x232a36, 0.62], sun: [0x8494b8, 0.34], windSnd: 0.9 }),
  loadout: { weapons: ['usrifleSD', 'pistol'], nades: 2 }, bounds: [-90, -100, 90, 172], nades: false,
  build(S) {
    buildFactory(); if (G.phaseI < 3) wfSet(S); else { truckProp(0, 8.8, Math.PI, 0x5c6156); }
    /* the hall (stage 2 will people it properly) */
    for (const [x, z, k, y] of [[2, -47.4, 0, 2.8], [14, -41.4, 1, 1.2], [20.6, -30.2, 0, 0.6], [28, -33, 2, 1.4]]) enemy(x, z, { tag: 'g', view: 16, kind: k === 1 ? 'heavy' : k === 2 ? 'officer' : 'rifle', yaw: y }).o.old = true;
    for (const p of [[[-20, -58], [30, -58]], [[56, -28], [56, -46]]]) enemy(p[0][0], p[0][1], { patrol: p, tag: 'g', view: 20 }).o.old = true;
    if (G.phaseI >= 3) { const c = G.phaseI === 3 ? [-15, -33] : [21, -34]; for (const [key, name, dx, dz, kind] of [['lopez', WF_LO, 0.6, -1.4], ['reyes', WF_RE, -1.2, 1.3, 'heavy']]) { const a = ally(c[0] + dx, c[1] + dz, { hero: true, style: 'usmc', kind }); a.name = name; S.sq[key] = a; a.ignored = G.phaseI === 3; a.noShoot = G.phaseI === 3; } }
    S.paper = G.phaseI < 4 ? wfPaper() : null;
    /* the division's banner over the hall door: a grey wolf's head on red */
    { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a1414'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d4c8'; g.beginPath(); g.moveTo(70, 70); g.lineTo(100, 120); g.lineTo(156, 120); g.lineTo(186, 70); g.lineTo(175, 150); g.lineTo(128, 210); g.lineTo(81, 150); g.closePath(); g.fill(); g.fillStyle = '#7a1414'; g.fillRect(104, 140, 14, 8); g.fillRect(138, 140, 14, 8); g.fillStyle = '#d8d4c8'; g.font = 'bold 24px serif'; g.fillText('III', 112, 245); });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 })); pl.position.set(-6.2, G.groundAt(-6, -26) + 3.4, -25.84); G.world.add(pl); }
  },
  phases: [
    {
      /* the ridge, the gully, the snow under the searchlights, the hole in the wire */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], 0); WF.flat = true; WF.prone = P.prone = 1; P.noSprint = true; wfLamps(); },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes; S.nvg(true); let un;
        if (!S.cpGet()) {
          P.locked = true; P.pitch = -0.1; P.yaw = -0.12; lo.yaw = 0; re.yaw = -0.1; re.head = -0.25; await S.wait(2.4);
          lo.look = () => P.eyePos; await S.say(WF_LO, '무산 폐공장. 러시아군이 전방 지휘소로 쓰고 있다.', { dur: 3 });
          await S.say(WF_LO, '저기 주인이 누군지, 다음엔 어디로 가는지. 오늘 밤 그걸 들고 나온다.', { dur: 3.4 });
          re.look = () => lo.a.pos.clone().add(v3(0, 0.5, 0)); await S.say(WF_RE, '한국군 정찰대가 두 번 실패한 곳을, 셋이서요?', { dur: 2.8 });
          await S.say(WF_LO, '셋이라서 되는 거야. 여기서부터 말은 없다. 내 손만 봐.', { dur: 3 }); re.look = null; lo.look = null;
          await wfSig(lo, 'two', '둘. 탐조등.', { dur: 2 }); await wfSig(lo, 'point', '저쪽. 철조망에 구멍.', { at: [-14, 1, 58], dur: 2.4 }); await wfSig(lo, 'wait', '기다려…', { dur: 2 });
          await S.until(() => WF.lights.every((L) => L.c.z < 104)); await wfSig(lo, 'go', '가자.', { dur: 1.1 });
          P.locked = false; wfFlat(false); WF.slow = 0.95; un = wfFollow(S, '로페즈 중위를 따라 비탈 아래로'); S.hint('소리 내지 말고 로페즈 중위 뒤에 붙으세요', 4);
          wfGo(re, [[-13, 147, { prone: false, sp: 2.6 }], [-13.4, 136], [-13.2, 122], [-14.6, 110], [-15.4, 105.4, { prone: true }]]); await wfGo(lo, [[-10.4, 146.5, { prone: false, sp: 2.7 }], [-11, 134], [-11, 121], [-12.2, 109], [-12.6, 104.6, { prone: true }]]);
          lo.yaw = re.yaw = 0; await S.until(() => wfNear(lo, 5) || P.pos.z < 109); wfSig(lo, 'wait', '엎드려.', { dur: 1.6 }); un(); S.cp(1);
        }
        WF.slow = 0; wfFlat(true); WF.auto = true; S.hint('탐조등이 지나갈 땐 <b>완전히 멈추세요</b> · 지나가면 다시 기어가요', 7); await S.wait(1.2); un = wfFollow(S, '로페즈 중위를 따라 포복');
        /* he raises a fist whenever one of us should lie still, and says why the first times */
        let told = { light: 0, man: 0 }, last = -9; const watch = S.every(0.15, () => { if (!WF) return true; const h = wfHush(P.pos) || wfHush(lo.a.pos); if (h && G.time - last > 5 && !lo.sig) { last = G.time; wfSig(lo, 'fist', told[h]++ < 2 ? (h === 'light' ? '멈춰. 빛이 온다.' : '멈춰. 숨도 쉬지 마.') : null, { dur: 1.8 }); } });
        wfGo(re, [[-15.8, 96, { prone: true }], [-16.6, 88], [-15.6, 83.2]]); const w1 = wfGo(lo, [[-12.8, 97, { prone: true }], [-13.6, 90], [-13.0, 83.4]]); await S.until(() => lo.a.pos.z < 92);
        /* the two on their round pass within a couple of metres of our faces */
        WF.keen = 1.2; wfRoute(WF.pb, [[30, 82], [0, 81.4], [-24, 81.2], [-64, 82]], { sp: 1.65 }); wfRoute(WF.pa, [[30, 80.6], [0, 80], [-24, 79.8], [-64, 80]], { sp: 1.65 }); await w1; un(); un = () => {}; S.obj('순찰이 지나갈 때까지 꼼짝 말 것');
        S.later(11, () => { if (WF) subtitle(WF_RU, '이 추위에 순찰이라니. 오줌도 얼겠다.', 2.6); }); S.later(14.6, () => { if (WF) subtitle(WF_RU, '대령님 귀에 들어가면 네 이부터 얼 거다.', 2.8); });
        await S.until(() => (!WF.pa.a.alive || WF.pa.a.pos.x < -21) && (!WF.pb.a.alive || WF.pb.a.pos.x < -20)); WF.keen = 1; await wfSig(lo, 'go', '지금.', { dur: 1 }); un = wfFollow(S, '철조망 구멍까지 포복'); for (const T of WF.trucks) { T.goal = WF.gateS - T.i * 18; T.vmax = 5; }
        wfGo(re, [[-15.4, 76, { prone: true }], [-14.6, 66], [-14, 60.4], [-14, 56.6], [-15.2, 52.6]], { wait: 9 }); await wfGo(lo, [[-12.8, 75, { prone: true }], [-12.6, 66], [-14, 60.6], [-14, 56.4], [-13.6, 53], [-12.9, 49.6]], { wait: 9 }); lo.yaw = -0.8; await S.until(() => P.pos.z < 55.6); un(); S.stop(watch); WF.auto = false;
      },
    },
    {
      /* the column rolls in; along under it, with boots walking beside us and the cover leaving one truck at a time */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], -0.4); WF.flat = true; WF.prone = P.prone = 1; P.noSprint = true; wfLamps(); S.nvg(true); },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes, [T1, T2, T3] = WF.trucks; S.obj('파이프 더미 뒤에 숨어 기다리기', [-13.6, 51.4]); wfSig(lo, 'fist', '멈춰. 차 온다.', { dur: 2.4 }); for (const T of WF.trucks) { T.s = Math.max(T.s, WF.gateS - T.i * 18); T.goal = T.stop; T.vmax = 8.5; }
        await S.until(() => WF.trucks.every((T) => T.goal === null)); await S.wait(0.8); S.obj(''); subtitle(WF_RU, '십 분 쉰다! 시동 꺼!', 2.2); SFX.shout(T1.v.pos); for (const T of WF.trucks) { T.shudder = 0.5; T.gl[4].visible = false; T.gl[0].visible = T.gl[1].visible = false; }
        await S.wait(1.4); await wfSig(lo, 'point', '트럭 밑으로.', { at: [0, 0.6, 40], dur: 2.2 }); let un = wfFollow(S, '트럭 밑으로 기어 들어가기'); S.hint('트럭 밑은 안전해요 · 차 사이 <b>틈</b>은 빨리 지나가세요', 6);
        const a1 = wfGo(lo, [[-9.6, 48.6, { prone: true }], [-3.6, 47.2], [-0.2, 45.6], [0, 42], [0, 32], [0.2, 26], [0, 18.6]], { wait: 7.5 }); S.later(2.4, () => WF && wfGo(re, [[-14.2, 49.4, { prone: true }], [-9.8, 48.4], [-3.8, 47], [-0.2, 45.4], [0, 41], [0, 31], [-0.2, 24]], { wait: 9 }));
        await S.until(() => wfUnder(P.pos) === T1); S.later(9, () => { if (WF && !T1.left) go1(); }); const go1 = () => { subtitle(WF_RU, '1호차 먼저 출발! 남문으로!', 2.4); wfDepart(T1, 5); }; await S.until(() => P.pos.z < 35 || T1.left); if (!T1.left) go1(); wfSig(lo, 'go', '앞으로. 여기 곧 없어진다.', { dur: 1.6 });
        /* he comes round the bonnet and stops: his boots are an arm's length from our eyes */
        await S.until(() => P.pos.z < 26.7); un(); S.obj('꼼짝 말 것'); WF.k.o.hush = true; WF.k.o.hushR = 5; wfSig(lo, 'fist', '멈춰.', { dur: 3 }); lo.hold = re.hold = true; await wfRoute(WF.k, [[5.4, 29.6], [2.12, 25.0, 0.4, Math.PI / 2 + 0.15]], { sp: 1.7 }); { const y0 = P.yaw, to = wfDir(1.7 - P.pos.x, 24.9 - P.pos.z), d = angDiff(y0, to); if (Math.abs(d) > 0.2 && Math.abs(d) < 1.6) { let k0 = 0; S.tween(0.9, (k) => { P.yaw += d * 0.75 * (k - k0); k0 = k; }); } } /* our eyes go to the boots */ WF.k.yaw0 = Math.PI / 2 + 0.1; WF.k.o.sway = 0.08;
        await S.wait(1.6); { const k = WF.k, b = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.045, 7), mat('wfButt', { color: 0xc9b48a, rough: 1 })), e = glow(0, 0, 0, 0xff7a30, 0.1), gy = G.groundAt(1.6, k.a.pos.z); k.act = null; e.position.set(k.a.pos.x - 0.45, gy + 0.95, k.a.pos.z - 0.1); G.world.add(b); const p = e.position, v = v3(-0.5, 0.2, 0.1); let t = 0, hiss = 0; G.updaters.push((dt) => { t += dt; if (p.y > gy + 0.03 || v.y > 0) { v.y -= 6 * dt; p.addScaledVector(v, dt); b.rotation.z += dt * 13; if (p.y <= gy + 0.03) { p.y = gy + 0.03; v.set(v.x * 0.3, Math.abs(v.y) > 0.8 ? -v.y * 0.25 : 0, v.z * 0.3); if (!hiss++) noiseBurst({ dur: 0.5, f: 5200, type: 'highpass', gain: 0.05, att: 0.03, wet: 0 }); } } else b.rotation.z = Math.PI / 2; b.position.copy(p); e.scale.setScalar(0.1 * clamp(1.3 - t * 0.16, 0, 1) * (0.9 + 0.1 * Math.sin(t * 9))); if (t > 0.6 && t < 7 && Math.random() < dt * 9) particle({ x: p.x, y: p.y + 0.02, z: p.z, vx: rand(-0.02, 0.05), vy: 0.22, vz: rand(-0.03, 0.03), life: 1.5, size: 0.02, size1: 0.12, alpha: 0.2, color: [0.62, 0.64, 0.68] }); return t > 40; }); }
        await S.wait(1.4); subtitle(WF_RU, '2호차, 시동 걸어! 우리도 간다!', 2.4); await S.wait(2.6); WF.k.o.hush = false; WF.k.o.sway = 0.3; wfRoute(WF.k, [[3.2, 26.8], [6.8, 22, 2], [7.6, 14.6]], { sp: 1.6 }); await S.wait(1); lo.hold = re.hold = false; wfSig(lo, 'go', '빨리. 이 차도 간다.', { dur: 1.4 }); un = wfFollow(S, '3호차 밑으로 — 서두르기'); wfDepart(T2, 9.5);
        await a1.catch(() => {}); wfGo(re, [[0, 17, { prone: true }], [-0.2, 10], [0, 4.6]], { wait: 9 }); await wfGo(lo, [[0, 12, { prone: true }], [0, 5], [-0.6, 1.8]], { wait: 7 }); await S.until(() => P.pos.z < 12.2); await S.until(() => P.pos.z < 8 && wfNear(lo, 7));
        await wfSig(lo, 'go', '일어나. 상자 뒤로.', { dur: 1 }); un(); un = wfFollow(S, '상자 뒤로 이동'); wfGo(re, [[-0.6, 1.2, { prone: true }], [-2.4, -3, { prone: false, sp: 3 }], [-4.3, -10.9]], { wait: 14 }); const r2 = wfGo(lo, [[-1.6, 0.2, { prone: true }], [-3.4, -4, { prone: false, sp: 3 }], [-7.9, -7], [-7.9, -10.4]], { wait: 14 }); await S.until(() => P.pos.z < 3.1); wfFlat(false); WF.slow = 0.95; await r2; lo.yaw = 0.2; re.yaw = -0.3; await S.until(() => P.pos.z < -3.6 && P.pos.x < -1); un();
      },
    },
    {
      /* three men round a fire drum; his hand drops and each of us takes one */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], 0.1); P.crouchOn = true; P.crouch = 1; wfLamps(); S.nvg(true); WF.slow = 0.95; },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes; P.noSprint = true; await S.wait(0.5); await wfSig(lo, 'two', '셋. 한 명씩.', { dur: 1.8 }); await wfSig(lo, 'point', '네 몫은 저놈. 담배 피우는.', { at: [WF.A.a.pos.x, 1.2, WF.A.a.pos.z], dur: 2.4 });
        wfGo(re, [[-1, -13.6, { prone: false, sp: 2.6 }], [6.4, -13.8], [6.3, -16.9]], { wait: 99 }); const r = wfGo(lo, [[-10.4, -14, { prone: false, sp: 3.2 }], [-13.5, -21], [-13.45, -25.45], [-5.6, -25.5], [1.5, -25.45]], { wait: 99 });
        const spot = v3(-5.0, G.groundAt(-5, -19.2) + 0.9, -19.2), mk = spot.clone(); S.obj('담배 피우는 병사 등 뒤로 다가가기', spot); S.hint('천천히 · 가까이서 뛰면 들켜요', 4);
        const there = () => Math.hypot(P.pos.x - WF.A.a.pos.x, P.pos.z - WF.A.a.pos.z) < 2.0; await S.until(there); await r; await S.until(() => !re.path); lo.stand = re.stand = true; lo.yaw = -0.9 - Math.PI / 2 + 0.6; re.yaw = 0.5;
        /* ready: his fist is up. The same key taken too early or too late gives us away */
        S.obj('로페즈 중위의 손을 보다가, 떨어지는 순간 F'); WF.pr = { on: false, hit: 0 }; lo.sig = { kind: 'fist', t: 0, dur: 99 }; lo.look = () => P.eyePos; const A = WF.A.a, key = S.every(0.02, () => { if (!WF) return true; const f = K.KeyF; if (f && !WF.fWas && there()) WF.pr.hit = G.time; WF.fWas = f; });
        const wait = rand(2.4, 3.8), t0 = G.time; await S.until(() => WF.pr.hit || G.time - t0 > wait); if (WF.pr.hit && wfReal()) { WF.failLine = '너무 빨랐습니다. 로페즈의 손이 떨어질 때 움직이세요.'; wfNotice(WF.C, 1); await S.wait(99); }
        lo.sig = { kind: 'drop', t: 0, dur: 0.5 }; subtitle(WF_SAY, '지금.', 1.2); S.obj('F — 지금!'); await S.wait(0.12); for (const [g, dz, dx] of [[WF.q1, 0, 0], [WF.q2, 1.3, 1.7]]) wfRoute(g, [[30 + dx, -15 - dz], [12 + dx, -16 - dz], [6.4 + dx, -17.4 - dz, 3.6, 0.7], [-3 + dx, -16.4 - dz, 1.2, Math.PI / 2 + 0.5], [-20 + dx, -14.6 - dz], [-60 + dx, -14 - dz]], { sp: 1.6 }); const B = WF.B, C = WF.C, C0 = WF.A, mB = wfMateTake(re, B, [[8.6, -18.4], [12.4, -23.4]]), mC = wfMateTake(lo, C, [[-1.5, -25.2], [-6.6, -25.45]]);
        const t1 = G.time; await S.until(() => WF.pr.hit || !wfReal() || G.time - t1 > 1.5); S.stop(key); if (!WF.pr.hit && wfReal()) { WF.failLine = '늦었습니다. 셋이 동시에 움직여야 합니다.'; wfNotice(C0, 1); await S.wait(99); }
        S.obj(''); lo.look = null; await wfOwnTake(C0); WF.failLine = null;
        /* and out of the light, before the next two come round */
        const dk = WFM.dark; S.obj('시체를 쓰레기통 뒤 어둠으로 끌기', [dk[0], dk[1]]); S.hint('<kbd>S</kbd> 뒤로 끌기', 5); S.later(3, () => WF && subtitle(WF_LO, '(속삭임) 순찰 온다. 서둘러.', 2));
        await S.until(() => Math.hypot(P.pos.x - dk[0], P.pos.z - dk[1]) < 1.5); await wfOwnDrop(); P.crouchOn = true; S.obj('어둠 속에서 순찰을 보내기'); wfSig(lo, 'wait', '움직이지 마.', { dur: 2 });
        await S.until(() => !WF.q1.a.alive || WF.q1.a.pos.x < 8.5); subtitle(WF_RU, '…어디 갔어, 이 자식들.', 2.6); await S.wait(3); subtitle(WF_RU, '또 안에 들어가 자겠지. 얼어 죽기 싫으면.', 2.8); await S.until(() => (!WF.q1.a.alive || WF.q1.a.pos.x < -18) && (!WF.q2.a.alive || WF.q2.a.pos.x < -16.5)); await Promise.all([mB, mC]);
        await wfSig(lo, 'go', '안으로.', { dur: 1.2 }); WF.dark.push([-15, -30, 6]); lo.stand = re.stand = false; const un = wfFollow(S, '로페즈 중위를 따라 서쪽 문으로'); wfGo(re, [[2, -22, { sp: 2.8 }], [-5, -21.6], [-14.2, -22.4], [-16.2, -31.7]], { wait: 99 }); await wfGo(lo, [[-13.45, -25.45, { sp: 2.6 }], [-13.5, -22.6], [-17.3, -23.6], [-16.6, -29], [-14.4, -34.4]], { wait: 9 }); await S.until(() => P.pos.z < -27 && P.pos.x < -12.5); un();
      },
    },
    {
      /* the hall and the paper (stage 2 rebuilds this) */
      setup(S) { S.player(-15.4, -32.6, -Math.PI / 2); S.nvg(true); },
      async run(S) {
        wfEnd(); P.crouchOn = true; let loud = false; for (const k of ['lopez', 'reyes']) { const a = S.sq[k]; a.ignored = true; a.noShoot = true; a.hold = false; } followMode(S, ['lopez', 'reyes']);
        for (const a of aliveEnemies('g')) a.o.onAlert = () => { if (!loud) { loud = true; S.sayBg(WF_LO, '들켰다! 빨리 끝내!', { dur: 2 }); for (const k of ['lopez', 'reyes']) { S.sq[k].noShoot = false; S.sq[k].ignored = false; } } };
        await S.lead('lopez', [[-10, -33, { crouch: true }], [-4, -36.6, { crouch: true }], [8, -36.8, { crouch: true }], [18.6, -34, { crouch: true, say: [WF_LO, '불 켜진 방. 저기다. 콜, 책상부터 뒤져.'], bg: true }]], { follow: ['reyes'], label: '로페즈 중위를 따라 공장 안으로', call: '콜, 붙어.' });
        const [dx, dz] = WFM.docs, at = v3(dx, G.groundAt(dx, dz) + 1, dz); S.obj('책상 위의 문서 확인', at); await S.use(at, '문서 펼쳐 보기', 2.6); S.obj(''); const nv = G.nvg; G.nvg = false; P.locked = true; P.noFire = true; S.paper.raise(); await S.wait(2.6);
        await S.say(WF_LO, '볼코프... 러시아 대령 아닌가? 어쩌다가 이놈이 전쟁을 일으킨 거야?', { dur: 4 }); await S.say(WF_RE, '중위님, 아래요. …목표가 서울입니다.', { dur: 2.8 }); await S.say(WF_LO, '열흘 안에. 한국군한테 넘겨야 한다. 콜, 챙겨.', { dur: 2.8 });
        S.hint('<kbd>F</kbd> 문서 접어 넣기', 12); const t0 = G.time; K.KeyF = false; await S.until(() => K.KeyF || G.testMode || G.time - t0 > 12); S.paper.lower(); await S.wait(0.9); G.nvg = nv; P.locked = false; P.noFire = false;
      },
    },
    {
      /* out (stage 3 rebuilds this) */
      setup(S) { S.player(24, -35, Math.PI / 2); S.nvg(true); },
      async run(S) {
        for (const k of ['lopez', 'reyes']) { S.sq[k].noShoot = false; S.sq[k].ignored = false; } P.speedMul = 1; P.noSprint = false; await S.wait(0.5);
        const alarm = S.every(1.2, () => { tone({ dur: 0.6, f: 620, f2: 880, type: 'square', gain: 0.05, wet: 0.5 }); });
        for (let i = 0; i < 4; i++) S.later(i * 2, () => { const p = v3([-30, 24, -6, 36][i], 50, [10, -4, 30, 20][i]); let t = 0; G.updaters.push((dt) => { t += dt; p.y -= dt * 1.5; FX.flare(p); flashLight(p, 0xff4030, 40, 90, 0.08); return t > 14; }); });
        S.hint('조명탄 아래에서는 야간투시경을 끄는 게 좋아요', 5); alertEnemies(300); await S.say(WF_LO, '레예스, 아까 그 트럭! 콜은 나랑 서쪽 문으로!', { dur: 2.8 });
        const re = S.sq.reyes; re.follow = null; re.leading = false; re.leadSpeed = 5.5; re.hold = true; re.goal = v3(-2, 0, -22); S.later(6, () => { if (hiddenFromView(re.pos)) re.remove(); else S.later(3, () => re.remove()); });
        S.later(3, () => S.wave({ n: 6, from: [[0, 56], [40, 56]], to: [[-20, 0], [-40, 10]], tag: 'x', interval: 0.8 })); S.later(14, () => S.wave({ n: 5, from: [[60, -80], [-40, -85]], to: [[-50, 10]], tag: 'x', interval: 0.8, heavy: 0.2 }));
        await S.lead('lopez', [[17, -34, { run: true }], [4, -36.6, { run: true }], [-9, -34, { run: true }], [-15, -32.5, { run: true }], [-26, -16, { run: true }], [-44, 8, { run: true }], [-61, 10, { say: [WF_LO, '문이 잠겼다! 레예스, 어디야!'], bg: true }]], { label: '로페즈 중위를 따라 서쪽 문으로', call: '콜! 이쪽이다!', waitDist: 16 });
        S.stop(alarm); await S.radio(WF_RE, '비켜요! 문 뚫습니다!'); const tr = new Vehicle('truck', -110, 10, { team: 'enemy', armed: false, invuln: true, yieldPeople: false, yaw: -Math.PI / 2, path: [[-72, 10], [-66, 10]].map(([x, z]) => v3(x, 0, z)), speed: 14 }); tr.hurt = () => {};
        S.later(0.4, () => { explode(v3(-70, 1, 10), { noPlayer: true, dmg: 0, size: 0.6 }); }); await S.until(() => tr.pi >= 2 || tr.pos.x > -68); await S.wait(0.6); tr.path = null; tr.speed = 0; tr.vel && tr.vel.set && tr.vel.set(0, 0, 0); S.obj('트럭에 탑승', [-66, 10]); await S.reach(tr.pos, 8); await S.fade(1, 0.8); await S.say(WF_LO, '문서는? …좋아. 밟아!', { dur: 2 }); S.nvg(false);
      },
    },
  ],
});

/* ---------------- mountain pass ---------------- */