/* ---------------- game state ---------------- */
const G = {
  mode: 'menu', paused: false, time: 0, timeScale: 1, token: 0,
  world: null, staticRoot: null,
  colliders: [], dyn: [], covers: [],
  actors: [], vehicles: [], projs: [], props: [], emitters: [], updaters: [], interactables: [],
  waiters: [], conds: [],
  env: {}, mission: null, phaseI: 0,
  groundAt: () => 0, waterY: -999,
  stats: { kills: 0, heads: 0, shots: 0, hits: 0, t0: 0 },
  cut: null, shake: 0, objPos: null,
};
function newWorld() {
  if (typeof stopAllSounds === 'function') stopAllSounds(); // the last run's engines and rotors do not carry over
  if (G.world) {
    /* what only this world used goes back to the driver: its shapes, and the pictures drawn for it (signs, boards). Shared ones stay */
    const kept = new Set(); for (const m of Object.values(MATS)) if (m && m.isMaterial) for (const k in m) if (m[k] && m[k].isTexture) kept.add(m[k]);
    for (const t of Object.values(TX)) if (t && t.isTexture) kept.add(t);
    const gone = new Set(), once = new Set(); G.world.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) if (m && !once.has(m)) { once.add(m); for (const k in m) if (m[k] && m[k].isTexture && !kept.has(m[k])) gone.add(m[k]); } });
    for (const t of gone) t.dispose();
    scene.remove(G.world);
  }
  G.world = new THREE.Group(); scene.add(G.world); lampLight.intensity = 0;
  G.staticRoot = new THREE.Group(); G.world.add(G.staticRoot);
  cgReset();
  renderer.shadowMap.autoUpdate = true; /* a mission left in mid-room (잠룡) must not leave the next one with frozen shadows */
  Object.assign(G, { hgFoot: null, afterFuse: null, keepIn: null, samT: null, colliders: [], dyn: [], covers: [], actors: [], vehicles: [], projs: [], props: [], emitters: [], updaters: [], interactables: [], groundAt: () => 0, waterY: -999, noWade: false, botLow: false, pyGun: null, objPos: null, m10FillGrid: null, m10FillBoxes: null, skyStatic: [] });
  clearParticles();
}

/* colliders */
/* The static colliders (G.colliders) also live in a spatial hash of CG.S m square cells on x/z, so a query looks only at the cells
   near it (a ray walks only the cells it passes through) instead of every box in the map. G.colliders stays the list of record, in
   insertion order; change it only through addCollider / removeCollider / colliderMoved (a box whose min/max were edited in place).
   A box over CG.big cells (ground slabs, sea walls) sits in CG.big and is looked at by every query. G.dyn (vehicle hulls, a few
   dozen, moving every frame) is still searched in full. cgSync() catches anything that edits G.colliders behind our back: it
   rebuilds the grid and says so (PROBE GRIDSYNC) so the place can be found and routed through these functions */
const CG = { S: 12, cells: new Map(), big: [], arr: null, len: 0, q: 0, id: 0, bigN: 400 };
const cgK = (i, j) => (i + 32768) * 65536 + (j + 32768);
function cgReset() { CG.cells = new Map(); CG.big = []; CG.arr = null; CG.len = 0; }
function cgIns(c) {
  const S = CG.S, i0 = Math.floor((c.min.x - 0.01) / S), i1 = Math.floor((c.max.x + 0.01) / S), j0 = Math.floor((c.min.z - 0.01) / S), j1 = Math.floor((c.max.z + 0.01) / S);
  if (!(i1 - i0 < 5000 && j1 - j0 < 5000) || (i1 - i0 + 1) * (j1 - j0 + 1) > CG.bigN) { c._cg = 'big'; CG.big.push(c); return; }
  c._cg = [i0, i1, j0, j1]; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = cgK(i, j); let L = CG.cells.get(k); if (!L) CG.cells.set(k, (L = [])); L.push(c); }
}
function cgDel(c) {
  const g = c._cg; if (!g) return; c._cg = null;
  if (g === 'big') { const i = CG.big.indexOf(c); if (i >= 0) CG.big.splice(i, 1); return; }
  for (let i = g[0]; i <= g[1]; i++) for (let j = g[2]; j <= g[3]; j++) { const L = CG.cells.get(cgK(i, j)); if (!L) continue; const k = L.indexOf(c); if (k >= 0) { L[k] = L[L.length - 1]; L.pop(); } }
}
function cgSync() {
  if (G.colliders === CG.arr && G.colliders.length === CG.len) return;
  if (CG.arr === G.colliders) console.log('PROBE GRIDSYNC G.colliders changed outside addCollider/removeCollider (' + CG.len + ' -> ' + G.colliders.length + ')');
  SKY.tiles = new Map(); CG.cells = new Map(); CG.big = []; for (const c of G.colliders) { c._cg = null; if (!c._id) c._id = ++CG.id; cgIns(c); } CG.arr = G.colliders; CG.len = G.colliders.length;
}
function addCollider(minX, minY, minZ, maxX, maxY, maxZ, o = {}) {
  const c = { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ }, bullet: o.bullet ?? true, move: o.move ?? true, ref: o.ref || null, _id: ++CG.id, _cg: null };
  if (o.dyn) { G.dyn.push(c); return c; }
  cgSync(); G.colliders.push(c); cgIns(c); CG.len = G.colliders.length; skyDirty(c); return c;
}
/* take a collider out (static or dynamic): a wall knocked down, a door opened, a span dropped. Returns whether it was there */
function removeCollider(c) {
  if (!c) return false; cgSync(); let i = G.colliders.indexOf(c);
  if (i >= 0) { G.colliders.splice(i, 1); cgDel(c); CG.len = G.colliders.length; skyDirty(c); return true; }
  i = G.dyn.indexOf(c); if (i >= 0) { G.dyn.splice(i, 1); return true; } return false;
}
/* a static collider whose min/max were changed in place (a pier sinking, a span settling): re-file it in the grid */
function colliderMoved(c) { if (!c || !c._cg) return; cgDel(c); cgIns(c); SKY.tiles = new Map(); } /* (old extent unknown here: all tiles rebuilt lazily) */
/* the static colliders whose cells overlap the x/z box (plus the big ones), each once; out is reused by the caller. sorted: in
   G.colliders order, for callers whose result depends on the order boxes are visited in (sequential push-outs) */
function colsIn(x0, z0, x1, z1, out, sorted = false) {
  cgSync(); out.length = 0; const q = ++CG.q, S = CG.S;
  for (const c of CG.big) { c._q = q; out.push(c); }
  const i0 = Math.floor(x0 / S), i1 = Math.floor(x1 / S), j0 = Math.floor(z0 / S), j1 = Math.floor(z1 / S);
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > 4000) { out.length = 0; for (const c of G.colliders) out.push(c); return out; } /* a query the size of the map: the list itself */
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = CG.cells.get(cgK(i, j)); if (!L) continue; for (const c of L) if (c._q !== q) { c._q = q; out.push(c); } }
  if (sorted && out.length > 1) out.sort((a, b) => a._id - b._id);
  return out;
}
function setColliderFromBox(c, cx, cy, cz, hx, hy, hz) { c.min.x = cx - hx; c.min.y = cy - hy; c.min.z = cz - hz; c.max.x = cx + hx; c.max.y = cy + hy; c.max.z = cz + hz; if (c._cg) colliderMoved(c); }

/* box placed with its bottom at y */
function addBox(x, y, z, w, h, d, material, o = {}) {
  const m = new THREE.Mesh(boxGeo(w, h, d, o.tile || 0), material);
  m.position.set(x, y + h / 2, z); m.rotation.y = o.rotY || 0;
  m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true;
  (o.parent || (o.dynamic ? G.world : G.staticRoot)).add(m);
  if (o.collide ?? true) {
    const r = o.rotY || 0; const cs = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r));
    const hw = (w * cs + d * sn) / 2, hd = (w * sn + d * cs) / 2;
    m.userData.col = addCollider(x - hw, y, z - hd, x + hw, y + h, z + hd, o);
  }
  if (o.cover) G.covers.push(v3(x, y, z));
  return m;
}
function addMesh(geo, material, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
  if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
  if (o.scale) m.scale.setScalar(o.scale);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true;
  (o.parent || (o.dynamic ? G.world : G.staticRoot)).add(m); return m;
}

/* merge static geometry per material to cut draw calls */
function mergeStatic() {
  facadeFlush();
  const groups = new Map();
  G.staticRoot.updateMatrixWorld(true);
  G.staticRoot.traverse((o) => {
    if (!o.isMesh) return; if (o.material.vertexColors) { (G.keepMesh ||= []).push(o); return; } /* its colours are its own: kept whole */
    const key = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
    if (!groups.has(key)) groups.set(key, { mat: o.material, cast: o.castShadow, rec: o.receiveShadow, geos: [] });
    let poly = null; { const e = o.matrixWorld.elements, sy = Math.atan2(e[8], e[0]); if (Math.abs(Math.sin(2 * sy)) > 0.05) { /* turned off the axes: its upright box would reach well out past its walls (a 34 deg block on 세종대로 into the road), so the height map keeps its real footprint */
        o.geometry.computeBoundingBox(); const lb = o.geometry.boundingBox, v = new THREE.Vector3(); poly = [];
        for (const [x, z] of [[lb.min.x, lb.min.z], [lb.max.x, lb.min.z], [lb.max.x, lb.max.z], [lb.min.x, lb.max.z]]) { v.set(x, lb.min.y, z).applyMatrix4(o.matrixWorld); poly.push(v.x, v.z); } } }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld); groups.get(key).geos.push(g);
    { g.computeBoundingBox(); const b = g.boundingBox, gy = G.groundAt ? G.groundAt((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2) : 0; /* tall and building-sized: the height map keeps it (sky) */
      if (b.max.y - gy > 5 && b.max.x - b.min.x < 150 && b.max.z - b.min.z < 150 && !o.material.transparent) (G.skyStatic ||= []).push(poly ? [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y, poly] : [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y]); }
    o.geometry.dispose();
  });
  for (const o of G.keepMesh || []) { G.world.attach(o); o.userData.stat = true; o.matrixAutoUpdate = false; o.updateMatrix(); } G.keepMesh = null;
  G.world.remove(G.staticRoot);
  for (const grp of groups.values()) {
    let n = 0; for (const g of grp.geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o3 = 0, o2 = 0;
    for (const g of grp.geos) {
      pos.set(g.attributes.position.array, o3); nor.set(g.attributes.normal.array, o3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o2);
      o3 += g.attributes.position.count * 3; o2 += g.attributes.position.count * 2; g.dispose();
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    bg.computeBoundingSphere();
    const m = new THREE.Mesh(bg, grp.mat); m.castShadow = grp.cast; m.receiveShadow = grp.rec; m.userData.fz = true; G.world.add(m);
  }
  G.staticRoot = new THREE.Group(); G.world.add(G.staticRoot);
}

/* ---------------- collision math ---------------- */
function rayAABB(ox, oy, oz, dx, dy, dz, c, maxT) {
  let tmin = 0, tmax = maxT;
  const bmin = c.min, bmax = c.max;
  for (let a = 0; a < 3; a++) {
    const o = a === 0 ? ox : a === 1 ? oy : oz, d = a === 0 ? dx : a === 1 ? dy : dz;
    const lo = a === 0 ? bmin.x : a === 1 ? bmin.y : bmin.z, hi = a === 0 ? bmax.x : a === 1 ? bmax.y : bmax.z;
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return -1; }
    else { let t1 = (lo - o) / d, t2 = (hi - o) / d; if (t1 > t2) { const s = t1; t1 = t2; t2 = s; } if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2; if (tmin > tmax) return -1; }
  }
  return tmin;
}
function raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
  const lx = cx - ox, ly = cy - oy, lz = cz - oz; const tca = lx * dx + ly * dy + lz * dz; if (tca < 0) return -1;
  const d2 = lx * lx + ly * ly + lz * lz - tca * tca; if (d2 > r * r) return -1; return tca - Math.sqrt(r * r - d2);
}
/* world-only raycast. returns distance to first hit (or maxT) and normal axis */
/* a collider with a shape: people meet its box, shots meet the shape. sh = { e: world to its own metres (matrix elements), box, L: [boxes in its own metres], n: the last hit's normal } */
function rayShape(sh, o, d, maxT) {
  const e = sh.e, ox = e[0] * o.x + e[4] * o.y + e[8] * o.z + e[12], oy = e[1] * o.x + e[5] * o.y + e[9] * o.z + e[13], oz = e[2] * o.x + e[6] * o.y + e[10] * o.z + e[14];
  const dx = e[0] * d.x + e[4] * d.y + e[8] * d.z, dy = e[1] * d.x + e[5] * d.y + e[9] * d.z, dz = e[2] * d.x + e[6] * d.y + e[10] * d.z;
  if (rayAABB(ox, oy, oz, dx, dy, dz, sh.box, maxT) < 0) return -1;
  let best = maxT, hit = null; for (const b of sh.L) { const t = rayAABB(ox, oy, oz, dx, dy, dz, b, best); if (t >= 0 && t < best) { best = t; hit = b; } }
  if (!hit) return -1;
  const x = ox + dx * best, y = oy + dy * best, z = oz + dz * best, w = [x - hit.min.x, hit.max.x - x, y - hit.min.y, hit.max.y - y, z - hit.min.z, hit.max.z - z]; let k = 0; for (let i = 1; i < 6; i++) if (w[i] < w[k]) k = i;
  const a = k >> 1, s = k & 1 ? 1 : -1; sh.n = [e[a] * s, e[a + 4] * s, e[a + 8] * s]; return best;
}
const _hitN = v3(), _rw = { best: 0, c: null, q: 0, skip: null, o: null, d: null };
function rwTest(c) { const R = _rw; c._q = R.q; if (!c.bullet) return; if (R.skip && c.ref && R.skip.includes(c.ref)) return; const o = R.o, d = R.d, t = c.sh ? rayShape(c.sh, o, d, R.best) : rayAABB(o.x, o.y, o.z, d.x, d.y, d.z, c, R.best); if (t >= 0 && t < R.best) { R.best = t; R.c = c; } }
function rayWorld(o, d, maxT, ignoreDyn = false, skip = null) {
  cgSync(); const q = ++CG.q, ox = o.x, oy = o.y, oz = o.z, dx = d.x, dy = d.y, dz = d.z; const R = _rw; R.best = maxT; R.c = null; R.q = q; R.skip = skip; R.o = o; R.d = d;
  for (const c of CG.big) rwTest(c);
  /* walk the cells the ray crosses on x/z (DDA), nearest first; stop once the best hit is nearer than the edge of the cell being searched */
  { const S = CG.S; let i = Math.floor(ox / S), j = Math.floor(oz / S); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) > 1e-9 ? S / Math.abs(dx) : Infinity, tdz = Math.abs(dz) > 1e-9 ? S / Math.abs(dz) : Infinity;
    let tx = Math.abs(dx) > 1e-9 ? ((dx > 0 ? (i + 1) * S - ox : ox - i * S) / Math.abs(dx)) : Infinity, tz = Math.abs(dz) > 1e-9 ? ((dz > 0 ? (j + 1) * S - oz : oz - j * S) / Math.abs(dz)) : Infinity;
    for (let n = 0; n < 4000; n++) { const L = CG.cells.get(cgK(i, j)); if (L) for (const c of L) if (c._q !== q) rwTest(c);
      const tOut = tx < tz ? tx : tz; if (R.best <= tOut || tOut >= maxT) break;
      if (tx < tz) { i += si; tx += tdx; } else { j += sj; tz += tdz; } } }
  if (!ignoreDyn) for (const c of G.dyn) rwTest(c);
  let best = R.best, bestC = R.c; R.skip = null;
  // ground (heightfield) march
  if (d.y < 0 || G.groundAt !== flatGround) {
    const step = 1.5; for (let t = 0; t < best; t += step) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y < G.groundAt(x, z)) { let a = t - step, b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (o.y + d.y * m < G.groundAt(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } best = b; bestC = 'ground'; break; }
    }
  }
  if (bestC && bestC !== 'ground') {
    const px = o.x + d.x * best, py = o.y + d.y * best, pz = o.z + d.z * best; const c = bestC; const e = 0.02;
    _hitN.set(0, 0, 0);
    if (c.sh) _hitN.set(c.sh.n[0], c.sh.n[1], c.sh.n[2]);
    else if (Math.abs(px - c.min.x) < e) _hitN.x = -1; else if (Math.abs(px - c.max.x) < e) _hitN.x = 1;
    else if (Math.abs(pz - c.min.z) < e) _hitN.z = -1; else if (Math.abs(pz - c.max.z) < e) _hitN.z = 1;
    else _hitN.y = 1;
  } else _hitN.set(0, 1, 0);
  return { t: best, c: bestC, n: _hitN };
}
function flatGround() { return 0; }
const _los = v3(), _losd = v3();
function hasLOS(a, b, skip) {
  _losd.subVectors(b, a); const L = _losd.length(); if (L < 0.01) return true; _losd.divideScalar(L);
  const r = rayWorld(a, _losd, L - 0.3, false, skip); return r.c === null;
}

/* circle-vs-AABB slide movement (XZ), returns true if blocked */
const _mcL = [], _pfL = [], _faL = [], _mcLists = [_mcL, null], _pfLists = [_pfL, null], _faLists = [_faL, null];
function moveCircle(pos, dx, dz, rad, feetY, height, maxPush = 0) {
  let blocked = false;
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.25) || 1;
  { const m = rad + (maxPush || rad) + 1.5; colsIn(Math.min(pos.x, pos.x + dx) - m, Math.min(pos.z, pos.z + dz) - m, Math.max(pos.x, pos.x + dx) + m, Math.max(pos.z, pos.z + dz) + m, _mcL, true); }
  _mcLists[1] = G.dyn;
  for (let s = 0; s < steps; s++) {
    pos.x += dx / steps; pos.z += dz / steps;
    for (const L of _mcLists) for (const c of L) {
      if (!c.move) continue;
      if (c.max.y <= feetY + 0.55 || c.min.y >= feetY + height) continue;
      const nx = clamp(pos.x, c.min.x, c.max.x), nz = clamp(pos.z, c.min.z, c.max.z);
      let ddx = pos.x - nx, ddz = pos.z - nz; const d2 = ddx * ddx + ddz * ddz;
      if (d2 < rad * rad) {
        blocked = true;
        if (d2 > 1e-8) { const d = Math.sqrt(d2); let tx = nx + ddx / d * rad, tz = nz + ddz / d * rad; if (maxPush) { const px = tx - pos.x, pz = tz - pos.z, pl2 = Math.hypot(px, pz); if (pl2 > maxPush) { tx = pos.x + px / pl2 * maxPush; tz = pos.z + pz / pl2 * maxPush; } } pos.x = tx; pos.z = tz; }
        else { // inside: push out along the shortest axis (gradually when maxPush is set)
          const pl = pos.x - c.min.x, pr = c.max.x - pos.x, pb = pos.z - c.min.z, pf = c.max.z - pos.z; const m = Math.min(pl, pr, pb, pf);
          const k = maxPush ? Math.min(maxPush, m + rad) : m + rad;
          if (m === pl) pos.x -= k; else if (m === pr) pos.x += k; else if (m === pb) pos.z -= k; else pos.z += k;
        }
      }
    }
  }
  return blocked;
}
/* is a straight walk of length len along dir free of blocking colliders? (checks at knee and chest height) */
function probeFree(pos, dx, dz, len, feetY) {
  { const ex = pos.x + dx * len, ez = pos.z + dz * len; colsIn(Math.min(pos.x, ex) - 0.5, Math.min(pos.z, ez) - 0.5, Math.max(pos.x, ex) + 0.5, Math.max(pos.z, ez) + 0.5, _pfL); } _pfLists[1] = G.dyn;
  for (const hy of [0.7, 1.4]) { const oy = feetY + hy;
    for (const L of _pfLists) for (const c of L) {
      if (!c.move || c.max.y <= feetY + 0.55 || c.min.y >= feetY + 1.8) continue;
      /* the box grown 0.3 m round on x/z, the walk a flat ray at this height (no objects made per box) */
      if (oy < c.min.y || oy > c.max.y) continue; let t0 = 0, t1 = len;
      if (Math.abs(dx) < 1e-9) { if (pos.x < c.min.x - 0.3 || pos.x > c.max.x + 0.3) continue; } else { let a = (c.min.x - 0.3 - pos.x) / dx, b = (c.max.x + 0.3 - pos.x) / dx; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
      if (Math.abs(dz) < 1e-9) { if (pos.z < c.min.z - 0.3 || pos.z > c.max.z + 0.3) continue; } else { let a = (c.min.z - 0.3 - pos.z) / dz, b = (c.max.z + 0.3 - pos.z) / dz; if (a > b) { const s = a; a = b; b = s; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) continue; }
      const t = t0;
      /* a step further along a stair is not a wall: its top only has to clear the climb a walker makes getting there (≈30° flight + one riser) */
      if (t >= 0 && t < len && (t < 0.6 || c.max.y > feetY + 0.55 + t * 0.62)) return false;
    } }
  return true;
}
function floorAt(x, z, feetY, rad = 0.25) {
  let y = G.groundAt(x, z); colsIn(x - rad, z - rad, x + rad, z + rad, _faL); _faLists[1] = G.dyn;
  for (const L of _faLists) for (const c of L) {
    if (!c.move) continue;
    if (x < c.min.x - rad * 0.5 || x > c.max.x + rad * 0.5 || z < c.min.z - rad * 0.5 || z > c.max.z + rad * 0.5) continue;
    if (c.max.y <= feetY + 0.6 && c.max.y > y) y = c.max.y;
  }
  return y;
}
