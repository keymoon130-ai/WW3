module.exports = [
 {
  "name": "rv3_wave",
  "when": "G.phaseI === 2 && RVX.leader && RVX.leader.pp && RVX.leader.pp.mode === 'wave' && RVX.leader.pp.t > 1",
  "cam": "[RVX.myX, 1.7, RVX.myZ, 0, 3.6, -66]",
  "fov": 45
 },
 {
  "name": "rv4_speech",
  "when": "G.phaseI === 2 && RVX.oh.pp && RVX.oh.pp.watch",
  "cam": "[RVX.myX + 0.6, 1.2, RVX.myZ + 0.9, RVX.ohX, 0.9, RVX.myZ - 1.5]",
  "fov": 55
 },
 {
  "name": "rv5_blast",
  "when": "G.phaseI === 3 && G.time > (window.__t3 || (window.__t3 = G.time + 0.35))",
  "cam": "[-26, 7, -24, 0, 6, -68]"
 },
 {
  "name": "rv6_panic",
  "when": "G.phaseI === 3 && G.time > (window.__t4 || (window.__t4 = G.time + 4.5))",
  "cam": "[36, 18, 6, 0, 1, -36]"
 },
 {
  "name": "rv7_hand",
  "when": "G.phaseI === 3 && RVX.oh.pp && RVX.oh.pp.mode === 'reach' && RVX.oh.pp.t > 0.8",
  "cam": null
 }
];
