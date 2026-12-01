module.exports = [
  { name: 'f8_card', when: `!document.getElementById('card').hidden && document.getElementById('cardFoe').textContent.length > 3 || (!document.getElementById('card').hidden && document.getElementById('cardWho').textContent.length > 12)`, cam: null },
  { name: 'f8_shops', when: `G.phaseI === 1 && P.pos.z < -400`, cam: `[-30, 6, -440, -10, 5, -478]`, fov: 58 },
  { name: 'f8_city', when: `G.phaseI === 2 && P.ride && G.vehicles.some((v) => v.type === 'bmp' && v.team === 'ally' && v.pos.z < -1820)`, cam: `[ygCx(-1780) + 8, 7, -1780, ygCx(-1830) + 40, 8, -1830]`, fov: 58 },
];
