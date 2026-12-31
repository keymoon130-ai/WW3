/* 의사당 (user, 2026-12-31: 「수도」 is two missions, cut where the K2 comes off the 샛강 bridge). The road, the city and the building are the ones of
   m10a-capital.js; the gate, the lawn, the inside and the roof are in m10a-lawn.js, m10a-inside.js, m10a-roof.js. */
async function asRide(S) {
  cpSun(); P.bounds = null; G.armorFree = true; G.cpChase = null; G.cpNoFire = false; G.cpEnd = false; for (const c of [...CP.cars]) { c.v.remove(); cpDrop(c); } asFar(cpAt(2520, 0), 420);
  const kc = cpCar(S, 2520, -5.2, { type: 'k2', armed: false, sp: 12 }), K = cpK2(S, kc), V = kc.v; kc.free = true; kc.fix = false; kc.file = -5.2; kc.want = 12.4; kc.acc = 1.6; V.tc.sink = 0.01;
  G.hitMul = 0.4; const regen = S.every(0.5, () => { if (P.alive && P.hp < 100 && G.time - P.lastHit > 2) P.hp = Math.min(100, P.hp + 6); });
  squad(S, ['park', 'han', 'lee'].map((k, i) => ({ key: k, name: { park: '박도현 중위', han: '한지운 하사', lee: '리선우 병장' }[k], x: V.pos.x, z: V.pos.z + 6 + i }))); for (const k of ['park', 'han', 'lee']) cpHang(S, k, V);
  P.crouchOn = false; P.prone = 0; P.locked = false; P.hideVM = false; P.noFire = false; P.speedMul = 1; cpSeat(V); P.yaw = V.yaw; P.pitch = 0; if (V.m.mg) V.m.mg.visible = false; S.give('k6'); S.env({ fogD: 0.0021 });
  const conv = [], add = (s, lat, type, o = {}) => { const c = cpCar(S, s, lat, { type, team: 'enemy', armed: type === 'bmp', reload: 5, canvas: false, sp: 11, hp: type === 'bmp' ? 620 : 950 }); c.fix = c.free = true; c.want = 11; c.v.invuln = !!o.inv; c.acc = 3; c.lat1 = Math.sign(lat) * 14.6; c.spin1 = pick([-1, 1]) * rand(0.2, 0.38); c.brk = 3.2; conv.push(c); return c; };
  const b1 = add(2566, -5.2, 'bmp'), t3 = add(2586, 8.4, 'truck'), boss = add(2612, 5.0, 'bmp', { inv: true }); cpRiders(S, t3, 6); cpHead(boss.v);
  S.every(0.05, () => { if (G.cpEnd) return true; { const c = b1, by = c.s > 2596 && c.s < 2654; if (by && c.f0 == null) { c.f0 = c.file; c.file = -12.4; } else if (!by && c.f0 != null && c.s > 2654) { c.file = c.f0; c.f0 = null; } } const liv = conv.filter((c) => !c.dead && !c.off && c !== boss); liv.forEach((c, i) => { c.want = clamp(kc.sp + (42 + i * 21 - c.s + kc.s) * 0.4, 0, 18); }); boss.want = clamp(kc.sp + (Math.max(80, 54 + liv.length * 21) - boss.s + kc.s) * 0.4, 0, 18); });
  S.fade(0, 1.4); carryEnd(1.6); S.obj('전부 쓸어버려라'); S.later(0.4, () => { if (MUSIC.playing !== GI.bgm) S.music(GI.bgm); }); cpSides(S, kc); cpBus(S, kc);
  for (const c of conv) if (c !== boss) S.until(() => c.dead).then(() => { for (const a of c.men || []) if (a.alive) a.hurt(9999, PT); });
  S.until(() => kc.s > 2760).then(() => { const L = conv.filter((c) => c !== boss && !c.dead); L.forEach((c, i) => S.later(i * 3.2, () => { if (c.dead) return; cpShell(S, K, c.v.pos.clone().add(v3(0, 1.2, 0)), () => cpWreck(S, c)); })); });
  S.until(() => kc.s > 2570).then(() => S.sayBg('박도현 중위', '저 맨 앞 장갑차. …저놈이다.', { dur: 2.4 }));
  S.until(() => kc.s > 2660).then(() => cpBurning(S));
  await S.until(() => kc.s > 2872); G.cpEnd = true; for (const c of conv) if (c !== boss && !c.dead) cpWreck(S, c);
  /* left at the crossing and in at the gate, his carrier first: m10a-lawn.js */
  boss.top = 13; kc.top = 10.5; lwSet(S); boss.want = 13; await S.until(() => boss.s > 2930);
  S.later(4.4, async () => { SFX.radio(); await S.radio('상황실', '교전 중에 국회에 불이 붙었다. 국회 경비대와 직원 서른여 명이 안에 갇혀 있다. 서둘러라.', { dur: 3.8 }); S.sayBg('박도현 중위', '들었지. 다 타기 전에 꺼내 온다.', { dur: 2 }); });
  S.later(0.2, () => S.sayBg('리선우 병장', '국회로 들어갑니다!', { dur: 1.6 }));
  await lwGateIn(S, kc, boss, K); S.stop(regen); S.take('k6'); G.cpHall = { tok: G.token, k2: V }; G.hitMul = 1; G.armorFree = false; G.cpNoFire = true;
}
defMission({
  id: 'm10s', act: '3막 · 반격', num: '미션 10', title: '의사당', carry: 'engine', rpgFov: 24, /* the only mission whose rocket sight comes in this close */
  dateText: '2032년 3월 20일 18:40', dateShort: '2032.03.20', place: '서울 여의도 · 국회의사당', placeShort: '여의도', who: '서한준 이병 · 제12국경수비대 3분대', whoShort: '서한준',
  env: { ...CAP_ENV }, loadout: { weapons: ['rifle', 'sniper', 'pistol'], nades: 4 }, bounds: [-60, GI.bank - 40, 60, 90], hitMul: 0.85, shakeK: 0.38,
  build(S) { capBuild(S); },
  warmMen: CAP_MEN,
  warm(W) { asWarm(W); lwWarm(W); rfWarm(W); capWarm(W); },
  phases: [
    /* 1. off the bridge, behind the gun, to the gate of the Assembly */
    { setup(S) { const p = cpAt(2520, -5.2); S.player(p.x, p.z, p.yaw); S.fade(1, 0); }, run: asRide },
    /* 2. the Assembly, and the river */
    { setup(S) { S.player(LW.x + 5, LW.z + 11, Math.PI); }, run: cpHall, jumps: [{ name: '국회 큰 계단 (메인홀 통보 뒤)', before: () => { AS.from = 3; }, until: () => G.asmI && G.asmI.tok === G.token }, { name: '국회 본회의장', before: () => { AS.from = 4; }, until: () => G.asmI && G.asmI.tok === G.token }, { name: '국회 옥상 (2분)', before: () => { AS.from = 5; }, until: () => G.asmI && G.asmI.tok === G.token }, { name: '국회 안 둘러보기 (전투 없음)', before: () => { AS.tour = true; }, until: () => G.asm && G.asm.tour }] },
  ],
});
