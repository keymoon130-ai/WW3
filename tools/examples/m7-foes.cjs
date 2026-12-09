/* 남쪽으로 (PH env): no bot. Every few seconds PROBE the enemies near us: tag, AI state, hold, speed, range, and whether a round from our eye reaches their chest */
const { open, start } = require('../_launch.cjs');
(async () => {
  const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await start(page, 7, +(process.env.PH || 1)); const ev = (c) => page.evaluate((c) => __T.ev(c), c);
  await ev('P.god = true');
  for (let k = 0; k < +(process.env.N || 8); k++) {
    await page.evaluate(() => { for (let i = 0; i < 150; i++) { __T.G.time += 1 / 30; __T.tickFn(1 / 30, 1 / 30); } });
    console.log(await ev(`(() => { const L = aliveEnemies().filter((a) => a.pos.distanceTo(P.pos) < 180).map((a) => { const t = a.pos.clone().add(v3(0, a.h * 0.6, 0)), d = t.clone().sub(camera.position), D = d.length(); d.normalize(); const r = rayWorld(camera.position, d, 400, false, playerSkip()); const h0 = G.stats.hits; hitscan(camera.position, d, 400, 0.01, 1, PT); const hs = G.stats.hits > h0;
      return [a.tag, a.state, a.hold ? 'H' : '-', Math.hypot(a.mvx || 0, a.mvz || 0).toFixed(1), D | 0, r.t < D - 1 ? 'WALL' : 'los', hs ? 'HIT' : 'miss'].join(' '); });
      const c = {}; for (const s of L) { const k = s.split(' ').slice(1).join(' ').replace(/ \d+ /, ' '); c[k] = (c[k] || 0) + 1; } return 't=' + (G.time|0) + ' ph=' + G.phaseI + ' n=' + L.length + ' ' + JSON.stringify(c); })()`));
  }
  await browser.close();
})();
