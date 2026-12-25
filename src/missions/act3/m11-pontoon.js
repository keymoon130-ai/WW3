/* ================= Thaw, stage 2: the pontoon =================
   Volkov's command tank is already out on the bridge when we top the bank. His sappers blow the bridge behind him bay by bay; we run after
   him over what is left of it, get a hold of the tail, lie flat under the gun as it swings over, crawl up on the turret and put a grenade
   down his hatch while the last two bays go down the river with the tank on them. Everything from our own eyes, no cutscene.
   PB: the bridge (bays, raft), its tank and where we are on it. The deck is part of the ground function (G.groundAt), tilt and all. */
const PB_TOP = 0.55, PB_W = -5.6; /* deck over the waterline, the waterline */
let PB = null;
const pbMats = () => ({ hull: mat('pbHull', { map: 'metal', color: 0x8d9674, rough: 0.78, metal: 0.08 }), tread: mat('pbTread', { map: 'metal', color: 0xb4b2a2, rough: 0.62, metal: 0.15 }), dark: mat('pbDark', { color: 0x24261f, rough: 0.9 }), rust: mat('pbTorn', { map: 'rust', color: 0x8a7a6c, rough: 0.85, metal: 0.2 }) });
/* one bay of a ribbon bridge: a flat-bottomed hull with raked bows, two worn treadways with grip bars, kerbs, couplings. torn: the south end blown off */
function pbBayMesh(torn) {
  const g = new THREE.Group(), M = pbMats(), z1 = torn ? 1.35 : 3.24, L = z1 + 3.24, mz = (z1 - 3.24) / 2, R = mulberry32(torn ? 91 : 17), box = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => mk(g, boxGeo(w, h, d, 1.6), m, x, y, z, rx, ry, rz);
  const hull = sideExtrude([[-4.1, 0.49], [4.1, 0.49], [4.1, 0.26], [3.3, -0.45], [-3.3, -0.45], [-4.1, 0.26]], L, 0.03); hull.rotateY(-Math.PI / 2); mk(g, hull, M.hull, 0, 0, mz);
  for (const s of [-1, 1]) { box(1.55, 0.05, L - 0.06, M.tread, s * 1.4, 0.505, mz); for (let z = -3.0; z < z1 - 0.1; z += 0.36) box(1.5, 0.03, 0.05, M.tread, s * 1.4, 0.535, z); /* grip bars */
    box(0.1, 0.13, L - 0.1, M.hull, s * 3.78, 0.56, mz); for (let z = -2.8; z < z1 - 0.2; z += 1.4) { box(0.2, 0.05, 0.3, M.dark, s * 3.3, 0.51, z); mk(g, new THREE.CylinderGeometry(0.045, 0.055, 0.16, 8), M.dark, s * 3.98, 0.57, z); } /* lashing plates, cleats */
    box(0.07, 0.03, L - 0.1, M.dark, s * 2.35, 0.5, mz); /* the seam where the bow folds */
    for (const e of torn ? [-1] : [-1, 1]) { box(0.34, 0.26, 0.16, M.dark, s * 1.4, 0.3, e * 3.27); box(0.2, 0.2, 0.14, M.dark, s * 3.0, 0.28, e * 3.26); } }
  if (torn) for (let i = 0; i < 22; i++) { const x = -3.9 + i * 0.37 + R() * 0.1, l = 0.35 + R() * 0.75, up = R() * 1.5 - 0.55; box(0.3 + R() * 0.18, 0.025, l, i % 3 ? M.rust : M.hull, x, 0.42 - R() * 0.12 + Math.sin(-up) * -l * 0.4, z1 + Math.cos(up) * l * 0.42, -up, R() * 0.5 - 0.25, R() * 0.4 - 0.2); if (i % 2) box(0.06, 0.06, 0.5 + R() * 0.7, M.dark, x, -0.1 + R() * 0.3, z1 + 0.2, R() * 0.6 - 0.3, R() * 0.8 - 0.4); }
  mergeLocal(g); return g;
}
const pbClone = (t) => { const g = new THREE.Group(); for (const c of t.children) { const m = new THREE.Mesh(c.geometry, c.material); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
function pbBuild() {
  document.body.classList.remove('cling'); pbUnder(false); const reset = document.getElementById('pbUnder'); if (reset) reset.remove();
  const M = pbMats(), whole = pbBayMesh(false), torn = pbBayMesh(true), bays = [];
  for (let i = 0; i < 9; i++) { const z = -44 - i * 6.6, g = new THREE.Group(); g.rotation.order = 'YXZ'; g.position.set(150, PB_W, z); const a = pbClone(whole); g.add(a); let b = null; if (i >= 2 && i <= 4) { b = pbClone(torn); b.visible = false; g.add(b); } G.world.add(g); bays.push({ g, whole: a, torn: b, i, z0: z, s1: 3.32, inv: new THREE.Matrix4(), n: v3(0, 1, 0), c: v3(), p: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 }, v: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 }, t: null, sunk: false }); }
  G.pons = bays;
  /* a ramp plate at each bank */
  const ramps = [[-36.4, -40.9], [-104.6, -100.05]].map(([z0, z1]) => { const y0 = G.groundAt(150, z0) + 0.05, y1 = PB_W + PB_TOP, L = Math.hypot(z1 - z0, y1 - y0), g = new THREE.Group(), box = (w, h, d, m, x, y, z) => mk(g, boxGeo(w, h, d, 1.6), m, x, y, z); g.position.set(150, (y0 + y1) / 2 - 0.03, (z0 + z1) / 2); g.rotation.x = Math.atan2(y0 - y1, z0 - z1) * -1 * (z0 > z1 ? 1 : 1); if (z0 < z1) g.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
    for (const s of [-1, 1]) { box(2.6, 0.07, L, M.hull, s * 1.5, 0, 0); for (let z = -L / 2 + 0.2; z < L / 2; z += 0.36) box(2.3, 0.03, 0.05, M.tread, s * 1.5, 0.045, z); box(0.1, 0.14, L, M.dark, s * 2.86, 0.03, 0); } mergeLocal(g); G.world.add(g); return { z0: Math.max(z0, z1), z1: Math.min(z0, z1), a: z0, ya: y0, b: z1, yb: y1 }; });
  /* the old bridge's truss, carried down and stuck on the bed: what the raft fetches up against */
  { const g = new THREE.Group(), R = mulberry32(5), st = MT.rust(), bar = (a, b, w) => { const d = v3().subVectors(b, a), m = mk(g, boxGeo(w, w, d.length(), 1.2), st, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.order = 'YXZ'; m.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0); };
    for (const x of [0, 3.2]) { bar(v3(x, 0, -8), v3(x, 0, 8), 0.34); bar(v3(x, 3.4, -6.6), v3(x, 3.4, 6.2), 0.34); for (let i = -4; i < 4; i++) { bar(v3(x, 0, i * 1.7), v3(x, 3.4, i * 1.7 + 0.1), 0.16); bar(v3(x, i % 2 ? 0 : 3.4, i * 1.7), v3(x, i % 2 ? 3.4 : 0, (i + 1) * 1.7), 0.14); } } for (let i = -4; i <= 4; i++) { bar(v3(0, 0, i * 1.7), v3(3.2, 0, i * 1.7), 0.2); if (i % 2 && R() < 0.8) bar(v3(0, 3.4, i * 1.7), v3(3.2, 3.4, i * 1.7), 0.16); }
    mergeLocal(g); g.rotation.set(0.1, 0.12, -0.42); g.position.set(165.2, -6.3, -75.5); G.world.add(g); addBox(168, -6.4, -73, 4.4, 3, 6, MT.concrete(), { tile: 2 }); addCollider(164, -6, -84, 169, -3, -67, {}); }
  /* the anchor our eyes hang from while the script has us; the raft; the thin black hole under his lid */
  const raft = new THREE.Object3D(); raft.rotation.order = 'YXZ'; raft.position.set(150, PB_W, -80.3); G.world.add(raft); const eye = new THREE.Object3D(); G.world.add(eye);
  PB = { bays, ramps, raft, eye, r: { on: false, d: 0, dv: 0, cap: 0, roll: 0, rv: 0, tip: 0 }, tank: null, cutI: 0, cutT: -9, lastBay: null, off: false };
  const g0 = G.groundAt, B = PB;
  B.bed = g0; B.deck = (x, z) => { let y = -99; for (const b of bays) { if (b.sunk) continue; const dx = x - b.c.x, dz = z - b.c.z; if (dx * dx + dz * dz > 32) continue; const h = b.c.y - (b.n.x * dx + b.n.z * dz) / b.n.y, e = b.inv.elements, lx = e[0] * x + e[4] * h + e[8] * z + e[12], lz = e[2] * x + e[6] * h + e[10] * z + e[14]; if (Math.abs(lx) < 4.05 && lz > -3.32 && lz < b.s1 && h > y) y = h; }
    if (y < -90 && Math.abs(x - 150) < 3) for (const r of ramps) if (z <= r.z0 && z >= r.z1) y = lerp(r.ya, r.yb, (z - r.a) / (r.b - r.a)); return y; };
  G.groundAt = (x, z) => { const y = g0(x, z); return Math.abs(x - 150) < 18 && z < -36 && z > -105 ? Math.max(y, B.deck(x, z)) : y; };
  G.floeStop = pbFloe; for (const f of G.floes || []) if (f.position.x > 140 && f.position.x < 159) f.position.x -= 19;
  G.updaters.push((dt) => { if (PB !== B) return true; pbTick(dt); });
  pbTick(1 / 60);
}
/* ice coming down fetches up against the bridge, and goes on when it is gone */
function pbFloe(f) { const p = f.position, R = f.geometry.parameters.width * 0.62, B = PB; if (!B) return false; let lim = 1e9; for (const b of B.bays) if (!b.sunk && Math.abs(p.z - b.c.z) < 3.3 + R) lim = Math.min(lim, b.c.x - 4.3 - R); if (Math.abs(p.z + 75.5) < 9 + R && p.x < 165) lim = Math.min(lim, 163 - R); return p.x < 162 && p.x > lim && p.x < lim + 6; }
function pbGroan(p, k = 1) { const s = spatial(p, 30); if (s.g < 0.03) return; const f = rand(58, 96); tone({ dur: rand(1.1, 1.9), f, f2: f * rand(0.55, 0.8), type: 'sawtooth', gain: 0.2 * k * s.g, att: 0.25, pan: s.pan }); noiseBurst({ dur: rand(0.7, 1.4), f: rand(500, 900), f2: 260, type: 'bandpass', q: 7, gain: 0.5 * k * s.g, att: 0.1, pan: s.pan }); }
const pbSpray = (x, z, n, up = 5, w = 3) => { for (let i = 0; i < n; i++) particle({ x: x + rand(-w, w), y: PB_W + 0.1, z: z + rand(-w, w), vx: rand(-1.6, 1.6), vy: rand(up * 0.3, up), vz: rand(-1.6, 1.6), life: rand(0.7, 1.5), size: rand(0.3, 0.7), size1: rand(1.2, 2.2), alpha: 0.5, color: [0.78, 0.84, 0.88], grav: 9, drag: 0.6 }); };
/* the bridge, the raft and the tank, every frame */
function pbTick(dt) {
  const B = PB, T = B.tank, R = B.r, t = G.time; dt = Math.min(dt, 0.05);
  if (R.on) { /* adrift: carried off with the current, turning, until it fetches up on the wreck and rides up on it */
    const goal = R.cap * 7.6; R.dv = damp(R.dv, clamp((goal - R.d) * 0.5, 0, R.cap >= 1 ? 1.9 : 0.5), 1.2, dt); R.d += R.dv * dt; if (R.cap >= 1 && !R.hit && R.d > 7.0) { R.hit = true; if (B.onHit) B.onHit(); }
    R.rv += ((R.tip - R.roll) * 5 - R.rv * 1.7) * dt; R.roll += R.rv * dt; const k = R.d / 7.6;
    B.raft.position.set(150 + R.d, PB_W - 0.06 + Math.sin(t * 1.1) * 0.05 + Math.abs(R.roll) * 0.6, -80.3 + Math.sin(k * 1.8) * 0.6); B.raft.rotation.set(Math.sin(t * 0.9) * 0.018, k * 0.26, R.roll + Math.sin(t * 0.7 + 1) * 0.022); B.raft.updateMatrixWorld(true); }
  for (const b of B.bays) { const p = b.p, g = b.g;
    if (R.on && (b.i === 5 || b.i === 6)) { g.position.set(0, 0, b.i === 5 ? 3.3 : -3.3).applyMatrix4(B.raft.matrixWorld); g.quaternion.copy(B.raft.quaternion); }
    else { const load = T && T.stage === 'deck' ? Math.exp(-Math.pow((T.z - b.z0) / 5.2, 2)) : 0, dz = T ? T.z - b.z0 : 0;
      const to = b.t || { x: 0, y: -0.17 * load, z: 0, rx: clamp(dz / 6.6, -1.4, 1.4) * load * 0.035, ry: 0, rz: 0 }, w = b.t ? b.k || 1.6 : 5;
      for (const q in to) { b.v[q] += ((to[q] - p[q]) * w * w * (b.t ? 0.55 : 1) - b.v[q] * w * (b.t ? 1.1 : 1.8)) * dt; p[q] += b.v[q] * dt; }
      const free = b.t ? 1 : 0.35; g.position.set(150 + p.x, PB_W + p.y + Math.sin(t * 1.2 + b.i) * 0.045 * (1 + free), b.z0 + p.z); g.rotation.set(p.rx + Math.sin(t * 1.05 + b.i * 0.8) * 0.014 * free, p.ry, p.rz + Math.sin(t * 0.83 + b.i * 1.3) * 0.016 * free);
      if (b.t && b.going) { b.gt = (b.gt || 0) + dt; if (Math.random() < dt * 26 && b.gt < 5) pbSpray(g.position.x + rand(-3, 3), g.position.z, 1, 2.4, 2.4); if (p.y < -0.95) b.sunk = true; if (p.y < -3.2) g.visible = false; } }
    g.updateMatrixWorld(true); b.inv.copy(g.matrixWorld).invert(); b.c.set(0, PB_TOP, 0).applyMatrix4(g.matrixWorld); b.n.set(0, 1, 0).transformDirection(g.matrixWorld); }
  if (T) pbTank(T, dt);
}
/* a coupling goes: the bay north of it is torn open and hangs loose */
function pbCut(j) {
  const B = PB, b = B.bays[j + 1], a = B.bays[j], z = a.z0 - 3.3, p = v3(150 + rand(-1, 1), PB_W + 0.5, z); if (!b) return;
  if (b.torn) { b.whole.visible = false; b.torn.visible = true; b.s1 = 1.55; const s = j % 2 ? 1 : -1; b.t = { x: s * 0.55, y: -0.1, z: -0.12, rx: -0.03, ry: s * 0.07, rz: s * [0, 0.09, 0.15, 0.06][j] }; b.v.rz += s * 0.5; b.v.y -= 0.4; b.k = 1.9; }
  for (const c of B.bays) if (c !== b && !c.t && Math.abs(c.i - j) < 4) { c.v.y += 0.55 / (1 + Math.abs(c.i - j - 0.5)); c.v.rx += rand(-0.12, 0.12); }
  explode(p, { water: true, noPlayer: true, noAlly: true, size: 1.5, dmg: 0, vdmg: 0 }); const d = P.pos.distanceTo(p); G.shake = Math.max(G.shake, clamp(1.5 - d * 0.05, 0.2, 1.2)); if (d < 14) { P.punchP += 0.05; P.punchY += rand(-0.05, 0.05); SFX.ring(1.4); }
  for (let i = 0; i < 46; i++) { const h = Math.random(); particle({ x: p.x + rand(-3.6, 3.6), y: PB_W + 0.2, z: z + rand(-0.8, 0.8), vx: rand(-2, 2), vy: 5 + h * 15, vz: rand(-1.8, 1.8), life: rand(0.9, 1.7), size: rand(0.5, 1.1), size1: rand(1.4, 2.6), alpha: 0.5, color: h < 0.3 ? [0.55, 0.58, 0.58] : [0.82, 0.87, 0.9], grav: 10, drag: 0.35 }); }
  for (let i = 0; i < 16; i++) particle({ x: p.x + rand(-3, 3), y: PB_W + 0.6, z, vx: rand(-7, 7), vy: rand(5, 13), vz: rand(-6, 6), life: rand(1, 1.9), size: rand(0.12, 0.3), size1: 0.15, alpha: 1, color: [0.1, 0.1, 0.09], grav: 11 });
  skyPuff(p.clone().add(v3(0, 3, 0)), { v: v3(0.6, 1.1, 0), life: 7, s0: 2, s1: 7, c: [0.5, 0.5, 0.49], a: 0.22 }); pbGroan(p, 1.3); B.cutT = G.time;
}
function pbSink(b) { if (b.going) return; b.going = true; const s = b.i % 2 ? 1 : -1; b.t = { x: b.p.x + 0.8, y: -4.2, z: b.p.z, rx: 0.22 * s, ry: b.p.ry + 0.2 * s, rz: 0.5 * s }; b.k = 0.75; pbGroan(b.c, 1); pbSpray(b.c.x, b.c.z, 14, 5, 3); }
/* ---- the tank ---- */
function pbTankMake() {
  const v = new Vehicle('tank', 150, -51.2, { command: true, yaw: 0, scale: 1.05, armed: false, invuln: true, sway: false, ghost: true, noMark: true }), m = v.m, tur = m.turret, M = { gn: mat('t9gnD', {}), dk: mat('pbHole', { color: 0x050505, rough: 1 }), st: mat('steel', {}) }; v.size = [v.size[0], 0.75, v.size[2]]; v.pose = true; m.root.rotation.order = 'YXZ'; let antN = 0;
  const off = m.officer; off.root.scale.setScalar(0.95); off.root.position.y = -0.35;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), M.dk); hole.rotation.x = -Math.PI / 2; hole.position.set(-0.48, 0.757, 0.12); tur.add(hole);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 6, 24), M.gn); rim.rotation.x = Math.PI / 2; rim.position.set(-0.48, 0.765, 0.12); tur.add(rim);
  const lid = new THREE.Group(); lid.position.set(-0.48, 0.79, -0.19); mk(lid, new THREE.CylinderGeometry(0.31, 0.31, 0.05, 26), M.gn, 0, 0, 0.31); mk(lid, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 22), M.gn, 0, -0.03, 0.31); mk(lid, boxGeo(0.2, 0.05, 0.1), M.gn, 0, 0, 0.0); mk(lid, new THREE.TorusGeometry(0.06, 0.012, 5, 14, Math.PI), M.st, 0, 0.025, 0.42); mk(lid, new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), M.st, 0, 0, -0.03, 0, 0, Math.PI / 2); tur.add(lid); lid.rotation.x = -1.95; for (const c of tur.children) if (c.geometry && c.geometry.parameters && c.geometry.parameters.height === 2.6) { const i = antN++; c.position.set([-1.12, 1.12, 1.2][i], 1.78, [1.42, 1.44, 0.95][i]); } /* the aerials at the corners, out of the way up */
  const T = PB.tank = { v, m, off, lid, lidTo: 1.95, x: 150, z: -51.2, vz: 0, yaw: 0, stage: 'deck', go: false, grab: false, limit: -75.4, pitch: 0, roll: 0, y: PB_W + PB_TOP, ty: Math.PI + 0.35, tr: 0, tto: Math.PI + 0.35, tmax: 0.9, el: 0, elTo: 0.02, kick: 0, sx: 0, sv: 0, tip: 0, sink: 0, up: 1, upTo: 1, riders: [], arm: null, lookP: true };
  tur.rotation.y = T.ty; const gunG = new THREE.Group(); { const k = mat('gunM', { color: 0x1a1b1c }); mk(gunG, boxGeo(0.032, 0.036, 0.19), k, 0, 0.03, -0.07); mk(gunG, boxGeo(0.03, 0.12, 0.045), k, 0, -0.035, 0.0, 0.22); mk(gunG, new THREE.TorusGeometry(0.022, 0.005, 5, 12), k, 0, -0.005, -0.045, 0, Math.PI / 2); } T.pistol = gunG; gunG.position.set(0, -0.31, -0.03); gunG.rotation.x = -Math.PI / 2; off.elR.add(gunG);
  T.ex = addEmitter(v.pos.clone(), 'smoke', 0.35, 7); return T;
}
function pbTank(T, dt) {
  const B = PB, v = T.v, m = v.m, root = m.root, tur = m.turret, S2 = 1.05; if (!v.m || !root.parent) return;
  if (T.stage === 'deck') { const gap = P.pos.z - (T.z + 4); let want = !T.go ? 0.25 : clamp(2 + (17 - gap) * 0.5, 1.2, 6.8); if (T.grab) want = T.z > -80 ? 3.6 : 0; const lim = T.grab ? -80.3 : T.limit, left = T.z - lim; want = Math.min(want, left < 0.05 ? 0 : 0.25 + left * 0.9); if (!T.go && T.z < -53.5) want = 0;
    T.vz = damp(T.vz, want, T.vz > want ? 2.2 : 1.7, dt); T.z -= T.vz * dt; const Y = (x, z) => { const y = B.deck(x, z); return y < -90 ? B.bed(x, z) : y; }, f = Y(T.x, T.z - 2.7), r = Y(T.x, T.z + 2.7), a = Y(T.x - 1.4, T.z), b = Y(T.x + 1.4, T.z);
    T.y = damp(T.y, (f + r + a + b) / 4, 10, dt); T.pitch = damp(T.pitch, Math.atan2(f - r, 5.4) + clamp((want - T.vz) * 0.016, -0.03, 0.03), 7, dt); T.roll = damp(T.roll, Math.atan2(b - a, 2.8), 7, dt); const j = Math.min(1, T.vz / 3) * 0.006; root.position.set(T.x, T.y + Math.abs(Math.sin(G.time * 19)) * j, T.z); root.rotation.set(T.pitch + Math.sin(G.time * 23) * j * 0.5, T.yaw, T.roll); }
  else { /* on the raft: held by its own weight until the deck tips it; then it goes sideways, over the edge and under */
    const R = B.r; if (T.slip) { T.sv += (Math.max(0.25, Math.sin(R.roll) * 5.2) - (T.sx < -2.2 ? 0 : 0.35)) * dt; T.sx -= T.sv * dt; } const over = clamp((-T.sx - 1.9) / 2.4, 0, 1); T.tip = damp(T.tip, over * 0.95, 2.4, dt); if (over > 0.4) { T.sink += (0.5 + T.sink * 1.3) * dt; }
    const q = B.raft.localToWorld(v3(T.sx, PB_TOP, 0)); root.position.set(q.x, q.y - over * 0.5 - T.sink, q.z); root.rotation.set(B.raft.rotation.x + (T.tip * 0.18), B.raft.rotation.y + T.sx * 0.03, B.raft.rotation.z + T.tip); T.z = q.z;
    if (T.slip && T.sv > 0.4 && over < 0.7 && Math.random() < dt * 40) { const e = root.localToWorld(v3(1.4 * (Math.random() < 0.5 ? -1 : 1), 0.1, rand(-2.4, 2.4))); particle({ add: true, x: e.x, y: e.y, z: e.z, vx: rand(1, 5), vy: rand(1, 4), vz: rand(-2, 2), life: rand(0.2, 0.5), size: 0.12, size1: 0.05, color: [1, 0.7, 0.3], grav: 9 }); } }
  v.pos.copy(root.position); v.yaw = root.rotation.y; v.cs = T.vz;
  /* the turret comes round with weight: it gathers speed and slows before it stops */
  { const d = T.tto - T.ty, w = clamp(Math.sign(d) * Math.sqrt(2 * 1.5 * Math.abs(d)), -T.tmax, T.tmax); T.tr += clamp(w - T.tr, -2.2 * dt, 2.2 * dt); T.ty += T.tr * dt; if (Math.abs(d) < 0.004 && Math.abs(T.tr) < 0.05) { T.ty = T.tto; T.tr = 0; } tur.rotation.y = T.ty + (T.slip ? Math.sin(G.time * 5) * 0.004 : 0); T.el = damp(T.el, T.elTo, 2.6, dt); m.barrel.rotation.x = T.el; T.kick = Math.max(0, T.kick - dt); if (m.tube) m.tube.position.z = 0.42 * smooth(clamp(T.kick / 0.5, 0, 1)); }
  /* his lid, and him */
  { const o = T.off; T.up = damp(T.up, T.upTo, 4.2, dt); o.root.position.y = lerp(-1.75, -0.35, T.up) + Math.sin(G.time * 1.6) * 0.008; o.root.visible = T.up > 0.06; const l = T.lid; T.lv = (T.lv || 0) + ((T.lidTo + l.rotation.x) * 60 - (T.lv || 0) * 11) * dt; l.rotation.x -= T.lv * dt; if (l.rotation.x > 0) { l.rotation.x = 0; if (T.lv < -1.5) { const p = l.getWorldPosition(v3()); SFX.metal(p); SFX.impact(p); } T.lv = 0; }
    o.root.position.x = -0.48; if (T.lookP && T.up > 0.3) { root.updateMatrixWorld(true); const e = o.torso.worldToLocal(P.eyePos.clone()).sub(o.head.position); o.head.rotation.order = 'YXZ'; o.head.rotation.y = damp(o.head.rotation.y, clamp(Math.atan2(-e.x, -e.z), -1.2, 1.2), 5, dt); o.head.rotation.x = damp(o.head.rotation.x, clamp(Math.atan2(e.y, Math.hypot(e.x, e.z)), -0.7, 0.5), 5, dt); }
    if (T.arm) { root.updateMatrixWorld(true); const q = o.torso.worldToLocal(T.arm()); T.aq = T.aq || q.clone(); T.aq.lerp(q, 1 - Math.exp(-9 * dt)); armIK(o.armR, o.elR, T.aq, 1); } else T.aq = null; }
  root.updateMatrixWorld(true); T.ex.pos.copy(root.localToWorld(v3(-1.9, 1.3, 1.9))); T.ex.rate = T.sink > 0.5 ? 0 : 4 + T.vz * 3;
  /* the two men riding on the engine deck; hit, they come off it */
  for (const r of T.riders) if (!r.a.alive && r.a.m) { if (!r.v) { r.v = v3(rand(-0.6, 0.6) + r.x * 0.9, 1.4, 1.5 - T.vz * 0.6); r.p = r.a.pos.clone(); } r.v.y -= 11 * dt; r.p.addScaledVector(r.v, dt); const f = Math.max(G.groundAt(r.p.x, r.p.z), PB_W - 0.35); if (r.p.y < f) { if (f < PB_W && !r.w) { r.w = true; FX.splash(r.p.clone().setY(PB_W), 1.3); } r.p.y = f; r.v.set(0, 0, 0); } r.a.pos.copy(r.p); r.a.m.root.position.copy(r.p); }
}
function pbFire(T, at) { /* the gun: a round at a place */
  const m = T.v.m, mz = m.muzzle.getWorldPosition(v3()), d = v3().subVectors(at, mz).normalize(); T.kick = 0.5; T.v.m.root.updateMatrixWorld(true); FX.muzzle(mz, d, 5); flashLight(mz, 0xffb060, 60, 45, 0.16); SFX.shot('cannon', mz); tracer(mz, at, [1, 0.7, 0.35], 420); const k = P.pos.distanceTo(mz); G.shake = Math.max(G.shake, clamp(1.2 - k * 0.04, 0.2, 1)); for (let i = 0; i < 22; i++) particle({ x: mz.x, y: mz.y, z: mz.z, vx: d.x * rand(2, 9) + rand(-3, 3), vy: rand(0, 2), vz: d.z * rand(2, 9) + rand(-3, 3), life: rand(0.9, 2.2), size: 0.9, size1: 3.6, alpha: 0.4, color: [0.7, 0.68, 0.64], drag: 2.4 });
}
function pbRiders(T) {
  for (const x of [-1.15, 1.15]) { const a = enemy(150 + x, -44.4, { tag: 'rider', state: 'combat', hp: 70, acc: 0.3 }), r = { a, x, fc: rand(0.8, 1.6), b: 0, ph: rand(0, 6) }; T.riders.push(r);
    a.noPool = true; const hurt = a.hurt.bind(a); a.hurt = (d, src, ...q) => { if (src && src.team === 'ally' && !(src === PT) && d < 900) return; return hurt(d, src, ...q); }; /* ours to shoot first; the section takes them if we have not (pbChase) */ a.puppet = (q, dt) => { const root = T.v.m.root, w = root.localToWorld(v3(x, 1.44, 2.35)); a.pos.copy(w); a.lastPos.copy(w); const dx = P.pos.x - w.x, dz = P.pos.z - w.z, y = Math.atan2(-dx, -dz); a.yaw += angDiff(a.yaw, y) * Math.min(1, dt * 5); a.m.root.position.copy(w); a.m.root.rotation.set(root.rotation.x * 0.5, a.yaw, root.rotation.z * 0.5 + Math.sin(G.time * 2.1 + r.ph) * 0.03);
      r.fc -= dt; const near = Math.hypot(dx, dz) < 60 && T.go; r.rec = damp(r.rec || 0, 0, 14, dt); if (near && r.fc <= 0 && !truceOn()) { if (r.b <= 0) r.b = randi(3, 5); a.shoot(PT); r.rec = 1; r.b--; r.fc = r.b > 0 ? 0.12 : rand(0.9, 1.7); }
      poseSoldier(a.m, { moving: false, speed: 0, crouch: 1, aim: near ? 1 : 0.3, walk: 0, pitch: Math.atan2(P.eyePos.y - 0.3 - w.y - 1.0, Math.hypot(dx, dz)), recoil: r.rec }, dt); a.m.root.updateMatrixWorld(true); }; }
}
/* ---- into the water: under, a lungful, and up on the next bay ---- */
async function pbDunk(S) {
  const B = PB; if (B.dunk) return; B.dunk = true; const b = B.bays.find((q) => !q.going && q.c.z < P.pos.z - 0.6) || B.bays[5], lx = clamp(P.pos.x - b.c.x, -2.4, 2.4), e = B.eye, p0 = P.pos.clone(), edge = (y, dz) => b.g.localToWorld(v3(lx, PB_TOP + y, b.s1 + dz)); G.world.attach(e); e.position.copy(p0); e.quaternion.identity(); P.locked = true; P.noFire = true; P.ride = { obj: e, off: [0, 0, 0] }; P.vel.set(0, 0, 0); P.yawLim = null;
  handsSet('floor'); HANDS.g.visible = false; FX.splash(p0.clone().setY(PB_W), 3); SFX.explosion(p0, 0.25); const y0 = P.yaw, d = v3(p0.x, -7.35, (p0.z + edge(0, 0.7).z) / 2);
  await S.tween(0.34, (k) => e.position.lerpVectors(p0, d, k), (k) => k * k); scrFx(7, 0.55, 0.3, 0.12); pbUnder(true); noiseBurst({ dur: 1.3, f: 240, f2: 120, gain: 0.7, brown: true, att: 0.05 }); const y1 = Math.atan2(-(b.c.x - p0.x), -(b.c.z - p0.z));
  await S.tween(0.85, (k) => { const q = edge(-1.62, 0.62); e.position.set(lerp(d.x, q.x, k), lerp(d.y, -6.95, Math.sin(k * 1.57)), lerp(d.z, q.z, k)); P.yaw = y0 + angDiff(y0, y1) * k; P.pitch = lerp(P.pitch, 0.35, 0.08); });
  scrFx(1.5, 0.9, 0.95, 0.15); pbUnder(false); FX.splash(e.position.clone().setY(PB_W), 1.6); HANDS.g.visible = true; HANDS.strain = 1; SFX.metal(b.c); await S.tween(0.55, (k) => { e.position.copy(edge(lerp(-1.9, -1.35, k), 0.55)); P.pitch = lerp(0.35, 0, k); HANDS.k = 0; });
  scrFx(0, 1, 1, 0.5); await S.tween(0.85, (k) => { HANDS.k = k; e.position.copy(edge(lerp(-1.35, 0.02, Math.min(1, k * 1.15)), lerp(0.55, -0.95, smooth(clamp((k - 0.35) / 0.65, 0, 1))))); P.crouch = Math.sin(k * Math.PI) * 0.8; G.shake = Math.max(G.shake, 0.06); });
  P.pos.copy(edge(0.02, -0.95)); P.ride = null; P.locked = false; P.noFire = false; handsSet(null); P.hideVM = false; P.switchT = 0.5; B.dunk = false;
}
/* the dull green dark under the water */
function pbUnder(on) { let e = document.getElementById('pbUnder'); if (!on) { if (e) { e.style.opacity = 0; setTimeout(() => e.remove(), 260); } return; } if (!e) { e = document.createElement('div'); e.id = 'pbUnder'; e.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 20%,rgba(58,92,92,.55),rgba(6,18,22,.94));transition:opacity .2s'; $('hud').before(e); } e.style.opacity = 1; }

/* ================= the chase ================= */
function pbFar() { for (const [x, z] of [[145.5, -107], [148, -109.5], [153, -108], [156, -106.5]]) { const a = enemy(x, z, { tag: 'far', view: 80, acc: 0.25 }); a.hold = true; a.home = a.pos.clone(); } }
/* shot at the hatch: back on the turret roof, the bridge gone behind us and the raft adrift, as it was */
async function pbAgain(S) {
  const B = PB, T = pbTankMake(), R = B.r; pbFar(); T.stage = 'raft'; T.z = -79.7; T.vz = 0; T.up = T.upTo = 0; T.lidTo = 0; T.lid.rotation.x = 0; T.ty = T.tto = Math.PI * 2; T.grab = T.go = true; R.on = true; R.cap = 0.45; R.d = 1.6;
  for (const i of [2, 3, 4]) { const b = B.bays[i]; b.t = { x: 0, y: -4.2, z: 0, rx: 0, ry: 0, rz: 0 }; b.p.y = -4.2; b.going = b.sunk = true; b.gt = 9; b.g.visible = false; }
  { const b = B.bays[7]; if (b.torn) { b.whole.visible = false; b.torn.visible = true; b.s1 = 1.55; b.t = { x: -0.55, y: -0.1, z: -0.12, rx: -0.03, ry: -0.07, rz: -0.06 }; Object.assign(b.p, b.t); } }
  for (const [k, x, z] of [['park', 152.2, -47.6], ['han', 147.7, -45.6], ['lee', 145.6, -36.5], ['yoon', 154.6, -36.2], ['cole', 141.5, -38], ['reyes', 158.5, -37.5]]) { const a = S.sq[k]; if (!a) continue; a.pos.set(x, floorAt(x, z, 1.2), z); a.m.root.position.copy(a.pos); a.lastPos.copy(a.pos); a.home = a.pos.clone(); a.hold = true; a.wantCrouch = true; a.yaw = 0; }
  pbTick(1 / 60); T.v.m.root.updateMatrixWorld(true); await pbCling(S, true);
}
async function pbChase(S) {
  const B = PB, T = pbTankMake(); pbRiders(T); P.crouchOn = false; const A = S.sq, tail = v3(), tok = G.token; T.v.m.root.updateMatrixWorld(true);
  pbFar();
  /* the section goes first; the private runs after them */
  const go = (k, pts, sp) => { const a = A[k]; if (!a || !a.alive) return; a.speed = sp; S.route(k, pts).then(() => { if (a.alive && G.token === tok) { a.home = a.pos.clone(); a.hold = true; a.wantCrouch = true; } }); };
  go('park', [[146.5, -27, { run: true }], [149.4, -34, { run: true }], [150.9, -41, { run: true }], [152.2, -47.6, { run: true }]], 6.2); S.later(0.5, () => go('han', [[144.5, -26, { run: true }], [148.2, -33, { run: true }], [148.4, -40, { run: true }], [147.7, -45.6, { run: true }]], 6.0));
  S.later(0.9, () => { go('lee', [[144, -30, { run: true }], [145.6, -36.5, { run: true }]], 5.4); }); S.later(1.3, () => go('yoon', [[149, -25, { run: true }], [154.6, -36.2, { run: true }]], 5.2)); S.later(1.5, () => { go('cole', [[140, -33, { run: true }], [141.5, -38, { run: true }]], 5.4); go('reyes', [[152, -22, { run: true }], [158.5, -37.5, { run: true }]], 5.4); });
  S.sayBg('박도현 중위', '놓치면 끝이다! 전원 부교로 뛰어!', { dur: 2.2 }); S.obj('볼코프를 쫓아 부교로 뛰어라', v3(150, -4, -38));
  let sawT = 0; const t0 = G.time; await S.until(() => { const d = Math.hypot(P.pos.x - 150, P.pos.z + 46), see = P.pos.x > 139 && P.pos.z < -25 && d < 30; if (see) sawT += 1 / 60; return (see && (d < 21 || sawT > 0.5)) || P.pos.z < -34; });
  /* there he is, already rolling out over the river, looking back at us over his gun */
  T.go = true; T.tto = Math.PI + 0.12; const cap = G.time; S.obj('볼코프의 전차를 따라잡아라'); const mk = S.every(0.05, () => { if (B.cling) return true; T.v.m.root.localToWorld(tail.set(0, 1.9, 3.9)); G.objPos = tail.clone(); });
  S.sayBg('볼코프 대령', '다리를 끊어라. 한 놈도 못 건너오게.', { dur: 2.6, radio: true });
  S.later(1.3, () => { if (P.pos.z < -52) return; pbFire(T, v3(143.2, G.groundAt(143.2, -31), -31)); tdShell(143.2, -31, { size: 2.2 }); }); /* his gun, over our heads into the bank */
  /* the bridge goes behind him as we come on; each blast waits for us, and for the last one to have been taken in */
  const cuts = [[1, -43], [2, -51], [3, -57.6]]; let ci = 0, slowT = 0, called = 0;
  const run = S.every(0.02, () => { if (B.off || B.cling) return true;
    if (ci < 3 && P.pos.z < cuts[ci][1] && G.time - B.cutT > 0.7 && T.z + 3.6 < B.bays[cuts[ci][0] + 1].z0 + 1.2 && !(P.pos.z < B.bays[cuts[ci][0]].z0 - 1.6 && P.pos.z > B.bays[cuts[ci][0]].z0 - 6)) { const j = cuts[ci++][0]; pbCut(j);
      if (j === 1) { const pk = A.park; if (pk) { pk.flinch = 1; pk.wantCrouch = true; } S.later(0.5, () => S.sayBg('박도현 중위', '서한준! 뛰어넘어! 우리가 엄호한다!', { dur: 2.2 })); hint('달리다가 <kbd>Space</kbd> — 끊긴 틈을 뛰어넘기', 5); T.upTo = 0.0; S.later(0.7, () => { T.lidTo = 0; T.tto = Math.PI + 0.02; }); }
      if (j === 2) S.later(0.9, () => { if (B.cling) return; const p = v3(155.8, PB_W + 0.2, -64); pbFire(T, p); S.later(0.1, () => { explode(p, { water: true, noPlayer: true, noAlly: true, size: 3, dmg: 0, vdmg: 0 }); pbSpray(p.x, p.z, 40, 14, 2); const b = B.bays[3]; b.v.rz -= 0.9; b.v.y += 0.8; G.shake = Math.max(G.shake, 0.9); if (!P.ride) { P.speedMul = 0.45; P.punchY += 0.12; P.vel.x -= 2.5; S.later(0.9, () => { P.speedMul = 1; }); } /* it staggers us */ }); }); }
    for (const b of B.bays) if (b.torn && b.t && !b.going && P.onGround && P.pos.z < b.c.z - 4.6) pbSink(b); /* what we have crossed goes down behind us */
    /* on a leaning deck the boots slide */
    if (!P.ride) for (const b of B.bays) if (b.t && !b.going && Math.abs(P.pos.z - b.c.z) < 3.3 && P.onGround) P.vel.x -= Math.sin(b.p.rz) * 0.5;
    /* over a gap, or off the side: we do not stand on the river bed */
    if (!B.dunk && !P.ride && P.pos.z < -41.5 && P.pos.z > -104 && Math.abs(P.pos.x - 150) < 14 && P.pos.y < PB_W + PB_TOP - 0.62 && B.deck(P.pos.x, P.pos.z) < -90) pbDunk(S);
    if (T.z < -63 && Math.abs(T.tto - Math.PI) < 0.5) { T.tto = Math.PI - 1.35; T.tmax = 0.85; }
    if (P.pos.z > -40) { slowT += 0.02; if (slowT > 9 && called === 0) { called = 1; S.sayBg('박도현 중위', '서한준! 뭐 해, 뛰어!', { dur: 1.6 }); } } });
  /* our people on the bank shoot the riders off him if we do not */
  S.every(1.1, () => { if (T.gone) return true; const r = T.riders.find((q) => q.a.alive); if (r && (T.z < -66 || G.time - cap > 9)) { const s = A.han && A.han.alive ? A.han : A.park; if (s) { const f = s.m.muzzle ? s.m.muzzle.getWorldPosition(v3()) : s.eye(v3()); tracer(f, r.a.chest(v3())); SFX.shot('rifle', f); } r.a.hurt(999, s || null); } });
  await S.until(() => T.z < -72 && P.pos.z < -60 && !B.dunk);
  const at = v3(); const up = S.every(0.02, () => { if (B.cling) return true; at.copy(tail); }); T.v.m.root.localToWorld(at.set(0, 1.9, 3.9));
  S.sayBg('한지운 하사', '한준아, 꼬리에 매달려!', { dur: 1.8, radio: true }); G.objPos = tail.clone();
  await S.use(at, '전차에 매달리기', 3.3, { mark: false }); S.stop(up); S.stop(run); S.stop(mk); await pbCling(S);
}

/* ================= on the tank ================= */
const PBE = { hang: [0.02, 2.12, 4.02], deck: [-0.15, 2.36, 2.95], low: [-0.15, 1.72, 2.98], step: [-0.42, 2.72, 2.2], roof: [-0.43, 1.27, 1.22] }; /* the eye: hull space, the last in the turret's */
async function pbCling(S, again) {
  const B = PB, T = B.tank, root = T.v.m.root, tur = T.v.m.turret, E = B.eye; B.cling = true; G.objPos = null; for (const r of T.riders) if (r.a.alive) r.a.hurt(999, null);
  P.noFire = true; P.crouchOn = false; P.speedMul = 1; G.rideMiss = true; document.body.classList.add('cling'); if (TUT.cur) TUT.cur.t = 0; P.locked = true; const C = { from: v3(), at: v3(), low: 0, sway: 0, sv: 0, mode: 'hang', yaw: root.rotation.y }; B.C = C; const L = (p) => v3(...p);
  C.from.copy(root.worldToLocal(P.eyePos.clone())); root.add(E); E.position.copy(C.from); E.quaternion.identity(); E.scale.setScalar(1); P.ride = { obj: E, off: [0, -0.42 / 1.05, 0], frame: true }; P.prone = 1; P.vel.set(0, 0, 0); handsSet('cling'); HANDS.k = 0;
  /* the seat: moved by what follows; the view leans with the tank and turns with whatever we hold on to */
  let tw = 0; const q = new THREE.Quaternion(), qy = new THREE.Quaternion(), idq = new THREE.Quaternion(), UP = v3(0, 1, 0);
  const seat = (dt) => { if (B.C !== C) return true; C.sv += (-C.sway * 34 - C.sv * 4.2) * dt; C.sway += C.sv * dt; E.position.copy(C.at); E.position.x += C.sway; root.updateMatrixWorld(true); const y = root.rotation.y + (E.parent === tur ? tur.rotation.y : 0), d = angDiff(C.yaw, y); if (Math.abs(d) < 0.5) P.yaw += d; C.yaw = y; if (P.yawLim) P.yawLim[0] = y + (C.yo || 0);
    q.copy(root.quaternion); qy.setFromAxisAngle(UP, root.rotation.y).invert(); q.multiply(qy); G.camTilt = (G.camTilt || new THREE.Quaternion()).copy(idq).slerp(q, 0.8); G.rideRoll = -C.sway * 0.35; };
  C.at.copy(C.from); G.updaters.push(seat); /* set before the player each frame: the tank is posed by an updater pushed earlier, which runs after; one frame of its own motion is all it lags */
  T.lookP = false; T.off.head.scale.setScalar(0.001); T.off.root.rotation.y = Math.PI; /* from here on he is only ever an arm out of the dark */
  if (again) { tur.add(E); C.at.copy(L(PBE.roof)); E.position.copy(C.at); C.yaw = root.rotation.y + tur.rotation.y; P.yaw = C.yaw; P.pitch = -0.3; P.yawLim = [C.yaw, 1.15]; C.yo = 0; HANDS.strain = 1; return pbHatch(S, C); }
  /* the leap: a crouch, up, and the arms take the weight */
  const hang = L(PBE.hang); SFX.step(false); await S.tween(0.5, (k) => { C.at.lerpVectors(C.from, hang, k); C.at.y += Math.sin(k * Math.PI) * 0.35 - Math.sin(Math.min(1, k * 4) * Math.PI) * 0.08; }, (k) => k * k * (3 - 2 * k)); SFX.metal(P.pos); SFX.impact(P.pos); G.shake = Math.max(G.shake, 0.35); C.sv = 0.9; HANDS.strain = 1; C.yo = 0; P.yawLim = [root.rotation.y, 1.15]; P.yaw = root.rotation.y + clamp(angDiff(root.rotation.y, P.yaw), -1.1, 1.1);
  T.grab = true; S.obj('전차 위로 기어올라라'); S.tween(0.6, () => { C.at.y = Math.max(C.at.y, hang.y - 0.05); });
  S.later(0.5, () => S.sayBg('박도현 중위', '서한준! 놓지 마!', { dur: 1.6, radio: true }));
  /* the last couplings: the two bays under the tank come away with it */
  let loose = false; const lw = S.every(0.02, () => { if (T.z > -79.7) return; T.stage = 'raft'; B.r.on = true; B.r.cap = 0.16; B.r.rv = 0.22; loose = true; T.vz = 0; pbCut(6); S.later(0.55, () => { pbCut(4); const b = B.bays[5]; S.later(0.6, () => pbSink(B.bays[4])); C.sv += 1.2; }); S.later(1.5, () => S.sayBg('윤하린 중사', '부교가 끊겼습니다! 전차째 떠내려갑니다!', { dur: 2.2, radio: true })); return true; });
  await S.wait(0.9); hint('<kbd>W</kbd> 누르고 있기 — 기어오르기', 6);
  /* W: arm over arm; it keeps what it has gained and only sags a little when we let go */
  const climb = (path, sec, step) => { let u = 0, w = 0; const t0 = G.time; return S.until(() => { const now = G.time, dt = Math.min(0.05, now - (climb.t ?? now)); climb.t = now; const on = K.KeyW || G.testMode || now - t0 > 14; w = damp(w, on ? 1 : 0, 7, dt); u = Math.min(1, u + dt / sec * w * (0.65 + 0.35 * Math.sin(u * step * Math.PI * 2 - 1.2))); HANDS.k = u * step; const n = path.length - 1, f = Math.min(n - 1e-4, u * n), i = Math.floor(f), e = f - i; C.at.lerpVectors(path[i], path[i + 1], e * e * (3 - 2 * e)); C.at.y += Math.sin(u * step * Math.PI * 2) * 0.03; if (Math.floor(u * step * 2) !== climb.st) { climb.st = Math.floor(u * step * 2); C.sv += (climb.st % 2 ? 1 : -1) * 0.28; if (u > 0) SFX.impact(P.pos); } if (u >= 1) { climb.t = undefined; return true; } }); };
  await climb([hang, v3(0, 2.4, 3.6), L(PBE.deck)], 1.5, 2);
  await S.until(() => loose); await pbSweep(S, C, hang, climb);
  /* the gun is past: up over the bin at the back of the turret and on to its roof */
  T.tto = Math.PI * 2; T.tmax = 1.5; T.elTo = 0.02; hint('<kbd>W</kbd> 누르고 있기 — 포탑 위로', 6); S.obj('포탑 위 해치로 기어가라'); P.crouchOn = false; const c0 = C.at.clone(); await S.until(() => Math.abs(T.ty - Math.PI * 2) < 0.35); B.r.cap = 0.45;
  await climb([c0, L(PBE.step), v3(-0.43, 1.45 + 1.42, 1.6), v3(-0.43, 1.45 + 1.27, 1.1)], 2.1, 3);
  await S.until(() => Math.abs(T.ty - Math.PI * 2) < 0.01); root.updateMatrixWorld(true); tur.attach(E); C.at.copy(E.position).setX(E.position.x - C.sway); C.yaw = root.rotation.y + tur.rotation.y; const r1 = C.at.clone(), roof = L(PBE.roof); await S.tween(0.45, (k) => C.at.lerpVectors(r1, roof, k));
  await pbHatch(S, C);
}
/* on the engine deck under the swinging gun: flat, or swept off back to the tail (then up again; two passes in all, four at the very most) */
async function pbSweep(S, C, hang, climb) {
  const B = PB, T = B.tank, hi = v3(...PBE.deck), lo = v3(...PBE.low); let hits = 0, on = true, end = false, side = 1, good = 0;
  G.updaters.push((dt) => { if (end || B.C !== C) return true; if (!on) return; C.low = damp(C.low, P.crouchOn || K.ControlLeft || G.testMode || hits > 1 ? 1 : 0, 9, dt); C.at.lerpVectors(hi, lo, C.low); HANDS.k = 0.015 * Math.sin(G.time); });
  S.sayBg('서한준', '포신…!', { dur: 1.2 }); hint('<kbd>C</kbd> — 엎드려! 포신이 돌아온다', 5); await S.wait(0.75);
  for (let pass = 0; pass < 4 && good < 2; pass++) { let seen = false, hit = false; const to = Math.PI + side * 1.35; T.elTo = 0.13; T.tmax = good ? 1.7 : 1.2; T.tto = to; side = -side; noiseBurst({ dur: 1.6, f: 300, f2: 700, type: 'bandpass', q: 5, gain: 0.35, att: 0.2 });
    await S.until(() => { if (!seen && Math.abs(T.ty - Math.PI) < 0.13) { seen = true; if (C.low < 0.6) hit = true; else { noiseBurst({ dur: 0.5, f: 420, f2: 180, gain: 0.5, att: 0.12 }); G.shake = Math.max(G.shake, 0.14); } } return hit || Math.abs(to - T.ty) < 0.06; });
    if (!hit) { good++; if (good < 2) await S.wait(0.5); continue; }
    hits++; on = false; G.shake = Math.max(G.shake, 0.9); SFX.metal(P.pos); SFX.hurt(30, false, T.v.pos.clone()); P.hp = Math.max(18, P.hp - 34); P.lastHit = G.time; P.hitK = 1; scrFx(5, 0.6, 0.8, 0.05); S.later(0.4, () => scrFx(0, 1, 1, 0.8)); P.punchP += 0.14; C.sv += T.tr > 0 ? 2.2 : -2.2;
    const a = C.at.clone(); await S.tween(0.45, (u) => { C.at.lerpVectors(a, hang, u); C.at.y += Math.sin(u * Math.PI) * 0.12; }, (u) => u * u); SFX.metal(P.pos); C.sv += 0.8; await S.until(() => Math.abs(to - T.ty) < 0.06); hint('<kbd>W</kbd> 다시 올라가서 <kbd>C</kbd> 엎드리기', 5); await climb([hang, v3(0, 2.4, 3.6), hi], 1.3, 2); C.low = 0; on = true; await S.wait(0.6); }
  end = true; if (T.tto < Math.PI) { T.ty += Math.PI * 2; T.tto += Math.PI * 2; } const a = C.at.clone(); await S.tween(0.5, (k) => C.at.lerpVectors(a, hi, k)); C.low = 0;
}
/* his hatch: the lid starts up under our hands. The grenade goes in before the pistol comes out, or we are dead and try again from here */
const PB_WIN = 2.3; /* seconds to press F */
async function pbHatch(S, C) {
  const B = PB, T = B.tank, tur = T.v.m.turret, hatch = () => tur.localToWorld(v3(-0.48, 0.82, 0.12)), Lk = (u, f, r = 0) => () => tur.localToWorld(v3(-0.48 + r, 0.82 + u, 0.12 + f));
  S.cp(1); S.obj('해치에 수류탄을 넣어라'); T.tmax = 0.9; G.lookAt = hatch; G.lookK = 5; await S.wait(0.55);
  /* the bolts go back under the lid; it jumps, and lifts by a hand's breadth */
  SFX.metal(hatch()); T.lv = 1.2; await S.wait(0.35); SFX.metal(hatch()); SFX.impact(P.pos); T.lidTo = 0.3; G.shake = Math.max(G.shake, 0.2); S.sayBg('서한준', '열린다…!', { dur: 1.1 });
  const at = hatch(); let done = false, late = false; S.every(0.02, () => { if (done) return true; at.copy(hatch()); }); G.objPos = null; hint('<kbd>F</kbd> — 권총이 나오기 전에 수류탄!', PB_WIN);
  S.later(PB_WIN * 0.45, () => { if (!done) { T.lidTo = 0.5; SFX.metal(hatch()); } });
  S.later(PB_WIN, () => { if (done) return; done = late = true; const i = G.interactables.findIndex((q) => q.pos === at); if (i >= 0) G.interactables.splice(i, 1); pbLate(S, T, Lk); });
  if (G.testMode) await S.wait(0.7); else await S.use(at, '수류탄 밀어 넣기', 2.8, { mark: false }); if (late) return S.until(() => false); done = true;
  /* the left hand heaves the lid, the right brings the grenade up, pin already out, and drops it into the dark */
  handsSet('drop'); handsLook(); if (!NADE) NADE = nadeParts(); HANDS.arms[1].h.g.add(NADE.g); NADE.g.position.set(-0.004, -0.046, -0.024); NADE.g.rotation.set(-0.35, 0, 1.25); NADE.g.visible = true; NADE.lever.visible = true; NADE.ring.visible = false; if (P.nades > 0) P.nades--; let a = 0;
  await S.tween(1.45, (k) => { HANDS.k = k;
    if (a < 1 && k > 0.2) { a = 1; T.pistol.visible = false; T.lidTo = 1.0; SFX.metal(hatch()); G.shake = Math.max(G.shake, 0.2); }
    if (a < 2 && k > 0.4) { a = 2; SFX.pin(); }
    if (a < 3 && k > 0.64) { a = 3; NADE.g.visible = false; const g = NADE.g.clone(true); g.visible = true; g.position.set(-0.5, 1.02, 0.18); g.scale.setScalar(1); tur.add(g); let vy = -0.4; G.updaters.push((dt) => { vy -= 9.8 * dt; g.position.y += vy * dt; g.rotation.x += dt * 6; if (g.position.y < 0.7) { SFX.metal(g.getWorldPosition(v3())); tur.remove(g); return true; } }); }
    if (a < 4 && k > 0.78) { a = 4; T.lidTo = 0; T.lv = -7; } }, (k) => k);
  G.lookAt = null; S.sayBg('볼코프 대령', '(러시아어) 수류탄—!', { dur: 1.2 }); T.arm = null; HANDS.strain = 1; for (let i = 0; i < 3; i++) { await S.wait(0.24); T.lv = 1.6; G.shake = Math.max(G.shake, 0.12); SFX.impact(P.pos); } /* he heaves at the lid from below, we lie on it */
  await S.wait(0.25);
  /* inside: a thud through the armour, the lid flung back on a jet of fire, us with it */
  const h = hatch(); SFX.explosion(h, 1.5, false); flashLight(h, 0xff9a40, 120, 26, 0.35); T.lidTo = 2.0; T.lv = 26; G.shake = 1.3; P.punchP += 0.22; scrFx(6, 0.5, 1.5, 0.03); S.later(0.12, () => scrFx(5, 0.5, 0.75, 0.3)); S.later(1.4, () => scrFx(0, 1, 1, 1.6)); SFX.ring(5);
  let jt = 0; G.updaters.push((dt) => { jt += dt; if (!T.v.m.root.parent) return true; const p = hatch(); for (let i = 0; i < 3; i++) particle({ add: true, x: p.x + rand(-0.12, 0.12), y: p.y, z: p.z + rand(-0.12, 0.12), vx: rand(-0.8, 0.8), vy: rand(6, 13) * (1 - jt * 0.6), vz: rand(-0.8, 0.8), life: rand(0.2, 0.5), size: 0.5, size1: 1.3, color: [1, 0.55, 0.2], drag: 1 }); return jt > 0.9; });
  T.smoke = addEmitter(h, 'smoke', 0.4, 9); S.every(0.02, () => { if (!T.v.m || !T.v.m.root.parent) return true; T.smoke.pos.copy(hatch()); });
  handsSet('floor'); HANDS.k = 0.3; const c0 = C.at.clone(), back = v3(-0.2, 1.12, 1.75); T.tto = Math.PI * 2 + 0.3; await S.tween(0.5, (k) => { C.at.lerpVectors(c0, back, k); C.at.y += Math.sin(k * Math.PI) * 0.3; }, (k) => 1 - (1 - k) * (1 - k)); SFX.metal(P.pos); G.shake = 0.7;
  await pbGoDown(S, C);
}
/* too slow: a gloved hand and a pistol over the rim, and that is that */
function pbLate(S, T, Lk) {
  T.lidTo = 1.1; T.upTo = 0.74; T.arm = Lk(0.27, 0.2, -0.1); G.lookK = 7; SFX.impact(P.pos); S.sayBg('볼코프 대령', '늦었다, 꼬마.', { dur: 1.4 });
  const shot = (n) => { const p = T.pistol.getWorldPosition(v3()); T.arm = Lk(0.36, 0.14, -0.12); S.later(0.1, () => { T.arm = Lk(0.27, 0.2, -0.1); }); flashLight(p, 0xffc070, 26, 9, 0.09); SFX.shot('pistol', p); FX.muzzle(p, v3().subVectors(P.eyePos, p).normalize(), 0.7); G.shake = Math.max(G.shake, 0.8); P.punchP += 0.1; P.punchY += rand(-0.08, 0.08); SFX.hurt(30, false, p); SFX.ring(1.5); P.hp = [40, 8][n]; P.hitK = 1; P.lastHit = G.time; scrFx(4 + n * 4, 0.6, 0.7, 0.05); };
  S.later(0.62, () => shot(0)); S.later(0.95, () => shot(1)); S.later(1.5, () => { scrFx(); S.fail('늦었습니다.'); });
}
/* the raft fetches up on the wreck; the current drives its upstream edge under, and everything on it goes that way */
async function pbGoDown(S, C) {
  const B = PB, T = B.tank, R = B.r, tur = T.v.m.turret; let hit = false; S.obj('버텨라');
  B.onHit = () => { hit = true; const p = B.raft.position.clone().add(v3(5.5, 0.6, 5)); G.shake = 1.4; SFX.explosion(p, 1.2, false); pbGroan(p, 2); SFX.metal(p); pbSpray(p.x, p.z, 40, 9, 2.4); for (let i = 0; i < 24; i++) particle({ add: true, x: p.x, y: p.y, z: p.z + rand(-2, 2), vx: rand(-7, 1), vy: rand(1, 6), vz: rand(-3, 3), life: rand(0.3, 0.8), size: 0.14, size1: 0.05, color: [1, 0.75, 0.35], grav: 9 }); C.sv += 2.6; P.punchY += 0.12; T.vz = 0; R.rv += 0.35; R.tip = 0.2; };
  R.cap = 1; await S.wait(0.7); S.sayBg('윤하린 중사', '서한준 이병! 앞에 철교 잔해! 부딪칩니다!', { dur: 1.9, radio: true }); const t0 = G.time; await S.until(() => hit || G.time - t0 > 9); if (!hit) B.onHit();
  await S.wait(1.1); R.tip = 0.3; T.slip = true; HANDS.strain = 1; const g = S.every(0.55, () => { if (T.sink > 1.4) return true; pbGroan(T.v.pos, 1.5); G.shake = Math.max(G.shake, 0.3); const s = B.raft.localToWorld(v3(-4.2, 0, rand(-5, 5))); pbSpray(s.x, s.z, 8, 5, 1.2); });
  await S.until(() => T.sx < -1.35);
  /* a hand out of the smoke: he is not going down alone */
  T.upTo = 0.74; const grab = () => P.eyePos.clone().add(v3(-Math.sin(P.yaw) * 0.42, -0.2, -Math.cos(P.yaw) * 0.42)); await S.wait(0.25); T.arm = grab; G.lookAt = () => tur.localToWorld(v3(-0.48, 0.9, 0.2)); G.lookK = 6; await S.wait(0.28); SFX.melee(); G.shake = Math.max(G.shake, 0.6); S.sayBg('볼코프 대령', '같이 가자… 꼬마.', { dur: 1.8 }); const c0 = C.at.clone(), pull = v3(-0.44, 1.14, 0.78); S.tween(0.5, (k) => C.at.lerpVectors(c0, pull, k));
  await S.until(() => T.sink > 0.15); FX.splash(T.v.pos.clone().setY(PB_W), 9); pbSpray(T.v.pos.x, T.v.pos.z, 60, 11, 3.5); SFX.explosion(T.v.pos, 0.9, false); R.tip = -0.05; T.ex.rate = 0;
  const t1 = G.time; await S.until(() => P.eyePos.y < PB_W + 0.05 || G.time - t1 > 4); FX.splash(P.eyePos.clone(), 3); pbUnder(true); scrFx(8, 0.5, 0.35, 0.15); noiseBurst({ dur: 3.2, f: 260, f2: 90, gain: 0.9, brown: true, att: 0.05 }); tone({ dur: 3, f: 52, f2: 34, gain: 0.4, att: 0.2 }); if (T.smoke) T.smoke.life = 0;
  await S.fade(1, 0.9); await S.wait(1.5); S.sayBg('볼코프 대령', '……', { dur: 1 }); await S.wait(0.6);
}
/* until the fight on the raft is built (stage 3): we come to on the bank, the bridge whole again for the ending as it stood */
async function pbAshore(S) {
  const B = PB, T = B.tank; T.gone = true; document.body.classList.remove('cling'); B.C = null; B.off = true; P.ride = null; G.camTilt = null; G.rideRoll = 0; G.lookAt = null; G.rideMiss = false; P.prone = 0; P.crouch = 1; P.yawLim = null; P.locked = false; handsSet(null); pbUnder(false); scrFx(); G.world.attach(B.eye); T.v.remove(); if (T.ex) T.ex.life = 0; B.tank = null;
  for (const r of T.riders) r.a.remove && r.a.remove(); pbWhole(); for (const a of aliveEnemies('far')) a.remove();
  S.player(142, -31, Math.PI + 0.3); const pl = [['park', 140.6, -29.6], ['han', 144.6, -30], ['lee', 138.5, -33], ['yoon', 146.4, -27.5], ['cole', 137, -27], ['reyes', 149, -24.5]]; for (const [k, x, z] of pl) { const a = S.sq[k]; if (!a) continue; a.route = null; a.follow = null; a.goal = null; a.puppet = null; a.pos.set(x, G.groundAt(x, z), z); a.home = a.pos.clone(); a.hold = true; a.wantCrouch = true; a.faceYaw = Math.atan2(-(P.pos.x - x), -(P.pos.z - z)); }
  P.crouchOn = false; handsSet('brace'); HANDS.k = 0; P.pitch = -0.35; await S.wait(0.4); S.fade(0, 1.6); scrFx(4, 0.7, 0.9, 0); S.later(0.3, () => scrFx(0, 1, 1, 2.2)); S.tween(2.4, (k) => { HANDS.k = k; P.pitch = lerp(-0.35, 0, k); P.crouch = 1 - k; });
  await S.say('박도현 중위', '숨 쉬어, 서한준! …됐다. 건져 냈다.', { dur: 2.6 }); handsSet(null); P.hideVM = false; P.noFire = false; P.switchT = 0.6; for (const [k] of pl) if (S.sq[k]) { S.sq[k].faceYaw = null; S.sq[k].wantCrouch = false; S.sq[k].speed = 3.7; }
  await S.say('한지운 하사', '전차는 가라앉았다. …그놈도 같이.', { dur: 2.4 });
}
function pbWhole() { const B = PB; B.off = true; B.r.on = false; for (const b of B.bays) { b.sunk = b.going = false; b.t = null; b.s1 = 3.32; b.g.visible = true; b.whole.visible = true; if (b.torn) b.torn.visible = false; for (const q in b.p) b.p[q] = b.v[q] = 0; } pbTick(1 / 60); }
