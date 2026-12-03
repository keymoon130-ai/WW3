/* Incheon landing: the walk out of the ACV down its ramp */
module.exports = [
  { name: 'x_ramp', when: `G.phaseI === 1 && P.ride && P.crouchOn && P.ride.off[2] > 3`, cam: null },
  { name: 'x_out', when: `G.phaseI === 1 && !P.ride && G.time > (window.__o || (window.__o = G.time + 0.4))`, cam: null },
];
