/* ---------------- 에필로그: the phone in our own hand ----------------
   (2026-12-19 user: "the text and the video letter should be us looking at the phone, first person — in subtitles it moves no one")
   The phone comes up out of the pocket in the right hand after it buzzes, lock screen and the message on it; the left forefinger
   taps it open, the reply is typed out letter by letter and sent; then the video message: tapped open, it plays on the phone —
   Ethan Cole filming himself somewhere warm with string lights, raising a hand. The video is a small scene of its own drawn into
   a texture each frame while it plays. Everything sits in the viewmodel scene (hands mode 'phone'), so the world and the
   fireworks go on behind it. */
const EPF = '"Malgun Gothic","Apple SD Gothic Neo","Nanum Gothic",sans-serif';
function epPhone(S) {
  const W = 512, H = 1080, SW = 0.0682, SH = SW * H / W; /* the screen, in metres */
  const g = new THREE.Group(); HANDS.g.add(g); g.visible = false;
  const body = mat('epPhoneB', { color: 0x1c1d20, rough: 0.35, metal: 0.5 });
  mk(g, boxGeo(SW + 0.0052, SH + 0.006, 0.0082), body, 0, 0, 0);
  mk(g, boxGeo(SW + 0.0012, SH + 0.0016, 0.0004), basicMat('epPhoneG', 0x050506), 0, 0, 0.0042); /* the black glass round the screen */
  mk(g, boxGeo(0.0012, 0.012, 0.0022), body, SW / 2 + 0.0031, 0.03, 0); mk(g, boxGeo(0.0012, 0.02, 0.0022), body, -SW / 2 - 0.0031, 0.035, 0); /* the side keys */
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true })); scr.position.z = 0.0049; scr.renderOrder = 2; g.add(scr); /* see-through where the canvas is clear: the video shows under the UI */
  /* the video: its own little room, drawn into a texture under the screen's UI while it plays */
  const rt = new THREE.WebGLRenderTarget(288, 608, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.colorSpace = THREE.SRGBColorSpace; /* mipmapped: small on screen it would shimmer */
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })); vid.position.z = 0.0047; /* clear of the glass's face at 0.0044 (they fought: a hatch of stripes) */ vid.renderOrder = 1; vid.visible = false; g.add(vid);
  const vs = new THREE.Scene(); vs.background = new THREE.Color(0x1a1410);
  vs.add(new THREE.HemisphereLight(0xffe0c0, 0x2a1c14, 1.6)); const key = new THREE.PointLight(0xffc890, 6, 5, 1.2); key.position.set(-0.5, 1.9, -0.9); vs.add(key);
  const rim = new THREE.PointLight(0x7aa0ff, 3, 4, 1.2); rim.position.set(0.8, 2.1, 0.8); vs.add(rim);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.95 })); wall.position.set(0, 1.5, 1.3); wall.rotation.y = Math.PI; vs.add(wall);
  { const bc = document.createElement('canvas'); bc.width = 512; bc.height = 96; const x = bc.getContext('2d'); x.fillStyle = '#c8a24a'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#7a1e1e'; x.font = 'bold 56px ' + EPF; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HAPPY NEW YEAR', 256, 50);
    const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.28), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 })); ban.position.set(0.15, 2.18, 1.28); ban.rotation.set(0, Math.PI, 0.04); vs.add(ban); }
  for (let i = 0; i < 26; i++) { const x = -1.4 + i * 0.12, y = 2.0 + 0.16 * Math.sin(i * 0.55) - 0.05 * (i % 2); const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: [0xffd27a, 0xff8a5a, 0x9ad0ff, 0xb8ff9a][i % 4], toneMapped: false })); b.position.set(x, y, 1.25); vs.add(b); }
  { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ color: 0x0c1830 })); win.position.set(-0.85, 1.55, 1.27); win.rotation.y = Math.PI; vs.add(win);
    for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0xffc060 })); d.position.set(-0.85 + rand(-0.3, 0.3), 1.2 + rand(0, 0.3), 1.26); d.rotation.y = Math.PI; vs.add(d); } }
  const eth = makeSoldierMesh('usmc', { face: faceOf('에단 콜'), unarmed: true }); vs.add(eth.root); eth.root.position.set(0, 0, 0); eth.root.rotation.y = 0;
  const vcam = new THREE.PerspectiveCamera(60, 288 / 608, 0.05, 20); vs.add(vcam);
  /* the screen's states, drawn on the canvas */
  const F = { g, k: 0, pos: v3(0.03, -0.42, -0.3), rot: new THREE.Euler(-0.9, 0.1, 0.12), grip: v3(), gripR: v3(), tap: null, tapR: v3(), state: 'off', typed: '', sent: false, banner: null, bannerK: 0, vt: -1, kh: -1 };
  const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const wrap = (t, x, y, mw, lh) => { let line = '', yy = y; for (const ch of t) { if (c.measureText(line + ch).width > mw) { c.fillText(line, x, yy); line = ch; yy += lh; } else line += ch; } c.fillText(line, x, yy); return yy; };
  const status = (dark) => { c.fillStyle = dark ? '#111' : '#fff'; c.font = '600 30px ' + EPF; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('12:01', 40, 42); c.textAlign = 'right'; c.fillText('LTE', 400, 42); rr(420, 30, 50, 24, 6); c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.stroke(); c.fillRect(425, 35, 34, 14); };
  const MSG = '한준아, 새해 복 많이 받아. 불꽃놀이 같이 못 봐서 아쉽다.', REPLY = '내년엔 꼭 같이 봐요, 어머니.';
  function draw() {
    c.clearRect(0, 0, W, H);
    if (F.state === 'lock') {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1a33'); gr.addColorStop(0.6, '#241433'); gr.addColorStop(1, '#3a1c2a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.2 + (i * 37 % 10) / 20) + ')'; c.fillRect((i * 97) % W, (i * 53) % 420, 2, 2); }
      status(false); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '300 150px ' + EPF; c.fillText('12:01', W / 2, 250); c.font = '500 32px ' + EPF; c.fillText('1월 1일 토요일', W / 2, 140);
      c.save(); c.globalAlpha = Math.min(1, F.bannerK); rr(28, 380, W - 56, 210, 26); c.fillStyle = 'rgba(245,245,248,0.92)'; c.fill();
      rr(52, 404, 52, 52, 14); c.fillStyle = '#3ac25a'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(78, 428, 16, 13, 0, 0, 7); c.fill();
      c.fillStyle = '#555'; c.textAlign = 'left'; c.font = '500 26px ' + EPF; c.fillText('메시지', 118, 431); c.textAlign = 'right'; c.fillText('지금', W - 52, 431);
      c.textAlign = 'left'; c.fillStyle = '#111'; c.font = 'bold 32px ' + EPF; c.fillText('어머니', 56, 490); c.font = '28px ' + EPF; c.fillStyle = '#222'; wrap(MSG, 56, 534, W - 112, 38); c.restore();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.font = '26px ' + EPF; c.textAlign = 'center'; c.fillText('위로 밀어서 열기', W / 2, H - 70); rr(W / 2 - 70, H - 30, 140, 8, 4); c.fill();
    } else if (F.state === 'chat') {
      c.fillStyle = '#b9cbdc'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, W, 150); status(true);
      c.fillStyle = '#111'; c.font = 'bold 34px ' + EPF; c.textAlign = 'center'; c.fillText('어머니', W / 2, 112); c.textAlign = 'left'; c.font = '44px ' + EPF; c.fillText('‹', 26, 110);
      c.fillStyle = 'rgba(0,0,0,0.18)'; rr(W / 2 - 110, 176, 220, 40, 20); c.fill(); c.fillStyle = '#fff'; c.font = '22px ' + EPF; c.textAlign = 'center'; c.fillText('2033년 1월 1일 토요일', W / 2, 197);
      c.fillStyle = '#e8b0a0'; c.beginPath(); c.arc(64, 274, 30, 0, 7); c.fill(); c.fillStyle = '#7a4a3a'; c.font = 'bold 26px ' + EPF; c.fillText('엄', 64, 276);
      c.textAlign = 'left'; c.fillStyle = '#222'; c.font = '24px ' + EPF; c.fillText('어머니', 108, 254);
      c.font = '30px ' + EPF; rr(106, 272, 330, 140, 22); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; wrap(MSG, 128, 312, 290, 42);
      c.fillStyle = '#556'; c.font = '20px ' + EPF; c.fillText('오전 12:00', 444, 404);
      if (F.sent) { c.font = '30px ' + EPF; const w = Math.min(330, c.measureText(REPLY).width) + 44; const lines = c.measureText(REPLY).width > 290 ? 2 : 1; const bh = 30 + lines * 42; rr(W - 28 - w, 446, w, bh, 22); c.fillStyle = '#ffe27a'; c.fill(); c.fillStyle = '#111'; wrap(REPLY, W - 28 - w + 22, 486, w - 44, 42);
        c.fillStyle = '#556'; c.font = '20px ' + EPF; c.textAlign = 'right'; c.fillText('오전 12:01', W - 36 - w, 440 + bh); if (F.read) { c.fillStyle = '#c9a400'; c.fillText(' ', W - 36 - w, 416 + bh); } else { c.fillStyle = '#d4a800'; c.fillText('1', W - 36 - w, 416 + bh); } c.textAlign = 'left'; }
      /* the input bar and, while typing, the keyboard */
      const kb = F.kbd ? 360 : 0; c.fillStyle = '#fff'; c.fillRect(0, H - 110 - kb, W, 110); rr(24, H - 92 - kb, W - 130, 74, 37); c.fillStyle = '#f0f1f3'; c.fill();
      c.fillStyle = F.typed ? '#111' : '#999'; c.font = '28px ' + EPF; c.textBaseline = 'middle'; let tt = F.typed || '메시지 입력'; while (c.measureText(tt).width > W - 180) tt = tt.slice(1); c.fillText(tt + (F.typed && (G.time * 2 | 0) % 2 ? '|' : ''), 48, H - 55 - kb);
      c.beginPath(); c.arc(W - 56, H - 55 - kb, 32, 0, 7); c.fillStyle = F.typed ? '#ffd23a' : '#ddd'; c.fill(); c.fillStyle = '#333'; c.beginPath(); c.moveTo(W - 68, H - 70 - kb); c.lineTo(W - 40, H - 55 - kb); c.lineTo(W - 68, H - 40 - kb); c.fill();
      if (kb) { c.fillStyle = '#d4d7dc'; c.fillRect(0, H - kb, W, kb); const rows = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ']; c.font = '30px ' + EPF; c.textAlign = 'center';
        rows.forEach((r, ri) => { const n = r.length, kw = 46, x0 = (W - n * kw) / 2; for (let i = 0; i < n; i++) { const on = F.kh === ri * 10 + i; rr(x0 + i * kw + 3, H - kb + 16 + ri * 80, kw - 6, 66, 8); c.fillStyle = on ? '#9aa3ad' : '#fff'; c.fill(); c.fillStyle = '#111'; c.fillText(r[i], x0 + i * kw + kw / 2, H - kb + 50 + ri * 80); } });
        rr(120, H - 100, W - 240, 66, 8); c.fillStyle = F.kh === 99 ? '#9aa3ad' : '#fff'; c.fill(); c.fillStyle = '#555'; c.font = '24px ' + EPF; c.fillText('스페이스', W / 2, H - 66); c.textAlign = 'left'; }
      c.textBaseline = 'alphabetic';
    } else if (F.state === 'video') {
      /* the UI over the picture: a dark top with the name, the progress bar below */
      const gr = c.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, 'rgba(0,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, 220); status(false);
      c.fillStyle = '#fff'; c.font = 'bold 32px ' + EPF; c.textAlign = 'left'; c.fillText('Ethan Cole', 96, 128); c.font = '22px ' + EPF; c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillText('영상 메시지 · 방금', 96, 162); c.font = '44px ' + EPF; c.fillStyle = '#fff'; c.fillText('‹', 30, 140);
      const D = 7, k = clamp(F.vt / D, 0, 1); const g2 = c.createLinearGradient(0, H - 200, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g2; c.fillRect(0, H - 200, W, 200);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(40, H - 90, W - 80, 6); c.fillStyle = '#fff'; c.fillRect(40, H - 90, (W - 80) * k, 6); c.beginPath(); c.arc(40 + (W - 80) * k, H - 87, 11, 0, 7); c.fill();
      c.font = '22px ' + EPF; c.fillText('0:0' + Math.floor(F.vt < 0 ? 0 : Math.min(D, F.vt)), 40, H - 50); c.textAlign = 'right'; c.fillText('0:07', W - 40, H - 50); c.textAlign = 'left';
    }
    if (F.banner && F.state !== 'lock') { /* a notification dropping in over whatever is open */
      const y = -200 + 230 * smooth(Math.min(1, F.bannerK)); c.save(); rr(20, y, W - 40, 180, 26); c.fillStyle = 'rgba(250,250,252,0.97)'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; c.fill(); c.restore();
      rr(44, y + 26, 52, 52, 14); c.fillStyle = '#3a7bff'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(62, y + 38); c.lineTo(84, y + 52); c.lineTo(62, y + 66); c.fill();
      c.fillStyle = '#555'; c.font = '500 24px ' + EPF; c.textAlign = 'left'; c.fillText('영상 메시지', 110, y + 58); c.textAlign = 'right'; c.fillText('지금', W - 44, y + 58); c.textAlign = 'left';
      c.fillStyle = '#111'; c.font = 'bold 30px ' + EPF; c.fillText(F.banner[0], 48, y + 116); c.fillStyle = '#333'; c.font = '26px ' + EPF; c.fillText(F.banner[1], 48, y + 154);
    }
    tex.needsUpdate = true;
  }
  /* screen point (canvas px) → where it is in the hands' space */
  const at = (px, py) => v3((px / W - 0.5) * SW, (0.5 - py / H) * SH, 0.0065).applyEuler(F.rot).add(F.pos);
  let down = { pos: v3(0.03, -0.42, -0.26), rot: new THREE.Euler(-0.9, 0.1, 0.12) }, up = { pos: v3(0.012, -0.035, -0.34), rot: new THREE.Euler(-0.32, -0.06, 0.03) };
  let mv = null, tapT = null, buzzT = -1, upNow = false;
  const vibe = () => { for (const t of [0, 0.42]) { tone({ t, dur: 0.32, f: 150, f2: 140, type: 'square', gain: 0.05, wet: 0 }); tone({ t, dur: 0.32, f: 75, type: 'sine', gain: 0.12, wet: 0 }); } buzzT = 0; };
  const upd = (dt) => {
    if (G.mode !== 'play' || !g.parent) return true;
    if (mv) { mv.t += dt; const k = clamp(mv.t / mv.T, 0, 1), e = mv.up ? 1 - Math.pow(1 - k, 3) * (1 + 1.4 * k) + 0 : smooth(k), ov = mv.up ? Math.sin(k * Math.PI) * 0.012 : 0; /* rising: fast out of the pocket, a little past, then settling back */
      F.pos.lerpVectors(mv.a.pos, mv.b.pos, clamp(e, 0, 1.06)); F.pos.y += ov; F.rot.set(lerp(mv.a.rot.x, mv.b.rot.x, e), lerp(mv.a.rot.y, mv.b.rot.y, e), lerp(mv.a.rot.z, mv.b.rot.z, e)); if (k >= 1) { mv = null; if (!upNow) { g.visible = false; } } }
    else if (upNow) { const t = G.time; F.pos.set(up.pos.x + Math.sin(t * 0.7) * 0.003 + Math.sin(t * 1.9) * 0.0012, up.pos.y + Math.sin(t * 1.1) * 0.0025 + Math.sin(t * 0.33) * 0.002, up.pos.z); F.rot.set(up.rot.x + Math.sin(t * 0.9) * 0.012, up.rot.y + Math.sin(t * 0.6) * 0.014, up.rot.z + Math.sin(t * 0.8) * 0.01); } /* held, never quite still: breath and a cold hand */
    if (buzzT >= 0) { buzzT += dt; if (buzzT < 0.8 && (buzzT % 0.42) < 0.32) { F.pos.x += Math.sin(G.time * 160) * 0.0012; F.pos.y += Math.cos(G.time * 140) * 0.0008; } if (buzzT > 0.9) buzzT = -1; }
    g.position.copy(F.pos); g.rotation.copy(F.rot);
    /* the right hand behind it, fingers up its back; the left forefinger goes in to tap and comes away */
    F.grip.copy(v3(0.012, -0.078, -0.03).applyEuler(F.rot).add(F.pos)); /* palm and fingers wholly behind the phone's back */ F.gripR.set(Math.PI / 2 + F.rot.x, F.rot.y, F.rot.z - 0.08);
    if (tapT) { tapT.t += dt; const k = tapT.t / tapT.T, reach = k < 0.45 ? smooth(k / 0.45) : k < 0.6 ? 1 : 1 - smooth((k - 0.6) / 0.4), press = k > 0.4 && k < 0.6 ? 1 : 0;
      const tip = at(tapT.px, tapT.py), rot = new THREE.Euler(Math.PI / 2 + F.rot.x - 0.25, F.rot.y + 0.15, -0.55), fd = v3(0, 0, -1).applyEuler(rot), nrm = v3(0, 0, 1).applyEuler(F.rot);
      const on = tip.clone().addScaledVector(fd, -0.095).addScaledVector(nrm, 0.012 - press * 0.004), off = v3(-0.16, -0.36, -0.22);
      F.tap = off.clone().lerp(on, reach); F.tapR.set(lerp(0.6, rot.x, reach), lerp(0, rot.y, reach), lerp(0.4, rot.z, reach)); if (k >= 1) { const fn = tapT.fn; tapT = null; F.tap = null; if (fn) fn(); } else if (press && !tapT.hit) { tapT.hit = true; tone({ dur: 0.03, f: 1800, type: 'sine', gain: 0.03, wet: 0 }); if (tapT.on) tapT.on(); } }
    if (F.banner && F.bannerK < 1) { F.bannerK = Math.min(1, F.bannerK + dt * 2.5); draw(); }
    else if (F.state === 'chat' && F.typed) draw(); /* the caret blinks */
    if (F.vt >= 0) { F.vt += dt; epVideoPose(eth, vcam, F.vt); renderer.setRenderTarget(rt); renderer.render(vs, vcam); renderer.setRenderTarget(null); if (((F.vt * 4) | 0) !== F._vs) { F._vs = (F.vt * 4) | 0; draw(); } }
  };
  G.updaters.push(upd); HANDS.phone = F; F.eth = eth; F.vs = vs; /* (for tests) */
  try { renderer.compile(vs, vcam); } catch (e) {}
  const waitMv = () => S.until(() => !mv), waitTap = () => S.until(() => !tapT);
  return {
    async buzz() { vibe(); await S.wait(0.9); },
    async raise() { F.state = 'lock'; F.bannerK = 1; draw(); g.visible = true; F.pos.copy(down.pos); F.rot.copy(down.rot); handsSet('phone'); upNow = true; mv = { t: 0, T: 1.0, a: down, b: up, up: true }; SFX.cloth && SFX.cloth(); await waitMv(); },
    async lower() { upNow = false; F.vt = -1; mv = { t: 0, T: 0.8, a: { pos: F.pos.clone(), rot: F.rot.clone() }, b: down }; await waitMv(); handsSet(null); g.parent && g.parent.remove(g); HANDS.phone = null; rt.dispose(); },
    async tap(px, py, onPress) { tapT = { t: 0, T: 0.75, px, py, on: onPress }; await waitTap(); },
    async openChat() { await this.tap(W / 2, 480, () => { F.state = 'chat'; F.banner = null; draw(); }); },
    async type(text = REPLY) { F.kbd = true; draw(); await S.wait(0.5);
      for (const ch of text) { tone({ dur: 0.025, f: 1400 + rand(-100, 100), type: 'sine', gain: 0.02, wet: 0 }); F.kh = ch === ' ' ? 99 : randi(0, 28); F.typed += ch; draw(); await S.wait(ch === ' ' ? 0.14 : ch === ',' ? 0.35 : rand(0.13, 0.24)); F.kh = -1; }
      await S.wait(0.7); await this.tap(W - 56, H - 55 - 360, () => { F.sent = true; F.typed = ''; F.kbd = false; draw(); tone({ dur: 0.12, f: 900, f2: 1300, type: 'sine', gain: 0.04, wet: 0.1 }); }); },
    read() { F.read = true; draw(); },
    async notify(name, line) { F.banner = [name, line]; F.bannerK = 0; vibe(); draw(); await S.wait(0.9); },
    async openVideo() { await this.tap(W / 2, 110, () => { F.state = 'video'; F.banner = null; vid.visible = true; F.vt = 0; draw(); }); },
    videoT: () => F.vt,
    /* behind the loading screen: the lock screen's picture and the video's little room drawn once, out of sight (0.28 s when the phone first came up) */
    warm() { F.state = 'lock'; F.bannerK = 1; draw(); F.state = 'off'; epVideoPose(eth, vcam, 0); renderer.setRenderTarget(rt); renderer.render(vs, vcam); renderer.setRenderTarget(null); return this; },
    drop() { HANDS.g.remove(g); rt.dispose(); tex.dispose(); },
  };
}
/* the video itself: held at arm's length, Ethan settles the frame, grins, raises a hand, says it, and reaches to stop it */
function epVideoPose(m, cam, t) {
  const hd = v3(0, 1.62, 0); const wob = (a, b) => Math.sin(t * a) * b;
  const reach = t > 6.1 ? smooth(clamp((t - 6.1) / 0.8, 0, 1)) : 0, settle = 1 - smooth(clamp(t / 0.9, 0, 1));
  cam.position.set(0.1 + wob(1.3, 0.012) + settle * 0.05, 1.76 + wob(1.7, 0.01) - settle * 0.06 - reach * 0.04, -1.2 + reach * 0.3); cam.lookAt(hd.x + wob(0.8, 0.02), hd.y - 0.04 + wob(1.1, 0.012), hd.z);
  cam.rotation.z += 0.04 + wob(0.9, 0.012) + settle * 0.08;
  m.root.rotation.y = wob(0.7, 0.05); m.torso.rotation.z = wob(0.9, 0.03); m.torso.rotation.x = -0.05 - reach * 0.18;
  m.head.rotation.set(-0.06 + wob(2.2, 0.03) + (t > 2.2 && t < 3.6 ? Math.sin((t - 2.2) * 4.5) * 0.06 : 0), wob(0.8, 0.06), 0.05 + wob(0.6, 0.03)); /* nods into the words */
  /* the arms aimed bone by bone in his own frame (as the squad's hand signals are), not raw joint angles: he faces -z, his right is +x */
  m.root.updateMatrixWorld(true); const fw = v3(0, 0, -1), rt = v3(1, 0, 0), upv = v3(0, 1, 0), dn = v3(0, -1, 0);
  const aim = (g, d) => { aimLimb(g, d.normalize()); g.updateMatrixWorld(true); };
  /* the right hand comes up beside the face and waves, slow, a man a long way off: upper arm out and a little up, forearm upright, swinging from the elbow */
  const up = smooth(clamp((t - 1.1) / 0.6, 0, 1)) * (1 - smooth(clamp((t - 4.4) / 0.6, 0, 1))), wv = t > 1.5 && t < 4.4 ? Math.sin((t - 1.5) * 6) : 0;
  aim(m.armR, dn.clone().multiplyScalar(1 - 0.5 * up).add(rt.clone().multiplyScalar(0.12 + 0.06 * up)).addScaledVector(fw, 0.1 + 0.55 * up)); /* elbow forward and down at his side */
  aim(m.elR, dn.clone().multiplyScalar(1 - up).add(upv.clone().multiplyScalar(up)).addScaledVector(rt, 0.06 + 0.32 * wv * up).addScaledVector(fw, 0.05)); /* hand up beside the face, waving from the elbow */
  /* the left arm holds the phone up at the camera, out of the frame, reaching on to stop it at the end */
  aim(m.armL, fw.clone().multiplyScalar(0.6).addScaledVector(upv, 0.05 + reach * 0.2).addScaledVector(rt, -0.55 + reach * 0.3));
  aim(m.elL, fw.clone().multiplyScalar(0.8).addScaledVector(upv, 0.3).addScaledVector(rt, -0.25 + reach * 0.3));
}
