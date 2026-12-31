function ambushRun(S, ride, groups, o = {}) {
  tut('amb', '<b>매복!</b> 방향을 외치면 그쪽을 쏘세요. 한 명이라도 쓰러뜨리면 뒤 차량이 나머지를 처리해요. 아무도 못 맞추면 <b>대전차병이 RPG를 쏴요!</b>', null, 9);
  const dir = o.dir ?? -1; const st = groups.map(() => ({ on: false, done: false, men: [] }));
  const side = (x) => (x - ride.pos.x) * -dir > 6 ? '우측' : (x - ride.pos.x) * -dir < -6 ? '좌측' : '정면';
  return S.every(0.25, () => {
    if (!ride.alive && ride.alive !== undefined) return true;
    groups.forEach((g, i) => {
      const s = st[i]; const ahead = (g.z - ride.pos.z) * dir;
      // the team is already lying up behind its cover well beyond the haze: nobody blinks into being in front of the column
      if (!s.on && ahead < (o.spawnAt ?? 250) && ahead > 20) {
        s.on = true;
        for (let k = 0; k < g.n; k++) { const gw = g.w ?? 4; const a = enemy(g.x + rand(-gw, gw), g.z + rand(-3, 3), { tag: 'amb' + i, hold: true, view: 160, y: g.y, crouch: true, kind: k === 0 ? 'heavy' : 'rifle' }); s.men.push(a); }
        const at = s.men[s.men.length - 1]; at.isAT = true; at.tube = soldierTube(at, 'rpg', { aim: () => ride.pos });
      }
      if (s.on && !s.called && ahead < 140) { s.called = true; { const who = pick(['윤성호 중사', '리선우 병장', '한지운 하사']), nk = who === '리선우 병장'; S.sayBg(who, `${g.y ? '고가도로 위' : '전방 ' + side(g.x)}! ${nk ? '매복입니다!' : '매복이다!'}${g.n >= 5 ? (nk ? ' 다수입니다!' : ' 다수다!') : ''}`, { dur: 2 }); } }
      if (s.on && !s.done && ahead < -10) {
        s.done = true;
        const byMe = s.men.filter((a) => !a.alive && a.killer === PT).length;
        const left = s.men.filter((a) => a.alive);
        if (byMe > 0 || !left.length) { // the vehicles behind mop up
          left.forEach((a, k) => S.later(0.4 + k * 0.35, () => { if (!a.alive) return; const from = ride.pos.clone().add(v3(rand(-10, 10), 3, -dir * rand(18, 30))); for (let q = 0; q < 5; q++) tracer(from, a.chest(v3()).add(v3(rand(-0.3, 0.3), rand(-0.3, 0.3), 0)), [1, 0.6, 0.3], 400); SFX.shot('mg', a.pos); a.hurt(999, null); }));
          if (left.length) S.sayBg('박도현 중위', pick(['뒤에서 처리한다! 앞만 봐라!', '좋다, 나머지는 후속 차량이 쓸어버린다!']), { dur: 2 });
        } else { // nobody shot at them: the AT man gets his shot off
          const at = left.find((a) => a.isAT) || left[0];
          S.sayBg(pick(['리선우 병장', '윤성호 중사']), '대전차병! 쏴라, 쏴!', { dur: 1.6 }); if (at.tube) at.tube.raise();
          S.later(0.8, () => { if (!at.alive) return; if (at.tube) at.tube.fired(); const from = at.eye(v3()); const to = ride.pos.clone().add(v3(rand(-1.5, 1.5), 2.2, 0)); const pr = new Proj('rocket', from, to.clone().sub(from).normalize().multiplyScalar(70), { team: 'enemy', owner: at }); SFX.shot('rpg', from);
            S.later(Math.max(0.2, from.distanceTo(to) / 70), () => { if (pr.alive) pr.kill(); explode(to, { noPlayer: true, size: 1.8, radius: 3, dmg: 0, vdmg: 0 }); damagePlayer(o.hit ?? 34, to, true); G.shake += 0.9; SFX.ring && SFX.ring(2); }); });
          S.later(6, () => { for (const a of left) if (a.alive && hiddenFromView(a.pos)) a.remove(); });
        }
      }
    });
  });
}

/* ---------------- 경인고속도로 (world for 「수도」) ----------------
   서인천IC → 부평IC → 서운JCT → 부천IC → 신월IC, 13.4 km, 왕복 8차로. The only tollgate (인천요금소) is at the Incheon end, so there is none
   on our stretch: the enemy line is dug in where the 신월IC ramps peel off towards the 남부순환로 overpass.
   cross-section (each carriageway, from the median out): F-type median barrier with an anti-glare screen | 0.6 m inner shoulder |
   yellow edge line | 4 lanes × 3.5 m, white dashes | white edge line | 2.6 m shoulder | W-beam guardrail | noise wall (steel lower panels, clear upper) */
const GI = { start: 60, collapse: -600, ramp: -900, apt0: -1050, bank: -1440, // ramp: 신월IC, where its ramps peel off; bank: the end of the 경인고속도로, where it becomes 국회대로
  get rt() { return this.R || (this.R = ydRoute()); }, /* 국회대로: m10a-yeouido.js */
  nb: -1100, rail: 17.4, wall: 18.4, gapZ: -1252, xo0: -750, xo1: -812 }; // xo: the median crossover. nb: the 남부순환로 overpass; gapZ: a stretch of noise wall blown open (the side street the BMP uses)
GI.bgm = 'm10a-rise.mp3'; // the music when the helicopters come over the tunnel (falls back to the built-in score if the file is missing)
GI.amb5 = [[430, 1, 4], [600, -1, 5], [760, 1, 4], [1040, -1, 5], [1150, 1, 4]]; // 국회대로 ambushes: [distance, side, men]
GI.snipers = [[-1, -1125, 24], [1, -1170, 30], [-1, -1240, 21], [1, -1305, 33], [-1, -1370, 27]];
/* the 신월IC ramps: |x| of the ramp's centre line and its height, from where it leaves the carriageway (z = ramp + 40) up to the overpass deck */
function giRampX(z) { const t = clamp((GI.ramp + 40 - z) / 160, 0, 1), b = 0.16, q = t < b ? t * t / (2 * b) : t > 1 - b ? 1 - b - (1 - t) * (1 - t) / (2 * b) : t - b / 2; return 19 + 25 * q / (1 - b); } /* straight, with a short ease at each end */
function giRampH(z) { return 7.8 * smooth(clamp((GI.ramp - 40 - z) / 154, 0, 1)); }
const GI_CUT = [[-240, -326], [-428, -516]]; /* the central reserve torn out where the column changes over; s of the two */
const giOnRamp = (z) => z < GI.ramp + 80 && z > GI.nb + 6;
function gyeonginGround(x, z) {
  const ax = Math.abs(x); let y = ax < 19.5 ? 0 : -Math.min(2.2, (ax - 19.5) * 0.16) + Math.sin(x * 0.05 + z * 0.02) * 0.2 * clamp((ax - 30) / 20, 0, 1);
  if (giOnRamp(z) && !(x < 0 && z < CPR.z[0])) { const d = Math.abs(ax - giRampX(z)), h = giRampH(z); if (d < 4.4) y = Math.max(y, h - 0.15); /* under the road, never through it: giRampGround */ else if (d < 13) y = Math.max(y, lerp(h - 0.15, y, smooth((d - 4.4) / 8.6))); } // the ramp on its embankment
  if (z > GI.bank + 30) return y;
  // past 신월IC: flat city along 국회대로; 샛강 cuts across before 여의도, the 한강 runs past the back of it
  const kc = smooth(clamp((GI.bank + 30 - z) / 40, 0, 1)); return ydGround(x, z, lerp(y, 0, kc));
}
/* 국회대로: 신월IC → 목동 → 영등포 → 여의도 (the road the column takes on into Seoul; the 경인고속도로 itself ends at 신월IC) */
function giRoadDist(x, z) { let d = 1e9; const R = GI.rt; for (let i = 0; i < R.length - 1; i++) { const [ax, az] = R[i], [bx, bz] = R[i + 1], vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz, t = clamp(((x - ax) * vx + (z - az) * vz) / L2, 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; }
/* a point along the route, d metres from 신월IC, lat metres to the right of the centre line */
function giAt(d, lat = 0) { const R = GI.rt; for (let i = 0; i < R.length - 1; i++) { const [ax, az] = R[i], [bx, bz] = R[i + 1], L = Math.hypot(bx - ax, bz - az); if (d <= L || i === R.length - 2) { const t = Math.min(d, L) / L, fx = (bx - ax) / L, fz = (bz - az) / L; return v3(ax + (bx - ax) * t - fz * lat, 0, az + (bz - az) * t + fx * lat); } d -= L; } }
function giLen() { let L = 0; for (let i = 0; i < GI.rt.length - 1; i++) L += Math.hypot(GI.rt[i + 1][0] - GI.rt[i][0], GI.rt[i + 1][1] - GI.rt[i][1]); return L; }
/* expressway carriageway paint: 17.2 m across from the median (u = 0) out to the guardrail, 20 m along */
function giXwayTex() {
  if (TX.xway) return; TX.xway = canvasTex(512, 1024, (g, w, h) => {
    const M = w / 17.2, px = (m) => (m - 0.4) * M; noiseFill(g, w, h, '#3b3c3e', 0.08, 42000, 2);
    for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(${randi(120, 170)},${randi(120, 165)},${randi(115, 155)},${rand(0.1, 0.28)})`; g.fillRect(rand(0, w), rand(0, h), rand(1, 2.2), rand(1, 2.2)); }
    g.fillStyle = 'rgba(150,150,150,.10)'; g.fillRect(px(15.0), 0, w - px(15.0), h); g.fillRect(0, 0, px(1.0), h); // shoulders: older, paler asphalt
    for (const c of [2.75, 6.25, 9.75, 13.25]) for (const o of [-0.9, 0.9]) { g.fillStyle = 'rgba(14,14,16,.16)'; g.fillRect(px(c + o) - 12, 0, 24, h); } // wheel tracks polished dark in every lane
    g.strokeStyle = 'rgba(12,12,14,.5)'; for (let i = 0; i < 9; i++) { g.lineWidth = rand(0.8, 2); g.beginPath(); let x = rand(0, w), y = rand(0, h); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rand(-18, 18); y += rand(-18, 18); g.lineTo(x, y); } g.stroke(); }
    const paint = (x0, y0, ww, hh, c) => { g.fillStyle = c; g.fillRect(x0, y0, ww, hh); for (let i = 0; i < ww * hh / 7; i++) { g.fillStyle = 'rgba(58,58,60,.55)'; g.fillRect(x0 + rand(0, ww), y0 + rand(0, hh), rand(1, 2.5), rand(1, 2.5)); } };
    paint(px(1.0) - 2, 0, 0.15 * M, h, '#d8b23a'); // yellow line along the median side
    for (const c of [4.5, 8.0, 11.5]) paint(px(c) - 2, h * 0.1, 0.15 * M, 8 * (h / 20), '#e4e4de'); // lane lines: 8 m paint, 12 m gap
    paint(px(15.0) - 3, 0, 0.2 * M, h, '#e4e4de'); // edge line at the shoulder
  });
}
function overpass(z, o = {}) {
  const deck = MT.concreteD();
  if (!o.broken) { addBox(0, 6.6, z, 110, 1.2, 12, deck, { tile: 4 });
    for (const gx of [-4, 0, 4]) addBox(0, 5.75, z + gx, 110, 0.85, 0.7, MT.concrete(), { collide: false, tile: 4 }); // girders under the deck
    for (const sz of [-1, 1]) { // concrete parapets with a rail on top; the 남부순환로 deck leaves room where the 신월IC ramps come up onto it
      const segs = o.gaps ? [[-55, -48.6], [-39.4, 39.4], [48.6, 55]] : [[-55, 55]];
      for (const [a, b] of segs) { addBox((a + b) / 2, 7.8, z + sz * 5.75, b - a, 0.85, 0.35, MT.concrete(), { tile: 2 }); addBox((a + b) / 2, 8.65, z + sz * 5.75, b - a, 0.08, 0.1, MT.metal(), { collide: false }); } } }
  for (const px of [-22, 22, 0]) { addBox(px, 0, z, 2.2, 5.2, 2.2, MT.concrete(), { tile: 2 }); if (!o.broken) addBox(px, 5.2, z, 3.4, 0.55, 9.5, MT.concrete(), { collide: false, tile: 2 }); } // piers and their caps
  for (const sx of [-1, 1]) { addBox(sx * 70, 0, z, 30, 7.8, 14, MT.concrete(), { tile: 3 }); }
}
function hwSign(z, text, sub, x = 0) {
  // 문형식 gantry: two posts behind the guardrails, a twin-chord truss across, the green board over the lanes
  for (const sx of [-1, 1]) { addBox(x + sx * 17.95, 0, z, 0.4, 8.4, 0.4, MT.metal(), { collide: true }); addBox(x + sx * 17.95, 0, z, 0.9, 0.3, 0.9, MT.concrete(), { collide: false }); }
  for (const y of [7.25, 8.05]) addBox(x, y, z, 36.3, 0.18, 0.18, MT.metal(), { collide: false });
  for (let k = -17; k <= 17; k += 2) addBox(x + k, 7.25, z, 0.08, 0.8, 0.08, MT.metal(), { collide: false });
  signBoard(x + 8, 6.4, z + 0.3, text, { w: 9, bg: '#1e6a3c', sub, size: 58 });
  addBox(x + 8, 5.24, z + 0.18, 9.2, 2.34, 0.1, mat('signback', { color: 0x5c6066, rough: 0.6, metal: 0.4 }), { collide: false }); // the plain back of the board (seen from Seoul's side)
}
/* a W-beam guardrail between two points (posts every 4 m), following the ground */
function giRail(x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4)), rm = mat('wbeam', { color: 0xa8acae, rough: 0.45, metal: 0.55 });
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); addBox(x, G.groundAt(x, z), z, 0.15, 0.82, 0.15, MT.metal(), { collide: false }); }
  for (let i = 0; i < n; i++) { const xa = lerp(x0, x1, i / n), za = lerp(z0, z1, i / n), xb = lerp(x0, x1, (i + 1) / n), zb = lerp(z0, z1, (i + 1) / n), ya = G.groundAt(xa, za), yb = G.groundAt(xb, zb);
    addMesh(boxGeo(0.08, 0.32, Math.hypot(xb - xa, zb - za) + 0.1), rm, (xa + xb) / 2, (ya + yb) / 2 + 0.62, (za + zb) / 2, { rot: [0, Math.atan2(xb - xa, zb - za), 0] }); }
}
/* low factory sheds of the 부천 industrial belt: sawtooth roofs */
function giFactory(x, z, w, d) {
  building(x, z, w, d, rand(6, 9), { hue: pick([30, 40]), lit: 0.01, broken: 0.5, fire: Math.random() < 0.2 ? 1 : 0 });
  const y = G.groundAt(x, z), h = 7.5, rm = mat('sawroof', { color: 0x6a6c68, rough: 0.7, metal: 0.3 });
  for (let k = -w / 2 + 3; k < w / 2 - 1; k += 6) addMesh(boxGeo(6.4, 0.2, d, 1), rm, x + k, y + h + 1.2, z, { rot: [0, 0, 0.45] });
}
/* nothing is built where the ramps, the overpass abutments or the blown side street have to be */
function giSiteFree(x, z, w, d) {
  const x0 = Math.abs(x) - w / 2, z0 = z - d / 2, z1 = z + d / 2;
  if (x < 0 && z0 < -588 && z1 > -812 && x0 < 62) return false; /* the strip behind the wall: m10a-wall.js */
  if (z0 < GI.ramp + 50 && z1 > GI.nb - 14 && x0 < 60) return false;
  for (const oz of [-150, -380, -820, GI.nb, -1300]) if (z0 < oz + 9 && z1 > oz - 9 && x0 < 87) return false;
  if (x > 0 && z0 < GI.gapZ + 28 && z1 > GI.gapZ - 28) return false;
  for (const [sx, sz] of GI.snipers) if (Math.sign(x) === sx && z0 < sz + 14 && z1 > sz - 14 && x0 < 80) return false;
  return true;
}
/* the ground in late March: last year's grass lying flat and straw-coloured, bare earth showing through, a little green coming */
function giGrassTex() {
  if (TX.drygrass) return; TX.drygrass = canvasTex(1024, 1024, (g, w, h) => { noiseFill(g, w, h, '#64583f', 0.09, 60000, 2); for (let i = 0; i < 150; i++) { const x = rand(0, w), y = rand(0, h), r = rand(20, 90), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, pick(['rgba(74,60,42,.5)', 'rgba(120,106,70,.4)', 'rgba(82,86,52,.28)'])); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 15000; i++) { const x = rand(0, w), y = rand(0, h), a = rand(-0.9, 0.9) + (Math.random() < 0.5 ? Math.PI / 2 : 0), l = rand(5, 17); g.strokeStyle = pick(['rgba(164,146,98,.42)', 'rgba(140,120,78,.4)', 'rgba(58,48,32,.45)', 'rgba(188,172,124,.28)', 'rgba(92,98,56,.3)']); g.lineWidth = rand(0.6, 1.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
}
/* the hills round the city: two ridge lines, one behind the other, uneven the way 관악산 and 북한산 are, not a ring of cones */
function giHills(cx, cz) {
  for (const [r, h0, h1, n, col, ph] of [[2150, 34, 120, 220, 0x4a4a3c, 1.7], [2750, 90, 270, 200, 0x53524a, 6.1]]) { const pos = [], idx = [], ht = (a) => { let s = 0, k = 1, q = 0; for (let o = 0; o < 5; o++) { s += k * (1 - Math.abs(Math.sin(a * (2 + o * 3.3) * (1 + o * 0.7) + ph * (o + 1)))); q += k; k *= 0.52; } const t = s / q; return lerp(h0, h1, t * t * 1.5); };
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), h = ht(i === n ? 0 : a); pos.push(cx + c * (r - 260), -14, cz + s * (r - 260), cx + c * (r - 90), h * 0.55, cz + s * (r - 90), cx + c * r, h, cz + s * r); if (i < n) { const b = i * 3; idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat('gihill' + r, { color: col, rough: 1, side: THREE.DoubleSide })); m.frustumCulled = false; G.world.add(m); }
}
/* the road on a ramp is exact, whatever the ten-metre grid of the terrain makes of the bank under it: flat across, giRampH along. Before the ramp proper
   it opens out of the shoulder in a taper. giRampOut: |x| of its outer edge */
const GI_TAPER = 74; /* metres before GI.ramp that the shoulder starts to open */
const giRampOut = (z) => (z < GI.ramp + 46 ? giRampX(z) + 4 : lerp(17.5, 23, clamp((GI.ramp + GI_TAPER - z) / (GI_TAPER - 46), 0, 1)));
const giRampEnd = (sx) => (sx < 0 ? CPR.z[0] : GI.nb + 6);
function giRampGround() {
  const g0 = G.terrainAt = G.groundAt; G.groundAt = (x, z) => { if (z < GI.ramp + GI_TAPER && z > GI.nb + 6 && (x > 0 || z >= CPR.z[0])) { const ax = Math.abs(x), o = giRampOut(z); if (ax < o + 0.45 && ax > Math.max(o - 8.45, 17.3)) return giRampH(z) + 0.04; } return g0(x, z); };
}
function giRampRoad(sx) {
  const z0 = giRampEnd(sx), z1 = GI.ramp + GI_TAPER, nz = Math.ceil((z1 - z0) / 2), pos = [], uv = [], idx = []; for (let i = 0; i <= nz; i++) { const z = lerp(z0, z1, i / nz), o = giRampOut(z), a = Math.max(o - 8, 17.3), y = giRampH(z) + 0.06; for (let j = 0; j < 2; j++) { const ax = (j === 1) === (sx > 0) ? o : a; pos.push(sx * ax, y, z); uv.push(0.5 + sx * (ax - o + 4) / 8, z / 20); } if (i < nz) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, MT.roadDiv(sx > 0)); m.receiveShadow = true; G.staticRoot.add(m);
}
/* where the left one goes over on to the bridge the bank ends in concrete: a wall down each side, back to where the bank is whole again */
function giRampWalls() {
  const za = CPR.z[0], zb = za + 14, n = 7, pos = [], uv = [], idx = []; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const z = lerp(za, zb, i / n), x = -giRampX(z) + s * 4.7, y = giRampH(z) + 0.1; for (const h of [y, -3]) { pos.push(x, h, z); uv.push(z / 4, h / 4); } if (i < n) { const q = pos.length / 3 - 2; s > 0 ? idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) : idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const c = MT.concrete().clone(); c.side = THREE.DoubleSide; const m = new THREE.Mesh(g, c); m.castShadow = m.receiveShadow = true; G.staticRoot.add(m);
  for (let i = 0; i < n; i++) { const z = za + i * 2, x = -giRampX(z + 1); addCollider(x - 4.7, -3, z, x + 4.7, giRampH(z + 2), z + 2); }
}
function buildGyeongin() {
  G.groundAt = gyeonginGround;
  giGrassTex(); buildTerrain(3800, 380, 'drygrass', 7, 0xffffff, 0, -1300); giRampGround();
  giHills(0, -1300);
  giXwayTex(); const xw = mat('xway', { map: 'xway' });
  const rc = (260 + GI.bank) / 2, rl = 260 - GI.bank; roadStrip(9.0, rc, 17.2, rl, 0, undefined, { mat: xw }); roadStrip(-9.0, rc, 17.2, rl, Math.PI, undefined, { mat: xw });
  // F-type median barrier (one collider), the anti-glare screen on it, and twin-arm lamp posts every 50 m
  // ...broken by one 중앙분리대 개구부 (the crossover where the removable barrier sections are lifted out), which the armour uses past the collapse
  for (const [za, zb] of [[260, GI_CUT[0][0]], [GI_CUT[0][1], GI_CUT[1][0]], [GI_CUT[1][1], GI.xo0], [GI.xo1, GI.bank]]) { const c = (za + zb) / 2, l = za - zb;
    addBox(0, 0, c, 0.7, 0.95, l, MT.concrete(), { tile: 3 }); addBox(0, 0, c, 0.95, 0.28, l, MT.concrete(), { tile: 3, collide: false });
    addBox(0, 0.95, c, 0.06, 0.62, l, mat('glare', { color: 0x3c5a44, rough: 0.8 }), { collide: false, cast: false }); }
  for (const s of [-1, 1]) addBox(s * 16.2, 0, (GI.xo0 + GI.xo1) / 2 + s * 8, 0.7, 0.95, 6, MT.concrete(), { tile: 2 }); // two of the lifted sections, left on the shoulders
  const lampM = mat('lamphead', { color: 0x2a2c2e, rough: 0.5, metal: 0.5 });
  for (let z = 230; z > GI.bank; z -= 50) { if (z < GI.xo0 + 4 && z > GI.xo1 - 4 || GI_CUT.some(([a, b]) => z < a + 3 && z > b - 3)) continue; addBox(0, 0.95, z, 0.26, 9.4, 0.26, MT.metal(), { collide: false }); for (const s of [-1, 1]) { addBox(s * 1.6, 10.2, z, 3.2, 0.12, 0.12, MT.metal(), { collide: false }); addBox(s * 3.25, 10.0, z, 0.75, 0.2, 0.36, lampM, { collide: false }); } }
  // guardrails at the shoulder's edge (open where the ramps leave) and the noise walls behind them (open beside the ramps and at the blown gap)
  for (const sx of [-1, 1]) { for (const [a, b] of sx > 0 ? [[260, GI.ramp + GI_TAPER], [GI.ramp - 14, GI.gapZ + 16], [GI.gapZ - 16, GI.bank]] : [[260, WL.in + 8], [WL.in - 8, WL.out + 9], [WL.out - 9, GI.ramp + GI_TAPER], [GI.ramp - 14, -1062], [-1100, GI.bank]]) giRail(sx * GI.rail, a, sx * GI.rail, b); }
  const wallLo = mat('noisewall', { color: 0x6a7a70, rough: 0.6, metal: 0.2 }), wallHi = mat('noiseclear', { color: 0x9db4bc, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.32 });
  for (const sx of [-1, 1]) for (let z = 260; z > GI.bank; z -= 22) { const c = z - 11; if (sx < 0 && (Math.abs(c - WL.in) < 4 || Math.abs(c - WL.out) < 4)) continue; if (c < GI.ramp + 80 && c > GI.nb - 16) continue; if (sx > 0 && Math.abs(c - GI.gapZ) < 18) continue;
    addBox(sx * GI.wall, 0, c, 0.4, 4.6, 22.2, wallLo, { tile: 2, cast: false });
    addBox(sx * (GI.wall + 0.01), 1.7, c, 0.12, 2.9, 22.0, wallHi, { collide: false, cast: false }); // the clear upper panels (the lower box is the collider for the whole height)
    for (let k = -2; k <= 2; k++) addBox(sx * (GI.wall - 0.1), 0, c + k * 4.4, 0.22, 4.8, 0.22, MT.metal(), { collide: false }); } // H-section posts
  // the blown gap: rubble and torn panels where the BMP comes through from the side street
  for (let i = 0; i < 4; i++) rubble(GI.wall + rand(-0.5, 3), GI.gapZ + pick([-1, 1]) * rand(12, 17), rand(0.6, 1.0)); // heaped to either side: the way through stays clear
  for (let i = 0; i < 3; i++) addMesh(boxGeo(0.4, rand(1, 2.4), rand(3, 6), 2), wallLo, GI.wall + rand(1, 4), 0.4, GI.gapZ + pick([-1, 1]) * rand(13, 17), { rot: [rand(-0.3, 0.3), rand(-1, 1), rand(1.1, 1.5)] });
  for (const z of [-150, -380, -820, -1300]) overpass(z);
  overpass(GI.nb, { gaps: true }); // the 남부순환로, which the 신월IC ramps climb up to
  // the 신월IC ramps on their embankments: exit on the right, the opposite carriageway's entry on the left
  for (const sx of [-1, 1]) { giRampRoad(sx); giRail(sx * GI.rail, GI.ramp + GI_TAPER, sx * 23.4, GI.ramp + 46); giRail(sx * 23.4, GI.ramp + 46, sx * (giRampX(GI.ramp + 30) + 4.4), GI.ramp + 30); // one-way ramps: no centre line
    const pts = []; for (let z = GI.ramp + 30; z >= (sx < 0 ? CPR.z[0] : GI.nb + 6); z -= 8) pts.push(z);
    for (let i = 0; i < pts.length - 1; i++) { giRail(sx * (giRampX(pts[i]) + 4.4), pts[i], sx * (giRampX(pts[i + 1]) + 4.4), pts[i + 1]); if (pts[i] < GI.ramp - 10) giRail(sx * (giRampX(pts[i]) - 4.4), pts[i], sx * (giRampX(pts[i + 1]) - 4.4), pts[i + 1]); } }
  giRampWalls(); cpSpans(); /* the left one goes over on to the 남부순환로 on a short bridge; nobody goes up it any more */
  // (there used to be a collapsed overpass here that made us get out and walk; the column now drives on to the ramps)
  // the enemy line at the 신월IC ramps: jersey barriers across the carriageways, a burnt car slewed across each shoulder; the two lanes the armour needs stay open
  for (const [a, b] of [[-17, -14], [-2.5, -0.5], [0.5, 2.5], [14, 17]]) jersey((a + b) / 2, GI.ramp + 2, b - a, 0);
  { const lat = (x, z) => (z > GI.bank ? Math.abs(x) : giRoadDist(x, z)); G.pfKeep = { w: G.world, f: (x0, z0, x, z) => lat(x, z) > Math.min(lat(x0, z0), 17) - 0.4 }; } /* a wreck with no room is moved along the shoulder, never into the lanes */
  carProp(-15.6, GI.ramp + 6, Math.PI + 0.3, 0x4a5560, true, true); carProp(15.6, GI.ramp + 7, 0.25, 0x777777, true);
  // signs along the way (after the time skip we are past 부천IC, closing on 신월IC)
  hwSign(0, '신월 IC 13km', '부평 · 부천 · 서울'); hwSign(-480, '신월 IC 2km', '남부순환로 · 김포공항'); hwSign(-744, '신월 IC 1km', '남부순환로 · 김포공항');
  hwSign(GI.ramp + 98, '신월 IC 출구', '남부순환로 ↗'); hwSign(-1240, '서울 →', '국회대로 · 여의도 · 목동');
  // burnt wrecks on the shoulders only (the lanes stay drivable), and the cover the enemy uses: pairs ahead of each roadside ambush, two trucks past the collapse
  for (let i = 0; i < 46; i++) { const z = rand(GI.bank + 30, 20), x = pick([-1, 1]) * rand(13.4, 16.0); if (Math.abs(z - GI.ramp) < 30 || (z < -560 && z > -830) || GI_CUT.some(([a, b]) => z < a + 12 && z > b - 30) ||(x > 0 && Math.abs(z - GI.gapZ) < 20)) continue; Math.random() < 0.7 ? carProp(x, z, rand(-0.25, 0.25) + (Math.random() < 0.5 ? 0 : Math.PI), pick([0x4a5560, 0x6a2a2a, 0x2a3a5a, 0x777777]), true, Math.random() < 0.25) : truckProp(Math.sign(x) * 15.4, z, rand(-0.1, 0.1), 0x4d4a40, true); }
  for (const [x, z] of [[14, -235], [-14, -300], [-14, -455], [14, -515], [14, -600]]) { carProp(Math.sign(x) * 14.2, z + 6, 0.35 * Math.sign(x), 0x4a5560, true); carProp(Math.sign(x) * 16.2, z + 9.5, -0.2, 0x6a2a2a, true, true); }
  for (let i = 0; i < 6; i++) { const x = pick([-1, 1]) * rand(30, 44), z = rand(GI.bank + 60, -100); if (giSiteFree(x, z, 8, 8)) tankWreck(x, z, rand(0, 3), Math.random() < 0.5); }
  // the outskirts: 부천's factory belt early, apartment blocks closing in towards Seoul
  for (let z = 20; z > GI.apt0; z -= rand(40, 70)) for (const sx of [-1, 1]) if (Math.random() < 0.7) { const x = sx * rand(48, 90), w = rand(20, 40), d = rand(16, 30); if (!giSiteFree(x, z, w, d)) continue;
    if (Math.random() < 0.45) giFactory(x, z, w, d); else building(x, z, w, d, rand(6, 14), { hue: pick([30, 40, 200]), lit: 0.02, broken: 0.4, fire: Math.random() < 0.25 ? 1 : 0 }); }
  for (let z = GI.apt0; z > GI.bank + 40; z -= rand(34, 46)) for (const sx of [-1, 1]) { const x = sx * rand(54, 57); if (giSiteFree(x, z, 40, 14)) building(x, z, 40, 14, rand(36, 58), { hue: pick([200, 210, 40]), lit: 0.04, broken: 0.5, fire: Math.random() < 0.35 ? 2 : 0 }); const x2 = sx * rand(30, 34); if (Math.random() < 0.6 && giSiteFree(x2, z + 12, 12, 10)) building(x2, z + 12, 12, 10, rand(6, 10), { hue: 30, lit: 0.05, broken: 0.6, fire: Math.random() < 0.3 ? 1 : 0 }); }
  // the apartment blocks the snipers hold, built with the world (not when the fight starts)
  for (const [x, z, h] of GI.snipers) { building(x * 53, z, 40, 12, h + 9, { hue: 210, lit: 0.04, broken: 0.6 }); addBox(x * 32, h - 0.3, z, 2.2, 0.3, 3.4, MT.concreteD()); addBox(x * 30.95, h, z, 0.15, 1.0, 3.4, MT.metal(), { bullet: false }); }
  buildGukhoe();
  wlBuild();
  giTrees();
}
/* 신월IC's planting: clumps of pine and bare March broadleaves on the embankments round the ramps, and where the expressway
   runs out into 국회대로. Nothing goes on a carriageway, a ramp, the blown gap, or within 2 m of anything solid (walls, wrecks, buildings) */
function giTrees() {
  const placed = [], ramps2 = [-1, 1].map((sd) => { const c = v3(sd * 24, 0, GI.bank - 40), d = v3(Math.sin(sd * 0.35), 0, Math.cos(sd * 0.35)); return [c, d]; });
  const ok = (x, z) => { const ax = Math.abs(x);
    if (z > GI.bank + 30 && ax < 20) return false; // the expressway and its noise walls
    if (z <= GI.bank + 30 && giRoadDist(x, z) < 19) return false; // 국회대로 and its pavement edge
    if (giOnRamp(z) && Math.abs(ax - giRampX(z)) < 6.5) return false; // the 신월IC ramps
    for (const [c, d] of ramps2) { const rx = x - c.x, rz = z - c.z, t = clamp(rx * d.x + rz * d.z, -45, 45); if (Math.hypot(rx - d.x * t, rz - d.z * t) < 7) return false; } // the end-of-expressway ramps
    if (x > 0 && Math.abs(z - GI.gapZ) < 26) return false; // the side street the BMP comes down
    if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 3.6)) return false;
    const gy = G.groundAt(x, z); for (const c of G.colliders) if (x > c.min.x - 2 && x < c.max.x + 2 && z > c.min.z - 2 && z < c.max.z + 2 && c.max.y > gy + 0.5 && c.min.y < gy + 6) return false;
    return true; };
  const zones = [[20, 60, GI.ramp + 90, GI.nb - 50, 55], [20, 33, GI.nb - 50, GI.bank + 30, 34], [20, 35, GI.bank + 30, GI.bank - 200, 30]]; // [|x| from, to, z from, to, clumps per side]
  for (const [xa, xb, za, zb, n] of zones) for (const sd of [-1, 1]) for (let k = 0; k < n; k++) {
    const cx = sd * rand(xa, xb), cz = rand(zb, za), pineClump = Math.random() < 0.4;
    for (let i = 0, m = randi(5, 10); i < m; i++) { const x = cx + rand(-7, 7), z = cz + rand(-8, 8); if (Math.abs(x) < xa || Math.abs(x) > xb + 4 || !ok(x, z)) continue; placed.push([x, z]);
      if (pineClump || Math.random() < 0.15) pine(x, z, rand(1.2, 1.8), false); else bareTree(x, z, rand(1.2, 1.7)); } // tall enough to show over the noise walls
    for (let i = 0; i < 4; i++) { const x = cx + rand(-7, 7), z = cz + rand(-8, 8); if (Math.abs(x) > xa && ok(x, z)) shrub(x, z, rand(0.7, 1.2), false); } }
}

/* the noise tunnel over the road past 신월IC (after the 경인 photographs: an arched roof of translucent panels on blue steel ribs,
   clear side walls), built in 12 m bays, and every bay in loose pieces (four roof shells, four rib lengths, walls, posts, rails) so
   that when it comes down it really comes apart: shells folding onto the road and over the vehicles, ribs bent and sticking up out
   of the heap, walls leaning or flat; and the slip road that joins from the left past its far end */
const GT = { z0: -1500, z1: -1712, hw: 19, wall: 5, rise: 7.5, bay: 12, seg: 4 };
/* the way out after it came down: not a passage anyone made, just the gap that happened to be left along the left shoulder where
   the roof shells fell leaning against the wall that held. GT.crawl is its centre line (it wanders where the wreckage pushed it) */
GT.crawl = [[-10.7, -1695.2], [-12.3, -1698.6], [-14.7, -1702.8], /* from beside our K808 (it stands at -8, -1698); 30 m of it, no more (user, 2026-12-31: it went on too long) */ [-12.9, -1707.2], [-15.0, -1711.8], [-13.1, -1716.3], [-15.0, -1720.6], [-14.4, -1725.2]]; /* ends with the head just out past the last of the wreck */
function gtHoleX(z) { const P_ = GT.crawl; if (z > P_[0][1] + 1 || z < P_[P_.length - 1][1] - 1) return null; for (let i = 0; i < P_.length - 1; i++) { const [ax, az] = P_[i], [bx, bz] = P_[i + 1]; if (z >= bz || i === P_.length - 2) return ax + (bx - ax) * clamp((az - z) / (az - bz), 0, 1); } return null; }
/* the shared pieces: a roof shell and a rib length per quarter of the arch, each centred on itself so it can fall and turn about its
   own middle; a and b are its two ends in the arch's frame (x across, y up from the wall tops), for laying it down end to end */
function gtArcGeos() {
  if (GT.geos) return GT.geos; const N = GT.seg, sy = GT.rise / GT.hw, A = Math.PI / N, out = { roof: [], rib: [] };
  for (let k = 0; k < N; k++) { const t0 = -Math.PI / 2 + k * A, t1 = t0 + A, a = [GT.hw * Math.sin(t0), GT.rise * Math.cos(t0)], b = [GT.hw * Math.sin(t1), GT.rise * Math.cos(t1)];
    const g = new THREE.CylinderGeometry(GT.hw, GT.hw, GT.bay, 5, 1, true, t0, A); g.rotateX(-Math.PI / 2); g.scale(1, sy, 1); g.computeBoundingBox(); const c = g.boundingBox.getCenter(v3()); g.translate(-c.x, -c.y, -c.z); out.roof.push({ g, c, a, b });
    const r = new THREE.TorusGeometry(GT.hw, 0.22, 6, 6, A); r.rotateZ(Math.PI / 2 - t1); r.scale(1, sy, 1); r.computeBoundingBox(); const rc = r.boundingBox.getCenter(v3()); r.translate(-rc.x, -rc.y, -rc.z); out.rib.push({ g: r, c: rc, a, b }); }
  out.L = Math.hypot(out.roof[0].b[0] - out.roof[0].a[0], out.roof[0].b[1] - out.roof[0].a[1]);
  return (GT.geos = out);
}
/* where a piece ends up when its end a lands on A and its end b on B (world x, y; |AB| is its length): its centre and its turn */
function gtChordPose(pc, A, B, z, rx = 0, ry = 0) {
  const d = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(pc.b[1] - pc.a[1], pc.b[0] - pc.a[0]), cs = Math.cos(d), sn = Math.sin(d), ox = pc.c.x - (pc.a[0] + pc.b[0]) / 2, oy = pc.c.y - (pc.a[1] + pc.b[1]) / 2;
  return { p: v3((A[0] + B[0]) / 2 + ox * cs - oy * sn, (A[1] + B[1]) / 2 + ox * sn + oy * cs, z), r: [rx, ry, d] };
}
const gtTo = (A, yB, L, dir) => [A[0] + dir * Math.sqrt(Math.max(0.04, L * L - (yB - A[1]) * (yB - A[1]))), yB];
/* how high anything falling at (x, z) comes to rest: the heap on the road, or the roof of a vehicle caught under it */
function gtSup(x, z, vs) { let y = 0.3; for (const v of vs) if (Math.abs(x - v.pos.x) < v.size[0] + 0.35 && Math.abs(z - v.pos.z) < v.size[2] + 0.35) y = Math.max(y, v.pos.y + v.size[1] * 2 + 0.06); return y; }
function giTunnel() {
  const blue = mat('gtblue', { color: 0x2f6fb0, rough: 0.5, metal: 0.4 }), pane = mat('gtpane', { color: 0xd8e6ee, rough: 0.15, metal: 0.1, transparent: true, opacity: 0.38, side: THREE.DoubleSide }), wallP = mat('gtwall', { color: 0x9fc4d8, rough: 0.1, metal: 0.2, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
  const Gs = gtArcGeos(), wallG = boxGeo(0.08, GT.wall, GT.bay), postG = boxGeo(0.3, GT.wall, 0.3), railG = boxGeo(0.3, 0.3, GT.bay), bays = [];
  for (let z = GT.z0; z > GT.z1; z -= GT.bay) { const zc = z - GT.bay / 2, parts = [];
    const put = (geo, m, x, y, zz, kind, k, s = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, zz); me.castShadow = kind === 'rib' || kind === 'post'; G.world.add(me); parts.push({ m: me, kind, k, s }); };
    Gs.roof.forEach((pc, k) => put(pc.g, pane, pc.c.x, GT.wall + pc.c.y, zc, 'roof', k));
    Gs.rib.forEach((pc, k) => put(pc.g, blue, pc.c.x, GT.wall + pc.c.y, zc + GT.bay / 2, 'rib', k));
    for (const s of [-1, 1]) { put(wallG, wallP, s * GT.hw, GT.wall / 2, zc, 'wall', 0, s); put(postG, blue, s * GT.hw, GT.wall / 2, zc + GT.bay / 2, 'post', 0, s); put(railG, blue, s * GT.hw, GT.wall, zc, 'rail', 0, s); }
    bays.push({ z: zc, parts, down: false }); addCollider(-GT.hw - 0.3, 0, z - GT.bay, -GT.hw + 0.3, GT.wall, z, { bullet: false }); addCollider(GT.hw - 0.3, 0, z - GT.bay, GT.hw + 0.3, GT.wall, z, { bullet: false }); /* clear panels */ }
  /* seen from the bridge end it is three meshes, not two hundred and fifty: the pieces take over well before anyone is under them */
  { const far = [blue, pane, wallP].map((m) => { const L = []; for (const b of bays) for (const { m: q } of b.parts) if (q.material === m) { q.updateMatrix(); const h = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone(); h.applyMatrix4(q.matrix); L.push(h); } const f = new THREE.Mesh(concatGeos(L), m); G.world.add(f); return f; }); let on = null;
    const sw = () => { const want = P.pos.x < -450 ? 2 /* over in Yeouido: neither, it is behind the town */ : P.pos.z > GT.z0 + 190 ? 1 : 0; if (want === on) return; on = want; for (const f of far) f.visible = on === 1; for (const b of bays) for (const p of b.parts) p.m.visible = !on; }; sw(); const tk = G.token; G.updaters.push(() => { if (G.token !== tk) return true; sw(); }); }
  // the slip road from the left, joining just past the tunnel's mouth
  const b = v3(-14, 0, -1796), a = v3(-200, 0, -1590).addScaledVector(v3(-0.6702, 0, 0.7422), 52), L = a.distanceTo(b), rot = Math.atan2(b.x - a.x, b.z - a.z), slip = roadStrip((a.x + b.x) / 2, (a.z + b.z) / 2, 9, L, rot, undefined, { mat: MT.roadDiv(false) }); if (slip) slip.position.y += 0.02; /* clear of the main road's edge line it runs on to */
  giSlip(rot);
  // past the mouth the road runs on between noise walls (open on the left only where the slip road comes in), up to the bend
  const wallLo = mat('noisewall', { color: 0x6a7a70, rough: 0.6, metal: 0.2 }), wallHi = mat('noiseclear', { color: 0x9db4bc, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.32 });
  for (const sx of [-1, 1]) for (let z = GT.z1; z > -1944; z -= 22) { const c = z - 11; if (sx < 0 && c < -1770 && c > -1808) continue; /* only as wide as the slip road */
    addBox(sx * 19.3, 0, c, 0.4, 4.6, 22.2, wallLo, { tile: 2, cast: false }); addBox(sx * 19.31, 1.7, c, 0.12, 2.9, 22.0, wallHi, { collide: false, cast: false });
    for (let k = -2; k <= 2; k++) addBox(sx * 19.15, 0, c + k * 4.4, 0.22, 4.8, 0.22, MT.metal(), { collide: false }); }
  G.giTun = { bays, buried: [] };
}
/* the slip road past the tunnel is walled in on both sides too, as far as the underpass it comes out of, with the town behind it. It lay open: through the
   gap where it joins one looked out over two hundred metres of bare field (user, twice: 2026-12-31, 2027-01-01) */
function giSlip(rot) {
  const o = v3(-200, 0, -1590), u = v3(0.6702, 0, -0.7422), n = v3(0.7422, 0, 0.6702), at = (s, k) => o.clone().addScaledVector(u, s).addScaledVector(n, k), HW = 7.2, S0 = -52, lo = mat('noisewall', { color: 0x6a7a70, rough: 0.6, metal: 0.2 }), hi = mat('noiseclear', { color: 0x9db4bc, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.32 }), non = { collide: false, cast: false }, r = { ...non, rotY: rot };
  for (const sd of [-1, 1]) { const S1 = (-19.3 - o.x - n.x * HW * sd) / u.x, N = Math.ceil((S1 - S0) / 11), w = (S1 - S0) / N;
    for (let i = 0; i < N; i++) { const p = at(S0 + (i + 0.5) * w, HW * sd), q = at(S0 + (i + 0.5) * w, (HW - 0.01) * sd), y = Math.min(...[0, 0.5, 1].map((k) => { const e = at(S0 + (i + k) * w, HW * sd); return G.groundAt(e.x, e.z); })), top = Math.max(G.groundAt(p.x, p.z), y) + 4.6; addBox(p.x, y - 0.2, p.z, 0.4, top - y + 0.2, w + 0.05, lo, { tile: 2, ...r }); addBox(q.x, top - 2.9, q.z, 0.12, 2.9, w - 0.2, hi, r);
      for (let k = 0; k < 3; k++) { const c = at(S0 + (i + k / 2.5 + 0.1) * w, (HW - 0.15) * sd); addBox(c.x, y - 0.2, c.z, 0.22, top - y + 0.4, 0.22, MT.metal(), r); }
      for (let k = 0; k < 9; k++) { const c = at(S0 + (i + (k + 0.5) / 9) * w, HW * sd); addCollider(c.x - 0.55, y - 1, c.z - 0.55, c.x + 0.55, top, c.z + 0.55, {}); } } }
  addBox(-19.3, 0, -1778.75, 0.4, 4.6, 1.7, lo, { tile: 2, cast: false });
  /* the underpass at its far end: a road goes over, and it is black under there */
  const e = at(S0 - 5, 0), y = G.groundAt(e.x, e.z), dk = mat('gislipdk', { color: 0x07080a, rough: 1 }), cc = MT.concrete(); addBox(e.x, y + 5, e.z, 70, 1.5, 10, cc, r); for (const f of [-1, 1]) { const q = at(S0 - 5 + f * 5, 0); addBox(q.x, y + 6.5, q.z, 70, 1.0, 0.25, cc, r); } for (const sd of [-1, 1]) { const q = at(S0 - 5, sd * 21.1); addBox(q.x, y - 1, q.z, 27.8, 6.2, 9.6, cc, r); } { const q = at(S0 - 9.6, 0); addBox(q.x, y - 1, q.z, 15, 6.2, 0.3, dk, r); }
  for (const [x, z, w, d, h, hue] of [[-268, -1514, 46, 16, 34, 200], [-214, -1500, 22, 20, 26, 40], [-296, -1572, 18, 40, 40, 210], [-158, -1588, 34, 14, 24, 40], [-214, -1668, 26, 16, 30, 200], [-104, -1762, 30, 14, 20, 40], [-78, -1672, 24, 14, 26, 210], [-150, -1742, 18, 26, 34, 200]]) if (giSiteFree(x, z, w, d)) building(x, z, w, d, h, { hue, lit: 0.04, broken: 0.5 });
}
/* it comes down: bay by bay (the one over us first), every piece falls from where it stood to where it ends up, a roof shell folded
   down off the wall onto the heap or across a hull, the crown broken and dropped in a V or tented up, ribs bent and standing out of
   the pile, walls leaning or flat on the verge. Along the left shoulder by the hole the wall held and the shells came to rest leaning
   on it, which is the only reason there is a way out. The vehicles under it are dead: no engine, no gun, pressed down */
function giTunnelCollapse(S, fromZ, toZ, atZ, buried = [], ends = 0) { /* ends: it comes in from both ends and reaches atZ after that many seconds */
  const T = G.giTun, Gs = gtArcGeos(), L = Gs.L, sup = (x, z) => gtSup(x, z, buried);
  const dusty = mat('gtpaneD', { color: 0x8d8f8a, rough: 0.7, metal: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), wallD = mat('gtwallD', { color: 0x8e9ea4, rough: 0.5, metal: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const v of buried) { v.armed = false; v.tgt = null; v.stopped = true; if (v.snd) { v.snd.stop(); v.snd = null; } v.sndKind = null; }
  S.later(ends + 1.0, () => { for (const v of buried) { const i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1); const r = v.m.root; r.position.y -= 0.2; r.rotation.z += rand(-0.07, 0.07); r.rotation.x += rand(-0.035, 0.035); } });
  const spanSup = (x0, x1, z) => { let y = 0; for (let k = 0; k <= 6; k++) y = Math.max(y, sup(lerp(x0, x1, k / 6), z)); return y; };
  for (const b of T.bays) { const z = b.z; if (z > fromZ || z < toZ) continue;
    let hxMax = null; if (z < -1694) for (let dz = -6; dz <= 6; dz += 1) { const h = gtHoleX(clamp(z + dz, -1724, -1702)); /* the lean-to begins past the hull; by the hull the hull itself is the roof */ if (h != null) hxMax = hxMax == null ? h : Math.max(hxMax, h); }
    const roof = [], rib = [];
    // where each quarter of the roof ends up (A = its end a, B = its end b, both world x, y)
    { let A0, B0, A3, B3;
      if (hxMax != null) { const bx = hxMax + 2.0, dx = bx + 18.75; A0 = [-18.75, Math.min(5.1, 0.12 + Math.sqrt(Math.max(0.5, L * L - dx * dx)))]; B0 = gtTo(A0, 0.12, L, 1); if (Math.abs(z - atZ) < 6) { B0 = [-9.5, 2.45]; A0 = gtTo(B0, 0.12, L, -1); } /* beside our carrier it came down across its roof, and we go in under it from the hole in the side */ } /* the lean-to over the hole */
      else { A0 = [-18.7, rand(1.0, 4.4)]; B0 = gtTo(A0, spanSup(-18, -11, z) + rand(0.1, 0.8), L, 1); }
      B3 = [18.7, rand(1.0, 4.4)]; A3 = gtTo(B3, spanSup(11, 18, z) + rand(0.1, 0.8), L, -1);
      const A1 = [Math.max(B0[0] + rand(-0.4, 0.8), hxMax != null ? hxMax + 2.4 : -99), 0], B2 = [A3[0] + rand(-0.8, 0.4), 0];
      A1[1] = spanSup(A1[0], A1[0] + 6, z) + rand(0.15, 0.7); const B1 = gtTo(A1, spanSup(A1[0], A1[0] + 7, z) + rand(0.2, 2.4), L, 1);
      B2[1] = spanSup(B2[0] - 6, B2[0], z) + rand(0.15, 0.7); const A2 = gtTo(B2, spanSup(B2[0] - 7, B2[0], z) + rand(0.2, 2.4), L, -1);
      const ends = [[A0, B0], [A1, B1], [A2, B2], [A3, B3]];
      ends.forEach(([A, B], k) => { const hole = hxMax != null && k === 0; roof.push(gtChordPose(Gs.roof[k], A, B, z + (hole ? rand(-0.1, 0.1) : rand(-1.2, 1.2)), hole ? rand(-0.03, 0.03) : rand(-0.22, 0.22), hole ? rand(-0.04, 0.04) : rand(-0.16, 0.16)));
        // the rib at the bay's end: over the hole it lies along the lean-to, elsewhere half of them still hang from the wall, bent up out of the pile
        let RA = A, RB = B; const hang = !hole && (k === 0 || k === 3) && Math.random() < 0.5;
        if (hang) { if (k === 0) { RA = [-18.8, 4.9]; RB = gtTo(RA, spanSup(-18, -11, z + 6) + 0.3, L, 1); } else { RB = [18.8, 4.9]; RA = gtTo(RB, spanSup(11, 18, z + 6) + 0.3, L, -1); } }
        else { RA = [A[0], A[1] + (hole ? 0.22 : rand(0.1, 0.9))]; RB = [B[0], B[1] + (hole ? 0.2 : rand(0.1, 0.9))]; }
        rib.push(gtChordPose(Gs.rib[k], RA, RB, z + GT.bay / 2 + (hole ? 0 : rand(-1.5, 0.5)), hole ? 0 : rand(-0.55, 0.55), hole ? 0 : rand(-0.35, 0.35))); }); }
    const d2 = ends ? Math.max(0, ends * (1 - Math.abs(z - atZ) / (z > atZ ? fromZ - atZ : atZ - toZ)) - 0.2) + rand(0, 0.12) : (Math.abs(z - atZ) < 9 ? 0.15 : 0.5 + Math.abs(z - atZ) / 60) + rand(0, 0.1);
    S.later(d2, () => { explode(v3(rand(-10, 10), GT.wall + GT.rise, z), { noPlayer: true, size: 3.5, dmg: 0, vdmg: 0 }); SFX.explosion(v3(0, 8, z), 2.2);
      const mv = [];
      for (const pt of b.parts) { const m = pt.m, to = { p: m.position.clone(), q: m.quaternion.clone() }, e = new THREE.Euler(); let pose = null;
        if (pt.kind === 'roof') { pose = roof[pt.k]; m.material = dusty; }
        else if (pt.kind === 'rib') pose = rib[pt.k];
        else { const s = pt.s, held = hxMax != null && s < 0, ht = pt.kind === 'rail' ? 0.3 : GT.wall;
          if (pt.kind === 'rail') pose = held ? { p: v3(-18.95, GT.wall - 0.05, z), r: [0, 0, 0] } : { p: v3(s * (GT.hw - rand(0.3, 2.5)), sup(s * 17, z) + rand(0.2, 1.6), z + rand(-1, 1)), r: [rand(-0.2, 0.2), rand(-0.25, 0.25), rand(-0.5, 0.5)] };
          else { const ph = held ? -0.04 : (Math.random() < 0.35 ? rand(-1.35, -0.9) : rand(-0.45, 0.35)), gm = s * ph; pose = { p: v3(s * GT.hw - Math.sin(gm) * ht / 2, Math.cos(gm) * ht / 2, pt.kind === 'post' ? m.position.z : z), r: [0, 0, gm] }; if (pt.kind === 'wall') { m.material = wallD; if (!held && Math.random() < 0.3) m.visible = false; } }
        }
        e.set(pose.r[0], pose.r[1], pose.r[2]); to.p.copy(pose.p); to.q.setFromEuler(e); mv.push({ m, p0: m.position.clone(), q0: m.quaternion.clone(), to, dur: rand(0.75, 1.25), dl: pt.kind === 'wall' || pt.kind === 'post' ? rand(0.1, 0.5) : rand(0, 0.25) }); }
      let t = 0;
      G.updaters.push((dt) => { t += dt; let all = true;
        for (const o of mv) { const k = clamp((t - o.dl) / o.dur, 0, 1); if (k < 1) all = false; const e = k * k; o.m.position.lerpVectors(o.p0, o.to.p, e); o.m.quaternion.slerpQuaternions(o.q0, o.to.q, Math.min(1, k * 1.3)); }
        if (all) { b.down = true; FX.dust(v3(0, 1, z), 8, [0.55, 0.52, 0.48], 1.4); FX.dust(v3(-12, 1, z), 5, [0.55, 0.52, 0.48], 1.1); return true; } }); }); }
  S.later(ends + 0.9, () => { giRubble(buried); for (const v of [...G.vehicles]) if (!v.air && v.team === 'ally' && !buried.includes(v) && v.pos.z < GT.z1 + 2 && v.pos.z > GT.z1 - 20 && Math.abs(v.pos.x) < 18) v.remove(); }); // the rest of the heap: in while the dust is thickest (and anything of ours caught at the very mouth, half under the spill, goes with it)
}
/* the heap under and around the fallen shells: lumps of the concrete base and the median barrier, crumpled panel, twisted steel,
   all of it lying where it fell. Along the hole it is only what happened to stop short of it: lumps and slabs to one side, the
   lean-to overhead, a sagging rib to crawl under, cable hanging down, a crack of daylight here and there */
function giRubble(vs) {
  const conc = MT.concreteD(), dusty = mat('gtpaneD', { color: 0x8d8f8a, rough: 0.7, metal: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), rust = mat('gtrust', { color: 0x6a4a36, rough: 0.8 }), rib = mat('gtrib', { color: 0x2f5f90, rough: 0.6, metal: 0.4 }), asph = mat('gtasph', { color: 0x3a3a38, rough: 0.95 });
  const geos = [new THREE.DodecahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0)], lists = new Map(), o = new THREE.Object3D();
  const lump = (x, y, z, r, m, flat = 0.6) => { const gi = randi(0, 2), key = gi + '|' + m.uuid; if (!lists.has(key)) lists.set(key, { g: geos[gi], m, arr: [] }); o.position.set(x, y, z); o.rotation.set(rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)); o.scale.set(r * rand(0.8, 1.4), r * flat * rand(0.7, 1.2), r * rand(0.8, 1.4)); o.updateMatrix(); lists.get(key).arr.push(o.matrix.clone()); };
  const plate = (x, y, z, w, d, m, rot) => addMesh(boxGeo(w, 0.06, d), m, x, y, z, { rot, dynamic: true });
  const sup = (x, z) => gtSup(x, z, vs), Z0 = -1544, Z1 = -1723, inHole = (x, z, r) => { const h = gtHoleX(z); return h != null && Math.abs(x - h) < 1.15 + r * 0.8; };
  // the pile over the lanes and against the hulls
  for (let z = Z0; z > Z1; z -= rand(0.9, 1.5)) for (let n = randi(4, 7); n > 0; n--) { const x = rand(-18.2, 18.2), r = rand(0.25, 0.95); if (inHole(x, z, r)) continue; const h = gtHoleX(z); if (h != null && x < h && r > 0.45) continue; const s = sup(x, z); lump(x, s > 0.5 ? s - r * 0.15 : r * 0.25, z, r, Math.random() < 0.75 ? conc : asph); }
  for (let i = 0; i < 70; i++) { const x = rand(-17.5, 17.5), z = rand(Z1 + 1, Z0), w = rand(1.2, 3.2); if (inHole(x, z, w * 0.6) || (gtHoleX(z) != null && x < gtHoleX(z))) continue; plate(x, sup(x, z) + rand(0.3, 1.2), z, w, rand(0.9, 2.4), dusty, [rand(-0.7, 0.7), rand(0, 6.3), rand(-0.7, 0.7)]); }
  // twisted steel standing out of it
  for (let i = 0; i < 26; i++) { const x = rand(-17, 17), z = rand(Z1 + 2, Z0), len = rand(3, 7); if (inHole(x, z, 1.5) || (gtHoleX(z) != null && x < gtHoleX(z) + 1)) continue; const pts = []; let p = v3(x, sup(x, z) + rand(0, 0.4), z), d = v3(rand(-1, 1), rand(0.2, 0.9), rand(-1, 1)).normalize();
    for (let k = 0; k < 5; k++) { pts.push(p.clone()); d.add(v3(rand(-0.7, 0.7), rand(-0.5, 0.3), rand(-0.7, 0.7))).normalize(); p = p.clone().addScaledVector(d, len / 4); p.y = Math.max(p.y, 0.2); }
    addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, rand(0.08, 0.14), 5), Math.random() < 0.6 ? rib : rust, 0, 0, 0, { dynamic: true }); }
  // the hole: the lumps that stopped short of it on the right, smaller stuff on the left under the lean-to, glass and grit on its floor
  for (let z = GT.crawl[0][1] + 0.5; z > GT.crawl[GT.crawl.length - 1][1] + 1.2; z -= rand(0.45, 0.85)) { const h = gtHoleX(z);
    if (Math.random() < 0.85) { const r = rand(0.35, 0.8); lump(h + 1.2 + r * 0.75, r * 0.3, z, r, Math.random() < 0.7 ? conc : asph, 0.7); }
    if (Math.random() < 0.6) { const r = rand(0.22, 0.45); lump(h - 1.25 - r * 0.6, r * 0.25, z, r, conc, 0.6); }
    if (Math.random() < 0.5) lump(h + rand(-0.7, 0.7), 0.03, z, rand(0.06, 0.16), conc, 0.5);
    addMesh(boxGeo(rand(0.3, 0.8), 0.03, rand(0.3, 0.8)), dusty, h + rand(-0.8, 0.8), 0.03, z + rand(-0.3, 0.3), { rot: [0, rand(0, 3), 0], cast: false, dynamic: true });
    if (Math.random() < 0.35) { const len = rand(0.25, 0.6); addMesh(boxGeo(0.035, len, 0.035), rust, h + rand(-0.6, 0.9), 0.95 - len / 2 + rand(-0.05, 0.1), z, { rot: [rand(-0.4, 0.4), 0, rand(-0.4, 0.4)], dynamic: true }); } }
  /* shut in: broken slabs laid across it end to end, and what they lie on down both sides. A crack of light here and there, no way to look out */
  { const M = [], q = new THREE.Object3D(), put = (x, y, z, w, h, d, r) => { q.position.set(x, y, z); q.rotation.set(...r); q.scale.set(w, h, d); q.updateMatrix(); M.push(q.matrix.clone()); }; let n = 0;
    for (let z = GT.crawl[0][1] - 1.2; z > -1722.4; z -= 1.25, n++) { const h = gtHoleX(z); if (![5, 13].includes(n)) { const lw = rand(2.7, 4.6), th = rand(0.14, 0.38); put(h + rand(-0.12, 0.6) * (lw - 2.6), 1.14 + th * 0.5 + rand(-0.06, 0.16), z, lw, th, rand(1.45, 2.3), [rand(-0.13, 0.13), rand(-0.4, 0.4), rand(-0.13, 0.13)]); } for (const s of [-1, 1]) { const w = rand(0.5, 1.7), ty = rand(-0.5, 0.5), hh = rand(0.75, 1.7); put(h + s * (1.02 + w / 2 + Math.abs(Math.sin(ty)) * 0.5), hh * 0.42, z + rand(-0.2, 0.2), w, hh, rand(1.2, 1.9), [rand(-0.16, 0.16), ty, s * rand(-0.3, 0.02)]); if (Math.random() < 0.6) put(h + s * rand(0.85, 1.05), rand(0.05, 0.2), z + rand(-0.4, 0.4), rand(0.25, 0.5), rand(0.2, 0.4), rand(0.3, 0.6), [rand(-0.5, 0.5), rand(0, 3), rand(-0.5, 0.5)]); } }
    /* and the heap it is a gap in: broken wall base, slabs and roadway thrown down on both sides of it and on top of it, so that from outside there is no passage to be seen, only wreckage */
    for (let z = GT.crawl[0][1] - 3; z > -1723; z -= 0.55) { const h = gtHoleX(z); for (const s of [-1, 1]) { const u = 2.3 + Math.pow(Math.random(), 1.4) * (s < 0 ? 3 : 9), x = h + s * u; if (x < -18.4) continue; const big = clamp(1.25 - u * 0.09, 0.4, 1.2), w = rand(0.7, 2.7) * big, hh = rand(0.25, 1.5) * big; put(x, hh * 0.3 + Math.max(0, 1.1 - u * 0.16) * Math.random(), z, w, hh, rand(0.8, 2.6) * big, [rand(-0.5, 0.5), rand(0, 3.1), rand(-0.5, 0.5)]); }
      { /* broken roadway and plaster under our hands */ const w = rand(0.35, 1.3); put(h + rand(-0.85, 0.85), 0.015, z, w, rand(0.05, 0.11), rand(0.3, 1), [rand(-0.05, 0.05), rand(0, 3.1), rand(-0.05, 0.05)]); if (Math.random() < 0.6) { const r = rand(0.08, 0.2); put(h + pick([-1, 1]) * rand(0.6, 0.95), r * 0.3, z, r * 1.6, r, r * 1.3, [rand(-0.4, 0.4), rand(0, 3.1), rand(-0.4, 0.4)]); } }
      if (Math.random() < 0.55) { const a = rand(-1.6, 1.8); put(h + a, 1.72 + rand(0, 0.35), z, rand(0.6, 2.2), rand(0.12, 0.45), rand(0.6, 1.8), [rand(-0.35, 0.35), rand(0, 3.1), rand(-0.35, 0.35)]); } }
    for (let i = 0; i < 46; i++) { const x = rand(-9, 14), k = Math.random(), z = -1722.6 - k * k * 9, r = rand(0.12, 0.5) * (1 - k * 0.5); put(x, r * 0.25, z, r * rand(1, 2.4), r * rand(0.5, 1), r * rand(1, 2), [rand(-0.4, 0.4), rand(0, 3.1), rand(-0.4, 0.4)]); }
    const im = new THREE.InstancedMesh(boxGeo(1, 1, 1, 1), conc, M.length); M.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = im.castShadow = true; im.frustumCulled = false; G.world.add(im); }
  for (const z of [-1700.5, -1709.6]) { const h = gtHoleX(z), pts = [v3(h - 2.4, 1.4, z + 1.1), v3(h - 0.6, 0.92, z + 0.3), v3(h + 0.9, 0.86, z - 0.4), v3(h + 2.6, 0.6, z - 1.2)]; addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.11, 5), rib, 0, 0, 0, { dynamic: true }); } // a rib sagging across it, to get under
  // past the mouth: one more shell from the last bay, thrown out and leaning on the noise wall over the end of the hole
  { const pc = gtArcGeos().roof[0], h = gtHoleX(-1718), A = [-19.0, 2.4], B = gtTo(A, 0.1, gtArcGeos().L, 1), q = gtChordPose(pc, A, B, -1716.2, 0.05, 0.12) /* its near edge stops short of where we come out, so the sky opens over us */, m = new THREE.Mesh(pc.g, dusty); m.position.copy(q.p); m.rotation.set(...q.r); G.world.add(m);
    if (B[0] < h + 1.6) m.position.x += h + 1.6 - B[0]; }
  for (const { g, m, arr } of lists.values()) { const im = new THREE.InstancedMesh(g, m, arr.length); arr.forEach((mx, i) => im.setMatrixAt(i, mx)); im.castShadow = true; im.receiveShadow = true; G.world.add(im); }
  // cracks of daylight down into the hole
  const shaft = new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const z of [-1702.7, -1712.7]) { const h = gtHoleX(z); (G.noAO ||= []).push(addMesh(new THREE.CylinderGeometry(0.05, 0.4, 2.6, 8, 1, true), shaft, h + 0.4, 1.1, z, { rot: [0.25, 0, -0.35], cast: false, receive: false, dynamic: true })); }
  // and what stops anyone walking over the pile: solid either side of the hole, solid all the way across behind it
  for (let z = Z0; z > Z1 - 0.8; z -= 0.8) { const h = gtHoleX(z - 0.4); if (h == null) { if (z > GT.crawl[0][1]) addCollider(-19, 0, z - 0.8, 19, 2.4, z); continue; } addCollider(-19, 0, z - 0.8, h - 1.05, 2.4, z); addCollider(h + 1.05, 0, z - 0.8, 19, 2.4, z); }
}
/* our men crawling with us, two ahead and two behind: soldier rigs laid face down, arms reaching and pulling in turn, legs pushing,
   keeping their distance along the hole from where we are. At the far end they crawl out to either side of the mouth and stay down
   with us; only when told do they get up and are the squad again */
function giCrawlers(S, names, hold0 = false) {
  const P_ = GT.crawl, segs = []; let tot = 0; for (let i = 0; i < P_.length - 1; i++) { const L = Math.hypot(P_[i + 1][0] - P_[i][0], P_[i + 1][1] - P_[i][1]); segs.push([tot, L, i]); tot += L; }
  const at = (s) => { s = clamp(s, 0, tot); for (const [s0, L, i] of segs) if (s <= s0 + L) { const k = (s - s0) / L, [ax, az] = P_[i], [bx, bz] = P_[i + 1]; return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, yaw: Math.atan2(-(bx - ax), -(bz - az)) }; } const e = P_[P_.length - 1]; return { x: e[0], z: e[1], yaw: 0 }; };
  const sOf = (x, z) => { let best = 0, bd = 1e9; for (const [s0, L, i] of segs) { const [ax, az] = P_[i], [bx, bz] = P_[i + 1], k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L), 0, 1), px = ax + (bx - ax) * k, pz = az + (bz - az) * k, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = s0 + k * L; } } return best; };
  const E = P_[P_.length - 1], slots = { park: [E[0] + 2.0, E[1] - 2.6], han: [E[0] + 4.2, E[1] - 1.2], yoon: [E[0] - 1.8, E[1] - 1.6], lee: [E[0] + 3.0, E[1] - 4.4] };
  const crew = [['park', 8.6], ['han', 6.4], ['lee', 4.2], ['yoon', 2.0]].map(([key, off], i) => /* all four ahead of us, the lieutenant leading: we follow */ { const m = makeSoldierMesh(G.allyStyle || 'rok', { face: faceOf(names[key]) }); m.root.rotation.order = 'YXZ'; G.world.add(m.root); return { key, off, m, s: off < 0 ? 0 : off, ph: i * 1.7, up: -1, i, out: null }; });
  let fin = false, rise = false, hold = hold0;
  /* the lieutenant's weapon light, the only light down here: it shows the four of them in the gap and swings as he crawls */
  const lamp = holdLight(); if (lamp) { lamp.color.set(0xfff0d8); lamp.distance = 10; lamp.decay = 1.6; }
  const pose = (c, going, dt) => { const m = c.m; if (going) c.ph += dt * 4.2; const a = Math.sin(c.ph), b = Math.cos(c.ph);
    poseSoldier(m, { moving: false, speed: 0, crouch: 0, aim: 0, walk: 0, pitch: 0 }, dt);
    m.armL.rotation.set(2.6 + a * 0.35, 0, 0.25); m.armR.rotation.set(2.6 - a * 0.35, 0, -0.25); m.elL.rotation.set(0.4 + Math.max(0, b) * 0.9, 0, 0); m.elR.rotation.set(0.4 + Math.max(0, -b) * 0.9, 0, 0);
    m.legL.rotation.set(0.15 + Math.max(0, -a) * 0.5, 0, 0.12); m.legR.rotation.set(0.15 + Math.max(0, a) * 0.5, 0, -0.12); m.kneeL.rotation.x = -0.3 - Math.max(0, -a) * 0.9; m.kneeR.rotation.x = -0.3 - Math.max(0, a) * 0.9; m.head.rotation.set(going ? -0.9 : -1.1, 0, 0); return a; };
  const upd = (dt) => { if (G.mode !== 'play') { releaseLight(lamp); return true; } const sp = sOf(P.pos.x, P.pos.z);
    if (lamp) { const pk = crew[0].m.root.position; if (fin) { lamp.intensity = Math.max(0, lamp.intensity - dt * 6); } else { lamp.intensity = 5.5 + Math.sin(G.time * 9) * 0.3; lamp.position.set(pk.x + Math.sin(G.time * 1.3) * 0.3, 0.55, pk.z + 0.6); } }
    for (const c of crew) { if (c.own) continue; const m = c.m; if (c.fx) { const f = c.fx; c.fx = null; upd1(c, m, sp, dt); f(c, dt); c.fx = c.fx || f; } else upd1(c, m, sp, dt); }
    if (rise && crew.every((c) => c.own || c.up >= 1)) return true; };
  const upd1 = (c, m, sp, dt) => {
      if (c.up >= 0) { c.up = Math.min(1, c.up + dt * 1.2); const e = c.up * c.up * (3 - 2 * c.up); m.root.rotation.x = -Math.PI / 2 * (1 - e); m.root.position.y = 0.18 * (1 - e); poseSoldier(m, { moving: false, speed: 0, crouch: 0.5 * (1 - e), aim: 0, walk: 0, pitch: 0 }, dt); return; }
      if (rise && c.out && c.out.done) { c.up = 0; return; }
      if (c.s >= tot - 0.05) { /* out of the hole: crawl off to his place beside the mouth and lie still, rifle forward */
        if (!c.out) c.out = { x: m.root.position.x, z: m.root.position.z, done: false }; const [tx, tz] = c.slot || slots[c.key], dx = tx - c.out.x, dz = tz - c.out.z, d = Math.hypot(dx, dz), st = Math.min(d, 1.1 * dt), going = d > 0.05;
        if (going) { c.out.x += dx / d * st; c.out.z += dz / d * st; } else c.out.done = true; const a = pose(c, going, dt), yw = going ? Math.atan2(-dx, -dz) : 0;
        m.root.position.set(c.out.x, 0.18 + Math.abs(a) * 0.02 * +going, c.out.z); m.root.rotation.set(-Math.PI / 2 + 0.05, damp(m.root.rotation.y, yw, 4, dt), going ? Math.sin(c.ph) * 0.06 : 0); return; }
      if (hold) { /* down in the gap waiting for the word: propped on the forearms, head up, a cough shaking the shoulders now and then */
        const p = at(c.s); pose(c, false, dt); c.cg = (c.cg ?? rand(0, 3)) - dt; if (c.cg < 0) c.cg = rand(1.5, 4); const k = c.cg > 0.5 ? 0 : Math.sin(c.cg * 40) * (c.cg / 0.5) * 0.08;
        m.head.rotation.set(-0.55 + k, Math.sin(G.time * 0.7 + c.i) * 0.3, 0); m.root.position.set(p.x, 0.2 + Math.abs(k) * 0.4, p.z); m.root.rotation.set(-Math.PI / 2 + 0.16 + k, p.yaw + (c.i % 2 ? 0.25 : -0.2), 0); return; }
      const want = fin ? tot : clamp(sp + c.off, 0, tot), move = clamp(want - c.s, -1.4 * dt, 1.4 * dt); c.s += move; const p = at(c.s), a = pose(c, Math.abs(move) > 0.002, dt);
      m.root.position.set(p.x, 0.18 + Math.abs(a) * 0.02, p.z); m.root.rotation.set(-Math.PI / 2 + 0.05, p.yaw, Math.sin(c.ph) * 0.06); };
  G.updaters.push(upd);
  return { tot, crew, slots, go() { hold = false; }, finish() { fin = true; hold = false; },
    async stand() { rise = true; releaseLight(lamp); for (const c of crew) if (!c.out) c.out = { x: c.m.root.position.x, z: c.m.root.position.z, done: true }; else c.out.done = true;
      /* the one who stays down is not waited for (it waited for him, and the three on their feet stood there with nobody's orders) */ const L = crew.filter((c) => !c.own); await S.until(() => L.every((c) => c.up >= 1)); const out = L.map((c) => ({ key: c.key, name: names[c.key], x: c.m.root.position.x, z: c.m.root.position.z })); for (const c of L) G.world.remove(c.m.root); squad(S, out); } };
}

/* ---------------- arrivals, boarding, dismounting: nothing pops in, nobody teleports ---------------- */
/* headlamps and a dust trail on a vehicle coming up out of the haze */
function giArrivalFX(v) {
  const r = v.m.root, sc = r.scale.x || 1, hx = v.size[0] / sc * 0.62, fz = -v.size[2] / sc - 0.03, hy = v.size[1] / sc * 0.85, lm = basicMat('gihead', 0xfff0c0);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.06), lm); l.position.set(s * hx, hy, fz); r.add(l); }
  G.updaters.push(() => { if (!v.alive || !v.m.root.parent) return true; if ((v.cs || 0) > 2.5 && Math.random() < 0.5) FX.dust(v.pos.clone().add(v3(Math.sin(v.yaw) * v.size[2] + rand(-1, 1), 0.4, Math.cos(v.yaw) * v.size[2] + rand(-1, 1))), 2, G.roadDust || [0.56, 0.52, 0.46], 1.1); });
}
/* the RPG and SAM stowed in the back of a K808 (same as S.allyBMP's), for a vehicle that was built without them */
function giKit(S, v, sam = true) {
  const rear = () => v.pos.clone().add(v3(Math.sin(v.yaw) * 6.0, 1.1, Math.cos(v.yaw) * 6.0)), side = () => rear().add(v3(Math.cos(v.yaw) * 1.2, 0, -Math.sin(v.yaw) * 1.2));
  const rp = S.station(side(), '판처파우스트 꺼내기', () => { giveWeapon('rpg', true); P.ammo.rpg.res = Math.max(P.ammo.rpg.res, 3); }, 2.2);
  const sa = sam ? S.station(rear(), '대공미사일 꺼내기', () => { giveWeapon('sam', true); P.ammo.sam.res = Math.max(P.ammo.sam.res, 2); P.ammo.sam.mag = 1; }, 2.2) : null;
  S.every(0.3, () => { rp.pos.copy(side()); if (sa) sa.pos.copy(rear()); if (!v.alive) { rp.disabled = true; if (sa) sa.disabled = true; return true; } });
}
const giRear = (v, back = 1.6) => v.pos.clone().add(v3(Math.sin(v.yaw) * (v.size[2] + back), 0, Math.cos(v.yaw) * (v.size[2] + back)));
/* climb in at the rear hatch: walk up to it, the view rises to the cupola, the hatch clangs shut, the engine note picks up */
/* the K808's rear ramp: down onto the road (about 2.14 rad, its lip on the tarmac) or up shut; the doorway and the compartment show while it is open */
function k808Ramp(v, open, dur = 1.3) { const m = v.m; if (!m.ramp || v.rampOpen === open) return Promise.resolve(); v.rampOpen = open; const a0 = m.ramp.rotation.x, a1 = open ? 2.14 : 0; if (open) { m.inside.visible = true; m.doorway.visible = true; }
  SFX.metal(v.pos); let t = 0; return new Promise((res) => G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / dur), e = k * k * (3 - 2 * k); m.ramp.rotation.x = lerp(a0, a1, e); if (k >= 1) { if (!open) { m.doorway.visible = false; SFX.impact(v.pos); G.shake += 0.08; } else SFX.metal(v.pos); res(); return true; } })); }
function k808Hatch(v, open, dur = 0.7) { const h = v.m.hatch; if (!h) return; const a0 = h.rotation.x, a1 = open ? -1.75 : 0; let t = 0; SFX.metal(v.pos.clone().add(v3(0, 2.5, 0))); G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / dur); h.rotation.x = lerp(a0, a1, k * k * (3 - 2 * k)); return k >= 1; }); }
/* men on the seats inside, faces and all, swaying with the hull, looking about. One a seat (K8SEATS), in the order they get in; v.k8r: who is in.
   from: standing in the aisle where he came up the ramp — he goes to his seat, turns and lets himself down */
function k808Rider(v, name, from = null) { const R = v.k8r || (v.k8r = []), used = R.map((r) => r.i), i = [0, 1, 2, 3].find((n) => !used.includes(n)); if (i === undefined || R.some((r) => r.name === name)) return;
  const [s, z] = (v.k8seat && v.k8seat[name]) || K8SEATS[i], m = makeSoldierMesh(G.allyStyle || 'rok', { face: faceOf(name) }), k1 = 1 / v.m.root.scale.x, low = k1 > 0.8 /* a hull of real size: the roof is close over them, so they bend lower and sit a little smaller */, k2 = low ? 0.82 : k1, stand = { moving: false, speed: 0, crouch: low ? 1 : 0, aim: 0, walk: 0, pitch: 0, skipIK: true }; poseSoldier(m, stand, 1); m.root.scale.setScalar(from ? k1 : k2); v.m.inside.add(m.root);
  const to = v3(s * 0.74, 0.64, z), mid = v3(s * 0.3, 0.64, z), rec = { i, name, m }; R.push(rec); let t = from ? 0 : 9, sw = rand(0, 5), ph = 0; const T1 = from ? 0.35 + from.distanceTo(mid) * 0.75 : 0;
  G.updaters.push((dt) => { if (!m.root.parent || !v.m.root.parent) return true; t += dt; sw += dt; const k = clamp((t - T1) / 0.9, 0, 1), e = smooth(k);
    if (t < T1) { const u = t / T1; m.root.position.lerpVectors(from, mid, u); m.root.rotation.y = 0; ph += dt * 8; poseSoldier(m, { moving: true, speed: 2, crouch: low ? 1 : 0.6, aim: 0, walk: ph, pitch: 0, skipIK: true }, dt); if (low) { m.root.scale.setScalar(lerp(k1, k2, smooth(u))); bend(m.torso, 'x', -0.5); bend(m.head, 'x', 0.35); } return; }
    if (k < 1) { poseSoldier(m, stand, 1); m.root.position.lerpVectors(mid, to, smooth(clamp(k * 1.3, 0, 1))); m.root.rotation.y = s * Math.PI / 2 * smooth(clamp(k * 1.8, 0, 1)); m7Sit(m, smooth(clamp(k * 1.5 - 0.5, 0, 1))); bend(m.torso, 'x', -(low ? 0.5 * (1 - e) + Math.sin(k * Math.PI) * 0.2 : Math.sin(k * Math.PI) * 0.35)); if (low) bend(m.head, 'x', 0.35 * (1 - e)); return; }
    if (!rec.set) { rec.set = 1; poseSoldier(m, Object.assign({}, stand, { crouch: 0 }), 1); m7Sit(m, 1); m.root.position.copy(to); m.root.rotation.y = s * Math.PI / 2; }
    m.torso.rotation.z = Math.sin(sw * 1.7 + i) * 0.03 * (1 + (v.cs || 0) * 0.15); m.torso.rotation.x = 0.1 + Math.sin(sw * 0.8 + i) * 0.02; m.head.rotation.x = 0.1 + Math.sin(sw * 0.9 + i * 2) * 0.06; m.head.rotation.y = Math.sin(sw * 0.4 + i * 1.9) * 0.4; if (rec.fx) rec.fx(m, dt); }); }
function k808Empty(v) { for (const r of v.k8r || []) if (r.m.root.parent) r.m.root.parent.remove(r.m.root); v.k8r = []; }
/* a vehicle we are not in: when the last of its men has sat down the ramp comes up and it is shut */
function k808Shut(S, v) { if (v.k8shut) return; v.k8shut = true; S.every(0.3, () => { if (!v.alive || v.k8mine) return true; if (v.k8n > 0 || (v.k8r || []).some((r) => !r.set)) return; k808Ramp(v, false, 1.4).then(() => { if (!v.k8mine) { v.m.inside.visible = false; k808Empty(v); } v.k8shut = false; }); return true; }); }
/* through the motions of a feet-on-the-ground private boarding an APC: up to the back, the ramp comes down, up it and in, along to a
   bench seat and sit (the others already sitting there), the ramp comes up and it goes dim, then up off the bench, shove the
   commander's hatch open and stand up into it, head and shoulders out, on the gun. Never a cut, never a jump: one path, eased */
async function giBoard(S, v, off, label = '탑승 — K808 후방 해치로', names = null) {
  S.obj(label, giRear(v)); const mk = S.every(0.15, () => { G.objPos = giRear(v).add(v3(0, 1.2, 0)); });
  v.k8mine = true; if (v.m.ramp) k808Ramp(v, true);
  await S.until(() => { const p = giRear(v); return Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 2.6; });
  S.stop(mk); G.objPos = null;
  if (!v.m.ramp) { await S.cut(async () => { v.m.root.updateMatrixWorld(); const seat = v3(off[0], off[1], off[2]).applyMatrix4(v.m.root.matrixWorld), fwd = v3(-Math.sin(v.yaw), 0, -Math.cos(v.yaw)); const mid = giRear(v, 0.4).add(v3(0, 1.9, 0)); await S.cam(mid, mid.clone().addScaledVector(fwd, 10), 0.6); SFX.metal(mid); await S.cam(seat.clone().add(v3(0, 1.62, 0)), seat.clone().add(v3(0, 1.4, 0)).addScaledVector(fwd, 14), 0.9); SFX.impact(seat); G.shake += 0.3; }); P.ride = { obj: v.m.root, off }; P.yaw = v.yaw; P.pitch = -0.05; P.noFire = false; return; }
  await k808Ramp(v, true, 0.9);
  const root = v.m.root; root.updateMatrixWorld(true); const here = root.worldToLocal(P.pos.clone()), who = names || ['박도현 중위', '윤성호 중사'];
  for (const k in S.sq) { const a = S.sq[k]; if (a && a.alive && a.emb === v && !a.puppet && G.actors.includes(a)) a.remove(); } /* still on his way round behind us as we go up: he is the one already sitting there */
  { const come = G.actors.filter((a) => a.emb === v && a.alive && a.puppet).map((a) => a.name); for (const n of who) if (!come.includes(n)) k808Rider(v, n); }
  const lamp = holdLight(); if (lamp) { lamp.color.set(0xffe6c4); lamp.distance = 6.5; lamp.decay = 1.5; lamp.intensity = 0; let on = true; const L0 = v3(0, 1.62, 1.75); G.updaters.push((dt) => { if (!on || !lamp.userData.held) return true; lamp.intensity = Math.min(1.6, lamp.intensity + dt * 3); root.localToWorld(lamp.position.copy(L0)); }); lamp.userData.off = () => { on = false; }; } /* the cabin's lights, on before we are in, and staying with the hull */
  P.ride = { obj: root, off: [here.x, here.y, here.z] }; P.locked = true; P.noFire = true; P.crouchOn = false;
  const walk = async (pts, dur, look) => { const a = P.ride.off.slice(), segs = [a, ...pts]; const y0 = P.yaw, p0 = P.pitch; await S.tween(dur, (k) => { const f = k * (segs.length - 1), i = Math.min(segs.length - 2, Math.floor(f)), u = f - i; for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(segs[i][j], segs[i + 1][j], u); if (look) { P.yaw = y0 + angDiff(y0, v.yaw + look[0]) * smooth(k); P.pitch = lerp(p0, look[1], smooth(k)); } P.bob += 0.15; }, (k) => k); };
  /* come round to the foot of the ramp first: from beside the hull a straight line to the ramp would cut through its rear corner
     (hull 1.25 half-wide, rear face at 3.5, ramp 1.34 wide on x 0.15; all local) */
  { const cl = 1.25 + 0.4, pts = []; let { x, z } = here;
    if (z < 4.9 && Math.abs(x - 0.15) > 0.55) { if (Math.abs(x) < cl) { x = (x < 0.15 ? -1 : 1) * cl; pts.push([x, 0, z]); } pts.push([x, 0, 5.15]); }
    if (pts.length) { pts.push([lerp(x, 0.15, 0.6), 0.05, 5.0]); await walk(pts, 0.5 + pts.length * 0.35, [0, -0.1]); } }
  /* a K808 of real size (잠룡): the cabin is lower round the same man, his head would go through the roof */
  { const R = P.ride, low = 1.62 * (1 / root.scale.y - 1 / VSCALE); if (low > 0.02) S.tween(1.0, (k) => { R.stoop = low * smooth(k); }, (k) => k); }
  // up the ramp and in, bent under the roof, along the left bench and sit
  await walk([[0.15, 0.1, 4.6], [0.15, 0.64, 3.35], [0.02, 0.64, 2.75], [-0.18, 0.64, 2.1]], 2.6, [0, -0.1]); P.crouchOn = true; SFX.step(false);
  await walk([K8ME], 0.7, [-Math.PI / 2, -0.03]); /* down onto the bench, looking across at the men opposite */
  await S.wait(0.35); { const y0 = P.yaw; S.tween(0.7, (k) => { P.yaw = y0 - 0.62 * smooth(k); }); } /* the head goes round to the ramp as it comes up, and back */
  { const t0 = G.time, up = () => G.actors.some((a) => a.emb === v && a.alive && a.puppet) || (v.k8r || []).some((q) => !q.set); await S.until(() => !up() || G.time - t0 > 6); } /* the ramp waits for whoever is still on it or on his way to a seat */
  await k808Ramp(v, false, 1.4); G.shake += 0.1; await S.wait(0.15); { const y0 = P.yaw; S.tween(0.6, (k) => { P.yaw = y0 + 0.62 * smooth(k); }); } await S.wait(0.5);
  // up off the bench, under the hatch, shove it open and stand up into it
  await walk([[0.45, 0.64, 1.1]], 0.8, [0, 0.35]); handsSet('push'); S.tween(0.7, (k) => { HANDS.k = k; }); k808Hatch(v, true); await S.wait(0.6); handsSet(null);
  await walk([[0.45, 1.3, 1.02], [off[0], off[1], off[2]]], 0.9, [0, -0.05]); P.crouchOn = false;
  if (lamp) lamp.userData.off(); releaseLight(lamp); k808Empty(v); v.m.inside.visible = false; v.k8mine = false; SFX.metal(v.pos.clone().add(v3(0, 2.6, 0)));
  P.ride = { obj: root, off }; P.locked = false; P.noFire = false;
}
/* and out: down off the hatch into the hull, the ramp drops, out down it onto the road behind */
async function giDismount(S, v) {
  for (const id of [...P.weapons]) if (WD[id] && WD[id].mounted) takeWeapon(id); /* the hatch gun stays on the vehicle */
  if (!P.weapons.includes('rifle') && !P.weapons.includes('usrifle')) giveWeapon('rifle', true);
  const out = giRear(v, 1.2); out.y = G.groundAt(out.x, out.z);
  if (!v.m.ramp || !P.ride) { await S.cut(async () => { const back = v3(Math.sin(v.yaw), 0, Math.cos(v.yaw)); SFX.metal(out); await S.cam(out.clone().add(v3(0, 1.62, 0)), out.clone().add(v3(0, 1.5, 0)).addScaledVector(back, -12), 0.9); }); P.ride = null; setPlayer(out.x, out.z, v.yaw); P.vel.set(0, 0, 0); return; }
  const root = v.m.root; P.locked = true; P.noFire = true; v.m.inside.visible = true;
  const walk = async (pts, dur, look) => { const a = P.ride.off.slice(), segs = [a, ...pts]; const y0 = P.yaw, p0 = P.pitch; await S.tween(dur, (k) => { const f = k * (segs.length - 1), i = Math.min(segs.length - 2, Math.floor(f)), u = f - i; for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(segs[i][j], segs[i + 1][j], u); if (look) { P.yaw = y0 + angDiff(y0, v.yaw + look[0]) * smooth(k); P.pitch = lerp(p0, look[1], smooth(k)); } }, (k) => k); };
  P.crouchOn = true; await walk([[0.45, 1.3, 1.02], [0.45, 0.64, 1.15]], 0.8, [Math.PI, -0.1]); k808Hatch(v, false);
  await k808Ramp(v, true, 1.0);
  const loc = root.worldToLocal(out.clone()); await walk([[0.15, 0.64, 2.6], [0.15, 0.64, 3.35], [0.15, 0.1, 4.6], [loc.x, loc.y, loc.z]], 2.0, [Math.PI, 0]);
  P.crouchOn = false; P.ride = null; setPlayer(out.x, out.z, v.yaw + Math.PI); P.vel.set(0, 0, 0); P.locked = false; P.noFire = false;
  S.later(2.5, () => { k808Ramp(v, false, 1.4).then(() => { v.m.inside.visible = false; }); });
}
/* soldiers climbing into the back of a vehicle: walk to the hatch, then they are inside */
/* soldiers climbing into the back of a vehicle: round the hull (never through it: vehicles are not colliders, a straight run from in
   front would go through the body), to the foot of the ramp, then up it bent under the door frame and into the dark of the doorway */
function giEmbark(S, a, v, roll = false) { if (!a || !a.alive) return; if (v.m.ramp) { k808Ramp(v, true); a.emb = v; v.k8n = (v.k8n || 0) + 1; const t0 = G.time; S.every(0.2, () => { if (a.alive && G.actors.includes(a) && v.alive && G.time - t0 < 25) return; v.k8n--; return true; }); k808Shut(S, v); }
  const loc = (p) => { const d = v3().subVectors(p, v.pos), c = Math.cos(v.yaw), s = Math.sin(v.yaw); return [d.x * c - d.z * s, d.x * s + d.z * c]; }; /* [across, back] in metres */
  const wld = (lx, lb) => { const c = Math.cos(v.yaw), s = Math.sin(v.yaw); return [v.pos.x + lx * c + lb * s, v.pos.z - lx * s + lb * c]; };
  const K0s = v.m.root.scale.x, hw = 1.25 * K0s + 0.9, hl = (v.size ? v.size[2] : 3.5 * K0s) + 0.9, [ax, ab] = loc(a.pos), side = ax < 0 ? -1 : 1, pts = [];
  if (ab < hl - 0.3) { if (ab < -hl + 0.3 && Math.abs(ax) < hw) pts.push(wld(side * hw, -hl)); if (Math.abs(ax) < hw || ab < -hl + 0.3) pts.push(wld(side * hw, Math.max(ab, -hl))); pts.push(wld(side * hw, hl)); }
  const foot = giRear(v, 0.5); pts.push([foot.x, foot.z]);
  const chase = roll ? new Promise((res) => { a.follow = a.route = a.goal = null; a.hold = true; const t0 = G.time; S.every(0.1, () => { if (!a.alive || !G.actors.includes(a)) { res(); return true; } const f = giRear(v, 0.7), n = giRear(v, 4), d = Math.hypot(a.pos.x - f.x, a.pos.z - f.z), inFront = ab < 0 && (a.pos.x - v.pos.x) * Math.sin(v.yaw) + (a.pos.z - v.pos.z) * Math.cos(v.yaw) < v.size[2] - 0.5; if (d < 1.3 || G.time - t0 > 14 && hiddenFromView(a.pos)) { a.goTo = null; res(); return true; } a.speed = clamp(d * 1.6, 3.4, 6.4); a.goTo = inFront ? v3(wld(side * (hw + 0.6), hl + 1)[0], 0, wld(side * (hw + 0.6), hl + 1)[1]) : d > 6 ? n : f; }); }) : null; /* it does not stop for him: he runs down its tail */
  (chase || S.route(a, pts.map(([x, z], i) => [x, z, { run: true }]))).then(() => { if (!a.alive) return;
    if (!v.m.ramp || !v.alive) { SFX.metal(a.pos); a.remove(); return; }
    /* up the ramp: the figure is moved by hand along the hull's own frame (it may already be rolling), stooping under the frame */
    const root = v.m.root, path = [[0.15, 0, (v.size ? v.size[2] / K0s : 3.5) + 0.5 / K0s], [0.15, 0.08, 4.6], [0.15, 0.64, 3.5], [0.1, 0.64, 2.9]]; let t = -rand(0, 0.25), ph = 0, said = false;
    a.noShoot = true; a.puppet = (b, dt) => { if (!v.alive || !root.parent) { b.puppet = null; b.noShoot = false; return; }
      if (t <= 0 && v.m.ramp.rotation.x < 1.9) { b.m.root.position.copy(b.pos); poseSoldier(b.m, { moving: false, speed: 0, crouch: 0.2, aim: 0, walk: 0, pitch: 0 }, dt); return; } /* ramp still coming down */
      t += dt / 1.5; const k = clamp(t, 0, 1), f = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), u = f - i, p = path[i].map((q, j) => lerp(q, path[i + 1][j], u));
      root.updateMatrixWorld(true); const w = v3(p[0], p[1], p[2]).applyMatrix4(root.matrixWorld); b.pos.copy(w); b.lastPos.copy(w); b.yaw = v.yaw; ph += dt * 9;
      b.m.root.position.copy(w); b.m.root.rotation.set(0, b.yaw, 0); poseSoldier(b.m, { moving: true, speed: 2.4, crouch: k > 0.35 ? (root.scale.x < 1.25 ? 1 : 0.75) : 0.25, aim: 0, walk: ph, pitch: 0 }, dt); bend(b.m.torso, 'x', -(k > 0.35 ? (root.scale.x < 1.25 ? 0.25 + 0.25 * smooth(clamp((k - 0.35) * 3, 0, 1)) : 0.25) : 0.1));
      if (!said && k > 0.45) { said = true; SFX.metal(w); }
      if (k >= 1) { const at = path[path.length - 1]; if (v.m.inside.visible) k808Rider(v, b.name || '', v3(...at)); b.remove(); return; } }; /* on from here he is one of the men in the cabin, going to his seat */
  });
  S.later(18, () => { if (a.alive && !a.puppet && hiddenFromView(a.pos)) a.remove(); }); }
/* the 신월IC line: dug-in tanks on the ramps, MG nests behind the jersey barriers, riflemen. Put in place well before anyone can see it */
/* admin (Ctrl+O+P) T in 수도: straight to the noise tunnel, already riding, a few seconds short of the collapse */
addEventListener('keydown', (e) => {
  if (!G.mission || G.mission.id !== 'm10a' || !G.admin || e.code !== 'KeyT' || e.repeat || G.mode !== 'play' || G.paused) return;
  if (G.phaseI > 2 || G.giTunJumped === G.token) return;
  G.m10aJump = true; toast('방음터널 매몰 직전으로 이동'); startMission(G.missionIdx, 2);
}, true);

/* ========== MISSION 10 「수도」 ========== */
/* what 「상실」 and 「의사당」 share: one road, one city, one evening */
const CAP_ENV = { sky: [0x4a6a92, 0xc2ab8a, 0xa8957a], glow: 0x7a5428, glowDir: [0.7, 0.4, 0.6], fog: 0x4e423b, fogD: 0.0042, hemi: [0xc4c6cc, 0x5a5148, 1.3], sun: [0xffdcae, 2.3], sunDir: [0.7, 0.42, 0.58], snow: 0, viewDist: 140, battle: 0.7, flashes: 0.25, flashDir: [0, -1], windSnd: 0.25 };
const CAP_MEN = [['enemy', {}], ['enemy', { heavy: true }], ['rok', { unarmed: true }], ['enemy', { bare: true, unarmed: true }], ...['suit', 'jacket', 'coat', 'puffer'].map((look, i) => ['rok', { look, civ: [0x2a2e36, 0x5a4a3a, 0x4a4a4a, 0x3a4a5a][i], unarmed: true }])];
function capBuild(S) { k8Ready(); foleyLoad();
    buildGyeongin(); G.cpGrid = G.cpMine = G.cpX = G.cpChase = G.cpHall = G.cpE = null; CP.cars = []; G.tunStep = null; G.vehWalls = true; G.strictDetour = true; // no hull ever ends up inside a noise wall, pier or building here
    squad(S, [
      { key: 'park', name: '박도현 중위', x: -4, z: 52 }, { key: 'lee', name: '리선우 병장', x: 4, z: 52 },
      { key: 'yoon', name: '윤성호 중사', x: -4, z: 56 }, { key: 'han', name: '한지운 하사', x: 4, z: 56 },
    ]);
}
function capWarm(W) { W.obj(cpBusMake()); W.obj(makeKamaz({})); W.obj(makeKamaz({ canvas: false })); W.truck(true, true); W.truck(false, true); { const h = makeK808Mesh(); vehFar(h, 'k808'); W.obj(h); const k = makeK600Mesh(); vehFar(k, 'k600'); W.obj(k); W.obj(makeBMP3Mesh()); } pfShape(pfModel('busB', () => { const b = makeElecCity(0x3f9a45, { burnt: true }); b.doors.forEach((d, i) => d.set(i ? 0.5 : 1)); return b; }, P.pos.x + 9000, -80, P.pos.z, 0, { cell: 0.24, scorch: 2.1, fixed: true }).def); /* the bus on the avenue */
    for (const m of [k2TrackMat(), asHotMat()]) W.mat(m); const f = dlFig('enemy', '그 장교', { bare: true, at: [P.pos.x, -80, P.pos.z] }); cpCap(f.m); f.m.root.userData.noGuard = true; const q = cpRadioSet(); q.position.set(P.pos.x, -80, P.pos.z); G.world.add(q); f.m.root.position.set(P.pos.x, -80, P.pos.z); const h = fpHand(1, fpLook(), G.world); h.pose(FPP.flat); h.place(v3(P.pos.x, -80, P.pos.z), new THREE.Quaternion(), v3(P.pos.x + 0.1, -79.8, P.pos.z + 0.5)); /* our own hand lying in the world */ setTimeout(() => { h.free(); f.m.root.removeFromParent(); q.removeFromParent(); }, 6000); }
defMission({
  cardAt: 'manual', id: 'm10a', act: '3막 · 반격', num: '미션 9', title: '상실',
  dateText: '2032년 3월 20일 17:30', dateShort: '2032.03.20', place: '경인고속도로 · 서인천IC', placeShort: '경인고속도로', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { ...CAP_ENV },
  loadout: { weapons: ['rifle', 'sniper', 'pistol'], nades: 4 },
  bounds: [-60, GI.bank - 40, 60, 90],
  hitMul: 0.85, shakeK: 0.38, /* a whole column under fire: the picture has to stay readable; the tunnel and the ramp put it back up */
  build(S) { capBuild(S); },
  /* what first shows itself in the middle: an officer's face and cap, the radio, the glove on the road, the people out of the Assembly */
  warmMen: CAP_MEN,
  warm(W) { asWarm(W); capWarm(W); },
  phases: [
    /* 1. the column on the expressway, already rolling */
    { setup(S) { S.player(-4.8, -60, 0); }, run: cpRide },
    /* 2. behind the noise wall, their observers, the strike on their own column, the engineers' tank */
    { setup(S) { S.player(-8.4, -603.5, 0.9); S.fade(0, 1); }, run: wlRun },
    /* 3. aboard again, and the noise tunnel */
    { setup(S) { S.player(-8, -815, 0); S.fade(0, 1); }, run: cpTunnel },
    /* 4. 윤성호 */
    { setup(S) { S.player(-14.4, -1724, 0); }, run: cpYoon },
    /* 5. the K2 and its gun */
    { setup(S) { S.player(-8, -1834, 0); }, run: cpChase },
  ],
});

/* friendly gunship: hangs ahead of the squad and rakes the street with its gun, but leaves plenty for us */
