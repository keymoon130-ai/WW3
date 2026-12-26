/* ---------------- our own Black Hawk, ridden at its real size (남쪽으로: out of 서울역) ----------------
   The hull itself is the cabin we sit in: its skin is seen from the back too, with the door frames, roof ribs and straps drawn in.
   Root scale 1: wheels at y -1.65, cabin floor -0.835, the left door opening z -0.72..0.98 */
const BH_IN = new Map();
function bhInside(m) {
  m.root.traverse((o) => { if (!o.isMesh || o.material.transparent) return; if (!BH_IN.has(o.material)) { const q = o.material.clone(); q.side = THREE.DoubleSide; if (q.color && q.color.getHex() === 0x3c4434) q.color.set(0x55584c); BH_IN.set(o.material, q); } o.material = BH_IN.get(o.material); });
  const cab = new THREE.Group(), fr = mat('ghfr', { color: 0x3c4144, rough: 0.7, metal: 0.3 }), pd = mat('ghpad', { color: 0x2a2d2c, rough: 1 }), st = mat('ghstrap', { color: 0x7a6a3a, rough: 0.9 }); m.root.add(cab);
  const B = (w, h, d, q, x, y, z, rx = 0, rz = 0) => { const e = new THREE.Mesh(boxGeo(w, h, d), q); e.position.set(x, y, z); e.rotation.set(rx, 0, rz); cab.add(e); };
  for (const s of [-1, 1]) { B(0.09, 1.72, 0.09, fr, s * 1.09, 0.02, -0.76); B(0.09, 1.72, 0.09, fr, s * 1.09, 0.02, 1.02); B(0.1, 0.09, 1.86, fr, s * 1.08, 0.87, 0.13); B(0.16, 0.035, 1.8, pd, s * 1.08, -0.825, 0.13); for (const z of [1.4, 1.9, 2.4]) B(0.05, 1.7, 0.06, fr, s * 1.1, 0.02, z); }
  for (const x of [-0.6, 0, 0.6]) B(0.07, 0.05, 3.6, fr, x, 0.89, 0.6); for (const z of [0.3, 0.75]) B(0.025, 0.3, 0.025, st, 0.35, 0.72, z, 0.1, 0.05);
  mergeLocal(cab); bhSeats(m.root); return cab;
}
/* the K4 really bolted to her (2026-12-23 user: not a weapon in our hands). A swing arm hinged on the front post of the left door carries
   the pintle: folded forward along the hull it leaves the door clear to climb through; swung in, the gun stands in the middle of the
   opening. The gun never leaves its pivot: whoever holds it moves round it (P.ride.swing), as a real gunner does.
   K.swing(1 | 0, seconds) folds it in / out; K.k where it is (1 = in the door); K.grip(root) lets the private take hold of it */
const BHK = { post: [-1.13, -0.5, -0.68], arm: 0.81, fold: -2.3, y: -0.1, r: 0.76, up: 0.31, side: 1.15 };
function bhDoorK4(root) {
  const od = mat('bhkArm', { color: 0x33372c, rough: 0.55, metal: 0.45 }), dk = mat('hindDk', { color: 0x17191a, rough: 0.8, metal: 0.2 });
  const [px, py, pz] = BHK.post, post = new THREE.Group(), arm = new THREE.Group(), yaw = new THREE.Group(); root.add(post, yaw); post.position.set(px, py, pz); post.add(arm);
  { const { add, box, cyl } = airKit(post); for (const y of [-0.16, 0.16]) box(0.12, 0.05, 0.1, od, 0.02, y, -0.02); cyl(0.028, 0.028, 0.42, dk, 0, 0, 0, 0, 0, 0, 12); void add; }
  { const { add, cyl } = airKit(arm); airRod(add, 0.032, od, v3(0, 0.1, 0), v3(0, 0.1, BHK.arm)); airRod(add, 0.022, od, v3(0, -0.12, 0), v3(0, 0.08, BHK.arm * 0.72)); cyl(0.045, 0.045, 0.12, dk, 0, 0.1, BHK.arm, 0, 0, 0, 14); cyl(0.024, 0.024, 0.16, dk, 0, 0.19, BHK.arm, 0, 0, 0, 12); }
  const GUN = m10DoorAGL(yaw), hands = new THREE.Group(), g = GUN.g; g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
  for (const c of GUN.rec.children.slice()) if (c.isMesh && [0x2a2a26, 0x55593f].includes(c.material.color.getHex()) && c.material.roughness >= 0.9) hands.add(c); /* our gloves and sleeves: only while we hold it */
  GUN.rec.add(hands); hands.visible = false; for (const q of [post, arm, hands, GUN.rec, g]) mergeLocal(q); for (const q of [post, arm, g]) q.traverse((o) => { if (o.isMesh) { o.frustumCulled = true; o.castShadow = o.receiveShadow = o !== GUN.flash; } });
  const K = { g, yaw, arm, hands, GUN, k: 0, held: false, aim: [0, 0], piv: v3() }; let kick = 0;
  K.place = () => { const th = BHK.fold * (1 - K.k); arm.rotation.y = th; K.piv.set(px + Math.sin(th) * BHK.arm, BHK.y, pz + Math.cos(th) * BHK.arm); yaw.position.copy(K.piv); yaw.rotation.y = lerp(0, Math.PI / 2 + K.aim[0], K.k); g.rotation.x = K.aim[1] * K.k; }; K.place();
  K.swing = (to, dur = 0.9) => { const a = K.k, tok = G.token; let t = 0; SFX.metal(root.getWorldPosition(v3())); if (!to) K.held = false; const a0 = K.aim.slice(); return new Promise((res) => G.updaters.push((dt) => { if (G.token !== tok || !root.parent) { res(); return true; } t += dt; const u = Math.min(1, t / dur); K.k = lerp(a, to, smooth(u)); if (!to) K.aim = a0.map((q) => q * (1 - smooth(u))); K.place(); if (u >= 1) { SFX.metal(root.getWorldPosition(v3())); res(); return true; } })); };
  /* taking hold: from there on the seat goes round the pivot opposite the barrel, and the gun points where we look */
  const f = new THREE.Vector3(), q = new THREE.Quaternion();
  K.grip = () => { const tok = G.token, R = P.ride, s0 = R.off.slice(); let e = 0, t0 = G.time; K.held = true; const mine = () => G.token === tok && K.held && P.ride === R;
    const look = () => { f.set(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)); if (G.camTilt) f.applyQuaternion(G.camTilt); f.applyQuaternion(root.getWorldQuaternion(q).invert()); return [clamp(angDiff(Math.PI / 2, Math.atan2(-f.x, -f.z)), -BHK.side, BHK.side), clamp(Math.asin(clamp(f.y, -1, 1)), -1, 0.45)]; };
    R.swing = () => { if (!mine()) { R.swing = null; return; } e = smooth(clamp((G.time - t0) / 0.6, 0, 1)); const a = look(), y = Math.PI / 2 + a[0]; K.aim = a.map((v, i) => lerp(K.aim[i], v, e)); const p = K.aim[1], h = BHK.r * Math.cos(p) + BHK.up * Math.sin(p); /* the head stays behind and over the gun as it tips */ R.off = [lerp(s0[0], K.piv.x + Math.sin(y) * h, e), lerp(s0[1], K.piv.y - BHK.r * Math.sin(p) + BHK.up * Math.cos(p) - 1.62, e), lerp(s0[2], K.piv.z + Math.cos(y) * h, e)]; K.place(); };
    G.updaters.push((dt) => { if (!mine() || !root.parent || G.mode === 'menu') { hands.visible = false; GUN.flash.visible = false; GUN.rec.position.z = 0; if (G.extMuzzle === mz) G.extMuzzle = null; return true; }
      hands.visible = curId() === 'doorgl' && P.alive && !window.__camOut; G.extMuzzle = mz; kick = G.aglKick || 0; GUN.rec.position.z = 0.055 * kick * kick; GUN.rec.rotation.x = 0.04 * kick; G.aglKick = Math.max(0, kick - dt * 9); GUN.flash.visible = kick > 0.72; if (GUN.flash.visible) { GUN.flash.rotation.z = rand(0, TAU); GUN.flash.scale.setScalar(rand(0.8, 1.3)); }
      const s = G.time - (G.pShotT ?? -9); if (s > 0.3 && s < 2 && rnd() < 0.12) { const m = mz(), v = R.vel || v3(); particle({ x: m.x, y: m.y, z: m.z, vx: v.x, vy: 0.4, vz: v.z, life: 1.2, size: 0.15, size1: 0.7, alpha: 0.25, color: [0.7, 0.7, 0.7], drag: 1 }); } }); };
  const mz = () => GUN.muz.getWorldPosition(v3());
  return K;
}
/* a man of ours up through the left door to his seat (dir 1) or off it and out (dir -1): a step up onto the sill, stooped across the
   cabin, turning, down onto the bench. Resolves when he is sat, or stood on the ground beside the door */
function bhClimb(H, m, seat, ry, sit, dir = 1, right = false) {
  const sd = right ? 1 : -1, face = sd * Math.PI / 2, G0 = [sd * 1.95, -1.65, 0.13], SILL = [sd * 1.0, -0.835, 0.13], S1 = [seat[0], -0.835, seat[2]], tok = G.token, T1 = rand(0.55, 0.7), T2 = T1 + Math.max(0.4, Math.hypot(S1[0] - SILL[0], S1[2] - SILL[2]) / 1.7), T3 = T2 + 0.45; let t = 0, walk = rand(0, 6); m.root.visible = true; m.climb = true;
  const fly = Math.atan2(-(S1[0] - SILL[0]), -(S1[2] - SILL[2])), p = m.root.position;
  return new Promise((res) => G.updaters.push((dt) => { if (G.token !== tok || G.mode !== 'play' || !H.root.parent) { res(); return true; } t += dt; const s = dir > 0 ? t : T3 - t, L = (a, b, k) => p.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); walk += dt * 7; let k3 = 0, y;
    if (s < T1) { const k = clamp(s / T1, 0, 1); L(G0, SILL, smooth(k)); p.y = lerp(G0[1], SILL[1], smooth(clamp(k * 1.35, 0, 1))); y = face; }
    else if (s < T2) { const k = smooth((s - T1) / (T2 - T1)); L(SILL, S1, k); y = face + angDiff(face, fly) * smooth(clamp(k * 3, 0, 1)); }
    else { k3 = smooth(clamp((s - T2) / (T3 - T2), 0, 1)); L(S1, seat, k3); y = fly + angDiff(fly, ry) * k3; }
    if (dir < 0 && s < T2) y += Math.PI; else if (dir < 0) y = fly + Math.PI + angDiff(fly + Math.PI, ry) * k3; m.root.rotation.y = y;
    poseSoldier(m, { moving: s < T2, speed: 2, walk, crouch: s < T1 ? 0.35 + 0.55 * clamp(s / T1, 0, 1) : 0.95, aim: 0.05, skipIK: true }, dt); if (k3 > 0) sit(m, k3);
    if (t >= T3) { m.climb = false; res(); return true; } }));
}
