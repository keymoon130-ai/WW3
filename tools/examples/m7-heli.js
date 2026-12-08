/* 남쪽으로 helicopter: its shadow on the ground at the 서울역 LZ, and the view from the cabin in a turn (MI=7 PH=3) */
module.exports = [
  { name: 'm7h_shadow', when: "G.phaseI === 3 && G.m7heli && (window.__s || (window.__s = G.time)) && G.time > window.__s + 1.5", cam: "(() => { const r = G.m7heli.root.position; return [r.x + 14, 9, r.z + 16, r.x, 0.5, r.z]; })()", fov: 60 },
  { name: 'm7h_cabin', when: "G.phaseI === 3 && G.m7heli && P.ride && Math.abs(G.m7heli.roll) > 0.25", cam: null },
  { name: 'm7h_air', when: "G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.y > 30 && (window.__a || (window.__a = G.time)) && G.time > window.__a + 6", cam: "(() => { const r = G.m7heli.root.position; return [r.x - 18, r.y + 6, r.z + 22, r.x, r.y - 6, r.z]; })()", fov: 55 },
];
