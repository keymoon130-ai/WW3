/* ---------------- menus ---------------- */
const SCREENS = ['menu', 'campaign', 'settings', 'controls', 'pause', 'intel', 'fail', 'done'];
function hideScreens() { for (const s of SCREENS) $(s).hidden = true; $('ask').hidden = true; document.body.classList.remove('menuOn', 'asking'); }
function showScreen(id) {
  hideScreens(); $(id).hidden = false; document.body.dataset.scr = id; document.body.classList.add('menuOn'); MENU.at = performance.now();
  $(id).querySelectorAll('.in').forEach((e, i) => e.style.setProperty('--i', i)); $(id).querySelectorAll('.big-list button').forEach((b, i) => { b.classList.add('in'); b.style.setProperty('--i', i + 2); });
  if (id === 'menu') menuNextFill(); if (id === 'pause') pauseFill(); if (id === 'settings') settingsOpen();
  if (id === 'fail') $('failKick').textContent = G.mission ? G.mission.title : ''; if (id === 'done') fitTitle($('doneTitle')); if (id === 'campaign') buildCampaignList();
  const L = $(id).querySelector('.big-list'); if (L) listPick(L, MENU.back[id] || 0, true);
}
const MENU = { at: 0, back: {}, ask: null, tab: 0, row: 0, mi: -1, pv: null, pvT: 0 };
let menuStack = [];
function openScreen(id) { menuStack.push(SCREENS.find((s) => !$(s).hidden) || 'menu'); showScreen(id); SFX.ui(); }
function menuBack() { const prev = menuStack.pop() || 'menu'; showScreen(prev); MENU.back = {}; }
function toMenu() {
  G.loading = false; $('loading').hidden = true;
  abortScripts(); ghBare(); eyesOff(); scrFx(); SCR.hud = 0; G.token++; G.mode = 'menu'; stopAllSounds(); G.paused = false; $('hud').hidden = true; document.body.classList.remove('cine'); G.nvg = false; canvas.classList.remove('nvg'); $('nvg').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  buildMenuScene(); menuStack = []; MENU.back = {}; showScreen('menu'); $('fade').style.opacity = 0;
  if (AU.ctx) playMusic('title.mp3');
  if (G.onLeave) { G.onLeave(); G.onLeave = null; } if (G.envReset) { G.envReset(); G.envReset = null; } G.realism = false; if (G.onMenu) G.onMenu();
}
/* long mission names step down in size to stay on one line */
function fitTitle(el) { const n = [...el.textContent].reduce((a, c) => a + (c === ' ' || c === '·' || c === '-' ? 0.45 : 1), 0); el.style.setProperty('--k', Math.min(1, 9.2 / Math.max(1, n)).toFixed(3)); }
/* drafts and test missions (their act says 테스트) are for admin mode (Ctrl+O+P) only: not in the list, not as the next mission */
const isTest = (m) => /테스트/.test(m.act), offered = (m) => !!m && !m.hidden && (!isTest(m) || !!G.admin);
function nextMission() { const i = MISSIONS.findIndex((m) => !m.hidden && !isTest(m) && !progress[m.id]); return i < 0 ? MISSIONS.findIndex((m) => m.id === 'p') : i; }
function menuNextFill() { const m = MISSIONS[nextMission()], any = Object.keys(progress).length > 0; $('btnStart').firstChild.textContent = any ? '이어하기' : '캠페인 시작'; $('menuNext').textContent = m.title; $('menuNextSub').textContent = m.dateText + ', ' + (m.placeShort || m.place); }
function pauseFill() {
  const m = G.mission || {}; $('pauseTitle').textContent = m.title || ''; fitTitle($('pauseTitle')); $('pauseSub').textContent = `${m.dateText || ''}, ${m.place || ''}`;
  const o = $('objText').textContent.trim(); $('pauseObj').textContent = o || '지시를 기다리는 중'; const s = Math.max(0, G.time - (G.saveT || 0));
  $('pauseSave').textContent = (s < 60 ? '방금 저장됨' : `마지막 저장 ${Math.floor(s / 60)}분 전`) + `, 난이도 ${DIFF[SET.diff].name}`;
}

/* ---- the list with the sliding band ---- */
const listItems = (L) => [...L.querySelectorAll('button')].filter((b) => !b.hidden);
function listPick(L, i, quiet) {
  const B = listItems(L); if (!B.length) return; i = (i + B.length) % B.length; const was = B.findIndex((b) => b.classList.contains('sel')); if (was === i && !quiet) return;
  L.querySelectorAll('button').forEach((b) => b.classList.toggle('sel', b === B[i])); L.dataset.i = i; const band = L.querySelector('.band'); if (quiet) band.style.transition = 'none';
  band.style.setProperty('--y', B[i].offsetTop + 'px'); band.style.setProperty('--h', B[i].offsetHeight + 'px'); if (quiet) { void band.offsetWidth; band.style.transition = ''; } else SFX.uiMove();
}
/* anything that throws progress away is asked about once more; the answer that changes nothing is the one already chosen */
function askFirst(q, p, yes, fn) { MENU.ask = fn; $('askQ').textContent = q; $('askP').textContent = p; $('askYes').firstChild.textContent = yes; $('ask').hidden = false; document.body.classList.add('asking'); listPick($('ask').querySelector('.big-list'), 0, true); SFX.ui(); }
function askClose() { $('ask').hidden = true; document.body.classList.remove('asking'); MENU.ask = null; }
/* back to the last checkpoint: inside one long phase (북쪽으로's flight) the last in-phase one, not the phase start */
function retryCp() { const J = G.jumpCp; if (J && J.key === G.missionIdx + ':' + G.phaseI) cpJump(G.missionIdx, G.phaseI, J.j); else startMission(G.missionIdx, G.phaseI, true); }

/* ---- missions ---- */
function buildCampaignList() {
  const box = $('missionList'); box.innerHTML = ''; let act = null; if (MENU.mi < 0 || !offered(MISSIONS[MENU.mi])) MENU.mi = nextMission();
  MISSIONS.forEach((m, i) => {
    if (!offered(m)) return;
    if (m.act !== act) { act = m.act; const h = document.createElement('h3'); h.textContent = m.act; box.appendChild(h); }
    const b = document.createElement('button'); b.className = 'row'; b.dataset.mi = i;
    b.innerHTML = `<span>${m.title}</span><span class="mm">${m.dateShort || ''}${progress[m.id] ? '<span class="ok">완료</span>' : ''}</span>`;
    b.onclick = () => { if (MENU.mi === i) missionGo(); else missionPick(i); }; box.appendChild(b);
  });
  { /* 11c-versions.js: the exhibition is for whoever has finished the campaign, and for admin mode; the whole old game (tools/keep-old.py) stays with admin mode */
    const head = (t) => { const h = document.createElement('h3'); h.textContent = t; box.appendChild(h); }, row = (id, a, c, fn) => { const b = document.createElement('button'); b.className = 'row'; b.id = id; b.innerHTML = `<span>${a}</span><span class="mm">${c}</span>`; b.onclick = fn; box.appendChild(b); };
    if (verOn()) { head('버전 전시'); row('btnVer', '데모 · 이전 · 최신 비교하기', '', () => verOpen((MISSIONS[MENU.mi] || {}).id)); }
    if (G.admin) { head('리메이크 전 게임'); row('btnOld', '리메이크 전 게임 통째로 열기', '12월 28일', () => { SFX.uiOk(); verLeave('before-remake.html'); }); }
  }
  missionPick(MENU.mi, true);
}
function missionPick(i, quiet) {
  const m = MISSIONS[i]; if (!m) return; MENU.mi = i; $('missionList').querySelectorAll('.row').forEach((r) => { const on = +r.dataset.mi === i; r.classList.toggle('sel', on); if (on) r.scrollIntoView({ block: 'nearest' }); });
  const d = $('mInfo'); d.innerHTML = `<div class="m-kick">${m.num}</div><h2>${m.title}</h2><p>${m.desc || ''}</p>
    <dl><dt>일시</dt><dd>${m.dateText}</dd><dt>장소</dt><dd>${m.place}</dd><dt>인물</dt><dd>${m.who}</dd>${m.foeText ? `<dt>적</dt><dd>${m.foeText}</dd>` : ''}</dl><button class="go">작전 시작</button>${verOn() && VERS.some((x) => x.id === m.id) ? '<button class="ver-go">이 미션의 옛 버전 보기</button>' : ''}`;
  fitTitle(d.querySelector('h2')); d.querySelector('.go').onclick = missionGo; const vg = d.querySelector('.ver-go'); if (vg) vg.onclick = () => verOpen(m.id); if (!quiet) SFX.uiMove();
}
function missionGo() { if (!offered(MISSIONS[MENU.mi])) return; SFX.uiOk(); initAudio(); startMission(MENU.mi); }

/* ---- settings ---- */
const pct = (v) => Math.round(v * 100) + '%', ONOFF = [[true, '켜기'], [false, '끄기']];
const GFX_TXT = { auto: '이 컴퓨터가 60프레임을 지키도록 게임이 해상도를 스스로 맞춰요. 화질을 직접 고르면 그 값으로 고정돼요.', low: '그림자와 세밀한 재질을 빼고 가볍게 그려요. 느린 노트북에 맞아요.', medium: '그림자를 가까운 곳에만 넣어요. 높음보다 조금 가벼워요.', high: '그림자와 재질을 모두 넣어요. 해상도가 바뀌지 않아요.', ultra: '음영과 빛 번짐까지 넣은 가장 좋은 화질이에요. 좋은 그래픽카드가 필요해요.' };
const OPTS = [['화면', [
  { k: 'gfx', n: '그래픽', v: [['auto', '자동'], ['low', '낮음'], ['medium', '중간'], ['high', '높음'], ['ultra', '최고']], d: () => GFX_TXT[SET.gfx] + (gfxWaits() ? ' 그림자와 재질은 다음에 미션을 불러올 때 바뀌어요.' : ''), pv: 'scene', stat: true, f: () => gfxSet(SET.gfx) },
  { k: 'bright', n: '밝기', r: [0.6, 1.6, 0.05], t: pct, d: '화면 전체의 밝기예요. 밤 미션이 너무 어두우면 올리세요.', pv: 'scene', f: () => { renderer.toneMappingExposure = (G.env.exposure || 1) * 1.12 * (G.nvg ? 2 : 1) * SET.bright; } },
  { k: 'fov', n: '기본 시야각', r: [60, 95, 1], t: (v) => v + '°', d: '한눈에 보이는 넓이예요. 넓히면 옆이 더 보이고, 멀리 있는 것은 작아져요.', pv: 'scene', f: () => { if (!G.cut) { camera.fov = SET.fov; camera.updateProjectionMatrix(); updateParticleScale(); } } },
  { k: 'sparks', n: '총격 불꽃 효과', v: ONOFF, d: '총구 불꽃과 총알이 튀는 불똥이에요. 끄면 눈이 편하고 조금 가벼워요.', pv: 'scene' },
  { k: 'fps', n: '프레임 표시', v: ONOFF, d: '플레이 중 오른쪽 위에 초당 프레임 수와 해상도를 작게 보여 줘요.', pv: 'scene', stat: true, f: () => {} }]],
['소리', [
  { k: 'vol', n: '효과음', r: [0, 1, 0.05], t: pct, d: '총소리, 폭발, 대사와 무전의 크기예요.', pv: 'level', f: setVolumes },
  { k: 'music', n: '음악', r: [0, 1, 0.05], t: pct, d: '배경 음악의 크기예요.', pv: 'level', f: setVolumes }]],
['조작', [
  { k: 'sens', n: '마우스 감도', r: [0.2, 3, 0.05], t: (v) => v.toFixed(2), d: '마우스를 움직일 때 시야가 도는 빠르기예요. 정조준하면 배율에 맞춰 저절로 느려져요.' },
  { k: 'adsToggle', n: '정조준 방식', v: [[true, '토글'], [false, '누르고 있기']], d: () => SET.adsToggle ? '마우스 오른쪽 버튼을 한 번 누르면 조준하고, 다시 누르면 풀려요.' : '마우스 오른쪽 버튼을 누르고 있는 동안만 조준해요.' },
  { k: 'xhair', n: '조준선 크기', r: [0, 1, 0.05], t: (v) => (v <= 0.01 ? '끔' : v.toFixed(2)), d: '화면 가운데 조준선의 크기예요. 0으로 내리면 꺼져요.', pv: 'xh' },
  { k: 'xdot', n: '조준선 가운데 점', v: ONOFF, d: '조준선 한가운데의 작은 점이에요.', pv: 'xh' },
  { k: 'rdot', n: '도트사이트 점 크기', r: [0, 1, 0.05], t: (v) => v.toFixed(2), d: '정조준할 때 조준경 안에 보이는 빨간 점의 크기예요.', pv: 'ring', f: () => { if (VM.dot) VM.dot.scale.setScalar((0.25 + 1.25 * SET.rdot) * (VM.dotK || 1)); } }]],
['게임', [
  { k: 'diff', n: '난이도', v: DIFF.map((d, i) => [i, d.name]), d: () => ['적이 덜 정확하고, 맞아도 덜 아파요. 이야기를 편하게 즐길 때 골라요.', '기본 난이도예요.', '적이 더 정확하고, 몇 발만 맞아도 쓰러져요.'][SET.diff] }]]];
const optDef = { sens: 1, vol: 0.8, music: 0.5, gfx: 'auto', fov: 75, diff: 1, adsToggle: true, xhair: 0.5, xdot: true, rdot: 0.3, sparks: true, bright: 1, fps: false };
const optCur = () => OPTS[MENU.tab][1][MENU.row];
function settingsOpen() {
  const T = $('setTabs'); if (!T.children.length) { T.innerHTML = OPTS.map((o) => `<button>${o[0]}</button>`).join('') + '<i></i>'; T.querySelectorAll('button').forEach((b, i) => (b.onclick = () => tabPick(i))); }
  tabPick(MENU.tab, true);
}
function tabPick(t, quiet) {
  const n = OPTS.length; if (!quiet && t === MENU.tab) return; MENU.tab = (t + n) % n; MENU.row = 0; const T = $('setTabs'), B = [...T.querySelectorAll('button')];
  B.forEach((b, i) => b.classList.toggle('on', i === MENU.tab)); T.lastChild.style.setProperty('--x', B[MENU.tab].offsetLeft + 'px'); T.lastChild.style.setProperty('--w', B[MENU.tab].offsetWidth / 100);
  const box = $('setRows'); box.innerHTML = '';
  OPTS[MENU.tab][1].forEach((o, i) => { const r = document.createElement('div'); r.className = 'row in'; r.style.setProperty('--i', i); r.innerHTML = `<span>${o.n}</span>`; r.onpointerenter = () => rowPick(i);
    if (o.v) { const s = document.createElement('div'); s.className = 'seg'; for (const [v, t2] of o.v) { const b = document.createElement('button'); b.textContent = t2; b.tabIndex = -1; b.onclick = () => { rowPick(i, true); optSet(o, v); }; s.appendChild(b); } r.appendChild(s); }
    else { const s = document.createElement('div'); s.className = 'rng'; s.innerHTML = `<input type="range" tabindex="-1" aria-label="${o.n}" min="${o.r[0]}" max="${o.r[1]}" step="${o.r[2]}"><output></output>`; const e = s.firstChild; e.oninput = () => { rowPick(i, true); optSet(o, +e.value, true); }; e.onchange = () => e.blur(); r.appendChild(s); }
    box.appendChild(r); optShow(o, i); });
  rowPick(0, true, true); if (!quiet) SFX.ui();
}
function optShow(o, i) { const r = $('setRows').children[i]; if (!r) return; const v = SET[o.k]; if (o.v) r.querySelectorAll('.seg button').forEach((b, j) => b.classList.toggle('on', o.v[j][0] === v)); else { const e = r.querySelector('input'); e.value = v; e.style.setProperty('--p', ((v - o.r[0]) / (o.r[1] - o.r[0]) * 100).toFixed(1) + '%'); r.querySelector('output').textContent = o.t(v); } }
function rowPick(i, quiet, force) {
  const n = OPTS[MENU.tab][1].length; i = (i + n) % n; if (i === MENU.row && !force) return; MENU.row = i; [...$('setRows').children].forEach((r, j) => r.classList.toggle('sel', j === i)); if (!quiet) SFX.uiMove(); sideFill(); }
function sideFill() {
  const o = optCur(), S = $('setSide'); MENU.pv = null; let h = '';
  if (o.pv === 'level') h = '<div class="pv"><div class="lev">' + Array.from({ length: 20 }, (_, i) => `<i style="height:${16 + i * 3.1}%"></i>`).join('') + '</div></div>';
  else if (o.pv) h = `<div class="pv"><canvas width="640" height="344"></canvas>${o.pv === 'xh' ? '<div class="xh"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><i class="d"></i></div>' : o.pv === 'ring' ? '<div class="ring"><i></i></div>' : ''}</div>`;
  const cur = o.k === 'gfx' ? o.v.find((v) => v[0] === SET.gfx)[1] : o.n;
  S.innerHTML = `${h}<h2>${cur}</h2><p></p>` + (o.stat ? '<div class="stat"><div><b id="stFps"></b><span>지금 프레임</span></div><div><b id="stRes"></b><span>지금 해상도</span></div></div>' : '');
  MENU.pv = S.querySelector('.pv canvas'); MENU.pvT = 0; sideTick();
}
function sideTick() {
  const o = optCur(), S = $('setSide'), v = SET[o.k]; S.querySelector('p').textContent = typeof o.d === 'function' ? o.d() : o.d; if (o.k === 'gfx') S.querySelector('h2').textContent = o.v.find((x) => x[0] === v)[1];
  if (o.pv === 'level') S.querySelectorAll('.lev i').forEach((e, i) => e.classList.toggle('on', i < Math.round(v * 20)));
  if (o.pv === 'xh') { const x = S.querySelector('.xh'), k = SET.xhair; x.style.visibility = k <= 0.01 ? 'hidden' : ''; x.style.setProperty('--s', 1.5 + 4 * k + 'px'); x.style.setProperty('--L', 2 + 8 * k + 'px'); x.style.setProperty('--T', 1 + k + 'px'); x.querySelector('.d').hidden = !SET.xdot; }
  if (o.pv === 'ring') S.querySelector('.ring i').style.transform = `scale(${0.25 + 1.25 * v})`;
  statTick();
}
function statTick() { const a = $('stFps'); if (a) { a.textContent = Math.round(fpsEl.v); $('stRes').textContent = `${renderer.domElement.width} × ${renderer.domElement.height}`; } }
function optSet(o, v, slide) { if (SET[o.k] === v) return; SET[o.k] = v; store.set('tumen_set', SET); if (o.f) o.f(); optShow(o, OPTS[MENU.tab][1].indexOf(o)); if (o === optCur()) sideTick(); if (!slide) SFX.ui(); else if (o.k === 'vol' && performance.now() - (MENU.vt || 0) > 160) { MENU.vt = performance.now(); SFX.uiOk(); } }
function optStep(d) { const o = optCur(); if (o.v) { const j = o.v.findIndex((x) => x[0] === SET[o.k]), n = clamp(j + d, 0, o.v.length - 1); optSet(o, o.v[n][0]); } else optSet(o, clamp(Math.round((SET[o.k] + d * o.r[2]) / o.r[2]) * o.r[2], o.r[0], o.r[1]), true); }
/* called by the main loop right after a frame is drawn: the picture beside the settings is the game itself, as it is now */
function menuPreview(now) { if (!MENU.pv || $('settings').hidden || now - MENU.pvT < 100) return; MENU.pvT = now; const c = MENU.pv, W = canvas.width, H = canvas.height, h = Math.min(H, W * c.height / c.width), w = h * c.width / c.height; try { c.getContext('2d').drawImage(canvas, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height); } catch (e) {} statTick(); }

/* ---- keys: every screen can be worked without the mouse ---- */
function menuAct(a) {
  const id = SCREENS.find((s) => !$(s).hidden);
  if (a === 'back') { if (!$('ask').hidden) { askClose(); SFX.ui(); } else if (id === 'pause') resume(); else if (['campaign', 'settings', 'controls', 'intel', 'museum'].includes(id)) { SFX.ui(); menuBack(); } }
  else if (a === 'next') tabPick(MENU.tab + 1); else if (a === 'def') { const o = optCur(); optSet(o, optDef[o.k]); } else if (a === 'ok') missionGo();
}
addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('menuOn') || e.ctrlKey || e.altKey || e.metaKey || /^F\d/.test(e.code) || G.cpPanel || WS.open || ($('hgMenu') && !$('hgMenu').hidden) || !$('news').hidden || !$('loading').hidden) return;
  const id = SCREENS.find((s) => !$(s).hidden), up = e.code === 'ArrowUp' || e.code === 'KeyW', dn = e.code === 'ArrowDown' || e.code === 'KeyS', lf = e.code === 'ArrowLeft' || e.code === 'KeyA', rt = e.code === 'ArrowRight' || e.code === 'KeyD', ok = e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space';
  if (!(up || dn || lf || rt || ok || ['Escape', 'KeyQ', 'KeyE', 'KeyR', 'Tab'].includes(e.code))) return; e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape') { if (!e.repeat && performance.now() - MENU.at > 250) menuAct('back'); return; } /* the Esc that opened the pause does not also close it */
  const L = (!$('ask').hidden ? $('ask') : $(id)).querySelector('.big-list');
  if (L) { const i = +(L.dataset.i || 0); if (up || dn) listPick(L, i + (up ? -1 : 1)); else if (ok && !e.repeat) { const b = listItems(L)[i]; if (b) b.click(); } return; }
  if (id === 'settings') { if (up || dn) rowPick(MENU.row + (up ? -1 : 1)); else if (lf || rt) optStep(lf ? -1 : 1); else if (e.code === 'KeyQ') tabPick(MENU.tab - 1); else if (e.code === 'KeyE' || e.code === 'Tab') tabPick(MENU.tab + 1); else if (e.code === 'KeyR') menuAct('def'); }
  else if (id === 'campaign') { if (up || dn) { const R = [...$('missionList').querySelectorAll('.row')].map((r) => +r.dataset.mi), i = R.indexOf(MENU.mi); missionPick(R[clamp(i + (up ? -1 : 1), 0, R.length - 1)]); } else if (ok && !e.repeat) missionGo(); }
  else if (id === 'museum') { if ((lf || rt || e.code === 'KeyQ' || e.code === 'KeyE') && !e.repeat) verStep(lf || e.code === 'KeyQ' ? -1 : 1); }
  else if (id === 'intel' && (up || dn)) $('intelBody').scrollBy({ top: up ? -140 : 140, behavior: 'smooth' });
}, true);
function bindMenus() {
  document.querySelectorAll('.big-list').forEach((L) => L.querySelectorAll('button').forEach((b) => { b.tabIndex = -1; b.addEventListener('pointermove', () => listPick(L, listItems(L).indexOf(b))); }));
  document.querySelectorAll('[data-act]').forEach((b) => { b.tabIndex = -1; b.onclick = () => menuAct(b.dataset.act); });
  $('btnStart').onclick = () => { initAudio(); SFX.uiOk(); startMission(nextMission()); };
  $('btnMissions').onclick = () => { initAudio(); MENU.back.menu = 1; MENU.mi = -1; openScreen('campaign'); };
  $('btnSettings').onclick = () => { initAudio(); MENU.back.menu = 2; openScreen('settings'); };
  $('btnControls').onclick = () => { initAudio(); MENU.back.menu = 3; openScreen('controls'); };
  $('btnResume').onclick = () => resume();
  $('btnRestartCp').onclick = () => retryCp();
  $('btnIntel').onclick = () => { MENU.back.pause = 2; renderIntel(); openScreen('intel'); };
  $('btnPauseSettings').onclick = () => { MENU.back.pause = 3; openScreen('settings'); };
  const again = () => askFirst('미션을 처음부터 다시 할까요?', '이 미션에서 지금까지 진행한 구간이 사라져요.', '처음부터 다시', () => startMission(G.missionIdx, 0)), quit = () => askFirst('메인 메뉴로 나갈까요?', '다음에 이 미션을 시작하면 처음부터 하게 돼요.', '메인 메뉴로', toMenu);
  $('btnRestart').onclick = again; $('btnRetryStart').onclick = again; $('btnQuit').onclick = quit; $('btnFailQuit').onclick = quit;
  $('btnRetry').onclick = () => retryCp();
  $('btnNext').onclick = () => startMission(G.missionIdx + 1);
  $('btnDoneMenu').onclick = () => toMenu();
  $('verL').onclick = () => verStep(-1); $('verR').onclick = () => verStep(1);
  $('askNo').onclick = () => { askClose(); SFX.ui(); }; $('askYes').onclick = () => { const f = MENU.ask; askClose(); if (f) f(); };
  $('btnReset').onclick = () => askFirst('미션 기록을 지울까요?', '완료 표시가 모두 사라지고 프롤로그부터 시작해요. 되돌릴 수 없어요.', '기록 지우기', () => { progress = {}; store.set('tumen_prog', progress); MENU.mi = -1; buildCampaignList(); });
  addEventListener('resize', () => { const id = SCREENS.find((s) => !$(s).hidden); if (!id) return; const L = $(id).querySelector('.big-list'); if (L) listPick(L, +(L.dataset.i || 0), true); if (id === 'settings') { const r = MENU.row; tabPick(MENU.tab, true); rowPick(r, true); } });
  showScreen('menu');
}

/* ---------------- menu backdrop scene ---------------- */
function buildMenuScene() {
  newWorld();
  applyEnv({ sky: [0x05080d, 0x141a24, 0x1a1e24], glow: 0x5a2a10, glowDir: [0.2, 0.05, -1], fog: 0x131820, fogD: 0.011, hemi: [0x6a7a90, 0x101010, 0.35], sun: [0x8090b0, 0.35], sunDir: [-0.3, 1, -0.4], stars: true, snow: 0.6, exposure: 1.05 });
  G.groundAt = (x, z) => { const r = z < -20 && z > -70 ? -1.2 * smooth(clamp((-20 - z) / 6, 0, 1)) * smooth(clamp((z + 70) / 6, 0, 1)) : 0; return r + (z > -18 ? Math.sin(x * 0.05) * 0.4 : 0); };
  buildTerrain(500, 120, 'snow', 8);
  addMesh(new THREE.PlaneGeometry(500, 46).rotateX(-Math.PI / 2), mat('ice', { map: 'ice', rough: 0.3, metal: 0.1 }), 0, -0.95, -45, { cast: false });
  buildMountains(600, 30);
  guardPost(-6, -12);
  sandbags(4, -15, 6, 0.1); sandbags(10, -14, 5, -0.3);
  wire(-30, -18, 30, -18);
  for (let i = 0; i < 18; i++) pine(rand(-80, 80), rand(5, 60), rand(0.8, 1.4));
  for (let i = 0; i < 14; i++) pine(rand(-160, 160), rand(-130, -85), rand(1, 1.6));
  for (let i = 0; i < 4; i++) addEmitter(v3(rand(-140, 140), 0, rand(-140, -100)), 'fire', 3, 12);
  for (let i = 0; i < 4; i++) addEmitter(v3(rand(-140, 140), 4, rand(-140, -100)), 'smoke', 3, 1.5);
  mergeStatic();
  G.menuT = 0;
}
function menuTick(dt) {
  G.menuT += dt; const t = G.menuT * 0.03;
  camera.position.set(Math.sin(t) * 6 + 2, 2.4, 6 + Math.cos(t) * 2);
  camera.lookAt(Math.sin(t * 0.7) * 20, 1.5, -90);
  if (camera.fov !== SET.fov) { camera.fov = SET.fov; camera.updateProjectionMatrix(); updateParticleScale(); }
  if (Math.random() < dt * 0.5) { const p = v3(rand(-200, 200), rand(2, 30), rand(-260, -160)); for (let i = 0; i < 3; i++) particle({ add: true, x: p.x, y: p.y, z: p.z, life: 0.25, size: rand(15, 35), alpha: 0.7, color: [1, 0.6, 0.3] }); flashLight(p, 0xff9040, 40, 200, 0.3); if (AU.ctx) SFX.boomFar(p); }
  updateParticles(dt); updateEmitters(dt); updateSnow(dt); updateLights(dt);
}

/* ---------------- ambient battle ---------------- */
function ambientBattle(dt) { if (truceOn()) return;
  const E = G.env;
  if (E.flashes && Math.random() < dt * E.flashes) {
    const a = rand(0, TAU); const p = E.flashDir ? v3(P.pos.x + E.flashDir[0] * rand(200, 400) + rand(-150, 150), rand(0, 20), P.pos.z + E.flashDir[1] * rand(200, 400) + rand(-150, 150)) : v3(P.pos.x + Math.cos(a) * rand(250, 500), rand(0, 20), P.pos.z + Math.sin(a) * rand(250, 500));
    if (!BZ.list.some((h) => h.on && h.tok === G.token && p.distanceTo(bzW(h, 0, -150)) < 200)) { /* the battle zone itself already fills that part */
    for (let i = 0; i < 3; i++) particle({ add: true, x: p.x, y: p.y + 5, z: p.z, life: 0.3, size: rand(20, 40), alpha: 0.8, color: [1, 0.6, 0.3] });
    SFX.boomFar(p); }
  }
  // the whole front is fighting: distant bursts from every direction, mid-range fire, tracers in the sky
  const bat = (E.battle || 0) * 2.6 * (G.cut ? 0.6 : 1);
  if (bat && Math.random() < dt * bat) {
    const a = rand(0, TAU); const far = Math.random() < 0.6; const p = v3(P.pos.x + Math.cos(a) * (far ? rand(150, 380) : rand(70, 140)), 2, P.pos.z + Math.sin(a) * (far ? rand(150, 380) : rand(70, 140)));
    const mg = Math.random() < 0.35, n = mg ? randi(8, 20) : randi(3, 10), gap = mg ? rand(0.07, 0.1) : rand(0.1, 0.25);
    for (let i = 0; i < n; i++) setGameTimeout(() => SFX.shot(mg ? 'mg' : Math.random() < 0.5 ? 'enemy' : 'rifle', p), i * gap + rand(0, 0.03));
    if (!far && Math.random() < 0.5 && !G.cut) { const to = v3(P.pos.x + Math.cos(a + rand(1, 2)) * rand(60, 160), rand(8, 40), P.pos.z + Math.sin(a + rand(1, 2)) * rand(60, 160)); for (let i = 0; i < Math.min(n, 6); i++) setGameTimeout(() => tracer(p.clone().add(v3(0, rand(0, 3), 0)), to.clone().add(v3(rand(-8, 8), rand(-4, 4), rand(-8, 8))), Math.random() < 0.5 ? [1, 0.45, 0.3] : [0.5, 1, 0.5], 280), i * gap); }
  }
  if (bat && Math.random() < dt * bat * 0.15) { const a = rand(0, TAU); SFX.boomFar(v3(P.pos.x + Math.cos(a) * rand(200, 500), 0, P.pos.z + Math.sin(a) * rand(200, 500))); }
}
