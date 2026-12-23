/* ========== THE HILLS BEHIND A COAST ========== (고성) land running along x with the sea on +z: one height field of pine hills whose spurs and
   valleys run on into each other, rising inland, and behind it the main range on the horizon, folded ridge behind ridge with the last snow on
   its tops. The range stands at a fixed bearing (it is far enough not to shift as we fly by), drawn right after the sky, behind everything.
   Air: low ground sinks into the mission's own fog, high ground keeps more of its colour, both going over to the sky's colour with distance. */
const rgHash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function rgN(x, y) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10); return lerp(lerp(rgHash(a, b), rgHash(a + 1, b), s), lerp(rgHash(a, b + 1), rgHash(a + 1, b + 1), s), t); }
const rgR = (x, y) => 1 - Math.abs(rgN(x, y) * 2 - 1); /* a crest line where the noise crosses its middle */
/* 0..1: main ridges, spurs falling off their sides (weaker down in the valleys), gullies */
function rgShape(x, z) {
  const wx = x + (rgN(x / 310 + 4, z / 310) - 0.5) * 190, wz = z + (rgN(x / 310, z / 310 + 9) - 0.5) * 190, a = rgR(wx / 560 + 3.3, wz / 470 + 1.7), b = rgR(wx / 235 + 8.1, wz / 205 + 5.2), c = rgR(wx / 96 + 2.2, wz / 92), d = rgN(wx / 41, wz / 41);
  const m = Math.pow(a, 1.35); return clamp(m * 0.62 + b * (0.14 + 0.2 * m) + (c - 0.5) * (0.05 + 0.1 * m) + (d - 0.5) * 0.045, 0, 1.1);
}
const RG_GLSL = `varying vec3 vRg; varying float vRgU; uniform vec3 uRgSky, uRgGlow, uRgDir; uniform float uRgFar;
float rh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137) + 0.07); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float rn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(rh(i), rh(i + vec2(1, 0)), f.x), mix(rh(i + vec2(0, 1)), rh(i + vec2(1, 1)), f.x), f.y); }
float rgCan = 0.0;
`;
const RG_COL = `float big = rn(p * 0.0062) * 0.6 + rn(p * 0.019 + 4.0) * 0.4, cr = mix(0.5, rn(p * 0.17) * 0.55 + rn(p * 0.38 + 2.0) * 0.45, l1), md = mix(0.5, rn(p * 0.05), l2);
  vec3 pine = vec3(0.046, 0.066, 0.036), oak = vec3(0.150, 0.118, 0.080), c = mix(pine, oak, smoothstep(0.42, 0.66, big + (md - 0.5) * 0.35) * 0.8); /* evergreen pine; the oaks still bare in March */
  c *= 0.55 + 0.6 * cr + 0.3 * md; rgCan = cr * 3.0 * l1 + md * 5.0 * l2;
`;
/* the map's own ground beyond z (its hills) in the same woods: the sand it is made of stopped at a line against the new hills */
function ridgeGround(m, z) { return shaderPatch(m, (s) => { s.vertexShader = 'varying vec3 vRg;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRg = position;');
  s.fragmentShader = RG_GLSL.split('\n').slice(1).join('\n').replace(/^/, 'varying vec3 vRg;\n') + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 p = vRg.xz; float w_ = smoothstep(${z.toFixed(1)}, ${(z - 24).toFixed(1)}, vRg.z + (rn(p * 0.09) - 0.5) * 16.0); if (w_ > 0.0) { float fw = max(fwidth(p.x), fwidth(p.y)), l1 = 1.0 - smoothstep(3.0, 11.0, fw), l2 = 1.0 - smoothstep(12.0, 40.0, fw);
  ${RG_COL}  float g_ = dot(diffuseColor.rgb, vec3(0.333)); diffuseColor.rgb = mix(diffuseColor.rgb, c * 1.25 * (0.6 + g_ * 0.9), w_); } }`); }, 'ridgeGround'); }
function rgMat(far) {
  const S = skyMat.uniforms; return shaderPatch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, ...(far ? { depthWrite: false, depthTest: false } : null) }), (s) => {
    Object.assign(s.uniforms, { uRgSky: S.mid, uRgGlow: S.glowCol, uRgDir: S.glowDir, uRgFar: { value: far ? 1 : 0 } });
    s.vertexShader = 'varying vec3 vRg; varying float vRgU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRg = position; vRgU = normal.y;' + (far ? ' transformed.xz += cameraPosition.xz;' : ''));
    s.fragmentShader = RG_GLSL + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 p = vRg.xz; float fw = max(fwidth(p.x), fwidth(p.y)), l1 = 1.0 - smoothstep(3.0, 11.0, fw), l2 = 1.0 - smoothstep(12.0, 40.0, fw);
  ${RG_COL}  float steep = 1.0 - smoothstep(0.66, 0.8, vRgU + (md - 0.5) * 0.16); c = mix(c, vec3(0.20, 0.185, 0.165) * (0.7 + 0.6 * cr), steep * 0.75);
  float hi = smoothstep(uRgFar > 0.5 ? 205.0 : 190.0, uRgFar > 0.5 ? 300.0 : 290.0, vRg.y + (md - 0.5) * 70.0 + (big - 0.5) * 60.0); c = mix(c, vec3(0.62, 0.65, 0.70), hi * (1.0 - steep * 0.6) * smoothstep(0.35, 0.6, cr * 0.4 + md * 0.6 + hi * 0.25));
  if (uRgFar < 0.5) { float fl = (1.0 - smoothstep(5.0, 11.0, vRg.y)) * smoothstep(0.985, 0.998, vRgU); /* paddies and vegetable plots on the coastal plain */
    vec2 g = vec2(p.x + sin(p.y * 0.012) * 14.0, p.y) / vec2(46.0, 27.0), i = floor(g), f = abs(fract(g) - 0.5); float h = rh(i), k = smoothstep(0.44, 0.48, max(f.x, f.y)) * l2; vec3 q = h < 0.4 ? vec3(0.27, 0.225, 0.15) : h < 0.7 ? vec3(0.19, 0.15, 0.105) : h < 0.88 ? vec3(0.13, 0.15, 0.075) : vec3(0.32, 0.29, 0.22);
    c = mix(c, mix(q * (0.85 + 0.3 * md), vec3(0.33, 0.30, 0.25), k * 0.7), fl); rgCan *= 1.0 - fl; }
  diffuseColor.rgb = c; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 X = dFdx(-vViewPosition), Y = dFdy(-vViewPosition), R1 = cross(Y, normal), R2 = cross(normal, X); float d_ = dot(X, R1); vec3 g_ = sign(d_) * (dFdx(rgCan) * R1 + dFdy(rgCan) * R2); normal = normalize(abs(d_) * normal - g_ * 0.55); }`)
      .replace('#include <fog_fragment>', `{ float d = length(vViewPosition), full = 1.0 - exp(-fogDensity * fogDensity * d * d), up = uRgFar > 0.5 ? smoothstep(20.0, 190.0, vRg.y) : smoothstep(4.0, 110.0, vRg.y);
  float thin = 1.0 - exp(-fogDensity * d * 0.2); vec3 V = normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz); float g = max(dot(V, uRgDir), 0.0); vec3 air = mix(fogColor, uRgSky + uRgGlow * pow(g, 6.0) * 1.2, 0.35 + 0.65 * up);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, air, mix(max(full, thin), thin, up)); }`); }, far ? 'ridgeFar' : 'ridge');
}
/* coastRidges({ x0, x1, z1, z0, hole: |x| of the map's own ground (left: nearer on -x, behind the coast road), start(x): where the hills begin (z), gain(x, z) }) */
function coastRidges(o) {
  const { x0 = -3000, x1 = 1850, z1 = -30, z0 = -1750, hole = 470, left = hole, start, gain = () => 1 } = o, NX = 220, NZ = 78, dx = (x1 - x0) / NX, H = new Float32Array((NX + 1) * (NZ + 1)), P = [], ix = [], zr = (j) => z1 + (z0 - z1) * Math.pow(j / NZ, 1.12), base = G.groundAt;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = x0 + i * dx, z = zr(j), D = start(x) - z, out = Math.abs(x) > hole || (x < -left && z < -54); let y = out ? base(x, z) + 0.3 : -14; /* sunk under the town's own ground */
    if (D > 0) { const k = smooth(clamp(D / 130, 0, 1)), A = 46 + 50 * smooth(clamp(D / 330, 0, 1)) + 165 * smooth(clamp((D - 260) / 1050, 0, 1)), s = rgShape(x, z); y = lerp(y, base(x, z) + 1.2 + A * s * gain(x, z), out ? k : smooth(clamp(D / 60, 0, 1))); }
    H[j * (NX + 1) + i] = y; P.push(x, y, z); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); g.userData.keep = true;
  const m = new THREE.Mesh(g, MATS.ridge || (MATS.ridge = rgMat(false))); m.castShadow = m.receiveShadow = false; m.userData.noMerge = true; G.world.add(m); (G.noAO ||= []).push(m);
  /* the main range: rings from far to near, painted in that order over the sky without depth */
  const N = 340, R = 15, q = [], jx = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = (i / N * 2 - 1) * 1.72, r = lerp(2880, 1980, j / R), X = Math.sin(a) * r, Z = -Math.cos(a) * r, e = 1 - smooth(clamp((Math.abs(a) - 1.15) / 0.5, 0, 1)), f = j / R, up = Math.pow(1 - f, 0.8); q.push(X, e * (up * (150 + 130 * rgN(a * 2.3 + 7, 3.1)) * (0.45 + 0.75 * rgShape(X * 0.8 + 4000, Z * 0.8)) + (1 - up) * 95 * rgShape(X + 900, Z - 700)) * (j === R ? 0 : 1) - 6, Z); }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; jx.push(a, b, a + 1, a + 1, b, b + 1); }
  const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); G2.setIndex(jx); G2.computeVertexNormals(); G2.userData.keep = true; const F = new THREE.Mesh(G2, MATS.ridgeFar || (MATS.ridgeFar = rgMat(true))); F.frustumCulled = false; F.renderOrder = -9; F.castShadow = F.receiveShadow = false; F.userData.noMerge = true; G.world.add(F); G.noAO.push(F);
  const at = (x, z) => { if (x < x0 || x >= x1 || z > z1 || z <= z0) return -99; const u = (x - x0) / dx, i = Math.floor(u), v = Math.pow((z - z1) / (z0 - z1), 1 / 1.12) * NZ, j = Math.min(NZ - 1, Math.floor(v)), w = (z - zr(j)) / (zr(j + 1) - zr(j)), k = j * (NX + 1) + i, f = u - i; return lerp(lerp(H[k], H[k + 1], f), lerp(H[k + NX + 1], H[k + NX + 2], f), w); };
  G.groundAt = (x, z) => { if (z > z1) return base(x, z); if (x > -left && x < hole && z > start(x)) return base(x, z); const y = at(x, z); return y < -90 ? base(x, z) : Math.abs(x) > hole + 25 ? y : Math.max(y, base(x, z)); };
  G.ridgeAt = at; return { m, F, at };
}
