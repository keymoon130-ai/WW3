/* cobras and ospreys on every heading: each one's up vector must point up (the east-west and northbound passes used to fly inverted) */
const go = "G.time > 3 && (window.__h || (window.__h = (() => { const out = []; [[-1, 0], [1, 0], [0, 1], [0, -1], [1, 1]].forEach(([dx, dz], i) => { const c = P.pos.clone().add(v3(0, 18, -60)); out.push(airPass(i % 2 ? 'osprey' : 'cobra', [c.x - dx * 300, c.y, c.z - dz * 300], [c.x + dx * 300, c.y, c.z + dz * 300], { speed: 45 })); }); return out; })())) && (console.log('PROBE up', window.__h.map((m) => { m.root.updateMatrixWorld(true); const u = v3(0, 1, 0).transformDirection(m.root.matrixWorld), f = v3(0, 0, -1).transformDirection(m.root.matrixWorld); return u.y.toFixed(2) + '/' + f.x.toFixed(2) + ',' + f.z.toFixed(2); }).join(' ')), true)";
module.exports = [
  { name: 'heli_up', when: go, cam: "(() => { const c = P.pos.clone().add(v3(0, 18, -60)); return [c.x + 20, c.y + 6, c.z + 40, c.x, c.y, c.z]; })()", fov: 60 },
];
