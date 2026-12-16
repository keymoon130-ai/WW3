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
}

/* the one way to patch a material's shaders (onBeforeCompile): runs after any earlier patch and keys the program with both */
function shaderPatch(m, fn, key = 'patch') {
  const own = Object.prototype.hasOwnProperty, prev = own.call(m, 'onBeforeCompile') ? m.onBeforeCompile : null, prevKey = own.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : null;
  m.onBeforeCompile = (s, r) => { if (prev) prev.call(m, s, r); fn(s, r); };
  m.customProgramCacheKey = () => (prevKey ? prevKey() : '') + '|' + key; m.needsUpdate = true; return m;
}
