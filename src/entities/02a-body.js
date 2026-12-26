/* ---------------- the human figure, lofted ----------------
   Every soft shape of a man (trousers, jacket, sleeves, vest, boots, helmet, skull) is a skin stretched over control rings, not boxes:
   lfRings smooths the rings, lfGeo turns them into one mesh with folds pressed into the cloth and the shade of each fold in the
   vertex colours. A vertex may follow two joints (b2, w2): sleeves and trousers are one piece that bends at the elbow and the knee. */
const mulberry32 = (a) => () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lfS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* rings: [t, cx, cz, rx, rz, n = 2 (squareness), fold = 0, shade = 1]; sub: steps between two of them */
function lfRings(C, sub = 3) {
  const D = [2, 0, 1], F = C.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5] ?? D[0], r[6] ?? D[1], r[7] ?? D[2]]), out = [];
  for (let i = 0; i < F.length - 1; i++) { const a = F[Math.max(0, i - 1)], b = F[i], c = F[i + 1], d = F[Math.min(F.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) { const t = k / sub, r = []; for (let q = 0; q < 8; q++) { const m1 = q ? (c[q] - a[q]) * 0.5 : 0, m2 = q ? (d[q] - b[q]) * 0.5 : 0, t2 = t * t, t3 = t2 * t;
      r.push(q ? (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m2 : lerp(b[0], c[0], t)); } out.push(r); } }
  out.push(F[F.length - 1].slice()); return out;
}
/* o: seg, axis ('y' or 'z': along the foot), cap0/cap1, from/to (rows), off (moved by: into the joint's frame), w(t) -> [joint, share],
   seed (which way the folds run), clip (nothing below this y), uv (metres of cloth to one picture), shade(angle, t) */
function lfGeo(R, o = {}) {
  const S = o.seg || 14, i0 = o.from ?? 0, i1 = o.to ?? R.length - 1, W = S + 1, ax = o.axis === 'z', sd = o.seed || 0, up = (R[R.length - 1][0] > R[0][0] ? 1 : -1) * (ax ? -1 : 1), uvK = o.uv || 0.5;
  const pt = (i, j) => { const r = R[clamp(i, 0, R.length - 1)], a = Math.PI / 2 + ((j % S + S) % S) / S * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / r[5];
    let f = 0; if (r[6]) { const q = r[0]; f = r[6] * (Math.sin(a * 2 + q * 62 + sd + Math.sin(a * 3 + sd * 2) * 1.3) * 0.6 + Math.sin(a * 3 - q * 97 + sd * 3) * 0.4); }
    const x = r[1] + Math.sign(c) * Math.pow(Math.abs(c), e) * (r[3] + f), z = r[2] + Math.sign(s) * Math.pow(Math.abs(s), e) * (r[4] + f);
    return ax ? [x, o.clip != null ? Math.max(o.clip, z) : z, r[0], f, r[6]] : [x, r[0], z, f, r[6]]; };
  const n = (i1 - i0 + 1) * W + (o.cap0 ? 1 : 0) + (o.cap1 ? 1 : 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3), B = o.w ? new Float32Array(n * 2) : null, I = [], off = o.off || [0, 0, 0];
  let k = 0; const mid = R[(i0 + i1) >> 1], per = Math.max(1, Math.round((mid[3] + mid[4]) * Math.PI / uvK * 4) / 4);
  for (let i = i0; i <= i1; i++) { const r = R[i], bw = B ? o.w(r[0]) : null; for (let j = 0; j <= S; j++, k++) { const p = pt(i, j), a = pt(i - 1, j), b = pt(i + 1, j), c = pt(i, j - 1), d = pt(i, j + 1);
    P[k * 3] = p[0] + off[0]; P[k * 3 + 1] = p[1] + off[1]; P[k * 3 + 2] = p[2] + off[2];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let nx = (uy * vz - uz * vy) * up, ny = (uz * vx - ux * vz) * up, nz = (ux * vy - uy * vx) * up; const l = Math.hypot(nx, ny, nz) || 1;
    N[k * 3] = nx / l; N[k * 3 + 1] = ny / l; N[k * 3 + 2] = nz / l; U[k * 2] = j / S * per; U[k * 2 + 1] = r[0] / uvK;
    let sh = r[7] * (p[4] ? 1 + clamp(p[3] / p[4], -1, 0.4) * 0.3 : 1); if (o.shade) sh *= o.shade(Math.PI / 2 + j / S * TAU, r[0]); C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = sh; if (B) { B[k * 2] = bw[0]; B[k * 2 + 1] = bw[1]; } } }
  const quad = (a, b, c, d) => up > 0 ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
  for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < S; j++) { const a = i * W + j; quad(a, a + W, a + W + 1, a + 1); }
  for (const e of [0, 1]) if (o[e ? 'cap1' : 'cap0']) { const i = e ? i1 : i0, r = R[i], b = (i - i0) * W, h = ax ? [r[1], r[2], r[0]] : [r[1], r[0], r[2]], dir = (e ? 1 : -1) * Math.sign(R[R.length - 1][0] - R[0][0]); P.set([h[0] + off[0], h[1] + off[1], h[2] + off[2]], k * 3); N.set(ax ? [0, 0, dir] : [0, dir, 0], k * 3); C.fill(r[7], k * 3, k * 3 + 3); if (B) { const w = o.w(r[0]); B[k * 2] = w[0]; B[k * 2 + 1] = w[1]; }
    for (let j = 0; j < S; j++) ((e ? 1 : 0) ^ (up > 0 ? 1 : 0)) ? I.push(b + j, b + j + 1, k) : I.push(b + j + 1, b + j, k); k++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (B) g.setAttribute('bw', new THREE.BufferAttribute(B, 2)); g.setIndex(I); return g;
}
/* the ring of a set of rings at height t */
function lfAt(R, t) { for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; if ((t >= a[0] && t <= b[0]) || (t <= a[0] && t >= b[0])) { const k = (t - a[0]) / ((b[0] - a[0]) || 1); return a.map((q, j) => lerp(q, b[j], k)); } } return R[t > R[0][0] === R[R.length - 1][0] > R[0][0] ? R.length - 1 : 0]; }
/* a strap or belt round a shape */
function lfBand(R, t, h, out, seg = 14) { const r = lfAt(R, t), r0 = lfAt(R, t - h / 2), r1 = lfAt(R, t + h / 2), q = (b, y, e) => [y, b[1], b[2], b[3] + e, b[4] + e, b[5], 0, 1]; return lfGeo([q(r0, t - h / 2, -0.004), q(r0, t - h / 2, out), q(r, t, out * 1.1), q(r1, t + h / 2, out), q(r1, t + h / 2, -0.004)], { seg }); }
/* a pouch, a pad: a soft-edged block with few triangles */
const SBOXG = {}; function sboxG(w, h, d, r) {
  const k = [w, h, d, r].join('_'); if (SBOXG[k]) return SBOXG[k]; const b = Math.min(w, h, d) * (r ?? 0.32), H = [w / 2, h / 2, d / 2], P = [], N = [], I = [], at = {}; /* six faces drawn in by the bevel, a strip along each edge, a corner at each end: 44 triangles, shaded round */
  const V = (f, x, y, z) => { const q = f + ',' + x + ',' + y + ',' + z; if (at[q] === undefined) { at[q] = P.length / 3; const c = [x * (H[0] - b), y * (H[1] - b), z * (H[2] - b)], n = [x * 0.25, y * 0.25, z * 0.25]; c[f] = [x, y, z][f] * H[f]; n[f] = [x, y, z][f]; const l = Math.hypot(...n); P.push(...c); N.push(n[0] / l, n[1] / l, n[2] / l); } return at[q]; };
  const T = (a, b2, c) => { const v = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = v(a), Q = v(b2), R = v(c), u = Q.map((q, i) => q - A[i]), t = R.map((q, i) => q - A[i]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; n[0] * (A[0] + Q[0] + R[0]) + n[1] * (A[1] + Q[1] + R[1]) + n[2] * (A[2] + Q[2] + R[2]) > 0 ? I.push(a, b2, c) : I.push(a, c, b2); }, quad = (a, b2, c, e) => { T(a, b2, c); T(a, c, e); };
  const mk3 = (f, a, u, c) => { const o = [0, 0, 0]; o[f] = a; o[(f + 1) % 3] = u; o[(f + 2) % 3] = c; return o; };
  for (let f = 0; f < 3; f++) for (const a of [-1, 1]) quad(V(f, ...mk3(f, a, -1, -1)), V(f, ...mk3(f, a, 1, -1)), V(f, ...mk3(f, a, 1, 1)), V(f, ...mk3(f, a, -1, 1)));
  for (let f = 0; f < 3; f++) { const g = (f + 1) % 3; for (const a of [-1, 1]) for (const c of [-1, 1]) { const e = (t) => { const o = [0, 0, 0]; o[f] = a; o[g] = c; o[(f + 2) % 3] = t; return o; }; quad(V(f, ...e(-1)), V(f, ...e(1)), V(g, ...e(1)), V(g, ...e(-1))); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) T(V(0, x, y, z), V(1, x, y, z), V(2, x, y, z));
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(P.length / 3 * 2 | 0 ? Array.from({ length: P.length / 3 * 2 }, (_, i) => (i % 2 ? P[(i >> 1) * 3 + 1] : P[(i >> 1) * 3] + P[(i >> 1) * 3 + 2]) * 2) : [], 2)); o.setIndex(I); o.userData.keep = true; return SBOXG[k] = o; }

/* ---- cloth ---- the armies' prints at their real scale (one picture to half a metre), and the weave with small creases as relief */
const CLOTH = { rok: ['#6b6a4c', '#424b34', '#574a37', '#2b2d23', '#8d8566'], usmc: ['#9c8a66', '#7b6a4a', '#b5a47c', '#5c4c36', '#8a7a58'], enemy: ['#a4aaae', '#7c8388', '#c9cdd0', '#565d63', '#8f959a'], rusfp: ['#7a7446', '#5a5434', '#958c5c', '#3b3726', '#847a50'], enemy2: ['#5d6749', '#465038', '#7c8362', '#30372a', '#6c7455'], kpa: ['#5f5d3e', '#59573a', '#656343', '#545237', '#5d5b3d'] };
function clothTex(kind) {
  const k = 'cloth_' + kind; if (TX[k]) return TX[k]; const cols = CLOTH[kind], N = 128;
  return TX[k] = canvasTex(256, 256, (g) => { const R = mulberry32(kind.length * 977 + kind.charCodeAt(0) * 31 + kind.charCodeAt(kind.length - 1)), oct = (n) => { const a = new Float32Array(n * n).map(() => R()); return (x, y) => { x = x / N * n; y = y / N * n; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, q = (i, j) => a[((j % n + n) % n) * n + ((i % n + n) % n)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(q(x0, y0), q(x0 + 1, y0), sx), lerp(q(x0, y0 + 1), q(x0 + 1, y0 + 1), sx), sy); }; };
    const L = cols.slice(1).map((c, i) => { const a = oct(8 + i), b = oct(21 + i * 3), d = oct(64); return [c, (x, y) => a(x, y) * 0.55 + b(x, y) * 0.3 + d(x, y) * 0.22]; }), th = [0.6, 0.64, 0.7, 0.68];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let c = cols[0]; L.forEach(([q, f], i) => { if (f(x, y) > th[i]) c = q; }); g.fillStyle = c; g.fillRect(x * 2, y * 2, 2, 2); }
    g.globalAlpha = 0.05; for (let i = 0; i < 5000; i++) { g.fillStyle = R() < 0.5 ? '#000' : '#fff'; g.fillRect(R() * 256, R() * 256, 1, 2); } g.globalAlpha = 1; });
}
function clothNormal() {
  if (TX.clothN) return TX.clothN; const N = 256, R = mulberry32(5), H = new Float32Array(N * N), W = []; for (let i = 0; i < 34; i++) W.push([R() * N, R() * N, 26 + R() * 60, (R() - 0.5) * 1.5 + (R() < 0.5 ? 0 : Math.PI / 2), 3 + R() * 5, (0.5 + R()) * (R() < 0.6 ? 1 : -1), (R() - 0.5) * 0.02]); /* separate creases, each a soft ridge that dies away at its ends */
  for (const [cx, cy, l, a, w, h, bend] of W) { const c = Math.cos(a), q = Math.sin(a), rr = Math.ceil(l + w * 3); for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { const u = x * c + y * q, v = -x * q + y * c + u * u * bend * 0.5; if (Math.abs(u) > l || Math.abs(v) > w * 3) continue; const e = 1 - (u / l) ** 2; H[((Math.round(cy + y) % N + N) % N) * N + (Math.round(cx + x) % N + N) % N] += h * e * e * Math.exp(-v * v / (2 * w * w)) * 2.2; } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] += (x % 4 < 2) !== (y % 4 < 2) ? 0.07 : 0;
  return TX.clothN = canvasTex(N, N, (g) => { const im = g.createImageData(N, N), at = (x, y) => H[((y + N) % N) * N + (x + N) % N]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * 0.9, dy = (at(x, y + 1) - at(x, y - 1)) * 0.9, l = Math.hypot(dx, dy, 1), o = (y * N + x) * 4; im.data[o] = 128 - dx / l * 127; im.data[o + 1] = 128 + dy / l * 127; im.data[o + 2] = 128 + 127 / l; im.data[o + 3] = 255; } g.putImageData(im, 0, 0); }, false);
}
/* a printed cloth, or a plain one (a colour) */
function clothMat(kind) {
  const k = 'cloth' + kind; if (MATS[k]) return MATS[k]; const col = typeof kind === 'number', m = MATS[k] = new THREE.MeshStandardMaterial({ color: col ? kind : 0xffffff, map: col ? null : clothTex(kind), normalMap: clothNormal(), roughness: 0.94, metalness: 0, vertexColors: true });
  m.normalScale.set(0.7, 0.7); m.envMapIntensity = 0.55; m.userData.hgDone = true; m.userData.cloth = true; return m;
}

/* ---- helmets ---- kind: ach (low at the nape, cut up over the brow, down over the ears), pot (the old steel one, level all round).
   k0..k1: only that part of the height, pushed out: the band and the cover */
const HELMK = {}; function helmGeo(kind, k0 = 0, k1 = 1, out = 0, seg = 26) {
  const key = [kind, k0, k1, out].join('|'); if (HELMK[key]) return HELMK[key]; const pot = kind === 'pot', rx = pot ? 0.128 : 0.12, rz = pot ? 0.148 : 0.143, top = pot ? 0.29 : 0.28, cz = 0.012, rows = k1 - k0 < 0.5 ? 2 : 9, S = seg, W = S + 1, P = [], C = [], U = [], I = [];
  const edge = (a) => { const c = Math.cos(a); /* a: 0 at the brow */ return pot ? 0.142 + 0.022 * c : c > 0 ? lerp(0.112, 0.17, lfS(0.1, 0.85, c)) : lerp(0.112, 0.088, lfS(0, 0.9, -c)); };
  const L = k0 > 0 ? [] : [[-2, 0], [-1, 0]]; for (let i = 0; i <= rows; i++) L.push([0, lerp(k0, k1, i / rows)]);
  for (const [q, t] of L) for (let j = 0; j <= S; j++) { const a = Math.PI + j / S * TAU, E = edge(a), f = q ? 0 : t * Math.PI / 2, r = Math.pow(Math.cos(f), pot ? 0.8 : 0.72), fl = pot ? 0.012 * Math.exp(-t * 9) : Math.cos(a) < -0.2 ? 0.006 * Math.exp(-t * 8) : 0.002 * Math.exp(-t * 14), e = q === -2 ? -0.012 : q === -1 ? -0.004 : 0, w = r * (1 + (q ? 0 : 0.006 * Math.sin(a * 9 + t * 14) * t * (1 - t) * 2));
      P.push(-Math.sin(a) * ((rx + fl + out + e) * w), E + (top + out - E) * Math.sin(f) + (q === -2 ? 0.02 : q === -1 ? -0.002 : 0), cz - Math.cos(a) * ((rz + fl + out + e) * w)); const s = q === -2 ? 0.35 : q === -1 ? 0.7 : 0.86 + 0.14 * t; C.push(s, s, s); U.push(j / S * 1.6, (0.2 * t + (q ? 0 : 0.01)) * 2); }
  for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * W + j; I.push(a, a + W + 1, a + W, a, a + 1, a + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  { const n = g.attributes.normal; for (let i = 0; i < L.length; i++) { const a = i * W, b = a + S; for (const f of ['X', 'Y', 'Z']) { const m = (n['get' + f](a) + n['get' + f](b)) / 2; n['set' + f](a, m); n['set' + f](b, m); } } }
  g.userData.keep = true; return HELMK[key] = g;
}

/* ---------------- the head ----------------
   One sculpted skull with neck and ears; its paint (eyes, brows, lips, stubble, cropped hair) is a cell of one shared picture, so
   every head in the game is the same material: one draw a man */
const HEADR = [[-0.09, 0.062, 0.05, 0.066, 2], [-0.045, 0.054, 0.043, 0.061, 2], [-0.008, 0.052, 0.045, 0.063, 2], [0.004, 0.05, 0.064, 0.066, 2], [0.012, 0.053, 0.081, 0.068, 2.05], [0.03, 0.06, 0.086, 0.073, 2.1], [0.055, 0.0655, 0.0855, 0.08, 2.15], [0.085, 0.07, 0.085, 0.088, 2.2], [0.115, 0.0735, 0.0845, 0.095, 2.2], [0.14, 0.076, 0.086, 0.1, 2.25], [0.17, 0.0765, 0.0865, 0.101, 2.25], [0.198, 0.07, 0.077, 0.092, 2.15], [0.22, 0.054, 0.058, 0.071, 2.05], [0.234, 0.031, 0.033, 0.04, 2], [0.2405, 0.004, 0.004, 0.005, 2]];
const FCELL = 256, FATL = 2560; const faceU = (az) => { const q = Math.abs(az) / Math.PI; return 0.5 + 0.5 * Math.sign(az) * (q < 0.4167 ? q / 0.4167 * 0.8 : 0.8 + (q - 0.4167) / 0.5833 * 0.2); }, faceV = (y) => y < 0 ? (y + 0.09) / 0.09 * 0.08 : 0.08 + y / 0.2405 * 0.92;
const FACET = { n: 0, spare: 0, c: null, t: null };
function faceAtlas() { if (!FACET.t) { FACET.c = document.createElement('canvas'); FACET.c.width = FACET.c.height = FATL; const t = FACET.t = new THREE.CanvasTexture(FACET.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; } return FACET.t; }
function headMat() { if (MATS.headSkin) return MATS.headSkin; const m = MATS.headSkin = new THREE.MeshStandardMaterial({ color: 0xdfd8d2, map: faceAtlas(), roughness: 0.62, metalness: 0 }); m.envMapIntensity = 0.5; m.userData.hgDone = true; return m; }
/* paint a face into its cell (once) */
function faceCell(f) {
  if (f.cell != null) return f.cell; faceAtlas(); const N = FCELL, per = FATL / N, max = per * per; let id = FACET.n < max - 4 ? FACET.n++ : max - 4 + FACET.spare++ % 4; f.cell = id;
  const g = FACET.c.getContext('2d'); g.save(); g.translate((id % per) * N, Math.floor(id / per) * N); g.beginPath(); g.rect(0, 0, N, N); g.clip();
  const wt = f.west || 0, af = f.afr || 0; /* European features, African features: 0..1 */
  const Lg = f.long || 1, J = f.jaw || 1, X = (x, r = 0.082) => faceU(Math.atan2(x, r)) * N, Y = (y) => (1 - faceV(y)) * N, D = 180 / Math.PI, A = (deg) => faceU(deg / D) * N;
  const sk = new THREE.Color(f.skin), css = (c, a = 1) => { const q = new THREE.Color(c); return `rgba(${Math.round(Math.pow(q.r, 1 / 2.2) * 255)},${Math.round(Math.pow(q.g, 1 / 2.2) * 255)},${Math.round(Math.pow(q.b, 1 / 2.2) * 255)},${a})`; }, mul = (k, c = 0x000000) => sk.clone().lerp(new THREE.Color(c), k), R = mulberry32(id * 77 + 5);
  const soft = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, css(col, a)); q.addColorStop(0.5, css(col, a * 0.6)); q.addColorStop(1, css(col, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  g.fillStyle = css(sk); g.fillRect(0, 0, N, N); for (let i = 0; i < 260; i++) soft(R() * N, R() * N, 3 + R() * 9, 3 + R() * 9, R() < 0.5 ? mul(0.25) : mul(0.2, 0xffc8a8), 0.09);
  for (const s of [-1, 1]) { soft(X(s * 0.045), Y(0.098), 22, 18, 0xb0482e, (f.fem ? 0.16 : 0.12) + 0.1 * wt * (1 - af)); soft(X(s * 0.032), Y(0.131), 22, 15, mul(0.75, 0x2a1008), 0.36); soft(X(s * 0.016), Y(0.118), 7, 20, mul(0.7, 0x3a180c), 0.26); soft(X(s * 0.06), Y(0.06), 22, 26, mul(0.7, 0x2a140c), 0.2); }
  soft(X(0), Y(0.19), 60, 26, 0xffe0c4, 0.1); soft(X(0), Y(0.093), 8, 7, 0xffd8c0, 0.18 - 0.1 * af); if (wt > 0.5 && !af) { soft(X(0), Y(0.09), 11, 9, 0xc0563a, 0.13); for (const s of [-1, 1]) soft(X(s * 0.017), Y(0.137), 7, 9, mul(0.7, 0x2a1008), 0.34); } soft(X(0), Y(0.0815), 17, 4.5, mul(0.8, 0x200c08), 0.55); soft(X(0), Y(0.043), 20, 5, mul(0.7, 0x2a1008), 0.32); { const q = g.createLinearGradient(0, Y(0.014), 0, N); q.addColorStop(0, css(mul(0.6), 0)); q.addColorStop(0.35, css(mul(0.75, 0x1a0a06), 0.5)); q.addColorStop(1, css(mul(0.75, 0x1a0a06), 0.6)); g.fillStyle = q; g.fillRect(0, Y(0.014), N, N); }
  // cropped hair at the sides, the back and over the brow (what a helmet or a hair style leaves showing)
  const hr = f.hairC || 0x161311, hair = (a) => { const q = Math.abs(a); return q < 62 ? 0.186 + 0.008 * Math.cos(a / 14) : q < 74 ? lerp(0.186, 0.15, (q - 62) / 12) : q < 82 ? lerp(0.15, 0.092, (q - 74) / 8) : q < 90 ? 0.092 + (q - 82) / 8 * 0.06 : q < 108 ? 0.152 : lerp(0.15, 0.036, lfS(108, 128, q)); };
  g.lineWidth = 1.1; for (let i = 0; i < 5200; i++) { const a = (R() * 2 - 1) * 180, y0 = hair(a), y = y0 - 0.006 + (0.25 - y0) * R(); const e = clamp((y - y0 + 0.006) / 0.012, 0.1, 1); g.strokeStyle = css(R() < 0.25 ? mul(0.55, hr) : hr, 0.55 * e); const x = A(a), yy = Y(y); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + (R() - 0.5) * 3, yy + 3 + R() * 4); g.stroke(); }
  // stubble or a beard, a moustache
  const st = f.beard ? 1 : (f.stub || 0); if (st > 0.05) { const c = f.stubC || 0x1a1612; soft(X(0), Y(0.03), 78 * J, 30, c, 0.22 * st); for (let i = 0; i < 2600 * st; i++) { const a = (R() * 2 - 1) * 84, q = Math.abs(a), lim = q < 20 ? (Math.abs(a) < 13 && R() < 0.5 ? 0.078 : 0.05) : lerp(0.05, 0.095, (q - 20) / 64), y = R() * lim + 0.004; if (q < 14 && y > 0.05 && y < 0.07) continue; g.fillStyle = css(c, f.beard ? 0.6 : 0.4); g.fillRect(A(a), Y(y), 1.2, f.beard ? 3 : 1.4); } }
  if (f.mus) { g.lineWidth = 1; for (let i = 0; i < 420; i++) { const x = (R() + R() - 1) * 0.036, y = 0.0785 - Math.abs(x) * 0.13 - R() * 0.0045; g.strokeStyle = css(R() < 0.3 ? mul(0.6, f.musC || hr) : f.musC || hr, 0.55); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x * 1.07), Y(y - 0.0032 - R() * 0.0018)); g.stroke(); } }
  // lips
  { const L = f.lipC || new THREE.Color(f.skin).lerp(new THREE.Color(0x7c2f28), f.fem ? 0.6 : 0.42).getHex(), w = f.fem ? 0.021 : 0.0235 + 0.002 * af, ym = 0.0605, lk = 1 + 0.4 * af - 0.22 * wt * (1 - af); g.fillStyle = css(new THREE.Color(L).multiplyScalar(0.8), 0.85); g.beginPath(); g.moveTo(X(-w), Y(ym)); g.quadraticCurveTo(X(-w * 0.45), Y(ym + 0.0085 * lk), X(0), Y(ym + 0.0055 * lk)); g.quadraticCurveTo(X(w * 0.45), Y(ym + 0.0085 * lk), X(w), Y(ym)); g.closePath(); g.fill();
    g.fillStyle = css(L, 0.8); g.beginPath(); g.moveTo(X(-w), Y(ym)); g.quadraticCurveTo(X(0), Y(ym - 0.0185 * lk), X(w), Y(ym)); g.fill(); soft(X(0), Y(ym - 0.0045), 8, 2.5, 0xffd0c0, 0.25); g.strokeStyle = css(0x2a0f0c, 0.85); g.lineWidth = 1.3; g.beginPath(); g.moveTo(X(-w * 1.05), Y(ym - 0.0008)); g.quadraticCurveTo(X(0), Y(ym + 0.0012), X(w * 1.05), Y(ym - 0.0008)); g.stroke(); }
  // eyes: the white, the iris, the lids and the crease; lashes; the brows hair by hair
  for (const s of [-1, 1]) { const cx = X(s * 0.0318), cy = Y(0.1312), w = X(s * 0.0465) - cx, op = (f.fem ? 6 : 5) + 1.1 * Math.max(wt, af * 0.9), tl = lerp(f.fem ? 1.5 : 1, -0.5, wt), ic = lerp(1.6, 0.7, Math.max(wt, af)); /* w: signed towards the temple */ const lid = () => { g.beginPath(); g.moveTo(cx - w, cy + ic); g.quadraticCurveTo(cx - w * 0.2, cy - op * 1.6, cx + w, cy - tl); g.quadraticCurveTo(cx + w * 0.1, cy + op * 1.15, cx - w, cy + ic); g.closePath(); };
    g.save(); lid(); g.fillStyle = '#d8d0c6'; g.fill(); g.clip(); soft(cx, cy - 4, Math.abs(w), 5, 0x1a0c08, 0.5); g.fillStyle = css(f.eyeC || 0x1a0c06); g.beginPath(); g.arc(cx, cy - 0.6, 4.7, 0, TAU); g.fill(); if (f.eyeC) { g.strokeStyle = 'rgba(14,12,12,.75)'; g.lineWidth = 1.1; g.stroke(); } g.fillStyle = '#050403'; g.beginPath(); g.arc(cx, cy - 0.6, 2.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(cx - 2.4, cy - 3, 1.7, 1.7); g.restore();
    g.strokeStyle = css(0x120806, 0.92); g.lineWidth = f.fem ? 2.2 : 1.7; g.beginPath(); g.moveTo(cx - w, cy + ic); g.quadraticCurveTo(cx - w * 0.2, cy - op * 1.6, cx + w * 1.06, cy - tl - 0.4); g.stroke(); g.strokeStyle = css(mul(0.6, 0x3a120a), 0.6); g.lineWidth = 1; g.beginPath(); g.moveTo(cx - w * 0.8, cy + 3); g.quadraticCurveTo(cx + w * 0.1, cy + op * 1.2, cx + w, cy); g.stroke(); g.beginPath(); g.moveTo(cx - w * 0.8, cy - 3.6); g.quadraticCurveTo(cx, cy - op * 2.1, cx + w * 1.1, cy - 4); g.stroke(); if (wt || af) { const q = Math.max(wt, af); g.strokeStyle = css(mul(0.65, 0x32120a), 0.62 * q); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - w * 0.92, cy - 4.2); g.quadraticCurveTo(cx, cy - op * 2.35 - 1.6, cx + w * 1.15, cy - 2.6); g.stroke(); soft(cx, cy - 11, 13, 4.5, mul(0.65, 0x32140a), 0.3 * q); } soft(cx, cy + 9, 14, 5, mul(0.6, 0x3a1810), f.age ? 0.5 : 0.24);
    const bk = f.brow || 1, ba = f.browA || 0.05; g.lineWidth = 1.25; for (let i = 0; i < 120 * bk; i++) { const t = R(), bx = s * lerp(0.0125, 0.052, t), by = 0.1475 + Math.sin(t * 2.6) * 0.0048 + (t - 0.35) * ba * 0.03 + (R() - 0.5) * 0.0062 * Math.min(1.25, bk) * (1 - t * 0.6); g.strokeStyle = css(f.browC || hr, 0.72); g.beginPath(); g.moveTo(X(bx), Y(by)); g.lineTo(X(bx + s * 0.004), Y(by + 0.0018 - t * 0.003)); g.stroke(); }
    soft(X(s * 0.0085), Y(0.0845), 3.4, 2.4, 0x1a0806, 0.85); g.strokeStyle = css(mul(0.6, 0x3a1a10), f.age ? 0.42 : 0.16); g.lineWidth = f.age ? 1.6 : 2.4; g.beginPath(); g.moveTo(X(s * 0.018), Y(0.087)); g.quadraticCurveTo(X(s * 0.03), Y(0.075), X(s * 0.032), Y(0.058)); g.stroke(); if (f.age) { g.lineWidth = 1; for (const q of [0, 1, 2]) { g.beginPath(); g.moveTo(X(s * 0.052), Y(0.13 + q * 0.003)); g.lineTo(X(s * 0.064), Y(0.124 + q * 0.007)); g.stroke(); } } }
  if (f.age) { g.strokeStyle = css(mul(0.6, 0x3a1a10), 0.3); g.lineWidth = 1.2; for (const y of [0.166, 0.174]) { g.beginPath(); g.moveTo(X(-0.04), Y(y)); g.quadraticCurveTo(X(0), Y(y + 0.004), X(0.04), Y(y)); g.stroke(); } }
  if (f.scar) { g.strokeStyle = css(0xe0a898, 0.95); g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(0.044), Y(0.126)); g.quadraticCurveTo(X(0.053), Y(0.106), X(0.05), Y(0.082)); g.stroke(); g.strokeStyle = css(0x7a3a30, 0.5); g.lineWidth = 0.9; g.stroke(); }
  g.restore(); FACET.t.needsUpdate = true; return id;
}
/* hairstyles for the bare-headed: [thickness on top, at the sides, how far down at (|degrees|)] */
const HAIRS = {
  crop: { t: 0.009, s: 0.004, y: (q) => q < 60 ? 0.19 : q < 80 ? lerp(0.19, 0.14, (q - 60) / 20) : q < 108 ? 0.15 : lerp(0.15, 0.04, lfS(108, 130, q)) },
  part: { t: 0.02, s: 0.009, y: (q, a) => q < 58 ? 0.178 + 0.012 * Math.sin((a + 40) / 30) : q < 80 ? lerp(0.178, 0.11, (q - 58) / 22) : q < 106 ? 0.147 : lerp(0.147, 0.025, lfS(106, 126, q)) },
  fringe: { t: 0.016, s: 0.009, y: (q) => q < 55 ? 0.16 + 0.004 * Math.cos(q / 5) : q < 80 ? lerp(0.16, 0.1, (q - 55) / 25) : q < 104 ? 0.14 : lerp(0.14, 0.0, lfS(104, 122, q)) },
  bob: { t: 0.016, s: 0.012, y: (q, a) => q < 50 ? 0.166 + 0.006 * Math.cos((a - 14) / 18) : lerp(0.168, 0.004, lfS(50, 66, q)) },
  long: { t: 0.015, s: 0.013, y: (q, a) => q < 48 ? 0.178 + 0.007 * Math.cos((a + 18) / 20) : lerp(0.172, -0.1, lfS(48, 68, q)) },
  back: { t: 0.012, s: 0.007, y: (q) => q < 56 ? 0.187 : q < 80 ? lerp(0.187, 0.12, (q - 56) / 24) : q < 104 ? 0.15 : lerp(0.15, 0.02, lfS(104, 124, q)) },
};
/* the head a man has at a distance: some 500 triangles, its brows, eyes, mouth and hair only shades in the vertices (it is in his body's one draw);
   a little smaller than any sculpted head, which covers it close up. bare: nothing on his head */
const FARH = {}; function farHeadGeo(bare) {
  const k = bare ? 'b' : 'h'; if (FARH[k]) return FARH[k]; const g = headGeo({ skin: 0xffffff, cell: 0, nose: 0.75 }, null, 'far'), p = g.attributes.position, C = new Float32Array(p.count * 3), hr = [0.05, 0.04, 0.035], G2 = (a, b, c, d) => Math.exp(-(a * a) / (2 * b * b) - (c * c) / (2 * d * d));
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.abs(Math.atan2(x, -z)) * 180 / Math.PI, ax = Math.abs(x), y0 = q < 62 ? 0.19 : q < 82 ? lerp(0.19, 0.14, (q - 62) / 20) : q < 108 ? 0.15 : lerp(0.15, 0.04, lfS(108, 128, q)), h = lfS(y0 - 0.006, y0 + 0.006, y), f = z < 0 ? 1 - 0.75 * G2(ax - 0.031, 0.013, y - 0.134, 0.009) - 0.3 * G2(x, 0.02, y - 0.06, 0.006) : 1, c = f * (y < 0.01 ? 0.7 : 1);
    for (let j = 0; j < 3; j++) C[i * 3 + j] = lerp(c, hr[j], h); const n = lfS(0.15, 0.06, y); /* the jaw narrow enough for the slightest face */ p.setXYZ(i, x * (0.945 - n * 0.13), 0.12 + (y - 0.12) * 0.93, z * (z < 0 ? 0.935 - n * 0.05 : 0.955)); }
  if (bare) for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.17) p.setXYZ(i, p.getX(i) * 1.04, p.getY(i) + 0.004, p.getZ(i) * 1.04);
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.userData.keep = true; return FARH[k] = g; }
/* the skull of a face (or, hair given, its hair as a shell over it) */
function headGeo(f, style = null, raw = false) {
  const J = f.jaw || 1, Lg = f.long || 1, nz = f.nose || 1, ck = f.cheek || 1, wt = f.west || 0, af = f.afr || 0, fem = f.fem ? 1 : 0, S = raw === 'far' ? 18 : raw ? 28 : 46, W = S + 1, Rr = lfRings(HEADR.map((r) => [r[0], 0, 0, r[1], r[2], r[3], r[4]]), raw === 'far' ? 1 : raw ? 2 : 3), H = style && HAIRS[style], id = H ? 0 : faceCell(f), per = FATL / FCELL, P = [], U = [], I = [], C = [];
  const G2 = (dx, sx, dy, sy) => Math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy)), yOf = (y) => 0.13 + (y - 0.13) * (y < 0.13 ? Lg : 1) + (y < -0.01 ? (y + 0.01) * (1 - Lg) : 0);
  for (const r of Rr) for (let j = 0; j <= S; j++) { const t = j / S * 2 - 1, az = Math.PI * (0.45 * t + 0.55 * t * t * t), s = Math.sin(az), c = Math.cos(az), e = 2 / r[6], y = r[0], jw = lerp(J * (1 - 0.05 * fem), 1, lfS(0.05, 0.12, y)) * (y < 0 ? 1 / J : 1);
      let x = Math.sign(s) * Math.pow(Math.abs(s), e) * r[3] * (y < 0 ? lerp(1, 0.9, fem) : jw), z = -Math.sign(c) * Math.pow(Math.abs(c), e) * (c > 0 ? r[4] : r[5]); const u = faceU(az), dg = Math.abs(az) * 180 / Math.PI;
      if (c > 0.15 && y > 0) { const ax = Math.abs(x); let d = 0; const nk = lfS(0.144, 0.094, y), nw = lerp(0.0062 - 0.0005 * wt + 0.001 * af, 0.0092 - 0.0012 * wt + 0.0032 * af, nk);
        d += lerp(0.003 + 0.0055 * wt, 0.021 * nz * (1 - 0.18 * fem) * (1 + 0.12 * wt - 0.14 * af), nk) * lfS(0.0795, 0.0885, y) * lfS(0.158 + 0.005 * wt, 0.138 + 0.006 * wt, y) * Math.exp(-(x * x) / (2 * nw * nw)); d += 0.0075 * nz * (1 + 0.25 * af) * G2(ax - 0.0125 + 0.0012 * wt - 0.0034 * af, 0.0046, y - 0.0885, 0.0052);
        d += 0.0042 * (1 - 0.6 * fem) * (1 + 0.8 * wt + 0.3 * af) * G2(ax - 0.026, 0.02, y - 0.151, 0.0065); d -= 0.0095 * (1 + 0.32 * wt) * G2(ax - 0.031, 0.0125, y - 0.1315, 0.0088); d += 0.0058 * G2(ax - 0.032, 0.0082, y - 0.131, 0.0055); d += 0.0042 * ck * G2(ax - 0.047, 0.014, y - 0.102, 0.013); d -= 0.003 * G2(ax - 0.05, 0.012, y - 0.066, 0.014);
        d += (1 + 0.65 * af - 0.2 * wt) * (0.0052 * G2(x, 0.0155, y - 0.0665, 0.0036) + 0.006 * G2(x, 0.0145, y - 0.0545, 0.0042)) - 0.0022 * G2(x, 0.018, y - 0.0605, 0.0016); d -= 0.0042 * G2(x, 0.017, y - 0.0435, 0.0055); d += 0.0045 * (1 + 0.45 * wt) * G2(x, 0.013 * J, y - 0.027, 0.0085); z -= d; } x *= 1 - 0.025 * wt * (y > 0 ? 1 : 0.5);
      let yy = yOf(y); if (H) { const a = az * 180 / Math.PI, y0 = H.y(dg, a), m = lfS(y0 - 0.005, y0 + 0.01, y), top = lfS(0.13, 0.21, y), th = lerp(H.s, H.t, top) * (1 + 0.14 * Math.sin(az * 19 + y * 30) + 0.1 * Math.sin(az * 31)) * (y < 0.02 ? 1 + (0.02 - y) * 6 : 1), k = lerp(-0.014, th, m), l = Math.hypot(x, z, 0.02); const rr = 1 + k / l; x *= rr; z = z * rr + (H === HAIRS.long && y < 0.05 ? (0.05 - y) * 0.12 : 0); yy += k * top; const q = (0.72 + 0.28 * lfS(0.0, 0.2, y)) * (1 + 0.16 * Math.sin(az * 47 + y * 12)); C.push(q, q, q); }
      P.push(x, yy, z); U.push((id % per + 0.006 + 0.988 * u) / per, 1 - (Math.floor(id / per) + 0.006 + 0.988 * (1 - faceV(y))) / per); }
  for (let i = 0; i < Rr.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * W + j; I.push(a, a + W, a + W + 1, a, a + W + 1, a + 1); }
  const seam = (g) => { const n = g.attributes.normal; for (let i = 0; i < Rr.length; i++) { const a = i * W, b = a + S; for (const q of ['X', 'Y', 'Z']) { const m = (n['get' + q](a) + n['get' + q](b)) / 2; n['set' + q](a, m); n['set' + q](b, m); } } };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); seam(g); if (H) { g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; } g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  /* the ears: a shell with a rolled rim, painted from the skin beside them */
  const n0 = g.attributes.position.count, EP = [...g.attributes.position.array], EN = [...g.attributes.normal.array], EU = [...U], EI = I.slice(); let n = n0; const uu = (id % per + faceU(1.5)) / per, vv = (y) => 1 - (Math.floor(id / per) + 1 - faceV(y)) / per;
  for (const sx of [-1, 1]) { const e = new THREE.SphereGeometry(1, raw ? 6 : 10, raw ? 5 : 8), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * sx, b = p.getY(i), d = p.getZ(i), q = Math.hypot(b, d), dent = a > 0 ? -0.55 * Math.exp(-((q - 0.25) ** 2) * 7) : 0; p.setXYZ(i, sx * (0.0775 - 0.0016 * wt + (a + dent) * 0.0085 + (d + 1) * 0.0045), yOf(0.116) + b * 0.029 * (1 - 0.12 * d), 0.012 + d * 0.0165 - b * -0.004); } e.computeVertexNormals(); for (let i = 0; i < p.count; i++) { EP.push(p.getX(i), p.getY(i), p.getZ(i)); EN.push(sx * e.attributes.normal.getX(i), sx * e.attributes.normal.getY(i), sx * e.attributes.normal.getZ(i)); EU.push(uu, vv(0.105)); } const ix = e.index.array; for (let i = 0; i < ix.length; i += 3) sx > 0 ? EI.push(n + ix[i], n + ix[i + 1], n + ix[i + 2]) : EI.push(n + ix[i], n + ix[i + 2], n + ix[i + 1]); n += p.count; e.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(EP, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(EN, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(EU, 2)); o.setIndex(EI); g.dispose(); return o;
}
