/* the burial from inside the K808, the crawl out through the hole, and the exit scene */
module.exports = [
  { name: 'v_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3)`, cam: null },
  { name: 'v_floor', when: `G.ringT > 0 && P.ride && P.ride.off[1] < 0.7 && G.time > (window.__f || (window.__f = G.time + 4.5))`, cam: null },
  { name: 'v_hole', when: `G.tunStep === 'crawl' && P.ride && P.ride.off[0] < -0.9 && P.ride.off[0] > -1.3`, cam: null },
  { name: 'v_out', when: `G.tunStep === 'crawl' && !P.ride && G.time > (window.__o || (window.__o = G.time + 0.3))`, cam: null },
  { name: 'v_heli', when: `G.tunStep === 'k2a' && G.time > (window.__h || (window.__h = G.time + 4.8))`, cam: null },
  { name: 'v_wave', when: `G.tunStep === 'wave' && G.time > (window.__w || (window.__w = G.time + 8))`, cam: null },
];
