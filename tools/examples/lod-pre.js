/* PRE (4단계): soldier LOD check — every 10 s: Actors by level (full / reduced / no shadow / instanced), instanced draws, and any
   frame where a man is drawn twice (model visible and an instance) or not at all (both hidden while alive and in the world) */
(() => { let tl = G.time, dbl = 0, none = 0; G.updaters.push(() => { for (const a of G.actors) { if (!a.alive || a.m.root.parent !== G.world) continue; if (a._inst && a.m.root.visible) dbl++; }
  if (G.time - tl > 10) { tl = G.time; const c = [0, 0, 0, 0]; for (const a of G.actors) if (a.alive) c[a._inst ? 3 : a.m.lod || 0]++;
    console.log('PROBE LOD full ' + c[0] + ' reduced ' + c[1] + ' noShadow ' + c[2] + ' instanced ' + c[3] + ' | drawnTwice ' + dbl + ' | instDraws ' + [...BG.batches.values()].reduce((s, b) => s + b.meshes.length, 0)); } }); })();
