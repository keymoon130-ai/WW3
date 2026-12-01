module.exports = [
  { name: 'p_ep', when: `(() => { G._pt = G._pt || 0; if (G.time - G._pt > 5) { G._pt = G.time; console.log('PROBE t=' + G.time.toFixed(0) + ' pos=' + P.pos.toArray().map((v) => v.toFixed(2)) + ' obj=' + (document.querySelector('#obj')||{}).textContent + ' cut=' + !!G.cut + ' frozen=' + !!P.frozen + ' locked=' + !!P.locked + ' brief=' + (document.getElementById('brief')||{}).className + ' fade=' + getComputedStyle(document.getElementById('fade')).opacity); } return G.time > 70; })()`, cam: null },
];
