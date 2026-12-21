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
  S.apt = { px: [264, 224], win: bays(2, 2, 132, 112, 8, 14, 116, 70), frame: 4, depth: 0.45, reveal: 0xd2cdc1, room: [2, 2, 5] };       /* balcony glass behind the railing band */
  S.glass = { px: [192, 256], win: bays(4, 2, 48, 128, 2, 2, 44, 96), frame: 2, depth: 0.25, glass: true, reveal: 0x8a9298, room: [2, 2, 6] }; /* above the spandrel at each floor */
  S.mid = { px: [264, 264], win: bays(2, 2, 132, 132, 13, 25, 106, 64), frame: 3, depth: 0.3, reveal: 0x9a9690, room: [2, 2, 5] };
  S.shop = { px: [512, 192], win: bays(4, 1, 128, 0, 8, 70, 112, 110), frame: 3, depth: 0.35, reveal: 0x5a5c5e, room: [4, 1, 7] };
  S.fins = { px: [128, 128], win: [], frame: 0, depth: 0.5, fins: { step: 16, w: 9 }, reveal: 0xd8d8d4 };           /* the fins stand proud, the glass behind */
  S.core = { px: [128, 128], win: [], frame: 0, depth: 0 };
  S.mall = { px: [256, 256], win: bays(1, 2, 256, 128, 0, 30, 256, 70), frame: 2, depth: 0.3, glass: true, reveal: 0xa8a49c, room: [2, 2, 8] };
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
    s.uniforms.facMask = { value: F.mask }; s.uniforms.facDepth = m.userData.facDepth; s.uniforms.facReveal = { value: new THREE.Color(F.spec.reveal || 0xb0aca4) }; const rm = F.spec.room || [0, 0, 0]; s.uniforms.facRoom = { value: new THREE.Vector3(rm[0], rm[1], rm[2]) };
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
uniform sampler2D facMask; uniform float facDepth; uniform vec3 facReveal; uniform vec3 facRoom;
float facHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += facEmit;`).replace('#include <map_fragment>', `
vec3 facEmit = vec3(0.0);
{ vec3 p = -vViewPosition, dp1 = dFdx(p), dp2 = dFdy(p); vec2 du1 = dFdx(vMapUv), du2 = dFdy(vMapUv);
  vec3 n = normalize(cross(dp1, dp2)); if (dot(n, p) > 0.0) n = -n;
  vec3 r = normalize(p); float rn = dot(r, n);
  vec4 mk = texture2D(facMask, vMapUv); vec2 uvS = vMapUv; float reveal = 0.0, useRoom = 0.0; vec4 sampledDiffuseColor0 = vec4(1.0);
  if (mk.r > 0.5 && rn < -0.05) {
    float t = min(facDepth / -rn, facDepth * 4.0);
    vec3 d = r * t; mat3 A = mat3(dp1, dp2, n); mat3 Ai = inverse(A); vec3 c = Ai * d;
    vec2 duv = du1 * c.x + du2 * c.y;
    vec2 uvG = vMapUv + duv; vec4 mg = texture2D(facMask, uvG);
    if (mg.r > 0.5) { uvS = uvG;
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
        vec4 gl = texture2D(map, uvG); float lum = dot(gl.rgb, vec3(0.3, 0.59, 0.11));
        float lit = step(0.91, h), dark = step(h, 0.45);                                                /* some rooms lit, many dark (power's out) */
        room *= mix(1.0, 0.18, dark);
        facEmit = lit * room * vec3(0.3, 0.19, 0.09) * (0.55 + 0.45 * facHash(cell + 9.0)) * (1.0 - 0.6 * depthF) * (th == tt.y && rd.y > 0.0 ? 1.4 : 1.0); /* a lamp's warm glow, brightest on the ceiling, falling off to the back */
        float refl = lum < 0.04 ? 0.0 : 0.45;                                                           /* black panes are broken: no glass */
        sampledDiffuseColor0 = vec4(mix(room, gl.rgb, refl), 1.0); useRoom = 1.0; facEmit *= 1.0 - refl * 0.6;
      }
    } else { reveal = 1.0; }
  }
  vec4 sampledDiffuseColor = useRoom > 0.5 ? sampledDiffuseColor0 : texture2D(map, uvS);
  if (reveal > 0.5) sampledDiffuseColor.rgb = facReveal * (0.42 + 0.25 * clamp(1.0 + rn * 2.0, 0.0, 1.0)); /* the recess wall, in its own shade */
  diffuseColor *= sampledDiffuseColor; }`);
  }, 'facDepth2');
}

/* ---- step 4 (2026-12-21): what really stands out of the wall, as geometry (static, merged by material: one draw each).
   On the slab line of every floor (where the picture draws it) a band round the building; under some windows an air-con unit
   on its bracket; over a shopfront a ledge under the signs. lx / lz are the building's own width and depth (before yaw). */
const FACDET = { apt: { band: 0.25, th: 0.22, ac: 0.14 }, mid: { band: 0.15, th: 0.3, ac: 0.1 }, glass: { band: 0.1, th: 0.18 }, mall: { band: 0.12, th: 0.25 } };
let FACTRIS = 0;
function facadeDetail(x, z, lx, lz, y0, y1, kind, yaw = 0, shops = false) {
  const D = FACDET[kind], F = FACADE[kind]; if (SET.quality === 'low') return;
  if (!(Math.abs(x) < 150 && z > -1150 && z < 700) && !(typeof RT !== 'undefined' && rtDist(x, z) < 150)) return; /* only what the routes pass close by: 한강대로 (RT) and the 한강대교 / 노량진 axis */
  const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (ax, az) => [x + ax * cs + az * sn, z - ax * sn + az * cs];
  const put = (geo, m, ax, y, az) => { const [px, pz] = at(ax, az); const me = hgMesh(geo, m, px, y, pz, { ry: yaw, cast: true }); FACTRIS += geo.index ? geo.index.count / 3 : 12; return me; };
  if (shops) { const lm = hgMat('fac_ledge', { color: 0x6a6c6e, rough: 0.7, metal: 0.3 }); const y = y0 - 5.2 + 4.12;
    put(new THREE.BoxGeometry(lx + 1.0, 0.12, 0.5), lm, 0, y, lz / 2 + 0.25); put(new THREE.BoxGeometry(lx + 1.0, 0.12, 0.5), lm, 0, y, -lz / 2 - 0.25);
    put(new THREE.BoxGeometry(0.5, 0.12, lz), lm, lx / 2 + 0.25, y, 0); put(new THREE.BoxGeometry(0.5, 0.12, lz), lm, -lx / 2 - 0.25, y, 0); }
  if (!D) return;
  const fh = F.tile[1] / (kind === 'mall' ? 2 : 2), bm = hgMat('fac_band_' + kind, { color: F.reveal, rough: 0.9 }), b = D.band;
  const gs = new THREE.BoxGeometry(lx + 2 * b, D.th, lz + 2 * b); /* one slab through the building: only its rim shows */
  for (let y = y0 + fh; y < y1 - 0.6; y += fh) put(gs, bm, 0, y, 0);
  if (D.ac) { const am = hgMat('fac_ac', { color: 0xc9c9c2, rough: 0.6, metal: 0.2 }), ag = new THREE.BoxGeometry(0.85, 0.6, 0.32), bw = F.tile[0] / 2;
    for (const [len, sideAx, sgn] of [[lx, 'z', 1], [lx, 'z', -1], [lz, 'x', 1], [lz, 'x', -1]]) {
      const n = Math.floor(len / bw); for (let i = 0; i < n; i++) for (let y = y0; y < y1 - fh; y += fh) { if (Math.random() > D.ac) continue;
        const u = -len / 2 + (i + 0.5) * bw + rand(-0.6, 0.6), yy = y + 0.45;
        if (sideAx === 'z') put(ag, am, u, yy, sgn * (lz / 2 + 0.18)); else put(ag, am, sgn * (lx / 2 + 0.18), yy, u); } } }
}
