window.__perf = (tag) => { const q0 = SET.quality; SET.quality = 'ultra'; applyQuality(); const gl = renderer.getContext(), px = new Uint8Array(4); renderer.info.autoReset = false;
  for (let i = 0; i < 3; i++) renderFrame(true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  renderer.info.reset(); const t0 = performance.now(); const N = 10; for (let i = 0; i < N; i++) renderFrame(true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = (performance.now() - t0) / N;
  const r = renderer.info.render; let sh = 0; scene.traverse((o) => { if (o.visible && o.castShadow && (o.isMesh || o.isInstancedMesh)) sh++; }); let objs = 0; scene.traverse(() => objs++);
  console.log('PROBE perf', tag, 'ms', ms.toFixed(1), 'calls', Math.round(r.calls / N), 'tris', Math.round(r.triangles / N / 1000) + 'k', 'objs', objs, 'shadowCasters', sh, 'veh', G.vehicles.length, 'act', G.actors.length, 'z', P.pos.z.toFixed(0));
  renderer.info.autoReset = true; SET.quality = q0; applyQuality(); };
