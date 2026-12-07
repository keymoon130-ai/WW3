module.exports = [
 { "name": "jkA_truck", "when": "G.phaseI === 0 && JK.mine && JK.mine.position.z < 250", "cam": "[JK.trucks[1].position.x + 5, 2.6, JK.trucks[1].position.z - 9, JK.trucks[1].position.x, 1.4, JK.trucks[1].position.z]", "fov": 55 },
 { "name": "jkB_crowd", "when": "G.phaseI === 1 && JK.tanks && G.time > (window.__a || (window.__a = G.time + 8))", "cam": null },
 { "name": "jkC_tank", "when": "G.phaseI === 1 && JK.tanks && G.time > (window.__b || (window.__b = G.time + 15))", "cam": "[JK.tanks[0].pos.x - 8, 3.5, JK.tanks[0].pos.z + 9, JK.tanks[0].pos.x, 1.5, JK.tanks[0].pos.z]", "fov": 55 },
 { "name": "jkD_gate", "when": "G.phaseI === 2 && G.time > (window.__g || (window.__g = G.time + 9))", "cam": "[0, 3, -30, 0, 1, -50]", "fov": 65 }
];
