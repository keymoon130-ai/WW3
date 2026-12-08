/* real movement through a phase: the player WALKS after the lieutenant (collisions and all, no teleport, no bot kills), the way a person
   plays it; prints where everyone is every few seconds so a stall shows as the same numbers over and over.  PH=3 SEC=240 node tools/examples/m9b-walk.cjs */
const { open, start } = require('../_launch.cjs');
(async () => { const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR ' + e.message));
  page.on('console', (m) => { if (m.text().startsWith('PROBE')) console.log(m.text()); });
  await start(page, process.env.MI || 'm9b', +(process.env.PH || 3)); const ph0 = +(process.env.PH || 3);
  const t0 = Date.now(); let last = '';
  for (let k = 0; k < +(process.env.SEC || 240) / 3; k++) {
    const st = await page.evaluate(async (ph0) => { const { G, P } = __T; const L = G.S && G.S.sq && (G.S.sq.lopez || G.S.sq.park);
      const objTxt = (document.getElementById('objText') || {}).textContent || '';
      if (G.interactables.length && G.objPos && !P.locked) { /* an F objective: walk up to it, look at it, press F if it takes focus */
        const o = G.objPos; let dd = Math.hypot(o.x - P.pos.x, o.z - P.pos.z); if (dd > 1.3) await __T.walkTo(o.x, o.z, 4); dd = Math.hypot(o.x - P.pos.x, o.z - P.pos.z);
        const e = P.eyePos || P.pos; P.yaw = Math.atan2(-(o.x - P.pos.x), -(o.z - P.pos.z)); P.pitch = Math.atan2((o.y ?? 0) - (e.y ?? P.pos.y + 1.6), Math.max(0.3, dd));
        for (let i = 0; i < 3; i++) { G.time += 1 / 30; __T.tickFn(1 / 30, 1 / 30); }
        const f = !!G.focusIt; if (f) __T.ev('interact()'); console.log('PROBE use ' + objTxt + ' dist ' + dd.toFixed(2) + ' focus ' + f + ' P ' + P.pos.toArray().map((v) => v.toFixed(1)) + ' obj ' + [o.x, o.y, o.z].map((v) => (+v).toFixed(1)));
        for (let i = 0; i < 60; i++) { G.time += 1 / 30; P.hp = 100; P.god = true; __T.tickFn(1 / 30, 1 / 30); if (i % 4 === 0) await null; } }
      if (G.focusIt && /기폭/.test(G.focusIt.label)) { console.log('PROBE press ' + G.focusIt.label); __T.ev('interact()'); }
      const tgt = L && L.alive ? L.pos : (G.objPos || P.pos); const d = Math.hypot(tgt.x - P.pos.x, tgt.z - P.pos.z);
      if (d > 3.5) await __T.walkTo(tgt.x + (P.pos.x - tgt.x) / d * 2.5, tgt.z + (P.pos.z - tgt.z) / d * 2.5, 3); else { for (let i = 0; i < 90; i++) { G.time += 1 / 30; P.hp = 100; P.god = true; __T.tickFn(1 / 30, 1 / 30); if (i % 4 === 0) await null; } }
      return JSON.stringify({ t: G.time | 0, ph: G.phaseI, mode: G.mode, obj: (document.getElementById('objText') || {}).textContent, P: P.pos.toArray().map((v) => +v.toFixed(1)), L: L ? L.pos.toArray().map((v) => +v.toFixed(1)) : null, en: __T.aliveEnemies().length, sub: (document.getElementById('subtitle') || {}).textContent?.slice(0, 30) }); }, ph0);
    console.log(st); if (!st.includes('"mode":"play"') || JSON.parse(st).ph > ph0 + (+(process.env.MORE || 0))) break; }
  await browser.close(); })();
