/* ================= 잿빛 도시, the way out: the last streets come down behind the lorry =================
   Twenty houses line the road out of town. Pairs of fighters come down the street from the north and walk their bombs after us, a row
   at a time and each row nearer; every house goes down in pieces, floor onto floor, or whole across the road. The dust catches the lorry.
   The houses, their pieces and their rubble are four draws. */
const GCX = { z0: 375, pitch: 29, n: 10, len: 25, w: 18, x: 15, h: 3.5 };
function gcSouth() {
  const D = G.gc.south = { H: [], bits: [], fig: [] }, L = [], w = GCX.w / 2, d = GCX.len / 2, R = mulberry32(31), tint = [0xffffff, 0xe4d8c6, 0xcfd6dc, 0xd8c8b8, 0xc4c8c2];
  for (let i = 0; i < GCX.n; i++) for (const s of [-1, 1]) {
    const nj = 4 + Math.floor(R() * 2.2), B = { i, s, z: GCX.z0 + i * GCX.pitch, P: [], nj, down: false, col: new THREE.Color(tint[Math.floor(R() * tint.length)]) };
    for (let j = 0; j < nj; j++) for (const a of [0, 1]) for (const k of [0, 1]) B.P.push({ j, a, k, h0: v3(s * (GCX.x + (a + 0.5) * w), (j + 0.5) * GCX.h, B.z + (k - 0.5) * d), p: v3(), r: v3(), sy: 1, sx: 1, id: L.push(B) - 1, top: j === nj - 1, B });
    B.wall = addCollider(s > 0 ? GCX.x : -GCX.x - GCX.w, 0, B.z - d, s > 0 ? GCX.x + GCX.w : -GCX.x, nj * GCX.h, B.z + d); D.H.push(B);
  }
  const fac = mat('fac_30_0_0.55', { map: 'facade:30:0:0.55' }), n = L.length, inst = (g, m, c) => { const q = new THREE.InstancedMesh(g, m, c); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; G.world.add(q); return q; }; facadeOld(fac);
  D.A = inst(boxGeo(w, GCX.h - 0.02, d, 7), fac, n); D.S = inst(boxGeo(w + 0.22, 0.32, d + 0.22, 3), MT.concreteD(), n); D.T = inst(boxGeo(w, 0.16, d, 3), MT.snowM(), n);
  /* rubble: thrown out of the falling houses, and it stays where it comes down */
  D.C = inst(boxGeo(1, 1, 1, 1), mat('gcChunk', { map: 'concrete', color: 0xffffff, rough: 1 }), 760); const no = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color(); for (let i = 0; i < 760; i++) { D.C.setMatrixAt(i, no); D.C.setColorAt(i, c.set(i % 6 === 0 ? 0x9c5a44 : i % 3 ? 0xa8a49c : 0x7c7a74)); }
  for (const B of D.H) { for (const q of B.P) { q.p.copy(q.h0); D.A.setColorAt(q.id, B.col); } gcSouthPut(B); }
  /* bombs, waiting under the ground */
  const bm = mat('gcBombM', { color: 0x3c4238, rough: 0.6, metal: 0.2 }); D.bombs = Array.from({ length: 8 }, () => { const g = new THREE.Group(); mk(g, new THREE.CapsuleGeometry(0.26, 1.5, 4, 10), bm, 0, 0, 0, Math.PI / 2); for (const r of [0, 1]) mk(g, boxGeo(0.9, 0.03, 0.42, 1), bm, 0, 0, 0.95, 0, 0, r * Math.PI / 2 + 0.78); mergeLocal(g); g.position.set(0, -60, 400); G.world.add(g); return g; });
  D.jets = Array.from({ length: 6 }, () => { const j = makeJetMesh('su57'); j.root.userData.noGuard = true; j.root.position.set(0, -80, 60); G.world.add(j.root); return j; });
  D.next = 0;
}
const _gsM = new THREE.Matrix4(), _gsQ = new THREE.Quaternion(), _gsE = new THREE.Euler(), _gsS = v3(), _gsT = v3();
function gcSouthPut(B) {
  const D = G.gc.south; for (const q of B.P) { _gsQ.setFromEuler(_gsE.set(q.r.x, q.r.y, q.r.z)); _gsM.compose(q.p, _gsQ, _gsS.set(q.sx, q.sy, 1)); D.A.setMatrixAt(q.id, _gsM);
    _gsT.set(0, (GCX.h / 2 - 0.16) * q.sy, 0).applyQuaternion(_gsQ).add(q.p); _gsM.compose(_gsT, _gsQ, _gsS.set(q.sx, 1, 1)); D.S.setMatrixAt(q.id, _gsM); _gsT.set(0, GCX.h / 2 * q.sy + 0.08, 0).applyQuaternion(_gsQ).add(q.p); _gsM.compose(_gsT, _gsQ, _gsS.setScalar(q.top ? 1 : 0)); D.T.setMatrixAt(q.id, _gsM); }
  for (const m of [D.A, D.S, D.T]) m.instanceMatrix.needsUpdate = true;
}
/* a lump of it on its way: flies, bounces once, lies */
function gcChunk(x, y, z, vx, vy, vz, s) { const D = G.gc.south; D.bits.push({ id: D.next++ % 760, p: v3(x, y, z), v: v3(vx, vy, vz), r: v3(rand(0, 6), rand(0, 6), rand(0, 6)), w: v3(rand(-5, 5), rand(-5, 5), rand(-5, 5)), s: v3(s * rand(0.8, 1.7), s * rand(0.4, 0.8), s * rand(0.7, 1.2)), n: 0 }); }
function gcSouthRun(me) { /* one loop for all the lumps */
  const D = G.gc.south; if (D.run) return; D.run = true; G.updaters.push((dt) => { if (G.mode !== 'play') return true; if (!D.bits.length || dt <= 0) return; for (let i = D.bits.length - 1; i >= 0; i--) { const b = D.bits[i]; b.v.y -= 11 * dt; b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt); const g = G.groundAt(b.p.x, b.p.z) + b.s.y * 0.4; if (b.p.z > me.z - 7.5 && Math.abs(b.p.x) < 4) { b.p.z = me.z - 7.5; b.v.z = Math.min(b.v.z, 2); } /* never through the lorry */
      let rest = false; if (b.p.y < g) { b.p.y = g; if (b.n++ || b.v.y > -3) rest = true; else { b.v.y *= -0.28; b.v.x *= 0.5; b.v.z *= 0.5; b.w.multiplyScalar(0.5); } } if (rest) { b.r.x = rand(-0.3, 0.3); b.r.z = rand(-0.3, 0.3); } D.C.setMatrixAt(b.id, _gsM.compose(b.p, _gsQ.setFromEuler(_gsE.set(b.r.x, b.r.y, b.r.z)), b.s)); if (rest) D.bits.splice(i, 1); } D.C.instanceMatrix.needsUpdate = true; });
}
const GCDUST = [0.62, 0.59, 0.54];
/* one house: 'drop' = floor onto floor where it stands; 'tip' = the street side goes out from under it and it lies down across the road */
function gcHouseDown(B, me, how, hz) {
  if (B.down) return; B.down = true; removeCollider(B.wall); if (hz != null) { gcHouseHit(B, hz); S0later(0.34, () => gcHouseFall(B, me, how)); } else gcHouseFall(B, me, how);
}
/* the bomb first: what stood where it struck is blown out of the street side, the house stands a moment over the hole */
function gcHouseHit(B, hz) {
  const s = B.s; for (const q of B.P) { if (q.a || q.j > 1 || (q.k !== (hz > B.z ? 1 : 0) && q.j)) continue; q.gone = true; q.sx = q.sy = 0.001; const n = q.j ? 7 : 11; for (let i = 0; i < n; i++) gcChunk(q.p.x + rand(-3, 3), q.p.y + rand(-1, 1.6), q.p.z + rand(-5, 5), -s * rand(3, 17), rand(5, 19), rand(-10, 12), i % 4 ? rand(0.4, 1.3) : rand(1.4, 2.5)); }
  gcSouthPut(B);
}
function gcHouseFall(B, me, how) {
  const s = B.s, tip = how === 'tip', at = v3(s * (GCX.x + 6), 6, B.z), near = at.distanceTo(P.pos), k = clamp(1.25 - near / 190, 0.25, 1); let t = 0, dn = 0, th = 0;
  if (AU.ctx) { tone({ dur: 3.2, f: 56, f2: 23, gain: 0.95 * k, wet: 0.6 }); noiseBurst({ dur: 4.2, f: 640, f2: 80, gain: 1.05 * k, wet: 0.6, brown: true }); } if (tip) gcGroan(at, 1.5 * k); for (let i = 0; i < 7; i++) S0later(0.2 + i * 0.24, () => { SFX.impact(at); if (i % 2) SFX.metal(at); });
  for (const q of B.P) { q.done = !!q.gone; q.t0 = tip ? 0 : (q.a ? 0.22 : 0) + (q.k === B.i % 2 ? 0.3 : 0) + q.j * 0.06 + rand(0, 0.1); q.e = { x: q.h0.x - s * (tip ? 0 : rand(0.5, 4.6 - q.a * 2)), y: 0.55 + q.j * 0.85 + rand(0, 0.5), z: q.h0.z + rand(-1.8, 1.8), r: v3(rand(-0.42, 0.42), rand(-0.35, 0.35), rand(-0.45, 0.45)) }; }
  G.updaters.push((dt) => {
    if (G.mode !== 'play') return true; if (dt <= 0) return; t += dt; let on = 0;
    if (tip) th = Math.min(1.5, th + (0.12 + th * 1.75) * dt + 0.35 * dt);
    for (const q of B.P) { if (q.done) continue; on++;
      if (tip) { /* the whole of it about its foot; the upper floors hang back, so it bends as it goes */
        if (q.f) { /* it has struck: the shell breaks up and comes down flat */ q.f.v += 9.8 * dt; q.p.y = Math.max(q.f.y, q.p.y - q.f.v * dt); q.p.x += q.f.x * dt; const u = clamp((q.f.y0 - q.p.y) / Math.max(0.6, q.f.y0 - q.f.y), 0, 1); q.r.z = lerp(q.f.rz, s * 1.57 + q.e.r.z * 0.5, u); q.r.x = q.e.r.x * 0.5 * u; q.r.y = q.e.r.y * 0.6 * u; q.sx = lerp(1, 0.24, u * u); if (q.p.y > q.f.y) continue; q.done = true; dn++; G.shake = Math.max(G.shake, 1.0 * k); for (let i = 0; i < 9; i++) gcChunk(q.p.x + rand(-2, 2), q.p.y + rand(0, 1.6), q.p.z + rand(-6, 6), rand(-6, 6), rand(2, 8), rand(-5, 6), rand(0.3, 1.3)); gcSlam(q.p, 7, 1); continue; }
        const a = Math.max(0, th - 0.055 * q.j * Math.min(1, th * 2)), rx = Math.abs(q.h0.x) - GCX.x, ry = q.h0.y, c = Math.cos(a), n = Math.sin(a), sink = Math.min(1.4, t * 1.1); q.p.set(s * (GCX.x + rx * c - ry * n), Math.max(ry * c + rx * n - sink, 0.7 + q.a * 1.1), q.h0.z + q.e.r.x * a * 1.6); q.r.set(q.e.r.x * a * 0.35, 0, s * a);
        if (a > 1.0 + q.e.r.y * 0.4 || q.p.y <= 0.75 + q.a * 1.1) q.f = { y: 0.75 + q.a * 1.25 + rand(0, 0.5), y0: q.p.y, v: 3 + ry * 0.35, x: -s * rand(0.5, 3), rz: q.r.z };
      } else { const u = Math.max(0, t - q.t0), y = q.h0.y - 4.9 * u * u; if (y > q.e.y) { const f = clamp((q.h0.y - y) / Math.max(1, q.h0.y - q.e.y), 0, 1), g = f * f; q.p.set(lerp(q.h0.x, q.e.x, g), y, lerp(q.h0.z, q.e.z, g)); q.r.copy(q.e.r).multiplyScalar(g); q.sy = lerp(1, 0.75, g); }
        else { q.done = true; q.p.set(q.e.x, q.e.y, q.e.z); q.r.copy(q.e.r); q.sy = 0.34 + (q.top ? 0.2 : 0); for (let i = 0; i < 4; i++) gcChunk(q.p.x - s * rand(0, 4), q.p.y + rand(0, 2), q.p.z + rand(-6, 6), -s * rand(1, 8), rand(1, 7), rand(-3, 5), rand(0.25, 1.1)); if (q.a === 0) gcSlam(q.p, 4, 0.8, -s); } }
      if (Math.random() < dt * 9) particle({ x: q.p.x - s * rand(0, 5), y: q.p.y + rand(-1, 2), z: q.p.z + rand(-6, 6), vx: -s * rand(0, 4), vy: rand(-2, 3), vz: rand(0, 5), life: rand(3, 6), size: rand(1.6, 3), size1: rand(6, 11), alpha: 0.48, color: GCDUST, drag: 1 }); }
    gcSouthPut(B); G.shake = Math.max(G.shake, on ? 0.55 * k : 0); if (!on || t > 7) return true; });
}
/* where a floor lands: the dust it drives out along the ground, down the street after us */
function gcSlam(p, n, k, side = 0) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(5, 13) * k; particle({ x: p.x + rand(-3, 3), y: rand(0.6, 3), z: p.z + rand(-5, 5), vx: Math.cos(a) * v * 0.7 + side * 6, vy: rand(0.6, 5), vz: Math.abs(Math.sin(a)) * v + 3, life: rand(3.5, 8), size: rand(2.2, 4), size1: rand(8, 15), alpha: 0.46, color: GCDUST, drag: 0.8 }); } }
/* one bomb, let go short of the house: carried on by the speed of the aircraft, nose dropping */
function gcBombGo(j, to, T, fn) { const D = G.gc.south, g = D.bombs[D.bi = ((D.bi ?? -1) + 1) % D.bombs.length], a = j.root.position.clone().add(v3(0, -1.4, 0)), o = v3(); let t = 0; SFX.whistle(to); G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / T), h = 1.45 * k - 0.45 * k * k; o.copy(g.position); g.position.set(lerp(a.x, to.x, h), lerp(a.y, to.y, 0.35 * k + 0.65 * k * k), lerp(a.z, to.z, h)); if (t > dt) { g.lookAt(o); } if (k < 1 && G.mode === 'play') return; g.position.set(0, -60, 400); fn(); return true; }); }
/* the run of bombs, row by row: [row, how far behind us it falls, how the left and the right house go] */
const GCRUN = [[0, 150, 'drop', 'drop'], [1, 134, 'drop', 'drop'], [2, 118, 'drop', 'tip'], [3, 102, 'drop', 'drop'], [4, 86, 'tip', 'drop'], [5, 70, 'drop', 'drop'], [6, 55, 'drop', 'tip'], [7, 42, 'drop', 'drop'], [8, 31, 'tip', 'drop'], [9, 24, 'tip', 'tip']];
function gcBombs(S, me) {
  const D = G.gc.south, F = { t: 1.9, from: 640, sp: 185, alt: 50 }, lead = (F.from - 210) / F.sp + F.t, row = (i) => GCX.z0 + i * GCX.pitch, X = { hit: 0, done: false, pass: 0 }, see = (s) => { const v = me.v, a = Math.min(s, Math.max(0, (me.vt - v) / 1.7)); return me.z + v * s + 0.85 * a * a + 1.7 * a * (s - a); };
  gcSouthRun(me);
  for (let q = 0; q < 5; q++) S.until(() => see(lead) >= row(q * 2) + GCRUN[q * 2][1]).then(() => {
    X.pass++; const z = row(q * 2), J = [-1, 1].map((s) => jetPass([s * 17 + rand(-2, 2), F.alt + (s > 0 ? 7 : 0), z - F.from - (s > 0 ? 34 : 0)], [s * 11, F.alt + 34, z + 1100], { color: 'su57', pool: true, speed: F.sp, weave: 0.6, maxVoice: 3 })); X.jet = J[0]; let felt = false;
    G.updaters.push(() => { if (G.mode !== 'play') return true; if (J[0].root.position.z > P.pos.z - 20 && !felt) { felt = true; G.shake = Math.max(G.shake, 0.55); for (let i = 0; i < 16; i++) particle({ x: me.x + rand(-7, 7), y: G.groundAt(0, me.z) + rand(0.2, 1), z: me.z + rand(-12, 6), vx: rand(-4, 4), vy: rand(0.5, 2), vz: rand(4, 12), life: rand(1, 2.4), size: 0.8, size1: 3.4, alpha: 0.3, color: [0.8, 0.79, 0.78], drag: 1.4 }); return true; } });
    for (const i of [q * 2, q * 2 + 1]) S.until(() => see(F.t) >= row(i) + GCRUN[i][1]).then(() => { [-1, 1].forEach((s, e) => S.later(e * 0.28, () => { const B = D.H.find((b) => b.i === i && b.s === s), to = v3(s * (GCX.x - 0.4), 2.5, B.z + rand(-4, 4)); gcBombGo(J[e], to, F.t, () => { gcBig(to, s, i); gcHouseDown(B, me, GCRUN[i][2 + e], to.z); if (e === 1) { X.hit = i + 1; if (i % 2 === 0) gcPyre((i % 4 ? -1 : 1) * 34, B.z - 6, 3.4 + i * 0.1, i); } if (i === 9 && e === 1) X.done = true; }); })); });
  });
  return X;
}
/* one heavy bomb. In order: a white flash that lights both sides of the street, the ball of fire, the blast wave seen as a ring of torn-up
   snow and dust running out along the ground, the glass of the houses beside it, a column of black earth five floors high, and grit coming down */
function gcBig(p, s, n) {
  const d = p.distanceTo(P.pos), g0 = G.groundAt(p.x, p.z), L = GCDUST; FX.explosion(p, 2.3); SFX.explosion(p, 3.4); if (AU.ctx) { const k = clamp(1.3 - d / 210, 0.3, 1.1); tone({ dur: 1.7, f: 74, f2: 21, gain: 1.15 * k, wet: 0.35 }); noiseBurst({ dur: 0.16, f: 3200, f2: 500, gain: 0.8 * k, wet: 0.2 }); }
  flashLight(v3(p.x - s * 5, 7, p.z), 0xffd9a0, 420, 120, 0.34); G.shake = Math.max(G.shake, clamp(1.9 - d * 0.011, 0.3, 1.5));
  for (let i = 0; i < 3; i++) particle({ add: true, x: p.x - s * 2, y: p.y + 3 + i, z: p.z, life: 0.16 + i * 0.05, size: 30 - i * 6, size1: 44, alpha: 1, color: [2.6, 2.3, 1.8], color1: [1.6, 0.9, 0.4] });
  for (let i = 0; i < 40; i++) { const a = rand(0, TAU), v = rand(3, 15); particle({ add: true, x: p.x, y: p.y + rand(0, 4), z: p.z, vx: Math.cos(a) * v - s * 5, vy: rand(5, 25), vz: Math.sin(a) * v, life: rand(0.7, 1.7), size: rand(4, 7), size1: rand(9, 15), alpha: 0.9, color: [2.1, 1.25, 0.5], color1: [0.8, 0.13, 0.01], drag: 1.9 }); }
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, v = rand(36, 46); particle({ x: p.x + Math.cos(a) * 3, y: g0 + rand(0.4, 1.4), z: p.z + Math.sin(a) * 3, vx: Math.cos(a) * v, vy: rand(0.4, 2.4), vz: Math.sin(a) * v, life: rand(0.9, 1.5), size: 2, size1: rand(6, 9), alpha: 0.5, color: [0.78, 0.76, 0.73], drag: 1.7 }); }
  for (let i = 0; i < 46; i++) { const h = rand(10, 34); particle({ x: p.x + rand(-2, 2), y: g0 + 1, z: p.z + rand(-2, 2), vx: rand(-4, 4) - s * 2, vy: h, vz: rand(-4, 4), life: rand(2.6, 5), size: rand(1.6, 3), size1: rand(6, 11), alpha: 0.72, color: [0.16, 0.145, 0.13], color1: [0.4, 0.38, 0.35], grav: 11, drag: 0.55 }); }
  for (let i = 0; i < 46; i++) { const a = rand(0, TAU), r = rand(4, 22); particle({ x: p.x, y: g0 + 1, z: p.z, vx: Math.cos(a) * r - s * 5, vy: rand(12, 36), vz: Math.sin(a) * r, life: rand(2, 3.8), size: rand(0.2, 0.85), color: [0.15, 0.14, 0.13], grav: 14, drag: 0.15 }); }
  for (let i = 0; i < 26; i++) particle({ x: p.x + rand(-4, 4), y: p.y + rand(4, 14), z: p.z + rand(-4, 4), vx: rand(-3, 3), vy: rand(4, 13), vz: rand(-3, 3), life: rand(4, 7.5), size: rand(4, 6), size1: rand(12, 19), alpha: 0.6, color: [0.12, 0.11, 0.1], color1: [0.36, 0.34, 0.32], drag: 1.1, grav: -0.5 });
  /* every pane within reach, both sides of the street */
  for (const B of G.gc.south.H) if (!B.down && Math.abs(B.i - n) < 3) for (let i = 0; i < 16; i++) particle({ add: i % 3 === 0, x: B.s * (GCX.x - 0.2), y: rand(1.5, B.nj * GCX.h - 1), z: B.z + rand(-11, 11), vx: -B.s * rand(2, 9), vy: rand(-1, 3), vz: Math.sign(B.z - p.z || 1) * rand(1, 7), life: rand(0.8, 1.7), size: rand(0.1, 0.28), color: i % 3 ? [0.75, 0.82, 0.86] : [1, 0.8, 0.5], grav: 12 });
  if (d < 75) for (let i = 0; i < 12; i++) S0later(0.7 + i * 0.09, () => SFX.impact(P.pos.clone().add(v3(rand(-3, 3), 1.2, rand(-3, 3))))); void L;
}
/* the earth a bomb throws up at a wall's foot */
function cpDirt(p) { for (let i = 0; i < 22; i++) { const a = rand(0, TAU), r = rand(2, 11); particle({ x: p.x, y: 0.6, z: p.z, vx: Math.cos(a) * r, vy: rand(6, 20), vz: Math.sin(a) * r, life: rand(1.4, 2.6), size: rand(0.12, 0.5), color: [0.2, 0.19, 0.18], grav: 13 }); } }
/* the whole of it, from the first sound of them to the road above the town */
async function gcWayOut(S, X, A) {
  const { me } = X, { kang, lee, yoon, han } = A, crew = [kang, lee, yoon, han], duck = (v) => crew.forEach((a, i) => S.later(i * 0.12, () => { const q = a.rideK; if (!q) return; q.duck = v; }));
  me.vt = 16; /* 58 km/h: foot down */ const R = gcBombs(S, me); S.obj(null); await S.until(() => R.pass > 0); for (const a of [han, lee]) if (a.rideK) a.rideK.at = () => (R.jet && R.jet.root.parent && R.jet.root.position.z < me.z + 30 ? R.jet.root.position : null);
  S.later(0.9, () => S.sayBg('한지운 하사', '전투기! 숙여!', { dur: 1.3 })); await S.until(() => R.hit >= 1); for (const a of [han, lee]) if (a.rideK) a.rideK.at = null; duck(1); S.sayBg('강태현 상사', '밟아! 멈추지 마!', { dur: 1.5 });
  /* every row that falls comes up through the wheels */
  let n = R.hit; S.every(0.05, () => { if (R.hit > n) { n = R.hit; me.hop = 0.05 + n * 0.012; } return n >= 10; });
  await S.until(() => R.hit >= 7); S.sayBg('강태현 상사', '엎드려! 꽉 잡아!', { dur: 1.6 }); duck(1.5); const o0 = P.ride.off[1]; await S.until(() => R.done); S.tween(0.7, (k) => { P.ride.off[1] = o0 - 0.42 * k; });
  /* the last two shut the road behind our tail, and what they drive before them goes over us */
  me.hop = 0.24; const f0 = scene.fog.density; await S.wait(1.15); G.shake = Math.max(G.shake, 1.3); let on = true; S.every(0.05, () => { if (!on) return true; for (let i = 0; i < 5; i++) particle({ x: me.x + rand(-6, 6), y: G.groundAt(0, me.z) + rand(0.4, 6), z: me.z - 11, vx: rand(-2, 2), vy: rand(-0.4, 1.6), vz: me.v + rand(7, 14), life: rand(1.4, 2.6), size: rand(2, 3.4), size1: rand(6, 9), alpha: 0.42, color: GCDUST, drag: 0.35 }); });
  if (AU.ctx) noiseBurst({ dur: 5.5, f: 460, f2: 140, gain: 0.9, att: 0.5, wet: 0.35, brown: true }); await S.tween(1.0, (k) => { scene.fog.density = lerp(f0, 0.17, k * k); pyHaze(k); gcVeil(1 - k); }); gcAlight(); gcVeil(0); await S.wait(1.5); on = false;
  return () => S.tween(5.5, (k) => { scene.fog.density = lerp(0.17, 0.0009, 1 - Math.pow(1 - k, 4)); pyHaze(1 - smooth(clamp(k * 1.5, 0, 1))); gcVeil(smooth(clamp((k - 0.12) * 1.8, 0, 1))); P.ride.off[1] = lerp(o0 - 0.42, o0, smooth(clamp(k * 1.6, 0, 1))); if (k > 0.3) for (const a of crew) if (a.rideK) a.rideK.duck = 0; });
}
/* one of them, low over the street while we run for the lorries */
function gcOver(S, x, z) { const j = jetPass([x, 58, z - 620], [x + 8, 78, z + 900], { color: 'su57', pool: true, speed: 190, weave: 0.6, maxVoice: 2 }); G.updaters.push(() => { if (G.mode !== 'play') return true; if (j.root.position.z < P.pos.z) return; G.shake = Math.max(G.shake, 0.6); return true; }); }
/* the smoke columns and the glow of fires carry no fog of their own: inside the dust they go with everything else */
function gcVeil(k) { G.gc.veil = k; PS.norm.mat.uniforms.uVeil.value = 1 - k; if (RIB.mesh) RIB.mesh.visible = k > 0.5; for (const c of hgSmokeBatch(false).cols) { c.op0 ??= c.op; c.op = c.op0 * k; } }
/* what the rest of the wave did while we saw nothing: the town alight from one side to the other */
function gcAlight() {
  const L = [[-52, 610, 3.6], [58, 560, 4], [-96, 520, 5], [104, 600, 4.4], [-150, 590, 4.6], [156, 500, 5.4], [-60, 440, 5], [70, 420, 5.4], [-120, 390, 6], [128, 360, 6], [-170, 300, 6.4], [176, 270, 6.4], [-90, 270, 6], [84, 300, 6]];
  for (const [i, [x, z, s]] of L.entries()) { hgSmokeCol(v3(x, 8, z), { h: 150 + s * 38, r: 11 + s * 3.2, n: 24, period: 46 + s * 3 + i % 5, drift: [0.24 + (i % 4) * 0.05, -0.1 - (i % 3) * 0.05], color: new THREE.Color(i % 3 ? 0x2b2826 : 0x3a3532), op: 0.8 }); addEmitter(v3(x, 13, z), 'fire', 4.2, 9); for (const [dx, dy, q, w] of [[0, 17, 0xff8a3a, 34], [9, 13, 0xffb060, 16]]) { const g = glow(x + dx, dy, z + 7, q, w), w0 = g.scale.x; G.updaters.push(() => { if (!g.parent) return true; g.scale.setScalar(w0 * (0.86 + 0.14 * Math.sin(G.time * (4.6 + i * 0.3) + x)) * Math.max(0.001, G.gc.veil ?? 1)); }); } }
}
/* the row of bombed-out blocks behind the houses, the road, the lamps, the wrecks at its edges */
function gcSouthTown() {
  const top = [], hs = [30, 200, 40, 20], mt = (u) => mat(`fac_${u}_0.02_0.45`, { map: `facade:${u}:0.02:0.45` });
  for (const [z0, z1] of [[296, 352], [364, 418], [430, 484], [496, 550], [562, 616], [628, 668]]) for (const s of [-1, 1]) for (const [c, x0, x1] of [[0, 15, 38], [1, 44, 74], [2, 86, 122], [3, 134, 180]]) { if (!c && z0 > 300) continue; const w = x1 - x0 - (c ? rand(1, 6) : 0), d = z1 - z0 - rand(2, 9), x = s * (x0 + x1) / 2, z = (z0 + z1) / 2, h = rand(8, 19); top.push([x, z, w, d, h + 0.5]); addBox(x, 0, z, w, h, d, mt(pick(hs)), { tile: 7, cast: c < 2 }); addBox(x, h, z, w + 0.3, 0.5, d + 0.3, MT.snowM(), { collide: false, cast: false }); }
  gcRoofs(top); const LP = gcVC(); for (let z = 298; z < 660; z += 24) for (const s of [-1, 1]) gcLampPost(LP, s * 8.6, z + (s > 0 ? 12 : 0), s, Math.random() < 0.3); LP.mesh(G.world);
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, z = rand(300, 650), x = s * rand(6, 7.6); Math.random() < 0.7 ? carProp(x, z, rand(-0.25, 0.25), pick([0x4a5560, 0x6a2a2a, 0x2a3a5a, 0x777777]), Math.random() < 0.6, false) : rubble(x + s * 1.5, z, rand(0.6, 1)); }
}
