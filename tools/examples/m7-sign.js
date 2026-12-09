/* 남쪽으로: the 서울역 sign on the outlet cladding, from the LZ (MI=7 PH=2) */
module.exports = [
  { name: 'm7s_sign', step: 3, when: `G.phaseI === 2 && G.time > 3`, cam: `(() => { const p = ssW(-92.35, 23.2, 85), lz = m7LZ(); return [lz.x, 3, lz.z, p.x, p.y, p.z]; })()`, fov: 40 },
  { name: 'm7s_sign2', step: 3, when: `G.phaseI === 2 && G.time > 3`, cam: `(() => { const p = ssW(-92.35, 23.2, 85), q = ssW(-30, 4, 76); return [q.x, q.y, q.z, p.x, p.y, p.z]; })()`, fov: 50 }];
