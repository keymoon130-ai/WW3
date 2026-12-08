/* 평양 quay landing: the men run off the bow down the ramp, the private walks off behind them */
const side = "(() => { const p = P.pos; return [p.x + 9, p.y + 3.5, p.z - 2, p.x, p.y + 0.5, p.z - 6]; })()";
module.exports = [
  { name: 'py_off1', when: 'G.pyMoor && !window.__l1 && (window.__l1 = G.time) && false || (window.__l1 && G.time > window.__l1 + 1.3)', cam: side, fov: 55 },
  { name: 'py_off2', when: 'window.__l1 && G.time > window.__l1 + 2.2', cam: null },
];
