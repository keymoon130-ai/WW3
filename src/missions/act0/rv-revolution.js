/* =========================================================
   0막 「혁명」 · 「장악」 (테스트판) — 2031년 9월 9일, 평양
   김선철(혁명파) 시점.
   혁명: 박람회장 검문 → 군중 속 착석 → 수령 김전성 입장·연설 → 후계자 김신성이 마이크를 잡는 순간 무대 아래 폭발
         → 오광명이 일으켜 권총을 건넴 → 경호원·보위부와 교전하며 탈출 → 쇠지렛대 든 사람들 트럭
   장악: 트럭 행렬 → 주석궁 광장 (전차가 군중에 발포, 분노한 군중이 전차를 덮침, 기관총 진지) → 정문
         → 대계단 홀 돌격 (혁명군이 우수수 쓰러져도 계속 올라감) → 조선중앙TV, "동무들, 조선은 이제 하나요."
   민간인을 쏘면 civilianShot()이 미션을 끝낸다(공용).
   ========================================================= */
const RV_ENV = { sky: [0x6d98c4, 0xbcd0de, 0xd6dad6], glow: 0xfff0d0, glowDir: [0.4, 0.3, 0.3], fog: 0xc4ccd0, fogD: 0.0021, hemi: [0xdfe8f0, 0x6a6458, 1.0], sun: [0xfff2dc, 1.45], sunDir: [0.45, 0.85, 0.4], exposure: 1.0, viewDist: 600, snow: 0, battle: 0, windSnd: 0.15 };
const RV_ENV_IN = Object.assign({}, RV_ENV, { hemi: [0xfff2e2, 0x8a7864, 1.55], sun: [0xfff2dc, 1.1], fogD: 0.0012 }); /* the hall: lit from inside, so the sky light carries more */
const RV_DATE = '2031년 9월 9일';
const RV_CLOTH = [0xe8e8e2, 0xe2e0d8, 0xd8d6cc, 0x2a2e36, 0x33373e, 0x474b50, 0x5a5e55, 0x3a4a3e, 0x6a6f74, 0xc8c2b0];
const RV_HANBOK = [0xd8607a, 0x5a7ad0, 0xe0b850, 0x9a5ab8, 0xf0f0f0, 0x4aa08a];
const RV_SKIN = [0xc49a7c, 0xb88a6c, 0xcfa688, 0xb07e62];

/* ---------------- a portrait of the (fictional) leader, painted on a canvas ---------------- */
const RV_TEX = {};
function rvPortraitTex(young) {
  const k = young ? 'py' : 'po'; if (RV_TEX[k]) return RV_TEX[k];
  return (RV_TEX[k] = canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#b8923e'; g.fillRect(0, 0, w, h); g.fillStyle = '#6e1810'; g.fillRect(8, 8, w - 16, h - 16);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5e86b8'); gr.addColorStop(1, '#c4d2e2'); g.fillStyle = gr; g.fillRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#25272b'; g.beginPath(); g.moveTo(30, h - 16); g.quadraticCurveTo(w / 2, 190, w - 30, h - 16); g.fill();
    g.fillStyle = '#1b1c1f'; g.beginPath(); g.moveTo(w / 2 - 26, 214); g.lineTo(w / 2, 262); g.lineTo(w / 2 + 26, 214); g.fill();
    g.fillStyle = '#d8a684'; g.fillRect(w / 2 - 20, 180, 40, 30);
    g.beginPath(); g.ellipse(w / 2, 136, young ? 50 : 56, 64, 0, 0, TAU); g.fill();
    g.fillStyle = '#c99476'; g.beginPath(); g.ellipse(w / 2 - (young ? 50 : 56), 140, 8, 14, 0, 0, TAU); g.ellipse(w / 2 + (young ? 50 : 56), 140, 8, 14, 0, 0, TAU); g.fill();
    g.fillStyle = '#141210'; g.beginPath(); g.ellipse(w / 2, young ? 86 : 90, young ? 54 : 58, young ? 30 : 26, 0, Math.PI, TAU); g.fill();
    if (young) { g.fillRect(w / 2 - 54, 82, 108, 12); } else { g.fillStyle = '#5a5654'; g.fillRect(w / 2 - 58, 92, 10, 30); g.fillRect(w / 2 + 48, 92, 10, 30); }
    g.fillStyle = '#2a201a'; g.fillRect(w / 2 - 34, 118, 24, 5); g.fillRect(w / 2 + 10, 118, 24, 5);
    g.fillStyle = '#1a1412'; g.fillRect(w / 2 - 30, 128, 14, 5); g.fillRect(w / 2 + 16, 128, 14, 5);
    g.strokeStyle = '#a0705a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 132); g.lineTo(w / 2 - 6, 156); g.lineTo(w / 2 + 4, 158); g.stroke();
    g.strokeStyle = '#8a4a3e'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, 160, 18, 0.25, Math.PI - 0.25); g.stroke();
  }));
}
function rvBannerTex(text, col = '#b81c1c') {
  const k = 'b' + text + col; if (RV_TEX[k]) return RV_TEX[k];
  return (RV_TEX[k] = canvasTex(128, 768, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#f4e8c0'; g.fillRect(6, 6, w - 12, 4); g.fillRect(6, h - 10, w - 12, 4);
    g.font = `bold 78px ${typeof signFont === 'function' ? signFont() : 'sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const ch = [...text], step = (h - 60) / ch.length; ch.forEach((c, i) => g.fillText(c, w / 2, 40 + step * (i + 0.5))); }));
}
function rvSlogan(x, y, z, w, h, text, rotY = 0, col = '#b81c1c') {
  const t = canvasTex(1024, 128, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = '#f6eac4'; g.font = `bold 84px ${typeof signFont === 'function' ? signFont() : 'sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 4); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = rotY; G.staticRoot.add(m); return m;
}
/* the lamp posts of the plaza (stacked rings of white lanterns on a tall pole, as in the reference photo) */
function rvLantern(x, z, h = 9.5) {
  const pole = mat('rvpole', { color: 0xdedcd6, rough: 0.5 }), lan = mat('rvlan', { color: 0xf4f2ea, rough: 0.6, emissive: 0xfff6e0, ei: 0.25 }), red = mat('rvlred', { color: 0x9a2a24, rough: 0.6 });
  addMesh(new THREE.CylinderGeometry(0.16, 0.22, h, 10), pole, x, h / 2, z);
  addMesh(new THREE.CylinderGeometry(0.55, 0.6, 0.5, 12), pole, x, 0.25, z);
  for (const [ry, r, n] of [[h - 0.2, 1.7, 14], [h - 1.7, 1.25, 11]]) {
    addMesh(new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.18, 24), red, x, ry - 0.45, z, { cast: false });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; addMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.55, 8), lan, x + Math.cos(a) * r, ry, z + Math.sin(a) * r, { cast: false }); }
  }
  addMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 10), lan, x, h + 0.4, z, { cast: false });
  addCollider(x - 0.3, 0, z - 0.3, x + 0.3, h, z + 0.3);
}
/* a stone balustrade with trimmed round bushes beside it, as along the plaza edge */
function rvBalustrade(x0, z0, x1, z1) {
  const st = mat('rvstone', { map: 'concrete', color: 0xe4e2dc, rough: 0.7 }), bush = mat('rvbush', { color: 0x3c5a2a, rough: 1 });
  const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  addBox(cx, 0, cz, L, 0.95, 0.35, st, { rotY: ry, tile: 2 }); addBox(cx, 0.95, cz, L, 0.14, 0.5, st, { rotY: ry, collide: false });
  const n = Math.floor(L / 5); for (let i = 0; i <= n; i++) { const k = i / Math.max(1, n), px = lerp(x0, x1, k), pz = lerp(z0, z1, k); addBox(px, 0, pz, 0.6, 1.25, 0.6, st, { collide: false });
    if (i < n) { const bx = lerp(x0, x1, (i + 0.5) / n) + Math.sin(ry) * 1.3, bz = lerp(z0, z1, (i + 0.5) / n) + Math.cos(ry) * 1.3; addMesh(new THREE.SphereGeometry(1.05, 10, 8), bush, bx, 0.75, bz, { scale: 1 }); } }
}

/* =========================================================
   the crowd: thousands of people as instanced figures (body, head, arms), animated in bulk
   modes: sit · stand · clap · cheer · walk · run · cower · throng (fists up) · push · dead
   ========================================================= */
const _cm = new THREE.Matrix4(), _cm2 = new THREE.Matrix4(), _cm3 = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _ce = new THREE.Euler(0, 0, 0, 'YXZ'), _cp = v3(), _cs = v3();
class RvCrowd {
  constructor(max, o = {}) {
    this.max = max; this.n = 0; this.p = [];
    const bG = new THREE.CapsuleGeometry(0.19, 1.0, 2, 8); bG.translate(0, 0.69, 0);
    const hG = new THREE.SphereGeometry(0.12, 10, 8); hG.scale(0.92, 1.12, 1);
    const aG = new THREE.BoxGeometry(0.075, 0.62, 0.08); aG.translate(0.255, -0.31, 0); const aG2 = aG.clone(); aG2.translate(-0.51, 0, 0);
    const arms = new THREE.BufferGeometry(); { const p1 = aG.attributes.position.array, p2 = aG2.attributes.position.array, n1 = aG.attributes.normal.array, n2 = aG2.attributes.normal.array;
      const pos = new Float32Array(p1.length + p2.length); pos.set(p1); pos.set(p2, p1.length); const nor = new Float32Array(n1.length + n2.length); nor.set(n1); nor.set(n2, n1.length);
      const i1 = aG.index.array, idx = new Uint16Array(i1.length * 2); idx.set(i1); for (let i = 0; i < i1.length; i++) idx[i1.length + i] = i1[i] + p1.length / 3;
      arms.setAttribute('position', new THREE.BufferAttribute(pos, 3)); arms.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); arms.setIndex(new THREE.BufferAttribute(idx, 1)); }
    const mk = (geo, m) => { const im = new THREE.InstancedMesh(geo, m, max); im.count = 0; im.frustumCulled = false; im.castShadow = o.shadow !== false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.world.add(im); return im; };
    this.body = mk(bG, new THREE.MeshStandardMaterial({ roughness: 0.9 })); this.head = mk(hG, new THREE.MeshStandardMaterial({ roughness: 0.75 })); this.arms = mk(arms, new THREE.MeshStandardMaterial({ roughness: 0.9 }));
    const hrG = new THREE.SphereGeometry(0.128, 10, 6, 0, TAU, 0, Math.PI * 0.52); hrG.scale(0.94, 1.08, 1.06); hrG.rotateX(-0.32); hrG.translate(0, 0.012, 0.008); this.hair = mk(hrG, new THREE.MeshStandardMaterial({ roughness: 0.85 }));
    this.head.castShadow = false; this.arms.castShadow = false; this.hair.castShadow = false;
    (G.crowds = G.crowds || []).push(this);
    this.floor = o.floor || null; this.cap = o.cap ?? 110; this.range = o.range ?? 100; this.pool = new Map(); this.lodT = 0; this.mkQ = []; this.blockers = o.blockers || null; this.tripMul = o.tripMul ?? 1;
    G.updaters.push((dt) => { if (!this.body.parent) return true; this.lod(dt); this.update(dt); });
  }
  add(x, z, o = {}) {
    if (this.n >= this.max) return -1; const i = this.n++;
    const hb = Math.random() < (o.hanbok ?? 0.12), col = new THREE.Color(o.color ?? (hb ? pick(RV_HANBOK) : pick(RV_CLOTH)));
    this.p.push({ col: col.getHex(), x, z, y: o.y ?? 0, yaw: o.yaw ?? 0, mode: o.mode || 'stand', t: rand(0, 9), ph: rand(0, TAU), v: 0, tx: x, tz: z, speed: o.speed ?? rand(1.2, 1.6), alive: true, gone: false, sy: o.sy ?? rand(0.94, 1.06), fd: 1, ff: 0, nm: null, nt: 0, path: null, then: null, hb, fixed: !!o.fixed });
    this.body.setColorAt(i, col); this.arms.setColorAt(i, col); this.head.setColorAt(i, new THREE.Color(pick(RV_SKIN))); this.hair.setColorAt(i, new THREE.Color(Math.random() < 0.12 ? 0x7a7672 : 0x15110e));
    this.body.count = this.head.count = this.arms.count = this.hair.count = this.n;
    this.body.instanceColor.needsUpdate = this.arms.instanceColor.needsUpdate = this.head.instanceColor.needsUpdate = this.hair.instanceColor.needsUpdate = true;
    return i;
  }
  /* the nearest people (up to cap, within range of the camera) are drawn as full figures with faces, hair and joints; the rest stay instanced */
  lod(dt) {
    this.lodT -= dt;
    if (this.lodT <= 0) { this.lodT = 0.2; const cx = camera.position.x, cz = camera.position.z, R2 = this.range * this.range, cand = [];
      for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (q.gone) continue; const d2 = (q.x - cx) ** 2 + (q.z - cz) ** 2; if (d2 < R2 * (q.fa ? 1.2 : 1)) cand.push([d2 - (q.fa ? 40 : 0), i]); }
      cand.sort((a, b) => a[0] - b[0]); const keep = new Set(); for (let k = 0; k < Math.min(this.cap, cand.length); k++) keep.add(cand[k][1]);
      for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (q.fa && (!keep.has(i) || q.gone)) this.release(q); }
      this.mkQ = [...keep].filter((i) => !this.p[i].fa);
      for (const i of keep) { const q = this.p[i]; if (q.fa) soldierLod(q.fa.m, Math.hypot(q.x - cx, q.z - cz)); } }
    /* a few new figures a frame, so nothing stalls */
    for (let n = 0; n < 6 && this.mkQ.length; n++) { const q = this.p[this.mkQ.shift()]; if (q && !q.fa && !q.gone) this.acquire(q); }
  }
  acquire(q) {
    let L = this.pool.get(q.col), fa = L && L.pop();
    if (!fa) { const m = makeSoldierMesh('rok', { civ: q.col, unarmed: true }); m.root.rotation.order = 'YXZ'; fa = { m, pos: v3(), yaw: 0, walk: 0, ph: rand(0, 9), pp: { mode: 'idle', t: 0, v: 0 }, hair: null }; rvHair(fa, Math.random() < 0.12); G.world.add(m.root); }
    fa.m.root.visible = true; fa.ph = q.ph; fa.pp = { mode: 'idle', t: 5, v: 0 }; fa.lm = null; fa.m.lod = -1; q.fa = fa;
    /* the first pose is set at once, so a figure never appears standing and then drops into a seat */
    for (let k = 0; k < 40; k++) this.poseReal(q, 0.05);
  }
  release(q) { const fa = q.fa; if (!fa) return; q.fa = null; fa.m.root.visible = false; let L = this.pool.get(q.col); if (!L) this.pool.set(q.col, (L = [])); L.push(fa); }
  poseReal(q, dt) {
    const fa = q.fa, m0 = q.mode, satDead = m0 === 'dead' && q.sat, seat = m0 === 'sit' || m0 === 'sclap' || satDead, R = fa.m.root;
    if (fa.lm !== m0) { const wasSeat = fa.lm === 'sit' || fa.lm === 'sclap';
      if (fa.lm && wasSeat && !seat && m0 !== 'dead') { fa.pp = { mode: 'sit', standing: true, t: 0, v: 0, then: m0 }; }
      else if (fa.lm && !wasSeat && seat && !satDead) { fa.pp = { mode: 'sit', standing: false, t: 0, v: 0 }; }
      else if (fa.pp.mode !== 'sit' || !seat) fa.pp = { mode: 'idle', t: fa.lm ? 0 : 5, v: 0 };
      fa.lm = m0; }
    if (fa.pp.then && fa.pp.t > 0.9) { fa.pp = { mode: 'idle', t: 0, v: 0 }; }
    const p = fa.pp; p.t += dt;
    if (!(p.mode === 'sit' && p.standing)) p.mode = seat ? 'sit' : { stand: 'idle', clap: 'clap', cheer: 'cheer', throng: 'throng', push: 'push', cower: 'cower', dead: 'dead', trip: 'trip', scramble: 'scramble', walk: 'idle', run: 'idle' }[m0] || 'idle';
    p.clap = m0 === 'sclap'; p.slump = satDead ? q.fd : 0; if ((m0 === 'sit' || satDead) && p.t > 2) p.t = 2;
    const lie = m0 === 'dead' && !satDead;
    fa.pos.set(q.x, q.y, q.z); fa.yaw = lie ? (q.fyaw ?? q.yaw) : q.yaw; p.v = q.v || 0; p.fd = q.fd;
    const mv = (m0 === 'walk' || m0 === 'run') && q.v > 0.12; if (mv) fa.walk += dt * q.v * 2.0;
    let k = 0, roll = 0; if (lie) { k = rvFallK(q.t); roll = q.roll || 0; } else if (m0 === 'trip' && q.trip) { k = q.trip.k; roll = q.trip.rollA; }
    p.k = k; p.up = m0 === 'trip' && q.trip ? q.trip.up : 0;
    rvPoseTick(fa, dt, mv);
    /* lying: the body pivots about the feet onto the floor (face down or on the back), with a little roll so no two lie alike */
    if (k > 0 || roll) { R.rotation.x = -(lie ? q.fd : 1) * k * 1.5; R.rotation.z = roll; R.position.y = q.y + 0.12 * k; }
  }
  /* change mode after a short personal delay (people never all move on the same frame) */
  later(i, mode, spread = 0.6, o = {}) { const q = this.p[i]; if (!q || !q.alive) return; q.nm = mode; q.nt = q.t + rand(0, spread); q.no = o; }
  set(i, mode, o = {}) { const q = this.p[i]; if (!q || !q.alive) return; if (q.mode === 'trip' && mode !== 'dead') { q.mode0 = mode; if (o.path) q.path = o.path.slice(); if (o.then !== undefined) q.then = o.then; if (o.to) { q.tx = o.to[0]; q.tz = o.to[1]; } return; }
    q.mode = mode; q.t = 0; if (o.to) { q.tx = o.to[0]; q.tz = o.to[1]; } if (o.path) { q.path = o.path.slice(); q.tx = q.x; q.tz = q.z; } if (o.speed) q.speed = o.speed; if (o.then !== undefined) q.then = o.then; if (o.face !== undefined) q.face = o.face; q.after = o.after || null; }
  kill(i, dir, o = {}) { const q = this.p[i]; if (!q || !q.alive) return; q.sat = !o.thrown && (q.mode === 'sit' || q.mode === 'sclap'); q.alive = false; q.mode = 'dead'; q.t = 0; q.trip = null; q.fd = Math.random() < 0.62 ? 1 : -1; q.roll = rand(-0.3, 0.3); q.fyaw = dir ? Math.atan2(-dir.x, -dir.z) * (q.fd > 0 ? 1 : 1) + (q.fd > 0 ? 0 : Math.PI) : q.yaw; q.push = dir && !q.sat ? { x: dir.x, z: dir.z } : null; }
  near(x, z, r, alive = true) { const out = []; for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (q.gone || (alive && !q.alive)) continue; if ((q.x - x) ** 2 + (q.z - z) ** 2 < r * r) out.push(i); } return out; }
  ray(o, d, best) { let hit = -1, bt = best; const a = d.x * d.x + d.z * d.z; if (a < 1e-6) return null;
    for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (!q.alive || q.gone) continue; const ox = o.x - q.x, oz = o.z - q.z, b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - 0.075, disc = b * b - a * c; if (disc < 0) continue;
      const t = (-b - Math.sqrt(disc)) / a; if (t < 0 || t >= bt) continue; const yy = o.y + d.y * t; if (yy < q.y || yy > q.y + ((q.mode === 'sit' || q.mode === 'sclap') ? 1.2 : q.mode === 'cower' ? 1.0 : q.mode === 'trip' ? 0.6 : 1.65)) continue; bt = t; hit = i; }
    return hit >= 0 ? { t: bt, i: hit, crowd: this } : null; }
  /* the walls: every blocking collider bucketed on a 4 m grid (rebuilt when the list changes); a person is pushed out of anything between knee and head */
  wallGrid() {
    const n = G.colliders.length; if (this.wg && this.wgN === n) return this.wg;
    const g = new Map(); this.wgN = n; this.wg = g;
    for (const c of G.colliders) { if (!c.move) continue; const x0 = Math.floor((c.min.x - 0.5) / 4), x1 = Math.floor((c.max.x + 0.5) / 4), z0 = Math.floor((c.min.z - 0.5) / 4), z1 = Math.floor((c.max.z + 0.5) / 4); if ((x1 - x0 + 1) * (z1 - z0 + 1) > 4000) continue;
      for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const k = cx * 8192 + cz; let L = g.get(k); if (!L) g.set(k, (L = [])); L.push(c); } }
    return g;
  }
  wallPush(q, rad, dt) {
    const L = this.wg && this.wg.get(Math.floor(q.x / 4) * 8192 + Math.floor(q.z / 4)); if (!L) return false; let hit = false;
    for (const c of L) { if (c.max.y <= q.y + 0.55 || c.min.y >= q.y + 1.7) continue; if (c.seat && q.mode === 'scramble') continue;
      const nx = clamp(q.x, c.min.x, c.max.x), nz = clamp(q.z, c.min.z, c.max.z), dx = q.x - nx, dz = q.z - nz, d2 = dx * dx + dz * dz; if (d2 >= rad * rad) continue; hit = true;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); q.x = nx + dx / d * rad; q.z = nz + dz / d * rad; }
      else { /* inside (someone getting up out of a seat): eased out along the shortest way, never a jump */ const pl = q.x - c.min.x, pr = c.max.x - q.x, pb = q.z - c.min.z, pf = c.max.z - q.z, m = Math.min(pl, pr, pb, pf), s = Math.min(m + rad, (dt || 0.016) * 1.6);
        if (m === pl) q.x -= s; else if (m === pr) q.x += s; else if (m === pb) q.z -= s; else q.z += s; } }
    return hit;
  }
  /* bodies take up room: nobody passes through anybody. People push each other apart (a runner gives way more than someone planted),
     give way to the soldiers, the vehicles and to me — and a press of them shoves me too */
  separate(dt) {
    const P_ = this.p, H = this.sh || (this.sh = new Map()), mv = this.mvL || (this.mvL = []); H.clear(); mv.length = 0;
    for (let i = 0; i < this.n; i++) { const q = P_[i]; q.press = 0; q.overTrip = false; q.moved = false; if (q.gone || q.fixed || q.mode === 'sit' || q.mode === 'sclap' || q.mode === 'dead') continue;
      const k = (Math.floor(q.x) + 2048) * 4096 + (Math.floor(q.z) + 2048); let L = H.get(k); if (!L) H.set(k, (L = [])); L.push(i); mv.push(i); }
    const R = 0.5, R2 = R * R, W = (q) => (q.mode === 'run' || q.mode === 'walk' ? 1 : q.mode === 'trip' ? 0.12 : q.mode === 'scramble' ? 0.3 : 0.55);
    for (const i of mv) { const q = P_[i], cx = Math.floor(q.x) + 2048, cz = Math.floor(q.z) + 2048, wi = W(q);
      for (let ax = -1; ax <= 1; ax++) for (let az = -1; az <= 1; az++) { const L = H.get((cx + ax) * 4096 + cz + az); if (!L) continue;
        for (const j of L) { if (j <= i) continue; const o = P_[j]; if (Math.abs(o.y - q.y) > 1.2) continue; const dx = o.x - q.x, dz = o.z - q.z, d2 = dx * dx + dz * dz; if (d2 >= R2) continue;
          const d = Math.sqrt(d2), ov = R - d, wj = W(o), s = ov * 0.5 / (wi + wj), nx = d > 1e-3 ? dx / d : Math.cos(i), nz = d > 1e-3 ? dz / d : Math.sin(i);
          q.x -= nx * s * wi; q.z -= nz * s * wi; o.x += nx * s * wj; o.z += nz * s * wj; q.press += ov; o.press += ov; q.moved = o.moved = true;
          if (o.mode === 'trip' && q.mode === 'run') q.overTrip = true; if (q.mode === 'trip' && o.mode === 'run') o.overTrip = true; } } }
    /* the solid ones: me, the soldiers and puppets, the vehicles (three circles along the hull), and whatever the mission adds */
    const S_ = this.solids || (this.solids = []); S_.length = 0;
    if (!P.ride) S_.push([P.pos.x, P.pos.y, P.pos.z, 0.55, 1]);
    for (const a of G.actors) if (a.alive && !(a.pp && a.pp.ride)) S_.push([a.pos.x, a.pos.y, a.pos.z, 0.5, 0]);
    for (const v of G.vehicles || []) { if (!v.alive || v.air || !v.m || !v.m.root.visible) continue; const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw); for (const s of [-2.3, 0, 2.3]) S_.push([v.pos.x + fx * s, v.pos.y, v.pos.z + fz * s, 2.1, 0]); }
    if (this.blockers) for (const b of this.blockers()) S_.push(b);
    let pdx = 0, pdz = 0;
    for (const s of S_) { const r = s[3], c0x = Math.floor(s[0]) + 2048, c0z = Math.floor(s[2]) + 2048, n = Math.ceil(r + 0.5);
      for (let ax = -n; ax <= n; ax++) for (let az = -n; az <= n; az++) { const L = H.get((c0x + ax) * 4096 + c0z + az); if (!L) continue;
        for (const j of L) { const o = P_[j]; if (Math.abs(o.y - s[1]) > 1.4) continue; const dx = o.x - s[0], dz = o.z - s[2], d2 = dx * dx + dz * dz, rr = r + 0.25; if (d2 >= rr * rr) continue;
          const d = Math.sqrt(d2) || 1e-3, ov = rr - d, nx = d > 1e-3 ? dx / d : 1, nz = d > 1e-3 ? dz / d : 0; o.x += nx * ov * 0.7; o.z += nz * ov * 0.7; o.moved = true; o.press += ov * 0.5;
          if (s[4]) { pdx -= nx * ov * 0.22; pdz -= nz * ov * 0.22; } } } }
    if ((pdx || pdz) && !P.locked && G.mode === 'play') moveCircle(P.pos, clamp(pdx, -0.04, 0.04), clamp(pdz, -0.04, 0.04), 0.35, P.pos.y, 1.7);
  }
  /* a stumble: down on the hands (or over the shoulder down a stepped aisle), a moment on the floor, then up and on */
  trip(q, roll) { q.mode0 = q.mode; q.mode = 'trip'; q.t = 0; q.trip = { k: 0, up: 0, dur: rand(1.0, 2.6), roll: roll && Math.random() < 0.65, rollA: 0, v0: q.v, rd: Math.random() < 0.5 ? 1 : -1 }; }
  tripTick(q, dt) { const T = q.trip, t = q.t;
    let mv = T.v0 * Math.max(0, 1 - t / 0.55); if (T.roll && t > 0.25 && t < 1.2) { T.rollA += dt * T.rd * 6.6; mv = Math.max(mv, 2.0); }
    else if (T.roll) T.rollA = damp(T.rollA, Math.round(T.rollA / TAU) * TAU, 7, dt);
    if (mv > 0.01) { q.x -= Math.sin(q.yaw) * mv * dt; q.z -= Math.cos(q.yaw) * mv * dt; this.wallPush(q, 0.24, dt); if (this.floor) q.y = this.floor(q.x, q.z); }
    T.k = t < 0.45 ? smooth(t / 0.45) : t < T.dur ? 1 : 1 - smooth(clamp((t - T.dur) / 0.9, 0, 1)); T.up = t > T.dur ? clamp((t - T.dur) / 0.9, 0, 1) : 0;
    if (t > T.dur + 0.9) { q.mode = q.mode0 || 'run'; q.t = 0; q.trip = null; q.v = 0.4; q.rollA = 0; } }
  update(dt) {
    const P_ = this.p; this.wallGrid(); this.separate(dt);
    for (let i = 0; i < this.n; i++) { const q = P_[i]; if (q.gone) continue; q.t += dt;
      if (q.nm && q.t >= q.nt) { const m = q.nm, o = q.no || {}; q.nm = null; this.set(i, m, o); }
      if (q.moved && q.mode !== 'walk' && q.mode !== 'run') { this.wallPush(q, 0.24, dt); if (this.floor && q.mode !== 'scramble') q.y = this.floor(q.x, q.z); }
      let y = q.y, sy = q.sy, lean = 0, roll = 0, arm = 0.06, bob = 0, yaw = q.yaw;
      const ph = q.t * 1 + q.ph;
      if (q.mode === 'sit') { y -= 0.44; arm = 0.55 + Math.sin(ph * 0.4) * 0.03; lean = 0.05; }
      else if (q.mode === 'stand') { arm = 0.06; lean = Math.sin(ph * 0.5) * 0.02; roll = Math.sin(ph * 0.37) * 0.02; }
      else if (q.mode === 'sclap') { y -= 0.44; arm = 1.0 + Math.pow(Math.abs(Math.sin(q.t * 4.6 + q.ph)), 3) * 0.16; }
      else if (q.mode === 'clap') { arm = 1.15 + Math.pow(Math.abs(Math.sin(q.t * 4.6 + q.ph)), 3) * 0.18; lean = -0.02; }
      else if (q.mode === 'cheer') { arm = 2.75 + Math.sin(q.t * 6 + q.ph) * 0.18; lean = -0.06; bob = Math.abs(Math.sin(q.t * 3 + q.ph)) * 0.05; }
      else if (q.mode === 'throng') { arm = (Math.sin(q.t * 5.5 + q.ph) > 0 ? 2.6 : 1.9) + Math.sin(q.t * 11 + q.ph) * 0.15; bob = Math.abs(Math.sin(q.t * 4 + q.ph)) * 0.07; lean = 0.08; }
      else if (q.mode === 'push') { arm = 1.45; lean = 0.42 + Math.sin(q.t * 2.2 + q.ph) * 0.06; }
      else if (q.mode === 'cower') { const k = smooth(Math.min(1, q.t * 2)); y -= 0.55 * k; lean = 0.95 * k; arm = lerp(0.1, 2.6, k); roll = Math.sin(q.t * 23 + q.ph) * 0.02; }
      else if (q.mode === 'dead') { if (q.sat) { y -= 0.44; lean = 0.75; arm = 0.15; }
        else { const k = rvFallK(q.t); if (q.push && q.t < 0.45) { q.x += q.push.x * dt * 4.5 * (1 - q.t / 0.45); q.z += q.push.z * dt * 4.5 * (1 - q.t / 0.45); }
          yaw = q.fyaw ?? q.yaw; lean = q.fd * k * 1.52; y -= k * 0.02; arm = lerp(0.06, 2.4, k); } }
      else if (q.mode === 'trip') { this.tripTick(q, dt); if (q.trip) { lean = q.trip.k * 1.45; arm = 2.2; y = q.y + q.trip.k * 0.1; roll = q.trip.rollA; } }
      if (q.mode === 'walk' || q.mode === 'run' || q.mode === 'scramble') {
        const scr = q.mode === 'scramble';
        if (q.path && q.path.length && Math.hypot(q.tx - q.x, q.tz - q.z) < (scr ? 0.5 : 1.2)) { const w = q.path.shift(); q.tx = w[0]; q.tz = w[1]; }
        const dx = q.tx - q.x, dz = q.tz - q.z, d = Math.hypot(dx, dz), run = q.mode === 'run', top = scr ? 0.55 + q.speed * 0.15 : run ? q.speed * 2.9 : q.speed;
        if (d > (scr ? 0.25 : 0.6)) { const want = Math.atan2(-dx, -dz), dd = angDiff(q.yaw, want); q.yaw += clamp(dd, -dt * 4, dt * 4); q.v = damp(q.v, top * clamp(1 - Math.abs(dd) / 1.5, 0.2, 1) * Math.min(1, d / 1.5 + 0.3) / (1 + (q.press || 0) * 1.5), 3, dt);
          const oy = q.y; q.x -= Math.sin(q.yaw) * q.v * dt; q.z -= Math.cos(q.yaw) * q.v * dt; this.wallPush(q, 0.24, dt);
          if (this.floor) q.y = this.floor(q.x, q.z); if (scr) q.y += 0.4 + Math.abs(Math.sin(q.t * 3.2 + q.ph)) * 0.28;
          /* stumbles: running people go down when crushed, on the steps of an aisle going down, or over someone already on the floor */
          if (run && q.v > 1.4) { const down = this.floor && q.y < oy - 0.05; const r = 0.008 + (q.press || 0) * 0.8 + (down ? 0.16 : 0) + (q.overTrip ? 1.0 : 0); if (Math.random() < r * dt * (this.tripMul ?? 1)) this.trip(q, down); } }
        else { q.v = damp(q.v, 0, 6, dt); if (!q.path || !q.path.length) {
          if (q.after) { const a = q.after; q.after = null; q.mode = a.mode || 'run'; q.t = 0; q.path = (a.path || []).slice(); q.tx = q.x; q.tz = q.z; if (a.then !== undefined) q.then = a.then; if (a.speed) q.speed = a.speed; }
          else if (q.then === 'vanish') { q.gone = true; q.alive = false; } else if (q.then) { const m = q.then; q.then = null; q.mode = m; q.t = 0; if (q.face !== undefined && q.face !== null) q.yaw = q.face; } } }
        if (q.mode === 'scramble') { lean = 0.55; arm = 1.4 + Math.sin(q.t * 3.2 + q.ph) * 0.3; roll = Math.sin(q.t * 3.2 + q.ph) * 0.12; yaw = q.yaw; }
        else if (q.mode === 'walk' || q.mode === 'run') { q.wk = (q.wk || 0) + dt * q.v * (run ? 2.0 : 2.6); bob = Math.abs(Math.sin(q.wk)) * (run ? 0.08 : 0.035); lean = run ? 0.22 : 0.04; arm = Math.sin(q.wk) * (run ? 0.75 : 0.35) * 0.5 + (run ? 0.35 : 0.06); yaw = q.yaw; } }
      if (q.fa) { this.poseReal(q, dt); }
      if (q.gone || q.fa) { _cm.makeScale(0, 0, 0); this.body.setMatrixAt(i, _cm); this.head.setMatrixAt(i, _cm); this.arms.setMatrixAt(i, _cm); this.hair.setMatrixAt(i, _cm); continue; }
      _ce.set(lean, yaw, roll); _cq.setFromEuler(_ce); _cp.set(q.x, y + bob, q.z); _cs.set(1, sy, 1); _cm.compose(_cp, _cq, _cs); this.body.setMatrixAt(i, _cm);
      _cm2.makeTranslation(0, 1.5, 0); _cm3.multiplyMatrices(_cm, _cm2); this.head.setMatrixAt(i, _cm3); this.hair.setMatrixAt(i, _cm3);
      _cm2.makeRotationX(arm); _cm2.setPosition(0, 1.29, 0); _cm3.multiplyMatrices(_cm, _cm2); this.arms.setMatrixAt(i, _cm3);
    }
    this.body.instanceMatrix.needsUpdate = this.head.instanceMatrix.needsUpdate = this.arms.instanceMatrix.needsUpdate = this.hair.instanceMatrix.needsUpdate = true;
  }
}
/* how far a falling body has gone over: the knees go first (a beat), then it drops, faster and faster, and settles with a small bounce */
function rvFallK(t) { if (t < 0.18) return 0.03 * t / 0.18; const f = clamp((t - 0.18) / 0.5, 0, 1); let k = 0.03 + 0.97 * f * f; if (t > 0.68) k = 1 - Math.sin(clamp((t - 0.68) / 0.22, 0, 1) * Math.PI) * 0.04; return k; }

/* =========================================================
   puppets: full soldier meshes the mission moves and poses itself (Actor.puppet), so every gesture is drawn joint by joint:
   walking with a turn before the first step and a step or two to stop, sitting down, standing up, clapping, waving, the wand sweep
   of a guard, a crowbar swing with the body behind it, pushing, climbing a tank, kneeling to lay a rifle down, hands up
   ========================================================= */
const _pq = new THREE.Quaternion(), _pe = new THREE.Euler();
function rvLimb(g, x, y, z, k) { if (!g) return; _pe.set(x, y, z); _pq.setFromEuler(_pe); g.quaternion.slerp(_pq, k); }
function rvPup(a, mode, o = {}) { if (!a) return; if (!('standing' in o)) o.standing = false; const keep = a.pp && a.pp.mode === mode && a.puppet; a.pp = Object.assign(a.pp || { v: 0 }, { mode, t: keep ? a.pp.t : 0 }, o); a.puppet = rvPuppetTick; }
function rvGo(a, pts, o = {}) { if (!a) return; rvPup(a, o.mode || 'walk', Object.assign({ path: pts.map((p) => v3(p[0], 0, p[1])), speed: o.speed ?? 1.4, arrive: o.arrive || null, then: o.then || 'idle' }, o.extra || {})); }
function rvFree(a) { if (!a) return; a.puppet = null; a.pp = null; a.m.root.rotation.set(0, a.yaw, 0); }
function rvCrowbar(a) { if (a.crowbar) return; const g = new THREE.Group(), st = mat('rvbar', { color: 0x2a2826, rough: 0.5, metal: 0.4 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 6), st); bar.position.y = -0.3; g.add(bar); const hook = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.09), st); hook.position.set(0, -0.72, -0.04); g.add(hook);
  g.position.set(0, -0.31, -0.03); g.rotation.x = -1.45; a.m.elR.add(g); a.crowbar = g; }
function rvPuppetTick(a, dt) {
  const p = a.pp, m = a.m; p.t += dt; const k = 1 - Math.exp(-dt * (p.stiff || 9));
  let moving = false;
  if (p.path && p.path.length) {
    const w = p.path[0], dx = w.x - a.pos.x, dz = w.z - a.pos.z, d = Math.hypot(dx, dz), last = p.path.length === 1;
    if (d < (last ? 0.15 : 0.7)) { p.path.shift(); if (!p.path.length) { if (p.then) { const t = p.then; p.then = null; p.mode = t; p.t = 0; } if (p.arrive) { const f = p.arrive; p.arrive = null; f(a); } } }
    else { const want = Math.atan2(-dx, -dz), dd = angDiff(a.yaw, want); a.yaw += clamp(dd, -dt * (p.turn || 4), dt * (p.turn || 4));
      const top = (p.speed || 1.4) * clamp(1 - Math.abs(dd) / 1.3, 0.1, 1) * (last ? clamp(d / 1.4, 0.25, 1) : 1); p.v = damp(p.v, top, p.acc || 3, dt); moving = true; }
  } else p.v = damp(p.v, 0, 7, dt);
  if (p.v > 0.03) { a.pos.x -= Math.sin(a.yaw) * p.v * dt; a.pos.z -= Math.cos(a.yaw) * p.v * dt; a.walk += dt * p.v * 2.0; }
  if (p.face != null && !moving) { const want = typeof p.face === 'number' ? p.face : Math.atan2(-(p.face.x - a.pos.x), -(p.face.z - a.pos.z)); a.yaw += clamp(angDiff(a.yaw, want), -dt * 2.6, dt * 2.6); }
  if (p.ride) { p.ride.updateMatrixWorld(); a.pos.copy(v3(p.rx || 0, p.ry || 0, p.rz || 0).applyMatrix4(p.ride.matrixWorld)); }
  else if (p.y != null) a.pos.y = p.y; else a.pos.y = G.mission && G.mission.id === 'rv' ? rvHallFloor(a.pos.x, a.pos.z) : floorAt(a.pos.x, a.pos.z, a.pos.y + 0.6);
  rvPoseTick(a, dt, p.v > 0.12 && (moving || p.v > 0.3));
}
/* the joints of a pose (shared by the puppets and by the real figures the crowd swaps in near the camera) */
function rvPoseTick(a, dt, mv) {
  const p = a.pp, m = a.m, k = 1 - Math.exp(-dt * (p.stiff || 9));
  m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw + (p.yawOff || 0), 0);
  if (mv || p.mode === 'walk' || p.mode === 'run' || p.mode === 'idle') {
    poseSoldier(m, { moving: mv, speed: p.v, crouch: 0, aim: 0, walk: a.walk, pitch: 0, skipIK: true }, dt);
    if (p.mode === 'idle' && !mv) { m.torso.rotation.x = damp(m.torso.rotation.x, Math.sin(p.t * 1.3 + (a.ph || 0)) * 0.02, 3, dt); m.head.rotation.y = damp(m.head.rotation.y, Math.sin(p.t * 0.31 + (a.ph || 0)) * 0.35, 1.5, dt); }
    if (a.crowbar) { rvLimb(m.armR, mv ? 0.5 + Math.sin(a.walk) * 0.25 : 0.25, 0, -0.12, k); rvLimb(m.elR, 0.7, 0, 0, k); }
    if (p.hold === 'wave') { rvLimb(m.armR, 2.45 + Math.sin(p.t * 1.1) * 0.12, 0, -0.35 + Math.sin(p.t * 3.2) * 0.25, k); rvLimb(m.elR, 0.35, 0, 0, k); }
    if (p.hold === 'up') { rvLimb(m.armR, 2.9, 0, -0.25, k); rvLimb(m.armL, 2.9, 0, 0.25, k); rvLimb(m.elR, 0.3, 0, 0, k); rvLimb(m.elL, 0.3, 0, 0, k); }
    return;
  }
  /* the held poses: every joint is set here, eased, so changes of pose are motions, not cuts */
  const t = p.t, sn = Math.sin, s1 = sn(t * 1.3 + (a.ph || 0));
  let hipsY = 0.95, tx = 0.0, ty = 0, tz = 0, lL = 0, lR = 0, kL = -0.06, kR = -0.06, hx = 0, hy = 0, aR = [0.05, 0, -0.1], aL = [0.05, 0, 0.1], eR = [0.15, 0, 0], eL = [0.15, 0, 0];
  if (p.mode === 'sit') { const s = clamp(p.t / 0.9, 0, 1), e = p.standing ? 1 - s : s, se = smooth(e); hipsY = lerp(0.95, 0.5, se); lL = lR = lerp(0, 1.5, se); kL = kR = lerp(-0.06, -1.45, se); tx = lerp(0, 0.18, sn(e * Math.PI)) + 0.03 * se; aR = [0.35 * se, 0, -0.08]; aL = [0.35 * se, 0, 0.08]; eR = eL = [0.75 * se, 0, 0];
    hy = Math.sin(p.t * 0.23 + (a.ph || 0)) * 0.25 * se; if (p.look) { hy = p.look; } if (p.watch) { aL = [0.9, 0.3, 0.3]; eL = [1.55, 0, 0]; hx = 0.45; hy = -0.2; } if (p.still) hy = 0;
    if (p.slump) { tx = 0.75; tz = p.slump * 0.25; hx = 0.85; hy = p.slump * 0.4; aR = [-0.05, 0, -0.2]; aL = [-0.05, 0, 0.2]; eR = eL = [0.15, 0, 0]; }
    if (p.clap && se > 0.9) { const c = Math.pow(Math.abs(Math.cos(t * 4.6 + (a.ph || 0))), 3); aR = [0.95, 0, 0.35 - c * 0.12]; aL = [0.95, 0, -0.35 + c * 0.12]; eR = eL = [1.0, 0, 0]; hy = 0; } }
  else if (p.mode === 'clap') { const c = Math.pow(Math.abs(Math.cos(t * 4.6 + (a.ph || 0))), 3); aR = [1.0, 0, 0.35 - c * 0.12]; aL = [1.0, 0, -0.35 + c * 0.12]; eR = eL = [1.05, 0, 0]; tx = -0.03; hx = -0.08; }
  else if (p.mode === 'wave') { aR = [2.55 + s1 * 0.05, 0, -0.35 + sn(t * 3.2) * 0.25]; eR = [0.35, 0, 0]; aL = [0.1, 0, 0.08]; hx = -0.05; hy = sn(t * 0.6) * 0.35; tx = -0.04; }
  else if (p.mode === 'speak') { aR = [0.75 + sn(t * 1.7) * 0.18, 0, -0.18]; eR = [0.9 + sn(t * 2.3) * 0.25, 0, 0]; aL = [0.55, 0, 0.15]; eL = [1.1, 0, 0]; hx = sn(t * 3.1) * 0.04 - 0.05; hy = sn(t * 0.5) * 0.28; tx = 0.04; }
  else if (p.mode === 'cheer') { aR = [2.7 + sn(t * 6) * 0.15, 0, -0.3]; aL = [2.7 + sn(t * 6 + 1) * 0.15, 0, 0.3]; eR = eL = [0.2, 0, 0]; hx = -0.25; }
  else if (p.mode === 'throng') { const up = sn(t * 5.5 + (a.ph || 0)) > 0; aR = [up ? 2.8 : 2.0, 0, -0.2]; eR = [up ? 0.25 : 1.2, 0, 0]; aL = [1.2, 0, 0.25]; eL = [1.4, 0, 0]; hx = -0.2; tx = 0.1; }
  else if (p.mode === 'wand') { /* a guard's metal detector: from the shoulders down the body and back up, the other hand on his belt */ const sw = 0.5 + 0.5 * sn(t * 1.7 - 1.57); aR = [lerp(1.75, 0.55, sw), 0, -0.25]; eR = [0.25, 0, 0]; aL = [0.15, 0, 0.35]; eL = [1.6, 0, 0]; tx = lerp(0.05, 0.38, sw); hx = lerp(0.1, 0.45, sw); kL = kR = -0.2 * sw; }
  else if (p.mode === 'swing') { /* a crowbar brought down two-handed, the whole body behind it: wind up over the head, chop, recover */
    const T = p.period || 0.95, c = (t % T) / T, up = c < 0.55 ? smooth(c / 0.55) : 1 - smooth((c - 0.55) / 0.2), dn = c >= 0.55 && c < 0.75 ? 1 : 0;
    const a0 = lerp(0.6, 3.0, up); aR = [a0, 0, -0.15]; aL = [a0 - 0.2, 0, 0.35]; eR = [lerp(0.3, 0.9, up), 0, 0]; eL = [lerp(0.5, 1.2, up), 0, 0]; tx = lerp(0.45, -0.15, up); hx = lerp(0.35, -0.1, up); lL = 0.35; kL = -0.35; lR = -0.25; kR = -0.15;
    if (dn && !p.hitDone && p.onHit) { p.hitDone = true; p.onHit(a); } if (c < 0.5) p.hitDone = false; }
  else if (p.mode === 'push') { aR = [1.5, 0, -0.1]; aL = [1.5, 0, 0.1]; eR = eL = [0.35 + sn(t * 2.4) * 0.1, 0, 0]; tx = 0.5 + sn(t * 2.4) * 0.05; lL = 0.45; kL = -0.4; lR = -0.35; kR = -0.1; hx = -0.2; }
  else if (p.mode === 'climb') { /* hauling up onto a hull: arms over the deck edge, one knee up */ const c = clamp(t / (p.dur || 1), 0, 1); aR = [lerp(2.6, 1.0, c), 0, -0.2]; aL = [lerp(2.6, 1.0, c), 0, 0.2]; eR = eL = [lerp(0.3, 1.2, c), 0, 0]; lL = lerp(1.3, 0.2, c); kL = lerp(-1.6, -0.2, c); lR = lerp(0.2, 0.0, c); kR = -0.3; tx = lerp(0.5, 0.05, c); }
  else if (p.mode === 'kneel') { /* down on one knee to lay the rifle on the ground, then up with the hands raised */ const c = clamp(t / 1.2, 0, 1), up = clamp((t - 1.8) / 0.8, 0, 1), d = smooth(c) * (1 - smooth(up));
    hipsY = lerp(0.95, 0.55, d); lL = 1.45 * d; kL = -1.5 * d - 0.06; lR = 0.15 * d; kR = -1.75 * d - 0.06; tx = 0.45 * d; aR = [lerp(0.1, 0.6, d), 0, -0.1]; aL = [lerp(0.1, 0.6, d), 0, 0.1]; eR = eL = [0.3 * d, 0, 0];
    if (up > 0) { aR = [lerp(0.6, 2.9, up), 0, -0.25]; aL = [lerp(0.6, 2.9, up), 0, 0.25]; eR = eL = [0.35, 0, 0]; } if (c >= 1 && !p.dropped && p.onDrop) { p.dropped = true; p.onDrop(a); } }
  else if (p.mode === 'fist') { /* a sign at his side: the left fist closes and opens, twice */ const c = (t * 2.8) % 2 < 1; aL = [0.12, 0, 0.12]; eL = [c ? 0.55 : 0.12, 0, 0]; hy = 0; hx = 0.05; }
  else if (p.mode === 'hands') { aR = [2.9, 0, -0.25]; aL = [2.9, 0, 0.25]; eR = eL = [0.3, 0, 0]; hx = 0.1; }
  else if (p.mode === 'reach') { /* a hand held down to someone on the ground */ aR = [0.9, 0, -0.1]; eR = [0.1, 0, 0]; aL = [0.3, 0, 0.2]; eL = [0.8, 0, 0]; tx = 0.55; hx = 0.4; lL = 0.3; kL = -0.5; }
  else if (p.mode === 'give') { aR = [1.25, 0, -0.05]; eR = [0.35, 0, 0]; aL = [0.2, 0, 0.15]; tx = 0.12; hx = 0.15; }
  else if (p.mode === 'lift') { aR = [1.4, 0, -0.3]; aL = [1.4, 0, 0.3]; eR = eL = [0.9, 0, 0]; tx = 0.4; lL = 0.5; kL = -0.7; lR = 0.5; kR = -0.7; hipsY = 0.85; }
  else if (p.mode === 'cower') { /* three ways of making yourself small — squatting with the arms over the head, down on both knees bent double, sat on the floor hugging the knees — all of them shaking */
    const v = Math.floor(((a.ph || 0) * 5) % 3), sh = sn(t * 23 + (a.ph || 0)) * 0.02, e = smooth(clamp(t / 0.45, 0, 1));
    if (v === 0) { hipsY = lerp(0.95, 0.4, e); lL = lR = 1.75 * e; kL = kR = -2.2 * e; tx = 0.95 * e + sh; aR = [2.5, 0, -0.6]; aL = [2.5, 0, 0.6]; eR = eL = [2.35, 0, 0]; hx = 0.65; }
    else if (v === 1) { hipsY = lerp(0.95, 0.52, e); lL = lR = 0.15 * e; kL = kR = -1.65 * e; tx = 1.3 * e + sh; aR = [2.75, 0, -0.55]; aL = [2.75, 0, 0.55]; eR = eL = [2.35, 0, 0]; hx = 0.45; }
    else { hipsY = lerp(0.95, 0.13, e); lL = lR = 2.2 * e; kL = kR = -1.9 * e; tx = 0.5 * e + sh; aR = [1.05, 0, 0.3]; aL = [1.05, 0, -0.3]; eR = eL = [1.35, 0, 0]; hx = 0.75; }
    ty = sn(t * 0.7 + (a.ph || 0)) * 0.08; if (sn(t * 0.5 + (a.ph || 0) * 3) > 0.93) hx -= 0.6; }
  else if (p.mode === 'trip') { const kk = p.k || 0, up = p.up || 0;
    if (up > 0) { /* pushing up off the floor: the hands, a knee under, then up */ hipsY = lerp(0.6, 0.95, up); lL = lerp(1.3, 0, up); kL = lerp(-1.8, -0.06, up); lR = lerp(0.2, 0, up); kR = lerp(-1.5, -0.06, up); aR = [lerp(1.3, 0.3, up), 0, -0.3]; aL = [lerp(1.3, 0.3, up), 0, 0.3]; eR = eL = [lerp(0.6, 0.3, up), 0, 0]; tx = lerp(0.7, 0.1, up); hx = -0.3; }
    else if (kk < 0.95) { /* going down: arms thrown out to catch it */ aR = [2.3, 0, -0.45]; aL = [2.1, 0, 0.45]; eR = eL = [0.35, 0, 0]; lL = 0.5; kL = -0.9; lR = -0.2; kR = -0.4; hx = -0.5; tx = 0.1; }
    else { /* on the floor: hands flat under the shoulders, a leg drawn up, the head up and looking round */ aR = [1.15, 0, -0.55]; aL = [1.15, 0, 0.55]; eR = eL = [1.55 + sn(t * 9) * 0.1, 0, 0]; lL = 0.5; kL = -0.9; lR = 0.05; kR = -0.3; hx = -0.55; hy = sn(t * 2.3) * 0.5; } }
  else if (p.mode === 'scramble') { /* over the seat backs: a hand on the back in front, a knee up onto the seat, haul over */ const c = sn(t * 3.2 + (a.ph || 0)), c2 = sn(t * 3.2 + (a.ph || 0) + 1.6);
    lL = 1.2 + c * 0.5; kL = -1.4 - c * 0.4; lR = 0.3 - c * 0.3; kR = -0.4; aR = [1.5 + c2 * 0.4, 0, -0.3]; aL = [1.3 - c2 * 0.3, 0, 0.3]; eR = eL = [0.7, 0, 0]; tx = 0.55 + c * 0.1; hx = -0.3; tz = c2 * 0.12; }
  else if (p.mode === 'mic') { aR = [1.05, 0, 0.1]; eR = [0.75, 0, 0]; aL = [0.2, 0, 0.1]; tx = 0.06; hx = 0.12; }
  else if (p.mode === 'count') { const n = Math.floor(t / 1.0); aR = [n < 3 ? 2.2 : lerp(2.2, 0.3, clamp(t - 3, 0, 1)), 0, -0.3]; eR = [n < 3 ? 0.4 + (t % 1 < 0.2 ? 0.25 : 0) : 0.2, 0, 0]; aL = [0.4, 0, 0.1]; eL = [1.0, 0, 0]; }
  else if (p.mode === 'dead') { /* the knees go first, then the body tips (the caller lays the root down); the limbs land loose and spread on the floor, never through it */
    const r = a.ph || 0, b = smooth(clamp(t / 0.25, 0, 1)), kk = p.k || 0, fd = p.fd || 1, v = Math.floor((r * 7) % 3), u = b * (1 - kk);
    hipsY = lerp(0.95, 0.68, u); lL = lR = 0.9 * u; kL = kR = -lerp(0.06, 1.3, u);
    if (kk > 0.6) { if (fd > 0) { aR = v === 0 ? [2.8, 0, -0.35] : [0.15, 0, -0.55 - sn(r) * 0.3]; aL = v === 1 ? [2.7, 0, 0.4] : [0.15, 0, 0.6 + sn(r * 2) * 0.4]; eR = [v === 0 ? 0.2 : 0.9, 0, 0]; eL = [0.5, 0, 0]; lL = 0.05; kL = -0.35 - sn(r * 3) * 0.3; lR = 0.02; kR = -0.1; hy = sn(r * 5) > 0 ? 1.15 : -1.15; hx = -0.1; tz = sn(r * 4) * 0.12; }
      else { aR = [-0.1, 0, -0.9 - sn(r) * 0.5]; aL = [-0.05, 0, 0.5 + sn(r * 2) * 0.7]; eR = [0.4, 0, 0]; eL = [0.25 + sn(r * 3) * 0.15, 0, 0]; lL = 0.35 + sn(r * 7) * 0.25; kL = -0.7; lR = 0.05; kR = -0.12; hx = -0.15; hy = sn(r * 5) * 0.7; } }
    else { aR = [lerp(0.2, 1.5, kk / 0.6), 0, -0.4]; aL = [lerp(0.2, 1.2, kk / 0.6), 0, 0.4]; eR = eL = [0.4, 0, 0]; tx = fd > 0 ? 0.35 * b : -0.25 * b; hx = fd > 0 ? 0.35 : -0.45; } }
  else if (p.mode === 'desk') { /* sitting at the news desk, forearms on it */ hipsY = 0.52; lL = lR = 1.5; kL = kR = -1.45; aR = [0.75, 0, 0.12]; aL = [0.75, 0, -0.12]; eR = eL = [1.0, 0, 0]; tx = 0.06; hx = p.look ?? 0; }
  m.hips.position.y = damp(m.hips.position.y, hipsY, 9, dt);
  /* the poses above are written with + = bowed forward / head down, but the soldier rig bows forward on negative x: flip here */
  m.torso.rotation.x = damp(m.torso.rotation.x, -tx, 8, dt); m.torso.rotation.y = damp(m.torso.rotation.y, ty, 8, dt); m.torso.rotation.z = damp(m.torso.rotation.z, tz, 8, dt);
  m.head.rotation.x = damp(m.head.rotation.x, -hx, 6, dt); m.head.rotation.y = damp(m.head.rotation.y, hy, 4, dt);
  m.legL.rotation.x = damp(m.legL.rotation.x, lL, 9, dt); m.legR.rotation.x = damp(m.legR.rotation.x, lR, 9, dt); m.kneeL.rotation.x = damp(m.kneeL.rotation.x, kL, 9, dt); m.kneeR.rotation.x = damp(m.kneeR.rotation.x, kR, 9, dt);
  rvLimb(m.armR, aR[0], aR[1], aR[2], k); rvLimb(m.armL, aL[0], aL[1], aL[2], k); rvLimb(m.elR, eR[0], eR[1], eR[2], k); rvLimb(m.elL, eL[0], eL[1], eL[2], k);
}
/* civilians have no helmet and the soldier mesh gives them no hair: a cap of black (or grey) hair, sometimes a woman's bun */
const RV_HAIRG = (() => { const g = new THREE.SphereGeometry(0.118, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.scale(0.95, 1.05, 1.08); g.userData.keep = true; return g; })();
function rvHair(a, grey) { if (!a.m || !a.m.head || a.m.hat !== 'none' || a.hair) return; const m = new THREE.Mesh(RV_HAIRG, mat(grey ? 'rvhairg' : 'rvhair', { color: grey ? 0x8a8680 : 0x15110e, rough: 0.85 })); m.position.set(0, 0.135, 0.008); m.rotation.x = -0.18; m.castShadow = true; a.m.head.add(m); a.hair = m;
  if (Math.random() < 0.3) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), m.material); b.position.set(0, 0.12, 0.11); a.m.head.add(b); } }
/* people: civilians in plain clothes (team civ, can be shot = failure), revolutionaries (ally in civilian clothes), KPA guards */
function rvCiv(x, z, o = {}) { const a = civ(x, z, Object.assign({ color: o.color ?? (Math.random() < 0.15 ? pick(RV_HANBOK) : pick(RV_CLOTH)) }, o)); a.ph = rand(0, 9); rvHair(a, o.grey); if (o.yaw != null) a.yaw = o.yaw; rvPup(a, o.mode || 'idle', Object.assign({ y: 0 }, o.pp || {})); return a; }
function rvRebel(x, z, o = {}) { const a = ally(x, z, Object.assign({ ak: true, civLook: o.color ?? pick([0x3a3d42, 0x4a4e45, 0x5a5048, 0x2e3440, 0xd8d6cc]), unarmed: !!o.bar }, o)); a.ph = rand(0, 9); if (o.name) a.name = o.name; else a._name = null; rvHair(a); if (o.bar) { rvCrowbar(a); rvPup(a, 'idle'); } return a; }
function rvGuard(x, z, o = {}) { const a = enemy(x, z, Object.assign({ style: 'kpa', keepStyle: true }, o)); a.ph = rand(0, 9); return a; }
function rvSuit(x, z, o = {}) { const a = enemy(x, z, Object.assign({ civLook: 0x1c1d20, keepStyle: true, style: 'kpa' }, o)); a.ph = rand(0, 9); rvHair(a); return a; }
/* someone shoots into the crowd: a tracer, the sound, and one of the instanced people falls */
function rvShootCrowd(crowd, from, r = 40, dirLimit = null) {
  const L = crowd.near(from.x, from.z, r); if (!L.length) return null; const i = pick(L), q = crowd.p[i]; const to = v3(q.x + rand(-0.2, 0.2), q.y + rand(0.9, 1.4), q.z + rand(-0.2, 0.2));
  if (dirLimit && to.clone().sub(from).setY(0).normalize().dot(dirLimit) < 0.4) return null;
  tracer(from, to); SFX.shot('enemy', from); crowd.kill(i, to.clone().sub(from).setY(0).normalize()); return to;
}
function rvMuzzle(a) { return a.m.muzzle ? a.m.muzzle.getWorldPosition(v3()) : a.chest(v3()); }
/* a guard fires into the crowd for a while (not at the player: what the player sees is them killing people) */
function rvMassacre(S, guards, crowd, dur, rate = 0.35) { let t = 0; return S.every(rate, () => { t += rate; if (t > dur) return true; const g = pick(guards.filter((x) => x.alive)); if (!g) return true; const f = rvMuzzle(g); const hit = rvShootCrowd(crowd, f, 45); if (hit) { g.yaw = Math.atan2(-(hit.x - g.pos.x), -(hit.z - g.pos.z)); FX.muzzle && FX.muzzle(f, hit.clone().sub(f).normalize(), 0.6); } }); }

const RVX = { rows0: -58, rowStep: 1.4, nRows: 30, rise: 0.36, seatX: 29.8, stageZ: -74, myRow: 5, myX: -1.55, ohX: -2.19, gateZ: 6, hallX: 34, rear: -8, ceil: 24, lanes: [-44, -40.5, -37] };
RVX.myZ = RVX.rows0 + RVX.myRow * RVX.rowStep; RVX.myY = RVX.myRow * RVX.rise;
function rvRowOf(z) { return clamp(Math.round((z - RVX.rows0) / RVX.rowStep), 0, RVX.nRows - 1); }
/* the floor of the raked hall (the seats themselves ignored), for the people the mission walks */
function rvHallFloor(x, z) { if (Math.abs(x) < RVX.hallX && z > RVX.rows0 - 0.7 && z < RVX.rear) return rvRowOf(z) * RVX.rise; return 0; }
function rvSeatXs() { const out = []; for (const s of [-1, 1]) for (let x = 1.55; x <= RVX.seatX; x += 0.64) { if (x > 14.0 && x < 16.8) continue; out.push(s * x); } return out.sort((a, b) => a - b); }
function rvPyramidTower(x, z, h = 330) { /* the hotel pyramid on the skyline: a hundred-odd storeys of glass, a landmark for scale */ const g = new THREE.ConeGeometry(h * 0.33, h, 4, 1); g.rotateY(Math.PI / 4);
  const m = mat('rvpyr', { color: 0x8a9aa8, rough: 0.35, metal: 0.25 }); addMesh(g, m, x, h / 2, z, { cast: false }); addMesh(new THREE.CylinderGeometry(9, 12, 22, 8), m, x, h - 6, z, { cast: false }); }
function rvCityRing(cx, cz, r0, r1, n, skip) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = rand(r0, r1), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (skip && skip(x, z)) continue; building(x, z, rand(18, 40), rand(14, 26), rand(14, 60), { hue: pick([40, 30, 200, 60]), lit: 0.02, broken: 0 }); } }
/* 「혁명」 map: the hall of the expo — a raked auditorium under a coffered ceiling, the stage with the portrait and banners;
   a lobby corridor along the west side, the security gate outside its door, Pyongyang around */
function buildExpo(S) {
  newWorld(); G.groundAt = () => 0; G.noMusic = true;
  buildTerrain(1400, 8, 'concrete', 5, 0xc8c4ba, 0, -100);
  const HX = RVX.hallX, Z0 = -92, Z1 = RVX.rear, CY = RVX.ceil, SZ = RVX.stageZ, R0 = RVX.rows0, RS = RVX.rowStep, RI = RVX.rise, NR = RVX.nRows;
  const wallM = mat('rvhallw2', { map: 'concrete', color: 0xe2d6bc, rough: 0.9 }), panel = mat('rvhallp2', { map: 'tent', color: 0xb04034, rough: 0.95 }), carpet = mat('rvcarpet2', { map: 'tent', color: 0xa02a24, rough: 1.0 }), nose = mat('rvnose2', { map: 'metal', color: 0xb8a070, rough: 0.55, metal: 0.3 }),
    red = mat('rvred2', { map: 'tent', color: 0xa01c16, rough: 0.95 }), gold = mat('rvgold2', { map: 'metal', color: 0xc8a048, rough: 0.5, metal: 0.45, emissive: 0x2a1e06, ei: 0.25 }), white = mat('rvwhite2', { map: 'concrete', color: 0xeeece6, rough: 0.85 }), ext = mat('rvext2', { map: 'concrete', color: 0xf0ece2, rough: 0.9 }), lite = basicMat('rvlite', 0xfff4dc);
  /* the flat front: the cross aisle before the stage */
  addBox(0, 0, (Z0 + R0) / 2, HX * 2, 0.03, R0 - Z0, carpet, { collide: false, tile: 10 });
  /* the raked rows: one riser per row, gold nosing on the aisle steps */
  for (let i = 1; i < NR; i++) { const z = R0 + i * RS, h = i * RI; addBox(0, 0, z, HX * 2, h, RS, carpet, { cast: false, tile: 8 }); for (const ax of [0, -15.4, 15.4, -32, 32]) addBox(ax, h, z - RS / 2 + 0.03, ax === 0 ? 2.5 : 2.6, 0.02, 0.06, nose, { collide: false, cast: false }); }
  { const zl = R0 + (NR - 1) * RS + RS / 2; addBox(0, 0, (zl + Z1) / 2, HX * 2, (NR - 1) * RI, Z1 - zl, carpet, { cast: false, tile: 8 }); RVX.topY = (NR - 1) * RI; }
  /* the seats: instanced pans, backs and legs on every row */
  const xs = rvSeatXs(); const rows = []; for (let i = 0; i < NR; i++) rows.push(+(R0 + i * RS).toFixed(2));
  const N = xs.length * rows.length; const seatM = mat('rvseat2', { map: 'tent', color: 0x8e2a2c, rough: 0.95 }), legM = mat('rvseatleg2', { map: 'metal', color: 0x3a3a3c, rough: 0.6, metal: 0.35 });
  const sG = new THREE.BoxGeometry(0.5, 0.08, 0.46), bG2 = new THREE.BoxGeometry(0.5, 0.56, 0.07), lG = new THREE.BoxGeometry(0.06, 0.42, 0.4);
  const imS = new THREE.InstancedMesh(sG, seatM, N), imB = new THREE.InstancedMesh(bG2, seatM, N), imL = new THREE.InstancedMesh(lG, legM, N); let n = 0;
  rows.forEach((z, i) => { const h = i * RI; for (const x of xs) { _cm.makeTranslation(x, h + 0.46, z + 0.1); imS.setMatrixAt(n, _cm); _cm.makeTranslation(x, h + 0.8, z + 0.36); imB.setMatrixAt(n, _cm); _cm.makeTranslation(x - 0.24, h + 0.21, z + 0.1); imL.setMatrixAt(n, _cm); n++; } });
  for (const im of [imS, imB, imL]) { im.receiveShadow = true; im.castShadow = false; G.world.add(im); }
  /* no walking through or over the seats: a collider up to the seat backs along each block of each row (too high to step onto; the leg room in front stays walkable) */
  rows.forEach((z, i) => { const h = i * RI; for (const [a, b] of [[-30.1, -16.6], [-14.0, -1.28], [1.28, 14.0], [16.6, 30.1]]) { const c = addCollider(a, h, z - 0.13, b, h + 1.0, z + 0.42, { bullet: true }); c.seat = true; } });
  RVX.rows = rows; RVX.xs = xs;
  /* the walls: pilasters and red panels, side doors at the front, doors at the back of the top landing; the ceiling with light coffers */
  for (const sx of [-1, 1]) { const wx = sx * (HX + 0.3);
    addBox(wx, 0, (Z0 - 64.5) / 2, 0.6, CY, -64.5 - Z0, wallM, { tile: 4 }); addBox(wx, 3.6, -62, 0.6, CY - 3.6, 5, wallM, { tile: 2 }); addBox(wx, 0, (-59.5 + Z1) / 2, 0.6, CY, Z1 + 59.5, wallM, { tile: 4 });
    for (let z = -86; z < Z1; z += 8) { if (z > -66 && z < -57) continue; addBox(sx * (HX - 0.1), 0, z, 0.5, CY, 1.0, white, { collide: false }); addBox(sx * (HX - 0.15), CY - 1.6, z, 0.7, 0.8, 1.4, gold, { collide: false }); }
    for (let z = -82; z < Z1 - 4; z += 8) { if (z > -66 && z < -55) continue; addBox(sx * (HX - 0.05), rvHallFloor(0, z) + 3, z + 4, 0.1, 8, 5, panel, { collide: false, cast: false }); } }
  addBox(0, 0, Z0 - 0.3, HX * 2 + 1.2, CY, 0.6, wallM, { tile: 4 });
  for (const [a, b] of [[-HX - 0.6, -21.5], [-18.5, 18.5], [21.5, HX + 0.6]]) addBox((a + b) / 2, 0, Z1 + 0.3, b - a, CY, 0.6, wallM, { tile: 4 });
  for (const sx of [-1, 1]) addBox(sx * 20, RVX.topY + 3, Z1 + 0.3, 3, CY - RVX.topY - 3, 0.6, wallM, { collide: true });
  addBox(0, CY, (Z0 + Z1) / 2, HX * 2 + 1.2, 0.6, Z1 - Z0 + 1.2, ext, { collide: false });
  for (let x = -28; x <= 28; x += 8) for (let z = -86; z < Z1 - 2; z += 8) { addBox(x, CY - 0.5, z, 6.6, 0.5, 6.6, white, { collide: false, cast: false }); addBox(x, CY - 0.55, z, 4.6, 0.04, 4.6, lite, { collide: false, cast: false }); }
  /* the stage: deck in panels (the blast throws them), apron steps, a hatch in the side for the man who set the charge */
  RVX.stage = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const w = 46 / 6, d = 8; const m = addBox(-23 + w * (i + 0.5), 2.2, SZ + 4 - d * (j + 0.5) + 4, w - 0.04, 0.22, d - 0.04, mat('rvdeck2', { map: 'wood', color: 0x7a3a2a, rough: 0.75 }), { dynamic: true, collide: false }); RVX.stage.push(m); }
  addBox(0, 0, SZ, 46, 2.2, 16, white, { tile: 3 }); addBox(0, 1.6, SZ + 8.02, 46, 0.5, 0.06, gold, { collide: false });
  for (let i = 0; i < 9; i++) addBox(0, i * 0.24, SZ + 8 + 0.35 * (9 - i), 10, 0.24, 0.35, white, { collide: true });
  RVX.hatch = v3(23.6, 0, SZ + 4); addBox(23.1, 0, SZ + 4, 0.08, 1.7, 1.2, mat('rvhatch', { color: 0x2a2a2a }), { collide: false });
  /* the proscenium: red curtains tied back, a gold valance */
  for (const sx of [-1, 1]) { addBox(sx * 25.5, 0, SZ + 6, 5, 21, 1.2, red, { collide: false }); addBox(sx * 29.5, 0, SZ + 6.5, 3, 22, 1.4, wallM, {}); }
  addBox(0, 20, SZ + 6.2, 56, 2.4, 1.4, red, { collide: false }); addBox(0, 19.8, SZ + 6.95, 56, 0.25, 0.1, gold, { collide: false });
  /* backdrop: red wall with gold frame, the portrait, flags and the vertical banners */
  RVX.back = []; const bw = mat('rvbackw', { color: 0x9a1814, rough: 0.8 });
  for (let i = 0; i < 5; i++) { const m = addBox(-23 + 9.2 * (i + 0.5), 2.2, SZ - 7.5, 9.16, 17.6, 1.2, bw, { dynamic: true }); RVX.back.push(m); }
  addBox(0, 19.6, SZ - 7.5, 48, 0.8, 1.6, gold, { collide: false });
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 10.5), new THREE.MeshStandardMaterial({ map: rvPortraitTex(false), roughness: 0.6 })); pm.position.set(0, 12.6, SZ - 6.8); G.world.add(pm); RVX.portrait = pm;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(9.2, 11.3, 0.3), gold); fr.position.set(0, 12.6, SZ - 6.98); G.world.add(fr); RVX.pframe = fr; }
  for (const [x, t] of [[-11.5, '위대한김전성동지만세'], [11.5, '강성대국건설만세'], [-18.5, '조선은하나다'], [18.5, '백전백승']]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 15), new THREE.MeshStandardMaterial({ map: rvBannerTex(t), roughness: 0.9, side: THREE.DoubleSide })); b.position.set(x, 11.2, SZ - 6.8); G.world.add(b); RVX.back.push(b); }
  /* the podium and its microphones */
  RVX.podium = addBox(0, 2.42, SZ + 5.5, 1.6, 1.15, 0.9, mat('rvpod', { color: 0x4a2a1a, rough: 0.4 }), { dynamic: true, collide: false });
  addBox(0, 3.0, SZ + 5.9, 0.9, 0.18, 0.05, gold, { dynamic: true, collide: false });
  for (const sx of [-0.18, 0.18]) addMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), MT.dark(), sx, 3.8, SZ + 5.4, { rot: [0.5, 0, sx * -1.2], dynamic: true });
  /* dignitaries' chairs on the stage */
  for (let i = 0; i < 12; i++) addBox(-13.2 + i * 2.4, 2.42, SZ - 2.5, 0.7, 0.5, 0.6, red, { collide: false, dynamic: true });
  /* the stage lit: two warm lights over the stage, two over the seats */
  for (const [x, y, z, I, D] of [[-8, 15, SZ + 10, 70, 46], [8, 15, SZ + 10, 70, 46], [0, 20, -45, 60, 60], [0, 20, -22, 50, 60]]) { const L = new THREE.PointLight(0xfff0d8, I, D, 1.2); L.position.set(x, y, z); G.world.add(L); }
  /* the lobby corridor along the west side: entered from the gate, a side door into the hall at the front, an exit to the west */
  const LX0 = -46.6, LX1 = -HX - 0.6, LZ0 = -70, LZ1 = 4;
  addBox((LX0 + LX1) / 2, 0, (LZ0 + LZ1) / 2, LX1 - LX0, 0.03, LZ1 - LZ0, mat('rvlobf2', { map: 'concrete', color: 0xa49e92, rough: 0.6 }), { collide: false, tile: 12 });
  addBox(LX0 - 0.3, 0, (LZ0 - 30) / 2, 0.6, 6, -30 - LZ0, ext, {}); addBox(LX0 - 0.3, 3.2, -28, 0.6, 2.8, 4, ext, {}); addBox(LX0 - 0.3, 0, (-26 + LZ1) / 2, 0.6, 6, LZ1 + 26, ext, {});
  addBox((LX0 + LX1) / 2, 0, LZ0 - 0.3, LX1 - LX0 + 0.6, 6, 0.6, ext, {});
  addBox(LX0 - 0.15, 0, LZ1 + 0.3, 1.2, 6, 0.6, ext, {}); addBox(LX1 - 0.25, 0, LZ1 + 0.3, 1.3, 6, 0.6, ext, {}); addBox((LX0 + LX1) / 2, 3.4, LZ1 + 0.3, LX1 - LX0, 2.6, 0.6, ext, {});
  addBox((LX0 + LX1) / 2, 6, (LZ0 + LZ1) / 2, LX1 - LX0 + 1.2, 0.5, LZ1 - LZ0 + 1.2, ext, { collide: false });
  for (let z = -66; z < 2; z += 6) addBox((LX0 + LX1) / 2, 5.9, z, 3, 0.05, 1.2, lite, { collide: false, cast: false });
  for (let z = -64; z < 0; z += 12) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: rvPortraitTex(z % 24 === 0), roughness: 0.6 })); p.position.set(LX0 + 0.05, 3.2, z); p.rotation.y = Math.PI / 2; G.staticRoot.add(p); }
  { const L = new THREE.PointLight(0xfff0d8, 30, 40, 1.4); L.position.set((LX0 + LX1) / 2, 5, -30); G.world.add(L); }
  /* the outside: the hall's facade (white stone, a slogan), the gate in front of the lobby door, lamp posts, flags, the city */
  rvSlogan(-6, 18, Z1 + 0.62, 50, 3.6, '평양 세계문화박람회 2031 · 공화국 창건 83돐', 0);
  for (let x = -32; x <= 32; x += 4) addBox(x, 0, Z1 + 1.2, 1.1, 14, 1.1, ext, {});
  const fenceM = mat('rvfence', { color: 0x3a3c3e, rough: 0.5, metal: 0.4 });
  for (const lx of RVX.lanes) { addBox(lx - 1.0, 0, RVX.gateZ, 0.25, 2.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), {}); addBox(lx + 1.0, 0, RVX.gateZ, 0.25, 2.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), {}); addBox(lx, 2.3, RVX.gateZ, 2.25, 0.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), { collide: false });
    addMesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), basicMat('rvdetl', 0x40ff60), lx, 2.25, RVX.gateZ + 0.26, { cast: false });
    for (const sx of [-1, 1]) for (let z = RVX.gateZ + 1.5; z < RVX.gateZ + 26; z += 2.5) addBox(lx + sx * 1.4, 0, z, 0.06, 0.95, 0.06, fenceM, { collide: false });
    for (const sx of [-1, 1]) addBox(lx + sx * 1.4, 0.85, RVX.gateZ + 13.5, 0.03, 0.04, 24, mat('rvrope', { color: 0x9a1a1a }), { collide: false }); }
  for (const sx of [-1, 1]) addCollider(RVX.lanes[1] + sx * 1.4 - 0.05, 0, RVX.gateZ + 1, RVX.lanes[1] + sx * 1.4 + 0.05, 1, RVX.gateZ + 26, { bullet: false });
  /* nobody goes round the gate: the lobby door is the gate */
  addCollider(LX0 - 6, 0, RVX.gateZ - 0.25, RVX.lanes[0] - 1.1, 2.4, RVX.gateZ + 0.25, { bullet: false }); addCollider(RVX.lanes[2] + 1.1, 0, RVX.gateZ - 0.25, LX1 + 3, 2.4, RVX.gateZ + 0.25, { bullet: false });
  for (const lx of [RVX.lanes[0] + 1.75, RVX.lanes[1] + 1.75]) addCollider(lx - 0.5, 0, RVX.gateZ - 0.25, lx + 0.5, 2.4, RVX.gateZ + 0.25, { bullet: false });
  addBox(-56, 0, RVX.gateZ + 5, 4, 2.8, 3, white, { tile: 2 }); addBox(-56, 2.8, RVX.gateZ + 5, 4.6, 0.3, 3.6, red, { collide: false });
  rvSlogan(-40.5, 7.2, LZ1 + 0.62, 12, 1.4, '입장', 0);
  for (let x = -60; x <= 40; x += 16) rvLantern(x, 24);
  for (let x = -64; x <= 44; x += 9) flagPole(x, 34, 8, 'nk');
  rvCityRing(0, -40, 200, 480, 56, (x, z) => Math.abs(x + 76) < 36 && z > -20); rvPyramidTower(-300, -760);
  /* the trucks wait west of the lobby's exit door, in the service road */
  RVX.truckAt = v3(-74, 0, -24);
  rvWestSide();
}

/* the truck seen as solid by the crowd: three circles along the hull */
function rvTruckSolids(T) { const s = Math.sin(T.rotation.y), c = Math.cos(T.rotation.y), out = []; for (const lz of [-3.6, -1.1, 1.6]) out.push([T.position.x + s * lz, 0, T.position.z + c * lz, 1.35, 0]); return out; }
/* a September street tree: a trunk and a few lumps of leaves */
function rvTree(x, z, s = 1) { const tr = mat('rvtrunk', { color: 0x4a3c2e, rough: 0.95 }), lf = mat('rvleaf', { color: 0x4a6a34, rough: 0.95 }), lf2 = mat('rvleaf2', { color: 0x5e7a3c, rough: 0.95 });
  addBox(x, 0, z, 0.3 * s, 3.2 * s, 0.3 * s, tr, { collide: true });
  for (let k = 0; k < 4; k++) addMesh(new THREE.IcosahedronGeometry(rand(1.3, 1.9) * s, 1), k % 2 ? lf : lf2, x + rand(-0.9, 0.9) * s, (rand(3.6, 5.2)) * s, z + rand(-0.9, 0.9) * s, { rot: [rand(0, 3), rand(0, 3), 0] }); }
/* the trucks of the plan, parked from the start in the service road west of the hall, engines ticking over, men on the beds */
function rvParkTruck() {
  const at = RVX.truckAt, mk = (x, z, yaw, col, n) => { const T = rvTruck(x, z, yaw, col); T.men = [];
    for (let k = 0; k < n; k++) { const a = rvRebel(0, 0, { bar: true, passive: true, noShoot: true, hero: true }); rvPup(a, 'idle', { ride: T, rx: (k % 2 ? 0.75 : -0.75), ry: 1.31, rz: -0.6 + Math.floor(k / 2) * 1.3, yawOff: (k % 2 ? Math.PI / 2 : -Math.PI / 2) + rand(-0.5, 0.5) }); a.pp.t = 2; T.men.push(a); }
    const s = Math.abs(Math.sin(yaw)) > 0.5; T.col = addCollider(x - (s ? 4.95 : 1.3), 0, z - (s ? 1.3 : 4.95), x + (s ? 4.95 : 1.3), 2.7, z + (s ? 1.3 : 4.95), { dyn: true });
    G.updaters.push(() => { if (!T.parent) return true; if (!T.driving) T.position.y = Math.abs(Math.sin(G.time * 29 + x)) * 0.008; }); return T; };
  RVX.truck = mk(at.x, at.z, Math.PI, 0x3c4434, 6);
  RVX.trucks2 = [mk(at.x - 1.2, at.z - 15, Math.PI + 0.04, 0x4a4a3a, 5), mk(at.x + 0.6, at.z - 31, Math.PI - 0.03, 0x3a4040, 4)];
}
/* the street on the west side of the hall: pavement, the service road with its trucks, trees, lamps, parked cars and a bus,
   the low wall of the park beyond and the city blocks behind it — so the door opens onto a street, not a field */
function rvWestSide() {
  const pave = mat('rvpave', { map: 'concrete', color: 0xb8b2a6, rough: 0.92 }), curb = mat('rvcurb', { map: 'concrete', color: 0xd4d0c6, rough: 0.85 });
  addBox(-58, 0, -20, 22, 0.05, 170, pave, { collide: false, cast: false, tile: 10 });
  roadStrip(-75, 120, 13, 440, 0);
  for (const x of [-68.4, -81.6]) addBox(x, 0, 120, 0.3, 0.16, 440, curb, { collide: false, cast: false });
  addBox(-88, 0, -20, 12, 0.05, 170, pave, { collide: false, cast: false, tile: 6 });
  for (let z = -96; z <= 70; z += 10) { if (Math.abs(z + 28) < 7) continue; rvTree(-64 + rand(-0.4, 0.4), z + rand(-1, 1), rand(0.9, 1.15)); }
  for (let z = -90; z <= 70; z += 22) { lampPost(-68.8, z); lampPost(-81.2, z + 11); }
  for (const [x, z, r, c] of [[-84.5, -70, 0.02, 0x2a3a4a], [-84.7, -61, -0.03, 0x6a6a64], [-84.4, -4, 0.01, 0x8a2a22], [-84.6, 6, 0.04, 0x2a2a2c], [-84.5, 24, -0.02, 0x3a4a3a]]) carProp(x, z, r, c);
  busProp(-85.5, -42, 0.01, 0x2a5a8a);
  /* the park wall and the blocks beyond */
  addBox(-94.5, 0, -20, 0.5, 1.1, 170, mat('rvpwall', { map: 'concrete', color: 0xcac4b6, rough: 0.9 }), { tile: 8 });
  for (let z = -100; z <= 60; z += 9) rvTree(-99 + rand(-1.5, 1.5), z + rand(-2, 2), rand(1.0, 1.3));
  for (const [z, h] of [[-90, 34], [-48, 52], [-6, 28], [36, 44]]) building(-128, z, 34, 30, h, { hue: pick([40, 30, 60]), lit: 0.02, broken: 0 });
  /* a sentry box by the lobby's exit door, its sentry gone */
  addBox(-52, 0, -20, 1.6, 2.5, 1.6, mat('rvbox', { color: 0x6a7a5a, rough: 0.8 }), {}); addBox(-52, 2.5, -20, 2.0, 0.2, 2.0, mat('rvred', {}), { collide: false });
}

/* the stage blast: panels thrown, the backdrop leaning and falling, fire and a column of black smoke */
function rvStageBlast(S) {
  const SZ = RVX.stageZ, c = v3(0, 2, SZ + 3);
  explode(c.clone(), { size: 4.5, radius: 18, dmg: 500, noPlayer: true }); S.later(0.12, () => explode(v3(-12, 2, SZ + 1), { size: 3, radius: 10, dmg: 300, noPlayer: true })); S.later(0.22, () => explode(v3(13, 2, SZ + 2), { size: 3, radius: 10, dmg: 300, noPlayer: true }));
  for (let i = 0; i < 4; i++) S.later(0.4 + i * 0.3, () => explode(v3(rand(-20, 20), 2.5, SZ + rand(-4, 5)), { size: 2, radius: 6, dmg: 150, noPlayer: true }));
  flashLight(v3(0, 8, SZ + 4), 0xffc080, 400, 120, 1.2);
  for (const m of RVX.stage.concat([RVX.podium])) { if (!m) continue; const v = v3(m.position.x * 0.35 + rand(-3, 3), rand(9, 22), rand(2, 9)), w = v3(rand(-3, 3), rand(-3, 3), rand(-3, 3)); let t = 0;
    G.updaters.push((dt) => { t += dt; if (m.position.y <= 0.15 && t > 0.3) { m.position.y = 0.15; return true; } if (m.position.y > RVX.ceil - 1 && v.y > 0) v.y = -v.y * 0.3; v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; }); }
  /* the backdrop: the panels lean back then the middle ones fall forward onto the stage, the portrait with them */
  RVX.back.forEach((m, i) => { const delay = 0.5 + i * 0.25 + rand(0, 0.4), dir = Math.random() < 0.7 ? 1 : -1; let t = -delay; const r0 = m.rotation.x, y0 = m.position.y;
    G.updaters.push((dt) => { t += dt; if (t < 0) return; const k = smooth(clamp(t / 2.2, 0, 1)); m.rotation.x = r0 + dir * k * k * (m.isMesh && m.geometry.type === 'PlaneGeometry' ? 1.3 : 1.35); m.position.y = y0 - k * k * 2.2; m.position.z += dir * dt * 3 * k; return t > 2.3; }); });
  { let t = -0.9; const pm = RVX.portrait, fr = RVX.pframe; G.updaters.push((dt) => { t += dt; if (t < 0) return; const k = clamp(t / 1.8, 0, 1), e = k * k; for (const o of [pm, fr]) { o.rotation.x = e * 1.45; o.position.y = 13.6 - e * 11.6; o.position.z = SZ - 6.8 + e * 6.5; } if (k >= 1) { explode(v3(0, 1.2, SZ - 1), { size: 1.2, radius: 2, dmg: 0, noPlayer: true }); return true; } }); }
  for (let i = 0; i < 9; i++) addEmitter(v3(rand(-20, 20), 2.5, SZ + rand(-5, 6)), 'fire', rand(0.9, 1.6), 18, rand(30, 80));
  for (let i = 0; i < 6; i++) addEmitter(v3(rand(-18, 18), 3, SZ + rand(-4, 4)), 'smoke', rand(1.6, 2.6), 4, 200);
}

defMission({
  id: 'rv', act: '0막 · 혁명 (테스트)', num: '0-1', title: '혁명', civHands: true, noChatter: true,
  dateText: RV_DATE + ' 11:20', dateShort: '2031.09.09', place: '평양 · 세계문화박람회장', placeShort: '평양 박람회장', who: '김선철 · 혁명파', whoShort: '김선철',
  foe: 'kpa', foeText: '호위사령부 경호원 · 국가보위성',
  env: RV_ENV_IN, loadout: { weapons: [], nades: 0, noFire: true },
  bounds: [-95, -95, 95, 60],
  build(S) {
    buildExpo(S); RVX.seat = null; RVX.truck = null;
    /* the crowd in the seats: instanced, except a block of real people around my seat */
    const C = (RVX.crowd = new RvCrowd(4200, { floor: rvHallFloor, blockers: () => (RVX.truck ? rvTruckSolids(RVX.truck) : []) })); RVX.near = [];
    const nearZ = new Set([RVX.myZ - RVX.rowStep, RVX.myZ, RVX.myZ + RVX.rowStep].map((z) => +z.toFixed(2)));
    for (const z of RVX.rows) for (const x of RVX.xs) {
      const nearMe = nearZ.has(+z.toFixed(2)) && x > -6 && x < 4.8;
      const fy = rvHallFloor(x, z);
      if (nearMe) { if (Math.abs(x - RVX.myX) < 0.1 || Math.abs(x - RVX.ohX) < 0.1) continue; const a = rvCiv(x, z + 0.12, { yaw: 0, mode: 'sit', pp: { y: fy } }); a.pp.t = 2; RVX.near.push(a); continue; }
      if (Math.random() < 0.9) C.add(x, z + 0.12, { y: fy, mode: 'sit', yaw: rand(-0.06, 0.06) });
    }
    /* an old man in the row in front who will not clap */
    RVX.old = RVX.near.find((a) => Math.abs(a.pos.z - (RVX.myZ - RVX.rowStep + 0.12)) < 0.2 && Math.abs(a.pos.x - RVX.ohX) < 0.2);
    /* people still filing in along the aisles and the back */
    for (let i = 0; i < 60; i++) { const lx = pick([0, -15.4, 15.4, -32, 32]) + rand(-0.5, 0.5), z = rand(-40, -12); const k = C.add(lx, z, { y: rvHallFloor(lx, z), mode: 'walk', yaw: 0 }); if (k >= 0) C.set(k, 'walk', { path: [[lx, rand(-56, -30)]], then: 'stand' }); }
    /* guards: along the stage front, in the aisles, on the gate */
    RVX.guards = [];
    for (const gx of [-21, -16, -11, -7, 7, 11, 16, 21]) RVX.guards.push(rvGuard(gx, RVX.stageZ + 9.5, { passive: true, noShoot: true, yaw: Math.PI, hold: true }));
    for (const ax of [-32, 32]) for (const z of [-50, -36, -22]) RVX.guards.push(rvGuard(ax + rand(-0.3, 0.3), z, { y: rvHallFloor(ax, z), passive: true, noShoot: true, yaw: Math.PI / 2 * Math.sign(ax), hold: true }));
    RVX.gateG = RVX.lanes.map((lx) => { const g = rvGuard(lx + 1.1, RVX.gateZ - 2.2, { passive: true, noShoot: true, yaw: Math.PI, hold: true, kind: 'officer' }); rvPup(g, 'idle', { face: Math.PI, y: 0 }); return g; });
    for (const g of RVX.guards) rvPup(g, 'idle', { face: g.yaw, y: g.pos.y });
    /* the dignitaries in their chairs on the stage (they die in the blast) */
    RVX.vips = []; for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) continue; const v = rvCiv(-13.2 + i * 2.4, RVX.stageZ - 2.2, { color: pick([0x1e1f22, 0x2a3a2a]), yaw: 0, mode: 'sit', noHit: true, pp: { y: 2.42 } }); v.pp.t = 2; v.noHit = true; RVX.vips.push(v); }
    /* 오광명 in the next lane, me in the middle lane of the queue */
    RVX.oh = rvRebel(RVX.lanes[2], RVX.gateZ + 9, { name: '오광명', hero: true, color: 0x33363a, passive: true, noShoot: true }); if (RVX.oh.m.gun) RVX.oh.m.gun.visible = false; rvPup(RVX.oh, 'idle', { face: 0, y: 0 });
    RVX.jang = null;
    /* the truck that takes us out is already there, parked by the lobby's west door from the start, engine ticking over, men on the bed */
    rvParkTruck();
    G.noMusic = true;
  },
  phases: [
    /* the gate: the queue shuffles forward, the guard's wand */
    {
      setup(S) { S.player(RVX.lanes[1], RVX.gateZ + 11, 0); },
      async run(S) {
        S.clock(RV_DATE, '11:20'); P.speedMul = 0.38; P.noSprint = true;
        const C = RVX.crowd;
        /* a queue in each lane, shuffling forward a body at a time; the front one goes through the arch and on into the field */
        const queues = RVX.lanes.map((lx, li) => { const L = []; for (let k = 0; k < 5; k++) { if (li === 1 && k < 2) continue; if (li === 2 && k === 2) continue; L.push(rvCiv(lx + rand(-0.15, 0.15), RVX.gateZ + 2.2 + k * 1.3 + (li === 1 ? 10 : 0), { yaw: 0 })); } return L; });
        const front = queues[1].concat(); /* the two who are ahead of me in my lane */
        for (let k = 0; k < 2; k++) front.unshift(rvCiv(RVX.lanes[1] + rand(-0.1, 0.1), RVX.gateZ + 2.2 + k * 1.3, { yaw: 0 }));
        queues[1] = front.filter((a) => a.pos.z < RVX.gateZ + 8);
        const lineUp = () => queues.forEach((L, li) => L.forEach((a, k) => { if (a.pp && a.pp.path && a.pp.path.length) return; const z = RVX.gateZ + 2.2 + k * 1.3; if (a.pos.z - z > 0.3) rvGo(a, [[RVX.lanes[li] + rand(-0.12, 0.12), z]], { speed: 0.9 }); }));
        const passOne = (li) => { const L = queues[li]; const a = L.shift(); if (!a) return; const lx = RVX.lanes[li]; rvGo(a, [[lx, RVX.gateZ - 1.5], [-40.5 + rand(-3, 3), -16], [-40.5 + rand(-2.5, 2.5), -56]], { speed: 1.25, arrive: (x) => x.remove() }); lineUp(); };
        const flow = S.every(3.4, () => { passOne(0); passOne(2); if (queues[1].length) passOne(1); });
        S.obj('검문 통과', [RVX.lanes[1], RVX.gateZ - 0.8]);
        S.hint('<kbd>W</kbd> 앞으로 · 줄을 따라 검문대로', 5);
        await S.wait(4);
        await S.say('오광명', '…보지 말고 걸으라우.', { dur: 2.4 });
        /* the line ahead of me clears; I step up to the arch */
        await S.until(() => !queues[1].length && P.pos.z < RVX.gateZ - 0.4 && Math.abs(P.pos.x - RVX.lanes[1]) < 1.3);
        S.stop(flow); S.obj('');
        P.locked = true; P.vel.set(0, 0, 0); const g = RVX.gateG[1];
        /* the guard turns to me, steps in, sweeps the wand from the shoulders down and back up, then looks at the badge on my chest */
        rvGo(g, [[RVX.lanes[1] + 0.6, RVX.gateZ - 1.6]], { speed: 1.1, then: 'idle', extra: { face: v3(P.pos.x, 0, P.pos.z), y: 0 } });
        await S.wait(1.2);
        await S.say('경호원', '팔 들라.', { dur: 1.6 });
        handsSet('push'); HANDS.k = 0.15;
        rvPup(g, 'wand', { face: v3(P.pos.x, 0, P.pos.z) }); SFX.click();
        const beep = S.every(0.45, () => tone({ dur: 0.05, f: 1900 + Math.random() * 300, type: 'square', gain: 0.025, wet: 0 }));
        await S.wait(3.6); S.stop(beep);
        rvPup(g, 'idle', { face: v3(P.pos.x, 0, P.pos.z) }); g.m.head.rotation.x = 0.4;
        await S.wait(0.8);
        await S.say('경호원', '…됐소. 들어가라.', { dur: 1.8 });
        handsSet(null); P.locked = false;
        rvGo(g, [[RVX.lanes[1] + 1.1, RVX.gateZ - 2.2]], { speed: 1, then: 'idle', extra: { face: Math.PI, y: 0 } });
        /* 오광명 goes through his arch at the same time and walks off ahead, not looking at me */
        rvGo(RVX.oh, [[RVX.lanes[2], RVX.gateZ - 2], [-39, -16], [-39, -60], [-33, -61.8], [-1, -61.2], [0, RVX.myZ - 0.45], [RVX.ohX, RVX.myZ - 0.45], [RVX.ohX, RVX.myZ + 0.12]], { speed: 1.3, then: 'sit', arrive: (x) => { x.pp.y = RVX.myY; }, extra: { face: 0, y: null } });
        S.later(3, lineUp);
      },
    },
    /* into the field and down the aisle to my seat; 장 동무 comes out from under the stage and gives the sign */
    {
      setup(S) { S.player(RVX.lanes[1], RVX.gateZ - 1.5, 0); rvSeatOh(); },
      async run(S) {
        S.obj('자리로 이동', [RVX.myX, RVX.myZ]); P.speedMul = 0.38; P.noSprint = true;
        S.clock(RV_DATE, '11:41');
        /* the brass band tuning up, applause practice somewhere */
        const band = S.every(2.6, () => { const n = pick([60, 62, 64, 67, 69]); tone({ dur: 0.5, f: 440 * Math.pow(2, (n - 69) / 12), type: 'sawtooth', gain: 0.012, att: 0.04, wet: 0.6 }); });
        await S.until(() => P.pos.z < -40);
        const j = (RVX.jang = rvRebel(RVX.hatch.x - 0.6, RVX.hatch.z, { name: '장 동무', hero: true, color: 0x4a4e52, passive: true, noShoot: true, unarmed: true })); j.yaw = Math.PI / 2;
        rvGo(j, [[RVX.hatch.x + 1.5, RVX.hatch.z + 0.5], [27, RVX.stageZ + 11]], { speed: 1.2, then: 'idle', extra: { face: v3(P.pos.x, 0, P.pos.z) } });
        /* he sees me, his fist closes and opens twice at his side, then he walks off to the side gate */
        await S.wait(4.5);
        rvPup(j, 'fist', { face: v3(P.pos.x, 0, P.pos.z) });
        await S.wait(1.5);
        rvGo(j, [[33, -62], [38, -62]], { speed: 1.3, arrive: (a) => a.remove() });
        await S.reach([RVX.myX + 0.3, RVX.myZ - 0.42], 1.4, '자리로 이동');
        S.stop(band);
        /* sitting down is a motion: I turn to the stage and lower myself into the seat */
        const seat = new THREE.Object3D(); seat.position.set(RVX.myX, RVX.myY, RVX.myZ + 0.05); G.world.add(seat); RVX.seat = seat;
        P.ride = { obj: seat, off: [P.pos.x - seat.position.x, P.pos.y - RVX.myY, P.pos.z - seat.position.z] }; P.vel.set(0, 0, 0);
        const off0 = P.ride.off.slice(), y0 = P.yaw;
        await S.tween(1.1, (k) => { P.ride.off = [lerp(off0[0], 0, k), lerp(off0[1], 0, k) - 0.6 * smooth(clamp((k - 0.35) / 0.65, 0, 1)), lerp(off0[2], 0, k)]; P.yaw = y0 + angDiff(y0, 0) * k; });
        RVX.sitOff = [0, -0.6, 0];
        S.obj('');
        await S.wait(1.2);
        await S.say('오광명', '장 동무, 끝냈다.', { dur: 2 });
        rvPup(RVX.oh, 'sit', { watch: true }); RVX.oh.pp.t = 2;
        await S.wait(1.2);
        await S.say('오광명', '열두 시 정각.', { dur: 2 });
        rvPup(RVX.oh, 'sit', { watch: false }); RVX.oh.pp.t = 2;
      },
    },
    /* the leader comes on: everyone up, applause; the speech; the heir steps to the microphone */
    {
      setup(S) { rvSeatMe(); rvSeatOh(); },
      async run(S) {
        const C = RVX.crowd, SZ = RVX.stageZ; S.clock(RV_DATE, '11:52'); P.speedMul = 0.38; P.noSprint = true;
        /* the fanfare */
        const fan = [67, 72, 76, 79, 76, 79, 84]; fan.forEach((n, i) => tone({ t: i * 0.32, dur: i === fan.length - 1 ? 1.8 : 0.36, f: 440 * Math.pow(2, (n - 69) / 12), type: 'sawtooth', gain: 0.05, att: 0.02, wet: 0.7, dest: AU.music }));
        await S.wait(1.2);
        /* the whole field rises, row after row, and the applause rolls forward */
        for (let i = 0; i < C.n; i++) C.later(i, 'clap', 1.8);
        for (const a of RVX.near) { a.pp.standing = true; a.pp.t = 0; S.later(rand(0.2, 1.4), () => { if (a === RVX.old) { rvPup(a, 'idle'); a.pp.face = 0; return; } rvPup(a, 'clap', { face: 0 }); }); }
        S.later(0.6, () => { RVX.oh.pp.standing = true; RVX.oh.pp.t = 0; S.later(0.9, () => rvPup(RVX.oh, 'clap', { face: 0 })); });
        await S.tween(1.0, (k) => { P.ride.off = [0, -0.6 * (1 - smooth(k)), 0]; });
        handsSet('clap'); SFX.cheer(v3(0, 1, RVX.myZ - 6), 6);
        const roar = S.every(2.2, () => SFX.cheer(v3(rand(-20, 20), 1, RVX.myZ + rand(-14, 10)), 4));
        /* the leader walks on from the wing, waving; his son two steps behind */
        const lead = (RVX.leader = rvCiv(-15, SZ - 1, { color: 0x2a2c2e, yaw: Math.PI / 2, name: '김전성', noHit: true, pp: { y: 2.42 } })); lead.noHit = true;
        const heir = (RVX.heir = rvCiv(-16.6, SZ - 1.6, { color: 0x1c1d20, yaw: Math.PI / 2, name: '김신성', noHit: true, pp: { y: 2.42 } })); heir.noHit = true;
        rvGo(lead, [[-8, SZ + 2.5], [-1.2, SZ + 4.4]], { speed: 1.3, then: 'wave', extra: { y: 2.42, face: 0, hold: 'wave' } });
        rvGo(heir, [[-10, SZ + 1.6], [-3.4, SZ + 3.2]], { speed: 1.3, then: 'idle', extra: { y: 2.42, face: 0 } });
        S.clock(RV_DATE, '11:57');
        await S.until(() => !lead.pp.path || !lead.pp.path.length); await S.wait(4);
        /* he lowers his hand; the applause dies away in waves and everyone sits */
        lead.pp.hold = null; rvGo(lead, [[0, SZ + 4.9]], { speed: 0.7, then: 'speak', extra: { y: 2.42, face: 0 } });
        S.stop(roar);
        for (let i = 0; i < C.n; i++) C.later(i, 'sit', 1.6);
        for (const a of RVX.near) S.later(rand(0.1, 1.3), () => rvPup(a, 'sit', { face: 0 }));
        S.later(0.5, () => rvPup(RVX.oh, 'sit', { face: 0 }));
        handsSet(null); await S.tween(1.0, (k) => { P.ride.off = [0, -0.6 * smooth(k), 0]; });
        await S.wait(1);
        await S.say('김전성', '친애하는 인민 여러분.', { dur: 2.6 });
        await S.say('김전성', '오늘 우리는 사회주의 조선의 위대한 승리를 온 세계에 보여주고 있습니다.', { dur: 4.2 });
        /* the clock: 오광명 looks at his watch, the second hand is loud in my ears */
        rvPup(RVX.oh, 'sit', { watch: true }); RVX.oh.pp.t = 2;
        const tick = S.every(1, () => tone({ dur: 0.02, f: 3200, type: 'square', gain: 0.03, wet: 0 }));
        await S.say('김전성', '인민의 락원은 이미 이 땅에 있습니다!', { dur: 3.4 });
        /* applause from the seated crowd (the old man in front doesn't) */
        for (let i = 0; i < C.n; i++) if (C.p[i].mode === 'sit') C.later(i, 'sclap', 0.5);
        S.later(3.4, () => { for (let i = 0; i < C.n; i++) if (C.p[i].mode === 'sclap') C.later(i, 'sit', 0.8); });
        for (const a of RVX.near) if (a !== RVX.old) { S.later(rand(0, 0.5), () => rvPup(a, 'sit', { clap: true })); S.later(rand(3.2, 4), () => rvPup(a, 'sit', { clap: false })); }
        SFX.cheer(v3(0, 1, RVX.myZ - 8), 3);
        await S.wait(3.6);
        rvPup(RVX.oh, 'sit', { watch: false }); RVX.oh.pp.t = 2;
        /* the son steps to the microphone: the father stands aside */
        rvGo(lead, [[-2.4, SZ + 4]], { speed: 0.7, then: 'idle', extra: { y: 2.42, face: 0 } });
        rvGo(heir, [[0, SZ + 4.9]], { speed: 0.8, then: 'mic', extra: { y: 2.42, face: 0 } });
        S.clock(RV_DATE, '11:59');
        await S.wait(2.6);
        tone({ dur: 0.08, f: 120, type: 'square', gain: 0.08, wet: 0.5 }); S.later(0.4, () => tone({ dur: 0.08, f: 120, type: 'square', gain: 0.08, wet: 0.5 }));
        await S.wait(1.0);
        await S.say('김신성', '…동지들.', { dur: 1.4 });
        S.stop(tick); S.clock(RV_DATE, '12:00');
      },
    },
    /* the blast; 오광명 hauls me up and gives me the pistol; the guards open fire; out to the trucks */
    {
      setup(S) { rvSeatMe(); rvSeatOh(); },
      async run(S) {
        const C = RVX.crowd, SZ = RVX.stageZ;
        G.ringT = 0; S.white && S.white(0.15);
        rvStageBlast(S);
        for (const a of [RVX.leader, RVX.heir].concat(RVX.vips)) if (a && a.alive) { rvFree(a); a.noHit = false; a.pos.y = 2.2; a.blast = v3(a.pos.x * 0.05, 0, 1); a.die(null, false); }
        for (const g of RVX.guards) if (g.alive && g.pos.z < SZ + 14) { rvFree(g); g.hurt(999, null); }
        /* the front rows: thrown down; the rest: a beat of shock, then panic — a stampede, not an evacuation: people fight along the rows to the aisles,
           climb over the seat backs, go down on the aisle steps and are run over, pile up in the doors; some never get up off the floor */
        const RS = RVX.rowStep;
        const outPath = (side, up) => up ? [[side * 20, -9], [side * 20 + rand(-1, 1), -4], [side * 22 + rand(-4, 4), 16]]
          : side < 0 ? [[-34.6, -62], [-40.5, -60.5], [-40.5 + rand(-1.5, 1.5), -32], [-47.6, -28 + rand(-1, 1)], ...(Math.random() < 0.6 ? [[-61, rand(-14, -4)], [-79, rand(4, 30)], [-91, rand(14, 60)]] : [[-61, rand(-66, -50)], [-80, rand(-82, -72)], [-91, rand(-95, -82)]])]
          : [[37, -62], [48, -62 + rand(-3, 3)], [72, rand(-80, -40)]];
        for (let i = 0; i < C.n; i++) { const q = C.p[i]; if (!q.alive || q.gone) continue; const d = Math.hypot(q.x, q.z - (SZ + 3)); if (d < 26 && Math.random() < clamp(1.3 - d / 26, 0, 0.95)) { C.kill(i, v3(q.x, 0, q.z - SZ).normalize(), { thrown: true }); continue; }
          if (q.mode === 'walk' || q.z > RVX.rows0 + RVX.nRows * RS || q.z < RVX.rows0 - 0.5) { const side = q.x < 0 ? -1 : 1; q.nm = 'run'; q.nt = q.t + rand(0.3, 1.5); q.no = { path: outPath(side, q.z > -34), then: 'vanish', speed: rand(1.3, 1.7) }; continue; }
          const side = q.x < 0 ? -1 : 1, ax = Math.abs(q.x) > 22 ? side * 32 : Math.abs(q.x) > 8 ? side * 15.4 : 0, up = q.z > -34 && Math.random() < 0.6, r = Math.random();
          const far = Math.abs(q.x - ax), cow = r < 0.2;
          q.nm = cow ? 'cower' : 'stand'; q.nt = q.t + rand(0.1, 0.6); q.no = {};
          if (cow && Math.random() < 0.45) continue; /* some stay down where they are */
          if (!cow && far > 3.2 && r < 0.5) { /* over the seats: three or four rows, then along the row to the aisle */
            const k = (up ? 1 : -1) * randi(2, 5), row = clamp(rvRowOf(q.z) + k, 0, RVX.nRows - 1), lz = RVX.rows0 + row * RS - 0.5;
            S.later(rand(0.8, 2.4), () => C.set(i, 'scramble', { to: [q.x + rand(-0.4, 0.4), lz], speed: rand(1.1, 1.6), after: { mode: 'run', path: [[ax, lz]].concat(up ? [[ax, -12]] : [[ax, -61.5]]).concat(outPath(side, up)), then: 'vanish', speed: rand(1.3, 1.7) } }));
            continue; }
          const lz = q.z - 0.62, path = [[q.x, lz], [ax, lz]].concat(up ? [[ax, -12]] : [[ax, -61.5]]).concat(outPath(side, up));
          S.later(cow ? rand(5, 14) : rand(1.0, 4.0), () => C.set(i, 'run', { path, then: 'vanish', speed: rand(1.3, 1.75) })); }
        /* my own fall: the seat goes, the world tilts, ringing, the light goes white and comes back */
        G.shake += 2.2; SFX.ring(7); duckSfx(0.25, 0.2); S.later(5, () => duckSfx(1, 4));
        canvas.style.transition = 'filter .2s'; canvas.style.filter = 'blur(3px) brightness(1.8)'; S.later(0.4, () => { canvas.style.transition = 'filter 3s'; canvas.style.filter = 'blur(1.2px) brightness(.85)'; }); S.later(5, () => { canvas.style.filter = ''; });
        S.slowmo(0.35, 1.2);
        const y0 = P.yaw; await S.tween(0.7, (k) => { P.ride.off = [lerp(0, 0.3, k), lerp(-0.6, -1.15, smooth(k)), lerp(0, -0.45, k)]; P.yaw = y0 + 0.5 * smooth(k); P.pitch = lerp(0, -0.45, smooth(k)); });
        handsSet('brace');
        for (const a of RVX.near) { if (!a.alive) continue; S.later(rand(0.6, 2.8), () => { if (!a.alive) return; const side = a.pos.x < 0 ? -1 : 1; const lz = a.pos.z - 0.6, ax = Math.abs(a.pos.x) > 8 ? side * 15.4 : 0; rvGo(a, [[a.pos.x, lz], [ax, lz], [ax, -61.5], [side * 37, -62]].concat(side < 0 ? [[-40.5, -59], [-40.5, -32], [-47.8, -28], [-60, rand(-10, 0)]] : [[48, -62]]), { mode: 'run', speed: rand(3.6, 4.6), arrive: (x) => x.remove(), extra: { y: null } }); }); }
        if (RVX.old && RVX.old.alive) rvPup(RVX.old, 'cower');
        await S.wait(2.4);
        /* 오광명 gets up first, steps over and holds his hand down to me */
        const oh = RVX.oh; rvGo(oh, [[RVX.ohX, RVX.myZ - 0.45], [RVX.myX - 0.55, RVX.myZ - 0.5]], { speed: 1.1, then: 'reach', extra: { face: v3(RVX.myX + 0.3, 0, RVX.myZ - 0.45), y: RVX.myY } });
        HANDS.k = 0; await S.wait(1.6);
        await S.say('오광명', '일어나라. 이제부터야.', { dur: 2.2 });
        /* his hand takes mine and pulls: I come up, the view swings level */
        await S.tween(1.1, (k) => { HANDS.k = k; P.ride.off = [lerp(0.3, 0.25, k), lerp(-1.15, 0, smooth(k)), lerp(-0.45, -0.48, k)]; P.pitch = lerp(-0.45, 0, smooth(k)); });
        handsSet(null); P.ride = null; P.vel.set(0, 0, 0);
        rvPup(oh, 'give', { face: v3(P.pos.x, 0, P.pos.z) });
        await S.wait(0.6);
        await S.say('오광명', '받으라우.', { dur: 1.4 });
        P.noFire = false; P.speedMul = 1; P.noSprint = false; G.hitMul = 0.4; S.give('nkpistol'); SFX.reload && SFX.reload('pistol');
        rvFree(oh); oh.passive = false; oh.noShoot = false; if (oh.m.gun) oh.m.gun.visible = true;
        await S.wait(0.6);
        S.checkpoint();
        /* the guards: the ones in the aisles open up on the crowd; more come in from the gate and the sides with the 보위부 men */
        const live = RVX.guards.filter((g) => g.alive); for (const g of live) { rvFree(g); g.passive = false; g.noShoot = false; g.hold = false; g.state = 'combat'; g.tag = 'rv'; g.acc = 0.35; }
        const shooters = live.slice(0, 3); const mass = rvMassacre(S, shooters, C, 14, 0.3);
        for (let i = 0; i < 4; i++) S.later(3 + i * 1.1, () => { const a = rvSuit(rand(-25, 25), -11, { y: RVX.topY, tag: 'rv', acc: 0.3 }); a.state = 'combat'; });
        for (let i = 0; i < 5; i++) S.later(6 + i * 1.3, () => { const a = i < 2 ? rvGuard(36, -62 + rand(-1.5, 1.5), { tag: 'rv', acc: 0.35 }) : rvSuit(-40.5 + rand(-3, 3), -12 - i * 3, { tag: 'rv', acc: 0.35 }); a.state = 'combat'; });
        await S.say('경호원', '수령님 경호! 출구 막으라!', { dur: 2.2, radio: false });
        S.obj('오광명을 따라 옆문으로', [RVX.truckAt.x + 6, RVX.truckAt.z - 3]);
        oh.route = { pts: [{ x: 0, z: RVX.myZ - 0.5, run: true }, { x: 0, z: -61.2, run: true }, { x: -33, z: -62, run: true }, { x: -39.5, z: -62, run: true, wait: 2, until: () => P.pos.x < -28 }, { x: -40.5, z: -28, run: true }, { x: -52, z: -28, run: true, wait: 4, until: () => P.pos.x < -44 }, { x: RVX.truckAt.x + 2.2, z: RVX.truckAt.z - 5.2, run: true }], i: 0, waitT: 0 };
        S.later(3, () => S.sayBg('오광명', '옆문! 따라오라우!'));
        S.later(10, () => S.sayBg('오광명', '사람들 쏘지 말라! 경호원만!'));
        await S.reach([RVX.truckAt.x + 6, RVX.truckAt.z - 3], 7, '오광명을 따라 옆문으로');
        S.stop(mass);
        /* the truck: a canvas-less flatbed full of men with crowbars; a hand reaches down and I climb up */
        await rvBoardTruck(S, RVX.truckAt, oh);
      },
    },
  ],
});
/* a flatbed truck the mission drives itself: an old 승리-58 type — long hood with a slatted grille, round front wings, a boxy cab with
   framed windows, a wooden bed with plank sides and canvas bows, a fuel tank, a spare wheel, dual rear wheels with hubs; riders sit on the bed (floor 1.31) */
function rvTruck(x, z, yaw = 0, col = 0x3c4434) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; G.world.add(g);
  const body = mat('rvtruck' + col, { color: col, rough: 0.72 }), body2 = mat('rvtruck2' + col, { color: new THREE.Color(col).multiplyScalar(0.8).getHex(), rough: 0.8 }), dark = mat('rvtdk', { color: 0x1c1d1e, rough: 0.6, metal: 0.3 }),
    rub = mat('rvtire', { color: 0x161616, rough: 0.95 }), glass = mat('rvglass', { color: 0x1a2228, rough: 0.15, metal: 0.4 }), wood = mat('rvbed', { map: 'wood', color: 0x8a7a60 }), chrome = mat('rvchr', { color: 0x9a9a92, rough: 0.35, metal: 0.6 }),
    lamp = mat('rvlamp', { color: 0xe8e0c0, rough: 0.2, emissive: 0x302810, ei: 0.4 });
  const B = (w, h, d, m, px, py, pz, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(boxGeo(w, h, d), m); me.position.set(px, py, pz); me.rotation.set(rx, ry, rz); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  const C = (r0, r1, h, m, px, py, pz, rx = 0, ry = 0, rz = 0, seg = 14, open = false, th0 = 0, thl = TAU) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, th0, thl), m); me.position.set(px, py, pz); me.rotation.set(rx, ry, rz); me.castShadow = true; g.add(me); return me; };
  /* frame rails */
  for (const sx of [-1, 1]) B(0.16, 0.22, 8.2, dark, sx * 0.48, 0.78, -0.6);
  /* hood (narrow, rounded top), slatted grille, bumper, headlamps on the wings */
  B(1.16, 0.72, 1.55, body, 0, 1.36, -3.92); C(0.58, 0.58, 1.55, body, 0, 1.72, -3.92, Math.PI / 2, 0, 0, 16, false, 0, TAU); B(1.18, 0.05, 1.5, body2, 0, 1.73, -3.92);
  B(0.98, 0.82, 0.06, dark, 0, 1.42, -4.71); for (let i = -4; i <= 4; i++) B(0.03, 0.74, 0.05, chrome, i * 0.105, 1.42, -4.74);
  B(2.3, 0.18, 0.22, dark, 0, 0.72, -4.86); for (const sx of [-1, 1]) B(0.2, 0.16, 0.18, dark, sx * 0.62, 0.72, -4.98);
  for (const sx of [-1, 1]) { C(0.6, 0.6, 0.46, body, sx * 0.86, 0.9, -3.55, 0, 0, Math.PI / 2, 14, true, 0, Math.PI); B(0.46, 0.06, 0.9, body, sx * 0.86, 0.92, -2.88, -0.35); C(0.13, 0.11, 0.16, body, sx * 0.86, 1.62, -4.12, Math.PI / 2); C(0.105, 0.105, 0.02, lamp, sx * 0.86, 1.62, -4.21, Math.PI / 2);
    B(0.42, 0.05, 0.9, dark, sx * 0.98, 0.62, -1.95); }
  /* cab: lower body, the window frame above, roof, doors with handles, mirrors */
  B(2.06, 0.9, 1.7, body, 0, 1.34, -2.35); B(2.0, 0.08, 1.72, body2, 0, 1.82, -2.35);
  for (const sx of [-1, 1]) { B(0.07, 0.72, 0.08, body, sx * 0.97, 2.22, -3.15); B(0.07, 0.72, 0.1, body, sx * 0.97, 2.22, -1.55); B(0.03, 0.6, 1.4, glass, sx * 0.99, 2.2, -2.35); B(0.02, 0.85, 0.02, dark, sx * 1.04, 1.38, -2.0); B(0.04, 0.04, 0.16, chrome, sx * 1.05, 1.62, -1.85);
    C(0.015, 0.015, 0.4, dark, sx * 1.15, 2.2, -3.1, 0, 0, sx * 1.2); B(0.04, 0.26, 0.16, dark, sx * 1.32, 2.3, -3.12); }
  B(1.86, 0.62, 0.04, glass, 0, 2.2, -3.2, 0.12); B(1.9, 0.07, 0.08, body, 0, 2.53, -3.2); B(0.06, 0.7, 0.06, body, 0, 2.2, -3.2, 0.12);
  B(2.04, 0.1, 1.74, body, 0, 2.6, -2.35); B(2.0, 0.72, 0.06, body, 0, 2.22, -1.5); B(0.9, 0.3, 0.02, glass, 0, 2.3, -1.47);
  /* fuel tank, battery box, spare wheel behind the cab */
  C(0.26, 0.26, 0.9, body2, -0.85, 0.82, -0.9, 0, 0, Math.PI / 2); B(0.4, 0.35, 0.5, dark, 0.85, 0.8, -0.95);
  C(0.5, 0.5, 0.3, rub, 0.55, 1.62, -1.7, Math.PI / 2, 0, 0); C(0.28, 0.28, 0.32, body2, 0.55, 1.62, -1.7, Math.PI / 2, 0, 0);
  /* the bed: plank floor, plank sides, front board, tailboard with chains, stake pockets, canvas bows */
  B(2.5, 0.12, 5.2, wood, 0, 1.25, 0.6); B(2.5, 0.12, 5.2, dark, 0, 1.13, 0.6);
  for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) B(0.06, 0.19, 5.2, wood, sx * 1.22, 1.41 + k * 0.2, 0.6); for (let z = -1.6; z <= 3.0; z += 1.15) B(0.1, 0.72, 0.08, body2, sx * 1.27, 1.6, z); }
  for (let k = 0; k < 4; k++) B(2.5, 0.2, 0.06, wood, 0, 1.4 + k * 0.21, -1.95); for (let k = 0; k < 3; k++) B(2.5, 0.19, 0.06, wood, 0, 1.41 + k * 0.2, 3.18);
  for (const sx of [-1, 1]) { B(0.04, 0.04, 0.3, chrome, sx * 1.1, 1.85, 3.32, 0.6); }
  for (const z of [-1.5, 0.6, 2.7]) { for (const sx of [-1, 1]) B(0.05, 1.05, 0.05, dark, sx * 1.24, 2.4, z); C(1.24, 1.24, 0.05, dark, 0, 2.92, z, Math.PI / 2, 0, 0, 16, true, -Math.PI / 2, Math.PI).scale.set(1, 1, 0.3); }
  B(0.05, 0.05, 4.4, dark, 0, 4.16, 0.6);
  /* wheels: tyre, hub, nuts; duals at the back; mud flaps */
  g.wheels = [];
  for (const [wx, wz, dual] of [[-0.86, -3.55, 0], [0.86, -3.55, 0], [-0.9, 1.3, 1], [0.9, 1.3, 1], [-0.9, 2.45, 1], [0.9, 2.45, 1]]) { const w = new THREE.Group(); w.position.set(wx, 0.52, wz); g.add(w); g.wheels.push(w);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, dual ? 0.6 : 0.32, 18), rub); t.rotation.z = Math.PI / 2; t.castShadow = true; w.add(t);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, (dual ? 0.6 : 0.32) + 0.02, 14), body2); h.rotation.z = Math.PI / 2; w.add(h);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, (dual ? 0.6 : 0.32) + 0.06, 8), dark); c.rotation.z = Math.PI / 2; w.add(c);
    for (let k = 0; k < 6; k++) { const n = new THREE.Mesh(boxGeo(0.04, 0.04, 0.04), chrome); n.position.set(Math.sign(wx) * ((dual ? 0.3 : 0.16) + 0.02), Math.cos(k) * 0.18, Math.sin(k) * 0.18); w.add(n); } }
  for (const sx of [-1, 1]) B(0.5, 0.42, 0.03, rub, sx * 0.9, 0.5, 3.0);
  /* a little red star on the doors */
  for (const sx of [-1, 1]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.13, 5), basicMat('rvstar', 0xb81c1c)); st.position.set(sx * 1.035, 1.45, -2.45); st.rotation.y = sx * Math.PI / 2; g.add(st); }
  return g;
}
function rvDrive(g, pts, speed, o = {}) { /* along a path with a gentle start and stop; the body squats on take-off and dips on braking */
  let i = 0, v = 0; const P0 = pts.map((p) => v3(p[0], 0, p[1]));
  G.updaters.push((dt) => { if (!g.parent) return true; const w = P0[i]; if (!w) { v = damp(v, 0, 3, dt); if (v < 0.05) { if (o.done) o.done(); return true; } }
    const tgt = w || P0[P0.length - 1], dx = tgt.x - g.position.x, dz = tgt.z - g.position.z, d = Math.hypot(dx, dz); if (w && d < 2.5) { i++; return; }
    const want = Math.atan2(-dx, -dz), dd = angDiff(g.rotation.y, want); g.rotation.y += clamp(dd, -dt * 0.5 * Math.max(0.3, v / 4), dt * 0.5 * Math.max(0.3, v / 4));
    const last = i >= P0.length - 1, top = (o.speedFn ? o.speedFn() : speed) * (last ? clamp(d / 18, 0.15, 1) : 1); const pv = v; v = damp(v, w ? top : 0, 0.8, dt);
    g.position.x -= Math.sin(g.rotation.y) * v * dt; g.position.z -= Math.cos(g.rotation.y) * v * dt; g.rotation.x = damp(g.rotation.x, clamp((pv - v) / Math.max(dt, 1e-3) * 0.012, -0.03, 0.03), 4, dt) + Math.sin(G.time * 13) * 0.002 * Math.min(1, v / 4);
    for (const wh of g.wheels || []) wh.rotation.x -= v * dt / 0.5; });
}
async function rvBoardTruck(S, at, oh) {
  const T = RVX.truck, men = T.men, sy = Math.sin(T.rotation.y), cy = Math.cos(T.rotation.y), back = v3(T.position.x + sy * 3.9, 0, T.position.z + cy * 3.9);
  S.obj('트럭에 오르기', [back.x, back.z]);
  /* 오광명 is at the tail first and goes up over the tailboard */
  if (oh && oh.alive) { oh.route = null; rvGo(oh, [[back.x - cy * 0.8, back.z + sy * 0.8]], { mode: 'run', speed: 3.2, arrive: (x) => rvTruckClimb(x, T, -0.55, 2.0) }); }
  await S.reach([back.x, back.z], 2.4);
  if (oh && oh.alive && !(oh.pp && oh.pp.ride)) rvTruckClimb(oh, T, -0.55, 2.0);
  /* a hand from the bed: I step up to the tailboard from wherever I stand, hands on the boards, a knee up, over and in */
  rvPup(men[4], 'reach', { ride: T, rx: 0.3, ry: 1.31, rz: 2.7, yawOff: Math.PI });
  const di = G.dyn.indexOf(T.col); if (di >= 0) G.dyn.splice(di, 1);
  T.updateMatrixWorld(); const lo = T.worldToLocal(P.pos.clone()); P.ride = { obj: T, off: [lo.x, 0, lo.z] }; P.vel.set(0, 0, 0); const y0 = P.yaw, fwd = T.rotation.y;
  await S.tween(0.7, (k) => { P.ride.off = [lerp(lo.x, 0.15, k), 0, lerp(lo.z, 3.72, k)]; P.yaw = y0 + angDiff(y0, fwd) * k; });
  handsSet('ladder'); HANDS.dir = 1;
  await S.tween(1.5, (k) => { const up = smooth(clamp(k / 0.7, 0, 1)), over = smooth(clamp((k - 0.4) / 0.6, 0, 1)); HANDS.k = k; P.ride.off = [0.15, 1.31 * up + Math.sin(clamp(k / 0.85, 0, 1) * Math.PI) * 0.5, lerp(3.72, 2.3, over)]; P.pitch = lerp(0.25, -0.1, k); });
  handsSet(null); rvPup(men[4], 'idle', { ride: T, rx: 0.4, ry: 1.31, rz: 2.4, yawOff: Math.PI });
  /* turn round on the bed: the hall behind us, smoke coming out of the doors */
  { const y1 = P.yaw; await S.tween(1.1, (k) => { P.yaw = y1 + angDiff(y1, fwd + Math.PI) * k; P.ride.off = [lerp(0.15, 0.5, k), 1.31, lerp(2.3, 1.6, k)]; P.pitch = lerp(-0.1, 0, k); }); }
  await S.say('혁명군', '선철 동무! 다들 주석궁으로 간다!', { dur: 2.6 });
  T.driving = true; rvDrive(T, [[at.x, at.z + 40], [at.x - 1.5, at.z + 140], [at.x - 3, at.z + 420]], 9);
  RVX.trucks2.forEach((T2, k) => S.later(1.6 + k * 1.5, () => { const j = G.dyn.indexOf(T2.col); if (j >= 0) G.dyn.splice(j, 1); T2.driving = true; rvDrive(T2, [[T2.position.x, at.z - 2], [at.x + rand(-0.5, 0.5), at.z + 40], [at.x - 1.5, at.z + 140], [at.x - 3, at.z + 420]], 9); }));
  await S.wait(2.2);
  await S.say('오광명', '…가자.', { dur: 1.6 });
  await S.wait(2.5);
  await S.fade(1, 2.2);
}
/* someone hauling himself up over the tailboard: hands on it, a knee up, over, then sits on the bed facing back */
function rvTruckClimb(a, T, rx, rz) {
  if (a.pp && a.pp.ride) return; rvPup(a, 'climb', { ride: T, rx, ry: 0, rz: 3.85, yawOff: 0, dur: 1.1 }); let t = 0;
  G.updaters.push((dt) => { if (!a.alive || !a.pp) return true; t += dt; const k = clamp(t / 1.1, 0, 1); a.pp.ry = 1.31 * smooth(clamp(k / 0.7, 0, 1)) + Math.sin(k * Math.PI) * 0.3; a.pp.rz = lerp(3.85, rz, smooth(clamp((k - 0.4) / 0.6, 0, 1)));
    if (k >= 1) { rvPup(a, 'idle', { ride: T, rx, ry: 1.31, rz, yawOff: Math.PI }); return true; } });
}

/* checkpoint restarts: me in my seat, 오광명 in his */
function rvSeatMe() { const seat = new THREE.Object3D(); seat.position.set(RVX.myX, RVX.myY, RVX.myZ + 0.05); G.world.add(seat); RVX.seat = seat; S_player0(); P.ride = { obj: seat, off: [0, -0.6, 0] }; P.yaw = 0; P.vel.set(0, 0, 0); }
function S_player0() { setPlayer(RVX.myX, RVX.myZ + 0.05, 0, 0); }
function rvSeatOh() { const oh = RVX.oh; if (!oh) return; oh.pos.set(RVX.ohX, RVX.myY, RVX.myZ + 0.12); oh.yaw = 0; rvPup(oh, 'sit', { y: RVX.myY, face: 0 }); oh.pp.t = 2; oh.pp.path = null; }
