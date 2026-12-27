/* ======================= A WAY ROUND =======================
   The squad walked in straight lines: with a wall between a man and his place he pushed at it, gave up, and spoke his next line from the corridor.
   wayTo(a, gx, gz, dt) gives the next point to walk to when the straight walk is blocked (null: go straight). The search is a grid of 0.4 m steps,
   a couple of hundred of them a frame, so nothing stalls */
const WAY_N = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], WAY_C = 0.4, _wp = v3();
function wayFind(x, y, z, gx, gz) { const s = { x, z, gx, gz, seen: new Map(), heap: [], n: 0, best: null, done: false }; const h = Math.hypot(gx - x, gz - z), a = { i: 0, j: 0, y, g: 0, h, f: h * 1.4, up: null }; s.seen.set(0, a); s.heap.push(a); s.best = a; return s; }
function wayHeapIn(H, a) { let i = H.push(a) - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p].f <= a.f) break; H[i] = H[p]; i = p; } H[i] = a; }
function wayHeapOut(H) { const top = H[0], a = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1].f < H[c].f) c++; if (H[c].f >= a.f) break; H[i] = H[c]; i = c; } H[i] = a; } return top; }
function wayStep(s, max) {
  for (let k = 0; k < max; k++) {
    if (!s.heap.length || s.n > 5200 || s.best.h < 0.6) { s.done = true; return; }
    const a = wayHeapOut(s.heap); if (a.shut) continue; a.shut = true; s.n++; const x = s.x + a.i * WAY_C, z = s.z + a.j * WAY_C;
    for (const [di, dj] of WAY_N) { const i = a.i + di, j = a.j + dj; if (Math.abs(i) > 90 || Math.abs(j) > 90) continue; const key = i + j * 1000, l = di && dj ? 1.4142 : 1, g = a.g + l * WAY_C, o = s.seen.get(key); if (o && (o.shut || o.g <= g)) continue;
      if (a.up && !probeFree(_wp.set(x, a.y, z), di / l, dj / l, l * WAY_C, a.y)) continue; const nx = s.x + i * WAY_C, nz = s.z + j * WAY_C, y = floorAt(nx, nz, a.y); if (Math.abs(y - a.y) > 0.7) continue;
      const h = Math.hypot(s.gx - nx, s.gz - nz), b = { i, j, y, g, h, f: g + h * 1.4, up: a }; s.seen.set(key, b); wayHeapIn(s.heap, b); if (h < s.best.h) s.best = b; }
  }
}
function wayTo(a, gx, gz, dt) {
  const W = a.way || (a.way = { t: 0, wait: 0, p: null, i: 0, s: null, gx: 1e9, gz: 1e9, free: true }), dx = gx - a.pos.x, dz = gz - a.pos.z, d = Math.hypot(dx, dz); if (d < 0.9) { W.p = W.s = null; return null; }
  W.t -= dt; W.wait -= dt; const look = W.t <= 0; if (look) { W.t = 0.3; W.free = probeFree(a.pos, dx / d, dz / d, Math.min(d, 7), a.pos.y); if (W.free && d <= 7) W.p = W.s = null; }
  if (W.free && !W.p) { W.s = null; return null; }
  if (!W.s && W.wait <= 0 && (!W.p || Math.hypot(gx - W.gx, gz - W.gz) > 2)) { W.s = wayFind(a.pos.x, a.pos.y, a.pos.z, gx, gz); W.gx = gx; W.gz = gz; W.wait = 1.2; }
  if (W.s) { wayStep(W.s, 160); if (W.s.done) { const L = []; for (let q = W.s.best; q; q = q.up) L.unshift([W.s.x + q.i * WAY_C, W.s.z + q.j * WAY_C]); W.p = W.s.best.h < d - 1 ? L : null; W.i = 1; W.s = null; if (!W.p) W.wait = 3; } }
  const p = W.p; if (!p) return null; while (W.i < p.length && Math.hypot(p[W.i][0] - a.pos.x, p[W.i][1] - a.pos.z) < 0.45) W.i++;
  if (look) for (let k = Math.min(W.i + 12, p.length - 1); k > W.i; k -= 2) { const ex = p[k][0] - a.pos.x, ez = p[k][1] - a.pos.z, l = Math.hypot(ex, ez); if (l > 0.1 && probeFree(a.pos, ex / l, ez / l, l, a.pos.y)) { W.i = k; break; } }
  if (W.i >= p.length) { W.p = null; W.t = 0; return null; } return p[W.i];
}
/* he fell behind and nobody can see him: he makes up the ground at a dead run */
const catchUp = (a, d, sp) => d > 15 && a.name && hiddenFromView(a.pos) ? Math.max(sp, 10.5) : d > 9 ? Math.max(sp, 6.6) : sp;
/* inside a building of several floors (G.indoor): a man left far behind, or on another floor and out of sight, takes up again on the private's own
   footsteps, never at a spot picked off the map (that may be inside a wall, or a storey down) */
function indoorCatch(a, d) {
  if (!a.hero || (d < 26 && !(d > 9 && Math.abs(a.pos.y - P.pos.y) > 3.4)) || !hiddenFromView(a.pos)) { a.lostT = 0; return; }
  a.lostT = (a.lostT || 0) + 1; if (a.lostT < 90) return; const t = trailPoint(9 + ((a.follow && a.follow.back) || 0)); if (!t || !hiddenFromView(v3(t.x, t.y, t.z))) return;
  a.pos.set(t.x, floorAt(t.x, t.z, t.y + 0.1), t.z); a.lastPos.copy(a.pos); a.way = null; a.trail = [a.pos.clone()]; a.lostT = 0;
}
/* a storey apart, a place on the map says nothing (the flights of a stairwell lie on top of each other): he climbs in the private's footsteps */
function indoorStep(a) {
  const T = G.trail || [], dy = Math.abs(a.pos.y - P.pos.y); if (dy < (a.stepTo ? 0.5 : 1.7) || T.length < 3) return null; let b = -1, bd = 9; for (let i = T.length - 1; i >= 0; i--) { const t = T[i], d = Math.hypot(t.x - a.pos.x, (t.y - a.pos.y) * 2.5, t.z - a.pos.z); if (d < bd) { bd = d; b = i; } }
  if (b < 0) return null; let k = b; while (k < T.length - 1 && Math.hypot(T[k].x - a.pos.x, T[k].z - a.pos.z) < 0.9) k++; const t = T[k]; return Math.hypot(t.x - a.pos.x, t.z - a.pos.z) < 0.5 ? null : [t.x, t.z];
}
