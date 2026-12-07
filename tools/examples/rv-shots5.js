/* 혁명 round 3: the stampede after the blast (crowd pile-ups, scramblers, cowering), dead/cower poses close up, the parked truck and the street */
module.exports = [
 { name: 'rvH_stampede', when: "G.phaseI === 3 && G.time > (window.__s || (window.__s = G.time + 7))", cam: "[-6, RVX.myY + 4.5, RVX.myZ + 9, 0, RVX.myY - 1, RVX.myZ - 8]", fov: 70 },
 { name: 'rvI_aisle', when: "G.phaseI === 3 && G.time > (window.__t || (window.__t = G.time + 10))", cam: "[2.2, 3.2, -50, 0, 0.6, -62]", fov: 60 },
 { name: 'rvJ_poses', when: "G.phaseI === 3 && G.time > (window.__u || (window.__u = G.time + 9))", cam: "(() => { const C = RVX.crowd; const q = C.p.find((q) => q.fa && (q.mode === 'dead' || q.mode === 'cower' || q.mode === 'trip')) || C.p[0]; console.log('PROBE pose ' + q.mode); return [q.x + 2.2, q.y + 1.6, q.z + 2.2, q.x, q.y + 0.3, q.z]; })()", fov: 55 },
 { name: 'rvK_truck', when: "G.phaseI === 3 && RVX.truck && P.pos.x < -50", cam: "[-60, 3.2, -16, -74, 1.2, -28]", fov: 62 },
];
