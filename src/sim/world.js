// The rules of the game. No drawing here; what happened each step comes out as a list of events.
import { stepBody, newBody, solid, HT, HW } from './body.js';
import { FOES, stepFoe, drop } from './foes.js';
import { BOSSES } from './bosses.js';
import { makeRng, sin, cos, abs, min, max, floor, hypot, atan2, sign, PI, TAU, clamp, lerp, wrapA, approach, sat } from '../core/math.js';
export const DT = 1 / 60;
export const VW = 15.5;
export const VH = 8.8;
export const LEVELS = { easy: { name: 'GENTLE', hp: 10, rate: .62, speed: .78, foe: .8, boss: .72, lives: 9, cont: 99 }, medium: { name: 'PROPER', hp: 8, rate: 1, speed: 1, foe: 1, boss: 1, lives: 4, cont: 5 }, hard: { name: 'ROARING', hp: 6, rate: 1.4, speed: 1.22, foe: 1.3, boss: 1.3, lives: 3, cont: 3 } };
export const WEAPONS = ['candle', 'fountain', 'shriek'];
export const MAXLV = 4;
const NOTHING = { x: 0, y: 0, fire: 0, jump: 0, J: 0, K: 0, F: 0, S: 0, hold: 0 };
export class World {
  // carry: what Posy brings from the stage before
  constructor(plan, { level = 'medium', seed = 1, carry = null, stage = null } = {}) {
    this.plan = plan; this.S = stage; this.G = plan.G; this.level = level; this.D = LEVELS[level]; this.r = makeRng(seed); this.t = 0; this.ev = []; this.foes = []; this.shots = []; this.bul = []; this.items = []; this.things = []; this.id = 1; this.done = 0; this.over = false; this.fly = !!(stage && stage.fly); this.stats = { t: 0, kills: 0, foes: 0, sparks: 0, sparkMax: 0, jars: [], dead: 0, hits: 0 };
    for (const e of plan.ents) this.place({ ...e }); this.stats.foes = this.foes.length; this.jarMax = plan.jars; const c = carry || { lives: this.D.lives, score: 0, w: 'candle', lv: { candle: 1, fountain: 0, shriek: 0 }, fin: 2, sparks: 0, cont: this.D.cont }; this.lives = c.lives; this.score = c.score; this.sparks = c.sparks; this.cont = c.cont; this.chain = 0; this.chainT = 0; this.best = 0;
    this.p = Object.assign(newBody(plan.start[0] + .5, plan.start[1]), { hp: this.D.hp, max: this.D.hp, inv: 1.5, w: c.w, lv: { ...c.lv }, fin: c.fin, cd: 0, ax: 1, ay: 0, alive: true, dead: 0, fire: 0, hurt: 0 }); this.back = { x: this.p.x, y: this.p.y }; this.cam = { x: this.p.x, y: this.p.y + 3, vx: 0, ly: this.p.y }; this.scroll = 0; this.boss = null; this.lock = null; this.clampCam(); this.cam.px = this.cam.x; this.cam.py = this.cam.y; this.fin = null; this.lampsLit = 0;
  }
  get carry() { const p = this.p; return { lives: this.lives, score: this.score, w: p.w, lv: { ...p.lv }, fin: max(1, p.fin), sparks: this.sparks, cont: this.cont }; }
  emit(e, x, y, o) { this.ev.push(Object.assign({ e, x, y }, o)); }
  place(e) {
    e.lock = e.id; e.id = this.id++; e.t = this.r() * 6; if (e.foe) { const F = FOES[e.k]; if (!F) throw new Error('no such creature ' + e.k); Object.assign(e, { hp: F.hp * this.D.foe * (e.big || 1), w: F.w, h: F.h, vx: 0, vy: 0, face: -1, st: 0, stT: this.r(), flash: 0, seed: this.r(), cd: 1 + this.r() * 1.5, awake: false }); e.max = e.hp; e.x0 = e.x; e.y0 = e.y; this.foes.push(e); return e; }
    if (e.k === 'item' || e.k === 'spark' || e.k === 'jar') { e.still = true; if (e.k === 'spark') this.stats.sparkMax++; this.items.push(e); return e; }
    if (e.k === 'mover') { Object.assign(e, { x0: e.x, y0: e.y, vx: 0, vy: 0, ph: e.ph || 0 }); this.moveMover(e, 0); this.G.movers.push(e); } if (e.k === 'crate') e.hp = 2; if (e.k === 'barrel') e.hp = 2; this.things.push(e); return e;
  }
  // ---------------------------------------------------------------- one step
  step(I = NOTHING) {
    const dt = DT, p = this.p; this.ev = []; this.t += dt; if (!this.done && !this.over) this.stats.t += dt; this.I = I; if (this.done) I = { ...NOTHING }; if (this.chainT > 0 && (this.chainT -= dt) <= 0) this.chain = 0;
    this.stepThings(dt); if (p.alive) this.fly ? this.stepFly(I, dt) : this.stepPlayer(I, dt); else { p.dead += dt; if (p.dead > 1.5 && !this.over) this.again(); }
    this.stepShots(dt); this.stepFoes(dt); if (this.boss) { BOSSES[this.boss.k].step(this, this.boss, dt); if (this.boss && this.boss.gone) { this.boss = null; this.win(); } } if (!this.done && p.alive) { this.stepAmbush(dt); this.stepDrift(dt); } this.stepBul(dt); this.stepItems(dt); this.stepFin(dt); this.stepCam(dt); if (this.done) this.done += dt; return this.ev;
  }
  stepPlayer(I, dt) {
    const p = this.p, n = this.ev.length; p.ox = p.x; p.oy = p.y; stepBody(this.G, p, I, dt, this.ev); for (let i = n; i < this.ev.length; i++) if (this.ev[i].e === 'kick') this.blast(this.ev[i]);
    // aiming: eight ways, or anywhere with a right stick
    if (I.ax || I.ay) { const l = hypot(I.ax, I.ay); p.ax = I.ax / l; p.ay = I.ay / l; if (abs(p.ax) > .2) p.face = sign(p.ax); } else { let ax = I.x, ay = I.y; if (ay < 0 && p.ground && !ax) ay = 0; if (!ax && !ay) ax = p.face; const l = hypot(ax, ay) || 1; p.ax = ax / l; p.ay = ay / l; }
    p.duck = p.ground && I.y < 0 && !I.x; this.arms(I, dt); if (p.y < -3) { p.hp = 0; this.die(); } if (this.lock) { p.x = clamp(p.x, this.lock.x + .6, this.lock.x + this.lock.w - .6); }
    const B = this.plan.bossAt; if (B && !this.boss && !this.bossDone && p.x > B.arena.x + 5 && p.x < B.arena.x + B.arena.w && p.y > B.arena.y - 2 && p.y < B.arena.y + B.arena.h) this.startBoss();
  }
  // riding the rocket: free flight inside a picture that moves by itself
  stepFly(I, dt) {
    const p = this.p, G = this.G; p.ox = p.x; p.oy = p.y; const v = this.lock ? 0 : (this.S.fly.v || 6), sp = 11.5; p.vx = approach(p.vx, I.x * sp, 90 * dt); p.vy = approach(p.vy, I.y * sp, 90 * dt); p.kcd -= dt; p.jet -= dt; p.face = 1; p.ax = 1; p.ay = 0; if (I.ax || I.ay) { const l = hypot(I.ax, I.ay); p.ax = I.ax / l; p.ay = I.ay / l; } if (I.K && p.kcd <= 0) { p.kcd = .9; this.emit('kick', p.x, p.y + .4, { dx: 0, dy: 0, fly: 2 }); this.blast(this.ev[this.ev.length - 1]); }
    const c = this.cam, hx = 1.2, y0 = -.35, y1 = .95; let nx = clamp(p.x + (p.vx + v) * dt, c.x - VW + 1.8, c.x + VW - 2), ny = clamp(p.y + p.vy * dt, c.y - VH + .9, c.y + VH - 1.6); const hit = (x, y) => G.box(x - hx, y + y0, x + hx, y + y1); if (hit(nx, p.y)) { if (nx < c.x - VW + 2.2 || hit(p.x, p.y)) { this.hurt(2, p.x + 1, p.y); for (let r = .5; r < 16; r += .5) { const s = [1, -1].find(s => !hit(nx, p.y + s * r) && abs(p.y + s * r - c.y) < VH - 1); if (s) { ny = p.y + s * r; break; } } p.inv = max(p.inv, 1.2); } else { nx = p.x; } this.graze(p.x + hx, p.y); } if (hit(nx, ny)) { ny = p.y; this.graze(p.x, p.y + sign(p.vy)); } p.x = nx; p.y = ny; p.ground = false; this.arms(I, dt);
    const B = this.plan.bossAt; if (B && !this.boss && !this.bossDone && this.cam.x >= B.arena.x + B.arena.w / 2 - .1) this.startBoss();
  }
  graze(x, y) { if (this.t - (this.grz || 0) > .4) { this.grz = this.t; this.hurt(1, x, y); } }
  arms(I, dt) {
    const p = this.p; p.inv -= dt; p.hurt -= dt; p.cd -= dt; p.fire -= dt; if (I.S) { const L = WEAPONS.filter(w => p.lv[w]), i = L.indexOf(p.w); if (L.length > 1) { p.w = L[(i + 1) % L.length]; this.emit('swap', p.x, p.y + 1, { w: p.w }); } }
    if (I.F && p.fin > 0 && !this.fin) { p.fin--; this.fin = { t: 0, n: 0 }; p.inv = max(p.inv, 2.2); this.emit('finale', p.x, p.y); } if (I.fire && p.cd <= 0) this.shoot();
  }
  muzzle() { const p = this.p, y = p.y + (this.fly ? .62 : p.duck ? .55 : .98); return [p.x + p.ax * 1.0, y + p.ay * 1.0]; }
  shoot() {
    const p = this.p, lv = p.lv[p.w] || 1, [x, y] = this.muzzle(), a = atan2(p.ay, p.ax); p.fire = .16; if (this.G.sol(x, y)) { p.cd = .1; this.emit('fizz', x, y); this.shotHitTile(x, y, 1); return; } const add = (k, da, v, o = {}, off = 0) => { const c = cos(a + da), s = sin(a + da); this.shots.push({ id: this.id++, k, x: x - s * off, y: y + c * off, vx: c * v + p.vx * .2 + (this.fly ? this.scrollV() : 0), vy: s * v, a: a + da, t: 0, life: .75, r: .3, dmg: 1, seed: this.r(), hit: null, ...o }); };
    if (p.w === 'candle') { p.cd = .105; const c = (this.cc = (this.cc || 0) + 1) % 5; const o = { c, dmg: 1.05 }; if (lv === 1) add('star', 0, 27, o); if (lv === 2) { add('star', 0, 27, { ...o, dmg: .85 }, .2); add('star', 0, 27, { ...o, dmg: .85 }, -.2); } if (lv >= 3) { add('star', 0, 28, { ...o, dmg: 1.2, r: .38, big: 1 }); add('star', .10, 27, { ...o, dmg: .75 }, .16); add('star', -.10, 27, { ...o, dmg: .75 }, -.16); } if (lv >= 4) { add('star', .24, 25, { ...o, dmg: .6 }, .3); add('star', -.24, 25, { ...o, dmg: .6 }, -.3); } }
    else if (p.w === 'fountain') { p.cd = .045; for (let i = 0; i < [0, 2, 2, 3, 4][lv]; i++) add('spray', (this.r() - .5) * (.36 + lv * .09), 17 + this.r() * 7, { life: .30 + lv * .055 + this.r() * .06, r: .36 + lv * .03, dmg: .36, pierce: 4, c: floor(this.r() * 3), g: 7 }); }
    else { p.cd = .30; for (let i = 0; i < lv; i++) add('rocket', (i - (lv - 1) / 2) * .34, 11, { life: 1.6, r: .34, dmg: 2.5, home: 1, spin: this.r() * 6 }); }
    this.emit('shot', x, y, { w: p.w, a });
  }
  scrollV() { return this.lock ? 0 : this.S.fly.v; }
  // Grumble goes off at close quarters
  blast(e) {
    const X = e.x + e.dx * .9, Y = e.y + e.dy * .9, R = e.fly === 2 ? 4.6 : 2.3; for (const f of this.foes) if (hypot(f.x - X, f.y + f.h / 2 - Y) < R + f.w / 2) { this.hitFoe(f, e.fly === 2 ? 6 : 7, X, Y, 'kick'); f.vx += sign(f.x - this.p.x) * 5; f.vy += 4; } if (this.boss) this.hitBoss(X, Y, R * .7, 7, 'kick'); for (const b of this.bul) if (hypot(b.x - X, b.y - Y) < R + .5) { b.dead = 1; this.emit('pop', b.x, b.y); }
    for (const t of this.things) { if (t.gone) continue; if (t.k === 'crack') { const cx = clamp(X, t.x, t.x + t.w), cy = clamp(Y, t.y, t.y + t.h); if (hypot(cx - X, cy - Y) < 1.7) this.crumble(t); } else if ((t.k === 'crate' || t.k === 'barrel') && hypot(t.x - X, t.y + .5 - Y) < R) this.smash(t); }
  }
  crumble(t) { t.gone = 1; for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) this.G.t[y * this.G.W + x] = 0; this.G.ver = (this.G.ver || 0) + 1; this.emit('crumble', t.x + t.w / 2, t.y + t.h / 2, { w: t.w, h: t.h }); }
  smash(t) {
    if (t.gone) return; t.gone = 1; if (t.k === 'crate') { this.G.t[t.y * this.G.W + floor(t.x)] = 0; this.G.ver = (this.G.ver || 0) + 1; this.emit('crate', t.x, t.y + .5); if (t.it) this.give(t.it, t.x, t.y + .6); else for (let i = 0; i < 4; i++) this.give('spark', t.x, t.y + .6); }
    else { this.emit('barrel', t.x, t.y + .5); const R = 3.1; for (const f of this.foes) if (hypot(f.x - t.x, f.y + f.h / 2 - t.y - .5) < R + f.w / 2) this.hitFoe(f, 10, t.x, t.y, 'boom'); if (this.boss) this.hitBoss(t.x, t.y + .5, R, 10, 'boom'); for (const q of this.things) if (q !== t && !q.gone && (q.k === 'crate' || q.k === 'barrel') && hypot(q.x - t.x, q.y - t.y) < R) q.fuse = .12; else if (!q.gone && q.k === 'crack' && hypot(clamp(t.x, q.x, q.x + q.w) - t.x, clamp(t.y + .5, q.y, q.y + q.h) - t.y - .5) < 2.2) q.fuse = .1; for (const b of this.bul) if (hypot(b.x - t.x, b.y - t.y) < R) b.dead = 1; if (this.p.alive && hypot(this.p.x - t.x, this.p.y - t.y) < 1.6) this.hurt(1, t.x, t.y); }
  }
  give(it, x, y) { const a = this.r() * TAU; this.items.push({ id: this.id++, k: it === 'spark' ? 'spark' : 'item', it, x, y, vx: it === 'spark' ? cos(a) * 5 : 0, vy: 7 + this.r() * 5, t: 0, loose: true }); }
  // ---------------------------------------------------------------- lamps, doors, lifts, pipes
  moveMover(m, dt) { const t = (this.t + m.ph) , ox = m.x, oy = m.y; if (m.R) { const a = t * m.w0 + (m.a0 || 0); m.x = m.x0 + cos(a) * m.R; m.y = m.y0 + sin(a) * m.R; } else { const L = hypot(m.dx || 0, m.dy || 0), T = L / (m.v || 3), k = (1 - cos(t / T * PI * .64)) / 2; m.x = m.x0 + (m.dx || 0) * k; m.y = m.y0 + (m.dy || 0) * k; } if (dt) { m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt; } }
  stepThings(dt) {
    const p = this.p, near = (x, y) => abs(x - this.cam.x) < 24 && abs(y - this.cam.y) < 16; for (const t of this.things) {
      if (t.gone) continue; if (t.k === 'mover') { t.ox = t.x; t.oy = t.y; this.moveMover(t, dt); continue; } if (t.fuse > 0 && (t.fuse -= dt) <= 0) { t.k === 'crack' ? this.crumble(t) : this.smash(t); continue; } if (!near(t.x, t.y)) continue;
      if (t.k === 'lamp') { if (!t.lit && p.alive && (this.fly ? p.x > t.x : abs(p.x - t.x) < 1.5 && p.y > t.y - 1 && p.y < t.y + 8 && (p.y < t.y + 2 || this.G.ray(t.x, t.y + 1.5, 0, 1, p.y - t.y - 1) === null))) { t.lit = this.t; this.back = { x: t.x, y: t.y, lamp: t }; this.lampsLit++; this.score += 500; if (p.hp < p.max) p.hp = min(p.max, p.hp + 3); this.emit('lamp', t.x, t.y + 2.4); } }
      else if (t.k === 'switch') { if (!t.on && p.alive && abs(p.x - t.x) < .9 && abs(p.y - t.y) < 1) { t.on = 1; this.emit('switch', t.x, t.y); for (const d of this.things) if (d.k === 'door' && d.lock === t.lock && !d.gone) { d.gone = 1; for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) this.G.t[y * this.G.W + x] = 0; this.G.ver = (this.G.ver || 0) + 1; this.emit('door', d.x + d.w / 2, d.y + d.h / 2, { d }); } } }
      else if (t.k === 'sign') { if (p.alive && abs(p.x - t.x) < 2.2 && abs(p.y - t.y) < 2) this.emit('sign', t.x, t.y, { s: t.s }); }
      else if (t.k === 'thorns') { if (p.alive && p.x > t.x - .1 && p.x < t.x + t.w + .1 && (t.up > 0 ? p.y < t.y + .55 && p.y > t.y - .4 : p.y + HT > t.y - .5 && p.y + HT < t.y + .4)) this.hurt(2, p.x, t.y, t.up > 0 ? 15 : 0); }
      else if (t.k === 'jet') { const c = t.per || 3, on = t.dur || 1.1, q = (this.t + (t.ph || 0)) % c; const was = t.on; t.warn = q > c - on - .6 && q <= c - on; t.on = q > c - on; if (t.on && !was) this.emit('jet', t.x, t.y, { j: t }); const h = t.on ? t.h * min(1, (q - c + on) * 6) : 0; t.now = h; const d = t.dir || 1; if (h && p.alive && abs(p.x - t.x) < .75 && (d > 0 ? p.y < t.y + h && p.y + HT > t.y : p.y < t.y && p.y + HT > t.y - h)) this.hurt(1, t.x, p.y); }
      else if (t.k === 'press') { const c = t.per || 2.8, q = ((this.t + (t.ph || 0)) % c) / c; const o = t.now ?? 0; t.now = q < .55 ? 0 : q < .62 ? (q - .55) / .07 : q < .74 ? 1 : 1 - (q - .74) / .26; t.shake = q > .42 && q < .55; if (t.now === 1 && o < 1) this.emit('press', t.x + t.w / 2, t.y - t.h); const low = t.y - t.h * t.now; if (p.alive && t.now > .1 && q < .76 && p.x > t.x - .25 && p.x < t.x + t.w + .25 && p.y + HT > low && p.y < t.y) this.hurt(3, t.x + t.w / 2, p.y); }
    }
  }
  // ---------------------------------------------------------------- fireworks in the air
  target(s) { let b = null, bd = 15; const see = (x, y, w = 0) => { if (abs(x - this.cam.x) > VW + 1 || abs(y - this.cam.y) > VH + 1) return; const d = hypot(x - s.x, y - s.y), da = abs(wrapA(atan2(y - s.y, x - s.x) - s.a)); const q = d * (1 + da * .5) + w; if (q < bd && da < 2.2) { bd = q; b = [x, y]; } }; for (const f of this.foes) if (f.awake && !f.hide) see(f.x, f.y + f.h / 2); if (this.boss) for (const h of this.boss.hit || []) if (h.weak) see(h.x, h.y, -4); return b; }
  stepShots(dt) {
    const G = this.G; for (const s of this.shots) {
      s.ox = s.x; s.oy = s.y; s.t += dt; if (s.t > s.life) { s.dead = 1; if (s.k !== 'spray') this.emit('fade', s.x, s.y, { k: s.k, c: s.c }); continue; } if (s.home && s.t > .1) { const q = this.target(s); if (q) { const d = wrapA(atan2(q[1] - s.y, q[0] - s.x) - s.a); s.a += clamp(d, -9 * dt, 9 * dt); } const v = min(24, 11 + s.t * 26); s.vx = cos(s.a) * v + (this.fly ? this.scrollV() : 0); s.vy = sin(s.a) * v; } if (s.g) s.vy -= s.g * dt; const n = max(1, floor(hypot(s.vx, s.vy) * dt / .3)); for (let i = 0; i < n && !s.dead; i++) { s.x += s.vx * dt / n; s.y += s.vy * dt / n; if (G.sol(s.x, s.y)) { this.shotHitTile(s.x, s.y, s.dmg); s.dead = 1; this.emit('burst', s.x - s.vx * dt / n, s.y - s.vy * dt / n, { k: s.k, c: s.c, wall: 1 }); if (s.k === 'rocket') this.splash(s); break; } this.shotHit(s); }
    } this.shots = this.shots.filter(s => !s.dead);
  }
  shotHitTile(x, y, d) { const tx = floor(x), ty = floor(y); if (G9(this.G, tx, ty)) for (const t of this.things) if (!t.gone && t.k === 'crate' && t.y === ty && floor(t.x) === tx) { t.hp -= d; t.hitT = this.t; if (t.hp <= 0) this.smash(t); } }
  shotHit(s) {
    for (const t of this.things) if (t.k === 'barrel' && !t.gone && abs(s.x - t.x) < .6 && s.y > t.y - .1 && s.y < t.y + 1.2) { t.hp -= s.dmg; s.dead = 1; this.emit('hit', s.x, s.y, { k: s.k, c: s.c }); if (t.hp <= 0) this.smash(t); return; }
    for (const f of this.foes) { if (f.dead || f.hide || !f.awake || abs(s.x - f.x) > f.w / 2 + s.r || s.y < f.y - s.r || s.y > f.y + f.h + s.r) continue; if (s.pierce) { s.hit = s.hit || []; if (s.hit.includes(f.id)) continue; s.hit.push(f.id); } const ok = this.hitFoe(f, s.dmg, s.x, s.y, s.k, s.vx); if (!ok) { s.dead = 1; this.emit('clank', s.x, s.y); return; } this.emit('hit', s.x, s.y, { k: s.k, c: s.c }); if (s.k === 'rocket') this.splash(s); if (!s.pierce || s.hit.length > s.pierce) { s.dead = 1; return; } }
    if (this.boss && !s.bh) { const r = this.hitBoss(s.x, s.y, s.r, s.dmg, s.k); if (r) { if (s.pierce) { s.bh = 1; if (r > 1) s.dead = 1; } else s.dead = 1; this.emit(r > 1 ? 'clank' : 'hit', s.x, s.y, { k: s.k, c: s.c }); if (s.k === 'rocket' && r === 1) this.splash(s); } }
  }
  splash(s) { for (const f of this.foes) if (!f.dead && f.awake && hypot(f.x - s.x, f.y + f.h / 2 - s.y) < 1.7 + f.w / 2) this.hitFoe(f, 1, s.x, s.y, 'splash'); }
  hitFoe(f, d, x, y, k, vx = 0) {
    if (f.dead) return true; const F = FOES[f.k]; if (F.guard && F.guard(this, f, x, y, k, vx)) return false; f.awake = true; f.hp -= d; f.flash = 1; if (f.hp > 0) return true; f.dead = 1; this.stats.kills++; this.chain++; this.chainT = 2.4; this.best = max(this.best, this.chain); const m = min(8, 1 + floor(this.chain / 4)); this.score += F.score * m; this.emit('die', f.x, f.y + f.h / 2, { f, m, pts: F.score * m }); if (F.die) F.die(this, f); if (f.it) this.give(f.it, f.x, f.y + f.h / 2); else { const n = F.loot ?? 1; for (let i = 0; i < n; i++) if (this.r() < .75) this.give('spark', f.x, f.y + f.h / 2); if (this.r() < .035 + (this.p.hp <= 3 ? .05 : 0)) this.give('fuse', f.x, f.y + f.h / 2); } return true;
  }
  // 0: missed, 1: hurt it, 2: bounced off
  hitBoss(x, y, r, d, k) { const b = this.boss; if (!b || b.dying || b.st === 'enter') return 0; let res = 0; for (const h of b.hit) if (hypot(x - h.x, y - h.y) < h.r + r) { if (h.weak) { b.hp -= d * (h.weak === true ? 1 : h.weak); b.flash = 1; if (h.on) h.on(d, k); if (b.hp <= 0) { b.hp = 0; b.dying = 1e-3; this.bul.forEach(q => { q.dead = 1; this.emit('pop', q.x, q.y); }); this.foes.forEach(f => { if (abs(f.x - b.x) < 40) { f.hp = 0; f.dead = 1; this.emit('die', f.x, f.y + f.h / 2, { f, m: 1, pts: 0 }); } }); this.score += 20000; this.emit('bossdie', b.x, b.y); } return 1; } if (h.on) h.on(d, k); res = 2; } return res; }
  startBoss() { const B = this.plan.bossAt; this.bossDone = true; this.lock = B.arena; this.boss = Object.assign({ k: B.k, x: B.x, y: B.y, t: 0, stT: 0, st: 'enter', n: 0, flash: 0, hit: [], a: B.arena, face: -1 }, {}); BOSSES[B.k].init(this, this.boss); this.boss.hp = this.boss.max = BOSSES[B.k].hp * this.D.boss; this.foes = this.foes.filter(f => f.x < B.arena.x - 3); this.emit('boss', B.x, B.y, { k: B.k }); }
  win() { if (this.done) return; this.done = 1e-3; this.emit('win', this.p.x, this.p.y); }
  // ---------------------------------------------------------------- creatures and what they throw
  stepFoes(dt) {
    const p = this.p, c = this.cam; for (const f of this.foes) { f.ox = f.x; f.oy = f.y; if (f.dead) continue; const dx = abs(f.x - c.x), dy = abs(f.y - c.y); if (!f.awake) { if (dx < VW + 2.5 && dy < VH + 3) f.awake = true; else continue; } else if (dx > VW + 16 || dy > VH + 16) { if (this.fly && f.x < c.x) f.dead = 1; else if (!f.child) { f.awake = false; if (dx > VW + 20) { f.x = f.x0; f.y = f.y0; f.vx = f.vy = 0; } } else f.dead = 1; continue; } f.t += dt; f.stT += dt; f.flash *= .8; stepFoe(this, f, dt); if (p.alive && !f.hide && !f.soft && abs(p.x - f.x) < f.w / 2 + HW - .08 && p.y < f.y + f.h - .1 && p.y + (p.duck ? 1 : HT) > f.y + .1) this.hurt(FOES[f.k].dmg || 1, f.x, f.y); if (f.y < -4) f.dead = 1; } this.foes = this.foes.filter(f => !f.dead);
  }
  fire(x, y, a, v, o = {}) { if (this.bul.length > 160) return; const s = v * this.D.speed; this.bul.push({ id: this.id++, k: 'drop', x, y, vx: cos(a) * s, vy: sin(a) * s, t: 0, life: 6, r: .24, g: 0, dmg: 1, ...o }); this.emit('spit', x, y, { k: o.k }); }
  aimAt(x, y) { return atan2(this.p.y + .9 - y, this.p.x - x); }
  stepBul(dt) { const p = this.p, c = this.cam; for (const b of this.bul) { b.ox = b.x; b.oy = b.y; b.t += dt; if (b.g) b.vy -= b.g * dt; if (b.wob) { const a = atan2(b.vy, b.vx) + sin(b.t * 6) * b.wob * dt, v = hypot(b.vx, b.vy); b.vx = cos(a) * v; b.vy = sin(a) * v; } b.x += (b.vx + (this.fly ? this.scrollV() : 0)) * dt; b.y += b.vy * dt; if (b.t > b.life || abs(b.x - c.x) > VW + 5 || abs(b.y - c.y) > VH + 8) { b.dead = 1; continue; } if (!b.ghost && this.G.sol(b.x, b.y)) { b.dead = 1; this.emit('plip', b.x, b.y); if (b.land) b.land(this, b); continue; } if (p.alive && p.inv <= 0) { const y0 = p.y + .25, y1 = p.y + (p.duck ? .85 : 1.45), q = clamp(b.y, y0, y1); if (hypot(b.x - p.x, b.y - q) < b.r + .24) { b.dead = 1; this.hurt(b.dmg, b.x, b.y); } } } this.bul = this.bul.filter(b => !b.dead); }
  hurt(d, x, y, hop = 0) {
    const p = this.p; if (!p.alive || p.inv > 0 || this.done || (this.boss && this.boss.dying)) return; p.hp -= d; p.inv = 1.35; p.hurt = .3; this.stats.hits++; this.chain = 0; if (!this.fly) { p.vx = sign(p.x - x || 1) * 6; p.vy = max(p.vy, hop || 7); p.ground = false; } else p.vy += 2; this.emit('ouch', p.x, p.y + 1, { d }); if (p.hp <= 0) this.die();
  }
  die() { const p = this.p; if (!p.alive) return; p.hp = 0; p.alive = false; p.dead = 0; this.stats.dead++; this.lives--; this.emit('dead', p.x, p.y + 1); }
  // ---------------------------------------------------------------- company
  // a clear place for somebody to arrive: from above if the sky is open, otherwise round a corner
  arrive(x0, x1) {
    const c = this.cam, p = this.p, G = this.G, hi = c.y + VH + 1.2; for (let n = 0; n < 24; n++) { const x = lerp(x0, x1, this.r()); if (abs(x - p.x) < 3.5) continue; let y = p.y + 1; for (let i = 0; i < 6 && G.box(x - .5, y, x + .5, y + 1.4); i++) y++; if (G.box(x - .5, y, x + .5, y + 1.4)) continue; const fl = G.ray(x, y, 0, -1, 14); if (fl === null || G.wet(x, y - fl + .5) || G.at(x, y - fl) === 0) continue; const y1 = y; while (y < hi && !G.box(x - .5, y + .5, x + .5, y + 2.2)) y += .5; if (y < hi && (y - y1 < 2.5 || n < 8)) continue; return [x, y - (y < hi ? .3 : 0)]; } return null;
  }
  spawn(k, x0, x1, o = {}) { const q = this.arrive(x0, x1); if (!q) return null; const f = this.place({ k, foe: 1, x: q[0], y: q[1], child: 1, awake: true, ...o }); if (k === 'dribble') f.float = 1; f.face = sign(this.p.x - f.x) || 1; f.awake = true; return f; }
  // the street is closed until everybody has gone home
  stepAmbush(dt) {
    const p = this.p, A = this.amb; if (!A) { if (this.lock || this.boss) return; for (const a of this.plan.ambushes) if (!a.done && p.x > a.x + (a.x < 10 ? 16 : 7) && !p.wet && p.x < a.x + a.w - 7 && p.y >= a.y0 && p.y < a.y1) { this.amb = { a, n: -1, t: 0, L: [], q: [] }; this.lock = { x: a.x, y: 0, w: a.w, h: this.G.H }; this.emit('ambush', p.x, p.y); return; } return; }
    // never keep anybody shut in who has fallen out of it, or who has been at it for too long
    A.all = (A.all || 0) + dt; A.out = p.wet || p.y < A.a.y0 - 1.5 ? (A.out || 0) + dt : 0; if (A.out > .4 || A.all > 60) { A.a.done = 1; this.amb = null; this.lock = null; this.emit('clear', p.x, p.y, { quiet: 1 }); return; }
    A.t += dt; if (A.q.length && A.t > .4) { if (this.spawn(A.q[0], A.a.x + 1, A.a.x + A.a.w - 1)) A.L.push(this.foes[this.foes.length - 1]); else if ((A.miss = (A.miss || 0) + 1) < 20) return; A.miss = 0; A.q.shift(); A.t = 0; return; }
    A.L = A.L.filter(f => !f.dead && this.foes.includes(f)); A.old = A.L.length ? (A.old || 0) + dt : 0; if (A.old > 5) { A.old = 0; for (const f of A.L) { const l = hypot(f.x - p.x, f.y - p.y) || 1; if (abs(f.y - this.cam.y) < VH && abs(f.x - this.cam.x) < VW && f.y > p.y - 4 && this.G.ray(p.x, p.y + 1, (f.x - p.x) / l, (f.y - p.y) / l, l - .5) === null) continue; const q = this.arrive(A.a.x + 1, A.a.x + A.a.w - 1); if (q) { f.x = q[0]; f.y = q[1]; f.vy = 0; if (f.k === 'dribble') f.float = 1; } } }
    if (A.q.length || A.L.length || A.t < (A.n < 0 ? 1 : .5)) return; A.n++; A.old = 0; if (A.n < A.a.waves.length) { A.q = A.a.waves[A.n].flatMap(([k, n]) => Array(max(1, Math.round(n * { easy: .7, medium: 1, hard: 1.35 }[this.level]))).fill(k)); A.t = 0; return; } A.a.done = 1; this.amb = null; this.lock = null; this.score += 3000; const q = this.arrive(p.x - 5, p.x + 5) || [p.x, p.y + 3]; this.give(A.a.it, q[0], min(q[1], p.y + 5)); this.emit('clear', p.x, p.y);
  }
  // and nobody is ever quite alone in the rain
  stepDrift(dt) { const L = this.S && this.S.drift, p = this.p; if (!L || this.lock || this.fly || this.plan.bossAt && p.x > this.plan.bossAt.arena.x - 12 && abs(p.y - this.plan.bossAt.arena.y) < 30) return; const d = this.dr ??= { t: 4, x: p.x, y: p.y, far: 0 }; d.far += abs(p.x - d.x) + abs(p.y - d.y); d.x = p.x; d.y = p.y; if ((d.t -= dt) > 0 || d.far < 9 || this.foes.filter(f => f.awake).length > 5) return; d.t = { easy: 3.4, medium: 2, hard: 1.3 }[this.level] * (.7 + .6 * this.r()); d.far = 0; this.spawn(L[floor(this.r() * L.length)], p.x + (p.face > 0 ? 2 : -14), p.x + (p.face > 0 ? 14 : -2)); }
  // back to the last lamp, with everything Posy was carrying except one level of the weapon in hand
  again(free = false) {
    if (this.lives < 0 && !free) { this.over = true; this.emit('over', 0, 0); return; } const p = this.p, B = this.back; if (this.boss) { this.boss = null; this.bossDone = false; } this.lock = null; this.amb = null; this.bul = []; this.shots = []; this.fin = null; Object.assign(p, newBody(B.x, B.y), { hp: p.max, inv: 2, alive: true, dead: 0, cd: 0 }); if (p.lv[p.w] > 2 && this.level !== 'easy') p.lv[p.w]--; if (p.fin < 1) p.fin = 1; this.cam.x = p.x + (this.fly ? VW - 5 : 0); this.cam.y = p.y + 3; if (this.fly) { p.y = this.cam.y - 2; p.y = B.y; } this.cam.ly = p.y; this.clampCam(); this.cam.px = this.cam.x; this.cam.py = this.cam.y; for (const f of this.foes) { if (f.child) { f.dead = 1; continue; } f.x = f.x0; f.y = f.y0; f.vx = f.vy = 0; f.awake = false; f.st = 0; f.stT = 0; f.hide = false; } this.foes = this.foes.filter(f => !f.dead); this.emit('again', p.x, p.y);
  }
  useContinue() { if (this.cont <= 0) return false; this.cont--; this.lives = this.D.lives - 1; this.score = 0; this.over = false; this.again(true); return true; }
  // ---------------------------------------------------------------- pickings
  stepItems(dt) {
    const p = this.p, G = this.G; for (const i of this.items) { i.ox = i.x; i.oy = i.y; i.t += dt; if (abs(i.x - this.cam.x) > 26 || abs(i.y - this.cam.y) > 20) { if (i.loose && i.t > 15) i.dead = 1; continue; } const dx = p.x - i.x, dy = p.y + .9 - i.y, d = hypot(dx, dy); if (i.loose) { i.vy -= 26 * dt; if (this.fly) { i.vy *= .9; i.vx = -1.5; } const nx = i.x + i.vx * dt, ny = i.y + i.vy * dt; if (G.sol(nx, i.y)) i.vx *= -.5; else i.x = nx; if (G.sol(i.x, ny - .35) || (i.vy < 0 && G.at(i.x, ny - .35) === 8 && G.at(i.x, i.y - .35) !== 8)) { i.vy = i.vy < -3 ? -i.vy * .4 : 0; i.vx *= .7; } else i.y = ny; if (i.t > 14 && i.k === 'spark') i.dead = 1; } if (!p.alive) continue; if (i.k === 'spark' && d < 2.6 && i.t > .35) { i.x += dx / d * 15 * dt; i.y += dy / d * 15 * dt; } if (d < (i.k === 'spark' ? .75 : 1.15) && (i.t > .3 || !i.loose)) this.take(i); } this.items = this.items.filter(i => !i.dead);
  }
  take(i) {
    const p = this.p; i.dead = 1; if (i.k === 'spark') { this.sparks++; this.stats.sparks++; this.score += 50; this.emit('spark', i.x, i.y); if (this.sparks >= 100) { this.sparks -= 100; this.lives++; this.emit('life', p.x, p.y + 2); } return; } if (i.k === 'jar') { this.stats.jars.push(i.n); this.score += 5000; p.hp = p.max; this.emit('jar', i.x, i.y, { n: i.n }); return; }
    const k = i.it; this.score += 300; if (WEAPONS.includes(k)) { if (p.lv[k] && p.w === k) p.lv[k] = min(MAXLV, p.lv[k] + 1); else if (!p.lv[k]) p.lv[k] = max(1, min(2, p.lv[p.w])); p.w = k; } else if (k === 'powder') { if (p.lv[p.w] < MAXLV) p.lv[p.w]++; else this.score += 2000; } else if (k === 'fuse') p.hp = min(p.max, p.hp + 4); else if (k === 'finale') p.fin = min(6, p.fin + 1); else if (k === 'egg') this.lives++; this.emit('take', i.x, i.y, { it: k });
  }
  // the Finale: every firework in the bag, all at once
  stepFin(dt) { const f = this.fin; if (!f) return; const o = f.t; f.t += dt; while (f.n < 16 && f.n * .1 + .25 < f.t) { f.n++; const x = this.cam.x + (this.r() - .5) * VW * 1.8, y = this.cam.y + (this.r() - .35) * VH * 1.5; this.emit('shell', x, y, { n: f.n }); for (const q of this.foes) if (q.awake && abs(q.x - this.cam.x) < VW + 1 && abs(q.y - this.cam.y) < VH + 1) this.hitFoe(q, 3, x, y, 'finale'); if (this.boss) { const h = this.boss.hit.find(h => h.weak); if (h) this.hitBoss(h.x, h.y, .1, 2.6, 'finale'); } this.bul.forEach(b => { b.dead = 1; this.emit('pop', b.x, b.y); }); } if (f.t > 2.1 && o <= 2.1) this.fin = null; }
  // ---------------------------------------------------------------- the picture follows
  stepCam(dt) {
    const c = this.cam, p = this.p; c.px = c.x; c.py = c.y; if (this.lock) { const a = this.lock, tx = clamp(p.x, a.x + min(VW, a.w / 2), a.x + a.w - min(VW, a.w / 2)), ty = clamp(p.y + 3, a.y + min(VH, a.h / 2), a.y + a.h - min(VH, a.h / 2)); c.x += clamp((tx - c.x) * 3 * dt, -12 * dt, 12 * dt); c.y += clamp((ty - c.y) * 3 * dt, -12 * dt, 12 * dt); return; }
    if (this.fly) { if (p.alive) { const B = this.plan.bossAt; c.x = min(c.x + this.S.fly.v * dt, B.arena.x + B.arena.w / 2); const ty = this.S.fly.path(c.x); c.y += (ty - c.y) * min(1, 2 * dt); } return; } if (!p.alive) return;
    const look = p.face * 3.2 + clamp(p.vx * .12, -1.4, 1.4); c.vx += (look - c.vx) * min(1, 2.2 * dt); if (p.ground || p.wet || p.y < c.ly || p.y > c.ly + 5.5) c.ly += (p.y - c.ly) * min(1, (p.y < c.ly ? 9 : 5) * dt); const up = this.I && p.ground && !this.I.x && abs(this.I.y) && !this.I.fire ? this.I.y * 4 : 0; c.up = (c.up || 0) + (up - (c.up || 0)) * min(1, 1.6 * dt); c.x += (p.x + c.vx - c.x) * min(1, 9 * dt); c.y += (c.ly + 3.8 + c.up - c.y) * min(1, 9 * dt); this.clampCam();
  }
  clampCam() { const c = this.cam; c.x = clamp(c.x, VW + 1, max(VW + 1, this.G.W - VW - 1)); c.y = clamp(c.y, VH + (this.S?.low ?? .3), max(VH, this.G.H - VH - 1)); }
}
const G9 = (G, x, y) => x >= 0 && y >= 0 && x < G.W && y < G.H && G.t[y * G.W + x] === 9;
void solid; void drop; void lerp; void sat; void PI;
