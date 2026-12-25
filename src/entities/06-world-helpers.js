/* ---------------- world helpers for missions ---------------- */
function enemy(x, z, o = {}) { return new Actor('enemy', x, z, o); }
function ally(x, z, o = {}) { const a = new Actor('ally', x, z, o); if (!a.name) a.name = randSoldierName(o.style || G.allyStyle); return a; }
/* another section of ours fighting its own way forward beside us, never a backdrop: two fire teams bounding cover to cover (one down
   on a knee firing on its sector while the other runs, then the other way round), each man on his own delay, speed and spot along the
   frontage, the team leader waving them on and halting them; they shoot, get shot and their kills are real (Actor fire, acc).
   pts: [[x, z, { w: frontage m, hold: s, gate: () => bool (must hold before they go on to it), maxWait: s }], ...]; o: { style, hp, acc, lead: m (bound on to the next point only once
   the private is within this distance of it along the way they are going, default 40; Infinity = never wait), until: () => bool (stop where they are and fight), fast: both teams on the move at once, a couple of
   seconds apart (to keep up with armour), name: radio call for barks, men: [actors already there to use instead of making n new ones] }. Returns { men, stop(), done: Promise } */
function allyTeam(S, n, x, z, pts, o = {}) {
  const men = [], tok = G.token; let stopped = false;
  for (const a of (o.men || []).filter((m) => m && m.alive)) { a.follow = null; a.route = null; a.hold = true; a.fireTeam = men.length % 2; a.state = 'combat'; men.push(a); } /* men already on the ground take it up */
  for (let i = men.length ? n : 0; i < n; i++) { const a = ally(x + rand(-2.5, 2.5), z + rand(-2.5, 2.5), { style: o.style || G.allyStyle, hp: o.hp ?? 140, acc: o.acc ?? 1.7, y: o.y }); a.fireTeam = i % 2; a.hold = true; a.state = 'combat'; a.knownPos = v3(pts[0][0], 0, pts[0][1]); a.wantCrouch = true; men.push(a); }
  const live = () => !stopped && G.token === tok && G.mode === 'play' && men.some((m) => m.alive), out = () => stopped || (o.until && o.until());
  const say = (a, lines) => { if (a && a.alive && a.name && a.pos.distanceTo(P.pos) < 30 && Math.random() < 0.45) bark(a.name, pick(lines), 1.3); };
  const done = (async () => { let prev = v3(x, 0, z);
    for (let i = 0; i < pts.length && live() && !out(); i++) { const [px, pz, w = {}] = pts[i], wp = v3(px, 0, pz), lead = w.lead ?? o.lead ?? 40, d0 = wp.clone().sub(prev).setY(0).normalize();
      const near = () => (P.pos.x - wp.x) * d0.x + (P.pos.z - wp.z) * d0.z > -lead; /* how far along the way the private is, wherever he is across it */
      const t0 = G.time; await S.until(() => !live() || out() || (!w.gate || w.gate()) && (near() || G.time - t0 > (w.maxWait ?? 90))); if (!live() || out()) break;
      const dir = wp.clone().sub(prev).setY(0); if (dir.lengthSq() < 0.01) dir.set(0, 0, -1); dir.normalize(); const side = v3(-dir.z, 0, dir.x), fw = w.w ?? 9;
      for (const ft of [0, 1]) { if (!live() || out()) break; const grp = men.filter((m) => m.alive && m.fireTeam === ft); if (!grp.length) continue;
        /* the other team gets down and covers */
        for (const m of men) if (m.alive && m.fireTeam !== ft && !m.goTo) m.wantCrouch = !(m.sees && m.target) || Math.random() < 0.5;
        soldierAct(grp[0], 'go'); say(grp[0], ['이동!', '전진, 전진!', '엄호해! 간다!', '따라붙어!']);
        grp.forEach((m, k) => { const lat = (k / Math.max(1, grp.length - 1) - 0.5) * fw + (ft ? fw * 0.18 : -fw * 0.18) + rand(-1.2, 1.2), back = ft ? rand(-2.5, -0.5) : rand(0, 2);
          S.later(rand(0.05, 0.9) + k * 0.12, () => { if (!m.alive || stopped) return; const c = coverNear(px + side.x * lat + dir.x * back, pz + side.z * lat + dir.z * back, 4); m.hold = false; m.goTo = c; m.o.speed = rand(4.3, 5.3); m.wantCrouch = false; }); });
        const t1 = G.time, cap = 4 + Math.max(...grp.map((m) => Math.hypot(px - m.pos.x, pz - m.pos.z))) / 3.8;
        if (o.fast && !ft) { await S.wait(rand(1.6, 2.6)); continue; } /* keeping up with armour: the second team goes while the first is still running */
        await S.until(() => !live() || G.time - t1 > 1.8 && (G.time - t1 > cap || men.every((m) => !m.alive || !m.goTo || m.pos.distanceTo(m.goTo) < 1.6)));
        for (const m of (o.fast ? men : grp)) if (m.alive) { m.goTo = null; m.hold = true; m.home = m.pos.clone(); m.goal = null; m.wantCrouch = !(m.sees && m.target); } /* set: they fight from here, not off after cover of their own */
        if (grp[0].alive) soldierAct(grp[0], aliveEnemies().some((e) => e.pos.distanceTo(grp[0].pos) < 60) ? 'down' : 'halt');
        if (!ft) say(grp[0], ['자리 잡았다! 엄호한다!', '엄호 중! 와!', '좋아, 2조 이동!']);
        await S.wait(rand(0.6, 1.4)); }
      prev = wp; await S.wait(w.hold ?? rand(1.5, 3.5)); }
    for (const m of men) if (m.alive) { m.goTo = null; m.home = m.pos.clone(); } })();
  return { men, done, stop() { stopped = true; for (const m of men) if (m.alive) m.goTo = null; } };
}
/* every soldier gets a name, so the dead are people */
const SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍', '유', '고', '문', '양', '손', '배', '백', '허', '노', '남'];
const GIV = ['도윤', '서준', '민준', '하준', '지호', '준우', '현우', '건우', '우진', '선우', '지훈', '승민', '태윤', '민재', '시우', '유찬', '은호', '재원', '동현', '성민', '준혁', '영호', '태민', '정우', '상훈', '경수', '진혁', '세진', '형준', '대현'];
const US_N = ['존슨', '가르시아', '데이비스', '로드리게스', '윌슨', '앤더슨', '토머스', '잭슨', '화이트', '해리스', '마틴', '톰슨', '클라크', '루이스', '워커', '홀', '영', '킹', '라이트', '스콧'];
const RANKS_K = ['이병', '일병', '일병', '상병', '상병', '병장', '병장', '하사'], RANKS_U = ['이병', '일병', '상병', '상병', '병장'];
/* random names never echo a named character's name (no 윤선우 next to 리선우) */
const CAST_GIV = ['지운', '도현', '선우', '하린', '한준'], CAST_US = ['콜', '로페즈', '레예스', '밀러', '브룩스'];
function randSoldierName(style) {
  const sq = Object.values((G.S && G.S.sq) || {}).map((a) => personOf(a.name));
  if (style === 'usmc') { const pool = US_N.filter((n) => !CAST_US.includes(n) && !sq.includes(n)); return pick(pool) + ' ' + pick(RANKS_U); }
  const taken = new Set([...CAST_GIV, ...sq.map((n) => n.slice(1))]); const g = pick(GIV.filter((x) => !taken.has(x))); return pick(SUR) + g + ' ' + pick(RANKS_K);
}
const RANK_ORDER = ['이병', '일병', '상병', '병장', '하사', '중사', '상사', '원사', '소위', '중위', '대위', '소령', '중령', '대령'];
function rankOf(name) { const t = (name || '').trim().split(/\s+/); for (let i = t.length - 1; i >= 0; i--) { const r = RANK_ORDER.indexOf(t[i]); if (r >= 0) return r; } return -1; }
function personOf(name) { return (name || '').trim().split(/\s+/)[0]; }
function vocative(given) { const c = given.charCodeAt(given.length - 1) - 0xac00; return given + (c >= 0 && c < 11172 && c % 28 ? '아' : '야'); }
function civ(x, z, o = {}) { return new Actor('civ', x, z, o); }
/* shooting a civilian ends the mission, as it would for any soldier: the screen says why */
function civilianShot() { if (G.mode !== 'play' || !P.alive || G.cut) return; if (!G.mission || !['rv', 'jk'].includes(G.mission.id)) return; /* only in 혁명 · 장악: elsewhere a stray round is too easy */ if (G.testMode) { console.log('PROBE civilian shot by the player'); return; } if (G.civFailT && G.time - G.civFailT < 0.1) return; G.civFailT = G.time; failMission('민간인 사살은 금지입니다.'); }

/* ---- what happens around a death: blood, fire, someone noticing ---- */
const POOLG = new THREE.CircleGeometry(1, 14); POOLG.rotateX(-Math.PI / 2); POOLG.userData.keep = true;
const POOLM = new THREE.MeshStandardMaterial({ color: 0x3a0806, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }); POOLM.userData.keep = true;
/* every pool on the map in one draw: 70 places, the oldest given up first */
function bloodPools() {
  if (G.pools && G.pools.parent === G.world) return G.pools; const m = new THREE.InstancedMesh(POOLG, POOLM, 70); m.count = 0; m.frustumCulled = false; m.userData.next = 0; m.userData.shSkip = true; m.userData.live = []; G.world.add(m); return (G.pools = m);
}
function onActorDeath(a, src) {
  if (a.team === 'civ' && !a.o.blood) return;
  setGameTimeout(() => {
    if (!a.m || !a.m.root.parent || a.noPool) return; /* noPool: fell into water */
    const m = bloodPools(), i = m.userData.next, id = {}; m.userData.next = (i + 1) % 70; m.userData.live[i] = id; m.count = Math.max(m.count, i + 1);
    const x = a.pos.x + rand(-0.3, 0.3), y = floorAt(a.pos.x, a.pos.z, a.pos.y + 0.5) + 0.02, z = a.pos.z + rand(-0.3, 0.3), M = new THREE.Matrix4(), put = (s) => { m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(x, y, z)); m.instanceMatrix.needsUpdate = true; }; put(0.05);
    let t = 0; const R = rand(0.55, 0.95); G.updaters.push((dt) => { if (m.userData.live[i] !== id) return true; t += dt; put(Math.min(R, 0.05 + t * 0.12)); return t > 9; });
  }, 0.7);
  if (a.team === 'ally' && !a.hero && a.name && G.mode === 'play') { try { const L = store.get('tumen_fallen', []); if (L.length < 400 && !L.includes(a.name)) { L.push(a.name); store.set('tumen_fallen', L); } } catch (e) {} }
  if (a.team === 'ally' && !a.hero && G.mode === 'play' && !G.cut) allyDownLine(a);
}
function igniteBody(a) {
  const e = addEmitter(a.pos.clone().add(v3(0, 0.5, 0)), 'fire', 0.45, 14, rand(10, 16)); let t = 0;
  G.updaters.push((dt) => { t += dt; if (!a.m) return true; e.pos.copy(a.pos).add(v3(0, 0.4, 0)); if (t > 3 && !a.charred) { a.charred = true; solChar(a.m.root); } return t > 16; });
  if (Math.random() < 0.5) setGameTimeout(() => SFX.scream && SFX.scream(a.pos), 0.2);
}
function allyDownLine(a) {
  return; /* (2026-12-19 user) nobody calls out each soldier who falls - it was the squad leader naming men who were not his, one by one */
  if (G.noChatter) return;
  if ((G.downCd || 0) > G.time) return; G.downCd = G.time + 7;
  const near = G.actors.filter((b) => b.alive && b.team === 'ally' && b !== a && b.pos.distanceTo(a.pos) < 30 && b.name).sort((x, y) => (y.hero ? 1 : 0) - (x.hero ? 1 : 0));
  const sp = near[0]; if (!sp) return;
  const full = personOf(a.name), given = full.length > 2 ? full.slice(1) : full, rk = (a.name.split(' ')[1] || '');
  const lines = rankOf(sp.name) > rankOf(a.name) ? [`${vocative(given)}!`, `${full}! 젠장!`, `${full} 쓰러졌다!`, `${vocative(given)}! 정신 차려!`] : [`${full} ${rk}님!`, `${rk}님이 당했습니다!`, `${full} ${rk}님 쓰러졌습니다!`];
  setGameTimeout(() => { if (sp.alive) bark(sp.name, pick(lines), 2); }, 0.6);
}
function alertNear(src, r) { for (const a of G.actors) { if (!a.alive || a.team !== 'enemy' || a === src || a.state === 'combat') continue; const d = a.pos.distanceTo(src.pos); if (d < r || (d < r * 2 && hasLOS(a.eye(v3()), src.eye(v3())))) { a.state = 'combat'; a.sus = 1; a.knownPos = (src.knownPos || P.pos).clone(); a.repath = rand(0.2, 1); } } }
function aliveEnemies(tag) { return G.actors.filter((a) => a.alive && a.team === 'enemy' && (!tag || a.tag === tag)); }
