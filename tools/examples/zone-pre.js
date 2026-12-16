/* PRE (6단계): battle zone readout every 10 s — intensity, alive per layer vs target, squads sent (enemy / ally / trucks), sources
   refused because a man would be seen, background men down per minute (all / seen by the private), slots, sources, windows */
(() => { let tl = 0, t0 = -1; G.updaters.push(() => { const h = BZ.list[0]; if (!h || G.mode !== 'play') return; if (t0 < 0) { t0 = G.time; tl = G.time;
    console.log('PROBE ZONE start slots near ' + h.slots.near.length + ' far ' + h.slots.far.length + ' ally ' + h.slots.ally.length + ' src enemy ' + h.src.enemy.length + ' ally ' + h.src.ally.length + ' windows ' + h.windows.length);
    for (const tr of [[0, -780], [0, -570], [-55, -460], [-40, -250], [-30, -140]]) { const p = bzW(h, tr[0], tr[1]); console.log('PROBE ZONE truckpt ' + tr + ' fill ' + (typeof m10FillTop === 'function' ? m10FillTop(p.x, p.z, 4) : '-') + ' free ' + bzFree(p.x, p.z, 2)); } }
  if (G.time - tl < 10) return; tl = G.time; const m = (G.time - h.st.t0) / 60;
  console.log('PROBE ZONE t ' + (G.time - t0).toFixed(0) + ' I ' + h.I.toFixed(2) + ' on ' + h.on + ' near ' + bzAlive(h, 'enemy', 'near') + '/' + bzTarget(h, 'enemy', 'near') + ' far ' + bzAlive(h, 'enemy', 'far') + '/' + bzTarget(h, 'enemy', 'far') + ' ally ' + bzAlive(h, 'ally', 'far') + '/' + bzTarget(h, 'ally', 'far') +
    ' active ' + bzActive(h) + ' sq ' + JSON.stringify(h.st.sq) + ' skip ' + h.st.skip + ' downAll/min E ' + (h.st.all.enemy / m).toFixed(1) + ' A ' + (h.st.all.ally / m).toFixed(1) + ' downSeen/min E ' + (h.st.view.enemy / m).toFixed(1) + ' A ' + (h.st.view.ally / m).toFixed(1) + ' trucks ' + h.trucks.map((t) => t.state + ':' + t.made).join(',')); }); })();
/* pop-in watch for the zone: any background man or Actor made where the private could see him (any distance) */
(() => { const chk = (p, what) => { if (G.mode === 'play' && G.time > 2.5 && bzSeen(p)) console.log('PROBE ZPOP ' + what + ' t ' + G.time.toFixed(1) + ' d ' + p.distanceTo(camera.position).toFixed(0)); };
  const bt = bgTroops; bgTroops = function (o) { const g = bt(o); for (const t of g.men) chk(t.p, 'bg-' + g.team); return g; };
  const en = enemy; enemy = function (x, z, o) { const a = en(x, z, o); if (o && o.tag === 'bz') chk(a.pos, 'actor'); return a; }; })();
