/* 「늑대의 이름」: winter ghillie suits. Torn white cloth, straw and jute tied all over a man, the same stuff as the snowed-in brush
   he lies among: that is why a searchlight and a patrol can pass over him, as long as he does not move.
     ghWear(m)   on a soldier's joints      ghBrush()  the brush on the open field
     ghSelf()    our own: the sleeves of every first-person hand, and the hood's fringe hanging in at the top when we lie flat */
const GH_COL = [0xf0f4f8, 0xf0f4f8, 0xe3e8ee, 0xd2d8de, 0xb4babf, 0xa89a74, 0x8a7a55, 0x6e6046].map((c) => new THREE.Color(c));
const ghMat = () => MATS.ghillie || (MATS.ghillie = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0 }));
/* strips: each hangs from p along d, stands off along n, three cross-rows wide at the root and torn to a point */
function ghStrips(L) {
  const P0 = [], N0 = [], C0 = [], I = [], d = v3(), s = v3(), n = v3(), c = new THREE.Color();
  for (const q of L) { d.set(...q.d).normalize(); n.set(...q.n).normalize(); s.crossVectors(d, n); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize().applyAxisAngle(d, q.r || 0); const k0 = P0.length / 3;
    for (let i = 0; i < 3; i++) { const t = i / 2, w = q.w * (i === 2 ? 0.25 : i ? 0.85 : 1) / 2, o = q.o * Math.sin(t * 2.2); for (const e of [-1, 1]) { P0.push(q.p[0] + d.x * q.l * t + n.x * o + s.x * w * e, q.p[1] + d.y * q.l * t + n.y * o + s.y * w * e, q.p[2] + d.z * q.l * t + n.z * o + s.z * w * e); N0.push(n.x, n.y, n.z); c.copy(q.c).multiplyScalar(0.72 + 0.28 * t); C0.push(c.r, c.g, c.b); } }
    for (let i = 0; i < 2; i++) { const a = k0 + i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N0, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C0, 3)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
/* round a limb or the trunk: n strips on a tube from y0 down to y1, rx wide, rf deep in front and rb behind (a man looks along -z) */
function ghTube(R, n, y0, y1, rx, rf, rb, o = {}) {
  const L = []; for (let i = 0; i < n; i++) { const a = R() * TAU, sa = Math.sin(a), ca = Math.cos(a); if (o.thin && ca < -0.35 && R() < o.thin) continue; const y = lerp(y0, y1, R()), k = o.top ? 1 - o.top * clamp((y - y0 * 0.8) / (y0 * 0.2 || 1), 0, 1) : 1;
    L.push({ p: [sa * rx * k, y, ca * (ca > 0 ? rb : rf) * k], n: [sa, 0.12, ca], d: [sa * 0.22 + (R() - 0.5) * 0.7, -1, ca * 0.22 + (R() - 0.5) * 0.7], l: (o.l || 0.16) * (0.65 + R() * 0.8), w: 0.018 + R() * 0.022, o: 0.012 + R() * 0.03, r: (R() - 0.5) * 1.4, c: GH_COL[R() * GH_COL.length | 0] }); } return L;
}
function ghGeos() {
  const J = (k, seed, f) => vg('gh' + k, () => ghStrips(f(mulberry32(seed)))), arm = (R) => ghTube(R, 90, 0.05, -0.27, 0.075, 0.075, 0.08, { l: 0.13 }), el = (R) => ghTube(R, 60, 0.02, -0.2, 0.062, 0.062, 0.066, { l: 0.12 }), leg = (R) => ghTube(R, 190, 0.02, -0.44, 0.115, 0.11, 0.125, { l: 0.15 }), kn = (R) => ghTube(R, 130, 0.02, -0.32, 0.09, 0.1, 0.095, { l: 0.13 });
  return { torso: J('torso', 5, (R) => { const L = ghTube(R, 620, 0.56, -0.02, 0.25, 0.2, 0.31, { l: 0.2, top: 0.25, thin: 0.6 }); for (let i = 0; i < 150; i++) { const a = R() * TAU, r = 0.1 + R() * 0.16; L.push({ p: [Math.sin(a) * r * 1.05, 0.6 - r * 0.32, Math.cos(a) * r], n: [Math.sin(a) * 0.7, 1, Math.cos(a) * 0.7], d: [Math.sin(a), -0.45, Math.cos(a)], l: 0.16 + R() * 0.14, w: 0.02 + R() * 0.024, o: 0.03, r: (R() - 0.5) * 1.2, c: GH_COL[R() * GH_COL.length | 0] }); } return L; }),
    head: J('head', 6, (R) => { const L = []; for (let i = 0; i < 420; i++) { const a = R() * TAU, u = R() * 1.15 - 0.15, r = Math.sqrt(Math.max(0, 1 - u * u)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -0.3 && u < 0.62) continue; L.push({ p: [x * 0.155, 0.13 + u * 0.165, z * 0.175], n: [x, u, z], d: [x * 0.5 + (R() - 0.5) * 0.6, -0.9, z * 0.5 + (R() - 0.5) * 0.6 + 0.12], l: (z > 0.2 ? 0.17 : 0.09) * (0.7 + R() * 0.7), w: 0.015 + R() * 0.02, o: 0.02 + R() * 0.02, r: (R() - 0.5) * 1.4, c: GH_COL[R() * GH_COL.length | 0] }); } return L; }),
    hips: J('hips', 7, (R) => ghTube(R, 130, 0.12, -0.12, 0.2, 0.17, 0.2, { l: 0.18 })), armL: J('armL', 8, arm), armR: J('armR', 9, arm), elL: J('elL', 10, el), elR: J('elR', 11, el), legL: J('legL', 12, leg), legR: J('legR', 13, leg), kneeL: J('kneeL', 14, kn), kneeR: J('kneeR', 15, kn) };
}
function ghWear(m) { const g = ghGeos(); for (const k in g) { const me = new THREE.Mesh(g[k], ghMat()); me.castShadow = k === 'torso' || k === 'head'; me.receiveShadow = true; m[k].add(me); } }
/* dead grass and low scrub standing through the snow, in clumps; the way we crawl is left open, with cover to lie against on both sides */
const GH_WAY = [[-12.6, 107], [-12.8, 97], [-13.6, 90], [-13.0, 83], [-12.8, 75], [-12.6, 66], [-14, 60]], GH_WAY2 = [[-15.4, 107], [-15.8, 96], [-16.6, 88], [-15.6, 83], [-15.4, 76], [-14.6, 66], [-14, 60]];
const ghOff = (W, x, z) => { let i = 0; while (i < W.length - 2 && z < W[i + 1][1]) i++; const [a, b] = [W[i], W[i + 1]], k = clamp((z - a[1]) / (b[1] - a[1]), 0, 1); return Math.abs(x - lerp(a[0], b[0], k)); };
function ghBrush() {
  const R = mulberry32(412), L = [], put = (x, z, s) => { if (z > 57.5 && z < 109 && (ghOff(GH_WAY, x, z) < 0.62 || ghOff(GH_WAY2, x, z) < 0.62)) return; const y = G.groundAt(x, z) - 0.04; for (let i = 0; i < 34; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 0.34 * s, ox = Math.sin(a), oz = Math.cos(a); L.push({ p: [x + ox * r, y, z + oz * r], n: [ox, 0.4, oz], d: [ox * (0.25 + R() * 0.5) + 0.18, 1, oz * (0.25 + R() * 0.5)], l: (0.26 + R() * 0.34) * s, w: 0.016 + R() * 0.026, o: 0.03 * s, r: R() * 3, c: GH_COL[R() * GH_COL.length | 0] }); } };
  for (let i = 0; i < 95; i++) { const z = 60 + R() * 46, c = -14 + (R() - 0.5) * 11; put(c, z, 0.7 + R() * 0.55); } for (const [x, z] of [[-11.9, 82.6], [-14.3, 82.4], [-14.35, 84.4], [-11.9, 85.0], [-14.4, 86.6], [-12.2, 87.2], [-16.6, 82.2], [-17.0, 84.2]]) put(x, z, 1.05); for (let i = 0; i < 110; i++) put(-60 + R() * 110, 61 + R() * 46, 0.7 + R() * 0.7); for (let i = 0; i < 26; i++) put(-24 + R() * 26, 112 + R() * 40, 0.7 + R() * 0.6);
  const me = new THREE.Mesh(ghStrips(L), ghMat()); me.receiveShadow = true; G.world.add(me);
}
/* ourselves */
let GHHOOD = null; const GHWORN = new Set();
/* off with it: called by startMission and the menu themselves (the updaters are thrown away before they could notice) */
function ghBare() { for (const h of GHWORN) h.gh.visible = false; GHWORN.clear(); if (GHHOOD) GHHOOD.visible = false; }
function ghSelf() {
  const tok = G.token; if (!GHHOOD) { const R = mulberry32(33), L = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 0.62, e = Math.abs(x) / 0.31; L.push({ p: [x, 0.158 - e * e * 0.012, -0.27 - R() * 0.03], n: [0, 0.2, 1], d: [(R() - 0.5) * 0.5, -1, 0], l: (0.012 + R() * R() * 0.036) * (1 + e * e * 1.6), w: 0.0014 + R() * 0.0028, o: 0.003, r: (R() - 0.5) * 1.2, c: GH_COL[R() * GH_COL.length | 0] }); } GHHOOD = new THREE.Mesh(ghStrips(L), ghMat()); GHHOOD.geometry.userData.keep = true; GHHOOD.frustumCulled = false; vmScene.add(GHHOOD); }
  const dress = (h) => { if (!h.gh) { h.gh = new THREE.Mesh(vg('ghsleeve', () => { const R = mulberry32(21), L = []; for (let i = 0; i < 620; i++) { const a = R() * TAU, z = 0.035 + R() * 0.42, r = 0.034 + z * 0.045; L.push({ p: [Math.cos(a) * r, Math.sin(a) * r, z], n: [Math.cos(a), Math.sin(a), 0], d: [Math.cos(a) * 0.35 + (R() - 0.5) * 0.8, Math.sin(a) * 0.35 - 0.35, (R() - 0.4) * 1.6], l: 0.02 + R() * 0.03, w: 0.0022 + R() * 0.0042, o: 0.004 + R() * 0.008, r: (R() - 0.5) * 1.4, c: GH_COL[R() * GH_COL.length | 0] }); } return ghStrips(L); }), ghMat()); h.gh.frustumCulled = false; h.sleeve.add(h.gh); } h.gh.visible = true; GHWORN.add(h); };
  const step = () => { if (G.token !== tok) return true; const V = VMHANDS.usmc; if (V && !(V.l.gh && V.l.gh.visible)) { dress(V.l); dress(V.r); } for (const a of HANDS.sets.usmc || []) if (!(a.h.gh && a.h.gh.visible)) dress(a.h);
    const k = smooth(clamp((P.prone || 0) * 1.6 - 0.6, 0, 1)) * (1 - (P.ads || 0)); GHHOOD.visible = k > 0.01; GHHOOD.position.y = (1 - k) * 0.08 + Math.sin(G.time * 1.6) * 0.0012; GHHOOD.rotation.z = Math.sin(G.time * 0.9) * 0.006; GHHOOD.position.x = Math.sin(G.time * 2.3) * 0.0015; }; step(); G.updaters.push(step);
}
