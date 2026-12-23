/* ---------------- soldier mesh ---------------- */
const STYLES = {
  rok: { camo: 'rok', helm: 0x525a3a, vest: 0x5b6147, pants: 'rok' },
  usmc: { camo: 'usmc', helm: 0x857552, vest: 0x8a7a58, pants: 'usmc' },
  enemy: { camo: 'enemy', helm: 0x3e454a, vest: 0x4a5048, pants: 'enemy' },
  enemy2: { camo: 'enemy2', helm: 0x3a3e35, vest: 0x45483e, pants: 'enemy2', fur: true },
  officer: { camo: 'rok', helm: 0x2b3a2b, vest: 0x34392a, pants: 'rok', beret: true },
  kpa: { camo: 'kpa', helm: 0x4a4c34, vest: 0x585a3e, pants: 'kpa' }, /* Korean People's Army: plain olive drab */
};
const BOXG = {};
/* soldier parts are soft-edged, not boxes: anything thick enough gets rounded edges (cloth, pouches, boots, hands), thin bits stay crisp */
function bg(w, h, d) { const k = w + '_' + h + '_' + d; if (!BOXG[k]) { const m = Math.min(w, h, d); BOXG[k] = m >= 0.045 ? new RoundedBoxGeometry(w, h, d, 2, m * 0.34) : new THREE.BoxGeometry(w, h, d); BOXG[k].userData.keep = true; } return BOXG[k]; }
function part(parent, w, h, d, m, x, y, z) { const me = new THREE.Mesh(bg(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; parent.add(me); return me; }
/* visible wounds: head bandage, leg wrap, sling, crutch under the left arm */
function injure(a, o = {}) {
  const m = a.m, white = mat('bandage', { color: 0xe8e4da, rough: 0.95 }), wood = mat('crutch', { color: 0x6b5a44, rough: 0.8 });
  const bx = (parent, w, h, d, x, y, z, mt = white) => { const b = new THREE.Mesh(boxGeo(w, h, d), mt); b.position.set(x, y, z); b.castShadow = true; parent.add(b); return b; };
  if (o.head !== false) { bx(m.head, 0.215, 0.04, 0.235, 0, 0.175, 0); bx(m.head, 0.06, 0.05, 0.02, 0.05, 0.18, -0.12); }
  if (o.leg !== false) { const th = m.legR; bx(th, 0.18, 0.16, 0.2, 0, -0.3, 0); bx(m.kneeR, 0.165, 0.12, 0.18, 0, -0.08, 0); }
  if (o.arm) bx(m.torso, 0.42, 0.06, 0.06, 0, 0.28, -0.14);
  if (o.crutch) {
    const g = new THREE.Group(); g.position.set(-0.36, 0, -0.05); g.rotation.z = -0.08; m.root.add(g);
    bx(g, 0.04, 1.4, 0.04, 0, 0.7, 0, wood); bx(g, 0.05, 0.05, 0.18, 0, 1.42, 0, wood); bx(g, 0.05, 0.03, 0.12, 0, 0.95, 0, wood); bx(g, 0.05, 0.05, 0.05, 0, 0.02, 0, mat('rubber', { color: 0x222222 }));
    a.crutch = g; a.limp = true; a.speed = Math.min(a.speed, 1.15);
  }
}
const SOLG = {};
const capG = (r, l) => SOLG['c' + r + '_' + l] || (SOLG['c' + r + '_' + l] = Object.assign(new THREE.CapsuleGeometry(r, l, 3, 8), { userData: { keep: true } }));
const sphG = (r, sx, sy, sz) => { const k = `s${r}_${sx}_${sy}_${sz}`; if (!SOLG[k]) { SOLG[k] = new THREE.SphereGeometry(r, 18, 13); SOLG[k].scale(sx, sy, sz); SOLG[k].userData.keep = true; } return SOLG[k]; };
function capPart(parent, r, l, m, x, y, z, rx = 0, rz = 0) { const me = new THREE.Mesh(capG(r, l), m); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); me.castShadow = true; parent.add(me); return me; }
function rot(me, rx, ry, rz) { me.rotation.set(rx, ry, rz); return me; }
/* faction insignia textures, made once */
const INSIG = { plane: new THREE.PlaneGeometry(1, 1), _m: {},
  m(k, draw, w = 128, h = 128) { return this._m[k] || (this._m[k] = new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), transparent: true, side: THREE.DoubleSide, depthWrite: false })); },
  starPath(g, cx, cy, R, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); },
  star() { return this.m('star', (g, w, h) => { g.clearRect(0, 0, w, h); this.starPath(g, w / 2, h / 2 + 4, 58, 23); g.fillStyle = '#d42a1e'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#e8c040'; g.stroke(); }); },
  cn() { return this.m('cnflag', (g, w, h) => { g.fillStyle = '#d42a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2cc30'; this.starPath(g, 30, 34, 20, 8); g.fill(); for (const [x, y] of [[62, 14], [72, 30], [72, 50], [62, 64]]) { this.starPath(g, x, y, 7, 3); g.fill(); } }, 128, 88); },
  ru() { return this.m('ruflag', (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#1f4fa8'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#d42a1e'; g.fillRect(0, 2 * h / 3, w, h / 3 + 1); }, 128, 84); },
};
/* ---- one man, a handful of draws ----
   A soldier used to be a mesh per joint per material: 33 of them, some 65 draws a man with his shadow and the AO pass, so the dozen
   nearest men were a third of a beach. The template's meshes are now joined into a few whose vertices follow the joints on the card
   (rigid skinning, one joint each): his camouflage, everything of one plain colour (colour, roughness and metal carried per vertex),
   and the small kit that soldierLod hides. The rifle, the neck (it takes the face's skin) and the insignia stay meshes of their own.
   The joints are the same Object3Ds as ever: posing, hiding a limb or a rifle and hanging things on them all work as before. */
const SOLB = ['hips', 'legL', 'kneeL', 'legR', 'kneeR', 'torso', 'head', 'armR', 'elR', 'armL', 'elL'], SOLBP = [-1, 0, 1, 0, 3, 0, 5, 5, 7, 5, 9];
class SolRig {
  constructor(mesh) { this.mesh = mesh; this.j = []; mesh.parent.traverse((c) => { const i = SOLB.indexOf(c.userData.sk); if (i >= 0 && !this.j[i]) this.j[i] = c; });
    this.d = new Float32Array(256); this.v = []; this.inv = new THREE.Matrix4(); this.M = new THREE.Matrix4(); this.boneTexture = null; }
  computeBoneTexture() { this.boneTexture = new THREE.DataTexture(this.d, 8, 8, THREE.RGBAFormat, THREE.FloatType); this.boneTexture.needsUpdate = true; return this; }
  /* each joint in the man's own frame (small numbers: no jitter two kilometres from the origin); a hidden joint folds up to nothing */
  update() { const d = this.d; let ch = false; this.inv.copy(this.mesh.matrixWorld).invert();
    for (let i = 0; i < SOLB.length; i++) { const j = this.j[i], on = this.v[i] = !!j && j.visible && (SOLBP[i] < 0 || this.v[SOLBP[i]]), o = i * 16;
      const e = on ? this.M.multiplyMatrices(this.inv, j.matrixWorld).elements : null;
      for (let k = 0; k < 16; k++) { const x = e ? Math.fround(e[k]) : k === 15 ? 1 : 0; if (d[o + k] !== x) { d[o + k] = x; ch = true; } } }
    if (ch && this.boneTexture) this.boneTexture.needsUpdate = true; }
  dispose() { if (this.boneTexture) { this.boneTexture.dispose(); this.boneTexture = null; } }
}
/* the rig is found from the joints beside the mesh when first drawn, so a copied soldier (clone, meshOnce) gets one of his own */
class SolSkin extends THREE.SkinnedMesh {
  constructor(g, m) { super(g, m); this.bindMode = 'detached'; this.customDepthMaterial = SolSkin.dm || (SolSkin.dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); }
  get skeleton() { const p = this.parent; if (!p) return SolSkin.none || (SolSkin.none = new SolRig({ parent: { traverse() {} }, matrixWorld: new THREE.Matrix4() })); return p._solRig || (p._solRig = new SolRig(this)); }
  set skeleton(v) {}
  copy(o, r) { super.copy(o, r); this.customDepthMaterial = o.customDepthMaterial; return this; }
}
/* plain colours, their gloss and metal per vertex (z: the stronger sky reflection hgDetailMaterial gives metal) */
function solPlain(skin) {
  const k = skin ? 'solPlainS' : 'solPlain'; if (MATS[k]) return MATS[k];
  const m = MATS[k] = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, metalness: 0 });
  return shaderPatch(m, (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRM; varying vec3 vRM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM = aRM;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRM;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;')
      .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g, '(envMapIntensity * vRM.z)')); }, 'solPlain');
}
const solIsPlain = (m) => m.isMeshStandardMaterial && !m.map && !m.transparent && !m.vertexColors && m.side === THREE.FrontSide && m.emissive.getHex() === 0 && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
/* join meshes ([mesh, joint number, matrix into the joint]) into one indexed geometry; plain: with colour and gloss; skin: with joints */
function solJoin(L, plain, skin) {
  /* vertices that agree to a tenth of a millimetre are shared (skinning reads sixteen texels each): an open hash over whole numbers */
  let tot = 0; for (const [c] of L) tot += c.geometry.index ? c.geometry.index.count : c.geometry.attributes.position.count;
  const N = plain ? 14 : 8, S = N + 1, V = new Float32Array(tot * S), K = new Int32Array(tot * S), idx = new Uint32Array(tot), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let hs = 1024, n = 0, qi = 0; while (hs < tot * 2) hs *= 2; const H = new Int32Array(hs).fill(-1);
  for (const [c, b, M] of L) { const g = c.geometry, p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv, m = c.material; nm.getNormalMatrix(M);
    const ex = plain ? [m.color.r, m.color.g, m.color.b, m.roughness, m.metalness, m.metalness >= 0.3 ? 1.15 / 0.55 : 1] : [];
    for (let q = 0, Q = g.index ? g.index.count : p.count; q < Q; q++) { const i = g.index ? g.index.getX(q) : q, o = n * S; /* written at the end of the list; kept only if it is new */
      v.fromBufferAttribute(p, i).applyMatrix4(M); V[o] = v.x; V[o + 1] = v.y; V[o + 2] = v.z; v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); V[o + 3] = v.x; V[o + 4] = v.y; V[o + 5] = v.z;
      if (plain) { V[o + 6] = V[o + 7] = 0; for (let k = 0; k < 6; k++) V[o + 8 + k] = ex[k]; } else { V[o + 6] = u ? u.getX(i) : 0; V[o + 7] = u ? u.getY(i) : 0; } V[o + N] = b;
      let h = 17; for (let k = 0; k < S; k++) { const x = K[o + k] = Math.round(V[o + k] * 1e4); h = Math.imul(h ^ x, 0x9e3779b1); h ^= h >>> 15; }
      let at = h & (hs - 1); for (;; at = (at + 1) & (hs - 1)) { const e = H[at]; if (e < 0) { H[at] = n; idx[qi++] = n++; break; } let same = true; for (let k = 0; k < S; k++) if (K[e * S + k] !== K[o + k]) { same = false; break; } if (same) { idx[qi++] = e; break; } } } }
  const geo = new THREE.BufferGeometry(), at = (name, o, w) => { const a = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let k = 0; k < w; k++) a[i * w + k] = V[i * S + o + k]; geo.setAttribute(name, new THREE.BufferAttribute(a, w)); };
  at('position', 0, 3); at('normal', 3, 3); if (plain) { at('color', 8, 3); at('aRM', 11, 3); } else at('uv', 6, 2); geo.setIndex(new THREE.BufferAttribute(n < 65535 ? new Uint16Array(idx) : idx, 1));
  if (skin) { const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = V[i * S + N]; sw[i * 4] = 255; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    /* the vertices lie in their joints' frames: the bounds are a whole man's */
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(-0.4, 0, -0.9), new THREE.Vector3(0.4, 1.85, 0.4)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2.2); }
  else geo.computeBoundingSphere();
  return geo;
}
/* the template's joint meshes joined (once a kind) */
function solSkin(m) {
  const small = new Set(m.det), body = [], kit = [], maps = new Map(), gone = [], I = new THREE.Matrix4();
  for (const j of SOLB) for (const c of m[j].children) { if (!c.isMesh || c.material.transparent) continue; if (j === 'torso' && c.material.userData.solSkinTone) continue;
    c.updateMatrix(); const e = [c, SOLB.indexOf(j), c.matrix.clone()]; gone.push(c);
    if (!solIsPlain(c.material)) { if (!maps.has(c.material)) maps.set(c.material, []); maps.get(c.material).push(e); } else (small.has(c) ? kit : body).push(e); }
  for (const c of gone) c.parent.remove(c);
  const add = (L, mt, plain, det) => { if (!L.length) return; const me = new SolSkin(solJoin(L, plain, true), mt); me.boundingSphere = me.geometry.boundingSphere.clone(); me.boundingBox = me.geometry.boundingBox.clone(); /* set, or three would skin every vertex on the CPU to find them */ me.castShadow = me.receiveShadow = true; me.userData.solDet = det; me.geometry.userData.keep = true; m.root.add(me); if (det) m.det.push(me); };
  m.det = m.det.filter((c) => !gone.includes(c));
  for (const [mt, L] of maps) add(L, mt, false, false); add(body, solPlain(true), true, false); add(kit, solPlain(true), true, true);
  if (m.gun) { const L = m.gun.children.filter((c) => c.isMesh && solIsPlain(c.material)); if (L.length) { L.forEach((c) => c.updateMatrix()); const me = new THREE.Mesh(solJoin(L.map((c) => [c, 0, c.matrix]), true, false), solPlain(false)); me.castShadow = me.receiveShadow = true; me.geometry.userData.keep = true; L.forEach((c) => m.gun.remove(c)); m.gun.add(me); m.det = m.det.filter((c) => !L.includes(c)); } }
}
/* burnt black: a material of its own on the joined body (one shared with plain meshes would change programs back and forth) */
function solChar(root) { const s = mat('burntSkin', { color: 0x1d1b19, rough: 1 }); root.traverse((c) => { if (c.isMesh) c.material = c.isSkinnedMesh ? s : MT.burnt(); }); }
/* the fine parts of a face, one draw */
function solFace(g) { const L = g.children.filter((c) => c.isMesh && solIsPlain(c.material)); if (L.length < 2) return; L.forEach((c) => c.updateMatrix()); const me = new THREE.Mesh(solJoin(L.map((c) => [c, 0, c.matrix]), true, false), solPlain(false)); me.receiveShadow = true; L.forEach((c) => { g.remove(c); c.geometry.dispose(); }); g.add(me); }
/* building a soldier is mostly merging his parts (≈70 ms a man). Every man of one kind comes out the same before his face goes on, so
   the merged body is built once per kind (per mission) and each new man is a copy sharing its geometry and materials (≈3 ms):
   no hitch when a squad or a wave of fifty appears at once. The workshop (wsNoMerge) still builds every one from parts. */
const SOLT = {}, SOLK = ['hm0', 'hips', 'legL', 'legR', 'kneeL', 'kneeR', 'torso', 'head', 'armR', 'armL', 'elR', 'elL', 'gun', 'muzzle'];
function makeSoldierMesh(styleName, o = {}) {
  if (G.wsNoMerge) return buildSoldierMesh(styleName, o);
  const key = [styleName, o.civ || '', o.heavy ? 1 : 0, o.unarmed ? 1 : 0, o.armband ? 1 : 0, o.skin || '', o.ak ? 1 : 0].join('|'); let t = SOLT[key];
  if (!t || t.tok !== G.token) { const m0 = buildSoldierMesh(styleName, Object.assign({}, o, { _tpl: true })); for (const k of SOLK) if (m0[k]) m0[k].userData.sk = k;
    solSkin(m0); for (const c of m0.det) c.userData.solDet = true;
    /* the smallest parts (buckles, grip, chin strap: under 7 cm) cast no shadow of their own: it falls inside the body's, a draw each in the shadow pass for nothing */
    m0.root.updateMatrixWorld(true); m0.root.traverse((c) => { if (!c.isMesh || !c.castShadow) return; if (!c.geometry.boundingSphere) c.geometry.computeBoundingSphere(); if (c.geometry.boundingSphere.radius * c.getWorldScale(_lodS).x < 0.07) c.castShadow = false; });
    t = SOLT[key] = { tok: G.token, m0 }; }
  const root = t.m0.root.clone(true), m = { hat: t.m0.hat, civ: t.m0.civ, root, det: [], lod: 0 }; root.userData.soldier = true; /* (shadowLOD: a crew or passengers inside an aircraft cast none) */
  root.traverse((c) => { if (c.userData.sk) m[c.userData.sk] = c; if (c.isMesh && c.userData.solDet) m.det.push(c); });
  const foe = styleName.startsWith('enemy'); soldierFace(m, o.face || randomFace(foe ? 'foe' : o.civ ? 'civ' : 'rok'));
  poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0 }, 1);
  return m;
}
function buildSoldierMesh(styleName, o = {}) {
  const st = STYLES[styleName] || STYLES.rok, civ = !!o.civ, foe = styleName.startsWith('enemy');
  const camo = mat('camo_' + st.camo, { map: st.camo }), pants = civ ? mat('civpants', { color: 0x2e3038 }) : mat('camo_' + st.pants, { map: st.pants });
  const vest = mat('vest' + st.vest, { color: st.vest, rough: 0.85 }), vest2 = mat('vest2' + st.vest, { color: new THREE.Color(st.vest).multiplyScalar(0.78).getHex(), rough: 0.9 });
  const helm = mat('helm' + st.helm, { color: st.helm, rough: 0.75 });
  const skin = mat('skin' + (o.skin || ''), { color: o.skin || 0xc49a7c, rough: 0.7 }), skinD = mat('skinD', { color: 0xa47c60, rough: 0.8 });
  const boot = mat('boot', { color: 0x1d1c1a, rough: 0.8 }), sole = mat('sole', { color: 0x0e0e0e }), gunM = mat('gunM', { color: 0x1a1b1c, rough: 0.5, metal: 0.4 }), gunM2 = mat('gunM2', { color: 0x2c2d2a, rough: 0.7 });
  const glove = mat('glove', { color: 0x2a2a26 }), strap = mat('strap', { color: 0x1f2019, rough: 0.9 }), eyeM = mat('eye', { color: 0x141210, rough: 0.3 }), brow = mat('brow', { color: 0x2a2018 }), lip = mat('lip', { color: 0x8a5a4a });
  const coat = civ ? mat('civ' + o.civ, { color: o.civ, rough: 0.85 }) : camo;
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.95; root.add(hips);
  part(hips, 0.33, 0.17, 0.21, pants, 0, -0.02, 0);
  if (!civ) { part(hips, 0.35, 0.05, 0.23, strap, 0, 0.05, 0); part(hips, 0.07, 0.07, 0.04, gunM2, 0, 0.05, -0.12); part(hips, 0.08, 0.12, 0.09, vest2, 0.19, -0.02, 0.04); }
  const legs = [];
  for (const sx of [-1, 1]) {
    const thigh = new THREE.Group(); thigh.position.set(sx * 0.105, -0.06, 0); hips.add(thigh);
    capPart(thigh, 0.085, 0.3, pants, 0, -0.23, 0);
    if (!civ) { part(thigh, 0.03, 0.12, 0.13, pants, sx * 0.085, -0.25, 0); if (sx > 0) part(thigh, 0.07, 0.15, 0.12, vest2, 0.07, -0.2, 0.02); }
    const knee = new THREE.Group(); knee.position.y = -0.46; thigh.add(knee);
    capPart(knee, 0.072, 0.28, pants, 0, -0.2, 0.005);
    if (!civ) part(knee, 0.12, 0.11, 0.05, vest2, 0, -0.03, -0.075);
    part(knee, 0.14, 0.12, 0.25, boot, 0, -0.38, -0.045); part(knee, 0.15, 0.03, 0.28, sole, 0, -0.445, -0.05); part(knee, 0.13, 0.08, 0.12, boot, 0, -0.3, 0.0);
    legs.push({ thigh, knee });
  }
  const torso = new THREE.Group(); torso.position.y = 0.04; hips.add(torso);
  part(torso, 0.32, 0.26, 0.2, coat, 0, 0.12, 0);
  capPart(torso, 0.13, 0.17, coat, 0, 0.42, 0, 0, Math.PI / 2).scale.set(1, 1.0, 0.95);
  part(torso, 0.38, 0.28, 0.22, coat, 0, 0.38, 0);
  if (!civ) {
    if (!foe || styleName === 'enemy') { // plate carrier
      part(torso, 0.36, 0.31, 0.06, vest, 0, 0.39, -0.125); part(torso, 0.36, 0.32, 0.06, vest, 0, 0.4, 0.125); part(torso, 0.42, 0.13, 0.27, vest2, 0, 0.29, 0);
      for (const sx of [-1, 1]) part(torso, 0.06, 0.05, 0.26, strap, sx * 0.13, 0.555, 0);
      for (const px of [-0.12, 0, 0.12]) { part(torso, 0.095, 0.13, 0.06, vest2, px, 0.3, -0.17); part(torso, 0.1, 0.025, 0.065, vest, px, 0.37, -0.17); }
      part(torso, 0.18, 0.08, 0.05, vest2, 0, 0.47, -0.16); part(torso, 0.07, 0.11, 0.06, vest2, -0.15, 0.48, -0.16);
    } else { // chest rig + greatcoat bulk
      part(torso, 0.4, 0.16, 0.08, vest, 0, 0.3, -0.13); for (const px of [-0.13, -0.045, 0.045, 0.13]) part(torso, 0.075, 0.13, 0.05, vest2, px, 0.31, -0.18);
      for (const sx of [-1, 1]) part(torso, 0.05, 0.05, 0.28, strap, sx * 0.12, 0.5, 0);
      part(torso, 0.44, 0.2, 0.25, coat, 0, 0.1, 0);
    }
    if (!foe) { part(torso, 0.3, 0.34, 0.14, vest2, 0, 0.37, 0.22); part(torso, 0.26, 0.1, 0.12, vest, 0, 0.18, 0.21); const ant = new THREE.Mesh(mbg(0.012, 0.42, 0.012), strap); ant.position.set(-0.11, 0.66, 0.2); torso.add(ant); part(torso, 0.08, 0.14, 0.06, gunM2, -0.11, 0.45, 0.2); }
  }
  if (o.armband) part(torso, 0.1, 0.07, 0.15, mat('armband', { color: 0x9a2a22 }), -0.27, 0.46, 0);
  skin.userData.solSkinTone = true; capPart(torso, 0.05, 0.05, skin, 0, 0.6, 0.005); /* the neck: soldierFace gives it the face's skin */
  const head = new THREE.Group(); head.position.y = 0.62; torso.add(head);
  const hm0 = new THREE.Mesh(sphG(0.105, 0.92, 1.12, 1.0), skin); hm0.position.set(0, 0.12, 0); hm0.castShadow = true; head.add(hm0); hm0.userData.skin = true;
  if (st.beret && !civ) part(head, 0.24, 0.07, 0.25, helm, 0, 0.25, 0);
  else if (st.fur && !civ) { const fm = mat('fur', { color: 0x4a4a42, rough: 1 }); part(head, 0.24, 0.12, 0.25, fm, 0, 0.255, 0); part(head, 0.25, 0.06, 0.05, fm, 0, 0.215, -0.12); for (const sx of [-1, 1]) part(head, 0.04, 0.1, 0.16, fm, sx * 0.115, 0.17, 0.02); part(head, 0.03, 0.03, 0.01, mat('badge', { color: 0xb08a30, metal: 0.6 }), 0, 0.24, -0.128); }
  else if (!civ) {
    const hm = new THREE.Mesh(HELMG, helm); hm.position.set(0, 0.205, 0.015); hm.castShadow = true; head.add(hm);
    part(head, 0.3, 0.025, 0.32, helm, 0, 0.195, 0.015); // brim/cover edge
    part(head, 0.29, 0.03, 0.31, strap, 0, 0.225, 0.015); // band
    if (!foe) { part(head, 0.06, 0.05, 0.03, gunM2, 0, 0.26, -0.15); part(head, 0.12, 0.04, 0.05, mat('goggle', { color: 0x30302a, rough: 0.4 }), 0, 0.29, 0.1); }
    for (const sx of [-1, 1]) part(head, 0.012, 0.12, 0.012, strap, sx * 0.09, 0.09, -0.03);
  } else part(head, 0.21, 0.08, 0.23, mat('hair', { color: 0x1c1a18 }), 0, 0.22, 0.01);
  // insignia: the PLA red star on the helmet; the Russian star on the fur hat and the tricolour on the sleeve
  if (styleName === 'enemy') { const b = new THREE.Mesh(INSIG.plane, INSIG.star()); b.position.set(0, 0.235, -0.168); b.rotation.set(-0.2, Math.PI, 0); b.scale.setScalar(0.07); head.add(b); }
  if (styleName === 'enemy2') { const b = new THREE.Mesh(INSIG.plane, INSIG.star()); b.position.set(0, 0.255, -0.148); b.rotation.y = Math.PI; b.scale.setScalar(0.06); head.add(b); }
  const arms = [];
  for (const sx of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.24, 0.53, 0); torso.add(sh);
    capPart(sh, 0.062, 0.17, coat, 0, -0.14, 0);
    if (!civ && !foe) part(sh, 0.09, 0.07, 0.11, vest2, 0, -0.04, 0);
    if (styleName === 'enemy2' && sx < 0) { const f = new THREE.Mesh(INSIG.plane, INSIG.ru()); f.position.set(-0.066, -0.09, 0); f.rotation.y = -Math.PI / 2; f.scale.set(0.07, 0.05, 1); sh.add(f); }
    if (styleName === 'enemy' && sx < 0) { const f = new THREE.Mesh(INSIG.plane, INSIG.cn()); f.position.set(-0.066, -0.09, 0); f.rotation.y = -Math.PI / 2; f.scale.set(0.07, 0.05, 1); sh.add(f); }
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
    capPart(el, 0.054, 0.16, coat, 0, -0.13, 0);
    part(el, 0.08, 0.09, 0.095, civ ? skin : glove, 0, -0.3, -0.005); part(el, 0.03, 0.06, 0.05, civ ? skin : glove, sx * -0.03, -0.32, -0.04);
    arms.push({ sh, el, side: sx });
  }
  let gun = null; const muzzle = new THREE.Object3D();
  if (!o.unarmed) {
    gun = new THREE.Group(); gun.position.set(0.06, 0.34, -0.22); torso.add(gun);
    soldierGun(gun, o.ak || styleName === 'kpa' ? 'ak58' : styleName === 'usmc' ? 'm27' : styleName === 'enemy' ? 'qbz' : styleName === 'enemy2' ? 'ak12' : 'k2', gunM, gunM2);
    if (o.heavy) { part(gun, 0.1, 0.1, 0.16, gunM, 0, -0.08, -0.22); part(gun, 0.04, 0.04, 0.2, gunM, 0, -0.1, -0.55); for (const sx of [-1, 1]) rot(part(gun, 0.012, 0.16, 0.012, gunM, sx * 0.04, -0.08, -0.5), 0, 0, sx * 0.4); }
    muzzle.position.set(0, 0, -0.72); gun.add(muzzle);
  }
  for (const g of [hips, legs[0].thigh, legs[1].thigh, legs[0].knee, legs[1].knee, torso, head, arms[0].sh, arms[1].sh, arms[0].el, arms[1].el, gun]) if (g) mergeLocal(g);
  const m = { hm0, hat: st.beret ? 'beret' : st.fur ? 'fur' : civ ? 'none' : 'helm', root, hips, legL: legs[0].thigh, legR: legs[1].thigh, kneeL: legs[0].knee, kneeR: legs[1].knee, torso, head, armR: arms[0].sh, armL: arms[1].sh, elR: arms[0].el, elL: arms[1].el, gun, muzzle, civ };
  /* the small stuff (straps, pouches, face, gloves, soles, insignia): a draw call each, and nobody can see it past a few tens of
     metres, so soldierLod hides it at a distance (a soldier drops from about 55 draw calls to about 17) */
  const small = new Set([strap, eyeM, brow, lip, skinD, glove, sole, gunM2, vest2, MATS.goggle, MATS.badge, MATS.armband]); m.det = [];
  root.traverse((c) => { if (c.isMesh && (small.has(c.material) || c.geometry === INSIG.plane)) m.det.push(c); }); m.lod = 0;
  if (o._tpl) return m;
  soldierFace(m, o.face || randomFace(foe ? 'foe' : civ ? 'civ' : 'rok'));
  poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0 }, 1);
  return m;
}
const mbg = (w, h, d) => new THREE.BoxGeometry(w, h, d);
/* the rifle a soldier carries, by army (2026-12-20): ROK K2C1, USMC M27, Chinese QBZ-191, Russian AK-12, North Korean Type 58 (also
   anyone handed an AK). Silhouette parts in gunM (always drawn); sights, rails, handles and the like in gunM2, which soldierLod hides
   with the other small kit at a distance. Muzzle at z -0.72, the grip near z 0, the butt near +0.33 (the arms' IK points stay put) */
function soldierGun(gun, kind, gm, g2) {
  const P = (w, h, d, m, x, y, z, rx = 0) => { const me = new THREE.Mesh(mbg(w, h, d), m); me.position.set(x, y, z); me.rotation.x = rx; me.castShadow = true; gun.add(me); return me; }; /* plain boxes: a rifle is hard-edged, and it keeps the triangles down */
  const C = (r, l, m, x, y, z, seg = 8) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, seg), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, z); c.castShadow = true; gun.add(c); return c; };
  const poly = gm; /* polymer furniture reads as the metal at this size: one draw fewer */
  if (kind === 'ak58' || kind === 'ak12') {
    const ak12 = kind === 'ak12', wd = ak12 ? gm : mat('akwood', { map: 'wood', color: 0x8a4a26, rough: 0.55 }), mgM = ak12 ? gm : mat('akmag', { color: 0x3a2e24, rough: 0.6, metal: 0.2 });
    P(0.05, 0.065, 0.3, gm, 0, 0, -0.08); P(0.046, 0.022, 0.26, gm, 0, 0.042, -0.06); /* receiver, cover */
    P(0.058, 0.052, 0.21, wd, 0, -0.006, -0.335); C(0.011, 0.24, gm, 0, 0.03, -0.38); P(0.042, 0.03, 0.19, wd, 0, 0.034, -0.33); /* lower handguard tight to the receiver, gas tube, upper wood on the tube */
    C(0.009, 0.32, gm, 0, 0.0, -0.56); P(0.024, 0.05, 0.028, gm, 0, 0.028, -0.66); /* barrel, front sight block */
    if (ak12) { P(0.034, 0.034, 0.07, gm, 0, 0.0, -0.715); P(0.016, 0.008, 0.26, g2, 0, 0.054, -0.06); P(0.03, 0.03, 0.06, gm, 0, 0.074, -0.1); } /* brake, rail, red dot */
    else { C(0.012, 0.03, gm, 0, 0.0, -0.715); for (const sx of [-1, 1]) P(0.004, 0.024, 0.01, g2, sx * 0.01, 0.062, -0.66); P(0.028, 0.012, 0.05, g2, 0, 0.06, -0.2); } /* nut, sight ears, rear sight */
    P(0.024, 0.01, 0.014, g2, 0.03, 0.025, -0.1); P(0.004, 0.016, 0.1, g2, 0.027, 0.01, -0.03); /* charging handle, selector */
    P(0.04, 0.08, 0.07, mgM, 0, -0.07, -0.165, 0.12); P(0.039, 0.075, 0.069, mgM, 0, -0.13, -0.18, 0.3); P(0.038, 0.07, 0.068, mgM, 0, -0.185, -0.205, 0.5); /* three overlapping lengths: the curve runs forward, no gaps */
    P(0.036, 0.095, 0.042, wd, 0, -0.065, 0.0, -0.32);
    if (ak12) { P(0.04, 0.06, 0.13, wd, 0, -0.01, 0.13); P(0.03, 0.03, 0.12, wd, 0, 0.022, 0.25); P(0.044, 0.1, 0.03, wd, 0, -0.02, 0.32); } /* telescoping polymer stock */
    else { P(0.045, 0.075, 0.27, wd, 0, -0.035, 0.2, 0.12); P(0.048, 0.1, 0.016, gm, 0, -0.055, 0.335, 0.12); } /* wooden stock, buttplate */
    return;
  }
  /* the AR-pattern rifles share a layout: upper, lower and magazine well, grip, buffer tube and stock, handguard, barrel, muzzle device, optic */
  const qbz = kind === 'qbz', m27 = kind === 'm27';
  const fur = m27 ? mat('tpFde', { color: 0x7a6a4e, rough: 0.8 }) : gm;
  P(0.05, qbz ? 0.058 : 0.05, 0.32, gm, 0, qbz ? 0.024 : 0.02, -0.1); P(0.048, 0.05, 0.2, gm, 0, -0.026, -0.1); P(0.054, 0.035, 0.08, gm, 0, -0.06, -0.15); /* upper, lower, well */
  P(0.04, 0.15, 0.07, gm, 0, -0.13, -0.155, qbz ? 0.3 : 0.2); /* the curved magazine */
  P(0.034, 0.1, 0.042, qbz ? fur : poly, 0, -0.075, 0.0, -0.3); C(0.015, 0.14, gm, 0, 0.012, 0.12); /* grip, buffer tube */
  if (m27) { P(0.045, 0.065, 0.16, fur, 0, -0.004, 0.25); P(0.048, 0.11, 0.02, poly, 0, -0.02, 0.335); } /* E-stock */
  else if (qbz) { P(0.04, 0.035, 0.18, fur, 0, 0.012, 0.24); P(0.03, 0.05, 0.1, fur, 0, -0.03, 0.26); P(0.044, 0.11, 0.02, fur, 0, -0.016, 0.335); } /* skeleton stock */
  else { P(0.042, 0.06, 0.15, poly, 0, -0.004, 0.25); P(0.045, 0.11, 0.02, poly, 0, -0.02, 0.335); } /* six-position stock */
  const hgL = m27 ? 0.3 : qbz ? 0.3 : 0.24, hgZ = -0.26 - hgL / 2;
  P(qbz ? 0.058 : 0.054, qbz ? 0.058 : 0.054, hgL, qbz ? fur : gm, 0, 0.016, hgZ); /* handguard */
  if (m27) for (const sx of [-1, 1]) P(0.004, 0.026, 0.12, fur, sx * 0.029, 0.016, -0.33); /* the rail covers */
  P(0.018, 0.008, 0.26 + hgL, g2, 0, 0.047, -0.13 - hgL / 2); /* the top rail */
  const bz = -0.26 - hgL; C(0.0095, -0.66 - bz, gm, 0, 0.01, (bz - 0.66) / 2); /* barrel */
  if (!m27 && !qbz) P(0.02, 0.05, 0.024, g2, 0, 0.03, -0.53); /* the K2's protected front post */
  C(0.013, 0.06, gm, 0, 0.01, -0.69); /* compensator / flash hider */
  P(0.022, 0.012, 0.016, g2, m27 ? 0 : 0.034, m27 ? 0.03 : 0.03, m27 ? 0.075 : -0.2); /* charging handle: the K2's on the right, the AR's T-handle at the back */
  if (qbz) { P(0.038, 0.042, 0.11, gm, 0, 0.08, -0.12); P(0.03, 0.02, 0.05, g2, 0, 0.054, -0.12); } /* a boxy 3x prism and its mount */
  else if (m27) { P(0.034, 0.038, 0.056, gm, 0, 0.074, -0.14); P(0.024, 0.016, 0.06, g2, 0, 0.052, -0.14); } /* the holographic sight */
  else { C(0.018, 0.07, gm, 0, 0.074, -0.12, 10); P(0.016, 0.02, 0.026, g2, 0, 0.054, -0.12); } /* the tube dot sight */
}
/* ---- two-bone arm IK (shoulder group -> elbow group), target in torso space ---- */
const _ik = { d: v3(), n: v3(), up: v3(), pole: v3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion(), ax: v3(), down: v3(0, -1, 0) };
function armIK(sh, el, target, side) {
  const L1 = 0.28, L2 = 0.3;
  const d = _ik.d.subVectors(target, sh.position); let dist = d.length(); if (dist < 1e-4) return;
  dist = clamp(dist, 0.12, L1 + L2 - 0.005); d.normalize();
  const a1 = Math.acos(clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1));
  const bend = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1));
  const pole = _ik.pole.set(side * 0.9, -1, 0.35).normalize();
  const n = _ik.n.crossVectors(d, pole); if (n.lengthSq() < 1e-6) n.set(1, 0, 0); n.normalize();
  const up = _ik.up.copy(d).applyAxisAngle(n, a1);
  sh.quaternion.setFromUnitVectors(_ik.down, up);
  _ik.qi.copy(sh.quaternion).invert(); const ax = _ik.ax.copy(n).applyQuaternion(_ik.qi).normalize();
  el.quaternion.setFromAxisAngle(ax, -bend);
}
const _gt = v3(), _gt2 = v3();
const GRIP_R = v3(0, -0.08, -0.18), GRIP_L = v3(0, -0.04, -0.46);
/* full-body pose. st: { moving, speed, crouch(0..1), aim(0..1), walk(phase), pitch, sprint, down } */
function poseSoldier(m, st, dt) {
  const k = Math.min(1, dt * 12);
  const run = st.moving ? clamp((st.speed - 3.2) / 2, 0, 1) : 0;
  const cr = st.crouch || 0, mv = st.moving ? 1 : 0;
  const ph = st.walk || 0, sn = Math.sin(ph), cs = Math.cos(ph);
  // legs
  const amp = lerp(0.42, 0.75, run) * mv * (1 - cr * 0.35);
  let tL = amp * sn, tR = -amp * sn;
  let kL = -(0.08 + mv * lerp(0.55, 1.15, run) * Math.max(0, cs)), kR = -(0.08 + mv * lerp(0.55, 1.15, run) * Math.max(0, -cs));
  let hy = 0.95 - mv * Math.abs(sn) * 0.03;
  if (cr > 0) {
    // kneel (idle) or crouch-walk
    const kneelTL = 1.45, kneelKL = -1.5, kneelTR = 0.12, kneelKR = -1.7;
    const cwTL = 0.75 + tL * 0.8, cwTR = 0.75 + tR * 0.8, cwKL = -1.15 + Math.min(0, kL + 0.08) * 0.5, cwKR = -1.15 + Math.min(0, kR + 0.08) * 0.5;
    tL = lerp(tL, mv ? cwTL : kneelTL, cr); tR = lerp(tR, mv ? cwTR : kneelTR, cr);
    kL = lerp(kL, mv ? cwKL : kneelKL, cr); kR = lerp(kR, mv ? cwKR : kneelKR, cr);
    hy = lerp(hy, mv ? 0.72 : 0.6, cr);
  }
  m.legL.rotation.x = damp(m.legL.rotation.x, tL, 14, dt); m.legR.rotation.x = damp(m.legR.rotation.x, tR, 14, dt);
  m.kneeL.rotation.x = damp(m.kneeL.rotation.x, kL, 14, dt); m.kneeR.rotation.x = damp(m.kneeR.rotation.x, kR, 14, dt);
  m.hips.position.y = damp(m.hips.position.y, hy, 12, dt);
  // torso lean / aim pitch / flinch
  const lean = -(0.08 * mv + 0.25 * run) - cr * 0.12 * mv;
  const tp = lerp(lean, clamp(st.pitch || 0, -0.6, 0.6) * 0.8 - 0.04, st.aim || 0);
  m.torso.rotation.x = damp(m.torso.rotation.x, tp, 10, dt);
  m.torso.rotation.z = damp(m.torso.rotation.z, (st.flinch || 0) * 0.35, 18, dt);
  m.torso.rotation.y = damp(m.torso.rotation.y, (st.flinch || 0) * 0.3 + (st.aim ? -0.1 : 0), 18, dt);
  // arms
  if (!m.gun) {
    const sw = mv ? sn * lerp(0.4, 0.9, run) : 0;
    m.armR.quaternion.setFromAxisAngle(_ik.ax.set(1, 0, 0), -sw); m.armL.quaternion.setFromAxisAngle(_ik.ax.set(1, 0, 0), sw);
    m.elR.quaternion.setFromAxisAngle(_ik.ax.set(1, 0, 0), 0.3 + run * 0.8); m.elL.quaternion.setFromAxisAngle(_ik.ax.set(1, 0, 0), 0.3 + run * 0.8);
    if (m.custom) m.custom(m, st, dt);
    return;
  }
  // gun pose: aim (at shoulder) / low-ready / sprint (across chest)
  const aim = st.aim || 0, spr = st.sprint ? 1 : 0;
  const g = m.gun;
  const px = lerp(lerp(0.07, 0.06, 1 - aim), -0.02, spr), py = lerp(lerp(0.34, 0.5, aim), 0.36, spr), pz = lerp(lerp(-0.26, -0.12, aim), -0.2, spr);
  g.position.x = damp(g.position.x, px, 12, dt); g.position.y = damp(g.position.y, py, 12, dt); g.position.z = damp(g.position.z, pz + (st.recoil || 0) * 0.08, 20, dt);
  g.rotation.x = damp(g.rotation.x, lerp(lerp(-0.55, 0, aim), -0.25, spr), 12, dt);
  g.rotation.y = damp(g.rotation.y, lerp(lerp(0.12, -0.04, aim), 0.95, spr), 12, dt);
  g.rotation.z = damp(g.rotation.z, lerp(0, 0.4, spr), 12, dt);
  if (st.skipIK) return;
  g.updateMatrix();
  armIK(m.armR, m.elR, _gt.copy(GRIP_R).applyMatrix4(g.matrix), 1);
  armIK(m.armL, m.elL, _gt2.copy(GRIP_L).applyMatrix4(g.matrix), -1);
  if (m.custom) m.custom(m, st, dt);
}
/* LOD, by quality setting: [detail off, shadow off, instanced] metres. Level 0 is the whole man; level 1 (past the first figure) drops
   the straps, pouches, face and gloves; past the second he stops casting a shadow (a figure that far off throws a smudge nobody
   sees, and each part costs a draw in the shadow pass: 100+ soldiers doubled the frame); past the third (Actors only, see actorFar
   in 03c-bg-troops.js) he is drawn as one instance of the baked background body, his own joints no longer posed */
const SOLDIER_LOD = { low: [25, 45, 53], medium: [32, 55, 63], high: [38, 60, 68], ultra: [50, 80, 88] }; /* the third = the shadow line + 8: back on his own model (8 m in) just as his shadow would start */
/* menNear(k): for a scene that puts a crowd right in front of us, the three lines come k times as close (this mission only; menNear(1) ends it) */
const MEN_NEAR = { k: 1, tok: -1, q: null };
function menNear(k) { MEN_NEAR.k = k; MEN_NEAR.tok = G.token; MEN_NEAR.q = (SOLDIER_LOD[SET.quality] || SOLDIER_LOD.high).map((d) => d * k); }
function lodDist() { return MEN_NEAR.k !== 1 && MEN_NEAR.tok === G.token ? MEN_NEAR.q : SOLDIER_LOD[SET.quality] || SOLDIER_LOD.high; }
function soldierLod(m, d) { const Q = lodDist(); const l = d > Q[1] ? 2 : d > Q[0] ? 1 : 0; if (l === m.lod || !m.det) return; const was = m.lod; m.lod = l;
  if ((l > 0) !== (was > 0)) for (const c of m.det) c.visible = !l;
  if ((l > 1) !== (was > 1)) { if (!m.all) { m.all = []; m.root.traverse((c) => { if (c.isMesh && c.castShadow) m.all.push(c); }); } for (const c of m.all) c.castShadow = l < 2; } }
const _lodS = new THREE.Vector3();
const HELMG = new THREE.SphereGeometry(0.155, 10, 6, 0, TAU, 0, Math.PI * 0.55); HELMG.scale(1, 0.85, 1.08); HELMG.userData.keep = true;

/* ---------------- faces ----------------
   every soldier gets a real face rather than a ball: a jaw and chin, cheekbones, a nose with a bridge and a tip, a brow ridge, eyes
   with whites, brows, ears, lips, hair at the nape and the temples under the helmet; and the named men and women each their own:
   skin, face length and jaw, brows, stubble or a moustache, a scar, a bun. The fine parts hide past LOD range like the rest */
const FACES = {
  '박도현': { skin: 0xc99d7d, jaw: 1.0, long: 1.03, brow: 1.1, browA: 0.05, stub: 0.12, cheek: 0.9, nose: 1.0, hairC: 0x1a1714 },
  '한지운': { skin: 0xb48664, jaw: 1.13, long: 0.98, brow: 1.6, browA: 0.2, stub: 0.75, cheek: 1.1, nose: 1.15, scar: true, hairC: 0x141210 },
  '윤하린': { skin: 0xd8ae8f, jaw: 0.88, long: 0.97, brow: 0.7, browA: 0.0, stub: 0, cheek: 1.0, nose: 0.85, bun: true, lipC: 0x9a5a52, hairC: 0x1c1612 },
  '리선우': { skin: 0xc2946f, jaw: 0.93, long: 1.08, brow: 0.9, browA: 0.1, stub: 0.25, cheek: 1.3, nose: 1.0, hairC: 0x161311 },
  '강태현': { skin: 0xb38767, jaw: 1.09, long: 1.0, brow: 1.4, browA: 0.12, stub: 0.5, stubC: 0x6a645c, mus: true, musC: 0x55504a, cheek: 1.0, nose: 1.2, age: true, hairC: 0x5a5650 },
  '최민석': { skin: 0xc79a78, jaw: 1.05, long: 1.0, brow: 1.2, browA: 0.06, stub: 0.35, cheek: 1.0, nose: 1.05, hairC: 0x1a1714 },
  '문재혁': { skin: 0xbd8f6d, jaw: 1.1, long: 1.04, brow: 1.3, browA: 0.15, stub: 0.6, cheek: 1.05, nose: 1.1, age: true, hairC: 0x2a2622 },
  '에단 콜': { skin: 0xdcb49a, jaw: 1.12, long: 1.05, brow: 1.2, browA: 0.08, beard: true, stubC: 0x5a4430, cheek: 0.9, nose: 1.25, hairC: 0x5a4430, browC: 0x5a4430 },
  '레예스': { skin: 0xb07d58, jaw: 1.02, long: 1.0, brow: 1.4, browA: 0.1, stub: 0.5, mus: true, cheek: 1.0, nose: 1.1, hairC: 0x161210 },
  '로페즈': { skin: 0xa9764f, jaw: 1.06, long: 1.02, brow: 1.3, browA: 0.04, stub: 0.3, cheek: 1.05, nose: 1.1, hairC: 0x161210 },
  '마이어스': { skin: 0xe2bca4, jaw: 1.05, long: 1.06, brow: 1.0, browA: 0.06, stub: 0.15, cheek: 0.85, nose: 1.2, age: true, hairC: 0x8a8580, browC: 0x6a6560 },
};
function faceOf(name) { if (!name) return null; const k = Object.keys(FACES).find((n) => name.startsWith(n)); return k ? FACES[k] : null; }
/* Two dozen faces of each kind, cut once (behind the loading screen, facesReady) and shared: carving a new one for every man was 6 ms
   each, a stall whenever a squad appeared, and its odd-sized parts were kept for good. Skin, jaw, length, brow, stubble all still differ. */
const FACEP = {}, FACEN = 24;
function randomFace(kind) {
  if (G.wsNoMerge) return newFace(kind); const L = FACEP[kind] || (FACEP[kind] = []); if (L.length < FACEN) { const f = newFace(kind); L.push(f); return f; } return pick(L);
}
function facesReady(kinds) {
  for (const k of kinds) { const m = { head: new THREE.Group(), torso: new THREE.Group(), hat: 'helmet', det: [], lod: 0 }; for (let i = 0; i < FACEN; i++) { const L = FACEP[k] || (FACEP[k] = []); if (!L[i]) L.push(newFace(k)); soldierFace(m, L[i]); } }
}
function newFace(kind) {
  const skins = kind === 'foe' ? [0xc89b78, 0xbf9270, 0xd2a888, 0xb88a66, 0xcfa585] : [0xc99d7d, 0xbf9271, 0xd4a988, 0xb78866, 0xc49674, 0xcda080];
  return { skin: pick(skins), jaw: rand(0.92, 1.1), long: rand(0.96, 1.07), brow: rand(0.8, 1.5), browA: rand(-0.02, 0.18), stub: Math.random() < 0.4 ? rand(0.2, 0.7) : 0, cheek: rand(0.85, 1.2), nose: rand(0.9, 1.2), mus: Math.random() < 0.06, hairC: pick([0x141210, 0x1a1714, 0x221d18]) };
}
const FACEG = new WeakMap(), SKINM = new WeakMap();
function soldierFace(m, f, raw = false) { /* raw: the fine parts left as a mesh per material (bgTemplate bakes them by material) */
  if (!f || !m.head) return; if (m.faceG) { for (const g of m.faceG) m.head.remove(g); m.det = m.det.filter((c) => !m.faceG.includes(c)); }
  const H = m.head, sk = mat('skin' + f.skin.toString(16), { color: f.skin, rough: 0.62 }), skD = mat('skinD' + f.skin.toString(16), { color: new THREE.Color(f.skin).multiplyScalar(0.8).getHex(), rough: 0.75 });
  const dark = (c, k) => new THREE.Color(f.skin).lerp(new THREE.Color(c), k).getHex(), J = f.jaw || 1, Lg = f.long || 1;
  const stub = f.beard ? 0.85 : (f.stub || 0), stubM = stub > 0.05 ? mat('stub' + dark(f.stubC || 0x1a1612, stub * 0.42).toString(16), { color: dark(f.stubC || 0x1a1612, stub * 0.42), rough: 0.95 }) : null;
  const hairM = mat('hair' + (f.hairC || 0x161311).toString(16), { color: f.hairC || 0x161311, rough: 0.9 }), browM = mat('brow' + (f.browC || f.hairC || 0x2a2018).toString(16), { color: f.browC || f.hairC || 0x2a2018, rough: 0.9 });
  const white = mat('eyeW', { color: 0xcfc7ba, rough: 0.35 }), iris = mat('eye', { color: 0x141210, rough: 0.3 }), lipM = mat('lip' + (f.lipC || 0x8a5a4a).toString(16), { color: f.lipC || 0x8a5a4a, rough: 0.55 });
  /* the skull itself takes the face's skin and proportions; so does the neck */
  if (m.hm0) { m.hm0.material = sk; m.hm0.scale.set(J * 0.98 + 0.02, Lg, 1); }
  for (const c of m.torso.children) if (c.isMesh && c.material) { const n = SKINM.get(c.material); if (n === undefined ? (SKINM.set(c.material, /^skin/.test(Object.keys(MATS).find((k) => MATS[k] === c.material) || '')), SKINM.get(c.material)) : n) c.material = sk; }
  const put = (core, det) => { H.add(core, det); m.faceG = [core, det]; det.visible = core.visible = !m.lod; m.det.push(core, det); }; /* past LOD range the bare skull is enough: no draw calls for faces nobody can make out */
  const hk = m.hat !== 'none' ? 'g1' : 'g0', had = !raw && !G.wsNoMerge && FACEG.get(f); if (had && had[hk]) { put(had[hk][0].clone(true), had[hk][1].clone(true)); return; }
  const core = new THREE.Group(), det = new THREE.Group();
  const B = (g, w, h, d, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(bg(w, h, d), mt); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = g === core; g.add(me); return me; };
  const Sp = (g, r, sx, sy, sz, mt, x, y, z) => { const me = new THREE.Mesh(sphG(r, sx, sy, sz), mt); me.position.set(x, y, z); me.castShadow = g === core; g.add(me); return me; };
  const yb = 0.12 - 0.118 * Lg; /* where the chin sits drops with a longer face */
  // jaw, chin, cheekbones, ears: the shape of the head (always drawn)
  B(core, 0.112 * J, 0.066, 0.118, sk, 0, 0.052 + (yb - 0.002), -0.028); Sp(core, 0.022, 1.25 * J, 0.8, 0.8, sk, 0, 0.044 + (yb - 0.002) * 0.5, -0.08);
  for (const sx of [-1, 1]) { Sp(core, 0.014, 1.3, 0.65, 0.7, sk, sx * 0.05 * (0.6 + 0.4 * J), 0.104, -0.074 - 0.004 * ((f.cheek || 1) - 1)); Sp(core, 0.022, 0.38, 1, 0.75, sk, sx * 0.097 * (0.7 + 0.3 * J), 0.115, 0.005); }
  // the face: nose, brow ridge, eyes, brows, mouth; stubble or a beard, a moustache, a scar, lines; hair under the helmet
  const nz = f.nose || 1; B(det, 0.02, 0.046 * nz, 0.024, sk, 0, 0.114, -0.106, -0.28, 0, 0); Sp(det, 0.0145 * nz, 1.2, 0.95, 1, sk, 0, 0.092, -0.117); Sp(det, 0.009, 1, 0.8, 1, skD, -0.011, 0.088, -0.112); Sp(det, 0.009, 1, 0.8, 1, skD, 0.011, 0.088, -0.112);
  B(det, 0.088, 0.017, 0.022, sk, 0, 0.147, -0.097);
  for (const sx of [-1, 1]) { B(det, 0.022, 0.01, 0.006, white, sx * 0.036, 0.132, -0.1); B(det, 0.011, 0.011, 0.004, iris, sx * 0.036, 0.132, -0.1035); B(det, 0.03, 0.007, 0.005, skD, sx * 0.036, 0.141, -0.1);
    B(det, 0.037, 0.008 * (f.brow || 1), 0.012, browM, sx * 0.037, 0.153, -0.101, 0, 0, sx * -(f.browA || 0.05)); }
  B(det, 0.04, 0.009, 0.008, lipM, 0, 0.064, -0.103); B(det, 0.034, 0.006, 0.006, skD, 0, 0.072, -0.104);
  if (stubM) { B(det, 0.1135 * J, 0.044, 0.12, stubM, 0, 0.05 + (yb - 0.002), -0.0285); Sp(det, 0.0225, 1.25 * J, 0.8, 0.8, stubM, 0, 0.044 + (yb - 0.002) * 0.5, -0.0805); /* a shadow on the jaw, flush with it, not a lump */ B(det, 0.042, 0.012, 0.01, stubM, 0, 0.077, -0.105);
    if (f.beard) { B(det, 0.11 * J, 0.03, 0.06, stubM, 0, 0.03 + yb, -0.07); } }
  if (f.mus) { const mm = mat('hair' + (f.musC || f.hairC || 0x161311).toString(16), { color: f.musC || f.hairC || 0x161311, rough: 0.9 }); B(det, 0.048, 0.013, 0.012, mm, 0, 0.077, -0.108); }
  if (f.scar) B(det, 0.005, 0.042, 0.004, mat('scar', { color: 0xd49c8c, rough: 0.5 }), 0.052, 0.108, -0.094, 0, 0, 0.35);
  if (f.age) for (const sx of [-1, 1]) B(det, 0.003, 0.03, 0.004, skD, sx * 0.026, 0.08, -0.106, 0, 0, sx * 0.3);
  if (m.hat !== 'none') { B(det, 0.17 * J, 0.06, 0.05, hairM, 0, 0.13, 0.082); for (const sx of [-1, 1]) B(det, 0.012, 0.04, 0.03, hairM, sx * 0.094 * (0.7 + 0.3 * J), 0.13, -0.02); }
  if (f.bun) Sp(det, 0.036, 1.1, 0.9, 1, hairM, 0, 0.125, 0.118);
  mergeLocal(core); mergeLocal(det); if (!raw && !G.wsNoMerge) solFace(det); core.traverse((c) => { c.castShadow = false; }); /* the face sits inside the head's and the helmet's shadow */
  if (!raw && !G.wsNoMerge) { for (const g of [core, det]) g.traverse((c) => { if (c.isMesh) c.geometry.userData.keep = true; }); const e = had || {}; e[hk] = [core.clone(true), det.clone(true)]; FACEG.set(f, e); }
  put(core, det);
}
