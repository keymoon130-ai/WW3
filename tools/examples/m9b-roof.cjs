/* rooftop enemies: can the player's rounds reach them? For each phase, no bot (it kills everything outright): tick the start of the phase,
   then from several points down the street test a ray to each roof man's chest and head. PH=2 node tools/examples/m9b-roof.cjs */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  await start(page, 'm9b', +(process.env.PH || 2));
  const out = await page.evaluate(async () => { const { G, P } = __T; G.testMode = false; for (let i = 0; i < 90; i++) { G.time += 1 / 30; P.hp = 100; P.god = true; __T.tickFn(1 / 30, 1 / 30); }
    return __T.ev(`(() => { const res = []; const roof = G.actors.filter((a) => a.alive && a.team === 'enemy' && a.pos.y - G.groundAt(a.pos.x, a.pos.z) > 3);
      const ok = (o, a, y) => { const p = v3(a.pos.x, a.pos.y + y, a.pos.z), d = p.clone().sub(o), L = d.length(); d.normalize(); const r = rayWorld(o, d, L, false, playerSkip()); return !(r.c && r.t < L - 0.35); };
      for (const a of roof) { let b = 0, h = 0, n = 0; const ex = []; for (let dz = -40; dz <= 40; dz += 5) for (let dx = -40; dx <= 40; dx += 5) { const o = v3(a.pos.x + dx, 0, a.pos.z + dz); if (floorAt(o.x, o.z, G.groundAt(o.x, o.z) + 0.3) > G.groundAt(o.x, o.z) + 0.4) continue; o.y = G.groundAt(o.x, o.z) + 1.6; if (Math.hypot(o.x - a.pos.x, o.z - a.pos.z) > 60) continue; n++; if (ok(o, a, a.h - 0.45)) b++; if (ok(o, a, a.h - 0.12)) h++; }
        res.push([a.tag || '', a.pos.x.toFixed(1), a.pos.z.toFixed(1), (a.pos.y - G.groundAt(a.pos.x, a.pos.z)).toFixed(1), a.crouch.toFixed(2), 'body ' + b + '/' + n, 'head ' + h + '/' + n].join(' ')); }
      return res; })()`); });
  for (const r of out) console.log(r); console.log('roof men', out.length, 'never hittable', out.filter((r) => / head 0\//.test(r) && / body 0\//.test(r)).length);
  await browser.close(); })();
