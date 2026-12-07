module.exports = [
 { "name": "rvA_gate", "when": "G.phaseI === 0 && G.time > 6", "cam": null },
 { "name": "rvB_wand", "when": "G.phaseI === 0 && RVX.gateG[1].pp && RVX.gateG[1].pp.mode === 'wand' && RVX.gateG[1].pp.t > 1", "cam": "[RVX.lanes[1] - 1.6, 1.7, RVX.gateZ + 1.5, RVX.lanes[1] + 0.6, 1.3, RVX.gateZ - 1.6]", "fov": 60 },
 { "name": "rvC_seatview", "when": "G.phaseI === 2 && RVX.leader && RVX.leader.pp && RVX.leader.pp.mode === 'wave' && RVX.leader.pp.t > 1", "cam": null },
 { "name": "rvD_near", "when": "G.phaseI === 2 && RVX.oh.pp && RVX.oh.pp.watch", "cam": "[RVX.myX + 4, RVX.myY + 1.6, RVX.myZ - 3.5, RVX.myX - 2, RVX.myY + 0.6, RVX.myZ + 2]", "fov": 60 },
 { "name": "rvE_hall", "when": "G.phaseI === 2 && G.time > (window.__h || (window.__h = G.time + 2))", "cam": "[20, 13, -16, -4, 3, -70]", "fov": 65 },
 { "name": "rvF_blast", "when": "G.phaseI === 3 && G.time > (window.__t3 || (window.__t3 = G.time + 0.5))", "cam": null },
 { "name": "rvG_panic", "when": "G.phaseI === 3 && G.time > (window.__t4 || (window.__t4 = G.time + 6))", "cam": "[RVX.myX + 3, RVX.myY + 2.2, RVX.myZ - 4, RVX.myX - 4, RVX.myY, RVX.myZ + 6]", "fov": 65 }
];
