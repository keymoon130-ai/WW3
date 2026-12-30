/* ---------------- background troops (BgTroop) ----------------
   Infantry for scale: hundreds of men advancing, holding a line, firing up a street, with no AI at all. Not Actors and nothing to do
   with drones. Every man of one look is one instance of a body baked from the real soldier model (port arms, rifle held across the
   chest); each part of that body is one InstancedMesh, so 300 men are a dozen or so draw calls.
   The legs move in the vertex shader: every vertex knows its joint (hips, left/right thigh, left/right shin, torso) and the shader
   turns it round that joint's pivot from four numbers per man — gait phase, gait weight, run, crouch — with the same angles the full
   soldier rig uses (poseSoldier), so a background man and an Actor walk alike. The phase runs with the distance actually covered
   (one stride cycle per 4 leg-lengths × sin(swing)), so the feet do not slide, and every man has his own phase, cadence and speed.
   Movement: each man has his own place in the group, eases into his speed and out of it, swings round turns in an arc (never a turn
   on the spot), keeps out of walls (moveCircle), follows the ground. At a point he can drop to a knee and fire for show (flash,
   tracer, sound) at a given place or past the private.
   Close up he becomes a real soldier: inside o.handoff m (enemies 55, ours 35 by default) he is swapped, where he stands and at his speed, for
   a set-piece Actor (03b-actor-tiers.js) that runs the rest of his route. He can die: the private's rounds (hitscan) and explosions
   kill him and he falls; the body stays until it is out of sight. */
const BG = { tok: -1, batches: new Map(), troops: [], groups: [], tpl: new Map(), hand: 0, snd: 0, sndT: 0, _p: v3(), _q: v3(), _m: new THREE.Matrix4(), _qt: new THREE.Quaternion(), _e: new THREE.Euler(0, 0, 0, 'YXZ'), _s: v3(1, 1, 1), up: v3(0, 1, 0) };
const BG_GLSL_DECL = `attribute float aBone; attribute vec4 iA; attribute vec4 iB; uniform vec3 bgHipL; uniform vec3 bgHipR; uniform vec3 bgKneeL; uniform vec3 bgKneeR; uniform vec3 bgTorso;
vec3 bgRX(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
vec3 bgRY(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
/* joint angles from (phase, gait weight, crouch, run): the poseSoldier numbers */
void bgAngles(out float tL, out float tR, out float kL, out float kR, out float hy, out float lean) {
  float ph = iA.x, mv = iA.y, cr = iA.z, run = iB.z, sn = sin(ph), cs = cos(ph);
  float amp = mix(0.42, 0.75, run) * mv * (1.0 - cr * 0.35);
  tL = amp * sn; tR = -amp * sn;
  float kk = mv * mix(0.55, 1.15, run); kL = -(0.08 + kk * max(0.0, cs)); kR = -(0.08 + kk * max(0.0, -cs));
  hy = 0.95 - mv * abs(sn) * 0.03;
  tL = mix(tL, mix(1.45, 0.75 + tL * 0.8, mv), cr); tR = mix(tR, mix(0.12, 0.75 + tR * 0.8, mv), cr);
  kL = mix(kL, mix(-1.5, -1.15 + min(0.0, kL + 0.08) * 0.5, mv), cr); kR = mix(kR, mix(-1.7, -1.15 + min(0.0, kR + 0.08) * 0.5, mv), cr);
  hy = mix(hy, mix(0.6, 0.72, mv), cr);
  lean = -(0.08 * mv + 0.25 * run) - cr * 0.12 * mv + iA.w;
}
vec3 bgPose(vec3 p, float isN) {
  float tL, tR, kL, kR, hy, lean; bgAngles(tL, tR, kL, kR, hy, lean);
  float b = aBone; float pv = 1.0 - isN; /* normals turn, they do not move */
  if (b > 2.5 && b < 3.5) p = bgRX(p - bgKneeL * pv, kL) + bgKneeL * pv;
  if (b > 3.5 && b < 4.5) p = bgRX(p - bgKneeR * pv, kR) + bgKneeR * pv;
  if ((b > 0.5 && b < 1.5) || (b > 2.5 && b < 3.5)) p = bgRX(p - bgHipL * pv, tL) + bgHipL * pv;
  if ((b > 1.5 && b < 2.5) || (b > 3.5 && b < 4.5)) p = bgRX(p - bgHipR * pv, tR) + bgHipR * pv;
  if (b > 4.5) { p = bgRY(bgRX(p - bgTorso * pv, lean), iB.y) + bgTorso * pv; }
  p.y += (hy - 0.95) * pv;
  /* falling: the whole man goes over round his feet, back (iB.x > 0) or forward (< 0) */
  float f = iB.x; if (abs(f) > 0.001) { p = bgRX(p, f * 1.5); p.y += abs(f) * 0.12 * pv; }
  return p;
}`;
/* the shader patch, for the body material and for its shadow (depth) material */
function bgPatch(m, U) {
  return shaderPatch(m, (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + BG_GLSL_DECL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = bgPose(transformed, 0.0);');
    if (sh.vertexShader.includes('#include <beginnormal_vertex>')) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(bgPose(objectNormal, 1.0));'); }, 'bgTroop');
}
/* one look (style + rifle) baked once a mission: the soldier model posed at port arms, legs straight, then every mesh in root space
   with the joint it hangs from; everything but the see-through insignia kept, face included */
function bgTemplate(style, ak, v = 0, o = {}) {
  const arm = o.armband ?? style.startsWith('enemy'), key = style + (ak ? '|ak' : '') + '|' + v + (arm ? '|a' : '') + (o.heavy ? '|h' : '') + (o.lite ? '|l' : '') + (o.aim ? '|aim' : ''); let t = BG.tpl.get(key); if (t && t.tok === G.token) return t;
  const bf = randomFace(faceKind(style)), m = buildSoldierMesh(style, { _tpl: true, raw: true, skin: FTONE[bf.tone], lite: !!o.lite, armband: arm, ak, heavy: !!o.heavy });
  if (!o.lite) soldierFace(m, bf, true); /* (lite: far Actors, no face or small kit) */ /* a real face (nose, brows, eyes, jaw), one per look variant */
  for (let i = 0; i < 6; i++) poseSoldier(m, o.aim ? { moving: false, speed: 0, crouch: 0, aim: 1, walk: 0, pitch: 0 } : { moving: true, speed: 3, crouch: 0, aim: 0, walk: 0, pitch: 0 }, 1); /* aim: rifle at the shoulder (far Actors in a fight) */
  for (const g of [m.legL, m.legR, m.kneeL, m.kneeR, m.torso]) g.rotation.set(0, 0, 0); m.hips.position.y = 0.95; m.root.updateMatrixWorld(true);
  const wp = (o) => o.getWorldPosition(v3()), det = new Set(o.lite ? m.det : []);
  const U = { bgHipL: { value: wp(m.legL) }, bgHipR: { value: wp(m.legR) }, bgKneeL: { value: wp(m.kneeL) }, bgKneeR: { value: wp(m.kneeR) }, bgTorso: { value: wp(m.torso) } };
  const by = new Map();
  m.root.traverse((c) => { if (!c.isMesh || det.has(c) || c.material.transparent) return;
    let b = 0; for (let p = c.parent; p; p = p.parent) { if (p === m.kneeL) { b = 3; break; } if (p === m.kneeR) { b = 4; break; } if (p === m.legL) { b = 1; break; } if (p === m.legR) { b = 2; break; } if (p === m.torso) { b = 5; break; } }
    const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.clearGroups(); g.applyMatrix4(c.matrixWorld);
    /* everything of one plain colour goes together, its colour (and the shade of its folds) in the vertices: three or four draws a look */
    const pl = solIsPlain(c.material), mt = pl ? mat('bgPlain', { rough: 0.85 }) : c.material, k = mt.uuid; if (pl) { mt.vertexColors = true; mt.envMapIntensity = 0.55; mt.userData.hgDone = true; } if (!by.has(k)) by.set(k, { m: mt, g: [], b: [], c: [] }); const e = by.get(k); e.g.push(g); e.b.push(b);
    { const n = g.attributes.position.count, gc = g.attributes.color, q = new Float32Array(n * 3), t = c.material.color; for (let i = 0; i < n; i++) for (let z = 0; z < 3; z++) q[i * 3 + z] = (gc ? gc.array[i * 3 + z] : 1) * (pl ? [t.r, t.g, t.b][z] : 1); e.c.push(q); } });
  const parts = [];
  for (const { m: mt, g, b, c } of by.values()) { const geo = concatGeos(g); { const q = new Float32Array(geo.attributes.position.count * 3); let o = 0; for (const x of c) { q.set(x, o); o += x.length; } geo.setAttribute('color', new THREE.BufferAttribute(q, 3)); } const n = geo.attributes.position.count, ab = new Float32Array(n); let o = 0; g.forEach((gg, i) => { ab.fill(b[i], o, o + gg.attributes.position.count); o += gg.attributes.position.count; });
    geo.setAttribute('aBone', new THREE.BufferAttribute(ab, 1)); const mm = bgPatch(mt.clone(), U); const dm = bgPatch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), U); parts.push({ geos: BG_CELL.map((q) => (q ? bgCoarse(geo, q) : geo)), mat: mm, depth: dm }); }
  const mz = m.muzzle ? wp(m.muzzle) : v3(0.06, 1.3, -0.9);
  t = { tok: G.token, parts, muzzle: mz, U }; BG.tpl.set(key, t); return t;
}
/* the same body for a man who is small on the screen: corners closer together than a cell are drawn together to one point (only within one joint and
   one facing, so thin things such as a barrel keep their sides), and the triangles that vanish are dropped. Every corner left keeps its own
   colour, cloth and normal: nothing but relief smaller than a pixel goes */
function bgCoarse(geo, cell) {
  const P0 = geo.attributes.position.array, N0 = geo.attributes.normal.array, B0 = geo.attributes.aBone.array, n = P0.length / 3, id = new Int32Array(n), key = new Map(), sum = [];
  for (let i = 0; i < n; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2], nx = N0[i * 3], ny = N0[i * 3 + 1], nz = N0[i * 3 + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    const f = ax >= ay && ax >= az ? (nx > 0 ? 0 : 1) : ay >= az ? (ny > 0 ? 2 : 3) : nz > 0 ? 4 : 5, k = Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell) + ',' + f + ',' + B0[i];
    let c = key.get(k); if (c === undefined) { c = sum.length; key.set(k, c); sum.push([0, 0, 0, 0]); } id[i] = c; const q = sum[c]; q[0] += x; q[1] += y; q[2] += z; q[3]++; }
  const keep = [], seen = new Set(); for (let i = 0; i < n; i += 3) { const a = id[i], b = id[i + 1], c = id[i + 2]; if (a === b || b === c || a === c) continue;
    const lo = Math.min(a, b, c), r = lo === a ? [a, b, c] : lo === b ? [b, c, a] : [c, a, b], k = r.join(); if (seen.has(k)) continue; seen.add(k); keep.push(i, i + 1, i + 2); }
  const out = new THREE.BufferGeometry(); for (const name in geo.attributes) { const A = geo.attributes[name], z = A.itemSize, q = new Float32Array(keep.length * z);
    keep.forEach((i, j) => { if (name === 'position') { const c = sum[id[i]]; q[j * 3] = c[0] / c[3]; q[j * 3 + 1] = c[1] / c[3]; q[j * 3 + 2] = c[2] / c[3]; } else for (let e = 0; e < z; e++) q[j * z + e] = A.array[i * z + e]; }); out.setAttribute(name, new THREE.BufferAttribute(q, z)); }
  out.computeBoundingSphere(); return out;
}
const BG_CELL = [0, 0.04, 0.09]; /* metres; a level is used where its cell is under 0.6 of a pixel */
/* the instanced meshes of one look: grow by doubling (rebuilt, rare). b.im / iA / iB hold every man by slot; what is drawn is packed from them each frame (bgPack) */
function bgBatch(style, ak, v = 0, o = {}) {
  const arm = o.armband ?? style.startsWith('enemy'), key = style + (ak ? '|ak' : '') + '|' + v + (arm ? '|a' : '') + (o.heavy ? '|h' : '') + (o.lite ? '|l' : '') + (o.aim ? '|aim' : ''); let b = BG.batches.get(key); if (b) return b;
  b = { key, lite: !!o.lite, tpl: bgTemplate(style, ak, v, o), cap: 0, n: 0, free: [], meshes: [], dirty: false }; BG.batches.set(key, b); bgGrow(b, 64); return b;
}
function bgGrow(b, cap) {
  const im = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16), iA = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), iB = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
  if (b.im) { im.array.set(b.im.array); iA.array.set(b.iA.array); iB.array.set(b.iB.array); } for (const me of b.meshes) G.world.remove(me);
  im.setUsage(THREE.DynamicDrawUsage); iA.setUsage(THREE.DynamicDrawUsage); iB.setUsage(THREE.DynamicDrawUsage);
  b.lv = BG_CELL.map(() => { const q = [16, 4, 4].map((z) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * z), z); a.setUsage(THREE.DynamicDrawUsage); return a; }); return { im: q[0], iA: q[1], iB: q[2], n: 0, meshes: [] }; });
  b.meshes = b.lv.flatMap((V, l) => b.tpl.parts.map((p) => { const geo = p.geos[l].clone(); geo.setAttribute('iA', V.iA); geo.setAttribute('iB', V.iB); const me = new THREE.InstancedMesh(geo, p.mat, cap); me.instanceMatrix = V.im; V.meshes.push(me); me.customDepthMaterial = p.depth;
    me.frustumCulled = false; me.castShadow = !b.lite; /* far Actors are past the shadow distance already */ me.receiveShadow = true; me.count = 0; me.userData.bgTroop = true; me.visible = false; G.world.add(me); return me; }));
  for (let i = b.cap; i < cap; i++) im.array.set([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -999, 0, 1], i * 16); /* unused: shrunk away under the map */
  b.im = im; b.iA = iA; b.iB = iB; b.cap = cap; (G.noAO ||= []).push(...b.meshes); /* the AO pass would draw them unbent */
}
function bgSlot(b) { b.live = (b.live || 0) + 1; if (b.free.length) return b.free.pop(); if (b.n >= b.cap) bgGrow(b, b.cap * 2); return b.n++; }
function bgFreeSlot(b, s) { if (--b.live < 0) b.live = 0; b.im.array.fill(0, s * 16, s * 16 + 16); b.im.array[s * 16 + 13] = -999; b.im.array[s * 16 + 15] = 1; b.free.push(s); b.dirty = true; }
/* right before the picture: every man in view goes to the body his size on the screen asks for (so a scope or the binoculars bring the whole one back at once);
   men out of view are left out, unless near enough to throw a shadow into it. cam: another camera's picture (nobody is left out) */
const BGV = { f: new THREE.Frustum(), m: new THREE.Matrix4(), s: new THREE.Sphere(v3(), 2.4) };
function bgPack(cam) {
  if (BG.tok !== G.token || G.loading) return; const C = cam || camera; C.updateMatrixWorld(); BGV.f.setFromProjectionMatrix(BGV.m.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse));
  const e = C.matrixWorld.elements, cx = e[12], cy = e[13], cz = e[14], px = canvas.height * 0.5 * C.projectionMatrix.elements[5], sh = VIEW.box * 1.6, D1 = px * BG_CELL[1] / 0.6, D2 = px * BG_CELL[2] / 0.6;
  for (const b of BG.batches.values()) { const L = b.lv; for (const V of L) V.n = 0;
    if (b.live > 0) { const M = b.im.array, A = b.iA.array, B = b.iB.array, all = !!cam || window.__noCull;
      for (let s = 0; s < b.n; s++) { const o = s * 16, y = M[o + 13]; if (y === -999 || (!M[o] && !M[o + 2])) continue; const dx = M[o + 12] - cx, dy = y - cy, dz = M[o + 14] - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (!all && (b.lite || d > sh)) { BGV.s.center.set(M[o + 12], y + 0.9, M[o + 14]); if (!BGV.f.intersectsSphere(BGV.s)) continue; }
        const V = L[window.__noInst2 || d < D1 ? 0 : d < D2 ? 1 : 2], k = V.n++; for (let i = 0; i < 16; i++) V.im.array[k * 16 + i] = M[o + i]; for (let i = 0; i < 4; i++) { V.iA.array[k * 4 + i] = A[s * 4 + i]; V.iB.array[k * 4 + i] = B[s * 4 + i]; } } }
    for (const V of L) { for (const me of V.meshes) { me.visible = V.n > 0; me.count = V.n; } if (V.n) V.im.needsUpdate = V.iA.needsUpdate = V.iB.needsUpdate = true; } }
}
function bgReset() { if (BG.tok === G.token) return; BG.tok = G.token; BG.batches = new Map(); BG.troops = []; BG.groups = []; BG.tpl = new Map();
  G.updaters.push((dt) => { if (BG.tok !== G.token) return true; bgTick(dt); }); }

/* S.bgTroops: a body of men. o: { team 'enemy'|'ally', style, ak, n, at: [x, z], spread (m), yaw, path: [[x, z, { run, wait, crouch,
   fire: [x, y, z] | 'player', end: 'hold' | 'remove' }], ...], walk / run (m/s, each man ±10 %), delay: [a, b] s per man, loop,
   handoff (m, 0 = never; enemies 55 by default), onHand(actor) }. Returns { men, alive(), kill(k), remove() } */
function bgTroops(o = {}) {
  bgReset(); const team = o.team || 'enemy', style = o.style || (team === 'enemy' ? foeStyle() : (G.allyStyle || 'rok')), bs = [0, 1, 2].map((v) => bgBatch(style, !!o.ak || style === 'kpa', v)); /* three faces per look, mixed through the body of men */
  const pts = (o.path || []).map((p) => (Array.isArray(p) ? Object.assign({ x: p[0], z: p[1] }, p[2] || {}) : p)), n = o.n || 10, sp = o.spread ?? 2.2;
  const [cx, cz] = o.at || (pts[0] ? [pts[0].x, pts[0].z] : [P.pos.x, P.pos.z]); const men = [];
  const gr = { men, o, team, alive() { return men.filter((t) => t.alive); }, kill(k) { bgKill(men[k]); }, remove() { men.forEach((t) => bgDrop(t)); } };
  for (let k = 0; k < n; k++) { const ang = k * 2.39996, r = k ? sp * Math.sqrt(k) * 0.62 : 0, ox = Math.cos(ang) * r, oz = Math.sin(ang) * r;
    let x = cx + ox, z = cz + oz, y = floorAt(x, z, G.groundAt(x, z) + 0.3);
    { const q = v3(x, y, z); for (let i = 0; i < 3; i++) moveCircle(q, 0, 0, 0.32, y, 1.7); x = q.x; z = q.z; } /* never placed inside a wall or a wreck: out to its edge */
    const b = bs[k % 3]; const t = { b, slot: bgSlot(b), team, gr, p: v3(x, y, z), yaw: o.yaw ?? (pts[0] ? Math.atan2(-(pts[0].x - x), -(pts[0].z - z)) : 0), sp: 0, ph: rand(0, TAU), mv: 0, run: 0, cr: o.crouch ? 1 : 0, lean: 0, tw: 0,
      fall: 0, fdir: 1, alive: true, deadT: 0, i: 0, ox: ox + rand(-0.4, 0.4), oz: oz + rand(-0.4, 0.4), waitT: 0, delay: rand(...(o.delay || [0, 0.8])) + k * 0.05,
      walk: (o.walk || 2.3) * rand(0.9, 1.1), runSp: (o.run || 4.9) * rand(0.9, 1.1), cad: rand(0.94, 1.06), fireT: rand(0.4, 2.5), burst: 0, breath: rand(0, TAU), yv: 0, hp: 1 };
    men.push(t); BG.troops.push(t); bgWrite(t); }
  gr.pts = pts; BG.groups.push(gr); return gr;
}
/* one man's instance data: matrix (place, heading) and the four joint numbers */
function bgWrite(t) {
  const b = t.b, s = t.slot; BG._qt.setFromAxisAngle(BG.up, t.yaw); BG._m.compose(t.p, BG._qt, BG._s); BG._m.toArray(b.im.array, s * 16);
  const A = b.iA.array, B = b.iB.array; A[s * 4] = t.ph; A[s * 4 + 1] = t.mv; A[s * 4 + 2] = t.cr; A[s * 4 + 3] = t.lean; B[s * 4] = t.fall * t.fdir; B[s * 4 + 1] = t.tw; B[s * 4 + 2] = t.run; B[s * 4 + 3] = 0; b.dirty = true;
}
function bgDrop(t) { if (t.gone) return; t.gone = true; t.alive = false; bgFreeSlot(t.b, t.slot); }
function bgKill(t, dir) { if (!t || !t.alive) return; if (BZ.list.length) bzKilled(t); t.alive = false; t.deadT = 0; t.fdir = dir ?? (Math.random() < 0.65 ? 1 : -1); }
/* the muzzle of a man in the world (the rifle's muzzle in the template, turned and lowered with him) */
function bgMuzzle(t, out) { const m = t.b.tpl.muzzle, c = Math.cos(t.yaw), s = Math.sin(t.yaw); const drop = (0.95 - lerp(0.95, 0.6, t.cr)); return out.set(t.p.x + m.x * c + m.z * s, t.p.y + m.y - drop, t.p.z - m.x * s + m.z * c); }
function bgFire(t, w, dt) { if (truceOn()) return;
  if ((t.fireT -= dt) > 0) return; if (t.cr > 0.6) { t.fireT = 0.05; return; } /* not up yet */ const fresh = !(t.burst > 0); t.burst = t.burst > 0 ? t.burst - 1 : randi(2, 5); t.fireT = t.burst > 0 ? rand(0.11, 0.16) : rand(1.3, 3.2);
  let tx, ty, tz; const f = w.fire;
  /* a new burst at a point: aimed at a man of the other side near that point, if there is one in the background; now and then the
     burst drops him (o.killP a burst, 6 % by default), so both sides lose men out there */
  if (fresh) { t.tgt = Array.isArray(f) ? bgFoeNear(t, f, 30) : null; t.killNow = !!t.tgt && Math.random() < (t.gr.o.killP ?? 0.06); }
  if (t.tgt && !t.tgt.alive) t.tgt = null;
  if (t.tgt) { tx = t.tgt.p.x + rand(-0.6, 0.6); ty = t.tgt.p.y + rand(0.6, 1.5) * (1 - t.tgt.cr * 0.4); tz = t.tgt.p.z + rand(-0.6, 0.6); }
  else if (Array.isArray(f)) { tx = f[0] + rand(-4, 4); ty = f[1] + rand(0, 2.5); tz = f[2] + rand(-4, 4); } else { const a = rand(0, TAU), r = rand(3, 8); tx = P.pos.x + Math.cos(a) * r; ty = P.pos.y + rand(0.5, 4); tz = P.pos.z + Math.sin(a) * r; }
  const want = Math.atan2(-(tx - t.p.x), -(tz - t.p.z)); t.yaw += clamp(angDiff(t.yaw, want), -0.5, 0.5);
  const mz = bgMuzzle(t, BG._p), dc = mz.distanceToSquared(camera.position);
  if (dc > 220 * 220 && Math.random() < 0.5) return; /* far off, every other round is enough to read as fire (spares the tracer pool) */
  const hit = showShot(mz, BG._q.set(tx, ty, tz), t.team === 'enemy' ? [0.6, 1, 0.5] : [1, 0.75, 0.4]); if (!hit) return; /* no line: not fired */
  if (hit === true && t.killNow && t.tgt) { const v = t.tgt, dir = Math.sign((v.p.x - t.p.x) * Math.sin(v.yaw) + (v.p.z - t.p.z) * Math.cos(v.yaw)) || 1; t.killNow = false;
    setGameTimeout(() => { if (v.act) { if (v.alive) v.act.hurt(999, null); } else bgKill(v, dir); }, Math.sqrt(mz.distanceToSquared(v.p)) / 380 + 0.05); }
  const d = BG._q.set(tx - mz.x, ty - mz.y, tz - mz.z).normalize();
  if (dc < 140 * 140) FX.muzzle(mz, d, 0.7);
  if (dc < 240 * 240 && BG.snd < 14) { BG.snd++; SFX.shot(t.team === 'enemy' ? 'enemy' : 'rifle', mz.clone()); } /* at most 14 reports a second from the whole background */
}
/* a background man of the other side within r of point f (a few dozen looked at, from a random start) */
function bgFoeNear(t, f, r) {
  const L = BG.troops, n = L.length; if (!n) return null; let best = null, bd = r * r; const s0 = randi(0, n - 1);
  for (let i = 0; i < Math.min(n, 60); i++) { const u = L[(s0 + i) % n]; if (!u.alive || u.gone || u.team === t.team) continue; const dx = u.p.x - f[0], dz = u.p.z - f[2], d = dx * dx + dz * dz; if (d < bd) { bd = d; best = u; } }
  if (!best) for (const a of G.actors) { /* no background man there: a set-piece soldier of theirs (scripted, not yet in the private's fight) */
    if (!a.alive || a.tier !== 'scripted' || a.team === t.team || a.team === 'civ') continue; const dx = a.pos.x - f[0], dz = a.pos.z - f[2], d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = { p: a.pos, act: a, get alive() { return a.alive && a.tier === 'scripted'; }, get cr() { return a.crouch || 0; }, get yaw() { return a.yaw; } }; } }
  return best;
}
function bgTick(dt) {
  if (!BG.troops.length) return; if ((BG.sndT += dt) > 1) { BG.sndT = 0; BG.snd = 0; } BG.hand = 0;
  const L = BG.troops;
  /* shadows: an instanced batch is drawn whole into the shadow map (every man, even 250 m off), so a batch casts only while one of
     its men (or a body) stands in the shadow box round the camera (light-space square, VIEW in 07b-view.js) */
  const sc = sun.target.position, sR = VIEW._R, sU = VIEW._U, sb = VIEW.box + 4, su0 = sc.dot(sR), sv0 = sc.dot(sU);
  for (const b of BG.batches.values()) b.shN = false;
  for (let k = L.length - 1; k >= 0; k--) { const t = L[k]; if (t.gone) { L.splice(k, 1); continue; }
    if (!t.b.shN && Math.abs(t.p.dot(sR) - su0) < sb && Math.abs(t.p.dot(sU) - sv0) < sb) t.b.shN = true;
    if (!t.alive) { /* falling, then lying still until nobody is looking */
      t.deadT += dt; if (t.fall < 1) { t.fall = Math.min(1, t.fall + dt * (0.8 + t.fall * 3.2)); t.mv = Math.max(0, t.mv - dt * 4); t.sp = Math.max(0, t.sp - dt * 6); moveCircle(t.p, -Math.sin(t.yaw) * t.sp * dt, -Math.cos(t.yaw) * t.sp * dt, 0.3, t.p.y, 1.7, 0.1); bgWrite(t); }
      else if (!t.zb && t.deadT > 40 && hiddenFromView(t.p)) bgDrop(t); continue; } /* a battle zone keeps its own dead (bzBodies) */
    bgMove(t, dt);
    const ho = t.gr.o.handoff ?? (t.team === 'enemy' ? 55 : 35); /* ours closer in: past that nobody sees they have no faces */
    if (ho && BG.hand < 1 && t.p.distanceToSquared(P.pos) < ho * ho) { BG.hand++; bgHand(t); continue; }
    bgWrite(t); }
  for (const b of BG.batches.values()) { const cs = !b.lite && b.shN; if (b.meshes[0] && b.meshes[0].castShadow !== cs) for (const me of b.meshes) me.castShadow = cs; }
  for (const b of BG.batches.values()) if (b.dirty) { b.dirty = false; b.im.needsUpdate = true; b.iA.needsUpdate = true; b.iB.needsUpdate = true; }
}
function bgMove(t, dt) {
  const pts = t.gr.pts, o = t.gr.o; let w = pts[t.i], tsp = 0, cr = 0;
  if (t.delay > 0) t.delay -= dt;
  else if (w) {
    const gx = w.x + t.ox, gz = w.z + t.oz, dx = gx - t.p.x, dz = gz - t.p.z, d = Math.hypot(dx, dz);
    if (t.waitT > 0) { t.waitT -= dt; cr = w.crouch === false ? 0 : (w.fire && (t.burst > 0 || t.fireT < 0.45)) ? 0.3 : 1; /* up over the cover for a burst, down again */ if (w.fire) bgFire(t, w, dt); if (t.waitT <= 0) t.i++; }
    else if (d < 0.8 || (t.bi === t.i && G.time - t.bt > 10 && d < 3)) { if (w.wait) t.waitT = w.wait * rand(0.8, 1.25); else t.i++; }
    else { if (t.bi !== t.i) { t.bi = t.i; t.bt = G.time; }
      const want = Math.atan2(-dx, -dz), err = angDiff(t.yaw, want), full = w.run ? t.runSp : t.walk;
      const brake = w.wait || !pts[t.i + 1] ? Math.sqrt(2 * 3.2 * Math.max(0, d - 0.5)) : 99; /* easing into the stop: a step or two, not a dead halt */
      tsp = Math.min(full * clamp(0.35 + 0.65 * Math.cos(err), 0.25, 1), brake);
      const turn = clamp(err * 2.6, -2.6, 2.6) * dt * (0.4 + 0.6 * clamp(t.sp / 2, 0, 1)); t.yaw += turn; } /* a turn is an arc: slow men turn slowly */
  } else { if (o.loop && pts.length) t.i = 0; else if (pts.length && pts[pts.length - 1].end === 'remove' && hiddenFromView(t.p)) { bgDrop(t); return; } const lw = pts[pts.length - 1]; cr = lw && lw.crouch ? (lw.fire && (t.burst > 0 || t.fireT < 0.45) ? 0.3 : 1) : 0; if (lw && lw.fire) bgFire(t, lw, dt); }
  const acc = tsp > t.sp ? 2.6 : 4.2, prev = t.sp; t.sp += clamp(tsp - t.sp, -acc * dt, acc * dt);
  if (t.sp > 0.02) { const vx = -Math.sin(t.yaw) * t.sp * dt, vz = -Math.cos(t.yaw) * t.sp * dt; const x0 = t.p.x, z0 = t.p.z; moveCircle(t.p, vx, vz, 0.3, t.p.y, 1.7); /* full push-back: never worked through a thin wall */
    const moved = Math.hypot(t.p.x - x0, t.p.z - z0); if (moved < Math.hypot(vx, vz) * 0.3) t.sp *= 0.85; /* against a wall: slows, slides along it */
    t.run = damp(t.run, clamp((t.sp - 3.2) / 2, 0, 1), 6, dt); const amp = lerp(0.42, 0.75, t.run) * (1 - t.cr * 0.35);
    t.ph += moved * TAU / (3.8 * Math.sin(Math.max(0.3, amp))) * t.cad; } /* one stride cycle per distance the legs really cover: no sliding feet */
  t.mv = damp(t.mv, clamp(t.sp / 1.1, 0, 1), 7, dt); t.cr = damp(t.cr, t.sp > 0.6 ? 0 : cr, 5, dt);
  t.lean = clamp(-(t.sp - prev) / Math.max(dt, 1e-3) * 0.025, -0.12, 0.08) * 0.5 + t.lean * 0.5 + (t.sp < 0.3 ? Math.sin(G.time * 1.7 + t.breath) * 0.015 : 0); /* weight forward when he sets off, back when he stops; breathing at rest */
  t.tw = Math.sin(t.ph) * 0.06 * t.mv;
  if ((t.yT = (t.yT || 0) - dt) <= 0) { t.yT = 0.1; t.fy = floorAt(t.p.x, t.p.z, t.p.y + 0.5); } if (t.fy !== undefined) t.p.y = damp(t.p.y, t.fy, 10, dt);
}
/* close up: the same man, same place, same pace, as a set-piece Actor running the rest of his route */
function bgHand(t) {
  const o = t.gr.o; const a = t.team === 'enemy' ? enemy(t.p.x, t.p.z, { style: t.b.key.split('|')[0], keepStyle: true, yaw: t.yaw, y: t.p.y }) : ally(t.p.x, t.p.z, { style: t.b.key.split('|')[0], yaw: t.yaw, y: t.p.y });
  a.yaw = t.yaw; a.walk = t.ph; a.crouch = t.cr; a.mvx = -Math.sin(t.yaw) * t.sp; a.mvz = -Math.cos(t.yaw) * t.sp;
  const rest = t.gr.pts.slice(t.i).map((w) => [w.x + t.ox, w.z + t.oz, Object.assign({}, w, { fire: Array.isArray(w.fire) ? w.fire : t.team === 'enemy' ? 'player' : null })]);
  setScripted([a], rest, { spread: 0 }); a.scr.delay = 0; a.scr.ox = a.scr.oz = 0; if (t.waitT > 0) a.scr.waitT = t.waitT;
  poseSoldier(a.m, { moving: t.sp > 0.3, speed: t.sp, crouch: t.cr, aim: 0, walk: t.ph, pitch: 0 }, 1); a.m.root.position.copy(a.pos); a.m.root.rotation.y = a.yaw;
  bgDrop(t); if (o.onHand) o.onHand(a); return a;
}
/* the private's rounds (enemy troops only): a man on the line of fire (a 0.35 m column, head to boots) is hit and falls */
function bgShot(o, d, maxT) {
  let best = maxT, hit = null;
  for (const t of BG.troops) { if (!t.alive || t.gone || t.team !== 'enemy') continue; const px = t.p.x - o.x, pz = t.p.z - o.z, tt = px * d.x + pz * d.z, hl = Math.hypot(d.x, d.z) || 1e-6; const tc = tt / (hl * hl); if (tc < 0 || tc > best) continue;
    const qx = px - d.x * tc, qz = pz - d.z * tc; if (qx * qx + qz * qz > 0.35 * 0.35) continue; const y = o.y + d.y * tc - t.p.y, h = lerp(1.78, 1.2, t.cr); if (y < 0 || y > h) continue; best = tc; hit = t; }
  if (hit) { bgKill(hit, Math.sign(d.x * Math.sin(hit.yaw) + d.z * Math.cos(hit.yaw)) || 1); FX.blood(BG._p.set(o.x + d.x * best, o.y + d.y * best, o.z + d.z * best)); }
  return hit ? best : -1;
}
/* explosions kill the men inside 1.2 × the radius and knock them over away from the blast */
function bgBlast(pos, r) { for (const t of BG.troops) { if (!t.alive || t.gone) continue; const dx = t.p.x - pos.x, dz = t.p.z - pos.z; if (dx * dx + dz * dz < r * r * 1.44) bgKill(t, (dx * -Math.sin(t.yaw) + dz * -Math.cos(t.yaw)) > 0 ? -1 : 1); } }

/* ---- soldier LOD level 3: far Actors drawn as instances ----
   Past the quality's third distance (SOLDIER_LOD) an Actor's own model is hidden and he is drawn as an instance of the baked body of
   his look (style, rifle, armband, heavy gun): one shared draw per part for every far man instead of ~17 each, and his joints are not
   posed at all. The shader takes his own walk phase, gait, crouch and run, so the legs keep the step they had. He is back on his own
   model 8 m inside the distance (no flicker at the line), and for anything scripted or acted (puppets, gestures, dying, on a vehicle). */
function actorFar(a, d) {
  if (window.__noInst) { if (a._inst) actorNear(a); return; } /* comparison runs: level 3 off */
  const D = lodDist()[2];
  /* the fallen as well: a field of forty bodies 400 m off was forty times seventeen draws. Laid out by his own root, once he lies still */
  if (!a.alive) { const I = a._inst;
    if (I && I.dead) { if (d < D - 8) { a._inst = null; bgFreeSlot(I.b, I.slot); I.b.im.needsUpdate = true; a.m.root.visible = true; } }
    else if (d > D && a.deadT > 2.5 && !(a.frozen && a.frozen.length) && !a.m.custom && !a.puppet && a.team !== 'civ' && !a.o.unarmed && !a.o.civLook && !a.o.noInst && a.m.root.visible && a.m.root.parent === G.world) { if (I) actorNear(a);
      bgReset(); const b = actorBatch(a, false), s = bgSlot(b); a._inst = { b, slot: s, dead: true }; a.m.root.updateMatrixWorld(true); bgPlace(b, s, a.m.root.matrixWorld); a.m.root.visible = false; }
    return; }
  if (a._inst) { if (d < D - 8 || !actorInstOk(a)) actorNear(a); return; }
  if (d > D && actorInstOk(a)) {
    bgReset(); const aim = actorAims(a, false), b = actorBatch(a, aim);
    a._inst = { b, slot: bgSlot(b), mv: 0, aim, aimT: 0 }; a.m.root.visible = false; actorInstWrite(a, false, 0, 0);
  }
}
/* a still body laid by a matrix of its own (the fallen, a man under a canopy) */
function bgPlace(b, s, m) { m.toArray(b.im.array, s * 16); b.iA.array.fill(0, s * 4, s * 4 + 4); b.iB.array.fill(0, s * 4, s * 4 + 4); b.im.needsUpdate = b.iA.needsUpdate = b.iB.needsUpdate = true; }
/* the far body of his look, at port arms or (in a fight, seeing his man, standing) with the rifle at the shoulder */
function actorBatch(a, aim) { const style = a.style || 'rok'; return bgBatch(style, !!a.o.ak || style === 'kpa', 0, { armband: a.team === 'enemy', heavy: a.kind === 'heavy', lite: true, aim }); }
function actorAims(a, moving) { return (a.state === 'combat' && !!a.sees && !moving) || !!a.aimHold; }
function actorInstOk(a) { return a.alive && !a.puppet && a.team !== 'civ' && !a.o.unarmed && !a.o.civLook && !a.crutch && !a.limp && !a.act && !a.m.custom && !a.o.noInst && a.m.root.parent === G.world && (a._inst || a.m.root.visible); }
function actorNear(a) {
  const I = a._inst; if (!I) return; a._inst = null; bgFreeSlot(I.b, I.slot); I.b.im.needsUpdate = true; a.m.root.visible = true; if (I.dead) return; /* he lies as he fell */
  poseSoldier(a.m, { moving: I.mv > 0.5, speed: I.sp || 0, crouch: a.crouch, aim: 0, walk: a.walk, pitch: 0 }, 1);
}
function actorInstWrite(a, moving, speed, dt) {
  const I = a._inst;
  /* raising or lowering the rifle: onto the other body once the want has held 0.4 s (no flicker between the two) */
  if (dt) { const w = actorAims(a, moving); if (w === I.aim) I.aimT = 0; else if ((I.aimT += dt) > 0.4) { bgFreeSlot(I.b, I.slot); I.b.im.needsUpdate = true; I.aim = w; I.aimT = 0; I.b = actorBatch(a, w); I.slot = bgSlot(I.b); } }
  const b = I.b, s = I.slot; I.mv = dt ? damp(I.mv, moving ? 1 : 0, 8, dt) : (moving ? 1 : 0); I.sp = speed;
  BG._qt.setFromAxisAngle(BG.up, a.yaw); BG._m.compose(a.pos, BG._qt, BG._s); BG._m.toArray(b.im.array, s * 16);
  const A = b.iA.array, B = b.iB.array; A[s * 4] = a.walk; A[s * 4 + 1] = I.mv; A[s * 4 + 2] = a.crouch; A[s * 4 + 3] = 0;
  B[s * 4] = 0; B[s * 4 + 1] = 0; B[s * 4 + 2] = moving ? clamp((speed - 3.2) / 2, 0, 1) : 0; B[s * 4 + 3] = 0;
  b.im.needsUpdate = true; b.iA.needsUpdate = true; b.iB.needsUpdate = true;
}
