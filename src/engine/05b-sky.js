/* ---------------- the height map of everything that stands (9-4 step 7) ----------------
   One 6 m cell holds the top of whatever stands in it: buildings and other solid boxes (static colliders), the dummy blocks that fill
   the city's far edge (no colliders, G.m10FillBoxes), tall static meshes with no collider (G.skyStatic, kept by mergeStatic) — and,
   apart, the highest ground in the cell (G.groundAt, hills and mountains). Built lazily in 384 m tiles the first time something asks;
   a tile is dropped and rebuilt when a collider in it is added, removed or moved (a span falling, a building coming down).
   skyTop(x, z, r): the highest of all of it within r; skyB / skyG: buildings only / ground only. hgTop reads this now. */
const SKY = { S: 6, T: 64, tok: -1, tiles: new Map(), tmp: [] };
function skyReset() { if (SKY.tok === G.token) return; SKY.tok = G.token; SKY.tiles = new Map(); }
/* a turned block: the cells its real footprint (a convex quad) touches — a cell counts if its centre is within half a cell's diagonal
   of every side (1.5 m: the cells are 6 m and the aircraft keeps its own 3 m besides; a half-cell margin closed 세종대로 to it), and its upright box's corners out in the street are not marked */
function skyPutPoly(B, x0, z0, f) { const S = SKY.S, T = SKY.T, P = f[5], top = f[4], m = 1.5; let ar = 0; for (let k = 0; k < 4; k++) { const a = k * 2, b = ((k + 1) % 4) * 2; ar += P[a] * P[b + 1] - P[b] * P[a + 1]; } const sg = ar > 0 ? 1 : -1;
  const i0 = Math.max(0, Math.floor((f[0] - x0) / S)), i1 = Math.min(T - 1, Math.floor((f[1] - x0) / S)), j0 = Math.max(0, Math.floor((f[2] - z0) / S)), j1 = Math.min(T - 1, Math.floor((f[3] - z0) / S));
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const cx = x0 + (i + 0.5) * S, cz = z0 + (j + 0.5) * S; let ok = true;
    for (let k = 0; k < 4 && ok; k++) { const a = k * 2, b = ((k + 1) % 4) * 2, ex = P[b] - P[a], ez = P[b + 1] - P[a + 1], L = Math.hypot(ex, ez) || 1; if (sg * (ex * (cz - P[a + 1]) - ez * (cx - P[a])) / L < -m) ok = false; }
    if (ok) { const q = j * T + i; if (B[q] < top) B[q] = top; } }
  /* a thin one (a 2 m wall) may hold no cell centre: the cells under its corners and middle always count */
  for (let k = 0; k <= 4; k++) { const x = k < 4 ? P[k * 2] : (P[0] + P[2] + P[4] + P[6]) / 4, z = k < 4 ? P[k * 2 + 1] : (P[1] + P[3] + P[5] + P[7]) / 4, i = Math.floor((x - x0) / S), j = Math.floor((z - z0) / S); if (i >= 0 && i < T && j >= 0 && j < T) { const q = j * T + i; if (B[q] < top) B[q] = top; } } }
function skyTile(ti, tj) {
  skyReset(); const k = ti * 100003 + tj; let t = SKY.tiles.get(k); if (t) return t;
  const S = SKY.S, T = SKY.T, x0 = ti * T * S, z0 = tj * T * S, B = new Float32Array(T * T).fill(-1e9), Gd = new Float32Array(T * T);
  const put = (ax, bx, az, bz, top) => { const i0 = Math.max(0, Math.floor((ax - x0) / S)), i1 = Math.min(T - 1, Math.floor((bx - x0) / S)), j0 = Math.max(0, Math.floor((az - z0) / S)), j1 = Math.min(T - 1, Math.floor((bz - z0) / S));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = j * T + i; if (B[q] < top) B[q] = top; } };
  if (G.colliders) for (const c of colsIn(x0, z0, x0 + T * S, z0 + T * S, SKY.tmp)) if (c.max.x > x0 && c.min.x < x0 + T * S && c.max.z > z0 && c.min.z < z0 + T * S) put(c.min.x, c.max.x, c.min.z, c.max.z, c.max.y);
  for (const f of G.m10FillBoxes || []) if (f[1] > x0 && f[0] < x0 + T * S && f[3] > z0 && f[2] < z0 + T * S) put(f[0], f[1], f[2], f[3], f[4]);
  for (const f of G.skyStatic || []) if (f[1] > x0 && f[0] < x0 + T * S && f[3] > z0 && f[2] < z0 + T * S) { if (f[5]) skyPutPoly(B, x0, z0, f); else put(f[0], f[1], f[2], f[3], f[4]); }
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const cx = x0 + i * S, cz = z0 + j * S; let m = -1e9;
    for (const [u, v] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { const y = G.groundAt ? G.groundAt(cx + u, cz + v) : 0; if (y > m) m = y; } Gd[j * T + i] = m; }
  t = { B, G: Gd }; SKY.tiles.set(k, t); return t;
}
function skyCells(x, z, r, fn) {
  const S = SKY.S, T = SKY.T, i0 = Math.floor((x - r) / S), i1 = Math.floor((x + r) / S), j0 = Math.floor((z - r) / S), j1 = Math.floor((z + r) / S);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (r > S) { const dx = Math.max(i * S - x, 0, x - (i + 1) * S), dz = Math.max(j * S - z, 0, z - (j + 1) * S); if (dx * dx + dz * dz > r * r) continue; } /* a circle, not its square: the corners reached 1.4 times as far */ const ti = Math.floor(i / T), tj = Math.floor(j / T), t = skyTile(ti, tj), q = (j - tj * T) * T + (i - ti * T); fn(t.B[q], t.G[q]); }
}
function skyTop(x, z, r = 0) { let m = -1e9; skyCells(x, z, r, (b, g) => { if (b > m) m = b; if (g > m) m = g; }); return m; }
function skyB(x, z, r = 0) { let m = -1e9; skyCells(x, z, r, (b) => { if (b > m) m = b; }); return m; }
function skyG(x, z, r = 0) { let m = -1e9; skyCells(x, z, r, (b, g) => { if (g > m) m = g; }); return m; }
/* a collider came, went or moved: the tiles under it are built again when next asked */
function skyDirty(c) { if (SKY.tok !== G.token || !c) return; const S = SKY.S * SKY.T;
  for (let i = Math.floor(c.min.x / S); i <= Math.floor(c.max.x / S); i++) for (let j = Math.floor(c.min.z / S); j <= Math.floor(c.max.z / S); j++) SKY.tiles.delete(i * 100003 + j); }
