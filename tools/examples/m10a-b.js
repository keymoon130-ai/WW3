const near = `G.giTun && G.giTun.bays.filter((b) => Math.abs(b.position.z - P.pos.z) < 9)`;
module.exports = [
  { name: 'b_boom', when: `G.phaseI === 4 && ${near}.some((b) => b.position.y < 4.95 && b.position.y > 1) && !(G.ringT > 0)`, cam: null },
  { name: 'b_daze', when: `G.phaseI === 4 && G.ringT > 3.6 && G.ringT < 4.6`, cam: null },
  { name: 'b_wake', when: `G.phaseI === 4 && G.ringT > 0.2 && G.ringT < 1.4`, cam: null },
];

