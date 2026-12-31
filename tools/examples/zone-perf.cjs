/* frame cost over a stretch of a mission at the quality given (QUALITY=high|medium): each frame = one game tick (1/30 s) + a render,
   timed with a pixel read so the GPU work is in it. Prints average, p99 and worst frame ms and the average draw calls.
   QUALITY=high MI=m9 PH=1 FROM=8 SEC=40 node tools/examples/zone-perf.cjs   (PRE: JS run once after load, e.g. a probe)
   The private stands where the phase puts him (no bot), so before/after runs see the same stretch. Run nothing else meanwhile. HD=1: at 1920x1080 */
const { open, start } = require('../_launch.cjs');
(async () => {
  const { browser, page } = await open(process.env.HD ? { width: 1920, height: 1080 } : {});
  page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  page.on('console', (m) => { if (m.text().startsWith('PROBE')) console.log(m.text()); });
  await page.evaluate((js) => __T.ev(js), 'runVideo=async()=>{};0'); /* the opening film would hold the phase back */
  await start(page, process.env.MI || 'm9', +(process.env.PH || 0));
  if (process.env.PRE) await page.evaluate((js) => __T.ev(js), process.env.PRE);
  const FROM = +(process.env.FROM || 8), SEC = +(process.env.SEC || 40);
  const r = await page.evaluate(async ([FROM, SEC]) => __T.ev(`(async () => {
    G.testMode = false; const gl = renderer.getContext(), px = new Uint8Array(4), t0 = G.time; let n = 0;
    while (G.time - t0 < ${FROM}) { P.hp = 100; G.time += 1 / 30; tick(1 / 30, 1 / 30); if (++n % 6 === 0) await null; }
    const ms = [], calls = [], tris = []; renderer.info.autoReset = false;
    for (let i = 0; i < ${SEC} * 30; i++) { P.hp = 100; renderer.info.reset(); const a = performance.now(); G.time += 1 / 30; tick(1 / 30, 1 / 30); renderFrame(true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      ms.push(performance.now() - a); calls.push(renderer.info.render.calls); tris.push(renderer.info.render.triangles); if (i % 3 === 0) await null; }
    renderer.info.autoReset = true; const s = ms.slice().sort((x, y) => x - y), avg = (q) => q.reduce((u, v) => u + v, 0) / q.length;
    const top = ms.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).slice(0, 6).map(([v, i]) => v.toFixed(0) + '@' + (i / 30).toFixed(1) + 's'); return { over33: ms.filter((v) => v > 33.3).length, top, q: SET.quality, phase: G.phaseI, avg: avg(ms).toFixed(1), p99: s[Math.floor(s.length * 0.99)].toFixed(1), worst: s[s.length - 1].toFixed(1), calls: Math.round(avg(calls)), callsMax: Math.max(...calls), tris: Math.round(avg(tris) / 1000) + 'k', actors: G.actors.filter((a) => a.alive).length, bg: (typeof BG !== 'undefined' ? BG.troops.filter((t) => t.alive).length : 0) };
  })()`), [FROM, SEC]);
  console.log('PERF ' + JSON.stringify(r));
  await browser.close();
})();
