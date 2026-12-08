/* 북쪽으로: the two escorts west of 한강대교 seen from our door; MI=12 */
module.exports = [
  { name: 'm10_esc_door', when: "G.m11H && G.m11H.pos.x > 95 && G.colFront < -150 && (window.__e = (window.__e || G.time)) && G.time - window.__e > 2", cam: null },
  { name: 'm10_esc_door2', when: "G.m11H && G.m11H.pos.x > 95 && G.colFront < -500", cam: null },
  { name: 'm10_esc_north', when: "G.colFront < -1500 && G.m10Esc", cam: "(() => { const v = G.m10Esc[0]; return [v.pos.x + 40, v.pos.y + 12, v.pos.z + 60, v.pos.x, v.pos.y - 10, v.pos.z - 40]; })()", fov: 60 },
];
