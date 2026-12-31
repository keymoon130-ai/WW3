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
  const wrap = (parent, C) => { const b = new THREE.Mesh(lfGeo(lfRings(C, 2), { seg: 16 }), white); b.castShadow = true; parent.add(b); }; /* gauze wound round: the turns stand out as ridges */
  const turns = (y0, y1, n, rx, rz, z, k = 0.0035) => { const C = []; for (let i = 0; i <= n * 2; i++) C.push([lerp(y0, y1, i / n / 2), 0, z, rx + (i % 2 ? k : -k), rz + (i % 2 ? k : -k), 2.1, 0.001, i % 2 ? 1 : 0.8]); return C; };
  if (o.head !== false) wrap(m.head, turns(0.142, 0.196, 3, 0.083, 0.098, 0.007));
  if (o.leg !== false) { wrap(m.legR, turns(-0.36, -0.2, 5, 0.096, 0.104, 0)); }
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
  kr() { return this.m('krflag', (g, w, h) => { g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, w, h); const x = w / 2, y = h / 2, r = 21; g.save(); g.translate(x, y); g.rotate(0.59); g.fillStyle = '#c23a3c'; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.arc(r / 2, 0, r / 2, 0, Math.PI, false); g.arc(-r / 2, 0, r / 2, 0, Math.PI, true); g.fill(); g.fillStyle = '#23407e'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.arc(-r / 2, 0, r / 2, Math.PI, 0, true); g.arc(r / 2, 0, r / 2, 0, Math.PI, false); g.fill(); g.restore(); g.fillStyle = '#1a1a1a'; for (const [dx, dy, a] of [[-42, -26, -0.59], [42, 26, -0.59], [42, -26, 0.59], [-42, 26, 0.59]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(a); for (const q of [-6, -1.5, 3]) g.fillRect(q, -8, 3, 16); g.restore(); } }, 128, 86); },
  us() { return this.m('usflag', (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#d8d2c4' : '#8e2c30'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#2a3354'; g.fillRect(0, 0, w * 0.42, h * 7 / 13); g.fillStyle = '#d8d2c4'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) g.fillRect(5 + c * 8.5, 5 + r * 8, 2.6, 2.6); }, 128, 78); },
  ru() { return this.m('ruflag', (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#1f4fa8'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#d42a1e'; g.fillRect(0, 2 * h / 3, w, h / 3 + 1); }, 128, 84); },
};
/* ---- one man, a handful of draws ----
   A soldier used to be a mesh per joint per material: 33 of them, some 65 draws a man with his shadow and the AO pass, so the dozen
   nearest men were a third of a beach. The template's meshes are now joined into a few whose vertices follow the joints on the card
   (sleeves and trousers follow two, so they bend at the elbow and the knee): his camouflage, everything of one plain colour (colour, roughness and metal carried per vertex),
   and the small kit that soldierLod hides. The rifle, the neck (it takes the face's skin) and the insignia stay meshes of their own.
   The joints are the same Object3Ds as ever: posing, hiding a limb or a rifle and hanging things on them all work as before. */
const SOLB = ['hips', 'legL', 'kneeL', 'legR', 'kneeR', 'torso', 'head', 'armR', 'elR', 'armL', 'elL'], SOLBP = [-1, 0, 1, 0, 3, 0, 5, 5, 7, 5, 9],
  SOLBO = [[0, 0.95, 0], [-0.105, 0.89, 0], [-0.105, 0.43, 0], [0.105, 0.89, 0], [0.105, 0.43, 0], [0, 0.99, 0], [0, 1.61, 0], [0.205, 1.505, 0], [0.205, 1.225, 0], [-0.205, 1.505, 0], [-0.205, 1.225, 0]]; /* where the joints stand with every angle nought: the vertices are in that pose */
class SolRig {
  constructor(mesh) { this.mesh = mesh; this.j = []; mesh.parent.traverse((c) => { const i = SOLB.indexOf(c.userData.sk); if (i >= 0 && !this.j[i]) this.j[i] = c; });
    this.d = new Float32Array(256); this.v = []; this.inv = new THREE.Matrix4(); this.M = new THREE.Matrix4(); this.boneTexture = null; }
  computeBoneTexture() { this.boneTexture = new THREE.DataTexture(this.d, 8, 8, THREE.RGBAFormat, THREE.FloatType); this.boneTexture.needsUpdate = true; return this; }
  /* each joint in the man's own frame (small numbers: no jitter two kilometres from the origin); a hidden joint folds up to nothing */
  update() { const d = this.d; let ch = false; this.inv.copy(this.mesh.matrixWorld).invert();
    for (let i = 0; i < SOLB.length; i++) { const j = this.j[i], p = SOLBP[i], on = !!j && j.visible && (p < 0 || this.v[p] === p), o = i * 16; this.v[i] = on ? i : p >= 0 && this.v[p] !== p ? this.v[p] : -2 - i; /* (v: itself, or the joint it folded up at) */
      const e = this.M.multiplyMatrices(this.inv, (on || !j ? j || this.mesh : this.j[-2 - this.v[i]] || j).matrixWorld).elements, B = SOLBO[i]; if (on) { e[12] -= e[0] * B[0] + e[4] * B[1] + e[8] * B[2]; e[13] -= e[1] * B[0] + e[5] * B[1] + e[9] * B[2]; e[14] -= e[2] * B[0] + e[6] * B[1] + e[10] * B[2]; } else for (let k = 0; k < 12; k++) e[k] = 0;
      for (let k = 0; k < 16; k++) { const x = Math.fround(e[k]); if (d[o + k] !== x) { d[o + k] = x; ch = true; } } }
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
  const N = 16, S = N + 1, V = new Float32Array(tot * S), K = new Int32Array(tot * S), idx = new Uint32Array(tot), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let hs = 1024, n = 0, qi = 0; while (hs < tot * 2) hs *= 2; const H = new Int32Array(hs).fill(-1);
  for (const [c, b, M] of L) { const g = c.geometry, p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv, gc = g.attributes.color, bw = skin && g.attributes.bw, O = skin ? SOLBO[b] : [0, 0, 0], m = c.material; nm.getNormalMatrix(M);
    const ex = plain ? [m.color.r, m.color.g, m.color.b, m.roughness, m.metalness, m.metalness >= 0.3 ? 1.15 / 0.55 : 1] : [1, 1, 1, 0, 0, 0];
    for (let q = 0, Q = g.index ? g.index.count : p.count; q < Q; q++) { const i = g.index ? g.index.getX(q) : q, o = n * S; /* written at the end of the list; kept only if it is new */
      v.fromBufferAttribute(p, i).applyMatrix4(M); V[o] = v.x + O[0]; V[o + 1] = v.y + O[1]; V[o + 2] = v.z + O[2]; v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); V[o + 3] = v.x; V[o + 4] = v.y; V[o + 5] = v.z;
      V[o + 6] = u && !plain ? u.getX(i) : 0; V[o + 7] = u && !plain ? u.getY(i) : 0; for (let k = 0; k < 6; k++) V[o + 8 + k] = ex[k] * (gc && k < 3 ? gc.array[i * 3 + k] : 1); V[o + 14] = bw ? bw.array[i * 2] : 0; V[o + 15] = bw ? bw.array[i * 2 + 1] : 0; V[o + N] = b;
      let h = 17; for (let k = 0; k < S; k++) { const x = K[o + k] = Math.round(V[o + k] * 1e4); h = Math.imul(h ^ x, 0x9e3779b1); h ^= h >>> 15; }
      let at = h & (hs - 1); for (;; at = (at + 1) & (hs - 1)) { const e = H[at]; if (e < 0) { H[at] = n; idx[qi++] = n++; break; } let same = true; for (let k = 0; k < S; k++) if (K[e * S + k] !== K[o + k]) { same = false; break; } if (same) { idx[qi++] = e; break; } } } }
  const geo = new THREE.BufferGeometry(), at = (name, o, w) => { const a = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let k = 0; k < w; k++) a[i * w + k] = V[i * S + o + k]; geo.setAttribute(name, new THREE.BufferAttribute(a, w)); };
  at('position', 0, 3); at('normal', 3, 3); at('color', 8, 3); if (plain) at('aRM', 11, 3); else at('uv', 6, 2); geo.setIndex(new THREE.BufferAttribute(n < 65535 ? new Uint16Array(idx) : idx, 1));
  if (skin) { const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const w = Math.round(V[i * S + 15] * 255); si[i * 4] = V[i * S + N]; si[i * 4 + 1] = V[i * S + 14]; sw[i * 4] = 255 - w; sw[i * 4 + 1] = w; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    /* the bounds are a whole man's, whatever he is doing */
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(-0.4, 0, -0.9), new THREE.Vector3(0.4, 1.85, 0.4)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2.2); }
  else geo.computeBoundingSphere();
  return geo;
}
/* the template's joint meshes joined (once a kind) */
function solSkin(m) {
  const small = new Set(m.det), body = [], kit = [], maps = new Map(), gone = [], I = new THREE.Matrix4();
  for (const j of SOLB) for (const c of m[j].children) { if (!c.isMesh || c.material.transparent) continue;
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
/* building a soldier is mostly merging his parts (≈70 ms a man). Every man of one kind comes out the same before his face goes on, so
   the merged body is built once per kind (per mission) and each new man is a copy sharing its geometry and materials (≈3 ms):
   no hitch when a squad or a wave of fifty appears at once. The workshop (wsNoMerge) still builds every one from parts. */
const SOLT = {}, SOLK = ['hips', 'legL', 'legR', 'kneeL', 'kneeR', 'torso', 'head', 'armR', 'armL', 'elR', 'elL', 'gun', 'muzzle'];
function makeSoldierMesh(styleName, o = {}) {
  const fc = o.face || randomFace(faceKind(styleName, o.civ)); o = Object.assign({}, o, { face: fc }); if (!o.skin && fc.tone) o.skin = FTONE[fc.tone];
  if (G.wsNoMerge) return buildSoldierMesh(styleName, o);
  const key = [styleName, o.civ || '', o.heavy ? 1 : 0, o.unarmed ? 1 : 0, o.armband ? 1 : 0, o.skin || '', o.ak ? 1 : 0, o.look || '', o.bare ? 1 : 0, o.nopack ? 1 : 0].join('|'); let t = SOLT[key];
  if (!t || t.tok !== G.token) { const m0 = buildSoldierMesh(styleName, Object.assign({}, o, { _tpl: true })); for (const k of SOLK) if (m0[k]) m0[k].userData.sk = k;
    solSkin(m0); for (const c of m0.det) c.userData.solDet = true;
    /* the smallest parts (buckles, grip, chin strap: under 7 cm) cast no shadow of their own: it falls inside the body's, a draw each in the shadow pass for nothing */
    m0.root.updateMatrixWorld(true); m0.root.traverse((c) => { if (!c.isMesh || !c.castShadow) return; if (!c.geometry.boundingSphere) c.geometry.computeBoundingSphere(); if (c.geometry.boundingSphere.radius * c.getWorldScale(_lodS).x < 0.07) c.castShadow = false; });
    t = SOLT[key] = { tok: G.token, m0 }; }
  const root = t.m0.root.clone(true), m = { hat: t.m0.hat, civ: t.m0.civ, root, det: [], lod: 0 }; root.userData.soldier = true; /* (shadowLOD: a crew or passengers inside an aircraft cast none) */
  root.traverse((c) => { if (c.userData.sk) m[c.userData.sk] = c; if (c.isMesh && c.userData.solDet) m.det.push(c); });
  soldierFace(m, fc); if (fc === FACES['박도현'] && G.mission && G.mission.id === 'm7') m7DeadRadio(m);
  poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0 }, 1);
  return m;
}
/* one man from parts: cloth and kit lofted (02a-body.js) onto the joints. Kit marked as detail (det) is hidden at a distance.
   o.look (civilians): puffer, coat, jacket, suit; else by the colour */
function buildSoldierMesh(styleName, o = {}) {
  const st = STYLES[styleName] || STYLES.rok, civ = !!o.civ, foe = styleName.startsWith('enemy'), ru = styleName === 'enemy2', pla = styleName === 'enemy', kpa = styleName === 'kpa', us = styleName === 'usmc', rok = styleName === 'rok' && !civ, off = !!st.beret && !civ, rig = ru || kpa, k = o.raw ? 0.62 : 1, sg = (n) => Math.max(6, Math.round(n * k / 2) * 2), sb = k < 1 ? 2 : 3;
  const look = civ ? o.look || (G.mission && G.mission.act === 0 ? (((o.civ >> 16) & 255) + ((o.civ >> 8) & 255) + (o.civ & 255) < 240 ? 'suit' : 'jacket') /* the assembly hall: party men in dark suits */ : ['puffer', 'coat', 'jacket', 'puffer'][(o.civ ^ (o.civ >> 7)) & 3]) : null;
  const shoeK = look === 'suit' || look === 'coat' ? 1 : (o.civ >> 5) & 1;
  const cloth = clothMat(civ ? o.civ : st.camo), pants = civ ? clothMat(look === 'suit' ? o.civ : [0x2b3242, 0x33343a, 0x4a4338, 0x232428][(o.civ >> 3) & 3]) : cloth;
  const vest = mat('vest' + st.vest, { color: st.vest, rough: 0.88 }), vest2 = mat('vest2' + st.vest, { color: new THREE.Color(st.vest).multiplyScalar(0.74).getHex(), rough: 0.92 }), vest3 = mat('vest3' + st.vest, { color: new THREE.Color(st.vest).multiplyScalar(1.14).getHex(), rough: 0.88 }), helm = mat('helm' + st.helm, { color: st.helm, rough: 0.72 });
  const skin = mat('skin' + (o.skin || ''), { color: o.skin || 0xc49a7c, rough: 0.7 }), boot = mat('boot' + (us ? 'T' : ''), { color: us ? 0x7a6443 : 0x211f1c, rough: 0.7 }), sole = mat('sole' + (civ ? 'W' : ''), { color: civ ? 0xc9c6bf : 0x0e0e0e, rough: 0.9 }), gunM = mat('gunM', { color: 0x1a1b1c, rough: 0.5, metal: 0.4 }), gunM2 = mat('gunM2', { color: 0x2c2d2a, rough: 0.7 });
  const glove = mat(us ? 'gloveT' : 'glove', { color: us ? 0x5c4c34 : 0x2a2a26, rough: 0.9 }), strap = mat('strap', { color: 0x23241c, rough: 0.92 }), hand = civ || off ? skin : glove;
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = 0.95; root.add(hips); const torso = new THREE.Group(); torso.position.y = 0.04; hips.add(torso); const head = new THREE.Group(); head.position.y = 0.62; torso.add(head);
  const add = (p, g, m, det) => { const me = new THREE.Mesh(g, m); me.castShadow = true; me.userData.det = !!det; p.add(me); return me; };
  /* a block of kit: x, y, z, then turned */
  const S = (p, w, h, d, m, x, y, z, det = true, rx = 0, ry = 0, rz = 0) => { const me = add(p, sboxG(w, h, d), m, det); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); return me; };
  const bar = (p, a, b, w, t, m, det = true) => { const d = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), me = add(p, mbg(w, l, t), m, det); me.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); me.quaternion.setFromUnitVectors(_barUp, d.normalize()); return me; };
  const J = { hips: 0, legL: 1, kneeL: 2, legR: 3, kneeR: 4, torso: 5, head: 6, armR: 7, elR: 8, armL: 9, elL: 10 };

  /* ---- legs: one trouser from the hip to the boot ---- */
  const legs = []; const loose = civ ? 0.96 : ru ? 1.06 : 1;
  for (const sx of [-1, 1]) {
    const thigh = new THREE.Group(); thigh.position.set(sx * 0.105, -0.06, 0); hips.add(thigh); const knee = new THREE.Group(); knee.position.y = -0.46; thigh.add(knee); const jt = sx < 0 ? J.legL : J.legR, jk = sx < 0 ? J.kneeL : J.kneeR;
    const q = (t, z, rx, rz, f = 0.0035, sh = 1, x = 0) => [t, x * sx, z, rx * loose, rz * loose, 2.1, f, sh];
    const R = lfRings(civ ? [q(-0.835, 0.006, 0.058, 0.068, 0.002, 0.8), q(-0.8, 0.006, 0.062, 0.072, 0.005), q(-0.7, 0.012, 0.062, 0.07, 0.004), q(-0.58, 0.012, 0.064, 0.072, 0.002), q(-0.46, -0.002, 0.066, 0.072, 0.005), q(-0.34, -0.004, 0.075, 0.08, 0.002), q(-0.2, 0, 0.087, 0.096, 0.002), q(-0.08, 0.002, 0.094, 0.108, 0.005, 0.95), q(0.0, 0.004, 0.09, 0.108, 0.004, 0.85), q(0.05, 0.004, 0.07, 0.09, 0, 0.8)]
      : [q(-0.715, 0.008, 0.05, 0.056, 0, 0.6), q(-0.7, 0.008, 0.066, 0.074, 0.004, 0.8), q(-0.655, 0.01, 0.074, 0.083, 0.005), q(-0.57, 0.014, 0.072, 0.081, 0.004), q(-0.5, 0.004, 0.069, 0.077, 0.006), q(-0.44, -0.003, 0.072, 0.077, 0.006), q(-0.34, -0.003, 0.08, 0.086, 0.004), q(-0.2, 0, 0.092, 0.1, 0.003), q(-0.08, 0.002, 0.097, 0.11, 0.006, 0.95), q(0.0, 0.004, 0.092, 0.11, 0.004, 0.85), q(0.05, 0.004, 0.07, 0.09, 0, 0.8)], sb);
    let cut = 0; R.forEach((r, i) => { if (Math.abs(r[0] + 0.46) < Math.abs(R[cut][0] + 0.46)) cut = i; }); const kn = (y) => lfS(-0.385, -0.535, y), inn = (a) => 1 - 0.16 * Math.max(0, -Math.cos(a) * sx);
    const lo = { seg: sg(14), seed: sx * 2 + 3, shade: inn }; add(thigh, lfGeo(R, { ...lo, from: cut, cap1: 1, w: (y) => y > -0.2 ? [J.hips, lfS(-0.09, 0.05, y) * 0.8] : [jk, kn(y)] }), pants); add(knee, lfGeo(R, { ...lo, to: cut, cap0: 1, off: [0, 0.46, 0], w: (y) => [jt, 1 - kn(y)] }), pants);
    if (!civ) { /* the cargo pocket and its flap; a knee pad on two straps */
      S(thigh, 0.035, 0.15, 0.135, pants, sx * 0.094, -0.265, 0.008, false, 0, 0, sx * 0.05); S(thigh, 0.04, 0.045, 0.14, pants, sx * 0.0985, -0.2, 0.008, true, 0, 0, sx * 0.05);
      if (!kpa) { S(knee, 0.105, 0.135, 0.04, vest2, 0, -0.012, -0.072, false, -0.06); S(knee, 0.076, 0.085, 0.03, strap, 0, -0.008, -0.09, true, -0.06); for (const y of [-0.05, 0.03]) { const b = add(knee, lfBand(R, y - 0.46, 0.02, 0.005, 12), strap, true); b.position.y = 0.46; } }
      if (sx > 0 && !rig) { S(thigh, 0.045, 0.17, 0.085, gunM2, 0.115, -0.17, -0.005, true, 0.1); S(thigh, 0.05, 0.05, 0.05, gunM, 0.12, -0.085, 0.012, true, 0.35); for (const y of [-0.15, -0.23]) add(thigh, lfBand(R, y, 0.022, 0.007, 12), strap, true); }
      if (sx < 0 && us) S(thigh, 0.05, 0.13, 0.11, vest2, -0.115, -0.13, 0.01);
    }
    /* boot: the shaft, the foot along z, the sole */
    const sh = civ ? 0.9 : 1; add(knee, lfGeo(lfRings([[-0.4, 0, 0.012, 0.036, 0.052], [-0.37, 0, 0.012, 0.038, 0.05, 2, 0.002], [-0.31, 0, 0.012, 0.041, 0.048, 2, 0.002], [-0.22, 0, 0.012, 0.047, 0.054, 2]].filter((r) => !civ || r[0] < -0.3), 2), { seg: sg(12) }), civ ? mat('civshoe' + (shoeK), { color: shoeK ? 0x2a2624 : 0x6d6f73, rough: 0.7 }) : boot);
    const F = lfRings([[0.078, 0, -0.417, 0.02, 0.024, 2.4], [0.066, 0, -0.41, 0.034, 0.042, 2.5], [0.02, 0, -0.402, 0.037, 0.05, 2.5], [-0.035, 0, -0.403, 0.038, 0.049, 2.4], [-0.085, sx * 0.003, -0.418, 0.044, 0.037, 2.4], [-0.135, sx * 0.004, -0.427, 0.046, 0.031, 2.4], [-0.172, sx * 0.002, -0.431, 0.038, 0.025, 2.3], [-0.19, 0, -0.436, 0.018, 0.014, 2]], 2);
    add(knee, lfGeo(F, { seg: sg(12), axis: 'z', cap0: 1, cap1: 1, clip: -0.443 }), civ ? MATS['civshoe' + (shoeK)] : boot); const Q = F.map((r) => [r[0] * 1.03, r[1], -0.449, r[3] + 0.0045, 0.0115, 6]); add(knee, lfGeo(Q, { seg: 12, axis: 'z', cap0: 1, cap1: 1 }), sole);
    if (!civ) for (let i = 0; i < 4; i++) S(knee, 0.042 - i * 0.002, 0.006, 0.01, strap, 0, -0.36 + i * 0.026 - 0.012, -0.045 + i * 0.0035, true, 0.4);
    legs.push({ thigh, knee });
  }

  /* ---- hips, jacket ---- */
  add(hips, lfGeo(lfRings([[-0.15, 0, 0.004, 0.05, 0.07, 2, 0, 0.6], [-0.12, 0, 0.004, 0.125, 0.108, 2.2, 0.003, 0.75], [-0.06, 0, 0.002, 0.178, 0.122, 2.2, 0.003, 0.9], [0.02, 0, 0, 0.17, 0.116, 2.2, 0.002], [0.09, 0, 0, 0.155, 0.11, 2.2]], sb), { seg: sg(20), cap0: 1 }), pants);
  const long = look === 'coat' ? 0.3 : 0, bulk = look === 'puffer' ? 0.026 : ru ? 0.014 : civ ? 0.006 : 0, puff = look === 'puffer';
  let B = [[-0.125 - long, 0, 0.004, 0.184 + long * 0.15, 0.136 + long * 0.1, 2.3, 0.005, 0.82], [-0.07 - long * 0.4, 0, 0.003, 0.18 + long * 0.12, 0.132 + long * 0.06, 2.3, 0.005], [0.03, 0, 0.002, 0.166, 0.121, 2.3, 0.006], [0.14, 0, 0, 0.177, 0.127, 2.3, 0.005], [0.27, 0, -0.002, 0.192, 0.137, 2.35, 0.003], [0.38, 0, 0, 0.197, 0.133, 2.4, 0.003], [0.46, 0, 0.004, 0.196, 0.114, 2.3, 0.003], [0.505, 0, 0.006, 0.193, 0.096, 2, 0.002], [0.535, 0, 0.007, 0.16, 0.084, 2, 0.001], [0.556, 0, 0.007, 0.105, 0.076, 2, 0.001], [0.572, 0, 0.006, 0.077, 0.072, 2], [0.59, 0, 0.002, 0.07, 0.073, 2], [0.608, 0, -0.004, 0.0725, 0.077, 2, 0, 0.9]];
  if (rok || us || pla) B = B.map((r) => { r = r.slice(); if (r[0] < 0.12) { r[3] += 0.004; } return r; });
  B = B.map((r) => { const e = r[0] < 0.5 ? bulk : r[0] > 0.565 ? bulk * 0.5 : bulk * 0.8; r = r.slice(); r[3] += e; r[4] += e; return r; }); if (civ) B.forEach((r) => { if (r[0] > 0.2 && r[0] < 0.54) r[3] -= 0.011; else if (long && r[0] > 0 && r[0] < 0.1) { r[3] += 0.02; r[4] += 0.006; } }); /* no body armour to square the shoulders */ const BR = lfRings(B, puff ? 4 : sb);
  if (puff) BR.forEach((r) => { const f = Math.abs(Math.sin(r[0] * 44)); if (r[0] < 0.56) { r[3] += 0.011 * f - 0.006; r[4] += 0.011 * f - 0.006; r[7] = 0.72 + 0.28 * Math.min(1, f * 1.7); r[6] = 0.002; } });
  add(torso, lfGeo(BR, { seg: sg(22), cap1: 1, seed: 1, shade: (a, y) => 1 - 0.3 * Math.pow(Math.abs(Math.cos(a)), 4) * lfS(0.05, 0.35, y) * lfS(0.52, 0.42, y), w: (y) => [J.hips, lfS(0.06, -0.1, y)] }), cloth);
  if (civ) { /* zip, pockets, a hood or a scarf; the suit: shirt, tie, lapels */
    const zt = (y) => lfAt(BR, y)[2] - lfAt(BR, y)[4];
    if (look === 'suit') { const w = mat('shirtW', { color: 0xe4e4e0, rough: 0.8 }), tie = mat('tieR', { color: 0x6a1c22, rough: 0.6 }); const n = 7, Y = (q) => 0.29 + q * 0.265 / n; /* short lengths that follow the chest */
      for (let q = 0; q < n; q++) { const a = Y(q), b = Y(q + 1.06), sw = 0.012 + (q + 1) * 0.0115; bar(torso, [0, a, zt(a) + 0.001], [0, b, zt(b) + 0.001], sw * 1.5, 0.012, w, false); bar(torso, [0, a, zt(a) - 0.003], [0, b, zt(b) - 0.003], Math.min(sw, q === n - 1 ? 0.034 : 0.03 - q * 0.0018), 0.012, tie, false);
        for (const s of [-1, 1]) { const x = (t) => s * (0.016 + (t - 0.29) * 0.2), zx = (t) => zt(t) + 0.004 * (t - 0.29) / 0.26; bar(torso, [x(a), a, zx(a) - 0.002], [x(b), b, zx(b) - 0.002], 0.03 + Math.sin((q + 0.5) / n * Math.PI) * 0.016, 0.014, cloth, false); } }
      for (const y of [0.24, 0.16]) S(torso, 0.012, 0.012, 0.008, strap, 0.012, y, zt(y) - 0.003); S(torso, 0.05, 0.012, 0.008, w, 0.095, 0.4, zt(0.4) * 0.93, true, 0, -0.3); add(torso, lfBand(BR, 0.588, 0.05, 0.004, 14), w, false); }
    else { for (let i = 0; i < 9; i++) { const a = -0.1 + i * 0.077; bar(torso, [0, a, zt(a) - 0.003], [0, a + 0.078, zt(a + 0.078) - 0.003], 0.011, 0.012, strap); } for (const s of [-1, 1]) S(torso, 0.012, 0.11, 0.012, strap, s * 0.115, 0.03, zt(0.03) * 0.86, true, 0, 0, s * -0.3);
      if (((o.civ >> 9) & 1) || puff) add(torso, lfGeo(lfRings([[0.44, 0, 0.12, 0.06, 0.05], [0.5, 0, 0.115, 0.115, 0.07, 2.2, 0.004], [0.56, 0, 0.09, 0.125, 0.075, 2.2, 0.004], [0.6, 0, 0.07, 0.1, 0.055, 2, 0.003], [0.605, 0, 0.065, 0.06, 0.03, 2, 0, 0.5]], 2), { seg: sg(14), cap0: 1, cap1: 1 }), cloth);
      else add(torso, lfGeo(lfRings([[0.545, 0, 0.002, 0.095, 0.09, 2, 0.004, 0.7], [0.57, 0, 0, 0.102, 0.1, 2, 0.007], [0.6, 0, -0.002, 0.092, 0.095, 2, 0.007], [0.63, 0, -0.002, 0.08, 0.086, 2, 0.004], [0.625, 0, 0, 0.06, 0.06, 2, 0, 0.5]], 2), { seg: sg(14) }), clothMat([0x7a3034, 0x4a4f58, 0x8a7f6c, 0x2f4238][(o.civ >> 4) & 3])); }
  } else {
    /* the belt with its pouches */
    const W0 = lfRings(B.map((r) => [r[0] + 0.04, ...r.slice(1)]), 1); add(hips, lfBand(W0, 0.035, 0.045, 0.007, sg(20)), strap); S(hips, 0.055, 0.042, 0.016, gunM2, 0, 0.035, -0.136 - bulk);
    if (!off) { S(hips, 0.055, 0.12, 0.1, vest2, -0.195 - bulk, -0.005, 0.03); S(hips, 0.12, 0.1, 0.055, vest2, -0.07, 0.0, 0.15 + bulk); if (rig || us) { S(hips, 0.07, 0.16, 0.075, vest, 0.12, -0.02, 0.145 + bulk); S(hips, 0.032, 0.03, 0.032, gunM2, 0.12, 0.07, 0.145 + bulk); } }
    const z0 = 0.004;
    if (rig) { /* a chest rig: a panel round the ribs, four pouches, crossed straps; the Russians a fur collar over the smock */
      const V = lfRings([[0.17, 0, 0, 0.18 + bulk, 0.132 + bulk, 2.4], [0.2, 0, 0, 0.19 + bulk, 0.14 + bulk, 2.4], [0.34, 0, 0, 0.202 + bulk, 0.146 + bulk, 2.4], [0.37, 0, 0, 0.195 + bulk, 0.138 + bulk, 2.4]], 2); add(torso, lfGeo(V, { seg: sg(20) }), vest);
      for (const px of [-0.135, -0.046, 0.046, 0.135]) { const zz = -0.158 - bulk + Math.abs(px) * 0.16, ry = px * -1.6; S(torso, 0.082, 0.15, 0.045, vest2, px, 0.262, zz, false, 0, ry); S(torso, 0.086, 0.06, 0.05, vest, px, 0.315, zz, true, 0, ry); S(torso, 0.014, 0.03, 0.054, strap, px, 0.28, zz, true, 0, ry); }
      for (const s of [-1, 1]) { bar(torso, [s * 0.115, 0.35, -0.14 - bulk], [s * 0.098, 0.54, -0.07 - bulk * 0.7], 0.038, 0.012, strap); bar(torso, [s * 0.098, 0.54, -0.07 - bulk * 0.7], [s * 0.09, 0.535, 0.09 + bulk], 0.038, 0.012, strap); bar(torso, [s * 0.09, 0.535, 0.09 + bulk], [s * -0.1, 0.36, 0.142 + bulk], 0.038, 0.012, strap); }
      if (ru) add(torso, lfGeo(lfRings([[0.54, 0, 0.004, 0.115, 0.1, 2, 0.004, 0.7], [0.565, 0, 0, 0.122, 0.112, 2, 0.006], [0.605, 0, 0, 0.105, 0.102, 2, 0.006], [0.625, 0, 0, 0.088, 0.088, 2, 0.003], [0.615, 0, 0, 0.065, 0.065, 2, 0, 0.5]], 2), { seg: sg(16) }), mat('fur', { color: 0x4a4a42, rough: 1 })); else S(torso, 0.24, 0.2, 0.09, vest2, 0, 0.36, 0.18, false);
    } else if (!off) { /* the plate carrier: cut away at the arms, webbing across it, magazines in three pouches, an admin pouch, the radio */
      const V = lfRings([[0.125, 0, z0, 0.17, 0.128, 2.6, 0, 0.7], [0.135, 0, z0, 0.196, 0.15, 2.6, 0, 0.85], [0.2, 0, z0, 0.206, 0.158, 2.7], [0.31, 0, z0, 0.215, 0.165, 2.7], [0.38, 0, z0, 0.208, 0.166, 2.8], [0.43, 0, z0, 0.172, 0.162, 3], [0.5, 0, z0, 0.15, 0.15, 3], [0.53, 0, z0 + 0.002, 0.142, 0.13, 2.8], [0.538, 0, z0 + 0.002, 0.11, 0.1, 2.4, 0, 0.6]], 2); add(torso, lfGeo(V, { seg: sg(24), cap1: 0 }), vest);
      for (const y of [0.165, 0.2, 0.405, 0.44, 0.475]) add(torso, lfBand(V, y, 0.017, 0.0035, 18), y > 0.4 ? vest3 : vest2, true);
      for (const s of [-1, 1]) { S(torso, 0.056, 0.03, 0.2, vest, s * 0.112, 0.55, 0.002, false, 0, 0, s * -0.3); S(torso, 0.05, 0.034, 0.1, vest2, s * 0.114, 0.562, 0, true, 0, 0, s * -0.3); }
      for (const px of [-0.1, 0, 0.1]) { const zz = -0.182 + Math.abs(px) * 0.09, ry = px * -1; S(torso, 0.03 + 0.03, 0.05, 0.022, gunM, px, 0.33, zz, true, 0.06, ry); S(torso, 0.088, 0.125, 0.04, vest2, px, 0.255, zz, false, 0, ry); S(torso, 0.09, 0.03, 0.046, vest3, px, 0.225, zz, true, 0, ry); S(torso, 0.016, 0.1, 0.045, strap, px, 0.285, zz - 0.001, true, 0, ry); }
      S(torso, 0.17, 0.08, 0.028, vest2, 0.0, 0.42, -0.176); S(torso, 0.175, 0.024, 0.034, vest3, 0, 0.452, -0.175); S(torso, 0.07, 0.028, 0.03, vest3, 0.03, 0.49, -0.155, true, 0.2);
      S(torso, 0.06, 0.125, 0.042, gunM2, -0.165, 0.33, -0.125, false, 0, 0.6); S(torso, 0.066, 0.09, 0.05, vest2, -0.166, 0.3, -0.126, true, 0, 0.6); bar(torso, [-0.18, 0.39, -0.12], [-0.176, 0.66, -0.07], 0.007, 0.007, strap); S(torso, 0.04, 0.11, 0.09, vest2, 0.222, 0.24, 0.02, true); S(torso, 0.014, 0.075, 0.022, mat('tqR', { color: 0x6e3a24, rough: 0.85 }), 0.118, 0.4, -0.168, true, 0, 0, 0.15);
      if (!pla && !o.nopack) { /* the assault pack: lid, front pocket, side pouches, compression straps, the shoulder straps coming over */
        add(torso, lfGeo(lfRings([[0.1, 0, 0.235, 0.115, 0.05, 3.4, 0, 0.75], [0.125, 0, 0.24, 0.142, 0.072, 3.6, 0.002], [0.3, 0, 0.245, 0.15, 0.08, 3.6, 0.003], [0.46, 0, 0.238, 0.142, 0.072, 3.4, 0.003], [0.51, 0, 0.225, 0.11, 0.05, 3]], 2), { seg: sg(16), cap0: 1, cap1: 1 }), us ? vest : cloth); S(torso, 0.22, 0.19, 0.055, vest2, 0, 0.24, 0.33, false); S(torso, 0.225, 0.03, 0.06, vest, 0, 0.32, 0.33); S(torso, 0.24, 0.1, 0.03, vest2, 0, 0.44, 0.31, true, -0.25);
        for (const s of [-1, 1]) { S(torso, 0.045, 0.17, 0.1, vest2, s * 0.165, 0.25, 0.245); bar(torso, [s * 0.08, 0.15, 0.336], [s * 0.075, 0.5, 0.285], 0.022, 0.008, strap); bar(torso, [s * 0.1, 0.5, 0.2], [s * 0.108, 0.572, 0.05], 0.05, 0.016, strap); } }
      else if (pla) { S(torso, 0.2, 0.26, 0.05, vest2, 0, 0.33, 0.185, false); S(torso, 0.09, 0.09, 0.05, vest3, -0.05, 0.22, 0.21); S(torso, 0.09, 0.09, 0.05, vest3, 0.05, 0.22, 0.21); } }
    else { for (const s of [-1, 1]) { S(torso, 0.085, 0.09, 0.012, cloth, s * 0.085, 0.38, -0.137, true, 0, s * -0.25); S(torso, 0.05, 0.012, 0.1, vest2, s * 0.15, 0.545, 0.005, true, 0, 0, s * -0.4); } }
  }
  if (o.armband) add(torso, sboxG(0.001, 0.001, 0.001), mat('armband', { color: 0x9a2a22 }), true).visible = false;

  /* ---- head: the far skull (the sculpted one covers it close up) and what is worn on it ---- */
  if (!o.raw || o.lite) add(head, farHeadGeo(civ || off || !!o.bare), skin); /* (a background man wears his face all the time) */
  if (off) { add(head, lfGeo(lfRings([[0.172, 0, 0.004, 0.083, 0.096, 2, 0, 0.7], [0.19, 0, 0.004, 0.088, 0.101], [0.2, 0.004, 0.004, 0.103, 0.112, 2, 0.002], [0.222, 0.016, 0.006, 0.112, 0.116, 2, 0.003], [0.243, 0.022, 0.008, 0.088, 0.092, 2, 0.002], [0.25, 0.022, 0.008, 0.03, 0.03]], 2), { seg: sg(20), cap1: 1 }), helm); add(head, lfBand(lfRings([[0.16, 0, 0.004, 0.084, 0.097], [0.2, 0, 0.004, 0.088, 0.101]], 1), 0.178, 0.016, 0.004, 18), strap, true); S(head, 0.03, 0.034, 0.008, mat('badge', { color: 0xb08a30, metal: 0.6 }), -0.03, 0.208, -0.104); }
  else if (o.bare) { /* an officer indoors: no hat, his own hair (soldierFace) */ }
  else if (st.fur && !civ) { const fm = mat('fur', { color: 0x4a4a42, rough: 1 }), fc = mat('furT', { color: 0x565a48, rough: 0.95 }); add(head, lfGeo(lfRings([[0.16, 0, 0.006, 0.088, 0.1, 2.1, 0, 0.6], [0.165, 0, 0.006, 0.1, 0.112, 2.2, 0.002], [0.2, 0, 0.006, 0.104, 0.117, 2.3, 0.003], [0.25, 0, 0.006, 0.1, 0.113, 2.3, 0.002], [0.272, 0, 0.006, 0.08, 0.09, 2.2], [0.278, 0, 0.006, 0.02, 0.02]], 2), { seg: sg(18), cap1: 1 }), fc);
    add(head, lfGeo(lfRings([[0.162, 0, 0.006, 0.1, 0.112, 2.2, 0, 0.7], [0.168, 0, 0.004, 0.116, 0.132, 2.3, 0.003], [0.205, 0, 0.002, 0.121, 0.138, 2.3, 0.004], [0.235, 0, 0.002, 0.115, 0.13, 2.3, 0.004], [0.243, 0, 0.004, 0.098, 0.112, 2.2, 0, 0.6]], 2), { seg: sg(20) }), fm); S(head, 0.05, 0.014, 0.05, strap, 0, 0.286, 0.006); }
  else if (!civ) { const cover = rok || us; add(head, helmGeo(kpa ? 'pot' : 'ach', 0, 1, 0, k < 1 ? 16 : 26), cover ? cloth : helm);
    if (kpa) { for (const s of [-1, 1]) bar(head, [s * 0.105, 0.15, -0.01], [s * 0.05, 0.02, -0.055], 0.012, 0.004, strap); }
    else { add(head, helmGeo('ach', 0.16, 0.27, 0.004), strap, true); S(head, 0.045, 0.045, 0.014, gunM2, 0, 0.222, -0.138, true, 0.42); S(head, 0.026, 0.018, 0.02, gunM2, 0, 0.235, -0.146, true, 0.42); for (const s of [-1, 1]) S(head, 0.012, 0.022, 0.12, gunM2, s * 0.124, 0.158, 0.012); S(head, 0.06, 0.04, 0.026, us ? vest2 : gunM2, 0, 0.19, 0.158, true, -0.3);
      for (const s of [-1, 1]) { S(head, 0.026, 0.066, 0.052, gunM2, s * 0.1, 0.108, 0.008); bar(head, [s * 0.1, 0.14, -0.028], [s * 0.058, 0.014, -0.05], 0.012, 0.004, strap); bar(head, [s * 0.1, 0.1, 0.05], [s * 0.066, 0.02, -0.032], 0.012, 0.004, strap); } S(head, 0.066, 0.02, 0.026, strap, 0, 0.006, -0.079); bar(head, [-0.102, 0.088, -0.015], [-0.052, 0.05, -0.095], 0.005, 0.005, strap); S(head, 0.016, 0.014, 0.012, strap, -0.047, 0.048, -0.098); } }
  /* insignia: the star on the helmet or the fur hat; the flag on the sleeve */
  const plq = (p, m, x, y, z, rx, ry, w, h) => { const b = add(p, INSIG.plane, m, true); b.castShadow = false; b.position.set(x, y, z); b.rotation.set(rx, ry, 0); b.scale.set(w, h, 1); };
  if (ru && !civ && !o.bare) plq(head, INSIG.star(), 0, 0.206, -0.1405, 0, Math.PI, 0.05, 0.05); if (kpa && !civ) plq(head, INSIG.star(), 0, 0.205, -0.146, -0.2, Math.PI, 0.05, 0.05);

  /* ---- arms: one sleeve from the shoulder to the cuff, a glove closed on the rifle (or a hand at ease) ---- */
  const arms = [];
  for (const sx of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.205, 0.515, 0); torso.add(sh); const el = new THREE.Group(); el.position.y = -0.28; sh.add(el); const js = sx > 0 ? J.armR : J.armL, je = sx > 0 ? J.elR : J.elL, e = bulk * 0.62;
    const q = (t, x, rx, rz, f, c = 1) => [t, x * sx, 0, rx + (t > -0.5 ? e : e * 0.3), rz + (t > -0.5 ? e : e * 0.3), 2, f, c]; const R = lfRings([q(-0.545, 0, 0.03, 0.032, 0, 0.55), q(-0.54, 0, 0.037, 0.039, 0.001, 0.85), q(-0.5, 0, 0.041, 0.043, 0.003), q(-0.4, 0, 0.048, 0.05, 0.004), q(-0.32, 0, 0.0515, 0.054, 0.005), q(-0.26, 0, 0.053, 0.056, 0.005), q(-0.17, 0.002, 0.057, 0.06, 0.003), q(-0.08, 0.001, 0.062, 0.067, 0.003), q(-0.02, -0.008, 0.058, 0.063, 0.002), q(0.018, -0.024, 0.049, 0.053, 0.001), q(0.038, -0.046, 0.034, 0.038, 0), q(0.047, -0.055, 0.015, 0.02, 0)], puff ? 4 : sb);
    if (civ) R.forEach((r) => { const c = lfS(-0.2, 0, r[0]); r[3] *= 1 - 0.12 * c; r[4] *= 1 - 0.12 * c; r[1] -= sx * 0.01 * c; });
    if (puff) R.forEach((r) => { const f = Math.abs(Math.sin(r[0] * 46)); if (r[0] > -0.52 && r[0] < 0) { r[3] += 0.008 * f - 0.004; r[4] += 0.008 * f - 0.004; r[7] = 0.72 + 0.28 * Math.min(1, f * 1.7); } });
    let cut = 0; R.forEach((r, i) => { if (Math.abs(r[0] + 0.28) < Math.abs(R[cut][0] + 0.28)) cut = i; }); const kn = (y) => lfS(-0.215, -0.345, y), lo = { seg: sg(12), seed: sx + 5, shade: (a, y) => 1 - 0.22 * Math.max(0, -Math.cos(a) * sx) };
    add(sh, lfGeo(R, { ...lo, from: cut, cap1: 1, w: (y) => y > -0.12 ? [J.torso, lfS(-0.05, 0.06, y) * 0.75] : [je, kn(y)] }), cloth); add(el, lfGeo(R, { ...lo, to: cut, cap0: 1, off: [0, 0.28, 0], w: (y) => [js, 1 - kn(y)] }), cloth);
    { const r0 = R[cut], kit = !civ && !off && !rig, pd = kit ? 1.1 : 0.97, ball = [-1, -0.8, -0.45, 0, 0.45, 0.8, 1].map((t) => { const c = Math.max(0.12, Math.sqrt(1 - t * t)); return [r0[0] + t * 0.055, r0[1], r0[2], r0[3] * pd * c, r0[4] * pd * c, 2, 0, 1]; }); add(sh, lfGeo(ball, { ...lo, seg: sg(10), cap0: 1, cap1: 1 }), kit ? vest2 : cloth); } /* the elbow itself (its pad, on a man in kit): a sharply bent arm used to show the open ends of its two sleeves */
    if (!civ && !off) { S(sh, 0.02, 0.1, 0.1, cloth, sx * (0.062 + e), -0.12, 0, true); if (!rig) { const b = add(el, lfBand(R, -0.3, 0.05, 0.006, 12), vest2, true); b.position.y = 0.28; } add(el, lfBand(R.map((r) => [r[0] + 0.28, ...r.slice(1)]), -0.245, 0.028, 0.003, 10), sx > 0 ? strap : cloth, true); if (sx < 0) { S(el, 0.02, 0.034, 0.036, gunM, -0.044, -0.215, 0.005, true); } }
    if (o.armband && sx < 0) add(sh, lfBand(R, -0.15, 0.065, 0.004, 12), mat('armband', { color: 0x9a2a22 }), true);
    /* the hand: a palm, a cuff, four fingers of two joints, a thumb */
    const grip = !o.unarmed; const cz = sx * 0.5; const H = new THREE.Group(); H.position.y = -0.262; H.rotation.y = grip ? 0 : sx * 1.3; el.add(H); H.updateMatrix(); const hp = (g2, m, x, y, z, rx, ry, rz, det) => { const me = add(el, g2, m, det); me.position.set(x, y, z).applyMatrix4(H.matrix); me.quaternion.setFromEuler(new THREE.Euler(rx, ry, rz)).premultiply(H.quaternion); return me; };
    hp(capG2(0.029, 0.018), hand, 0, 0.004, 0, 0, 0, 0, false); hp(sboxG(0.074, 0.072, 0.036, 0.42), hand, 0, -0.038, 0, 0, 0, 0, false); if (hand === glove) hp(sboxG(0.066, 0.026, 0.016, 0.4), strap, 0, -0.052, 0.019, 0, 0, 0, true);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.0178, l = [0.026, 0.03, 0.028, 0.021][i], b = grip ? 1.15 : 0.22 + i * 0.05, c = grip ? 2.3 : 0.5 + i * 0.06; const a0 = [x, -0.07, 0], a1 = [x, a0[1] - Math.cos(b) * l * 1.25, a0[2] - Math.sin(b) * l * 1.25], a2 = [x, a1[1] - Math.cos(c) * l * 1.1, a1[2] - Math.sin(c) * l * 1.1]; hp(capG2(0.0098, l), hand, x, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2, b, 0, 0, i > 0 && !grip ? false : true); hp(capG2(0.0088, l * 0.85), hand, x, (a1[1] + a2[1]) / 2, (a1[2] + a2[2]) / 2, c, 0, 0, true); }
    hp(capG2(0.0112, 0.034), hand, sx * -0.036, -0.04, -0.018, grip ? 0.9 : 0.5, 0, sx * -0.45, true);
    arms.push({ sh, el, side: sx });
  }
  { const f = rok ? INSIG.kr() : us ? INSIG.us() : ru ? INSIG.ru() : pla ? INSIG.cn() : null; if (f) plq(arms[1].sh, f, -0.0745 - bulk * 0.62, -0.115, 0, 0, -Math.PI / 2, 0.07, 0.046); }

  let gun = null; const muzzle = new THREE.Object3D();
  if (!o.unarmed) {
    gun = new THREE.Group(); gun.position.set(0.06, 0.34, -0.22); torso.add(gun); soldierGun(gun, o.ak || kpa ? 'ak58' : us ? 'm27' : pla ? 'qbz' : ru ? 'ak12' : 'k2', gunM, gunM2); gun.children.forEach((c) => { if (c.material === gunM2) c.userData.det = true; });
    if (o.heavy) { part(gun, 0.1, 0.1, 0.16, gunM, 0, -0.08, -0.22); part(gun, 0.04, 0.04, 0.2, gunM, 0, -0.1, -0.55); for (const sx of [-1, 1]) rot(part(gun, 0.012, 0.16, 0.012, gunM, sx * 0.04, -0.08, -0.5), 0, 0, sx * 0.4); }
    muzzle.position.set(0, 0, -0.72); gun.add(muzzle);
  }
  const m = { hat: o.bare ? 'none' : off ? 'beret' : st.fur && !civ ? 'fur' : civ ? 'none' : 'helm', root, hips, legL: legs[0].thigh, legR: legs[1].thigh, kneeL: legs[0].knee, kneeR: legs[1].knee, torso, head, armR: arms[0].sh, armL: arms[1].sh, elR: arms[0].el, elL: arms[1].el, gun, muzzle, civ, det: [], lod: 0 };
  root.traverse((c) => { if (c.isMesh && c.userData.det) m.det.push(c); });
  if (o._tpl) return m;
  soldierFace(m, o.face || randomFace(faceKind(styleName, civ)));
  poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0 }, 1);
  return m;
}
const _barUp = v3(0, 1, 0), mbg = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const capG2 = (r, l) => SOLG['d' + r + '_' + l] || (SOLG['d' + r + '_' + l] = Object.assign(new THREE.CapsuleGeometry(r, l, 2, 6), { userData: { keep: true } }));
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
/* something put on top of a pose (a stoop, a laugh, a jolt). poseSoldier eases every joint on from where it finds it, so a plain += was still in there on the
   next frame and piled up: at 60 frames a second a stoop of 0.5 came to 3.2, at 144 to more than a somersault. What bend adds is taken off again before the
   next pose; asked for twice in between, it replaces itself */
function bend(o, ax, v, prop = 'rotation') { const k = prop + ax, b = o.bent || (o.bent = {}); o[prop][ax] += v - (b[k] || 0); b[k] = v; }
function unbend(o) { const b = o.bent; if (!b) return; for (const k in b) if (b[k]) { o[k.slice(0, -1)][k.slice(-1)] -= b[k]; b[k] = 0; } }
function poseSoldier(m, st, dt) {
  unbend(m.torso); unbend(m.hips); unbend(m.legL); unbend(m.legR); if (m.gun) unbend(m.gun); if (m.head) unbend(m.head);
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
const HELMG = helmGeo('ach').clone().translate(0, -0.205, -0.015); HELMG.userData.keep = true;

/* ---------------- faces ----------------
   every soldier gets a real face rather than a ball: a jaw and chin, cheekbones, a nose with a bridge and a tip, a brow ridge, eyes
   with whites, brows, ears, lips, hair at the nape and the temples under the helmet; and the named men and women each their own:
   skin, face length and jaw, brows, stubble or a moustache, a scar, a bun. The fine parts hide past LOD range like the rest */
const FACES = {
  '박도현': { skin: 0xc99d7d, jaw: 1.0, long: 1.03, brow: 1.1, browA: 0.05, stub: 0.12, cheek: 0.9, nose: 1.0, hairC: 0x1a1714 },
  '신영재': { skin: 0xc99d7d, jaw: 0.9, long: 1.0, brow: 0.8, browA: -0.04, stub: 0, cheek: 0.85, nose: 0.92, hairC: 0x16130f },
  '한지운': { skin: 0xbd8e6c, jaw: 1.04, long: 1.0, brow: 1.35, browA: 0.2, stub: 0.22, cheek: 0.95, nose: 1.04, scar: true, hairC: 0x141210 },
  '윤성호': { skin: 0xc79d7e, jaw: 0.92, long: 1.07, brow: 0.95, browA: 0.02, stub: 0.1, cheek: 1.18, nose: 1.02, glass: true, hairC: 0x181410 },
  '리선우': { skin: 0xc2946f, jaw: 0.93, long: 1.08, brow: 0.9, browA: 0.1, stub: 0.25, cheek: 1.3, nose: 1.0, hairC: 0x161311 },
  '강태현': { skin: 0xb38767, jaw: 1.09, long: 1.0, brow: 1.4, browA: 0.12, stub: 0.5, stubC: 0x6a645c, mus: true, musC: 0x55504a, cheek: 1.0, nose: 1.2, age: true, hairC: 0x5a5650 },
  '최민석': { skin: 0xc79a78, jaw: 1.05, long: 1.0, brow: 1.2, browA: 0.06, stub: 0.35, cheek: 1.0, nose: 1.05, hairC: 0x1a1714 },
  '문재혁': { skin: 0xbd8f6d, jaw: 1.1, long: 1.04, brow: 1.3, browA: 0.15, stub: 0.6, cheek: 1.05, nose: 1.1, age: true, hairC: 0x2a2622 },
  '에단 콜': { west: 1, tone: 'L', eyeC: 0x5a7484, skin: 0xd2a68a, jaw: 1.12, long: 1.05, brow: 1.2, browA: 0.08, beard: true, stubC: 0x5a4430, cheek: 0.9, nose: 1.25, hairC: 0x5a4430, browC: 0x5a4430 },
  '레예스': { west: 0.6, tone: 'M', eyeC: 0x2c170c, skin: 0xa67a5f, jaw: 1.02, long: 1.0, brow: 1.4, browA: 0.1, stub: 0.5, mus: true, cheek: 1.0, nose: 1.1, hairC: 0x161210 },
  '로페즈': { west: 0.65, tone: 'M', eyeC: 0x3a2010, skin: 0xa2765a, jaw: 1.06, long: 1.02, brow: 1.3, browA: 0.04, stub: 0.3, cheek: 1.05, nose: 1.1, hairC: 0x161210 },
  '밀러': { west: 1, tone: 'L', eyeC: 0x6a8ca4, skin: 0xdab197, jaw: 0.98, long: 1.04, brow: 0.9, browA: 0.03, stub: 0.12, stubC: 0x8a6a48, cheek: 0.9, nose: 1.05, hairC: 0x8a6840, browC: 0x7a5a38 },
  '브룩스': { afr: 1, tone: 'D', eyeC: 0x1c0e06, skin: 0x6e4a34, lipC: 0x6a3a34, jaw: 1.1, long: 1.02, brow: 1.2, browA: 0.08, stub: 0.5, stubC: 0x0c0a09, mus: true, cheek: 1.15, nose: 1.0, hairC: 0x0e0c0b },
  '볼코프': { west: 1, tone: 'L', eyeC: 0x7a93a2, skin: 0xcba188, jaw: 1.1, long: 1.06, brow: 1.3, browA: 0.2, stub: 0.7, stubC: 0x8a857e, cheek: 1.15, nose: 1.15, age: true, scar: true, hairC: 0x8c8882, browC: 0x6e6a64, style: 'crop' },
  '마이어스': { west: 1, tone: 'L', eyeC: 0x5a7a90, skin: 0xd2a78c, jaw: 1.05, long: 1.06, brow: 1.0, browA: 0.06, stub: 0.15, cheek: 0.85, nose: 1.2, age: true, hairC: 0x8a8580, browC: 0x6a6560 },
};
function faceOf(name) { if (!name) return null; const k = Object.keys(FACES).find((n) => name.startsWith(n)); return k ? FACES[k] : null; }
/* Sixteen faces of each kind, painted and carved once (behind the loading screen, facesReady) and shared: skin, jaw, length, brow, nose,
   stubble, age and hair all differ */
const FTONE = { L: 0xd2a88d, M: 0xa67b60, D: 0x6e4a34 }; /* the plain skull a man wears at a distance, near his own colour (none: the common one) */
const faceKind = (style, civ) => (civ ? 'civ' : style === 'enemy2' ? 'ru' : style === 'enemy' ? 'foe' : style === 'usmc' ? 'us' : 'rok');
const FACEP = {}, FACEN = 16, CIV_COL = [0x6b3b33, 0x2f4a6b, 0x7a6a50, 0x3d5a45, 0x5a4a6a];
function randomFace(kind) {
  if (G.wsNoMerge) return newFace(kind); const L = FACEP[kind] || (FACEP[kind] = []); if (L.length < FACEN) { const f = newFace(kind); L.push(f); return f; } return pick(L);
}
/* every face painted and carved behind the loading screen: the picture they share goes to the card once */
function facesReady(kinds) {
  for (const f of Object.values(FACES)) faceCell(f);
  for (const k of ['rok', 'foe', 'civ', 'ru', 'us']) { const L = FACEP[k] || (FACEP[k] = []); while (L.length < FACEN) L.push(newFace(k)); for (const f of L) faceCell(f); }
  for (const k of kinds) { const m = { head: new THREE.Group(), torso: new THREE.Group(), hat: k === 'civ' ? 'none' : 'helmet', det: [], lod: 0 }; for (const f of FACEP[k]) soldierFace(m, f); }
}
function newFace(kind) {
  if (kind === 'us' || kind === 'ru') return foreignFace(kind);
  const skins = kind === 'foe' ? [0xc89b78, 0xbf9270, 0xd2a888, 0xb88a66, 0xcfa585] : [0xc99d7d, 0xbf9271, 0xd4a988, 0xb78866, 0xc49674, 0xcda080], i = (FACEP[kind] || []).length, fem = kind === 'civ' && i % 2 === 1, old = kind === 'civ' && i % 5 === 3;
  return { skin: pick(skins), jaw: fem ? rand(0.86, 0.95) : rand(0.93, 1.1), long: fem ? rand(0.95, 1.01) : rand(0.96, 1.06), brow: fem ? rand(0.55, 0.8) : rand(0.8, 1.5), browA: rand(-0.02, 0.18), stub: !fem && Math.random() < 0.45 ? rand(0.2, 0.7) : 0, cheek: rand(0.85, 1.25), nose: fem ? rand(0.8, 0.95) : rand(0.9, 1.2), mus: false, fem, age: old || (!fem && Math.random() < 0.15), hairC: old ? pick([0x7c7873, 0x9a968f]) : pick([0x141210, 0x1a1714, 0x221d18, 0x2c1f17]),
    style: fem ? pick(['bob', 'long', 'long', 'back']) : old ? 'crop' : pick(['part', 'fringe', 'crop', 'part']), bun: fem && i % 4 === 1 };
}
/* Marines of every background, and Russians: fair, grey- or blue-eyed for the most part, one in eight from Buryatia or Tuva */
function foreignFace(kind) {
  const i = (FACEP[kind] || []).length % 16, us = kind === 'us', c = us ? 'wwbwlwwblwwbwlwa'[i] : i % 8 === 5 ? 'a' : 's', b = { jaw: rand(0.94, 1.12), long: rand(0.98, 1.07), brow: rand(0.85, 1.4), browA: rand(-0.02, 0.16), cheek: rand(0.85, 1.2), nose: rand(0.95, 1.2), mus: false, fem: false, stub: Math.random() < 0.6 ? rand(0.2, 0.75) : 0.08, age: Math.random() < 0.2, style: 'crop' };
  if (c === 'a') return Object.assign(newFace('rok'), { style: 'crop', fem: false, bun: false });
  if (c === 'b') { const s = pick([0x6e4a34, 0x5a3a28, 0x7e573e, 0x4c3122]); return Object.assign(b, { afr: 1, tone: 'D', skin: s, lipC: new THREE.Color(s).lerp(new THREE.Color(0x7a3a38), 0.45).getHex(), eyeC: 0x1c0e06, hairC: 0x0e0c0b, stubC: 0x0c0a09, nose: rand(0.9, 1.05), cheek: rand(1, 1.25) }); }
  if (c === 'l') { const h = pick([0x161210, 0x241a14]); return Object.assign(b, { west: rand(0.5, 0.75), tone: 'M', skin: pick([0xae8468, 0x9e745a, 0xb98f73]), eyeC: pick([0x2c170c, 0x4a2c14]), hairC: h, stubC: h, mus: Math.random() < 0.35 }); }
  const h = pick(us ? [0x4a3220, 0x6b4a2e, 0x8a6840, 0x2c1e16, 0x7a3e20] : [0x6b4e34, 0x8f7048, 0xa08258, 0x4e3828, 0x7a6248]), bc = new THREE.Color(h).multiplyScalar(0.75).getHex();
  return Object.assign(b, { west: 1, tone: 'L', skin: pick(us ? [0xd6ab8f, 0xcda186, 0xdbb399, 0xc7997c] : [0xd8b097, 0xd0a58a, 0xddb8a2, 0xc99f84]), eyeC: pick([0x5a7a92, 0x6d8a9a, 0x56705c, 0x6a5a3c, 0x7d95a0]), hairC: h, browC: bc, stubC: bc, beard: us ? false : Math.random() < 0.15, cheek: us ? b.cheek : rand(1, 1.3) });
}
const FACEG = new WeakMap(), HATH = new WeakMap();
const SPEC = { z: -0.0985, arm: 0.085 };
/* the sculpted head of a face, and (bare-headed or a bun) its hair */
function soldierFace(m, f, raw = false) {
  if (!f || !m.head) return; if (m.faceG) { for (const g of m.faceG) m.head.remove(g); m.det = m.det.filter((c) => !m.faceG.includes(c)); }
  const H = m.head, bare = m.hat === 'none', hk = bare ? 'g1' : 'g0', put = (L) => { m.faceG = L; for (const g of L) { H.add(g); g.visible = !m.lod; m.det.push(g); } }; /* past LOD range the plain skull is enough */
  const had = !raw && FACEG.get(f); if (had && had[hk]) { put(had[hk].map((g) => g.clone())); return; }
  const L = [], me = (g, mt) => { const q = new THREE.Mesh(g, mt); q.receiveShadow = true; q.castShadow = false; if (!raw) g.userData.keep = true; L.push(q); return q; };
  me(headGeo(f, null, raw), headMat()); const st = f.style || (f.bun ? 'back' : f.fem ? 'bob' : 'crop'), hc = f.hairC || 0x161311;
  if (bare || f.bun) { const hm = mat('hair' + hc.toString(16), { color: hc, rough: 0.62 }), P = []; if (bare) P.push([new THREE.Mesh(headGeo(f, st, raw), hm)]); if (f.bun) { const b = new THREE.Mesh(sphG(0.034, 1.15, 0.95, 0.9), hm); b.position.set(0, bare ? 0.15 : 0.085, bare ? 0.128 : 0.112); P.push([b]); } for (const [c] of P) c.updateMatrix(); me(solJoin(P.map(([c]) => [c, 0, c.matrix]), true, false), raw ? hm : solPlain(false)); }
  if (f.glass) { const gm = mat('specs', { color: 0x14151a, rough: 0.42, metal: 0.25 }), P = [], q = (geo, x, y, z, ry = 0, sx = 1, sy = 1) => { const b = new THREE.Mesh(geo, gm); b.position.set(x, y, z); b.rotation.y = ry; b.scale.set(sx, sy, 1); b.updateMatrix(); P.push([b, 0, b.matrix]); }, z = SPEC.z; /* the signaller's glasses: two rims, the bridge, the arms back to the ears */
    for (const s of [-1, 1]) { q(new THREE.TorusGeometry(0.0178, 0.0015, 5, 20), s * 0.0325, 0.1295, z, -s * 0.16, 1.14, 0.86); q(new THREE.BoxGeometry(0.0022, 0.003, SPEC.arm), s * 0.071, 0.134, z + 0.007 + SPEC.arm / 2, s * 0.24); q(new THREE.BoxGeometry(0.0105, 0.003, 0.0026), s * 0.0565, 0.134, z + 0.0055, -s * 0.55); } q(new THREE.BoxGeometry(0.0175, 0.0026, 0.0026), 0, 0.1335, z - 0.002);
    me(solJoin(P, true, false), raw ? gm : solPlain(false)); }
  if (!raw) { const e = had || {}; e[hk] = L.map((g) => g.clone()); FACEG.set(f, e); }
  put(L);
}
