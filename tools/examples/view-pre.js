/* PRE (5단계): the view state on every change and every 10 s — fog, far plane, section, air flag, shadow box, and how far the
   shadow box centre is from a whole texel across the light (0 = snapped) */
(() => { let tl = -99, key = ''; G.updaters.push(() => {
  const sd = G.env.sunDir || [-0.4, 1, 0.3], L = v3(...sd).normalize(), R = v3(0, 1, 0).cross(L).normalize(), U = L.clone().cross(R).normalize(), tx = 2 * VIEW.box / sun.shadow.mapSize.x;
  const c = sun.target.position, fr = (x) => Math.abs(x - Math.round(x)), snap = Math.max(fr(c.dot(R) / tx), fr(c.dot(U) / tx));
  const k = VIEW.kind + VIEW.air; if (k === key && G.time - tl < 10) return; key = k; tl = G.time;
  console.log('PROBE VIEW t ' + G.time.toFixed(0) + ' ph ' + G.phaseI + ' fog ' + scene.fog.density.toFixed(5) + ' far ' + camera.far.toFixed(0) + ' kind ' + VIEW.kind + ' air ' + VIEW.air + ' box ' + VIEW.box.toFixed(0) + ' camY ' + camera.position.y.toFixed(0) + ' snapErr ' + snap.toFixed(3)); }); })();
