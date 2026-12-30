/* ======================= 홀로 남아 =======================
   박도현, Hoeryong, one morning. So far only the place itself (al-world.js), to be walked from end to end; what happens in it comes next.
   Kept with the test missions until it is whole, so that nobody meets it half made. */
const AL_DAY = { ...AL_ENV, sky: [0x6c7480, 0x9c9a98, 0xc8a88c], glow: 0x7a4422, glowDir: [-1, 0.03, -0.3], fog: 0x86848a, fogD: 0.006, hemi: [0xc2cad6, 0x605a52, 1.3], sun: [0xe6d6c2, 0.95], viewDist: 280, battle: 0.25, exposure: 1.2 };
defMission({
  id: 'al', act: '2막 · 홀로 남아 (테스트)', num: '제작 중', title: '홀로 남아', dateText: '2032년 1월 1일 06:40', dateShort: '2032.01.01', place: '회령 · 남문시장 사거리', placeShort: '회령', who: '박도현 중위 · 제12국경수비대 2분대', whoShort: '박도현', cardAt: 'manual',
  desc: '맵만 있어요. 사거리 진지에서 시장, 골목, 뒷마당 짐차까지 걸어 볼 수 있어요.',
  env: AL_DAY, loadout: { weapons: ['rifle', 'pistol'], nades: 0 }, bounds: [-112, -60, 64, 60],
  build() { newWorld(); fixedDice('alMarket', () => awBuild()); },
  phases: [{ setup(S) { S.player(AW_WALK[0][0], AW_WALK[0][1], Math.PI / 2); }, async run(S) {
    G.keepIn = awKeep; S.fade(0, 0.6); const L = [['사거리 진지', 2], ['시장', 9], ['큰길 건너 골목', 12], ['뒷골목', 18], ['짐차', AW_WALK.length - 1]];
    for (const [n, i] of L) { const [x, z] = AW_WALK[i]; S.obj(n, v3(x, 1.4, z)); await S.until(() => Math.hypot(P.pos.x - x, P.pos.z - z) < 1.6); }
    S.obj('맵 끝'); await S.until(() => false);
  } }],
});
