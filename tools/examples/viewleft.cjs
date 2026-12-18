/* mission view models left on the camera: start 북쪽으로 three times (as F3 / retry does), ride until the door K4 shows, then start 인천 and count */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  const n = () => page.evaluate(() => __T.ev(`camera.children.filter((c) => c.userData.missionView).length + ' kept / ' + camera.children.filter((c) => c.userData.missionView && c.visible).length + ' visible'`));
  for (let i = 0; i < 3; i++) { await start(page, 'm10', 0); await page.evaluate(() => __T.ev(`(() => { for (let k = 0; k < 900; k++) { G.time += 1/30; tick(1/30, 1/30); } })()`)); console.log('m10 run', i + 1, await n()); }
  await start(page, 'm9', 0); await page.evaluate(() => __T.ev(`(() => { for (let k = 0; k < 60; k++) { G.time += 1/30; tick(1/30, 1/30); } })()`)); console.log('after m9 start', await n()); await browser.close(); })();
