// m9 「작전명 쌍룡-인천」 (MI=9 PH=0): the landing, the beach, the airport road, 파라다이스시티, 청라하늘대교, the end
// run with PRE=require('./m10a-real.js').probe to log any vehicle hull overlapping something solid
const rideZ = (z) => `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < ${z})`;
module.exports = [
  { name: 'yg_landing', when: `G.phaseI === 0 && P.ride && !G.cut && P.pos.z < -160 && P.pos.z > -260`, cam: null },
  { name: 'yg_beach', when: `G.phaseI === 1 && G.time > 0 && P.pos.z < -372`, cam: `[30, 14, -330, -10, 2, -440]`, fov: 62 },
  { name: 'yg_curve', when: rideZ(-700), cam: `[260, 260, -520, -20, 0, -1150]`, fov: 60 },
  { name: 'yg_ridecurve', when: rideZ(-780), cam: null },
  { name: 'yg_airport', when: rideZ(-930), cam: `[-14, 9, P.pos.z + 20, -420, 18, P.pos.z - 150]`, fov: 60 },
  { name: 'yg_paradise', when: rideZ(-1150), cam: `[6, 6, -1180, 110, 30, -1260]`, fov: 62 },
  { name: 'yg_bridge', when: rideZ(-2450), cam: `[40, 40, -2380, -10, 60, -2860]`, fov: 62 },
  { name: 'yg_yeongjong', when: rideZ(-2600), cam: `[-10, 34, -2650, -1350, 40, -2800]`, fov: 50 },
  { name: 'yg_end', when: `G.phaseI === 3 && G.cut`, cam: null },
];
