/* ========== MISSION 4 「늑대의 이름」: three Marines (에단 콜, 로페즈, 레예스) ==========
   stage 1 of the remake (2026-12-25): the ridge, the snow under the searchlights, under the KamAZ column, three men at once.
   stage 2: the hall, the colonel through the boards, his desk (m4-hall.js). stage 3: the way out (m4-out.js);
   the map is in m4-world.js, the sneaking in m4-sneak.js, being caught in m4-caught.js, the take and the paper in m4-take.js */
const WF_LO = '로페즈 중위', WF_RE = '레예스 상병';
/* where everybody is when a phase (and its checkpoint) begins: used for a retry; played through, they walk there */
function wfSet(S) {
  const ph = G.phaseI, cp = S.cpGet(); wfInit(S);
  const at = ph === 0 ? (cp ? [[-12.6, 104.6], [-15.4, 105.4], [-13.9, 107.4]] : [[-9.3, 148.9], [-13.4, 150.3], [-11.2, 151.2]]) : ph === 1 ? [[-12.9, 49.6], [-15.2, 52.6], [-14, 54.4]] : [[-6.4, -10.9], [-4.6, -11.2], [-5.6, -12 + 0.9]];
  if (ph === 2) at.splice(0, 3, [-7.9, -10.4], [-4.3, -10.9], [-9.6, -8.6]);
  if (ph === 3) at.splice(0, 3, ...(cp >= 2 ? [[22.9, -40.6], [22.6, -44.6], [24.4, -41.4]] : cp ? [[22.9, -42.6], [23.4, -44.8], [24.4, -43.2]] : [[-14.4, -34.4], [-16.4, -31.4], [-15.4, -32.6]]));
  wfMate(S, 'lopez', WF_LO, at[0][0], at[0][1], { prone: ph < 2 }); wfMate(S, 'reyes', WF_RE, at[1][0], at[1][1], { prone: ph < 2, kind: 'heavy' }); S.wfAt = at[2];
  WF.lights.length = 0; wfLight(WFM.towers[0], { x: 2, A: 26, T: 24, p: 0.4, dz: 1, t: 0 }); /* one light only: a short wait, then a long crawl */ if (ph < 1 || cp >= 0) wfConvoy();
  if (ph >= 2) { for (const T of [...WF.trucks]) if (T.i < 2) { T.gone = true; T.v.remove(); T.cols.forEach(removeCollider); WF.trucks.splice(WF.trucks.indexOf(T), 1); } else { T.s = T.stop; T.left = true; } }
  const pal = [[17, 79.4], [6, 79.4]]; WF.pa = wfGuard(ph ? 60 : 15, ph ? 40 : 79.4, { torch: true, pts: ph ? [[60, 40, 8], [60, 20, 8]] : pal, hushR: 11, R: 22 }); WF.pb = wfGuard(ph ? 60 : 16.8, ph ? 42 : 80.5, { pts: ph ? [[61, 42, 8], [61, 22, 8]] : pal.map(([x, z]) => [x + 1.7, z + 1.1]), hushR: 11, R: 22 }); WF.pa.loop = WF.pb.loop = true;
  WF.k = wfGuard(7.2, 33.5, { unarmed: true, act: 'smoke', yaw: -Math.PI / 2, sway: 0.3, R: 17, hush: false }); WF.k.butt = glow(0, 0, 0, 0xff7a30, 0.09); WF.n = wfGuard(8.6, 34.4, { unarmed: true, act: 'talk', yaw: Math.PI / 2 - 0.6, sway: 0.2, R: 15, hush: false }); WF.d = wfGuard(6.6, 9.8, { yaw: Math.PI / 2 + 0.2, sway: 0.35, R: 15, hush: false });
  WF.A = wfGuard(-3.6, -19.2, { unarmed: true, act: 'smoke', yaw: -Math.PI / 2, sway: 0.18, R: 13, hush: false }); WF.A.butt = glow(0, 0, 0, 0xff7a30, 0.09); WF.B = wfGuard(5.35, -18.9, { unarmed: true, act: 'warm', sit: true, yaw: 0.75, sway: 0.1, R: 12, cone: 0.8, hush: false }); WF.C = wfGuard(2.9, -23.0, { yaw: -2.9, sway: 0.2, R: 13, cone: 0.75, hush: false });
  for (const g of [WF.A, WF.B, WF.C]) g.limp = true; WF.tech = wfGuard(-9.4, -33.1, { unarmed: true, torch: true, yaw: Math.PI / 2, R: 12, sp: 1.25, hush: false }); wfGenSound(); WF.dark = [[...WFM.dark, 1.9]];
  if (ph === 3) for (const g of [WF.pa, WF.pb, WF.k, WF.n, WF.d, WF.A, WF.B, WF.C, WF.tech]) { WF.guards.splice(WF.guards.indexOf(g), 1); if (g.butt) g.butt.visible = false; g.a.remove(); } /* a retry inside: the yard has been seen to */
  wfCrew(ph === 3 ? cp : 0); wfStaff();
}
function wfLamps(inside) { if (!inside) for (const L of WF.lights) L.hl = hostLamp(L.lamp, 0xcfdcff, 11, 12, 1.5, 0, 0, 0); const f = WF.drumAt = new THREE.Object3D(); f.position.set(WFM.drum[0], G.groundAt(...WFM.drum) + 1.3, WFM.drum[1]); G.world.add(f); const l = hostLamp(f, 0xff8a3c, 9, 13, 1.6, 0, 0, 0); let e = 0; G.updaters.push((dt) => { if (!f.parent) return true; /* put out: the lamp is somebody else's now */ l.userData.I = 8 + Math.sin(G.time * 11) * 0.9 + Math.sin(G.time * 17.3) * 0.8; if ((e -= dt) < 0) { e = 0.12; if (P.pos.distanceTo(f.position) < 60) particle({ add: true, x: f.position.x + rand(-0.15, 0.15), y: f.position.y - 0.42, z: f.position.z + rand(-0.15, 0.15), vx: rand(-0.1, 0.1), vy: rand(0.7, 1.3), vz: rand(-0.1, 0.1), life: rand(0.4, 0.8), size: 0.32, size1: 0.06, alpha: 0.8, color: [1, 0.5, 0.16] }); } });
  const T = WF.trucks[WF.trucks.length > 1 ? 0 : -1]; if (T) { const t = new THREE.Object3D(); t.position.set(0, 1.2, -6.4); T.v.m.root.add(t); hostLamp(t, 0xffe2a8, 24, 15, 1.5, 0, 0, 0); } }
/* follow the lieutenant: the marker rides on him (never on a sentry) */
function wfFollow(S, text) { S.obj(text); const w = WF.mates.lopez; const h = S.every(0.1, () => { if (!WF) return true; G.objPos = w.a.pos.clone().add(v3(0, w.prone ? 0.9 : 1.7, 0)); }); return () => { S.stop(h); G.objPos = null; }; }
const wfNear = (w, d) => Math.hypot(P.pos.x - w.a.pos.x, P.pos.z - w.a.pos.z) < d;

/* the first thing we see: 회령 burning beyond the hills, with the naked eye and without a word. Then the tubes come down and we turn to the works */
async function wfRedSky(S, lo, re) {
  const Y = -1.02, dx = -Math.sin(Y), dz = -Math.cos(Y), old = { c: skyMat.uniforms.glowCol.value.clone(), d: skyMat.uniforms.glowDir.value.clone(), v: G.env.viewDist, f: scene.fog.density }, gl = [], e = P.eyePos.clone(); P.pitch = 0.06; P.yaw = Y; lo.yaw = Y - 0.1; re.yaw = Y + 0.12; skyMat.uniforms.glowDir.value.set(dx, 0.02, dz).normalize(); let on = true, t = 0;
  for (const [a, y, w, c] of [[0, 26, 300, 0xb02a0c], [-0.26, 24, 150, 0xc84014], [0.28, 26, 170, 0xb83410], [0.07, 24, 70, 0xffa050], [-0.4, 24, 60, 0xe05a20], [-0.13, 24, 44, 0xffb468]]) { const g = glow(e.x + Math.sin(-(Y + a)) * 420, e.y + y, e.z - Math.cos(Y + a) * 420, c, w); g.userData.w = w; gl.push(g); }
  G.updaters.push((dt) => { if (!on || G.mode !== 'play') { for (const g of gl) G.world.remove(g); skyMat.uniforms.glowCol.value.copy(old.c); skyMat.uniforms.glowDir.value.copy(old.d); return true; } t += dt; const f = 0.86 + 0.1 * moNoise(t * 1.3, 3) + 0.06 * moNoise(t * 5, 8); skyMat.uniforms.glowCol.value.setRGB(0.34 * f, 0.062 * f, 0.014 * f); gl.forEach((g, i) => { const k = g.userData.w * (0.88 + 0.16 * moNoise(t * (1 + i * 0.4), i)); g.scale.set(k * 2.1, k * 0.5, 1); }); });
  for (const [s, k] of [[1.1, 0.5], [2.3, 0.7], [3.0, 0.4], [4.4, 0.6]]) S.later(s, () => { const a = Y + rand(-0.3, 0.3); SFX.explosion(e.clone().add(v3(-Math.sin(a) * 120, 8, -Math.cos(a) * 120)), k); }); await S.wait(4.6);
  SFX.click(); await S.fade(1, 0.16); on = false; S.nvg(true); P.pitch = -0.1; P.yaw = -0.34; lo.yaw = 0; re.yaw = -0.1; re.head = -0.25; await S.wait(0.12); S.fade(0, 0.35); await S.tween(1.1, (k) => { P.yaw = lerp(-0.34, -0.12, smooth(k)); }); await S.wait(0.7);
}

defMission({
  id: 'm4', act: '1막 · 국경 붕괴', num: '미션 2', title: '늑대의 이름', stealth: true, allyStyle: 'usmc', foe: 'ru', noChatter: true,
  dateText: '2032년 1월 5일 02:10', dateShort: '2032.01.05', place: '무산 인근 · 적 전방 지휘소 (폐공장)', placeShort: '적 전방 지휘소', who: '에단 콜 하사 · 미 해병대 선발대', whoShort: '에단 콜',
  warm(W) { W.mat(wfWetMat()); },
  env: Object.assign({}, ENV.nightSnow, { snow: 1.5, wind: 6, stars: false, exposure: 1.1, viewDist: 28, fogD: 0.0072, fog: 0x141a23, hemi: [0x6b7c9c, 0x232a36, 0.62], sun: [0x8494b8, 0.34], windSnd: 0.9 }),
  loadout: { weapons: ['usrifleSD', 'pistol'], nades: 2 }, bounds: [-90, -178, 90, 172], nades: false,
  build(S) {
    buildFactory(); ghSelf(); musicLoad('combat-high.mp3'); airSfxLoad(['base-siren']); if (G.phaseI < 4) wfSet(S);
    for (const p of [[[-20, -58], [30, -58]], [[56, -28], [56, -46]]]) enemy(p[0][0], p[0][1], { patrol: p, tag: 'g', view: 20 }).o.old = true;
    if (G.phaseI > 3) { const c = [23, -34]; for (const [key, name, dx, dz, kind] of [['lopez', WF_LO, 0.4, 0.9], ['reyes', WF_RE, -0.5, -0.4, 'heavy']]) { const a = ally(c[0] + dx, c[1] + dz, { hero: true, style: 'usmc', kind }); a.name = name; ghWear(a.m); S.sq[key] = a; } }
    S.paper = wfPaper(); wfChReady(S.paper.map); WFM.hosts = []; WFO.bmps = null;
    /* the division's banner over the hall door: a grey wolf's head on red */
    { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a1414'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d4c8'; g.beginPath(); g.moveTo(70, 70); g.lineTo(100, 120); g.lineTo(156, 120); g.lineTo(186, 70); g.lineTo(175, 150); g.lineTo(128, 210); g.lineTo(81, 150); g.closePath(); g.fill(); g.fillStyle = '#7a1414'; g.fillRect(104, 140, 14, 8); g.fillRect(138, 140, 14, 8); g.fillStyle = '#d8d4c8'; g.font = 'bold 24px serif'; g.fillText('III', 112, 245); });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 })); pl.position.set(-6.2, G.groundAt(-6, -26) + 3.4, -25.84); G.world.add(pl); }
  },
  phases: [
    {
      /* the ridge, the gully, the snow under the searchlights, the hole in the wire */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], 0); WF.flat = true; WF.prone = P.prone = 1; P.noSprint = true; wfLamps(); },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes; if (S.cpGet()) S.nvg(true); let un;
        if (!S.cpGet()) {
          P.locked = true; await wfRedSky(S, lo, re);
          lo.look = () => P.eyePos; await S.say(WF_LO, '무산 폐공장. 러시아군이 전방 지휘소로 쓰고 있다.', { dur: 3 });
          await S.say(WF_LO, '저기 주인이 누군지, 다음엔 어디로 가는지. 오늘 밤 그걸 들고 나온다.', { dur: 3.4 });
          re.look = () => lo.a.pos.clone().add(v3(0, 0.5, 0)); await S.say(WF_RE, '한국군 정찰대가 두 번 실패한 곳을, 셋이서 말입니까?', { dur: 2.8 });
          await S.say(WF_RE, '이 누더기만 믿고 말입니까?', { dur: 1.8 }); await S.say(WF_LO, '길리슈트가 너를 덤불로 만들어 준다. 가만있을 때만. 움직이면 그냥 표적이야.', { dur: 3.6 });
          await S.say(WF_LO, '셋이라서 되는 거야. 여기서부터 말은 없다. 내 손만 봐.', { dur: 3 }); re.look = null; lo.look = null;
          await wfSig(lo, 'point', '탐조등 하나. 지나간 다음에만 움직인다.', { at: [WFM.towers[0][0], 9, WFM.towers[0][1]], dur: 2.4 }); await wfSig(lo, 'point', '저쪽. 철조망에 구멍.', { at: [-14, 1, 58], dur: 2.4 }); await wfSig(lo, 'wait', '기다려…', { dur: 2 });
          await S.until(() => WF.lights.every((L) => !op0(L) || L.c.z < 104)); await wfSig(lo, 'go', '가자.', { dur: 1.1 });
          P.locked = false; wfFlat(false); WF.slow = 0.95; un = wfFollow(S, '로페즈 중위를 따라 비탈 아래로'); S.hint('소리 내지 말고 로페즈 중위 뒤에 붙으세요', 4); S.later(4.5, () => WF && !WF.flat && S.hint('로페즈가 <b>“엎드려”</b> 하면 <kbd>C</kbd> 엎드리기', 7)); /* the key is told before it is needed */
          wfGo(re, [[-13, 147, { prone: false, sp: 2.6 }], [-13.4, 136], [-13.2, 122], [-14.6, 110], [-15.4, 105.4, { prone: true }]]); await wfGo(lo, [[-10.4, 146.5, { prone: false, sp: 2.7 }], [-11, 134], [-11, 121], [-12.2, 109], [-12.6, 104.6, { prone: true }]]);
          lo.yaw = re.yaw = 0; await S.until(() => wfNear(lo, 5) || P.pos.z < 109); wfSig(lo, 'wait', '엎드려.', { dur: 1.6 }); un(); S.obj('엎드리기'); S.hint('<kbd>C</kbd> 엎드리기', 5); /* down on our own key; he pulls us down if we are slow */
          { const t0 = G.time; K.KeyC = false; await S.until(() => K.KeyC || G.testMode || G.time - t0 > 4); if (!K.KeyC && !G.testMode) await wfSig(lo, 'wait', '엎드리라고.', { dur: 1 }); } S.obj(''); S.cp(1);
        }
        WF.slow = 0; wfFlat(true); WF.auto = true; S.hint('탐조등이 지나갈 땐 <b>완전히 멈추세요</b> · 지나가면 다시 기어가요', 7); await S.wait(1.2); un = wfFollow(S, '로페즈 중위를 따라 포복');
        /* he raises a fist whenever one of us should lie still, and says why the first times */
        let told = { light: 0, man: 0 }, last = -9; const watch = S.every(0.15, () => { if (!WF) return true; const h = wfHush(P.pos) || wfHush(lo.a.pos); if (h && G.time - last > 5 && !lo.sig) { last = G.time; wfSig(lo, 'fist', told[h]++ < 2 ? (h === 'light' ? '멈춰. 빛이 온다.' : '멈춰. 숨도 쉬지 마.') : null, { dur: 1.8 }); } });
        if (WF.pa.a.alive && WF.pb.a.alive) await wfSig(lo, 'two', '순찰 둘. 본부랑 교신 중이야. 말이 끊기면 다 튀어나온다. 아직 쏘지 마.', { dur: 3.2 });
        wfGo(re, [[-15.8, 96, { prone: true }], [-16.6, 88], [-15.6, 83.2]]); const w1 = wfGo(lo, [[-12.8, 97, { prone: true }], [-13.6, 90], [-13.0, 83.4]]); await S.until(() => lo.a.pos.z < 92);
        /* the two on their round pass within a couple of metres of our faces */
        const look = wfDir(-3.4, 6.6), rest = [-30, 77.0, 16, Math.PI / 2 + 0.1]; wfRoute(WF.pb, [[1.5, 78.4], [-11.6, 77.6, 6.2, wfDir(-2, 7)], [-24, 77.4], [rest[0], rest[1] + 1.5, 16, rest[3] - 0.2], [-64, 80]], { sp: 1.8 }); wfRoute(WF.pa, [[0, 77], [-10, 76.9, 6.4, look], [-24, 76.2], rest, [-64, 78]], { sp: 1.8 }); await w1; un(); un = () => {}; S.obj('순찰이 지나갈 때까지 꼼짝 말 것');
        S.later(0.8, () => WF && WF.pa.a.alive && WF.pb.a.alive && subtitle(WF_RU, '이 추위에 순찰이라니. 오줌도 얼겠다.', 2.6)); S.later(4.0, () => WF && WF.pa.a.alive && WF.pb.a.alive && subtitle(WF_RU, '대령님 귀에 들어가면 네 이부터 얼 거다.', 2.8));
        S.until(() => !WF.pa.a.alive || WF.pa.a.pos.x < 1).then(() => WF && WF.pa.a.alive && subtitle(WF_RU, '(무전) 본부, 순찰조다. 눈밭 중간. 아직 조용하다. …듣고 있나?', 2.8));
        const pa = WF.pa.a, pb = WF.pb.a, gone = () => !pa.alive && !pb.alive; const past = (a, x) => !a.alive || a.pos.x < x; /* one of them may be down already */ await S.until(() => gone() || (past(pa, -9.4) && past(pb, -9.4))); if (!gone()) { S.later(0.9, () => WF && pa.alive && subtitle(WF_RU, '…야. 저기 뭐 있지 않아?', 2.2)); S.later(3.3, () => WF && pb.alive && subtitle(WF_RU, '덤불이잖아. 눈 맞은 덤불. 사방이 다 저래.', 2.6)); S.later(6.2, () => WF && pa.alive && subtitle(WF_RU, '…그래. 얼어 죽기 전에 한 대 피우자.', 2.4)); }
        /* they stop with their backs to us, out of the searchlights' reach: two rifles, one breath */
        S.until(() => !pa.alive || !pb.alive || (pa.pos.x < -25 && pb.pos.x < -25)).then(() => { if (!WF || !pa.alive || !pb.alive) return; WF.reported = true; subtitle(WF_RU, '(무전) 본부, 순찰조. 남쪽 이상 무. 교신 끝.', 2.4); }); /* from here on nobody is listening */
        await S.until(() => gone() || (past(pa, -29.2) && past(pb, -29.2))); if (!gone()) { const two = pa.alive && pb.alive; await S.wait(0.8); lo.aim = pa.alive ? WF.pa : WF.pb; await wfSig(lo, 'two', two ? '돌아오면 곤란해. 둘 다 재운다.' : '하나 남았다. 돌아오면 곤란해.', { dur: 1.8 }); subtitle(WF_SAY, two ? '난 왼쪽. 네가 쏘면 나도 쏜다.' : '네가 해. 놓치면 내가 쏜다.', 3); S.obj('등을 보인 순찰병을 소음기로 사격 — 로페즈가 함께 쏨', (pb.alive ? pb : pa).pos.clone()); S.hint('<b>우클릭</b> 조준 · 바람 소리가 총성을 덮어 줘요', 5); await wfTogether([WF.pa, WF.pb], lo, 11, { his: WF.pb }); S.obj(''); await S.wait(0.7); await wfSig(lo, 'fist', '깨끗해. 눈이 금방 덮어 준다.', { dur: 1.6 }); }
        await wfSig(lo, 'go', '지금.', { dur: 1 }); un = wfFollow(S, '철조망 구멍까지 포복'); for (const T of WF.trucks) { T.goal = WF.gateS - T.i * 18; T.vmax = 5; }
        wfGo(re, [[-15.4, 76, { prone: true }], [-14.6, 66], [-14, 60.4], [-14, 56.6], [-15.2, 52.6]], { wait: 9 }); await wfGo(lo, [[-12.8, 75, { prone: true }], [-12.6, 66], [-14, 60.6], [-14, 56.4], [-13.6, 53], [-12.9, 49.6]], { wait: 9 }); lo.yaw = -0.8; await S.until(() => P.pos.z < 55.6); un(); S.stop(watch); WF.auto = false;
      },
    },
    {
      /* the column rolls in; along under it, with boots walking beside us and the cover leaving one truck at a time */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], -0.4); WF.flat = true; WF.prone = P.prone = 1; P.noSprint = true; wfLamps(); S.nvg(true); },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes, [T1, T2, T3] = WF.trucks; WF.watched = true; S.obj('파이프 더미 뒤에 숨어 기다리기', [-13.6, 51.4]); wfSig(lo, 'fist', '멈춰. 차 온다. 총은 쓰지 마.', { dur: 2.6 }); for (const T of WF.trucks) { T.s = Math.max(T.s, WF.gateS - T.i * 18); T.goal = T.stop; T.vmax = 8.5; }
        await S.until(() => WF.trucks.every((T) => T.goal === null)); await S.wait(0.8); S.obj(''); subtitle(WF_RU, '십 분 쉰다! 시동 꺼!', 2.2); SFX.shout(T1.v.pos); for (const T of WF.trucks) { T.shudder = 0.5; T.gl[4].visible = false; T.gl[0].visible = T.gl[1].visible = false; }
        await S.wait(1.4); await wfSig(lo, 'two', '운전석마다 한 명씩. 누가 쓰러지면 바로 본다.', { dur: 2.6 }); await wfSig(lo, 'point', '쏘지 말고 트럭 밑으로.', { at: [0, 0.6, 40], dur: 2.2 }); let un = wfFollow(S, '트럭 밑으로 기어 들어가기'); S.hint('<b>쏘면 들켜요</b> · 트럭 밑은 안전해요 · 차 사이 <b>틈</b>은 빨리 지나가세요', 7);
        const a1 = wfGo(lo, [[-9.6, 48.6, { prone: true }], [-3.6, 47.2], [-0.2, 45.6], [0, 42], [0, 32], [0.2, 26], [0, 18.6]], { wait: 7.5 }); S.later(2.4, () => WF && wfGo(re, [[-14.2, 49.4, { prone: true }], [-9.8, 48.4], [-3.8, 47], [-0.2, 45.4], [0, 41], [0, 31], [-0.2, 24]], { wait: 9 }));
        await S.until(() => wfUnder(P.pos) === T1 || P.pos.z < 32); S.later(9, () => { if (WF && !T1.left) go1(); }); const go1 = () => { subtitle(WF_RU, '1호차 먼저 출발! 남문으로!', 2.4); wfDepart(T1, 5); }; await S.until(() => P.pos.z < 35 || T1.left); if (!T1.left) go1(); wfSig(lo, 'go', '앞으로. 여기 곧 없어진다.', { dur: 1.6 });
        /* he comes round the bonnet and stops: his boots are an arm's length from our eyes */
        /* the two by the drum have been waiting for the patrol */
        S.until(() => !WF || P.pos.z < 34).then(() => { const two = () => WF && WF.k.a.alive && WF.n.a.alive; S.later(3.2, () => two() && subtitle(WF_RU, '…어디 갔어, 이 자식들.', 2.6)); S.later(6.6, () => two() && subtitle(WF_RU, '또 안에 들어가 자겠지. 얼어 죽기 싫으면.', 2.8)); });
        await S.until(() => P.pos.z < 26.7); un(); S.obj('꼼짝 말 것'); WF.k.o.hush = true; WF.k.o.hushR = 5; wfSig(lo, 'fist', '멈춰.', { dur: 3 }); let still = true; S.every(0.1, () => { if (!WF || !still) return true; for (const q of [lo, re]) if (q.a.pos.z < 28.5) q.hold = P.pos.z > 19; }); /* whoever is still under the first truck comes on up to us */ await wfRoute(WF.k, [[5.4, 29.6], [2.12, 25.0, 0.4, Math.PI / 2 + 0.15]], { sp: 1.7 }); { const y0 = P.yaw, to = wfDir(1.7 - P.pos.x, 24.9 - P.pos.z), d = angDiff(y0, to); if (Math.abs(d) > 0.2 && Math.abs(d) < 1.6) { let k0 = 0; S.tween(0.9, (k) => { P.yaw += d * 0.75 * (k - k0); k0 = k; }); } } /* our eyes go to the boots */ WF.k.yaw0 = Math.PI / 2 + 0.1; WF.k.o.sway = 0.08;
        await S.wait(1.6); { const k = WF.k, b = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.045, 7), mat('wfButt', { color: 0xc9b48a, rough: 1 })), e = glow(0, 0, 0, 0xff7a30, 0.1), gy = G.groundAt(1.6, k.a.pos.z); k.act = null; e.position.set(k.a.pos.x - 0.45, gy + 0.95, k.a.pos.z - 0.1); G.world.add(b); const p = e.position, v = v3(-0.5, 0.2, 0.1); let t = 0, hiss = 0; G.updaters.push((dt) => { t += dt; if (p.y > gy + 0.03 || v.y > 0) { v.y -= 6 * dt; p.addScaledVector(v, dt); b.rotation.z += dt * 13; if (p.y <= gy + 0.03) { p.y = gy + 0.03; v.set(v.x * 0.3, Math.abs(v.y) > 0.8 ? -v.y * 0.25 : 0, v.z * 0.3); if (!hiss++) noiseBurst({ dur: 0.5, f: 5200, type: 'highpass', gain: 0.05, att: 0.03, wet: 0 }); } } else b.rotation.z = Math.PI / 2; b.position.copy(p); e.scale.setScalar(0.1 * clamp(1.3 - t * 0.16, 0, 1) * (0.9 + 0.1 * Math.sin(t * 9))); if (t > 0.6 && t < 7 && Math.random() < dt * 9) particle({ x: p.x, y: p.y + 0.02, z: p.z, vx: rand(-0.02, 0.05), vy: 0.22, vz: rand(-0.03, 0.03), life: 1.5, size: 0.02, size1: 0.12, alpha: 0.2, color: [0.62, 0.64, 0.68] }); return t > 40; }); }
        await S.wait(1.4); subtitle(WF_RU, '2호차, 시동 걸어! 우리도 간다!', 2.4); await S.wait(2.6); WF.k.o.hush = false; WF.k.o.sway = 0.3; wfRoute(WF.k, [[3.2, 26.8], [6.8, 22, 2], [7.6, 14.6]], { sp: 1.6 }); await S.wait(1); still = false; lo.hold = re.hold = false; wfSig(lo, 'go', '빨리. 이 차도 간다.', { dur: 1.4 }); un = wfFollow(S, '3호차 밑으로 — 서두르기'); wfDepart(T2, 9.5);
        await a1.catch(() => {}); wfGo(re, [[0, 17, { prone: true }], [-0.3, 13.4]], { wait: 9 }); await wfGo(lo, [[0, 12, { prone: true }], [0.1, 4.4]], { wait: 7 }); await S.until(() => P.pos.z < 12.2); await S.until(() => P.pos.z < 8 && (wfNear(lo, 7) || P.pos.z < 3));
        WF.watched = false; /* the last cab looks the other way and its engine is running */ if (WF.d.a.alive || WF.k.a.alive) { const gs = [WF.d, WF.k].filter((g) => g.a.alive); un(); un = () => {}; lo.aim = gs[gs.length - 1]; await wfSig(lo, 'two', '이제 쏴도 된다. 밖에 둘. 운전병은 앞만 보고 있어.', { dur: 2.2 }); S.obj('트럭 밑에서 소음기로 사격 — 로페즈가 나머지를 맡음', WF.d.a.alive ? WF.d.a.pos.clone() : gs[0].a.pos.clone()); await wfTogether(gs, lo, 10, { his: gs[0] }); S.obj(''); await S.wait(0.6); }
        await wfSig(lo, 'go', '일어나. 상자 뒤로.', { dur: 1 }); un(); un = wfFollow(S, '상자 뒤로 이동'); wfGo(re, [[0, 5, { prone: true }], [-0.6, 1.2], [-2.4, -3, { prone: false, sp: 3 }], [-4.3, -10.9]], { wait: 14 }); const r2 = wfGo(lo, [[-0.4, 2, { prone: true }], [-1.6, 0.2], [-3.4, -4, { prone: false, sp: 3 }], [-7.9, -7], [-7.9, -10.4]], { wait: 14 }); await S.until(() => P.pos.z < 3.1); wfFlat(false); WF.slow = 0.95; await r2; lo.yaw = 0.2; re.yaw = -0.3; await S.until(() => P.pos.z < -3.6 && P.pos.x < -1); un();
      },
    },
    {
      /* three men round a fire drum; his hand drops and each of us takes one */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], 0.1); P.crouchOn = true; P.crouch = 1; wfLamps(); S.nvg(true); WF.slow = 0.95; },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes, { A, B, C, tech } = WF, [gx, gz] = WFM.gen; P.noSprint = true; await S.wait(0.5); lo.yaw = 0.1; const hot = () => [A, B, C].some((g) => !g.a.alive || g.body); let set = false; S.every(0.1, () => { if (!WF || set) return true; if (hot()) { set = true; subtitle(WF_SAY, '…성급하긴.', 1.4); wfTogether([A, B, C], lo, 0); return true; } }); /* he fires before the dark: Lopez cannot leave the others standing */
        /* one generator feeds the yard and the searchlight: Reyes goes round to it, we take a man each in the dark he makes */
        const sg = async (...q) => { if (!hot()) await wfSig(...q); }; /* they are down already: no more pointing at them */ await sg(lo, 'two', '셋. 서로 보고 있다. 그냥 쏘면 들킨다.', { dur: 2.3 }); wfGo(re, [[-10.5, -11.2, { prone: false, sp: hot() ? 4.6 : 3.4 }], [-18.2, -12.2], [-18.4, -19.5], [gx + 1.95, gz + 0.12]], { wait: 99 }); await wfSig(lo, 'point', hot() ? '이미 쐈으면 할 수 없지. 레예스, 발전기부터 꺼!' : '레예스가 발전기를 망가뜨린다. 저쪽.', { at: [gx, 1, gz], dur: 2 }); lo.yaw = 0; await sg(lo, 'point', '넌 담배 피우는 놈. 나머지 둘은 내가.', { at: [A.a.pos.x, 1.2, A.a.pos.z], dur: 2.4 });
        if (!hot()) { S.obj('담배 피우는 병사를 조준하고, 불이 꺼지면 사격', A.a.pos.clone()); S.hint('불이 꺼지면 <kbd>N</kbd> 야간투시경이 켜져요', 5); lo.aim = C; } if (!hot()) { const sp = v3(-9.4, 0, -10.8), s0 = G.time; S.obj('로페즈 옆 사격 위치로', sp); await S.until(() => Math.hypot(P.pos.x - sp.x, P.pos.z - sp.z) < 1.6 || hot() || G.time - s0 > 12); if (!hot()) S.obj('담배 피우는 병사를 조준하고, 불이 꺼지면 사격', A.a.pos.clone()); } const t0 = G.time, early = () => (G.pShotT ?? -9) > t0 || hot(); await S.until(() => early() || (!re.path && G.time - t0 > 1.5)); if (!early()) await S.wait(0.4);
        /* he does it whether the three are standing or down already: with no light nobody indoors sees what lies in the yard, and somebody comes out to mend it */
        await S.until(() => !re.path); subtitle(WF_RE, '(속삭임) 배전판 찾았습니다. 지금 뜯습니다.', 1.8); S.obj(hot() ? '레예스가 발전기를 망가뜨릴 때까지 엄호' : '담배 피우는 병사 조준 유지 — 레예스가 불을 끈다', v3(gx + 1.3, G.groundAt(gx, gz) + 1.4, gz)); await wfSabotage(re); set = true; wfPower(false); if (!G.nvg && G.nvgAvail) { G.nvg = true; SFX.click(); } S.obj(''); if (B.a.alive) subtitle(WF_RU, '또 나갔네. 저 고물 발전기.', 2.2); if (A.a.alive && !A.body) S.obj('지금 — 소음기로 사격!', A.a.pos.clone()); await wfTogether([A, B, C], lo, 6, { his: A }); S.obj(''); await S.wait(1);
        /* somebody will come out to see to the generator: out of his way with them */
        await wfSig(lo, 'go', '누가 발전기 보러 나온다. 치워.', { dur: 1.4 }); const mc = (async () => { if (!C.body) return; await wfGo(lo, [[-3.5, -14, { prone: false, sp: 3.4 }], [1.2, -20.5], [1.9, -25.05]], { wait: 99 }); await wfMateTake(lo, C, [[-1.5, -25.2], [-6.4, -25.45]], C.body); lo.yaw = Math.PI / 2 + 0.3; })();
        const dk = WFM.dark, d0 = G.time; let own = false; if (A.body) { const b = A.body, hd = v3(b.root.x + Math.sin(b.f.yaw) * 1.45, G.groundAt(b.root.x, b.root.z) + 0.4, b.root.z + Math.cos(b.f.yaw) * 1.45); S.obj('쓰러진 병사를 쓰레기통 뒤로 끌기', hd); const it = { pos: hd, label: '시체 끌기', r: 2.4, onUse: () => { own = true; } }; G.interactables.push(it); S.later(13, () => WF && !own && G.interactables.includes(it) && wfSig(lo, 'go', '그놈 치워. 보이면 끝이야.', { dur: 1.6 })); await S.until(() => own || G.time - d0 > (G.testMode ? 14 : 45)); { const i = G.interactables.indexOf(it); if (i >= 0) G.interactables.splice(i, 1); }
          if (own) { await wfOwnGrab(b); S.obj('쓰레기통 뒤 어둠으로 끌기', [dk[0], dk[1]]); S.hint('<kbd>S</kbd> 뒤로 끌기', 5); const h0 = G.time; await S.until(() => Math.hypot(P.pos.x - dk[0], P.pos.z - dk[1]) < 1.5 || G.time - h0 > 26); await wfOwnDrop(); } } P.crouchOn = true;
        /* the last one: he bends over the panel with his back to us */
        if (tech.a.alive && !tech.body) { re.look = () => tech.a.eye(v3()); wfRoute(tech, [[-14, -33.1], [-16.6, -30.4], [gx + 2.15, gz + 0.1, 60, Math.PI / 2]]).then(() => {}); S.later(1.2, () => WF && tech.a.alive && subtitle(WF_RU, '이 망할 고철… 이번엔 또 어디야.', 2.6)); S.obj('발전기를 보러 나온 병사 처리'); wfSig(lo, 'point', '마지막 하나. 등 뒤로 가. 조용히.', { at: [gx + 2, 1, gz], dur: 2.4 }); const mk = S.every(0.1, () => { if (!WF || !tech.a.alive || tech.body || WF.busy) return true; G.objPos = tech.a.pos.clone().add(v3(0, 1, 0)); }); S.hint('등 뒤로 다가가면 <kbd>F</kbd> 제압이 떠요 · 소음기로 쏴도 돼요', 6);
          await S.until(() => (tech.wait > 0 && tech.i >= 2) || !tech.a.alive || WF.taken === tech || WF.busy); if (tech.a.alive && !WF.busy && WF.taken !== tech) { tech.act = 'warm'; const w0 = G.time; S.later(1.5, () => WF && tech.a.alive && !WF.busy && subtitle(WF_RU, '연료는 있는데…', 2)); await S.until(() => !tech.a.alive || WF.busy || WF.taken === tech || !WF.guards.includes(tech) || G.time - w0 > 17); if (WF.guards.includes(tech) && tech.a.alive && !WF.busy) wfShoot(re, tech); } await S.until(() => WF.taken === tech || !tech.a.alive); S.stop(mk); G.objPos = null; S.obj(''); }
        await mc; await S.wait(0.5); re.look = null; await wfSig(re, 'fist', null, { dur: 0.9 }); wfPower(true); G.nvg = false; subtitle(WF_RE, '(속삭임) 불 켰습니다. 안에선 고친 줄 알 겁니다.', 2.6); await S.wait(1.2);
        await wfSig(lo, 'go', '안으로.', { dur: 1.2 }); WF.dark.push([-15, -30, 6]); lo.stand = re.stand = false; const un = wfFollow(S, '로페즈 중위를 따라 서쪽 문으로'); wfGo(re, [[-22.2, -21.6, { sp: 2.8 }], [-22.2, -27.5], [-16.4, -31.4]], { wait: 99 }); await wfGo(lo, [[-13.45, -25.45, { sp: 2.6 }], [-13.5, -22.6], [-17.3, -23.6], [-16.6, -29], [-14.4, -34.4]], { wait: 9 }); await S.until(() => P.pos.z < -27 && P.pos.x < -12.5); un();
      },
    },
    {
      /* inside: the man on the catwalk, the lane between the machines, the colonel through the boards, his desk */
      setup(S) { S.player(S.wfAt[0], S.wfAt[1], S.cpGet() ? 0 : -Math.PI / 2); P.crouchOn = true; P.crouch = 1; G.beatFov = 0; wfLamps(true); S.nvg(true); WF.slow = 0.95; },
      async run(S) {
        const lo = WF.mates.lopez, re = WF.mates.reyes, H = WF.hall, cp = S.cpGet(), alive = (g) => g && g.a.alive && !g.body && WF.guards.includes(g); P.noSprint = true; WF.flat = false; WF.auto = false; WF.keen = 1; WF.dark.push([-10.8, -40.4, 3.4], [-12, -34, 2.6]); lo.stand = re.stand = false;
        for (const L of WF.lights) if (L.hl) { G.world.remove(L.lamp); L.hl = null; } G.world.remove(WF.drumAt); await S.until(() => (G.spareLamps || []).length >= 3); wfWeld(); { const o = WF.bulkO = new THREE.Object3D(); o.position.set(WFH.bulk[0], WFH.bulk[1] - 0.3, -50.9); G.world.add(o); WFM.hosts.push(o); WF.bulkL = hostLamp(o, 0xffd29a, 15, 27, 1.25, 0, 0, 0); } { const o = new THREE.Object3D(); o.position.set(26.3, 2.3, -35.4); G.world.add(o); WFM.hosts.push(o); WF.offH = o; WF.offL = hostLamp(o, 0xffd09a, 11, 10, 1.4, 0, 0, 0); }
        if (!cp) {
          let un = wfFollow(S, '로페즈 중위를 따라 공장 안으로'); wfGo(re, [[-13.4, -33, { sp: 2 }], [-11.2, -34.2], [-10.9, -37.2]], { wait: 99 }); await wfGo(lo, [[-12.8, -33.2, { sp: 2 }], [-10.8, -34.6], [-11.2, -40.4]], { wait: 7 }); await S.until(() => wfNear(lo, 4.5) || P.pos.x > -6); un();
          /* one shot, up at the catwalk, and the arc covers the fall */
          if (alive(H.top)) { lo.aim = H.top; await wfSig(lo, 'point', '위. 난간에 하나. 저놈 밑으론 못 지나간다.', { at: [H.top.a.pos.x, 5.8, H.top.a.pos.z], dur: 2.4 }); lo.aim = H.top; subtitle(WF_SAY, '용접 불꽃이 튈 때 쏴. 소리가 묻힌다.', 3); S.obj('용접 불꽃이 튈 때 난간 위 경계병을 소음기로 사격', H.top.a.pos.clone().add(v3(0, 1.2, 0))); S.hint('기계 옆으로 몸을 내밀면 보여요 · <b>우클릭</b> 조준', 6); const t0 = G.time, y0 = H.top.a; let lit = true; const w = S.every(0.02, () => { if (!WF || !y0.alive) return true; lit = WF.weldOn; }); await S.until(() => !alive(H.top) || WF.alarm || (G.time - t0 > 13 && WF.weldOn)); S.stop(w); if (alive(H.top)) { wfShoot(lo, H.top); lit = true; } lo.aim = null; S.obj(''); if (AU.ctx) S.later(0.6, () => SFX.metal(v3(...[WFH.h1[0], 4.6, WFH.h1[1]])));
            await S.wait(0.8); if (!lit) { subtitle(WF_RU, '…방금 뭐 떨어졌나?', 2); if (alive(H.walk)) wfNotice(H.walk, 0.55, H.top.a.pos); await S.wait(2.4); subtitle(WF_RU, '쥐겠지. 패나 봐.', 1.8); await S.wait(1.6); } }
          /* between the machines while the sentry walks the other side of them */
          await wfSig(lo, 'go', '기계 뒤로. 머리 숙여.', { dur: 1.3 }); un = wfFollow(S, '로페즈 중위를 따라 기계 사이로'); const rr = wfGo(re, [[-10.6, -42.6, { sp: 2 }], [-4, -42.8], [-1.2, -41.2]], { wait: 99 }); await wfGo(lo, [[-10.6, -42.4, { sp: 2 }], [-5, -42.2], [2.7, -40.8]], { wait: 7 });
          if (alive(H.walk) && H.walk.a.pos.x > 1) { await wfSig(lo, 'fist', '순찰 온다. 지나가면 간다.', { dur: 1.4 }); const t0 = G.time; await S.until(() => !alive(H.walk) || H.walk.a.pos.x < -0.5 || G.time - t0 > 20); } await wfSig(lo, 'go', '지금. 통신병 등 뒤로.', { dur: 1.1 });
          { const t0 = G.time; S.until(() => !WF || P.pos.x > 5 || G.time - t0 > 14).then(() => WF && wfGo(re, [[3, -43.2, { sp: 2.6 }], [15.5, -43.6], [20.4, -43.4], [22.4, -43.6], [22.6, -44.8]], { wait: 99 })).then(() => { re.yaw = wfDir(-1, 0.6); }); } /* the last man in, behind us: he pulls the door to */ let op = false; S.every(0.1, () => { if (!WF || op) return true; if (lo.a.pos.x > 17.4) { op = true; WFH.sd.swing(S, 1, 0.8); return true; } }); await wfGo(lo, [[5, -43, { sp: 2.4 }], [15.5, -43.2], [20.4, -43.4], [22.7, -43.4], [22.9, -42.6]], { wait: 8 }); lo.yaw = wfDir(-1, -0.3); un(); S.obj('창고 안으로 들어가기', [23.6, -43]); await S.until(() => P.pos.x > 22.3 && P.pos.z < -39.5 && P.pos.z > -46.6); S.obj(''); { const t0 = G.time; await S.until(() => re.a.pos.x > 22.3 || G.time - t0 > 12); } await WFH.sd.swing(S, 0, 0.9); S.cp(1); await S.wait(0.4);
        } else await S.wait(0.6);
        /* the next room */
        if (cp < 2) {
          subtitle(WF_RU, '(판자 너머) 대령님, 들어가도 되겠습니까.', 2); await wfSig(lo, 'point', '옆방에 누가 있다. 저 틈으로 봐.', { at: [WFH.slit[0], 1.05, WFH.slit[1]], dur: 2 }); wfGo(lo, [[23.55, -40.15, { sp: 1.6 }]], { wait: 99 }).then(() => { lo.yaw = Math.PI; }); const at = v3(WFH.slit[0], 1.03, WFH.slit[1] - 0.1); S.obj('판자 틈으로 옆방 엿보기', at); await S.use(at, '틈으로 엿보기', 2.2); S.obj(''); await wfPeek(true); await S.wait(0.7); await wfListen(); await wfPassing(); S.cp(2);
          await S.wait(0.6); await S.say(WF_RE, '(속삭임) 방금… 자기 부하를 쏜 겁니까?', { dur: 2.4 }); await S.say(WF_LO, '(속삭임) 책상에 답이 있겠지. 움직여.', { dur: 2.4 });
        } else { const { V, M, A } = WF.staff; for (const f of [V, A]) { f.off = true; f.m.root.visible = false; } M.off = false; M.look = null; M.q = WF_REST; M.L = [-0.3, -0.12, 0.02]; M.R = [0.32, -0.1, 0]; M.yaw = wfDir(-1, 0.75); for (let i = 0; i < 60; i++) dlPose(M, 0.05); WFH.od.set(1); WF.staff.form.visible = false; }
        /* one man left with the body */
        if (alive(H.off)) wfRoute(H.off, [[23.3, -34.2, 300, wfDir(0.5, -1)]], { sp: 1 }); WFH.sd.swing(S, 1, 0.9); await S.wait(0.7); wfGo(re, [[22.6, -43.4, { sp: 2 }], [20.7, -43.4], [20.5, -36.4]], { wait: 99 }).then(() => { re.yaw = Math.PI / 2; }); S.later(1.6, () => WF && wfGo(lo, [[22.6, -43.2, { sp: 2 }], [20.7, -43.2], [20.6, -38.6]], { wait: 99 }).then(() => { lo.yaw = Math.PI / 2 + 0.5; }));
        if (alive(H.off)) { S.later(3.2, () => WF && alive(H.off) && !WF.busy && subtitle(WF_RU, '…소령님까지. 다음은 누군데.', 2.6)); S.obj('사무실에 남은 병사 처리'); const mk = S.every(0.1, () => { if (!WF || !alive(H.off) || WF.busy) return true; G.objPos = H.off.a.pos.clone().add(v3(0, 1, 0)); }); S.hint('등 뒤로 다가가면 <kbd>F</kbd> 제압이 떠요 · 소음기로 쏴도 돼요', 6); const t0 = G.time; await S.until(() => !alive(H.off) || (!re.path && G.time - t0 > 26)); if (alive(H.off) && !WF.busy) { await wfGo(re, [[20.9, -34.2]], { wait: 99 }); if (alive(H.off) && !WF.busy) wfShoot(re, H.off); } await S.until(() => !WF.busy); S.stop(mk); G.objPos = null; S.obj(''); await S.wait(0.5); }
        wfGo(lo, [[20.8, -34.1, { sp: 2 }], [22.6, -33.4], [25.2, -33.0]], { wait: 99 }).then(() => { lo.yaw = wfDir(1.6, -3.2); lo.stand = true; }); S.later(1.5, () => WF && wfGo(re, [[20.8, -34.1, { sp: 2 }], [22.6, -33.2]], { wait: 99 }).then(() => { re.yaw = Math.PI / 2; }));
        const [dx, dz] = WFM.docs, at = v3(dx, G.groundAt(dx, dz) + 0.95, dz); S.obj('책상 위의 문서 확인', at); await S.use(at, '문서 펼쳐 보기', 2.6); S.obj(''); const nv = G.nvg; G.nvg = false; P.locked = true; P.noFire = true; S.paper.raise(); await S.wait(2.6);
        await S.say(WF_LO, '볼코프... 러시아 대령 아닌가? 어쩌다가 이놈이 전쟁을 일으킨 거야?', { dur: 4 }); await S.say(WF_RE, '방금 그놈입니다. 그리고 여기 아래. …목표가 서울입니다.', { dur: 3.2 }); await S.say(WF_LO, '열흘 안에. 한국군한테 넘겨야 한다. 콜, 챙겨.', { dur: 2.8 });
        S.hint('<kbd>F</kbd> 문서 접어 넣기', 12); const t0 = G.time; K.KeyF = false; await S.until(() => K.KeyF || G.testMode || G.time - t0 > 12); S.paper.lower(); await S.wait(0.9); G.nvg = nv; P.locked = false; P.noFire = false; await S.say(WF_RU, '(통신병 무전기) 마당, 마당 응답해. …순찰이 왜 대답이 없어?', { dur: 2.8 }); await S.say(WF_LO, '시체를 찾았군. 나간다.', { dur: 1.8 });
      },
    },
    {
      /* the alarm, the wall, the slope (m4-out.js) */
      setup(S) { if (!WF || Math.hypot(P.pos.x - 25, P.pos.z + 34.5) > 12) S.player(24, -34.4, Math.PI / 2); S.nvg(true); },
      run: wfBreakout,
    },
    {
      /* the CH-47 on the ridge */
      setup(S) { if (!WFO.bmps) { S.player(-3, -157, 0); [[S.sq.lopez, -7.2, -155.4], [S.sq.reyes, 0.4, -147.6]].forEach(([a, x, z]) => { a.pos.set(x, G.groundAt(x, z), z); a.home = a.pos.clone(); a.lastPos.copy(a.pos); }); } S.nvg(true); G.nvg = false; },
      run: wfPickup,
    },
  ],
});

/* ---------------- mountain pass ---------------- */