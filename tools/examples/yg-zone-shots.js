/* 인천 beach battle zone: the private's view up the dune and both wings, at the same moment of phase 1 (no bot).
   SEED=7 NOBOT=1 QUALITY=high MI=m9 PH=1 SHOTS=tools/examples/yg-zone-shots.js node tools/shots.cjs   (FILE=WW3_old.html for the build before) */
const W = `G.phaseI === 1 && G.time > (window.__y0 ??= G.time) + `;
module.exports = [
  { name: 'yg_front', when: `${W}40`, cam: null },
  { name: 'yg_left', when: `${W}44`, cam: `[P.pos.x, P.pos.y + 1.7, P.pos.z, -190, 3, -395]`, fov: 50 },
  { name: 'yg_right', when: `${W}48`, cam: `[P.pos.x, P.pos.y + 1.7, P.pos.z, 200, 3, -395]`, fov: 50 },
];
module.exports.push(
  { name: 'yg_wingL', when: `${W}54`, cam: `[-140, 4.5, -334, -215, 1, -378]`, fov: 55 },
  { name: 'yg_depth', when: `${W}58`, cam: `[-30, 7, -405, -110, 3, -530]`, fov: 55 },
);
