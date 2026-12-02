/* admin T in 수도 → noise tunnel, already riding; the burial should come within seconds */
module.exports = [
  { name: 'j_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3 && (console.log('PROBE jump', G.time.toFixed(1), P.pos.z.toFixed(0), !!P.ride), true))`, cam: null },
  { name: 'j_bury', when: `G.phaseI === 4 && G.ringT > 3.6 && (console.log('PROBE bury at', G.time.toFixed(1)), true)`, cam: null },
];
