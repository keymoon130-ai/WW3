/* ---------------- nothing comes after the loading screen (2026-12-26 user: every texture of every mission belongs to it) ----------------
   What a mission only shows later (numbers painted on armour, flags, badges, the aircraft of a scene twenty minutes in) is not in the
   scene when preloadScene sends everything to the card, so it was painted, uploaded and compiled in the frame it first showed.
   warmLate(m) puts one of each out of sight before that. A mission names its own in defMission({ warm(W) { ... } }):
     W.mat(material, ...)     a material (its pictures and its program)
     W.tex(texture, ...)      a picture whose material does not exist yet
     W.obj(root)              a whole model; it is taken away again three seconds in
     W.men(style, options)    a kind of soldier the usual list has not (or warmMen: [[style, options], ...])
   A new mission must come out of `LIST='["id"]' node tools/hitch.cjs` with "late: textures 0". */
const WARMG = new THREE.BoxGeometry(0.1, 0.1, 0.1); WARMG.userData.keep = true;
function warmKit(out) {
  const g = new THREE.Group(); g.userData.noGuard = true; g.position.set(P.pos.x, -80, P.pos.z); G.world.add(g); out.push(g);
  const W = {
    mat: (...L) => { for (const m of L) if (m) { if (m.isSpriteMaterial) g.add(new THREE.Sprite(m)); else { const q = new THREE.Mesh(WARMG, m); q.castShadow = q.receiveShadow = !m.isMeshBasicMaterial; g.add(q); } } },
    tex: (...L) => { for (const t of L) if (t) g.add(new THREE.Mesh(WARMG, new THREE.MeshBasicMaterial({ map: t }))); },
    obj: (r) => { r = r.root || r; r.position.set(P.pos.x, -80, P.pos.z); r.userData.noGuard = true; G.world.add(r); out.push(r); return r; },
    truck: (foe, burnt) => pfShape(truckBody(foe, burnt, P.pos.x + 9000, -80, P.pos.z, 0, { fixed: true }).def), /* a parked or burnt lorry a phase puts down in play */
    men: (st, o = {}) => { for (const face of toneFaces(st, o)) W.obj(makeSoldierMesh(st, { ...o, face })); } };
  return W;
}
/* one face of each skin tone this kind of man may be given: his neck and hands make him a kind of his own */
function toneFaces(st, o = {}) { const by = new Map(); for (const f of FACEP[faceKind(st, o.civ)] || []) if (!by.has(f.tone || '')) by.set(f.tone || '', f); return by.size ? [...by.values()] : [undefined]; }
const flagTex = (kind = 'kr') => TX['flag_' + kind] || (TX['flag_' + kind] = canvasTex(240, 160, (g, w, h) => drawFlag(g, w, h, kind)));
/* every number a hull may be given, for the armour this mission has */
const WARM_ARMOUR = { m1: 'r', m2: 'rk', m4: 'r', m5: 'r', m7: 'rk', m8: 'k', m9: 'rk', m9b: 'rk', m9h: 'rk', m10a: 'rk', m10: 'rk', m10b: 'rk', m11: 'rk' };
function warmLate(m) {
  const out = [], W = warmKit(out), arm = WARM_ARMOUR[m.id] || '';
  try {
    if (arm.includes('r')) { for (const n of T9_NOS) W.mat(t9NoMat(n)); for (const n of BM_NOS) W.mat(t9NoMat(n)); }
    if (arm.includes('k')) for (const n of K2_NOS) W.mat(k2NoMat(n));
    for (const k of ['star', 'cn', 'kr', 'us', 'ru']) W.mat(INSIG[k]());
    if (m.act !== 0) W.tex(flagTex('kr'), flagTex('enemy')); W.tex(doorFlashTex1(), doorFlashTex2(), hgSmokeTex()); for (const f of [true, false]) hgSmokeBatch(f).mesh.count = 1; /* the smoke columns' two batches */ W.mat(mat('skyDeb2', { map: 'rust', color: 0x8f867c, rough: 0.85, metal: 0.15 }), MT.wood(), MT.brick(), MT.concrete(), MT.concreteD());
    if (CH_PRE) { const r = CH_PRE.root.clone(true); r.traverse((o) => { if (o.geometry) o.geometry.userData.keep = true; }); W.obj(r); } /* the Chinook built with the map (chReady): drawn once here */
    { const s = glow(P.pos.x, -80, P.pos.z, 0xffffff, 1); if (s && s.isObject3D) out.push(s); }
    for (const [st, o] of m.warmMen || []) W.men(st, o);
    if (m.warm) m.warm(W);
  } catch (e) { console.warn('warmLate', e); }
  return out;
}
/* the height map the aircraft and the shells are kept clear with, round the place we start (1.3 km): it was looked up tile by tile, 10 ms
   each, by the first aircraft to cross it. Nearest first, no longer than ms */
function warmSky(ms = 450) {
  const T = SKY.S * SKY.T, ci = Math.floor(P.pos.x / T), cj = Math.floor(P.pos.z / T), L = [], t0 = performance.now(); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) L.push([i * i + j * j, ci + i, cj + j]);
  L.sort((a, b) => a[0] - b[0]); for (const [, i, j] of L) { if (performance.now() - t0 > ms) return; skyTile(i, j); }
}
