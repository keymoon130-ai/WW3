(() => { let inst = null; setInterval(() => { const H = G.m11H; if (!H || inst === H) return; inst = H; let last = null, acc = 0, maxA = 0, t0 = 0, maxR = 0;
  G.updaters.push(() => { const F = G.m10Fly; if (!F || F.mode !== "goto" || F.land) { last = null; return; } if (last != null) { acc += angDiff(last, H.yaw); maxA = Math.max(maxA, Math.abs(acc)); } last = H.yaw;
    const rel = Math.abs(angDiff(Math.atan2(-(m10RX(H.pos.z - 12) - m10RX(H.pos.z)), 12), H.yaw)); maxR = Math.max(maxR, rel);
    if (G.time - t0 > 10) { t0 = G.time; console.log('PROBE yaw net=' + (acc * 57.3).toFixed(0) + ' maxNet=' + (maxA * 57.3).toFixed(0) + ' maxOffLine=' + (maxR * 57.3).toFixed(0) + ' t=' + G.time.toFixed(0) + ' z=' + H.pos.z.toFixed(0)); maxR = 0; } }); }, 200); })();
