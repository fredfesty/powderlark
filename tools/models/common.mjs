// Things several places share.
import { Model, M, tint, mk, box, cbox, cyl, cap, torus, union, sunion, lathe, at, polar, sphere, sub, inter } from './_kit.mjs';
export const models = {
  k_door: mk('k_door', .04, m => { m.add(cbox(0, 0, 0, .5, .5, .34, .03), M.gun); m.add(union(cbox(0, 0, .30, .5, .10, .10, .03), cbox(-.38, 0, .28, .07, .5, .10, .02), cbox(.38, 0, .28, .07, .5, .10, .02)), M.brass); m.add(cbox(0, .28, .33, .16, .05, .03), M.glowRed); m.add(cbox(0, -.28, .33, .16, .05, .03), M.glowRed); }),
  s_vent: mk('s_vent', .035, m => { m.add(sub(lathe([[0, 0], [.52, 0], [.42, .22], [.42, .30], [0, .30]], 'y'), cyl(0, .3, 0, 'y', .30, .2)), M.gun); m.add(torus(0, .29, 0, 'y', .40, .05), M.brass); m.add(union(box(0, .22, 0, .30, .02, .03), box(0, .22, 0, .03, .02, .30)), M.brass); }),
  s_press: mk('s_press', .04, m => { m.add(cbox(0, .5, 0, .5, .5, .95, .04), M.gun); for (let i = 0; i < 4; i++) m.paint(at(box(0, 0, 0, .12, .16, 3), -.6 + i * .4, .16, 0, 0, 0, 0), i % 2 ? M.lens : M.yellow); m.add(cbox(0, .03, 0, .49, .05, .9, .02), M.chrome); }),
  s_ram: mk('s_ram', .04, m => { m.add(cbox(0, .5, 0, .30, .5, .5, .04), M.steel); m.add(cbox(0, .5, 0, .36, .10, .56, .03), M.brass); }),
};
