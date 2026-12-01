module.exports = [
  { name: 't_tunnel', when: `G.phaseI === 4 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -1560)`, cam: null },
  { name: 't_fall', when: `G.phaseI === 4 && G.giTun && G.giTun.bays.some((b) => b.position.y < 3 && b.position.y > -1)`, cam: `[-30, 14, -1500, 0, 3, -1690]`, fov: 60 },
  { name: 't_push', when: `HANDS.mode === 'push' && HANDS.k > 0.4`, cam: null },
  { name: 't_crawl', when: `HANDS.mode === 'crawl' && (P.yaw = 0, P.pitch = -0.05, true)`, cam: null },
  { name: 't_rescue', when: `G.phaseI === 4 && G.vehicles.filter((v) => v.alive && v.team === 'ally' && v.type === 'bmp' && v.pos.x < -20 && v.pos.z < -1650).length > 0`, cam: `[-6, 4, -1760, -90, 2, -1700]`, fov: 62 },
];
