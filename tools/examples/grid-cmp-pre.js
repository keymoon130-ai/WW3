/* PRE: checks the collider grid against the old full scans. Every rayWorld / moveCircle / floorAt / probeFree call is also done the
   old way (all of G.colliders, then G.dyn) and the results compared; every 2 s the grid's filing is checked against G.colliders.
   Prints PROBE GRIDCMP totals every 20 s of game time and on any mismatch (first 12). */
(() => {
  const st = { ray: 0, rayBad: 0, mc: 0, mcBad: 0, fl: 0, flBad: 0, pf: 0, pfBad: 0, file: 0, fileBad: 0, shown: 0 };
  const bad = (k, info) => { st[k]++; if (st.shown++ < 12) console.log('PROBE GRIDCMP MISMATCH ' + k + ' ' + info); };
  const refRay = (o, d, maxT, ignoreDyn, skip) => { let best = maxT, bestC = null; for (const L of ignoreDyn ? [G.colliders] : [G.colliders, G.dyn]) for (const c of L) { if (!c.bullet) continue; if (skip && c.ref && skip.includes(c.ref)) continue; const t = rayAABB(o.x, o.y, o.z, d.x, d.y, d.z, c, best); if (t >= 0 && t < best) { best = t; bestC = c; } } return { best, bestC }; };
  const nRay = rayWorld; rayWorld = function (o, d, maxT, ignoreDyn = false, skip = null) { const r0 = refRay(o, d, maxT, ignoreDyn, skip); const r = nRay(o, d, maxT, ignoreDyn, skip); st.ray++;
    if (r.c !== 'ground') { if (Math.abs(r.t - r0.best) > 1e-6 && !(r.c === null && r0.bestC === null)) bad('rayBad', `t ${r.t.toFixed(4)} vs ${r0.best.toFixed(4)} at ${o.x.toFixed(1)},${o.y.toFixed(1)},${o.z.toFixed(1)} d ${d.x.toFixed(2)},${d.y.toFixed(2)},${d.z.toFixed(2)} max ${maxT}`); }
    else if (r0.best < r.t - 1e-6) bad('rayBad', `ground hit at ${r.t.toFixed(3)} but a box at ${r0.best.toFixed(3)}`);
    return r; };
  const refMc = (pos, dx, dz, rad, feetY, height, maxPush = 0) => { let blocked = false; const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.25) || 1;
    for (let s = 0; s < steps; s++) { pos.x += dx / steps; pos.z += dz / steps; for (const L of [G.colliders, G.dyn]) for (const c of L) { if (!c.move) continue; if (c.max.y <= feetY + 0.55 || c.min.y >= feetY + height) continue;
      const nx = clamp(pos.x, c.min.x, c.max.x), nz = clamp(pos.z, c.min.z, c.max.z); let ddx = pos.x - nx, ddz = pos.z - nz; const d2 = ddx * ddx + ddz * ddz;
      if (d2 < rad * rad) { blocked = true; if (d2 > 1e-8) { const d = Math.sqrt(d2); let tx = nx + ddx / d * rad, tz = nz + ddz / d * rad; if (maxPush) { const px = tx - pos.x, pz = tz - pos.z, pl2 = Math.hypot(px, pz); if (pl2 > maxPush) { tx = pos.x + px / pl2 * maxPush; tz = pos.z + pz / pl2 * maxPush; } } pos.x = tx; pos.z = tz; }
        else { const pl = pos.x - c.min.x, pr = c.max.x - pos.x, pb = pos.z - c.min.z, pf = c.max.z - pos.z; const m = Math.min(pl, pr, pb, pf); const k = maxPush ? Math.min(maxPush, m + rad) : m + rad; if (m === pl) pos.x -= k; else if (m === pr) pos.x += k; else if (m === pb) pos.z -= k; else pos.z += k; } } } } return blocked; };
  const nMc = moveCircle; moveCircle = function (pos, dx, dz, rad, feetY, height, maxPush = 0) { const q = { x: pos.x, z: pos.z }; const b0 = refMc(q, dx, dz, rad, feetY, height, maxPush); const b = nMc(pos, dx, dz, rad, feetY, height, maxPush); st.mc++;
    if (b !== b0 || Math.abs(q.x - pos.x) > 1e-9 || Math.abs(q.z - pos.z) > 1e-9) bad('mcBad', `${pos.x.toFixed(3)},${pos.z.toFixed(3)} vs ${q.x.toFixed(3)},${q.z.toFixed(3)} blocked ${b}/${b0}`); return b; };
  const refFl = (x, z, feetY, rad = 0.25) => { let y = G.groundAt(x, z); for (const L of [G.colliders, G.dyn]) for (const c of L) { if (!c.move) continue; if (x < c.min.x - rad * 0.5 || x > c.max.x + rad * 0.5 || z < c.min.z - rad * 0.5 || z > c.max.z + rad * 0.5) continue; if (c.max.y <= feetY + 0.6 && c.max.y > y) y = c.max.y; } return y; };
  const nFl = floorAt; floorAt = function (x, z, feetY, rad = 0.25) { const y0 = refFl(x, z, feetY, rad), y = nFl(x, z, feetY, rad); st.fl++; if (y !== y0) bad('flBad', `${x.toFixed(2)},${z.toFixed(2)} ${y} vs ${y0}`); return y; };
  const refPf = (pos, dx, dz, len, feetY) => { for (const hy of [0.7, 1.4]) { const oy = feetY + hy; for (const L of [G.colliders, G.dyn]) for (const c of L) { if (!c.move || c.max.y <= feetY + 0.55 || c.min.y >= feetY + 1.8) continue;
    const t = rayAABB(pos.x, oy, pos.z, dx, 0, dz, { min: { x: c.min.x - 0.3, y: c.min.y, z: c.min.z - 0.3 }, max: { x: c.max.x + 0.3, y: c.max.y, z: c.max.z + 0.3 } }, len); if (t >= 0 && t < len && (t < 0.6 || c.max.y > feetY + 0.55 + t * 0.62)) return false; } } return true; };
  const nPf = probeFree; probeFree = function (pos, dx, dz, len, feetY) { const r0 = refPf(pos, dx, dz, len, feetY), r = nPf(pos, dx, dz, len, feetY); st.pf++; if (r !== r0) bad('pfBad', `${pos.x.toFixed(2)},${pos.z.toFixed(2)} ${r} vs ${r0}`); return r; };
  let tf = 0, tl = 0; G.updaters.push(() => { if (G.time - tf > 2) { tf = G.time; cgSync(); const set = new Set(G.colliders); let n = 0;
      for (const c of G.colliders) { st.file++; if (!c._cg) { bad('fileBad', 'unfiled collider'); continue; } if (c._cg === 'big') { if (!CG.big.includes(c)) bad('fileBad', 'big missing'); continue; }
        const g = c._cg, S = CG.S; if (g[0] !== Math.floor((c.min.x - 0.01) / S) || g[1] !== Math.floor((c.max.x + 0.01) / S) || g[2] !== Math.floor((c.min.z - 0.01) / S) || g[3] !== Math.floor((c.max.z + 0.01) / S)) bad('fileBad', 'moved without colliderMoved ' + JSON.stringify([c.min, c.max]));
        else if (!(CG.cells.get(cgK(g[0], g[2])) || []).includes(c)) bad('fileBad', 'not in its cell'); }
      for (const L of CG.cells.values()) for (const c of L) { n++; if (!set.has(c)) { bad('fileBad', 'removed collider still in the grid'); break; } } }
    if (G.time - tl > 20) { tl = G.time; console.log('PROBE GRIDCMP ' + JSON.stringify(st) + ' cols ' + G.colliders.length + ' big ' + CG.big.length + ' cells ' + CG.cells.size); } });
  window.__gridSt = st;
})();
