const rideZ = (z) => `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < ${z})`;
module.exports = [
  { name: 'g_il1', when: rideZ(-1100), cam: `[ygCx(-1100) - 20, 25, -1100, -330, 40, -1380]`, fov: 55 },
  { name: 'g_il2', when: rideZ(-1330), cam: `[ygCx(-1330) - 20, 25, -1330, -400, 50, -1440]`, fov: 55 },
  { name: 'g_city', when: rideZ(-1700), cam: null },
  { name: 'g_kz', when: rideZ(-1870), cam: null },
  { name: 'g_shore', when: rideZ(-2230), cam: `[0, 34, -2230, -700, 40, -1980]`, fov: 60 },
  { name: 'g_fleet', when: rideZ(-2520), cam: `[18, 36, -2460, -320, 14, -2720]`, fov: 58 },
  { name: 'g_fleet2', when: rideZ(-2700), cam: null },
];
