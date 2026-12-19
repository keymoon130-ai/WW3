/* 고성 roof men: from street points, aim at the drawn head (top, middle, chin) where the line to it is clear of the world,
   and count how many of those aimed shots the head ball takes - the old fixed ball (r 0.17) and the drawn-head ball (r 0.22).
   PH=2 node tools/examples/m9b-headhit.cjs */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  await start(page, 'm9b', +(process.env.PH || 2));
  const out = await page.evaluate(async () => { const { G, P } = __T; G.testMode = false; for (let i = 0; i < 90; i++) { G.time += 1 / 30; P.hp = 100; P.god = true; __T.tickFn(1 / 30, 1 / 30); }
    return __T.ev(`(() => { let rays = 0, oldH = 0, newH = 0, men = 0; const v = v3(), c = v3();
      const roof = G.actors.filter((a) => a.alive && a.team === 'enemy' && a.pos.y - G.groundAt(a.pos.x, a.pos.z) > 3 && a.m.head);
      for (const a of roof) { men++; a.m.root.updateMatrixWorld(true); a.m.head.localToWorld(c.set(0, 0.13, 0));
        for (let dz = -40; dz <= 40; dz += 5) for (let dx = -40; dx <= 40; dx += 5) { const o = v3(a.pos.x + dx, 0, a.pos.z + dz); if (floorAt(o.x, o.z, G.groundAt(o.x, o.z) + 0.3) > G.groundAt(o.x, o.z) + 0.4) continue; o.y = G.groundAt(o.x, o.z) + 1.6; if (Math.hypot(o.x - a.pos.x, o.z - a.pos.z) > 60) continue;
          for (const ly of [0.24, 0.18, 0.13, 0.05]) { a.m.head.localToWorld(v.set(0, ly, 0)); const d = v.clone().sub(o), L = d.length(); d.normalize(); const r = rayWorld(o, d, L, false, playerSkip()); if (r.c && r.t < L - 0.05) continue; rays++;
            if (raySphere(o.x, o.y, o.z, d.x, d.y, d.z, a.pos.x, a.pos.y + a.h - 0.12, a.pos.z, 0.17) >= 0) oldH++;
            if (raySphere(o.x, o.y, o.z, d.x, d.y, d.z, c.x, c.y, c.z, 0.22) >= 0) newH++; } } }
      return 'roof men ' + men + ' | clear aimed rays at the drawn head ' + rays + ' | old ball hit ' + oldH + ' (' + (100 * oldH / rays).toFixed(0) + '%) | new ball hit ' + newH + ' (' + (100 * newH / rays).toFixed(0) + '%)'; })()`); });
  console.log(out); await browser.close(); })();
