/* 남쪽으로: the run to the 서울역 LZ and the helicopter sat on it (MI=7 PH=2) */
const d = "Math.hypot(P.pos.x - m7LZ().x, P.pos.z - m7LZ().z)";
module.exports = [
  { name: 'm7lz_run', when: `G.phaseI === 2 && ${d} < 330 && ${d} > 300`, cam: null },
  { name: 'm7lz_heli', when: `G.phaseI === 2 && G.m7heli && G.m7heli.landed && ${d} < 140`, cam: "(() => { const r = G.m7heli.root.position; return [r.x - 16, 4, r.z + 14, r.x, 1.5, r.z]; })()", fov: 60 },
  { name: 'm7lz_door', when: `G.phaseI === 2 && G.m7heli && G.m7heli.landed && ${d} < 60`, cam: null },
];
