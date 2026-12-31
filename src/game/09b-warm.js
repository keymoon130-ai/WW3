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
const WARM_ARMOUR = { m1: 'r', m2: 'rk', m4: 'r', m5: 'r', m7: 'rk', m8: 'k', m9: 'rk', m9b: 'rk', m9h: 'rk', m10a: 'rk', m10s: 'rk', m10: 'rk', m10b: 'rk', m11: 'rk' };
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
/* ---------------- the letters too ----------------
   The web fonts come in some hundred slices, each fetched when a letter of it is first written; and the first time a letter is set in a size the
   browser looks for a face that has it. Both fell in play: a caption stopped the picture for 60 ms. So every letter the game can write is fetched
   (from the menu on) and set once, out of sight, in every face and size the screen uses, behind the loading screen */
let _txtAll = null, _txtGot = null, _txtSet = false;
function textAll() {
  if (_txtAll) return _txtAll; const S1 = new Set(); for (let i = 32; i < 127; i++) S1.add(i);
  for (const q of [...document.scripts].map((x) => x.textContent || '').concat(document.body.textContent || '')) for (let i = 0; i < q.length; i++) { const c = q.charCodeAt(i); if (c > 0xa0 && ((c >= 0xac00 && c <= 0xd7a3) || (c >= 0x2010 && c <= 0x2060) || (c >= 0x2190 && c <= 0x27bf) || (c >= 0x3000 && c <= 0x303f) || (c >= 0x400 && c <= 0x4ff) || (c >= 0x4e00 && c <= 0x9fff) || (c >= 0xff00 && c <= 0xff5e) /* what the other side shouts */ || c < 0x100)) S1.add(c); }
  return (_txtAll = String.fromCharCode(...S1));
}
function fetchFonts() { if (_txtGot) return _txtGot; const t = textAll(); return (_txtGot = document.fonts ? Promise.all(['400', '500', '700', '900'].map((w) => w + ' 16px "Noto Sans KR"').concat(['400 16px "Black Han Sans"', '400 16px "IBM Plex Mono"', '600 16px "IBM Plex Mono"', '400 16px "Share Tech Mono"', '400 16px "Nanum Gothic Coding"', '700 16px "Nanum Gothic Coding"']).map((f) => document.fonts.load(f, t).catch(() => 0))) : Promise.resolve()); }
async function warmText() {
  if (_txtSet) return; await Promise.race([fetchFonts(), new Promise((r) => setTimeout(r, 6000))]); _txtSet = true;
  const pr = document.createElement('div'); pr.innerHTML = '<div class="sub"><b>가</b><span>가</span></div><div class="sub radio"><b>가</b><span>가</span></div><div class="net"><div class="sub radio"><b>가</b><span>가</span></div></div>'; hud.subs.appendChild(pr);
  const hudEl = $('hud'), h0 = hudEl.hidden, F = new Map(); hudEl.hidden = false; const see = (e, ps) => { const c = getComputedStyle(e, ps), k = [c.fontStyle, c.fontWeight, c.fontSize, c.fontFamily, c.letterSpacing].join('|'), all = !!e.closest('.sub,.shout'); if (!F.has(k) || all) F.set(k, { fontStyle: c.fontStyle, fontWeight: c.fontWeight, fontSize: c.fontSize, fontFamily: c.fontFamily, letterSpacing: c.letterSpacing, all }); };
  for (const id of ['hud', 'card', 'blacktext']) { const r = $(id); if (r) for (const e of [r, ...r.querySelectorAll('*')]) if (!e.closest('svg,canvas')) see(e); } for (const e of pr.querySelectorAll('.radio b')) see(e, '::before'); { const k = document.createElement('kbd'), b = document.createElement('b'), e = document.createElement('div'); e.className = 'shout'; $('shouts').append(e); hud.hint.append(k, b); for (const q of [k, b, e]) { see(q); q.remove(); } }
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:1600px;visibility:hidden;pointer-events:none;z-index:-1'; const T = textAll(), T1 = T.replace(/[\u0400-\u04ff\u4e00-\u9fff\uff00-\uff5e]/g, ''); /* their alphabets only where they speak */
  for (const c of F.values()) { const d = document.createElement('div'); d.style.fontStyle = c.fontStyle; d.style.fontWeight = c.fontWeight; d.style.fontSize = c.fontSize; d.style.fontFamily = c.fontFamily; d.style.letterSpacing = c.letterSpacing; d.style.wordBreak = 'break-all'; d.textContent = c.all ? T : T1; box.appendChild(d); }
  pr.remove(); hudEl.hidden = h0; document.body.appendChild(box); void box.offsetHeight; await new Promise((r) => setTimeout(r, 0)); box.remove();
}
setTimeout(fetchFonts, 1500);
