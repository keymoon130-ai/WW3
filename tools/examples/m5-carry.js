/* 철의 겨울 retreat: 리선우 walks the wounded 강태현 out on his shoulder */
const cam = "(() => { const k = S_().sq.kang; return [k.pos.x - 3.4, k.pos.y + 1.5, k.pos.z + 1.2, k.pos.x, k.pos.y + 1.0, k.pos.z]; })()".replace('S_()', 'G.S');
module.exports = [
  { name: 'm5_carry1', when: "G.S && G.S.sq.kang && G.S.sq.kang.puppet && (P.pos.set(G.S.sq.kang.pos.x + 1, P.pos.y, G.S.sq.kang.pos.z - 4), true) && (window.__c1 || (window.__c1 = G.time)) && G.time > window.__c1 + 2", cam, fov: 50 },
  { name: 'm5_carry2', when: "window.__c1 && (P.pos.set(G.S.sq.kang.pos.x + 1, P.pos.y, G.S.sq.kang.pos.z - 4), true) && G.time > window.__c1 + 5", cam: "(() => { const k = G.S.sq.kang, l = G.S.sq.lee; console.log('PROBE pair', k.pos.x.toFixed(2), k.pos.z.toFixed(2), l.pos.x.toFixed(2), l.pos.z.toFixed(2), l.yaw.toFixed(2)); const fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw); return [-4.6, 1.4, l.pos.z + 1.2, -8.5, 0.95, l.pos.z]; })()", fov: 50 },
];
