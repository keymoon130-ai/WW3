/* 4단계 close look at the instanced level: run with PRE='SOLDIER_LOD.high=[3,5,7];' + bg-test-pre.js so a man 10 m from the camera is
   already drawn as an instance; side view of a running one (legs mid-stride) and of the same man on his own model (__noInst) */
const pick = `(() => { if (G.cut || G.time < 6) return false; const a = G.actors.filter((a) => a._inst && a.alive && Math.hypot(a.mvx || 0, a.mvz || 0) > 2).sort((x, y) => x.pos.distanceTo(P.pos) - y.pos.distanceTo(P.pos))[0]; if (!a) return false; window.__la = a; return true; })()`;
const cam = '(() => { const a = window.__la, y = a.yaw; return [a.pos.x + Math.cos(y) * 9, a.pos.y + 1.4, a.pos.z - Math.sin(y) * 9, a.pos.x, a.pos.y + 0.9, a.pos.z]; })()';
module.exports = [
  { name: 'lodnear_inst1', when: pick, cam, fov: 30 },
  { name: 'lodnear_inst2', when: 'G.time > window.__la_t0 + 0.4 || (window.__la_t0 = window.__la_t0 || G.time, false)', cam, fov: 30 },
];
