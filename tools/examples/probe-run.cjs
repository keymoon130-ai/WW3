/* run a mission with the bot and print PROBE lines and page errors: MI=10 PH=0 N=60 CH=5 JS='expr' node tools/examples/probe-run.cjs */
const { open, start } = require('../_launch.cjs');
(async () => {
  const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR', e.message)); page.on('console', (m) => { if (m.text().startsWith('PROBE') || m.type() === 'error') console.log(m.text()); });
  if (process.env.PRE) await page.evaluate((c) => eval(c), require('fs').readFileSync(process.env.PRE, 'utf8'));
  await start(page, +(process.env.MI || 0), +(process.env.PH || 0));
  for (let i = 0; i < +(process.env.N || 30); i++) {
    await page.evaluate((ch) => __T.auto(Math.round(ch * 30)), +(process.env.CH || 5));
    if (process.env.JS) console.log('t', await page.evaluate((c) => __T.ev(c), process.env.JS));
    if (await page.evaluate(() => __T.G.mode !== 'play')) { console.log('mode', await page.evaluate(() => __T.G.mode)); break; }
  }
  await browser.close();
})();
