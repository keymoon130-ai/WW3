/* PRE (5단계 보완): a background firefight in front of the private — 40 of ours and 40 of theirs, 90 m apart, each lot fires at the
   other's ground. PROBE every 10 s: alive per side, show rounds fired / stopped at a wall / not fired, tracers in flight */
(() => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = -fz, rz = fx; const at = (f, r) => [P.pos.x + fx * f + rx * r, P.pos.z + fz * f + rz * r];
  const gy = (p) => G.groundAt(p[0], p[1]) + 1;
  const A = at(70, 0), E = at(160, 0);
  const ours = bgTroops({ team: 'ally', n: 40, at: A, spread: 3, handoff: 0, path: [[...at(80, 0), { wait: 999, crouch: true, fire: [E[0], gy(E), E[1]] }]] });
  const them = bgTroops({ team: 'enemy', n: 40, at: E, spread: 3, handoff: 0, path: [[...at(150, 0), { wait: 999, crouch: true, fire: [A[0], gy(A), A[1]] }]] });
  window.__bgf = { ours, them };
  let n = 0, wall = 0, no = 0; const s0 = showShot; showShot = function (a, b, c) { const r = s0(a, b, c); if (!r) no++; else if (r === 0.5) wall++; else n++; return r; };
  let tl = G.time; G.updaters.push(() => { if (G.time - tl < 10) return; tl = G.time; let fly = 0; for (const T of TR) if (T.life > 0 && T.t <= T.life) fly++;
    console.log('PROBE BGF t ' + G.time.toFixed(0) + ' ours ' + ours.alive().length + ' theirs ' + them.alive().length + ' clear ' + n + ' wall ' + wall + ' notFired ' + no + ' tracersInFlight ' + fly); }); })();
