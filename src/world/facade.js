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
     R = glass (1 in an opening), G = the reveal ring round it, B = baked shade (step 5): under every slab line, round the openings,
     and on the glass under the head and down the sides of its recess
   facadeMat(kind, o) gives the wall material both building functions used to make themselves, the same key, now carrying
   userData.facade = { kind, spec, mask } for the passes that come next. */
const FACADE = (() => {
  const S = {};
  const bays = (cols, rows, cw, rh, x, y, w, h) => { const L = []; for (let f = 0; f < rows; f++) for (let b = 0; b < cols; b++) L.push([b * cw + x, f * rh + y, w, h]); return L; };
  S.apt = { px: [264, 224], win: bays(2, 2, 132, 112, 8, 14, 116, 70), frame: 4, depth: 0.45, reveal: 0xd2cdc1, room: [2, 2, 5] };       /* balcony glass behind the railing band */
  S.glass = { px: [192, 256], win: bays(4, 2, 48, 128, 2, 2, 44, 96), frame: 2, depth: 0.25, glass: true, reveal: 0x8a9298, room: [2, 2, 6] }; /* above the spandrel at each floor */
  S.mid = { px: [264, 264], win: bays(2, 2, 132, 132, 13, 25, 106, 64), frame: 3, depth: 0.3, reveal: 0x9a9690, room: [2, 2, 5] };
  S.shop = { px: [512, 192], win: bays(4, 1, 128, 0, 8, 70, 112, 110), frame: 3, depth: 0.35, reveal: 0x5a5c5e, room: [4, 1, 7] };
  S.fins = { px: [128, 128], win: [], frame: 0, depth: 0.5, fins: { step: 16, w: 9 }, reveal: 0xd8d8d4 };           /* the fins stand proud, the glass behind */
  S.old = { px: [128, 128], win: bays(2, 2, 64, 64, 12, 18, 40, 32), frame: 3, depth: 0.3, reveal: 0x77736c, room: [2, 2, 5], tileM: [7, 7] }; /* building() in props.js: every other town (step 8) */
  S.gs = { px: [256, 256], win: [[70, 70, 116, 96]], frame: 6, depth: 0.24, reveal: 0xa8a59c, room: [1, 1, 3.6], tileM: [3, 3], vary: true }; /* the houses of 거진 (m9b-world.js): one window to a 3 m bay, no two alike */
  S.gsfront = { px: [1536, 256], win: [[12, 16, 112, 186], [132, 16, 112, 186], [268, 16, 232, 30], [268, 54, 34, 150], [466, 54, 34, 150], [314, 58, 62, 146], [392, 58, 62, 146], [780, 16, 112, 186], [900, 16, 112, 186], [1292, 16, 232, 186]], frame: 3, depth: 0.2, reveal: 0x6a6e70, room: [6, 1, 5], tileM: [15.6, 2.5], shop: true }; /* its shopfronts (m9b-dress.js) */
  S.core = { px: [128, 128], win: [], frame: 0, depth: 0 };
  S.mall = { px: [256, 256], win: bays(1, 2, 256, 128, 0, 30, 256, 70), frame: 2, depth: 0.3, glass: true, reveal: 0xa8a49c, room: [2, 2, 8] };
  for (const k in S) S[k].tile = S[k].tileM || HGTILE[k];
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
    facadeShade(g, w, h, F, kind);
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
  m.userData.facDepth = { value: depth }; if (F.spec.vary) m.defines = { ...m.defines, FAC_VARY: 1 }; if (F.spec.shop) m.defines = { ...m.defines, FAC_SHOP: 1 }; if (F.spec.apt) m.defines = { ...m.defines, FAC_APT: 1 };
  shaderPatch(m, (s) => {
    s.uniforms.facMask = { value: F.mask }; s.uniforms.facDepth = m.userData.facDepth; s.uniforms.facRange = { value: new THREE.Vector2(...(F.spec.far || [110, 190])) }; s.uniforms.facReveal = { value: new THREE.Color(F.spec.reveal || 0xb0aca4) }; const rm = F.spec.room || [0, 0, 0]; s.uniforms.facRoom = { value: new THREE.Vector3(rm[0], rm[1], rm[2]) }; if (F.spec.apt) { const a = F.spec.apt; s.uniforms.facWin = { value: new THREE.Vector4(...a.win) }; s.uniforms.facApt = { value: new THREE.Vector3(...a.dim) }; s.uniforms.facBar = { value: new THREE.Color(a.bar) }; }
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
uniform sampler2D facMask; uniform float facDepth; uniform vec2 facRange; uniform vec3 facReveal; uniform vec3 facRoom;
float facHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
#ifdef FAC_APT
uniform vec4 facWin; uniform vec3 facApt; uniform vec3 facBar; /* the opening in a flat's bay; bay width, floor height, railing (0 parapet, 1 bars, 2 glass) */
#endif
#if defined(FAC_VARY) || defined(FAC_APT)
/* each window its own: blown out (jagged glass left round the frame), a curtain half drawn, a grille bolted over it. w: 0..1 across the opening */
#ifdef FAC_VARY
const vec4 FW = vec4(70.0, 90.0, 116.0, 96.0) / 256.0; /* the opening in the tile, from its lower left */
#endif
float facBroke(vec2 c) { return step(facHash(c + 41.7), 0.2); }
float facShard(vec2 w, vec2 c) { vec2 e = min(w, 1.0 - w); float s = w.x * 7.0 + c.x * 3.1, u = w.y * 6.0 + c.y * 1.7, z = 0.05 + 0.2 * abs(fract(s) - 0.5) * (0.4 + facHash(vec2(floor(s), c.y))), y = 0.04 + 0.2 * abs(fract(u) - 0.5) * (0.4 + facHash(vec2(floor(u), c.x))); return 1.0 - step(z, e.y) * step(y, e.x); }
vec4 facCloth(vec2 w, vec2 c) { float h = facHash(c + 5.3), k = facHash(c + 17.9); if (h > 0.72) return vec4(0.0); float a = h < 0.1 ? 1.0 : 0.16 + 0.3 * k, b = h < 0.42 ? 0.0 : 0.14 + 0.2 * h, f = 0.012 * sin(w.y * 9.0 + k * 9.0);
  float on = max(step(w.x + f, a), step(1.0 - w.x + f, b)); vec3 t = k < 0.35 ? vec3(0.56, 0.52, 0.43) : k < 0.6 ? vec3(0.42, 0.4, 0.4) : k < 0.8 ? vec3(0.27, 0.32, 0.36) : vec3(0.4, 0.24, 0.18); return vec4(t * (0.74 + 0.26 * sin(w.x * 58.0 + sin(w.y * 4.0 + k * 6.0) * 1.2)), on); }
#endif`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += facEmit;`).replace('#include <map_fragment>', `
vec3 facEmit = vec3(0.0);
{ vec3 p = -vViewPosition, dp1 = dFdx(p), dp2 = dFdy(p); vec2 du1 = dFdx(vMapUv), du2 = dFdy(vMapUv);
  vec3 n = normalize(cross(dp1, dp2)); if (dot(n, p) > 0.0) n = -n;
  vec3 r = normalize(p); float rn = dot(r, n);
  vec4 mk = texture2D(facMask, vMapUv); float dist = length(p), fD = facDepth, facFar = smoothstep(facRange.x, facRange.y, dist), ao = mk.b; vec2 uvS = vMapUv; float reveal = 0.0, useRoom = 0.0; vec4 sampledDiffuseColor0 = vec4(1.0); bool aSame = true;
#ifdef FAC_APT
  bool aGab = vMapUv.x > 590.0, aNear = vMapUv.x > 290.0 && !aGab; vec2 aC = floor(vMapUv * facRoom.xy), aW = (fract(vMapUv * facRoom.xy) - facWin.xy) / facWin.zw;
  float aPx = max(length(du1), length(du2)) * facRoom.x, aDet = 1.0 - smoothstep(0.25, 0.8, aPx), aBr = step(facHash(aC + 41.7), 0.06), aIn = step(facHash(aC + 61.3), 0.4), aS = 0.6; /* aIn: this balcony has been glazed in, as half of them are */
  if (aGab) { du1.x = 0.0; du2.x = 0.0; uvS.x = 0.0; mk = textureGrad(facMask, uvS, du1, du2); mk.r = 0.0; ao = mk.b; }
  if (aIn > 0.5) fD = 0.13;
#endif
  if (mk.r > 0.5 && rn < -0.05 && facFar < 1.0) {
    float t = min(fD / -rn, fD * 4.0) * (1.0 - facFar); /* step 6: past 110 m (facRange) the recess and the room fade into the flat picture, all of it gone by 190 m */
    vec3 d = r * t; mat3 A = mat3(dp1, dp2, n); mat3 Ai = inverse(A); vec3 c = Ai * d;
    vec2 duv = du1 * c.x + du2 * c.y;
    vec2 uvG = vMapUv + duv; vec4 mg = textureGrad(facMask, uvG, du1, du2);
#ifdef FAC_APT
    vec2 aG = (uvG * facRoom.xy - aC - facWin.xy) / facWin.zw; aSame = aG.x > 0.0 && aG.x < 1.0 && aG.y > 0.0 && aG.y < 1.0; /* a metre in, the ray can get past the pier into next door's glass: it must not */
    if (!aSame) { vec2 g = aG - aW, e = vec2(g.x > 0.0 ? 1.0 : 0.0, g.y > 0.0 ? 1.0 : 0.0), s = vec2((e.x - aW.x) / (abs(g.x) < 1e-5 ? 1e-5 : g.x), (e.y - aW.y) / (abs(g.y) < 1e-5 ? 1e-5 : g.y)); aS = (s.x < s.y ? 0.66 : g.y > 0.0 ? 0.4 : 0.5) * (1.0 - 0.45 * clamp(min(s.x, s.y), 0.0, 1.0)); } /* side wall, the slab overhead, the balcony floor; darker further in */
#endif
    if (mg.r > 0.5 && aSame) { uvS = uvG; ao = mg.b;
      if (facRoom.z > 0.0) { /* step 3: the room behind the glass, a box cols x rows to the tile, facRoom.z metres deep */
        vec3 c2 = Ai * r; vec2 dU = du1 * c2.x + du2 * c2.y; vec3 rd = vec3(dU * facRoom.xy, -rn / facRoom.z);
        vec2 cell = floor(uvG * facRoom.xy); vec3 f = vec3(fract(uvG * facRoom.xy), 0.0);
        vec3 tt = vec3(rd.x > 0.0 ? (1.0 - f.x) / rd.x : -f.x / min(rd.x, -1e-5), rd.y > 0.0 ? (1.0 - f.y) / rd.y : -f.y / min(rd.y, -1e-5), 1.0 / max(rd.z, 1e-5));
        float th = min(tt.x, min(tt.y, tt.z)); vec3 hp = f + rd * th; float h = facHash(cell + floor(vMapUv * 0.0) + vec2(13.0, 7.0) * floor(uvG / max(facRoom.xy, vec2(1.0))));
        vec3 wallC = mix(vec3(0.42, 0.4, 0.36), vec3(0.5, 0.47, 0.42), facHash(cell + 3.1));
        vec3 room;
        if (th == tt.z) { room = wallC * (0.85 - 0.25 * step(0.22, hp.y) * step(hp.y, 0.34)); }      /* back wall, a desk / sofa line */
        else if (th == tt.y) { room = rd.y > 0.0 ? wallC * 1.15 : vec3(0.2, 0.17, 0.14); }            /* ceiling, floor */
        else { room = wallC * 0.7; }                                                                    /* side walls */
        float depthF = clamp(hp.z, 0.0, 1.0); room *= 1.0 - 0.55 * depthF;
        vec4 gl = textureGrad(map, uvG, du1, du2); float lum = dot(gl.rgb, vec3(0.3, 0.59, 0.11));
        float pic = step(0.3, gl.r - gl.b), lit = max(step(0.91, h), pic), dark = step(h, 0.45) * (1.0 - pic); /* a window drawn lit is lit */                                                /* some rooms lit, many dark (power's out) */
        room *= mix(1.0, 0.18, dark);
        facEmit = lit * room * vec3(0.3, 0.19, 0.09) * (0.55 + 0.45 * facHash(cell + 9.0)) * (1.0 - 0.6 * depthF) * (th == tt.y && rd.y > 0.0 ? 1.4 : 1.0); /* a lamp's warm glow, brightest on the ceiling, falling off to the back */
        float refl = lum < 0.008 ? 0.0 : pic > 0.5 ? 0.6 : 0.45;                                                           /* black panes are broken: no glass */
#ifdef FAC_VARY
        vec2 fc = floor(uvG), fw = (fract(uvG) - FW.xy) / FW.zw; float sash = step(0.32, gl.r), br = facBroke(fc); vec4 cl = facCloth(fw, fc); refl = 0.3;
        if (br > 0.5) { float sh = facShard(fw, fc); refl = sh * 0.5; facEmit *= 0.0; room *= 0.16; cl.rgb *= 0.5; cl.a *= step(0.5, facHash(fc + 2.2)) * step(0.12, fw.y); }
        room = mix(room, cl.rgb * 0.62, cl.a); facEmit = mix(facEmit, facEmit * cl.rgb, cl.a); if (sash > 0.5) { refl = 1.0; facEmit *= 0.0; }
#endif
#ifdef FAC_SHOP
        if (th == tt.z && lum > 0.008) { float sh = floor(hp.y * 6.0), bx = floor(hp.x * (9.0 + 4.0 * facHash(vec2(sh, cell.x)))), k = facHash(vec2(bx, sh) + cell), hy = fract(hp.y * 6.0); /* shelves along the back wall, what is left on them */
          vec3 it = mix(vec3(0.5, 0.42, 0.3), k < 0.3 ? vec3(0.5, 0.13, 0.1) : k < 0.55 ? vec3(0.13, 0.26, 0.42) : vec3(0.42, 0.42, 0.36), 0.8); if (hp.y < 0.84) room = (hy < 0.1 ? vec3(0.3, 0.26, 0.2) : hy < 0.35 + 0.5 * facHash(vec2(k, 4.0)) && k > 0.22 ? it : vec3(0.09, 0.085, 0.08)) * (dark > 0.5 ? 0.2 : 0.75); }
        refl = lum < 0.008 ? 0.0 : lum > 0.16 ? 1.0 : 0.34; facEmit *= 1.4 * step(lum, 0.16); if (lum < 0.008) { room *= 0.3; facEmit *= 0.0; } /* writing on the glass is solid */
#endif
#ifdef FAC_APT
        vec4 cl = facCloth(aG, aC); refl = 0.32; facEmit *= step(0.965, h) * (1.0 - aBr); if (aBr > 0.5) { refl = 0.5 * facShard(aG, aC); room *= 0.14; cl.a = 0.0; }
        room = mix(room, cl.rgb * 0.6, cl.a); facEmit = mix(facEmit, facEmit * cl.rgb, cl.a); if (lum > 0.3 || (facBar.r < 0.12 && lum < 0.11 && gl.r > gl.b * 0.9)) { refl = 1.0; facEmit *= 0.0; } if (aIn < 0.5) gl.rgb *= 0.78; /* the frames are solid; further in is darker */
#endif
        sampledDiffuseColor0 = vec4(mix(room, gl.rgb, refl), 1.0); useRoom = 1.0; facEmit *= (1.0 - refl * 0.6) * (1.0 - facFar); sampledDiffuseColor0.rgb = mix(sampledDiffuseColor0.rgb, gl.rgb, facFar);
      }
    } else { reveal = 1.0; }
  }
  vec4 sampledDiffuseColor = useRoom > 0.5 ? sampledDiffuseColor0 : textureGrad(map, uvS, du1, du2);
  if (reveal > 0.5) sampledDiffuseColor.rgb = facReveal * (0.42 + 0.25 * clamp(1.0 + rn * 2.0, 0.0, 1.0)); /* the recess wall, in its own shade */
#ifdef FAC_APT
  if (reveal > 0.5) sampledDiffuseColor.rgb = mix(facReveal * aS, sampledDiffuseColor0.rgb, 0.0);
  if (!aGab) { float hm = aW.y * facWin.w * facApt.y, xm = aW.x * facWin.z * facApt.x, pm = aPx * facApt.x, top = facWin.w * facApt.y;
    if (mk.r > 0.5) { vec4 cl = facCloth(aW, aC); vec3 fl = texture2D(map, vMapUv).rgb * (aIn > 0.5 ? 1.0 : 0.62); fl = mix(fl, cl.rgb * 0.45, cl.a * 0.6 * aDet); fl = mix(fl, vec3(0.014), aBr * aDet); sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, fl, facFar); }
    else { float up = aW.y > 1.0 ? hm - top : hm + facApt.y - top + facWin.y * 0.0, b = aW.y > 1.0 ? aBr : step(facHash(aC - vec2(0.0, 1.0) + 41.7), 0.06); sampledDiffuseColor.rgb *= 1.0 - 0.72 * b * aDet * step(0.0, up) * smoothstep(1.7, 0.0, up) * smoothstep(-0.1, 0.12, aW.x) * smoothstep(1.1, 0.88, aW.x); } /* soot up over a burnt flat */
    float aR = facApt.z > 1.5 ? 1.0 : aNear && aC.y < 14.0 ? smoothstep(140.0, 160.0, dist) : 1.0;
    if (facApt.z > 0.5 && aR > 0.0 && hm > -0.02 && hm < 1.06 && aW.x > 0.0 && aW.x < 1.0) { float rl = 1.0 - smoothstep(0.03, 0.03 + pm, abs(hm - 0.99)), g;
      if (facApt.z > 1.5) { sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.2, 0.27, 0.3), 0.42); facEmit *= 0.6; g = max(rl, 1.0 - smoothstep(0.015, 0.015 + pm, abs(fract(xm / 1.2) - 0.5) * 1.2)); } /* a glass balustrade */
      else { g = 1.0 - smoothstep(0.01, 0.01 + pm, abs(fract(xm / 0.15) - 0.5) * 0.15); g = mix(g, 0.18, smoothstep(0.03, 0.08, pm)); g = max(g, max(rl, 1.0 - smoothstep(0.02, 0.02 + pm, abs(hm - 0.09)))); }
      g *= aR; sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, facBar, g); facEmit *= 1.0 - g; } }
#endif
#ifdef FAC_VARY
  { vec2 fc = floor(vMapUv), w = (fract(vMapUv) - FW.xy) / FW.zw; float px1 = max(length(du1), length(du2)) / FW.z, br = facBroke(fc);
    if (mk.r > 0.5 && useRoom < 0.5 && reveal < 0.5 || facFar > 0.0 && mk.r > 0.5) { vec4 cl = facCloth(w, fc); vec3 fl = mix(sampledDiffuseColor.rgb, cl.rgb * 0.5, cl.a * 0.75); fl = mix(fl, vec3(0.012), br); sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, fl, facFar > 0.0 ? facFar : 1.0); }
    if (br > 0.5 && facHash(fc + 23.0) < 0.6 && mk.r < 0.5) { float up = w.y - 1.0, n = 0.5 + 0.5 * sin(w.x * 11.0 + fc.x) * sin(w.x * 5.0 + 2.0); sampledDiffuseColor.rgb *= 1.0 - 0.72 * step(0.0, up) * smoothstep(0.55 + 0.15 * n, 0.0, up) * smoothstep(-0.16, 0.12, w.x) * smoothstep(1.16, 0.88, w.x); } /* soot up the wall over it */
    if (facHash(fc + 8.8) < 0.3 && w.x > -0.03 && w.x < 1.03 && w.y > -0.04 && w.y < 1.04) { float b = abs(fract(w.x * 9.0 + 0.5) - 0.5) / 9.0, r = min(abs(w.y - 0.06), min(abs(w.y - 0.5), abs(w.y - 0.94))) * FW.w / FW.z, hw = 0.0085, g = max(1.0 - smoothstep(hw, hw + px1, b), 1.0 - smoothstep(hw, hw + px1, r));
      g = mix(g, 0.16, smoothstep(0.03, 0.09, px1)); vec3 pc = facHash(fc.xx + floor(fc.yy / 64.0) + 3.0) < 0.5 ? vec3(0.42, 0.43, 0.42) : vec3(0.05, 0.055, 0.06); sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, pc, g); facEmit *= 1.0 - g; } /* the grille, in front of the recess */
  }
#endif
  sampledDiffuseColor.rgb *= ao; /* step 5 */
  diffuseColor *= sampledDiffuseColor; }`);
  }, 'facDepth5' + (F.spec.vary ? 'v' : F.spec.shop ? 's' : F.spec.apt ? 'a' : ''));
}

/* ---- step 4 (2026-12-21): what really stands out of the wall, as geometry (static; see facadeFlush for how they are drawn).
   On the slab line of every floor (where the picture draws it) a band round the building; under some windows an air-con unit
   on its bracket; over a shopfront a ledge under the signs. lx / lz are the building's own width and depth (before yaw). */
const FACDET = { apt: { band: 0.25, th: 0.22, ac: 0.14 }, mid: { band: 0.15, th: 0.3, ac: 0.1 }, old: { band: 0.12, th: 0.25, ac: 0.08 }, gs: { band: 0.07, th: 0.17, one: true }, glass: { band: 0.1, th: 0.18 }, mall: { band: 0.12, th: 0.25 } };
let FACTRIS = 0;
function facadeDetail(x, z, lx, lz, y0, y1, kind, yaw = 0, shops = false, all = false) {
  const D = FACDET[kind], F = FACADE[kind]; if (SET.quality === 'low') return;
  if (!all && !(Math.abs(x) < 150 && z > -1150 && z < 700) && !(typeof RT !== 'undefined' && rtDist(x, z) < 150)) return; /* only what the routes pass close by: 한강대로 (RT) and the 한강대교 / 노량진 axis */
  const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (ax, az) => [x + ax * cs + az * sn, z - ax * sn + az * cs];
  const put = (sz, col, ax, y, az) => { const [px, pz] = at(ax, az); FACTRIS += 12; if (HGR) { hgMesh(new THREE.BoxGeometry(...sz), hgMat('fac_piece' + col, { color: col, rough: 0.85 }), px, y, pz, { ry: yaw }); return; } facadeQueue().push([px, y, pz, yaw, ...sz, col]); };
  if (shops) { const lm = 0x6a6c6e; const y = y0 - 5.2 + 4.12;
    put([lx + 1.0, 0.12, 0.5], lm, 0, y, lz / 2 + 0.25); put([lx + 1.0, 0.12, 0.5], lm, 0, y, -lz / 2 - 0.25);
    put([0.5, 0.12, lz], lm, lx / 2 + 0.25, y, 0); put([0.5, 0.12, lz], lm, -lx / 2 - 0.25, y, 0); }
  if (!D) return;
  const fh = F.tile[1] / (kind === 'mall' ? 2 : 2), bm = F.reveal, b = D.band;
  const gs = [lx + 2 * b, D.th, lz + 2 * b]; /* one slab through the building: only its rim shows */
  for (let y = y0 + fh; y < y1 - 0.6; y += fh) put(gs, bm, 0, y, 0);
  if (D.ac) { const am = 0xc9c9c2, ag = [0.85, 0.6, 0.32], bw = F.tile[0] / 2;
    for (const [len, sideAx, sgn] of [[lx, 'z', 1], [lx, 'z', -1], [lz, 'x', 1], [lz, 'x', -1]]) {
      const n = Math.floor(len / bw); for (let i = 0; i < n; i++) for (let y = shops ? y0 : y0 + fh; y < y1 - fh; y += fh) { if (rnd() > D.ac) continue;
        const u = -len / 2 + (i + 0.5) * bw + rand(-0.6, 0.6), yy = y + 0.45;
        if (sideAx === 'z') put(ag, am, u, yy, sgn * (lz / 2 + 0.18)); else put(ag, am, sgn * (lx / 2 + 0.18), yy, u); } } }
}

/* step 5: the shade the light never reaches, baked into the mask's blue once per kind (costs nothing to draw) */
function facadeShade(g, w, h, F, kind) {
  const I = g.getImageData(0, 0, w, h), D = I.data, B = new Float32Array(w * h).fill(1), pm = h / F.tile[1], px = w / F.tile[0], band = FACDET[kind];
  const mul = (x, y, k) => { x = (x + w) % w; y = (y + h) % h; B[y * w + x] *= k; };
  if (band || kind === 'shop') { const rows = kind === 'shop' ? [Math.round(h * (1 - 4.12 / 6))]  : band.one ? [0] : [0, h / 2], L = Math.round(0.7 * pm); /* under each slab line (the shop's ledge) */
    for (const y0 of rows) for (let j = 0; j < L; j++) { const k = 1 - 0.42 * Math.pow(1 - j / L, 2); for (let x = 0; x < w; x++) mul(x, Math.round(y0) + j, k); } }
  for (const [x0, y0, ww, hh] of F.win) { const r = Math.max(2, Math.round(0.22 * px)), T = Math.max(3, 0.55 * pm), Q = Math.max(2, 0.3 * px);
    for (let y = -r; y < hh + r; y++) for (let x = -r; x < ww + r; x++) { const inX = x >= 0 && x < ww, inY = y >= 0 && y < hh;
      if (inX && inY) mul(x0 + x, y0 + y, (1 - 0.5 * Math.pow(Math.max(0, 1 - y / T), 1.5)) * (1 - 0.3 * Math.pow(Math.max(0, 1 - Math.min(x, ww - 1 - x) / Q), 1.5)));
      else { const d = Math.hypot(inX ? 0 : x < 0 ? -x : x - ww + 1, inY ? 0 : y < 0 ? -y : y - hh + 1); if (d < r) mul(x0 + x, y0 + y, 1 - 0.2 * (1 - d / r)); } } }
  for (let i = 0; i < w * h; i++) D[i * 4 + 2] = B[i] * 255; g.putImageData(I, 0, 0);
}
/* step 8: building() in props.js, the block every other town is made of (회령, 무산, 수도, 평양, 인천), gets the same windows */
function facadeOld(m) { if (!m.userData.facade) { m.userData.facade = { kind: 'old', spec: FACADE.old, mask: facadeMask('old') }; facadeDepth(m); } return m; }
function facadeGs(m, brick) { if (!m.userData.facade) { m.userData.facade = { kind: 'gs', spec: brick ? { ...FACADE.gs, reveal: 0x8c5a48 } : FACADE.gs, mask: facadeMask('gs') }; facadeDepth(m); } return m; }
/* whole bays to a wall (a window is never cut in two at a corner), and an offset of whole tiles, so every house draws its own windows */
function facadeBays(g, w, d, tile, id) { const uv = g.attributes.uv, X = Math.max(1, Math.round(w / tile)) * tile / w, Z = Math.max(1, Math.round(d / tile)) * tile / d; for (let i = 0; i < uv.count; i++) { const f = i >> 2; if (f === 2 || f === 3) continue; uv.setXY(i, uv.getX(i) * (f < 2 ? Z : X) + id % 61 + f * 7, uv.getY(i) + (id * 7) % 53); } return g; }
/* step 6: the standing-out pieces are boxes of one material, instanced by 120 m cell of the map: a cell out of view is not drawn (in
   the shadow pass too), nor one past 300 m, where a band is under a pixel and the shade baked under it carries the line on */
/* kinds: 'box' (casts a shadow, seen to 300 m), 'fine' (sills, brackets: no shadow of its own, 170 m), 'pipe' (a round one, 170 m), 'ac'
   (the air-con unit, 180 m), 'rail' (a balcony railing, 165 m). An entry: [x, y, z, yaw, w, h, d, colour, kind, tilt]; facadeDrop takes some away again */
let FACQ = null; const FACGEO = {}, FACRANGE = { box: 300, fine: 170, pipe: 170, ac: 180, rail: 165 };
function facadeQueue() { if (!FACQ || FACQ.world !== G.world) { FACQ = []; FACQ.world = G.world; } return FACQ; }
const facGeo = (k) => { const n = k === 'fine' ? 'box' : k; if (!FACGEO[n]) { FACGEO[n] = n === 'ac' ? facAcGeo() : n === 'rail' ? ygRailGeo() : n === 'pipe' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true) : new THREE.BoxGeometry(1, 1, 1); FACGEO[n].userData.keep = true; } return FACGEO[n]; };
function facadeFlush() {
  if (!FACQ || FACQ.world !== G.world || !FACQ.length) return; const cells = new Map(); for (const p of FACQ) { if (!p[4]) continue; const k = Math.floor(p[0] / 120) + ',' + Math.floor(p[2] / 120) + ',' + (p[8] || 'box'); (cells.get(k) || cells.set(k, []).get(k)).push(p); } FACQ = null;
  const m = mat('fac_piece', { color: 0xffffff, rough: 0.85 }), d = new THREE.Object3D(), c = new THREE.Color(), parts = [], world = G.world; d.rotation.order = 'YXZ';
  for (const L of cells.values()) { const kind = L[0][8] || 'box', mt = kind === 'ac' ? (MATS.fac_ac || (MATS.fac_ac = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))) : m, im = new THREE.InstancedMesh(facGeo(kind), mt, L.length); L.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(p[9] || 0, p[3], 0); d.scale.set(p[4], p[5], p[6]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(p[7])); p.at = [im, i]; });
    im.castShadow = kind === 'box' || kind === 'ac'; im.receiveShadow = true; im.computeBoundingSphere(); im.userData.far = FACRANGE[kind]; world.add(im); parts.push(im); }
  G.updaters.push(() => { for (const im of parts) { const b = im.boundingSphere; im.visible = b.center.distanceTo(camera.position) < im.userData.far + b.radius; } });
}
function facadeDrop(L) { const M = new THREE.Matrix4().makeScale(0, 0, 0); for (const p of L) if (!p.at) p[4] = 0; /* not drawn yet: never will be */ else { p.at[0].setMatrixAt(p.at[1], M); p.at[0].instanceMatrix.needsUpdate = true; } }
