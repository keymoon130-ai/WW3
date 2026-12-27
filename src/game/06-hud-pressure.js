const _mmL = []; /* grid query scratch for the minimap */
/* ---------------- HUD ---------------- */
const hud = { xh: $('xh'), mag: $('mag'), res: $('res'), wname: $('wname'), nades: $('nades'), obj: $('objText'), objBox: $('obj'), subs: $('subs'), prompt: $('prompt'), marker: $('marker'), vig: $('dmgvig'), vhit: $('dmghit'), mm: $('minimap'), ally: $('allyname'), kf: $('killfeed'), timer: $('timer'), hitm: $('hitm'), hint: $('hint'), cp: $('cpmsg'), dirs: $('dmgdirs'), binoc: $('binoc'), nvg: $('nvg'), ring: $('ringfx'), white: $('flash') };
const mmx = hud.mm.getContext('2d');
/* two subtitle lanes: the radio line above, what someone near you says below. A new line replaces only the line in its own lane,
   so a radio call is never cut off by a squadmate talking over it (and the other way round) */
const SUBT = { radio: null, say: null };
/* one voice at a time (user, 2026-12-27: calls kept coming in on top of each other and lines were gone before they could be read). Every story line, spoken
   or on the radio, keeps the floor for as long as it takes to read; the next one waits its turn and only then comes up. In game time, so it pauses with the game */
const TALK = { tok: null, free: 0 };
const talkRead = (text, dur) => Math.min(dur, 0.55 + text.length * 0.075);
const talkFree = () => TALK.tok === G.token ? Math.max(0, TALK.free - G.time) : 0;
/* takes the next turn; returns the seconds until it comes */
function talkTurn(text, dur) { const w = talkFree(); TALK.tok = G.token; TALK.free = G.time + w + talkRead(text, dur); return w; }
/* a new line has the floor: what is left of the radio (it has been read), and any background call, makes way for it */
function talkClear() { const s = hud.subs.querySelector('.slot-radio'); if (s) for (const l of [...s.children]) if (l.firstChild && !l.firstChild.classList.contains('out')) { l.firstChild.classList.add('out'); setTimeout(() => l.remove(), 600); } }
/* a squad bark (재장전!, 수류탄!, chatter, praise): never over a story line that is still up, which it would replace */
function bark(who, text, dur = 1.6) { if (talkFree() > 0 || performance.now() < Math.max(G.storyUntil || 0, G.storyRadioUntil || 0)) return false; G.isBark = true; try { subtitle(who, text, dur); } finally { G.isBark = false; } return true; }
/* written only when it says something else: the same words put back every frame had the page laid out and painted again every frame */
function setTxt(e, t) { t = '' + t; if (e.textContent !== t) e.textContent = t; }
function subtitle(who, text, dur = 3, radio = false, net = false) { G.lastSubT = G.time; if (!net && !G.isBark) { if (TALK.tok !== G.token) { TALK.tok = G.token; TALK.free = 0; } TALK.free = Math.max(TALK.free, G.time + talkRead(text, dur)); }
  if (radio && !net) G.storyRadioUntil = performance.now() + dur * 1000 / Math.max(G.timeScale || 1, 0.3) + 300; /* a story call (orders): the background net holds off till it is down */
  if (!radio && !G.isBark) G.storyUntil = performance.now() + dur * 1000 / Math.max(G.timeScale || 1, 0.3) + 300;
  if (radio) SFX.radio();
  const kind = radio ? 'radio' : 'say'; let slot = hud.subs.querySelector('.slot-' + kind);
  if (!slot) { slot = document.createElement('div'); slot.className = 'slot slot-' + kind; if (radio) hud.subs.prepend(slot); else hud.subs.appendChild(slot); }
  // speech replaces speech; radio calls stack (two at most): a long net call stays up while a short callout comes in under it
  if (!radio) { if (!G.joke) slot.innerHTML = ''; else while (slot.children.length >= 3) slot.firstChild.remove(); /* banter: what it answers stays up over it */ } else { for (const o of [...slot.children]) if (o.firstChild && o.firstChild.classList.contains('out')) o.remove(); while (slot.children.length >= 2) (slot.querySelector('.net') || slot.firstChild).remove(); } /* full: a background net call goes first, never an order still up */
  const d = document.createElement('div'); d.className = 'sub' + (radio ? ' radio' : '');
  if (who) { const b = document.createElement('b'); b.textContent = who; d.appendChild(b); }
  const s = document.createElement('span'); s.textContent = text; d.appendChild(s);
  const line = document.createElement('div'); if (net) line.className = 'net'; line.appendChild(d); slot.appendChild(line);
  const kill = () => { const all = !radio ? [...slot.children] : [line]; for (const q of all) if (q.firstChild) q.firstChild.classList.add('out'); setTimeout(() => all.forEach((q) => q.remove()), 600); };
  if (radio) setTimeout(kill, dur * 1000 / Math.max(G.timeScale, 0.3)); else { clearTimeout(SUBT.say); SUBT.say = setTimeout(kill, dur * 1000 / Math.max(G.timeScale, 0.3)); }
}
function setObjective(text) { hud.obj.textContent = text || ''; if (text) jumpMark(text); hud.objBox.hidden = !text; if (text) { hud.objBox.classList.remove('flash'); void hud.objBox.offsetWidth; hud.objBox.classList.add('flash'); SFX.objective(); } }
let hintT = null;
function hint(text, dur = 4) { hud.hint.innerHTML = text; hud.hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => hud.hint.classList.remove('on'), dur * 1000); }
function toast(text) { hud.cp.textContent = text; hud.cp.classList.remove('on'); void hud.cp.offsetWidth; hud.cp.classList.add('on'); }
let hitmT = null;
function showHit(kill, head) { hud.hitm.className = 'on' + (kill ? ' kill' : '') + (head ? ' head' : ''); clearTimeout(hitmT); hitmT = setTimeout(() => (hud.hitm.className = ''), kill ? 260 : 140); }
function addKillFeed(text, head) {
  const d = document.createElement('div'); d.className = 'kf' + (head ? ' head' : ''); d.textContent = text; hud.kf.prepend(d);
  while (hud.kf.children.length > 5) hud.kf.lastChild.remove(); setTimeout(() => d.classList.add('out'), 3500); setTimeout(() => d.remove(), 4200);
}
function onEnemyKilledByPlayer(a, head) {
  G.stats.kills++; if (head) G.stats.heads++; if (G.gunHit != null) squadOnKill(head, G.gunHit); // air strikes, naval fire and scripted kills earn no praise
  addKillFeed((head ? '헤드샷  ' : '') + (a.kind === 'heavy' ? '적 기관총 사수 사살' : a.kind === 'officer' ? '적 장교 사살' : '적 소총수 사살'), head);
}
function giveAmmoPickup() {
  let any = false;
  for (const id of P.weapons) { const w = WD[id]; if (!w.mag || w.heavy || w.noAmmo || w.mounted) continue; const cap = (w.res ?? 0) * 1.3; if (P.ammo[id].res < cap) { P.ammo[id].res = Math.min(cap, P.ammo[id].res + Math.ceil(w.mag * 0.8)); any = true; } }
  if (any) { toast('+ 탄약'); SFX.click(); }
}
function refillAmmo() { for (const id of P.weapons) { const w = WD[id]; if (w.noAmmo) continue; P.ammo[id].res = Math.max(P.ammo[id].res, w.res ?? 0); } P.nades = Math.max(P.nades, 4); toast('탄약 보급 완료'); }
const dirEls = [];
for (let i = 0; i < 4; i++) { const e = document.createElement('i'); hud.dirs.appendChild(e); dirEls.push({ e, t: 0 }); }
let dirI = 0;
function dmgIndicator(from) {
  if (!from) return; const dx = from.x - P.pos.x, dz = from.z - P.pos.z;
  const fwd = -Math.sin(P.yaw) * dx + -Math.cos(P.yaw) * dz, right = Math.cos(P.yaw) * dx + -Math.sin(P.yaw) * dz;
  const a = Math.atan2(right, fwd); const D = dirEls[dirI++ % 4]; D.e.style.transform = `rotate(${a}rad)`; D.t = 1.2; D.e.style.opacity = 1;
}
const _pv = v3();
function projectToScreen(p) { _pv.copy(p).project(camera); const behind = _pv.z > 1; let x = (_pv.x * 0.5 + 0.5) * innerWidth, y = (-_pv.y * 0.5 + 0.5) * innerHeight; if (behind) { x = innerWidth - x; y = innerHeight - 20; } return { x, y, behind }; }
/* always 3–4 enemies on the player: if fewer are aiming at us, the nearest ones that can see us switch to us; if many more, the far extras go back to the allies */
function aggroTick(dt) {
  G.aggroT = (G.aggroT || 0) - dt; if (G.aggroT > 0 || G.cut || !P.alive) return; G.aggroT = 0.5;
  const en = G.actors.filter((a) => a.alive && a.team === 'enemy' && !a.noShoot && !a.o.passive && a.pos.distanceTo(P.pos) < (a.view || 120));
  if (!en.length) return;
  const onMe = en.filter((a) => a.target && a.target.isPlayer && a.sees);
  const want = Math.min(en.length, onMe.length >= 4 ? onMe.length : 3 + (Math.random() < 0.5 ? 1 : 0));
  if (onMe.length < want) {
    const cand = en.filter((a) => !(a.target && a.target.isPlayer)).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos));
    for (const a of cand) { if (onMe.length >= want) break; if (!hasLOS(a.eye(v3()), P.eyePos)) continue; a.prefP = true; a.target = PT; a.knownPos = P.pos.clone(); a.state = 'combat'; a.sees = true; onMe.push(a); }
  } else if (onMe.length > 5) {
    onMe.sort((a, b) => b.pos.distanceTo(P.pos) - a.pos.distanceTo(P.pos));
    for (const a of onMe.slice(0, onMe.length - 5)) if (a.pos.distanceTo(P.pos) > 20) a.prefP = false;
  }
}
function updateHUD(dt) {
  tutTick(dt); aggroTick(dt);
  const w = curW(), st = P.ammo[curId()] || { mag: 0, res: 0 };
  setTxt(hud.wname, w.name);
  if (w.noFire || w.noAmmo) { setTxt(hud.mag, ''); setTxt(hud.res, w.special === 'naval' ? (() => { const ds = desigSupport(); return (G.navalCd || 0) > G.time ? `${ds.reload} ${Math.ceil(G.navalCd - G.time)}s` : ds.ready; })() : ''); }
  else { setTxt(hud.mag, st.mag); setTxt(hud.res, st.res > 9000 ? '/ ∞' : '/ ' + st.res); hud.mag.classList.toggle('low', st.mag <= Math.ceil((w.mag ?? 1) * 0.25)); }
  setTxt(hud.nades, '●'.repeat(Math.min(P.nades, 6)));
  // crosshair spread
  const spread = (lerp(w.sh ?? 0.03, w.sa ?? 0, P.ads) + Math.min(P.speed / 4.4, 1.4) * 0.02 * (1 - P.ads)) * innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const xk = SET.xhair ?? 0.5; hud.xh.style.setProperty('--s', Math.max(1.5 + 4 * xk, spread * (0.45 + 0.55 * xk)) + 'px'); hud.xh.style.setProperty('--L', (2 + 8 * xk) + 'px'); hud.xh.style.setProperty('--T', (1 + xk) + 'px'); hud.xh.classList.toggle('nodot', !(SET.xdot ?? true));
  hud.xh.style.opacity = (xk <= 0.01 || P.ads > 0.5 || P.sprintK > 0.5 || G.cut || !P.alive || w.vm === 'binoc') ? 0 : 1;
  // mounted guns with no weapon model in view (the helicopter's K-M19, rocket pods) get a gunsight reticle instead
  { const gs = $('gsight'); if (gs) gs.classList.toggle('on', !!(w.mounted && w.vm === 'none' && !G.cut && P.alive)); }
  { const md = $('mdot'); if (md) md.classList.toggle('on', !!(w.mounted && w.vm !== 'none' && !G.cut && P.alive)); } // hatch and pintle guns: a red dot where the rounds go
  updateLockPrompt();
  hud.xh.classList.toggle('ally', !!G.aimAlly);
  // damage vignette
  /* two layers of red. The wound: how hurt we are, from a tinge at the very edge to dark blood closed in round the middle, beating with the
     heart when it is bad. The hit: a flash at the moment of it, as strong as that one hit was, gone in half a second */
  const k = clamp(1 - P.hp / 100, 0, 1); { const w = P.woundK = damp(P.woundK || 0, k, k > (P.woundK || 0) ? 14 : 5, dt), bad = clamp((w - 0.6) / 0.35, 0, 1), beat = bad * 0.14 * Math.pow(0.5 + 0.5 * Math.cos((G.hbT || 0) / 0.9 * TAU), 3);
    const op = w < 0.004 ? 0.004 : clamp(w * 1.12 - bad * 0.1 + beat, 0, 1), f = P.hitK = (P.hitK || 0) < 0.01 ? 0 : P.hitK * Math.exp(-dt * 5.5);
    hud.vig.style.opacity = op.toFixed(3); hud.vig.style.transform = `scale(${(1.9 - 0.9 * w * w * (1.6 - 0.6 * w) - beat * 0.3).toFixed(3)})`; hud.vhit.style.opacity = Math.max(0.004, f).toFixed(3); } /* never quite 0: at 0 the browser throws the layer away and the next hit stood still for 0.2 s while it was made again */
  if (P.hp < 35 && P.alive) { G.hbT = (G.hbT || 0) - dt; if (G.hbT <= 0) { G.hbT = 0.9; SFX.heartbeat(); } }
  for (const D of dirEls) { if (D.t > 0) { D.t -= dt; D.e.style.opacity = clamp(D.t, 0.004, 1); } }
  // SAM seeker box
  { const lb = $('lockBox'); const t = P.lockSeek; if (t && t.alive && curId() === 'sam' && P.ads > 0.8) { const sc = projectToScreen(t.pos); lb.hidden = false; lb.style.transform = `translate(${sc.x}px,${sc.y}px)`; lb.classList.toggle('locked', !!P.lockTgt); lb.textContent = P.lockTgt ? 'LOCK' : ''; } else lb.hidden = true; }
  jvHud();
  // overlays
  const ov = (w.overlay && P.ads > 0.85 && !G.cut) ? w.overlay : '';
  hud.binoc.className = ov ? 'on ' + ov : '';
  $('binocFx').className = (ov === 'binoc' || ov === 'desig') ? 'on ' + ov : '';
  if (ov === 'desig') { const lab = $('binocFx').firstChild, k = desigSupport().kind, t = '좌클릭 · ' + (k === 'air' ? '항공 폭격 요청' : k === 'arty' ? '포병 사격 요청' : '함포 사격 요청'); if (lab && lab.textContent !== t) lab.textContent = t; }
  // grenade warnings
  let ni = 0; const nb = $('nadeIcons');
  for (const pr of G.projs) { if (pr.kind !== 'grenade' || pr.team === 'player' || !pr.alive) continue; const d = pr.pos.distanceTo(P.pos); if (d > 13) continue;
    let el = nb.children[ni]; if (!el) { el = document.createElement('div'); el.className = 'nade'; el.textContent = '💣'; nb.appendChild(el); } el.hidden = false;
    const sc = projectToScreen(pr.pos); const m2 = 50; el.style.transform = `translate(${clamp(sc.x, m2, innerWidth - m2)}px,${clamp(sc.y, m2, innerHeight - m2)}px)`; el.style.opacity = d < 8 ? 1 : 0.6; ni++; }
  for (let k = ni; k < nb.children.length; k++) nb.children[k].hidden = true;
  // stealth suspicion markers above enemy heads
  { let si = 0; const sb = $('susIcons');
    if (G.stealth && !G.cut) for (const a of G.actors) { if (!a.alive || a.team !== 'enemy' || !(a.sus > 0.04) || (a.state === 'combat' && G.time - (a.alertT || (a.alertT = G.time)) > 1.5)) continue; const sc = projectToScreen(a.pos.clone().add(v3(0, 2.25, 0))); if (sc.behind) continue;
      let el = sb.children[si]; if (!el) { el = document.createElement('div'); el.className = 'sus'; el.innerHTML = '<i></i><b>?</b>'; sb.appendChild(el); } el.hidden = false;
      const full = a.state === 'combat'; el.classList.toggle('full', full); el.querySelector('b').textContent = full ? '!' : '?'; el.querySelector('i').style.height = Math.round((full ? 1 : a.sus) * 100) + '%';
      el.style.transform = `translate(${sc.x}px,${sc.y}px)`; si++; }
    for (let k = si; k < sb.children.length; k++) sb.children[k].hidden = true; }
  // suppression
  G.supp = Math.max(0, (G.supp || 0) - dt * 0.6); $('suppress').style.opacity = Math.min(0.85, G.supp).toFixed(2);
  hud.nvg.hidden = !G.nvg; canvas.classList.toggle('nvg', !!G.nvg);
  const under = G.waterY > -900 && camera.position.y < G.waterY + 0.05 && !(G.onDeck && G.onDeck(camera.position)); $('underwater').style.opacity = under ? 1 : 0;
  if (G.ringT > 0) { G.ringT -= dt; hud.ring.style.opacity = clamp(G.ringT / 2.5, 0, 0.8); if (!G.ringSnd) { SFX.ring(2.5); G.ringSnd = true; } } else { hud.ring.style.opacity = 0; G.ringSnd = false; }
  SCR.hud = Math.max(Math.min(0.85, G.supp) * 1.5, G.ringT > 0 ? clamp(G.ringT / 2.5, 0, 0.8) * 2 : 0); /* the blur that goes with both, in the renderer (02) */
  // interactables focus
  G.focusIt = null; let bd = 99;
  if (!G.cut && P.alive && !P.frozen) {
    camera.getWorldDirection(_d);
    for (const it of G.interactables) { if (it.disabled) continue; const dv = v3().subVectors(it.pos, P.eyePos); const d = dv.length(); if (d > it.r) continue; const dot = dv.normalize().dot(_d); if (dot < (d < 1.2 ? 0.2 : 0.75)) continue; if (d < bd) { bd = d; G.focusIt = it; } }
  }
  if (G.focusIt) { hud.prompt.hidden = false; hud.prompt.innerHTML = `<kbd>F</kbd> ${G.focusIt.label}`; } else hud.prompt.hidden = true;
  // ally name under crosshair
  G.aimAlly = null;
  G.aimDead = null;
  if (!G.cut) { camera.getWorldDirection(_d); let best = 40; for (const a of G.actors) { if (a.team !== 'ally') continue; if (!a.alive) { if (G.aimDead || !a.name) continue; const c = v3(a.pos.x, a.pos.y + 0.25, a.pos.z); const dv = c.sub(P.eyePos); const d = dv.length(); if (d < 9 && dv.normalize().dot(_d) > 1 - 0.35 / d) G.aimDead = a; continue; } const c = a.chest(v3()); const dv = c.sub(P.eyePos); const d = dv.length(); if (d > 40) continue; const c0 = dv.normalize().dot(_d), q = d * 0.1 + d * Math.sqrt(Math.max(0, 1 - c0 * c0)); if (q < best && c0 > 1 - 0.18 / d) { best = q; G.aimAlly = a; } } /* the one in front and nearest the sight, not the first on the list */
    for (const f of G.figs || []) { if (!f.m.root.visible || !f.m.root.parent) continue; const dv = f.m.torso.getWorldPosition(v3()).add(v3(0, 0.3, 0)).sub(P.eyePos), d = dv.length(), c0 = dv.normalize().dot(_d), q = d * 0.1 + d * Math.sqrt(Math.max(0, 1 - c0 * c0)); if (q < best && c0 > 1 - 0.18 / d) { best = q; G.aimAlly = f; } } } /* people a scene poses by hand: { m, name } */
  hud.ally.textContent = G.aimAlly ? (G.aimAlly.name || (G.allyStyle === 'usmc' ? '미 해병' : '아군')) : G.aimDead ? G.aimDead.name + ' (전사)' : '';
  hud.ally.classList.toggle('dead', !G.aimAlly && !!G.aimDead);
  // waypoint
  if (G.objPos && !G.cut) {
    const s = projectToScreen(G.objPos.clone().add(v3(0, 1.2, 0)));
    const m = 40; const x = clamp(s.x, m, innerWidth - m), y = clamp(s.y, m + 40, innerHeight - m - 60);
    hud.marker.hidden = false; hud.marker.style.transform = `translate(${x}px,${y}px)`;
    setTxt(hud.marker.querySelector('span'), Math.round(G.objPos.distanceTo(P.pos)) + 'm');
  } else hud.marker.hidden = true;
  if (G.tutPos && !G.cut) { const s2 = projectToScreen(G.tutPos.clone().add(v3(0, 0.6, 0))); const m2 = 40; const tm = $('tmark'); tm.hidden = false; tm.style.transform = `translate(${clamp(s2.x, m2, innerWidth - m2)}px,${clamp(s2.y, m2 + 40, innerHeight - m2 - 60)}px)`; setTxt(tm.querySelector('span'), '여기! ' + Math.round(G.tutPos.distanceTo(P.pos)) + 'm'); } else $('tmark').hidden = true;
  { const ms = (G.sqMarks && !G.cut) ? G.sqMarks.filter((a) => a.alive) : []; G.sqEls = G.sqEls || [];
    while (G.sqEls.length < ms.length) { const e = document.createElement('div'); e.className = 'sqm'; e.innerHTML = '<i></i>'; $('hud').appendChild(e); G.sqEls.push(e); }
    G.sqEls.forEach((e, i) => { const a = ms[i]; if (!a) { e.hidden = true; return; } const s3 = projectToScreen(a.pos.clone().add(v3(0, 2.3, 0))); e.hidden = false; e.style.transform = `translate(${clamp(s3.x, 30, innerWidth - 30)}px,${clamp(s3.y, 70, innerHeight - 80)}px)`; }); }
  if (G.navalMark && G.navalMark.t > G.time) { /* show strike marker */ const s = projectToScreen(G.navalMark.pos); hud.strike.hidden = s.behind; hud.strike.style.transform = `translate(${s.x}px,${s.y}px)`; } else hud.strike.hidden = true;
  if (G.timerEnd) { const r = Math.max(0, G.timerEnd - G.time); hud.timer.hidden = false; hud.timer.innerHTML = (G.timerLabel ? `<small>${G.timerLabel}</small>` : '') + (G.timerFmt ? G.timerFmt(r) : `${Math.floor(r / 60)}:${String(Math.floor(r % 60)).padStart(2, '0')}`); } else if (!G.timerText) hud.timer.hidden = true;
  drawMinimap();
}
hud.strike = $('strike');
function drawMinimap() {
  const c = mmx, W = 180, R = 86, scale = G.mmScale || 1.4;
  c.clearRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2);
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
  c.fillStyle = 'rgba(14,17,15,.62)'; c.fillRect(-R, -R, 2 * R, 2 * R);
  const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw);
  const tr = (x, z) => { const dx = x - P.pos.x, dz = z - P.pos.z; return [(dx * cy - dz * sy) * scale, (dx * sy + dz * cy) * scale]; };
  c.fillStyle = 'rgba(160,165,155,.28)';
  for (const col of colsIn(P.pos.x - 160, P.pos.z - 160, P.pos.x + 160, P.pos.z + 160, _mmL, true)) {
    if (col.max.y - col.min.y < 1.6 || col.min.y > P.pos.y + 4) continue;
    const mx = (col.min.x + col.max.x) / 2, mz = (col.min.z + col.max.z) / 2; if (Math.abs(mx - P.pos.x) > 100 || Math.abs(mz - P.pos.z) > 100) continue;
    const pts = [tr(col.min.x, col.min.z), tr(col.max.x, col.min.z), tr(col.max.x, col.max.z), tr(col.min.x, col.max.z)];
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) c.lineTo(pts[i][0], pts[i][1]); c.fill();
  }
  if (G.mmExtra) G.mmExtra(c, tr);
  for (const v of G.vehicles) { if (!v.alive || v.type === 'car') continue; if (v.team === 'enemy' && !(G.time - (v.lastFire || -9) < 4 || v.pos.distanceTo(P.pos) < 40 || G.markAll)) continue; const [x, y] = tr(v.pos.x, v.pos.z); c.fillStyle = v.team === 'enemy' ? '#e0483a' : '#7fc66b'; c.fillRect(x - 4, y - 4, 8, 8); }
  for (const a of G.actors) {
    if (!a.alive) continue; const [x, y] = tr(a.pos.x, a.pos.z);
    if (a.team === 'enemy') { if (!(G.time - a.lastFire < 2.5 || a.pos.distanceTo(P.pos) < 9 || G.markAll || a.marked)) continue; c.fillStyle = '#e0483a'; }
    else if (a.team === 'ally') c.fillStyle = a.hero ? '#c9f0a8' : '#7fc66b'; else c.fillStyle = '#d8d2c0';
    c.beginPath(); c.arc(x, y, a.hero ? 3.4 : 2.6, 0, TAU); c.fill();
  }
  if (G.objPos) { const [x, y] = tr(G.objPos.x, G.objPos.z); const d = Math.hypot(x, y); const k = d > R - 8 ? (R - 8) / d : 1; c.fillStyle = '#f0b43c'; c.beginPath(); const X = x * k, Y = y * k; c.moveTo(X, Y - 6); c.lineTo(X + 5, Y); c.lineTo(X, Y + 6); c.lineTo(X - 5, Y); c.fill(); }
  c.restore();
  c.fillStyle = '#f2efe6'; c.beginPath(); c.moveTo(W / 2, W / 2 - 7); c.lineTo(W / 2 + 5, W / 2 + 5); c.lineTo(W / 2, W / 2 + 2); c.lineTo(W / 2 - 5, W / 2 + 5); c.fill();
  c.strokeStyle = 'rgba(242,239,230,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(W / 2, W / 2, R, 0, TAU); c.stroke();
  // north tick
  const nd = tr(P.pos.x, P.pos.z - 1); const nl = Math.hypot(nd[0], nd[1]) || 1;
  c.fillStyle = '#f0b43c'; c.font = '600 11px "IBM Plex Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', W / 2 + nd[0] / nl * R * 0.84, W / 2 + nd[1] / nl * R * 0.84);
}

/* 유도미사일 boxes: one square per enemy armoured vehicle in range (jvBox), dim when idle, bright and closing in while the seeker
   counts, solid red with LOCK once locked */
function jvHud() {
  const host = $('jvBoxes'); if (!host) return; const pool = jvHud.pool || (jvHud.pool = []); let n = 0;
  if (curId() === 'atgm' && !G.cut && P.alive && G.mode === 'play') for (const v of G.vehicles) { const b = jvBox(v); if (!b) continue;
    let e = pool[n]; if (!e) { e = document.createElement('div'); e.className = 'jvb'; e.appendChild(document.createElement('span')); host.appendChild(e); pool.push(e); } n++;
    const lock = P.lockTgt === v, seek = !lock && P.lockSeek === v && P.lockT > 0, k = seek ? clamp(P.lockT / 1.78, 0, 1) : 0, sh = seek ? 1 + 0.5 * (1 - k) : 1;
    e.style.display = ''; e.style.transform = `translate(${(b.x - (b.w * sh) / 2).toFixed(1)}px,${(b.y - (b.h * sh) / 2).toFixed(1)}px)`; e.style.width = (b.w * sh).toFixed(1) + 'px'; e.style.height = (b.h * sh).toFixed(1) + 'px';
    const cl = lock ? 'jvb lock' : seek ? 'jvb seek' : 'jvb'; if (e.className !== cl) e.className = cl; const tx = lock ? 'LOCK' : seek ? Math.round(b.d) + 'm' : ''; if (e.firstChild.textContent !== tx) e.firstChild.textContent = tx; }
  for (let i = n; i < pool.length; i++) pool[i].style.display = 'none';
}
