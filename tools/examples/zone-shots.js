/* 6단계 battle zone, 남쪽으로 세종대로: the line from the barricade, our flank (수방사's squads), the truck unloading behind its body
   PRE="$(cat tools/examples/skipvid-pre.js); $(cat tools/examples/zone-truck-pre.js)" MI=m7 PH=0 SHOTS=tools/examples/zone-shots.js node tools/shots.cjs */
const Z = `(BZ.list[0] && G.time - BZ.list[0].t0`;
module.exports = [
  { name: 'zone_front', when: `${Z} > 40 && !G.cut)`, cam: null },
  { name: 'zone_ally', when: `${Z} > 46 && !G.cut)`, cam: `(() => { const h = BZ.list[0], a = bzW(h, -20, 68), b = bzW(h, -55, 40); return [a.x, 2.2, a.z, b.x, 1.2, b.z]; })()`, fov: 60 },
  { name: 'zone_truck', when: `${Z} > 20 && BZ.list[0].trucks[0] && BZ.list[0].trucks[0].made >= 3)`, cam: `(() => { const v = BZ.list[0].trucks[0].v, fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw); return [v.pos.x - fx * 16 + fz * 9, 4, v.pos.z - fz * 16 - fx * 9, v.pos.x - fx * 3, 1.2, v.pos.z - fz * 3]; })()`, fov: 55 },
];
