/* 7-2: 북쪽으로 탑승 헬기 — 문 시점(강 위·경부선 돌진) + 밖에서 본 기체(호위기 포함) */
const ext = "(()=>{const H=G.m11H,p=(H.root||H.m.root).position,y=H.yaw;return [p.x+Math.sin(y)*40+Math.cos(y)*30,p.y+10,p.z+Math.cos(y)*40-Math.sin(y)*30,p.x,p.y,p.z];})()";
module.exports = [
  { name: 'f72_river', when: 'G.m11H && G.m11H.pos.x > 95 && G.colFront < -300', cam: null },
  { name: 'f72_river_ext', when: 'G.m11H && G.m11H.pos.x > 95 && G.colFront < -340', cam: ext, fov: 60 },
  { name: 'f72_rail', when: 'G.m11H && G.time > 150', cam: null },
];
