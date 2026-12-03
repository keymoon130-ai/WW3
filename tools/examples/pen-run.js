/* run a mission a long way with the vehicle-penetration probe (PRE = the .probe of m10a-real.js) and report the worst offenders */
module.exports = [
  { name: 'pen_end', when: `G.time > 420 || G.mode !== 'play'`, cam: null },
];
