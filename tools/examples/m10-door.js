/* 북쪽으로: the door gun on the bridge (player view, firing), the rail run (player view and a chase view of the aircraft breaking onto a roof),
   the meet at 서울역, the gate walls, the dismount at 광화문. PRE holds the trigger so the gun is spun up and firing in the shots */
const hold = "(MS.l = !!(P.ride && curId() === 'doorgun134'), true)";
module.exports = [
  { name: 'm10_door_bridge', when: `G.time > 14 && ${hold} && (P.spin || 0) > 0.95`, cam: null },
  { name: 'm10_rail_view', when: `${hold} && G.m10Fly && G.m10Fly.face && G.m10Fly.mode === 'goto' && (window.__rt = (window.__rt || G.time)) && G.time - window.__rt > 3`, cam: null },
  { name: 'm10_rail_chase', when: "G.m10Fly && G.m10Fly.face && G.m10Fly.mode === 'goto' && G.time - (window.__rt || G.time) > 5", cam: "(() => { const H = G.m11H, f = G.m10Fly.face; const d = v3().subVectors(H.pos, f).setY(0).normalize(); return [H.pos.x + d.x * 30 + d.z * 14, H.pos.y + 6, H.pos.z + d.z * 30 - d.x * 14, f.x, f.y, f.z]; })()", fov: 60 },
  { name: 'm10_station_meet', when: "G.m10Sync === false && G.m11H && G.colV && Math.hypot(G.m11H.pos.x - rtAt(RT.sSta - 40, -70).x, G.m11H.pos.z - rtAt(RT.sSta - 40, -70).z) < 45", cam: "(() => { const H = G.m11H, v = G.colV.find((v) => v.alive); return [H.pos.x + 30, H.pos.y + 14, H.pos.z + 50, v.pos.x, 2, v.pos.z]; })()", fov: 55 },
  { name: 'm10_gate_view', when: `${hold} && aliveEnemies('gate').length > 0 && G.m10Fly.face && (window.__gt = (window.__gt || G.time)) && G.time - window.__gt > 3`, cam: null },
  { name: 'm10_dismount', when: "G.m10C && G.m10C.pup.some((p) => p.gone) && P.ride", cam: null },
];
