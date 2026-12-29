// Turns the tile grid of a stage into rounded, slightly uneven rock, brick and ice.
import { floor, min, max, hypot, abs, sqrt, vnoise } from '../core/math.js';
const H = 4, CH = 24; // samples a tile, chunk size
const n2 = (x, y) => vnoise(x * 1.7 + y * 3.1) * .5 + vnoise(y * 2.3 - x * 1.1 + 40) * .5;
// layer: { at(x, y) -> material index or 0, mats, front, back, round, bevel, rough }
function layer(M, L, V, I, chunks) {
  const { W, H: HT } = M, R = 3, at = (x, y) => L.at(x < 0 ? 0 : x >= W ? W - 1 : x, y < 0 ? 0 : y >= HT ? HT - 1 : y), nx = W * H + 1, ny = HT * H + 1, G = new Float32Array(nx * ny), U = new Float32Array(nx * ny), r0 = L.round ?? .22;
  const run = (x, y, dx, dy) => { for (let i = 1; i <= R; i++) if (!at(x + dx * i, y + dy * i)) return i - 1; return R; };
  const cache = new Map(), info = (x, y) => { const k = y * 8192 + x; let v = cache.get(k); if (!v) { v = at(x, y) ? { s: 1, l: run(x, y, -1, 0), r: run(x, y, 1, 0), u: run(x, y, 0, 1), d: run(x, y, 0, -1) } : { s: 0 }; cache.set(k, v); } return v; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const px = i / H, py = j / H; let g; // a sample on a border belongs to the solid side unless it is a corner in the open
    const xs = i % H ? [floor(px)] : [px - 1, px], ys = j % H ? [floor(py)] : [py - 1, py]; let sol = 0, tot = 0, best = null; for (const y of ys) for (const x of xs) { tot++; const q = info(max(0, min(W - 1, x)), max(0, min(HT - 1, y))); if (q.s) { sol++; best = [x, y, q]; } }
    if (!sol) { let d = 1.5; const cx = floor(px), cy = floor(py); for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) if (at(x, y)) d = min(d, hypot(max(x - px, 0, px - x - 1), max(y - py, 0, py - y - 1))); g = -d; }
    else if (sol < tot) { // on the outline: rounded off at outer corners
      g = 0; if (sol === 1 && tot === 4) g = -(r0 * .41); if (tot === 2 || sol === 2) { const [x, y, q] = best; const l = px - x + q.l, r = x + 1 - px + q.r, u = y + 1 - py + q.u, d = py - y + q.d, h = min(l, r), v = min(u, d), a = max(h, v); if (a < r0) g = r0 - hypot(r0 - min(h, v), r0 - a); } if (g > -1e-3) g = 1e-3; }
    else { const [x, y, q] = best, l = px - x + q.l, r = x + 1 - px + q.r, u = y + 1 - py + q.u, d = py - y + q.d, h = min(l, r), v = min(u, d); g = h < r0 && v < r0 ? r0 - hypot(r0 - h, r0 - v) : min(h, v); const cx = floor(px), cy = floor(py); if (g > .5) for (let yy = cy - 3; yy <= cy + 3; yy++) for (let xx = cx - 3; xx <= cx + 3; xx++) if (!at(xx, yy)) g = min(g, hypot(max(xx - px, 0, px - xx - 1), max(yy - py, 0, py - yy - 1))); }
    let up = R; if (best) up = best[1] + 1 - py + best[2].u; U[j * nx + i] = up; if (L.rough && g > -.6) { const k = up < .5 || g < 0 && at(floor(px), floor(py - .6)) ? .12 : 1; g += n2(px, py) * L.rough * k * (g > 1 ? 0 : 1); } G[j * nx + i] = g;
  }
  const g = (i, j) => G[max(0, min(ny - 1, j)) * nx + max(0, min(nx - 1, i))], F = L.front, B = L.bevel ?? .3; const mat = (px, py) => { let m = at(floor(px), floor(py)); if (m) return m; for (const [dx, dy] of [[0, -.3], [.3, 0], [-.3, 0], [0, .3], [.3, -.3], [-.3, -.3]]) { m = at(floor(px + dx), floor(py + dy)); if (m) return m; } return 1; };
  const push = (x, y, z, a, b, c, d, up, m) => { const t = L.mats[m] || L.mats[1]; V.push(x, y, z, a, b, c, d, up, t.cover || 0, t.kind, t.c[0], t.c[1], t.c[2], t.p ?? 0); return V.length / 14 - 1; };
  const grad = (x, y) => { const i = Math.round(x * H), j = Math.round(y * H); let a = g(i + 1, j) - g(i - 1, j), b = g(i, j + 1) - g(i, j - 1), l = hypot(a, b) || 1; return [a / l, b / l]; };
  for (let cy = 0; cy < HT; cy += CH) for (let cx = 0; cx < W; cx += CH) {
    const i0 = I.length, seen = new Map(), front = (x, y, d, m) => { const k = Math.round(x * 256) + ',' + Math.round(y * 256) + ',' + m; let v = seen.get(k); if (v !== undefined) return v; const e = d < B ? 1 - d / B : 0, z = F - B * (1 - sqrt(max(0, 1 - e * e))), n = e > 0 ? grad(x, y) : [0, 0]; const i = Math.round(x * H), j = Math.round(y * H); v = push(x, y, z, -n[0] * e, -n[1] * e, sqrt(max(.0, 1 - e * e)) + .001, d, U[max(0, min(ny - 1, j)) * nx + max(0, min(nx - 1, i))], m); seen.set(k, v); return v; };
    for (let ty = cy; ty < min(HT, cy + CH); ty++) for (let tx = cx; tx < min(W, cx + CH); tx++) {
      const X = tx * H, Y = ty * H; let lo = 9, hi = -9; for (let j = 0; j <= H; j++) for (let i = 0; i <= H; i++) { const v = g(X + i, Y + j); lo = min(lo, v); hi = max(hi, v); } if (hi <= 0) continue; const m = mat(tx + .5, ty + .5);
      if (lo > max(.7, B)) { const a = front(tx, ty, g(X, Y), m), b = front(tx + 1, ty, g(X + H, Y), m), c = front(tx + 1, ty + 1, g(X + H, Y + H), m), d = front(tx, ty + 1, g(X, Y + H), m); I.push(a, b, c, a, c, d); continue; }
      for (let j = 0; j < H; j++) for (let i = 0; i < H; i++) {
        const P = [[X + i, Y + j], [X + i + 1, Y + j], [X + i + 1, Y + j + 1], [X + i, Y + j + 1]], v = P.map(p => g(p[0], p[1])); if (v.every(q => q <= 0)) continue; const poly = [];
        for (let k = 0; k < 4; k++) { const n = (k + 1) & 3, a = v[k], b = v[n]; if (a > 0) poly.push([P[k][0] / H, P[k][1] / H, a, 0]); if ((a > 0) !== (b > 0)) { const t = a / (a - b); poly.push([(P[k][0] + (P[n][0] - P[k][0]) * t) / H, (P[k][1] + (P[n][1] - P[k][1]) * t) / H, 0, 1]); } }
        const id = poly.map(p => front(p[0], p[1], p[2], m)); for (let k = 1; k < id.length - 1; k++) I.push(id[0], id[k], id[k + 1]);
        for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length]; if (!a[3] || !b[3]) continue; const zf = F - B, ga = grad(a[0], a[1]), gb = grad(b[0], b[1]); let ex = b[0] - a[0], ey = b[1] - a[1], l = hypot(ex, ey); if (l < 1e-6) continue; const fx = ey / l, fy = -ex / l; const nn = q => { let x = -q[0] + fx, y = -q[1] + fy; const s = hypot(x, y) || 1; return [x / s, y / s]; }, na = nn(ga), nb = nn(gb); const p = push(a[0], a[1], zf, na[0], na[1], 0, 0, na[1] > .5 ? 0 : 1, m), q = push(b[0], b[1], zf, nb[0], nb[1], 0, 0, nb[1] > .5 ? 0 : 1, m), r = push(b[0], b[1], L.back, nb[0], nb[1], 0, .3, nb[1] > .5 ? 0 : 1, m), s = push(a[0], a[1], L.back, na[0], na[1], 0, .3, na[1] > .5 ? 0 : 1, m); I.push(p, s, r, p, r, q); }
      }
    }
    if (I.length > i0) chunks.push({ i: i0, n: I.length - i0, x0: cx, y0: cy, x1: cx + CH, y1: cy + CH });
  }
}
export function buildTerrain(M, T) {
  const V = [], I = [], chunks = []; layer(M, { at: (x, y) => { const t = M.t[y * M.W + x]; return t > 0 && t < 8 ? t : 0; }, mats: T.mats, front: 1.15, back: -3.2, round: T.round ?? .22, bevel: T.bevel ?? .28, rough: T.rough ?? .1 }, V, I, chunks);
  if (M.b) layer(M, { at: (x, y) => M.b[y * M.W + x], mats: T.back, front: -3.1, back: -6, round: .12, bevel: .15, rough: .04 }, V, I, chunks);
  void abs; return { v: new Float32Array(V), i: new Uint32Array(I), chunks };
}
