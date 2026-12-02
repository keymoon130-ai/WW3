/* a look at the squad in followMode: from over the player's shoulder, high, so it shows who is out in front */
const over = `[P.pos.x + Math.sin(P.yaw) * 7, P.pos.y + 6, P.pos.z + Math.cos(P.yaw) * 7, P.pos.x - Math.sin(P.yaw) * 20, P.pos.y, P.pos.z - Math.cos(P.yaw) * 20]`;
module.exports = [
  { name: 'sv1', when: `G.actors.some((a) => a.alive && a.follow && a.follow.point) && G.time > (window.__p || (window.__p = G.time + 10))`, cam: over, fov: 60 },
  { name: 'sv2', when: `G.time > window.__p + 12`, cam: over, fov: 60 },
];
