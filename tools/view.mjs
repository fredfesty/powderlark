// Pictures of models: node tools/view.mjs out.jpg "V.sheet(['p_'])" [w h]
import { open } from './shot.mjs'; import { execSync } from 'node:child_process';
const [out, js, w = 1280, h = 720] = process.argv.slice(2); execSync('node tools/build.mjs -q', { env: { ...process.env, ENTRY: 'tools/viewer.js', OUT: 'viewer.html' }, stdio: 'inherit' });
const g = await open({ page: 'viewer.html', w: +w, h: +h }); try { console.log(await g.eval(js)); await g.shot(out); } catch (e) { console.log(e.message); } const L = [...new Set(g.logs.filter(l => !/ReadPixels/.test(l)))]; if (L.length) console.log(L.join('\n').slice(0, 2500)); g.close(); setTimeout(() => process.exit(0), 300);
