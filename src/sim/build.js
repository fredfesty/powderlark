// A small language for drawing stages: fill rock, carve rooms, put things in them.
import { Grid } from './body.js';
import { max, min, floor } from '../core/math.js';
export class Plan {
  constructor(W, H, o = {}) { this.G = new Grid(W, H); this.W = W; this.H = H; this.ents = []; this.lamps = []; this.jars = 0; this.signs = []; this.deco = []; this.doors = []; this.ambushes = []; this.start = [4, 4]; if (o.solid) this.G.t.fill(o.solid); }
  each(x, y, w, h, f) { for (let j = max(0, y); j < min(this.H, y + h); j++) for (let i = max(0, x); i < min(this.W, x + w); i++) f(j * this.W + i, i, j); return this; }
  fill(x, y, w, h, m = 1) { return this.each(x, y, w, h, k => { this.G.t[k] = m; }); }
  carve(x, y, w, h, back = 0) { return this.each(x, y, w, h, k => { this.G.t[k] = 0; if (back) this.G.b[k] = back; }); }
  back(x, y, w, h, m = 1) { return this.each(x, y, w, h, k => { this.G.b[k] = m; }); }
  hole(x, y, w, h) { return this.back(x, y, w, h, 0); }
  plat(x, y, w) { return this.each(x, y, w, 1, k => { this.G.t[k] = 8; }); }
  belt(x, y, w, v) { return this.each(x, y, w, 1, k => { this.G.v[k] = v; }); }
  // steps of one, up (d = 1) or down (d = -1) to the right, solid underneath for `deep`
  stairs(x, y, n, d = 1, run = 1, m = 1, deep = 3) { for (let i = 0; i < n; i++) this.fill(x + i * run, y + i * d - deep + 1, run, deep, m); return this; }
  steps(x, y, n, dx, dy, w) { for (let i = 0; i < n; i++) this.plat(x + i * dx, y + i * dy, w); return this; }
  add(k, x, y, o = {}) { this.ents.push({ k, x, y, ...o }); return this; }
  foe(k, x, y, o = {}) { return this.add(k, x + .5, y, { foe: 1, ...o }); }
  foes(k, y, xs, o) { xs.forEach(x => this.foe(k, x, y, o)); return this; }
  item(k, x, y) { return this.add('item', x + .5, y + .6, { it: k }); }
  crate(x, y, it = null) { this.G.t[y * this.W + x] = 9; return this.add('crate', x + .5, y, { it }); }
  barrel(x, y) { return this.add('barrel', x + .5, y); }
  crack(x, y, w, h) { this.each(x, y, w, h, k => { this.G.t[k] = 9; }); return this.add('crack', x, y, { w, h }); }
  door(x, y, w, h, id) { this.each(x, y, w, h, k => { this.G.t[k] = 9; }); return this.add('door', x, y, { w, h, id }); }
  key(x, y, id) { return this.add('switch', x + .5, y, { id }); }
  jar(x, y) { this.jars++; return this.add('jar', x + .5, y + .6, { n: this.jars - 1 }); }
  lamp(x, y) { return this.add('lamp', x + .5, y); }
  spark(x, y, n = 1, dx = 1, dy = 0) { for (let i = 0; i < n; i++) this.add('spark', x + .5 + i * dx, y + .6 + i * dy); return this; }
  arc(x, y, n, w, h) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; this.add('spark', x + t * w, y + 4 * h * t * (1 - t) + .6); } return this; }
  mover(x, y, w, o) { return this.add('mover', x, y, { w, ...o }); }
  pad(x, y, w = 1.3, v = 28, s = 1) { this.G.pads.push({ x: x + .5, y, w, v, s }); return this; }
  thorns(x, y, w, up = 1) { return this.add('thorns', x, y, { w, up }); }
  jet(x, y, h, o = {}) { return this.add('jet', x + .5, y, { h, ...o }); }
  press(x, y, w, h, o = {}) { return this.add('press', x, y, { w, h, ...o }); }
  water(x, y, w, h, o = {}) { this.G.water.push({ x, y, w, h, ...o }); return this; }
  sign(x, y, s) { return this.add('sign', x + .5, y, { s }); }
  prop(m, x, y, z = -1.8, o = {}) { this.deco.push({ m, x, y, z, ...o }); return this; }
  ambush(x, w, y0, y1, it, ...waves) { this.ambushes.push({ x, w, y0, y1, it, waves }); return this; }
  boss(k, x, y, arena) { this.bossAt = { k, x, y, arena }; return this; }
  // put a floor under a point: used by the scatterers
  floorAt(x, y) { x = floor(x); y = floor(y); while (y > 0 && !this.G.t[y * this.W + x]) y--; return y + 1; }
}
