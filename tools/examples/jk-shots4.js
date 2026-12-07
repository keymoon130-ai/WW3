/* 장악 round 3: the crowd pressing (no passing through), the flood into the palace, the studio interior */
module.exports = [
 { name: 'jkE_press', when: "G.phaseI === 1 && JK.tanks && G.time > (window.__c || (window.__c = G.time + 24))", cam: "[JK.tanks[0].pos.x - 10, 4, JK.tanks[0].pos.z + 12, JK.tanks[0].pos.x, 1, JK.tanks[0].pos.z]", fov: 58 },
 { name: 'jkF_flood', when: "G.phaseI === 3 && JK.flood && G.time > (window.__f || (window.__f = G.time + 14))", cam: "[16, 9, -70, 0, 3, -100]", fov: 66 },
 { name: 'jkG_hall', when: "G.phaseI === 3 && JK.flood && G.time > (window.__h || (window.__h = G.time + 22))", cam: "[18, 11, -104, 0, 5, -125]", fov: 70 },
 { name: 'jkH_studio', when: "G.phaseI === 4 && G.time > (window.__d || (window.__d = G.time + 9))", cam: null },
];
