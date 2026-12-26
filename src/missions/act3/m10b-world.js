/* ================= 평양: the map =================
   The Taedong (z 14 .. -186), the stone steps of the north bank, the avenue north, an apartment block on its right side that can be
   gone through room by room (pyBlockA), the square, and the station with its clock tower (pyStation), which comes down in one piece
   and breaks as it lands. Everything a phase blows open is built with the world and only let go of later. */
const PY_DAWN = { sky: [0x7486a4, 0xb8aaa4, 0xdcb48e], glow: 0x8a5230, glowDir: [1, 0.06, -0.2], fog: 0x9c9896, fogD: 0.0036, hemi: [0xc8d0e0, 0x6a6662, 1.45], sun: [0xffc090, 2.0], sunDir: [1, 0.36, 0.5], stars: false, night: false, exposure: 1.2, viewDist: 170 };
const PY_GREY = { sky: [0x4c5c78, 0x7e889c, 0xb0a49a], glow: 0x5c3420, glowDir: [1, 0.03, -0.4], fog: 0x4c525e, fogD: 0.006, hemi: [0xb0bcd4, 0x44464c, 1.25], sun: [0xd0c8d0, 0.6], sunDir: [0.4, 1, 0.3], stars: false, night: true, exposure: 1.35, viewDist: 130 };
/* ten past five, from the fourth floor up: the first real light */
const PY_EARLY = { sky: [0x7d90ae, 0xb8b2b8, 0xdeb89a], glow: 0x74442a, glowDir: [1, 0.04, -0.2], fog: 0x747680, fogD: 0.0052, hemi: [0xbcc6d8, 0x565658, 1.35], sun: [0xe0c4b4, 1.0], sunDir: [1, 0.5, 0.3], stars: false, night: false, exposure: 1.28, viewDist: 170 };
const PY = { south: 14, north: -186, quay: -200, sq0: -470, station: -620, pont: 62, water: -1.0 };
/* the block: flats of 8 m along the avenue, floors of 3 m */
const PA = { x0: 20.2, x1: 31, z0: -300, w: 8, h: 3, y: 1.0, floors: 4, part: 26.4, st: [-332, -337] };
const paZ = (i) => (i < 4 ? PA.z0 - i * PA.w : PA.st[1] - (i - 5) * PA.w); /* south wall of flat i (4 is the stairwell) */
const paY = (f) => PA.y + f * PA.h;
function pyGround(x, z) {
  if (z > PY.south + 6) return 0.2;
  if (z < PY.north) return 0.8;
  const ks = smooth(clamp((z - PY.south + 16) / 20, 0, 1)), kn = smooth(clamp((PY.north + 15 - z) / 15, 0, 1));
  return -8.5 + ks * 8.7 + kn * 9.3;
}
function pyBlock(x, z, w, d, h, o = {}) { building(x, z, w, d, h, Object.assign({ hue: pick([40, 30, 200]), lit: 0.03, broken: 0.45 }, o)); }
function pyBuild() {
  G.groundAt = pyGround; pyPaveTex(); buildTerrain(1600, 260, 'pyPave', 6, 0xa4a29a, 0, -300);
  G.pyWater = waterPlane(0, (PY.south + PY.north) / 2, 1600, PY.south - PY.north + 22, PY.water, 0x1e2a30, false); G.waterY = PY.water;
  for (let i = 0; i < 18; i++) pyBlock(rand(-300, 300), rand(60, 160), rand(20, 40), rand(14, 26), rand(6, 14), { lit: 0.01 });
  /* the bank: eight stone steps the whole length of it, a coping on top, and the promenade */
  const stone = mat('pyStone', { map: (pyPaveTex(), 'pyPave'), color: 0xa39f96, rough: 0.95 }), cope = mat('pyCope', { map: 'pyPave', color: 0xbab6ac, rough: 0.9 });
  for (let i = 0; i < 9; i++) for (const cx of [-90, 0, 90]) addBox(cx, -3.0, -180.2 - i * 0.72, 90, 3.0 - 2.05 + i * 0.36, 0.74, stone, { tile: 3 });
  for (const cx of [-90, 0, 90]) addBox(cx, -1, -187.2, 90, 2.0, 1.4, cope, { tile: 3 });
  roadStrip(0, -204, 12, 600, Math.PI / 2, 0.84);
  for (let x = -280; x < 280; x += 3) if (Math.random() < 0.55 && Math.abs(x) > 24) addBox(x, 1.0, -187.4, 2.6, 0.9, 0.1, MT.metal(), { collide: false });
  for (let x = -260; x < 260; x += 14) { if (Math.abs(x) < 22 || Math.abs(x - PY.pont) < 12) continue; addBox(x, 0.8, -216, 0.3, 3, 0.3, mat('trunk', { color: 0x3a2e24 }), { collide: false }); bareTree(x + 6, -217, rand(0.9, 1.3)); }
  tradGate(-74, -228, 1.1, 0); signBoard(-74, 4.2, -221.5, '대동문', { w: 5, bg: '#5a2a1a', size: 70 });
  for (let x = -60; x <= 60; x += 12) sandbags(x + rand(-1, 1), -197.5, 7, 0);
  for (const x of [-46, 0, 46]) sandbagRing(x, -209, 2.3, Math.PI);
  /* the avenue */
  const L = PY.quay - PY.sq0, mz = (PY.quay + PY.sq0) / 2; roadStrip(0, mz - 6, 30, L - 4); for (const sx of [-1, 1]) roadStrip(sx * 17.5, mz - 6, 5, L - 4, 0, 1.0); roadStrip(0, -272, 220, 18, Math.PI / 2); roadStrip(0, -412, 220, 18, Math.PI / 2);
  for (const [z0, z1, right] of [[-218, -262, 1], [-282, -402, 0], [-422, -466, 1]]) for (const sx of [-1, 1]) { if (sx > 0 && !right) continue; let z = z0; while (z > z1 + 10) { const d = Math.min(rand(30, 46), z - z1), w = rand(22, 30); pyBlock(sx * (21 + w / 2), z - d / 2, w, d - 3, rand(20, 42), { fire: Math.random() < 0.3 ? 1 : 0 }); pyBlock(sx * (56 + rand(10, 20)), z - d / 2, 26, d - 3, rand(30, 62)); z -= d; } }
  pyBlock(33, -290.5, 25, 15, 24, { hue: 40 }); pyBlock(34, -368, 25, 26, 9, { hue: 30 }); pyBlock(34, -394, 25, 18, 9.5, { hue: 40 }); pyBlock(66, -320, 26, 60, 46); pyBlock(68, -380, 26, 40, 52);
  for (const cz of [-272, -412]) for (const sx of [-1, 1]) pyBlock(sx * 125, cz, 40, 30, rand(20, 40));
  pyBlockA(); pySquareBuild(); pyBalconies();
  for (let i = 0; i < 18; i++) { const z = rand(PY.sq0 + 48, -350), x = pick([-1, 1]) * rand(12.4, 14); Math.random() < 0.6 ? carProp(x, z, rand(0, 3), 0x4a5560, true, Math.random() < 0.3) : rubble(x, z, rand(0.8, 1.3)); }
  for (const z of [-248, -262]) for (const s of [-1, 1]) carProp(s * 13.2, z, rand(-0.2, 0.2), 0x4a5560, true);
  for (let i = 0; i < 16; i++) { const p = v3(pick([-1, 1]) * rand(24, 44), rand(16, 38), rand(-230, -460)); addEmitter(p, 'fire', 1.1, 9); addEmitter(p.clone().add(v3(0, 6, 0)), 'smoke', 1.6, 1.6); }
  buildMountains(1000, 26, 0x2e3438, 60, 140, false, 0, -350);
}
/* ledges on the fronts of the houses along the trap: where they stand and fire down from */
const PYB = [];
function pyBalconies() {
  PYB.length = 0; const m = MT.concreteD(), r = MT.metal();
  for (const [sx, z, y] of [[-1, -292, 7], [-1, -300, 13], [-1, -307, 4], [-1, -314, 10], [-1, -322, 7], [-1, -331, 13], [-1, -340, 4], [-1, -348, 10], [1, -286, 8], [1, -294, 14], [1, -364, 7], [1, -371, 4], [1, -378, 4]]) {
    const x = sx * 20.1; addBox(x, y - 0.2, z, 1.9, 0.2, 3.2, m, { tile: 2 }); addBox(x - sx * 0.88, y, z, 0.1, 0.92, 3.2, m, { tile: 2 }); for (const s of [-1, 1]) addBox(x, y, z + s * 1.55, 1.8, 0.92, 0.1, m, { tile: 2 }); addBox(x - sx * 0.88, y + 0.94, z, 0.06, 0.06, 3.2, r, { collide: false }); addBox(x + sx * 0.93, y, z, 0.08, 2.1, 1.1, mat('pyDark', { color: 0x0c0d0f, rough: 1 }), { collide: false }); PYB.push({ x: x + sx * 0.1, z, y, sx }); }
}
/* ---- a stretch of wall that can be blown through: lumps in a grid, then lying where they landed ---- */
function pyPanel(ax, f, at, w, y, h, t, ma, mb, o = {}) {
  const g = new THREE.Group(), L = [], nx = Math.max(4, Math.round(w / 0.36)), ny = Math.max(5, Math.round(h / 0.38)), R = mulberry32(Math.round(Math.abs(at * 37 + f * 91 + y * 13)));
  const ux = Array.from({ length: nx + 1 }, (_, i) => (i === 0 || i === nx ? 0 : (R() - 0.5) * 0.14) + i / nx * w), uy = Array.from({ length: ny + 1 }, (_, i) => (i === 0 || i === ny ? 0 : (R() - 0.5) * 0.14) + i / ny * h);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = ux[i + 1] - ux[i], b = uy[j + 1] - uy[j], q = new THREE.Mesh(boxGeo(ax === 'x' ? a : t, b, ax === 'x' ? t : a, 2.5), (i + j) % 7 === 3 ? MT.brick() : R() < 0.5 ? ma : mb), u = at - w / 2 + (ux[i] + ux[i + 1]) / 2; q.position.set(ax === 'x' ? u : f, y + (uy[j] + uy[j + 1]) / 2, ax === 'x' ? f : u); q.castShadow = q.receiveShadow = true; q.visible = false; g.add(q); L.push(q); }
  /* whole: one sheet on each side */
  const sheet = [-1, 1].map((s) => { const q = new THREE.Mesh(boxGeo(ax === 'x' ? w : t / 2, h, ax === 'x' ? t / 2 : w, 2.5), s < 0 ? ma : mb); q.position.set(ax === 'x' ? at : f + s * t / 4, y + h / 2, ax === 'x' ? f + s * t / 4 : at); q.castShadow = q.receiveShadow = true; q.userData.nomerge = true; g.add(q); return q; });
  G.world.add(g); const col = addCollider(...(ax === 'x' ? [at - w / 2, y, f - t / 2, at + w / 2, y + h, f + t / 2] : [f - t / 2, y, at - w / 2, f + t / 2, y + h, at + w / 2]));
  /* bent bars and broken edges round the hole once it is open */
  const edge = new THREE.Group(); edge.visible = false; for (let i = 0; i < 22; i++) { const top = i % 3 === 0, s = i % 2 ? 1 : -1, u = top ? at + (R() - 0.5) * w : at + s * (w / 2 - R() * 0.12), yy = top ? y + h - R() * 0.12 : y + R() * h, q = new THREE.Mesh(boxGeo(0.12 + R() * 0.2, 0.12 + R() * 0.22, t * (0.7 + R() * 0.4), 1), i % 4 ? ma : MT.brick()); q.position.set(ax === 'x' ? u : f, yy, ax === 'x' ? f : u); q.rotation.set(R() - 0.5, ax === 'x' ? 0 : Math.PI / 2, R() * 3); edge.add(q); }
  for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.5 + R() * 0.4, 5), MT.rust()); const u = at + (R() - 0.5) * w * 0.9; q.position.set(ax === 'x' ? u : f + (R() - 0.5) * 0.3, y + h - 0.15, ax === 'x' ? f + (R() - 0.5) * 0.3 : u); q.rotation.set((R() - 0.5) * 1.6, 0, (R() - 0.5) * 1.6); edge.add(q); } mergeLocal(edge); G.world.add(edge);
  return { ax, f, at, w, y, h, t, g, L, sheet, col, edge, open: false, c: v3(ax === 'x' ? at : f, y + 1.15, ax === 'x' ? f : at), ...o };
}
/* dir: which way the lumps fly along the wall's normal (+1 / -1). now: already open (a restart) */
function pyBlow(p, dir, now) {
  if (p.open) return; p.open = true; removeCollider(p.col); for (const q of p.sheet) q.visible = false; p.edge.visible = true; const nrm = p.ax === 'x' ? v3(0, 0, dir) : v3(dir, 0, 0), side = p.ax === 'x' ? v3(1, 0, 0) : v3(0, 0, 1), B = p.L.map((q) => ({ q, v: nrm.clone().multiplyScalar(rand(2.5, 11)).addScaledVector(side, (side.dot(q.position) - p.at) * rand(1, 3.4) + rand(-0.8, 0.8)).add(v3(0, rand(-0.5, 3.6), 0)), w: v3(rand(-9, 9), rand(-9, 9), rand(-9, 9)), r: rand(0.05, 0.12) }));
  for (const b of B) { b.q.visible = true; if (Math.random() < 0.3) b.q.scale.setScalar(rand(0.5, 0.8)); }
  const step = (dt) => { let mv = false; for (const b of B) { if (b.done) continue; mv = true; b.v.y -= 11 * dt; b.q.position.addScaledVector(b.v, dt); b.q.rotation.x += b.w.x * dt; b.q.rotation.y += b.w.y * dt; b.q.rotation.z += b.w.z * dt; const lim = p.lim; if (lim) { if (b.q.position.x < lim[0] || b.q.position.x > lim[1]) { b.v.x *= -0.25; b.q.position.x = clamp(b.q.position.x, lim[0], lim[1]); } if (b.q.position.z < lim[2] || b.q.position.z > lim[3]) { b.v.z *= -0.25; b.q.position.z = clamp(b.q.position.z, lim[2], lim[3]); } } if (b.q.position.y < p.y + b.r) { b.q.position.y = p.y + b.r; if (b.v.y < -2.2) { b.v.y *= -0.25; b.v.x *= 0.5; b.v.z *= 0.5; b.w.multiplyScalar(0.5); } else { b.done = true; b.q.castShadow = false; } } } return mv; };
  if (now) { for (let i = 0; i < 160 && step(1 / 30); i++); return; } let t = 0; G.updaters.push((dt) => { t += dt; return !step(dt) || t > 6; });
}
/* ---- the block we go through ---- */
function pyBlockA() {
  const I = new THREE.Group(), A = G.pyA = { I, pan: {}, ledge: [] }; G.world.add(I);
  const out = mat('pyFront', { map: 'concrete', color: 0xb9ab8e, rough: 0.95 }), dk = MT.concreteD(), con = MT.concrete(), wood = MT.wood(), blk = mat('pyDark', { color: 0x0c0d0f, rough: 1 }), white = mat('pyWhite', { color: 0xc9c6bc, rough: 0.6 }), met = mat('hqMet', { color: 0x4b5046, rough: 0.6, metal: 0.3 });
  const wp = [0xa9b39a, 0xb8a48c, 0x9caab4, 0xb9a7a0, 0xa8a28e, 0xb4b092, 0x9fa59c].map((c, i) => mat('pyWp' + i, { map: (pyPaper(i), 'pyPaper' + i), color: c, rough: 0.95 })), lino = mat('pyLino', { map: 'wood', color: 0xe6cfa8, rough: 0.6 }), plas = mat('pyPlaster', { color: 0xb9b5a8, rough: 0.95 });
  const box = (x, y, z, w, h, d, m, t = 2.5, r) => { const q = new THREE.Mesh(boxGeo(w, h, d, t), m); q.position.set(x, y + h / 2, z); if (r) q.rotation.set(r[0], r[1], r[2]); q.castShadow = q.receiveShadow = true; I.add(q); return q; };
  const col = (x, y, z, w, h, d) => addCollider(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2);
  /* a wall with openings [[at, w, y0, y1]]; ma faces -axis, mb +axis */
  const wall = (ax, f, a, b, y, h, ops, t, ma, mb) => { const lo = Math.min(a, b), hi = Math.max(a, b), put = (u0, u1, y0, y1) => { if (u1 - u0 < 0.04 || y1 - y0 < 0.04) return; const c = (u0 + u1) / 2, L = u1 - u0; for (const [s, m] of [[-1, ma], [1, mb]]) ax === 'x' ? box(c, y + y0, f + s * t / 4, L, y1 - y0, t / 2, m) : box(f + s * t / 4, y + y0, c, t / 2, y1 - y0, L, m); ax === 'x' ? col(c, y + y0, f, L, y1 - y0, t) : col(f, y + y0, c, t, y1 - y0, L); };
    let cur = lo; for (const [o, w, y0, y1] of ops.slice().sort((p, q) => p[0] - q[0])) { put(cur, o - w / 2, 0, h); put(o - w / 2, o + w / 2, 0, y0); put(o - w / 2, o + w / 2, y1, h); cur = o + w / 2; } put(cur, hi, 0, h); };
  const { x0, x1, h } = PA, xm = (x0 + x1) / 2, zEnd = paZ(6) - PA.w, used = { 0: [0, 1], 1: [1, 2, 3], 3: [5, 6] }, isU = (f, i) => used[f] && used[f].includes(i);
  addBox(xm, 0, (PA.z0 + zEnd) / 2, x1 - x0 + 0.4, PA.y, PA.z0 - zEnd + 0.4, dk, { tile: 3 });
  const units = [0, 1, 2, 3, 5, 6];
  for (let f = 0; f < PA.floors; f++) { const y = paY(f);
    for (const i of units) { const zs = paZ(i), zc = zs - PA.w / 2, u = isU(f, i), win = [[zc - 2, 1.6, 0.95, 2.35], [zc + 2, 1.6, 0.95, 2.35]], W = f === 0 && i === 0 ? [[zc, 3.2, 0, 2.6]] : win;
      wall('z', x0, zs, zs - PA.w, y, h, W, 0.36, out, u ? wp[i] : out); wall('z', x1, zs, zs - PA.w, y, h, [[zc + 1.4, 1.4, 1.05, 2.25]], 0.36, u ? wp[i] : out, out);
      for (const [wz, ww, a, b] of W === win ? win : []) { box(x0 - 0.24, y + a - 0.1, wz, 0.24, 0.1, ww + 0.2, con, 1); if ((f * 7 + i * 3 + (wz > zc ? 1 : 0)) % 3) { box(x0, y + a, wz, 0.05, b - a, 0.05, white, 0); box(x0, y + a + 0.66, wz, 0.05, 0.05, ww, white, 0); } }
      if (!u) { box(xm, y, zc, x1 - x0 - 0.9, h - 0.05, PA.w - 0.5, blk, 0); col(xm, y, zc, x1 - x0 - 0.9, h - 0.05, PA.w - 0.5); }
      /* the floor above (or the roof), whole or with the shell hole the ramp of rubble comes up through */
      const hole = (f === 0 && i === 1) || (f === 3 && i === 6), yy = y + h - 0.25, sl = (a, b, c, d) => { if (b - a < 0.05 || c - d < 0.05) return; box((a + b) / 2, yy, (c + d) / 2, b - a, 0.1, c - d, plas, 2); box((a + b) / 2, yy + 0.1, (c + d) / 2, b - a, 0.15, c - d, f === 3 ? dk : lino, 2); col((a + b) / 2, yy, (c + d) / 2, b - a, 0.25, c - d); };
      if (!hole) sl(x0, x1, zs, zs - PA.w); else { const [ha, hb, hc, hd] = [21.2, 23.7, zs - 2.0, zs - 6.0]; sl(x0, ha, zs, zs - PA.w); sl(hb, x1, zs, zs - PA.w); sl(ha, hb, zs, hc); sl(ha, hb, hd, zs - PA.w); pyRamp(A, 22.45, zs - 0.7, zs - 6.0, y, h, { box, dk, con }); }
      if (u) pyFlat(f, i, y, zs, { box, col, wall, wp: wp[i], wood, white, met, blk, lino, con }); }
    /* the stairwell */
    { const [a, b] = PA.st; wall('z', x0, a, b, y, h, [[(a + b) / 2, 1.3, 1.0, 2.2]], 0.36, out, con); wall('z', x1, a, b, y, h, [], 0.36, con, out); pyStairs(f, y, { box, col, con, dk, met }); } }
  addMesh(boxGeo(x1 - x0 - 0.5, 0.02, 15.6, 2), lino, xm, PA.y + 0.012, PA.z0 - 8, { cast: false });
  /* party walls: [flat to its north, floor, opening x or null, 'open' door]; each side in its own room's paper */
  for (let f = 0; f < PA.floors; f++) { const y = paY(f), P0 = { 1: f === 0 ? [28.7, 'a'] : null, 2: f === 1 ? [28.7, 'b'] : null, 3: f === 1 ? [23.3, 'c'] : null, 4: f === 1 ? [28.9, 'door'] : null, 5: f === 3 ? [28.9, 'd'] : null, 6: f === 3 ? [23.3, 'e'] : null };
    wall('x', PA.z0, x0, x1, y, h, [], 0.3, isU(f, 0) ? wp[0] : con, out); wall('x', zEnd, x0, x1, y, h, [], 0.3, out, isU(f, 6) ? wp[6] : con);
    for (const k of [1, 2, 3, 4, 5, 6]) { const z = k === 4 ? PA.st[0] : paZ(k), q = P0[k], south = k === 4 ? wp[3] : k === 5 ? con : wp[k - 1], north = k === 4 ? con : wp[k], ma = isU(f, k) || k === 4 ? north : con, mb = isU(f, k - 1) || k === 5 ? south : con, w = q && q[1] === 'door' ? 1.1 : 1.7, hh = q && q[1] === 'door' ? 2.1 : 2.25;
      wall('x', z, x0, x1, y, f === 3 ? h - 0.06 : h, q ? [[q[0], w, 0, hh]] : [], 0.24, ma, mb); if (q && q[1] !== 'door') A.pan[q[1]] = pyPanel('x', z, q[0], w, y, hh, 0.24, ma, mb, { lim: q[1] === 'c' ? [x0 + 0.4, PA.part - 0.3, z - 7, z + 7.2] : q[1] === 'e' ? [x0 + 0.4, PA.part - 0.3, z - 7, z + 7] : [PA.part + 0.3, x1 - 0.4, z - (q[1] === 'd' ? 7 : 6), z + 4.4] }); } }
  A.pan.k2 = pyPanel('z', x0, PA.z0 - 4, 3.2, PA.y, 2.6, 0.36, out, wp[0], { lim: [x0 - 6, PA.part - 0.3, PA.z0 - 7.7, PA.z0 - 0.4] });
  /* roof: parapet, tanks, vents, aerials, the stair head */
  const ry = paY(PA.floors); A.roof = ry; for (const [x, z, w, d] of [[x0 + 0.02, (PA.z0 + zEnd) / 2, 0.3, PA.z0 - zEnd + 0.3], [x1 - 0.02, (PA.z0 + zEnd) / 2, 0.3, PA.z0 - zEnd + 0.3], [xm, PA.z0, x1 - x0, 0.3], [xm, zEnd, x1 - x0, 0.3]]) { box(x, ry, z, w, 0.95, d, out); col(x, ry, z, w, 0.95, d); box(x, ry + 0.95, z, w + 0.12, 0.08, d + 0.12, dk); }
  box(28.6, ry, -334.5, 4.2, 2.6, 4.6, out); col(28.6, ry, -334.5, 4.2, 2.6, 4.6); box(28.6, ry + 2.6, -334.5, 4.6, 0.2, 5, dk); box(27.9, ry, -332.17, 1.0, 2.05, 0.05, met, 0);
  for (const [x, z] of [[24, -322], [28.4, -326.5], [28.6, -312]]) { box(x, ry, z, 2.0, 0.3, 1.6, con); box(x, ry + 0.3, z, 1.7, 1.25, 1.35, mat('pyTank', { color: 0x4a6a86, rough: 0.6 }), 0); col(x, ry, z, 2.0, 1.55, 1.6); } for (const [x, z] of [[22.6, -306], [26, -316.5], [25.4, -341]]) { box(x, ry, z, 0.8, 0.95, 0.8, out); col(x, ry, z, 0.8, 0.95, 0.8); box(x, ry + 0.95, z, 1.0, 0.1, 1.0, dk); }
  for (let i = 0; i < 9; i++) { const x = rand(21.5, 30), z = rand(-350, -302); box(x, ry, z, 0.04, rand(1.6, 2.6), 0.04, met, 0); box(x, ry + 1.5, z, 0.9, 0.03, 0.03, met, 0, [0, rand(0, 3), 0]); }
  mergeLocal(I); A.lamps = [[23.4, paY(0) + 2.3, -304, 9, 0xffa860], [28.6, paY(0) + 2.4, -312, 8, 0xffd9a0], [23.4, paY(1) + 2.4, -320, 9, 0xffd0a0], [29, paY(1) + 2.6, -334, 9, 0xff9a60], [24.5, paY(3) + 2.4, -341, 10, 0xffc890], [24.5, paY(3) + 2.3, -350, 10, 0xffe0b4]].map(([x, y, z, d, c]) => hostLamp(I, c, 7, d, 1.6, x, y, z)); A.lamps.forEach((l, i) => { let f = 1; G.updaters.push((dt) => { if (!l.parent) return true; f = damp(f, i % 2 ? 0.95 - (Math.random() < 0.02 ? 0.8 : 0) : 0.75 + 0.25 * Math.sin(G.time * (9 + i) + i), 14, dt); const H = G.phaseI === 5; if (H !== !!l.userData.hall) { l.userData.hall = H; if (H) { const q = [[-5.5, 10.6, -615, 30], [5.5, 10.6, -615, 30], [-14, 6, -608, 16], [14, 6, -608, 16], [-8, 9.8, -631, 18], [8, 9.8, -631, 18]][i]; l.userData.at.set(q[0], q[1], q[2]); l.distance = q[3]; } } l.userData.I = H ? (i < 2 ? 34 : 14) : (G.phaseI === 3 || G.phaseI === 2 ? 7 : 0) * f; }); });
}
/* wallpaper: small repeated marks, water stains, a paler patch where something hung */
function pyPaper(k) { const n = 'pyPaper' + k; return TX[n] || (TX[n] = Object.assign(canvasTex(512, 512, (g) => { const R = mulberry32(k * 31 + 5); g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { const u = x + (y / 32 % 2) * 16 + 8; g.fillStyle = `rgba(${120 + k * 9},${96 + k * 6},70,.28)`; g.beginPath(); if (k % 3 === 0) { for (let p = 0; p < 5; p++) g.arc(u + Math.cos(p * 1.257) * 4, y + 12 + Math.sin(p * 1.257) * 4, 2.6, 0, 7); } else if (k % 3 === 1) g.rect(u - 1, y, 2, 32); else { g.moveTo(u, y + 4); g.lineTo(u + 5, y + 12); g.lineTo(u, y + 20); g.lineTo(u - 5, y + 12); } g.fill(); }
  for (let i = 0; i < 9; i++) { const x = R() * 512, y = R() * 512, r = 20 + R() * 70, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(70,58,40,${0.1 + R() * 0.16})`); q.addColorStop(1, 'rgba(70,58,40,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.fillStyle = 'rgba(250,246,234,.3)'; g.fillRect(200, 190, 84, 62); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(40,34,28,${R() * 0.2})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 3, 1 + R() * 2); } }), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping })); }
/* the floor above come down on one side: a slope of slab and rubble to climb (steps under it) */
function pyRamp(A, x, z0, z1, y, h, { box, dk, con }) {
  const n = 11, L = z0 - z1, R = mulberry32(Math.round(-z0 * 7)); for (let i = 0; i < n; i++) { const z = z0 - (i + 0.5) * L / n, yy = (i + 1) * (h / n); addCollider(x - 1.15, y, z - L / n / 2, x + 1.15, y + yy, z + L / n / 2); }
  const a = Math.atan2(h, L), ln = Math.hypot(h, L), q = box(x, 0, 0, 2.3, 0.24, ln, dk, 2); q.position.set(x, y + h / 2 + 0.0, (z0 + z1) / 2); q.rotation.x = a;
  for (let i = 0; i < 70; i++) { const u = R(), z = z0 - u * L, yy = y + u * h + 0.1, s = 0.08 + R() * 0.22; box(x + (R() - 0.5) * 2.2, yy - s * 0.4, z, s * 1.5, s * 0.6, s * 1.2, R() < 0.3 ? MT.brick() : con, 1, [R() - 0.5 + a, R() * 3, R() - 0.5]); }
  for (let i = 0; i < 46; i++) { const u = R(), s = 0.14 + R() * 0.3, sd = i % 2 ? 1 : -1; box(x + sd * (1.15 + R() * 0.55), y + (i % 3 ? 0 : 0.2) * R(), z0 - u * L, s * 1.5, s, s * 1.2, R() < 0.3 ? MT.brick() : con, 1, [R() - 0.5, R() * 3, R() - 0.5]); }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; box(x + s * 1.08, y + h - 0.16 + R() * 0.06, z1 + 0.15 + R() * 3.6, 0.42, 0.018, 0.018, MT.rust(), 0, [0, (R() - 0.5) * 0.7, s * -(0.1 + R() * 0.5)]); } /* bars out of the broken edge, an end of each still in the slab */
}
function pyStairs(f, y, { box, col, con, dk, met }) {
  const [a, b] = PA.st, m = (a + b) / 2, last = f === PA.floors - 1; /* landing on the east side at floor level, a half landing by the window */
  if (f > 0) { box(29.2, y - 0.2, m, 3.3, 0.2, a - b - 0.2, con); col(29.2, y - 0.2, m, 3.3, 0.2, a - b - 0.2); } if (last) { box(PA.x0 + 5.4, y + PA.h - 0.25, m, 10.8, 0.25, a - b, dk); col(PA.x0 + 5.4, y + PA.h - 0.25, m, 10.8, 0.25, a - b); return; }
  box(22.0, y + 1.3, m, 3.2, 0.2, a - b - 0.2, con); col(22.0, y + 1.3, m, 3.2, 0.2, a - b - 0.2);
  for (let i = 0; i < 10; i++) { const d = 0.395, xa = 27.55 - (i + 0.5) * d, ya = (i + 1) * 0.15, xb = 23.6 + (i + 0.5) * d, yb = 1.5 + (i + 1) * 0.15; box(xa, y + ya - 0.15, (a - 0.12 + m + 0.1) / 2, d, 0.15, 2.28, con, 1); col(xa, y + Math.max(0, ya - 0.5), (a + m) / 2, d, Math.min(0.5, ya), 2.3); box(xb, y + yb - 0.15, (b + 0.12 + m - 0.1) / 2, d, 0.15, 2.28, con, 1); col(xb, y + yb - 0.5, (b + m) / 2, d, 0.5, 2.3); }
  for (const [s, yy] of [[-1, 0], [1, 1.5]]) { const q = box(25.6, 0, 0, 4.25, 0.05, 0.05, met, 0); q.position.set(25.57, y + yy + 1.6, m + (s < 0 ? 0.12 : -0.12)); q.rotation.z = s * 0.363; const r = box(25.6, 0, 0, 4.25, 0.24, 0.16, con, 1); r.position.set(25.57, y + yy + 0.6, m + (s < 0 ? 0.16 : -0.16)); r.rotation.z = s * 0.363; }
}
/* what is in a room: someone lived here until last week */
function pyFlat(f, i, y, zs, { box, col, wall, wp, wood, white, met, blk, con }) {
  const R = mulberry32(f * 101 + i * 17 + 3), zc = zs - PA.w / 2, pd = f === 1 && i === 2 ? zc : f === 0 && i === 1 ? zs - 7.1 : f === 1 && i === 1 ? zs - 7.0 : zc - 0.4, cloth = mat('pyQuilt' + (i % 3), { color: [0x7a3a3a, 0x3f5a72, 0x6a6a3f][i % 3], rough: 1 }), warm = mat('pyWard', { map: 'wood', color: 0xb08c64, rough: 0.6 });
  wall('z', PA.part, zs - 0.12, zs - PA.w + 0.12, y, PA.h - 0.25, [[pd, 1.2, 0, 2.1]], 0.16, wp, wp);
  const put = (x, z, w, h, d, m, o = {}) => { box(x, y + (o.y || 0), z, w, h, d, m, o.t ?? 1, o.r); if (o.c !== false) col(x, y + (o.y || 0), z, w, h, d); };
  const ramp = (f === 0 && i === 1) || (f === 3 && i === 6), over = f === 1 && i === 1, gone = (x, z) => over && x > 20.9 && x < 24.1 && z < zs - 1.7 && z > zs - 6.4; /* over: this floor has the shell hole in it, and nothing lies where there is no floor */
  /* the back room: sink, cooker, fridge, table */
  put(30.4, zs - 5.6, 0.6, 0.85, 2.4, white); box(30.4, y + 0.85, zs - 5.6, 0.64, 0.04, 2.44, met, 0); put(30.4, zs - 3.4, 0.7, 1.7, 0.7, white); box(30.03, y + 0.9, zs - 3.65, 0.03, 0.5, 0.04, met, 0); box(30.45, y + 1.9, zs - 5.4, 0.35, 0.6, 1.9, warm, 1);
  if (!(f === 3 && i === 5)) { put(27.4, zs - (i % 2 ? 2.2 : 5.9), 0.9, 0.72, 0.6, wood); }
  if (!ramp) { put(20.95, zs - (i % 2 ? 7.2 : 0.75), 0.9, 1.9, 0.6, warm); put(24.9, zs - 0.62 - (i === 3 ? 0 : 0), 1.7, 0.42, 0.8, cloth, { c: true }); box(24.9, y + 0.42, zs - 0.62, 1.6, 0.18, 0.72, cloth, 1); if (!over) put(23.2, zc - 0.2, 1.1, 0.34, 0.75, wood, { c: false, r: [0, 0.4 + R(), 0] }); put(25.95, zs - 6.4, 0.4, 0.5, 1.2, warm); box(25.95, y + 0.5, zs - 6.4, 0.08, 0.56, 0.95, blk, 0); }
  else { put(25.7, zs - 1.2, 0.8, 1.9, 0.6, warm, { r: [0, 0, 0] }); }
  for (let k = 0; k < 3; k++) { const pz = zs - 1.0 - R() * 1.6 - k * 0.7, py = y + 1.35 + R() * 0.3; if (Math.abs(pz - pd) < 0.85) continue; box(PA.part - 0.095, py, pz, 0.03, 0.32, 0.26, warm, 1); box(PA.part - 0.112, py + 0.03, pz, 0.012, 0.26, 0.2, k % 2 ? white : cloth, 0); }
  for (let k = 0; k < 40; k++) { const s = 0.04 + R() * 0.13, bx = PA.x0 + 0.5 + R() * 9.8, bz = zs - 0.4 - R() * 7.2; if (gone(bx, bz)) continue; box(bx, y + 0.01, bz, s * 1.6, s * 0.5, s, k % 4 ? con : k % 3 ? white : MT.brick(), 1, [0, R() * 3, R() * 0.4]).castShadow = false; }
  for (let k = 0; k < 9; k++) { const bx = PA.x0 + 0.8 + R() * 9, bz = zs - 0.6 - R() * 6.8; if (gone(bx, bz)) continue; box(bx, y + 0.006 + k * 0.0006, bz, 0.21, 0.004, 0.29, white, 0, [0, R() * 3, 0]).castShadow = false; }
}
