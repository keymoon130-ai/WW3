/* 「혁명」 test shots: the gate check, the field, the leader waving, the blast, the panic, 오광명's hand */
module.exports = [
  { name: 'rv1_wand', when: `G.phaseI === 0 && RVX.gateG[1].pp && RVX.gateG[1].pp.mode === 'wand' && RVX.gateG[1].pp.t > 1.4`, cam: null },
  { name: 'rv2_field', when: `G.phaseI === 1 && P.pos.z < -6`, cam: `[P.pos.x + 2.5, 3.2, P.pos.z + 7, 0, 5, -70]` },
  { name: 'rv3_wave', when: `G.phaseI === 2 && RVX.leader && RVX.leader.pp && RVX.leader.pp.mode === 'wave' && RVX.leader.pp.t > 1`, cam: `[RVX.myX, 1.7, RVX.myZ, 0, 3.6, -66]`, fov: 45 },
  { name: 'rv4_speech', when: `G.phaseI === 2 && RVX.oh.pp && RVX.oh.pp.watch`, cam: `[RVX.myX + 0.6, 1.2, RVX.myZ + 0.9, RVX.ohX, 0.9, RVX.myZ - 1.5]`, fov: 55 },
  { name: 'rv5_blast', when: `G.phaseI === 3 && G.time > (window.__t3 || (window.__t3 = G.time + 0.35))`, cam: `[-26, 7, -24, 0, 6, -68]` },
  { name: 'rv6_panic', when: `G.phaseI === 3 && G.time > (window.__t4 || (window.__t4 = G.time + 4.5))`, cam: `[36, 18, 6, 0, 1, -36]` },
  { name: 'rv7_hand', when: `G.phaseI === 3 && RVX.oh.pp && RVX.oh.pp.mode === 'reach' && RVX.oh.pp.t > 0.8`, cam: null },
];
