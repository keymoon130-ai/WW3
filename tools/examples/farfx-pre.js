/* PRE (5단계): fixed far flashes for an old/new comparison — once, 4 s in, a row of the same additive bursts ambientBattle makes
   (and a far tracer) at 120 / 250 / 400 / 600 / 900 m ahead of the camera, left to burn (no motion), so both builds draw the same */
(() => { let done = false; G.updaters.push(() => { if (done || G.time < 4) return; done = true; const f = v3(); camera.getWorldDirection(f); f.y = 0; f.normalize(); const r = v3(-f.z, 0, f.x);
  [120, 250, 400, 600, 900].forEach((d, i) => { const p = camera.position.clone().addScaledVector(f, d).addScaledVector(r, (i - 2) * d * 0.12); p.y = G.groundAt(p.x, p.z) + 6;
    for (let k = 0; k < 3; k++) particle({ add: true, x: p.x, y: p.y + 5, z: p.z, life: 999, size: 30, alpha: 0.8, color: [1, 0.6, 0.3], drag: 0 });
    const q = p.clone(); q.y += 60; for (let k = 0; k < 4; k++) tracer(p.clone().add(v3(0, k * 3, 0)), q.clone().addScaledVector(r, 40), [1, 0.75, 0.4], 0.001); });
  window.__fx = G.time; }); })();
