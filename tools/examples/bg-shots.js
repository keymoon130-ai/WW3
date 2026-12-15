/* 3단계 배경 병사 근접 촬영: MI=m10a PH=1 PRE="$(cat tools/examples/bg-test-pre.js)" SHOTS=tools/examples/bg-shots.js node tools/shots.cjs */
const M = (g, k) => g === 'run' ? `BG.troops.find((q) => q.alive && q.sp > 3.6 && q.p.distanceTo(P.pos) < 140)` : g === 'kneel' ? `BG.troops.find((q) => q.alive && q.waitT > 0.6 && q.cr > 0.9 && q.p.distanceTo(P.pos) < 140)` : `(() => { const t = window.__bgG[${g}].men.filter((q) => q.alive)[${k}]; return t; })()`;
const cam = (g, k, side, back, h) => `(() => { const t = ${M(g, k)}; const fx = -Math.sin(t.yaw), fz = -Math.cos(t.yaw); return [t.p.x + fx * ${back} - fz * ${side}, t.p.y + ${h}, t.p.z + fz * ${back} + fx * ${side}, t.p.x - fx * 2, t.p.y + 0.9, t.p.z - fz * 2]; })()`;
module.exports = [
  { name: 'bg_face', when: `window.__bgG && G.time > 3 && ${M(3, 0)}.sp > 1.5`, cam: `(() => { const t = ${M(3, 0)}; const fx = -Math.sin(t.yaw), fz = -Math.cos(t.yaw); return [t.p.x + fx * 2.6 - fz * 0.8, t.p.y + 1.7, t.p.z + fz * 2.6 + fx * 0.8, t.p.x, t.p.y + 1.45, t.p.z]; })()`, fov: 40 },
  { name: 'bg_walk_side', when: `window.__bgG && G.time > 6 && ${M(3, 0)}.sp > 1.8`, cam: cam(3, 0, 4.5, 1.5, 1.3), fov: 50 },
  { name: 'bg_run_group', when: `window.__bgG && !!${M('run', 0)}`, cam: cam('run', 0, 9, 7, 2.6), fov: 55 },
  { name: 'bg_kneel_fire', when: `window.__bgG && !!${M('kneel', 0)}`, cam: cam('kneel', 0, 5, 5, 1.6), fov: 55 },
];
