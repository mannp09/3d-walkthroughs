// The timeline: which place we are in, where the camera is, and the light of each place. Moments hang on spoken words.
import { T, sin, cos, PI, TAU, D, min, max, abs, cl, mix, ease } from '../shared/kit.js';
import { stage, run, s, into, w, ws, we, END } from '../shared/player.js';
import { envs, backdrop, tidy, waferMat, waferGeo, flare, FLD } from './look.js';
import { sand, lattice, HERO } from './sand.js';
import { furnace, saw, ruler } from './bar.js';
import { station, etch, PX, spin, nHit, FL } from './print.js';
import { euv, HIT, F1, WF, last, hits } from './euv.js';
import { city, HOLE, TOPY } from './city.js';
import { room } from './room.js';
import { pack, BP, CAR, PH, LP, TM } from './pack.js';
const st = await stage({ exposure: 1.0 }),
  { S, ren, cam, SK, hemi, sun, SUN, low } = st,
  V3 = T.Vector3,
  Col = T.Color;
const EV = envs(ren),
  BD = backdrop();
S.add(BD);
S.environmentIntensity = 1;
sun.shadow.normalBias = 0.02;
// three more lamps, always in the scene: a cool edge light and two small ones that each place moves about
const rim = new T.DirectionalLight('#fff', 0),
  p1 = new T.PointLight('#fff', 0, 0, 2),
  p2 = new T.PointLight('#fff', 0, 0, 2);
S.add(rim, rim.target, p1, p2);
// the light of each place. bg: top, horizon, floor. glow: colour, direction, tightness. sun and rim: colour, strength, where from
const L = {
  sand: {
    bg: ['#49658c', '#f0a56c', '#7a5a40'],
    glow: ['#ffb060', -0.55, 0.07, -0.83, 9],
    fog: ['#dba377', 24, 120],
    sun: ['#ffd6a0', 5.2, -0.78, 0.36, -0.16],
    hemi: ['#c4cfe4', '#b07c50', 0.95],
    rim: ['#bcd2f4', 1.5, 0.7, 0.45, 0.5],
    env: 'warm',
    ei: 0.75,
    gs: 2.4,
    reach: [7, 40],
  },
  grain: {
    bg: ['#4a2a18', '#3a2214', '#241509'],
    glow: ['#c06a28', 0, 0.2, -1, 3],
    fog: ['#3a2214', 10, 60],
    sun: ['#fff', 1, 0.4, 0.8, 0.5],
    hemi: ['#fff', '#fff', 0.5],
    rim: ['#fff', 0, 0, 1, 0],
    env: 'studio',
    ei: 1,
  },
  melt: {
    bg: ['#1a1f27', '#2a313c', '#15191f'],
    glow: ['#4a3a30', 0.2, 0.0, -1, 3],
    fog: ['#232a34', 42, 150],
    sun: ['#dfe8f4', 1.9, -0.62, 0.75, 0.42],
    hemi: ['#93a2b8', '#33241a', 0.5],
    rim: ['#a9c6ee', 2.6, 0.75, 0.35, -0.6],
    env: 'fire',
    ei: 0.55,
    p1: ['#ff8a30', 300, 0, 3.6, 2.6],
    p2: ['#ffa64e', 22, 8.5, -6, 5],
    reach: [16, 60],
  },
  bar: {
    bg: ['#171c24', '#39424f', '#14181e'],
    glow: ['#4a5360', -0.1, 0.15, -1, 4],
    fog: ['#323a46', 150, 520],
    sun: ['#fff6ea', 2.6, -0.5, 0.78, 0.45],
    hemi: ['#b4c0d0', '#262c36', 0.6],
    rim: ['#c2d2e6', 2.7, 0.7, 0.4, -0.65],
    env: 'studio',
    ei: 1.05,
    reach: [30, 95],
  },
  etch: {
    bg: ['#1a1d26', '#3a3f4e', '#14171d'],
    glow: ['#57506a', -0.3, 0.05, -1, 4],
    fog: ['#33384a', 60, 260],
    sun: ['#fff1de', 3.0, -0.55, 0.72, 0.42],
    hemi: ['#bcc6d6', '#2c323e', 0.75],
    rim: ['#a9c8f4', 2.6, 0.75, 0.45, -0.6],
    env: 'studio',
    ei: 1.05,
    reach: [13, 60],
  },
  euv: {
    bg: ['#0f131b', '#1c222d', '#0d1016'],
    glow: ['#262c3c', 0, 0, -1, 3],
    fog: ['#1a202b', 60, 170],
    sun: ['#d2deF2', 1.15, -0.35, 0.7, 0.62],
    hemi: ['#8b98ae', '#1b2029', 0.5],
    rim: ['#a4bfe8', 1.5, 0.6, 0.6, -0.4],
    env: 'studio',
    ei: 0.62,
    p1: ['#9a6bff', 0, HIT[0], HIT[1], HIT[2] + 1.5],
    p2: ['#a27bff', 0, 0, 0, 4],
    reach: [24, 70],
  },
  city: {
    bg: ['#141b28', '#414f66', '#10151d'],
    glow: ['#a0643a', 0.0, -0.04, -1, 14],
    fog: ['#4a5262', 22, 150],
    sun: ['#ffe2ba', 3.2, -0.42, 0.8, 0.42],
    hemi: ['#b8c8de', '#2c3442', 0.75],
    rim: ['#9fd0f4', 2.0, 0.6, 0.35, -0.7],
    env: 'studio',
    ei: 0.95,
    reach: [24, 70],
  },
  room: {
    sky: 1,
    fog: ['#c9d2dc', 26, 110],
    sun: ['#ffffff', 1.1, 0.34, 1, 0.42],
    hemi: ['#ffffff', '#b9c4d0', 0.95],
    rim: ['#e4eefa', 0.5, -0.5, 0.6, 0.6],
    env: 'room',
    ei: 0.5,
    p1: ['#ffc21f', 150, 0, 3.6, -33],
    p2: ['#ffb73a', 0, 9, 2.6, -12],
    reach: [10, 34],
  },
  pack: {
    bg: ['#181d26', '#3a4452', '#14181e'],
    glow: ['#5a6474', -0.1, 0.12, -1, 4],
    fog: ['#343d4a', 170, 620],
    sun: ['#fff0dc', 2.8, -0.5, 0.78, 0.45],
    hemi: ['#bcc8d8', '#252b35', 0.66],
    rim: ['#c2d2e6', 2.5, 0.7, 0.45, -0.6],
    env: 'studio',
    ei: 1.05,
    p1: ['#ffd9b0', 0, 0, 0, 0],
    p2: ['#bfe0ff', 0, 0, 0, 0],
    reach: [26, 80],
  },
};
for (const k in L) {
  const l = L[k];
  l.C = {};
  if (l.bg) l.C.bg = l.bg.map((c) => new Col(c));
  if (l.glow) {
    l.C.g = new Col(l.glow[0]);
    l.C.gd = new V3(...l.glow.slice(1, 4)).normalize();
  }
  l.C.fog = new Col(l.fog[0]);
  l.C.sun = new Col(l.sun[0]);
  l.sd = new V3(...l.sun.slice(2)).normalize();
  l.C.h = [new Col(l.hemi[0]), new Col(l.hemi[1])];
  l.C.rim = new Col(l.rim[0]);
  for (const p of ['p1', 'p2']) if (l[p]) l.C[p] = new Col(l[p][0]);
}
function light(n) {
  const l = L[n],
    c = l.C,
    u = BD.u;
  SK.visible = !!l.sky;
  BD.visible = !l.sky;
  if (l.sky) SK.material.uniforms.dusk.value = 0.16;
  else {
    u.a.value.copy(c.bg[0]);
    u.b.value.copy(c.bg[1]);
    u.c.value.copy(c.bg[2]);
    u.g.value.copy(c.g);
    u.gd.value.copy(c.gd);
    u.gp.value = l.glow[4];
    u.gs.value = l.gs || 1;
  }
  S.fog.color.copy(c.fog);
  S.fog.near = l.fog[1];
  S.fog.far = l.fog[2];
  sun.color.copy(c.sun);
  sun.intensity = l.sun[1];
  SUN.copy(l.sd);
  hemi.color.copy(c.h[0]);
  hemi.groundColor.copy(c.h[1]);
  hemi.intensity = l.hemi[2];
  rim.color.copy(c.rim);
  rim.intensity = l.rim[1];
  rim.position.set(l.rim[2] * 100, l.rim[3] * 100, l.rim[4] * 100);
  S.environment = EV[l.env];
  S.environmentIntensity = l.ei;
  for (const [p, q] of [
    [p1, 'p1'],
    [p2, 'p2'],
  ]) {
    if (l[q]) {
      p.color.copy(c[q]);
      p.intensity = l[q][1];
      p.position.set(l[q][2], l[q][3], l[q][4]);
    } else p.intensity = 0;
  }
  const r = l.reach || [9, 95];
  st.reach[0] = r[0];
  st.reach[1] = r[1];
}
// the places
const A = sand(low),
  GR = lattice(low),
  ME = furnace(low),
  SW = saw(low),
  SN = station(low),
  ET = etch(low),
  EU = euv(low),
  CI = city(low),
  RO = room(low),
  PK = pack(low),
  RL = ruler(),
  WM = waferMat(),
  WA = new T.Mesh(waferGeo(), WM),
  BA = new T.Group();
WA.castShadow = WA.receiveShadow = true;
BA.add(SW, SN, WA, RL);
const PLACE = { sand: A, grain: GR, melt: ME, bar: BA, etch: ET, euv: EU, city: CI, room: RO, pack: PK };
for (const k in PLACE) {
  PLACE[k].visible = false;
  S.add(PLACE[k]);
}
// the wafer's own journey: out of the saw, up to the light, turned to show its mirror, then down onto the table
const q0 = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -PI / 2)),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  qa = new T.Quaternion(),
  qb = new T.Quaternion(),
  ea = new T.Euler(),
  va = new V3(),
  vb = new V3();
const SHOW = [92, 6, 34],
  tq = w(2, 'polish') - 0.35,
  tm = w(2, 'mirror'),
  tn = w(3, 'now');
const at0 = new V3(...SW.from());
function wafer(t) {
  const u = ease(tq, tm - 0.25, t),
    d = ease(tn - 0.25, tn + 1.35, t);
  WA.visible = t > tq - 0.02;
  va.copy(at0).lerp(vb.set(...SHOW), u);
  va.y += 9 * sin(PI * u);
  ea.set(
    PI / 2 - 0.1 + 0.2 * sin((t - tm) * 1.15 + 0.3) * ease(tm - 0.6, tm + 0.4, t),
    0,
    -0.12 - 0.42 * cos((t - tm) * 1.05) * ease(tq, tm, t) * (1 - d * 0.5),
    'YXZ',
  );
  ea.set(PI / 2 - 0.12 + 0.16 * sin((t - tm) * 1.2), (-0.62 + 0.6 * ease(tm - 1.15, tm + 0.1, t) + 0.16 * ease(tm, tm + 3.2, t)) * u, 0, 'YXZ');
  qa.setFromEuler(ea);
  q1.copy(q0).slerp(qa, ease(tq + 0.15, tm - 0.35, t));
  SN.stage(t, vb);
  vb.add(SN.position);
  va.lerp(vb, d);
  va.y += 16 * sin(PI * d) * (1 - d);
  q2.setFromEuler(ea.set(0, t < w(4, 'pattern') ? spin(t) : 0, 0));
  q1.slerp(q2, d);
  WA.position.copy(va);
  WA.quaternion.copy(q1);
  WA.scale.set(1, mix(6, 1, ease(tq, tm - 0.6, t)), 1);
  WM.U.uPol.value = ease(tq + 0.55, tm + 0.02, t);
  const r = ease(w(2, 'wafer') + 0.1, w(2, 'about') + 0.35, t) * (1 - ease(ws(3) - 0.45, ws(3) + 0.15, t));
  RL.visible = r > 0.002;
  RL.position.set(SHOW[0] - 0, SHOW[1] - RWY - (1 - r) * 22, SHOW[2] + 3.2);
  RL.rotation.set(-0.12, 0.0, 0);
}
const RWY = 2.2;
// a rounded square, for diving into one chip or one screen
const rsq = (a, b, r) => {
    const q = new T.Shape();
    q.moveTo(-a + r, -b);
    q.lineTo(a - r, -b);
    q.quadraticCurveTo(a, -b, a, -b + r);
    q.lineTo(a, b - r);
    q.quadraticCurveTo(a, b, a - r, b);
    q.lineTo(-a + r, b);
    q.quadraticCurveTo(-a, b, -a, b - r);
    q.lineTo(-a, -b + r);
    q.quadraticCurveTo(-a, -b, -a + r, -b);
    return q;
  },
  SQ = rsq(1, 1, 0.18),
  SC = rsq(1, 0.63, 0.05);
const P = (n, t, ...K) => Object.assign(s(t, ...K), { n }),
  hv = { x: 0, y: 0, z: 0 },
  X = PX[0],
  Z = PX[2];
const C = {
  grain: w(0, 'other') - 0.08,
  melt: w(1, 'it', 2) + 0.1,
  bar: w(2, 'slice') - 0.38,
  etch: we(4) + 0.02,
  euv: w(7, 'so') - 0.12,
  city: w(9, 'zoom') - 0.05,
  room: we(10) - 4.02,
  pack: w(11, 'months') - 0.42,
  sand2: w(13, 'sand') - 0.1,
};
// how the laptop shot ends and the sand shot starts: straight in front of the screen, close enough that only k of its height is in view
const TP = [4.6, 5.7, 18.8],
  TL = [0.7, 4.2, 0],
  TF = 40,
  LC = [LP[0], LP[1] + 16.4, -17.04],
  near = (k) => {
    const d = (k * 26.9) / 0.6498;
    return [[LC[0], LC[1] + 0.1987 * d, LC[2] + 0.9801 * d], LC, 36, 1];
  },
  crop = (k) => (2 * Math.atan(Math.tan((TF * D) / 2) * k)) / D;
const tw = w(6, 'start'),
  tT = w(7, 'but'),
  y9 = ET.H;
const SH = [
  P(
    'sand',
    0,
    [-1, 0, [-6.5, 4.6, 11.2], [-1.0, 3.1, -1], 34, 1.15],
    [1.2, 0, [-3.2, 4.2, 11.2], [-0.4, 2.7, 0], 34, 1.15],
    [w(0, 'this', 2) + 0.35, 0, [2.6, 3.5, 9.8], [3.0, 1.6, 1.7], 33, 1.25],
    [w(0, "here's") + 0.2, 0, [5.6, 3.1, 8.6], [3.9, 1.2, 2.2], 32, 1.2],
    [C.grain, 0, [5.75, HERO.y + 0.75, 6.3], [HERO.x, HERO.y + 0.05, HERO.z], 30, 1.1],
    [C.grain + 1.1, 0, [5.45, HERO.y + 0.18, 4.75], [HERO.x, HERO.y, HERO.z], 30, 1],
  ),
  into(
    P(
      'grain',
      C.grain,
      [C.grain - 0.5, 0, [0, 1.5, 13], [0, 0, -6], 44, 1],
      [w(1, 'silicon'), 0, [1.2, 1.0, 6.6], [0.4, 0, -8], 44, 1],
      [w(1, 'clean') + 0.2, 0, [2.2, 0.6, 3.4], [0.8, -0.2, -10], 46, 1],
      [C.melt + 1.2, 0, [2.2, -1.6, -3.5], [0.6, -3.6, -14], 50, 1],
    ),
    { from: HERO.toArray(), d: 0.95, pow: 2.4 },
  ),
  into(
    P(
      'melt',
      C.melt,
      [C.melt - 0.4, 0, [1.5, 8.5, 9.5], [0, 0.2, 0], 40, 1.1],
      [w(1, 'dip') + 0.35, 0, [4.6, 6.2, 12.6], [0, 1.0, 0], 38, 1.15],
      [w(1, 'pull') + 0.3, 0, [6.0, 5.4, 15], [0.2, 1.8, 0], 38, 1.15],
      [w(1, 'grows'), 0, [6.6, 6.6, 27], [2.2, 3.0, 0], 41, 1.5],
      [we(1) + 0.05, 0, [2.6, 8.8, 33], [2.9, 3.6, 0], 42, 1.55],
      [C.bar + 1, 0, [0, 9.0, 26], [1.2, 5.4, 0], 40, 1.4],
    ),
    { d: 0.75, pow: 2 },
  ),
  into(
    P(
      'bar',
      C.bar,
      [C.bar - 0.4, 0, [52, 16, 92], [8, -6, 0], 38, 1.3],
      [w(2, 'like'), 0, [66, 18, 104], [10, -2, 0], 40, 1.45],
      [tq + 0.25, 0, [80, 20, 104], [30, 2, 4], 40, 1.4],
      [tm - 0.35, 0, [92, 11, 96], [90, 5.0, 34], 36, 1.25],
      [w(2, 'about'), 0, [97, 9.5, 92], [92, 4.0, 34], 34, 1.38],
      [ws(3), 0, [104, 15, 92], [97, 4, 34], 36, 1.35],
      [ws(3) + 1.2, 0, [X - 14, 34, Z + 66], [X - 3, 5, Z], 38, 1.2],
      [w(3, 'they'), 0, [X - 6, 28, Z + 66], [X - 1, 8.5, Z], 40, 1.25],
      [we(3) + 0.2, 0, [X + 2, 25, Z + 60], [X, 6, Z], 38, 1.25],
      [w(4, 'coating') + 0.1, 0, [X + 10, 21, Z + 44], [X - 0.5, 2.2, Z], 38, 1.3],
      [w(4, 'then') - 0.2, 0, [X + 18, 20, Z + 46], [X, 3, Z], 40, 1.25],
      [w(4, 'shrunk') - 0.05, 0, [X + 52, 52, Z + 98], [X, 34, Z], 43, 1.05],
      [w(4, 'tiny') + 0.45, 0, [X + 34, 22, Z + 52], [X, 10, Z], 40, 1.15],
      [w(4, 'again') - 0.1, 0, [X + 20, 17, Z + 36], [X, 2.6, Z], 38, 1.25],
      [w(4, 'one'), 0, [X + 16, 20, Z + 36], [X, 1.2, Z], 38, 1.3],
      [we(4) - 0.1, 0, [X + 6, 15, Z + 20], [X, 0.4, Z], 36, 1.3],
      [we(4) + 1, 0, [X + 0.5, 5, Z + 5.5], [X, 0.2, Z], 36, 1.2],
    ),
    { d: 0.75, pow: 2, from: [0, 5, 0] },
  ),
  into(
    P(
      'etch',
      C.etch,
      [C.etch - 0.4, 0, [3, 27, 24], [0, 0, 0], 36, 1.2],
      [ws(5) + 0.9, 0, [9, 16, 24], [0, 0.4, 0.6], 36, 1.45],
      [w(5, 'away'), 0, [13, 13, 23], [0, 0.4, 0.8], 36, 1.45],
      [w(5, 'gas') + 0.3, 0, [11, 12, 23.5], [0, 1.3, 1], 36, 1.3],
      [w(5, "whatever's"), 0, [6, 9, 20], [-0.6, 0.9, 3], 34, 1.35],
      [ws(6), 0, [3, 10, 20.5], [-0.4, 0.7, 2.4], 34, 1.35],
      [w(6, 'polish') + 0.2, 0, [9, 12.5, 23], [0, 0.9, 1], 36, 1.5],
      [tw - 0.1, 0, [15, 13, 25], [0, 1.6, 0], 36, 1.45],
      [w(6, 'chips'), 0, [30, 24, 52], [0, 13, 0], 38, 1.25],
      [w(6, 'hundred') + 0.3, 0, [42, 42, 86], [0, 23, 0], 38, 1.1],
      [tT + 0.05, 0, [22, y9 + 22, 42], [0, y9 - 5, 0], 38, 1.1],
      [w(7, 'smallest') + 0.1, 0, [4.6, y9 + 4.6, 9.2], [0, y9 + 0.6, 0], 34, 1.3],
      [w(7, 'special') + 0.2, 0, [2.6, y9 + 3.4, 8.0], [0, y9 + 0.8, 0], 34, 1.3],
      [w(7, 'light') + 0.15, 0, [1.2, y9 + 3.8, 7.6], [0, y9 + 2.6, 0], 36, 1.2],
      [C.euv + 0.15, 0, [0.4, y9 + 36, 10], [0, y9 + 50, 0], 42, 1.1],
      [C.euv + 1.1, 0, [0.1, y9 + 46, 5], [0, y9 + 53, 0], 44, 1],
    ),
    { d: 0.85, pow: 2.1, shape: SQ, from: [X, 0.2, Z] },
  ),
  into(
    P(
      'euv',
      C.euv,
      [C.euv - 0.5, 0, [-20, 20, 18], [-22, 9, 0], 42, 1.25],
      [w(7, 'beads'), 0, [-15.5, 9.5, 21], [-23.2, 5.6, 0], 40, 1.3],
      [w(7, 'laser'), 0, [-12.5, 6, 22], [-24, 3.2, 0], 40, 1.35],
      [w(7, 'times'), 0, [-14, 3.4, 17.5], [-24, 2.8, 0], 40, 1.45],
      [ws(8), 0, [-15, 4.4, 19.5], [-24, 2.8, 0], 40, 1.45],
      [w(8, 'flash', 2), 0, [-10, 6.4, 26], [-17, 1.8, 0], 40, 1.35],
      [w(8, 'glass'), 0, [-1, 3.6, 22], [-5.6, -1.0, 0], 40, 1.25],
      [w(8, 'so'), 0, [2, 4.8, 28], [-2.4, 1.0, 0], 42, 1.3],
      [w(8, 'mirror') + 0.3, 0, [7, 6, 38], [4.8, 3.6, 0], 42, 1.5],
      [w(8, 'mirror', 2) + 0.25, 0, [14, 5, 40], [13, 2.4, 0], 42, 1.5],
      [w(8, 'the') + 0.0, 0, [22, 0, 34], [22.5, -3.6, 0], 42, 1.2],
      [C.city + 0.1, 0, [25, 1.5, 17], [26, -8.8, 0], 40, 1.15],
      [C.city + 1.2, 0, [26, -5.5, 5], [26, -9.8, 0], 40, 1],
    ),
    { d: 0.9, pow: 2, from: ET.SRC },
  ),
  into(
    P(
      'city',
      C.city,
      [C.city - 0.5, 0, [1, 116, 26], [0, 20, -24], 46, 1],
      [w(9, 'in') + 0.1, 0, [1, 58, 20], [0, 8, -26], 48, 1],
      [w(9, 'city') - 0.05, 0, [0.6, 9.6, 13], [0, 4.4, -26], 50, 1],
      [w(9, 'switches'), 0, [-0.2, 3.7, 2], [0.2, 2.6, -24], 50, 1],
      [w(9, 'floor') - 0.05, 0, [0.2, 3.5, -12], [-0.3, 3.6, -34], 50, 1],
      [w(9, 'wires') + 0.3, 0, [-1.0, 8.5, -17], [1.2, 9.6, -40], 52, 1],
      [w(9, 'floor', 2), 0, [-1.6, 21, -13], [1.4, 21.4, -42], 52, 1],
      [we(9) + 0.1, 0, [-1.2, 43, -2], [0.2, 35.5, -36], 50, 1],
      [w(10, 'dust'), 0, [3, 51, 10], [-2, 41.6, -34], 46, 1.1],
      [w(10, 'ruin') + 0.1, 0, [8, 52, 14], [-2.6, 42.4, -34], 44, 1.15],
      [C.room + 1.2, 0, [8, 60, 24], [-3, 43, -34], 44, 1.1],
    ),
    { d: 1.0, pow: 2.2, shape: SQ, from: [WF[0], WF[1] + 0.1, WF[2]] },
  ),
  into(
    P(
      'room',
      C.room,
      [C.room - 0.5, 0, [0.5, 4.0, 9.0], [-0.1, 2.0, -12], 52, 1],
      [w(10, 'room'), 0, [0.2, 3.0, 4.2], [0, 1.9, -14], 52, 1],
      [w(10, 'times') - 0.1, 0, [-0.5, 2.05, -2.6], [0.9, 1.8, -14], 50, 1],
      [w(10, 'than'), 0, [-1.7, 1.8, -7.6], [3.7, 1.75, -12.5], 50, 1],
      [we(10) - 0.05, 0, [-1.45, 1.8, -10.3], [5, 1.9, -12.4], 50, 1],
      [C.pack + 1.2, 0, [-0.3, 1.85, -11.3], [6, 1.95, -12.4], 46, 1],
    ),
    { d: 1.0, pow: 2.2, from: [...HOLE.slice(0, 1), TOPY + 11, HOLE[2]] },
  ),
  into(
    P(
      'pack',
      C.pack,
      [C.pack - 0.5, 0, [-6, 22, 40], [0, 3, 0], 40, 1.2],
      [w(11, 'saw'), 0, [13, 20, 33], [0, 0.4, 0.5], 38, 1.5],
      [w(11, 'apart'), 0, [20, 20, 33], [1, 0.6, 0], 38, 1.5],
      [w(11, 'good'), 0, [25, 13, 27], [9, 3.0, 0], 38, 1.4],
      [w(11, 'base') - 0.1, 0, [36, 10, 22], [27, 2.6, 0], 36, 1.35],
      [w(11, 'lid') + 0.1, 0, [38, 8.4, 18], [31, 2.6, 0], 34, 1.4],
      [ws(12) + 0.15, 0, [42, 11, 22], [33, 4.0, 0], 36, 1.35],
      [w(12, 'goes') + 0.14, 0, [84, 38, 66], [88, 28, 0], 42, 1.2],
      [TM.tc + 0.02, 0, [107, 39.6, 69], [111, 28, -6], 46, 1.45],
      [w(12, 'car'), 0, [108.2, 39, 66.5], [111.4, 28, -6], 46, 1.45],
      [w(12, 'car') + 0.4, 0, [114, 38.4, 63.5], [117, 28.4, -3], 45, 1.4],
      [w(12, 'phone') - 0.02, 0, [PH[0] - 3, 37.5, 62.5], [PH[0] - 0.5, 31, 8], 41, 1.2],
      [w(12, 'phone') + 0.42, 0, [PH[0] + 2, 37, 62], [PH[0] + 1.5, 31, 8], 41, 1.2],
      [TM.tw - 0.12, 0, [LP[0] - 6, 42, 60], [LP[0] - 1, 25, -6], 42, 1.55],
      [w(12, 'this') - 0.05, 0, [LP[0], 37.5, 50], [LP[0], 30, -14], 40, 1.3],
      [C.sand2, 0, ...near(0.72)],
    ),
    { d: 0.9, pow: 2.1, from: [3.3, 1.9, -12.4] },
  ),
  P(
    'sand',
    C.sand2,
    [C.sand2, 0, TP, TL, crop(0.72), 1],
    [w(13, 'light') + 0.35, 0, [3.8, 6.2, 21], [0.2, 5.0, 0], 36, 1.2],
    [we(13), 0, [2.2, 6.8, 24.5], [-0.8, 5.7, 0], 36, 1.3],
    [END, 0, [0.4, 7.2, 26.5], [-1.3, 5.9, 0], 36, 1.3],
  ),
];
// a tall phone goes closer to the laptop before it steps through
const TALL = SH.slice(-2).map((q, i) =>
  Object.assign({}, q, { K: q.K.map((k, j) => (i ? (j ? k : [k[0], 0, TP, TL, crop(0.5), 1]) : j < q.K.length - 1 ? k : [k[0], 0, ...near(0.5)])) }),
);
// the laptop's screen shows the last shot of this film, live. When the screen fills the view, the film steps through it: the same picture, so nothing jumps
const RT = new T.WebGLRenderTarget(low ? 960 : 1720, low ? 600 : 1075, { type: T.HalfFloatType, samples: 4, colorSpace: T.SRGBColorSpace }),
  rc = new T.PerspectiveCamera(TF, 1.6, 0.08, 3000);
rc.position.set(...TP);
rc.lookAt(...TL);
PK.screen.map = RT.texture;
RT.isXRRenderTarget = true;
PK.screen.toneMapped = false;
PK.screen.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 lv=sRGBTransferEOTF(texture2D(map,vMapUv));diffuseColor.rgb*=lv.rgb;');
};
function screen(t) {
  light('sand');
  for (const k in PLACE) PLACE[k].visible = k === 'sand';
  A.set(t);
  BD.position.copy(rc.position);
  const d = rc.position.distanceTo(vb.set(...TL)),
    r = cl(d * 1.15, ...st.reach),
    k = sun.shadow.camera,
    e = ((2 * r) / st.SM) * 8;
  k.left = k.bottom = -r;
  k.right = k.top = r;
  k.near = 1;
  k.far = max(520, r * 8);
  k.updateProjectionMatrix();
  sun.target.position.set(...TL.map((x) => Math.round(x / e) * e));
  sun.position.copy(sun.target.position).addScaledVector(SUN, max(240, r * 3.5));
  sun.target.updateMatrixWorld();
  ren.setRenderTarget(RT);
  ren.render(S, rc);
  ren.setRenderTarget(null);
}
tidy(S);
// one second of the film
function build(t, Q) {
  const n = Q.n;
  if (n === 'pack' && t > TM.tw) screen(t);
  light(n);
  for (const k in PLACE) PLACE[k].visible = k === n;
  if (n === 'bar') {
    SW.set(t);
    wafer(t);
    SN.set(t, WM.U);
    SN.visible = t > tq;
  } else PLACE[n].set(t, cam.aspect);
  if (n === 'euv') {
    p1.intensity = EU.gl * 520 + EU.e * 2600;
    const h = EU.head(t, hv);
    p2.position.set(h.x, h.y, 4);
    p2.intensity = t > EU.TT[0] ? 260 * (1 - 0.7 * ease(EU.TT[4], EU.TT[5], t)) : 0;
  }
  if (n === 'etch') {
    const h = ET.top(t),
      a = cam.aspect < 0.8;
    ET.num.a = a;
  }
  if (n === 'pack') {
    const a = TM.tgo + 0.3,
      k = ease(a, a + 0.6, t) * (1 - ease(TM.tw - 0.35, TM.tw, t)),
      u = ease(TM.tph - 0.4, TM.tph, t);
    if (k > 0) {
      p1.position.set(mix(CAR[0] - 6, PH[0] - 16, u), mix(48, 47, u), mix(38, 56, u));
      p1.intensity = k * mix(2300, 900, u);
      p2.position.set(CAR[0] + 6, 33, 16);
      p2.intensity = k * 900 * ease(TM.tc, TM.tc + 0.3, t);
    }
  }
}
// what makes a sound, and when
const SOUND = [
  [0.1, 'h', 4],
  [C.grain, 'w', 1.1],
  [w(1, 'clean'), 'w', 0.9],
  [C.melt, 'w', 0.8],
  [C.melt, 'h', 5.4],
  [w(1, 'dip') + 0.4, 'p'],
  [w(1, 'pull'), 'w', 2.6],
  [C.bar, 'h', 1.5],
  [w(2, 'slice') - 0.1, 'w', 1.1],
  ...Array.from({ length: 7 }, (_, i) => [w(2, 'like') + i * 0.07, 'p']),
  [w(2, 'polish'), 'w', 1.2],
  [w(2, 'about') + 0.3, 'b'],
  [w(3, 'now') + 0.2, 'w', 1],
  [w(3, 'nobody') + 0.42, 'p'],
  [w(3, 'light') - 0.1, 'w', 0.9],
  [w(4, 'coating') + 0.1, 'p'],
  [w(4, 'coating') + 0.2, 'w', 1.4],
  [w(4, 'pattern') - 0.5, 'w', 0.8],
  [w(4, 'shrunk'), 'w', 1.5],
  ...FL.map((t) => [t, 'p']),
  [C.etch, 'w', 1],
  [w(5, 'washes') - 0.3, 'w', 1.5],
  [w(5, 'gas'), 'h', 2.2],
  [w(6, 'fill'), 'w', 0.7],
  [w(6, 'polish') - 0.2, 'w', 1.2],
  ...Array.from({ length: 9 }, (_, i) => [w(6, 'start') + i * 0.22, 'p']),
  [w(6, 'hundred') + 0.1, 'b'],
  [w(7, 'smallest') - 0.3, 'w', 0.9],
  [C.euv - 0.2, 'w', 1.2],
  [C.euv, 'h', 13],
  ...hits.filter((t) => t < w(8, 'glass')).map((t) => [t, 'b']),
  [w(8, 'glass'), 'b'],
  ...EU.TT.map((t) => [t, 'p']),
  [C.city - 0.1, 'w', 2.2],
  [C.city + 1, 'h', 7],
  [w(9, 'wires'), 'w', 2.8],
  [w(10, 'speck') - 0.2, 'w', 0.9],
  [w(10, 'could') - 0.12, 'b'],
  [w(10, 'could') + 0.2, 'b'],
  [C.room, 'w', 1.1],
  [C.room, 'h', 4],
  [C.pack, 'w', 1],
  [TM.tcut, 'h', 2.6],
  [TM.tcut + 0.1, 'w', 2],
  [TM.tap, 'b'],
  [TM.tea, 'w', 0.9],
  [TM.tba, 'p'],
  [TM.tl, 'b'],
  [TM.tl + 0.02, 'p'],
  [TM.tgo + 0.1, 'w', 1.2],
  [TM.tc, 'p'],
  [TM.tc + 0.4, 'w', 0.6],
  [TM.tph, 'p'],
  [TM.tph + 0.36, 'b'],
  [TM.tw - 0.5, 'w', 0.5],
  [TM.tw, 'p'],
  [C.sand2, 'w', 1.1],
  [C.sand2 + 0.4, 'h', 4],
];
await run(st, {
  SH,
  TALL,
  build,
  E: SOUND,
  floor: (t) => (t >= C.sand2 ? 4.4 : -1e9),
  rest: 0.6,
  after: (t, Q) => {
    cam.updateMatrixWorld();
    BD.position.copy(cam.position);
    if (Q.n === 'etch') {
      const m = ET.num,
        a = cam.aspect < 0.8;
      va.set(a ? 0 : cam.aspect < 1.3 ? 0.5 : 0.56, a ? 0.66 : 0.34, 0.5)
        .unproject(cam)
        .sub(cam.position)
        .normalize();
      m.position.copy(cam.position).addScaledVector(va, 20);
      const k = Math.tan((cam.fov * D) / 2) * 40 * (a ? 0.95 * cam.aspect : cam.aspect < 1.3 ? 0.46 : 0.56 * min(1, cam.aspect / 1.6));
      m.scale.set(k, k / 4, 1);
    }
  },
});
