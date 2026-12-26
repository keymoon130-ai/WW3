/* ---------------- view distance, fog by section, small-object cull, shadow box (9-4 step 5) ----------------
   The camera's far plane stays at 3000 m (as it always was). Past the line where the fog has hidden 99.9 % of anything
   (2.63 / density, VIEW.cull) small, low things (soldiers, vehicles, props) are simply not drawn: there they are fog-coloured specks
   on fog-coloured ground. Anything big or standing up into the sky (mountains, terrain, buildings, aircraft), instanced crowds and
   all sprites (flashes, smoke) are culled as before (frustum only), so silhouettes and far effects are untouched.
   (A first version also moved the far plane in and squeezed the depth of what lay past it into the last 15 % in front of it, per
   vertex. Long triangles — a road or a ground sheet hundreds of metres long — then had their depth bent between corners: the
   ground came out too near, drew over the foot of kerbs and flower beds and smeared. Taken out: the gain was the cull, not that.)
   Sections change the fog smoothly (S.view): thicker for ground fighting, thinner aboard a helicopter (by itself when the ride
   climbs; a mission can override it), a long look from a roof. The sun's shadow box follows the view, snapped to whole shadow
   texels so its edges do not crawl, and widens over the ground under a helicopter; whatever lies outside it casts nothing. */
const VIEW = { from: 0, to: 0, t: 1, dur: 1, cap: 0, kind: 'ground', man: null, air: false, airT: 0, cull: 3000, rc: null,
  box: 60, boxTo: 60, dist: 120, _L: v3(), _R: v3(), _U: v3(), _c: v3(), _d: v3(), _s: new THREE.Sphere() };
const VIEW_FMIN = 0.00088; /* thinner than this the fog line is past 3000 m */
function viewFarOf(d) { return clamp(2.63 / Math.max(d, 1e-5), 60, 3000); }
/* culling: past VIEW.cull (from the main camera) only the small and low go; big (radius 15 m+), tall (top 5 m+ over the ground under
   it), instanced and sprites are frustum-tested as three.js always did */
{ const r0 = renderer.render.bind(renderer); renderer.render = (sc, cam) => { const p = VIEW.rc; VIEW.rc = sc === scene ? cam : null; try { r0(sc, cam); } finally { VIEW.rc = p; } }; }
{ const F = THREE.Frustum.prototype, io = F.intersectsObject;
  F.intersectsObject = function (o) {
    if (o.userData.shOnly && this !== sun.shadow._frustum) return false; /* a shape that only casts (shProxy) */
    if (!io.call(this, o)) return false; if (VIEW.rc !== camera || o.isInstancedMesh || o.isBatchedMesh || o.isSprite) return true; /* only in a render through the main camera (not the gun's own camera, not other scenes) */
    const s = VIEW._s; if (o.boundingSphere !== undefined && o.boundingSphere) s.copy(o.boundingSphere).applyMatrix4(o.matrixWorld); else { const g = o.geometry; if (!g) return true; if (g.boundingSphere === null) g.computeBoundingSphere(); s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); }
    if (s.center.distanceTo(camera.position) - s.radius < VIEW.cull) return true;
    return s.radius >= 15 || s.center.y + s.radius - (G.groundAt ? G.groundAt(s.center.x, s.center.z) : 0) > 5; }; }

/* section presets, relative to the mission's own fog; a mission can give its own in env.views = { air: { fogD }, vista: ..., inside: { far } } */
function viewPreset(kind) {
  const e = G.env.fogD ?? 0.01, own = (G.env.views || {})[kind];
  if (own) return Object.assign({ fogD: e }, own);
  if (kind === 'air') return { fogD: clamp(e * 0.65, VIEW_FMIN, e) };
  if (kind === 'vista') return { fogD: clamp(e * 0.75, VIEW_FMIN, e) };
  if (kind === 'inside') return { fogD: e, far: 350 };
  return { fogD: e };
}
/* S.view('ground' | 'air' | 'vista' | 'inside' | { fogD, far }, seconds): ease into that section's fog and view distance.
   S.view('auto') hands back to the automatic choice (air while a ride is climbing, ground otherwise). */
function setView(k, dur = 4, man = true) {
  if (k === 'auto') { VIEW.man = null; k = VIEW.air ? airPreset() : 'ground'; man = false; }
  const p = typeof k === 'string' ? viewPreset(k) : Object.assign({ fogD: G.env.fogD ?? 0.01 }, k);
  if (man) VIEW.man = k; VIEW.kind = typeof k === 'string' ? k : 'custom';
  VIEW.from = scene.fog ? scene.fog.density : p.fogD; VIEW.to = Math.max(p.fogD, VIEW_FMIN); VIEW.t = 0; VIEW.dur = Math.max(dur, 0.01); VIEW.cap = p.far || 0;
}
/* a mission's override for the automatic helicopter view: G.viewAir = 'ground' | { fogD } | false (stay as it is) */
function airPreset() { return G.viewAir === undefined || G.viewAir === null ? 'air' : G.viewAir; }
/* applyEnv (mission start, S.env) sets the fog outright: that ends any easing and any section on top */
function viewReset() { VIEW.t = 1; VIEW.dur = 1; VIEW.man = null; VIEW.cap = 0; VIEW.kind = 'ground'; } /* the ride state (air) stays: a fog change in flight keeps the air view's shadow box */

function viewTick(dt) {
  if (!scene.fog) return;
  /* aboard something that has climbed (helicopter seat, Chinook ramp): the air view, unless the mission said otherwise */
  if (G.mode === 'play') { /* the ride state is kept up even under a mission's own section; it only switches the view when there is none */
    const h = P.ride ? camera.position.y - G.groundAt(camera.position.x, camera.position.z) : 0;
    VIEW.airT = clamp(VIEW.airT + (P.ride && h > 15 ? dt : -dt), -1, 1);
    if (!VIEW.air && VIEW.airT >= 1) { VIEW.air = true; const a = airPreset(); if (a !== false && !VIEW.man) setView(a, 6, false); }
    else if (VIEW.air && VIEW.airT <= -1) { VIEW.air = false; if (VIEW.kind !== 'ground' && !VIEW.man) setView('ground', 5, false); }
  }
  /* fog: written only while easing (log space), so a scene that sets scene.fog.density itself keeps it */
  if (VIEW.t < 1) { VIEW.t = Math.min(1, VIEW.t + dt / VIEW.dur); const k = smooth(VIEW.t);
    scene.fog.density = Math.exp(lerp(Math.log(VIEW.from), Math.log(VIEW.to), k)); }
  const d = scene.fog.density;
  for (const s of [PS.add, PS.norm]) s.mat.uniforms.fogDensity.value = d;
  /* the cull line: where this fog has hidden everything, or the section's own cap (indoors); the far plane itself stays 3000 m */
  VIEW.cull = Math.min(viewFarOf(d), VIEW.cap || 3000);

  /* shadow box: ±60 m round the camera on foot; aboard a climbing aircraft ±150 m over the ground ahead of the view */
  const sd = G.env.sunDir || [-0.4, 1, 0.3], L = VIEW._L.set(sd[0], sd[1], sd[2]).normalize();
  const camY = camera.position.y, gy = G.mode === 'play' ? G.groundAt(camera.position.x, camera.position.z) : 0, hgt = camY - gy, air = VIEW.air && !!P.ride && hgt > 15; /* the wide box only aboard (not on a roof) */
  VIEW.boxTo = air ? 150 : 60; VIEW.box = damp(VIEW.box, VIEW.boxTo, 1.5, dt); if (Math.abs(VIEW.box - VIEW.boxTo) < 0.05) VIEW.box = VIEW.boxTo;
  const c = VIEW._c.set(camera.position.x, air ? gy : 0, camera.position.z);
  if (air) { camera.getWorldDirection(VIEW._d); const fl = Math.hypot(VIEW._d.x, VIEW._d.z) || 1, ahead = Math.min(VIEW.box * 0.55, hgt * 1.2); c.x += VIEW._d.x / fl * ahead; c.z += VIEW._d.z / fl * ahead; }
  /* snap the centre to whole shadow texels across the light's view (along the light it does not matter) */
  const R = VIEW._R.set(0, 1, 0).cross(L); if (R.lengthSq() < 1e-6) R.set(1, 0, 0); R.normalize(); const U = VIEW._U.copy(L).cross(R).normalize();
  const tx = (2 * VIEW.box) / sun.shadow.mapSize.x, u = c.dot(R), v = c.dot(U);
  c.addScaledVector(R, Math.round(u / tx) * tx - u).addScaledVector(U, Math.round(v / tx) * tx - v);
  VIEW.dist = air ? Math.max(200, hgt + 160) : 120 + Math.max(0, hgt);
  const sc = sun.shadow.camera;
  if (sc.right !== VIEW.box || sc.far !== VIEW.dist + 280) { sc.left = sc.bottom = -VIEW.box; sc.right = sc.top = VIEW.box; sc.far = VIEW.dist + 280; sc.updateProjectionMatrix(); }
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(L, VIEW.dist);
  shadowLOD(air, c); pfTick();
  lateMerge();
}

/* shadow LOD: a soldier or a vehicle far off still drew every one of its parts into the shadow map (a soldier is a dozen meshes):
   on foot only those within ~34 m (high; ~24 m medium) plus their size cast; aboard an aircraft soldiers cast none (a few texels
   at that box) and vehicles cast over the whole box. Building-sized groups always cast. Each object's casting meshes are
   remembered when turned off and given back when it comes near again. */
/* the shadow map does not care what a part is made of: the merged parts of one rigid group (a hull, a turret) cast as one shape, for the sun's camera
   only (a tank was some thirty draws there). The shapes stand in a group of their own and follow their originals: nothing is added to the model
   itself, which other code reads part by part (first tried inside mergeLocal: the low-detail builder read the shape as a part and the mission never loaded) */
const SHP = new WeakMap(), SHPG = new WeakMap(), SHPM = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].map((side) => new THREE.MeshBasicMaterial({ side, colorWrite: false, depthWrite: false }));
function shRoot() {
  if (G.shRoot && G.shRoot.parent === G.world) return G.shRoot; const R = new THREE.Group(); R.userData.shSkip = true; R.matrixAutoUpdate = false; G.world.add(R); G.shRoot = R;
  R.updateMatrixWorld = function () { for (let i = R.children.length - 1; i >= 0; i--) { const p = R.children[i], q = p.shOf; if (q.o.parent !== G.world || q.L.some((c) => !c.visible || c.parent !== q.g)) { shUnproxy(q.o); i = Math.min(i, R.children.length); continue; }
    let v = true; for (let n = q.g; n && n !== G.world; n = n.parent) if (!n.visible) { v = false; break; } p.visible = v; if (v) { q.g.updateWorldMatrix(true, false); p.matrixWorld.copy(q.g.matrixWorld); } } };
  return R;
}
function shProxy(o) {
  const P = []; SHP.set(o, P); o.traverse((g) => { const by = {}; for (const c of g.children) if (c.isMesh && c.castShadow && c.visible && c.userData.merged && !c.isInstancedMesh && !c.isSkinnedMesh && !Array.isArray(c.material) && !c.customDepthMaterial && !c.material.alphaTest) (by[c.material.side] ||= []).push(c);
    for (const side in by) { const L = by[side]; if (L.length < 2) continue; const key = L.map((c) => c.geometry.uuid).join(); let e = SHPG.get(L[0].geometry);
      if (!e || e.key !== key) { let n = 0, k = 0; for (const c of L) n += (c.geometry.index || c.geometry.attributes.position).count; const pos = new Float32Array(n * 3), v = new THREE.Vector3();
        for (const c of L) { c.updateMatrix(); const a = c.geometry.attributes.position, ix = c.geometry.index, m = ix ? ix.count : a.count; for (let i = 0; i < m; i++) { v.fromBufferAttribute(a, ix ? ix.getX(i) : i).applyMatrix4(c.matrix); pos[k++] = v.x; pos[k++] = v.y; pos[k++] = v.z; } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.computeBoundingSphere(); SHPG.set(L[0].geometry, e = { key, geo }); }
      const p = new THREE.Mesh(e.geo, SHPM[side]); p.castShadow = true; p.matrixAutoUpdate = false; p.userData.shOnly = true; p.shOf = { o, g, L }; for (const c of L) c.castShadow = false; P.push(p); } });
  if (P.length) shRoot().add(...P);
}
function shUnproxy(o) { const P = SHP.get(o); if (!P) return; SHP.delete(o); for (const p of P) { if (p.parent) p.parent.remove(p); for (const c of p.shOf.L) c.castShadow = true; } }
const SHLOD = { v: new THREE.Vector3(), b: new THREE.Box3(), s: new THREE.Sphere() };
function shadowLOD(air, c) {
  if (!renderer.shadowMap.enabled || !G.world) return;
  const base = SET.quality === 'medium' ? 24 : 34, cam = camera.position;
  for (const o of G.world.children) { const u = o.userData; if (u.shSkip) continue;
    if (u.shR === undefined) { let any = false; o.traverse((m) => { if (m.isMesh && m.castShadow) any = true; }); if (!any || o.isInstancedMesh || o === G.staticRoot) { u.shSkip = true; continue; }
      o.updateMatrixWorld(true); SHLOD.b.setFromObject(o); if (SHLOD.b.isEmpty()) { u.shSkip = true; continue; } SHLOD.b.getBoundingSphere(SHLOD.s); o.getWorldPosition(SHLOD.v);
      u.shR = SHLOD.s.radius + SHLOD.s.center.distanceTo(SHLOD.v); if (u.shR > 40) { u.shSkip = true; continue; } u.shSt = 'on'; }
    const p = o.getWorldPosition ? SHLOD.v.setFromMatrixPosition(o.matrixWorld) : o.position, r = u.shR;
    let want; if (air) want = r >= 2 && Math.hypot(p.x - c.x, p.z - c.z) < VIEW.box * 1.4 + r; else { const d = p.distanceTo(cam), thr = base + 2.5 * r; want = u.shSt !== 'off' ? d < thr + 4 : d < thr; }
    const st = !want ? 'off' : air ? 'air' : 'on'; if (st === u.shSt) { if (st === 'on' && !SHP.has(o)) shProxy(o); continue; } u.shSt = st; shUnproxy(o);
    if (u.shM) { for (const m of u.shM) m.castShadow = true; u.shM = null; }
    if (st === 'off') { u.shM = []; o.traverse((m) => { if (m.isMesh && m.castShadow) { m.castShadow = false; u.shM.push(m); } }); }
    else if (st === 'air') { u.shM = []; const walk = (n, inS) => { inS = inS || (n !== o && n.userData.soldier); if (inS && n.isMesh && n.castShadow) { n.castShadow = false; u.shM.push(n); } for (const ch of n.children) walk(ch, inS); }; walk(o, false); } }
}

/* the one way to patch a material's shaders (onBeforeCompile): runs after any earlier patch and keys the program with both */
function shaderPatch(m, fn, key = 'patch') {
  const own = Object.prototype.hasOwnProperty, prev = own.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null, prevKey = own.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : null;
  m.onBeforeCompile = (s, r) => { if (prev) prev.call(m, s, r); fn(s, r); };
  m.customProgramCacheKey = () => (prevKey ? prevKey() : '') + '|' + key; m.needsUpdate = true; return m;
}

/* props a mission puts down after the map is built (sandbags, crates and the like added during play) landed in a fresh, unmerged
   static root: one draw each, twice with the shadow. Once that root has sat unchanged for two seconds it goes through the same
   merge the map did. Left alone if anything in it is not a plain mesh (instanced, skinned, multi-material, points, sprites). */
const LATEM = { n: 0, t: 0 };
function lateMerge() {
  const R = G.staticRoot; if (G.mode !== 'play' || !R || !R.parent) return; const n = R.children.length;
  if (n !== LATEM.n) { LATEM.n = n; LATEM.t = G.time; return; } if (n < 4 || G.time - LATEM.t < 2) return;
  let ok = true, meshes = 0; R.traverse((o) => { if (o.isInstancedMesh || o.isSkinnedMesh || o.isPoints || o.isSprite || o.isLine || (o.isMesh && (Array.isArray(o.material) || !o.geometry.attributes.normal))) ok = false; if (o.isMesh) meshes++; });
  LATEM.t = G.time + 1e9; /* tried: not again until the root changes */
  if (ok && meshes >= 4) { mergeStatic(); LATEM.n = G.staticRoot.children.length; }
}

/* what is too small to see is not drawn: a mesh whose whole size comes to under about a pixel and a half either way on the screen is taken off
   the camera's layer (not .visible, which its owner may be using), and put back as soon as it is bigger. A long map asks for the draw
   of every bolt a mile off otherwise. A tenth of the list a frame; the whole list at once when the zoom changes. A mission turns it on in
   its build: farCull(). Lights, glows, instanced sets and whatever is marked userData.keepFar are left alone */
function farCull() {
  const tok = G.token; let L = [], i = 0, tL = 0, f0 = 0; const c = new THREE.Vector3();
  const collect = () => { L = []; G.world.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled || o.userData.keepFar || o.userData.shOnly || Array.isArray(o.material) || o.material.isShaderMaterial || o.material.blending === THREE.AdditiveBlending || (o.layers.mask !== 1 && !o.userData.farOff)) return; L.push(o); }); };
  /* the list is up to 90 frames old: a thing taken out of the world since then (the bomb on the bench in front of the hands) has view coordinates
     now, reads as miles off and was switched off in our face. It is put back on the camera's layer and left alone */
  const inWorld = (o) => { while (o.parent) o = o.parent; return o === scene; };
  const test = (o) => { if (!inWorld(o)) { if (o.userData.farOff) { o.userData.farOff = false; o.layers.mask = 1; } return; } const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const e = o.matrixWorld.elements, s = g.boundingSphere; c.copy(s.center).applyMatrix4(o.matrixWorld);
    const k = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), r = s.radius * k, d = c.distanceTo(camera.position) - r, lim = f0 * (o.userData.farOff ? 0.0032 : 0.0028), off = d > 60 && r < d * lim;
    if (off !== !!o.userData.farOff) { o.userData.farOff = off; o.layers.mask = off ? 0 : 1; } };
  G.updaters.push(() => { if (G.token !== tok) return true; if (G.mode !== 'play') return; if ((tL -= 1) <= 0) { tL = 90; collect(); i = 0; }
    const f = Math.tan(camera.fov * Math.PI / 360); if (Math.abs(f - f0) > f0 * 0.06) { f0 = f; for (const o of L) test(o); return; } f0 = f;
    for (let n = Math.ceil(L.length / 10); n-- > 0 && L.length;) { i = (i + 1) % L.length; test(L[i]); } });
}
