/* ---------------- MV-22 type tiltrotor, built properly ----------------
   Real proportions (17.5 m long, 14 m across the wing, 11.6 m proprotors), nose to -z, wheels near y -1.3. A smooth outward-wound hull
   (surLoft) with the wraparound cockpit glazing, the chin turret and the refuelling probe; the wing fairing on its back and the thick,
   slightly forward-swept high wing with its flaperons; the H tail (stabiliser with a fin at each end); sponsons on the lower sides with
   the main gear, twin nose wheels, the rear ramp's upswept belly; and at each wingtip a nacelle that really tilts (engine housing, intake
   grille, exhaust, spinner) with three long, strongly twisted black blades. Light grey with stained nacelles, MARINES and a side number.
   mesh.rotors = [{ nac, hub }]: nac.rotation.x = tilt (0 = forward like an aeroplane, PI/2 = straight up like a helicopter),
   hub.rotation.z spins the blades */
const OSP_HULL = [
  [-8.95, 0.2, 0.2, -0.12, 2], [-8.7, 0.9, 0.85, -0.1, 2.2], [-8.25, 1.5, 1.45, -0.02, 2.4], [-7.6, 2.0, 1.95, 0.08, 2.8], [-6.8, 2.32, 2.3, 0.14, 3.2],
  [-5.8, 2.54, 2.48, 0.12, 3.6], [-4.8, 2.6, 2.56, 0.1, 4], [2.6, 2.6, 2.56, 0.1, 4], [3.6, 2.5, 2.36, 0.24, 3.8], [5.0, 2.04, 1.76, 0.62, 3.2],
  [6.5, 1.46, 1.2, 0.96, 2.8], [7.9, 0.94, 0.8, 1.2, 2.4], [8.75, 0.42, 0.44, 1.3, 2]];
let OSP_DEC = null;
function ospDecals() {
  if (OSP_DEC) return OSP_DEC;
  return (OSP_DEC = { marines: surText('ospMar', 'MARINES', 256, 48, 'bold 34px Arial', 'rgba(36,40,44,0.85)'), n: ['01', '02', '03', '04', '05', '06'].map((t) => surText('ospN' + t, t, 128, 96, 'bold 78px Arial', 'rgba(44,48,52,0.8)')) });
}
/* a blade: long, tapering, and twisted hard from root to tip (a proprotor is half propeller); lies along +y from the hub */
function ospBladeGeo() {
  return vg('ospBlade', () => { const L = 5.55, g = new THREE.BoxGeometry(0.62, L, 0.07, 1, 14, 1); g.translate(0, L / 2 + 0.25, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (y - 0.25) / L, w = 1 - 0.38 * k, tw = (0.75 - 0.72 * k), x = p.getX(i) * w, z = p.getZ(i) * (1 - 0.4 * k);
      p.setX(i, x * Math.cos(tw) - z * Math.sin(tw)); p.setZ(i, x * Math.sin(tw) + z * Math.cos(tw)); }
    g.computeVertexNormals(); return g; });
}
/* the thick wing section, chord along z, extruded across x */
function ospWingGeo(span, chord, th) {
  return vg(`ospWing${span}_${chord}`, () => { const s = new THREE.Shape(), N = 12, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N, x = 1 - Math.cos(t * Math.PI / 2), y = th * 2.6 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4); pts.push([x, y]); }
    s.moveTo(-chord / 2, 0); for (const [x, y] of pts) s.lineTo(-chord / 2 + x * chord, y); for (let i = pts.length - 1; i >= 0; i--) s.lineTo(-chord / 2 + pts[i][0] * chord, -pts[i][1] * 0.55);
    const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(span / 2, 0, 0); g.computeVertexNormals(); return g; });
}
function makeOsprey(col = 0x8b9196) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const c = new THREE.Color(col);
  const M = {
    paint: mat('ospPaint' + col, { color: col, rough: 0.62, metal: 0.12 }),
    paint2: mat('ospPaint2' + col, { color: c.clone().multiplyScalar(0.86).getHex(), rough: 0.66, metal: 0.12 }),
    nac: mat('ospNac' + col, { color: c.clone().lerp(new THREE.Color(0x9a8c74), 0.28).getHex(), rough: 0.72, metal: 0.1 }),
    seam: mat('ospSeam', { color: 0x4a4f54, rough: 0.8 }), dk: mat('ospDk', { color: 0x16181a, rough: 0.85 }), grille: mat('ospGrl', { color: 0x2a2c2e, rough: 0.9, metal: 0.3 }),
    glass: mat('ospGlass', { color: 0x3a4c58, rough: 0.06, metal: 0.4, emissive: 0x16242c, ei: 0.5 }), blade: mat('ospBlade', { color: 0x1b1c1e, rough: 0.55, metal: 0.2 }),
    tire: mat('ospTire', { color: 0x151515, rough: 0.95 }), strut: mat('ospStrut', { color: 0x9aa0a4, rough: 0.4, metal: 0.6 }), red: mat('ospRed', { color: 0xff2a1a, emissive: 0xff2a1a, ei: 2 }), grn: mat('ospGrn', { color: 0x2aff4a, emissive: 0x2aff4a, ei: 2 }),
    disc: mat('ospDisc', { color: 0x202224, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide })
  };
  const box = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, p = body) => mk(p, VB(w, h, d), m, x, y, z, rx, ry, rz);
  const cyl = (rt, rb, h, m, x, y, z, rx = 0, ry = 0, rz = 0, p = body, s = 12) => mk(p, VC(rt, rb, h, s), m, x, y, z, rx, ry, rz);
  /* hull */
  mk(body, surLoft(OSP_HULL, 28), M.paint);
  /* the wraparound glazing: the same nose, a hair proud, only where the canopy is (upper nose, down the sides by the pilots) */
  const gl = surLoft(OSP_HULL.slice(1, 7).map(([z, w, h, yc, n]) => [z, w + 0.03, h + 0.03, yc, n]), 28, (x, y, z) => (z > -7.75 && z < -5.95 && y > 0.12 + Math.max(0, -6.4 - z) * 0.2 && !(Math.abs(x) < 0.08)) || (z > -6.7 && z < -5.95 && y > -0.2 && Math.abs(x) > 1.0));
  mk(body, gl, M.glass);
  /* canopy frame: the centre post and the side posts, dark */
  box(0.07, 0.75, 0.06, M.dk, 0, 0.78, -7.2, -0.85); for (const s of [-1, 1]) { box(0.06, 0.95, 0.07, M.dk, s * 0.98, 0.55, -6.72, -0.35, 0, s * 0.35); box(0.06, 1.05, 0.07, M.dk, s * 1.2, 0.42, -6.0, 0, 0, s * 0.12); }
  /* chin turret, radome seam, refuelling probe on the right of the nose */
  cyl(0.24, 0.24, 0.3, M.dk, 0, -0.98, -7.4); mk(body, new THREE.SphereGeometry(0.22, 12, 8), M.glass, 0, -1.1, -7.4);
  box(1.6, 0.02, 0.02, M.seam, 0, -0.12, -8.42, 0, 0, 0); cyl(0.07, 0.07, 4.4, M.paint2, 1.02, 0.62, -7.6, Math.PI / 2); cyl(0.11, 0.05, 0.35, M.dk, 1.02, 0.62, -9.95, Math.PI / 2);
  for (const z of [-5.3, -4.6]) box(0.4, 0.07, 0.06, M.paint2, 1.02, 0.42, z, 0, 0, -0.4); /* probe brackets */
  /* the crew door forward on the right, cabin windows, panel seams */
  box(0.03, 1.55, 0.9, M.seam, 1.31, -0.05, -4.3); box(0.03, 0.36, 0.42, M.glass, 1.315, 0.3, -4.3);
  for (const s of [-1, 1]) { for (const z of [-2.6, -0.4, 1.6]) box(0.03, 0.3, 0.3, M.glass, s * 1.31, 0.42, z); for (const z of [-5.1, -3.2, 3.1]) box(0.025, 2.0, 0.03, M.seam, s * 1.305, 0.1, z); box(0.025, 0.03, 7.6, M.seam, s * 1.305, 0.95, -1.2); }
  /* the rear ramp: its hinge line and the seams of the upswept belly */
  box(2.1, 0.03, 0.03, M.seam, 0, -0.98, 3.25); for (const s of [-1, 1]) box(0.03, 0.03, 3.6, M.seam, s * 0.86, -0.3, 5.0, 0.42);
  /* sponsons with the main gear and fuel, the antenna and the beacon */
  for (const s of [-1, 1]) mk(body, surLoft([[-3.0, 0.2, 0.3, -0.7, 2, s * 1.25], [-2.4, 0.6, 0.8, -0.68, 2.6, s * 1.35], [-1.4, 0.75, 0.98, -0.66, 3.2, s * 1.42], [1.8, 0.75, 0.98, -0.66, 3.2, s * 1.42], [2.8, 0.5, 0.7, -0.62, 2.6, s * 1.36], [3.4, 0.15, 0.25, -0.58, 2, s * 1.28]], 16), M.paint);
  cyl(0.02, 0.02, 0.8, M.dk, 0, 1.75, 4.6, 0.5); box(0.12, 0.1, 0.2, M.red, 0, 1.92, 2.8);
  /* gear: twin nose wheels, double mains under each sponson */
  cyl(0.06, 0.06, 0.8, M.strut, 0, -1.0, -6.25); for (const s of [-1, 1]) cyl(0.3, 0.3, 0.2, M.tire, s * 0.17, -1.35, -6.25, 0, 0, Math.PI / 2, body, 14);
  for (const s of [-1, 1]) { cyl(0.07, 0.07, 0.75, M.strut, s * 1.48, -1.05, 0.7); for (const dz of [-0.22, 0.22]) cyl(0.36, 0.36, 0.26, M.tire, s * 1.62, -1.32, 0.7 + dz * 2, 0, 0, Math.PI / 2, body, 14); }
  /* the fairing on the back that carries the wing */
  mk(body, surLoft([[-3.1, 0.5, 0.25, 1.22, 2], [-2.4, 1.4, 0.6, 1.36, 3], [-1.2, 1.7, 0.78, 1.42, 3.6], [1.6, 1.7, 0.78, 1.42, 3.6], [2.8, 1.2, 0.55, 1.36, 3], [3.8, 0.4, 0.22, 1.26, 2]], 18), M.paint);
  cyl(0.32, 0.36, 0.3, M.paint2, 0, 1.92, -0.2, 0, 0, 0, body, 16); /* the wing's swivel ring */
  /* the wing: high, thick, a touch of forward sweep, flaperons along the trailing edge, nav lights at the tips */
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.15, 1.95, -0.2); w.rotation.set(0, s * -0.1, s * 0.03); body.add(w);
    mk(w, ospWingGeo(5.9, 2.55, 0.23), M.paint, s * 3.1, 0, 0); box(5.0, 0.07, 0.62, M.paint2, s * 3.4, -0.05, 1.42, 0.22, 0, 0, w); box(5.2, 0.02, 0.02, M.seam, s * 3.3, 0.16, 0.6, 0, 0, 0, w);
    box(0.1, 0.06, 0.1, s > 0 ? M.grn : M.red, s * 6.1, 0.05, -1.0, 0, 0, 0, w); }
  /* the H tail */
  box(5.7, 0.16, 1.55, M.paint, 0, 1.42, 7.85); box(5.4, 0.06, 0.45, M.paint2, 0, 1.4, 8.75, 0.15);
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(-0.85, -0.75); f.lineTo(0.85, -0.75); f.lineTo(1.25, 2.05); f.lineTo(0.15, 2.05); f.lineTo(-0.85, -0.75);
    const fg = new THREE.ExtrudeGeometry(f, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); fg.translate(0, 0, -0.07); fg.rotateY(-Math.PI / 2);
    mk(body, fg, M.paint, s * 2.85, 1.42, 7.8, 0, 0, s * -0.06); box(0.12, 0.06, 0.08, M.red, s * 2.85, 3.5, 9.0); }
  /* markings */
  const D = ospDecals(), num = D.n[Math.floor(Math.random() * D.n.length)];
  for (const s of [-1, 1]) { const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), D.marines); mm.position.set(s * 0.82, 1.02, 6.2); mm.rotation.set(0, s * Math.PI / 2, s * -0.22); body.add(mm);
    const nn = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.56), num); nn.position.set(s * 1.312, -0.15, -2.9); nn.rotation.y = s * Math.PI / 2; body.add(nn);
    const tn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), num); tn.position.set(s * 2.935, 2.6, 8.35); tn.rotation.y = s * Math.PI / 2; body.add(tn); }
  /* nacelles: pivot at the wingtip; the housing reaches forward to the spinner and back past the wing */
  const rotors = [];
  for (const s of [-1, 1]) { const nac = new THREE.Group(); nac.position.set(s * 6.55, 1.98, -0.35); root.add(nac);
    mk(nac, surLoft([[-1.95, 0.9, 0.9, 0, 2], [-1.55, 1.12, 1.12, 0, 2.4], [-0.9, 1.2, 1.3, 0, 3.2], [1.2, 1.24, 1.42, -0.04, 3.6], [2.4, 1.16, 1.3, -0.06, 3.4], [3.05, 0.95, 1.0, -0.06, 2.8], [3.2, 0.7, 0.7, -0.06, 2.4]], 18), M.nac);
    box(0.04, 0.95, 1.5, M.grille, s * 0.61, -0.05, 1.5, 0, 0, 0, nac); box(0.8, 0.04, 1.2, M.grille, 0, -0.74, 1.1, 0, 0, 0, nac); /* intake grilles, outboard and underneath */
    cyl(0.33, 0.4, 0.35, M.dk, 0, -0.06, 3.3, Math.PI / 2, 0, 0, nac); box(1.26, 0.02, 0.02, M.seam, 0, 0.66, 0.2, 0, 0, 0, nac); box(0.02, 0.02, 3.6, M.seam, s * 0.62, 0.3, 0.9, 0, 0, 0, nac);
    const hub = new THREE.Group(); hub.position.set(0, 0, -2.0); nac.add(hub);
    mk(hub, new THREE.ConeGeometry(0.5, 0.95, 16), M.paint2, 0, 0, -0.45, -Math.PI / 2); cyl(0.5, 0.52, 0.22, M.dk, 0, 0, 0.02, Math.PI / 2, 0, 0, hub, 16);
    for (let k = 0; k < 3; k++) { const piv = new THREE.Group(); piv.rotation.z = (k * TAU) / 3; hub.add(piv); mk(piv, ospBladeGeo(), M.blade, 0, 0, -0.05); cyl(0.11, 0.11, 0.5, M.dk, 0, 0.38, -0.05, 0, 0, 0, piv, 8); }
    const disc = new THREE.Mesh(vg('ospDiscG', () => new THREE.CircleGeometry(5.8, 40)), M.disc); disc.position.z = -0.08; disc.castShadow = false; hub.parent.add(disc); disc.position.copy(hub.position); disc.position.z -= 0.05;
    nac.rotation.x = Math.PI / 2; rotors.push({ nac, hub, dir: s }); /* the two proprotors turn opposite ways */ }
  mergeLocal(body);
  return { root, rotors };
}
