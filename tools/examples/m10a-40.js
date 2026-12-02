module.exports = [
  { name: 'f40_before', when: `G.phaseI === 0 && P.ride && G.time > 4 && G.time < 8`, cam: null },
  { name: 'f40_after', when: `G.phaseI === 0 && P.ride && P.pos.z < -110 && P.pos.z > -150`, cam: null },
];
