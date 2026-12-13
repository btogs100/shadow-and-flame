// ===================== PATHFINDING: grid A* with binary heap =====================
const PF = { w: 0, h: 0, g: null, f: null, from: null, stamp: null, closed: null, cur: 1, heap: null, hn: 0 };
function pfInit(w, h) { const n = w * h; Object.assign(PF, { w, h, g: new Float32Array(n), f: new Float32Array(n), from: new Int32Array(n), stamp: new Uint32Array(n), closed: new Uint32Array(n), cur: 1, heap: new Int32Array(n * 2), hn: 0 }); }
function hpush(i) { const H = PF.heap, F = PF.f; let k = PF.hn++; H[k] = i; while (k > 0) { const p = (k - 1) >> 1; if (F[H[p]] <= F[H[k]]) break; const t = H[p]; H[p] = H[k]; H[k] = t; k = p; } }
function hpop() { const H = PF.heap, F = PF.f; const top = H[0]; const last = H[--PF.hn]; if (PF.hn > 0) { H[0] = last; let k = 0; for (; ;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < PF.hn && F[H[l]] < F[H[m]]) m = l; if (r < PF.hn && F[H[r]] < F[H[m]]) m = r; if (m === k) break; const t = H[m]; H[m] = H[k]; H[k] = t; k = m; } } return top; }
function walkable(x, y) { return x >= 0 && y >= 0 && x < G.w && y < G.h && !G.block[y * G.w + x]; }
function nearestFree(x, y, fx, fy, maxR = 8) {
  if (walkable(x, y)) return [x, y];
  let best = null, bd = 1e9;
  for (let r = 1; r <= maxR; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const nx = x + dx, ny = y + dy; if (!walkable(nx, ny)) continue;
      const d = hyp(dx, dy) * 10 + (fx !== undefined ? hyp(nx - fx, ny - fy) * 0.5 : 0); if (d < bd) { bd = d; best = [nx, ny]; }
    }
    if (best) return best;
  }
  return null;
}
function findPath(sx, sy, gx, gy, maxNodes) {
  maxNodes = maxNodes || Math.min(14000, 3000 + PF.w * PF.h / 4);
  const w = PF.w; sx = clamp(sx, 0, PF.w - 1); sy = clamp(sy, 0, PF.h - 1);
  const ng = nearestFree(gx, gy, sx, sy); if (!ng) return null; gx = ng[0]; gy = ng[1];
  if (!walkable(sx, sy)) { const ns = nearestFree(sx, sy); if (!ns) return null; sx = ns[0]; sy = ns[1]; }
  if (sx === gx && sy === gy) return [[gx, gy]];
  const st = ++PF.cur; PF.hn = 0;
  const s = sy * w + sx, goal = gy * w + gx;
  const H = (i) => { const x = i % w, y = (i / w) | 0, dx = Math.abs(x - gx), dy = Math.abs(y - gy); return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy); };
  PF.g[s] = 0; PF.f[s] = H(s); PF.stamp[s] = st; PF.from[s] = -1; hpush(s);
  let best = s, bestH = PF.f[s], n = 0;
  while (PF.hn > 0) {
    const i = hpop(); if (PF.closed[i] === st) continue; PF.closed[i] = st;
    if (i === goal) { best = i; break; }
    const hh = PF.f[i] - PF.g[i]; if (hh < bestH) { bestH = hh; best = i; }
    if (++n > maxNodes) break;
    const x = i % w, y = (i / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!walkable(nx, ny)) continue;
      if (dx && dy && (!walkable(x + dx, y) || !walkable(x, y + dy))) continue;
      const j = ny * w + nx; if (PF.closed[j] === st) continue;
      const g = PF.g[i] + (dx && dy ? 1.4142 : 1);
      if (PF.stamp[j] !== st || g < PF.g[j]) { PF.stamp[j] = st; PF.g[j] = g; PF.f[j] = g + H(j); PF.from[j] = i; hpush(j); }
    }
  }
  const out = []; let k = best; let guard = 0; while (k !== -1 && guard++ < 5000) { out.push([k % w, (k / w) | 0]); if (k === s) break; k = PF.from[k]; }
  out.reverse(); if (out.length > 1) out.shift();
  return smoothPath(sx, sy, out);
}
function losClear(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 3);
  for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + dx * t, y = y0 + dy * t;
    if (!walkable(Math.floor(x + 0.3), Math.floor(y + 0.3)) || !walkable(Math.floor(x - 0.3), Math.floor(y - 0.3)) || !walkable(Math.floor(x + 0.3), Math.floor(y - 0.3)) || !walkable(Math.floor(x - 0.3), Math.floor(y + 0.3))) return false; }
  return true;
}
function smoothPath(sx, sy, p) {
  if (p.length < 3) return p; const out = []; let cx = sx + 0.5, cy = sy + 0.5, i = 0;
  while (i < p.length) { let j = Math.min(p.length - 1, i + 8); while (j > i && !losClear(cx, cy, p[j][0] + 0.5, p[j][1] + 0.5)) j--; out.push(p[j]); cx = p[j][0] + 0.5; cy = p[j][1] + 0.5; i = j + 1; }
  return out;
}
