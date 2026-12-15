/* PRE: time spent inside the collision queries (rayWorld, moveCircle, floorAt, probeFree) per game frame; prints PROBE COLL every
   20 s of game time: ms per frame in each, and calls per frame. Works on any build (old full scans or the grid) */
(() => { const T = { ray: [0, 0], mc: [0, 0], fl: [0, 0], pf: [0, 0] }; let frames = 0, depth = 0;
  const wrap = (k, f) => function (...a) { if (depth) return f.apply(this, a); depth++; const t0 = performance.now(); try { return f.apply(this, a); } finally { depth--; T[k][0] += performance.now() - t0; T[k][1]++; } };
  rayWorld = wrap('ray', rayWorld); moveCircle = wrap('mc', moveCircle); floorAt = wrap('fl', floorAt); probeFree = wrap('pf', probeFree);
  let t0 = G.time; G.updaters.push(() => { frames++; if (G.time - t0 > 20) { t0 = G.time; const o = {}; let s = 0; for (const k in T) { o[k] = (T[k][0] / frames).toFixed(3) + 'ms/' + (T[k][1] / frames).toFixed(0); s += T[k][0] / frames; }
    console.log('PROBE COLL total ' + s.toFixed(3) + ' ms/frame ' + JSON.stringify(o) + ' cols ' + G.colliders.length); for (const k in T) T[k] = [0, 0]; frames = 0; } }); })();
