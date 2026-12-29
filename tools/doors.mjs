// While a door is still shut, can its switch be reached from everywhere? node tools/doors.mjs <stage>
import { STAGES } from '../src/sim/stages.js'; import { routes } from './bot.mjs'; import { explore } from './nav.mjs';
const id = process.argv[2], st = STAGES.find(s => s.id === id), R = routes(st), all = (1 << R.doors.length) - 1; if (!R.sws.length) { console.log(id, 'no doors'); process.exit(0); }
// everything reachable from the start with the doors shut
const E = new Map(), r = explore(st, { verbose: false, rec: (f, a, p, i, m) => { if (m) return; const k = Math.floor(p.x * 2) + ',' + Math.floor(p.y * 2) + (p.wet ? 'w' : ''); (E.get(f) || E.set(f, new Set()).get(f)).add(k); } }), s0 = [...r.seen.keys()][0], seen = new Set([s0]), Q = [s0]; while (Q.length) for (const k of E.get(Q.pop()) || []) if (!seen.has(k)) { seen.add(k); Q.push(k); }
const F = R.get(all).sw; for (const q of F) { const bad = [...seen].filter(k => !q.f.has(k)); console.log(id, 'switch', q.s.id, 'from', seen.size, 'places, cannot reach it from', bad.length, bad.slice(0, 12).join(' ')); }
