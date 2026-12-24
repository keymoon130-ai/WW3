/* ---------------- smoke trails as one unbroken ribbon ----------------
   A shell, a missile or a jet used to leave separate round puffs; fast ones laid them further apart than they were wide and the trail
   read as beads on a string. Here the path itself is drawn: a chain of pieces, each turned to face the eye, sharing its ends with the
   next, so nothing shows between them. It starts thin at the motor, swells and frays with age, drifts with the wind and thins out from
   the far end. All of them together are one instanced mesh: one draw call, whatever is in the air.
   ribbon(key, p, o) adds the point p to the trail that belongs to the object `key` (the flying thing, or its position vector);
   ribbonAB(a, b, o) does it for a caller that only knows the last step: it finds the trail that ended at a.
   o: { s0, s1: width in metres new / old, life: seconds, a: opacity, c: [r, g, b], seg: metres per piece } */
const RIB = { N: 7000, W: 24, tok: -1, mesh: null, i: 0, until: 0, keys: new WeakMap(), open: [], d: new THREE.Vector3(), e: new THREE.Vector3() };
function ribInit() {
  if (RIB.tok === G.token && RIB.mesh && RIB.mesh.parent) return RIB;
  RIB.tok = G.token; RIB.i = 0; RIB.keys = new WeakMap(); RIB.open = []; RIB.until = G.time + 8; const { N, W } = RIB, g = new THREE.InstancedBufferGeometry(), A = RIB.data = new Float32Array(N * W);
  for (let i = 0; i < N; i++) { A[i * W + 3] = A[i * W + 7] = -1e6; A[i * W + 22] = 1; }
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
  const b = RIB.buf = new THREE.InstancedInterleavedBuffer(A, W, 1); b.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iU', 'iV', 'iC', 'iS'].forEach((k, j) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, j * 4)));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uWind: { value: new THREE.Vector3(0.9, 0, 0.35) }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0 } },
    vertexShader: `attribute vec4 iA, iB, iU, iV, iC, iS; uniform float uTime, uFogD; uniform vec3 uWind; varying vec4 vC; varying vec4 vP; varying float vFog;
      void main() { vec4 E = mix(iA, iB, position.x), D = mix(iU, iV, position.x); float age = max(uTime - E.w, 0.0), k = min(age / iS.z, 1.0), u = D.w;
        if (uTime - iB.w > iS.z) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float w = mix(iS.x, iS.y, sqrt(k)), q = u / max(iS.y, 0.5) + iS.w;
        vec3 p = E.xyz + uWind * age + vec3(sin(q * 0.31) + 0.35 * sin(q * 0.83 + 1.0), 0.7 * sin(q * 0.37 + 2.0) + 0.3 * sin(q * 1.07), sin(q * 0.43 + 4.0)) * iS.y * 0.26 * k;
        vec3 see = cameraPosition - p, side = cross(D.xyz, see); float L = length(side); side = L > 1e-4 ? side / L : vec3(0.0, 1.0, 0.0);
        w = max(w * (0.88 + 0.12 * sin(q * 2.3)), length(see) * 0.003); p += side * position.y * w * 0.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z * uFogD; vFog = 1.0 - exp(-d * d);
        vP = vec4(u / max(iS.y * 0.62, 0.2), position.y, k, iS.w); vC = vec4(iC.rgb * (1.0 + 0.16 * side.y * position.y), iC.a * pow(1.0 - k, 1.25)); }`,
    fragmentShader: `uniform vec3 uFogC; varying vec4 vC; varying vec4 vP; varying float vFog;
      float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() { vec2 q = vec2(vP.x, vP.y * 1.25 + vP.w * 7.0); float n = n2(q * 1.4) * 0.62 + n2(q * 3.7 + 9.0) * 0.38, r = abs(vP.y), k = vP.z;
        float edge = 1.0 - (0.18 + 0.5 * smoothstep(0.0, 0.35, k)) * n; float a = vC.a * smoothstep(edge, edge - 0.62, r) * mix(1.0, 0.35 + 1.15 * n, smoothstep(0.05, 0.8, k));
        if (a < 0.004) discard; gl_FragColor = vec4(mix(vC.rgb * (0.9 + 0.2 * n), uFogC, vFog), min(a, 1.0) * (1.0 - 0.55 * vFog)); }` });
  const o = RIB.mesh = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; o.castShadow = o.receiveShadow = false; G.world.add(o); (G.noAO ||= []).push(o); return RIB;
}
function ribAdd(T, p, o) {
  const now = G.time, d = RIB.d.subVectors(p, T.p), L = d.length(); if (L < 0.04) { T.t = now; return; } d.divideScalar(L);
  if (now - T.t > 0.45 || L > 90) { T.p.copy(p); T.b = now; T.i = -1; T.n = 0; T.t = now; T.end.copy(p); return; } /* it was somewhere else in between: a new trail */
  if (T.i < 0) { T.i = RIB.i; RIB.i = (RIB.i + 1) % RIB.N; } const D = T.n ? T.d : d, u = T.u + L, c = o.c || TRAIL_C, life = T.life || (T.life = o.life ?? 6); /* one age for the whole trail, whatever each call says */
  RIB.data.set([T.p.x, T.p.y, T.p.z, T.b, p.x, p.y, p.z, now, D.x, D.y, D.z, T.u, d.x, d.y, d.z, u, c[0], c[1], c[2], o.a ?? 0.6, o.s0 ?? 0.8, o.s1 ?? 4, life, T.s], T.i * RIB.W);
  if (RIB.buf.updateRanges.length > 400) { RIB.buf.clearUpdateRanges(); RIB.all = true; } else if (!RIB.all) RIB.buf.addUpdateRange(T.i * RIB.W, RIB.W); RIB.buf.needsUpdate = true;
  RIB.until = Math.max(RIB.until, now + life); const seg = o.seg ?? Math.max(1.6, (o.s1 ?? 4) * 0.5);
  if (L >= seg || (T.n && L > 0.5 && T.d.dot(d) < 0.997)) { T.d.copy(d); T.p.copy(p); T.b = now; T.u = u; T.i = -1; T.n++; } T.end.copy(p); T.t = now;
}
const ribNew = (p) => ({ p: p.clone(), end: p.clone(), d: v3(), b: G.time, t: G.time, u: 0, i: -1, n: 0, s: Math.random() * 40 });
function ribbon(key, p, o = {}) { ribInit(); const T = RIB.keys.get(key); if (!T) { RIB.keys.set(key, ribNew(p)); return; } ribAdd(T, p, o); }
function ribbonAB(a, b, o = {}) {
  ribInit(); const L = RIB.open; let T = null; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (G.time - q.t > 0.45) { L.splice(i, 1); continue; } if (!T && q.o === (o.id || 0) && q.end.distanceToSquared(a) < 0.02) T = q; }
  if (!T) { T = ribNew(a); T.o = o.id || 0; L.push(T); } ribAdd(T, b, o);
}
function ribTick() {
  if (RIB.tok !== G.token || !RIB.mesh) return; const o = RIB.mesh; o.visible = RIB.until > G.time; if (!o.visible) return; const u = o.material.uniforms; u.uTime.value = G.time; RIB.all = false;
  u.uWind.value.set((G.env.wind || 0.5) * 0.9, 0.12, 0.3); if (scene.fog) { u.uFogC.value.copy(scene.fog.color); u.uFogD.value = (scene.fog.density || 0) * 0.8; }
}
/* looking along the path (one coming at us, or our own rocket going away) the ribbon is seen from its end: puffs fill it out there */
function ribEndOn(a, b) { const d = RIB.e.subVectors(b, a), l = d.length(); if (l < 1e-4) return false; const c = camera.position, x = b.x - c.x, y = b.y - c.y, z = b.z - c.z; return Math.abs((d.x * x + d.y * y + d.z * z) / (l * (Math.hypot(x, y, z) || 1))) > 0.95; }

/* ---------------- a batch of billboards: every smoke puff (or flame) of a kind in ONE draw, instead of a sprite and a material each
   (a distant column is some two dozen; eighteen columns were 400 draw calls, half the frame's time). add() hands out a slot
   { p, sx, sy, rot, r, g, b, a } its owner writes to; a slot with a = 0 is not drawn. Sorted far to near every frame. ---------------- */
function bbBatch(map, add = false, cap = 1400) {
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const P = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3), S = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3), C = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); for (const a of [P, S, C]) a.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iP', P); geo.setAttribute('iS', S); geo.setAttribute('iC', C); geo.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 iP; attribute vec3 iS; attribute vec4 iC; varying vec2 vU; varying vec4 vC; void main() { vU = position.xy + 0.5; vC = iC; vec4 q = modelViewMatrix * vec4( iP, 1.0 ); vec2 a = position.xy * iS.xy; float c = cos( iS.z ), s = sin( iS.z ); q.xy += vec2( c * a.x - s * a.y, s * a.x + c * a.y ); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying vec4 vC; void main() { gl_FragColor = texture2D( map, vU ) * vC;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = 2; o.castShadow = o.receiveShadow = false; o.userData.keepFar = true; G.world.add(o); (G.noAO ||= []).push(o); const L = [], V = [];
  return { mesh: o, add() { const s = { p: v3(), sx: 1, sy: 1, rot: 0, r: 1, g: 1, b: 1, a: 0, d: 0 }; L.push(s); return s; },
    flush() { const c = camera.position, w = camera.getWorldDirection(_bbD); V.length = 0; for (const s of L) { if (s.a <= 0.004) continue; s.d = (s.p.x - c.x) * w.x + (s.p.y - c.y) * w.y + (s.p.z - c.z) * w.z; /* (those behind us too: the view may turn before the next flush) */ V.push(s); }
      V.sort((a, b) => b.d - a.d); const n = Math.min(cap, V.length); for (let i = 0; i < n; i++) { const s = V[i]; P.array[i * 3] = s.p.x; P.array[i * 3 + 1] = s.p.y; P.array[i * 3 + 2] = s.p.z; S.array[i * 3] = s.sx; S.array[i * 3 + 1] = s.sy; S.array[i * 3 + 2] = s.rot; C.array[i * 4] = s.r; C.array[i * 4 + 1] = s.g; C.array[i * 4 + 2] = s.b; C.array[i * 4 + 3] = s.a; }
      geo.instanceCount = n; o.visible = n > 0; for (const a of [P, S, C]) { a.updateRange.count = n * a.itemSize; a.needsUpdate = true; } } };
}
const _bbD = new THREE.Vector3();
