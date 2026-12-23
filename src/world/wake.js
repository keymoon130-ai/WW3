/* ========== WAKES ========== the water a ship or a boat leaves behind it, worked out per pixel in metres:
   the churned lane astern (boiling at the stern, then foam torn into streaks and lace that lies on the water and drops back at the ship's
   speed, over a paler lane of beaten water), the bow's V opening at its fixed angle as short stepped crests that break only here and there,
   and the long waves across between them. It lies on the swell of the sea sheet and follows its boat in plan only: the boat rocks, the water does not.
   shipWake(root, { b: half beam, L: length, zs: stern (local +z), len: how far astern, v: speed, arms, foam, flip: model's stern is at -z }) → { m, set(k), run(dt, v) } */
function shipWake(root, o = {}) {
  const { b = 10, L = 150, zs = 70, len = 500, v = 8, arms = 1, foam = 1 } = o, S0 = L * 0.96, W1 = Math.max(b * 2.2, (len + S0) * 0.34 + b), U = { uD: { value: rand(0, 900) }, uK: { value: o.k ?? 1 }, uT: { value: 0 }, uP: { value: new THREE.Vector4(b, L, v, len) }, uQ: { value: new THREE.Vector3(arms, foam, W1) }, uSea: { value: new THREE.Vector4(0, 420, 2400, 820) } };
  const nx = 20, nz = 44, p = [], ix = []; for (let j = 0; j <= nz; j++) { const s = -S0 + (len + S0) * Math.pow(j / nz, 1.25), w = Math.max(b * 2, (s + S0) * 0.34 + b * 1.3); for (let i = 0; i <= nx; i++) p.push((i / nx * 2 - 1) * w, 0, s); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((q, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, shaderPatch(new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, depthWrite: false, roughness: 0.6, metalness: 0 }), (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = `varying vec2 vWk; uniform float uT; uniform vec4 uSea;
float wkSwell(vec2 w) { float k = clamp((uSea.z * 0.5 - abs(w.x - uSea.x)) / 90.0, 0.0, 1.0) * clamp((uSea.w * 0.5 - (w.y - uSea.y)) / 60.0, 0.0, 1.0) * (0.1 + 0.9 * clamp((w.y - uSea.y + uSea.w * 0.5 - 12.0) / 70.0, 0.0, 1.0));
  return k * (sin(w.x * 0.08 + uT * 1.1) * 0.35 + sin(w.y * 0.11 + uT * 0.8) * 0.3); }
` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vWk = position.xz; transformed.y += wkSwell((modelMatrix * vec4(position, 1.0)).xz);`);
    s.fragmentShader = `varying vec2 vWk; uniform float uD, uK, uT; uniform vec4 uP; uniform vec3 uQ;
float wkH(vec2 p) { p = fract(p * vec2(0.1031, 0.1137) + 0.07); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float wkN(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(wkH(i), wkH(i + vec2(1, 0)), f.x), mix(wkH(i + vec2(0, 1)), wkH(i + vec2(1, 1)), f.x), f.y); }
float wkF(vec2 p) { return wkN(p) * 0.5 + wkN(p * 2.07 + 7.3) * 0.3 + wkN(p * 4.31 + 3.1) * 0.2; }
float wkFoam = 0.0, wkH0 = 0.0;
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float b = uP.x, L = uP.y, s = vWk.y, S = s + L * 0.96, z = pow(10.0 / b, 0.65); vec2 q = vec2(vWk.x, s - uD); /* q: fixed in the water */
  float lod = clamp(max(fwidth(q.x), fwidth(q.y)) * z * 0.5, 0.0, 1.0);
  float x = vWk.x + (wkN(vec2(q.y * 0.035 * z, 3.7)) - 0.5) * b * 1.1 * smoothstep(0.0, b * 9.0, s), ax = abs(x);
  /* the lane astern */
  float wc = b * 0.82 + 0.045 * max(s, 0.0), e = ax / wc + (wkF(q * vec2(0.2, 0.085) * z) - 0.5) * 1.15, on = smoothstep(-b * 0.4, b * 0.1, s), core = (1.0 - smoothstep(0.62, 1.12, e)) * on;
  float age = exp(-max(s, 0.0) / (b * 13.0)), st = wkF(q * vec2(0.62, 0.15) * z), fi = wkF(q * vec2(1.7, 1.15) * z + st * 2.0), F = st * 0.52 + fi * 0.48;
  float lace = 1.0 - abs(wkN(q * vec2(0.8, 0.5) * z + fi) * 2.0 - 1.0), thr = mix(0.6, 0.36, age) - smoothstep(0.4, 0.8, e) * 0.06 + (wkF(q * 0.045 * z + 5.0) - 0.5) * 0.3; /* whole patches thin out before others */
  float fm = core * smoothstep(thr - 0.05 - lod * 0.2, thr + 0.13 + lod * 0.2, F + lace * lace * lace * 0.1) * (0.24 + 0.76 * pow(age, 0.55));
  float boil = core * (1.0 - smoothstep(b * 0.3, b * 3.6, s)); fm = max(fm, boil * smoothstep(0.2, 0.55, F + 0.12 * sin(uT * 3.0 + s)));
  float slick = (1.0 - smoothstep(0.35, 1.25, e)) * on * (0.16 + 0.6 * age) * (0.75 + 0.5 * st);
  /* the V from the bow: stepped crests, each at its own slant to the way we go, breaking only in places */
  float xa = 0.285 * S + b * 0.25, wa = b * 0.16 + 0.05 * S, d = (ax - xa) / wa, band = exp(-d * d) * smoothstep(0.0, b, S), lam = b * 0.8 + 1.2, ph = (S * 0.72 - ax) * 6.2832 / lam + (wkN(q * 0.05 * z) - 0.5) * 3.0, cr = 0.5 + 0.5 * sin(ph), far = exp(-S / (L * 2.6 + 60.0));
  float br = band * smoothstep(0.62, 0.98, cr * (0.5 + 1.0 * wkF(q * 0.3 * z))) * smoothstep(0.35, 0.62, wkF(q * vec2(0.9, 0.7) * z) + 0.1) * exp(-S / (L * 1.1 + 30.0)) * uQ.x;
  float in_ = (1.0 - smoothstep(xa * 0.75, xa, ax)) * smoothstep(0.0, L, S), lt = uP.z * uP.z * 0.64, tr = sin(S * 6.2832 / lt) * in_ * far;
  wkH0 = (band * (cr * cr - 0.3) * b * 0.09 * uQ.x + tr * b * 0.018) * far * (1.0 - lod) + (fm * F * 0.35 + slick * (st - 0.5) * 0.5) * min(1.0, b * 0.15) * (1.0 - lod);
  fm = clamp(max(fm, br) * uQ.y, 0.0, 1.0); wkFoam = fm;
  float edge = (1.0 - smoothstep(uP.w * 0.55, uP.w * 0.98, s)), rl = band * 0.42 * far * uQ.x * cr;
  vec3 c = mix(vec3(0.07, 0.085, 0.078), vec3(0.24, 0.29, 0.26), clamp(slick * 1.2, 0.0, 1.0)); c = mix(c, vec3(0.82, 0.83, 0.79) * (0.45 + 0.8 * fi), fm);
  diffuseColor.rgb = c; diffuseColor.a = clamp(max(max(fm * 0.96, slick * 0.62), rl), 0.0, 1.0) * edge * uK; if (diffuseColor.a < 0.004) discard; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.34, 0.95, wkFoam);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 X = dFdx(-vViewPosition), Y = dFdy(-vViewPosition), R1 = cross(Y, normal), R2 = cross(normal, X); float dt_ = dot(X, R1); vec3 g_ = sign(dt_) * (dFdx(wkH0) * R1 + dFdy(wkH0) * R2); normal = normalize(abs(dt_) * normal - g_ * 0.8); }`); }, 'shipWake'));
  g.computeBoundingSphere(); g.boundingSphere.radius += 2; m.renderOrder = 1; m.receiveShadow = false; m.castShadow = false; (G.noAO ||= []).push(m); G.world.add(m); if (G.gsWater) U.uSea.value.set(G.gsWater.position.x, G.gsWater.position.z, G.gsWater.geometry.parameters.width, G.gsWater.geometry.parameters.height);
  const tok = G.token, D = { m, U, v, k: o.k ?? 1, set(k) { D.k = k; } }, at = v3(), place = () => { root.updateWorldMatrix(true, false); at.setFromMatrixPosition(root.matrixWorld); const e = root.matrixWorld.elements, yaw = Math.atan2(e[8], e[10]) + (o.flip ? Math.PI : 0); m.rotation.y = yaw; m.position.set(at.x + Math.sin(yaw) * zs, -0.3 + (o.y ?? 0.42), at.z + Math.cos(yaw) * zs); };
  place(); G.updaters.push((dt) => { if (G.token !== tok || !root.parent) { G.world.remove(m); return true; } place(); U.uD.value += D.v * dt; U.uT.value = G.time; U.uK.value = damp(U.uK.value, D.k, 2.2, dt); m.visible = U.uK.value > 0.01; }); return D;
}
