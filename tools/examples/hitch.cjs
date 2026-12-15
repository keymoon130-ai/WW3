/* real frame cost (simulation + render, GPU synced) through a stretch of a mission: prints every frame over LIM ms with what was going on,
   and the average per phase. MI=m9b PH=0 SEC=70 QUALITY=high node tools/examples/hitch.cjs  (PRE: JS run once after load) */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  page.on('console', (m) => { if (m.text().startsWith('PROBE')) console.log(m.text()); });
  await start(page, process.env.MI || 'm9b', +(process.env.PH || 0));
  if (process.env.PRE) await page.evaluate((c) => __T.ev(c), process.env.PRE);
  const out = await page.evaluate(async ([sec, lim, prog]) => {
    const { G, P } = __T; G.testMode = false; const gl = __T.renderer.getContext(), px = new Uint8Array(4); const dt = 1 / 30;
    const slow = [], ph = {}; const t0 = G.time; let n = 0; let np = __T.renderer.info.programs.length;
    while (G.time - t0 < sec && G.mode === 'play') {
      P.hp = 100; P.god = true;
      const a = performance.now(); G.time += dt; __T.tickFn(dt, dt); const b = performance.now(); __T.ev('renderFrame()'); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = performance.now() - a, sim = b - a;
      const k = 'ph' + G.phaseI; (ph[k] ||= { n: 0, s: 0, max: 0, ss: 0, smax: 0 }); ph[k].n++; ph[k].s += ms; ph[k].max = Math.max(ph[k].max, ms); ph[k].ss += sim; ph[k].smax = Math.max(ph[k].smax, sim);
      if (ms > lim) slow.push([+G.time.toFixed(1), G.phaseI, Math.round(ms), 'sim' + Math.round(sim), __T.renderer.info.programs.length, (document.getElementById('subtitle') || {}).textContent?.slice(0, 30) || '', G.actors.length, G.vehicles.length, 'tex' + __T.renderer.info.memory.textures, 'geo' + __T.renderer.info.memory.geometries, 'cam' + __T.camera.position.toArray().map(Math.round)]);
      { const pr = __T.renderer.info.programs; if (pr.length !== np) { const nw = pr.slice(np).map((q) => q.name + ':' + (q.cacheKey || '').split(',').slice(0, 40).join(',').slice(0, 400)); np = pr.length; if (prog) { const nset = new Set(pr.slice(pr.length - nw.length)), who = []; __T.ev('scene').traverse((o) => { const m = o.material; if (!m || Array.isArray(m)) return; const cp = __T.renderer.properties.get(m).currentProgram; if (cp && nset.has(cp) && who.length < 6) { let r = o, path = []; for (let i = 0; i < 4 && r; i++) { path.push((r.name || r.type) + (r.visible ? '' : '(h)')); r = r.parent; } who.push(m.type + '/' + (m.name || '') + '#' + (m.color ? m.color.getHexString() : '') + ' ' + (o.geometry && o.geometry.attributes.position.count) + 'v sk' + !!o.isSkinnedMesh + ' inst' + !!o.isInstancedMesh + ' mt' + (o.morphTargetInfluences ? 1 : 0) + ' tan' + !!(o.geometry && o.geometry.attributes.tangent) + ' uv2' + !!(o.geometry && o.geometry.attributes.uv1) + ' col' + !!(o.geometry && o.geometry.attributes.color) + ' map:' + !!m.map + ' nm:' + !!m.normalMap + ' vc:' + m.vertexColors + ' ' + path.join('<')); } }); { let L = {}; __T.ev('scene').traverseVisible((o) => { if (o.isLight) { const k = o.type + (o.castShadow ? 'S' : ''); L[k] = (L[k] || 0) + 1; } }); who.unshift(JSON.stringify(L) + ' fog:' + !!__T.ev('scene').fog + ' sm:' + __T.renderer.shadowMap.enabled + ' tm:' + __T.renderer.toneMapping); } slow.push(['PROG', +G.time.toFixed(1), Math.round(ms), nw.length, ...who]); } } }
      if (++n % 4 === 0) await null;
    }
    for (const k in ph) ph[k] = { n: ph[k].n, avg: +(ph[k].s / ph[k].n).toFixed(1), max: Math.round(ph[k].max), simAvg: +(ph[k].ss / ph[k].n).toFixed(2), simMax: Math.round(ph[k].smax) }; /* sim = tick only (AI, collision, scripts); avg/max = tick + render */
    return { ph, slow: slow.slice(0, 40) };
  }, [+(process.env.SEC || 70), +(process.env.LIM || 150), !!process.env.PROG]);
  console.log(JSON.stringify(out.ph)); for (const s of out.slow) console.log('SLOW', JSON.stringify(s));
  await browser.close(); })();
