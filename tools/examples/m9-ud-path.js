/* under 청라하늘대교: is there a way on foot from the ladder's foot to the charges? (grid search over the colliders) */
module.exports = [
  { name: 'ud_path', when: `G.ygUnder && (() => { const U = YG_UD, y = U.y, r = 0.32, st = 0.25, free = (x, z) => !G.colliders.some((c) => c.move !== false && c.min.x - r < x && c.max.x + r > x && c.min.z - r < z && c.max.z + r > z && c.max.y > y + 0.6 && c.min.y < y + 1.7);
    const key = (i, j) => i + ',' + j, I = (x) => Math.round((x - U.x0) / st), J = (z) => Math.round((U.z0 - z) / st), X = (i) => U.x0 + i * st, Z = (j) => U.z0 - j * st;
    const s0 = [I(U.lx - 0.6), J(U.lz)], goal = [I(-10.4), J(-2693.2)], seen = new Set([key(...s0)]), q = [s0]; let found = false;
    while (q.length) { const [i, j] = q.shift(); if (Math.abs(i - goal[0]) <= 1 && Math.abs(j - goal[1]) <= 1) { found = true; break; } for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = key(a, b); if (seen.has(k) || a < 0 || b < 0 || X(a) > U.x1 || Z(b) < U.z1) continue; if (!free(X(a), Z(b))) continue; seen.add(k); q.push([a, b]); } }
    console.log('PROBE udpath', found, 'cells', seen.size, 'startFree', free(X(s0[0]), Z(s0[1])), 'goalFree', free(X(goal[0]), Z(goal[1]))); return true; })()`, cam: null },
];
