/* animated operations map for the briefing screen */
const ADV = () => [{ a: [124.9, 40.25], b: [126.9, 37.8], col: '#ff5a4a', w: 10, label: '중국군', lx: -96 }, { a: [129.9, 42.5], b: [127.85, 37.95], col: '#ff5a4a', w: 10, label: '러시아군', lx: 18 }];
function makeOpsMap() {
  const W = 1024, H = 640; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const S_ = { adv: 0, occ: 0, land: 0, push: 0, un: 0, ring: 0 };
  const P_ = { seoul: [126.98, 37.56], incheon: [126.6, 37.45], goseong: [128.47, 38.38], pyeong: [127.0, 36.99], road7: [128.6, 37.6] };
  const draw = () => {
    const adv = ADV(); adv.forEach((a) => (a.k = S_.adv * (1 - S_.land * 0.6)));
    koreaMap(g, { front: S_.occ > 0 ? 'seoulS' : null, occ: S_.occ, frontLabel: '현 전선 · 서울–경기 경계', occLabel: S_.land > 0 ? '' : '적 점령 지역',
      arrows: [...adv,
        { a: [125.2, 37.1], b: P_.incheon, k: S_.land, col: '#4aa3ff', w: 12 }, { a: [129.6, 38.6], b: P_.goseong, k: S_.land, col: '#4aa3ff', w: 12 },
        { a: P_.incheon, b: P_.seoul, k: S_.push, col: '#4aa3ff', w: 9 }, { a: P_.goseong, b: P_.road7, k: S_.push, col: '#4aa3ff', w: 9 },
        { a: P_.pyeong, b: [127.0, 37.4], k: S_.un, col: '#7fd6ff', w: 9, label: 'UN군 북진', lx: -118, ly: 10 }],
      ring: S_.ring > 0 ? { k: S_.ring } : null, cities: ['seoul', 'incheon', 'goseong', 'pyeong'], view: { lo: 127.6, la: 38.55, z: 1.75 }, occAt: [126.4, 39.6], frontAt: [128.15, 37.22],
      title: '작전명 쌍룡(雙龍)', sub: 'D-DAY 2032. 03. 15  05:00' });
    t.needsUpdate = true;
  };
  draw();
  return { tex: t, S: S_, draw };
}
defMission({
  id: 'm8', act: '2막 · 대후퇴', num: '미션 7', title: '잠룡(潛龍)',
  dateText: '2032년 3월 10일 07:00', dateShort: '2032.03.10', place: '평택 · 캠프 험프리스', placeShort: '캠프 험프리스', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x93abc4, 0xdccfb8, 0xd2c2a6], glow: 0xb07c40, glowDir: [1, 0.12, 0.3], fog: 0xa39a88, fogD: 0.00165, hemi: [0xd8dce4, 0x5a5448, 0.9], sun: [0xffd2a0, 2.3], sunDir: [1, 0.36, 0.3], snow: 0, viewDist: 320, battle: 0, windSnd: 0.25, exposure: 1 },
  loadout: { weapons: ['rifle', 'pistol'], nades: 0, noFire: true },
  bounds: [-330, -300, 372, 184],
  nades: false, atEase: true, /* our own base: nobody takes a knee when he stops */
  build(S) {
    buildBase();
    hbLife(S); chReady(); /* everyone at work: m8-life.js */
    squad(S, [
      { key: 'lee', name: '리선우 병장', x: 4.4, z: -178, yaw: Math.PI / 2 },
      { key: 'yoon', name: '윤하린 중사', x: 6.6, z: -180, yaw: Math.PI / 2 },
      { key: 'han', name: '한지운 하사', x: 2.6, z: -181, yaw: Math.PI / 2 },
    ]);
    // the operations room in the headquarters: rows of seated troops, a big screen
    const map = makeOpsMap(); G.opsMap = map;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.5), new THREE.MeshBasicMaterial({ map: map.tex, toneMapped: false, fog: false })); scr.position.set(BRIEF.x - BRIEF.d / 2 + 0.5, G.groundAt(BRIEF.x, BRIEF.z) + 2.5, BRIEF.z); // in front of the frame, not inside it
    { const sl = new THREE.PointLight(0x9ab8d8, 6, 14, 1.6); sl.position.set(BRIEF.x - BRIEF.d / 2 + 2.5, G.groundAt(BRIEF.x, BRIEF.z) + 2.6, BRIEF.z); G.world.add(sl); } scr.rotation.y = Math.PI / 2; G.world.add(scr);
    addBox(BRIEF.x - BRIEF.d / 2 + 0.3, G.groundAt(BRIEF.x, BRIEF.z), BRIEF.z, 0.3, 5, 8, mat('scrframe', { color: 0x1a1a1a }), { collide: false });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = BRIEF.x - 3 + r * 2.2, z = BRIEF.z - 7 + c * 2.3; if (Math.abs(z - BRIEF.z) < 1.2) continue; const a = ally(x, z, { passive: true, noShoot: true, unarmed: true, style: c % 3 === 0 ? 'usmc' : 'rok' }); a.yaw = Math.PI / 2; a.wantCrouch = true; a.faceYaw = Math.PI / 2; }
  },
  phases: [
    {
      setup(S) { S.player(0, -190, Math.PI); },
      async run(S) {
        S.fade(1, 0);
        await runBrief(S, { kicker: '한 달 뒤 · 2032년 3월', title: '평택', map: { front: 'seoulS', occ: 0, arrows: ADV(), cities: ['pyongyang', 'seoul', 'incheon', 'pyeong', 'busan'], hot: 'seoul', occLabel: '적 점령 지역', frontLabel: '현 전선 · 서울–경기 경계' }, lines: [
          { t: '2월 11일, 서울 함락.' },
          { t: '중·러 연합군은 한강을 넘었지만, 서울과 경기도 경계에서 멈춰 섰다.', grow: [], fade: true, growT: 1.6, map: { view: { lo: 127.3, la: 37.55, z: 3.2 }, frontAt: [127.6, 37.36], occAt: [126.75, 37.95] } },
          { t: '한국군은 그 바로 아래에서 한 달째 전선을 붙잡고 있다.' },
          { t: '반격 거점은 평택, 주한미군 캠프 험프리스. 미 본토 증원군과 UN군, 살아남은 한국군 부대가 그곳에 모였다.', map: { hot: 'pyeong', labels: [{ at: [127.15, 36.93], text: '캠프 험프리스', col: '#7fd6ff' }] } },
          { t: '이제, 반격을 준비한다.' }] });
        /* stage 2 (2026-12-24): in by Chinook over 안성천, all of it from the seat; off the ramp on our own feet */
        hbBird(S, -28, -234, Math.PI); await hbArrive(S);
        S.later(9, () => HBL.bird.go());
        { let k = 0; const pa = () => { if (k >= HBPA.length) return; S.radio('기지 방송', HBPA[k++], { dur: 4 }); S.later(rand(38, 50), pa); }; S.later(24, pa); }
        S.obj('헬기에서 내리기', v3(HBLZ.x, 1.6, HBLZ.z + 11)); await S.until(() => P.pos.z > HBLZ.z + 9); await S.until(() => !S.sq.lee.puppet && !S.sq.yoon.puppet && !S.sq.han.puppet);
        await S.lead('lee', [
          [7, -150, { say: ['서한준', '(아파치, 블랙호크… 셀 수가 없다. 전부 우리 편이다.)'], bg: true }],
          [7, -124], [6, -92, { say: ['한지운 하사', '여긴 전쟁 준비를 공장처럼 하는구만.'], bg: true }], [6, -58],
        ], { follow: ['yoon', 'han'], label: '리선우 병장을 따라가기', call: '서한준! 이짝입네다!' });
        /* the road: the MP holds us for a column, then holds the column for us */
        { const T = HBL.traffic; T.st = 1; S.sayBg('헌병', '정지! 대열 먼저 보낸다!', { dur: 2 }); const t0 = G.time; await S.until(() => { const t = G.time - t0; return P.pos.z > -50 || ((T.passed() || t > 30) && t > 3 && P.pos.z > -72); });
          T.hold = true; await S.until(() => !T.busy() || P.pos.z > -50); T.st = 2; S.sayBg('헌병', '됐다, 건너! 빨리!', { dur: 1.8 }); S.until(() => P.pos.z > -33 && S.sq.han.pos.z > -34 && S.sq.yoon.pos.z > -34).then(() => { T.st = 0; T.hold = false; }); }
        await S.lead('lee', [
          [10, -44], [22, -16], [38, 14, { say: ['서한준', '저기 K2 좀 보십시오… 엔진을 통째로 갈고 있습니다!'], bg: true }], [58, 31, { say: ['윤하린 중사', '저거 오늘 안에 굴러갑니다. 여긴 스물네 시간 안 쉽니다.'], bg: true }],
          [46, 44], [42.5, 60, { say: ['한지운 하사', '브리핑까지 조금 남았다. 한숨 돌려.'], bg: true }],
        ], { follow: ['yoon', 'han'], label: '리선우 병장을 따라가기', call: '서한준! 이짝입네다!' });
        // a breather among the others off duty: the squad, one by one
        S.stopLead && S.stopLead('lee'); for (const [k, x, z] of [['yoon', 45.5, 57], ['han', 46, 63.5]]) moveSq(S, k, x, z);
        let go = false;
        const cY = S.chat('yoon', [['them', '서한준. 무전기 예비 배터리 몇 개 챙겼어?'], ['me', '두 개 챙겼습니다.'], ['them', '네 개 챙겨. 서울 들어가면 보급 없다.'], ['them', '배터리 죽으면 포병도 항공도 못 부른다. 회령에서 무전 끊긴 2소대, 어떻게 됐는지 봤지?'], ['me', '…예. 네 개 챙기겠습니다.']]);
        const cH = S.chat('han', [['them', '어머니 소식은 있냐?'], ['me', '…아직 없습니다. 서울 빠지기 전날 통화한 게 마지막입니다.'], ['them', '서울 다시 들어가면 제일 먼저 찾으러 가자. 분대 전원 데리고.'], ['me', '…감사합니다, 하사님.'], ['them', '감사는 찾고 나서 해라.']]);
        S.chat('lee', [['them', '서한준, 평택은 처음입네까?'], ['me', '예. 훈련소 말고 남쪽 부대는 처음입니다.'], ['them', '내레 통일 전엔 평택이 지도에만 있는 덴 줄 알았습네다.'], ['them', '…우리 어마이도 어디메 이런 데 계시갔습네다. 가야 됩네다, 브리핑 늦갔습네다.']], { label: '리선우와 이야기하기 · 브리핑으로 출발', then: () => { go = true; } });
        S.obj('분대원들과 이야기하기 · 준비되면 리선우 병장에게', S.sq.lee.pos.clone().add(v3(0, 1.6, 0)));
        { const t0 = G.time; await S.until(() => go || G.time - t0 > 75); }
        await S.lead('lee', [
          [42, 84], [14, 106], [-14, 112, { say: ['윤하린 중사', '브리핑은 저 벽돌 건물입니다. 다들 모였습니다.'], bg: true }],
          [-62, 120], [-78, 120],
        ], { follow: ['yoon', 'han'], label: '리선우 병장을 따라 본부 상황실로', call: '서한준! 이짝입네다!' });
        for (const c of [cY, cH]) if (c) c.stop();
        placeSq(S, 'lee', BRIEF.x + 6, BRIEF.z + 6); placeSq(S, 'yoon', BRIEF.x + 6, BRIEF.z - 6); placeSq(S, 'han', BRIEF.x + 7.5, BRIEF.z + 4);
        const my = ally(BRIEF.x - BRIEF.d / 2 + 2.2, BRIEF.z + 4.2, { passive: true, noShoot: true, style: 'usmc', unarmed: true }); my.name = '마이어스 대령'; my.yaw = -Math.PI / 2; my.faceYaw = -Math.PI / 2;
        await S.reach([BRIEF.x + 5, BRIEF.z], 3, '본부 상황실 안으로');
        const M = G.opsMap; const anim = (key, dur) => S.tween(dur, (k) => { M.S[key] = k; M.draw(); });
        const redraw = S.every(0.1, () => M.draw());
        await S.cut(async () => {
          const gy = G.groundAt(BRIEF.x, BRIEF.z);
          await S.cam(v3(BRIEF.x + 7, gy + 1.8, BRIEF.z - 1.5), v3(BRIEF.x - BRIEF.d / 2, gy + 2.4, BRIEF.z + 1), 0);
          await S.say('마이어스 대령', '좋은 아침이다. 길게 말하지 않겠다.');
          anim('adv', 2.4);
          await S.say('마이어스 대령', '1월 1일, 중·러 연합군이 두만강과 압록강을 넘었다. 두 달 만에 서울까지 내려왔다.', { dur: 4.4 });
          anim('occ', 2);
          await S.say('마이어스 대령', '지금 전선은 여기, 서울과 경기도 경계다. 한국군이 한 달째 붙잡고 있다.', { dur: 4.2 });
          await S.say('마이어스 대령', '적은 서울까지 내려오면서 보급선을 길게 늘였다. 그게 놈들의 약점이다.', { dur: 4 });
          await S.cam(v3(BRIEF.x + 3, gy + 2.2, BRIEF.z), v3(BRIEF.x - BRIEF.d / 2, gy + 2.6, BRIEF.z), 1.4);
          anim('land', 2.2);
          await S.say('마이어스 대령', '작전명 쌍룡. 3월 15일 05시, 서해 인천과 동해 고성에 동시 상륙한다.', { dur: 4.2 });
          anim('push', 2.6);
          await S.say('마이어스 대령', '인천 상륙군은 곧장 서울로 진격한다. 고성 상륙군은 7번 국도로 내려오는 적 보급로를 끊는다.', { dur: 4.6 });
          anim('un', 2.2);
          await S.say('마이어스 대령', '같은 시각, 남쪽에선 UN군이 이곳 평택에서 치고 올라간다.', { dur: 4 });
          anim('ring', 1);
          await S.say('마이어스 대령', '세 방향에서 서울을 조인다. 남쪽에 내려온 놈들은 전부 독 안에 든다.', { dur: 4.2 });
          await S.cam(v3(BRIEF.x + 7, gy + 1.7, BRIEF.z - 1.5), v3(BRIEF.x - BRIEF.d / 2, gy + 2.0, BRIEF.z + 4), 1.2);
          await S.say('마이어스 대령', '한국군 3분대는 인천 1파로 간다. 질문 있나?', { dur: 3 });
          await S.wait(1.2);
          await S.say('마이어스 대령', '좋아. 전원 전투 준비한다.', { dur: 2.4 });
          await S.cam(v3(BRIEF.x - BRIEF.d / 2 + 2.6, gy + 2.2, BRIEF.z - 5), v3(BRIEF.x + 6, gy + 1.2, BRIEF.z + 2), 0.9);
          await S.say('전원', '예, 알겠습니다!', { dur: 2.6 });
          await S.fade(1, 2.5);
        });
        S.stop(redraw);
      },
    },
  ],
});

/* ================= 「남쪽으로」: the city falling around the evacuation =================
   squads that move together; formations of jets on separate corridors; Il-76s low over the city dropping sticks of paratroopers who
   gather on the ground and come on as a squad; the MW2-dusk sky (smoke overcast lit orange from below, fire on the horizon, plumes
   a kilometre high); shells and bombs; nobody pops in or out of existence where you can see it */