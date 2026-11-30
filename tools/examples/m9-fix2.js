// m9 second pass: the scattered landing, the tanks rolling off the hovercraft, the restaurant row, the sea, the broken 영종대교
module.exports = [
  { name: 'f2_landing', when: `G.phaseI === 0 && P.ride && !G.cut && P.pos.z < -200 && P.pos.z > -300`, cam: `[60, 26, P.pos.z + 60, -10, 0, P.pos.z - 80]`, fov: 60 },
  { name: 'f2_offdeck', when: `G.phaseI === 1 && G.time > 0 && G.vehicles.some((v) => v.type === 'tank' && v.team === 'ally' && v.pos.z < -352 && v.pos.z > -362)`, cam: `[92, 9, -322, 60, 1, -365]`, fov: 58 },
  { name: 'f2_shops', when: `G.phaseI === 1 && P.pos.z < -400`, cam: `[-40, 5, -436, -20, 4, -470]`, fov: 62 },
  { name: 'f2_shops2', when: `G.phaseI === 1 && P.pos.z < -420`, cam: `[30, 30, -380, 0, 0, -480]`, fov: 60 },
  { name: 'f2_yeongjong', when: `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -2600)`, cam: `[-60, 34, -2700, -1350, 30, -2800]`, fov: 32 },
];
