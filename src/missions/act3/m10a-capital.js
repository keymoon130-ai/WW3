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
      if (s.on && !s.called && ahead < 140) { s.called = true; { const who = pick(['윤하린 중사', '리선우 병장', '한지운 하사']), nk = who === '리선우 병장'; S.sayBg(who, `${g.y ? '고가도로 위' : '전방 ' + side(g.x)}! ${nk ? '매복입네다!' : '매복이다!'}${g.n >= 5 ? (nk ? ' 다수입네다!' : ' 다수다!') : ''}`, { dur: 2 }); } }
      if (s.on && !s.done && ahead < -10) {
        s.done = true;
        const byMe = s.men.filter((a) => !a.alive && a.killer === PT).length;
        const left = s.men.filter((a) => a.alive);
        if (byMe > 0 || !left.length) { // the vehicles behind mop up
          left.forEach((a, k) => S.later(0.4 + k * 0.35, () => { if (!a.alive) return; const from = ride.pos.clone().add(v3(rand(-10, 10), 3, -dir * rand(18, 30))); for (let q = 0; q < 5; q++) tracer(from, a.chest(v3()).add(v3(rand(-0.3, 0.3), rand(-0.3, 0.3), 0)), [1, 0.6, 0.3], 400); SFX.shot('mg', a.pos); a.hurt(999, null); }));
          if (left.length) S.sayBg('박도현 중위', pick(['뒤에서 처리한다! 앞만 봐라!', '좋다, 나머지는 후속 차량이 쓸어버린다!']), { dur: 2 });
        } else { // nobody shot at them: the AT man gets his shot off
          const at = left.find((a) => a.isAT) || left[0];
          S.sayBg(pick(['리선우 병장', '윤하린 중사']), '대전차병! 쏴라, 쏴!', { dur: 1.6 }); if (at.tube) at.tube.raise();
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
  rt: [[0, -1440], [0, -1950], [170, -2280], [20, -2500], [-170, -2690]], sx: 125, sz0: -2240, sz1: -3300, han: -260, // 샛강 (x = sx, and its mouth along z = sz0), 한강 north of x = han
  nb: -1100, rail: 17.4, wall: 18.4, gapZ: -1252, xo0: -750, xo1: -812, // xo: the median crossover
  rv: -222, rv0: -2100, rv1: -4300, x63: 70, z63: -2960 }; // rv: the riverside road along the 한강 (x = rv, from z = rv0 to rv1); 63빌딩 // nb: the 남부순환로 overpass; gapZ: a stretch of noise wall blown open (the side street the BMP uses)
GI.bgm = 'm10a-rise.mp3'; // the music when the helicopters come over the tunnel (falls back to the built-in score if the file is missing)
GI.amb5 = [[430, 1, 4], [600, -1, 5], [760, 1, 4], [1040, -1, 5], [1150, 1, 4]]; // 국회대로 ambushes: [distance, side, men]
GI.snipers = [[-1, -1125, 24], [1, -1170, 30], [-1, -1240, 21], [1, -1305, 33], [-1, -1370, 27]];
/* the 신월IC ramps: |x| of the ramp's centre line and its height, from where it leaves the carriageway (z = ramp + 40) up to the overpass deck */
function giRampX(z) { return 19 + 25 * smooth(clamp((GI.ramp + 40 - z) / 160, 0, 1)); }
function giRampH(z) { return 7.8 * smooth(clamp((GI.ramp - 40 - z) / 154, 0, 1)); }
const giOnRamp = (z) => z < GI.ramp + 46 && z > GI.nb + 6;
function gyeonginGround(x, z) {
  const ax = Math.abs(x); let y = ax < 19.5 ? 0 : -Math.min(2.2, (ax - 19.5) * 0.16) + Math.sin(x * 0.05 + z * 0.02) * 0.2 * clamp((ax - 30) / 20, 0, 1);
  if (giOnRamp(z)) { const d = Math.abs(ax - giRampX(z)), h = giRampH(z); if (d < 4.4) y = Math.max(y, h); else if (d < 13) y = Math.max(y, lerp(h, y, smooth((d - 4.4) / 8.6))); } // the ramp on its embankment
  if (z > GI.bank + 30) return y;
  // past 신월IC: flat city along 국회대로; 샛강 cuts across before 여의도, the 한강 runs north of it
  const kc = smooth(clamp((GI.bank + 30 - z) / 40, 0, 1)); let g = lerp(y, 0, kc);
  if (giRoadDist(x, z) > 15) { const sx = Math.abs(x - GI.sx) < 12 && z < GI.sz0 + 12 && z > GI.sz1, sz = Math.abs(z - GI.sz0) < 12 && x > GI.han && x < GI.sx + 12;
    if (sx || sz) g = Math.min(g, -3.2); else { const e = Math.min(sx ? 0 : Math.max(0, Math.abs(x - GI.sx) - 12), Math.max(0, Math.abs(z - GI.sz0) - 12)); if (z < GI.sz0 + 30 && e < 8 && (Math.abs(x - GI.sx) < 20 || Math.abs(z - GI.sz0) < 20)) g = Math.min(g, -3.2 * (1 - e / 8)); } }
  if (x < GI.han + 20 && z < -1700) g = Math.min(g, lerp(0, -9, smooth(clamp((GI.han + 20 - x) / 26, 0, 1)) * smooth(clamp((x - GI.han + 540) / 30, 0, 1)))); // the 한강, ~500 m across
  return g;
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
  if (z0 < GI.ramp + 50 && z1 > GI.nb - 14 && x0 < 60) return false;
  for (const oz of [-150, -380, -820, GI.nb, -1300]) if (z0 < oz + 9 && z1 > oz - 9 && x0 < 87) return false;
  if (x > 0 && z0 < GI.gapZ + 28 && z1 > GI.gapZ - 28) return false;
  for (const [sx, sz] of GI.snipers) if (Math.sign(x) === sx && z0 < sz + 14 && z1 > sz - 14 && x0 < 80) return false;
  return true;
}
function buildGyeongin() {
  G.groundAt = gyeonginGround;
  buildTerrain(3800, 380, 'snowdirt', 6, 0xb0aa98, 0, -1300);
  buildMountains(2300, 34, 0x5a6252, 80, 200, false, 0, -1300);
  giXwayTex(); const xw = mat('xway', { map: 'xway' });
  const rc = (70 + GI.bank) / 2, rl = 70 - GI.bank; roadStrip(9.0, rc, 17.2, rl, 0, undefined, { mat: xw }); roadStrip(-9.0, rc, 17.2, rl, Math.PI, undefined, { mat: xw });
  // F-type median barrier (one collider), the anti-glare screen on it, and twin-arm lamp posts every 50 m
  // ...broken by one 중앙분리대 개구부 (the crossover where the removable barrier sections are lifted out), which the armour uses past the collapse
  for (const [za, zb] of [[70, GI.xo0], [GI.xo1, GI.bank]]) { const c = (za + zb) / 2, l = za - zb;
    addBox(0, 0, c, 0.7, 0.95, l, MT.concrete(), { tile: 3 }); addBox(0, 0, c, 0.95, 0.28, l, MT.concrete(), { tile: 3, collide: false });
    addBox(0, 0.95, c, 0.06, 0.62, l, mat('glare', { color: 0x3c5a44, rough: 0.8 }), { collide: false, cast: false }); }
  for (const s of [-1, 1]) addBox(s * 16.2, 0, (GI.xo0 + GI.xo1) / 2 + s * 8, 0.7, 0.95, 6, MT.concrete(), { tile: 2 }); // two of the lifted sections, left on the shoulders
  const lampM = mat('lamphead', { color: 0x2a2c2e, rough: 0.5, metal: 0.5 });
  for (let z = 30; z > GI.bank; z -= 50) { if (z < GI.xo0 + 4 && z > GI.xo1 - 4) continue; addBox(0, 0.95, z, 0.26, 9.4, 0.26, MT.metal(), { collide: false }); for (const s of [-1, 1]) { addBox(s * 1.6, 10.2, z, 3.2, 0.12, 0.12, MT.metal(), { collide: false }); addBox(s * 3.25, 10.0, z, 0.75, 0.2, 0.36, lampM, { collide: false }); } }
  // guardrails at the shoulder's edge (open where the ramps leave) and the noise walls behind them (open beside the ramps and at the blown gap)
  for (const sx of [-1, 1]) { for (const [a, b] of sx > 0 ? [[60, GI.ramp + 46], [GI.ramp - 14, GI.gapZ + 16], [GI.gapZ - 16, GI.bank]] : [[60, GI.ramp + 46], [GI.ramp - 14, GI.bank]]) giRail(sx * GI.rail, a, sx * GI.rail, b); }
  const wallLo = mat('noisewall', { color: 0x6a7a70, rough: 0.6, metal: 0.2 }), wallHi = mat('noiseclear', { color: 0x9db4bc, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.32 });
  for (const sx of [-1, 1]) for (let z = 40; z > GI.bank; z -= 22) { const c = z - 11; if (c < GI.ramp + 60 && c > GI.nb - 16) continue; if (sx > 0 && Math.abs(c - GI.gapZ) < 18) continue;
    addBox(sx * GI.wall, 0, c, 0.4, 4.6, 22.2, wallLo, { tile: 2, cast: false });
    addBox(sx * (GI.wall + 0.01), 1.7, c, 0.12, 2.9, 22.0, wallHi, { collide: false, cast: false }); // the clear upper panels (the lower box is the collider for the whole height)
    for (let k = -2; k <= 2; k++) addBox(sx * (GI.wall - 0.1), 0, c + k * 4.4, 0.22, 4.8, 0.22, MT.metal(), { collide: false }); } // H-section posts
  // the blown gap: rubble and torn panels where the BMP comes through from the side street
  for (let i = 0; i < 4; i++) rubble(GI.wall + rand(-0.5, 3), GI.gapZ + pick([-1, 1]) * rand(12, 17), rand(0.6, 1.0)); // heaped to either side: the way through stays clear
  for (let i = 0; i < 3; i++) addMesh(boxGeo(0.4, rand(1, 2.4), rand(3, 6), 2), wallLo, GI.wall + rand(1, 4), 0.4, GI.gapZ + pick([-1, 1]) * rand(13, 17), { rot: [rand(-0.3, 0.3), rand(-1, 1), rand(1.1, 1.5)] });
  for (const z of [-150, -380, -820, -1300]) overpass(z);
  overpass(GI.nb, { gaps: true }); // the 남부순환로, which the 신월IC ramps climb up to
  // the 신월IC ramps on their embankments: exit on the right, the opposite carriageway's entry on the left
  for (const sx of [-1, 1]) { roadRibbon((z) => sx * giRampX(z), () => 8, GI.nb + 6, GI.ramp + 46, { lift: 0.07, mat: MT.roadDiv(sx > 0) }); // one-way ramps: no centre line
    const pts = []; for (let z = GI.ramp + 30; z >= GI.nb + 6; z -= 8) pts.push(z);
    for (let i = 0; i < pts.length - 1; i++) { giRail(sx * (giRampX(pts[i]) + 4.4), pts[i], sx * (giRampX(pts[i + 1]) + 4.4), pts[i + 1]); if (pts[i] < GI.ramp - 10) giRail(sx * (giRampX(pts[i]) - 4.4), pts[i], sx * (giRampX(pts[i + 1]) - 4.4), pts[i + 1]); } }
  // (there used to be a collapsed overpass here that made us get out and walk; the column now drives on to the ramps)
  // the enemy line at the 신월IC ramps: jersey barriers across the carriageways, a burnt car slewed across each shoulder; the two lanes the armour needs stay open
  for (const [a, b] of [[-17, -11.8], [-4.2, -0.5], [0.5, 4.2], [11.8, 17]]) jersey((a + b) / 2, GI.ramp + 2, b - a, 0);
  { const lat = (x, z) => (z > GI.bank ? Math.abs(x) : giRoadDist(x, z)); G.pfKeep = { w: G.world, f: (x0, z0, x, z) => lat(x, z) > Math.min(lat(x0, z0), 17) - 0.4 }; } /* a wreck with no room is moved along the shoulder, never into the lanes */
  carProp(-14.4, GI.ramp + 6, Math.PI / 2 + 0.2, 0x4a5560, true, true); carProp(14.4, GI.ramp + 7, Math.PI / 2 - 0.15, 0x777777, true);
  // signs along the way (after the time skip we are past 부천IC, closing on 신월IC)
  hwSign(0, '신월 IC 13km', '부평 · 부천 · 서울'); hwSign(-480, '신월 IC 2km', '남부순환로 · 김포공항'); hwSign(-780, '신월 IC 1km', '남부순환로 · 김포공항');
  hwSign(GI.ramp + 52, '신월 IC 출구', '남부순환로 ↗'); hwSign(-1240, '서울 →', '국회대로 · 여의도 · 목동');
  // burnt wrecks on the shoulders only (the lanes stay drivable), and the cover the enemy uses: pairs ahead of each roadside ambush, two trucks past the collapse
  for (let i = 0; i < 46; i++) { const z = rand(GI.bank + 30, 20), x = pick([-1, 1]) * rand(13.4, 16.0); if (Math.abs(z - GI.ramp) < 30 ||(x > 0 && Math.abs(z - GI.gapZ) < 20)) continue; Math.random() < 0.7 ? carProp(x, z, rand(-0.25, 0.25) + (Math.random() < 0.5 ? 0 : Math.PI), pick([0x4a5560, 0x6a2a2a, 0x2a3a5a, 0x777777]), true, Math.random() < 0.25) : truckProp(Math.sign(x) * 15.4, z, rand(-0.1, 0.1), 0x4d4a40, true); }
  for (const [x, z] of [[14, -235], [-14, -300], [-14, -455], [14, -515], [14, -600], [-14, -680]]) { carProp(Math.sign(x) * 14.2, z + 6, 0.35 * Math.sign(x), 0x4a5560, true); carProp(Math.sign(x) * 16.2, z + 9.5, -0.2, 0x6a2a2a, true, true); }
  for (const [x, z] of [[-15.8, -712], [-15.6, -716.5], [15.8, -724], [15.6, -728.5]]) carProp(x, z, rand(-0.12, 0.12), pick([0x4a5560, 0x777777]), true);
  for (let i = 0; i < 6; i++) { const x = pick([-1, 1]) * rand(30, 44), z = rand(GI.bank + 60, -100); if (giSiteFree(x, z, 8, 8)) tankWreck(x, z, rand(0, 3), Math.random() < 0.5); }
  // the outskirts: 부천's factory belt early, apartment blocks closing in towards Seoul
  for (let z = 20; z > GI.apt0; z -= rand(40, 70)) for (const sx of [-1, 1]) if (Math.random() < 0.7) { const x = sx * rand(48, 90), w = rand(20, 40), d = rand(16, 30); if (!giSiteFree(x, z, w, d)) continue;
    if (Math.random() < 0.45) giFactory(x, z, w, d); else building(x, z, w, d, rand(6, 14), { hue: pick([30, 40, 200]), lit: 0.02, broken: 0.4, fire: Math.random() < 0.25 ? 1 : 0 }); }
  for (let z = GI.apt0; z > GI.bank + 40; z -= rand(34, 46)) for (const sx of [-1, 1]) { const x = sx * rand(54, 57); if (giSiteFree(x, z, 40, 14)) building(x, z, 40, 14, rand(36, 58), { hue: pick([200, 210, 40]), lit: 0.04, broken: 0.5, fire: Math.random() < 0.35 ? 2 : 0 }); const x2 = sx * rand(30, 34); if (Math.random() < 0.6 && giSiteFree(x2, z + 12, 12, 10)) building(x2, z + 12, 12, 10, rand(6, 10), { hue: 30, lit: 0.05, broken: 0.6, fire: Math.random() < 0.3 ? 1 : 0 }); }
  // the apartment blocks the snipers hold, built with the world (not when the fight starts)
  for (const [x, z, h] of GI.snipers) { building(x * 53, z, 40, 12, h + 9, { hue: 210, lit: 0.04, broken: 0.6 }); addBox(x * 32, h - 0.3, z, 2.2, 0.3, 3.4, MT.concreteD()); addBox(x * 30.95, h, z, 0.15, 1.0, 3.4, MT.metal(), { bullet: false }); }
  buildGukhoe();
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
GT.crawl = [[-10.7, -1681.2], [-12.1, -1684.6], [-13.6, -1689], [-14.3, -1694], /* from the hole torn in our K808's left side (it stands at -8, -1684) */ [-13.5, -1699], [-14.6, -1704.5], [-15.3, -1709], [-14.2, -1714], [-14.8, -1719], [-14.4, -1725.2]]; /* ends with the head just out past the last of the wreck */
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
  // the slip road from the left, joining just past the tunnel's mouth
  const a = v3(-200, 0, -1590), b = v3(-14, 0, -1796), L = a.distanceTo(b), rot = Math.atan2(b.x - a.x, b.z - a.z); roadStrip((a.x + b.x) / 2, (a.z + b.z) / 2, 9, L, rot, undefined, { mat: MT.roadDiv(false) });
  // past the mouth the road runs on between noise walls (open on the left only where the slip road comes in), up to the bend
  const wallLo = mat('noisewall', { color: 0x6a7a70, rough: 0.6, metal: 0.2 }), wallHi = mat('noiseclear', { color: 0x9db4bc, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.32 });
  for (const sx of [-1, 1]) for (let z = GT.z1; z > -1944; z -= 22) { const c = z - 11; if (sx < 0 && c < -1766 && c > -1830) continue;
    addBox(sx * 19.3, 0, c, 0.4, 4.6, 22.2, wallLo, { tile: 2, cast: false }); addBox(sx * 19.31, 1.7, c, 0.12, 2.9, 22.0, wallHi, { collide: false, cast: false });
    for (let k = -2; k <= 2; k++) addBox(sx * 19.15, 0, c + k * 4.4, 0.22, 4.8, 0.22, MT.metal(), { collide: false }); }
  G.giTun = { bays, buried: [] };
}
/* it comes down: bay by bay (the one over us first), every piece falls from where it stood to where it ends up, a roof shell folded
   down off the wall onto the heap or across a hull, the crown broken and dropped in a V or tented up, ribs bent and standing out of
   the pile, walls leaning or flat on the verge. Along the left shoulder by the hole the wall held and the shells came to rest leaning
   on it, which is the only reason there is a way out. The vehicles under it are dead: no engine, no gun, pressed down */
function giTunnelCollapse(S, fromZ, toZ, atZ, buried = []) {
  const T = G.giTun, Gs = gtArcGeos(), L = Gs.L, sup = (x, z) => gtSup(x, z, buried);
  const dusty = mat('gtpaneD', { color: 0x8d8f8a, rough: 0.7, metal: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), wallD = mat('gtwallD', { color: 0x8e9ea4, rough: 0.5, metal: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const v of buried) { v.armed = false; v.tgt = null; v.stopped = true; if (v.snd) { v.snd.stop(); v.snd = null; } v.sndKind = null; }
  S.later(1.0, () => { for (const v of buried) { const i = G.vehicles.indexOf(v); if (i >= 0) G.vehicles.splice(i, 1); const r = v.m.root; r.position.y -= 0.2; r.rotation.z += rand(-0.07, 0.07); r.rotation.x += rand(-0.035, 0.035); } });
  const spanSup = (x0, x1, z) => { let y = 0; for (let k = 0; k <= 6; k++) y = Math.max(y, sup(lerp(x0, x1, k / 6), z)); return y; };
  for (const b of T.bays) { const z = b.z; if (z > fromZ || z < toZ) continue;
    let hxMax = null; if (z < -1680) for (let dz = -6; dz <= 6; dz += 1) { const h = gtHoleX(clamp(z + dz, -1724, -1689)); /* the lean-to begins past the hull; by the hull the hull itself is the roof */ if (h != null) hxMax = hxMax == null ? h : Math.max(hxMax, h); }
    const roof = [], rib = [];
    // where each quarter of the roof ends up (A = its end a, B = its end b, both world x, y)
    { let A0, B0, A3, B3;
      if (hxMax != null) { const bx = hxMax + 2.0, dx = bx + 18.75; A0 = [-18.75, Math.min(5.1, 0.12 + Math.sqrt(Math.max(0.5, L * L - dx * dx)))]; B0 = gtTo(A0, 0.12, L, 1); } /* the lean-to over the hole */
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
    const d2 = (Math.abs(z - atZ) < 9 ? 0.15 : 0.5 + Math.abs(z - atZ) / 60) + rand(0, 0.1);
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
  S.later(1.2, () => { giRubble(buried); for (const v of [...G.vehicles]) if (!v.air && v.team === 'ally' && !buried.includes(v) && v.pos.z < GT.z1 + 2 && v.pos.z > GT.z1 - 20 && Math.abs(v.pos.x) < 18) v.remove(); }); // the rest of the heap: in while the dust is thickest (and anything of ours caught at the very mouth, half under the spill, goes with it)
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
  for (const z of [-1697, -1711]) { const h = gtHoleX(z), pts = [v3(h - 2.4, 1.4, z + 1.1), v3(h - 0.6, 0.92, z + 0.3), v3(h + 0.9, 0.86, z - 0.4), v3(h + 2.6, 0.6, z - 1.2)]; addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.11, 5), rib, 0, 0, 0, { dynamic: true }); } // a rib sagging across it, to get under
  // past the mouth: one more shell from the last bay, thrown out and leaning on the noise wall over the end of the hole
  { const pc = gtArcGeos().roof[0], h = gtHoleX(-1718), A = [-19.0, 2.4], B = gtTo(A, 0.1, gtArcGeos().L, 1), q = gtChordPose(pc, A, B, -1716.2, 0.05, 0.12) /* its near edge stops short of where we come out, so the sky opens over us */, m = new THREE.Mesh(pc.g, dusty); m.position.copy(q.p); m.rotation.set(...q.r); G.world.add(m);
    if (B[0] < h + 1.6) m.position.x += h + 1.6 - B[0]; }
  for (const { g, m, arr } of lists.values()) { const im = new THREE.InstancedMesh(g, m, arr.length); arr.forEach((mx, i) => im.setMatrixAt(i, mx)); im.castShadow = true; im.receiveShadow = true; G.world.add(im); }
  // cracks of daylight down into the hole
  const shaft = new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const z of [-1701, -1715.5]) { const h = gtHoleX(z); addMesh(new THREE.CylinderGeometry(0.05, 0.4, 2.6, 8, 1, true), shaft, h + 0.4, 1.1, z, { rot: [0.25, 0, -0.35], cast: false, receive: false, dynamic: true }); }
  // and what stops anyone walking over the pile: solid either side of the hole, solid all the way across behind it
  for (let z = Z0; z > Z1 - 0.8; z -= 0.8) { const h = gtHoleX(z - 0.4); if (h == null) { if (z > GT.crawl[0][1]) addCollider(-19, 0, z - 0.8, 19, 2.4, z); continue; } addCollider(-19, 0, z - 0.8, h - 1.05, 2.4, z); addCollider(h + 1.05, 0, z - 0.8, 19, 2.4, z); }
}
/* what the collapse did to the inside of our K808: the roof lining caved in at the back, a bent rib of the tunnel through the roof, the
   dome light hanging by its wires and sparking, the left-side panel torn out by a slab of tunnel wall that came through it (daylight
   and dust past it), shards of plating round the hole; a red emergency glow. Built into the hull's own compartment */
function giHullWreck(v) {
  const m = v.m, ins = m.inside, M = mat('k808in', { color: 0x9aa190, rough: 0.78 }), dark = mat('gtrust', { color: 0x6a4a36, rough: 0.8 }), rib = mat('gtrib', { color: 0x2f5f90, rough: 0.6, metal: 0.4 }), conc = MT.concreteD(), edge = mat('k808torn', { color: 0x8a8f86, rough: 0.4, metal: 0.6 });
  const g = new THREE.Group(); ins.add(g); const B = (w, h, d, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(boxGeo(w, h, d), mt); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); g.add(me); return me; };
  if (m.patch) m.patch.visible = false;
  /* and from outside: the hull's own left flank (one merged piece) is still whole, so the hole is put on it: a black, ragged opening
     over the plate between the second and third wheels, its torn edges bent in, and the rear road wheel on that side knocked off and
     lying out on the road. It stays on the hull after we are out, so the way we came is there when we look back */
  { const out = new THREE.Group(); m.root.add(out); const sh = new THREE.Shape(), z0 = 1.62, z1 = 2.66, y0 = 0.58, y1 = 1.46, n = 18;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rz = (z1 - z0) / 2 * (0.82 + Math.random() * 0.22), ry = (y1 - y0) / 2 * (0.8 + Math.random() * 0.24), zz = (z0 + z1) / 2 + Math.cos(a) * rz, yy = (y0 + y1) / 2 + Math.sin(a) * ry; i ? sh.lineTo(zz, yy) : sh.moveTo(zz, yy); }
    const hole = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat('k808hole', { color: 0x070706, rough: 1 })); hole.rotation.y = -Math.PI / 2; hole.position.x = -1.445; out.add(hole);
    /* seen from inside: the grey light of the outside coming in through it, and a dusty shaft of it across the floor towards us */
    const lit = new THREE.Mesh(hole.geometry, new THREE.MeshBasicMaterial({ color: 0x8a7c68, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); lit.rotation.y = Math.PI / 2; lit.scale.x = -1; lit.position.x = -1.3; g.add(lit);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.6, 1.6, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xb8a888, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(-0.55, 0.85, 2.1); beam.rotation.set(0, 0, Math.PI / 2 + 0.25); g.add(beam);
    if (G.noAO) G.noAO.push(lit, beam);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rand(-0.2, 0.2), zz = (z0 + z1) / 2 + Math.cos(a) * (z1 - z0) / 2 * 0.95, yy = (y0 + y1) / 2 + Math.sin(a) * (y1 - y0) / 2 * 0.92;
      const pl = new THREE.Mesh(boxGeo(0.03, rand(0.12, 0.26), rand(0.14, 0.3)), i % 3 ? edge : dark); pl.position.set(-1.4, yy, zz); pl.rotation.set(a + rand(-0.3, 0.3), rand(0.4, 0.9) * (Math.cos(a) > 0 ? -1 : 1), Math.sin(a) * rand(0.4, 0.8)); out.add(pl); } /* the torn plating round the edge, bent in */
    const w = m.wheels && m.wheels.find((q) => q.position.x < 0 && Math.abs(q.position.z - 2.5) < 0.1); if (w) { m.wheels.splice(m.wheels.indexOf(w), 1); w.position.set(-2.15, 0.22, 3.7); w.rotation.set(0.25, 0.7, 1.35); } /* the wheel in front of it, off its hub */
    m.giHole = out; }
  B(1.3, 0.05, 1.5, M, 0.45, 1.66, 2.75, 0.32, 0.1, 0.38); B(0.9, 0.05, 0.8, M, -0.5, 1.75, 0.85, -0.25, 0, -0.2); /* the roof lining down in two places */
  g.add(Object.assign(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0.9, 2.3, 1.7), v3(0.6, 1.7, 2.0), v3(0.3, 1.25, 2.35), v3(-0.1, 1.05, 2.9)]), 10, 0.07, 6), rib)));
  for (const [y, z, w, h] of [[1.32, 1.6, 0.05, 0.3], [1.3, 2.5, 0.05, 0.35], [0.7, 1.58, 0.05, 0.22], [1.33, 2.05, 0.06, 0.05]]) B(0.06, h, w + 0.1, edge, -1.26, y, z, rand(-0.4, 0.4), 0, rand(-0.5, 0.5)); /* torn plating round the hole */
  B(0.7, 0.5, 0.9, conc, -1.75, 0.32, 3.05, 0.2, 0.3, 0.5); B(0.35, 0.25, 0.4, conc, -0.95, 0.75, 2.4, 0.4, 0.2, 0.1); B(0.3, 0.2, 0.3, conc, -0.6, 0.7, 1.7, 0.1, 0.6, 0.3); /* the slab that came through, and its pieces on the floor */
  const dome = B(0.34, 0.04, 0.16, mat('k808dome'), -0.5, 1.6, 1.4, 0.9, 0, 0.3); /* hanging on its wires */
  const lamp = holdLight(); if (lamp) { lamp.color.set(0xff5030); lamp.distance = 5; lamp.decay = 1.6; }
  let t = 0; G.updaters.push((dt) => { if (!g.parent || !ins.visible || G.mode !== 'play') { if (lamp) { releaseLight(lamp); } return !ins.visible || !g.parent; } t += dt;
    const on = Math.sin(t * 23) > -0.2 && Math.random() > 0.1; if (lamp) { m.root.localToWorld(lamp.position.set(-0.3, 1.5, 1.6)); lamp.intensity = on ? 1.6 + Math.random() : 0.2; } dome.material = on ? mat('k808dome') : mat('k808in');
    if (Math.random() < 0.06) { const p = m.root.localToWorld(v3(-0.5, 1.55, 1.4)); for (let i = 0; i < 8; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, vx: rand(-1.5, 1.5), vy: rand(-2, 1), vz: rand(-1.5, 1.5), life: 0.4, size: 0.05, color: [1, 0.8, 0.4], grav: 9 }); SFX.metal(p); }
    if (Math.random() < 0.2) { const p = m.root.localToWorld(v3(rand(-1, 1), rand(0.8, 1.8), rand(0.5, 3))); particle({ x: p.x, y: p.y, z: p.z, vx: rand(-0.2, 0.2), vy: rand(-0.1, 0.1), vz: rand(-0.2, 0.2), life: 3, size: 0.4, size1: 1.2, alpha: 0.2, color: [0.5, 0.47, 0.42], drag: 0.6 }); } });
  m.giWreck = () => { if (lamp) releaseLight(lamp); };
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
    for (const c of crew) { const m = c.m;
      if (c.up >= 0) { c.up = Math.min(1, c.up + dt * 1.2); const e = c.up * c.up * (3 - 2 * c.up); m.root.rotation.x = -Math.PI / 2 * (1 - e); m.root.position.y = 0.18 * (1 - e); poseSoldier(m, { moving: false, speed: 0, crouch: 0.5 * (1 - e), aim: 0, walk: 0, pitch: 0 }, dt); continue; }
      if (rise && c.out && c.out.done) { c.up = 0; continue; }
      if (c.s >= tot - 0.05) { /* out of the hole: crawl off to his place beside the mouth and lie still, rifle forward */
        if (!c.out) c.out = { x: m.root.position.x, z: m.root.position.z, done: false }; const [tx, tz] = slots[c.key], dx = tx - c.out.x, dz = tz - c.out.z, d = Math.hypot(dx, dz), st = Math.min(d, 1.1 * dt), going = d > 0.05;
        if (going) { c.out.x += dx / d * st; c.out.z += dz / d * st; } else c.out.done = true; const a = pose(c, going, dt), yw = going ? Math.atan2(-dx, -dz) : 0;
        m.root.position.set(c.out.x, 0.18 + Math.abs(a) * 0.02 * +going, c.out.z); m.root.rotation.set(-Math.PI / 2 + 0.05, damp(m.root.rotation.y, yw, 4, dt), going ? Math.sin(c.ph) * 0.06 : 0); continue; }
      if (hold) { /* down in the gap waiting for the word: propped on the forearms, head up, a cough shaking the shoulders now and then */
        const p = at(c.s); pose(c, false, dt); c.cg = (c.cg ?? rand(0, 3)) - dt; if (c.cg < 0) c.cg = rand(1.5, 4); const k = c.cg > 0.5 ? 0 : Math.sin(c.cg * 40) * (c.cg / 0.5) * 0.08;
        m.head.rotation.set(-0.55 + k, Math.sin(G.time * 0.7 + c.i) * 0.3, 0); m.root.position.set(p.x, 0.2 + Math.abs(k) * 0.4, p.z); m.root.rotation.set(-Math.PI / 2 + 0.16 + k, p.yaw + (c.i % 2 ? 0.25 : -0.2), 0); continue; }
      const want = fin ? tot : clamp(sp + c.off, 0, tot), move = clamp(want - c.s, -1.4 * dt, 1.4 * dt); c.s += move; const p = at(c.s), a = pose(c, Math.abs(move) > 0.002, dt);
      m.root.position.set(p.x, 0.18 + Math.abs(a) * 0.02, p.z); m.root.rotation.set(-Math.PI / 2 + 0.05, p.yaw, Math.sin(c.ph) * 0.06); }
    if (rise && crew.every((c) => c.up >= 1)) return true; };
  G.updaters.push(upd);
  return { tot, go() { hold = false; }, finish() { fin = true; hold = false; },
    async stand() { rise = true; releaseLight(lamp); for (const c of crew) if (!c.out) c.out = { x: c.m.root.position.x, z: c.m.root.position.z, done: true }; else c.out.done = true;
      await S.until(() => crew.every((c) => c.up >= 1)); const out = crew.map((c) => ({ key: c.key, name: names[c.key], x: c.m.root.position.x, z: c.m.root.position.z })); for (const c of crew) G.world.remove(c.m.root); squad(S, out); } };
}

/* 신월IC → 국회대로 → 영등포 → 샛강 → 여의도 */
function buildGukhoe() {
  const R = GI.rt;
  const gtZone = (x, z, r = 0) => x > -215 - r && x < -8 + r && z < -1570 + r && z > -1852 - r; // the slip road from the left past the tunnel: nothing built on it
  // the road: two carriageways and a median on every leg, a patch at each bend
  for (let i = 0; i < R.length - 1; i++) { const [ax, az] = R[i], [bx, bz] = R[i + 1], L = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2, fx = (bx - ax) / L, fz = (bz - az) / L;
    for (const sd of [-1, 1]) roadStrip(cx - fz * sd * 8, cz + fx * sd * 8, 14, L + 14, rot, undefined, { mat: MT.roadDiv(sd > 0) }); // divided: the yellow edge line by the median, no centre line in the lanes
    addBox(cx, 0, cz, 0.7, 0.9, L - 18, MT.concrete(), { tile: 3, rotY: rot, collide: false });
    for (const sd of [-1, 1]) addBox(cx - fz * sd * 26, -0.03, cz + fx * sd * 26, 22, 0.06, L + 22, MT.concrete(), { tile: 4, rotY: rot, collide: false, cast: false }); } // pavements and forecourts: this is a city, not a field
  addBox(-70, -0.03, -2780, 330, 0.06, 1010, MT.concrete(), { tile: 5, collide: false, cast: false }); // 여의도
  // the road does not just stop: the last leg runs on to a T with the riverside road (여의서로), which carries on along the 한강 both ways
  { const [ax, az] = R[R.length - 2], [bx, bz] = R[R.length - 1], l = Math.hypot(bx - ax, bz - az), fx = (bx - ax) / l, fz = (bz - az) / l, rot = Math.atan2(fx, fz), ext = Math.abs((GI.rv - bx) / fx) - 8;
    for (const sd of [-1, 1]) roadStrip(bx + fx * ext / 2 - fz * sd * 8, bz + fz * ext / 2 + fx * sd * 8, 14, ext + 8, rot, undefined, { mat: MT.roadDiv(sd > 0) });
    addBox(bx + fx * (ext / 2 - 4), 0, bz + fz * (ext / 2 - 4), 0.7, 0.9, ext - 14, MT.concrete(), { tile: 3, rotY: rot, collide: false });
    roadStrip(GI.rv, (GI.rv0 + GI.rv1) / 2, 18, GI.rv0 - GI.rv1, 0, 0.03); // the riverside road is two-way and undivided: one strip, its yellow centre line down the middle // a touch higher than the leg's end, so the two never flicker where they meet
    addBox(GI.rv - 9.7, 0, (GI.rv0 + GI.rv1) / 2, 0.3, 0.9, GI.rv0 - GI.rv1, MT.metal(), { collide: false }); // rail on the river kerb
    for (let z = GI.rv0 - 20; z > GI.rv1; z -= 36) addBox(GI.rv + 10.5, 0, z, 0.25, 9, 0.25, MT.metal(), { collide: false }); // lamps on the city side
    signBoard(bx + fx * (ext - 14) + fz * 19, 5.4, bz + fz * (ext - 14) - fx * 19, '여의서로', { w: 6, bg: '#1e6a3c', sub: '← 마포대교 · 국회의사당 →', ry: rot + Math.PI }); }
  // 신월IC: the ramps peel off left and right where the expressway ends
  for (const sd of [-1, 1]) { roadStrip(sd * 24, GI.bank - 40, 8, 90, sd * 0.35); }
  hwSign(GI.bank + 30, '신월 IC', '국회대로 · 여의도 →'); hwSign(GI.bank - 160, '국회대로', '목동 · 여의도 6km');
  // street furniture along the boulevard: lamps, wrecks (on the pavement edge, never in the lanes), cover for each ambush
  const L = giLen();
  for (let d = 20; d < L - 10; d += 34) for (const sd of [-1, 1]) { const p = giAt(d, sd * 16.5); addBox(p.x, 0, p.z, 0.25, 9, 0.25, MT.metal(), { collide: false }); }
  for (let i = 0; i < 40; i++) { const d = rand(30, L - 40), p = giAt(d, pick([-1, 1]) * rand(15.5, 18)); if (gtZone(p.x, p.z, 4) || (p.z < GT.z0 + 4 && p.z > -1965)) continue; carProp(p.x, p.z, rand(0, 6.28), pick([0x4a5560, 0x6a2a2a, 0x2a3a5a, 0x777777]), true, Math.random() < 0.2); }
  for (const [d, sd] of GI.amb5) { const a = giAt(d - 5, sd * 16.4), b = giAt(d - 8.5, sd * 18.6), q = giAt(d - 4, sd * 16.4), ry = Math.atan2(q.x - a.x, q.z - a.z); carProp(a.x, a.z, ry + 0.3 * sd, 0x4a5560, true); carProp(b.x, b.z, ry - 0.2 * sd, 0x6a2a2a, true, true); }
  for (let i = 0; i < 4; i++) { const p = giAt(rand(80, L - 200), pick([-1, 1]) * rand(30, 45)); if (gtZone(p.x, p.z, 5)) continue; tankWreck(p.x, p.z, rand(0, 3), Math.random() < 0.5); }
  // blocks either side: 목동's apartment towers, then 영등포's low streets, then 여의도's offices
  const E = giAt(giLen()), to63 = (x, z) => { const vx = 70 - E.x, vz = -2960 - E.z, t = clamp(((x - E.x) * vx + (z - E.z) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - E.x - vx * t, z - E.z - vz * t); };
  const free = (x, z, r) => !gtZone(x, z, r) && Math.abs(x - GI.rv) > 16 + r && Math.hypot(x - GI.x63, z - GI.z63) > 80 + r && !(x < E.x + 60 && Math.abs(z - E.z) < 110 + r) && to63(x, z) > 30 + r && giRoadDist(x, z) > 24 + r && !(Math.abs(x - GI.sx) < 22 + r && z < GI.sz0 + 22 + r) && !(Math.abs(z - GI.sz0) < 22 + r && x < GI.sx + 22 + r && x > GI.han - 10) && x > GI.han + 30 + r;
  const placed = []; const put = (x, z, w, d, h, o) => { const r = Math.max(w, d) / 2; if (!free(x, z, r) || placed.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr + r + 4)) return false; placed.push([x, z, r]); building(x, z, w, d, h, o); return true; };
  for (let d = 0; d < L; d += 9) for (const sd of [-1, 1]) { const p = giAt(d, sd * rand(36, 150)), zone = d < 520 ? 'mok' : d < 880 ? 'ydp' : 'yeo';
    if (zone === 'mok') put(p.x, p.z, rand(14, 18), rand(36, 46), rand(40, 58), { hue: pick([200, 210, 40]), lit: 0.04, broken: 0.5, fire: Math.random() < 0.3 ? 2 : 0 });
    else if (zone === 'ydp') put(p.x, p.z, rand(16, 30), rand(16, 30), rand(8, 22), { hue: pick([30, 20, 40]), lit: 0.03, broken: 0.5, fire: Math.random() < 0.3 ? 1 : 0 });
    else put(p.x, p.z, rand(24, 36), rand(24, 36), rand(50, 110), { hue: pick([210, 200]), lit: 0.05, broken: 0.35, fire: Math.random() < 0.3 ? 2 : 0 }); }
  for (let i = 0; i < 70; i++) put(rand(-230, 95), rand(-2290, -3280), rand(24, 36), rand(24, 36), rand(45, 120), { hue: pick([210, 200]), lit: 0.05, broken: 0.35, fire: Math.random() < 0.3 ? 2 : 0 }); // 여의도's towers
  // 샛강 and its bridge, the 한강 to the north
  waterPlane(GI.sx, (GI.sz0 + GI.sz1) / 2, 20, GI.sz0 - GI.sz1, -2.2, 0x34464e, false); waterPlane((GI.han + GI.sx) / 2, GI.sz0, GI.sx - GI.han, 20, -2.2, 0x34464e, false);
  waterPlane(GI.han - 255, -2600, 530, 1800, -3, 0x34464e, true);
  { const t = (R[2][0] - GI.sx) / (R[2][0] - R[3][0]), bx = lerp(R[2][0], R[3][0], t), bz = lerp(R[2][1], R[3][1], t), rot = Math.atan2(R[3][0] - R[2][0], R[3][1] - R[2][1]), fx = Math.sin(rot), fz = Math.cos(rot);
    for (const sd of [-1, 1]) { const x = bx - fz * sd * 15.6, z = bz + fx * sd * 15.6; addBox(x, -0.2, z, 0.5, 1.4, 40, MT.concrete(), { rotY: rot, tile: 2, collide: false }); addBox(x, -3.4, z, 1.2, 3.2, 40, MT.concreteD(), { rotY: rot, tile: 2, collide: false }); }
    signBoard(bx - fz * 15.6 - fx * 22, 3.2, bz + fx * 15.6 - fz * 22, '여의2교', { w: 5, bg: '#1e3a5a', sub: '샛강' }); }
  // roadside boards on the bends (facing the column)
  for (const [d, t, sub] of [[560, '영등포 · 여의도', '여의도 2km'], [900, '여의도', '국회의사당 · 63빌딩']]) { const p = giAt(d, 19), q = giAt(d - 5, 19), ry = Math.atan2(q.x - p.x, q.z - p.z); addBox(p.x, 0, p.z, 0.3, 5.2, 0.3, MT.metal(), { collide: false }); signBoard(p.x, 5.4, p.z, t, { w: 7, bg: '#1e6a3c', sub, ry }); }
  // 여의도: 국회의사당's dome to the west, 63빌딩 gold at the far end, the city across the river burning
  { const x = -150, z = -2470; addBox(x, 0, z, 70, 22, 52, mat('assembly', { map: 'concrete', color: 0xd8d4c8 }), { tile: 6 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(18, 24, 12, 0, TAU, 0, Math.PI / 2), mat('domeg', { color: 0x5a7a6a, rough: 0.5, metal: 0.4 })); dome.position.set(x, 22, z); dome.castShadow = true; G.world.add(dome);
    for (let i = -3; i <= 3; i++) addBox(x + i * 9, 0, z - 27, 1.6, 20, 1.6, MT.concrete(), { collide: false }); }
  hg63('charred', { x: GI.x63, z: GI.z63, yaw: -2.29, metal: 0.2 }); // 63빌딩: the same model as the 한강대로 missions, a month after the fires (its broad gold face turned to us)
  for (let i = 0; i < 70; i++) { const x = rand(-1000, -800), z = rand(-2200, -3300); building(x, z, rand(20, 40), rand(20, 40), rand(40, 140), { hue: 210, lit: 0.06, broken: 0.3, fire: Math.random() < 0.4 ? 2 : 0 }); }
  giTunnel();
  for (let i = 0; i < 14; i++) addEmitter(v3(rand(-1000, -800), rand(30, 90), rand(-2300, -3200)), 'smoke', 4, 1.5); for (let i = 0; i < 10; i++) addEmitter(v3(rand(-990, -810), rand(2, 30), rand(-2400, -3100)), 'fire', 3, 18);
}

/* ---------------- arrivals, boarding, dismounting: nothing pops in, nobody teleports ---------------- */
/* headlamps and a dust trail on a vehicle coming up out of the haze */
function giArrivalFX(v) {
  const r = v.m.root, sc = r.scale.x || 1, hx = v.size[0] / sc * 0.62, fz = -v.size[2] / sc - 0.03, hy = v.size[1] / sc * 0.85, lm = basicMat('gihead', 0xfff0c0);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.06), lm); l.position.set(s * hx, hy, fz); r.add(l); }
  G.updaters.push(() => { if (!v.alive || !v.m.root.parent) return true; if ((v.cs || 0) > 2.5 && Math.random() < 0.5) FX.dust(v.pos.clone().add(v3(Math.sin(v.yaw) * v.size[2] + rand(-1, 1), 0.4, Math.cos(v.yaw) * v.size[2] + rand(-1, 1))), 2, [0.56, 0.52, 0.46], 1.1); });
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
  const [s, z] = K8SEATS[i], m = makeSoldierMesh(G.allyStyle || 'rok', { face: faceOf(name) }), k1 = 1 / v.m.root.scale.x, low = k1 > 0.8 /* a hull of real size: the roof is close over them, so they bend lower and sit a little smaller */, k2 = low ? 0.82 : k1, stand = { moving: false, speed: 0, crouch: low ? 1 : 0, aim: 0, walk: 0, pitch: 0, skipIK: true }; poseSoldier(m, stand, 1); m.root.scale.setScalar(from ? k1 : k2); v.m.inside.add(m.root);
  const to = v3(s * 0.74, 0.64, z), mid = v3(s * 0.3, 0.64, z), rec = { i, name, m }; R.push(rec); let t = from ? 0 : 9, sw = rand(0, 5), ph = 0; const T1 = from ? 0.35 + from.distanceTo(mid) * 0.75 : 0;
  G.updaters.push((dt) => { if (!m.root.parent || !v.m.root.parent) return true; t += dt; sw += dt; const k = clamp((t - T1) / 0.9, 0, 1), e = smooth(k);
    if (t < T1) { const u = t / T1; m.root.position.lerpVectors(from, mid, u); m.root.rotation.y = 0; ph += dt * 8; poseSoldier(m, { moving: true, speed: 2, crouch: low ? 1 : 0.6, aim: 0, walk: ph, pitch: 0, skipIK: true }, dt); if (low) { m.root.scale.setScalar(lerp(k1, k2, smooth(u))); m.torso.rotation.x -= 0.5; m.head.rotation.x += 0.35; } return; }
    if (k < 1) { poseSoldier(m, stand, 1); m.root.position.lerpVectors(mid, to, smooth(clamp(k * 1.3, 0, 1))); m.root.rotation.y = s * Math.PI / 2 * smooth(clamp(k * 1.8, 0, 1)); m7Sit(m, smooth(clamp(k * 1.5 - 0.5, 0, 1))); m.torso.rotation.x -= low ? 0.5 * (1 - e) + Math.sin(k * Math.PI) * 0.2 : Math.sin(k * Math.PI) * 0.35; return; }
    if (!rec.set) { rec.set = 1; poseSoldier(m, Object.assign({}, stand, { crouch: 0 }), 1); m7Sit(m, 1); m.root.position.copy(to); m.root.rotation.y = s * Math.PI / 2; }
    m.torso.rotation.z = Math.sin(sw * 1.7 + i) * 0.03 * (1 + (v.cs || 0) * 0.15); m.torso.rotation.x = 0.1 + Math.sin(sw * 0.8 + i) * 0.02; m.head.rotation.x = 0.1 + Math.sin(sw * 0.9 + i * 2) * 0.06; m.head.rotation.y = Math.sin(sw * 0.4 + i * 1.9) * 0.4; }); }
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
  const root = v.m.root; root.updateMatrixWorld(true); const here = root.worldToLocal(P.pos.clone()), who = names || ['박도현 중위', '윤하린 중사'];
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
function giEmbark(S, a, v) { if (!a || !a.alive) return; if (v.m.ramp) { k808Ramp(v, true); a.emb = v; v.k8n = (v.k8n || 0) + 1; const t0 = G.time; S.every(0.2, () => { if (a.alive && G.actors.includes(a) && v.alive && G.time - t0 < 25) return; v.k8n--; return true; }); k808Shut(S, v); }
  const loc = (p) => { const d = v3().subVectors(p, v.pos), c = Math.cos(v.yaw), s = Math.sin(v.yaw); return [d.x * c - d.z * s, d.x * s + d.z * c]; }; /* [across, back] in metres */
  const wld = (lx, lb) => { const c = Math.cos(v.yaw), s = Math.sin(v.yaw); return [v.pos.x + lx * c + lb * s, v.pos.z - lx * s + lb * c]; };
  const hw = 1.25 * VSCALE + 0.9, hl = (v.size ? v.size[2] : 3.5 * VSCALE) + 0.9, [ax, ab] = loc(a.pos), side = ax < 0 ? -1 : 1, pts = [];
  if (ab < hl - 0.3) { if (ab < -hl + 0.3 && Math.abs(ax) < hw) pts.push(wld(side * hw, -hl)); if (Math.abs(ax) < hw || ab < -hl + 0.3) pts.push(wld(side * hw, Math.max(ab, -hl))); pts.push(wld(side * hw, hl)); }
  const foot = giRear(v, 0.5); pts.push([foot.x, foot.z]);
  S.route(a, pts.map(([x, z], i) => [x, z, { run: true }])).then(() => { if (!a.alive) return;
    if (!v.m.ramp || !v.alive) { SFX.metal(a.pos); a.remove(); return; }
    /* up the ramp: the figure is moved by hand along the hull's own frame (it may already be rolling), stooping under the frame */
    const root = v.m.root, path = [[0.15, 0, (v.size ? v.size[2] / VSCALE : 3.5) + 0.5 / VSCALE], [0.15, 0.08, 4.6], [0.15, 0.64, 3.5], [0.1, 0.64, 2.9]]; let t = -rand(0, 0.25), ph = 0, said = false;
    a.noShoot = true; a.puppet = (b, dt) => { if (!v.alive || !root.parent) { b.puppet = null; b.noShoot = false; return; }
      if (t <= 0 && v.m.ramp.rotation.x < 1.9) { b.m.root.position.copy(b.pos); poseSoldier(b.m, { moving: false, speed: 0, crouch: 0.2, aim: 0, walk: 0, pitch: 0 }, dt); return; } /* ramp still coming down */
      t += dt / 1.5; const k = clamp(t, 0, 1), f = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), u = f - i, p = path[i].map((q, j) => lerp(q, path[i + 1][j], u));
      root.updateMatrixWorld(true); const w = v3(p[0], p[1], p[2]).applyMatrix4(root.matrixWorld); b.pos.copy(w); b.lastPos.copy(w); b.yaw = v.yaw; ph += dt * 9;
      b.m.root.position.copy(w); b.m.root.rotation.set(0, b.yaw, 0); poseSoldier(b.m, { moving: true, speed: 2.4, crouch: k > 0.35 ? (root.scale.x < 1.25 ? 1 : 0.75) : 0.25, aim: 0, walk: ph, pitch: 0 }, dt); b.m.torso.rotation.x -= k > 0.35 ? (root.scale.x < 1.25 ? 0.25 + 0.25 * smooth(clamp((k - 0.35) * 3, 0, 1)) : 0.25) : 0.1;
      if (!said && k > 0.45) { said = true; SFX.metal(w); }
      if (k >= 1) { const at = path[path.length - 1]; if (v.m.inside.visible) k808Rider(v, b.name || '', v3(...at)); b.remove(); return; } }; /* on from here he is one of the men in the cabin, going to his seat */
  });
  S.later(18, () => { if (a.alive && !a.puppet && hiddenFromView(a.pos)) a.remove(); }); }
/* the 신월IC line: dug-in tanks on the ramps, MG nests behind the jersey barriers, riflemen. Put in place well before anyone can see it */
function giDefenders() {
  if (G.m10aDef && G.m10aDef.tok === G.token) return G.m10aDef;
  const tanks = [-1, 1].map((sx) => { const z = GI.ramp - 85, x = sx * giRampX(z); sandbagRing(x, z + 5, 4.2, -Math.PI / 2); return new Vehicle('tank', x, z, { yaw: Math.PI, path: [[x, z + 1.5]], speed: 1, reload: 6, hp: 600, invuln: true }); });
  const nests = [[-14.6, GI.ramp - 6, 2.0], [-2.3, GI.ramp - 9, 1.7], [14.6, GI.ramp - 6, 2.0]];
  const nestMen = nests.map(([x, z, r]) => { sandbagRing(x, z, r, -Math.PI / 2); return [0, 1].map((k) => enemy(x - 0.6 + k * 1.2, z, { tag: 'ramp', kind: k ? 'heavy' : 'rifle', hold: true, view: 150, hp: 260 })); }).flat();
  for (let i = 0; i < 14; i++) { const x = pick([rand(-15.5, -12.5), rand(-9.5, -6.5), rand(6.5, 9.5), rand(12.5, 15.5)]); enemy(x, GI.ramp - rand(6, 40), { tag: 'ramp', view: 110, crouch: Math.random() < 0.5 }); }
  return (G.m10aDef = { tok: G.token, tanks, nests, nestMen });
}
/* the 신월IC apartments: riflemen along the carriageways and the window snipers, in place before the line at the ramps falls */
function giAptDefenders() {
  if (G.m10aApt === G.token) return; G.m10aApt = G.token;
  for (let i = 0; i < 26; i++) enemy(pick([-1, 1]) * rand(3, 15), rand(GI.bank + 60, GI.apt0 + 10), { tag: 'apt', view: 100, crouch: Math.random() < 0.5, kind: Math.random() < 0.2 ? 'heavy' : 'rifle' });
  for (const [x, z, h] of GI.snipers) { const a = enemy(x * 31.8, z, { tag: 'snip', hold: true, view: 220, acc: 1.4, y: h, yaw: x < 0 ? -Math.PI / 2 : Math.PI / 2 }); a.marked = true; }
}

/* admin (Ctrl+O+P) T in 수도: straight to the noise tunnel, already riding, a few seconds short of the collapse */
addEventListener('keydown', (e) => {
  if (!G.mission || G.mission.id !== 'm10a' || !G.admin || e.code !== 'KeyT' || e.repeat || G.mode !== 'play' || G.paused) return;
  if (G.phaseI > 4 || G.giTunJumped === G.token) return;
  G.m10aJump = true; toast('방음터널 매몰 직전으로 이동'); startMission(G.missionIdx, 4);
}, true);

/* ========== MISSION 10 「수도」 ========== */
defMission({
  cardAt: 'manual', id: 'm10a', act: '3막 · 반격', num: '미션 10', title: '수도',
  dateText: '2032년 3월 20일 05:30', dateShort: '2032.03.20', place: '경인고속도로 · 서인천IC → 신월IC → 국회대로 → 여의도', placeShort: '경인고속도로', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { sky: [0x2a3448, 0x8a8078, 0xa89070], glow: 0xffa060, glowDir: [0, 0.08, -1], fog: 0x8a8680, fogD: 0.0042, hemi: [0xc0c4cc, 0x504a44, 0.85], sun: [0xffc090, 0.9], sunDir: [0.1, 0.3, -1], snow: 0, viewDist: 140, battle: 0.7, flashes: 0.25, flashDir: [0, -1], windSnd: 0.25 },
  loadout: { weapons: ['rifle', 'sniper', 'pistol'], nades: 4 },
  bounds: [-60, GI.bank - 40, 60, 90],
  hitMul: 0.85,
  build(S) { k8Ready();
    buildGyeongin(); G.m10aCol = null; G.m10aPush = null; G.vehWalls = true; G.strictDetour = true; // no hull ever ends up inside a noise wall, pier or building here
    squad(S, [
      { key: 'park', name: '박도현 중위', x: -4, z: 52 }, { key: 'lee', name: '리선우 병장', x: 4, z: 52 },
      { key: 'yoon', name: '윤하린 중사', x: -4, z: 56 }, { key: 'han', name: '한지운 하사', x: 4, z: 56 },
    ]);
  },
  phases: [
    /* 1. 서인천IC → 고속도로 질주 */
    {
      setup(S) { S.player(-8, 44, 0); },
      async run(S) {
        const col = [];
        const add = (type, x, z) => { const v = type === 'k808' ? S.allyBMP(x, z, 0, { k808: true, invuln: true, speed: 0, sam: false, rpg: false }) : new Vehicle('tank', x, z, { team: 'ally', armed: true, invuln: true, speed: 0, reload: 5, range: 170, accurate: true, yieldPeople: false }); v.o.yieldPeople = false; col.push(v); return v; };
        add('tank', -8, 10); const mine = add('k808', -8, 28); add('k808', 8, 18); add('tank', 8, 0); const doomed = add('k808', 8, -16); add('k808', -8, -8); add('tank', -8, 46); add('k808', 8, 40);
        doomed.invuln = false; G.m10aCol = col;
        await S.say('박도현 중위', '인천에서 서울까지 30킬로미터다. 오늘 안에 끝을 본다. 전원 탑승!', { dur: 3.2 });
        // the squad climbs in: 박도현 and 윤하린 with us, 리선우 and 한지운 into the K808 across the road
        giEmbark(S, S.sq.park, mine); giEmbark(S, S.sq.yoon, mine); giEmbark(S, S.sq.lee, col[7]); giEmbark(S, S.sq.han, col[7]);
        S.sayBg('한지운 하사', '서한준, 해치 기관총 잡아라. 매복은 고가 위랑 갓길이다.', { dur: 3 });
        await giBoard(S, mine, [0.45, 2.05, 1.0]);
        for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a && a.alive && hiddenFromView(a.pos)) a.remove(); }
        S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = 2;
        // the column rolls out of 서인천IC; the long drive east is skipped
        for (const v of col) { v.path = [v3(v.pos.x, 0, GI.ramp + 140 + (v.pos.z - 10) * 0.6)]; v.pi = 0; v.speed = 5; } /* all the way to the line at the 신월IC ramps: nobody gets out before it */
        S.obj('경인고속도로 · 서울 방향 출발');
        await S.wait(7);
        await S.fade(1, 1.2); for (const v of col) v.stopped = true;
        for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a && a.alive) a.remove(); }
        // forty minutes on: the whole column really is further down the road (부천 behind us, the IC ahead), and the sun is up
        { const dz = -105 - mine.pos.z; for (const v of col) { v.pos.z += dz; v.m.root.position.copy(v.pos); if (v.syncCol) v.syncCol(); v.cs = 9; } }
        S.env({ exposure: (G.env.exposure ?? 1) * 1.2 });
        await S.black(['40분 후', '경인고속도로 · 부천 통과, 신월IC 3km 전'], 3.4);
        for (const v of col) { v.stopped = false; v.speed = 9; }
        S.fade(0, 1.2); S.missionCard(7.2); // the title six seconds into the drive proper
        await S.radio('박도현 중위', '신월IC 3킬로미터 전. 여기서부턴 놈들 구역이다. 눈 똑바로 떠라!', { dur: 3 });
        S.obj('경인고속도로 돌파 — 매복을 제압하라');
        S.hint('K808 해치 기관총 · 매복조를 하나라도 쓰러뜨리면 후속 차량이 처리해요 · <kbd>3</kbd> 대공미사일', 7);
        G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
        const amb = ambushRun(S, mine, [
          { x: -10, z: -150, y: 7.8, n: 5, w: 10 }, { x: 14.6, z: -235, n: 4, w: 1.4 }, { x: -14.6, z: -300, n: 5, w: 1.4 },
          { x: 8, z: -380, y: 7.8, n: 6, w: 10 }, { x: -14.6, z: -455, n: 4, w: 1.4 }, { x: 14.6, z: -515, n: 5, w: 1.4 },
          { x: 14.6, z: -600, n: 5, w: 1.4 }, { x: -14.6, z: -680, n: 6, w: 1.4 },
        ]);
        S.later(14, () => S.radio('사령부', '고성 상륙부대, 춘천 통과. 동부 축선 순조롭다.', { dur: 3 }));
        S.later(26, () => S.threat('heli', { x: 260, z: -500, path: [[60, 40, -260], [-30, 34, -120], [-60, 40, -300], [40, 38, -420]], line: '공격 헬기! 대공미사일로 잡으십시오!' }));
        S.later(40, () => { if (!doomed.alive) return; const from = doomed.pos.clone().add(v3(-40, 8, -80)); new Proj('missile', from, v3().subVectors(doomed.pos.clone().add(v3(0, 2, 0)), from).normalize().multiplyScalar(80), { team: 'enemy' }); S.later(1.2, () => { if (doomed.alive) { doomed.die(); const x0 = doomed.pos.x, y0 = doomed.yaw, z0 = doomed.pos.z, v0 = doomed.cs || 6; S.tween(1.6, (k) => { doomed.pos.x = lerp(x0, 14.6, k); doomed.pos.z = z0 - v0 * 1.6 * (k - k * k / 2); doomed.yaw = y0 - 0.3 * k; doomed.m.root.position.copy(doomed.pos); doomed.m.root.rotation.y = doomed.yaw; doomed.syncCol(); }, (t) => 1 - (1 - t) * (1 - t)); } /* the driver loses it: the burning hull slews onto the shoulder and stops, clear of the lane */ S.radio('윤하린 중사', '4호차 피격! 대전차미사일입니다!', { dur: 2.4 }); }); });
        await S.until(() => mine.pi >= mine.path.length);
        S.stop(amb); S.stop(regen); G.hitMul = 1;
        await S.until(() => (mine.cs || 0) < 0.4);
        await S.radio('박도현 중위', '신월IC 램프 저지선이다! 전원 하차! 장갑차 끼고 밀고 들어간다!', { dur: 2.8 });
        S.take('k21mg'); await giDismount(S, mine);
        for (const a of aliveEnemies()) if (a.tag.startsWith('amb') && hiddenFromView(a.pos)) a.remove();
      },
    },
    /* 2. 신월IC 램프 앞 하차 → 장갑차 끼고 저지선 앞까지 */
    {
      setup(S) { S.player(-6, GI.ramp + 150, 0); },
      async run(S) {
        // everyone comes out of the back of the vehicles they rode in (a restart from here starts with them already out)
        const col = (G.m10aCol || []).filter((v) => v.alive), byIdx = (i) => G.m10aCol && G.m10aCol[i] && G.m10aCol[i].alive ? G.m10aCol[i] : null;
        const mine = byIdx(1), other = byIdx(7), at = (v, dx, dz) => v ? giRear(v).add(v3(dx, 0, 0)) : v3(dx, 0, GI.ramp + 146 + dz);
        { const p = at(mine, -0.8, 0), q = at(mine, 0.8, 2), r = at(other, -0.8, 1), s = at(other, 0.8, 3);
          squad(S, [{ key: 'park', name: '박도현 중위', x: p.x, z: p.z }, { key: 'yoon', name: '윤하린 중사', x: q.x, z: q.z }, { key: 'lee', name: '리선우 병장', x: r.x, z: r.z }, { key: 'han', name: '한지운 하사', x: s.x, z: s.z }]); }
        const ifv = col.filter((v) => v.type === 'bmp'), inf = [];
        for (let i = 0; i < 12; i++) { const v = ifv.length ? ifv[i % ifv.length] : null, p = v ? giRear(v, 1.2 + (i / ifv.length | 0) * 0.9).add(v3(rand(-0.8, 0.8), 0, 0)) : v3(rand(-12, 12), 0, GI.ramp + 150 + i * 1.5);
          S.later(v ? 0.35 * i : 0, () => { const a = ally(p.x, p.z, { hp: 150 }); a.follow = { leader: S.sq.park, back: 7 + (i >> 1) * 2, side: i % 2 ? 4 : -4 }; inf.push(a); if (v) SFX.metal(p); }); } G.m10aInf = { tok: G.token, inf };
        giDefenders(); // the line at the ramps is manned long before we get there
        // the column's armour goes on in front of us, the last stretch to the line
        const push = S.armorPush([
          { type: 'tank', v: byIdx(3), x: 8, z: GI.ramp + 160, path: [[8.5, GI.ramp + 80], [8, GI.ramp + 40]], speed: 4.5 },
          { type: 'k21', v: byIdx(2), x: 8, z: GI.ramp + 175, path: [[8.5, GI.ramp + 60]], speed: 4.5 },
          { type: 'k21', v: byIdx(7), x: 8, z: GI.ramp + 190, path: [[0.5, GI.xo0 - 14], [-7.5, GI.xo1 + 16], [-8, GI.xo1 - 12], [-8, GI.ramp + 45]], speed: 4.5, rpg: true }, // across through the crossover, swinging wide enough to clear the end of the median
        ], { lead: 18 });
        if (byIdx(7)) giKit(S, byIdx(7), false);
        G.m10aPush = push;
        const pr = S.pressure({ from: [[-22, -826], [22, -826], [-15, -720], [15, -732], [-14, GI.ramp - 20], [14, GI.ramp - 20]], ahead: 30, to: () => [rand(-14, 14), Math.min(P.pos.z - rand(30, 60), GI.ramp + 30)], tag: 'gi', max: 14, every: 1.0, heavy: 0.2 });
        S.later(4, () => S.radio('사령부', '고성 상륙부대, 남양주 진입! 서울 동쪽 퇴로를 막았다!', { dur: 3.2 }));
        S.later(20, () => S.threat('bmp', { x: -8, z: GI.ramp - 60, path: [[-8, GI.ramp + 10], [-13.2, GI.ramp + 40]], line: '적 BMP! 신월IC 램프 쪽에서 나옵니다!' }));
        await S.lead('park', [
          [7, GI.ramp + 105, { run: true, say: ['박도현 중위', '장갑차 뒤에 붙어라! 저지선 앞까지 간다!'], bg: true }],
          [4, GI.ramp + 60, { fight: 'gi', leave: 8, fightMax: 20 }],
        ], { follow: ['lee', 'yoon', 'han'], label: '박도현 중위를 따라 신월IC 램프로', call: '서한준! 빨리 붙어라!' });
        pr.stop();
      },
    },
    /* 3. 신월IC 램프 저지선 — 공습으로 돌파 */
    {
      setup(S) { S.player(4, GI.ramp + 56, 0); },
      async run(S) {
        squad(S, [{ key: 'park', name: '박도현 중위', x: 0, z: GI.ramp + 60 }, { key: 'lee', name: '리선우 병장', x: -3, z: GI.ramp + 62 }, { key: 'yoon', name: '윤하린 중사', x: 3, z: GI.ramp + 62 }, { key: 'han', name: '한지운 하사', x: 6, z: GI.ramp + 63 }]);
        G.armorHold = true; G.strikeMode = 'air'; S.give('desig');
        const D = giDefenders(), tanks = D.tanks, nests = D.nests, nestMen = D.nestMen; for (const v of tanks) v.invuln = false;
        giAptDefenders(); // the apartments past the IC fill up now, out of sight 200 m on
        /* the infantry who came off the IFVs with us split: five of them go up the left carriageway as their own section, pinned
           at the barrier line until the buried tanks are gone, then over it at the same time as us (a restart makes them there) */
        { const pool = G.m10aInf && G.m10aInf.tok === G.token ? G.m10aInf.inf.filter((a) => a.alive).slice(0, 5) : [];
          const T = allyTeam(S, 5, -9, GI.ramp + 66, [[-9, GI.ramp + 44, { w: 6 }], [-9.5, GI.ramp + 26, { w: 6, gate: () => tanks.every((v) => !v.alive) }], [-10, GI.ramp + 6, { w: 7 }], [-10, GI.ramp - 16, { w: 7 }], [-8.5, GI.ramp - 42, { w: 6 }]], { men: pool, lead: 34, acc: 1.8, hp: 150 });
          G.m10aTeam = { tok: G.token, men: T.men }; }
        const pr = S.pressure({ from: [[-22, GI.nb - 8], [22, GI.nb - 8], [-41, GI.ramp - 140], [41, GI.ramp - 140], [-12, GI.nb + 30], [12, GI.nb + 30]], ahead: 25, to: () => [rand(-15, 15), GI.ramp - rand(5, 30)], tag: 'ramp', max: 16, every: 1.1, heavy: 0.25 });
        await S.say('박도현 중위', '램프 위에 전차 둘이 묻혀 있다! 서한준, 표적지시기! 공군 불러라!', { dur: 3 });
        S.hint('<kbd>4</kbd> 표적지시기 · 조준 후 <kbd>좌클릭</kbd> 공습 요청', 6);
        S.obj('표적지시기로 램프 위 전차 공습 (0/2)');
        const mk = S.every(0.25, () => { const t = tanks.find((v) => v.alive); G.objPos = t ? t.pos.clone().add(v3(0, 3, 0)) : null; S.obj(`표적지시기로 램프 위 전차 공습 (${tanks.filter((v) => !v.alive).length}/2)`); });
        await S.until(() => tanks.every((v) => !v.alive));
        S.stop(mk);
        S.radio('항공 통제', '램프 진지 일대, 한 번 더 쓸어준다. 머리 숙여라.', { dur: 2.6 });
        jetPass([-600, 90, GI.ramp - 10], [600, 100, GI.ramp - 10], { speed: 280, bombs: nests.map(([x, z]) => [x, z]), noPlayer: true, src: PT, dmg: 600 });
        await S.wait(3.5);
        for (const a of nestMen) if (a.alive) a.hurt(9999, PT);
        await S.say('박도현 중위', '전차 날아갔다! 저지선 돌파! 전원 돌격!', { dur: 2.4 });
        G.armorHold = false;
        await S.lead('park', [[8, GI.ramp + 20, { run: true }], [8, GI.ramp + 6, { fight: 'ramp', leave: 8, crouch: true, fightMax: 12 }], [8, GI.ramp - 12, { run: true }], [5, GI.ramp - 40, { run: true }]], { follow: ['lee', 'yoon', 'han'], label: '신월IC 저지선 돌파', call: '서한준! 돌격이다!' });
        pr.stop();
        { const t0 = G.time; await S.until(() => aliveEnemies('ramp').length <= 4 || G.time - t0 > 12); for (const a of aliveEnemies('ramp')) if (hiddenFromView(a.pos)) a.remove(); }
        G.strikeMode = null;
      },
    },
    /* 4. 신월IC — 아파트 시가전 */
    {
      setup(S) { S.player(0, GI.ramp - 50, 0); },
      async run(S) {
        squad(S, [{ key: 'park', name: '박도현 중위', x: 2, z: GI.ramp - 54 }, { key: 'lee', name: '리선우 병장', x: -2, z: GI.ramp - 52 }, { key: 'yoon', name: '윤하린 중사', x: 4, z: GI.ramp - 51 }, { key: 'han', name: '한지운 하사', x: 0, z: GI.ramp - 49 }]);
        // the same armour drives on through the gaps in the barrier line (a restart brings it up from behind us, out of sight)
        const pv = (G.m10aPush || []).filter((v) => v.alive), side = { r: pv.filter((v) => v.pos.x >= 0), l: pv.filter((v) => v.pos.x < 0) };
        /* the slots below are two on the right carriageway and one on the left: each is filled by a vehicle already on that side, so nothing
           is sent diagonally across the end of the median (a spare on the wrong side is left where it is) */
        const pick3 = (i) => { const pool = i === 2 ? side.l : side.r; if (!pool.length) return null; let k = pool.findIndex((v) => (i === 0) === (v.type === 'tank')); if (k < 0) k = 0; return pool.splice(k, 1)[0]; }; /* the tank slot takes the tank if it is on that side */
        const push = S.armorPush([
          { type: 'tank', v: pick3(0), x: 8, z: GI.ramp + 60, path: [[8, GI.ramp + 20], [8, GI.ramp - 20], [8, GI.apt0 - 100], [8, GI.bank + 60]], speed: 5 }, // each stays on its own carriageway: nobody drives over the median
          { type: 'k21', v: pick3(1), x: 8, z: GI.ramp + 80, path: [[9, GI.ramp + 30], [8, GI.ramp - 20], [8, GI.apt0 - 120], [8, GI.bank + 80]], speed: 5, rpg: true, sam: true },
          { type: 'k21', v: pick3(2), x: -8, z: GI.ramp + 84, path: [[-8, GI.ramp + 24], [-8, GI.ramp - 30], [-8, GI.apt0 - 80], [-8, GI.bank + 70]], speed: 5 },
        ], { lead: 18 });
        G.m10aPush = push;
        giAptDefenders();
        /* that section keeps going up the left carriageway beside us, clearing the near blocks' windows with us (a restart makes it) */
        { const old = G.m10aTeam && G.m10aTeam.tok === G.token ? G.m10aTeam.men.filter((a) => a.alive) : [];
          const T = allyTeam(S, 5, -9, GI.ramp - 46, [[-10, GI.apt0 - 20, { w: 6 }], [-11, GI.apt0 - 70, { w: 7 }], [-10, GI.apt0 - 120, { w: 7 }], [-11, GI.apt0 - 180, { w: 7 }], [-10, GI.apt0 - 240, { w: 7 }], [-9, GI.apt0 - 290, { w: 6 }], [-8, GI.bank + 30, { w: 6 }]], { men: old, lead: 40, acc: 1.8, hp: 150 });
          G.m10aTeam = { tok: G.token, men: T.men }; }
        const pr = S.pressure({ from: [[-12, GI.apt0 - 150], [12, GI.apt0 - 200], [-12, GI.apt0 - 300], [12, GI.apt0 - 340], [-22, -1304], [22, -1304]], ahead: 30, to: () => [rand(-14, 14), P.pos.z - rand(40, 80)], tag: 'apt', max: 14, every: 1.0, heavy: 0.2 });
        await S.say('윤하린 중사', '아파트 창문에 저격수! 높은 층입니다!', { dur: 2.4 });
        S.hint('<kbd>2</kbd> K-S01 저격총으로 창가 저격수를 노리세요', 5);
        S.later(8, () => S.radio('UN군 사령부', 'UN군 선두, 수원 통과. 서울 남쪽으로 북상 중이다.', { dur: 3 }));
        S.later(30, () => S.radio('해병 2연대', '김포공항 확보! 활주로 장악했다!', { dur: 3 }));
        S.later(22, () => S.threat('bmp', { x: 70, z: GI.gapZ, path: [[24, GI.gapZ], [14, GI.gapZ - 12]], line: '오른쪽 옆길! 적 BMP 매복입니다!' }));
        await S.lead('park', [
          [6, GI.apt0 - 20, { run: true, say: ['박도현 중위', '신월IC다! 속도 늦추지 마라!'], bg: true }],
          [8, GI.apt0 - 110, { fight: 'apt', leave: 10, crouch: true, fightMax: 15 }], [6, GI.apt0 - 220, { run: true }],
          [8, GI.apt0 - 290, { fight: 'apt', leave: 5, fightMax: 15 }], [4, GI.bank + 30, { run: true }], [2, GI.bank + 14, { run: true }],
        ], { follow: ['lee', 'yoon', 'han'], label: '박도현 중위를 따라 신월IC 돌파', call: '서한준! 뒤처지지 마라!' });
        pr.stop();
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos)) a.remove(); else { a.hold = true; a.goTo = null; } // stragglers in sight stay where they are: nobody runs after the column
        await S.say('박도현 중위', '신월IC 확보! 고속도로는 여기까지다. 국회대로 타고 여의도까지 밀고 간다! 전원 탑승!', { dur: 3.4 });
      },
    },
    /* 4b. 국회대로 방음터널: 공세 → 포격 붕괴·매몰 → 해치 탈출 → 포복 → 출구 사투 → 반격 → 기동수색중대 K808 인계 */
    {
      setup(S) { S.player(2, GI.bank + 14, 0); },
      async run(S) {
        P.bounds = null; G.armorFree = true; G.m10aTun = null;
        const L = giLen(), lane = (lat, z0, zEnd) => { const pts = []; for (let d = Math.max(10, GI.bank - z0 + 6); GI.bank - d > zEnd; d += 12) pts.push(giAt(d, lat)); pts.push(v3(lat, 0, zEnd)); return pts; };
        // the IC armour: two K2s to lead; the K21s and the follow-on K808 element behind
        const prev = (G.m10aPush || []).filter((v) => v.alive), tanks = prev.filter((v) => v.type === 'tank');
        while (tanks.length < 2) { const lat = tanks.length ? -8 : 8; tanks.push(new Vehicle('tank', lat, GI.bank + 140 + tanks.length * 20, { team: 'ally', armed: true, invuln: true, speed: 0, reload: 5, range: 170, accurate: true, yieldPeople: false })); }
        const k21s = prev.filter((v) => v.type !== 'tank');
        for (const a of G.actors) if (a.alive && a.team === 'ally' && !Object.values(S.sq).includes(a)) S.route(a, [[Math.sign(a.pos.x || 1) * rand(14.2, 16.2), a.pos.z + rand(-2, 2)]]);
        const slots = [[-8, 30], [8, 22], [-8, 48], [8, 40]], arr = slots.map(([lat, dz], i) => { const v = S.allyBMP(lat, GI.bank + 250 + i * 22, 0, { k808: true, invuln: true, speed: 11, sam: false, rpg: false, path: [[lat, GI.bank + 90], [lat, GI.bank + dz]] }); v.o.yieldPeople = true; giArrivalFX(v); return v; });
        const mine = arr[0], jump = G.m10aJump; G.m10aJump = false;
        if (jump) { /* admin jump: already aboard, the whole column moved up to just short of the tunnel's mouth */
          G.giTunJumped = G.token; const dz = -1600 - mine.pos.z;
          for (const v of [...arr, ...k21s, ...tanks]) { const ddz = v.type === 'tank' ? -1650 - v.pos.z : dz; v.pos.z += ddz; if (v.path) v.path = v.path.map((p) => v3(p.x, p.y, p.z + ddz)); v.pi = v.path ? v.path.length : 0; v.m.root.position.copy(v.pos); if (v.syncCol) v.syncCol(); }
          for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
          P.ride = { obj: mine.m.root, off: [0.45, 2.05, 1.0] }; P.yaw = mine.yaw; P.pitch = -0.05; P.noFire = false;
        } else {
        S.radio('사령부', '후속 제대 신월IC 도착. 탑승 차량 접근 중.', { dur: 2.8 }); S.obj('후속 K808 제대 대기');
        { const t0 = G.time; await S.until(() => arr.every((v) => v.pi >= v.path.length && (v.cs || 0) < 0.3) || G.time - t0 > 40); }
        for (const k of ['park', 'yoon']) giEmbark(S, S.sq[k], mine); for (const k of ['lee', 'han']) giEmbark(S, S.sq[k], arr[1]);
        await giBoard(S, mine, [0.45, 2.05, 1.0]); }
        S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = Math.max(P.ammo.sam.res, 2);
        for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a) a.remove(); }
        // the push: the K2s go first and hard, everything else behind; their outer line breaks in front of us
        tanks.forEach((v, i) => { const lat = v.pos.x < 0 ? -4 : i ? 11 : 4; /* each stays in its own carriageway: never over the median */ v.path = lane(lat, v.pos.z - 6, -1790 - i * 10); /* both in the right carriageway: the left is left clear for the slip road */ v.pi = 0; v.speed = 10; v.stopped = false; v.o.noDetour = true; });
        [...arr, ...k21s].sort((a, b) => b.pos.z - a.pos.z).forEach((v) => { const lat = v.pos.x < 0 ? -8 : 8; v.path = lane(lat, v.pos.z - 6, -1760); v.pi = 0; v.speed = 9; v.stopped = false; v.o.noDetour = true; v.o.yieldPeople = false; });
        S.obj('국회대로 진격'); G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
        for (let i = 0; i < 6; i++) S.later(3 + i * 1.6, () => { const p = v3(pick([-1, 1]) * rand(22, 40), 1, GI.bank - rand(60, 200)); explode(p, { noPlayer: true, size: 3, dmg: 0, vdmg: 0 }); }); // their forward posts going up under the K2s' guns
        S.later(9, () => S.radio('박도현 중위', '적 1차 방어선 붕괴 확인. 전 제대 진격 속도 유지, 그대로 밀고 들어간다.', { dur: 3.4 }));
        // the tunnel: the K2s are through, we are almost at its mouth, and their guns come down on it
        await S.until(() => mine.pos.z < -1684);
        for (const v of [...arr, ...k21s]) { v.stopped = true; v.speed = 0; v.cs = 0; v.path = [v.pos.clone()]; v.pi = 1; }
        const under = [...arr, ...k21s, ...tanks].filter((v) => v.pos.z < -1536 && v.pos.z > GT.z1 - 3); /* the K2s too, if they had not got clear of it */
        for (const v of tanks) if (under.includes(v)) { v.stopped = true; v.speed = 0; v.cs = 0; v.path = [v.pos.clone()]; v.pi = 1; }
        for (const v of [...arr, ...k21s]) if (!under.includes(v)) { v.armed = false; if (v.snd) { v.snd.stop(); v.snd = null; } v.sndKind = null; }
        for (let i = 0; i < 10; i++) S.later(i * 0.18, () => { const p = v3(rand(-15, 15), GT.wall + GT.rise + rand(-1, 2), rand(-1560, -1700)); explode(p, { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); flashLight(p, 0xffa050, 120, 160, 0.3); });
        /* no cut: we are in the hatch when it hits. A bang right overhead, the roof above us comes down first and the rest of the
           tunnel folds in behind; slabs and ribs come straight down on top of us, and we are knocked half out under them:
           the picture swims and dims and comes back with the ears ringing, and he comes round with a groan */
        { const top = v3(mine.pos.x + 3, GT.wall + GT.rise, mine.pos.z - 10); explode(top, { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); flashLight(top, 0xffb060, 120, 120, 0.3); SFX.explosion(top, 3); }
        G.shake += 2.2; giTunnelCollapse(S, -1540, GT.z1, mine.pos.z, under); handsSet('brace'); S.tween(0.9, (k) => { HANDS.k = k; });
        { const over = G.giTun.bays.filter((b) => Math.abs(b.z - mine.pos.z) < 9), t0 = G.time; P.pitch = Math.max(P.pitch, 0.35); /* eyes go up to the bang */
          // what comes down on us: slabs of panel and a bent rib dropping out of the roof right onto the hatch, the last one into our face
          const heapM = mat('gtpaneD', { color: 0x8d8f8a, rough: 0.7, metal: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide }), ribM = mat('gtrib', { color: 0x2f5f90, rough: 0.6, metal: 0.4 }), cp = camera.position.clone(), fw = v3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)), rt = v3(-fw.z, 0, fw.x);
          [[1.6, -1.2, 0.1, 0, 2.6, 0.12, 1.8, heapM], [2.2, 1.4, -0.3, 0.12, 3.2, 0.12, 2.2, heapM], [1.2, 0.3, 0.05, 0.28, 0.2, 0.2, 4.2, ribM], [0.75, -0.2, 0.35, 0.5, 2.4, 0.1, 1.6, heapM]].forEach(([f, r, endY, dl, w, h, d, m]) => S.later(dl, () => {
            const msh = new THREE.Mesh(boxGeo(w, h, d), m), end = cp.clone().addScaledVector(fw, f).addScaledVector(rt, r); end.y += endY; msh.position.copy(end).add(v3(0, 7, 0)); msh.rotation.set(rand(-0.6, 0.6), P.yaw + rand(-0.5, 0.5), rand(-0.6, 0.6)); G.world.add(msh); let t = 0;
            G.updaters.push((dt) => { t += dt; const e = Math.min(1, t * t * 3.4); msh.position.y = end.y + 7 * (1 - e); if (e >= 1) { G.shake += 0.6; SFX.metal(end); FX.dust(end, 4, [0.55, 0.52, 0.48], 0.8); return true; } }); }));
          await S.until(() => over.every((b) => b.down) || G.time - t0 > 1.8); }
        // the blow: the view swims, dims and comes back, the ears ring and the sound goes thin; slumped down into the hatch
        G.shake += 1.8; SFX.metal(mine.pos.clone().add(v3(0, 3, 0))); handsSet(null); P.locked = true; P.noFire = true;
        const env0 = Object.assign({}, G.env); S.env({ fogD: 0.012, fog: 0x8a8174, exposure: (env0.exposure ?? 1) * 0.55 }); /* the air full of dust, the light cut off by the wreck on top of us */
        S.fade(0.68, 0.12); S.blur(9, 0.2); SFX.ring(7); G.ringT = 6;
        /* the blow knocks us down through the hatch into the hull: a drop, and we are flat on the compartment floor looking up at the roof
           caving in, the hatch slammed shut and buried, the dome light hanging and sparking, a slab of the tunnel through the left side */
        const hull = mine.m, ins = hull.inside; S.take('k21mg'); P.hideVM = true; /* torn off the gun as we go down */ if (ins) { ins.visible = true; k808Hatch(mine, false, 0.15); giHullWreck(mine); }
        { const o0 = P.ride.off.slice(), fall = [0.25, 0.62, 1.35]; P.prone = 0; S.tween(0.45, (k) => { for (let j = 0; j < 3; j++) P.ride.off[j] = lerp(o0[j], fall[j], k * k); P.prone = k; }, (k) => k).then(() => { G.shake += 1.2; SFX.impact(P.pos.clone()); SFX.metal(P.pos.clone()); }); }
        { const y0 = P.yaw, p0 = P.pitch, yT = mine.yaw + 0.4; let t = 0; const daze = (dt) => { t += dt; const k = Math.min(1, t / 5), w = (1 - k) * 0.09;
            P.yaw = y0 + angDiff(y0, yT) * smooth(k) + Math.sin(t * 1.3) * w; P.pitch = lerp(p0, 1.05, smooth(k)) + Math.sin(t * 0.9 + 1) * w * 0.7; if (t >= 5) return true; }; G.updaters.push(daze); }
        await S.wait(1.1); S.fade(0.3, 0.9); await S.wait(1.0); S.fade(0.6, 0.8); S.blur(6, 1.5); await S.wait(0.9);
        S.fade(0.2, 1.1); S.blur(3, 1.5); await S.say('서한준 이병', '으...', { dur: 1.8 });
        S.fade(0, 1.4); S.blur(0, 2.2); await S.wait(1.0);
        await S.say('박도현 중위', '콜록... 콜록... 전원 살아있나?! 해치 막혔다, 옆구리 뚫린 데로 기어 나와!', { dur: 3.6 }); /* from outside, through the hole */
        const names = { park: '박도현 중위', lee: '리선우 병장', yoon: '윤하린 중사', han: '한지운 하사' };
        for (const k of ['park', 'han', 'yoon', 'lee']) { const a = S.sq[k]; if (a) a.remove(); }
        G.tunStep = 'crawl'; const crawl = giCrawlers(S, names, true); /* our four are already down there in the gap, coughing, getting their breath: they wait for the order */
        /* out through the hole: roll over, eyes on the light coming in at the torn side, and drag ourselves on the forearms under the
           wrecked bench and out through the gap in the hull plating, down onto the road under the slabs, where the gap begins */
        P.hideVM = false; P.locked = true; handsSet('crawl'); P.crouchOn = true;
        { const yw0 = P.yaw, pt0 = P.pitch; await S.tween(1.2, (k) => { P.yaw = yw0 + angDiff(yw0, mine.yaw + Math.PI / 2) * smooth(k); P.pitch = lerp(pt0, -0.08, smooth(k)); }); }
        { const root = hull.root, to = root.worldToLocal(v3(GT.crawl[0][0], G.groundAt(GT.crawl[0][0], GT.crawl[0][1]), GT.crawl[0][1])), way = [P.ride.off.slice(), [-0.6, 0.62, 1.9], [-1.12, 0.64, 2.05], [-1.7, (0.64 + to.y) / 2, 2.05], [to.x, to.y, to.z]];
          await S.tween(4.2, (k) => { HANDS.k = (k * 6) % 1; const f = k * (way.length - 1), i = Math.min(way.length - 2, Math.floor(f)), t = smooth(f - i); for (let jj = 0; jj < 3; jj++) P.ride.off[jj] = lerp(way[i][jj], way[i + 1][jj], t); P.yaw = mine.yaw + Math.PI / 2 - smooth(Math.max(0, (k - 0.6) / 0.4)) * (Math.PI / 2 - Math.atan2(-(GT.crawl[1][0] - GT.crawl[0][0]), -(GT.crawl[1][1] - GT.crawl[0][1])) + mine.yaw); if (Math.random() < 0.05) SFX.metal(P.pos.clone()); }, (k) => k); }
        if (ins) ins.visible = false; S.later(0.2, () => { if (hull.giWreck) hull.giWreck(); });
        P.ride = null; P.locked = false; P.prone = 1; P.speedMul = 0; handsSet(null);
        for (let i = 0; i < 24; i++) particle({ x: P.pos.x + rand(-3, 3), y: rand(0.3, 2), z: P.pos.z + rand(0.5, 4), vx: rand(-0.5, 0.5), vy: rand(0, 0.6), vz: rand(-0.5, 0.5), life: rand(4, 7), size: 0.8, size1: 2.6, alpha: 0.25, color: [0.55, 0.52, 0.48], drag: 1 });

        SFX.radio(); await S.radio('수도방위사령부', '치직-... 선봉 제대... 치직-... 방음터널 구역 피탄... 2차 포격 경보... 치직-...!', { dur: 4 });
        await S.say('박도현 중위', '철골 때문에 무전 안 터진다. 왼쪽 벽 밑에 틈 있다, 낮은 포복으로 빠져나간다!', { dur: 3.8 });
        // the crawl: flat on the forearms in the gap under the shells leaning on the left wall, out towards the light
        P.crouchOn = true; P.speedMul = 0.24; P.noSprint = true; P.noFire = true; handsSet('crawl'); crawl.go();
        // no light down here: only the dust, hanging and drifting, the wreckage settling and ticking overhead
        S.env({ exposure: (env0.exposure ?? 1) * 0.42, fogD: 0.03, fog: 0x5e5850 });
        const dust = S.every(0.2, () => { for (let i = 0; i < 6; i++) particle({ x: P.pos.x + rand(-2.5, 2.5), y: rand(0.05, 0.9), z: P.pos.z + rand(-3.5, 1), vx: rand(-0.25, 0.25), vy: rand(-0.05, 0.12), vz: rand(-0.25, 0.25), life: rand(2.5, 4.5), size: rand(0.3, 0.7), size1: rand(1, 2), alpha: 0.28, color: [0.5, 0.47, 0.43], drag: 0.6 });
          if (Math.random() < 0.06) { G.shake += 0.06; SFX.metal(P.pos.clone().add(v3(rand(-2, 2), 1.2, rand(-3, 0)))); for (let i = 0; i < 12; i++) particle({ x: P.pos.x + rand(-1, 1), y: 0.85, z: P.pos.z + rand(-2, 0), vy: rand(-1.5, -0.4), life: 1.4, size: 0.04, color: [0.45, 0.42, 0.38], grav: 6 }); } });
        /* meanwhile, out past the mouth (out of sight from in here): the two K2s where they made their stand, left and right of the road
           ahead of the hole, 2호차 with a track blown off and burning; their armour and infantry up the road towards the bend; a gunship */
        const k2s = tanks.filter((v) => !under.includes(v) && v.alive); while (k2s.length < 2) k2s.push(new Vehicle('tank', 0, -1760, { team: 'ally', armed: true, invuln: true, speed: 0, reload: 6, range: 330, yieldPeople: false })); /* the pair that got clear of the tunnel (or the next two up, out there already) */
        const k2a = k2s[0], k2b = k2s[1];
        for (const v of [...arr, ...k21s]) if (!under.includes(v) && v.pos.z < GT.z1) v.remove(); /* anything of ours that got out ahead (it would sit in the edge of the wreck) is gone while we are down in the hole */
        [[k2a, -15.6, -1740, 0.55], [k2b, 3.0, -1746, -0.74]].forEach(/* close in front of the hole, slewed round 35-45 degrees where they stopped to fight */ ([v, x, z, yw]) => { v.pos.set(x, G.groundAt(x, z), z); v.yaw = yw; v.path = [v.pos.clone()]; v.pi = 1; v.speed = 0; v.cs = 0; v.stopped = true; v.invuln = true; v.armed = true; v.o.range = 330; v.o.reload = v === k2b ? 8 : 5.5; v.o.accurate = false; v.m.root.position.copy(v.pos); v.m.root.rotation.y = yw; if (v.syncCol) v.syncCol(); });
        { const tr = MT.burnt(), wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10); /* 2호차: the right track blown off and lying out behind it in a curl, a road wheel off; burning on the engine deck */
          for (let i = 0; i < 16; i++) { const t = i / 15, x = k2b.pos.x + 1.8 + Math.sin(t * 2.6) * 1.6, z = k2b.pos.z + 2.2 + t * 6.5; addMesh(boxGeo(0.62, 0.09, 0.42), tr, x, 0.06 + Math.max(0, Math.sin(t * 9)) * 0.08, z, { rot: [rand(-0.15, 0.15), t * 1.4 + rand(-0.2, 0.2), rand(-0.15, 0.15)], dynamic: true }); }
          addMesh(wheel, tr, k2b.pos.x + 3.0, 0.42, k2b.pos.z + 5.2, { rot: [0.3, 0.6, Math.PI / 2 - 0.4], dynamic: true }); addMesh(wheel, tr, k2b.pos.x + 1.4, 0.17, k2b.pos.z + 8.6, { rot: [Math.PI / 2, 0, 0.2], dynamic: true });
          addEmitter(k2b.pos.clone().add(v3(0.3, 2.0, 1.6)), 'smoke', 1.4, 3); addEmitter(k2b.pos.clone().add(v3(0.6, 1.65, 1.8)), 'fire', 0.7, 10); }
        const foes = [[-16.1, -1846, 0.04], [16.1, -1880, -0.03], [-16.0, -1897, -0.02], [16.1, -1830, 0.05]] /* tight on the shoulders (any further in and their wrecks stop the column after us), staggered, barely slewed so the hulls clear the noise walls */.map(([x, z, a]) => /* staggered up both shoulders, each slewed its own way; never in the lanes (their wrecks would block the column after us) */ new Vehicle('tank', x, z, { yaw: Math.PI + a, path: [[x, z + 3]], speed: 1.0, reload: rand(6, 9), hp: 4000, invuln: true, armed: true, range: 320, target: 'veh' }));
        for (const [x, z, r] of [[-13.6, -1870, 0.2], [13.6, -1890, -0.2], [-13.6, -1910, 2.95], [13.6, -1920, 2.95]] /* on the shoulders: a car is life-size, and its box must stay out of the way of the column after us */) carProp(x, z, r, 0x4a5560, true, Math.random() < 0.5);
        for (const [x, z] of [[-13.8, -1884], [13.9, -1858], [-14.2, -1918]]) sandbags(x, z, 3.4, Math.PI / 2);
        for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = rand(-1855, -1935); enemy(i % 5 === 4 ? s * rand(0.8, 1.6) : s * rand(11.6, 15.2), z, { tag: 'tz', view: 150, crouch: Math.random() < 0.6, hold: true, kind: Math.random() < 0.25 ? 'heavy' : 'rifle' }); }
        const heli = new Vehicle('aheli', 60, -1990, { y: 40, armed: true, target: 'veh', hp: 99999 }); heli.invuln = true; heli.stopped = true;
        const hv = { to: v3(14, 26, -1858), look: v3(0, 0, -1745), sp: 14 }; /* flown by hand: it goes where we tell it, nose on what we tell it */
        G.updaters.push((dt) => { if (!heli.alive || hv.off) return true; const d = v3().subVectors(hv.to, heli.pos), L = d.length(); if (L > 0.3) heli.pos.addScaledVector(d, Math.min(1, hv.sp * dt / L)); heli.pos.y += Math.sin(G.time * 1.3) * 0.01;
          const want = Math.atan2(-(hv.look.x - heli.pos.x), -(hv.look.z - heli.pos.z)); heli.yaw += angDiff(heli.yaw, want) * Math.min(1, dt * 1.5); heli.m.root.position.copy(heli.pos); heli.m.root.rotation.y = heli.yaw; });
        /* two more of their gunships working over the road ahead, each on its own lazy circuit, nose round onto us now and then */
        const escorts = [[-26, 34, -1886, 22, 0.35, 0], [32, 42, -1924, 28, -0.27, 2.1]].map(([cx, cy, cz, r, w, ph]) => { const v = new Vehicle('aheli', cx + r, cz, { y: cy, armed: true, target: 'veh', hp: 99999 }); v.invuln = true; v.stopped = true; const o = { v, cx, cy, cz, r, w, ph, on: true };
          G.updaters.push((dt) => { if (!v.alive || !o.on) return true; o.ph += o.w * dt; const x = o.cx + Math.cos(o.ph) * o.r, z = o.cz + Math.sin(o.ph) * o.r * 0.7, y = o.cy + Math.sin(o.ph * 1.7) * 3, want = Math.atan2(-(x - v.pos.x), -(z - v.pos.z));
            v.pos.set(x, y, z); v.yaw += angDiff(v.yaw, want) * Math.min(1, dt * 2); v.m.root.position.copy(v.pos); v.m.root.rotation.set(0, v.yaw, Math.sign(o.w) * 0.18); }); return o; });
        await S.reach(GT.crawl[GT.crawl.length - 1], 1.8, '잔해 틈으로 기어 나가라');
        // out at the mouth: still flat on the ground, and that is where we stay while it plays out in front of us
        G.tunStep = 'exit'; crawl.finish(); S.stop(dust); handsSet(null); P.speedMul = 0; P.noFire = false;
        S.env({ exposure: env0.exposure, fogD: env0.fogD * 1.8, fog: env0.fog }); S.later(5, () => S.env({ fogD: env0.fogD }));
        { const y0 = P.yaw, p0 = P.pitch; S.tween(1.4, (k) => { P.yaw = y0 + angDiff(y0, -0.42) * k; /* the short way round: a yaw that had wound past a full turn spun the view right round */ P.pitch = lerp(p0, 0.06, k); }); } /* eyes on the two K2s, 1호차 to the left of us, 2호차 to the right, their armour beyond */
        S.obj('엎드린 채 대기');
        await S.wait(1.0);
        await S.say('박도현 중위', '머리 들지 마. 그대로 엎드려.', { dur: 2.2 });
        SFX.radio(); S.radio('K2 2호차', '2호차, 궤도 이탈. 기동 불가. 현 위치에서 사격 계속한다.', { dur: 3.4 });
        await S.wait(3.4);
        await S.say('윤하린 중사', '전방 적 전차 넷, 보병 다수. 우리 K2 두 대 교전 중입니다.', { dur: 3 });
        // their gunship comes in over the road and puts two missiles into 1호차
        hv.to.set(-3, 21, -1806); hv.look.copy(k2a.pos); hv.sp = 22;
        await S.say('한지운 하사', '12시, 적 공격헬기!', { dur: 1.8 });
        { const t0 = G.time; await S.until(() => heli.pos.distanceTo(hv.to) < 6 || G.time - t0 > 7); }
        { const ms = [-1, 1].map((sd, i) => new Promise((res) => S.later(i * 0.45, () => { const fw = v3(-Math.sin(heli.yaw), 0, -Math.cos(heli.yaw)), from = heli.pos.clone().add(v3(Math.cos(heli.yaw) * sd * 1.6, -1.2, -Math.sin(heli.yaw) * sd * 1.6));
            const pr = new Proj('missile', from, fw.multiplyScalar(70).add(v3(0, -8, 0)), { team: 'enemy', guide: () => k2a.pos.clone().add(v3(0, 1.4, 0)), turn: 5, accel: 160, vmax: 300, life: 5, noPlayer: true }); SFX.shot('cannon', from);
            S.until(() => !pr.alive || pr.pos.distanceTo(k2a.pos) < 4).then(res); })));
          await ms[0]; explode(k2a.pos.clone().add(v3(0, 1.6, 0)), { noPlayer: true, size: 3, dmg: 0, vdmg: 0 }); G.shake += 0.3; await ms[1]; }
        k2a.invuln = false; k2a.die(); explode(k2a.pos.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 6, radius: 8, dmg: 0, vdmg: 0 }); flashLight(k2a.pos.clone().add(v3(0, 3, 0)), 0xffa040, 160, 90, 0.5); SFX.explosion(k2a.pos, 3.5); G.shake += 0.8;
        addEmitter(k2a.pos.clone().add(v3(0, 2.6, 0)), 'smoke', 2.4, 3.4);
        G.tunStep = 'k2a'; await S.say('박도현 중위', '1호차 피격!', { dur: 1.6 });
        SFX.radio(); S.radio('K2 2호차', '1호차 응답 없음. 2호차 단독 교전 중. 잔여 탄 여섯 발.', { dur: 3.4 });
        // it sideslips away over their tanks to line up on 2호차
        const prey = foes[3]; hv.to.set(-3, 10, -1757); hv.look.copy(k2b.pos); hv.sp = 12; /* it slides in close and low, right in the middle of the picture between our two K2s and their line: the centre of the shot */
        await S.wait(5.5);
        // out of nowhere, from behind us over the wreck of the tunnel: a missile, gone over our heads and into its tail boom
        { const tail = () => heli.pos.clone().add(v3(Math.sin(heli.yaw) * 6.5, 0.4, Math.cos(heli.yaw) * 6.5)), pr = new Proj('missile', v3(-30, 70, -1560), v3(10, -14, -160), { team: 'ally', guide: tail, turn: 7, accel: 260, vmax: 520, life: 6, noPlayer: true });
          await S.until(() => !pr.alive || pr.pos.distanceTo(tail()) < 5); }
        /* the tail rotor goes: it spins down on its own torque, across the road and straight onto their tank below; both go up together */
        hv.off = true; explode(heli.pos.clone().add(v3(Math.sin(heli.yaw) * 6.5, 0.4, Math.cos(heli.yaw) * 6.5)), { noPlayer: true, size: 2.4, dmg: 0, vdmg: 0 }); SFX.explosion(heli.pos, 2);
        heli.m.root.userData.noGuard = true; /* its crash onto the tank is meant to hit */
        const crashed = new Promise((res) => { const p0 = heli.pos.clone(), end = prey.pos.clone().add(v3(0, 2.4, 0)), T = 3.2; let t = 0, spin = 0;
          G.updaters.push((dt) => { t += dt; const k = Math.min(1, t / T); spin += dt * (3.5 + t * 3.2); heli.yaw += dt * (3.5 + t * 3.2);
            heli.pos.set(lerp(p0.x, end.x, smooth(k)) + Math.sin(spin * 0.5) * (1 - k) * 3, lerp(p0.y, end.y, k * k), lerp(p0.z, end.z, smooth(k)) + Math.cos(spin * 0.5) * (1 - k) * 3);
            heli.m.root.position.copy(heli.pos); heli.m.root.rotation.set(Math.sin(spin) * 0.25, heli.yaw, 0.35 + Math.cos(spin) * 0.15);
            particle({ x: heli.pos.x, y: heli.pos.y + 0.5, z: heli.pos.z, vy: 1, life: 3, size: 2, size1: 7, alpha: 0.7, color: [0.1, 0.09, 0.08] });
            if (k >= 1) { heli.invuln = false; heli.die(); heli.falling = false; prey.invuln = false; prey.die(); const at = prey.pos.clone().add(v3(0, 2, 0));
              explode(at, { noPlayer: true, size: 8, radius: 10, dmg: 0, vdmg: 0 }); flashLight(at.clone().add(v3(0, 4, 0)), 0xffa040, 220, 140, 0.6); SFX.explosion(at, 4); G.shake += 0.9;
              S.later(0.45, () => { explode(at.clone().add(v3(1.5, 1, -1)), { noPlayer: true, size: 5, dmg: 0, vdmg: 0 }); SFX.explosion(at, 2.5); }); addEmitter(at.clone().add(v3(0, 1, 0)), 'fire', 1.6, 22); addEmitter(at.clone().add(v3(0, 3, 0)), 'smoke', 2.8, 4);
              G.tunStep = 'crash'; res(); return true; } }); });
        await S.wait(1.2); S.say('서한준 이병', '...어?', { dur: 1.4 });
        await crashed;
        /* right on the crash, a pair of our fighters comes over the tunnel wreck low and fast, straight up the road, gone before the sound catches up */
        S.later(0.25, () => { jetPass([-6, 34, -1420], [26, 60, -3100], { speed: 240 }); G.shake += 0.35; });
        S.later(0.7, () => { jetPass([14, 42, -1380], [52, 70, -3080], { speed: 235 }); G.shake += 0.25; });
        await S.wait(0.6);
        await S.say('한지운 하사', '...뭐야. 누가 쐈어?', { dur: 1.8 });
        // the answer comes over the tunnel behind us: the music, and the army's helicopters in a wave, low over our heads and on up the road
        G.tunStep = 'wave'; const wave = []; duckSfx(0.2, 3); /* the fight goes quiet under what is coming */
        for (let f = 0; f < 4; f++) S.later(1.4 + f * 0.9, () => { for (let k = 0; k < 4; k++) { const x = -54 + f * 28 + (k % 2) * 7 + rand(-3, 3), y = 20 + k * 5 + (f % 2) * 4 + (f === 3 && k > 1 ? 14 : 0) /* over the 42 m block on that side, not into its wall */, z0 = -1640 - k * 16 - rand(0, 12), attack = (f === 1 || f === 3) && k < 2;
          wave.push(new Vehicle(attack ? 'aheli' : 'heli', x, z0, { team: 'ally', armed: false, invuln: true, y, path: [[x + rand(-6, 6), y, -1900], [x * 0.6 + 70, y + 30, -2500]], speed: rand(20, 25), onArrive: (v) => { if (v.pi >= v.path.length) v.remove(); } })); wave[wave.length - 1].cs = 22; /* slow enough to be seen going over */ /* already at speed: they come over flying, not from a hover */ } });
        /* the music comes in the moment the first of them comes over the wreck into sight above us */
        S.until(() => wave.some((v) => v.pos.z < P.pos.z + 6)).then(() => { const fg = MUSIC.fileGain; MUSIC.fileGain = 1.2; S.music(GI.bgm); MUSIC.fileGain = fg; G.bossMusic = true; G.musicMin = 0.9; S.later(11, () => duckSfx(0.7, 4)); S.later(24, () => duckSfx(1, 4)); /* the music up over a hushed fight, then the guns come back under it */
          /* and their two other gunships are taken out of the sky by our attack helicopters' missiles, one, then the other */
          escorts.forEach((o, i) => S.later(1.8 + i * 1.6, () => { const sh = wave.filter((v) => v.alive && v.type === 'aheli')[i] || wave[i]; const pr = new Proj('missile', sh.pos.clone().add(v3(0, -1, -3)), v3(0, -4, -120), { team: 'ally', guide: () => o.v.pos.clone(), turn: 7, accel: 260, vmax: 480, life: 6, noPlayer: true });
            S.until(() => !pr.alive || pr.pos.distanceTo(o.v.pos) < 5).then(() => { o.on = false; o.v.invuln = false; o.v.die(); explode(o.v.pos.clone(), { noPlayer: true, size: 4, dmg: 0, vdmg: 0 }); SFX.explosion(o.v.pos, 2.5); }); })); });
        S.later(2.6, () => { G.shake += 0.25; SFX.radio(); S.radio('항공 통제', '선봉 제대, 육군항공 진입한다. 지상은 머리 숙이고 위치 유지.', { dur: 3.6 }); });
        for (let i = 0; i < 2; i++) S.later(4 + i * 1.3, () => airPass('cobra', [-18 + i * 34, 22, -1560], [-12 + i * 24, 30, -2300], { speed: 30, rockets: [[rand(-15, 15), -1880], [rand(-15, 15), -1915]] }));
        // then a guided bomb each for what is left of their armour, from high behind us
        foes.filter((v) => v.alive).forEach((tgt, i) => S.later(6.5 + i * 1.3, () => { const pr = new Proj('missile', v3(-20 + i * 20, 420, -1300), v3(0, -120, -260), { team: 'ally', guide: () => tgt.pos.clone().add(v3(0, 1.5, 0)), turn: 6, accel: 300, vmax: 700, life: 6, noPlayer: true });
          S.until(() => !pr.alive || pr.pos.distanceTo(tgt.pos) < 6).then(() => { tgt.invuln = false; tgt.die(); explode(tgt.pos.clone().add(v3(0, 2, 0)), { noPlayer: true, size: 6, dmg: 0, vdmg: 0 }); SFX.explosion(tgt.pos, 3); G.shake += 0.4; }); }));
        S.later(7, () => { for (const a of aliveEnemies('tz')) a.hurt(9999, null); });
        // the recon company's K808s come down the slip road on the left, pull in ahead of us and drop their ramps (on their way while the air does its work)
        const rescue = [0, 1, 2].map((i) => { const v = S.allyBMP(-166 - i * 19, -1629 + i * 21, 2.4, { k808: true, invuln: true, speed: 10, sam: false, rpg: false, path: [[-112 + i * 4, -1688], [-14, -1796], [-8, -1812 - i * 22]] }); v.o.yieldPeople = true; giArrivalFX(v); return v; });
        await S.wait(5);
        await S.say('박도현 중위', '아군 항공이다. 고개 숙이고 있어.', { dur: 2.4 });
        await S.wait(6);
        await S.say('박도현 중위', '일어나. 이동한다.', { dur: 2 });
        // up off the ground at last, all five of us
        P.prone = 0; P.crouchOn = false; P.speedMul = 1; P.noSprint = false; P.noFire = false;
        await crawl.stand();
        for (const k of ['park', 'han', 'yoon', 'lee']) { const a = S.sq[k]; if (a) a.wantCrouch = false; }
        followMode(S, ['park', 'han', 'lee', 'yoon']); giveWeapon('rpg', false); P.ammo.rpg.res = Math.max(P.ammo.rpg.res || 0, 3);
        await S.radio('수도방위사령부', '방음터널 본선은 붕괴로 통행 불가하니, 전방 우회 램프로 합류한 기동수색중대의 예비 장갑차를 인계받아 즉시 여의도·한강대교 축선으로 진격하라, 이상.', { dur: 6.4 });
        { const t0 = G.time; await S.until(() => rescue.every((v) => v.pi >= v.path.length && (v.cs || 0) < 0.3) || G.time - t0 > 45); }
        await S.radio('기동수색중대장', '후방 램프 열었다, 전원 신속히 탑승하라! 여의도까지 길을 열겠다!', { dur: 3.2 });
        for (const k of ['park', 'yoon']) giEmbark(S, S.sq[k], rescue[0]); for (const k of ['lee', 'han']) giEmbark(S, S.sq[k], rescue[1]);
        await giBoard(S, rescue[0], [0.45, 2.05, 1.0]); S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = Math.max(P.ammo.sam.res, 2);
        await S.say('박도현 중위', '전원 탑승 완료! 여의도로 돌파한다!', { dur: 2.4 });
        S.stop(regen); G.m10aTun = { tok: G.token, mine: rescue[0], arr: rescue, head: [] }; /* 2호차 stays where it is: no track */
      },
    },
    /* 5. 국회대로 → 목동 → 영등포 → 샛강 → 여의도 (차량 돌파) */
    {
      setup(S) { S.player(2, GI.bank + 14, 0); },
      async run(S) {
        P.bounds = null; G.armorFree = true;
        const L = giLen(), lane = (lat, z0) => { const pts = [v3(lat, 0, z0)]; for (let d = Math.max(10, GI.bank - z0 + 6); d < L; d += 12) pts.push(giAt(d, lat)); pts.push(giAt(L, lat)); return pts; };
        // the IC armour pulls forward to lead; the follow-on K808 element drives up the expressway behind us, lamps on, and pulls in
        let head, arr, mine; const fromTun = G.m10aTun && G.m10aTun.tok === G.token;
        if (fromTun) ({ head, arr, mine } = G.m10aTun);
        else {
        head = (G.m10aPush || []).filter((v) => v.alive);
        if (!head.length) { head.push(new Vehicle('tank', -8, GI.bank - 8, { team: 'ally', armed: true, invuln: true, speed: 0, reload: 5, range: 170, accurate: true, yieldPeople: false }), S.allyBMP(8, GI.bank - 24, 0, { k808: true, invuln: true, speed: 0, sam: false, rpg: false })); }
        { const n = {}; head.sort((a, b) => a.pos.z - b.pos.z).forEach((v) => { const lat = v.pos.x < 0 ? -8 : 8, j = n[lat] = (n[lat] ?? -1) + 1; v.path = [v3(lat, 0, GI.bank - 8 - j * 18)]; v.pi = 0; v.speed = 4.5; v.stopped = false; v.o.noDetour = false; }); }
        // the riflemen who came up the road with us step off onto the shoulders, out of the lanes
        for (const a of G.actors) if (a.alive && a.team === 'ally' && !Object.values(S.sq).includes(a)) S.route(a, [[Math.sign(a.pos.x || 1) * rand(14.2, 16.2), a.pos.z + rand(-2, 2)]]);
        const slots = [[-8, 30], [8, 22], [-8, 48], [8, 40]]; arr = slots.map(([lat, dz], i) => { const v = S.allyBMP(lat, GI.bank + 250 + i * 22, 0, { k808: true, invuln: true, speed: 11, sam: false, rpg: false, path: [[lat, GI.bank + 90], [lat, GI.bank + dz]] }); v.o.yieldPeople = true; giArrivalFX(v); return v; });
        mine = arr[0];
        S.radio('사령부', '후속 제대 신월IC 도착. 탑승 차량 접근 중.', { dur: 2.8 });
        S.obj('후속 K808 제대 대기');
        { const t0 = G.time; await S.until(() => arr.every((v) => v.pi >= v.path.length && (v.cs || 0) < 0.3) || G.time - t0 > 40); }
        for (const k of ['park', 'yoon']) giEmbark(S, S.sq[k], mine); for (const k of ['lee', 'han']) giEmbark(S, S.sq[k], arr[1]);
        await giBoard(S, mine, [0.45, 2.05, 1.0]); S.give('k21mg'); giveWeapon('sam', false); P.ammo.sam.res = Math.max(P.ammo.sam.res, 2); // the SAM is stowed on the K808: it replaces the RPG while we ride
        for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a && a.alive && hiddenFromView(a.pos)) a.remove(); }
        }
        const col = [...head, ...arr].sort((a, b) => a.pos.z - b.pos.z);
        col.forEach((v, k) => { const lat = v.pos.x < 0 ? -8 : 8; v.path = lane(lat, v.pos.z - 6).filter((p, j, a) => j < a.length - k); v.pi = 0; v.speed = 9; v.o.noDetour = true; v.o.yieldPeople = false; v.stopped = false; });
        G.shake += 0.2;
        await S.radio('박도현 중위', '국회대로다! 목동 지나 영등포, 여의도까지 멈추지 않는다!', { dur: 3 });
        for (const k of ['park', 'lee', 'yoon', 'han']) { const a = S.sq[k]; if (a && a.alive) a.remove(); }
        S.obj('국회대로 돌파 — 여의도로');
        G.hitMul = 0.6; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2.5) P.hp = Math.min(100, P.hp + 5); });
        /* the sky over the run (9-4 step 8): strikes on what waits ahead of the column, our helicopters, dogfights, flak, a jet low over the
           apartment blocks */
        S.skyWar('gukhoe', { every: [6, 10], first: 4, front: () => [-Math.sin(mine.yaw), -Math.cos(mine.yaw)], loss: 0.2,
          targets: () => aliveEnemies().filter((e) => { const dx = e.pos.x - mine.pos.x, dz = e.pos.z - mine.pos.z, d = Math.hypot(dx, dz); return d > 150 && d < 500 && dx * -Math.sin(mine.yaw) + dz * -Math.cos(mine.yaw) > d * 0.6; }).map((e) => e.pos.clone()),
          events: { jets: 2, heli: 2, dogfight: 1.5, strike: 2, flak: 1, low: 1 } });
        const amb = ambushRun(S, mine, GI.amb5.map(([d, sd, n]) => { const p = giAt(d, sd * 17.6); return { x: p.x, z: p.z, n, w: 1.4 }; }));
        const passed = (d) => () => { const p = giAt(d); return Math.hypot(mine.pos.x - p.x, mine.pos.z - p.z) < 14; };
        S.later(10, () => S.radio('사령부', '해병 2연대, 김포공항에서 강서로 진입. 우측 방호는 해병이 맡는다.', { dur: 3 }));
        S.until(passed(330)).then(() => S.sayBg('리선우 병장', '양쪽 다 아파트입네다… 목동입네다. 창문 조심하십시오!', { dur: 2.6 }));
        S.until(passed(520)).then(() => S.sayBg('윤하린 중사', '영등포 진입! 여의도까지 1킬로미터!', { dur: 2.4 }));
        S.until(passed(640)).then(() => S.threat('heli', { x: 300, z: -2500, path: [[160, 40, -2350], [60, 36, -2200], [-40, 40, -2380]], line: '공격 헬기! 영등포 상공입니다!' }));
        S.until(passed(840)).then(() => S.sayBg('한지운 하사', '여의2교! 샛강 건넌다! 다리 위에서 서지 마라!', { dur: 2.4 }));
        await S.until(() => mine.pi >= mine.path.length || passed(L - 30)());
        S.stop(amb); S.stop(regen); S.skyEnd('gukhoe'); G.hitMul = 1; G.armorFree = false;
        for (const a of aliveEnemies()) if (hiddenFromView(a.pos)) a.remove();
        await S.say('박도현 중위', '여의도다! 정지! 주변 확보!', { dur: 2.4 });
        await S.cut(async () => {
          const fd = scene.fog.density; scene.fog.density = 0.0012; // the morning haze lifts enough to see across the river
          const e = giAt(L); await S.cam(v3(e.x + 8, 6, e.z + 12), v3(GI.x63, 120, GI.z63), 0); S.camFov(55);
          S.music('sad');
          await S.radio('수도방위사령부', '양방향 상륙 성공 확인. 1군단은 한강대교, 원효대교로 진격하여 용산부근을 탈환한뒤 계속 진격하라!', { dur: 5 });
          S.cam(v3(e.x - 20, 8, e.z + 4), v3(-1000, 40, -2780), 7, (t) => t * t * (3 - 2 * t)); // from 63빌딩 round to the river and the city across it
          await S.say('윤하린 중사', '…여의도입니다. 강 건너가 용산입니다.', { dur: 3 });
          await S.say('서한준', '서울이… 아직 불타고 있습니다.', { dur: 2.8 });
          await S.say('박도현 중위', '오늘은 여기까지다. 내일 새벽, 노량진으로 내려가 한강대교를 건넌다.', { dur: 3.6 });
          await S.fade(1, 2.5); scene.fog.density = fd;
        });
      },
    },
  ],
});

/* friendly gunship: hangs ahead of the squad and rakes the street with its gun, but leaves plenty for us */
