/* ---------------- motion tools: close work of the hands as a clip that can be stopped at any moment ----------------
   A clip is { dur, at(t), check(t) }: at(t) puts everything where it is at that second and depends on nothing else, so it can be run
   slowly, backwards or from any side (the bench: missions/bench), and gone through frame by frame by a machine (moCheck).
   Hands are not placed by hand-written numbers where they touch something: the point between the finger tips is worked out from the pose
   (moJoints), and the hand is put so that this point lies on the thing (moGrip); fingers close until they touch (moWrap). */
/* a track: [[t, v | [v..], flags]..]. Runs through its keys without stopping at each, never overshoots; 'hold' = at rest there */
function moTrack(K) {
  const T = K.map((k) => k[0]), V = K.map((k) => (Array.isArray(k[1]) ? k[1] : [k[1]])), one = !Array.isArray(K[0][1]), n = K.length, m = V[0].length, D = V.map(() => new Float64Array(m));
  for (let c = 0; c < m; c++) for (let i = 0; i < n; i++) {
    const given = K[i][3]; if (given) { D[i][c] = given[c]; continue; } if (K[i][2] === 'hold' || i === 0 || i === n - 1) continue;
    const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], a = (V[i][c] - V[i - 1][c]) / h0, b = (V[i + 1][c] - V[i][c]) / h1; if (a * b <= 0) continue; const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; D[i][c] = (w1 + w2) / (w1 / a + w2 / b); }
  const out = new Float64Array(m);
  return (t) => { let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = clamp((t - T[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = 3 * u2 - 2 * u3, d = u3 - u2;
    for (let k = 0; k < m; k++) out[k] = a * V[i][k] + b * h * D[i][k] + c * V[i + 1][k] + d * h * D[i + 1][k]; return one ? out[0] : out; };
}
/* smooth unrest: a live hand is never quite still. Two octaves of value noise, -1..1 */
function moNoise(t, seed) { const f = (x) => { const i = Math.floor(x), h = (q) => { const s = Math.sin(q * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }, u = x - i; return lerp(h(i), h(i + 1), u * u * u * (u * (u * 6 - 15) + 10)); }; return f(t) * 0.7 + f(t * 2.3 + 17) * 0.3; }
/* something let go: a decaying swing that starts at 1 when t = 0 */
const moRing = (t, hz, die) => (t < 0 ? 1 : Math.exp(-die * t) * Math.cos(t * hz * TAU));

/* the joints of a posed hand in its own space: [index, middle, ring, little, thumb], three each. Same chain as fpHand's own bending */
const _moJ = Array.from({ length: 5 }, () => [0, 1, 2].map(() => new THREE.Matrix4())), _moE = new THREE.Euler(), _moQ = new THREE.Quaternion(), _moV = v3(), _mo1 = v3(1, 1, 1);
function moJoints(p, s, M = _moJ) {
  const put = (m, par, x, y, z) => { m.compose(_moV.set(x, y, z), _moQ.setFromEuler(_moE), _mo1); if (par) m.premultiply(par); };
  FPF.forEach(([x, z0, L], f) => { for (let j = 0; j < 3; j++) { _moE.set(-p[f][j], j ? 0 : p[f][3] * s, 0, 'YXZ'); put(M[f][j], j ? M[f][j - 1] : null, j ? 0 : x * s, 0, j ? -L[j - 1] : z0); } });
  const t = p[4]; for (let j = 0; j < 3; j++) { if (!j) _moE.set(-t[1], t[0] * s, t[2] * s, 'YXZ'); else _moE.set(j === 1 ? -t[3] * 0.35 : 0, -t[2 + j] * s, 0, 'YXZ'); put(M[4][j], j ? M[4][j - 1] : null, j ? 0 : FPT.at[0] * s, j ? 0 : FPT.at[1], j ? -FPT.L[j - 1] : FPT.at[2]); }
  return M;
}
const moLen = (f, j) => (f < 4 ? FPF[f][2][j] : FPT.L[j]), moRad = (f, j) => (f < 4 ? FPF[f][3] * [0.98, 0.9, 0.84][j] : FPT.r * [1.05, 0.95, 0.84][j]) + 0.0011;
/* the middle of a finger's pad (f 4 the thumb) and the way it faces */
function moPad(M, f, s, p, n) { const u = f < 4 ? 0.5 : 0.55; n.set(f < 4 ? 0 : 0.45 * s, -1, 0).normalize(); p.set(0, 0, -moLen(f, 2) * u).addScaledVector(n, moRad(f, 2)); p.applyMatrix4(M[f][2]); n.transformDirection(M[f][2]); return p; }
/* the way a key is held: the thumb's pad on the side of the bent forefinger, by its middle joint. The hand stays in line with the arm */
const MO_KEY = { u: 0.1, b: 0.13 }; /* how far along that bone, and how much towards the back of the finger */
function moSide(M, s, p, n) { n.set(-s, MO_KEY.b, 0).normalize(); p.set(0, 0, -moLen(0, 1) * MO_KEY.u).addScaledVector(n, moRad(0, 1)); p.applyMatrix4(M[0][1]); n.transformDirection(M[0][1]); return p; }
/* a hold in which the thumb's pad really meets that side, as near as it can be to the pose given */
function moPinch(p0, s = 1, squash = 0.0016) {
  const p = p0.map((r) => r.slice()), a = v3(), b = v3(), na = v3(), nb = v3(), W = [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [0, 0], [0, 1]], HI = [1.1, 1.25, 1.5, 0.7, 0.8, 1.2, 1.5], LO = [0, -0.2, 0.1, -0.1, -0.1, 0.5, 0.9];
  const cost = () => { const M = moJoints(p, s); moSide(M, s, a, na); moPad(M, 4, s, b, nb); const gx = a.x - b.x + na.x * squash, gy = a.y - b.y + na.y * squash, gz = a.z - b.z + na.z * squash; let c = (gx * gx + gy * gy + gz * gz) * 4e5 + (na.dot(nb) + 1) * 3; for (const [i, j] of W) { const d = p[i][j] - p0[i][j]; c += d * d * 0.25; } return c; };
  let best = cost(); for (let step = 0.25; step > 0.0008; step *= 0.6) for (let pass = 0; pass < 14; pass++) { let went = false; W.forEach(([i, j], k) => { for (const d of [step, -step]) { const was = p[i][j]; p[i][j] = clamp(was + d, LO[k], HI[k]); const c = cost(); if (c < best - 1e-9) { best = c; went = true; } else p[i][j] = was; } }); if (!went) break; }
  p.gap = a.distanceTo(b); return p;
}
/* where the hand has to be so that what it holds is at c, the thumb on the side n points to and the hand pointing along d */
const _mgA = v3(), _mgB = v3(), _mgN = v3(), _mgM = v3(), _mgU = v3(), _mgT = v3(), _mgX = v3(), _mgY = v3(), _mgZ = v3(), _mgM1 = new THREE.Matrix4(), _mgM2 = new THREE.Matrix4();
function moFrame(m, y, z) { _mgY.copy(y).normalize(); _mgZ.copy(z).addScaledVector(_mgY, -z.dot(_mgY)).normalize(); _mgX.crossVectors(_mgY, _mgZ); return m.makeBasis(_mgX, _mgY, _mgZ); }
function moGrip(pose, s, c, n, d, pos, quat) {
  const M = moJoints(pose, s); moSide(M, s, _mgA, _mgN); moPad(M, 4, s, _mgB, _mgM); _mgU.copy(_mgN); _mgT.set(0, 0, -1);
  moFrame(_mgM1, _mgU, _mgT); moFrame(_mgM2, n, d); quat.setFromRotationMatrix(_mgM2.multiply(_mgM1.transpose()));
  _mgA.add(_mgB).multiplyScalar(0.5); pos.copy(_mgA).applyQuaternion(quat).negate().add(c); return pos;
}
/* how deep a hand is in something: sdf(point) is the distance to it (below 0 inside); returns the least over the whole hand */
function moDepth(pose, s, pos, quat, sdf, skip) {
  const M = moJoints(pose, s), q = v3(); let least = 9; for (let f = 0; f < 5; f++) { if (skip && skip.includes(f)) continue; for (let j = 0; j < 3; j++) for (const u of [0.35, 0.75, 1]) { q.set(0, 0, -moLen(f, j) * u + (j === 2 && u === 1 ? moRad(f, 2) * 0.9 : 0)).applyMatrix4(M[f][j]).applyQuaternion(quat).add(pos); least = Math.min(least, sdf(q) - moRad(f, j)); } }
  for (const x of [-0.026, 0, 0.026]) for (const z of [-0.026, 0, 0.026]) { q.set(x * s, 0, z).applyQuaternion(quat).add(pos); least = Math.min(least, sdf(q) - 0.0155); } return least;
}
/* close each finger round a thing until it touches: first the knuckle, then the next joint, then the last. from: the open hand, to: how far it may close */
function moWrap(from, to, s, pos, quat, sdf, give = 0.0008) {
  const p = from.map((r) => r.slice()), q = v3(), hit = (f, j) => { const M = moJoints(p, s); let d = 9; for (let i = j; i < 3; i++) for (const u of i === 2 ? [0.3, 0.6, 0.85] : [0.4, 0.8]) { q.set(0, 0, -moLen(f, i) * u).applyMatrix4(M[f][i]).applyQuaternion(quat).add(pos); d = Math.min(d, sdf(q) - moRad(f, i) + give); } return d < 0; };
  for (let f = 0; f < 5; f++) { const J = f < 4 ? [0, 1, 2] : [1, 3, 4]; let on = 0; for (let k = 0; k <= 160 && on < 3; k++) { const was = p[f].slice(); for (let i = on; i < 3; i++) { const c = J[i]; p[f][c] = Math.min(Math.max(to[f][c], from[f][c]), p[f][c] + Math.max(0.0001, (to[f][c] - from[f][c]) / 160)); } if (hit(f, on)) { p[f] = was; on++; } } }
  return p;
}
/* a pose with the numbers in one row, and back: tracks run on these */
const moFlat = (p) => p.flat(), moPose = (v, o = 0) => [0, 4, 8, 12, 16].map((i) => Array.from(v.slice(o + i, o + i + (i === 16 ? 5 : 4))));
/* go through a clip at 120 a second and say what is wrong: gaps where a hand should be touching, fingers inside things, jumps */
function moCheck(clip, hz = 120, from = 0, to = 0) {
  const out = { gap: [0, 0], deep: {}, when: {}, jump: [], wrist: [0, 0], far: 0 }, prev = {}, vel = {}; const n = Math.round((to || clip.dur) * hz);
  for (let i = Math.round(from * hz); i <= n; i++) { const t = i / hz, c = clip.check(t); if (c.gap > out.gap[0]) out.gap = [c.gap, t]; if (c.wrist > out.wrist[0]) out.wrist = [c.wrist, t];
    for (const k in c.deep) { if (c.deep[k] < (out.deep[k] || [0])[0]) out.deep[k] = [c.deep[k], t]; if (c.deep[k] < -0.003) { const L = out.when[k] || (out.when[k] = []), l = L[L.length - 1]; if (l && t - l[1] < 0.03) { l[1] = t; l[2] = Math.min(l[2], c.deep[k]); } else L.push([t, t, c.deep[k]]); } }
    for (const k in c.val) { const v = c.val[k]; if (prev[k]) { let d = 0; for (let j = 0; j < v.length; j++) d += (v[j] - prev[k][j]) ** 2; d = Math.sqrt(d); if (k[0] === 'q') { let e = 0; for (let j = 0; j < v.length; j++) e += (v[j] + prev[k][j]) ** 2; d = Math.min(d, Math.sqrt(e)); } /* q and -q are the same turn */ const lim = k[0] === 'p' ? 0.012 : 0.16; /* a frame at 120: 1.4 m/s, 19 rad/s */ if (d > lim) out.jump.push([k, +t.toFixed(3), +d.toFixed(4)]); const a = Math.abs(d - (vel[k] || 0)); if (a > lim * 0.5) out.jump.push([k + "'", +t.toFixed(3), +a.toFixed(4)]); vel[k] = d; } prev[k] = Array.from(v); } }
  return out;
}
/* a hand's whole state in one row: place 0-2, turn 3-6, pose 7-27. moState: at p, fingers along f, palm facing n; moNear: the turn the short way round
   from w; moWay: a track of such states; moOn / moOff: a state carried by a thing, and what it is in that thing's own space */
const moState = (p, f, n, po) => { const q = fpTurn(f, n); return Float64Array.from([...p, q.x, q.y, q.z, q.w, ...moFlat(po)]); };
const moNear = (v, w) => { let d = 0; for (let i = 3; i < 7; i++) d += v[i] * w[i]; if (d < 0) for (let i = 3; i < 7; i++) v[i] = -v[i]; return v; };
const moShift = (v, dp, r, po) => { const q = new THREE.Quaternion(v[3], v[4], v[5], v[6]); if (r) q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...r))); return Float64Array.from([v[0] + dp[0], v[1] + dp[1], v[2] + dp[2], q.x, q.y, q.z, q.w, ...(po ? moFlat(po) : v.slice(7))]); };
const moWay = (K) => { for (let i = 1; i < K.length; i++) K[i][1] = moNear(Float64Array.from(K[i][1]), K[i - 1][1]); return moTrack(K.map(([t, v, f, d]) => [t, Array.from(v), f, d && Array.from(d)])); };
const _moP = v3(), _moR = new THREE.Quaternion();
const moOn = (v, p, q) => { _moP.set(v[0], v[1], v[2]).applyQuaternion(q).add(p); _moR.set(v[3], v[4], v[5], v[6]).premultiply(q); return Float64Array.from([_moP.x, _moP.y, _moP.z, _moR.x, _moR.y, _moR.z, _moR.w, ...v.slice(7)]); };
const moOff = (v, p, q) => { const i = q.clone().invert(); _moP.set(v[0], v[1], v[2]).sub(p).applyQuaternion(i); _moR.set(v[3], v[4], v[5], v[6]).premultiply(i); return Float64Array.from([_moP.x, _moP.y, _moP.z, _moR.x, _moR.y, _moR.z, _moR.w, ...v.slice(7)]); };
/* a bar, a capsule from a to b */
const moBar = (a, b, r) => { const ab = v3().subVectors(b, a), L = ab.lengthSq(), t = v3(); return (p) => { t.subVectors(p, a); const k = clamp(t.dot(ab) / L, 0, 1); return Math.hypot(t.x - ab.x * k, t.y - ab.y * k, t.z - ab.z * k) - r; }; };
