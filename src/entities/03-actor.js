/* ---------------- actors ---------------- */
const _v = v3(), _w = v3(), _u = v3(), _sw = v3(), _su = v3(), _md = v3(); const _limpE = new THREE.Euler();
class Actor {
  get name() { return this._name; }
  set name(v) { this._name = v; const f = faceOf(v); if (f && this.m) soldierFace(this.m, f); } /* a named man gets his own face whenever he is named */
  constructor(team, x, z, o = {}) {
    this.team = team; this.o = o;
    this.pos = v3(x, 0, z); this.pos.y = o.y ?? floorAt(x, z, G.groundAt(x, z) + 0.2);
    this.yaw = o.yaw ?? 0; this.alive = true; this._name = o.name || null; this.hero = !!o.hero;
    this.kind = o.kind || 'rifle';
    this.hp = this.maxHp = o.hp ?? (this.kind === 'heavy' ? 220 : this.kind === 'officer' ? 140 : 100);
    this.speed = o.speed ?? (team === 'enemy' ? 3.3 : 3.7);
    this.state = o.state || (team === 'civ' ? 'flee' : 'idle');
    this.tag = o.tag || ''; this.acc = o.acc ?? 1;
    this.goal = null; this.goTo = o.goTo ? v3(o.goTo[0], 0, o.goTo[1]) : null;
    this.target = null; this.knownPos = null;
    this.fireCd = rand(0.6, 1.8); this.burst = 0; this.repath = rand(1, 3); this.losT = 0; this.sees = false;
    this.lastFire = -9; this.stuck = 0; this.lastPos = this.pos.clone(); this.walk = 0; this.crouch = 0; this.wantCrouch = false;
    this.deadT = 0; this.view = o.view ?? G.env.viewDist ?? 70; this.rush = !!o.rush; this.hold = !!o.hold;
    this.follow = o.follow || null; this.home = this.pos.clone(); this.patrol = o.patrol ? o.patrol.map((p) => v3(p[0], 0, p[1])) : null; this.patI = 0;
    this.invuln = !!o.invuln; this.downT = 0; this.passive = !!o.passive; this.noShoot = !!o.noShoot;
    this.ammo = team === 'enemy'; this.nadeCd = rand(8, 16);
    const style = team === 'enemy' && !o.keepStyle && (!o.style || o.style.startsWith('enemy')) ? foeStyle() : (o.style || (team === 'civ' ? 'rok' : (G.allyStyle || 'rok')));  this.style = style;
    this.m = makeSoldierMesh(style, { civ: team === 'civ' ? (o.color || pick(CIV_COL)) : (o.civLook || null), unarmed: team === 'civ' || o.unarmed, heavy: this.kind === 'heavy', armband: team === 'enemy', ak: !!o.ak || style === 'kpa', nopack: !!o.nopack, look: team === 'civ' && typeof o.look === 'string' ? o.look : undefined, face: faceOf(this._name) });
    { const f = faceOf(this._name); if (f) soldierFace(this.m, f); }
    this.m.root.position.copy(this.pos); this.m.root.rotation.y = this.yaw; G.world.add(this.m.root);
    if (o.crouch) this.wantCrouch = true;
    G.actors.push(this);
  }
  get h() { return lerp(1.78, 1.2, this.crouch); }
  eye(out = v3()) { return out.set(this.pos.x, this.pos.y + this.h - 0.15, this.pos.z); }
  chest(out = v3()) { return out.set(this.pos.x, this.pos.y + this.h * 0.68, this.pos.z); }
  hurt(dmg, src, head = false) {
    if (!this.alive) return;
    if (this.tier === 'scripted') promote(this, 'hit'); /* a set-piece man hit is a man in the fight, straight away */
    if (this.invuln && !this.hero) return;
    this.hp -= dmg;
    this.flinch = 1; this.flinchDir = Math.random() < 0.5 ? -1 : 1;
    if (this.alive && Math.random() < 0.5 && this.team === 'enemy') { this.wantCrouch = true; this.repath = Math.min(this.repath, 0.4); }
    if (this.state !== 'combat' && this.team !== 'civ') { this.state = 'combat'; this.repath = 0; }
    if (src && src.pos) { this.knownPos = src.pos.clone(); if (src.alive !== false) this.target = src; }
    if (this.hp <= 0) {
      if (this.hero || this.invuln) { this.hp = 1; this.downT = 3; this.wantCrouch = true; return; }
      this.die(src, head);
    }
  }
  die(src, head) {
    this.killer = src;
    this.alive = false; this.deadT = 0; this.diedAt = G.time; onActorDeath(this, src); this.fallDir = Math.random() < 0.5 ? -1 : 1; this.deathKind = head ? (Math.random() < 0.6 ? 0 : 2) : randi(0, 3); if (this.m.gun) { this.m.gun.visible = this.deathKind !== 3 || Math.random() < 0.5; }
    this.fall = rand(0.9, 1.3) * (Math.random() < 0.7 ? -1 : 1);
    if (this.team === 'enemy' && src === PT) onEnemyKilledByPlayer(this, head);
    if (this.team === 'civ' && src === PT) civilianShot();
    if (this.o.onDeath) this.o.onDeath(this);
  }
  remove() { if (this._inst) actorNear(this); if (this.m.root._solRig) this.m.root._solRig.dispose(); G.world.remove(this.m.root); const i = G.actors.indexOf(this); if (i >= 0) G.actors.splice(i, 1); }
  visibleTargets() {
    const out = [];
    if (this.team === 'enemy') {
      if (P.alive && !P.ghost) out.push(PT);
      for (const a of G.actors) if (a.alive && a.team === 'ally' && !a.ignored) out.push(a);
      for (const v of G.vehicles) if (v.alive && v.team === 'ally' && !v.air && (v.targetable || this.kind === 'heavy') && v.type !== 'bus') out.push(v); // heavies also open up on our armour
    } else if (this.team === 'ally') {
      for (const a of G.actors) if (a.alive && a.team === 'enemy') out.push(a);
    }
    return out;
  }
  think() {
    if (TIER.losT === G.time && TIER.losN >= TIER.losCap) { this.losT = rand(0.02, 0.12); return; } /* this frame's sight checks are spent (a spike): a look a moment later, spread out */
    // choose target
    const list = this.visibleTargets(); const eye = this.eye(_v);
    let best = null, bd = 1e9;
    // spread the fire: only some soldiers go looking for the player, the rest take whoever is nearest (allies, our vehicles)
    if (this.prefP === undefined) this.prefP = this.team === 'enemy' && Math.random() < 0.35;
    /* everyone in range and in his arc, ranked by weight; the sight lines are then checked best first and the first clear one is
       the pick (the same pick as checking them all, with a fraction of the sight checks) */
    const C = TIER.cand; let nc = 0;
    for (const t of list) {
      const tp = t.isPlayer ? P.eyePos : (t.isVehicle ? t.pos : t.chest(_u));
      const d = eye.distanceTo(tp);
      let range = this.view; if (t.isPlayer && P.crouch > 0.5 && this.state !== 'combat') range *= 0.6;
      if (G.env.night && t.isPlayer && this.state !== 'combat') range *= 0.55;
      if (d > range) continue;
      // facing cone when not alert
      if (this.state !== 'combat' && d > 8) { const a = Math.atan2(-(tp.x - this.pos.x), -(tp.z - this.pos.z)); if (Math.abs(angDiff(this.yaw, a)) > 1.2) continue; }
      const w = t.isPlayer ? d * (this.prefP ? 0.85 : 1.35) : t.isVehicle ? d * 1.1 : d;
      const e = C[nc] || (C[nc] = { w: 0, t: null, p: v3() }); e.w = w; e.t = t; e.p.copy(tp); nc++;
    }
    if (nc > 1) { const A = TIER.candS; A.length = nc; for (let i = 0; i < nc; i++) A[i] = C[i]; A.sort((a, b) => a.w - b.w); for (let i = 0; i < nc; i++) { losBudget(); if (hasLOS(eye, A[i].p)) { best = A[i].t; bd = A[i].w; break; } } }
    else if (nc === 1) { losBudget(); if (hasLOS(eye, C[0].p)) { best = C[0].t; bd = C[0].w; } }
    const now = G.time, tdt = Math.min(0.6, now - (this.lastThink ?? now)); this.lastThink = now;
    // stealth missions: the player is noticed gradually (suspicion meter) instead of instantly
    if (G.stealth && this.team === 'enemy' && this.state !== 'combat') {
      if (best && best.isPlayer) {
        const d = eye.distanceTo(P.eyePos); let rate = clamp(1.6 - d / (this.view * 0.9), 0.15, 1.6) * (P.crouch > 0.5 ? 0.45 : 1) * (P.speed > 3 ? 1.6 : P.speed > 0.5 ? 1 : 0.6) * (d < 5 ? 3 : 1);
        this.sus = Math.min(1, (this.sus || 0) + rate * tdt * 0.9); this.susPos = P.pos.clone();
        if (this.sus >= 1) { this.sus = 1; this.target = PT; this.knownPos = P.pos.clone(); this.state = 'combat'; this.repath = 0; this.sees = true; alertNear(this, 22); if (this.o.onAlert) this.o.onAlert(this); }
        else { this.sees = false; this.goal = null; this.investigate = this.sus > 0.45 ? this.susPos : null; }
        return;
      }
      this.sus = Math.max(0, (this.sus || 0) - tdt * 0.25); if (this.sus < 0.2) this.investigate = null; this.sees = false;
      if (best) { this.target = best; this.knownPos = best.pos.clone(); this.state = 'combat'; this.repath = 0; this.sees = true; alertNear(this, 22); if (this.o.onAlert) this.o.onAlert(this); }
      return;
    }
    this.sees = !!best;
    if (best) { this.target = best; this.knownPos = (best.isPlayer ? P.pos : best.pos).clone(); if (this.state !== 'combat') { this.state = 'combat'; this.repath = 0; if (this.team === 'enemy') { if (G.stealth) alertNear(this, 22); if (this.o.onAlert) this.o.onAlert(this); } } }
  }
  pickGoal() {
    const tgt = this.knownPos; if (!tgt) return;
    const dT = this.pos.distanceTo(tgt);
    if (this.rush) { this.goal = tgt.clone().add(v3(rand(-3, 3), 0, rand(-3, 3))); this.wantCrouch = false; return; }
    const pref = this.kind === 'heavy' ? 22 : this.team === 'ally' ? 18 : rand(14, 30);
    let best = null, bs = -1e9;
    for (const c of G.covers) {
      const dd = c.distanceTo(this.pos); if (dd > 22 || dd < 1) continue;
      const dt2 = c.distanceTo(tgt); if (dt2 < 6) continue;
      let taken = false; for (const a of G.actors) if (a !== this && a.alive && a.goal && a.goal.distanceToSquared(c) < 1.5) { taken = true; break; }
      if (taken) continue;
      const s = -Math.abs(dt2 - pref) - dd * 0.6 + rand(0, 6); if (s > bs) { bs = s; best = c; }
    }
    if (best && Math.random() < 0.85) { this.goal = best.clone().add(v3(rand(-0.4, 0.4), 0, rand(-0.4, 0.4))); this.wantCrouch = Math.random() < 0.7; }
    else {
      _w.subVectors(this.pos, tgt).setY(0).normalize(); const side = v3(-_w.z, 0, _w.x).multiplyScalar(rand(-8, 8));
      this.goal = tgt.clone().addScaledVector(_w, clamp(dT, pref * 0.7, pref)).add(side); this.wantCrouch = Math.random() < 0.4;
    }
  }
  update(dt) {
    const m = this.m;
    if ((this.lodT = (this.lodT || 0) - dt) <= 0) { this.lodT = 0.3 + Math.random() * 0.1; const dc = this.pos.distanceTo(camera.position); soldierLod(m, dc); actorFar(this, dc); }
    if (this._inst && !this._inst.dead && (this.puppet || !this.alive)) actorNear(this); /* scripted poses and deaths are played on the full body */
    if (this.puppet && this.alive) { this.puppet(this, dt); return; } /* a scripted figure: the mission moves and poses it (crowds, rioters); it can still be shot and die normally */
    if (!this.alive) {
      this.deadT += dt; if (this.frozen) return; /* merged where he lies (battle zone): nothing left to pose */
      const v = this.deathKind ?? 0;
      if (v === 2) { // crumple: knees buckle first, then topple sideways
        const k1 = clamp(this.deadT / 0.35, 0, 1), k2 = clamp((this.deadT - 0.3) / 0.5, 0, 1);
        poseSoldier(m, { moving: false, crouch: k1, aim: 0, skipIK: true }, dt);
        m.root.rotation.z = smooth(k2) * 1.45 * this.fallDir; m.root.rotation.x = smooth(k2) * 0.3; m.root.position.y = this.pos.y - smooth(k2) * 0.25;
      } else if (v === 3) { // spin and drop
        const k = clamp(this.deadT / 0.7, 0, 1); m.root.rotation.y = this.yaw + smooth(k) * 2.2 * this.fallDir; m.root.rotation.x = smooth(clamp((this.deadT - 0.2) / 0.5, 0, 1)) * this.fall * 1.5;
        poseSoldier(m, { moving: false, crouch: 0, aim: 0, skipIK: true }, dt);
      } else { // straight back / forward, arms flung
        const k = clamp(this.deadT / (this.blast ? 0.45 : 0.6), 0, 1);
        m.root.rotation.x = smooth(k) * this.fall * 1.5; m.root.position.y = this.pos.y - smooth(k) * 0.08;
        if (this.blast) { const kk = clamp(this.deadT / 0.45, 0, 1); m.root.position.x = this.pos.x + this.blast.x * Math.sin(kk * Math.PI * 0.5) * 2.2; m.root.position.z = this.pos.z + this.blast.z * Math.sin(kk * Math.PI * 0.5) * 2.2; m.root.position.y = this.pos.y + Math.sin(kk * Math.PI) * 0.9 - smooth(kk) * 0.08; }
        poseSoldier(m, { moving: false, crouch: 0, aim: 0, skipIK: true }, dt);
        m.armR.rotation.set(0, 0, 0); m.armR.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(2.4 * Math.sign(-this.fall), 0, 0.6)), Math.min(1, dt * 6));
        m.armL.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(2.2 * Math.sign(-this.fall), 0, -0.6)), Math.min(1, dt * 6));
      }
      if (this.deadT > 40 && this.team !== 'ally' && !this.zb) this.remove(); /* a battle zone keeps its own dead (bzBodies) */
      if (this.ammo && P.alive && this.deadT > 0.5 && this.pos.distanceToSquared(P.pos) < 2.6) { this.ammo = false; giveAmmoPickup(); }
      return;
    }
    if (this.downT > 0) { this.downT -= dt; if (this.downT <= 0) { this.hp = this.maxHp; } }
    this.supp = Math.max(0, (this.supp || 0) - dt * 0.5); if (this.supp > 0.8 && this.team === 'enemy' && !this.rush) this.wantCrouch = true;
    // perception
    if (this.tier === 'scripted') scriptCheck(this, dt); else if (this.scr0) demoteCheck(this, dt);
    this.losT -= dt; if (this.losT <= 0 && this.team !== 'civ' && !this.passive && this.tier !== 'scripted') { const far = this.pos.distanceToSquared(P.pos) > 6400; this.losT = far ? rand(1, 1.3) : rand(0.2, 0.4); this.think(); } /* past 80 m: a look round once a second */
    let moveDir = null, speed = this.speed, faceYaw = null;
    if (this.tier === 'scripted') { const r = scriptStep(this, dt); moveDir = r.d; speed = r.s; faceYaw = r.f; }
    else if (this.leading) {
      const lt = this.trail[this.trail.length - 1]; if (lt.distanceToSquared(this.pos) > 0.5) { this.trail.push(this.pos.clone()); if (this.trail.length > 300) this.trail.shift(); }
      if (this.pausedForPlayer) { faceYaw = Math.atan2(-(P.pos.x - this.pos.x), -(P.pos.z - this.pos.z)); }
      else if (this.goal && Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) > 0.9) { const w = wayTo(this, this.goal.x, this.goal.z, dt); moveDir = _md.set((w ? w[0] : this.goal.x) - this.pos.x, 0, (w ? w[1] : this.goal.z) - this.pos.z).normalize(); speed = this.leadSpeed || 3.4; if (this.playerAhead > 6) speed = catchUp(this, this.playerAhead, speed); }
      // shoot while moving / waiting if an enemy is visible
      this.fireCd -= dt;
      if (this.sees && this.target && this.target.alive !== false && this.fireCd <= 0 && !this.noShoot) { if (this.burst <= 0) this.burst = randi(2, 4); this.shoot(this.target); this.burst--; this.fireCd = this.burst > 0 ? 0.13 : rand(0.9, 1.8); }
      if (this.sees && this.target && !moveDir) { const tp = this.target.isPlayer ? P.pos : this.target.pos; faceYaw = Math.atan2(-(tp.x - this.pos.x), -(tp.z - this.pos.z)); }
    } else if ((this.team === 'ally' || (this.route && this.route.force)) && (this.route || this.goTo || (this.follow && (this.follow.leader || this.follow.point)))) {
      // scripted movement wins over picking cover: walk the given route (or the leader's trail), shoot what is seen, stop and crouch at the stops
      let gx = null, gz = null, run = false;
      if (this.route) {
        const r = this.route, w = r.pts[r.i];
        if (!w) { this.route = null; this.home = this.pos.clone(); this.goal = null; if (r.done) r.done(); }
        else if (r.waitT > 0) { // holding at a stop: crouched behind the cover, up to shoot when there is something to shoot
          r.waitT -= dt; this.wantCrouch = w.crouch !== false && !(this.sees && this.target);
          if (r.waitT <= 0) { if (!w.until || w.until()) { r.i++; r.waitT = 0; } else r.waitT = 0.25; }
        } else {
          const d = Math.hypot(w.x - this.pos.x, w.z - this.pos.z);
          if (r.bi !== r.i) { r.bi = r.i; r.bd = d; r.bt = G.time; }
          if (d < r.bd - 0.3) { r.bd = d; r.bt = G.time; }
          if (d < 0.9 || (G.time - r.bt > 3 && d < 4)) { if (w.wait || w.until) r.waitT = w.wait || 0.25; else r.i++; }
          else { if (G.time - r.bt > 6) this.pos.lerp(v3(w.x, this.pos.y, w.z), 0.04); gx = w.x; gz = w.z; run = !!w.run; this.wantCrouch = false; }
        }
      } else if (this.goTo) {
        if (this.pos.distanceTo(this.goTo) < 1.5) { this.goTo = null; this.home = this.pos.clone(); }
        else { gx = this.goTo.x; gz = this.goTo.z; run = true; }
      } else if (this.follow.point) {
        /* point man: stays out in front of the private, on the line towards the objective (or the way he is facing), moving in bounds
           from one spot to the next and holding there down on a knee; he leaves a trail for the fire teams to bound along */
        const lt = this.trail[this.trail.length - 1]; if (lt.distanceToSquared(this.pos) > 0.5) { this.trail.push(this.pos.clone()); if (this.trail.length > 300) this.trail.shift(); }
        const op = G.objPos, fx0 = -Math.sin(P.yaw), fz0 = -Math.cos(P.yaw); let dx = fx0, dz = fz0, lim = 9;
        if (op) { const ox = op.x - P.pos.x, oz = op.z - P.pos.z, ol = Math.hypot(ox, oz); if (ol > 3) { dx = ox / ol; dz = oz / ol; lim = Math.min(9, ol - 2); } else lim = 0; }
        if (G.indoor) while (lim > 0 && !probeFree(P.pos, dx, dz, lim + 0.4, P.pos.y)) lim = Math.max(0, lim - 1.5); /* in a building the line ahead ends at the wall */
        const tx = P.pos.x + dx * lim, tz = P.pos.z + dz * lim, dd = Math.hypot(tx - this.pos.x, tz - this.pos.z), bd = this.bnd || (this.bnd = { on: false, t: 0 });
        if (!bd.on) { if (dd > 6 && G.time - bd.t > 1.2) { bd.on = true; bd.t = G.time; if (lim > 0) soldierAct(this, 'go'); } } else if (dd < 1.2 || G.time - bd.t > 8) { bd.on = false; bd.t = G.time; if (aliveEnemies().some((e) => e.pos.distanceTo(this.pos) < 60)) soldierAct(this, 'down'); else soldierAct(this, 'halt'); }
        if (bd.on && lim > 0) { gx = tx; gz = tz; run = dd > 7; this.lastDir = [dx, dz]; this.leadSpeed = run ? 5.2 : 3.6; }
        else { this.leadSpeed = 0; this.wantCrouch = !(this.sees && this.target); if (!(this.sees && this.target)) faceYaw = Math.atan2(-dx, -dz); }
        if (G.indoor) indoorCatch(this, dd);
        else if (dd > 30 && this.hero && hiddenFromView(this.pos) && hiddenFromView(v3(tx, this.pos.y, tz))) { this.pos.set(tx, floorAt(tx, tz, (G.upFloor || G.groundAt(tx, tz)) + 0.3), tz); this.lastPos.copy(this.pos); }
      } else {
        const f = this.follow, Lr = f.leader; const T = Lr.trail || [Lr.pos]; let acc = 0, prev = Lr.pos, tp = T[0], ti = 0;
        for (let i = T.length - 1; i >= 0; i--) { acc += prev.distanceTo(T[i]); prev = T[i]; if (acc >= (f.back || 3)) { tp = T[i]; ti = i; break; } }
        const nx = T[Math.min(ti + 1, T.length - 1)], tx = (nx.x - tp.x) || -Math.sin(Lr.yaw), tz = (nx.z - tp.z) || -Math.cos(Lr.yaw), tl = Math.hypot(tx, tz) || 1;
        let sd = f.side || 0; if (G.indoor && sd && !probeFree(tp, -(tz / tl) * Math.sign(sd), (tx / tl) * Math.sign(sd), Math.abs(sd) + 0.3, tp.y)) sd = 0; const fx = tp.x - (tz / tl) * sd, fz = tp.z + (tx / tl) * sd, dd = Math.hypot(fx - this.pos.x, fz - this.pos.z);
        /* bounding overwatch: the followers are two fire teams. A team sits set (down, weapon on its sector) while the other bounds,
           then it gets up and bounds past at a run to its next spot; never a creep of two steps and a halt behind a slot */
        if (G.indoor) indoorCatch(this, dd);
        const bd = this.bnd || (this.bnd = { on: false, t: 0 }), team = f.team ?? 0;
        const otherMoving = G.actors.some((a) => a !== this && a.alive && a.bnd && a.bnd.on && a.follow && a.follow.leader === Lr && (a.follow.team ?? 0) !== team);
        if (!bd.on) { if (dd > 10 || (dd > 4.5 && !otherMoving && G.time - bd.t > 0.6)) { bd.on = true; bd.t = G.time; bd.goal = G.coverPairs ? pairCover(this, Lr, team, fx, fz) : null; } }
        else { const gd = bd.goal ? Math.hypot(bd.goal.x - this.pos.x, bd.goal.z - this.pos.z) : dd; if (gd < 0.9 || (G.time - bd.t > 9 && gd < 2.5)) { bd.on = false; bd.t = G.time; } }
        if (bd.on) { gx = bd.goal ? bd.goal.x : fx; gz = bd.goal ? bd.goal.z : fz; run = true; }
        else { this.wantCrouch = !!Lr.wantCrouch || !(this.sees && this.target) || Lr.leadSpeed > 0;
          if (!(this.sees && this.target)) { const hx = Lr.lastDir ? Lr.lastDir[0] : tx / tl, hz = Lr.lastDir ? Lr.lastDir[1] : tz / tl; faceYaw = Math.atan2(-hx, -hz) + (sd > 0 ? -0.45 : sd < 0 ? 0.45 : 0); } } /* set: down on one knee, watching his side of the way ahead */
      }
      if (G.indoor && this.hero && this.follow) { this.stepTo = indoorStep(this); if (this.stepTo) { [gx, gz] = this.stepTo; run = true; this.wantCrouch = false; } } else this.stepTo = null;
      if (gx !== null) { const gone = Math.hypot(gx - this.pos.x, gz - this.pos.z), w = this.name ? this.stepTo || wayTo(this, gx, gz, dt) : null; moveDir = _md.set((w ? w[0] : gx) - this.pos.x, 0, (w ? w[1] : gz) - this.pos.z).normalize(); speed = run ? Math.max(this.speed, 5.2) : this.speed; if (this.follow || this.goTo) speed = catchUp(this, gone, speed); if (this.follow && this.follow.leader && this.follow.leader.leading) { const gd = Math.hypot(gx - this.pos.x, gz - this.pos.z); speed = Math.max(speed, Math.min(7.8, (this.follow.leader.leadSpeed || 0) + (gd > 3 ? 0.6 : 0))); } }
      this.fireCd -= dt;
      if (!this.noShoot && this.sees && this.target && this.target.alive !== false && this.fireCd <= 0 && this.downT <= 0) { if (this.burst <= 0) this.burst = this.kind === 'heavy' ? randi(5, 9) : randi(2, 4); this.shoot(this.target); this.burst--; this.fireCd = this.burst > 0 ? (this.kind === 'heavy' ? 0.09 : 0.13) : rand(0.9, 1.9); }
      if (this.sees && this.target && (!moveDir || !run)) { const tp = this.target.isPlayer ? P.pos : this.target.pos; faceYaw = Math.atan2(-(tp.x - this.pos.x), -(tp.z - this.pos.z)); }
      this.allyNade = (this.allyNade ?? rand(8, 20)) - dt;
      if (this.allyNade <= 0 && this.name && this.target && this.target.alive !== false && !this.target.isVehicle && !this.sees && !moveDir) { this.allyNade = rand(22, 40); const tp = this.target.pos, d = tp.distanceTo(this.pos);
        if (d > 12 && d < 30 && tp.distanceTo(P.pos) > 10 && Math.random() < 0.5) { soldierAct(this, 'throw', { to: tp.clone() }); faceYaw = Math.atan2(-(tp.x - this.pos.x), -(tp.z - this.pos.z)); S_say_nade(this); } } /* a grenade over the cover onto men he knows are there */
    } else
    if (this.team === 'civ') {
      if (this.waitT > 0) { this.waitT -= dt; this.wantCrouch = false; this.jig = (this.jig || 0) - dt; if (this.jig <= 0) { this.jig = rand(0.3, 0.9); this.jigDir = Math.random() < 0.55 ? v3(rand(-1, 1), 0, rand(-1, 1)).normalize() : null; this.lookYaw = rand(-Math.PI, Math.PI); }
        if (this.jigDir) { moveDir = _md.copy(this.jigDir); speed = 0.9; } faceYaw = this.lookYaw; }
      else if (this.goTo) { if (this.pos.distanceTo(this.goTo) < 1.3 || this.forceArrive) { this.forceArrive = false;
          if (this.o.then) { this.goTo = v3(this.o.then[0], 0, this.o.then[1]); this.o.then = null; this.waitT = this.o.wait ?? 0; }
          else if (this.o.vanish === 'hidden') { const d = this.pos.distanceTo(camera.position), dir = _md.subVectors(this.pos, camera.position).normalize(), fw = camera.getWorldDirection(v3()); if (d > 150 || (d > 30 && dir.dot(fw) < 0.15)) { this.remove(); return; } this.wantCrouch = true; }
          else if (this.o.vanish) { if (this.o.onRemove) this.o.onRemove(); this.remove(); return; } else this.goTo = null; }
        else { moveDir = _md.subVectors(this.goTo, this.pos).setY(0).normalize(); speed = this.o.speed || 4.2; } }
    } else if (this.state === 'combat' && !this.passive) {
      this.repath -= dt;
      if (this.repath <= 0) { this.repath = this.rush ? 1 : rand(4, 9); if (!this.hold) this.pickGoal(); }
      if (this.goal && this.pos.distanceTo(this.goal) > 0.8) { moveDir = _md.subVectors(this.goal, this.pos).setY(0).normalize(); }
      if (this.target && (this.target.alive === false)) { this.target = null; this.repath = 0; }
      if (this.target && this.sees) { const tp = this.target.isPlayer ? P.pos : this.target.pos; faceYaw = Math.atan2(-(tp.x - this.pos.x), -(tp.z - this.pos.z)); }
      // fire
      this.fireCd -= dt;
      if (!this.noShoot && this.sees && this.target && this.fireCd <= 0 && this.downT <= 0) {
        if (this.burst <= 0) this.burst = this.kind === 'heavy' ? randi(6, 12) : randi(2, 5);
        this.shoot(this.target); this.burst--;
        this.fireCd = this.burst > 0 ? (this.kind === 'heavy' ? 0.09 : 0.13) : rand(0.8, 2.0) * (this.team === 'ally' ? 1.1 : 1) * (1 + (this.supp || 0) * 1.2);
      }
      // grenade
      if (this.team === 'enemy' && !this.sees && this.knownPos && G.enemyNades !== false) {
        this.nadeCd -= dt;
        if (this.nadeCd <= 0) { this.nadeCd = rand(14, 26); const d = this.pos.distanceTo(P.pos); if (d < 26 && d > 7 && Math.random() < 0.55) this.throwNade(P.pos); }
      }
      if (moveDir) speed = this.speed * (this.rush ? 1.15 : 1);
    } else if (this.investigate && this.team === 'enemy') {
      const ip = this.investigate; faceYaw = Math.atan2(-(ip.x - this.pos.x), -(ip.z - this.pos.z));
      if (this.sus > 0.7 && this.pos.distanceTo(ip) > 3) { moveDir = _md.subVectors(ip, this.pos).setY(0).normalize(); speed = 1.6; }
    } else if (this.goTo) {
      // advancing toward an area
      if (this.pos.distanceTo(this.goTo) < 3) { this.goTo = null; if (this.o.alertOnArrive !== false) { this.state = 'combat'; this.knownPos = P.pos.clone(); this.repath = 0; } }
      else { moveDir = _md.subVectors(this.goTo, this.pos).setY(0).normalize(); speed = this.speed; }
    } else if (this.follow) {
      const f = this.follow; const off = f.offset || [2, 3];
      let gx, gz;
      if (f.leader) { // formation slot along the leader's own path: never cut corners, never bunch up
        const Lr = f.leader; const T = Lr.trail || [Lr.pos]; let acc = 0, prev = Lr.pos, tp = T[0], ti = 0; for (let i = T.length - 1; i >= 0; i--) { acc += prev.distanceTo(T[i]); prev = T[i]; if (acc >= (f.back || 3)) { tp = T[i]; ti = i; break; } }
        const nx = T[Math.min(ti + 1, T.length - 1)], tx = (nx.x - tp.x) || -Math.sin(Lr.yaw), tz = (nx.z - tp.z) || -Math.cos(Lr.yaw), tl = Math.hypot(tx, tz) || 1;
        const sd = f.side || 0; gx = tp.x - (tz / tl) * sd; gz = tp.z + (tx / tl) * sd;
        if (!probeFree(_u.set(tp.x, this.pos.y, tp.z), gx - tp.x, gz - tp.z, Math.abs(sd) + 0.3, this.pos.y)) { gx = tp.x; gz = tp.z; } }
      else { const tp = trailPoint(f.trail ?? Math.hypot(off[0], off[1]) + 1); const side = off[0] > 0 ? 0.9 : -0.9; gx = tp.x + Math.cos(P.yaw) * side; gz = tp.z - Math.sin(P.yaw) * side; }
      _u.set(gx, 0, gz); const d = Math.hypot(gx - this.pos.x, gz - this.pos.z);
      if (d > 1.2) { moveDir = _md.set(gx - this.pos.x, 0, gz - this.pos.z).normalize(); speed = d > 4 ? 5.6 : d > 2 ? 4.4 : 3; }
      // never left far behind: catch up out of sight
      if (d > 24 && this.hero && hiddenFromView(this.pos) && hiddenFromView(v3(gx, this.pos.y, gz))) { this.pos.set(gx, floorAt(gx, gz, (G.upFloor || G.groundAt(gx, gz)) + 0.3), gz); this.lastPos.copy(this.pos); }
    } else if (this.patrol) {
      const p = this.patrol[this.patI]; if (this.pos.distanceTo(p) < 1) this.patI = (this.patI + 1) % this.patrol.length;
      moveDir = _md.subVectors(p, this.pos).setY(0).normalize(); speed = 1.5;
    } else if (this.goal) {
      if (this.pos.distanceTo(this.goal) > 0.8) moveDir = _md.subVectors(this.goal, this.pos).setY(0).normalize(); else this.goal = null;
    }
    // ally in combat but enemies all dead: reset
    if (this.state === 'combat' && this.team === 'ally' && (!this.target || !this.target.alive) && !this.sees) { this.idleT = (this.idleT || 0) + dt; if (this.idleT > 3) { this.state = 'idle'; this.idleT = 0; if (this.follow) this.goal = null; } } else this.idleT = 0;
    // movement
    let moving = false;
    if (moveDir) {
      const before = _u.copy(this.pos);
      const sp = speed * (this.crouch > 0.5 ? 0.6 : 1);
      // steering: if the straight line ahead is blocked, look for the nearest free heading
      this.steerT = (this.steerT || 0) - dt;
      if (this.steerT <= 0) { this.steerT = 0.25; this.steer = null;
        if (!probeFree(this.pos, moveDir.x, moveDir.z, 2.2, this.pos.y)) { const base = Math.atan2(moveDir.x, moveDir.z); const side = this.steerSide || (Math.random() < 0.5 ? 1 : -1);
          for (const a of [0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.1, -2.1]) { const ang = base + a * side; const sx = Math.sin(ang), sz = Math.cos(ang); if (probeFree(this.pos, sx, sz, 2.2, this.pos.y)) { this.steer = v3(sx, 0, sz); this.steerSide = Math.sign(a * side) || 1; break; } } } }
      if (this.steer) moveDir = _md.copy(this.steer);
      /* momentum: the body carries its speed and swings round a turn in an arc, slowing for a sharp one, instead of snapping to a new heading */
      { const vx = this.mvx || 0, vz = this.mvz || 0, cv = Math.hypot(vx, vz); let tsp = sp;
        if (cv > 0.6) { const cosA = (vx * moveDir.x + vz * moveDir.z) / cv; tsp = sp * clamp(0.45 + 0.55 * cosA, 0.3, 1); }
        const k = Math.min(1, dt * (tsp > cv ? 5.5 : 8)); this.mvx = vx + (moveDir.x * tsp - vx) * k; this.mvz = vz + (moveDir.z * tsp - vz) * k; }
      const wx = this.pos.x, wz = this.pos.z; moveCircle(this.pos, this.mvx * dt, this.mvz * dt, 0.32, this.pos.y, 1.7, 0.12); if (typeof G.noWade === 'function') riverStop(this, wx, wz); if (this.keepOn) { const [kx, kz, kr] = this.keepOn; if (Math.hypot(this.pos.x - kx, this.pos.z - kz) > kr) { this.pos.x = wx; this.pos.z = wz; this.goal = this.home ? this.home.clone() : null; } } /* a round deck with no rail */
      moving = true;
      const moved = this.pos.distanceTo(this.lastPos);
      this.stuck += dt; if (this.stuck > 1) { if (moved < 0.35) { if (this.leading && this.routeGoal) { const d = _w.subVectors(this.routeGoal, this.pos).setY(0).normalize(); this.detSide = -(this.detSide || 1); this.goal = this.pos.clone().add(v3(-d.z * this.detSide * 3 + d.x * 1.2, 0, d.x * this.detSide * 3 + d.z * 1.2)); } else { const a = rand(0, TAU); this.goal = this.pos.clone().add(v3(Math.cos(a) * 4, 0, Math.sin(a) * 4)); } if (this.goTo && this.team === 'civ') { if (this.pos.distanceTo(this.goTo) < 6.5) this.forceArrive = true; } else if (this.goTo && !(this.way && (this.way.p || this.way.s)) && Math.random() < 0.3) this.goTo = null; } this.stuck = 0; this.lastPos.copy(this.pos); }
      if (faceYaw === null) faceYaw = Math.hypot(this.mvx, this.mvz) > 0.4 ? Math.atan2(-this.mvx, -this.mvz) : Math.atan2(-moveDir.x, -moveDir.z);
      this.wantCrouchNow = false;
    }
    if (!moveDir) { /* coming to a stop: a step or two to bleed off the speed, not a dead halt */
      const cv = Math.hypot(this.mvx || 0, this.mvz || 0);
      if (cv > 0.15) { const k = Math.max(0, 1 - dt * 7); this.mvx *= k; this.mvz *= k; moveCircle(this.pos, this.mvx * dt, this.mvz * dt, 0.32, this.pos.y, 1.7, 0.06); moving = cv > 0.9; if (moving) speed = cv; }
      else { this.mvx = this.mvz = 0; moveCircle(this.pos, 0, 0, 0.32, this.pos.y, 1.7, 0.06); } }
    { const fy = floorAt(this.pos.x, this.pos.z, this.pos.y + 0.5); let dy = fy - this.pos.y; if (this.keepUp) { /* upstairs in a building: nobody squeezed against a wall drops to the storey under it */ const o = this._up || (this._up = { p: this.pos.clone(), t: 0 }); if (dy < -3) { this.pos.copy(o.p); this.lastPos.copy(o.p); dy = 0; } else if (G.time - o.t > 0.6 && Math.abs(dy) < 0.3) { o.p.copy(this.pos); o.t = G.time; } } this.pos.y = Math.abs(dy) > 3 ? fy : dy === 0 ? this.pos.y : damp(this.pos.y, fy, dy > 0 ? 16 : 10, dt); }
    if (faceYaw === null && !moveDir && this.faceYaw != null && this.state !== 'combat') faceYaw = this.faceYaw;
    if (faceYaw !== null) { const dd = angDiff(this.yaw, faceYaw) * Math.min(1, dt * 8), cap = (moving ? 4.2 : 6.5) * dt; this.yaw += clamp(dd, -cap, cap); } /* a turn takes a moment, never a snap */
    const cr = (!moving && !(G.mission && G.mission.atEase) && (this.wantCrouch || this.downT > 0)) ? 1 : 0;
    this.crouch = damp(this.crouch, cr, 8, dt);
    // animate
    if (moving) this.walk += dt * speed * 2.0;
    this.flinch = Math.max(0, (this.flinch || 0) - dt * 4);
    if (this.recoilT > 0) this.recoilT -= dt;
    let pitch = 0; if (this.target && this.sees) { const tp = this.target.isPlayer ? P.eyePos : this.target.isVehicle ? this.target.pos : this.target.chest(_u); const ey = this.pos.y + 1.45; pitch = Math.atan2(tp.y - ey, Math.hypot(tp.x - this.pos.x, tp.z - this.pos.z)); }
    const near = this.pos.distanceToSquared(camera.position) < 90 * 90;
    /* off screen and past 60 m: the joints are worked out every third frame (with the time that went by), not every frame */
    this.poseAcc = (this.poseAcc || 0) + dt; const poseNow = near && this.pos.distanceToSquared(camera.position) < 3600 || (this.poseN = ((this.poseN || 0) + 1) % 3) === 0 || inFrustum(this.pos);
    if (this._inst) { this.poseAcc = 0; actorInstWrite(this, moving, moving ? speed : 0, dt); } /* far: one instance of the baked body, no joints to pose */
    else if (poseNow) { const pdt = this.poseAcc; this.poseAcc = 0;
      poseSoldier(m, { moving, speed: moving ? speed : 0, crouch: this.crouch, aim: (this.state === 'combat' && this.sees && !moving) || this.aimHold ? 1 : (this.state === 'combat' ? 0.35 : 0), walk: this.walk, pitch, sprint: moving && speed > 4.6 && this.state !== 'combat', flinch: this.flinch * (this.flinchDir || 1), recoil: this.recoilT > 0 ? 1 : 0, skipIK: !near }, pdt); }
    if (this.crutch) { m.armL.quaternion.setFromEuler(_limpE.set(0.08, 0, -0.22)); m.elL.quaternion.setFromEuler(_limpE.set(-0.15, 0, 0)); this.crutch.rotation.x = moving ? Math.sin(this.walk) * 0.32 : 0; m.legR.rotation.x *= 0.35; m.kneeR.rotation.x *= 0.4; m.hips.rotation.z = moving ? Math.max(0, Math.sin(this.walk)) * 0.07 : 0.03; }
    m.root.position.copy(this.pos); m.root.rotation.y = this.yaw;
    if (this.reloadT > 0) this.reloadT -= dt; if (this.talkT > 0) this.talkT -= dt;
    if ((this.act || this.reloadT > 0 || this.talkT > 0) && this.alive && !m.civ) actPose(this, dt); /* also off screen, so a throw still lands and a gesture still ends */
  }
  throwNade(tp) {
    const from = this.eye(v3()); const to = tp.clone().add(v3(rand(-2.5, 2.5), 0, rand(-2.5, 2.5)));
    const d = Math.hypot(to.x - from.x, to.z - from.z); const tt = clamp(d / 14, 0.6, 1.8);
    const vel = v3((to.x - from.x) / tt, (to.y - from.y) / tt + 0.5 * 9.8 * tt, (to.z - from.z) / tt);
    new Proj('grenade', from, vel, { owner: this, team: this.team });
    if (this.team === 'enemy' && to.distanceTo(P.pos) < 14) { const hero = G.actors.find((x) => x.alive && x.hero && x.team === 'ally' && x.name); const who = hero ? hero.name : G.ridersName; if (who) bark(who, '수류탄!', 1.6); }
  }
  shoot(t) {
    if (truceOn() && !this.noTruce && !t.noTruce) return;
    if (this.reloadT > 0) return; /* changing magazines: no fire until it is in */
    this.rounds = (this.rounds ?? randi(0, 20)) + 1; if (this.rounds >= (this.kind === 'heavy' ? 90 : 30) && this.m.gun) { this.rounds = 0; this.reloadT = rand(2.1, 2.7); this.reloadDur = this.reloadT; if (this.team === 'ally' && this.name && Math.random() < 0.35 && this.pos.distanceTo(P.pos) < 25) bark(this.name, pick(['재장전!', '탄창 교체!', '장전 중!']), 1.2); }
    const m = this.m; if (!m.muzzle && !this._inst) return; /* an unarmed man */
    if (this._inst) bgMuzzle({ b: this._inst.b, yaw: this.yaw, p: this.pos, cr: this.crouch }, _sw); else m.muzzle.getWorldPosition(_sw); /* far: the muzzle of the baked body he is drawn as */
    const tp = t.isPlayer ? (Math.random() < 0.2 ? P.eyePos.clone() : P.chestPos.clone()) : t.isVehicle ? t.pos.clone().setY(t.pos.y + 1) : t.chest(v3());
    if (t.isPlayer && P.ride && G.rideMiss) tp.add(v3(rand(-1, 1), rand(-0.2, 1), rand(-1, 1)).normalize().multiplyScalar(rand(2.2, 5))); /* G.rideMiss: they shoot at the aircraft and miss — the cracks and whizzes, never the hit */
    const dist = _sw.distanceTo(tp);
    let spread = (this.team === 'enemy' ? 0.05 / DIFF[SET.diff].acc : 0.045) / this.acc * (this.kind === 'heavy' ? 1.35 : 1);
    if (t.isPlayer) { spread *= 1 + Math.min(P.speed / 4.4, 1.5) * 0.55; spread /= (G.hitMul ?? 1); }
    spread *= 1 + (this.supp || 0) * 0.8; spread += Math.min(0.02, dist * 0.00015);
    if (t.isPlayer && P.ride && G.rideFar && dist > G.rideFar) spread += (dist - G.rideFar) * 0.004; /* a rifleman can't hold a moving aircraft past G.rideFar m: rounds go wide */
    const dir = _su.subVectors(tp, _sw).normalize();
    /* our side never fires through a crowd of civilians: with people in the line, hold */
    if (this.team === 'ally' && G.crowds) for (const c of G.crowds) if (c.ray(_sw, dir, dist - 0.8)) return;
    const gx = (Math.random() + Math.random() + Math.random() - 1.5) * spread, gy = (Math.random() + Math.random() + Math.random() - 1.5) * spread;
    const right = v3(-dir.z, 0, dir.x).normalize(), up = v3().crossVectors(right, dir);
    dir.addScaledVector(right, gx).addScaledVector(up, gy).normalize();
    const R = rayWorld(_sw, dir, 320); let best = R.t, hitWho = null, hitHead = false;
    // the player
    if (this.team === 'enemy' && P.alive && !P.ghost) {
      const hh = lerp(1.8, 1.2, P.crouch);
      let t1 = raySphere(_sw.x, _sw.y, _sw.z, dir.x, dir.y, dir.z, P.pos.x, P.pos.y + hh - 0.12, P.pos.z, 0.17);
      if (t1 >= 0 && t1 < best) { best = t1; hitWho = PT; hitHead = true; }
      t1 = rayAABB(_sw.x, _sw.y, _sw.z, dir.x, dir.y, dir.z, { min: { x: P.pos.x - 0.28, y: P.pos.y, z: P.pos.z - 0.28 }, max: { x: P.pos.x + 0.28, y: P.pos.y + hh - 0.3, z: P.pos.z + 0.28 } }, best);
      if (t1 >= 0 && t1 < best) { best = t1; hitWho = PT; hitHead = false; }
    }
    // soldiers of the opposing side
    for (const a of G.actors) {
      if (!a.alive || a === this || a.team === this.team || a.team === 'civ') continue;
      if (Math.abs(a.pos.x - _sw.x) > best + 1 && Math.abs(a.pos.z - _sw.z) > best + 1) continue;
      const bh = a.h - 0.3;
      const t1 = rayAABB(_sw.x, _sw.y, _sw.z, dir.x, dir.y, dir.z, { min: { x: a.pos.x - 0.27, y: a.pos.y, z: a.pos.z - 0.27 }, max: { x: a.pos.x + 0.27, y: a.pos.y + bh + 0.3, z: a.pos.z + 0.27 } }, best);
      if (t1 >= 0 && t1 < best) { best = t1; hitWho = a; }
    }
    const stop = _sw.clone().addScaledVector(dir, Math.min(best, 320));
    if (hitWho === PT && P.ride && G.rideMiss) hitWho = null;
    if (hitWho === PT) damagePlayer((this.kind === 'heavy' ? 11 : 9) * (hitHead ? 1.6 : 1) * DIFF[SET.diff].dmg, this.pos);
    else if (hitWho) { hitWho.hurt(this.team === 'ally' ? (this.hero ? 30 : 22) : 26, this); FX.blood(stop); if (hitWho.alive === false && Math.random() < 0.5) FX.blood(stop); }
    else if (R.c) { FX.dust(stop, 3, G.env.snow ? [0.85, 0.87, 0.9] : [0.5, 0.47, 0.42], 0.12); if (R.c !== 'ground') FX.sparks(stop, 1); }
    // near misses on the player: crack, whiz and suppression
    if (this.team === 'enemy' && hitWho !== PT && P.alive) {
      const toP = v3().subVectors(P.eyePos, _sw); const along = toP.dot(dir);
      if (along > 0 && along < best + 2) { const miss = toP.addScaledVector(dir, -along).length(); if (miss < 2.6) { G.supp = Math.min(1.2, (G.supp || 0) + (2.6 - miss) * 0.08); const sp = spatial(_sw.clone().addScaledVector(dir, along)); if (miss < 1.4) SFX.crack(sp.pan); else if (Math.random() < 0.6) SFX.whiz(sp.pan); } }
    }
    tracer(_sw, stop, this.team === 'enemy' ? [1, 0.55, 0.35] : [1, 0.85, 0.5]);
    FX.muzzle(_sw, dir, 0.9); if (Math.random() < (G.env.night || G.env.snow > 1 ? 0.6 : 0.25)) flashLight(_sw, 0xffa040, G.env.snow > 1 ? 8 : 4, G.env.snow > 1 ? 14 : 8, 0.06);
    if (G.env.snow > 1 || G.env.night) particle({ add: true, x: _sw.x, y: _sw.y, z: _sw.z, life: 0.06, size: 0.9, color: [1, 0.7, 0.35] });
    SFX.shot(this.kind === 'heavy' ? 'mg' : this.team === 'enemy' ? 'enemy' : 'rifle', _sw.clone());
    this.lastFire = G.time; this.recoilT = 0.06;
  }
}
/* player pseudo-target */
const PT = { isPlayer: true, get pos() { return P.pos; }, get alive() { return P.alive; } };

/* ---------------- squad acting ----------------
   what a soldier does with his body on top of moving and shooting: the left hand signals (halt: fist up; move: a sweep forward;
   down: palm pumping; pointing), a magazine change (the rifle dips, the left hand pulls the magazine, goes to the pouch and back,
   slaps it home), throwing a grenade (wind up, throw, follow through), and when he talks, his head turns to whoever he is talking to
   and the free hand moves with the words. Limbs are aimed in world directions and turned into each joint's own frame */
const _actQ = new THREE.Quaternion(), _actD = v3(), _actDown = v3(0, -1, 0);
function aimLimb(g, wdir) { g.parent.getWorldQuaternion(_actQ); _actD.copy(wdir).applyQuaternion(_actQ.invert()).normalize(); g.quaternion.setFromUnitVectors(_actDown, _actD); }
function actPose(a, dt) {
  const m = a.m; m.root.updateMatrixWorld(true);
  const fw = v3(-Math.sin(a.yaw), 0, -Math.cos(a.yaw)), rt = v3(-fw.z, 0, fw.x), up = v3(0, 1, 0);
  const lerpDir = (u, v, k) => u.clone().lerp(v, k).normalize();
  if (a.reloadT > 0 && m.gun) { const k = 1 - a.reloadT / (a.reloadDur || 2.4);
    bend(m.gun, 'x', 0.45); bend(m.gun, 'z', 0.35); m.gun.updateMatrix();
    const mag = v3(0, -0.1, -0.2).applyMatrix4(m.gun.matrix), pouch = v3(0.02, 0.28, -0.24), tgt = k < 0.25 ? mag : k < 0.55 ? mag.clone().lerp(pouch, Math.sin((k - 0.25) / 0.3 * Math.PI)) : k < 0.8 ? mag : mag.clone().add(v3(0, 0.03 * Math.sin(k * 40), 0));
    armIK(m.armL, m.elL, tgt, -1); }
  else if (a.act) { const A = a.act; A.t += dt; const k = A.t / A.dur; if (k >= 1) { a.act = null; m.head.rotation.z = 0; return; }
    const env = Math.min(1, Math.min(k, 1 - k) * 5); /* in and out over a fifth of the gesture */
    if (A.kind === 'halt') { aimLimb(m.armL, lerpDir(_actDown, rt.clone().negate().addScaledVector(up, 0.15), env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(rt.clone().negate(), up, env)); }
    else if (A.kind === 'go') { const sw = Math.sin(Math.min(1, k * 1.4) * Math.PI); aimLimb(m.armL, lerpDir(_actDown, fw.clone().addScaledVector(up, 0.9 * sw).addScaledVector(rt, -0.3), env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(_actDown, fw.clone().addScaledVector(up, 0.3 * sw), env)); }
    else if (A.kind === 'down') { const pump = 0.25 + Math.abs(Math.sin(A.t * 7)) * 0.35; aimLimb(m.armL, lerpDir(_actDown, rt.clone().negate().addScaledVector(fw, 0.6).addScaledVector(up, -pump), env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(_actDown, fw.clone().addScaledVector(up, -pump), env)); }
    else if (A.kind === 'point') { const d = (A.dir || fw).clone().setY(0.08).normalize(); aimLimb(m.armL, lerpDir(_actDown, d, env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(_actDown, d, env)); m.head.rotation.y = clamp(angDiff(a.yaw, Math.atan2(-d.x, -d.z)), -0.9, 0.9) * env; }
    else if (A.kind === 'throw') { const wind = k < 0.45 ? k / 0.45 : 1 - (k - 0.45) / 0.55; const back = fw.clone().negate().addScaledVector(up, 0.9).normalize(), fwd = fw.clone().addScaledVector(up, 0.5).normalize();
      aimLimb(m.armR, k < 0.45 ? lerpDir(_actDown, back, wind) : lerpDir(fwd, back, wind)); m.armR.updateMatrixWorld(true); aimLimb(m.elR, k < 0.45 ? lerpDir(_actDown, up, wind) : fwd);
      if (!A.done && k >= 0.5) { A.done = true; if (A.to) a.throwNade(A.to); } } 
    /* the talking gestures (S.say(..., { act })): head and left hand; the rifle stays in the right */
    else if (A.kind === 'nod') m.head.rotation.x = -Math.abs(Math.sin(A.t * 6.5)) * 0.3 * env;
    else if (A.kind === 'glance') { const e = Math.min(1, Math.min(A.t, A.dur - A.t) * 3), q = e * e * (3 - 2 * e), d = A.at; if (d) m.head.rotation.y = clamp(angDiff(a.yaw, Math.atan2(-(d.x - a.pos.x), -(d.z - a.pos.z))), -1.05, 1.05) * q; m.head.rotation.x = 0.04 * q; } /* only the head goes round, and stays on him while he talks */
    else if (A.kind === 'laugh') { const j = Math.max(0, Math.sin(A.t * 17)) * env; m.head.rotation.x = (0.16 - j * 0.09) * env; m.head.rotation.z = 0.07 * env; bend(m.torso, 'x', 0.09 * env - j * 0.06); } /* shoulders going */
    else if (A.kind === 'shake') { m.head.rotation.y = Math.sin(A.t * 9) * 0.38 * env; m.head.rotation.x = -0.08 * env; }
    else if (A.kind === 'shrug') { m.head.rotation.z = 0.2 * env; m.head.rotation.x = 0.06 * env; aimLimb(m.armL, lerpDir(_actDown, rt.clone().negate().multiplyScalar(0.55).addScaledVector(up, -0.8).addScaledVector(fw, 0.2), env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(_actDown, fw.clone().addScaledVector(rt, -0.6).addScaledVector(up, 0.25), env)); }
    else if (A.kind === 'chin') { const d = (A.dir || fw).clone().setY(0).normalize(); m.head.rotation.y = clamp(angDiff(a.yaw, Math.atan2(-d.x, -d.z)), -0.9, 0.9) * env; m.head.rotation.x = (0.05 + Math.max(0, Math.sin(Math.min(1, k * 2.2) * Math.PI)) * 0.3) * env; }
    else if (A.kind === 'beckon') { const c = Math.max(0, Math.sin(A.t * 7)); aimLimb(m.armL, lerpDir(_actDown, fw.clone().addScaledVector(up, -0.15).addScaledVector(rt, -0.25), env)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, lerpDir(_actDown, fw.clone().multiplyScalar(1 - c).addScaledVector(up, 0.4 + c * 1.1).addScaledVector(rt, -0.1), env)); }
    else if (A.kind === 'radio' || A.kind === 'helmet' || A.kind === 'mag') { /* the hand to a place on the body, held, and back: ear and handset, helmet brim, a magazine pulled and looked at */
      const rest = v3(-0.2, 0.12, -0.08), at = A.kind === 'radio' ? v3(-0.13, 0.75, 0.0) : A.kind === 'helmet' ? v3(-0.06, 0.86, -0.13 + Math.sin(A.t * 8) * 0.015) : (k < 0.35 ? v3(-0.06, 0.28, -0.24) : v3(-0.04, 0.5, -0.32));
      armIK(m.armL, m.elL, rest.lerp(at, env), -1);
      if (A.kind === 'radio') { m.head.rotation.z = -0.16 * env; m.head.rotation.x = -0.12 * env; } else if (A.kind === 'mag') m.head.rotation.x = -0.45 * env; else m.head.rotation.x = -0.1 * env; } }
  if (a.talkT > 0 && !a.act) { /* talking: the head turns to the private (if he is close) and nods with the words; a free hand moves too */
    const near = a.pos.distanceTo(P.pos) < 22, want = near ? clamp(angDiff(a.yaw, Math.atan2(-(P.pos.x - a.pos.x), -(P.pos.z - a.pos.z))), -1.1, 1.1) : 0;
    m.head.rotation.y = damp(m.head.rotation.y || 0, want, 6, dt); m.head.rotation.x = Math.sin(G.time * 9) * 0.05;
    if (!(a.sees && a.target) && a.reloadT <= 0 && m.gun && near) { const g = Math.sin(G.time * 5.5) * 0.25; aimLimb(m.armL, fw.clone().addScaledVector(up, -0.9 + g * 0.3).addScaledVector(rt, -0.35)); m.armL.updateMatrixWorld(true); aimLimb(m.elL, fw.clone().addScaledVector(up, -0.1 + g).addScaledVector(rt, -0.2)); } }
  else if (!a.act && m.head.rotation.y) m.head.rotation.y = damp(m.head.rotation.y, 0, 5, dt);
}
/* start a gesture on a soldier: halt, go, down, point (dir), throw (to) */
function soldierAct(a, kind, o = {}) { if (!a || !a.alive || !a.m || a.m.civ) return; if (a.act && a.act.kind === 'throw') return; a.act = Object.assign({ kind, t: 0, dur: { halt: 1.5, go: 1.1, down: 1.6, point: 1.6, throw: 1.1, nod: 1.1, shake: 1.2, shrug: 1.3, chin: 1.0, beckon: 1.6, radio: 2.6, helmet: 1.3, mag: 2.0 }[kind] || 1.2 }, o);
  if (a.m.head) a.m.head.rotation.z = 0; }
/* a line said by a named soldier: he talks with his head and hands; directions in it (12시, 왼쪽, 저기...) make him point */
function actorSays(who, text, dur, act) {
  const a = G.actors.find((x) => x.alive && x.name && x.team !== 'enemy' && (x.name === who || who.startsWith(x.name) || x.name.startsWith(who.split(' ')[0]))); if (!a) return;
  a.talkT = Math.min(dur, 4);
  /* a gesture named by the script wins (string or { kind, dir, delay }); otherwise one read off the words, a direction first */
  if (act) { const A = typeof act === 'string' ? { kind: act } : act, go = () => soldierAct(a, A.kind, A); if (A.delay) setGameTimeout(go, A.delay); else go(); return; }
  const clock = /(\d{1,2})\s*시/.exec(text), wl = /왼쪽|좌측/.test(text), wr = /오른쪽|우측/.test(text), there = /저기|전방|앞에|보인다|보입/.test(text);
  if (clock || wl || wr || there) { let yaw = a.yaw; const foe = (aliveEnemies ? aliveEnemies() : []).filter((e) => e.pos.distanceTo(a.pos) < 120).sort((p, q) => p.pos.distanceTo(a.pos) - q.pos.distanceTo(a.pos))[0];
    if (clock) yaw = a.yaw - ((+clock[1] % 12) / 12) * Math.PI * 2; else if (wl) yaw = a.yaw + 1.2; else if (wr) yaw = a.yaw - 1.2; else if (foe) yaw = Math.atan2(-(foe.pos.x - a.pos.x), -(foe.pos.z - a.pos.z));
    soldierAct(a, 'point', { dir: v3(-Math.sin(yaw), 0, -Math.cos(yaw)) }); return; }
  if (a.act || a.reloadT > 0) return;
  const kind = /무전|본부|사령부|상황실|교신/.test(text) && /[.!]/.test(text) && Math.random() < 0.6 ? 'radio' : /따라와|이리 와|이쪽으로|붙어|모여/.test(text) ? 'beckon' : /엎드려|숙여|낮춰/.test(text) ? 'down' : /탄약|탄창|몇 발/.test(text) ? 'mag'
    : /^(아니|안 돼|안돼|못 |글렀|틀렸)|안 됩|안 돼/.test(text) ? 'shake' : /글쎄|모르겠|어쩌겠|별수|뭐 어때/.test(text) ? 'shrug' : /^(알겠|그래|좋아|맞|됐|오케이|확인|네[,.!]|예[,.!])/.test(text) ? 'nod' : null;
  if (kind) setGameTimeout(() => soldierAct(a, kind), rand(0.15, 0.5));
}
function S_say_nade(a) { if (Math.random() < 0.7) bark(a.name, pick(['수류탄 투척!', '수류탄 간다!', '파편!']), 1.4); }
/* where a bounding man goes to ground (missions with G.coverPairs): the cover nearest his slot, shared with his team-mate — the first
   of the pair takes one side of it, the second the other side; nobody else's cover, never more than five metres off the slot */
function pairCover(me, Lr, team, fx, fz) {
  const mate = G.actors.find((a) => a !== me && a.alive && a.follow && a.follow.leader === Lr && (a.follow.team ?? 0) === team && a.bnd && a.bnd.goal && G.time - a.bnd.t < 4);
  if (mate && mate.bnd.goal.c && Math.hypot(mate.bnd.goal.c.x - fx, mate.bnd.goal.c.z - fz) < 7) { const c = mate.bnd.goal.c, s = -mate.bnd.goal.s; return { x: c.x + s * 0.75, z: c.z, c, s }; }
  let best = null, bd = 25;
  for (const c of G.covers) { const d2 = (c.x - fx) ** 2 + (c.z - fz) ** 2; if (d2 >= bd) continue;
    if (G.actors.some((a) => a !== me && a.alive && a.bnd && a.bnd.goal && a.bnd.goal.c === c && (a.follow ? (a.follow.team ?? 0) !== team || a.follow.leader !== Lr : true))) continue; bd = d2; best = c; }
  if (!best) return null; const s = Math.random() < 0.5 ? -1 : 1; return { x: best.x + s * 0.75, z: best.z, c: best, s };
}

