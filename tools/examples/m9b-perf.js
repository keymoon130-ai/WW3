/* 고성 frame cost at points along the mission (PRE = tools/examples/perf-pre.js defines window.__perf) */
const P = (tag) => `(window.__perf('${tag}'), true)`;
module.exports = [
  { name: 'gp_beach', when: `G.phaseI === 1 && G.time > (window.__a || (window.__a = G.time + 8)) && ${P('beach')}`, cam: null },
  { name: 'gp_street', when: `G.phaseI === 2 && G.time > (window.__b || (window.__b = G.time + 20)) && ${P('street')}`, cam: null },
  { name: 'gp_alley', when: `G.phaseI === 3 && G.time > (window.__c || (window.__c = G.time + 25)) && ${P('alley')}`, cam: null },
  { name: 'gp_viaduct', when: `G.phaseI === 4 && G.time > (window.__d || (window.__d = G.time + 20)) && ${P('viaduct')}`, cam: null },
];
