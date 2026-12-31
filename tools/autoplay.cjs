/* autopilot regression: plays whole missions with the bot and prints the subtitle log + errors.
   LIST='[7,9,10]' node tools/autoplay.cjs        (indices, or ids: LIST='["m9","m9b"]', 'all' = the whole campaign; PRE='js' runs after each load)
   An entry may name its phase: LIST='["m2","m2:1","m2:2"]' (else PH=n for all of them).
   MAX=n stops after n steps (what it saw up to there is still printed).
   The bot already runs the clock as fast as the processor goes, and never draws. What cost the time was the loading screen and one mission after
   another, so by default nothing is prepared for a picture nobody sees (shaders, text, minimap, snow: replaced from here, the game's code is
   untouched) and JOBS missions (3) run at once, each in its own browser.
   FULL=1: the real loading, one at a time (shader errors show only this way, or in shots.cjs / hitch.cjs). BRIEF=1: results and errors only. */
const { open, start } = require('./_launch.cjs');
const E = process.env, FULL = !!E.FULL, JOBS = Math.max(1, +(E.JOBS || (FULL ? 1 : 3)));
const BLIND = 'preloadScene = async () => {}; warmText = async () => {}; warmShaders = () => {}; renderFrame = () => {}; drawMinimap = () => {}; updateSnow = () => {};';
const errs = new Set();
async function play(entry, out) {
  const [id, p] = String(entry).split(':'), mi = isNaN(+id) ? id : +id, ph = +(p ?? E.PH ?? 0), t0 = Date.now(), { browser, page } = await open();
  try {
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|URL scheme "file"/.test(m.text())) errs.add(`[${entry}] ${m.text()}`); if (m.text().startsWith('PROBE') && !(E.BRIEF && /^PROBE (SKY|TAIL|FLYARR|fill|MANPADS)/.test(m.text()))) out.push(m.text()); }); /* probes from PRE */
    page.on('pageerror', (e) => errs.add(`[${entry}] PAGEERR: ` + e.message + ' | ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
    if (!FULL) await page.evaluate((js) => { __T.ev(js); }, BLIND);
    await start(page, mi, ph); const t1 = Date.now();
    if (E.PRE) await page.evaluate((js) => { __T.ev(js); }, E.PRE); /* PRE: JS run once after each mission loads (probes) */
    await page.evaluate(() => { window.__subs = []; __T.ev("{const o=subtitle; subtitle=(w,t,d,r)=>{window.__subs.push(G.time.toFixed(0)+' '+w+': '+t+' hp'+P.hp.toFixed(0)); return o(w,t,d,r);};}"); });
    const log = await page.evaluate((n) => __T.auto(n), +(E.MAX || 60000)); log.push(...(await page.evaluate(() => window.__subs)));
    const info = await page.evaluate(() => ({ err: window.__err, mode: __T.G.mode, t: __T.G.time.toFixed(0), phase: __T.G.phaseI }));
    out.push(`== mission ${entry}: ${JSON.stringify(info)} (load ${((t1 - t0) / 1000).toFixed(0)}s, play ${((Date.now() - t1) / 1000).toFixed(0)}s)`); // mode "done" = cleared
    if (!E.BRIEF) out.push('   ' + log.join('\n   '));
  } catch (e) { out.push(`== mission ${entry}: TOOL ERROR ${e.message.split('\n')[0]}`); process.exitCode = 1; } finally { await browser.close(); }
}
(async () => {
  const list = E.LIST === 'all' ? ['m7', 'm9', 'm9h', 'm10', 'm10a', 'm10s', 'm8', 'm10b', 'p', 'm2', 'al', 'm4', 'm11', 'm5', 'm10c', 'ep'] /* the longest first, so none is left running alone */ : JSON.parse(E.LIST || '[0]'), t0 = Date.now(); let i = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, list.length) }, async () => { while (i < list.length) { const out = []; await play(list[i++], out); console.log(out.join('\n')); } }));
  console.log(`TOTAL ${((Date.now() - t0) / 1000).toFixed(0)}s\nERRORS:\n` + [...errs].slice(0, 30).join('\n'));
})();
