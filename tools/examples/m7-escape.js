/* 남쪽으로: out of the burning K808 (MI=7 PH=1), node tools/examples/m7-snap.cjs */
const L = "G.bmps[4].m.ramp.userData.lever";
module.exports = [
  { name: 'm7e_hit', step: 20, when: "G.phaseI === 1 && G.m7hit", cam: null },
  { name: 'm7e_wake', step: 2, when: "HANDS.mode === 'brace' && HANDS.k > 0.3", cam: null },
  { name: 'm7e_door', step: 3, when: "G.phaseI === 1 && HANDS.mode === 'crawl' && HANDS.t > 1.2 && !G.bmps[4].rampOpen", cam: null },
  { name: 'm7e_grip', step: 3, post: "(() => { const L = G.bmps[4].m.ramp.userData.lever, h = L.handle(), n = h.clone().project(camera); const kn = L.pv.localToWorld(v3(0, 0.37, 0)).project(camera); return [n.x, n.y, kn.x, kn.y, HANDS.target && HANDS.target.toArray().map((v) => v.toFixed(2)).join(','), L.pv.rotation.x.toFixed(2), camera.fov, vmCam.fov].join(' '); })()", when: `HANDS.mode === 'grip' && HANDS.k > 0.6 && (() => { const h = ${L}.handle(), n = h.clone().project(camera); console.log('PROBE lever dist', camera.position.distanceTo(h).toFixed(2), 'ndc', n.x.toFixed(2), n.y.toFixed(2), 'yaw', P.yaw.toFixed(2), 'pitch', P.pitch.toFixed(2), 'aim', JSON.stringify([Math.atan2(-(h.x - camera.position.x), -(h.z - camera.position.z)).toFixed(2), Math.atan2(h.y - camera.position.y, Math.hypot(h.x - camera.position.x, h.z - camera.position.z)).toFixed(2)])); return true; })()`, cam: null },
  { name: 'm7e_crack', step: 2, when: "HANDS.mode === 'shove' && G.bmps[4].m.ramp.rotation.x > 0.15", cam: null },
  { name: 'm7e_reach', step: 2, when: "HANDS.mode === 'reach' && HANDS.k > 0.6", cam: null },
];
