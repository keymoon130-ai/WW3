/* 인천 at 'ultra': draw calls, triangles and GPU frame time at points along the mission (PRE defines window.__perf) */
const P = (tag) => `(window.__perf('${tag}'), true)`;
module.exports = [
  { name: 'pf_beach', when: `G.phaseI === 1 && G.time > (window.__a || (window.__a = G.time + 8)) && ${P('beach')}`, cam: null },
  { name: 'pf_road', when: `G.phaseI === 2 && P.ride && G.time > (window.__b || (window.__b = G.time + 20)) && ${P('road')}`, cam: null },
  { name: 'pf_town', when: `G.phaseI === 2 && P.ride && P.pos.z < YG.barr + 100 && ${P('town')}`, cam: null },
  { name: 'pf_bridge', when: `G.phaseI === 2 && G.ygPkgRun && G.time > (window.__c || (window.__c = G.time + 6)) && ${P('bridge')}`, cam: null },
  { name: 'pf_under', when: `G.ygUnder && ${P('under')}`, cam: null },
];
