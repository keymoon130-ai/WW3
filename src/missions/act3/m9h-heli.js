/* ========== DRAFT 「고성 헬기 상륙」 (2026-12-22 user: kept beside the campaign, like 혁명 and 장악) ==========
   The same landing at 거진 as 쌍룡-고성, but Blue Two goes in by air: seated in the door of a Marine Black Hawk, up the coast with the
   fleet, the boats and the Ospreys below and beside us, the town burning ahead; hit over the beach, a spin, a hard landing on the sand.
   Everything after the beach is m9b's own phases. m9b itself is unchanged.
   Axes: sea +z, inland -z, north +x. We fly +x, so the left door looks over the water at the town. T = seconds since take-up. */
/* morning: the sun has just come up out of the sea (+z is east here), behind us as we look at the coast */
const GH_AIR = { sky: [0x8fa9c4, 0xd6c2a2, 0xcdb996], glow: 0xb07a3a, glowDir: [0.42, 0.1, 1], fog: 0xb5a996, fogD: 0.00135, hemi: [0xc3cad2, 0x5a5448, 0.8], sun: [0xffc688, 2.7], sunDir: [0.42, 0.24, 1], exposure: 1.08, snow: 0, viewDist: 170, battle: 0.5, windSnd: 0.6, flashes: 0.4, flashDir: [0, -1] };
const GH = { x: 8, z: 9, tx: 13.2, tz: 10.4, yaw: -Math.PI / 2 + 0.3, hit: 64, down: 73.5, lanes: [-112, -84, -56, 30, 66, 93, 122], slots: [[79.5, 5], [107.5, 4], [142, 3], [-71, 4], [-16, 6]] };
/* where we fly: [T, x, y, z] */
const GH_PATH = [[0, -1750, 38, 620], [10, -1440, 36, 555], [20, -1125, 33, 475], [30, -805, 31, 395], [40, -490, 33, 318], [48, -245, 35, 252], [55, -30, 37, 190], [60, 85, 33, 140], [64, 118, 27, 92]];
const GH_FALL = [[64, 118, 27, 92], [66.5, 96, 25, 70], [69.5, 58, 17, 43], [72, 26, 7.5, 19], [73.5, 13.2, 0, 10.4]];
/* oil-black smoke (puff colours are linear: the sky war's SMOKE_C comes out mid grey against this light) */
const GH_SM = [0.028, 0.025, 0.022];
function ghColumn(p, dur, big) { let t = 0, n = 0; const tok = G.token, lean = rand(0.6, 1.6); G.updaters.push((dt) => { t += dt; if (t > dur || G.token !== tok) return true; if ((n -= dt) > 0) return; n = 0.3 / big; skyPuff(p.clone().add(v3(rand(-2, 2), rand(0, 3), rand(-2, 2))), { v: v3(-lean, rand(3.5, 5.5), rand(-0.4, 0.4)), life: rand(30, 50), s0: 4 * big, s1: 19 * big, c: GH_SM, a: 0.55 * Math.min(1, (dur - t) / 6 + 0.2) }); }); }
/* a curve through timed points: smooth in speed, still at an end marked so */
function ghCurve(K, o = {}) {
  const n = K.length, M = K.map((k, i) => { if ((i === 0 && o.from0) || (i === n - 1 && o.to0)) return [0, 0, 0]; const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], d = b[0] - a[0]; return [1, 2, 3].map((c) => (b[c] - a[c]) / d); });
  if (o.v0) M[0] = o.v0;
  return (t, out) => { t = clamp(t, K[0][0], K[n - 1][0]); let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
    const f = (k) => a * K[i][k] + b * h * M[i][k - 1] + c * K[i + 1][k] + d * h * M[i + 1][k - 1]; return out.set(f(1), f(2), f(3)); };
}
/* one aircraft set on its curve: heading eased toward where it is going (or wantYaw when slow), the heavy airframe's attitude on top */
function ghPose(H, p, dt, o = {}) {
  const F0 = H.fl; if (H.yaw == null) { const n = o.yaw ?? 0; H.yaw = n; H.yaw0 = true; } const pv = F0 ? F0.lp : p, vx = dt > 0 ? (p.x - pv.x) / dt : 0, vz = dt > 0 ? (p.z - pv.z) / dt : 0, sp = Math.hypot(vx, vz), wy = sp > 7 && !o.hold ? Math.atan2(-vx, -vz) : o.yaw ?? H.yaw; if (H.yaw0 && sp > 0) { H.yaw = wy; H.yaw0 = false; } /* the first frame that moves says which way she points */
  const tr = o.turn ?? 0.55; H.yr = damp(H.yr || 0, clamp(angDiff(H.yaw, wy) * 1.6, -tr, tr), 3, dt); H.yaw += H.yr * dt;
  const A = heliFeel(H, p, dt, o); H.v = H.fl.v; H.root.position.set(p.x, p.y + A.dy, p.z + A.lat); H.root.rotation.order = 'YXZ'; H.root.rotation.set(A.pitch, H.yaw, A.roll);
}
/* any helicopter of ours flown the way these are: K [[t, x, y, z] ...] by time. o.yaw: where she points slow (from o.turnAt on), o.hold: from then on
   she keeps it, o.down: her wheels are on the ground from that second on (negative: until that many seconds in); o.from0 / o.to0 at rest at that end */
function ghFly(H, K, o = {}) {
  const C = ghCurve(K, o), T1 = K[K.length - 1][0], p = v3(), q = v3(), tok = G.token; let t = 0, yr = H.yawRate || 0; H.flying = true; C(0, q);
  return new Promise((res) => G.updaters.push((dt) => {
    if (G.token !== tok || G.mode !== 'play' || !H.root.parent) { res(); return true; } if (dt <= 0) return; t = Math.min(T1, t + dt); C(t, p);
    const vx = (p.x - q.x) / dt, vz = (p.z - q.z) / dt, sp = Math.hypot(vx, vz), tr = o.turn ?? 0.55, wy = sp > 7 && !(t > (o.hold ?? 1e9)) ? Math.atan2(-vx, -vz) : t >= (o.turnAt ?? 0) ? o.yaw ?? H.yaw : H.yaw; q.copy(p);
    yr = damp(yr, clamp(angDiff(H.yaw, wy) * 1.6, -tr, tr), 3, dt); H.yaw += yr * dt; H.yawRate = yr; H.sp = sp; H.pitchBias = damp(H.pitchBias || 0, 0, 2, dt); H.landed = o.down < 0 ? t < -o.down : t > (o.down ?? 1e9);
    H.vel.subVectors(p, H.cp || H.pos).divideScalar(dt); m7HeliPose(H, p, dt); if (t >= T1) { H.flying = false; res(); return true; } }));
}
/* the colours of the air run fading into the beach's own as we come down through the smoke */
function ghEnv(a, b, k) {
  const c = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), k), U = skyMat.uniforms;
  U.top.value.copy(c(a.sky[0], b.sky[0])); U.mid.value.copy(c(a.sky[1], b.sky[1])); U.bot.value.copy(c(a.sky[2], b.sky[2])); U.glowCol.value.copy(c(a.glow, b.glow));
  const az = (d) => Math.atan2(d[0], d[2]), a0 = az(a.sunDir), a1 = az(b.sunDir), an = lerp(a0, a1, k), el = lerp(a.sunDir[1] / Math.hypot(a.sunDir[0], a.sunDir[2]), b.sunDir[1] / Math.hypot(b.sunDir[0], b.sunDir[2]), k); G.env.sunDir = [Math.sin(an), el, Math.cos(an)]; U.glowDir.value.set(Math.sin(an), lerp(a.glowDir[1], b.glowDir[1], k), Math.cos(an)).normalize();
  const f = c(a.fog, b.fog), d = Math.exp(lerp(Math.log(a.fogD), Math.log(b.fogD), k)); scene.fog.color.copy(f); scene.fog.density = d; for (const s of [PS.add, PS.norm]) { s.mat.uniforms.fogColor.value.copy(f); s.mat.uniforms.fogDensity.value = d; }
  hemi.color.copy(c(a.hemi[0], b.hemi[0])); hemi.groundColor.copy(c(a.hemi[1], b.hemi[1])); hemi.intensity = lerp(a.hemi[2], b.hemi[2], k) * 1.35; sun.color.copy(c(a.sun[0], b.sun[0])); sun.intensity = lerp(a.sun[1], b.sun[1], k); renderer.toneMappingExposure = lerp(a.exposure, b.exposure, k) * 1.12;
}
/* a man getting out of a cabin door: up off his seat to the sill, drops, takes it in his knees, runs clear, and is a soldier from there */
function ghExit(H, m, seat, side, run, delay, then) {
  const r = H.root, tok = G.token; let t = -delay, walk = rand(0, 6), init = false; const p0 = v3(), p1 = v3(), p2 = v3(), p3 = v3(); let y0 = 0, y1 = 0; const T1 = rand(0.5, 0.75), T2 = T1 + 0.36, v = rand(4.3, 5.2);
  G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') { return true; } t += dt; if (t < 0) return;
    if (!init) { init = true; r.updateMatrixWorld(true); r.localToWorld(p0.set(seat[0], seat[1], seat[2])); r.localToWorld(p1.set(side * 1.02, -0.86, clamp(seat[2], -0.35, 0.65))); r.localToWorld(p2.set(side * 1.95, 0, clamp(seat[2], -0.35, 0.65) + rand(-0.2, 0.2))); r.localToWorld(p3.set(side * (1.95 + run), 0, seat[2] * 0.6 + rand(-1.4, 1.4)));
      for (const q of [p2, p3]) q.y = G.groundAt(q.x, q.z); y0 = H.yaw + (m.userData_yaw || 0); y1 = Math.atan2(-(p3.x - p0.x), -(p3.z - p0.z)); if (m.root.parent) m.root.parent.remove(m.root); G.world.add(m.root); m.root.rotation.set(0, y0, 0); m.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
    const T3 = T2 + p2.distanceTo(p3) / v; walk += dt * (t < T1 ? 6 : 10); const P3 = m.root.position, ky = smooth(clamp(t / (T1 * 0.8), 0, 1)); m.root.rotation.y = y0 + angDiff(y0, y1) * ky; let cr = 0.75;
    if (t < T1) P3.lerpVectors(p0, p1, smooth(t / T1)); else if (t < T2) { const k = (t - T1) / (T2 - T1); P3.lerpVectors(p1, p2, k); P3.y = p1.y + (p2.y - p1.y) * k * k + Math.sin(k * Math.PI) * 0.08; cr = 0.3; }
    else { const k = Math.min(1, (t - T2) / (T3 - T2)); P3.lerpVectors(p2, p3, k * k * 0.35 + k * 0.65); P3.y = G.groundAt(P3.x, P3.z); cr = Math.max(0.1, 0.95 - (t - T2) * 2.4); }
    poseSoldier(m, { moving: t > T1 * 0.3, speed: t < T1 ? 2.5 : v, walk, crouch: cr, aim: 0.3 }, dt);
    if (t >= T3) { G.world.remove(m.root); then(P3.clone(), y1); return true; } });
}
/* Reyes, out first, turns back to the door, stoops to look in at us and beckons with his free arm, looks over his shoulder at the town, then goes */
function ghCall(m, p, y, dur, then) {
  const y1 = Math.atan2(-(GH.x - p.x), -(GH.z - p.z)), tok = G.token; let t = 0, w = 0; G.world.add(m.root); m.root.position.copy(p); const a0 = { x: 0, z: 0, e: 0 };
  G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play') return true; t += dt; const out = clamp((t - dur + 0.7) / 0.7, 0, 1), k = smooth(clamp(t / 0.7, 0, 1)) * (1 - smooth(out)); m.root.rotation.y = y + angDiff(y, y1) * k; w += dt * (t < 0.7 || out > 0 ? 6 : 0);
    poseSoldier(m, { moving: t < 0.7 || out > 0, speed: 1.6, walk: w, crouch: 0.3 * k, aim: 0.05 }, dt); const g = smooth(clamp((t - 0.5) / 0.5, 0, 1)) * (1 - smooth(clamp((t - dur + 1) / 0.5, 0, 1))), b = Math.sin(t * 7.5) * (0.6 + 0.4 * Math.sin(t * 1.3)); a0.x = m.armL.rotation.x; a0.z = m.armL.rotation.z; a0.e = m.elL.rotation.x;
    m.armL.rotation.x = lerp(a0.x, 1.7 + b * 0.22, g); m.armL.rotation.z = lerp(a0.z, -0.35, g); m.elL.rotation.x = lerp(a0.e, 0.75 + b * 0.55, g); if (m.head) { const l = smooth(clamp(1 - Math.abs(t - 3.4) / 0.6, 0, 1)); m.head.rotation.y = l * 1.1; m.head.rotation.x = -0.12 * (1 - l); }
    if (t >= dur) { G.world.remove(m.root); then(p.clone(), y); return true; } });
}
/* the town's far coast: the shore south of the map's edge, villages along it burning */
function ghCoast() {
  const g = new THREE.Group(), sand = mat('ghsand', { color: 0xb3a887, rough: 1 }); G.world.add(g); G.ghFar = { g, sm: [] };
  for (const s of [-1, 1]) { const w = 2600, x = s * (900 + w / 2), a = new THREE.Mesh(new THREE.PlaneGeometry(w, 54).rotateX(-Math.PI / 2 + 0.05), sand); a.position.set(x, 0.3, 2); g.add(a); }
  const hs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat('ghhouse', { color: 0xffffff, rough: 0.95 }), 260), rf = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.001, 0.72, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0), mat('ghroof', { color: 0xffffff, rough: 0.9 }), 260), O = new THREE.Object3D(), C = new THREE.Color();
  const vil = [-1880, -1560, -1290, -1010, -800, -560]; for (let i = 0; i < 260; i++) { const x = vil[i % 6] + rand(-1, 1) * rand(10, 105), z = -rand(34, 120), w = rand(7, 13), d = rand(7, 12), h = Math.random() < 0.12 ? rand(9, 15) : rand(3, 6), y = G.groundAt(x, z) - 0.2; O.position.set(x, y, z); O.rotation.y = rand(-0.2, 0.2); O.scale.set(w, h, d); O.updateMatrix(); hs.setMatrixAt(i, O.matrix); hs.setColorAt(i, C.set(pick([0xa39b8c, 0x8d8679, 0xb0aa9c, 0x5a544c, 0x3a3632]))); O.position.y = y + h; O.scale.set(w * 1.06, h > 8 ? 0.4 : rand(1.4, 2.2), d * 1.06); O.updateMatrix(); rf.setMatrixAt(i, O.matrix); rf.setColorAt(i, C.set(pick([0x4a5a78, 0x7a4636, 0x46603e, 0x4c4a48, 0x2c2a28]))); }
  for (const m of [hs, rf]) { m.frustumCulled = false; g.add(m); }
  for (const [x, z, h, w] of [[-1900, -70, 300, 26], [-1540, -90, 240, 18], [-1270, -60, 340, 30], [-1020, -110, 260, 20], [-770, -80, 300, 26], [-540, -60, 240, 20], [-240, -90, 320, 26], [-96, -120, 260, 20], [120, -95, 300, 24]]) G.ghFar.sm.push(gsSmoke(x, 3, z, { h, w, flames: 3, n: 14 }));
  /* the sea past the map's own sheet of it */
  const wm = G.gsWater.material; /* the very same paint: an opaque copy beside the see-through sheet showed as two seas with a line between */
  for (const [x0, x1, z0, z1] of [[-3600, -1200, 10 + G.gsSh, 2600], [1200, 3600, 10 + G.gsSh, 2600], [-1200, 1200, 830 + G.gsSh, 2600]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), wm); m.position.set((x0 + x1) / 2, -0.3, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); }
}
/* low sun on the water: a moving chop as a normal map, so the light breaks into a glittering road */
function ghGlitter() {
  const N = 256, tx = ghGlitter.t || (ghGlitter.t = canvasTex(N, N, (c) => { const W = []; for (let i = 0; i < 34; i++) { const k = 2 + Math.floor(Math.pow(Math.random(), 1.4) * 26), a = rand(-1.1, 1.1); W.push([Math.round(Math.cos(a) * k) || 1, Math.round(Math.sin(a) * k), rand(0, TAU), 1 / Math.sqrt(k)]); }
    const I = c.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let nx = 0, ny = 0; for (const [p, q, f, a] of W) { const s = Math.cos((x * p + y * q) / N * TAU + f) * a; nx += s * p; ny += s * q; } nx *= 0.02; ny *= 0.02; const L = Math.hypot(nx, ny, 1), i = (y * N + x) * 4; I.data[i] = (nx / L * 0.5 + 0.5) * 255; I.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; I.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; I.data[i + 3] = 255; } c.putImageData(I, 0, 0); }));
  tx.colorSpace = THREE.NoColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; const L = [];
  G.world.traverse((o) => { if (!o.isMesh || !o.material.isMeshStandardMaterial || o.geometry.type !== 'PlaneGeometry' || Math.abs(o.position.y + 0.31) > 0.02 || o.geometry.parameters.width < 1000) return; const uv = o.geometry.attributes.uv, p = o.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + o.position.x) / 71, (p.getZ(i) + o.position.z) / 71); uv.needsUpdate = true; o.material.normalMap = tx; o.material.needsUpdate = true; o.material.userData.c0 = o.material.color.clone(); L.push(o.material); });
  const tok = G.token; G.updaters.push((dt) => { if (G.token !== tok) return true; tx.offset.x += dt * 0.012; tx.offset.y -= dt * 0.021; });
  const c1 = new THREE.Color(0x5d625a), set = (k) => { for (const m of L) { m.normalScale.setScalar(lerp(0.55, 0.3, k)); m.roughness = lerp(0.27, 0.3, k); m.metalness = lerp(0.45, 0.15, k); m.color.copy(c1).lerp(m.userData.c0, k); } }; set(0); return set;
}
/* our Black Hawk once it is down (m9h-wreck.js breaks it): on her crushed belly, leaning to the sea; boxes along the hull and the dropped boom keep men and rounds out of it */
function ghWreckCols(D) {
  const c = Math.cos(GH.yaw), s = Math.sin(GH.yaw), at = (x, z) => [GH.x + x * c + z * s, GH.z - x * s + z * c]; for (const [z, r] of [[-3.3, 1.0], [-1.3, 1.15], [0.6, 1.15], [2.3, 1.05], [4.0, 0.7]]) { const [x, w] = at(0, z); addCollider(x - r, -1, w - r, x + r, r > 0.9 ? 2.5 : 1.7, w + r); }
  D.root.updateMatrixWorld(true); for (const z of [0.6, 1.7, 2.8]) { const q = D.boom.localToWorld(v3(0, 0.1, z)); addCollider(q.x - 0.45, -1, q.z - 0.45, q.x + 0.45, q.y + 0.4, q.z + 0.45); }
  for (const z of [-3, 1, 4]) { const [x, w] = at(1.9, z); G.covers.push(v3(x, 0, w)); }
}
function ghWreckSmoke(D) { D.root.updateMatrixWorld(true); const p = D.root.localToWorld(v3(0.9, 1.7, 2.7)), q = D.root.localToWorld(v3(0.1, 0.5, 4.9)), e = D.boom.localToWorld(v3(0, 0.1, 3.5)); addEmitter(p, 'smoke', 1.5, 5, 400); addEmitter(p, 'fire', 0.6, 14, 400); addEmitter(q, 'fire', 0.5, 12, 200); addEmitter(q.clone().add(v3(0, 0.8, 0)), 'smoke', 1.2, 3, 300); addEmitter(e, 'smoke', 0.7, 3, 200); }
function ghSetDown(root) { root.rotation.order = 'YXZ'; root.position.set(GH.x, G.groundAt(GH.x, GH.z) + 0.93, GH.z); root.rotation.set(-0.02, GH.yaw, -0.11); }
function ghWreck() {
  const m = makeBlackHawkMesh('usmc', 'none'); m.root.userData.noGuard = true; m.root.userData.role = 'ride'; m.disc.visible = false; m.rotor.rotation.y = 0.5; G.world.add(m.root); ghSetDown(m.root); const D = ghBreakable(m); D.down(); D.pose(1, D.rest()); D.swing(0); for (const s of D.sw) { s.h.visible = true; s.h.rotation.set(0.02, 0, 0.11); }
  for (const e of GH_LIE) { const g = e[0] === 'tw' ? D.twheel : D.blades[+e[0][1]].g; g.position.copy(ghLieAt(e)); g.rotation.set(e[4], e[3], 0, 'YXZ'); g.visible = true; }
  ghFurrow().show(1); ghLitter().visible = true; ghWreckCols(D); ghWreckSmoke(D); return m;
}

/* ---------------- the flight ---------------- */
async function ghFlight(S) {
  const tok = G.token, live = () => G.token === tok && G.mode === 'play'; let T = 0; const at = (s) => S.until(() => T >= s), glit = ghGlitter(); SKYFOG.puffB = 0.07; /* smoke stays black against the haze */
  G.viewAir = false; applyEnv(Object.assign({}, G.mission.env, GH_AIR)); G.rideMiss = true;
  { const fg = MUSIC.fileGain; MUSIC.fileGain = 0.05; S.music('m9b-landing.mp3'); MUSIC.fileGain = fg; }
  /* ---- ships: the big deck and a destroyer we fly up past, the rest of the line off the beach ---- */
  const lhd = makeMakinIsland(); lhd.position.set(-1610, 0, 455); lhd.rotation.y = Math.PI / 2; { const L = []; lhd.traverse((o) => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); } G.world.add(lhd); /* her well-deck lamps are out of sight here, and taking them away later would make every material compile again (a 3 s stop) */
  const near = makeBurke('125'); near.position.set(-1300, 0, 428); near.rotation.y = -Math.PI / 2 + 0.06; G.world.add(near); for (const q of [near, lhd]) q.traverse((o) => { o.castShadow = false; }); /* their long shadow on the water, cut straight by the shadow box, read as a second colour of sea */ shipWake(near, { b: 9, L: 150, zs: 74, len: 560, v: 9 }); shipWake(lhd, { b: 15, L: 250, zs: 124, len: 420, v: 7, flip: true });
  const dds = []; for (const [x, z, r] of [[-330, 700, 1.4], [-60, 780, 1.7], [260, 660, 1.3], [470, 820, 1.9]]) { const d = makeBurke(['83', '85', '86', '88'][dds.length], { speed: 2 }); d.position.set(x, 0, z); d.rotation.y = r; G.world.add(d); dds.push(d); }
  const fleet = S.every(1.3, () => { const d = pick(dds), from = d.position.clone().add(v3(rand(-40, 40), 12, 0)), tgt = G.gsAshore ? gsShipAim() : v3(rand(-150, 180), 0, rand(-130, -60)); tgt.y = G.groundAt(tgt.x, tgt.z) + 1; gsShipShot(from, tgt, rand(5, 7)); });
  G.gsFleet = { h: fleet, tok }; G.gsAshore = false;
  /* ---- boats: the landing wave on its lanes, timed to touch the sand as we come over; a company further down the coast on its way up ---- */
  const acvs = []; G.crushers = [];
  GH.lanes.forEach((lx, i) => { const a = makeACV(0x6a6448, `B-${21 + i}`, { us: 1, gun30: i === 1 || i === 7 }), v = rand(7.8, 9.6), arr = rand(58, 69), x = lx + rand(-1.4, 1.4), stop = rand(5, 12); a.root.position.set(x, -0.35, stop + v * arr); a.root.rotation.y = rand(-0.08, 0.08); G.world.add(a.root); a.wake = shipWake(a.root, { b: 1.7, L: 9, zs: 4.2, len: 78, v }); Object.assign(a, { lane: x, stopZ: stop, vmax: v, sp: v, state: 'sea', moving: true, yawT: rand(-0.12, 0.12) }); acvs.push(a); G.crushers.push(a); });
  const hov = [-32, 42].map((x, i) => { const h = makeHover({ us: 1 }); h.position.set(x + rand(-1, 1), 0.2, 590 + i * 42); h.userData.stopZ = [11, 13][i]; G.world.add(h); h.wake = shipWake(h, { b: 6.5, L: 26, zs: 13, len: 150, v: 8.4 }); return h; });
  G.gsBoats = { acvs, hov, tok };
  const conv = []; [[-1010, 372], [-968, 338], [-930, 384], [-884, 346], [-838, 372], [-780, 322]].forEach(([x, z], i) => { const h = i === 5, a = h ? makeHover({ us: 1 }) : makeACV(0x6a6448, `C-${11 + i}`, { us: 1, gun30: i === 1 || i === 7 }), r = h ? a : a.root, sp = h ? 13 : rand(7.4, 9), ry = Math.atan2(-0.9, 0.42) + rand(-0.06, 0.06); r.rotation.y = ry; r.position.set(x + Math.sin(ry) * sp * 24, h ? 0.2 : -0.35, z + Math.cos(ry) * sp * 24); G.world.add(r); const wk = shipWake(r, h ? { b: 6.5, L: 26, zs: 13, len: 170, v: sp } : { b: 1.7, L: 9, zs: 4.2, len: 78, v: sp }); conv.push({ a, r, sp, h, wk, ph: rand(0, 6) }); });
  const spray = (p, w, z0, ry, n) => { if (p.distanceToSquared(camera.position) > 260 * 260) return; for (let k = 0; k < n; k++) { const sx = pick([-1, 1]) * rand(w * 0.7, w), c = Math.cos(ry), s = Math.sin(ry); particle({ x: p.x + sx * c + z0 * s, y: 0.4, z: p.z - sx * s + z0 * c, vx: sx * c * 0.9 + rand(-1, 1), vy: rand(1.5, 4.5), vz: -sx * s * 0.9 + rand(-1, 1), life: rand(0.8, 1.4), size: w * 0.24, size1: w * 0.75, alpha: 0.5, color: [0.93, 0.9, 0.84], grav: 5 }); } };
  G.updaters.push((dt) => { if (!live()) return true;
    for (const c of conv) { if (c.gone) continue; const p = c.r.position; if (T > 52) { c.gone = true; G.world.remove(c.r); continue; } if (c.sunk) { c.wk.v = 0; c.wk.set(0); continue; } p.x -= Math.sin(c.r.rotation.y) * c.sp * dt; p.z -= Math.cos(c.r.rotation.y) * c.sp * dt; if (c.h) { p.y = 0.25 + Math.sin(T * 2 + c.ph) * 0.12; c.a.userData.fan0.rotation.z += dt * 30; c.a.userData.fan1.rotation.z += dt * 30; } else { p.y = -0.35 + Math.sin(T * 1.5 + c.ph) * 0.14; c.r.rotation.x = Math.sin(T * 1.2 + c.ph) * 0.035; c.r.rotation.z = Math.sin(T * 0.9 + c.ph) * 0.035; } if (Math.random() < 0.7) spray(p, c.h ? 8 : 2, c.h ? -8 : -4, c.r.rotation.y, c.h ? 4 : 2); }
    for (const a of acvs) { if (a.sunk) continue; const r = a.root, p = r.position;
      if (a.state === 'beached') { if (a.bump > 0) { a.rx0 ??= r.rotation.x; a.bump = Math.max(0, a.bump - dt * 0.9); r.rotation.x = a.rx0 + a.bump * Math.sin((1 - a.bump) * 14) * 0.06; } continue; }
      const ground = G.groundAt(p.x, p.z), onLand = ground > -0.25, rem = p.z - a.stopZ, want = a.vmax * (onLand ? clamp(rem / 12, 0.12, 0.7) : 1); a.sp = lerp(a.sp, want, dt * (want < a.sp ? 1.6 : 0.8)); a.wake.v = a.sp; a.wake.set(clamp((-0.5 - ground) / 1.6, 0, 1) * clamp(a.sp / 5, 0, 1));
      if (onLand && !a.landed) { a.landed = true; a.bump = 1; FX.dust(p.clone().add(v3(0, 0.5, -4)), 4, [0.72, 0.68, 0.6], 0.6); }
      if (rem > 0.3) p.z -= a.sp * dt; else { a.state = 'beached'; a.moving = false; a.bump = Math.max(a.bump || 0, 0.8); a.downT = T; }
      r.rotation.y = lerp(r.rotation.y, a.yawT, Math.min(1, dt * 0.4)); a.bump = Math.max(0, (a.bump || 0) - dt * 0.9); const rock = a.bump * Math.sin((1 - a.bump) * 14) * 0.06;
      p.y = onLand ? ground : -0.35 + Math.sin(T * 1.5 + a.lane) * 0.14; r.rotation.x = (onLand ? -Math.atan2(G.groundAt(p.x, p.z - 3) - G.groundAt(p.x, p.z + 3), 6) : Math.sin(T * 1.2 + a.lane) * 0.035) + rock; r.rotation.z = onLand ? 0 : Math.sin(T * 0.9 + a.lane) * 0.035;
      for (const w of a.wheels) w.rotation.x -= a.sp * dt / 0.62; if (!onLand && Math.random() < 0.5) spray(p, 2, -4, 0, 1); }
    for (const h of hov) { const hp = h.position, sz = h.userData.stopZ; h.cs = lerp(h.cs ?? 8.4, hp.z > sz ? Math.min(8.4, (hp.z - sz) * 0.6 + 0.3) : 0, Math.min(1, dt * 0.6)); if (hp.z > sz) hp.z = Math.max(sz, hp.z - h.cs * dt); hp.y = Math.max(0.2, G.groundAt(hp.x, hp.z) + 0.3) + (hp.z > 20 ? Math.sin(T * 2 + hp.x) * 0.1 : 0); h.wake.v = h.cs; h.wake.set(clamp((hp.z - 34) / 30, 0, 1) * clamp(h.cs / 6, 0, 1)); h.userData.fan0.rotation.z += dt * 30; h.userData.fan1.rotation.z += dt * 30; if (h.cs > 1) spray(hp, 8, rand(-10, 10), 0, 2); } });
  /* each boat opens up a moment after it grounds and its men run for the wall */
  acvs.forEach((a) => S.until(() => a.sunk || a.state === 'beached').then(() => { if (a.sunk) return; S.later(rand(0.8, 2.4), () => { S.tween(1.0, (k) => { a.ramp.rotation.x = k * 1.32; }, (k) => k * k); const ap = a.root.position, men = []; for (let k = 0; k < (Math.abs(a.lane - GH.x) > 75 ? 2 : 3); k++) S.later(0.7 + k * rand(0.3, 0.55), () => { const m = ally(ap.x + rand(-0.9, 0.9), ap.z + 6.6, { style: 'usmc', hp: 100, yaw: Math.PI }); men.push(m); beachRun(m, -22); if (Math.random() < 0.18) S.later(rand(0.6, 2), () => { if (m.alive) { FX.blood(m.chest(v3())); m.die(); } }); }); }); }));

  /* ---- aircraft ---- */
  const myAir = ghCurve(GH_PATH), v64 = (() => { const a = myAir(63.6, v3()), b = myAir(64, v3()); return [(b.x - a.x) / 0.4, (b.y - a.y) / 0.4, (b.z - a.z) / 0.4]; })(), myFall = ghCurve(GH_FALL, { v0: v64 }), pv = v3();
  const me = makeBlackHawkMesh('usmc', 'crew'), H = { root: me.root, m: me, spin: 1 }; me.root.userData.role = 'ride'; bhSeats(me.root); G.world.add(me.root); myAir(0, me.root.position);
  /* from inside, the skin is seen from its back too: the hull is its own wall, its windows and door frame where they are */
  { const DS = new Map(); me.root.traverse((o) => { if (!o.isMesh || o.material.transparent) return; if (!DS.has(o.material)) { const m = o.material.clone(); m.side = THREE.DoubleSide; DS.set(o.material, m); } o.material = DS.get(o.material); }); }
  me.disc.material = me.disc.material.clone(); me.disc.material.opacity = 0.05; me.root.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x3c4434) o.material.color.set(0x55584c); }); /* our own copies: a softer rotor blur, seat cloth that does not go black in the shade */
  const BR = ghBreakable(me), furrow = ghFurrow(), litter = ghLitter(); let boomR = null;
  const cab = new THREE.Group(); me.root.add(cab); { const fr = mat('ghfr', { color: 0x3c4144, rough: 0.7, metal: 0.3 }), pd = mat('ghpad', { color: 0x2a2d2c, rough: 1 }), st = mat('ghstrap', { color: 0x7a6a3a, rough: 0.9 }), B = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const q = new THREE.Mesh(boxGeo(w, h, d), m); q.position.set(x, y, z); q.rotation.set(rx, 0, rz); cab.add(q); return q; };
    for (const s of [-1, 1]) { B(0.09, 1.72, 0.09, fr, s * 1.09, 0.02, -0.76); B(0.09, 1.72, 0.09, fr, s * 1.09, 0.02, 1.02); B(0.1, 0.09, 1.86, fr, s * 1.08, 0.87, 0.13); B(0.16, 0.035, 1.8, pd, s * 1.08, -0.825, 0.13); for (const z of [1.4, 1.9, 2.4]) B(0.05, 1.7, 0.06, fr, s * 1.1, 0.02, z); }
    for (const x of [-0.6, 0, 0.6]) B(0.07, 0.05, 3.6, fr, x, 0.89, 0.6); for (const z of [0.3, 0.75]) B(0.025, 0.3, 0.025, st, -0.4, 0.72, z, 0.1, 0.05); }
  /* the squad: Reyes on the sill beside us with his legs out, the others on the seats behind */
  const men = [['reyes', -1.02, -0.835, 0.78, Math.PI / 2 + 0.2, 'sill'], ['lopez', 0.5, -0.86, 0.28, Math.PI / 2 + 0.3, 'kneel'], ['miller', -0.3, -0.835, 1.98, 0.25, 'seat'], ['brooks', 0.55, -0.835, 1.98, -0.1, 'seat']].map(([key, x, y, z, yaw, kind], i) => { const m = makeSoldierMesh('usmc', { face: faceOf(GS_NAMES[key]), heavy: key === 'reyes' }); m.root.position.set(x, y, z); m.root.rotation.set(0, yaw, 0); m.root.traverse((o) => { if (o.isMesh) o.castShadow = false; }); me.root.add(m.root); return { key, m, x, y, z, yaw, kind, ph: rand(0, 9), hy: 0, ht: rand(1, 3), sw: 0 }; });
  const seatPose = (q, dt) => { const m = q.m, S1 = q.kind === 'sill', K = q.kind === 'kneel'; poseSoldier(m, { crouch: 1, aim: q.fire ? 1 : 0.12, moving: false, pitch: q.fire ? -0.12 : 0, recoil: q.rec || 0 }, dt); if (K) return; const k = 1;
    m.hips.position.y = S1 ? 0.13 : 0.4; m.legL.rotation.x = 1.42 * k; m.legR.rotation.x = 1.3 * k; const sw = S1 ? Math.sin(G.time * 1.9 + q.ph) * 0.12 + Math.sin(G.time * 3.1) * 0.05 : 0; m.kneeL.rotation.x = -1.35 + sw; m.kneeR.rotation.x = -1.15 - sw; };
  for (const q of men) seatPose(q, 1);
  const escOff = [[34, -4, -36], [92, 5, -44], [134, -3, -30], [-46, -4, -34], [-96, 6, -52]], ESC = escOff.map((o, i) => { const f = makeBlackHawkMesh('usmc', 'full'), [sx, sz] = GH.slots[i], gy = G.groundAt(sx, sz) + 1.74, tl = [67, 69.6, 68.4, 70.8, 78.5][i], K = [], p = v3(), j = () => rand(-4, 4);
    for (const t of [0, 9, 18, 27, 36, 44, 51]) { myAir(t, p); K.push([t, p.x + o[0] + j(), p.y + o[1] + rand(-1.5, 1.5), p.z + o[2] + j()]); }
    K.push([[58, 28, 24, 112], [60, 120, 26, 112], [59.5, 158, 28, 118], [62, -98, 25, 128], [69, -40, 27, 172]][i], [tl - 4, sx, 10, 38], [tl - 1.7, sx, gy + 2.4, sz + 5.5], [tl, sx, gy, sz]);
    const up = tl + rand(9, 13), C = ghCurve(K, { to0: true }), Cu = ghCurve([[up, sx, gy, sz], [up + 2.5, sx, gy + 4, sz + 1], [up + 6, sx + 5, 17, sz + 26], [up + 11, sx + 50, 30, 150], [up + 19, sx + 190, 38, 420], [up + 27, sx + 380, 40, 760]], { from0: true });
    const h = { root: f.root, m: f, C, Cu, tl, up, gy, sx, sz, snd: makeLoop('rotor') }; f.root.userData.role = 'wing'; G.world.add(f.root); return h; });
  const OFF = [[-26, 13, -70], [66, -8, -84], [120, 12, -92], [-84, 2, -108], [176, 2, -84], [14, 6, -78]], OSP = OFF.map((o, i) => { const f = makeOsprey(), K = [], p = v3(), burn = i === 5;
    for (const t of [0, 8, 16, 26, 34, 42, 50]) { myAir(t, p); const e = 1 - smooth(clamp((t - 15) / 10, 0, 1)); K.push([t, p.x + o[0] + rand(-5, 5), p.y + o[1] + 13 * e + rand(-2, 2), p.z + o[2] - 150 * e + rand(-5, 5)]); }
    if (burn) K.push([58, -8, 26, 72]); else { const l = K[K.length - 1]; K.push([57, l[1] + 150, 50 + i * 3, l[3] - 125], [66, l[1] + 250, 66 + i * 4, l[3] - 470], [82, l[1] + 370, 105 + i * 5, l[3] - 1200]); }
    f.root.rotation.order = 'YXZ'; f.root.userData.role = 'osprey'; G.world.add(f.root); return { root: f.root, m: f, C: ghCurve(K), burn, end: burn ? 57.4 : 81, snd: i % 2 ? null : makeLoop('tilt') }; });
  const eng = makeLoop('rotor'); eng.set(0.5); const wind = makeLoop('wind'); wind.set(0.25);
  let hit = false, down = false, spinV = 0, cYaw = null, tail = null; const Q = new THREE.Quaternion(), QY = new THREE.Quaternion(), UP = v3(0, 1, 0);
  G.updaters.push((dt) => { if (!live()) { G.camTilt = null; return true; } T += dt;
    /* ours */
    const p = pv; if (!down) { if (T < GH.hit) { myAir(T, p); ghPose(H, p, dt, { turn: 0.42, calm: 0.75 }); }
      else { myFall(T, p); const gy = G.groundAt(GH.tx, GH.tz) + 1.0, k = clamp((T - GH.hit) / (GH.down - GH.hit), 0, 1); p.y = Math.max(p.y + gy * smooth(clamp((k - 0.6) / 0.4, 0, 1)), gy);
        if (!hit) { hit = true; H.oy = H.root.position.y - p.y; H.oz = H.root.position.z - p.z; H.y0 = H.yaw; H.r0 = H.root.rotation.z; H.p0 = H.root.rotation.x; const d = angDiff(H.yaw, GH.yaw + 0.42); H.turn = (d > 0 ? d - TAU : d) - TAU; if (H.turn < -10.5) H.turn += TAU; }
        /* the tail rotor is gone: she winds up to the right, the pilot half catches it, and it slows as the wheels reach for the sand */
        const s = k < 0.3 ? 1.55 * k * k / 0.6 : 0, e = k < 0.3 ? s : 0.2325 + (k - 0.3) * (1 - 0.2325) / 0.7, ee = lerp(e, 1 - (1 - e) * (1 - e), clamp((k - 0.55) / 0.45, 0, 1)); H.yaw = H.y0 + H.turn * ee; const w = Math.sin(k * Math.PI);
        H.root.position.set(p.x + Math.sin((T - GH.hit) * 5) * 0.35 * w, p.y + H.oy * Math.max(0, 1 - k * 3) + Math.sin(T * 7.3) * 0.25 * w, p.z + H.oz * Math.max(0, 1 - k * 3)); H.root.rotation.set(lerp(H.p0, -0.035, smooth(k)) + Math.sin(T * 3.1) * 0.13 * w, H.yaw, lerp(H.r0, 0.075, smooth(k)) + Math.sin(T * 2.3 + 1) * 0.2 * w); } }
    me.rotor.rotation.y += dt * 30 * H.spin; me.tail.rotation.x += dt * (hit ? 6 : 44) * H.spin; me.disc.visible = H.spin > 0.5; me.rotor.visible = !me.disc.visible; BR.swing(dt); /* from under it a blade at speed is a blur, not a black slab caught in each frame */
    if (tail) { me.root.updateMatrixWorld(true); const q = me.root.localToWorld(v3(0, 0.45, 8.35)); for (const e of tail) e.pos.copy(q); if (!down && Math.random() < 0.8) skyPuff(q, { life: rand(14, 26), s0: 2, s1: 11, c: GH_SM, a: 0.5 }); }
    /* the view turns and leans with the airframe */
    if (P.ride && P.ride.obj === me.root) { if (cYaw != null) P.yaw += angDiff(cYaw, H.yaw); cYaw = H.yaw; P.yawLim = [H.yaw + Math.PI / 2, 1.12]; { const dz = G.dazeHead || [0, 0]; Q.setFromEuler(new THREE.Euler(me.root.rotation.x * 0.8 + dz[0], 0, me.root.rotation.z * 0.8 + dz[1], 'YXZ')); } /* we look out to the left: our head rolls about the hull's cross axis, nods about its long one */ QY.setFromAxisAngle(UP, H.yaw); G.camTilt = QY.clone().multiply(Q).multiply(QY.clone().invert()); if (H.v) P.ride.vel = H.v; }
    /* the men: sway against the bank, look about each in his own time */
    const rl = me.root.rotation.z, rp = me.root.rotation.x; for (const q of men) { if (q.out) continue; const r = q.m.root; q.sw = damp(q.sw, -rl * 0.55, 2.2, dt); if ((q.ht -= dt) < 0) { q.ht = rand(1.2, 4.2); q.hy = Math.random() < 0.3 ? 0 : rand(-0.75, 0.75); } seatPose(q, dt); const b = hit && !down ? 1 : 0; q.b = damp(q.b || 0, b, 4, dt);
      r.rotation.set(-rp * 0.4 + q.b * -0.12, q.yaw + Math.sin(T * 0.6 + q.ph) * 0.03, 0); r.rotation.z = q.kind === 'sill' || q.kind === 'kneel' ? 0 : q.sw * 0.4; bend(q.m.torso, 'z', (q.sw * 0.5 + Math.sin(T * 1.7 + q.ph) * 0.02) * 0.5); r.position.y = q.y + (hit && !down ? Math.sin(T * 13 + q.ph) * 0.02 : Math.sin(T * 9 + q.ph) * 0.004); if (q.m.head) { q.m.head.rotation.y = damp(q.m.head.rotation.y, q.hy * (1 - q.b), 3.2, dt); q.m.head.rotation.x = damp(q.m.head.rotation.x, q.b * -0.4 + Math.sin(T * 0.8 + q.ph) * 0.05, 3, dt); } }
    /* the other Black Hawks */
    for (const h of ESC) { if (h.gone) continue; h.root.userData.noGuard = T > h.tl - 12 && T < h.up + 7; /* the guard, reading ahead along a fast approach, saw the houses behind the beach and held her 18 m over her own curve, then let go at the touch */ if (T < h.tl) { h.C(T, p); p.y = Math.max(p.y, G.groundAt(p.x, p.z) + 1.66); ghPose(h, p, dt, { yaw: 0, hold: T > h.tl - 4.5, turn: 0.6, down: T > h.tl - 1.1 }); }
      else if (T < h.up) { p.set(h.sx, h.gy, h.sz); ghPose(h, p, dt, { yaw: 0, hold: true, down: true }); if (!h.landed) { h.landed = true; ghUnload(S, h); } }
      else { if (h.cols) { for (const c of h.cols) removeCollider(c); h.cols = null; } h.Cu(T, p); ghPose(h, p, dt, { yaw: h.yaw, turn: 0.7, down: p.y < h.gy + 1.6 }); if (T > h.up + 26) { h.gone = true; h.snd.stop(); G.world.remove(h.root); continue; } }
      { const q = h.root.rotation, lo = G.groundAt(h.root.position.x, h.root.position.z) + 1.74 + Math.max(0, Math.abs(Math.sin(q.x)) * 12 + Math.abs(Math.sin(q.z)) * 9.8 - 0.3); if (T > h.tl - 6 && h.root.position.y < lo) h.root.position.y = lo; } /* nose up in the flare: the tail stays off the sand, she settles as she levels */
      h.m.rotor.rotation.y += dt * 30; h.m.tail.rotation.x += dt * 44; h.snd.at(h.root.position, 26, 0.7); const g = h.root.position.y - h.gy; if (T > h.tl - 5 && g < 13 && Math.random() < 0.75) { const a = rand(0, TAU), R = rand(4, 8), sp = rand(8, 15); particle({ x: h.root.position.x + Math.cos(a) * R, y: h.gy - 1.2, z: h.root.position.z + Math.sin(a) * R, vx: Math.cos(a) * sp, vy: rand(0.4, 2), vz: Math.sin(a) * sp, life: rand(0.9, 1.8), size: 1.2, size1: 5, alpha: 0.32 * (1 - g / 14), color: [0.75, 0.69, 0.56], drag: 1.4 }); } }
    /* the Ospreys */
    for (const o of OSP) { if (o.gone) continue; if (T > o.end) { o.gone = true; if (o.burn) { const m = o.m, D = { phase: 2, kind: 'osprey', mode: 'wing', off: v3(6.6, 2, -0.3), vel: o.v.clone() }; const snd = o.snd || makeLoop('tilt'); o.em.forEach((e) => { e.life = 0.01; }); G.updaters.push((d) => airDown(m, D, d, snd, (q) => { for (const r of m.rotors) r.hub.rotation.z += q * 22 * (r.dir || 1); })); } else { G.world.remove(o.root); if (o.snd) o.snd.stop(); } continue; }
      o.C(T, p); ghPose(o, p, dt, { turn: 0.35, calm: 0.7 }); const tl = lerp(0.95, 0.3, smooth(clamp((T - 52) / 16, 0, 1))); for (const r of o.m.rotors) { r.nac.rotation.x = o.burn ? 0.95 : tl; r.hub.rotation.z += dt * 24 * (r.dir || 1) * (o.em && r.dir > 0 ? 0.35 : 1); } if (o.snd) o.snd.at(o.root.position, 40, 0.7);
      if (o.burn && T > 49) { if (!o.em) { const q = o.root.localToWorld(v3(6.6, 2, -0.3)); o.em = [addEmitter(q, 'fire', 1.2, 30, 40), addEmitter(q, 'smoke', 1.7, 14, 40)]; FX.explosion(q, 1.4); SFX.explosion(q, 1); flashLight(q, 0xffa050, 90, 120, 0.3); o.tp = q.clone(); /* not lp: ghPose measures her speed with that */ } o.root.rotation.z -= 0.1 + Math.sin(T * 3.3) * 0.09; o.root.rotation.x += Math.sin(T * 2.1) * 0.05; o.root.updateMatrixWorld(true); const q = o.root.localToWorld(v3(6.6, 2, -0.3)); for (const e of o.em) e.pos.copy(q); if (q.distanceTo(o.tp) > 3) { skyTrail(o.tp, q, { step: 2.5, life: rand(22, 40), s0: 2.5, s1: 13, c: GH_SM, a: 0.5 }); o.tp.copy(q); } } } });
  menNear(0.6); S.until(() => P.pos.z < -30 && !P.ride).then(() => menNear(1)); /* five helicopters and seven boats empty onto one beach: past 36 m a man is drawn as one of the crowd */
  G.ghAir = { T: () => T, me, H, ESC, OSP, men, curve: myAir, get BR() { return BR; } };
  /* ---- our seat: just inside the left door ---- */
  P.ride = { obj: me.root, off: [-0.3, 0.12 - 1.62, -0.2], frame: true, vel: v3() }; P.locked = true; P.noFire = true; H.yaw = Math.atan2(-31, 6.5); P.yaw = H.yaw + Math.PI / 2 + 0.12; P.pitch = -0.06; G.swayMul = 0.8;
  S.hint('헬기 문가 · 마우스로 둘러보기', 4);

  /* ---- the war round us ---- */
  for (const s of [8.4, 11, 13.8]) S.until(() => T >= s).then(() => { const f = near.position.clone().add(v3(rand(30, 44), 15, -4)); gsShipShot(f, v3(rand(-900, -700), 4, rand(-160, -80)), 6); for (let i = 0; i < 12; i++) particle({ x: f.x, y: f.y, z: f.z - 3, vx: rand(-4, 4), vy: rand(0, 4), vz: rand(-14, -3), life: rand(1.6, 3), size: 3, size1: 11, alpha: 0.5, color: [0.86, 0.8, 0.7], drag: 1.5 }); S.later(0.25, () => { G.shake += 0.5; SFX.metal(me.root.position); }); });
  /* shells falling among the boats, and the boats' own guns back */
  const gey = S.every(0.5, () => { if (T > 62) return true; const c = T < 34 ? pick(conv).r.position : v3(rand(-130, 140), 0, rand(20, 220)); const q = v3(c.x + pick([-1, 1]) * rand(9, 46), 0, c.z + rand(-40, 40)); if (q.z < 16) return; const b = rand(3, 6.5); FX.splash(q, b); SFX.explosion(q, 0.7); if (q.distanceTo(camera.position) < 320) flashLight(q.clone().add(v3(0, 2, 0)), 0xffb070, 40, 90, 0.2); });
  at(25).then(() => { const c = conv[2]; if (!c || c.gone) return; c.sunk = true; const vp = c.r.position.clone(); explode(vp.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 3.6, dmg: 0, vdmg: 0 }); FX.splash(vp, 8); flashLight(vp.clone().add(v3(0, 5, 0)), 0xff9040, 140, 200, 0.6); addEmitter(vp.clone().add(v3(0, 1.4, 0)), 'fire', 2, 24, 16); ghColumn(vp.clone().add(v3(0, 3, 0)), 26, 0.8); S.tween(9, (k) => { c.r.position.y = -0.35 - k * k * 3.6; c.r.rotation.z = -0.6 * k; c.r.rotation.x = 0.35 * k; }, (k) => k); S.later(0.5, () => { G.shake += 0.35; }); });
  /* the first missile: up out of the town, over our heads, its smoke left across the sky */
  const sam = (from, aim, sp, end) => { const m = v3(...from), d = v3(), l = m.clone(), q = m.clone(); let t = 0, v = 40; SFX.shot('rocket', m); G.updaters.push((dt) => { if (!live()) return true; t += dt; v = Math.min(sp, v + dt * 150); const g = typeof aim === 'function' ? aim() : aim; const L = m.distanceTo(g); d.copy(g).sub(m).normalize(); if (t < 1.4) d.lerp(UP, 0.55 * (1 - t / 1.4)).normalize(); m.addScaledVector(d, Math.min(v * dt, L)); FX.heavyTrail(q, m, 0.6); q.copy(m); particle({ add: true, x: m.x, y: m.y, z: m.z, life: 0.07, size: 2.4, color: [1, 0.75, 0.4] }); if (m.distanceTo(l) > 3) { skyTrail(l, m, { step: 1.2, life: rand(32, 55), s0: 3, s1: 9, c: TRAIL_C, a: 0.34 }); l.copy(m); } if (L < v * dt + 4 || t > 14) { end(m.clone()); return true; } }); };
  at(27).then(() => sam([-620, 4, -70], v3(-1010, 128, 330), 105, (p) => { explode(p, { noPlayer: true, size: 3, dmg: 0, vdmg: 0, radius: 1 }); skyDebris(p, v3(20, 0, 0), 6); for (let i = 0; i < 5; i++) skyPuff(p.clone().add(v3(rand(-4, 4), rand(-3, 3), rand(-4, 4))), { life: 40, s0: 5, s1: 18, c: FLAK_C, a: 0.6 }); }));
  /* flak from the town once it can reach us: streams of tracer, black bursts at our height */
  const flak = S.every(0.42, () => { if (T < 33) return; if (T > 72) return true; const o = me.root.position, q = v3(o.x + rand(-60, 150), o.y + rand(-14, 30), o.z - rand(26, 170)); if ([...ESC, ...OSP].some((h) => !h.gone && h.root.position.distanceTo(q) < 17)) return; flashLight(q, 0xffb070, 26, 110, 0.08); particle({ add: true, x: q.x, y: q.y, z: q.z, life: 0.14, size: 5, color: [1, 0.7, 0.35] }); for (let i = 0; i < 3; i++) skyPuff(q.clone().add(v3(rand(-2, 2), rand(-1.5, 1.5), rand(-2, 2))), { life: rand(12, 22), s0: 2.2, s1: 8, c: FLAK_C, a: 0.62 }); SFX.explosion(q, 0.6); if (q.distanceTo(o) < 44) G.shake += 0.28; });
  const aa = [[-170, -52], [-62, -50], [34, -52], [112, -54], [70, -58]].map(([x, z]) => ({ x, z, n: rand(0, 2) })), aaF = S.every(0.07, () => { if (T < 31) return; if (T > 73) return true; for (const g of aa) { g.n -= 0.07; if (g.n < -1.4) g.n = rand(0.4, 1.8); if (g.n > 0) continue; const o = me.root.position, a = v3(g.x, 4, g.z), b = v3(o.x + rand(-40, 60), o.y + rand(-16, 26), o.z - rand(12, 80)).sub(a).multiplyScalar(1.5).add(a); tracer(a, b, [1, 0.5, 0.25], 420); if (T > 45 && Math.random() < 0.04) SFX.shot('mg', a); } });
  at(33).then(() => { const o = me.root.position; airPass('cobra', [o.x - 210, 22, o.z - 40], [-70, 26, -700], { speed: 58, rockets: [[-190, -46], [-160, -60]], weave: 2 }); S.later(1.3, () => airPass('cobra', [o.x - 260, 17, o.z - 66], [-20, 30, -700], { speed: 60, rockets: [[-130, -50], [-96, -56]], weave: 2 })); });
  at(46).then(() => { const o = me.root.position; airPass('cobra', [o.x - 200, 19, o.z - 34], [150, 30, -700], { speed: 62, rockets: [[-28, -50], [22, -52], [48, -58]], weave: 2 }); });
  /* three F-35Bs from behind, over our rotor, onto the town */
  at(41.3).then(() => { const c = myAir(45.6, v3()), a = v3(-150, 0, -240), d = a.clone().sub(c).setY(0).normalize(), n = v3(-d.z, 0, d.x); [[0, 0, 62], [34, 0.5, 70], [-40, 0.95, 78]].forEach(([w, lag, y], i) => S.later(lag, () => { const p = c.clone().addScaledVector(n, w), s = p.clone().addScaledVector(d, -1020), e = p.clone().addScaledVector(d, 1700), bm = [470, 530, 600].map((k) => { const q = p.clone().addScaledVector(d, k + i * 26); return [q.x + rand(-8, 8), q.z]; }); jetPass([s.x, y, s.z], [e.x, y + 45, e.z], { speed: 240, bombs: bm, noPlayer: true, noAlly: true, dmg: 0, vdmg: 0, weave: 1 }); for (const [x, z] of bm) S.later((1020 + 530) / 240 + 1.5 + rand(-0.2, 0.3), () => { const q = v3(x, G.groundAt(x, z) + 3, z); FX.explosion(q, 6); flashLight(q.clone().add(v3(0, 12, 0)), 0xffa050, 420, 420, 0.5); ghColumn(q, 40, 1.6); }); })); S.later(4.3, () => { G.shake += 0.7; }); });
  /* the riflemen on the sea front, there to be shot at from the door */
  at(38).then(() => { for (let i = 0; i < 9; i++) { const x = rand(-70, 80); if (Math.abs(x) < 8) continue; enemy(x, -45 - rand(0, 1.5), { tag: 'sea', hold: true, view: 220, crouch: Math.random() < 0.3 }); } });
  at(48).then(() => { G.world.remove(lhd); G.world.remove(near); });

  /* ---- what is said ---- */
  await at(1.4); await S.say('로페즈 중위', '블루 투, 해안까지 1분! 바퀴 닿으면 방파제까지 안 멈춘다!', { dur: 3 });
  await at(6); await S.say('레예스 상병', '인천 쪽은 벌써 붙었답니다. 무전이 난리입니다.', { dur: 2.8 });
  await at(15); await S.say('밀러 일병', '하사님, 여기 원래 북한 땅이었습니까?', { dur: 2.4 }); await S.say('에단 콜', '반만. 휴전선이 저 산 바로 너머였어.', { dur: 2.0 }); void S.banter([['밀러 일병', '그럼 상륙도 반만 합니까?'], ['레예스 상병', '넌 그래. 월급도 반만 받고.', { gap: 0.6 }]]);
  await at(21.4); S.radio('조종사', '아래 상륙정 대열 통과한다. 고도 유지.', { dur: 2.6 });
  await at(25.8); S.radio('상륙장갑차 C-13', 'C-13 피격! 침수된다! 전원 이탈!', { dur: 2.4 });
  await at(29); G.bossMusic = true; G.musicMin = 0.7; S.music('m9b-landing.mp3'); musicGain(0.75, 2); duckSfx(0.65, 2.5); S.later(18, () => duckSfx(1, 6)); S.radio('마이어스 대령', '쌍룡 동쪽 날개, 상륙 개시. 7번 국도를 끊는다.', { dur: 3.2 });
  await at(34.4); S.radio('바이퍼 2-1', '바이퍼 2-1, 해안도로 로켓 사격. 수송 편대, 고도 유지해라.', { dur: 2.8 });
  await at(40.6); S.radio('라이트닝 1-1', '라이트닝 셋, 머리 위로 지나간다. 마을 뒤쪽 폭격.', { dur: 2.8 });
  await at(48); P.noFire = false; S.hint('좌클릭 · 문밖으로 사격', 4); S.say('로페즈 중위', '문쪽, 사격 개시! 해안도로 놈들 눌러!', { dur: 2.2 }); men[0].fire = true;
  const mate = S.every(0.13, () => { if (T > 63.4) { men[0].fire = false; return true; } const q = men[0]; q.bs = (q.bs ?? 5) - 1; if (q.bs < -7) q.bs = randi(4, 9); if (q.bs < 0) { q.rec = 0; return; } q.rec = 1; me.root.updateMatrixWorld(true); const f = me.root.localToWorld(v3(-1.55, 0.28, 0.52)); tracer(f, v3(rand(-60, 70), rand(2, 6), rand(-52, -44)), [1, 0.85, 0.45], 700); SFX.shot('rifle', f); FX.muzzle(f, v3(-Math.cos(H.yaw), 0, Math.sin(H.yaw)), 0.7); });
  await at(50.6); S.radio('레드 2-6', '레드 2-6, 오른쪽 엔진 화재! 고도가 안 잡힌다!', { dur: 2.6 });
  await at(57.8); S.sayBg('레예스 상병', '오스프리 떨어집니다!', { dur: 1.8 });
  await at(61.2); sam([62, 8, -84], () => me.root.localToWorld(v3(0, 1.6, 9.4)), 190, () => {}); S.radio('조종사', '미사일! 왼쪽 아래! 플레어, 플레어!', { dur: 1.8 });
  for (let i = 0; i < 16; i++) S.later(0.5 + i * 0.09, () => { const q = me.root.localToWorld(v3(rand(-1, 1), -0.8, 4)); particle({ add: true, x: q.x, y: q.y, z: q.z, vx: H.v.x + rand(-9, 9), vy: rand(-7, 0), vz: H.v.z + rand(-9, 9), life: rand(1.4, 2.4), size: 1.4, size1: 0.5, color: [1, 0.86, 0.5], grav: 4 }); });
  await at(GH.hit);
  /* hit in the tail */
  { me.root.updateMatrixWorld(true); const q = me.root.localToWorld(v3(0.2, 1.6, 9.4)); P.noFire = true; explode(q, { noPlayer: true, noAlly: true, size: 3, dmg: 0, vdmg: 0, radius: 1 }); SFX.explosion(q, 2.2); flashLight(q, 0xffa050, 160, 120, 0.4); G.shake += 1.5; G.ringT = 2.5; S.blur(3, 0); S.later(0.12, () => S.blur(0, 1.2)); skyDebris(q, H.v, 5, { size: 0.45 }); ghTorn(BR, H, live, () => down); me.root.userData.noGuard = true; tail = [addEmitter(q, 'smoke', 1.6, 18, 12), addEmitter(q, 'fire', 0.9, 26, 12)]; for (let i = 0; i < 26; i++) { const s = me.root.localToWorld(v3(rand(-0.6, 0.6), rand(0.2, 0.8), rand(1, 2.3))); particle({ add: true, x: s.x, y: s.y, z: s.z, vx: H.v.x + rand(-3, 3), vy: rand(-2, 3), vz: H.v.z + rand(-3, 3), life: rand(0.3, 0.8), size: 0.06, color: [1, 0.8, 0.4], grav: 7 }); } }
  const lamp = holdLight(); if (lamp) { lamp.color.set(0xff2010); lamp.distance = 5; lamp.decay = 1.4; } let lt = 0; const lampU = (dt) => { if (!live() || (down && T > GH.down + 6)) { if (lamp) releaseLight(lamp); return true; } lt += dt; if (lamp) { me.root.localToWorld(lamp.position.set(0, 0.7, 0.4)); lamp.intensity = (lt * 2.2) % 1 < 0.5 ? 3 : 0.2; } if (!down) { ghEnv(GH_AIR, G.mission.env, smooth(clamp((T - GH.hit) / (GH.down - GH.hit), 0, 1))); glit(clamp((T - GH.hit) / 9, 0, 1)); if (Math.random() < 0.35) { const s = me.root.localToWorld(v3(rand(-0.8, 0.8), 0.6, rand(1, 2.4))); particle({ x: s.x, y: s.y, z: s.z, vx: H.v.x * 0.96, vy: 0.2, vz: H.v.z * 0.96, life: 0.7, size: 0.4, size1: 1.3, alpha: 0.16, color: [0.35, 0.33, 0.31] }); } } }; G.updaters.push(lampU);
  /* the spin drains the blood from the head: the edges close in, focus comes and goes, colour fades */
  G.updaters.push(() => { if (!live() || down) return true; const u = T - GH.hit, k = smooth(clamp((u - 1.2) / 6.5, 0, 1)); if (k > 0) eyesSet(1 - k * 0.3 - 0.05 * k * Math.sin(u * 2.1), k * (1.3 + 1.2 * Math.sin(u * 1.7)), 1 - 0.45 * k, 1 - 0.1 * k); });
  const beep = S.every(0.42, () => { if (down) return true; tone({ dur: 0.2, f: 980, f2: 760, type: 'square', gain: 0.05, wet: 0.05 }); }), shk = S.every(0.1, () => { if (down) return true; G.shake = Math.max(G.shake, 0.22); });
  S.tween(8, (k) => { eng.set(0.55 - k * 0.12); H.spin = 1 - k * 0.3; }, (k) => k);
  S.later(0.9, () => S.radio('조종사', '테일 로터 나갔다! 꽉 잡아! 꽉 잡아!', { dur: 2.4 })); S.later(6.2, () => S.sayBg('로페즈 중위', '충격 대비!', { dur: 1.6 }));
  await at(GH.down);
  /* down: hard on the wheels, the gear folds, she slews a little in the sand and stops */
  down = true; me.disc.visible = false; { const o = me.root, p0 = o.position.clone(), r0 = o.rotation.clone(); ghSetDown(o); const p1 = o.position.clone(), r1 = o.rotation.clone(); BR.down(); boomR = BR.rest(); o.position.copy(p0); o.rotation.copy(r0); BR.swing(0, 1); ghBladesOff(BR, live);
    BR.twheel.position.copy(o.localToWorld(v3(0, -1.0, 7.6))); o.getWorldQuaternion(BR.twheel.quaternion); { const e = GH_LIE.find((q) => q[0] === 'tw'); ghFling(BR.twheel, ghLieAt(e), { head: e[3], tilt: e[4], dur: 1.3, turns: 2, top: 1.1, lift: 0.14 }); } litter.visible = true;
    /* she keeps going: ploughs up the beach on her belly, slews round, rocks and lies still */
    let dst = 0; S.tween(1.25, (k) => { const e = 1 - (1 - k) * (1 - k), b = Math.sin(k * 15) * Math.exp(-k * 3.4); o.position.lerpVectors(p0, p1, e); o.position.y = G.groundAt(o.position.x, o.position.z) + lerp(1.0, 0.93, Math.min(1, k * 5)) + Math.max(0, b) * 0.16; H.yaw = r0.y + angDiff(r0.y, r1.y) * e; o.rotation.set(lerp(r0.x, r1.x, Math.min(1, k * 2)) + b * 0.05, H.yaw, lerp(r0.z, r1.z, Math.min(1, k * 1.6)) + b * 0.08); BR.pose(Math.min(1, k * 2.6) ** 1.5 * (1 + 0.06 * b), boomR); furrow.show(e);
      if (k < 0.85 && k - dst > 0.03) { dst = k; G.shake = Math.max(G.shake, 0.9 * (1 - k)); const v = 9 * (1 - k); for (let i = 0; i < 5; i++) { const q = o.localToWorld(v3(rand(-1.4, 1.4), -0.9, rand(-3.5, 4.5))); particle({ x: q.x, y: q.y + 0.2, z: q.z, vx: -v * 0.7 + rand(-3, 3), vy: rand(1.5, 5), vz: rand(-4, 3), life: rand(0.8, 1.9), size: 0.8, size1: 3.4, alpha: 0.5, color: [0.7, 0.63, 0.5], drag: 1.2, grav: 3 }); } } }, (k) => k); }
  G.shake += 2.2; SFX.metal(me.root.position); SFX.explosion(me.root.position, 1.6); SFX.impact && SFX.metal(me.root.position.clone().add(v3(1, 0, 1))); G.ringT = 0; SFX.ring(11);
  /* the slam, the slide seen in a smear, then his head meets the door post: out. Black, his own heart, someone shouting from far off; the lids part twice before they stay open */
  P.hideVM = true; P.yawLim = [H.yaw + Math.PI / 2, 0.5]; S.daze([[0, 0.75, 7, 0.6, 1.5, 0, 0], [0.18, 0.72, 6, 0.6, 1.0, 0.05, 0.02], [0.98, 0.66, 8, 0.45, 0.9, -0.12, 0.05], [1.1, 0, 14, 0.2, 0.5, -0.42, 0.3], [3.5, 0, 16, 0.2, 0.7, -0.42, 0.3], [4.3, 0.36, 15, 0.25, 0.8, -0.4, 0.27], [4.75, 0.3, 13, 0.25, 0.75, -0.38, 0.26], [4.95, 0, 13, 0.25, 0.7, -0.38, 0.26], [5.5, 0, 12, 0.3, 0.8, -0.36, 0.22], [6.0, 0.62, 9, 0.4, 0.95, -0.27, 0.14], [6.7, 0.6, 7, 0.5, 0.95, -0.2, 0.08], [6.85, 0.05, 7, 0.5, 0.95, -0.19, 0.08], [7.1, 0.8, 5, 0.6, 1.0, -0.12, 0.03], [8.4, 0.93, 2.2, 0.8, 1, -0.02, 0], [10.6, 1, 0, 1, 1, 0, 0]]);
  S.later(1.02, () => { noiseBurst({ dur: 0.35, f: 420, f2: 90, gain: 1.4, wet: 0.1, brown: true }); tone({ dur: 0.3, f: 85, f2: 32, gain: 1.2, wet: 0 }); G.shake += 0.8; duckSfx(0.05, 0.2); musicGain(0.05, 0.3); });
  for (const [t, g] of [[1.9, 1], [2.9, 1], [3.85, 1], [4.75, 1], [5.6, 1], [6.4, 1]]) S.later(t, () => { tone({ dur: 0.16, f: 58, f2: 38, gain: 1.1 * g, wet: 0 }); tone({ t: 0.24, dur: 0.16, f: 50, f2: 34, gain: 0.8 * g, wet: 0 }); });
  S.later(2.0, gbPrep); /* everything the next minutes stand on, set out while the eyes are shut */
  S.later(4.2, () => { duckSfx(0.2, 2.5); }); S.later(6.2, () => { duckSfx(1, 5); musicGain(0.75, 2.5); });
  for (let i = 0; i < 46; i++) { const a = rand(0, TAU), v = rand(4, 13); particle({ x: GH.tx + Math.cos(a) * 3, y: 0.6, z: GH.tz + Math.sin(a) * 3, vx: Math.cos(a) * v, vy: rand(1, 6), vz: Math.sin(a) * v, life: rand(1.6, 3.6), size: 1.6, size1: 7, alpha: 0.5, color: [0.74, 0.68, 0.55], drag: 1.3 }); }
  for (const e of tail) e.life = 0.01; tail = null; applyEnv(G.mission.env); glit(1); wind.stop(); G.rideMiss = false;
  S.tween(2.4, (k) => { H.spin = 0.42 * (1 - k) * (1 - k); eng.set(0.42 * (1 - k)); }, (k) => k).then(() => { eng.stop(); H.spin = 0; });
  await S.wait(1.5); ghWreckSmoke(BR); G.gsAshore = true;
  /* what is behind us now is not drawn any more */
  if (G.ghFar) { G.world.remove(G.ghFar.g); for (const c of G.ghFar.sm.slice(0, 6)) { const i = G.gsSmokes.indexOf(c); if (i >= 0) G.gsSmokes.splice(i, 1); } }
  S.later(1.3, () => S.sayBg('레예스 상병', '…하사님! …하사님!', { dur: 1.7 })); S.later(3.6, () => S.sayBg('레예스 상병', '콜 하사님! 정신 차리십시오! 불붙었습니다!', { dur: 2.3 })); S.later(6.0, () => S.sayBg('로페즈 중위', '다 살았나? 나가! 나가! 방파제까지 뛰어!', { dur: 2.2 }));
  /* out of the left door, one after another: Reyes off the sill, Lopez over the seat, us, then the other two */
  gsSq(S, GH.x - 1, GH.z - 5); for (const q of men) { const a = S.sq[q.key]; a.m.root.visible = false; a.hold = true; a.noShoot = true; }
  const hide = S.every(0.05, () => { let n = 0; for (const q of men) { const a = S.sq[q.key]; if (a && !a._out) { a.m.root.visible = false; n++; } } return !n; });
  men.forEach((q, i) => { q.m.userData_yaw = q.yaw; S.later([0.5, 4.5, 7.6, 8.2][i], () => { q.out = true; ghExit(H, q.m, [q.x, q.y + (q.kind === 'seat' ? 0 : 0), q.z], -1, i ? 3 + i * 0.7 : 0.9, 0, (p, y) => { const on = (p, y) => { const a = S.sq[q.key]; if (!a) return; a._out = true; a.pos.copy(p); a.lastPos.copy(p); a.m.root.position.copy(p); a.yaw = y; a.m.root.rotation.y = y; a.hold = false; a.noShoot = false; a.m.root.visible = true; }; if (i) on(p, y); else ghCall(q.m, p, y, 5.2, on); }); }); });
  await S.wait(5.6); P.hideVM = false; P.switchT = 0.5;
  const R = P.ride, off = (x, y, z, d, e) => { const f = R.off.slice(); return S.tween(d, (k) => { R.off[0] = lerp(f[0], x, k); R.off[1] = lerp(f[1], y, k); R.off[2] = lerp(f[2], z, k); }, e || ((k) => k * k * (3 - 2 * k))); };
  await off(-0.78, -1.34, 0.12, 0.6); await off(-1.12, -1.2, 0.16, 0.35);
  { me.root.updateMatrixWorld(true); const g = me.root.localToWorld(v3(-2, 0, 0.16)), l = me.root.worldToLocal(v3(g.x, G.groundAt(g.x, g.z), g.z)); await off(l.x, l.y, l.z, 0.36, (k) => k * k); }
  SFX.step(false); P.landV = -1.4; G.shake += 0.15; P.ride = null; G.camTilt = null; P.yawLim = null; P.locked = false; P.noFire = false; P.pos.y = G.groundAt(P.pos.x, P.pos.z); P.vel.set(0, 0, 0); G.swayMul = 1.6;
  G.viewAir = null; G.bossMusic = null; G.musicMin = 0.5; S.later(20, () => { G.musicMin = 0; });
  S.until(() => men.every((q) => S.sq[q.key] && S.sq[q.key]._out) && Math.hypot(P.pos.x - GH.x, P.pos.z - GH.z) > 2.6).then(() => ghWreckCols(BR));
}
/* one of the others is down: five men out of both doors, then she lifts away for the next load */
function ghUnload(S, h) {
  const n = makeBlackHawkMesh('usmc', 'crew'); n.root.userData.role = 'wing'; n.root.userData.noGuard = true; n.root.rotation.order = 'YXZ'; n.root.position.copy(h.root.position); n.root.rotation.copy(h.root.rotation); n.rotor.rotation.y = h.m.rotor.rotation.y; G.world.add(n.root); G.world.remove(h.root); h.root = n.root; h.m = n;
  [[-0.62, -0.52, -1], [0.62, -0.52, 1], [-0.66, 1.6, -1], [0.68, 1.6, 1], [0.05, 1.6, h.sx < GH.x ? -1 : 1]].slice(0, Math.abs(h.sx - GH.x) > 90 ? 3 : 5) /* far ones: fewer men, they are half of what the beach costs to draw */.forEach(([x, z, side], i) => { const m = makeSoldierMesh('usmc'); m.root.position.set(x, -0.86, z); m.root.rotation.y = 0; m.root.visible = true; h.root.add(m.root); poseSoldier(m, { crouch: 1, aim: 0.1, moving: false }, 1);
    ghExit(h, m, [x, -0.86, z], side, rand(3.2, 5), 0.25 + i * rand(0.38, 0.6), (p, y) => { const a = ally(p.x, p.z, { style: 'usmc', hp: 110, yaw: y }); beachRun(a, -22); }); });
  S.later(3.6, () => { if (G.ghAir && G.ghAir.T() < h.up - 0.5) h.cols = [[-3, 1.1], [-0.9, 1.15], [1.2, 1.15], [3.3, 0.8], [6, 0.5], [9, 0.5]].map(([z, r]) => addCollider(h.sx - r, -1, h.sz + z - r - 0.1, h.sx + r, r > 1 ? 2.8 : 2.2, h.sz + z + r + 0.1)); });
}
{ const B = MISSIONS.find((m) => m.id === 'm9b');
  defMission(Object.assign({}, B, {
    warm(W) { B.warm(W); W.mat(gbBurnMat(), MT.burnt(), gbGutMat()); { const q = new THREE.InstancedMesh(boxGeo(0.1, 0.1, 0.1), gsWallPlain('brick'), 1); q.setMatrixAt(0, new THREE.Matrix4()); q.setColorAt(0, new THREE.Color(1, 1, 1)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; W.obj(q); } /* a wall in pieces, each its own colour */ GB_SHOPS.forEach((q, k) => W.mat(gbShopMat(k))); W.tex(gbGutTex()); },
    id: 'm9h', foe: 'ru', foeText: '러시아 태평양함대 해군보병', desc: '블랙호크를 타고 불타는 고성 해안으로 들어갑니다.', cardAt: null,
    landed: ghWreck, /* a restart on the beach finds the helicopter where the boat stands in m9b */
    build(S) { G.gbTall = GS_WALLS.find((w) => !w.startsWith('brick')) || GS_WALLS[0]; G.gbWide = 8; try { B.build(S); } finally { G.gbTall = null; G.gbWide = 0; } G.ghAir = null; G.ghFar = null;
      /* the landing spots and ours swept of tetrapods, hedgehogs and wire */
      for (const it of G.crush || []) if ([[GH.x, GH.z], ...GH.slots, [-4, 8], [-5, -4], [2, -14], [12, -20], [13, -6], [-13, -40]].some(([x, z]) => Math.abs(it.x - x) < (it.kind === 'wire' ? 19 : 12) && it.z > z - 14 && it.z < z + 14)) { it.alive = false; it.g.visible = false; if (it.col) removeCollider(it.col); }
      if (G.phaseI === 0) ghCoast(); },
    phases: [{ setup(S) { S.player(0, 300, 0); }, async run(S) { await ghFlight(S); } }, { setup(S) { S.player(6.8, 5.6, 0); }, async run(S) { await gbBeach(S); } }, ...B.phases.slice(2)],
  }));
  /* the helicopter landing is the campaign's 고성 (2026-12-24, the user); the landing-craft version it is built on goes to the drafts */
  const i = MISSIONS.indexOf(B), H = MISSIONS.pop(); MISSIONS[i] = H; MISSIONS.push(B); if (progress.m9b && !progress.m9h) progress.m9h = true; /* whoever had finished 고성 goes on from there */
  Object.assign(B, { act: '시안 · 고성 상륙정 상륙 (테스트)', num: '시안', title: '쌍룡-고성 · 상륙정 상륙', desc: '상륙장갑차를 타고 해안으로 들어가는 이전 고성이에요.' }); }
