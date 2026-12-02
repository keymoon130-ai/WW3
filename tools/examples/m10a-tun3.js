module.exports = [
  { name: 't_go', when: `G.phaseI === 0 && G.time > 2 && !window.__j && (window.__j = 1, G.admin = true, dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })), false) || (window.__j && G.phaseI === 4 && G.time > 3)`, cam: null },
  { name: 'never', when: `(G.tunStep === 'crawl' && console.log('PROBE', G.time.toFixed(1), P.pos.x.toFixed(1), P.pos.z.toFixed(1), JSON.stringify(G.objPos), G.interactables.length, !!P.ride, !!G.cut, G.paused), G.tunStep === 'exit')`, cam: null },
];
