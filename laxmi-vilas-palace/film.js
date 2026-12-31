// Laxmi Vilas Palace, from an empty field, built straight up from its plan (its name and place come only in the last line): walls, arches, little domes, the great dome, the glass and the floor inside, the elevator, and the tower last. Nothing folds and nobody is in it.
import { T, sin, cos, PI, min, max, cl, mix, ease, B, S as ball } from '../shared/kit.js';
import { mesh } from './fast.js';
import { stage, run, s, into, w, ws, we, VOICE } from '../shared/player.js';
import { palace } from './palace.js';
import { site, land, night } from './site.js';
import { stairs, durbar } from './hall.js';
import { surprises } from './house.js';
import { bent, bendy, flat, U } from './bend.js';
import { DOOR } from './shapes.js';
const st = await stage({ fog: ['#ecd9ba', 380, 2600] }),
  { S, sun, hemi, SK, ren } = st;
st.reach = [9, 230];
SK.renderOrder = 9;
const END = VOICE + 3.6;
const planT = w(1, 'draw'),
  wallT = w(2, 'up'),
  frontT = ws(3),
  archT = w(3, 'arches'),
  roofT = ws(4),
  balT = w(4, 'balconies'),
  midT = w(4, 'middle'),
  domeT = w(4, 'giant'),
  roomT = ws(5),
  inT = ws(6),
  fillT = w(6, 'fill'),
  belT = w(6, 'Belgium'),
  floorT = w(6, 'floor'),
  mosT = w(6, 'mosaic'),
  probT = ws(7),
  lotT = w(7, 'lot'),
  liftT = w(8, 'elevators'),
  lightT = w(8, 'electric'),
  telT = w(8, 'telephones'),
  towT = w(9, 'tower'),
  clkT = w(9, 'clock'),
  redT = w(9, 'red'),
  sizeT = ws(10),
  lastT = ws(11);
const LAMP = new T.PointLight('#ff1c08', 0, 60, 1.6),
  WARM = new T.PointLight('#ffb066', 0, 16, 1.7);
S.add(LAMP, WARM);
const add = (g) => {
    S.add(g);
    return g;
  },
  P = add(palace()),
  G = add(site()),
  LA = add(land()),
  NI = add(night()),
  SH1 = add(stairs()),
  DU = add(durbar()),
  HO = add(surprises());
LAMP.position.copy(P.lamp).add(new T.Vector3(0, 1, 0));
DU.music.visible = DU.women.visible = false;
// the plain clock face that never came, and the red glow
const CK = new T.Group();
{
  const L = [
    { g: new T.CylinderGeometry(2.7, 2.7, 0.16, 48), r: [PI / 2, 0, 0], c: '#f7eeda' },
    { g: new T.TorusGeometry(2.7, 0.17, 10, 56), c: '#c99a3e' },
    { g: new T.TorusGeometry(2.05, 0.03, 6, 48), c: '#8a6a30', at: [0, 0, 0.09] },
  ];
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    L.push({ g: B(i % 3 ? 0.09 : 0.16, i % 3 ? 0.34 : 0.5, 0.06), c: '#3a2a1c', at: [2.35 * sin(a), 2.35 * cos(a), 0.11], r: [0, 0, -a] });
  }
  const m = mesh(L);
  bendy(m.material, { key: 'dial', glow: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.5)*.35;' });
  CK.add(m);
  CK.h = [
    mesh([{ g: B(0.13, 1.9, 0.06), c: '#3a2a1c', at: [0, 0.8, 0.16] }]),
    mesh([
      { g: B(0.17, 1.3, 0.06), c: '#3a2a1c', at: [0, 0.5, 0.2] },
      { g: ball(0.15, 10), c: '#c99a3e', at: [0, 0, 0.2] },
    ]),
  ];
  CK.add(...CK.h);
  CK.position.set(P.tower[0], 46.75, P.tower[1] + 4.95);
  bent(CK);
  S.add(CK);
}
const GLOW = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,90,60,1)');
  g.addColorStop(0.18, 'rgba(255,30,14,.7)');
  g.addColorStop(0.5, 'rgba(240,20,8,.2)');
  g.addColorStop(1, 'rgba(230,10,4,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const m = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false, transparent: true, fog: false, toneMapped: false }));
  m.position.copy(P.lamp);
  S.add(m);
  return m;
})();
const red = (k, t) => {
  const p = k * (0.86 + 0.14 * sin(t * 2.6));
  P.red.visible = k > 0.01;
  P.red.material.color.setRGB(mix(0.16, 1.5, p), mix(0.05, 0.13, p), mix(0.04, 0.07, p));
  GLOW.material.opacity = p;
  GLOW.visible = k > 0.01;
  GLOW.scale.setScalar(9 + 17 * p);
  LAMP.intensity = 420 * p;
};
// the empty field it all starts from: rough grass over everything, which opens in a widening ring when the plan is drawn
const uF = { value: 0 },
  FI = (() => {
    const g = new T.Group(),
      cut = 'if(length(vW.xz-vec2(0.,-8.))<uF+3.*fb(vW*.25))discard;',
      rn = (
        (s) => () =>
          (s = (s * 16807) % 2147483647) / 2147483647
      )(77);
    const m = new T.Mesh(
      new T.PlaneGeometry(2400, 2400, 1, 1).rotateX(-PI / 2),
      bendy(new T.MeshStandardMaterial({ color: '#b3a765', roughness: 1 }), {
        key: 'field',
        uni: { uF },
        head: 'uniform float uF;',
        frag:
          cut +
          '{float a=fb(vW*.035),b=fb(vW*.22+7.),c=fb(vW*1.7);diffuseColor.rgb=mix(rgb(.70,.62,.38),rgb(.52,.58,.29),smoothstep(.35,.65,a*.6+b*.4))*(.74+.5*c);}',
      }),
    );
    m.position.y = 0.32;
    m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    const bl = [];
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        h = 0.5 + (0.45 * ((i * 7) % 5)) / 5,
        l = 0.32;
      bl.push({
        g: new T.ConeGeometry(0.035, h, 3).translate(0, h / 2, 0),
        r: [l * cos(a), 0, l * sin(a)],
        at: [-0.07 * sin(a), 0, 0.07 * cos(a)],
        c: i % 3 ? '#7f8a45' : '#a89f58',
      });
    }
    const tm = mesh(bl),
      N = 5200,
      I = new T.InstancedMesh(
        tm.geometry,
        bendy(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }), {
          key: 'tuft',
          uni: { uF },
          head: 'uniform float uF;',
          frag: cut,
        }),
        N,
      ),
      O = new T.Object3D();
    for (let i = 0; i < N; i++) {
      const z = 118 - 190 * rn() ** 1.6,
        x = 34 + (rn() - 0.5) * (60 + 1.5 * (118 - z)),
        k = 0.7 + rn() * 1.3;
      O.position.set(x - (118 - z) * 0.28, 0.28, z);
      O.rotation.y = rn() * 6.3;
      O.scale.setScalar(k);
      O.updateMatrix();
      I.setMatrixAt(i, O.matrix);
    }
    I.frustumCulled = false;
    I.receiveShadow = true;
    g.add(I);
    S.add(g);
    return g;
  })();
// light for each kind of hour, and a blend between two of them
const K = (c) => new T.Color(c),
  HOUR = {
    gold: { s: '#ffd9a2', i: 3.5, h: '#cfe0f6', g: '#b9a27c', hi: 0.78, e: 0.5, d: 0.08, n: 0, x: 1.02, v: [0.5, 0.36, 0.78], f: '#ecd9ba' },
    noon: { s: '#ffe9c6', i: 3.5, h: '#cfe0f6', g: '#b9a27c', hi: 0.84, e: 0.52, d: 0, n: 0, x: 1.0, v: [-0.42, 0.6, 0.68], f: '#e9dfcb' },
    eve: { s: '#ff9d5c', i: 1.9, h: '#8d93cc', g: '#6d5348', hi: 0.8, e: 0.42, d: 0.8, n: 0, x: 1.06, v: [-0.62, 0.24, 0.74], f: '#c99384' },
    night: { s: '#9fb4ff', i: 0.62, h: '#6573b8', g: '#5a3c34', hi: 0.6, e: 0.26, d: 1, n: 1, x: 1.14, v: [0.5, 0.6, 0.62], f: '#2a2440' },
    lift: { s: '#ffd2a0', i: 1.05, h: '#a9a6d8', g: '#8a624c', hi: 0.72, e: 0.36, d: 1, n: 1, x: 1.06, v: [-0.3, 0.45, 0.84], f: '#2a2440' },
    hall: { s: '#ffd9a2', i: 0.5, h: '#ffe6c4', g: '#b98a5a', hi: 0.62, e: 0.26, d: 0.3, n: 0, x: 1.02, v: [0.4, 0.8, 0.4], f: '#e8cfa4' },
    stone: { s: '#ffe0b0', i: 3.1, h: '#cfe0f6', g: '#c9ab7c', hi: 0.72, e: 0.42, d: 0.06, n: 0, x: 1, v: [-0.55, 0.62, 0.62], f: '#ecdcbd' },
  };
for (const k in HOUR) {
  const h = HOUR[k];
  for (const c of ['s', 'h', 'g', 'f']) h[c] = K(h[c]);
  h.v = new T.Vector3(...h.v).normalize();
}
const light = (a, b = a, k = 0) => {
  const A = HOUR[a],
    C = HOUR[b],
    m = (q) => mix(A[q], C[q], k);
  sun.color.lerpColors(A.s, C.s, k);
  sun.intensity = m('i');
  hemi.color.lerpColors(A.h, C.h, k);
  hemi.groundColor.lerpColors(A.g, C.g, k);
  hemi.intensity = m('hi');
  S.environmentIntensity = m('e');
  SK.material.uniforms.dusk.value = m('d');
  NI.set(m('n'));
  ren.toneMappingExposure = m('x');
  st.SUN.lerpVectors(A.v, C.v, k).normalize();
  S.fog.color.lerpColors(A.f, C.f, k);
};
const all = [P, G, LA, SH1, DU, HO, CK, GLOW, FI],
  only = (...L) => all.forEach((o) => (o.visible = L.includes(o)));
// a height that goes through a list of [second, metres], easing in and out of each
const track = (Q) => (t) => {
  if (t <= Q[0][0]) return Q[0][1];
  for (let i = 1; i < Q.length; i++) if (t < Q[i][0]) return mix(Q[i - 1][1], Q[i][1], ease(Q[i - 1][0], Q[i][0], t));
  return Q.at(-1)[1];
};
const RISE = track([
    [wallT - 0.15, -0.4],
    [we(2) - 0.3, 15.2],
    [frontT + 0.1, 16.6],
    [archT + 0.35, 31.5],
    [balT, 38.6],
    [domeT - 0.15, 40.2],
    [domeT + 1.1, 56],
  ]),
  TOWER = track([
    [wallT - 0.15, -0.4],
    [we(2) - 0.3, 15.2],
    [frontT, 16.4],
    [archT + 0.35, 21.6],
    [towT - 0.35, 21.6],
    [towT + 1.35, 50],
    [clkT - 0.1, 57],
  ]);
const SC = {
  out(t) {
    only(P, G, LA, CK, GLOW);
    FI.visible = t < planT + 1;
    uF.value = 260 * ease(planT - 0.75, planT + 0.75, t) ** 2;
    const pl = ease(planT - 0.9, planT + 0.7, t) * (1 - ease(wallT + 0.2, wallT + 1.7, t)),
      fr = max(0.004, ease(wallT + 0.1, wallT + 1.9, t));
    U.uRise.value = t > domeT + 1.2 ? 999 : RISE(t);
    U.uTow.value = t > clkT ? 999 : TOWER(t);
    U.uPlan.value = pl;
    P.visible = RISE(t) > -0.35;
    G.front.scale.y = fr;
    G.front.visible = G.garden.visible = fr > 0.01;
    G.garden.scale.y = fr;
    G.birds(t, t < probT || t > lastT - 0.5 ? 1 : 0);
    const N = ease(towT - 0.2, redT - 0.2, t) * (1 - ease(lastT - 1.1, lastT + 1.5, t)),
      R = ease(roomT - 0.3, roomT + 1.0, t) * (t < probT);
    if (R > 0) light('noon', 'eve', R);
    else if (t > probT) light('gold', 'night', N);
    else light('gold', 'noon', ease(planT - 0.5, wallT + 1, t) * (1 - 0));
    U.uLit.value = R > 0 ? R : ease(0.3, 0.9, N);
    const ck = ease(clkT - 0.25, clkT + 0.3, t) * (1 - ease(clkT + 0.78, clkT + 1.05, t));
    CK.visible = ck > 0.03;
    CK.scale.setScalar(max(0.01, ck));
    CK.h[0].rotation.z = -t * 1.2;
    CK.h[1].rotation.z = -t * 0.1 - 1;
    red(t > probT ? ease(redT - 0.06, redT + 0.25, t) * (1 - ease(lastT - 0.8, lastT + 0.9, t) * 0.0) : 0, t);
  },
  glass(t) {
    const inD = t > floorT + 0.62,
      d = cl((t - floorT + 0.2) / 0.8);
    only(inD ? DU : SH1);
    light('stone', 'hall', ease(floorT - 0.1, floorT + 0.9, t));
    U.uLit.value = ease(floorT - 0.2, floorT + 0.8, t);
    DU.visible = d > 0;
    if (!inD) {
      SH1.walk(t - inT);
      SH1.set(1, 1, cl((t - fillT + 0.35) / 1.9), d);
      U.uGlass.value = ease(belT - 0.1, belT + 0.5, t);
    }
  },
  lift(t) {
    only(HO);
    light('lift');
    U.uLit.value = 1;
    const p = ease(liftT - 0.35, liftT + 1.05, t);
    HO.climb(cl((t - probT - 0.55) / (we(7) - 1.3 - probT)));
    HO.set(p, cl((t - lightT + 0.1) / 0.9) * 9.2, t - telT + 0.1);
    WARM.position.copy(HO.car.position);
    WARM.position.z += 2.2;
    WARM.distance = 14;
    WARM.intensity = 20;
  },
};
const SH = [
  Object.assign(
    s(
      0,
      [0, 0, [40, 7, 112], [-5, 13, -6], 46, 1.1],
      [we(0) - 0.8, 0, [33, 11, 108], [-5, 11, -6], 46, 1.1],
      [ws(1) + 0.3, 0, [27, 40, 96], [-4, 3, -10], 48, 1.2],
      [planT + 0.35, 0, [10, 74, 68], [-2, 0, -16], 50, 1.3],
      [wallT - 0.1, 0, [-16, 66, 72], [-6, 0, -14], 50, 1.25],
      [w(2, 'golden'), 0, [-46, 30, 66], [-14, 5, -6], 48, 1.1],
      [we(2), 0, [-44, 13, 46], [-8, 8, -4], 48, 1.05],
      [archT - 0.2, 0, [-17, 15.5, 43], [0, 13, 2], 50, 1.1],
      [archT + 0.6, 0, [-7, 12.5, 42], [0, 15.5, 2], 50, 1.1],
      [we(3) + 0.1, 0, [4, 10, 40], [1, 19, 2], 50, 1.1],
      [w(4, 'domes'), 0, [33, 34, 29], [16, 30, -3], 46, 1.0],
      [balT + 0.2, 0, [30, 32, 27], [15, 29.5, -3], 46, 1.0],
      [midT, 0, [25, 43, 52], [4, 38, -8], 46, 1.05],
      [domeT + 1.1, 0, [14, 47, 66], [0, 44, -9], 46, 1.05],
      [roomT + 0.5, 0, [34, 44, 104], [-3, 20, -10], 48, 1.15],
      [we(5), 0, [18, 22, 84], [0, 15, 0], 48, 1.05],
      [inT + 0.9, 0, [2, 7, 34], [0, 7, 5], 50, 1],
    ),
    { id: 'out' },
  ),
  into(
    Object.assign(
      s(
        inT - 0.05,
        [inT - 0.05, 0, [1.4, 1.2, 27], [0, 5.0, 0], 54, 1.15],
        [fillT + 0.2, 0, [0.9, 2.0, 24], [0, 6.0, 0], 52, 1.15],
        [belT + 0.35, 0, [0, 2.4, 20], [0, 6.2, 0], 52, 1.15],
        [floorT + 0.05, 0, [0, 1.8, 9], [0, 2.9, -4], 54, 1],
        [floorT + 0.6, 0, [0, 2.4, 3], [0, 2.4, -13], 58, 1],
        [mosT - 0.35, 0, [0, 4.2, -3], [0, 0.8, -19], 60, 1],
        [mosT + 0.6, 0, [0.2, 5.8, -6.5], [0, 0, -17.5], 60, 1],
        [probT + 0.9, 0, [0, 6.2, -9.5], [0, 0.2, -22], 60, 1],
      ),
      { id: 'glass' },
    ),
    { shape: DOOR, from: [0, 7, 5], d: 0.95 },
  ),
  into(
    Object.assign(
      s(
        probT - 0.1,
        [probT - 0.1, 0, [-1.2, 3.2, 16], [-0.6, 2.6, 0], 46, 1.15],
        [we(7) - 0.9, 0, [0.6, 9, 21], [0.2, 8.2, 0], 46, 1.2],
        [liftT - 0.35, 0, [-9.2, 3.2, 14], [-11, 2.8, -1.6], 44, 1.1],
        [liftT + 1.0, 0, [-9.4, 12.6, 13], [-10.6, 13.8, -1.6], 44, 1.1],
        [lightT + 0.2, 0, [0, 8.4, 23], [0, 7.8, 0], 46, 1.2],
        [lightT + 0.95, 0, [1.4, 7, 19.5], [0.8, 6.6, 0], 44, 1.2],
        [telT - 0.1, 0, [3.6, 1.95, 1.3], [3.1, 2.0, -3.2], 40, 1.05],
        [telT + 0.8, 0, [2.9, 1.85, 0.5], [3.1, 2.0, -3.2], 40, 1.05],
        [ws(9) + 1, 0, [2.8, 1.85, 0.2], [3.1, 2, -3.2], 40, 1.05],
      ),
      { id: 'lift' },
    ),
    { shape: DOOR, from: [0, 1, -19], d: 0.95 },
  ),
  into(
    Object.assign(
      s(
        ws(9) - 0.2,
        [ws(9) - 0.2, 0, [-66, 20, 52], [-28, 26, -10], 50, 1.1],
        [towT + 1.2, 0, [-56, 30, 40], [-28, 44, -10], 50, 1.1],
        [clkT + 0.3, 0, [-38, 42, 20], [-28.2, 46.4, -8], 46, 1.15],
        [clkT + 1.1, 0, [-34, 44, 20], [-28.2, 47, -8], 46, 1.15],
        [redT + 0.15, 0, [-17, 50, 18], [-28.2, 53, -10.7], 50, 1.1],
        [w(9, 'king'), 0, [-6, 46, 40], [-25, 46, -12], 50, 1.1],
        [sizeT + 0.6, 0, [6, 24, 104], [-9, 25, -8], 48, 1.12],
        [we(10) - 0.2, 0, [26, 16, 112], [-7, 24, -6], 46, 1.12],
        [lastT + 1.6, 0, [37, 13.4, 112], [-5, 24, -6], 46, 1.1],
        [END, 0, [40, 13, 112], [-5, 24, -6], 46, 1.1],
      ),
      { id: 'out' },
    ),
    { shape: DOOR, from: [3.1, 2, -3.2], d: 0.95 },
  ),
];
// an upright phone keeps the elevator in the middle; a wide screen stands further right, so the end of the wall stays out of the picture
const LIFT = SH.find((q) => q.id === 'lift'),
  TALL = [{ ...LIFT, K: LIFT.K }];
LIFT.K = LIFT.K.map((k) => (k[2][0] < -9 ? [k[0], k[1], [k[2][0] + 4.6, k[2][1], k[2][2]], [k[3][0] + 4.6, k[3][1], k[3][2]], ...k.slice(4)] : k));
// behind the title: the finished palace. pre: moments when something first appears, drawn while the page loads so nothing stalls
await run(st, {
  SH,
  TALL,
  rest: lastT + 3.4,
  pre: [
    planT,
    wallT + 0.6,
    archT,
    balT,
    domeT + 0.6,
    roomT + 0.6,
    fillT + 0.8,
    belT + 0.3,
    floorT + 0.3,
    floorT + 0.7,
    mosT,
    liftT + 0.4,
    lightT + 0.5,
    telT + 0.3,
    towT + 0.8,
    clkT + 0.4,
    redT + 0.2,
    sizeT,
  ],
  E: [
    [planT - 0.6, 'w', 1.4],
    [wallT - 0.2, 'w', 2.2],
    [frontT, 'b'],
    [archT - 0.1, 'w', 1],
    [roofT + 0.9, 'b'],
    [balT, 'p'],
    [balT + 0.25, 'p'],
    [domeT, 'w', 1.1],
    [domeT + 1.05, 'b'],
    [fillT, 'p'],
    [fillT + 0.3, 'p'],
    [fillT + 0.6, 'p'],
    [fillT + 0.9, 'p'],
    [mosT, 'w', 1],
    [liftT - 0.3, 'h', 1.4],
    [lightT, 'p'],
    [lightT + 0.2, 'p'],
    [lightT + 0.4, 'p'],
    ...[0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.75, 0.83, 0.91, 0.99, 1.07].map((x) => [telT - 0.05 + x, 'r']),
    [towT - 0.3, 'w', 1.8],
    [clkT, 'p'],
    [redT, 'b'],
  ],
  build(t, Q) {
    flat();
    U.uT.value = t;
    U.uRise.value = U.uTow.value = 999;
    U.uPlan.value = U.uGlass.value = U.uWorld.value = 0;
    G.garden.visible = G.front.visible = true;
    G.garden.scale.y = G.front.scale.y = 1;
    LA.position.y = -1.2;
    WARM.intensity = 0;
    red(0, t);
    SC[Q.id](t);
  },
  after() {
    sun.shadow.normalBias = (sun.shadow.camera.right / st.SM) * 4;
    S.fog.near = NI.visible ? 900 : 380;
    S.fog.far = NI.visible ? 5000 : 2600;
  },
});
