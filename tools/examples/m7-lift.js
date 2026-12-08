/* 남쪽으로: the lift-off from 서울역 and the first turns, at whatever look the player has (no forced view) (MI=7 PH=3) */
const yawP = "(() => { const H = G.m7heli; return 'hy=' + H.yaw.toFixed(2) + ' rel=' + angDiff(H.yaw, P.yaw).toFixed(2) + ' y=' + H.pos.y.toFixed(1) + ' roll=' + H.roll.toFixed(2); })()";
module.exports = [
  { name: 'm7l_1', step: 6, when: "G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.y > 8", post: yawP, cam: null },
  { name: 'm7l_2', step: 6, when: "G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.y > 30", post: yawP, cam: null },
  { name: 'm7l_3', step: 6, when: "G.phaseI === 3 && G.m7heli && P.ride && Math.abs(G.m7heli.roll) > 0.3", post: yawP, cam: null },
  { name: 'm7l_4', step: 6, when: "G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.z > -2600", post: yawP, cam: null },
];
