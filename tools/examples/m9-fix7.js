const rideZ = (z) => `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < ${z})`;
module.exports = [
  { name: 'f7_beach', when: `G.phaseI === 1 && G.time > 0 && P.pos.z < -372`, cam: `[30, 14, -330, -60, 40, -700]`, fov: 62 },
  { name: 'f7_airport', when: rideZ(-930), cam: `[-14, 9, P.pos.z + 20, -520, 60, P.pos.z - 150]`, fov: 62 },
  { name: 'f7_ride', when: rideZ(-1000), cam: null },
];
