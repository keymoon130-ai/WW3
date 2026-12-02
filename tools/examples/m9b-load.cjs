/* m9b load check: start the mission, print page errors and the state after a while */
const { open } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERR ' + e.message + ' | ' + (e.stack || '').split('\n').slice(1, 4).join(' '))); page.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('PROBE')) errs.push(m.text().slice(0, 400)); });
  await page.evaluate(() => { const i = __T.MISSIONS.findIndex((m) => m.id === 'm9b'); __T.startMission(i, +(window.__PH || 0)); });
  for (let k = 0; k < 40; k++) { await page.waitForTimeout(3000); const st = await page.evaluate(() => ({ mode: __T.G.mode, load: document.getElementById('loading').hidden, err: window.__err, n: __T.G.colliders && __T.G.colliders.length, b: (__T.G.gsB || []).length })); if (st.mode === 'play' && st.load || errs.length) { console.log(JSON.stringify(st)); break; } }
  console.log(errs.slice(0, 20).join('\n')); await browser.close(); })();
