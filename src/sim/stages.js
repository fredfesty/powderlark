// Six places. Everything is drawn with the small language in build.js; y goes up, one unit is a tile.
import { Plan } from './build.js';
import { KIND as K, COVER as C } from '../gfx/kinds.js';
import { sin, cos, PI, floor, hash1 } from '../core/math.js';
// a flight of planks zigzagging up from y0 to y1
const ladder = (P, x, y0, y1, w = 4, gap = 3, off = 3) => { let i = 0; for (let y = y0 + gap - 1; y < y1; y += gap, i++) P.plat(x + (i % 2 ? off : 0), y, w); return P; };
export const STAGES = [
  {
    id: 'quays', name: 'SALTPETRE QUAYS', line: 'Where the rain moved in and would not leave.', song: 'quays', drift: ['dribble', 'dribble', 'brolly', 'kite'],
    theme: { mats: [0, { kind: K.ASHLAR, c: [.155, .185, .235], cover: C.MOSS }, { kind: K.SHINGLE, c: [.36, .10, .075] }, { kind: K.TIMBER, c: [.26, .15, .08] }, { kind: K.BRICK, c: [.27, .10, .075] }], back: [0, { kind: K.HOUSE, c: [.16, .135, .15], p: .42 }, { kind: K.BRICK, c: [.10, .065, .07], p: -1 }, { kind: K.HOUSE, c: [.10, .15, .17], p: .5 }, { kind: K.ASHLAR, c: [.055, .065, .085], p: -1 }], round: .16, rough: .07, wet: 1 },
    plat: 's_plank',
    build() {
      const P = new Plan(236, 58), sea = 9; P.start = [5, 14];
      // the front: quay, first houses, the way down to the water
      P.fill(0, 0, 40, 14).fill(0, 14, 2, 44); P.lamp(8, 14).sign(12, 14, 'move').crate(17, 14).crate(18, 14, 'fuse').crate(18, 15).foe('dribble', 24, 14).foe('dribble', 30, 14, { face: -1 }).spark(20, 17, 4);
      P.back(22, 14, 17, 14, 1).fill(21, 28, 19, 2, 2).fill(24, 30, 13, 1, 2).fill(28, 31, 5, 1, 2); ladder(P, 24, 15, 28, 5, 3, 7); P.carve(37, 28, 3, 2); P.plat(37, 27, 3); P.item('candle', 27, 21).foe('brolly', 30, 24).sign(20, 14, 'aim').spark(24, 32, 3).spark(33, 32, 3); P.prop('s_chimney', 26, 30, -1.4); P.jar(2, 33); P.fill(2, 32, 3, 1, 1); P.steps(8, 31, 2, 7, 0, 3);
      P.water(40, 4, 14, sea - 4).fill(40, 0, 14, 4); P.plat(40, 9, 2); P.steps(42, 12, 3, 4, 0, 2); P.foe('brolly', 47, 20).arc(41, 14, 5, 12, 1);
      // undercroft: flooded cellars under the warehouse, for the curious
      P.fill(54, 0, 46, 14); P.carve(52, 5, 34, 6, 4).carve(86, 5, 9, 5, 4).water(54, 4, 14, 5).fill(66, 5, 20, 2); P.carve(88, 8, 5, 6, 4); P.plat(88, 10, 5).plat(88, 13, 5); P.foe('slug', 70, 7).foe('slug', 78, 7).foe('sprink', 75, 10, { ny: -1 }).item('powder', 83, 7).spark(56, 6, 5, 2).spark(71, 8, 5); P.crack(93, 5, 1, 3).carve(94, 5, 5, 4, 4).jar(97, 5).barrel(91, 5);
      // the warehouse
      P.back(56, 14, 38, 18, 2).fill(55, 27, 38, 2, 3).fill(55, 24, 2, 3, 4); P.crate(60, 14).crate(61, 14, 'powder').crate(60, 15).barrel(66, 14).foe('mopper', 72, 14).foe('dribble', 68, 14).foes('dribble', 14, [80, 83]); P.plat(62, 18, 8).plat(74, 18, 8).plat(66, 22, 14).foe('sprink', 78, 26, { ny: -1 }).foe('dribble', 70, 23).spark(67, 23, 6).item('fountain', 78, 19); P.sign(58, 14, 'kick'); P.crate(86, 14).barrel(84, 14);
      P.fill(94, 14, 6, 11, 4); ladder(P, 86, 17, 28, 4, 3, 4); P.carve(86, 27, 7, 2); P.plat(86, 27, 7);
      // over the roofs
      P.fill(55, 29, 31, 1, 2); P.lamp(82, 30).foe('brolly', 64, 36).spark(58, 31, 8, 2).crate(57, 30, 'finale'); P.fill(94, 25, 6, 3, 2); P.back(94, 14, 6, 11, 2); P.foe('sprink', 97, 28);
      P.fill(104, 14, 16, 12, 4).fill(103, 26, 18, 2, 2).fill(106, 28, 12, 1, 2); P.foe('dribble', 110, 29).foe('dribble', 114, 29).prop('s_chimney', 108, 29, -1.4); P.fill(0, 0, 0, 0); P.fill(125, 14, 14, 15, 4).fill(124, 29, 16, 2, 2); P.foe('mopper', 133, 31).foe('brolly', 128, 37).item('shriek', 137, 31); P.plat(121, 27, 3).arc(120, 29, 5, 5, .8);
      P.steps(110, 33, 3, 6, 3, 3).plat(130, 40, 5).spark(131, 41, 3).fill(138, 41, 4, 1, 2).jar(140, 42).foe('kite', 124, 41);
      // canal between the houses, below the roofs
      P.fill(100, 0, 46, 5).water(100, 5, 46, 4); P.fill(100, 14, 4, 0); P.carve(104, 9, 35, 7, 4); P.steps(105, 10, 5, 7, 0, 4); P.foe('eel', 112, 6).foe('eel', 128, 6).foe('sprink', 120, 15, { ny: -1 }).foe('dribble', 126, 11).spark(106, 11, 3).spark(120, 11, 3).spark(134, 11, 3); P.crack(120, 16, 3, 3).carve(114, 19, 9, 4, 4).item('egg', 116, 19).spark(118, 19, 4);
      // down again: the ropewalk, shut until somebody finds the switch
      P.fill(146, 0, 92, 13).fill(146, 13, 3, 3); P.carve(140, 5, 6, 26); P.steps(141, 25, 4, 0, -4, 5); P.back(150, 13, 34, 20, 3).fill(149, 30, 36, 2, 2).fill(149, 23, 3, 7, 4); P.lamp(154, 13); P.foe('dribble', 162, 13).foe('mopper', 168, 13).foe('sprink', 160, 29, { ny: -1 }); P.plat(152, 17, 6).plat(160, 20, 6).plat(168, 23, 6).plat(176, 26, 6).key(179, 27, 'rope').foe('dribble', 170, 24).foe('brolly', 172, 28); P.fill(183, 17, 3, 13, 4).door(183, 13, 2, 4, 'rope'); P.barrel(173, 13).barrel(175, 13).foe('dribble', 178, 13); P.crate(158, 13, 'fuse'); P.spark(153, 18, 4).spark(161, 21, 4).spark(169, 24, 4);
      P.lamp(189, 13).item('powder', 192, 13); P.fill(200, 13, 36, 0); P.water(232, 4, 4, 5); P.boss('crab', 222, 13, { x: 197, y: 12, w: 38, h: 19 });
      P.ambush(6, 33, 13, 27, 'powder', [['dribble', 4]], [['brolly', 3], ['dribble', 2]]).ambush(108, 33, 28, 50, 'fuse', [['dribble', 3], ['kite', 2]], [['brolly', 3], ['mopper', 1]]).ambush(149, 34, 12, 30, 'finale', [['mopper', 2], ['dribble', 2]], [['brolly', 4]]); return P;
    },
  },
  {
    id: 'cisterns', name: 'THE CISTERNS', line: 'All the rain has to go somewhere. It goes here.', song: 'cisterns', drift: ['dribble', 'dribble', 'brolly', 'mopper'],
    theme: { mats: [0, { kind: K.BRICK, c: [.12, .19, .17], cover: C.MOSS }, { kind: K.IRON, c: [.17, .13, .09] }, { kind: K.GLAZED, c: [.07, .26, .27], cover: C.WET }, { kind: K.ASHLAR, c: [.16, .19, .18] }], back: [0, { kind: K.BRICK, c: [.045, .075, .075], p: -1 }, { kind: K.GLAZED, c: [.035, .095, .11], p: -1 }, { kind: K.IRON, c: [.075, .06, .045], p: -1 }, { kind: K.ASHLAR, c: [.05, .065, .07], p: -1 }], round: .18, rough: .06, wet: 1 },
    plat: 's_grate',
    build() {
      const P = new Plan(120, 130, { solid: 1 }); P.start = [7, 112]; const W = { c: [.03, .26, .22] };
      // the overflow hall
      P.carve(4, 112, 50, 14, 1).lamp(11, 112).foe('dribble', 18, 112).plat(20, 115, 5).plat(33, 115, 5).plat(26, 118, 6).item('fountain', 28, 119).foe('sprink', 30, 125, { ny: -1 }).foe('slug', 40, 112).foe('slug', 46, 112).crate(43, 112, 'powder').crate(44, 112).spark(21, 116, 3).spark(34, 116, 3); P.sign(16, 112, 'swim');
      P.carve(22, 106, 14, 6, 2).water(22, 106, 14, 5, W).carve(12, 106, 10, 3, 2).water(12, 106, 10, 3, W).carve(5, 104, 8, 6, 2).water(5, 104, 8, 4, W).jar(7, 105).spark(14, 107, 4, 2).foe('eel', 28, 107); P.fill(4, 120, 12, 2, 2).crate(6, 122, 'egg').spark(8, 122, 6).foe('sprink', 14, 119, { ny: -1 });
      // down the first shaft
      P.carve(54, 88, 9, 38, 3); P.plat(54, 111, 4).plat(59, 107, 4).plat(54, 103, 4).plat(59, 99, 4).plat(54, 95, 4).plat(59, 91, 4); P.foe('brolly', 58, 106).foe('brolly', 57, 98).foe('dribble', 60, 100).spark(56, 104, 1).spark(56, 101, 4, 0, -2.6).lamp(58, 88);
      // the flooded gallery
      P.carve(10, 84, 45, 14, 2).water(10, 84, 44, 5, W); P.fill(54, 84, 1, 4); P.fill(44, 84, 5, 7, 3).fill(34, 84, 5, 8, 3).fill(24, 84, 5, 7, 3).fill(14, 84, 4, 8, 3); P.plat(50, 90, 3).plat(40, 93, 3).plat(30, 94, 3).foe('sprink', 41, 97, { ny: -1 }).foe('sprink', 21, 97, { ny: -1 }).foe('eel', 41, 86).foe('eel', 20, 85).foe('mopper', 36, 92).foe('slug', 26, 91).item('candle', 31, 95).spark(45, 91, 3).spark(35, 92, 3).spark(25, 91, 3).crate(46, 91); P.crack(54, 84, 2, 3).carve(56, 84, 7, 3, 2).jar(61, 84).spark(57, 84, 3); P.foe('cloud', 22, 95);
      // down the second shaft
      P.carve(4, 60, 9, 38, 3); P.fill(13, 60, 1, 24); P.plat(4, 88, 5).plat(9, 84, 4).plat(4, 80, 4).plat(9, 76, 4).plat(4, 72, 4).plat(9, 68, 4).plat(4, 64, 4).plat(9, 60, 4); P.foe('brolly', 8, 82).foe('dribble', 10, 77).foe('sprink', 4, 70, { nx: 1, ny: 0 }).spark(6, 84, 5, 0, -3);
      // the pump room: presses below, pipes above
      P.carve(4, 56, 70, 16, 3).lamp(8, 56).sign(15, 56, 'press'); P.fill(20, 63, 24, 3, 2).press(23, 63, 3, 7, { per: 3 }).press(30, 63, 3, 7, { per: 3, ph: 1 }).press(37, 63, 3, 7, { per: 3, ph: 2 }); P.spark(27, 57, 2).spark(34, 57, 2).foe('dribble', 42, 56); P.plat(14, 60, 5).plat(16, 63, 4).foe('mopper', 34, 66).foe('snuff', 28, 66).item('shriek', 40, 66).spark(22, 67, 5).crate(41, 66, 'finale');
      P.lamp(47, 56).jet(52, 56, 5, { per: 3 }).jet(57, 56, 5, { per: 3, ph: 1.5 }).foe('snuff', 62, 56).foe('sprink', 60, 71, { ny: -1 }); P.plat(48, 59, 4).plat(53, 62, 5).plat(60, 65, 5).plat(66, 62, 4).plat(67, 66, 7).key(71, 67, 'pump').foe('dribble', 62, 66).foe('puff', 58, 67).spark(54, 63, 3).spark(61, 66, 3); P.fill(74, 60, 2, 12, 2).door(74, 56, 2, 4, 'pump'); P.item('fuse', 69, 56);
      // the great cistern
      P.carve(76, 18, 40, 66, 4).water(76, 18, 40, 9, W).lamp(78, 56).fill(76, 52, 7, 4, 3).fill(92, 18, 7, 30, 3).fill(76, 18, 4, 11, 3); P.plat(84, 51, 5).plat(100, 51, 5).plat(108, 54, 6).plat(102, 58, 5).plat(94, 61, 6).plat(86, 64, 6).plat(94, 67, 6).plat(102, 70, 6).plat(109, 73, 7).plat(100, 76, 6).jar(113, 74).item('powder', 96, 62).crate(103, 77, 'egg'); P.foe('cloud', 90, 60).foe('cloud', 106, 66).foe('brolly', 98, 74).foe('snuff', 95, 48).foe('sprink', 115, 62, { nx: -1, ny: 0 }).foe('puff', 104, 74);
      P.plat(100, 46, 5).plat(107, 43, 6).plat(100, 39, 5).plat(108, 36, 5).plat(100, 32, 5).plat(107, 29, 5).plat(85, 46, 5).plat(80, 42, 5).plat(86, 38, 5).plat(80, 34, 5).foe('brolly', 104, 44).foe('dribble', 109, 44).foe('dribble', 102, 33).foe('cloud', 86, 44).foe('eel', 86, 21).foe('eel', 108, 21).spark(101, 40, 3).spark(109, 37, 3).spark(81, 43, 3).spark(87, 39, 3).spark(82, 22, 5, 2).crate(103, 32, 'fuse'); P.fill(108, 18, 8, 4, 3).item('finale', 113, 22).plat(86, 29, 5);
      // where the pipes meet
      P.carve(70, 29, 6, 6, 3).lamp(73, 29).item('powder', 76, 29); P.carve(31, 22, 39, 20, 3).plat(36, 26, 6).plat(59, 26, 6).plat(46, 30, 9).fill(69, 22, 1, 4, 3); P.boss('pipe', 50, 22, { x: 31, y: 21, w: 39, h: 20 });
      return P;
    },
  },
  {
    id: 'ride', name: 'THE LONG FUSE', line: 'One very large rocket. No brakes. No plan.', song: 'ride',
    theme: { mats: [0, { kind: K.CLOUD, c: [.42, .47, .60] }, { kind: K.CLOUD, c: [.24, .28, .40] }, { kind: K.BRICK, c: [.24, .10, .08] }, { kind: K.IRON, c: [.14, .13, .14] }], back: [0, { kind: K.CLOUD, c: [.10, .13, .21], p: -1 }], round: .42, rough: .30, wet: 0 },
    plat: 's_plank', fly: { v: 7, path: x => 19 + 4.2 * sin(x * .017) + 2 * sin(x * .041 + 1) }, low: 0,
    build() {
      const W = 690, P = new Plan(W, 40), c = this.fly.path; P.start = [8, 19]; const n = x => .5 + .5 * sin(x * .19) * sin(x * .073 + 2);
      for (let x = 0; x < W; x++) { const e = Math.min(1, Math.max(0, (x - 28) / 30)) * Math.min(1, Math.max(0, (632 - x) / 30)), lo = floor(c(x) - 8.6 + (n(x) * 3.4 - .6) * e - 2 * (1 - e)), hi = floor(c(x) + 8.6 - (n(x + 61) * 3.2 - .6) * e + 2 * (1 - e)); P.fill(x, 0, 1, Math.max(0, lo), 1).fill(x, hi, 1, 40 - hi, 2); }
      // chimneys poking through, and islands of cloud
      const chim = (x, up, h) => { const y = floor(c(x)); if (up) P.fill(x, 0, 3, y - 8 + h, 3).fill(x - 1, y - 9 + h, 5, 1, 4); else P.fill(x, y + 8 - h, 3, 40, 4); }, isle = (x, dy, w) => { const y = floor(c(x) + dy); P.fill(x + 1, y, w - 2, 1, 1).fill(x, y + 1, w, 1, 1).fill(x + 2, y + 2, w - 5, 1, 1); };
      isle(92, 1, 9); isle(118, -3, 8); [[160, 1, 6], [174, 0, 6], [188, 1, 8], [204, 0, 6], [214, 1, 6]].forEach(q => chim(...q)); isle(262, 2, 12); isle(262, -4, 12); isle(290, -1, 10); isle(320, 3, 8); isle(338, -4, 9); [[392, 1, 9], [405, 0, 8], [418, 1, 7], [431, 0, 9], [444, 1, 9], [456, 0, 6]].forEach(q => chim(...q)); isle(520, 0, 14); isle(545, 4, 8); isle(556, -4, 8);
      const g = (x, dy, o = {}) => P.foe('gull', x, c(x) + dy, { m: 0, v: 5, ...o }), row = (x, dy, k, o) => { for (let i = 0; i < k; i++) g(x + i * 1.7, dy, o); }, vee = (x, dy, o) => { g(x, dy, o); for (const i of [1, 2]) { g(x + i * 1.6, dy + i * 1.4, o); g(x + i * 1.6, dy - i * 1.4, o); } }, at = (k, x, dy, o) => P.foe(k, x, c(x) + dy, o), it = (k, x, dy) => P.item(k, x, c(x) + dy), sp = (x, dy, k = 6, a = 0) => { for (let i = 0; i < k; i++) P.spark(x + i * 1.4, c(x) + dy + sin(i * .9) * a); };
      sp(34, 0, 8, 1.4); row(48, 3, 5); it('candle', 58, -2); row(64, -3, 5); vee(80, 2, { amp: .4 }); sp(92, 5, 6); at('puff', 96, -3); at('puff', 100, 5); row(108, 3, 5, { amp: 2.6 }); it('powder', 122, 2); vee(132, 0, { m: 1, v: 4 }); at('kite', 144, 2); at('kite', 148, -3); P.lamp(154, c(154));
      sp(162, 3.5, 5); at('puff', 170, 2); at('puff', 180, -2); sp(189, 4, 4); at('puff', 196, 3); at('puff', 210, -1); P.barrel(224, c(224) + 2).barrel(226, c(224) - 1).barrel(228, c(224) + 4); vee(226, 0, { amp: .2, v: 4 }); it('shriek', 236, 3); row(240, -4, 6, { amp: 1.2 }); row(246, 4, 6, { amp: 1.2 }); P.jar(268, c(268) + .4); at('kite', 276, 0); row(284, 4, 5, { m: 1, v: 4 }); it('fuse', 296, -4); sp(292, 4, 6, .6); P.barrel(310, c(310) - 2).barrel(312, c(310) + 1); vee(318, -3); at('cloud', 326, 5); at('cloud', 334, 5); it('finale', 342, 2); vee(352, 0, { m: 2, v: 6 }); at('kite', 362, -4); at('kite', 366, 0); at('kite', 370, 4); P.lamp(382, c(382));
      sp(393, 5, 4); at('puff', 399, 2); sp(406, -5, 4); at('puff', 412, -2); P.jar(425, c(425) + 6); at('puff', 425, 1); at('puff', 437, 0); sp(445, 5, 3); at('puff', 450, 3); row(466, 0, 8, { amp: 4, v: 5 }); it('fountain', 478, 3); vee(486, 3, { m: 1, v: 5 }); vee(494, -3, { m: 1, v: 5 }); P.barrel(502, c(502)).barrel(504, c(502) + 3).barrel(506, c(502) - 3); it('powder', 512, -3); P.jar(529, c(529) - 4.5); at('cloud', 530, 6); sp(520, 5, 8); at('kite', 538, 0); at('kite', 548, 0); row(552, 1, 6, { amp: 3 }); row(560, -1, 6, { amp: 3 }); vee(576, 0, { m: 2, v: 6 }); it('fuse', 586, 2); at('kite', 592, 3); at('kite', 596, -3); sp(600, 0, 12, 2.5); it('egg', 612, 5); it('powder', 616, -2); P.lamp(622, c(622));
      const bx = 640, by = floor(c(bx + 17)) - 9; P.boss('whale', bx + 26, by, { x: bx, y: by, w: 34, h: 18 }); return P;
    },
  },
  {
    id: 'sporewood', name: 'THE SPOREWOOD', line: 'It used to be a park.', song: 'sporewood', drift: ['puff', 'slug', 'dribble', 'kite'],
    theme: { mats: [0, { kind: K.SOIL, c: [.115, .085, .10], cover: C.SPORE }, { kind: K.TIMBER, c: [.17, .10, .085] }, { kind: K.SOIL, c: [.16, .11, .13], cover: C.MOSS }, { kind: K.ASHLAR, c: [.18, .17, .22], cover: C.MOSS }], back: [0, { kind: K.SOIL, c: [.045, .035, .055], p: -1 }, { kind: K.TIMBER, c: [.075, .045, .045], p: -1 }, { kind: K.ASHLAR, c: [.06, .06, .085], p: .3 }], round: .34, rough: .20, wet: .5 },
    plat: 's_fungus',
    build() {
      const P = new Plan(226, 74), H = [20, 20, 20, 21, 22, 22, 21, 20, 18, 18, 19, 21, 23, 23, 22, 22, 24, 25, 25, 23, 21, 20, 20, 22, 24, 24, 22, 20, 19, 19, 21, 22, 22, 20, 20, 20]; const gy = x => { const i = Math.min(H.length - 1.001, x / 5), k = floor(i); return Math.round(H[k] + (H[k + 1] - H[k]) * (i - k)); }; for (let x = 0; x < 180; x++) P.fill(x, 0, 1, gy(x)); P.start = [5, 20]; P.lamp(9, gy(9)); const on = (k, x, o) => P.foe(k, x, gy(x), o);
      P.sign(13, gy(13), 'pad'); on('dribble', 20); on('puff', 26); P.pad(31, gy(31), 1.5, 30); P.plat(34, 28, 8).plat(26, 31, 6).plat(36, 34, 7).spark(35, 29, 6).spark(27, 32, 4).item('candle', 39, 35).foe('dribble', 38, 28).foe('puff', 30, 33); on('mopper', 36); on('peg', 44); P.crate(24, gy(24), 'powder').barrel(40, gy(40));
      // the hollow oak: up through the middle and out along the canopy
      const T = 52; P.fill(T, gy(T) - 1, 3, 34, 2).fill(T + 11, gy(T), 3, 34, 2).fill(T, 54, 14, 3, 2).back(T + 3, 14, 8, 41, 2).carve(T, gy(T), 3, 5, 2).carve(T + 11, gy(T + 11), 3, 6, 2); P.plat(T + 3, 25, 4).plat(T + 7, 28, 4).plat(T + 3, 31, 4).plat(T + 7, 34, 4).plat(T + 3, 37, 4).plat(T + 7, 40, 4).plat(T + 3, 43, 4).plat(T + 7, 46, 4); P.carve(T + 11, 41, 3, 5, 2).carve(T, 44, 3, 5, 2).foe('brolly', T + 7, 36).foe('dribble', T + 4, 38).spark(T + 5, 26, 5, 0, 4.6).item('shriek', T + 8, 47); P.crack(T + 4, 53, 6, 1).carve(T + 4, 54, 6, 3); P.fill(T + 2, 57, 2, 1, 2).jar(T + 6, 59); P.plat(T + 4, 50, 6).plat(T + 5, 58, 4);
      P.plat(44, 44, 8).plat(36, 41, 6).plat(27, 43, 7).foe('puff', 40, 45).spark(45, 45, 5).spark(28, 44, 5).crate(30, 44, 'egg'); // canopy left
      P.plat(66, 41, 6).plat(75, 42, 7).plat(85, 40, 7).plat(95, 43, 7).plat(105, 41, 6).plat(114, 38, 7).plat(124, 41, 8).foe('puff', 78, 45).foe('brolly', 88, 46).foe('puff', 97, 46).foe('kite', 108, 46).foe('sprink', 126, 42).spark(76, 43, 5).spark(86, 41, 5).spark(96, 44, 5).spark(115, 39, 5).key(129, 42, 'moon').item('powder', 118, 39);
      // the forest floor
      P.lamp(70, gy(70)); on('mopper', 76); on('puff', 82); on('dribble', 88); on('peg', 92); P.pad(98, gy(98), 1.5, 31).plat(90, 31, 6).plat(101, 33, 6).foe('puff', 93, 33).spark(91, 32, 4).spark(102, 34, 4).crate(103, 34, 'fuse'); on('snuff', 106); P.barrel(110, gy(110)).crate(112, gy(112)); on('dribble', 118); on('slug', 122); P.pad(120, gy(120), 1.5, 31);
      // roots: a cave under the hill, from a hole at 84 to a way out at 134
      P.carve(83, 9, 5, 14, 1).carve(83, 6, 52, 7, 1).carve(131, 6, 5, 16, 1).plat(83, 18, 3).plat(85, 14, 3).plat(83, 10, 3).plat(131, 9, 3).plat(133, 12, 3).plat(131, 15, 3).plat(133, 18, 3).plat(83, 21, 5).plat(131, gy(131) - 1, 5); P.water(96, 6, 9, 0); P.fill(96, 6, 4, 2).fill(108, 6, 5, 2).fill(119, 6, 3, 3); P.foe('slug', 92, 6).foe('slug', 102, 6).foe('sprink', 105, 12, { ny: -1 }).foe('sprink', 116, 12, { ny: -1 }).foe('puff', 112, 9).foe('snuff', 125, 6).thorns(101, 6, 5).spark(90, 7, 4).spark(109, 9, 3).spark(122, 7, 4).item('fountain', 116, 6); P.crack(93, 3, 3, 3).carve(88, 1, 13, 2, 1).carve(93, 1, 3, 3, 1).jar(98, 1).spark(89, 1, 3);
      // the bandstand and the way to the pond
      P.lamp(139, gy(139)); on('mopper', 143); on('puff', 147); on('peg', 150); P.fill(152, 30, 16, 2, 4).back(153, gy(152), 14, 12, 3).plat(147, 26, 5).foe('mopper', 158, 32).foe('dribble', 163, 32).spark(154, 33, 6).item('fuse', 160, 33); P.pad(145, gy(145), 1.5, 30); P.plat(168, 34, 5).plat(160, 37, 5).plat(150, 40, 6).plat(140, 43, 6).jar(142, 44).foe('kite', 156, 44); on('snuff', 162); P.fill(172, 24, 3, 30, 2).fill(172, 20, 3, 4, 2).door(172, 20, 3, 4, 'moon'); P.fill(175, 0, 51, 20); P.fill(224, 20, 2, 54, 2);
      P.lamp(178, 20).item('powder', 180, 20); P.boss('toad', 210, 20, { x: 184, y: 19, w: 40, h: 19 }); P.ambush(4, 34, 19, 34, 'powder', [['slug', 3], ['puff', 2]], [['puff', 3], ['dribble', 3]]).ambush(92, 36, 21, 40, 'fuse', [['kite', 3], ['slug', 2]], [['puff', 4], ['snuff', 1]]); return P;
    },
  },
  {
    id: 'fair', name: 'THE COLD FAIR', line: 'Closed for the season. It has been a long season.', song: 'fair', drift: ['skate', 'skate', 'brolly', 'kite'],
    theme: { mats: [0, { kind: K.ICE, c: [.24, .37, .48], cover: C.SNOW }, { kind: K.STRIPE, c: [.42, .10, .13] }, { kind: K.TIMBER, c: [.24, .16, .14], cover: C.SNOW }, { kind: K.ASHLAR, c: [.22, .26, .36], cover: C.SNOW }], back: [0, { kind: K.STRIPE, c: [.17, .055, .10], p: -1 }, { kind: K.TIMBER, c: [.075, .055, .075], p: -1 }, { kind: K.ICE, c: [.05, .09, .14], p: -1 }, { kind: K.HOUSE, c: [.13, .11, .17], p: .6 }], round: .22, rough: .10, wet: .35 },
    plat: 's_rail', mover: 's_plank',
    build() {
      const P = new Plan(252, 66); P.G.ice = 1; P.start = [5, 16]; P.fill(0, 0, 44, 16).lamp(9, 16).sign(14, 16, 'ice');
      // the gate and the first tents
      P.back(18, 16, 14, 10, 1).fill(17, 26, 16, 1, 2).fill(20, 27, 10, 1, 2).fill(23, 28, 4, 1, 2); P.foe('skate', 26, 16).foe('skate', 34, 16).foe('dribble', 22, 16).plat(12, 19, 4).plat(14, 22, 4).plat(13, 25, 4).spark(20, 28, 2).spark(27, 28, 2).foe('peg', 24, 29).crate(30, 27, 'powder').crate(36, 16).crate(37, 16, 'fuse');
      // the coaster: rails climbing away over a frozen drop
      P.fill(44, 0, 60, 6).thorns(44, 6, 5).thorns(60, 6, 6).thorns(80, 6, 6); [[46, 17, 5], [54, 19, 5], [62, 21, 6], [71, 24, 6], [80, 27, 7], [90, 24, 5], [97, 20, 5]].forEach(([x, y, w]) => P.plat(x, y, w)); P.arc(47, 18, 4, 4, .4).arc(63, 22, 5, 5, .4).arc(81, 28, 5, 5, .4).foe('skate', 64, 22).foe('skate', 83, 28).foe('kite', 74, 30).foe('brolly', 92, 32); P.steps(50, 9, 4, 5, 2, 3).plat(66, 12, 5).plat(75, 10, 5).plat(86, 11, 5).plat(94, 14, 4).plat(99, 17, 4).foe('dribble', 78, 11).item('fountain', 77, 11).spark(67, 13, 4).spark(87, 12, 4).foe('sprink', 58, 6); P.carve(100, 0, 0, 0);
      // the big wheel
      P.fill(104, 0, 60, 16).lamp(107, 16); const wx = 128, wy = 33; for (let i = 0; i < 8; i++) P.mover(wx, wy, 3, { R: 13, w0: .32, a0: i * PI / 4 }); P.prop('s_wheel', wx, wy, -2.4, { wheel: .32 }).prop('s_legs', wx, wy, -2.0); P.plat(113, 19, 5).plat(109, 23, 5).plat(112, 27, 4).plat(108, 31, 5).plat(108, 35, 4).spark(109, 32, 3); P.foe('mopper', 118, 16).foe('skate', 124, 16).foe('skate', 132, 16).foe('snuff', 140, 16).barrel(121, 16).crate(136, 16, 'finale'); P.plat(125, 50, 7).jar(128, 52).spark(126, 51, 5).plat(104, 39, 5).plat(108, 43, 5).plat(113, 46, 5).plat(119, 48, 4).foe('kite', 128, 46); P.plat(142, 20, 5).plat(147, 24, 5).plat(141, 28, 5).plat(147, 32, 5).foe('brolly', 146, 30).foe('sprink', 144, 29).item('shriek', 149, 33).spark(142, 21, 3).spark(148, 25, 3);
      // the hall of ice: under the wheel, for people who dig
      P.carve(108, 6, 52, 7, 3).crack(112, 13, 3, 3).carve(110, 6, 4, 7, 3).plat(111, 9, 4); P.foe('skate', 122, 6).foe('skate', 134, 6).foe('sprink', 128, 12, { ny: -1 }).foe('iron', 142, 6).spark(118, 7, 6, 2).spark(136, 7, 5, 2).thorns(126, 6, 4).crack(152, 6, 1, 7).jar(156, 6).item('egg', 154, 6).item('powder', 149, 6); P.plat(118, 9, 3);
      // the helter-skelter: a striped tower, up and round and out of the top
      P.fill(164, 0, 40, 16).fill(164, 16, 3, 24, 2).fill(181, 16, 3, 21, 2).fill(164, 40, 20, 2, 2).fill(168, 42, 12, 2, 2).fill(171, 44, 6, 2, 2).carve(164, 16, 3, 5, 1).back(167, 16, 14, 24, 1).lamp(161, 16); P.plat(167, 19, 5).plat(175, 22, 6).plat(167, 25, 5).plat(175, 28, 6).plat(167, 31, 5).plat(175, 34, 6); P.foe('peg', 172, 16).foe('dribble', 177, 23).foe('sprink', 174, 39, { ny: -1 }).foe('brolly', 172, 32).foe('dribble', 169, 32).spark(168, 20, 3).spark(176, 23, 4).spark(168, 26, 3).spark(176, 29, 4).crate(179, 28, 'fuse').carve(181, 34, 3, 3, 1); P.fill(181, 33, 5, 1, 2); P.crack(164, 34, 3, 3).plat(156, 34, 8).plat(148, 37, 5).plat(140, 39, 5).jar(142, 40).spark(157, 35, 5).plat(167, 34, 4).foe('kite', 152, 42);
      P.plat(188, 30, 5).plat(194, 26, 5).plat(188, 22, 5).plat(195, 19, 5).foe('kite', 196, 34).foe('skate', 192, 16).foe('iron', 198, 16).spark(189, 31, 3).spark(195, 27, 3).spark(189, 23, 3).crate(187, 16).crate(186, 16, 'powder').crate(186, 17);
      P.fill(204, 0, 48, 16).fill(250, 16, 2, 50, 4).lamp(204, 16).item('powder', 206, 16); P.boss('carousel', 231, 16, { x: 210, y: 15, w: 40, h: 19 }); P.ambush(4, 36, 14, 26, 'powder', [['skate', 4]], [['kite', 2], ['skate', 3]]).ambush(110, 34, 15, 28, 'fuse', [['skate', 3], ['brolly', 2]], [['snuff', 1], ['peg', 2]], [['skate', 5]]); return P;
    },
  },
  {
    id: 'wringer', name: 'THE WRINGER', line: 'Where the weather is made. Mind your sleeves.', song: 'wringer', drift: ['peg', 'dribble', 'brolly', 'mopper'],
    theme: { mats: [0, { kind: K.IRON, c: [.17, .15, .16] }, { kind: K.GLAZED, c: [.24, .27, .30] }, { kind: K.IRON, c: [.28, .12, .07] }, { kind: K.TIMBER, c: [.20, .13, .09] }], back: [0, { kind: K.IRON, c: [.06, .055, .07], p: -1 }, { kind: K.GLAZED, c: [.075, .09, .11], p: .35 }, { kind: K.BRICK, c: [.09, .05, .05], p: -1 }], round: .10, rough: .03, wet: .6 },
    plat: 's_grate', mover: 's_lift',
    build() {
      const P = new Plan(226, 100, { solid: 1 }); P.start = [6, 14];
      // the laundry: belts that disagree about which way is forward
      P.carve(3, 14, 60, 18, 1).lamp(9, 14).sign(14, 14, 'belt').belt(18, 13, 12, 5).belt(33, 13, 12, -5).foe('peg', 24, 14).foe('peg', 36, 14).foe('iron', 42, 14).foe('dribble', 30, 14); P.plat(16, 17, 5).plat(22, 20, 6).plat(31, 23, 6).plat(40, 20, 6).plat(49, 23, 6).foe('mopper', 34, 24).foe('sprink', 27, 31, { ny: -1 }).foe('sprink', 46, 31, { ny: -1 }).item('candle', 24, 21).spark(32, 24, 4).spark(41, 21, 4).spark(50, 24, 4).crate(52, 24, 'powder').crate(17, 18).plat(38, 26, 5).plat(31, 28, 4).jar(33, 29);
      P.jet(48, 14, 6, { per: 2.8 }).jet(53, 14, 6, { per: 2.8, ph: 1.4 }).foe('snuff', 58, 14);
      // the presses
      P.carve(63, 14, 44, 7, 3).lamp(65, 14); for (let i = 0; i < 4; i++) P.press(70 + i * 9, 21, 3, 7, { per: 2.9, ph: i * .72 }); P.belt(69, 13, 14, 3).belt(87, 13, 14, -3).foe('dribble', 76, 14).foe('peg', 85, 14).foe('iron', 94, 14).spark(75, 15, 3).spark(84, 15, 3).spark(93, 15, 3); P.carve(63, 24, 44, 8, 2).carve(63, 24, 1, 8, 1).foe('dribble', 72, 24).foe('mopper', 80, 24).foe('snuff', 90, 24).item('fountain', 86, 24).spark(74, 25, 5).crate(96, 24, 'finale').crate(97, 24).plat(56, 26, 6);
      // the lift shaft, and the ledges for people who do not trust lifts
      P.carve(107, 8, 20, 72, 1).fill(107, 8, 20, 4, 3).thorns(107, 12, 5).thorns(122, 12, 5).lamp(105, 14).plat(107, 14, 5); P.mover(117, 14, 4, { dy: 46, v: 6 }); let i = 0; for (let y = 17; y < 76; y += 3, i++) P.plat([112, 121, 114, 108][i % 4], y, 5); P.foe('sprink', 107, 28, { nx: 1, ny: 0 }).foe('sprink', 126, 36, { nx: -1, ny: 0 }).foe('brolly', 118, 34).foe('brolly', 116, 46).foe('cloud', 118, 58).foe('peg', 110, 45).foe('sprink', 107, 54, { nx: 1, ny: 0 }).spark(117, 22, 9, 0, 5); P.carve(122, 38, 24, 8, 3).lamp(130, 38).item('shriek', 134, 38).foe('iron', 138, 38).foe('snuff', 142, 38).crate(144, 38, 'fuse'); P.crack(146, 38, 2, 4).carve(148, 38, 9, 6, 3).jar(154, 38).spark(149, 39, 4);
      // the boiler gallery, with the key to the roof
      P.carve(60, 58, 47, 16, 2).lamp(102, 58).plat(100, 61, 4); P.jet(94, 58, 7, { per: 3 }).jet(88, 58, 7, { per: 3, ph: 1 }).jet(82, 58, 7, { per: 3, ph: 2 }).foe('iron', 76, 58).foe('peg', 86, 58).foe('mopper', 70, 58).foe('sprink', 84, 73, { ny: -1 }).foe('cloud', 74, 68).plat(90, 65, 6).plat(82, 68, 5).plat(74, 65, 6).plat(66, 62, 5).spark(91, 66, 4).spark(75, 66, 4).item('powder', 84, 69).key(62, 58, 'roof').crate(64, 58, 'egg'); P.crack(60, 66, 0, 0); P.crack(58, 58, 2, 4).carve(46, 58, 12, 7, 3).jar(48, 58).spark(50, 59, 5);
      // the mangle: a last corridor with everything in it
      P.carve(127, 70, 50, 9, 1).door(127, 70, 2, 4, 'roof').fill(127, 74, 2, 5).lamp(131, 70); P.plat(121, 70, 6); P.fill(135, 77, 40, 2, 3).press(138, 77, 3, 7, { per: 2.6 }).press(156, 77, 3, 7, { per: 2.6, ph: 1.3 }).belt(136, 69, 16, -4).belt(154, 69, 14, 4).jet(147, 70, 6, { per: 2.6 }).foe('peg', 144, 70).foe('iron', 152, 70).foe('snuff', 164, 70).foe('dribble', 168, 70).foe('peg', 170, 70).spark(142, 71, 4).spark(160, 71, 4).item('fuse', 166, 70); P.carve(172, 70, 6, 11, 1).plat(172, 73, 3).plat(175, 76, 3).plat(172, 79, 3);
      // the roof
      P.carve(0, 81, 226, 19).carve(172, 78, 6, 4).fill(0, 79, 172, 2, 1).fill(170, 79, 2, 3, 1); P.back(172, 70, 6, 9, 1); P.lamp(181, 81).item('powder', 184, 81).item('finale', 186, 81); P.boss('blanket', 206, 81, { x: 188, y: 80, w: 37, h: 18.9 }); P.fill(225, 81, 1, 19, 1); P.ambush(38, 34, 13, 28, 'powder', [['peg', 2], ['dribble', 3]], [['iron', 1], ['brolly', 3]]).ambush(141, 34, 69, 78, 'finale', [['dribble', 4]], [['peg', 3], ['mopper', 2]]); return P;
    },
  },
];
void hash1;
