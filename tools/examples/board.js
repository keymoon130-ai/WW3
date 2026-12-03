/* boarding a K808 in 수도 phase 1: the ramp, the walk in, the bench with the others, the hatch */
module.exports = [
  { name: 'b_ramp', when: `G.phaseI === 0 && G.vehicles.some((v) => v.rampOpen) && P.ride && P.ride.off[2] > 3.3`, cam: null },
  { name: 'b_in', when: `P.ride && P.crouchOn && P.ride.off[1] > 0.7 && P.ride.off[1] < 0.75 && Math.abs(P.ride.off[0] + 0.72) < 0.05`, cam: null },
  { name: 'b_hatch', when: `P.ride && P.ride.off[1] > 1.2 && P.ride.off[1] < 1.6`, cam: null },
  { name: 'b_up', when: `P.ride && !P.locked && P.ride.off[1] > 2 && G.time > (window.__u || (window.__u = G.time + 1))`, cam: null },
];
