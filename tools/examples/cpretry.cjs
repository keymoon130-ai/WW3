/* in-phase checkpoint on death (북쪽으로): jump to J, let it play to the next checkpoint (marked on its own), die, press
   "체크포인트부터 다시" and check we come back at that checkpoint. MI=11 J=3 node tools/examples/cpretry.cjs → shots/cpretry.png */
const { open, start } = require('../_launch.cjs'); const path = require('path');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  const MI = +(process.env.MI || 11), J = +(process.env.J || 3);
  await start(page, MI, 0); await page.evaluate(() => { __T.G.testMode = false; });
  await page.evaluate(([mi, j]) => __T.ev(`cpJump(${mi}, 0, ${j})`), [MI, J]);
  await page.waitForFunction(() => !document.getElementById('skipBlack').classList.contains('on'), null, { timeout: 600000, polling: 300 });
  const st = () => page.evaluate(() => __T.ev(`({ t: G.time.toFixed(1), cp: G.jumpCp && G.jumpCp.j, obj: $('objText').textContent, ride: !!P.ride, alive: P.alive, mode: G.mode, x: P.pos.x.toFixed(0), z: P.pos.z.toFixed(0) })`));
  console.log('AFTER JUMP', JSON.stringify(await st()));
  /* play on (bot fast-forward, unseen) until the next checkpoint marks itself */
  const want = J + 1, t0 = Date.now();
  await page.evaluate((w) => __T.ev(`(async () => { G.jumping = false; const t0 = G.time; while (!(G.jumpCp && G.jumpCp.j >= ${w}) && G.time - t0 < 600) { P.hp = 100; for (const a of G.actors) if (a.alive && a.team === 'enemy' && !a.puppet) a.hurt(9999, PT); G.time += 1/30; tick(1/30, 1/30); if (Math.random() < 0.02) await new Promise((r) => setTimeout(r, 0)); } })()`), want);
  console.log('PLAYED ON', (Date.now() - t0) / 1000 + 's', JSON.stringify(await st()));
  await page.evaluate(() => __T.ev(`playerDie()`)); await page.waitForTimeout(2600);
  console.log('DEAD', JSON.stringify(await page.evaluate(() => __T.ev(`({ fail: !$('failHead').closest('[hidden]') , head: $('failHead').textContent })`))));
  const t1 = Date.now(); await page.evaluate(() => document.getElementById('btnRetry').click());
  await page.waitForFunction(() => document.getElementById('skipBlack').classList.contains('on'), null, { timeout: 120000, polling: 100 });
  await page.waitForFunction(() => !document.getElementById('skipBlack').classList.contains('on'), null, { timeout: 600000, polling: 300 });
  console.log('RETRY', (Date.now() - t1) / 1000 + 's', JSON.stringify(await st()));
  await page.waitForTimeout(1500); await page.screenshot({ path: path.join('shots', 'cpretry.png') }); await browser.close(); })();
