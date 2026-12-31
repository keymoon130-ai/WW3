/* ---------------- battle zones (9-4 step 6) ----------------
   A stretch of front that keeps fighting on its own: two sides on their bits of cover, firing across, losing men and getting new ones,
   with the dressing of a fight round it (burning wrecks, smoke columns, mortar rounds near the line, muzzle flashes in windows, the
   mixed rattle of distant fire). The men come in three layers (steps 2-4): background troops (BgTroop) far off, set-piece Actors
   (S.scripted) close to the line, and full AI once the private is in it (the usual wake-up rules, with a cap on how many).
   Frame: the mission's own local frame L(x, z) → world point (x across, z along; the enemy is on the −z side of the front line).
   Bands are rectangles [x0, x1, z0, z1] in that frame, z relative to the front (so S.zoneAdvance moves them along).
   o.avoid: rectangles of the same kind kept clear (the private's way through, the lanes our armour drives): no slots, sources,
   window flashes or mortar rounds in them, and no man is sent on a run that crosses one (each side keeps to its own ground).

   Reinforcements (no pop-in):
   - every second each layer works out its shortfall (target × intensity − alive); at a squad's worth (6, or a third of the target) or
     when it is down to half, a squad of 4-8 (background 8-12) is sent — never one man at a time;
   - from a source point: sampled at the start behind cover from the private (both a foot-high and a head-high line from his eye are
     blocked), off the fill blocks, with a straight clear run to the band; the mission can add its own;
   - each man's spot is checked just before he is made: off screen, or both lines from the camera blocked, or deep in fog (90 %+);
     if any man of the squad would be seen, that source is not used this time (no fallback that puts men in plain view);
   - the squad runs from there to free slots straight away (own start delays and speeds), so what is seen is men arriving;
   - a source rests 20 s after use; each layer (their line, their depth, ours) sends at most one squad every 6 s (divided by the
     intensity), the zone as a whole one every 2.5 s;
   - trucks (S.zoneTruck): drive in from far down the road (deep in fog), stop with the tail away from the private and the men get
     down behind the body (each man made only where the truck hides him), then run to the line. */
const BZ = { list: [], tok: -1, _a: v3(), _b: v3(), _d: v3(), tmp: [] };
function bzReset() { if (BZ.tok !== G.token) { BZ.tok = G.token; BZ.list = []; } }
function bzGet(id) { bzReset(); return BZ.list.find((h) => h.id === id && h.tok === G.token); }
function bzFog(d) { const k = scene.fog && scene.fog.density ? scene.fog.density * d : 0; return 1 - Math.exp(-k * k); }
/* can a man standing at p be seen right now? */
function bzSeen(p) {
  if (screenHidden()) return false;
  const c = camera.position, d = p.distanceTo(c); if (d > camera.far || bzFog(d) > 0.9) return false;
  if (bzOffScreen(p)) return false; /* (not hiddenFromView: that one calls anything past 70 m hidden) */
  for (const h of [0.3, 1.9]) { const t = BZ._a.set(p.x, p.y + h, p.z), dir = BZ._d.subVectors(t, c), L = dir.length(); dir.divideScalar(L); const r = rayWorld(c, dir, L - 0.6); if (!r.c) return true; }
  return false;
}
/* can a body lying at p be made out right now? Checked at its own height (behind a kerb or sandbags it is hidden), and a body under
   about 3 pixels long on the screen cannot be made out either */
function bzSeenBody(p) {
  if (screenHidden()) return false;
  const c = camera.position, d = p.distanceTo(c); if (d > camera.far || bzFog(d) > 0.85) return false;
  if (1.8 / (2 * d * Math.tan((camera.fov * Math.PI) / 360)) * innerHeight < 3) return false;
  { const v = BZ._b.set(p.x, p.y + 0.3, p.z).project(camera); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) return false; }
  for (const h of [0.15, 0.5]) { const t = BZ._a.set(p.x, p.y + h, p.z), dir = BZ._d.subVectors(t, c), L = dir.length(); dir.divideScalar(L); const r = rayWorld(c, dir, L - 0.9); if (!r.c) return true; }
  return false;
}
/* off the screen with a margin (a man's height either way) */
function bzOffScreen(p) { for (const hh of [0, 1.9]) { const v = BZ._b.set(p.x, p.y + hh, p.z).project(camera); if (v.z <= 1 && Math.abs(v.x) <= 1.08 && Math.abs(v.y) <= 1.08) return false; } return true; }
/* is the spot inside a fill block (the dummy buildings beyond the city have no colliders) or inside / on top of a solid box? */
function bzFree(x, z, r = 0.6) {
  if (typeof m10FillTop === 'function' && G.m10FillGrid && m10FillTop(x, z, 2) > 0) return false;
  const g = G.groundAt(x, z); BZ.tmp.length = 0; colsIn(x - r, z - r, x + r, z + r, BZ.tmp);
  for (const c of BZ.tmp) if (c.max.y > g + 0.5 && c.min.y < g + 1.9) return false; return true;
}
function bzClear(a, b, h = 1) { const o = BZ._a.set(a.x, G.groundAt(a.x, a.z) + h, a.z), d = BZ._d.set(b.x - a.x, 0, b.z - a.z), L = d.length(); if (L < 0.5) return true; d.divideScalar(L); return !rayWorld(o, d, L).c; }

function battleZone(id, o = {}) {
  bzReset(); const old = bzGet(id); if (old) zoneEnd(id, { now: true });
  const L0 = o.L || ((x, z) => ({ x, z })), L = (x, z) => { const q = L0(x, z); return v3(q.x, 0, q.z); }; /* the mission's frame may hand back a plain {x, z} */
  const h = { id, o, L, tok: G.token, front: o.front ?? 0, I: o.ramp === false ? 1 : 0.6, iv: null, on: true, endT: 0, t0: G.time, nextSq: G.time + 2, groups: [], act: { enemy: [], ally: [] },
    slots: {}, q: [], src: { enemy: [], ally: [] }, windows: [], st: { view: { enemy: 0, ally: 0 }, all: { enemy: 0, ally: 0 }, sq: { enemy: 0, ally: 0, truck: 0 }, skip: 0, t0: G.time }, mortT: G.time + rand(3, 6), winT: G.time + 1, bedT: 0, relT: G.time + 8, trucks: [] };
  if (o.ramp !== false) h.iv = { from: 0.6, to: 1, t: 0, dur: o.ramp || 20 };
  h.dirE = L(0, -1).sub(L(0, 0)).setY(0).normalize(); /* toward the enemy, in the world */
  { const o0 = L(0, 0), ex = L(1, 0).sub(o0), ez = L(0, 1).sub(o0); h.fr = { o0, ex, ez, det: ex.x * ez.z - ex.z * ez.x }; } /* the frame's axes, to take a world point back into it (the frames are a turn and a shift) */
  bzMakeSlots(h); bzMakeSources(h); bzMakeWindows(h); bzDress(h);
  /* the line as it stands when the zone starts: men already on their slots where nobody can see them being put there */
  bzFill(h, true);
  BZ.list.push(h); G.updaters.push((dt) => bzTick(h, dt));
  return h;
}
const bzW = (h, x, z) => h.L(x, z + h.front);
/* a world point in the zone frame (z relative to the front), and whether it is in a kept-clear rectangle */
function bzLocal(h, p) { const f = h.fr, dx = p.x - f.o0.x, dz = p.z - f.o0.z; return [(dx * f.ez.z - dz * f.ez.x) / f.det, (f.ex.x * dz - f.ex.z * dx) / f.det - h.front]; }
function bzAvoid(h, p) { const A = h.o.avoid; if (!A || !A.length) return false; const [x, z] = bzLocal(h, p); for (const r of A) if (x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) return true; return false; }
function bzCross(h, a, b) { if (!h.o.avoid || !h.o.avoid.length) return false; const q = BZ._b; for (let k = 1; k < 12; k++) { q.set(lerp(a.x, b.x, k / 12), 0, lerp(a.z, b.z, k / 12)); if (bzAvoid(h, q)) return true; } return false; }
function bzRect(h, r) { const [x0, x1, z0, z1] = r; return [rand(x0, x1), rand(z0, z1)]; }
/* slots: free spots in the bands, cover first (something solid within 2.5 m toward the other side), 3 m apart */
function bzSlotsIn(h, rects, n, toward) {
  const cand = []; for (let i = 0; i < n * 10; i++) { const r = pick(rects), [x, z] = bzRect(h, r), p = bzW(h, x, z); if (!bzFree(p.x, p.z) || bzAvoid(h, p)) continue; p.y = G.groundAt(p.x, p.z);
    const o = BZ._b.set(p.x, p.y + 0.9, p.z), hit = rayWorld(o, toward, 2.5); cand.push({ p, cover: !!hit.c && hit.c !== 'ground', lx: x, lz: z, use: 0 }); }
  cand.sort((a, b) => b.cover - a.cover); const out = [];
  for (const c of cand) { if (out.length >= n) break; if (out.some((q) => q.p.distanceToSquared(c.p) < 9)) continue; out.push(c); } return out;
}
function bzMakeSlots(h) {
  const o = h.o, E = o.enemy || {}, A = o.ally || {}, back = h.dirE.clone().negate();
  h.slots.near = bzSlotsIn(h, E.nearBand || [[-30, 30, -35, -5]], Math.max(12, (E.near ?? 18) * 0.9 | 0), back);
  h.slots.far = bzSlotsIn(h, E.farBand || [[-60, 60, -380, -45]], Math.max(12, ((E.far ?? 70) / 4) | 0), back);
  h.slots.ally = bzSlotsIn(h, A.band || [[-40, 40, 10, 60]], Math.max(8, ((A.far ?? 28) / 3) | 0), h.dirE);
}
/* source points: behind cover from the private, off the fill, a clear straight run to the nearest slot of their own */
function bzMakeSources(h) {
  const o = h.o, eye = P.eyePos || camera.position;
  for (const side of ['enemy', 'ally']) {
    const rects = (o.srcBand || {})[side] || (side === 'enemy' ? [[-110, 110, -520, -40]] : [[-110, 110, 50, 170]]), out = h.src[side];
    for (const s of (o.sources || []).filter((q) => q.side === side)) { const p = bzW(h, s.at[0], s.at[1]); p.y = G.groundAt(p.x, p.z); out.push({ p, cool: 0, kind: s.kind || 'street', fixed: true }); }
    for (let i = 0; i < 900 && out.length < 28; i++) { const [x, z] = bzRect(h, pick(rects)), p = bzW(h, x, z); if (!bzFree(p.x, p.z, 1.6) || bzAvoid(h, p)) continue; p.y = G.groundAt(p.x, p.z);
      let hid = true; for (const hh of [0.3, 1.9]) { const t = BZ._a.set(p.x, p.y + hh, p.z), d = BZ._d.subVectors(t, eye), L = d.length(); d.divideScalar(L); if (!rayWorld(eye, d, L - 0.6).c) { hid = false; break; } }
      if (!hid || out.some((q) => q.p.distanceToSquared(p) < 100)) continue;
      const pool = side === 'enemy' ? h.slots.near.concat(h.slots.far) : h.slots.ally; let best = null, bd = 150 * 150;
      for (const s of pool) { const d = s.p.distanceToSquared(p); if (d < bd && bzClear(p, s.p, 1) && bzClear(p, s.p, 0.4) && !bzCross(h, p, s.p)) { bd = d; best = s; } }
      if (best) out.push({ p, cool: 0, kind: 'street' }); }
  }
}
/* windows on the enemy side: tall boxes in the far band, the face turned to our side, spots 3-22 m up, a little out of the wall */
function bzMakeWindows(h) {
  const A = h.slots.far, back = h.dirE.clone().negate(), seen = new Set();
  for (const s of A.concat(h.slots.near)) { BZ.tmp.length = 0; colsIn(s.p.x - 40, s.p.z - 40, s.p.x + 40, s.p.z + 40, BZ.tmp);
    for (const c of BZ.tmp) { if (seen.has(c) || c.max.y - c.min.y < 9) continue; seen.add(c); const cx = (c.min.x + c.max.x) / 2, cz = (c.min.z + c.max.z) / 2;
      const nx = Math.abs(back.x) > Math.abs(back.z) ? Math.sign(back.x) : 0, nz = nx ? 0 : Math.sign(back.z); /* the face looking our way */
      for (let k = 0; k < 4; k++) { const u = rand(0.15, 0.85), y = c.min.y + rand(3, Math.min(22, c.max.y - c.min.y - 2));
        const p = nx ? v3(nx > 0 ? c.max.x + 0.5 : c.min.x - 0.5, y, lerp(c.min.z, c.max.z, u)) : v3(lerp(c.min.x, c.max.x, u), y, nz > 0 ? c.max.z + 0.5 : c.min.z - 0.5);
        if (typeof m10FillTop === 'function' && G.m10FillGrid && m10FillTop(p.x, p.z, 1) > 0) continue; if (bzAvoid(h, p)) continue; h.windows.push(p); } } }
}
/* the standing dressing: burning wrecks and smoke columns (o.wrecks: [[x, z, kind 'car' | 'truck', rot]], o.smoke: [[x, z]]) */
function bzDress(h) {
  for (const [x, z, kind, rot] of h.o.wrecks || []) { const p = bzW(h, x, z); if (!bzFree(p.x, p.z, 2.5)) continue;
    if (kind === 'truck') { truckProp(p.x, p.z, rot ?? rand(0, TAU), 0x4d5340, true); addEmitter(v3(p.x, G.groundAt(p.x, p.z) + 1.6, p.z), 'fire', 1, 20); addEmitter(v3(p.x, G.groundAt(p.x, p.z) + 3, p.z), 'smoke', 0.8, 3); }
    else carProp(p.x, p.z, rot ?? rand(0, TAU), 0x3a3f44, true, true); }
  for (const [x, z] of h.o.smoke || []) { const p = bzW(h, x, z); p.y = G.groundAt(p.x, p.z) + 1; if (typeof hgSmokeCol === 'function') hgSmokeCol(p, { h: rand(160, 260), r: rand(14, 22), period: rand(28, 40), drift: [0.3, -0.2] }); addEmitter(p, 'fire', 1.3, 22); }
}
/* how many a layer should have now */
function bzTarget(h, side, tier) { const o = h.o, E = o.enemy || {}, A = o.ally || {}, I = h.I;
  if (side === 'ally') return Math.round((A.far ?? 28) * clamp(0.5 + 0.5 * I, 0, 1.2));
  return tier === 'near' ? Math.round((E.near ?? 18) * clamp(0.6 + 0.4 * I, 0, 1.2)) : Math.round((E.far ?? 70) * clamp(0.5 + 0.5 * I, 0, 1.2)); }
function bzAlive(h, side, tier) {
  if (side === 'enemy' && tier === 'near') return h.act.enemy.filter((a) => a.alive).length + h.q.length; /* (and the men queued to be made) */
  let n = 0; for (const g of h.groups) if (g.team === side) for (const t of g.men) if (t.alive) n++;
  if (side === 'ally') n += h.act.ally.filter((a) => a.alive).length; return n;
}
/* the slot a newcomer goes to: the least used, then nearest the source */
function bzSlotFor(h, pool, from) { let best = null, bs = 1e18; for (const s of pool) { if (from && bzCross(h, from, s.p)) continue; const sc = s.use * 1e6 + (from ? s.p.distanceToSquared(from) : 0); if (sc < bs) { bs = sc; best = s; } } if (best) best.use++; return best; }
function bzAim(h, side, near) { /* where a man on this side shoots: a slot of the other side (near men of theirs fire past the private half the time) */
  if (side === 'enemy' && near && Math.random() < 0.5) return 'player';
  const all = side === 'enemy' ? h.slots.ally : (Math.random() < 0.3 ? h.slots.near : h.slots.far), held = all.filter((q) => q.use > 0); /* at men, where there are any */
  const s = pick(held.length ? held : all); return s ? [s.p.x, s.p.y + 1, s.p.z] : null; }
/* the sunflower spots bgTroops / setScripted use round a point, so every man's own spot can be checked before he exists */
function bzSpots(c, n, sp) { const out = []; for (let k = 0; k < n; k++) { const a = k * 2.39996, r = k ? sp * Math.sqrt(k) * 0.62 : 0; out.push(v3(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r)); } return out; }
/* one squad onto the field: from a source (or, at the start while nobody can see, straight onto its slot) */
function bzSpawn(h, side, tier, n, src, onSlot) {
  const pool = side === 'ally' ? h.slots.ally : h.slots[tier]; const s = bzSlotFor(h, pool, src ? src.p : null); if (!s) return false;
  const at = onSlot ? s.p : src.p, spots = bzSpots(at, n, 1.6);
  for (const q of spots) { q.y = G.groundAt(q.x, q.z); if (bzSeen(q)) { h.st.skip++; return false; } }
  const fire = bzAim(h, side, tier === 'near'), E = h.o.enemy || {}, A = h.o.ally || {};
  if (tier === 'near') {
    /* a soldier's model costs some 3.5 ms to build: the squad is made one man a frame (bzMakeNear), each spot checked again then */
    spots.forEach((q, k) => h.q.push({ q, s, fire, onSlot, k, n: spots.length, delay: onSlot ? 0 : rand(0.1, 1.4) }));
  } else {
    const st = side === 'enemy' ? E : A;
    const g = bgTroops({ team: side, style: st.style, n, at: [at.x, at.z], spread: 1.6, handoff: side === 'ally' ? (A.handoff ?? 22) : 55, killP: st.killP ?? 0.06, delay: onSlot ? [0, 0.2] : [0.1, 1.4],
      path: [[s.p.x, s.p.z, { run: true }], [s.p.x, s.p.z, { wait: 1e9, crouch: true, fire }]], onHand: (a) => { a.zoneCap = () => bzActive(h) >= (E.activeCap ?? 14); (side === 'enemy' ? h.act.enemy : h.act.ally).push(a); } });
    if (g.men.some((t) => bzSeen(t.p))) { g.remove(); s.use--; h.st.skip++; return false; } /* (as above) */
    if (onSlot) for (const t of g.men) t.i = 1;
    g.bzSlot = s; g.tier = tier; g.relT = G.time + rand(20, 45); h.groups.push(g);
  }
  if (src) src.cool = G.time + 20; h.st.sq[side]++; return true;
}
function bzMakeNear(h) {
  const it = h.q.shift(); if (!it) return; const E = h.o.enemy || {}, s = it.s;
  if (bzSeen(it.q)) { h.st.skip++; return; } /* the spot came into view meanwhile: this one is not made */
  const a = enemy(it.q.x, it.q.z, { tag: 'bz', style: E.style, keepStyle: !!E.style, view: 130, acc: 0.5 });
  if (bzSeen(a.pos)) { a.remove(); h.st.skip++; return; } /* placed a little off the checked spot and now in sight: taken back before any frame is drawn */
  const j = it.k, an = j * 2.39996, r = j ? 1.6 * Math.sqrt(j) * 0.7 : 0, o = Math.cos(an) * r, w = Math.sin(an) * r; /* each to his own bit of the cover, as setScripted spreads a group */
  setScripted([a], [[s.p.x + o, s.p.z + w, { run: true }], [s.p.x + o, s.p.z + w, { wait: 1e9, crouch: true, fire: it.fire }]], { endActive: false, spread: 0 });
  a.zoneCap = () => bzActive(h) >= (E.activeCap ?? 14); a.bzSlot = s; if (it.onSlot) { a.scr.i = 1; a.scr.delay = 0; } else a.scr.delay = it.delay; h.act.enemy.push(a);
}
function bzActive(h) { let n = 0; for (const a of h.act.enemy) if (a.alive && a.tier === 'active') n++; return n; }
/* at the start: men put straight onto slots nobody can see (all of them while the screen is still dark) */
function bzFill(h) {
  for (const [side, tier, size] of [['enemy', 'near', 6], ['enemy', 'far', 10], ['ally', 'far', 6]]) {
    let tries = 0; while (bzAlive(h, side, tier) < bzTarget(h, side, tier) * 0.7 && tries++ < 20) bzSpawn(h, side, tier, Math.min(size, bzTarget(h, side, tier) - bzAlive(h, side, tier)), null, true);
  }
}
function bzReinforce(h) {
  if (!h.on || G.time < h.nextSq) return; h.nextL = h.nextL || {};
  for (const [side, tier, lo, hi] of [['ally', 'far', 4, 8], ['enemy', 'near', 4, 8], ['enemy', 'far', 8, 12]]) { const key = side + tier; if (G.time < (h.nextL[key] || 0)) continue;
    const tgt = bzTarget(h, side, tier), al = bzAlive(h, side, tier), def = tgt - al; if (def < Math.min(6, Math.ceil(tgt / 3)) && al >= tgt * 0.5) continue; if (def < 2) continue;
    const n = Math.min(def, randi(lo, hi));
    const cands = h.src[side].filter((s) => G.time > s.cool).sort(() => Math.random() - 0.5).slice(0, 4);
    for (const s of cands) if (bzSpawn(h, side, tier, n, s, false)) { h.nextL[key] = G.time + 6 / Math.max(0.4, h.I); h.nextSq = G.time + 2.5; return; } /* each layer one squad per 6 s, the zone one per 2.5 s */
  }
}
/* now and then a squad moves to other cover nearby (never all at once) */
function bzRelocate(h) {
  if (G.time < h.relT) return; h.relT = G.time + rand(2, 4);
  const g = pick(h.groups.filter((q) => G.time > q.relT && q.men.some((t) => t.alive && !t.gone))); if (g) { g.relT = G.time + rand(25, 50);
    const pool = g.team === 'ally' ? h.slots.ally : h.slots[g.tier]; const near = pool.filter((s) => s !== g.bzSlot && s.p.distanceTo(g.bzSlot.p) < 30 && !bzCross(h, g.bzSlot.p, s.p)); const s = pick(near.length || h.o.avoid ? near : pool);
    if (s) { g.bzSlot.use = Math.max(0, g.bzSlot.use - 1); s.use++; g.bzSlot = s; const fire = bzAim(h, g.team, false); g.pts = [{ x: s.p.x, z: s.p.z, run: true }, { x: s.p.x, z: s.p.z, wait: 1e9, crouch: true, fire }];
      for (const t of g.men) if (t.alive && !t.gone) { t.i = 0; t.waitT = 0; t.delay = rand(0, 1.6); } } }
  const a = pick(h.act.enemy.filter((q) => q.alive && q.tier === 'scripted' && q.scr && q.scr.i >= 1 && G.time > (q.relT || 0)));
  if (a) { a.relT = G.time + rand(20, 40); const near = h.slots.near.filter((s) => s.p.distanceTo(a.pos) < 25 && !bzCross(h, a.pos, s.p)); const s = pick(near.length || h.o.avoid ? near : h.slots.near);
    if (s) setScripted([a], [[s.p.x, s.p.z, { run: true }], [s.p.x, s.p.z, { wait: 1e9, crouch: true, fire: bzAim(h, 'enemy', true) }]], { endActive: false, spread: 0 }); }
}
/* the dressing that goes on happening: mortar rounds near the line (not within 28 m of the private, no damage to anyone but the
   background men right under it), bursts from windows on their side, the mixed far rattle of fire */
function bzDressTick(h, dt) { if (truceOn()) return;
  const fade = h.on ? 1 : clamp(1 - (G.time - h.endT) / 8, 0, 1), I = h.I * fade; if (I <= 0.01) return;
  if (G.time > h.mortT) { h.mortT = G.time + rand(5, 11) / I;
    for (let k = 0; k < 6; k++) { const p = bzW(h, rand(...(h.o.mortX || [-40, 20])), rand(-25, 15)); p.y = G.groundAt(p.x, p.z); if (p.distanceTo(P.pos) < 28 || bzAvoid(h, p)) continue;
      if (Object.values((G.S && G.S.sq) || {}).some((a) => a && a.alive && a.pos.distanceTo(p) < 8)) continue;
      if (h.o.shellIn) { shellIn(p, () => explode(p, { noPlayer: true, dmg: 0, vdmg: 0, radius: 3, size: 1.8 })); break; }
      if (p.distanceTo(camera.position) < 160) SFX.incoming(p, 1.1); setGameTimeout(() => { explode(p, { noPlayer: true, dmg: 0, vdmg: 0, radius: 3, size: 1.5 }); }, 1.15); break; } }
  if (G.time > h.winT && h.windows.length) { h.winT = G.time + rand(0.7, 1.8) / I; const w = pick(h.windows); if (w.distanceTo(camera.position) < 520) { const tgt = bzAim(h, 'enemy', true), n = randi(3, 6);
    for (let k = 0; k < n; k++) setGameTimeout(() => { const to = tgt === 'player' ? v3(P.pos.x + rand(-7, 7), P.pos.y + rand(0.5, 4), P.pos.z + rand(-7, 7)) : v3(tgt[0] + rand(-3, 3), tgt[1] + rand(0, 2), tgt[2] + rand(-3, 3));
      const d = BZ._d.subVectors(to, w).normalize(); if (w.distanceTo(camera.position) < 300) FX.muzzle(w, d.clone(), 0.9); else particle({ add: true, x: w.x, y: w.y, z: w.z, life: 0.08, size: 2.2, alpha: 0.9, color: [1, 0.75, 0.4] });
      showShot(w, to, [0.6, 1, 0.5]); if (BG.snd < 14 && w.distanceTo(camera.position) < 240) { BG.snd++; SFX.shot('enemy', w.clone()); } }, k * rand(0.09, 0.14)); } }
  h.bedT -= dt; if (h.bedT <= 0) { h.bedT = 0.15; if (Math.random() < I * 0.6) { /* somewhere along the line, past 40 m: the shots we do not draw one by one */
    const pool = Math.random() < 0.6 ? h.slots.far : h.slots.ally; const s = pick(pool); if (s) { const p = BZ._a.copy(s.p).add(v3(rand(-15, 15), 1, rand(-15, 15))); if (p.distanceTo(camera.position) > 40) SFX.farFire(p.clone(), randi(2, 6), Math.random() < 0.25); } }
    if (Math.random() < I * 0.012) SFX.boomFar(bzW(h, rand(-150, 150), rand(-500, -200))); }
}
/* a background man down: counted, and counted again if the private could see him go */
function bzKilled(t) {
  for (const h of BZ.list) { if (!h.groups.includes(t.gr)) continue; h.st.all[t.team]++; if (bzSeen(t.p)) h.st.view[t.team]++; return; } }
/* ---- the dead of a long fight ----
   Every body in the zone (its background men, and any Actor that dies near it: set-piece and active enemies, our men, the
   paratroopers) is kept by the zone instead of the usual 40 s rule, which took Actors away even in plain sight. An Actor's body that
   is far (past the instance distance) or out of sight (past 25 m) is swapped for a lying instance of the baked body (no own model,
   no shadow, one draw for all of them). Past the cap (o.bodyCap, 40) the oldest go, each only when nobody sees it. */
function bzCorpse(a) {
  bgReset(); const style = a.style || 'rok', b = bgBatch(style, !!a.o.ak || style === 'kpa', 0, { armband: a.team === 'enemy', heavy: a.kind === 'heavy', lite: true });
  const r = a.m.root, x = r.position.x, z = r.position.z, y = floorAt(x, z, a.pos.y + 0.5);
  const t = { b, slot: bgSlot(b), team: a.team, gr: null, p: v3(x, y, z), yaw: r.rotation.y, sp: 0, ph: 0, mv: 0, run: 0, cr: 0, lean: 0, tw: 0,
    fall: 1, fdir: r.rotation.x < 0 ? -1 : 1, alive: false, gone: false, deadT: 99, zb: true, corpse: true, i: 0 };
  BG.troops.push(t); bgWrite(t); return t;
}
/* a body in plain view and too near for the instance: once it lies still, its model (some fifty parts) is merged by material into a
   few meshes in the very same pose: nothing on the screen changes, the draws drop to a handful */
function bzFreeze(a) {
  const r = a.m.root; if (r.children.some((c) => c.isSkinnedMesh)) { a.frozen = []; return; } /* already a handful of draws (solSkin) */
  r.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(r.matrixWorld).invert(), by = new Map(), M = new THREE.Matrix4();
  r.traverseVisible((c) => { if (!c.isMesh || c === r || c.isInstancedMesh || c.material.transparent || Array.isArray(c.material)) return;
    const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.clearGroups(); g.applyMatrix4(M.multiplyMatrices(inv, c.matrixWorld));
    if (!g.attributes.normal) g.computeVertexNormals(); const k = c.material.uuid; if (!by.has(k)) by.set(k, { m: c.material, g: [] }); by.get(k).g.push(g); });
  const kids = r.children.slice(), made = [], sh = r.position.distanceTo(camera.position) < lodDist()[1];
  for (const { m, g } of by.values()) { const me = new THREE.Mesh(concatGeos(g), m); g.forEach((x) => x.dispose()); me.castShadow = sh; me.receiveShadow = true; made.push(me); }
  for (const c of kids) c.visible = false; for (const me of made) r.add(me); a.frozen = made;
}
function bzBodyGone(a) { for (const me of a.frozen || []) me.geometry.dispose(); a.frozen = null; a.remove(); }
function bzBodyPos(e) { return e.act ? e.act.m.root.position : e.bg.p; }
function bzBodies(h) {
  const B = (h.bodies ||= []), cap = h.o.bodyCap ?? 40, far = lodDist()[2], c = h.c || (h.c = bzW(h, 0, 0));
  for (const g of h.groups) for (const t of g.men) if (!t.alive && !t.gone && !t.zb) { t.zb = true; B.push({ bg: t, t: G.time - t.deadT }); }
  for (const a of G.actors) if (!a.alive && !a.zb && a.team !== 'civ' && a.m.root.parent && a.pos.distanceTo(c) < 700) { a.zb = true; B.push({ act: a, t: a.diedAt ?? G.time }); }
  h.bodies = B.filter((e) => (e.act ? !!e.act.m.root.parent : !e.bg.gone));
  let swaps = 0;
  for (const e of h.bodies) { const a = e.act; if (!a || a.deadT < 3 || swaps >= 8) continue; const p = a.m.root.position, d = p.distanceTo(camera.position);
    const same = (a.deathKind ?? 0) <= 1 && !a.blast && !a.charred && d > lodDist()[1]; /* straight back or forward: the instance's own lying pose, and past the detail line */
    if (d > far || same || (d > 25 && !bzSeenBody(p))) { e.bg = bzCorpse(a); e.act = null; bzBodyGone(a); swaps++; h.st.swap = (h.st.swap || 0) + 1; }
    else if (!a.frozen && !a._inst && a.deadT > 6 && swaps < 8) { bzFreeze(a); swaps++; h.st.frozen = (h.st.frozen || 0) + 1; } }
  if (h.bodies.length > cap) { const old = h.bodies.slice().sort((u, w) => u.t - w.t); let n = h.bodies.length - cap;
    for (const e of old) { if (n <= 0) break; if (bzSeenBody(bzBodyPos(e))) continue; if (e.act) bzBodyGone(e.act); else bgDrop(e.bg); e.gone = true; n--; h.st.cleared = (h.st.cleared || 0) + 1; }
    h.bodies = h.bodies.filter((e) => !e.gone); }
}
/* the zone is gone: its bodies go back to the usual rules */
function bzBodiesRelease(h) { for (const e of h.bodies || []) { if (e.act) e.act.zb = false; else if (e.bg) { e.bg.zb = false; e.bg.deadT = Math.min(e.bg.deadT, 40); } } h.bodies = []; }
function bzTick(h, dt) {
  if (h.tok !== G.token) return true; if (G.mode !== 'play') return;
  if (h.iv) { h.iv.t += dt; const k = clamp(h.iv.t / h.iv.dur, 0, 1); h.I = lerp(h.iv.from, h.iv.to, smooth(k)); if (k >= 1) h.iv = null; }
  if ((h.rT = (h.rT || 0) - dt) <= 0) { h.rT = 1; bzBodies(h); bzReinforce(h); bzRelocate(h); h.groups = h.groups.filter((g) => g.men.some((t) => !t.gone)); h.act.enemy = h.act.enemy.filter((a) => a.alive || a.m.root.parent); h.act.ally = h.act.ally.filter((a) => a.alive || a.m.root.parent);
    if (!h.on) { /* ended: men go once nobody sees them and they are well away */
      for (const g of h.groups) for (const t of g.men) if (!t.gone && t.p.distanceTo(P.pos) > 90 && !bzSeen(t.p)) bgDrop(t);
      for (const a of h.act.enemy.concat(h.act.ally)) if (a.alive && a.tier !== 'active' && a.pos.distanceTo(P.pos) > 90 && !bzSeen(a.pos)) a.remove();
      if (!h.groups.length && G.time - h.endT > 10) { bzBodiesRelease(h); BZ.list.splice(BZ.list.indexOf(h), 1); return true; } } }
  if (h.q.length) bzMakeNear(h); bzDressTick(h, dt); for (const tr of h.trucks) bzTruckTick(h, tr, dt);
}
function zoneIntensity(id, v, sec = 3) { const h = bzGet(id); if (h) h.iv = { from: h.I, to: v, t: 0, dur: Math.max(0.01, sec) }; }
function zoneEnd(id, o = {}) { const h = bzGet(id); if (!h) return; h.on = false; h.endT = G.time - (o.now ? 99 : 0); }
/* the front moves: the bands go with it, the men run to new cover */
function zoneAdvance(id, dz, sec = 20) {
  const h = bzGet(id); if (!h) return; h.front += dz; bzMakeSlots(h); h.windows = []; bzMakeWindows(h);
  for (const g of h.groups) { const pool = g.team === 'ally' ? h.slots.ally : h.slots[g.tier]; const s = bzSlotFor(h, pool, g.men.find((t) => t.alive)?.p); if (!s) continue; g.bzSlot = s; const fire = bzAim(h, g.team, false);
    g.pts = [{ x: s.p.x, z: s.p.z, run: true }, { x: s.p.x, z: s.p.z, wait: 1e9, crouch: true, fire }]; for (const t of g.men) if (t.alive) { t.i = 0; t.waitT = 0; t.delay = rand(0, sec * 0.15); } }
  for (const a of h.act.enemy) if (a.alive && a.tier === 'scripted') { const s = bzSlotFor(h, h.slots.near, a.pos); if (s) setScripted([a], [[s.p.x, s.p.z, { run: true }], [s.p.x, s.p.z, { wait: 1e9, crouch: true, fire: bzAim(h, 'enemy', true) }]], { endActive: false, spread: 0 }); }
}
/* a truck with a squad: o.path in the zone frame (z relative to the front), driven from its first point once that point is deep in
   fog or out of sight; at the end it stops and the men get down behind it */
function zoneTruck(id, o = {}) { const h = bzGet(id); if (!h || !h.on) return null; const tr = { o, v: null, n: o.n ?? 8, made: 0, state: 'wait', t: 0 }; h.trucks.push(tr); return tr; }
function bzTruckTick(h, tr, dt) {
  if ((tr.t -= dt) > 0) return; tr.t = 0.45;
  if (tr.state === 'wait') { const pts = tr.o.path.map(([x, z]) => bzW(h, x, z)), p0 = pts[0]; p0.y = G.groundAt(p0.x, p0.z) + 1; if (bzSeen(p0) || bzSeen(v3(p0.x, p0.y + 1.5, p0.z))) return;
    const v = new Vehicle('truck', p0.x, p0.z, { team: 'enemy', armed: false, speed: tr.o.speed ?? 11, hp: 320, yieldPeople: false, noDetour: true, path: pts.slice(1).map((q) => [q.x, q.z]), onArrive: () => { tr.state = 'unload'; } });
    v.yaw = Math.atan2(-(pts[1].x - p0.x), -(pts[1].z - p0.z)); v.m.root.rotation.y = v.yaw; v.bzKeep = true; tr.v = v; tr.state = 'drive'; h.st.sq.truck++; return; }
  if (tr.state === 'unload') { const v = tr.v; if (!v || !v.alive) { tr.state = 'done'; return; } if (tr.made >= tr.n) { tr.state = 'done'; return; }
    const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), back = 4.4 * (typeof VSCALE === 'number' ? VSCALE : 1), side = rand(-0.9, 0.9);
    const p = v3(v.pos.x - fx * back + fz * side, 0, v.pos.z - fz * back - fx * side); p.y = G.groundAt(p.x, p.z);
    if (bzSeen(p)) { h.st.skip++; return; } /* the private can see behind the truck: the men wait in the back */
    const a = enemy(p.x, p.z, { tag: 'bz', view: 130, acc: 0.5 }); a.yaw = v.yaw + Math.PI; const s = bzSlotFor(h, h.slots.near, p);
    setScripted([a], [[p.x - fx * 2.5, p.z - fz * 2.5, { run: true }], [s.p.x, s.p.z, { run: true }], [s.p.x, s.p.z, { wait: 1e9, crouch: true, fire: bzAim(h, 'enemy', true) }]], { endActive: false, spread: 0 });
    a.scr.delay = 0; a.zoneCap = () => bzActive(h) >= ((h.o.enemy || {}).activeCap ?? 14); h.act.enemy.push(a); tr.made++; tr.t = rand(0.35, 0.6); }
}
