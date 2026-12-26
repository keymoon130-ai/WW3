defMission({
  warmMen: [['usmc', {}], ['enemy2', { unarmed: true }], ['rok', { unarmed: true }]], id: 'm11', act: '3막 · 반격', num: '미션 12', title: '해빙(解氷)',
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
    pbBuild(); /* the pontoon bridge: m11-pontoon.js */ dlBuild(); airSfxLoad(['fight-hits']); /* the boat, the inside of his turret: m11-duel.js */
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
        await (S.cpGet() ? pbAgain(S) : pbChase(S));
      },
    },
    {
      setup(S) { S.player(146, -30, 0); },
      async run(S) { await dlRun(S); }, /* m11-duel.js */
    },
  ],
});

/* ========== EPILOGUE 「이상 무」 ========== */