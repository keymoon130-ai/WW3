module.exports = [
  { name: 'card_shot', when: `!document.getElementById('card').hidden && document.getElementById('cardWho').textContent.length > 8 && (console.log('PROBE card at t=' + G.time.toFixed(1) + ' cut=' + !!G.cut + ' pz=' + P.pos.z.toFixed(0)), true)`, cam: null },
];
