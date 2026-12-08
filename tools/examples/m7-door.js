/* 남쪽으로 UH: the view out of the open door at the default look (yaw on the door, level), lifting off and in a bank (MI=7 PH=3) */
const look = "(P.yaw = G.m7heli.yaw + Math.PI / 2, P.pitch = 0, true)";
module.exports = [
  { name: 'm7d_lift', when: `G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.y > 25 && ${look}`, cam: null },
  { name: 'm7d_rail', when: `G.phaseI === 3 && G.m7heli && P.ride && Math.abs(G.m7heli.roll) > 0.2 && G.m7heli.pos.z > -3000 && ${look}`, cam: null },
  { name: 'm7d_bank', when: `G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.z > -2300 && ${look}`, cam: null },
];
