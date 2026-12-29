/* ---- 「0시」 1: the noodles, seen from our own stool ----
   The clip (p-ramen.js) runs to where it is told (zTo) and waits there; the steam's clock never stops. The eyes are the clip's, turned towards whatever is being
   looked at (zGaze) and as far as the player turns them with the mouse. */
const ZN = '서한준', ZK = '박도현 중위';
function zSeat(S) {
  const z = ZP, c = z.clip; Object.assign(z, { t: 0, goal: 0, tau: 0, seg: [[0, 0, 0]], mx: 0, my: 0, gw: 0, gk: 0, gy: 0, gp: 0, gaze: null, fv: 50, tok: G.token, sway: 0, run: false });
  z.map = (x) => { let k = z.seg[0]; for (const s of z.seg) if (s[0] <= x) k = s; return k[1] + (k[2] ? x - k[0] : 0); };
  const e = v3(), l = v3(), h = v3(), q = z.D.quaternion, ang = (d) => [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))];
  const mouse = (ev) => { if (G.token !== z.tok || !G.cut || G.paused || !isLocked()) return; const k = 0.0021 * SET.sens * (camera.fov / 70); z.mx -= (ev.movementX || 0) * k; z.my -= (ev.movementY || 0) * k; }; addEventListener('mousemove', mouse); z.unseat = () => removeEventListener('mousemove', mouse);
  z.follow = (dt) => {
    z.tau += dt; const was = z.t; if (z.t < z.goal) { if (!z.run) { z.run = true; z.seg.push([z.tau - dt, z.t, 1]); } z.t = Math.min(z.goal, z.t + dt); foleyRun(c.snd, was || -1, z.t); } if (z.run && z.t >= z.goal) { z.run = false; z.seg.push([z.tau, z.t, 0]); }
    c.at(z.t, { t: z.tau, map: z.map }); c.eye(z.t, e, l); z.D.localToWorld(e); z.D.localToWorld(l);
    const act = z.run && !z.free; if (act) { const k = Math.exp(-1.1 * dt); z.mx *= k; z.my *= k; } let [y, p] = ang(h.subVectors(l, e));
    z.gw = damp(z.gw, z.gaze ? 1 : 0, 2.6, dt); z.gk = damp(z.gk, z.gw, 6, dt); if (z.gaze) { const [a, b] = ang(h.copy(z.gaze()).sub(e)); if (z.gk < 0.02) { z.gy = a; z.gp = b; } z.gy += angDiff(z.gy, a) * Math.min(1, dt * 4); z.gp = damp(z.gp, b, 4, dt); } y += angDiff(y, z.gy) * z.gk; p = lerp(p, z.gp, z.gk);
    z.mx = clamp(z.mx, -1.5, 1.5); z.my = clamp(z.my, -0.6 - p * 0.3, 0.7); y += z.mx; p = clamp(p + z.my, -1.15, 0.75); z.sway += dt; p += Math.sin(z.sway * 1.45) * 0.0032; e.y += Math.sin(z.sway * 1.45 + 0.6) * 0.0016;
    const w = Math.max(z.gk, z.run && !z.free ? 0 : 0.7, Math.min(1, Math.abs(z.mx) * 2)); z.fv = damp(z.fv, lerp(c.fov(z.t) + 4, 54, w), 1.5, dt);
    const C = G.cut; if (!C) return; C.still = true; C.fov = z.fv; C.pos.copy(e); C.look.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)).add(e);
  };
}
const zTo = (S, t) => { ZP.goal = t; return S.until(() => ZP.t >= t - 1e-4); }, zAt = (S, t) => S.until(() => ZP.t >= t), zGaze = (f) => { ZP.gaze = f; };
const zFace = () => ZP.pk.m.head.getWorldPosition(v3()).add(v3(0, 0.05, 0));
/* F, asked for on the picture itself (the usual prompt is hidden under a film's bars) */
function zKey(S, label) {
  const d = document.createElement('div'), tok = G.token; d.className = 'zkey'; d.innerHTML = `<kbd>F</kbd> ${label}`; d.style.cssText = 'position:fixed;left:50%;bottom:19vh;transform:translateX(-50%);z-index:30;font-size:16px;padding:6px 14px;background:rgba(8,10,9,.65);color:#e9ece8;opacity:0;transition:opacity .35s'; d.querySelector('kbd').style.cssText = 'color:var(--amber);border-color:var(--amber);margin-right:6px'; document.body.append(d); requestAnimationFrame(() => { d.style.opacity = 1; });
  let hit = false; const t0 = G.time, key = (e) => { if (e.code === 'KeyF' && !G.paused) hit = true; }; addEventListener('keydown', key); const off = () => { removeEventListener('keydown', key); d.remove(); };
  return new Promise((res) => { G.updaters.push(() => { d.hidden = G.paused; if (G.token !== tok) { off(); return true; } if (hit || (G.testMode && G.time - t0 > 0.6)) { off(); res(); return true; } }); });
}
/* one shell over the village: it climbs, opens, lights the desk through the window; the glass dulls it */
function zShell(S, delay, x, z, top, i, k = 1) {
  const C = [[1, 0.78, 0.38], [1, 0.36, 0.28], [0.5, 0.82, 1], [1, 0.88, 0.66], [0.55, 1, 0.6], [1, 0.55, 0.82]][i % 6]; S.later(delay, () => { const y0 = G.groundAt(x, z) + 3; let t = 0; const T = 1.15 + (i % 3) * 0.12; G.updaters.push((dt) => { t += dt; const u = Math.min(1, t / T), y = y0 + (top - y0) * Math.sin(u * Math.PI / 2); particle({ add: true, x: x + Math.sin(t * 9) * 0.3, y, z, life: 0.55, size: 0.9, size1: 0.2, alpha: 0.9, color: [1, 0.8, 0.5] }); if (u < 1) return; FX.firework(v3(x, y, z), C, 2.5 * k); foleyPlay('firework', 0.42 * k * (ZP.out ? 1.5 : 1), clamp((-z - 33) / -60, -0.6, 0.6), i); (ZP.fl ||= []).push([G.time, C, k]); return true; }); });
}
function zFlash(dt) { const L = ZP.fl || [], K = ZP.sky; let r = 0, g = 0, b = 0; for (let i = L.length - 1; i >= 0; i--) { const a = G.time - L[i][0]; if (a > 2.4) { L.splice(i, 1); continue; } const e = Math.exp(-a * 2.4) * L[i][2]; r += L[i][1][0] * e; g += L[i][1][1] * e; b += L[i][1][2] * e; } const m = Math.max(r, g, b, 1e-3); K.color.setRGB(r / m, g / m, b / m); K.intensity = damp(K.intensity, Math.min(5, m * 3.4), 25, dt); ZP.stove.intensity = 0.7 + 0.14 * moNoise(G.time * 5, 7); }
async function zRamen(S) {
  const z = ZP, k = z.pk, clk = (s) => z.clk.set(s); clk('23:56'); zSeat(S); k.look = () => z.cup0; zGaze(null);
  await S.cut(async () => {
    G.cut.follow = z.follow; z.follow(0); camera.fov = z.fv; camera.updateProjectionMatrix();
    S.later(1.0, () => zSip(S)); await S.wait(3.4); k.look = zEye; zGaze(zFace); await S.wait(0.5);
    k.L = [-0.1, 0.2, -0.42]; zNod(); await S.say(ZK, '물 끓었다.', { dur: 1.5 }); k.L = k.lap.L; await S.wait(0.2);
    await S.say(ZN, '소대장님은 안 드십니까?', { dur: 2 }); k.hz = 0.1; await S.say(ZK, '하나 남은 거다. 너 먹어.', { dur: 2.1 }); k.hz = 0; zGaze(null); await S.wait(0.7);
    await zKey(S, '뚜껑 뜯기'); k.look = () => z.cup0; const a = zTo(S, 8.5); await zAt(S, 2.45); k.look = zEye; k.q = { ...k.q, tx: -0.2 }; S.sayBg(ZK, '…장갑 벗고 해.', { dur: 1.5 }); await zAt(S, 4.9); S.sayBg(ZN, '손 시렵습니다.', { dur: 1.5 }); await zAt(S, 6.2); k.q = { ...k.q, tx: -0.1 }; k.look = () => z.clk0; await a;
    clk('23:57'); await S.say(ZK, '지금 부어. 3분이면 딱 0시다.', { dur: 2.4 }); k.look = () => z.cup0; await zKey(S, '물 붓기'); const b = zTo(S, 20.95); await zAt(S, 13); zSip(S); await zAt(S, 19.7); k.look = zEye; k.hz = 0.12; k.q = { ...k.q, tx: -0.22 }; S.sayBg(ZK, '야. 그거 소대 쌍안경이다.', { dur: 2 }); await b;
    zGaze(zFace); await S.say(ZN, '이게 제일 무겁습니다.', { dur: 1.8 }); k.hz = 0; k.q = { ...k.q, tx: 0.02, hx: 0.1 }; clk('23:58'); await S.wait(1.1); k.look = () => z.win0; k.q = { ...k.q, tx: -0.08, hx: 0 }; await S.wait(0.9);
    await S.say(ZN, '소대장님. 저 전역까지 딱 육백 일 남았습니다.', { dur: 2.8 }); k.look = zEye; await S.wait(0.35); await S.say(ZK, '세지 마. 넘어간다.', { dur: 1.8 }); zSip(S); zGaze(null); z.free = true; await zTo(S, 22.4); z.free = false;
    zGaze(() => z.win0); await S.say(ZN, '지금쯤 종로는 사람으로 꽉 찼을 겁니다.', { dur: 2.6 }); zGaze(zFace); k.look = zEye; clk('23:59'); await S.say(ZK, '내년엔 휴가 써라. 가서 봐.', { dur: 2.2 }); await S.say(ZN, '소대장님은 안 가십니까?', { dur: 1.9 }); k.look = () => z.win0; k.q = { ...k.q, ty: 0.12 }; await S.wait(0.4); await S.say(ZK, '난 여기가 좋다. 조용하고.', { dur: 2.3 }); await S.wait(0.6);
    k.look = () => z.clk0; zGaze(null); z.free = true; zTo(S, 25.6); [[-0.35, -92, -30, 30], [0.35, -104, -52, 38], [0.9, -96, -8, 27], [1.5, -118, -36, 45], [2.0, -98, -20, 36], [2.9, -106, -56, 30], [3.4, -94, -34, 40], [4.6, -112, -4, 34], [5.6, -96, -46, 28], [6.9, -108, -22, 42], [8.4, -94, -54, 32], [10.2, -114, -12, 38], [12.5, -100, -40, 30], [15, -96, -16, 36], [18, -110, -48, 32], [21.5, -98, -28, 40], [26, -106, -10, 30]].forEach(([t, x, zz, h], i) => zShell(S, 0.15 + t, x, zz, h, i, i === 3 || i === 9 ? 1.4 : 1));
    await zAt(S, RMT.zero); clk('00:00'); k.look = () => z.win0; k.q = { ...k.q, tx: -0.02, ty: 0.2 }; zGaze(() => z.fw0); await S.wait(2.6); k.look = zEye; k.q = { ...k.q, tx: -0.12, ty: 0 }; k.R = [0.12, 0.34, -0.42]; zGaze(zFace); await S.wait(0.5); await S.say(ZK, '새해다. 복 많이 받아라, 서한준.', { dur: 2.6 }); k.R = k.lap.R; zNod(); await S.say(ZN, '소대장님도 새해 복 많이 받으십시오.', { dur: 2.5 }); k.look = () => z.win0; zGaze(() => z.fw0); await S.wait(1.6); zGaze(null); k.look = () => z.cup0; await S.say(ZK, '먹어. 불기 전에.', { dur: 1.7 });
    await zKey(S, '젓가락 들기'); z.free = false; const c = zTo(S, RMT.dur); await zAt(S, 29.6); zSip(S); await zAt(S, 37.2); k.look = zEye; k.q = { ...k.q, tx: -0.2 }; await zAt(S, 39.2); S.sayBg(ZK, '천천히 먹어. 안 뺏는다.', { dur: 2.2 }); await c; k.q = { ...k.q, tx: -0.1 }; await S.wait(0.5);
    await zStand(S);
  });
}
const zEye = () => camera.position;
