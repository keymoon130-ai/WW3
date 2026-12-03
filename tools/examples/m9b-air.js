/* 고성 상륙 항공: 해치 위 시점, 해변에서 본 하늘 */
module.exports = [
  { name: 'ga_hatch', when: `G.phaseI === 0 && P.ride && P.ride.off[1] > 1.3 && G.time > (window.__h || (window.__h = G.time + 6))`, cam: null },
  { name: 'ga_hatch2', when: `G.phaseI === 0 && P.ride && P.ride.off[1] > 1.3 && G.time > (window.__h2 || (window.__h2 = G.time + 9.5))`, cam: null },
  { name: 'ga_beach', when: `G.phaseI === 1 && G.time > (window.__b || (window.__b = G.time + 14))`, cam: '[P.pos.x - 6, P.pos.y + 3, P.pos.z + 14, P.pos.x + 10, P.pos.y + 30, P.pos.z - 80]' },
];
