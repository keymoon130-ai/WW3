/* ---------------- squad chatter + enemy shouts ---------------- */
const CLOCK = (ang) => { let h = Math.round(ang / (Math.PI / 6)); h = ((h % 12) + 12) % 12; return h === 0 ? 12 : h; };
function playerIdentity() { const m = G.mission || {}; return { name: m.whoShort || '서한준', rank: rankOf(m.who || '') }; }
/* ---------------- the squad looks after the rookie: praise, worry, cover fire, a spare magazine ---------------- */
/* praise is rare and earned: a run of kills with our own rifle, a long headshot, armour taken out with our own rocket. Short and in
   character — the platoon leader and the old sergeant keep it terse, the rookie's peers are the ones who shout about it */
const VOICE = {
  강태현: { praise: ['쓸 만하군.', '그 정도면 됐다. 다음.'], head: ['…한 발에 끝냈군.'], multi: ['서한준, 숨 고르고 쏴라. 잘하고 있다.'], armor: ['잘 잡았다. 장전하고 엎드려.'], worry: ['서한준! 머리 숙여!', '서한준 맞았다! 엄호해!'], ammo: ['서한준, 탄창 받아라.'] },
  한지운: { praise: ['좋아, 한준아! 계속 쏴!', '봤다! 그대로 가!'], head: ['저 거리에서 머리를? 미쳤네!', '한 방이다! 잘했다!'], multi: ['한준이 오늘 날아다닌다!', '다 쓸어버리네! 좋아!'], armor: ['장갑차 잡았다! 한준이가 잡았어!', '그렇지! 불타는 거 봐라!'], worry: ['한준아! 괜찮냐! 엄폐해!', '한준이 맞았다! 내가 엄호한다, 빠져!', '서한준! 내 뒤로 붙어!'], ammo: ['한준아, 탄창 받아!', '한준아, 탄 떨어졌지? 이거 써!'] },
  리선우: { praise: ['제법이다, 서한준!', '잘 맞혔다!'], head: ['저 거리에서 머리를 맞혔다!'], multi: ['혼자 다 잡냐? 우리 몫도 남겨!'], armor: ['빨리도 잡았다! 잘했다!'], worry: ['서한준! 뒤로 빠져, 내가 막는다!', '서한준 맞았습니다! 엄호하십시오!'], ammo: ['서한준, 받아! 아껴 써라!'] }, // plain speech to the private, 다나까 to everyone above him
  윤성호: { praise: ['명중 확인. 잘했어.'], head: ['원거리 헤드샷 확인. 침착하네.'], multi: ['다섯 명 연속 확인. 좋아.'], armor: ['격파 확인. 직격이야.'], worry: ['서한준, 엄폐부터! 출혈 확인해!', '한준아! 고개 숙여!'], ammo: ['탄창 하나 던진다, 받아!'] },
  박도현: { praise: ['좋다. 계속 가.'], head: ['좋은 사격이다.'], multi: ['서한준, 잘했다. 위치 바꿔라!'], armor: ['좋다! 다음 표적!'], worry: ['서한준 맞았다! 엄호 사격!', '서한준! 엄폐해라!'], ammo: ['서한준, 탄 받아라!'] },
};
const PRAISE_KINDS = ['praise', 'head', 'multi', 'armor'];
const voiceOf = (a) => VOICE[Object.keys(VOICE).find((k) => a.name && a.name.startsWith(k))];
function nearSquad(r) { const me = (G.mission || {}).whoShort; return G.actors.filter((a) => a.alive && a.team === 'ally' && !a.passive && a.name && voiceOf(a) && !a.name.startsWith(me || '-') && a.pos.distanceTo(P.pos) < r).sort((a, b) => (a.name.startsWith('한지운') ? -1 : 0) - (b.name.startsWith('한지운') ? -1 : 0) || a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos)); }
function squadReact(kind) {
  if (G.cut || !P.alive || G.noChatter || G.mission?.id === 'p') return false;
  if (G.time - (G.lastSubT ?? -99) < 2.2) return false;
  const sq = nearSquad(kind === 'worry' ? 35 : 28); if (!sq.length) return false;
  const praise = PRAISE_KINDS.includes(kind);
  if (praise) { if (G.saidTok !== G.token) { G.saidTok = G.token; G.said = new Set(); G.praiseT = -99; } } // per mission: no line twice
  // praise comes mostly from the rookie's peers; the lieutenant only now and then
  const pool = kind === 'worry' || kind === 'ammo' ? [sq[0]] : sq.slice(0, 4).flatMap((a) => (/^(한지운|리선우)/.test(a.name) ? [a, a, a] : /^박도현/.test(a.name) ? [a] : [a, a]));
  for (let tries = 0; tries < 6; tries++) { const a = pick(pool), v = voiceOf(a); if (!v || !v[kind]) continue;
    const lines = praise ? v[kind].filter((l) => !G.said.has(l)) : v[kind]; if (!lines.length) continue;
    const line = pick(lines); if (praise) G.said.add(line); if (!bark(a.name, line, 2)) return null; G.chatT = Math.max(G.chatT || 0, 8); return a; }
  return false;
}
/* our own rifle kills only (G.gunHit = range). praise at most once a minute: 5 kills inside 10 s, a headshot past 60 m, or a fast run of 3 */
function squadOnKill(head, range = 0) {
  const t = G.time; G.killTimes = (G.killTimes || []).filter((k) => t - k < 10); G.killTimes.push(t);
  const since = t - (G.praiseT ?? -99); if (G.saidTok === G.token && G.said.size >= 4) return; // four at most in a whole mission
  if (G.killTimes.length >= 5 && since > 90) { if (squadReact('multi')) { G.praiseT = t; G.killTimes = []; } return; }
  if (head && range > 60 && since > 60) { if (squadReact('head')) G.praiseT = t; return; }
  if (G.killTimes.filter((k) => t - k < 6).length >= 3 && since > 90 && Math.random() < 0.5) { if (squadReact('praise')) G.praiseT = t; }
}
/* armour or a helicopter brought down with our own rocket */
function squadOnArmorKill(v) { const t = G.time; if (t - (G.praiseT ?? -99) < 30 || (G.saidTok === G.token && G.said.size >= 4)) return; setGameTimeout(() => { if (squadReact('armor')) G.praiseT = G.time; }, 2.6); } // after the radio's own 'destroyed' call
function squadCareTick(dt) {
  if (G.mode !== 'play' || G.cut || !P.alive || G.noChatter || G.mission?.id === 'p' || G.mission?.id === 'ep') return;
  // hurt badly: someone shouts for him and lays down covering fire on whoever is shooting at him
  if (P.hp < 45 && G.time - P.lastHit < 0.6 && G.time - (G.worryT ?? -99) > 18) {
    const a = squadReact('worry'); if (a) { G.worryT = G.time;
      for (const e of G.actors) if (e.alive && e.team === 'enemy' && e.state === 'combat' && e.pos.distanceTo(P.pos) < 70) { e.supp = Math.max(e.supp || 0, 1.4); if (e.target && e.target.isPlayer && Math.random() < 0.5) e.target = a; }
      a.fireCd = 0; } }
  // running dry: a squadmate tosses him a magazine
  const id = typeof curId === 'function' ? curId() : null, w = id && WD[id], st = id && P.ammo[id];
  if (w && st && w.mag && !w.heavy && !w.noAmmo && !w.mounted && st.res < w.mag && G.time - (G.ammoT ?? -99) > 40) {
    const a = squadReact('ammo'); if (a) { G.ammoT = G.time; st.res += w.mag * 2; toast('+ 탄창 2개 (' + a.name.split(' ')[0] + ')'); SFX.click(); } }
}
function chatterTick(dt) {
  if (G.cut || !P.alive || G.noChatter) return;
  G.chatT = (G.chatT ?? 4) - dt;
  // enemy shouts
  G.shoutT = (G.shoutT ?? 2) - dt;
  if (G.shoutT <= 0) { G.shoutT = rand(1.6, 3.4); const cand = G.actors.filter((a) => a.alive && a.team === 'enemy' && a.state === 'combat' && a.pos.distanceTo(P.pos) < 45); if (cand.length) { const a = pick(cand); SFX.shout(a.pos); floatText(a.pos.clone().add(v3(0, 2.2, 0)), pick(a.style === 'enemy2' ? ['Вперёд!', 'Огонь!', 'Прикрой!', 'Там!', 'Давай, давай!'] : ['冲啊!', '快! 快!', '掩护!', '在那边!', '开火!'])); } }
  if (G.chatT > 0 || G.time - (G.lastSubT ?? -99) < 3.5) return;
  const me = playerIdentity();
  const sq = G.actors.filter((a) => a.alive && a.team === 'ally' && a.name && a.pos.distanceTo(P.pos) < 22 && !a.passive);
  if (!sq.length) { G.chatT = 3; return; }
  const sp = pick(sq.filter((a) => a.hero).concat(sq.filter((a) => a.hero)).concat(sq));
  const sup = rankOf(sp.name) > me.rank, rkName = RANK_ORDER[me.rank] || '';
  const foes = G.actors.filter((a) => a.alive && a.team === 'enemy' && a.state === 'combat' && a.pos.distanceTo(P.pos) < 70);
  let line = null;
  if (P.hp < 40 && Math.random() < 0.6 && G.time - (G.worryT ?? -99) > 8) line = sup ? pick([`${me.name}, 엄폐해라!`, `${me.name}! 머리 숙여라!`, `${me.name}, 뒤로 빠져라!`]) : pick([`${rkName}님, 엄폐하십시오!`, `${rkName}님! 다치셨습니까!`]);
  else if (foes.length) {
    const f = pick(foes); const ang = Math.atan2(-(f.pos.x - P.pos.x), -(f.pos.z - P.pos.z)); const h = CLOCK(-(ang - P.yaw));
    const r = Math.random();
    if (r < 0.4) line = sup ? pick([`${me.name}! ${h}시 방향!`, `${h}시 방향 적이다! 쏴라!`, `${me.name}, ${h}시 방향 제압해라!`]) : pick([`${h}시 방향 적입니다!`, `${rkName}님, ${h}시 방향입니다!`]);
    else if (r < 0.6) line = pick(['재장전!', '탄창 교체!', '엄호 바란다!']);
    else if (r < 0.8) line = sup ? pick(['밀어붙여라!', '엄호한다, 이동해라!', '사격 유지해라!', '물러서지 마라!']) : pick(['엄호하겠습니다!', '제압 사격합니다!', '이동합니다!']);
    else if (foes.length > 8) line = pick(['적이 너무 많다!', '끝이 없습니다!', '계속 몰려온다!']);
  } else if (Math.random() < 0.25 && !(G.mission && G.mission.loadout && G.mission.loadout.noFire) && aliveEnemies().some((e) => e.pos.distanceTo(P.pos) < 160)) line = sup ? pick(['주변 경계해라.', '탄약 확인해라.', '정신 바짝 차려라.']) : pick(['이상 없습니다.', '주변 깨끗합니다.']);
  if (line && bark(sp.name, line, 1.9)) { G.chatT = rand(15, 25); } else G.chatT = rand(6, 9); // room for the radio and the story lines
}
function floatText(pos, text) {
  const box = $('shouts'); if (!box) return; const sc = projectToScreen(pos); if (sc.behind) return;
  const e = document.createElement('div'); e.className = 'shout'; e.textContent = text; e.style.transform = `translate(${sc.x}px,${sc.y}px)`; box.appendChild(e); setTimeout(() => e.remove(), 1400);
}
/* ---------------- battle director: endless pressure + one big threat at a time ---------------- */
function makePressure(o) {
  const h = { on: true, max: o.max ?? 10, tag: o.tag ?? 'pr', spawned: 0 };
  const tick = setGameEvery(o.every ?? 1.4, () => {
    if (!h.on) return true;
    if (aliveEnemies(h.tag).length >= h.max) return;
    /* nobody appears out of thin air in plain view: a spawn point must be out of frame, behind something, or deep in the haze.
       o.ahead keeps them in front of the advance (dir -1: lower z is ahead) so a push is never chased from behind */
    const ok = o.from.filter((p) => { if (o.ahead != null && (p[1] - P.pos.z) * (o.dir ?? -1) < o.ahead) return false; const pt = v3(p[0], G.groundAt(p[0], p[1]) + 1.5, p[1]); const v = pt.clone().project(camera);
      return v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1 || pt.distanceTo(camera.position) > 115 || !hasLOS(P.eyePos, pt); });
    let sp; if (ok.length) { sp = pick(ok); h.miss = 0; }
    else { h.miss = (h.miss || 0) + 1; if (h.miss * (o.every ?? 1.4) < 8) return; /* a long dry spell: the farthest point ahead, never one at our elbow */
      const cand = o.ahead != null ? o.from.filter((p) => (p[1] - P.pos.z) * (o.dir ?? -1) >= o.ahead) : o.from; if (!cand.length) return;
      sp = cand.reduce((a, b) => (Math.hypot(b[0] - P.pos.x, b[1] - P.pos.z) > Math.hypot(a[0] - P.pos.x, a[1] - P.pos.z) ? b : a)); if (Math.hypot(sp[0] - P.pos.x, sp[1] - P.pos.z) < 60) return; h.miss = 0; }
    const to = typeof o.to === 'function' ? o.to() : pick(o.to);
    enemy(sp[0] + rand(-2, 2), sp[1] + rand(-2, 2), { tag: h.tag, kind: Math.random() < (o.heavy ?? 0.12) ? 'heavy' : 'rifle', rush: Math.random() < (o.rush ?? 0.15), goTo: [to[0] + rand(-3, 3), to[1] + rand(-3, 3)], view: o.view ?? 90, acc: o.acc ?? 1, style: o.style });
    h.spawned++;
  });
  h.stop = () => { h.on = false; }; h.set = (n) => { h.max = n; };
  return h;
}
function setGameEvery(sec, fn) { const t = { dead: false }; const run = () => { if (t.dead) return; if (fn() === true) { t.dead = true; return; } setGameTimeout(run, sec); }; setGameTimeout(run, sec); return t; }

async function startMission(idx, phase = 0, keepSub = false, flow = false) {
  const m = MISSIONS[idx]; if (!m) return; if (!flow) carryEnd(0.3);
  lockPointer(); initAudio(); stopMusic();
  abortScripts(); ghBare(); G.token++; const tok = G.token;
  for (const c of [...camera.children]) if (c.userData.missionView) camera.remove(c); /* a mission's own view model (북쪽으로 door K4): its cleanup ran from an updater, which a restart wipes first, so every F3/retry left one more on screen */
  G.pShotT = -9; P.spin = 0; MS.l = MS.r = false; /* the last mission's shot time outlived it: a new clock read it as firing right now (the door gun roared at the start) */
  if (m.id === 'p' && phase === 0) { try { store.set('tumen_fallen', []); } catch (e) {} }
  if (m.id === 'p' && phase === 0 && !G.testMode && !window.__skipNews) { hideScreens(); await playNews(); if (tok !== G.token) return; }
  if (!keepSub || !G.cpSub || G.cpSub.key !== idx + ':' + phase) G.cpSub = null;
  if (!keepSub || !G.jumpCp || G.jumpCp.key !== idx + ':' + phase) G.jumpCp = null; /* the furthest in-phase checkpoint (phase.jumps) reached: a retry fast-forwards to it */
  G.mission = m; G.missionIdx = idx; G.phaseI = phase; G.saveT = 0; gfxOnLoad();
  if (G.ffwd) endFfwd(); if (G.onLeave) { G.onLeave(); G.onLeave = null; } if (G.envReset) { G.envReset(); G.envReset = null; } G.realism = false; G.skipHold = 0; G.sqMarks = null; G.gunCam = false; G.beatFov = 0; G.gunCamPod = null; G.gunCamCockpit = null; G.atBox = null; G.worryT = G.ammoT = G.praiseT = G.multiT = -99; G.killTimes = []; G.chats = 0; G.inCredits = false; { const cr = $('credits'); if (cr) { cr.hidden = true; cr.classList.remove('on'); } }
  G.strikeMode = null; G.desigHook = null; G.strictDetour = false; G.m7war = null; G.camTilt = null; G.jetArc = false; G.rideMiss = false; G.lookAt = null; G.lookK = 0; document.body.classList.remove('caught'); G.viewAir = null; G.camHook = null; G.m7radio = null; G.m7squads = null; G.m7sqOn = false; G.m7sky = false; G.smash = null; G.ridersName = null; G.armorFree = false; G.armorHold = false; G.vehWalls = false; G.swayMul = 1; G.vehSlope = false; G.seoulCollapse = null; G.crush = []; G.crushOn = false; G.crushers = [];
  for (const v of AU.jets || []) v.stop(); AU.jets = []; JETV.n = 0; /* (jets still in the air at a restart never gave theirs back) */
  G.tutShown = {}; TUT.q = []; TUT.cur = null; G.tutPos = null; { const el = $('tut'); if (el) el.classList.remove('on'); }
  if (idx === 0 && phase === 0) setTimeout(() => tut('marker', '화면의 <b>노란 마름모 ◆</b>를 따라가세요! 지금 가야 할 곳, 노려야 할 목표를 항상 가리켜요. 처음 나오는 기능은 이 노란 창이 하나씩 알려 줄 거예요.', null, 9), 0);
  /* m.era ('과거', '현재'): the loading screen says when we are, and nothing else */
  const era = phase === 0 && m.era, shownAt = performance.now(); { const L = $('loading'); hideScreens(); L.classList.remove('out'); L.classList.toggle('era', !!era); L.classList.toggle('flow', flow || !!era); L.hidden = false; $('loadBar').style.width = '0'; $('loadTitle').textContent = era ? m.era[0] : m.title; $('loadSub').textContent = era ? m.era[1] : `${m.num} · ${m.place}`; }
  await new Promise((r) => setTimeout(r, 60));
  await Promise.race([fontsReady(), new Promise((r) => setTimeout(r, 2500))]); if (tok !== G.token) return; // signs are painted on canvases at build time: their fonts must be in first
  for (const r of G.vmWarm || []) { vmScene.remove(r); r.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); } G.vmWarm = null;
  const other = G.loadedId && G.loadedId !== m.id; G.loadedId = m.id; newWorld(); if (other) texRest(); G.trail = []; G.allyStyle = m.allyStyle || 'rok';
  applyEnv(m.env);
  G.onExplode = null; G.upFloor = 0; G.indoor = false; /* the squad catching up unseen lands on this floor, not the ground (inside a building) */ G.shotSteel = null; G.stealth = !!m.stealth; G.hitMul = m.hitMul ?? 1; G.shakeK = m.shakeK ?? 1; G.coverPairs = false; G.enemyNades = m.nades !== false; G.nvg = false; G.nvgAvail = false; G.markAll = false; G.mmScale = m.mmScale || 1.4; G.mmExtra = null; G.timerEnd = null; G.timerText = null; G.navalCd = 0; G.navalMark = null; G.onDeck = null; G.cut = null; G.shake = 0; G.ringT = 0;
  document.body.classList.remove('cine');
  resetPlayer(m.loadout || {});
  P.bounds = m.bounds || null; P.yawLim = null; P.pitchLim = null; P.noLook = false; P.locked = false; P.hideVM = false; handsSet(null);
  G.time = 0; G.timeScale = 1; G.airMode = false; G.navalShip = null; G.navalGun = null; G.bossMusic = null; G.musicMin = 0; G.noMusic = false; G.crowds = null; G.noChatter = !!m.noChatter; G.figs = null; duckSfx(1, 0.2); G.mInt = 0;
  if (phase === 0) G.stats = { kills: 0, heads: 0, shots: 0, hits: 0, t0: 0 };
  const S = makeS(); G.S = S; S.missionCard = (delay = 0) => S.later(delay, () => { missionCard(S, m); }); // a mission's own moment for the title card
  const wkey = m.phases[phase].world || 'A'; G.worldKey = wkey;
  if (wkey !== 'A') { const W = m.worlds[wkey]; G.allyStyle = W.allyStyle || G.allyStyle; applyEnv(W.env || m.env); resetPlayer(W.loadout || m.loadout || {}); W.build(S); }
  else m.build(S);
  reserveLamps(LAMPS[m.id] || 0); mergeStatic(); bloodPools(); applyRealism(); if (m.fuse && !G.noFuse) { fuseStatic(); for (const o of G.world.children) if (o.isMesh && o.material.fuseTex) warmTex(o.material.fuseTex); }
  for (const f of (G.afterFuse || []).splice(0)) f();
  flashlight.intensity = 0; scrFx(); SCR.hud = 0; eyesOff(); hud.white.style.opacity = 0;
  setObjective(''); hud.subs.innerHTML = ''; $('fade').style.transition = 'none'; $('fade').style.opacity = phase === 0 && m.card !== false ? 1 : 0;
  if (AU.wind) AU.wind.set((G.env.windSnd ?? 0.4) * 0.35);
  G.loading = true; warmShaders.keys = null; /* the lights and fog are this mission's own: every program is worked out again */
  G.mode = 'play'; G.paused = false; audioHold(false);
  lockPointer();
  try {
    const ph0 = m.phases[phase];
    if (ph0.setup) ph0.setup(S);
    /* every shader the scene will need, compiled once in the opening black: otherwise each material is compiled the first time it comes into view (a hatch opening onto the beach stalled for a second) */
    /* one soldier of each kind built now, under the black: their templates and shaders are ready before the first wave (the first enemy of a mission otherwise cost half a second) */
    { const f = m.foe || 'mix', kinds = [[G.allyStyle || 'rok', {}], [G.allyStyle || 'rok', { heavy: true }]];
      for (const st of f === 'cn' ? ['enemy'] : f === 'ru' ? ['enemy2'] : f === 'kpa' ? ['kpa'] : ['enemy', 'enemy2']) { const ak = st === 'kpa'; kinds.push([st, { armband: true, ak }], [st, { armband: true, heavy: true, ak }]); }
      const civs = m.act === 0 ? [...RV_CLOTH, ...RV_HANBOK] : ['m7', 'm10'].includes(m.id) ? CIV_COL : []; /* everyone in the crowds too: a coat or a head made mid-mission cost 10-30 ms each */
      facesReady([...new Set(kinds.map(([st]) => faceKind(st))), ...(civs.length ? ['civ'] : [])]); for (const c of civs) kinds.push(['rok', { civ: c, unarmed: true }]);
      if (m.id === 'm7') for (const st of ['enemy', 'enemy2']) kinds.push([st, {}]);
      /* each in every skin tone his faces come in */ const tmp = kinds.flatMap(([st, o]) => (o.civ ? [undefined] : toneFaces(st, o)).map((face) => { try { const sm = makeSoldierMesh(st, { ...o, face }); sm.root.position.set(P.pos.x, -80, P.pos.z); G.world.add(sm.root); return sm.root; } catch (e) { return null; } }));
      try { const sm = makeSoldierMesh(...kinds[0]); solChar(sm.root); sm.root.position.set(P.pos.x, -80, P.pos.z); G.world.add(sm.root); tmp.push(sm.root); } catch (e) { /* a man on fire: his scorched body's program ready before the first one burns */ }
      if (['m2', 'm7', 'm10b'].includes(m.id)) { const h = makeHindMesh(); h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); } /* the missions with Mi-24s: its geometry, paint and shaders too */
      if (['m5', 'm9', 'm10a', 'm10s'].includes(m.id)) { const h = makeBlackHawkMesh('rok'); h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); } /* and ours, where they come over later */
      if (m.id === 'm7' || m.id === 'm9') { const h = makeBlackHawkMesh('rok', 'crew'); bhInside(h); bhDoorK4(h.root); h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); } /* the one we leave 서울역 in, her door gun with her */
      if (m.id === 'm9b' || m.id === 'm9h') for (const h of [makeOsprey(), makeBlackHawkMesh('usmc')]) { h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); }
      if (m.id === 'm9h' && phase === 0) for (const h of [makeBlackHawkMesh('usmc', 'crew'), makeJetMesh(), makeSuperCobra()]) { h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); }
      if (['m2', 'm7', 'm9', 'm9b', 'm9h', 'm10a', 'm10s', 'm10', 'm10b', 'm11'].includes(m.id)) for (const mk of [() => makeK2Mesh(), () => makeK808Mesh(undefined, true)]) { const h = mk(); h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); } /* our armour rolls in during these */
      if (['m9', 'm9b', 'm9h'].includes(m.id)) for (const r of [makeACV(0x5b6150, '3-01').root, makeHover()]) { r.position.set(P.pos.x, -80, P.pos.z); r.userData.noGuard = true; G.world.add(r); tmp.push(r); } /* the landing craft, and the tanks on the hovercraft */
      { /* the driving vehicles and ships that come on later, their far bodies with them */
        const id = m.id, W = []; if (t90Foe() && ['al', 'm1', 'm2', 'm5', 'm7', 'm10a', 'm10s', 'm10', 'm10b', 'm11'].includes(id)) W.push([() => makeT90Mesh({}), 't900']); if (id === 'm5' || id === 'm11') W.push([() => makeT90Mesh({ dark: true }), 't901']); if (['m4', 'm5', 'm7', 'm9', 'm9b', 'm9h', 'm10a', 'm10s', 'm10', 'm10b', 'm11'].includes(id)) W.push([() => makeBMP3Mesh(), 'bmp3']); if (id === 'm4') W.push([() => makeJetMesh()]);
        if (['m7', 'm9b', 'm9h', 'm11'].includes(id)) W.push([() => makeKiaTruck({}), 'kia1']); if (id === 'm9') W.push([() => makeT90Mesh({}), 't900']); if (['m2', 'm4', 'm7', 'm9', 'm9b', 'm9h', 'm10', 'm10b', 'm11'].includes(id)) W.push([() => makeKamaz({}), 'kamaz1']); if (id === 'm7') W.push([() => makeElecCity(0xc8b030), 'bus' + 0xc8b030]); if (id === 'm9') W.push([() => makeK9Mesh({ scale: 1 }), 'k9'], [() => ({ root: makeSejong('991', { speed: 9 }) })], [() => ({ root: makeDaegu('818') })], [() => ({ root: makePKMR('211') })]);
        if (['m2', 'm7', 'm9', 'm9b', 'm9h', 'm10a', 'm10s', 'm10', 'm10b', 'm11'].includes(id)) W.push([() => makeK2Mesh(), 'k2']);
        for (const [mk, far] of W) { const h = mk(); if (far) vehFar(h, far); h.root.position.set(P.pos.x, -80, P.pos.z); h.root.userData.noGuard = true; G.world.add(h.root); tmp.push(h.root); } }
      tmp.push(...warmZoo(), ...warmHands(m.id), ...lnWarm(), ...warmLate(m)); if (AIR_STOCK[m.id]) warmSky();
      /* three seconds in they go out of sight but stay in the world, not drawn and not worked out: thrown away, the shapes they share with the
         real ones went from the card too and were sent again in play. The next world clears them */
      S.later(3, () => { const g = new THREE.Group(); g.visible = false; g.matrixWorldAutoUpdate = false; g.userData.noGuard = true; for (const r of tmp) if (r && r.parent) { if (r.parent === G.world) g.add(r); else r.visible = false; } G.world.add(g); G.vmWarm = tmp.filter((r) => r && r.parent === vmScene); });
      /* and their far bodies (soldier LOD level 3, port arms and aiming): baked now, not when the first man walks past the line */
      try { bgReset(); if (['p', 'm5', 'm7', 'm9'].includes(m.id)) for (const st of m.id === 'p' ? ['enemy', 'enemy2'] : m.id === 'm5' ? ['enemy2'] : m.id === 'm9' ? ['rok', 'enemy', 'enemy2'] : ['rok', 'enemy', 'enemy2']) for (const v of [0, 1, 2]) bgBatch(st, false, v); /* and the crowds far off, three faces a look */
        for (const [st, o] of [...kinds, ...(m.warmMen || [])]) if (!o.civ && !o.unarmed) for (const aim of [false, true]) for (const lite of [true, false]) bgBatch(st, st === 'kpa', 0, { armband: st.startsWith('enemy') || st === 'kpa', heavy: !!o.heavy, lite, aim }); if (m.act > 1 || /^m(7|8|9|1)/.test(m.id)) skyTrInit(); ribInit(); /* the smoke lines in the sky */ } catch (e) { /* a look the far body cannot bake: built when first needed */ } }
    const stocked = airStock(m.id); await warmText(); await preloadScene(tok); stocked(); for (const q of vmScene.children) if (q.userData.warm) q.visible = false; /* drawn once: not in front of our eyes when the picture opens */ if (tok !== G.token) return;
    if ((flow || era) && !G.testMode && !window.__skipNews) { const left = (era ? 3600 : 1800) - (performance.now() - shownAt); if (left > 0) await new Promise((r) => setTimeout(r, left)); $('loading').classList.add('out'); await new Promise((r) => setTimeout(r, 550)); if (tok !== G.token) return; } /* the words go before the picture comes */
    $('loading').hidden = true; $('hud').hidden = false; G.loading = false; lockPointer();
    S.later(0.25, warmShaders); S.later(2.5, warmShaders); /* what the first scenes add */
    if (phase === 0 && m.introVideo) await runVideo(S, m.introVideo.file, m.introVideo); // the opening film comes before everything
    /* the title card no longer holds the start: the mission opens straight into its own scenes; the card types itself over the play
       in every mission at the moment the opening black lifts (after any film or map briefing; cutscenes included) */
    G.cardShown = phase > 0 || m.card === false;
    if (phase === 0) { S.fade(0, 1.8); if (!G.cardShown && m.cardAt !== 'manual') autoCard(S, m); } // cardAt 'manual': the mission calls S.missionCard() at its own moment
    else toast('체크포인트');
    for (let i = phase; i < m.phases.length; i++) {
      const ph = m.phases[i];
      if (i > phase) { G.phaseI = i; if ((ph.world || 'A') !== G.worldKey) { await rebuildWorld(m, ph.world || 'A', S); warmShaders.keys = null; await preloadScene(tok); if (tok !== G.token) return; } else S.checkpoint(); G.saveT = G.time; }
      if (i > phase) S.later(0.2, warmShaders);
      await m.phases[i].run(S);
    }
    if (G.token === tok) missionComplete();
  } catch (e) {
    if (!(e instanceof Abort)) { console.error(e); window.__err = String(e && e.stack || e); }
  }
}
/* ---------------- everything ready before the picture comes up (2026-12-24 user: textures belong to the loading screen) ----------------
   A material costs three times when it first shows: its canvas is sent to the card, its program compiled, and the driver finishes the
   program on the first real draw with it (that last one is what compileAsync alone never paid, and it stalled play for 0.1-0.3 s).
   - preloadScene: behind the loading screen, all three for the whole scene, hidden things, far bodies and what is behind us included:
     textures sent a few at a time (the bar moves), programs compiled together, then one frame drawn with nothing culled.
   - warmShaders: the same for what a phase adds in the middle of play, a little each frame. */
function warmCollect() {
  carSkyDim();
  const keys = warmShaders.keys || (warmShaders.keys = new Set()), seen = warmShaders.seen || (warmShaders.seen = new WeakSet()), tmp = new THREE.Scene(), tex = [];
  /* one stand-in per material and kind of object not compiled before (a plain or instanced mesh, points, lines, sprites; with or
     without shadows received, vertex or instance colours), in a scene of its own lit by the real one: the same programs as walking
     the whole scene, without working out a program for each of its thousands of objects */
  const look = (o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : null; if (!ms || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
    const kind = o.isInstancedMesh ? 'I' : o.isSkinnedMesh ? 'K' : o.isMesh ? 'M' : o.isPoints ? 'P' : o.isLineSegments ? 'S' : o.isLine ? 'L' : 'R', col = (o.geometry && o.geometry.attributes && o.geometry.attributes.color) ? 1 : 0;
    for (const m of ms) { const k = m.uuid + kind + (o.receiveShadow ? 1 : 0) + col + (o.instanceColor ? 1 : 0); if (keys.has(k)) continue; keys.add(k);
      for (const q in m) { const t = m[q]; if (t && t.isTexture && !seen.has(t)) { seen.add(t); tex.push(t); } }
      let q; if (kind === 'I') { q = new THREE.InstancedMesh(o.geometry, m, 1); if (o.instanceColor) q.setColorAt(0, new THREE.Color()); } else if (kind === 'R') q = new THREE.Sprite(m); else if (kind === 'K') q = o.clone(false); else q = new o.constructor(o.geometry, m);
      q.receiveShadow = o.receiveShadow; q.castShadow = o.castShadow; q.frustumCulled = false; tmp.add(q); } };
  try { scene.traverse(look); } catch (e) {}
  return { tmp, tex };
}
const warmTex = (t) => { try { renderer.initTexture(t); } catch (e) {} };
const warmCompile = (tmp) => { try { return Promise.resolve(tmp.children.length ? (renderer.compileAsync ? renderer.compileAsync(tmp, camera, scene) : renderer.compile(tmp, camera, scene)) : null).catch(() => {}); } catch (e) { return Promise.resolve(); } };
/* The looks that only turn up in the middle of a mission (a wreck's scorch, a flare, a glass wall, a red-dot sight ...), found by
   tools/hitch.cjs with LATE=: one small thing of each kind is drawn behind the loading screen, so its program is there when the real one
   comes. The kind is what counts (see-through, both sides, which maps, instanced), not the colour. */
let ZOO = null;
function warmZoo() {
  if (!ZOO) {
    const px = (s) => { const t = new THREE.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1); if (s) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }, C = px(true), N = px(false), all = { map: C, normalMap: N, roughnessMap: N }, T = { transparent: true }, B = THREE.BackSide, D = THREE.DoubleSide;
    const st = [{}, T, { side: B }, { side: D }, { ...T, side: D }, { map: C }, { map: C, side: D }, { map: C, ...T }, { map: C, ...T, side: D }, all, { ...all, side: D }, { ...all, ...T, side: D }, { ...all, emissiveMap: C, emissive: 0xffffff }, { map: C, side: D, alphaTest: 0.35 }, { map: C, ...T, alphaTest: 0.4 }, { map: C, ...T, side: D, alphaTest: 0.5 }, { alphaMap: N, ...T }, { side: D, fog: false }];
    const ba = [{}, T, { map: C }, { map: C, ...T }, { map: C, ...T, side: D }, { ...T, side: D }, { map: C, side: B, fog: false }, { map: C, ...T, blending: THREE.AdditiveBlending }], g = new THREE.BoxGeometry(0.1, 0.1, 0.1), L = [], V = [];
    const one = (m, inst) => { const o = inst ? new THREE.InstancedMesh(g, m, 1) : new THREE.Mesh(g, m); if (inst) o.setMatrixAt(0, new THREE.Matrix4()); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; return o; };
    for (const p of st) L.push(one(new THREE.MeshStandardMaterial(p))); for (const p of ba) L.push(one(new THREE.MeshBasicMaterial(p)));
    for (const p of [{}, T, { map: C }, all]) L.push(one(new THREE.MeshStandardMaterial(p), true));
    for (const p of [{ map: C, ...T }, { map: C, ...T, fog: false }]) L.push(new THREE.Sprite(new THREE.SpriteMaterial(p)));
    for (const m of [new THREE.MeshStandardMaterial({ side: B }), new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial(T)]) V.push(one(m));
    ZOO = { L, V };
  }
  const a = new THREE.Group(), b = new THREE.Group(); a.position.set(P.pos.x, -80, P.pos.z); a.userData.noGuard = true; a.add(...ZOO.L); G.world.add(a); b.position.set(0, -80, 0); b.add(...ZOO.V); vmScene.add(b); return [a, b];
}
async function preloadScene(tok) {
  pfTick(true); /* the parked cars and wrecks, both their bodies: no tick has run yet to put them there */
  const bar = $('loadBar'), say = (k) => { if (bar) bar.style.width = (k * 100).toFixed(0) + '%'; }, rest = () => new Promise((r) => setTimeout(r, 0)); say(0.05); await rest();
  const { tmp, tex } = warmCollect(); let t0 = performance.now();
  const comp = warmCompile(tmp); /* the driver compiles on its own threads while the textures go over */
  for (let i = 0; i < tex.length; i++) { warmTex(tex[i]); if (performance.now() - t0 > 40) { say(0.05 + 0.6 * i / tex.length); await rest(); t0 = performance.now(); if (tok !== G.token) return; } }
  say(0.7); await Promise.race([comp, new Promise((r) => setTimeout(r, 8000))]); if (tok !== G.token) return; say(0.85); await rest(); if (tok !== G.token) return;
  drawEverything(); await warmHud(); say(1); await rest();
}
/* The layers of the HUD: the browser stalls 35-170 ms the first time each shows over the picture (the hit marker, the red of a wound, the
   black, the alarm ...). Each is put up once, a frame or two apiece, while the loading screen still hides it (measured with every layer in turn) */
const HUD_ON = ['tut', 'hint', 'cpmsg', 'blacktext', 'hgWarn', 'hitm', 'binoc', 'binocFx', 'gcam', 'hgMark'], HUD_HID = ['clickLock', 'prompt', 'marker', 'tmark', 'timer', 'strike', 'lockBox', 'nvg', 'card'], HUD_OP = ['dmgvig', 'dmghit', 'suppress', 'flash', 'allyname', 'fade', 'eyes', 'gsight', 'skipUI'];
async function warmHud() {
  const px = new Uint8Array(4), gl = renderer.getContext(), beat = async () => { renderFrame(true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await new Promise((r) => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(f); setTimeout(f, 60); }); };
  const hud = $('hud'), hh = hud.hidden, mo = document.body.classList.contains('menuOn'); hud.hidden = false; document.body.classList.remove('menuOn');
  for (const [ids, on] of [[HUD_ON, (e) => { if (e.classList.contains('on')) return null; e.classList.add('on'); return () => e.classList.remove('on'); }], [HUD_HID, (e) => { if (!e.hidden) return null; e.hidden = false; return () => { e.hidden = true; }; }], [[...HUD_OP, ...dirEls.map((D) => D.e)], (e) => { const o = e.style.opacity, t = e.style.transition; e.style.transition = 'none'; e.style.opacity = 0.5; return () => { e.style.opacity = o; void e.offsetWidth; e.style.transition = t; }; }]])
    for (const id of ids) { const e = id.style ? id : $(id), un = e && on(e); if (!un) continue; try { await beat(); } finally { un(); } }
  { const e = $('dmgvig'), h = $('dmghit'), o = e.style.opacity, t = e.style.transform; for (const [q, z] of [[0.02, 1.9], [0.3, 1.7], [0.6, 1.4], [0.95, 1]]) { e.style.opacity = q; e.style.transform = `scale(${z})`; h.style.opacity = q; await beat(); } e.style.opacity = o; e.style.transform = t; h.style.opacity = 0; } /* the red of a first wound, as it is really shown: both layers at once, grown past the screen's edge (0.19 s) */
  if (!document.body.classList.contains('guncam')) { document.body.classList.add('guncam'); try { await beat(); } finally { document.body.classList.remove('guncam'); } } /* the gun camera's filter over the whole picture */
  hud.hidden = hh; if (mo) document.body.classList.add('menuOn'); await beat();
}
/* one frame with nothing left out (the loading screen is over it): every hidden part, every level of detail, behind us as well.
   Lights keep the state they have: one more lit light would mean other programs */
function drawEverything() {
  pfTick(true); const undo = [], set = (o, k, v) => { undo.push([o, k, o[k]]); o[k] = v; };
  try { for (const sc of [scene, vmScene]) sc.traverse((o) => { if (o.isLight) return; if (o.isLOD && o.autoUpdate) set(o, 'autoUpdate', false);
      if (!o.visible) { o.traverse((c) => { if (c.isLight && c.visible) set(c, 'visible', false); }); set(o, 'visible', true); } if (o.frustumCulled) set(o, 'frustumCulled', false); });
    camera.updateMatrixWorld(true); renderFrame(true); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); /* wait for the card */ }
  catch (e) { console.warn('preload', e); } finally { for (let i = undo.length - 1; i >= 0; i--) undo[i][0][undo[i][1]] = undo[i][2]; }
}
function warmShaders() {
  if (G.mode !== 'play') return; const { tmp, tex } = warmCollect(), tok = G.token;
  if (+getComputedStyle($('fade')).opacity > 0.6) { for (const t of tex) warmTex(t); tex.length = 0; } /* under the black: at once */
  else if (tex.length) G.updaters.push(() => { if (G.token !== tok) return true; for (let i = 0; i < 3 && tex.length; i++) warmTex(tex.pop()); return !tex.length; });
  /* compiled, each is drawn once in the real scene, a speck out of sight, one a frame */
  warmCompile(tmp).then(() => { if (G.token !== tok || G.mode !== 'play') return; const L = tmp.children.slice(); let on = null;
    G.updaters.push(() => { if (on) { scene.remove(on); on = null; } if (G.token !== tok || !L.length) return true; on = L.pop(); if (on.isInstancedMesh) on.setMatrixAt(0, new THREE.Matrix4()); on.position.copy(camera.position); on.position.y += 4000; on.scale.setScalar(1e-4); scene.add(on); }); });
}
function autoCard(S, m) {
  const tok = G.token; let ok = 0, t = 0;
  G.updaters.push((dt) => { if (G.token !== tok || G.cardShown) return true; t += dt;
    const br = $('brief'), ready = G.mode === 'play' && G.banterOn !== tok /* the stacked lines need its corner */ && !G.paused && !G.inVideo && (!br || br.hidden || !br.classList.contains('on')) && +getComputedStyle($('fade')).opacity < 0.15;
    ok = ready ? ok + dt : 0; if (ok >= 4 || t > 120) { missionCard(S, m); return true; } }); // four seconds after the opening black lifts (user: never sooner)
}
async function missionCard(S, m) {
  if (G.cardShown) return; G.cardShown = true;
  const c = $('card'); c.hidden = false;
  const lines = [`"${m.title}"`, m.dateText, m.place, m.who, m.foeText ? '적 · ' + m.foeText : ''];
  const els = [$('cardTitle'), $('cardDate'), $('cardPlace'), $('cardWho'), $('cardFoe')];
  els.forEach((e) => (e.textContent = ''));
  $('cardNum').textContent = m.num;
  try { // over the play: nothing is frozen or faded; the lines type themselves out, hang a moment and fade
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i] || '';
      for (let k = 0; k <= L.length; k++) { els[i].textContent = L.slice(0, k); if (k % 2 === 0 && k) SFX.type(); await S.wait(i === 0 ? 0.055 : 0.032); }
      await S.wait(0.22);
    }
    await S.wait(3.2);
    c.classList.add('out'); await S.wait(1.3);
  } finally { c.hidden = true; c.classList.remove('out'); }
}
/* the end of a mission is the start of the next (2026-12-30 user): no results, no choice, the black runs on into the loading screen and out of it.
   The menu is in the pause. After the last one, or anything outside the campaign, the menu */
const inCampaign = (m) => !!m && offered(m) && !isTest(m) && /^(프롤로그|미션|에필로그)/.test(m.num);
async function missionComplete() {
  const m = G.mission, tok = G.token, next = MISSIONS[G.missionIdx + 1]; G.inCredits = false; progress[m.id] = true; store.set('tumen_prog', progress);
  if (G.testMode) { G.mode = 'done'; $('hud').hidden = true; return; } /* the tools stop here */
  if (+getComputedStyle($('fade')).opacity < 0.95) { G.S.fade(1, 0.9); await G.S.wait(1); if (tok !== G.token) return; }
  if (!inCampaign(m) || !inCampaign(next)) { toMenu(); return; }
  G.mode = 'done'; $('hud').hidden = true; stopMusic(1.4); if (next.carry && AU.ctx) { const L = G.carry = makeLoop(next.carry); L.carry = true; L.to(AU.out); L.set(0.5); } stopAllSounds();
  startMission(G.missionIdx + 1, 0, false, true);
}
/* The pictures the missions share (MATS, TX) stay drawn, but off the card when another mission comes: kept there they piled up from one mission to
   the next (486 after one, 1574 after four). What this one uses is sent again behind its own loading screen */
function texRest() {
  const L = new Set(), take = (t) => { if (t && t.isTexture && !t.isRenderTargetTexture && !t.isVideoTexture && t.mapping !== THREE.CubeUVReflectionMapping) L.add(t); };
  for (const t of Object.values(TX)) take(t); for (const m of Object.values(MATS)) if (m && m.isMaterial) for (const k in m) take(m[k]);
  for (const t of L) t.dispose(); warmShaders.seen = null;
}
/* the sound that crosses from one mission into the next (m.carry), handed over to the real one when the picture opens */
function carryEnd(sec = 1.5) { const L = G.carry; G.carry = null; if (L) { L.carry = false; L.set(0, 0, null, sec / 3); setTimeout(() => L.stop(), sec * 1000); } }
