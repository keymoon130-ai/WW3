/* ---------- 숭례문 and 광화문, built from photographs (2026-12-31): an ashlar base one can see through, a brick parapet round its top, red posts,
   the bracket sets under the eaves, every rafter, every row of tiles, the plastered ridges with their figures ----------
   Everything of one colour scheme goes into one bag (kgBag): a gate is three draws however many sticks it has. */
function kgBag() {
  const P0 = [], N0 = [], C0 = [], I0 = [], c = new THREE.Color(), X = v3(), Y = v3(), Z = v3(), q = v3();
  const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const B = {
    n: () => P0.length / 3,
    vert(p, n, k = 1) { P0.push(p.x, p.y, p.z); N0.push(n.x, n.y, n.z); C0.push(c.r * k, c.g * k, c.b * k); return P0.length / 3 - 1; },
    color(h) { c.set(h); return B; },
    /* a box with its own axes: centre o, half sizes along X, Y, Z */
    raw(o, hx, hy, hz, k = 1) { for (let f = 0; f < 6; f++) { const [a, b, d] = D[f], n = v3().addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(Z, d), s = P0.length / 3; const u = f < 2 ? Y : f < 4 ? Z : X, v = f < 2 ? Z : f < 4 ? X : Y, hu = f < 2 ? hy : f < 4 ? hz : hx, hv = f < 2 ? hz : f < 4 ? hx : hy, hn = f < 2 ? hx : f < 4 ? hy : hz;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { q.copy(o).addScaledVector(n, hn).addScaledVector(u, i * hu).addScaledVector(v, j * hv); B.vert(q, n, k); } if (a + b + d > 0) I0.push(s, s + 1, s + 2, s, s + 2, s + 3); else I0.push(s, s + 2, s + 1, s, s + 3, s + 2); } return B; },
    box(x, y, z, w, h, d, k = 1) { X.set(1, 0, 0); Y.set(0, 1, 0); Z.set(0, 0, 1); return B.raw(v3(x, y, z), w / 2, h / 2, d / 2, k); },
    /* a stick from a to b */
    bar(a, b, w, h, k = 1) { Z.subVectors(b, a); const L = Z.length(); if (L < 1e-3) return B; Z.divideScalar(L); X.crossVectors(Math.abs(Z.y) > 0.98 ? v3(1, 0, 0) : v3(0, 1, 0), Z).normalize(); Y.crossVectors(Z, X); return B.raw(v3().addVectors(a, b).multiplyScalar(0.5), w / 2, h / 2, L / 2, k); },
    post(x, y0, y1, z, r, n = 10) { const s = P0.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * TAU, nn = v3(Math.cos(a), 0, Math.sin(a)); B.vert(v3(x + nn.x * r, y0, z + nn.z * r), nn); B.vert(v3(x + nn.x * r, y1, z + nn.z * r), nn); } for (let i = 0; i < n; i++) { const a = s + i * 2; I0.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return B; },
    tri(a, b, d) { I0.push(a, b, d); return B; },
    mesh(mat0, par) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N0, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C0, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P0.length / 3 * 2), 2)); g.setIndex(I0); const m = new THREE.Mesh(g, mat0); m.castShadow = m.receiveShadow = true; par.add(m); return m; },
  }; return B;
}
const kgM = (k, o) => MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial(o)), kgWoodMat = () => kgM('kgWood', { roughness: 0.72, vertexColors: true }), kgTileMat = () => kgM('kgTile', { roughness: 0.62, vertexColors: true });
/* large ashlar, no two blocks the same tone, the joints weathered, the foot darker */
const kgStoneT = () => ysTex('kgStone', 512, 512, (c, w, h) => { noiseFill(c, w, h, '#8e8068', 0.05, 2600, 2); const row = 64; for (let y = 0, r = 0; y < h; y += row, r++) { let x = -(r * 37 % 60); while (x < w) { const bw = 70 + ((r * 53 + x * 7) % 61 + 61) % 61, t = rnd(); c.fillStyle = t < 0.16 ? 'rgba(212,204,188,.5)' : t < 0.55 ? `rgba(70,58,42,${0.08 + rnd() * 0.2})` : `rgba(190,172,140,${0.06 + rnd() * 0.16})`; c.fillRect(x + 1, y + 1, bw - 2, row - 2); c.fillStyle = 'rgba(38,32,24,.75)'; c.fillRect(x, y, 2, row); c.fillStyle = 'rgba(235,225,200,.16)'; c.fillRect(x + 2, y + 2, bw - 4, 2); x += bw; } c.fillStyle = 'rgba(38,32,24,.8)'; c.fillRect(0, y, w, 2); }
  for (let i = 0; i < 40; i++) { const x = rnd() * w, l = 40 + rnd() * 200, g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(30,26,20,.28)'); g.addColorStop(1, 'rgba(30,26,20,0)'); c.save(); c.translate(x, rnd() * h); c.fillStyle = g; c.fillRect(0, 0, 3 + rnd() * 9, l); c.restore(); } });
const kgBrickT = () => ysTex('kgBrick', 256, 128, (c, w, h) => { c.fillStyle = '#d9d4c6'; c.fillRect(0, 0, w, h); for (let y = 0, r = 0; y < h; y += 16, r++) for (let x = -(r % 2) * 24; x < w; x += 48) { const v = 92 + rnd() * 30 | 0; c.fillStyle = `rgb(${v + 6},${v + 2},${v - 6})`; c.fillRect(x + 3, y + 3, 42, 9); } });
/* the base as one block with its gateways cut right through: faces on +z and -z */
function kgBase(g, w, d, h, arches, lean = 1.6) {
  const st = kgStoneT(); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(1 / 8, 1 / 8); const m = kgM('kgBase', { map: st, roughness: 0.92 });
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2 - lean, h); sh.lineTo(-w / 2 + lean, h); sh.lineTo(-w / 2, 0);
  for (const [x, aw, ah] of arches) { const p = new THREE.Path(); p.moveTo(x - aw / 2, 0.02); p.lineTo(x - aw / 2, ah - aw / 2); p.absarc(x, ah - aw / 2, aw / 2, Math.PI, 0, true); p.lineTo(x + aw / 2, 0.02); p.lineTo(x - aw / 2, 0.02); sh.holes.push(p); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 14 }); geo.translate(0, 0, -d / 2); const b = new THREE.Mesh(geo, m); b.castShadow = b.receiveShadow = true; g.add(b);
  const B = kgBag(); for (const [x, aw, ah] of arches) for (const e of [-1, 1]) { const n = 13, R = aw / 2, yc = ah - R; for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n + 0.012, a1 = Math.PI * (i + 1) / n - 0.012, am = (a0 + a1) / 2, r = R + 0.48; B.color(i % 3 ? 0x9a8c74 : 0xaa9e88).bar(v3(x + Math.cos(am) * R, yc + Math.sin(am) * R, e * (d / 2 + 0.05)), v3(x + Math.cos(am) * (R + 0.95), yc + Math.sin(am) * (R + 0.95), e * (d / 2 + 0.05)), r * (a1 - a0) + (R + 0.95 - r) * (a1 - a0) * 0.6, 0.24); }
    for (const s of [-1, 1]) for (let y = 0; y < yc - 0.1; y += 0.9) B.color(0x9a8c74).box(x + s * (R + 0.42), y + 0.44, e * (d / 2 + 0.05), 0.92, 0.85, 0.24); }
  B.mesh(kgWoodMat(), g);
  /* the parapet: grey brick, white joints, a tiled cap */
  const bt = kgBrickT(); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; const bm = kgM('kgBrick', { map: bt, roughness: 0.9 }), W1 = w - lean * 2 - 0.4, D1 = d - 0.4, cap = mat('kgCap', { color: 0x4c4e50, rough: 0.8 });
  const wall = (x, z, lw, ld) => { const me = new THREE.Mesh(hgBoxUV(lw, 1.35, ld, 2.4, 1.2), bm); me.position.set(x, h + 0.675, z); me.castShadow = me.receiveShadow = true; g.add(me); const cp = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.3, 0.16, ld + 0.3), cap); cp.position.set(x, h + 1.42, z); g.add(cp); };
  for (const e of [-1, 1]) { wall(0, e * D1 / 2, W1, 0.45); wall(e * W1 / 2, 0, 0.45, D1); }
}
/* a hipped, two-way curved roof over a body w0 x d0: tiles row by row, rafters, plastered ridges. hole(x, z): true where the fire took it */
function kgRoof(W, T, y, w, d, h, o = {}) {
  const r = o.ridge ?? 0.45, up = o.up ?? 1.2, hw = w / 2, hd = d / 2, soot = o.soot || (() => 1), hole = o.hole || (() => false), out = o.out ?? 3;
  const Yt = (x, z) => { const au = Math.min(1, Math.abs(x) / hw), av = Math.min(1, Math.abs(z) / hd), mu = Math.max(0, (au - r) / (1 - r)), m = Math.max(mu, av); return y + h * Math.pow(1 - m, 1.55) + up * Math.pow(au, 6) * Math.pow(av, 1.5) + up * 0.8 * Math.pow(av, 6) * Math.pow(au, 3); };
  /* one slope: s along the eave, k 0 at the eave .. 1 at the top of that row */
  const slope = (front, e) => { const L = front ? w : d, n = Math.round(L / 0.46), pt = (s, k) => { if (front) { const mu = Math.max(0, (Math.abs(s) / hw - r) / (1 - r)); return [s, e * hd * lerp(1, mu, k)]; } const a = r + (1 - r) * Math.abs(s) / hd; return [e * hw * lerp(1, a, k), s]; };
    const K = 9, nrm = v3(), a = v3(), b = v3();
    for (let i = 0; i < n; i++) { const s0 = -L / 2 + i * L / n, s1 = s0 + L / n, sm = (s0 + s1) / 2, wd = L / n; let prev = null;
      for (let j = 0; j <= K; j++) { const k = j / K, ring = []; const [xm, zm] = pt(sm, k), dead = hole(xm, zm);
        const [xa, za] = pt(sm, Math.max(0, k - 0.05)), [xb, zb] = pt(sm, Math.min(1, k + 0.05)); a.set(xb - xa, Yt(xb, zb) - Yt(xa, za), zb - za); b.set(front ? 1 : 0, 0, front ? 0 : 1); nrm.crossVectors(a, b); if (nrm.y < 0) nrm.negate(); nrm.normalize();
        const [px0, pz0] = pt(s0, k), [px1, pz1] = pt(s1, k), side = v3(front ? 1 : 0, 0, front ? 0 : 1), sk = soot(xm, Yt(xm, zm), zm), tone = (0.86 + 0.22 * Math.abs(Math.sin(i * 12.9 + j * 4.1))) * sk;
        /* the flat tile, then the round one standing on the joint: five points across a row */
        T.color(0x4b4e52); const base = (x, z, dy, nn, kk) => ring.push(T.vert(v3(x, Yt(x, z) + dy, z), nn, tone * kk));
        base(px0, pz0, 0, nrm, 0.62); const cx = xm, cz = zm, hwT = wd * 0.27; for (const [u, v0, tilt] of [[-1, 0.02, -0.9], [-0.6, 0.12, -0.5], [0, 0.17, 0], [0.6, 0.12, 0.5], [1, 0.02, 0.9]]) { const nn = nrm.clone().addScaledVector(side, tilt).normalize(); ring.push(T.vert(v3(cx + side.x * u * hwT, Yt(cx, cz) + v0, cz + side.z * u * hwT), nn, tone * (u ? 1 : 1.12))); } base(px1, pz1, 0, nrm, 0.62);
        if (prev && !dead && !prev.dead) for (let q = 0; q < 6; q++) { const A = prev[q], B1 = prev[q + 1], C = ring[q], D = ring[q + 1]; const flip = front ? e > 0 : e < 0; if (flip) T.tri(A, B1, C).tri(B1, D, C); else T.tri(A, C, B1).tri(B1, C, D); }
        if (!j && !dead) { const e0 = Yt(xm, zm) + 0.05; T.color(0x5c6064).box(xm, e0 - 0.02, zm, front ? wd * 0.6 : 0.1, 0.26, front ? 0.1 : wd * 0.6, sk); } /* the round end tile */
        ring.dead = dead; prev = ring; } } };
  for (const e of [-1, 1]) { slope(true, e); slope(false, e); }
  /* under it: two layers of rafters, square ones over round ones, running out from the wall and fanning at the corners; the board above them */
  const bw = hw - out, bd = hd - out, rf = (s, front, e) => { const [ex, ez] = front ? [s, e * hd] : [e * hw, s]; let ix, iz; if (front) { ix = clamp(s, -bw, bw); iz = e * bd; } else { ix = e * bw; iz = clamp(s, -bd, bd); } const ey = Yt(ex, ez) - 0.2, iy = y + 0.75 + (o.lift || 0), k = soot(ex, ey, ez), A = v3(ix, iy, iz), E = v3(ex * 0.985, ey - 0.05, ez * 0.985); if (hole(ex * 0.8, ez * 0.8) && rnd() < 0.4) return;
      W.color(0x1f4a40).bar(A, E.clone().lerp(A, 0.3), 0.17, 0.17, k); const t0 = E.clone().lerp(A, 0.55).add(v3(0, 0.13, 0)); W.color(0x255a4c).bar(t0, E, 0.14, 0.15, k); W.color(0xc4482a).bar(E.clone().lerp(A, 0.3).add(v3(0, 0.005, 0)), E.clone().lerp(A, 0.34), 0.185, 0.185, k); W.color(0xd0502c).bar(E.clone().lerp(A, 0.01), E.clone().lerp(A, -0.012), 0.16, 0.17, k); };
  for (const e of [-1, 1]) { const nf = Math.round(w / 0.44), ns = Math.round(d / 0.44); for (let i = 0; i <= nf; i++) rf(-hw + i * w / nf, true, e); for (let i = 1; i < ns; i++) rf(-hd + i * d / ns, false, e);
    for (const f of [-1, 1]) { const A = v3(e * bw, y + 0.6 + (o.lift || 0), f * bd), E = v3(e * hw, Yt(hw, hd) - 0.28, f * hd); W.color(0xc8512e).bar(A, E, 0.34, 0.42, soot(E.x, E.y, E.z)); } } /* the red corner beams */
  /* the soffit: boards between rafters and tiles, seen from below */
  { const N = 26, M = 16, id = []; W.color(0x20332d); for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = -hw + w * i / N, z = -hd + d * j / M; id.push(W.vert(v3(x, Yt(x, z) - 0.09, z), v3(0, -1, 0), soot(x, y, z))); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const x = -hw + w * (i + 0.5) / N, z = -hd + d * (j + 0.5) / M; if (hole(x, z)) continue; const a = id[i * (M + 1) + j], b = a + 1, c = a + M + 1, e = c + 1; W.tri(a, c, b).tri(b, c, e); } }
  /* the ridges: white plaster under a dark cap. The main one sags in the middle; the hips run down it and out to the corners, with the row of figures */
  const rl = hw * r, white = 0xd4d2ca, ridge = (pts, hh, ww, cap = true) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], k = soot(a.x, a.y, a.z); T.color(white).bar(a, b, ww, hh, k); if (cap) T.color(0x3c3f42).bar(a.clone().add(v3(0, hh / 2 + 0.07, 0)), b.clone().add(v3(0, hh / 2 + 0.07, 0)), ww + 0.14, 0.15, k); } };
  if (!o.under) { const M = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; M.push(v3(u * rl, y + h + 0.32 + 0.42 * u * u, 0)); } ridge(M, 0.85, 0.5); for (const e of [-1, 1]) { const q = M[e < 0 ? 0 : 12], k = soot(q.x, q.y, 0); T.color(0x2c2e30).box(q.x, q.y + 0.5, 0, 0.75, 1.5, 0.62, k).box(q.x - e * 0.32, q.y + 1.25, 0, 0.5, 0.55, 0.5, k).box(q.x - e * 0.6, q.y + 1.5, 0, 0.3, 0.3, 0.34, k); } }
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const H = [], k0 = o.under ?? 0; for (let i = 0; i <= 10; i++) { const k = lerp(k0, 0.97, i / 10), x = e * hw * (r + (1 - r) * k), z = f * hd * k; H.push(v3(x, Yt(x, z) + 0.3, z)); } ridge(H, 0.52, 0.42); for (let i = 0; i < 7; i++) { const p = H[10].clone().lerp(H[7], i / 7), k = soot(p.x, p.y, p.z); T.color(0x26282a).box(p.x, p.y + 0.5, p.z, 0.17, 0.4, 0.17, k).box(p.x, p.y + 0.76, p.z, 0.12, 0.14, 0.12, k); } const q = H[7]; T.color(0x2c2e30).box(q.x, q.y + 0.55, q.z, 0.4, 0.7, 0.4, soot(q.x, q.y, q.z)); }
  return Yt;
}
/* the painted beam round the head of the posts */
const kgBeamT = () => ysTex('kgBeam', 512, 64, (c, w, h) => { c.fillStyle = '#1f5a4c'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 128) { c.fillStyle = '#2a7a68'; c.fillRect(x + 34, 8, 60, h - 16); for (const s of [0, 1]) { const X = x + (s ? 128 : 0), k = s ? -1 : 1; ['#c4482a', '#e8b050', '#3a6ab0', '#e6e0d0'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.moveTo(X, 6 + i * 5); c.lineTo(X + k * (30 - i * 7), h / 2); c.lineTo(X, h - 6 - i * 5); c.fill(); }); } c.fillStyle = '#d8b040'; c.beginPath(); c.arc(x + 64, h / 2, 9, 0, TAU); c.fill(); c.fillStyle = '#c4482a'; c.beginPath(); c.arc(x + 64, h / 2, 4, 0, TAU); c.fill(); } c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, h - 5, w, 5); });
/* the pavilion: o as hgPavilion's (w1,d1,h1 lower storey, w2,d2,h2 upper, rh1, rh2 the roofs, gap), bays [front, side], sign: the board's letters.
   o.fire: how far the fire went, 0..1 (soot; above 0.5 the west part of the upper roof is gone) */
function kgPavilion(g, y0, o) {
  const W = kgBag(), T = kgBag(), fire = o.fire || 0, [bx, bz] = o.bays || [5, 2], bt = kgBeamT(); bt.wrapS = THREE.RepeatWrapping; const bm = kgM('kgBeamM' + (fire > 0.5 ? 'b' : ''), { map: bt, color: fire > 0.5 ? 0x9a948c : 0xffffff, roughness: 0.7 });
  const y2 = y0 + 0.4 + o.h1 + (o.gap ?? 1.6), top = y2 + o.h2, fx = -o.w2 * 0.24, soot = (x, y, z) => (fire ? clamp(1 - fire * (0.55 * Math.exp(-(((x - fx) / 8) ** 2)) * smooth(clamp((y - y0) / 6, 0, 1)) + 0.32 * (0.5 + 0.5 * Math.sin(x * 0.9 + z * 1.3 + y))) * 1.25, 0.09, 1) : 1);
  const hole = fire > 0.5 ? (x, z) => { const a = (x - fx) / (3.4 + Math.sin(z * 2.1) * 0.7), b = (z - 1.4) / (3.6 + Math.sin(x * 1.7) * 0.8); return a * a + b * b < 1; } : null;
  W.color(0x6e6558).box(0, y0 + 0.2, 0, o.w1 + 2.4, 0.4, o.d1 + 2.4);
  const storey = (w, d, h, y, open) => { const hx = w / 2, hz = d / 2;
    for (let i = 0; i <= bx; i++) for (let j = 0; j <= bz; j++) { if (i && i < bx && j && j < bz) continue; const x = -hx + w * i / bx, z = -hz + d * j / bz; W.color(0x7a2c1e).post(x, y, y + h, z, 0.3); W.color(0x8c8474).box(x, y + 0.1, z, 0.85, 0.2, 0.85); }
    /* between the posts: panelled doors below, a lattice above, all set back a little */
    const bay = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), fz = Math.abs(x1 - x0) > 0.1, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, k = soot(xm, y + 2, zm), bb = (u, yy, ww, hh, dd, col, off = 0) => W.color(col).box(xm + (fz ? u : off), yy, zm + (fz ? off : u), fz ? ww : dd, hh, fz ? dd : ww, k);
      const s = fz ? Math.sign(zm) : Math.sign(xm), n = Math.max(2, Math.round(L / 1.15)); bb(0, y + h * 0.5 - 0.3, L - 0.5, h - 0.8, 0.1, open ? 0x1a1210 : 0x3c1a12, -s * 0.12);
      for (let i = 0; i < n; i++) { const u = -L / 2 + (i + 0.5) * L / n; bb(u, y + 0.75, L / n - 0.1, 1.15, 0.1, 0x8a3422); bb(u, y + 0.75, L / n - 0.42, 0.75, 0.13, 0x2c6050); for (let q = -2; q <= 2; q++) bb(u + q * (L / n - 0.14) / 5, y + 1.4 + (h - 2.6) / 2, 0.05, h - 2.6, 0.08, 0x6a3a24); for (let q = 0; q < 4; q++) bb(u, y + 1.5 + q * (h - 2.8) / 3, L / n - 0.12, 0.05, 0.09, 0x6a3a24); } };
    for (const e of [-1, 1]) { for (let i = 0; i < bx; i++) bay(-hx + w * i / bx, e * hz, -hx + w * (i + 1) / bx, e * hz); for (let j = 0; j < bz; j++) bay(e * hx, -hz + d * j / bz, e * hx, -hz + d * (j + 1) / bz); }
    for (const e of [-1, 1]) { const a = new THREE.Mesh(hgBoxUV(w + 0.7, 0.75, 0.42, 4.4, 0.75), bm); a.position.set(0, y + h - 0.6, e * hz); g.add(a); const b = new THREE.Mesh(hgBoxUV(0.42, 0.75, d + 0.7, 4.4, 0.75), bm); b.position.set(e * hx, y + h - 0.6, 0); g.add(b); }
    /* the bracket sets: arms stepping out one over the other, tips red and white; between them the painted board */
    const set = (x, z, nx, nz) => { const k = soot(x, y + h, z), tx = -nz, tz = nx; for (let q = 0; q < 3; q++) { const f = 0.3 + q * 0.42, yy = y + h - 0.12 + q * 0.32, c = v3(x + nx * f * 0.5, yy, z + nz * f * 0.5), a = v3(nx, 0, nz).multiplyScalar(f * 0.5 + 0.42); W.color(q % 2 ? 0x2f7a66 : 0x245f50).bar(c.clone().sub(a), c.clone().add(a), 0.2, 0.2, k); W.color(0xd06038).bar(c.clone().add(a), c.clone().addScaledVector(a, 1.09), 0.21, 0.21, k); const l = 0.36 + q * 0.15, e = v3(x + nx * f, yy + 0.02, z + nz * f); W.color(0x2f7a66).bar(e.clone().add(v3(-tx * l, 0, -tz * l)), e.clone().add(v3(tx * l, 0, tz * l)), 0.16, 0.18, k); for (const s of [-1, 1]) W.color(0xd8c080).box(e.x + s * tx * l, yy + 0.14, e.z + s * tz * l, 0.2, 0.12, 0.2, k); } };
    const nf = bx * 3, ns = bz * 3; for (const e of [-1, 1]) { for (let i = 0; i <= nf; i++) set(-hx + w * i / nf, e * hz, 0, e); for (let j = 1; j < ns; j++) set(e * hx, -hz + d * j / ns, e, 0); }
    W.color(0x7c3a28).box(0, y + h + 0.3, 0, w + 0.1, 1.15, d + 0.1, 0.8); };
  storey(o.w1, o.d1, o.h1, y0 + 0.4, true); storey(o.w2, o.d2, o.h2, y2, false);
  /* the lower roof is a skirt round the upper storey; the upper one covers all */
  kgRoof(W, T, y0 + 0.4 + o.h1 + 0.1, o.w1 + 7.4, o.d1 + 7.4, (o.rh1 ?? 3.2) + 0.6, { ridge: 0.42, up: 1.0, soot, under: 0.42, out: 3.4 });
  kgRoof(W, T, top + 0.1, o.w2 + 8, o.d2 + 8, o.rh2 ?? 5.6, { ridge: 0.5, up: 1.2, soot, hole, out: 3.7 });
  /* where the roof burnt through: the purlins and what is left of the rafters over a black hollow */
  if (hole) { for (let i = -4; i <= 4; i++) { const x = fx + i * 0.85, e = rnd() * 1.6; W.color(0x14110f).bar(v3(x, top + 0.9, 5.6), v3(x + rnd() * 0.3, top + 3.6 - e, 1.6 - e * 0.5), 0.2, 0.22); } for (const [yy, z] of [[1.5, 4.4], [2.6, 2.9]]) W.color(0x100e0c).bar(v3(fx - 4.6, top + yy, z), v3(fx + 4.4, top + yy - 0.5, z), 0.3, 0.3); }
  W.mesh(kgWoodMat(), g); T.mesh(kgTileMat(), g);
  if (o.sign) { const v = o.sign.v, sw = v ? 1.7 : 4.2, sh = v ? 3.2 : 1.6, t = canvasTex(v ? 136 : 336, v ? 256 : 128, (c, w, h) => { c.fillStyle = o.sign.bg || '#14120f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2c1e'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = o.sign.fg || '#efe8d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [...o.sign.t]; if (v) { c.font = 'bold 68px serif'; L.forEach((q, i) => c.fillText(q, w / 2, 56 + i * 72)); } else { c.font = 'bold 86px serif'; L.forEach((q, i) => c.fillText(q, w * (i + 0.62) / (L.length + 0.24), h / 2 + 4)); } });
    const s = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, 0.16), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }) : mat('kgSignE', { color: 0x4a2018, rough: 0.8 })))); s.position.set(0, top - 0.2 - (v ? 0.5 : 0), o.d2 / 2 + 1.9); s.rotation.x = 0.2; g.add(s); }
}
