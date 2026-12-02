/* admin T in 인천 → straight to the run onto 청라하늘대교; then 영종대교 going up, seen from the hatch */
const look = `[40, 45, -2230, -1350, 80, -2800]`;
module.exports = [
  { name: 'y_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 2 && G.time > 3 && (console.log('PROBE jump', G.time.toFixed(1), P.pos.z.toFixed(0), !!P.ride), true))`, cam: null },
  { name: 'y_cord', when: `G.yjDownT > 0 && G.time > G.yjDownT + 0.3 && (console.log('PROBE collapse at', G.yjDownT.toFixed(1)), true)`, cam: look, fov: 45 },
  { name: 'y_blast', when: `G.yjDownT > 0 && G.time > G.yjDownT + 1.3`, cam: look, fov: 45 },
  { name: 'y_rain', when: `G.yjDownT > 0 && G.time > G.yjDownT + 4.5`, cam: look, fov: 45 },
  { name: 'y_fall', when: `G.yjDownT > 0 && G.time > G.yjDownT + 9`, cam: look, fov: 45 },
];
