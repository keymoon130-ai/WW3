/* 인천 airport road: the greenhouse rows east of the road (merged into one mesh per material, 2026-12-19). SEED=7 NOBOT=1 QUALITY=high MI=m9 PH=2 */
module.exports = [{ name: 'yg_gh', when: `G.phaseI === 2 && G.time > (window.__g0 ??= G.time) + 3`, cam: `[ygCx(-1100) + 45, 12, -1060, ygCx(-1100) + 160, 2, -1140]`, fov: 55 }];
