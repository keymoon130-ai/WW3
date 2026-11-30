module.exports = [
  { name: 'f3_shops', when: `G.phaseI === 1 && P.pos.z < -400`, cam: `[-40, 5, -436, -20, 4, -470]`, fov: 62 },
  { name: 'f3_curve', when: `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -760)`, cam: `[260, 200, -560, -60, 0, -1100]`, fov: 60 },
];
