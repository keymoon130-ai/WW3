/* 남쪽으로 용산역 roof (PH=4): no bot. Wait for a tank to stop on the station front, aim at it with the Javelin held up, let it lock, fire;
   PROBE the missile's climb and dive and whether the tank dies. SHOT=1 also takes pictures of the sight and the dive */
const path = require('path'); const { open, start } = require('../_launch.cjs');
(async () => {
  const { browser, page } = await open(); page.on('pageerror', (e) => console.log('PAGEERR', e.message)); page.on('console', (m) => { if (m.text().startsWith('PROBE')) console.log(m.text()); });
  await start(page, 7, 4);
  const step = (n) => page.evaluate((n) => { for (let i = 0; i < n; i++) { __T.G.time += 1 / 30; __T.tickFn(1 / 30, 1 / 30); } }, n);
  const ev = (c) => page.evaluate((c) => __T.ev(c), c);
  await ev("G.aiOff = false; P.god = true; selectSlot ? 0 : 0");
  let tk = false; for (let k = 0; k < 120 && !tk; k++) { await step(30); tk = await ev("!!(window.__tk = G.vehicles.find((v) => v.team === 'enemy' && v.alive && v.type === 'tank' && v.pi >= v.path.length - 1))"); }
  console.log('tank stopped', tk, await ev("window.__tk && [__tk.pos.x|0, __tk.pos.z|0, curId()].join(' ')"));
  if (!tk) { await browser.close(); return; }
  await ev("P.pos.set(-140, 34, -1660);"); await step(2);
  await ev("giveWeapon('atgm'); P.cur = P.weapons.indexOf('atgm'); MS.r = true; P.adsOn = true;");
  for (let k = 0; k < 40; k++) { await ev("{ const d = __tk.pos.clone().add(v3(0,1.2,0)).sub(camera.position); P.yaw = Math.atan2(-d.x, -d.z); P.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }"); await step(3); }
  console.log('lock', await ev("[MS.r, P.switchT, P.reloadT, P.sprinting, (P.ammo.atgm||{}).mag, G.cut, P.frozen, curId(), P.ads.toFixed(2), (P.lockT||0).toFixed(2), !!P.lockTgt].join(' ')"));
  if (process.env.SHOT) { await page.evaluate(() => { __T.G.paused = true; }); await page.waitForTimeout(600); await page.screenshot({ path: path.resolve(__dirname, '../../shots/m7j_sight.png') }); await page.evaluate(() => { __T.G.paused = false; }); }
  await ev("{ const d = v3(); camera.getWorldDirection(d); fireJavelin(d, camera.position.clone()); MS.r = false; }");
  let maxY = 0; for (let k = 0; k < 400; k++) { await step(1); const r = await ev("(() => { const m = G.projs.find((p) => p.kind === 'missile' && p.alive); return m ? [m.pos.x.toFixed(0), m.pos.y.toFixed(1), m.pos.z.toFixed(0), m.vel.length().toFixed(0)].join(' ') : null; })()");
    if (!r) { console.log('end after', k, globalThis.__last); break; } globalThis.__last = r; const y = +r.split(' ')[1]; if (y > maxY) maxY = y; if (k % 10 === 0) console.log('m', k, r);
    if (process.env.SHOT && k === 60) { await ev("window.__oc = G.cut; G.cut = { pos: P.pos.clone().add(v3(0, 6, 0)), look: G.projs.find((p) => p.kind === 'missile').pos.clone(), fov: 55, roll: 0, skippable: false }"); await step(1); await page.evaluate(() => { __T.G.paused = true; }); await page.waitForTimeout(600); await page.screenshot({ path: path.resolve(__dirname, '../../shots/m7j_fly.png') }); await page.evaluate(() => { __T.G.paused = false; }); await ev("G.cut = window.__oc"); } }
  console.log('hit', await ev("(() => { const p = v3(-11, 4, -1653); const c = G.colliders.filter((c) => p.x > c.min.x - 2 && p.x < c.max.x + 2 && p.z > c.min.z - 2 && p.z < c.max.z + 2 && c.max.y > 2).map((c) => [c.min.x, c.min.y, c.min.z, c.max.x, c.max.y, c.max.z].map((v) => v.toFixed(1)).join(',')); const vs = G.vehicles.filter((v) => v.pos.distanceTo(p) < 12).map((v) => v.type + (v.alive ? '' : '(dead)') + ' ' + (v.pos.x|0) + ',' + (v.pos.z|0)); return JSON.stringify({ c, vs, groundY: G.groundAt(-11, -1653) }); })()"));
  await step(20); console.log('maxY', maxY, 'tank alive', await ev("__tk.alive"));
  await browser.close();
})();
