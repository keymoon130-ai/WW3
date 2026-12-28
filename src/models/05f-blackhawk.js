/* ---------------- UH-60 type utility helicopter ----------------
   Real size (rotor 16.4 m, hull 15 m), nose to -z, origin under the mast at mid hull, wheels at y -1.65. Liveries: 'us' (UNITED STATES
   ARMY), 'rok' (육군 and the roundel), 'navy' (grey, for a ship's deck), 'usmc' (grey, MARINES). Unarmed: no stub wings, no guns (a mission adds what it needs).
   The hull, its three-pane windscreen, the cockpit door panes and the chin windows are cut out of one lofted shape; both cabin doors are
   slid back and the cabin can be seen through: floor, seats, the crew chief at his window, men sitting inside. Two round engine
   nacelles with their suppressors either side of the gearbox fairing, a tall mast, four blades with swept tips, the swept fin with a
   canted four-blade tail rotor on its right, the wide stabilator, a tail wheel. Built once a livery; later ones share its geometry */
const BHAWK = {};
const BH_SKIN = { us: [0x5b5844, '#1b1b16'], rok: [0x474d38, '#c8c4b0'], navy: [0x7d8488, '#3a4044'], usmc: [0x656c70, '#23282b'] };
const BH_HULL = [[-4.4, 0.12, 0.08, -0.4, 2], [-4.37, 0.62, 0.42, -0.4, 2.1], [-4.24, 1.18, 0.8, -0.41, 2.3], [-3.95, 1.76, 1.16, -0.4, 2.7], [-3.5, 2.1, 1.44, -0.32, 3], [-2.95, 2.24, 1.82, -0.1, 3.4], [-2.4, 2.32, 2.0, 0.0, 4], [-1.8, 2.36, 2.02, 0.02, 4.6],
  [1.9, 2.36, 2.02, 0.02, 4.6], [2.7, 2.18, 1.8, 0.11, 4], [3.6, 1.62, 1.42, 0.25, 3.4], [4.6, 1.18, 1.12, 0.31, 3], [8.0, 0.64, 0.74, 0.34, 2.6], [9.3, 0.5, 0.62, 0.42, 2.4]];
const bhPaint = (liv) => airPaint('bhPaint' + liv, BH_SKIN[liv][0], { z0: -5, zl: 16, y0: -1.2, yl: 4.5, zs: [-4.1, -1.82, -0.85, 1.0, 2.62, 3.4, 4.2, 5.0, 5.8, 6.6, 7.4, 8.2, 9.0], ys: [-0.78, 0.92, 1.4], soot: [2.8, 5.2, 0.8, 1.5] }); /* soot behind the exhausts */
/* every opening in the hull, both sides: windscreens wrapped right round to the door posts, the small one between them, roof panes, the
   cockpit doors' windows with their slanted front edge, the big rounded chin windows, the crew chief's, the cabin door */
function bhWindows(S, seg) { const { X, Y } = S, L = [], both = (C, r, kind) => { L.push([airOutline(S, C, r, seg), kind]); L.push([airOutline(S, airMir(C), r, seg), kind]); };
  both([X(-3.5, 0.33), Y(-3.27, 0.12), Y(-2.52, 0.8), X(-2.46, 0.36)], 0.09, 'glass'); { const a = X(-3.5, 0.25), b = X(-2.46, 0.28); L.push([airOutline(S, [a, b, [b[0], 180 - b[1]], [a[0], 180 - a[1]]], 0.07, seg), 'glass']); }
  both([X(-2.36, 0.16), Y(-2.36, 0.9), Y(-2.02, 0.92), X(-2.02, 0.16)], 0.06, 'roof'); both([Y(-3.02, 0.0), Y(-2.42, 0.72), Y(-2.04, 0.76), Y(-2.04, 0.0)], 0.12, 'glass');
  both([Y(-4.04, -0.34), Y(-3.88, -0.08), Y(-3.38, -0.04), Y(-3.3, -0.76), Y(-3.8, -0.82)], 0.18, 'chin'); both([Y(-1.64, 0.0), Y(-1.64, 0.78), Y(-1.02, 0.78), Y(-1.02, 0.0)], 0.07, 'open'); both([Y(-0.72, -0.84), Y(-0.72, 0.84), Y(0.98, 0.84), Y(0.98, -0.84)], 0.07, 'open'); return L; }
function bhBuild(liv, men = 'full') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const PT_ = bhPaint(liv), ink = BH_SKIN[liv][1], M = {
    dk: mat('hindDk', { color: 0x17191a, rough: 0.8, metal: 0.2 }), steel: mat('hindSteel', { color: 0x62666a, rough: 0.42, metal: 0.7 }), seam: mat('bhSeam', { color: 0x1d1e17, rough: 0.9 }),
    glass: mat('airGlass', { color: 0x54707a, rough: 0.04, metal: 0.35, emissive: 0x0a1114, ei: 1, transparent: true, opacity: 0.36, depthWrite: false }), roof: mat('airRoof', { color: 0x1c3236, rough: 0.06, metal: 0.5 }),
    frame: mat('bhFrame' + liv, { color: new THREE.Color(BH_SKIN[liv][0]).multiplyScalar(0.78).getHex(), rough: 0.6, metal: 0.15 }), rim: mat('bhRim' + liv, { color: new THREE.Color(BH_SKIN[liv][0]).lerp(new THREE.Color(0xb9b6a4), 0.22).getHex(), rough: 0.5, metal: 0.3 }),
    blade: mat('hindBlade', { color: 0x2a2d2b, rough: 0.6, metal: 0.25 }), tip: mat('hindTip', { color: 0xa8842a, rough: 0.6 }), rub: mat('rubber', { color: 0x202020, rough: 1 }), hot: mat('bhHot', { color: 0x3a2f28, rough: 0.7, metal: 0.5 }),
    inr: mat('surIn', { color: 0x4a5048, rough: 0.9 }), in2: mat('surIn2', { color: 0x262a26, rough: 0.95 }), seat: mat('surSeat', { color: 0x3c4434, rough: 0.95 }), suit: mat('bhSuit' + (liv === 'rok' ? 'K' : ''), { color: liv === 'rok' ? 0x4c523c : 0x6a6248, rough: 0.95 }), helm: mat('bhHelm', { color: 0x4c4f3c, rough: 0.6 }), skin: mat('bhSkin', { color: 0xb98d6c, rough: 0.8 }),
    lampR: mat('surRed', { color: 0x400808, emissive: 0xff2010, ei: 1.4 }), lampG: mat('surGrn', { color: 0x083008, emissive: 0x20ff40, ei: 1.2 }), lamp: mat('vlamp', { color: 0xd8d0b0, rough: 0.3, emissive: 0x302810 }),
  };
  const { add, box, cyl, ball } = airKit(body);
  const S = airSkin(BH_HULL, 3), W = bhWindows(S, 5), sh = airShell(S, W.map((w) => w[0]), { rs: 56 }); add(sh.skin, PT_);
  W.forEach(([w, kind], i) => { if (kind === 'open') return; add(sh.panes[i], kind === 'roof' ? M.roof : M.glass); add(airFrame(S, w, 0.004, 0.042, kind === 'chin' ? 0.022 : 0.015), kind === 'chin' ? M.rim : M.frame); add(airFrame(S, w, -0.018, 0.006, 0.006), M.dk); });
  for (const x of [-0.62, 0.62]) box(0.025, 0.02, 0.6, M.dk, x, 0.68, -3.02, 0.62, x * 0.35); /* wipers */
  /* the cabin doors slid back along their rails, two rounded panes each */
  { const { Y } = S, D = [Y(1.0, -0.88), Y(1.0, 0.86), Y(2.62, 0.82), Y(2.62, -0.8)], P1 = [Y(1.14, 0.04), Y(1.14, 0.72), Y(1.74, 0.72), Y(1.74, 0.04)], P2 = [Y(1.9, 0.04), Y(1.9, 0.72), Y(2.48, 0.7), Y(2.48, 0.04)];
    for (const m of [(q) => q, airMir]) { const ws = [P1, P2].map((q) => airOutline(S, m(q), 0.1, 4)), d = airShell(S, ws, { rs: 56, grow: 0.055, clip: airOutline(S, m(D), 0.08, 3) }); add(d.skin, PT_); for (const g of d.panes) add(g, M.glass); for (const w of ws) add(airFrame(S, w, -0.01, 0.035, 0.012, 0.055), M.frame); } }
  for (const s of [-1, 1]) {
    box(0.05, 0.05, 2.9, M.seam, s * 1.13, 0.93, 0.7); box(0.04, 0.04, 2.7, M.seam, s * 1.165, -0.8, 0.6); for (const z of [-0.74, 1.0]) box(0.05, 1.7, 0.05, PT_, s * 1.16, 0.06, z);
    box(0.012, 1.62, 0.025, M.seam, s * 1.185, -0.02, -1.86); box(0.012, 1.4, 0.025, M.seam, s * 1.14, -0.12, -2.92); box(0.03, 0.03, 0.16, M.steel, s * 1.19, -0.12, -2.08); box(0.025, 0.42, 0.03, M.steel, s * 1.2, 0.5, -1.82);
    /* over the main wheels: the step fairing, the drag beam, the shock strut, the wheel */
    { const g = hindLoft([[-2.55, 0.16, 0.1, 0, 2], [-2.25, 0.5, 0.2, 0, 3], [-1.1, 0.52, 0.22, 0, 3], [-0.75, 0.2, 0.12, 0, 2]], { rs: 18, sub: 2 }); add(g, PT_, s * 1.24, -0.72, 0); }
    airRod(add, 0.075, M.dk, v3(s * 1.2, -0.72, -1.05), v3(s * 1.36, -1.3, -1.62)); airRod(add, 0.055, M.steel, v3(s * 1.3, -0.68, -1.7), v3(s * 1.36, -1.28, -1.66)); airRod(add, 0.09, PT_, v3(s * 1.22, 0.9, -1.62 + 0.8), v3(s * 1.3, -0.72, -0.95));
    cyl(0.335, 0.335, 0.24, M.rub, s * 1.5, -1.315, -1.66, 0, 0, Math.PI / 2, 24); cyl(0.17, 0.17, 0.25, M.steel, s * 1.5, -1.315, -1.66, 0, 0, Math.PI / 2, 16);
    /* the stores mount's bare fairing over the crew chief's window, the engine: round intake, nacelle, the suppressor turned out */
    ball(0.16, PT_, s * 1.1, 0.98, -0.86, 1, 1, 1.6);
    { const g = hindLoft([[-0.5, 0.6, 0.6, 0, 2], [-0.32, 0.72, 0.72, 0, 2], [0.5, 0.78, 0.78, 0, 2.1], [1.6, 0.78, 0.78, -0.01, 2.3], [2.15, 0.7, 0.68, -0.03, 2.8]], { rs: 30, caps: false }); add(g, PT_, s * 0.98, 1.4, 0); }
    add(new THREE.TorusGeometry(0.3, 0.045, 10, 30), PT_, s * 0.98, 1.4, -0.5); add(new THREE.CircleGeometry(0.29, 26), M.dk, s * 0.98, 1.4, -0.4, 0, Math.PI); ball(0.13, M.steel, s * 0.98, 1.4, -0.44, 1, 1, 1.5);
    { const g = hindLoft([[1.95, 0.62, 0.62, 0, 3], [2.3, 0.82, 0.76, 0, 4], [2.95, 0.74, 0.7, 0.03, 5], [3.35, 0.56, 0.5, 0.09, 5]], { rs: 26 }); add(g, PT_, s * 1.02, 1.36, 0, 0, s * 0.1); }
    box(0.03, 0.5, 0.78, M.hot, s * 1.45, 1.4, 2.58, 0, s * 0.06); for (let i = 0; i < 5; i++) box(0.05, 0.028, 0.76, M.dk, s * 1.465, 1.2 + i * 0.1, 2.58, 0, s * 0.06, s * 0.5); box(0.44, 0.38, 0.03, M.hot, s * 1.08, 1.45, 3.35);
    for (let i = 0; i < 3; i++) box(0.014, 0.05, 0.2, M.seam, s * 1.372, 1.4, 0.2 + i * 0.5); box(0.014, 0.02, 1.7, M.seam, s * 1.368, 1.28, 0.8);
    box(0.05, 0.05, 0.14, s < 0 ? M.lampR : M.lampG, s * 1.5, -0.68, -1.6); for (let i = 0; i < 4; i++) box(0.012, 0.05, 0.22, M.dk, s * 0.87, 0.2 + i * 0.1, 3.5, 0, -s * 0.28);
    box(0.06, 0.2, 0.34, M.dk, s * 0.55, 0.3, 5.0, 0, -s * 0.08);
  }
  /* the gearbox fairing from the cockpit roof back into the boom, the auxiliary unit's outlet, the cooler grille */
  add(hindLoft([[-2.35, 1.1, 0.12, 0.98, 2.6], [-1.9, 1.34, 0.66, 1.06, 3], [-1.0, 1.38, 1.24, 1.12, 3.2], [0.8, 1.36, 1.3, 1.14, 3.2], [2.2, 1.1, 1.16, 1.06, 3], [3.4, 0.74, 0.84, 0.92, 2.6], [4.8, 0.4, 0.44, 0.76, 2.2], [6.4, 0.18, 0.2, 0.7, 2]], { rs: 34 }), PT_);
  cyl(0.11, 0.11, 0.16, M.dk, 0.35, 1.68, 2.2); box(0.6, 0.02, 0.5, M.dk, 0, 1.72, 1.5, 0.08); for (const x of [-0.34, 0.34]) box(0.24, 0.03, 0.2, M.dk, x, 1.7, -0.75, -0.1); box(0.05, 0.2, 5.0, PT_, 0, 0.74, 6.5, -0.02); /* the tail drive shaft's cover */
  /* inside: floor, roof, bulkheads, cockpit seats, panel, the pilots; the crew chief at the left window; men on the seats */
  box(2.1, 0.05, 4.4, M.in2, 0, -0.86, 0.35); box(2.1, 0.05, 4.2, M.inr, 0, 0.93, 0.3); box(2.15, 1.8, 0.05, M.inr, 0, 0.04, 2.55); box(2.0, 0.9, 0.05, M.in2, 0, -0.45, -1.82); box(1.9, 0.05, 1.5, M.in2, 0, -0.86, -2.6); box(1.5, 0.42, 0.34, M.in2, 0, -0.08, -3.1, -0.35); box(1.6, 0.05, 0.42, M.dk, 0, 0.17, -3.05, 0.12); box(0.3, 0.45, 1.0, M.in2, 0, -0.55, -2.65);
  const man = (x, y, z, ry, helm = M.helm, armed = 0) => { if (men === 'none' || (armed && men !== 'full')) return; airMan(body, M, x, y, z, ry, armed); };
  for (const x of [-0.52, 0.52]) { box(0.5, 0.12, 0.5, M.seat, x, -0.52, -2.35); box(0.5, 0.85, 0.1, M.seat, x, -0.08, -2.08, -0.1); man(x, -0.38, -2.36, 0); }
  for (const [x, ry] of [[-0.72, Math.PI / 2], [0.72, -Math.PI / 2]]) { box(0.42, 0.08, 0.42, M.seat, x * 0.55, -0.55, -1.3); man(x * 0.62, -0.42, -1.3, ry); }
  box(1.9, 0.08, 0.42, M.seat, 0, -0.52, 2.2); box(1.9, 0.75, 0.05, M.seat, 0, -0.1, 2.42); for (const x of [-0.66, 0.05, 0.68]) man(x, -0.4, 2.16, 0, M.helm, 1); box(1.9, 0.08, 0.4, M.seat, 0, -0.52, -0.55); box(1.9, 0.7, 0.05, M.seat, 0, -0.12, -0.78); for (const x of [-0.62, 0.62]) man(x, -0.4, -0.52, Math.PI, M.helm, 1);
  /* nose: the vent, lamps, the aerials, wire cutters, pitots; under the belly: the hook, aerials */
  for (const s of [-1, 1]) { ball(0.085, M.lamp, s * 0.5, -0.34, -4.2); box(0.05, 0.05, 0.42, M.steel, s * 0.42, 1.12, -2.35, -0.25); cyl(0.013, 0.013, 0.4, M.steel, s * 0.42, 1.19, -2.68, Math.PI / 2, 0, 0, 6); }
  box(0.34, 0.03, 0.14, M.dk, 0, 0.3, -3.75, 0.4); box(0.04, 0.4, 0.05, M.steel, 0, 1.2, -2.2, -0.55); box(0.04, 0.3, 0.05, M.steel, 0, -0.98, -3.6, 0.6); box(0.025, 0.24, 0.16, M.dk, 0, -1.05, 0.9, 0.3); box(0.025, 0.24, 0.16, M.dk, 0, -0.72, 3.9, 0.3); box(0.025, 0.34, 0.16, M.dk, 0, 1.5, 3.0, -0.35); cyl(0.012, 0.012, 0.9, M.dk, 0.1, 1.25, 7.4, -0.5, 0, 0, 5); ball(0.065, M.lampR, 0, -1.02, 1.8);
  /* tail: the swept fin, its gearbox, the stabilator hanging a little nose up, the tail wheel */
  { const g = hindLoft([[0, 1.75, 0.34, 0, 2.2], [0.5, 1.34, 0.3, 0, 2.2], [2.1, 0.92, 0.26, 0, 2.2]], { rs: 26, sub: 4 }); g.rotateY(Math.PI / 2); g.rotateZ(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getY(i) * 0.58); g.computeVertexNormals(); add(g, PT_, 0, 0.5, 9.0); }
  ball(0.27, PT_, 0.02, 2.62, 10.18, 1, 1, 1.6); ball(0.06, M.lampR, 0, 2.92, 10.25); cyl(0.13, 0.17, 0.34, M.steel, 0.27, 2.64, 10.22, 0, 0, Math.PI / 2 - 0.34);
  for (const s of [-1, 1]) { const g = hindLoft([[0, 1.14, 0.16, 0, 2.2], [2.05, 0.82, 0.1, 0, 2.2]], { rs: 22, sub: 3 }); g.rotateY(s * Math.PI / 2); add(g, PT_, s * 0.14, 0.52, 9.45, 0.2); }
  airRod(add, 0.05, M.dk, v3(0, 0.02, 7.1), v3(0, -1.3, 7.62)); airRod(add, 0.04, M.steel, v3(0, 0.02, 7.9), v3(0, -0.75, 7.45)); for (const s of [-1, 1]) box(0.03, 0.3, 0.08, M.steel, s * 0.1, -1.36, 7.63); cyl(0.2, 0.2, 0.14, M.rub, 0, -1.45, 7.64, 0, 0, Math.PI / 2, 18); cyl(0.1, 0.1, 0.15, M.steel, 0, -1.45, 7.64, 0, 0, Math.PI / 2, 12);
  const tail = new THREE.Group(); tail.position.set(0.5, 2.72, 10.24); tail.rotation.order = 'ZXY'; tail.rotation.z = -0.34; /* canted, its thrust a little upward */ root.add(tail);
  { const K = airKit(tail); K.cyl(0.13, 0.13, 0.16, M.steel, 0, 0, 0, 0, 0, Math.PI / 2, 14); for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.x = i * TAU / 4 + 0.4; tail.add(q); const Q = airKit(q); Q.box(0.05, 0.34, 0.09, M.steel, 0, 0.24, 0); Q.box(0.03, 1.3, 0.24, M.blade, 0, 1.03, 0, 0, 0.12); Q.box(0.031, 0.1, 0.241, M.tip, 0, 1.6, 0, 0, 0.12); } }
  /* the head on its tall mast: hub plates, the vibration absorber's cross on top, grips, links; four blades, their tips swept */
  cyl(0.15, 0.2, 0.62, M.steel, 0, 1.98, 0, 0, 0, 0, 20); cyl(0.34, 0.36, 0.06, M.dk, 0, 2.02, 0, 0, 0, 0, 22); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; box(0.04, 0.42, 0.04, M.dk, Math.cos(a) * 0.3, 2.12, Math.sin(a) * 0.3); }
  const rotor = new THREE.Group(); rotor.position.set(0, 2.36, 0); root.add(rotor);
  { const K = airKit(rotor); K.cyl(0.33, 0.33, 0.17, M.steel, 0, 0, 0, 0, 0, 0, 20); K.cyl(0.14, 0.18, 0.2, M.dk, 0, 0.17, 0, 0, 0, 0, 16); for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * TAU / 4; rotor.add(q); const Q = airKit(q);
      Q.box(0.24, 0.16, 0.5, M.steel, 0, 0, 0.5); Q.box(0.17, 0.12, 0.6, M.dk, 0, -0.01, 0.95); Q.box(0.07, 0.06, 0.42, M.steel, 0, 0.27, 0.24, 0, Math.PI / 4); Q.ball(0.075, M.dk, 0.3, 0.27, 0.32); Q.cyl(0.04, 0.04, 0.55, M.steel, 0.18, 0.02, 0.72, Math.PI / 2, 0.15, 0, 10); Q.cyl(0.02, 0.02, 0.4, M.steel, -0.16, -0.2, 0.55, 0.1, 0, 0, 8);
      for (let j = 0; j < 4; j++) Q.box(0.52, 0.045, 1.6, M.blade, 0.03, -0.015 - j * j * 0.022, 2.0 + j * 1.585, 0.003 + j * 0.026, 0, 0.05); Q.box(0.5, 0.043, 0.55, M.blade, 0.07, -0.298, 7.79, 0.1, 0.3, 0.05); Q.box(0.5, 0.046, 0.08, M.tip, 0.15, -0.327, 8.07, 0.1, 0.3, 0.05); } }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(8.18, 56).rotateX(-Math.PI / 2), mat('surDisc', { color: 0x202020, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); disc.position.set(0, 2.3, 0); root.add(disc);
  /* markings along the boom and on the fin */
  const word = { us: 'UNITED STATES ARMY', rok: '육군', navy: 'NAVY', usmc: 'MARINES' }[liv], tx = surText('bhWord' + liv, word, liv === 'us' ? 1024 : liv === 'usmc' ? 512 : 256, 96, 'bold 78px ' + (liv === 'rok' ? 'sans-serif' : 'Arial, sans-serif'), ink), sn = surText('bhSer' + liv, { us: '26702', rok: '90-1427', navy: '168', usmc: '165' }[liv], 256, 64, 'bold 50px Arial, sans-serif', ink);
  for (const s of [-1, 1]) { const put = (m, w, h, x, y, z, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(s * x, y, z); q.rotation.y = s * (Math.PI / 2 - ry); body.add(q); }, bx = (z) => lerp(0.59, 0.32, (z - 4.6) / 3.4) + 0.014;
    if (liv === 'us') put(tx, 2.4, 0.225, bx(6.5), 0.36, 6.5, 0.08); else if (liv === 'usmc') put(tx, 1.7, 0.32, bx(6.0), 0.36, 6.0, 0.08); else put(tx, liv === 'rok' ? 0.9 : 0.8, liv === 'rok' ? 0.34 : 0.3, bx(5.6), 0.36, 5.6, 0.08);
    if (liv === 'rok') put(surRoundel(), 0.46, 0.46, bx(6.6), 0.36, 6.6, 0.08); put(sn, 0.5, 0.125, 0.158, 1.34, 9.62, 0); }
  for (const g of [body, rotor, tail]) airBake(g, PT_, bhUV, g === body);
  return { root, body, rotor, tail, disc };
}
/* the same aircraft from far off: the outline only, five draws instead of twenty-six. A flight of twenty costs what four did */
const BH_FAR = 120;
function bhFar(liv, T, join) { /* join: flown past, never ridden or baked into a deck */
  const body = new THREE.Group(), rotor = new THREE.Group(), tail = new THREE.Group(), PT_ = bhPaint(liv), dk = mat('hindDk', { color: 0x17191a, rough: 0.8, metal: 0.2 }), bl = mat('hindBlade', { color: 0x2a2d2b, rough: 0.6, metal: 0.25 }), { add, box, cyl } = airKit(body);
  const S = airSkin(BH_HULL, 1), sh = airShell(S, bhWindows(S, 1).map((w) => w[0]), { rs: 24, sink: 0.03 }); add(sh.skin, PT_); for (const g of sh.panes) add(g, dk);
  add(hindLoft([[-2.35, 1.1, 0.12, 0.98, 2.6], [-1.0, 1.38, 1.24, 1.12, 3.2], [0.8, 1.36, 1.3, 1.14, 3.2], [3.4, 0.74, 0.84, 0.92, 2.6], [6.4, 0.18, 0.2, 0.7, 2]], { rs: 14, sub: 1 }), PT_);
  for (const s of [-1, 1]) { add(hindLoft([[-0.5, 0.6, 0.6, 0, 2], [0.5, 0.78, 0.78, 0, 2.1], [2.3, 0.8, 0.76, -0.03, 3], [3.35, 0.56, 0.5, 0.06, 4]], { rs: 12, sub: 1 }), PT_, s * 0.98, 1.4, 0); add(new THREE.CircleGeometry(0.27, 10), dk, s * 0.98, 1.4, -0.52, 0, Math.PI);
    box(0.5, 0.2, 1.6, PT_, s * 1.24, -0.72, -1.65); cyl(0.335, 0.335, 0.24, dk, s * 1.5, -1.315, -1.66, 0, 0, Math.PI / 2, 12); box(0.1, 0.6, 0.1, dk, s * 1.36, -1.0, -1.5); box(2.05, 0.12, 0.98, PT_, s * 1.1, 0.5, 9.45, 0.2); }
  add(plateZY([[8.15, 0.5], [9.75, 2.6], [10.6, 2.6], [9.9, 0.5]], 0.28), PT_); cyl(0.15, 0.19, 0.7, dk, 0, 2.0, 0, 0, 0, 0, 8); airRod(add, 0.05, dk, v3(0, 0.02, 7.1), v3(0, -1.3, 7.62), 6); cyl(0.2, 0.2, 0.14, dk, 0, -1.45, 7.64, 0, 0, Math.PI / 2, 10);
  for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * TAU / 4; rotor.add(q); const Q = airKit(q); Q.box(0.2, 0.12, 1.2, bl, 0, 0, 0.7); for (let j = 0; j < 4; j++) Q.box(0.52, 0.045, 1.6, bl, 0.03, -0.015 - j * j * 0.022, 2.0 + j * 1.585, 0.003 + j * 0.026); Q.box(0.5, 0.043, 0.63, bl, 0.08, -0.3, 7.82, 0.1, 0.3); const t = new THREE.Group(); t.rotation.x = i * TAU / 4 + 0.4; tail.add(t); airKit(t).box(0.05, 1.6, 0.24, bl, 0, 0.88, 0); }
  for (const [k, g] of [['body', body], ['rotor', rotor], ['tail', tail]]) { airBake(g, PT_, bhUV, k === 'body'); const near = new THREE.Group(), L = new THREE.LOD(); for (const c of T[k].children.slice()) near.add(c); if (join) { plainJoin(near); plainJoin(g); } L.addLevel(near, 0); L.addLevel(g, BH_FAR); T[k].add(L); }
  return T;
}
const bhUV = (q, top) => [(q.z + 5) / 16, ((top ? 0.1 + Math.abs(q.x) * 0.7 : q.y + Math.max(0, 0.6 - Math.abs(q.x)) * 0.2) + 1.2) / 4.5];
/* on the root of a craft we ride: those cabins are drawn on a root scaled 1.5 with the floor 1.8 m under the origin - the real-size airframe set to it */
function bhRide(m) { m.root.scale.setScalar(1.5); for (const k of ['body', 'rotor', 'tail', 'disc']) { const o = m[k]; o.position.y -= 0.94; o.position.divideScalar(1.5); o.scale.divideScalar(1.5); } }
/* men: 'full' (crew and a squad on the seats), 'crew' (the squad is ours, or has got off), 'none' (parked) */
function makeBlackHawkMesh(liv = 'us', men = 'full') {
  if (G.wsNoMerge) return bhBuild(liv, men);
  const key = liv + men, T = BHAWK[key] || (BHAWK[key] = bhFar(liv, bhBuild(liv, men), men === 'full')), root = T.root.clone(true), at = (k) => root.children[T.root.children.indexOf(T[k])];
  return { root, body: at('body'), rotor: at('rotor'), tail: at('tail'), disc: at('disc'), size: [1.4, 1.5, 5] };
}
