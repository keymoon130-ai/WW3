/* ================= facades: one place for what every building wall is made of (2026-12-21, facade depth step 1) =================
   The look is unchanged: the canvas pictures stay in hgFacade (01-hangang.js). What this adds is the layout behind each picture,
   kind by kind, so later steps can give the wall real depth without guessing:
     px     the canvas size of one tile (it is mapped to `tile` metres: two bays by two floors for most kinds)
     tile   metres one tile covers [across, up] (the same numbers hgBoxUV uses)
     win    the glass openings in that canvas, [x, y, w, h] in pixels, y down as drawn
     frame  the frame / reveal round each opening, in pixels
     depth  how far the glass sits back from the wall face, metres (window depth, interior view)
     glass  the whole wall is glazing (curtain wall: mullions, spandrels), no solid wall between openings
   facadeMask(kind) draws the same layout into a second canvas, mapped exactly like the picture:
     R = glass (1 in an opening), G = the reveal ring round it (for the recess and baked shadow), B = solid wall
   facadeMat(kind, o) gives the wall material both building functions used to make themselves, the same key, now carrying
   userData.facade = { kind, spec, mask } for the passes that come next. */
const FACADE = (() => {
  const S = {};
  const bays = (cols, rows, cw, rh, x, y, w, h) => { const L = []; for (let f = 0; f < rows; f++) for (let b = 0; b < cols; b++) L.push([b * cw + x, f * rh + y, w, h]); return L; };
  S.apt = { px: [264, 224], win: bays(2, 2, 132, 112, 8, 14, 116, 70), frame: 4, depth: 0.45 };       /* balcony glass behind the railing band */
  S.glass = { px: [192, 256], win: bays(4, 2, 48, 128, 2, 2, 44, 96), frame: 2, depth: 0.25, glass: true }; /* above the spandrel at each floor */
  S.mid = { px: [264, 264], win: bays(2, 2, 132, 132, 13, 25, 106, 64), frame: 3, depth: 0.3 };
  S.shop = { px: [512, 192], win: bays(4, 1, 128, 0, 8, 70, 112, 110), frame: 3, depth: 0.35 };
  S.fins = { px: [128, 128], win: [], frame: 0, depth: 0.5, fins: { step: 16, w: 9 } };           /* the fins stand proud, the glass behind */
  S.core = { px: [128, 128], win: [], frame: 0, depth: 0 };
  S.mall = { px: [256, 256], win: bays(1, 2, 256, 128, 0, 30, 256, 70), frame: 2, depth: 0.3, glass: true };
  for (const k in S) S[k].tile = HGTILE[k];
  return S;
})();
const FACMASK = {};
function facadeMask(kind) {
  if (FACMASK[kind]) return FACMASK[kind]; const F = FACADE[kind]; const [w, h] = F.px;
  const t = canvasTex(w, h, (g) => {
    g.fillStyle = 'rgb(0,0,255)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    const r = F.frame; for (const [x, y, ww, hh] of F.win) { g.fillStyle = 'rgb(0,255,0)'; g.fillRect(x - r, y - r, ww + 2 * r, hh + 2 * r); }
    g.globalCompositeOperation = 'source-over'; for (const [x, y, ww, hh] of F.win) { g.fillStyle = 'rgb(255,0,0)'; g.fillRect(x, y, ww, hh); }
    if (F.fins) { g.fillStyle = 'rgb(255,0,0)'; for (let x = 0; x < w; x += F.fins.step) g.fillRect(x + F.fins.w, 0, F.fins.step - F.fins.w, h); }
  }, false);
  t.anisotropy = 8; t.userData = { kind }; FACMASK[kind] = t; return t;
}
function facadeMat(kind, o = {}) {
  const glass = kind === 'glass';
  const m = hgMat('fac_' + kind + (o.v || 0), { map: kind, color: o.tint || 0xffffff, rough: glass ? 0.25 : 0.85, metal: glass ? 0.35 : 0 });
  m.map = hgFacade(kind); if (!m.userData.facade) m.userData.facade = { kind, spec: FACADE[kind], mask: facadeMask(kind) }; return m;
}
function facadeShopMat() { const m = hgMat('fac_shop', { rough: 0.7 }); m.map = hgFacade('shop'); if (!m.userData.facade) m.userData.facade = { kind: 'shop', spec: FACADE.shop, mask: facadeMask('shop') }; return m; }
