/* the squad's gestures, close up: three named soldiers stood out in the open in front of the player, each made to do one */
const spawn = `G.time > 4 && (window.__sp || (window.__sp = (() => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = -fz, rz = fx; const mk = (n, s) => { const x = P.pos.x + fx * 7 + rx * s, z = P.pos.z + fz * 7 + rz * s; const a = ally(x, z, { name: n, hold: true, passive: true }); a.yaw = Math.atan2(fx, fz); a.faceYaw = a.yaw; return a; }; window.__A = [mk('한지운 하사', -2.2), mk('윤하린 중사', 0), mk('리선우 병장', 2.2)]; return G.time; })()), G.time > window.__sp + 1)`;
const cam = `(() => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const a of window.__A) { a.m.lod = 1; soldierLod(a.m, 0); a.lodT = 99; } return [P.pos.x + fx * 2.5, P.pos.y + 1.6, P.pos.z + fz * 2.5, P.pos.x + fx * 7, P.pos.y + 1.2, P.pos.z + fz * 7]; })()`;
const go = (js) => `G.time > window.__sp + 1 && (window['__g' + ${JSON.stringify(js)}.length] || (window['__g' + ${JSON.stringify(js)}.length] = (() => { const [h, y, l] = window.__A; ${js} return G.time; })()), G.time > window['__g' + ${JSON.stringify(js)}.length] + 0.6)`;
/* the talking gestures: radio to the ear / helmet / magazine check, then shrug / beckon / chin */
module.exports = [
  { name: 't_spawn', when: spawn, cam: null },
  { name: 't_hand', when: go("soldierAct(h, 'radio', { dur: 5 }); soldierAct(y, 'helmet', { dur: 5 }); soldierAct(l, 'mag', { dur: 5 });").replace('+ 0.6)', '+ 1.2)'), cam, fov: 55 },
  { name: 't_radio', when: 'true', cam: '(() => { const a = window.__A[0]; const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); return [a.pos.x + fx * 1.9 - fz * 0.5, a.pos.y + 1.6, a.pos.z + fz * 1.9 + fx * 0.5, a.pos.x, a.pos.y + 1.35, a.pos.z]; })()', fov: 45 },
  { name: 't_helmet', when: 'true', cam: '(() => { const a = window.__A[1]; const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); return [a.pos.x + fx * 1.9 - fz * 0.5, a.pos.y + 1.6, a.pos.z + fz * 1.9 + fx * 0.5, a.pos.x, a.pos.y + 1.35, a.pos.z]; })()', fov: 45 },
  { name: 't_mag', when: 'true', cam: '(() => { const a = window.__A[2]; const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw); return [a.pos.x + fx * 1.9 - fz * 0.5, a.pos.y + 1.6, a.pos.z + fz * 1.9 + fx * 0.5, a.pos.x, a.pos.y + 1.35, a.pos.z]; })()', fov: 45 },
  { name: 't_head', when: go("soldierAct(h, 'shrug', { dur: 5 }); soldierAct(y, 'beckon', { dur: 5 }); soldierAct(l, 'chin', { dur: 5, dir: v3(1, 0, 0) }); ").replace('+ 0.6)', '+ 0.9)'), cam, fov: 55 },
];
