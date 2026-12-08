/* m7 probe: start a phase, step the bot, print the K808s / player every CH seconds. PH=6 N=40 CH=5 JS='extra expr' node tools/examples/m7-probe.cjs */
const { open, start } = require('../_launch.cjs');
const CODE = `(() => { const ks = (M7.k3 || []).filter(Boolean).map((v) => [v.pos.x.toFixed(1), v.pos.z.toFixed(1), (v.cs||0).toFixed(1), v.pi + '/' + (v.path ? v.path.length : '-'), v.stopped ? 'S' : ''].join(','));
  return G.time.toFixed(0) + ' ph' + G.phaseI + ' obj=' + document.getElementById('objText').textContent.slice(0, 20) + ' P ' + P.pos.x.toFixed(0) + ',' + P.pos.y.toFixed(0) + ',' + P.pos.z.toFixed(0) + ' ride=' + !!P.ride + ' | ' + ks.join(' | ') + ' ' + (${process.env.JS || "''"}); })()`;
(async () => {
  const { browser, page } = await open(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await start(page, 7, +(process.env.PH || 6));
  for (let i = 0; i < +(process.env.N || 30); i++) {
    await page.evaluate((ch) => __T.auto(Math.round(ch * 30)), +(process.env.CH || 5));
    console.log(await page.evaluate((c) => __T.ev(c), CODE));
    if (await page.evaluate(() => __T.G.mode !== 'play')) break;
  }
  console.log('ERR', errs.slice(0, 5)); await browser.close();
})();
