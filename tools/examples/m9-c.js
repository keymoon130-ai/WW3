module.exports = [
  { name: 'c_collapse', when: `G.yjBridge && G.yjBridge.down && G.time - G.yjDownT > 3.2`, cam: `[0, 32, -2200, -1350, 34, -2800]`, fov: 42 },
  { name: 'c_fight', when: `G.phaseI === 2 && aliveEnemies('deck').length > 0 && !P.ride && P.pos.z < -2560 && (P.yaw = 0, P.pitch = 0, true)`, cam: null },
  { name: 'c_ladder', when: `HANDS.mode === 'ladder' && P.ride && P.ride.off[1] < 24.5`, cam: null },
  { name: 'c_defuse', when: `HANDS.mode === 'defuse' && HANDS.k > 0.45 && (P.yaw = Math.atan2(-(G.ygBomb.pos.x - P.pos.x), -(G.ygBomb.pos.z - P.pos.z)), P.pitch = -0.15, true)`, cam: null },
  { name: 'c_parade', when: `G.phaseI === 3 && G.vehicles.filter((v) => v.alive && v.team === 'ally' && !v.air && v.pos.z < -2560 && v.pos.z > -2700).length > 3 && (P.yaw = Math.PI / 2 - 0.5, P.pitch = 0.05, true)`, cam: null },
];
