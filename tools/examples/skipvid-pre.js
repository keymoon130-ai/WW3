/* PRE for hitch.cjs on a mission with an intro film (남쪽으로 phase 0): the film waits for real time, which the measuring loop never
   gives it, so the film is skipped the way the autopilot skips it (G.testMode while it plays), then the test mode goes off again */
G.updaters.push(() => { if (G.inVideo) { G.testMode = true; return; } if (G.testMode && !window.__vsDone) { G.testMode = false; window.__vsDone = 1; return true; } if (G.time > 30) return true; });
