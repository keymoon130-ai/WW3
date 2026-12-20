/* ---------------- external models (GLB) ----------------
   Models made outside the code (src/assets/*.glb, compressed with meshopt, textures KTX2 — see tools/assets.mjs) are served beside
   the page from assets/ under a content-hash name (window.__ASSETS: name → URL, written by build.py) and cached by the browser for a
   year, so a mission's models download once and the next start reads them from the cache. (window.__ASSET_BASE: another host for
   them; the test tools set it, a file:// page cannot fetch files.)
   startMission loads what the mission needs (ASSET_COMMON + its own `assets: [...]`) under the loading screen, with a progress bar.
   Nothing ever waits on them: a file that fails, stalls or is missing (the artifact build has none) is simply not there, and every
   builder that asks for a model (assetMeshes) gets null and builds its code model as before.
   A loaded model is kept as plain meshes in its code model's frame (ASSET_DEFS fit), its attributes unpacked to float position /
   normal / uv: the same shape as the code parts, so mergeLocal, bgTemplate, bzFreeze and the workshop treat them alike. */
const ASSET_DEFS = {
  /* name: { fit: [x, y, z, rx, ry, rz, scale] from the file into the code model's frame, credit: [title, author, url, licence] or null }
     A glTF material named after a key the caller passes (assetMeshes' mats) takes the caller's material instead of its own: the
     game's own procedural materials on an untextured model, no texture download at all. */
  k2_tp: { fit: [0, 0, 0, 0, 0, 0, 1], credit: null }, /* the ROK rifle a soldier carries. For now a stand-in made from the code
     model itself (tools/assets.mjs standin), the same shape, to prove the pipeline; the real model replaces the file */
};
const ASSET_COMMON = ['k2_tp']; /* every mission has ROK soldiers */
const ASSET_STALL = 8000, ASSET_LIMIT = 20000; /* ms: one file without progress, the whole set */
const ASSETS = { got: {}, fail: {}, loader: null, ms: 0 };
function assetLoader() {
  if (ASSETS.loader) return ASSETS.loader;
  const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
  try { l.setKTX2Loader(new KTX2Loader().setTranscoderPath((window.__ASSET_BASE || '') + (window.__BASIS || 'assets/')).detectSupport(renderer)); } catch (e) {}
  return (ASSETS.loader = l);
}
function missionAssets(m) { return [...new Set([...ASSET_COMMON, ...(m.assets || [])])]; }
/* load the named models (those not loaded or failed before); resolves when all are in or given up on, never rejects */
function loadAssets(names, onProg) {
  const urls = window.__ASSETS || {}, todo = names.filter((n) => urls[n] && ASSET_DEFS[n] && !ASSETS.got[n] && !ASSETS.fail[n]);
  if (!todo.length) { if (onProg) onProg(1); return Promise.resolve(); }
  const t0 = performance.now(), prog = {}, tick = () => { if (onProg) onProg(todo.reduce((s, n) => s + (prog[n] || 0), 0) / todo.length); };
  const one = (n) => new Promise((res) => {
    let done = false, stall = 0;
    const fin = (g, err) => { if (done) return; done = true; clearTimeout(stall); prog[n] = 1; tick();
      if (g) { try { ASSETS.got[n] = assetPrep(n, g); } catch (e) { err = e; } }
      if (!ASSETS.got[n]) { ASSETS.fail[n] = String(err && err.message || err || 'failed'); (window.__assetErr ||= []).push(n + ': ' + ASSETS.fail[n]); console.warn('asset', n, ASSETS.fail[n], '(code model used)'); }
      res(); };
    const arm = () => { clearTimeout(stall); stall = setTimeout(() => fin(null, 'stalled'), ASSET_STALL); };
    arm();
    try { assetLoader().load((window.__ASSET_BASE || '') + urls[n], (g) => fin(g), (e) => { if (e.total) prog[n] = e.loaded / e.total * 0.95; arm(); tick(); }, (e) => fin(null, e)); }
    catch (e) { fin(null, e); }
  });
  const all = Promise.all(todo.map(one));
  return Promise.race([all, new Promise((r) => setTimeout(r, ASSET_LIMIT))]).then(() => {
    for (const n of todo) if (!ASSETS.got[n] && !ASSETS.fail[n]) { ASSETS.fail[n] = 'over the time limit'; (window.__assetErr ||= []).push(n + ': over the time limit'); }
    ASSETS.ms = Math.round(performance.now() - t0); if (onProg) onProg(1); });
}
/* unpack one glTF primitive into a float position / normal / uv geometry in the code model's frame */
function assetGeo(src, M) {
  const g = new THREE.BufferGeometry(), A = (name, k) => { const a = src.attributes[name]; if (!a) return null; const n = a.count, out = new Float32Array(n * k);
    for (let i = 0; i < n; i++) { out[i * k] = a.getX(i); if (k > 1) out[i * k + 1] = a.getY(i); if (k > 2) out[i * k + 2] = a.getZ(i); } return new THREE.BufferAttribute(out, k); };
  g.setAttribute('position', A('position', 3)); const nr = A('normal', 3); if (nr) g.setAttribute('normal', nr);
  g.setAttribute('uv', A('uv', 2) || new THREE.BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
  if (src.index) g.setIndex(Array.from(src.index.array));
  g.applyMatrix4(M); if (!nr) g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
function assetPrep(n, gltf) {
  const D = ASSET_DEFS[n], f = D.fit, fit = new THREE.Matrix4().compose(v3(f[0], f[1], f[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(f[3], f[4], f[5])), v3(f[6], f[6], f[6]));
  const root = gltf.scene; root.updateMatrixWorld(true); const parts = [], M = new THREE.Matrix4();
  root.traverse((c) => { if (!c.isMesh || c.isSkinnedMesh) return; M.multiplyMatrices(fit, c.matrixWorld);
    parts.push({ geo: assetGeo(c.geometry, M), mat: c.material, name: c.material && c.material.name || '' }); });
  if (!parts.length) throw new Error('no meshes');
  return { parts, anims: gltf.animations || [] };
}
/* the model's meshes (shared geometry, new Mesh each call), or null if it is not loaded: the caller then builds its code model.
   mats: { glTF material name: material } swaps in the caller's own materials */
function assetMeshes(n, mats = {}) {
  const A = ASSETS.got[n]; if (!A) return null; A.uses = (A.uses || 0) + 1;
  return A.parts.map((p) => { const me = new THREE.Mesh(p.geo, mats[p.name] || p.mat); me.castShadow = true; me.receiveShadow = true; me.userData.asset = n; return me; });
}
/* every material of a loaded model, for warmShaders to compile before it first appears */
function assetWarm() { const out = []; for (const n in ASSETS.got) for (const p of ASSETS.got[n].parts) out.push(new THREE.Mesh(p.geo, p.mat)); return out; }
