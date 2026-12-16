/* admin F3 in-phase checkpoint, as the panel runs it: MI=6 PH=2 J=0 node tools/examples/cpjump.cjs → shots/cpjump.png */
const { open, start } = require('../_launch.cjs'); const path = require('path');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message)); page.on('console', (m) => { if (/PROBE|체크포인트/.test(m.text())) console.log(m.text()); });
  await start(page, process.env.MI || 6, 0); await page.evaluate(() => { __T.G.testMode = false; });
  const t = Date.now(); await page.evaluate(([mi, ph, j]) => __T.ev(`cpJump(${mi}, ${ph}, ${j})`), [+(process.env.MI || 6), +(process.env.PH || 2), +(process.env.J || 0)]);
  await page.waitForFunction(() => !document.getElementById('skipBlack').classList.contains('on'), null, { timeout: 600000, polling: 300 });
  const r = await page.evaluate(() => __T.ev(`({ t: G.time.toFixed(1), toast: (document.getElementById('toast')||{}).textContent, it: G.interactables.map((i) => i.label + ' ' + i.pos.distanceTo(P.pos).toFixed(1) + 'm'), ride: !!P.ride, hp: P.hp, mode: G.mode })`));
  console.log('JUMP', (Date.now() - t) / 1000 + 's', JSON.stringify(r)); await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join('shots', 'cpjump.png') }); await browser.close(); })();
