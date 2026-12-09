/* 남쪽으로: the 수리온 seen from outside at the 서울역 pad before we board, from five sides (MI=7 PH=3, m7-snap.cjs) */
const O = (n, ang, el, d) => ({ name: n, when: `G.m7heli && G.time > 2 && (window.__camOut = 1, true)`, step: 1, FAST: 0,
  cam: `(() => { const H = G.m7heli, y = H.yaw + (${ang}), c = H.pos; return [c.x - Math.sin(y) * ${d}, c.y + ${el}, c.z - Math.cos(y) * ${d}, c.x, c.y + 1.2, c.z]; })()`, fov: 55 });
module.exports = [O('m7u_fl', -0.7, 1.6, 9), O('m7u_rl', Math.PI * 0.7, 2, 10), O('m7u_left', Math.PI / 2, 2.5, 16), O('m7u_rear', Math.PI * 0.82, 1.2, 15), O('m7u_front', -0.35, 2, 14), O('m7u_right', -Math.PI / 2, 3, 15), O('m7u_top', Math.PI * 1.25, 9, 16)];
