/* ---------------- first-person hands: the arms and gloves for everything that is not shooting ----------------
   climbing a ladder hand over hand, working a detonator's wiring with cutters, shoving a jammed hatch open, crawling on the
   forearms, bracing on the ground after a blast and brushing the dust off. They live in the viewmodel scene beside the gun,
   which is hidden while they are up. handsSet(mode) shows them (null hides them); HANDS.k is a 0..1 progress some modes use */
/* the breast stroke, once round: [x, y, z] of the right hand and how it is turned */
const SWIM = { at: new THREE.CatmullRomCurve3([[0.07, -0.19, -0.3], [0.05, -0.07, -0.46], [0.07, 0.0, -0.58], [0.2, 0.0, -0.56], [0.36, -0.07, -0.44], [0.33, -0.19, -0.33], [0.19, -0.25, -0.27]].map((p) => new THREE.Vector3(...p)), true), r: new THREE.CatmullRomCurve3([[0.7, 0.1, 0.35], [0.45, 0.05, 0.1], [0.3, 0, -0.1], [0.45, -0.35, -0.75], [0.7, -0.5, -1.0], [0.9, -0.2, -0.6], [0.85, 0.1, 0.1]].map((p) => new THREE.Vector3(...p)), true) };
const DROP_R = [[0, 0.24, -0.52, -0.2, 0.2, 0.1, -0.5], [0.3, 0.22, -0.4, -0.24, 0.3, 0.1, -0.6], [0.48, 0.13, -0.1, -0.34, 0.5, 0.15, -0.9], [0.62, 0.05, -0.15, -0.52, 0.15, 0.1, -0.5], [0.72, 0.1, -0.08, -0.44, 0.5, 0, -0.1], [0.84, 0.11, -0.2, -0.46, 0.15, 0.1, 0], [1, 0.11, -0.21, -0.46, 0.15, 0.1, 0]];
const DROP_L = [[0, -0.2, -0.3, -0.3, 0.4, 0, 0.3], [0.14, -0.16, -0.05, -0.36, 0.7, 0.1, 0.6], [0.24, 0.05, -0.1, -0.5, 0.5, -0.5, 0.7], [0.55, 0.09, -0.13, -0.5, 0.5, -0.6, 0.6], [0.72, -0.12, -0.08, -0.42, 0.6, 0, 0.2], [0.84, -0.12, -0.2, -0.45, 0.15, 0, 0], [1, -0.12, -0.21, -0.45, 0.15, 0, 0]];
const _hE = new THREE.Euler(), _hP = v3();
const HANDS_PH_SH = v3(0.13, -0.5, -0.16);
const HANDS = { g: new THREE.Group(), mode: null, t: 0, k: 0, arms: [], sets: {}, look: null };
vmScene.add(HANDS.g); HANDS.g.visible = false;
/* one pair of hands for each kind of man: the soldier's gloves, the Marine's, a civilian's bare hands in a dark jacket */
function handsLook() {
  const k = fpLook(); if (HANDS.look === k) return; HANDS.look = k;
  if (!HANDS.sets[k]) HANDS.sets[k] = [-1, 1].map((s) => { const root = new THREE.Group(); HANDS.g.add(root); const h = fpHand(s, k, root); let tool = null; if (s > 0) { tool = fpCutters(); h.g.add(tool.g); }
    return { s, root, h, tool, sh: v3(s * 0.27, -0.5, 0.14), at: v3(), rot: v3(), p0: v3(), q0: new THREE.Quaternion(), f0: null, q: new THREE.Quaternion() }; });
  for (const n in HANDS.sets) for (const a of HANDS.sets[n]) a.root.visible = n === k; HANDS.arms = HANDS.sets[k];
}
/* side cutters lying across the palm, the jaws out past the forefinger; set(k) closes them */
function fpCutters() {
  const steel = mat('hsteel', { color: 0x6a6e72, rough: 0.4, metal: 0.6 }), red = mat('hred', { color: 0xb0231c, rough: 0.6 }), g = new THREE.Group(), H = []; g.position.set(-0.012, -0.03, -0.034); g.rotation.set(0, 0.12, 0);
  for (const h of [-1, 1]) { const q = new THREE.Group(); q.position.x = -0.045; g.add(q); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.0062, 0.082, 4, 10), red); a.rotation.z = Math.PI / 2; a.position.set(0.052, 0, h * 0.0095); a.rotation.y = h * 0.1; q.add(a);
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0085, 0.032, 8), steel); j.scale.z = 0.62; j.rotation.z = Math.PI / 2; j.position.set(-0.018, 0, -h * 0.0032); q.add(j); H.push([q, h]); }
  const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 14), steel); pv.position.x = -0.045; g.add(pv); return { g, set: (k) => { for (const [q, h] of H) q.rotation.y = h * 0.16 * (1 - k); } };
}
function handsSet(mode) { const was = HANDS.mode; if (mode || was) handsLook(); if (mode) for (const a of HANDS.arms) { if (was) { a.p0.copy(a.h.g.position); a.q0.copy(a.h.g.quaternion); a.f0 = a.h.cur; } else a.f0 = null; }
  if (NADE) NADE.g.visible = NADE.ring.visible = false; if (CLACK) CLACK.g.visible = false; if (was && !mode && was !== 'nade') P.switchT = Math.max(P.switchT || 0, 0.22); /* the rifle comes up again, it does not just appear */
  document.body.classList.toggle('bench', mode === 'bench' || mode === 'peek'); document.body.classList.toggle('read', mode === 'paper'); /* close work: only the hands, the clock and what is said */
  HANDS.mode = mode; HANDS.t = 0; HANDS.k = 0; HANDS.strain = 0; HANDS.target = null; HANDS.g.visible = !!mode; P.hideVM = !!mode; if (HANDS.mag) HANDS.mag.visible = mode === 'give'; if (HANDS.tube) HANDS.tube.visible = mode === 'flare'; for (const a of HANDS.arms) if (a.tool) a.tool.g.visible = mode === 'defuse'; }
function handsUpdate(dt) {
  nadeTick(); if (!HANDS.mode) return; const t = (HANDS.t += dt), m = HANDS.mode; if (m === 'bench') bnFrame();
  for (const a of HANDS.arms) { const s = a.s, at = a.at, r = a.rot; let ph, po = FPP.relax;
    if (m === 'ladder') { // hand over hand on the rails: one reaches as the other pulls down; dir -1 climbs down
      ph = t * 2.2 * (HANDS.dir || 1) + (s > 0 ? Math.PI : 0); const up = 0.5 + 0.5 * Math.sin(ph); at.set(s * 0.17, -0.22 + up * 0.32, -0.32 - Math.max(0, Math.cos(ph)) * -0.02); r.set(1.05, s * 0.12, s * -0.2); po = fpMix(FPP.rung, FPP.open, clamp(Math.cos(ph) * (HANDS.dir || 1) * 1.4 - 0.2, 0, 0.85)); } /* open on the way to the next rung, closed as it takes the weight */
    else if (m === 'bench') po = bnUpdate(a, dt, at, r);
    else if (m === 'nade') po = nadeHand(a, at, r);
    else if (m === 'defuse') { // left hand steadies the detonator, right works the cutters into the loom; at the end the snip
      if (s < 0) { at.set(-0.1, -0.135 + Math.sin(t * 1.3) * 0.004, -0.38); r.set(-0.2, 0.3, 0.2); po = fpMix(FPP.reach, FPP.relax, 0.45); }
      else { const snip = HANDS.k > 0.92 ? Math.min(1, (HANDS.k - 0.92) / 0.08) : 0; at.set(0.07 + Math.sin(t * 3.1) * 0.012, -0.125 + Math.sin(t * 4.7) * 0.007 - snip * 0.015, -0.37 + Math.sin(t * 2.3) * 0.015); r.set(-0.1, 0.35, 0.35 + snip * 0.12); const w = 0.5 + 0.5 * Math.sin(t * 3.7), cl = Math.max(snip, 0.35 * w); po = fpMix(FPP.tool, FPP.fist, cl * 0.4); a.tool.set(cl); } }
    else if (m === 'push') { // both hands flat on the hatch above, shoving; it gives at k → 1
      const shove = Math.max(0, Math.sin(t * 7)) * 0.025 * (1 - HANDS.k); at.set(s * 0.15, 0.1 + HANDS.k * 0.18 + shove, -0.28); r.set(1.35, 0, s * -0.1); po = FPP.flat; }
    else if (m === 'crawl') { // forearms down, one hand reaching forward to pull while the other drags back
      ph = t * 2.6 + (s > 0 ? Math.PI : 0); const reach = 0.5 + 0.5 * Math.sin(ph); at.set(s * 0.19, -0.17 + Math.max(0, Math.cos(ph)) * 0.04, -0.36 - reach * 0.2); r.set(0.32, s * 0.2, s * 0.22); po = fpMix(FPP.reach, FPP.fist, clamp(0.75 - reach * 0.75, 0, 0.62)); }
    else if (m === 'clap') { // applause: palms meet in front of the chest, the rhythm loose and a little uneven, HANDS.k = how hard
      const beat = t * 4.6 + Math.sin(t * 1.3) * 0.4, c = Math.pow(Math.abs(Math.cos(beat)), 3); at.set(s * (0.024 + 0.09 * (1 - c)), -0.17 + Math.sin(t * 0.9) * 0.01 + (HANDS.k || 0) * 0.06, -0.34); r.set(0.75, s * 0.28, s * 1.42); po = fpMix(FPP.flat, FPP.relax, 0.3 * (1 - c)); }
    else if (m === 'rope') { // rappelling: the guide hand up on the rope in front, the brake hand down by the hip; HANDS.k opens the brake (the rope runs) and the hand swings out
      const k = HANDS.k || 0; if (s < 0) { at.set(-0.05, -0.06 + Math.sin(t * 1.7) * 0.006, -0.34); r.set(0.55, -0.1, 1.2); po = FPP.rung; } else { at.set(0.1 + k * 0.08, -0.36 + k * 0.05, -0.26 + k * 0.04); r.set(-0.5 + k * 0.4, 0.3, -1.1 - k * 0.2); po = fpMix(FPP.rung, FPP.relax, k * 0.55); } }
    else if (m === 'fastrope') { // both fists round the thick rope, one over the other, close in front of the face; it runs through them: HANDS.k how fast
      const k = HANDS.k || 0, j = k * 0.004; at.set(s * 0.035 + Math.sin(t * 41 + s) * j, -0.05 - s * 0.075 + Math.sin(t * 37 + s * 2) * j, -0.36); r.set(0.75, s * 0.25, s * -0.95); po = fpMix(FPP.rung, FPP.relax, k * 0.12); }
    else if (m === 'grip') { // a lever in front: the right hand closed round it, pulling down and back as HANDS.k goes 0 → 1 (HANDS.strain shakes it); the left flat on the plate beside it
      const k = HANDS.k || 0, st = (HANDS.strain || 0) * Math.sin(t * 31) * 0.006;
      if (s < 0) { at.set(-0.17, -0.05 + st * 0.5, -0.42); r.set(1.45, 0, 0.12); po = FPP.flat; } else { po = FPP.rung; if (HANDS.target) at.copy(HANDS.target).add(v3(st, 0, 0)); else at.set(0.1 + st, -0.12 - k * 0.13, -0.37 + k * 0.08); r.set(0.15 + k * 0.35, 0, -1.45); } } /* HANDS.target: where the grip is in the viewmodel's space (a mission puts it on a lever in the world) */
    else if (m === 'shove') { // both palms flat on a door in front, shoving: HANDS.k is how far it has gone
      const k = HANDS.k || 0, j = Math.max(0, Math.sin(t * 8)) * 0.02 * (1 - k); at.set(s * 0.16, -0.09 + Math.sin(t * 2 + s) * 0.004, -0.4 - k * 0.14 - j); r.set(1.42, 0, s * -0.12); po = FPP.flat; }
    else if (m === 'peek') { // at a gap in a partition: the left palm flat on the boards out to the side, the right kept low
      if (s < 0) { at.set(-0.27, -0.13 + Math.sin(t * 1.2) * 0.003, -0.31); r.set(1.42, 0.1, 0.25); po = FPP.flat; } else { at.set(0.2, -0.46, -0.24); r.set(0.4, 0, -0.3); } }
    else if (m === 'reach') { // one hand out for someone to grab, the other on the floor
      if (s < 0) { at.set(-0.15, -0.2, -0.38); r.set(0.35, 0.15, 0.1); po = FPP.flat; } else { const k = HANDS.k || 0; at.set(0.05, -0.06 + k * 0.03, -0.46 - k * 0.06 + Math.sin(t * 5) * 0.006); r.set(0.4, 0, -0.75); po = fpMix(FPP.relax, FPP.reach, k); } }
    else if (m === 'floor') { // knocked flat: both palms planted wide on the floor; HANDS.k pushes up (elbows lock, the arms tremble with the effort), HANDS.strain shakes them
      const k = HANDS.k || 0, tr = (0.004 + (HANDS.strain || 0) * 0.008) * Math.sin(t * 23 + s * 2) * k, sp = s * (0.27 - k * 0.04);
      at.set(sp + tr, -0.27 + k * 0.07 + tr * 0.5, -0.36 - k * 0.04 + (s > 0 ? 0.03 : 0)); r.set(0.55 - k * 0.1, s * 0.18, s * 0.08); po = FPP.flat; }
    else if (m === 'phone') { /* a phone held up to read: the right hand behind it, the left forefinger tapping (epPhone fills HANDS.phone) */
      const F = HANDS.phone; if (!F) { at.set(s * 0.2, -0.6, -0.2); r.set(0, 0, 0); } else if (s > 0) { at.copy(F.grip); r.copy(F.gripR); po = FPP.phone; } else if (F.tap) { at.copy(F.tap); r.copy(F.tapR); po = FPP.point; } else { at.set(-0.16, -0.36, -0.22); r.set(0.6, 0, 0.4); } }
    else if (m === 'cling') { // hanging on to the back of a moving tank: both hands on an edge; HANDS.k counts the pulls (one hand lets go, reaches on, takes hold), HANDS.strain shakes them
      const c = Math.cos((HANDS.k || 0) * TAU + (s > 0 ? 0 : Math.PI)), lift = (HANDS.k || 0) % 1 > 0.02 ? Math.max(0, -c) : 0, j = (HANDS.strain || 0) * 0.003; at.set(s * 0.2 + Math.sin(t * 27 + s) * j, -0.15 + lift * 0.075 + Math.sin(t * 31 + s * 2) * j, -0.4 - lift * 0.13); r.set(0.75 + lift * 0.3, s * 0.12, s * -0.12); po = fpMix(FPP.rung, FPP.open, clamp(lift * 1.3, 0, 0.8)); }
    else if (m === 'drop') { // over a hatch: the left hand knocks an arm aside, the right brings a grenade up and lets it go into the hole; then both on the lid. HANDS.k 0..1
      const k = HANDS.k || 0, j = k > 0.9 ? (HANDS.strain || 0) * 0.006 * Math.sin(t * 34 + s) : 0; nadeKey(s > 0 ? DROP_R : DROP_L, k, at, r); at.y += j; at.x += j * 0.6; po = s > 0 ? (k < 0.62 ? FPP.nade : fpMix(FPP.nade, FPP.flat, smooth(clamp((k - 0.62) / 0.08, 0, 1)))) : k < 0.12 ? FPP.open : k < 0.55 ? fpMix(FPP.open, FPP.rung, clamp((k - 0.12) / 0.08, 0, 1)) : fpMix(FPP.rung, FPP.flat, clamp((k - 0.55) / 0.15, 0, 1)); }
    else if (m === 'type') { // over a keyboard: HANDS.key = { o: the keyboard, L / R: a tap just made, x: where along the row }
      const F = HANDS.key, i = s > 0 ? 1 : 0, n = s > 0 ? 'R' : 'L'; if (F && F.o) { F[n] = Math.max(0, F[n] - dt * 9); F.at = F.at || [0, 0]; F.at[i] = damp(F.at[i], F.x[i], 16, dt); at.set(s * 0.115 + F.at[i], 0.07 + 0.006 * Math.sin(t * 1.7 + s) - F[n] * 0.02, 0.05); F.o.localToWorld(at); camera.worldToLocal(at); { const q = Math.tan(vmCam.fov * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360); at.x *= q; at.y *= q; } /* the hands have a lens of their own */ r.set(0.17 - F[n] * 0.14 - P.pitch, s * 0.12, s * 0.12); } else { at.set(s * 0.12, -0.3, -0.4); r.set(0.4, 0, 0); } po = fpMix(FPP.open, FPP.relax, F ? 0.45 + 0.3 * Math.sin(t * 2.3 + s * 2) * 0.3 + F[n] * 0.35 : 0.5); }
    else if (m === 'hold') { // closed round something in the world: HANDS.hold2 = { R / L: () => where it is (world), strain }; a hand with nothing to hold stays down
      const F = HANDS.hold2, f = F && F[s > 0 ? 'R' : 'L']; if (f) { at.copy(f()); camera.worldToLocal(at); { const q = Math.tan(vmCam.fov * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360); at.x *= q; at.y *= q; } at.x += s * 0.012 + Math.sin(t * 29 + s) * 0.002 * (F.strain || 0); at.y -= 0.035; at.z += 0.05; { const Z = F[s > 0 ? 'rR' : 'rL']; if (Z) r.set(Z[0], Z[1], Z[2] + (s > 0 ? F.tw || 0 : 0)); else r.set(0.5, s * 0.1, s * -0.5); } po = fpMix(FPP.open, FPP[(s > 0 && F.poR) || 'rung'], smooth(clamp((t - 0.12) / 0.2, 0, 1))); } else { at.set(s * 0.26, -0.62, -0.2); r.set(0, 0, 0); po = FPP.relax; } }
    else if (m === 'give') { // a magazine held out to somebody: HANDS.give = { at: () => where the hands meet (world), k: how far out, hold: 1 while it is still ours }
      const F = HANDS.give, L = s > 0; if (L && !HANDS.mag) { HANDS.mag = alMagMesh(); a.h.g.add(HANDS.mag); HANDS.mag.position.set(-0.012, -0.04, -0.075); HANDS.mag.rotation.set(-1.35, 0.15, 0.1); } if (L) { if (HANDS.mag.parent !== a.h.g) a.h.g.add(HANDS.mag); HANDS.mag.visible = !!(F && F.hold); }
      at.set(L ? 0.15 : -0.26, L ? -0.24 : -0.62, L ? -0.3 : -0.2); r.set(L ? 0.35 : 0, 0, L ? -0.5 : 0); if (L && F) { const w = F.at(); camera.worldToLocal(w); const q = Math.tan(vmCam.fov * Math.PI / 360) / Math.tan(camera.fov * Math.PI / 360); w.x *= q; w.y *= q; w.z += 0.1; at.lerp(w, F.k); r.set(lerp(0.35, 0.3, F.k), 0.1 * F.k, lerp(-0.5, -0.75, F.k)); } po = L && F ? fpMix(FPP.open, FPP.mag, F.hold ? 1 : 0.25) : FPP.relax; }
    else if (m === 'flare') { // a hand flare: the left holds the tube up, the heel of the right comes up under it. HANDS.k 0..0.4 up, 0.6 the blow, 1 after
      const k = HANDS.k, u = smooth(clamp(k / 0.4, 0, 1)), h = clamp((k - 0.4) / 0.2, 0, 1), b = smooth(clamp((k - 0.6) / 0.4, 0, 1)); if (s < 0) { if (!HANDS.tube) HANDS.tube = arTube(); if (HANDS.tube.parent !== a.root) a.root.add(HANDS.tube); at.set(lerp(-0.16, -0.045, u), lerp(-0.4, -0.02, u) + 0.018 * h * (1 - b), -0.42); r.set(0.35, 0, 1.45); po = FPP.rung; HANDS.tube.visible = true; HANDS.tube.position.set(at.x + 0.045, at.y + 0.02, at.z - 0.075); HANDS.tube.rotation.set(-0.12, 0, 0.05); }
      else { at.set(lerp(0.2, 0.03, u), lerp(-0.45, -0.32, u) + 0.125 * h - 0.2 * b, -0.42 + 0.02 * b); r.set(0.15, 0, -2.9); po = FPP.flat; } }
    else if (m === 'cradle') { // something small held in both hands: HANDS.hold.p where it is in front of the eye, k the hands coming away from it
      const F = HANDS.hold, k = F ? smooth(F.k || 0) : 0; if (F) at.set(F.p.x + s * (0.05 + k * 0.07), F.p.y + 0.012 - k * 0.06, F.p.z + 0.05 + k * 0.1); r.set(0.55, s * 0.35, s * (0.95 - k * 0.5)); po = fpMix(FPP.phone, FPP.relax, k); }
    else if (m === 'grapple') { // his hands are on our collar: ours round his wrists, prising them off (HANDS.k); HANDS.strain shakes them
      const k = HANDS.k || 0, j = 0.004 * Math.sin(t * 29 + s * 2); at.set(s * (0.13 + k * 0.05) + j, -0.17 + k * 0.03 + j, -0.3); r.set(0.95, s * 0.35, s * -0.75); po = FPP.rung; }
    else if (m === 'choke') { // from behind: the left forearm across his throat, the right hand over his mouth; HANDS.k closes them, HANDS.strain is his struggle
      const k = HANDS.k || 0, j = (HANDS.strain || 0) * 0.008; if (s < 0) { at.set(lerp(-0.26, 0.035, k) + Math.sin(t * 27) * j, lerp(-0.3, -0.155, k) + Math.sin(t * 21) * j, -0.42); r.set(0.25, -0.75 * k, -0.9 * k); po = fpMix(FPP.open, FPP.fist, k * 0.8); } else { at.set(lerp(0.26, 0.05, k) + Math.sin(t * 25 + 1) * j, lerp(-0.25, -0.06, k) + Math.sin(t * 19) * j, -0.43); r.set(0.6, 0.35 * k, 0.75 * k); po = fpMix(FPP.open, FPP.rung, k * 0.55); } }
    else if (m === 'haul') { // bent over him, a fist in each shoulder strap, going backwards; the arms take the weight at every step
      const k = HANDS.k || 0, j = (HANDS.strain || 0); at.set(s * 0.13, -0.3 + k * 0.1 + Math.sin(t * 5.2 + (s > 0 ? 0.6 : 0)) * 0.012 * j, -0.43 - Math.sin(t * 5.2) * 0.012 * j); r.set(0.15, s * 0.22, s * -0.35); po = FPP.rung; }
    else if (m === 'paper') { // a sheet held up to read, a hand at each lower edge, the thumbs on its face
      const F = HANDS.paper, q = F ? F.hand.position : null; if (!q) { at.set(s * 0.2, -0.5, -0.24); r.set(0, 0, 0); } else { at.set(q.x + s * 0.112, q.y - 0.085, q.z + 0.012); r.set(0.95, s * 0.15, s * 0.55); } po = FPP.phone; }
    else if (m === 'guard') { // forearms up in front of the face
      at.set(s * 0.115 + Math.sin(t * 2.3 + s) * 0.006, -0.12 + Math.sin(t * 3.1 + s * 2) * 0.008, -0.34 - (s > 0 ? 0.03 : 0)); r.set(0.95, s * 0.25, s * 0.5); po = fpMix(FPP.fist, FPP.open, 0.25); }
    else if (m === 'fight') { // fists; HANDS.punch = { s: which one, t: 0..1 out (0.5) and back }
      const q = HANDS.punch, k = q && q.s === s ? Math.sin(clamp(q.t, 0, 1) * Math.PI) : 0, w = q && q.s === -s ? Math.sin(clamp(q.t, 0, 1) * Math.PI) * 0.4 : 0; at.set(s * lerp(0.15, 0.015, k), lerp(-0.19, -0.05, k) - w * 0.03, lerp(-0.33, -0.6, k) + w * 0.06); r.set(lerp(0.35, 0.05, k), s * lerp(0.2, 0.05, k), s * lerp(0.9, 0.1, k)); po = FPP.fist; }
    else if (m === 'collar') { // both hands on him: HANDS.k lifts, and lets go down
      const k = HANDS.k || 0; at.set(s * 0.1, -0.15 + k * 0.1, -0.46 + k * 0.04); r.set(0.55 - k * 0.2, s * 0.3, s * -0.5); po = FPP.rung; }
    else if (m === 'shaking') { // palms up in front of us, and they will not keep still
      const j = 0.0055, e = smooth(clamp((t - 0.2) / 0.8, 0, 1)); at.set(s * 0.12 + Math.sin(t * 27 + s) * j, -0.3 + e * 0.13 + Math.sin(t * 23 + s * 3) * j, -0.36); r.set(0.5, s * 0.2, s * lerp(0.2, 2.5, e)); po = fpMix(FPP.relax, FPP.open, 0.3 + 0.2 * Math.sin(t * 19)); }
    else if (m === 'swim') { // reaching up through the water, one hand after the other
      const u = ((HANDS.k || 0) + (s > 0 ? 0.02 : 0)) % 1; SWIM.at.getPoint(u, at); SWIM.r.getPoint(u, r); at.x *= s; at.y += 0.012 * Math.sin(t * 1.3 + s); r.y *= s; r.z *= s; po = fpMix(FPP.flat, FPP.open, 0.5 - 0.5 * Math.cos(u * TAU)); } /* both arms: out ahead together, round and back, in under the chest */
    else if (m === 'brace') { // after a blast: a hand on the ground, the other brushing dust off the sleeve, then pushing up
      if (s < 0) { at.set(-0.15, -0.2 + HANDS.k * 0.06, -0.38); r.set(0.4, 0.15, 0.1); po = FPP.flat; } else { const b = Math.sin(t * 9) * 0.06 * (1 - HANDS.k); at.set(0.06 + b, -0.15, -0.34); r.set(0.2, 0.6, 0.35); po = fpMix(FPP.open, FPP.relax, 0.4); } }
    // place the hand, its sleeve running back to the shoulder; it eases over from where the last scene left it, or comes up from below
    a.q.setFromEuler(_hE.set(r.x, r.y, r.z)); _hP.copy(at); const e = t < 0.3 ? smooth(t / 0.3) : 1; if (e < 1) { if (a.f0) { _hP.copy(a.p0).lerp(at, e); a.q.slerp(a.q0, 1 - e); po = fpMix(a.f0, po, e); } else { _hP.y -= 0.3 * (1 - e); _hP.z += 0.06 * (1 - e); } }
    a.h.pose(po); a.h.place(_hP, a.q, m === 'phone' && s > 0 ? HANDS_PH_SH : a.sh); /* a phone held up: the forearm comes up from below, not across the screen */ }
}
