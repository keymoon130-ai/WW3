/* ================= 여의도's towers =================
   Curtain walls drawn by the shader: no picture to load, sharp from the pavement and from the river. One material for all of them, so all the
   glass of 여의도 is one draw. The glass throws back the sky as it is that minute (skyMat's own colours) and a skyline under it.
   uv: u = metres along the wall + 256 * (k % 16), v = metres up + 512 * floor(k / 16). k = kind + 6 * m; m % 4 === 3 has two floors alight.
   kinds: 0 blue glass, 1 pale stone piers, 2 bright bands floor by floor, 3 sea-green glass, 4 silver fins, 5 dark glass behind wide white piers */
/* YT_ON: the mains coming back, as a ring running out from (x, y = z of the world) to the radius z; 0 = the city is dark. YTW.fires: where towers burn */
const YTW = { n: 0, tok: -1, fires: [], far: [] }, YT_ON = { value: new THREE.Vector3(0, 0, 0) };
const ytFireY = (k) => 4 * (6 + (Math.floor(k / 6) * 7) % 9);
function ytGlass() {
  if (MATS.ytGlass) return MATS.ytGlass; const U = skyMat.uniforms;
  return (MATS.ytGlass = shaderPatch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0 }), (s) => {
    Object.assign(s.uniforms, { ytTop: U.top, ytMid: U.mid, ytGlowC: U.glowCol, ytGlowD: U.glowDir, ytOn: YT_ON });
    s.vertexShader = 'varying vec2 vYu; varying vec3 vYw, vYn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvYu = uv; vYw = (modelMatrix * vec4(position, 1.0)).xyz; vYn = mat3(modelMatrix) * normal;');
    s.fragmentShader = `varying vec2 vYu; varying vec3 vYw, vYn; uniform vec3 ytTop, ytMid, ytGlowC, ytGlowD, ytOn;
float yh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }
float yn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(yh(i), yh(i + vec2(1, 0)), f.x), mix(yh(i + vec2(0, 1)), yh(i + vec2(1, 1)), f.x), f.y); }
/* how much of this pixel a bar of width w covers, one every p metres; far off it is the mean */
float yl(float x, float p, float w, float fw) { float d = abs(fract(x / p + 0.5) - 0.5) * p; return mix(clamp((w * 0.5 - d) / max(fw, 1e-4) + 0.5, 0.0, 1.0), w / p, smoothstep(0.35, 0.9, fw / p)); }
vec3 ySky(vec3 R) { float h = max(R.y, 0.0); vec3 c = mix(ytMid, ytTop, smoothstep(0.0, 0.55, h)); float g = max(dot(R, ytGlowD), 0.0); c += ytGlowC * vec3(1.45, 0.92, 0.6) * (pow(g, 5.0) * 1.15 + pow(g, 40.0) * 0.8);
  float a = atan(R.z, R.x) * 11.0, i = floor(a), k = 0.01 + 0.10 * yh(vec2(i, 3.0)) + 0.05 * yh(vec2(floor(a * 2.7), 9.0)); return mix(c * 0.16 + vec3(0.006, 0.008, 0.012), c, smoothstep(-0.01, 0.012, R.y - k)); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  vec3 ytOut = vec3(0.0); float ytG = 0.0; {
  float ku = floor(vYu.x / 256.0), kv = floor(vYu.y / 512.0), id = ku + kv * 16.0, u = vYu.x - ku * 256.0, y = vYu.y - kv * 512.0, kd = mod(id, 6.0), m = floor(id / 6.0);
  float B = 1.5, mw = 0.07, sp = 0.95; vec3 fr = vec3(0.10, 0.115, 0.13), tint = vec3(0.80, 0.93, 1.06), spc = vec3(0.045, 0.062, 0.08); float spR = 0.45;
  if (kd > 4.5) { B = 5.4; mw = 0.9; sp = 0.5; fr = vec3(0.62, 0.62, 0.60); tint = vec3(0.72, 0.80, 0.86); spc = vec3(0.03); }
  else if (kd > 3.5) { B = 1.35; mw = 0.24; sp = 0.4; fr = vec3(0.46, 0.49, 0.52); tint = vec3(0.95, 1.0, 1.04); }
  else if (kd > 2.5) { B = 2.4; mw = 0.08; sp = 0.7; fr = vec3(0.16, 0.2, 0.2); tint = vec3(0.70, 1.02, 0.95); spc = vec3(0.03, 0.075, 0.07); }
  else if (kd > 1.5) { B = 1.6; mw = 0.05; sp = 1.25; fr = vec3(0.12); tint = vec3(0.88, 0.96, 1.05); spc = vec3(0.60, 0.62, 0.63); spR = 0.06; }
  else if (kd > 0.5) { B = 3.2; mw = 0.95; sp = 0.9; fr = vec3(0.58, 0.55, 0.49); tint = vec3(0.84, 0.94, 1.02); spc = vec3(0.50, 0.48, 0.43); spR = 0.0; }
  float hall = 1.0 - step(6.4, y); B = mix(B, max(B, 3.2), hall);
  float fx = fwidth(vYu.x), fy = fwidth(vYu.y), ci = floor(u / B), fi = floor(y / 4.0), near = 1.0 - smoothstep(0.25, 0.8, max(fx / B, fy / 4.0));
  float bar = yl(u, B, mix(mw, 0.3, hall), fx), y4 = mod(y, 4.0), sa = clamp((sp - y4) / max(fy, 1e-4) + 0.5, 0.0, 1.0), span = mix(sp / 4.0, sa, near) * (1.0 - hall), tr = max(yl(y, 4.0, 0.09, fy), yl(y - sp, 4.0, 0.06, fy)) * (1.0 - hall);
  float h1 = yh(vec2(ci + id * 3.0, fi)), h2 = yh(vec2(ci * 1.7 + 11.0, fi + id * 5.0)), fl = yh(vec2(fi + 5.0, id + 2.0));
  /* what the last three weeks did to it: a patch or two of blown panes, soot licking up from them; on some, two floors still burning */
  float patchy = smoothstep(0.82, 0.90, yn(vec2(u, y) / vec2(15.0, 11.0) + id * 7.3)), hole = max(step(0.996, h1), patchy * step(0.45, h2)) * (1.0 - span);
  float burn = 0.0, soot = patchy * 0.45; if (mod(m, 4.0) > 2.5) { float y0 = 4.0 * (6.0 + mod(m * 7.0, 9.0)), c0 = 9.0 + mod(id * 5.0, 9.0), dx = abs(u - c0) * 0.8 + (yn(vec2(u * 0.4, id)) - 0.5) * 7.0; burn = step(y0, y) * step(y, y0 + 16.0) * step(dx, 8.0 + yh(vec2(ci, id)) * 2.0); soot = max(soot, (1.0 - smoothstep(6.0, 13.0, dx)) * smoothstep(y0 - 2.0, y0 + 5.0, y) * (1.0 - smoothstep(y0 + 20.0, y0 + 56.0, y)) * 0.92); hole = max(hole, burn * (1.0 - span)); }
  /* the glass, each pane hung a hair out of true */
  vec3 V = normalize(vYw - cameraPosition), N = normalize(vYn), T = normalize(vec3(N.z, 0.0, -N.x)); N = normalize(N + (T * (h1 - 0.5) + vec3(0.0, 1.0, 0.0) * (h2 - 0.5)) * 0.035 * near);
  float F = 0.56 + 0.44 * pow(1.0 - clamp(-dot(V, N), 0.0, 1.0), 4.0); vec3 refl = ySky(reflect(V, N)) * tint * F;
  float lit = step(0.982, h2) + step(0.91, fl) * step(0.12, h1); lit = min(lit, 1.0) * (1.0 - hole) * step(8.0, y); vec3 lamp = mix(vec3(1.0, 0.70, 0.38), vec3(0.72, 0.86, 1.0), step(0.6, yh(vec2(id, fi * 0.5)))) * (0.20 + 0.22 * h1) * (0.6 + 0.4 * smoothstep(1.0, 3.9, y4));
  /* the power is back: floor after floor from the top, one block after the other. The grounds' own buildings nearly every window, the blocks over the road some */
  float own = step(-2200.0, vYw.z), pw = ytOn.z > 0.0 ? smoothstep(0.0, 14.0, ytOn.z - distance(vYw.xz, ytOn.xy) + (fi - 10.0) * 2.5 * own - 40.0 * yh(vec2(id, 3.0)) - 14.0 * h2) : 0.0, share = mix(0.34, 0.82, own); lit = max(lit, pw * step(h1, share) * (1.0 - hole)); lamp = mix(lamp, mix(vec3(1.0, 0.40, 0.09), vec3(1.0, 0.56, 0.2), h2) * (0.22 + 0.55 * fract(h1 * 9.7)) * (0.55 + 0.45 * smoothstep(1.0, 3.9, y4)) * mix(1.25, 1.0, own), pw);
  lit = mix(mix(0.07, share, pw), lit, near); if (hall > 0.5) { lit = step(0.35, yh(vec2(id, 71.0))) * (1.0 - hole); tint *= 0.4; refl *= 0.4; lamp = vec3(1.0, 0.68, 0.36) * (0.02 + 0.15 * smoothstep(1.0, 6.0, y)) * (0.45 + 0.75 * yn(vec2(u * 0.35, id))); }
  float solid = max(bar, max(tr, 0.0)), glassy = (1.0 - solid) * (1.0 - hole);
  vec3 body = mix(mix(vec3(0.012, 0.016, 0.02), spc, span), fr, solid); body = mix(body, vec3(0.006), hole * (1.0 - solid)); body *= 1.0 - soot * 0.85; diffuseColor.rgb = body;
  ytOut = (refl * mix(1.0, spR, span) + lamp * lit * (1.0 - span)) * glassy * (1.0 - soot * 0.8);
  ytOut += mix(vec3(0.75, 0.11, 0.015), vec3(3.4, 1.25, 0.26), smoothstep(0.35, 0.8, yn(vec2(u * 0.9, y * 0.7 + id)))) * burn * (1.0 - span) * (1.0 - solid * 0.9) * (1.15 - 0.8 * mod(y, 4.0) / 4.0);
  /* lamps at the foot of the grounds' buildings wash up their walls */ ytOut += (body + 0.03) * vec3(1.5, 0.85, 0.34) * exp(-max(y, 0.0) / 15.0) * pw * own * (1.0 - hole);
  ytG = glassy; }`)
      .replace('#include <opaque_fragment>', 'outgoingLight += ytOut;\n#include <opaque_fragment>')
      /* smoke lies in the streets: the heads of the towers stand out of it */
      .replace('#include <fog_fragment>', `{ float d_ = length(vViewPosition), f_ = 1.0 - exp(-fogDensity * fogDensity * d_ * d_); f_ *= mix(1.0, 0.34, smoothstep(15.0, 130.0, vYw.y)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, f_); }`);
  }, 'ytGlass'));
}
/* the same thin air for the frames, plant floors and masts */
function ytThin(m) { if (m.userData.ytThin) return m; m.userData.ytThin = true; return shaderPatch(m, (s) => { s.vertexShader = 'varying float vYh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvYh = (modelMatrix * vec4(position, 1.0)).y;'); s.fragmentShader = 'varying float vYh;\n' + s.fragmentShader.replace('#include <fog_fragment>', `{ float d_ = length(vViewPosition), f_ = 1.0 - exp(-fogDensity * fogDensity * d_ * d_); f_ *= mix(1.0, 0.34, smoothstep(15.0, 130.0, vYh)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, f_); }`); }, 'ytThin'); }
const ytStone = () => mat('ytStone', { map: 'concrete', color: 0xb9b5aa, rough: 0.85 }), ytSteel = () => ytThin(mat('ytSteel', { color: 0x9aa2a8, rough: 0.45, metal: 0.35 })), ytRoof = () => mat('ytRoof', { map: 'concrete', color: 0x55585a, rough: 0.95 });
/* the outline of a storey as [x, z, nx, nz] pairs, one pair to a wall: square, cut or rounded at the corners */
function ytPlan(w, d, r, n) {
  const a = w / 2, b = d / 2, E = []; if (r <= 0) return [[-a, b, a, b, 0, 1, 0, 1], [a, b, a, -b, 1, 0, 1, 0], [a, -b, -a, -b, 0, -1, 0, -1], [-a, -b, -a, b, -1, 0, -1, 0]];
  const P = []; for (const [cx, cz, t0] of [[a - r, b - r, Math.PI / 2], [a - r, -b + r, 0], [-a + r, -b + r, -Math.PI / 2], [-a + r, b - r, -Math.PI]]) for (let i = 0; i <= n; i++) { const t = t0 - i / n * Math.PI / 2; P.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); }
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], arc = (i + 1) % (n + 1) !== 0; if (arc && n > 1) E.push([p[0], p[1], q[0], q[1], p[2], p[3], q[2], q[3]]); else { let nx = -(q[1] - p[1]), nz = q[0] - p[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (p[0] + q[0]) + nz * (p[1] + q[1]) < 0) { nx = -nx; nz = -nz; } E.push([p[0], p[1], q[0], q[1], nx, nz, nx, nz]); } } return E;
}
/* walls from y0 up to top(x, z), and the roof over them a little below their upper edge */
function ytPrism(x, z, y0, E, top, k, roof = true) {
  const p = [], n = [], u = [], rp = [], rn = [], ru = [], U0 = 256 * (k % 16), V0 = 512 * Math.floor(k / 16), T = typeof top === 'function' ? top : () => top; let s = 0, cy = 0; for (const e of E) cy += T(e[0], e[1]) / E.length; cy -= 1.4;
  for (const [ax, az, bx, bz, n0x, n0z, n1x, n1z] of E) { const l = Math.hypot(bx - ax, bz - az), ta = T(ax, az), tb = T(bx, bz), Q = [[ax, y0, az, s, n0x, n0z], [bx, y0, bz, s + l, n1x, n1z], [bx, tb, bz, s + l, n1x, n1z], [ax, ta, az, s, n0x, n0z]], cr = (bz - az) * -1 * (n0x + n1x) + (bx - ax) * (n0z + n1z);
    for (const i of cr > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const q = Q[i]; p.push(x + q[0], q[1], z + q[2]); n.push(q[4], 0, q[5]); u.push(U0 + q[3], V0 + q[1]); } s += l; if (s > 200) s = 0;
    const R = [[0, cy, 0], [ax, ta - 1.4, az], [bx, tb - 1.4, bz]], v = (bx - ax) * az - (bz - az) * ax; for (const i of v > 0 ? [0, 1, 2] : [0, 2, 1]) { rp.push(x + R[i][0], R[i][1], z + R[i][2]); rn.push(0, 1, 0); ru.push(R[i][0] / 5, R[i][2] / 5); } }
  const g = (a, b, c) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(b, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(c, 2)); return q; };
  addMesh(g(p, n, u), ytGlass(), 0, 0, 0); if (roof) addMesh(g(rp, rn, ru), ytRoof(), 0, 0, 0, { cast: false });
}
/* one tower. o: { kind 0-5, shape: 'box' | 'round' | 'cut' | 'step' | 'slope' | 'twin', fire, low: no plant or mast, y } */
function ytTower(x, z, w, d, h, o = {}) {
  if (YTW.tok !== G.token) { YTW.tok = G.token; YTW.n = 0; YTW.fires = []; YTW.far = []; YT_ON.value.set(0, 0, 0); } const kd = o.kind ?? Math.floor(rnd() * 5), sh = o.shape || 'box', y = o.y ?? 0; let m = (YTW.n++ * 5) % 40; m += (o.fire || o.burn ? 3 : (YTW.n % 3)) - m % 4; const k = kd + 6 * m, R = Math.min(w, d), nb = { collide: false };
  let tw = w, td = d, ty = h;
  if (sh === 'step') { const a = Math.round(h * 0.56 / 4) * 4, b = Math.round(h * 0.82 / 4) * 4; ytPrism(x, z, y, ytPlan(w, d, 0), a, k); ytPrism(x, z, a - 1.4, ytPlan(w * 0.8, d * 0.8, 0), b, k); tw = w * 0.58; td = d * 0.58; ytPrism(x, z, b - 1.4, ytPlan(tw, td, 0), h, k); }
  else if (sh === 'slope') { const s = x > YD.x ? 1 : -1, r = Math.min(26, h * 0.2); ytPrism(x, z, y, ytPlan(w, d, 0), (a) => h - r * (0.5 + s * a / w), k); }
  else if (sh === 'twin') { const lx = w >= d, a = (lx ? w : d) * 0.44, b = (lx ? w : d) * 0.28, g = lx ? d : w; for (const sd of [-1, 1]) ytPrism(x + (lx ? sd * b : 0), z + (lx ? 0 : sd * b), y, lx ? ytPlan(a, g, R * 0.12, 1) : ytPlan(g, a, R * 0.12, 1), sd > 0 ? h : h * 0.88, k); addBox(x, y, z, lx ? w * 0.16 : w * 0.72, h * 0.94, lx ? d * 0.72 : d * 0.16, ytSteel(), nb); tw = td = 0; }
  else ytPrism(x, z, y, ytPlan(w, d, sh === 'round' ? R * 0.34 : sh === 'cut' ? R * 0.16 : 0, sh === 'round' ? 9 : 1), h, k);
  if (!o.low) { addBox(x, y + 6.4, z, w + 1.8, 0.45, d + 1.8, kd === 1 || kd === 5 ? ytStone() : ytSteel(), nb); /* the canopy round the lobby */
    if (tw && sh !== 'slope') { addBox(x + tw * 0.08, ty - 1.4, z, tw * 0.5, 5.2, td * 0.5, ytSteel(), nb); if (h > 90) { addBox(x - tw * 0.12, ty + 3.8, z, 0.35, 15, 0.35, ytSteel(), nb); addBox(x - tw * 0.12, ty + 18.8, z, 0.7, 0.7, 0.7, basicMat('ytRed', 0xff3020), { ...nb, cast: false }); } } }
  addCollider(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2); if (h > 5) for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.covers.push(v3(x + sx * (w / 2 + 0.7), 0, z + sz * (d / 2 - 0.5)));
  if (o.fire || o.burn) YTW.fires.push([x, y + ytFireY(k) + 6, z + d / 2 + 1, w]); /* o.burn: burning too, but only its windows; no emitters */
  if (o.fire) { const fy = y + ytFireY(k); addEmitter(v3(x, fy + 7, z + d / 2 + 0.6), 'smoke', 2.2, 2.2); addEmitter(v3(x - w / 2 + 9, fy + 4, z + d / 2 + 0.4), 'fire', 1.5, 12); addEmitter(v3(x, h + 1, z), 'smoke', 3, 1.2); }
}
/* 파크원: two square towers with their frame outside. Every corner is cut away between a pair of red columns that run past the roof, and in
   each cut hang tall glass bays, one over another, with the red ties between them; three dark plant floors belt it */
function ytParc(x, z, w, h) {
  const a = w / 2, c = 5.2, red = ytThin(mat('ytRedCol', { color: 0xc4241a, rough: 0.5, emissive: 0xa81408, ei: 0.42 })), dk = ytThin(mat('ytLouvre', { color: 0x1d2226, rough: 0.7, metal: 0.2 })), nb = { collide: false }, belts = [0.27, 0.52, 0.78];
  ytPrism(x, z, 0, ytPlan(w, w, c, 1), h, 2 + 6 * 5); addCollider(x - a, 0, z - a, x + a, h, z + a);
  for (const f of belts) { const y = Math.round(h * f / 4) * 4; for (const s of [-1, 1]) { addBox(x + s * (a + 0.05), y, z, 0.5, 4.2, w - c * 2, dk, nb); addBox(x, y, z + s * (a + 0.05), w - c * 2, 4.2, 0.5, dk, nb); } }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = x + sx * a, pz = z + sz * a, ry = sx * sz * Math.PI / 4;
    for (const [qx, qz] of [[px - sx * c, pz + sz * 0.5], [px + sx * 0.5, pz - sz * c]]) { addBox(qx, 0, qz, 1.9, h + 5.5, 1.9, red, nb); addBox(qx, h + 5.5, qz, 1.1, 1.6, 1.1, red, nb); }
    const m = [0, ...belts, 1]; for (let i = 0; i < 4; i++) { const y0 = i ? h * m[i] + 6 : 11, y1 = h * m[i + 1] - 3, cx = px - sx * (c / 2 - 0.4), cz = pz - sz * (c / 2 - 0.4), l = 4.6;
      const E = ytPlan(l, 2.6, 0).map((e) => { const r = (p, q) => [p * Math.cos(ry) + q * Math.sin(ry), -p * Math.sin(ry) + q * Math.cos(ry)]; return [...r(e[0], e[1]), ...r(e[2], e[3]), ...r(e[4], e[5]), ...r(e[6], e[7])]; }); ytPrism(cx, cz, y0, E, y1, 0 + 6 * 4);
      for (const y of [y0 - 1.6, y1 + 0.6]) addBox(cx, y, cz, c * 1.42, 1, 0.9, red, { ...nb, rotY: ry }); } }
  for (const s of [-1, 1]) { addBox(x + s * (a + 0.2), h - 0.4, z, 0.7, 1.2, w - c * 2, red, nb); addBox(x, h - 0.4, z + s * (a + 0.2), w - c * 2, 1.2, 0.7, red, nb); }
  addBox(x, h - 1.4, z, w * 0.46, 8, w * 0.46, dk, nb); addBox(x, h + 6.6, z, w * 0.62, 0.9, w * 0.62, red, nb); addBox(x + 4, h + 7.5, z, 0.6, 9, 0.6, ytSteel(), nb); addBox(x + 8, h + 15.8, z, 11, 0.6, 0.6, ytSteel(), { ...nb, rotY: 0.5 }); addBox(x + 4, h + 16.4, z, 0.9, 0.9, 0.9, basicMat('ytRed', 0xff3020), { ...nb, cast: false });
}
/* a street tree still burning */
function ytBurnTree(x, z, s = 1.2) { bareTree(x, z, s); addEmitter(v3(x, 3.6 * s, z), 'fire', 0.8, 12); addEmitter(v3(x, 5.4 * s, z), 'smoke', 0.9, 1.4); }
