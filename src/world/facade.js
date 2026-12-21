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
  S.apt = { px: [264, 224], win: bays(2, 2, 132, 112, 8, 14, 116, 70), frame: 4, depth: 0.45, reveal: 0xd2cdc1 };       /* balcony glass behind the railing band */
  S.glass = { px: [192, 256], win: bays(4, 2, 48, 128, 2, 2, 44, 96), frame: 2, depth: 0.25, glass: true, reveal: 0x8a9298 }; /* above the spandrel at each floor */
  S.mid = { px: [264, 264], win: bays(2, 2, 132, 132, 13, 25, 106, 64), frame: 3, depth: 0.3, reveal: 0x9a9690 };
  S.shop = { px: [512, 192], win: bays(4, 1, 128, 0, 8, 70, 112, 110), frame: 3, depth: 0.35, reveal: 0x5a5c5e };
  S.fins = { px: [128, 128], win: [], frame: 0, depth: 0.5, fins: { step: 16, w: 9 }, reveal: 0xd8d8d4 };           /* the fins stand proud, the glass behind */
  S.core = { px: [128, 128], win: [], frame: 0, depth: 0 };
  S.mall = { px: [256, 256], win: bays(1, 2, 256, 128, 0, 30, 256, 70), frame: 2, depth: 0.3, glass: true, reveal: 0xa8a49c };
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
  m.map = hgFacade(kind); if (!m.userData.facade) m.userData.facade = { kind, spec: FACADE[kind], mask: facadeMask(kind) }; facadeDepth(m); return m;
}
function facadeShopMat() { const m = hgMat('fac_shop', { rough: 0.7 }); m.map = hgFacade('shop'); if (!m.userData.facade) m.userData.facade = { kind: 'shop', spec: FACADE.shop, mask: facadeMask('shop') }; facadeDepth(m); return m; }

/* ---- step 2 (2026-12-21): window depth. The glass sits `depth` metres behind the wall face. Per pixel, the view ray is followed
   in from the face to the glass plane: where it lands on glass the glass picture is drawn from there (so the panes slide behind
   the opening as we move); where it lands outside the opening it has struck the reveal, the recess's side wall, drawn as the wall
   in shade, darker at the back. The face is flat, so the surface-to-uv map comes from screen derivatives: no tangents needed.
   One more texture read (the mask) and a 3x3 inverse per wall pixel; no meshes, no draw calls. */
function facadeDepth(m) {
  const F = m.userData.facade; if (!F || F.depthOn || !(F.spec.depth > 0)) return; F.depthOn = true;
  const depth = F.spec.depth;
  m.userData.facDepth = { value: depth };
  shaderPatch(m, (s) => {
    s.uniforms.facMask = { value: F.mask }; s.uniforms.facDepth = m.userData.facDepth; s.uniforms.facReveal = { value: new THREE.Color(F.spec.reveal || 0xb0aca4) };
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
uniform sampler2D facMask; uniform float facDepth; uniform vec3 facReveal;`).replace('#include <map_fragment>', `
{ vec3 p = -vViewPosition, dp1 = dFdx(p), dp2 = dFdy(p); vec2 du1 = dFdx(vMapUv), du2 = dFdy(vMapUv);
  vec3 n = normalize(cross(dp1, dp2)); if (dot(n, p) > 0.0) n = -n;
  vec3 r = normalize(p); float rn = dot(r, n);
  vec4 mk = texture2D(facMask, vMapUv); vec2 uvS = vMapUv; float reveal = 0.0;
  if (mk.r > 0.5 && rn < -0.05) {
    float t = min(facDepth / -rn, facDepth * 4.0);
    vec3 d = r * t; mat3 A = mat3(dp1, dp2, n); mat3 Ai = inverse(A); vec3 c = Ai * d;
    vec2 duv = du1 * c.x + du2 * c.y;
    vec2 uvG = vMapUv + duv; vec4 mg = texture2D(facMask, uvG);
    if (mg.r > 0.5) uvS = uvG; else { reveal = 1.0; }
  }
  vec4 sampledDiffuseColor = texture2D(map, uvS);
  if (reveal > 0.5) sampledDiffuseColor.rgb = facReveal * (0.42 + 0.25 * clamp(1.0 + rn * 2.0, 0.0, 1.0)); /* the recess wall, in its own shade */
  diffuseColor *= sampledDiffuseColor; }`);
  }, 'facDepth');
}
