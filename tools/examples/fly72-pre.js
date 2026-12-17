/* PRE: the ride helicopter's motion every 0.5 s of game time (speed, height, climb rate, roll, pitch, side drift, mode) and per-phase
   summaries: max roll, max climb/sink rate, max vertical acceleration, yaw rate; for 9-4 step 7-2 */
(() => { let lt = 0, last = null, S = null, ph = -1;
  G.updaters.push(function probe(dt) { if (G.mode !== 'play') return; const H = G.m11H || G.m7heli; if (!H || !H.alive) return;
    const r = H.root || (H.m && H.m.root); if (!r) return; const p = r.position;
    if (G.phaseI !== ph) { if (S) console.log('PROBE F72SUM ph ' + ph + ' rollMax ' + (S.roll * 57.3).toFixed(1) + ' pitch ' + (S.pmin * 57.3).toFixed(1) + '..' + (S.pmax * 57.3).toFixed(1) + ' vyMax ' + S.vy.toFixed(1) + ' ayMax ' + S.ay.toFixed(1) + ' yawRateMax ' + (S.yr * 57.3).toFixed(0) + ' wvMax ' + S.wv.toFixed(1)); S = { roll: 0, pmin: 0, pmax: 0, vy: 0, ay: 0, yr: 0, wv: 0, vyl: 0 }; ph = G.phaseI; }
    if (last && dt > 0) { const vy = (p.y - last.y) / dt; S.vys = S.vys === undefined ? vy : S.vys + (vy - S.vys) * Math.min(1, dt / 0.3); const ay = (S.vys - S.vyl) / dt; S.vyl = S.vys; if (G.time > 3) { S.vy = Math.max(S.vy, Math.abs(S.vys)); S.ay = Math.max(S.ay, Math.min(50, Math.abs(ay))); }
      S.roll = Math.max(S.roll, Math.abs(r.rotation.z)); S.pmin = Math.min(S.pmin, r.rotation.x); S.pmax = Math.max(S.pmax, r.rotation.x); S.yr = Math.max(S.yr, Math.abs(H.yawRate || 0)); if (H.wv) S.wv = Math.max(S.wv, Math.abs(H.wv.w)); }
    last = (last || v3()).copy(p);
    if (G.time - lt > 0.5) { lt = G.time; const sp = Math.hypot(H.vel.x, H.vel.z); console.log('PROBE F72 t ' + G.time.toFixed(1) + ' ph ' + G.phaseI + ' at ' + p.x.toFixed(0) + ',' + p.y.toFixed(1) + ',' + p.z.toFixed(0) + ' sp ' + sp.toFixed(1) + ' roll ' + (r.rotation.z * 57.3).toFixed(1) + ' pitch ' + (r.rotation.x * 57.3).toFixed(1) + ' wv ' + (H.wv ? H.wv.w.toFixed(1) : '-') + ' fly ' + (H.flying ? 'path' : 'hold')); } });
})();
