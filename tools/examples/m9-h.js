module.exports = [
  { name: 'h_il', when: `(() => { G._ilY = G.ygIl && G.ygIl.m.parent ? G.ygIl.p.y : G._ilY; if (G.ygIl && G.ygIl.go && G.time - (G._pt||0) > 1.5) { G._pt = G.time; console.log('PROBE il y=' + G.ygIl.p.y.toFixed(1) + ' x=' + G.ygIl.p.x.toFixed(0) + ' z=' + G.ygIl.p.z.toFixed(0) + ' alive=' + !!G.ygIl.m.parent); } return G.ygIl && G.ygIl.go && !G.ygIl.m.parent; })()`, cam: `[ygCx(-1250) - 20, 30, -1250, -400, 50, -1440]`, fov: 55 },
];
