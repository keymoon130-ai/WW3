/* 남쪽으로: is the city behind the avenue filled? from the hatch on 세종대로 (PH=1) and at the 서울역 LZ (PH=2) */
module.exports = [
  { name: 'm7f_hatch', step: 3, when: "G.phaseI === 1 && P.ride && G.time > 25 && ((P.yawLim = null), (P.yaw += 0), true)", cam: null },
  { name: 'm7f_hatch2', step: 1, when: "G.phaseI === 1 && P.ride && ((P.yaw += 1.4), (P.pitch = 0), true)", cam: null },
];
