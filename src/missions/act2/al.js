/* ======================= 홀로 남아 =======================
   박도현, Hoeryong, one morning: the same morning as 잿빛 도시, from the post they were watching from the roof. Phase 0 the post and the first attack,
   phase 1 the tanks, phase 2 the flare, the way back through the market and the hand, phase 3 the four behind him and the two cars. Between 남쪽으로 and 잠룡. */
const AL_DAY = { ...AL_ENV, sky: [0x6c7480, 0x9c9a98, 0xc8a88c], glow: 0x7a4422, glowDir: [-1, 0.03, -0.3], fog: 0x86848a, fogD: 0.006, hemi: [0xc2cad6, 0x605a52, 1.3], sun: [0xe6d6c2, 0.95], viewDist: 280, battle: 0.3, exposure: 1.2 };
defMission({
  id: 'al', act: '2막 · 대후퇴', num: '미션 5', era: ['과거', '2032년 1월 1일'], title: '홀로 남아', dateText: '2032년 1월 1일 06:40', dateShort: '2032.01.01', place: '회령 · 남문시장 사거리', placeShort: '회령', who: '박도현 중위 · 제12국경수비대 2분대', whoShort: '박도현', noChatter: true, hitMul: 0.7,
  desc: '사거리 진지에서 첫 공격을 막고, 밀려드는 전차 앞에서 혼자 빠져나와요.',
  env: AL_DAY, loadout: { weapons: ['rifle', 'rpg', 'pistol'], nades: 2 }, bounds: [-112, -60, 64, 60],
  build() { newWorld(); fixedDice('alMarket', () => awBuild()); AL.tok = 0; AL.gun = 1; AL.near = true; AR.tk = {}; AR.t = 0; foleyLoad(); AL.clip = alClip(G.world, true); AL.clip.root.visible = false; AL.clip.root.traverse((q) => { q.userData.nomerge = q.userData.noMerge = true; }); },
  warm(W) { W.obj(alMagMesh()); W.obj(arTube()); W.mat(arStar()); for (const c of [AW.carB2, AW.carB, AW.carA]) { const r = c.clone(true); r.visible = true; r.traverse((o) => { if (o.geometry) o.geometry.userData.keep = true; }); W.obj(r); } { const r = AL.clip.root.clone(true), li = []; r.traverse((o) => { if (o.isLight) li.push(o); }); for (const o of li) o.removeFromParent(); r.traverse((o) => { o.visible = true; o.frustumCulled = false; if (o.geometry) o.geometry.userData.keep = true; }); W.obj(r); } for (const n of T9_NOS) W.mat(t9NoMat(n)); },
  phases: [
    { setup(S) { S.player(-61.2, -8.05, Math.PI / 2); alSquad(S); G.keepIn = awPost; }, async run(S) {
      const q = S.sq; alGuns(); { const w = P.ammo.rifle; if (w) w.res = 240; }
      /* it opens on the hand with the magazine in it */
      S.obj('탄창을 나눠 줘라'); S.fade(0, 1.1); await alGive(S, q.bae, { first: true, after: ['배태준 병장', '감사합니다.'] });
      const near = (a) => S.use(v3(a.pos.x + 0.35, 1.15, a.pos.z), '탄창 건네기', 2.3);
      await near(q.yoo); await alGive(S, q.yoo, { ask: '한 개 남았습니다.' });
      /* the last one cannot keep his hand still */
      await near(q.shin); await alGive(S, q.shin, { shake: 1, line: '신영재. 나 봐.', after: ['신영재 일병', '…예.'] }); S.obj(null);
      await S.radio('윤성호 중사', '각 진지, 이상 유무 보고하십시오.', { dur: 1.9 }); await S.radio('3-1', '3-1, 이상 무!', { dur: 1.2 }); await S.radio('2-1', '2-1, 이상 무.', { dur: 1.2 });
      /* they are in the street before he has finished */
      const f = alCome(S, { max: 7 });
      await S.say('박도현 중위', '3-2, 이상 무. …서한준 거기 있나.', { dur: 2.4 }); await S.radio('서한준', '있습니다, 소대장님.', { dur: 1.5 }); await S.say('박도현 중위', '…라면 값은 달아 둔다.', { dur: 1.9 });
      S.sayBg('홍지석 상병', '온다! 정면!', { dur: 1.3 }); S.obj('사거리를 지켜라'); f.set(9); await S.wait(13);
      S.sayBg('조성민 상병', '오른쪽 길에도 있습니다!', { dur: 1.7 }); await S.wait(11);
      /* shells walk in on the houses round the post */
      for (const [x, z] of [[-55, 6], [-81, -25], [-60, 14]]) { alShell(v3(x, floorAt(x, z, 60) + 0.2, z), { size: 2.4 }); await S.wait(1.1); }
      S.sayBg('박도현 중위', '자리 지켜! 쏴!', { dur: 1.4 }); f.set(11); await S.wait(13); f.stop();
      /* those left turn and run for it */
      await S.wait(2.2); for (const e of aliveEnemies('al')) { const c = pyMan(e); e.invuln = false; c.gone = true; c.fire = false; c.done = null; c.pts = []; c.cr = 0; const west = e.pos.z > -12, far = e.pos.x < -108; c.v = rand(4.4, 5.4); S.later(rand(0, 1.3), () => { if (!e.alive) return; c.pts = far ? [[-119, -5], [-136, -9.3]] : west ? [[-98 + rand(-0.8, 0.8), -5.5], [-98 + rand(-0.8, 0.8), -16], [-98 + rand(-1, 1), -72]] : e.pos.x < -90 ? [[-98, -72]] : [[-69.6 + rand(-0.8, 2), Math.min(e.pos.z, -42)], [-69 + rand(-1, 2), -101], [-48, -103]]; c.done = () => e.remove(); }); }
      await S.wait(3); for (const k in AL_MEN) S.sq[k].py.fire = false; S.obj(null); await S.say('박도현 중위', '적 물러난다. 3-2, 이상 무.', { dur: 2.2 });
    } },
    { setup(S) { if (!P.pos.x || P.pos.x > -50 || P.pos.x < -76) S.player(-61.2, -5, Math.PI / 2); alSquad(S); G.keepIn = awPost; }, async run(S) {
      const q = S.sq; alGuns(); S.fade(0, 0.5); for (const e of aliveEnemies()) if (!e.py) e.remove(); for (const k in AL_MEN) Object.assign(q[k].py, { fire: false, cr: 0.35, aim: 0.15 }); const eye = () => P.eyePos;
      /* the only laugh there is. She is on her way already, round the far corner */
      q.shin.py.look = () => q.bae.pos; q.bae.py.look = q.cho.py.look = () => q.shin.pos; q.yoo.py.look = () => q.shin.pos; AL.near = false;
      const A = alTank(-191, 46, 0, [[-191, 10], [-188, 0], [-180, -4.4], [-94, -4.4]], { soft: true, speed: 7.2 });
      await S.banter([['신영재 일병', '저 한 탄창 다 쐈습니다.'], ['배태준 병장', '맞히긴 했냐.'], ['신영재 일병', '…눈 감고 있었습니다.', { gap: 0.4 }], ['조성민 상병', '잘했네. 난 두 탄창 감고 쐈다.', { laugh: true }]]);
      /* and it stops: the ground */
      const hum = S.every(0.12, () => { if (AL.quake === 0) return; G.shake = Math.max(G.shake, 0.045 * (AL.quake ?? 1)); if (Math.random() < 0.7) { const b = pick([[-63.4, -7.9], [-63.4, -1.4], [-62.2, -9.3]]); particle({ x: b[0] + rand(-0.4, 0.4), y: 0.95, z: b[1] + rand(-1.3, 1.3), vx: rand(-0.3, 0.3), vy: rand(0, 0.4), vz: rand(-0.3, 0.3), life: rand(0.6, 1.2), size: 0.05, size1: 0.3, alpha: 0.5, color: [0.62, 0.56, 0.46], grav: 3 }); } }); AL.quake = 1; void hum;
      for (const k in AL_MEN) q[k].py.look = null; q.shin.py.look = () => v3(q.shin.pos.x - 1, 0, q.shin.pos.z); await S.wait(1.5); for (const k in AL_MEN) S.later(rand(0, 0.7), () => { Object.assign(q[k].py, { look: null, face: Math.PI / 2, cr: 0.85, aim: 0.8 }); }); q.shin.py.look = null; await S.wait(1.2);
      /* 1: straight down the street */
      A.o.pass = []; S.say('배태준 병장', '…전차!', { dur: 1.2 }).catch(() => {}); S.obj('판처파우스트로 전차를 잡아라', A.pos); S.hint('<kbd>3</kbd> 판처파우스트', 5); const mk = S.every(0.1, () => { if (!A.alive) return true; G.objPos = v3(A.pos.x, 2.2, A.pos.z); });
      await S.until(() => A.pos.x > -142 || !A.alive); if (A.alive) await alShoot(S, A, v3(-53.2, 3.0, -10.9)); if (A.alive) A.aim = () => v3(-63, 1.4, -5);
      const t0 = G.time; let own = false; await S.until(() => !A.alive || G.time - t0 > 13); if (A.alive) { own = true; /* Bae has the other tube */ const h = q.bae, m = h.eye(v3()); new Proj('rocket', m.clone().add(v3(-0.9, 0.35, 0)), v3().subVectors(v3(A.pos.x, 1.3, A.pos.z), m).setLength(120), { team: 'ally', owner: h }); SFX.shot('rpg', m); flashLight(m, 0xffb060, 20, 14, 0.12); await S.wait(1.1); if (A.alive) A.hurt(999, null, null); } S.stop(mk); G.objPos = null; void own;
      S.obj(null); S.sayBg('신영재 일병', '잡았다!', { dur: 1.1 }); await S.wait(1.1);
      /* 2: and out of her smoke, another, that puts her aside */
      const B = alTank(-191, 34, 0, [[-191, 4], [-187, -4.4], [-60, -4.4]], { pass: [A], speed: 13 }); B.pos.set(Math.min(-150, A.pos.x - 34), 0, -4.4); B.yaw = -Math.PI / 2; B.pi = 2; B.cs = 7; B.speed = 7; B.lastP = B.pos.clone(); alBehind(S, B); const az = A.pos.z, ay = A.yaw + 0.09, fires = G.emitters.filter((e) => e.pos.distanceTo(A.pos) < 5); G.updaters.push(() => { if (G.mode !== 'play' || !G.vehicles.includes(B)) return true; A.pos.z = az; A.yaw = damp(A.yaw, ay, 1.5, 1 / 60); A.m.root.position.z = az; A.m.root.rotation.y = A.yaw; const gap = 7.0, x = B.pos.x + gap; if (x > A.pos.x) { const d = x - A.pos.x; A.pos.x = x; A.m.root.position.x += d; for (const e of fires) e.pos.x += d; A.syncCol(); B.cs = Math.min(B.cs, 3.2); if (Math.random() < 0.3) particle({ x: x - 3, y: 0.4, z: -4.4 + rand(-2, 2), vx: 1, vy: rand(1, 3), vz: rand(-1, 1), life: 0.8, size: 0.1, add: true, color: [1, 0.7, 0.3], grav: 8 }); } if (A.pos.x > -93.5) B.stopped = true; });
      S.obj('버텨라'); await S.wait(1.6); S.sayBg('조성민 상병', '뒤에 또 있습니다!', { dur: 1.5 });
      /* 3: down the cross road, on our right */
      const C = alTank(-42, -103, Math.PI / 2, [[-60, -103], [-66.5, -99], [-68.5, -91], [-68.5, -21.5]], { speed: 8, pass: [A, B] }); alBehind(S, C); C.aim = () => v3(-63, 1.6, -5); await S.wait(3.4); void alShoot(S, B, v3(-54.6, 4.4, 1.6)); await S.wait(2.6); S.sayBg('유상호 일병', '오른쪽! 오른쪽에도!', { dur: 1.5 });
      for (const k in AL_MEN) q[k].py.fire = true;
      /* 4: out of the side lane */
      await S.wait(3); const D = alTank(-98, -74, Math.PI, [[-98, -17]], { speed: 6.5, pass: [A, B, C] }); D.aim = () => v3(-64, 1.6, -5);
      /* the work in front: he is only just out of it */
      await S.until(() => C.pos.z > -52); await S.say('박도현 중위', '홍지석, 빠져!', { dur: 1.1 }); q.hong.py.fire = false; q.hong.invuln = true; pyGo(q.hong, [[-63.7, -4.7, { v: 5 }], [-61.2, -6.4, { v: 4.6 }]], { face: Math.PI / 2, cr: 0.85 }); await S.wait(1.5); await alShoot(S, C, v3(-65.7, 0.5, -4.4), alFrontGo); C.aim = () => v3(-60, 1.6, -5); AL.near = true; await S.wait(1.6);
      S.sayBg('배태준 병장', '소대장님, 탄 없습니다!', { dur: 1.6 }); q.bae.py.fire = false; await S.wait(2);
      /* 5: and one through the wall */
      const E = alTank(-84.2, -58, Math.PI, [[-84.2, -8], [-81, -4.8], [-74.5, -4.6]], { speed: 6.8, pass: [A, B, C, D] }); let br = false; G.updaters.push(() => { if (G.mode !== 'play' || !G.vehicles.includes(E)) return true; if (!br && E.pos.z > -17.2) { br = true; alWallGo(); } if (E.pos.z > -11.6 && !E.aim) E.aim = () => v3(-61, 1.6, -5); }); await S.until(() => br); for (const k in AL_MEN) q[k].py.fire = false; await S.wait(1.0); q.yoo.py.look = () => E.pos; q.shin.py.look = eye; { const t1 = G.time; await S.until(() => E.pos.x > -76 || G.time - t1 > 8); } await S.wait(1);
      /* every gun there is, on us. What he does now is the next step's */
      await S.say('신영재 일병', '…소대장님.', { dur: 1.3 }); AR.tk = { tok: G.token, C, D, E }; S.obj(null); await S.wait(0.2);
    } },
    { setup(S) { if (!P.pos.x || P.pos.x > -50 || P.pos.x < -76) S.player(-61.2, -5, Math.PI / 2); alSquad(S); arTanks(); G.keepIn = awPost; }, async run(S) { await arBack(S); await arHand(S); } },
    { setup(S) { if (Math.hypot(P.pos.x - 0.36, P.pos.z - 0.24) > 2) S.player(0.36, 0.24, 1.3); }, async run(S) { const H = await arChase(S); await arCar1(S, H); await arCar2(S, H); } },
  ],
});
/* the file comes late (it borrows from the others); its place is before 잠룡 */
{ const al = MISSIONS.pop(); MISSIONS.splice(MISSIONS.findIndex((m) => m.id === 'm8'), 0, al); }
