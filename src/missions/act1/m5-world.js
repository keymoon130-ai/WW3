/* ================= 「철의 겨울」 map: the pass above Musan =================
   North is -z and they come from there, down a long slope. The mountain stands to the west (it is what comes down later), the mine is in the
   foot of the eastern hill. Two trench lines and the zigzag between them are really dug: a grid of 0.8 m tiles, each open one with its own
   floor. The walls lean, are boarded, and a section can fall in (fwCave): the floor comes up, the lips come down, the timber goes with them.
     z 0      the first line, bays with a fire step            z 5..44  the communication trench
     z 44     the second line, the dugout south of it          (15, 58) the way up out of it → the mine at (70, 196) */
const FW = { C: 0.8, x0: -44, z0: -12, n: 110, D: 1.75, SEC: 24, L2: 22, mine: [71, 196], tunnel: [71, 92, 193.6, 198.4], U: null };
/* the communication trench as a line, for how far along it we are and what has fallen in behind us */
const FW_CT = [[3.6, 3.2], [3.6, 15.2], [10.0, 15.2], [10.0, 27.2], [2.0, 27.2], [2.0, 38.4], [8.4, 38.4], [8.4, 44.8]];
const fwLen = (() => { const L = [0]; for (let i = 1; i < FW_CT.length; i++) L.push(L[i - 1] + Math.hypot(FW_CT[i][0] - FW_CT[i - 1][0], FW_CT[i][1] - FW_CT[i - 1][1])); return L; })();
function fwAlong(x, z) { let best = 1e9, s = 0; for (let i = 0; i < FW_CT.length - 1; i++) { const [ax, az] = FW_CT[i], [bx, bz] = FW_CT[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < best) { best = d; s = fwLen[i] + t * Math.sqrt(L2); } } return [s, best]; }
function fwPoint(s) { let i = 0; while (i < FW_CT.length - 2 && fwLen[i + 1] < s) i++; const t = clamp((s - fwLen[i]) / (fwLen[i + 1] - fwLen[i]), 0, 1); return [lerp(FW_CT[i][0], FW_CT[i + 1][0], t), lerp(FW_CT[i][1], FW_CT[i + 1][1], t)]; }

/* ---- the lie of the land ---- */
const fwR = (x, z) => rgN(x, z);
function fwHill(x, z) {
  const calm = smooth(clamp((Math.max(Math.abs(x) - 46, -z - 14, z - 78) + 8) / 30, 0, 1));
  let y = (fwR(x / 34, z / 34) - 0.5) * 2.2 * calm + (fwR(x / 11 + 9, z / 11) - 0.5) * 0.5 * calm;
  { const w = clamp((-x - 64 - Math.sin(z * 0.013) * 10) / 285, 0, 1), f = Math.pow(smooth(w), 1.08); y += f * 214 + Math.sin(w * Math.PI) * ((fwR(x / 70 + 3, z / 46) - 0.5) * 34 + (fwR(x / 26, z / 20 + 5) - 0.5) * 12); if (x < -352) y -= Math.min(26, (-352 - x) * 0.45); }
  { const e = clamp((x - 84) / 190, 0, 1); y += smooth(e) * 74 + Math.sin(e * Math.PI) * (fwR(x / 40, z / 40 + 20) - 0.5) * 20; }
  { const b = Math.exp(-(((z - 196) / 30) ** 2)); y += b * (smooth(clamp((x - 72) / 4, 0, 1)) * 7.4 + smooth(clamp((x - 76) / 26, 0, 1)) * 13); }
  { const n = clamp((-z - 20) / 135, 0, 1); y += smooth(n) * 19 * (1 - smooth(clamp((-x - 60) / 120, 0, 1))); if (z < -190) y += smooth(clamp((-z - 190) / 260, 0, 1)) * 70; }
  if (z > 250) y += smooth(clamp((z - 250) / 220, 0, 1)) * 66;
  { const m = clamp((76 - x) / 4, 0, 1) * Math.exp(-((Math.max(0, 66 - x) / 16) ** 2) - ((Math.max(0, Math.abs(z - 196) - 6) / 9) ** 2)); y = lerp(y, 0.4, m * 0.97); }
  return y;
}
/* ---- the ground's paint: wind-packed snow, thrown earth round the digging, rock where it is too steep for snow to lie.
   uv is metres (walls: along and up). aD how much earth, aS how dark, aK which section, aT where it ends up when that section falls in ---- */
function fwGroundMat() {
  FW.U = FW.U || { uK: { value: new Array(FW.SEC).fill(0) }, uCrack: { value: 0 } };
  return MATS.fwGround || (MATS.fwGround = shaderPatch(new THREE.MeshStandardMaterial({ map: tdSoil(), roughness: 1 }), (s) => { s.uniforms.uK = FW.U.uK;
    s.vertexShader = `attribute float aD; attribute float aS; attribute float aK; attribute vec3 aT; uniform float uK[${FW.SEC}]; varying vec3 vFw; varying vec2 vFq; varying vec3 vFn; varying vec2 vFa;\n` + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position); { float k = uK[int(aK + 0.5)]; if (k > 0.0) { float h = fract(sin(dot(floor(aT.xz * 1.25 + 0.5), vec2(12.9, 78.2))) * 43758.5); float q = clamp(k * 1.7 - h * 0.7, 0.0, 1.0); transformed = mix(position, aT, q * q * (3.0 - 2.0 * q)); } } vFw = transformed; vFq = uv; vFn = normal; vFa = vec2(aD, aS);`);
    s.fragmentShader = `varying vec3 vFw; varying vec2 vFq; varying vec3 vFn; varying vec2 vFa;
float fh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137) + 0.07); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float fn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }
` + s.fragmentShader.replace('#include <map_fragment>', `vec2 q_ = vFq; vec3 a_ = texture2D(map, q_ * 0.21).rgb, b_ = texture2D(map, q_.yx * 0.057 + 0.3).rgb; float n1 = fn(q_ * 0.09), n2 = fn(q_ * 0.45 + 7.0), n3 = fn(q_ * 1.9), n4 = fn(q_ * 7.0); float up_ = normalize(vFn).y;
  float wind_ = fn(vec2(q_.x * 0.35 + q_.y * 0.1, q_.y * 1.6 - q_.x * 0.2)), rock = smoothstep(0.70, 0.60, up_ + (n1 - 0.5) * 0.12 + (n2 - 0.5) * 0.08) * step(8.0, vFw.y + 6.0 * n1);
  vec3 snow = mix(vec3(0.70, 0.75, 0.83), vec3(0.86, 0.88, 0.91), 0.55 * wind_ + 0.3 * n3 + 0.15 * n4) * (0.92 + 0.1 * n1);
  a_ = mix(vec3(dot(a_, vec3(0.34))), a_, 0.7); vec3 soil = a_ * (1.25 + b_ * 2.4) * vec3(0.95, 0.86, 0.79); soil = mix(soil, vec3(0.62, 0.67, 0.75), 0.62 * smoothstep(0.55, 0.8, n2 * 0.6 + n3 * 0.5) * smoothstep(0.75, 0.95, up_)); vec3 stone = vec3(0.20, 0.205, 0.22) * (0.55 + 0.6 * n2 + 0.35 * n3) * (0.8 + 0.4 * fn(vec2(q_.x * 0.12, vFw.y * 0.55)));
  float d_ = vFa.x, k_ = smoothstep(0.42, 0.58, d_ + (n2 * 0.34 + n3 * 0.36 + n4 * 0.16 - 0.43) * (1.0 - abs(d_ - 0.5) * 0.7));
  vec3 c_ = mix(snow, soil, k_); c_ = mix(c_, stone, rock * (1.0 - k_)); diffuseColor.rgb *= c_ * vFa.y;`); }, 'fwGround2')); }
function fwSetGeo(g, L) { g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); g.setAttribute('aD', new THREE.Float32BufferAttribute(L.d, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(L.s, 1)); g.setAttribute('aK', new THREE.Float32BufferAttribute(L.k, 1)); g.setAttribute('aT', new THREE.Float32BufferAttribute(L.t, 3)); g.setIndex(L.i); g.computeVertexNormals(); return g; }

/* ---- the digging ---- */
function fwDig() {
  const n = FW.n, t = FW.t = new Float32Array(n * n).fill(99), sec = FW.sec = new Int8Array(n * n).fill(-1), D = -FW.D;
  const dig = (i0, i1, j0, j1, y = D, s = 0) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * n + i; if (t[q] === 99 || y < t[q]) t[q] = y; if (sec[q] < 0) sec[q] = s; } };
  const step = (i0, i1, j) => { for (let i = i0; i <= i1; i++) { const q = j * n + i; if (t[q] === 99) { t[q] = -1.16; sec[q] = 0; } } };
  /* the first line: bays forward, traverses back */
  dig(6, 20, 15, 16); dig(19, 20, 15, 21); dig(19, 31, 20, 21); dig(30, 31, 15, 21); dig(30, 43, 15, 16); dig(42, 43, 15, 21); dig(42, 53, 20, 21); dig(52, 53, 15, 21); dig(52, 66, 15, 16); dig(65, 66, 15, 21); dig(65, 76, 20, 21); dig(75, 76, 15, 21); dig(75, 89, 15, 16); dig(88, 89, 15, 21); dig(88, 101, 20, 21);
  step(8, 17, 14); step(33, 40, 14); step(54, 64, 14); step(77, 86, 14);
  /* the way back */
  const ct = (i0, i1, j0, j1) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const s = fwAlong(FW.x0 + (i + 0.5) * FW.C, FW.z0 + (j + 0.5) * FW.C)[0]; dig(i, i, j, j, D, 1 + Math.min(20, Math.floor(s / 3.6))); } };
  ct(59, 60, 17, 34); ct(59, 68, 33, 34); ct(67, 68, 33, 49); ct(57, 68, 48, 49); ct(57, 58, 48, 63); ct(57, 66, 62, 63); ct(65, 66, 62, 69);
  /* a low sap dug round the last leg, roofed with boards: the only way when the trench ahead is gone */
  dig(69, 70, 37, 37, D, 21); dig(71, 71, 37, 46, D, 21); dig(69, 70, 46, 46, D, 21);
  /* the second line, the dugout and its two ways in, the ramp up */
  const s2 = FW.L2; dig(44, 74, 70, 71, D, s2); dig(44, 45, 70, 76, D, s2); dig(34, 45, 75, 76, D, s2); dig(73, 74, 70, 78, D, s2); dig(73, 86, 74, 75, D, s2);
  for (let i = 46; i <= 72; i++) if (i < 64 || i > 67) { const q = 69 * n + i; if (t[q] === 99) { t[q] = -1.16; sec[q] = s2; } }
  dig(60, 61, 72, 72, -2.05, s2); dig(60, 61, 73, 73, -2.35, s2); dig(54, 66, 74, 81, -2.65, s2); dig(67, 69, 77, 78, -2.35, s2); dig(70, 72, 77, 78, -2.05, s2);
  for (let j = 79; j <= 87; j++) dig(73, 74, j, j, D + (j - 78) * 0.19, s2);
}
/* every closed tile's distance (tiles) to the nearest open one, and the lip the spoil makes round the digging */
function fwLips() {
  const n = FW.n, t = FW.t, d = FW.dist = new Uint8Array(n * n).fill(9), own = FW.own = new Int8Array(n * n).fill(23);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (t[j * n + i] === 99) continue; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= n || z >= n) continue; const q = Math.round(Math.hypot(a, b)); if (q < d[z * n + x]) { d[z * n + x] = q; own[z * n + x] = FW.sec[j * n + i]; } } }
  const N = n + 1, H = FW.H = new Float32Array(N * N), D = FW.Dt = new Float32Array(N * N), lip = [0.16, 0.24, 0.3, 0.2, 0.08, 0];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { let m = 9; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= n || z >= n) continue; const q = z * n + x; m = Math.min(m, t[q] === 99 ? d[q] : 1); }
    const x = FW.x0 + i * FW.C, z = FW.z0 + j * FW.C, e = Math.min(1, Math.min(i, j, n - i, n - j) / 6), y0 = FW.coarse(x, z), mr = Math.min(m, 5);
    H[j * N + i] = y0 + e * (lip[mr] * (0.75 + 0.5 * fwR(x * 0.7, z * 0.7)) + (fwR(x / 3.1, z / 3.1) - 0.5) * 0.22 + (fwR(x / 1.1 + 40, z / 1.1) - 0.5) * 0.09); D[j * N + i] = m <= 1 ? 0.95 : m === 2 ? 0.8 : m === 3 ? 0.58 : m === 4 ? 0.36 : m === 5 ? 0.2 : 0.04; }
}
const fwK = (s) => { const k = FW.U.uK.value[s] || 0; return k <= 0 ? 0 : smooth(clamp(k * 1.35 - 0.3, 0, 1)); };
/* the surface as if nothing were dug (armour drives on this) */
function fwTop(x, z) { const n = FW.n, u = (x - FW.x0) / FW.C, v = (z - FW.z0) / FW.C; if (u < 0 || v < 0 || u >= n || v >= n) return FW.coarse(x, z); const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, N = n + 1, H = FW.H, q = j * N + i; return lerp(lerp(H[q], H[q + 1], a), lerp(H[q + N], H[q + N + 1], a), b); }
const fwHeap = (x, z) => -0.62 + (fwR(x * 0.9 + 3, z * 0.9) - 0.5) * 0.6;
function fwGround(x, z) {
  if (x > 500) return fwMineOpen(x, z) ? 0 : FW.coarse2(x, z);
  const T = FW.tunnel; if (x > T[0] - 0.5 && x < T[1] && z > T[2] - 0.6 && z < T[3] + 0.6) return FW.mineY;
  const n = FW.n, i = Math.floor((x - FW.x0) / FW.C), j = Math.floor((z - FW.z0) / FW.C); if (i < 0 || j < 0 || i >= n || j >= n) return FW.coarse(x, z);
  const q = j * n + i, f = FW.t[q]; if (f === 99) { const y = fwTop(x, z), k = FW.dist[q] < 4 ? fwK(FW.own[q]) : 0; return k > 0 ? y - k * 0.42 * (1 - FW.dist[q] / 4) : y; }
  const k = fwK(FW.sec[q]); return k > 0 ? lerp(f, fwHeap(x, z), k) : f;
}
/* 0 to 5: how much of a man standing here is over ground nobody has dug (G.keepIn: the walls hold him wherever his feet are) */
function fwOut(x, z) { if (x > 500 || !FW.t) return 0; let k = 0; const T = FW.tunnel, n = FW.n; for (const [a, b] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { const u = x + a, v = z + b; if (u > T[0] - 0.5 && u < T[1] && v > T[2] - 0.6 && v < T[3] + 0.6) continue; const i = Math.floor((u - FW.x0) / FW.C), j = Math.floor((v - FW.z0) / FW.C); if (i < 0 || j < 0 || i >= n || j >= n || FW.t[j * n + i] === 99) k += a || b ? 1 : 9; } return Math.min(k, 9); }
/* the mesh of it all, one piece, and the pushing walls: thin boxes along every edge of the digging */
function fwMesh() {
  const n = FW.n, N = n + 1, t = FW.t, C = FW.C, L = { p: [], u: [], d: [], s: [], k: [], t: [], i: [] }, open = (i, j) => i >= 0 && j >= 0 && i < n && j < n && t[j * n + i] !== 99;
  /* one section and one drop to a corner, whoever's tile asks: with a value to each tile the ground tore open along every tile edge as a section fell */
  const kc = [], dc = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { let k = 99, m = 9, op = 0; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= n || z >= n) continue; const q = z * n + x; if (t[q] !== 99) { k = Math.min(k, FW.sec[q]); op = 1; } m = Math.min(m, FW.dist[q]); } if (!op) for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= n || z >= n) continue; const q = z * n + x; if (FW.dist[q] < 4) k = Math.min(k, FW.own[q]); } kc.push(k === 99 ? 23 : k); dc.push(op ? 0.42 : m < 4 ? 0.42 * (1 - m / 4) : 0); }
  const cor = []; /* where the lip's corner stands: pushed back from the hole */
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { let ax = 0, az = 0, o = 0; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (open(i + a, j + b)) { ax += a + 0.5; az += b + 0.5; o++; } const x = FW.x0 + i * C, z = FW.z0 + j * C; let px = 0, pz = 0; if (o && o < 4) { const l = Math.hypot(ax, az) || 1, r = 0.1 + 0.16 * fwR(x * 2.3, z * 2.3); px = -ax / l * r; pz = -az / l * r; } cor.push([x + px, FW.H[j * N + i], z + pz]); }
  const v = (x, y, z, uu, uv, d, s, k, tx, ty, tz) => { L.p.push(x, y, z); L.u.push(uu, uv); L.d.push(d); L.s.push(s); L.k.push(k); L.t.push(tx, ty, tz); return L.p.length / 3 - 1; };
  const quad = (a, b, c, d) => L.i.push(a, b, c, c, b, d);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i, op = t[q] !== 99, y = t[q];
    if (!op) { const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => { const g = cor[(j + b) * N + i + a], dr = dc[(j + b) * N + i + a], K = kc[(j + b) * N + i + a]; return v(g[0], g[1], g[2], g[0], g[2], FW.Dt[(j + b) * N + i + a], 1, K, g[0], g[1] - dr, g[2]); }); quad(c[0], c[2], c[1], c[3]); continue; }
    const dug = y < -2; { const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => { const x = FW.x0 + (i + a) * C, z = FW.z0 + (j + b) * C, K = kc[(j + b) * N + i + a], yy = y + (fwR(x * 1.7, z * 1.7) - 0.5) * 0.07; return v(x, yy, z, x, z, 0.9, dug ? 0.3 : 0.5, K, x, fwHeap(x, z), z); }); quad(c[0], c[2], c[1], c[3]); }
    /* walls: [dx, dz, corner a, corner b] turned so they face the hole */
    for (const [dx, dz, a, b] of [[0, -1, [0, 0], [1, 0]], [0, 1, [1, 1], [0, 1]], [-1, 0, [0, 1], [0, 0]], [1, 0, [1, 0], [1, 1]]]) { const ni = i + dx, nj = j + dz, no = open(ni, nj), ny = no ? t[nj * n + ni] : 0; if (no && ny <= y + 0.01) continue;
      const A = [FW.x0 + (i + a[0]) * C, FW.z0 + (j + a[1]) * C], B = [FW.x0 + (i + b[0]) * C, FW.z0 + (j + b[1]) * C], ta = no ? [A[0], ny, A[1]] : cor[(j + a[1]) * N + i + a[0]], tb = no ? [B[0], ny, B[1]] : cor[(j + b[1]) * N + i + b[0]]; const rows = no ? [0, 1] : [0, 0.33, 0.66, 1], ids = [];
      const ka = (j + a[1]) * N + i + a[0], kb = (j + b[1]) * N + i + b[0]; for (const r of rows) for (const [P0, tp, kq] of [[A, ta, ka], [B, tb, kb]]) { const K = kc[kq], mid = r > 0 && r < 1, x = lerp(P0[0], tp[0], r) + (mid ? (fwR(P0[0] * 3.1 + r * 9, P0[1] * 3.1) - 0.5) * 0.15 : 0), z = lerp(P0[1], tp[2], r) + (mid ? (fwR(P0[0] * 3.1 + 40, P0[1] * 3.1 + r * 9) - 0.5) * 0.15 : 0), yy = no && r === 1 ? ny + (fwR(P0[0] * 1.7, P0[1] * 1.7) - 0.5) * 0.07 : lerp(y - 0.06, tp[1], r), hy = lerp(fwHeap(x, z) - 0.1, tp[1] - (no ? 0.1 : dc[kq]), r); ids.push(v(x, yy, z, (dx ? z : x) + 3, yy, 0.98, lerp(dug ? 0.28 : 0.42, dug ? 0.4 : 0.95, r), K, r === 1 && !no ? tp[0] : x - dx * (1 - r) * 0.2, hy, r === 1 && !no ? tp[2] : z - dz * (1 - r) * 0.2)); }
      for (let r = 0; r < rows.length - 1; r++) { const o = r * 2; quad(ids[o], ids[o + 1], ids[o + 2], ids[o + 3]); } } }
  const m = new THREE.Mesh(fwSetGeo(new THREE.BufferGeometry(), L), fwGroundMat()); m.receiveShadow = true; m.castShadow = false; m.userData.noMerge = true; G.world.add(m); FW.mesh = m;
  /* the walls that push: one box for each straight run of edge */
  const run = (horiz) => { for (let a = 0; a <= n; a++) for (const side of [-1, 1]) { let s = -1, ys = 0; for (let b = 0; b <= n; b++) { const i = horiz ? b : (side < 0 ? a : a - 1), j = horiz ? (side < 0 ? a : a - 1) : b, op = b < n && open(i, j), oi = horiz ? b : i + side, oj = horiz ? j + side : b, w = op && !open(oi, oj);
      if (w && s < 0) { s = b; ys = t[j * n + i]; } else if (w) ys = Math.min(ys, t[j * n + i]);
      if (!w && s >= 0) { const e0 = s * C, e1 = b * C, at = a * C, th = 0.22, lo = side < 0 ? at - th : at, hi = side < 0 ? at : at + th; if (horiz) { const y1 = fwTop(FW.x0 + (e0 + e1) / 2, FW.z0 + at + side * 0.3); addCollider(FW.x0 + e0, ys - 0.3, FW.z0 + lo, FW.x0 + e1, y1, FW.z0 + hi, {}); } else { const y1 = fwTop(FW.x0 + at + side * 0.3, FW.z0 + (e0 + e1) / 2); addCollider(FW.x0 + lo, ys - 0.3, FW.z0 + e0, FW.x0 + hi, y1, FW.z0 + e1, {}); } s = -1; } } } };
  run(true); run(false);
}
/* ---- what holds it up and lies about in it: boards, posts, duckboards, sandbags. One instanced mesh each; every piece knows its section and
   comes down with it ---- */
const _fwO = new THREE.Object3D();
/* sacking: a coarse weave, stained, frost in it */
function fwBagMat() { const t = TX.fwSack || (TX.fwSack = canvasTex(256, 256, (g, w, h) => { noiseFill(g, w, h, '#948b76', 0.12, 5000, 3); for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 46, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, i % 3 ? 'rgba(52,44,32,0.16)' : 'rgba(214,220,228,0.16)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(30,24,14,0.09)'; g.fillRect(0, y, w, 1); g.fillStyle = 'rgba(255,246,220,0.04)'; g.fillRect(0, y + 2, w, 1); } for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(30,24,14,0.07)'; g.fillRect(x, 0, 1, h); } })); return MATS.fwSack || (MATS.fwSack = new THREE.MeshStandardMaterial({ map: t, color: 0xd8cfb8, roughness: 1 })); }
function fwInst(geo, m, list, cast = false) { const I = new THREE.InstancedMesh(geo, m, list.length); I.castShadow = cast; I.receiveShadow = true; I.frustumCulled = false; list.forEach((e, i) => { e.I = I; e.i = i; fwPut(e); }); I.instanceMatrix.needsUpdate = true; G.world.add(I); FW.bits.push(...list); return I; }
function fwPut(e) { _fwO.position.set(e.x, e.y, e.z); _fwO.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0, 'YXZ'); const s = e.s || [1, 1, 1]; _fwO.scale.set(s[0], s[1], s[2]); _fwO.updateMatrix(); e.I.setMatrixAt(e.i, _fwO.matrix); }
function fwTimber() {
  const n = FW.n, C = FW.C, t = FW.t, open = (i, j) => i >= 0 && j >= 0 && i < n && j < n && t[j * n + i] !== 99, boards = [], posts = [], duck = [], bags = []; FW.bits = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i; if (t[q] === 99) continue; const y = t[q], K = FW.sec[q], cx = FW.x0 + (i + 0.5) * C, cz = FW.z0 + (j + 0.5) * C, r = pfDice(i, j, 3);
    for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { if (open(i + dx, j + dz)) continue; const yaw = dx ? Math.PI / 2 : 0, wx = cx + dx * (C / 2 - 0.045), wz = cz + dz * (C / 2 - 0.045), kind = fwR(cx * 0.21 + dx * 3, cz * 0.21 + dz * 5); const H = -y;
      if (kind > 0.33) { const m = Math.floor(H / 0.235); for (let b = 0; b < m; b++) { const g = pfDice(i * 7 + b, j * 5 + dx * 3 + dz, 8); if (g < 0.1 || (kind < 0.42 && b > m - 3)) continue; boards.push({ x: wx + dx * (0.02 + b * 0.012), y: y + 0.13 + b * 0.235, z: wz + dz * (0.02 + b * 0.012), ry: yaw + (g - 0.5) * 0.05, rz: (g - 0.5) * 0.05, s: [0.84 + g * 0.1, 1, 1], K }); } }
      if (kind > 0.33 && (dx ? j : i) % 2 === 0) posts.push({ x: wx - dx * 0.05, y: y + H * 0.5 + 0.06, z: wz - dz * 0.05, rx: dz * 0.05, rz: -dx * 0.05, s: [1, H + 0.3, 1], K });
      if (y > -1.2 && y < -1.1 && dz === -1) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) bags.push({ x: cx + (c - 0.5) * 0.42 + (b % 2 ? 0.18 : 0), y: fwTop(cx, cz - 0.75) + 0.07, z: cz - C / 2 - 0.34 - b * 0.36, ry: (r - 0.5) * 0.5 + (c ? 0.1 : -0.08), rz: (r - 0.5) * 0.1, s: [1, 1, 1], K }); }
    if (y > -1.2 ? false : y < -2 ? false : r > 0.12) { const alongX = open(i - 1, j) && open(i + 1, j); for (let b = 0; b < 3; b++) duck.push({ x: cx + (alongX ? (b - 1) * 0.27 : 0), y: y + 0.045, z: cz + (alongX ? 0 : (b - 1) * 0.27), ry: (alongX ? Math.PI / 2 : 0) + (pfDice(i, j + b, 5) - 0.5) * 0.09, rz: (r - 0.5) * 0.03, s: [1, 1, 1], K }); }
    if (y > -1.2 && y < -1.1) duck.push({ x: cx, y: y + 0.03, z: cz - 0.16, ry: 0, s: [1.06, 1, 1.6], K }, { x: cx, y: y + 0.03, z: cz + 0.2, ry: 0.02, s: [1.06, 1, 1.6], K }); }
  const wood = MATS.fwWood || (MATS.fwWood = new THREE.MeshStandardMaterial({ map: tex('wood'), color: 0xc4b09a, roughness: 0.95 })), dark = MATS.fwWoodD || (MATS.fwWoodD = new THREE.MeshStandardMaterial({ map: tex('wood'), color: 0x8f7f70, roughness: 0.95 }));
  fwInst(boxGeo(0.8, 0.205, 0.045, 0.9), wood, boards); fwInst(new THREE.CylinderGeometry(0.055, 0.065, 1, 7), dark, posts); fwInst(boxGeo(0.78, 0.045, 0.17, 0.9), dark, duck); fwInst(fwBagGeo(), fwBagMat(), bags, true);
}
const fwBagGeo = () => vg('fwBag', () => { const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); p.setXYZ(i, f(x, 0.55) * 0.27, f(y, 0.7) * 0.1, f(z, 0.62) * 0.17); } g.computeVertexNormals(); return g; });

/* ---- a section comes down: 0..1 over a second and a half, everything in it with it ---- */
function fwCave(s, dur = 1.5) {
  const U = FW.U.uK.value; if (U[s] > 0) return; U[s] = 0.001; const L = FW.bits.filter((e) => e.K === s); let cx = 0, cz = 0, c = 0; const n = FW.n; const tiles = [];
  for (let q = 0; q < n * n; q++) if (FW.t[q] !== 99 && FW.sec[q] === s) { const x = FW.x0 + (q % n + 0.5) * FW.C, z = FW.z0 + (Math.floor(q / n) + 0.5) * FW.C; cx += x; cz += z; c++; tiles.push([x, z]); } if (!c) return; cx /= c; cz /= c; const at = v3(cx, -0.6, cz);
  for (const e of L) { const h = fwHeap(e.x, e.z); e.v = v3(rand(-0.8, 0.8), rand(-0.5, 1.2), rand(-0.8, 0.8)); e.w = [rand(-3, 3), rand(-2, 2), rand(-3, 3)]; e.wait = rand(0, dur * 0.5); e.fl = h + rand(-0.05, 0.16); e.done = false; }
  SFX.explosion(at, 0.7); fwRumble(at, 1.5); { const d = P.pos.distanceTo(at); G.shake = Math.max(G.shake, clamp(1.1 - d * 0.05, 0, 1)); }
  let t = 0; G.updaters.push((dt) => { t += dt; U[s] = clamp(t / dur, 0, 1);
    for (const e of L) { if (e.done || t < e.wait) continue; e.v.y -= 9.8 * dt; e.x += e.v.x * dt; e.z += e.v.z * dt; e.y += e.v.y * dt; e.rx = (e.rx || 0) + e.w[0] * dt; e.ry = (e.ry || 0) + e.w[1] * dt; e.rz = (e.rz || 0) + e.w[2] * dt; if (e.y < e.fl && t > dur * 0.6) { e.y = e.fl; e.done = true; } else if (e.y < e.fl - 1.2) { e.y = e.fl - 1.2; e.v.y = 2.6; } fwPut(e); e.I.instanceMatrix.needsUpdate = true; }
    if (t < dur) for (let i = 0; i < Math.min(9, tiles.length); i++) { const [x, z] = pick(tiles); fwDirt(x + rand(-0.8, 0.8), rand(-0.6, 0.35), z + rand(-0.8, 0.8), 1); }
    return t > dur + 1.2; });
}
/* clods and dust off the walls */
function fwDirt(x, y, z, k = 1) { particle({ x, y, z, vx: rand(-1.2, 1.2) * k, vy: rand(-0.4, 2.4) * k, vz: rand(-1.2, 1.2) * k, life: rand(0.5, 1), size: rand(0.05, 0.14), size1: 0.04, alpha: 1, color: [0.16, 0.13, 0.11], grav: 9 }); const cd = camera.position.distanceToSquared(FW._d ? FW._d.set(x, y, z) : (FW._d = v3(x, y, z))); if (cd > 2.6 && Math.random() < 0.6 * k) particle({ x, y: y + 0.2, z, vx: rand(-0.8, 0.8), vy: rand(0.3, 1.3) * k, vz: rand(-0.8, 0.8), life: rand(1.2, 2.6), size: 0.4 * k, size1: (cd < 16 ? 1.1 : 2.2) * k, alpha: cd < 16 ? 0.24 : 0.42, color: [0.33, 0.29, 0.26], drag: 1.8 }); }
function fwRumble(at, dur = 2, g = 1) { if (!AU.ctx) return; const s = spatial(at, 16); noiseBurst({ dur, f: 210, f2: 70, gain: 0.95 * g * Math.max(0.12, s.g), att: 0.05, pan: s.pan, brown: true, wet: 0.2 }); noiseBurst({ dur: dur * 0.7, f: 900, f2: 240, type: 'bandpass', q: 0.8, gain: 0.35 * g * s.g, att: 0.04, pan: s.pan, wet: 0.15 }); }

/* ---- the woods: one instanced tree; the snow that comes down lays them flat as it reaches them ---- */
function fwTreeGeo() { return vg('fwTree', () => { const L = [], col = [], add = (g, c, w) => { const q = g.toNonIndexed(), p = q.attributes.position, nn = q.attributes.normal; for (let i = 0; i < p.count; i++) { const up = nn.getY(i); L.push(p.getX(i), p.getY(i), p.getZ(i)); const k = w ? clamp(up * 1.7 - 0.25 + (fwR(p.getX(i) * 3, p.getZ(i) * 3 + p.getY(i)) - 0.5) * 0.7, 0, 1) : 0; col.push(lerp(c[0], 0.74, k), lerp(c[1], 0.79, k), lerp(c[2], 0.86, k)); } };
    add(new THREE.CylinderGeometry(0.06, 0.2, 7.4, 5).translate(0, 3.7, 0), [0.13, 0.1, 0.085], false);
    for (let i = 0; i < 6; i++) { const a = i / 6, r = (1 - a) * 1.85 + 0.25, g = new THREE.ConeGeometry(r, 1.75, 9, 1, true).rotateY(i * 1.3), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) { const s = 0.82 + 0.36 * fwR(k * 3.1 + i * 7, i * 2.3); p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); p.setY(k, p.getY(k) - 0.25 * s); } g.computeVertexNormals(); add(g.translate(0, 1.5 + a * 6.2, 0), [0.055, 0.085, 0.07], true); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }); }
function fwWoods() {
  const L = [], put = (x, z, s) => L.push({ x, z, y: G.groundAt(x, z) - 0.2, s, ry: pfDice(x, z, 1) * 6, tl: (pfDice(x, z, 2) - 0.5) * 0.1, k: 0 });
  fixedDice('fwWoods', () => { for (let i = 0; i < 900; i++) { const x = rand(-190, -62), z = rand(-240, 330); if (rgN(x / 38, z / 38) < 0.4 + clamp((-x - 120) / 160, 0, 0.35)) continue; put(x, z, rand(0.75, 1.55)); }
    for (let i = 0; i < 520; i++) { const x = rand(88, 250), z = rand(-240, 330); if (rgN(x / 34 + 8, z / 34) < 0.42) continue; if (Math.abs(z - 196) < 16 && x < 112) continue; put(x, z, rand(0.75, 1.5)); }
    for (let i = 0; i < 90; i++) { const x = rand(-58, 84), z = rand(90, 330); if (Math.abs((x - 15) - (z - 58) * 0.4) < 13 || (Math.abs(z - 196) < 15 && x > 30)) continue; put(x, z, rand(0.7, 1.3)); }
    for (let i = 0; i < 26; i++) { const x = rand(-58, 80), z = rand(-230, -60); put(x, z, rand(0.6, 1.1)); } });
  const I = new THREE.InstancedMesh(fwTreeGeo(), MATS.fwTree || (MATS.fwTree = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })), L.length); I.castShadow = false; I.receiveShadow = false; I.frustumCulled = false; I.userData.noMerge = true; G.world.add(I);
  FW.trees = { I, L }; L.forEach((e, i) => fwTreePut(i)); I.instanceMatrix.needsUpdate = true;
  for (const e of L) if (e.x > -64 && e.x < 100) addCollider(e.x - 0.18, e.y, e.z - 0.18, e.x + 0.18, e.y + 6, e.z + 0.18, {});
}
function fwTreePut(i) { const T = FW.trees, e = T.L[i]; _fwO.position.set(e.x + e.k * 2.4, e.y - e.k * 1.1, e.z); _fwO.rotation.set(0, e.ry, 0, 'YXZ'); _fwO.scale.setScalar(e.s); const q = _fwO.quaternion.clone(); _fwO.quaternion.setFromAxisAngle(FW._ax || (FW._ax = v3(0, 0, -1)), e.k * 1.5 + e.tl).multiply(q); _fwO.updateMatrix(); T.I.setMatrixAt(i, _fwO.matrix); }

/* ---- the dugout: a roof of logs and earth over the pit, bunks, a stove, a lamp on a wire ---- */
function fwDugout() {
  const x0 = FW.x0 + 54 * 0.8, x1 = FW.x0 + 67 * 0.8, z0 = FW.z0 + 74 * 0.8, z1 = FW.z0 + 82 * 0.8, y = -2.65, wd = MATS.fwWoodD, W = G.world, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; FW.dug = [x0, x1, z0, z1];
  const g = new THREE.Group(); G.staticRoot.add(g); const n = Math.round((x1 - x0 + 0.8) / 0.27);
  for (let i = 0; i < n; i++) mk(g, new THREE.CylinderGeometry(0.13, 0.135, z1 - z0 + 1.2, 8), wd, x0 - 0.3 + i * 0.27, -0.18 + (i % 3) * 0.012, cz, Math.PI / 2, 0, 0);
  for (const zz of [z0 + 1.7, z1 - 1.7]) { mk(g, boxGeo(x1 - x0, 0.2, 0.2, 1), wd, cx, -0.4, zz); for (const xx of [x0 + 2.2, cx + 0.3, x1 - 2.2]) { mk(g, new THREE.CylinderGeometry(0.09, 0.1, 2.2, 8), wd, xx, y + 1.1, zz); addCollider(xx - 0.1, y, zz - 0.1, xx + 0.1, -0.3, zz + 0.1, {}); } }
  /* the earth on top: a low mound; it stops rounds and carries whoever walks over */
  { const G2 = new THREE.SphereGeometry(1, 26, 8, 0, TAU, 0, Math.PI / 2), m = addMesh(G2, MT.snowM(), cx, -0.05, cz, { cast: false }); m.scale.set((x1 - x0) / 2 + 1.3, 0.55, (z1 - z0) / 2 + 1.2); addCollider(x0 - 0.2, -0.3, z0 - 0.2, x1 + 0.2, 0.3, z1 + 0.2, {}); }
  for (const [a, b, c, d] of [[60, 62, 72, 74], [67, 73, 77, 79]]) { const X0 = FW.x0 + a * 0.8, X1 = FW.x0 + b * 0.8, Z0 = FW.z0 + c * 0.8, Z1 = FW.z0 + d * 0.8; if (a === 67) { mk(g, boxGeo(X1 - X0, 0.16, Z1 - Z0 + 0.4, 1), wd, (X0 + X1) / 2, -0.1, (Z0 + Z1) / 2); mk(g, boxGeo(X1 - X0, 0.34, Z1 - Z0 + 0.7), MT.snowM(), (X0 + X1) / 2, 0.14, (Z0 + Z1) / 2); addCollider(X0, -0.2, Z0 - 0.1, X1, 0.3, Z1 + 0.1, {}); } else { mk(g, boxGeo(X1 - X0 + 0.3, 0.2, 0.22, 1), wd, (X0 + X1) / 2, -0.06, Z0 + 0.7); } }
  /* bunks on the west wall, a stove, a table with a map and a field telephone */
  for (const zz of [z0 + 1.2, z1 - 1.3]) { for (const h of [0.45, 1.35]) { mk(g, boxGeo(0.8, 0.06, 2.0, 1), wd, x0 + 0.5, y + h, zz); mk(g, boxGeo(0.72, 0.1, 1.8), mat('fwBlank', { map: 'tent', color: 0x59604a }), x0 + 0.5, y + h + 0.07, zz); mk(g, boxGeo(0.5, 0.1, 0.3), mat('fwPil', { color: 0x6d6b5c }), x0 + 0.5, y + h + 0.13, zz - 0.72); } for (const q of [-1, 1]) mk(g, boxGeo(0.07, 1.6, 0.07), wd, x0 + 0.9, y + 0.8, zz + q); addCollider(x0, y, zz - 1, x0 + 0.92, y + 1.5, zz + 1, {}); }
  mk(g, boxGeo(1.7, 0.06, 0.8, 1), wd, cx + 1.2, y + 0.78, z1 - 0.6); for (const q of [-0.75, 0.75]) mk(g, boxGeo(0.07, 0.76, 0.7), wd, cx + 1.2 + q, y + 0.38, z1 - 0.6); mk(g, boxGeo(0.9, 0.008, 0.55), mat('fwMap', { color: 0xb9b196 }), cx + 1.0, y + 0.815, z1 - 0.6, 0, 0.1); mk(g, boxGeo(0.26, 0.16, 0.2), mat('fwTel', { color: 0x2c3228 }), cx + 1.8, y + 0.89, z1 - 0.6, 0, -0.3); addCollider(cx + 0.35, y, z1 - 1, cx + 2.05, y + 0.85, z1 - 0.2, {});
  { const sx = x1 - 0.7, sz = z0 + 0.8; mk(g, new THREE.CylinderGeometry(0.26, 0.28, 0.7, 14), MT.rust(), sx, y + 0.45, sz); mk(g, new THREE.CylinderGeometry(0.06, 0.06, 1.9, 8), MT.rust(), sx, y + 1.7, sz); addCollider(sx - 0.28, y, sz - 0.28, sx + 0.28, y + 0.9, sz + 0.28, {}); FW.stove = v3(sx - 0.28, y + 0.42, sz); }
  { const L = FW.lamp = new THREE.Group(); L.position.set(cx + 0.3, -0.34, cz); W.add(L); mk(L, new THREE.CylinderGeometry(0.006, 0.006, 0.45, 4), MT.dark(), 0, -0.22, 0); mk(L, new THREE.ConeGeometry(0.17, 0.12, 12, 1, true), MT.metal(), 0, -0.46, 0); const s = glow(0, -0.53, 0, 0xffc070, 0.55, L); L.userData.s = s; }
  /* daylight kept out: inside, the sky's light goes down (fwTick) */
}
/* ---- the mine's mouth in the foot of the hill: a stone headwall, a timber frame, rails out of it, the dark behind ---- */
function fwPortal() {
  const [mx, mz] = FW.mine, y = FW.mineY, g = new THREE.Group(), rk = mat('fwStone', { map: 'concrete', color: 0xf4eee2, rough: 1 }), wd = MATS.fwWoodD, bk = MATS.fwBlack || (MATS.fwBlack = new THREE.MeshBasicMaterial({ color: 0x020203 })); G.staticRoot.add(g);
  for (const s of [-1, 1]) { mk(g, boxGeo(1.1, 6.4, 5.6, 1.6), rk, mx + 1.2, y + 3.0, mz + s * 5.0); addCollider(mx + 0.65, y - 1, mz + (s > 0 ? 2.2 : -7.8), mx + 1.75, y + 6, mz + (s > 0 ? 7.8 : -2.2), {}); mk(g, boxGeo(5.4, 4.2, 0.8, 1.6), rk, mx - 1.2, y + 1.3, mz + s * 8.0, 0, s * 0.35); addCollider(mx - 4, y - 1, mz + s * 8.4 - 0.9, mx + 1.5, y + 3, mz + s * 8.4 + 0.9, {}); }
  mk(g, boxGeo(1.1, 2.9, 4.6, 1.6), rk, mx + 1.2, y + 4.75, mz); addCollider(mx + 0.65, y + 3.3, mz - 2.4, mx + 1.75, y + 6, mz + 2.4, {}); mk(g, boxGeo(6.5, 0.5, 12), MT.snowM(), mx + 3.6, y + 6.5, mz);
  for (const s of [-1, 1]) mk(g, boxGeo(0.36, 3.5, 0.36, 1), wd, mx + 0.45, y + 1.7, mz + s * 2.15); mk(g, boxGeo(0.42, 0.42, 5.2, 1), wd, mx + 0.45, y + 3.45, mz); mk(g, boxGeo(0.06, 0.55, 2.2, 1), mat('fwBoard', { map: 'wood', color: 0x9a9284 }), mx + 0.6, y + 4.3, mz); mk(g, boxGeo(2.2, 0.35, 5.8), MT.snowM(), mx + 1.0, y + 6.3, mz); mk(g, boxGeo(1.4, 0.3, 17), MT.snowM(), mx + 1.2, y + 6.25, mz);
  { const g2 = new THREE.PlaneGeometry(6, 10, 6, 10).rotateX(-Math.PI / 2); mk(g, g2, MT.snowM(), 73.2, y + 0.02, mz); }
  /* the first metres of the gallery: walls, sets of timber, then nothing */
  const L = FW.tunnel[1] - mx; for (const s of [-1, 1]) { mk(g, boxGeo(L, 3.6, 0.4, 1.8), mat('fwRock', { map: 'concrete', color: 0x3a3733 }), mx + L / 2 + 0.7, y + 1.7, mz + s * 2.4); addCollider(mx + 0.7, y - 1, mz + s * 2.4 - 0.2, FW.tunnel[1], y + 4, mz + s * 2.4 + 0.2, {}); }
  mk(g, boxGeo(L, 0.3, 5), mat('fwRock', {}), mx + L / 2 + 0.7, y + 3.45, mz); mk(g, boxGeo(L + 3, 0.1, 4.8, 2), mat('fwFloor', { map: 'concrete', color: 0x4a4540 }), mx + L / 2 - 0.8, y - 0.04, mz); mk(g, new THREE.PlaneGeometry(4.6, 3.6), bk, FW.tunnel[1] - 6.5, y + 1.7, mz, 0, -Math.PI / 2); addCollider(FW.tunnel[1] - 0.5, y, mz - 2.4, FW.tunnel[1], y + 4, mz + 2.4, {});
  for (let i = 0; i < 3; i++) { for (const s of [-1, 1]) mk(g, boxGeo(0.22, 3.2, 0.22, 1), wd, mx + 3.5 + i * 3, y + 1.6, mz + s * 2.05); mk(g, boxGeo(0.24, 0.24, 4.4, 1), wd, mx + 3.5 + i * 3, y + 3.2, mz); }
  for (const s of [-1, 1]) mk(g, boxGeo(22, 0.07, 0.06), MT.rust(), mx - 1, y + 0.05, mz + s * 0.36); for (let i = 0; i < 24; i++) mk(g, boxGeo(0.16, 0.05, 1.15), wd, mx - 11.5 + i * 0.9, y + 0.02, mz);
  { const tx = mx - 7, tz = mz - 5.4; mk(g, boxGeo(1.9, 0.9, 1.15, 1), MT.rust(), tx, y + 0.85, tz, 0.1, 0.4, 0.12); for (const a of [-0.6, 0.6]) mk(g, new THREE.CylinderGeometry(0.2, 0.2, 1.1, 12), MT.dark(), tx + a, y + 0.25, tz, Math.PI / 2, 0, 0.4); mk(g, boxGeo(1.7, 0.18, 1.0), MT.snowM(), tx, y + 1.35, tz, 0.1, 0.4, 0.12); addCollider(tx - 1.1, y, tz - 0.9, tx + 1.1, y + 1.4, tz + 0.9, {}); }
}
/* ---- between the lines ---- */
function fwField() {
  fixedDice('fwField', () => {
    for (let i = 0; i < 26; i++) { const x = rand(-54, 56), z = rand(-78, -21); tdCrater(x, z, rand(0.7, 1.5)); }
    for (let i = 0; i < 8; i++) { const x = rand(-40, 40), z = rand(48, 95); if (Math.abs(x - 14) < 10) continue; tdCrater(x, z, rand(0.7, 1.3)); }
    for (const [a, b] of [[-50, -20], [-16, -5], [6, 30], [34, 54]]) for (let x = a; x < b; x += 10) wire(x, -11 - rand(0, 2), Math.min(b, x + 10), -11 - rand(0, 2));
    tankWreck(-26, -34, 0.6, true); tankWreck(34, -52, 2.2, false);
  });
  for (const [x, z] of [[-3, 1.35], [6, 1.4], [-15, 1.3]]) { const y = -FW.D; addMesh(boxGeo(0.62, 0.3, 0.36, 1), mat('ammobox', { color: 0x4e5638 }), x, y + 0.15, z - 0.35, { rot: [0, 0.15, 0] }); }
}
/* the machine-gun post on the left: logs and sandbags over a slit. One tank round, and it is not there any more */
function fwNest() {
  const g = FW.nest = new THREE.Group(), x = -11.5, z = 2.2, wd = MATS.fwWoodD, y = 0.1; G.world.add(g); g.position.set(x, y, z); FW.nestAt = v3(x, 0.9, z);
  for (let i = 0; i < 12; i++) mk(g, new THREE.CylinderGeometry(0.12, 0.12, 4.4, 8), wd, 0, 1.2, -1.5 + i * 0.25, 0, 0, Math.PI / 2); const B = fwBagGeo(), M = fwBagMat(); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const u = -2.1 + i * 0.52 + (r % 2) * 0.24; if (r === 2 && Math.abs(u) < 0.95) continue; mk(g, B, M, u, 0.1 + r * 0.19 + (r > 2 ? 0.24 : 0), -1.75, 0, (i % 3 - 1) * 0.08); if (i < 6) for (const s of [-1, 1]) mk(g, B, M, s * 2.15, 0.1 + r * 0.19, -1.4 + i * 0.5, 0, Math.PI / 2); }
  for (let i = 0; i < 16; i++) mk(g, B, M, -1.9 + (i % 8) * 0.54, 1.42, i < 8 ? -0.9 : 0.4, 0, (i % 3) * 0.3); mk(g, new THREE.SphereGeometry(1, 16, 6, 0, TAU, 0, Math.PI / 2), MT.snowM(), 0, 1.38, 0).scale.set(2.2, 0.28, 1.5);
  mk(g, new THREE.CylinderGeometry(0.03, 0.035, 1.1, 8), MT.dark(), 0, 0.72, -2.1, Math.PI / 2); mergeLocal(g);
  FW.nestCol = [addCollider(x - 2.3, -0.2, z - 2, x + 2.3, 1.6, z + 1.6, { dyn: true })];
}
function fwBuild(S) {
  G.groundAt = fwHill; const T = buildTerrain(960, 240, 'snow'), g = T.geometry, p = g.attributes.position, ix = [], id = g.index.array; FW.coarse = G.groundAt; FW.land = T; FW.mineY = FW.coarse(FW.mine[0] - 3, FW.mine[1]) + 0.02;
  if (FW.U) FW.U.uK.value.fill(0);
  fwDig(); fwLips(); G.groundAt = fwGround; G.keepIn = fwOut;
  const inR = (x, z) => (x > FW.x0 && x < FW.x0 + 88 && z > FW.z0 && z < FW.z0 + 88) || (x > 72 && x < 80 && z > 192 && z < 200);
  for (let i = 0; i < id.length; i += 3) { const a = id[i], b = id[i + 1], c = id[i + 2], x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3; if (!inR(x, z)) ix.push(a, b, c); }
  const n = p.count, d = new Float32Array(n), s = new Float32Array(n).fill(1), k = new Float32Array(n).fill(23), tg = new Float32Array(p.array), uv = g.attributes.uv; for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); uv.setXY(i, x, z); d[i] = Math.max(0.04, 0.42 * Math.exp(-(((z + 38) / 34) ** 2)) * clamp((60 - Math.abs(x)) / 14, 0, 1)); }
  g.setIndex(ix); g.setAttribute('aD', new THREE.BufferAttribute(d, 1)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1)); g.setAttribute('aK', new THREE.BufferAttribute(k, 1)); g.setAttribute('aT', new THREE.BufferAttribute(tg, 3)); T.material = fwGroundMat(); T.userData.noMerge = true;
  FW.bits = []; FW.wallAt = null; FW.tanks = null; FW.quake = 0; FW.near = 0; FW.fix = []; FW.carry = null; FW.skyTok = 0;
  fwMesh(); fwTimber(); fwDugout(); fwSap(); fwPortal(); fwField(); fwNest(); fwWoods(); fwMineBuild(S); G.groundAt = fwGround; fwSlideMake(); { const m = (FW.uh = makeBlackHawkMesh('rok', 'crew')); m.root.position.set(0, -80, 0); m.root.userData.noGuard = true; G.world.add(m.root); S.later(4, () => { if (FW.uh === m) m.root.visible = false; }); } fwPlace(false);
  { const [a, b, c, d] = FW.dug; FW.fix.push({ x: (a + b) / 2 + 0.3, y: -0.95, z: (c + d) / 2, c: 0xffc078, I: 7, r: 10 }, { x: FW.stove.x - 0.2, y: FW.stove.y, z: FW.stove.z, c: 0xff7a2a, I: 4, r: 6, fl: true }); }
}
/* the earth thrown back over the boards: a low hump with snow on its back, bare at the edges */
function fwSapTop(x0, x1, z0, z1) { const L = { p: [], u: [], d: [], s: [], k: [], t: [], i: [] }, nx = Math.max(6, Math.round((x1 - x0) / 0.25)), nz = Math.max(6, Math.round((z1 - z0) / 0.25)); for (let j = -1; j <= nz + 1; j++) for (let i = -1; i <= nx + 1; i++) { const x = lerp(x0, x1, clamp(i / nx, 0, 1)), z = lerp(z0, z1, clamp(j / nz, 0, 1)), sk = i < 0 || j < 0 || i > nx || j > nz, e = Math.min(x - x0, x1 - x, z - z0, z1 - z), r = 1 - clamp(e / 0.55, 0, 1), y = sk ? -0.46 : 0.3 - 0.34 * r * r + (fwR(x * 2.1, z * 2.1) - 0.5) * 0.1; L.p.push(x, y, z); L.u.push(x + (sk ? 0.4 : 0), z); L.d.push(sk ? 1 : lerp(0.3, 0.98, r)); L.s.push(sk ? 0.7 : 1); L.k.push(23); L.t.push(x, y, z); }
  const w = nx + 3; for (let j = 0; j < nz + 2; j++) for (let i = 0; i < nx + 2; i++) { const a = j * w + i; L.i.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const m = new THREE.Mesh(fwSetGeo(new THREE.BufferGeometry(), L), fwGroundMat()); m.receiveShadow = true; m.userData.noMerge = true; G.world.add(m); }
/* the boards over the sap */
function fwSap() { const g = new THREE.Group(); G.staticRoot.add(g); const X = (i) => FW.x0 + i * FW.C, Z = (j) => FW.z0 + j * FW.C; for (const [i0, i1, j0, j1] of [[69, 71, 37, 38], [71, 72, 37, 47], [69, 71, 46, 47]]) { const ax = i1 - i0 > j1 - j0, n = Math.round((ax ? i1 - i0 : j1 - j0) * 0.8 / 0.24); for (let k = 0; k < n; k++) mk(g, boxGeo(ax ? 0.2 : 1.25, 0.05, ax ? 1.25 : 0.2, 1), MATS.fwWood, ax ? X(i0) + (k + 0.5) * 0.24 : (X(i0) + X(i1)) / 2, -0.42 + pfDice(k, i0) * 0.03, ax ? (Z(j0) + Z(j1)) / 2 : Z(j0) + (k + 0.5) * 0.24, 0, (pfDice(k, j0) - 0.5) * 0.09); fwSapTop(X(i0) - 0.25, X(i1) + 0.25, Z(j0) - 0.25, Z(j1) + 0.25); addCollider(X(i0) - 0.1, -0.45, Z(j0) - 0.1, X(i1) + 0.1, 0.27, Z(j1) + 0.1, {}); } }
/* a fallen section cannot be walked back into: boxes over its tiles, as high as the ground round it */
function fwShut(s) { const n = FW.n; for (let j = 0; j < n; j++) { let a = -1; for (let i = 0; i <= n; i++) { const w = i < n && FW.t[j * n + i] !== 99 && FW.sec[j * n + i] === s; if (w && a < 0) a = i; if (!w && a >= 0) { addCollider(FW.x0 + a * 0.8, -3, FW.z0 + j * 0.8, FW.x0 + i * 0.8, 0.12, FW.z0 + (j + 1) * 0.8, {}); a = -1; } } } }
