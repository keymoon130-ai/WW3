/* ================= 「늑대의 이름」: the radio goes quiet =================
   The two on their round are talking to their headquarters the whole way across the field; at the fence they sign off and light up
   (WF.reported). Kill them before that, and the man at the searchlight with them, and nobody is left to see it, but the set in the snow
   goes on asking. No answer from the patrol, none from the tower: the siren, the yard's lamps, and everybody who was indoors comes
   running out through the south gate and over the snow at us. We may crawl, we may shoot; there are too many of them. */
const WF_HQ = '러시아 본부 (무전)';
function wfCut(g) {
  const w = WF, L = w && w.lights[0]; if (!w || !L || w.over || w.rush || !wfReal() || G.phaseI > 0) return;
  if ((g === w.pa || g === w.pb) && !w.reported && Math.abs(g.a.pos.x - L.o.x) <= L.o.A + L.r) w.cut = true;
  w.S.later(0, () => { if (WF !== w || w.over || w.rush || !w.cut || w.pa.a.alive || w.pb.a.alive || op0(L)) return; w.rush = true;
    w.S.later(1.2, () => { if (WF !== w || w.over) return; w.alarm = null; w.failLine = '순찰대가 본부와 교신 중이었어요. 담배를 피우러 가면서 “교신 끝”이라고 한 다음에 쏘세요.'; wfBust(null, null, 'rush'); }); });
}
/* a voice out of the set on the dead man */
function wfSquawk(p) { if (!AU.ctx) return; const s = spatial(p, 30), k = Math.max(0.3, s.g); noiseBurst({ dur: 0.07, f: 2600, type: 'bandpass', q: 3, gain: 0.5 * k, pan: s.pan, wet: 0.05 }); noiseBurst({ t: 0.1, dur: 1.5, f: 1700, type: 'bandpass', q: 1.4, gain: 0.16 * k, pan: s.pan, att: 0.03, wet: 0.05 }); noiseBurst({ t: 1.64, dur: 0.06, f: 2200, type: 'bandpass', q: 3, gain: 0.4 * k, pan: s.pan, wet: 0.05 }); }
/* where they come out, and the way each lot takes through the yard to the south gate */
const WF_OUT = [
  { n: 5, d0: 0, at: [-41, 28], gap: 0.55, via: [[-35, 28], [-31, 27.2], [-15, 27.4], [-3.2, 44], [-3, 57]] },
  { n: 5, d0: 0.7, at: [45.5, 28], gap: 0.6, via: [[40, 28], [36, 24.6], [11, 25.4], [2.6, 35], [2.8, 57]] },
  { n: 14, d0: 0.2, at: [-2, -30.5], gap: 0.34, via: [[-2, -25], [-0.6, -14], [0, 20], [0, 57]] }];
/* places in the snow between us and the gate, in a wide half ring, each seen from where we are and reached in a straight run */
/* seen over the ground as well: the ray through the boxes alone passes under the snow of a rise */
function wfSeen(eye, q) { for (let i = 1; i < 16; i++) { const k = i / 16; if (G.groundAt(lerp(eye.x, q.x, k), lerp(eye.z, q.z, k)) > lerp(eye.y, q.y, k) - 0.04) return false; } return hasLOS(eye, q); }
function wfRing(n) {
  const eye = P.eyePos.clone(), base = Math.atan2(0 - P.pos.x, 60 - P.pos.z), out = [];
  for (let r = 11; r < 27 && out.length < n; r += 3.2) for (const q of [0, 1, -1, 2, -2, 3, -3, 4, -4]) { if (out.length >= n) break; const b = base + (q + (r % 2 ? 0.5 : 0) * 0.6) * 0.29 + rand(-0.05, 0.05), x = P.pos.x + Math.sin(b) * r, z = P.pos.z + Math.cos(b) * r; if (z < 60.5 || Math.abs(x) > 66 || !wfOpen(x, z)) continue; const y = G.groundAt(x, z); if (!wfSeen(eye, v3(x, y + 1.35, z)) || out.some((o) => Math.hypot(o.x - x, o.z - z) < 1.9)) continue; out.push(v3(x, y, z)); }
  /* from the ridge the slope drops away in front of us: there they come up over its lip, close */
  for (let r = 4.6; r < 11 && out.length < Math.min(n, 14); r += 1.7) for (const q of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) { if (out.length >= n) break; const b = base + q * 0.3, x = P.pos.x + Math.sin(b) * r, z = P.pos.z + Math.cos(b) * r; if (z < 60.5 || !wfOpen(x, z)) continue; const y = G.groundAt(x, z); if (!wfSeen(eye, v3(x, y + 1.35, z)) || out.some((o) => Math.hypot(o.x - x, o.z - z) < 1.7)) continue; out.push(v3(x, y, z)); }
  return out;
}
function wfWay(a, b) { if (wfClear(a, b)) return [[b.x, b.z]]; for (const s of [3, -3, 6, -6, 10, -10, 15, -15]) for (const k of [0.5, 0.75, 0.3]) { const m = v3(lerp(a.x, b.x, k) + s, 0, lerp(a.z, b.z, k)); m.y = G.groundAt(m.x, m.z); if (m.z > 60 && wfOpen(m.x, m.z) && wfClear(a, m) && wfClear(m, b)) return [[m.x, m.z], [b.x, b.z]]; } return null; }
async function wfEndRush(E) {
  const S = E.S, w = WF, sh = E.short, L = w.lights[0], live = () => WF === w && !E.done, body = w.pa.a.pos.clone(), tA = G.time, lo = w.mates.lopez; P.noFire = false; P.locked = false; P.yawLim = null; for (const q of Object.values(w.mates)) { q.path = null; q.sig = null; }
  if (!sh) {
    wfSquawk(body); subtitle(WF_HQ, '…순찰조, 말하다 말고 뭐야. 다시 말해.', 2.2); await S.wait(2.5); if (!live()) return; wfHeart(true); subtitle('로페즈 중위', '(속삭임) …젠장. 교신 중이었어.', 1.8); await S.wait(1.7); if (!live()) return;
    wfSquawk(body); subtitle(WF_HQ, '순찰조, 응답하라. …탐조등! 거기 뭐 보이나? 탐조등!', 2.4); await S.wait(2.6); if (!live()) return;
  }
  subtitle(WF_HQ, '응답이 없다. 남쪽 눈밭이다! 경보! 전원 밖으로!', 2.4); wfSquawk(body); wfWail(E); wfHeart(false);
  /* the yard comes alight, bank after bank */
  const spr = []; WFM.flood.slice().sort((a, b) => a[2] - b[2]).forEach(([x, y, z], i) => S.later(sh ? 0.03 * i : 0.25 + i * 0.16, () => { if (!live()) return; spr.push([glow(x, y - 0.1, z + (y > 9 && z > 40 ? -0.3 : 0.3), 0xf4f6ff, 0.1), G.time]); if (AU.ctx) { const a = spatial(v3(x, y, z), 30), k = Math.max(0.18, a.g); tone({ dur: 0.16, f: 96, f2: 46, gain: 0.8 * k, pan: a.pan, wet: 0.4 }); noiseBurst({ dur: 0.06, f: 2300, type: 'bandpass', q: 1.4, gain: 0.5 * k, pan: a.pan, wet: 0.4 }); } }));
  G.updaters.push(() => { if (WF !== w) return true; for (const [s, t] of spr) { const u = G.time - t; s.scale.setScalar(5.5 * (u < 0.05 ? 0.5 : u < 0.11 ? 0.2 : Math.min(1, 0.35 + u * 2.6))); } });
  const men = [], ends = WF_OUT.map((O) => { const g = O.via[O.via.length - 1]; return v3(g[0], 0, g[1] + 4); }), all = wfRing(28), okay = all.filter((q) => ends.every((e) => wfWay(e, q))), ring = okay.length > 3 ? okay : all, /* no place that only a run through a tree would reach */ slot = (i) => { const q = ring[i % Math.max(1, ring.length)]; if (!q) return v3(P.pos.x + (i % 7 - 3) * 1.8, 0, P.pos.z - 8); const k = Math.floor(i / ring.length); return k ? v3(q.x + (i % 2 ? 1.1 : -1.1) * k, 0, q.z - 2.2 * k) : q; } /* more men than places: the rest stand behind them */; let made = 0;
  const send = (O, delay, near) => { const i = made++, p = slot(i), wide = rand(-1.1, 1.1), via = O.via.map(([x, z], j) => [x + (j > 2 ? wide : wide * 0.35), z]), g = via[via.length - 1], a = v3(g[0], 0, g[1] + 4), way = wfWay(a, p) || [[p.x, p.z]];
    let pts = [...via, [a.x, a.z], ...way], x = O.at[0] + rand(-0.8, 0.8), z = O.at[1] + rand(-0.8, 0.8); if (near) { const d = Math.hypot(p.x - a.x, p.z - a.z) || 1, k = Math.max(0, 1 - 24 / d); x = lerp(a.x, p.x, k); z = lerp(a.z, p.z, k); pts = [[p.x, p.z]]; }
    const M = wfGunman(x, z, pts, { sp: rand(5.9, 7), delay, low: i % 3 === 1, lamp: 1.05 }); M.on = true; M.O = O; men.push(M); return M; };
  if (sh) { wfBlack(0.12); await S.wait(0.3); if (!live()) return; for (let i = 0; i < 16; i++) send(WF_OUT[i % 3], i * 0.05, true); const f = $('fade'); f.style.transition = 'opacity .25s'; f.style.opacity = 0; }
  else for (const O of WF_OUT) for (let i = 0; i < O.n; i++) S.later(O.d0 + i * 0.12, () => live() && send(O, i * O.gap)); /* made one at a time: nobody notices, no frame carries them all */
  /* the lamp nobody holds any more is lent to the head of the crowd */
  L.at = v3(0, 6, 40); let fallen = 0, step = 0; const at = v3(); let found = false;
  G.updaters.push((dt) => { if (!live()) return true; const up = men.filter((m) => m.a.alive); let b = null, bd = 1e9; for (const m of up) { const d = m.a.pos.distanceTo(P.pos); if (d < bd) { bd = d; b = m; } } E.near = bd;
    if (b) { if (found) at.set(P.pos.x - Math.sin(P.yaw) * 1.5, P.pos.y + 3.2, P.pos.z - Math.cos(P.yaw) * 1.5); else at.copy(b.a.pos).setY(b.a.pos.y + 3); L.at.lerp(at, 1 - Math.exp(-(found ? 7 : 3) * dt)); }
    const dead = men.length - up.length; if (!sh && dead > fallen && made < 40) { fallen++; send(WF_OUT[fallen % 2], 0); } /* one more for every one we drop */
    if ((step -= dt) < 0 && bd < 60) { step = 0.13; G.shake = Math.max(G.shake, 0.05 * clamp(1 - bd / 60, 0, 1)); } });
  if (!sh) { S.later(2.2, () => live() && subtitle('로페즈 중위', '(속삭임) 전부 나온다. 엎드려. 숨도 쉬지 마.', 2.4)); S.later(3.6, () => { if (live()) for (const q of [v3(0, 1, 30), v3(-20, 1, 28)]) SFX.shout(q); });
    S.later(6, () => { if (!live() || found) return; const q = men.find((m) => m.a.alive); if (q) SFX.shout(q.a.pos); subtitle(WF_RU, '철조망 밖이다! 눈밭을 뒤져!', 2); }); }
  /* found: the first of them stand over the white with their lamps on it, and a bush has eyes. Or we give ourselves away */
  let near = 0; const t0 = G.time; await S.until(() => { if (!live()) return true; if ((G.pShotT ?? -9) > tA + (sh ? 0.4 : 5.5) && E.near < 45) return true; const n = men.filter((m) => m.a.alive && m.there()).length; near = n >= 4 ? near + 1 / 60 : near; return near > (sh ? 0.2 : 0.7) || G.time - t0 > 55; }); if (!live()) return; found = true; wfHeart(true); const sees = () => men.filter((m) => m.a.alive && (m.there() || E.near < 9) && wfSeen(P.eyePos, m.a.chest(v3()).setY(m.a.pos.y + 1.4)));
  { const q = men.filter((m) => m.a.alive).sort((a, b) => a.a.pos.distanceTo(P.pos) - b.a.pos.distanceTo(P.pos))[0]; if (q) { SFX.shout(q.a.pos); P.lastHit = G.time; if (!P.yawLim) { const c = q.a.chest(v3()), dy = angDiff(P.yaw, wfDir(c.x - P.pos.x, c.z - P.pos.z)); let k0 = 0; S.tween(0.5, (k) => { P.yaw += dy * 0.7 * (k - k0); k0 = k; }); } } }
  subtitle(WF_RU, '저 덤불! 사람이다! 여기 있다!', 1.6); for (const m of men) m.on = true; await S.wait(sh ? 0.25 : 0.9); if (!live()) return;
  if (!sh) { subtitle('로페즈 중위', '쏴! 쏴!', 1); for (const [i, q] of Object.values(w.mates).entries()) for (let k = 0; k < 3; k++) S.later(0.1 + i * 0.12 + k * 0.4, () => { if (!live()) return; const T = sees().filter((m) => m.a.pos.distanceTo(q.a.pos) < 40)[i + k]; if (T) wfShoot(q, T.g); }); await S.wait(0.55); if (!live()) return; }
  wfHeart(false); const t1 = G.time; await S.until(() => !live() || sees().length > 2 || G.time - t1 > 2.5); if (!live()) return; await wfVolley(E, () => { const q = sees(); return q.length ? q : men.filter((m) => m.a.alive).slice(0, 6); }, sh ? 0.8 : 1.7, live);
  if (!live()) return; if (!E.blk) wfBlack(0.2); await S.wait(sh ? 0.4 : 0.9);
}
