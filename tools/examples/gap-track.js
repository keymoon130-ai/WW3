/* which K808 ends up parked in the median gap, and on what path */
module.exports = [
  { name: 'gap', when: `(() => { for (const v of G.vehicles) if (v.o.k808 && Math.abs(v.pos.x) < 4 && v.pos.z < -795 && v.pos.z > -830 && !window.__gl) { window.__gl = 1; console.log('PROBE gap ph' + G.phaseI + ' t' + G.time.toFixed(0) + ' at ' + v.pos.x.toFixed(1) + ',' + v.pos.z.toFixed(1) + ' yaw ' + v.yaw.toFixed(2) + ' cs ' + (v.cs || 0).toFixed(1) + ' pi ' + v.pi + ' path ' + (v.path || []).map((q) => q.x.toFixed(0) + ',' + q.z.toFixed(0)).join(' ') + ' ride ' + !!(P.ride && P.ride.obj === v.m.root) + ' det ' + (v.detours || 0)); } return G.phaseI >= 3; })()`, cam: null },
];
