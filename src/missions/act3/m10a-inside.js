/* ================= 수도: the fight inside the 국회의사당 =================
   The main hall, the order to get out and nobody going, up the great stair, along the third floor and down through the chamber, with 박도현 arguing
   with command the whole way (docs/assembly-script.md 6-9). Two fights at once: with the rifles in front, with the radio behind.
   u across and v inwards from the front of the building, as in m10a-hall.js. Everybody we meet is standing there before the doors go in. */
const AIV = 281; /* the front of the building in the lawn's frame (LW) */
const aiW = (u, y, v) => v3(AS.x + u, y, AS.front + v);
/* the nearest mark on the way up to where somebody is */
const aiNear = (u, y, v) => { let b = 0, m = 1e9; for (let i = 0; i < AI_WAY.length; i++) { const d = Math.hypot(AI_WAY[i][0] - u, (aiWayY(i) - y) * 2, AI_WAY[i][1] - v); if (d < m) { m = d; b = i; } } return b; };
/* a man sent somewhere from further back than was meant (we ran ahead of him) comes round by the stair and the corridors, not through them */
function aiGo(a, pts, o) { const [u, v] = pts[0], i = aiNear(a.pos.x - AS.x, a.pos.y, a.pos.z - AS.front), y = v > 54 || u > 22.6 || i > 4 && a.pos.y > AI.L2 + 2 ? AI.L3 : null; if (y != null && a.team === 'ally' && a.pos.z > AS.front + 20) { const j = aiNear(u, v > 62 ? AI.F + 0.5 : y, v); if (j > i + 1 && Math.hypot(a.pos.x - AS.x - u, a.pos.z - AS.front - v) > 5) pts = [...AI_WAY.slice(i + 1, j).map(([q, w]) => [q + rand(-0.5, 0.5), w + rand(-0.4, 0.4)]), ...pts]; } return aiSend(a, pts, o); }
const aiAhead = (a) => { const J = G.asmI; return !!J && (J.at || 0) > aiNear(a.pos.x - AS.x, a.pos.y, a.pos.z - AS.front); };
const aiSend = (a, pts, o) => lwGo(a, pts.map(([u, v, q]) => [u, v + AIV, q]), o);
const aiMe = () => ({ u: P.pos.x - AS.x, v: P.pos.z - AS.front, y: P.pos.y });
const aiOn = (L) => L.filter((a) => a.alive);

/* ---- a pair of doors that open: s the side of the hall, v how far in ---- */
function aiLeaf(root, s, v) {
  const L = [], at = s * 22.06; for (const e of [-1, 1]) { const g = new THREE.Group(); mk(g, boxGeo(0.08, 2.74, 0.88), aiDoor(), 0, 1.37, -e * 0.45); mk(g, new THREE.SphereGeometry(0.05, 8, 6), aiGold(), -s * 0.07, 1.1, -e * 0.8); g.position.set(AS.x + at, AS.py, AS.front + v + e * 0.9); root.add(g); L.push({ g, e }); }
  const c = addCollider(AS.x + at - 0.12, AS.py, AS.front + v - 0.9, AS.x + at + 0.12, AS.py + 2.8, AS.front + v + 0.9), D = { pos: aiW(at, AS.py + 1.4, v), up: false };
  /* k 1: kicked, 0: let open carefully. They swing away from the hall */
  D.open = (k = 0, now) => { if (D.up) return; D.up = true; removeCollider(c); const set = (w) => { for (const l of L) l.g.rotation.y = -l.e * s * 1.72 * w; }; if (now) return set(1); let t = 0; SFX.metal(D.pos); if (k) SFX.impact(D.pos); const T = k ? 0.32 : 1.5; G.updaters.push((dt) => { t += dt; const q = Math.min(1, t / T); set(k ? 1 - (1 - q) ** 2 + Math.sin(q * Math.PI) * 0.06 : smooth(q)); return q >= 1; }); };
  return D;
}

/* ---- the great ring of gilt over the seats ---- it came down before we got here (user, 2026-12-27: nothing of the building falls on our account) and
   lies over the benches with its back broken, in lengths */
function aiRingParts(root) {
  /* where the two aisles and the way out pass under it, it breaks into a short piece that lies on the floor and is stepped over; the lengths between are walls */
  const A = [[2.58, 2.9, -0.5], [2.9, 3.533], [3.533, 4.167], [4.167, 4.387, 1.2], [4.387, 5.037], [5.037, 5.257, -1.2]], L = [], r = 9.2; for (let i = 0; i < 5; i++) A.push([5.257 + i * 0.7212, 5.257 + (i + 1) * 0.7212]);
  for (const [a0, a1, lie] of A) { const am = (a0 + a1) / 2, g = new THREE.Group(), arc = (a1 - a0) * (lie ? 0.86 : 0.97), cx = Math.cos(am) * r, cz = Math.sin(am) * r; for (const [R, w, y, m] of [[9.2, 0.26, 0, aiGold()], [8.7, 0.12, -0.32, aiGold()]]) { if (lie && y) continue; const q = new THREE.TorusGeometry(R, w, 8, 12, arc); q.rotateX(Math.PI / 2); q.rotateY(-am + arc / 2); q.translate(-cx, 0, -cz); mk(g, q, m, 0, y, 0); }
    for (const e of [-1, 1]) { const a = am + e * (arc / 2 - 0.002); mk(g, new THREE.SphereGeometry(0.255, 10, 6).scale(1, 1, 0.25), mat('aiTorn', { color: 0x2a2018, rough: 0.9 }), Math.cos(a) * r - cx, 0, Math.sin(a) * r - cz, 0, -a, 0); } /* the torn ends are not hollow */ g.visible = false; root.add(g); L.push({ g, am, cx, cz, lie, arc, hl: arc * r / 2 }); } return L;
}
function aiRingRest(q, i) { /* where a length ends up: across the bench tops where there are benches, else on the floor */
  const u = q.cx * 1.03, v = 69.2 + q.cz * 1.0, h = (a, b) => { const r = Math.hypot(a, AI.C - b), an = Math.atan2(a, AI.C - b); return aiLevel(a, b) + (r > AI.r0 - 0.8 && Math.abs(an) < 1.25 ? 0.78 : 0.03); }; const w = q.lie || 0, t = v3(-Math.sin(q.am), 0, Math.cos(q.am)).applyAxisAngle(v3(0, 1, 0), w), e = q.hl * 0.9, lv = q.lie ? aiLevel : h, a = lv(u + t.x * e, v + t.z * e), b = lv(u - t.x * e, v - t.z * e), m = lv(u, v), y = Math.max(m, (a + b) / 2) + (q.lie ? 0.27 : 0.32);
  return { p: aiW(u, y, v), r: Math.atan2(a - b, e * 2), t, w, roll: (i % 2 ? 1 : -1) * 0.12 };
}
function aiRingDown() {
  const Q = G.asm, L = Q.ringP; for (const [i, q] of L.entries()) { q.to = aiRingRest(q, i); q.q1 = new THREE.Quaternion().setFromAxisAngle(v3(q.to.t.z, 0, -q.to.t.x).normalize(), -q.to.r).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.to.w)); }
  for (const q of L) { q.g.visible = true; q.g.position.copy(q.to.p); q.g.quaternion.copy(q.q1); } aiRingSolid(L);
}
/* solid where it lies: small boxes along the curve of every length */
function aiRingSolid(L) {
  const W = [], p = v3(); for (const q of L) { q.g.position.copy(q.to.p); q.g.quaternion.copy(q.q1); q.g.updateMatrixWorld(true); const n = Math.max(3, Math.ceil(q.hl * 2 / 0.4)); for (let i = 0; i <= n; i++) { const a = q.am + (i / n - 0.5) * q.arc, R = q.lie ? 9.2 : 9.05; p.set(Math.cos(a) * R - q.cx, 0, Math.sin(a) * R - q.cz); q.g.localToWorld(p); const h = q.lie ? 0.24 : 0.36; W.push([p.x - h, p.y - (q.lie ? 0.24 : 0.42), p.z - h, p.x + h, p.y + (q.lie ? 0.15 : 0.26), p.z + h]); } }
  for (const b of W) addCollider(...b);
}

/* ================= who is in there ================= */
function aiSet(S, cp = 0) {
  if (G.asmI && G.asmI.tok === G.token) return G.asmI; const J = G.asmI = { tok: G.token, hall: [], pair: [], top: [], c1: [], c2: [], c3: [], ch: [], C: [], civ: [], done: {}, live: false }, { L2, L3, F } = AI, py = AS.py, jobs = [];
  const put = (L, u, v, y, yaw, o = {}) => jobs.push(() => { const a = enemy(AS.x + u, AS.front + v, { tag: 'in', hold: true, view: 60, crouch: o.up ? false : true, kind: o.k ? 'heavy' : 'rifle', acc: o.acc ?? 0.42, yaw, y }); a.pos.y = y; a.m.root.position.y = y; a.noPool = true; a.passive = a.noShoot = true; a.wantCrouch = !o.up; L.push(a); });
  if (cp < 3) for (const [u, v, y, k] of [[-4.1, 36, py], [-2.4, 35.9, py, 1], [4.6, 34.7, py], [13.2, 41.6, py], [16.8, 37.4, L2], [-16.8, 30, L2], [-16.8, 39, L2, 1], [16.8, 27, L2]]) put(J.hall, u, v, y, 0, { k });
  if (cp < 4) { put(J.pair, -0.9, 50.1, L2, 0); put(J.pair, 0.9, 50.1, L2, 0, { k: 1 }); put(J.top, 18.5, 25.4, L3, Math.PI); put(J.top, 20.6, 29.4, L3, Math.PI);
    for (const [u, v] of [[45.4, 22.4], [47.3, 22.2], [46.4, 19.6], [45.6, 25]]) put(J.c1, u, v, L3, Math.PI / 2, { up: v < 23, k: v === 25 }); put(J.c1, 31.2, 20.4, L3, Math.PI / 2, { up: true });
    for (const [u, v, k] of [[57.4, 48.2, 0], [58.7, 48.2, 1]]) put(J.c2, u, v, L3, 0, { k }); for (const [u, v] of [[41, 57.2], [34.4, 58.8]]) put(J.c3, u, v, L3, -Math.PI / 2); }
  { const seat = (a, i) => { const r = AI.r0 + i * AI.dr + 0.42; return [Math.sin(a) * r, AI.C - Math.cos(a) * r]; }; for (const [a, i, k] of [[-0.12, 1, 0], [0.12, 2, 1], [0.44, 1, 0], [-0.46, 2, 1], [-0.62, 1, 0], [0.66, 3, 0], [0.05, 4, 0]]) { const [u, v] = seat(a, i); put(J.ch, u, v, aiLevel(u, v), 0, { k, acc: 0.34 }); } for (const u of [-1.6, 1.7]) put(J.ch, u, 80.9, F + 1.5, 0, { k: u > 0 }); for (const u of [-9, 7.5]) put(J.ch, u, 59.2, L3 + 4.5, Math.PI); }
  /* a third section of ours that has come in by the west side, twelve this morning; the people who work here, shut in since noon */
  const cs = cp < 3 ? [[-25, 45], [-26.4, 44.2], [-26.6, 45.8], [-28, 45], [-29.4, 44.2], [-29.4, 45.8], [-30.4, 45]] : []; for (const [i, [u, v]] of cs.entries()) jobs.push(() => { const a = ally(AS.x + u, AS.front + v, { hold: true, crouch: false, yaw: -Math.PI / 2, view: 60, acc: 0.4 }); a.pos.y = py; a.m.root.position.y = py; a.invuln = true; a.passive = a.noShoot = true; a.name = i ? a.name : '3분대장'; J.C.push(a); });
  if (cp < 3) for (let i = 0; i < 8; i++) jobs.push(() => { const a = civ(AS.x + 25 + (i % 4) * 1.7, AS.front + 34 + (i / 4 | 0) * 3.4 + (i % 2) * 0.7, { y: py, look: ['suit', 'jacket', 'coat', 'puffer'][i % 4], color: [0x2a2e36, 0x5a4a3a, 0x4a4a4a, 0x3a4a5a][i % 4], speed: 2.6 + (i % 3) * 0.3 }); a.pos.y = py; a.invuln = true; a.goTo = null; if (i === 0) a.name = '국회 직원'; J.civ.push(a); });
  if (cp) { while (jobs.length) jobs.shift()(); } else { let t = 0; const tok = G.token; G.updaters.push((dt) => { if (G.token !== tok) return true; t += dt; if (t > 0.12) { t = 0; const j = jobs.shift(); if (j) j(); } return !jobs.length; }); } J.flush = () => { while (jobs.length) jobs.shift()(); };
  G.asm.inside || asInside(); G.asm.inside = true; return J;
}
/* they wake when we are in the room, not before */
const aiWake = (L) => { for (const a of L) if (a.alive) { a.passive = a.noShoot = false; } };
/* nobody has to be hunted down: after a while our own men finish what is left, one at a time */
function aiMop(S, L, after, p = 0.24) { const t0 = G.time; S.every(0.5, () => { const Q = aiOn(L); if (!Q.length) return true; if (G.time - t0 > after && Math.random() < p) { const a = pick(Q); FX.blood(a.chest(v3())); a.hurt(9999, pick([S.sq.han, S.sq.lee, S.sq.park])); } }); }
/* the way up as a string of marks: the yellow diamond is always on the next one we have not come to yet */
const AI_WAY = [[1.4, 33, 0], [2.6, 39, 0], [2.8, 47, 1], [4.4, 51.8, 1], [17.6, 51.8, 2], [18.9, 40, 2], [18.9, 27.4, 2], [29, 26, 2], [44, 25.1, 2], [57.4, 26, 2], [59.9, 34, 2], [60.2, 48, 2], [58.8, 57.6, 2], [44, 58, 2], [28.4, 58, 2], [22, 57.6, 2], [4.95, 56.8, 2], [1.98, 68.2, 3], [-4.8, 71, 3], [-9, 73, 3], [-13, 75.4, 3], [-20, 76, 3], [-24.2, 79.4, 3]];
function aiMark(S, J) { const tok = G.token; J.wi = J.wi ?? 0; J.wmax = J.wmax ?? 0; G.updaters.push(() => { if (G.token !== tok || J.end) return true; const p = P.pos, gu = p.x - AS.x, gv = p.z - AS.front, w0 = J.wi; if (J.wi > 0 && p.y < AS.py + 1.2 && gv > 20 && (gv < 35 || Math.abs(gu) > 5.4)) J.wi = 0; else if (J.wi > 3 && J.wi < 6 && p.y < AI.L2 + 1 && Math.abs(gu) > 14.5) J.wi = 3; /* still on the ground floor beside the stair: back to its foot */ if (J.wi < w0) J.at = J.wi; for (let i = AI_WAY.length - 1; i > (J.at || 0); i--) { const [u, v] = AI_WAY[i]; if (Math.hypot(gu - u, gv - v) < 3.4 && Math.abs(p.y - aiWayY(i)) < 1.8) { J.at = i; break; } } if ((J.at || 0) >= 7) J.wi = Math.max(J.wi, Math.min(J.at + 1, J.wmax)); for (let i = Math.min(J.wmax, AI_WAY.length - 1); i >= J.wi; i--) { const [u, v] = AI_WAY[i], w = aiW(u, 0, v), y = aiWayY(i); if (Math.hypot(p.x - w.x, p.z - w.z) < (i === 1 || i === 3 ? 2.6 : 3.4) && (i !== 3 || gv > 50.3) && Math.abs(p.y - y) < 1.8) { J.wi = i + 1; break; } } const i = Math.min(J.wi, J.wmax), [u, v] = AI_WAY[i]; if (J.mark !== false) G.objPos = aiW(u, aiWayY(i) + 1.2, v); }); }
const aiWayY = (i) => { const [u, v, f] = AI_WAY[i]; return i === 2 ? AI.L2 - 0.35 : [AS.py, AI.L2, AI.L3, 0][f] || aiLevel(u, v); };

/* fire kept up on somewhere out of sight: the men who stay behind to hold it, and what comes back */
function aiHold(S, L, from, to, on) { let t = 0; S.every(0.1, () => { if (!on()) return true; t -= 0.1; if (t > 0) return; t = rand(0.12, 0.7); const A = aiOn(L), back = Math.random() < 0.55 || !A.length, a = back ? from().add(v3(rand(-2, 2), rand(-0.4, 0.8), 0)) : pick(A).eye(v3()), b = back ? to().add(v3(rand(-4, 4), rand(-0.6, 2.4), rand(-2, 2))) : from().add(v3(rand(-2, 2), rand(-0.6, 0.8), 0)); SFX.shot(back ? 'enemy' : 'rifle', a); tracer(a, b, back ? [0.55, 1, 0.45] : [1, 0.7, 0.4], 420); if (!back) { FX.muzzle(a, b.clone().sub(a).normalize(), 0.8); } else if (Math.random() < 0.5) { FX.sparks(b, 3); SFX.impact(b); } }); }

/* ================= the fight ================= */
async function aiFight(S, B, cp) {
  const J = aiSet(S, cp), A = S.sq, py = AS.py, { L2, L3 } = AI, M = aiMe, till = async (f, max) => { const t0 = G.time; await S.until(() => f() || G.time - t0 > max); }; J.tune = lwMusic(S); { const go = musicCue(AI_UP, 0); J.climb = () => { if (MUSIC.playing !== AI_UP) go(0.8, 0.5); G.musicMin = 0.8; }; } /* up the stair against the clock: the landing at 인천 (user, 2026-12-27) */ J.flush(); P.bounds = null; if (!G.asm.open) asOpenDoor(); S.stopLead && S.stopLead(); S.flashlight(true);
  const first = (B ? B.L : []).filter((a) => a.alive && !a.puppet).slice(0, 4), second = (B ? B.R : []).filter((a) => a.alive && !a.puppet).slice(-3); for (const a of [...first, ...second]) { a.invuln = true; a.view = 60; }
  for (const a of [A.park, A.han, A.lee, ...first, ...J.C]) if (a) a.keepUp = true; J.wmax = 0; J.mark = false; aiMark(S, J); G.musicMin = 0.35;
  if (cp < 3) await aiHall(S, J, first, second, till);
  if (cp < 4) await aiClimb(S, J, first, second, till);
  if (cp < 5) await aiChamber(S, J, till); J.end = true; await rfRoof(S, J, cp); { const sq = new Set([A.park, A.han, A.lee]); S.every(0.1, () => { if (P.pos.distanceTo(aiW(0, py, 40)) < 300) return; for (const a of sq) { a.keepUp = false; a._up = null; } for (const a of [...G.actors]) if (!sq.has(a) && a.pos.distanceTo(P.pos) > 200) a.remove(); return true; }); } G.musicMin = 0; G.objPos = null;
}
/* ---- the main hall ---- */
async function aiHall(S, J, first, second, till) {
  const A = S.sq, py = AS.py, { L2, L3 } = AI, M = aiMe; S.obj('국회 안으로 들어가라', aiW(0, py + 1.4, 24)); S.sayBg('박도현 중위', '불 켜. 위쪽 난간 조심하고.', { dur: 1.9 });
  aiGo(A.park, [[-3, 12], [-3.4, 23], [-9, 24.6], [-12.9, 25.4], [-14.5, 28.1]]); S.later(0.6, () => aiGo(A.han, [[3.4, 12], [3.6, 23], [10, 25.2], [14.5, 28.1]])); S.later(1.3, () => aiGo(A.lee, [[0.5, 13], [0.8, 23.4], [1.4, 25.2]]));
  first.forEach((a, i) => S.later(3 + i * 0.5, () => aiGo(a, [[2 + i * 0.6, 4], [3, 13], [4, 22.9], [[17.4, 10.6, 19.6, 7.4][i], [24.4, 24, 27.4, 23.4][i]]]))); second.forEach((a, i) => S.later(4 + i * 0.6, () => aiGo(a, [[-4 - i, 4], [-3, 13], [-4, 22.9], [[-18.2, -17, -9.4][i], [24.2, 27.6, 23.2][i]]])));
  await till(() => M().v > 14.5, 5); aiWake(J.hall); aiMop(S, J.hall, 24); S.later(1.6, () => S.sayBg('리선우 병장', '2층! 2층에 있습니다!', { dur: 1.4 }));
  await till(() => aiOn(J.hall).length <= 3 && M().v > 19, 34);
  /* what is left of them does not wait for it: up the great stair and round, back to the ones on the third floor */
  for (const a of aiOn(J.hall)) { if (a.pos.y > py + 2) { S.later(rand(0.5, 2.5), () => { if (a.alive) { FX.blood(a.chest(v3())); a.hurt(9999, A.han); } }); continue; } a.noShoot = true; aiGo(a, [[2.8, 37], [2.8, 47], [3.8, 49.6], [3.8, 51.7], [7, 51.8], [17.6, 51.8], [19, 46], [19.4, 33]], { done: () => { a.noShoot = false; } }); J.top.push(a); } S.obj(null); G.objPos = null;
  S.sayBg('박도현 중위', '사격 중지. 위쪽 봐.', { dur: 1.3 }); await S.wait(2.4);
  /* steps behind a side door. Every rifle in the hall comes round on it */
  J.leafL = G.asm.leaf[0]; for (let i = 0; i < 5; i++) S.later(i * 0.24, () => SFX.impact(J.leafL.pos)); await S.wait(0.9); for (const k of ['park', 'han', 'lee']) { const a = A[k]; a.wantCrouch = false; a.faceYaw = Math.atan2(-(J.leafL.pos.x - a.pos.x), -(J.leafL.pos.z - a.pos.z)); } await S.say('한지운 하사', '멈춰! 누구야!', { dur: 1.1 }); S.sayBg('3분대장', '쏘지 마! 국군이다! 국군!', { dur: 1.7 }); await S.wait(0.7); J.leafL.open(0);
  await S.wait(1.1); J.C.forEach((a, i) => { S.later(i * 0.55, () => { aiGo(a, [[-22, 45], [-20, 45 - i * 0.2], [[-12.4, -17.6, -19.2, -17.4, -19.6, -17.2, -19.4][i], [43.2, 42.6, 40.4, 37.8, 37, 47.6, 49.4][i]]], { up: i < 2 }); }); });
  await S.wait(1.4); await S.say('박도현 중위', '…총 내려. 몇 명이야.', { dur: 1.7 }); aiGo(A.park, [[-10.6, 33], [-8.8, 38.6]], { up: true }); await S.say('3분대장', '일곱입니다. 원래 열둘이었습니다.', { dur: 2.2 }); await S.wait(0.8);
  /* and somebody beating on the other one with the flat of a hand */
  const R = G.asm.leaf[1]; const knock = () => { for (const t of [0, 0.22, 0.44]) S.later(t, () => SFX.impact(R.pos)); }; knock(); await S.wait(1); knock(); S.sayBg('리선우 병장', '안에 사람 있습니다!', { dur: 1.4 }); aiGo(A.lee, [[6.4, 25.4], [11.6, 31.6], [18.8, 33], [20.2, 34]], { up: true }); await S.wait(2.6); R.open(0);
  { const way = [[22.2, 36], [18.4, 35.4], [17.2, 31.6], [9, 26.2], [1.6, 23.2], [1.2, 12], [5, 3], [20, -14], [26, -60], [30, -120]], hurt = J.C.slice(5); J.civ.forEach((a, i) => { a.way = 0; a.at = 0.5 + i * 0.75; a.j = rand(-0.5, 0.5); }); let t = 0; const next = (a) => { const [u, v] = way[a.way], w = aiW(u + a.j, a.pos.y, v + (a.way > 1 && a.way < 4 ? a.j : 0)); a.goTo = w; };
    S.every(0.1, () => { t += 0.1; let n = 0; for (const a of J.civ) { if (!a.m.root.parent) continue; n++; if (t < a.at) continue; if (!a.goTo) { if (a.way < way.length) next(a); continue; } a.goTo.y = a.pos.y; const [u, v] = way[a.way]; void u; void v; if (Math.hypot(a.goTo.x - a.pos.x, a.goTo.z - a.pos.z) < 1.4) { a.way++; if (a.way < way.length) next(a); } if (a.pos.z < AS.front - 6 && hiddenFromView(a.pos)) a.remove(); } return !n; });
    hurt.forEach((a, i) => S.later(5 + i * 3.4, () => aiGo(a, [[-9, 40 - i], [-6.8, 28.6], [-2, 23], [-1.4, 12], [-0.6, 4], [0, -18], [0, -44]], { up: true }))); S.every(0.5, () => { let n = 0; for (const a of hurt) if (a.m.root.parent) { n++; if (a.pos.z < AS.front + 4 && hiddenFromView(a.pos)) a.remove(); } return !n; }); }
  await S.wait(1.2); await S.say('국회 직원', '콜록… 살았다… 살았어…', { dur: 2 }); await S.say('박도현 중위', '부상자들이 데리고 나가. 벽 따라서, 천천히.', { dur: 2.2 }); await S.wait(1.4);
  /* every set in the building at once */
  stopMusic(2.2); G.musicMin = 0; for (const a of [A.park, A.han, A.lee, ...first, ...second, ...J.C]) if (a.alive) S.later(rand(0, 0.25), () => { SFX.radio(); a.wantCrouch = false; }); await S.wait(0.5);
  await S.radio('사령부', '여의도 전 부대에 알린다. 국회의사당 옥상에 적 포병 관측대가 있다. 제거하지 않으면 아군 지원이 끊긴다.', { dur: 5 }); await S.radio('사령부', '국회 옥상을 포격하겠다. 국회 내부에 있다면 즉시 대피하라. 반복한다. 즉시 대피하라.', { dur: 4.6 });
  await S.wait(2.6); await S.say('3분대장', '…나가야 하는 거 아닙니까.', { dur: 1.8 }); await S.wait(1.1); soldierAct(A.park, 'shake'); await S.say('박도현 중위', '국회가 무너지면, 내일 아침엔 서울이 넘어갔다고 소문이 돈다.', { dur: 3.2 }); await S.say('박도현 중위', '그럼 버티던 부대도 다 무너진다.', { dur: 2 }); await S.wait(0.5); await S.say('한지운 하사', '그것도 우리 포에 맞아서 말입니까.', { dur: 2 }); await S.say('박도현 중위', '그러니까 못 나간다.', { dur: 1.4 }); await S.wait(0.8); await S.say('3분대장', '…저희도 가겠습니다.', { dur: 1.6 }); await S.say('박도현 중위', '옥상까지 간다. 말은 내가 할 테니까, 너희는 길을 뚫어.', { dur: 2.8 }); S.cp(3);
}
/* ---- the great stair and the third floor ---- */
async function aiClimb(S, J, first, second, till) {
  const A = S.sq, py = AS.py, { L2, L3 } = AI, M = aiMe, near = (a, d) => () => a.pos.distanceTo(P.pos) < d || M().y > a.pos.y + 2 || aiAhead(a), up = (y) => () => M().y > y, third = J.C.slice(0, 5); J.climb(); J.mark = true; J.wmax = 6; S.obj('큰 계단을 올라가라', aiW(1.4, py + 1.2, 33)); aiWake(J.pair); for (const a of J.pair) a.noShoot = true;
  aiGo(A.park, [[-6.2, 33.2], [1.4, 33], [2.2, 38.2, { until: near(A.park, 13), crouch: false }], [2.6, 46.4], [3.6, 49.2, { until: near(A.park, 14) }], [3.8, 51.7], [7, 51.8], [17.4, 51.6], [19.2, 46, { until: near(A.park, 15) }], [18.7, 40]]);
  S.later(0.7, () => aiGo(A.han, [[8.6, 30], [1.4, 32], [3.8, 38.4], [4, 46.6], [4.4, 49.3, { until: up(9.6) }], [4.2, 52.2], [7.4, 52.3], [17.4, 52.2], [18.2, 44], [17.6, 34]])); S.later(1.6, () => aiGo(A.lee, [[16.4, 31.4], [7.8, 30.6], [1.2, 33.4], [0.8, 38.6], [1.2, 45.4], [4.6, 48.6, { until: up(10.2) }], [3.4, 51.8], [7, 51.6], [17, 51.6], [20, 45], [20.4, 36]]));
  S.say('박도현 중위', '사령부, 국회 포격을 지연해 달라. 현재 국회 내부를 국군 4개 분대가 수색 중이다. 관측대는 우리가 제거하겠다.', { dur: 5, act: 'radio' }).then(() => S.radio('사령부', '불가하다. 즉시 이탈하라.', { dur: 1.9 })); await S.wait(2.4); for (const a of J.pair) a.noShoot = false; aiMop(S, J.pair, 9, 0.4); S.later(3.2, () => aiOn(J.pair).length && S.sayBg('한지운 하사', '계단 위 둘!', { dur: 1 }));
  await till(() => M().y > 7 || !aiOn(J.pair).length, 16); await S.wait(1.2); S.sayBg('박도현 중위', '계속 올라가!', { dur: 1.1 }); second.forEach((a, i) => aiGo(a, [[-6.5 + i * 5.6, 31.6], [[-3.6, 4.4, 0][i] ?? 0, 36.4]])); await S.until(() => M().y > 9.8); /* the ones still out on the lawn are not coming any further with us */ { const keep = new Set([A.park, A.han, A.lee, ...first, ...second, ...J.C, ...J.civ]); S.every(0.4, () => { let n = 0; for (const a of [...G.actors]) if (!keep.has(a) && a.tag !== 'in' && a.pos.distanceTo(P.pos) > 14) { n++; if (hiddenFromView(a.pos)) a.remove(); } return !n; }); }
  /* somebody has followed us in off the lawn. The second section turns round on the stair */
  aiHold(S, second, () => aiW(rand(-4, 4), py + 1.4, 20.4), () => aiW(0, py + 1.6, 36), () => !J.done.chamber); await S.wait(0.6); S.sayBg(second[0] ? second[0].name : '2분대장', '계속 가십시오! 여긴 우리가 막습니다!', { dur: 2.2 });
  aiWake(J.top); aiMop(S, J.top, 13, 0.34); const file = (L, d, end) => L.forEach((a, i) => S.later(d + i * 0.75, () => aiGo(a, [[a.pos.x - AS.x > 0 ? 6 : -5.6, 32], [1.4, 33.2], [1.6 + (i % 2) * 1.6, 38.4], [1.8 + (i % 2) * 1.6, 46.6], [3.6, 49.4], [3.8, 51.4 + (i % 2) * 0.9], [7.2, 51.4 + (i % 2) * 0.8], [17.4, 51.2 + (i % 2) * 1.2], [18.2 + (i % 2) * 1.6, 44], ...end(i)]))); file(first, 0.5, (i) => [[17.4 + (i % 2) * 2.4, 34 + i * 1.8]]); file(third, 4.5, (i) => [[17.6 + (i % 2) * 2.6, 40 + i * 1.4]]);
  await S.until(() => M().y > L3 - 0.8); J.wmax = 7; await till(() => !aiOn(J.top).length || M().u > 24, 16);
  /* the corridor */
  S.obj('3층 복도를 지나 본회의장으로 가라', aiW(29, L3 + 1.2, 26)); J.wmax = 8; const go3 = (pts) => { aiGo(A.park, pts[0]); S.later(0.6, () => aiGo(A.han, pts[1])); S.later(1.3, () => aiGo(A.lee, pts[2])); }; aiWake(J.c1.slice(-1)); aiWake(J.c1.slice(0, 1));
  go3([[[19.4, 31], [19.8, 26.6], [24.6, 25.2], [29.3, 25, { until: near(A.park, 13) }], [35.6, 24.9]], [[19, 30], [20, 26], [24.6, 27.2], [28.8, 25.8, { until: near(A.han, 13) }], [34.4, 27.2]], [[20.6, 31], [20.6, 26.4], [25, 26], [30.2, 25, { until: near(A.lee, 13) }], [32.6, 25.6]]]);
  S.say('박도현 중위', '반복한다. 포격을 지연해 달라. 이미 3층이다.', { dur: 2.8, act: 'radio' }).then(() => S.radio('사령부', '관측대 때문에 지금도 아군이 죽고 있다. 이탈하라. 명령이다.', { dur: 3.4 })); await S.until(() => M().u > 25 && M().y > L3 - 1 || J.at >= 7); aiWake(J.c1); await S.wait(1.4); S.sayBg('한지운 하사', '문 왼쪽! 셋!', { dur: 1.1 }); aiMop(S, J.c1, 14, 0.3); first.forEach((a, i) => S.later(i * 0.7, () => aiGo(a, [[19.4, 29], [20.4, 26.2], [25.4, 25.2 + (i % 2) * 1.7], [30.4 - i * 1.6, 25 + (i % 2) * 2.2]])));
  await till(() => aiOn(J.c1).length <= 1, 24); await S.say('박도현 중위', '이탈 불가! 관측대는 우리가 잡는다! 쏘지 마라!', { dur: 2.6, act: 'radio' }); J.wmax = 14; for (const a of aiOn(J.c1)) a.hurt(9999, A.han);
  go3([[[41, 24.9], [47, 25.2], [55.6, 25.4], [59.6, 27.4, { until: near(A.park, 14) }], [59.9, 33.6]], [[40, 25.4], [48, 26.6], [55.2, 26.8], [58.2, 29, { until: near(A.han, 14) }], [57.4, 34]], [[40, 25], [48, 25.4], [55, 25.2], [58.8, 26.4, { until: near(A.lee, 14) }], [59.8, 30.4]]]); third.forEach((a, i) => S.later(2 + i * 0.8, () => aiGo(a, [[19.4, 33], [20.4, 26.4], [28, 25.4 + (i % 2) * 1.2], [38 + i * 2.2, 25 + (i % 2) * 1.6]])));
  await S.until(() => M().u > 50 && M().y > L3 - 1 || J.at >= 9); aiWake(J.c2); aiMop(S, J.c2, 10, 0.4); first.forEach((a, i) => S.later(i * 0.6, () => aiGo(a, [[42, 25], [47.4 + i, 25.4], [[55.2, 55.4, 53.2, 53.4][i], [25, 27.2, 25.2, 27][i]]]))); await till(() => !aiOn(J.c2).length, 17); await S.until(() => M().u > 55 && M().v > 30 || J.at >= 10);
  aiHold(S, first, () => aiW(24, L3 + 1.5, 26 + rand(-1.2, 1.2)), () => aiW(54, L3 + 1.4, 26), () => !J.done.chamber); for (const a of first) a.faceYaw = Math.PI / 2; await S.wait(0.5); S.sayBg('1분대장', '뒤에서 올라옵니다! 저희가 남겠습니다!', { dur: 2.3 });
  go3([[[59.9, 40], [60.2, 48.4], [58.9, 55.4], [57.6, 57.2, { until: near(A.park, 13) }], [47, 57.2], [31.4, 57.4, { until: near(A.park, 12) }], [27.9, 56.9]], [[59.4, 41], [60.2, 49], [59, 56], [57.4, 58.8, { until: near(A.han, 13) }], [44, 58.4], [32, 58.6, { until: near(A.han, 12) }], [28, 59.2]], [[59.9, 39], [60.2, 48], [59, 55], [58.6, 57.6, { until: near(A.lee, 13) }], [44.8, 57.6], [34, 57.6]]]); third.forEach((a, i) => S.later(1 + i * 0.8, () => aiGo(a, [[52, 25.2 + (i % 2)], [57, 26.4], [59.8, 32], [60.2, 48], [58.8, 56.6], [46, 57.4 + (i % 2)], [38 + i * 1.4, 57.2 + (i % 2) * 1.7]])));
  S.later(2.5, () => S.say('박도현 중위', '…이따 보자.', { dur: 1.3 }).then(() => S.sayBg('1분대장', '예. 위에서 뵙겠습니다.', { dur: 1.7 }))); await S.until(() => M().v > 53 || J.at >= 12); aiWake(J.c3); aiMop(S, J.c3, 8, 0.4); await S.until(() => M().u < 36 && M().v > 50 && M().y > AI.F - 1 || J.at >= 14); for (const a of aiOn(J.c3)) a.hurt(9999, A.han); S.cp(4);
}
/* ---- the chamber ---- */
async function aiChamber(S, J, till) {
  const A = S.sq, { L3, F } = AI, M = aiMe, near = (a, d) => () => a.pos.distanceTo(P.pos) < d || aiAhead(a), third = J.C; J.mark = true; J.wi = Math.max(J.wi ?? 0, 14); J.wmax = 16; J.climb(); S.obj('본회의장을 가로질러라', aiW(28.4, L3 + 1.2, 58));
  await S.until(() => M().u < 31 && M().v > 54); aiGo(A.park, [[25.4, 58], [21, 57.2], [11, 57], [5.4, 56.4]]); S.later(0.7, () => aiGo(A.han, [[25.4, 58], [21, 58.2], [15, 58.6]])); S.later(1.5, () => aiGo(A.lee, [[25.4, 58], [20, 57], [6.4, 56.2], [-4.4, 56.4]]));
  await S.until(() => M().u < 25.4); await S.say('한지운 하사', '여기 TV에서만 봤는데.', { dur: 1.7 }); aiWake(J.ch); S.sayBg('리선우 병장', '의자 뒤! 엎드리십쇼!', { dur: 1.5 }); aiMop(S, J.ch, 22, 0.2); const t0 = G.time; third.forEach((a, i) => S.later(1.5 + i * 0.7, () => aiGo(a, [[27.4, 58], [22, 57.4], [[17.4, 19.6, 12, 21.4, 9][i % 5], [59.2, 58, 57.4, 59.6, 56.4][i % 5]]])));
  await till(() => M().v > 60.5 || aiOn(J.ch).length < 6, 9); S.sayBg('박도현 중위', '가운데로 뚫어! 멈추지 마!', { dur: 1.7 }); J.wmax = 17; aiGo(A.park, [[4.7, 57.8], [3.6, 61.4]]); await till(() => M().v > 65 || G.time - t0 > 15, 12);
  S.radio('사령부', '포대 사격 준비 완료. 국회 내 전 병력, 즉시 이탈하라.', { dur: 3 }); const go = (a, p) => aiGo(a, p); go(A.park, [[2.2, 67.4], [-3.4, 70.6, { until: near(A.park, 13) }], [-9, 73], [-13, 75.4], [-19.6, 75.8, { until: near(A.park, 14) }], [-22.8, 77.8]]); S.later(0.8, () => go(A.han, [[4.9, 57], [2.2, 67], [-2, 70, { until: near(A.han, 14) }], [-9, 73.4], [-14, 75.6], [-20, 77.4]])); S.later(0.4, () => go(A.lee, [[-4.9, 57.2], [-2.2, 67.4], [-5, 71, { until: near(A.lee, 14) }], [-10, 73], [-15, 75], [-21, 75.2]])); third.forEach((a, i) => S.later(3 + i * 0.8, () => go(a, [[4.9, 56.8], [2 + (i % 2) * 0.3, 67.2], [-4.6, 71], [-9, 73], [-13, 75.6], [-17.4 - i * 1.1, 74.4 + (i % 2) * 2.2]])));
  J.wmax = AI_WAY.length - 1; S.obj('본회의장 건너편 문으로 가라', aiW(1.98, F + 1.6, 68.2)); await S.wait(3.1); await S.say('박도현 중위', '불가! 불가! 사격 보류! 안에 아군 있다!', { dur: 2.2, act: 'radio' }); await S.radio('사령부', '마지막 경고다. 이탈하라!', { dur: 1.8 }); await S.say('박도현 중위', '사격 보류! 반복한다, 사격 보류! 옥상이 코앞이다!', { dur: 2.6, act: 'radio' }); await S.wait(1.4); await S.radio('사령부', '…대기하라.', { dur: 1.6 }); SFX.radio(); stopMusic(3); G.musicMin = 0;
  await S.until(() => M().u < -19.5 && M().v > 73); J.done.chamber = true; for (const a of aiOn(J.ch)) a.hurt(9999, A.lee);
}
/* starting from a checkpoint in here: the lawn as we left it, without the men who fought on it */
function aiSkip(S, B, cp) {
  lwGate(1); lwGateGo(true); for (const a of [...B.men, ...B.hall]) a.remove(); for (const q of B.guns) { lwGunOut(q, false); q.a.remove(); } if (MATS.asdesk) MATS.asdesk.visible = false; lwStep(B, 7); asOpenDoor(); G.asm.leaf.forEach((l) => l.open(0, true));
  const set = (a, u, v, y) => { a.pos.copy(aiW(u, y, v)); a.lastPos.copy(a.pos); a.m.root.position.copy(a.pos); a.route = null; a.home = a.pos.clone(); }, J = aiSet(S, cp), { L3 } = AI, py = AS.py;
  if (cp > 4) return rfSkip(S, B, J, set); const w = cp < 4 ? [[17.4, 24.4], [10.6, 24], [19.6, 27.4], [7.4, 23.4]] : [[55.2, 25], [55.4, 27.2], [53.2, 25.2], [53.4, 27]]; B.L.forEach((a, i) => { if (i < 4) set(a, ...w[i], cp < 4 ? py : L3); else a.remove(); }); B.R.forEach((a, i) => { if (i < 2) { set(a, i ? -9.4 : -4.4, i ? 23.2 : 31.4, py); } else a.remove(); });
  const c = cp < 4 ? [[-12.4, 43.2], [-17.6, 42.6], [-19.2, 40.4], [-17.4, 37.8], [-19.6, 37]] : [[33, 57.2], [35, 58.8], [37, 57.2], [39, 58.8], [41, 57.2]]; c.forEach(([u, v], i) => { const a = ally(AS.x + u, AS.front + v, { hold: true, view: 60, acc: 0.4 }); set(a, u, v, cp < 4 ? py : L3); a.invuln = true; if (!i) a.name = '3분대장'; J.C.push(a); }); if (cp >= 4) J.wi = 14; else J.wi = 0;
  const y = cp < 4 ? py : L3, p = cp < 4 ? [[-4, 30], [-7, 32], [-2, 27.6], [-6, 27.4]] : [[31, 58], [28.4, 57.2], [33, 59], [29, 59.2]]; S.player(AS.x + p[0][0], AS.front + p[0][1], cp < 4 ? Math.PI : Math.PI / 2, y); P.pos.y = y; ['park', 'han', 'lee'].forEach((k, i) => set(S.sq[k], ...p[i + 1], y));
}
