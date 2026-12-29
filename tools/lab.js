// A bare window onto the game, for looking at stages and bosses without menus. Used by tools/lab.mjs.
import { Renderer } from '../src/gfx/renderer.js'; import { inflate, unpack } from '../src/gfx/assets.js'; import { caps } from '../src/gfx/gl.js';
import { Scene } from '../src/view/scene.js'; import { World, DT } from '../src/sim/world.js'; import { STAGES } from '../src/sim/stages.js';
const L = window.L = {}; (async () => { try {
  if (!caps.ok) throw new Error(caps.err); const R = L.R = new Renderer({ quality: new URLSearchParams(location.search).get('q') || 'medium' }); await R.init(unpack(await inflate(document.getElementById('assets').textContent)), async () => { }); R.resize(innerWidth, innerHeight); const S = L.S = new Scene(R);
  L.load = (id, o = {}) => { const st = STAGES.find(s => s.id === id), plan = st.build(); L.w = new World(plan, { stage: st, level: 'easy', ...o }); S.load(st, plan); S.time = 10; return [S.buildMs | 0, plan.G.W, plan.G.H].join(); };
  L.go = (x, y, o = {}) => { const p = L.w.p; p.x = x; p.y = y; p.vx = p.vy = 0; L.w.cam.ly = y; L.w.cam.x = x; L.w.cam.y = y + 3; L.w.clampCam(); Object.assign(p, o); S.hero.reset(); };
  // n steps with the given buttons, god mode, then a few drawn frames so that the picture settles
  L.run = (n, I = {}, fr = 5) => { const w = L.w; for (let i = 0; i < n + fr; i++) { w.p.hp = w.p.max; const ev = w.step({ x: 0, y: 0, ...(typeof I === 'function' ? I(i, w) : I) }); S.events(w, ev); if (i >= n) S.frame(w, 1, DT, L.o || {}); else S.fx.update(DT); } R.gl; return [w.p.x.toFixed(1), w.p.y.toFixed(1), w.foes.length, w.boss ? w.boss.st : ''].join(); };
  L.wide = (x, y, h) => { L.o = { cam: C => { C.eye = [x, y, h]; C.at = [x, y, 0]; C.fov = .56; }, noHero: 0 }; }; window.__ready = true; } catch (e) { window.__err = String(e.stack || e); } })();
// complain about numbers that are not numbers
L.watch = () => { const R = L.R; L.bad = {}; for (const k of ['fx', 'light', 'distort', 'mesh']) { const f = R[k].bind(R); R[k] = (...a) => { const v = k === 'mesh' ? [...a[1], ...Object.values(a[2] || {}).flat().filter(v => v !== null && typeof v !== 'boolean')] : a; if (v.some(q => typeof q !== 'number' || !isFinite(q))) L.bad[k + ' ' + (k === 'mesh' ? a[0] : k === 'fx' ? a[1] : '')] = new Error().stack.split('\n').slice(2, 4).join('|').slice(0, 200); return f(...a); }; } };
