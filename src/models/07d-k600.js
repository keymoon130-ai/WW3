/* ---------------- K600, the engineers' tank, in real metres ----------------
   After the army's own photographs (front and flank): a tank hull with no turret; a low sloped cabin across the front left with smoke
   dischargers and a .50 on it; the arm on its tall green drum front right, folded back along the deck with the bucket hanging behind the
   tail; marker masts at the back corners; and across the bow the V-shaped mine plough, ribbed and toothed, on its two arms with three
   long bent skids in front. The hull, wheels and tracks are the K2's. m.plough: the plough (down 1, carried 0), m.arm: the arm */
const K6T = {};
function k600Parts() {
  if (K6T.top && !G.wsNoMerge) return K6T; const { C, gd, dg, dk, st, rub, gl } = k2Mats(), blade = mat('k6blade', { color: 0x4a4944, rough: 0.6, metal: 0.45 }), pale = mat('k6pale', { color: 0x8a8468, rough: 0.8 }), hose = mat('k6hose', { color: 0x151515, rough: 0.7 });
  const kit = (fn, hull) => { const g = new THREE.Group(), K = airKit(g), rod = (r, m, ...q) => { for (let i = 1; i < q.length; i++) airRod(K.add, r, m, v3(...q[i - 1]), v3(...q[i]), 8); }, blk = (m, bot, top, y0, y1) => K.add(shipBlock(bot, top, y0, y1), m), pipe = (r, m, ...q) => K.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((p) => v3(...p))), 14, r, 6), m); fn(K, rod, blk, pipe); return k2Bake(g, hull); };
  /* cabin, masts, lockers */
  K6T.top = kit((K, rod, blk) => {
    blk(C, [[-1.62, -2.35], [0.42, -2.35], [0.42, 0.75], [-1.62, 0.75]], [[-1.32, -1.55], [0.3, -1.55], [0.3, 0.6], [-1.32, 0.6]], 1.5, 2.42); K.box(1.7, 0.06, 2.1, C, -0.5, 2.44, -0.5);
    blk(C, [[-1.7, 0.75], [1.66, 0.75], [1.66, 1.9], [-1.7, 1.9]], [[-1.6, 0.8], [1.56, 0.8], [1.56, 1.86], [-1.6, 1.86]], 1.55, 1.98); /* the step behind it */
    K.box(0.46, 0.2, 0.1, dk, 0.02, 2.06, -1.93, 0.72); K.box(0.4, 0.13, 0.03, gl, 0.02, 2.08, -1.985, 0.72); for (const x of [-1.05, -0.72]) K.box(0.24, 0.13, 0.12, dk, x, 1.86, -2.08, 0.5); /* driver's blocks */
    for (const [cx, q] of [[-0.98, 1], [-0.42, 1]]) for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++) K.cyl(0.062, 0.062, 0.3, gd, cx + (i - 1) * 0.155, 2.2 + r * 0.15, -1.78 + r * 0.1, -1.0, 0, (i - 1) * -0.16 * q, 12); /* smoke dischargers */
    K.cyl(0.4, 0.42, 0.14, gd, -0.42, 2.52, -0.45, 0, 0, 0, 22); K.cyl(0.33, 0.33, 0.05, C, -0.42, 2.62, 0.08, 1.15, 0, 0, 20); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.box(0.16, 0.09, 0.06, dk, -0.42 + Math.sin(a) * 0.4, 2.58, -0.45 + Math.cos(a) * 0.4, 0, a); }
    rod(0.03, gd, [-0.42, 2.58, -0.7], [-0.42, 2.98, -0.78]); K.box(0.13, 0.16, 0.56, dk, -0.42, 3.04, -0.72); rod(0.02, dk, [-0.42, 3.07, -1.0], [-0.42, 3.1, -2.05]); K.cyl(0.032, 0.032, 0.16, dk, -0.42, 3.1, -2.02, Math.PI / 2, 0, 0, 10); K.box(0.2, 0.2, 0.3, gd, -0.62, 3.02, -0.7); K.box(0.3, 0.02, 0.34, gd, -0.62, 3.14, -0.72, 0, 0, -0.3); /* the .50, its box and lid */
    K.cyl(0.07, 0.08, 0.05, dk, -1.2, 2.5, 0.35, 0, 0, 0, 14); K.cyl(0.065, 0.065, 0.12, basicMat('k6amb', 0xd2741c), -1.2, 2.58, 0.35, 0, 0, 0, 14); /* the amber lamp */
    for (const s of [-1, 1]) { K.box(0.3, 0.16, 0.2, gd, s * 1.42, 1.66, -2.3); K.cyl(0.07, 0.07, 0.04, basicMat('k2lamp', 0xfff0c8), s * 1.36, 1.67, -2.41, Math.PI / 2, 0, 0, 14); K.box(0.36, 0.5, 0.05, dg, s * 1.62, 2.52, -1.3); K.box(0.3, 0.42, 0.02, dk, s * 1.62, 2.52, -1.33); rod(0.02, dk, [s * 1.62, 1.6, -1.28], [s * 1.62, 2.3, -1.28]); /* lamps, mirrors */
      K.box(0.3, 1.25, 0.34, gd, s * 1.52, 2.5, 3.1); for (let i = 0; i < 5; i++) K.box(0.33, 0.03, 0.37, dg, s * 1.52, 2.02 + i * 0.24, 3.1); rod(0.03, st, [s * 1.52, 1.64, 3.1], [s * 1.52, 1.9, 3.1]); } /* lane-marker launchers */
    K.box(0.95, 0.5, 1.0, gd, -1.05, 1.92, 2.45); K.box(0.99, 0.03, 1.04, dg, -1.05, 2.18, 2.45); K.box(0.5, 0.36, 0.8, C, 1.3, 1.84, 2.0); for (const z of [1.2, 1.7]) K.cyl(0.13, 0.13, 0.62, pale, -1.2, 2.1, z, 0, 0, Math.PI / 2, 16);
    rod(0.018, gd, [-1.6, 1.6, 0.9], [-1.6, 2.24, 0.95], [-1.6, 2.24, 1.8], [-1.6, 1.98, 1.84]); }, false);
  /* the arm: origin at its drum on the deck */
  K6T.arm = kit((K, rod, blk, pipe) => {
    K.cyl(0.66, 0.7, 0.16, dk, 0, 0.08, 0, 0, 0, 0, 30); K.cyl(0.56, 0.6, 0.78, gd, 0, 0.55, 0, 0, 0, 0, 30); K.cyl(0.58, 0.58, 0.05, dg, 0, 0.93, 0, 0, 0, 0, 30); for (const x of [-0.17, 0.17]) K.add(sideExtrude([[-0.3, 0.9], [0.34, 0.9], [0.5, 1.42], [0.2, 1.46]], 0.06, 0.01), gd, x, 0, 0);
    const boom = (P, w, m) => K.add(sideExtrude(P, w, 0.02), m); boom([[0.18, 1.2], [0.42, 1.42], [1.9, 1.34], [2.9, 0.98], [2.86, 0.74], [1.86, 1.02], [0.6, 1.1]], 0.3, C); boom([[2.62, 1.22], [3.05, 1.12], [4.5, 0.52], [4.4, 0.32], [2.8, 0.78]], 0.26, C);
    rod(0.075, gd, [0, 0.98, 0.5], [0, 1.02, 1.2]); rod(0.045, st, [0, 1.02, 1.2], [0, 1.06, 1.86]); rod(0.07, gd, [0, 1.56, 1.2], [0, 1.52, 2.0]); rod(0.042, st, [0, 1.52, 2.0], [0, 1.28, 2.74]); K.cyl(0.09, 0.09, 0.42, st, 0, 0.92, 2.84, 0, 0, Math.PI / 2, 14); K.cyl(0.07, 0.07, 0.42, st, 0, 0.42, 4.42, 0, 0, Math.PI / 2, 14);
    for (const x of [-0.42, 0.42]) K.add(sideExtrude([[4.16, 0.5], [4.72, 0.42], [4.86, -0.02], [4.5, -0.42], [4.06, -0.3]], 0.04, 0.005), blade, x, 0, 0); K.box(0.84, 0.05, 0.62, blade, 0, 0.44, 4.44, 0.13); K.box(0.84, 0.5, 0.05, blade, 0, 0.18, 4.8, 0.3); K.box(0.84, 0.05, 0.5, blade, 0, -0.38, 4.28, 0.25); for (let i = 0; i < 5; i++) K.box(0.08, 0.06, 0.2, st, -0.34 + i * 0.17, -0.34, 3.98, 0.25); /* bucket */
    for (const x of [-0.24, -0.12, 0.1, 0.22]) pipe(0.022, hose, [x, 0.95, -0.12], [x * 1.3, 1.5 + Math.abs(x) * 0.4, 0.12], [x * 1.1, 1.52, 0.75], [x * 0.9, 1.44, 1.6]); for (const x of [-0.15, 0.15]) pipe(0.02, hose, [x, 1.34, 1.9], [x * 1.4, 1.62, 2.5], [x, 1.18, 3.1]); }, false);
  /* the plough: origin on the hull's nose, blade on the ground at y -0.86; the point of the V ahead, both wings swept back and out */
  K6T.plough = kit((K, rod, blk) => {
    for (const s of [-1, 1]) { const g = new THREE.Group(), W = airKit(g); g.position.set(s * 0.06, -0.86, -1.72); g.rotation.y = -s * 0.5; const L = 2.3;
      const prof = [[0.0, 0.0], [-0.06, 0.3], [0.02, 0.62], [0.2, 0.9], [0.44, 1.06]]; for (let i = 1; i < prof.length; i++) { const [z0, y0] = prof[i - 1], [z1, y1] = prof[i], l = Math.hypot(z1 - z0, y1 - y0); W.box(L, l + 0.02, 0.05, blade, s * L / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, y1 - y0)); }
      for (let i = 0; i < 9; i++) { W.box(0.05, 0.2, 0.42, blade, s * (0.18 + i * 0.255), -0.03, -0.14, 0.18); W.box(0.035, 0.86, 0.1, gd, s * (0.2 + i * 0.26), 0.5, 0.17, 0.32); } W.box(L, 0.1, 0.1, gd, s * L / 2, 1.08, 0.46); for (const y of [1.2, 1.3]) W.cyl(0.014, 0.014, L, gd, s * L / 2, y, 0.48, 0, 0, Math.PI / 2, 6); for (let i = 0; i < 6; i++) W.cyl(0.014, 0.014, 0.24, gd, s * (0.1 + i * 0.43), 1.2, 0.48, 0, 0, 0, 6);
      W.box(0.5, 0.9, 0.05, blade, s * (L + 0.18), 0.52, 0.18, 0.2, -s * 0.5); g.updateMatrix(); for (const c of [...g.children]) { c.applyMatrix4(g.matrix); plAdd(K, c); }
      rod(0.11, gd, [s * 0.82, 0.0, 0.35], [s * 0.82, -0.3, -0.7]); K.box(0.26, 0.3, 1.1, gd, s * 0.82, -0.16, -0.2, -0.26); rod(0.075, gd, [s * 0.45, 0.42, 0.55], [s * 0.45, 0.3, 0.0]); rod(0.045, st, [s * 0.45, 0.3, 0.0], [s * 0.45, 0.12, -0.72]);
      K.add(sideExtrude([[-0.5, 0.5], [-0.32, 0.62], [-1.55, 0.86], [-1.86, 0.74], [-2.16, -0.72], [-2.02, -0.78], [-1.7, 0.6]], 0.17, 0.015), pale, s * 1.28, 0, 0); K.box(0.32, 0.07, 0.62, blade, s * 1.28, -0.8, -2.2, 0.1); } /* the skids: a bent arm over the blade and a shoe on the ground */
    K.box(0.42, 0.42, 0.75, gd, 0, -0.05, -1.0, -0.3); K.add(sideExtrude([[-1.2, 0.3], [-1.9, 0.1], [-2.35, -0.72], [-2.2, -0.8], [-1.7, -0.2]], 0.2, 0.015), pale, 0, 0, 0); K.box(0.36, 0.08, 0.66, blade, 0, -0.81, -2.4, 0.1); }, true);
  return K6T;
}
const plAdd = (K, c) => { const m = K.add(c.geometry, c.material); m.position.copy(c.position); m.quaternion.copy(c.quaternion); m.scale.copy(c.scale); };
function makeK600Mesh() {
  const H = k2Parts(), T = k600Parts(), base = makeK2Mesh(), root = base.root; root.remove(base.turret); T.no = H.no;
  const put = (p, o) => { const c = shipCopy(o); p.add(c); return c; }; put(root, T.top);
  const arm = new THREE.Group(); arm.position.set(1.0, 1.56, -1.45); arm.rotation.y = -0.1; root.add(arm); put(arm, T.arm);
  const plough = new THREE.Group(); plough.position.set(0, 0.88, -3.55); root.add(plough); put(plough, T.plough);
  const m = { root, wheels: base.wheels, details: [base.details[0]], arm, plough, set(k) { plough.rotation.x = lerp(0.62, 0, k); plough.position.y = lerp(1.12, 0.88, k); } }; m.set(0); return m;
}
