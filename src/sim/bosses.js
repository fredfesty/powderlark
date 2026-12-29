// Six very large problems. Each keeps a list of round targets in b.hit; the weak ones are where it hurts.
import { sin, cos, abs, min, max, floor, hypot, atan2, sign, PI, TAU, clamp, approach, lerp, damp, smooth, wrapA } from '../core/math.js';
import { HT } from './body.js';
const go = (b, st) => { b.st = st; b.stT = 0; b.n = 0; b.done = 0; };
const touch = (w, x, y, r, d = 2) => { const p = w.p; if (p.alive && p.inv <= 0) { const q = clamp(y, p.y + .2, p.y + HT - .2); if (hypot(p.x - x, q - y) < r + .3) { w.hurt(d, x, y); return true; } } return false; };
const every = (b, s, dt) => floor(b.stT / s) !== floor((b.stT - dt) / s);
const rage = b => 1 - b.hp / b.max;
const dying = (w, b, dt, T = 4) => { b.dying += dt; if (floor(b.dying * 7) !== floor((b.dying - dt) * 7)) w.emit('bossboom', b.x + (w.r() - .5) * (b.R || 7), b.y + (w.r() - .5) * (b.R || 7) * .7, { a: b.dying }); if (b.dying > T) { b.gone = true; w.emit('bossend', b.x, b.y, { k: b.k }); } };
const brood = (w, b, k, x, y, o = {}) => { if (w.foes.length < 9) w.place({ k, foe: 1, x, y, child: 1, ...o }); };
// a wave that runs along the ground
const wave = (w, x, y, d, v = 8) => w.fire(x, y + .3, d > 0 ? 0 : PI, v, { r: .42, k: 'wave', life: 4, ghost: 0 });
export const BOSSES = {
  // The Harbour Master: a hermit crab that has moved into the lighthouse
  crab: {
    name: 'THE HARBOUR MASTER', title: 'No fires. No fishing. No ball games.', hp: 230,
    init(w, b) { b.fy = b.y; b.x = b.a.x + b.a.w - 8; b.y = b.fy - 9; b.beam = -2; b.R = 9; b.claw = [{ x: b.x - 5, y: b.fy + 2, g: 0 }, { x: b.x - 3, y: b.fy + 3, g: 0 }]; b.home = b.x; },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, fy = b.fy, k = rage(b), x = b.x; b.hit = [{ x: x - 2.7, y: b.y + 4.7, r: 1.2, weak: b.st === 'beam' || b.st === 'tired' ? 1.25 : 1 }, { x: x + .6, y: b.y + 11.4, r: 1.5, weak: b.st === 'beam' ? 1.6 : .7 }, { x: x + .8, y: b.y + 5.5, r: 2.8 }, { x: x + .6, y: b.y + 8.6, r: 2.0 }, { x: b.claw[0].x, y: b.claw[0].y, r: 1.3 }]; if (b.dying) { b.y -= dt * 1.4; dying(w, b, dt); return; }
      const bob = sin(b.t * 2) * .12, rest = [[x - 5.4, fy + 2.4 + sin(b.t * 1.7) * .3], [x - 4, fy + 3.6 + sin(b.t * 1.7 + 1) * .3]]; const cl = b.claw[0], want = rest[0].slice(); let sp = 5;
      if (b.st === 'enter') { b.y = lerp(fy - 9, fy, smooth(0, 2.6, b.stT)); if (b.stT < 2.6 && every(b, .3, dt)) w.emit('rumble', b.x, fy); if (b.stT > 3) go(b, 'walk'); }
      else b.y = fy + bob;
      if (b.st === 'walk') { b.x = damp(b.x, b.home + sin(b.t * .8) * 3 - k * 2, 1.4, dt); if (every(b, 1.1 / w.D.rate, dt)) { const a = w.aimAt(x - 3, b.y + 2.6); for (let i = -1; i < 2; i++) w.fire(x - 3.2, b.y + 2.6, a + i * .22, 6.5); } if (b.stT > 3.2) { b.i = (b.i || 0) + 1; go(b, ['slam', 'beam', 'rain', 'slam', 'beam'][b.i % 5]); if (b.st !== 'rain') w.emit('tell', x - 5, b.y + 4); } }
      else if (b.st === 'slam') { const q = b.stT % 1.35, n = floor(b.stT / 1.35); if (q < .75) { b.sx = b.sx === undefined || q < dt * 2 ? clamp(p.x, b.a.x + 1.5, x - 4) : b.sx; want[0] = b.sx; want[1] = fy + 6.5; sp = 8; } else { want[0] = b.sx; want[1] = fy + .9; sp = 26; } if (q > .92 && b.n <= n) { b.n = n + 1; w.emit('slam', b.sx, fy); wave(w, b.sx - 1, fy, -1, 7); wave(w, b.sx + 1, fy, 1, 7); } cl.g = q < .75 ? 1 : 0; if (n >= 2 + (k > .5 ? 1 : 0)) go(b, 'tired'); }
      else if (b.st === 'beam') { // the lamp looks for you, slowly
        const lx = x + .6, ly = b.y + 11.4, t = b.stT; if (t < 1) b.beam = damp(b.beam, -2.2, 6, dt); else { const a = atan2(p.y + .8 - ly, p.x - lx); b.beam += clamp(wrapA(a - b.beam), -1, 1) * (.75 + k * .4) * w.D.speed * dt; if (t > 1.6 && every(b, .11, dt)) w.fire(lx + cos(b.beam) * 1.6, ly + sin(b.beam) * 1.6, b.beam, 13, { k: 'ray', r: .3, ghost: 0 }); } b.lamp = t > 1.6 ? 1 : t / 1.6; if (t > 4.6) { b.lamp = 0; go(b, 'tired'); } }
      else if (b.st === 'rain') { if (every(b, .16, dt) && b.stT < 2.2) w.fire(b.a.x + 1 + w.r() * (x - b.a.x - 5), fy + 16, -PI / 2, 8 + w.r() * 3); if (every(b, .9, dt) && b.stT < 2.8) brood(w, b, 'dribble', b.a.x + 2 + w.r() * (b.a.w - 18), fy + 13, { float: 1 }); if (b.stT > 3.4) go(b, 'walk'); }
      else if (b.st === 'tired') { if (b.stT > 1.3) go(b, 'walk'); }
      cl.x = approach(cl.x, want[0], abs(want[0] - cl.x) * sp * dt + .02); cl.y = approach(cl.y, want[1], abs(want[1] - cl.y) * sp * dt + .02); b.claw[1].x = rest[1][0]; b.claw[1].y = rest[1][1]; if (b.st === 'slam' && b.stT % 1.35 > .75) touch(w, cl.x, cl.y, 1.1); touch(w, x - 1.6, b.y + 2.4, 2.0);
    },
  },
  // Old Gurgle: forty feet of angry plumbing
  pipe: {
    name: 'OLD GURGLE', title: 'Forty feet of angry plumbing', hp: 330,
    init(w, b) { b.trail = []; b.R = 8; b.N = 16; const a = b.a; b.holes = [[a.x + 3, a.y + 1, 0, 1], [a.x + a.w - 3, a.y + 1, 0, 1], [a.x + 1, a.y + 8, 1, 0], [a.x + a.w - 1, a.y + 8, -1, 0], [a.x + a.w / 2, a.y + a.h - 1, 0, -1], [a.x + a.w / 2, a.y + 1, 0, 1]]; b.x = b.holes[5][0]; b.y = a.y - 12; b.ang = PI / 2; for (let i = 0; i < 200; i++) b.trail.push([b.x, b.y - i * .1, PI / 2]); },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, a = b.a, k = rage(b), seg = i => b.trail[min(b.trail.length - 1, floor((i + 1) * 9))]; const glow = 3 + floor(b.t * .5) % 3 * 4; b.glow = glow; b.hit = [{ x: b.x + cos(b.ang) * .5, y: b.y + sin(b.ang) * .5, r: 1.25, weak: b.st === 'spit' ? 1.5 : .8 }]; for (let i = 0; i < b.N; i++) { const s = seg(i); b.hit.push({ x: s[0], y: s[1], r: .85, weak: i % 4 === 3 ? 1 : 0 }); } if (b.dying) { dying(w, b, dt); return; }
      const mv = v => { b.x += cos(b.ang) * v * dt; b.y += sin(b.ang) * v * dt; b.tr = (b.tr || 0) + v * dt; while (b.tr > .1) { b.tr -= .1; b.trail.unshift([b.x, b.y, b.ang]); if (b.trail.length > 260) b.trail.pop(); } }, turn = (x, y, r) => { b.ang += clamp(wrapA(atan2(y - b.y, x - b.x) - b.ang), -r * dt, r * dt); }; const sp = (8.5 + k * 3) * (.8 + .2 * w.D.speed);
      if (b.st === 'enter') { b.ang = PI / 2; mv(6); if (every(b, .25, dt)) w.emit('rumble', b.x, a.y + 1); if (b.y > a.y + 7) go(b, 'hunt'); }
      else if (b.st === 'hunt') { const cx = a.x + a.w / 2, cy = a.y + a.h * .52; turn(b.stT < 1 ? cx + cos(b.t) * 7 : p.x + sin(b.t * 2) * 3, b.stT < 1 ? cy + 3 : p.y + 1.2 + sin(b.t * 1.7) * 2.5, 1.65 + k * .7); mv(sp); if (every(b, 1.5 / w.D.rate, dt)) { const s = seg(3 + 4 * floor(w.r() * 3)); for (let i = 0; i < 6; i++) w.fire(s[0], s[1], i * TAU / 6 + b.t, 4.6); w.emit('steam', s[0], s[1], { d: 0 }); } if (b.stT > 5.5) go(b, 'climb'); }
      else if (b.st === 'climb') { const tx = b.x < a.x + a.w / 2 ? a.x + 5 : a.x + a.w - 5; turn(tx, a.y + a.h - 4.2, 3.4); mv(sp); if (hypot(b.x - tx, b.y - (a.y + a.h - 4.2)) < 1.6 || b.stT > 3) { go(b, 'spit'); w.emit('tell', b.x, b.y); } }
      else if (b.st === 'spit') { turn(p.x, p.y + .8, 2.8); mv(.9); if (b.stT > .7 && b.stT < 2.6 + k && every(b, .15 / min(1.2, w.D.rate), dt)) w.fire(b.x + cos(b.ang) * 1.3, b.y + sin(b.ang) * 1.3, b.ang + sin(b.stT * 9) * .28, 9.5, { g: 3 }); if (b.stT > 3.1 + k) { if ((b.w = (b.w || 0) + 1) % 2 === 0) for (let i = 0; i < 2; i++) brood(w, b, 'brolly', a.x + 4 + w.r() * (a.w - 8), a.y + a.h - 2.5); go(b, 'hunt'); } }
      if (b.st !== 'enter') { touch(w, b.x, b.y, 1.0); for (let i = 0; i < b.N; i++) { const s = seg(i); if (touch(w, s[0], s[1], .6, 1)) break; } }
    },
    seg: (b, i) => b.trail[min(b.trail.length - 1, floor((i + 1) * 9))],
  },
  // The Thunderhead: weather, with teeth
  whale: {
    name: 'THE THUNDERHEAD', title: 'Weather, with teeth', hp: 430,
    init(w, b) { b.x = b.a.x + b.a.w + 12; b.cy = b.a.y + b.a.h / 2; b.y = b.cy; b.jaw = 0; b.R = 10; b.bolts = []; },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, a = b.a, k = rage(b); b.hit = [{ x: b.x - 6.3, y: b.y + 1.6, r: .95, weak: 1 }, { x: b.x - 5.6, y: b.y - .9, r: 1.3, weak: b.jaw > .5 ? 1.7 : 0 }, { x: b.x - 2, y: b.y + .4, r: 3.3 }, { x: b.x + 2.5, y: b.y + .5, r: 3.4 }, { x: b.x + 6, y: b.y, r: 2.4 }]; if (b.dying) { b.y -= dt * dt * 60 * b.dying * .5; b.jaw = .5 + .5 * sin(b.t * 9); dying(w, b, dt); return; }
      const hx = a.x + a.w - 8.5; let ty = b.cy + sin(b.t * .8) * 3.2, tx = hx + sin(b.t * .5) * 1.2, tj = 0;
      if (b.st === 'enter') { if (b.stT > 3) go(b, 'drops'); }
      else if (b.st === 'drops') { tj = .35; if (every(b, .75 / w.D.rate, dt)) for (let i = 0; i < 7; i++) w.fire(b.x - 7, b.y - .4, PI + (i - 3) * .19 + (b.n++ % 2) * .09, 6.8); if (b.stT > 4) go(b, 'bolts'); }
      else if (b.st === 'bolts') { if (every(b, 1.05 / w.D.rate, dt) && b.stT < 4.2) b.bolts.push({ x: clamp(p.x + (w.r() - .3) * 4, a.x + 1, b.x - 8), t: 0 }); if (b.stT > 5.4) { go(b, 'inhale'); w.emit('tell', b.x - 6, b.y); } }
      else if (b.st === 'inhale') { ty = p.y + 1.2; tj = 1; const s = b.stT; if (s > .8 && s < 3.4) { p.x += (6.2 + 1.2 * k) * dt; p.y += clamp(b.y - .8 - p.y, -1, 1) * 1.6 * dt; if (every(b, .2, dt)) w.emit('suck', b.x - 6, b.y - .8); if (every(b, .42 / w.D.rate, dt)) w.fire(a.x - 1, a.y + 1 + w.r() * (a.h - 2), 0, 8, { k: 'glob', r: .32 }); } if (s > 3.8) go(b, 'gulls'); }
      else if (b.st === 'gulls') { if (every(b, .5, dt) && b.stT < 2.8) brood(w, b, 'gull', a.x + a.w + 1, a.y + 2 + w.r() * (a.h - 4), { m: w.r() < .5 ? 1 : 0, v: 7, amp: 1.2 }); if (b.stT > 4) go(b, 'drops'); }
      b.x = damp(b.x, tx, b.st === 'enter' ? 1.2 : 1.8, dt); b.y = damp(b.y, ty, 1.5, dt); b.jaw = damp(b.jaw, tj, 5, dt); for (const q of b.bolts) { q.t += dt; if (q.t > .75 && !q.hit) { q.hit = 1; w.emit('bolt', q.x, a.y + a.h / 2, { h: a.h }); if (abs(p.x - q.x) < 1.3) w.hurt(2, q.x, p.y); } } b.bolts = b.bolts.filter(q => q.t < 1.05); touch(w, b.x - 5.5, b.y - .3, 1.9); touch(w, b.x - 1.5, b.y, 3.4);
    },
  },
  // Dowager Croak: comes with the furniture
  toad: {
    name: 'DOWAGER CROAK', title: 'Has never once been in a hurry', hp: 480,
    init(w, b) { b.fy = b.y; b.x = b.a.x + b.a.w - 7; b.y = b.fy + 22; b.vx = b.vy = 0; b.sq = 0; b.tongue = 0; b.puff = 0; b.R = 7; b.face = -1; },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, a = b.a, k = rage(b), f = b.face; b.hit = [{ x: b.x + f * 2.0, y: b.y + 3.9, r: 1.25, weak: 1 }, { x: b.x + f * 1.4, y: b.y + 1.5, r: 1.7, weak: b.puff > .4 ? 1.7 : 0 }, { x: b.x - f * .8, y: b.y + 2, r: 2.4 }]; if (b.tongue > .1) b.hit.push({ x: b.x + f * 2.6 + cos(b.ta) * b.tongue, y: b.y + 2.4 + sin(b.ta) * b.tongue, r: .6, weak: 1.4 }); if (b.dying) { b.sq = .2 * sin(b.t * 20); b.puff = min(1.4, b.puff + dt * .4); dying(w, b, dt); return; }
      const air = b.y > b.fy + .01 || b.vy > 0; if (air) { b.vy -= 34 * dt; b.y += b.vy * dt; b.x = clamp(b.x + b.vx * dt, a.x + 3.4, a.x + a.w - 3.4); if (b.y <= b.fy) { b.y = b.fy; b.vy = 0; b.vx = 0; b.sq = .35; w.emit('slam', b.x, b.fy, { big: 1 }); wave(w, b.x - 3, b.fy, -1, 7.4); wave(w, b.x + 3, b.fy, 1, 7.4); for (let i = 0; i < 2 + 2 * k; i++) brood(w, b, 'puff', a.x + 3 + w.r() * (a.w - 6), b.fy + 9 + w.r() * 3); } } b.sq = damp(b.sq, 0, 6, dt); const land = !air;
      if (b.st === 'enter') { if (land && b.stT > 1.5) go(b, 'sit'); }
      else if (b.st === 'sit') { b.face = sign(p.x - b.x) || -1; if (b.stT > .8 - .3 * k) { b.i = (b.i || 0) + 1; const n = ['tongue', 'hop', 'croak', 'tongue', 'hop', 'croak'][b.i % 6]; go(b, n); w.emit('tell', b.x + b.face * 2, b.y + 3); } }
      else if (b.st === 'hop') { if (b.stT < .45) b.sq = .3; else if (!b.done) { b.done = 1; const T = 1.15; b.vy = 34 * T / 2; b.vx = clamp((p.x - b.x) / T, -11, 11); w.emit('leap', b.x, b.y); } else if (land && b.stT > 1) go(b, 'sit'); }
      else if (b.st === 'tongue') { if (b.stT < .55) { if (b.stT < .28 || b.ta === undefined) { b.ta = clamp(atan2(p.y + .8 - b.y - 2.4, (p.x - b.x - f * 2.6) * f), -.5, 1.0); b.ta = f > 0 ? b.ta : PI - b.ta; } b.tongue = .01; } else { const s = b.stT - .55; b.tongue = s < .28 ? s / .28 * 12 : s < .75 ? 12 : max(0, 12 * (1 - (s - .75) / .35)); if (s < .02 + dt) w.emit('lash', b.x + f * 3, b.y + 2.4); for (let d = 1; d < b.tongue; d += .8) if (touch(w, b.x + f * 2.6 + cos(b.ta) * d, b.y + 2.4 + sin(b.ta) * d, .35)) break; if (s > 1.15) { b.tongue = 0; go(b, 'sit'); } } }
      else if (b.st === 'croak') { const s = b.stT; b.puff = s < .9 ? s / .9 : s < 2.6 ? 1 : max(0, 1 - (s - 2.6) * 3); if (s > .9 && s < 2.6 && every(b, .42 / w.D.rate, dt)) { b.n++; w.emit('croak', b.x, b.y + 2); for (let i = 0; i < 12; i++) w.fire(b.x + f * 1.5, b.y + 2.2, i * TAU / 12 + b.n * .13, 5.6); } if (s > 3) { b.puff = 0; go(b, 'sit'); } }
      touch(w, b.x, b.y + 1.7, 1.95);
    },
  },
  // The Merry-Go-Rong: it has learned to walk
  carousel: {
    name: 'THE MERRY-GO-RONG', title: 'You must be this wet to ride', hp: 620,
    init(w, b) { b.fy = b.y; b.x = b.a.x + b.a.w / 2 + 4; b.y = b.fy + 20; b.spin = 0; b.rs = 1; b.R = 9; b.lift = 4.2; b.horses = [0, 1, 2, 3, 4, 5].map(i => ({ i, a: i * TAU / 6, out: 0, x: 0, y: 0, hp: 1 })); },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, a = b.a, k = rage(b); b.spin += b.rs * dt; const y = b.y + b.lift; b.hit = [{ x: b.x, y: y - .55, r: 1.35, weak: 1.15 }, { x: b.x - 2.6, y: y + .1, r: .9 }, { x: b.x + 2.6, y: y + .1, r: .9 }, { x: b.x, y: y + 5.4, r: 1.5, weak: .8 }, { x: b.x - 2.4, y: y + 4.9, r: 1 }, { x: b.x + 2.4, y: y + 4.9, r: 1 }]; for (const h of b.horses) { if (!h.out) { h.x = b.x + cos(b.spin + h.a) * 3.1; h.z = sin(b.spin + h.a) * 3.1; h.y = y + 1.6 + sin(b.t * 2.6 + h.i * 2) * .5; } } if (b.dying) { b.lift = max(.6, b.lift - dt * 1.6); b.rs += dt * 6; dying(w, b, dt); return; }
      let tl = 4.2; if (b.st === 'enter') { b.y = lerp(b.fy + 20, b.fy, smooth(0, 1.6, b.stT)); if (b.stT > 1.6 && !b.done) { b.done = 1; w.emit('slam', b.x, b.fy, { big: 1 }); } if (b.stT > 2.6) go(b, 'walk'); }
      else if (b.st === 'walk') { b.rs = damp(b.rs, 1.2 + k, 2, dt); b.x = approach(b.x, clamp(p.x, a.x + 5, a.x + a.w - 5), (3.2 + 2 * k) * dt); b.step = (b.step || 0) + dt * 5; if (every(b, .62, dt)) w.emit('step', b.x, b.fy); if (every(b, 1.15 / w.D.rate, dt)) for (const s of [-1, 1]) w.fire(b.x + s * 3.4, y + .2, s > 0 ? -.35 : PI + .35, 6.5, { g: 5 }); if (b.stT > 4) { b.i = (b.i || 0) + 1; go(b, ['horses', 'spin', 'stomp'][b.i % 3]); w.emit('tell', b.x, y); } }
      else if (b.st === 'horses') { b.rs = damp(b.rs, 3.4, 2, dt); if (b.stT > .8 && every(b, .55 / w.D.rate, dt) && b.n < 3 + floor(k * 3)) { const h = b.horses.filter(h => !h.out && h.z > 0)[0]; if (h) { b.n++; h.out = 1; h.hv = 0; h.d = sign(p.x - h.x) || 1; w.emit('neigh', h.x, h.y); } } if (b.stT > 4.6) go(b, 'walk'); }
      else if (b.st === 'spin') { const s = b.stT; b.rs = damp(b.rs, s < 3.4 ? 9 : 1, 2, dt); if (s > .8 && s < 3.4 && every(b, .12 / min(1.2, w.D.rate), dt)) { b.n++; for (const q of [0, PI]) w.fire(b.x + cos(b.n * .37 + q) * 2.6, y + 2.2 + sin(b.n * .37 + q) * .8, b.n * .37 + q, 6.4); } if (s > 4) go(b, 'walk'); }
      else if (b.st === 'stomp') { const s = b.stT % 1.5; tl = s < .8 ? 6.6 : s < .95 ? 1.9 : 3.6; if (s < .8) b.x = approach(b.x, clamp(p.x, a.x + 5, a.x + a.w - 5), 7 * dt); const n = floor(b.stT / 1.5); if (s > .95 && b.n <= n) { b.n = n + 1; w.emit('slam', b.x, b.fy, { big: 1 }); wave(w, b.x - 2, b.fy, -1, 9); wave(w, b.x + 2, b.fy, 1, 9); } if (b.stT > 4.5) go(b, 'walk'); }
      b.lift = damp(b.lift, tl, tl < 2 ? 22 : 5, dt); for (const h of b.horses) if (h.out) { h.out += dt; h.hv -= 22 * dt; h.y += h.hv * dt; h.x += h.d * 8.5 * w.D.speed * dt; if (h.y < b.fy + .9) { h.y = b.fy + .9; h.hv = 8; w.emit('step', h.x, b.fy); } if (h.x < a.x + 1 || h.x > a.x + a.w - 1) h.d *= -1; if (h.out < 3.6) touch(w, h.x, h.y, .7, 1); else { const tx = b.x, ty = y + 1.6; h.x = damp(h.x, tx, 5, dt); h.y = damp(h.y, ty, 7, dt); h.hv = 0; if (h.out > 4.4) h.out = 0; } } touch(w, b.x, y + .2, 1.7); touch(w, b.x - 2.4, y + .3, .8); touch(w, b.x + 2.4, y + .3, .8);
    },
  },
  // The Great Wet Blanket: it covers the sky, and it is very disappointed in you
  blanket: {
    name: 'THE GREAT WET BLANKET', title: 'It is only thinking of your safety', hp: 900,
    init(w, b) { b.fy = b.y; b.x = b.a.x + b.a.w / 2; b.y = b.fy + 22; b.R = 14; b.eye = [0, 0]; b.phase = 0; b.sag = 0; b.fold = []; b.zip = 0; b.hole = []; },
    step(w, b, dt) {
      b.t += dt; b.stT += dt; b.flash *= .8; const p = w.p, a = b.a, k = rage(b), ph = k < .34 ? 0 : k < .68 ? 1 : 2; if (ph !== b.phase && !b.dying) { b.phase = ph; go(b, 'roar'); w.emit('phase', b.x, b.y, { ph }); b.hole.push([(w.r() - .5) * 12, w.r() * 2]); this.gift(w, b); } const ex = [b.x - 3.2, b.x + 3.2], ey = b.y + .8; b.hit = [{ x: ex[0], y: ey, r: 1.25, weak: 1 }, { x: ex[1], y: ey, r: 1.25, weak: 1 }, { x: b.x, y: b.y - 1.9, r: 1.7, weak: b.zip > .4 ? 1.8 : 0 }, { x: b.x - 7, y: b.y + 1, r: 2.3 }, { x: b.x + 7, y: b.y + 1, r: 2.3 }]; if (b.dying) { b.sag = max(0, b.sag - dt); b.zip = .5 + .5 * sin(b.t * 12); dying(w, b, dt, 6); return; }
      let tx = a.x + a.w / 2 + sin(b.t * .5) * 5, ty = b.fy + 8.6 + sin(b.t * .9) * .7, tz = 0; const go2 = s => { go(b, s); w.emit('tell', b.x, b.y - 1); };
      if (b.st === 'enter') { ty = b.fy + 8.6; if (b.stT > 3.2) go(b, 'drip'); }
      else if (b.st === 'roar') { tz = 1; if (every(b, .14, dt) && b.stT > .5) { b.n++; for (const s of [-1, 1]) w.fire(b.x, b.y - 2, -PI / 2 + s * (b.n % 10) * .28, 5.6); } if (b.stT > 2.4) go(b, 'drip'); }
      else if (b.st === 'drip') { if (every(b, (.42 - .12 * ph) / w.D.rate, dt)) w.fire(b.x + (w.r() - .5) * 18, b.y - 1.6 + w.r(), -PI / 2, 6.5 + w.r() * 2); if (every(b, 1.5 / w.D.rate, dt)) for (const x of ex) { const c = w.aimAt(x, ey); for (const d of ph ? [-.2, 0, .2] : [0]) w.fire(x, ey, c + d, 7.4); } if (b.stT > 4) { b.i = (b.i || 0) + 1; go2([['smother', 'yawn', 'wring'], ['wring', 'smother', 'yawn', 'laundry'], ['smother', 'laundry', 'yawn', 'wring']][ph][b.i % (ph ? 4 : 3)]); } }
      else if (b.st === 'smother') { const s = b.stT; if (s < 1.05) { tx = b.sx = clamp(p.x, a.x + 7, a.x + a.w - 7); ty = b.fy + 10.4; } else if (s < 2.2) { tx = b.sx; ty = b.fy + 3.1; b.y = damp(b.y, ty, 9, dt); if (!b.done && b.y < b.fy + 4) { b.done = 1; w.emit('slam', b.x, b.fy, { big: 1 }); wave(w, b.x - 8, b.fy, -1, 9); wave(w, b.x + 8, b.fy, 1, 9); } } else if (s < 3.4) { tx = b.sx; ty = b.fy + 3.4; tz = 1; b.y = damp(b.y, ty, 5, dt); } else go(b, 'drip'); }
      else if (b.st === 'yawn') { tz = 1; const s = b.stT; if (s > .7 && s < 3.4 && every(b, .30 / w.D.rate, dt)) { b.n++; const g = b.n % 6; for (let i = -5; i < 6; i++) if (abs(i + 2 - g) > .9 && abs(i + 3 - g) > .9) w.fire(b.x, b.y - 2.2, -PI / 2 + i * .23, 6.2); } if (s > 4) go(b, 'drip'); }
      else if (b.st === 'wring') { const s = b.stT; b.twist = s < 3 ? min(1, s * 1.4) : max(0, 1 - (s - 3) * 2); if (s > .9 && s < 3 && every(b, .1, dt)) { b.n++; const q = b.n * .55; w.fire(b.x + sin(q) * 9.5, b.y - 1, -PI / 2, 9.5); w.fire(b.x - sin(q) * 9.5, b.y - 1, -PI / 2, 9.5); } if (s > 3.6) { b.twist = 0; go(b, 'drip'); } }
      else if (b.st === 'laundry') { if (every(b, .8, dt) && b.stT < 2.6) brood(w, b, ['peg', 'dribble', 'brolly'][floor(w.r() * 3)], a.x + 3 + w.r() * (a.w - 6), b.fy + 11, { float: 1 }); if (b.stT > 3) go(b, 'drip'); }
      b.x = damp(b.x, tx, 1.6, dt); b.y = damp(b.y, ty, b.st === 'enter' ? 1 : 2.2, dt); b.zip = damp(b.zip, tz, 6, dt); const l = hypot(p.x - b.x, p.y - b.y) || 1; b.eye[0] = damp(b.eye[0], (p.x - b.x) / l, 6, dt); b.eye[1] = damp(b.eye[1], (p.y - b.y) / l, 6, dt); for (let i = -4; i < 5; i++) if (touch(w, b.x + i * 2, b.y + .6, 1.3)) break;
    },
    gift(w, b) { w.give('fuse', b.a.x + 4, b.fy + 9); w.give(b.phase === 1 ? 'powder' : 'finale', b.a.x + b.a.w - 4, b.fy + 9); },
  },
};
