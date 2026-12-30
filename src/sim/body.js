// How Posy moves. Pure and deterministic, so that the tests can plan with exactly the same physics as the game.
import { max, min, floor, abs, sign, hypot, ceil } from '../core/math.js';
export const RUN = 10.5;
export const GRAV = 48;
export const JUMP = 20;
export const KICK = 19;
export const HW = .36;
export const HT = 1.7;
export const solid = t => t > 0 && t < 8 || t === 9;
export class Grid {
  constructor(W, H) { this.W = W; this.H = H; this.t = new Uint8Array(W * H); this.b = new Uint8Array(W * H); this.v = new Int8Array(W * H); this.ice = 0; this.water = []; this.pads = []; this.movers = []; }
  at(x, y) { x = floor(x); y = floor(y); if (x < 0 || x >= this.W) return 1; if (y >= this.H) y = this.H - 1; if (y < 0) return 0; return this.t[y * this.W + x]; }
  sol(x, y) { return solid(this.at(x, y)); }
  belt(x, y) { x = floor(x); y = floor(y); return x < 0 || y < 0 || x >= this.W || y >= this.H ? 0 : this.v[y * this.W + x]; }
  box(x0, y0, x1, y1) { for (let y = floor(y0); y <= floor(y1); y++) for (let x = floor(x0); x <= floor(x1); x++) if (this.sol(x, y)) return true; return false; }
  wet(x, y) { for (const w of this.water) if (x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h) return w; return null; }
  // the first solid thing on a straight line, or null
  ray(x, y, dx, dy, L) { const n = ceil(L / .25); for (let i = 1; i <= n; i++) { const d = L * i / n; if (this.sol(x + dx * d, y + dy * d)) return d; } return null; }
}
export const newBody = (x, y) => ({ x, y, vx: 0, vy: 0, face: 1, ground: false, coy: 0, jb: 0, kicks: 2, kcd: 0, jet: 0, on: null, drop: 0, step: 0, wet: null, was: false });
const E = 1e-4;
// I: { x, y, jump (held), J (pressed), K (pressed) }. ev collects what happened.
export function stepBody(G, p, I, dt, ev = null) {
  const w = G.wet(p.x, p.y + .9), ice = G.ice && p.ground; if (!!w !== !!p.wet && ev) ev.push({ e: 'splash', x: p.x, y: w ? w.y + w.h : p.wet.y + p.wet.h, v: p.vy }); p.wet = w; if (I.x && !I.hold) p.face = sign(I.x);
  p.coy -= dt; p.jb -= dt; p.kcd -= dt; p.jet -= dt; p.drop -= dt; p.step *= .72; if (I.J) p.jb = .11; if (p.ground) { p.coy = .09; if (p.kcd <= 0) p.kicks = 2; }
  // running
  const mv = I.hold && p.ground ? 0 : I.x, top = (w ? 7 : RUN) * mv, over = abs(p.vx) > RUN + .1 && sign(p.vx) === sign(mv || p.vx), a = (over ? (p.ground ? 60 : 16) : ice ? 16 : p.ground ? 95 : p.jet > 0 ? 22 : 62) * dt; p.vx = p.vx < top ? min(top, p.vx + a) : max(top, p.vx - a);
  // jumping, swimming, falling
  if (p.jb > 0 && I.y < 0 && p.ground && p.on === 'plat') { p.drop = .22; p.ground = false; p.jb = 0; p.coy = 0; } else if (p.jb > 0 && (p.coy > 0 || w)) { p.vy = w ? (p.y + 2.3 > w.y + w.h ? 22 : 9.5) : JUMP; p.jb = 0; p.coy = 0; p.ground = false; p.held = !w; if (ev) ev.push({ e: w ? 'swim' : 'jump', x: p.x, y: p.y }); }
  if (p.held && !I.jump) { p.held = false; if (p.vy > 8 && p.jet <= 0) p.vy = 8; } if (p.vy <= 0) p.held = false;
  // the Kick: Grumble goes off and you go the other way
  if (I.K && p.kicks > 0 && p.kcd <= 0) {
    p.kcd = .24; let dx = sign(I.x), dy = sign(I.y), fly = !p.ground || dy > 0; if (!fly) { dx = 0; dy = 0; } else if (!dx && !dy) dy = 1; if (fly) { p.kicks--; let ux = dx, uy = dy || .52; if (dx && dy > 0) { ux *= .72; uy = .86; } if (dy < 0) uy = -1.1; p.vx = ux ? ux * KICK * .98 : p.vx * .5; p.vy = uy * KICK * (w ? .75 : 1); p.jet = .20; p.ground = false; p.coy = 0; p.held = false; if (ev) ev.push({ e: 'kick', x: p.x - ux * .8, y: p.y + .85 - uy * .9, dx: -ux, dy: -uy, fly: 1 }); } else { p.vx -= p.face * 7; if (ev) ev.push({ e: 'kick', x: p.x + p.face * 1.3, y: p.y + .95, dx: p.face, dy: 0, fly: 0 }); }
  }
  const g = w ? 18 : p.jet > 0 ? 20 : GRAV; p.vy -= g * dt; const mf = w ? -6.5 : -25; if (p.vy < mf) p.vy = min(mf, p.vy + 60 * dt);
  // carried by whatever is underfoot
  let cx = 0; if (p.ground) { cx = G.belt(p.x, p.y - .5); if (p.mover) { cx += p.mover.vx; p.y = p.mover.y; if (G.box(p.x - HW, p.y + .02, p.x + HW, p.y + HT)) { p.y = floor(p.y + .02) + 0; p.mover = null; } } }
  const n = max(1, ceil(max(abs(p.vx + cx), abs(p.vy)) * dt / .3)); let grounded = false; p.hitW = 0; p.was = p.ground; const wasG = p.ground;
  for (let i = 0; i < n; i++) {
    const h = dt / n; let nx = p.x + (p.vx + cx) * h; if (G.box(nx - HW, p.y + .02, nx + HW, p.y + HT)) { if ((wasG || grounded) && !G.box(nx - HW, floor(p.y + .02) + 1.02, nx + HW, floor(p.y + .02) + 1 + HT) && !G.box(p.x - HW, p.y + 1, p.x + HW, p.y + 1 + HT)) { const y1 = floor(p.y + .02) + 1; p.step += y1 - p.y; p.y = y1; p.x = nx; } else { p.hitW = sign(p.vx + cx); p.x = p.hitW > 0 ? floor(nx + HW) - HW - E : floor(nx - HW) + 1 + HW + E; if (abs(p.x - nx) > .7) p.x = nx - (p.vx + cx) * h; p.vx = 0; cx = 0; } } else p.x = nx;
    const y0 = p.y; let ny = p.y + p.vy * h; if (p.vy <= 0) {
      let hit = null, on = 'solid', mo = null; if (G.box(p.x - HW, ny, p.x + HW, ny + .3)) { hit = floor(ny) + 1; while (hit < y0 - .001 && G.box(p.x - HW, hit, p.x + HW, hit)) hit++; }
      if (hit === null && p.drop <= 0) for (const xx of [p.x - HW * .8, p.x, p.x + HW * .8]) { const ty = floor(ny + .001); if (G.at(xx, ty) === 8 && y0 >= ty + 1 - .02 && ny <= ty + 1) { hit = ty + 1; on = 'plat'; } }
      if (p.drop <= 0) for (const m of G.movers) if (p.x > m.x - m.w / 2 - .2 && p.x < m.x + m.w / 2 + .2 && y0 >= m.y - .25 - max(0, m.vy) * dt && ny <= m.y + .02 && (hit === null || m.y > hit)) { hit = m.y; on = 'plat'; mo = m; }
      // glide down a single step instead of hopping off it
      if (hit === null && wasG && p.vy <= 0 && p.jet <= 0 && p.drop <= 0 && G.box(p.x - HW * .5, ny - 1.02, p.x + HW * .5, ny - .5) && !p.mover) { const f = floor(ny - .5); if (G.sol(p.x, f - .5) || G.sol(p.x, f)) { let s = floor(ny); while (s > ny - 1.1 && !G.box(p.x - HW, s - .5, p.x + HW, s - .5)) s--; if (s > ny - 1.1) { p.step += s - p.y; hit = s; } } }
      if (hit !== null) { if (!wasG && !grounded && ev && p.vy < -6) ev.push({ e: 'land', x: p.x, y: hit, v: p.vy }); ny = hit; p.vy = 0; grounded = true; p.on = on; p.mover = mo; }
    } else if (G.box(p.x - HW, ny + HT - .1, p.x + HW, ny + HT)) { ny = floor(ny + HT) - HT - E; if (ny < y0) ny = y0; p.vy = 0; p.jet = 0; if (ev) ev.push({ e: 'bonk', x: p.x, y: p.y + HT }); }
    p.y = ny;
  }
  p.ground = grounded; if (!grounded) p.mover = null;
  for (const q of G.pads) if (p.vy <= .01 && abs(p.x - q.x) < q.w && p.y < q.y + .45 && p.y > q.y - .5) { p.vy = q.v || 28; p.ground = false; p.kicks = 2; p.jet = 0; p.held = false; p.coy = 0; q.hit = 1; if (ev) ev.push({ e: 'boing', x: q.x, y: q.y, q }); }
  return p;
}
void hypot;
