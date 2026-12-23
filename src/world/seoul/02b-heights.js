/* ---------- how tall the city stands, district by district (2026-12-23 user: as in reality, and no single block sticking up out of low ones) ----------
   hzH(x, z, r) = the height meant for a building there. s = metres along the route from the 삼각지 end of the straight avenue (negative south
   of it). Each district has a street front, what stands behind it (~150 m off) and what is far out (260 m+), west and east of the avenue
   apart; between districts and between bands the height runs over smoothly. On top of that a slow swell (~140 m across) which neighbours
   share, and only +-6 % of its own (r): so next door is always much the same, and where it is tall it is tall as a group, stepping down */
const HZT = [ /* s, front, behind W, behind E, far W, far E */
  [-3000, 24, 40, 42, 58, 60], [-2200, 24, 40, 42, 58, 60], /* 노량진: shops and crammers on the street, flats behind */
  [-1150, 42, 46, 48, 56, 60], [-760, 42, 50, 56, 56, 62], /* 이촌: riverside flats */
  [-600, 60, 80, 96, 84, 112], [-300, 74, 84, 118, 84, 124], /* 신용산: the towers */
  [-30, 28, 28, 34, 22, 24], [420, 18, 17, 19, 13, 14], [1150, 18, 17, 18, 13, 12], /* 삼각지 to 남영: old low shops */
  [1500, 34, 26, 30, 16, 11], [2150, 46, 30, 40, 18, 9], /* 숙대입구: middling; 후암동's houses up the hill */
  [2500, 74, 34, 80, 20, 14], [2950, 76, 44, 78, 24, 26], /* 서울역 */
  [3300, 82, 60, 88, 28, 62], [3750, 84, 18, 88, 14, 66], /* 숭례문 to 시청: offices; 정동 and the palace low on the west */
  [4150, 80, 58, 82, 24, 60], [4700, 72, 34, 66, 14, 42], [4960, 14, 9, 10, 7, 7], [9000, 9, 7, 8, 6, 6]]; /* 세종대로; behind the palace gate nothing but tiled houses */
const hzN = (() => { const h = (i, j) => { let a = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; }; return (x, z, L, o) => { x = x / L + o; z = z / L + o * 1.7; const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }; })();
/* where a point lies by the route: [s, metres off it, 1 east / -1 west] */
function hzAt(x, z) { rtInit(); let b = 1e12, s = 0; for (let q = -3000; q < RT.total + 600; q += 40) { const p = rtAt(q), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; s = q; } } for (let q = s - 30; q <= s + 30; q += 10) { const p = rtAt(q), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; s = q; } } const p = rtAt(s), e = rtAt(s, 10); return [s, Math.sqrt(b), (e.x - p.x) * (x - p.x) + (e.z - p.z) * (z - p.z) >= 0 ? 1 : -1]; }
function hzH(x, z, r = 0.5) { const [s, d, sd] = hzAt(x, z); let i = 0; while (i < HZT.length - 2 && HZT[i + 1][0] < s) i++; const a = HZT[i], b = HZT[i + 1], t = smooth(clamp((s - a[0]) / (b[0] - a[0]), 0, 1)), q = (k) => lerp(a[k], b[k], t), w = sd < 0 ? 0 : 1;
  const B = q(2 + w), base = d < 150 ? lerp(q(1), B, smooth(clamp((d - 55) / 95, 0, 1))) : lerp(B, q(4 + w), smooth(clamp((d - 170) / 110, 0, 1)));
  /* in the old low quarters a few knots of flats and officetels: a rise and a fall, never one alone */
  const c = hzN(x, z, 230, 7.3), knot = base < 30 && s < 4300 && s > -2200 ? 1 + smooth(clamp((c - 0.66) / 0.26, 0, 1)) * 1.6 : 1;
  return Math.max(5, base * knot * (0.8 + 0.4 * hzN(x, z, 140, 0)) * (0.94 + 0.12 * r)); }
/* what sort of building that height makes */
const hzKind = (h, r, flats) => (h > 62 ? (r < 0.72 ? 'glass' : r < 0.9 ? 'core' : 'mid') : h > 26 ? (r < (flats ? 0.7 : 0.25) ? 'apt' : r > 0.86 && h > 42 ? 'glass' : 'mid') : 'mid');
