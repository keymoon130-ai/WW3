/* 남쪽으로 UH cabin from the seat, looking round: door, aft-right, forward-right (MI=7 PH=3, m7-snap.cjs) */
const L = (n, d, p) => ({ name: n, when: `G.phaseI === 3 && G.m7heli && P.ride && G.m7heli.pos.y > 30 && (window.__c || (window.__c = G.time)) && G.time > window.__c + 3 && ((P.yawLim = null), (P.yaw = G.m7heli.yaw + Math.PI / 2 + (${d})), (P.pitch = ${p}), true)`, cam: null, step: 2 });
module.exports = [L('m7c_door', 0, -0.1), L('m7c_aft', 1.4, -0.3), L('m7c_fwd', -1.4, -0.25), L('m7c_right', 3.14, -0.2)];
