module.exports = [
  { name: 'p_m1', when: `(() => { G._pt = G._pt || 0; if (G.time - G._pt > 3) { G._pt = G.time; console.log('PROBE t=' + G.time.toFixed(0) + ' fade=' + getComputedStyle(document.getElementById('fade')).opacity + ' tr=' + document.getElementById('fade').style.transition + ' shown=' + G.cardShown + ' cardHidden=' + document.getElementById('card').hidden + ' cut=' + !!G.cut + ' brief=' + document.getElementById('brief').className); } return G.time > 40; })()`, cam: null },
];
