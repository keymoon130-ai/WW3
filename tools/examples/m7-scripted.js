/* 2단계 연출 적: 서울역 철수 길을 따라 내려오는 추격 보병(엎드려 연출 사격) — PH=2 SHOTS=tools/examples/m7-scripted.js walk the private toward the objective (team.cjs style) and shoot when it holds */
const F = "G.actors.find((a) => a.alive && a.tier === 'scripted' && a.scr && a.scr.waitT > 0 && G.time - a.lastFire < 0.1 && G.actors.filter((b) => b.tier === 'scripted' && b.alive && b.pos.distanceTo(a.pos) < 12).length >= 4)";
module.exports = [
  { name: 'scr_close', step: 2, when: F, cam: `(() => { const a = ${F}; const dx = P.pos.x - a.pos.x, dz = P.pos.z - a.pos.z, L = Math.hypot(dx, dz); return [a.pos.x - dx / L * 5 + dz / L * 3, a.pos.y + 2.2, a.pos.z - dz / L * 5 - dx / L * 3, a.pos.x + dx / L * 30, a.pos.y + 1, a.pos.z + dz / L * 30]; })()`, fov: 55 },
  { name: 'scr_side', step: 2, when: F, cam: `(() => { const a = ${F}; const dx = P.pos.x - a.pos.x, dz = P.pos.z - a.pos.z, L = Math.hypot(dx, dz); return [a.pos.x + dx / L * 9 + dz / L * 7, a.pos.y + 1.4, a.pos.z + dz / L * 9 - dx / L * 7, a.pos.x, a.pos.y + 1, a.pos.z]; })()`, fov: 50 },
];
