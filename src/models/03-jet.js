/* ---------------- fighters: KF-21, F-35B, Su-57, J-35 ----------------
   (2026-12-28 user, from photographs and three-views: they pass close now.) Metres, real size, nose to -z, right wing +x, gear up.
   Each is a table of numbers (JET_T) put through the same tools: a body lofted through half sections with a hard chine, thin wings with
   sharp edges, hollow intakes, petalled nozzles, a clear canopy with the pilot under it. One picture per type holds its paint: seen from
   above, from below, and from either side. makeJetMesh(col): no colour or ours → KF-21 (F-35B where the US Marines fight); the colours
   the scripts give the enemy → Su-57 and J-35 by turns. */
const JET_ZL = 21, JET_XL = 14.8, JET_Y0 = -1.7, JET_YL = 5.4, JET_FAR = 170, JETS = {};

/* a surface through rings of points (all the same count). crease: indices along the ring with a hard edge; closed: the ring joins up */
function jetSkin(rings, { closed = false, crease = [], capA = false, capB = false, flip = false } = {}) {
  const N = rings.length, M = rings[0].length, S = closed ? M : M - 1, pos = [], nor = [], hard = new Set(crease), fn = [];
  for (let i = 0; i < N - 1; i++) { fn.push([]); for (let k = 0; k < S; k++) { const a = rings[i][k], b = rings[i][(k + 1) % M], c = rings[i + 1][(k + 1) % M], d = rings[i + 1][k]; fn[i].push(c.clone().sub(a).cross(d.clone().sub(b))); } }
  let out = 0; for (let i = 0; i < N - 1; i++) { const c = v3(); for (const p of rings[i]) c.addScaledVector(p, 1 / M); if (!closed) c.x = 0; for (let k = 0; k < S; k++) out += fn[i][k].dot(rings[i][k].clone().sub(c)); }
  const sg = (out < 0 ? -1 : 1) * (flip ? -1 : 1);
  const vn = (i, k, side) => { const n = v3(), ks = [side], o = side === k ? k - 1 : k; if (!hard.has(k % M) && (closed || (o >= 0 && o < S))) ks.push((o + S) % S); for (const q of ks) for (const r of [i - 1, i]) if (r >= 0 && r < N - 1) n.add(fn[r][(q + S) % S]); return n.multiplyScalar(sg).normalize(); };
  const put = (p, n) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); };
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < S; k++) { const k1 = k + 1, V = [[rings[i][k], vn(i, k, k)], [rings[i][k1 % M], vn(i, k1, k)], [rings[i + 1][k1 % M], vn(i + 1, k1, k)], [rings[i + 1][k], vn(i + 1, k, k)]]; for (const q of sg > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) put(...V[q]); }
  for (const [on, i, j] of [[capA, 0, 1], [capB, N - 1, N - 2]]) { if (!on) continue; const c = v3(), c2 = v3(); for (const p of rings[i]) c.addScaledVector(p, 1 / M); for (const p of rings[j]) c2.addScaledVector(p, 1 / M); const w = c.clone().sub(c2); for (let k = 0; k < S; k++) { const a = rings[i][k], b = rings[i][(k + 1) % M], n = a.clone().sub(c).cross(b.clone().sub(c)); if (n.lengthSq() < 1e-12) continue; const ok = n.dot(w) > 0; n.multiplyScalar(ok ? 1 : -1).normalize(); for (const p of ok ? [c, a, b] : [c, b, a]) put(p, n); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
}
/* rows of numbers, the first their place, filled in smoothly between (never past either neighbour) */
function jetRows(K, sub) {
  const n = K[0].length, m = K.map((r, i) => r.map((_, q) => { if (!q) return 0; const a = K[Math.max(0, i - 1)], b = K[Math.min(K.length - 1, i + 1)], s0 = i ? (r[q] - a[q]) / (r[0] - a[0]) : 0, s1 = i < K.length - 1 ? (b[q] - r[q]) / (b[0] - r[0]) : 0; if (!i) return s1; if (i === K.length - 1) return s0; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); })), out = [];
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < sub; j++) { const t = j / sub, h = K[i + 1][0] - K[i][0], t2 = t * t, t3 = t2 * t, r = [K[i][0] + h * t]; for (let q = 1; q < n; q++) r.push((2 * t3 - 3 * t2 + 1) * K[i][q] + (t3 - 2 * t2 + t) * h * m[i][q] + (3 * t2 - 2 * t3) * K[i + 1][q] + (t3 - t2) * h * m[i + 1][q]); out.push(r); }
  out.push(K[K.length - 1].slice()); return out;
}
/* the body: [z, belly y, belly half width, chine half width, chine y, shoulder half width, shoulder y, top y] */
function jetBody(K, sub) {
  const half = ([z, yb, xb, xm, ym, xs, ys, yt]) => { const L = [[0, yb], [xb * 0.55, yb], [xb, lerp(yb, ym, 0.05)], [lerp(xb, xm, 0.62), lerp(yb, ym, 0.45)], [xm, ym], [lerp(xm, xs, 0.45), lerp(ym, ys, 0.52)], [xs, ys], [xs * 0.72, lerp(ys, yt, 0.55)], [xs * 0.38, lerp(ys, yt, 0.9)], [0, yt]]; return L.map(([x, y]) => v3(x, y, z)); };
  const R = jetRows(K, sub).map((r) => { const h = half(r); return h.concat(h.slice(1, -1).reverse().map((p) => v3(-p.x, p.y, p.z))); });
  return jetSkin(R, { closed: true, crease: [4, 14], capA: true, capB: true });
}
/* a wing, tail or fin: stations [out along the span, leading z, trailing z, thickness], from `at`, the span leaning up by `up` degrees */
function jetFoil(st, at, up, s, lo) {
  const a = up * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), F = lo ? [[0, 0], [0.4, 1], [1, 0.05]] : [[0, 0], [0.04, 0.3], [0.14, 0.68], [0.38, 1], [0.7, 0.62], [1, 0.05]];
  const ring = ([d, z0, z1, t]) => { const p = (f, h) => v3(s * (at[0] + dx * d - dy * h * t / 2), at[1] + dy * d + dx * h * t / 2, lerp(z0, z1, f)); return F.map(([f, h]) => p(f, h)).concat(F.slice(1).reverse().map(([f, h]) => p(f, -h))); };
  return jetSkin(st.map(ring), { closed: true, crease: [0, F.length - 1, F.length], capA: true, capB: true });
}
/* an open cowl: mouth and tail are closed outlines [[x, y, z] ...] on the right side; duct: how deep one looks in */
function jetCowl(K, outs, s, M, duct, lo) {
  const V = (L) => L.map(([x, y, z]) => v3(s * x, y, z)), R = outs.map(V), n = R[0].length, cr = [...Array(n).keys()]; K.add(jetSkin(R, { closed: true, crease: cr }), M.paint);
  const c = v3(); for (const p of R[0]) c.addScaledVector(p, 1 / n); const inn = R[0].map((p) => { const q = p.clone(), d = c.clone().sub(p).setZ(0); return q.addScaledVector(d.normalize(), 0.035); }); K.add(jetSkin([R[0], inn], { closed: true, crease: cr, flip: true }), M.edge);
  const deep = inn.map((p) => v3(lerp(p.x, c.x, 0.3), lerp(p.y, c.y, 0.3), p.z + duct)); K.add(jetSkin([inn, inn.map((p, i) => p.clone().lerp(deep[i], 0.45)), deep], { closed: true, crease: cr, flip: true, capB: !lo }), M.duct); if (lo) K.add(jetSkin([inn, inn.map((p) => p.clone().lerp(c, 0.98))], { closed: true, flip: true }), M.dk);
}
/* a nozzle: petals round a burning throat. saw: their ends cut to points */
function jetNozzle(K, x, y, z, r0, r1, L, n, saw, M, lo, zg = z - 0.44) { /* zg: where the fire is */
  const C = (r, zz, a) => v3(x + Math.cos(a) * r, y + Math.sin(a) * r, zz), m = lo ? 12 : n * 2, ring = (r, zz, cut = 0) => [...Array(m).keys()].map((i) => C(r, zz - (cut && i % 2 ? cut : 0), i / m * TAU)), cut = lo ? 0 : saw, all = [...Array(m).keys()];
  K.add(jetSkin([ring(r0, z), ring(lerp(r0, r1, 0.3), z + L * 0.45), ring(r1, z + L, cut)], { closed: true, crease: lo ? [] : all.filter((i) => i % 2) }), M.noz);
  K.add(jetSkin([ring(r1, z + L, cut), ring(r1 - 0.03, z + L, cut), ring(r1 * 0.94, z + L * 0.4), ring(r1 * 0.88, zg)], { closed: true, flip: true }), M.soot);
  K.add(new THREE.CircleGeometry(r1 * 0.88, 20), M.glow, x, y, zg + 0.01); if (lo) return; K.add(new THREE.TorusGeometry(r1 * 0.52, 0.03, 6, 22), M.dk, x, y, zg + 0.07); for (let i = 0; i < 8; i++) K.box(r1 * 0.72, 0.03, 0.05, M.dk, x + Math.cos(i * TAU / 8) * r1 * 0.46, y + Math.sin(i * TAU / 8) * r1 * 0.46, zg + 0.08, 0, 0, i * TAU / 8);
  for (let i = 0; i < n; i++) { const a = (i * 2 + 1) / m * TAU, p = C(r0 + 0.008, z + 0.02, a), q = C(lerp(r0, r1, 0.3) + 0.012, z + L * 0.45, a), e = C(r1 + 0.008, z + L - cut - 0.03, a); airRod(K.add, 0.014, M.dk, p, q, 5); airRod(K.add, 0.012, M.dk, q, e, 5); }
}
/* the canopy: [z, half width, sill y, top y]; bows: the frames across it (z); the man and his seat under it */
function jetCanopy(K, body, C, M, lo) {
  const m = lo ? 6 : 14, at = (r, g = 0) => [...Array(m + 1).keys()].map((i) => { const a = i / m * Math.PI, c = Math.cos(a), s = Math.sin(a); return v3((r[1] + g) * Math.sign(c) * Math.pow(Math.abs(c), 0.86), r[2] + (r[3] - r[2] + g) * Math.pow(s, 0.92), r[0]); }), R = jetRows(C.k, lo ? 1 : 5), row = (z) => { let i = 1; while (i < R.length - 1 && R[i][0] < z) i++; const a = R[i - 1], b = R[i], t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return a.map((v, q) => lerp(v, b[q], t)); };
  K.add(jetSkin(R.map((r) => at(r))), lo ? M.dk : M.glass); const z0 = C.k[0][0], z1 = C.k[C.k.length - 1][0]; if (lo) return;
  for (const [z, w] of C.bows) K.add(jetSkin([at(row(z - w / 2), -0.02), at(row(z - w / 2), 0.012), at(row(z + w / 2), 0.012), at(row(z + w / 2), -0.02)], { crease: [] }), M.frame);
  for (const s of [-1, 1]) K.add(jetSkin(R.map((r) => { const w = r[1], y = r[2]; return [v3(s * (w - 0.03), y + 0.085, r[0]), v3(s * (w + 0.018), y + 0.06, r[0]), v3(s * (w + 0.03), y - 0.12, r[0])]; }), { crease: [1] }), M.frame);
  const zp = C.pilot, yp = row(zp)[2]; K.box(C.w * 1.5, 0.06, z1 - z0 - 0.7, M.in, 0, yp - 0.02, (z0 + z1) / 2 + 0.1); K.box(0.46, 0.62, 0.12, M.seat, 0, yp + 0.22, zp + 0.24, -0.25); K.box(0.32, 0.22, 0.16, M.dk, 0, yp + 0.52, zp + 0.3, -0.25);
  K.box(C.w * 1.25, 0.2, 0.4, M.in, 0, yp + 0.06, zp - 0.78, 0.35); K.box(0.2, 0.2, 0.03, M.lens, 0, yp + 0.24, zp - 0.72, -0.5); K.ball(0.2, M.suit, 0, yp + 0.08, zp + 0.02, 1.15, 1.1, 0.8); K.ball(0.155, M.helm, 0, yp + 0.4, zp + 0.02, 0.95, 1, 1.12); K.ball(0.11, M.dk, 0, yp + 0.38, zp - 0.09, 1.1, 0.8, 0.8); K.box(0.1, 0.14, 0.1, M.dk, 0, yp + 0.27, zp - 0.12);
  void body;
}
/* an air-to-air missile: nose, tube, fins */
function jetMsl(K, x, y, z, L, r, M, lo) { K.cyl(r, r, L, M.msl, x, y, z, Math.PI / 2, 0, 0, lo ? 6 : 12); K.ball(r, M.dk, x, y, z - L / 2, 1, 1, 2.6); if (lo) return; for (const a of [Math.PI / 4, -Math.PI / 4]) { K.box(r * 6.4, 0.012, 0.24, M.msl, x, y, z + L / 2 - 0.16, 0, 0, a); K.box(r * 5, 0.012, 0.16, M.msl, x, y, z - L * 0.24, 0, 0, a); } }

/* ---- the four, in numbers ---- wing: { at, up, st } as jetFoil takes them */
const JET_T = {
  kf21: { col: 0x757b7e, two: 0x676d70, cell: 1, len: [-8.9, 7.4],
    body: [[-8.9, -0.17, 0.01, 0.02, -0.15, 0.01, -0.14, -0.13], [-8.3, -0.34, 0.12, 0.25, -0.17, 0.14, -0.02, 0.03], [-7.2, -0.58, 0.27, 0.54, -0.16, 0.32, 0.19, 0.28], [-6.0, -0.76, 0.4, 0.78, -0.1, 0.46, 0.38, 0.48], [-4.6, -0.86, 0.5, 0.92, 0, 0.56, 0.5, 0.58], [-3.4, -0.88, 0.55, 0.98, 0.08, 0.6, 0.66, 0.84], [-2.4, -0.88, 0.58, 0.94, 0.12, 0.64, 0.78, 1.04], [-1.1, -0.9, 0.62, 1.0, 0.14, 0.76, 0.8, 1.06], [-0.2, -0.9, 1.0, 1.6, 0.13, 0.84, 0.78, 1.03], [1.0, -0.9, 1.2, 1.7, 0.12, 0.98, 0.7, 0.92], [3.4, -0.84, 1.2, 1.7, 0.08, 1.06, 0.6, 0.7], [5.2, -0.66, 1.05, 1.5, 0.04, 1.0, 0.5, 0.52], [6.35, -0.48, 0.92, 1.18, 0, 0.92, 0.42, 0.4]],
    can: { k: [[-6.55, 0.06, 0.38, 0.42], [-6.1, 0.34, 0.4, 0.74], [-5.3, 0.46, 0.46, 1.1], [-4.5, 0.5, 0.52, 1.24], [-3.6, 0.46, 0.62, 1.2], [-2.7, 0.3, 0.8, 1.06]], bows: [[-5.62, 0.07], [-3.55, 0.09]], pilot: -4.55, w: 0.46 },
    glass: 0x5c6a70, cowl: [[[0.86, 0.1, -2.75], [1.62, 0.06, -2.55], [1.72, -0.3, -2.3], [1.5, -0.86, -1.95], [0.92, -0.88, -2.0]], [[0.8, 0.12, -1.0], [1.72, 0.08, -1.0], [1.78, -0.28, -1.0], [1.5, -0.9, -1.0], [0.85, -0.92, -1.0]], [[0.7, 0.1, 2.2], [1.7, 0.08, 2.2], [1.7, -0.2, 2.2], [1.25, -0.88, 2.2], [0.8, -0.89, 2.2]]], duct: 1.5,
    strake: { at: [0, 0.12], up: 0, st: [[0.8, -4.3, 0.5, 0.1], [1.15, -3.2, 0.5, 0.09], [1.72, -1.7, 0.5, 0.08]] },
    wing: { at: [0, 0.1], up: -1.5, st: [[1.2, -1.55, 4.55, 0.26], [1.7, -1.1, 4.5, 0.24], [5.35, 2.45, 3.95, 0.09], [5.6, 2.95, 3.85, 0.05]] },
    tail: { at: [0, 0.0], up: -2, st: [[1.1, 4.75, 7.35, 0.16], [1.5, 5.0, 7.45, 0.15], [3.95, 6.95, 7.75, 0.06], [4.12, 7.25, 7.62, 0.04]] },
    fin: { at: [1.28, 0.42], up: 62, st: [[-0.1, 3.05, 6.35, 0.2], [0.3, 3.4, 6.4, 0.18], [2.72, 5.5, 6.95, 0.07], [2.86, 5.75, 6.9, 0.05]] },
    noz: [[0.58, -0.03, 6.25, 0.5, 0.41, 1.1]], petals: 14, saw: 0, stores: true },
  f35b: { col: 0x6f7470, two: 0x7f8480, len: [-7.6, 6.2], seam: true,
    body: [[-7.6, -0.12, 0.01, 0.02, -0.1, 0.01, -0.09, -0.08], [-7.1, -0.34, 0.13, 0.3, -0.12, 0.17, 0.05, 0.1], [-6.3, -0.58, 0.29, 0.66, -0.1, 0.36, 0.25, 0.33], [-5.3, -0.78, 0.46, 0.98, -0.02, 0.54, 0.43, 0.52], [-4.2, -0.92, 0.58, 1.18, 0.05, 0.68, 0.56, 0.7], [-3.4, -1.0, 0.64, 1.18, 0.1, 0.76, 0.74, 1.0], [-2.4, -1.08, 0.66, 1.14, 0.14, 0.84, 0.9, 1.2], [-1.6, -1.12, 0.7, 1.16, 0.14, 0.92, 0.9, 1.2], [-0.6, -1.14, 1.28, 2.0, 0.12, 1.04, 0.88, 1.16], [1.2, -1.1, 1.25, 2.1, 0.1, 1.02, 0.78, 1.0], [3.2, -0.9, 1.02, 2.02, 0.07, 0.88, 0.68, 0.86], [4.5, -0.62, 0.76, 1.72, 0.05, 0.74, 0.6, 0.74], [5.35, -0.5, 0.52, 0.8, 0.06, 0.52, 0.52, 0.62]],
    can: { k: [[-6.1, 0.06, 0.36, 0.4], [-5.7, 0.38, 0.38, 0.74], [-5.0, 0.52, 0.46, 1.08], [-4.3, 0.55, 0.52, 1.2], [-3.7, 0.52, 0.6, 1.18], [-3.35, 0.46, 0.7, 1.08]], bows: [[-4.98, 0.06], [-3.42, 0.12]], pilot: -4.35, w: 0.5 },
    glass: 0x8a7440, cowl: [[[1.0, 0.13, -3.4], [1.72, 0.11, -3.0], [1.86, -0.12, -2.8], [1.5, -0.98, -2.75], [0.86, -1.0, -3.3]], [[0.84, 0.7, -1.9], [1.8, 0.35, -1.9], [2.0, -0.05, -1.9], [1.55, -1.08, -1.9], [0.8, -1.1, -1.9]], [[0.8, 0.72, 1.0], [1.7, 0.4, 1.0], [2.1, 0.0, 1.0], [1.45, -1.06, 1.0], [0.8, -1.08, 1.0]]], duct: 1.3, bump: [0.88, -0.36, -2.75, 0.22, 0.38, 1.3],
    wing: { at: [0, 0.08], up: -1, st: [[1.6, -1.65, 4.05, 0.3], [2.05, -1.1, 4.0, 0.28], [5.1, 2.65, 3.7, 0.09], [5.35, 3.05, 3.65, 0.05]] },
    tail: { at: [0, 0.05], up: 0, st: [[1.0, 4.35, 7.5, 0.18], [1.5, 4.4, 7.65, 0.17], [3.35, 6.0, 7.05, 0.07], [3.52, 6.35, 6.95, 0.05]] },
    fin: { at: [1.38, 0.42], up: 68, st: [[-0.1, 3.0, 5.75, 0.22], [0.3, 3.25, 5.8, 0.2], [2.3, 4.95, 6.5, 0.08], [2.45, 5.2, 6.45, 0.05]] },
    noz: [[0, 0.06, 5.25, 0.6, 0.5, 0.85]], petals: 15, saw: 0.13, fan: true },
  su57: { col: 0x4c555b, two: 0x3f474d, belly: 0x9fa9ae, len: [-10, 8.8], pixel: true,
    body: [[-10, -0.3, 0.01, 0.02, -0.28, 0.01, -0.27, -0.26], [-9.3, -0.47, 0.13, 0.25, -0.28, 0.16, -0.11, -0.06], [-8.0, -0.72, 0.31, 0.6, -0.2, 0.38, 0.17, 0.27], [-6.6, -0.88, 0.43, 0.84, -0.09, 0.54, 0.43, 0.55], [-5.2, -0.94, 0.5, 1.0, 0, 0.62, 0.6, 0.7], [-4.0, -0.92, 0.55, 1.08, 0.05, 0.66, 0.66, 0.94], [-2.4, -0.86, 0.6, 1.12, 0.08, 0.76, 0.62, 0.98], [-0.6, -0.72, 0.62, 1.3, 0.1, 0.9, 0.52, 0.88], [0.4, -0.62, 0.7, 2.7, 0.05, 0.94, 0.48, 0.8], [2.5, -0.5, 0.75, 3.0, 0.03, 0.95, 0.42, 0.66], [5.4, -0.34, 0.7, 2.85, 0.02, 0.72, 0.32, 0.45], [6.9, -0.22, 0.42, 1.3, 0.04, 0.36, 0.26, 0.32], [8.6, -0.1, 0.18, 0.34, 0.06, 0.16, 0.18, 0.2], [9.9, 0.04, 0.02, 0.04, 0.07, 0.02, 0.09, 0.1]],
    can: { k: [[-7.45, 0.06, 0.36, 0.4], [-6.95, 0.38, 0.4, 0.74], [-6.2, 0.5, 0.5, 1.12], [-5.4, 0.53, 0.58, 1.26], [-4.6, 0.48, 0.66, 1.2], [-3.7, 0.3, 0.8, 1.0]], bows: [[-6.3, 0.09], [-4.6, 0.07]], pilot: -5.55, w: 0.48 },
    glass: 0x66634c, cowl: [[[0.95, -0.02, -2.6], [2.2, 0.0, -2.0], [2.15, -0.75, -1.45], [1.85, -1.12, -1.35], [0.95, -1.02, -1.9]], [[0.95, 0, 0], [2.3, 0, 0], [2.25, -0.75, 0], [1.9, -1.12, 0], [0.95, -1.08, 0]], [[1.0, 0, 5.2], [2.2, 0, 5.2], [2.15, -0.35, 5.2], [1.85, -0.68, 5.2], [1.15, -0.68, 5.2]]], duct: 0.95,
    strake: { at: [0, 0.07], up: 0, st: [[0.8, -4.9, 1.6, 0.42], [1.5, -3.6, 1.6, 0.26], [2.35, -2.35, 1.6, 0.16], [2.95, -0.9, 1.6, 0.12]] },
    wing: { at: [0, 0.03], up: -1, st: [[2.4, -1.3, 6.3, 0.34], [2.95, -0.8, 6.2, 0.32], [6.6, 3.95, 5.65, 0.1], [7.05, 4.75, 5.5, 0.05]] },
    tail: { at: [0, 0.0], up: 0, st: [[2.35, 6.2, 9.0, 0.16], [2.75, 6.4, 9.1, 0.15], [5.1, 8.05, 8.95, 0.07], [5.32, 8.4, 8.8, 0.04]] },
    fin: { at: [2.32, 0.12], up: 64, st: [[-0.05, 5.0, 7.35, 0.24], [0.35, 5.1, 7.55, 0.2], [2.2, 6.7, 8.1, 0.08], [2.35, 6.95, 8.05, 0.05]] },
    pod: [[0.6, 0.2, 0.3], [2.2, 0.56, 0.58], [4.6, 0.68, 0.66], [6.6, 0.62, 0.62]], noz: [[1.52, -0.04, 7.35, 0.585, 0.44, 1.2]], petals: 16, saw: 0, burnt: [6.55, 7.4] },
  j35: { col: 0x83898c, two: 0x73797c, len: [-8.9, 7.5],
    body: [[-8.9, -0.17, 0.01, 0.02, -0.15, 0.01, -0.14, -0.13], [-8.3, -0.38, 0.14, 0.32, -0.16, 0.18, 0.0, 0.05], [-7.3, -0.62, 0.3, 0.68, -0.12, 0.37, 0.22, 0.31], [-6.2, -0.8, 0.45, 0.94, -0.04, 0.52, 0.42, 0.52], [-5.0, -0.92, 0.55, 1.1, 0.04, 0.64, 0.56, 0.7], [-3.9, -0.98, 0.6, 1.08, 0.1, 0.72, 0.74, 1.02], [-2.8, -1.0, 0.62, 1.05, 0.13, 0.8, 0.84, 1.14], [-1.95, -1.0, 0.66, 1.08, 0.13, 0.88, 0.84, 1.12], [-0.8, -1.0, 1.25, 1.85, 0.12, 0.98, 0.8, 1.04], [1.4, -0.96, 1.28, 1.9, 0.1, 1.06, 0.7, 0.86], [3.8, -0.84, 1.2, 1.85, 0.06, 1.08, 0.58, 0.66], [5.4, -0.64, 1.05, 1.62, 0.03, 1.0, 0.48, 0.5], [6.45, -0.48, 0.94, 1.22, 0, 0.94, 0.4, 0.38]],
    can: { k: [[-7.05, 0.06, 0.34, 0.38], [-6.6, 0.38, 0.38, 0.74], [-5.8, 0.52, 0.46, 1.12], [-5.0, 0.55, 0.54, 1.24], [-4.3, 0.5, 0.64, 1.2], [-3.75, 0.42, 0.74, 1.1]], bows: [[-5.55, 0.06], [-3.85, 0.12]], pilot: -5.05, w: 0.5 },
    glass: 0x6c7b82, cowl: [[[0.92, 0.12, -3.9], [1.62, 0.09, -3.5], [1.76, -0.12, -3.3], [1.46, -0.92, -3.15], [0.82, -0.94, -3.6]], [[0.76, 0.62, -2.2], [1.72, 0.28, -2.2], [1.86, -0.05, -2.2], [1.5, -0.98, -2.2], [0.8, -1.0, -2.2]], [[0.8, 0.6, 1.0], [1.6, 0.3, 1.0], [1.9, 0.0, 1.0], [1.4, -0.95, 1.0], [0.8, -0.96, 1.0]]], duct: 1.3, bump: [0.82, -0.32, -3.2, 0.2, 0.36, 1.25],
    wing: { at: [0, 0.08], up: -1, st: [[1.4, -1.7, 4.55, 0.28], [1.88, -1.15, 4.5, 0.26], [5.25, 2.5, 4.0, 0.09], [5.75, 3.35, 3.95, 0.05]] },
    tail: { at: [0, 0.02], up: 0, st: [[1.1, 4.9, 7.9, 0.17], [1.65, 5.1, 8.1, 0.16], [3.9, 6.9, 7.75, 0.07], [4.2, 7.25, 7.6, 0.04]] },
    fin: { at: [1.42, 0.38], up: 65, st: [[-0.1, 2.75, 6.1, 0.22], [0.3, 3.1, 6.15, 0.2], [2.5, 5.0, 6.85, 0.08], [2.8, 5.55, 6.75, 0.05]] },
    noz: [[0.6, -0.04, 6.35, 0.5, 0.42, 1.05]], petals: 12, saw: 0.14 },
};

/* ---- the paint: one picture, four views; everything on it placed in metres ---- */
const JET_PIX = 2048, JET_V = { T: [0, 744], B: [744, 744], R: [1488, 280], L: [1768, 280] };
/* a place on the picture: along (z) and across (x for T and B, y for R and L) */
function jetPx(v, z, a) { const [y0, h] = JET_V[v]; return [(v === 'R' ? JET_ZL / 2 - z : z + JET_ZL / 2) / JET_ZL * JET_PIX, y0 + (v === 'T' ? 0.5 - a / JET_XL : v === 'B' ? 0.5 + a / JET_XL : 1 - (a - JET_Y0) / JET_YL) * h]; }
function jetPaint(type) {
  const key = 'jet_' + type; if (MATS[key]) return MATS[key]; const D = JET_T[type], rnd = fixedDiceRnd(type), rr = (a, b) => a + rnd() * (b - a), hex = (c) => '#' + new THREE.Color(c).getHexString(), PX = JET_PIX / JET_ZL;
  const t = canvasTex(JET_PIX, 2048, (g) => {
    const poly = (v, L, close = true) => { g.beginPath(); L.forEach(([z, a], i) => { const [x, y] = jetPx(v, z, a); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
    const clip = (v, fn) => { const [y0, h] = JET_V[v]; g.save(); g.beginPath(); g.rect(0, y0, JET_PIX, h); g.clip(); fn(); g.restore(); };
    const line = (v, L, w = 1.3, a = 0.5, close = false) => { poly(v, L, close); g.strokeStyle = `rgba(14,17,19,${a})`; g.lineWidth = w; g.stroke(); };
    const word = (v, s, z, a, px, col, font = 'bold') => { const [x, y] = jetPx(v, z, a), sy = JET_V[v][1] / (v === 'T' || v === 'B' ? JET_XL : JET_YL) / PX; g.save(); g.translate(x, y); g.scale(1, sy); g.fillStyle = col; g.font = `${font} ${px}px "Malgun Gothic", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); };
    /* a drawing r metres in radius, true to shape on the skin: fn draws it 100 units in radius */
    const mark = (v, z, a, r, fn) => { const [x, y] = jetPx(v, z, a), sy = JET_V[v][1] / (v === 'T' || v === 'B' ? JET_XL : JET_YL) / PX; g.save(); g.translate(x, y); g.scale(PX * r / 100, PX * r / 100 * sy); fn(); g.restore(); };
    g.fillStyle = hex(D.col); g.fillRect(0, 0, JET_PIX, 2048); if (D.belly) { g.fillStyle = hex(D.belly); g.fillRect(0, JET_V.B[0], JET_PIX, JET_V.B[1]); for (const v of ['R', 'L']) { const [, y] = jetPx(v, 0, -0.12); g.fillRect(0, y, JET_PIX, JET_V[v][0] + JET_V[v][1] - y); } }
    /* cloudy wear, fine grain */
    g.filter = 'blur(16px)'; for (let i = 0; i < 90; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(20,24,26,0.1)' : 'rgba(220,226,226,0.08)'; g.beginPath(); g.ellipse(rr(0, JET_PIX), rr(0, 2048), rr(50, 150), rr(14, 40), 0, 0, TAU); g.fill(); } g.filter = 'none';
    for (let i = 0; i < 15000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(12,14,16,0.05)' : 'rgba(230,234,234,0.045)'; g.fillRect(rr(0, JET_PIX), rr(0, 2048), rr(1, 4), rr(1, 2)); }
    const W = [['wing', D.wing], ['tail', D.tail]], pt = (F, i, f, s) => { const q = F.st[i]; return [lerp(q[1], q[2], f), s * (F.at[0] + q[0])]; }, along = (F, u, f, s) => { const n = F.st.length - 1, a = F.st[0][0], x = lerp(a, F.st[n][0], u); let i = 1; while (i < n && F.st[i][0] < x) i++; const p = F.st[i - 1], q = F.st[i], k = (x - p[0]) / (q[0] - p[0]); return [lerp(lerp(p[1], q[1], k), lerp(p[2], q[2], k), f), s * (F.at[0] + x)]; };
    if (D.pixel) for (const v of ['T', 'R', 'L']) clip(v, () => { /* the parade-day splinter: dark back, pale edges, broken up in blocks */
      const pale = hex(0xb4bcbd), c = 0.22, sq = (z, a) => { const [x0, y0] = jetPx(v, z, a), [x1, y1] = jetPx(v, z + c, a + c); g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 0.6, Math.abs(y1 - y0) + 0.6); }; g.fillStyle = pale;
      if (v !== 'T') { for (let z = -10.4; z < 10.4; z += c) for (let a = JET_Y0; a < 0.4; a += c) if (a < -0.1 + 0.28 * Math.sin(z * 1.7) + rr(-0.16, 0.16)) sq(z, a); return; }
      for (const s of [-1, 1]) for (let z = -10.4; z < 10.4; z += c) for (let x = 0; x < 7.4; x += c) { let d = 9; for (const F of [D.wing, D.tail, D.strake]) { const n = F.st.length - 1, u = (x - F.st[0][0]) / (F.st[n][0] - F.st[0][0]); if (u < 0 || u > 1) continue; const a = along(F, u, 0, 1)[0], b = along(F, u, 1, 1)[0]; if (F === D.wing && x < 2.95) continue; if (F === D.strake) { if (z > a - 0.4) d = Math.min(d, (z - a) * 0.75); } else if (z > a - 0.4 && z < b + 0.4) d = Math.min(d, (z - a) * 0.75, (b - z) * (F === D.wing ? 1.5 : 1.1), (F.st[n][0] - x) * 1.3); } if (d < 0.75 + 0.5 * Math.sin(z * 2.3 + x) + rr(-0.3, 0.3)) sq(z, s * x); } });
    /* wings and tails: the edge treatment, what moves, ribs and hatches */
    for (const v of ['T', 'B']) clip(v, () => { for (const s of [-1, 1]) { for (const [n, F] of W) {
      const e = F.st.length - 1, band = (f0, f1, col) => { poly(v, [...F.st.map((_, i) => pt(F, i, f0, s)), ...F.st.map((_, i) => pt(F, e - i, f1, s))]); g.fillStyle = col; g.fill(); };
      band(0, n === 'wing' ? 0.055 : 0.075, D.seam ? 'rgba(178,184,176,0.5)' : 'rgba(205,212,214,0.3)'); band(0.955, 1, 'rgba(200,206,206,0.22)'); line(v, F.st.map((_, i) => pt(F, i, n === 'wing' ? 0.055 : 0.075, s)), 1.4, 0.4);
      if (n === 'wing') { line(v, F.st.map((_, i) => pt(F, i, 0.15, s)), 1.8, 0.55); line(v, [along(F, 0.1, 0.76, s), along(F, 0.92, 0.72, s)], 2.4, 0.72); for (const u of [0.1, 0.55, 0.92]) line(v, [along(F, u, 0.75, s), along(F, u, 1, s)], 2.4, 0.72); for (const u of [0.24, 0.42, 0.6, 0.78]) line(v, [along(F, u, 0.15, s), along(F, u, 0.74, s)], 1.1, 0.3); line(v, [along(F, 0.1, 0.45, s), along(F, 0.86, 0.42, s)], 1.1, 0.3);
        for (let i = 0; i < 7; i++) { const u = rr(0.14, 0.75), f = rr(0.22, 0.6), [z, x] = along(F, u, f, s), a = rr(0.12, 0.26), b = rr(0.12, 0.2); line(v, [[z - a, x], [z - a * 0.6, x + b], [z + a * 0.6, x + b], [z + a, x], [z + a * 0.6, x - b], [z - a * 0.6, x - b]], 1.1, 0.38, true); } }
      else { line(v, [along(F, 0.2, 0.08, s), along(F, 0.2, 1, s)], 1.6, 0.5); line(v, [along(F, 0.22, 0.5, s), along(F, 0.95, 0.5, s)], 1.1, 0.3); } }
      /* the body's own seams, saw-toothed across the flow */
      for (let z = D.len[0] + 1.6; z < D.len[1] - 0.6; z += rr(0.85, 1.25)) { const L = [], w = 1.9; for (let i = 0; i <= 8; i++) L.push([z + (i % 2 ? 0.11 : 0), s * i / 8 * w]); line(v, L, 1.2, 0.36); }
      for (const [x, z0, z1] of [[0.42, -2.6, 5.6], [0.95, -1.8, 5.4], [1.45, -1.2, 4.6]]) line(v, [[z0, s * x], [z1, s * x]], 1.1, 0.34);
      for (let i = 0; i < 16; i++) { const z = rr(-3, 5), x = rr(0.15, 1.5), a = rr(0.12, 0.34), b = rr(0.08, 0.18); g.fillStyle = rnd() < 0.5 ? 'rgba(18,22,24,0.1)' : 'rgba(215,222,222,0.1)'; poly(v, [[z - a, s * x], [z - a * 0.6, s * (x + b)], [z + a * 0.6, s * (x + b)], [z + a, s * x], [z + a * 0.6, s * (x - b)], [z - a * 0.6, s * (x - b)]]); g.fill(); line(v, [[z - a, s * x], [z - a * 0.6, s * (x + b)], [z + a * 0.6, s * (x + b)], [z + a, s * x], [z + a * 0.6, s * (x - b)], [z - a * 0.6, s * (x - b)]], 1.1, 0.34, true); } }
      if (v === 'B') for (const s of [-1, 1]) { /* weapon bay and gear doors */ line(v, [[-1.6, s * 0.08], [-1.4, s * 0.62], [2.5, s * 0.62], [2.7, s * 0.08]], 2.4, 0.7, true); line(v, [[2.0, s * 0.85], [2.1, s * 1.35], [3.7, s * 1.35], [3.8, s * 0.85]], 2, 0.62, true); line(v, [[-4.9, s * 0.02], [-4.8, s * 0.28], [-3.3, s * 0.28], [-3.2, s * 0.02]], 2, 0.6, true); }
      if (D.fan && v === 'T') { line(v, [[-2.95, -0.62], [-3.1, 0], [-2.95, 0.62], [-1.35, 0.62], [-1.2, 0], [-1.35, -0.62]], 2.6, 0.75, true); line(v, [[-0.95, -0.42], [-0.95, 0.42], [0.35, 0.42], [0.35, -0.42]], 2.2, 0.65, true); line(v, [[-0.95, 0], [0.35, 0]], 1.8, 0.6); } });
    /* the F-35's lighter tape over its joints, laid on in broad blocks */
    if (D.seam) for (const v of ['T', 'R', 'L']) clip(v, () => { const bk = (z, a, w, h, k) => { g.fillStyle = `rgba(172,178,164,${k})`; poly(v, [[z, a], [z + w, a], [z + w, a + h], [z, a + h]]); g.fill(); }; if (v === 'T') for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const z = -0.6 + i * 0.62; bk(z, s > 0 ? 0.5 : -1.35, 0.2, 0.85, 0.27); if (i % 2) bk(z, s > 0 ? 0.5 : -0.62, 0.7, 0.13, 0.27); else bk(z, s > 0 ? 1.22 : -1.36, 0.7, 0.13, 0.27); } bk(-3.2, s > 0 ? 0.7 : -0.86, 5.6, 0.16, 0.3); } else { bk(-5.2, -0.1, 1.7, 0.12, 0.32); for (let i = 0; i < 5; i++) bk(-4.6 + i * 0.5, -0.5, 0.16, 0.5, 0.3); } });
    /* sides: seams, the join under the chine, fins with their rudders */
    for (const v of ['R', 'L']) clip(v, () => { for (let z = D.len[0] + 1.4; z < D.len[1] - 0.5; z += rr(0.8, 1.2)) line(v, [[z, -1.2], [z + 0.1, -0.8], [z, -0.4], [z + 0.1, 0], [z, 0.4], [z + 0.1, 0.8]], 1.2, 0.36); line(v, [[-6.5, -0.45], [5, -0.45]], 1.1, 0.34); line(v, [[-3, 0.5], [5, 0.42]], 1.1, 0.3);
      for (let i = 0; i < 12; i++) { const z = rr(-5.5, 4.5), a = rr(-0.7, 0.4), w = rr(0.14, 0.4), h = rr(0.09, 0.18); line(v, [[z, a], [z + w, a], [z + w, a + h], [z, a + h]], 1.1, 0.36, true); }
      const F = D.fin, a = F.up * Math.PI / 180, q = (i, f) => { const r = F.st[i]; return [lerp(r[1], r[2], f), F.at[1] + r[0] * Math.sin(a)]; }, e = F.st.length - 1, band = (f0, f1, c) => { poly(v, [...F.st.map((_, i) => q(i, f0)), ...F.st.map((_, i) => q(e - i, f1))]); g.fillStyle = c; g.fill(); }; band(0, 1, hex(D.two)); band(0, 0.07, 'rgba(205,212,214,0.3)'); line(v, F.st.map((_, i) => q(i, 0.07)), 1.4, 0.4); if (type !== 'su57') { line(v, [q(1, 0.7), q(e - 1, 0.66)], 2.4, 0.7); } line(v, [q(1, 0), q(1, 1)], 2, 0.55); { const [z0, y0] = q(e - 1, 0), [z1] = q(e - 1, 1); line(v, [[z0 - 0.25, y0 - 0.3], [z1, y0 - 0.3]], 1.3, 0.4); } });
    /* radome: its own shade, a seam with teeth */
    { const z = D.len[0] + 1.75; for (const v of ['T', 'B', 'R', 'L']) clip(v, () => { const L = []; for (let i = 0; i <= 10; i++) L.push([z + (i % 2 ? 0.1 : 0), (v === 'T' || v === 'B' ? -1 : -1.2) + i * 0.24]); poly(v, [[D.len[0] - 0.5, L[0][1]], ...L, [D.len[0] - 0.5, L[10][1]]]); g.fillStyle = type === 'su57' ? 'rgba(214,220,220,0.35)' : 'rgba(40,46,50,0.2)'; g.fill(); line(v, L, 1.8, 0.5); }); }
    /* streaks back from the seams, soot round the tail */
    for (let i = 0; i < 230; i++) { const v = 'TBRL'[Math.floor(rnd() * 4)], z = rr(-6, 6), a = v === 'T' || v === 'B' ? rr(-4.6, 4.6) : rr(-0.9, 0.8), [x, y] = jetPx(v, z, a), l = rr(20, 90) * (v === 'R' ? -1 : 1), gr = g.createLinearGradient(x, 0, x + l, 0); gr.addColorStop(0, 'rgba(16,18,18,0.16)'); gr.addColorStop(1, 'rgba(16,18,18,0)'); g.fillStyle = gr; g.fillRect(Math.min(x, x + l), y, Math.abs(l), rr(1, 2.6)); }
    g.filter = 'blur(12px)'; for (const v of ['T', 'B']) clip(v, () => { for (const [x] of D.noz) for (const s of [-1, 1]) { poly(v, [[D.len[1] - 2.4, s * x - 0.3], [D.len[1] - 2.4, s * x + 0.3], [D.len[1] + 0.4, s * x + 0.6], [D.len[1] + 0.4, s * x - 0.6]]); g.fillStyle = 'rgba(16,15,13,0.3)'; g.fill(); } }); g.filter = 'none';
    /* ---- markings ---- */
    const low = 'rgba(38,44,48,0.72)', star = (r, col, n = 0.4) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * n : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = col; g.fill(); };
    const wingAt = (u, f, s) => along(D.wing, u, f, s);
    if (type === 'kf21') { const tg = () => { g.fillStyle = 'rgba(40,46,50,0.8)'; for (const s of [-1, 1]) for (const [w] of [[0]]) { g.fillRect(s > 0 ? 100 : -190 - w, -30, 90, 14); g.fillRect(s > 0 ? 100 : -190, -7, 90, 14); g.fillRect(s > 0 ? 100 : -190, 16, 90, 14); } g.strokeStyle = 'rgba(40,46,50,0.85)'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke(); g.fillStyle = 'rgba(48,54,58,0.85)'; g.beginPath(); g.arc(0, 0, 84, 0, Math.PI); g.arc(-42, 0, 42, Math.PI, 0, true); g.arc(42, 0, 42, Math.PI, 0, false); g.fill(); g.fillStyle = 'rgba(200,205,206,0.55)'; g.beginPath(); g.arc(0, 0, 84, Math.PI, 0); g.arc(42, 0, 42, 0, Math.PI, true); g.arc(-42, 0, 42, 0, Math.PI, false); g.fill(); };
      mark('T', ...wingAt(0.66, 0.42, -1), 0.42, tg); mark('B', ...wingAt(0.66, 0.42, 1), 0.42, tg); for (const v of ['R', 'L']) { mark(v, -0.6, -0.42, 0.3, tg); word(v, '대한민국 공군', 1.7, 0.33, 25, low); word(v, 'KF-21', 5.4, 1.35, 30, low); word(v, '21-007', 5.75, 1.05, 24, low); } word('T', '공군', ...wingAt(0.62, 0.45, 1), 58, low); }
    if (type === 'f35b') { const us = () => { g.fillStyle = low; g.strokeStyle = low; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.stroke(); star(84, low, 0.382); for (const s of [-1, 1]) { g.strokeRect(s > 0 ? 92 : -182, -24, 90, 48); g.fillRect(s > 0 ? 92 : -182, -7, 90, 14); } }; mark('T', ...wingAt(0.66, 0.42, -1), 0.44, us); mark('B', ...wingAt(0.66, 0.42, 1), 0.44, us); for (const v of ['R', 'L']) { mark(v, -1.6, 0.3, 0.26, us); word(v, 'MARINES', 1.2, 0.36, 34, low); word(v, 'VM', 5.0, 1.75, 62, low); word(v, '21', -5.3, -0.32, 34, low); } word('T', 'MARINES', ...wingAt(0.6, 0.45, 1), 46, low); }
    if (type === 'su57') { const rs = () => { star(100, '#c9ced0'); star(88, '#a51f1c'); }; for (const s of [-1, 1]) { mark('T', ...wingAt(0.62, 0.42, s), 0.5, rs); mark('B', ...wingAt(0.62, 0.42, s), 0.5, rs); } for (const v of ['R', 'L']) { mark(v, 6.7, 1.15, 0.36, rs); word(v, '57', -6.4, -0.15, 52, '#a51f1c'); } word('B', 'ВКС РОССИИ', 2.4, 0, 60, 'rgba(30,36,42,0.8)'); }
    if (type === 'j35') { const cn = () => { g.fillStyle = low; for (const s of [-1, 1]) { g.fillRect(s > 0 ? 62 : -172, -26, 110, 14); g.fillRect(s > 0 ? 62 : -172, -5, 110, 10); g.fillRect(s > 0 ? 62 : -172, 12, 110, 14); } star(100, low); }; for (const s of [-1, 1]) { mark('T', ...wingAt(0.6, 0.42, s), 0.42, cn); mark('B', ...wingAt(0.6, 0.42, s), 0.42, cn); } for (const v of ['R', 'L']) { mark(v, 5.3, 1.8, 0.32, cn); word(v, '35', -6.3, -0.3, 34, low); word(v, '中国空军', 0.6, 0.34, 34, low); } }
    /* small warnings by the cockpit and the intakes */
    for (const v of ['R', 'L']) { const z = D.can.pilot; poly(v, [[z - 0.1, 0.12], [z + 0.12, 0.12], [z + 0.01, 0.32]]); g.strokeStyle = type === 'su57' ? '#a51f1c' : 'rgba(150,60,40,0.75)'; g.lineWidth = 2; g.stroke(); const x = D.cowl[0][1][2] + 0.5; line(v, [[x, -0.25], [x + 0.32, -0.45], [x, -0.65]], 4, 0.45); }
  });
  t.anisotropy = 8; return (MATS[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.52, metalness: 0.28, side: THREE.DoubleSide }));
}
/* the same dice every time for one name: the paint does not change from game to game */
function fixedDiceRnd(name) { let a = 7; for (const c of name) a = (a * 31 + c.charCodeAt(0)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* every painted face takes its place on the picture by the way it looks: up, down, right or left */
function jetBake(g, paint, shadow) {
  g.updateMatrixWorld(true); const a = v3(), b = v3(), c = v3(), n = v3();
  for (const o of g.children) { if (o.material !== paint) continue; o.updateMatrix(); const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).applyMatrix4(o.matrix); b.fromBufferAttribute(p, i + 1).applyMatrix4(o.matrix); c.fromBufferAttribute(p, i + 2).applyMatrix4(o.matrix); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); const v = n.y > 0.5 ? 'T' : n.y < -0.5 ? 'B' : n.x > 0 ? 'R' : 'L'; [a, b, c].forEach((q, k) => { const [x, y] = jetPx(v, q.z, v === 'T' || v === 'B' ? q.x : q.y); uv.setXY(i + k, x / JET_PIX, 1 - y / 2048); }); } }
  const tr = new Set(g.children.map((o) => o.material).filter((m) => m.transparent)); tr.forEach((m) => { m.transparent = false; }); mergeLocal(g); tr.forEach((m) => { m.transparent = true; }); g.traverse((o) => { if (o.isMesh) { o.castShadow = shadow && !o.material.transparent; o.receiveShadow = true; } });
}
function jetBuild(type, lo) {
  const D = JET_T[type], root = new THREE.Group(), K = airKit(root), sb = lo ? 1 : 4, { add, box, cyl, ball } = K, M = { paint: jetPaint(type), edge: mat('jetEdge', { color: 0x4a5054, rough: 0.6, metal: 0.25 }), duct: mat('jetDuct', { color: 0x15181a, rough: 0.8, metal: 0.1 }), dk: mat('jetDk', { color: 0x121415, rough: 0.85, metal: 0.1 }), frame: mat('jetFrame', { color: 0x3d4346, rough: 0.55, metal: 0.3 }), noz: mat(type === 'su57' ? 'jetNozB' : 'jetNoz', type === 'su57' ? { color: 0x5f564e, rough: 0.42, metal: 0.65 } : { color: 0x4d4a47, rough: 0.45, metal: 0.65 }), soot: mat('jetSoot', { color: 0x1b1816, rough: 0.9, metal: 0.2 }), glow: basicMat('jetglow', 0xffa040),
    glass: mat('jetGl_' + type, { color: D.glass, rough: 0.05, metal: 0.45, transparent: true, opacity: 0.55, depthWrite: false }), in: mat('jetIn', { color: 0x1d2022, rough: 0.9 }), seat: mat('jetSeat', { color: 0x3a3f36, rough: 0.95 }), suit: mat('jetSuit', { color: 0x4d5540, rough: 0.95 }), helm: mat('jetHelm', { color: 0x9b9e9c, rough: 0.45 }), lens: mat('airRoof', { color: 0x1c3236, rough: 0.06, metal: 0.5 }), msl: mat('jetMsl', { color: 0xa9adac, rough: 0.55, metal: 0.1 }), lampR: mat('surRed', { color: 0x400808, emissive: 0xff2010, ei: 1.4 }), lampG: mat('surGrn', { color: 0x083008, emissive: 0x20ff40, ei: 1.2 }) };
  add(jetBody(D.body, sb), M.paint); jetCanopy(K, D.body, D.can, M, lo);
  for (const s of [-1, 1]) {
    jetCowl(K, D.cowl, s, M, D.duct, lo); for (const n of ['strake', 'wing', 'tail', 'fin']) if (D[n]) add(jetFoil(D[n].st, D[n].at, D[n].up, s, lo), M.paint);
    if (D.bump) { const [x, y, z, a, b, c] = D.bump, g = new THREE.SphereGeometry(1, 18, 12).toNonIndexed(); g.scale(a, b, c); add(g, M.paint, s * x, y, z); }
    if (D.pod) { const R = jetRows(D.pod, sb), q = lo ? 10 : 24; add(jetSkin(R.map(([z, w, h]) => [...Array(q).keys()].map((i) => v3(s * 1.52 + Math.cos(i / q * TAU) * w, -0.06 + Math.sin(i / q * TAU) * h, z))), { closed: true, capA: true }), M.paint); }
    if (D.burnt) { const [z0, z1] = D.burnt, q = lo ? 10 : 28; for (let i = 0; i < 3; i++) { const a = lerp(z0, z1, i / 3), b = lerp(z0, z1, (i + 1) / 3); add(jetSkin([a, b].map((z) => [...Array(q).keys()].map((k) => v3(s * 1.52 + Math.cos(k / q * TAU) * (0.625 - i * 0.012), -0.05 + Math.sin(k / q * TAU) * (0.625 - i * 0.012), z))), { closed: true }), mat('jetBurnt' + i, { color: [0x4c4540, 0x5e4e43, 0x6d5f54][i], rough: 0.4, metal: 0.65 })); } }
    const [wx, , wz] = D.wing.st[D.wing.st.length - 1]; ball(0.05, s < 0 ? M.lampR : M.lampG, s * (wx - 0.12), D.wing.at[1] - 0.06, wz - 0.75);
  }
  for (const [x, y, z, r0, r1, L] of D.noz) for (const s of x ? [-1, 1] : [1]) jetNozzle(K, s * x, y, z, r0, r1, L, D.petals, D.saw, M, lo, D.pod ? undefined : D.body[D.body.length - 1][0] + 0.02);
  if (D.stores) for (const s of [-1, 1]) { const drop = (x) => D.wing.at[1] - x * 0.026; /* a tank inboard, a missile outboard, one more let into the belly */
    box(0.09, 0.42, 1.5, M.paint, s * 2.75, drop(2.75) - 0.3, 1.6); add(hindLoft([[-2.7, 0.04, 0.04, 0, 2], [-2.1, 0.36, 0.36, 0, 2], [-1.0, 0.62, 0.62, 0, 2], [0.8, 0.62, 0.62, 0, 2], [2.0, 0.34, 0.34, 0, 2], [2.6, 0.05, 0.05, 0, 2]], { rs: lo ? 8 : 20, sub: lo ? 1 : 4 }).toNonIndexed(), M.paint, s * 2.75, drop(2.75) - 0.78, 1.5);
    box(0.07, 0.26, 1.3, M.paint, s * 4.45, drop(4.45) - 0.18, 2.35); jetMsl(K, s * 4.45, drop(4.45) - 0.4, 2.2, 2.9, 0.064, M, lo); jetMsl(K, s * 0.55, -0.93, 0.6, 3.5, 0.089, M, lo); }
  if (!lo) { const z0 = D.len[0]; /* small things: probes, the sight under the nose, aerials */
    for (const s of [-1, 1]) { box(0.02, 0.02, 0.24, M.edge, s * 0.45, -0.3, z0 + 1.5); box(0.015, 0.12, 0.18, M.dk, s * 0.62, -0.35, z0 + 2.6, 0, 0, s * 0.8); }
    if (type === 'f35b' || type === 'j35') { const g = new THREE.OctahedronGeometry(0.24, 0); g.scale(0.9, 0.7, 1.5); add(g, M.lens, 0, -0.63, z0 + 1.75); }
    if (type === 'su57') { ball(0.11, M.lens, 0.16, 0.38, -7.6, 1, 1, 1.2); cyl(0.012, 0.03, 0.7, M.edge, 0, -0.28, -10.3, Math.PI / 2, 0, 0, 8); ball(0.16, M.edge, 0, 0.66, -3.0, 1, 0.8, 1.4); }
    if (type === 'kf21') { ball(0.1, M.lens, 0, 0.34, -7.0, 1, 1, 1.3); cyl(0.01, 0.024, 0.6, M.edge, 0, -0.15, -9.15, Math.PI / 2, 0, 0, 8); }
    box(0.02, 0.2, 0.26, M.edge, 0, D.body[7][7] + 0.06, -0.6, -0.5); box(0.02, 0.2, 0.26, M.edge, 0, D.body[7][1] - 0.08, 0.9, 0.5); }
  for (const o of root.children) if (o.geometry.index) o.geometry = o.geometry.toNonIndexed();
  jetBake(root, M.paint, !lo); return root;
}
/* what else hangs its lights and flames on her: wing tips, the top of a fin, the nozzles' mouths */
function jetPoints(type) { const D = JET_T[type], w = D.wing.st[D.wing.st.length - 1], f = D.fin.st[D.fin.st.length - 1], a = D.fin.up * Math.PI / 180; return { tip: [w[0], D.wing.at[1], w[1]], fin: [D.fin.at[0] + f[0] * Math.cos(a), D.fin.at[1] + f[0] * Math.sin(a), f[2]], belly: Math.min(...D.body.map((r) => r[1])), burn: D.noz.flatMap(([x, y, z, , , L]) => (x ? [-1, 1] : [1]).map((s) => [s * x, y, z + L])) }; }
let jetTurn = 0;
function jetKind(col) { if (JET_T[col]) return col; if (col == null || col === 0x6e747a) return usCobra() ? 'f35b' : 'kf21'; return jetTurn++ % 2 ? 'j35' : 'su57'; }
function makeJetMesh(col) {
  const type = jetKind(col), pts = jetPoints(type); if (G.wsNoMerge) { const root = new THREE.Group(), b = jetBuild(type, false); for (const c of b.children.slice()) root.add(c); root.userData.jet = pts; return { root, type }; }
  let T = JETS[type]; if (!T) { T = JETS[type] = new THREE.Group(); const L = new THREE.LOD(); L.addLevel(plainJoin(jetBuild(type, false)), 0); L.addLevel(plainJoin(jetBuild(type, true)), JET_FAR); T.add(L); }
  const root = shipCopy(T); root.userData.jet = pts; return { root, type };
}
