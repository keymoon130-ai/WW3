/* ========== MISSION 11 「평양」 ==========
   Over the Taedong by night, the trapped column on the avenue, through the walls of a block of flats, the square, the station.
   The map: m10b-world.js, m10b-square.js. The phases: m10b-river.js, m10b-apt.js, m10b-air.js (what flies), m10b-station.js. */
defMission({
  id: 'm10b', act: '3막 · 반격', num: '미션 11', title: '평양',
  dateText: '2032년 4월 3일 04:10', dateShort: '2032.04.03', place: '평양 · 대동강 → 평양역', placeShort: '평양', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x0a1018, 0x18222e, 0x2c3038], glow: 0x5a2414, glowDir: [0, 0.02, -1], fog: 0x1c232c, fogD: 0.0072, hemi: [0x9aa8c8, 0x2a2c34, 0.6], sun: [0xa8b8e0, 0.35], sunDir: [-0.3, 1, -0.5], stars: true, night: true, exposure: 1.35, snow: 0, viewDist: 80, battle: 0.35, flashes: 0.3, flashDir: [0, -1], windSnd: 0.25 },
  loadout: { weapons: ['rifle', 'pistol'], nades: 4 },
  bounds: [-90, PY.station - 20, 100, 90],
  hitMul: 0.85,
  warm(W) {
    W.mat(pyBeamMat()); W.mat(basicMat('pyLens', 0xf2f6ff)); W.mat(mat('pyLine', { color: 0xc8c2b0, rough: 1 })); W.mat(MATS.burntSkin || mat('burntSkin', { color: 0x1d1b19, rough: 1 })); W.mat(MT.burnt()); G.pyFlagM = MATS.pyFlagM || (MATS.pyFlagM = new THREE.MeshStandardMaterial({ map: flagTex('kr'), side: THREE.DoubleSide, roughness: 0.9 })); W.mat(G.pyFlagM); W.obj(cpRadioSet()); W.mat(MATS.pyShaft, mat('pyDead', { color: 0x15191a, rough: 0.25 })); W.obj(weaponLying());
    if (G.pyR) W.mat(G.pyR.ceil.material, G.pyR.sm); for (const m of [G.pyAir.me, G.pyAir.uh[0], G.pyAir.ch[0]]) { const r = m.root.clone(true); r.visible = true; r.traverse((o) => { if (o.geometry) o.geometry.userData.keep = true; }); W.obj(r); }
  },
  warmMen: [['rok', { unarmed: true }], ['usmc', {}]],
  build() { pyBuild(); pyBridge(); pyRiverBuild(); pyAirBuild(); },
  phases: [
    { setup(S) { S.player(PYR.x, 30, 0); }, async run(S) { await pyRiver(S); } },
    { setup(S) { S.env({ ...PY_GREY, fogD: 0.0085 }); S.player(-1.5, -182.4, 0); }, async run(S) { await pyBank(S); await pyCross(S); } },
    { setup(S) { S.env(PY_GREY); S.player(-1.2, -229, 0); }, async run(S) { await pyAvenue(S); } },
    { setup(S) { S.env(PY_GREY); S.player(22.4, PA.z0 - 3.4, -0.6); }, async run(S) { await pyBlock2(S); } },
    { setup(S) { S.env(PY_DAWN); S.player(24, paZ(6) - 4.4, 0.16); }, async run(S) { await pySquare(S); } },
    { setup(S) { S.env(PY_DAWN); S.player(14, PYS.f + 5, 0); }, async run(S) { await pyStation(S); } },
  ],
});
