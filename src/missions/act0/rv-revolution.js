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
    G.updaters.push((dt) => { if (!this.body.parent) return true; this.update(dt); });
  }
  add(x, z, o = {}) {
    if (this.n >= this.max) return -1; const i = this.n++;
    const hb = Math.random() < (o.hanbok ?? 0.12), col = new THREE.Color(o.color ?? (hb ? pick(RV_HANBOK) : pick(RV_CLOTH)));
    this.p.push({ x, z, y: o.y ?? 0, yaw: o.yaw ?? 0, mode: o.mode || 'stand', t: rand(0, 9), ph: rand(0, TAU), v: 0, tx: x, tz: z, speed: o.speed ?? rand(1.2, 1.6), alive: true, gone: false, sy: o.sy ?? rand(0.94, 1.06), fd: 1, ff: 0, nm: null, nt: 0, path: null, then: null, hb });
    this.body.setColorAt(i, col); this.arms.setColorAt(i, col); this.head.setColorAt(i, new THREE.Color(pick(RV_SKIN))); this.hair.setColorAt(i, new THREE.Color(Math.random() < 0.12 ? 0x7a7672 : 0x15110e));
    this.body.count = this.head.count = this.arms.count = this.hair.count = this.n;
    this.body.instanceColor.needsUpdate = this.arms.instanceColor.needsUpdate = this.head.instanceColor.needsUpdate = this.hair.instanceColor.needsUpdate = true;
    return i;
  }
  /* change mode after a short personal delay (people never all move on the same frame) */
  later(i, mode, spread = 0.6, o = {}) { const q = this.p[i]; if (!q || !q.alive) return; q.nm = mode; q.nt = q.t + rand(0, spread); q.no = o; }
  set(i, mode, o = {}) { const q = this.p[i]; if (!q || !q.alive) return; q.mode = mode; q.t = 0; if (o.to) { q.tx = o.to[0]; q.tz = o.to[1]; } if (o.path) q.path = o.path.slice(); if (o.speed) q.speed = o.speed; if (o.then !== undefined) q.then = o.then; if (o.face !== undefined) q.face = o.face; }
  kill(i, dir) { const q = this.p[i]; if (!q || !q.alive) return; q.alive = false; q.mode = 'dead'; q.t = 0; q.fd = Math.random() < 0.5 ? 1 : -1; q.fyaw = dir ? Math.atan2(-dir.x, -dir.z) : q.yaw; q.push = dir ? { x: dir.x, z: dir.z } : null; }
  near(x, z, r, alive = true) { const out = []; for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (q.gone || (alive && !q.alive)) continue; if ((q.x - x) ** 2 + (q.z - z) ** 2 < r * r) out.push(i); } return out; }
  ray(o, d, best) { let hit = -1, bt = best; const a = d.x * d.x + d.z * d.z; if (a < 1e-6) return null;
    for (let i = 0; i < this.n; i++) { const q = this.p[i]; if (!q.alive || q.gone) continue; const ox = o.x - q.x, oz = o.z - q.z, b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - 0.075, disc = b * b - a * c; if (disc < 0) continue;
      const t = (-b - Math.sqrt(disc)) / a; if (t < 0 || t >= bt) continue; const yy = o.y + d.y * t; if (yy < q.y || yy > q.y + ((q.mode === 'sit' || q.mode === 'sclap') ? 1.2 : q.mode === 'cower' ? 1.1 : 1.65)) continue; bt = t; hit = i; }
    return hit >= 0 ? { t: bt, i: hit, crowd: this } : null; }
  update(dt) {
    const P_ = this.p;
    for (let i = 0; i < this.n; i++) { const q = P_[i]; if (q.gone) continue; q.t += dt;
      if (q.nm && q.t >= q.nt) { const m = q.nm, o = q.no || {}; q.nm = null; this.set(i, m, o); }
      let y = q.y, sy = q.sy, lean = 0, roll = 0, arm = 0.06, bob = 0, yaw = q.yaw;
      const ph = q.t * 1 + q.ph;
      if (q.mode === 'sit') { y -= 0.44; arm = 0.55 + Math.sin(ph * 0.4) * 0.03; lean = 0.05; }
      else if (q.mode === 'stand') { arm = 0.06; lean = Math.sin(ph * 0.5) * 0.02; roll = Math.sin(ph * 0.37) * 0.02; }
      else if (q.mode === 'sclap') { y -= 0.44; arm = 1.0 + Math.pow(Math.abs(Math.sin(q.t * 4.6 + q.ph)), 3) * 0.16; }
      else if (q.mode === 'clap') { arm = 1.15 + Math.pow(Math.abs(Math.sin(q.t * 4.6 + q.ph)), 3) * 0.18; lean = -0.02; }
      else if (q.mode === 'cheer') { arm = 2.75 + Math.sin(q.t * 6 + q.ph) * 0.18; lean = -0.06; bob = Math.abs(Math.sin(q.t * 3 + q.ph)) * 0.05; }
      else if (q.mode === 'throng') { arm = (Math.sin(q.t * 5.5 + q.ph) > 0 ? 2.6 : 1.9) + Math.sin(q.t * 11 + q.ph) * 0.15; bob = Math.abs(Math.sin(q.t * 4 + q.ph)) * 0.07; lean = 0.08; }
      else if (q.mode === 'push') { arm = 1.45; lean = 0.42 + Math.sin(q.t * 2.2 + q.ph) * 0.06; }
      else if (q.mode === 'cower') { const k = Math.min(1, q.t * 3); sy *= lerp(1, 0.62, k); lean = 0.45 * k; arm = lerp(0.1, 2.7, k); }
      else if (q.mode === 'dead') { const k = smooth(Math.min(1, q.t / 0.55)); if (q.push && q.t < 0.45) { q.x += q.push.x * dt * 4.5 * (1 - q.t / 0.45); q.z += q.push.z * dt * 4.5 * (1 - q.t / 0.45); }
        yaw = q.fyaw ?? q.yaw; lean = q.fd * k * 1.52; y -= k * 0.02; arm = lerp(0.06, 2.4, k); }
      if (q.mode === 'walk' || q.mode === 'run') {
        if (q.path && q.path.length && Math.hypot(q.tx - q.x, q.tz - q.z) < 1.2) { const w = q.path.shift(); q.tx = w[0]; q.tz = w[1]; }
        const dx = q.tx - q.x, dz = q.tz - q.z, d = Math.hypot(dx, dz), run = q.mode === 'run', top = run ? q.speed * 2.9 : q.speed;
        if (d > 0.6) { const want = Math.atan2(-dx, -dz), dd = angDiff(q.yaw, want); q.yaw += clamp(dd, -dt * 4, dt * 4); q.v = damp(q.v, top * clamp(1 - Math.abs(dd) / 1.5, 0.2, 1) * Math.min(1, d / 1.5 + 0.3), 3, dt);
          q.x -= Math.sin(q.yaw) * q.v * dt; q.z -= Math.cos(q.yaw) * q.v * dt; }
        else { q.v = damp(q.v, 0, 6, dt); if (!q.path || !q.path.length) { if (q.then === 'vanish') { q.gone = true; q.alive = false; } else if (q.then) { const m = q.then; q.then = null; q.mode = m; q.t = 0; if (q.face !== undefined && q.face !== null) q.yaw = q.face; } } }
        q.wk = (q.wk || 0) + dt * q.v * (run ? 2.0 : 2.6); bob = Math.abs(Math.sin(q.wk)) * (run ? 0.08 : 0.035); lean = run ? 0.22 : 0.04; arm = Math.sin(q.wk) * (run ? 0.75 : 0.35) * 0.5 + (run ? 0.35 : 0.06); yaw = q.yaw; }
      if (q.gone) { _cm.makeScale(0, 0, 0); this.body.setMatrixAt(i, _cm); this.head.setMatrixAt(i, _cm); this.arms.setMatrixAt(i, _cm); this.hair.setMatrixAt(i, _cm); continue; }
      _ce.set(lean, yaw, roll); _cq.setFromEuler(_ce); _cp.set(q.x, y + bob, q.z); _cs.set(1, sy, 1); _cm.compose(_cp, _cq, _cs); this.body.setMatrixAt(i, _cm);
      _cm2.makeTranslation(0, 1.5, 0); _cm3.multiplyMatrices(_cm, _cm2); this.head.setMatrixAt(i, _cm3); this.hair.setMatrixAt(i, _cm3);
      _cm2.makeRotationX(arm); _cm2.setPosition(0, 1.29, 0); _cm3.multiplyMatrices(_cm, _cm2); this.arms.setMatrixAt(i, _cm3);
    }
    this.body.instanceMatrix.needsUpdate = this.head.instanceMatrix.needsUpdate = this.arms.instanceMatrix.needsUpdate = this.hair.instanceMatrix.needsUpdate = true;
  }
}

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
  else if (p.y != null) a.pos.y = p.y; else a.pos.y = floorAt(a.pos.x, a.pos.z, a.pos.y + 0.6);
  m.root.position.copy(a.pos); m.root.rotation.set(0, a.yaw + (p.yawOff || 0), 0);
  const mv = p.v > 0.12 && (moving || p.v > 0.3);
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
  else if (p.mode === 'cower') { hipsY = 0.6; lL = lR = 1.3; kL = kR = -1.7; tx = 0.7; aR = [2.6, 0, -0.5]; aL = [2.6, 0, 0.5]; eR = eL = [1.9, 0, 0]; hx = 0.4; }
  else if (p.mode === 'mic') { aR = [1.05, 0, 0.1]; eR = [0.75, 0, 0]; aL = [0.2, 0, 0.1]; tx = 0.06; hx = 0.12; }
  else if (p.mode === 'count') { const n = Math.floor(t / 1.0); aR = [n < 3 ? 2.2 : lerp(2.2, 0.3, clamp(t - 3, 0, 1)), 0, -0.3]; eR = [n < 3 ? 0.4 + (t % 1 < 0.2 ? 0.25 : 0) : 0.2, 0, 0]; aL = [0.4, 0, 0.1]; eL = [1.0, 0, 0]; }
  else if (p.mode === 'desk') { /* sitting at the news desk, forearms on it */ hipsY = 0.52; lL = lR = 1.5; kL = kR = -1.45; aR = [0.75, 0, 0.12]; aL = [0.75, 0, -0.12]; eR = eL = [1.0, 0, 0]; tx = 0.06; hx = p.look ?? 0; }
  m.hips.position.y = damp(m.hips.position.y, hipsY, 9, dt);
  m.torso.rotation.x = damp(m.torso.rotation.x, tx, 8, dt); m.torso.rotation.y = damp(m.torso.rotation.y, ty, 8, dt); m.torso.rotation.z = damp(m.torso.rotation.z, tz, 8, dt);
  m.head.rotation.x = damp(m.head.rotation.x, hx, 6, dt); m.head.rotation.y = damp(m.head.rotation.y, hy, 4, dt);
  m.legL.rotation.x = damp(m.legL.rotation.x, lL, 9, dt); m.legR.rotation.x = damp(m.legR.rotation.x, lR, 9, dt); m.kneeL.rotation.x = damp(m.kneeL.rotation.x, kL, 9, dt); m.kneeR.rotation.x = damp(m.kneeR.rotation.x, kR, 9, dt);
  rvLimb(m.armR, aR[0], aR[1], aR[2], k); rvLimb(m.armL, aL[0], aL[1], aL[2], k); rvLimb(m.elR, eR[0], eR[1], eR[2], k); rvLimb(m.elL, eL[0], eL[1], eL[2], k);
}
/* civilians have no helmet and the soldier mesh gives them no hair: a cap of black (or grey) hair, sometimes a woman's bun */
const RV_HAIRG = (() => { const g = new THREE.SphereGeometry(0.118, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.scale(0.95, 1.05, 1.08); g.userData.keep = true; return g; })();
function rvHair(a, grey) { if (!a.m || !a.m.head || a.m.hat !== 'none' || a.hair) return; const m = new THREE.Mesh(RV_HAIRG, mat(grey ? 'rvhairg' : 'rvhair', { color: grey ? 0x8a8680 : 0x15110e, rough: 0.85 })); m.position.set(0, 0.135, 0.008); m.rotation.x = -0.18; m.castShadow = true; a.m.head.add(m); a.hair = m;
  if (Math.random() < 0.3) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), m.material); b.position.set(0, 0.12, 0.11); a.m.head.add(b); } }
/* people: civilians in plain clothes (team civ, can be shot = failure), revolutionaries (ally in civilian clothes), KPA guards */
function rvCiv(x, z, o = {}) { const a = civ(x, z, Object.assign({ color: o.color ?? (Math.random() < 0.15 ? pick(RV_HANBOK) : pick(RV_CLOTH)) }, o)); a.ph = rand(0, 9); rvHair(a, o.grey); if (o.yaw != null) a.yaw = o.yaw; rvPup(a, o.mode || 'idle', Object.assign({ y: 0 }, o.pp || {})); return a; }
function rvRebel(x, z, o = {}) { const a = ally(x, z, Object.assign({ civLook: o.color ?? pick([0x3a3d42, 0x4a4e45, 0x5a5048, 0x2e3440, 0xd8d6cc]), unarmed: !!o.bar }, o)); a.ph = rand(0, 9); if (o.name) a.name = o.name; else a._name = null; rvHair(a); if (o.bar) { rvCrowbar(a); rvPup(a, 'idle'); } return a; }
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

/* =========================================================
   「혁명」 map: the expo grounds — gate, a sea of seats, the stage with the portrait and banners, Pyongyang beyond
   ========================================================= */
const RVX = { rows0: -50, rows1: 14, rowStep: 1.2, seatStep: 0.64, seatX: 44, stageZ: -70, myZ: -36, myX: -1.55, ohX: -2.19, gateZ: 40 };
function rvSeatXs() { const out = []; for (const s of [-1, 1]) for (let x = 1.55; x <= RVX.seatX; x += RVX.seatStep) { if (x > 21.2 && x < 23.6) continue; out.push(s * x); } return out.sort((a, b) => a - b); }
function rvPyramidTower(x, z, h = 330) { /* the hotel pyramid on the skyline: a hundred-odd storeys of glass, a landmark for scale */ const g = new THREE.ConeGeometry(h * 0.33, h, 4, 1); g.rotateY(Math.PI / 4);
  const m = mat('rvpyr', { color: 0x8a9aa8, rough: 0.35, metal: 0.25 }); addMesh(g, m, x, h / 2, z, { cast: false }); addMesh(new THREE.CylinderGeometry(9, 12, 22, 8), m, x, h - 6, z, { cast: false }); }
function rvCityRing(cx, cz, r0, r1, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = rand(r0, r1), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; building(x, z, rand(18, 40), rand(14, 26), rand(14, 60), { hue: pick([40, 30, 200, 60]), lit: 0.02, broken: 0 }); } }
function buildExpo(S) {
  newWorld(); G.groundAt = () => 0; G.noMusic = true;
  buildTerrain(1400, 8, 'concrete', 5, 0xc8c4ba, 0, -100);
  /* paving of the seating field (darker granite) and the aisles */
  addBox(0, 0, (RVX.rows0 + RVX.rows1) / 2 - 1, RVX.seatX * 2 + 10, 0.04, RVX.rows1 - RVX.rows0 + 8, mat('rvgran', { map: 'concrete', color: 0x9c968c, rough: 0.8 }), { collide: false, tile: 4 });
  for (const ax of [0, -22.4, 22.4]) addBox(ax, 0.04, (RVX.rows0 + RVX.rows1) / 2 - 1, 2.2, 0.02, RVX.rows1 - RVX.rows0 + 8, mat('rvcarpet', { color: 0x8a1e1a, rough: 0.95 }), { collide: false });
  /* the seats: one instanced mesh for the seats, one for the backs */
  const xs = rvSeatXs(); const rows = []; for (let z = RVX.rows0; z <= RVX.rows1 + 0.01; z += RVX.rowStep) rows.push(+z.toFixed(2));
  const N = xs.length * rows.length; const seatM = mat('rvseat', { color: 0x7a1c22, rough: 0.6 }), legM = mat('rvseatleg', { color: 0x2a2a2c, rough: 0.5, metal: 0.4 });
  const sG = new THREE.BoxGeometry(0.5, 0.08, 0.46), bG2 = new THREE.BoxGeometry(0.5, 0.52, 0.06), lG = new THREE.BoxGeometry(0.06, 0.42, 0.4);
  const imS = new THREE.InstancedMesh(sG, seatM, N), imB = new THREE.InstancedMesh(bG2, seatM, N), imL = new THREE.InstancedMesh(lG, legM, N); let n = 0;
  for (const z of rows) for (const x of xs) { _cm.makeTranslation(x, 0.46, z); imS.setMatrixAt(n, _cm); _cm.makeTranslation(x, 0.82, z + 0.24); imB.setMatrixAt(n, _cm); _cm.makeTranslation(x - 0.24, 0.21, z); imL.setMatrixAt(n, _cm); n++; }
  for (const im of [imS, imB, imL]) { im.receiveShadow = true; im.castShadow = im !== imL; G.world.add(im); }
  /* no walking through the rows: a low collider per row of seats (the gaps between rows stay walkable) */
  for (const z of rows) for (const [a, b] of [[-RVX.seatX - 0.3, -23.6], [-21.2, -1.25], [1.25, 21.2], [23.6, RVX.seatX + 0.3]]) addCollider(a, 0, z - 0.23, b, 0.5, z + 0.27, { bullet: false });
  RVX.rows = rows; RVX.xs = xs;
  /* the stage */
  const SZ = RVX.stageZ, red = mat('rvred', { color: 0x8e1612, rough: 0.7 }), gold = mat('rvgold', { color: 0xc8a040, rough: 0.4, metal: 0.3, emissive: 0x3a2a08, ei: 0.4 }), white = mat('rvwhite', { map: 'concrete', color: 0xeeece6, rough: 0.6 });
  RVX.stage = []; /* the deck in panels, so the blast can throw them */
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const w = 46 / 6, d = 8; const m = addBox(-23 + w * (i + 0.5), 2.2, SZ + 4 - d * (j + 0.5) + 4, w - 0.04, 0.22, d - 0.04, mat('rvdeck', { color: 0x5a1a16, rough: 0.6 }), { dynamic: true, collide: false }); RVX.stage.push(m); }
  addBox(0, 0, SZ, 46, 2.2, 16, white, { tile: 3 }); addBox(0, 1.6, SZ + 8.02, 46, 0.5, 0.06, gold, { collide: false });
  for (let i = 0; i < 9; i++) addBox(-5 + 0, i * 0.24, SZ + 8 + 0.35 * (9 - i), 10, 0.24, 0.35, white, { collide: true });
  RVX.hatch = v3(23.6, 0, SZ + 4); addBox(23.1, 0, SZ + 4, 0.08, 1.7, 1.2, mat('rvhatch', { color: 0x2a2a2a }), { collide: false });
  /* backdrop: red wall with gold frame, the portrait, flags and the vertical banners */
  RVX.back = []; const bw = mat('rvbackw', { color: 0x9a1814, rough: 0.8 });
  for (let i = 0; i < 5; i++) { const m = addBox(-30 + 12 * (i + 0.5), 2.2, SZ - 7.5, 11.96, 20, 1.2, bw, { dynamic: true }); RVX.back.push(m); }
  addBox(0, 22.2, SZ - 7.5, 62, 1.4, 1.6, gold, { collide: false });
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 12), new THREE.MeshStandardMaterial({ map: rvPortraitTex(false), roughness: 0.6 })); pm.position.set(0, 13.6, SZ - 6.8); G.world.add(pm); RVX.portrait = pm;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(10.4, 12.8, 0.3), gold); fr.position.set(0, 13.6, SZ - 6.98); G.world.add(fr); RVX.pframe = fr; }
  for (const [x, t] of [[-18, '위대한김전성동지만세'], [18, '강성대국건설만세'], [-26, '조선은하나다'], [26, '백전백승']]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 18), new THREE.MeshStandardMaterial({ map: rvBannerTex(t), roughness: 0.9, side: THREE.DoubleSide })); b.position.set(x, 12.6, SZ - 6.8); G.world.add(b); RVX.back.push(b); }
  for (let i = -6; i <= 6; i++) if (i) flagPole(i * 5.4, SZ + 10.5 + (Math.abs(i) > 3 ? 1 : 0), 9, 'nk');
  /* the podium and its microphones */
  RVX.podium = addBox(0, 2.42, SZ + 5.5, 1.6, 1.15, 0.9, mat('rvpod', { color: 0x4a2a1a, rough: 0.4 }), { dynamic: true, collide: false });
  addBox(0, 3.0, SZ + 5.9, 0.9, 0.18, 0.05, gold, { dynamic: true, collide: false });
  for (const sx of [-0.18, 0.18]) addMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), MT.dark(), sx, 3.8, SZ + 5.4, { rot: [0.5, 0, sx * -1.2], dynamic: true });
  /* dignitaries' chairs on the stage */
  for (let i = 0; i < 12; i++) addBox(-13.2 + i * 2.4, 2.42, SZ - 2.5, 0.7, 0.5, 0.6, red, { collide: false, dynamic: true });
  /* side stands and speaker towers, scaffold light rigs */
  for (const sx of [-1, 1]) { addBox(sx * 31, 0, SZ + 2, 4, 9, 4, MT.dark(), { tile: 2 }); for (let k = 0; k < 4; k++) addBox(sx * 31, 9 + k * 0.01, SZ + 2, 3, 0.2, 3, MT.dark(), { collide: false });
    for (let y = 2; y < 16; y += 3.5) addBox(sx * 29, y, SZ - 3, 1.4, 2.8, 1.2, mat('rvspk', { color: 0x161616, rough: 0.5 }), { collide: false }); }
  /* the gate: fence, three metal-detector arches with a guard at each, ticket booths */
  const fenceM = mat('rvfence', { color: 0x3a3c3e, rough: 0.5, metal: 0.4 });
  for (const [a, b] of [[-90, -9], [9, 90]]) { addBox((a + b) / 2, 0, RVX.gateZ, b - a, 2.4, 0.12, fenceM, { bullet: false }); for (let x = a; x <= b; x += 3) addBox(x, 0, RVX.gateZ, 0.12, 2.6, 0.12, fenceM, { collide: false }); }
  RVX.lanes = [-5.5, 0, 5.5];
  for (const lx of RVX.lanes) { addBox(lx - 1.0, 0, RVX.gateZ, 0.25, 2.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), {}); addBox(lx + 1.0, 0, RVX.gateZ, 0.25, 2.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), {}); addBox(lx, 2.3, RVX.gateZ, 2.25, 0.3, 0.5, mat('rvdet', { color: 0xd8d8d4, rough: 0.5 }), { collide: false });
    addMesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), basicMat('rvdetl', 0x40ff60), lx, 2.25, RVX.gateZ + 0.26, { cast: false });
    for (const sx of [-1, 1]) for (let z = RVX.gateZ + 1.5; z < RVX.gateZ + 26; z += 2.5) addBox(lx + sx * 1.4, 0, z, 0.06, 0.95, 0.06, fenceM, { collide: false });
    for (const sx of [-1, 1]) addBox(lx + sx * 1.4, 0.85, RVX.gateZ + 13.5, 0.03, 0.04, 24, mat('rvrope', { color: 0x9a1a1a }), { collide: false }); }
  for (const sx of [-1, 1]) addCollider(sx * 1.4 - 0.05, 0, RVX.gateZ + 1, sx * 1.4 + 0.05, 1, RVX.gateZ + 26, { bullet: false });
  for (const sx of [-1, 1]) { addBox(sx * 12, 0, RVX.gateZ + 3, 4, 2.8, 3, white, { tile: 2 }); addBox(sx * 12, 2.8, RVX.gateZ + 3, 4.6, 0.3, 3.6, red, { collide: false }); }
  rvSlogan(0, 6.5, RVX.gateZ - 0.2, 26, 2.6, '평양 세계문화박람회 2031 · 공화국 창건 83돐', Math.PI); addBox(-13.3, 0, RVX.gateZ, 0.4, 7.8, 0.4, white); addBox(13.3, 0, RVX.gateZ, 0.4, 7.8, 0.4, white);
  /* lamp posts, flags along the field, pavilions, the city and the pyramid on the skyline */
  for (const sx of [-1, 1]) for (let z = -40; z <= 30; z += 18) rvLantern(sx * 52, z);
  for (const sx of [-1, 1]) for (let z = -54; z <= 34; z += 11) flagPole(sx * 58, z, 8, 'nk');
  for (const sx of [-1, 1]) { building(sx * 110, -40, 60, 40, 22, { hue: 40, lit: 0.02, broken: 0 }); building(sx * 100, 40, 40, 30, 14, { hue: 200, lit: 0.02, broken: 0 }); }
  rvCityRing(0, -100, 230, 520, 60); rvPyramidTower(-260, -720);
  rvBalustrade(-90, 70, -14, 70); rvBalustrade(14, 70, 90, 70);
  /* exits on the west side and the trucks waiting behind the pavilions */
  RVX.truckAt = v3(-74, 0, -8);
}

/* the stage blast: panels thrown, the backdrop leaning and falling, fire and a column of black smoke */
function rvStageBlast(S) {
  const SZ = RVX.stageZ, c = v3(0, 2, SZ + 3);
  explode(c.clone(), { size: 4.5, radius: 18, dmg: 500, noPlayer: true }); S.later(0.12, () => explode(v3(-12, 2, SZ + 1), { size: 3, radius: 10, dmg: 300, noPlayer: true })); S.later(0.22, () => explode(v3(13, 2, SZ + 2), { size: 3, radius: 10, dmg: 300, noPlayer: true }));
  for (let i = 0; i < 4; i++) S.later(0.4 + i * 0.3, () => explode(v3(rand(-20, 20), 2.5, SZ + rand(-4, 5)), { size: 2, radius: 6, dmg: 150, noPlayer: true }));
  flashLight(v3(0, 8, SZ + 4), 0xffc080, 400, 120, 1.2);
  for (const m of RVX.stage.concat([RVX.podium])) { if (!m) continue; const v = v3(m.position.x * 0.35 + rand(-3, 3), rand(9, 22), rand(2, 9)), w = v3(rand(-3, 3), rand(-3, 3), rand(-3, 3)); let t = 0;
    G.updaters.push((dt) => { t += dt; if (m.position.y <= 0.15 && t > 0.3) { m.position.y = 0.15; return true; } v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; }); }
  /* the backdrop: the panels lean back then the middle ones fall forward onto the stage, the portrait with them */
  RVX.back.forEach((m, i) => { const delay = 0.5 + i * 0.25 + rand(0, 0.4), dir = Math.random() < 0.7 ? 1 : -1; let t = -delay; const r0 = m.rotation.x, y0 = m.position.y;
    G.updaters.push((dt) => { t += dt; if (t < 0) return; const k = smooth(clamp(t / 2.2, 0, 1)); m.rotation.x = r0 + dir * k * k * (m.isMesh && m.geometry.type === 'PlaneGeometry' ? 1.3 : 1.35); m.position.y = y0 - k * k * 2.2; m.position.z += dir * dt * 3 * k; return t > 2.3; }); });
  { let t = -0.9; const pm = RVX.portrait, fr = RVX.pframe; G.updaters.push((dt) => { t += dt; if (t < 0) return; const k = clamp(t / 1.8, 0, 1), e = k * k; for (const o of [pm, fr]) { o.rotation.x = e * 1.45; o.position.y = 13.6 - e * 11.6; o.position.z = SZ - 6.8 + e * 6.5; } if (k >= 1) { explode(v3(0, 1.2, SZ - 1), { size: 1.2, radius: 2, dmg: 0, noPlayer: true }); return true; } }); }
  for (let i = 0; i < 9; i++) addEmitter(v3(rand(-20, 20), 2.5, SZ + rand(-5, 6)), 'fire', rand(0.9, 1.6), 18, rand(30, 80));
  for (let i = 0; i < 6; i++) addEmitter(v3(rand(-18, 18), 3, SZ + rand(-4, 4)), 'smoke', rand(1.6, 2.6), 4, 200);
  if (typeof ygSmoke === 'function') S.later(1.5, () => ygSmoke(0, 4, SZ - 2, { h: 180, w: 26, n: 14, flames: 3, speed: 6 }));
}

defMission({
  id: 'rv', act: '0막 · 혁명 (테스트)', num: '0-1', title: '혁명', civHands: true, noChatter: true,
  dateText: RV_DATE + ' 11:20', dateShort: '2031.09.09', place: '평양 · 세계문화박람회장', placeShort: '평양 박람회장', who: '김선철 · 혁명파', whoShort: '김선철',
  foe: 'kpa', foeText: '호위사령부 경호원 · 국가보위성',
  env: RV_ENV, loadout: { weapons: [], nades: 0, noFire: true },
  bounds: [-95, -95, 95, 75],
  build(S) {
    buildExpo(S); RVX.seat = null; RVX.truck = null;
    /* the crowd in the seats: instanced, except a block of real people around my seat */
    const C = (RVX.crowd = new RvCrowd(4200)); RVX.near = [];
    const nearZ = new Set([RVX.myZ - 1.2, RVX.myZ, RVX.myZ + 1.2].map((z) => +z.toFixed(2)));
    for (const z of RVX.rows) for (const x of RVX.xs) {
      const nearMe = nearZ.has(+z.toFixed(2)) && x > -6 && x < 4.8;
      if (nearMe) { if (Math.abs(x - RVX.myX) < 0.1 || Math.abs(x - RVX.ohX) < 0.1) continue; const a = rvCiv(x, z + 0.04, { yaw: 0, mode: 'sit' }); a.pp.t = 2; RVX.near.push(a); continue; }
      if (Math.random() < 0.9) C.add(x, z + 0.04, { mode: 'sit', yaw: rand(-0.06, 0.06) });
    }
    /* an old man in the row in front who will not clap */
    RVX.old = RVX.near.find((a) => Math.abs(a.pos.z - (RVX.myZ - 1.2)) < 0.2 && Math.abs(a.pos.x - RVX.ohX) < 0.2);
    /* people still filing in along the aisles and the back */
    for (let i = 0; i < 120; i++) { const lx = pick([0, -22.4, 22.4]) + rand(-0.6, 0.6), z = rand(-30, 34); const k = C.add(lx, z, { mode: 'walk', yaw: 0 }); if (k >= 0) C.set(k, 'walk', { path: [[lx, rand(-44, -20)], [lx + pick([-1.6, 1.6]), RVX.rows0 + rand(0, 8)]], then: 'stand' }); }
    /* guards: along the stage front, in the aisles, on the gate */
    RVX.guards = [];
    for (let i = 0; i < 8; i++) RVX.guards.push(rvGuard(-21 + i * 6, RVX.stageZ + 9.5, { passive: true, noShoot: true, yaw: Math.PI, hold: true }));
    for (const ax of [-22.4, 22.4]) for (const z of [-30, -6, 18]) RVX.guards.push(rvGuard(ax + rand(-0.4, 0.4), z, { passive: true, noShoot: true, yaw: Math.PI / 2 * Math.sign(ax), hold: true }));
    RVX.gateG = RVX.lanes.map((lx) => { const g = rvGuard(lx + 1.6, RVX.gateZ + 0.9, { passive: true, noShoot: true, yaw: Math.PI / 2 + 0.3, hold: true, kind: 'officer' }); rvPup(g, 'idle', { face: Math.PI / 2 }); return g; });
    for (const g of RVX.guards) rvPup(g, 'idle', { face: g.yaw });
    /* the dignitaries in their chairs on the stage (they die in the blast) */
    RVX.vips = []; for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) continue; const v = rvCiv(-13.2 + i * 2.4, RVX.stageZ - 2.2, { color: pick([0x1e1f22, 0x2a3a2a]), yaw: 0, mode: 'sit', noHit: true, pp: { y: 2.42 } }); v.pp.t = 2; v.noHit = true; RVX.vips.push(v); }
    /* 오광명 in the next lane, me in the middle lane of the queue */
    RVX.oh = rvRebel(RVX.lanes[2], RVX.gateZ + 9, { name: '오광명', hero: true, color: 0x33363a, passive: true, noShoot: true }); if (RVX.oh.m.gun) RVX.oh.m.gun.visible = false; rvPup(RVX.oh, 'idle', { face: 0, y: 0 });
    RVX.jang = null;
    G.noMusic = true;
  },
  phases: [
    /* the gate: the queue shuffles forward, the guard's wand */
    {
      setup(S) { S.player(RVX.lanes[1], RVX.gateZ + 11, 0); },
      async run(S) {
        S.clock(RV_DATE, '11:20');
        const C = RVX.crowd;
        /* a queue in each lane, shuffling forward a body at a time; the front one goes through the arch and on into the field */
        const queues = RVX.lanes.map((lx, li) => { const L = []; for (let k = 0; k < 5; k++) { if (li === 1 && k < 2) continue; if (li === 2 && k === 2) continue; L.push(rvCiv(lx + rand(-0.15, 0.15), RVX.gateZ + 2.2 + k * 1.3 + (li === 1 ? 10 : 0), { yaw: 0 })); } return L; });
        const front = queues[1].concat(); /* the two who are ahead of me in my lane */
        for (let k = 0; k < 2; k++) front.unshift(rvCiv(RVX.lanes[1] + rand(-0.1, 0.1), RVX.gateZ + 2.2 + k * 1.3, { yaw: 0 }));
        queues[1] = front.filter((a) => a.pos.z < RVX.gateZ + 8);
        const lineUp = () => queues.forEach((L, li) => L.forEach((a, k) => { if (a.pp && a.pp.path && a.pp.path.length) return; const z = RVX.gateZ + 2.2 + k * 1.3; if (a.pos.z - z > 0.3) rvGo(a, [[RVX.lanes[li] + rand(-0.12, 0.12), z]], { speed: 0.9 }); }));
        const passOne = (li) => { const L = queues[li]; const a = L.shift(); if (!a) return; const lx = RVX.lanes[li]; rvGo(a, [[lx, RVX.gateZ - 1.5], [lx + rand(-6, 6), RVX.gateZ - 12], [pick([0, -22.4, 22.4]) + rand(-0.5, 0.5), rand(-20, 10)]], { speed: 1.35, arrive: (x) => x.remove() }); lineUp(); };
        const flow = S.every(3.4, () => { passOne(0); passOne(2); if (queues[1].length) passOne(1); });
        S.obj('검문 통과', [RVX.lanes[1], RVX.gateZ + 1.6]);
        S.hint('<kbd>W</kbd> 앞으로 · 줄을 따라 검문대로', 5);
        await S.wait(4);
        await S.say('오광명', '…보지 말고 걸으라우.', { dur: 2.4 });
        /* the line ahead of me clears; I step up to the arch */
        await S.until(() => !queues[1].length && P.pos.z < RVX.gateZ + 2.4 && Math.abs(P.pos.x - RVX.lanes[1]) < 1.3);
        S.stop(flow); S.obj('');
        P.locked = true; P.vel.set(0, 0, 0); const g = RVX.gateG[1];
        /* the guard turns to me, steps in, sweeps the wand from the shoulders down and back up, then looks at the badge on my chest */
        rvGo(g, [[RVX.lanes[1] + 0.75, RVX.gateZ + 1.9]], { speed: 1.1, then: 'idle', extra: { face: v3(P.pos.x, 0, P.pos.z) } });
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
        rvGo(g, [[RVX.lanes[1] + 1.6, RVX.gateZ + 0.9]], { speed: 1, then: 'idle', extra: { face: Math.PI / 2 } });
        /* 오광명 goes through his arch at the same time and walks off ahead, not looking at me */
        rvGo(RVX.oh, [[RVX.lanes[2], RVX.gateZ - 2], [4, RVX.gateZ - 14], [1.6, -10], [RVX.ohX, RVX.myZ + 0.6], [RVX.ohX, RVX.myZ + 0.04]], { speed: 1.3, then: 'sit', extra: { face: 0 } });
        S.later(3, lineUp);
      },
    },
    /* into the field and down the aisle to my seat; 장 동무 comes out from under the stage and gives the sign */
    {
      setup(S) { S.player(RVX.lanes[1], RVX.gateZ - 1.5, 0); rvSeatOh(); },
      async run(S) {
        S.obj('자리로 이동', [RVX.myX, RVX.myZ]);
        S.clock(RV_DATE, '11:41');
        /* the brass band tuning up, applause practice somewhere */
        const band = S.every(2.6, () => { const n = pick([60, 62, 64, 67, 69]); tone({ dur: 0.5, f: 440 * Math.pow(2, (n - 69) / 12), type: 'sawtooth', gain: 0.012, att: 0.04, wet: 0.6 }); });
        await S.until(() => P.pos.z < 4);
        const j = (RVX.jang = rvRebel(RVX.hatch.x - 0.6, RVX.hatch.z, { name: '장 동무', hero: true, color: 0x4a4e52, passive: true, noShoot: true, unarmed: true })); j.yaw = Math.PI / 2;
        rvGo(j, [[RVX.hatch.x + 1.5, RVX.hatch.z + 0.5], [27, RVX.stageZ + 11]], { speed: 1.2, then: 'idle', extra: { face: v3(P.pos.x, 0, P.pos.z) } });
        /* he sees me, his fist closes and opens twice at his side, then he walks off to the side gate */
        await S.wait(4.5);
        rvPup(j, 'fist', { face: v3(P.pos.x, 0, P.pos.z) });
        await S.wait(1.5);
        rvGo(j, [[40, RVX.stageZ + 14], [60, RVX.stageZ + 20]], { speed: 1.3, arrive: (a) => a.remove() });
        await S.reach([RVX.myX, RVX.myZ + 0.7], 1.6, '자리로 이동');
        S.stop(band);
        /* sitting down is a motion: I turn to the stage and lower myself into the seat */
        const seat = new THREE.Object3D(); seat.position.set(RVX.myX, 0, RVX.myZ + 0.05); G.world.add(seat); RVX.seat = seat;
        P.ride = { obj: seat, off: [P.pos.x - seat.position.x, P.pos.y, P.pos.z - seat.position.z] }; P.vel.set(0, 0, 0);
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
        const C = RVX.crowd, SZ = RVX.stageZ; S.clock(RV_DATE, '11:52');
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
        /* the front rows: thrown down; the rest: a beat of shock, then panic */
        for (let i = 0; i < C.n; i++) { const q = C.p[i]; if (!q.alive || q.gone) continue; const d = Math.hypot(q.x, q.z - (SZ + 3)); if (d < 26 && Math.random() < clamp(1.3 - d / 26, 0, 0.95)) { C.kill(i, v3(q.x, 0, q.z - SZ).normalize()); continue; }
          const side = q.x < 0 ? -1 : 1, ex = side * (RVX.seatX + 4), mode = Math.random() < 0.25 ? 'cower' : 'stand'; q.nm = mode; q.nt = q.t + rand(0.1, 0.6); q.no = {};
          S.later(rand(1.2, 4.5), () => C.set(i, 'run', { path: [[ex, q.z + rand(-0.3, 0.3)], [side * rand(60, 80), rand(-30, 60)], [side * 160, rand(-50, 120)]], then: 'vanish', speed: rand(1.4, 1.9) })); }
        /* my own fall: the seat goes, the world tilts, ringing, the light goes white and comes back */
        G.shake += 2.2; SFX.ring(7); duckSfx(0.25, 0.2); S.later(5, () => duckSfx(1, 4));
        canvas.style.transition = 'filter .2s'; canvas.style.filter = 'blur(3px) brightness(1.8)'; S.later(0.4, () => { canvas.style.transition = 'filter 3s'; canvas.style.filter = 'blur(1.2px) brightness(.85)'; }); S.later(5, () => { canvas.style.filter = ''; });
        S.slowmo(0.35, 1.2);
        const y0 = P.yaw; await S.tween(0.7, (k) => { P.ride.off = [lerp(0, 0.35, k), lerp(-0.6, -1.15, smooth(k)), lerp(0, 0.6, k)]; P.yaw = y0 + 0.5 * smooth(k); P.pitch = lerp(0, -0.45, smooth(k)); });
        handsSet('brace');
        for (const a of RVX.near) { if (!a.alive) continue; S.later(rand(0.6, 2.8), () => { if (!a.alive) return; const side = a.pos.x < 0 ? -1 : 1; rvGo(a, [[a.pos.x, a.pos.z + 0.6], [side * (RVX.seatX + 4), a.pos.z + 0.6], [side * 80, a.pos.z + rand(10, 40)]], { mode: 'run', speed: rand(4.2, 5.4), arrive: (x) => x.remove() }); }); }
        if (RVX.old && RVX.old.alive) rvPup(RVX.old, 'cower');
        await S.wait(2.4);
        /* 오광명 gets up first, steps over and holds his hand down to me */
        const oh = RVX.oh; rvGo(oh, [[RVX.ohX, RVX.myZ + 0.62], [RVX.myX - 0.1, RVX.myZ + 0.66]], { speed: 1.1, then: 'reach', extra: { face: v3(RVX.myX, 0, RVX.myZ) } });
        HANDS.k = 0; await S.wait(1.6);
        await S.say('오광명', '일어나라. 이제부터야.', { dur: 2.2 });
        /* his hand takes mine and pulls: I come up, the view swings level */
        await S.tween(1.1, (k) => { HANDS.k = k; P.ride.off = [lerp(0.35, 0, k), lerp(-1.15, 0, smooth(k)), lerp(0.6, 0.4, k)]; P.pitch = lerp(-0.45, 0, smooth(k)); });
        handsSet(null); P.ride = null; P.vel.set(0, 0, 0);
        rvPup(oh, 'give', { face: v3(P.pos.x, 0, P.pos.z) });
        await S.wait(0.6);
        await S.say('오광명', '받으라우.', { dur: 1.4 });
        P.noFire = false; S.give('pistol'); SFX.reload && SFX.reload('pistol');
        rvFree(oh); oh.passive = false; oh.noShoot = false; if (oh.m.gun) oh.m.gun.visible = true;
        await S.wait(0.6);
        S.checkpoint();
        /* the guards: the ones in the aisles open up on the crowd; more come in from the gate and the sides with the 보위부 men */
        const live = RVX.guards.filter((g) => g.alive); for (const g of live) { rvFree(g); g.passive = false; g.noShoot = false; g.hold = false; g.state = 'combat'; g.tag = 'rv'; }
        const shooters = live.slice(0, 3); const mass = rvMassacre(S, shooters, C, 14, 0.3);
        for (let i = 0; i < 6; i++) S.later(2 + i * 0.7, () => { const a = rvSuit(rand(-30, 30), RVX.gateZ - rand(2, 6), { tag: 'rv', rush: Math.random() < 0.3 }); a.state = 'combat'; });
        for (let i = 0; i < 6; i++) S.later(5 + i * 0.9, () => { const sx = pick([-1, 1]), a = rvGuard(sx * 60, rand(-40, 0), { tag: 'rv' }); a.state = 'combat'; });
        await S.say('경호원', '수령님 경호! 출구 막으라!', { dur: 2.2, radio: false });
        S.obj('오광명을 따라 서쪽 출구로', [RVX.truckAt.x + 6, RVX.truckAt.z]);
        oh.route = { pts: [{ x: -3, z: RVX.myZ + 0.6, run: true }, { x: -RVX.seatX - 3, z: RVX.myZ + 0.6, run: true }, { x: -60, z: -20, run: true, wait: 4, until: () => P.pos.x < -50 }, { x: RVX.truckAt.x + 3, z: RVX.truckAt.z + 3, run: true }], i: 0, waitT: 0 };
        S.later(3, () => S.sayBg('오광명', '서쪽 문! 따라오라우!'));
        S.later(10, () => S.sayBg('오광명', '사람들 쏘지 말라! 경호원만!'));
        await S.reach([RVX.truckAt.x + 6, RVX.truckAt.z + 2], 7, '오광명을 따라 서쪽 출구로');
        S.stop(mass);
        /* the truck: a canvas-less flatbed full of men with crowbars; a hand reaches down and I climb up */
        await rvBoardTruck(S, RVX.truckAt, oh);
      },
    },
  ],
});
/* a flatbed truck the mission drives itself (cab, bed with side boards, wheels), with men with crowbars in the back */
function rvTruck(x, z, yaw = 0, col = 0x3c4434) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; G.world.add(g);
  const body = mat('rvtruck' + col, { color: col, rough: 0.7 }), dark = MT.dark(), glass = mat('rvglass', { color: 0x1a2228, rough: 0.2, metal: 0.3 }), wood = mat('rvbed', { map: 'wood', color: 0x8a7a60 });
  const B = (w, h, d, m, px, py, pz) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(px, py, pz); me.castShadow = true; g.add(me); return me; };
  B(2.4, 1.6, 2.0, body, 0, 1.55, -3.0); B(2.3, 0.7, 0.05, glass, 0, 1.9, -4.0); B(2.42, 0.5, 2.1, body, 0, 0.95, -3.0);
  B(2.5, 0.12, 5.2, wood, 0, 1.25, 0.6); for (const sx of [-1, 1]) B(0.08, 0.6, 5.2, wood, sx * 1.22, 1.6, 0.6); B(2.5, 0.6, 0.08, wood, 0, 1.6, 3.18); B(2.5, 0.9, 0.08, wood, 0, 1.75, -1.95);
  B(2.2, 0.3, 7.6, dark, 0, 0.7, -0.4); g.wheels = [];
  for (const [wx, wz] of [[-1.05, -3.0], [1.05, -3.0], [-1.05, 1.4], [1.05, 1.4], [-1.05, 2.5], [1.05, 2.5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 14), dark); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.5, wz); w.castShadow = true; g.add(w); g.wheels.push(w); }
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
  const T = rvTruck(at.x, at.z, Math.PI); RVX.truck = T;
  const men = []; for (let k = 0; k < 6; k++) { const a = rvRebel(0, 0, { bar: true, passive: true, noShoot: true, hero: true }); rvPup(a, 'idle', { ride: T, rx: (k % 2 ? 0.75 : -0.75), ry: 1.31, rz: -0.6 + Math.floor(k / 2) * 1.3, yawOff: k % 2 ? Math.PI / 2 : -Math.PI / 2 }); a.pp.t = 2; men.push(a); }
  S.obj('트럭에 오르기', [at.x + Math.sin(T.rotation.y) * 3.6, at.z + Math.cos(T.rotation.y) * 3.6]);
  await S.reach([at.x + Math.sin(T.rotation.y) * 3.6, at.z + Math.cos(T.rotation.y) * 3.6], 2.2);
  /* a hand from the bed: up over the tailboard (hands on the boards, a knee up, in) */
  rvPup(men[4], 'reach', { ride: T, rx: 0.3, ry: 1.31, rz: 2.7, yawOff: Math.PI });
  handsSet('ladder'); HANDS.dir = 1; P.ride = { obj: T, off: [0, 0, 4.2] }; P.vel.set(0, 0, 0); const y0 = P.yaw;
  await S.tween(1.4, (k) => { P.ride.off = [0, lerp(0, 1.25, smooth(k)) + Math.sin(k * Math.PI) * 0.35, lerp(4.2, 1.6, smooth(k))]; P.yaw = y0 + angDiff(y0, T.rotation.y + Math.PI) * k; });
  handsSet(null); rvPup(men[4], 'idle', { ride: T, rx: 0.4, ry: 1.31, rz: 2.4, yawOff: Math.PI });
  if (oh && oh.alive) { oh.route = null; rvPup(oh, 'idle', { ride: T, rx: -0.6, ry: 1.31, rz: 2.0, yawOff: Math.PI }); }
  await S.say('혁명군', '선철 동무! 다들 주석궁으로 간다!', { dur: 2.6 });
  rvDrive(T, [[at.x - 10, at.z + 40], [at.x - 30, at.z + 140], [at.x - 40, at.z + 400]], 9);
  await S.wait(2.2);
  await S.say('오광명', '…가자.', { dur: 1.6 });
  await S.wait(2.5);
  await S.fade(1, 2.2);
}

/* checkpoint restarts: me in my seat, 오광명 in his */
function rvSeatMe() { const seat = new THREE.Object3D(); seat.position.set(RVX.myX, 0, RVX.myZ + 0.05); G.world.add(seat); RVX.seat = seat; S_player0(); P.ride = { obj: seat, off: [0, -0.6, 0] }; P.yaw = 0; P.vel.set(0, 0, 0); }
function S_player0() { setPlayer(RVX.myX, RVX.myZ + 0.05, 0, 0); }
function rvSeatOh() { const oh = RVX.oh; if (!oh) return; oh.pos.set(RVX.ohX, 0, RVX.myZ + 0.04); oh.yaw = 0; rvPup(oh, 'sit', { y: 0, face: 0 }); oh.pp.t = 2; oh.pp.path = null; }
