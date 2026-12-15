/* m7 screenshots from any phase (shots.cjs gives up at once from some m7 phases): PH=2 SHOTS=tools/examples/m7-lz.js node tools/examples/m7-snap.cjs → shots/<name>.png */
const path = require('path'); const { open, start } = require('../_launch.cjs');
const SHOTS = require(path.resolve(process.env.SHOTS)), OUT = path.resolve(__dirname, '../../shots');
(async () => {
  const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR', e.message)); page.on('console', (m) => { if (m.text().startsWith('PROBE') || m.type() === 'error') console.log(m.text()); });
  if (process.env.PRE) await page.evaluate((c) => eval(c), process.env.PRE); /* PRE: JS run in the page before the mission starts */
  await start(page, process.env.MI || 'm7', +(process.env.PH || 0));
  for (const s of SHOTS) {
    let ok = false;
    for (let k = 0; k < +(process.env.MAXK || 600) && !ok; k++) { ok = await page.evaluate((c) => __T.ev(`!!(${c})`), s.when); if (!ok) { await page.evaluate((n) => __T.auto(n), s.step || +(process.env.STEP || 6)); if (await page.evaluate(() => __T.G.mode !== 'play')) break; } }
    if (!ok) { console.log('skip', s.name, await page.evaluate(() => __T.ev("G.mode + ' t=' + (G.time|0) + ' ph=' + G.phaseI + ' P=' + (P.pos.x|0) + ',' + (P.pos.z|0)"))); continue; }
    await page.evaluate((s) => __T.ev(`{ window.__oc = G.cut; const c = ${s.cam || 'null'}; if (c) G.cut = { pos: v3(c[0], c[1], c[2]), look: v3(c[3], c[4], c[5]), fov: ${s.fov || 55}, roll: 0, skippable: false, noAO: false }; SET.quality='high'; applyQuality(); }`), s);
    for (let i = 0; i < 3; i++) await page.evaluate(() => { __T.G.time += 1 / 30; __T.tickFn(1 / 30, 1 / 30); });
    await page.evaluate(() => { __T.G.paused = true; }); /* hold the world still: the page's own frame loop would run on for the 0.8 s the capture waits */
    await page.evaluate(() => { for (const id of ['card', 'hud']) { const e = document.getElementById(id); if (e) e.hidden = true; } const f = document.getElementById('fade'); f.style.transition = 'none'; f.style.opacity = 0; __T.tickFn(1 / 30, 1 / 30); });
    if (s.post) console.log('POST', s.name, await page.evaluate((c) => __T.ev(c), s.post));
    await page.waitForTimeout(800); await page.screenshot({ path: path.join(OUT, s.name + '.png'), timeout: 120000 });
    await page.evaluate(() => { __T.G.paused = false; __T.G.cut = window.__oc; const h = document.getElementById('hud'); if (h) h.hidden = false; __T.ev(`SET.quality='low'; applyQuality();`); });
    console.log('shot', s.name, await page.evaluate(() => __T.G.time | 0));
  }
  await browser.close();
})();
