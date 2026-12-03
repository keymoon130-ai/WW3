module.exports = [
  { name: 'm7s', when: `G.phaseI === 1 && G.time > (window.__s7 || (window.__s7 = G.time + 240)) && (() => { console.log('PROBE m7 obj', $('objText').textContent.length, 'P', P.pos.x.toFixed(0), P.pos.z.toFixed(0), 'ride', !!P.ride); for (const v of G.vehicles) if (!v.air && v.alive) console.log('PROBE v', v.type, v.team, v.pos.x.toFixed(0), v.pos.z.toFixed(0), 'cs', (v.cs || 0).toFixed(1), 'pi', v.pi + '/' + (v.path || []).length, 'stop', v.stopped, 'det', v.detours || 0); return true; })()`, cam: null },
];
