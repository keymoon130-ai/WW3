/* ---------------- the height map of everything that stands (9-4 step 7) ----------------
   One 6 m cell holds the top of whatever stands in it: buildings and other solid boxes (static colliders), the dummy blocks that fill
   the city's far edge (no colliders, G.m10FillBoxes), tall static meshes with no collider (G.skyStatic, kept by mergeStatic) — and,
   apart, the highest ground in the cell (G.groundAt, hills and mountains). Built lazily in 384 m tiles the first time something asks;
   a tile is dropped and rebuilt when a collider in it is added, removed or moved (a span falling, a building coming down).
   skyTop(x, z, r): the highest of all of it within r; skyB / skyG: buildings only / ground only. hgTop reads this now. */
const SKY = { S: 6, T: 64, tok: -1, tiles: new Map(), tmp: [] };
function skyReset() { if (SKY.tok === G.token) return; SKY.tok = G.token; SKY.tiles = new Map(); }
function skyTile(ti, tj) {
  skyReset(); const k = ti * 100003 + tj; let t = SKY.tiles.get(k); if (t) return t;
  const S = SKY.S, T = SKY.T, x0 = ti * T * S, z0 = tj * T * S, B = new Float32Array(T * T).fill(-1e9), Gd = new Float32Array(T * T);
  const put = (ax, bx, az, bz, top) => { const i0 = Math.max(0, Math.floor((ax - x0) / S)), i1 = Math.min(T - 1, Math.floor((bx - x0) / S)), j0 = Math.max(0, Math.floor((az - z0) / S)), j1 = Math.min(T - 1, Math.floor((bz - z0) / S));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = j * T + i; if (B[q] < top) B[q] = top; } };
  if (G.colliders) for (const c of colsIn(x0, z0, x0 + T * S, z0 + T * S, SKY.tmp)) if (c.max.x > x0 && c.min.x < x0 + T * S && c.max.z > z0 && c.min.z < z0 + T * S) put(c.min.x, c.max.x, c.min.z, c.max.z, c.max.y);
  for (const f of G.m10FillBoxes || []) if (f[1] > x0 && f[0] < x0 + T * S && f[3] > z0 && f[2] < z0 + T * S) put(f[0], f[1], f[2], f[3], f[4]);
  for (const f of G.skyStatic || []) if (f[1] > x0 && f[0] < x0 + T * S && f[3] > z0 && f[2] < z0 + T * S) put(f[0], f[1], f[2], f[3], f[4]);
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
