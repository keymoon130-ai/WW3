module.exports = [
  { name: 'u_ladder', when: `HANDS.mode === 'ladder' && P.ride && P.ride.off[1] < 24`, cam: null },
  { name: 'u_maze', when: `G.ygUnder && !P.ride && HANDS.mode !== 'defuse' && (P.yaw = Math.PI / 2 + 0.25, P.pitch = 0, true)`, cam: null },
  { name: 'u_defuse', when: `HANDS.mode === 'defuse' && HANDS.k > 0.7 && (P.yaw = Math.atan2(-(G.ygBomb.pos.x - P.pos.x), -(G.ygBomb.pos.z - P.pos.z)), P.pitch = -0.2, true)`, cam: null },
];
