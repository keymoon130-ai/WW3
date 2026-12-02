/* the tunnel after the burial: climbing out of the hatch, the squad down in the gap, the prone view at the mouth */
module.exports = [
  { name: 'u_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3)`, cam: null },
  { name: 'u_climb', when: `G.tunStep === 'crawl' && P.ride && P.ride.off[1] < 1.6 && P.ride.off[0] < -1`, cam: null },
  { name: 'u_wait', when: `G.tunStep === 'crawl' && !P.ride && P.prone < 0.5`, cam: null },
  { name: 'u_exit', when: `G.tunStep === 'exit' && G.time > (window.__e || (window.__e = G.time + 2.6))`, cam: null },
  { name: 'u_k2a', when: `G.tunStep === 'k2a'`, cam: null },
  { name: 'u_crash', when: `G.tunStep === 'crash'`, cam: null },
  { name: 'u_wave', when: `G.tunStep === 'wave' && G.time > (window.__w || (window.__w = G.time + 4.5))`, cam: null },
];
