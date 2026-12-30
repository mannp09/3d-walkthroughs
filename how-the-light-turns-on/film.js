// The timeline: where the camera is and when, what glows, how fast the machine turns, and the light of the evening.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, cl, mix, ease, pop, curve } from '../shared/kit.js';
import { stage, run, s, into, w, ws, we, END } from '../shared/player.js';
import { U, dusk, HOLE, track, CITY } from './look.js';
import { home, HOLE2, LAWN, PZ, ROAD } from './home.js';
import { land, height, HUB, TWX } from './land.js';
import { plant, X0, Y0, XT, YW } from './plant.js';
import { city, BC, ARM } from './city.js';
import { extras, ROWX, ROWY, BT } from './extras.js';
import { far, FAXIS } from './far.js';
const st = await stage({ fog: ['#6f6b8e', 300, 2600], exposure: 1.06 }),
  { S, sun, hemi, SK, low } = st;
dusk(st);
const HM = home(low),
  LD = land(low),
  PL = plant(low),
  CT = city(low),
  EX = extras(),
  FA = far();
S.add(HM, LD, PL, CT, EX, FA);
// repeated shapes get their own two shadow materials: sharing one with plain shapes makes three.js check the shader again at every change
const DP = [new T.MeshDepthMaterial(), new T.MeshDepthMaterial()];
S.traverse((o) => {
  if (o.isInstancedMesh) o.customDepthMaterial = DP[o.instanceColor ? 1 : 0];
});
// things that throw a shadow only while we are near enough to see it
const casters = (g) => {
    const L = [];
    g.traverse((o) => {
      if (o.castShadow) L.push(o);
    });
    let was = true;
    return (on) => {
      if (on !== was) {
        was = on;
        for (const o of L) o.castShadow = on;
      }
    };
  },
  castST = casters(HM.ST),
  castLD = casters(LD);
FA.traverse((o) => {
  o.castShadow = false;
});
// four lamps that move from place to place, never hidden
const LP = Array.from({ length: 4 }, () => {
    const l = new T.PointLight('#ffc27a', 0, 0, 2);
    S.add(l);
    return l;
  }),
  lamp = (i, x, y, z, k, c = '#ffc27a') => {
    const l = LP[i];
    l.position.set(x, y, z);
    l.intensity = k;
    l.color.set(c);
  };
// moments
const FLIP = w(0, 'switch') + 0.12,
  FOL = w(1, 'follow'),
  OPEN = w(3, 'way') - 0.45,
  MAG = w(3, 'big') - 0.3,
  PUT = w(3, 'put'),
  COIL = w(3, 'coils'),
  TURN = w(3, 'turn'),
  LIFT = w(4, 'mostly'),
  GAS = w(4, 'gas') - 0.35,
  BOIL = w(4, 'boil'),
  STEAM = w(4, 'steam') - 0.1,
  RIV = w(4, 'river') - 0.62,
  WIN = w(4, 'wind') - 0.55,
  HOT = w(5, 'lot'),
  LOSS = w(5, 'heat', 1),
  TRF = w(6, 'transformer'),
  FIVE = w(9, 'five'),
  LOST = w(9, 'lost'),
  CELLS = w(10, 'stores'),
  NOW = w(10, 'power') - 0.15,
  MADE = w(10, 'was') - 0.12,
  HOMEC = w(11, 'city'),
  LIGHTS = w(11, 'turns'),
  SLOW = w(11, 'slow'),
  PUSH = w(11, 'push'),
  EV = ws(12),
  FIN = ws(13) - 0.35,
  CLICK = w(13, 'switch') + 0.05,
  LEAN = w(13, 'leans');
// how far the machine has turned: speed added up over time, and lined up so the magnet stands upright when it is shown
const om = track([
    [0, 9],
    [OPEN - 0.9, 9],
    [OPEN + 0.35, 0],
    [TURN - 0.05, 0],
    [TURN + 0.7, 3.3],
    [ws(4), 3.3],
    [ws(4) + 2, 5],
    [STEAM, 5.2],
    [STEAM + 1, 7.2],
    [31, 6],
    [40, 4],
    [68, 3.4],
    [w(11, 'machines'), 3.4],
    [SLOW + 0.55, 1.15],
    [PUSH - 0.1, 1.3],
    [PUSH + 0.75, 4.0],
    [EV + 0.3, 3.4],
    [LEAN - 0.2, 3.4],
    [LEAN + 0.8, 6],
    [END + 1, 6],
  ]),
  DT = 0.02,
  TH = [0];
for (let i = 1; i < (END + 2) / DT; i++) TH.push(TH[i - 1] + om(i * DT) * DT);
const th0 = TH[Math.round(MAG / DT)],
  turn = (t) => {
    const x = cl(t, 0, END + 1) / DT,
      i = x | 0;
    return mix(TH[i], TH[i + 1], x - i) - th0;
  };
const wind = track([
    [29, 6.5],
    [31, 2.4],
    [33, 1.5],
    [90, 1.5],
  ]),
  WD = [0];
for (let i = 1; i < 4600; i++) WD.push(WD[i - 1] + wind(i * DT) * DT);
// the ride along the wire, from the switch to the shaft
const y7 = height(1145, 0),
  rd = curve(
    new T.CatmullRomCurve3(
      [
        [4, 1.25, -0.4],
        [4.05, 1.42, -0.36],
        [4.09, 1.68, -0.36],
        [4.3, 1.78, -0.38],
        [4.9, 2.3, -0.1],
        [6.4, 4.2, 1.6],
        [10, 7.6, 7],
        [15, 10.7, 13],
        [25, 10.7, 13],
        [55, 10.7, 13],
        [135, 10.7, 13],
        [215, 10.7, 13],
        [254, 13, 13],
        [303, 18, 14],
        ...TWX.map((x, i) => [x, LD.towers[i].p[1] + 33.2, LD.towers[i].p[2] + 5.8]),
        [1190, y7 + 22, 3],
        [1225, 13, 1.5],
        [1244, 9.9, 0.6],
        [1256, 9.0, 1],
        [1263, 6.0, 1.4],
        [X0 + 4.45, Y0, 0],
      ].map((p) => new T.Vector3(...p)),
      false,
      'centripetal',
    ).getPoints(900),
  ),
  sA = (p) => rd.near(...p),
  ride = track([
    [0, 0],
    [FOL - 0.1, 0],
    [5.45, sA([4.08, -0.36, 1.62])],
    [6.2, sA([4.3, -0.38, 1.78])],
    [6.75, sA([4.9, -0.1, 2.3])],
    [7.35, sA([8, 4, 5.9])],
    [7.95, sA([15, 13, 10.7])],
    [8.6, sA([70, 13, 10.7])],
    [9.2, sA([254, 13, 13])],
    [9.75, sA([600, 8, 40])],
    [10.35, sA([1010, 3, 40])],
    [10.85, sA([1200, 2, 20])],
    [11.25, sA([1252, 1, 9.3])],
    [11.75, rd.L],
    [99, rd.L],
  ]);
const sub = { x: 0, y: 0, z: 0 },
  RUN = RIV;
// a key given in real places, for the part inside the wall
const at = (t, c, l, f) => {
  const p = rd.get(ride(t)),
    q = [p.x, p.y, p.z];
  return [t, 1, c.map((v, i) => v - q[i]), l.map((v, i) => v - q[i]), f, 1];
};
// ---- the shots
const W = LD.wind,
  G1 = [BC[0] + 2, BC[1] - 92 + 40, BC[2] - ARM],
  gd = [-Math.cos(0.5), 0.12, Math.sin(0.5)],
  gx = (d, o = [0, 0, 0]) => [G1[0] + gd[0] * d + o[0], G1[1] + gd[1] * d + o[1], G1[2] + gd[2] * d + o[2]],
  hd = height(880, 55);
const SH = [
  s(
    0,
    [0, 1, [-1.66, 0.32, 1.98], [-0.72, 0.07, -0.5], 47, 1.12, 0.08],
    [1.9, 1, [-1.56, 0.28, 1.82], [-0.66, 0.05, -0.5], 47, 1.12, 0.04],
    [3.2, 1, [-0.72, 0.1, 0.42], [-0.02, -0.05, -0.06], 42, 1.1],
    [FOL, 1, [-0.62, 0.08, 0.16], [0.04, 0, -0.01], 42, 1.05],
    at(5.0, [3.44, 1.46, 0.2], [4.04, 1.47, -0.44], 46),
    at(5.5, [3.5, 1.55, 0.1], [4.07, 1.55, -0.44], 46),
    at(5.95, [3.66, 1.62, -0.05], [4.16, 1.66, -0.42], 48),
    at(6.3, [3.9, 1.72, -0.26], [4.7, 1.86, -0.42], 54),
    [6.75, 1, [-0.55, 0.02, -0.05], [0.9, 0.4, 0.6], 56, 1],
    [7.35, 1, [-2.2, -0.3, -1.4], [3, 1.8, 3], 54, 1],
    [7.95, 1, [-6, 1.5, 1.6], [9, -0.1, 0.2], 52, 1],
    [8.6, 1, [-9, 2.4, 3.2], [14, -0.9, -0.6], 52, 1],
    [9.2, 1, [-16, 5, 6], [22, -2, -2], 52, 1],
    [9.75, 1, [-26, 7, 11], [30, -5, -4], 52, 1],
    [10.35, 1, [-28, 7, 11], [34, -8, -4], 50, 1],
    [10.85, 1, [-24, 5, 6], [26, -5, -2], 50, 1],
    [11.25, 1, [-9, 3.2, 3.6], [13, -3.4, -0.8], 48, 1],
    [11.75, 1, [-1.0, 1.7, 5.0], [0.1, -0.1, 0], 42, 1.15],
    [12.5, 1, [-3.0, 2.2, 7.6], [-0.9, 0.0, 0], 42, 1.2],
    [13.3, 1, [-13.2, 2.6, 8.2], [-6, 0.0, 0], 44, 1.2],
    [14.3, 1, [-17.0, 1.5, 3.8], [-6.4, 0.5, -0.5], 47, 1.15],
    [w(3, 'inside'), 1, [-16.8, 1.3, 2.8], [-6.6, 0.7, -0.8], 47, 1.12],
    [TURN, 1, [-16.4, 1.2, 1.7], [-6.6, 0.8, -1.1], 47, 1.12],
    [we(3), 1, [-16.0, 1.5, 0.4], [-6.6, 0.8, -1.2], 47, 1.12],
    [ws(4) + 0.9, 1, [-12.5, 3.6, 5.5], [-3.5, -0.3, 0], 44, 1.4],
    [LIFT + 0.7, 1, [-1.5, 3.6, 11.5], [2.5, -0.2, 0], 44, 1.3],
    [GAS - 0.1, 1, [15.8, 2.2, 13.6], [20.8, -0.5, -0.5], 46, 1.25],
    [BOIL + 0.2, 1, [19.8, 3.8, 12.2], [22.4, 1.5, -0.5], 46, 1.25],
    [STEAM - 0.05, 1, [13.5, 4.6, 11.4], [14.5, 1.8, 0], 46, 1.25],
    [STEAM + 0.85, 1, [3.6, 3.6, 8.2], [5.6, 0.4, 0], 44, 1.2],
    [RIV + 0.75, 1, [-0.4, 2.6, 5.4], [2.6, 0.3, 0], 42, 1.15],
  ),
  into(
    s(
      RIV,
      [RIV, 0, [620.4, 5.6, -104.4], HUB, 42, 1.2],
      [RIV + 0.6, 0, [615.4, 7.2, -100.6], [628.4, 3.7, -113.6], 44, 1.25],
      [WIN + 0.75, 0, [604, 11.4, -91], [629.6, 5, -114], 46, 1.35],
    ),
    { from: [X0 + 6.9, Y0, 0], d: 0.72 },
  ),
  into(
    s(
      WIN,
      [WIN, 0, [W.x - 7, W.y + 1, W.z + 44], [W.x, W.y, W.z], 44, 1.3],
      [30.62, 0, [W.x - 3, W.y - 4, W.z + 60], [W.x, W.y - 3, W.z], 44, 1.3],
      [30.98, 0, [1229, W.y - 22, -182], [1231, W.y - 22, -290], 47, 1.1],
      [31.32, 0, [1236, 44, -76], [1233, 46, -200], 48, 1.05],
      [31.68, 0, [1243.6, 11, 4.8], [1239, 6.4, -7], 47, 1.05],
      [32.25, 0, [1244.0, 5.3, 3.5], [1240.4, 4.5, -0.4], 42, 1.05],
      [34.6, 0, [1242.3, 4.42, 2.3], [1239.7, 4.42, 0], 41, 1.05],
      [we(5), 0, [1239.4, 4.4, 2.6], [1237.0, 4.45, 0], 42, 1.05],
      [TRF - 0.6, 0, [1233, 5.0, 8.6], [1230.2, 3.9, 0], 44, 1.2],
      [TRF + 0.7, 0, [1227.4, 4.9, 10.4], [1227.8, 3.75, 0], 44, 1.45],
      [w(6, 'way'), 0, [1225.8, 6.4, 11.6], [1226, 5.6, 0], 44, 1.45],
      [w(6, 'same'), 0, [1222.4, 10.5, 13.4], [1221.6, 10.8, 0], 46, 1.3],
      [w(6, 'less'), 0, [1216.5, 17, 15], [1213, 16.6, 0], 46, 1.2],
      [we(6), 0, [1196, 29, 27], [1172, 31, 2], 48, 1.1],
      [46.6, 0, [1088, 37, 80], [1034, 38, 2], 50, 1.05],
      [w(7, 'why'), 0, [905, hd + 9, 74], [935, hd + 15, 14], 50, 1],
      [w(7, 'tall', 2) + 0.2, 0, [869, hd + 1.9, 63], [906, hd + 16.5, 22], 50, 1],
      [w(7, 'far'), 0, [862, hd + 1.5, 60], [898, hd + 17.5, 20], 50, 1],
      [we(7), 0, [850, hd + 3.2, 60], [882, hd + 18.5, 18], 50, 1],
      [ws(8) + 0.45, 0, [640, 64, 74], [625, 40, 8], 52, 1],
      [w(8, 'happens') + 0.35, 0, [372, 34, 62], [345, 22, 12], 50, 1.05],
      [w(8, 'substation'), 0, [296, 11.5, 47], [286, 7.2, 13], 46, 1.2],
      [w(8, 'voltage'), 0, [284, 9.6, 42], [277, 7.0, 13], 46, 1.2],
      [w(8, 'down') + 0.05, 0, [264, 9.6, 39], [261, 8.0, 13], 46, 1.2],
      [w(8, 'then') - 0.1, 0, [150, 11.5, 31], [139, 9.6, 13], 50, 1],
      [w(8, 'can') - 0.05, 0, [26, 10.6, 21], [20, 9.6, 13], 46, 1.05],
      [w(8, 'pole'), 0, [18.6, 10.1, 19.0], [15.7, 9.3, 13], 42, 1.1],
      [w(8, 'low') - 0.1, 0, [17.2, 9.0, 18.8], [14.6, 8.2, 12], 42, 1.1],
      [we(8) - 0.1, 0, [8.6, 3.6, 17.2], [2.4, 2.6, 3.4], 46, 1.1],
      [ws(9) + 0.35, 0, [-3.4, 9.2, 33.5], [ROWX + 0.2, 10.6, 13], 42, 1.9],
      [LOST + 0.1, 0, [-6.4, 9.4, 33], [ROWX - 0.4, 10.7, 13], 42, 1.9],
      [w(10, 'strange') + 0.1, 0, [-35, 5.2, 22], [-41, 3.2, 3], 46, 1.3],
      [CELLS, 0, [-42.8, 3.7, 15.4], [-45.4, 1.6, 2.2], 46, 1.5],
      [NOW + 0.8, 0, [-42.0, 2.4, 10.6], [-42.4, 0.95, 2.6], 44, 1.3],
    ),
    { from: HUB, d: 0.7 },
  ),
  into(s(NOW, [NOW, 0, [1.75, 1.52, -0.15], [2.5, 1.8, -2.05], 44, 1.25], [MADE + 0.8, 0, [2.05, 1.6, -0.75], [2.55, 1.8, -2.05], 42, 1.25]), {
    from: EX.CELL,
    d: 0.75,
  }),
  into(
    s(
      MADE,
      [MADE, 0, gx(62), [G1[0], G1[1] - 4, G1[2]], 44, 1.5],
      [MADE + 0.95, 0, gx(74), [G1[0], G1[1] - 6, G1[2]], 44, 1.5],
      [HOMEC + 0.6, 0, [-668, 226, 34], [-392, 176, ROAD - 2], 46, 1.75],
      [w(11, 'machines'), 0, [-690, 214, 48], [-392, 170, ROAD], 44, 1.75],
      [PUSH, 0, [-696, 208, 14], [-392, 168, ROAD], 44, 1.75],
      [EV, 0, [-716, 214, 4], [-392, 166, ROAD], 44, 1.75],
      [FIN + 0.9, 0, [-770, 232, 34], [-392, 164, ROAD], 45, 1.75],
    ),
    { from: HM.LP, d: 0.8 },
  ),
  into(
    s(
      FIN,
      [FIN, 0, [2.3, 1.56, 1.62], [3.24, 1.31, -0.9], 47, 1.12, 0.08],
      [CLICK - 0.1, 0, [2.4, 1.53, 1.5], [3.32, 1.29, -0.9], 47, 1.12, 0.08],
      [CLICK + 0.35, 0, [2.1, 1.54, 1.2], [3.3, 1.3, -0.9], 48, 1.1, 0.05],
      [84.8, 0, [-1.5, 1.8, 0.1], [3.2, 1.45, -0.5], 50, 1],
      [85.25, 0, [-6.6, 2.4, 0.7], [3.0, 2.2, 0.1], 52, 1],
      [85.8, 0, [-27, 12.5, 15], [60, 10, 5], 50, 1],
      [86.5, 0, [-58, 25, 23.5], [500, -14, 8], 42, 1],
      [87.6, 0, [-84, 31, 25], [1000, -88, 16], 33, 1],
      [END, 0, [-90, 32.5, 25.4], [1000, -94, 16], 31.5, 1],
    ),
    { from: [BC[0], BC[1] - 52, BC[2] - ARM], d: 0.85 },
  ),
];
const [A1, B1, C1, D1, E1, F1] = SH;
// a phone held upright is too narrow for some views: these keys replace the ones at the same moment, or are added
const tall = (q, drop, ...K) => s(q.t, ...[...q.K.filter((k) => !drop(k[0])), ...K].sort((a, b) => a[0] - b[0]));
const TALL = [
  tall(
    A1,
    (t) => t < FOL - 0.1,
    [0, 1, [-1.02, 0.2, 0.98], [-0.1, 0.02, -0.12], 40, 1],
    [FLIP + 0.1, 1, [-1.0, 0.2, 0.94], [-0.12, 0.03, -0.14], 40, 1],
    [1.85, 1, [-1.05, 0.22, 1.0], [-1.36, 0.22, -1.65], 46, 1],
    [2.35, 1, [-1.0, 0.2, 0.94], [-1.2, 0.18, -1.5], 45, 1],
    [3.45, 1, [-0.76, 0.12, 0.4], [-0.02, -0.01, -0.03], 40, 1],
  ),
  tall(
    C1,
    (t) => t > ws(9) && t < w(10, 'strange') + 0.05,
    [ws(9) + 0.45, 0, [-3.6, 8.6, 33], [ROWX + 0.2, 10.6, 13], 56, 1],
    [LOST + 0.1, 0, [-6.0, 8.8, 32.6], [ROWX - 0.4, 10.7, 13], 56, 1],
  ),
  tall(
    F1,
    (t) => t < 84.5 || t > 86,
    [86.5, 0, [-58, 29, 10.5], [500, -62, 20], 42, 1],
    [87.6, 0, [-82, 40, 9], [1000, -150, 34], 33, 1],
    [END, 0, [-88, 42, 9], [1000, -160, 36], 31.5, 1],
    [FIN, 0, [2.86, 1.5, 0.66], [3.86, 1.22, -0.45], 42, 1],
    [CLICK - 0.1, 0, [2.95, 1.46, 0.58], [3.92, 1.2, -0.42], 41, 1],
    [CLICK + 0.35, 0, [2.7, 1.5, 0.56], [3.8, 1.24, -0.55], 44, 1],
  ),
];
const follow = (t, Q) => {
  if (Q === F1) {
    sub.x = 4;
    sub.y = 1.2;
    sub.z = -0.4;
    return sub;
  }
  if (Q !== A1) {
    sub.x = sub.y = sub.z = 0;
    return sub;
  }
  const p = rd.get(ride(t));
  sub.x = p.x;
  sub.y = p.y;
  sub.z = p.z;
  return sub;
};
// what the light is like. n: night 0 to 1, d: day 0 to 1, room, hall: how far inside we are
const nightT = track([
    [0, 0.12],
    [8, 0.2],
    [45, 0.3],
    [52, 0.45],
    [60, 0.72],
    [66, 1],
    [99, 1],
  ]),
  NC = new T.Color(),
  c0 = new T.Color('#e6b08c'),
  c1x = new T.Color('#8a7fa6'),
  c2x = new T.Color('#242a48'),
  cd = new T.Color('#d9dfe2'),
  dir = new T.Vector3();
let amb = {};
const hum = (a, b, t) => cl((t - a) / (b - a));
function build(t, Q) {
  U.t.value = t;
  st.ren.shadowMap.autoUpdate = !(Q === E1 || (Q === F1 && t > 86.3));
  castST((Q === A1 && t > 5.6 && t < 9.7) || (Q === C1 && t > 55) || (Q === F1 && t > 84.6));
  castLD((Q === A1 && t > 8.4 && t < 11) || Q === B1 || (Q === C1 && t < 57));
  const day = Q === E1 ? ease(EV - 0.25, EV + 0.95, t) * (1 - ease(w(12, 'night') - 0.35, w(12, 'night') + 0.5, t)) : 0,
    n = (Q === F1 ? 0.84 : nightT(t)) * (1 - day),
    room = Q === A1 ? 1 - ease(6.3, 7.2, t) : Q === D1 ? 1 : Q === F1 ? 1 - ease(84.9, 85.6, t) : 0,
    hall = Q === A1 ? ease(10.75, 11.3, t) : 0,
    show = 1 - 0.45 * (Q === A1 ? ease(OPEN, MAG, t) * (1 - ease(ws(4), ws(4) + 1.6, t)) : 0);
  const on = Q === F1 ? ease(CLICK, CLICK + 0.3, t) : Q === A1 ? ease(FLIP, FLIP + 0.42, t) : 1,
    out = (1 - room) * (1 - hall);
  U.night.value = n;
  SK.material.uniforms.dusk.value = 1 - day;
  amb = { n, day, room, hall };
  // light: a low warm sun that has just gone, then the blue of night
  const dk = mix(1, 0.55, n);
  hemi.color.set('#a9b6ee').lerp(NC.set('#7f93d8'), n).lerp(NC.set('#e8f1fb'), day);
  hemi.groundColor.set('#6a5a58').lerp(NC.set('#3a3c50'), n).lerp(NC.set('#b9b09a'), day);
  hemi.intensity = mix(1.5, 0.95, n) * out + room * mix(0.78, 0.97, on) + hall * 0.95 * show;
  if (day) hemi.intensity = mix(hemi.intensity, 1.2, day);
  const gl = Q === F1 ? (1 - on) * room : 0;
  hemi.intensity += gl * 0.4;
  S.environmentIntensity = (mix(0.95, 0.42, n) * out + room * (0.3 + 0.18 * on) + gl * 0.26 + hall * 0.6 * show) * mix(1, 1.5, day);
  sun.color
    .set('#ffb886')
    .lerp(NC.set('#9fb4ff'), ease(0.3, 0.8, n))
    .lerp(NC.set('#fff0d6'), day);
  sun.intensity = mix(1.7, 0.7, n) * out + room * mix(0.42, 1.17, on) + hall * 1.15 * show;
  if (day) sun.intensity = 2.9 * day + 0.6 * (1 - day);
  if (room > 0.5) sun.color.set('#ffd6a0').lerp(NC.set('#8fa2e0'), 1 - on);
  if (hall > 0.5) sun.color.set('#ffe6c4');
  dir.set(0.82, 0.42, -0.38);
  if (n > 0.55) dir.set(-0.45, 0.75, 0.4);
  if (day > 0) {
    const k = hum(EV - 0.25, w(12, 'night') + 0.5, t);
    dir.set(cos(mix(-0.1, 1.1, k) * PI) * 0.95, 0.2 + 0.75 * sin(cl(k) * PI), 0.35);
  }
  if (room > 0.5) dir.set(-0.1, 1, 0.16);
  if (hall > 0.5) dir.set(-0.25, 1, 0.55);
  st.SUN.copy(dir.normalize());
  for (let i = 0; i < 4; i++) LP[i].intensity = 0;
  // ---- home
  const fl =
      Q === D1
        ? (() => {
            const f = (((t * 1.65) % 1) + 1) % 1;
            return 0.62 + 0.5 * Math.exp(-f * 5);
          })()
        : 0.75,
    press = Q === F1 ? hum(CLICK - 0.22, CLICK + 0.02, t) : hum(FLIP - 0.2, FLIP + 0.02, t),
    flip = Q === F1 ? hum(CLICK - 0.03, CLICK + 0.05, t) : hum(FLIP - 0.03, FLIP + 0.05, t);
  const nearHome = (Q === A1 && t < 9.4) || Q === D1 || Q === F1 || (Q === C1 && t > 56.6) || Q === E1;
  HM.IN.visible = (Q === A1 && t < 7.6) || Q === D1 || Q === F1 || (Q === C1 && t > 58.6 && t < 63.5);
  HM.EX.visible = nearHome;
  HM.ST.visible = nearHome || (Q === A1 && t < 11) || (Q === C1 && t > 52);
  HM.WI.visible = Q === A1 && t > FOL - 0.1 && t < 7.2;
  HM.wire.visible = (Q === A1 && t < 9) || Q === D1;
  HM.drop.visible = HM.EX.visible && Q !== E1;
  HM.lines.visible = HM.ST.visible;
  HM.set(t, {
    seep: Q === A1 ? 0.95 * ease(w(0, 'where') - 0.1, w(0, 'come') + 0.1, t) * (1 - ease(FOL + 0.5, FOL + 1, t)) : 0,
    on: Q === D1 ? 0.8 + 0.2 * fl : on,
    fl,
    flip,
    press: press * (1 - hum(CLICK + 0.1, CLICK + 0.2, t)),
    away: Q === F1 ? ease(CLICK + 0.18, CLICK + 0.75, t) + (1 - ease(FIN - 0.1, FIN + 0.8, t)) * 0.1 : Q === A1 ? ease(FLIP + 0.75, FLIP + 1.9, t) + 0.0 : 1,
    st: mix(0.85, 1.15, n),
  });
  HM.lines.u.ph.value = t * 1.45;
  HM.lines.u.k.value = EX.row && Q === C1 && t > 60.9 && t < 65.2 ? mix(1, 0.0, ease(60.9, 61.3, t) - ease(64.5, 65.1, t)) : 1;
  HM.drop.u.ph.value = t * 1.9;
  HM.wire.u.ph.value = t * 2.2;
  HM.wire.u.k.value = Q === F1 ? on : 1;
  HM.cord.u.ph.value = t * 1.65;
  HM.cord.visible = Q === D1;
  if (Q === A1) {
    const h1 = ease(FOL + 0.02, 5.2, t),
      h2 = ease(5.65, 6.3, t);
    HOLE.value.set(4.0, 1.57, -0.36, 0.29 * h1 + 0.17 * ease(5.6, 6.35, t));
    HOLE2.value.set(4.2, 1.8, -0.4, 0.43 * h2);
  } else {
    HOLE.value.w = 0;
    HOLE2.value.w = 0;
  }
  HM.lips(HOLE.value, HOLE2.value);
  HM.WK.walk(Q === C1 ? mix(9, 3, hum(56, 63, t)) : Q === A1 ? 22 + t * 1.1 : Q === F1 ? -20 + (t - 82) * 1.2 : 20, ROAD - 5.4, Q === C1 ? PI : 0, t);
  if (room > 0 || Q === F1) {
    const room = Q === F1 ? 1 : hum(0, 1, 1 - ease(6.3, 7.2, Q === A1 ? t : 0));
    lamp(0, 2.55, 1.62, -2.05, ((on * 9 * fl) / 0.75) * room);
    lamp(1, -0.6, 2.2, 0.6, on * 3.4 * room, '#ffcf95');
    if (Q === A1 && t > FOL - 0.6) {
      lamp(2, 3.42, 1.86, -0.02, 0.62 * ease(FOL - 0.2, 5.2, t) * (1 - ease(6.3, 6.8, t)), '#ffe6c6');
      lamp(3, 4.42, 1.95, -0.5, 0.85 * ease(5.6, 6.3, t) * (1 - ease(6.8, 7.3, t)), '#a9b4ff');
    }
    if (Q === F1) {
      lamp(2, 2.55, 1.62, -2.8, 2.7 * gl, '#e79a86');
      lamp(3, 3.76, 1.25, -0.41, 0.055 * gl, '#ffd2a0');
    }
  }
  if (Q === C1 && t > 56.9 && t < 64.5) {
    const k = ease(56.9, 57.8, t);
    lamp(1, 18.5, 12.2, 17.5, 130 * k * (1 - ease(60.2, 61.2, t)), '#ffd09a');
    lamp(0, 2.55, 1.62, -2.05, 9);
    lamp(2, 1.2, 3.6, 7.5, 26 * ease(59.2, 60.2, t), '#ffc27a');
  }
  if (Q === C1 && t >= 64) {
    lamp(3, -46, 7.6, 9, 150 * ease(64, 65, t), '#dfe6ff');
  }
  if (Q === F1 && t > 84.6) {
    lamp(2, -6.6, 3.2, 2, 12 * ease(84.7, 85.4, t), '#ffc27a');
  }
  // ---- country
  LD.visible = !(Q === D1 && false);
  LD.set(t, {
    river: Q === B1,
    spin: -turn(t),
    wspin: WD[Math.min(4599, (cl(t, 0, 91) / DT) | 0)] - WD[(WIN / DT) | 0] - turn(WIN),
    rv: hall > 0.9 ? 0 : 1,
    wt: hall > 0.9 || room > 0.9 ? 0 : 1,
    sub: Q === E1 || room > 0.9 || hall > 0.9 ? 0 : 1,
  });
  LD.hv.u.ph.value = t * 1.25;
  LD.hv.u.k.value = Q === F1 ? 1 + 0.6 * ease(LEAN - 0.3, LEAN + 0.8, t) : 1;
  LD.dl.u.ph.value = t * 2.2;
  LD.hv.visible = hall < 0.95 && room < 0.95;
  if (Q === B1) {
    lamp(0, 616, 9, -103, 420, '#ffd9a8');
    lamp(1, 622, 14, -92, 240, '#bcd9ff');
  }
  // ---- plant
  const pv = Q === A1 ? t > 8.4 : Q === C1 ? t < 53 : Q === E1;
  PL.visible = pv;
  const inH = Q === A1 && t > 8.8;
  PL.HL.visible = pv && (inH || (Q === C1 && t < 47));
  PL.YD.visible = pv && ((Q === A1 && t < 11.9) || Q === C1);
  PL.OUT.visible = pv && !(Q === A1 && t > 11.9);
  if (pv) {
    const tt = turn(t),
      ex = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = COIL - 0.1 + i * 0.13;
        return 0.9 * pop(a, t, 0.2) * (1 - ease(TURN, TURN + 0.5, t));
      }),
      slide = 3.3 * (ease(MAG - 0.1, MAG + 0.75, t) - ease(PUT - 0.05, PUT + 0.75, t)),
      heat = Q === C1 ? ease(HOT - 0.2, w(5, 'warm') + 0.1, t) * (1 - ease(TRF + 0.5, w(6, 'less'), t)) : 0;
    PL.set(t, {
      m: {
        th: tt,
        slide,
        open: Q === A1 ? ease(OPEN - 0.35, OPEN + 0.75, t) : 1,
        lift: Q === A1 ? ease(LIFT - 0.9, LIFT + 0.55, t) : 0,
        gen: Q === A1 ? (t < OPEN ? 0.9 * (1 - ease(OPEN - 0.8, OPEN, t)) : ease(TURN + 0.1, TURN + 0.6, t)) : 0.9,
        extra: ex,
      },
      fire: Q === A1 ? ease(GAS - 0.05, GAS + 0.45, t) * (t < 12 ? 1 : 1) || 0.0 : 1,
      boil: Q === A1 ? ease(BOIL - 0.1, BOIL + 0.4, t) : 1,
      steam: Q === A1 ? ease(STEAM - 0.25, STEAM + 0.35, t) * 1.0 : 1,
      heat,
      loss: Q === C1 ? ease(LOSS - 0.1, LOSS + 0.5, t) * (1 - ease(TRF - 0.4, TRF + 0.4, t)) : 0,
      tr: Q === C1 ? ease(TRF - 0.2, TRF + 0.5, t) : 0.7,
      cr: Q === C1 ? 1 : 1,
    });
    if (hall > 0) {
      const g = ease(12.2, 14, t),
        b = ease(GAS - 0.8, GAS + 0.1, t);
      lamp(0, mix(1262, 1251.5, g), mix(11, 8.2, g), mix(6, 4.5, g), mix(330, 210, g) * hall, '#ffe2b8');
      lamp(1, mix(1272, 1283, b), 9, 9, mix(330, 230, b) * hall, '#ffdcae');
      lamp(2, 1289.5, 2.6, 1.6, 130 * ease(GAS, GAS + 0.5, t) * (0.88 + 0.12 * sin(t * 17) * sin(t * 7.3)), '#ff8a34');
      lamp(3, 1257.5, Y0 + 4, -7, 120 * hall * (1 - b), '#9fc0ff');
    }
    if (Q === C1 && t < 46) {
      const k = ease(31.5, 32.5, t);
      lamp(0, 1229, 8.6, 8.2, 230 * k, '#ffdcae');
      lamp(1, 1239.5, YW + 1.1, 0.9, 3.0 * heat, '#ff4a1c');
      lamp(2, 1243, 8.6, 5.5, 70 * k, '#cfdcff');
      lamp(3, 1258, 8, 3, 160 * k, '#ffd29a');
    }
  }
  // ---- city and scale
  const cv = Q === E1 || (Q === F1 && t > 85);
  CT.visible = cv;
  if (cv) {
    const o = Q === F1 ? 1 : mix(0.07, 1, ease(LIGHTS - 1.15, LIGHTS + 1.35, t));
    CITY.on.value = o;
    CITY.day.value = day;
    CITY.sag.value = Q === F1 ? 1 : 1 - 0.42 * ease(w(11, 'feel'), SLOW + 0.5, t) * (1 - ease(PUSH, PUSH + 0.8, t));
    const tr = 0.012 * sin(t * 3.1) + 0.008 * sin(t * 5.3 + 1),
      tilt =
        0.17 * ease(LIGHTS - 0.5, SLOW + 0.4, t) * (1 - ease(PUSH - 0.15, PUSH + 0.95, t)) -
        0.03 * ease(PUSH + 0.5, PUSH + 1.1, t) * (1 - ease(PUSH + 1.1, EV + 0.6, t)) +
        tr * (t > PUSH ? 1.6 : 0.6) * ease(MADE + 1, MADE + 2, t);
    CT.set(t, {
      city: Q === E1 ? 1 : 0,
      steam: Q === F1 ? 0 : 0.25 + 0.75 * ease(PUSH - 0.15, PUSH + 0.5, t) * (1 - 0.5 * ease(EV + 1, EV + 2, t)),
      scale: Q === E1 ? 1 : 0,
      tilt,
      big: Q === F1 ? 1 : 0,
      at: FAXIS,
      sz: 16.4,
      yaw: 0.16,
      lean: 0,
      m: {
        th: turn(t),
        gen: Q === F1 ? 1 : 1 - 0.5 * ease(w(11, 'feel'), SLOW + 0.5, t) * (1 - ease(PUSH, PUSH + 0.6, t)),
        glow: Q === F1 ? mix(0.8, 1.05, ease(LEAN - 0.3, LEAN + 0.8, t)) : mix(0.62, 0.12, day),
      },
    });
  }
  // ---- the plant on the horizon, working harder as the machine leans in
  FA.visible = Q === F1 && t > 85;
  if (FA.visible) FA.set(t, { clock: turn(t) * 0.62, push: ease(LEAN - 0.35, LEAN + 0.9, t) });
  if (Q === E1) {
    lamp(0, G1[0] - 60, G1[1] + 50, G1[2] + 50, 16000 * (1 - day * 0.6), '#ffd9a6');
    lamp(1, BC[0] - 60, BC[1] + 30, BC[2] + 30, 15000 * (1 - day * 0.6), '#ffd9a6');
    lamp(2, BC[0] - 50, G1[1] + 10, BC[2] + ARM + 20, 9000 * (1 - day * 0.6), '#ffd9a6');
  }
  // ---- the row of twenty, and the battery
  const rw = Q === C1 && t > 60.6 && t < 66;
  EX.row(t, {
    on: rw,
    t0: 61.3,
    t1: FIVE + 0.1,
    t2: LOST + 0.55,
    dr: (t - 62) * 0.25,
    sp: st.cam.aspect < 0.8 ? 0.72 : st.cam.aspect < 1 ? 1 : mix(0.72, 1, cl((st.cam.aspect - 1.2) / 0.3)),
  });
  EX.set(t, (Q === C1 && t > 60) || Q === F1);
}
// the colour of the air follows the way we look
const vd = new T.Vector3();
const after = () => {
  const { cam } = st;
  U.px.value = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight;
  cam.getWorldDirection(vd);
  const l = hypot(vd.x, vd.z) || 1,
    az = max(0, (vd.x * 0.968 - vd.z * 0.25) / l);
  NC.copy(c1x)
    .lerp(c0, az * az * 0.8)
    .lerp(c2x, amb.n * 0.86)
    .lerp(cd, amb.day);
  S.fog.color.copy(NC);
  U.fog.value.copy(NC);
  S.fog.near = mix(260, 420, amb.day);
  S.fog.far = 2700;
};
const E = [
  [0, 'h', 5],
  [FLIP - 0.02, 'p'],
  [FLIP, 'b'],
  [FOL, 'w', 1.2],
  [5.8, 'w', 0.8],
  [6.6, 'w', 1],
  [7.4, 'w', 1.4],
  [8.2, 'w', 2.6],
  [9.4, 'w', 2],
  [10.9, 'h', 10],
  [11, 'w', 1],
  [OPEN, 'w', 1],
  [OPEN + 0.7, 'b'],
  [MAG, 'w', 0.8],
  [PUT + 0.6, 'b'],
  ...[0, 1, 2, 3, 4, 5].map((i) => [COIL - 0.1 + i * 0.13, 'p']),
  ...[1, 2, 3, 4].map((i) => [TURN + 0.1 + i * 0.86, 'p']),
  [LIFT - 0.8, 'w', 1.4],
  [GAS, 'w', 1.2],
  [STEAM - 0.2, 'w', 1.8],
  [RIV, 'w', 1.4],
  [WIN, 'w', 1.6],
  [32, 'w', 1.2],
  [33, 'h', 5],
  [LOSS, 'w', 1.2],
  [TRF, 'h', 5],
  [w(6, 'way'), 'w', 1.2],
  [45.6, 'w', 2],
  [52.2, 'w', 2],
  [w(8, 'substation'), 'b'],
  [56.8, 'w', 1.4],
  [w(8, 'pole'), 'b'],
  [60, 'w', 0.8],
  ...Array.from({ length: 10 }, (_, i) => [61.2 + i * 0.045, 'p']),
  [FIVE + 0.2, 'w', 1],
  [64.8, 'w', 1],
  [NOW, 'w', 0.8],
  [MADE, 'w', 0.8],
  [MADE + 1, 'w', 1.8],
  [LIGHTS - 0.6, 'w', 2],
  [SLOW, 'h', 2],
  [PUSH - 0.2, 'w', 1.6],
  [PUSH + 0.9, 'b'],
  [EV, 'w', 1.8],
  [FIN, 'w', 0.8],
  [CLICK, 'p'],
  [CLICK + 0.01, 'b'],
  [84.6, 'w', 2],
  [86.2, 'w', 2.4],
  [LEAN, 'h', 4],
];
// before the film can start: show everything once, very small, so every shape is already on the graphics card and nothing has to be sent over in the middle
let sent = false;
const first = (t, Q) => {
  build(t, Q);
  if (sent) return;
  sent = true;
  const v = st.ren.getViewport(new T.Vector4()),
    k = [];
  S.traverse((o) => {
    k.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
  });
  st.ren.shadowMap.autoUpdate = true;
  st.ren.setViewport(0, 0, 16, 10);
  st.ren.render(S, st.cam);
  st.ren.setViewport(v);
  k.forEach(([o, a, b]) => {
    o.visible = a;
    o.frustumCulled = b;
  });
  build(t, Q);
};
await run(st, {
  SH,
  TALL,
  build: first,
  follow,
  E,
  after,
  rest: 0.32,
  floor: (t, p) => (t < 6 || (t > 82.4 && t < 85) ? 0.3 : t > 10.8 && t < 28 ? 0.4 : height(p.x, p.z) + 0.6),
});
