/* PRE for shots.cjs: logs every soldier or vehicle whose first update happens in plain view (on screen, under 70 m, nothing in between) */
(() => {
  const vis = (p, up) => { if (screenHidden() || G.mode !== 'play' || G.time < 2.5) return false; const q = p.clone(); q.y += up; if (hiddenFromView(p)) return false;
    const c = camera.position, d = q.clone().sub(c), L = d.length(); const h = rayWorld(c, d.normalize(), L); return !(h && h.t < L - 1.2); };
  const wrap = (C, kind, up) => { const u = C.prototype.update; C.prototype.update = function (...a) { if (!this.__seen) { this.__seen = 1;
      if (vis(this.pos, up)) console.log('PROBE POP', kind, (G.mission && G.mission.id), 'ph', G.phaseI, 't', G.time.toFixed(1), 'team', this.team, (this.type || this.kind || ''), 'at', this.pos.x.toFixed(0), this.pos.y.toFixed(0), this.pos.z.toFixed(0), 'd', this.pos.distanceTo(camera.position).toFixed(0)); }
    return u.apply(this, a); }; };
  wrap(Actor, 'actor', 1.2); wrap(Vehicle, 'veh', 1.5);
})();
