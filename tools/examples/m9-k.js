const rideZ = (z) => `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < ${z})`;
module.exports = [
  { name: 'k_land', when: `G.phaseI === 0 && P.ride && !G.cut && P.pos.z < -150 && P.pos.z > -260`, cam: null },
  { name: 'k_beach', when: `G.phaseI === 1 && G.time > 0 && P.pos.z < -380`, cam: null },
  { name: 'k_bridge', when: rideZ(-2450), cam: null },
  { name: 'k_fleet', when: rideZ(-3000), cam: `[-14, 40, -2800, -260, 10, -2985]`, fov: 58 },
  { name: 'k_end', when: `G.phaseI === 3 && G.cut`, cam: `[0, 12, YG.end + 40, 0, 6, YG.end - 300]`, fov: 60 },
];
