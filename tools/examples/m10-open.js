module.exports = [
  { name: 'm10_open_start', when: 'G.time > 3 && G.m11H', cam: null },
  { name: 'm10_open_river', when: "G.m11H && G.m11H.pos.x > 95 && G.colFront < -60 && (window.__rv = (window.__rv || G.time)) && G.time - window.__rv > 3", cam: null },
  { name: 'm10_open_river2', when: "G.m11H && G.m11H.pos.x > 95 && G.colFront < -420", cam: null },
];
