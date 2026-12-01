const rideZ = (z) => `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < ${z})`;
module.exports = [
  { name: 'f6_beach', when: `G.phaseI === 1 && G.time > 0 && P.pos.z < -372`, cam: `[30, 14, -330, -60, 40, -700]`, fov: 62 },
  { name: 'f6_airport', when: rideZ(-930), cam: `[-14, 9, P.pos.z + 20, -520, 60, P.pos.z - 150]`, fov: 62 },
  { name: 'f6_air', when: rideZ(-960), cam: `[300, 260, -600, -500, 40, -1150]`, fov: 62 },
  { name: 'f6_city', when: rideZ(-1700), cam: null },
  { name: 'f6_city2', when: rideZ(-1820), cam: `[ygCx(-1780) + 8, 7, -1780, ygCx(-1880) - 10, 6, -1880]`, fov: 62 },
  { name: 'f6_cheongna', when: `G.phaseI === 3 && G.cut`, cam: `[0, 9, YG.end + 30, 0, 6, YG.end - 140]`, fov: 62 },
];
