/* admin T in 수도 → the collapse, the crawl, the prone exit and what happens in front of it */
module.exports = [
  { name: 't_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3)`, cam: null },
  { name: 't_heap', when: `G.tunStep === 'crawl' || G.tunStep === 'exit'`, cam: `[4, 10, -1640, -8, 0, -1700]` },
  { name: 't_hole', when: `G.tunStep === 'exit'`, cam: `[-13.9, 0.45, -1692, -14.3, 0.4, -1702]` },
  { name: 't_exit', when: `G.tunStep === 'exit' && G.time > (window.__e || (window.__e = G.time + 3))`, cam: null },
  { name: 't_k2a', when: `G.tunStep === 'k2a'`, cam: null },
  { name: 't_crash', when: `G.tunStep === 'crash'`, cam: null },
  { name: 't_wave', when: `G.tunStep === 'wave' && G.time > (window.__w || (window.__w = G.time + 3.2))`, cam: null },
  { name: 't_back', when: `G.tunStep === 'wave' && G.time > (window.__b || (window.__b = G.time + 2))`, cam: `[-6, 6, -1760, -12, 1, -1700]` },
];
