/* How much of the sky war a player looking ahead actually sees.
   Every 0.25 s of game time the camera is put at the private's eye looking level toward the front (the battle zone's, or the way he
   faces) and every sky-war thing is tested: aircraft that are not mission vehicles (jets, helicopters, transports), falling wreckage,
   and fresh puffs (under 2.5 s old: a missile's trail, a contrail being laid, a flak burst, a kill). One counts when it is on the
   screen, no building (collider) is in the line to it, and the fog it takes (as its own material takes it) is under 50 %.
   Prints the share of samples with something in sight (target 40 %+), by kind, and the events the scheduler fired.
   QUALITY=high MI=m7 PH=0 SEC=120 ZONE=sejong [FILE=WW3_old.html] [SHOTS=1] node tools/examples/sky-vis.cjs */
const { open, start } = require('../_launch.cjs'); const fs = require('fs'), path = require('path');
const SEC = +(process.env.SEC || 120), ZONE = process.env.ZONE || 'sejong', SHOTS = !!process.env.SHOTS;
(async () => {
  const { browser, page } = await open();
  /* tag every aircraft model made from here on (pooled ones keep the tag) */
  await page.evaluate(() => __T.ev(`(() => { window.__skyAir = 0; for (const n of ['makeJetMesh', 'makeHeliMesh', 'makeTransportMesh', 'makeOsprey']) { try { const f0 = eval(n); if (typeof f0 !== 'function') continue;
    eval(n + ' = function (...a) { const m = f0.apply(this, a); if (m && m.root) m.root.userData.skyAir = 1; return m; }'); window.__skyAir++; } catch (e) {} } })()`));
  await start(page, process.env.MI || 'm7', +(process.env.PH || 0));
  const out = await page.evaluate(([SEC, ZONE, SHOTS]) => __T.ev(`(async () => { try {
    G.testMode = false; const evs = []; for (const k of Object.keys(SKYEV)) { const f = SKYEV[k]; SKYEV[k] = function (...a) { const q = performance.now(); const r = f.apply(this, a); evs.push([k, +G.time.toFixed(1), +(performance.now() - q).toFixed(1)]); return r; }; }
    const fr = new THREE.Frustum(), M4 = new THREE.Matrix4(), v = new THREE.Vector3(), d = new THREE.Vector3(), e = new THREE.Vector3();
    const kAir = () => (typeof SKYFOG !== 'undefined' ? SKYFOG.air : 1);
    let n = 0, seen = 0; const by = { air: 0, debris: 0, puff: 0 }, runs = []; let run = 0, t0 = null, ticks = 0, shots = [];
    const fogOf = (dist, k) => { const D = (scene.fog && scene.fog.density) || 0; const x = dist * D * k; return 1 - Math.exp(-x * x); };
    const sees = (p, k) => { v.copy(p).project(camera); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return false; const dist = p.distanceTo(camera.position); if (fogOf(dist, k) >= 0.5) return false;
      d.subVectors(p, camera.position).normalize(); const r = rayWorld(camera.position, d, dist - 4, false, null); return !r.c; };
    while (true) {
      const h = skyGet('${ZONE}'); if (h && h.on && t0 === null) t0 = G.time; if (t0 !== null && (G.time - t0 > ${SEC} || !h || !h.on)) break; if (G.mode !== 'play') break; if (t0 === null && G.time > 600) break;
      if (t0 === null) { await __T.auto(15); G.testMode = false; continue; } /* the bot takes the mission up to the sky war */
      G.time += 1 / 30; P.hp = 100; tick(1 / 30, 1 / 30); if (++ticks % 6 === 0) await null; if (ticks % 8) continue;
      /* the private's eye, level, toward the front */
      const cp = camera.position.clone(), cq = camera.quaternion.clone(); const F = skyFrame(h); camera.position.set(P.pos.x, P.pos.y + 1.62, P.pos.z);
      camera.lookAt(e.set(P.pos.x + F.f.x * 100, P.pos.y + 1.62, P.pos.z + F.f.z * 100)); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      let any = false; const hit = { air: false, debris: false, puff: false };
      for (const o of G.world.children) { if (!o.userData.skyAir || !o.visible || G.vehicles.some((q) => q.m && q.m.root === o)) continue; if (sees(o.position, kAir())) { hit.air = true; break; } }
      if (typeof SKYDEB !== 'undefined' && SKYDEB.tok === G.token) for (const q of SKYDEB.list) if (sees(q.mesh.position, kAir())) { hit.debris = true; break; }
      if (typeof SKYTR !== 'undefined' && SKYTR.tok === G.token && SKYTR.pts) { const T = SKYTR, kp = T.pts.material.uniforms.uFogD.value / Math.max(1e-6, (scene.fog && scene.fog.density) || 1e-6); let tried = 0;
        for (let i = 0; i < T.N && tried < 400; i++) { const age = G.time - T.aT[i * 4], life = T.aT[i * 4 + 1]; if (life <= 0 || age < 0 || age > 2.5 || T.aC[i * 4 + 3] < 0.1) continue; tried++;
          if (sees(e.set(T.aP[i * 3], T.aP[i * 3 + 1], T.aP[i * 3 + 2]), kp)) { hit.puff = true; break; } } }
      any = hit.air || hit.debris || hit.puff; n++; if (any) { seen++; run++; } else if (run) { runs.push(run * 8 / 30); run = 0; } for (const k in hit) if (hit[k]) by[k]++;
      if (${SHOTS} && any && hit.air && shots.length < 3 && (!shots.length || G.time - t0 - shots[shots.length - 1][1] > 10)) { renderFrame(true); shots.push([renderer.domElement.toDataURL('image/jpeg', 0.9), +(G.time - t0).toFixed(1)]); }
      camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld(); }
    if (run) runs.push(run * 8 / 30); runs.sort((a, b) => a - b);
    return { samples: n, secs: n * 8 / 30, visiblePct: +(100 * seen / Math.max(1, n)).toFixed(1), byKindPct: Object.fromEntries(Object.entries(by).map(([k, c]) => [k, +(100 * c / Math.max(1, n)).toFixed(1)])),
      said: [...((skyGet('${ZONE}') || {}).said || [])], sightRuns: runs.length, runMedianS: +(runs[runs.length >> 1] || 0).toFixed(2), runMaxS: +(runs[runs.length - 1] || 0).toFixed(2), events: evs, shots }; } catch (e) { return { err: e.stack }; } })()`), [SEC, ZONE, SHOTS ? 1 : 0]);
  if (out.err) { console.log(out.err); await browser.close(); process.exit(1); }
  const dir = path.join(__dirname, '..', '..', 'shots'); fs.mkdirSync(dir, { recursive: true });
  (out.shots || []).forEach(([u, t], i) => fs.writeFileSync(path.join(dir, `skyvis_${(process.env.FILE || 'WW3.html').replace('.html', '')}_${i}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
  const shotT = (out.shots || []).map((s) => s[1]); delete out.shots; out.shotT = shotT;
  const gaps = out.events.map((e, i, a) => (i ? +(e[1] - a[i - 1][1]).toFixed(1) : null)).filter((x) => x !== null);
  console.log('SKYVIS ' + JSON.stringify(Object.assign(out, { gapMean: gaps.length ? +(gaps.reduce((s, x) => s + x, 0) / gaps.length).toFixed(1) : null })));
  await browser.close();
})();
