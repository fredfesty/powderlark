// Posy Squib, firework-maker's apprentice. Everybody faces +x, y is up. Origins sit on the joints.
import { Model, M, tint, mk, box, cbox, cyl, cap, torus, union, sunion, move, lathe, rot, at, mirZ, tube, sphere, ellipsoid, inter, sub, shell, extrude, disp, polar, grow, noise3, plane } from './_kit.mjs';
const { sin, cos, PI } = Math, X = { ao: .3 };
export const models = {
  p_torso: mk('p_torso', .0125, m => {
    m.add(sunion(.12, ellipsoid(-.01, .40, 0, .23, .27, .27), ellipsoid(0, .14, 0, .25, .20, .27), lathe([[0, -.24], [.36, -.26], [.38, -.22], [.27, .10], [0, .16]], 'y')), M.coat);
    m.cut(lathe([[0, -.40], [.335, -.40], [.335, -.24], [.22, 0], [0, .02]], 'y'), M.coat2); m.cut(extrude([[.16, -.45], [.55, -.45], [.42, .02], [.27, .04]], -.045, .045), M.coat2);
    m.paint(box(-.16, .33, .20, .09, .09, .12), tint(M.coat2, [.10, .30, .32])); m.paint(box(.02, -.10, .30, .08, .07, .16), tint(M.coat2, [.62, .10, .05]));
    m.add(torus(0, .085, 0, 'y', .245, .032), M.boot, .01); m.add(cbox(.255, .085, 0, .03, .05, .06, .012), M.brass);
    for (let i = 0; i < 3; i++) m.add(sphere(.222 - .02 * Math.abs(i - 1), .22 + i * .12, 0, .026), M.brass);
    m.add(sunion(.05, torus(-.01, .61, 0, 'y', .15, .055), ellipsoid(-.03, .60, 0, .17, .05, .17)), M.coat2, .02);
    for (let i = 0; i < 4; i++) { const a = .5 + i * .42, x = -sin(a) * .27 + .06, z = cos(a) * .30; m.add(cyl(x, .10, z, 'y', .034, .10, .01), i % 2 ? M.red : M.cream); m.add(lathe([[0, 0], [.036, 0], [0, .07]], 'y', x, .20, z), M.brass); }
    m.add(at(cyl(0, 0, 0, 'y', .115, .20, .03), -.27, .36, 0, 0, 0, 10), M.red); m.add(union(at(torus(0, .12, 0, 'y', .115, .014), -.27, .36, 0, 0, 0, 10), at(torus(0, -.12, 0, 'y', .115, .014), -.27, .36, 0, 0, 0, 10)), M.brass); m.add(at(lathe([[0, 0], [.13, 0], [0, .16]], 'y'), -.305, .555, 0, 0, 0, 10), M.cream);
  }, X),
  p_head: mk('p_head', .0125, m => {
    m.add(cyl(0, .02, 0, 'y', .07, .08), M.face); m.add(sunion(.07, ellipsoid(.02, .31, 0, .235, .25, .235), ellipsoid(.08, .20, 0, .16, .13, .17)), M.face);
    m.add(sphere(.265, .245, 0, .042), tint(M.face, [.80, .33, .20]), .03); m.add(mirZ(sphere(.02, .27, .225, .05)), M.face, .02);
    m.paint(ellipsoid(.22, .16, .10, .06, .035, .06), M.soot); m.cut(at(torus(0, 0, 0, 'x', .07, .009), .225, .185, 0, 0, 0, 0).d ? inter(at(torus(0, 0, 0, 'x', .075, .010), .218, .20, .01), box(.2, .13, .01, .2, .05, .1)) : null, M.boot);
    const tuft = (a, b, r, l) => { const c = cos(a), s = sin(a); return cap(-.05 + c * .13, .38 + s * .12, b * .13, -.12 + c * .13 - l * .55 + c * l * .35, .40 + s * .12 + s * l * .75 + .05, b * (.13 + l * .3), r, .012); };
    m.add(sunion(.05, inter(ellipsoid(-.035, .355, 0, .262, .262, .268), rot(box(-.32, .42, 0, .34, .42, .6), 0, 0, -20), .03), ...[[1.2, 0, .12, .36], [1.7, .6, .12, .34], [1.7, -.6, .12, .34], [2.3, 0, .13, .42], [2.7, .8, .11, .38], [2.7, -.8, .11, .38], [3.3, .4, .12, .40], [3.3, -.4, .12, .40], [.85, .5, .09, .24], [.85, -.5, .09, .24], [3.9, 0, .10, .30]].map(t => tuft(...t))), M.hair);
    m.add(mirZ(at(cyl(0, 0, 0, 'x', .088, .045, .012), .215, .325, .098, 0, -20, 0)), M.brass); m.add(mirZ(at(cyl(0, 0, 0, 'x', .066, .02), .246, .325, .110, 0, -20, 0)), { c: [.05, .55, .60], m: 0, r: .06, k: 2, l: 7, v: 0 }); m.add(shell(inter(ellipsoid(-.02, .325, 0, .268, .30, .272), box(0, .325, 0, .5, .030, .5)), .008), M.boot);
  }, { ao: .25 }),
  p_uarm: mk('p_uarm', .013, m => { m.add(sunion(.03, sphere(0, 0, 0, .115), cap(0, 0, 0, .27, 0, 0, .105, .085)), M.coat); }),
  p_larm: mk('p_larm', .013, m => { m.add(cap(0, 0, 0, .19, 0, 0, .088, .10), M.coat); m.add(torus(.20, 0, 0, 'x', .085, .028), M.coat2, .01); m.add(sunion(.03, sphere(.31, 0, 0, .085), cap(.31, .03, .04, .37, .06, .05, .035)), M.glove); }),
  p_thigh: mk('p_thigh', .013, m => { m.add(cap(0, 0, 0, .35, 0, 0, .125, .10), M.trous); }),
  p_shin: mk('p_shin', .0125, m => { m.add(cap(0, 0, 0, .18, 0, 0, .10, .095), M.trous); m.add(sunion(.05, cap(.17, 0, 0, .34, 0, 0, .125, .105), at(ellipsoid(0, 0, 0, .10, .20, .125), .355, .085, 0)), M.boot); m.add(torus(.17, 0, 0, 'x', .115, .030), M.coat2, .01); m.add(inter(at(ellipsoid(0, 0, 0, .13, .215, .137), .35, .085, 0), box(.435, .08, 0, .032, .4, .4)), M.soot); m.add(union(box(.27, .115, 0, .018, .02, .09, .008), box(.22, .118, 0, .018, .02, .09, .008)), M.brass); }),
  // Grumble, a brass mortar with a temper: the grip is at the origin and the mouth along +x
  p_gun: mk('p_gun', .0125, m => {
    m.add(lathe([[0, -.30], [.10, -.32], [.135, -.24], [.13, .05], [.10, .20], [.105, .52], [.175, .74], [.20, .86], [.165, .87], [.10, .66], [.07, .5], [0, .5]], 'x', 0, .06, 0), M.brass); m.cut(cyl(.75, .06, 0, 'x', .085, .3), M.dark); m.add(cyl(.55, .06, 0, 'x', .08, .02), M.glowAmber);
    m.add(union(torus(.05, .06, 0, 'x', .138, .024), torus(-.20, .06, 0, 'x', .138, .024), torus(.42, .06, 0, 'x', .118, .022)), M.gun); m.add(torus(.86, .06, 0, 'x', .185, .024), M.copper, .01); m.add(cap(-.02, -.05, 0, -.06, -.20, 0, .045), M.wood, .02); m.add(cap(.24, -.03, 0, .22, -.14, 0, .035), M.wood, .02);
    m.add(mirZ(sphere(.60, .19, .075, .040)), M.eyeW, .005); m.add(mirZ(sphere(.632, .195, .085, .018)), M.lens); m.add(tube([[-.28, .10, 0, .018], [-.38, .20, 0, .016], [-.34, .30, .02, .014]], 6), M.cream);
  }, X),
  p_link: mk('p_link', .012, m => { m.add(inter(ellipsoid(.12, 0, 0, .19, .10, .055), box(.12, 0, 0, .17, .2, .2, .02)), { c: [.80, .055, .03], m: 0, r: .85, l: 2, v: .1 }); m.paint(box(.12, 0, 0, .025, .3, .3), M.cream); }),
};
