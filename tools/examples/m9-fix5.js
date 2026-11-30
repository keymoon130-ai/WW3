module.exports = [
  { name: 'f5_beachhill', when: `G.phaseI === 1 && G.time > 0 && P.pos.z < -372`, cam: `[30, 14, -330, 40, 6, -560]`, fov: 62 },
  { name: 'f5_town', when: `G.phaseI === 1 && P.pos.z < -420`, cam: `[-10, 6, -470, 60, 4, -590]`, fov: 62 },
  { name: 'f5_ride', when: `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -900)`, cam: null },
  { name: 'f5_air', when: `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -960)`, cam: `[200, 120, -820, 60, 0, -1150]`, fov: 60 },
];
