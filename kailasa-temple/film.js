// The timeline: one unbroken camera move over one mountain. How far the rock has been cut is a plain function of time, so any second can be drawn on its own.
import { T, sin, cos, PI, TAU, D, min, max, abs, hypot, floor, cl, mix, ease, rng } from '../shared/kit.js';
import { stage, run, s, into, w, ws, we, END } from '../shared/player.js';
import { U, topAt } from './rock.js';
import { temple, ghost, TX, BUD } from './temple.js';
import { hill, waste, ground, PILE } from './hill.js';
import { people, COT, BRIGHT } from './folk.js';
import { dust, stones, hoists, blocks, birds, bud } from './fx.js';
const st = await stage({ fog: ['#ecdcc0', 240, 1700], floor: '#a39480', exposure: 1.05 }),
  { S, low, sun, hemi, SK } = st;
st.reach = [7, 140];
// no stars: every hour in this film has a sun in it
SK.material.fragmentShader = SK.material.fragmentShader.replace('c+=st*.7;', '');
const HI = hill(low),
  TE = temple(low),
  GH = ghost(),
  WA = waste(low);
S.add(HI, TE, GH, WA);
// the moments, taken from the spoken words
const inside = w(0, 'inside'),
  up0 = w(1, 'go'),
  up1 = w(1, 'stone', 2),
  down = w(1, 'went'),
  dig = w(2, 'started'),
  T3 = w(3, 'three'),
  tip = w(4, 'tip'),
  flr = w(4, 'floor'),
  CUT = w(6, 'cut'),
  know = w(7, 'know'),
  go = w(8, 'Down'),
  hallT = w(8, 'hall'),
  six = w(8, 'sixteen'),
  nan = w(8, 'shrine'),
  bullT = w(8, 'Nandi'),
  brd = w(8, 'bridge'),
  side = w(10, 'cut'),
  two = w(11, 'two'),
  left = w(12, 'left'),
  T2 = ws(11) - 0.3;
// a height that goes through a list of [second, metres], easing in and out of each
const track = (K) => (t) => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++)
    if (t < K[i][0]) {
      const [a, x] = K[i - 1],
        [b, y] = K[i];
      return mix(x, y, cl(mix((t - a) / (b - a), ease(a, b, t), 0.75)));
    }
  return K.at(-1)[1];
};
const main = [
  [ws(4) - 0.3, 41],
  [tip - 0.1, 30],
  [w(4, 'first') + 0.1, 26.8],
  [we(4), 23.4],
  [w(5, 'reached'), 21.7],
  [we(5), 21.3],
  [go, 21.3],
];
const LM = track([...main, [w(8, 'tower') + 0.25, 14.4], [hallT + 0.2, 5.7], [brd - 0.6, 5.7], [brd + 1.1, 0.3], [w(9, 'free'), 0]]),
  LF = track([...main, [w(8, 'tower') + 0.3, 16], [six - 0.1, 16], [nan - 0.1, 5.7], [brd - 0.1, 5.7], [brd + 0.85, 0.3], [w(9, 'free'), 0]]);
const LS = track([
  [brd, 3],
  [w(9, 'free'), 0],
]);
// each trench starts at the front of the cliff and is driven back into the hill. A front is where the diggers are at second t
const drive = (t0, d, a, b) => (t) => {
    const k = cl((t - t0) / d);
    return k >= 1 ? 999 : mix(a, b, mix(k, k * k * (3 - 2 * k), 0.5));
  },
  TR = [
    [ws(3) - 0.05, 1.25, -58, 42],
    [T3 - 0.05, 1.2, -58, 42],
    [T3 + 0.72, 0.85, -24, 24],
  ],
  FD = TR.map((q) => drive(...q));
const level = (t) => {
  const v = U.A.value;
  U.F.value.set(...FD.map((f) => f(t)));
  if (t < ws(3) - 0.05) {
    v.set(99, 99, 99, 99);
    U.B.value.set(99, 99);
    return;
  }
  const l = LS(t);
  v.set(LM(t), LF(t), LF(t), t < TR[2][0] ? 99 : l);
  if (t < ws(4) - 0.3) v.x = v.y = v.z = 99;
  U.B.value.set(l, t < TR[1][0] ? 99 : l);
};
const top = (x, z) => topAt(ground(x, z), x, z);
// people. Climbers walk up, then dig. Then a crew on the falling rock, a crew in the trenches, carriers, and today's visitors
const R = rng(41),
  kinds = {
    hike: people('hike', 14, low),
    dig: people('dig', low ? 16 : 24, low),
    chip: people('chip', low ? 20 : 30, low),
    carry: people('carry', low ? 22 : 40, low),
    look: people('look', 10, low),
    carve: people('carve', 1, low, ['#ece3cf', '#e2d0a8'], low ? 0.035 : 0.022),
    sari: people('sari', low ? 9 : 16, low, BRIGHT),
    shirt: people('shirt', low ? 8 : 14, low, BRIGHT),
  };
Object.values(kinds).forEach((k) => S.add(k));
const climb = Array.from({ length: 14 }, (_, i) => ({
    x: -20 + (i % 5) * 3.1 + R() * 1.4,
    z: -7 + (i % 4) * 3.6 + R() * 1.6,
    a: (R() - 0.5) * 1.2,
    d: i * 0.09,
    p: R(),
  })),
  spots = [];
{
  const near = [
    [27.6, 7.4, 2.5],
    [25.0, 8.2, 1.7],
    [30.4, 5.0, 2.9],
    [21.2, 8.6, 1.4],
    [31.2, 9.8, 2.4],
    [17.2, 7.2, 0.4],
    [16.4, 3.2, 0],
    [28.6, 10.8, 2.0],
  ];
  for (const [x, z, a] of near) spots.push({ x, z, a, p: R() });
  while (spots.length < (low ? 28 : 44)) {
    const x = -39 + R() * 71,
      z = (R() - 0.5) * 30;
    if ((x > 17 && abs(z) < 8.5) || (x > -1 && x < 17.5 && abs(z) < 9.5)) continue;
    spots.push({ x, z, a: R() * TAU, p: R() });
  }
}
const court = [];
for (let i = 0; i < 14; i++)
  court.push({ x: [-8, 14.6, 17, -6, 20, 23, 26, 1, 29, 15.5, 18.5, 2.4, 24.5, 28][i], z: i % 2 ? 15.3 : -15.6, a: i % 2 ? PI / 2 : -PI / 2, p: R() });
const crowdS = (k, n, x0, x1, z0, z1) => Array.from({ length: n }, () => ({ x: mix(x0, x1, R()), z: mix(z0, z1, R()), a: R() * TAU, p: R() })),
  vis = [
    ...crowdS('v', low ? 9 : 16, -14, 20, 14.6, 16.2).map((v, i) => ({
      ...v,
      x: i % 3 ? v.x : mix(-13, -4, v.p),
      z: (i % 2 ? -1 : 1) * (i % 3 ? v.z : 6 + v.p * 9),
    })),
    ...crowdS('v', low ? 8 : 14, -78, -52, -16, 14),
  ].filter((v) => v.x > -50 || abs(v.z) > 0);
// what the crowd is doing at second t
const beat = (t, p, r = 1.15) => t * r + p * 7;
// roughly where the camera is, to pick the fine or the simple copy of a person
const eye = (t) => {
  const K = t < T2 + 0.4 ? K1 : K2;
  let i = 1;
  while (i < K.length - 1 && t > K[i][0]) i++;
  const a = K[i - 1],
    b = K[i],
    k = cl((t - a[0]) / (b[0] - a[0]));
  return a[1].map((v, j) => mix(v, b[1][j], k));
};
function crowd(t) {
  for (const k in kinds) kinds[k].start();
  const e = eye(t),
    pt = (k, id, x, y, z, ...a) => kinds[k].at(hypot(x - e[0], y - e[1], z - e[2]), id, x, y, z, ...a);
  if (t > 6.5 && t < ws(3) + 1)
    climb.forEach((c, i) => {
      const k = cl((t - 7.4 - c.d * 4) / (dig - 7.6 - c.d * 4)),
        wk = 1 - ease(0.9, 1, k),
        x = c.x - 21 * (1 - k),
        z = c.z - 5 * (1 - k) * sin(c.p * 6),
        y = top(x, z);
      if (k < 1) pt('hike', i, x, y, z, c.a * ease(0.85, 1, k), t * 1.6 + c.p * 5, 0.55 * wk, 0, 1);
      else pt(c.p > 0.5 ? 'dig' : 'chip', i, x, y, z, c.a, beat(t - dig, c.p, 1.25), 0, 1.15);
    });
  if (t >= ws(3) + 1 && t < 47) {
    spots.forEach((c, i) => {
      const s = ease(ws(3) + 1, ws(3) + 1.5, t + (i % 5) * -0.1);
      if (
        (t > hallT - 0.6 && c.x > -6 && c.x < 17 && abs(c.z) < (c.x > 4 && c.x < 12 ? 15 : 9.5)) ||
        (t > six && c.x < -11 && c.x > -24.5 && abs(c.z) < 7) ||
        (t > nan - 0.3 && abs(c.z - 15) < 4 && c.x > -19 && c.x < -4)
      )
        return;
      const y = top(c.x, c.z);
      if (y < -0.5) return;
      if (i % 6 === 5) {
        const r = 1.6,
          a = t * 0.55 + c.p * 6;
        pt('carry', i, c.x + r * cos(a), top(c.x + r * cos(a), c.z + r * sin(a)), c.z + r * sin(a), -a - PI / 2, t * 1.2 + c.p, 0.45, 0, s);
      } else pt((i % 2 && i > 5) || i === 1 ? 'dig' : 'chip', i, c.x, y, c.z, c.a, beat(t, c.p), 0, 1.15, s);
    });
    for (let i = 0; i < (low ? 8 : 14); i++) {
      const e = i % 2 ? 1 : -1,
        q = i % 3 === 2 ? 0 : 1,
        x = q ? -34 + ((i * 9.7 + t * (i % 4 ? 0 : 1.2)) % 66) : 36.8,
        z = q ? e * (18.6 + (i % 3) * 1.1) : -14 + i * 2.1;
      pt(
        i % 4 ? 'dig' : 'carry',
        i + 3,
        x,
        top(x, z),
        z,
        i % 4 ? i * 1.9 : 0,
        i % 4 ? beat(t, i * 0.37) : t * 1.2,
        0.45,
        1.1,
        ease(ws(3) + 1.5, ws(3) + 1.9, t),
      );
    }
  }
  if (t >= 47 && t < 66) court.forEach((c, i) => pt('chip', i, c.x, 0, c.z, c.a, beat(t, c.p), 0, 1.15));
  if (t > 52 && t < 66.6) for (let i = 0; i < 5; i++) pt('look', i, 18 + i * 4.2, 0, (i % 2 ? -1 : 1) * (18.6 + i * 0.4), i * 1.3 + 1, 0, 0, 0);
  // the line of carriers out of the gate and up the growing hill
  if (t > 58.6 && t < 67.6) {
    const K = pileK(t),
      N = low ? 20 : 34;
    for (let i = 0; i < N; i++) {
      const u = (i / N + t * 0.021) % 1,
        q = u * 150;
      let x,
        y = 0,
        z,
        a;
      if (q < 88) {
        const k = q / 88;
        x = mix(-50, -126, k);
        z = mix(0, 20, k ** 1.5) + sin(k * 9) * 1.2;
        a = PI - 0.18 - 0.3 * k;
      } else {
        const k = (q - 88) / 62,
          r = mix(1.05, 0.16, k),
          b = mix(-2.02, 0.6, k);
        [x, y, z] = WA.up(r, b, K);
        a = -b - PI / 2 - 0.35;
        y = max(0, y);
      }
      pt('carry', i, x, y, z, a, t * 1.3 + i * 0.37, 0.5, 0, 1 - ease(66.6, 67.5, t));
    }
  }
  if (t > 66.4)
    vis.forEach((v, i) => {
      const go = i % 3 === 0,
        x = v.x + (go ? cos(v.a) * (t - 70) * 0.7 : 0),
        z = v.z - (go && v.x < -50 ? sin(v.a) * (t - 70) * 0.7 : 0);
      pt(i % 2 ? 'sari' : 'shirt', i, x, 0, z, v.a, t * 1.1 + v.p, go ? 0.35 : 0, 0, ease(66.4, 67.3, t));
    });
  // the carver on the corner of the tower
  if (t > ws(4) && t < go + 1.2) {
    const hold = (CUT - t) / 0.8;
    pt('carve', 0, BUD[0] + 0.03, 22.08 + max(0, LM(t) - 22.08), BUD[2] + 0.63, PI / 2, t < CUT ? 0.78 - hold : 0.8, 0, 0.95);
  }
  for (const k in kinds) kinds[k].done();
}
const pileK = (t) => ease(ws(11) + 0.1, w(11, 'hand') + 0.2, t);
// dust and chips
const DN = low ? 120 : 230,
  DU = dust(DN),
  puffs = [],
  lvl = (x, z, t) => {
    level(t);
    return top(x, z);
  };
S.add(DU);
{
  const add = (n, t0, t1, x0, x1, z0, z1, sz, o, life = 1.5, yy) => {
      for (let i = 0; i < n; i++) {
        const t = mix(t0, t1, (i + R()) / n),
          x = mix(x0, x1, R()),
          z = mix(z0, z1, R());
        puffs.push({ t, x, z, y: yy ?? lvl(x, z, t + 0.15), s: sz * (0.7 + R() * 0.7), o, l: life * (0.8 + R() * 0.5), e: R(), v: 1 + R() * 1.5 });
      }
    },
    f = low ? 0.55 : 1,
    q = ws(3);
  add(14 * f, dig, q + 0.5, -20, -4, -8, 5, 1.1, 0.3, 1.3);
  TR.forEach(([t0, d, a, b], j) => {
    const n = 78 * f;
    for (let i = 0; i < n; i++) {
      const k = (i + R()) / n,
        t = t0 + d * k,
        p = mix(a, b, mix(k, k * k * (3 - 2 * k), 0.5)) + (R() - 0.35) * 9,
        q = 17 + R() * 5.5,
        [x, z] = j === 2 ? [34 + R() * 6, p] : [p, j ? -q : q];
      if (x < -47 || x > 41 || abs(z) > 23) continue;
      puffs.push({ t: t + 0.05, x, z, y: ground(x, z) - 1.5 + 4 * R(), s: 4 + R() * 5, o: 0.5 + R() * 0.4, l: 0.55 + R() * 0.6, e: R(), v: 1.5 + R() * 2 });
    }
  });
  add(26 * f, ws(4), we(4), -38, 32, -15, 15, 3, 0.24, 1.6);
  add(12 * f, w(5, 'And'), we(5), 14, 32, 5, 13, 1.6, 0.2, 1.6);
  add(44 * f, go, hallT - 0.1, -6, 32, -16, 16, 5, 0.36, 1.4);
  add(20 * f, six, nan, -40, -24, -16, 16, 4.5, 0.3, 1.4);
  add(34 * f, brd - 0.1, brd + 1.3, -40, -3, -16, 16, 4.5, 0.38, 1.6);
  for (let l = 0; l < 3; l++) add(13 * f, side - 0.1 + l * 1.05, side + l * 1.05 + 1.4, 6, 38, 20.8, 22.6, 1.7, 0.24, 1.2, l * 5.2 + 1.5);
  add(30 * f, two - 0.5, w(11, 'hand'), PILE.x - 30, PILE.x + 30, PILE.z - 30, PILE.z + 30, 6, 0.2, 1.9, 4);
}
const CH = stones(low ? 90 : 170),
  chips = Array.from({ length: CH.count }, (_, i) => ({ a: R() * TAU, v: 1.5 + R() * 2.6, u: 2 + R() * 2.4, s: 0.35 + R() * 0.8, p: R() }));
S.add(CH);
const FL = stones(low ? 70 : 150, 0.62),
  fly = Array.from({ length: FL.count }, () => ({
    p: R(),
    x: mix(-36, 28, R()),
    z: mix(-15, 15, R()),
    y: R(),
    h: 26 + R() * 22,
    s: 0.5 + R() * 1.1,
    a: R() * TAU,
    r: R() * 0.7,
  }));
S.add(FL);
const HO = hoists([
  [-27, ground(-27, 24.4), 24.4, 1],
  [8, ground(8, 24.4), 24.4, 1],
  [25, ground(25, 24.4), 24.4, 1],
  [-14, ground(-14, -24.4), -24.4, -1],
  [9, ground(9, -24.4), -24.4, -1],
  [29, ground(29, -24.4), -24.4, -1],
]);
S.add(HO);
const BX = -37.5,
  BZ = 30.5,
  BL = blocks(BX, ground(BX, BZ) - 0.5, BZ, ws(1) - 0.1, up1 + 0.35);
S.add(BL);
const BI = birds(11);
S.add(BI);
const BU = bud(BUD, CUT, 0);
S.add(BU);
// the light: a low sun at the start, high while they work, gold at the end
const s0 = new T.Vector3(-0.8, 0.3, 0.52).normalize(),
  s1 = new T.Vector3(-0.6, 0.74, 0.22).normalize(),
  s2 = new T.Vector3(-0.8, 0.45, 0.56).normalize(),
  C0 = new T.Color('#ffd9a8'),
  C1 = new T.Color('#fff0d8'),
  C2 = new T.Color('#ffc07e'),
  F0 = new T.Color('#ecd3bb'),
  F1 = new T.Color('#dfe3e4'),
  F2 = new T.Color('#f3c794'),
  H0 = new T.Color('#d3deec'),
  H2 = new T.Color('#b3c6ea'),
  s3 = new T.Vector3(-0.36, 0.8, -0.46).normalize();
function build(t, Q) {
  U.t.value = t;
  level(t);
  const a = ease(2, 13, t),
    b = ease(64.5, 70, t);
  const xr = ease(inside - 0.1, inside + 0.7, t) * (1 - ease(we(0) + 0.1, we(0) + 0.75, t)),
    dn = ease(down - 0.55, down - 0.1, t) * (1 - ease(we(1) + 0.55, we(1) + 1.5, t)),
    pl = ease(know - 0.65, know, t) * (1 - ease(we(7) - 0.1, go + 0.5, t)),
    k = max(xr, dn, pl);
  const from =
    xr >= max(dn, pl)
      ? mix(34, -2, ease(inside - 0.1, inside + 0.75, t))
      : dn > pl
        ? mix(34, -2, ease(down - 0.5, down + 0.35, t))
        : mix(34, -2, ease(know - 0.6, w(7, 'shape') + 0.1, t));
  GH.set(
    k ** 2.6,
    from,
    pl > 0 ? 1 : 0.8,
    innerWidth,
    innerHeight,
    dn > max(xr, pl) ? mix(13, -3, ease(down - 0.35, we(1) + 0.75, t)) : 0,
    dn > max(xr, pl) ? 1 : 0,
  );
  U.dim.value = k * 0.93;
  st.SUN.lerpVectors(s0, s1, a);
  if (t > 52) st.SUN.lerp(s3, ease(52.4, 54.4, t));
  if (b) st.SUN.lerp(s2, b);
  st.SUN.normalize();
  sun.color.lerpColors(C0, C1, a).lerp(C2, b);
  sun.intensity = mix(mix(3.3, 3.6, a), 4.7, b) * (1 - 0.6 * k);
  hemi.intensity = mix(2.1, 1.8, b) * (1 - 0.4 * k);
  hemi.color.lerpColors(H0, H2, b);
  hemi.groundColor.set('#a39d97');
  S.environmentIntensity = mix(0.5, 0.36, b) * (1 - 0.5 * k);
  S.fog.color.lerpColors(F0, F1, a).lerp(F2, b);
  U.gold.value = max(1 - a, b);
  st.ren.toneMappingExposure = Q === OUT ? 1.05 : 1.05 + 0.36 * ease(48.3, 50.4, t);
  SK.material.uniforms.dusk.value = max(0.3 * (1 - a), 0.42 * b);
  U.nar.value = ease(ws(3) + 0.3, ws(3) + 1.3, t) * (1 - ease(go, brd + 1, t));
  const ro = ease(hallT + 0.2, hallT + 0.75, t) * (1 - ease(nan + 0.2, nan + 0.8, t)),
    ld = ease(bullT - 0.3, bullT + 0.25, t) * (1 - ease(brd - 0.35, brd + 0.3, t));
  TE.set(ro, ld);
  TE.visible = t > ws(4);
  {
    const n = t > 47.4 && Q !== OUT;
    TE.row.forEach((m) => (m.visible = n));
    TE.herd.forEach((m) => (m.visible = !n && t > brd - 0.3));
  }
  HI.show(t > ws(3) - 0.1, t > side - 0.8, st.cam.aspect < 1.2 || t < hallT + 0.9 || t > w(10, 'galleries') - 0.3);
  HI.rooms((k, l, i) => ease(0, 1.0, t - side + 0.35 - l * 1.1 - (k === 2 ? 0.75 + i * 0.05 : abs(i - 13) * 0.075)));
  crowd(t);
  WA.set(t < 70 ? pileK(t) : 0);
  HO.set(t, t < ws(3) + 1.6 ? 0 : ease(ws(3) + 1.6, ws(3) + 2.4, t) * (1 - ease(we(8) - 0.9, ws(9) + 0.5, t)) + 0.02 * (t < 60), 3.4);
  BL.set(t);
  if (t < 5) BI.set(t, -60, 52, 10, 1.1);
  else BI.set(t, -8, 46, -4, 1.1);
  BI.visible = t < 4.6 || t > 67;
  BU.set(t);
  BU.visible = t > ws(4);
  for (let i = 0; i < DN; i++) DU.put(i, 0, 0, 0, 0, 0, 0);
  let n = 0;
  for (const p of puffs) {
    const k = (t - p.t) / p.l;
    if (k <= 0 || k >= 1 || n >= DN) continue;
    DU.put(n++, p.x - k * p.v * 1.2, p.y + k * p.v * 1.4, p.z, p.s * (0.45 + k * 0.9), p.o * sin(PI * k ** 0.6), p.e);
  }
  DU.done();
  DU.visible = n > 0;
  // chips jump from where the picks and chisels strike
  const early = t > dig + 0.3 && t < ws(3) + 1,
    L = early ? climb : spots,
    on = early || (t > ws(3) + 1 && t < 46);
  CH.visible = on || (t > 30 && t < 34);
  if (CH.visible) {
    chips.forEach((c, i) => {
      const near = t > 29.3 && t < CUT + 0.7 && i < 46;
      if (near) {
        const f = (CUT - t) / 0.8,
          q = 0.62 - (((f % 1) + 1) % 1) * 0.8 + (i % 7) * 0.01,
          k = (1 - (f - floor(f))) * 0.8,
          x = BUD[0] - 0.12 - cos(c.a) * c.v * 0.16 * k,
          z = BUD[2] + 0.12 + sin(c.a) * c.v * 0.18 * k;
        CH.put(i, x, BUD[1] - 0.08 + c.u * 0.42 * k - 4.9 * k * k, z, k > 0.02 && k < 0.7 ? c.s * 0.24 : 0, c.a + k * 9);
        return;
      }
      const l = L[i % L.length];
      if (!l) {
        CH.put(i, 0, -60, 0, 0, 0);
        return;
      }
      const k = ((t * 1.15 + c.p * 7) % 1) / 1.15,
        fw = 0.75 + c.v * k * 0.8,
        x = l.x + cos(l.a + c.a * 0.2 - 0.6) * fw,
        z = l.z - sin(l.a + c.a * 0.2 - 0.6) * fw,
        y = top(l.x, l.z) + 0.1 + c.u * k - 4.9 * k * k;
      CH.put(i, x, y, z, on && y > top(x, z) - 0.1 ? c.s * (early ? 1.2 : 1) : 0, c.a + k * 9);
    });
    CH.done();
  }
  // the rock that came out, crossing the air to the hill beside the cliff
  const fy = t > ws(11) - 0.1 && t < w(11, 'hand') + 1;
  FL.visible = fy;
  if (fy) {
    fly.forEach((f, i) => {
      const T0 = ws(11) - 0.1 + f.p * (w(11, 'by') - ws(11)),
        k = (t - T0) / 1.7;
      if (k <= 0 || k >= 1) {
        FL.put(i, 0, -60, 0, 0, 0);
        return;
      }
      const K = pileK(T0 + 1.7),
        e = WA.up(f.r * 0.6, f.a, K);
      FL.put(i, mix(f.x, e[0], k), mix(6 + f.y * 20, e[1], k) + 4 * f.h * k * (1 - k), mix(f.z, e[2], k), f.s * min(1, k * 8, (1 - k) * 14), f.a + k * 7);
    });
    FL.done();
  }
}
// the camera: [second, 0, where it stands, what it looks at, lens, how much further back on a tall phone]
const K1 = [
    [0, [-122, 15, 52], [-28, 13, 2], 40, 1.1],
    [we(0), [-108, 18, 49], [-20, 11, 2], 40, 1.4],
    [up0 - 0.12, [-56.5, 31.8, 44], [-38, 29.3, 30.5], 40, 1.0],
    [up1 - 0.35, [-55, 35.5, 45], [-37.3, 30.2, 30], 40, 1.0],
    [up1 + 0.25, [-40, 62, 43], [-29, 27, 20], 42, 1.2],
    [down - 0.2, [-9, 92, 33], [-7.5, 20, 1], 44, 1.95],
    [we(1) + 0.5, [-6, 85, 27], [-6, 11, 0], 44, 1.95],
    [9.1, [-45, 51, 15], [-21, 30, -1], 42, 1.1],
    [10.6, [-57, 36.8, 16], [-31, 27.6, -3], 42, 1],
    [12.3, [-44, 35.3, 11.5], [-26, 29.3, -3], 42, 1],
    [dig + 0.05, [-25.5, 36.8, 9.4], [-15, 32.6, -1.5], 42, 1],
    [ws(3) + 0.35, [-66, 72, 43], [-7, 24, 2], 46, 1.75],
    [w(3, 'left'), [-56, 82, 54], [-1, 20, 1], 46, 1.75],
    [we(3) + 0.1, [50, 64, 47], [7, 17, 0], 46, 1.7],
    [tip - 0.05, [39.5, 41, 16], [TX, 30.2, 0], 42, 1.1],
    [w(4, 'first'), [37, 36.5, 14], [TX, 28, 0], 44, 1.1],
    [flr + 0.65, [36.4, 33.5, 20.3], [14, 2, 18.6], 54, 1],
    [w(5, 'rock'), [33, 27.2, 14.8], [25, 22.8, 5], 44, 1.05],
    [we(5) - 0.2, [28.6, 25.2, 13.4], [24.2, 22.6, 6], 44, 1.05],
    [w(6, 'You'), [16.6, 24.6, 7.9], [19.1, 23.4, 4.75], 42, 1.1],
    [CUT, [16.7, 24.15, 6.4], [19.12, 23.5, 4.6], 42, 1.15],
    [we(6), [17.0, 24.2, 5.9], [19.15, 23.55, 4.45], 42, 1.15],
    [we(6) + 0.4, [3, 37.5, 20], [15.5, 20.5, 2.5], 44, 1.2],
    [know + 0.4, [-46, 54, 58], [2, 8, 0], 44, 1.3],
    [we(7), [-50, 51, 54], [3, 7, 0], 44, 1.3],
    [go + 0.45, [-30, 44, 27], [14, 20, 0], 46, 1.2],
    [w(8, 'tower') + 0.3, [-9, 34, 18.5], [19, 20.5, 0], 48, 1.15],
    [hallT + 0.15, [-10.5, 28, 15], [9.5, 12.5, 0], 46, 1.2],
    [hallT + 0.75, [-9.8, 24.6, 9.4], [7.9, 9.7, 0.2], 44, 1.65],
    [we(8) - 4.05, [-8.9, 23.6, 8.2], [7.9, 9.7, 0.2], 44, 1.65],
    [nan + 0.2, [-11.4, 16.8, 16.6], [-17.4, 10.2, 0], 46, 1.2],
    [bullT + 0.2, [-12.6, 14.2, 13.6], [-17.7, 9.5, 0], 44, 1.2],
    [bullT + 0.8, [-13, 12.6, 11], [-17.8, 9.1, 0], 42, 1.25],
    [brd + 0.35, [-9.5, 10.4, 19.2], [-9.3, 6, 0], 54, 1.1],
    [we(8) + 0.15, [-14, 11.6, 18.6], [-10.5, 6.2, 0], 54, 1.1],
    [w(9, 'stone') + 0.1, [-26, 17.6, 15.4], [-14, 8, 0], 54, 1.1],
    [w(9, 'stand') + 0.15, [-44.5, 16.5, 5.2], [-15, 7.2, 0], 52, 1.8],
    [we(9) - 4.9, [-37.5, 11, 15.5], [-12, 5, 8], 50, 1],
    [w(9, 'along') + 0.2, [-20, 4.6, 19.6], [1, 3.9, 12], 50, 1],
    [w(9, 'elephants'), [-4.5, 2.9, 20.4], [1.6, 3.8, 12], 52, 1],
    [we(9) - 0.4, [12.5, 2.9, 19.6], [22, 4, 14.4], 52, 1],
    [side + 0.3, [15.2, 4.4, 15.4], [24.2, 4.4, 23.2], 56, 1],
    [w(10, 'cliff'), [17.6, 5.2, 15.6], [28.5, 6.6, 23.2], 58, 1],
    [w(10, 'galleries'), [26.5, 7.3, 19.8], [38, 8.4, 8], 60, 1],
    [w(10, 'stories'), [30.25, 7.3, 25.4], [24.5, 9.8, 0], 62, 1],
    [T2 + 1.1, [30.25, 7.25, 27.9], [27.6, 10.2, 0], 62, 1],
  ],
  // then through the arch to the outside: the hill of waste, the hill and the temple side by side, and one long slow walk in at golden hour
  K2 = [
    [T2, [-152, 31, -36], [-78, 10, 24], 44, 2.1],
    [two + 0.2, [-152, 28, -32], [-80, 10, 28], 44, 2.1],
    [w(11, 'came'), [-150, 15, -16], [-91, 10, 37], 45, 1.6],
    [w(11, 'All') + 0.3, [-134, 3.4, 1.5], [-105, 9.5, 42], 46, 1.1],
    [we(11) + 0.1, [-135.5, 3.5, 0.5], [-104, 9.5, 41], 46, 1.1],
    [w(12, 'built'), [-167, 20, -24], [-80, 10, 24], 44, 2.15],
    [we(12) - 0.9, [-166, 25, -32], [-64, 11, 16], 44, 2.0],
    [w(13, 'called'), [-142, 29, -30], [-34, 11, 3], 44, 1.4],
    [w(13, 'mountain'), [-110, 32, -19], [-14, 9.5, 1], 44, 1.35],
    [w(13, 'A') - 0.2, [-87, 31.5, -13.5], [-10, 8.6, 1], 44, 1.35],
    [we(13) + 0.6, [-86, 32, -14], [-9.5, 8.8, 1], 44, 1.4],
    [END, [-91, 33.5, -15.5], [-8.5, 9, 1], 44, 1.45],
  ];
// the opening between the two is the horseshoe arch the carvers cut over their doors
const AR = new T.Shape();
AR.moveTo(-0.95, -1);
AR.bezierCurveTo(-1.5, 0, -0.9, 0.75, -0.18, 0.95);
AR.lineTo(0, 1.5);
AR.lineTo(0.18, 0.95);
AR.bezierCurveTo(0.9, 0.75, 1.5, 0, 0.95, -1);
AR.closePath();
const key = ([t, a, b, f, p]) => [t, 0, a, b, f, p],
  IN = s(0, ...K1.map(key)),
  OUT = into(s(T2, ...K2.map(key)), { shape: AR, d: 1.05, from: [26, 10, 0] });
// small sounds: air under the big moves, a thud when rock lands, taps for the chisels
const SND = [
  [inside - 0.1, 'h', 1.5],
  [up0 + 0.3, 'p'],
  [up0 + 0.6, 'p'],
  [up0 + 0.9, 'p'],
  [up0 + 1.15, 'b'],
  [down - 0.5, 'w', 1.4],
  [ws(3) + 1.1, 'b'],
  [T3 + 1.2, 'b'],
  [T3 + 1.8, 'b'],
  [ws(3) - 0.3, 'w', 1.3],
  [ws(4) + 0.3, 'w', 1.8],
  [flr, 'w', 1.1],
  [CUT + 1.35, 'b'],
  [know - 0.5, 'h', 2.2],
  [go, 'w', 1.3],
  [w(8, 'tower') + 0.3, 'b'],
  [hallT + 0.9, 'b'],
  [bullT + 0.1, 'b'],
  [brd + 0.9, 'b'],
  [side, 'w', 1.2],
  [side + 1.02, 'w', 1.2],
  [side + 2.04, 'w', 1.2],
  [ws(11) + 0.5, 'w', 1.6],
  [two + 1.4, 'b'],
  [w(11, 'tons'), 'b'],
  [w(11, 'out'), 'b'],
  [left - 0.4, 'w', 2],
  [w(13, 'god'), 'w', 2.4],
];
for (let k = 2; k < 6; k++) SND.push([CUT - k * 0.8, 'p']);
SND.push([CUT, 'b'], [dig + 0.5, 'p'], [dig + 0.75, 'p'], [w(5, 'reached'), 'p'], [w(5, 'yet'), 'p'], [w(5, 'stand'), 'p']);
await run(st, { SH: [IN, OUT], build, rest: 0.3, floor: (t, p) => (p.x < -52 ? 1 : 1.2), E: SND, pre: [59] });
