defMission({
  id: 'm11', act: '3막 · 반격', num: '미션 13', title: '해빙(解氷)',
  dateText: '2032년 4월 9일 05:40', dateShort: '2032.04.09', place: '두만강 · 국경 다리 터', placeShort: '두만강', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x4e5a68, 0x868d95, 0x969a9c], glow: 0xd8b090, glowDir: [1, 0.1, 0.3], fog: 0x868c90, fogD: 0.009, hemi: [0xc2cad2, 0x5c564c, 1.25], sun: [0xffd9b0, 1.1], sunDir: [0.7, 0.6, 0.3], snow: 0, viewDist: 90, battle: 0.2, windSnd: 0.4 },
  loadout: { weapons: ['rifle', 'pistol'], nades: 4 },
  bounds: [-80, -104, 220, 60],
  build(S) {
    { const red = new THREE.PointLight(0xff3020, 0, 5, 1.5), hatch = new THREE.SpotLight(0xdde6ff, 0, 8, 0.6, 0.8); red.position.y = hatch.position.y = 200; G.world.add(red, hatch, hatch.target); G.turretL = [red, hatch]; }
    buildTumen({ thaw: true, ramps: true, noFence: true, clear: (x, z) => x > -95 && x < 145 && z < 47 }); /* the bank is a battlefield: no pines in the lanes the armour drives */
    // ruined bridge stubs
    // the old bridge's piers stand a little downstream of the pontoon line, clear of it
    addBox(136, -6, -58, 6, 5, 2.4, MT.concrete(), { tile: 2 }); addBox(136, -6, -86, 6, 4, 2.4, MT.concrete(), { tile: 2 });
    addBox(136, -0.8, -36, 10, 0.8, 4, MT.concreteD(), { tile: 2, collide: false });
    pbBuild(); /* the pontoon bridge: m11-pontoon.js */
    hqBuild(); /* m11-hq.js */
    for (const [x, z] of [[100, -6], [145, -6], [168, -34]]) sandbagRing(x, z, 2.6, Math.PI); /* (clear of where the command tank waits and drives out) */
    truckProp(160, 0, 0.3, 0x5c6156); tdDress(); /* m11-charge.js */
    squad(S, [
      { key: 'park', name: '박도현 중위', x: -57.2, z: -0.6 },
      { key: 'lee', name: '리선우 병장', x: -57.3, z: -5.2 },
      { key: 'yoon', name: '윤하린 중사', x: -59.6, z: -2.2 },
      { key: 'han', name: '한지운 하사', x: -57.2, z: -2.9 },
      { key: 'cole', name: '에단 콜 하사', x: -57.3, z: 22, o: { style: 'usmc' } },
      { key: 'reyes', name: '레예스 상병', x: -57.4, z: 24, o: { style: 'usmc' } },
    ]);
  },
  phases: [
    {
      setup(S) { S.player(-59.4, 1.6, -Math.PI / 2); },
      async run(S) { await tdCharge(S); },
    },
    {
      setup(S) { S.player(100, -16, -Math.PI / 2); },
      async run(S) { await hqRaid(S); },
    },
    {
      setup(S) { S.player(130.5, -22, -Math.PI / 2); for (const [k, x, z] of [['park', 135, -24.5], ['han', 134.4, -21.6], ['lee', 137.5, -26.5], ['yoon', 137.8, -20], ['cole', 140.2, -24], ['reyes', 140, -18.4]]) { const a = S.sq[k]; if (!a) continue; a.pos.set(x, floorAt(x, z, 1.2), z); a.m.root.position.copy(a.pos); a.home = a.pos.clone(); a.lastPos.copy(a.pos); a.yaw = -Math.PI / 2; } }, /* restarted here: the section stands round us, as it does coming out of the ruin */
      async run(S) {
        await (S.cpGet() ? pbAgain(S) : pbChase(S)); await pbAshore(S);
      },
    },
    {
      setup(S) { S.player(140, -24, Math.PI); },
      async run(S) {
        followMode(S, ['park', 'lee', 'yoon', 'han']);
        await S.radio('윤하린 중사', '적 공병이 부교를 다시 이었습니다! 트럭과 장갑차, 내려옵니다!');
        for (let i = 0; i < 4; i++) new Vehicle(i % 2 ? 'apc' : 'truck', 150 + rand(-4, 4), -200 - i * 20, { path: [[150, -130], [150, -122]], speed: 5, hp: 400, mg: true });
        S.wave({ n: 10, from: [[140, -150], [160, -150]], to: [[150, -110]], tag: 'n', interval: 0.6 });
        S.obj('부교를 사수하라');
        await S.wait(4);
        S.sayBg('윤하린 중사', '서쪽에서 아군 차량! 공병대 트럭입니다!', { dur: 2.6 });
        const etr = new Vehicle('truck', -63, 6.5, { yaw: -Math.PI / 2, team: 'ally', armed: false, invuln: true, speed: 10, path: [[60, 6.5], [92, 5], [110, 3], [124, 2]], color: 0x4f5539, yieldPeople: false });
        const et0 = G.time; await S.until(() => etr.pi >= 4 || G.time - et0 > 24);
        if (etr.pi < 4) { etr.pos.set(124, G.groundAt(124, 2), 2); etr.m.root.position.copy(etr.pos); etr.pi = 4; }
        await S.wait(0.8);
        const kangA = ally(115.5, 2.2, { hero: true, passive: true, noShoot: true }); kangA.name = '강태현 상사'; injure(kangA, { head: false });
        const pk = new THREE.Mesh(boxGeo(0.4, 0.5, 0.25), mat('charge', { color: 0x4a4636 })); pk.position.set(0, 0.4, 0.2); kangA.m.torso.add(pk);
        const engs = [ally(115.5, 4.6, { passive: true, noShoot: true }), ally(116, -0.4, { passive: true, noShoot: true })];
        for (const e of engs) { const b = new THREE.Mesh(boxGeo(0.45, 0.3, 0.3), mat('ammo', { color: 0x4a5236 })); b.position.set(0, 0.25, -0.35); e.m.torso.add(b); e.goal = v3(140, 0, -30); }
        // Kang walks up to his squad leader, with the rookie standing by
        const jiA = (S.sq.han && S.sq.han.alive) ? S.sq.han : null; if (jiA) { jiA.follow = null; jiA.route = null; jiA.goTo = null; jiA.leading = false; jiA.hold = true; jiA.goal = v3(P.pos.x + 1.6, 0, P.pos.z - 1.2); }
        const meet = () => (jiA ? jiA.pos : P.pos);
        kangA.goal = v3(meet().x - 2, 0, meet().z + 2);
        const kt0 = G.time; await S.until(() => kangA.pos.distanceTo(meet()) < 3.5 || G.time - kt0 > 15);
        kangA.goal = null; kangA.faceYaw = Math.atan2(-(meet().x - kangA.pos.x), -(meet().z - kangA.pos.z)); if (jiA) jiA.faceYaw = Math.atan2(-(kangA.pos.x - jiA.pos.x), -(kangA.pos.z - jiA.pos.z));
        await S.say('강태현 상사', '지운아.');
        await S.say('한지운 하사', '상사님? 여긴 어떻게…');
        await S.say('강태현 상사', '공병대 따라왔다. 부교는 내가 맡는다. 너희는 물러나라.');
        await S.say('한지운 하사', '상사님, 안 됩니다! 저희가…');
        await S.say('강태현 상사', '명령이다, 분대장. …애들 데리고 가.');
        kangA.faceYaw = Math.atan2(-(P.pos.x - kangA.pos.x), -(P.pos.z - kangA.pos.z));
        await S.say('강태현 상사', '서한준. 전역까지 며칠 남았냐.');
        await S.say('서한준', '…오백 일 남았습니다.');
        await S.say('강태현 상사', '그럼 살아서 나가라. 꼭.');
        kangA.goal = v3(150, 0, -38); kangA.speed = 2.6;
        await S.wait(2.5);
        await S.cut(async () => {
          kangA.remove(); for (const e of engs) e.remove();
          for (const a of aliveEnemies()) if (a.pos.z > -100) a.remove();
          const kang = ally(150, -38, { hero: true, passive: true, noShoot: true }); kang.name = '강태현 상사'; injure(kang, { head: false }); kang.goal = v3(150, 0, -74); kang.speed = 3.2;
          const pack = new THREE.Mesh(boxGeo(0.4, 0.5, 0.25), mat('charge', {})); pack.position.set(0, 0.4, 0.2); kang.m.torso.add(pack);
          await S.cam(v3(136, 2, -30), v3(150, -4, -60), 0);
          await S.cam(v3(140, 1, -36), v3(150, -5, -74), 5);
          await S.say('강태현 상사', '새해 첫날 생각나냐. …그날 너 끌어낸 거, 후회 안 한다.', { dur: 4, radio: true });
          await S.wait(1);
          G.timeScale = 0.35;
          for (let i = 0; i < G.pons.length; i++) S.later(i * 0.12, () => { const p = G.pons[i]; explode(p.g.position.clone().add(v3(0, 0.5, 0)), { noPlayer: true, size: 2.2, dmg: 0, vdmg: 900, water: Math.random() < 0.4 }); pbSink(p); });
          kang.remove();
          for (const v of G.vehicles) if (v.alive && v.team === 'enemy') v.die();
          await S.wait(1.6); G.timeScale = 1;
          await S.cam(v3(120, 6, -24), v3(150, -5, -80), 6, (t) => t);
          S.env({ snow: 0.35, snowFall: 0.8 });
          await S.say('한지운 하사', '…상사님?', { dur: 3, radio: true });
          await S.wait(2.5);
          await S.say('서한준', '……', { dur: 2 });
          await S.say('리선우 병장', '…눈이 옴다. 사월인데.', { dur: 3 });
          await S.fade(1, 3);
        });
      },
    },
  ],
});

/* ========== EPILOGUE 「이상 무」 ========== */