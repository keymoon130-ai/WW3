/* admin T in 인천 → straight to the run onto 청라하늘대교; 영종대교 should go up within about 20 s */
module.exports = [
  { name: 'y_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 2 && G.time > 3 && (console.log('PROBE jump', G.time.toFixed(1), P.pos.z.toFixed(0), !!P.ride), true))`, cam: null },
  { name: 'y_boom', when: `G.phaseI === 2 && G.ygPkgRun && G.time > (window.__k || (window.__k = G.time + 4.5)) && (console.log('PROBE collapse at', G.time.toFixed(1)), true)`, cam: null },
];
