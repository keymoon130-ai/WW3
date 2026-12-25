/* ================= the beach (2026-12-22): real-looking sand, and a wash that runs up it and leaves it wet =================
   sandMaps()   one tile of sand worked out as a height field (wind ripples that wander and break up, trodden hollows, grain), its colour
                (grain by grain, damp hollows darker, shell flecks) and a normal map from the same heights. Its own random numbers, so the
                map's come out as ever.
   beachWet(m)  patches a terrain material: per pixel, how high the ground is over the still water decides when each wave covers it and
                how long ago it left. Under the wash: a thin sheet of water with foam on its lip and lace behind it. Just left: a mirror
                sheen of the sky that dulls over a few seconds as the water sinks in. Up to where the waves reach: dark damp sand.
                No meshes, no draw calls. */
let SANDM = null;
function sandMaps() {
  if (SANDM) return SANDM; const N = 512; let s = 1234567; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const grid = (n) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = R(); return (x, y) => { const fx = x / N * n, fy = y / N * n, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X = ix % n, Y = iy % n, X1 = (X + 1) % n, Y1 = (Y + 1) % n; const a = g[Y * n + X], b = g[Y * n + X1], c = g[Y1 * n + X], d = g[Y1 * n + X1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; };
  const n4 = grid(4), n7 = grid(7), n16 = grid(16), n40 = grid(40), n110 = grid(110), H = new Float32Array(N * N), G1 = new Float32Array(N * N);
  const pits = []; for (let i = 0; i < 26; i++) pits.push([R() * N, R() * N, 9 + R() * 10, 0.55 + R() * 0.35, R() * Math.PI]); /* old footprints, half filled in */
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = n4(x, y), k = Math.max(0, Math.min(1, (n7(x, y) - 0.38) * 3.2)); /* the ripples come and go */
    const ph = (y / N) * 26 * TAU + n7(y, x) * 9 + n16(x, y) * 3.2; const rp = Math.pow(0.5 + 0.5 * Math.sin(ph), 1.6);
    const gr = R(); G1[y * N + x] = gr; H[y * N + x] = w * 0.5 + n16(x, y) * 0.32 + n40(x, y) * 0.2 + n110(x, y) * 0.1 + rp * k * 0.2 + gr * 0.05; }
  for (const [px, py, r, q, a] of pits) { const ca = Math.cos(a), sa = Math.sin(a), e = Math.ceil(r * 1.9); for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const u = (i * ca + j * sa) / r, v = (-i * sa + j * ca) / (r * q), d = Math.sqrt(u * u + v * v); if (d > 1.8) continue; const at = ((Math.round(py + j) + N) % N) * N + (Math.round(px + i) + N) % N; H[at] += d < 1 ? -0.17 * (1 - d * d) : 0.05 * Math.sin((d - 1) / 0.8 * Math.PI); } }
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, c = cv(), nc = cv(), g = c.getContext('2d'), ng = nc.getContext('2d'), I = g.createImageData(N, N), J = ng.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, h = H[i], hx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], hy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x];
    const av = (H[y * N + (x + 5) % N] + H[y * N + (x + N - 5) % N] + H[((y + 5) % N) * N + x] + H[((y + N - 5) % N) * N + x]) / 4, cav = Math.max(-0.12, Math.min(0.12, h - av)); /* hollows hold the dark grains */
    const m = n4(y, x), gr = G1[i] - 0.5, l = 1 + cav * 1.1 + gr * 0.17 + (n16(y, x) - 0.5) * 0.1; let r = (182 + m * 12) * l, gg = (170 + m * 10) * l, b = (147 + m * 6) * l;
    const q = R(); if (q < 0.012) { r *= 0.55; gg *= 0.54; b *= 0.55; } else if (q > 0.9965) { r = 232; gg = 226; b = 212; }
    I.data[i * 4] = r; I.data[i * 4 + 1] = gg; I.data[i * 4 + 2] = b; I.data[i * 4 + 3] = 255;
    let nx = -hx * 5, ny = hy * 5; const L = Math.hypot(nx, ny, 1); J.data[i * 4] = (nx / L * 0.5 + 0.5) * 255; J.data[i * 4 + 1] = (ny / L * 0.5 + 0.5) * 255; J.data[i * 4 + 2] = (1 / L * 0.5 + 0.5) * 255; J.data[i * 4 + 3] = 255; }
  g.putImageData(I, 0, 0); ng.putImageData(J, 0, 0);
  const mk = (cc, srgb) => { const t = new THREE.CanvasTexture(cc); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (SANDM = { map: mk(c, true), n: mk(nc, false) });
}
/* o.sea = the sea's colour, o.y = still water, o.a = how high up the sand the biggest waves run (metres of height), o.z = [z0, z1] the strip it works in */
function beachWet(m, o) {
  const sm = sandMaps(), T = { value: 0 }; m.normalMap = sm.n; m.normalScale.set(0.8, 0.8);
  shaderPatch(m, (s) => {
    s.uniforms.bT = T; s.uniforms.bSea = { value: new THREE.Color(o.sea) }; s.uniforms.bW = { value: new THREE.Vector4(o.y, o.a, o.z[0], o.z[1]) };
    s.vertexShader = 'varying vec3 vBP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvBP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    s.fragmentShader = `uniform float bT; uniform vec4 bW; uniform vec3 bSea; varying vec3 vBP;
float bH(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 9973.13); }
float bN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bH(i), bH(i + vec2(1, 0)), f.x), mix(bH(i + vec2(0, 1)), bH(i + vec2(1, 1)), f.x), f.y); }
float bCell(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), q = g + vec2(bH(i + g), bH(i + g + 17.0)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); } /* 0 on the walls between bubbles */
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float bSheen = 0.0, bDamp = 0.0, bFilm = 0.0, bFoam = 0.0;
{ vec2 q = vBP.xz; float far = clamp(length(vViewPosition) / 60.0, 0.0, 1.0);
  diffuseColor.rgb *= 0.86 + 0.28 * mix(bN(q * 0.09), bN(q * 0.31 + 7.0), 0.4); /* broad light and dark, so the tile never shows */
  float inZ = step(bW.z, q.y) * step(q.y, bW.w), e = vBP.y - bW.x;
  if (inZ > 0.5 && e < bW.y * 1.7) {
    const float P = 7.5; float t = bT / P + bN(vec2(q.x * 0.011, 3.0)) * 1.6; /* the crests come in at a slant, never all along the shore at once */
    float wob = (bN(q * 0.16) - 0.5) * 0.24 + (bN(q * 0.7) - 0.5) * 0.09, since = 99.0, hi = 0.0;
    for (int k = 0; k < 4; k++) { float w = floor(t) - float(k), f = t - w; /* this wave and the three before it */
      float A = bW.y * (0.45 + 0.55 * bN(vec2(q.x * 0.035 + w * 5.7, w * 1.31))) * (1.0 + wob), x = clamp(e / A, 0.0, 1.0); if (e > A) continue;
      hi = max(hi, (1.0 - x * 0.35) * (1.0 - smoothstep(0.84, 1.0, x)));
      float up = f < 0.26 ? sin(f / 0.26 * 1.5708) : 1.0 - pow(min((f - 0.26) / 0.7, 1.0), 1.7), out0 = 0.26 + 0.7 * pow(max(1.0 - x, 0.0), 1.0 / 1.7); /* up fast, back slowly; out0 = when it leaves this height */
      if (k == 0 && up * A > e) { float d = (up * A - e) / bW.y; bFilm = 1.0; float lip = 1.0 - smoothstep(0.0, f < 0.26 ? 0.13 : 0.05, d); /* the lip is thick going up, a thin line drawing back */
        vec2 lq = q + (vec2(bN(q * 1.9), bN(q * 1.9 + 31.0)) - 0.5) * 0.9 + (vec2(bN(q * 6.0), bN(q * 6.0 + 11.0)) - 0.5) * 0.22; lq.y += f * 1.1; /* torn, uneven lace: a coarse web and a fine one inside it */
        float web = 1.0 - smoothstep(0.0, 0.1, bCell(lq * vec2(1.7, 2.6))); web = max(web, 0.55 * (1.0 - smoothstep(0.0, 0.16, bCell(lq * vec2(5.0, 7.0) + 3.0))));
        float lace = web * (1.0 - smoothstep(0.05, 0.6, d)) ${o.join ? '* smoothstep(0.0, bW.y * 0.3, e) /* gone before the open sea begins */' : ''} * smoothstep(0.38, 0.72, bN(q * 0.5 + f) * 0.7 + bN(q * 2.1) * 0.3) * (f < 0.26 ? 0.8 : 0.65 * (1.0 - f)) * (1.0 - far);
        bFoam = clamp(lip * (0.35 + 0.7 * bN(q * 4.0 + f * 3.0)) + lace, 0.0, 1.0); since = 0.0; }
      else if (f > out0) since = min(since, (f - out0) * P); }
    bDamp = max(hi, bFilm); bDamp *= bFilm > 0.5 ? 1.0 : 1.0 - 0.45 * smoothstep(3.0, 26.0, since);
    bDamp = max(bDamp, smoothstep(bW.y * 1.35, bW.y * 0.75, e * (1.0 + wob * 2.0)) * 0.5); /* the tide mark above the last waves */
    bSheen = bFilm > 0.5 ? 1.0 : exp(-since / 4.5) * smoothstep(0.1, 0.5, hi); /* the shine sinks into the sand */
    bSheen *= bFilm > 0.5 ? 1.0 : 0.65 + 0.35 * bN(q * 1.3);
    vec3 dry = diffuseColor.rgb; diffuseColor.rgb = mix(dry, dry * dry * 0.8 + dry * vec3(0.13, 0.14, 0.16), bDamp * 0.92); /* wet sand: darker, deeper */
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.84, 0.88) + vec3(0.012, 0.022, 0.026), bFilm * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, bSea, bFilm * 0.92 * (1.0 - smoothstep(0.0, bW.y * 0.42, e))); /* deeper towards the sea, into its own colour */
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.81, 0.8), bFoam * 0.9); } }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(mix(roughnessFactor, 0.62, bDamp), 0.13, bSheen * (1.0 - bFoam));`)
      .replace('#include <normal_fragment_maps>', `vec3 bFlat = normal;
#include <normal_fragment_maps>
normal = normalize(mix(normal, bFlat, max(bSheen * 0.86, bDamp * 0.45)));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef USE_FOG
{ vec3 vd = normalize(vViewPosition); float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(vd, normal), 0.0, 1.0), 4.0); totalEmissiveRadiance += fogColor * fr * bSheen * (1.0 - bFoam) * (bFilm > 0.5 ? 0.1 : 0.3); } /* the environment map gives most of the sky in it; this lifts the grazing view a little */
#endif`);
  }, o.join ? 'beachJ' : 'beach');
  G.updaters.push(() => { T.value = G.time; });
}
/* the open sea's sheet takes on the look of the water over the sand (beachWet's film) along its shore edge, z0, and its own by z1: no line where they meet */
function seaJoin(m, sea, z0, z1) {
  return shaderPatch(m, (s) => { s.uniforms.sjC = { value: new THREE.Color(sea) }; s.uniforms.sjZ = { value: new THREE.Vector2(z0, z1) };
    s.vertexShader = 'varying float vSjZ;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvSjZ = ( modelMatrix * vec4( transformed, 1.0 ) ).z;');
    s.fragmentShader = 'uniform vec3 sjC; uniform vec2 sjZ; varying float vSjZ;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sjK = 1.0 - smoothstep(sjZ.x, sjZ.y, vSjZ); diffuseColor.rgb = mix(diffuseColor.rgb, sjC, sjK);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.13, sjK);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - sjK;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef USE_FOG
{ float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 4.0); totalEmissiveRadiance += fogColor * fr * sjK * 0.1; }
#endif`); }, 'seaJoin');
}
/* the landing beaches (G.noWade): the edge of the sea is as far as he goes. One way only: from the shallows he can always come ashore, and
   along the water's edge he slides instead of sticking */
function shoreStop(x0, z0) {
  const lim = G.waterY, g0 = G.groundAt(x0, z0), deeper = (x, z) => { const g = G.groundAt(x, z); return g < lim && g < g0 - 1e-5; };
  if (P.pos.y > lim + 1.5 || !deeper(P.pos.x, P.pos.z)) return; /* (on a deck or a ramp over the water: not wading) */
  if (!deeper(P.pos.x, z0)) { P.pos.z = z0; P.vel.z = 0; } else if (!deeper(x0, P.pos.z)) { P.pos.x = x0; P.vel.x = 0; } else { P.pos.x = x0; P.pos.z = z0; P.vel.x = P.vel.z = 0; }
}
/* the same for everyone else on a river bank: ground under the water is no place to stand */
function riverStop(a, x0, z0) { const lim = G.waterY - 0.05, g0 = G.groundAt(x0, z0), g = G.groundAt(a.pos.x, a.pos.z); if (g < lim && g < g0 - 1e-5) { a.pos.x = x0; a.pos.z = z0; a.mvx = a.mvz = 0; } }
