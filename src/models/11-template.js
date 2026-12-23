/* ---------------- built once, copied after ----------------
   Their tanks, BMPs, trucks and the jets used to be put together from nothing every time one drove on (45-90 ms each, in the middle of
   play). The first of each kind and colour is kept as it was built; the rest are copies that share its geometry and materials, with
   their own moving parts (turret, barrel, wheels ...). Our K2, K808 and the helicopters do the same in their own files. */
function meshOnce(fn, when = null) {
  const T = new Map();
  return function (...a) {
    if (G.wsNoMerge || (when && !when(...a)) || a.some((x) => x && typeof x === 'object' && Object.values(x).some((v) => v && typeof v === 'object'))) return fn(...a);
    const key = JSON.stringify(a); let t = T.get(key); if (!t) { t = fn(...a); t.root.updateMatrixWorld(true); T.set(key, t); }
    const root = shipCopy(t.root), M = new Map(), A = [], B = []; t.root.traverse((o) => A.push(o)); root.traverse((o) => B.push(o)); A.forEach((o, i) => { M.set(o, B[i]); B[i].userData = Object.assign({}, o.userData); });
    const cp = (v) => (v && v.isObject3D ? M.get(v) || v : v && v.isVector3 ? v.clone() : Array.isArray(v) ? v.map(cp) : v && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cp(x)])) : v);
    for (const o of B) for (const k in o.userData) { const v = o.userData[k]; if (v && v.isObject3D && M.has(v)) o.userData[k] = M.get(v); }
    return cp(Object.assign({}, t));
  };
}
makeTankMesh = meshOnce(makeTankMesh, (c, apc, o) => !o || o.style !== 'ally'); makeBMPMesh = meshOnce(makeBMPMesh); makeK21Mesh = meshOnce(makeK21Mesh); makeTruckMesh = meshOnce(makeTruckMesh); makeJetMesh = meshOnce(makeJetMesh);
