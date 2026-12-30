/* ---- set-piece helpers for the siege ---- */
// fast jet pass: flies a straight line, drops bombs on targets it crosses
function jetPass(from, to, o = {}) {
  const stock = airPool('jet' + (o.color ?? '')), pool = o.pool ? stock : null, j = stock.pop() || makeJetMesh(o.color); /* the first few were made behind the loading screen (airStock) */ j.voice = null; j.rv = 0; /* o.pool: reuse jets that have flown (only where nobody keeps hold of the returned jet) */ const a = v3(...from), b = v3(...to), L = a.distanceTo(b), sp = o.speed ?? 150; let t = 0, roared = false;
  /* flown, not slid along a ruler (9-4 step 7-3): the ends stay where they were asked for, the middle weaves gently off the line (a
     bombing run holds it straighter), and she banks into each bend as a coordinated turn would, her roll rate limited */
  const yaw0 = Math.atan2(-(b.x - a.x), -(b.z - a.z)), rx = Math.cos(yaw0), rz = -Math.sin(yaw0), A = Math.min(L * 0.004, o.weave ?? rand(2, 4) * (o.bombs ? 0.3 : 1)), lam = rand(2500, 4000), phi = rand(0, TAU), arc = o.arc ?? (G.jetArc && !(o.bombs || []).length && L > 1200 && Math.min(from[1], to[1]) > 95 ? pick([-1, 1]) * L * rand(0.045, 0.075) : 0); /* G.jetArc: a broad turn, banked like a fighter (2026-12 user) */
  const off = (s) => A * Math.sin(Math.PI * clamp(s / L, 0, 1)) * Math.sin(TAU * s / lam + phi) + arc * Math.sin(Math.PI * clamp(s / L, 0, 1)); let roll = 0; const fw = v3(b.x - a.x, b.y - a.y, b.z - a.z).normalize(), look = v3(), lp = a.clone(), hist = []; let dmin = 1e9, shook = false;
  if (!arc) flyLineLift(a, b, 12 + A, 6); else { /* only what lies under the curve itself, piece by piece: the whole width of the bend looked up at once was a stall of 0.1 s */ let up = 0; const at = (k) => v3(lerp(a.x, b.x, k) + rx * off(k * L), lerp(a.y, b.y, k), lerp(a.z, b.z, k) + rz * off(k * L)); for (let i = 0; i < 8; i++) { const p = at(i / 8), q = at((i + 1) / 8), y0 = p.y, y1 = q.y; flyLineLift(p, q, 14, 6); up = Math.max(up, p.y - y0, q.y - y1); } a.y += up; b.y += up; } j.root.position.copy(a); j.root.lookAt(b); j.root.rotateY(Math.PI); G.world.add(j.root); skyDress(j.root, 'jet'); /* the sky war's o.see: its fog and lights */
  for (const [bx, bz, by] of o.bombs || []) { // time when the jet is over the target, plus fall time
    const k = clamp(((bx - a.x) * (b.x - a.x) + (bz - a.z) * (b.z - a.z)) / (L * L), 0, 1);
    setGameTimeout(() => { const p = v3(bx, by ?? G.groundAt(bx, bz) + 0.5, bz); SFX.whistle(p); setGameTimeout(() => { explode(p, { radius: 9, dmg: o.dmg ?? 220, vdmg: o.vdmg ?? 400, size: 2.6, noPlayer: !!o.noPlayer, noAlly: !!o.noAlly, src: o.src || null }); addEmitter(p.clone().add(v3(0, 1, 0)), 'fire', 1.2, 18, 40); addEmitter(p.clone().add(v3(0, 3, 0)), 'smoke', 1, 2, 60); }, 0.9); }, (k * L) / sp + 0.3);
  }
  G.updaters.push((dt) => {
    t += dt; const k = Math.min(1, (t * sp) / L), s = k * L, w = off(s), d1 = (off(s + 5) - off(s - 5)) / 10, sa = s + sp * 0.3, y2 = (off(sa + 25) - 2 * off(sa) + off(sa - 25)) / 625;
    j.root.position.lerpVectors(a, b, k); j.root.position.x += rx * w; j.root.position.z += rz * w;
    const lim = arc ? 1.15 : 0.25, want = clamp(Math.atan(sp * sp * y2 / 9.8), -lim, lim); j.rv = damp(j.rv || 0, clamp((want - roll) * 1.6, arc ? -1.1 : -0.4, arc ? 1.1 : 0.4), 4, dt); roll += j.rv * dt; /* (2026-12-18 user: no aerobatics) a few degrees at most */ /* roll right into a bend to the right; never faster than ~86 deg/s */
    look.copy(j.root.position).add(fw).addScaledVector(v3(rx, 0, rz), d1); j.root.lookAt(look); j.root.rotateY(Math.PI); j.root.rotateZ(roll);
    if (!roared && j.root.position.distanceTo(P.pos) < 1200) { roared = true; if (o.maxVoice == null || JETV.n < o.maxVoice) { j.voice = jetVoice(); if (j.voice) { JETV.n++; j.vc = true; } } } /* the sky war keeps only a couple of jet roars going at once */
    if (o.contrail && j.root.position.distanceTo(lp) > (SKYFOG.on ? 3.5 : 5)) { ribbon(fw, j.root.position, SKYFOG.on ? { life: 24, s0: 3.4, s1: 13, c: CON_W, a: 0.55 } : { life: 20, s0: 3.4, s1: 13, c: CON_C, a: 0.26 }); lp.copy(j.root.position); } /* a contrail that hangs */
    if (j.voice) { let sp2 = j.root.position;
      if (o.sonic) { /* low over the roofs: the roar is where she is (2026-12 user: no sound comes late), and the air hits as she passes */
        hist.push([G.time, j.root.position.clone()]); while (hist.length > 2 && G.time - hist[1][0] > 0) hist.shift(); sp2 = hist[0][1];
        const dd = sp2.distanceTo(camera.position); if (dd < dmin) dmin = dd; else if (!shook && dmin < 170 && dd > dmin + 3) { shook = true; G.shake += 0.55 * (1 - dmin / 170) + 0.12; } }
      j.voice.update(sp2, dt); }
    if (Math.random() < 0.6) particle({ x: j.root.position.x, y: j.root.position.y, z: j.root.position.z, life: 0.6, size: 1.5, size1: 3, alpha: 0.15, color: [0.8, 0.8, 0.8] });
    if (k >= 1 || G.mode !== 'play') { G.world.remove(j.root); if (j.voice) { j.voice.stop(); if (j.vc) JETV.n--; } if (pool && G.mode === 'play') pool.push(j); return true; }
  });
  return j;
}
// parachute illumination flare drifting down over the street
function illumFlare(x, z) {
  const y0 = 70; const g = glow(x, y0, z, 0xfff0c8, 4); let y = y0, t = 0; SFX.shot('pistol', v3(x, 2, z + 20));
  G.updaters.push((dt) => { t += dt; y -= dt * 2.2; g.position.set(x + Math.sin(t * 0.7) * 2, y, z); if (Math.random() < 0.5) particle({ x: g.position.x, y: g.position.y, z: g.position.z, vy: 0.4, life: 2.5, size: 0.8, size1: 2.4, alpha: 0.25, color: [0.85, 0.85, 0.82] }); if (t % 0.5 < dt) flashLight(g.position, 0xfff0d0, 14, 90, 0.55); if (y < 8) { g.visible = false; G.world.remove(g); return true; } });
}

/* ========== MISSION 2 「잿빛 도시」 ==========
   회령 is lost a block at a time: a roof (the lorry in, the hoist up: m2-come.js), the hoarding across to the store (m2-board.js), the store, the post office, the lorries, the hill.
   The map: m2-world.js. The phases: m2-roof.js, m2-mall.js (the leaning building), m2-out.js. */
/* 강태현's rifle: ours from the roof on */
const gcHave = () => { if (!P.weapons.includes('sniper')) giveWeapon('sniper', false); };
defMission({
  id: 'm2', act: '1막 · 국경 붕괴', num: '미션 1', title: '잿빛 도시',
  dateText: '2032년 1월 1일 06:40', dateShort: '2032.01.01', place: '함경북도 회령 시가지', placeShort: '회령 시가지', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: GC_DAWN, loadout: { weapons: ['rifle', 'pistol'], nades: 4 }, bounds: [-90, -120, 90, 1000], hitMul: 0.8,
  warm(W) {
    const M = G.gc.mall; W.mat(gcTint(), MATS.gcGlass, M.tv, MATS.gcMapM, basicMat('gcEmber', 0xff7a2a), MATS.burntSkin || mat('burntSkin', { color: 0x1d1b19, rough: 1 }), MT.burnt()); W.truck(false, false); const t = makeKiaTruck({ canvas: false, gate: true }); W.obj(t.root); W.obj(makeKamaz({}).root); W.mat(gsConeMat(), mat('gcScar', { color: 0x0d0c0b, rough: 1, side: THREE.DoubleSide }));
  },
  warmMen: [...[0x6b3b33, 0x2f4a6b, 0x7a6a50, 0x3d5a45, 0x5a4a6a, 0x4a4a4a, 0x3d4a45].map((c) => ['rok', { civ: c, unarmed: true }]), ['rok', { civ: 0xa83a34, unarmed: true, look: 'puffer' }], ['rok', { unarmed: true }], ['rok', { bare: true, unarmed: true }]],
  build(S) { G.gc = {}; PS.norm.mat.uniforms.uVeil.value = 0; musicLoad('sad.mp3'); gcBuild(S); G.gc.scar = gcScarMesh(); },
  phases: [
    { setup(S) { S.player(2, 60, 0.6, 0); }, async run(S) { await gcRoof(S); } },
    { setup(S) { gcHave(); if (G.gc.tok !== G.token) S.env(GC_MORN); S.player(-19.4, -8, Math.PI, GC.roof); }, async run(S) { await gcMallRun(S); } },
    { setup(S) { gcHave(); S.env(GC_NOON); S.player(-25, 51.6, Math.PI, GP.y2); }, async run(S) { await gcPostRun(S); } },
    { setup(S) { gcHave(); S.env(GC_NOON); S.player(-10.6, 68.4, -1.6, GP.y1); }, async run(S) { await gcTrucks(S); } },
  ],
});
