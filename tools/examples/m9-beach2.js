/* 인천 C1: big obstacles shared two to one, the other sections in the fight, the counterattack over the dune */
module.exports = [
 { name: 'm9c_cover', when: "G.phaseI === 1 && G.time > (window.__a || (window.__a = G.time + 14))", cam: "(() => { const k = G.actors.find((a) => a.alive && a.name === '박도현 중위'), p = k ? k.pos : P.pos; return [p.x + 7, 3.2, p.z + 9, p.x, 0.8, p.z - 2]; })()", fov: 60 },
 { name: 'm9c_beach', when: "G.phaseI === 1 && G.time > (window.__b || (window.__b = G.time + 20))", cam: "[P.pos.x - 14, 7, P.pos.z + 16, P.pos.x + 6, 1, P.pos.z - 30]", fov: 65 },
];
