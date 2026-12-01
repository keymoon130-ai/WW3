module.exports = [
  { name: 'p_m7', when: `G.phaseI === 1 && G.time > 60 && (console.log('PROBE m7 weapons=' + P.weapons.join(',')), true)`, cam: null },
];
