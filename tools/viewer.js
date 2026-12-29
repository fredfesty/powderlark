// Model viewer entry, used by tools/view.mjs only.
import { Renderer } from '../src/gfx/renderer.js'; import { inflate, unpack } from '../src/gfx/assets.js'; import { caps } from '../src/gfx/gl.js'; import { trs } from '../src/core/math.js';
const V = window.V = { trs };
(async () => {
  try {
    if (!caps.ok) throw new Error(caps.err); const R = V.R = new Renderer({ quality: 'high' }); await R.init(unpack(await inflate(document.getElementById('assets').textContent)), async () => { }); R.resize(innerWidth, innerHeight);
    const N = v => { const l = Math.hypot(...v); return v.map(x => x / l); }; V.E = { L: N([-.45, .75, .6]), key: [4.2, 3.9, 3.4], sky: [.35, .42, .55], gnd: [.2, .18, .16], fillD: N([.8, .1, .5]), fill: [.4, .5, .7], rim: [.4, .5, .7], envK: [2.4, 2.4, 2.2], envS: [.5, .6, .8], envR: [.5, .5, .5], fogA: [0, 0, 0], fogK: [0, 0, 0], fog: [0, 0, 5, .5], exp: 1, bloom: .2, sat: 1.1, con: 1.05, skZ: [.1, .13, .2], skH: [.16, .19, .24], far: 300, view: [0, 0, 0, 0], shX: 16, shY: 9, shZ: 8 };
    V.show = (list, cam, o = {}) => { cam = Object.assign({ eye: [0, 1, 24], at: [0, 0, 0] }, cam); for (let i = 0; i < 10; i++) { R.begin(); list.forEach(s => { s = typeof s === 'string' ? { m: s } : s; R.mesh(s.m, trs(s.x || 0, s.y || 0, s.z || 0, s.yaw || 0, s.p || 0, s.r || 0, s.s || 1), s.o || null); }); R.render(Object.assign({ up: [0, 1, 0], fov: .4, cut: i === 0 }, cam), Object.assign({}, V.E, o.E || {}, { focus: cam.at }), 3 + i * .016, .016); } };
    // everything whose name begins with one of the given letters, in rows
    V.sheet = (pre, cols = 6, turn = .5) => { const L = Object.values(R.meshes).filter(m => pre.some(p => m.name.startsWith(p))), rows = Math.ceil(L.length / cols), out = []; L.forEach((m, i) => { const b = m.bb, s = 2.1 / Math.max(b[3] - b[0], b[4] - b[1], (b[5] - b[2]) * .8, .01), T = trs(0, 0, 0, 0, turn, 0, s), c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; out.push({ m: m.name, p: turn, s, x: (i % cols - (cols - 1) / 2) * 2.6 - (T[0] * c[0] + T[1] * c[1] + T[2] * c[2]), y: ((rows - 1) / 2 - Math.floor(i / cols)) * 2.5 - (T[4] * c[0] + T[5] * c[1] + T[6] * c[2]), z: -(T[8] * c[0] + T[9] * c[1] + T[10] * c[2]) }); }); const d = Math.max(rows * 2.5, cols * 2.6 / 1.78) / 2 / Math.tan(.2); V.show(out, { eye: [0, d * .12, d], at: [0, 0, 0] }); return L.map(m => m.name + ' ' + m.count / 3).join(', '); };
    window.__ready = true;
  } catch (e) { window.__err = String(e.stack || e); }
})();
