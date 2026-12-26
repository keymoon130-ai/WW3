/* ---------------- KUH-1 수리온 type utility helicopter, built properly ----------------
   Same frame as the old utility model (nose to -z, cabin floor near y -1, built small and scaled ×1.5 by whoever places it), so the
   cabin interior and the seats fit it. A closed, outward-facing hull (the old loft was wound inside out: the near side was culled and you
   looked straight through to the inside of the far wall), the left cabin door slid back and the opening really open, a glazed nose with
   chin windows, the engine deck with its intakes and angled exhausts, a four-blade head with grips and links, a tapering boom with the
   fin, tail rotor and stabiliser, sponsons on the main gear, twin nose wheels, the FLIR ball, wire cutters, antennas, steps, lights and
   the army's markings */
function surLoft(secs, rs, keep) {
  /* sections [z, w, h, yc, n (2 = ellipse … 6 = near box), xc]; faces wound outward; keep(cx, cy, cz) drops faces where it is false */
  const pos = [], uv = [], idx = [], N = secs.length;
  for (let i = 0; i < N; i++) { const [z, w, h, yc, n = 2, xc = 0] = secs[i]; const e = 2 / n;
    for (let k = 0; k <= rs; k++) { const a = k / rs * TAU, c = Math.cos(a), s = Math.sin(a); pos.push(xc + (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), e), yc + (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), e), z); uv.push(k / rs, i / (N - 1)); } }
  const P = (j) => [pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]], ok = (a, b, c) => { if (!keep) return true; const A = P(a), B = P(b), C = P(c); return keep((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3); };
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < rs; k++) { const a = i * (rs + 1) + k, b = a + rs + 1; if (ok(a, a + 1, b)) idx.push(a, a + 1, b); if (ok(b, a + 1, b + 1)) idx.push(b, a + 1, b + 1); }
  if (!keep) for (const [i, start] of [[0, true], [N - 1, false]]) { const [z, , , yc, , xc = 0] = secs[i]; const ci = pos.length / 3; pos.push(xc, yc, z); uv.push(0.5, 0.5);
    for (let k = 0; k < rs; k++) { const a = i * (rs + 1) + k; start ? idx.push(ci, a + 1, a) : idx.push(ci, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const SUR_HULL = [[-3.74, 0.18, 0.2, -0.34, 2], [-3.62, 0.78, 0.7, -0.24, 2.2], [-3.32, 1.42, 1.28, -0.12, 2.6], [-2.88, 1.94, 1.86, -0.02, 3.4], [-2.32, 2.28, 2.36, 0.07, 4], [-1.82, 2.36, 2.5, 0.1, 4.6],
  [2.5, 2.36, 2.5, 0.1, 4.6], [3.0, 2.1, 2.22, 0.24, 4], [3.5, 1.52, 1.62, 0.46, 3.6], [3.95, 1.02, 1.12, 0.64, 2.8], [5.4, 0.66, 0.76, 0.8, 2.4], [7.0, 0.44, 0.54, 0.92, 2.2], [7.8, 0.3, 0.4, 1.0, 2]];
const SUR_DOOR = [-1.45, 1.95]; /* the left cabin door opening, along z */
/* decal materials drawn on a canvas (the roundel, 육군, the serial), made once */
function surDecal(key, w, h, draw) {
  if (MATS[key]) return MATS[key];
  const t = canvasTex(w, h, (x) => { x.clearRect(0, 0, w, h); draw(x, w, h); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return (MATS[key] = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }));
}
const surRoundel = () => surDecal('surRndl', 128, 128, (x) => {
  x.fillStyle = '#c9c6b8'; x.beginPath(); x.arc(64, 64, 62, 0, TAU); x.fill();
  x.fillStyle = '#9a2a2a'; x.beginPath(); x.arc(64, 64, 50, Math.PI, 0); x.arc(89, 64, 25, 0, Math.PI, false); x.arc(39, 64, 25, 0, Math.PI, true); x.fill();
  x.fillStyle = '#2a3e7a'; x.beginPath(); x.arc(64, 64, 50, 0, Math.PI); x.arc(39, 64, 25, Math.PI, TAU, false); x.arc(89, 64, 25, Math.PI, TAU, true); x.fill(); });
/* the numbers painted on hulls: made here so the loading screen can send every one of them ahead (09b-warm.js) */
const T9_NOS = ['425', '417', '231', '308', '112', '226'], BM_NOS = ['514', '527', '603', '618', '542', '631'], K2_NOS = ['21', '22', '23', '31', '32', '33'], OSP_NOS = ['01', '02', '03', '04', '05', '06'];
const t9NoMat = (n) => surText('t9no' + n, n, 128, 64, 'bold 60px "Arial Narrow", Arial', 'rgba(226,224,212,0.9)'), k2NoMat = (n) => surText('k2no' + n, n, 128, 64, 'bold 52px Arial', 'rgba(222,220,206,0.92)'), ospNoMat = (t) => surText('ospN' + t, t, 128, 96, 'bold 78px Arial', 'rgba(44,48,52,0.8)'), acvNoMat = (num, us) => surText('acvNo' + (us ? 'u' : 'k') + num, us ? num : '해병 ' + num, 256, 64, 'bold 46px Arial', 'rgba(216,212,194,0.92)');
const surText = (key, text, w, h, font, col) => surDecal(key, w, h, (x) => { x.fillStyle = col; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2); });
function makeSurionMesh(col = 0x3b4232) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const c = new THREE.Color(col);
  const M = {
    paint: mat('surPaint' + col, { color: col, rough: 0.66, metal: 0.18, side: THREE.DoubleSide }),
    paint2: mat('surPaint2' + col, { color: c.clone().multiplyScalar(0.82).getHex(), rough: 0.7, metal: 0.18 }),
    seam: mat('surSeam', { color: 0x1e221a, rough: 0.9 }),
    dk: mat('surDk', { color: 0x141614, rough: 0.85 }),
    steel: mat('surSteel', { color: 0x55585a, rough: 0.4, metal: 0.75 }),
    rub: mat('rubber', { color: 0x202020, rough: 1 }),
    glass: mat('surGlass2', { color: 0x5a7280, rough: 0.04, metal: 0.35, emissive: 0x0c1418, ei: 1, transparent: true, opacity: 0.72, depthWrite: false }),
    glassO: mat('surGlassO', { color: 0x223038, rough: 0.08, metal: 0.6 }),
    red: mat('surRed', { color: 0x400808, emissive: 0xff2010, ei: 1.4 }), grn: mat('surGrn', { color: 0x083008, emissive: 0x20ff40, ei: 1.2 }),
    blade: mat('surBlade', { color: 0x262826, rough: 0.7, metal: 0.2 }), tip: mat('surTip', { color: 0xb8a040, rough: 0.6 }),
  };
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, p = body) => mk(p, geo, m, x, y, z, rx, ry, rz);
  const box = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, p = body) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz, p);
  const cyl = (r0, r1, L, m, x, y, z, rx = 0, ry = 0, rz = 0, s = 14, p = body) => add(new THREE.CylinderGeometry(r0, r1, L, s), m, x, y, z, rx, ry, rz, p);
  const inDoor = (x, y, z) => z > SUR_DOOR[0] && z < SUR_DOOR[1] && x < -0.45 && y > -1.0 && y < 1.08;
  /* the hull, with the door opening left out of it; the cockpit glazing and chin windows laid over the nose */
  add(surLoft(SUR_HULL, 32, (x, y, z) => !inDoor(x, y, z) && !(z < -1.95 && y > 0.02 && z > -3.55) && !(z < -2.95 && y < -0.12 && Math.abs(x) > 0.12 && y > -0.55)), M.paint);
  const noseG = SUR_HULL.slice(0, 6).map(([z, w, h, yc, n]) => [z, w + 0.02, h + 0.02, yc, n]);
  add(surLoft(noseG, 32, (x, y, z) => z < -1.95 && y > 0.02 && z > -3.55), M.glass);
  add(surLoft(noseG, 32, (x, y, z) => z < -2.95 && y < -0.12 && Math.abs(x) > 0.12 && y > -0.55), M.glass);
  /* glazing frames: centre post, the arch over the windscreen, the side posts of the cockpit doors */
  box(0.06, 0.05, 1.5, M.seam, 0, 1.14, -2.7, 0.55); box(2.2, 0.06, 0.06, M.seam, 0, 1.04, -2.05); box(1.86, 0.05, 0.05, M.seam, 0, 0.62, -3.02, 0.9);
  for (const s of [-1, 1]) { box(0.05, 1.1, 0.06, M.seam, s * 1.17, 0.5, -1.98); box(0.05, 0.05, 1.0, M.seam, s * 1.08, 0.04, -2.5, 0, s * 0.35); box(0.04, 1.9, 0.04, M.seam, s * 1.185, 0.02, -1.86); }
  /* the engine deck: one cowling over both engines, intakes forward, exhausts turned out and up at the back, the transmission fairing */
  add(surLoft([[-1.7, 0.3, 0.2, 1.3, 2], [-1.35, 1.35, 0.5, 1.42, 3], [1.9, 1.5, 0.62, 1.46, 4], [2.8, 1.05, 0.48, 1.4, 3], [3.35, 0.36, 0.24, 1.32, 2]], 24), M.paint2);
  add(surLoft([[-0.6, 0.3, 0.2, 1.72, 2], [-0.35, 0.86, 0.42, 1.78, 3], [0.9, 0.9, 0.44, 1.8, 3], [1.4, 0.4, 0.22, 1.74, 2]], 20), M.paint2);
  for (const s of [-1, 1]) {
    cyl(0.2, 0.2, 0.12, M.dk, s * 0.45, 1.46, -1.38, Math.PI / 2); cyl(0.215, 0.215, 0.05, M.steel, s * 0.45, 1.46, -1.44, Math.PI / 2, 0, 0, 16); /* intake mouths */
    for (let i = -2; i <= 2; i++) box(0.36, 0.015, 0.02, M.steel, s * 0.45, 1.46 + i * 0.07, -1.47);
    cyl(0.17, 0.2, 0.6, M.paint2, s * 0.66, 1.56, 2.55, Math.PI / 2 - 0.35, 0, -s * 0.6); cyl(0.13, 0.13, 0.62, M.dk, s * 0.68, 1.57, 2.58, Math.PI / 2 - 0.35, 0, -s * 0.6); /* exhausts */
    for (let i = 0; i < 4; i++) box(0.02, 0.14, 0.5, M.seam, s * 0.76, 1.36, -0.9 + i * 0.6); /* cowling hinge lines and latches */
    box(0.03, 0.03, 3.1, M.seam, s * 0.72, 1.25, 0.6);
  }
  box(0.5, 0.06, 0.24, M.dk, 0, 1.73, 2.65); /* oil cooler grille */
  /* rotor head and blades */
  cyl(0.15, 0.17, 0.42, M.steel, 0, 2.02, 0.2); cyl(0.34, 0.34, 0.05, M.steel, 0, 1.98, 0.2, 0, 0, 0, 20);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.24, 0.2); root.add(rotor);
  cyl(0.32, 0.3, 0.2, M.steel, 0, 0, 0, 0, 0, 0, 16, rotor); cyl(0.12, 0.08, 0.22, M.dk, 0, 0.2, 0, 0, 0, 0, 12, rotor);
  for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2 + 0.3; rotor.add(p);
    box(0.2, 0.12, 0.55, M.steel, 0, 0, 0.5, 0, 0, 0, p); box(0.03, 0.26, 0.03, M.steel, 0.12, -0.14, 0.32, 0, 0, 0, p); /* grip, pitch link */
    box(0.4, 0.045, 4.7, M.blade, 0, -0.02, 3.1, 0.012, 0, 0.04, p); box(0.4, 0.046, 0.3, M.tip, 0, -0.08, 5.32, 0.012, 0, 0.04, p); box(0.22, 0.044, 0.25, M.blade, 0.06, -0.085, 5.55, 0.012, 0.5, 0.04, p); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48).rotateX(-Math.PI / 2), mat('surDisc', { color: 0x202020, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); disc.position.set(0, 2.2, 0.2); disc.castShadow = false; root.add(disc);
  /* tail: swept fin, the stabiliser off the right, the tail rotor on the left of the fin, a tail bumper */
  add(plateZY([[6.75, 0.72], [7.55, 2.55], [8.1, 2.6], [8.05, 2.35], [7.85, 0.68]], 0.16), M.paint);
  box(0.17, 0.04, 0.7, M.seam, 0, 1.6, 7.62, -0.98); box(1.4, 0.07, 0.62, M.paint, 0.74, 1.05, 7.1); box(0.06, 0.38, 0.52, M.paint, 1.44, 1.1, 7.12);
  cyl(0.11, 0.13, 0.22, M.steel, -0.2, 2.0, 7.84, 0, 0, Math.PI / 2); cyl(0.05, 0.05, 0.3, M.dk, 0, 2.0, 7.84, 0, 0, Math.PI / 2);
  const tail = new THREE.Group(); tail.position.set(-0.32, 2.0, 7.84); root.add(tail);
  for (let i = 0; i < 4; i++) { box(0.035, 1.55, 0.16, M.blade, 0, 0, 0, i * Math.PI / 2, 0, 0, tail); box(0.036, 0.16, 0.161, M.tip, 0, 0.7, 0, i * Math.PI / 2, 0, 0, tail); }
  cyl(0.03, 0.04, 0.55, M.dk, 0, 0.42, 7.45, 0.5); box(0.12, 0.05, 0.3, M.dk, 0, 0.2, 7.6);
  /* sponsons over the main gear, the wheels, the twin nose wheels */
  for (const s of [-1, 1]) {
    add(surLoft([[-0.1, 0.18, 0.2, -0.78, 2, s * 1.22], [0.3, 0.46, 0.5, -0.78, 3, s * 1.24], [1.9, 0.46, 0.5, -0.78, 3, s * 1.24], [2.35, 0.16, 0.2, -0.74, 2, s * 1.22]], 18), M.paint2);
    cyl(0.33, 0.33, 0.22, M.rub, s * 1.3, -1.16, 1.15, 0, 0, Math.PI / 2, 20); cyl(0.18, 0.18, 0.23, M.steel, s * 1.3, -1.16, 1.15, 0, 0, Math.PI / 2, 14);
    box(0.08, 0.4, 0.12, M.steel, s * 1.25, -0.92, 1.15); box(0.3, 0.05, 0.42, M.dk, s * 1.2, -1.0, -1.1); box(0.3, 0.05, 0.42, M.dk, s * 1.2, -1.0, 2.1); /* oleo, boarding steps */
    cyl(0.2, 0.2, 0.13, M.rub, s * 0.15, -1.24, -2.55, 0, 0, Math.PI / 2, 16);
    box(0.04, 0.04, 0.4, s < 0 ? M.red : M.grn, s * 1.38, -0.7, 0.5); /* position lights: red to port, green to starboard */
    box(0.03, 0.5, 0.03, M.steel, s * 1.21, 0.1, -1.65); /* grab handle by the cockpit door */
  }
  cyl(0.05, 0.06, 0.48, M.steel, 0, -1.02, -2.55); box(0.36, 0.06, 0.1, M.steel, 0, -1.22, -2.55);
  /* FLIR ball, wire cutters top and bottom, pitot tubes, antennas, beacons */
  add(new THREE.SphereGeometry(0.21, 16, 12), M.dk, 0, -0.56, -3.32); cyl(0.1, 0.1, 0.03, M.glassO, 0, -0.56, -3.52, Math.PI / 2, 0, 0, 14); cyl(0.06, 0.08, 0.12, M.dk, 0, -0.38, -3.3);
  box(0.04, 0.42, 0.06, M.steel, 0, 1.38, -2.05, -0.5); box(0.04, 0.3, 0.06, M.steel, 0, -0.62, -3.6, 0.6);
  for (const s of [-1, 1]) cyl(0.012, 0.012, 0.55, M.steel, s * 0.32, 0.12, -3.85, Math.PI / 2, 0, 0, 6);
  box(0.03, 0.32, 0.18, M.dk, 0, 1.92, 2.0, -0.3); box(0.03, 0.26, 0.14, M.dk, 0, -1.2, 0.4, 0.3); cyl(0.008, 0.008, 1.1, M.dk, 0.2, 1.95, 3.0, -1.1, 0, 0, 4);
  add(new THREE.SphereGeometry(0.07, 10, 8), M.red, 0, 1.86, 1.4); add(new THREE.SphereGeometry(0.06, 10, 8), M.red, 0, -1.22, 1.6); add(new THREE.SphereGeometry(0.05, 8, 6), M.red, 0, 2.62, 8.05);
  /* the left door slid right back along its rails; the rails, the hinge strips; the right door shut with its windows */
  const door = new THREE.Group(); door.position.set(-1.25, 0.05, 2.75); door.rotation.y = -0.06; body.add(door);
  box(0.06, 1.92, 1.55, M.paint, 0, 0, 0, 0, 0, 0, door); box(0.02, 0.55, 0.6, M.glassO, -0.035, 0.42, -0.1, 0, 0, 0, door); box(0.025, 0.06, 0.2, M.steel, -0.04, -0.05, -0.62, 0, 0, 0, door);
  for (const y of [1.08, -1.0]) box(0.05, 0.05, 4.9, M.steel, -1.2, y, 1.25);
  box(0.03, 1.95, 0.05, M.seam, -1.19, 0.04, SUR_DOOR[0]); box(0.03, 1.95, 0.05, M.seam, -1.19, 0.04, SUR_DOOR[1]);
  box(0.03, 1.9, 0.04, M.seam, 1.19, 0.04, -1.2); box(0.03, 1.9, 0.04, M.seam, 1.19, 0.04, 0.6); box(0.03, 0.04, 1.8, M.seam, 1.19, 0.98, -0.3); box(0.03, 0.04, 1.8, M.seam, 1.19, -0.92, -0.3);
  for (const z of [-0.75, 0.2]) box(0.03, 0.55, 0.62, M.glassO, 1.185, 0.42, z); box(0.03, 0.5, 0.55, M.glassO, 1.185, 0.42, 1.5);
  /* what shows through the open door and the glazing from outside (sat inside, the hull and all this go to the shadow layer and the
     mission draws its own cabin): the floor, the bench across the back, the bulkhead, the seats and panel in the cockpit */
  const IN = mat('surIn', { color: 0x4a5048, rough: 0.9 }), IN2 = mat('surIn2', { color: 0x262a26, rough: 0.95 }), ST = mat('surSeat', { color: 0x3c4434, rough: 0.95 });
  box(2.15, 0.05, 4.0, IN2, 0, -1.02, 0.3); box(2.0, 0.12, 0.5, ST, 0, -0.55, 2.05); box(2.0, 0.7, 0.1, ST, 0, -0.18, 2.34); box(2.2, 2.2, 0.06, IN, 0, 0.08, 2.44);
  box(0.5, 0.12, 2.4, ST, 0.75, -0.55, 0.3); box(0.1, 0.6, 2.4, ST, 0.98, -0.2, 0.3); for (const z of [-0.5, 0.4, 1.3]) box(0.04, 1.0, 0.04, IN2, 0.99, 0.6, z);
  box(2.2, 1.0, 0.06, IN, 0, -0.5, -1.76); box(2.2, 0.3, 0.06, IN, 0, 1.05, -1.76); for (const sx of [-1, 1]) box(0.62, 0.9, 0.06, IN, sx * 0.79, 0.45, -1.76);
  box(2.1, 0.05, 1.6, IN2, 0, -1.0, -2.55); for (const sx of [-1, 1]) { box(0.5, 0.1, 0.5, ST, sx * 0.45, -0.55, -2.35); box(0.5, 0.75, 0.1, ST, sx * 0.45, -0.15, -2.08, -0.12); }
  box(1.5, 0.42, 0.4, IN2, 0, -0.25, -3.0, -0.3); box(0.2, 0.5, 0.5, IN2, 0, -0.65, -2.75);
  for (const [x, y] of [[-0.48, -0.08], [-0.16, -0.08], [0.16, -0.08], [0.48, -0.08]]) box(0.22, 0.16, 0.02, mat('surMfd', { color: 0x10201a, emissive: 0x3aa05a, ei: 0.5 }), x, y, -2.81, -0.3);
  /* markings: roundels on the boom, 육군 on the rear fuselage, the serial on the fin */
  const R = surRoundel(), TX = surText('surArmy', '육군', 256, 96, 'bold 74px sans-serif', '#c8c4b0'), SN = surText('surSerial', '16-0217', 256, 64, 'bold 46px sans-serif', '#b8b4a0');
  for (const s of [-1, 1]) { const ry = s * Math.PI / 2;
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), R); r.position.set(s * 0.36, 0.8, 5.2); r.rotation.y = ry; body.add(r);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.3), TX); t.position.set(s * 1.07, 0.62, 3.05); t.rotation.y = ry + s * 0.22; body.add(t);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), SN); n.position.set(s * 0.085, 1.25, 7.55); n.rotation.y = ry; body.add(n); }
  body.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  mergeLocal(body);
  rotor.traverse((o) => { if (o.isMesh) o.castShadow = false; }); tail.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { root, body, rotor, tail, disc };
}
