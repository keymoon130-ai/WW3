/* m9b probe: run a phase with the bot in chunks and print where the tanks, the leader and the player are */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  page.on('console', (m) => { if (m.text().startsWith('PROBE')) console.log(m.text()); });
  await start(page, 'm9b', +(process.env.PH || 0)); if (process.env.PRE) await page.evaluate((c) => __T.ev(c), process.env.PRE);
  for (let k = 0; k < +(process.env.N || 20); k++) { await page.evaluate((n) => __T.auto(n), +(process.env.CH || 300));
    const st = await page.evaluate((js) => __T.ev(js), process.env.JS || `JSON.stringify({t: G.time|0, ph: G.phaseI, mode: G.mode, obj: document.getElementById('objText').textContent, P: P.pos.toArray().map(v=>+v.toFixed(1)), L: S2(), T: (G.gsT&&G.gsT.list||[]).map(v=>[v.pos.x.toFixed(1), v.pos.z.toFixed(1), v.alive, v.stopped, v.pi, v.path&&v.path.length, (v.cs||0).toFixed(2)]) })`.replace('S2()', `(G.S&&G.S.sq.lopez? G.S.sq.lopez.pos.toArray().map(v=>+v.toFixed(1)) : null)`));
    console.log(st); if (!st.includes('"mode":"play"')) break; }
  await browser.close(); })();
