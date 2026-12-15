/* PRE: the 3단계 test crowd — 300 background troops (6 bodies of 50: enemy and ours, walking, running, dropping to fire) and 20
   set-piece Actors in front of the private, plus a timer on the background update. PROBE BG every 10 s: ms per frame, men alive */
(() => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = -fz, rz = fx; const at = (f, r) => [P.pos.x + fx * f + rx * r, P.pos.z + fz * f + rz * r];
  const G6 = [[60, -18, 'enemy', 1, true], [90, 14, 'enemy', -1, false], [130, -6, 'enemy', 1, true], [45, 22, 'ally', -1, false], [110, -26, 'ally', 1, true], [160, 8, 'ally', -1, false]];
  window.__bgG = G6.map(([f, r, team, dir, run], k) => S_bg({ team, n: 50, at: at(f, r), spread: 2.6, handoff: 0, walk: 2.2, run: 5,
    path: [[...at(f + 6, r + dir * 25), { run }], [...at(f - 10, r + dir * 45), { wait: 6, fire: team === 'enemy' ? 'player' : at(f + 120, r)  .concat([]).length ? [at(f + 120, r)[0], 2, at(f + 120, r)[1]] : null }], [...at(f - 30, r + dir * 20), { run: true }], [...at(f, r - dir * 5)]], loop: true }));
  function S_bg(o) { return bgTroops(o); }
  const sc = []; for (let i = 0; i < 20; i++) { const [x, z] = at(70 + (i % 5) * 6, -10 + Math.floor(i / 5) * 6); sc.push(enemy(x, z, { tag: 'bgtest' })); }
  setScripted(sc, [[...at(60, -20), { run: true, wait: 4 }], [...at(80, 20), { wait: 5 }]], { loop: true, endActive: false });
  const o = bgTick; let t = 0, f = 0, tl = G.time; bgTick = function (dt) { const a = performance.now(); o(dt); t += performance.now() - a; f++; if (G.time - tl > 10) { tl = G.time; console.log('PROBE BG ms/frame ' + (t / f).toFixed(3) + ' men ' + BG.troops.filter((q) => q.alive).length + ' draws ' + [...BG.batches.values()].reduce((s, b) => s + b.meshes.length, 0)); t = f = 0; } }; })();
