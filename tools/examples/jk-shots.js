module.exports = [
 { "name": "jk1_convoy", "when": "G.phaseI === 0 && JK.mine && JK.mine.position.z < 200", "cam": "[JK.mine.position.x - 9, 6, JK.mine.position.z - 22, JK.mine.position.x, 1.5, JK.mine.position.z + 10]", "fov": 55 },
 { "name": "jk2_plaza", "when": "G.phaseI === 1 && JK.tanks && G.time > (window.__a || (window.__a = G.time + 22))", "cam": "[-30, 14, 40, 10, 1, -26]", "fov": 55 },
 { "name": "jk3_swarm", "when": "G.phaseI === 1 && JK.tanks && G.time > (window.__b || (window.__b = G.time + 34))", "cam": "[JK.tanks[0].pos.x - 12, 5, JK.tanks[0].pos.z + 12, JK.tanks[0].pos.x, 1.5, JK.tanks[0].pos.z]", "fov": 55 },
 { "name": "jk4_palace", "when": "G.phaseI === 2", "cam": "[0, 6, 20, 0, 14, -100]", "fov": 60 },
 { "name": "jk5_hall", "when": "G.phaseI === 3 && G.time > (window.__c || (window.__c = G.time + 9))", "cam": "[3, 7.5, -103, 0, 11, -146]", "fov": 65 },
 { "name": "jk6_studio", "when": "G.phaseI === 4 && JK.oh.pp && JK.oh.pp.mode === 'desk' && JK.oh.pp.t > 2", "cam": "[JK.st.x, 1.6, JK.st.z + 2.6, JK.st.x, 1.2, JK.st.z - 4.6]", "fov": 45 }
];
