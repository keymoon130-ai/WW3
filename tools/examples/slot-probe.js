module.exports = [
  { name: 'p_w', when: `(() => { if (!(P.ride && P.weapons.includes('k21mg'))) return false; const out = []; for (const n of [1, 1, 2, 3, 4]) { selectSlot(n); P.cur = P.nextW ?? P.cur; out.push(n + '=' + curId()); } console.log('PROBE weapons=' + P.weapons.join(',') + ' | ' + out.join(' ')); return true; })()`, cam: null },
];

