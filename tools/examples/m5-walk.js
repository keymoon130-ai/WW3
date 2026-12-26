/* PRE for 철의 겨울: plays the runs on foot (NOBOT=1), so the chase, the sap and the avalanche are seen as a player sees them.
   SPD=walk keys only (no sprint) to check that dawdling is caught */
(() => { let w = 0, tg = null; const aim = (x, z) => { P.yaw += angDiff(P.yaw, Math.atan2(-(x - P.pos.x), -(z - P.pos.z))) * 0.35; };
  G.updaters.push(() => { const go = (on, run = true) => { K.KeyW = on; K.ShiftLeft = on && run && !window.__slow; }; P.hp = 100; w++;
    if (HANDS.mode === 'reach' || HANDS.mode === 'haul') K.KeyF = w % 8 < 4;
    if (G.focusIt && w % 20 === 0 && G.phaseI > 4) interact();
    if (G.phaseI === 1 && FW.tanks[0].z > -20) P.crouchOn = true;
    if (P.locked) { go(false); return; }
    if (G.phaseI === 2) { const x = P.pos.x, z = P.pos.z; if (z > 43.5 || (z > 40 && x > 7)) { aim(z < 44.4 ? 8.4 : 4.8, z < 44.4 ? 45 : Math.abs(x - 4.8) < 0.5 ? 50 : 45); go(true); return; }
      const blocked = (FW.U.uK.value[7] || 0) > 0; if (blocked && z > 16.4 && z < 25.4 && !(x < 10.9 && z > 24.7)) { P.crouchOn = true; const q = z < 17.6 && x < 11 ? [10.8, 18.0] : z < 18.5 && x < 13 ? [13.4, 18.0] : x > 10.9 && z < 25 && !(x < 12.6 && z > 24.6) ? (x < 13 && z < 18.6 ? [13.2, 18.0] : [13.2, 25.6]) : [10, 25.2]; tg = q; aim(...q); go(true, false); return; }
      if (blocked && x > 10.9 && z > 24.8) { P.crouchOn = true; aim(9.8, 25.2); go(true, false); return; } P.crouchOn = false; const s = fwAlong(x, z)[0], q = fwPoint(Math.min(fwLen[7], s + 1.3)); aim(...q); go(true); return; }
    if (G.phaseI === 4 && FW.sl.on && FW.sl.t > 4.6) { aim(FWRUN.b[0] + 3, FWRUN.b[1]); go(true); return; }
    if (G.objPos && (G.phaseI === 2 || G.phaseI >= 4)) { const d = Math.hypot(G.objPos.x - P.pos.x, G.objPos.z - P.pos.z); if (G.phaseI === 4 && P.pos.z < 58) { const x = P.pos.x, z = P.pos.z; if (x < 13.6) aim(14.8, 50.4); else aim(14.8, 60); go(true); return; } if (d > 1) { aim(G.objPos.x, G.objPos.z); go(true, false); return; } } go(false); }); })();
