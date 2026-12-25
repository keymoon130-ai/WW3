/* ---------------- 8x8 APC ---------------- */
function makeAPCMesh(col, o = {}) {
  const M = vmats(col);
  const root = new THREE.Group(), hull = new THREE.Group(), det = new THREE.Group(); root.add(hull); root.add(det);
  const wheels = [];
  mk(hull, vg('apchull', () => sideExtrude([[-3.35, 0.75], [-2.55, 1.6], [-2.1, 1.92], [3.0, 1.95], [3.25, 1.75], [3.25, 0.62], [-2.9, 0.5]], 2.5)), M.m);
  for (const s of [-1, 1]) {
    mk(hull, VB(0.2, 0.42, 6.0), M.m, s * 1.2, 1.78, 0.25, 0, 0, s * 0.45);
    for (const z of [-2.15, -1.05, 0.95, 2.05]) { wheels.push(wheelPivot(hull, s * 1.33, 0.56, z, 0.56, 0.42, M)); mk(hull, VB(0.5, 0.08, 1.1), M.m2, s * 1.33, 1.18, z); }
    for (let i = 0; i < 3; i++) mk(det, VB(0.05, 0.14, 0.24), M.gl, s * 1.27, 1.65, -1 + i * 1.2);
    mk(det, VB(0.06, 0.06, 0.4), M.dk, s * 1.3, 1.5, -2.3); mk(det, VB(0.04, 0.22, 0.16), M.gl, s * 1.45, 1.55, -2.5);
  }
  mk(det, VB(2.1, 0.1, 0.5), M.m2, 0, 1.2, -3.2, -0.6);
  for (const s of [-1, 1]) mk(det, VB(0.25, 0.14, 0.1), M.lamp, s * 0.85, 1.42, -2.95, -0.9);
  mk(det, VB(1.2, 1.1, 0.08), M.m2, 0, 1.15, 3.28); mk(det, VB(0.08, 0.08, 0.3), M.steel, 0.4, 1.1, 3.38);
  mk(det, VB(1.6, 0.06, 0.9), M.m3, 0, 1.99, 1.4);
  const tur = new THREE.Group(); tur.position.set(0, 1.95, -0.4); root.add(tur); const tdet = new THREE.Group(); tur.add(tdet);
  mk(tur, VC(0.55, 0.6, 0.2, 16), M.m2, 0, 0.1, 0);
  mk(tur, VB(0.9, 0.48, 1.1), M.m, 0, 0.42, 0);
  mk(tdet, VB(0.36, 0.3, 0.3), M.steel, 0.3, 0.82, -0.2); mk(tdet, VB(0.3, 0.2, 0.04), M.gl, 0.3, 0.82, -0.36);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mk(tdet, VC(0.05, 0.05, 0.24, 6), M.dk, s * 0.5, 0.5 + i * 0.1, 0.2, -1.1, 0, s * 0.4);
  const bar = new THREE.Group(); bar.position.set(0, 0.4, -0.55); tur.add(bar);
  mk(bar, VC(0.05, 0.06, 1.8, 8), M.dk, 0, 0, -0.9, Math.PI / 2); mk(bar, VB(0.2, 0.22, 0.5), M.m2, 0, 0, 0);
  const muzzle = new THREE.Object3D(); muzzle.position.z = -1.8; bar.add(muzzle);
  mergeLocal(hull); mergeLocal(det); mergeLocal(tur); mergeLocal(tdet); mergeLocal(bar);
  root.scale.setScalar(VSCALE);
  return { root, turret: tur, barrel: bar, muzzle, wheels, details: [det, tdet] };
}

